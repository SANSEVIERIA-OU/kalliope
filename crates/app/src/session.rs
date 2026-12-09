// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! The same speech controls, preferences and status messages on every desktop.
use super::{Command, Engine, Event, Phase, Settings, catalog, config, voices};
use crate::engine::{Said, Sounding, VoiceId, has_speech};
use crate::own_voice::{
    self, CreateEvent, Creation, Import, ImportEvent, Listening, Microphone, NameCheck, Recording,
    RecordingEvent, TempFolder, TrialEvent, Trials,
};
use crate::{history, settings};
use kalliope_i18n::tr;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::Duration;

/// What the line says once the voice is ready.
pub fn ready() -> String {
    // TRANSLATORS: The status line when the voice is ready; «Kalliope» is the name of the virtual microphone the person picks in the meeting
    tr!("programma.sessione.pronta" => "Pronta. In Zoom, Teams, Meet o nel browser scegli «Kalliope» come microfono.")
}

pub fn speaking() -> String {
    tr!("programma.sessione.parlo" => "Sto parlando…")
}

pub fn not_heard() -> String {
    tr!("programma.sessione.nessuno-sente" => "Nessuno nella chiamata ha sentito la frase: nessuna app sta usando il microfono «Kalliope». Sceglilo come microfono nell'app della riunione.")
}

/// What the line says about nobody listening when no phrase is left to talk about (the history was emptied).
pub fn not_heard_no_phrase() -> String {
    tr!("programma.sessione.nessuno-sente-senza-frase" => "Nessuna app sta usando il microfono «Kalliope». Sceglilo come microfono nell'app della riunione.")
}

pub fn nothing_to_say() -> String {
    tr!("programma.sessione.niente-da-dire" => "Non c'è niente da dire in questo testo: scrivi almeno una parola, poi premi Invio.")
}

pub fn preparing() -> String {
    tr!("programma.sessione.preparo" => "Preparo la voce…")
}

#[derive(Clone)]
pub struct Status {
    pub phase: Phase,
    pub text: String,
    pub warning: bool,
    /// Position in the voice menu of the voice really in use, once it has loaded.
    pub voice_index: Option<usize>,
    /// The piece of the phrase sounding now, while Kalliope speaks: what to light in the phrase.
    pub sounding: Option<Sounding>,
    /// What Stop left of the last phrase it cut, until the next phrase starts.
    pub interrupted: Option<Said>,
    mic_problem: bool,
    not_heard: bool,
}

impl Default for Status {
    fn default() -> Self {
        Self {
            phase: Phase::Loading,
            text: preparing(),
            warning: false,
            voice_index: None,
            sounding: None,
            interrupted: None,
            mic_problem: false,
            not_heard: false,
        }
    }
}

impl Status {
    fn update(&mut self, event: Event, voices: &[VoiceId]) {
        match event {
            Event::Sounding(piece) => {
                self.interrupted = None;
                self.sounding = Some(piece);
                return;
            }
            Event::Interrupted(said) => {
                self.sounding = None;
                self.interrupted = Some(said);
                return;
            }
            Event::Idle => self.sounding = None,
            _ => {}
        }
        match event {
            Event::Loading => *self = Self::default(),
            Event::Ready { microphone } => {
                self.phase = Phase::Ready;
                self.microphone(microphone);
            }
            Event::Microphone(microphone) => self.microphone(microphone),
            Event::Voice(id) => {
                let index = voices.iter().position(|v| *v == id);
                // Another voice now speaks: a message about an earlier one is old news.
                let changed = self.voice_index.is_some() && index != self.voice_index;
                if changed && self.warning && !self.mic_problem && !self.not_heard {
                    self.warning = false;
                    if self.phase == Phase::Ready {
                        self.text = ready();
                    }
                }
                self.voice_index = index;
            }
            Event::Speaking => {
                self.phase = Phase::Speaking;
                self.not_heard = false;
                if !self.mic_problem {
                    self.warning = false;
                    self.text = speaking();
                }
            }
            Event::NotHeard => {
                self.phase = Phase::Speaking;
                if !self.mic_problem {
                    self.not_heard = true;
                    self.warning = true;
                    self.text = not_heard();
                }
            }
            Event::Heard => {
                if self.not_heard {
                    self.not_heard = false;
                    self.warning = false;
                    self.text = ready();
                }
            }
            Event::Idle => {
                self.phase = Phase::Ready;
                if !self.warning {
                    self.text = ready();
                }
            }
            Event::NothingToSay => {
                self.warning = true;
                self.not_heard = false;
                self.text = nothing_to_say();
            }
            Event::Error(e) => {
                self.phase = Phase::Error;
                self.warning = true;
                self.text = e;
            }
            Event::Warning(e) => {
                self.warning = true;
                self.not_heard = false;
                self.text = e;
            }
            Event::Sounding(_) | Event::Interrupted(_) => {}
        }
    }

