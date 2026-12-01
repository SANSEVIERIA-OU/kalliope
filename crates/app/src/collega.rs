// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! The window wired to the engine, the session and the system: the bubble that lights each word as the voice says it, the
//! history, the remembered text size and meeting mode, «Crea la tua voce» (recording, a file chosen with the system's own
//! chooser, listening, naming, making) and the way out of a problem. The decisions are in `avanzamento.rs`, `crea.rs`,
//! `guida.rs` and `session.rs`, which are pure and tested; this file only joins them to Slint.

use crate::avanzamento::Lighting;
use crate::crea::{self, Flow, StretchView, View};
use crate::engine::{Sounding, VoiceId};
use crate::predizione::{self, Predizione};
use crate::session::{Session, Status};
use crate::{AppWindow, Creazione, Phase, Proposta, Schermata, Tratto, guida, settings, vista};
use kalliope_i18n::tr;
use slint::{ComponentHandle, ModelRc, SharedString, Timer, TimerMode, VecModel, Weak};
use std::cell::RefCell;
use std::path::PathBuf;
use std::rc::Rc;
use std::time::{Duration, Instant};

/// What a person can pick to make a voice from: sounds and the sound of videos (all that `kalliope-sample` reads).
pub const FORMATS: &[&str] = &[
    "wav", "flac", "mp3", "ogg", "oga", "opus", "m4a", "mp4", "m4v", "mov", "mkv", "webm",
];

/// A chooser that comes back with nothing in less than this did not open: nobody cancels that fast.
const CHOOSER_TOO_FAST: Duration = Duration::from_millis(400);
/// How long the news of a made voice stays.
const NEWS_FOR: Duration = Duration::from_secs(10);

// ---------------------------------------------------------------------------------------------------------------------
// The bubble: which words are lit

/// With `KALLIOPE_AVANZAMENTO` set, each piece the engine announces and each change of the lit words is printed with the wall
/// clock, so a recording of the screen and of the microphone can be set against them (costruzione-prove/strumenti/sync.py).
fn trace(line: &str) {
    use std::sync::OnceLock;
    static ON: OnceLock<bool> = OnceLock::new();
    if *ON.get_or_init(|| std::env::var_os("KALLIOPE_AVANZAMENTO").is_some()) {
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map_or(0.0, |d| d.as_secs_f64());
        eprintln!("avanzamento {now:.3} {line}");
    }
}

/// Whether a Stop belongs to the phrase the bubble shows: the engine's number once one of its pieces has sounded, the words before.
fn stop_is_ours(
    lighting: Option<&Lighting>,
    sounded: Option<u64>,
    said: &crate::engine::Said,
) -> bool {
    lighting.is_some_and(|l| match sounded {
        Some(id) => id == said.id,
        None => l.is_phrase(&said.phrase),
    })
}

#[derive(Default)]
struct Speech {
    lighting: Option<Lighting>,
    last: Option<Sounding>,
    /// The id of the phrase whose Stop was already shown: its faint words stay until the next phrase.
    stopped: Option<u64>,
    /// The engine's number of the phrase the bubble shows, once one of its pieces has sounded.
    sounded: Option<u64>,
    frozen: bool,
    timer: Timer,
}

thread_local! {
    /// The last report of the engine, to say it again in other words when the history is emptied.
    static LAST: RefCell<Option<Status>> = const { RefCell::new(None) };
    static SPEECH: RefCell<Speech> = RefCell::new(Speech::default());
    static CREA: RefCell<Option<Ctl>> = const { RefCell::new(None) };
    static NEWS: Timer = Timer::default();
}

impl Speech {
    fn new_phrase(&mut self, ui: &AppWindow, phrase: &str) {
        self.timer.stop();
        self.lighting = Some(Lighting::new(phrase));
        self.last = None;
        self.sounded = None;
        self.frozen = false;
        ui.set_dette_vere(0);
        ui.set_sfumatura_vera(0.0);
    }

    fn update(&mut self, ui: &AppWindow, status: &Status) {
        match &status.sounding {
            Some(piece) if self.last.as_ref() != Some(piece) => {
                self.last = Some(piece.clone());
                trace(&format!(
                    "pezzo id={} byte={}..{} durata={:.3} esatto={}",
                    piece.id,
                    piece.span.start,
                    piece.span.end,
                    piece.duration.as_secs_f32(),
                    piece.exact
                ));
                let ours = self
                    .lighting
                    .as_mut()
                    .is_some_and(|l| l.sounding(piece, Instant::now()));
                if ours {
                    self.sounded = Some(piece.id);
                }
                if ours && !self.timer.running() {
                    let weak = ui.as_weak();
                    self.timer.start(
                        TimerMode::Repeated,
                        Duration::from_millis(ui.get_intervallo_fotogramma().max(1) as u64),
                        move || {
                            if let Some(ui) = weak.upgrade() {
                                SPEECH.with(|s| s.borrow().tick(&ui));
                            }
                        },
                    );
                }
            }
            None => self.last = None,
            _ => {}
        }
        // A Stop is shown only on the phrase it cut. The phrase that was speaking when a quick phrase cut in (or when Esc and Enter
        // came close together) reports its Stop after the bubble has moved to the new phrase: freezing that one would leave its
        // last words faint after the voice had said them (found in the end-to-end run of #34).
        if let Some(said) = &status.interrupted
            && self.stopped != Some(said.id)
            && stop_is_ours(self.lighting.as_ref(), self.sounded, said)
        {
            self.stopped = Some(said.id);
            self.timer.stop();
            self.frozen = true;
            let n = self.lighting.as_ref().map_or(0, |l| l.after_stop(said));
            ui.set_dette_vere(n as i32);
            ui.set_sfumatura_vera(0.0);
        }
        if status.phase != Phase::Speaking {
            self.timer.stop();
            if !self.frozen {
                ui.set_dette_vere(-1);
                ui.set_sfumatura_vera(0.0);
            }
        }
    }

