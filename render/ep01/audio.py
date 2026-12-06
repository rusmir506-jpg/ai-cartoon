"""Звук серии: озвучка + синтез SFX + лейтмотивы + сведение -> build/audio.wav"""
import json, os, wave
import numpy as np
from scipy import signal
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "build/timeline.json")))
VO = json.load(open(os.path.join(HERE, "build/vo.json")))
TOTAL = TL[-1]["start"] + TL[-1]["dur"]
N = int(TOTAL*SR) + SR
rng = np.random.RandomState(1)
def T(d): return np.arange(int(d*SR))/SR
def env(n, a=0.01, r=0.1):
    e = np.ones(n); na, nr = max(1, int(a*SR)), max(1, int(r*SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def bp(x, lo, hi, o=2): b, a = signal.butter(o, [lo/(SR/2), min(hi/(SR/2), 0.99)], "band"); return signal.lfilter(b, a, x)
def lp(x, f, o=2): b, a = signal.butter(o, f/(SR/2), "low"); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f/(SR/2), "high"); return signal.lfilter(b, a, x)
def noise(d): return rng.randn(int(d*SR))
def tone(f, d, harm=(1,), dec=0.0, vib=0.0):
    t = T(d); ph = 2*np.pi*f*t + (vib*np.sin(2*np.pi*5*t) if vib else 0)
    y = sum(h*np.sin((i+1)*ph) for i, h in enumerate(harm))
    return y*(np.exp(-dec*t) if dec else 1)
def reverb(x, rt=1.2, mix=0.25):
    ir = rng.randn(int(rt*SR))*np.exp(-6*T(rt)/rt); ir = lp(ir, 5000)
    w = signal.fftconvolve(x, ir)[:len(x)]; w /= (np.abs(w).max() + 1e-9)/max(1e-9, np.abs(x).max())
    return x*(1-mix) + w*mix
NOTE = lambda n: 440*2**((n-69)/12)
def m(name):  # 'A4' -> midi
    names = {"C":0,"C#":1,"Db":1,"D":2,"Eb":3,"E":4,"F":5,"F#":6,"G":7,"Ab":8,"A":9,"Bb":10,"B":11}
    return names[name[:-1]] + 12*(int(name[-1])+1)

# ---------------- SFX ----------------
def A(*xs):
    n=max(len(x) for x in xs); o=np.zeros(n)
    for x in xs: o[:len(x)]+=x
    return o
def bell(f, d=1.2): return tone(f, d, (1, 0.3, 0.15), dec=4)*env(int(d*SR), 0.002, 0.2)
def ding(): a = np.zeros(int(1.2*SR)); b1 = bell(NOTE(88), 1.0)*0.6; b2 = bell(NOTE(91), 1.0)*0.6; a[:len(b1)] += b1; s = int(0.11*SR); a[s:s+len(b2)] += b2[:len(a)-s]; return a
def click(d=0.03, f=3000): return bp(noise(d), f*0.6, f*1.6)*env(int(d*SR), 0.001, d*0.8)*0.8
def hiss(d=0.9): x = bp(noise(d), 1800, 7000); e = np.exp(-T(d)*3.5); e[:int(0.03*SR)] *= np.linspace(0, 1, int(0.03*SR)); return x*e*0.5
def thump(d=0.25, f=70): return tone(f, d, (1, 0.3), dec=14)*0.9
def whoosh(d=0.7, up=True):
    x = noise(d); out = np.zeros_like(x); seg_ = len(x)//20
    for i in range(20):
        fc = 300 + (i if up else 20 - i)*300; out[i*seg_:(i+1)*seg_] = bp(x[i*seg_:(i+1)*seg_], fc, fc*2.5)
    return out*np.hanning(len(x))*0.6
def glitch(d=0.35):
    x = noise(d)*np.repeat(rng.rand(int(d*40)+1) > 0.4, SR//40 + 1)[:int(d*SR)]
    return np.round(bp(x, 400, 6000)*4)/4*0.35
def sweep(f0, f1, d=0.8):
    t = T(d); f = np.linspace(f0, f1, len(t)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2)*0.35
def steps(n=4, gap=0.45):
    a = np.zeros(int((n*gap + 0.3)*SR))
    for i in range(n):
        s = lp(noise(0.12), 900)*np.exp(-T(0.12)*30) + bp(noise(0.12), 2000, 6000)*np.exp(-T(0.12)*40)*0.3
        o = int(i*gap*SR); a[o:o+len(s)] += s*0.7
    return a
def brake(): d = 1.3; return (bp(noise(d), 2500, 3500)*0.15 + tone(2900, d)*0.05)*np.linspace(1, 0, int(d*SR)) + lp(noise(d), 300)*0.2*env(int(d*SR), 0.05, 0.6)
def purr(d=1.6): return lp(noise(d), 300)*(0.5 + 0.5*np.sin(2*np.pi*24*T(d)))*env(int(d*SR), 0.2, 0.4)*0.5
def engine(d=3.0, rise=True):
    t = T(d); f = 45 + (np.linspace(0, 25, len(t)) if rise else np.linspace(25, 0, len(t)))
    y = np.sin(2*np.pi*np.cumsum(f)/SR) + 0.4*np.sign(np.sin(2*np.pi*np.cumsum(2*f)/SR))
    return lp(y, 400)*0.25*env(len(t), 0.5, 0.8)
def radio_music(d=2.0):
    y = sum(tone(NOTE(n), d, (1, 0.5, 0.3)) for n in (60, 64, 67))*0.15
    y += np.sign(np.sin(2*np.pi*2*T(d)))*bp(noise(d), 3000, 6000)*0.03
    return bp(y, 400, 3000)*env(int(d*SR), 0.01, 0.5)
def whistle():
    a = []
    for f, d in [(880, 0.4), (830, 0.3), (990, 0.5), (900, 0.3), (760, 0.6), (850, 0.5)]:
        a.append(tone(f*0.98, d, (1, 0.05), vib=6)*env(int(d*SR), 0.05, 0.08)*0.25)
    return np.concatenate(a) + bp(noise(sum(len(x) for x in a)/SR), 2000, 5000)*0.02
def ticks(n, gap=1.0, cres=False):
    a = np.zeros(int((n*gap + 0.2)*SR))
    for i in range(n):
        c = click(0.02, 4000)*(0.3 + (0.7*i/n if cres else 0.4)); o = int(i*gap*SR); a[o:o+len(c)] += c
    return a
def chimes(n=8): 
    a = np.zeros(int((n*0.35 + 1.5)*SR))
    for i in range(n):
        b = bell(NOTE(84 + [0, 4, 7, 12, 7, 4, 9, 12][i % 8]), 1.2)*0.18; o = int(i*0.35*SR); a[o:o+len(b)] += b
    return a
def flash_cry():
    h = hiss(0.6)[::-1]; d = 0.6; t = T(d)
    cry = np.sin(2*np.pi*np.cumsum(500 + 120*np.sin(2*np.pi*3*t))/SR)*0.08*env(len(t), 0.05, 0.2)
    return reverb(lp(h*0.6 + cry, 2500), 1.5, 0.5)

SFX = {
 "ding": (ding, 0.55, 0), "ding_ear": (ding, 0.9, -1), "doors": (lambda: hiss(0.9) + np.pad(thump(), (int(0.75*SR), 0))[:int(0.9*SR)], 0.5, 0),
 "brake": (brake, 0.4, 0), "pocket": (lambda: bp(noise(0.3), 1500, 6000)*env(int(0.3*SR), 0.02, 0.2)*0.3, 0.6, 0),
 "purr": (purr, 0.5, 0), "radio_click": (lambda: click(0.04, 1500), 0.7, 0), "radio_music": (lambda: radio_music(1.9), 0.4, 0),
 "watch_snap": (lambda: A(click(0.05, 3500), bell(2600, 0.3)*0.2), 0.8, 0), "punch": (lambda: A(click(0.05, 2000), thump(0.15, 120)*0.4), 0.7, 0),
 "pen": (lambda: bp(noise(1.4), 3000, 8000)*(0.5 + 0.5*np.sin(2*np.pi*7*T(1.4)))*0.15, 0.5, 0),
 "paper": (lambda: bp(noise(0.35), 1000, 5000)*env(int(0.35*SR), 0.02, 0.2)*0.4, 0.5, 0),
 "page": (lambda: whoosh(0.45, True)*0.6, 0.4, 0), "bus_arrive": (lambda: engine(3.5, False) + np.pad(brake(), (int(2.2*SR), 0))[:int(3.5*SR)], 0.6, 0),
 "validator": (lambda: np.concatenate([tone(1200, 0.08), np.zeros(int(0.05*SR)), tone(1600, 0.1)])*0.25, 0.6, 0),
 "glitch": (glitch, 0.6, 0), "whoosh": (whoosh, 0.6, 0), "land": (lambda: thump(0.3, 60), 0.8, 0), "swipe": (lambda: whoosh(0.3)*0.7, 0.5, 0),
 "tick_soft": (lambda: click(0.02, 4000), 0.5, 0), "tick_loud": (lambda: ticks(5, 0.95, True), 0.9, 0), "tick_late": (lambda: click(0.03, 3800), 1.0, 0),
 "holo": (lambda: tone(220, 2.5, (1, 0.5, 0.25), vib=3)*0.08*env(int(2.5*SR), 0.5, 1.0), 0.6, 0), "snap": (lambda: bp(noise(0.05), 1500, 5000)*np.exp(-T(0.05)*80), 0.9, 0),
 "spark_down": (lambda: sweep(2200, 600), 0.6, 0), "spark_up": (lambda: sweep(900, 2600), 0.6, 0), "taxi_go": (lambda: engine(2.2, True), 0.6, 0),
 "whistle": (whistle, 0.6, 0), "radio_up": (lambda: radio_music(1.6), 0.6, 0), "sparks": (chimes, 0.5, 0),
 "steps": (steps, 0.5, 0), "wind": (lambda: bp(noise(1.6), 300, 1500)*np.hanning(int(1.6*SR))*0.4, 0.5, 0), "flash_cry": (flash_cry, 0.7, 0),
 "splash": (lambda: lp(noise(0.5), 2500)*np.exp(-T(0.5)*8)*0.6, 0.7, 0), "door_soft": (lambda: lp(noise(0.5), 800)*np.hanning(int(0.5*SR))*0.2, 0.4, 0),
 "porcelain": (lambda: A(bell(2400, 0.6)*0.5, bell(3100, 0.5)*0.3), 0.5, 0), "steps_soft": (lambda: steps(4, 0.6)*0.5, 0.4, 0),
 "card_slide": (lambda: bp(noise(1.6), 2000, 7000)*np.hanning(int(1.6*SR))*0.15, 0.5, 0), "lenta": (lambda: whoosh(1.2, True), 0.4, 0),
}

L = np.zeros((N, 2)); MUS = np.zeros((N, 2)); VOX = np.zeros(N)
def put(buf, x, t, gain=1.0, pan=0.0):
    i = int(t*SR); x = x[:max(0, len(buf) - i)]
    if buf.ndim == 1: buf[i:i+len(x)] += x*gain
    else:
        buf[i:i+len(x), 0] += x*gain*min(1, 1 - pan); buf[i:i+len(x), 1] += x*gain*min(1, 1 + pan)

# ---------------- атмосферы ----------------
def bed(kind, d):
    if kind == "bus": return lp(noise(d), 180)*0.25 + tone(55, d, (1, 0.5))*0.05 + hp(lp(noise(d), 4000), 1200)*0.05
    if kind == "rain": return hp(lp(noise(d), 9000), 700)*0.12 + lp(noise(d), 400)*0.05
    if kind == "rain_soft": return hp(lp(noise(d), 7000), 900)*0.06
    if kind == "fridge": return (tone(100, d, (1, 0.4, 0.2)))*0.03 + lp(noise(d), 200)*0.03
    if kind == "lenta": return hp(noise(d), 4000)*0.015
    return np.zeros(int(d*SR))
def amb_for(id_):
    major = id_.split(".")[0]
    if id_ in ("1.06",): return "rain"
    if major in ("1", "2", "4", "5", "6", "7"): return "bus"
    if id_ in ("3.01", "3.02", "3.03"): return "fridge"
    if major == "3": return "rain"
    if major == "8": return "rain_soft" if id_ != "8.06" else None
    if id_ == "9.01": return "lenta"
    return None
for sh in TL:
    k = amb_for(sh["id"])
    if k:
        x = bed(k, sh["dur"] + 0.1); fade = min(int(0.05*SR), len(x)//2)
        x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
        put(L, x, sh["start"], 1.0)
    for name, off in sh["sfx"]:
        if name in SFX:
            fn, g, pan = SFX[name]; put(L, fn(), sh["start"] + off, g, pan)

# ---------------- озвучка ----------------
def load(vid):
    with wave.open(os.path.join(HERE, "build/vo", vid + ".wav")) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
for sh in TL:
    bus_scene = sh["id"].split(".")[0] in ("1", "2", "4", "5", "6", "7")
    for vid, st, en in sh["placed"]:
        x = load(vid)[:int((en - st)*SR)]
        who = VO[vid]["who"]
        if who == "Пинг": x = np.round(bp(x, 300, 6000)*512)/512*1.3
        if who == "Тихон" and bus_scene: x = reverb(x, 0.5, 0.12)
        if who == "Лада": x = x*1.1
        x = x/(np.abs(x).max() + 1e-9)*0.7
        f = min(int(0.02*SR), len(x)//2); x[-f:] *= np.linspace(1, 0, f)
        put(VOX, x, st)

# ---------------- музыка ----------------
BEAT = 60/88
def pluck(f, d=0.6): return tone(f, d, (1, 0.4, 0.2), dec=6)*env(int(d*SR), 0.003, 0.1)
def horn(f, d): return lp(tone(f, d, (1, 0.45, 0.2, 0.08), vib=0.004*2*np.pi*f/5), 2500)*env(int(d*SR), 0.08, min(0.25, d*0.4))
def epiano(f, d=2.0): return lp(tone(f, d, (1, 0.25, 0.1, 0.05), dec=1.8), 2200)*env(int(d*SR), 0.004, 0.3)
def brush(d=0.2): return bp(noise(d), 3000, 9000)*np.exp(-T(d)*12)*0.12
CHORDS = [("F2", ["A3", "C4", "F4"]), ("D2", ["A3", "D4", "F4"]), ("Bb1", ["Bb3", "D4", "F4"]), ("C2", ["G3", "C4", "E4"]),
          ("F2", ["A3", "C4", "F4"]), ("A1", ["A3", "C4", "E4"]), ("G1", ["Bb3", "D4", "G4"]), ("C2", ["G3", "Bb3", "E4"])]
MEL = [("A4", 2), ("C5", 1), ("D5", 2), ("A4", 1), ("Bb4", 2), ("D5", 1), ("C5", 3), ("A4", 2), ("C5", 1), ("E5", 2), ("C5", 1), ("D5", 1), ("Bb4", 1), ("G4", 1), ("A4", 3)]
def waltz(d, melody=True, bass_only=False, gain=1.0):
    out = np.zeros(int(d*SR) + SR); bars = int(d/(3*BEAT)) + 1
    for b in range(bars):
        t0 = b*3*BEAT; root, ch = CHORDS[b % 8]; i0 = int(t0*SR)
        x = pluck(NOTE(m(root)), 0.9)*0.5; out[i0:i0+len(x)] += x[:len(out)-i0]
        if not bass_only:
            for k in (1, 2):
                i = int((t0 + k*BEAT)*SR)
                for n in ch:
                    y = epiano(NOTE(m(n)), BEAT*0.9)*0.07; out[i:i+len(y)] += y[:len(out)-i]
                z = brush(); out[i:i+len(z)] += z[:len(out)-i]
    if melody and not bass_only:
        t = 0.0
        while t < d:
            for n, beats in MEL:
                if t >= d: break
                y = horn(NOTE(m(n)), beats*BEAT*0.95)*0.22; i = int(t*SR); out[i:i+len(y)] += y[:len(out)-i]; t += beats*BEAT
    return reverb(out[:int(d*SR)], 1.4, 0.2)*gain
def ping_theme(d):
    out = np.zeros(int(d*SR) + SR); st = 60/132/4; seq = ["E5", "G5", "B5", "G5", "E5", "B4", "G5", "E5"]
    for i in range(int(d/st)):
        f = NOTE(m(seq[i % 8])); y = lp(signal.square(2*np.pi*f*T(st*0.9))*np.exp(-T(st*0.9)*18), 3500)*0.06
        o = int(i*st*SR); out[o:o+len(y)] += y
        if i % 4 == 2: g = glitch(0.05)*0.4; out[o:o+len(g)] += g
    for k in range(0, int(d), 4):
        b = ding()*0.25; o = int(k*SR); out[o:o+len(b)] += b[:len(out)-o]
    return out[:int(d*SR)]
def lyova_theme(d, horn_from=None):
    out = np.zeros(int(d*SR) + 2*SR); seq = ["A4", "C5", "E5", "D5", "A4", "C5", "G4", "A4"]; step = 1.3
    for i in range(int(d/step)):
        y = epiano(NOTE(m(seq[i % 8])), 2.5)*0.22; o = int(i*step*SR); out[o:o+len(y)] += y[:len(out)-o]
        if i % 4 == 0:
            z = epiano(NOTE(m(seq[i % 8]) - 24), 3)*0.12; out[o:o+len(z)] += z[:len(out)-o]
    if horn_from is not None:
        t = horn_from
        for n, beats in MEL[:7]:
            if t >= d: break
            y = horn(NOTE(m(n)), beats*1.0)*0.13; i = int(t*SR); out[i:i+len(y)] += y[:len(out)-i]; t += beats*1.0
    return reverb(out[:int(d*SR)], 2.2, 0.35)
def choir(d):
    out = np.zeros(int(d*SR))
    for n in ("C4", "E4", "G4", "D5", "C3"):
        for det in (-0.004, 0, 0.005):
            out += np.sin(2*np.pi*NOTE(m(n))*(1 + det)*T(d))*0.025
    out = lp(out, 1800)*env(len(out), 3.0, 0.05)
    return reverb(out, 2.5, 0.3)
def span(a, b, last=False):
    ids = [s["id"] for s in TL]; i0, i1 = ids.index(a), ids.index(b)
    return TL[i0]["start"], TL[i1]["start"] + (TL[i1]["dur"] if not last else 0)
def fadeout(x, d):
    n = min(len(x), int(d*SR)); x[-n:] *= np.linspace(1, 0, n); return x
def fadein(x, d):
    n = min(len(x), int(d*SR)); x[:n] *= np.linspace(0, 1, n); return x
def cue(x, t0, gain=1.0): put(MUS, x, t0, gain)

a, b = span("1.05", "2.05"); cue(fadeout(fadein(waltz(b - a + 1.5), 2), 2.5), a, 0.9)
a, b = span("T.01", "T.01"); cue(fadeout(waltz(6.5), 1.5), a + 0.2, 0.9)
a, b = span("3.01", "3.07"); cue(fadeout(fadein(lyova_theme(b - a), 1.5), 2), a, 0.9)
a, b = span("4.01", "4.06"); cue(fadeout(fadein(waltz(b - a, bass_only=True), 1), 1.5), a, 0.8)
a, b = span("5.03", "6.12"); cue(fadeout(fadein(ping_theme(b - a), 0.3), 1.0), a, 0.9); cue(fadeout(waltz(b - a, melody=False), 2)*0.35, a)
a, b = span("6.13", "6.13"); x = horn(NOTE(m("A4")), b - a - 1.0)*0.12; cue(fadeout(x, b - a - 1.5), a)
a, b = span("7.07", "7.15"); hs = span("7.13", "7.13")[0] - a; cue(fadeout(fadein(lyova_theme(b - a, hs), 1.5), 1.5), a, 0.9)
a, b = span("8.01", "8.10"); u = span("8.04", "8.04")[0] - a
x = lyova_theme(b - a, 0.5); x[int(u*SR):] *= 0.0
hold = reverb(sum(epiano(NOTE(m(n)), 6)*0.12 for n in ("A3", "D4", "G4", "B4")), 2.5, 0.4)   # нерешённый аккорд
cue(fadein(x, 1.5), a); cue(hold, a + u)
x = lyova_theme(span("8.07", "8.10")[1] - span("8.07", "8.10")[0], 1.0); cue(fadeout(fadein(x, 2), 2)*0.8, span("8.07", "8.07")[0])
a, b = span("9.02", "10.01"); cue(fadeout(choir(b - a), 0.05), a, 0.9)
a, b = span("END", "END"); cue(fadeout(fadein(waltz(b - a), 0.5), 2), a, 1.0)

# ---------------- сведение ----------------
k = int(0.25*SR); c = np.concatenate([[0], np.cumsum(np.abs(VOX))]); venv = np.zeros(N); mv = (c[k:] - c[:-k])/k; venv[k//2:k//2+len(mv)] = mv
duck = 1 - 0.65*np.clip(venv*12, 0, 1)
duck = lp(duck, 4)
mix = L*0.9 + MUS*duck[:, None]*0.8 + VOX[:, None]*1.0
mix = mix[:int(TOTAL*SR)]
mix /= np.abs(mix).max()*1.05
with wave.open(os.path.join(HERE, "build/audio.wav"), "w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes())
print("audio", round(TOTAL, 1), "sec")
