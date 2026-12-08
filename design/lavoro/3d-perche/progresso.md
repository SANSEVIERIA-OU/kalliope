# Incarico 3d · «Perché Kalliope» nella direzione 2 · progresso

Ruolo design-direction. Incarico: `design/lavoro/incarichi/3d-perche-aspetto.md`. Partenza: `main` a `f12cb54` (con le modifiche non salvate di chi
coordina: avvertenza, «stato», `.po`, `.desktop.in`). Porte 8890 (sito di adesso) e 8891 (`HEAD` costruito, per `confronta-scelta`), cartelle
`/tmp/lavoro-3d-*`. Nessun commit, nessun push, nessun altro agente, nessuna finestra sullo schermo del proprietario.
**Stato: resa consegnata (1/12/2026); costruzione consegnata (1/12/2026, sezione «Costruzione» più sotto); giudizio dell'1/12 e correzioni dell'8/12 (sezione «Correzioni del giudizio (8/12)» in fondo).** Prossimo: chi coordina (le due scelte d'aspetto e i video da far vedere al proprietario, in fondo).

## Fatto
- Letture (CLAUDE.md, brief, ricerca #38, direzione 2, pagine interne con piani e giudizi, sistema, skill 0.53.1).
- `CONTENUTI.md`; riferimenti sotto il primo schermo (R03, R51, R53, R06); tre abbozzi del primo schermo, scelto «Fuori e dentro».
- La pagina: `website/perche/index.html`, `website/perche/perche.js`.
- Componenti nuovi: `design-system/componenti/fuori-dentro.css`, `corsie.css`, `finestra-righe.css`, `perche.css`.
- File condivisi, solo aggiunte: `token.css` (blocco «La pagina «Perché Kalliope»» in fondo), `TOKEN.md` e `SISTEMA.md` (sezione in fondo),
  `metodo.config.mjs` (7 stati, pagina e script nei sorgenti), catalogo (`catalogo/index.html`: 5 fogli e 1 script in fondo; nuovi
  `catalogo-perche.js` e `.css`), `tools/test_marchio.py` (le pagine costruite sono 7, non 6).
- Voce di menu `menu.perche` per prima in barra e piede di home, non-ancora, stato, installa, riunione, 404; collegamento dalla home in fondo alla
  chiusura (`chiusura.perche`).
- `translations.py extract` (scrive `site.pot`, `it.po` e aggiunge le 54 voci nuove vuote a ogni `.po`: è ciò che fa lo strumento).
- Prove: Chrome MCP a 1440×900 (mouse, tastiera) e 390×844 (tocco emulato): arrivo, «In chat», «Con Kalliope», punto di «Che cosa conta»; misure
  `movimento-visibile` in `sequenze/misure-*`; `sequenza.mjs` dello scorrimento (`sequenze/scorri/`); foto in `foto/` (primo schermo a 1440, 1366×640,
  1280×720, 1024×768, 820×1180, 390; ripieghi; en-XA e ar-XB; catalogo); confronti in `confronti/`; esiti in `esiti/`.
- Corretti guardando: titolo con «In» da solo, corsie con il fondo dei riquadri, contenitore della scrittura preso per il pezzo della corsia, nome del
  riquadro ingrandito durante il volo, testo grigio su grigio nel passaggio della bolla, comandi sotto il bordo a 1366×640, scena di «Che cosa conta»
  al telefono, titolo con «parla» da sola sul tablet, finestra vuota senza script.
- Controlli: `controlla-sorgenti` verde (45 fogli), `css_logico` verde, `translations extract --check` e `check` verdi, `marchio --check` verde,
  `controlla-valori` sul blocco nuovo verde; unittest 286, 3 fallimenti non della resa (sotto).

## In corso
- Niente.

## Prossimo passo
- Costruzione (elenco in `PIANO.md`, «Da completare a chi costruisce»), poi il giudice.

## Ultimo comando
- `timeout 900 python3 -I -m unittest discover -s tools -p 'test_*.py'` → `esiti/unittest.txt`

## Problemi aperti
- `test_translations` (lingue complete): fallisce finché Codex non traduce le 54 voci nuove (e le 3 fuzzy di chi coordina).
- `test_menu` (2): il file del menu `.desktop.in` modificato da chi coordina, non da questa resa.
- La barra della home con «Scarica e installa» e una voce in più: «stretta» 1000-1180 px, «raccolta» 961-999 px (`PIANO.md`, «La cornice»).
- `materiali-locali/` (con `playwright/env.sh`) non c'è nella copia principale: uso Playwright 1.63 di `/workspace/BRIANI_ORG/node_modules/playwright-core`
  con Chromium 1248 della cache e un `PLAYWRIGHT_BROWSERS_PATH` di collegamenti (`/tmp/lavoro-3d-strumenti/env.sh`); Firefox manca; i video di
  `sequenza.mjs` non si salvano (ffmpeg di Playwright di un'altra versione).

---

---

# Costruzione (incarico 3d-b, ruolo design-build) · progresso

Incarico: `design/lavoro/incarichi/3d-perche-costruzione.md`. **Stato: consegnata (1/12/2026, sera).** Nessun commit, nessun push, nessun altro agente, nessuna finestra sullo schermo del proprietario, mai `pkill`.
Prove, foto, sequenze ed esiti in `design/lavoro/3d-perche/costruzione/` (`prove/` gli strumenti, `esiti/` i risultati con data e carico, `foto/`, `sequenze/`, `impronte.log`).

**Ambiente (come si ripete).** `source design/lavoro/3d-perche/costruzione/prove/env.sh` (Playwright 1.64.1, di `/workspace/REASONANCE/.../playwright-core@1.64.1`: è la versione che vuole la cache dei browser, chromium-1248, webkit-2370, ffmpeg-1013;
Firefox 157 installato con `cli.js install firefox`, riuscito). `prove/costruisci.sh <nome> [--pseudo]` costruisce il sito vivo in `/tmp/lavoro-3d-costruzione/sito-<nome>` con `dati/releases.json` (v1.0, salvato); `prove/giro.sh`, `esami.sh`,
`finale-a.sh`, `finale-b.sh`, `controprove.sh`, `catalogo.mjs` rifanno le prove (porte 8890-8899). `B0` = il sito costruito dai file della resa prima di ogni correzione (resta come controprova). Chrome MCP: posto `lavoro-3d-costruzione`
(l'incarico non ne nomina uno), pagina 10.

## Consegna in breve
- **Sedici correzioni** (sotto, una per una, con la causa e la prova); due non sono difetti della pagina ma della foto (1) e della prova (WebKit a 30 fotogrammi); una è di un file condiviso (`componenti.js`).
- **Prove sul sito finale `H4`** (pagina, componenti, token: gli stessi file di `H7`, vedi «Impronte»): scenari di robustezza **217 ok, 0 NO in ciascuna delle sei corse** (Chromium, WebKit, Firefox × 1440×900 e 390×844); esami d'impaginazione e dei 15 dispositivi
  in Chromium puliti salvo i limiti dichiarati e «fair-code» (sotto); catalogo 15/15 in tre motori; controlli e `site.py` verdi; la copia della resa (`B0`) fallisce sulle prove che ho scritto per ogni correzione.
- **Da confermare alla direzione** (scelte mie, non della resa): bolla larga come la riunione in «Con Kalliope», impulso ripetuto tre volte in «Nessuna promessa», risposta di «Copia» portata in vista, barra della finestra che lascia andare nome-freccia-logo, riunione più bassa fra 1181 e 1310 px,
  limiti dichiarati (telefono girato, schermo quadrato, scena di «Che cosa conta» sotto i punti sotto 1181 px).

## Che cosa ho provato, e con che esito

| Prova | Dove | Esito (file in `costruzione/esiti/`) |
|---|---|---|
| `controlla-sorgenti.mjs`, `css_logico.py`, `translations.py extract --check` e `check it`, `marchio.py --check`, `site.py --out` | file finali | verdi: 45 fogli, 46 fogli senza sinistra/destra, 807 messaggi, `it` 807/807, marchio, sito costruito (`h7-*.txt`) |
| `unittest discover` | file finali | 286 prove, 3 fallimenti attesi (2 `test_menu`: il `.desktop.in` di chi coordina; 1 `test_translations`: le 54 voci nuove le farà Codex), 7 saltate (`h7-unittest.txt`) |
| Robustezza: 28 scenari (primo, scene-aperte, senza-tempi, scrittura, tocco, etichette, rapidi, volo, onde, secondo-piano, rivedi, copia, ridotto, senza-js, senza-stili, senza-token, tastiera, tastiera-veloce, scorrimento, ancore, ritorno, ricarica, a-meta, conta, conta-presto, conta-scorri, voce-tua, lettori) | Chromium, WebKit, Firefox × 1440×900 e 390×844 | 217 ok, 0 NO per corsa (`robustezza-H4-*-finale.txt`) |
| Pseudo-lingue en-XA e ar-XB (primo, etichette, voce-tua, tastiera, scrittura) | Chromium 360, 390, 1440 | etichetta di «Tu» in una riga, pillola dentro la finestra, cursore della finestra dentro il campo (anche da destra a sinistra), fuoco e anelli come in italiano; i soli NO sono attese scritte in italiano («frase intera», nomi delle soste) e l'ordine del fuoco fra due colonne (`…-finale-enXA.txt`, `…-arXB.txt`) |
| Esame d'impaginazione, soglie (`soglie.mjs` → 33 larghezze a 900 px d'altezza, 7 stati + lo stato della scrittura finita) | Chromium | solo «fair-code» a 407 px (condiviso); `H4-esame-soglie*.txt` |
| Larghezze nuove della regola «stretta» (1181-1301 px × 700-820 px) e i loro estremi | Chromium | pulito (`H4-esame-nuove.txt`) |
| Altezze (500, 501, 699, 700, 759, 760, 799, 800, 802, 803, 819, 820) a 390, 844, 1366, 1440 px | Chromium | pulito; a 844 px solo la scena di «Che cosa conta» sotto i punti, dichiarata (`H4-esame-altezze-*.txt`) |
| Misure dei 15 dispositivi e 8 finestre basse/larghe (1366×640, 1280×720, 1024×768, 667×375…) | Chromium | solo «fair-code» a 412×915 e i limiti dichiarati (`H4-esame-misure*.txt`) |
| `dispositivi-qa.mjs`, i 15 dispositivi × 8 stati (118 casi) | Chromium | 8 cose da guardare = «fair-code» al Galaxy Z Fold chiuso (412×915); 14 limiti dichiarati usati (`H4-dispositivi-chromium.txt`) |
| Testo grande (carattere 125/150/200 %, zoom 125/150/200 %) a 360×760, 820×1180, 1440×900 | Chromium | il carattere grande non rompe niente; lo zoom restringe la finestra a 288-180 px e dà STRETTO («Con Kalliope» su due righe a 288 px, titoli su 2-3 righe a 180-240) e la scena di «Che cosa conta» sotto i punti (`H4-esame-testo-grande.txt`) |
| Contrasto reso | Chromium, 1675 testi | il progetto non dichiara un minimo: i punti non in scena di «Che cosa conta» (55 % di opacità, voluto dalla resa) sono i più bassi, 2,93-3,2:1; il resto sopra 6,7:1; 1,0-1,2:1 solo con il menu aperto (il testo sta sotto il menu) (`H4-contrasto.txt`) |
| Esame e dispositivi in Firefox e WebKit (390×844, 1440×900, 844×390, 360×640, 1024×768, 1366×640; Telefono, Telefono girato, Computer) | Firefox, WebKit | Firefox pulito; WebKit pulito dopo aver dichiarato la classificazione sua dei limiti a 844×390 (COPERTO invece di FUORI VISTA) (`H4-esame-firefox.txt`, `H4-esame-webkit*.txt`, `H4-dispositivi-*`) |
| Catalogo vivo (sezione «Perché Kalliope»: 4 schede, 29 prove, 7 pagine vive, comandi che premono quelli veri) | Chromium, Firefox, WebKit | 15/15 in ognuno (`H7-catalogo-*.txt`, foto in `foto/catalogo/`) |
| `confronta-scelta.mjs` di home, «non ancora», «stato» e «installa» contro `HEAD` costruito | Chromium, 1440×900 e 390×844 | uguali salvo la voce di menu dichiarata (`h7-confronta-scelta-*.txt`) |
| Barra con la voce in più, 6 pagine × 15 larghezze, in cima e scorsa | Chromium | nessuna voce sovrapposta o fuori dallo schermo (`b5-barra-it.txt`). Home: «raccolta» (Menu) da 960 a 1008 px, «stretta» (senza la parola «Kalliope») da 1009 a circa 1119 px: sono le forme di `componenti.js`; le pagine interne reggono la barra intera da 960 px |
| Controprove: ogni correzione deve fallire sui file della resa | `B0`, `C1` (= H4 con il solo `componenti.js` della resa) | B0: 9 NO a 1440 (volo ×3, onda, senza JS ×2, impulso ×3), 5 NO a 390 (fuoco sotto la scena, punto tenue, pillola ×3), 4 NO a 320 (pillola); C1: l'etichetta di «Tu» su due righe in en-XA a 390; esame: la risposta della copia sotto il bordo a 390×699, 390×759 e 844×799 su B0 (`B0-controprova-esame-copia.txt`), la bolla «in chat» coperta a 1181×700 su B0 (`B0-controprova-esame-in-chat.txt`) e i comandi 6 px sotto il bordo a 1280×720 sul sito di prima della correzione (`F2-esame-misure.txt`). Su H4: 0 NO ovunque (`robustezza-B0-*-controprova.txt`, `robustezza-H4-*-controprova*.txt`, `*-controprova-esame-*.txt`) |

**Chrome MCP** (posto `lavoro-3d-costruzione`, 1440×900×1 con mouse e tastiera; 390×844×3 con `mobile,touch`, dove i gesti arrivano come mouse):
hover su «In chat» (`foto/m-hover-in-chat-1440-taglio.png`), Tab su «In chat» (doppio anello verde acqua, `m-tab-in-chat-1440-taglio.png`), Invio su «In chat» e Spazio su «Con Kalliope» (stato, annuncio per i lettori, fuoco che resta), Tab sui titoli di «Che cosa conta»
(contorno scuro, punto a piena opacità: `m-tab-conta-1440.png`) e Invio (scena «la tua voce»), «Copia l'indirizzo» con gli appunti veri (`m-copia-1440.png`); al telefono primo schermo «in chat» tutto in vista (`m-telefono-in-chat-390.png`) e «Nessuna promessa in più» con la scena appiccicata (`m-telefono-promessa-390.png`, dove ho visto il difetto 16).
Il doppio comando a 60 ms prima e dopo (`sequenze/p-B0-doppia-pressione-1440.mp4`, `p-B5-doppia-pressione-1440.mp4`, con le misure di `movimento-visibile.mjs` in `sequenze/misure-p-*`), il volo con la bolla che si allarga (`c1-voce-poi-chat-1440.mp4`, fotogrammi a 30 al secondo in
`foto/c1-volo-bolla-allarga-foglio.png`) e gli impulsi ripetuti di «nessuna promessa» (`c1-conta-promessa-1440.mp4`, `foto/c1-promessa-ripetizioni-filo.png`). **`movimento-visibile.mjs` non distingue il salto di un fotogramma né il punto che corre sul filo** (zone piccole, sotto la sua soglia):
la prova del salto è numerica (`robustezza.mjs volo`, posizione del riquadro a ogni fotogramma), quella degli impulsi sono i fotogrammi. Il video del volo corretto va visto dal proprietario (un movimento corretto si chiude solo dopo).

**Che cosa ho guardato e che cosa ho visto** (tutte le foto sono in `foto/`): primo schermo a 14 misure in tutti e due gli stati (`foto/primi/`, `foglio-b5-*.png`, `foto/finale/h7-*`): tutto nello schermo dove deve, tranne i limiti; en-XA e ar-XB a 360, 390, 1440 (`foto/lingue/`, `foglio-b5-enXA-*`, `foglio-b5-arXB-*`): titolo su cinque righe in en-XA a 1440, specchio giusto in ar-XB;
la pagina scorsa schermata per schermata a 1440 e 390 (`foto/finale/foglio-scorsa-*.png`): coerente e senza tagli; la scena di «Che cosa conta» al telefono nei tre motori (`foto/finale/foglio-motori-conta-390.png`, `…-1440.png`): uguale; senza JavaScript (`/tmp/lavoro-3d-costruzione/rob-*/senzajs-*`, taglio sul punto della scena in questa pagina); il catalogo, le quattro schede (`foto/catalogo-tagli/`); le foto dei difetti prima e dopo (`foto/difetto-*`, `dopo-*`, `c-*`).

## Le correzioni, una per una

  1. **Premuto a metà del volo il riquadro e la bolla saltavano.** `cambia()` leggeva il posto nuovo con il volo di prima ancora acceso: la differenza (r0−r1) perdeva lo spostamento già fatto e il
     riquadro ripartiva dalla fine del volo precedente. Misura (`volo`): a 30 ms dalla prima pressione salto del 100% del volo (119 px), a 60 ms 45%, a 150 ms 7–12%, a 300 ms 1%; dopo la correzione 0% a ogni
     ritardo (cancella il suo volo, poi legge). Tiene i voli propri (`voloTile`, `voloBolla`) e non cancella le animazioni CSS dell'arrivo.

  2. **Un'onda in volo restava ferma sulla tela.** Premuto «In chat» mentre un'onda parte da «Tu», nessuno più disegnava il giro (il ciclo si fermava con la voce): 2712 pixel fermi sulla tela, e
     chi li «toccava» dopo si sarebbe girato. Stessa cosa a fine voce con un'onda dell'ultimo respiro. Ora `fermaVoce()` azzera le onde e a fine voce il giro finisce di disegnarsi (`onde`: px 0).

  3. **Il fuoco sul punto di «Che cosa conta» a metà opacità.** I punti non in scena sono al 55%: il titolo col fuoco aveva anche il contorno al 55%. Col fuoco o il puntatore il punto si legge intero
     (`.conta-punto:has(.conta-voce:focus-visible / :hover)`).

  4. **Al telefono il fuoco finiva sotto la scena appiccicata** («Alla pari.» a 752-780 px con la scena da 686: nascosta; «Nessuna promessa in più.» 730-758). La scena è alta quanto il suo testo: lo script ne
     legge l'altezza (ResizeObserver) e la mette in `--conta-scena-alto`; i titoli hanno `scroll-margin-block-end` pari a scena + distanza dal bordo + 8 px. Dopo: 0 soste sotto la scena (tastiera a 390).

  5. **Senza JavaScript i quattro titoli di «Che cosa conta» erano pulsanti morti** (nell'ordine del fuoco, senza fare niente). Nascono `disabled` e li accende lo script (`:enabled:hover`, `:disabled { cursor: default }`);
     senza script il fuoco passa solo da collegamenti.

  6. **Difetto 1 del brief («il pannello scuro del primo tratto continua dietro il secondo»): non è un difetto della pagina, è la foto.** `foto/intera-1440x900.png` è uno `screenshot({fullPage:true})` scattato con la
     pagina ferma in cima: ogni tratto sotto la piega è ancora nel suo stato «prima di entrare» (il ritaglio ai lati di `scena-entra`, `tratti.css`, `view()` con `entry 0% - 35%`), quindi la scena è più stretta di
     24-64 px per lato e quella di prima si vede ai lati. A riposo (tratto entrato oltre il 35%) il ritaglio è `inset(0px round 48px 48px 0 0)`: a tutta larghezza (letto: `clip-path` dei quattro tratti a `scrollY`
     scelto). Lo stesso succede in «stato» (`foto/c0-stato-passaggio-1440.png`, stesso meccanismo della cornice, 56 px per lato mentre il tratto si apre) e nella home. Prove: `foto/c0-passaggio-1-1440.png` (tratto che entra) e
     `c0-passaggio-2-1440.png` (entrato, a tutta larghezza); `foto/scorsa-b3-1440-foglio.png` (la pagina scorsa schermata per schermata, a riposo, `prove/intera-scorsa.mjs`: il nuovo modo di fare «la foto intera»).
     Non c'è nulla da correggere nella pagina e nessuna prova può fallire sulla copia di prima; ho corretto lo strumento.

  7. **Punto debole 2: la bolla di «Con Kalliope» finiva a 146 px dal bordo della riunione** (la larghezza di «in chat» valeva anche «dentro»: si spostava e basta). Nella home la bolla arriva al bordo. Ora «dentro» (e senza
     script) è `width: max-content; max-width: 100%` come la bolla della home; «in chat» ha la larghezza di prima. Nel volo la bolla cambia posto e larghezza insieme (WAAPI su `transform` e `width`, stessa curva): il testo va a
     capo una volta, a metà colore, nei primi ~100 ms (`foto/c1-volo-bolla-allarga-foglio.png`, fotogrammi a 30 al secondo). Cambia la composizione del primo schermo di un dettaglio: **da confermare alla direzione**.

  8. **Punto debole 1: «Nessuna promessa in più» si leggeva poco.** L'impulso (il punto della voce di Paola che torna lungo il filo tratteggiato e si ferma al computer) passava una volta in 900 ms e il verde acqua sul chiaro
     quasi non si vedeva. Ora ripete altre due volte a 700 ms di distanza (agenda della scena: si ferma con la scheda in secondo piano, non parte con movimento ridotto), il tratteggio del filo è a 3 px e il punto ha il contorno scuro
     del tratteggio (`--pausa-conta-impulso`, `--conta-filo-promessa-spessore`, `--conta-impulso-promessa-ombra`: scelte, in `token.css` e `TOKEN.md`). Tre impulsi a ~1,6 s (`foto/c1-promessa-ripetizioni-filo.png`).

  9. **Punto debole 3: l'etichetta di «Tu» su due righe con en-XA** era un difetto di `componenti.js`, non della pagina: il riquadro ha due etichette («dentro» e «fuori»), e `misuraEtichette()` misurava anche quella
     nascosta (0 righe) e con la sua misura toglieva «nome-corto» all'etichetta che si vede. Ora salta le etichette senza riquadro (3 righe). En-XA a 360 e 390 px: «Tu» resta corto, una riga (`foto/foglio-b5-enXA-telefoni.png`).

  10. **Gli stati nella configurazione delle prove** (`metodo.config.mjs`): premere un comando da dove lo lascia Playwright (il comando al centro) mandava la parte alta della scena fuori dallo schermo a 761-999 px (FUORI VISTA, 77 px)
     senza che nessuno l'avesse spostata, e `inVista: '.fuori'` dava 27 COPERTO per il tuo riquadro che sta nel posto vuoto della fila (per scelta). Ora lo stato porta la scena in mezzo allo schermo e poi preme (come una persona),
     `inVista` nomina la bolla, il riquadro e il comando; nuovo stato `perche-scrittura-finita`; `perche-promessa` guarda anche la scena.

  11. **A 1181-1310 px di larghezza e 700-800 px d'altezza i due comandi uscivano dallo schermo nello stato «in chat»** (1280×720: 6 px sotto il bordo; 1181×700: 74 px; `foto/difetto-in-chat-1280x720.png`). Causa: la riunione è larga 410-500 px,
     la bolla «in chat» (la larghezza di meno del riquadro piccolo) ha 250-350 px e va a capo su cinque-sette righe invece di tre: la fila è più alta di 94-160 px di quella che il bilancio dell'altezza (`--chiamata-fuori-altezza-bassa`, 384 px
     sopra e sotto la riunione) prevede. «Con Kalliope» (bolla larga come la riunione) stava già nello schermo. Trovato dallo stato `perche-in-chat` dell'esame a 1280×720 e poi mappato sul piano larghezza × altezza
     (`prove/griglia-comandi.mjs`: `esiti/f2-griglia-comandi-chat.txt`, prima; `g1-griglia-comandi-chat.txt`, dopo). Correzione, la stessa regola della resa («la riunione si abbassa perché i comandi stiano nel primo schermo»): fra 1181 e 1310 px e sotto
     820 px d'altezza la riunione è 100 px più bassa (`--chiamata-fuori-altezza-stretta`, scelta). Dopo: nessuna cella fuori fra 1000 e 1920 px per altezze da 600 a 900 px. Restano, a 500 px d'altezza (finestre più basse di ogni dispositivo
     dell'elenco), comandi 10-66 px sotto il bordo fra 1000 e 1280 px, solo «in chat».

  12. **Dove il pulsante «Copia l'indirizzo» è in fondo allo schermo la risposta stava sotto il bordo** (390×699-760: tutto sotto o 30 px sotto; 1440×799-802 e 844×799-802: tutto sotto): chi premeva non vedeva «Copiato…». Ora la risposta,
     se non sta intera nello schermo, si porta in vista di quanto basta (`scrollIntoView({block: 'nearest'})`, istantaneo con movimento ridotto): progettuale, da confermare.

  13. **«ResizeObserver loop completed with undelivered notifications»** (console, WebKit, ogni tanto): comparso in 2 dei 4 giri di `rapidi` su B5 e in nessuno dei 2 su B0; **non riprodotto** da 140 giri mirati
     (`prove/ro-prova.mjs`, `ro-arrivo.mjs`: 40 passaggi fra i due stati a quattro ritmi, 25 giri di caricamento + cinque pressioni senza pause, 10 giri fino a fine voce; B0, B5 e la correzione, tutti 0). La causa probabile è l'osservatore di
     `componenti.js` che cambia le classi («nome-corto») dentro la sua stessa consegna e quindi la misura di ciò che osserva: ora rimisura al fotogramma dopo (un solo `requestAnimationFrame`, coalescente). Preventiva, non provata a rossa: da riguardare nei giri finali.

  14. **Non è un difetto della resa e non lo correggo: «fair-code» va a capo a metà** («fair-» / «code») a 407-412 px in ogni pagina (home compresa): è il testo del piede (`piede.testo`), condiviso da tutte le pagine e tradotto in 30 lingue.
     Lo si sistema con un trattino non separabile nel testo italiano (e quindi in ogni `.po`), da decidere a chi coordina.

  15. **Cambiando punto di «Che cosa conta» prima che l'impulso arrivi, chi ascolta si girava lo stesso, dopo.** Il passo che gira i tre riquadri a 765 ms dall'impulso («alla pari», «la tua voce», «resta tuo») non era fra quelli che
     cambiare punto annulla: premuto «nessuna promessa» a 100-600 ms dopo un altro punto, la scena era «nessuna promessa» (nessuno dovrebbe girarsi verso di te) e i tre riquadri restavano girati (`guarda` 3 su 3 a ogni lettura,
     `esiti/robustezza-H1-chromium-1440x900-presto-prima.txt`, 3 NO su 3). Ora il passo sta in `passiConta` e `inScena` lo annulla; stesso scenario sul sito corretto: 15 ok, 0 NO (`…-H2-…-presto-dopo.txt`). Trovata scrivendo il giro
     sullo stesso difetto dell'onda (la 2 di questa lista): un passo con ritardo non annullato dal cambio di stato.

  16. **Nella scena di «Che cosa conta» al telefono la pillola «La tua voce» sporgeva dalla finestra e veniva tagliata** (fino a 81 px a 320 px, 41 a 360, 11 a 390; anche «Giulia» a 320-326 px: 34-40 px). Trovata guardando la foto di Chrome MCP a 390
     (`foto/m-telefono-promessa-390.png`), non dall'esame (la finestra ha `overflow: hidden` e la pillola resta nel suo contenitore: nessuna etichetta la riguarda). Causa: la finestra della scena al telefono è larga 170-240 px e la barra
     (logo, nome, pillola) ne vuole 250-290. Ora `adattaBarra()` (perche.js) misura la barra a ogni cambio di punto, di larghezza e a caratteri arrivati, e lascia andare nell'ordine il nome, la freccia e il logo finché la pillola ci sta
     (classi `senza-nome`, `senza-freccia`, `senza-marchio`, perche.css): funziona in ogni lingua. Prova nuova `voce-tua` (rossa su H3: 4 NO a 320, 326, 3 NO a 360, 390; verde su H4 a 320-760 px, 10 misure, tre stati con «La tua voce» e «pari»).
     Foto: `foto/c-voce-tua-barra-H4.png`.

## Decisioni da confermare, senza fonte (progettuali)
1. La bolla di «Con Kalliope» larga quanto la riunione (come nella home) e che si allarga nel volo, con il testo che va a capo una volta (correzione 7). Cambia di un dettaglio la composizione scelta dalla resa.
2. L'impulso di «Nessuna promessa» ripetuto altre due volte a 700 ms (`--pausa-conta-impulso`), il tratteggio a 3 px e il punto con il contorno scuro (correzione 8).
3. La risposta di «Copia l'indirizzo» che si porta in vista se sta sotto il bordo (correzione 12): è l'unica cosa che fa scorrere la pagina da sola.
4. La barra della finestra disegnata che lascia andare nome, freccia e logo (correzione 16) e la riunione più bassa di 100 px fra 1181 e 1310 px sotto 820 px d'altezza (correzione 11).
5. I limiti dichiarati in `metodo.config.mjs` (con le foto): telefono girato 844×390 e schermo quadrato 326×326 (la scena e il comando non stanno insieme), e **la scena di «Che cosa conta» sotto i quattro punti fra 761 e 1180 px** (`pagina.css`: «sotto i 1181 px l'oggetto va sotto il testo»): premuto un punto,
   la scena esce dallo schermo dove l'altezza è sotto circa 850 px (1024×768, 1180×820, 951×669, 861×609, 844×390; `foto/difetto-promessa-*.png`). L'alternativa è la scena appiccicata in fondo anche a quelle larghezze, come al telefono: ridisegna la scena a quelle misure, non l'ho fatta.

## Che cosa resta, e perché
- **Il piede, «fair-code» a capo a metà** a 407-412 px in ogni pagina (correzione 14): un trattino non separabile nel testo italiano di `piede.testo` cambia il messaggio in 30 lingue; lo decide chi coordina.
- **Le traduzioni delle 54 voci nuove** (`pk.*`, `menu.perche`, `chiusura.perche`): le farà Codex; finché mancano `site.py` non pubblica le altre lingue e `test_translations` fallisce. Non ho aggiunto nessuna chiave.
- **La barra della home** resta «raccolta» (Menu) fra 960 e 1008 px e «stretta» fra 1009 e circa 1119: le forme previste da `componenti.js`, nessuna sovrapposizione (scelta di chi coordina).
- **La bolla «in chat» a 1181 px** va a capo su sette righe (stretta accanto al riquadro piccolo): sta nello schermo dopo la correzione 11, ma è una colonna alta e stretta; una scelta d'aspetto della direzione.
- **I punti non in scena** di «Che cosa conta» sono a 2,93-3,2:1 di contrasto (55 % di opacità, voluto): si leggono nelle foto; il progetto non dichiara un minimo.
- **A 500 px d'altezza** (nessun dispositivo dell'elenco) i comandi «in chat» restano 10-66 px sotto il bordo fra 1000 e 1280 px.
- **Zoom 125-200 %** a 360 px (finestra efficace di 288-180 px): STRETTO su «Con Kalliope» e sui titoli; sotto la più piccola delle misure dei dispositivi (326 px).
- **«ResizeObserver loop»** in WebKit (correzione 13): corretto in via preventiva, non provato a rosso.
- **Prestazioni sui dispositivi lenti** (canvas delle onde, volo con la larghezza della bolla): dopo l'approvazione dell'aspetto. **`<meta name="text-scale">`**: non messa, come nelle altre pagine.

## Che cosa non ho verificato
- **Lettori di schermo veri.** Ho guardato l'albero di accessibilità (nomi, regioni, `aria-pressed`, `aria-live`, ciò che è solo disegno nascosto: `esiti/albero-*`, scenario `lettori`) e l'annuncio dei due modi, non un lettore.
- **Una scheda davvero in secondo piano.** Chrome MCP apre ogni pagina in una finestra sua: `document.hidden` non diventa vero. L'ho simulata con `visibilitychange` e `document.hidden` nei tre motori (orologio della scena fermo, ripresa da dove era, nessuna animazione in pausa).
- **Il tocco vero.** `tocco` usa `tap` in Chromium e WebKit (contesto con tocco) e un clic in Firefox; Chrome MCP manda il tocco emulato come mouse. Nessun telefono vero; le misure dei dispositivi sono simulazioni.
- **Una frase araba vera** nella finestra che scrive (da destra a sinistra) e le lingue reali (le 9 traduzioni di prova di `2-lingue-aspetto` non hanno le chiavi nuove): ar-XB e en-XA sì.
- **Il suono**: la pagina non ne ha; le parole si accendono sui tempi veri.
- Sul sito finale `H4` ho rifatto tutto; dopo `H4` sono cambiati soltanto il catalogo (`catalogo-documenti.js`: le immagini copiate con l'indirizzo giusto; `catalogo-perche.js`: il punto premuto dopo lo scorrimento e due frasi), due commenti di `componenti.js`, `metodo.config.mjs` (i due limiti di WebKit) e `SISTEMA.md`: il catalogo, i controlli e `confronta-scelta` sono rifatti su `H7`, gli esami di WebKit sul sito `H4` con la configurazione finale.

## Impronte (sha256, primi 12 caratteri; `costruzione/impronte.log`)
Partenza (resa): `perche/index.html` 5969b6364d0c, `perche.js` f5064c3e93be, `fuori-dentro.css` 9943e581f9aa, `perche.css` 01f781195af9, `token.css` 0bbda25688ca, `metodo.config.mjs` 6aa049a3ff52.
Finale (`H7`): `perche/index.html` 31d6e8fe6f0f, `perche.js` d8de50e755fe, `componenti.js` e3ef69dc3d60 (H4: 4e26ee732485, solo commenti di differenza), `fuori-dentro.css` 650bc6e95dda, `perche.css` 68fddb039431, `corsie.css` 3609423b01c7,
`finestra-righe.css` ad2adeda78d6, `token.css` a926998c2b46, `catalogo-perche.js` a96979022894, `metodo.config.mjs` cb7b05b5e99f, `it.po` 415b0c7b57f6, `site.pot` d62629caedc0.

## File toccati dalla costruzione
`website/perche/index.html` (titoli dei punti `disabled`), `website/perche/perche.js`, `website/componenti.js` (etichette nascoste, osservatore al fotogramma dopo), `design-system/componenti/perche.css`, `fuori-dentro.css`, `design-system/token.css` e `TOKEN.md` (token nuovi: `--pausa-conta-impulso`,
`--conta-filo-promessa-spessore`, `--conta-impulso-promessa-ombra`, `--chiamata-fuori-altezza-stretta`), `design-system/SISTEMA.md`, `design-system/metodo.config.mjs` (stati, limiti, soglia 1310 px), `design-system/catalogo/catalogo-perche.js` e `catalogo-documenti.js`. Il testo della pagina, le altre pagine, i `.po`, `crates/`, `packaging/`, `design-system/marchio/`: non toccati.

---

# Correzioni del giudizio (8/12)

Incarico: «correggi i difetti» del giudice (`giudizio/giudizio.md`, punti 2, 3 e 4). Nessun commit, nessun push, nessuna finestra sullo schermo del proprietario, mai `pkill`, niente testi toccati (`data-t`, `.po`: il testo di `pk.perche.chi` l'ha cambiato altri alle 19:54).
Prove, foto, video ed esiti in `correzioni-8-12/` (`prove/` gli strumenti, `esiti/`, `foto/`, `video/`, `misure/`, `ricostruzione-P0/`, `impronte.log`). **Stato: consegnata, vedi «Che cosa resta» e «Che cosa non ho verificato».**

## Da dove sono partito
All'arrivo l'albero conteneva già, scritte soltanto in `SISTEMA.md` e nei commenti, le correzioni di un giro «3d-c» interrotto l'1/12 alle 22:57 (corsie K1-K3 in `costruzione/esiti/`): la fila sopra la riunione con l'altezza misurata dei due stati (`pareggiaFila`, `--fuori-altezza-reale`),
la scena di «Che cosa conta» appiccicata fino a 1180 px, la frase della finestra che torna all'inizio con la fine che sfuma. Nessun progresso le diceva né le misurava. Le ho prese come punto di partenza, non come risultato: le ho misurate da capo contro la copia giudicata, ne ho cercato i buchi e ne ho chiusi alcuni (la misura della fila alla larghezza, l'osservatore dei punti, la sfumatura senza script, due limiti dichiarati, il comando del catalogo).
**La copia giudicata (H7) non c'è più**, quindi «prima» è una ricostruzione (`ricostruzione-P0/`: i cinque file di arrivo con le sole correzioni del giro 3d-c tolte): **riproduce le misure del giudice al pixel** (con la barra di scorrimento da 15 px: 1181×720 salto 136 px e 8 px sotto il bordo, 1250×800 68, 1366×768 34, 1440×900 0), in Chromium, Firefox e WebKit.
Ambiente: Playwright 1.64.1 (`/workspace/RSNNC/reasonance/node_modules/.pnpm/playwright-core@1.64.1/…`: con la 1.65.2 il WebKit 2388 non parte, manca `libicudata.so.74`), skill swissknife 0.55.0, `prove/env.sh`. I siti provati stanno in `/tmp/claude-1000/s/850526880662/scratchpad/lav/` (`sito-P0` prima, `sito-F7` finale (F6 prima dell'ultimo ritocco), `…x` con le pseudo-lingue, `…r` con la pagina da destra a sinistra e la frase italiana). La macchina era carica (load 17-25 su 12 core, per altri lavori).

## Le tre correzioni: causa, scelta, misure prima e dopo

**1. Comandi che saltano (giudizio punto 2).** *Causa:* la fila `.fuori` sopra la riunione aveva un'altezza per ogni stato: «con Kalliope» la bolla è larga come la riunione (tre righe), «in chat» sta accanto al riquadro piccolo in 240-350 px e va a capo su sette-otto righe. Riunione e comandi stanno sotto la fila, quindi a ogni pressione si spostavano di 34-136 px
(e a 1181×720 «in chat» uscivano di 8 px); la correzione 11 (riunione 100 px più bassa) era solo un tampone per un'altezza.
*Scelta, dopo due strade provate:* **altezza riservata uguale nei due stati, misurata** (`pareggiaFila`): lo script cambia la classe, legge l'altezza della fila nei due stati senza disegnare, la più alta vale per tutti e due (`--fuori-altezza-reale`) e l'altezza della riunione la sottrae dallo schermo (`--chiamata-fuori-resto`, minimo `--chiamata-fuori-minima` 160 px). La correzione 11 e il suo token sono spariti.
Strada B1 provata e scartata (`albero-B1`): riquadro piccolo da 132 a 96 px fra 1000 e 1400 px, così la bolla «in chat» è più larga. Da sola non toglie il salto (34 px a 1366×768, 18 a 1000×600, 24 a 1024×768, `esiti/misure-prova-B1-comandi-chromium.txt`) e in una lingua con testi più lunghi (en-XA) peggiora (102 px di salto, 42 px fuori a 1181×720, `…-B1-comandi-enXA-…`): vale per le misure e la lingua per cui è tarata. La strada A tiene in ogni larghezza, altezza e lingua perché misura la fila vera. Cambierebbe inoltre la composizione scelta (il riquadro piccolo) senza risolvere la causa.
*Un buco che ho chiuso:* la misura girava all'evento di ridimensionamento della finestra, ma il palco cambia larghezza anche senza (compare la barra di scorrimento dopo la misura): a 1181×720 la fila misurata a 1181 px valeva meno di quella a 1166 px e i comandi saltavano ancora di 34 px (`misure.mjs comandi --barra-tardi`: rossa sulla copia di prima del ritocco, verde dopo). Ora `pareggiaFila` gira anche quando cambia la larghezza della fila (`ResizeObserver`).
*Misure* (`prove/misure.mjs comandi`, tempo vero, quattro pressioni, con la barra da 15 px; salto massimo della cima dei comandi, e se il pulsante premuto resta sotto il puntatore; i comandi interi nello schermo da 1000×600 in su):

| misura | prima (P0, tre motori uguali) | dopo (F6, tre motori uguali) |
|---|---|---|
| 1440×900 | 0 | 0 |
| 1366×768 | 34 px, pulsante scappa | 0 |
| 1250×800 | 68 px, pulsante scappa | 0 |
| 1181×720 | 136 px; «in chat» 8 px sotto il bordo | 0; 68 px di margine in fondo |
| 1024×768 | 52 px | 0 |
| 1000×600 | 46 px | 0; 92 px di margine |
| 390×844 | 14 px | 0 |
| 375×667 | 0 (i comandi sotto il bordo per scelta: la scena scorre) | 0 |

`esiti/misure-prima-P0-comandi-{chromium,firefox,webkit}.txt` (12 NO ciascuno), `esiti/misure-dopo-F6-comandi-*.txt` (30 ok, 0 NO ciascuno). Griglia larghezza × altezza (1000-1920 × 600-1080, 96 celle, con e senza barra, tre motori): `esiti/griglia-F1-*.txt` (fatta su F1: HTML, CSS e token sono gli stessi byte di F7) contro `esiti/griglia-P0-chromium*.txt`. Con en-XA (testi +40%) i comandi restano fermi a ogni misura; a 1181×720 stanno 34 px sotto il bordo (limite, sotto).

**2. Scena di «Che cosa conta» invisibile fra 761 e 1180 px (punto 3).** *Causa:* sotto 1181 px «l'oggetto va sotto il testo» (`pagina.css`) e la scena stava in fondo alla colonna; premuto un punto, la scena era 38-609 px sotto il bordo. *Scelta:* come al telefono, la scena appiccicata in fondo anche a quelle larghezze (`perche.css`, `max-width: 1180px`, larga come la sua finestra a 761-1180 px), i punti che scorrono sopra, i titoli con lo `scroll-margin` pari alla scena (`--conta-scena-alto`), il punto premuto a metà sotto la scena portato sopra con lo scorrimento minimo. I limiti della scena sotto i punti sono usciti da `metodo.config.mjs`.
*Un buco che ho chiuso:* durante lo scorrimento che porta il punto sopra la scena l'osservatore dei punti era tenuto fermo per un secondo fisso; con l'osservatore che arriva più tardi (macchina lenta) un altro punto che passava dalla fascia di lettura prendeva il posto di quello premuto: «voce» diventava «pari», «tuo» «voce». Rosso e ripetibile con l'osservatore ritardato di 1,5 s (`prove/sonda-conta2.mjs`): 8 casi su 9 sbagliati sull'albero di arrivo.
Prima l'ho chiuso guardando l'istante dell'ingresso (`entry.time`) e la fine dello scorrimento (`scrollend`), ma il catalogo in WebKit (il riquadro vivo «che cosa conta» al telefono, premuto dal catalogo) sbagliava ancora una volta su due: lo scroll di uno scorrimento di prima arrivava all'osservatore 486 ms dopo il clic (il riquadro fuori dallo schermo disegna in ritardo), con un istante *dopo* il clic, e nessun orologio lo distingue.
**Regola finale, per posizione:** un ingresso nella fascia di lettura conta solo se la pagina si è mossa (≥ 1 px) da dove stava al clic, o da dove l'ha lasciata lo scorrimento che facciamo noi per portare il punto sopra la scena (finito con `scrollend`, che chiude dopo 120 ms senza altri scroll e solo se la pagina si è mossa dal clic, o con 260 ms senza scroll dove l'evento non c'è; rete di sicurezza 0,7 s); durante il nostro scorrimento nessun ingresso conta; chi scorre con la rotella, il tocco o la tastiera riprende subito il comando. Non importa quando l'ingresso arriva.
*Il passo falso della prima versione di questa regola* (F6): lo scenario `conta-basso` a 1024×768 in Chromium diventò rosso (3 NO su 3, e 1 a 951×669): un `scrollend` di troppo, quello dello scorrimento che Playwright fa prima del clic, arrivava 9 ms dopo il clic, dopo uno scroll della stessa posizione, e chiudeva il nostro scorrimento prima che cominciasse; il registro (`prove/sonda-basso.mjs`) lo mostra. Ora uno scroll è «nostro» solo se la pagina si è mossa da dove stava al clic, e `scrollend` chiude dopo 120 ms senza altri scroll (F7). Lo scenario è verde sul sito finale, e la prova rimane in `robustezza.mjs conta-basso`.
Dopo (F7): sonda con l'osservatore ritardato di 1,5 s e di 0 s, 4 misure × 3 punti × 2 ritardi × 3 motori, 72 casi tutti giusti (`esiti/sonda-conta2-F7.txt`); catalogo in tre motori, due giri ciascuno, 17 ok su 17 (in WebKit il riquadro del telefono sbagliava da 2 a 3 volte su 5 con le regole intermedie); le prove di robustezza `conta`, `conta-basso`, `conta-presto`, `conta-scorri` (otto pixel non cambiano la scena, quattrocento la cambiano) e `voce-tua`: vedi sotto.
*Misure* (`prove/misure.mjs conta`: sezione in cima, titolo portato in vista come lo porta una persona, clic; la scena intera nello schermo sotto la barra, il punto premuto intero sopra la scena): prima 24 NO su 99 in Chromium (scena 38 px sotto il bordo a 820×1180, 318 a 761×900, 382-609 px sotto a 1180×820, 1024×768, 951×669, 861×609); dopo 99 ok, 0 NO in Chromium e 45/45 in Firefox e WebKit (1440×900, 1180×820, 1024×768, 861×609, 390×844). `esiti/misure-prima-P0-conta-chromium.txt`, `misure-dopo-F1-conta-*.txt`, `sonda-conta2-osservatore-ritardato-*.txt`.

**3. Frase tagliata a riposo in «A chi serve» (punto 4).** *Causa:* durante la scrittura il campo di una riga segue il cursore (la fine), e a scrittura finita restava lì: si vedeva «i! Scrivo invece di parlare…» (1440) o «arlare, ma vi…» (390), cioè un frammento che sembra un errore di impaginazione.
*Scelta:* finita la frase «Di'» si accende, il campo **resta sulla sua fine per `--pausa-scrittura-fine` (900 ms, token nuovo)** così si rilegge «…benissimo.», poi **torna all'inizio con lo scorrimento morbido e la fine sfuma sul bordo** (maschera sul campo, come la fila delle frasi pronte, che sfuma nel 30% e non più nel 15%; la maschera sta solo quando non si scrive). La frase è italiana: la fine sta a destra anche da destra a sinistra (la riga parte dal suo estremo sinistro; il campo ha `lang="it" dir="ltr"` sulla frase).
Da destra a sinistra senza script nessuno sposta il campo (l'origine dello scorrimento è a destra): vede la fine della frase e la sfumatura la coprirebbe, quindi lì la maschera non c'è (`:root:dir(rtl):not(.js)`); è il ripiego, e mostra la fine, non l'inizio (limite, sotto).
*Misure* (`prove/misure.mjs riposo`: da quale lettera comincia ciò che si vede a scrittura finita; la riga più lunga del campo sfuma): prima 14 NO su 21 per motore (comincia dalla lettera 19-47: 1440 «␣Scrivo invece», 390 «rlare, ma vi s», 320 «a vi seguo ben»), dopo 21/21 in Chromium, Firefox e WebKit (1440×900, 1366×768, 1024×768, 820×1180, 390×844, 375×667, 320×568); da destra a sinistra (pagina `dir=rtl` con la frase italiana, come l'arabo e l'urdu veri) 9/9 per motore; prima sbagliava solo la sfumatura.
**ar-XB non va letta con questa misura:** la pseudo-lingua rovescia il testo e lo chiude in un controllo bidirezionale, quindi la frase di ar-XB è una stringa rovesciata (non l'italiano che resta tale in tutte le `.po`): la prima lettera «in ordine logico» sta a destra. Per ar-XB valgono il cursore dentro il campo e il layout (scenario `scrittura --percorso=ar-XB`).
*La fascia vuota sotto il campo* (46 px sotto il campo contro 16 sopra, a ogni larghezza): è la riga delle parole proposte, che a riposo è vuota. **L'ho lasciata:** deve tenere il suo posto perché la finestra non cambi altezza mentre le proposte compaiono (se la riga sparisse, la finestra cambierebbe altezza e l'oggetto, centrato nella colonna, si sposterebbe a metà della scrittura); riempirla a riposo vorrebbe nuove parole (testi: non toccati). È una scelta d'aspetto: da decidere al proprietario (sotto).

## Altro che ho toccato
- `--chiamata-fuori-altezza-bassa` (token rimasto senza uso, con la riga di `TOKEN.md`): tolto; il ruolo di `--chiamata-fuori-resto-basso` dice da dove viene il 384.
- `metodo.config.mjs`: lo stato `perche-scrittura-finita` aspetta che il campo sia tornato all'inizio (non solo «Di'» acceso).
- Catalogo (`catalogo-perche.js`): le schede dicono i tre comportamenti; due prove nuove (la finestra a riposo e mentre si scrive) e due riquadri vivi nuovi (1181×720 con i comandi che premono quelli veri, 1024×768 con la scena); `prove/catalogo.mjs` ne controlla il comportamento (9 riquadri vivi).
- `SISTEMA.md`: la riga delle correzioni del giudizio.

## Prove sul sito finale (F6 e F7) e controprove

F6 è il sito su cui girarono le misure, gli esami e la robustezza intera; F7 differisce da F6 soltanto in `perche.js` (lo scroll «nostro» dell'osservatore dei punti, vedi sopra), perciò ciò che tocca l'osservatore è rifatto su F7 e il resto vale per F7 perché le righe di HTML, CSS e token sono le stesse.

| Prova (in `correzioni-8-12/esiti/`) | Motori e misure | Esito su F6 | Sulla copia giudicata (P0) |
|---|---|---|---|
| `misure.mjs comandi` (quattro pressioni con la barra da 15 px, pulsante sotto il puntatore, comandi interi) | tre motori × 1440×900, 1366×768, 1250×800, 1181×720, 1000×600, 1024×768, 390×844, 375×667 | 30 ok, 0 NO per motore (F6) | 12 NO per motore |
| `misure.mjs comandi --barra-tardi` (la barra di scorrimento compare dopo la misura) | Chromium × 1181×720, 1250×800, 1366×768, 1000×600, 1024×768 | 20 ok, 0 NO | (sull'albero prima del ritocco: NO a 1181×720, 34 px) |
| `misure.mjs comandi` con en-XA (testi +40%) | Chromium × 1366×768, 1250×800, 1181×720, 1000×600, 1024×768 | 19 ok, 1 NO: i comandi fermi, ma a 1181×720 stanno 34 px sotto il bordo | — |
| `griglia-salto.mjs` (1000-1920 × 600-1080 px, 96 celle, con e senza barra) | tre motori | salto 0 px, 0 celle fuori, ovunque | Chromium: 136 px e 4 celle fuori con la barra, 102 px senza |
| `misure.mjs conta` (punto premuto, scena intera nello schermo, punto sopra la scena) | Chromium 11 misure da 375×667 a 1440×900; Firefox e WebKit 5 misure | 99 ok / 45 ok / 45 ok, 0 NO (F7) | 24 NO su 99 (Chromium) |
| `sonda-conta2.mjs` (titolo mezzo coperto premuto; osservatore consegnato subito e con 1,5 s di ritardo) | tre motori × 1024×768, 951×669, 861×609, 390×844 | 72 ok, 0 NO (F7) | 8 NO su 9 (albero di arrivo, 1,5 s) |
| `misure.mjs riposo` (da quale lettera comincia il campo a scrittura finita; la riga lunga sfuma) | tre motori × 1440, 1366, 1024, 820×1180, 390, 375, 320 | 21 ok per motore | 14 NO su 21 per motore |
| `misure.mjs riposo` da destra a sinistra (pagina `dir=rtl`, frase italiana) | tre motori × 1440, 1024, 390 | 9 ok per motore | 3 NO per motore (nessuna sfumatura) |
| `robustezza.mjs`, scenario `scrittura` con il controllo della pausa e del riposo | Chromium 1440×900 | 4 ok | 2 NO su 4 |
| `robustezza.mjs`, tutti gli scenari (primo, rapidi, volo, onde, secondo-piano, rivedi, copia, ridotto, senza-js, senza-stili, tastiera, tastiera-veloce, scorrimento, ritorno, ricarica, conta…) | Chromium 1440×900 e 390×844 | 227 ok e 229 ok, 0 NO (F6 e F7) | — |
| `robustezza.mjs`, scenari scelti (vedi `finale-robustezza.sh`) | WebKit e Firefox × 1440×900 e 390×844; `comandi-fermi` a 1181×720 e 1366×768; `conta`, `conta-basso`, `conta-presto`, `voce-tua` a 1024×768 in tre motori, a 951×669 e 861×609 | F6: WebKit e Firefox 129 ok (1440×900) e 132 ok (390×844), 0 NO; `comandi-fermi` 3 ok per motore a 1181×720 e 1366×768; `conta*` e `voce-tua` a 1024×768 in WebKit e Firefox 23 ok (in Chromium 3 NO con la prima regola dell'osservatore: corretti in F7). F7: i dieci scenari `conta`…`ridotto` in Chromium (1024×768, 951×669, 861×609, 1181×720, 390×844), WebKit e Firefox (1024×768, 390×844): 0 NO a 390 e 1181 px; **1 NO a 861-1024 px, identico sulla copia giudicata** (`ancore`: «la finestra comincia a scrivere» presume la finestra in vista dopo l'ancora, e nelle colonne singole non lo è) | — |
| Esame d'impaginazione (soglie, 33 larghezze × 7 stati; altezze 500-820 px a sette larghezze; 26 misure di dispositivi e finestre basse) e `dispositivi-qa.mjs` (15 dispositivi × 8 stati, 118 casi) | Chromium | F6: esame d'impaginazione delle 26 misure × 7 stati e della scrittura finita, dispositivi 118 casi: solo «fair-code» (testo condiviso del piede) a 407-412 px e al Galaxy Z Fold chiuso, 8 limiti dichiarati usati, nessun «limite non usato»; F1 (stessi HTML, CSS e token): soglie (33 larghezze) e altezze (14 × 7), puliti salvo «fair-code» | — |
| Catalogo vivo, sezione «Perché Kalliope» (4 schede, 33 prove, 9 riquadri vivi, i comandi che premono quelli veri, i due nuovi controlli) | tre motori | 17 ok per motore, 0 NO (F7, due giri per motore; in WebKit con le regole intermedie il riquadro del telefono sbagliava da 2 a 3 volte su 5) | — |
| `controlla-sorgenti.mjs`, `css_logico.py`, `translations.py extract --check` e `check it`, `marchio.py --check`, `site.py` | file finali | verdi: 45 fogli, 46 fogli senza sinistra/destra, 807 messaggi, `it` 807/807, marchio, sito costruito | — |

Controprove: ogni misura nuova fallisce sulla copia giudicata (P0, `ricostruzione-P0/`) o sull'albero prima del ritocco (colonna a destra) e passa su F6. Le due prove della sezione 2 (osservatore in ritardo) e della barra arrivata dopo fallivano anche sui siti di mezzo (D0, D4): `esiti/sonda-conta2-osservatore-ritardato-D0-D2.txt`, `misure-barra-tardi-D4-chromium.txt`.

**Foto e video** (`correzioni-8-12/`): `foto/prima-P0/` e `foto/foto-F6/` (primo schermo «in chat» e «con Kalliope» a 1181×720, 1250×800, 1366×768, 1440×900, 1000×600, 390×844; la scena a 1180×820, 1024×768, 951×669, 861×609; la finestra a riposo a 1440 e 390), `foto/pseudo-F6/` (ar-XB specchiato a 1440, 1181, 390; en-XA a 1181×720 e 1366×768), `foto/senzajs-D4-ltr-1440.png` e `senzajs-D4r-rtl-1440.png` (la finestra senza script, i due versi), `foto/fotogrammi/` (tre fotogrammi del video della scena). Video, prima e dopo, con il puntatore disegnato:
`video/prima-comandi-1181x720.mp4` e `video/finale-F6-comandi-1181x720.mp4` (i quattro comandi premuti), `video/prima-conta-1024x768.mp4` e `video/finale-F6-conta-1024x768.mp4` (i punti di «Che cosa conta», anche a metà sotto la scena), `video/prima-scrittura-1440x900.mp4` e `video/finale-F6-scrittura-1440x900.mp4` (la fine della scrittura: pausa, ritorno all'inizio). Misure di `movimento-visibile.mjs` in `misure/`: la zona dei comandi cambia del 60-62% a ogni pressione prima e del 1-3% dopo (solo il riempimento del pulsante); il ritorno all'inizio della frase dura 280 ms, dopo 840 ms dalla luce di «Di'». **I due movimenti nuovi (la pausa e il ritorno della frase, la scena appiccicata fra 761 e 1180 px) vanno visti dal proprietario sul video**: il movimento si chiude solo dopo.

## Che cosa resta
- **La bolla «in chat» a 1181 px è una colonna alta e stretta** (otto righe in 249 px): sta nello schermo e i comandi non si muovono, ma è la composizione che il giudice non ama (punto 7 dei pareri). Scelta d'aspetto del proprietario.
- **Lingue con testi più lunghi (en-XA, +40%) a 1181×720:** i comandi restano fermi, ma stanno 34 px sotto il bordo (la riunione è già al suo minimo, 160 px); raggiungibili scorrendo.
- **La fascia vuota di 46 px sotto il campo** della finestra che scrive (la riga delle proposte, vuota a riposo): lasciata, vedi sopra; da decidere al proprietario.
- **Senza JavaScript e da destra a sinistra** la finestra che scrive mostra la fine della frase (l'origine dello scorrimento è a destra, e senza script nessuno la sposta), senza sfumatura: limite del ripiego.
- **ar-XB e «a scrittura finita comincia dall'inizio»:** la pseudo-lingua rovescia il testo; per ar-XB valgono layout e cursore. Con una vera traduzione araba o urdu la frase resta italiana in tutte le `.po`.
- **Il piede, «fair-code» a capo a metà a 407-412 px** (correzione 14 della costruzione): è il testo condiviso `piede.testo`, lo decide chi coordina; l'esame lo segnala ancora (7 voci a 407 px, 8 al Galaxy Z Fold chiuso).
- **WebKit, `volo` a 1440×900:** nel primo giro finale (sito F1) il riquadro che riparte a metà volo è saltato di 63 px in un fotogramma (limite 51), una volta; nei giri su F6 no (129 ok, 0 NO). Il volo non l'ho toccato: da riguardare nel giro finale.
- **I limiti dichiarati** in `metodo.config.mjs`: tolte due voci che non servivano più (`perche-con-kalliope` 326×326 «fuori vista» del riquadro «Tu»; `perche-scrittura-finita` 326×326 «coperto» della finestra); completata una voce di WebKit (`perche-in-chat` 326×326 «coperto» del riquadro «Tu»: lì lo schermo quadrato lo classifica come coperto dalla barra, non come fuori vista).
- **Lo scenario `ancore` a 861-1024 px** dà un NO («la finestra comincia a scrivere», 0 lettere dopo 2,8 s) identico sulla copia giudicata: dopo l'ancora la finestra, nella colonna singola, sta sotto lo schermo e la scrittura comincia quando entra. È un'ipotesi dello scenario, non un difetto della pagina; da riscrivere con la finestra portata in vista.
- **Le traduzioni** delle voci nuove della pagina restano di Codex (nessun testo toccato).

## Che cosa non ho verificato
- **Chrome MCP.** L'incarico non nomina un posto: ho provato con Playwright senza finestra (mouse, tastiera, tocco emulato) e non con Chrome MCP; i gesti sono quelli di una persona (puntatore che si muove, preme, scorre con la rotella), ma il tocco vero e i lettori di schermo veri non li ho provati.
- **Telefoni veri** (le misure dei dispositivi sono simulazioni) e **una scheda davvero in secondo piano** (scenario `secondo-piano` con gli eventi di visibilità).
- **Il suono**: la pagina non ne ha.
- **Lingue reali**: ar-XB e en-XA sì; l'arabo e l'urdu veri no (le voci nuove non sono tradotte).
- **Le prestazioni sui dispositivi lenti**: l'osservatore dei punti è provato con il processore rallentato fino a 6 volte e con la consegna in ritardo, non su un dispositivo lento vero.
- **`controlla-valori.mjs`** non l'ho rilanciato: nessun colore o carattere nuovo, un solo tempo nuovo (`--pausa-scrittura-fine`, dichiarato «scelta»); `unittest discover` di tutto il repository non l'ho rifatto (la costruzione l'aveva: 286 prove, 3 fallimenti attesi).
- **Il catalogo in iframe** dipende dal comportamento dell'osservatore in un riquadro (la finestra di un riquadro è quella di tutta la pagina del catalogo): la regola «per posizione» lo regge in tre motori, ma è il punto più delicato.

## Impronte (sha256, primi 12 caratteri; `correzioni-8-12/impronte.log`)
Arrivo (8/12, già con il giro 3d-c): `perche/index.html` 80a09715bc5d, `perche.js` fe9dec0a8a21, `perche.css` ed81825d0178, `token.css` ddb28dabdbb8, `metodo.config.mjs` de01a6d6fb22, `catalogo-perche.js` 832b7732fc4a.
Finale (F7, 8/12 23:35; un'altra costruzione del sito dalle stesse sorgenti, controllo delle 00:10, è identica byte per byte a `sito-F7`): `perche/index.html` 2a871ac3d601 (il testo di `pk.perche.chi` cambiato da altri alle 19:54), `perche.js` 032477d0c473, `componenti.js` e3ef69dc3d60, `fuori-dentro.css` 77a05e126f4a, `corsie.css` 3609423b01c7, `finestra-righe.css` 32ca2db61ca6, `perche.css` 2658db693f17, `token.css` 3165f137f60a, `TOKEN.md` 6307a37cb172, `SISTEMA.md` 988b11e544cd, `metodo.config.mjs` 54e9552634c3, `catalogo-perche.js` d48e9d1d42ba, `it.po` 9791e8e053f8, `site.pot` 492b803264cc.
Passaggi intermedi: F1 (20:57, `perche.js` 8ddf01278dd0: regola dell'osservatore per istante), F6 (22:47, `perche.js` e7a175485680: per posizione, con lo scrollend senza controllo di movimento), F7 (`perche.js` 032477d0c473). Dall'arrivo a F7 sono cambiati soltanto `perche.js`, `perche.css` (una regola), `token.css`/`TOKEN.md` (un token nuovo, uno tolto), `SISTEMA.md`, `metodo.config.mjs`, `catalogo-perche.js`.

## File toccati in questo giro
`website/perche/perche.js` (`pareggiaFila` anche al cambio di larghezza della fila; la regola dell'osservatore dei punti; la pausa e il ritorno all'inizio della frase), `design-system/componenti/perche.css` (nessuna sfumatura senza script da destra a sinistra), `design-system/token.css` e `TOKEN.md` (`--pausa-scrittura-fine` nuovo; `--chiamata-fuori-altezza-bassa` tolto; il ruolo di `--chiamata-fuori-resto-basso`), `design-system/SISTEMA.md`, `design-system/metodo.config.mjs` (lo stato della scrittura finita; due limiti tolti, uno completato), `design-system/catalogo/catalogo-perche.js` (schede, prove, due riquadri vivi, il comando del catalogo che scorre solo il riquadro), `design/lavoro/3d-perche/progresso.md`, `design/lavoro/3d-perche/correzioni-8-12/`. Testi, `.po`, altre pagine, `componenti.js`, `fuori-dentro.css`, `finestra-righe.css`: non toccati da me (i due fogli e `componenti.js` portavano già le correzioni del giro 3d-c).

## Ultimo comando, prossimo passo
- Ultimo comando: `bash correzioni-8-12/prove/finale-F7.sh F7 F7` (misure `conta`, robustezza di `conta` e scorrimento in tre motori, sonda dell'osservatore, cataloghi) → `esiti/finale-F7-lane2.log`; poi `css_logico.py`, `controlla-sorgenti.mjs`, `translations.py extract --check` e `check it`, `marchio.py --check`, `site.py` (tutti verdi, sito identico a `sito-F7`).
- Prossimo passo, di chi coordina: far vedere al proprietario i tre video «dopo» (`video/finale-F6-*.mp4`: la pausa e il ritorno della frase, la scena appiccicata a 1024×768 e i comandi fermi a 1181×720) accanto ai «prima»; decidere la fascia vuota sotto il campo e la bolla «in chat» a 1181 px (scelte d'aspetto); le traduzioni di Codex prima di pubblicare (altrimenti il sito perde 29 lingue). Nessun commit fatto.
