"""Марионетки персонажей (cut-out). Координаты: ноги в (0,0), рост ≈ 1000 ед. вверх (y<0)."""
import math, cairo
from core import *

AMBER = hx("#F2A541"); OCHRE = hx("#B5782A"); CHOC = hx("#6B4A33"); BROWN = hx("#4A3326")
BLUE = hx("#3FD0FF"); WHITE = hx("#F4F8FB"); RED = hx("#FF3B47")
GREEN = hx("#2F4A3A"); TEE = hx("#8A8F94"); CREAM = hx("#F5EFE6"); GOLD = hx("#E6D3A3")
SKIN_T = hx("#E2A97E"); SKIN_P = hx("#F3DCCD"); SKIN_L = hx("#EBC3A4"); GREY_H = hx("#C9C6C0")

class Pose(dict):
    def __getattr__(s, k): return s.get(k, DEF.get(k))
DEF = dict(mouth=0.0, blink=False, look=0.0, lookup=0.0, turn=0.0, brow="neutral", la=8, ra=8, glow=1.0,
           alpha=1.0, seated=False, emo="neutral", desat=0.0, badge="", jitter=0.0, hood=False,
           phones="neck", bangs_up=0.0, eyes_closed=False, cap_off=False, tilt=0.0, cup=False,
           spark_eye=0.0, lean=0.0, head_dy=0.0)

def _begin(ctx, x, y, s, p):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    if p.alpha < 1: ctx.push_group()
    return 4.0 / s if s > 0 else 4

def _end(ctx, p):
    if p.alpha < 1:
        ctx.pop_group_to_source(); ctx.paint_with_alpha(p.alpha)
    ctx.restore()

def arm(ctx, sx, sy, ang, side, length, width, col, hand, lw, glowc=None, shade=0.3):
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(math.radians(ang if side < 0 else -ang))
    shape(ctx, lambda: rrect(ctx, -width/2, -width*0.3, width, length, width/2), col, lw, shade)
    if glowc: glow(ctx, 0, length, width*1.6, glowc, 0.45)
    shape(ctx, lambda: ell(ctx, 0, length, width*0.52, width*0.55), hand, lw, 0.2)
    ctx.restore()

def eyes(ctx, cx, cy, dx, p, lw, white=(0.97,0.96,0.93,1), iris=(0.3,0.3,0.3,1), r=(14,11), ir=7,
         glowc=None, tired=False):
    for sgn in (-1, 1):
        ex = cx + sgn*dx
        if p.blink or p.eyes_closed:
            ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(lw*0.9)
            ctx.move_to(ex - r[0], cy); ctx.curve_to(ex-r[0]/2, cy+r[1]*0.6, ex+r[0]/2, cy+r[1]*0.6, ex+r[0], cy); ctx.stroke()
            continue
        if tired:
            ctx.set_source_rgba(0.45, 0.35, 0.45, 0.45); ell(ctx, ex, cy + r[1]*1.05, r[0]*1.05, r[1]*0.55); ctx.fill()
        ell(ctx, ex, cy, r[0], r[1]); fill_line(ctx, white, lw*0.7)
        ix, iy = ex + p.look*r[0]*0.45, cy - p.lookup*r[1]*0.4
        if glowc: glow(ctx, ix, iy, ir*3.2, glowc, 0.7)
        src(ctx, iris); ctx.arc(ix, iy, ir, 0, 2*math.pi); ctx.fill()
        ctx.set_source_rgba(0.05,0.05,0.08,1); ctx.arc(ix, iy, ir*0.45, 0, 2*math.pi); ctx.fill()
        if p.spark_eye > 0 and sgn == 1:
            glow(ctx, ix, iy, ir*2.5, AMBER, 0.9*p.spark_eye)
        ctx.set_source_rgba(1,1,1,0.95); ctx.arc(ix - ir*0.35, iy - ir*0.4, ir*0.3, 0, 2*math.pi); ctx.fill()

