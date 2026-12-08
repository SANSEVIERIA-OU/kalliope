#!/bin/bash
# Gli scenari di robustezza di «Perché Kalliope» sul sito indicato, in tre motori (uso: bash finale-robustezza.sh <sito> <etichetta> <corsia: chromium|motori>)
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; cd "$AQUI/prove"; source env.sh
S=${1:?sito}; E=${2:?etichetta}; C=${3:?corsia}
case "$C" in
  chromium)
    for w in 1440x900 390x844; do echo "== chromium $w $(date +%H:%M)"; ETICHETTA=$E PORTA=8902 ./giro.sh $S chromium:$w:tutti | cut -c1-300; done ;;
  motori)
    SUB=primo,scene-aperte,scrittura,tocco,rapidi,volo,onde,a-meta,ridotto,conta,conta-basso,conta-presto,conta-scorri,voce-tua,tastiera,senza-js
    for m in webkit firefox; do for w in 1440x900 390x844; do echo "== $m $w $(date +%H:%M)"; ETICHETTA=$E PORTA=8901 ./giro.sh $S $m:$w:$SUB | cut -c1-300; done; done
    for m in webkit firefox chromium; do for w in 1181x720 1366x768; do echo "== comandi-fermi $m $w"; ETICHETTA=$E PORTA=8901 ./giro.sh $S $m:$w:comandi-fermi | cut -c1-300; done; done
    for m in webkit firefox chromium; do echo "== tablet $m"; ETICHETTA=$E PORTA=8901 ./giro.sh $S $m:1024x768:conta,conta-basso,conta-presto,voce-tua | cut -c1-300; done
    echo "== tablet basso e stretto chromium"; ETICHETTA=$E PORTA=8901 ./giro.sh $S chromium:951x669:conta,conta-basso ; ETICHETTA=$E PORTA=8901 ./giro.sh $S chromium:861x609:conta,conta-basso
    ;;
esac
echo "== fine $C $(date +%H:%M)"
