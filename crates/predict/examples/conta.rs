// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! Counts a language's prediction file from Tatoeba's phrases and Wikipedia's sentences; run by
//! `tools/predict_data.py`, which fetches them.
//!
//!     cargo run --release -p kalliope-predict --example conta -- OUT.kpred LANG WIKI_WEIGHT TATOEBA.txt WIKI.txt
//!
//! The cuts were measured on the bench (`benchmarks/predizione`, «Il peso dei file»): Tatoeba keeps
//! the words seen twice, every pair and the triples seen twice (the triples seen once would double
//! the file for one point); Wikipedia keeps the words seen 20 times and more, and, where it weighs
//! 0.3 or more because Tatoeba has few phrases, its pairs seen twice. Its triples never pay.

use kalliope_predict::{Language, Model, Pruning};
use std::time::Instant;

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let [out, lang, weight, tatoeba, wiki] = args.as_slice() else {
        eprintln!("usage: conta OUT.kpred LANG WIKI_WEIGHT TATOEBA.txt WIKI.txt");
        std::process::exit(2);
    };
    let weight: f64 = weight.parse().expect("a weight between 0 and 1");
    let began = Instant::now();
    let tatoeba = std::fs::read_to_string(tatoeba).expect("Tatoeba's phrases");
    let conversation = Model::count(
        tatoeba.lines(),
        Pruning {
            words: 2,
            pairs: 1,
            triples: 2,
        },
    );
    drop(tatoeba);
    let wiki = std::fs::read_to_string(wiki).expect("Wikipedia's sentences");
    let written = Model::count(
        wiki.lines(),
        Pruning {
            words: 20,
            pairs: if weight >= 0.3 { 2 } else { u32::MAX },
            triples: u32::MAX,
        },
    );
    drop(wiki);
    for (name, m) in [("Tatoeba", &conversation), ("Wikipedia", &written)] {
        let (pairs, triples) = m.sizes();
        eprintln!(
            "{lang}: {name}, {} words, {pairs} pairs, {triples} triples",
            m.len()
        );
        eprintln!("{lang}: {name}, {}", m.weight_report());
    }
    let language = Language {
        code: lang.clone(),
        models: vec![(1.0 - weight, conversation), (weight, written)],
    };
    let bytes = language.to_bytes();
    Language::from_bytes(&bytes).expect("the file reads back");
    let tmp = format!("{out}.part");
    std::fs::write(&tmp, &bytes).expect("the file written");
    std::fs::rename(&tmp, out).expect("the file in place");
    eprintln!(
        "{lang}: {:.1} MB in {:.0} s",
        bytes.len() as f64 / 1e6,
        began.elapsed().as_secs_f64()
    );
}
