// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! Word prediction on the computer, deterministic: the same words typed after the same phrases
//! always give the same proposals, from a few tables and no neural model.
//!
//! Three parts, as in the noisy channel of spelling correction (Brill and Moore 2000; Duan and
//! Hsu 2011), the research in `design/lavoro/ricerca/predizione-cronologia.md`:
//! - the language, a word trigram with interpolated modified Kneser-Ney smoothing (Chen and
//!   Goodman), counted from free texts;
//! - the person, the words and pairs of their own phrases, mixed with the language;
//! - the errors, a weighted edit distance between what was typed and the start of each word:
//!   letters left out or added, doubles, swaps, neighbouring keys, missing accents.
//!
//! This is the bench version (`examples/banco.rs`): plain hash maps, a sorted vocabulary walked
//! like a trie. The program will keep the same scores in compact tables.

use std::collections::HashMap;

mod file;
pub use file::Language;

/// The words of a text in lower case. An apostrophe ends its word and stays with it, as Italian
/// elides: «dell'acqua» is «dell'» and «acqua».
pub fn words(text: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut word = String::new();
    for c in text.chars() {
        if c.is_alphanumeric() {
            word.extend(c.to_lowercase());
        } else if (c == '\'' || c == '’') && !word.is_empty() {
            word.push('\'');
            out.push(std::mem::take(&mut word));
        } else if !word.is_empty() {
            out.push(std::mem::take(&mut word));
        }
    }
    if !word.is_empty() {
        out.push(word);
    }
    out
}

/// The start of a phrase, as a context word.
const START: u32 = 0;

/// Followers kept per context: the proposals before any letter come from them.
const FOLLOWERS: usize = 8;

/// Discounts of modified Kneser-Ney for counts of 1, 2 and 3 or more, from the counts of counts.
fn discounts(n: [u64; 4]) -> [f64; 3] {
    let [n1, n2, n3, n4] = n.map(|x| x.max(1) as f64);
    let y = n1 / (n1 + 2.0 * n2);
    [
        (1.0 - 2.0 * y * n2 / n1).clamp(0.05, 0.95),
        (2.0 - 3.0 * y * n3 / n2).clamp(0.1, 1.9),
        (3.0 - 4.0 * y * n4 / n3).clamp(0.15, 2.9),
    ]
}

fn discount(d: &[f64; 3], count: u32) -> f64 {
    d[(count.min(3) - 1) as usize]
}

/// A follower and its count share one number: the word in the high 22 bits (up to four million
/// words), the count in the low 10, exact up to 767 and within 2.5 % beyond.
const COUNT_BITS: u32 = 10;
const COUNT_MASK: u32 = (1 << COUNT_BITS) - 1;
/// The most words a model holds.
const MAX_WORDS: usize = 1 << (32 - COUNT_BITS);
const EXACT: u32 = 768;
const STEP: f64 = 1.05;

fn pack(word: u32, count: u32) -> u32 {
    let q = if count < EXACT {
        count
    } else {
        let steps = ((count as f64 / EXACT as f64).ln() / STEP.ln()).round() as u32;
        (EXACT + steps).min(COUNT_MASK)
    };
    word << COUNT_BITS | q
}

fn unpack_count(entry: u32) -> u32 {
    let q = entry & COUNT_MASK;
    if q < EXACT {
        q
    } else {
        (EXACT as f64 * STEP.powi((q - EXACT) as i32)).round() as u32
    }
}

/// One order of the model in flat arrays: the contexts in order, and for each its followers
/// sorted by word, its total, how many followers were seen once, twice and three
/// or more times, and its most common followers.
#[derive(Default)]
struct Level {
    /// The contexts, sorted (a word, or two words as `u << 32 | v`).
    keys: Vec<u64>,
    /// Where each context's followers start in `entry`; one more at the end.
    start: Vec<u32>,
    total: Vec<u32>,
    /// The share each context leaves to the shorter one (Kneser-Ney's gamma): the discounts times
    /// how many followers were seen once, twice and three or more times, over the total.
    gamma: Vec<f32>,
    /// Each follower and its count in one number ([`pack`]), sorted by word.
    entry: Vec<u32>,
    /// The contexts with more than [`FOLLOWERS`] followers, and their most common ones, that many
    /// for each (the others' are all their followers).
    top_of: Vec<u32>,
    top: Vec<u32>,
}

