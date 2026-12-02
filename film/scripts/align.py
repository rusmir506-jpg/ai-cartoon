#!/usr/bin/env python3
"""Word-level alignment of the voice-over.

Runs faster-whisper on every public/audio/vo/<id>.wav, aligns the recognised words to the
script text (src/data/script.json, field "text") and writes src/data/words.json:
    { "<segment id>": [ {"w": "<script word>", "s": start_sec, "e": end_sec}, ... ] }
Times are relative to the start of the segment audio. Used for visual cues and subtitles.
"""
import difflib, json, os, re
import librosa
from faster_whisper import WhisperModel

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
script = json.load(open(os.path.join(ROOT, "src/data/script.json")))
model = WhisperModel(os.environ.get("WHISPER_MODEL", "small"), device="cpu", compute_type="int8")

def norm(w):
    return re.sub(r"[^a-zа-я0-9]", "", w.lower().replace("ё", "е"))

def align_tokens(toks, ref, dur):
    """Map each token in `toks` to a (start, end) using `ref` = [(word, s, e)]."""
    t_n = [norm(t) for t in toks]
    r_n = [norm(w) for w, _, _ in ref]
    times = [None] * len(toks)
    sm = difflib.SequenceMatcher(a=t_n, b=r_n, autojunk=False)
    matched = 0
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = (ref[blk.b + k][1], ref[blk.b + k][2])
            matched += 1
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "replace" and j2 > j1:
            s0, e0 = ref[j1][1], ref[j2 - 1][2]
            n = i2 - i1
            for k in range(n):
                times[i1 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
    known = [(i, t) for i, t in enumerate(times) if t]
    for i in range(len(toks)):
        if times[i] is None:
            prev = max([k for k in known if k[0] < i], default=(-1, (0.0, 0.0)), key=lambda k: k[0])
            nxt = min([k for k in known if k[0] > i], default=(len(toks), (dur, dur)), key=lambda k: k[0])
            frac = (i - prev[0]) / (nxt[0] - prev[0])
            st = prev[1][1] + (nxt[1][0] - prev[1][1]) * frac
            times[i] = (st, st + 0.25)
    return times, matched


def proportional(toks, dur):
    lens = [len(t) + 1 for t in toks]
    tot = sum(lens); acc = 0; res = []
    for l in lens:
        res.append((dur * acc / tot, dur * (acc + l) / tot)); acc += l
    return res


import sys
ONLY = set(sys.argv[1:])  # optional: re-align only these segment ids, keep the rest
WPATH = os.path.join(ROOT, "src/data/words.json")
out = json.load(open(WPATH)) if ONLY and os.path.exists(WPATH) else {}
for ch in script["chapters"]:
    for seg in ch["segments"]:
        if ONLY and seg["id"] not in ONLY:
            continue
        y, _ = librosa.load(os.path.join(ROOT, "public/audio/vo", f"{seg['id']}.wav"), sr=16000)
        dur = len(y) / 16000
        spoken = seg["tts"].replace("+", "").split()
        best = None
        for prompt in (None, seg["tts"].replace("+", "")):
            res, _ = model.transcribe(y, language="ru", word_timestamps=True, initial_prompt=prompt, condition_on_previous_text=False)
            asr = [(w.word.strip(), w.start, w.end) for s_ in res for w in s_.words]
            if not asr:
                continue
            tts_times, m = align_tokens(spoken, asr, dur)
            if best is None or m > best[1]:
                best = (tts_times, m)
            if m / len(spoken) > 0.85:
                break
        if best is None or best[1] / len(spoken) < 0.5:
            tts_times = proportional(spoken, dur); m = 0
        else:
            tts_times, m = best
        ref = [(w, a, b) for w, (a, b) in zip(spoken, tts_times)]
        toks = seg["text"].split()
        times, _ = align_tokens(toks, ref, dur)
        out[seg["id"]] = [{"w": t, "s": round(a, 3), "e": round(b, 3)} for t, (a, b) in zip(toks, times)]
        print(seg["id"], f"{m}/{len(spoken)} spoken words matched", flush=True)

json.dump(out, open(WPATH, "w"), ensure_ascii=False, indent=1)
