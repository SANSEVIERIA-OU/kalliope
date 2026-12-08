#!/bin/bash
# Le prove che toccano l'osservatore dei punti, sul sito finale (uso: bash finale-F7.sh <sito> <etichetta>)
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; cd "$AQUI/prove"; source env.sh
S=$1; E=$2
CT=1440x900,1366x768,1181x720,1180x820,1024x768,951x669,861x609,820x1180,761x900,390x844,375x667
echo "== misure conta $(date +%H:%M)"
PARALLELO=3 bash misure.sh conta $S 8922 chromium $CT dopo-$E-conta-chromium | tail -1
for m in firefox webkit; do PARALLELO=3 bash misure.sh conta $S 8922 $m 1440x900,1180x820,1024x768,861x609,390x844 dopo-$E-conta-$m | tail -1; done
echo "== robustezza (conta e scorrimento) $(date +%H:%M)"
SUB=conta,conta-basso,conta-presto,conta-scorri,voce-tua,tastiera,tastiera-veloce,scorrimento,ancore,ridotto
for v in chromium:1024x768 chromium:951x669 chromium:861x609 chromium:1181x720 chromium:390x844 webkit:1024x768 webkit:390x844 firefox:1024x768 firefox:390x844; do
  ETICHETTA=$E PORTA=8923 ./giro.sh $S ${v}:$SUB | cut -c1-260
done
echo "== sonda osservatore $(date +%H:%M)"
{ for m in chromium webkit firefox; do echo "## $m"; node con-server.mjs 8924=$LAV/sito-$S -- bash -c 'for rit in 1500 0; do for s in 1024x768 951x669 861x609 390x844; do node sonda-conta2.mjs "${ANTEPRIMA}it/perche/" $s 1 '$m' $rit 2>&1 | grep -E "^ok|^NO"; done; done'; done; } > $ESITI/sonda-conta2-$E.txt 2>&1; echo "ok $(grep -c '^ok' $ESITI/sonda-conta2-$E.txt), NO $(grep -c '^NO' $ESITI/sonda-conta2-$E.txt)"
echo "== cataloghi $(date +%H:%M)"
for m in chromium firefox webkit; do for i in 1 2; do PORTA=8907 node catalogo.mjs $LAV/sito-$S $P8/foto/catalogo-$E $m 1440x900 2>&1 | grep -v "Skipping host" | cut -c1-260 > $ESITI/catalogo-$E-$m-$i.txt; echo "$m giro $i: $(grep -c '^ok' $ESITI/catalogo-$E-$m-$i.txt) ok, $(grep -c '^NO' $ESITI/catalogo-$E-$m-$i.txt) NO"; done; done
echo "== fine F7 $(date +%H:%M)"
