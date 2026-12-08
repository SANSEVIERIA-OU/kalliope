# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
"""#37 seguito (V-6, 8/12/2026): perché la voce propria si perde su domande, esclamazioni ed enfasi?

Il proprietario, dopo aver provato la 0.9: timbro ottimo, ma la voce «si perde un po' sulle domande, i punti esclamativi,
i testi enfatizzati in genere e perde di musicalità». Qui le misure, senza ascolto.

Cinque letture LibriVox (pubblico dominio, solo misura interna): le quattro di V-m (F1 Deledda, F2 Sighele, M1 Pirandello,
M2 Machiavelli) e Pinocchio (P, capitoli 1-3, pieni di dialoghi). Ogni lettura è tagliata in tratti di al più 12 s che
finiscono in una pausa (come V-5 e come il programma); Whisper small trascrive ogni tratto e conta «?» e «!»; Praat
(parselmouth) misura l'altezza della voce del tratto stesso. Per ogni lettura si prendono i tratti più e meno vari
(deviazione standard dell'altezza in semitoni) e quelli con domande; da ognuno il programma vero (`kalliope-cli voice`,
`say --voice`) fa una voce che dice le frasi di prova, con due semi. Giulia e Marco (Klein) dicono le stesse frasi.

Misure di ogni frase detta, in semitoni rispetto alla mediana della frase:
- `salita`: la media degli ultimi 250 ms con voce meno la mediana del resto (le domande sì/no in italiano salgono in fondo);
- `escursione`: 95° meno 5° percentile; `dev`: deviazione standard (la «musicalità»).
Le coppie con le stesse parole («Hai finito il lavoro?» / «Hai finito il lavoro.») dicono se il modello distingue la domanda
solo dal punto interrogativo, come deve fare chi ascolta in italiano.
Riferimento umano: nelle stesse letture, le frasi che Whisper chiude con «?» e con «.» (salita misurata allo stesso modo).

Scrive benchmarks/voce-propria/esiti/v6/prosodia.json. Uso:
  KALLIOPE_CLI=… KALLIOPE_POCKET_DIR=… KALLIOPE_MODEL_DIR=… KALLIOPE_ORT_LIB=… python -I v6_prosodia.py DATI
DATI contiene audio/*.mp3 (scaricati da archive.org) e riceve i file di lavoro.
"""
from __future__ import annotations

import concurrent.futures as cf
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import parselmouth
import soundfile as sf

SR = 24000
CLI = os.environ["KALLIOPE_CLI"]
ESITI = Path(__file__).resolve().parent.parent / "esiti" / "v6"
FONTI = {  # file, da quale secondo (le prime decine di secondi sono l'annuncio di LibriVox), quanti secondi, sesso
    "F1": (["cannealvento_01_deledda.mp3"], 240, 240, "f"),
    "F2": (["crisidellinfanzia_01_sighele.mp3"], 240, 240, "f"),
    "M1": (["mattiapascal_01_pirandello.mp3"], 240, 240, "m"),
    "M2": (["ilprincipe_01_machiavelli.mp3"], 240, 240, "m"),
    "P": (["pinocchio_01.mp3", "pinocchio_02.mp3", "pinocchio_03.mp3"], 25, 600, "m"),
}
DOMANDE = ["Mi sentite bene?", "Avete già visto il documento che vi ho mandato ieri?",
           "Possiamo spostare la riunione a giovedì?", "Vieni anche tu a cena stasera?"]
ESCLAMAZIONI = ["Che bella notizia, sono proprio contenta!", "Ma è fantastico!",
                "Attenzione, non è questo il file giusto!"]
AFFERMAZIONI = ["Ho letto il documento e sono d'accordo con la proposta.", "Domani mattina lavoro da casa."]
COPPIE = ["Hai finito il lavoro", "Vieni domani", "È tutto chiaro"]
FRASI = ([("domanda", t) for t in DOMANDE] + [("esclamazione", t) for t in ESCLAMAZIONI]
         + [("affermazione", t) for t in AFFERMAZIONI]
         + [(f"coppia?{i}", t + "?") for i, t in enumerate(COPPIE)] + [(f"coppia.{i}", t + ".") for i, t in enumerate(COPPIE)])
SEMI = (0, 1)


def decodifica(path: Path, da: float, durata: float) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(da), "-t", str(durata), "-i", str(path),
                          "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def tratti(a: np.ndarray, massimo: float = 12.0) -> list[tuple[int, int]]:
    """Come v5_timbro.py: tratti consecutivi di al più `massimo` s, tagliati nei 20 ms più silenziosi degli ultimi 2 s."""
    fr, out, inizio = 480, [], 0
    while len(a) - inizio > 8 * SR:
        fine = min(inizio + int(massimo * SR), len(a))
        if fine < len(a):
            da = fine - 2 * SR
            rms = [float(np.sqrt(np.mean(a[i:i + fr] ** 2))) for i in range(da, fine - fr, fr)]
            fine = da + int(np.argmin(rms)) * fr + fr // 2
        out.append((inizio, fine))
        inizio = fine
    return out