def brows(ctx, cx, cy, dx, p, lw, col, thick=6, length=34):
    for sgn in (-1, 1):
        bx = cx + sgn*dx
        tilt = {"sad": -10*sgn, "up": 0, "frown": 10*sgn, "neutral": 0, "shock": 0}.get(p.brow, 0)
        dy = {"up": -8, "shock": -14}.get(p.brow, 0)
        ctx.save(); ctx.translate(bx, cy + dy); ctx.rotate(math.radians(tilt))
        ctx.set_source_rgba(*col[:3], 1); ctx.set_line_width(thick); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.move_to(-length/2, 3); ctx.curve_to(-length/4, -4, length/4, -4, length/2, 2); ctx.stroke(); ctx.restore()
    ctx.set_line_cap(cairo.LINE_CAP_BUTT)

def mouth(ctx, mx, my, p, lw, w=20, smile=False):
    o = clamp(p.mouth)
    if o > 0.05:
        ell(ctx, mx, my + o*4, w*(0.75+0.25*o), 3 + o*13); fill_line(ctx, hx("#5A2A24"), lw*0.6)
    else:
        ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(lw*0.8)
        k = 7 if (smile or p.emo == "smile") else (-6 if p.emo in ("sad", "hurt") else 0)
        ctx.move_to(mx - w*0.7, my); ctx.curve_to(mx - w*0.3, my + k, mx + w*0.3, my + k, mx + w*0.7, my); ctx.stroke()

# ======================= ТИХОН =======================
def tikhon(ctx, x, y, s, **kw):
    p = Pose(kw); lw = _begin(ctx, x, y, s, p)
    capc = desat(light(OCHRE, 0.05), p.desat); jack = OCHRE; shoulder_c = desat(OCHRE, p.desat*0.7)
    if p.glow > 0: glow(ctx, 0, -520, 760, AMBER, 0.28*p.glow)
    if not p.seated:
        for sx in (-62, 62):
            shape(ctx, lambda sx=sx: rrect(ctx, sx-44, -440, 88, 420, 18), BROWN, lw, 0.3)
            shape(ctx, lambda sx=sx: ell(ctx, sx + (8 if sx>0 else -8), -14, 58, 26), hx("#2E211B"), lw, 0.2)
    # руки за телом (дальние) не рисуем — cut-out
    arm(ctx, -200, -755, p.la, -1, 340, 86, jack, SKIN_T, lw, AMBER if p.glow>0 else None)
    # туловище
    shape(ctx, lambda: (ctx.move_to(-212, -780), ctx.curve_to(-235, -600, -225, -470, -200, -415),
                        ctx.line_to(200, -415), ctx.curve_to(225, -470, 235, -600, 212, -780), ctx.close_path()), jack, lw, 0.35)
    # плечи (выцветание)
    if p.desat > 0:
        ctx.save(); ctx.move_to(-212,-780); ctx.line_to(212,-780); ctx.line_to(222,-700); ctx.line_to(-222,-700); ctx.close_path()
        src(ctx, light(shoulder_c, 0.25), 0.55*p.desat/0.4 if p.desat<0.4 else 0.55); ctx.fill(); ctx.restore()
    shape(ctx, lambda: rrect(ctx, -58, -780, 116, 360, 20), CHOC, lw, 0.25)      # свитер
    ctx.set_source_rgba(*LINE,1); ctx.set_line_width(lw)
    ctx.move_to(-58, -560); ctx.line_to(-150, -560); ctx.stroke()                  # карман
    # цепочка часов (из правого кармана персонажа = слева в кадре)
    ctx.set_source_rgba(0.85, 0.7, 0.3, 1); ctx.set_line_width(lw*0.9)
    ctx.move_to(-150, -560); ctx.curve_to(-120, -510, -80, -510, -58, -545); ctx.stroke()
    # воротник
    shape(ctx, lambda: poly(ctx, [(-212,-782),(-60,-800),(-20,-700),(-95,-720)]), BROWN, lw, 0.2)
    shape(ctx, lambda: poly(ctx, [(212,-782),(60,-800),(20,-700),(95,-720)]), BROWN, lw, 0.2)
    # значок Н-7 (левая сторона груди персонажа = справа в кадре)
    shape(ctx, lambda: rrect(ctx, 92, -690, 70, 38, 6), hx("#B8BCC0"), lw*0.7, 0.2)
    text(ctx, "Н-7", 127, -662, 24, hx("#2B1E1A"), bold=True)
    arm(ctx, 200, -755, p.ra, 1, 340, 86, jack, SKIN_T, lw, AMBER if p.glow>0 else None)
    # шея
    shape(ctx, lambda: rrect(ctx, -52, -830, 104, 60, 20), CHOC, lw, 0.2)
    # голова
    ctx.save(); ctx.translate(0, p.head_dy); ctx.rotate(math.radians(p.tilt))
    cx = p.turn*22
    for sgn in (-1, 1): shape(ctx, lambda sgn=sgn: ell(ctx, cx + sgn*96 - p.turn*10, -880, 18, 26), SKIN_T, lw, 0.2)
    shape(ctx, lambda: ell(ctx, cx, -885, 98, 108), SKIN_T, lw, 0.25)
    for sgn in (-1, 1): shape(ctx, lambda sgn=sgn: rrect(ctx, cx + sgn*98 - 16, -950, 32, 70, 14), GREY_H, lw*0.7, 0.2)
    ex = cx + p.turn*20
    eyes(ctx, ex, -892, 38, p, lw, iris=hx("#9A6A3A"), r=(15, 11), ir=7)
    brows(ctx, ex, -922, 40, p, lw, GREY_H, thick=11, length=44)
    mouth(ctx, ex + p.turn*8, -823, p, lw, 22)
    # нос-картошка
    shape(ctx, lambda: ell(ctx, ex + p.turn*14, -862, 22, 19), dark(SKIN_T, 0.12), lw*0.8, 0.15)
    # усы-подкова
    m = ex + p.turn*12
    shape(ctx, lambda: (ctx.move_to(m-12, -850), ctx.curve_to(m-55, -858, m-75, -840, m-70, -800),
                        ctx.curve_to(m-60, -790, m-50, -800, m-48, -822), ctx.curve_to(m-30, -836, m-10, -834, m, -832),
                        ctx.curve_to(m+10, -834, m+30, -836, m+48, -822), ctx.curve_to(m+50, -800, m+60, -790, m+70, -800),
                        ctx.curve_to(m+75, -840, m+55, -858, m+12, -850), ctx.close_path()), GREY_H, lw*0.8, 0.25)
    # кепка
    if not p.cap_off:
        shape(ctx, lambda: (ctx.move_to(cx-108, -930), ctx.curve_to(cx-110, -1010, cx+110, -1015, cx+112, -930), ctx.close_path()), capc, lw, 0.3)
        shape(ctx, lambda: ell(ctx, cx + p.turn*40, -930, 92, 17), dark(capc, 0.15), lw, 0.2)
        ctx.set_source_rgba(1, 1, 1, 0.12); ell(ctx, cx - 30, -985, 40, 12); ctx.fill()
    ctx.restore()
    _end(ctx, p)

