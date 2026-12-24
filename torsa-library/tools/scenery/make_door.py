"""館の両はしの扉を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_door.py）
両開きの木の扉。実物の古い図書館や教会の扉にならって、アーチの型枠・框（かまち）と鏡板・ひだ彫り（リネンフォールド）・
帯の蝶番・輪の取っ手でできている。枠線なし、形はグラデーションの面だけ（paint.py）。
座標はもとの扉と同じ：中心が x=0、床が 838（絵の中では 300 を引く）"""
import os
from paint import *
from make_furniture import star, moon, star5
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/")
def arch(i, base=838):
    """外側から i だけ内側に入ったアーチ"""
    w = 150 - i; s = 470 + i * .36; c = 330 + i; t = 320 + i * 1.08
    return f"M{-w} {base}V{s:.1f}Q{-w} {c:.1f} 0 {t:.1f}Q{w} {c:.1f} {w} {s:.1f}V{base}Z"
def ring(p, i, j, fill, extra=""): p.path(arch(i) + arch(j), fill, 'fill-rule="evenodd" ' + extra)
def bolt(p, x, y, r, c): p.ell(x, y + r * .35, r * 1.25, r * 1.1, p.rad((0, "#0b0614", .7), (1, "#0b0614", 0), cx=.5, cy=.5, r=.5)); p.ell(x, y, r, r, p.ball(c, .7, .6))

