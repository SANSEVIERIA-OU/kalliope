#!/bin/bash
# Gli esami d'impaginazione, i dispositivi e le griglie dei comandi sul sito indicato (uso: bash finale-esami.sh <sito> <etichetta>)
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; cd "$AQUI/prove"; source env.sh
S=${1:?sito}; E=${2:?etichetta}
SENZA="perche,perche-menu,perche-in-chat,perche-con-kalliope,perche-promessa,perche-indirizzo-copiato,perche-indirizzo-non-copiato"
MIS=$(grep -A1 "^Misure da provare" "$ESITI/soglie-perche-$S.txt" | tail -1)
echo "== soglie $(date +%H:%M)"
PAGINE=$SENZA RIGHE=40 bash corsa.sh $E-esame-soglie 8904 $S esame-impaginazione.mjs chromium normale perche "$MIS" | tail -5 | cut -c1-200
PAGINE=perche-scrittura-finita RIGHE=40 bash corsa.sh $E-esame-soglie-scrittura 8904 $S esame-impaginazione.mjs chromium normale perche "$MIS" | tail -5 | cut -c1-200
echo "== altezze $(date +%H:%M)"
for w in 390 844 1024 1181 1250 1366 1440; do M=""; for h in 500 501 699 700 720 759 760 768 799 800 802 803 819 820; do M="$M,${w}x$h"; done
  PAGINE=$SENZA RIGHE=30 bash corsa.sh $E-esame-altezze-$w 8904 $S esame-impaginazione.mjs chromium normale perche "${M#,}" | tail -4 | cut -c1-200; done
echo "== misure $(date +%H:%M)"
DISP="390x844,360x740,844x390,412x915,750x832,466x678,951x669,326x326,440x706,440x744,421x616,861x609,820x1180,1180x820,1440x900"
EXTRA="1366x640,1280x720,1024x768,390x667,360x640,320x568,1920x1080,667x375,1181x720,1250x800,1400x800"
PAGINE=$SENZA RIGHE=40 bash corsa.sh $E-esame-misure 8904 $S esame-impaginazione.mjs chromium normale perche "$DISP,$EXTRA" | tail -5 | cut -c1-200
PAGINE=perche-scrittura-finita RIGHE=40 bash corsa.sh $E-esame-misure-scrittura 8904 $S esame-impaginazione.mjs chromium normale perche "$DISP,$EXTRA" | tail -5 | cut -c1-200
echo "== griglie dei comandi $(date +%H:%M)"
export LARGHEZZE=1000,1100,1180,1181,1200,1250,1300,1366,1400,1440,1600,1920 ALTEZZE=600,640,700,720,768,800,900,1080
for m in chromium firefox webkit; do for b in "" "--barra"; do
  node con-server.mjs 8905=$LAV/sito-$S -- bash -c "node griglia-salto.mjs \"\${ANTEPRIMA}it/perche/\" $m $b" 2>&1 | grep -v "Skipping host" > "$ESITI/griglia-$E-$m${b:+-barra}.txt"; tail -1 "$ESITI/griglia-$E-$m${b:+-barra}.txt"; done; done
echo "== dispositivi $(date +%H:%M)"
RIGHE=60 bash corsa.sh $E-dispositivi-chromium 8904 $S dispositivi-qa.mjs chromium perche | tail -8 | cut -c1-200
echo "== fine esami $(date +%H:%M)"
