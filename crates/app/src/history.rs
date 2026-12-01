// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! The phrases said, kept across restarts in the data folder of this computer only: newest first,
//! at most [`KEPT`], each once with how many times it was said. The window shows the newest
//! [`crate::HISTORY`]; all of them teach the word prediction and come back as whole phrases (#35, #36).
//!
//! A text file, one phrase per line under a header line, each line the times it was said, a tab and
//! the phrase, with `\` escaping line breaks and itself (the first version had the phrase alone).
//! Each save rewrites it atomically. A file that cannot be read as such (damaged, or written by
//! something else) is set aside as `history.txt.broken` and Kalliope starts with an empty history.

use std::path::{Path, PathBuf};

const HEADER: &str = "kalliope-history 2";
const HEADER_1: &str = "kalliope-history 1";
/// A history file larger than this is not a history: a thousand phrases fit in a few hundred kilobytes.
const MAX_BYTES: u64 = 8 << 20;
/// The phrases kept.
pub const KEPT: usize = 1000;

/// A phrase said, and how many times.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Said {
    pub text: String,
    pub times: u32,
}

impl Said {
    #[cfg(test)]
    pub fn new(text: &str) -> Said {
        Said {
            text: text.into(),
            times: 1,
        }
    }
}

impl PartialEq<&str> for Said {
    fn eq(&self, other: &&str) -> bool {
        self.text == *other
    }
}

/// Where the history is kept.
pub fn file() -> PathBuf {
    crate::paths::data_dir().join("history.txt")
}

/// The saved phrases; empty when there are none, and when the file is damaged (it is set aside,
/// and standard error says so).
pub fn load(path: &Path) -> Vec<Said> {
    let text = match std::fs::metadata(path) {
        Err(_) => return Vec::new(),
        Ok(m) if m.len() > MAX_BYTES => Err(format!("{} bytes", m.len())),
        Ok(_) => std::fs::read_to_string(path).map_err(|e| e.to_string()),
    };
    match text.and_then(|t| decode(&t)) {
        Ok(mut items) => {
            tidy(&mut items);
            items
        }
        Err(e) => {
            let broken = path.with_extension("txt.broken");
            let kept = std::fs::rename(path, &broken).is_ok();
            eprintln!(
                "kalliope: the phrase history in {} cannot be read ({e}); starting with an empty one{}",
                path.display(),
                if kept {
                    format!(", the old file is kept as {}", broken.display())
                } else {
                    String::new()
                }
            );
            Vec::new()
        }
    }
}

/// Saves `items` atomically; a failure goes to standard error (the phrases stay in the window).
pub fn save(path: &Path, items: &[Said]) {
    if let Err(e) = crate::paths::write_atomic(path, encode(items).as_bytes()) {
        eprintln!(
            "kalliope: cannot save the phrase history in {}: {e}",
            path.display()
        );
    }
}

/// Puts `text` first, once, counting one more time, and keeps the newest [`KEPT`].
pub fn add(items: &mut Vec<Said>, text: &str) {
    let times = items
        .iter()
        .position(|entry| entry.text == text)
        .map_or(0, |i| items.remove(i).times);
    items.insert(
        0,
        Said {
            text: text.into(),
            times: times.saturating_add(1),
        },
    );
    items.truncate(KEPT);
}

/// Takes `text` out of the history.
pub fn remove(items: &mut Vec<Said>, text: &str) -> bool {
    let before = items.len();
    items.retain(|entry| entry.text != text);
    items.len() != before
}

fn tidy(items: &mut Vec<Said>) {
    let mut seen = std::collections::HashSet::new();
    items.retain(|i| !i.text.trim().is_empty() && seen.insert(i.text.clone()));
    items.truncate(KEPT);
}

fn encode(items: &[Said]) -> String {
    let mut out = format!("{HEADER}\n");
    for item in items {
        out.push_str(&format!("{}\t", item.times.max(1)));
        for c in item.text.chars() {
            match c {
                '\\' => out.push_str("\\\\"),
                '\n' => out.push_str("\\n"),
                '\r' => out.push_str("\\r"),
                c => out.push(c),
            }
        }
        out.push('\n');
    }
    out
}

