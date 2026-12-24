"""棟ごとの家具を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_furniture.py）
枠線なし。形はグラデーションの面だけで出す（paint.py）。置く場所は data/library.json の halls → theme → decor"""
import math, os
from paint import *
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/parts/")
GOLD, SILV, WOOD, ROSE, EBON = "#d2a24e", "#a9b3cf", "#96694a", "#84473a", "#4d5978"
def star(x, y, r, k=1): return f"M{x:.1f} {y-r*k:.1f}Q{x:.1f} {y:.1f} {x+r:.1f} {y:.1f}Q{x:.1f} {y:.1f} {x:.1f} {y+r*k:.1f}Q{x:.1f} {y:.1f} {x-r:.1f} {y:.1f}Q{x:.1f} {y:.1f} {x:.1f} {y-r*k:.1f}Z"
def moon(x, y, r): return f"M{x+r*.2:.1f} {y-r:.1f}A{r} {r} 0 1 0 {x+r:.1f} {y+r*.42:.1f} {r*.8:.2f} {r*.8:.2f} 0 1 1 {x+r*.2:.1f} {y-r:.1f}Z"
def star5(x, y, r, a0=-90): return "M" + "L".join(f"{x+math.cos(math.radians(a0+i*36))*(r if i%2==0 else r*.46):.1f} {y+math.sin(math.radians(a0+i*36))*(r if i%2==0 else r*.46):.1f}" for i in range(10)) + "Z"
def turned(p, x, y0, y1, w, c):
    """ろくろでひいた脚：くびれと玉"""
    h = y1 - y0; q = lambda t: y0 + h * t
    p.path(f"M{x-w*.5} {y0}H{x+w*.5}V{q(.1)}Q{x+w*.3} {q(.14)} {x+w*.34} {q(.2)}Q{x+w*.75} {q(.33)} {x+w*.36} {q(.5)}L{x+w*.26} {q(.82)}Q{x+w*.62} {q(.88)} {x+w*.4} {y1}H{x-w*.4}Q{x-w*.62} {q(.88)} {x-w*.26} {q(.82)}L{x-w*.36} {q(.5)}Q{x-w*.75} {q(.33)} {x-w*.34} {q(.2)}Q{x-w*.3} {q(.14)} {x-w*.5} {q(.1)}Z", p.cyl(c))
    for t in (.12, .52, .84): p.ell(x, q(t), w * .42, w * .13, p.lin(tone(c, .4), tone(c, -.3)))
def books(p, x, y, L):
    """平積みの本。L = [(幅, 厚さ, 色), …] 下から"""
    for w, h, c in L:
        y -= h; a = x - w / 2; p.rect(a, y, w, h, p.lin(tone(c, .3), (.35, c), tone(c, -.5)), 2)
        for q, t in ((.08, 2), (.14, 1), (.84, 1), (.89, 2)): p.rect(a + w * q, y, t, h, p.lin("#f6dc9a", "#8a6224"))
        p.rect(a + w * .32, y + h * .32, w * .34, h * .34, p.lin("#f3d68e", "#a9793a", x=1, y=0), 1)
    return y

