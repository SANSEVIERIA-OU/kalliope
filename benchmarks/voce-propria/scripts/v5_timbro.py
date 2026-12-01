# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
"""#37: a closer copy of the timbre. Which 12 s of a long reading make the closest voice?

The prompt cannot grow past about 12-15 s (V-4: longer references make Pocket TTS end sentences
early). What can change is *which* 12 s. Here each of the four LibriVox readers of V-m (public domain,
internal measure only) gives a long reading (chapter A, from minute 4, `--seconds` long), cut in
consecutive stretches of at most 12 s that end in pauses. For each stretch Kalliope's own program
(`kalliope-cli voice`, `say --voice`) makes a voice and says:

- two probe sentences, never the test sentences: the **choice** looks only at these, comparing them
  with the whole reading through WeSpeaker ResNet34 (the judge that could run inside Kalliope);
- the five test sentences: the **verdict**, ECAPA against the held-out clips of chapter B (another
  session, never given to any voice), and Whisper small for the words.

Strategies compared per reader: «corta» (the first stretch of at most 9 s: today's reading text),
«prima12» (the first 12 s), «media» (the average stretch: what picking by signal quality gives on a
clean reading), «scelta» (the stretch the probe choice picks), «oracolo» (the best by the verdict
itself: the ceiling of any choice).

Writes esiti/v5/timbro.json. Usage: python -I v5_timbro.py [--seconds 60] [--people F1,F2,M1,M2]
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import numpy as np  # noqa: E402

import comune  # noqa: E402
from comune import DATA, ESITI, PERSONE, leggi, ricampiona, scrivi  # noqa: E402

CLI = Path(os.environ.get("KALLIOPE_CLI", "/workspace/kalliope/materiali-locali/target-frasi/release/kalliope-cli"))
comune.CLI = CLI
FONTI = {"F1": "canne_al_vento_1609_librivox/cannealvento_01_deledda.mp3",
         "F2": "lacrisidellinfanzi_2405_librivox/crisidellinfanzia_01_sighele.mp3",
         "M1": "mattia_pascal_1012_librivox/mattiapascal_01_pirandello.mp3",
         "M2": "il_principe_1711_librivox/ilprincipe_01_machiavelli.mp3"}
SONDE = ["Oggi il cielo è sereno e il treno parte alle nove.",
         "Vorrei sapere se domani la sala delle riunioni è libera.",
         "Ho letto la tua lettera con attenzione, e ti rispondo subito.",
         "Chi viene con noi al mare, sabato mattina?"]
SEMI = (1000, 2000)
START_S = 240.0
SR = 24000


def tratti(a: np.ndarray, massimo: float) -> list[tuple[int, int]]:
    """Consecutive stretches of at most `massimo` seconds, each cut at the quietest 20 ms of its
    last 2 s (a pause), each starting where the previous ended."""
    fr = 480
    out, inizio = [], 0
    while len(a) - inizio > 8 * SR:
        fine = min(inizio + int(massimo * SR), len(a))
        if fine < len(a):
            da = fine - 2 * SR
            rms = [float(np.sqrt(np.mean(a[i:i + fr] ** 2))) for i in range(da, fine - fr, fr)]
            fine = da + int(np.argmin(rms)) * fr + fr // 2
        out.append((inizio, fine))
        inizio = fine
    return out


def run(args: list[str]) -> None:
    r = subprocess.run([str(CLI), *args], capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seconds", type=float, default=60.0)
    ap.add_argument("--people", default="F1,F2,M1,M2")
    ap.add_argument("--no-whisper", action="store_true")
    o = ap.parse_args()
    os.environ["OMP_NUM_THREADS"] = "2"
    from misure import Ecapa, WeSpeaker, Whisper, centroide, clip_persona, coseno
    frasi = json.loads((ESITI / "frasi.json").read_text())
    E, Wsp = Ecapa(2), WeSpeaker(2)
    Wh = None if o.no_whisper else Whisper(2)
    out_path = ESITI / "v5" / "timbro2.json"
    out = json.loads(out_path.read_text()) if out_path.exists() else {}
    tmp = Path(tempfile.mkdtemp(prefix="v5-timbro-"))
    for persona in o.people.split(","):
        mp3 = DATA / "scaricati" / f"librivox-{FONTI[persona].split('/')[0]}" / FONTI[persona].split("/")[1]
        tutto = leggi(mp3, SR)
        lettura = tutto[int(START_S * SR): int((START_S + o.seconds) * SR)]
        scrivi(tmp / f"{persona}_lettura.wav", lettura)
        lettura_emb = Wsp.emb_audio(ricampiona(lettura, SR, 16000))
        cen = centroide([E.emb(f) for f in clip_persona(persona, "tenuto")])
        cen_w = centroide([Wsp.emb(f) for f in clip_persona(persona, "tenuto")])
        candidati = [("corta", tratti(lettura, 9.0)[0])] + [(f"t{k}", t) for k, t in enumerate(tratti(lettura, 12.0))]
        righe = {}
        for nome, (a, b) in candidati:
            wav, voce = tmp / f"{persona}_{nome}.wav", tmp / f"{persona}_{nome}.safetensors"
            scrivi(wav, lettura[a:b])
            tipico = coseno(Wsp.emb_audio(ricampiona(lettura[a:b], SR, 16000)), lettura_emb)
            try:
                run(["voice", str(wav), "-o", str(voce)])
            except RuntimeError as e:
                print(persona, nome, "refused:", str(e).strip().splitlines()[-1], flush=True)
                continue

            def dici(testo: str, seme: int) -> np.ndarray:
                f = tmp / "dici.wav"
                run(["say", "--voice", str(voce), "--seed", str(seme), "-o", str(f), testo])
                return leggi(f, SR)

            sonde = [dici(s, 7 + i) for i, s in enumerate(SONDE)]
            scelta = float(np.mean([coseno(Wsp.emb_audio(ricampiona(s, SR, 16000)), lettura_emb) for s in sonde]))
            per_seme = []
            prove = []
            for seme in SEMI:
                pp = [dici(f["testo"], seme + f["id"]) for f in frasi]
                per_seme.append(float(np.mean([coseno(E.emb_audio(ricampiona(p, SR, 16000)), cen) for p in pp])))
                prove += pp
            for k, p in enumerate(prove):
                scrivi(DATA / "audio" / "v5" / persona / nome / f"p{k}.wav", p)
            ecapa = float(np.mean(per_seme))
            wesp = float(np.mean([coseno(Wsp.emb_audio(ricampiona(p, SR, 16000)), cen_w) for p in prove]))
            riga = {"inizio_s": a / SR, "fine_s": b / SR, "sonde_wespeaker": scelta, "tipico_wespeaker": tipico,
                    "ecapa": ecapa, "ecapa_per_seme": per_seme, "wespeaker_tenuti": wesp}
            if Wh:
                e = n = 0
                for f, p in zip(frasi, prove[: len(frasi)]):
                    w = Wh.wer_frase(p, SR, " ".join(f["frasi_normalizzate"]))
                    e, n = e + w["errori"], n + w["parole"]
                riga["wer"] = e / n
            righe[nome] = riga
            print(persona, nome, f"{a / SR:.1f}-{b / SR:.1f}s", f"sonde {scelta:.3f}", f"tipico {tipico:.3f}", f"ECAPA {ecapa:.3f} {per_seme[0]:.3f}/{per_seme[1]:.3f}",
                  f"WeSp {wesp:.3f}", f"WER {100 * riga.get('wer', float('nan')):.1f}%", flush=True)
        dodici = {k: v for k, v in righe.items() if k.startswith("t")}
        scelto = max(dodici, key=lambda k: dodici[k]["sonde_wespeaker"])
        tipico = max(dodici, key=lambda k: dodici[k]["tipico_wespeaker"])
        oracolo = max(dodici, key=lambda k: dodici[k]["ecapa"])
        out[persona] = {
            "righe": righe,
            "corta": righe["corta"]["ecapa"],
            "prima12": righe["t0"]["ecapa"],
            "media": float(np.mean([v["ecapa"] for v in dodici.values()])),
            "peggiore": float(min(v["ecapa"] for v in dodici.values())),
            "scelta": dodici[scelto]["ecapa"], "scelto": scelto,
            "tipica": dodici[tipico]["ecapa"], "tipico": tipico,
            "oracolo": dodici[oracolo]["ecapa"], "oracolo_tratto": oracolo,
        }
        print(persona, {k: v for k, v in out[persona].items() if k != "righe"}, flush=True)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
