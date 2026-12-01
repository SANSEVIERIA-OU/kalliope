#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
"""Builds the word prediction files of Kalliope (#35), one per language, from free texts.

  predict_data.py OUT [LANG …] [--wiki-sentences N] [--cache DIR]

For each language (all of Kalliope's but Chinese, whose input method already predicts):
  1. the phrases of Tatoeba in that language (CC BY 2.0 FR), the latest weekly export;
  2. the first N sentences (default 2 000 000) of the language's Wikipedia (CC BY-SA 4.0), from the
     latest finished dump, streamed and left as soon as there are enough;
  3. `cargo run --release -p kalliope-predict --example conta` counts both into OUT/<lang>.kpred,
     the conversation of Tatoeba weighing more where it has many phrases (benchmarks/predizione).

OUT also gets SOURCES.json (what was used, with dates and sizes) and LICENSE, the attribution the
CC BY-SA licence asks for. The files then go to the `assets` release (tools/release_assets.py).
Standard library only; the texts are kept in the cache (default ~/.cache/kalliope-predict).
"""

import bz2
import datetime
import json
import os
import re
import subprocess
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
USER_AGENT = "kalliope-predict-data"
# Kalliope's languages and their Tatoeba codes (ISO 639-3; Latvian is Standard Latvian there).
TATOEBA = {
    "bg": "bul", "cs": "ces", "da": "dan", "de": "deu", "el": "ell", "en": "eng", "es": "spa", "et": "est",
    "fi": "fin", "fr": "fra", "ga": "gle", "hr": "hrv", "hu": "hun", "it": "ita", "lt": "lit", "lv": "lvs",
    "mt": "mlt", "nl": "nld", "pl": "pol", "pt": "por", "ro": "ron", "sk": "slk", "sl": "slv", "sv": "swe",
    "hi": "hin", "ar": "ara", "bn": "ben", "id": "ind", "ur": "urd",
}

TEMPLATE = re.compile(r"\{\{[^{}]*\}\}")
TABLE = re.compile(r"\{\|.*?\|\}", re.S)
REF = re.compile(r"<ref[^>/]*/>|<ref[^>]*>.*?</ref>", re.S)
COMMENT = re.compile(r"<!--.*?-->", re.S)
TAG = re.compile(r"<[^>]+>")
# a link into another namespace (a file, a category, another language) goes, with what it holds
NAMESPACED = re.compile(r"\[\[[^\[\]|]*:[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]")
LINK = re.compile(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]")
EXT = re.compile(r"\[https?://[^\s\]]+\s?([^\]]*)\]")
QUOTES = re.compile(r"'{2,}")
# a sentence ends at . ! ? and their forms in other scripts, before a space
SENTENCE = re.compile(r"(?<=[.!?।؟۔])\s+")


def fail(message):
    sys.exit(f"predict_data.py: {message}")


def open_url(url):
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    return urllib.request.urlopen(request, timeout=120)


def tatoeba(lang, cache):
    """The phrases of Tatoeba in `lang`, one per line; (path, count)."""
    code = TATOEBA[lang]
    out = cache / f"tatoeba-{code}.txt"
    if not out.exists():
        url = f"https://downloads.tatoeba.org/exports/per_language/{code}/{code}_sentences.tsv.bz2"
        print(f"{lang}: Tatoeba, {url}", flush=True)
        with open_url(url) as response, bz2.open(response, "rt", encoding="utf-8") as f:
            phrases = [line.rstrip("\n").split("\t", 2)[2] for line in f if line.count("\t") >= 2]
        tmp = out.with_suffix(".part")
        tmp.write_text("".join(p.replace("\n", " ") + "\n" for p in phrases), encoding="utf-8")
        tmp.rename(out)
    with open(out, encoding="utf-8") as f:
        return out, sum(1 for _ in f)


def latest_dump(lang):
    """The date of the latest finished dump of the articles of `lang`'s Wikipedia."""
    url = f"https://dumps.wikimedia.org/{lang}wiki/latest/{lang}wiki-latest-pages-articles.xml.bz2-rss.xml"
    with open_url(url) as response:
        text = response.read().decode()
    found = re.search(rf"wikimedia\.org/{lang}wiki/(\d{{8}})", text)
    if not found:
        fail(f"no dump date in {url}")
    return found.group(1)


def clean(text):
    text = COMMENT.sub("", text)
    for _ in range(4):
        text = TEMPLATE.sub("", text)
    text = TABLE.sub("", text)
    text = REF.sub("", text)
    text = NAMESPACED.sub("", text)
    text = LINK.sub(r"\1", text)
    text = EXT.sub(r"\1", text)
    text = TAG.sub("", text)
    text = QUOTES.sub("", text)
    for line in text.splitlines():
        line = line.strip()
        if line and line[0] not in "=*#:;|!{}[" and not line.startswith("__"):
            yield line


