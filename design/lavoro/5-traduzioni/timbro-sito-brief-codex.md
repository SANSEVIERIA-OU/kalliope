# Translate one changed sentence of the «stato» page (#37)

One entry of the website, `st.d.voce.personale` (the answer to «Can it speak with my voice?» on the page «stato»), has a new Italian
text in `website/lingue/LANG.po` for the languages listed at the end of the prompt as `LANGS`; it is marked `fuzzy`, with the old
Italian in the `#|` lines and the old translation in `msgstr`. The owner has approved this work and wants it done by you, whole, now.

What changed: the text read aloud is no longer «about twelve seconds» (twelve seconds of voice are still enough), and Kalliope now
makes up to three versions of the voice from the recording; the person listens to them and keeps the one that sounds most like them
(before: «choose the clearest stretch»). Rewrite each translation for the new Italian, keeping the words of the rest of the page and
the window as they are in the old translation and in `design/lavoro/5-traduzioni/note/LANG.md` («Altro», «Crea la tua voce»,
«voce», «versione»), then remove the `fuzzy` flag and the `#|` lines. No invisible direction marks.

Only this entry, in the languages of `LANGS`; nothing else, no git. Then `python3 -I tools/translations.py check LANG` for each:
all entries ready. End with one line per language.
