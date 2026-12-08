# Incarico 3d · «Perché Kalliope»: costruzione e prove

- **Attività**: `build` (skill `design-system-generator`, `routing.json`), ruolo **design-build**.
- **Chi coordina**: la sessione principale; le domande vanno nella risposta finale.
- **Area tua**: `design/lavoro/3d-perche/` (la stessa della resa). Aggiorna `progresso.md` con una sezione «Costruzione» a ogni unità
  finita.
- **Punto di partenza**: il lavoro non salvato nel `main` di oggi: la pagina resa da `website/perche/` con i suoi componenti, token,
  catalogo e la voce di menu in tutte le pagine. Il resoconto della resa è in `design/lavoro/3d-perche/progresso.md` e `PIANO.md`
  (leggi «Da completare a chi costruisce» e «Cosa resta debole»).

## Leggi prima

1. `design/lavoro/incarichi/3d-perche-aspetto.md`: lo stesso brief della resa, con i vincoli (regolamento, non inventare, cornice,
   design system, lingue, ripieghi). Valgono tutti anche per te.
2. `design/lavoro/3d-perche/PIANO.md`, `CONTENUTI.md`, `progresso.md`.
3. La skill (versione 0.53.1, `/home/dev/.claude/plugins/cache/vibe-next/vibe-next/0.53.1/skills/design-system-generator/`):
   `references/direzione.md` §6 punto 2, `references/prove.md`, `references/catalogo.md`, `references/presidi.md`, `references/browser.md`.
4. Come è stata completata «installa»: `design/lavoro/incarichi/3c-installa-costruzione.md` e `design/lavoro/3c-installa/progresso.md`.

## Lo scopo

Completare la pagina **senza ridisegnarla**: l'aspetto e il movimento sono decisi. Il tuo lavoro:

1. **Gli stati e i casi** che la resa lascia: stati rapidi (premere «In chat» e «Con Kalliope» di fila, a metà passaggio), scheda in
   secondo piano e ritorno, «Rivedi la scrittura» premuto più volte, «Copia l'indirizzo» con e senza appunti, movimento ridotto, senza
   JavaScript, tastiera sola (ordine del fuoco, fuoco visibile), lettori di schermo (nomi, `aria-live`, ciò che è solo disegno nascosto).
2. **Tutte le larghezze** (`scripts/soglie.mjs` e `dispositivi.mjs`): ogni soglia, il pixel prima e il mezzo di ogni intervallo, il telefono
   girato, schermi bassi (1366×640, 1280×720); nessun testo coperto o tagliato (`esame-impaginazione.mjs`, `dispositivi-qa.mjs`, STRETTO),
   contrasto reso (`contrasto-qa.mjs`).
3. **Due difetti da controllare e correggere alla causa**: nella foto intera a 1440 (`foto/intera-1440x900.png`) il pannello scuro del primo
   tratto («Perché esiste Kalliope») sembra continuare dietro il secondo («A chi serve»), sul bordo destro; e i punti deboli elencati dalla
   resa (lo stato «Nessuna promessa in più» si legge poco; la bolla larga con un vuoto a destra in «Con Kalliope»; l'etichetta di «Tu» su
   due righe con en-XA). Correggere vuol dire completare ciò che la resa voleva, non cambiare idea; se una correzione chiede di
   ridisegnare, scrivilo e lascialo.
4. **Le lingue di prova** en-XA e ar-XB (`design/lavoro/2-lingue-aspetto/prova-lingue/crea_cataloghi.py`): testo più lungo del 40% e da destra
   a sinistra, foto guardate.
5. **I motori**: Chromium e WebKit sono nella cache di Playwright (`~/.cache/ms-playwright`); Firefox manca: prova a installarlo
   (`npx playwright install firefox` con la versione di Playwright che usi) e, se non riesci, dichiaralo. La resa ha usato
   `/tmp/lavoro-3d-strumenti/env.sh` (Playwright 1.63 da `/workspace/BRIANI_ORG`): `materiali-locali/` del progetto non c'è più.
6. **Il catalogo** completo per i componenti nuovi (`catalogo-perche.*`): ogni stato, variante e ripiego vivo.
7. **I controlli verdi**: `controlla-sorgenti.mjs`, `css_logico.py`, `translations.py extract --check` e `check it`, `marchio.py --check`,
   `site.py --out DIR` che costruisce. Gli unittest: i fallimenti dovuti alle traduzioni mancanti delle altre lingue (le farà Codex dopo di
   te) e a `menu.py` (il file del menu cambiato da chi coordina) sono attesi; ogni altro fallimento no.
8. **La barra della home** con la voce in più: chi coordina ha deciso di tenere le forme di ripiego già previste da `componenti.js`
   (fra 961 e 1180 px). Verifica solo che siano quelle e che niente si sovrapponga.

Prova la pagina con **Chrome MCP** (un gesto alla volta, mouse e tastiera al computer, tocco emulato al telefono) e misura con
`movimento-visibile.mjs` ogni movimento che correggi. Guarda tutte le foto: scrivi in `progresso.md` che cosa hai guardato e che cosa hai
visto, mentre procedi.

## Non toccare

Il testo della pagina (è deciso: `design/lavoro/ricerca/scopo-e-dispositivo-medico.md`), le altre pagine oltre a ciò che serve per la voce
di menu, i `.po` delle altre lingue a mano, `crates/`, `packaging/`, `design-system/marchio/`.

## Ambiente

Cartelle `/tmp/lavoro-3d-*`, porte 8890–8899, nessuna finestra sullo schermo del proprietario, niente commit né push, niente altri agenti,
niente cancellazioni fuori dalle tue cartelle, mai `pkill -f`. Un browser alla volta; controlla `free -m`.

## Consegna

Nella risposta finale e in `progresso.md`: che cosa hai completato e corretto, con le prove (percorsi di foto, video, misure, esiti dei
controlli); che cosa resta e perché; che cosa non hai verificato.