def telescope():  # 真鍮の屈折望遠鏡：木の三脚・革巻きの筒・フード・ファインダー・ピントのつまみ
    p = P(230, 300, "tl"); p.shadow(122, 288, 88, 9)
    for (x, w), c in (((122, 9), tone(ROSE, -.25)),): p.path(f"M118 150H128L{x+w/2+2} 284H{x-w/2}Z", p.cyl(c))
    for sx, x in ((-1, 52), (1, 194)):
        p.path(f"M{122+sx*2} 146L{122+sx*13} 144L{x+sx*6} 287H{x-sx*5}Z", p.cyl(ROSE)); p.path(f"M{x-6} 281H{x+6}L{x+3} 291H{x-3}Z", p.cyl(GOLD))
        a = 122 + sx * 40; p.rect(a - 8, 208, 16, 6, p.lin("#f8dfa0", "#8b6225"), 3)
    p.path("M84 210Q122 226 160 210L160 214Q122 231 84 214Z", p.lin("#f3d68e", "#7a5520", x=1, y=0)); p.ell(122, 220, 8, 6, p.ball(GOLD))
    p.rect(110, 124, 24, 28, p.cyl(GOLD), 4); p.ell(122, 125, 15, 6, p.lin("#fff0c0", "#a9793a")); p.path("M112 104H132L137 126H107Z", p.cyl(GOLD))
    p.open("rotate(27 122 100)")
    v = lambda c: p.lin(tone(c, -.2), (.2, tone(c, .5)), (.42, c), (.8, tone(c, -.4)), (1, tone(c, -.55)))
    p.rect(44, 88, 104, 24, v(GOLD), 2); p.rect(70, 87, 62, 26, v("#7a2c36"), 2)        # 筒と革
    for x in (66, 130): p.rect(x, 85, 7, 30, v("#e8c06a"), 2)
    p.rect(8, 82, 42, 36, v("#c8943f"), 3); p.rect(4, 80, 8, 40, v("#f0cf86"), 3); p.ell(5, 100, 4, 17, p.rad("#e4f4ff", (.5, "#6d9cc8"), "#22305e"))  # フードとレンズ
    p.rect(148, 91, 30, 18, v("#c8943f"), 2); p.rect(176, 94, 22, 12, v("#8b6225"), 2); p.rect(196, 91, 7, 18, v("#e8c06a"), 2)  # 接眼部
    p.rect(152, 108, 5, 12, p.cyl(GOLD)); p.ell(154.5, 122, 8, 6, p.ball(GOLD))
    p.rect(74, 70, 58, 9, v("#c8943f"), 3); p.rect(68, 68, 10, 13, v("#f0cf86"), 2)
    for x in (84, 118): p.rect(x, 76, 6, 12, p.cyl(GOLD))
    p.close(); p.path(star(122, 100, 9), p.lin("#fff6d8", "#d2a24e")); return p
def celestial_globe():  # 床置きの天球儀：地平環・子午環・ろくろ脚
    p = P(160, 220, "cg"); x, y, r = 80, 76, 56; p.shadow(x, 210, 66, 8)
    turned(p, 80, 142, 206, 15, tone(ROSE, -.3))
    p.path("M34 182Q80 170 126 182L122 190Q80 179 38 190Z", p.lin(tone(ROSE, .3), tone(ROSE, -.4)))
    p.path(f"M8 84a72 18 0 0 1 144 0l-8 6a64 13 0 0 0-128 0z", p.lin(tone(ROSE, -.45), tone(ROSE, -.1), x=1, y=0))
    p.ell(x, y, r, r, p.rad("#8fb0ea", (.3, "#3f5cae"), (.68, "#232c6c"), (1, "#0f0f38"), cx=.34, cy=.28, r=.86))
    p.path(f"M{x-54} {y-14}Q{x} {y-44} {x+50} {y-26}Q{x+55} {y-18} {x+56} {y-6}Q{x} {y-32} {x-56} {y+4}Q{x-56} {y-6} {x-54} {y-14}Z", p.lin(("0", "#f0cf86", .25) if 0 else (0, "#f0cf86", .2), (.4, "#ffe9b0", .7), (1, "#c08a3c", .25), x=1, y=0))
    S = [(50, 60, 4), (62, 46, 5.5), (80, 52, 4), (92, 40, 6), (106, 56, 4.5), (98, 72, 5), (74, 74, 3.5), (60, 96, 5), (82, 104, 4), (102, 98, 5.5), (116, 82, 3.5), (44, 82, 3.5)]
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (7, 8), (8, 9), (9, 10)):
        (x0, y0, _), (x1, y1, _) = S[a], S[b]; L = math.hypot(x1-x0, y1-y0); nx, ny = -(y1-y0)/L*.55, (x1-x0)/L*.55
        p.path(f"M{x0+nx:.1f} {y0+ny:.1f}L{x1+nx:.1f} {y1+ny:.1f}L{x1-nx:.1f} {y1-ny:.1f}L{x0-nx:.1f} {y0-ny:.1f}Z", p.lin((0, "#ffe9b0", .8), (1, "#d2a24e", .5)))
    for a, b, q in S: p.path(star(a, b, q), p.lin("#fffbe4", "#e6b85a"))
    p.ell(58, 48, 20, 13, p.glow("#ffffff", .5), 'transform="rotate(-34 58 48)"')
    p.path("M8 84a72 18 0 0 0 144 0l0 7a72 19 0 0 1-144 0z", p.lin(tone(ROSE, -.2), (.35, tone(ROSE, .4)), (.6, ROSE), tone(ROSE, -.5), x=1, y=0)); p.path("M8 83a72 18 0 0 0 144 0l-9 0a63 13 0 0 1-126 0z", p.lin("#a9793a", (.4, "#ffe9b0"), "#8b6225", x=1, y=0))
    p.o.append(f'<path d="M80 14A62 62 0 0 1 80 138" fill="none" stroke="{p.lin("#fff0c0", (.4, "#d2a24e"), "#7a5520")}" stroke-width="5"/>'); p.ell(80, 14, 6, 6, p.ball(GOLD))
    for a in (20, 140): turned(p, a, 98, 208, 14, ROSE); p.ell(a, 209, 7, 4, p.ball(GOLD))
    p.path("M62 132H98L92 144H68Z", p.cyl(GOLD)); return p
