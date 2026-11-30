// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! Quick phrases (#34): short phrases said at once with a click or Alt and their number, kept in the settings folder of this
//! computer. They are Italian like the voices, whatever the language of the window, and the person changes them freely.
//!
//! A text file, one phrase per line under a header line. A file that cannot be read as such is set aside as `frasi.txt.broken`
//! and Kalliope starts again from the phrases it ships with.

use std::path::{Path, PathBuf};

const HEADER: &str = "kalliope-frasi 1";
/// Alt+1 … Alt+9 and Alt+0: one shortcut each, so no more than ten.
pub const MAX: usize = 10;
/// A quick phrase is short: longer text is cut here (on a character boundary).
pub const MAX_CHARS: usize = 200;
/// A file larger than this is not a list of ten short phrases.
const MAX_BYTES: u64 = 64 << 10;

/// The phrases Kalliope starts with: to take the floor, to answer, to ask again. Italian, because the voices are.
pub const START: [&str; 7] = [
    "Un attimo, sto scrivendo",
    "Sì",
    "No",
    "Sono d'accordo",
    "Puoi ripetere?",
    "Grazie",
    "Ci sono",
];

/// Where the quick phrases are kept.
pub fn file() -> PathBuf {
    crate::paths::config_dir().join("frasi.txt")
}

pub fn start() -> Vec<String> {
    START.iter().map(|s| s.to_string()).collect()
}

/// One phrase as it can be kept: on one line, without spaces around, at most [`MAX_CHARS`] characters.
pub fn tidy(text: &str) -> String {
    let one_line: String = text
        .chars()
        .map(|c| if c.is_control() { ' ' } else { c })
        .collect();
    let words: Vec<&str> = one_line.split_whitespace().collect();
    words.join(" ").chars().take(MAX_CHARS).collect()
}

/// The kept phrases: [`START`] when there is no file yet, and when it is damaged (set aside, standard error says so).
pub fn load(path: &Path) -> Vec<String> {
    let text = match std::fs::metadata(path) {
        Err(_) => return start(),
        Ok(m) if m.len() > MAX_BYTES => Err(format!("{} bytes", m.len())),
        Ok(_) => std::fs::read_to_string(path).map_err(|e| e.to_string()),
    };
    let read = text.and_then(|t| {
        let mut lines = t.lines();
        if lines.next() != Some(HEADER) {
            return Err("not a list of quick phrases".to_string());
        }
        Ok(lines
            .map(tidy)
            .filter(|l| !l.is_empty())
            .take(MAX)
            .collect::<Vec<_>>())
    });
    match read {
        Ok(items) => items,
        Err(e) => {
            let broken = path.with_extension("txt.broken");
            let kept = std::fs::rename(path, &broken).is_ok();
            eprintln!(
                "kalliope: the quick phrases in {} cannot be read ({e}); starting again from Kalliope's{}",
                path.display(),
                if kept {
                    format!(", the old file is kept as {}", broken.display())
                } else {
                    String::new()
                }
            );
            start()
        }
    }
}

/// Saves the phrases atomically, leaving out the empty ones; a failure goes to standard error.
pub fn save(path: &Path, items: &[String]) {
    let mut text = String::from(HEADER);
    for item in items
        .iter()
        .map(|i| tidy(i))
        .filter(|i| !i.is_empty())
        .take(MAX)
    {
        text.push('\n');
        text.push_str(&item);
    }
    text.push('\n');
    if let Err(e) = crate::paths::write_atomic(path, text.as_bytes()) {
        eprintln!(
            "kalliope: cannot save the quick phrases in {}: {e}",
            path.display()
        );
    }
}

/// The phrase for the digit of a shortcut: Alt+1 is the first, Alt+0 the tenth.
pub fn for_digit(digit: u32) -> Option<usize> {
    match digit {
        1..=9 => Some(digit as usize - 1),
        0 => Some(9),
        _ => None,
    }
}

/// The digit of the key pressed with Alt, whatever the keyboard: the digits of every script (Latin, Arabic-Indic, Devanagari,
/// Bengali…), the number row of keyboards where the digits need Shift (French and Belgian AZERTY, Czech, Slovak, Lithuanian), and
/// F1…F10 (the same on every keyboard). `None` for any other key.
pub fn digit_of_key(text: &str) -> Option<u32> {
    let mut chars = text.chars();
    let c = chars.next()?;
    if chars.next().is_some() {
        return None;
    }
    // F1 … F10, as Slint names them (U+F704 …)
    let f1 = u32::from(char::from(slint::platform::Key::F1));
    if (f1..f1 + 10).contains(&u32::from(c)) {
        return Some((u32::from(c) - f1 + 1) % 10);
    }
    if let Some(d) = c.to_digit(10) {
        return Some(d);
    }
    // decimal digits of other scripts: each block has 0…9 in order
    for zero in [0x0660, 0x06F0, 0x0966, 0x09E6, 0x0A66, 0x0AE6, 0xFF10] {
        if (zero..zero + 10).contains(&u32::from(c)) {
            return Some(u32::from(c) - zero);
        }
    }
    // The number row, 1 to 0, of keyboards whose digits need Shift. Some letters sit on different keys in two of them (ž is 6
    // on the Czech keyboard, 9 on the Lithuanian one): the keyboard of the window's language is asked first.
    const ROWS: [(&str, &str); 5] = [
        ("fr", "&é\"'(-è_çà"),
        ("nl", "&é\"'(§è!çà"),
        ("cs", "+ěščřžýáíé"),
        ("sk", "+ľščťžýáíé"),
        ("lt", "ąčęėįšųūž"),
    ];
    let lang = kalliope_i18n::current();
    let mine = ROWS.iter().filter(|(l, _)| *l == lang);
    for (_, row) in mine.chain(ROWS.iter().filter(|(l, _)| *l != lang)) {
        if let Some(i) = row.chars().position(|r| r == c) {
            return Some(((i + 1) % 10) as u32);
        }
    }
    None
}

