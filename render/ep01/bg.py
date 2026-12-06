"""Фоны-локации и вставки."""
import math, random, cairo
from core import *
from chars import AMBER, OCHRE, BLUE, CREAM

NIGHT = hx("#1B2233"); NIGHT2 = hx("#2E3A52"); CITYG = hx("#4A5670"); OLIVE = hx("#B8B27A"); LED = hx("#DDE6EE")
SEAT = hx("#7A3B2E"); RAIN = Rain(420, 1); RAIN2 = Rain(160, 9)
VP = (960, 500)

def P(X, Y, d):
    """Перспектива салона: X,Y — координаты на ближней плоскости, d — глубина 0..1."""
    k = 1.0 / (1 + 3.2*d)
    return VP[0] + X*k, VP[1] + Y*k, k

def window_strip(ctx, pts, t, seed, lights=True):
    poly(ctx, pts); ctx.save(); ctx.clip()
    vgrad(ctx, 0, 0, W, H, hx("#10162A"), hx("#25304A"))
    r = random.Random(seed)
    if lights:
        for i in range(14):
            x = (r.random()*W*1.5 - t*r.uniform(250, 500)) % (W*1.5) - 200
            y = r.uniform(200, 700); c = [OLIVE, LED, hx("#E8A0A0"), OLIVE][i % 4]
            glow(ctx, x, y, r.uniform(30, 90), c, 0.35)
    drops_on_glass(ctx, 0, 0, W, H, t, seed, 120, 0.25)
    ctx.restore()
    poly(ctx, pts); ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(4); ctx.stroke()

def seat_back(ctx, X, d, side, col=SEAT):
    x, y, k = P(X, 120, d); w, h = 300*k, 330*k
    shape(ctx, lambda: rrect(ctx, x - w/2, y - h*0.1, w, h, 30*k), col, max(1.5, 4*k), 0.3, side=side)
    ctx.set_source_rgba(1, 1, 1, 0.12); rrect(ctx, x - w/2 + 10*k, y, w - 20*k, 20*k, 8*k); ctx.fill()
    shape(ctx, lambda: rrect(ctx, x - w/2, y - h*0.1 - 26*k, w, 30*k, 12*k), hx("#B9BEC4"), max(1.5, 3*k), 0.2)

