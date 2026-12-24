"""図書館の間を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_annex.py → rasterize.js annex_）
目録の箱は、1段ごとに真ちゅうの名札わくと取っ手がついた、昔のカード目録の箪笥にならった。枠線なし（paint.py）
annex_room＝壁・ガラス屋根・床・じゅうたん（2400×1000）／annex_stand_1〜4＝展示台（段の数）／annex_cabinet・annex_drawer＝目録の箱と、あいた引き出し"""
import os, math, random
from paint import *
from make_furniture import star, moon
from make_sheeproom import bands, panel, gold, tuft, knob
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/parts/")
WOOD, DARK, GREEN, GOLD = "#8a5f42", "#5a3c2c", "#1f5a43", "#d6b062"
def leaf(p, x, y, L, w, a, f1, f2):   # 葉：左右の面を別の色で
    p.open(f"translate({x:.1f} {y:.1f}) rotate({a:.0f})"); p.path(f"M0 0Q{-w} {-L*.4:.1f} 0 {-L}Z", f1); p.path(f"M0 0Q{w} {-L*.4:.1f} 0 {-L}Z", f2); p.close()
def sprig(p, x, y, s, f1, f2, up=1):   # 飾りの小枝：まんなかの葉と、左右に3対
    for i, (d, L, a) in enumerate(((0, 17, 62), (12, 15, 52), (23, 12, 42))): [leaf(p, x, y - d * s * up, L * s, 6 * s, (a if up > 0 else 180 - a) * q, f1, f2) for q in (-1, 1)]
    leaf(p, x, y - 30 * s * up, 20 * s, 7 * s, 0 if up > 0 else 180, f1, f2)
def carved(p, x, y, s, c=WOOD): sprig(p, x, y, s, p.lin(tone(c, .5), tone(c, .0), x=.4), p.lin(tone(c, .1), tone(c, -.45), x=.4))