    /// The line's words when no phrase is left in the window: «la frase» would name something that is gone.
    pub fn text_without_phrase(&self) -> String {
        if self.not_heard {
            not_heard_no_phrase()
        } else {
            self.text.clone()
        }
    }

    /// The state the window's status line shows, from the real flags: a microphone problem first, then nobody
    /// listening, then any other warning.
    pub fn situation(&self) -> crate::Situazione {
        use crate::Situazione as S;
        match self.phase {
            Phase::Loading => S::Preparazione,
            Phase::Error => S::ProblemaVoce,
            _ if self.mic_problem => S::SenzaMicrofono,
            _ if self.not_heard => S::NessunoAscolta,
            _ if self.warning => S::Avviso,
            Phase::Speaking => S::Parla,
            Phase::Ready => S::Pronta,
        }
    }

    fn microphone(&mut self, microphone: Result<(), String>) {
        match microphone {
            Err(e) => {
                self.mic_problem = true;
                self.warning = true;
                self.not_heard = false;
                // a whole sentence (audio.rs): the language puts the clause where it wants it
                self.text = e;
            }
            Ok(()) => {
                if self.mic_problem || !self.warning {
                    self.mic_problem = false;
                    self.warning = false;
                    self.text = if self.phase == Phase::Speaking {
                        speaking()
                    } else {
                        ready()
                    };
                }
            }
        }
    }
}

type Report = Arc<Mutex<Box<dyn FnMut(Event) + Send>>>;

pub struct Session {
    engine: Option<Engine>,
    /// The phrases said, newest first, kept across restarts ([`history`]).
    pub history: Vec<history::Said>,
    pub settings: Settings,
    /// The names in the voice menu, in the order of `choices`.
    pub voices: Vec<String>,
    pub choices: Vec<VoiceId>,
    report: Report,
    /// `choices` as the status reports see them, so a new voice gets its place in the menu.
    menu: Arc<Mutex<Vec<VoiceId>>>,
    /// The voice that speaks now, as the engine last said ([`Event::Voice`]).
    current: Arc<Mutex<Option<VoiceId>>>,
    history_file: PathBuf,
    /// The quick phrases (#34), kept in [`crate::frasi::file`].
    pub frasi: Vec<String>,
    frasi_file: PathBuf,
    making: Making,
}

/// The jobs of creating a personal voice: at most one of each at a time.
#[derive(Default)]
struct Making {
    recording: Option<Recording>,
    import: Option<Import>,
    creation: Option<Creation>,
    trials: Option<Trials>,
    listening: Listening,
    temp: Option<TempFolder>,
}

impl Session {
    pub fn open(on_status: impl Fn(Status) + Send + 'static) -> Self {
        // what a Kalliope closed in a hurry left (a half-written voice, a take's recordings) goes before anything starts
        crate::paths::clear_leftovers(
            &[
                catalog::voices_dir(),
                crate::paths::data_dir(),
                crate::paths::config_dir(),
            ],
            &crate::paths::temp_base(),
        );
        let choices = voices();
        let mut settings = Settings::load();
        if !choices.contains(&settings.voice) {
            settings.voice = choices[0].clone();
        }
        let mut state = Status::default();
        let menu = Arc::new(Mutex::new(choices.clone()));
        let shared = menu.clone();
        let current: Arc<Mutex<Option<VoiceId>>> = Arc::default();
        let speaking = current.clone();
        let report: Report = Arc::new(Mutex::new(Box::new(move |event: Event| {
            // The voice is remembered only once it has loaded.
            if let Event::Voice(id) = &event {
                settings::save_voice(id);
                *speaking.lock().unwrap_or_else(|e| e.into_inner()) = Some(id.clone());
            }
            state.update(event, &shared.lock().unwrap_or_else(|e| e.into_inner()));
            on_status(state.clone());
        })));
        let engine = if let Some(missing) = catalog::missing_voice() {
            (report.lock().unwrap_or_else(|e| e.into_inner()))(Event::Error(missing));
            None
        } else {
            let report = report.clone();
            Some(Engine::start(
                config(settings.voice.clone(), settings.monitor),
                move |event| (report.lock().unwrap_or_else(|e| e.into_inner()))(event),
            ))
        };
        let history_file = history::file();
        let frasi_file = crate::frasi::file();
        Self {
            frasi: crate::frasi::load(&frasi_file),
            frasi_file,
            engine,
            history: history::load(&history_file),
            settings,
            voices: choices.iter().map(VoiceId::label).collect(),
            choices,
            report,
            menu,
            current,
            history_file,
            making: Making::default(),
        }
    }

