# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
"""V-6, seconda parte: la temperatura cambia l'intonazione? (v6_prosodia.py deve aver girato: ne riusa voci e frasi a 0,3.)

Per ogni lettura i due tratti scelti con l'altezza meno e più varia; le stesse frasi di prova a temperatura 0,3 (già dette),
0,5 e 0,7, due semi. Misure come v6_prosodia.py, più le parole: Whisper small trascrive ogni frase e si conta quante non
sono uguali al testo (minuscole, senza punteggiatura). Scrive esiti/v6/temperatura.json. Uso come v6_prosodia.py.
"""
from __future__ import annotations

import concurrent.futures as cf
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
import v6_prosodia as v6  # noqa: E402

TEMPERATURE = ("0.3", "0.5", "0.7")


def pulisci(t: str) -> str:
    return " ".join(re.sub(r"[^\w\s']", " ", t.lower()).split())


def main():
    dati = Path(sys.argv[1])
    lavoro = dati / "lavoro"
    prima = json.loads((v6.ESITI / "prosodia.json").read_text())
    lavori = []
    for nome, info in prima["fonti"].items():
        per = {x["i"]: x for x in info["tratti"]}
        scelti = sorted(info["scelti"], key=lambda i: per[i]["dev"])
        for i in (scelti[0], scelti[-1]):
            voce = lavoro / f"{nome}-{i}.safetensors"
            for temp in TEMPERATURE:
                for seme in v6.SEMI:
                    for k, (tipo, testo) in enumerate(v6.FRASI):
                        if tipo == "affermazione":
                            continue
                        out = (lavoro / f"{nome}-{i}-s{seme}-{k}.wav" if temp == "0.3"
                               else lavoro / f"{nome}-{i}-s{seme}-{k}-t{temp}.wav")
                        lavori.append((nome, i, temp, seme, tipo, testo, voce, out))
    print(f"{len(lavori)} frasi", flush=True)

    def dici(l):
        nome, i, temp, seme, tipo, testo, voce, out = l
        if not out.exists():
            v6.say(["--voice", str(voce), "--seed", str(seme), "--temperature", temp, "-o", str(out), testo])
        return l

    with cf.ThreadPoolExecutor(6) as ex:
        list(ex.map(dici, lavori))
    righe = []
    for nome, i, temp, seme, tipo, testo, voce, out in lavori:
        a, _ = sf.read(out, dtype="float32")
        sentito = " ".join(s.text for s in v6.trascrivi(a))
        righe.append({"fonte": nome, "tratto": i, "temperatura": float(temp), "seme": seme, "tipo": tipo, "testo": testo,
                      "parole_giuste": pulisci(sentito) == pulisci(testo), "sentito": sentito.strip(),
                      **(v6.misura(a, v6.FONTI[nome][3]) or {})})
    (v6.ESITI / "temperatura.json").write_text(json.dumps(righe, ensure_ascii=False, indent=1))

    print("temp  frasi giuste  dev esclam.  salita domande  «?» meno «.» (stesse parole)")
    for temp in TEMPERATURE:
        rr = [r for r in righe if r["temperatura"] == float(temp)]
        d = []
        for r in rr:
            if r["tipo"].startswith("coppia?"):
                j = r["tipo"][-1]
                b = [x for x in rr if x["tipo"] == f"coppia.{j}" and x["fonte"] == r["fonte"] and x["tratto"] == r["tratto"]
                     and x["seme"] == r["seme"]]
                if b and r.get("salita") is not None and b[0].get("salita") is not None:
                    d.append(r["salita"] - b[0]["salita"])
        esc = [r["dev"] for r in rr if r["tipo"] == "esclamazione" and r.get("dev") is not None]
        dom = [r["salita"] for r in rr if r["tipo"] == "domanda" and r.get("salita") is not None]
        print(f"{temp}  {np.mean([r['parole_giuste'] for r in rr]):10.0%}  {np.mean(esc):11.2f}  {np.mean(dom):+14.2f}"
              f"  {np.mean(d):+6.2f} ({np.mean([x > 1 for x in d]):.0%})")


if __name__ == "__main__":
    main()
