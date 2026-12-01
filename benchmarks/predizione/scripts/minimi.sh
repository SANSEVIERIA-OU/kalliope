#!/bin/sh
cd /workspace/kalliope
for m in 20 100; do
  KALLIOPE_MISCELA_MINIMO=$m KALLIOPE_MISCELA=materiali-locali/predizione/dati/itwiki-3M.txt:0.15 ./materiali-locali/target-frasi/release/examples/banco materiali-locali/predizione/dati/ita_sentences.tsv > materiali-locali/predizione/m-0.15-min$m.md 2>&1
done
