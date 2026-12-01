#!/bin/bash
# taratura.sh: the bench with several weights of the person's words, in parallel.
cd /workspace/kalliope
B=./materiali-locali/target-frasi/release/examples/banco; D=materiali-locali/predizione/dati/ita_sentences.tsv
for w in 0.5,200 0.3,500 0.2,1000 0.4,2000; do
  KALLIOPE_PESO=$w $B $D > materiali-locali/predizione/r-$w.md 2>&1 &
done
wait