    fn tick(&self, ui: &AppWindow) {
        if let Some(l) = &self.lighting {
            let lit = l.at(
                Instant::now(),
                Duration::from_millis(ui.get_durata_scurisce().max(1) as u64),
            );
            if ui.get_dette_vere() != lit.said as i32 {
                trace(&format!("parole-dette={}", lit.said));
            }
            ui.set_dette_vere(lit.said as i32);
            ui.set_sfumatura_vera(lit.fade);
        }
    }
}

/// The engine's report reaches the window: the status line, the voice in the menu, and the words of the bubble.
pub fn stato(ui: &AppWindow, status: &Status) {
    LAST.with(|l| *l.borrow_mut() = Some(status.clone()));
    segna_frase_detta(ui, status.phase == Phase::Speaking);
    ui.set_phase(status.phase);
    ui.set_warning(status.warning);
    ui.set_situazione(status.situation());
    // with no phrase left in the window (the history was emptied) the line does not talk about «la frase»
    let empty = slint::Model::row_count(&ui.get_history()) == 0;
    ui.set_status(
        if empty {
            status.text_without_phrase()
        } else {
            status.text.clone()
        }
        .into(),
    );
    if let Some(index) = status.voice_index {
        ui.set_voice_index(index as i32);
    }
    SPEECH.with(|s| s.borrow_mut().update(ui, status));
}

/// A phrase was sent to the voice: the bubble starts again from its first word.
pub fn frase_detta(ui: &AppWindow, phrase: &str) {
    SPEECH.with(|s| s.borrow_mut().new_phrase(ui, phrase));
}

// ---------------------------------------------------------------------------------------------------------------------
// The window

fn voices_model(session: &Session) -> ModelRc<SharedString> {
    ModelRc::new(VecModel::from(
        session
            .voices
            .iter()
            .map(|v| SharedString::from(v.as_str()))
            .collect::<Vec<_>>(),
    ))
}

fn own_model(session: &Session) -> ModelRc<bool> {
    ModelRc::new(VecModel::from(session.own_voices_model()))
}

/// The voice menu as the session has it now: the names, which ones are personal, and the voice in use.
fn metti_voci(ui: &AppWindow, session: &Session) {
    ui.set_voices(voices_model(session));
    ui.set_voci_proprie(own_model(session));
    ui.set_nomi_propri(ModelRc::new(VecModel::from(session.own_names_model())));
}

/// A short piece of news under the bar, which goes by itself.
fn notizia(ui: &AppWindow, title: String, text: String) {
    ui.set_notizia_titolo(title.into());
    ui.set_notizia(text.into());
    NEWS.with(|t| {
        let weak = ui.as_weak();
        t.start(TimerMode::SingleShot, NEWS_FOR, move || {
            if let Some(ui) = weak.upgrade() {
                ui.set_notizia("".into());
            }
        });
    });
}

/// The title of the status line after a voice was removed.
pub fn removed_title() -> String {
    // TRANSLATORS: The title of the status line just after a voice made from a recording was removed. Two words.
    tr!("programma.stato.voce-tolta" => "Voce tolta")
}

/// What the window says once a voice made from a recording is removed (#30): if it was speaking, which voice speaks now.
pub fn removed_notice(name: &str, was_speaking: bool) -> String {
    if was_speaking {
        // TRANSLATORS: A voice made from a recording was removed while it was the one speaking: {nome} is its name; Giulia is Kalliope's first voice
        tr!("programma.voci.tolta-ora-giulia" => "La voce «{nome}» non c'è più: adesso parla Giulia.", nome = name)
    } else {
        // TRANSLATORS: A voice made from a recording was removed: {nome} is its name
        tr!("programma.voci.tolta" => "La voce «{nome}» non c'è più.", nome = name)
    }
}

/// The place of the quick phrase the voice is saying now (the newest phrase, while the voice speaks), for its button; -1 otherwise.
fn segna_frase_detta(ui: &AppWindow, speaking: bool) {
    let place = speaking
        .then(|| slint::Model::row_data(&ui.get_history(), 0))
        .flatten()
        .and_then(|said| {
            let frasi = ui.get_frasi_pronte();
            (0..slint::Model::row_count(&frasi))
                .find(|&i| slint::Model::row_data(&frasi, i).as_ref() == Some(&said))
        });
    ui.set_frase_detta(place.map_or(-1, |i| i as i32));
}

/// For the window: the place of the phrase for a key pressed with Alt, -1 for a key to swallow, -2 for one to let pass.
pub fn alt_code(text: &str, phrases: usize) -> i32 {
    match crate::frasi::alt_key(text, phrases) {
        crate::frasi::Alt::Say(i) => i as i32,
        crate::frasi::Alt::Swallow => -1,
        crate::frasi::Alt::Pass => -2,
    }
}

