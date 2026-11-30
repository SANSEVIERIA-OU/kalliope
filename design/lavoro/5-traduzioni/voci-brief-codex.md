# Translate the new texts for renaming and removing a personal voice (#30)

You are translating **fifteen new texts** of Kalliope's window into **several languages**, listed at the end of the prompt as
`LANGS`. The owner has approved this work and wants it done by you, whole, now: this brief is the go-ahead that CLAUDE.md asks
for. Do not stop to ask; finish every language of the list.

## What Kalliope is, and what is new

Kalliope is a free program for the computer for people who cannot speak or find it hard: they type a sentence, press Enter, and a
voice says it into a virtual microphone, so the others hear them in Zoom, Teams, Meet and the other meeting apps. Besides its two
voices, **Giulia** and **Marco** (names: never translate them), a person can create a voice from a recording, of themselves or of
someone who gave permission. **Kalliope's voices speak Italian only.**

New in the window: in the voice menu («Con quale voce parli»), each voice made from a recording has a small **«Modifica»** button.
It opens a dialog with the voice's name in a field, and three commands: **«Togli questa voce»**, «Annulla», **«Salva»**. Removing
asks first, in a question that names the voice; if that voice is the one speaking now, Kalliope goes back to Giulia and says so.
After removing, the status line says it in a short piece of news with the title «Voce tolta».

The program and its website are already translated into every language of the list, by you, in `website/lingue/LANG.po`. The
fifteen new entries are the ones with an empty `msgstr` in each file (`python3 -I tools/translations.py check LANG` lists how many
are missing). Each has its note for translators in the `#.` comments; read it.

| Key | Italian |
| --- | --- |
| `programma.menu.modifica` | Modifica (button beside a voice in the menu: opens its dialog; short) |
| `programma.menu.modifica-voce` | Modifica {} (the same button for screen readers; `{}` is the voice's name) |
| `programma.voci.nome` | Nome (label over the name field) |
| `programma.voci.togli-questa-voce` | Togli questa voce |
| `programma.voci.salva` | Salva |
| `programma.voci.togliere` | Togliere «{}»? (`{}` is the voice's name) |
| `programma.voci.torna-a-giulia` | Adesso parli con questa voce: Kalliope torna a Giulia. |
| `programma.voci.sparisce` | La voce sparisce da questo computer e non si può riavere. Per riaverla si crea di nuovo, dalla registrazione. |
| `programma.voci.togli-la-voce` | Togli la voce (the button that confirms the removal) |
| `programma.voci.tolta` | La voce «{nome}» non c'è più. |
| `programma.voci.tolta-ora-giulia` | La voce «{nome}» non c'è più: adesso parla Giulia. |
| `programma.stato.voce-tolta` | Voce tolta (title of the status line; two words, like «Voce nuova») |
| `programma.nome.esiste-gia` | C'è già una voce che si chiama «{nome}»: scegli un altro nome. |
| `programma.voce.nome-non-cambiato` | Non sono riuscita a cambiare il nome. Riprova. |
| `programma.voce.non-tolta` | Non sono riuscita a togliere la voce. Riprova. |

## How to translate them

For each language of the list:

1. Read `design/lavoro/5-traduzioni/note/LANG.md`, your notes from translating that language: form of address, variant,
   glossary. Use the same form of address and terms. Search `website/lingue/LANG.po` for how you translated «voce», «Annulla»,
   «Svuota», «Svuotare la cronologia?», «Voce nuova», «Crea la tua voce», «in uso», «Come si chiama questa voce?», «Nome della voce»
   and the message «C'è già una voce che si chiama…», and keep these consistent: the new dialog stands next to them.
2. Buttons are verbs in the form the language uses for buttons (as you did for «Svuota», «Annulla»). «Modifica» is the usual word
   for «Edit» of the language's desktop programs. Keep short texts short: they sit in a menu row and in pills.
3. Kalliope speaks of itself in the first person and as female in Italian («Non sono riuscita»): keep the voice of the program as
   you did in the other messages of that language.
4. Keep the placeholders exactly: `{}` and `{nome}` (do not translate `nome`), each once. Use the language's own quotation marks
   around the name, as you did for the existing messages with «{nome}».
5. Write the language's own script and typography. **Do not add invisible direction marks** (U+200E, U+200F, U+202A–U+202E);
   the program adds what is needed around placeholders.

## The only things you may touch

Only the `msgstr` of these fifteen entries in `website/lingue/LANG.po` for the languages of `LANGS`, and a short section
`## Personal voices (#30)` at the end of `design/lavoro/5-traduzioni/note/LANG.md` with any choice worth remembering. Nothing else:
no other entry, no other file, no git commands. When you are done, run `python3 -I tools/translations.py check LANG` for each
language; every language of `LANGS` must say all entries ready. End with a short report: for each language, the doubts you had.
