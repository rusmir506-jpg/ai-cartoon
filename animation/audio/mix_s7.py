"""Звуковая дорожка пилота: серия 1, сцены 7–8 (104.5 с)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from synth import *

HERE = os.path.dirname(__file__)
DUR = 104.5
S = {'intro': 0, '7.1': 3.5, '7.2': 9.5, '7.3': 14.5, '7.4': 20.5, '7.5': 23.5, '7.6': 28.5, '7.7': 33.5, '7.8': 37.5,
     '7.9': 39.5, '7.10': 43.5, '7.11': 46.5, '7.12': 50.5, '7.13': 56.5, '7.14': 60.5, '7.15': 64.5, '7.16': 68.5,
     '7.17': 73.5, '7.18': 77.5, '7.19': 81.5, '8.1': 84.5, '8.2': 89.5, '8.3': 93.5, '8.4': 98.5}
DROP_HIT = S['7.12'] + 3.945
SILENCE = (DROP_HIT - 1.05, DROP_HIT)

tr = Track(DUR); ir_big = reverb_ir(3.2, 2.2); ir_mid = reverb_ir(1.6, 4)
T = t_arr(DUR)


def duck(x):
    """Глушим всё в «вакууме» перед каплей и в чёрном финале."""
    g = np.ones(len(T))
    a, b = int(SILENCE[0] * SR), int(SILENCE[1] * SR)
    g[a - int(0.9 * SR):a] = np.linspace(1, 0, int(0.9 * SR)); g[a:b] = 0
    g[b:b + int(1.5 * SR)] = np.linspace(0, 1, int(1.5 * SR))
    c = int(S['8.4'] * SR); g[c:] = 0
    g[:int(S['7.1'] * SR)] = 0; g[int(S['7.1'] * SR):int((S['7.1'] + 1.5) * SR)] *= np.linspace(0, 1, int(1.5 * SR))
    return x * g[:len(x)]


# --- заставка: стеклянная арфа D–A–F
for i, (f, at) in enumerate([(293.7, 0.3), (440, 0.9), (349.2, 1.5)]):
    tr.add(reverb(ks_pluck(f, 2.5), ir_big, 0.5), at, 0.35)

# --- ветер (весь фрагмент)
wind = lp(noise(DUR), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * T / 11)) + bp(noise(DUR), 900, 1800) * 0.15 * (0.5 + 0.5 * np.sin(2 * np.pi * T / 7))
tr.add(duck(wind), 0, 0.3)

# --- дыхание трещин (вдох 2 с / выдох 3 с) + суббас
b = breath_curve(T)
breath = bp(noise(DUR), 180, 900) * b + lp(noise(DUR), 120) * b * 0.8
sub = np.sin(2 * np.pi * 41 * T) * (0.3 + 0.7 * b)
burst = np.clip((T - (S['7.16'] + 1.2)) / 1.8, 0, 1) * np.clip((S['7.16'] + 5.5 - T) / 1.5, 0, 1)
breath *= 1 + 3 * burst
tr.add(duck(breath), 0, 0.35); tr.add(duck(sub), 0, 0.18)

# --- верёвка (7.1)
for k in range(6):
    c = bp(noise(0.35), 300 + k * 40, 700 + k * 40) * signal.windows.hann(int(0.35 * SR)); tr.add(c, S['7.1'] + 0.6 + k * 0.9, 0.35)

# --- шаги по соли (7.5)
for k in range(5): tr.add(crunch(), S['7.5'] + 0.2 + k * 0.5, 0.5, pan=0.1)

# --- музыка M4 «Дыхание»: тёмный пэд D-минор, растёт к 7.11
chords = [((73.4, 110, 146.8, 174.6), S['7.1'], 19.0), ((65.4, 98, 130.8, 155.6), S['7.4'], 13.0), ((73.4, 110, 146.8, 174.6, 220), S['7.7'], 17.0)]
for fr, at, d in chords:
    p = pad(fr, d, 700) * env_adsr(int(d * SR), 3, 1, 0.9, 3)
    tr.add(reverb(p, ir_big, 0.5), at, 0.55)

# --- тёплый гул глыбы (7.5–7.8)
d = S['7.9'] - S['7.5']; tt = t_arr(d)
hum = (np.sin(2 * np.pi * 110 * tt) + 0.5 * np.sin(2 * np.pi * 165 * tt) + 0.3 * np.sin(2 * np.pi * 220.5 * tt)) * np.clip(tt / 4, 0, 1)
tr.add(reverb(hum * 0.4, ir_mid, 0.4), S['7.5'], 0.25)

# --- намёк на вокализ (7.6): 2 ноты темы
tr.add(reverb(vocalise([587.3, 440], 1.6), ir_big, 0.6), S['7.6'] + 1.0, 0.12)

# --- голос: «Мама?..»
tr.add(reverb(load_vo(os.path.join(HERE, 'vo/kai_mama.mp3')), ir_mid, 0.25), S['7.4'] + 0.5, 1.4)

# --- касание языком (7.8): короткий «чпок»
tr.add(hp(noise(0.06), 3000) * np.exp(-t_arr(0.06) * 60), S['7.8'] + 0.85, 0.2)

# --- видение (7.9): хор шёпотов + рёв воды + волна
d = 4.0; tt = t_arr(d)
whisp = sum(bp(noise(d), R.uniform(1500, 3500), R.uniform(4000, 7000)) * (0.5 + 0.5 * np.sin(2 * np.pi * R.uniform(3, 8) * tt + R.uniform(0, 6))) for _ in range(24))
roar = lp(noise(d), 400) * np.clip(tt / 3.5, 0, 1) ** 2 * 3
vis = whisp * 0.08 + roar
tr.add(reverb(vis, ir_big, 0.5), S['7.9'], 0.3)
tr.add(reverb(vocalise([293.7, 261.6, 220], 1.3) * 0.5, ir_big, 0.7), S['7.9'], 0.25)

# --- удар об уступ (7.10)
tt = t_arr(0.6); thud = np.sin(2 * np.pi * 62 * tt) * np.exp(-tt * 9) + lp(noise(0.6), 500) * np.exp(-tt * 18)
tr.add(thud, S['7.10'] + 0.35, 0.8)

# --- треск кристалла (7.11)
cr = glass_pings(3.8, 160, 3000, 9000) * np.linspace(0.2, 1.2, int(3.8 * SR))
tr.add(reverb(cr, ir_mid, 0.3), S['7.11'] + 0.2, 0.25)

# --- КАПЛЯ: тишина → «плинк» с длинным хвостом
tt = t_arr(3.0); f = 1850 * (1 + 0.35 * (1 - np.exp(-tt * 40)))
plink = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18) + 0.3 * np.sin(2 * np.pi * 3700 * tt) * np.exp(-tt * 35)
tr.add(reverb(plink, reverb_ir(4.0, 1.4, 9000), 0.55), DROP_HIT, 2.2)

# --- разлом глыбы (7.13): каскад звона + вздох + M8 «Пробуждение»
tr.add(reverb(glass_pings(4.0, 220, 1800, 8000), ir_big, 0.45), S['7.13'], 0.16)
tr.add(lp(noise(2.0), 900) * signal.windows.hann(int(2.0 * SR)), S['7.13'], 0.4)
m8 = vocalise([587.3, 659.3, 698.5, 659.3, 587.3, 440, 587.3], 2.4)
tr.add(reverb(m8, ir_big, 0.55), S['7.13'] + 0.4, 0.22)
for fr, at, d in [((146.8, 220, 293.7, 349.2), S['7.13'], 12), ((116.5, 174.6, 233.1, 293.7), S['7.16'], 6.5), ((146.8, 220, 293.7, 370), S['7.17'], 11)]:
    tr.add(reverb(pad(fr, d, 1400) * env_adsr(int(d * SR), 1.5, 1, 0.9, 2.5), ir_big, 0.45), at, 0.5)

# --- подхватил (7.14)
tr.add(lp(noise(0.3), 700) * np.exp(-t_arr(0.3) * 12), S['7.14'] + 1.4, 0.5)

# --- гигантский вдох и выдох Впадины (7.16)
d = 2.0; tt = t_arr(d)
inh = bp(noise(d), 300, 2500) * (tt / d) ** 2
tr.add(reverb(inh, ir_big, 0.4), S['7.16'] - 0.6, 0.55)
d = 4.0; tt = t_arr(d)
exh = lp(noise(d), 350) * np.exp(-tt * 0.8) * np.clip(tt / 0.15, 0, 1) * 2.5
tr.add(reverb(exh, ir_big, 0.5), S['7.16'] + 1.3, 0.6)

# --- глаза открываются (7.17): колокольчик
tr.add(reverb(bell(1174.7, 3.0, 1.2) * 0.5, ir_big, 0.6), S['7.17'] + 1.0, 0.35)

# --- «Ауа…» (подводная обработка) и «…Что?»
v = load_vo(os.path.join(HERE, 'vo/nerea_aua.mp3'))
v = lp(v, 4000); v = v + 0.5 * np.concatenate([np.zeros(int(0.012 * SR)), v[:-int(0.012 * SR)]])
tr.add(reverb(v, reverb_ir(2.5, 2.0, 5000), 0.55), S['7.18'] + 0.3, 1.4)
tr.add(reverb(load_vo(os.path.join(HERE, 'vo/kai_chto.mp3')), ir_mid, 0.2), S['7.18'] + 2.3, 1.4)

# --- Скрип щёлкает (7.19)
for k in range(3): tr.add(hp(noise(0.03), 2000) * np.exp(-t_arr(0.03) * 120), S['7.19'] + 0.4 + k * 0.22, 0.3, pan=-0.3)

# --- рог тревоги (8.1–8.3)
for k, at in enumerate([S['8.1'] + 0.3, S['8.1'] + 4.6, S['8.2'] + 3.6]):
    tr.add(reverb(horn(3.6), ir_big, 0.55), at, 0.16, pan=(-0.3 if k % 2 else 0.3))
tension = pad((73.4, 77.8, 110), S['8.4'] - S['8.1'], 600) * env_adsr(int((S['8.4'] - S['8.1']) * SR), 2, 1, 1, 0.05)
tr.add(tension, S['8.1'], 0.35)

# --- финал: тьма, удар сердца из-под земли
tr.add(reverb(heartbeat(), ir_big, 0.35), S['8.4'] + 0.9, 1.4)
tr.add(reverb(ks_pluck(146.8, 3.0), ir_big, 0.6), S['8.4'] + 2.0, 0.3)

out = os.path.join(HERE, '..', 'out', 'pilot_s7_audio.wav')
tr.write(out, -1.5)
print('written', out)
