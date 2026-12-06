import cairo
from core import *
from chars import *
surf = cairo.ImageSurface(cairo.FORMAT_RGB24, 1280, 720); ctx = cairo.Context(surf); ctx.scale(1280/W, 720/H)
vgrad(ctx, 0, 0, W, H, hx("#2E3A52"), hx("#1B2233"))
tikhon(ctx, 330, 1020, 0.85, desat=0.4, mouth=0.4, emo="smile", la=20, ra=60)
ping(ctx, 800, 1020, 0.85, badge="99+", emo="smug", ra=120)
lyova(ctx, 1200, 1030, 0.88, look=-0.5)
lada_back(ctx, 1550, 1020, 0.8, cup=True)
person(ctx, 1780, 1020, 0.5, **GRANNY)
carrier(ctx, 1780, 1060, 0.5, yawn=0.0)
surf.write_to_png("build/test_chars.png")
