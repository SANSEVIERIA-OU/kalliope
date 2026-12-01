// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! The bench of #35: keystrokes saved on Italian phrases, typed right and with the errors of
//! aphasia, for each variant of the prediction. Results in `benchmarks/predizione/README.md`.
//!
//!     cargo run --release -p kalliope-predict --example banco -- ita_sentences.tsv [more.txt …]
//!
//! The first file is Tatoeba's export (id, language, sentence): one sentence in fifty, by id,
//! is held out for the tests, and none of them appears as such in what is counted. The other
//! files add text to count, one phrase per line.

use kalliope_predict::{
    Letters, Model, Options, Person, Pruning, propose, propose_letters, propose_mixed, words,
};
use std::collections::HashSet;
use std::time::{Duration, Instant};

/// A small deterministic generator (xorshift64*), so every run makes the same errors.
struct Dice(u64);

impl Dice {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 >> 12;
        self.0 ^= self.0 << 25;
        self.0 ^= self.0 >> 27;
        self.0.wrapping_mul(0x2545_f491_4f6c_dd1d)
    }
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
    fn chance(&mut self, p: f64) -> bool {
        (self.next() >> 11) as f64 / (1u64 << 53) as f64 <= p
    }
}

/// Neighbouring keys on a QWERTY keyboard.
fn neighbour(c: char, dice: &mut Dice) -> char {
    const ROWS: [&str; 3] = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
    for (r, row) in ROWS.iter().enumerate() {
        if let Some(i) = row.find(c) {
            let mut near: Vec<char> = Vec::new();
            for (r2, row2) in ROWS.iter().enumerate() {
                for (j, d) in row2.chars().enumerate() {
                    let dx = (j as f32 + 0.5 * r2 as f32) - (i as f32 + 0.5 * r as f32);
                    let dy = r2 as f32 - r as f32;
                    if d != c && (dx * dx + dy * dy).sqrt() <= 1.2 {
                        near.push(d);
                    }
                }
            }
            return near[dice.below(near.len())];
        }
    }
    c
}

/// One error of the kinds measured in post-stroke aphasia (Johansson-Malmeling et al. 2021):
/// omission 21.9, substitution 17.3, double 12.4, insertion 10.0, swap 6.7 (% of words).
fn spoil(word: &str, dice: &mut Dice) -> String {
    let mut c: Vec<char> = word.chars().collect();
    if c.len() < 3 || !c.iter().all(|x| x.is_alphabetic()) {
        return word.to_owned();
    }
    let n = c.len();
    let at = 1 + dice.below(n - 1); // the first letter is rarely wrong
    match dice.below(683) {
        0..219 => {
            c.remove(at);
        }
        219..392 => c[at] = neighbour(c[at], dice),
        392..516 => {
            if let Some(i) = (1..n).find(|&i| c[i] == c[i - 1]) {
                c.remove(i);
            } else {
                c.insert(at, c[at]);
            }
        }
        516..616 => {
            let extra = neighbour(c[at], dice);
            c.insert(at, extra);
        }
        _ => c.swap(at - 1, at),
    }
    c.into_iter().collect()
}

#[derive(Default)]
struct Tally {
    chars: usize,
    keys: usize,
    words: usize,
    right: usize,
    asks: usize,
    time: Duration,
    slowest: Duration,
}

impl Tally {
    fn line(&self, name: &str) {
        println!(
            "| {name} | {:.1} % | {:.1} % | {:.2} ms | {:.1} ms |",
            100.0 * (1.0 - self.keys as f64 / self.chars as f64),
            100.0 * self.right as f64 / self.words as f64,
            self.time.as_secs_f64() * 1000.0 / self.asks.max(1) as f64,
            self.slowest.as_secs_f64() * 1000.0,
        );
    }
}

