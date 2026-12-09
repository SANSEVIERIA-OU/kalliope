# Changes

Kalliope's versions go up one step at a time (0.1, 0.2 … 0.9, 1.0, 1.1 …). Each version is
published for every supported system (see [docs/releasing.md](docs/releasing.md)). This file lists
what each version brings, for the people who use it.

## 1.1 — not yet released

A voice of your own that asks and exclaims.

- **A new text to read.** The voice learns its melody from the recording, and the old text asked
  you to read it calmly. The new one is a chat with a friend, with a question and an exclamation
  every few lines, and the step says «Leggi ad alta voce, come parli»: read it the way you talk.
  Voices made from it sound more alive on questions, exclamations and emphasis.
- **Questions rise more.** Every voice of your own, the ones you already have too, now ends a
  question a little higher, with the same words understood.

## 1.0 — 1 December 2026

Write less, with fewer mistakes.

- **Proposed words.** While you write, a row under the writing proposes the word you are typing,
  even typed wrong, and the next one. Tab takes the first, Ctrl+2 and Ctrl+3 the others, or click.
  Kalliope learns your own words from what you say. Everything stays on your computer, and the same
  words always give the same proposals: there is no artificial intelligence model behind it, only
  word counts from free texts (Tatoeba and Wikipedia). On the phrases we measured it saves more
  than half of the keys, and three keys in four when you say your usual phrases.
- **Your phrases, whole.** When what you write starts like a phrase you said before, the whole
  phrase is proposed first: the ones you say most and most recently come first.
- **A history you can tidy.** Over a phrase already said, «Tieni» keeps it among the quick phrases
  and «Togli» takes it out of the history (or the Delete key). Kalliope now remembers your last
  thousand phrases, with how often you said each; the window still shows the latest.
- **The language of the proposals** is the window's; «Altro», «Parole proposte» changes it or
  turns them off. Every language of Kalliope has its words, except Chinese, where your system's
  input method already proposes: there Kalliope proposes your past phrases.
- Closing the window while the voice speaks ends Kalliope at once. In the smallest window, creating
  a voice opens from its top.

## 0.9 — 1 December 2026

A voice of your own that sounds more like you.

- **Choose your voice by ear.** After you read the text, Kalliope makes up to three versions of
  your voice, each from a different stretch of the recording, and you hear each one say a sentence.
  Keep the one that sounds most like you. Measured on four readers, which stretch the voice comes
  from changes how close it sounds far more than anything else we tried. It works the same with an
  old recording you import.
- **A longer text to read.** Twelve seconds of clear voice are still enough, and if you are tired
  you can stop there. If you read the whole text (less than a minute), you get more versions to
  choose from. The text moves on by itself while you read.
- **The ring shows the seconds again.** Around the round button, the ring that fills with your
  voice did not appear when the window was in Italian or another language that writes numbers with
  a comma.
- **Choosing with the mouse.** A click on a version, not only on its round mark, now chooses it.
- Built with Rust 1.100.1 and the latest code of Kyutai's Pocket TTS; the voices are the same.

## 0.8 — 30 November 2026

Speak up at once, while you are still typing.

- **Quick phrases.** Over the writing there is now a row of short phrases: «Un attimo, sto
  scrivendo», «Sì», «No», «Sono d'accordo», «Puoi ripetere?», «Grazie», «Ci sono». A click, or Alt
  and its number (Alt+1 … Alt+9, Alt+0), says one at once, even while you type a longer sentence:
  what you are writing stays where it is. A quick phrase cuts into what the voice is saying; the
  sentence it cut stays in the history, to say again. The row is there in the meeting window too.
- **They are yours.** «Modifica», at the end of the row, opens your quick phrases: change the
  words, move them up and down, remove them, add new ones, up to ten, one for each number. They are
  said in Italian, like every voice of Kalliope.
- **On every keyboard.** Alt with the number row works on French and Belgian keyboards, Czech,
  Slovak and Lithuanian ones, with the digits of every script, and F1 … F10 do the same. Alt never
  writes a letter into your text, and AltGr still writes @ and the other signs.
- **Every word lights up.** When a sentence was stopped and a new one started at once (Esc and then
  Enter, or a quick phrase cutting in), the last words of the new one could stay faint although
  the voice had said them.

## 0.7 — 30 November 2026

Your own voices, after you made them.

