"""羊の間（トルサの部屋の中）を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_sheeproom.py → rasterize.js sheeproom）
ベッドは、板で囲ってカーテンをつけ、下を引き出しにした昔の箱型ベッドにならった。枠線なし（paint.py）
sheeproom＝壁・床（1600×1000）／sheeproom_curtain＝窓のカーテン／sheeproom_bed＝ベッドとナイトテーブル／sheeproom_yarn＝毛糸のかご"""
import os, math, random
from paint import *
from make_furniture import star, moon, star5
from make_corridor import puff, sheep, cloud
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/parts/")
WOOD, DARK, NAVY, GOLD, CREAM = "#8d6446", "#5d3f32", "#27357c", "#d6b062", "#f3ead6"; EO = 'fill-rule="evenodd"'
gold = lambda p, x=.4, y=1: p.lin("#fff0c0", (.35, "#e3bb68"), (.7, "#b98a40"), "#7c5626", x=x, y=y)
def bands(p, x, y, w, L, c, r=0):
    for h, a, b in L: p.rect(x, y, w, h, p.lin(tone(c, a), tone(c, b)), r); y += h
def tuft(p, x, y, s=1):   # カーテンをたばねる金のひもと房
    p.open(f"translate({x} {y}) scale({s})"); p.path("M-20 -6Q0 4 20 -6Q24 2 18 8Q0 16 -18 8Q-24 2 -20 -6Z", gold(p)); p.ell(0, 9, 7, 7, p.ball(GOLD)); p.path("M-6 14H6L10 24H-10Z", gold(p)); p.path("M-10 24H10L13 60Q0 66 -13 60Z", p.lin("#7c5626", (.2, "#e8c578"), (.36, "#a87c38"), (.52, "#f3d490"), (.68, "#a87c38"), (.84, "#e0b866"), "#7c5626", x=1, y=0)); p.rect(-11, 25, 22, 4, p.lin("#fff0c0", "#a87c38")); p.close()
def drape(p, L, Rr, c, n, warm="#8fa0ff"):   # ひだのある布：左右のふちを n 本に分ける
    m = len(L)
    for i in range(n):
        f = lambda t: [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(L, Rr)]; A, B = f(i / n), f((i + 1.06) / n); cur = lambda q: "".join(f"C{q[j][0]:.1f} {(q[j][1]+q[j+1][1])/2:.1f} {q[j+1][0]:.1f} {(q[j][1]+q[j+1][1])/2:.1f} {q[j+1][0]:.1f} {q[j+1][1]:.1f}" for j in range(m - 1)); k = (.34, .2, .42, .26)[i % 4]
        p.path(f"M{A[0][0]:.1f} {A[0][1]:.1f}" + cur(A) + f"Q{(A[-1][0]+B[-1][0])/2:.1f} {max(A[-1][1],B[-1][1])+9:.1f} {B[-1][0]:.1f} {B[-1][1]:.1f}" + cur(B[::-1]) + "Z", p.lin(tone(c, -.62), (.24, tone(c, -.2)), (.48, mix(c, warm, k)), (.7, tone(c, -.08)), tone(c, -.62), x=1, y=0))
def trim(p, q, w=8):   # 布のふちの金の飾り（ふちと同じ曲線にそわせる。w が負なら右へ）
    cur = lambda q: "".join(f"C{q[j][0]:.1f} {(q[j][1]+q[j+1][1])/2:.1f} {q[j+1][0]:.1f} {(q[j][1]+q[j+1][1])/2:.1f} {q[j+1][0]:.1f} {q[j+1][1]:.1f}" for j in range(len(q) - 1)); b = [(x - w, y) for x, y in q][::-1]
    p.path(f"M{q[0][0]} {q[0][1]}" + cur(q) + f"L{b[0][0]} {b[0][1]}" + cur(b) + "Z", gold(p, 1, .4))
def panel(p, x, y, w, h, c, r=5):   # くぼんだ板
    p.rect(x, y, w, h, p.lin(tone(c, -.5), (.5, tone(c, -.2)), tone(c, .28), x=.4), r); p.rect(x + 5, y + 5, w - 10, h - 10, p.lin(tone(c, -.12), (.5, tone(c, .08)), tone(c, -.24), x=.5), r)
    p.rect(x + 11, y + 11, w - 22, h - 22, p.lin(tone(c, .3), (.2, tone(c, .1)), tone(c, -.2), x=.5), r)