    fn report(&self, event: Event) {
        (self.report.lock().unwrap_or_else(|e| e.into_inner()))(event);
    }

    pub fn voice_index(&self) -> usize {
        self.choices
            .iter()
            .position(|v| *v == self.settings.voice)
            .unwrap_or(0)
    }
    fn send(&self, command: Command) -> bool {
        self.engine.as_ref().is_some_and(|e| e.send(command))
    }
    /// Says `text`; a text with nothing to say is refused with a message and stays out of the
    /// history.
    pub fn speak(&mut self, text: &str) -> bool {
        let text = text.trim();
        if text.is_empty() {
            return false;
        }
        if !has_speech(text) {
            self.report(Event::NothingToSay);
            return false;
        }
        if !self.send(Command::Speak(text.into())) {
            return false;
        }
        history::add(&mut self.history, text);
        history::save(&self.history_file, &self.history);
        true
    }
    pub fn stop(&self) {
        if let Some(engine) = &self.engine {
            engine.stop();
        }
    }
    /// Asks for another voice. The menu and the settings follow only once it has loaded
    /// ([`Status::voice_index`]).
    pub fn change_voice(&mut self, index: usize) {
        if let Some(id) = self.choices.get(index) {
            self.send(Command::Voice(id.clone()));
        }
    }
    pub fn monitor(&mut self, on: bool) {
        self.settings.monitor = on;
        settings::save_monitor(on);
        self.send(Command::Monitor(on));
    }

    /// Says the quick phrase at `index` at once (#34): whatever the voice is saying stops, and stays in the history to be said
    /// again. Returns whether it was taken.
    pub fn say_quick(&mut self, index: usize) -> bool {
        let Some(text) = self.frasi.get(index).cloned() else {
            return false;
        };
        self.stop();
        self.speak(&text)
    }

    fn save_frasi(&self) {
        crate::frasi::save(&self.frasi_file, &self.frasi);
    }

    /// Changes the text of the quick phrase at `index`. An emptied phrase is kept while it is being written, and left out
    /// when saved ([`crate::frasi::save`]).
    pub fn set_frase(&mut self, index: usize, text: &str) {
        if let Some(f) = self.frasi.get_mut(index) {
            *f = text.chars().take(crate::frasi::MAX_CHARS).collect();
            self.save_frasi();
        }
    }

    /// Moves the quick phrase at `index` one place up (`up`) or down; its shortcut moves with its place.
    pub fn move_frase(&mut self, index: usize, up: bool) -> Option<usize> {
        let to = if up { index.checked_sub(1)? } else { index + 1 };
        if to >= self.frasi.len() || index >= self.frasi.len() {
            return None;
        }
        self.frasi.swap(index, to);
        self.save_frasi();
        Some(to)
    }

    pub fn remove_frase(&mut self, index: usize) {
        if index < self.frasi.len() {
            self.frasi.remove(index);
            self.save_frasi();
        }
    }

    /// Adds an empty quick phrase at the end, when there is room for one more shortcut; returns its place.
    pub fn add_frase(&mut self) -> Option<usize> {
        if self.frasi.len() >= crate::frasi::MAX {
            return None;
        }
        self.frasi.push(String::new());
        Some(self.frasi.len() - 1)
    }

