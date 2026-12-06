"""Озвучка всех реплик серии 1 (Piper). Если есть запись актёра render/ep01/actor/<ID>.wav — берётся она."""
import re, os, subprocess, json, wave
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SP = "/tmp/claude-0/s/000679801768/scratchpad"
PIPER = os.environ.get("PIPER", SP + "/piperenv/bin/piper")
VOICES = os.environ.get("PIPER_VOICES", SP + "/voices")
OUT = os.path.join(HERE, "build", "vo"); os.makedirs(OUT, exist_ok=True)
CAST = {  # персонаж: (голос, length_scale, pitch)
    "Тихон": ("ruslan", 1.0, 0.86), "Пинг": ("denis", 0.78, 1.08), "Лёва": ("dmitri", 0.95, 1.0),
    "Лада": ("irina", 1.0, 0.97), "Костя": ("denis", 0.92, 0.93), "Бабушка": ("irina", 1.05, 1.07),
    "Диктор радио": ("ruslan", 0.95, 1.0)}
SPECIAL = {"V029", "V032"}   # свист и глитч — синтезируются в audio.py
rows = []
for l in open(os.path.join(ROOT, "production/ep01/voice.md")):
    m = re.match(r"\| (V\d+) \| ([\d.]+) \| ([^|]+) \| ([^|]+) \|", l)
    if m: rows.append([x.strip() for x in m.groups()])
meta = {}
for vid, shot, who, text in rows:
    if vid in SPECIAL: continue
    clean = text.replace("*", "").replace("…", "...").replace("«", "").replace("»", "")
    out = os.path.join(OUT, vid + ".wav")
    actor = os.path.join(HERE, "actor", vid + ".wav")
    if os.path.exists(actor):
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",actor,"-ac","1","-ar","44100",out], check=True)
    elif not os.path.exists(out):
        v, L, P = CAST[who]; tmp = out + ".raw.wav"
        subprocess.run([PIPER, "-m", f"{VOICES}/ru_RU-{v}-medium.onnx", "--length-scale", str(L),
                        "--sentence-silence", "0.3", "-f", tmp], input=clean.encode(), check=True, capture_output=True)
        af = f"asetrate={int(22050*P)},aresample=44100,atempo={1/P:.4f},silenceremove=start_periods=1:start_threshold=-45dB"
        if who == "Тихон": af += ",equalizer=f=140:t=q:w=1:g=4,lowpass=f=7500"
        if who == "Диктор радио": af += ",highpass=f=400,lowpass=f=3500"
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",tmp,"-af",af,"-ac","1",out], check=True); os.remove(tmp)
    with wave.open(out) as w: dur = w.getnframes() / w.getframerate()
    meta[vid] = dict(shot=shot, who=who, text=text, dur=round(dur, 2))
json.dump(meta, open(os.path.join(HERE, "build", "vo.json"), "w"), ensure_ascii=False, indent=1)
print(len(meta), "lines,", round(sum(m["dur"] for m in meta.values()), 1), "sec total")
