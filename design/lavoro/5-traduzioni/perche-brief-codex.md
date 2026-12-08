# Translate the website's new page «Perché Kalliope» and four changed texts (#38)

You are translating texts of Kalliope's website into **several languages**, listed at the end of the prompt as `LANGS`. The owner has
approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks for. Do not stop to ask; finish
every language of the list.

## What is new and why it is written this way

Kalliope is a free program for the computer (Linux), with its code public: a person types, and a voice says the sentence into a virtual
microphone, so the others hear it in Zoom, Teams or Meet. The new page **«Perché Kalliope»** (`website/perche/index.html`, keys `pk.*`)
says why Kalliope exists, who it is for and what matters to the people who make it. Look at the page itself to see where each text goes.

**The rule that matters most** (`CLAUDE.md`, entry «#38»; research in `design/lavoro/ricerca/scopo-e-dispositivo-medico.md`): under the EU
Medical Device Regulation, what the website says is the program's intended purpose; software presented as an aid for people with a
communication disorder is a medical device. So Kalliope is presented as **a communication program for general use**, described by
situations (a meeting, a call with the family, a voice lost for a while after an operation or an inflammation), **never** by conditions or
care. In your translation: no names of conditions (stroke, aphasia, ALS, laryngectomy, mutism, dysarthria…), no care words (therapy,
rehabilitation, patient, clinical, speech therapist, disability, assistive/AAC). Where the Italian is general («chi non può parlare o fa
fatica, per qualunque motivo»), stay general: do not make it more medical than it is. The same holds for the closing notice
`chiusura.avvertenza`, which says what Kalliope is and is not.

## The entries

In `website/lingue/LANG.po`:
- **54 new entries with an empty `msgstr`**: `menu.perche`, `chiusura.perche` and all the `pk.*` keys. Read each `#.` note: some are
  labels for screen readers, some are short buttons, some are keys of the keyboard (`Tab`, `Ctrl`, `Alt`: write them as printed on a
  keyboard of your language, as the existing translations of the program already do: search the `.po` for `Alt` and `Ctrl`), some are the
  quick phrases of a recreated program window (`pk.pronta.*`).
- **4 entries marked `#, fuzzy`**, with the old Italian (`#| msgid`) above the new one and the old translation still in `msgstr`:
  `chiusura.avvertenza`, `st.d.scrivere.a`, `st.d.frasi.a`, `programma.menu.parole`. Translate the new Italian (the old translations name
  conditions or therapists, or say there are no suggestions while typing: that is no longer true or no longer allowed), and **remove the
  `fuzzy` flag and the `#|` lines** of those entries only. `programma.menu.parole` is the search words of the applications menu: follow its
  note (the words people of your language search with, no medical, therapy or AAC terms).

## How

For each language: read `design/lavoro/5-traduzioni/note/LANG.md` (form of address, glossary) and keep the words the site already uses in
your translation: search the same `.po` for «Kalliope», «riunione», «microfono», «frasi pronte», «parole proposte», «voce», «chat»,
«Stato e limiti», «Scarica e installa», and use the same translations. The page speaks to the reader with the same form of address as the
rest of the site. Natural, plain, warm and short: a family member reads this on the phone and forwards it. Keep the markup tags exactly
(`<1>…</1>` and the others, same numbers), «Kalliope», Zoom, Teams, Meet, Linux, Giulia, Paola, Luca, Anna as they are. No invisible
direction marks (U+200E, U+200F, U+202A–U+202E). A text that is a short label or button stays short.

## The only things you may touch

Only these 58 entries in `website/lingue/LANG.po` of the languages of `LANGS`, and a short section `## Perché Kalliope (#38)` at the end of
`design/lavoro/5-traduzioni/note/LANG.md` with your choices (terms, form of address, anything uncertain). Nothing else, no git. Then run
`python3 -I tools/translations.py check LANG` for each language: all entries ready. End with one line per language.