def wikipedia(lang, date, most, cache):
    """The first `most` sentences of the articles of `lang`'s Wikipedia on `date`; (path, count)."""
    out = cache / f"wiki-{lang}-{date}-{most}.txt"
    if not out.exists():
        url = f"https://dumps.wikimedia.org/{lang}wiki/{date}/{lang}wiki-{date}-pages-articles.xml.bz2"
        print(f"{lang}: Wikipedia, {url}", flush=True)
        tmp = out.with_suffix(".part")
        n = 0
        with open_url(url) as response, bz2.open(response, "rb") as f, open(tmp, "w", encoding="utf-8") as w:
            ns = None
            redirect = False
            for _, el in ET.iterparse(f, events=("end",)):
                tag = el.tag.rsplit("}", 1)[-1]
                if tag == "ns":
                    ns = el.text
                elif tag == "redirect":
                    redirect = True
                elif tag == "text":
                    if ns == "0" and not redirect:
                        for para in clean(el.text or ""):
                            for s in SENTENCE.split(para):
                                if 3 <= len(s.split()) <= 40:
                                    w.write(s + "\n")
                                    n += 1
                elif tag == "page":
                    el.clear()
                    redirect = False
                    if n >= most:
                        break
        tmp.rename(out)
    with open(out, encoding="utf-8") as f:
        return out, sum(1 for _ in f)


def weight(phrases):
    """How much Wikipedia weighs against Tatoeba's `phrases`: 0.15 where they are many (300 000 or
    more), 0.4 where they are few (30 000 or fewer), in between on a log scale (benchmarks/predizione)."""
    import math
    lo, hi = math.log(30_000), math.log(300_000)
    t = min(1.0, max(0.0, (math.log(max(phrases, 1)) - lo) / (hi - lo)))
    return round(0.4 + (0.15 - 0.4) * t, 3)


LICENSE = """Kalliope's word prediction files (*.kpred)

Each file holds word counts (how often each word, pair and triple of words appears) taken from:

- Tatoeba (https://tatoeba.org), the sentences of the language, licensed CC BY 2.0 FR
  (https://creativecommons.org/licenses/by/2.0/fr/), by the contributors of Tatoeba;
- Wikipedia (https://www.wikipedia.org), the first sentences of the articles of the language's
  edition, licensed CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), by the
  contributors of Wikipedia.

The dates of the texts used are in SOURCES.json. The counts were made with tools/predict_data.py of
Kalliope (https://github.com/SANSEVIERIA-OU/kalliope); words, pairs and triples seen too rarely were
left out. These files are shared under CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/legalcode).
"""


def main(argv):
    args = [a for a in argv if not a.startswith("--")]
    opts = dict(a[2:].split("=", 1) for a in argv if a.startswith("--") and "=" in a)
    if not args:
        fail("usage: predict_data.py OUT [LANG …] [--wiki-sentences=N] [--cache=DIR]")
    out = Path(args[0])
    langs = args[1:] or list(TATOEBA)
    for lang in langs:
        if lang not in TATOEBA:
            fail(f"not one of Kalliope's languages with word prediction: {lang}")
    most = int(opts.get("wiki-sentences", 2_000_000))
    cache = Path(opts.get("cache", Path(os.environ.get("XDG_CACHE_HOME") or Path.home() / ".cache") / "kalliope-predict"))
    cache.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    sources_path = out / "SOURCES.json"
    sources = json.loads(sources_path.read_text()) if sources_path.exists() else {}
    for lang in langs:
        tat, n_tat = tatoeba(lang, cache)
        date = latest_dump(lang)
        wiki, n_wiki = wikipedia(lang, date, most, cache)
        w = weight(n_tat)
        target = out / f"{lang}.kpred"
        subprocess.run(["cargo", "run", "-q", "--release", "-p", "kalliope-predict", "--example", "conta", "--",
                        str(target), lang, str(w), str(tat), str(wiki)], check=True, cwd=ROOT)
        sources[lang] = {
            "tatoeba": {"export": TATOEBA[lang], "fetched": datetime.date.today().isoformat(), "phrases": n_tat},
            "wikipedia": {"dump": f"{lang}wiki-{date}", "sentences": n_wiki},
            "wikipedia_weight": w,
            "bytes": target.stat().st_size,
        }
        sources_path.write_text(json.dumps(sources, indent=1, sort_keys=True) + "\n")
        print(f"{lang}: {target.stat().st_size / 1e6:.1f} MB, Tatoeba {n_tat}, Wikipedia {n_wiki}, weight {w}", flush=True)
    (out / "LICENSE").write_text(LICENSE)


if __name__ == "__main__":
    main(sys.argv[1:])
