"""Крупные планы-вставки."""
import math, random, cairo
from core import *
from chars import AMBER, OCHRE, BLUE, RED, SKIN_T, CREAM, WHITE
from bg import bus_bokeh, LED, OLIVE

def ticket(ctx, x, y, s, rot=0, holes_lit=None, date=True):
    ctx.save(); ctx.translate(x, y); ctx.rotate(math.radians(rot)); ctx.scale(s, s)
    shape(ctx, lambda: rrect(ctx, -260, -130, 520, 260, 8), hx("#EDE3C8"), 5/s, 0.12)
    ctx.set_source_rgba(0.55, 0.45, 0.3, 0.6); ctx.set_line_width(3/s)
    for i in range(5): ctx.move_to(-230, -90 + i*30); ctx.line_to(80, -90 + i*30); ctx.stroke()
    cols = [AMBER, BLUE, hx("#9C88B5"), hx("#C2185B")]
    for i in range(4):
        hx_, hy = 120 + (i % 2)*70, -60 + (i // 2)*80
        lit = holes_lit[i] if holes_lit else 0
        if lit: glow(ctx, hx_, hy, 70, cols[i], 0.9*lit)
        ctx.set_source_rgba(*(cols[i][:3] if lit else (0.1, 0.1, 0.12)), 1); ctx.arc(hx_, hy, 16, 0, 6.3); ctx.fill()
    if date: text(ctx, "24.10", -110, 100, 50, hx("#6A5A80"), font="DejaVu Sans Mono", bold=True, a=0.7)
    ctx.restore()

def rubber_floor(ctx, t, light=0.0):
    src(ctx, hx("#24242A")); ctx.paint()
    for i in range(-10, 60):
        y = i*34 + (t*6 % 34)
        ctx.set_source_rgba(0, 0, 0, 0.35); ctx.rectangle(0, y, W, 12); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 0.04); ctx.rectangle(0, y + 12, W, 4); ctx.fill()
    for k in range(3):
        x = (t*500 + k*700) % (W + 600) - 300
        glow(ctx, x, 540, 300, LED, 0.12)
    if light: glow(ctx, W/2, -100, 1100, AMBER, 0.55*light)

def hand(ctx, x, y, s, rot=0, glowk=1.0, pinch=False):
    ctx.save(); ctx.translate(x, y); ctx.rotate(math.radians(rot)); ctx.scale(s, s); lw = 5/s
    glow(ctx, 0, 0, 380, AMBER, 0.45*glowk)
    shape(ctx, lambda: rrect(ctx, -150, 120, 300, 500, 60), OCHRE, lw, 0.3)       # рукав
    shape(ctx, lambda: ell(ctx, 0, 40, 160, 150), SKIN_T, lw, 0.25)
    for i, (fx, fl) in enumerate([(-110, 150), (-45, 200), (25, 205), (90, 175)]):
        shape(ctx, lambda fx=fx, fl=fl: rrect(ctx, fx - 32, -fl + 20, 64, fl, 32), SKIN_T, lw, 0.2)
    shape(ctx, lambda: ctx.save() or (ctx.translate(-150, 40), ctx.rotate(-0.9), rrect(ctx, -30, -120, 60, 140, 30), ctx.restore()), SKIN_T, lw, 0.2)
    for sx in (-60, 40): ctx.set_source_rgba(0.6, 0.4, 0.3, 0.6); ctx.arc(sx, 10, 8, 0, 6.3); ctx.fill()
    ctx.restore()

def pocket(ctx, t, k):
    bus_bokeh(ctx, t, 0.8)
    shape(ctx, lambda: rrect(ctx, 0, 0, W, H, 0), OCHRE, 6, 0.25)
    shape(ctx, lambda: rrect(ctx, 560, 480, 800, 700, 30), dark(OCHRE, 0.15), 6, 0.2)
    for i in range(9): ticket(ctx, 960 + (i - 4)*14, 520 - i*6, 0.9, -6 + i*1.6, date=False)
    ticket(ctx, 960, lerp(200, 560, ease(k)), 0.9, 4)
    shape(ctx, lambda: rrect(ctx, 540, 500, 840, 120, 20), dark(OCHRE, 0.1), 6, 0.3)

