#!/bin/sh
cd /workspace/kalliope
B=./materiali-locali/target-frasi/release/examples/banco; D=materiali-locali/predizione/dati/ita_sentences.tsv; W=materiali-locali/predizione/dati/itwiki-3M.txt
export KALLIOPE_MISCELA_MINIMO=20
KALLIOPE_POTATURA=2,1,2 KALLIOPE_MISCELA_POTATURA=2,0 KALLIOPE_MISCELA=$W:0.15 $B $D > materiali-locali/predizione/w-2-0.md 2>&1 &
KALLIOPE_POTATURA=2,1,2 KALLIOPE_MISCELA_POTATURA=1,2 KALLIOPE_MISCELA=$W:0.15 $B $D > materiali-locali/predizione/w-1-2.md 2>&1 &
wait
KALLIOPE_UNA_SU=199 KALLIOPE_MISCELA_POTATURA=2,0 KALLIOPE_MISCELA=$W:0.4 $B $D > materiali-locali/predizione/wp-2-0.md 2>&1 &
KALLIOPE_UNA_SU=199 KALLIOPE_MISCELA_POTATURA=1,2 KALLIOPE_MISCELA=$W:0.4 $B $D > materiali-locali/predizione/wp-1-2.md 2>&1 &
wait