def door(pre, W, F, M, crest, enamel, light="#ffdf9a", iron=False, red=False):
    """W 扉の木  F 枠の木（石）  M 金具"""
    p = P(344, 550, pre, -172); p.open("translate(0 -300)")
    p.shadow(0, 843, 170, 9)
    # ── アーチの型枠：丸い段と溝を重ねる
    p.path(arch(0), p.lin(tone(F, -.5), (.2, tone(F, .1)), (.5, tone(F, .3)), (.8, tone(F, -.12)), tone(F, -.6), x=1, y=.25))
    ring(p, 3, 9, p.lin(tone(F, .5), (.35, tone(F, .22)), (.7, F), tone(F, -.45), x=.7, y=1))
    ring(p, 9, 11.5, p.lin(tone(F, -.66), tone(F, -.5)))
    ring(p, 11.5, 16, p.lin(tone(M, .55), (.3, M), (.55, tone(M, .3)), tone(M, -.5), x=.5, y=1))
    ring(p, 16, 22, p.lin(tone(F, -.75), (.5, tone(F, -.45)), tone(F, -.7), x=1, y=.6))
    # 柱頭（アーチの立ち上がり）と台座
    for s in (-1, 1):
        x = -152 if s < 0 else 122
        for y, h, d in ((466, 5, 3), (471, 9, 0), (480, 4, 2)): p.rect(x - d / 2 + (1 if s < 0 else -1), y, 30 + d - 2, h, p.lin(tone(F, .5), (.5, F), tone(F, -.55), x=.3), 2)
        for y, h, d in ((784, 6, 2), (790, 40, 4), (830, 9, 8)): p.rect(x - d / 2 + (1 if s < 0 else -1), y, 28 + d, h, p.lin(tone(F, .36), (.4, F), tone(F, -.5), x=.5), 2)
        p.path(star(x + 15, 810, 9), p.lin(tone(M, .6), tone(M, -.35)))
    # ── 扉板
    p.d.append(f'<clipPath id="{pre}c"><path d="{arch(22, 830)}"/></clipPath>'); p.o.append(f'<g clip-path="url(#{pre}c)">')
    for s in (-1, 1): p.rect(-128 if s < 0 else 0, 336, 128, 496, p.lin(tone(W, .2), (.4, W), tone(W, -.5), x=.25 * s if s > 0 else .1))
    for i, x in enumerate(range(-122, 124, 9)):   # 木目
        q = (i * 37) % 11 - 5; p.path(f"M{x} 336Q{x+q} 560 {x+q*.4:.1f} 832H{x+q*.4+2:.1f}Q{x+q+3.4} 560 {x+1} 336Z", p.lin((0, tone(W, -.6), .1), (.5, tone(W, -.6 if i % 2 else .5), .3), (1, tone(W, -.6), .08)))
    p.o.append("</g>")
    def panel(n, s, x0, x1, y0, y1, arched):
        """鏡板：溝 → ななめの面 → まん中の面。arched は上の形をアーチにそわせる"""
        for k, f in ((0, p.lin(tone(W, -.78), (.6, tone(W, -.6)), tone(W, -.2))), (3, p.lin(tone(W, -.45), (.5, tone(W, -.12)), tone(W, .34))), (8, p.lin(tone(W, .26), (.45, tone(W, .02)), tone(W, -.36), x=.4))):
            a, b, c, d = x0 + k, x1 - k, y0 + k, y1 - k
            if arched:
                w = b; i = 150 - w; t = 330 + i; sh = 470 + i * .36
                # アーチ（2次曲線）を x=a のところで切る：0→w の曲線を細かい点で
                pts = [((1 - u) ** 2 * 0 + 2 * (1 - u) * u * w + u * u * w, (1 - u) ** 2 * (320 + i * 1.08) + 2 * (1 - u) * u * t + u * u * sh) for u in [j / 24 for j in range(25)]]
                pts = [q for q in pts if q[0] >= a]; D = f"M{s*a} {d}V{pts[0][1]:.1f}" + "".join(f"L{s*q[0]:.1f} {q[1]:.1f}" for q in pts) + f"V{d}Z"
            else: D = f"M{s*a} {c}H{s*b}V{d}H{s*a}Z"
            p.path(D, f)
    for s in (-1, 1):
        panel(0, s, 14, 116, 0, 545, True); panel(1, s, 14, 116, 574, 650, False); panel(2, s, 14, 116, 700, 800, False)
        # 上の板：細長い格子窓。向こうの明かりがほんのり透ける
        if not iron:
            for k, (x, t) in enumerate(((36, 470), (62, 462), (88, 476))):
                a, b = s * (x - 9), s * (x + 9); D = lambda g: f"M{s*(x-9+g)} {530-g}V{t+12}Q{s*(x-9+g)} {t} {s*x} {t-12+g}Q{s*(x+9-g)} {t} {s*(x+9-g)} {t+12}V{530-g}Z"
                p.path(D(-3), p.lin(tone(W, -.7), tone(W, .3))); p.path(D(0), p.lin((0, enamel), (.55, mix(enamel, light, .35)), (1, mix(enamel, light, .8))))
                for y in (490, 511): p.path(f"M{s*x} {y-9}L{s*(x+7)} {y}L{s*x} {y+9}L{s*(x-7)} {y}Z", p.lin((0, light, .75), (1, light, .15), x=.6))
            # まん中の板：小さな枝葉の浮き彫り
            p.open(f"translate({s*65} 612)"); L = lambda up: p.lin(tone(W, .5 if up else .36), tone(W, -.45), x=.4)
            p.path("M-36 5Q-16 -9 0 0Q16 9 36 -5Q17 14 0 5Q-17 -4 -36 5Z", L(1))
            for x, y, r in ((-26, -4, -50), (-13, -8, -20), (-20, 7, 200), (13, 8, 160), (26, 4, 130), (20, -7, 20)): p.o.append(f'<path transform="translate({x} {y}) rotate({r})" d="M0 5Q-7 -3 0 -13Q7 -3 0 5Z" fill="{L(r<90 and r>-60)}"/>')
            p.path(star(0, 0, 11), p.lin(tone(M, .65), (.5, M), tone(M, -.4))); p.close()
        # 下の板：ひだ彫り。布を折りたたんだような縦のひだ
        for k in range(5):
            x = 25 + k * 16.4; m = k % 2; y0, y1 = (712, 788) if m else (717, 783); a, b = (s * x, s * (x + 16.4)) if s > 0 else (s * (x + 16.4), s * x); c = (a + b) / 2
            p.path(f"M{a:.1f} {y0+5}Q{c:.1f} {y0-5} {b:.1f} {y0+5}V{y1-5}Q{c:.1f} {y1+5} {a:.1f} {y1-5}Z", p.lin(tone(W, -.45), (.22, tone(W, .08)), (.45, tone(W, .42)), (.7, tone(W, -.05)), tone(W, -.55), x=1, y=0))
            p.path(f"M{a+2:.1f} {y1-5}Q{c:.1f} {y1+4} {b-2:.1f} {y1-5}Q{c:.1f} {y1-1} {a+2:.1f} {y1-5}Z", p.lin(tone(W, -.75), tone(W, -.5)))
    # ── 帯の蝶番（外がわから伸びて、先が百合の形にひらく）
    for s in (-1, 1):
        for y in (559, 675, 815):
            g = p.lin(tone(M, .55), (.35, M), (.6, tone(M, -.18)), tone(M, -.55)); e = 66 if y == 675 else 32
            p.path(f"M{s*127} {y-1}L{s*(e+18)} {y+2}L{s*(e+18)} {y+10}L{s*127} {y+13}Z", p.lin((0, "#07030e", .55), (1, "#07030e", 0)))
            p.path(f"M{s*128} {y-8}L{s*(e+26)} {y-3.5}Q{s*(e+27)} {y-14} {s*(e+16)} {y-13}Q{s*(e+22)} {y-9} {s*(e+20)} {y-5}Q{s*(e+11)} {y-9} {s*e} {y}Q{s*(e+11)} {y+9} {s*(e+20)} {y+5}Q{s*(e+22)} {y+9} {s*(e+16)} {y+13}Q{s*(e+27)} {y+14} {s*(e+26)} {y+3.5}L{s*128} {y+8}Z", g)
            for x in (118, 104) if y == 675 else (118, 97, 74): bolt(p, s * x, y, 2.7, M)
            p.rect(124.5 if s > 0 else -130.5, y - 14, 6, 28, p.lin(tone(M, -.2), (.4, tone(M, .5)), tone(M, -.5), x=1, y=0), 3)
    # ── 合わせ目の細い柱
    p.rect(-9, 344, 18, 486, p.lin((0, "#05020c", 0), (.5, "#05020c", .55), (1, "#05020c", 0), x=1, y=0)); p.rect(-4, 344, 8, 486, p.cyl(W))
    for y in range(500, 830, 22): p.ell(0, y, 2.2, 2.2, p.ball(M))
    # ── 紋章のメダル
    if crest:
        p.ell(0, 418, 42, 42, p.rad((.6, "#05020c", .6), (1, "#05020c", 0), cx=.5, cy=.54, r=.5)); p.ell(0, 414, 33, 33, p.lin(tone(M, .65), (.35, M), (.55, tone(M, .3)), tone(M, -.55), x=.5)); p.ell(0, 414, 28, 28, p.lin(tone(M, -.6), tone(M, .3), x=.4))
        p.ell(0, 414, 26, 26, p.rad(tone(enamel, .3), (.5, enamel), tone(enamel, -.6), cx=.4, cy=.3, r=.8))
        if crest == "moon": p.path(moon(-2, 415, 17), p.lin("#fff3cf", (.45, tone(M, .3)), tone(M, -.25), x=.5)); p.path(star(10, 407, 7), p.lin("#ffffff", tone(M, .3)))
        if crest == "sun":
            for k in range(12): p.o.append(f'<path transform="rotate({k*30} 0 414)" d="M-3.4 401Q0 {390 if k%2==0 else 395} 3.4 401Z" fill="{p.lin("#fff0c4", M)}"/>')
            p.ell(0, 414, 12, 12, p.rad("#fff6da", (.5, tone(M, .25)), tone(M, -.35)))
        if crest == "star": p.path(star(0, 414, 23), p.lin("#ffffff", (.5, tone(M, .35)), tone(M, -.3), x=.4)); p.o.append(f'<path transform="rotate(45 0 414)" d="{star(0,414,13)}" fill="{p.lin("#ffffff", M)}"/>')
        if crest == "leaf":
            for r in (-48, 0, 48): p.o.append(f'<path transform="rotate({r} 0 430)" d="M0 432Q-10 414 0 {393 if r==0 else 402}Q10 414 0 432Z" fill="{p.lin("#f6ffdc", (.5, "#a9c86a"), "#4c7038", x=.5)}"/>')
            p.path("M-1.4 428H1.4L2 437H-2Z", p.lin("#f3d68e", "#8a6224"))
        if crest == "iron": p.path("M0 396Q10 402 16 401Q16 424 0 434Q-16 424 -16 401Q-10 402 0 396Z", p.lin(tone(M, .5), tone(M, -.5), x=.5)); p.ell(0, 411, 4, 4, p.lin("#07040c", "#1a1424")); p.path("M-2 412H2L4 424H-4Z", p.lin("#07040c", "#1a1424"))
    # ── 輪の取っ手と鍵穴
    if not red:
        for s in (-1, 1):
            x = s * 24; p.path(star5(x, 668, 13), p.lin(tone(M, .4), tone(M, -.5))); p.ell(x, 668, 8, 8, p.ball(M))
            for dy, f in ((3, p.lin((0, "#05020c", .5), (1, "#05020c", .3))), (0, p.lin(tone(M, -.2), (.3, tone(M, .6)), (.6, M), tone(M, -.55), x=.5))): p.path(f"M{x-14} {684+dy}a14 15 0 1 0 28 0a14 15 0 1 0 -28 0ZM{x-9} {683+dy}a9 10 0 1 0 18 0a9 10 0 1 0 -18 0Z", f, 'fill-rule="evenodd"')
            p.ell(x, 669, 4.5, 4.5, p.ball(M, .8))
        p.path("M44 668Q51 660 58 668L60 690Q51 700 42 690Z", p.lin(tone(M, .5), M, tone(M, -.5), x=.4)); p.ell(51, 676, 3, 3, "#0d0612"); p.path("M50 677H52L53.6 688H48.4Z", "#0d0612")
    # ── アーチの内がわの影・下からもれる光・敷居
    for k in range(9):
        q = k * 5; p.path(arch(22, 830) + f"M{-126+q*.3:.1f} 830V{486+q}Q{-126+q*.3:.1f} {354+q} 0 {346+q}Q{126-q*.3:.1f} {354+q} {126-q*.3:.1f} {486+q}V830Z", p.lin((0, "#05020c", .13), (.45, "#05020c", .07), (1, "#05020c", .02)), 'fill-rule="evenodd"')
    if red: chains(p, M)
    p.rect(-126, 770, 252, 60, p.lin((0, light, 0), (1, light, .34 if not iron else (.62 if red else .06)))); p.rect(-122, 827, 244, 3.5, p.lin((0, light, .1), (.5, light, 1 if not iron or red else .2), (1, light, .1), x=1, y=0))
    p.rect(-158, 830, 316, 11, p.lin(tone(F, .45), (.4, F), tone(F, -.55)), 2)
    if red: p.ell(0, 838, 168, 60, p.rad((0, "#ff5a7a", .62), (.45, "#e03a5e", .24), (1, "#e03a5e", 0), cx=.5, cy=.5, r=.5))
    p.close(); return p

