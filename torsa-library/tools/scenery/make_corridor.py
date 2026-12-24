"""羊の間への廊下の壁・額絵・玄関マットを作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_corridor.py → rasterize.js sheep_）
実物の古い廊下と同じ組みかた：下から 幅木・腰板（浮き出しの鏡板）・見切り・壁紙・絵をかける横木・飾りの帯・回り縁。枠線なし（paint.py）
sheep_wall … くり返す1区画（500×862。柱と柱のあいだ） / sheep_art_a・b … 額絵 / sheep_mat … 玄関マット"""
import os, math, random
from paint import *
from make_furniture import star, moon
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/parts/")
NAVY, WOOD, GOLD = "#2b3578", "#80573d", "#d2a24e"
def puff(p, L, f):
    for x, y, r in L: p.ell(x, y, r, r * .94, f)
def sheep(p, x, y, s, flip=False):
    """ひつじ：茶色の顔・金のつの・もこもこの毛"""
    p.open(f"translate({x} {y}) scale({-s if flip else s} {s})"); wool = p.rad("#ffffff", (.5, "#f4ecdc"), (1, "#c3b5cf"), cx=.4, cy=.26, r=.8); leg = p.lin("#6a534b", "#3a2a30", x=1, y=0)
    for a in (-4, 10, 18): p.rect(a, 12, 4.6, 14, leg, 2)
    puff(p, ((-6, 6, 10), (20, 5, 10), (4, 10, 11), (14, 10, 10), (-2, -3, 11), (17, -4, 10), (7, -7, 12), (8, 3, 13)), wool)
    p.ell(27, 0, 4.4, 4, wool)
    face = p.rad("#8f756a", (.6, "#674f48"), "#45322f"); p.ell(-17, 0, 9, 10, face); p.ell(-18.6, 5.4, 5.6, 4.4, p.rad("#c4bdb8", "#8c8480"))
    p.ell(-21, -1, 1.7, 1.3, "#1c1418"); p.ell(-14.4, -1, 1.7, 1.3, "#1c1418"); p.ell(-20.5, -1.5, .6, .5, "#ffffff"); p.ell(-13.9, -1.5, .6, .5, "#ffffff")
    puff(p, ((-22, -8, 4.6), (-17, -10, 5.2), (-12, -8, 4.8)), wool); h = p.rad("#fff0b8", (.5, "#e2b75e"), "#8f6428")
    for q in (-1, 1): p.path(f"M{-17+q*8} -7C{-17+q*18} -9 {-17+q*19} 5 {-17+q*11} 5C{-17+q*7} 5 {-17+q*7} 0 {-17+q*11} 0C{-17+q*13} 0 {-17+q*12} -3 {-17+q*8} -2Z", h)
    p.close()
def cloud(p, x, y, s, f): puff(p, ((x - 15 * s, y, 7 * s), (x - 5 * s, y - 4 * s, 9 * s), (x + 7 * s, y - 2 * s, 8 * s), (x + 16 * s, y + 1 * s, 6 * s), (x, y + 2 * s, 9 * s)), f)