    /// Keeps a phrase said among the quick phrases (#36), at the end: not when it is one already or there is no room.
    pub fn keep_frase(&mut self, text: &str) -> bool {
        let text = crate::frasi::tidy(text);
        if text.is_empty() || self.frasi.iter().any(|f| crate::frasi::tidy(f) == text) {
            return false;
        }
        let Some(index) = self.add_frase() else {
            return false;
        };
        self.set_frase(index, &text);
        true
    }

    /// Leaves out the phrases left empty (when the screen of the quick phrases is left).
    pub fn tidy_frasi(&mut self) {
        self.frasi = self
            .frasi
            .iter()
            .map(|f| crate::frasi::tidy(f))
            .filter(|f| !f.is_empty())
            .collect();
        self.save_frasi();
    }

    /// The history for the window's list.
    pub fn history_model(&self) -> Vec<slint::SharedString> {
        self.history
            .iter()
            .take(crate::HISTORY)
            .map(|h| h.text.as_str().into())
            .collect()
    }

    /// Takes one phrase out of the history, in the window and on the disk (#36).
    pub fn forget(&mut self, text: &str) -> bool {
        let gone = history::remove(&mut self.history, text);
        if gone {
            history::save(&self.history_file, &self.history);
        }
        gone
    }

    /// Empties the history, in the window and on the disk.
    pub fn clear_history(&mut self) {
        self.history.clear();
        history::save(&self.history_file, &self.history);
    }

    /// Sets and remembers the size of the text (1 is the design's); returns the size kept, within
    /// [`settings::TEXT_SCALE`].
    pub fn set_text_scale(&mut self, scale: f32) -> f32 {
        let (low, high) = (*settings::TEXT_SCALE.start(), *settings::TEXT_SCALE.end());
        let scale = if scale.is_finite() {
            scale.clamp(low, high)
        } else {
            1.0
        };
        self.settings.text_scale = scale;
        settings::save_text_scale(scale);
        scale
    }

    /// Turns the compact meeting mode on or off, and remembers it.
    pub fn set_compact(&mut self, on: bool) {
        self.settings.compact = on;
        settings::save_compact(on);
    }

    /// Reads the voices folder again, after a voice was made ([`CreateEvent::Done`]); returns
    /// whether the menu changed. The menu keeps Giulia and Marco first, then the personal voices.
    pub fn refresh_voices(&mut self) -> bool {
        let choices = voices();
        if choices == self.choices {
            return false;
        }
        self.voices = choices.iter().map(VoiceId::label).collect();
        *self.menu.lock().unwrap_or_else(|e| e.into_inner()) = choices.clone();
        self.choices = choices;
        true
    }

    /// The voice that speaks now: the engine's, or the one it is starting with.
    fn speaking(&self) -> VoiceId {
        self.current
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .clone()
            .unwrap_or_else(|| self.settings.voice.clone())
    }

    /// The place in the menu of the voice that speaks now.
    pub fn voice_index_now(&self) -> usize {
        self.voice_position(&self.speaking()).unwrap_or(0)
    }

    /// The name given to each personal voice of the menu (its file name), "" for Giulia and Marco: what renaming starts from,
    /// since the menu may say «Marco (voce propria)».
    pub fn own_names_model(&self) -> Vec<slint::SharedString> {
        self.choices
            .iter()
            .map(|v| match v {
                VoiceId::Own(name) => name.as_str().into(),
                VoiceId::Klein(_) => "".into(),
            })
            .collect()
    }

    /// Whether the voice at `index` in the menu is a personal one, which can be renamed and removed.
    pub fn own_voices_model(&self) -> Vec<bool> {
        self.choices
            .iter()
            .map(|v| matches!(v, VoiceId::Own(_)))
            .collect()
    }

    /// The menu changed under the voice in use: the engine says again which voice speaks, so its place is found again.
    fn menu_changed(&mut self) {
        self.refresh_voices();
        self.send(Command::Voice(self.speaking()));
    }

