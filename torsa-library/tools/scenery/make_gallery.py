"""奥の回廊を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_gallery.py → そのあと rasterize.py で webp に）
実物の古い図書館（二層の書棚・持ち送りで支えた回廊・鋳物の手すり・らせん階段）にならって組んだ、遠くの背景。
far_gallery … くり返して並べる1区画（440×790） / far_pavilion … 窓のまわりの大きな壁（1170×960） / far_stairs … らせん階段（180×650）
遠くにあるので、どの色も「空気の色」に半分ほど沈めてある。枠線なし（paint.py）"""
import os, random, math
from paint import *
from make_furniture import star, moon
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/")
TH = {"main": ("parts/", "#28316e", "#8a6a55", "#e0b468", "#ffd98c"), "east": ("themes/east/", "#5a1f2c", "#94513f", "#e0aa62", "#ffc47e"), "west": ("themes/west/", "#22336c", "#7484ad", "#b6c3e4", "#d9c8ff")}
class Far:
    def __init__(s, w, h, pre, th):
        s.p = P(w, h, pre); _, s.air, s.wood, s.gold, s.lamp = TH[th]; s.r = random.Random(11)
    def c(s, col, k=.52): return mix(col, s.air, k)
    def col(s, x, y0, y1, w, k=.5):  # 柱：台・胴・柱頭
        p, c = s.p, s.c(s.wood, k); p.rect(x - w / 2, y0, w, y1 - y0, p.cyl(c))
        for y, h, d in ((y0, 5, 10), (y0 + 5, 7, 5), (y1 - 12, 6, 5), (y1 - 6, 6, 10)): p.rect(x - w / 2 - d / 2, y, w + d, h, p.lin(tone(c, .35), tone(c, -.45), x=.2), 1.5)
    def lampg(s, x, y, r=7, g=60):
        p = s.p; p.ell(x, y, g, g, p.glow(s.lamp, .42)); p.ell(x, y, r, r, p.rad("#fffdf2", (.5, s.lamp), mix(s.lamp, s.air, .45)))
    def shelf(s, x0, x1, top, base, rows, k=.6):  # アーチ型の壁龕に入った本棚
        p, w = s.p, x1 - x0; A = lambda g: f"M{x0+g} {base}V{top+w*.24+g*.4:.1f}Q{x0+g} {top+g} {(x0+x1)/2} {top-4+g}Q{x1-g} {top+g} {x1-g} {top+w*.24+g*.4:.1f}V{base}Z"
        wd = s.c(s.wood, k); p.path(A(-9), p.lin(tone(wd, .3), (.3, wd), tone(wd, -.4), x=.4)); p.path(A(-3), p.lin(tone(wd, -.3), tone(wd, .22))); p.path(A(0), p.lin(tone(s.air, -.62), (.6, tone(s.air, -.42)), tone(s.air, -.6)))
        i = f"{p.pre}c{len(p.d)}"; p.d.append(f'<clipPath id="{i}"><path d="{A(0)}"/></clipPath>'); p.o.append(f'<g clip-path="url(#{i})">')
        H = (base - top) / rows; C = ["#8f4a4c", "#4a6a96", "#5b7f63", "#a88a55", "#6d5494", "#b9a98c", "#7a3f5c", "#456f7c"]
        for q in range(rows):
            y = top + H * (q + 1) - 4; x = x0 + 3
            while x < x1 - 6:
                n = s.r.randint(3, 8); bh = H * s.r.uniform(.56, .78); cc = s.c(s.r.choice(C), .56)
                if s.r.random() < .12: x += s.r.randint(8, 16); continue
                for _ in range(n):
                    b = s.r.choice((4, 5, 5, 6, 7)); h = bh * s.r.uniform(.9, 1)
                    if x + b > x1 - 3: break
                    p.rect(x, y - h, b - .6, h, p.lin(tone(cc, -.3), (.35, tone(cc, .22)), tone(cc, -.5), x=1, y=0))
                    if b > 5: p.rect(x, y - h * .8, b - .6, 1.6, p.lin(s.c(s.gold, .3), s.c(s.gold, .7), x=1, y=0))
                    x += b
                x += s.r.choice((0, 0, 1, 4))
            p.rect(x0, y - H + 4, w, 9, p.lin((0, "#05030f", .55), (1, "#05030f", 0))); p.rect(x0, y, w, 5, p.lin(tone(wd, .28), tone(wd, -.5)))
        p.rect(x0, top - 6, w, base - top, p.lin((0, tone(s.air, -.7), .75), (.22, s.air, .1), (.7, s.air, .14), (1, tone(s.air, -.6), .6))); p.o.append("</g>")
    def deck(s, x0, x1, y):  # 回廊の床：段のついた梁と、下で支える持ち送り
        p, c = s.p, s.c(s.wood, .42)
        for a, h, l, d in ((0, 6, .42, -.1), (6, 12, .14, -.35), (18, 4, .4, -.2), (22, 11, -.1, -.6)): p.rect(x0, y + a, x1 - x0, h, p.lin(tone(c, l), tone(c, d)))
        p.rect(x0, y + 33, x1 - x0, 26, p.lin((0, "#05030f", .5), (1, "#05030f", 0)))
        x = x0 + 14
        while x < x1: p.path(f"M{x} {y+9}l5 4l-5 4l-5 -4z", p.lin(s.c(s.gold, .15), s.c(s.gold, .6))); x += 22
    def bracket(s, x, y):
        p, c = s.p, s.c(s.wood, .4); p.path(f"M{x-8} {y}H{x+8}V{y+10}Q{x+7} {y+20} {x+4} {y+28}Q{x} {y+38} {x-4} {y+28}Q{x-7} {y+20} {x-8} {y+10}Z", p.lin(tone(c, .4), (.5, c), tone(c, -.5), x=.5)); p.ell(x, y + 9, 4, 4, p.ball(s.c(s.gold, .3)))
    def rail(s, x0, x1, y, step=20):  # 手すり：ろくろの小柱
        p, c, g = s.p, s.c(s.wood, .34), s.c(s.gold, .34); x = x0 + step / 2; f = p.cyl(c)
        while x < x1:
            p.path(f"M{x-3.4} {y}h6.8l-1.6 -7q4.6 -10 .6 -20l-1.4 -10l2 -7h-6l2 7l-1.4 10q-4 10 .6 20z", f); p.ell(x, y - 31, 3, 1.8, p.lin(tone(g, .4), tone(g, -.4))); x += step
        p.rect(x0, y - 5, x1 - x0, 5, p.lin(tone(c, .3), tone(c, -.4))); p.rect(x0, y - 53, x1 - x0, 9, p.lin(tone(c, .55), (.4, tone(c, .08)), tone(c, -.55)), 2)
    def newel(s, x, y):
        p, c = s.p, s.c(s.wood, .3); p.rect(x - 7, y - 58, 14, 58, p.cyl(c)); p.rect(x - 10, y - 62, 20, 6, p.lin(tone(c, .5), tone(c, -.4)), 2); p.rect(x - 9, y - 6, 18, 6, p.lin(tone(c, .3), tone(c, -.5)), 1); p.path(star(x, y - 32, 7), p.lin(s.c(s.gold, .05), s.c(s.gold, .6)))
    def haze(s, x, y, w, h): p = s.p; p.rect(x, y, w, h, p.lin((0, tone(s.air, -.6), 0), (1, tone(s.air, -.72), .8)))

