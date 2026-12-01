# Review the texts of the versions of the voice (#37), as a native speaker

You are reviewing eleven texts of Kalliope's window in **several languages**, listed at the end of the prompt as `LANGS`. The owner
has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks for. Do not stop to ask;
finish every language of the list.

Read `design/lavoro/5-traduzioni/timbro-brief-codex.md` first: what changed, the eleven keys, and how the text to read is meant to be
written. A first translator has just translated them in `website/lingue/LANG.po`; their reasons are at the end of
`design/lavoro/5-traduzioni/note/LANG.md`, section `## Versions of the voice (#37)`.

**The attached pictures** show the window in each language, one sheet per language labelled with its code. Eight photos each,
labelled underneath: `voce-1` (how to make the voice: the instruction under «record it now»), `voce-2` (reading, at 7 s: the text to
read, the count), `voce-continua` (reading, past the twelve seconds: the text has moved on, the line says one may stop or read on),
`voce-3` (one version: «listen to the voice»), `voce-tratti` (three versions: the first playing, the second still being made, the third
cannot make a voice), `voce-tratti-chiaro` (the same, light theme), `voce-tratti-360` (the smallest window) and `voce-continua-175`
(the largest text, light theme). Some photos are cut by the small window on purpose. Look at every photo.

Check, for each language: the meaning of each text; naturalness and the window's own words; that the **text to read** reads aloud
easily and naturally for a native speaker, with no word or construction that trips the voice, about as long as the Italian; that the
word for «version» is the same everywhere; that the short button (`programma.crea.preparo`) fits next to «Listen»; placeholders kept
exactly; no invisible direction marks. If a text is too long for its place, shorten it naturally.

Touch only the `msgstr` of the eleven keys in `website/lingue/LANG.po` for the languages of `LANGS`, and add a line `Review:` with what
you changed and why (or «no change») to the section `## Versions of the voice (#37)` of `design/lavoro/5-traduzioni/note/LANG.md`.
Nothing else, no git. Then run `python3 -I tools/translations.py check LANG` for each language: all entries ready. End with one line
per language.