    /// Renames the personal voice at `index` in the menu (#30); the voice in use goes on speaking under its new name. `Err`
    /// says why not ([`own_voice::rename_voice`]).
    pub fn rename_voice(
        &mut self,
        index: usize,
        name: &str,
        confirmed: bool,
    ) -> Result<(), own_voice::Refused> {
        let Some(VoiceId::Own(file)) = self.choices.get(index).cloned() else {
            return Ok(());
        };
        let from = VoiceId::Own(file.clone());
        let to = VoiceId::Own(own_voice::rename_voice(
            &catalog::voices_dir(),
            &file,
            name,
            confirmed,
        )?);
        if to == from {
            return Ok(());
        }
        if self.speaking() == from {
            self.settings.voice = to.clone();
            settings::save_voice(&to);
            *self.current.lock().unwrap_or_else(|e| e.into_inner()) = Some(to.clone());
            self.refresh_voices();
            if !self.send(Command::Renamed { from, to }) {
                return Ok(());
            }
        } else {
            self.menu_changed();
        }
        Ok(())
    }

    /// Removes the personal voice at `index` in the menu (#30). If it was speaking, Giulia speaks instead and the settings say
    /// so at once, so they never name a voice that is gone; returns whether that happened. `Err` is what to tell the person.
    pub fn remove_voice(&mut self, index: usize) -> Result<bool, String> {
        let Some(VoiceId::Own(file)) = self.choices.get(index).cloned() else {
            return Err(String::new());
        };
        let id = VoiceId::Own(file.clone());
        let in_use = self.speaking() == id;
        if in_use {
            // the default voice first: the engine has the file in memory and never reads it again
            let fallback = VoiceId::default();
            self.send(Command::Voice(fallback.clone()));
            self.settings.voice = fallback.clone();
            settings::save_voice(&fallback);
            *self.current.lock().unwrap_or_else(|e| e.into_inner()) = Some(fallback);
        }
        own_voice::remove_voice(&catalog::voices_dir(), &file)?;
        self.menu_changed();
        Ok(in_use)
    }

    /// The position of `id` in the voice menu.
    pub fn voice_position(&self, id: &VoiceId) -> Option<usize> {
        self.choices.iter().position(|v| v == id)
    }

    /// The microphones a voice can be recorded from, the default first; never Kalliope's own.
    pub fn microphones(&self) -> Result<Vec<Microphone>, String> {
        own_voice::microphones()
    }

    /// Starts recording a voice from `microphone` (a [`Microphone::name`]) or the default one.
    /// Kalliope stops speaking first, so its voice is not recorded. Events come on another thread:
    /// a level about every 50 ms, then the finished take or why it failed.
    pub fn start_recording(
        &mut self,
        microphone: Option<String>,
        on_event: impl Fn(RecordingEvent) + Send + 'static,
    ) {
        self.stop();
        self.making.listening.stop();
        if let Some(old) = self.making.recording.take() {
            old.cancel();
        }
        let temp = self
            .making
            .temp
            .get_or_insert_with(TempFolder::new)
            .0
            .clone();
        self.making.recording = Some(Recording::start(microphone, temp, on_event));
    }

    /// Ends the recording: the take follows ([`RecordingEvent::Finished`]).
    pub fn stop_recording(&self) {
        if let Some(r) = &self.making.recording {
            r.stop();
        }
    }

    /// Throws the recording away.
    pub fn cancel_recording(&mut self) {
        if let Some(r) = self.making.recording.take() {
            r.cancel();
        }
    }

    /// Reads an audio or video file to make a voice from; events come on another thread.
    pub fn import_voice_file(
        &mut self,
        path: PathBuf,
        on_event: impl Fn(ImportEvent) + Send + 'static,
    ) {
        if let Some(old) = self.making.import.take() {
            old.cancel();
        }
        self.making.import = Some(Import::start(path, on_event));
    }

    pub fn cancel_import(&mut self) {
        if let Some(i) = self.making.import.take() {
            i.cancel();
        }
    }

    /// Plays stretch `stretch` of `take` on the speakers (never into the call); returns how long
    /// it lasts.
    pub fn listen(&self, take: &own_voice::Take, stretch: usize) -> Result<Duration, String> {
        self.making.listening.play(take.stretch_audio(stretch))
    }

    /// Plays `samples` (the voice of a stretch, [`Session::start_trials`]) on the speakers, never into the call.
    pub fn listen_to(&self, samples: &[f32]) -> Result<Duration, String> {
        self.making.listening.play(samples)
    }

    pub fn stop_listening(&self) {
        self.making.listening.stop();
    }

