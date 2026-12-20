#!/usr/bin/env python3
"""Gera cinco efeitos curtos, originais e determinísticos para pontuar o primeiro gesto."""
import math
import random
import struct
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RATE = 48_000
DURATION = 0.72
PEAK = 0.16  # pico baixo; a fala do MP3 não recebe ganho, compressão ou corte.


def render(kind: str, seed: int) -> list[float]:
    rng = random.Random(seed)
    n = int(RATE * DURATION)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    out: list[float] = []
    phase = 0.0
    low = 0.0
    for i in range(n):
        t = i / RATE
        u = t / DURATION
        low += 0.045 * (noise[i] - low)
        if kind == "aviao":
            # Sopro curto com passagem de pressão e um click macio.
            freq = 240 - 145 * u
            phase += 2 * math.pi * freq / RATE
            env = math.sin(math.pi * min(1.0, u)) ** 1.25
            sample = 0.62 * low * env + 0.30 * math.sin(phase) * env
            sample += 0.20 * math.exp(-((t - 0.095) / 0.018) ** 2) * math.sin(2 * math.pi * 740 * t)
        elif kind == "estrelas":
            # Brilho cristalino de duas notas, sem som de alarme.
            env1 = math.exp(-t * 7.5)
            env2 = math.exp(-max(0.0, t - 0.055) * 5.8)
            sample = 0.56 * math.sin(2 * math.pi * 1_080 * t) * env1
            sample += 0.35 * math.sin(2 * math.pi * 1_620 * t + 0.4) * env2
            sample += 0.10 * low * math.exp(-t * 10)
        elif kind == "metal":
            # Um toque de colher amortecido, sem ataque estridente.
            env = math.exp(-t * 13)
            sample = env * (0.56 * math.sin(2 * math.pi * 1_140 * t)
                            + 0.30 * math.sin(2 * math.pi * 1_780 * t + 0.2)
                            + 0.14 * math.sin(2 * math.pi * 2_430 * t + 0.7))
        elif kind == "lagartixa":
            # Click orgânico + sucção bem curta, associado ao pé que adere.
            env = math.exp(-t * 20)
            glide = math.sin(2 * math.pi * (310 - 105 * u) * t)
            sample = 0.38 * math.sin(2 * math.pi * 520 * t) * env
            sample += 0.37 * low * math.exp(-t * 9)
            sample += 0.22 * glide * math.exp(-((t - 0.12) / 0.09) ** 2)
        elif kind == "gelo":
            # Ping claro de gelo/vidro com bolha líquida no corpo do som.
            env = math.exp(-t * 7.8)
            bubble = math.sin(2 * math.pi * (410 + 95 * math.sin(2 * math.pi * t)) * t)
            sample = 0.53 * math.sin(2 * math.pi * 1_280 * t) * env
            sample += 0.24 * math.sin(2 * math.pi * 1_940 * t + 0.3) * math.exp(-t * 11)
            sample += 0.22 * bubble * math.exp(-((t - 0.22) / 0.20) ** 2)
        else:
            raise ValueError(kind)
        # Fade de poucos milissegundos para não produzir clique de edição; cauda limpa.
        fade_in = min(1.0, t / 0.008)
        fade_out = min(1.0, max(0.0, (DURATION - t) / 0.075))
        out.append(sample * fade_in * fade_out)
    peak = max(abs(v) for v in out) or 1.0
    return [v * PEAK / peak for v in out]


def save(path: Path, samples: list[float]) -> None:
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(b"".join(struct.pack("<h", round(max(-1, min(1, s)) * 32767)) for s in samples))


for seed, kind in enumerate(("aviao", "estrelas", "metal", "lagartixa", "gelo"), 101):
    path = ROOT / f"hook-{kind}.wav"
    save(path, render(kind, seed))
    print(f"{path.name}: {DURATION:.2f}s, mono {RATE}Hz")