def chains(p, M):
    """鎖・南京錠・封の札"""
    import math
    def chain(x0, y0, x1, y1):
        n = round(math.hypot(x1 - x0, y1 - y0) / 16); a = math.degrees(math.atan2(y1 - y0, x1 - x0))
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            t = f'transform="translate({x:.1f} {y:.1f}) rotate({a:.0f})"'
            if i % 2: p.rect(-11, -2.4, 22, 4.8, p.lin(tone(M, .6), (.5, M), tone(M, -.6)), 2.4, t)
            else: p.path("M-13 0a6 6.6 0 0 1 6 -6.6H7a6 6.6 0 0 1 0 13.2H-7a6 6.6 0 0 1 -6 -6.6ZM-9 0a3 3.2 0 0 0 3 3.2H6a3 3.2 0 0 0 0 -6.4H-6a3 3.2 0 0 0 -3 3.2Z", p.lin(tone(M, .55), (.45, M), tone(M, -.6), x=.2), 'fill-rule="evenodd" ' + t)
    for s in (-1, 1): chain(s * 134, 478, s * 10, 626); chain(s * 134, 800, s * 10, 654)
    # 札（紙）
    for x, y, r in ((-92, 520, -8), (88, 540, 7)):
        p.open(f"translate({x} {y}) rotate({r})"); p.rect(-14, -53, 32, 112, p.lin((0, "#05020c", .5), (1, "#05020c", .2)), 1); p.rect(-16, -56, 32, 112, p.lin("#fff6e2", (.5, "#ead8ba"), "#b99c80", x=.3), 1)
        c = p.lin("#d23350", "#7c1228"); p.rect(-12, -51, 24, 3, c, 1.5); p.rect(-12, 48, 24, 3, c, 1.5); p.path(star5(0, -34, 10), c)
        p.o.append(f'<text y="8" font-family="serif" font-size="27" font-weight="700" text-anchor="middle" fill="{c}">封</text>')
        p.path("M-7 17Q0 14 7 17Q1 19 1.6 26Q0 30 -1.6 26Q-1 19 -7 17Z", c); p.rect(-7, 31, 14, 13, c, 2); p.path(star(0, 37.5, 5), "#f6e6cc"); p.close()
    # 南京錠
    p.ell(2, 652, 44, 40, p.rad((0, "#05020c", .7), (1, "#05020c", 0), cx=.5, cy=.5, r=.5))
    p.path("M-27 624V598a27 27 0 0 1 54 0V624H17V599a17 17 0 0 0 -34 0V624Z", p.lin(tone(M, -.4), (.2, tone(M, .55)), (.5, M), (.8, tone(M, .25)), tone(M, -.6), x=1, y=.2))
    p.path("M-34 620Q0 610 34 620L36 668Q18 682 0 684Q-18 682 -36 668Z", p.lin(tone(M, .35), (.4, tone(M, -.25)), tone(M, -.72), x=.4)); p.path("M-29 625Q0 616 29 625L30 638Q0 628 -30 638Z", p.lin((0, "#ffffff", .3), (1, "#ffffff", 0)))
    for x, y in ((-27, 628), (27, 628), (-27, 664), (27, 664)): bolt(p, x, y, 2.6, M)
    p.path(star5(0, 648, 16), p.lin(tone(M, .5), tone(M, -.4))); p.ell(0, 645, 5, 5, "#0a0408"); p.path("M-2.2 646H2.2L4.4 662H-4.4Z", p.lin("#0a0408", "#6a1026"))
    # 禁の札（文字は SVG の字のまま）
    p.rect(-35, 373, 74, 60, p.lin((0, "#05020c", .6), (1, "#05020c", .2)), 6); p.rect(-37, 368, 74, 60, p.lin("#ff9aa0", (.4, "#b8404a"), "#4a0f1c", x=.4), 6); p.rect(-32, 373, 64, 50, p.lin("#5a1220", "#220610", x=.3), 3)
    p.o.append(f'<text y="411" font-family="serif" font-size="37" font-weight="700" text-anchor="middle" fill="{p.lin("#ffd9dc", (.5, "#ff7f92"), "#d23a55")}">禁</text>')

if __name__ == "__main__":
    G, S, I = "#d2a24e", "#a9b3cf", "#6d6878"
    for f, a in {"parts/end_door": ("dm", "#75502f", "#9a7048", G, "moon", "#27357e"), "themes/east/end_door": ("de", "#6e2f2a", "#8f4c3f", G, "sun", "#6e1f30"),
                 "themes/west/end_door": ("dw", "#3d4c68", "#66769a", S, "star", "#2f3f8c", "#cfe0ff"), "parts/donate_door": ("dg", "#3f6040", "#8a7650", G, "leaf", "#1f4a34", "#ffeab0"),
                 "themes/vault/end_door": ("dv", "#302c36", "#4b4653", I, "iron", "#1c1822", "#ff8a9a", True), "parts/forbidden_door": ("df", "#4a1c2a", "#4a2836", "#8a8292", "", "#1c0c14", "#ff5a7a", True, True)}.items():
        open(R + f + ".svg", "w", encoding="utf8").write(door(*a).svg()); print(f, os.path.getsize(R + f + ".svg") // 1024, "KB")
