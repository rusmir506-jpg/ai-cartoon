"""Серия 1 «Конечная»: таймлайн из 92 кадров (по production/ep01/shots.py) + отрисовка каждого кадра."""
import math, json, os, wave
import numpy as np
from core import *
from chars import *
from bg import *
from inserts import *

HERE = os.path.dirname(os.path.abspath(__file__))
VO = json.load(open(os.path.join(HERE, "build", "vo.json")))
TD = 0.4   # стадия выцветания 1

# ---------- огибающие озвучки для липсинка ----------
ENV = {}
for vid in VO:
    with wave.open(os.path.join(HERE, "build", "vo", vid + ".wav")) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        sr = w.getframerate()
    hop = sr // 24; n = len(a) // hop
    rms = np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2)) for i in range(n)])
    ENV[vid] = rms / (rms.max() + 1e-6)

class Shot:
    def __init__(s, id, dur, draw, lines=(), sfx=(), mode="live", post=None, tail=0.5, cut=None):
        s.id, s.plan, s.draw, s.lines, s.sfx, s.mode, s.postf, s.tail, s.cut = id, dur, draw, list(lines), list(sfx), mode, post, tail, cut or {}

class Ctx:
    """Состояние для отрисовки кадра: время, реплики, моргание."""
    def __init__(s, shot, start, placed): s.shot, s.start, s.placed = shot, start, placed
    def mouth(s, who, t):
        g = s.start + t
        for (vid, st, en) in s.placed:
            if VO[vid]["who"] == who and st <= g < en:
                i = int((g - st)*24); e = ENV[vid]
                return float(min(1, e[min(i, len(e)-1)]*1.6)) if i < len(e) else 0.0
        return 0.0
    def blink(s, who, t):
        ph = {"Тихон": 0.3, "Пинг": 1.1, "Лёва": 2.2}.get(who, 0.7)
        return ((s.start + t + ph) % 3.7) < 0.13

def two(t): return math.floor(t*12)/12   # анимация «на двойках»

# ---------- обёртки персонажей ----------
def TK(ctx, S, t, x, y, s, **kw):
    kw.setdefault("desat", TD); tq = two(t)
    kw.setdefault("mouth", S.mouth("Тихон", tq)); kw.setdefault("blink", S.blink("Тихон", tq)); tikhon(ctx, x, y, s, **kw)
def PG(ctx, S, t, x, y, s, **kw):
    kw.setdefault("jitter", t)
    kw.setdefault("mouth", S.mouth("Пинг", t)); kw.setdefault("blink", S.blink("Пинг", t)); ping(ctx, x, y, s, **kw)
def LV(ctx, S, t, x, y, s, **kw):
    tq = two(t); kw.setdefault("mouth", S.mouth("Лёва", tq)); kw.setdefault("blink", S.blink("Лёва", tq)); lyova(ctx, x, y, s, **kw)
def PR(ctx, S, t, who, x, y, s, app, **kw):
    d = dict(app); d.update(kw); d.setdefault("mouth", S.mouth(who, two(t))); d.setdefault("blink", S.blink(who, two(t))); person(ctx, x, y, s, **d)

def at(head_y, s): return head_y + 890*s          # ноги для заданного положения головы
def camz(ctx, z=1.0, cx=960, cy=540, rot=0.0):
    if z >= 1: cx = clamp(cx, 960/z, W - 960/z); cy = clamp(cy, 540/z, H - 540/z)
    ctx.translate(W/2, H/2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-cx, -cy)
def sway(t): return math.sin(t*1.3)*0.004
def bump(t, a, b): return clamp(min((t-a)/0.3, (b-t)/0.3))

def seated(ctx, S, t, who, app, X, d, **kw):
    x, y, k = P(X, 600, d); PR(ctx, S, t, who, x, y - 300*k, k*0.9, app, seated=True, **kw)
    seat_back(ctx, X, max(0, d - 0.03), 1 if X < 0 else -1)

def hand_at(x, y, s, side, ang, sh=(200, -755), L=340):
    th = math.radians(ang if side < 0 else -ang)
    hx_, hy = -L*math.sin(th), L*math.cos(th)
    return x + (side*sh[0] + hx_)*s, y + (sh[1] + hy)*s

SH = []
def shot(id, dur, **kw):
    def deco(fn): SH.append(Shot(id, dur, fn, **kw)); return fn
    return deco

# ======================= СЦЕНА 1 =======================
@shot("1.01", 4, sfx=[("rain_roof", 0), ("bus_hum", 0)])
def _(ctx, S, t, T):
    rubber_floor(ctx, t, seg(t, 0.5, 4)); ticket(ctx, 960, 560, 1.1, -8)

@shot("1.02", 5)
def _(ctx, S, t, T):
    up = seg(t, 2.6, 5)*600
    ctx.translate(0, up); rubber_floor(ctx, t, 1)
    hy = lerp(-500, 350, seg(t, 0, 2)) - seg(t, 2.6, 5)*900
    ty = 560 if t < 2.2 else hy + 210
    ticket(ctx, 960, ty, 1.1, -8 if t < 2.2 else -2)
    hand(ctx, 980, hy - 120, 1.0, 180)

