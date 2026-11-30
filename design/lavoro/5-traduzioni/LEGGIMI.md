# Traduzioni del sito e del programma (fase 5, 27/11/2026)

Decisione del proprietario del 27/11/2026: «il codice lo fai tu ma tutte le traduzioni le fai fare a codex». Il codice (catalogo
unico, `crates/i18n`, specchio da destra a sinistra, un carattere per scrittura, controlli) è di Claude; ogni traduzione è di
Codex. Le regole per chi traduce stanno in `docs/translating.md`; qui c'è come le ha fatte Codex, per rifarlo uguale.

- **Primo passaggio**, una sessione di Codex per lingua (`codex exec`, gpt-6.2-astra, sforzo alto, sette alla volta, circa
  10 minuti a lingua): `una-lingua.sh LINGUA` con `brief-codex.md`.
- **Seconda passata**, rilettura da madrelingua con le note di ogni testo breve della finestra e i fogli di foto della finestra
  in quella lingua alle tre misure (920×640, 360×320, testo al 175%) allegati: `rivedi-lingua.sh LINGUA` con
  `revisione-codex.md` davanti al primo brief. Le foto si fanno con `kalliope --demo SCENA` (scene in `docs/translating.md`).
- **Controlli di chi coordina**, oltre a `tools/translations.py check LINGUA --complete`: `controlla.py WORKTREE LINGUE…` (con un
  Python che abbia fontTools e brotli) dice che cosa è rimasto italiano per errore o tradotto per errore (le frasi che dice la
  voce italiana restano in italiano), le citazioni della finestra nel sito diverse dal programma, le etichette troppo lunghe,
  la scrittura, i segni invisibili di direzione e i glifi che mancano ai caratteri della finestra e del sito.
- **`note/`**: le note di ogni lingua scritte da Codex (forma di cortesia, variante, glossario, dubbi).

Gli script hanno i percorsi di questa macchina: sono il resoconto di com'è andata, da adattare per rifarlo.

## La voce del menu delle applicazioni (27/11/2026)

Richiesta del proprietario: «traduci anche la voce del menu applicazioni con codex». Le tre righe del file `.desktop` (genere,
descrizione, parole di ricerca) sono entrate nel catalogo unico come `programma.menu.*`, dal modello
`packaging/linux/io.github.sansevieria_ou.kalliope.desktop.in`; `tools/menu.py` scrive il file che i pacchetti installano
(`docs/translating.md`, «The entry in the applications menu»).

- **Traduzione**, tre sessioni di Codex in parallelo, una per gruppo di lingue (latine dell'ovest e del nord, latine dell'est e
  del sud, le altre scritture con l'indonesiano), 4–8 minuti: `menu-gruppo.sh` con `menu-brief-codex.md`. Le parole di ricerca
  non sono la traduzione della lista italiana ma le parole con cui si cerca in quella lingua.
- **Revisione** da madrelingua, tre sessioni nuove con il foglio delle foto del loro gruppo allegato: `menu-rivedi.sh` con
  `menu-revisione-codex.md`. Le foto (`menu-foto.sh`, `menu-fogli.sh`) mostrano la voce in un lanciatore vero, rofi, che legge il
  file come un menu: la ricerca «kalliope» con nome, genere e descrizione, e la ricerca con una parola chiave che non sta né nel
  genere né nella descrizione, quindi trovata solo dalla riga `Keywords`.
- **Controlli di chi coordina**: `menu-solo-menu.py` (Codex ha cambiato solo le tre voci), `check --complete`, `extract --check`,
  `desktop-file-validate`, e la prova di `tools/test_menu.py` che legge il file con GLib (GDesktopAppInfo, quello di GNOME) in
  ogni lingua. Le note di ogni lingua hanno in fondo la sezione `Applications menu`, con la revisione.

## Rinominare e togliere una voce propria (#30, 30/11/2026)

Quindici testi nuovi della finestra (`programma.menu.modifica*`, `programma.voci.*`, `programma.stato.voce-tolta`,
`programma.nome.esiste-gia`, `programma.voce.nome-non-cambiato`, `programma.voce.non-tolta`).

- **Traduzione**, tre sessioni di Codex per gruppo di lingue come per il menu, circa 3 minuti: `voci-brief-codex.md`.
- **Revisione** da madrelingua, tre sessioni con il foglio di foto di ogni lingua allegato (otto scene `--demo voci-*`, anche a
  360×320 e al 175%): `voci-revisione-codex.md`. La revisione ha accorciato la domanda prima di togliere la voce, che in alcune
  lingue spingeva i pulsanti oltre il bordo della finestra minima; la causa (la domanda non scorreva) è corretta nel componente
  `Conferma`. Le note di ogni lingua hanno in fondo la sezione `Personal voices (#30)`, con la revisione.
- **Controlli di chi coordina**: solo i quindici testi cambiati, nessun segno di direzione, `check --complete`, `controlla.py`.

## I testi della licenza: gratis, codice pubblico, fair-code (30/11/2026)

Decisione del proprietario del 30/11/2026: descrivere la licenza per ciò che permette e nominare il modello **fair-code**
(faircode.io), invece del solo «codice sorgente disponibile». Due testi cambiati: `piede.testo` (il piede di ogni pagina) e
`st.licenze.testo` (la pagina «stato», con il collegamento a faircode.io).

- **Traduzione**, tre sessioni di Codex per gruppo di lingue, pochi minuti: `licenza-brief-codex.md`. «fair-code» resta com'è
  in ogni scrittura; «open source» compare solo per dire che la licenza non lo è nel senso dell'OSI.
- **Controlli di chi coordina**: solo i due testi cambiati, nessun segno di direzione, «fair-code» presente in ogni lingua,
  `check --complete`, `extract --check`, foto del piede e della pagina «stato» (it, en, ar, ur, zh; 1280 e 390 px).

## Frasi pronte (#34, 30/11/2026)

Quindici testi nuovi della finestra (`programma.frasi.*`): tradotti da Codex in tre sessioni per gruppo di lingue (`frasi-brief-codex.md`,
circa 2 minuti) e riletti con il foglio di foto di ogni lingua (otto scene `--demo frasi*`, `frasi-revisione-codex.md`). Le frasi stesse
restano in italiano: le dice la voce. Controlli di chi coordina come per #30.

## Windows e macOS sospesi (sito, 30/11/2026)

Undici testi del sito (`na.*`, `st.d.dove.a`, `strada.non-esiste`) riscritti con il tono di protesta voluto dal proprietario, tradotti da
Codex (`sospeso-brief-codex.md`); controllate le pagine costruite in sei lingue.
