// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! The words and phrases proposed while writing (#35, #36): the language of the proposals (a file that comes with
//! Kalliope, `share/kalliope/predict/<lang>.kpred`, from Tatoeba and Wikipedia) mixed with the person's own words, and their
//! past phrases offered whole. Everything stays on this computer and is deterministic (`crates/predict`,
//! `benchmarks/predizione`).
//!
//! The file of the language loads in the background: until it is there, and for a language without one (Chinese, whose
//! input method already proposes), only the person's own words and phrases are proposed.

use std::path::PathBuf;

use kalliope_predict::{Language, Options, Person, propose_in, words};

use crate::history::Said;

/// One proposal: a word that ends the one being written (or comes next), or a whole past phrase.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Proposta {
    Parola(String),
    Frase(String),
}

/// How many proposals the window shows.
pub const MOSTRATE: usize = 3;

/// The name of each language in itself, as a list shows it (Unicode CLDR, `tools/data/cldr.json`, «nomeElenco»; the test
/// `tools/test_predict.py` keeps the two the same).
pub const NOMI: [(&str, &str); 30] = [
    ("ar", "العربية"),
    ("bg", "български"),
    ("bn", "বাংলা"),
    ("cs", "Čeština"),
    ("da", "Dansk"),
    ("de", "Deutsch"),
    ("el", "Ελληνικά"),
    ("en", "English"),
    ("es", "Español"),
    ("et", "eesti"),
    ("fi", "Suomi"),
    ("fr", "Français"),
    ("ga", "Gaeilge"),
    ("hi", "हिन्दी"),
    ("hr", "Hrvatski"),
    ("hu", "magyar"),
    ("id", "Indonesia"),
    ("it", "Italiano"),
    ("lt", "lietuvių"),
    ("lv", "latviešu"),
    ("mt", "Malti"),
    ("nl", "Nederlands"),
    ("pl", "polski"),
    ("pt", "Português"),
    ("ro", "română"),
    ("sk", "Slovenčina"),
    ("sl", "slovenščina"),
    ("sv", "Svenska"),
    ("ur", "اردو"),
    ("zh", "中文"),
];

/// The name of the language `code` in itself; the code when it is not one of Kalliope's.
pub fn nome(code: &str) -> String {
    NOMI.iter()
        .find(|(c, _)| *c == code)
        .map_or_else(|| code.to_owned(), |(_, n)| (*n).to_owned())
}

/// The language the proposals use: the one chosen (`Some("")`: none), or the window's.
pub fn in_uso(scelta: Option<&str>, finestra: &str) -> Option<String> {
    match scelta {
        Some("") => None,
        Some(code) => Some(code.to_owned()),
        None => Some(finestra.to_owned()),
    }
}