def bus_interior(ctx, t, toward="front", split=0.0, amber=0.0, lamps=1.0):
    vgrad(ctx, 0, 0, W, H, hx("#3A3A40"), hx("#26262C"))
    # пол
    x0, y0, _ = P(-420, 600, 1); x1, _, _ = P(420, 600, 1)
    poly(ctx, [(0, H), (W, H), (x1, y0), (x0, y0)]); src(ctx, hx("#2A2A30")); ctx.fill()
    for i in range(14):
        xa, ya, _ = P(-900 + i*140, 600, 0); xb, yb, _ = P(-420 + i*65, 600, 1)
        ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(3); ctx.move_to(xa, ya); ctx.line_to(xb, yb); ctx.stroke()
    # потолок
    a, b, _ = P(-900, -520, 0); c_, d_, _ = P(900, -520, 1)
    poly(ctx, [(0, 0), (W, 0), P(900, -520, 1)[:2], P(-900, -520, 1)[:2]]); src(ctx, hx("#45454C")); ctx.fill()
    # окна по бокам
    for side in (-1, 1):
        for i in range(4):
            da, db = i*0.27, i*0.27 + 0.2
            pa = P(side*960, -380, da); pb = P(side*960, -380, db); pc = P(side*960, 60, db); pd = P(side*960, 60, da)
            window_strip(ctx, [pa[:2], pb[:2], pc[:2], pd[:2]], t*(1 if toward == "front" else -1), 10 + i + side*7)
    # дальняя стена
    fx0, fy0, k = P(-900, -520, 1); fx1, fy1, _ = P(900, 600, 1)
    src(ctx, hx("#34343A")); ctx.rectangle(fx0, fy0, fx1 - fx0, fy1 - fy0); ctx.fill()
    if toward == "front":
        window_strip(ctx, [(fx0 + 40*k, fy0 + 60*k), (fx1 - 40*k, fy0 + 60*k), (fx1 - 40*k, fy0 + 470*k), (fx0 + 40*k, fy0 + 470*k)], t*0.2, 77)
        for sx in (-1, 1): glow(ctx, VP[0] + sx*120, fy0 + 400*k, 90, hx("#FFE9B0"), 0.35)
        src(ctx, hx("#1E1E22")); ctx.rectangle(fx0, fy0 + 470*k, fx1 - fx0, 120*k); ctx.fill()
    else:
        window_strip(ctx, [(fx0 + 40*k, fy0 + 60*k), (fx1 - 40*k, fy0 + 60*k), (fx1 - 40*k, fy0 + 420*k), (fx0 + 40*k, fy0 + 420*k)], -t*0.3, 78)
        bx0, by0, kk = P(-850, 120, 0.95); seat_long = (fx1 - fx0) - 60*k
        shape(ctx, lambda: rrect(ctx, fx0 + 30*k, fy0 + 440*k, seat_long, 160*k, 20*k), SEAT, 3, 0.3)
    # лампы
    for i in range(6):
        d = i*0.18; x, y, k = P(0, -505, d)
        glow(ctx, x, y + 10*k, 180*k, LED, 0.35*lamps)
        ctx.set_source_rgba(1, 1, 1, 0.9*lamps); rrect(ctx, x - 90*k, y - 6*k, 180*k, 18*k, 8*k); ctx.fill()
    # поручни
    for side in (-1, 1):
        for d in (0.12, 0.45, 0.85):
            xa, ya, k = P(side*420, -520, d); xb, yb, _ = P(side*420, 600, d)
            ctx.set_source_rgba(0.82, 0.84, 0.88, 1); ctx.set_line_width(max(3, 16*k)); ctx.move_to(xa, ya); ctx.line_to(xb, yb); ctx.stroke()
            ctx.set_source_rgba(1, 1, 1, 0.6); ctx.set_line_width(max(1, 4*k)); ctx.move_to(xa - 4*k, ya); ctx.line_to(xb - 4*k, yb); ctx.stroke()
        xa, ya, _ = P(side*420, -470, 0); xb, yb, _ = P(side*420, -470, 1)
        ctx.set_source_rgba(0.82, 0.84, 0.88, 1); ctx.set_line_width(8); ctx.move_to(xa, ya); ctx.line_to(xb, yb); ctx.stroke()
    # кресла
    for d in (0.95, 0.7, 0.45, 0.22, 0.02):
        for X in (-700, -1020, 700, 1020):
            if abs(X) > 900 and d < 0.1: continue
            seat_back(ctx, X, d, 1 if X < 0 else -1)
    if split > 0:
        g = cairo.LinearGradient(0, 0, W, 0)
        g.add_color_stop_rgba(0, *BLUE[:3], 0.30*split); g.add_color_stop_rgba(0.5, *BLUE[:3], 0.0)
        g.add_color_stop_rgba(0.5, *AMBER[:3], 0.0); g.add_color_stop_rgba(1, *AMBER[:3], 0.28*split)
        ctx.set_source(g); ctx.paint()
    if amber > 0:
        ctx.set_source_rgba(*AMBER[:3], 0.12*amber); ctx.paint()

def bus_bokeh(ctx, t, warm=0.5, blue=0.0):
    vgrad(ctx, 0, 0, W, H, hx("#2D2C33"), hx("#1C1C22"))
    bokeh(ctx, t, [LED, OLIVE, hx("#C9B79C")], 22, 5, a=0.18, rmin=40, rmax=120, drift=-30)
    if warm: glow(ctx, W*0.75, H*0.4, 900, AMBER, 0.18*warm)
    if blue: glow(ctx, W*0.25, H*0.4, 900, BLUE, 0.2*blue)

def bus_window_cu(ctx, t):
    vgrad(ctx, 0, 0, W, H, hx("#10162A"), hx("#25304A"))
    bokeh(ctx, t, [OLIVE, LED, hx("#E8A0A0")], 30, 11, a=0.3, rmin=30, rmax=110, drift=-260)
    drops_on_glass(ctx, 0, 0, W, H, t, 4, 200, 0.35)

