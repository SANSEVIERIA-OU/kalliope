#!/bin/bash
# Un giro di robustezza su un sito costruito: motore, misura e scenari, uno dopo l'altro, con l'esito in esiti/robustezza-<sito>-<motore>-<misura>[-<etichetta>].txt
# Uso: bash giro.sh <nome-sito> <motore:misura:scenari> [<motore:misura:scenari> …]     (scenari separati da virgole; «tutti» o la lista)
# Il sito è /tmp/lavoro-3d-costruzione/sito-<nome>; un server suo su una porta libera (PORTA=… per sceglierla). ETICHETTA distingue due corse dello stesso motore e della stessa misura. RTL=1 per le lingue da destra a sinistra (--rtl) e PERCORSO=ar/perche/.
set -uo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"
source "$AQUI/prove/env.sh"
SITO=$1; shift
mkdir -p "$ESITI"
for voce in "$@"; do
  IFS=: read -r MOTORE MISURA SCENARI <<< "$voce"
  OUT=/tmp/lavoro-3d-costruzione/rob-$SITO; mkdir -p "$OUT"
  FILE="$ESITI/robustezza-$SITO-$MOTORE-$MISURA${ETICHETTA:+-$ETICHETTA}.txt"
  EXTRA=""; [ -n "${RTL:-}" ] && EXTRA="--rtl"; [ -n "${PERCORSO:-}" ] && EXTRA="$EXTRA --percorso=$PERCORSO"
  { echo "# robustezza · $SITO · $MOTORE $MISURA · $SCENARI · $(date '+%d/%m/%Y %H:%M') · carico: $(awk '{print "load "$1" "$2" "$3}' /proc/loadavg) · memoria disponibile $(awk '/MemAvailable/{printf "%d MB", $2/1024}' /proc/meminfo)"; PORTA=${PORTA:-0} timeout 1700 node "$AQUI/prove/robustezza.mjs" /tmp/lavoro-3d-costruzione/sito-$SITO "$OUT" "$MOTORE" "$MISURA" "$SCENARI" $EXTRA 2>&1 | grep -v "Skipping host"; echo "# uscita: ${PIPESTATUS[0]}"; } > "$FILE"
  echo "$MOTORE $MISURA ($SCENARI): $(grep -c '^ok' "$FILE") ok, $(grep -c '^NO' "$FILE") NO  → $FILE"
  grep '^NO' "$FILE" | cut -c1-400
done