fn frasi_items(session: &Session) -> Vec<SharedString> {
    session
        .frasi
        .iter()
        .map(|f| SharedString::from(f.as_str()))
        .collect()
}

fn history_items(session: &Session) -> Vec<SharedString> {
    session.history_model()
}

/// Whether a program cannot ask the system to stay above the other windows: under Wayland it is the person who does it
/// (from the window's menu), so the meeting mode says how, once. `WAYLAND_DISPLAY` is what winit itself looks at.
pub fn primo_piano_negato(wayland_display: Option<&std::ffi::OsStr>, forced_x11: bool) -> bool {
    wayland_display.is_some_and(|d| !d.is_empty()) && !forced_x11
}

/// Wires the window to the session. Everything that is remembered is read here, once, and each change saves its own key.
pub fn collega(ui: &AppWindow, session: Rc<RefCell<Session>>) {
    let history = Rc::new(VecModel::from(history_items(&session.borrow())));
    ui.set_history(ModelRc::from(history.clone()));
    metti_voci(ui, &session.borrow());
    ui.set_voice_index(session.borrow().voice_index() as i32);
    ui.set_monitor(session.borrow().settings.monitor);

    // what was remembered: the size of the text, the meeting mode, the hint already read
    let remembered = session.borrow().settings.text_scale;
    ui.global::<crate::Aspetto>()
        .set_scala(remembered.clamp(1.0, ui.get_scala_massima()));
    // KALLIOPE_SENZA_PRIMO_PIANO=1 makes the window behave as under Wayland (for the tests that cannot run a compositor)
    ui.set_senza_primo_piano(
        std::env::var_os("KALLIOPE_SENZA_PRIMO_PIANO").is_some()
            || primo_piano_negato(
                std::env::var_os("WAYLAND_DISPLAY").as_deref(),
                std::env::var("WINIT_UNIX_BACKEND").is_ok_and(|b| b == "x11")
                    || std::env::var("SLINT_BACKEND").is_ok_and(|b| b.contains("x11")),
            ),
    );
    ui.set_suggerimento_sopra(!settings::Settings::load().hint_seen);
    let keep = session.clone();
    vista::collega(ui, move |on| keep.borrow_mut().set_compact(on));
    if session.borrow().settings.compact {
        ui.set_compatta(true);
        vista::compatta_applica(ui, true);
    }

    let app = session.clone();
    let model = history.clone();
    ui.on_has_speech_text(|text| !text.trim().is_empty());
    ui.on_speak(move |text| {
        let mut app = app.borrow_mut();
        if !app.speak(&text) {
            return false;
        }
        model.set_vec(history_items(&app));
        if let Some(phrase) = app.history.first()
            && let Some(ui) = ui_of_thread()
        {
            impara(&phrase.text);
            frase_detta(&ui, &phrase.text);
            ui.set_notizia("".into());
        }
        true
    });
    let app = session.clone();
    ui.on_stop(move || app.borrow().stop());
    let app = session.clone();
    ui.on_voice_changed(move |index| app.borrow_mut().change_voice(index as usize));
    let app = session.clone();
    ui.on_monitor_changed(move |on| app.borrow_mut().monitor(on));
    let app = session.clone();
    let weak = ui.as_weak();
    ui.on_scala_cambiata(move |scale| {
        app.borrow_mut().set_text_scale(scale);
        // in the meeting mode the window grows with the text
        if let Some(ui) = weak.upgrade() {
            vista::compatta_riadatta(&ui);
        }
    });
    // #34: the quick phrases
    let frasi = Rc::new(VecModel::from(frasi_items(&session.borrow())));
    ui.set_frasi_pronte(ModelRc::from(frasi.clone()));
    ui.set_frasi_massimo(crate::frasi::MAX as i32);
    let (app, model) = (session.clone(), history.clone());
    ui.on_frase_pronta(move |index| {
        let mut app = app.borrow_mut();
        if index < 0 || !app.say_quick(index as usize) {
            return false;
        }
        model.set_vec(history_items(&app));
        if let Some(phrase) = app.history.first()
            && let Some(ui) = ui_of_thread()
        {
            impara(&phrase.text);
            frase_detta(&ui, &phrase.text);
            ui.set_notizia("".into());
            ui.set_frase_detta(index);
        }
        true
    });
    let app = session.clone();
    ui.on_cifra(move |text| alt_code(&text, app.borrow().frasi.len()));
    let (app, model) = (session.clone(), frasi.clone());
    ui.on_frase_cambiata(move |index, text| {
        app.borrow_mut().set_frase(index as usize, &text);
        if (index as usize) < slint::Model::row_count(&*model) {
            slint::Model::set_row_data(&*model, index as usize, text);
        }
    });
    let rifai = {
        let (app, model) = (session.clone(), frasi.clone());
        move |focus: Option<usize>| {
            if let Some(ui) = ui_of_thread() {
                ui.set_frase_fuoco(focus.map_or(-1, |i| i as i32));
            }
            model.set_vec(frasi_items(&app.borrow()));
        }
    };
    let (app, again) = (session.clone(), rifai.clone());
    ui.on_frase_su(move |index| {
        let to = app.borrow_mut().move_frase(index as usize, true);
        again(to.or(Some(index as usize)));
    });
    let (app, again) = (session.clone(), rifai.clone());
    ui.on_frase_giu(move |index| {
        let to = app.borrow_mut().move_frase(index as usize, false);
        again(to.or(Some(index as usize)));
    });
    let (app, again) = (session.clone(), rifai.clone());
    ui.on_frase_togli(move |index| {
        let left = {
            let mut app = app.borrow_mut();
            app.remove_frase(index as usize);
            app.frasi.len()
        };
        again((left > 0).then(|| (index as usize).min(left - 1)));
    });
    let (app, again) = (session.clone(), rifai.clone());
    ui.on_frase_aggiungi(move || {
        let added = app.borrow_mut().add_frase();
        again(added);
    });
    let (app, again) = (session.clone(), rifai.clone());
    ui.on_frasi_chiuse(move || {
        app.borrow_mut().tidy_frasi();
        again(None);
    });
    // #36: a past phrase kept among the quick phrases, or taken out of the history (and out of the proposals)
    let (app, again) = (session.clone(), rifai);
    ui.on_tieni_frase(move |text| {
        if app.borrow_mut().keep_frase(&text) {
            again(None);
        }
    });
    let app = session.clone();
    ui.on_e_pronta(move |text| {
        let text = crate::frasi::tidy(&text);
        app.borrow()
            .frasi
            .iter()
            .any(|f| crate::frasi::tidy(f) == text)
    });
    let (app, model) = (session.clone(), history.clone());
    ui.on_dimentica_frase(move |text| {
        let mut app = app.borrow_mut();
        if app.forget(&text) {
            model.set_vec(history_items(&app));
            impara_di_nuovo(&app.history);
        }
    });
    ui.on_suggerimento_letto(settings::save_hint_seen);
    // #30: rename or remove a voice made from a recording
    let app = session.clone();
    // a name that is also Giulia's or Marco's, already explained: the same name saved again keeps it
    let explained: Rc<RefCell<Option<(i32, String)>>> = Rc::default();
    ui.on_rinomina_voce(move |index, name| {
        let Some(ui) = ui_of_thread() else {
            return false;
        };
        let mut s = app.borrow_mut();
        let confirmed = explained.borrow().as_ref() == Some(&(index, name.to_string()));
        match s.rename_voice(index as usize, &name, confirmed) {
            Ok(()) => {
                *explained.borrow_mut() = None;
                metti_voci(&ui, &s);
                ui.set_voice_index(s.voice_index_now() as i32);
                true
            }
            Err(refused) => {
                *explained.borrow_mut() = refused.confirmable.then(|| (index, name.to_string()));
                ui.set_messaggio_modifica(refused.message.into());
                false
            }
        }
    });
    let app = session.clone();
    ui.on_togli_voce(move |index| {
        let Some(ui) = ui_of_thread() else { return };
        let mut s = app.borrow_mut();
        let name = s.voices.get(index as usize).cloned().unwrap_or_default();
        match s.remove_voice(index as usize) {
            Ok(was_speaking) => {
                metti_voci(&ui, &s);
                ui.set_voice_index(s.voice_index_now() as i32);
                notizia(&ui, removed_title(), removed_notice(&name, was_speaking));
            }
            Err(message) => notizia(&ui, removed_title(), message),
        }
    });
    let app = session.clone();
    let model = history.clone();
    ui.on_svuota_cronologia(move || {
        app.borrow_mut().clear_history();
        model.set_vec(history_items(&app.borrow()));
        impara_di_nuovo(&app.borrow().history);
        if let Some(ui) = ui_of_thread() {
            SPEECH.with(|s| s.borrow_mut().lighting = None);
            ui.set_dette_vere(-1);
            if let Some(status) = LAST.with(|l| l.borrow().clone()) {
                ui.set_status(status.text_without_phrase().into());
            }
        }
    });
    let weak = ui.as_weak();
    ui.on_notizia_chiusa(move || {
        if let Some(ui) = weak.upgrade() {
            ui.set_notizia("".into());
        }
    });
    predizione_collega(ui, &session);
    crea_collega(ui, session);
}

