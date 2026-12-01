// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! Loads prediction files and prints the proposals for a few beginnings, with the time it took:
//!
//!     cargo run --release -p kalliope-predict --example prova -- FILE.kpred "beginning" ["beginning" …]

use kalliope_predict::{Language, Options, Person, propose_in, words};
use std::time::Instant;

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let Some((file, beginnings)) = args.split_first() else {
        eprintln!("usage: prova FILE.kpred \"beginning\" …");
        std::process::exit(2);
    };
    let began = Instant::now();
    let bytes = std::fs::read(file).expect("the file");
    let language = Language::from_bytes(&bytes).expect("a prediction file");
    println!(
        "{}: {:.1} MB read in {:.0} ms",
        language.code,
        bytes.len() as f64 / 1e6,
        began.elapsed().as_secs_f64() * 1000.0
    );
    let person = Person::default();
    let o = Options::default();
    for b in beginnings {
        let typing: String = if b.ends_with(' ') {
            String::new()
        } else {
            words(b).pop().unwrap_or_default()
        };
        let mut said = words(b);
        if !typing.is_empty() {
            said.pop();
        }
        let t = Instant::now();
        let p = propose_in(&language, &person, &said, &typing, &o);
        println!(
            "  «{b}» → {} ({:.1} ms)",
            p.join(", "),
            t.elapsed().as_secs_f64() * 1000.0
        );
    }
}
