#!/bin/bash
# Costruisce il sito dall'albero vivo di /workspace/kalliope in una cartella nuova e punta «corrente» lì.
# Uso: costruisci.sh <nome> [opzioni di site.py]   → /tmp/lavoro-3d-costruzione/sito-<nome>
set -euo pipefail
nome="${1:?nome}"; shift || true
D=/tmp/lavoro-3d-costruzione; out="$D/sito-$nome"
[ -e "$out" ] && { echo "$out esiste già: usa un altro nome"; exit 1; }
cd /workspace/kalliope
python3 -I tools/site.py --out "$out" --release-json "$D/dati/releases.json" "$@" 2>&1 | grep -v "left out" | tail -3 | cut -c1-300
ln -sfn "$out" "$D/corrente"
echo "sito: $out"