/// Where the files of the languages are: `KALLIOPE_PREDICT_DIR`, or the copy that comes with Kalliope.
pub fn cartella() -> PathBuf {
    std::env::var_os("KALLIOPE_PREDICT_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|| crate::catalog::next_to_program("predict"))
}

/// The languages that have a file, by code, sorted.
pub fn lingue_disponibili() -> Vec<String> {
    let mut out: Vec<String> = std::fs::read_dir(cartella())
        .into_iter()
        .flatten()
        .flatten()
        .filter_map(|e| {
            let name = e.file_name().into_string().ok()?;
            name.strip_suffix(".kpred").map(str::to_owned)
        })
        .collect();
    out.sort();
    out
}

/// The languages of the menu: those with a file, and the window's own in its place among them.
pub fn lingue_con(finestra: &str) -> Vec<String> {
    let mut out = lingue_disponibili();
    if !out.iter().any(|c| c == finestra) {
        out.push(finestra.to_owned());
        out.sort();
    }
    out
}

/// Reads the file of `code`; `None`, with a line on standard error, when it is missing or damaged.
pub fn carica(code: &str) -> Option<Language> {
    let path = cartella().join(format!("{code}.kpred"));
    let bytes = match std::fs::read(&path) {
        Ok(b) => b,
        Err(e) => {
            // Chinese has none, by design; for the others the installation is incomplete
            if code != "zh" {
                eprintln!(
                    "kalliope: no word prediction for {code} ({}: {e})",
                    path.display()
                );
            }
            return None;
        }
    };
    match Language::from_bytes(&bytes) {
        Ok(l) => Some(l),
        Err(e) => {
            eprintln!(
                "kalliope: the word prediction file {} cannot be read: {e}",
                path.display()
            );
            None
        }
    }
}

/// What the proposals are made from.
pub struct Predizione {
    lingua: Option<Language>,
    /// The person chose no proposals at all.
    spenta: bool,
    persona: Person,
    opzioni: Options,
}

impl Predizione {
    /// The person's words and phrases from the history (newest first), with no language yet.
    pub fn new(history: &[Said]) -> Predizione {
        let mut p = Predizione {
            lingua: None,
            spenta: false,
            persona: Person::default(),
            opzioni: Options {
                shown: MOSTRATE,
                ..Options::default()
            },
        };
        p.rifai(history);
        p
    }

    pub fn metti_lingua(&mut self, lingua: Option<Language>) {
        self.lingua = lingua;
    }

    /// No proposals at all (the person chose «Nessuna»), or again the usual ones.
    pub fn spegni(&mut self, spenta: bool) {
        self.spenta = spenta;
        if spenta {
            self.lingua = None;
        }
    }

    /// Learns from the history again, from scratch: after a phrase is taken out, or all of them.
    pub fn rifai(&mut self, history: &[Said]) {
        self.persona = Person::default();
        for s in history.iter().rev() {
            self.persona.said_times(&s.text, s.times);
        }
    }

    /// One more phrase said.
    pub fn impara(&mut self, frase: &str) {
        self.persona.said(frase);
    }

    /// The proposals for `testo` as written so far: at most one past phrase that goes on from it (the most used and most
    /// recent), then words. None for an empty field.
    pub fn proponi(&self, testo: &str) -> Vec<Proposta> {
        if self.spenta || testo.trim().is_empty() {
            return Vec::new();
        }
        let (prima, scrivendo) = divide(testo);
        let detto = words(prima);
        let scrivendo_minuscolo = scrivendo.to_lowercase();
        let mut out = Vec::new();
        for frase in self.persona.phrases(&detto, &scrivendo_minuscolo, true, 1) {
            // a phrase that adds nothing to what is written is no proposal
            if words(&frase).len() > detto.len() + usize::from(!scrivendo.is_empty()) {
                out.push(Proposta::Frase(frase));
            }
        }
        let parole = match &self.lingua {
            Some(l) => propose_in(
                l,
                &self.persona,
                &detto,
                &scrivendo_minuscolo,
                &self.opzioni,
            ),
            None => {
                let vuota = Language {
                    code: String::new(),
                    models: Vec::new(),
                };
                propose_in(
                    &vuota,
                    &self.persona,
                    &detto,
                    &scrivendo_minuscolo,
                    &self.opzioni,
                )
            }
        };
        for p in parole {
            // the word already written whole is no proposal
            if p == scrivendo_minuscolo {
                continue;
            }
            if out.len() == MOSTRATE {
                break;
            }
            out.push(Proposta::Parola(maiuscola(&p, prima, scrivendo)));
        }
        out
    }
}

/// The text before the word being written, and that word (empty after a space or a sign).
fn divide(testo: &str) -> (&str, &str) {
    let fine = testo
        .char_indices()
        .rev()
        .take_while(|(_, c)| c.is_alphanumeric())
        .last()
        .map_or(testo.len(), |(i, _)| i);
    testo.split_at(fine)
}

/// The word as it is to be written: with a capital where the person began with one, or where a phrase begins.
fn maiuscola(parola: &str, prima: &str, scrivendo: &str) -> String {
    let inizio =
        prima.trim_end().is_empty() || prima.trim_end().ends_with(['.', '!', '?', '¿', '¡']);
    let maiuscola = match scrivendo.chars().next() {
        Some(c) => c.is_uppercase(),
        None => inizio,
    };
    if !maiuscola {
        return parola.to_owned();
    }
    let mut c = parola.chars();
    match c.next() {
        Some(f) => f.to_uppercase().chain(c).collect(),
        None => String::new(),
    }
}

/// The text with the proposal taken: the word being written becomes the word, with a space after it; a phrase replaces
/// all that is written.
pub fn applica(testo: &str, proposta: &Proposta) -> String {
    match proposta {
        Proposta::Frase(f) => f.clone(),
        Proposta::Parola(p) => {
            let (prima, _) = divide(testo);
            // an elided word («dell'») joins the next one with no space
            if p.ends_with('\'') {
                format!("{prima}{p}")
            } else {
                format!("{prima}{p} ")
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn storia(frasi: &[&str]) -> Vec<Said> {
        frasi.iter().map(|f| Said::new(f)).collect()
    }

    #[test]
    fn the_word_being_written_is_what_follows_the_last_space() {
        assert_eq!(divide("vorrei un caf"), ("vorrei un ", "caf"));
        assert_eq!(divide("vorrei un "), ("vorrei un ", ""));
        assert_eq!(divide("dell'ac"), ("dell'", "ac"));
        assert_eq!(divide("Sì."), ("Sì.", ""));
        assert_eq!(divide("ciao"), ("", "ciao"));
    }

    #[test]
    fn a_word_taken_replaces_what_was_being_written() {
        let caffe = Proposta::Parola("caffè".into());
        assert_eq!(applica("vorrei un caf", &caffe), "vorrei un caffè ");
        assert_eq!(applica("vorrei un ", &caffe), "vorrei un caffè ");
        assert_eq!(
            applica("dell'", &Proposta::Parola("acqua".into())),
            "dell'acqua "
        );
        assert_eq!(
            applica("prendo ", &Proposta::Parola("dell'".into())),
            "prendo dell'"
        );
        let frase = Proposta::Frase("Vorrei un caffè, per favore".into());
        assert_eq!(
            applica("vorrei un c", &frase),
            "Vorrei un caffè, per favore"
        );
    }

    #[test]
    fn a_capital_where_a_phrase_begins_or_where_the_person_put_one() {
        assert_eq!(maiuscola("buongiorno", "", "b"), "buongiorno");
        assert_eq!(maiuscola("buongiorno", "", "B"), "Buongiorno");
        assert_eq!(maiuscola("grazie", "", ""), "Grazie");
        assert_eq!(maiuscola("grazie", "Sì. ", ""), "Grazie");
        assert_eq!(maiuscola("grazie", "sì ", ""), "grazie");
        assert_eq!(maiuscola("élan", "", "É"), "Élan");
    }

    #[test]
    fn without_a_language_the_persons_own_words_and_phrases_come() {
        let mut p = Predizione::new(&storia(&["Mi sentite bene?", "Scusate il ritardo"]));
        assert!(p.proponi("").is_empty());
        let proposte = p.proponi("mi se");
        assert_eq!(proposte[0], Proposta::Frase("Mi sentite bene?".into()));
        assert!(proposte.contains(&Proposta::Parola("sentite".into())));
        // a typing mistake still finds the phrase
        assert_eq!(
            p.proponi("scusste")[0],
            Proposta::Frase("Scusate il ritardo".into())
        );
        p.impara("Mi sentite adesso?");
        // the newest of two phrases that go on the same way comes first
        assert_eq!(
            p.proponi("mi sentite ")[0],
            Proposta::Frase("Mi sentite adesso?".into())
        );
        // taken out of the history, a phrase is no longer proposed
        p.rifai(&storia(&["Scusate il ritardo"]));
        assert!(
            p.proponi("mi se")
                .iter()
                .all(|x| matches!(x, Proposta::Parola(_)))
        );
        // «Nessuna»: nothing at all
        p.spegni(true);
        assert!(p.proponi("scus").is_empty());
        p.spegni(false);
        assert!(!p.proponi("scus").is_empty());
    }

    #[test]
    fn the_language_in_use_is_the_one_chosen_or_the_windows() {
        assert_eq!(in_uso(None, "it").as_deref(), Some("it"));
        assert_eq!(in_uso(Some("de"), "it").as_deref(), Some("de"));
        assert_eq!(in_uso(Some(""), "it"), None);
        assert_eq!(nome("de"), "Deutsch");
        assert_eq!(nome("xx"), "xx");
        assert!(NOMI.windows(2).all(|w| w[0].0 < w[1].0));
    }
}
