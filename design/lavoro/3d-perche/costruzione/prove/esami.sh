#!/bin/bash
# Gli esami d'impaginazione e dei dispositivi di «Perché Kalliope» sul sito provato: altezze, misure dei dispositivi e finestre basse, dispositivi, testo grande, Firefox e WebKit.
# Uso: bash esami.sh <nome-sito> <porta> <blocco>   blocchi: altezze, misure, dispositivi, testo, motori, contrasto
set -uo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"
NOME=$1; PORTA=$2; BLOCCO=$3
C() { bash "$AQUI/prove/corsa.sh" "$@"; }
source "$AQUI/prove/env.sh"
DISP="390x844,360x740,844x390,412x915,750x832,466x678,951x669,326x326,440x706,440x744,421x616,861x609,820x1180,1180x820,1440x900"
EXTRA="1366x640,1280x720,1024x768,390x667,360x640,320x568,1920x1080,667x375"
# senza lo stato della scrittura finita (14 secondi a ogni misura): ha il suo giro
SENZA="perche,perche-menu,perche-in-chat,perche-con-kalliope,perche-promessa,perche-indirizzo-copiato,perche-indirizzo-non-copiato"
case "$BLOCCO" in
  soglie)
    MIS=$(tail -1 "$ESITI/b3-soglie-perche-misure.txt")
    PAGINE=$SENZA RIGHE=60 C "$NOME-esame-soglie" "$PORTA" "$NOME" esame-impaginazione.mjs chromium normale perche "$MIS" ;;
  soglie-scrittura)
    MIS=$(tail -1 "$ESITI/h1-soglie-perche-misure.txt")
    PAGINE=perche-scrittura-finita RIGHE=60 C "$NOME-esame-soglie-scrittura" "$PORTA" "$NOME" esame-impaginazione.mjs chromium normale perche "$MIS" ;;
  nuove)
    # la soglia di 1300 px d'altezza ≤ 819 della regola «stretta» e le larghezze che la soglia nuova aggiunge alla lista (1255, 1300, 1301, 1610)
    M="1255x900,1300x900,1301x900,1610x900"; for w in 1181 1240 1300 1301; do for h in 700 720 768 800 819 820; do M="$M,${w}x$h"; done; done
    PAGINE=$SENZA RIGHE=60 C "$NOME-esame-nuove" "$PORTA" "$NOME" esame-impaginazione.mjs chromium normale perche "$M" ;;
  altezze)
    for w in 390 844 1366 1440; do M=""; for h in 500 501 699 700 759 760 799 800 802 803 819 820; do M="$M,${w}x$h"; done
      PAGINE=$SENZA RIGHE=30 C "$NOME-esame-altezze-$w" "$PORTA" "$NOME" esame-impaginazione.mjs chromium normale perche "${M#,}"; done ;;
  misure)
    PAGINE=$SENZA RIGHE=60 C "$NOME-esame-misure" "$PORTA" "$NOME" esame-impaginazione.mjs chromium normale perche "$DISP,$EXTRA" ;;
  scrittura)
    PAGINE=perche-scrittura-finita RIGHE=60 C "$NOME-esame-misure-scrittura" "$PORTA" "$NOME" esame-impaginazione.mjs chromium normale perche "$DISP,$EXTRA" ;;
  dispositivi)
    RIGHE=60 C "$NOME-dispositivi-chromium" "$PORTA" "$NOME" dispositivi-qa.mjs chromium perche ;;
  testo)
    PAGINE=perche,perche-in-chat,perche-promessa RIGHE=60 C "$NOME-esame-testo-grande" "$PORTA" "$NOME" esame-impaginazione.mjs chromium tutti perche 360x760,820x1180,1440x900 ;;
  motori)
    for m in firefox webkit; do
      PAGINE=$SENZA RIGHE=40 C "$NOME-esame-$m" "$PORTA" "$NOME" esame-impaginazione.mjs $m normale perche 390x844,1440x900,844x390,360x640,1024x768,1366x640
      for d in "Telefono" "Telefono girato" "Computer"; do PAGINE=$SENZA RIGHE=20 C "$NOME-dispositivi-$m-${d// /-}" "$PORTA" "$NOME" dispositivi-qa.mjs $m perche "$d"; done
    done ;;
  contrasto)
    RIGHE=60 C "$NOME-contrasto" "$PORTA" "$NOME" contrasto-qa.mjs chromium perche 390x844,820x1180,1024x768,1440x900 ;;
esac
