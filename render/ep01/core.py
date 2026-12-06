"""Базовые инструменты рисования (cairo). Логическое полотно 1920x1080."""
import cairo, math, random
import numpy as np

W, H = 1920, 1080
LINE = (0x2B/255, 0x1E/255, 0x1A/255)   # тёмно-коричневый контур (библия)

def hx(h, a=1.0):
    h = h.lstrip("#"); return (int(h[0:2],16)/255, int(h[2:4],16)/255, int(h[4:6],16)/255, a)

def mix(c1, c2, k):
    return tuple(c1[i]*(1-k)+c2[i]*k for i in range(3)) + ((c1[3] if len(c1)>3 else 1),)

def desat(c, k):
    g = 0.3*c[0]+0.59*c[1]+0.11*c[2]
    return (c[0]+(g-c[0])*k, c[1]+(g-c[1])*k, c[2]+(g-c[2])*k) + ((c[3] if len(c)>3 else 1),)

def dark(c, k=0.3): return mix(c, (0.08,0.06,0.1,1), k)
def light(c, k=0.3): return mix(c, (1,1,1,1), k)

def src(ctx, c, a=None):
    if a is None: a = c[3] if len(c) > 3 else 1
    ctx.set_source_rgba(c[0], c[1], c[2], a)

def lerp(a, b, k): return a + (b - a) * k
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(k):
    k = clamp(k); return k*k*(3-2*k)
def seg(t, t0, t1): return ease((t - t0) / (t1 - t0)) if t1 > t0 else float(t >= t1)

# ---------- фигуры ----------
def rrect(ctx, x, y, w, h, r):
    r = min(r, w/2, h/2)
    ctx.new_sub_path()
    ctx.arc(x+w-r, y+r, r, -math.pi/2, 0); ctx.arc(x+w-r, y+h-r, r, 0, math.pi/2)
    ctx.arc(x+r, y+h-r, r, math.pi/2, math.pi); ctx.arc(x+r, y+r, r, math.pi, 1.5*math.pi)
    ctx.close_path()

def ell(ctx, cx, cy, rx, ry):
    ctx.save(); ctx.translate(cx, cy); ctx.scale(max(rx,0.01), max(ry,0.01))
    ctx.new_sub_path(); ctx.arc(0, 0, 1, 0, 2*math.pi); ctx.restore()

def poly(ctx, pts):
    ctx.move_to(*pts[0])
    for p in pts[1:]: ctx.line_to(*p)
    ctx.close_path()

def fill_line(ctx, c, lw=4, line=True, a=None):
    src(ctx, c, a); 
    if line:
        ctx.fill_preserve(); ctx.set_source_rgba(*LINE, (a if a is not None else 1)); ctx.set_line_width(lw); ctx.stroke()
    else: ctx.fill()

def shape(ctx, path_fn, c, lw=4, shade=0.35, side=1, line=True, a=1.0):
    """Плоская заливка + один тон тени (cel) + контур."""
    path_fn(); path = ctx.copy_path(); src(ctx, c, a); ctx.fill_preserve()
    if shade:
        ctx.save(); ctx.clip_preserve()
        x0, y0, x1, y1 = ctx.fill_extents()
        w = (x1-x0)
        if side > 0: ctx.rectangle(x0 + w*0.62, y0-5, w*0.5, y1-y0+10)
        else: ctx.rectangle(x0 - 5, y0-5, w*0.38+5, y1-y0+10)
        src(ctx, dark(c, 0.45), shade*a); ctx.fill(); ctx.restore()
    ctx.new_path()
    if line:
        ctx.append_path(path); ctx.set_source_rgba(*LINE, a); ctx.set_line_width(lw); ctx.stroke()

def glow(ctx, x, y, r, c, a=0.6):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, c[0], c[1], c[2], a)
    g.add_color_stop_rgba(0.45, c[0], c[1], c[2], a*0.35)
    g.add_color_stop_rgba(1, c[0], c[1], c[2], 0)
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2*math.pi); ctx.fill()

def vgrad(ctx, x, y, w, h, c1, c2):
    g = cairo.LinearGradient(x, y, x, y+h)
    g.add_color_stop_rgba(0, *c1[:3], c1[3] if len(c1)>3 else 1); g.add_color_stop_rgba(1, *c2[:3], c2[3] if len(c2)>3 else 1)
    ctx.set_source(g); ctx.rectangle(x, y, w, h); ctx.fill()

