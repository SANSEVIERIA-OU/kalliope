#!/usr/bin/env python3
"""Legge gli esiti di esame-impaginazione.mjs e raggruppa le segnalazioni per (pagina, etichetta, cosa): una voce di `limiti` per decisione, con tutte le misure.
Uso: limiti-da-esito.py <esito.txt> [altri esiti…]   Stampa un riepilogo (non scrive niente nella configurazione)."""
import re, sys, collections
righe = []
for f in sys.argv[1:]:
    righe += open(f, encoding='utf-8').read().splitlines()
pag = misura = None
gruppi = collections.OrderedDict()
ETICHETTE = ['FUORI VISTA', 'COPERTO DOPO IL GESTO', 'NON APERTO', 'A CAPO NEL MEZZO', 'FUORI', 'TAGLIATO SOTTO', 'TAGLIATO', 'SPEZZATA', 'ESCE', 'SOPRA', 'TASTI SOPRA', 'UNA PAROLA PER RIGA', 'STRETTO', 'COPERTO', 'COMPOSIZIONE', 'SCORRE DI LATO']
for r in righe:
    m = re.match(r'^(\S+) · (\d+×\d+) · testo', r)
    if m: pag, misura = m.group(1), m.group(2).replace('×', 'x'); continue
    m = re.match(r'^  (' + '|'.join(ETICHETTE) + r') (\S+?)[: ]', r)
    if m and pag:
        gruppi.setdefault((pag, m.group(1), m.group(2).rstrip(':')), set()).add(misura)
for (pag, che, cosa), ms in gruppi.items():
    ordinate = sorted(ms, key=lambda x: tuple(int(v) for v in x.split('x')))
    print(f'{pag} | {che} | {cosa} | {len(ordinate)} misure: {", ".join(ordinate)}')
