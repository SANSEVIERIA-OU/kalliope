// SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
//! A language on disk: one file with its models and their weights, in the flat arrays the
//! program uses, little-endian, so loading is reading them back.
//!
//! The file: `kalliope-predict 3\n`, the language's code, the number of models, then each model
//! with its weight. A file that does not read back whole is refused: the program then proposes
//! only the person's own words.

use crate::{Level, Model};

const MAGIC: &[u8] = b"kalliope-predict 3\n";

/// The models of one language and how much each weighs; the weights sum to one.
pub struct Language {
    pub code: String,
    pub models: Vec<(f64, Model)>,
}

impl Language {
    pub fn to_bytes(&self) -> Vec<u8> {
        let mut w = Writer(MAGIC.to_vec());
        w.bytes(self.code.as_bytes());
        w.u32(self.models.len() as u32);
        for (weight, m) in &self.models {
            w.f64(*weight);
            w.model(m);
        }
        w.0
    }

    pub fn from_bytes(bytes: &[u8]) -> Result<Language, String> {
        let rest = bytes
            .strip_prefix(MAGIC)
            .ok_or("not a Kalliope prediction file")?;
        let mut r = Reader(rest);
        let code = String::from_utf8(r.bytes()?.to_vec()).map_err(|_| "a bad language code")?;
        let n = r.u32()?;
        let mut models = Vec::new();
        for _ in 0..n {
            let weight = r.f64()?;
            models.push((weight, r.model()?));
        }
        if !r.0.is_empty() {
            return Err("bytes left over at the end".into());
        }
        Ok(Language { code, models })
    }
}

struct Writer(Vec<u8>);

impl Writer {
    fn u32(&mut self, v: u32) {
        self.0.extend_from_slice(&v.to_le_bytes());
    }
    fn u64(&mut self, v: u64) {
        self.0.extend_from_slice(&v.to_le_bytes());
    }
    fn f64(&mut self, v: f64) {
        self.0.extend_from_slice(&v.to_le_bytes());
    }
    fn bytes(&mut self, b: &[u8]) {
        self.u64(b.len() as u64);
        self.0.extend_from_slice(b);
    }
    fn u32s(&mut self, v: &[u32]) {
        self.u64(v.len() as u64);
        for x in v {
            self.u32(*x);
        }
    }
    fn u64s(&mut self, v: &[u64]) {
        self.u64(v.len() as u64);
        for x in v {
            self.u64(*x);
        }
    }
    fn level(&mut self, l: &Level) {
        self.u64s(&l.keys);
        self.u32s(&l.start);
        self.u32s(&l.total);
        let gamma: Vec<u32> = l.gamma.iter().map(|g| g.to_bits()).collect();
        self.u32s(&gamma);
        self.u32s(&l.entry);
        self.u32s(&l.top_of);
        self.u32s(&l.top);
    }
    fn model(&mut self, m: &Model) {
        // the words, separated by a zero byte (no word holds one)
        self.bytes(m.vocab.join("\0").as_bytes());
        self.u32s(&m.before);
        self.u64(m.pairs_seen);
        for d in [&m.d1, &m.d2, &m.d3] {
            for x in d {
                self.f64(*x);
            }
        }
        self.u32s(&m.common);
        self.level(&m.pairs);
        self.level(&m.triples);
    }
}

struct Reader<'a>(&'a [u8]);

