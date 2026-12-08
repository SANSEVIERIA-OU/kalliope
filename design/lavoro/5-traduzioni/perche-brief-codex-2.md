# Two changed texts of the page «Perché Kalliope» (#38), second round

You are translating texts of Kalliope's website into **several languages**, listed at the end of the prompt as `LANGS`. The owner has
approved this work and wants it done by you, whole, now. Do not stop to ask; finish every language of the list.

Kalliope is a free program for the computer (Linux): a person types, and a voice says the sentence into a virtual microphone, so the
others hear it in Zoom, Teams or Meet. The page `website/perche/index.html` (keys `pk.*`) is already translated; two Italian texts
changed after that:

- `pk.perche.chi`: the owner removed «dopo un intervento o un'infiammazione». It now says only «Per poco tempo o per sempre.» Under the EU
  Medical Device Regulation Kalliope is presented as a communication program for general use, described by situations, **never** by
  conditions, operations, illnesses or care: do not add any.
- `pk.conta.tuo.testo`: «niente registrazioni» became «Le frasi dette e la voce restano lì.» (the history of sentences and the person's own
  voice stay on the computer). Say exactly that, naturally.

In `website/lingue/LANG.po` both entries are marked `#, fuzzy`, with the old Italian (`#| msgid`) and the old translation in `msgstr`.
Translate the new Italian, keeping the words and the form of address the same `.po` already uses for the rest of the page (read the
neighbouring `pk.perche.*` and `pk.conta.*` entries, and `design/lavoro/5-traduzioni/note/LANG.md`), and **remove the `fuzzy` flag and the
`#|` lines** of those two entries only. No invisible direction marks (U+200E, U+200F, U+202A–U+202E).

Touch only these two entries in `website/lingue/LANG.po` of the languages of `LANGS`; nothing else, no git. Then run
`python3 -I tools/translations.py check LANG --complete` for each language: all entries ready. End with one line per language.