def gallery(th):
    f = Far(440, 790, "fg", th); p = f.p; p.open("translate(0 -90)"); wall = f.c("#9a3f42" if th == "east" else "#4a4a86", .7)
    p.rect(0, 326, 440, 554, p.lin(tone(wall, -.28), (.4, tone(wall, -.12)), tone(wall, -.6)))
    f.shelf(26, 194, 386, 862, 9); f.shelf(246, 414, 386, 862, 9)
    # 2階：左は本棚、右は夜空へひらいた柱の間
    f.shelf(20, 200, 150, 296, 3, .66)
    # アーチの帯（くりぬき）
    c = f.c(f.wood, .5); hole = lambda a, b: f"M{a} 300V176Q{a} 136 {(a+b)/2} 132Q{b} 136 {b} 176V300Z"
    p.path("M0 112H440V300H0Z" + hole(18, 202) + hole(238, 422), p.lin(tone(c, .16), (.3, tone(c, -.12)), tone(c, -.42)), 'fill-rule="evenodd"')
    for a, b in ((18, 202), (238, 422)):
        m = (a + b) / 2; p.path(f"M{a-5} 180V176Q{a-5} 131 {m} 126Q{b+5} 131 {b+5} 176V180H{b-1}V177Q{b-1} 138 {m} 134Q{a+1} 138 {a+1} 177V180Z", p.lin(tone(c, .5), (.5, c), tone(c, -.4))); p.path(star(m, 124, 9), p.lin(f.c(f.gold, 0), f.c(f.gold, .5)))
    # 軒：段と、星の飾り
    for y, h, l, d in ((98, 6, .5, 0), (104, 5, .1, -.3), (109, 5, .32, -.4)): p.rect(0, y, 440, h, p.lin(tone(c, l), tone(c, d)))
    for x in (110, 330): p.path(f"M{x-34} 98Q{x} 78 {x+34} 98Z", p.lin(tone(c, .5), tone(c, -.3)))
    for x in (0, 220, 440): f.col(x, 114, 298, 20, .44)
    # 吊りランプ（空の見える方）
    p.path("M329 136h2v34h-2z", p.lin(f.c(f.gold, .3), f.c(f.gold, .6))); p.path("M321 170H339L343 176H317Z", p.lin(f.c(f.gold, .05), f.c(f.gold, .6))); f.lampg(330, 188, 9, 64); p.path("M322 199H338L330 206Z", p.lin(f.c(f.gold, .1), f.c(f.gold, .6)))
    f.deck(0, 440, 296)
    for x in (55, 110, 165, 275, 330, 385): f.bracket(x, 318)
    f.rail(0, 440, 296)
    for x in (0, 220, 440): f.newel(x, 296)
    for x in (0, 220, 440): f.col(x, 330, 866, 30, .46)
    for x in (0, 220, 440): f.lampg(x, 470, 6, 74); p.path(f"M{x-8} 480H{x+8}L{x+3} 492H{x-3}Z", p.lin(f.c(f.gold, .05), f.c(f.gold, .6)))
    p.rect(0, 862, 440, 18, p.lin(tone(c, .1), tone(c, -.6))); f.haze(0, 600, 440, 280); p.close(); return p