def watch(ctx, t, close_k=0.0, open_k=1.0, ticking=True):
    bus_bokeh(ctx, t, 0.6)
    cx, cy, R = 960, 560, 330
    glow(ctx, cx, cy, 600, AMBER, 0.3)
    shape(ctx, lambda: ell(ctx, cx, cy, R + 30, R + 30), hx("#C9A040"), 6, 0.3)
    shape(ctx, lambda: ell(ctx, cx, cy, R, R), hx("#F4EBD6"), 5, 0.1)
    for i in range(12):
        a = i/12*2*math.pi; ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(8)
        ctx.move_to(cx + math.sin(a)*R*0.82, cy - math.cos(a)*R*0.82); ctx.line_to(cx + math.sin(a)*R*0.92, cy - math.cos(a)*R*0.92); ctx.stroke()
    sec = math.floor(t) if ticking else 0
    for ang, L, wdt in [((sec/60)*2*math.pi, 0.85, 4), (2.6, 0.6, 12), (5.5, 0.75, 8)]:
        ctx.set_line_width(wdt); ctx.move_to(cx, cy); ctx.line_to(cx + math.sin(ang)*R*L, cy - math.cos(ang)*R*L); ctx.stroke()
    shape(ctx, lambda: ell(ctx, cx, cy - R - 60, 40, 30), hx("#C9A040"), 5, 0.2)
    if close_k > 0:   # крышка закрывает кадр
        rr = lerp(R + 40, 1500, ease(close_k))
        shape(ctx, lambda: ell(ctx, cx, cy, rr, rr*(1 - 0.75*(1 - close_k))), hx("#B38A30"), 8, 0.35)
        if close_k > 0.85: ctx.set_source_rgba(0, 0, 0, (close_k - 0.85)/0.15); ctx.paint()

def sticker(ctx, t, smooth_k):
    from bg import bus_window_cu
    bus_window_cu(ctx, t)
    ctx.save(); ctx.translate(960, 520); ctx.rotate(math.radians(-2))
    shape(ctx, lambda: rrect(ctx, -620, -230, 1240, 460, 10), hx("#F2F0E8"), 5, 0.08)
    text(ctx, "С 1 НОЯБРЯ", 0, -110, 76, hx("#B3261E"), bold=True)
    text(ctx, "НОЧНОЙ МАРШРУТ Н-7", 0, -10, 68, hx("#222222"), bold=True)
    text(ctx, "ЗАКРЫВАЕТСЯ", 0, 80, 68, hx("#222222"), bold=True)
    text(ctx, "ПОЛЬЗУЙТЕСЬ ТАКСИ", 0, 170, 48, hx("#555555"))
    lift = (1 - ease(smooth_k))*70
    shape(ctx, lambda: poly(ctx, [(620, -230), (620 - 120, -230), (620, -230 + 120 - lift)]), hx("#DAD6CA"), 4, 0.2)
    ctx.restore()
    hand_x = lerp(1700, 1500, ease(smooth_k)); hand(ctx, hand_x, 420, 0.55, -40)

def radio(ctx, t, turn_k):
    src(ctx, hx("#1C1C20")); ctx.paint()
    shape(ctx, lambda: rrect(ctx, 360, 300, 1200, 480, 40), hx("#2C2C32"), 6, 0.3)
    shape(ctx, lambda: rrect(ctx, 460, 380, 640, 160, 14), hx("#0E2A1E"), 5, 0)
    glow(ctx, 780, 460, 360, hx("#5BE39A"), 0.35)
    text(ctx, "102.4" if turn_k < 0.5 else "89.1", 780, 490, 96, hx("#7CF2B2"), font="DejaVu Sans Mono", bold=True)
    ctx.save(); ctx.translate(1340, 540); ctx.rotate(turn_k*2.2)
    shape(ctx, lambda: ell(ctx, 0, 0, 120, 120), hx("#8A8F96"), 6, 0.3)
    ctx.set_source_rgba(*LINE, 1); ctx.set_line_width(12); ctx.move_to(0, -20); ctx.line_to(0, -110); ctx.stroke(); ctx.restore()
    ctx.save(); ctx.translate(1340 + 60, 540 + 40); ctx.rotate(turn_k*2.2)
    from chars import person
    shape(ctx, lambda: rrect(ctx, -60, -40, 300, 120, 50), hx("#E7BE9C"), 6, 0.2); ctx.restore()

