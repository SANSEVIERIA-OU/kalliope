# Translate the website's two new licence texts: free, public code, fair-code

You are translating **two changed texts** of Kalliope's website into **several languages**, listed at the end of the prompt as
`LANGS`. The owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks
for. Do not stop to ask; finish every language of the list.

## What changed and why

Kalliope is a free program for people who cannot speak or find it hard. Its licence, the SANSEVIERIA License 1.1, lets anyone use,
study, change and share the program, also inside a company, but forbids selling it or offering it for a fee without the written
permission of SANSEVIERIA OÜ. It is **not** open source as the OSI defines it. On 30/11/2026 the owner decided to describe it by
what people can do, instead of the cold «source code available», and to name the model it follows: **fair-code** (faircode.io).

The two entries are marked `#, fuzzy` in `website/lingue/LANG.po`, with the old Italian (`#| msgid`) above the new one and the old
translation still in `msgstr`. Keys:

- `piede.testo`: the foot of every page, one short paragraph. Keep it short and plain, like the old translation.
- `st.licenze.testo`: the licence paragraph of the «stato» page. Read its `#.` note.

## Rules

- Read `design/lavoro/5-traduzioni/note/LANG.md` (form of address, glossary) and keep the terms the site already uses in your
  translation (search the same `.po` for «codice pubblico», «gratis», «sorgente», «licenza»). The page on Windows and macOS already
  translates «con il codice pubblico»: use the same words.
- «Gratis» and «gratis/con il codice pubblico» mean free of charge and with its code public. **Never write «open source»** except
  where the Italian says «non è "open source" nel senso dell'OSI»: there keep the term in the way the old translation did.
- «fair-code» stays exactly as it is, in Latin letters, lower case, with the hyphen, in every language and script (in Arabic and
  Urdu it is a Latin word inside the right-to-left sentence; add no direction marks).
- «non rivenderlo» / «non si può rivendere» means it may not be sold (as a product or a paid service), not that it may not be
  given away.
- Keep the placeholders `{{kalliope.version}}` and `{{kalliope.date}}` and the markup tags exactly (`<1>…</1>` to `<4>…</4>`, same
  numbers, each tag kept whole), «Kalliope», «SANSEVIERIA OÜ», «SANSEVIERIA 1.1», «LICENSE», «NOTICE», «OSI» as they are.
- No invisible direction marks (U+200E, U+200F, U+202A–U+202E).

## The only things you may touch

Only these two entries in `website/lingue/LANG.po` of the languages of `LANGS` (update the `msgstr`, **remove the `fuzzy` flag and
the `#|` lines** of those entries only), and a short section `## Licence texts (30/11)` at the end of
`design/lavoro/5-traduzioni/note/LANG.md`. Nothing else, no git. Then run `python3 -I tools/translations.py check LANG --complete`
for each language: all entries ready. End with one line per language.