def chart_easel():  # 星図をかけた画架
    p = P(170, 240, "ce"); p.shadow(85, 230, 70, 8)
    p.path("M82 30H90L96 226H88Z", p.cyl(tone(ROSE, -.35)))
    for s, a, b in ((-1, 78, 22), (1, 92, 148)): p.path(f"M{a-5} 10H{a+5}L{b+6} 230H{b-6}Z", p.cyl(ROSE))
    p.rect(26, 168, 118, 10, p.lin(tone(ROSE, .4), tone(ROSE, -.4)), 3)
    p.path("M20 32Q85 24 150 32L147 168Q85 160 23 168Z", p.lin("#f7e8c0", (.5, "#e3c88e"), "#b18a50", x=.4, y=1))      # 羊皮紙
    p.path("M20 32Q14 26 20 22Q85 14 150 22Q157 27 150 32Q85 24 20 32Z", p.lin("#fff4d6", (.5, "#d3b377"), "#8c6636")); p.path("M23 168Q17 173 23 177Q85 169 147 177Q153 172 147 168Q85 160 23 168Z", p.lin("#fbeac2", "#9a7440"))
    p.ell(85, 96, 54, 54, p.rad("#5a74c4", (.5, "#2c3a86"), "#15154a", cx=.42, cy=.36)); p.ell(85, 96, 54, 54, p.rad((0, "#ffe9b0", 0), (.93, "#ffe9b0", 0), (.96, "#f0cf86", .9), (1, "#a9793a", .9), cx=.5, cy=.5, r=.5))
    for r in (38, 22): p.ell(85, 96, r, r, p.rad((0, "#ffe9b0", 0), (.94, "#ffe9b0", 0), (.97, "#ffe9b0", .5), (1, "#ffe9b0", 0), cx=.5, cy=.5, r=.5))
    p.path(moon(84, 95, 11), p.lin("#fffbe4", "#e6b85a"))
    for i, (a, d, q) in enumerate(((20, 40, 5), (62, 30, 4), (110, 44, 6), (150, 28, 4), (196, 42, 5), (236, 31, 4.5), (275, 42, 6), (322, 32, 4), (345, 46, 3.5), (85, 47, 3.5))): p.path(star(85 + math.cos(math.radians(a)) * d, 96 + math.sin(math.radians(a)) * d, q), p.lin("#fffbe4", "#e6b85a"))
    for a, b in ((34, 44), (136, 44), (36, 154), (134, 154)): p.path(star(a, b, 6), p.lin("#c4854a", "#7a3a34"))
    for a in (52, 118): p.rect(a - 5, 20, 10, 14, p.cyl(GOLD), 2)
    books(p, 84, 230, [(58, 11, "#5c3558"), (50, 10, "#7c5a2c"), (44, 9, "#2f4550")]); return p