impl Level {
    /// From (context, follower, count) sorted by context then follower, keeping the followers seen
    /// at least `least` times. A context is counted from what it keeps, so it stays a distribution
    /// and what it drops goes to the shorter context.
    fn build(entries: impl Iterator<Item = (u64, u32, u32)>, least: u32, d: &[f64; 3]) -> Level {
        let mut l = Level::default();
        let mut counts: Vec<[u32; 3]> = Vec::new();
        let mut last = None;
        for (key, w, c) in entries {
            if c < least {
                continue;
            }
            if last != Some(key) {
                l.close();
                l.keys.push(key);
                l.start.push(l.entry.len() as u32);
                l.total.push(0);
                counts.push([0; 3]);
                last = Some(key);
            }
            let k = l.keys.len() - 1;
            l.total[k] = l.total[k].saturating_add(c);
            counts[k][(c.min(3) - 1) as usize] += 1;
            l.entry.push(pack(w, c));
        }
        l.close();
        l.gamma = counts
            .iter()
            .zip(&l.total)
            .map(|(n, &t)| {
                ((0..3).map(|i| d[i] * n[i] as f64).sum::<f64>() / t as f64).min(1.0) as f32
            })
            .collect();
        l.start.push(l.entry.len() as u32);
        l
    }

    /// Records the most common followers of the context just finished.
    fn close(&mut self) {
        let Some(&from) = self.start.last() else {
            return;
        };
        let from = from as usize;
        if self.entry.len() - from <= FOLLOWERS {
            return;
        }
        let mut order: Vec<usize> = (from..self.entry.len()).collect();
        let count = |i: usize| self.entry[i] & COUNT_MASK;
        order.sort_by(|&a, &b| count(b).cmp(&count(a)).then(a.cmp(&b)));
        self.top_of.push((self.keys.len() - 1) as u32);
        self.top.extend(
            order
                .iter()
                .take(FOLLOWERS)
                .map(|&i| self.entry[i] >> COUNT_BITS),
        );
    }

    fn find(&self, key: u64) -> Option<usize> {
        self.keys.binary_search(&key).ok()
    }

    fn followers(&self, k: usize) -> std::ops::Range<usize> {
        self.start[k] as usize..self.start[k + 1] as usize
    }

    fn count_of(&self, k: usize, w: u32) -> u32 {
        let r = self.followers(k);
        match self.entry[r.clone()].binary_search_by_key(&w, |e| e >> COUNT_BITS) {
            Ok(i) => unpack_count(self.entry[r.start + i]),
            Err(_) => 0,
        }
    }

    fn top(&self, k: usize) -> Vec<u32> {
        match self.top_of.binary_search(&(k as u32)) {
            Ok(i) => self.top[i * FOLLOWERS..(i + 1) * FOLLOWERS].to_vec(),
            Err(_) => self.entry[self.followers(k)]
                .iter()
                .map(|e| e >> COUNT_BITS)
                .collect(),
        }
    }

    /// P(w | context k), with the shorter context's `lower` for what it lacks.
    fn p(&self, k: usize, w: u32, d: &[f64; 3], lower: f64) -> f64 {
        let c = self.count_of(k, w);
        let total = self.total[k] as f64;
        let kept = if c > 0 {
            (c as f64 - discount(d, c)).max(0.0) / total
        } else {
            0.0
        };
        kept + self.gamma[k] as f64 * lower
    }
}

/// The language: a word trigram with interpolated modified Kneser-Ney, in flat arrays that
/// load as they are saved.
pub struct Model {
    /// Sorted, so the words that start the same sit together; index 0 is the phrase start (the
    /// empty word, first in the order).
    vocab: Vec<String>,
    /// How many distinct words come before each word.
    before: Vec<u32>,
    pairs_seen: u64,
    /// Bigrams, as continuations (how many distinct words come before them).
    pairs: Level,
    /// Trigrams, as counted.
    triples: Level,
    d1: [f64; 3],
    d2: [f64; 3],
    d3: [f64; 3],
    /// The most frequent words, for a proposal with no context to go on.
    common: Vec<u32>,
}

/// How a model is cut down when it is counted.
#[derive(Clone, Copy, Debug)]
pub struct Pruning {
    /// The words seen fewer times than this are left out.
    pub words: u32,
    /// The bigrams with fewer distinct words before them than this are left out.
    pub pairs: u32,
    /// The trigrams seen fewer times than this are left out; `u32::MAX` keeps none.
    pub triples: u32,
}

impl Default for Pruning {
    fn default() -> Self {
        Pruning {
            words: 2,
            pairs: 1,
            triples: 1,
        }
    }
}