def phone(ctx, t, kind, k=0.0, flash=0.0):
    src(ctx, hx("#111216")); ctx.paint()
    glow(ctx, 960, 540, 800, hx("#9FC7FF"), 0.15)
    shape(ctx, lambda: rrect(ctx, 640, 40, 640, 1100, 70), hx("#18181C"), 6, 0)
    rrect(ctx, 665, 70, 590, 1060, 50); src(ctx, hx("#F4F6FA") if kind in ("chat", "taxi") else hx("#0D0F18")); ctx.fill()
    if kind == "player":
        text(ctx, "—:—", 960, 420, 60, (0.8, 0.8, 0.85, 1), font="DejaVu Sans Mono")
        ctx.set_source_rgba(0.8, 0.8, 0.85, 1); ctx.rectangle(905, 520, 35, 110); ctx.fill(); ctx.rectangle(980, 520, 35, 110); ctx.fill()
        text(ctx, "Пауза", 960, 720, 40, (0.6, 0.6, 0.65, 1))
    elif kind == "clock":
        text(ctx, "01:47", 960, 420, 150, (0.92, 0.94, 1, 1), font="DejaVu Sans", bold=False)
        text(ctx, "суббота, 25 октября", 960, 490, 36, (0.7, 0.75, 0.85, 1))
        drops_on_glass(ctx, 665, 70, 590, 1000, t, 8, 30, 0.4)
    elif kind == "chat":
        ctx.set_source_rgba(0.9, 0.92, 0.96, 1); ctx.rectangle(665, 70, 590, 120); ctx.fill()
        text(ctx, "Артём", 960, 150, 44, hx("#222222"), bold=True)
        ctx.set_source_rgba(*hx("#4D8EF0")[:3], 1); rrect(ctx, 900, 640, 320, 90, 30); ctx.fill()
        text(ctx, "ну так что?", 1060, 700, 36, (1, 1, 1, 1))
        if k < 0.6:
            text(ctx, "Артём печатает…", 960, 1060, 32, hx("#888888"), italic=True)
            ctx.set_source_rgba(0.88, 0.9, 0.94, 1); rrect(ctx, 700, 780, 200, 80, 30); ctx.fill()
            for d in range(3):
                ph = (t*2.4 + d*0.33) % 1
                ctx.set_source_rgba(0.5, 0.55, 0.62, 0.4 + 0.6*(ph < 0.5)); ctx.arc(750 + d*48, 820, 12, 0, 6.3); ctx.fill()
    elif kind == "taxi":
        src(ctx, hx("#0D0F18")); rrect(ctx, 665, 70, 590, 1060, 50); ctx.fill()
        text(ctx, "23:58", 960, 300, 120, (0.92, 0.94, 1, 1))
        y = lerp(-200, 520, ease(k*3))
        shape(ctx, lambda: rrect(ctx, 690, y, 540, 180, 30), hx("#F7F7F2"), 4, 0.05)
        ctx.set_source_rgba(*hx("#F2C14E")[:3], 1); rrect(ctx, 715, y + 30, 120, 120, 26); ctx.fill()
        text(ctx, "Мигом", 1000, y + 70, 36, hx("#222222"), bold=True)
        text(ctx, "Ваша машина рядом!", 1030, y + 125, 30, hx("#444444"))
    if flash > 0:
        glow(ctx, 960, 560, 900, BLUE, flash); ctx.set_source_rgba(0.85, 0.97, 1, flash*0.8); ctx.paint()

def sketchbook(ctx, t, page_k):
    src(ctx, hx("#141820")); ctx.paint()
    shape(ctx, lambda: rrect(ctx, 200, 100, 1520, 900, 12), hx("#EFE9DA"), 6, 0.05)
    ctx.set_source_rgba(*LINE, 0.6); ctx.set_line_width(4); ctx.move_to(960, 100); ctx.line_to(960, 1000); ctx.stroke()
    pages = int(page_k*2.99)
    ctx.set_source_rgba(0.3, 0.3, 0.33, 0.9); ctx.set_line_width(3)
    def sketch_keys(ox, oy):
        ell(ctx, ox, oy, 60, 70); ctx.stroke(); ell(ctx, ox, oy + 160, 90, 110); ctx.stroke()
        for i in range(6): ell(ctx, ox - 70 + i*28, oy + 150 + (i % 2)*20, 16, 16); ctx.stroke()
        text(ctx, "ключник?", ox, oy + 330, 34, (0.3, 0.3, 0.33, 1), font="DejaVu Serif", italic=True)
    def sketch_cloud(ox, oy):
        for i in range(5): ell(ctx, ox - 80 + i*40, oy + math.sin(i)*20, 60, 50); ctx.stroke()
        ell(ctx, ox, oy + 10, 40, 45); ctx.stroke()
        text(ctx, "облачко (молчит)", ox, oy + 180, 34, (0.3, 0.3, 0.33, 1), font="DejaVu Serif", italic=True)
    def sketch_tikhon(ox, oy):
        rrect(ctx, ox - 220, oy - 200, 440, 300, 10); ctx.stroke()
        ell(ctx, ox, oy - 40, 70, 80); ctx.stroke()
        ctx.move_to(ox - 80, oy - 100); ctx.curve_to(ox - 80, oy - 160, ox + 80, oy - 160, ox + 80, oy - 100); ctx.stroke()
        ctx.move_to(ox - 45, oy); ctx.curve_to(ox - 60, oy + 40, ox - 50, oy + 50, ox - 40, oy + 40); ctx.stroke()
        ctx.move_to(ox + 45, oy); ctx.curve_to(ox + 60, oy + 40, ox + 50, oy + 50, ox + 40, oy + 40); ctx.stroke()
        ctx.move_to(ox - 45, oy); ctx.curve_to(ox - 20, oy - 15, ox + 20, oy - 15, ox + 45, oy); ctx.stroke()
        text(ctx, "Водитель (не водитель)", ox, oy + 190, 36, (0.3, 0.3, 0.33, 1), font="DejaVu Serif", italic=True)
    if pages == 0: sketch_keys(560, 340); sketch_cloud(1360, 420)
    elif pages == 1: sketch_cloud(560, 420); sketch_tikhon(1360, 480)
    else: sketch_tikhon(1360, 480); sketch_keys(560, 340)
    glow(ctx, 1500, 200, 500, OLIVE, 0.15)