thread_local! {
    static WINDOW: RefCell<Option<Weak<AppWindow>>> = const { RefCell::new(None) };
}

// ---------------------------------------------------------------------------------------------------------------------
// The words and phrases proposed while writing (#35, #36)

thread_local! {
    static PREDIZIONE: RefCell<Option<Predizione>> = const { RefCell::new(None) };
    /// The proposals the window shows, as they are taken.
    static PROPOSTE: RefCell<Vec<predizione::Proposta>> = const { RefCell::new(Vec::new()) };
}

/// The longest a whole phrase shows on its button: the rest is taken with it all the same.
const FRASE_MOSTRATA: usize = 40;

fn etichetta(p: &predizione::Proposta) -> SharedString {
    match p {
        predizione::Proposta::Parola(w) => w.as_str().into(),
        predizione::Proposta::Frase(f) if f.chars().count() > FRASE_MOSTRATA => {
            let corta: String = f.chars().take(FRASE_MOSTRATA - 1).collect();
            format!("{}…", corta.trim_end()).into()
        }
        predizione::Proposta::Frase(f) => f.as_str().into(),
    }
}

fn proponi(ui: &AppWindow, testo: &str) {
    let proposte = PREDIZIONE.with(|p| {
        p.borrow()
            .as_ref()
            .map(|p| p.proponi(testo))
            .unwrap_or_default()
    });
    let righe: Vec<Proposta> = proposte
        .iter()
        .map(|p| Proposta {
            testo: etichetta(p),
            frase: matches!(p, predizione::Proposta::Frase(_)),
        })
        .collect();
    ui.set_proposte(ModelRc::new(VecModel::from(righe)));
    PROPOSTE.with(|p| *p.borrow_mut() = proposte);
}

