#!/bin/bash
# Corsia A del giro finale: gli esami del sito <sito> in Chromium (soglie, altezze, misure, dispositivi, testo grande, contrasto) e Firefox e WebKit. Una cosa alla volta; ogni esito in esiti/<sito>-*.txt
# Uso: bash finale-a.sh <sito>   (non toccare esami.sh mentre gira)
cd "$(dirname "$0")"
S=${1:?sito}
for b in soglie soglie-scrittura nuove altezze misure scrittura dispositivi testo contrasto motori; do
  echo "== $b $(date '+%H:%M')"; bash esami.sh $S 8895 $b 2>&1 | tail -4 | cut -c1-200
done
echo "== fine corsia A $(date '+%H:%M')"