/// Types `phrase` as a person would with the proposals in view: a word is taken with one key as
/// soon as it is proposed (with its space), or typed to the end as it comes out of the fingers.
/// With phrases on, a past phrase that is the one being said is taken with one key too.
#[allow(clippy::too_many_arguments)]
fn type_phrase(
    model: &Model,
    by_letters: Option<&Letters>,
    person: &Person,
    phrase: &str,
    o: &Options,
    phrases: bool,
    error_rate: f64,
    dice: &mut Dice,
    t: &mut Tally,
) {
    let ws = words(phrase);
    if ws.is_empty() {
        return;
    }
    let whole = ws.join(" ");
    t.chars += whole.chars().count();
    t.words += ws.len();
    let mut said: Vec<String> = Vec::new();
    for (n, w) in ws.iter().enumerate() {
        let typed = if dice.chance(error_rate) {
            spoil(w, dice)
        } else {
            w.clone()
        };
        let letters: Vec<char> = typed.chars().collect();
        let space = usize::from(n + 1 < ws.len());
        let mut done = false;
        for i in 0..=letters.len() {
            let start: String = letters[..i].iter().collect();
            if phrases {
                let found = person.phrases(&said, &start, o.errors, 2);
                // a past phrase comes back as it was written: the same words are the same phrase
                if found.iter().any(|f| words(f).join(" ") == whole) {
                    t.keys += i + 1;
                    t.right += ws.len() - n;
                    return;
                }
            }
            let began = Instant::now();
            let offered = match by_letters {
                Some(l) => propose_letters(model, l, person, &said, &start, o),
                None => propose(model, person, &said, &start, o),
            };
            let took = began.elapsed();
            t.time += took;
            t.slowest = t.slowest.max(took);
            t.asks += 1;
            if offered.iter().any(|x| x == w) {
                t.keys += i + 1;
                t.right += 1;
                done = true;
                break;
            }
        }
        if !done {
            t.keys += letters.len() + space;
            t.right += usize::from(typed == *w);
        }
        said.push(w.clone());
    }
}

/// As [`type_phrase`], with mixed models and without past phrases.
fn type_mixed(
    models: &[(&Model, f64)],
    person: &Person,
    phrase: &str,
    o: &Options,
    error_rate: f64,
    dice: &mut Dice,
    t: &mut Tally,
) {
    let ws = words(phrase);
    if ws.is_empty() {
        return;
    }
    t.chars += ws.join(" ").chars().count();
    t.words += ws.len();
    let mut said: Vec<String> = Vec::new();
    for (n, w) in ws.iter().enumerate() {
        let typed = if dice.chance(error_rate) {
            spoil(w, dice)
        } else {
            w.clone()
        };
        let letters: Vec<char> = typed.chars().collect();
        let space = usize::from(n + 1 < ws.len());
        let mut done = false;
        for i in 0..=letters.len() {
            let start: String = letters[..i].iter().collect();
            let began = Instant::now();
            let offered = propose_mixed(models, person, &said, &start, o);
            t.time += began.elapsed();
            t.asks += 1;
            if offered.iter().any(|x| x == w) {
                t.keys += i + 1;
                t.right += 1;
                done = true;
                break;
            }
        }
        if !done {
            t.keys += letters.len() + space;
            t.right += usize::from(typed == *w);
        }
        said.push(w.clone());
    }
}

/// A person who says some phrases again and again: 600 said from their own (150 here), the n-th
/// most common about 1/n as often (Zipf).
fn zipf_stream(own: &[&String]) -> Vec<String> {
    let weights: Vec<f64> = (1..=own.len()).map(|n| 1.0 / n as f64).collect();
    let sum: f64 = weights.iter().sum();
    let mut stream = Vec::new();
    let mut d = Dice(0xbeef);
    for _ in 0..600 {
        let mut x = (d.next() >> 11) as f64 / (1u64 << 53) as f64 * sum;
        let mut k = 0;
        while k + 1 < own.len() && x > weights[k] {
            x -= weights[k];
            k += 1;
        }
        stream.push(own[k].clone());
    }
    stream
}