def wall():
    p = P(500, 862, "sw"); w, n, g = WOOD, NAVY, GOLD
    band = lambda y, L, c: [p.rect(0, y + sum(q[0] for q in L[:i]), 500, h, p.lin(tone(c, a), tone(c, b))) for i, (h, a, b) in enumerate(L)]
    # 上の壁：星空へとけていく紺
    p.rect(0, 0, 500, 230, p.lin("#0b0f30", (.6, "#141a4a"), "#1f2760")); r = random.Random(4)
    for _ in range(26): p.ell(r.uniform(0, 500), r.uniform(4, 175), *(2 * [r.uniform(.6, 1.6)]), "#fff4d6", f'opacity="{r.uniform(.3,.8):.2f}"')
    for x, y, q in ((70, 120, 6), (250, 60, 8), (410, 132, 7), (170, 160, 4), (330, 150, 4)): p.ell(x, y, q * 3, q * 3, p.glow("#ffe9b0", .4)); p.path(star(x, y, q), p.lin("#ffffff", "#f0cd86"))
    # 壁紙：縦の織り柄と、半分ずつずらした月と星
    p.rect(0, 296, 500, 306, p.lin("#1d255e", (.35, "#2f3a86"), (.75, "#36408c"), "#2a2f70"))
    for k in range(10): p.rect(k * 50 + 25, 296, 25, 306, p.lin((0, "#8c9ae8", .02), (.5, "#8c9ae8", .13), (1, "#8c9ae8", .03)))
    for i in range(6):
        for k in range(5):
            x, y = k * 100 + (50 if i % 2 else 0) + 12, 322 + i * 48; f = p.lin((0, "#c9d3ff", .55), (1, "#7d8ad8", .28), x=.4)
            for xx in ((x, x - 500) if x > 480 else (x,)):
                if (i + k) % 2: p.path(moon(xx, y, 10), f); p.path(star(xx + 5, y - 3, 4), f)
                else: p.path(star(xx, y, 11, 1.2), f); p.o.append(f'<path d="{star(xx,y,6)}" transform="rotate(45 {xx} {y})" fill="{f}"/>')
    p.ell(250, 440, 260, 190, p.glow("#ffd9a0", .3)); p.rect(0, 300, 500, 44, p.lin((0, "#070820", .55), (1, "#070820", 0)))
    # 飾りの帯：雲と、行列するひつじ（木彫りの浮き出し）
    p.rect(0, 226, 500, 62, p.lin(tone(n, -.1), (.5, tone(n, .08)), tone(n, -.32)))
    for i in range(5):
        x = 50 + i * 100
        cloud(p, x, 262, .95, p.lin("#aab4ec", (.6, "#5f6ab8"), "#323b82")) if i % 2 else p.path(moon(x, 257, 17), p.lin("#fff0c4", (.5, tone(g, .1)), "#80592a", x=.4))
        if i < 5: p.path(star(x + 50, 257, 8), p.lin("#fff0c4", "#a67a38"))
    # 回り縁・横木
    band(196, ((5, .5, .2), (8, .3, -.1), (4, -.5, -.3), (9, .25, -.35), (4, -.3, -.6)), w); band(284, ((4, .5, .1), (7, .2, -.35), (3, -.4, -.6)), w)
    p.rect(0, 213, 500, 3, p.lin(tone(g, .6), tone(g, -.3)))
    for x in range(10, 500, 20): p.rect(x, 205, 11, 7, p.lin(tone(w, .42), tone(w, -.3)), 1.5)
    # 腰板
    p.rect(0, 612, 500, 230, p.lin(tone(w, .06), (.5, tone(w, -.12)), tone(w, -.42))); band(592, ((5, .6, .3), (9, .3, -.12), (4, -.45, -.3), (6, .2, -.3)), w); p.rect(0, 599, 500, 3, p.lin(tone(g, .5), tone(g, -.35))); p.rect(0, 616, 500, 16, p.lin((0, "#05020c", .5), (1, "#05020c", 0)))
    for i in range(4):
        x, y, a, h = i * 125 + 13, 640, 99, 176
        p.rect(x, y, a, h, p.lin(tone(w, -.7), (.6, tone(w, -.5)), tone(w, -.05)), 2); p.rect(x + 4, y + 4, a - 8, h - 8, p.lin(tone(w, -.38), (.5, tone(w, -.1)), tone(w, .32)), 2); p.rect(x + 13, y + 13, a - 26, h - 26, p.lin(tone(w, .3), (.4, tone(w, .06)), tone(w, -.36), x=.4), 2)
        cx, cy = x + a / 2, y + h / 2
        if i % 2: p.path(moon(cx, cy, 20), p.lin(tone(w, .5), tone(w, -.45), x=.5)); p.path(star(cx + 9, cy - 5, 8), p.lin(tone(g, .5), tone(g, -.3)))
        else: cloud(p, cx, cy, 1.25, p.lin(tone(w, .46), tone(w, -.4)))
    band(826, ((5, .45, .1), (22, .1, -.35), (9, -.3, -.62)), w)
    # 柱の影
    p.rect(0, 0, 90, 862, p.lin((0, "#05030f", .55), (1, "#05030f", 0), x=1, y=0)); p.rect(440, 0, 60, 862, p.lin((0, "#05030f", 0), (1, "#05030f", .4), x=1, y=0)); return p