# ======================= ПИНГ =======================
def ping(ctx, x, y, s, **kw):
    p = Pose(kw)
    if p.jitter: x += math.sin(p.jitter*91.7)*3; y += math.cos(p.jitter*77.3)*2
    lw = _begin(ctx, x, y, s, p)
    if p.glow > 0: glow(ctx, 0, -520, 700, BLUE, 0.3*p.glow)
    if not p.seated:
        for sx in (-46, 46):
            shape(ctx, lambda sx=sx: rrect(ctx, sx-36, -470, 72, 450, 22), hx("#BFC4CA"), lw, 0.25)
            shape(ctx, lambda sx=sx: rrect(ctx, sx-44 + (10 if sx>0 else -10), -40, 88, 40, 18), WHITE, lw, 0.15)
    arm(ctx, -175, -770, p.la, -1, 330, 84, WHITE, SKIN_P, lw)
    shape(ctx, lambda: (ctx.move_to(-190, -790), ctx.curve_to(-215, -620, -200, -470, -175, -430),
                        ctx.line_to(175, -430), ctx.curve_to(200, -470, 215, -620, 190, -790), ctx.close_path()), WHITE, lw, 0.22)
    # светящиеся швы
    for path in [((-190,-790),(-176,-440)), ((190,-790),(176,-440)), ((-110,-560),(110,-560))]:
        ctx.set_source_rgba(*BLUE[:3], 0.35); ctx.set_line_width(lw*3); ctx.move_to(*path[0]); ctx.line_to(*path[1]); ctx.stroke()
        ctx.set_source_rgba(0.75, 0.95, 1, 1); ctx.set_line_width(lw*0.8); ctx.move_to(*path[0]); ctx.line_to(*path[1]); ctx.stroke()
    shape(ctx, lambda: rrect(ctx, -110, -560, 220, 100, 30), light(WHITE,0), lw*0.8, 0.1)  # карман
    # значок
    if p.badge != "":
        glow(ctx, 110, -690, 70, RED, 0.35)
        shape(ctx, lambda: ell(ctx, 110, -690, 36, 36), RED, lw, 0.15)
        b = str(p.badge); text(ctx, b, 110, -680, 30 if len(b) < 3 else 22, (1,1,1,1), bold=True)
    arm(ctx, 175, -770, p.ra, 1, 330, 84, WHITE, SKIN_P, lw)
    shape(ctx, lambda: ell(ctx, 0, -795, 120, 38), WHITE, lw, 0.2)                     # капюшон
    shape(ctx, lambda: rrect(ctx, -34, -840, 68, 60, 20), SKIN_P, lw, 0.15)
    ctx.save(); ctx.translate(0, p.head_dy); ctx.rotate(math.radians(p.tilt))
    cx = p.turn*20
    shape(ctx, lambda: ell(ctx, cx, -900, 84, 96), SKIN_P, lw, 0.15)
    ex = cx + p.turn*18
    eyes(ctx, ex, -895, 36, p, lw, white=(0.9,0.97,1,1), iris=BLUE, r=(22, 25), ir=14, glowc=BLUE)
    brows(ctx, ex, -938, 37, p, lw, hx("#DADADA"), thick=6, length=36)
    smile = p.emo in ("smug", "smile", "beam")
    mouth(ctx, ex + p.turn*6, -838, p, lw, 18, smile)
    # волна волос
    hair = hx("#F1F0EC")
    shape(ctx, lambda: (ctx.move_to(cx-90, -900), ctx.curve_to(cx-110, -1010, cx-20, -1040, cx+60, -1010),
                        ctx.curve_to(cx+120, -990, cx+150, -950, cx+120, -930), ctx.curve_to(cx+100, -960, cx+40, -975, cx-20, -950),
                        ctx.curve_to(cx-60, -935, cx-75, -915, cx-90, -900), ctx.close_path()), hair, lw, 0.15)
    glow(ctx, cx+128, -940, 40, BLUE, 0.8)
    ctx.set_source_rgba(*BLUE[:3], 1); ctx.set_line_width(10); ctx.move_to(cx+100, -962); ctx.curve_to(cx+130, -955, cx+140, -945, cx+122, -932); ctx.stroke()
    ctx.restore()
    _end(ctx, p)

