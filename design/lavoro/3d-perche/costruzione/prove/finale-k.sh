#!/bin/bash
# Corsie del giro di correzioni 3d-c su un sito (uso: bash finale-k.sh <sito> <corsia: chromium|motori|esami>)
cd "$(dirname "$0")"; source env.sh
S=${1:?sito}; C=${2:?corsia}
SENZA="perche,perche-menu,perche-in-chat,perche-con-kalliope,perche-promessa,perche-indirizzo-copiato,perche-indirizzo-non-copiato"
case "$C" in
  chromium)
    for w in 1440x900 390x844; do echo "== chromium $w $(date +%H:%M)"; ETICHETTA=k PORTA=8902 ./giro.sh $S chromium:$w:tutti | cut -c1-300; done ;;
  motori)
    SUB=primo,scene-aperte,scrittura,tocco,rapidi,volo,onde,a-meta,ridotto,conta,conta-basso,conta-presto,conta-scorri,voce-tua,tastiera,senza-js
    for m in webkit firefox; do for w in 1440x900 390x844; do echo "== $m $w $(date +%H:%M)"; ETICHETTA=k PORTA=8901 ./giro.sh $S $m:$w:$SUB | cut -c1-300; done; done
    for m in webkit firefox chromium; do for w in 1181x720 1366x768; do echo "== comandi-fermi $m $w"; ETICHETTA=k PORTA=8901 ./giro.sh $S $m:$w:comandi-fermi | cut -c1-300; done; done
    for m in webkit firefox; do echo "== tablet $m"; ETICHETTA=k PORTA=8901 ./giro.sh $S $m:1024x768:conta,conta-basso,conta-presto,voce-tua | cut -c1-300; done ;;
  esami)
    MIS=$(grep -A1 "^Misure da provare" "$ESITI/k3-soglie-perche.txt" | tail -1)
    for m in "$MIS"; do PAGINE=$SENZA RIGHE=40 bash corsa.sh $S-k-soglie 8904 $S esame-impaginazione.mjs chromium normale perche "$m" | tail -5 | cut -c1-200; done
    PAGINE=perche-scrittura-finita RIGHE=40 bash corsa.sh $S-k-soglie-scrittura 8904 $S esame-impaginazione.mjs chromium normale perche "$MIS" | tail -5 | cut -c1-200
    for w in 390 844 1024 1181 1250 1366 1440; do M=""; for h in 500 501 699 700 720 759 760 768 799 800 802 803 819 820; do M="$M,${w}x$h"; done
      PAGINE=$SENZA RIGHE=30 bash corsa.sh $S-k-altezze-$w 8904 $S esame-impaginazione.mjs chromium normale perche "${M#,}" | tail -4 | cut -c1-200; done
    DISP="390x844,360x740,844x390,412x915,750x832,466x678,951x669,326x326,440x706,440x744,421x616,861x609,820x1180,1180x820,1440x900"
    EXTRA="1366x640,1280x720,1024x768,390x667,360x640,320x568,1920x1080,667x375,1181x720,1250x800,1400x800"
    PAGINE=$SENZA RIGHE=40 bash corsa.sh $S-k-misure 8904 $S esame-impaginazione.mjs chromium normale perche "$DISP,$EXTRA" | tail -5 | cut -c1-200
    PAGINE=perche-scrittura-finita RIGHE=40 bash corsa.sh $S-k-misure-scrittura 8904 $S esame-impaginazione.mjs chromium normale perche "$DISP,$EXTRA" | tail -5 | cut -c1-200 ;;
esac
echo "== fine $C $(date +%H:%M)"
