#!/usr/bin/env python3
"""wiki_frasi.py DUMP.xml.bz2 OUT.txt [MAX]: plain sentences from a Wikipedia dump, one per line, for the bench.

Streams the dump, keeps the text of articles (namespace 0, no redirects), removes templates, tables, references, files
and markup, keeps the words of links, and cuts sentences at . ! ? followed by a capital. Stops after MAX sentences.
"""
import bz2
import re
import sys
import xml.etree.ElementTree as ET

TEMPLATE = re.compile(r"\{\{[^{}]*\}\}")
TABLE = re.compile(r"\{\|.*?\|\}", re.S)
REF = re.compile(r"<ref[^>/]*/>|<ref[^>]*>.*?</ref>", re.S)
TAG = re.compile(r"<[^>]+>")
FILE = re.compile(r"\[\[(?:File|Immagine|Image|Categoria|Category|Fil)[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]", re.I)
LINK = re.compile(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]")
EXT = re.compile(r"\[https?://[^\s\]]+\s?([^\]]*)\]")
QUOTES = re.compile(r"'{2,}")
SENTENCE = re.compile(r"(?<=[.!?])\s+(?=[A-ZÀÈÉÌÒÙ«\"])")


def clean(text):
    for _ in range(4):
        text = TEMPLATE.sub("", text)
    text = TABLE.sub("", text)
    text = REF.sub("", text)
    text = FILE.sub("", text)
    text = LINK.sub(r"\1", text)
    text = EXT.sub(r"\1", text)
    text = TAG.sub("", text)
    text = QUOTES.sub("", text)
    out = []
    for line in text.splitlines():
        line = line.strip()
        if not line or line[0] in "=*#:;|!{}[" or line.startswith("__"):
            continue
        out.append(line)
    return out


def main(dump, out, most):
    n = 0
    with bz2.open(dump, "rb") as f, open(out, "w", encoding="utf-8") as w:
        ns = None
        for event, el in ET.iterparse(f, events=("end",)):
            tag = el.tag.rsplit("}", 1)[-1]
            if tag == "ns":
                ns = el.text
            elif tag == "text":
                text = el.text or ""
                if ns == "0" and not text.lstrip().lower().startswith("#redirect") and not text.lstrip().lower().startswith("#rinvia"):
                    for para in clean(text):
                        for s in SENTENCE.split(para):
                            if 3 <= len(s.split()) <= 40:
                                w.write(s + "\n")
                                n += 1
                if n >= most:
                    break
            elif tag == "page":
                el.clear()
    print(f"{n} sentences")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 3_000_000)
