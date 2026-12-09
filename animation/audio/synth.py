"""Процедурный звук «СОЛЬ»: библиотека синтеза + сборка дорожки по таймлайну.
Все звуки генерируются кодом (кроме голосов ElevenLabs)."""
import numpy as np, subprocess, wave, os
from scipy import signal

SR = 48000
R = np.random.default_rng(7)


def t_arr(dur):
    return np.arange(int(dur * SR)) / SR


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    sos = signal.butter(order, f, btype='low', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    sos = signal.butter(order, f, btype='high', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def noise(dur):
    return R.standard_normal(int(dur * SR))


def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.3):
    e = np.ones(n) * s; A, D, Rr = int(a * SR), int(d * SR), int(r * SR)
    A = min(A, n); e[:A] = np.linspace(0, 1, A)
    D = min(D, n - A); e[A:A + D] = np.linspace(1, s, D)
    Rr = min(Rr, n); e[n - Rr:] *= np.linspace(1, 0, Rr)
    return e


def reverb_ir(dur=2.5, damp=3.0, bright=6000):
    n = int(dur * SR); t = np.arange(n) / SR
    ir = R.standard_normal((2, n)) * np.exp(-damp * t)
    ir = np.stack([lp(ir[0], bright), lp(ir[1], bright)])
    ir[:, :int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
    return ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True))


def reverb(mono, ir, wet=0.4):
    L = signal.fftconvolve(mono, ir[0])[:len(mono)]; Rr = signal.fftconvolve(mono, ir[1])[:len(mono)]
    return np.stack([mono * (1 - wet) + L * wet, mono * (1 - wet) + Rr * wet])


def ks_pluck(freq, dur, bright=0.5):
    """Карплус-Стронг: «стеклянная арфа»."""
    n = int(dur * SR); N = int(SR / freq)
    buf = R.uniform(-1, 1, N) * bright + np.sin(np.linspace(0, 2 * np.pi, N)) * (1 - bright)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % N]
        buf[i % N] = 0.996 * 0.5 * (buf[i % N] + buf[(i + 1) % N])
    # стеклянный обертон
    t = np.arange(n) / SR
    out += 0.25 * np.sin(2 * np.pi * freq * 3.01 * t) * np.exp(-t * 3)
    return out


def bell(freq, dur, decay=2.0):
    t = t_arr(dur)
    parts = [(1, 1), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12)]
    return sum(a * np.sin(2 * np.pi * freq * k * t) * np.exp(-t * decay * (1 + k * 0.3)) for k, a in parts)


def pad(freqs, dur, cutoff=900, detune=0.004):
    t = t_arr(dur); x = np.zeros_like(t)
    for f in freqs:
        for d in (-detune, 0, detune):
            ph = R.uniform(0, 1)
            x += signal.sawtooth(2 * np.pi * f * (1 + d) * t + ph * 6.28) * 0.3
    x = lp(x, cutoff, 2)
    return x / (len(freqs) * 3)


def vocalise(notes, note_dur, vib=5.2, vib_depth=0.012):
    """Женский вокализ без слов: «а-а» через форманты."""
    out = []
    for f in notes:
        t = t_arr(note_dur)
        fm = f * (1 + vib_depth * np.sin(2 * np.pi * vib * t) * np.clip(t / 0.4, 0, 1))
        ph = 2 * np.pi * np.cumsum(fm) / SR
        src = sum((1 / k) * np.sin(k * ph) for k in range(1, 18))
        v = bp(src, 650, 1300, 2) * 1.0 + bp(src, 2600, 3300, 2) * 0.35 + lp(src, 400) * 0.6
        out.append(v * env_adsr(len(t), 0.25, 0.2, 0.85, 0.5))
    return np.concatenate(out)


def breath_curve(T, period=5.0):
    u = (T % period) / period
    return np.where(u < 0.4, 0.15 * (1 - u / 0.4), np.sin((u - 0.4) / 0.6 * np.pi))


def horn(dur, f=98):
    t = t_arr(dur); vib = 1 + 0.006 * np.sin(2 * np.pi * 4.5 * t)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = signal.sawtooth(ph) + 0.6 * signal.sawtooth(ph * 1.5) + 0.3 * signal.sawtooth(ph * 2)
    return lp(x, 700) * env_adsr(len(t), 0.6, 0.3, 0.8, 0.9)


def heartbeat():
    def thump(f, d):
        t = t_arr(d); return np.sin(2 * np.pi * f * t * (1 - 0.3 * t / d)) * np.exp(-t * 14) + lp(noise(d), 200) * 0.3 * np.exp(-t * 30)
    x = np.zeros(int(1.0 * SR)); a = thump(48, 0.5); b = thump(40, 0.6)
    x[:len(a)] += a; s = int(0.28 * SR); x[s:s + len(b)] += 0.8 * b[:len(x) - s]
    return x


def crunch(dur=0.18):
    n = noise(dur); t = t_arr(dur)
    return hp(n, 1500) * np.exp(-t * 25) * (R.uniform(0.5, 1, len(t)) > 0.6)


def glass_pings(dur, count, lo=2500, hi=7000):
    x = np.zeros(int(dur * SR))
    for _ in range(count):
        s = int(R.uniform(0, dur - 0.5) * SR); f = R.uniform(lo, hi); d = 0.6
        tt = t_arr(d); p = np.sin(2 * np.pi * f * tt) * np.exp(-tt * R.uniform(6, 14)) * R.uniform(0.2, 1)
        x[s:s + len(p)] += p[:len(x) - s]
    return x


def load_vo(path, gain=1.0):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float64) / 32768 * gain


class Track:
    def __init__(self, dur):
        self.x = np.zeros((2, int(dur * SR) + SR))

    def add(self, sig, at, gain=1.0, pan=0.0):
        s = int(at * SR)
        if sig.ndim == 1: sig = np.stack([sig * np.sqrt(0.5 * (1 - pan)), sig * np.sqrt(0.5 * (1 + pan))])
        e = min(self.x.shape[1], s + sig.shape[1]); self.x[:, s:e] += sig[:, :e - s] * gain

    def write(self, path, peak=-1.0):
        y = self.x / (np.abs(self.x).max() + 1e-9) * 10 ** (peak / 20)
        with wave.open(path, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((y.T * 32767).astype(np.int16).tobytes())