- **Rename or remove a voice you made.** In the voice menu, «Modifica» beside each of your voices
  opens a small window: change its name, or remove it from this computer. Kalliope asks before
  removing, and names the voice. From the keyboard, the arrow → on a voice of the menu opens the
  same window. Giulia and Marco stay: they are part of Kalliope.
- **If you remove the voice that is speaking, Giulia goes on.** Kalliope says so, and what was
  still to say is said by Giulia, with no word lost. A renamed voice goes on speaking under its new
  name.
- **A click outside a window closes it at once.** Before, «Informazioni» and the question before
  emptying the history needed a second click. In a small window the questions keep their two
  answers in view, and the words above them scroll.

## 0.6 — 27 November 2026

Everything inside Kalliope at its latest version.

- **The code behind your own voice is Kyutai's newest.** Kyutai has fixed a fault where long texts
  lost their later parts. Kalliope never had it: it already starts every part of a long text from
  your voice. Your voice sounds exactly as before; we compared it byte for byte.
- **The libraries Kalliope is built with are at their latest versions.**

## 0.5 — 27 November 2026

Kalliope in the menu of your desktop, in your language.

- **The applications menu speaks your language too.** The line that says what Kalliope is, its
  description and the words the search of your desktop finds it with are in the same 30 languages
  as the window. You can find Kalliope without knowing its name: «synthèse vocale», «Sprachausgabe»,
  «sintesi vocale», «文字转语音» or «microphone», in the language of your system. As in the window,
  **the voices still speak Italian only.**

## 0.4 — 27 November 2026

Kalliope in your language, and a window that fits your screen.

- **The window speaks the language of your system**: the 24 languages of the European Union, and
  Chinese, Hindi, Arabic, Bengali, Indonesian and Urdu. Buttons, states, advice and error messages
  are all translated. Arabic and Urdu are written from right to left, and the whole window turns
  round for them. Greek, Bulgarian, Arabic, Urdu, Hindi and Bengali have their own typeface inside
  Kalliope; Chinese uses the one of your system. `KALLIOPE_LINGUA=de kalliope` opens Kalliope in
  another language. **The voices still speak Italian only.**
- **The website too**, in the same 30 languages, with a page to choose yours. «Come si risolve»
  opens the guide in the language of the window.
- **The window fits your screen.** On a small laptop it opens no taller than the space between the
  panels, and Kalliope remembers where you left it (on Wayland your desktop decides where windows go).
- **Words light up when you hear them**, measured on the voice itself, also in long texts and with
  your own voice.
- **Kalliope ends with its window**: if the desktop destroys the window without asking, Kalliope
  no longer keeps running in the background.
- **The guide quotes the window's own words** for every problem it explains.

## 0.3 — 27 November 2026

A new window, made for writing, and your own voice made inside Kalliope.

- **A window of its own.** Kalliope now has the look of its website: graphite or light, following
  your system, with the Lexend typeface and the logo. It is one window on every desktop, with no Qt,
  GTK or Python to install.
- **Writing comes first.** You write in a large area that grows with the window, with big text.
  Enter says the phrase. The phrase rises into a bubble, and its words light up as the voice says
  them. Esc stops at once, and the bubble shows how far the voice got. ↑ brings back the last
  phrase.
- **The phrases you have said stay**, also after you close Kalliope, stored only on your computer.
  Repeat one with a click, or with Tab and Enter. «Altro» → «Svuota la cronologia» empties the list.
- **Kalliope tells you when nobody hears you.** If no app in the call is using the «Kalliope»
  microphone, the bubble turns warm and says «Nessuno ti sente». The same goes for a missing
  microphone and a voice that cannot start. «Come si risolve» opens the right page of the guide.
- **Your own voice, inside Kalliope.** «Altro» → «Crea la tua voce» offers two ways:
  - Record yourself reading a short text. A circle fills up to twelve seconds of voice.
  - Use an old recording: a WhatsApp or Telegram voice message, a video, or a WAV, FLAC, MP3, OGG or
    M4A file. Kalliope finds the clearest stretches and says in plain words if one is noisy or too
    short.

  Listen, give the voice a name and confirm you may use it. The new voice is ready in a couple of
  seconds.
- **«Riunione»**, a compact window to keep next to Zoom or Meet. On Wayland, your system keeps it on
  top: Alt+Space, then «Sempre in primo piano».
- **Bigger or smaller text** with A− and A+, or with Ctrl+plus and Ctrl+minus. Kalliope remembers
  your choice and the meeting mode.
