#!/usr/bin/env python3
"""Сведение звука серии 2: голос + мрачный фон (≈ −19 дБ к голосу) + редкие CC0-эффекты + свои синтезированные сигналы."""
import json, subprocess, re, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); EP = os.path.dirname(HERE)
CC0_1 = os.path.join(os.path.dirname(EP), 'ep01', 'sound', 'cc0'); CC0_2 = os.path.join(HERE, 'cc0')
SR = 48000
J = json.load(open(os.path.join(EP, 'voice', 'words.json'))); W, SEGS = J['words'], J['segs']
NS = len(SEGS)
lines = {}
for w in W: lines.setdefault(w['line'], []).append(w)
segS = lambda n: SEGS[n]['s']; segE = lambda n: SEGS[n]['e']; ws = lambda n, k: lines[n][k]['s']
cut = lambda n: 0 if n == 0 else (segE(NS - 1) + 0.8 if n >= NS else max(segE(n - 1) + 0.05, segS(n) - 0.25))
END_CARD = cut(NS); DUR = END_CARD + 3.0; N = int(SR * DUR)

def dec(name, af=None, ss=0.0, t=None):
    p = name if os.path.isabs(name) else (os.path.join(CC0_2, name + '.mp3') if os.path.exists(os.path.join(CC0_2, name + '.mp3')) else os.path.join(CC0_1, name + '.mp3'))
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(t)] if t else []) + ['-i', p, '-ac', '1', '-ar', str(SR)] + (['-af', af] if af else []) + ['-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).astype(np.float64)
def write(p, x):
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=st.tobytes())
def lufs(x):
    p = os.path.join(HERE, '_tmp.wav'); write(p, x)
    o = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(p)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
def env(pts):
    xs, ys = zip(*pts); return np.interp(np.arange(N) / SR, xs, ys)
def place(tr, clip, at, gain=1.0, fi=0.02, fo=0.15):
    clip = clip.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: clip[:a] *= np.linspace(0, 1, a)
    if b and b < len(clip): clip[-b:] *= np.linspace(1, 0, b)
    s = int(at * SR); e = min(N, s + len(clip)); tr[s:e] += clip[:e - s] * gain
def loop_to(x, n, xf=2.0):
    k = int(xf * SR); out = x.copy()
    while len(out) < n:
        r = np.linspace(0, 1, k); out[-k:] = out[-k:] * (1 - r) + x[:k] * r; out = np.concatenate([out, x[k:]])
    return out[:n]
def beep(freq, dur, vol=1.0):  # свой синтезированный сигнал (не чужой звук)
    t = np.arange(int(dur * SR)) / SR
    e = np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.02)
    return np.sin(2 * np.pi * freq * t) * e * vol

voice = np.zeros(N); v = dec(os.path.join(EP, 'voice', 'voice.wav')); voice[:min(N, len(v))] = v[:N]

COCK = (cut(11), cut(15))
drone = loop_to(dec('drone', af='lowpass=f=1800'), N)
cabin = np.zeros(N); c = dec('cabin', af='lowpass=f=300,lowpass=f=300', ss=60, t=DUR); cabin[:len(c)] = c[:N]
wind = loop_to(dec('wind', af='lowpass=f=900', ss=0.3, t=5.5), N, 1.5)
bed = drone * 0.55 + cabin * 1.6 + wind * 0.5 * env([(0, 0), (COCK[0], 0), (COCK[0] + 0.5, 1), (COCK[1], 1), (COCK[1] + 0.3, 0), (DUR, 0)])
bed *= env([(0, 1), (cut(13), 1), (ws(13, 4), 0.45), (segE(14), 0.45), (segE(14) + 0.6, 1), (cut(17), 1), (END_CARD, 1.8), (END_CARD + 0.02, 0.45), (DUR - 0.5, 0.4), (DUR, 0)])
bed *= 10 ** ((lufs(voice) - 19 - lufs(bed)) / 20)

fx = np.zeros(N)
static = dec('static', af='highpass=f=500')
place(fx, dec('hatch', ss=9.7, t=2.5), 0.0, 0.5, 0.01, 0.8)                         # люк скрипит дальше
place(fx, static[:int(0.3 * SR)], 0.2, 0.7, 0.003, 0.1)                              # щелчок рации в руке
place(fx, dec('rustle', t=1.6), cut(1) + 0.05, 0.6, 0.02, 0.4)                      # сумку поднимают
place(fx, dec('hatch', ss=3.8, t=1.2), cut(2) + 0.3, 0.5, 0.01, 0.4)                 # техник вылезает
place(fx, dec('heartbeat', ss=0.0, t=5.0), cut(4) - 0.2, 0.35, 0.02, 0.5)            # сердце: «Где мой папа?»
radio = 'highpass=f=350,lowpass=f=2800'
place(fx, dec('breath', af=radio, ss=0.3, t=3.0), cut(7), 0.3, 0.3, 0.6)             # вспоминает дыхание
place(fx, loop_to(static, int(3 * SR), 0.3), cut(7), 0.15, 0.3, 0.6)
for k in range(3): place(fx, beep(880, 0.18, 0.35), segS(9) + 0.1 + k * 0.45)        # сигнал «мало топлива»
L10 = lines[10]
for k in range(6): place(fx, beep([1209, 1336, 1477][k % 3], 0.09, 0.3), L10[0]['s'] + 0.1 + k * 0.17)  # кнопки кода
place(fx, dec('unlock'), L10[-1]['s'] - 0.15, 0.9, 0.003, 0.05)                      # замок щёлкнул
t0 = cut(11)
while t0 < cut(15) - 0.5: place(fx, beep(660, 0.12, 0.12), t0); t0 += 1.6           # тихий сигнал в кабине
place(fx, dec('heartbeat', ss=2.4, t=7.0), ws(13, 4) - 0.3, 0.45, 0.2, 1.0)          # огни: сердце
dl = segE(16) - cut(15) + 0.3
place(fx, loop_to(static, int(dl * SR), 0.3), cut(15), 0.35, 0.05, 0.1)               # эфир под голосом папы
place(fx, static[:int(0.2 * SR)], segE(16) + 0.1, 0.9, 0.003, 0.08)
place(fx, dec('rustle', ss=0.5, t=0.8), cut(17) + 0.3, 0.7, 0.01, 0.3)               # хватает за руку
place(fx, static[:int(0.25 * SR)], END_CARD, 0.7, 0.003, 0.1)
fx *= 10 ** ((lufs(voice) - 11 - lufs(fx)) / 20)

mix = voice + bed + fx; mix *= 0.5 / np.max(np.abs(mix))
write(os.path.join(HERE, 'mix_raw.wav'), mix)
print('voice', round(lufs(voice), 1), 'bed', round(lufs(bed), 1), 'fx', round(lufs(fx), 1), 'dur', round(DUR, 2))
