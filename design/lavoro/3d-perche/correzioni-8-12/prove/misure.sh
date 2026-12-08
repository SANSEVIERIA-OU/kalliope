#!/bin/bash
# Una misura (comandi | conta | riposo) su un sito, in un motore, a più misure in parallelo (un browser per misura), con l'esito in esiti/misure-<etichetta>.txt
# Uso: bash misure.sh <modo> <sito> <porta> <motore> <L1xA1,L2xA2,…> <etichetta> [--barra] [--rtl] [--percorso it/perche/]     (PARALLELO=n, predefinito 3)
set -uo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; source "$AQUI/prove/env.sh"
MODO=$1; NSITO=$2; SITO=$LAV/sito-$2; PORTA=$3; MOTORE=$4; MIS=$5; ETI=$6; shift 6
PERC=it/perche/; EXTRA=()
while [ $# -gt 0 ]; do case "$1" in --percorso) PERC=$2; shift 2;; *) EXTRA+=("$1"); shift;; esac; done
OUT="$ESITI/misure-$ETI.txt"
cat > "$LAV/par-$ETI.sh" <<EOS
cd "$AQUI/prove"
echo "$MIS" | tr ',' '\n' | xargs -P ${PARALLELO:-3} -I{} bash -c 'node misure.mjs $MODO "\${ANTEPRIMA}$PERC" $MOTORE {} ${EXTRA[*]:-} 2>&1 | grep -v "Skipping host" > "$LAV/m-$ETI-{}.txt"'
for m in \$(echo "$MIS" | tr ',' ' '); do cat "$LAV/m-$ETI-\$m.txt"; done
EOS
{ echo "# misure $MODO · sito $NSITO · $MOTORE · $MIS · ${EXTRA[*]:-} · $(date '+%d/%m/%Y %H:%M') · carico: $(awk '{print "load "$1" "$2" "$3}' /proc/loadavg)"; node "$AQUI/prove/con-server.mjs" "$PORTA=$SITO" -- bash "$LAV/par-$ETI.sh"; } | tee "$OUT"
echo "== $(grep -c '^ok' "$OUT") ok, $(grep -c '^NO' "$OUT") NO  → $OUT"