/// What a key pressed with Alt (and not Ctrl) does while writing: [`Alt::Say`] the phrase at a place; [`Alt::Swallow`] a key of
/// the number row with no phrase there, or a letter, which must not end up in the text (the person meant a shortcut); [`Alt::Pass`]
/// anything else (Alt+Space opens the window menu of the desktop, the arrows move).
#[derive(Debug, PartialEq, Eq)]
pub enum Alt {
    Say(usize),
    Swallow,
    Pass,
}

pub fn alt_key(text: &str, phrases: usize) -> Alt {
    if let Some(i) = digit_of_key(text).and_then(for_digit) {
        return if i < phrases {
            Alt::Say(i)
        } else {
            Alt::Swallow
        };
    }
    let mut chars = text.chars();
    match (chars.next(), chars.next()) {
        // a printable character, not a space and not one of Slint's special keys (U+F700 and on)
        (Some(c), None)
            if !c.is_control() && !c.is_whitespace() && !('\u{F700}'..='\u{F8FF}').contains(&c) =>
        {
            Alt::Swallow
        }
        _ => Alt::Pass,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn folder(name: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("kalliope-frasi-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(&d).unwrap();
        d
    }

    #[test]
    fn with_no_file_the_phrases_kalliope_ships_with_come() {
        let d = folder("none");
        assert_eq!(load(&d.join("frasi.txt")), start());
        assert!(START.len() <= MAX);
        std::fs::remove_dir_all(&d).unwrap();
    }

    #[test]
    fn phrases_are_kept_tidy_on_one_line_and_at_most_ten() {
        let d = folder("save");
        let path = d.join("frasi.txt");
        let mut items: Vec<String> = vec![
            "  Ciao\na tutti  ".into(),
            "".into(),
            "   ".into(),
            "Sì".into(),
        ];
        items.extend((1..=12).map(|i| format!("frase {i}")));
        save(&path, &items);
        let back = load(&path);
        assert_eq!(back.len(), MAX);
        assert_eq!(back[0], "Ciao a tutti");
        assert_eq!(back[1], "Sì");
        assert_eq!(tidy(&"x".repeat(500)).chars().count(), MAX_CHARS);
        // an emptied list stays empty: the person chose it
        save(&path, &[]);
        assert!(load(&path).is_empty());
        std::fs::remove_dir_all(&d).unwrap();
    }

    #[test]
    fn a_damaged_file_is_set_aside_and_kalliope_starts_again() {
        let d = folder("broken");
        let path = d.join("frasi.txt");
        std::fs::write(&path, "qualcos'altro\nSì\n").unwrap();
        assert_eq!(load(&path), start());
        assert!(d.join("frasi.txt.broken").exists());
        std::fs::remove_dir_all(&d).unwrap();
    }

    #[test]
    fn the_number_row_is_found_on_every_keyboard() {
        assert_eq!(digit_of_key("1"), Some(1));
        assert_eq!(digit_of_key("0"), Some(0));
        assert_eq!(digit_of_key("&"), Some(1)); // AZERTY
        assert_eq!(digit_of_key("à"), Some(0));
        assert_eq!(digit_of_key("ě"), Some(2)); // Czech
        assert_eq!(digit_of_key("ž"), Some(6)); // Czech
        assert_eq!(
            kalliope_i18n::with_language("lt", || digit_of_key("ž")),
            Some(9)
        ); // Lithuanian, the ninth key
        assert_eq!(digit_of_key("١"), Some(1)); // Arabic
        assert_eq!(digit_of_key("۳"), Some(3)); // Urdu
        assert_eq!(digit_of_key("३"), Some(3)); // Hindi
        assert_eq!(digit_of_key("৫"), Some(5)); // Bengali
        let f = |n: u32| {
            char::from_u32(u32::from(char::from(slint::platform::Key::F1)) + n - 1)
                .unwrap()
                .to_string()
        };
        assert_eq!(digit_of_key(&f(1)), Some(1));
        assert_eq!(digit_of_key(&f(10)), Some(0));
        assert_eq!(digit_of_key("a"), None);
        assert_eq!(digit_of_key(""), None);
        assert_eq!(digit_of_key("12"), None);
    }

    #[test]
    fn a_key_pressed_with_alt_never_ends_up_in_the_text() {
        assert_eq!(alt_key("2", 7), Alt::Say(1));
        assert_eq!(alt_key("9", 7), Alt::Swallow);
        assert_eq!(alt_key("x", 7), Alt::Swallow);
        assert_eq!(alt_key(" ", 7), Alt::Pass);
        assert_eq!(
            alt_key(&char::from(slint::platform::Key::LeftArrow).to_string(), 7),
            Alt::Pass
        );
        assert_eq!(alt_key("", 7), Alt::Pass);
    }

    #[test]
    fn alt_and_a_digit_choose_the_phrase() {
        assert_eq!(for_digit(1), Some(0));
        assert_eq!(for_digit(9), Some(8));
        assert_eq!(for_digit(0), Some(9));
    }
}