def library_steps():  # 図書館の踏み台：革ばりの段・手すりの柱
    p = P(170, 220, "ls"); W = WOOD; p.shadow(88, 210, 76, 8)
    p.path("M100 66H146L150 208H100Z", p.lin(tone(W, -.5), tone(W, -.68)))
    for i, (x, y, w) in enumerate(((22, 164, 128), (56, 118, 94), (90, 72, 60))):
        p.path(f"M{x} {y+9}H{x+w}V{y+46}H{x}Z", p.lin(tone(W, .05), (.3, tone(W, -.12)), tone(W, -.5))); p.path(f"M{x+8} {y+17}H{x+w-8}V{y+40}H{x+8}Z", p.lin(tone(W, -.42), tone(W, -.02))); p.path(star(x + min(w, 60) / 2, y + 28, 8), p.lin("#ffe9b0", "#a9793a"))
        p.path(f"M{x-5} {y+3}Q{x-5} {y} {x} {y}H{x+w+2}V{y+10}H{x-5}Z", p.lin(tone(W, .45), (.5, W), tone(W, -.4))); p.path(f"M{x} {y+1}L{x+7} {y-6}H{x+w-2}L{x+w} {y+1}Z", p.lin("#5f8a72", (.5, "#35604c"), "#1c3b32", x=1, y=.3)); p.path(f"M{x+1} {y+.5}l1.600-1.700H{x+w-1}v1.700z", p.lin("#f3d68e", "#a9793a", x=1, y=0))
    turned(p, 152, 6, 208, 13, W); p.ell(152, 9, 10, 10, p.ball(GOLD)); p.ell(22, 210, 8, 4, p.ball(GOLD)); p.ell(148, 210, 8, 4, p.ball(GOLD))
    y = books(p, 118, 67, [(46, 9, "#3f5478"), (40, 8, "#7a2f3a")]); p.path("M56 111q14-10 27-3q13-7 25 3v3q-12-8-25 0q-13-8-27 0z", p.lin("#fffaf0", "#cdb58a")); p.path("M54 114q14-8 29 1q15-9 27-1l0 3q-13-5-27 2q-15-7-29-2z", p.lin("#7a4a68", "#3a2040")); return p