/// One more phrase said: the proposals learn it.
fn impara(frase: &str) {
    PREDIZIONE.with(|p| {
        if let Some(p) = p.borrow_mut().as_mut() {
            p.impara(frase);
        }
    });
}

/// The history changed otherwise (a phrase taken out, all of them): the proposals learn it again.
fn impara_di_nuovo(history: &[crate::history::Said]) {
    PREDIZIONE.with(|p| {
        if let Some(p) = p.borrow_mut().as_mut() {
            p.rifai(history);
        }
    });
    if let Some(ui) = ui_of_thread() {
        proponi(&ui, &ui.get_draft());
    }
}

/// Loads the file of `code` in the background (none: no proposals at all) and puts it in use when it is there.
fn carica_lingua(ui: &AppWindow, code: Option<String>) {
    let Some(code) = code else {
        PREDIZIONE.with(|p| {
            if let Some(p) = p.borrow_mut().as_mut() {
                p.spegni(true);
            }
        });
        proponi(ui, &ui.get_draft());
        return;
    };
    let weak = ui.as_weak();
    std::thread::spawn(move || {
        let lingua = predizione::carica(&code);
        let _ = slint::invoke_from_event_loop(move || {
            PREDIZIONE.with(|p| {
                if let Some(p) = p.borrow_mut().as_mut() {
                    p.spegni(false);
                    p.metti_lingua(lingua);
                }
            });
            if let Some(ui) = weak.upgrade() {
                proponi(&ui, &ui.get_draft());
            }
        });
    });
}

/// The languages of the menu, with «Nessuna» last, and the place of the one in use.
fn metti_lingue(ui: &AppWindow, lingue: &[String], in_uso: Option<&str>) {
    let mut nomi: Vec<SharedString> = lingue.iter().map(|c| predizione::nome(c).into()).collect();
    // TRANSLATORS(programma.finestra.nessuna): The last choice in the list of languages for the proposed words: no words proposed at all. One word.
    nomi.push(tr!("programma.finestra.nessuna" => "Nessuna").into());
    let posto = in_uso
        .and_then(|c| lingue.iter().position(|l| l == c))
        .unwrap_or(lingue.len());
    ui.set_lingue_proposte(ModelRc::new(VecModel::from(nomi)));
    ui.set_lingua_proposte(posto as i32);
}

fn predizione_collega(ui: &AppWindow, session: &Rc<RefCell<Session>>) {
    PREDIZIONE.with(|p| *p.borrow_mut() = Some(Predizione::new(&session.borrow().history)));
    // the language of the proposals is the window's unless the person chose another (or none); its file loads in the
    // background, and the person's own words and phrases work at once
    let finestra = kalliope_i18n::current().to_owned();
    // the window's language is always in the list, even without a file (Chinese): there it means the person's own words
    let lingue = Rc::new(predizione::lingue_con(&finestra));
    let scelta = settings::Settings::load().prediction;
    let in_uso = predizione::in_uso(scelta.as_deref(), &finestra);
    metti_lingue(ui, &lingue, in_uso.as_deref());
    carica_lingua(ui, in_uso);
    ui.on_lingua_proposte_scelta(move |i| {
        let Some(ui) = ui_of_thread() else {
            return;
        };
        let code = lingue.get(i as usize).cloned();
        // the window's language is remembered as «follow the window», so it moves with it
        let salva = match &code {
            None => Some(""),
            Some(c) if *c == finestra => None,
            Some(c) => Some(c.as_str()),
        };
        settings::save_prediction(salva);
        metti_lingue(&ui, &lingue, code.as_deref());
        carica_lingua(&ui, code);
    });
    ui.on_testo_cambiato(|testo| {
        if let Some(ui) = ui_of_thread() {
            proponi(&ui, &testo);
        }
    });
    ui.on_prendi_proposta(|i| {
        let Some(ui) = ui_of_thread() else {
            return SharedString::new();
        };
        let testo = ui.get_draft();
        PROPOSTE
            .with(|p| {
                p.borrow()
                    .get(i as usize)
                    .map(|p| predizione::applica(&testo, p))
            })
            .map_or(testo, SharedString::from)
    });
}

/// The window, from inside one of its own callbacks (they run on its thread).
fn ui_of_thread() -> Option<AppWindow> {
    WINDOW.with(|w| w.borrow().as_ref().and_then(|w| w.upgrade()))
}

// ---------------------------------------------------------------------------------------------------------------------
// «Crea la tua voce»