impl Model {
    /// Counts `phrases`, keeping the words seen at least `min_count` times.
    pub fn train<'a>(phrases: impl Iterator<Item = &'a str> + Clone, min_count: u32) -> Model {
        Model::count(
            phrases,
            Pruning {
                words: min_count,
                ..Pruning::default()
            },
        )
    }

    /// Counts `phrases`, cut down as `prune` says.
    pub fn count<'a>(phrases: impl Iterator<Item = &'a str> + Clone, prune: Pruning) -> Model {
        let mut freq: HashMap<String, u32> = HashMap::new();
        for p in phrases.clone() {
            for w in words(p) {
                *freq.entry(w).or_default() += 1;
            }
        }
        let mut vocab: Vec<String> = freq
            .into_iter()
            .filter(|(_, c)| *c >= prune.words)
            .map(|(w, _)| w)
            .collect();
        vocab.push(String::new());
        vocab.sort();
        // the rarest words go first when there are more than a model can hold
        assert!(
            vocab.len() <= MAX_WORDS,
            "more than {MAX_WORDS} words: raise the least count"
        );
        let index: HashMap<&str, u32> = vocab
            .iter()
            .enumerate()
            .map(|(i, w)| (w.as_str(), i as u32))
            .collect();
        let mut triples: HashMap<(u32, u32, u32), u32> = HashMap::new();
        for p in phrases {
            // a phrase is cut at its first unknown word: what follows has no known context
            let mut u = START;
            let mut v = START;
            for w in words(p)
                .iter()
                .map_while(|w| index.get(w.as_str()).copied())
            {
                *triples.entry((u, v, w)).or_default() += 1;
                u = v;
                v = w;
            }
        }
        drop(index);
        // Kneser-Ney: the lower orders count distinct contexts, not occurrences.
        let mut pair_before: HashMap<(u32, u32), u32> = HashMap::new();
        let mut n3 = [0u64; 4];
        for (&(_, v, w), &c) in &triples {
            *pair_before.entry((v, w)).or_default() += 1;
            if c <= 4 {
                n3[c as usize - 1] += 1;
            }
        }
        let mut before = vec![0u32; vocab.len()];
        let mut n2 = [0u64; 4];
        for (&(_, w), &c) in &pair_before {
            before[w as usize] += 1;
            if c <= 4 {
                n2[c as usize - 1] += 1;
            }
        }
        let mut n1 = [0u64; 4];
        for &c in &before {
            if (1..=4).contains(&c) {
                n1[c as usize - 1] += 1;
            }
        }
        let pairs_seen = pair_before.len() as u64;
        let mut t: Vec<(u64, u32, u32)> = triples
            .into_iter()
            .map(|((u, v, w), c)| ((u as u64) << 32 | v as u64, w, c))
            .collect();
        t.sort_unstable();
        let (d1, d2, d3) = (discounts(n1), discounts(n2), discounts(n3));
        let triples = Level::build(t.into_iter(), prune.triples, &d3);
        let mut p: Vec<(u64, u32, u32)> = pair_before
            .into_iter()
            .map(|((v, w), c)| (v as u64, w, c))
            .collect();
        p.sort_unstable();
        let pairs = Level::build(p.into_iter(), prune.pairs, &d2);
        let mut common: Vec<u32> = (1..vocab.len() as u32).collect();
        common.sort_by_key(|&w| std::cmp::Reverse(before[w as usize]));
        common.truncate(200);
        Model {
            vocab,
            before,
            pairs_seen,
            pairs,
            triples,
            d1,
            d2,
            d3,
            common,
        }
    }

    pub fn len(&self) -> usize {
        self.vocab.len() - 1
    }

    pub fn is_empty(&self) -> bool {
        self.len() == 0
    }

    /// Where the bytes go: the words, then for bigrams and trigrams their contexts, followers and
    /// most common followers.
    pub fn weight_report(&self) -> String {
        let level = |l: &Level| {
            format!(
                "{} contexts {:.1} MB, {} followers {:.1} MB, tops {:.1} MB",
                l.keys.len(),
                (l.keys.len() * 24) as f64 / 1e6,
                l.entry.len(),
                (l.entry.len() * 4) as f64 / 1e6,
                (l.top.len() * 4) as f64 / 1e6
            )
        };
        let words: usize = self.vocab.iter().map(|w| w.len() + 1 + 4).sum();
        format!(
            "words {:.1} MB; pairs: {}; triples: {}",
            words as f64 / 1e6,
            level(&self.pairs),
            level(&self.triples)
        )
    }

    /// Bigrams and trigrams kept.
    pub fn sizes(&self) -> (usize, usize) {
        (self.pairs.entry.len(), self.triples.entry.len())
    }

    fn id(&self, word: &str) -> Option<u32> {
        self.vocab
            .binary_search_by(|w| w.as_str().cmp(word))
            .ok()
            .map(|i| i as u32)
    }

    fn p1(&self, w: u32) -> f64 {
        // a share of the mass for words never seen after another, so nothing is zero
        let n = self.vocab.len() as f64;
        let b = self.before[w as usize] as f64;
        let d = self.d1[0];
        let kept = (b - d).max(0.0) / self.pairs_seen as f64;
        let spare = d * (self.vocab.len() - 1) as f64 / self.pairs_seen as f64;
        kept + spare / n
    }

    /// The probability of a word this model never saw.
    fn p_unknown(&self) -> f64 {
        self.d1[0] * (self.vocab.len() - 1) as f64
            / self.pairs_seen as f64
            / self.vocab.len() as f64
    }

    fn p2(&self, v: u32, w: u32) -> f64 {
        match self.pairs.find(v as u64) {
            Some(k) => self.pairs.p(k, w, &self.d2, self.p1(w)),
            None => self.p1(w),
        }
    }

    /// P(w | u v).
    fn p3(&self, u: u32, v: u32, w: u32) -> f64 {
        match self.triples.find((u as u64) << 32 | v as u64) {
            Some(k) => self.triples.p(k, w, &self.d3, self.p2(v, w)),
            None => self.p2(v, w),
        }
    }

    /// The words most likely next after `u v`, before any letter: the common ones, then the
    /// usual followers of both contexts.
    fn next_words(&self, u: u32, v: u32) -> Vec<u32> {
        let mut ids = self.common.clone();
        if let Some(k) = self.triples.find((u as u64) << 32 | v as u64) {
            ids.extend(self.triples.top(k));
        }
        if let Some(k) = self.pairs.find(v as u64) {
            ids.extend(self.pairs.top(k));
        }
        ids
    }

    /// The last two words of the context as ids; an unknown word leaves no context.
    fn context(&self, context: &[String]) -> (u32, u32) {
        let id = |w: Option<&String>| match w {
            None => Some(START),
            Some(w) => self.id(w),
        };
        let n = context.len();
        let v = id(n.checked_sub(1).map(|i| &context[i]));
        let u = id(n.checked_sub(2).map(|i| &context[i]));
        match (u, v) {
            (Some(u), Some(v)) => (u, v),
            // unknown: as at the start of a phrase, the most general context there is
            _ => (START, START),
        }
    }

    /// The range of the sorted vocabulary that starts with `prefix`.
    fn starting_with(&self, prefix: &str) -> std::ops::Range<usize> {
        let from = self.vocab.partition_point(|w| w.as_str() < prefix);
        let to = from + self.vocab[from..].partition_point(|w| w.starts_with(prefix));
        from.max(1)..to.max(1)
    }
}

