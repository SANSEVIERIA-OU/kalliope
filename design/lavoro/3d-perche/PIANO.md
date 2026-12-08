# «Perché Kalliope» nella direzione 2 · piano dei tratti (incarico 3d, 1/12/2026)

**L'idea, in una frase.** Chi non parla resta fuori dalla chiamata; con Kalliope ciò che scrive entra, con una voce, e la pagina lo fa vedere
accadere: il tuo riquadro, fuori dalla riunione accanto alla frase scritta in chat, scende nel suo posto mentre la frase si riempie e gli altri si
girano.

Lo stesso mondo della home e delle pagine interne (`design/direzione-2/D2.md`, `PIANO.md`; `3a`, `3b`, `3c`): i colori approvati il 26/11/2026
(grafite, menta per la voce e i comandi, le tinte dei partecipanti), la riunione con Paola, Luca e Anna, la bolla, i riquadri, le onde, la curva
d'entrata `cubic-bezier(0.19,1,0.22,1)`, i titoli che salgono, le scene a tutta larghezza che si allargano dai lati nella successione notte,
stanza, chiara, stanza con la luce grande, notte. Il **tratteggio** è il segno del «non ancora detto» (il marchio, «non ancora», la finestra):
qui è la frase in chat, il tuo posto vuoto, la tua corsia mentre scrivi, la voce degli altri che non entra in Kalliope.

Testi: soltanto quelli della ricerca #38, strada A (`CONTENUTI.md`). Nessuna condizione, nessuna parola di cura, nessuna persona reale, nessun numero.

