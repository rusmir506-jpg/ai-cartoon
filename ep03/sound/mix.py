#!/usr/bin/env python3
"""Сведение звука серии 3: голос + мрачный фон (≈ −19 дБ к голосу) + редкие CC0-эффекты + свои синтезированные сигналы."""
import json, subprocess, re, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); EP = os.path.dirname(HERE)
CC0_1 = os.path.join(os.path.dirname(EP), 'ep01', 'sound', 'cc0'); CC0_2 = os.path.join(os.path.dirname(EP), 'ep02', 'sound', 'cc0')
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


def ck_env():
    pts=[(0,0)]
    for a_,b_ in [(cut(7),cut(8)),(cut(9),cut(11)),(cut(13),cut(15))]: pts+= [(a_,0),(a_+0.3,1),(b_-0.05,1),(b_+0.2,0)]
    return env(sorted(pts+[(DUR,0)]))
drone = loop_to(dec('drone', af='lowpass=f=1800'), N)
cabin = np.zeros(N); c = dec('cabin', af='lowpass=f=300,lowpass=f=300', ss=30, t=DUR); cabin[:len(c)] = c[:N]
wind = loop_to(dec('wind', af='lowpass=f=900', ss=0.3, t=5.5), N, 1.5)
dive = env([(0,0),(cut(9),0),(cut(11),1),(cut(13),1),(segE(13),0.3),(DUR,0.3)])
bed = drone * 0.55 + cabin * 1.6 * (1 + dive) + wind * 0.5 * ck_env() * (1 + dive)
bed *= env([(0, 1), (ws(13, 2), 1), (segE(13), 0.35), (segE(14) + 0.3, 0.6), (cut(17), 1), (END_CARD, 1.8), (END_CARD + 0.02, 0.45), (DUR - 0.5, 0.4), (DUR, 0)])
bed *= 10 ** ((lufs(voice) - 19 - lufs(bed)) / 20)

fx = np.zeros(N)
static = dec('static', af='highpass=f=500')
for n in (1, 6):                                                                        # эфир под ложным голосом
    place(fx, loop_to(static, int((segE(n) - segS(n) + 0.5) * SR), 0.3), segS(n) - 0.25, 0.35, 0.05, 0.1)
    place(fx, static[:int(0.2 * SR)], segE(n) + 0.1, 0.9, 0.003, 0.08)
place(fx, static[:int(0.3 * SR)], 0.1, 0.8, 0.003, 0.1)
place(fx, dec('rustle', t=1.6), cut(3) + 0.1, 0.6, 0.02, 0.4)                          # прижимает сумку
place(fx, dec('heartbeat', t=5.0), cut(4), 0.35, 0.02, 0.5)                            # «я никогда не вру»
place(fx, static[:int(0.2 * SR)], segS(5) - 0.15, 0.9, 0.003, 0.08)                     # нажимает «говорить»
t0 = cut(9) + 0.2
while t0 < cut(11): place(fx, beep(880, 0.12, 0.3), t0); t0 += 0.35                     # тревога: снижение
place(fx, static[:int(0.2 * SR)], segS(12) - 0.15, 0.9, 0.003, 0.08)
place(fx, static[:int(0.25 * SR)], segE(12) + 0.15, 1.0, 0.003, 0.08)                   # обрыв эфира
L13 = lines[13]; a13, b13 = L13[2]['s'], segE(13)
for k in range(22): place(fx, beep(90, 0.08, 0.6), a13 + (b13 - a13) * k / 22)          # огни гаснут
t0 = segS(15) - 0.2
while t0 < cut(17): place(fx, beep(1800, 0.06, 0.18), t0); t0 += 0.66                   # пищит в сумке
place(fx, dec('rustle', ss=0.3, t=1.8), cut(16) + 0.05, 0.7, 0.02, 0.4)                 # открывает сумку
place(fx, dec('heartbeat', ss=2.4, t=6.0), cut(17) - 0.2, 0.4, 0.1, 0.8)
place(fx, loop_to(static, int((segE(17) - segS(17) + 0.6) * SR), 0.3), segS(17) - 0.3, 0.15, 0.1, 0.1)
place(fx, static[:int(0.25 * SR)], END_CARD, 0.7, 0.003, 0.1)
fx *= 10 ** ((lufs(voice) - 11 - lufs(fx)) / 20)

mix = voice + bed + fx; mix *= 0.5 / np.max(np.abs(mix))
write(os.path.join(HERE, 'mix_raw.wav'), mix)
print('voice', round(lufs(voice), 1), 'bed', round(lufs(bed), 1), 'fx', round(lufs(fx), 1), 'dur', round(DUR, 2))
