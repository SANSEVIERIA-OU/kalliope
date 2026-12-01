# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
"""#37: does cleaning the recording bring the copy of the timbre closer?

Pocket TTS copies the recording's sound along with the voice («the audio quality of the sample is also
reproduced», Kyutai's README), and V-m measured how much a ruined reference costs. People record at
home: a room that echoes, a fan, a laptop microphone. Here two stretches of each LibriVox reader
(public domain, internal measure only; the same readings as v5_timbro.py) are ruined like a home
recording and then cleaned with DPDFNet (ceva-ip/DPDFNet, Apache-2.0, the 48 kHz models), and
Kalliope's own program makes a voice from each version and says the five test sentences with two seeds.

Conditions: «pulito» (as read), «stanza» (a room of RT60 0.5 s, the voice 1 m away, plus pink noise at
25 dB SNR), «rumore» (a fan-like brown noise at 12 dB SNR, no room), each as it is and cleaned
(«+d2» dpdfnet2_48khz_hr, «+d8» dpdfnet8_48khz_hr). Verdict: ECAPA against the held-out clips of
chapter B, WeSpeaker as a second judge, Whisper small on the first seed.

Writes esiti/v5/pulizia.json. Usage: python -I v5_pulizia.py [--people F1,F2,M1,M2]
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import numpy as np  # noqa: E402
from scipy.signal import fftconvolve, lfilter  # noqa: E402

from comune import DATA, ESITI, leggi, ricampiona, scrivi  # noqa: E402
from v5_timbro import FONTI, SEMI, START_S, SR, run, tratti  # noqa: E402

TRATTI = ("t1", "t3")


def rumore_rosa(n: int, rng) -> np.ndarray:
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    return lfilter(b, a, rng.standard_normal(n)).astype(np.float32)


def rumore_marrone(n: int, rng) -> np.ndarray:
    x = np.cumsum(rng.standard_normal(n)).astype(np.float32)
    x -= lfilter([1], [1, -0.999], x)  # no drift
    return x


def a_snr(voce: np.ndarray, rumore: np.ndarray, snr_db: float) -> np.ndarray:
    pv = np.mean(voce[np.abs(voce) > 0.01 * np.max(np.abs(voce))] ** 2)
    pn = np.mean(rumore ** 2)
    return voce + rumore * np.sqrt(pv / pn / 10 ** (snr_db / 10))


def stanza(a: np.ndarray, rng) -> np.ndarray:
    t = np.arange(int(0.6 * SR)) / SR
    rir = rng.standard_normal(len(t)) * np.exp(-6.9 * t / 0.5)  # RT60 0.5 s
    rir[: int(0.003 * SR)] = 0
    rir *= 0.35 / np.sqrt(np.sum(rir ** 2))  # reverberant energy against the direct sound at 1 m
    rir[0] = 1.0
    y = fftconvolve(a, rir)[: len(a)].astype(np.float32)
    y = a_snr(y, rumore_rosa(len(y), rng), 25)
    return y / max(1.0, float(np.max(np.abs(y))) / 0.9)


def ventola(a: np.ndarray, rng) -> np.ndarray:
    y = a_snr(a, rumore_marrone(len(a), rng), 12)
    return y / max(1.0, float(np.max(np.abs(y))) / 0.9)


def pulisci(a: np.ndarray, modello: str) -> np.ndarray:
    import dpdfnet
    y = dpdfnet.enhance(ricampiona(a, SR, 48000).astype(np.float32), sample_rate=48000, model=modello)
    return ricampiona(np.asarray(y, dtype=np.float32), 48000, SR)[: len(a)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--people", default="F1,F2,M1,M2")
    o = ap.parse_args()
    os.environ["OMP_NUM_THREADS"] = "2"
    from misure import Ecapa, WeSpeaker, Whisper, centroide, clip_persona, coseno
    frasi = json.loads((ESITI / "frasi.json").read_text())
    E, Wsp, Wh = Ecapa(2), WeSpeaker(2), Whisper(2)
    out_path = ESITI / "v5" / "pulizia.json"
    out = json.loads(out_path.read_text()) if out_path.exists() else {}
    tmp = Path(tempfile.mkdtemp(prefix="v5-pulizia-"))
    for persona in o.people.split(","):
        cartella, nome_mp3 = FONTI[persona].split("/")
        tutto = leggi(DATA / "scaricati" / f"librivox-{cartella}" / nome_mp3, SR)
        lettura = tutto[int(START_S * SR): int((START_S + 60) * SR)]
        cen = centroide([E.emb(f) for f in clip_persona(persona, "tenuto")])
        cen_w = centroide([Wsp.emb(f) for f in clip_persona(persona, "tenuto")])
        tt = dict((f"t{k}", t) for k, t in enumerate(tratti(lettura, 12.0)))
        for tratto in TRATTI:
            a, b = tt[tratto]
            pulito = lettura[a:b]
            rng = np.random.default_rng(37)
            versioni = {"pulito": pulito, "stanza": stanza(pulito, rng), "rumore": ventola(pulito, rng)}
            for base in list(versioni):
                versioni[f"{base}+d2"] = pulisci(versioni[base], "dpdfnet2_48khz_hr")
                versioni[f"{base}+d8"] = pulisci(versioni[base], "dpdfnet8_48khz_hr")
            for cond, audio in versioni.items():
                chiave = f"{persona}_{tratto}_{cond}"
                wav, voce = tmp / f"{chiave}.wav", tmp / f"{chiave}.safetensors"
                scrivi(wav, audio)
                scrivi(DATA / "audio" / "v5-pulizia" / persona / tratto / f"{cond}.wav", audio)
                run(["voice", str(wav), "-o", str(voce)])
                ecapa, wesp, e, n = [], [], 0, 0
                for seme in SEMI:
                    for f in frasi:
                        d = tmp / "dici.wav"
                        run(["say", "--voice", str(voce), "--seed", str(seme + f["id"]), "-o", str(d), f["testo"]])
                        p = leggi(d, SR)
                        p16 = ricampiona(p, SR, 16000)
                        ecapa.append(coseno(E.emb_audio(p16), cen))
                        wesp.append(coseno(Wsp.emb_audio(p16), cen_w))
                        if seme == SEMI[0]:
                            w = Wh.wer_frase(p, SR, " ".join(f["frasi_normalizzate"]))
                            e, n = e + w["errori"], n + w["parole"]
                out[chiave] = {"persona": persona, "tratto": tratto, "condizione": cond,
                               "ecapa": float(np.mean(ecapa)), "wespeaker": float(np.mean(wesp)), "wer": e / n}
                print(chiave, f"ECAPA {np.mean(ecapa):.3f}", f"WeSp {np.mean(wesp):.3f}", f"WER {100 * e / n:.1f}%",
                      flush=True)
                out_path.parent.mkdir(parents=True, exist_ok=True)
                out_path.write_text(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
