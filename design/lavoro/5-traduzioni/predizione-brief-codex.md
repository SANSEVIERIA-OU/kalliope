# Translate the texts of the proposed words and of the history (#35, #36)

You are translating **eleven texts** of Kalliope's window into **several languages**, listed at the end of the prompt as `LANGS`.
The owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks for. Do not
stop to ask; finish every language of the list.

## What is new

Kalliope is a free program for people who cannot speak or find it hard: they type, and a voice says it into a virtual microphone for
Zoom, Teams, Meet. Many of them (after a stroke, for example) type slowly and with mistakes.

New (#35): **while the person writes, Kalliope proposes words**, in a row of small buttons under the writing box, where the hint about
the keys was. It proposes the word being typed (even when it is typed wrong), the next word, and a **whole phrase said before** that
goes on from what is written. **Tab** takes the first proposal, **Ctrl+2** and **Ctrl+3** the others; a click takes any. The words come
from a list for the language (by default the language of the window), which the person can change in the «Altro» menu, or turn off
(«Nessuna»).

New (#36): over each **phrase already said** (the list above the writing), under the pointer, besides «Ripeti» (say it again) there are
now **«Tieni»** (keep it among the quick phrases, the row of ready phrases over the writing box, said with Alt and a number) and
**«Togli»** (take it out of the history). A phrase kept shows **«Tenuta»** instead of «Tieni». From the keyboard, **Delete** takes the
focused phrase out of the history.

New entries, each with its note in `#.` in `website/lingue/LANG.po`, all with an empty `msgstr`:

- `programma.scrittura.tab`: the name of the Tab key, on the first proposed word;
- `programma.scrittura.ctrl`: «Ctrl {}», the shortcut on the second and third proposal (`{}` is 2 or 3);
- `programma.scrittura.proposta-parola`, `programma.scrittura.proposta-frase`: read by screen readers for a proposed word, a proposed
  phrase said before (`{}` the word or phrase);
- `programma.bolla.tieni`, `programma.bolla.togli`, `programma.bolla.tenuta`: the small words over a phrase already said;
- `programma.bolla.tasti-frase`: read by screen readers on a phrase already said: Delete takes it out of the history;
- `programma.finestra.parole-proposte`: the item of the «Altro» menu, «Parole proposte: {}» (`{}` is the language in use, written in
  itself, «Italiano», «Deutsch», or the word of `programma.finestra.nessuna`);
- `programma.finestra.parole-proposte-titolo`: the title of the list of languages;
- `programma.finestra.nessuna`: the last choice of that list, no words proposed.

## How

For each language: read `design/lavoro/5-traduzioni/note/LANG.md` (form of address, glossary) and keep the window's terms of the same
file: «frasi pronte» (quick phrases), «cronologia» (history), «Ripeti», «Modifica», the names of the keys as already translated
(`programma.scrittura.esc`, `programma.scrittura.invio`, `programma.frasi.tasto` for «Alt {}»). Name **Tab**, **Ctrl** and
**Delete** as they are printed on a keyboard of the language (German «Strg» and «Entf», French «Suppr», Spanish «Supr», Italian
«Canc»…; where keyboards print the English name, keep it). «Tieni», «Togli», «Tenuta» sit as small words over a phrase, next to
«Ripeti»: one short word each if the language allows. «Nessuna» agrees with the word for «language» or «words» in the language, as the
Italian agrees with «parole» understood. `{}` placeholders kept exactly, once each. No invisible direction marks (U+200E, U+200F,
U+202A–U+202E).

## The only things you may touch

Only these eleven entries in `website/lingue/LANG.po` of the languages of `LANGS`, and a short section `## Proposed words and history
(#35, #36)` at the end of `design/lavoro/5-traduzioni/note/LANG.md`. Nothing else, no git. Then run
`python3 -I tools/translations.py check LANG` for each language: all entries ready, none fuzzy. End with one line per language.
