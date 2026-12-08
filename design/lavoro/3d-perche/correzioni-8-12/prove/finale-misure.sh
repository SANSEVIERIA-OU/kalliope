#!/bin/bash
# Le tre misure del giudizio sul sito indicato, in tre motori, con l'esito in esiti/misure-<etichetta>-*.txt. Uso: bash finale-misure.sh <sito> <etichetta>   (sito = nome in $LAV/sito-<nome>; servono anche <sito>x e <sito>r)
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; source "$AQUI/prove/env.sh"
S=$1; E=$2
CM=1440x900,1366x768,1250x800,1181x720,1000x600,1024x768,390x844,375x667
for m in chromium firefox webkit; do PARALLELO=${PARALLELO:-3} bash $AQUI/prove/misure.sh comandi $S 8892 $m $CM $E-comandi-$m --barra | tail -1; done
PARALLELO=${PARALLELO:-3} bash $AQUI/prove/misure.sh comandi ${S}x 8892 chromium 1366x768,1250x800,1181x720,1000x600,1024x768 $E-comandi-enXA-chromium --barra --percorso en-XA/perche/ | tail -1
CT=1440x900,1366x768,1181x720,1180x820,1024x768,951x669,861x609,820x1180,761x900,390x844,375x667
PARALLELO=${PARALLELO:-3} bash $AQUI/prove/misure.sh conta $S 8892 chromium $CT $E-conta-chromium | tail -1
for m in firefox webkit; do PARALLELO=${PARALLELO:-3} bash $AQUI/prove/misure.sh conta $S 8892 $m 1440x900,1180x820,1024x768,861x609,390x844 $E-conta-$m | tail -1; done
RM=1440x900,1366x768,1024x768,820x1180,390x844,375x667,320x568
for m in chromium firefox webkit; do PARALLELO=${PARALLELO:-3} bash $AQUI/prove/misure.sh riposo $S 8892 $m $RM $E-riposo-$m | tail -1; done
for m in chromium webkit firefox; do PARALLELO=${PARALLELO:-3} bash $AQUI/prove/misure.sh riposo ${S}r 8892 $m 1440x900,1024x768,390x844 $E-riposo-rtl-$m --rtl | tail -1; done
echo "== fine $(date +%H:%M)"