/// The person's own words: what they said, counted, and mixed with the language.
pub struct Person {
    /// The most the person's words weigh, and after how many words they weigh half that.
    pub most: f64,
    pub half: f64,
    words: HashMap<String, u32>,
    pairs: HashMap<(String, String), u32>,
    after: HashMap<String, u32>,
    total: u32,
    phrases: Vec<(String, Vec<String>, u32, u64)>,
    clock: u64,
}

impl Default for Person {
    fn default() -> Self {
        Person {
            // measured on the bench: 0.3 and 500 cost 0.7 points on phrases never said before and
            // gain 13 on a person who repeats theirs (benchmarks/predizione)
            most: 0.3,
            half: 500.0,
            words: HashMap::new(),
            pairs: HashMap::new(),
            after: HashMap::new(),
            total: 0,
            phrases: Vec::new(),
            clock: 0,
        }
    }
}

impl Person {
    /// One more phrase said.
    pub fn said(&mut self, phrase: &str) {
        self.said_times(phrase, 1);
    }

    /// A phrase said `times` times, the last of them now (the history read at start).
    pub fn said_times(&mut self, phrase: &str, times: u32) {
        let ws = words(phrase);
        let mut prev = String::new();
        for w in &ws {
            *self.words.entry(w.clone()).or_default() += times;
            *self.pairs.entry((prev.clone(), w.clone())).or_default() += times;
            *self.after.entry(prev).or_default() += times;
            self.total += times;
            prev = w.clone();
        }
        self.clock += 1;
        let text = phrase.trim().to_owned();
        if let Some(p) = self.phrases.iter_mut().find(|p| p.1 == ws) {
            // the same words: the newest way of writing them is the one offered
            p.0 = text;
            p.2 += times;
            p.3 = self.clock;
        } else if !ws.is_empty() {
            self.phrases.push((text, ws, times, self.clock));
        }
    }

    fn p(&self, prev: Option<&String>, w: &str) -> f64 {
        if self.total == 0 {
            return 0.0;
        }
        let uni = self.words.get(w).copied().unwrap_or(0) as f64 / self.total as f64;
        let prev = prev.cloned().unwrap_or_default();
        let after = self.after.get(&prev).copied().unwrap_or(0);
        if after == 0 {
            return uni;
        }
        let pair = self.pairs.get(&(prev, w.to_owned())).copied().unwrap_or(0) as f64;
        0.6 * pair / after as f64 + 0.4 * uni
    }

    /// How much the person's words weigh against the language: more as they say more.
    fn weight(&self) -> f64 {
        let n = self.total as f64;
        self.most * n / (n + self.half)
    }

