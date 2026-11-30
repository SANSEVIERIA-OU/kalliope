# Translate the website's new texts: Windows and macOS suspended, in protest

You are translating **eleven changed texts** of Kalliope's website into **several languages**, listed at the end of the prompt as
`LANGS`. The owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks
for. Do not stop to ask; finish every language of the list.

## What changed and why

Kalliope is a free program for the computer, with its code public, for people who cannot speak or find it hard: they type, and a
voice says it into a virtual microphone for Zoom, Teams, Meet. It works on Linux. On 30/11/2026 the owner **suspended Windows and
macOS**: on those systems a program cannot create a microphone by itself; Windows loads only drivers certified by Microsoft (a paid
certificate every year and Microsoft's tests), macOS needs a paid Apple developer account; the free alternatives make people install
third-party programs. The owner wants the website to say so **with a hard, clear tone of protest**: a «toll» (Italian «pedaggio») that
blocks free, public-code tools for vulnerable people. Keep the metaphor of the toll in a natural way for your language, keep the
hardness, never insult anyone, never exaggerate the facts.

The eleven entries are marked `#, fuzzy` in `website/lingue/LANG.po`, with the old Italian (`#| msgid`) above the new one and the
old translation still in `msgstr`. Keys: `strada.non-esiste`, `na.descrizione`, `na.apertura.presentazione`, `na.apertura.quando`,
`na.perche.titolo`, `na.perche.testo`, `na.esito.manca.titolo`, `na.esito.manca.testo`, `na.quando.testo`,
`na.versioni.prossima.nota`, `st.d.dove.a`. Read each `#.` note.

## How

For each language: read `design/lavoro/5-traduzioni/note/LANG.md` (form of address, glossary) and keep the terms the page already
uses in your translation (search the same `.po` for «microfono», «driver», «Kalliope», «non ancora», «riunione»). Translate the new
Italian, update the `msgstr`, and **remove the `fuzzy` flag and the `#|` lines** of those entries only. Keep the markup tags exactly
(`<1>…</1>` and the others, same numbers, same order where the language allows), «Kalliope» as it is, the names Windows, macOS,
Linux, Microsoft, Apple as they are. The phrase «con il codice pubblico» means «whose code is public» (do not write «open source»:
the licence is not OSI open source). No invisible direction marks (U+200E, U+200F, U+202A–U+202E).

## The only things you may touch

Only these eleven entries in `website/lingue/LANG.po` of the languages of `LANGS`, and a short section `## Windows and macOS
suspended (30/11)` at the end of `design/lavoro/5-traduzioni/note/LANG.md`. Nothing else, no git. Then run
`python3 -I tools/translations.py check LANG` for each language: all entries ready. End with one line per language.