def altezza(a: np.ndarray, sesso: str) -> tuple[np.ndarray, np.ndarray]:
    """Tempi e altezza (Hz) dei fotogrammi con voce, Praat a 10 ms."""
    lo, hi = (100, 500) if sesso == "f" else (60, 300)
    p = parselmouth.Sound(a.astype(np.float64), SR).to_pitch_ac(time_step=0.01, pitch_floor=lo, pitch_ceiling=hi)
    f0 = p.selected_array["frequency"]
    t = p.xs()
    v = f0 > 0
    return t[v], f0[v]


def misura(a: np.ndarray, sesso: str) -> dict | None:
    t, f0 = altezza(a, sesso)
    if len(f0) < 20:
        return None
    st = 12 * np.log2(f0 / np.median(f0))
    fine = t >= t[-1] - 0.25
    resto = t < t[-1] - 0.25
    return {"salita": float(np.mean(st[fine]) - np.median(st[resto])) if resto.sum() >= 10 else None,
            "escursione": float(np.percentile(st, 95) - np.percentile(st, 5)),
            "dev": float(np.std(st))}


_whisper = None


def trascrivi(a: np.ndarray):
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel
        _whisper = WhisperModel("small", device="cpu", compute_type="int8")
    a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)  # Whisper vuole 16 kHz
    seg, _ = _whisper.transcribe(a16, language="it", word_timestamps=True, beam_size=5)
    return list(seg)


def frasi_umane(a: np.ndarray, sesso: str, segmenti) -> list[dict]:
    """Le frasi della lettura chiuse da «?» o «.» (per parola, coi tempi di Whisper): la salita della persona vera."""
    out, inizio = [], None
    for s in segmenti:
        for w in s.words:
            if inizio is None:
                inizio = w.start
            p = w.word.strip()
            if p.endswith(("?", ".", "!")):
                m = misura(a[int(inizio * SR):int((w.end + 0.05) * SR)], sesso)
                if m and m["salita"] is not None and w.end - inizio > 0.8:
                    out.append({"segno": p[-1], **m})
                inizio = None
    return out


def say(args: list[str]) -> None:
    r = subprocess.run([CLI, "say", *args], capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr)


def main():
    dati = Path(sys.argv[1])
    lavoro = dati / "lavoro"
    lavoro.mkdir(exist_ok=True)
    esiti = {"fonti": {}, "umani": {}, "voci": [], "klein": {}}
    lavori = []
    for nome, (files, da, durata, sesso) in FONTI.items():
        a = np.concatenate([decodifica(dati / "audio" / f, da, durata) for f in files])
        tutti = []
        for i, (s, e) in enumerate(tratti(a)):
            pezzo = a[s:e]
            seg = trascrivi(pezzo)
            testo = "".join(x.text for x in seg)
            m = misura(pezzo, sesso) or {}
            tutti.append({"i": i, "testo": testo.strip(), "domande": testo.count("?"), "esclamazioni": testo.count("!"),
                          "dev": m.get("dev"), "escursione": m.get("escursione")})
            esiti["umani"].setdefault(nome, []).extend(frasi_umane(pezzo, sesso, seg))
            sf.write(lavoro / f"{nome}-{i}.wav", pezzo, SR)
        validi = [x for x in tutti if x["dev"] is not None]
        per_dev = sorted(validi, key=lambda x: x["dev"])
        scelti = {per_dev[0]["i"], per_dev[1]["i"], per_dev[-1]["i"], per_dev[-2]["i"]}
        con_domande = sorted([x for x in validi if x["domande"]], key=lambda x: -x["domande"])
        scelti |= {x["i"] for x in con_domande[:2]}
        esiti["fonti"][nome] = {"tratti": tutti, "scelti": sorted(scelti), "sesso": sesso}
        for i in sorted(scelti):
            wav = lavoro / f"{nome}-{i}.wav"
            voce = lavoro / f"{nome}-{i}.safetensors"
            subprocess.run([CLI, "voice", str(wav), "-o", str(voce)], capture_output=True, check=True)
            for seme in SEMI:
                for k, (tipo, testo) in enumerate(FRASI):
                    lavori.append((nome, i, seme, k, tipo, testo, voce, lavoro / f"{nome}-{i}-s{seme}-{k}.wav"))
    print(f"{len(lavori)} frasi da dire", flush=True)

    def uno(l):
        nome, i, seme, k, tipo, testo, voce, out = l
        if not out.exists():
            say(["--voice", str(voce), "--seed", str(seme), "-o", str(out), testo])
        a, _ = sf.read(out, dtype="float32")
        return {"fonte": nome, "tratto": i, "seme": seme, "tipo": tipo, "testo": testo,
                **(misura(a, FONTI[nome][3]) or {})}

    with cf.ThreadPoolExecutor(6) as ex:
        esiti["voci"] = list(ex.map(uno, lavori))
    for parlante, sesso in (("Giulia", "f"), ("Marco", "m")):
        righe = []
        for k, (tipo, testo) in enumerate(FRASI):
            out = lavoro / f"klein-{parlante}-{k}.wav"
            if not out.exists():
                say(["--speaker", parlante, "-o", str(out), testo])
            a, _ = sf.read(out, dtype="float32")
            righe.append({"tipo": tipo, "testo": testo, **(misura(a, sesso) or {})})
        esiti["klein"][parlante] = righe
    ESITI.mkdir(parents=True, exist_ok=True)
    (ESITI / "prosodia.json").write_text(json.dumps(esiti, ensure_ascii=False, indent=1))
    print("scritto", ESITI / "prosodia.json")


if __name__ == "__main__":
    main()