    /// Past phrases that go on from what is written, most used and most recent first (zoxide's
    /// tiers on the age in phrases said since). The last word typed may be unfinished or wrong.
    pub fn phrases(&self, said: &[String], typing: &str, errors: bool, k: usize) -> Vec<String> {
        let mut found: Vec<(f64, &String)> = Vec::new();
        for (text, ws, count, last) in &self.phrases {
            if ws.len() <= said.len() || ws[..said.len()] != *said {
                continue;
            }
            let next = &ws[said.len()];
            let cost = if errors {
                prefix_cost(typing, next, bound(typing))
            } else if next.starts_with(typing) {
                Some(0.0)
            } else {
                None
            };
            let Some(cost) = cost else { continue };
            let age = self.clock - last;
            let tier = if age < 5 {
                4.0
            } else if age < 50 {
                2.0
            } else if age < 500 {
                0.5
            } else {
                0.25
            };
            found.push(((*count as f64 * tier).ln() - 3.0 * cost, text));
        }
        found.sort_by(|a, b| b.0.total_cmp(&a.0).then_with(|| a.1.cmp(b.1)));
        found.into_iter().take(k).map(|(_, t)| t.clone()).collect()
    }
}

/// How far a typed start may be from a word: none in the first two letters but a double, then
/// one mistake, then two.
fn bound(typed: &str) -> f64 {
    match typed.chars().count() {
        0 => 0.0,
        1..=2 => 0.5,
        3..=4 => 1.0,
        _ => 2.0,
    }
}

/// Where a key sits on a QWERTY keyboard, rows staggered as on the real one.
fn key(c: char) -> Option<(f32, f32)> {
    const ROWS: [&str; 3] = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
    for (r, row) in ROWS.iter().enumerate() {
        if let Some(i) = row.find(c) {
            return Some((i as f32 + 0.5 * r as f32, r as f32));
        }
    }
    None
}

/// The letter without its accent, for the accents people leave out: «perche» for «perché».
fn plain(c: char) -> char {
    match c {
        'à' | 'á' | 'â' | 'ä' | 'ã' => 'a',
        'è' | 'é' | 'ê' | 'ë' => 'e',
        'ì' | 'í' | 'î' | 'ï' => 'i',
        'ò' | 'ó' | 'ô' | 'ö' | 'õ' => 'o',
        'ù' | 'ú' | 'û' | 'ü' => 'u',
        _ => c,
    }
}

/// The cost of typing `t` for intended `w`, one letter each.
fn substitution(t: char, w: char) -> f64 {
    if t == w {
        0.0
    } else if plain(t) == plain(w) {
        0.2
    } else if let (Some(a), Some(b)) = (key(t), key(w))
        && ((a.0 - b.0).powi(2) + (a.1 - b.1).powi(2)).sqrt() <= 1.2
    {
        0.7
    } else {
        1.2
    }
}

/// The least cost of typing `typed` as the start of `word`, if within `bound`: a weighted
/// Damerau-Levenshtein distance from `typed` to the best prefix of `word`.
pub fn prefix_cost(typed: &str, word: &str, bound: f64) -> Option<f64> {
    let t: Vec<char> = typed.chars().collect();
    let w: Vec<char> = word.chars().collect();
    let mut cols: Vec<Vec<f64>> = Vec::with_capacity(w.len() + 1);
    cols.push(insertions(&t));
    let mut best = cols[0][t.len()];
    for j in 1..=w.len() {
        let col = column(&t, &w, j, &cols);
        best = best.min(col[t.len()]);
        let floor = col.iter().copied().fold(f64::INFINITY, f64::min);
        cols.push(col);
        if floor > bound {
            break;
        }
    }
    (best <= bound).then_some(best)
}

/// Column 0: every typed letter extra.
fn insertions(t: &[char]) -> Vec<f64> {
    let mut col = vec![0.0; t.len() + 1];
    for i in 1..=t.len() {
        col[i] = col[i - 1]
            + if i > 1 && t[i - 1] == t[i - 2] {
                0.4
            } else {
                0.9
            };
    }
    col
}

/// Column `j` of the distance table: typed `t[..i]` against intended `w[..j]`.
fn column(t: &[char], w: &[char], j: usize, cols: &[Vec<f64>]) -> Vec<f64> {
    let prev = &cols[j - 1];
    let wc = w[j - 1];
    // a letter of the word left out; half if it doubles the one before (a double typed single)
    let left_out = if j > 1 && w[j - 2] == wc { 0.4 } else { 0.8 };
    let mut col = vec![0.0; t.len() + 1];
    col[0] = prev[0] + left_out;
    for i in 1..=t.len() {
        let tc = t[i - 1];
        let extra = if i > 1 && t[i - 2] == tc { 0.4 } else { 0.9 };
        let mut c = (prev[i - 1] + substitution(tc, wc))
            .min(prev[i] + left_out)
            .min(col[i - 1] + extra);
        if i > 1 && j > 1 && tc == w[j - 2] && t[i - 2] == wc {
            c = c.min(cols[j - 2][i - 2] + 0.8);
        }
        col[i] = c;
    }
    col
}