# ======================= ЛЁВА =======================
def lyova(ctx, x, y, s, **kw):
    p = Pose(kw); lw = _begin(ctx, x, y, s, p)
    if not p.seated:
        for sx in (-50, 50):
            shape(ctx, lambda sx=sx: rrect(ctx, sx-38, -440, 76, 425, 16), hx("#1E1E24"), lw, 0.25)
            shape(ctx, lambda sx=sx: rrect(ctx, sx-44 + (10 if sx>0 else -10), -36, 88, 36, 14), hx("#E8E4DA"), lw, 0.2)
    arm(ctx, -165, -735, p.la, -1, 340, 80, GREEN, SKIN_L, lw)
    shape(ctx, lambda: (ctx.move_to(-180, -760), ctx.curve_to(-200, -600, -195, -420, -185, -360),
                        ctx.line_to(185, -360), ctx.curve_to(195, -420, 200, -600, 180, -760), ctx.close_path()), GREEN, lw, 0.35)
    shape(ctx, lambda: poly(ctx, [(-40,-765),(40,-765),(0,-660)]), TEE, lw*0.8, 0.1)   # футболка
    ctx.set_source_rgba(*LINE,1); ctx.set_line_width(lw*0.7); ctx.move_to(0,-660); ctx.line_to(0,-370); ctx.stroke()
    for sx in (-120, 120):
        ctx.move_to(sx-45, -520); ctx.line_to(sx+45, -520); ctx.stroke()
    # ремень сумки: с правого плеча персонажа (слева в кадре) к левому бедру
    ctx.set_source_rgba(*hx("#3B2A20")[:3], 1); ctx.set_line_width(26); ctx.move_to(-150, -745); ctx.line_to(165, -420); ctx.stroke()
    ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(lw*0.7); ctx.move_to(-150, -745); ctx.line_to(165, -420); ctx.stroke()
    arm(ctx, 165, -735, p.ra, 1, 340, 80, GREEN, SKIN_L, lw)
    if not p.hood: shape(ctx, lambda: ell(ctx, 0, -770, 125, 40), dark(GREEN, 0.15), lw, 0.2)
    shape(ctx, lambda: rrect(ctx, -34, -815, 68, 60, 20), SKIN_L, lw, 0.15)
    if p.phones == "neck":
        ctx.set_source_rgba(0.08,0.08,0.1,1); ctx.set_line_width(16); ctx.arc(0, -770, 70, 0.15*math.pi, 0.85*math.pi); ctx.stroke()
        for sgn in (-1,1): shape(ctx, lambda sgn=sgn: rrect(ctx, sgn*68-22, -790, 44, 56, 14), hx("#151518"), lw, 0.1)
    ctx.save(); ctx.translate(p.lean*30, 18 + p.head_dy); ctx.rotate(math.radians(p.tilt - 3))
    cx = p.turn*20
    if p.hood: shape(ctx, lambda: ell(ctx, cx, -885, 118, 128), dark(GREEN, 0.1), lw, 0.3)
    shape(ctx, lambda: ell(ctx, cx, -885, 82, 96), SKIN_L, lw, 0.2)
    ex = cx + p.turn*18
    eyes(ctx, ex, -872, 34, p, lw, iris=hx("#6F8A74"), r=(16, 11), ir=7, tired=True)
    brows(ctx, ex, -900, 35, p, lw, hx("#3A2419"), thick=6, length=32)
    # шрам над ЛЕВОЙ бровью персонажа (справа в кадре)
    ctx.set_source_rgba(1, 0.96, 0.92, 1); ctx.set_line_width(4)
    ctx.move_to(ex+28, -922); ctx.line_to(ex+48, -908); ctx.stroke()
    mouth(ctx, ex + p.turn*6, -830, p, lw, 16)
    # волосы + чёлка
    hair = hx("#4A2E22")
    if not p.hood:
        shape(ctx, lambda: (ctx.move_to(cx-88, -880), ctx.curve_to(cx-110, -990, cx-40, -1010, cx-10, -995),
                            ctx.line_to(cx+10, -1020), ctx.line_to(cx+30, -995), ctx.line_to(cx+60, -1008),
                            ctx.curve_to(cx+100, -985, cx+105, -930, cx+88, -880), ctx.close_path()), hair, lw, 0.2)
    by = -p.bangs_up*36
    shape(ctx, lambda: (ctx.move_to(cx-80, -960), ctx.curve_to(cx-40, -995, cx+40, -995, cx+80, -955),
                        ctx.line_to(cx+66, -935+by), ctx.line_to(cx+40, -950+by), ctx.line_to(cx+20, -930+by),
                        ctx.line_to(cx-5, -952+by), ctx.line_to(cx-30, -928+by), ctx.line_to(cx-55, -948+by),
                        ctx.line_to(cx-82, -930), ctx.close_path()), hair, lw, 0.15)
    if p.phones == "ears":
        ctx.set_source_rgba(0.08,0.08,0.1,1); ctx.set_line_width(18); ctx.arc(cx, -900, 100, 1.05*math.pi, 1.95*math.pi); ctx.stroke()
        for sgn in (-1,1): shape(ctx, lambda sgn=sgn: rrect(ctx, cx+sgn*92-24, -915, 48, 70, 16), hx("#151518"), lw, 0.1)
    ctx.restore()
    _end(ctx, p)