@shot("1.03", 9, lines=[("V001", 0.8)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 1.0); camz(ctx, lerp(1, 1.08, t/T))
    x, s = 900, 1.9; y = at(430, s)
    TK(ctx, S, t, x, y, s, ra=150, look=0.6, lookup=0.8, emo="smile")
    hx_, hy = hand_at(x, y, s, 1, 150); ticket(ctx, hx_ - 40, hy - 60, 0.35, 12)

@shot("1.04", 3, sfx=[("pocket", 1.6)])
def _(ctx, S, t, T): pocket(ctx, t, seg(t, 0.2, 2.0))

@shot("1.05", 4)
def _(ctx, S, t, T):
    camz(ctx, lerp(2.4, 1.0, ease(t/T)), 960, lerp(470, 540, t/T))
    bus_interior(ctx, t, "front", amber=0.6); x, y, k = P(160, 600, 0.75); TK(ctx, S, t, x, y, k*0.95)

@shot("1.06", 5, sfx=[("rain_city", 0)])
def _(ctx, S, t, T):
    camz(ctx, lerp(1.3, 1.0, ease(t/T)), lerp(700, 960, ease(t/T)), lerp(760, 540, ease(t/T)))
    city(ctx, t, bus_x=lerp(420, 760, t/T))

# ======================= СЦЕНА 2 =======================
def bus_wide(ctx, S, t, tk=True):
    bus_interior(ctx, t, "front", amber=0.4)
    x, y, k = P(-60, 600, 0.97); PR(ctx, S, t, "Костя", x, y - 200*k, k*0.85, KOSTYA, seated=True)
    seated(ctx, S, t, "Марина", MARINA, -700, 0.7, look=0.3, lookup=-0.6)
    seated(ctx, S, t, "Бабушка", GRANNY, -700, 0.45)
    seated(ctx, S, t, "—", STUDENT, 700, 0.22, eyes_closed=True, tilt=8)
    x, y, k = P(-700, 600, 0.43); carrier(ctx, x, y - 160*k, k*0.55)
    if tk: x, y, k = P(220, 600, 0.82); TK(ctx, S, t, x, y, k*0.95, ra=60)

@shot("2.01", 5, sfx=[("brake", 3.5)])
def _(ctx, S, t, T): camz(ctx, 1.0, rot=sway(t)); bus_wide(ctx, S, t)

@shot("2.02", 6, lines=[("V002", 0.4)], sfx=[("doors", 4.6)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.9); camz(ctx, 1, rot=sway(t)); s = 1.2
    TK(ctx, S, t, 960, at(330, s), s, la=lerp(10, 115, seg(t, 0.3, 1.0)) - 20*seg(t, 4.5, 5.5), ra=30, emo="smile")

@shot("2.03", 6, lines=[("V003", 3.2)])
def _(ctx, S, t, T):
    bus_window_cu(ctx, t); ctx.set_source_rgba(0.15, 0.13, 0.15, 0.55); ctx.rectangle(0, 0, W, H); ctx.fill()
    s = 1.25; tilt = -lerp(0, 22, seg(t, 0.8, 2.6))
    PR(ctx, S, t, "—", 760, at(360, s), s, STUDENT, eyes_closed=True, tilt=tilt, seated=True)
    TK(ctx, S, t, 1440, at(330, s), s, la=lerp(10, 78, seg(t, 0.3, 1.6)), turn=-0.6, look=-0.8, emo="smile")

@shot("2.04", 5, lines=[("V004", 1.6)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.8); s = 1.15
    TK(ctx, S, t, 640, at(330, s), s, ra=lerp(8, 160, seg(t, 0.4, 1.3)) - 140*seg(t, 3.4, 4.2), turn=0.5, look=0.7,
       head_dy=12*bump(t, 1.2, 3.4))
    PR(ctx, S, t, "Бабушка", 1420, at(420, s), s, GRANNY, seated=True, turn=-0.3)
    carrier(ctx, 1420, 1080, 0.95, look=-1)

@shot("2.05", 4, sfx=[("purr", 0.3)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.9); carrier(ctx, 960, 1000, 3.2, yawn=bump(t, 1.0, 2.4), away=seg(t, 2.6, 3.4), look=0.0)

@shot("2.06", 5)
def _(ctx, S, t, T): sticker(ctx, t, seg(t, 0.8, 3.2))

@shot("2.07", 5)
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.7); camz(ctx, lerp(1, 1.06, t/T)); s = 3.0
    TK(ctx, S, t, 960, at(560, s), s, look=-0.5, lookup=0.2, brow="sad", emo="sad",
       desat=TD + 0.45*bump(t, 1.5, 3.2))

@shot("2.08", 4, lines=[("V005", 0.1)], cut={"V005": 2.0}, sfx=[("radio_click", 2.0), ("radio_music", 2.05)])
def _(ctx, S, t, T): radio(ctx, t, seg(t, 1.6, 2.2))

@shot("2.09", 6, lines=[("V006", 0.6)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.8); s = 1.9; x = 960; y = at(420, s)
    TK(ctx, S, t, x, y, s, la=lerp(8, 35, seg(t, 4.0, 5.0)), brow="sad", look=-0.3)

@shot("2.10", 4, sfx=[("watch_snap", 2.9)])
def _(ctx, S, t, T): watch(ctx, t, seg(t, 1.8, 3.3))

# ======================= ЗАСТАВКА =======================
@shot("T.01", 8, mode="title", sfx=[("punch", 1.0), ("punch", 1.6), ("punch", 2.2), ("punch", 2.8), ("ding", 3.6), ("watch_snap", 6.6)])
def _(ctx, S, t, T):
    title_bg(ctx); lit = [seg(t, 1.0 + i*0.6, 1.2 + i*0.6) for i in range(4)]
    ticket(ctx, 960, 470, 1.25, -4, holes_lit=lit, date=False)
    a = seg(t, 3.4, 4.0)
    text(ctx, "БОГИ МЕЛОЧЕЙ", 960, 830, 110, (0.96, 0.92, 0.82, 1), font="DejaVu Serif", bold=True, a=a)
    sw = math.sin(t*2.2)*6*seg(t, 4.2, 5)
    ctx.save(); ctx.translate(1290, 420); ctx.rotate(math.radians(sw + 8))
    ctx.set_source_rgba(0.75, 0.65, 0.5, seg(t, 4.2, 5)); ctx.set_line_width(4); ctx.move_to(0, 0); ctx.line_to(60, 120); ctx.stroke()
    ctx.translate(60, 120); ctx.rotate(math.radians(-10))
    k = seg(t, 4.2, 5)
    ctx.set_source_rgba(0.82, 0.7, 0.52, k); rrect(ctx, -10, 0, 360, 150, 14); ctx.fill()
    ctx.set_source_rgba(0.1, 0.1, 0.1, k); ctx.arc(20, 30, 10, 0, 6.3); ctx.fill()
    text(ctx, "Серия 1.", 170, 60, 40, hx("#3A2A1E"), font="DejaVu Serif", italic=True, a=k)
    text(ctx, "Конечная", 170, 115, 52, hx("#3A2A1E"), font="DejaVu Serif", italic=True, bold=True, a=k)
    ctx.restore()
    if t > 6.6: ctx.set_source_rgba(0, 0, 0, seg(t, 6.6, 7.6)); ctx.paint()

# ======================= СЦЕНА 3 =======================
def mom_note(ctx, x, y, s):
    notes_stack(ctx, x, y + 40*s, s, 14)
    ctx.save(); ctx.translate(x, y); ctx.rotate(math.radians(-2))
    shape(ctx, lambda: rrect(ctx, -170*s, -120*s, 340*s, 240*s, 4), hx("#FFF8E6"), 3, 0.05)
    for i, l in enumerate(["Лёва, суп", "в холодильнике.", "Не сиди допоздна.", "Мама"]):
        text(ctx, l, 0, (-60 + i*48)*s, 34*s, hx("#2B4A8A"), font="DejaVu Serif", italic=True)
    ctx.restore()
    ctx.set_source_rgba(*hx("#E05A47")[:3], 1); ctx.arc(x, y - 120*s, 16*s, 0, 6.3); ctx.fill()

@shot("3.01", 5, sfx=[("fridge", 0)])
def _(ctx, S, t, T):
    camz(ctx, lerp(2.6, 2.75, t/T), 640, 330); kitchen(ctx, t); mom_note(ctx, 640, 330, 0.55)

@shot("3.02", 6, sfx=[("pen", 0.8), ("paper", 2.4)])
def _(ctx, S, t, T):
    if t < 3.2:
        camz(ctx, 1.6, 900, 420); kitchen(ctx, t); mom_note(ctx, 640, 330, 0.55)
        s = 0.85; LV(ctx, S, t, 1060, at(330, s), s, la=lerp(10, 95, seg(t, 0.2, 0.8)) + 6*math.sin(t*20)*bump(t, 0.8, 2.4),
                     turn=-0.6, look=-1, lookup=-0.2)
    else:
        kitchen(ctx, t); camz(ctx, 1.0); src(ctx, hx("#C8CCD0")); ctx.paint()
        ctx.set_source_rgba(0, 0, 0, 0.35); ctx.paint()
        notes_stack(ctx, 960, 640, 2.0, 16)

@shot("3.03", 3)
def _(ctx, S, t, T): phone(ctx, t, "player")

@shot("3.04", 6, sfx=[("rain_stop", 0)])
def _(ctx, S, t, T):
    bus_stop(ctx, t); s = 0.42
    for sx in (-30, 30):
        ctx.set_source_rgba(0.12, 0.12, 0.15, 1); rrect(ctx, 1120 + sx - 16, 717, 32, 130, 8); ctx.fill()
    LV(ctx, S, t, 1120, 717 + 420*s, s, seated=True, phones="ears", look=-0.4)

@shot("3.05", 8, sfx=[("page", 0.4), ("page", 3.0), ("page", 5.6)])
def _(ctx, S, t, T): camz(ctx, lerp(1, 1.08, t/T)); sketchbook(ctx, t, min(0.99, t/T*1.2))

@shot("3.06", 4)
def _(ctx, S, t, T): phone(ctx, t, "clock")

@shot("3.07", 5, sfx=[("bus_arrive", 0.5), ("doors", 4.2)])
def _(ctx, S, t, T):
    camz(ctx, 1.9, 1050, 620); bus_stop(ctx, t, lights=seg(t, 0.3, 3)); s = 0.42
    LV(ctx, S, t, 1120, 717 + 420*s, s, seated=True, phones="ears", look=1, turn=0.4)
    bx = lerp(2300, 1500, seg(t, 2.0, 4.0))
    glow(ctx, bx, 620, 300, AMBER, 0.5); shape(ctx, lambda: rrect(ctx, bx, 420, 900, 380, 30), hx("#D9A43A"), 4, 0.3)
    for i in range(4): ctx.set_source_rgba(1, 0.9, 0.6, 1); rrect(ctx, bx + 40 + i*200, 460, 160, 140, 10); ctx.fill()

# ======================= СЦЕНА 4 =======================
@shot("4.01", 5, sfx=[("validator", 2.8)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.7); s = 1.1
    shape(ctx, lambda: rrect(ctx, 1380, 380, 140, 220, 20), hx("#E3C24A"), 5, 0.3)
    glow(ctx, 1450, 470, 80, hx("#7CF2B2"), 0.8*bump(t, 2.8, 3.6))
    LV(ctx, S, t, lerp(700, 980, seg(t, 0, 1.8)), at(320, s), s, ra=lerp(8, 75, seg(t, 2.0, 2.7)) - 60*seg(t, 3.6, 4.3),
       look=0.6, phones="neck")

@shot("4.02", 4, lines=[("V007", 0.3)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 1.2); s = 1.9; TK(ctx, S, t, 960, at(420, s), s, la=45, ra=45, emo="smile", brow="up", glow=1.4)

@shot("4.03", 5)
def _(ctx, S, t, T):
    camz(ctx, 1.9, 960, 520); bus_interior(ctx, t, "back")
    x, y, k = P(0, 600, 0.9); LV(ctx, S, t, x, y - 330*k + seg(t, 0, 1.5)*0, k*0.95, seated=True, look=-1, turn=-0.5)

@shot("4.04", 7, lines=[("V008", 0.4)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 1.0); s = 1.4
    TK(ctx, S, t, 1320, at(360, s), s, seated=True, turn=-0.6, look=-0.8, la=40 + 10*math.sin(t*1.5), head_dy=20)
    LV(ctx, S, t, 330, at(330, 1.9), 1.9, turn=-0.9, look=-1, seated=True)

@shot("4.05", 4)
def _(ctx, S, t, T):
    bus_window_cu(ctx, t); ctx.set_source_rgba(0.1, 0.1, 0.12, 0.5); ctx.paint(); s = 3.0
    LV(ctx, S, t, 960, at(520, s), s, look=-0.8, emo="hurt", brow="sad" if t > 1.2 else "neutral")

@shot("4.06", 5)
def _(ctx, S, t, T):
    bus_window_cu(ctx, t)
    LV(ctx, S, t, 760, at(560, 2.8), 2.8, alpha=0.38, look=lerp(-0.6, 0.9, seg(t, 2.2, 2.8)))
    tikhon(ctx, 1500, at(500, 2.2), 2.2, alpha=0.28, desat=TD, glow=1.5)
    drops_on_glass(ctx, 0, 0, W, H, t, 12, 90, 0.35)

# ======================= СЦЕНА 5 =======================
@shot("5.01", 6)
def _(ctx, S, t, T): phone(ctx, t, "chat", seg(t, 3.3, 3.8))

@shot("5.02", 3)
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.3); s = 2.8
    PR(ctx, S, t, "—", 960, at(540, s), s, MARINA, look=-0.2, lookup=-0.8, brow="up")
    glow(ctx, 960, 1100, 700, hx("#CFE3FF"), 0.35)

@shot("5.03", 4, sfx=[("ding", 0.5), ("glitch", 0.6), ("whoosh", 0.7)],
      post=lambda t: dict(glitch=bump(t, 0.6, 1.6)*1.2))
def _(ctx, S, t, T):
    phone(ctx, t, "chat", 1.0, flash=bump(t, 0.4, 1.4))
    k = seg(t, 0.7, 2.2)
    if k > 0:
        s = lerp(0.1, 2.6, k); PG(ctx, S, t, 960, at(lerp(560, 300, k), s), s, alpha=min(1, k*2), badge="99+", emo="smug")

@shot("5.04", 4, sfx=[("land", 0.8)], post=lambda t: dict(glitch=bump(t, 0.0, 0.5)))
def _(ctx, S, t, T):
    camz(ctx, 1.0, rot=sway(t)); bus_interior(ctx, t, "front", split=seg(t, 0.5, 1.5))
    x, y, k = P(-40, 600, 0.28); jump = math.sin(clamp(t/0.8)*math.pi)*200*(t < 0.8)
    ctx.save(); ctx.translate(x, y - jump - 500*k*0.9); ctx.rotate(-clamp(t/0.8)*2*math.pi if t < 0.8 else 0)
    PG(ctx, S, t, 0, 500*k*0.9, k*0.9, badge="99+", emo="smug", la=110 if t > 0.8 else 40, ra=110 if t > 0.8 else 40)
    ctx.restore()

@shot("5.05", 3)
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.3, 0.8); s = 1.2
    PR(ctx, S, t, "—", 600, at(360, s), s, MARINA, emo="smile", lookup=-0.5, seated=True)
    PG(ctx, S, t, 1380, at(330, s), s, badge="99+", emo="smug")
    spark(ctx, (640, 900), (1380, 300), seg(t, 0.3, 2.0), BLUE, 10)

@shot("5.06", 6, lines=[("V009", 0.2)], sfx=[("swipe", 3.5)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.4, 1.0); s = 1.2
    PG(ctx, S, t, 960, at(330, s), s, badge="99+", la=60 + 35*math.sin(t*5), ra=80 + 40*math.sin(t*4 + 1), emo="smug", look=math.sin(t*2))

@shot("5.07", 5, lines=[("V010", 0.3)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.4, 1.0); s = 1.9
    PG(ctx, S, t, 960, at(420, s), s, badge="99+", brow="frown", look=math.sin(t*1.7), emo="sad", turn=math.sin(t*1.1)*0.5)

@shot("5.08", 6, lines=[("V011", 0.6), ("V012", 0.3)], sfx=[("glitch", 0.1)], post=lambda t: dict(glitch=bump(t, 0.05, 0.4)))
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.9, 0.9); s = 1.2
    if t > 0.25: PG(ctx, S, t, 760, at(330, s), s, badge="99+", ra=80, turn=0.6, look=1, emo="smug")
    TK(ctx, S, t, 1300, at(330, s), s, turn=-0.5, look=-1)

@shot("5.09", 3, sfx=[("tick_soft", 1.5)])
def _(ctx, S, t, T): badge(ctx, t, "99+" if t < 1.5 else "100+")

@shot("5.10", 4, lines=[("V013", 0.3)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.4, 1.0); s = 1.9; startled = t > 2.4
    PG(ctx, S, t, 960, at(420, s), s, badge="100+", brow="shock" if startled else "frown", lookup=-1 if startled else 0,
       look=-0.5 if startled else 0.5, head_dy=-20 if startled else 0)

@shot("5.11", 3)
def _(ctx, S, t, T): bus_bokeh(ctx, t, 0.2, 1.0); carrier(ctx, 960, 1000, 3.2, lit=BLUE)

@shot("5.12", 4, lines=[("V014", 0.2), ("V015", 0.2)], sfx=[("purr", 3.0)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.8, 0.8); s = 1.2
    PG(ctx, S, t, 760, at(330, s), s, badge="100+", turn=0.6, look=1, brow="up")
    TK(ctx, S, t, 1300, at(330, s), s, turn=-0.5, look=-1)
    carrier(ctx, 360, 1150, 1.6, yawn=bump(t, 2.9, 3.9))

@shot("5.13", 4)
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.5, 0.3); s = 1.3; LV(ctx, S, t, 960, at(380, s), s, hood=t > 1.2, emo="smile", look=-0.6, seated=True,
                                             ra=lerp(8, 150, bump(t, 0.4, 1.4)))

# ======================= СЦЕНА 6 =======================
def holo(ctx, t, x, y, s):
    glow(ctx, x, y, 420*s, hx("#F2C14E"), 0.35)
    ctx.save(); ctx.translate(x, y); ctx.scale(s*abs(math.cos(t*0.8)) + 0.05, s)
    ctx.set_source_rgba(1, 0.85, 0.35, 0.75); rrect(ctx, -180, -180, 360, 360, 70); ctx.fill()
    ctx.set_source_rgba(0.2, 0.15, 0.05, 0.8); rrect(ctx, -110, -40, 220, 90, 30); ctx.fill()
    ctx.arc(-60, 60, 26, 0, 6.3); ctx.fill(); ctx.arc(60, 60, 26, 0, 6.3); ctx.fill()
    ctx.restore()
    text(ctx, "Мигом", x, y + 260*s, 60*s, (1, 0.9, 0.5, 0.9), bold=True)

@shot("6.01", 7, sfx=[("holo", 0.2)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.6, 0.8); camz(ctx, lerp(1, 1.08, t/T)); holo(ctx, t, 960, 300, 0.9); s = 1.35
    PG(ctx, S, t, 520, at(520, s), s, badge="100+", ra=lerp(40, 140, seg(t, 0.3, 1.0)), emo="smug", turn=0.4, look=1, lookup=0.6)
    TK(ctx, S, t, 1420, at(520, s), s, lookup=1, look=-0.6, turn=-0.3)

@shot("6.02", 6, lines=[("V016", 0.3)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.3, 1.0); holo(ctx, t, 1500, 300, 0.5); s = 1.2
    PG(ctx, S, t, 900, at(330, s), s, badge="100+", la=60 + 50*abs(math.sin(t*2.2)), ra=70 + 20*math.sin(t*3), emo="smug")

@shot("6.03", 4, lines=[("V017", 0.6)])
def _(ctx, S, t, T): bus_bokeh(ctx, t, 1.0); s = 1.9; TK(ctx, S, t, 960, at(420, s), s, look=-0.4, brow="sad")

@shot("6.04", 4, lines=[("V018", 0.5)])
def _(ctx, S, t, T): bus_bokeh(ctx, t, 0.2, 1.0); s = 1.9; PG(ctx, S, t, 960, at(420, s), s, badge="100+", jitter=0, glow=0.8)

@shot("6.05", 8, lines=[("V019", 0.4), ("V020", 0.3), ("V021", 0.5)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.8, 0.8); s = 1.5
    TK(ctx, S, t, 560, at(380, s), s, turn=0.9, look=1)
    PG(ctx, S, t, 1360, at(380, s), s, badge="100+", turn=-0.9, look=-1, lookup=0.6 if 3.0 < t < 4.6 else 0)

@shot("6.06", 4, lines=[("V022", 0.3)], sfx=[("snap", 2.3), ("ding", 2.4), ("brake", 0.0)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.3, 1.0); s = 1.2; x = 960; y = at(330, s)
    PG(ctx, S, t, x, y, s, badge="100+", ra=lerp(20, 110, seg(t, 1.6, 2.2)), emo="smug")
    hx_, hy = hand_at(x, y, s, 1, 110, sh=(175, -770), L=330); glow(ctx, hx_, hy, 160, BLUE, 0.9*bump(t, 2.3, 2.7))

@shot("6.07", 4)
def _(ctx, S, t, T): phone(ctx, t, "taxi", t/T)

@shot("6.08", 5, lines=[("V023", 0.4)], sfx=[("doors", 4.2)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.7, 0.5); s = 1.15; rise = seg(t, 3.4, 4.6)
    PR(ctx, S, t, "Бабушка", 960, at(400 - rise*200, s), s, GRANNY, seated=True, lookup=-0.6, look=-0.3)
    carrier(ctx, 960 + rise*80, 1080 - rise*120, 0.95)

@shot("6.09", 5, sfx=[("spark_down", 0.8), ("spark_up", 1.6)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.7, 0.7); s = 1.15
    TK(ctx, S, t, 560, at(330, s), s, turn=0.6, look=1, brow="sad")
    PG(ctx, S, t, 1360, at(330, s), s, badge="100+", emo="smug")
    spark(ctx, (1900, 1050), (560, 250), seg(t, 0.5, 2.6), AMBER, 9, fade_mid=True)
    spark(ctx, (1900, 1050), (1360, 280), seg(t, 1.4, 2.6), BLUE, 10)

@shot("6.10", 4, sfx=[("taxi_go", 1.8)])
def _(ctx, S, t, T):
    bus_window_cu(ctx, t*0.2); tx = lerp(860, 2600, seg(t, 1.8, 4.0))
    shape(ctx, lambda: rrect(ctx, tx - 520, 520, 1040, 320, 80), hx("#F2C14E"), 6, 0.3)
    ctx.set_source_rgba(0.15, 0.2, 0.3, 1); rrect(ctx, tx - 400, 400, 640, 200, 60); ctx.fill()
    shape(ctx, lambda: rrect(ctx, tx - 380, 380, 600, 60, 20), hx("#F2C14E"), 5, 0.2)
    ctx.save(); rrect(ctx, tx - 390, 440, 620, 160, 30); ctx.clip(); carrier(ctx, tx - 100, 640, 0.85, blink=bump(t, 1.0, 1.4) > 0.5); ctx.restore()
    for wx in (tx - 330, tx + 330): shape(ctx, lambda wx=wx: ell(ctx, wx, 840, 90, 90), hx("#1A1A1E"), 5, 0.2)
    drops_on_glass(ctx, 0, 0, W, H, t, 14, 140, 0.4)

@shot("6.11", 5, lines=[("V024", 0.3)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.3, 1.0); s = 1.2
    PG(ctx, S, t, 960, at(330, s), s, badge="100+", la=lerp(10, 90, seg(t, 0.2, 0.8)), ra=lerp(10, 90, seg(t, 0.2, 0.8)), emo="smug", brow="up")

@shot("6.12", 4, lines=[("V025", 1.0)])
def _(ctx, S, t, T): bus_bokeh(ctx, t, 0.6); s = 3.0; TK(ctx, S, t, 960, at(560, s), s, look=-0.9, lookup=-0.5, brow="sad", emo="sad")

@shot("6.13", 12, lines=[("V026", 0.6)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, lerp(0.9, 0.4, t/T)); camz(ctx, lerp(1.0, 1.18, t/T), 1100, 560); s = 3.0
    TK(ctx, S, t, 1200, at(560, s), s, look=-0.7, brow="sad", glow=lerp(1, 0.4, t/T), turn=-0.3)
    PG(ctx, S, t, 300, at(460, 3.4), 3.4, alpha=0.55, badge="100+", turn=0.8, glow=0.4)

@shot("6.14", 8, lines=[("V027", 3.6)], tail=1.6)
def _(ctx, S, t, T):
    bus_interior(ctx, t, "back", split=0.6)
    x, y, k = P(0, 600, 0.9); LV(ctx, S, t, x, y - 330*k, k*0.95, seated=True, hood=True, look=0)
    x, y, k = P(-520, 600, 0.05); PG(ctx, S, t, x, y, k*0.95, badge="100+", turn=0.5, look=1, emo="smug")
    x, y, k = P(520, 600, 0.05); TK(ctx, S, t, x, y, k*0.95, turn=-0.5, look=-1, brow="sad", glow=0.5)

# ======================= СЦЕНА 7 =======================
@shot("7.01", 5, sfx=[("glitch", 0.5)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.8, 0.8); s = 1.2
    PG(ctx, S, t, 760, at(330, s), s, badge="100+", turn=1 if t > 0.58 else 0, look=1 if t > 0.58 else 0, brow="shock")
    k = seg(t, 0.8, 2.2); TK(ctx, S, t, 1260, at(330, s), s, turn=k, look=k, brow="shock" if k > 0.5 else "neutral")

@shot("7.02", 3, lines=[("V028", 1.7)])
def _(ctx, S, t, T):
    if t < 1.5:
        import random as R; badge(ctx, t, str(R.Random(int(t*24)).randint(10, 999)))
    else:
        bus_bokeh(ctx, t, 0.4, 1.0); s = 1.9; PG(ctx, S, t, 960, at(420, s), s, badge="!", brow="shock", look=1)

@shot("7.03", 5)
def _(ctx, S, t, T):
    z = lerp(1.0, 2.4, ease(t/T)); camz(ctx, z, 960, lerp(540, 420, ease(t/T))); bus_interior(ctx, t, "back")
    x, y, k = P(0, 600, 0.9); LV(ctx, S, t, x, y - 330*k, k*0.95, seated=True, hood=False, brow="up" if t > 2.5 else "neutral")

@shot("7.04", 5, lines=[], sfx=[("whistle", 1.6)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.5, 0.5); s = 1.3; ph = "ears" if t > 1.0 else "neck"
    LV(ctx, S, t, 960, at(380, s), s, phones=ph, turn=-0.7 if t > 1.2 else 0, look=-1 if t > 1.2 else 0,
       mouth=0.25 if 1.6 < t < 4.6 else 0, la=lerp(8, 150, bump(t, 0.3, 1.1)), ra=lerp(8, 150, bump(t, 0.3, 1.1)), seated=True)

@shot("7.05", 6, sfx=[("glitch", 0.7), ("glitch", 2.2), ("ding_ear", 3.5), ("glitch", 4.4)],
      post=lambda t: dict(glitch=0.5*(bump(t, 0.7, 0.9) + bump(t, 2.2, 2.4) + bump(t, 4.4, 4.6))))
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.4, 1.0); s = 3.0
    LV(ctx, S, t, 1350, at(560, s), s, phones="ears", turn=-0.7, look=-1, blink=4.5 < t < 4.7)
    i = int(t / 0.75); pos = [(520, 480), (420, 600), (640, 420), (480, 520), (560, 640), (400, 470), (600, 560), (500, 500)][i % 8]
    PG(ctx, S, t, pos[0], at(pos[1], 2.6), 2.6, badge="!", mouth=[1, 0.2, 0.8, 0, 1, 0.5, 0.9, 0.3][i % 8],
       brow=["up", "frown", "shock", "sad"][i % 4], tilt=[-15, 10, 20, -8][i % 4], turn=0.8, la=120 + 30*math.sin(t*12))

@shot("7.06", 5, lines=[("V030", 0.2), ("V031", -9)], sfx=[("glitch", 3.8), ("whoosh", 3.9)],
      post=lambda t: dict(glitch=bump(t, 3.8, 4.4)))
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.5, 1.0); s = 1.3; fly = seg(t, 3.9, 4.5)*1400
    LV(ctx, S, t, 1300, at(380, s), s, phones="ears", seated=True, turn=-0.4, brow="sad")
    PG(ctx, S, t, 640, at(330, s) - fly, s, badge="!", la=130, ra=130, brow="shock", turn=0.6, look=1)

@shot("7.07", 8, lines=[("V033", 1.4)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.6, 0.4); s = 1.3
    LV(ctx, S, t, 960, at(380, s), s, phones="ears" if t < 1.0 else "neck", la=lerp(8, 150, bump(t, 0.2, 1.0)), ra=lerp(8, 150, bump(t, 0.2, 1.0)),
       seated=True, lookup=0.6, brow="sad")

@shot("7.08", 4, sfx=[("radio_up", 2.4)])
def _(ctx, S, t, T):
    def lv(c):
        x, y, k = P(0, 600, 0.9); LV(c, S, t, x, y - 330*k, k*0.95, seated=True, mouth=0.5*abs(math.sin(t*9)))
    mirror(ctx, t, lv)
    ctx.set_source_rgba(0.9, 0.75, 0.6, 1); rrect(ctx, 260, 760, 320, 60, 20); ctx.fill()

@shot("7.09", 5, lines=[("V034", 2.4)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 1.0); s = 1.2; sit = seg(t, 0.3, 2.0)
    TK(ctx, S, t, 960, at(330 + sit*160, s), s, seated=sit > 0.5, brow="sad", look=0.4, lookup=-0.3*(1-sit), emo="neutral")

@shot("7.10", 6, lines=[("V035", 0.5)])
def _(ctx, S, t, T): bus_bokeh(ctx, t, 0.8); s = 1.9; LV(ctx, S, t, 960, at(420, s), s, look=0.6, brow="neutral", phones="neck")

@shot("7.11", 4, lines=[("V036", 0.3)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 1.0)
    if t < 2.8: s = 1.9; TK(ctx, S, t, 960, at(420, s), s, brow="sad", look=-0.6, lookup=-0.6, head_dy=10)
    else: s = 1.9; LV(ctx, S, t, 960, at(420, s), s, emo="smile", look=0.5, phones="neck")

@shot("7.12", 4, lines=[("V037", 0.3)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.4, 1.0)
    ctx.set_source_rgba(0.82, 0.84, 0.88, 1); ctx.set_line_width(26); ctx.move_to(0, 120); ctx.line_to(W, 120); ctx.stroke()
    ctx.save(); ctx.translate(960, 120 + 30*math.sin(t*3)*0.3); ctx.rotate(math.pi + math.sin(t*2.5)*0.12)
    PG(ctx, S, t, 0, 0 + 20, 0.95, badge="!", la=175, ra=60, brow="frown")
    ctx.restore()

@shot("7.13", 7, sfx=[("sparks", 0.5)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 1.2); s = 2.4
    LV(ctx, S, t, 600, at(520, s), s, turn=1, look=1, lookup=0.3, phones="neck")
    TK(ctx, S, t, 1380, at(470, s), s, turn=-1, look=-1, desat=TD*(1 - bump(t, 2.0, 5.5)), glow=1 + 0.6*bump(t, 1.5, 6))
    for i in range(10):
        k = ((t - 0.5 - i*0.4) % 2.2) / 1.6
        if t > 0.5 + i*0.4: spark(ctx, (720, 470), (1280, 520), k, AMBER, 6, arc=-60 - (i % 3)*30)

@shot("7.14", 4, lines=[("V038", 1.8)])
def _(ctx, S, t, T):
    bus_bokeh(ctx, t, 0.6, 1.0); s = 1.9
    PG(ctx, S, t, 960, at(420, s), s, badge="!" if t > 1.0 else "100+", emo="smug" if t < 1.2 else "neutral", look=0.7, brow="neutral" if t < 1.2 else "sad")

@shot("7.15", 4, lines=[("V039", 0.3)], sfx=[("brake", 0.0), ("doors", 4.6)])
def _(ctx, S, t, T):
    src(ctx, hx("#1A1C22")); ctx.paint()
    window_strip(ctx, [(0, 0), (W, 0), (W, 620), (0, 620)], t*0.2, 3)
    s = 2.4; PR(ctx, S, t, "Костя", 900, at(560, s), s, KOSTYA, turn=-0.3, look=-1, seated=True)
    ctx.set_source_rgba(0.12, 0.12, 0.14, 1); ctx.set_line_width(60); ell(ctx, 1000, 1150, 600, 260); ctx.stroke()

# ======================= СЦЕНА 8 (ДЕПО) =======================
@shot("8.01", 5, sfx=[("rain_depot", 0), ("doors", 0.3), ("steps", 1.0)])
def _(ctx, S, t, T):
    depot(ctx, t, rain=lerp(1, 0.6, t/T)); s = 0.3
    LV(ctx, S, t, lerp(1960, 1640, seg(t, 0.4, 4)), 900, s, look=-1, turn=-0.5)

def depot_close(ctx, t, z=2.3):
    ctx.save(); camz(ctx, z, 1690, 640); depot(ctx, t, rain=0.4); ctx.restore()

@shot("8.02", 8, lines=[("V040", 0.6), ("V041", 0.5)])
def _(ctx, S, t, T):
    depot_close(ctx, t)
    ping(ctx, 1500, 330, 0.28, seated=True, turn=-1, look=-1, glow=0.6, alpha=0.9)
    s = 1.15; TK(ctx, S, t, 620, at(330, s), s, turn=0.5, look=1)
    LV(ctx, S, t, 1360, at(400, s), s, turn=-0.5, look=-1, la=lerp(8, 30, bump(t, 4.2, 5.2)), ra=lerp(8, 30, bump(t, 4.2, 5.2)))

@shot("8.03", 5, lines=[("V042", 0.6)])
def _(ctx, S, t, T):
    ctx.save(); camz(ctx, 4.0, 1690, 520); depot(ctx, t, rain=0.3); ctx.restore()
    s = 1.9; TK(ctx, S, t, 960, at(420, s), s, emo="smile", look=0.5, glow=1.2)

@shot("8.04", 6, sfx=[("wind", 0.8)])
def _(ctx, S, t, T):
    ctx.save(); camz(ctx, 4.0, 1690, 520); depot(ctx, t, rain=0.3); ctx.restore()
    glow(ctx, 1500, 300, 1000, AMBER, 0.35); s = 4.6
    LV(ctx, S, t, 960, at(560, s), s, lookup=1, look=0.3, bangs_up=seg(t, 1.0, 2.2), spark_eye=bump(t, 3.0, 4.6)*(0.6 + 0.4*math.sin(t*20)))
    RAIN2.draw(ctx, t, 0.25)

@shot("8.05", 4.75, sfx=[("tick_loud", 0.0)])
def _(ctx, S, t, T):
    ctx.save(); camz(ctx, 4.0, 1690, 520); depot(ctx, t, rain=0.3); ctx.restore()
    s = 3.0; TK(ctx, S, t, 960, at(560, s), s, brow="shock", emo="neutral", look=0.3, lookup=-0.4)

@shot("8.06", 0.25, mode="flash", sfx=[("flash_cry", 0.0)], tail=0)
def _(ctx, S, t, T): boot_flash(ctx, t)

@shot("8.07", 6, lines=[("V043", 0.4), ("V044", 0.4)])
def _(ctx, S, t, T):
    depot_close(ctx, t); s = 1.15
    TK(ctx, S, t, 620, at(330, s), s, turn=0.5 - seg(t, 1.0, 2.0)*0.9, look=1 - seg(t, 1.0, 2.0)*1.8, brow="sad")
    LV(ctx, S, t, 1360, at(400, s), s, turn=-0.5, look=-1, brow="up")

@shot("8.08", 9, lines=[("V045", 2.6), ("V046", 0.6), ("V047", 1.0)], sfx=[("steps", 0.2), ("steps", 7.4)])
def _(ctx, S, t, T):
    ctx.save(); camz(ctx, 1.5, 1500, 620); depot(ctx, t, rain=0.4); ctx.restore()
    walk = seg(t, 0.2, 2.4); away = seg(t, T - 1.8, T)
    lx = lerp(1300, 520, walk) - away*400; bob = abs(math.sin(two(t)*7))*12*(walk < 1 or away > 0)
    LV(ctx, S, t, lx, 960 - bob, 0.55, turn=-0.8 if walk < 1 else 0.2, look=-1 if walk < 1 else 0.6, alpha=1 - away)
    TK(ctx, S, t, 1500, 960, 0.55, turn=-0.6, look=-1)

@shot("8.09", 6)
def _(ctx, S, t, T):
    ctx.save(); camz(ctx, 4.0, 1690, 520); depot(ctx, t, rain=0.2); ctx.restore()
    fl = 0.55 + 0.45*math.sin(t*9)*math.sin(t*3.7)
    hand(ctx, 960, 620, 1.2, 180, glowk=fl)
    ctx.set_source_rgba(*AMBER[:3], 0.15*fl); ctx.paint()

@shot("8.10", 4)
def _(ctx, S, t, T):
    ctx.save(); camz(ctx, 1.5, 1500, 620); depot(ctx, t, rain=0.3); ctx.restore()
    TK(ctx, S, t, 1500, 960, 0.55, alpha=0.86 + 0.06*math.sin(t*7), look=-0.5)
    ping(ctx, 1560, 485, 0.25, seated=True, turn=-1, look=-1, glow=0.6)

@shot("8.11", 6, sfx=[("splash", 1.5), ("glitch", 1.6), ("whoosh", 1.7)], post=lambda t: dict(glitch=bump(t, 1.5, 2.6)))
def _(ctx, S, t, T):
    depot(ctx, t, rain=0.3); camz(ctx, 1.0)
    glow(ctx, 900, 960, 260, hx("#3FE08A"), 0.6); ctx.set_source_rgba(0.25, 0.9, 0.55, 0.5); ell(ctx, 900, 960, 180, 40); ctx.fill()
    text(ctx, "АПТЕКА", 900, 975, 46, hx("#3FE08A"), bold=True, a=0.6)
    fall = seg(t, 0.4, 1.5); y = lerp(500, 960, fall)
    if t < 2.8: ping(ctx, lerp(1300, 900, fall), y, 0.45*(1 - seg(t, 1.5, 2.8)*0.7), badge="", turn=-0.5, alpha=1 - seg(t, 1.6, 2.8), jitter=t)

# ======================= СЦЕНА 9 (СТЕРИЛЬНЫЙ РЕЖИМ) =======================
@shot("9.01", 4, mode="sterile", sfx=[("lenta", 0.0)])
def _(ctx, S, t, T):
    lenta(ctx, t); k = seg(t, 0.3, 2.6); PG(ctx, S, t, lerp(2200, 960, k), at(330, 1.1), 1.1, badge="3", la=150, ra=150)

def blue_shadow(ctx, x, y, w, a=0.35):
    ctx.set_source_rgba(*BLUE[:3], a); ell(ctx, x, y, w, w*0.16); ctx.fill()

@shot("9.02", 6, mode="sterile", sfx=[("door_soft", 0.5), ("porcelain", 3.0)])
def _(ctx, S, t, T):
    office(ctx, t); lada_back(ctx, 960, 760, 0.62, cup=t > 3.0)
    if 2.9 < t < 3.4: glow(ctx, 1040, 470, 120, CREAM, 0.8)
    blue_shadow(ctx, 960, 1060, 120); PG(ctx, S, t, 960, 1060, 0.5, badge="3", jitter=0, la=lerp(8, 30, bump(t, 1, 2)))

@shot("9.03", 8, mode="sterile", lines=[("V048", 0.4)])
def _(ctx, S, t, T):
    office(ctx, t); s = 1.2
    blue_shadow(ctx, 960, 1080 + 40, 300)
    PG(ctx, S, t, 960, at(330, s), s, badge="3", la=50 + 30*math.sin(t*3), ra=60 + 20*math.sin(t*2.6), emo="smile" if t < 6 else "neutral",
       brow="up" if t > 7 else "neutral")

@shot("9.04", 4, mode="sterile", lines=[("V049", 1.0)])
def _(ctx, S, t, T): office(ctx, t); camz(ctx, 1.0); lada_back(ctx, 960, 2200, 2.0, cup=True)

@shot("9.05", 8, mode="sterile", lines=[("V050", 0.4), ("V051", 0.6)])
def _(ctx, S, t, T):
    office(ctx, t); lada_back(ctx, 1300, 760, 0.55, cup=True); s = 1.0
    blue_shadow(ctx, 600, 1070, 200); PG(ctx, S, t, 600, at(380, s), s, badge="3", turn=0.6, look=1, brow="up", jitter=0)

@shot("9.06", 6, mode="sterile", lines=[("V052", 0.3), ("V053", -9)])
def _(ctx, S, t, T):
    office(ctx, t); s = 1.9; beam = t > 4.2
    PG(ctx, S, t, 960, at(420, s), s, badge="" if beam else "3", emo="beam" if beam else "neutral", brow="up" if beam else "shock", glow=1.5 if beam else 1)

@shot("9.07", 4, mode="sterile", sfx=[("steps_soft", 0.3)])
def _(ctx, S, t, T):
    office(ctx, t); k = seg(t, 0.4, 3.4)
    blue_shadow(ctx, 960, lerp(1050, 820, k), lerp(240, 0.1, k))
    PG(ctx, S, t, 960, lerp(1050, 820, k), lerp(0.85, 0.55, k), badge="", jitter=0)

# ======================= СЦЕНА 10 =======================
@shot("10.01", 10, mode="sterile", sfx=[("card_slide", 1.0)])
def _(ctx, S, t, T): card_table(ctx, t, seg(t, 1.0, 3.0))

@shot("10.02", 5, mode="title", sfx=[("tick_late", 1.15), ("ding", 2.1)])
def _(ctx, S, t, T): title_bg(ctx)

@shot("END", 8, mode="title")
def _(ctx, S, t, T):
    title_bg(ctx); a = seg(t, 0.3, 1.2)*(1 - seg(t, 7, 8))
    text(ctx, "БОГИ МЕЛОЧЕЙ", 960, 380, 90, (0.96, 0.92, 0.82, 1), font="DejaVu Serif", bold=True, a=a)
    text(ctx, "Серия 1. «Конечная»", 960, 470, 50, (0.85, 0.8, 0.7, 1), font="DejaVu Serif", italic=True, a=a)
    for i, l in enumerate(["Черновая версия: анимация и звук созданы программно", "Голоса: Piper TTS (временные, роль Тихона — на кастинге)",
                           "Продолжение следует…"]):
        text(ctx, l, 960, 620 + i*62, 34, (0.7, 0.7, 0.72, 1), a=a)

# ---------- раскладка таймлайна ----------
def layout():
    t = 0.0; out = []
    for sh in SH:
        placed = []; prev = 0.0
        for vid, off in sh.lines:
            d = sh.cut.get(vid, VO[vid]["dur"])
            st = max(off, prev + 0.25) if off >= 0 else prev + 0.35
            placed.append((vid, t + st, t + st + d)); prev = st + d
        dur = max(sh.plan, prev + sh.tail) if sh.lines else sh.plan
        out.append(dict(shot=sh, start=t, dur=dur, placed=placed)); t += dur
    return out, t