/// How the proposals are made.
#[derive(Clone, Copy, Debug)]
pub struct Options {
    /// Proposals shown.
    pub shown: usize,
    /// Use the trigram (otherwise only how common each word is).
    pub context: bool,
    /// Accept typing mistakes.
    pub errors: bool,
    /// Mix in the person's words.
    pub person: bool,
    /// How much a unit of error cost weighs against the language, in natural log.
    pub error_weight: f64,
}

impl Default for Options {
    fn default() -> Self {
        Options {
            shown: 3,
            context: true,
            errors: true,
            person: true,
            error_weight: 3.0,
        }
    }
}

/// The proposals for the word being typed, `typing` its letters so far (none: the next word),
/// after the words of the phrase already written.
pub fn propose(
    model: &Model,
    person: &Person,
    context: &[String],
    typing: &str,
    o: &Options,
) -> Vec<String> {
    propose_mixed(&[(model, 1.0)], person, context, typing, o)
}

/// As [`propose`], from the models of a language file.
pub fn propose_in(
    language: &Language,
    person: &Person,
    context: &[String],
    typing: &str,
    o: &Options,
) -> Vec<String> {
    let models: Vec<(&Model, f64)> = language.models.iter().map(|(w, m)| (m, *w)).collect();
    propose_mixed(&models, person, context, typing, o)
}

/// As [`propose`], from several languages models mixed with their weights (which sum to one):
/// the conversation of Tatoeba with the written language of Wikipedia, say.
pub fn propose_mixed(
    models: &[(&Model, f64)],
    person: &Person,
    context: &[String],
    typing: &str,
    o: &Options,
) -> Vec<String> {
    let contexts: Vec<(u32, u32)> = models
        .iter()
        .map(|(m, _)| {
            if o.context {
                m.context(context)
            } else {
                (START, START)
            }
        })
        .collect();
    let mix = if o.person { person.weight() } else { 0.0 };
    let prev = context.last();
    let score = |w: &str, cost: f64| {
        let mut lang = 0.0;
        for ((m, weight), &(u, v)) in models.iter().zip(&contexts) {
            lang += weight
                * match m.id(w) {
                    Some(id) if o.context => m.p3(u, v, id),
                    Some(id) => m.p1(id),
                    None => m.p_unknown(),
                };
        }
        let own = if mix > 0.0 { person.p(prev, w) } else { 0.0 };
        let p = (1.0 - mix) * lang + mix * own;
        p.max(1e-12).ln() - o.error_weight * cost
    };
    let mut candidates: Vec<(&str, f64)> = Vec::new();
    for ((model, _), &(u, v)) in models.iter().zip(&contexts) {
        if typing.is_empty() {
            for id in model.next_words(u, v) {
                candidates.push((&model.vocab[id as usize], 0.0));
            }
        } else if o.errors {
            walk(model, typing, bound(typing), &mut candidates);
        } else {
            for i in model.starting_with(typing) {
                candidates.push((&model.vocab[i], 0.0));
            }
        }
    }
    if mix > 0.0 {
        for w in person.words.keys() {
            let cost = if o.errors {
                prefix_cost(typing, w, bound(typing))
            } else {
                w.starts_with(typing).then_some(0.0)
            };
            if let Some(c) = cost {
                candidates.push((w, c));
            }
        }
    }
    // the same word from several sources: once, at its least cost
    candidates.sort_by(|a, b| a.0.cmp(b.0).then(a.1.total_cmp(&b.1)));
    candidates.dedup_by(|a, b| a.0 == b.0);
    let mut ranked: Vec<(&str, f64)> = candidates
        .into_iter()
        .map(|(w, cost)| (w, score(w, cost)))
        .collect();
    ranked.sort_by(|a, b| b.1.total_cmp(&a.1).then_with(|| a.0.cmp(b.0)));
    ranked
        .into_iter()
        .take(o.shown)
        .map(|(w, _)| w.to_owned())
        .collect()
}

