#!/bin/bash
# Una corsa di esame o di dispositivi sul sito di prova, nel suo server, con l'esito scritto in esiti/<nome>.txt
# Uso: bash corsa.sh <nome> <porta> <nome-sito> <programma-della-skill> <argomenti…>     (sito = /tmp/lavoro-3d-costruzione/sito-<nome-sito>)
set -uo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"
source "$AQUI/prove/env.sh"
S=$SKILL/scripts
NOME=$1; PORTA=$2; SITO=/tmp/lavoro-3d-costruzione/sito-$3; PROG=$4; shift 4
export METODO_CONFIG=${CONFIG:-$AQUI/prove/config-prove.mjs} QA_CARTELLA=/tmp/lavoro-3d-costruzione/qa-$NOME
mkdir -p "$ESITI"
cd /workspace/kalliope/design-system
{ echo "# $NOME · $(date '+%d/%m/%Y %H:%M') · carico: $(awk '{print "load "$1" "$2" "$3}' /proc/loadavg) · memoria disponibile $(awk '/MemAvailable/{printf "%d MB", $2/1024}' /proc/meminfo) · sito: $SITO · $PROG $*"; timeout ${TEMPO:-1700} node "$AQUI/prove/con-server.mjs" "$PORTA=$SITO" -- node "$S/$PROG" "$@" 2>&1; echo "# uscita: $?"; } | tee "$ESITI/$NOME.txt" | grep -v "pulito$" | tail -${RIGHE:-40}