def armchair():  # 翼のある読書いす：紺のびろうど
    p = P(220, 240, "ac"); N, D = "#36498e", "#1b2258"; p.shadow(110, 230, 96, 10)
    for x in (42, 178): p.path(f"M{x-8} 196H{x+8}L{x+4} 230H{x-4}Z", p.cyl(WOOD)); p.ell(x, 230, 5, 3, p.ball(GOLD))
    p.path("M42 60Q36 14 76 12Q110-6 144 12Q184 14 178 60L170 160H50Z", p.rad("#8296da", (.35, N), (1, D), cx=.4, cy=.22, r=.9))        # 背
    for sx in (0, 1):  # 翼
        t = (lambda x: 220 - x) if sx else (lambda x: x)
        p.path(f"M{t(46)} 34Q{t(22)} 40 {t(24)} 84Q{t(26)} 112 {t(48)} 124Q{t(60)} 82 {t(56)} 40Q{t(54)} 32 {t(46)} 34Z", p.lin(tone(N, .3) if not sx else N, (.5, N), tone(D, -.2), x=1 if not sx else .3, y=.7))
    for a, b in ((84, 44), (110, 38), (136, 44), (97, 66), (123, 66), (84, 88), (110, 90), (136, 88)):
        p.ell(a, b + 1.5, 9, 7, p.glow("#0e1040", .7)); p.ell(a, b, 3.6, 3.6, p.ball("#e0b562"))
    p.path("M46 150Q110 138 174 150V200Q110 210 46 200Z", p.lin(tone(N, -.15), D)); p.path("M50 138Q110 122 170 138Q178 152 170 164Q110 176 50 164Q42 152 50 138Z", p.lin("#7f93d8", (.4, N), tone(D, -.1)))  # 座
    for sx in (0, 1):  # ひじかけ
        t = (lambda x: 220 - x) if sx else (lambda x: x)
        p.path(f"M{t(20)} 124Q{t(20)} 108 {t(38)} 108Q{t(56)} 108 {t(56)} 124V206H{t(24)}Z", p.lin(tone(N, .12), (.5, tone(N, -.2)), D)); p.ell(t(38), 122, 18, 15, p.rad("#8fa2e4", (.5, N), tone(D, -.1))); p.ell(t(38), 122, 6, 5, p.ball("#d2a24e"))
    p.path("M24 200Q110 214 196 200V208Q110 222 24 208Z", p.lin("#f0cf86", (.4, "#c8943f"), "#6d4a1d", x=1, y=0))
    p.open("rotate(-12 88 128)"); p.path("M64 104Q88 98 112 104Q118 128 112 152Q88 158 64 152Q58 128 64 104Z", p.rad("#fff0c0", (.45, "#e0b562"), "#94652a")); p.path(moon(87, 127, 13), p.lin("#4a5fb4", "#1b2258")); p.close()
    p.path("M122 100Q150 92 176 104L186 178Q180 186 172 180Q166 190 158 182Q150 190 142 181Q134 186 130 176Q138 138 122 100Z", p.lin("#cfc0ee", (.4, "#8f7cc4"), "#46386e", x=.5, y=1))  # ひざかけ
    for a, b in ((146, 118), (160, 140), (146, 158), (170, 164)): p.path(star(a, b, 5.5), p.lin("#fffbe4", "#e6c27a"))
    return p
def cushions():  # 窓の前の寝ころぶクッション
    p = P(260, 100, "cs"); p.shadow(130, 88, 122, 11)
    p.path("M20 74Q10 58 34 52Q130 40 226 52Q250 58 240 76Q236 90 130 92Q24 90 20 74Z", p.lin("#7d8fd4", (.4, "#3a4d94"), "#161a4a")); p.path("M22 74Q130 88 238 74Q238 82 226 85Q130 96 34 85Q22 82 22 74Z", p.lin("#f0cf86", (.5, "#b98540"), "#5f4019", x=1, y=0))
    p.open("rotate(-9 74 40)"); p.path("M34 22Q76 12 116 22Q124 40 116 58Q76 68 34 58Q26 40 34 22Z", p.rad("#fff3d0", (.45, "#dcb05c"), "#8a5c26")); p.path(moon(74, 39, 14), p.lin("#5a6fc0", "#20286a")); p.close()
    p.open("rotate(7 156 42)"); p.path("M118 26Q156 16 194 26Q201 43 194 60Q156 69 118 60Q111 43 118 26Z", p.rad("#d9ccf4", (.45, "#8a78c4"), "#3d3068")); p.path(star(156, 43, 17), p.lin("#fffbe4", "#e6b85a")); p.close()
    p.path("M172 62q16-10 32-2q16-8 30 1l2 9q-17-6-31 3q-15-9-34-1z", p.lin("#fffaf0", "#cbb184")); p.path("M170 71q18-8 35 2q16-9 33-2v5q-17-5-33 4q-17-9-35-3z", p.lin("#8a4460", "#3c1c38"))
    for x, y, r in ((62, 66, 10), (74, 60, 12), (88, 62, 11), (98, 69, 9), (80, 71, 12)): p.ell(x, y, r, r * .92, p.rad("#ffffff", (.5, "#f0e6d8"), "#b8a49c"))   # ねむる羊のぬいぐるみ
    p.ell(56, 73, 10, 8, p.ball("#7a6664", .3, .4)); p.path("M50 73q3 3 6 0q-3 5-6 0z", p.lin("#fff6e4", "#e6d2c0")); p.o.append(f'<path d="M62 64a6 6 0 1 1-5 8" fill="none" stroke="{p.lin("#ffe9b0", "#b07c34")}" stroke-width="3.600" stroke-linecap="round"/>'); return p