# ======================= ЛАДА (со спины) =======================
def lada_back(ctx, x, y, s, **kw):
    p = Pose(kw); lw = _begin(ctx, x, y, s, p)
    glow(ctx, 0, -520, 650, CREAM, 0.35)
    for sx in (-45, 45): shape(ctx, lambda sx=sx: rrect(ctx, sx-30, -450, 60, 440, 20), CREAM, 2, 0.08, line=False)
    shape(ctx, lambda: (ctx.move_to(-150,-790), ctx.curve_to(-170,-600,-150,-460,-130,-420), ctx.line_to(130,-420),
                        ctx.curve_to(150,-460,170,-600,150,-790), ctx.close_path()), CREAM, 2, 0.06, line=False)
    ctx.save(); ctx.translate(-150, -775); ctx.rotate(math.radians(4)); shape(ctx, lambda: rrect(ctx,-30,0,60,330,30), CREAM, 2, 0.06, line=False); ctx.restore()
    ctx.save(); ctx.translate(150, -775); ctx.rotate(math.radians(-150 if p.cup else -4))
    shape(ctx, lambda: rrect(ctx,-30,0,60,300 if p.cup else 330,30), CREAM, 2, 0.06, line=False)
    if p.cup:
        shape(ctx, lambda: ell(ctx, 0, 300, 30, 30), hx("#F2E2D2"), 2, 0, line=False)
        shape(ctx, lambda: rrect(ctx, -28, 320, 56, 50, 8), (1,1,1,1), 2, 0.05, line=False)
    ctx.restore()
    shape(ctx, lambda: rrect(ctx, -30, -830, 60, 60, 20), hx("#F2E2D2"), 2, 0, line=False)
    shape(ctx, lambda: (ctx.move_to(-98,-770), ctx.curve_to(-115,-965,115,-965,98,-770), ctx.close_path()), GOLD, 2, 0.08, line=False)
    _end(ctx, p)

