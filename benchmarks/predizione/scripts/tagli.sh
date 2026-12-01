#!/bin/sh
cd /workspace/kalliope
B=./materiali-locali/target-frasi/release/examples/banco; D=materiali-locali/predizione/dati/ita_sentences.tsv; W=materiali-locali/predizione/dati/itwiki-3M.txt
export KALLIOPE_MISCELA_MINIMO=20
KALLIOPE_POTATURA=2,1,2 KALLIOPE_MISCELA_POTATURA=1000000000,0 KALLIOPE_MISCELA=$W:0.15 $B $D > materiali-locali/predizione/t-A.md 2>&1 &
KALLIOPE_POTATURA=2,1,1 KALLIOPE_MISCELA_POTATURA=1000000000,0 KALLIOPE_MISCELA=$W:0.15 $B $D > materiali-locali/predizione/t-B.md 2>&1 &
wait
KALLIOPE_POTATURA=2,1,2 KALLIOPE_MISCELA_POTATURA=5,0 KALLIOPE_MISCELA=$W:0.15 $B $D > materiali-locali/predizione/t-C.md 2>&1
KALLIOPE_POTATURA=2,1,2 $B $D > materiali-locali/predizione/t-D.md 2>&1