def moon_lamp():  # 三日月が光の玉をかかえる灯り
    p = P(130, 270, "ml"); p.ell(66, 66, 64, 64, p.glow("#cfdcff", .62)); p.shadow(66, 260, 46, 7)
    p.path("M28 250Q66 234 104 250Q108 260 100 262H32Q24 260 28 250Z", p.lin("#e3e9fa", (.35, SILV), "#3c4566", x=1, y=.5)); p.path("M46 240Q66 228 86 240L90 248Q66 238 42 248Z", p.lin("#f2f5ff", "#66718f", x=1, y=.4))
    turned(p, 66, 122, 242, 16, SILV)
    p.path("M80 12A56 56 0 1 0 116 90A44 44 0 1 1 80 12Z", p.rad("#ffffff", (.35, "#c9d3ee"), (.75, "#7c88b0"), "#3d466c", cx=.25, cy=.4, r=.95))
    p.ell(78, 62, 27, 27, p.rad("#ffffff", (.4, "#e8e4ff"), (.8, "#a99ae6"), "#6a5cb4", cx=.42, cy=.38)); p.ell(69, 52, 10, 7, p.glow("#ffffff", .95))
    for x, y, r in ((36, 62, 5), (44, 88, 4), (52, 34, 4)): p.path(star(x, y, r), p.lin("#ffffff", "#8c9ad0"))
    for x, L, r in ((104, 24, 7), (112, 12, 5)): p.rect(x - .6, 88, 1.2, L, p.lin("#e3e9fa", "#66718f")); p.path(star5(x, 88 + L + r, r), p.lin("#ffffff", "#8d9bd6"))
    return p
def night_flower():  # 夜にひらく白い鈴の花（ヨルガオとチョウセンアサガオの形を手本に）
    p = P(200, 250, "nf", -14); p.shadow(86, 240, 44, 7); LF = "#2f6a62"
    for d in ("M84 190Q70 120 40 78Q44 74 48 78Q80 118 90 190Z", "M84 190Q86 110 96 44Q100 40 103 46Q94 116 92 190Z", "M86 190Q104 130 134 104Q140 104 138 110Q110 138 93 190Z"): p.path(d, p.lin("#7fb08c", (.5, LF), "#173a40"))
    def leaf(x, y, a, L, w): p.open(f"translate({x} {y}) rotate({a})"); p.path(f"M0 0Q{L*.35} {-w} {L} 0Q{L*.35} {w} 0 0Z", p.lin("#86c4a0", (.5, LF), "#153542")); p.path(f"M0 0Q{L*.5} {-w*.12} {L} 0Q{L*.5} {w*.1} 0 0Z", p.lin((0, "#c4ecc8", .8), (1, "#c4ecc8", 0), x=1, y=0)); p.close()
    for a in ((82, 176, -158, 62, 17), (90, 178, -24, 66, 17), (84, 186, 170, 58, 15), (92, 186, 6, 60, 15), (74, 138, -146, 40, 12), (100, 136, -40, 40, 12), (88, 186, -100, 56, 16)): leaf(*a)
    def bloom(x, y, a, s):
        p.ell(x, y, 40 * s, 40 * s, p.glow("#d8dcff", .55)); p.open(f"translate({x} {y}) rotate({a}) scale({s})")
        p.path("M-5-26Q0-32 5-26L9-10H-9Z", p.lin("#7fb08c", "#2a5a58")); p.path("M-7-20Q0-24 7-20Q10 0 24 14Q30 20 34 18Q26 30 14 24Q8 32 0 26Q-8 32-14 24Q-26 30-34 18Q-30 20-24 14Q-10 0-7-20Z", p.lin("#ffffff", (.45, "#e2dcff"), "#9a86dc"))
        for q in (-16, 0, 16): p.path(f"M{q*.2} -16Q{q*.5} 4 {q} 23Q{q*.3} 6 {q*.2} -16Z", p.lin((0, "#ffffff", 0), (1, "#ffffff", .85)))
        p.path("M-20 17Q0 6 20 17Q10 25 0 21Q-10 25-20 17Z", p.lin("#7a62c0", "#cfc4ff")); p.path("M-2 14h4l1.500 11h-7z", p.lin("#fff6cf", "#e6c25e")); p.close()
    bloom(38, 88, 16, 1); bloom(104, 58, -8, 1.12); bloom(140, 118, -20, .86)
    for x, y, r in ((62, 58, 5), (128, 82, 4), (78, 100, 4), (22, 128, 4)): p.path(star(x, y, r), p.lin((0, "#ffffff", .95), (1, "#b7a8ff", .6)))
    p.path("M56 192H118L110 236Q87 246 64 236Z", p.cyl("#66749c")); p.path("M50 184Q87 176 124 184V196Q87 204 50 196Z", p.lin("#dfe6fa", (.35, "#93a0c4"), "#3c4668", x=1, y=.5)); p.path(moon(86, 218, 10), p.lin("#ffffff", "#aab4da")); return p