def pavilion(th):
    f = Far(1170, 960, "fp", th); p = f.p; p.open("translate(0 -40)"); w = f.c("#a84a48" if th == "east" else "#5560a8", .6)
    G = lambda i: f"M{5+i} 1000V{210+i*.9}Q585 {30+i*1.25} {1165-i} {210+i*.9}V1000Z"
    c = f.c(f.wood, .42)
    p.path(G(0), p.lin(tone(c, .5), (.3, c), tone(c, -.4))); p.path(G(7), p.lin(tone(c, -.55), tone(c, -.2))); p.path(G(11), p.lin(f.c(f.gold, .05), (.2, f.c(f.gold, .4)), f.c(f.gold, .75))); p.path(G(15), p.lin(tone(c, -.5), tone(c, -.65)))
    p.path(G(19), p.rad((0, tone(w, .22)), (.4, tone(w, -.05)), (1, tone(w, -.62)), cx=.5, cy=.32, r=.62))
    for x0, x1 in ((56, 224), (946, 1114)):
        f.shelf(x0, x1, 386, 862, 9); f.shelf(x0, x1, 214, 296, 2, .62); f.deck(x0 - 34, x1 + 34, 296)
        for x in (x0 + 28, (x0 + x1) / 2, x1 - 28): f.bracket(x, 318)
        f.rail(x0 - 34, x1 + 34, 296)
        for x in (x0 - 24, x1 + 24): f.newel(x, 296); f.col(x, 330, 866, 28, .42); f.lampg(x, 470, 6, 74); p.path(f"M{x-8} 480H{x+8}L{x+3} 492H{x-3}Z", p.lin(f.c(f.gold, .05), f.c(f.gold, .6)))
    p.rect(20, 862, 1130, 138, p.lin(tone(c, -.2), tone(c, -.75))); f.haze(20, 600, 1130, 400); p.close(); return p