def badge(ctx, t, label):
    src(ctx, WHITE); ctx.paint()
    for x in (300, 1620):
        ctx.set_source_rgba(0.75, 0.95, 1, 1); ctx.set_line_width(10); ctx.move_to(x, 0); ctx.line_to(x - 40, H); ctx.stroke()
        glow(ctx, x - 20, 540, 120, BLUE, 0.5)
    glow(ctx, 960, 540, 520, RED, 0.35)
    shape(ctx, lambda: ell(ctx, 960, 540, 300, 300), RED, 8, 0.15)
    text(ctx, label, 960, 540 + (95 if len(label) < 3 else 70), 260 if len(label) < 3 else 190, (1, 1, 1, 1), bold=True)

def mirror(ctx, t, lyova_draw):
    src(ctx, hx("#141418")); ctx.paint()
    shape(ctx, lambda: rrect(ctx, 260, 200, 1400, 560, 80), hx("#2A2A30"), 8, 0.2)
    ctx.save(); rrect(ctx, 300, 240, 1320, 480, 60); ctx.clip()
    from bg import bus_interior
    ctx.translate(300, 240); ctx.scale(1320/W, 480/H*1.6); ctx.translate(0, -260)
    bus_interior(ctx, t, "back"); lyova_draw(ctx)
    ctx.restore()
    ctx.save(); rrect(ctx, 300, 240, 1320, 480, 60); ctx.clip()
    ctx.set_source_rgba(1, 1, 1, 0.07); ctx.paint(); ctx.restore()

def boot_flash(ctx, t):
    vgrad(ctx, 0, 0, W, H, hx("#2A2F44"), hx("#3A3A48"))
    glow(ctx, 960, 780, 500, OLIVE, 0.45)
    ctx.set_source_rgba(0.6, 0.65, 0.75, 0.6); ell(ctx, 960, 820, 520, 120); ctx.fill()
    ctx.save(); ctx.translate(960, 740); ctx.rotate(math.radians(-14))
    shape(ctx, lambda: (ctx.move_to(-120, -260), ctx.line_to(40, -260), ctx.line_to(40, -40), ctx.curve_to(180, -40, 230, 30, 210, 70),
                        ctx.line_to(-140, 70), ctx.close_path()), hx("#F2C14E"), 8, 0.3)
    ctx.restore()
    Rain(200, 3).draw(ctx, t, 0.4)

def card_table(ctx, t, k):
    from bg import table_top
    table_top(ctx)
    # вторая карточка (размыта, на заднем плане)
    ctx.save(); ctx.translate(1500, 380); ctx.rotate(math.radians(8)); ctx.scale(0.75, 0.75)
    ctx.set_source_rgba(0.98, 0.98, 0.97, 1); rrect(ctx, -330, -220, 660, 440, 10); ctx.fill()
    ctx.set_source_rgba(0.75, 0.74, 0.7, 0.5); ctx.rectangle(-290, -170, 230, 280); ctx.fill()
    text(ctx, "Арсений Ким, 16", 120, -60, 44, (0.5, 0.5, 0.5, 0.5))
    ctx.restore()
    x = lerp(-600, 820, ease(k))
    ctx.save(); ctx.translate(x, 600); ctx.rotate(math.radians(-3))
    ctx.set_source_rgba(1, 1, 1, 1); rrect(ctx, -460, -280, 920, 560, 12); ctx.fill()
    ctx.set_source_rgba(0.85, 0.84, 0.8, 1); ctx.set_line_width(2); rrect(ctx, -460, -280, 920, 560, 12); ctx.stroke()
    ctx.set_source_rgba(0.78, 0.8, 0.82, 1); ctx.rectangle(-410, -220, 300, 380); ctx.fill()
    from chars import lyova
    ctx.save(); ctx.rectangle(-410, -220, 300, 380); ctx.clip(); lyova(ctx, -260, 400, 0.52); ctx.restore()
    text(ctx, "ЛЕВ ВОРОНОВ, 16", 150, -120, 54, hx("#222222"), bold=True)
    text(ctx, "Видящий", 150, -20, 44, hx("#555555"))
    text(ctx, "Статус: —", 150, 70, 44, hx("#555555"))
    ctx.restore()