def city(ctx, t, bus=True, bus_x=None):
    vgrad(ctx, 0, 0, W, H, hx("#151B2B"), NIGHT2)
    r = random.Random(21)
    for layer, (base, col, sc) in enumerate([(520, hx("#222B40"), 0.6), (620, hx("#1C2336"), 0.85), (760, hx("#161C2C"), 1.0)]):
        x = -50
        while x < W:
            w = r.uniform(140, 260)*sc; h = r.uniform(180, 420)*sc
            src(ctx, col); ctx.rectangle(x, base - h, w, h + 400); ctx.fill()
            for wy in range(int(base - h + 20), int(base), int(26*sc)):
                for wx in range(int(x + 12), int(x + w - 12), int(24*sc)):
                    if r.random() < 0.22:
                        c = r.choice([hx("#E9D39A"), hx("#CFE0F0"), hx("#E8B070")])
                        ctx.set_source_rgba(c[0], c[1], c[2], 0.75); ctx.rectangle(wx, wy, 10*sc, 13*sc); ctx.fill()
            x += w + r.uniform(10, 40)
    # проспект
    poly(ctx, [(0, H), (W, H), (W, 820), (0, 900)]); src(ctx, hx("#1A2030")); ctx.fill()
    ctx.set_source_rgba(0.6, 0.65, 0.75, 0.25); ctx.set_line_width(3)
    for i in range(0, W, 120): ctx.move_to(i, 880 - i*0.04); ctx.line_to(i + 60, 878 - (i+60)*0.04); ctx.stroke()
    for i in range(9):
        lx = 80 + i*230; ly = 820 - lx*0.04
        ctx.set_source_rgba(0.2, 0.22, 0.28, 1); ctx.set_line_width(5); ctx.move_to(lx, ly); ctx.line_to(lx, ly - 140); ctx.stroke()
        glow(ctx, lx, ly - 140, 70, OLIVE, 0.5); glow(ctx, lx, ly + 120, 50, OLIVE, 0.18)
    if bus:
        bx = bus_x if bus_x is not None else (300 + t*90)
        by = 905 - bx*0.04
        glow(ctx, bx, by - 20, 260, AMBER, 0.45)
        ctx.set_source_rgba(*AMBER[:3], 0.25); rrect(ctx, bx - 70, by + 10, 140, 70, 10); ctx.fill()   # отражение
        shape(ctx, lambda: rrect(ctx, bx - 75, by - 55, 150, 55, 10), hx("#D9A43A"), 3, 0.3)
        for i in range(5):
            ctx.set_source_rgba(1, 0.92, 0.65, 1); ctx.rectangle(bx - 66 + i*27, by - 48, 20, 18); ctx.fill()
        glow(ctx, bx + 78, by - 15, 60, hx("#FFF1C0"), 0.8)
        g = cairo.LinearGradient(bx + 75, by, bx + 500, by)
        g.add_color_stop_rgba(0, 1, 0.92, 0.7, 0.35); g.add_color_stop_rgba(1, 1, 0.92, 0.7, 0)
        ctx.set_source(g); poly(ctx, [(bx + 75, by - 25), (bx + 520, by - 60), (bx + 520, by + 40), (bx + 75, by)]); ctx.fill()
    RAIN.draw(ctx, t, 0.28)

def kitchen(ctx, t, fridge_open=0.0):
    vgrad(ctx, 0, 0, W, H, hx("#151A24"), hx("#0E1118"))
    # окно с фонарём
    shape(ctx, lambda: rrect(ctx, 1260, 180, 460, 520, 6), hx("#1E2840"), 4, 0)
    glow(ctx, 1600, 300, 260, OLIVE, 0.45); RAIN2.draw(ctx, t, 0.25, x0=1260, y0=180, w=460, h=520)
    ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(10); ctx.move_to(1490, 180); ctx.line_to(1490, 700); ctx.move_to(1260, 440); ctx.line_to(1720, 440); ctx.stroke()
    g = cairo.LinearGradient(1260, 0, 600, 0); g.add_color_stop_rgba(0, *OLIVE[:3], 0.12); g.add_color_stop_rgba(1, *OLIVE[:3], 0)
    ctx.set_source(g); poly(ctx, [(1260, 180), (1260, 700), (500, 1080), (300, 1080)]); ctx.fill()
    # холодильник
    shape(ctx, lambda: rrect(ctx, 380, 80, 520, 960, 30), hx("#C8CCD0"), 4, 0.35)
    ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(4); ctx.move_to(380, 420); ctx.line_to(900, 420); ctx.stroke()
    shape(ctx, lambda: rrect(ctx, 840, 200, 22, 160, 8), hx("#9AA0A6"), 3, 0.2)
    r = random.Random(4)
    for i in range(6):
        c = r.choice([hx("#E05A47"), hx("#F2C14E"), hx("#4D9DE0"), hx("#7BC67B")])
        ctx.set_source_rgba(*c[:3], 1); ctx.arc(430 + r.random()*400, 120 + r.random()*260, 14, 0, 6.3); ctx.fill()
    shape(ctx, lambda: rrect(ctx, 0, 820, 380, 260, 0), hx("#3A2E28"), 4, 0.3)   # стол