def star_mobile():  # 天井からつるす星のモビール
    p = P(190, 360, "sm", -20); p.rect(74, 0, 2, 66, p.lin((0, "#c9d3ee", 0), (.3, "#c9d3ee", .9), "#8c9ad0"))
    ring = lambda d, c: p.o.append(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="5"/>')
    ring("M14 78A61 13 0 0 1 136 78", p.lin("#5a658c", "#aab6dc", "#5a658c", x=1, y=0))
    H = [(20, 84, 120, "s", 15), (44, 90, 60, "m", 13), (62, 91, 178, "s", 18), (86, 91, 96, "s", 12), (102, 90, 210, "m", 17), (122, 86, 70, "s", 14), (134, 82, 144, "s", 11)]
    for x, y, L, k, r in H:
        p.rect(x - .7, y - 6, 1.4, L, p.lin("#dfe6fa", (.6, "#8c9ad0"), "#dfe6fa")); p.ell(x, y + L * .45, 2.6, 2.6, p.ball("#cfd8f4")); cy = y + L + r - 8; p.ell(x, cy, r * 2, r * 2, p.glow("#dfe2ff", .5))
        if k == "m": p.path(moon(x, cy, r), p.rad("#ffffff", (.5, "#cdd6f2"), "#7482b4"))
        else:
            p.path(star5(x, cy, r), p.rad("#ffffff", (.45, "#d9defa"), "#7f8cc6", cx=.4, cy=.35))
            for i in range(5):  # 星の面を半分ずつ明るくして、紙細工のような立体に
                a, b = math.radians(-90 + i * 72), math.radians(-54 + i * 72); p.path(f"M{x} {cy:.1f}L{x+math.cos(a)*r:.1f} {cy+math.sin(a)*r:.1f}L{x+math.cos(b)*r*.46:.1f} {cy+math.sin(b)*r*.46:.1f}Z", p.lin((0, "#5c6ab4", .55), (1, "#5c6ab4", .12)))
    ring("M14 78A61 13 0 0 0 136 78", p.lin("#8c9ad0", (.35, "#ffffff"), (.6, "#a9b3cf"), "#5a658c", x=1, y=0)); p.path("M74 62h2L118 88h-3zM76 62h-2L32 88h3z", p.lin("#dfe6fa", "#7c88b0")); p.path(star(75, 60, 12), p.lin("#ffffff", "#93a2dc")); return p
ALL = dict(telescope=telescope, celestial_globe=celestial_globe, chart_easel=chart_easel, library_steps=library_steps, armchair=armchair, cushions=cushions, moon_lamp=moon_lamp, night_flower=night_flower, star_mobile=star_mobile)
if __name__ == "__main__":
    for k, fn in ALL.items(): q = fn(); open(R + k + ".svg", "w", encoding="utf8").write(q.svg()); print(k, q.w, q.h)
