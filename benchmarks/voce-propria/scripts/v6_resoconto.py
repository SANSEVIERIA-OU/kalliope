# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
"""Riassume esiti/v6/prosodia.json (v6_prosodia.py) in tabelle di testo. Uso: python -I v6_resoconto.py [FILE]"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np

F = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "esiti" / "v6" / "prosodia.json"
e = json.loads(F.read_text())


def m(xs):
    xs = [x for x in xs if x is not None]
    return (float(np.mean(xs)), len(xs)) if xs else (float("nan"), 0)


def tipo(r):
    t = r["tipo"]
    return "coppia?" if t.startswith("coppia?") else "coppia." if t.startswith("coppia.") else t


print("== Persone vere (frasi delle letture, Whisper) ==")
print("fonte  salita «?»  (n)   salita «.»  (n)   dev  escursione")
for f, righe in e["umani"].items():
    q = m([r["salita"] for r in righe if r["segno"] == "?"])
    p = m([r["salita"] for r in righe if r["segno"] == "."])
    print(f"{f:5}  {q[0]:+6.2f} ({q[1]:3})   {p[0]:+6.2f} ({p[1]:3})   {m([r['dev'] for r in righe])[0]:4.2f}"
          f"  {m([r['escursione'] for r in righe])[0]:5.2f}")

print("\n== Voci (Pocket, tutte le prove) e Klein, per tipo di frase: salita / dev / escursione (semitoni) ==")
tipi = ["domanda", "coppia?", "coppia.", "esclamazione", "affermazione"]
print("chi      " + "  ".join(f"{t:>20}" for t in tipi))


def riga(nome, righe):
    celle = []
    for t in tipi:
        rr = [r for r in righe if tipo(r) == t]
        celle.append(f"{m([r.get('salita') for r in rr])[0]:+5.2f}/{m([r.get('dev') for r in rr])[0]:4.2f}/"
                     f"{m([r.get('escursione') for r in rr])[0]:5.2f}")
    print(f"{nome:8} " + "  ".join(f"{c:>20}" for c in celle))


for f in e["fonti"]:
    riga(f, [r for r in e["voci"] if r["fonte"] == f])
for k, righe in e["klein"].items():
    riga(k, righe)

print("\n== Domanda contro affermazione con le stesse parole (salita «?» meno salita «.», per voce e seme) ==")
for f in e["fonti"]:
    d = []
    for t in e["fonti"][f]["scelti"]:
        for s in (0, 1):
            rr = [r for r in e["voci"] if r["fonte"] == f and r["tratto"] == t and r["seme"] == s]
            for i in range(3):
                a = [r for r in rr if r["tipo"] == f"coppia?{i}"]
                b = [r for r in rr if r["tipo"] == f"coppia.{i}"]
                if a and b and a[0].get("salita") is not None and b[0].get("salita") is not None:
                    d.append(a[0]["salita"] - b[0]["salita"])
    print(f"{f:5} media {np.mean(d):+5.2f}  quota con la domanda più alta {np.mean([x > 1 for x in d]):4.0%}  (n={len(d)})")
for k, righe in e["klein"].items():
    d = [next(r for r in righe if r["tipo"] == f"coppia?{i}")["salita"] - next(r for r in righe if r["tipo"] == f"coppia.{i}")["salita"]
         for i in range(3)]
    print(f"{k:6} {['%+.2f' % x for x in d]}")

print("\n== Il tratto conta? Per ogni tratto: dev del tratto letto, «?» nel tratto, e ciò che la voce ne fa ==")
print("fonte tratto  dev-letto  ?  !  | salita domande  dev esclamazioni  dev tutte")
xs, ys, zs = [], [], []
for f, info in e["fonti"].items():
    per = {x["i"]: x for x in info["tratti"]}
    for t in info["scelti"]:
        rr = [r for r in e["voci"] if r["fonte"] == f and r["tratto"] == t]
        sq = m([r.get("salita") for r in rr if tipo(r) in ("domanda", "coppia?")])[0]
        de = m([r.get("dev") for r in rr if tipo(r) == "esclamazione"])[0]
        da = m([r.get("dev") for r in rr])[0]
        x = per[t]
        print(f"{f:5} {t:6}  {x['dev']:8.2f}  {x['domande']}  {x['esclamazioni']}  | {sq:+13.2f}  {de:16.2f}  {da:9.2f}")
        xs.append(x["dev"]); ys.append(da); zs.append(sq)
print(f"correlazione dev del tratto ~ dev della voce: {np.corrcoef(xs, ys)[0, 1]:+.2f}; ~ salita delle domande: {np.corrcoef(xs, zs)[0, 1]:+.2f}")