/// The person's weights, from KALLIOPE_PESO="most,half" for tuning.
fn new_person() -> Person {
    let mut p = Person::default();
    if let Ok(v) = std::env::var("KALLIOPE_PESO") {
        let mut f = v.split(',').map(|x| x.parse::<f64>().expect("a number"));
        p.most = f.next().unwrap_or(p.most);
        p.half = f.next().unwrap_or(p.half);
    }
    p
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let tatoeba = std::fs::read_to_string(&args[0]).expect("Tatoeba's sentences");
    let mut train: Vec<String> = Vec::new();
    let mut held: Vec<String> = Vec::new();
    // KALLIOPE_UNA_SU=N counts one training sentence in N, to stand for a language with few phrases
    let one_in: u64 = std::env::var("KALLIOPE_UNA_SU")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(1);
    for line in tatoeba.lines() {
        let mut f = line.splitn(3, '\t');
        let (Some(id), Some(_), Some(text)) = (f.next(), f.next(), f.next()) else {
            continue;
        };
        let id: u64 = id.parse().unwrap_or(1);
        if id.is_multiple_of(50) {
            held.push(text.to_owned())
        } else if id.is_multiple_of(one_in) {
            train.push(text.to_owned())
        }
    }
    for extra in &args[1..] {
        let text = std::fs::read_to_string(extra).expect("text to count");
        train.extend(text.lines().map(str::to_owned));
    }
    let seen: HashSet<String> = train.iter().map(|p| words(p).join(" ")).collect();
    let mut tests: Vec<String> = held
        .into_iter()
        .filter(|p| (3..=15).contains(&words(p).len()) && !seen.contains(&words(p).join(" ")))
        .collect();
    tests.dedup();
    let mut dice = Dice(0x5eed);
    // a fixed sample, the same every run
    let mut sample = Vec::new();
    while sample.len() < 1000 && !tests.is_empty() {
        sample.push(tests.swap_remove(dice.below(tests.len())));
    }
    let began = Instant::now();
    // KALLIOPE_POTATURA=words,pairs,triples: the least counts kept (see Pruning)
    let prune = std::env::var("KALLIOPE_POTATURA")
        .ok()
        .map(|v| {
            let n: Vec<u32> = v.split(',').map(|x| x.parse().expect("a count")).collect();
            Pruning {
                words: n[0],
                pairs: n[1],
                triples: n[2],
            }
        })
        .unwrap_or_default();
    let model = Model::count(train.iter().map(String::as_str), prune);
    println!(
        "{} phrases counted, {} words, {} bigrams and {} trigrams kept, in {:.1} s; {} phrases to type\n",
        train.len(),
        model.len(),
        model.sizes().0,
        model.sizes().1,
        began.elapsed().as_secs_f64(),
        sample.len()
    );
    let base = Options {
        shown: 3,
        context: true,
        errors: true,
        person: true,
        error_weight: 3.0,
    };
    let variants: [(&str, Options); 4] = [
        (
            "how common each word is",
            Options {
                context: false,
                errors: false,
                person: false,
                ..base
            },
        ),
        (
            "+ the two words before (trigram)",
            Options {
                errors: false,
                person: false,
                ..base
            },
        ),
        (
            "+ typing errors accepted",
            Options {
                person: false,
                ..base
            },
        ),
        ("+ the person's own words", base),
    ];
    if let Ok(spec) = std::env::var("KALLIOPE_MISCELA") {
        // KALLIOPE_MISCELA=file:weight[,weight…]: a second model counted from that file alone,
        // mixed in with each weight; the first model is Tatoeba's alone
        let (file, weights) = spec.split_once(':').expect("file:weights");
        let text = std::fs::read_to_string(file).expect("text to count");
        let began = Instant::now();
        // KALLIOPE_MISCELA_MINIMO: how many times a word must appear in the second text to be kept
        let least = std::env::var("KALLIOPE_MISCELA_MINIMO")
            .ok()
            .and_then(|v| v.parse().ok())
            .unwrap_or(2);
        // KALLIOPE_MISCELA_POTATURA=pairs,triples: the least counts kept for the second model (0 for triples: none)
        let (pairs, triples) = std::env::var("KALLIOPE_MISCELA_POTATURA")
            .ok()
            .map(|v| {
                let n: Vec<u32> = v.split(',').map(|x| x.parse().expect("a count")).collect();
                (n[0], if n[1] == 0 { u32::MAX } else { n[1] })
            })
            .unwrap_or((1, 1));
        let second = Model::count(
            text.lines(),
            Pruning {
                words: least,
                pairs,
                triples,
            },
        );
        println!(
            "Second model: {} words (each seen {least} times or more), in {:.1} s\n",
            second.len(),
            began.elapsed().as_secs_f64()
        );
        println!(
            "| Weight of the second model | Keys saved, no errors | Words right | Keys saved, 30 % errors | Words right | Time per proposal |"
        );
        println!("|---|---|---|---|---|---|");
        let o = Options {
            person: false,
            ..base
        };
        for w in weights.split(',') {
            let w: f64 = w.parse().expect("a weight");
            let mut row = format!("| {w} |");
            let mut time = 0.0;
            for rate in [0.0, 0.3] {
                let mut t = Tally::default();
                let mut d = Dice(0xa5a5 + (rate * 100.0) as u64);
                let person = new_person();
                for p in &sample {
                    type_mixed(
                        &[(&model, 1.0 - w), (&second, w)],
                        &person,
                        p,
                        &o,
                        rate,
                        &mut d,
                        &mut t,
                    );
                }
                row += &format!(
                    " {:.1} % | {:.1} % |",
                    100.0 * (1.0 - t.keys as f64 / t.chars as f64),
                    100.0 * t.right as f64 / t.words as f64
                );
                time = t.time.as_secs_f64() * 1000.0 / t.asks.max(1) as f64;
            }
            println!("{row} {time:.2} ms |");
        }
        return;
    }
    if let Ok(order) = std::env::var("KALLIOPE_LETTERE") {
        let order: usize = order.parse().expect("an order");
        let began = Instant::now();
        let mut base_letters = Letters::new(order);
        train.iter().for_each(|p| base_letters.add(p));
        println!(
            "Letters of order {order} counted in {:.1} s\n",
            began.elapsed().as_secs_f64()
        );
        println!(
            "| Letter model, order {order}, errors accepted | Keys saved | Words right | Time per proposal | Slowest |"
        );
        println!("|---|---|---|---|---|");
        for rate in [0.0, 0.3] {
            let o = Options {
                person: false,
                ..base
            };
            let mut t = Tally::default();
            let mut d = Dice(0xa5a5 + (rate * 100.0) as u64);
            let person = new_person();
            for p in &sample {
                type_phrase(
                    &model,
                    Some(&base_letters),
                    &person,
                    p,
                    &o,
                    false,
                    rate,
                    &mut d,
                    &mut t,
                );
            }
            t.line(&format!("new phrases, {:.0} % errors", rate * 100.0));
        }
        drop(base_letters);
        let own: Vec<&String> = sample.iter().take(150).collect();
        let stream = zipf_stream(&own);
        for rate in [0.0, 0.3] {
            let mut letters = Letters::new(order);
            train.iter().for_each(|p| letters.add(p));
            let mut person = new_person();
            let mut t = Tally::default();
            let mut d = Dice(0xc0de + (rate * 100.0) as u64);
            for p in &stream {
                type_phrase(
                    &model,
                    Some(&letters),
                    &person,
                    p,
                    &base,
                    false,
                    rate,
                    &mut d,
                    &mut t,
                );
                person.said(p);
                letters.add(p);
            }
            t.line(&format!(
                "a person who repeats, learning, {:.0} % errors",
                rate * 100.0
            ));
        }
        return;
    }
    for rate in [0.0, 0.3] {
        println!(
            "### New phrases, {:.0} % of the words with an error, 3 proposals\n",
            rate * 100.0
        );
        println!("| Variant | Keys saved | Words right | Time per proposal | Slowest |");
        println!("|---|---|---|---|---|");
        for (name, o) in &variants {
            let mut person = new_person();
            let mut t = Tally::default();
            let mut d = Dice(0xa5a5 + (rate * 100.0) as u64);
            for p in &sample {
                type_phrase(&model, None, &person, p, o, false, rate, &mut d, &mut t);
                person.said(p);
            }
            t.line(name);
        }
        println!();
    }
    let own: Vec<&String> = sample.iter().take(150).collect();
    let stream = zipf_stream(&own);
    for rate in [0.0, 0.3] {
        println!(
            "### A person who repeats their phrases, {:.0} % of the words with an error\n",
            rate * 100.0
        );
        println!("| Variant | Keys saved | Words right | Time per proposal | Slowest |");
        println!("|---|---|---|---|---|");
        for (name, o, phrases) in [
            (
                "trigram and errors, no person",
                Options {
                    person: false,
                    ..base
                },
                false,
            ),
            ("+ the person's own words", base, false),
            ("+ their past phrases offered whole", base, true),
        ] {
            let mut person = new_person();
            let mut t = Tally::default();
            let mut d = Dice(0xc0de + (rate * 100.0) as u64);
            for p in &stream {
                type_phrase(&model, None, &person, p, &o, phrases, rate, &mut d, &mut t);
                person.said(p);
            }
            t.line(name);
        }
        println!();
    }
}