# ======================= ЛЮДИ (эпизодические) =======================
def person(ctx, x, y, s, skin=hx("#E8C4A4"), top=hx("#33415C"), hair=hx("#3A2A20"), style="short", **kw):
    p = Pose(kw); lw = _begin(ctx, x, y, s, p)
    if not p.seated:
        for sx in (-45, 45): shape(ctx, lambda sx=sx: rrect(ctx, sx-34, -430, 68, 415, 16), hx("#2A2A33"), lw, 0.25)
    arm(ctx, -160, -730, p.la, -1, 320, 74, top, skin, lw)
    shape(ctx, lambda: (ctx.move_to(-165,-750), ctx.curve_to(-185,-600,-180,-470,-165,-420), ctx.line_to(165,-420),
                        ctx.curve_to(180,-470,185,-600,165,-750), ctx.close_path()), top, lw, 0.3)
    arm(ctx, 160, -730, p.ra, 1, 320, 74, top, skin, lw)
    shape(ctx, lambda: rrect(ctx, -30, -800, 60, 60, 20), skin, lw, 0.15)
    ctx.save(); ctx.translate(0, p.head_dy); ctx.rotate(math.radians(p.tilt))
    cx = p.turn*18
    if style == "ponytail": shape(ctx, lambda: ell(ctx, cx+70, -830, 30, 60), hair, lw, 0.2)
    shape(ctx, lambda: ell(ctx, cx, -870, 75, 88), skin, lw, 0.2)
    ex = cx + p.turn*16
    eyes(ctx, ex, -872, 30, p, lw, iris=hx("#4A3A30"), r=(12, 9), ir=6)
    brows(ctx, ex, -895, 30, p, lw, dark(hair, 0.2), thick=5, length=26)
    mouth(ctx, ex, -825, p, lw, 15)
    if style == "short": shape(ctx, lambda: (ctx.move_to(cx-78,-880), ctx.curve_to(cx-80,-975,cx+80,-975,cx+78,-880), ctx.curve_to(cx+40,-930,cx-40,-930,cx-78,-880)), hair, lw, 0.2)
    elif style == "buzz": shape(ctx, lambda: (ctx.move_to(cx-76,-890), ctx.curve_to(cx-74,-965,cx+74,-965,cx+76,-890), ctx.curve_to(cx+40,-920,cx-40,-920,cx-76,-890)), hair, lw*0.6, 0.1)
    elif style == "ponytail": shape(ctx, lambda: (ctx.move_to(cx-78,-870), ctx.curve_to(cx-85,-980,cx+85,-980,cx+78,-870), ctx.curve_to(cx+30,-935,cx-30,-935,cx-78,-870)), hair, lw, 0.2)
    elif style == "hat": shape(ctx, lambda: (ctx.move_to(cx-82,-890), ctx.curve_to(cx-85,-1000,cx+85,-1000,cx+82,-890), ctx.close_path()), hair, lw, 0.25)
    elif style == "hood": shape(ctx, lambda: (ctx.move_to(cx-95,-830), ctx.curve_to(cx-110,-1000,cx+110,-1000,cx+95,-830), ctx.curve_to(cx+60,-930,cx-60,-930,cx-95,-830)), hair, lw, 0.25)
    if kw.get("earbuds"):
        for sgn in (-1,1): ctx.set_source_rgba(1,1,1,1); ctx.arc(cx+sgn*74, -860, 8, 0, 6.3); ctx.fill()
    ctx.restore()
    _end(ctx, p)