impl<'a> Reader<'a> {
    fn take(&mut self, n: usize) -> Result<&'a [u8], String> {
        if self.0.len() < n {
            return Err("the file ends too early".into());
        }
        let (a, b) = self.0.split_at(n);
        self.0 = b;
        Ok(a)
    }
    fn u32(&mut self) -> Result<u32, String> {
        Ok(u32::from_le_bytes(self.take(4)?.try_into().unwrap()))
    }
    fn u64(&mut self) -> Result<u64, String> {
        Ok(u64::from_le_bytes(self.take(8)?.try_into().unwrap()))
    }
    fn f64(&mut self) -> Result<f64, String> {
        Ok(f64::from_le_bytes(self.take(8)?.try_into().unwrap()))
    }
    fn len(&mut self, size: usize) -> Result<usize, String> {
        let n = self.u64()? as usize;
        if n.checked_mul(size).is_none_or(|b| b > self.0.len()) {
            return Err("a length past the end of the file".into());
        }
        Ok(n)
    }
    fn bytes(&mut self) -> Result<&'a [u8], String> {
        let n = self.len(1)?;
        self.take(n)
    }
    fn u32s(&mut self) -> Result<Vec<u32>, String> {
        let n = self.len(4)?;
        Ok(self
            .take(n * 4)?
            .as_chunks::<4>()
            .0
            .iter()
            .map(|c| u32::from_le_bytes(*c))
            .collect())
    }
    fn u64s(&mut self) -> Result<Vec<u64>, String> {
        let n = self.len(8)?;
        Ok(self
            .take(n * 8)?
            .as_chunks::<8>()
            .0
            .iter()
            .map(|c| u64::from_le_bytes(*c))
            .collect())
    }
    fn level(&mut self) -> Result<Level, String> {
        let keys = self.u64s()?;
        let start = self.u32s()?;
        let total = self.u32s()?;
        let gamma: Vec<f32> = self.u32s()?.into_iter().map(f32::from_bits).collect();
        let entry = self.u32s()?;
        let top_of = self.u32s()?;
        let top = self.u32s()?;
        let n = keys.len();
        let sound = start.len() == n + 1
            && total.len() == n
            && gamma.len() == n
            && gamma
                .iter()
                .all(|g| g.is_finite() && (0.0..=1.0).contains(g))
            && top.len() == top_of.len() * crate::FOLLOWERS
            && top_of.windows(2).all(|w| w[0] < w[1])
            && top_of.last().is_none_or(|&k| (k as usize) < n)
            && start.windows(2).all(|w| w[0] <= w[1])
            && start.last().is_some_and(|&e| e as usize == entry.len())
            && keys.windows(2).all(|w| w[0] < w[1])
            && total.iter().all(|&t| t > 0);
        if !sound {
            return Err("a table that does not hold together".into());
        }
        Ok(Level {
            keys,
            start,
            total,
            gamma,
            entry,
            top_of,
            top,
        })
    }
    fn model(&mut self) -> Result<Model, String> {
        let text = std::str::from_utf8(self.bytes()?).map_err(|_| "words that are not UTF-8")?;
        let vocab: Vec<String> = text.split('\0').map(str::to_owned).collect();
        let before = self.u32s()?;
        let pairs_seen = self.u64()?;
        let mut d = [[0.0; 3]; 3];
        for row in &mut d {
            for x in row.iter_mut() {
                *x = self.f64()?;
            }
        }
        let common = self.u32s()?;
        let pairs = self.level()?;
        let triples = self.level()?;
        let n = vocab.len() as u32;
        let words_ok = |ids: &[u32]| ids.iter().all(|&w| w < n);
        let entries_ok = |l: &Level| l.entry.iter().all(|&e| e >> crate::COUNT_BITS < n);
        let sound = vocab.first().is_some_and(String::is_empty)
            && vocab.windows(2).all(|w| w[0] < w[1])
            && before.len() == vocab.len()
            && pairs_seen > 0
            && words_ok(&common)
            && entries_ok(&pairs)
            && words_ok(&pairs.top)
            && entries_ok(&triples)
            && words_ok(&triples.top)
            && pairs.keys.iter().all(|&k| k < n as u64)
            && triples
                .keys
                .iter()
                .all(|&k| (k >> 32) < n as u64 && (k & 0xffff_ffff) < n as u64);
        if !sound {
            return Err("a model that does not hold together".into());
        }
        Ok(Model {
            vocab,
            before,
            pairs_seen,
            pairs,
            triples,
            d1: d[0],
            d2: d[1],
            d3: d[2],
            common,
        })
    }
}
