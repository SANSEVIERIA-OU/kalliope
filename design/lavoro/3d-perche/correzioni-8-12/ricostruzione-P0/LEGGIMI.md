# Ricostruzione della copia giudicata (P0)

Le sorgenti giudicate il 1/12/2026 (H7) non c'erano più: dopo il giudizio un giro di correzioni «3d-c» (interrotto alle 22:57) le aveva già cambiate, senza lasciare note.
P0 è la copia delle sorgenti di arrivo (8/12, 19:48) con le sole correzioni di quel giro tolte a mano (`perche.js`: `pareggiaFila`, scena appiccicata solo sotto 761 px, frase che scrive senza ritorno all'inizio;
`fuori-dentro.css`: la fila a due altezze e la riunione con la correzione 11 `--chiamata-fuori-altezza-stretta`; `perche.css`: la scena appiccicata solo al telefono, nessuna sfumatura sul campo; `finestra-righe.css`: la fila delle frasi pronte sfuma nel 15%; `token.css`: più `--chiamata-fuori-altezza-stretta`).
Per costruirla: copiare `website/` e `design-system/` in una cartella, sostituire questi cinque file (i nomi sono quelli sotto, al loro posto), poi
`python3 -I tools/site.py --out <cartella> --release-json <file> --website <cartella>/website --system <cartella>/design-system`.
**Validazione:** le misure di P0 riproducono quelle del giudice al pixel (con la barra di scorrimento da 15 px: 1181×720 salto di 136 px e 8 px sotto il bordo, 1250×800 68, 1366×768 34, 1440×900 0): `esiti/misure-prima-P0-comandi-*.txt`.
File: `perche.js` → `website/perche/`, `fuori-dentro.css`, `perche.css`, `finestra-righe.css` → `design-system/componenti/`, `token.css` → `design-system/`.
Il resto di `website/perche/index.html` di P0 è quello di arrivo (testi compresi).