def notes_stack(ctx, x, y, s, n=14, top_text="", seed=2):
    r = random.Random(seed)
    for i in range(n):
        ctx.save(); ctx.translate(x + r.uniform(-8, 8), y - i*3.2*s); ctx.rotate(math.radians(r.uniform(-5, 5)))
        shape(ctx, lambda: rrect(ctx, -110*s, -75*s, 220*s, 150*s, 4), hx("#F3EBD2"), 2, 0.1)
        text(ctx, "Ок", 0, 20*s, 60*s, hx("#2B4A8A"), font="DejaVu Serif", italic=True)
        ctx.restore()

def bus_stop(ctx, t, lights=0.0, heavy=1.0):
    vgrad(ctx, 0, 0, W, H, hx("#131A2A"), NIGHT2)
    r = random.Random(31)
    for x in range(-40, W, 300):
        h = r.uniform(380, 620); src(ctx, hx("#1C2336")); ctx.rectangle(x, 760 - h, 260, h + 300); ctx.fill()
        for wy in range(int(760 - h + 25), 740, 34):
            for wx in range(x + 18, x + 240, 32):
                if r.random() < 0.2: ctx.set_source_rgba(0.9, 0.82, 0.55, 0.7); ctx.rectangle(wx, wy, 14, 18); ctx.fill()
    src(ctx, hx("#20283A")); ctx.rectangle(0, 760, W, 320); ctx.fill()
    for i in range(7):   # лужи
        glow(ctx, 200 + i*260, 930 + (i % 3)*40, 90, OLIVE, 0.12)
    glow(ctx, 1500, 360, 300, OLIVE, 0.4)
    ctx.set_source_rgba(0.2, 0.22, 0.28, 1); ctx.set_line_width(8); ctx.move_to(1500, 360); ctx.line_to(1500, 800); ctx.stroke()
    # павильон
    for px in (520, 1340):
        ctx.set_source_rgba(0.5, 0.53, 0.58, 1); ctx.set_line_width(14); ctx.move_to(px, 380); ctx.line_to(px, 860); ctx.stroke()
    shape(ctx, lambda: poly(ctx, [(480, 360), (1380, 360), (1400, 400), (460, 400)]), hx("#5A606A"), 4, 0.3)
    ctx.set_source_rgba(0.7, 0.8, 0.9, 0.12); ctx.rectangle(530, 400, 800, 400); ctx.fill()
    shape(ctx, lambda: rrect(ctx, 600, 700, 680, 34, 8), hx("#6B4A33"), 4, 0.3)          # скамья
    for lx in (640, 1240): ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(10); ctx.move_to(lx, 734); ctx.line_to(lx, 860); ctx.stroke()
    shape(ctx, lambda: rrect(ctx, 1380, 180, 230, 110, 10), hx("#E8E2D0"), 4, 0.1)
    text(ctx, "Тополиная", 1495, 250, 34, hx("#2B1E1A"), bold=True)
    RAIN.draw(ctx, t, 0.32*heavy)
    if lights > 0:
        g = cairo.LinearGradient(W, 0, 0, 0); g.add_color_stop_rgba(0, *AMBER[:3], 0.55*lights); g.add_color_stop_rgba(1, *AMBER[:3], 0.05*lights)
        ctx.set_source(g); ctx.paint()