/// The words within `bound` of `typed`, walking the sorted vocabulary as a trie: the columns of
/// a shared start are kept, and a start already too far skips every word that begins with it.
fn walk<'m>(model: &'m Model, typed: &str, bound: f64, out: &mut Vec<(&'m str, f64)>) {
    let t: Vec<char> = typed.chars().collect();
    let mut cols: Vec<Vec<f64>> = vec![insertions(&t)];
    let mut bests: Vec<f64> = vec![cols[0][t.len()]];
    let mut prev: Vec<char> = Vec::new();
    let mut i = 1;
    while i < model.vocab.len() {
        let w: Vec<char> = model.vocab[i].chars().collect();
        let shared = prev.iter().zip(&w).take_while(|(a, b)| a == b).count();
        cols.truncate(shared + 1);
        bests.truncate(shared + 1);
        let mut dead = None;
        for j in shared + 1..=w.len() {
            let col = column(&t, &w, j, &cols);
            let floor = col.iter().copied().fold(f64::INFINITY, f64::min);
            bests.push(bests[j - 1].min(col[t.len()]));
            cols.push(col);
            if floor > bound {
                dead = Some(j);
                break;
            }
        }
        let best = bests[bests.len() - 1];
        if best <= bound {
            out.push((&model.vocab[i], best));
        }
        prev = w;
        if let Some(j) = dead {
            // every word that starts with these j letters ends as this one: no later letter can
            // come back within the bound, so their cost is the best already reached
            let stem: String = prev[..j].iter().collect();
            let next = i + model.vocab[i..].partition_point(|v| v.starts_with(&stem));
            if best <= bound {
                out.extend(model.vocab[i + 1..next].iter().map(|v| (v.as_str(), best)));
            }
            i = next.max(i + 1);
            prev.truncate(j);
        } else {
            i += 1;
        }
    }
}

/// The second way, for comparison: a letter model, as Dasher and Presage predict and as the AAC
/// studies of Vertanen's group count (an interpolated Witten-Bell n-gram of letters, which is PPM
/// without exclusions). It learns while it predicts: the person's phrases go into the same counts.
pub struct Letters {
    order: usize,
    /// (context hash, letter) → count; context hash → (total, distinct letters).
    counts: HashMap<(u64, char), u32>,
    contexts: HashMap<u64, (u32, u32)>,
}