    /// Makes the voice of each usable stretch of `take`, `first` first, off the window's thread, only to be listened to
    /// (#37); events come stretch by stretch.
    pub fn start_trials(
        &mut self,
        take: &own_voice::Take,
        first: usize,
        on_event: impl Fn(TrialEvent) + Send + 'static,
    ) {
        self.cancel_trials();
        self.making.trials = Some(Trials::start(take, first, Self::pocket_model(), on_event));
    }

    pub fn cancel_trials(&mut self) {
        if let Some(t) = self.making.trials.take() {
            t.cancel();
        }
    }

    fn pocket_model() -> kalliope_sample::Model {
        kalliope_sample::Model {
            pocket_dir: catalog::pocket_dir(),
            options: kalliope_voice::pocket::PocketOptions {
                ort_lib: kalliope_voice::find_runtime(),
                temperature: Some(kalliope_voice::pocket::OWN_VOICE_TEMPERATURE),
                ..Default::default()
            },
        }
    }

    /// Seconds of the stretch still to play.
    pub fn listening_left(&self) -> f32 {
        self.making.listening.remaining()
    }

    /// Whether `name` can be given to a new voice, and what to say if not.
    pub fn check_voice_name(&self, name: &str) -> NameCheck {
        own_voice::check_name(name, &catalog::voices_dir())
    }

    /// Makes a voice named `name` from stretch `stretch` of `take`, off the window's thread, and
    /// saves it in the voices folder. `confirmed` keeps a name that is Kalliope's or replaces a
    /// voice with the same name; without it such a name is refused here with what to ask. When
    /// [`CreateEvent::Done`] comes, call [`Session::refresh_voices`] and choose it.
    pub fn create_voice(
        &mut self,
        take: &own_voice::Take,
        stretch: usize,
        name: &str,
        confirmed: bool,
        on_event: impl Fn(CreateEvent) + Send + 'static,
    ) -> Result<(), NameCheck> {
        if let Some(old) = self.making.creation.take() {
            old.cancel();
        }
        let model = Self::pocket_model();
        let job = Creation::start(
            take,
            stretch,
            name,
            confirmed,
            model,
            &catalog::voices_dir(),
            on_event,
        )?;
        self.making.creation = Some(job);
        Ok(())
    }

