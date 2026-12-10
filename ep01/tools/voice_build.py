# Склейка реплик в одну дорожку голоса с паузами; пишет voice.wav и timeline.json (тайминги слов).
import json, subprocess, sys, os, re
d = sys.argv[1]
ORDER = ["01","02","03","04","05","06","07","07v","08","09","10","11","12","13","14","15","16","17","18","19v"]
GAP = {"01":0.8,"02":0.4,"03":0.5,"04":0.4,"05":0.35,"06":0.5,"07":0.3,"07v":0.8,"08":0.4,"09":0.7,"10":0.4,"11":0.4,"12":0.8,"13":0.5,"14":0.4,"15":0.9,"16":0.7,"17":0.5,"18":0.9}
LEAD = 0.6
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
t = LEAD; parts=[]; words=[]
for n in ORDER:
    f = f"{d}/{n}_fx.wav" if os.path.exists(f"{d}/{n}_fx.wav") else f"{d}/{n}.mp3"
    a = json.load(open(f"{d}/{n}.json"))
    al = a["alignment"]; ch = al["characters"]; s = al["character_start_times_seconds"]; e = al["character_end_times_seconds"]
    k = 0.88 if n.endswith("v") else 1.0  # замедление из-за понижения тона
    cur=""; ws=None
    for i,c in enumerate(ch+[" "]):
        if c.isalnum() or c in "-ё":
            if ws is None: ws = s[i]
            cur += c; we = e[i]
        elif cur:
            words.append({"w":cur,"s":round(t+ws/k,3),"e":round(t+we/k,3),"line":n}); cur=""; ws=None
    parts.append((f, t)); t += dur(f) + GAP.get(n,0.4)
total = t + 2.0
inputs=[]; flt=[]
for i,(f,st) in enumerate(parts):
    inputs += ["-i", f]; flt.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=mono,adelay={int(st*1000)}[a{i}]")
flt.append("".join(f"[a{i}]" for i in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0,apad,atrim=0:{total}[out]")
subprocess.run(["ffmpeg","-y","-v","error",*inputs,"-filter_complex",";".join(flt),"-map","[out]","-ar","44100",f"{d}/../voice.wav"],check=True)
json.dump({"total":round(total,3),"lines":[{"n":n,"start":round(st,3)} for n,(f,st) in zip(ORDER,parts)],"words":words},open(f"{d}/../timeline.json","w"),ensure_ascii=False,indent=1)
print("total", total, "words", len(words))
