# Translate the texts of the versions of the voice (#37)

You are translating **eleven texts** of Kalliope's window into **several languages**, listed at the end of the prompt as `LANGS`.
The owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks for. Do not
stop to ask; finish every language of the list.

## What is new

Kalliope is a free program for people who cannot speak or find it hard: they type, and a voice says it into a virtual microphone for
Zoom, Teams, Meet. A person can make a voice from their own: they read a text aloud, or use an old recording. **Its voices speak
Italian only.**

New (#37): the copy of the voice depends a lot on which twelve seconds of the recording the model gets. So the text to read is now
**longer** (about 45 seconds read calmly). Twelve seconds of clear voice are still enough, and a tired person can stop there; whoever
reads on gets **up to three versions of the voice**, one from each stretch of the recording. Kalliope makes each version and lets the
person **listen to the new voice itself** saying a sentence, then the person keeps the one that sounds most like them. Before, the
person heard only the stretch of the recording; the list was of «stretches» (Tratto 1, Tratto 2…), now it is of **versions of the
voice** made from the stretches.

Entries, each with its note in `#.` in `website/lingue/LANG.po`:

- new, with an empty `msgstr`: `programma.crea.basta-per-una-voce` (while recording, after twelve seconds: stop now, or read on for
  more versions), `programma.crea.ascolta-voce` (button: plays the new voice), `programma.crea.preparo-voce` (that button while the
  voice is being made), `programma.crea.preparo` (the short button of a row while its version is being made), `programma.crea.preparo-versione`
  (read by a screen reader: «Preparo» and the name of the version);
- changed, marked `fuzzy` (the old translation is there: rewrite it for the new Italian, then remove the `fuzzy` flag and the `#|`
  lines): `programma.crea.ciao-sono-io-questa` (the text to read), `programma.crea.istruzioni-registra`, `programma.crea.trovati-tratti`
  (plural: one form per plural of the language), `programma.crea.tratto-chiaro`, `programma.crea.tratto`, `programma.crea.tratto-dettaglio`.

## How

For each language: read `design/lavoro/5-traduzioni/note/LANG.md` (form of address, glossary) and keep the window's terms of the same
file («voce», «registrazione», «tratto», «Ascolta», «Ferma», «Rifai», «Crea la voce»). The word for a **version** of the voice is the
everyday one («version», «Version», «versión»…), the same in every entry. `{}` and `{name}` placeholders kept exactly, once each.
Short texts stay short: `programma.crea.preparo` sits on a small button next to «Ascolta» (one word and «…»). No invisible direction
marks (U+200E, U+200F, U+202A–U+202E).

**The text to read** (`programma.crea.ciao-sono-io-questa`) is read aloud by the person in the language of the window, to give the
model their voice. Write it as a natural text in the language, not word for word: the same first two sentences (who is speaking,
what the voice is for), then an everyday scene in the first person with an exclamation, a question in quotes, a short list, and a
question at the end; about as long as the Italian (it takes about 45 seconds to read calmly) and with the many sounds of the language.
No numbers written in digits, no abbreviations, nothing hard to read aloud. Quotes in the typographic marks of the language.

## The only things you may touch

Only these eleven entries in `website/lingue/LANG.po` of the languages of `LANGS`, and a short section `## Versions of the voice (#37)`
at the end of `design/lavoro/5-traduzioni/note/LANG.md`. Nothing else, no git. Then run `python3 -I tools/translations.py check LANG`
for each language: all entries ready, none fuzzy. End with one line per language.
