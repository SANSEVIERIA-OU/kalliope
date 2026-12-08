# Incarico 3d · La pagina «Perché Kalliope» nella direzione 2: aspetto e movimento

- **Attività**: `path-look` (skill `design-system-generator`, `routing.json`), ruolo **design-direction**.
- **Chi coordina**: la sessione principale. Le domande vanno a chi coordina, nella risposta finale.
- **Area tua**: `design/lavoro/3d-perche/`. Tieni lì `progresso.md`, aggiornato a ogni unità finita (fatto, in corso, prossimo
  passo, ultimo comando, problemi aperti), il piano dei tratti, `CONTENUTI.md`, le foto e le sequenze.
- **Punto di partenza**: il `main` di oggi (versione 1.0 del programma pubblicata il 1/12/2026).
- **Dopo di te**: il ruolo di costruzione completa senza ridisegnare (stati, larghezze, tre motori, pseudo-lingue, catalogo);
  poi un giudice che non sei tu, e Codex come giudice e come persona distratta; poi chi coordina decide se pubblicare (il
  proprietario lo ha autorizzato il 1/12/2026 senza vedere prima la direzione: `CLAUDE.md`, voce «#38»).

## Leggi prima

1. `CLAUDE.md` (tutto), in particolare la voce **«#38, Perché Kalliope e il regolamento sui dispositivi medici»**.
2. **La ricerca e i testi decisi**: `design/lavoro/ricerca/scopo-e-dispositivo-medico.md`, per intero. La strada è la **A**: Kalliope è un
   programma di comunicazione per uso generale, raccontato con le situazioni e mai con le malattie. I testi della sezione
   «I testi proposti (strada A)» sono il contenuto della pagina: usali come sono; puoi dividerli fra i tratti, accorciare un titolo o
   aggiungere un titolo che manca, ma non aggiungere fatti, condizioni, promesse o numeri.
3. La direzione scelta dal proprietario, termine di confronto: `design/direzione-2/LEGGIMI.md`, `D2.md` (la nota sul verde del logo è
   superata), `PIANO.md`.
4. **Le pagine interne già rifatte**, che fissano la cornice e il modo: «non ancora» (`website/non-ancora/`), «stato» (`website/stato/`),
   «installa» (`website/installa/`), con `website/cornice.js` e `design-system/componenti/pagina.css`; e i loro percorsi in
   `design/lavoro/3a-non-ancora/`, `3b-stato/`, `3c-installa/` (piani, giudizi, secondi sguardi, rifiniture): ciò che i giudici hanno
   chiesto lì vale anche qui.
5. **Il sistema**: `design-system/SISTEMA.md`, `TOKEN.md`, `token.css`, `componenti/`, il catalogo `design-system/catalogo/`, il logo
   (`<svg data-marchio="barra">`).
6. **Le lingue**: `docs/translating.md` (`data-t`, `data-t-nota`), `design-system/caratteri/LEGGIMI.md`.
7. **La skill**, versione 0.53.1, in `/home/dev/.claude/plugins/cache/vibe-next/vibe-next/0.53.1/skills/design-system-generator/`:
   `SKILL.md`; `references/direzione.md` §6; `references/giudizio.md` parte D e «La pagina intera»; `references/movimento.md`;
   `references/scrittura.md`; `references/browser.md` («Il prodotto»: la pagina si prova con Chrome MCP, un gesto alla volta);
   `references/esecuzione.md`.

## Lo scopo

Una pagina nuova, **`website/perche/index.html`**, che dica perché Kalliope esiste, a chi serve e che cosa conta per chi lo fa: per chi
non può parlare o fa fatica e per le persone accanto (famiglia, colleghi), che spesso la leggono dal telefono e la inoltrano. Il
tuo lavoro è decidere e rendere l'aspetto e il movimento della pagina intera (`direzione.md` §6, punto 1).

Che cosa la pagina deve far capire in pochi secondi: in una videochiamata chi non parla resta fuori (scrive in chat, e la chat la legge
chi se ne accorge); con Kalliope ciò che scrive entra nella chiamata con una voce, alla pari, quando vuole. Poi: a chi serve e per chi
non fa (chi fa fatica anche a scrivere), e le quattro cose che contano (alla pari, la propria voce se vuole, ciò che dici resta tuo,
nessuna promessa in più). In fondo l'avvertenza della ricerca, e un'uscita verso «Installa» e «Stato e limiti».

## I vincoli

- **Il regolamento** (il vincolo più importante, `scopo-e-dispositivo-medico.md`): nessuna malattia o condizione nominata (ictus,
  afasia, SLA, laringectomia, mutismo, disartria…), nessuna parola di cura (terapia, riabilitazione, paziente, clinico, compensare una
  disabilità), nessuna immagine o didascalia che li suggerisca (niente ospedali, camici, sedie a rotelle). Le situazioni sì: una riunione
  di lavoro, una chiamata con la famiglia, la voce persa per poco dopo un intervento o un'infiammazione.
- **Non inventare**: nessuna funzione che il programma non ha. Che cosa ha oggi la 1.0: la voce di Giulia o Marco o la propria (da una
  registrazione), le frasi pronte, le parole e le frasi proposte mentre si scrive, la cronologia, la modalità riunione; solo Linux; le
  voci parlano italiano, la finestra è in 30 lingue. Nessuna persona reale, nessuna testimonianza, nessun numero d'uso.
- **Lo stesso mondo** della home e delle pagine interne: un solo colore, la riunione con Paola, Luca e Anna, la bolla, i riquadri, le
  onde, la stessa curva d'entrata; in ogni tratto qualcosa che accade perché serve a capire; fra un tratto e l'altro un cambio di scena;
  nessuna scheda uguale messa in fila (`giudizio.md`, parte D). Il rischio di questa pagina è un manifesto di paragrafi o quattro
  schede in fila per «che cosa conta»: trova il modo in cui la differenza fra la chat ignorata e la voce nella chiamata si vede
  accadere, senza decorare.
- **La cornice** di «non ancora», «stato» e «installa», riusata senza cambiare l'aspetto delle altre pagine.
- **Il menu**: aggiungi la voce «Perché Kalliope» (`menu.perche`) per prima nella barra e nel piede di **tutte** le pagine
  (`website/index.html`, `non-ancora/`, `stato/`, `installa/`, `riunione/`, `ascolta/` se esiste, `404.html`), senza toccare altro di
  quelle pagine; e un collegamento dalla home dove si capisce che porta lì (proponi il punto; la home non si ridisegna). Se la barra al
  computer non regge una voce in più, dillo e proponi.
- **Sopra il design system**: la pagina collega `token.css`, `base.css` e solo i componenti che usa; ogni valore viene da `token.css`
  (un valore nuovo entra lì con il suo ruolo); un pezzo nuovo riusabile diventa un componente in `design-system/componenti/` e il
  catalogo cresce con lui; `controlla-sorgenti.mjs` verde.
- **Pronta per le lingue**: solo proprietà logiche (`tools/css_logico.py`), `--verso` per ciò che ha un verso, testi con `data-t` e
  le note per chi traduce, testo più lungo del 40% senza rompere la composizione, da destra a sinistra.
- **Movimento ridotto e senza JavaScript**: un ripiego che mostra tutto.
- I segnaposto della versione (`{{kalliope.version}}`, `data-release`) come nelle altre pagine: mai scritti a mano.

## Non toccare

`website/stato/` oltre alla voce di menu (le due frasi da correggere lì le cambia chi coordina), `lingue.html`, `lingua.js`,
`design-system/marchio/`, `crates/`, i file `.po` delle lingue diverse da `it.po` (che si rigenera con `translations.py extract`).
Nei file condivisi (`token.css`, `TOKEN.md`, `SISTEMA.md`, `metodo.config.mjs`, `pagina.css`, `cornice.js`, il catalogo) aggiungi senza
riordinare.

## Le prove che fai tu

- Prova la pagina con **Chrome MCP** (il Chrome della skill: `scripts/chrome.mjs stato`, poi `avvia` se serve), un gesto alla volta, a
  390×844 e 1440×900; registra arrivo e scorrimento con `scripts/sequenza.mjs` e misura i movimenti con `movimento-visibile.mjs`.
- Metti la pagina accanto a home, «non ancora», «stato» e «installa» con `affianca.mjs`.
- I controlli verdi: `controlla-sorgenti.mjs` (aggiungi la pagina a `metodo.config.mjs`), `python3 -I tools/css_logico.py`,
  `python3 -I tools/translations.py extract --check` e `check`, `python3 -I -m unittest discover -s tools -p 'test_*.py'`,
  `python3 -I tools/marchio.py --check`; il sito si costruisce con `python3 -I tools/site.py --out DIR`.
- Il piano dei tratti, come `design/lavoro/3c-installa/PIANO.md`, e l'elenco di ciò che lasci al ruolo di costruzione.

## Ambiente

- `source /workspace/kalliope/materiali-locali/playwright/env.sh` (Playwright con i tre motori).
- Cartelle sotto `/tmp/lavoro-3d-*`; porte dalla **8890** alla 8899.
- Nessuna finestra sullo schermo del proprietario (browser senza `DISPLAY` né `WAYLAND_DISPLAY`); Chrome MCP usa lo schermo virtuale
  della skill.
- Niente commit, niente push, niente altri agenti, niente cancellazioni fuori dalle tue cartelle. Non usare mai `pkill -f`.
- Memoria: un browser alla volta, controlla `free -m`.

## Consegna

Nella risposta finale e in `progresso.md`: i file creati e toccati (pagina, componenti, token nuovi con il ruolo), il piano dei tratti,
`CONTENUTI.md`, i percorsi delle sequenze e dei confronti, ciò che resta al ruolo di costruzione, ciò che non hai verificato, le scelte
senza fonte dichiarate come progettuali.
