# Review the new texts for renaming and removing a personal voice (#30), as a native speaker

You are reviewing fifteen new texts of Kalliope's window in **several languages**, listed at the end of the prompt as `LANGS`. The
owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks for. Do not stop
to ask; finish every language of the list.

## What you are reviewing

Read `design/lavoro/5-traduzioni/voci-brief-codex.md` first: it says what Kalliope is, what is new in the window (the «Modifica»
button in the voice menu, the dialog that renames or removes a voice made from a recording, the question before removing, the
news «Voce tolta») and the fifteen keys with their Italian. A first translator has just translated them into every language of
the list, in `website/lingue/LANG.po`; their reasons are at the end of `design/lavoro/5-traduzioni/note/LANG.md`, section
`## Personal voices (#30)`, and the same file has the form of address and the glossary of the whole translation.

**The attached pictures** show the window in each language of the list, one sheet per language, labelled with the language's code
at the top. Each sheet has eight photos, labelled underneath: `voci-menu` (the voice menu with «Modifica»; the highlighted voice
shows the arrow), `voci-modifica` (the dialog), `voci-nome-preso` (a name another voice has: the message under the field),
`voci-togli` (the question when the voice is the one speaking now), `voci-togli-altra` (the question for another voice),
`voci-tolta` (the news in the status line after removing), `voci-togli-360` (the smallest window) and `voci-menu-175` (the largest
text, light theme). The names «La voce di Anna» and «Anna, vocali del 2023» are Italian on purpose: they are the names a person gave.
Look at every photo.

## What to check, for each language

1. **Meaning.** Each text says what the Italian says; «Togli questa voce» and «Togli la voce» remove the voice from the computer
   (not «mute», not «hide»); the question makes clear it cannot be undone; the news says the voice is gone and, when it was
   speaking, that Giulia speaks now.
2. **Naturalness and consistency.** It reads as written in the language, in the program's form of address, with the same words as
   the rest of the window in the same file («Annulla», «Svuota», «Svuotare la cronologia?», «Voce nuova», «Nome della voce», «in
   uso», «C'è già una voce che si chiama…»). Buttons are verbs in the form the language uses for buttons.
3. **Fit.** In the photos nothing is cut or elided that should be whole: «Modifica» and its arrow in the menu row, the three buttons
   of the dialog, the title of the question, the title «Voce tolta» of the status line. If a text is too long for its place, make it
   shorter in a natural way.
4. **Form.** Placeholders `{}` and `{nome}` kept exactly, once each; the language's quotation marks around the name, as in the
   other messages of the file; no invisible direction marks (U+200E, U+200F, U+202A–U+202E); the language's script and
   typography.

## The only things you may touch

Only the `msgstr` of the fifteen keys of `voci-brief-codex.md` in `website/lingue/LANG.po` for the languages of `LANGS`, and the
section `## Personal voices (#30)` at the end of `design/lavoro/5-traduzioni/note/LANG.md`, where you add a line `Review:` with what
you changed and why (or «no change»). Nothing else: no other entry, no other file, no git commands. When you are done, run
`python3 -I tools/translations.py check LANG` for each language; every language must say all entries ready. End with a short report,
one line per language.
