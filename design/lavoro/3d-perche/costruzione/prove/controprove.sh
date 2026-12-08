#!/bin/bash
# Le prove che ciò che la costruzione ha corretto fallisce sulla copia della resa (B0) e passa sul sito finale. Uso: bash controprove.sh <sito-finale>
#   B0  = /tmp/lavoro-3d-costruzione/sito-B0 (costruito dai file della resa, prima di ogni correzione)
#   C1  = il sito con le pseudo-lingue e il solo componenti.js della resa (per l'etichetta di «Tu»)
set -uo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"
F=${1:?sito finale}
cd "$AQUI/prove"
for S in B0 "$F"; do
  ETICHETTA=controprova PORTA=8891 ./giro.sh "$S" chromium:1440x900:volo,onde,senza-js,conta-presto chromium:390x844:tastiera,voce-tua chromium:320x700:voce-tua
done
for S in C1 "$F"; do
  ETICHETTA=controprova-enXA PORTA=8891 PERCORSO=en-XA/perche/ ./giro.sh "$S" chromium:390x844:etichette chromium:360x740:etichette
done
# gli stati dell'esame (la risposta della copia sotto il bordo, i comandi «in chat» a 1280×720 e a 1181×700)
for S in B0 "$F"; do
  PAGINE=perche-indirizzo-copiato,perche-indirizzo-non-copiato RIGHE=20 bash corsa.sh "$S-controprova-esame-copia" 8891 "$S" esame-impaginazione.mjs chromium normale perche 390x699,390x759,844x799,1440x799
  PAGINE=perche-in-chat RIGHE=20 bash corsa.sh "$S-controprova-esame-in-chat" 8891 "$S" esame-impaginazione.mjs chromium normale perche 1280x720,1181x700,1220x720,1301x720
done
