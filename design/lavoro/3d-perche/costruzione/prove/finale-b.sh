#!/bin/bash
# Corsia B del giro finale: gli scenari di robustezza del sito <sito> nei tre motori, a 1440×900 e 390×844, più le pseudo-lingue. Una cosa alla volta; esiti in esiti/robustezza-<sito>-*-finale*.txt
# Uso: bash finale-b.sh <sito>
cd "$(dirname "$0")"
S=${1:?sito}
for v in chromium:1440x900 chromium:390x844 webkit:1440x900 webkit:390x844 firefox:1440x900 firefox:390x844; do
  echo "== $v $(date '+%H:%M')"; ETICHETTA=finale PORTA=8898 ./giro.sh $S "$v:tutti" 2>&1 | cut -c1-400
done
echo "== pseudo-lingue $(date '+%H:%M')"
ETICHETTA=finale-enXA PORTA=8898 PERCORSO=en-XA/perche/ ./giro.sh $S chromium:390x844:primo,etichette,voce-tua,tastiera chromium:1440x900:primo,etichette,voce-tua,tastiera chromium:360x740:etichette,voce-tua 2>&1 | cut -c1-400
ETICHETTA=finale-arXB PORTA=8898 PERCORSO=ar-XB/perche/ RTL=1 ./giro.sh $S chromium:390x844:primo,voce-tua,tastiera,scrittura chromium:1440x900:primo,voce-tua,tastiera,scrittura 2>&1 | cut -c1-400
echo "== fine corsia B $(date '+%H:%M')"
