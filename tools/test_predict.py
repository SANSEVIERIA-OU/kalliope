#!/usr/bin/env python3
# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
"""Checks for the word prediction (#35): the names of the languages in the program are CLDR's, the languages of
tools/predict_data.py are Kalliope's, and Wikipedia's weight follows the bench."""

import json
import re
import sys
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
sys.path.insert(0, str(TOOLS))

import predict_data  # noqa: E402


class Names(unittest.TestCase):
    def test_the_program_names_each_language_as_cldr_lists_it(self):
        cldr = json.loads((TOOLS / "data" / "cldr.json").read_text(encoding="utf-8"))["lingue"]
        source = (ROOT / "crates" / "app" / "src" / "predizione.rs").read_text(encoding="utf-8")
        table = source[source.index("pub const NOMI"):source.index("];", source.index("pub const NOMI"))]
        names = dict(re.findall(r'\("([a-z]{2})", "([^"]+)"\)', table))
        self.assertEqual(names, {code: entry["nomeElenco"] for code, entry in cldr.items()})

    def test_every_language_but_chinese_has_its_texts(self):
        cldr = json.loads((TOOLS / "data" / "cldr.json").read_text(encoding="utf-8"))["lingue"]
        self.assertEqual(set(predict_data.TATOEBA), set(cldr) - {"zh"})


class Weight(unittest.TestCase):
    def test_wikipedia_weighs_more_where_tatoeba_has_few_phrases(self):
        self.assertEqual(predict_data.weight(1_000_000), 0.15)
        self.assertEqual(predict_data.weight(300_000), 0.15)
        self.assertEqual(predict_data.weight(30_000), 0.4)
        self.assertEqual(predict_data.weight(500), 0.4)
        middle = predict_data.weight(100_000)
        self.assertTrue(0.15 < middle < 0.4)


if __name__ == "__main__":
    unittest.main()