fn decode(text: &str) -> Result<Vec<Said>, String> {
    let mut lines = text.lines();
    let counted = match lines.next() {
        Some(HEADER) => true,
        Some(HEADER_1) => false,
        _ => return Err("no Kalliope header".into()),
    };
    lines
        .filter(|l| !l.is_empty())
        .map(|line| {
            let (times, line) = if counted {
                let (n, rest) = line.split_once('\t').ok_or("a line without its count")?;
                (
                    n.parse::<u32>()
                        .map_err(|_| format!("a bad count {n}"))?
                        .max(1),
                    rest,
                )
            } else {
                (1, line)
            };
            let mut out = String::with_capacity(line.len());
            let mut chars = line.chars();
            while let Some(c) = chars.next() {
                if c != '\\' {
                    out.push(c);
                    continue;
                }
                match chars.next() {
                    Some('\\') => out.push('\\'),
                    Some('n') => out.push('\n'),
                    Some('r') => out.push('\r'),
                    other => return Err(format!("bad escape \\{}", other.unwrap_or(' '))),
                }
            }
            Ok(Said { text: out, times })
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn dir(name: &str) -> PathBuf {
        let d =
            std::env::temp_dir().join(format!("kalliope-history-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(&d).unwrap();
        d
    }

    #[test]
    fn phrases_survive_a_restart_newest_first_and_once() {
        let path = dir("restart").join("history.txt");
        assert!(load(&path).is_empty());
        let mut items = Vec::new();
        for text in ["Buongiorno", "Righe\ndue", "C:\\percorso", "Buongiorno"] {
            add(&mut items, text);
            save(&path, &items);
        }
        let loaded = load(&path);
        assert_eq!(loaded, ["Buongiorno", "C:\\percorso", "Righe\ndue"]);
        assert_eq!(loaded[0].times, 2);
        assert_eq!(loaded[1].times, 1);
        assert!(remove(&mut items, "C:\\percorso"));
        assert!(!remove(&mut items, "mai detta"));
        assert_eq!(items, ["Buongiorno", "Righe\ndue"]);
        for i in 0..KEPT + 40 {
            add(&mut items, &format!("frase {i}"));
        }
        save(&path, &items);
        let loaded = load(&path);
        assert_eq!(loaded.len(), KEPT);
        assert_eq!(loaded[0], format!("frase {}", KEPT + 39).as_str());
        save(&path, &[]);
        assert!(load(&path).is_empty());
    }

    #[test]
    fn a_damaged_file_gives_an_empty_history_and_is_kept_aside() {
        let d = dir("broken");
        let path = d.join("history.txt");
        for bad in [
            &b"\xff\xfe\x00garbage"[..],
            b"not a history\nciao\n",
            b"kalliope-history 1\nrotta\\q\n",
            b"kalliope-history 2\nsenza conto\n",
            b"kalliope-history 2\nx\tconto sbagliato\n",
        ] {
            std::fs::write(&path, bad).unwrap();
            assert!(load(&path).is_empty());
            assert!(!path.exists());
            assert_eq!(std::fs::read(d.join("history.txt.broken")).unwrap(), bad);
        }
        // Saving afterwards works as usual.
        save(&path, &[Said::new("dopo")]);
        assert_eq!(load(&path), ["dopo"]);
    }

    #[test]
    fn duplicates_and_blank_lines_in_the_file_are_tidied() {
        let path = dir("tidy").join("history.txt");
        std::fs::write(&path, "kalliope-history 1\nuno\n\n  \nuno\ndue\n").unwrap();
        assert_eq!(load(&path), ["uno", "due"]);
    }

    #[test]
    fn the_first_version_of_the_file_still_reads() {
        let path = dir("v1").join("history.txt");
        std::fs::write(&path, "kalliope-history 1\nciao\na capo\\nqui\n").unwrap();
        let loaded = load(&path);
        assert_eq!(loaded, ["ciao", "a capo\nqui"]);
        assert!(loaded.iter().all(|s| s.times == 1));
        save(&path, &loaded);
        assert!(
            std::fs::read_to_string(&path)
                .unwrap()
                .starts_with("kalliope-history 2\n1\tciao\n")
        );
    }
}