def text(ctx, s, x, y, size, c=(1,1,1,1), font="DejaVu Sans", bold=False, italic=False, center=True, a=None):
    ctx.select_font_face(font, cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    ext = ctx.text_extents(s)
    ctx.move_to(x - (ext.width/2 + ext.x_bearing if center else 0), y)
    src(ctx, c, a); ctx.show_text(s)

# ---------- эффекты ----------
class Rain:
    def __init__(self, n=420, seed=1):
        r = random.Random(seed)
        self.d = [(r.random(), r.random(), r.uniform(0.6, 1.4), r.random()) for _ in range(n)]
    def draw(self, ctx, t, a=0.35, angle=0.18, speed=1.0, c=(0.75,0.82,0.92), x0=0, y0=0, w=W, h=H, length=38):
        ctx.set_line_width(1.6)
        for (x, y, s, ph) in self.d:
            yy = ((y + t*1.6*s*speed) % 1.0)
            px = x0 + ((x + yy*angle*0.3) % 1.0)*w; py = y0 + yy*h
            L = length*s
            ctx.set_source_rgba(c[0], c[1], c[2], a*(0.5+0.5*s)/1.4)
            ctx.move_to(px, py); ctx.line_to(px - L*angle, py + L); ctx.stroke()

def drops_on_glass(ctx, x, y, w, h, t, seed=3, n=60, a=0.35):
    r = random.Random(seed)
    for i in range(n):
        dx, dy, s = r.random(), r.random(), r.uniform(2, 7)
        speed = r.uniform(0, 0.08)
        yy = (dy + t*speed) % 1.0
        px, py = x + dx*w, y + yy*h
        ctx.set_source_rgba(0.8, 0.88, 1, a); ell(ctx, px, py, s*0.7, s); ctx.fill()
        if speed > 0.05:
            ctx.set_source_rgba(0.8, 0.88, 1, a*0.4); ctx.set_line_width(1.5)
            ctx.move_to(px, py - s); ctx.line_to(px, py - s - 40*speed*10); ctx.stroke()

def bokeh(ctx, t, cols, n=26, seed=5, y0=0, h=H, drift=40, a=0.25, rmin=20, rmax=70):
    r = random.Random(seed)
    for i in range(n):
        x = (r.random()*W + t*drift*r.uniform(0.5, 1.5)) % (W+200) - 100
        y = y0 + r.random()*h; rad = r.uniform(rmin, rmax)
        c = cols[i % len(cols)]
        ctx.set_source_rgba(c[0], c[1], c[2], a*r.uniform(0.4, 1)); ctx.arc(x, y, rad, 0, 2*math.pi); ctx.fill()

def spark(ctx, p0, p1, k, c, size=9, arc=-120, fade_mid=False):
    """Искра Отклика по дуге; k=0..1. fade_mid — гаснет на полпути."""
    if k <= 0 or k >= 1.02: return
    mx, my = (p0[0]+p1[0])/2, (p0[1]+p1[1])/2 + arc
    x = (1-k)**2*p0[0] + 2*(1-k)*k*mx + k*k*p1[0]
    y = (1-k)**2*p0[1] + 2*(1-k)*k*my + k*k*p1[1]
    a = 1.0
    if fade_mid: a = clamp(1 - (k-0.3)/0.25)
    if a <= 0: return
    glow(ctx, x, y, size*5, c, 0.5*a)
    ctx.set_source_rgba(1, 1, 0.95, a); ctx.arc(x, y, size*0.5, 0, 2*math.pi); ctx.fill()

# ---------- постобработка (numpy, BGRA) ----------
_grain = None
def post(arr, mode="live", desat_k=0.0, glitch=0.0, warm_haze=0.0, vignette=0.35, fade=0.0, seed=0):
    global _grain
    h, w = arr.shape[:2]
    f = arr[:, :, :3].astype(np.float32)
    if desat_k > 0:
        g = (0.11*f[:,:,0] + 0.59*f[:,:,1] + 0.3*f[:,:,2])[:,:,None]
        f = f + (g - f)*desat_k
    if warm_haze > 0:
        f = f*(1-0.35*warm_haze) + np.array([120, 180, 235], np.float32)*0.35*warm_haze
    if mode == "live":
        if _grain is None or _grain.shape[:2] != (h, w):
            rs = np.random.RandomState(7)
            _grain = (rs.rand(h, w).astype(np.float32) - 0.5) * 14
        f += _grain[:, :, None]
    if vignette > 0 and mode != "sterile":
        yy, xx = np.ogrid[:h, :w]
        d = ((xx - w/2)/(w/2))**2 + ((yy - h/2)/(h/2))**2
        f *= (1 - vignette*np.clip(d - 0.35, 0, 1)*0.8)[:, :, None]
    if glitch > 0:
        rs = np.random.RandomState(seed)
        sh = int(6*glitch*2) + 1
        f[:, :, 2] = np.roll(f[:, :, 2], sh, axis=1); f[:, :, 0] = np.roll(f[:, :, 0], -sh, axis=1)
        for _ in range(int(6*glitch)):
            y = rs.randint(0, h-30); hh = rs.randint(4, 30); dx = rs.randint(-40, 40)
            f[y:y+hh] = np.roll(f[y:y+hh], dx, axis=1)
    if fade > 0: f *= (1 - fade)
    arr[:, :, :3] = np.clip(f, 0, 255).astype(np.uint8)
    return arr