    /// Stops making the voice: nothing is saved.
    pub fn cancel_voice(&mut self) {
        if let Some(c) = self.making.creation.take() {
            c.cancel();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn after_the_history_is_emptied_the_line_no_longer_talks_about_a_phrase() {
        let mut state = Status::default();
        state.update(Event::Ready { microphone: Ok(()) }, &[]);
        state.update(Event::NotHeard, &[]);
        assert!(state.text.contains("la frase"));
        let said = state.text_without_phrase();
        assert!(
            !said.contains("la frase") && said.contains("«Kalliope»"),
            "{said}"
        );
        // nothing to correct when the line is not about a phrase
        state.update(Event::Heard, &[]);
        assert_eq!(state.text_without_phrase(), ready());
    }

    #[test]
    fn the_status_line_names_the_real_problem() {
        let voices: [VoiceId; 0] = [];
        let mut state = Status::default();
        assert_eq!(state.situation(), crate::Situazione::Preparazione);
        state.update(Event::Ready { microphone: Ok(()) }, &voices);
        assert_eq!(state.situation(), crate::Situazione::Pronta);
        state.update(Event::Speaking, &voices);
        assert_eq!(state.situation(), crate::Situazione::Parla);
        state.update(Event::NotHeard, &voices);
        assert_eq!(state.situation(), crate::Situazione::NessunoAscolta);
        state.update(
            Event::Microphone(Err("il microfono non c'è".into())),
            &voices,
        );
        assert_eq!(state.situation(), crate::Situazione::SenzaMicrofono);
        state.update(Event::Error("la voce non parte".into()), &voices);
        assert_eq!(state.situation(), crate::Situazione::ProblemaVoce);
    }

    fn session() -> (Session, Arc<Mutex<Vec<Status>>>) {
        let seen = Arc::new(Mutex::new(Vec::new()));
        let log = seen.clone();
        let mut state = Status::default();
        let report: Report = Arc::new(Mutex::new(Box::new(move |event| {
            state.update(event, &[]);
            log.lock().unwrap().push(state.clone());
        })));
        let app = Session {
            engine: None,
            history: vec![history::Said::new("già detta")],
            settings: Settings::default(),
            voices: vec![],
            choices: vec![],
            report,
            menu: Arc::default(),
            current: Arc::default(),
            history_file: std::env::temp_dir()
                .join(format!("kalliope-session-{}", std::process::id()))
                .join("history.txt"),
            frasi: crate::frasi::start(),
            frasi_file: std::env::temp_dir()
                .join(format!("kalliope-session-{}", std::process::id()))
                .join("frasi.txt"),
            making: Making::default(),
        };
        (app, seen)
    }

    #[test]
    fn unavailable_microphone_stays_visible_after_a_sentence() {
        let mut state = Status::default();
        state.update(
            Event::Ready {
                microphone: Err("microfono assente".into()),
            },
            &[],
        );
        state.update(Event::Speaking, &[]);
        state.update(Event::Idle, &[]);
        assert!(state.warning);
        assert!(state.text.contains("microfono assente"));
        state.update(Event::Ready { microphone: Ok(()) }, &[]);
        assert!(!state.warning);
        assert_eq!(state.text, ready());
    }

    #[test]
    fn the_microphone_coming_back_after_pipewire_restarts_is_shown() {
        let mut state = Status::default();
        state.update(Event::Ready { microphone: Ok(()) }, &[]);
        state.update(Event::Microphone(Err("PipeWire non risponde".into())), &[]);
        assert!(state.warning && state.text.contains("PipeWire non risponde"));
        state.update(Event::Microphone(Ok(())), &[]);
        assert!(!state.warning);
        assert_eq!(state.text, ready());
    }

    #[test]
    fn the_notice_that_nobody_heard_stays_until_someone_listens() {
        let mut state = Status::default();
        state.update(Event::Ready { microphone: Ok(()) }, &[]);
        state.update(Event::NotHeard, &[]);
        state.update(Event::Idle, &[]);
        assert!(state.warning);
        assert_eq!(state.text, not_heard());
        assert_eq!(state.phase, Phase::Ready);
        state.update(Event::Heard, &[]);
        assert!(!state.warning);
        assert_eq!(state.text, ready());
    }

    #[test]
    fn the_menu_follows_the_voice_really_in_use() {
        let voices = [
            VoiceId::default(),
            VoiceId::Klein("Marco".into()),
            VoiceId::Own("Marco".into()),
        ];
        let mut state = Status::default();
        state.update(Event::Voice(VoiceId::Own("Marco".into())), &voices);
        assert_eq!(state.voice_index, Some(2));
        state.update(Event::Voice(VoiceId::default()), &voices);
        assert_eq!(state.voice_index, Some(0));
        // A failed switch: the warning stays while the menu goes back to the voice in use.
        state.phase = Phase::Ready;
        state.update(
            Event::Warning("La voce «Rotta» non si apre".into()),
            &voices,
        );
        state.update(Event::Voice(VoiceId::default()), &voices);
        assert!(state.warning && state.text.contains("Rotta"));
        // Another voice loads: the old warning goes.
        state.update(Event::Voice(VoiceId::Own("Marco".into())), &voices);
        assert!(!state.warning);
        assert_eq!(state.text, ready());
    }

    #[test]
    fn choosing_a_voice_saves_nothing_until_it_loads() {
        let (mut app, _) = session();
        app.choices = vec![VoiceId::default(), VoiceId::Own("Rotta".into())];
        app.change_voice(1);
        assert_eq!(app.settings.voice, VoiceId::default());
    }

    #[test]
    fn rejected_speech_does_not_enter_history() {
        let (mut app, _) = session();
        assert!(!app.speak(" \t\n"));
        assert!(!app.speak("voce non disponibile"));
        assert_eq!(app.history, ["già detta"]);
    }

    #[test]
    fn a_text_with_nothing_to_say_is_explained_and_kept_out_of_history() {
        let (mut app, seen) = session();
        for text in ["…", "👍", "?!"] {
            assert!(!app.speak(text));
        }
        assert_eq!(app.history, ["già detta"]);
        let last = seen.lock().unwrap().last().cloned().expect("a message");
        assert!(last.warning);
        assert_eq!(last.text, nothing_to_say());
    }
}