- **Stop works at once**, even on long texts. The first words start in under a second instead of
  waiting for the whole text. Closing Kalliope while it speaks takes the microphone away right away.
- **Read the way people say it.** Initials («via G. Verdi»), «a.C.», «½», units like «kg» and «mld»,
  and names like Zoom, Teams, Meet and WhatsApp are read as an Italian speaker says them.
- **Sturdier.** A broken voice file no longer locks the window. Kalliope reconnects by itself when
  the audio service restarts, and opening it twice brings back the window already open.
- **Installing.** The packages require the small Wayland and X11 libraries the window needs, and
  recommend libopus, for importing voice messages.

## 0.2 — 26 November 2026

- The desktop window follows its platform. On GNOME it uses GTK and libadwaita, on Plasma the installed Qt widget style. Windows uses Fluent and macOS uses Cupertino.
- You can start typing while the voice loads. The app keeps your draft until it accepts the sentence. At small window sizes, you can scroll to previous phrases and settings.
- Preparing a personal voice now creates its destination folder automatically. On a fresh installation you can save your first voice directly to the voices folder.

## 0.1 — 20 November 2026

The first version, for Linux.

- **The Kalliope window.** Type, press Enter, and Kalliope speaks. Stop cuts it short. The
  phrases you have said stay in a list, so you can say them again with one click. Choose the
  voice, Giulia or Marco. "Senti anche tu" lets you hear the voice on your own speakers too.
  The next sentence is prepared while the one before it plays. Screen readers can use the window.
- **A microphone called "Kalliope".** In Zoom, Teams, Meet, Jitsi or the browser, choose
  "Kalliope" as the microphone, and the call hears what you type. It sends sound only while an
  app is listening, like a real microphone, and costs nothing while nobody is. On Linux it uses
  PipeWire; Windows and macOS do not have it yet. When the microphone cannot open, Kalliope
  says why in plain Italian (for example, that PipeWire does not answer).
- **The voice is made on your computer, and comes with Kalliope.** No text leaves it. Giulia
  and Marco are Klein, a natural neural voice that uses little power: about 0.07 seconds of
  processor time for each second of speech. The voices are inside the package: once installed,
  Kalliope downloads nothing and works without internet from the first start.
- **The voice of the person who uses Kalliope, a first step.** A second engine, Pocket TTS by
  Kyutai, speaks with a voice imitated from a recording. For now the voice is prepared from a
  terminal, from a WAV file of which the first 12 seconds are used:
  `mkdir -p ~/.local/share/kalliope/voices`, then
  `kalliope-cli voice recording.wav -o ~/.local/share/kalliope/voices/NAME.safetensors`. The
  next time it opens, the window offers NAME next to Giulia and Marco. The window cannot record
  or prepare a voice yet. Use your own voice, or the voice of someone who has given explicit
  consent: the model's terms forbid imitating anyone else.
- **Italian read the way people say it.** Numbers, dates, times, money, units, phone numbers,
  addresses, abbreviations and acronyms become words. So does chat shorthand: "cmq ci vediamo dmn
  alle 10:30" is read as "comunque ci vediamo domani alle dieci e trenta". Missing accents are
  put back: "perche" is read as "perché".
- Punctuation shapes the voice. Questions sound like questions, and commas make short pauses.
- Kalliope knows how Italian words are pronounced: where the stress falls, and whether an e or an
  o is open or closed. It uses rules and a list of about 7,900 words, and needs no other program.
- **A new logo**: a speech bubble, half filled, what has been said, and half dashed, what is not
  said yet. It is also the icon of the program in the menu.
- **Packages for Linux x86_64**: a `.deb` for Debian 13 and Ubuntu 24.04 or newer (187 MB), an
  `.rpm` for Fedora (205 MB), an archive with `./install` for any other distribution (205 MB; about 320 MB
  once installed), and `kalliope-bin` on AUR for Arch Linux. They are bigger than the test
  version's because the voices are inside; the engine that imitates a voice is most of it.
- From a terminal: `kalliope --say TEXT` speaks into the microphone without the window, and
  `kalliope-cli` turns text into a WAV file or shows how each sentence is pronounced.
- If you installed the test version 0.1-rc.1: the voice it downloaded, in
  `~/.local/share/kalliope/models` (53 MB), is no longer used, and you can delete that folder.