def depot(ctx, t, rain=0.6, lamp=1.0):
    vgrad(ctx, 0, 0, W, H, hx("#10151F"), hx("#1B2233"))
    # ангар
    shape(ctx, lambda: (ctx.move_to(150, 820), ctx.line_to(150, 380), ctx.curve_to(400, 150, 1300, 150, 1550, 380), ctx.line_to(1550, 820), ctx.close_path()), hx("#3B342F"), 5, 0.3)
    for i in range(10):
        xx = 200 + i*135; ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(5); ctx.move_to(xx, 300); ctx.line_to(xx, 820); ctx.stroke()
    src(ctx, hx("#141418")); rrect(ctx, 380, 420, 940, 400, 10); ctx.fill()
    # автобус Тихона
    glow(ctx, 850, 640, 520, AMBER, 0.35)
    shape(ctx, lambda: rrect(ctx, 470, 500, 760, 290, 40), hx("#C98A2B"), 5, 0.3)
    for i in range(6):
        wx = 510 + i*118
        ctx.set_source_rgba(1, 0.86, 0.55, 1); rrect(ctx, wx, 530, 96, 110, 10); ctx.fill()
        glow(ctx, wx + 48, 585, 90, AMBER, 0.4)
    ctx.set_source_rgba(0.95, 0.92, 0.85, 1); ctx.set_line_width(2)
    for i in range(22):   # гирлянда билетиков
        x = 520 + i*31; y = 545 + 14*math.sin(i*0.7)
        ctx.rectangle(x, y, 12, 16); ctx.fill()
    text(ctx, "Н-7", 600, 760, 44, hx("#2B1E1A"), bold=True)
    for wx in (560, 1140): shape(ctx, lambda wx=wx: ell(ctx, wx, 795, 52, 52), hx("#1A1A1E"), 4, 0.2)
    # земля, лужи
    src(ctx, hx("#1A202C")); ctx.rectangle(0, 820, W, 260); ctx.fill()
    for i in range(6): glow(ctx, 250 + i*300, 920 + (i % 2)*60, 120, AMBER if 2 <= i <= 3 else OLIVE, 0.15)
    # навес остановки и фонарь
    ctx.set_source_rgba(0.45, 0.48, 0.52, 1); ctx.set_line_width(12)
    for px in (1500, 1860): ctx.move_to(px, 520); ctx.line_to(px, 900); ctx.stroke()
    shape(ctx, lambda: poly(ctx, [(1460, 500), (1900, 500), (1915, 540), (1445, 540)]), hx("#5A606A"), 4, 0.3)
    glow(ctx, 1700, 300, 340, OLIVE, 0.45*lamp)
    ctx.set_source_rgba(0.2, 0.22, 0.28, 1); ctx.set_line_width(9); ctx.move_to(1700, 300); ctx.line_to(1700, 880); ctx.stroke()
    RAIN.draw(ctx, t, 0.3*rain)

def office(ctx, t):
    vgrad(ctx, 0, 0, W, H, hx("#FBFBF8"), hx("#ECEBE6"))
    ctx.set_source_rgba(1, 1, 1, 1); ctx.rectangle(560, 90, 800, 620); ctx.fill()
    ctx.set_source_rgba(0.85, 0.84, 0.8, 1); ctx.set_line_width(2); ctx.rectangle(560, 90, 800, 620); ctx.stroke()
    ctx.move_to(0, 760); ctx.line_to(W, 760); ctx.set_source_rgba(0.88, 0.87, 0.83, 1); ctx.stroke()

def table_top(ctx):
    vgrad(ctx, 0, 0, W, H, hx("#FDFDFB"), hx("#F1F0EC"))

def lenta(ctx, t):
    src(ctx, hx("#FAFCFF")); ctx.paint()
    r = random.Random(41)
    for row in range(9):
        y = 60 + row*120; sp = r.uniform(120, 320)*(1 if row % 2 else -1)
        for i in range(8):
            x = (i*280 + t*sp) % (W + 300) - 150
            c = r.choice([hx("#CFEFFF"), hx("#E3F6FF"), hx("#DDEBFF"), hx("#FFE3E6")])
            ctx.set_source_rgba(*c[:3], 1); rrect(ctx, x, y, 220, 80, 22); ctx.fill()
            if r.random() < 0.4:
                for d in range(3):
                    ph = (t*3 + d*0.4) % 1.2
                    ctx.set_source_rgba(0.55, 0.7, 0.85, 0.4 + 0.5*(ph < 0.6)); ctx.arc(x + 80 + d*30, y + 40, 8, 0, 6.3); ctx.fill()

def title_bg(ctx): src(ctx, (0.02, 0.02, 0.03, 1)); ctx.paint()
