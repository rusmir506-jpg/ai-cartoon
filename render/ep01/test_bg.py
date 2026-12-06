import cairo, sys
from core import *; from chars import *; from bg import *
def shot(fn, name):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, 1280, 720); ctx = cairo.Context(surf); ctx.scale(1280/W, 720/H)
    fn(ctx); surf.write_to_png(f"build/bg_{name}.png")
def busf(ctx):
    bus_interior(ctx, 1.0, "front", split=0.7)
    x,y,k = P(420, 600, 0.1); tikhon(ctx, x, y, k*0.95, desat=0.4)
    x,y,k = P(-260, 600, 0.1); ping(ctx, x, y, k*0.95, badge="99+")
shot(busf, "busf")
shot(lambda c: bus_interior(c, 1.0, "back"), "busb")
shot(lambda c: city(c, 2.0), "city")
shot(lambda c: (kitchen(c, 1.0), notes_stack(c, 640, 330, 0.8)), "kitchen")
shot(lambda c: (bus_stop(c, 1.0), lyova(c, 900, 900, 0.5, seated=False)), "stop")
shot(lambda c: depot(c, 1.0), "depot")
shot(lambda c: (office(c, 1), lada_back(c, 960, 760, 0.6, cup=True), ping(c, 500, 1000, 0.5)), "office")
shot(lambda c: lenta(c, 1.0), "lenta")