fn hash_chars(cs: &[char]) -> u64 {
    // FNV-1a over the letters, with the length so that different orders never meet
    let mut h: u64 = 0xcbf2_9ce4_8422_2325 ^ cs.len() as u64;
    for &c in cs {
        h ^= c as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

impl Letters {
    pub fn new(order: usize) -> Letters {
        Letters {
            order,
            counts: HashMap::new(),
            contexts: HashMap::new(),
        }
    }

    /// Counts one phrase: its words in lower case, one space apart, after a phrase start.
    pub fn add(&mut self, phrase: &str) {
        let text: Vec<char> = std::iter::once('\n')
            .chain(words(phrase).join(" ").chars())
            .chain(std::iter::once('\n'))
            .collect();
        for i in 1..text.len() {
            for k in 0..=self.order.min(i) {
                let h = hash_chars(&text[i - k..i]);
                let e = self.counts.entry((h, text[i])).or_default();
                *e += 1;
                let ctx = self.contexts.entry(h).or_default();
                ctx.0 += 1;
                if *e == 1 {
                    ctx.1 += 1;
                }
            }
        }
    }

    /// P(c | the letters before), interpolated from the longest context down to a flat floor.
    fn p(&self, before: &[char], c: char) -> f64 {
        let mut p = 1.0 / 64.0;
        for k in 0..=self.order.min(before.len()) {
            let h = hash_chars(&before[before.len() - k..]);
            let Some(&(total, distinct)) = self.contexts.get(&h) else {
                break;
            };
            let n = self.counts.get(&(h, c)).copied().unwrap_or(0) as f64;
            let (t, d) = (total as f64, distinct as f64);
            p = (n + d * p) / (t + d);
        }
        p
    }

    /// log P(the whole word and the space after it | the words before).
    fn word(&self, context: &[String], word: &str) -> f64 {
        let mut text: Vec<char> = std::iter::once('\n')
            .chain(context.join(" ").chars())
            .collect();
        if !context.is_empty() {
            text.push(' ');
        }
        let mut lp = 0.0;
        for c in word.chars().chain(std::iter::once(' ')) {
            let from = text.len().saturating_sub(self.order);
            lp += self.p(&text[from..], c).ln();
            text.push(c);
        }
        lp
    }
}

/// The proposals of the letter model: the same candidates as [`propose`] (the vocabulary and
/// the person's words, within the error bound), the most common 300 scored by the letters.
pub fn propose_letters(
    model: &Model,
    letters: &Letters,
    person: &Person,
    context: &[String],
    typing: &str,
    o: &Options,
) -> Vec<String> {
    let mut candidates: Vec<(&str, f64)> = Vec::new();
    if typing.is_empty() {
        let (u, v) = model.context(context);
        let ids = model.next_words(u, v);
        candidates.extend(
            ids.into_iter()
                .map(|id| (model.vocab[id as usize].as_str(), 0.0)),
        );
    } else if o.errors {
        walk(model, typing, bound(typing), &mut candidates);
    } else {
        candidates.extend(
            model
                .starting_with(typing)
                .map(|i| (model.vocab[i].as_str(), 0.0)),
        );
    }
    if o.person {
        for w in person.words.keys() {
            let cost = if o.errors {
                prefix_cost(typing, w, bound(typing))
            } else {
                w.starts_with(typing).then_some(0.0)
            };
            if let Some(c) = cost {
                candidates.push((w, c));
            }
        }
    }
    let common = |w: &str| {
        model
            .id(w)
            .map_or(1.0, |id| model.before[id as usize] as f64 + 1.0)
    };
    candidates.sort_by(|a, b| a.0.cmp(b.0).then(a.1.total_cmp(&b.1)));
    candidates.dedup_by(|a, b| a.0 == b.0);
    candidates.sort_by(|a, b| {
        (common(b.0).ln() - o.error_weight * b.1)
            .total_cmp(&(common(a.0).ln() - o.error_weight * a.1))
    });
    let most = std::env::var("KALLIOPE_CANDIDATI")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(300);
    candidates.truncate(most);
    let mut ranked: Vec<(&str, f64)> = candidates
        .into_iter()
        .map(|(w, cost)| (w, letters.word(context, w) - o.error_weight * cost))
        .collect();
    ranked.sort_by(|a, b| b.1.total_cmp(&a.1).then_with(|| a.0.cmp(b.0)));
    ranked
        .into_iter()
        .take(o.shown)
        .map(|(w, _)| w.to_owned())
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn words_keep_the_elision() {
        assert_eq!(
            words("Dell'acqua, per favore!"),
            ["dell'", "acqua", "per", "favore"]
        );
    }

    #[test]
    fn the_errors_people_make_cost_little() {
        let c = |t, w| prefix_cost(t, w, 3.0).unwrap();
        assert_eq!(c("buon", "buongiorno"), 0.0);
        assert!(c("perche", "perché") <= 0.2 + 1e-9);
        assert!(c("tuto", "tutto") <= 0.4 + 1e-9);
        assert!(c("cpme", "come") <= 0.7 + 1e-9);
        assert!(c("cmoe", "come") <= 0.8 + 1e-9);
        assert!(c("xyz", "come") > 2.0);
    }

    #[test]
    fn the_walk_finds_what_the_scan_finds() {
        let phrases = [
            "come stai",
            "come va",
            "cosa fai",
            "comodo",
            "tutto bene",
            "tuttavia no",
            "perché no",
        ];
        let m = Model::train(phrases.iter().copied(), 1);
        for typed in ["co", "cme", "tuto", "perche", "x", "comdo"] {
            let mut walked = Vec::new();
            walk(&m, typed, bound(typed), &mut walked);
            let mut scanned: Vec<(&str, f64)> = m.vocab[1..]
                .iter()
                .filter_map(|w| prefix_cost(typed, w, bound(typed)).map(|c| (w.as_str(), c)))
                .collect();
            walked.sort_by(|a, b| a.0.cmp(b.0));
            scanned.sort_by(|a, b| a.0.cmp(b.0));
            assert_eq!(walked, scanned, "{typed}");
        }
    }

    #[test]
    fn a_language_reads_back_as_it_was_saved() {
        let phrases = [
            "vorrei un caffè per favore",
            "vorrei un tè per favore",
            "vorrei un caffè e un cornetto",
            "grazie mille a tutti",
            "grazie a tutti per la pazienza",
        ];
        let model = Model::train(phrases.iter().copied(), 1);
        let saved = Language {
            code: "it".into(),
            models: vec![(1.0, model)],
        };
        let bytes = saved.to_bytes();
        let back = Language::from_bytes(&bytes).expect("it reads back");
        assert_eq!(back.code, "it");
        assert_eq!(back.to_bytes(), bytes);
        let o = Options::default();
        let person = Person::default();
        let said = words("vorrei un");
        assert_eq!(propose_in(&back, &person, &said, "ca", &o)[0], "caffè");
        assert_eq!(
            propose_in(&saved, &person, &said, "", &o),
            propose_in(&back, &person, &said, "", &o)
        );
        // a cut file, or one with its tables spoiled, is refused, never read wrong
        assert!(Language::from_bytes(&bytes[..bytes.len() - 3]).is_err());
        let mut spoiled = bytes.clone();
        let at = spoiled.len() - 6;
        spoiled[at] ^= 0xff;
        assert!(Language::from_bytes(&spoiled).is_err());
    }

    #[test]
    fn counts_pack_exactly_when_small_and_closely_when_large() {
        for c in [1, 2, 3, 100, 767] {
            assert_eq!(unpack_count(pack(12345, c)), c);
            assert_eq!(pack(12345, c) >> COUNT_BITS, 12345);
        }
        for c in [768u32, 1000, 50_000, 3_000_000] {
            let back = unpack_count(pack(MAX_WORDS as u32 - 1, c)) as f64;
            assert!(
                (back - c as f64).abs() / (c as f64) < 0.025,
                "{c} came back as {back}"
            );
        }
    }
}
