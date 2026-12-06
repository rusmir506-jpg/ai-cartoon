"""Рендер серии: python render.py [--sheet] [--from ID --to ID] [--fps 24]"""
import sys, json, subprocess, os, math, argparse
import cairo, numpy as np
from core import W, H, post
import episode

ap = argparse.ArgumentParser(); ap.add_argument("--sheet", action="store_true"); ap.add_argument("--fps", type=int, default=24)
ap.add_argument("--w", type=int, default=1280); ap.add_argument("--out", default="build/video.mp4")
ap.add_argument("--only", default=None); a = ap.parse_args()
OW, OH = a.w, a.w*9//16
L, TOTAL = episode.layout()
json.dump([dict(id=x["shot"].id, start=x["start"], dur=x["dur"], sfx=x["shot"].sfx,
                placed=x["placed"], cut=x["shot"].cut) for x in L], open("build/timeline.json", "w"), ensure_ascii=False, indent=1)

surf = cairo.ImageSurface(cairo.FORMAT_RGB24, OW, OH)
def frame(x, t):
    ctx = cairo.Context(surf); ctx.set_source_rgb(0, 0, 0); ctx.paint()
    ctx.scale(OW/W, OH/H)
    sh = x["shot"]; S = episode.Ctx(sh, x["start"], x["placed"])
    ctx.save(); sh.draw(ctx, S, t, x["dur"]); ctx.restore()
    surf.flush()
    arr = np.ndarray((OH, OW, 4), np.uint8, surf.get_data())
    kw = sh.postf(t) if sh.postf else {}
    mode = sh.mode
    if mode == "flash": kw.setdefault("warm_haze", 0.8)
    post(arr, "sterile" if mode in ("sterile", "title") else "live", seed=int(t*24), vignette=0 if mode in ("sterile", "title") else 0.35, **kw)
    return arr

if a.sheet:
    from PIL import Image
    tiles = []
    for x in L:
        frame(x, x["dur"]*0.6)
        img = Image.frombuffer("RGBA", (OW, OH), bytes(surf.get_data()), "raw", "BGRA", 0, 1).convert("RGB").resize((320, 180))
        tiles.append((x["shot"].id, img))
    cols = 8; rows = math.ceil(len(tiles)/cols)
    sheet = Image.new("RGB", (cols*320, rows*200), (20, 20, 20))
    from PIL import ImageDraw
    d = ImageDraw.Draw(sheet)
    for i, (id_, img) in enumerate(tiles):
        sheet.paste(img, ((i % cols)*320, (i//cols)*200)); d.text(((i % cols)*320 + 4, (i//cols)*200 + 182), id_, fill=(255, 255, 0))
    sheet.save("build/sheet_all.png"); print("sheet", len(tiles)); sys.exit()

sel = [x for x in L if (a.only is None or x["shot"].id in a.only.split(","))]
ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{OW}x{OH}", "-r", str(a.fps),
                       "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", a.out], stdin=subprocess.PIPE)
n = 0
for x in sel:
    # кадры по глобальной сетке, чтобы не накапливать ошибку округления
    f0 = round(x["start"]*a.fps); f1 = round((x["start"] + x["dur"])*a.fps)
    for f in range(f0, f1):
        t = f/a.fps - x["start"]
        ff.stdin.write(frame(x, t).tobytes()); n += 1
    print(x["shot"].id, f1 - f0, flush=True) if x["shot"].id.endswith("1") else None
ff.stdin.close(); ff.wait(); print("frames", n, "->", a.out)