struct Ctl {
    flow: Flow,
    session: Rc<RefCell<Session>>,
    weak: Weak<AppWindow>,
    applied: View,
    poll: Timer,
    /// How long the stretch being heard lasts, to show how much is left.
    heard_for: f32,
    /// The voice of each stretch, to listen to (#37), as it comes.
    trials: Vec<Option<std::sync::Arc<Vec<f32>>>>,
    /// Which take the trials belong to: events of a take thrown away are ignored.
    trials_round: u64,
}

fn con<R>(f: impl FnOnce(&mut Ctl) -> R) -> Option<R> {
    CREA.with(|c| c.borrow_mut().as_mut().map(f))
}

fn to_tratto(s: &StretchView) -> Tratto {
    Tratto {
        titolo: s.title.as_str().into(),
        dettaglio: s.detail.as_str().into(),
        messaggi: s.messages.as_str().into(),
        utilizzabile: s.usable,
        prova: s.trial,
    }
}

impl Ctl {
    fn ui(&self) -> Option<AppWindow> {
        self.weak.upgrade()
    }

    /// Shows what changed in the view, and nothing else (a level every 50 ms must not rebuild the lists).
    fn apply(&mut self) {
        let Some(ui) = self.ui() else { return };
        let (v, old) = (&self.flow.view, &self.applied);
        let g = ui.global::<Creazione>();
        macro_rules! put {
            ($field:ident, $set:ident) => {
                if v.$field != old.$field {
                    g.$set(v.$field.clone().into());
                }
            };
        }
        put!(step, set_passo);
        put!(error, set_errore);
        put!(error_help, set_errore_aiuto);
        put!(importing, set_importa_in_corso);
        put!(import_file, set_importa_file);
        put!(import_progress, set_importa_avanzamento);
        put!(mic, set_microfono);
        put!(opening, set_apro);
        put!(checking, set_controllo);
        put!(recording, set_registra);
        put!(level, set_livello);
        put!(hint, set_suggerimento);
        put!(chosen, set_tratto_scelto);
        put!(note, set_nota);
        put!(listening, set_ascolto);
        put!(listening_left, set_ascolto_resto);
        put!(name_message, set_nome_messaggio);
        put!(name_confirm, set_nome_conferma);
        put!(consent_message, set_permesso_messaggio);
        put!(making, set_crea_in_corso);
        put!(making_progress, set_crea_avanzamento);
        if v.recorded_ms != old.recorded_ms {
            g.set_registrato(v.recorded_ms);
        }
        if v.spoken_ms != old.spoken_ms {
            g.set_parlato(v.spoken_ms);
        }
        if v.mics != old.mics {
            g.set_microfoni(ModelRc::new(VecModel::from(
                v.mics
                    .iter()
                    .map(|m| SharedString::from(m.as_str()))
                    .collect::<Vec<_>>(),
            )));
        }
        if v.stretches != old.stretches {
            g.set_tratti(ModelRc::new(VecModel::from(
                v.stretches.iter().map(to_tratto).collect::<Vec<_>>(),
            )));
        }
        self.applied = v.clone();
    }

    /// Everything under way stops and nothing is kept: the screen is closed or opened afresh.
    fn drop_everything(&mut self) {
        self.poll.stop();
        let mut s = self.session.borrow_mut();
        s.cancel_recording();
        s.cancel_import();
        s.cancel_voice();
        s.cancel_trials();
        s.stop_listening();
        drop(s);
        self.forget_trials();
    }

    fn forget_trials(&mut self) {
        self.session.borrow_mut().cancel_trials();
        self.trials.clear();
        self.trials_round += 1;
    }

    /// A new take is ready: the voice of each of its stretches is made to be listened to.
    fn start_trials(&mut self) {
        let Some(take) = self.flow.take().cloned() else {
            return;
        };
        self.forget_trials();
        self.trials = vec![None; take.stretches.len()];
        let round = self.trials_round;
        let first = self.flow.view.chosen.max(0) as usize;
        let weak = self.weak.clone();
        self.session
            .borrow_mut()
            .start_trials(&take, first, move |event| {
                let _ = weak.upgrade_in_event_loop(move |_| {
                    con(|c| c.on_trial(round, event));
                });
            });
    }

    fn on_trial(&mut self, round: u64, event: crate::own_voice::TrialEvent) {
        if round != self.trials_round {
            return;
        }
        match event {
            crate::own_voice::TrialEvent::Ready { stretch, audio } => {
                if let Some(slot) = self.trials.get_mut(stretch) {
                    *slot = Some(audio);
                }
                self.flow.trial(stretch, true);
            }
            crate::own_voice::TrialEvent::Failed { stretch } => self.flow.trial(stretch, false),
        }
        self.apply();
    }

    fn open(&mut self) {
        self.drop_everything();
        self.flow.reset();
        if let Some(ui) = self.ui() {
            let g = ui.global::<Creazione>();
            g.set_nome("".into());
            g.set_consenso(false);
        }
        self.applied = View {
            step: -1,
            ..View::default()
        };
        self.apply();
    }

    fn close(&mut self) {
        self.drop_everything();
        self.flow.reset();
        if let Some(ui) = self.ui() {
            ui.set_schermata(Schermata::Scrivi);
            ui.invoke_scrivi();
        }
        self.apply();
    }

    fn choose_microphone(&mut self) {
        let found = self.session.borrow().microphones();
        self.flow.microphones(found);
        self.apply();
    }

