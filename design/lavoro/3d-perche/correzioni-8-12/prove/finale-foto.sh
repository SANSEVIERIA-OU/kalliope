#!/bin/bash
# Le foto degli stati chiave sul sito indicato (porta 8893): primo schermo «in chat» e «con Kalliope», scena di «Che cosa conta», finestra a scrittura finita. Uso: bash finale-foto.sh <sito> <etichetta>
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; source "$AQUI/prove/env.sh"
S=$1; E=$2; F=$P8/foto/$E; mkdir -p $F
cat > $LAV/foto-$E.sh <<EOS
cd "$AQUI/prove"
U="\${ANTEPRIMA}it/perche/"; UX="\${ANTEPRIMA}"
for m in 1181x720 1250x800 1366x768 1440x900 1000x600 390x844; do
  node scatta.mjs "\$U" $F/$E-\$m-chat.png chromium \$m chat 1500 &
  node scatta.mjs "\$U" $F/$E-\$m-voce.png chromium \$m voce 2500 &
  wait
done
for m in 1180x820 1024x768 951x669 861x609; do
  node scatta.mjs "\$U" $F/$E-\$m-promessa.png chromium \$m promessa 1800 &
  node scatta.mjs "\$U" $F/$E-\$m-voce-tua.png chromium \$m voce-tua 1800 &
  wait
done
for m in 1440x900 390x844; do node scatta.mjs "\$U" $F/$E-\$m-achi.png chromium \$m ancora=#a-chi 19000 & done; wait
EOS
node $AQUI/prove/con-server.mjs 8893=$LAV/sito-$S -- bash $LAV/foto-$E.sh 2>&1 | grep -v "Skipping host" | cut -c1-200
