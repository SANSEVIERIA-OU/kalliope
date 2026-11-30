# Translate the texts of the quick phrases (#34)

You are translating **fifteen new texts** of Kalliope's window into **several languages**, listed at the end of the prompt as
`LANGS`. The owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks
for. Do not stop to ask; finish every language of the list.

## What is new

Kalliope is a free program for people who cannot speak or find it hard: they type, and a voice says it into a virtual microphone for
Zoom, Teams, Meet. **Its voices speak Italian only.** New: **quick phrases** («frasi pronte»), short phrases said at once, while the
person is still typing a longer sentence. They sit as buttons in a row over the writing area, each with its shortcut, Alt and a
number (Alt+1 … Alt+9, then Alt+0); a quick phrase cuts into whatever the voice is saying. At the end of the row a «Modifica» button
opens a screen «Le tue frasi pronte» where each phrase is in a field, with up and down, «Togli», and «Aggiungi una frase» (at most ten,
one per shortcut). **The phrases themselves are Italian and are never translated** (the voice says them): the texts you translate are
only the window's words around them, and the hint in an empty field tells the person to write the phrase in Italian.

The fifteen entries have an empty `msgstr` in each `website/lingue/LANG.po`; each has its note in `#.`. Keys: `programma.frasi.tasto`,
`programma.frasi.di-frase`, `programma.frasi.modifica`, `programma.frasi.modifica-breve`, `programma.frasi.modifica-frasi`,
`programma.frasi.campo`, `programma.frasi.segnaposto`, `programma.frasi.su`, `programma.frasi.giu`, `programma.frasi.togli`,
`programma.frasi.titolo`, `programma.frasi.spiega`, `programma.frasi.nessuna`, `programma.frasi.aggiungi`, `programma.frasi.piene`.

## How

For each language: read `design/lavoro/5-traduzioni/note/LANG.md` (form of address, glossary) and keep the window's terms of the same
file («Modifica» of the voice menu, «Togli», «Annulla», «Torna a scrivere», «frase», «voce», «Invio», «Esc»). «Alt» is the name of the
key as it is printed on keyboards for that language (almost always «Alt»; keep it unless the keyboards of the language print another
name). `{}` placeholders kept exactly, once each, in an order that reads naturally (in `programma.frasi.di-frase` the first `{}` is the
phrase, the second the shortcut). Short texts stay short: they sit on buttons. Buttons are verbs in the form the language uses for
buttons. Say in `programma.frasi.segnaposto` and `programma.frasi.spiega` that the phrases are written and said in Italian, plainly.
«…» in `programma.frasi.modifica-breve` may stay «…» if the language has no shorter word. No invisible direction marks (U+200E,
U+200F, U+202A–U+202E).

## The only things you may touch

Only these fifteen `msgstr` in `website/lingue/LANG.po` of the languages of `LANGS`, and a short section `## Quick phrases (#34)` at
the end of `design/lavoro/5-traduzioni/note/LANG.md`. Nothing else, no git. Then run `python3 -I tools/translations.py check LANG`
for each language: all entries ready. End with one line per language.
