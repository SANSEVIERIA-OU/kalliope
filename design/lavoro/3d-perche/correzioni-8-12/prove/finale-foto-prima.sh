#!/bin/bash
# Le foto «prima» (copia giudicata P0) degli stessi stati delle foto finali. Uso: bash finale-foto-prima.sh <sito> <etichetta>
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; source "$AQUI/prove/env.sh"
S=$1; E=$2; F=$P8/foto/$E; mkdir -p $F
cat > $LAV/foto-$E.sh <<EOS
cd "$AQUI/prove"
U="\${ANTEPRIMA}it/perche/"
node scatta.mjs "\$U" $F/$E-1181x720-chat.png chromium 1181x720 chat 1500 &
node scatta.mjs "\$U" $F/$E-1366x768-chat.png chromium 1366x768 chat 1500 &
node scatta.mjs "\$U" $F/$E-1024x768-promessa.png chromium 1024x768 promessa 1800 &
wait
node scatta.mjs "\$U" $F/$E-951x669-voce-tua.png chromium 951x669 voce-tua 1800 &
node scatta.mjs "\$U" $F/$E-1440x900-achi.png chromium 1440x900 ancora=#a-chi 19000 &
node scatta.mjs "\$U" $F/$E-390x844-achi.png chromium 390x844 ancora=#a-chi 19000 &
wait
EOS
node $AQUI/prove/con-server.mjs 8895=$LAV/sito-$S -- bash $LAV/foto-$E.sh 2>&1 | grep -v "Skipping host" | cut -c1-200
