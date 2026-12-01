# Review the texts of the proposed words and of the history (#35, #36), as a native speaker

You are reviewing eleven texts of Kalliope's window in **several languages**, listed at the end of the prompt as `LANGS`. The owner
has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks for. Do not stop to ask;
finish every language of the list.

Read `design/lavoro/5-traduzioni/predizione-brief-codex.md` first: what is new and the eleven keys. A first translator has just
translated them in `website/lingue/LANG.po`; their reasons are at the end of `design/lavoro/5-traduzioni/note/LANG.md`, section
`## Proposed words and history (#35, #36)`.

**The attached pictures** show the window in each language, one sheet per language labelled with its code. Four photos each, labelled
underneath: `1-proposte` (a phrase of the language half typed: under the writing the proposals, a phrase said before with its key
«Tab» and two words with «Ctrl 2», «Ctrl 3»), `2-storia` (the pointer over a phrase already said: «Tieni», «Togli», «Ripeti» at its
end), `3-altro` (the «Altro» menu, with «Parole proposte: …» and the language in use) and `4-lingue` (the list of the languages of the
proposed words, titled, the one in use marked). The quick phrases over the writing are in Italian on purpose (the voices speak
Italian), and so is the language list's content (each language in itself). Look at every photo.

Check, for each language: the meaning of each text; naturalness and the window's own words; that «Tieni», «Togli» and «Tenuta» are
short everyday words that sit well next to «Ripeti» as translated; the names of the keys as printed on a keyboard of the language
(Tab, Ctrl, Delete); that the menu item reads naturally with a language name after it, and «Nessuna» too; placeholders kept exactly;
no invisible direction marks. If a text is too long for its place, shorten it naturally.

Touch only the `msgstr` of the eleven keys in `website/lingue/LANG.po` for the languages of `LANGS`, and add a line `Review:` with what
you changed and why (or «no change») to the section `## Proposed words and history (#35, #36)` of
`design/lavoro/5-traduzioni/note/LANG.md`. Nothing else, no git. Then run `python3 -I tools/translations.py check LANG` for each
language: all entries ready. End with one line per language.