    fn press_record(&mut self) {
        if self.flow.view.recording {
            self.flow.stop_requested();
            self.session.borrow().stop_recording();
        } else if !self.flow.view.opening && !self.flow.view.checking {
            self.flow.recording_requested();
            let microphone = self.flow.microphone_name();
            let weak = self.weak.clone();
            self.session
                .borrow_mut()
                .start_recording(microphone, move |event| {
                    let _ = weak.upgrade_in_event_loop(move |_| {
                        con(|c| {
                            let had = c.flow.take().is_some();
                            c.flow.on_recording(event);
                            if !had && c.flow.take().is_some() {
                                c.start_trials();
                            }
                            c.apply();
                        });
                    });
                });
        }
        self.apply();
    }

    fn cancel_recording(&mut self) {
        self.session.borrow_mut().cancel_recording();
        self.flow.recording_cancelled();
        self.apply();
    }

    fn import(&mut self, path: PathBuf) {
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .unwrap_or_default();
        self.flow.import_started(&name);
        let weak = self.weak.clone();
        self.session
            .borrow_mut()
            .import_voice_file(path, move |event| {
                let _ = weak.upgrade_in_event_loop(move |_| {
                    con(|c| {
                        let had = c.flow.take().is_some();
                        c.flow.on_import(event);
                        if !had && c.flow.take().is_some() {
                            c.start_trials();
                        }
                        c.apply();
                    });
                });
            });
        self.apply();
    }

    fn cancel_import(&mut self) {
        self.session.borrow_mut().cancel_import();
        self.flow.import_cancelled();
        self.apply();
    }

    fn listen(&mut self, stretch: usize) {
        let Some(take) = self.flow.take().cloned() else {
            return;
        };
        // the voice made from the stretch when there is one; the recording itself when no voice can come from it
        let result = match self.trials.get(stretch).cloned().flatten() {
            Some(voice) => self.session.borrow().listen_to(&voice),
            None => self.session.borrow().listen(&take, stretch),
        };
        match result {
            Ok(length) => {
                self.heard_for = length.as_secs_f32().max(0.1);
                self.flow.listening(Some(stretch));
                let weak = self.weak.clone();
                self.poll
                    .start(TimerMode::Repeated, Duration::from_millis(100), move || {
                        let _ = weak.upgrade();
                        con(|c| c.poll_listening());
                    });
            }
            Err(message) => {
                self.flow.listening(None);
                self.flow.view.error = message;
                self.flow.view.error_help = true;
            }
        }
        self.apply();
    }

    fn poll_listening(&mut self) {
        let left = self.session.borrow().listening_left();
        if left <= 0.0 {
            self.poll.stop();
            self.flow.listening(None);
        } else {
            self.flow.view.listening_left = (left / self.heard_for).clamp(0.0, 1.0);
        }
        self.apply();
    }

    fn stop_listening(&mut self) {
        self.poll.stop();
        self.session.borrow().stop_listening();
        self.flow.listening(None);
        self.apply();
    }

    fn redo(&mut self) {
        self.stop_listening();
        self.forget_trials();
        self.flow.redo();
        self.apply();
    }

    fn create(&mut self) {
        let Some(ui) = self.ui() else { return };
        let g = ui.global::<Creazione>();
        let (name, consent) = (g.get_nome().to_string(), g.get_consenso());
        self.flow.view.chosen = g.get_tratto_scelto();
        self.stop_listening();
        let check = self.session.borrow().check_voice_name(&name);
        let Some(request) = self.flow.press_create(&name, consent, check) else {
            self.apply();
            return;
        };
        let Some(take) = self.flow.take().cloned() else {
            return;
        };
        let weak = self.weak.clone();
        let started = self.session.borrow_mut().create_voice(
            &take,
            request.stretch,
            &name,
            request.confirmed,
            move |event| {
                let _ = weak.upgrade_in_event_loop(move |_| {
                    con(|c| c.on_create(event));
                });
            },
        );
        match started {
            Ok(()) => self.flow.making_started(),
            Err(check) => self.flow.name_refused(check),
        }
        self.apply();
    }

    fn on_create(&mut self, event: crate::own_voice::CreateEvent) {
        if let Some(id) = self.flow.on_create(event) {
            self.made(id);
        }
        self.apply();
    }

    /// The voice exists: it joins the menu, it is chosen, and the window says so.
    fn made(&mut self, id: VoiceId) {
        let Some(ui) = self.ui() else { return };
        let (position, notice) = {
            let mut s = self.session.borrow_mut();
            s.refresh_voices();
            metti_voci(&ui, &s);
            let position = s.voice_position(&id);
            if let Some(i) = position {
                s.change_voice(i);
            }
            (position, crea::made_notice(&id.label()))
        };
        if let Some(i) = position {
            ui.set_voice_index(i as i32);
        }
        self.close();
        notizia(&ui, String::new(), notice);
    }
}

/// The extensions the chooser offers, each in lower and upper case (the portals match the names as written).
fn extensions() -> Vec<String> {
    FORMATS
        .iter()
        .flat_map(|e| [e.to_string(), e.to_uppercase()])
        .collect()
}