Percorsi: `R/` = `/workspace/vibe-next/probes/prova-design-abc/prova-2/riferimenti/` (la cartella `/workspace/prova-design-abc/` citata dai piani
di prima non c'è più: le stesse prove stanno lì), `K/` = `design/ricerca/prove/`. Prove di questa resa: `foto/`, `sequenze/`, `confronti/`, `esiti/`.

## Prima di rendere: che cosa fanno i riferimenti sotto il primo schermo (un tratto alla volta)

- **R03** (`R/sequenze/R03/scorri-1440x900-foglio.jpg`): sezioni con titolo e oggetto, il prodotto che torna sotto la piega, la chiamata finale prima
  del piede. Tratto comune, preso (ogni tratto ha il suo oggetto; la chiusura con l'azione).
- **R51** (`R/sequenze/R51/scorri-istantaneo-1440x900-foglio.jpg`, 2 s): la schermata del prodotto con le didascalie sulle parti → **preso, un tratto**:
  in «Che cosa conta» i quattro punti sono le didascalie di una scena sola (computer, finestra, filo, chi ascolta) che si accende nella parte di cui
  parla il punto. Non preso: «Why choose…» con le icone in fila (la fila di schede uguali da non fare).
- **R53** (`R/sequenze/R53/da-visite-scorrimento.jpg`): la pagina della missione con le condizioni elencate («stroke, ALS, Parkinson's…») → **non preso**:
  è esattamente ciò che il regolamento vieta qui. Preso solo il cambio di blocco di colore fra i tratti, che il sito ha già (le scene).
- **R06** (sito di racconto, `K/R06/telefono/005-scorri.jpg`): al telefono il capitolo è una fila di riquadri con frasi brevi in mezzo → **preso come
  meccanismo nel primo schermo**: la storia sta in due quadri della stessa riunione, prima e dopo, che si alternano con i due comandi.
- **R50** (concorrente diretto, non Webby): l'onestà in pagina → c'è già nella riga «Oggi:» e in «Kalliope non fa per tutti».

## Le alternative, prima di scegliere (abbozzi del primo schermo a 1440×900)

Gli abbozzi stanno in `/tmp/lavoro-3d-abbozzi/abbozzo-{a,b,c}-1440.png` (note per chi coordina, non per il proprietario).
1. **A · La chat e la voce**: la riunione della home con una colonna «Chat» dentro la cornice, la frase tratteggiata in chat e la stessa frase detta
   nella bolla. Chiaro, ma da fermo è la home con una colonna in più: la differenza sta tutta nel movimento.
2. **B · I turni**: il primo schermo come corsie dei turni (Paola, Luca, Anna, tu), la frase in chat fuori dalle corsie e poi il tuo pezzo di voce.
   Un linguaggio nuovo e preciso su «quando vuoi», ma esce dal mondo (niente riquadri, niente figure) ed è un diagramma: freddo per un primo schermo.
3. **C · Fuori e dentro** (scelta, arricchita con la chat di A): il tuo riquadro fuori dalla riunione accanto alla frase in chat tratteggiata, il tuo
   posto vuoto e tratteggiato dentro; poi il riquadro entra. Lo si capisce anche da fermo (un posto vuoto in una riunione), usa i segni del sistema
   (tratteggio = non ancora detto) e dà il momento da ricordare: il riquadro che scende al suo posto mentre la frase si accende.
   Rischio smontato: «sembra una promessa che Kalliope ti fa entrare in qualunque riunione» → la didascalia «Ricostruzione» e la riga «Oggi:» come
   nelle altre pagine. B resta, ridotto, come oggetto del secondo tratto, dove serve a dire «nel momento in cui la vuoi dire».

## I tratti, dall'arrivo al piede

| Tratto | Dentro l'idea | Che cosa si muove, e a che scopo | Fonte o motivazione |
|---|---|---|---|
| Barra | La stessa sala | Come nelle altre pagine interne; «Perché Kalliope» è la prima voce e ha `aria-current`. **Orientare** | Cornice (`barra.css`, `cornice.js`) |
| Primo schermo | Titolo «In chiamata, / chi non parla / resta fuori.» (il perché, detto per primo), la presentazione «Scrive in chat… con una voce.», «Scarica e installa», «A chi serve, e a chi no», «Oggi:», la didascalia. Accanto la riunione vista da chi non parla | **Arrivo** (`sequenze/arrivo-1440.mp4`, `-390.mp4`): titolo, testo e comandi come nelle altre pagine; la riunione entra; sopra, il tuo riquadro piccolo «Tu · in chat» e la frase in una bolla tratteggiata; da 1,9 s Paola parla (la sua luce) e nessuno si gira; a 3,9 s Invio: il riquadro scende nel posto (520 ms, FLIP, curva d'entrata), la bolla si sposta, si riempie e mette la coda verso di te, le parole si accendono sui tempi veri di `giulia-2` (9,3 s, senza suono), barre e alone sull'intensità, un'onda a ogni picco, chi ascolta si gira; poi fermo. **Gesto** (`in-chat-*`, `con-kalliope-*`): «In chat» riporta la frase fuori (420 ms; il nome del riquadro non si vede durante il volo), «Con Kalliope» la rifà entrare. **Raccontare** in quattro secondi la differenza fra la chat che legge chi se ne accorge e la voce nella chiamata. Prova della rimozione: con un cambio istantaneo resta un prima e un dopo, si perde il momento in cui entri | Riunione, bolla, onde, sguardi: home; tratteggio: marchio e «non ancora»; fuori → dentro e i due comandi: progettuali; due quadri della stessa scena: R06 (un tratto) |
| Passaggi | Ogni tratto è una scena della stessa riunione | Notte (perché), stanza (a chi), chiara (che cosa conta), stanza con la luce grande (chiusura), notte (piede); entrando si allargano dai lati. **Collegare** | `tratti.css` |
| Perché esiste Kalliope (notte) | I due paragrafi della ricerca (chi; un microfono come gli altri, quando vuoi, gli altri non installano niente). Accanto, i turni | **Arrivo**: una testina attraversa le corsie in 5,2 s; i pezzi di Paola, Luca e ancora Paola crescono mentre passa; intanto la tua corsia ha il pezzo tratteggiato (scrivi); poi il tasto Invio nasce e la tua frase entra, piena, fra un turno e l'altro; le figure si girano; Anna risponde dopo. **Mostrare** «nel momento in cui la vuoi dire» e «come gli altri» | Abbozzo B; le figure e i colori della riunione; la testina: progettuale |
| A chi serve (stanza) | Le tre persone della ricerca con la riga della voce accanto (non spunte), poi «Kalliope non fa per tutti.» e il limite. Accanto la finestra di Kalliope 1.0 | **Arrivo**: la finestra si apre (la curva delle finestre della home) e la frase si scrive **al passo di una persona** (150 ms a lettera, detto nella didascalia); le parole lunghe compaiono fra le proposte e Tab le prende; alla fine «Di'» si accende. «Rivedi la scrittura» la rifà. **Mostrare** il limite detto accanto: le parole proposte aiutano, ma la frase va scritta | Finestra disegnata (`finestra.css`), righe della 1.0 (`frasi.slint`, `scrittura.slint`); il passo non accelerato: progettuale (la home accelera e lo dice) |
| Che cosa conta per noi (chiara) | I quattro punti in colonna, ognuno con la riga della voce e il titolo premibile. Accanto una scena sola: il computer («Sul tuo computer») con la finestra, il filo della voce, chi ascolta | Il punto a metà schermo (o premuto, mouse e tastiera) mette la scena nel suo stato (360 ms) e un impulso percorre il filo (900 ms lineari): **alla pari** la frase pronta «Un attimo, sto scrivendo» detta, la voce arriva e chi ascolta si gira; **la tua voce** nella barra della finestra al posto di Giulia, con l'anello; **resta tuo** il bordo del computer acceso, fuori passa solo la voce; **nessuna promessa** Paola parla, la sua voce torna lungo il filo tratteggiato e si spegne al bordo del computer, la finestra resta com'era. Al computer la scena resta ferma accanto ai punti; al telefono resta ferma in fondo allo schermo. **Mostrare** dove sta ogni promessa, senza quattro schede | R51 (didascalie sulle parti, un tratto); il punto a metà schermo: il varco di «stato»; «Sul tuo computer»: la strada della home |
| Chiusura (stanza con la luce grande) | «Provarlo costa poco.» «È gratuito e si toglie come si installa.» La riunione intera con «Buongiorno a tutti! Scrivo invece di parlare…» già detta, «Scarica e installa», «Stato e limiti», «Copia l'indirizzo di questa pagina» (per le persone accanto, che la leggono dal telefono e la inoltrano), l'avvertenza | **Arrivo**: la bolla nasce dalla coda e chi ascolta si gira verso di te: il riquadro che all'inizio era fuori ora è dentro. **Gesto**: la copia, con la risposta sotto. **Chiudere il cerchio** e **decidere** | Chiamata finale: tratto comune (R03, R05, R52, R53); la copia: «non ancora», «installa» |
| Piede | — | Fermo, su notte, con la voce nuova per prima | `piede.css` |

**Senza JavaScript** (`foto/ripieghi/senzajs-*.png`): tutto il testo; la riunione con la frase già detta (lo stato «con Kalliope»), senza i due comandi;
i turni disegnati; la finestra con la frase già scritta; il primo punto in scena; la chiusura senza «Copia l'indirizzo». **Movimento ridotto**
(`foto/ripieghi/ridotto-1440x900.png`): ogni scena al suo stato finale; i due comandi e i punti cambiano lo stato senza movimento.
**Da destra a sinistra** (`foto/lingue/ar-XB-*`): proprietà logiche in tutti i fogli nuovi (`css_logico.py` verde), il tuo posto a destra, la coda della
bolla verso di lui, le corsie e la testina specchiate (`--verso`). **Testo più lungo del 40%** (`foto/lingue/en-XA-*`): il titolo va su cinque righe e
spinge giù i comandi (a 1440×900 «Scarica e installa» sta nello schermo), la bolla cresce.

## La cornice: che cosa ho aggiunto, senza cambiare le altre pagine

- Nessun file della cornice toccato (`pagina.css`, `cornice.js`, `barra.css`, `componenti.js` uguali). La voce «Perché Kalliope» (`menu.perche`) è stata
  aggiunta per prima nella barra e nel piede di home, «non ancora», «stato», «installa», «in riunione» e 404, e nient'altro di quelle pagine, tranne
  la home: in fondo alla chiusura, prima dell'avvertenza, «Perché esiste Kalliope, e a chi serve» (`chiusura.perche`), il punto proposto per il
  collegamento (sotto i fatti «Nessun account, nessun prezzo», dove chi decide per un altro si chiede se fa per lui; il primo schermo della home non cambia).
- `confronta-scelta` dei primi schermi di home, «non ancora», «stato», «installa» contro `HEAD` costruito: uguali a 1440×900 e 390×844 tranne la voce
  di menu in più, dichiarata (`esiti/confronta-scelta-*.txt`, `esiti/ammesse.json`).
- **La barra regge una voce in più?** Nelle pagine interne sì, fino a 961 px. Nella home, quando compare «Scarica e installa» (dopo lo scorrimento),
  fra 1000 e 1180 px la parola «Kalliope» accanto al logo sparisce (forma «stretta») e fra 961 e 999 px la barra diventa «Menu» (forma «raccolta»),
  anche in cima: sono le forme previste da `componenti.js`, ma prima della voce nuova lì non scattavano. Proposte, da decidere: lasciare così; oppure
  «Perché?» come voce più corta; oppure togliere «Ascolta» dalla barra (porta alla home) tenendolo nel piede.
- Il titolo di tre righe sul tablet (761-999 px): la cornice mette di seguito le prime due righe, qui «In chiamata, chi non parla» lasciava «parla» da
  sola; la regola che lo evita sta in `perche.css` (`.scena-pagina:has(.palco-fuori)`), non nella cornice.

## Stile di default (`giudizio.md`, parte E)

- **Pillole**: sì, come nella home e nelle altre pagine (R01 «Let's begin», R03 «Talk to sales», `R/primi-schermi/R01-1440x900.jpg`, `R03-1440x900.jpg`):
  i comandi, i due modi della scena, le frasi pronte della finestra.
- **Gradiente**: le luci della stanza della home (monocromo, R01).
- Niente crema e grazie, corsivo, griglia di schede uguali (i quattro punti sono didascalie di una scena sola), etichette numerate (l'elenco dei punti è
  `<ol>` senza numeri visibili) o in monospazio, elenchi con le spunte (la riga della voce accanto, come i requisiti della home), fasce vuote fra sezioni
  dello stesso fondo. Le entrate non sono la stessa dissolvenza per tutti: il riquadro che entra, la testina, la scrittura, l'impulso, la bolla che nasce.

## Scelte senza una fonte (progettuali, dichiarate)

- L'idea fuori → dentro e i due comandi «In chat» / «Con Kalliope»; i tempi dell'arrivo (Paola a 1,9 s, Invio a 3,9 s); il riquadro piccolo (132×92).
- Nessun suono nella pagina: le parole si accendono sui tempi veri ma la voce si sente nella home e in «Ascolta» (la pagina dice perché; un suono che parte
  premendo «Con Kalliope» non sarebbe promesso dal nome del comando).
- Le corsie, le loro posizioni (frazioni) e la testina di 5,2 s.
- Il passo della scrittura (150 ms) e l'attesa prima di Tab (520 ms); le parole proposte disegnate sono le parole della frase (una ricostruzione: la
  finestra vera propone dal suo modello).
- La scena di «Che cosa conta» e i suoi quattro stati; l'impulso che torna indietro per «nessuna promessa»; la scena ferma in fondo allo schermo al telefono.
- Le colonne dei tratti di questa pagina invertite rispetto a `--coppia-colonne` (`--perche-colonne`: il testo alla sua misura, l'oggetto largo).

## Da completare a chi costruisce

**Stati, errori e recupero**
- «In chat» e «Con Kalliope» premuti in fretta, a metà del volo, a metà della frase; durante l'arrivo prima di Invio (provato a mano una volta).
- La scheda in secondo piano durante la frase (l'orologio della scena si ferma: provato solo leggendo il codice); il ritorno e la ricarica a metà pagina.
- Il punto premuto e poi lo scorrimento: oggi lo scorrimento cambia di nuovo lo stato al punto a metà schermo (voluto?); il fuoco con la tastiera sui
  titoli dei punti fa scorrere la pagina quanto basta.
- «Copia l'indirizzo»: Firefox e WebKit, l'annuncio, la risposta che resta.
- L'annuncio per i lettori di schermo dei due modi (`pk.annuncio.*`) c'è; non provato con un lettore vero.

**Senza JavaScript e movimento ridotto**
- Fotografati a 1440 e 390; non provati Firefox e WebKit.

**Larghezze e lingue**
- Guardate: 1440×900, 1366×640, 1280×720, 1024×768, 820×1180 (dopo la correzione del titolo solo il primo schermo), 390×844. Da guardare: le altre misure,
  i 15 dispositivi, il telefono girato (844×390), testo grande e zoom, le soglie di `soglie.mjs`.
- en-XA: al telefono l'etichetta lunga di «Tu» nella riunione va su due righe sopra le barre (la regola «nome-corto» di `componenti.js` non guarda questo
  riquadro); nel riquadro piccolo «in chat» il nome lungo si taglia. Da decidere con `componenti.js`.
- ar-XB guardato a 1440 e 390 nel primo schermo e a 1440 per intero; la finestra che scrive da destra a sinistra (lo scorrimento del campo con `dir`) da
  provare con una frase vera in arabo.

**Altro**
- Le traduzioni delle 54 chiavi nuove (`pk.*`, `menu.perche`, `chiusura.perche`): finché mancano, le altre lingue non si pubblicano (`site.py` le lascia
  fuori) e `test_translations` fallisce; le fa Codex.
- Prestazioni sui dispositivi lenti (canvas delle onde, FLIP): dopo l'approvazione.
- `<meta name="text-scale">`: come nelle altre pagine, non messa.

## Non verificato

- Firefox (non c'è nella cache dei browser di questa macchina), WebKit, telefoni veri, lettori di schermo; il tocco vero (il tocco emulato di Chrome MCP
  arriva come mouse).
- L'ultima correzione del colore del testo della bolla (cambia a un quarto del passaggio invece che a metà) non è stata registrata di nuovo.
- I video di `sequenza.mjs` non si sono salvati (il Playwright di questa macchina non ha il suo ffmpeg): ci sono i fogli e i fotogrammi; i video per chi
  decide sono gli screencast di Chrome MCP in `sequenze/*.mp4`.
- I tempi delle sequenze sono di una macchina condivisa.
