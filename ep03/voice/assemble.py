#!/usr/bin/env python3
"""Склейка озвучки серии 3 из реплик (voice/seg/NN.mp3 + NN.json) в один файл + тайминги слов.
Голос папы (D) обрабатывается «как из рации»."""
import json, re, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); EP = os.path.dirname(HERE)
SR = 48000
segs = json.load(open(os.path.join(EP, 'segments.json')))

def dec(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR)] + (['-af', af] if af else []) + ['-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).astype(np.float64)

RADIO = 'highpass=f=450,lowpass=f=2800,acrusher=bits=10:mix=0.25,volume=1.4'
REAL = 'highpass=f=250,lowpass=f=4500,volume=1.6'
out = [np.zeros(int(0.35 * SR))]; t = 0.35
WORDS, SEGS = [], []
for i, (who, txt) in enumerate(segs):
    prev = segs[i - 1] if i else None
    gap = 0 if i == 0 else (0.25 if prev and (prev[1].rstrip().endswith(':') or prev[1].rstrip().endswith('.') and who != prev[0]) else 0.45)
    if prev and who == 'N' and prev[0] == 'N': gap = 0.5
    out.append(np.zeros(int(gap * SR))); t += gap
    a = dec(os.path.join(HERE, 'seg', f'{i:02d}.mp3'), {'L': RADIO, 'R': REAL}.get(who))
    al = json.load(open(os.path.join(HERE, 'seg', f'{i:02d}.json')))
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    cur, intag, seg_words = None, False, []
    for k, c in enumerate(ch):
        if c == '[': intag = True; continue
        if intag:
            if c == ']': intag = False
            continue
        if c.isspace():
            if cur: seg_words.append(cur); cur = None
            continue
        if cur is None: cur = {'w': '', 's': t + st[k], 'e': t + en[k], 'line': i}
        cur['w'] += c; cur['e'] = t + en[k]
    if cur: seg_words.append(cur)
    for w in seg_words:
        if not re.search(r'\w', w['w']) and WORDS and WORDS[-1]['line'] == i: WORDS[-1]['w'] += w['w']; WORDS[-1]['e'] = w['e']
        else: WORDS.append(w)
    SEGS.append({'who': who, 's': seg_words[0]['s'], 'e': seg_words[-1]['e']})
    out.append(a); t += len(a) / SR
out.append(np.zeros(int(4.5 * SR)))
x = np.concatenate(out)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(HERE, 'voice.wav')], input=x.tobytes())
json.dump({'words': WORDS, 'segs': SEGS}, open(os.path.join(HERE, 'words.json'), 'w'), ensure_ascii=False, indent=0)
open(os.path.join(EP, 'art', 'words.js'), 'w').write('window.WORDS=' + json.dumps(WORDS, ensure_ascii=False) + ';window.SEGS=' + json.dumps(SEGS) + ';')
for i, s in enumerate(SEGS): print(i, s['who'], f"{s['s']:.2f}-{s['e']:.2f}", ' '.join(w['w'] for w in WORDS if w['line'] == i))
print('voice end', round(SEGS[-1]['e'], 2))
