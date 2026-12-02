#!/usr/bin/env python3
"""Original music, sound design and final mix — all generated procedurally (no third-party samples).

  python3 scripts/audio.py music   # public/audio/music/<chapter>_<mood>.wav (one cue per chapter)
  python3 scripts/audio.py sfx     # public/audio/sfx_track.wav (whooshes, impacts, ice, crowd, stamps)
  python3 scripts/audio.py mix     # public/audio/mix.wav  (VO + ducked music + sfx, -16 LUFS)
  python3 scripts/audio.py intro   # public/audio/channel_intro.wav
  python3 scripts/audio.py all

Stems are kept separately (public/audio/stem_*.wav) so each layer can be re-balanced or replaced.
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
A = os.path.join(ROOT, "public/audio")
rng = np.random.default_rng(1966)

timing = json.load(open(os.path.join(ROOT, "src/data/timing.json")))
script = json.load(open(os.path.join(ROOT, "src/data/script.json")))
words = json.load(open(os.path.join(ROOT, "src/data/words.json")))

# ---------------------------------------------------------------- primitives

def t_(dur):
    return np.arange(int(dur * SR)) / SR

def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)

NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}

def nm(s):
    """'A2' -> midi number"""
    name, octv = s[:-1], int(s[-1])
    return 12 * (octv + 1) + NOTE[name]

def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR / 2 - 100) / (SR / 2), "low", output="sos"), x)

def hp(x, fc, order=2):
    return sosfilt(butter(order, fc / (SR / 2), "high", output="sos"), x)

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], "band", output="sos"), x)

def saw(f, t, harmonics=24):
    out = np.zeros_like(t)
    for k in range(1, harmonics + 1):
        if f * k > SR / 2.2:
            break
        out += np.sin(2 * np.pi * f * k * t) / k
    return out * 0.6

def env_adsr(n, a, d, s, r):
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n); e[:na] = np.linspace(0, 1, na)
    nd = min(nd, n - na); e[na:na + nd] = np.linspace(1, s, nd)
    if nr > 0 and nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e

def place(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]; i = 0
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * gain

def stereo(m, width=0.0):
    d = int(0.011 * SR)
    r = np.concatenate([np.zeros(d), m[:-d]]) if width else m
    return np.stack([m * (1 - width * 0.3) + r * width * 0.3, r * (1 - width * 0.3) + m * width * 0.3], 1)

_IR = {}
def reverb(x, decay=2.8, mix=0.3, tone=5000):
    key = (decay, tone)
    if key not in _IR:
        n = int(decay * SR)
        irs = []
        for _ in range(2):
            ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * (6.9 / decay))
            irs.append(lp(ir, tone) / np.sqrt(n) * 3)
        _IR[key] = irs
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    wet = np.stack([fftconvolve(x[:, c], _IR[key][c])[: len(x)] for c in range(2)], 1)
    return x * (1 - mix) + wet * mix

# ---------------------------------------------------------------- instruments

def pad(notes, dur, cutoff=1400, detune=0.006, attack=1.5, release=2.0, voices=3):
    t = t_(dur)
    out = np.zeros_like(t)
    for n in notes:
        f = midi(n)
        for v in range(voices):
            dt = 1 + detune * (v - (voices - 1) / 2)
            out += saw(f * dt, t + rng.random(), 16)
    out = lp(out / (len(notes) * voices), cutoff)
    return out * env_adsr(len(t), attack, 0.5, 0.9, release)

def pluck(n, dur=1.6, bright=1.0):
    t = t_(dur)
    f = midi(n)
    out = np.zeros_like(t)
    for k in range(1, 10):
        out += np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.6 + k * 1.1 / bright)) / k ** 1.2
    return out * env_adsr(len(t), 0.004, 0.1, 1, 0.2) * 0.6

def kick(dur=0.45, f0=120, f1=42, gain=1.0):
    t = t_(dur)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * gain

def tom(n=40, dur=0.9):
    t = t_(dur)
    f = midi(n) * (1 + 0.5 * np.exp(-t * 20))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5)
    hit = lp(rng.normal(0, 1, len(t)), 900) * np.exp(-t * 30) * 0.5
    return body + hit

def snare(dur=0.25):
    t = t_(dur)
    return bp(rng.normal(0, 1, len(t)), 900, 6000) * np.exp(-t * 18) * 0.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.3

def hat(dur=0.06, open_=False):
    t = t_(0.3 if open_ else dur)
    return hp(rng.normal(0, 1, len(t)), 7000) * np.exp(-t * (12 if open_ else 70)) * 0.25

def bass(n, dur, cutoff=500):
    t = t_(dur)
    return lp(saw(midi(n), t, 12), cutoff) * env_adsr(len(t), 0.005, 0.15, 0.7, 0.05)

def sub(n, dur):
    t = t_(dur)
    return np.sin(2 * np.pi * midi(n) * t) * env_adsr(len(t), 0.02, 0.2, 0.8, 0.1)

# ---------------------------------------------------------------- cue writers

def chords_loop(prog, bar, length):
    """yield (start, notes) cycling through progression"""
    t, i = 0.0, 0
    while t < length:
        yield t, prog[i % len(prog)]
        t += bar; i += 1

def tri(names):
    return [nm(x) for x in names.split()]

def cue_tension(L):
    out = np.zeros(int(L * SR))
    drone = pad([nm("A1"), nm("E2")], L, cutoff=420, attack=4, release=4, voices=4)
    place(out, drone, 0, 0.9)
    for st, ch in chords_loop([tri("A3 C4 E4 B4"), tri("F3 A3 C4 E4"), tri("D3 F3 A3 C4"), tri("E3 G#3 B3 D4")], 8.0, L):
        place(out, pad(ch, 9.5, cutoff=1100, attack=3, release=3), st, 0.55)
    beat = 60 / 62
    for k in range(int(L / beat)):  # heartbeat
        place(out, kick(0.5, 70, 38, 0.7), k * beat)
        place(out, kick(0.4, 60, 36, 0.4), k * beat + 0.28)
    t = t_(L)
    shimmer = sum(np.sin(2 * np.pi * midi(n) * t) for n in (nm("E6"), nm("B6"))) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t)) * 0.04
    out += shimmer
    return reverb(out, 3.5, 0.35)

def cue_calm(L):
    out = np.zeros(int(L * SR))
    bpm = 72; e = 60 / bpm / 2
    prog = [tri("D3 F3 A3 D4"), tri("A#2 D3 F3 A#3"), tri("F3 A3 C4 F4"), tri("C3 E3 G3 C4")]
    for st, ch in chords_loop(prog, e * 8, L):
        place(out, pad(ch, e * 8 + 1.5, cutoff=900, attack=1.2, release=1.5), st, 0.35)
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 12, ch[1] + 12, ch[2] + 12, ch[3] + 12]
        for k, n in enumerate(arp):
            place(out, pluck(n, 1.8), st + k * e, 0.32 if k % 4 == 0 else 0.22)
        place(out, sub(ch[0] - 12, e * 8), st, 0.25)
    return reverb(out, 2.6, 0.3)

def cue_epic(L):
    out = np.zeros(int(L * SR))
    bpm = 84; b = 60 / bpm
    prog = [tri("C3 D#3 G3 C4"), tri("G#2 C3 D#3 G#3"), tri("D#3 G3 A#3 D#4"), tri("A#2 D3 F3 A#3")]
    for i, (st, ch) in enumerate(chords_loop(prog, b * 4, L)):
        build = min(1.0, st / (L * 0.6))
        place(out, pad(ch, b * 4 + 1.2, cutoff=1200 + 1500 * build, attack=0.6, release=1.2, voices=4), st, 0.45)
        place(out, pad([ch[0] - 12, ch[0] - 5], b * 4 + 0.5, cutoff=700, attack=0.3, release=0.6), st, 0.35 * build + 0.1)  # brass-ish fifths
        for k in range(8):  # string ostinato
            place(out, lp(saw(midi(ch[k % 2 * 2] + 12), t_(b / 2 * 0.9), 10), 2200) * env_adsr(int(b / 2 * 0.9 * SR), 0.01, 0.1, 0.6, 0.05), st + k * b / 2, 0.12 + 0.1 * build)
        place(out, tom(36, 1.2), st, 0.9)
        place(out, tom(36, 1.2), st + b * 2, 0.7)
        if build > 0.4:
            place(out, tom(43, 0.8), st + b * 3.5, 0.5)
            place(out, tom(41, 0.8), st + b * 3.75, 0.5)
        place(out, sub(ch[0] - 12, b * 4), st, 0.35)
    return reverb(out, 3.0, 0.3)

def cue_luxury(L):
    out = np.zeros(int(L * SR))
    bpm = 88; b = 60 / bpm
    prog = [tri("F3 A3 C4 E4"), tri("E3 G3 B3 D4"), tri("D3 F3 A3 C4"), tri("C3 E3 G3 B3")]
    for st, ch in chords_loop(prog, b * 4, L):
        place(out, pad(ch, b * 4 + 1, cutoff=1600, attack=0.4, release=1.0), st, 0.3)
        for k in (0, 1.5, 2.5):
            for n in ch:
                place(out, pluck(n + 12, 1.2, bright=0.6), st + k * b, 0.09)
        for k in range(4):
            place(out, kick(0.35, 90, 45, 0.45), st + k * b)
            place(out, hat(), st + k * b + b / 2, 0.8)
        place(out, bass(ch[0] - 12, b * 1.5, 380), st, 0.4)
        place(out, bass(ch[0] - 12, b * 1.5, 380), st + b * 2, 0.35)
    return reverb(out, 2.0, 0.22)

def cue_sport(L):
    out = np.zeros(int(L * SR))
    bpm = 124; b = 60 / bpm
    prog = [tri("E3 G#3 B3 E4"), tri("C#3 E3 G#3 C#4"), tri("A2 C#3 E3 A3"), tri("B2 D#3 F#3 B3")]
    for i, (st, ch) in enumerate(chords_loop(prog, b * 4, L)):
        lvl = min(1.0, 0.5 + st / (L * 0.4))
        for k in range(4):
            place(out, kick(0.3, 140, 48, 1.0), st + k * b)
            if k % 2:
                place(out, snare(), st + k * b, 0.7 * lvl)
            for h in range(2):
                place(out, hat(open_=(h == 1 and k == 3)), st + k * b + h * b / 2, 0.9)
        for k in range(8):
            place(out, bass(ch[0] - 12 + (12 if k % 2 else 0), b / 2 * 0.9, 900), st + k * b / 2, 0.45)
        for k in (0, 1.5, 3):  # stabs
            place(out, lp(sum(saw(midi(n + 12), t_(0.25), 14) for n in ch[:3]), 3500) * env_adsr(int(0.25 * SR), 0.003, 0.1, 0.4, 0.08), st + k * b, 0.2 * lvl)
        place(out, pad(ch, b * 4 + 0.5, cutoff=2400, attack=0.2, release=0.5), st, 0.22)
        if st > L * 0.3:  # lead arpeggio
            for k in range(16):
                n = ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] + 24
                place(out, pluck(n, 0.5, 2.0), st + k * b / 4, 0.08)
    return reverb(out, 1.6, 0.18)

def cue_alarm(L):
    out = np.zeros(int(L * SR))
    bpm = 100; b = 60 / bpm
    prog = [tri("D3 F3 A3 D4"), tri("A#2 D3 F3 A#3"), tri("G2 A#2 D3 G3"), tri("A2 C#3 E3 A3")]
    for st, ch in chords_loop(prog, b * 4, L):
        place(out, pad(ch, b * 4 + 1.5, cutoff=900, attack=0.8, release=1.5, voices=4), st, 0.4)
        for k in range(16):
            place(out, bass(ch[0] - 12, b / 4 * 0.8, 600), st + k * b / 4, 0.22 + (0.1 if k % 4 == 0 else 0))
        for k in range(4):
            place(out, hat(0.03), st + k * b, 1.2)  # ticking
        place(out, kick(0.9, 60, 30, 0.8), st)
    t = t_(L)
    out += np.sin(2 * np.pi * midi(nm("G#5")) * t) * 0.015 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t))
    return reverb(out, 3.0, 0.3)

def cue_climax(L):
    out = np.zeros(int(L * SR))
    bpm = 96; b = 60 / bpm
    prog = [tri("E3 G3 B3 E4"), tri("C3 E3 G3 C4"), tri("G2 B2 D3 G3"), tri("D3 F#3 A3 D4"), tri("E3 G3 B3 E4"), tri("C3 E3 G3 C4"), tri("A2 C3 E3 A3"), tri("B2 D#3 F#3 B3")]
    for i, (st, ch) in enumerate(chords_loop(prog, b * 4, L)):
        build = min(1.0, st / (L * 0.8))
        place(out, pad(ch, b * 4 + 1, cutoff=900 + 2000 * build, attack=0.4, release=1.0, voices=4), st, 0.42)
        for k in range(8):
            place(out, lp(saw(midi(ch[(k % 3)] + 12), t_(b / 2 * 0.85), 10), 1800 + 1500 * build) * env_adsr(int(b / 2 * 0.85 * SR), 0.005, 0.08, 0.5, 0.04), st + k * b / 2, 0.12 + 0.08 * build)
        place(out, tom(36, 1.0), st, 0.9)
        place(out, tom(36, 1.0), st + b * 2.5, 0.6 + 0.3 * build)
        if build > 0.3:
            place(out, snare(), st + b, 0.35 * build); place(out, snare(), st + b * 3, 0.35 * build)
        place(out, sub(ch[0] - 12, b * 4), st, 0.35)
        if i % 4 == 3:  # riser into each phrase
            n = int(b * 4 * SR)
            tt = np.arange(n) / SR
            rs = bp(rng.normal(0, 1, n), 800, 6000) * np.linspace(0, 1, n) ** 2 * 0.12
            place(out, rs, st)
    return reverb(out, 3.0, 0.3)

def cue_finale(L):
    out = np.zeros(int(L * SR))
    bpm = 64; b = 60 / bpm
    prog = [tri("A2 C3 E3 A3"), tri("F2 A2 C3 F3"), tri("C3 E3 G3 C4"), tri("G2 B2 D3 G3")]
    melody = ["E5", "D5", "C5", "B4", "C5", "A4", "G4", "A4", "E5", "F5", "E5", "D5", "C5", "B4", "A4", "A4"]
    for i, (st, ch) in enumerate(chords_loop(prog, b * 4, L)):
        place(out, pad(ch, b * 4 + 2, cutoff=1300, attack=1.5, release=2.0), st, 0.38)
        place(out, pluck(ch[0] - 12 + 12, 3.0, 0.7), st, 0.3)
        for k in range(4):
            place(out, pluck(ch[1 + k % 3] + 12, 2.4, 0.8), st + k * b, 0.13)
        m = melody[(i * 2) % len(melody)], melody[(i * 2 + 1) % len(melody)]
        place(out, pluck(nm(m[0]), 3.0, 1.2), st, 0.28)
        place(out, pluck(nm(m[1]), 3.0, 1.2), st + b * 2, 0.24)
    return reverb(out, 4.0, 0.38)

MOODS = {"tension": cue_tension, "calm": cue_calm, "epic": cue_epic, "luxury": cue_luxury, "sport": cue_sport,
         "alarm": cue_alarm, "climax": cue_climax, "finale": cue_finale}

def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    x = np.asarray(x, dtype=np.float32)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    import soundfile as sf
    sf.write(path, x, SR, subtype="PCM_16")

def read(path):
    import soundfile as sf
    x, sr = sf.read(path, always_2d=True)
    if sr != SR:
        import librosa
        x = np.stack([librosa.resample(x[:, c], orig_sr=sr, target_sr=SR) for c in range(x.shape[1])], 1)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, 1)
    return x

def normalize_peak(x, peak=0.89):
    m = np.max(np.abs(x)) or 1
    return x * (peak / m)

# ---------------------------------------------------------------- music

def build_music():
    for ch, meta in zip(timing["chapters"], script["chapters"]):
        L = ch["end"] - ch["start"] + 4.0
        x = MOODS[meta["music"]](L)
        x = stereo(x, 0.6) if x.ndim == 1 else x
        fade = int(1.5 * SR)
        x[-fade:] *= np.linspace(1, 0, fade)[:, None]
        write(os.path.join(A, "music", f"{ch['id']}_{meta['music']}.wav"), normalize_peak(x, 0.8))
        print("music", ch["id"], meta["music"], f"{L:.1f}s", flush=True)

# ---------------------------------------------------------------- sfx

def whoosh(dur=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.normal(0, 1, n)
    e = np.sin(np.pi * t / dur) ** 2
    lo = bp(noise, 300, 2500) * e
    return lo * 0.35

def impact():
    t = t_(3.0)
    boom = kick(3.0, 90, 28, 1.0) * np.exp(-t * 0.8)
    crack = lp(rng.normal(0, 1, len(t)), 2500) * np.exp(-t * 9) * 0.5
    return reverb(boom + crack, 3.0, 0.35)[:, 0]

def riser(dur=2.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.normal(0, 1, n)
    out = np.zeros(n)
    for i in range(0, n, 2048):  # stepped band sweep
        k = i / n
        seg = noise[i:i + 2048]
        out[i:i + len(seg)] = bp(seg, 300 + 4000 * k, 800 + 7000 * k)[: len(seg)]
    tone = np.sin(2 * np.pi * np.cumsum(200 + 600 * (t / dur) ** 2) / SR) * 0.15
    return (out * 0.3 + tone) * (t / dur) ** 2

def ice(dur=2.5):
    n = int(dur * SR)
    out = np.zeros(n)
    for _ in range(60):
        at = rng.random() * (dur - 0.1)
        tt = t_(0.08)
        f = 3000 + rng.random() * 6000
        out[int(at * SR):int(at * SR) + len(tt)] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 60) * rng.random() * 0.3
    sh = bp(rng.normal(0, 1, n), 6000, 14000) * np.sin(np.pi * np.arange(n) / n) * 0.05
    return reverb(out + sh, 2.0, 0.4)[:, 0]

def stamp_sfx():
    t = t_(0.6)
    return lp(rng.normal(0, 1, len(t)), 1200) * np.exp(-t * 25) * 0.9 + kick(0.6, 110, 50, 0.8)

def crowd(dur=6.0):
    n = int(dur * SR)
    x = rng.normal(0, 1, n)
    x = bp(x, 250, 3000) + 0.4 * bp(rng.normal(0, 1, n), 1000, 5000)
    t = np.arange(n) / SR
    e = np.minimum(1, t / 0.6) * np.exp(-np.maximum(0, t - 2.5) * 0.8)
    mod = 1 + 0.25 * np.sin(2 * np.pi * 1.7 * t) * np.sin(2 * np.pi * 0.3 * t)
    return reverb(x * e * mod * 0.25, 2.5, 0.5)[:, 0]

def tick():
    t = t_(0.05)
    return hp(rng.normal(0, 1, len(t)), 3000) * np.exp(-t * 120) * 0.5

def cue_time(seg, prefix, nth=0):
    """absolute time (s) when narrator says word starting with prefix in segment seg"""
    import re
    norm = lambda s: re.sub(r"[^a-zа-я0-9]", "", s.lower().replace("ё", "е"))
    p = norm(prefix)
    k = 0
    for w in words.get(seg["id"], []):
        if norm(w["w"]).startswith(p):
            if k == nth:
                return seg["voStart"] + w["s"]
            k += 1
    return seg["voStart"] + seg["voDur"] * 0.5

def build_sfx(total):
    out = np.zeros(int((total + 4) * SR))
    segs = {s["id"]: s for c in timing["chapters"] for s in c["segments"]}
    for ci, ch in enumerate(timing["chapters"]):
        if ch["card"] > 0:
            place(out, riser(1.6), ch["start"] - 1.6, 0.35)
            place(out, impact(), ch["start"] + (1.9 if ci == 1 else 0.05), 0.55)
            if ci == 1:
                place(out, impact(), ch["start"] + 0.05, 0.4)
        for si, s in enumerate(ch["segments"]):
            if si > 0:
                place(out, whoosh(0.9), s["sceneStart"] - 0.45, 0.45)
    s01 = segs["s01"]
    place(out, riser(2.0), max(0, s01["voStart"] - 2.0), 0.4)
    place(out, impact(), s01["voStart"] - 0.1, 0.6)
    for sid in ("s28", "s29", "s31", "s42"):
        place(out, ice(2.5), segs[sid]["sceneStart"] + 1.0, 0.6)
    for sid, word in (("s13", "отклонил"), ("s36", "Перевода"), ("s31", "остаются")):
        place(out, stamp_sfx(), cue_time(segs[sid], word), 0.7)
    place(out, crowd(7.0), cue_time(segs["s24"], "Дрогбы") + 0.2, 0.55)
    place(out, crowd(6.0), cue_time(segs["s25"], "Порту") + 0.4, 0.45)
    place(out, crowd(5.0), cue_time(segs["s22"], "чемпионом"), 0.3)
    s36 = segs["s36"]
    for k in range(int((s36["voStart"] - s36["sceneStart"]) / 0.5) + 4):
        place(out, tick(), s36["sceneStart"] + k * 0.5, 0.5)
    for k in range(int(segs["s35"]["voDur"] / 1.0)):
        place(out, tick(), segs["s35"]["voStart"] + k * 1.0, 0.25)
    return out

# ---------------------------------------------------------------- mix

def lufs_normalize(path_in, path_out, target=-16):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path_in, "-af",
                    f"loudnorm=I={target}:TP=-1.5:LRA=11", "-ar", str(SR), path_out], check=True)

def build_mix():
    total = timing["totalSec"]
    N = int((total + 1) * SR)
    vo = np.zeros((N, 2))
    for ch in timing["chapters"]:
        for s in ch["segments"]:
            x = read(os.path.join(A, "vo", f"{s['id']}.wav"))
            place(vo, x, s["voStart"])
    music = np.zeros((N, 2))
    for ch, meta in zip(timing["chapters"], script["chapters"]):
        x = read(os.path.join(A, "music", f"{ch['id']}_{meta['music']}.wav"))
        fin = int(1.2 * SR)
        x[:fin] *= np.linspace(0, 1, fin)[:, None]
        place(music, x, max(0, ch["start"] - 0.6))
    # side-chain style ducking from VO envelope
    env = np.abs(vo[:, 0])
    win = int(0.25 * SR)
    env = np.convolve(env, np.ones(win) / win, mode="same")
    active = np.clip(env / (np.percentile(env[env > 1e-4], 50) + 1e-9), 0, 1)
    att = int(0.08 * SR); rel = int(0.6 * SR)
    sm = np.zeros_like(active); acc = 0.0
    for i in range(0, len(active), 256):  # block-wise attack/release smoothing
        target = active[i:i + 256].max()
        coef = 256 / att if target > acc else 256 / rel
        acc += (target - acc) * min(1, coef)
        sm[i:i + 256] = acc
    duck = 10 ** (-9.5 * sm / 20)
    music *= duck[:, None]
    sfx = read(os.path.join(A, "stem_sfx.wav"))[:N]
    sfx = np.pad(sfx, ((0, N - len(sfx)), (0, 0)))
    write(os.path.join(A, "stem_vo.wav"), vo)
    write(os.path.join(A, "stem_music_ducked.wav"), normalize_peak(music, 0.9))
    mix = vo * 1.0 + music * 0.60 + sfx * 0.60
    mix = np.tanh(mix * 1.1) / 1.1  # soft clip safety
    tmp = os.path.join(A, "_mix_raw.wav")
    write(tmp, mix)
    lufs_normalize(tmp, os.path.join(A, "mix.wav"))
    os.remove(tmp)
    print("mix written", f"{total:.1f}s")

def build_intro():
    L = 6.0
    out = np.zeros(int(L * SR))
    place(out, riser(1.8), 0.0, 0.4)
    place(out, impact(), 1.6, 0.7)
    for k, n in enumerate(["A3", "E4", "A4", "C5", "E5"]):
        place(out, pluck(nm(n), 3.0, 1.0), 1.7 + k * 0.12, 0.3)
    place(out, pad(tri("A2 E3 A3 C4 E4"), 4.4, cutoff=1500, attack=0.3, release=2.0), 1.6, 0.5)
    x = reverb(out, 3.0, 0.35)
    x[-int(1.0 * SR):] *= np.linspace(1, 0, int(1.0 * SR))[:, None]
    write(os.path.join(A, "_intro_raw.wav"), normalize_peak(x, 0.8))
    lufs_normalize(os.path.join(A, "_intro_raw.wav"), os.path.join(A, "channel_intro.wav"), -16)
    os.remove(os.path.join(A, "_intro_raw.wav"))

if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    if what in ("music", "all"):
        build_music()
    if what in ("sfx", "all"):
        write(os.path.join(A, "stem_sfx.wav"), np.clip(build_sfx(timing["totalSec"]), -1, 1))
        print("sfx written")
    if what in ("mix", "all"):
        build_mix()
    if what in ("intro", "all"):
        build_intro()