def stairs(th):
    f = Far(180, 650, "fs", th); p = f.p; c, g = f.c(f.wood, .25), f.c(f.gold, .2); X, RR, N, TU, y0, y1 = 90, 76, 40, 2.25, 632, 88
    p.shadow(X, 636, 84, 9); at = lambda i, r=RR: (X + r * math.cos(A(i)), math.sin(A(i)) * r * .2); A = lambda i: math.radians(200) + i / N * TU * 2 * math.pi; Z = lambda i: y0 + (y1 - y0) * i / N
    B, F = [], []
    for i in range(N):
        back = math.sin(A(i + .5)) < 0; k = .30 if back else 0; cc = mix(c, f.air, k); gg = mix(g, f.air, k); (ax, ay), (bx, by) = at(i), at(i + 1.12); z = Z(i); e = []
        e.append((f"M{X} {z:.1f}L{ax:.1f} {z+ay:.1f}V{z+ay+6:.1f}L{bx:.1f} {z+by+6:.1f}L{X} {z+6:.1f}Z", p.lin(tone(cc, -.1), tone(cc, -.6)))); e.append((f"M{X} {z:.1f}L{ax:.1f} {z+ay:.1f}L{bx:.1f} {z+by:.1f}Z", p.lin(tone(cc, .5), (.6, tone(cc, .1)), tone(cc, -.25), x=1, y=.4)))
        e.append((f"M{ax-1.1:.1f} {z+ay:.1f}V{z+ay-46:.1f}H{ax+1.1:.1f}V{z+ay:.1f}Z", p.lin(tone(gg, .3), tone(gg, -.45))))
        h0, h1 = z + ay - 46, Z(i + 1) + at(i + 1)[1] - 46; x1 = at(i + 1)[0]
        e.append((f"M{ax-.4:.1f} {h0-2.6:.1f}L{x1+.4:.1f} {h1-2.6:.1f}V{h1+2.4:.1f}L{ax-.4:.1f} {h0+2.4:.1f}Z", p.lin(tone(gg, .6), (.5, gg), tone(gg, -.5)))); (B if back else F).append(e)
    for e in B: [p.path(*q) for q in e]
    p.rect(X - 6, 30, 12, 604, p.cyl(c)); p.rect(X - 11, 622, 22, 14, p.lin(tone(c, .3), tone(c, -.5)), 2)
    for e in F: [p.path(*q) for q in e]
    f.lampg(X, 24, 9, 56); p.rect(X - 8, 32, 16, 5, p.lin(tone(g, .4), tone(g, -.4)), 2); return p

if __name__ == "__main__":
    for th in TH:
        for n, fn in (("far_gallery", gallery), ("far_pavilion", pavilion), ("far_stairs", stairs)):
            o = R + TH[th][0] + n + ".svg"; open(o, "w", encoding="utf8").write(fn(th).svg()); print(th, n, os.path.getsize(o) // 1024, "KB")
