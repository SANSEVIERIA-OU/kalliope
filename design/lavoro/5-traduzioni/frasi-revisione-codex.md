# Review the texts of the quick phrases (#34), as a native speaker

You are reviewing fifteen new texts of Kalliope's window in **several languages**, listed at the end of the prompt as `LANGS`. The
owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks for. Do not stop
to ask; finish every language of the list.

Read `design/lavoro/5-traduzioni/frasi-brief-codex.md` first: what the quick phrases are, the fifteen keys, and why **the phrases
themselves stay Italian** (the voice says them; never translate them). A first translator has just translated the window's texts in
`website/lingue/LANG.po`; their reasons are at the end of `design/lavoro/5-traduzioni/note/LANG.md`, section `## Quick phrases (#34)`.

**The attached pictures** show the window in each language, one sheet per language labelled with its code. Eight photos each, labelled
underneath: `frasi` (the row over the writing: each Italian phrase with its shortcut, «Modifica» at the end), `frasi-parla` (the first
phrase being said, full), `frasi-modifica` (the screen of the phrases), `frasi-nuova` (a new empty phrase with its hint),
`frasi-piene` (ten phrases: the note next to the add button, lower down, may be out of view), `frasi-compatta` (the meeting window:
shortcuts hidden, «…» at the end), `frasi-modifica-360` (the smallest window: «Togli» becomes «×») and `frasi-175` (the largest text,
light theme). Look at every photo.

Check, for each language: the meaning of each text; naturalness and the window's own words in the same file; that the shortcut on the
buttons reads as people of that language read a key combination; that nothing is cut that should be whole (the title, «Modifica», the
explanation, the hint); placeholders `{}` kept exactly; no invisible direction marks. If a text is too long for its place, shorten it
naturally.

Touch only the `msgstr` of the fifteen keys in `website/lingue/LANG.po` for the languages of `LANGS`, and add a line `Review:` with what
you changed and why (or «no change») to the section `## Quick phrases (#34)` of `design/lavoro/5-traduzioni/note/LANG.md`. Nothing else,
no git. Then run `python3 -I tools/translations.py check LANG` for each language: all entries ready. End with one line per language.
