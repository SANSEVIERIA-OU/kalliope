#!/bin/bash
# Costruisce il sito dall'albero vivo di /workspace/kalliope in una cartella nuova (con site.py).
# Uso: costruisci.sh <nome> [opzioni di site.py]   → $LAV/sito-<nome>   (dati/releases.json: la v1.0, salvata in $LAV/dati)
set -euo pipefail
source "$(cd "$(dirname "$0")" && pwd)/env.sh"
nome="${1:?nome}"; shift || true
D=$LAV; out="$D/sito-$nome"
[ -e "$out" ] && { echo "$out esiste già: usa un altro nome"; exit 1; }
cd /workspace/kalliope
python3 -I tools/site.py --out "$out" --release-json "$D/dati/releases.json" "$@" 2>&1 | grep -v "left out" | tail -3 | cut -c1-300
echo "sito: $out"
