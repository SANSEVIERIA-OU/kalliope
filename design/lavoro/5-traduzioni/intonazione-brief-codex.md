# The text to read for the own voice, read the way one talks (V-6)

You are translating **two texts** of Kalliope's window into **several languages**, listed at the end of the prompt as `LANGS`.
The owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks for. Do not
stop to ask; finish every language of the list.

## What is new

Kalliope is a free program for the computer: a person types, and a voice says the sentence into a virtual microphone for Zoom, Teams,
Meet. A person can make a voice from their own: they read a text aloud, and the model copies the voice from twelve-second stretches
of the recording (up to three stretches, three versions of the voice to choose from). **Its voices speak Italian only**, but the text
to read is in the language of the window.

The owner found the copied voice very close in timbre but flat on questions, exclamations and emphasis. Measures (V-6) say the model
takes its **melody from the stretch it is given**: the old text asked to read «con calma» and was mostly calm statements. So:

- `programma.crea.titolo-leggi`, the title of the reading step, is now «Leggi ad alta voce, come parli»: read aloud **the way you talk
  every day**, not slowly, not like a news reader. Short, like a title.
- `programma.crea.ciao-sono-io-questa`, the text to read, is new: colloquial, first person, talking to a friend, with **a question
  and an exclamation in every three or four lines** (so that every twelve-second stretch has both), a question in quotes, and a
  question at the end.

Both entries in `website/lingue/LANG.po` are marked `#, fuzzy`, with the old Italian (`#| msgid`) and the old translation in `msgstr`.
Rewrite them for the new Italian, then **remove the `fuzzy` flag and the `#|` lines** of those two entries only.

## How

For each language read `design/lavoro/5-traduzioni/note/LANG.md` (form of address, glossary, earlier notes on the text to read).

**The text to read** is read aloud by the person to give the model their voice. Write it as a natural spoken text in the language, not
word for word; another everyday scene and other names are fine if they sound more natural. Keep:

- the opening (greeting, «it's me», this is my everyday voice) and the closing question;
- questions and exclamations spread evenly through the whole text, as in the Italian (about one of each every three or four lines),
  with the punctuation of the language (Spanish ¿ ¡, Greek «;» as question mark, Arabic and Urdu «؟», Chinese full-width marks…);
- about the same length (about 45 seconds read at a talking pace) and many different sounds of the language;
- **no word that tells whether the reader is a man or a woman** (participles, adjectives, verb endings: choose forms that stay the same
  for everyone; in Italian «La sveglia non ha suonato» instead of «mi sono svegliato»);
- no numbers in digits, no abbreviations, nothing hard to read aloud; quotes in the typographic marks of the language;
- no word about health, conditions, illness or care: it is an everyday scene.

No invisible direction marks (U+200E, U+200F, U+202A–U+202E).

## The only things you may touch

Only these two entries in `website/lingue/LANG.po` of the languages of `LANGS`, and a short section `## Text to read, talking pace (V-6)`
at the end of `design/lavoro/5-traduzioni/note/LANG.md` (what scene and forms you chose and why). Nothing else, no git. Then run
`python3 -I tools/translations.py check LANG --complete` for each language: all entries ready. End with one line per language.