/// Opens the system's chooser over the window, on a thread of its own so the window keeps drawing while it is open, and starts
/// reading the file when one is chosen.
fn choose_file(ui: &AppWindow) {
    let handle = ui.window().window_handle();
    let extensions = extensions();
    let dialog = rfd::FileDialog::new()
        // TRANSLATORS: The title of the system's window for choosing an audio or video file
        .set_title(tr!("programma.scelta.titolo" => "Scegli una registrazione"))
        .add_filter(
            // TRANSLATORS(programma.scelta.audio-e-video): A filter in the system's window for choosing a file: only audio and video files.
            tr!("programma.scelta.audio-e-video" => "Audio e video"),
            &extensions,
        )
        .add_filter(
            // TRANSLATORS(programma.scelta.tutti-i-file): A filter in the system's window for choosing a file: every file.
            tr!("programma.scelta.tutti-i-file" => "Tutti i file"),
            &["*"],
        )
        .set_parent(&handle);
    let weak = ui.as_weak();
    std::thread::spawn(move || {
        let opened = Instant::now();
        let picked = dialog.pick_file();
        let missing = picked.is_none() && opened.elapsed() < CHOOSER_TOO_FAST;
        let _ = weak.upgrade_in_event_loop(move |_| {
            con(|c| match picked {
                Some(path) => c.import(path),
                None if missing => {
                    c.flow.chooser_missing();
                    c.apply();
                }
                None => {}
            });
        });
    });
}

fn crea_collega(ui: &AppWindow, session: Rc<RefCell<Session>>) {
    WINDOW.with(|w| *w.borrow_mut() = Some(ui.as_weak()));
    CREA.with(|c| {
        *c.borrow_mut() = Some(Ctl {
            flow: Flow::new(),
            session,
            weak: ui.as_weak(),
            applied: View::default(),
            poll: Timer::default(),
            heard_for: 1.0,
            trials: Vec::new(),
            trials_round: 0,
        });
    });
    let g = ui.global::<Creazione>();
    g.on_registra_scelta(|| {
        con(|c| c.choose_microphone());
    });
    let weak = ui.as_weak();
    g.on_importa(move || {
        if let Some(ui) = weak.upgrade() {
            choose_file(&ui);
        }
    });
    g.on_importa_annulla(|| {
        con(|c| c.cancel_import());
    });
    g.on_scegli_microfono(|i| {
        con(|c| {
            c.flow.choose_microphone(i);
            c.apply();
        });
    });
    g.on_registra_premuto(|| {
        con(|c| c.press_record());
    });
    g.on_registra_annulla(|| {
        con(|c| c.cancel_recording());
    });
    g.on_ascolta(|i| {
        con(|c| c.listen(i.max(0) as usize));
    });
    g.on_ferma_ascolto(|| {
        con(|c| c.stop_listening());
    });
    g.on_rifai(|| {
        con(|c| c.redo());
    });
    g.on_nome_modificato(|| {
        con(|c| {
            c.flow.name_edited();
            c.apply();
        });
    });
    g.on_crea(|| {
        con(|c| c.create());
    });
    g.on_crea_annulla(|| {
        con(|c| {
            c.session.borrow_mut().cancel_voice();
            c.flow.making_cancelled();
            c.apply();
        });
    });
    g.on_apri_guida(|| vista::apri(&guida::Guida::Errori.url()));
    g.on_esci(|| {
        con(|c| c.close());
    });
    ui.on_apri_crea_voce(|| {
        con(|c| c.open());
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::ffi::OsStr;

    #[test]
    fn a_stop_is_shown_only_on_the_phrase_it_cut() {
        let said = |text: &str, id| crate::engine::Said {
            phrase: text.into(),
            id,
            done: 0,
            cut: None,
        };
        let quick = Lighting::new("Un attimo, sto scrivendo");
        // the long phrase reports its Stop after the bubble moved to the quick phrase
        assert!(!stop_is_ours(
            Some(&quick),
            None,
            &said("Vorrei dire una cosa lunga", 4)
        ));
        assert!(!stop_is_ours(
            Some(&quick),
            Some(5),
            &said("Vorrei dire una cosa lunga", 4)
        ));
        // the quick phrase itself stopped, before or after it sounded
        assert!(stop_is_ours(
            Some(&quick),
            None,
            &said("Un attimo, sto scrivendo", 5)
        ));
        assert!(stop_is_ours(
            Some(&quick),
            Some(5),
            &said("Un attimo, sto scrivendo", 5)
        ));
        assert!(!stop_is_ours(
            None,
            None,
            &said("Un attimo, sto scrivendo", 5)
        ));
    }

    #[test]
    fn only_a_wayland_session_leaves_staying_on_top_to_the_person() {
        assert!(primo_piano_negato(Some(OsStr::new("wayland-0")), false));
        assert!(
            !primo_piano_negato(None, false),
            "X11, Windows, macOS: the program asks"
        );
        assert!(!primo_piano_negato(Some(OsStr::new("")), false));
        assert!(
            !primo_piano_negato(Some(OsStr::new("wayland-0")), true),
            "a window forced onto X11 (XWayland) can ask"
        );
    }

    #[test]
    fn the_extensions_offered_to_the_chooser_cover_the_formats_in_both_cases() {
        let all = extensions();
        for wanted in ["opus", "oga", "m4a", "mp4", "webm", "OPUS", "MP4"] {
            assert!(all.iter().any(|e| e == wanted), "{wanted}");
        }
        assert_eq!(all.len(), 2 * FORMATS.len());
    }
}