def art(kind):
    p = P(160, 212, "a" + str(kind)); g = GOLD; p.open("translate(0 22)"); p.path("M58 0L79 -19L81 -19L102 0L98.500 0L80 -16.500L61.500 0Z", p.lin("#f6dc9a", "#8a6224")); p.ell(80, -18, 3.6, 3.6, p.ball(g, .7))
    p.rect(5, 6, 155, 184, p.lin((0, "#05030f", .55), (1, "#05030f", .25)), 5)
    p.rect(0, 0, 160, 186, p.lin(tone(g, .7), (.3, g), (.6, tone(g, .2)), tone(g, -.5), x=.7), 5); p.rect(5, 5, 150, 176, p.lin(tone(g, -.45), tone(g, .3), x=.6), 3); p.rect(8.5, 8.5, 143, 169, p.lin(tone(g, .5), tone(g, -.35), x=.7), 3); p.rect(12, 12, 136, 162, p.lin(tone(g, -.65), tone(g, -.2)), 2)
    for x, y in ((8, 8), (152, 8), (8, 178), (152, 178)): p.path(star(x, y, 8), p.lin("#fff6da", tone(g, -.1)))
    p.d.append('<clipPath id="cv"><rect x="14" y="14" width="132" height="158" rx="1"/></clipPath>'); p.o.append('<g clip-path="url(#cv)">'); r = random.Random(kind + 2)
    p.rect(14, 14, 132, 158, p.lin("#141a52", (.5, "#33408f"), "#8a78bc")); p.ell(110, 60, 70, 50, p.glow("#b79ae8", .5)); p.ell(40, 110, 60, 46, p.glow("#6fb4e0", .4))
    for _ in range(34): p.ell(r.uniform(16, 144), r.uniform(16, 130), *(2 * [r.uniform(.5, 1.2)]), "#ffffff", f'opacity="{r.uniform(.4,.95):.2f}"')
    if kind == 0:   # おひつじ座：星の並びと、そのうしろにうかぶ羊
        p.o.append('<g opacity=".42">'); sheep(p, 84, 104, 1.75); p.o.append("</g>")
        S = ((34, 82, 6), (62, 58, 8.5), (98, 66, 7), (120, 96, 5.5), (112, 128, 4.5))
        for (a, b, _), (c, d, _) in zip(S, S[1:]): l = math.hypot(c - a, d - b); nx, ny = -(d - b) / l * .7, (c - a) / l * .7; p.path(f"M{a} {b}L{(a+c)/2+nx} {(b+d)/2+ny}L{c} {d}L{(a+c)/2-nx} {(b+d)/2-ny}Z", p.lin("#ffffff", "#cfe0ff"), 'opacity=".75"')
        for a, b, q in S: p.ell(a, b, q * 2.4, q * 2.4, p.glow("#fff0c0", .7)); p.path(star(a, b, q, 1.15), p.lin("#ffffff", "#ffdf9a"))
        cloud(p, 40, 166, 2, p.lin((0, "#e9defa", .9), (1, "#8d7cc4", .7))); cloud(p, 112, 170, 2.2, p.lin((0, "#f4e6f6", .95), (1, "#9a84c6", .8)))
    else:           # 月夜の丘のひつじ
        p.ell(112, 46, 46, 46, p.glow("#fff0c0", .85)); p.path(moon(108, 48, 19), p.lin("#fffdf0", (.5, "#ffe7a4"), "#e0a85a", x=.4))
        for x, y, q in ((34, 40, 6), (62, 62, 4), (44, 88, 5), (84, 30, 4)): p.path(star(x, y, q), p.lin("#ffffff", "#ffe2a0"))
        p.path("M14 172V128Q44 104 84 112Q122 118 146 104V172Z", p.lin("#6a9a86", (.5, "#3f6f70"), "#26425c")); p.path("M14 172V146Q60 122 100 134Q126 142 146 134V172Z", p.lin("#83b57c", (.45, "#4c8464"), "#234a4c"))
        for x, y in ((28, 150), (122, 150), (108, 160), (40, 164)): p.path(star(x, y, 3.4), p.lin("#fffbe0", "#f0c8d8"))
        p.ell(76, 151, 34, 5, p.glow("#0c1c28", .7)); sheep(p, 76, 124, 1.15); sheep(p, 122, 132, .5, True)
    p.rect(14, 14, 132, 158, p.lin((0, "#ffffff", .2), (.35, "#ffffff", 0), (1, "#05030f", .25), x=.7)); p.o.append("</g>"); p.close(); return p
def mat():
    p = P(300, 74, "mt"); p.ell(150, 46, 148, 26, p.rad((.7, "#05030f", .6), (1, "#05030f", 0), cx=.5, cy=.5, r=.5)); w = p.rad("#ffffff", (.5, "#efe4d2"), "#a99bb0", cx=.45, cy=.2, r=.8)
    for k in range(44): a = k / 44 * 2 * math.pi; p.ell(150 + math.cos(a) * 134, 41 + math.sin(a) * 21, 11, 5.6, w)
    p.ell(150, 40, 134, 22, p.rad("#fffaf0", (.7, "#efe2cc"), "#cbb9b4", cx=.5, cy=.35, r=.62)); p.ell(150, 40, 112, 16.5, p.lin("#26357c", (.6, "#3a4a9a"), "#5a68b8")); p.ell(150, 39, 108, 15.4, p.rad("#5866b8", "#27347a", cx=.5, cy=.3, r=.7))
    for x in (62, 86, 214, 238): p.path(star(x, 40, 9 if x in (86, 214) else 6, .55), p.lin("#fff4cc", "#d2a24e"))
    p.open("translate(150 35) scale(1 .72)"); sheep(p, 0, 0, 1); p.close(); return p
def fade():   # 館とのつなぎめ用：左の 200 は透明、436 までに現れる
    p = wall(); s = p.svg(); i = s.index("</defs>"); return s[:i] + '<linearGradient id="fdg" x1="200" x2="436" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="fdm"><rect width="500" height="862" fill="url(#fdg)"/></mask></defs><g mask="url(#fdm)">' + s[i+7:-6] + "</g></svg>"
if __name__ == "__main__":
    open(R + "sheep_wall_fade.svg", "w", encoding="utf8").write(fade())
    for n, q in (("sheep_wall", wall()), ("sheep_art_a", art(0)), ("sheep_art_b", art(1)), ("sheep_mat", mat())): open(R + n + ".svg", "w", encoding="utf8").write(q.svg()); print(n, os.path.getsize(R + n + ".svg") // 1024, "KB")