def knob(p, x, y): p.ell(x, y + 3, 7, 6, p.rad((0, "#1a0e0a", .6), (1, "#1a0e0a", 0), cx=.5, cy=.5, r=.5)); p.path(star(x, y, 9), gold(p)); p.ell(x, y, 3.6, 3.6, p.ball(GOLD))

def room():
    p = P(1600, 1000, "sr"); w = WOOD
    # 壁紙：紺の縦の織り柄と、ずらした月・星・小さな雲
    p.rect(0, 0, 1600, 660, p.lin("#10153f", (.4, "#202a6c"), (.8, "#303b86"), "#2a3376"))
    for k in range(27): p.rect(k * 60, 0, 60, 640, p.lin((0, "#8c9ae8", .01), (.5, "#8c9ae8", .11), (1, "#8c9ae8", .01), x=1, y=0))
    for i in range(10):
        for k in range(15):
            x, y = k * 120 + (60 if i % 2 else 0) - 30, 72 + i * 58; f = p.lin((0, "#cdd6ff", .5), (1, "#7d8ad8", .2), x=.4); z = (i // 2 + k) % 3 if i % 2 else 3
            if z == 0: p.path(moon(x, y, 12), f); p.path(star(x + 6, y - 3, 4.6), f)
            elif z == 1: p.path(star(x, y, 13, 1.25), f)
            elif z == 2: [p.ell(x + a, y + b, c, c * .8, p.rad((0, "#cdd6ff", .32), (1, "#8c9ae8", .1))) for a, b, c in ((-9, 2, 7), (0, -3, 9), (9, 2, 7))]
            else: p.path(star(x, y, 6), f); p.ell(x + 60, y, 1.8, 1.8, f)
    for x, y, a, b, c, o in ((510, 640, 300, 260, "#ffd49a", .42), (850, 600, 300, 240, "#ffd49a", .3), (1310, 500, 380, 330, "#ffcf98", .2), (230, 420, 340, 300, "#8fa8ff", .16)): p.ell(x, y, a, b, p.glow(c, o))
    p.rect(0, 40, 1600, 130, p.lin((0, "#060820", .65), (1, "#060820", 0)))
    # 天井の回り縁：雲の飾り彫り
    bands(p, 0, 0, 1600, ((9, .22, -.1), (22, -.3, .0), (6, .36, -.2), (12, -.2, -.5)), w)
    for k in range(20): cloud(p, 40 + k * 80, 21, .84, p.lin(tone(w, .5), tone(w, -.05))); p.path(star(80 + k * 80, 20, 7), gold(p))
    p.rect(0, 49, 1600, 26, p.lin((0, "#05061a", .6), (1, "#05061a", 0)))
    # 腰板
    p.rect(0, 636, 1600, 224, p.lin(tone(DARK, .1), tone(DARK, -.2))); bands(p, 0, 618, 1600, ((5, .5, .2), (11, .12, -.2), (4, -.45, -.3), (5, .2, -.2)), w); p.rect(0, 643, 1600, 18, p.lin((0, "#140a0c", .6), (1, "#140a0c", 0)))
    for k in range(16):
        x = 8 + k * 100; panel(p, x, 660, 84, 158, DARK); cx, cy = x + 42, 739; f = p.lin(tone(DARK, .55), tone(DARK, .0), x=.4); p.path((moon if k % 2 else lambda a, b, r: star(a, b, r, 1.5))(cx, cy, 17), f); [p.ell(cx, cy + a, 2.4, 2.4, f) for a in (-40, 40)]
    for x, y, a, o in ((510, 740, 230, .34), (860, 740, 260, .26)): p.ell(x, y, a, 150, p.glow("#ffc98c", o))
    bands(p, 0, 826, 1600, ((5, .42, .05), (22, .0, -.3), (7, -.4, -.6)), w)
    # 窓のある奥まり
    A = lambda g: f"M{486+g} 860V{300+g}Q{486+g} {120+g} 760 {96+g}Q{1034-g} {120+g} {1034-g} {300+g}V860Z"
    p.path(A(0), p.lin("#090c2b", (.5, "#161e55"), "#1b2256")); p.path(A(12), p.rad("#5563b4", (.45, "#2b3680"), "#0f1440", cx=.5, cy=.5, r=.62)); r = random.Random(8)
    for _ in range(46): x, y = r.uniform(520, 1000), r.uniform(150, 420); p.ell(x, y, *(2 * [r.uniform(.8, 2)]), "#fff4d6", f'opacity="{r.uniform(.25,.75):.2f}"')
    for x, y, q in ((560, 250, 9), (962, 236, 10), (640, 170, 7), (880, 166, 7)): p.ell(x, y, q * 3, q * 3, p.glow("#ffe9b0", .4)); p.path(star(x, y, q), p.lin("#ffffff", "#f0cd86"))
    p.rect(500, 836, 520, 24, p.lin("#221a3a", "#120e26"))
    # 床板：奥から手前へ広がる
    y = 860
    for i, h in enumerate((17, 21, 26, 34, 42)):
        n = (13, 11, 10, 8, 7)[i]; b = 1600 / n
        for k in range(-1, n + 1): s = random.Random(i * 40 + k); c = tone("#6e4a36", s.uniform(-.24, .1)); x = (k + (.5 if i % 2 else .1)) * b; p.rect(x + .6, y, b - 1.2, h - 1, p.lin(tone(c, .2), (.12, tone(c, .04)), tone(c, -.26), x=.06), 1); [p.rect(x + b * s.uniform(.05, .3), y + h * q, b * s.uniform(.3, .6), 1.5, p.lin((0, "#2a1812", 0), (.5, "#2a1812", .32), (1, "#2a1812", 0), x=1, y=0), .7) for q in (.35, .7)]
        y += h
    p.rect(0, 860, 1600, 30, p.lin((0, "#100814", .7), (1, "#100814", 0))); p.ell(790, 930, 700, 90, p.glow("#ffc98c", .24))
    for x, a in ((230, 230), (505, 66), (760, 210), (1315, 260), (1040, 80)): p.shadow(x, 868, a, 13)
    # じゅうたん：月の暦
    p.shadow(800, 940, 566, 62); E = lambda k: p.ell
    for a, b, f in ((546, 60, gold(p, 1, .3)), (538, 57.5, p.lin("#1b2562", (.5, "#2c3a8c"), "#151c50", x=1, y=.3)), (498, 51, gold(p, 1, .3)), (493, 49.6, p.lin("#dcd6f0", (.4, "#b9b4e2"), "#8078b8", x=1, y=.5)), (430, 41.5, gold(p, 1, .3)), (425, 40, p.rad("#4b5cc0", (.6, "#2a388c"), "#182058", cx=.5, cy=.4, r=.6))): p.ell(800, 932, a, b, f)
    for i in range(40):
        t = i / 40 * math.tau; x, y = 800 + math.cos(t) * 518, 932 + math.sin(t) * 54; p.open(f"translate({x:.1f} {y:.1f}) scale(1 .5)"); p.path(star(0, 0, 10) if i % 2 else moon(0, 0, 7), gold(p)); p.close()
    for i in range(20): t = (i + .5) / 20 * math.tau; x, y = 800 + math.cos(t) * 461, 932 + math.sin(t) * 45.4; cloud(p, x, y, .74, p.lin("#ffffff", "#8c86c0"))
    for i in range(12):   # 満ち欠け
        t = i / 12 * math.tau; x, y = 800 + math.cos(t) * 330, 932 + math.sin(t) * 29; p.open(f"translate({x:.1f} {y:.1f}) scale(1 .42)"); p.ell(0, 0, 19, 19, p.lin("#16205c", "#38489c")); q = math.cos(t); p.path(f"M0 -17A17 17 0 0 1 0 17A{abs(q)*17:.1f} 17 0 0 {1 if q>0 else 0} 0 -17Z", p.lin("#fff6d8", "#d8a858")); p.close()
    p.open("translate(800 932) scale(1 .4)"); p.ell(0, 0, 150, 66, p.glow("#ffe9b0", .5)); p.path(moon(0, 0, 50), gold(p)); p.path(star(26, -8, 24), p.lin("#ffffff", "#f0cd86")); [p.path(star(x, y, q), p.lin("#ffffff", "#e0b870")) for x, y, q in ((-120, 10, 16), (130, 16, 18), (-190, -22, 10), (200, -20, 12), (-84, -34, 9), (92, -40, 9))]; p.close()
    return p

def curtain():
    p = P(140, 720, "sc"); c = "#33429c"
    drape(p, [(4, 16), (4, 220), (8, 408), (6, 440), (2, 716)], [(132, 16), (104, 230), (46, 408), (44, 440), (124, 712)], c, 7)
    trim(p, [(134, 18), (106, 230), (48, 408), (46, 440), (126, 712)], 9)
    for i, (x, y, q) in enumerate(((30, 110, 6), (66, 170, 7), (24, 240, 5), (52, 290, 5), (30, 560, 6), (64, 640, 7), (24, 670, 5), (92, 90, 6))): p.path(star(x, y, q) if i % 3 else moon(x, y, q), p.lin((0, "#fff0c0", .85), (1, "#c99a50", .6)))
    p.rect(0, 14, 134, 26, p.lin((0, "#060820", .6), (1, "#060820", 0))); p.path("M0 706Q60 724 124 706V716Q60 730 0 718Z", gold(p, 1, .3))
    p.rect(0, 2, 140, 11, p.lin("#fff0c0", (.35, "#e0b866"), "#7c5626"), 5.5); [p.path(f"M{12+i*17-6} 8a6 8 0 1 0 12 0a6 8 0 1 0 -12 0ZM{12+i*17-3.4} 8a3.400 5.400 0 1 1 6.800 0a3.400 5.400 0 1 1 -6.800 0Z", gold(p), EO) for i in range(8)]; p.ell(11, 11, 10.5, 10.5, p.ball("#7fa4ff")); tuft(p, 27, 424, 1.15); return p

def bed():   # 絵の (x,y) ＝ 部屋の (x, y+105)
    p = P(575, 840, "sb"); w = WOOD; c = "#33429c"; p.shadow(232, 764, 232, 12)
    # 中の壁：星空の板絵
    p.rect(30, 84, 400, 560, p.lin("#0c1140", (.5, "#1e2868"), "#2c357c")); r = random.Random(2)
    for i in range(6): p.rect(34 + i * 66, 84, 63, 520, p.lin((0, "#05061c", .4), (.1, "#7788e0", .12), (.9, "#7788e0", .02), (1, "#05061c", .5), x=1, y=0))
    for _ in range(60): p.ell(r.uniform(60, 410), r.uniform(120, 420), *(2 * [r.uniform(.7, 1.9)]), "#fff4d6", f'opacity="{r.uniform(.3,.85):.2f}"')
    p.ell(292, 258, 130, 120, p.glow("#ffe2a4", .3)); L = [(202, 214), (246, 178), (300, 190), (346, 232), (330, 288), (268, 300)]
    for (a, b), (d, e) in zip(L, L[1:]): n = math.hypot(d - a, e - b); u, v = (b - e) / n * .9, (d - a) / n * .9; p.path(f"M{a+u:.1f} {b+v:.1f}L{d+u:.1f} {e+v:.1f}L{d-u:.1f} {e-v:.1f}L{a-u:.1f} {b-v:.1f}Z", p.lin((0, "#dfe6ff", .7), (1, "#dfe6ff", .35)))
    for x, y in L: p.ell(x, y, 20, 20, p.glow("#ffe9b0", .6)); p.path(star(x, y, 9), p.lin("#ffffff", "#f4d694"))
    p.rect(30, 96, 400, 90, p.lin((0, "#04051a", .75), (1, "#04051a", 0)))
    # 頭の板
    H = lambda g: f"M{36+g} 640V{300+g}Q{40+g} {222+g} 104 {196+g}Q{168-g} {222+g} {172-g} {300+g}V640Z"
    p.path(H(0), p.lin(tone(w, .42), (.4, tone(w, .02)), tone(w, -.5), x=.9)); p.path(H(9), gold(p, .8)); p.path(H(13), p.lin(tone(w, -.45), (.5, tone(w, -.12)), tone(w, .1), x=.7)); p.ell(104, 284, 41, 41, gold(p)); p.ell(104, 284, 36, 36, p.rad("#5667cc", (.6, "#27357c"), "#121848")); p.ell(104, 284, 34, 34, p.glow("#ffe9b0", .4)); p.path(moon(101, 284, 23), p.lin("#fff8dc", (.5, "#f3cf80"), "#b07c34")); p.path(star(116, 280, 9), "#fff6d6"); p.path(star(104, 220, 8, 1.4), gold(p))
    # まくらと羽ぶとん
    P1 = lambda d, a, b: p.path(d, p.rad("#ffffff", (.5, a), b, cx=.36, cy=.2, r=.95))
    p.path("M36 420H430V600H36Z", p.lin("#efe4cc", "#a99a90")); P1("M48 396Q40 338 82 336Q136 326 188 336Q222 340 212 396Q216 438 178 440H82Q42 438 48 396Z", "#f2e8d4", "#b7a596"); p.path("M70 362Q120 346 190 360Q130 360 92 384Q76 384 70 362Z", p.lin((0, "#ffffff", .8), (1, "#ffffff", 0)))
    p.path("M84 414Q78 374 112 374Q156 366 200 374Q226 378 220 416Q224 450 194 452H112Q80 450 84 414Z", p.rad("#6475d6", (.5, "#34439c"), "#171e56", cx=.36, cy=.2, r=.95)); p.path(star5(152, 413, 16), gold(p)); [p.path(star(x, y, 5), gold(p)) for x, y in ((112, 392), (194, 394), (114, 434), (192, 434))]
    p.path("M36 470Q120 446 206 462V612H36Z", p.lin("#ffffff", (.4, "#efe4cc"), "#a89890"))
    for a, b, d in ((60, 500, 120), (52, 540, 134), (76, 574, 110)): p.path(f"M{a} {b}Q{a+d*.5} {b-14} {a+d} {b+4}Q{a+d*.5} {b-3} {a} {b}Z", p.lin((0, "#8c7c86", .5), (1, "#8c7c86", 0), x=.2))
    p.path("M36 584Q120 596 196 580V606H36Z", p.lin((0, "#6a5866", 0), (1, "#6a5866", .5)))
    for i in range(8): p.path(star(56 + i * 19, 482 - 9 * math.sin(i / 7 * 2.6), 5), p.lin("#8fa0e0", "#5a6ab8"))
    # キルト：菱形のふくらみ
    Q = "M196 470Q204 438 240 438H398Q428 438 432 470V612H196Z"; p.d.append(f'<clipPath id="sbq"><path d="{Q}"/></clipPath>'); p.o.append('<g clip-path="url(#sbq)">'); p.rect(190, 430, 250, 190, "#1c2660"); k = 0
    for j in range(8):
        for i in range(7):
            x, y = 196 + i * 42 + (21 if j % 2 else 0), 440 + j * 25; d = ("#3c4cac", "#5a55b0", "#2f6296", "#3c4cac")[(i * 2 + j) % 4]; p.path(f"M{x} {y-25}Q{x+14} {y-16} {x+21} {y}Q{x+14} {y+16} {x} {y+25}Q{x-14} {y+16} {x-21} {y}Q{x-14} {y-16} {x} {y-25}Z", p.rad(mix(d, "#dfe6ff", .5), (.5, d), tone(d, -.5), cx=.4, cy=.28, r=.75)); k += 1
            if (i + j) % 2 == 0: p.path(star(x, y, 7) if j % 3 else moon(x, y, 5.6), gold(p))
    p.rect(190, 540, 250, 80, p.lin((0, "#0a0d30", 0), (1, "#0a0d30", .6))); p.o.append("</g>")
    p.path("M190 474Q194 430 238 428H420Q436 430 434 450H246Q214 450 206 482Q196 486 190 474Z", p.lin("#ffffff", (.45, "#f2e8d4"), "#b5a69a"))
    # 編みものの毛布：縄編み
    p.path("M330 418H424Q440 420 440 446V590Q410 602 384 590Q356 600 330 590Z", p.lin("#f0cd84", (.5, "#cf9f52"), "#8c6230", x=.3))
    for i in range(5):
        for j in range(12): x, y = 341 + i * 21, 428 + j * 13.6; p.path(f"M{x-8} {y-6}Q{x} {y-6} {x} {y+5}Q{x-8} {y+4} {x-8} {y-6}ZM{x+8} {y-6}Q{x} {y-6} {x} {y+5}Q{x+8} {y+4} {x+8} {y-6}Z", p.lin("#ffe9b4", "#a87838", x=.3))
    for i in range(9): p.path(f"M{333+i*12} 588H{341+i*12}L{342+i*12} 612Q{337+i*12} 616 {332+i*12} 612Z", p.lin("#e8c078", "#9a6e34"))
    # 羊のぬいぐるみ（部屋の 172〜284, 506〜638）
    p.shadow(232, 526, 54, 8); sheep(p, 230, 478, 1.92); p.path("M196 508Q182 498 178 508Q176 520 196 514Q216 520 214 508Q210 498 196 508Z", p.lin("#8fb0ff", (.5, "#3f62c4"), "#1f3680")); p.path("M194 512L186 532L194 530L198 514L204 530L211 531L200 512Z", p.lin("#5f84e0", "#1f3680")); p.ell(196, 511, 5, 5, p.ball(GOLD))
    # 引き出しのついた寝台
    bands(p, 22, 604, 420, ((5, .5, .2), (12, .14, -.2), (5, -.4, -.5)), w, 2); p.rect(26, 626, 412, 116, p.lin(tone(w, -.1), tone(w, -.45)))
    for x, ww in ((34, 128), (168, 128), (302, 128)): panel(p, x, 636, ww, 84, w); cx = x + ww / 2; knob(p, cx - 26, 678); knob(p, cx + 26, 678); p.path(moon(cx, 678, 11), gold(p))
    bands(p, 18, 728, 428, ((5, .4, .1), (16, .05, -.35), (13, -.3, -.6)), w, 2)
    # 両わきのとばり
    drape(p, [(32, 92), (32, 190), (30, 300), (32, 330), (32, 452)], [(136, 92), (118, 190), (60, 300), (58, 330), (98, 450)], c, 6); drape(p, [(328, 92), (344, 190), (402, 300), (404, 330), (366, 450)], [(430, 92), (430, 190), (432, 300), (430, 330), (430, 452)], c, 6)
    trim(p, [(138, 92), (120, 190), (62, 300), (60, 330), (100, 450)]); trim(p, [(326, 92), (342, 190), (400, 300), (402, 330), (364, 450)], -8)
    tuft(p, 44, 314, .86); tuft(p, 418, 314, .86)
    # 柱：ろくろ引き
    for x in (27, 433):
        p.rect(x - 11, 40, 22, 706, p.cyl(w), 3)
        for y, h, e in ((86, 8, 17), (94, 5, 14), (300, 6, 14), (306, 12, 18), (318, 6, 14), (592, 8, 16), (738, 14, 17)): p.rect(x - e, y, 2 * e, h, p.lin(tone(w, .5), (.4, w), tone(w, -.5), x=.5), 3)
        for y in (196, 440): p.ell(x, y, 16, 22, p.cyl(tone(w, .05))); [p.rect(x - 14, y + d, 28, 5, gold(p, .8), 2.5) for d in (-26, 21)]
        p.path(f"M{x-13} 42H{x+13}L{x+9} 24H{x-9}Z", gold(p)); p.ell(x, 10, 26, 26, p.glow("#9cc0ff", .6)); p.ell(x, 10, 15, 15, p.rad("#ffffff", (.3, "#b5d0ff"), (.7, "#5f86e0"), "#22356e", cx=.36, cy=.3, r=.8))
    # 天蓋：雲を彫った木のかざりと、垂れ布
    for i in range(7): x = 36 + i * 57; p.path(f"M{x} 82H{x+57}V104Q{x+28.5} 146 {x} 104Z", p.lin("#1a2360", (.3, "#3b4cb0"), (.55, "#5a6cd0"), (.8, "#2f3e98"), "#171f58", x=1, y=.15)); p.path(f"M{x} 98Q{x+28.5} 140 {x+57} 98V104Q{x+28.5} 146 {x} 104Z", gold(p, 1, .3)); p.path(star(x + 28.5, 100, 7) if i % 2 else moon(x + 28, 100, 7), gold(p)); p.path(star(x, 114, 7, 1.5), gold(p))
    p.rect(36, 82, 398, 12, p.lin((0, "#060820", .6), (1, "#060820", 0))); bands(p, 8, 44, 446, ((5, .5, .2), (10, .1, -.12), (18, -.28, .06), (6, .4, -.2), (5, -.35, -.55)), w, 2)
    for i in range(6): cloud(p, 66 + i * 66, 68, .8, p.lin(tone(w, .55), tone(w, -.05)))
    cr = p.lin(tone(w, .5), (.5, tone(w, .06)), tone(w, -.35)); p.path("M92 46Q150 44 176 26Q200 2 231 -1Q262 2 286 26Q312 44 370 46Z", cr); puff(p, ((176, 32, 13), (196, 22, 15), (266, 22, 15), (286, 32, 13)), cr); p.ell(231, 24, 23, 23, gold(p)); p.ell(231, 24, 19.5, 19.5, p.rad("#5667cc", (.6, "#27357c"), "#121848")); p.path(moon(229, 24, 13), p.lin("#fff8dc", "#d09a48")); p.path(star(238, 21, 5), "#fff6d6")
    # ナイトキャップ（部屋の 438〜494, 228〜352）
    p.open("translate(449 120)"); p.path("M-4 2Q0 10 6 18L10 16Q4 8 0 0Z", gold(p)); p.path("M-8 20Q12 8 28 24Q32 74 14 108Q-2 88 -10 48Z", p.lin("#1c2766", (.4, "#5061c4"), "#18205a", x=1, y=.3)); [p.path(star(x, y, q), gold(p)) for x, y, q in ((8, 50, 6), (16, 74, 5), (0, 62, 4))]; puff(p, ((-10, 27, 7), (0, 23, 7.4), (10, 22, 7.4), (20, 25, 7.4), (28, 30, 6)), p.rad("#ffffff", "#c8bcd0")); puff(p, ((14, 110, 9), (8, 116, 8), (19, 117, 8)), p.rad("#ffffff", "#c8bcd0")); p.close()
    # ナイトテーブル（部屋の 445〜565, 750〜872）
    p.open("translate(445 557)"); p.shadow(60, 206, 60, 8)
    for x in (12, 94): p.path(f"M{x} 186H{x+14}Q{x+16} 196 {x+11} 208H{x+3}Q{x-2} 196 {x} 186Z", p.cyl(w))
    p.rect(9, 98, 102, 94, p.lin(tone(w, .16), tone(w, -.4), x=.6), 3); [(panel(p, 17, y, 86, 38, w), knob(p, 60, y + 19)) for y in (106, 148)]; bands(p, 2, 87, 116, ((4, .52, .2), (6, .1, -.2), (4, -.4, -.5)), w, 2)
    p.shadow(30, 88, 26, 4); [p.path(f"M{a} 88L{b} 76H{b+5}L{a+5} 88Z", gold(p)) for a, b in ((14, 19), (39, 34))]; [p.ell(x, 39, 8, 7, p.ball(GOLD)) for x in (17, 41)]; p.path("M26 40Q29 28 32 40Z", gold(p)); p.ell(29, 60, 22, 22, gold(p)); p.ell(29, 60, 17.5, 17.5, p.rad("#ffffff", (.6, "#f5ecd8"), "#cbb894")); p.path(moon(25, 61, 8), p.lin("#aac0f4", "#7f9ade")); [p.ell(29 + math.sin(i * math.tau / 12) * 14, 60 - math.cos(i * math.tau / 12) * 14, 1.1, 1.1, "#8a6530") for i in range(12)]; p.path("M27.600 61L28.400 47.500H29.600L30.400 61Z", "#27357c"); p.path("M28.500 58.600L38 63.600L37.400 65L28 61.400Z", "#27357c"); p.ell(29, 60, 2.2, 2.2, gold(p))
    p.shadow(84, 88, 24, 4); p.path("M100 64Q116 64 114 75Q111 85 98 84V79Q107 80 108.500 74Q109 69 100 70Z", p.lin("#ffffff", "#b8aab0"), EO); p.path("M65 60H102V78Q101 88 92 88H75Q66 88 65 78Z", p.lin("#ffffff", (.45, "#f1e8da"), "#b3a4a8", x=1, y=.3)); p.ell(83.5, 60, 18.5, 4.6, p.lin("#d9ccc4", "#ffffff")); p.ell(83.5, 61, 15.5, 3.2, p.rad("#ffffff", "#f3e2c4")); sheep(p, 83, 75, .4); p.close()
    # スリッパ（部屋の 300〜450, 884〜940）
    for x, y, a in ((340, 808, -6), (408, 812, 6)):
        p.open(f"translate({x} {y}) rotate({a})"); p.shadow(2, 13, 38, 8); wl = p.rad("#ffffff", (.5, "#f3eadb"), "#b9abc4"); p.ell(8, 4, 28, 12, p.lin("#d8a8a0", "#8c5c68")); puff(p, ((-20, 2, 13), (-10, -3, 14), (2, -3, 13), (-6, 6, 14), (10, 3, 11)), wl); face = p.rad("#8f756a", (.6, "#674f48"), "#45322f"); p.ell(-21, 1, 9, 9.5, face); p.ell(-23, 6, 5.4, 4, p.rad("#c4bdb8", "#8c8480")); [p.path(f"M{q-2.4} 0Q{q} 2.600 {q+2.4} 0Q{q} 4.400 {q-2.4} 0Z", "#1c1418") for q in (-25, -17)]; puff(p, ((-26, -7, 4.4), (-21, -9, 5), (-16, -7, 4.6)), wl); [p.ell(q, 1, 4, 5, gold(p)) for q in (-31, -11)]; p.close()
    return p

def yarn():
    p = P(170, 130, "sy"); p.shadow(85, 123, 80, 7); w = "#a9794c"
    def ball(x, y, r, c, a):
        p.ell(x, y, r, r, p.rad(tone(c, .5), (.5, c), tone(c, -.6))); p.open(f"translate({x} {y}) rotate({a})")
        for q, s in ((0, 1), (68, .92)):
            p.open(f"rotate({q})"); [p.path(f"M{-r*math.cos(t):.1f} {r*math.sin(t):.1f}Q0 {r*math.sin(t)+r*.5:.1f} {r*math.cos(t):.1f} {r*math.sin(t):.1f}Q0 {r*math.sin(t)+r*.5+3.4:.1f} {-r*math.cos(t):.1f} {r*math.sin(t):.1f}Z", p.lin(tone(c, .5), tone(c, -.3), x=1, y=.3)) for t in (-.95, -.7, -.45, -.2)]; p.close()
        p.close()
    for a, b, d, e in ((104, 66, 150, 8), (116, 68, 161, 15)): p.path(f"M{a} {b}L{d-2.5} {e-1}L{d+2.5} {e+1}L{a+6} {b+2}Z", p.lin("#f0d0a0", "#8c6238", x=1)); p.ell(d, e, 5, 5, p.ball(GOLD))
    ball(48, 58, 24, "#3f5fae", 20); ball(130, 62, 21, "#4f8268", -40); ball(90, 52, 27, "#9c4c62", -15); ball(68, 42, 17, "#dcb25e", 50)
    p.path("M13 72Q16 122 46 124H124Q154 122 157 72Z", p.lin(tone(w, -.5), (.3, w), tone(w, -.55), x=1, y=0))
    for j in range(4):
        for i in range(13):
            y = 76 + j * 12; g = (j + (1 if i % 2 else 0)) % 2; e = j * 2.6; x = 12 + e + i * (146 - 2 * e) / 13; ww = (146 - 2 * e) / 13; l = 1 - abs(i - 4) / 10; p.rect(x, y + (0 if g else 2), ww + .6, 11 if g else 8, p.lin(tone(w, .42 * l), (.4, tone(w, l * .3 - .22)), tone(w, -.5)), 4)
    for i in range(20): p.path(f"M{8+i*7.7} 76Q{10+i*7.7} 64 {18+i*7.7} 66Q{16+i*7.7} 78 {8+i*7.7} 76Z", p.lin("#efcb96", (.5, w), tone(w, -.45), x=.4))
    p.path("M34 118Q22 128 4 121L3 124Q20 133 37 121Z", p.lin("#7f9ae0", "#2f4a94")); return p

if __name__ == "__main__":
    for f, q in {"sheeproom": room(), "sheeproom_curtain": curtain(), "sheeproom_bed": bed(), "sheeproom_yarn": yarn()}.items(): open(OUT + f + ".svg", "w", encoding="utf8").write(q.svg()); print(f, os.path.getsize(OUT + f + ".svg") // 1024, "KB")
