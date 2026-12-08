#!/bin/bash
# Corsia A delle prove finali: le tre misure, la barra arrivata dopo, la sonda dell'osservatore in ritardo, i cataloghi, le foto e i video. Uso: bash finale-A.sh <sito> <etichetta>
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; cd "$AQUI/prove"; source env.sh
S=$1; E=$2
echo "== misure $(date +%H:%M)"; PARALLELO=3 bash finale-misure.sh $S dopo-$E
echo "== barra-tardi $(date +%H:%M)"; PARALLELO=4 bash misure.sh comandi $S 8892 chromium 1181x720,1250x800,1366x768,1000x600,1024x768 barra-tardi-$E-chromium --barra-tardi | tail -1
echo "== sonda osservatore $(date +%H:%M)"
{ for m in chromium webkit firefox; do echo "## $m"; node con-server.mjs 8914=$LAV/sito-$S -- bash -c 'for rit in 1500 0; do for s in 1024x768 951x669 861x609 390x844; do node sonda-conta2.mjs "${ANTEPRIMA}it/perche/" $s 1 '$m' $rit 2>&1 | grep -E "^ok|^NO"; done; done'; done; } > $ESITI/sonda-conta2-$E.txt 2>&1; echo "ok $(grep -c '^ok' $ESITI/sonda-conta2-$E.txt), NO $(grep -c '^NO' $ESITI/sonda-conta2-$E.txt)"
echo "== cataloghi $(date +%H:%M)"
for m in chromium firefox webkit; do PORTA=8907 node catalogo.mjs $LAV/sito-$S $P8/foto/catalogo-$E $m 1440x900 2>&1 | grep -v "Skipping host" | cut -c1-260 > $ESITI/catalogo-$E-$m.txt; echo "$m: $(grep -c '^ok' $ESITI/catalogo-$E-$m.txt) ok, $(grep -c '^NO' $ESITI/catalogo-$E-$m.txt) NO"; done
echo "== foto e video $(date +%H:%M)"
bash finale-foto.sh $S foto-$E > $ESITI/foto-$E.log 2>&1
echo "== video $(date +%H:%M)"
V=$P8/video
for g in "comandi 1181x720" "conta 1024x768" "scrittura 1440x900"; do set -- $g; node con-server.mjs 8896=$LAV/sito-$S -- bash -c 'node video-gesti.mjs "${ANTEPRIMA}it/perche/" '$V' '$1' '$2' finale-'$E'-'$1'-'$2 2>&1 | grep -v "Skipping host"; done
echo "== fine A $(date +%H:%M)"