def room():
    W = 2400; p = P(W, 1000, "ar"); r = random.Random(5)
    # ガラス屋根のむこうの夜空
    p.rect(0, 0, W, 190, p.lin("#071a24", (.5, "#0f3a40"), "#2a6b5a"))
    for x, y, a, b, c in ((300, 90, 420, 90, "#3f8f8a"), (1250, 60, 520, 100, "#2f6f8a"), (2000, 110, 380, 80, "#4a9a7a")): p.ell(x, y, a, b, p.glow(c, .4))
    for _ in range(170): p.ell(r.uniform(0, W), r.uniform(2, 165), *(2 * [r.uniform(.7, 2)]), "#fdf6d8", f'opacity="{r.uniform(.3,.9):.2f}"')
    for x, y, q in ((120, 70, 9), (420, 34, 7), (690, 92, 8), (930, 40, 10), (1180, 84, 7), (1640, 46, 9), (1850, 100, 7), (2120, 50, 10), (2320, 96, 7)): p.ell(x, y, q * 3, q * 3, p.glow("#fff0b8", .5)); p.path(star(x, y, q), p.lin("#ffffff", "#f0dc9a"))
    iron = p.cyl("#2f5b4c")
    for i in range(41):
        x = i * 60; p.rect(x - 2.5, 0, 5, 178, iron)
        if i < 40: p.path(f"M{x+4} 0H{x+22}L{x+10} 170H{x+4}Z", p.lin((0, "#dffbee", .13), (1, "#dffbee", .01)))
    for y in (52, 112): p.rect(0, y, W, 5, p.lin("#7fb39a", (.4, "#2f5b4c"), "#12302a"))
    # 葉模様の壁紙
    p.rect(0, 176, W, 470, p.lin("#0f3429", (.35, "#1a4c39"), (.75, "#24604a"), "#1c4d3b"))
    for k in range(40): p.rect(k * 60, 176, 60, 460, p.lin((0, "#9fe0b8", .01), (.5, "#9fe0b8", .08), (1, "#9fe0b8", .01), x=1, y=0))
    f1, f2 = p.lin((0, "#b5e8c4", .4), (1, "#5fae86", .2)), p.lin((0, "#6fbf95", .3), (1, "#2f7a58", .16))
    for i in range(7):
        for k in range(31):
            x = k * 80 + (40 if i % 2 else 0); y = 250 + i * 64; sprig(p, x, y, .8, f1, f2)
            if (i + k) % 3 == 0: p.path(star(x + 40, y - 14, 5), p.lin((0, "#f5e3a4", .6), (1, "#c9a558", .3)))
    for x, a, c, o in ((760, 420, "#ffe3a0", .34), (250, 330, "#ffd998", .16), (1270, 330, "#ffd998", .16), (1730, 330, "#ffe3a0", .3)): p.ell(x, 520, a, 330, p.glow(c, o))
    p.rect(0, 196, W, 90, p.lin((0, "#04120e", .7), (1, "#04120e", 0)))
    bands(p, 0, 160, W, ((5, .5, .2), (18, .1, -.25), (6, .36, -.1), (10, -.25, -.5)), WOOD)
    for k in range(41): x = k * 60 + 30; carved(p, x, 183, .42)
    # 腰板：葉の彫りこみ
    p.rect(0, 640, W, 224, p.lin(tone(DARK, .1), tone(DARK, -.25))); bands(p, 0, 620, W, ((5, .5, .2), (12, .12, -.2), (4, -.45, -.3), (5, .2, -.2)), WOOD); p.rect(0, 646, W, 18, p.lin((0, "#120a08", .6), (1, "#120a08", 0)))
    for k in range(24): x = 8 + k * 100; panel(p, x, 664, 84, 156, DARK); carved(p, x + 42, 768, 1.1, DARK)
    for x, o in ((760, .3), (1730, .28)): p.ell(x, 750, 330, 140, p.glow("#ffcf90", o))
    bands(p, 0, 828, W, ((5, .42, .05), (21, .0, -.3), (7, -.4, -.6)), WOOD)
    # 右のはし：植物の標本画
    for x, y, w, h, z in ((2175, 330, 120, 168, 0), (2315, 356, 100, 140, 1)):
        p.rect(x - w / 2 - 6, y + 6, w + 16, h + 12, p.lin((0, "#04120e", .5), (1, "#04120e", .2)), 6); p.rect(x - w / 2 - 9, y - 9, w + 18, h + 18, gold(p, .7), 3); p.rect(x - w / 2 - 3, y - 3, w + 6, h + 6, p.lin("#6e4a20", "#d9b468"), 2); p.rect(x - w / 2, y, w, h, p.lin("#f3ead0", "#cbbb94")); a, b = p.lin("#8cc48f", "#3f7f58"), p.lin("#5a9f70", "#25593f")
        p.rect(x - 1.2, y + 26, 2.4, h - 44, p.lin("#7fae6a", "#4a6f3f")); [leaf(p, x, y + h * (.42 + i * .13), w * .34, w * .11, q * (62 - i * 6), a, b) for i in range(4) for q in (-1, 1)]
        if z: p.ell(x, y + 30, 11, 11, p.ball("#d8748c")); [p.ell(x + math.cos(t) * 12, y + 30 + math.sin(t) * 12, 8, 8, p.rad("#ffe4ec", "#d8748c")) for t in [i * math.tau / 6 for i in range(6)]]; p.ell(x, y + 30, 5, 5, p.ball("#e8c060"))
        else: leaf(p, x, y + 60, 42, 15, 0, a, b); p.path(star(x, y + 24, 9), gold(p))
    # 床：寄せ木の矢羽根ばり
    p.rect(0, 860, W, 140, "#2a1a13"); y = 860
    p.d.append('<clipPath id="arf"><rect x="0" y="860" width="2400" height="140"/></clipPath>'); p.o.append('<g clip-path="url(#arf)">')
    Y = lambda v: 860 + 150 * (v / (2.4 - 1.4 * v)); X = lambda q, y: 1200 + q * (.62 + .38 * (y - 860) / 140)   # 奥ほど、せまく・つまって見える
    for c in range(-20, 20):
        for k in range(-2, 14):
            s = random.Random(c * 90 + k); a, b = (0, .09) if c % 2 else (.09, 0); v = k * .082; L = [(c * 105, v + a), (c * 105 + 105, v + b), (c * 105 + 105, v + b + .08), (c * 105, v + a + .08)]; pt = [(X(q, Y(max(v, -.2))), Y(max(v, -.2))) for q, v in L]; m = tone("#7b5139", s.uniform(-.26, .12))
            p.path("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pt) + "Z", p.lin(tone(m, .24), (.4, m), tone(m, -.28), x=.6 if c % 2 else .2))
    p.o.append("</g>")
    p.rect(0, 860, W, 32, p.lin((0, "#0c0806", .75), (1, "#0c0806", 0))); [p.ell(x, 930, a, 80, p.glow("#ffcf90", o)) for x, a, o in ((760, 620, .26), (1730, 300, .3))]
    [p.shadow(x, 868, a, 12) for x, a in ((250, 250), (760, 210), (1270, 250), (1730, 190), (440, 130), (1080, 130))]
    # じゅうたん：月桂樹の輪と、ひらいた本
    p.shadow(760, 938, 590, 60)
    for a, b, f in ((568, 58, gold(p, 1, .3)), (560, 55.5, p.lin("#123c2c", (.5, "#236248"), "#0e3024", x=1, y=.3)), (512, 48.500, gold(p, 1, .3)), (507, 47, p.lin("#e9e2c4", (.4, "#cfd6b0"), "#8aa883", x=1, y=.5)), (440, 39, gold(p, 1, .3)), (435, 37.5, p.rad("#3f9a72", (.6, "#1f6348"), "#103a2b", cx=.5, cy=.4, r=.6))): p.ell(760, 930, a, b, f)
    a1, b1 = p.lin("#5fae78", "#2a6f4c"), p.lin("#2f7a54", "#134a34")
    for i in range(60): t = i / 60 * math.tau; x, y = 760 + math.cos(t) * 473, 930 + math.sin(t) * 43; p.open(f"translate({x:.1f} {y:.1f}) scale(1 .5)"); dg = math.degrees(math.atan2(math.cos(t), -math.sin(t))) + 90; [leaf(p, 0, 0, 34, 10, dg + q * 28, a1, b1) for q in (-1, 1)]; p.close()
    for i in range(30): t = i / 30 * math.tau; p.open(f"translate({760+math.cos(t)*536:.1f} {930+math.sin(t)*52:.1f}) scale(1 .5)"); p.path(star(0, 0, 9), gold(p)); p.close()
    for i in range(20): t = (i + .5) / 20 * math.tau; p.open(f"translate({760+math.cos(t)*340:.1f} {930+math.sin(t)*28:.1f}) scale(1 .42)"); sprig(p, 0, 16, 1, gold(p), p.lin("#c99a50", "#6e4a20")); p.close()
    p.open("translate(760 930) scale(1 .42)"); p.ell(0, 0, 190, 62, p.glow("#fff0b8", .4)); 
    for q in (-1, 1): p.open(f"scale({q} 1)"); p.path("M0 -26Q40 -46 92 -30V34Q40 20 0 40Z", p.lin("#fffaf0", "#cdbf98", x=1, y=.3)); p.path("M0 40Q40 20 92 34V42Q40 28 0 48Z", gold(p)); [p.path(f"M14 {-22+i*12}Q46 {-34+i*12} 80 {-22+i*12}V{-19+i*12}Q46 {-31+i*12} 14 {-19+i*12}Z", p.lin((0, "#8a7a58", .6), (1, "#8a7a58", .3), x=1)) for i in range(4)]; p.close()
    [p.path(star(x, 0, 16), gold(p)) for x in (-130, 130)]; p.close()
    p.rect(2020, 0, 380, 1000, p.lin((0, "#040a08", 0), (.6, "#040a08", .5), (1, "#040a08", .78), x=1, y=0)); return p

def stand(n):   # 展示台：深緑のビロードの背に、葉の彫りの柱。棚板の手前に、本をとめる真ちゅうの棒
    W, H = 240, 100 + n * 150; p = P(W, H, f"as{n}"); w = WOOD; p.shadow(120, H - 4, 128, 9)
    p.rect(12, 42, 216, H - 56, p.lin("#0d2f23", (.4, "#1c5440"), "#123c2d")); [p.rect(14 + i * 26.5, 42, 26.5, H - 58, p.lin((0, "#04140e", .34), (.5, "#8fd0ac", .12), (1, "#04140e", .34), x=1, y=0)) for i in range(8)]; p.rect(12, 42, 216, 40, p.lin((0, "#030d09", .75), (1, "#030d09", 0)))
    for i in range(n):
        y = H - 18 - i * 150; p.ell(120, y - 60, 112, 72, p.glow("#ffe0a0", .26)); p.rect(12, y - 20, 216, 20, p.lin((0, "#030d09", 0), (1, "#030d09", .55)))
    for x in (4, W - 24): p.rect(x, 40, 20, H - 46, p.cyl(w), 2); [carved(p, x + 10, H - 60 - i * 150, .62) for i in range(n)]; [p.rect(x - 2, y, 24, 6, gold(p, .8), 2) for y in (50, H - 34)]
    for i in range(n):
        y = H - 18 - i * 150; bands(p, 0, y, W, ((3, .56, .3), (8, .16, -.15), (4, -.3, -.55)), w, 1.5); p.rect(4, y + 15, W - 8, 9, p.lin((0, "#0a0504", .6), (1, "#0a0504", 0))) if i else None
        p.rect(10, y - 9, W - 20, 3.6, p.lin("#fff0c0", (.4, "#d6a850"), "#7c5626"), 1.8); [p.path(f"M{x-2.4} {y-6}H{x+2.4}L{x+4} {y+2}H{x-4}Z", gold(p)) for x in (16, 88, 152, W - 16)]; [p.ell(x, y - 7, 4.4, 4.4, p.ball(GOLD)) for x in (10, W - 10)]
    bands(p, 0, 28, W, ((4, .56, .25), (9, .14, -.18), (5, -.3, -.5)), w, 2); p.rect(0, H - 6, W, 6, p.lin(tone(w, -.2), tone(w, -.6)), 2); return p

def drawer_face(p, x, y, c):
    p.rect(x, y, 36, 26, p.lin(tone(c, -.55), tone(c, .25), x=.4), 2.5); p.rect(x + 1.4, y + 1.2, 33.2, 23.4, p.lin(tone(c, .38), (.25, tone(c, .1)), tone(c, -.28), x=.5), 2)
    p.rect(x + 8.5, y + 4, 19, 10, gold(p), 1.4); p.rect(x + 10, y + 5.4, 16, 7.2, p.lin("#fffaf0", "#dccfae")); [p.rect(x + 12, y + q, z, .9, "#8a7a5c") for q, z in ((7.4, 12), (9.8, 8))]
    p.path(f"M{x+12.500} {y+16.500}H{x+23.500}Q{x+23} {y+22.500} {x+18} {y+22.500}Q{x+13} {y+22.500} {x+12.500} {y+16.500}Z", gold(p)); p.path(f"M{x+14} {y+21}Q{x+18} {y+24.500} {x+22} {y+21}Q{x+18} {y+22} {x+14} {y+21}Z", "#4a2e14")
def cabinet():
    p = P(140, 124, "ac"); w = "#94653f"; p.shadow(70, 119, 72, 5); p.rect(4, 12, 132, 100, p.lin(tone(w, .1), tone(w, -.5), x=.6), 3); p.rect(9, 15, 122, 94, p.lin("#1c0f09", "#3a2417"), 2)
    for i in range(3):
        for c in range(3): (drawer_face(p, 12 + c * 41, 18 + i * 31, tone(w, (i * 3 + c) % 4 * .05 - .1)) if (i, c) != (1, 1) else p.rect(53, 49, 36, 26, p.lin("#080403", "#24140c"), 2))
    for x in (0, 130): p.rect(x + 1, 10, 9, 102, p.cyl(w), 1.5)
    bands(p, 0, 2, 140, ((3, .56, .25), (6, .14, -.2), (3, -.35, -.5)), w, 1.5); bands(p, 0, 108, 140, ((3, .4, .1), (9, .0, -.45)), w, 1.5); return p
def drawer():   # あいた引き出しと、カード（箱の絵と同じ 140×124 の中の (49,30)〜）
    p = P(44, 50, "ad"); [p.path(f"M{8+i*1.2} {21-i*2.4}V{9-i*2.2}H{15+i*3.4}L{17+i*3.4} {6-i*2.2+3}H{23+i*2.600}V{9-i*2.2+3}H{35-i*1.2}V{21-i*2.4}Z", p.lin(tone("#fffaf0", -i * .08), tone("#d8caa6", -i * .1))) for i in (3, 2, 1, 0)]
    p.path("M4 21H40L38 14H6Z", p.lin("#4a2e1c", "#24140c")); [p.path(f"M{9+i} {24-i}V{12-i*2}H{34-i}V{24-i}Z", p.lin("#fffdf6", "#dccfae")) for i in (1, 0)]; p.path("M12 12V8H20V12Z", p.lin("#8cc48f", "#3f7f58")); drawer_face(p, 4, 20, "#a8774c"); p.rect(4, 45.5, 36, 4, p.lin((0, "#0a0504", .6), (1, "#0a0504", 0))); return p

if __name__ == "__main__":
    for f, q in {"annex_room": room(), "annex_cabinet": cabinet(), "annex_drawer": drawer(), **{f"annex_stand_{n}": stand(n) for n in (1, 2, 3, 4)}}.items(): open(OUT + f + ".svg", "w", encoding="utf8").write(q.svg()); print(f, os.path.getsize(OUT + f + ".svg") // 1024, "KB")
