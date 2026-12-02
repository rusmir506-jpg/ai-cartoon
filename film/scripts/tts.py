#!/usr/bin/env python3
"""Voice-over generator.

Reads src/data/script.json and writes one WAV per segment to public/audio/vo/<id>.wav,
then builds the film timeline (src/data/timing.json).

Engines:
  vosk        (default) local neural TTS, Apache-2.0 model "vosk-tts-ru-0.9-multi", male speaker.
  elevenlabs  ElevenLabs API (needs a paid plan for a full film: ~9 000 characters).

Usage:
  python3 scripts/tts.py                      # all segments, vosk
  python3 scripts/tts.py --only s05 s06       # re-voice selected segments
  python3 scripts/tts.py --engine elevenlabs --voice-id <id>
  python3 scripts/tts.py --timing-only        # rebuild timing.json from existing WAVs

Stress marks: put "+" before the stressed vowel in the "tts" field (e.g. "Моур+инью").
"""
import argparse, json, os, subprocess, sys, tempfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "src/data/script.json")
TIMING = os.path.join(ROOT, "src/data/timing.json")
VO_DIR = os.path.join(ROOT, "public/audio/vo")
MODEL_DIR = os.environ.get("VOSK_TTS_MODEL", os.path.join(ROOT, "models/vosk-tts-ru-0.9-multi"))

# Timeline constants (seconds)
FPS = 30
GAP = 0.35            # default silence between segments
CHAPTER_CARD = 2.6    # chapter title card before the first segment of chapters 3..8
TITLE_CARD = 5.0      # main film title + chapter 2 card (after the cold open)
TAIL = 3.0            # end card after the last segment

# Voice post-processing: slightly deeper, warmer, broadcast-style compression.
VOICE_FILTER = (
    "rubberband=pitch=0.93:formant=preserved,"
    "highpass=f=70,lowshelf=f=160:g=2.5,equalizer=f=3200:t=q:w=1.2:g=1.8,"
    "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,"
    "aresample=48000"
)


def clean_for_vosk(t: str) -> str:
    for a, b in (("«", ""), ("»", ""), ("—", ","), ("–", ","), ("“", ""), ("”", ""), (" ", " ")):
        t = t.replace(a, b)
    return " ".join(t.split())


def synth_vosk(segs, speaker, rate):
    from vosk_tts import Model, Synth
    model = Model(model_path=MODEL_DIR)
    synth = Synth(model)
    for s in segs:
        raw = tempfile.mktemp(suffix=".wav")
        synth.synth(clean_for_vosk(s["tts"]), raw, speaker_id=speaker, speech_rate=rate)
        post(raw, s["id"])
        print("voiced", s["id"], flush=True)


def synth_elevenlabs(segs, voice_id, model_id):
    # The proxy injects the real key; a placeholder header is still required by the API.
    for s in segs:
        body = json.dumps({
            "text": s["text"].replace("+", ""),
            "model_id": model_id,
            "voice_settings": {"stability": 0.55, "similarity_boost": 0.8, "style": 0.15},
        }).encode()
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_192",
            data=body, headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "placeholder"),
                                "Content-Type": "application/json"})
        raw = tempfile.mktemp(suffix=".mp3")
        with urllib.request.urlopen(req) as r, open(raw, "wb") as f:
            f.write(r.read())
        post(raw, s["id"], deepen=False)
        print("voiced", s["id"], flush=True)


def post(src, seg_id, deepen=True):
    os.makedirs(VO_DIR, exist_ok=True)
    flt = VOICE_FILTER if deepen else VOICE_FILTER.split(",", 1)[1]
    # trim leading/trailing silence, then process
    flt = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05," \
          "areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse," + flt
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", flt, "-ac", "1",
                    os.path.join(VO_DIR, f"{seg_id}.wav")], check=True)
    os.remove(src)


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def build_timing(script):
    t = 0.0
    chapters = []
    for ci, ch in enumerate(script["chapters"]):
        ch_start = t
        card = 0.0 if ci == 0 else (TITLE_CARD if ci == 1 else CHAPTER_CARD)
        t += card
        segs = []
        for s in ch["segments"]:
            t += s.get("pauseBefore", 0.0)
            d = duration(os.path.join(VO_DIR, f"{s['id']}.wav"))
            seg = {"id": s["id"], "scene": s["scene"], "voStart": round(t, 3), "voDur": round(d, 3)}
            t += d + s.get("pauseAfter", 0.0) + GAP
            seg["end"] = round(t, 3)
            segs.append(seg)
        chapters.append({"id": ch["id"], "start": round(ch_start, 3), "card": card, "end": round(t, 3), "segments": segs})
    total = t + TAIL
    # visual scene boundaries: each scene starts at its VO start (first scene of chapter starts after card)
    for ch in chapters:
        for i, s in enumerate(ch["segments"]):
            s["sceneStart"] = ch["start"] + ch["card"] if i == 0 else s["voStart"] - 0.15
        for i, s in enumerate(ch["segments"]):
            nxt = ch["segments"][i + 1]["sceneStart"] if i + 1 < len(ch["segments"]) else ch["end"]
            s["sceneEnd"] = round(nxt, 3)
            s["sceneStart"] = round(s["sceneStart"], 3)
    chapters[-1]["end"] = round(total, 3)
    chapters[-1]["segments"][-1]["sceneEnd"] = round(total, 3)
    timing = {"fps": FPS, "totalSec": round(total, 3), "totalFrames": int(round(total * FPS)), "chapters": chapters}
    json.dump(timing, open(TIMING, "w"), ensure_ascii=False, indent=2)
    print(f"timeline: {total:.1f}s ({int(total // 60)}:{total % 60:04.1f})")
    return timing


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", default="vosk", choices=["vosk", "elevenlabs"])
    ap.add_argument("--speaker", type=int, default=4, help="vosk speaker id (3=male_0, 4=male_1)")
    ap.add_argument("--rate", type=float, default=1.15)
    ap.add_argument("--voice-id", default="")
    ap.add_argument("--model-id", default="eleven_multilingual_v2")
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--timing-only", action="store_true")
    a = ap.parse_args()
    script = json.load(open(SCRIPT))
    if not a.timing_only:
        segs = [s for c in script["chapters"] for s in c["segments"] if not a.only or s["id"] in a.only]
        if a.engine == "vosk":
            synth_vosk(segs, a.speaker, a.rate)
        else:
            if not a.voice_id:
                sys.exit("--voice-id is required for elevenlabs")
            synth_elevenlabs(segs, a.voice_id, a.model_id)
    build_timing(script)


if __name__ == "__main__":
    main()