KOSTYA = dict(skin=hx("#E7BE9C"), top=hx("#283A5C"), hair=hx("#3B2B22"), style="buzz", earbuds=True)
MARINA = dict(skin=hx("#F0CDB2"), top=hx("#CDB693"), hair=hx("#8B3E25"), style="ponytail")
GRANNY = dict(skin=hx("#E6C1A8"), top=hx("#5A3E2E"), hair=hx("#8E8E8E"), style="hat")
STUDENT = dict(skin=hx("#E9C6A9"), top=hx("#4E5A48"), hair=hx("#4E5A48"), style="hood")

def carrier(ctx, x, y, s, yawn=0.0, look=0.0, blink=False, away=0.0, lit=AMBER):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lw = 4/s
    shape(ctx, lambda: rrect(ctx, -170, -230, 340, 230, 30), hx("#9AA0A6"), lw, 0.3)
    ctx.save(); rrect(ctx, -120, -200, 240, 170, 20); ctx.clip()
    src(ctx, hx("#1E2028")); ctx.paint()
    hx_ = away*70
    cat = hx("#E08A3C")
    for sgn in (-1, 1):
        shape(ctx, lambda sgn=sgn: poly(ctx, [(hx_+sgn*70,-150),(hx_+sgn*40,-195),(hx_+sgn*20,-140)]), cat, lw, 0.2)
    shape(ctx, lambda: ell(ctx, hx_, -110, 85, 70), cat, lw, 0.25)
    glow(ctx, hx_, -110, 120, lit, 0.15)
    if away < 0.6:
        for sgn in (-1, 1):
            ex = hx_ + sgn*32
            if blink or yawn > 0.3:
                ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(lw); ctx.move_to(ex-14, -120); ctx.line_to(ex+14, -120); ctx.stroke()
            else:
                ell(ctx, ex, -120, 15, 7); fill_line(ctx, hx("#9BC45A"), lw*0.6)
                ctx.set_source_rgba(0,0,0,1); ell(ctx, ex + look*4, -120, 3, 6); ctx.fill()
                ctx.set_source_rgba(*hx("#B5662A")[:3], 1); ctx.rectangle(ex-17, -128, 34, 5); ctx.fill()  # полузакрытые веки
    src(ctx, hx("#F2B8B0")); ell(ctx, hx_, -96, 8, 5); ctx.fill()
    if yawn > 0.05:
        ell(ctx, hx_, -72, 18*yawn+6, 26*yawn); fill_line(ctx, hx("#7A2A2A"), lw*0.6)
    ctx.restore()
    ctx.set_source_rgba(0.75, 0.78, 0.8, 1); ctx.set_line_width(6)
    for gx in range(-110, 121, 30): ctx.move_to(gx, -200); ctx.line_to(gx, -30); ctx.stroke()
    shape(ctx, lambda: rrect(ctx, -60, -260, 120, 34, 14), hx("#7C8288"), lw, 0.2)
    ctx.restore()
