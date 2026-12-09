# The text to read, longer (V-6, second round)

You translated `programma.crea.ciao-sono-io-questa` (the text to read for the own voice, read the way one talks) a few minutes ago,
following `design/lavoro/5-traduzioni/intonazione-brief-codex.md`: read it again, every rule there still holds. The owner has approved
this work and wants it done by you, whole, now. Do not stop to ask; finish every language of `LANGS`.

What changed: read at a talking pace the text was too short. The recording must give **at least 36 seconds of voice even to a fast
talker**, so the Italian grew by about a fifth (two more lines near the end: a question about the grandmother's recipe, «Che ne dici,
ci stai?» and «Prendiamo il primo treno, così abbiamo tutta la giornata!»).

In `website/lingue/LANG.po` the entry is marked `#, fuzzy` again, with your translation in `msgstr`. **Keep your scene and wording**
and make it about a fifth longer in the same spirit (one more question and one more exclamation near the end, spread as before), then
remove the `fuzzy` flag and the `#|` lines. Touch nothing else in the `.po`; you may add one line to your section `## Text to read,
talking pace (V-6)` in `design/lavoro/5-traduzioni/note/LANG.md`. No git. Then run `python3 -I tools/translations.py check LANG
--complete` for each language. End with one line per language.
