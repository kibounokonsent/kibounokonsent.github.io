"""寄贈の間（donate.html）の背景＝製本室を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_donate.py → rasterize.js donate_room）
製本の道具は実物にならった：大きな輪を回して本を押さえる鉄の締め機と、糸で本をとじるためのかがり台。
画面のまん中には用紙がのるので、見どころは左右のはしと上に置いてある。枠線なし（paint.py）"""
import os, math, random
from paint import *
from make_furniture import star, moon, star5
from make_sheeproom import bands, panel, gold
from make_annex import leaf, sprig, carved
from make_study import turned, metal
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/parts/")
WOOD, DARK, GOLD, IRON = "#8a5f42", "#4f3426", "#d6b062", "#3c4258"; COL = ["#8f4a4c", "#4a6a96", "#4f7a5c", "#a88a55", "#6d5494", "#b9a98c", "#7a3f5c", "#456f7c"]
def books(p, r, x0, x1, base, h):
    x = x0
    while x < x1 - 8:
        if r.random() < .1: x += r.randint(8, 18); continue
        if r.random() < .1 and x < x1 - 70:   # 寝かせて積んだ本
            for i in range(r.randint(2, 4)): w = r.randint(46, 62); c = r.choice(COL); p.rect(x + r.randint(0, 5), base - 12 * (i + 1), w, 11.4, p.lin(tone(c, .35), (.4, c), tone(c, -.5)), 2); p.rect(x + w - 6, base - 12 * (i + 1) + 2, 8, 7.4, p.lin("#fbf2da", "#b7a582"), 1)
            x += 70; continue
        w = r.choice((10, 12, 14, 17, 20)); hh = h * r.uniform(.72, .96); c = r.choice(COL)
        if x + w > x1: break
        p.path(f"M{x} {base}V{base-hh+2:.1f}Q{x+w/2} {base-hh-2:.1f} {x+w-.8} {base-hh+2:.1f}V{base}Z", p.lin(tone(c, -.55), (.3, tone(c, .3)), (.6, tone(c, -.05)), tone(c, -.6), x=1, y=0)); [p.rect(x, base - hh * k, w - .8, 2, p.lin(tone(GOLD, .5), tone(GOLD, -.4))) for k in (.86, .8, .16)]
        if w > 13: p.path(r.choice((star, moon))(x + w / 2, base - hh * .5, w * .28), gold(p))
        x += w
def shelfcase(p, r, x0, x1, top, n, step):
    p.rect(x0, top, x1 - x0, n * step + 26, p.lin("#1d120d", (.5, "#2a1a12"), "#150c08"))
    for i in range(n): b = top + (i + 1) * step; p.ell((x0 + x1) / 2, b - 30, (x1 - x0) * .5, 60, p.glow("#ffcf90", .16)); books(p, r, x0 + 14, x1 - 14, b, step * .8); p.rect(x0, b - step, x1 - x0, 20, p.lin((0, "#080403", .7), (1, "#080403", 0))); bands(p, x0, b, x1 - x0, ((3, .5, .2), (8, .1, -.25), (4, -.4, -.6)), WOOD)
    for x in (x0 - 12, x1 - 12): p.rect(x, top - 10, 24, n * step + 40, p.cyl(WOOD), 2); [p.rect(x - 3, y, 30, 6, gold(p, .8), 2) for y in (top + 6, top + n * step + 14)]
    bands(p, x0 - 22, top - 34, x1 - x0 + 44, ((5, .55, .2), (16, .12, -.2), (6, .35, -.1), (8, -.3, -.55)), WOOD, 2); [carved(p, x, top - 13, .36) for x in range(int(x0) + 30, int(x1), 60)]
def lamp(p, x, y, s=1):
    p.open(f"translate({x} {y}) scale({s})"); p.ell(0, 40, 210, 170, p.glow("#ffd890", .42)); p.rect(-1.6, -300, 3.2, 302, gold(p)); p.path("M-10 0H10L16 12H-16Z", gold(p)); p.path("M-16 12H16Q34 22 52 58Q0 70 -52 58Q-34 22 -16 12Z", p.lin("#3f7a5e", (.5, "#2a5a46"), "#12332a", x=.4)); p.path("M-52 58Q0 70 52 58V62Q0 75 -52 62Z", gold(p, 1, .3)); p.ell(0, 63, 32, 9, p.rad("#ffffff", (.5, "#fff0b8"), (1, "#ffd070", .4), cx=.5, cy=.4, r=.6)); p.close()
def press(p, x, y, s):   # 締め機：鉄の門形の枠・ねじ棒・大きな輪・本をはさむ板
    p.open(f"translate({x} {y}) scale({s})"); f = IRON; m = metal(p, GOLD); p.shadow(0, 2, 120, 10); i = p.lin(tone(f, .5), (.4, f), tone(f, -.6), x=.4)
    p.path("M-108 0V-16Q-100 -26 -84 -26H84Q100 -26 108 -16V0Z", i); p.rect(-78, -34, 156, 10, p.lin(tone(f, .6), tone(f, -.3)), 2)
    for k, c in enumerate(("#8f4a4c", "#4a6a96", "#4f7a5c")): p.rect(-56 + k * 3, -34 - 15 * (k + 1), 112 - k * 5, 14.4, p.lin(tone(c, .4), (.4, c), tone(c, -.5)), 3); p.rect(46 - k * 3, -34 - 15 * (k + 1) + 2.4, 10, 9.4, p.lin("#fff6e0", "#b7a582"), 1)
    p.rect(-72, -92, 144, 13, p.lin(tone(f, .6), (.4, f), tone(f, -.6)), 3); p.path("M-26 -92Q-20 -106 -9 -108H9Q20 -106 26 -92Z", i); p.rect(-8, -190, 16, 84, p.cyl("#8d93a8")); [p.rect(-9, -186 + q * 7, 18, 2.4, p.lin("#d8dcec", "#4c5268")) for q in range(11)]
    p.path("M-96 -22V-120Q-96 -166 -46 -172H46Q96 -166 96 -120V-22H76V-116Q76 -146 40 -150H-40Q-76 -146 -76 -116V-22Z", i); p.path(star(0, -160, 9), m); [p.path(moon(q, -92, 7), m) for q in (-86, 86)]
    p.path("".join(f"M{-a} -204a{a} {b} 0 1 0 {2*a} 0a{a} {b} 0 1 0 {-2*a} 0Z" for a, b in ((92, 20), (78, 13))), m, 'fill-rule="evenodd"'); [p.rect(-80, -206.5, 160, 5, m, 2, f'transform="rotate({q} 0 -204)"') for q in (0, 9, -9)]; p.ell(0, -204, 14, 8, p.ball(GOLD)); p.close()
def frame(p, x, y, s):   # かがり台：2本のねじ柱と横木、張った糸、とじかけの本
    p.open(f"translate({x} {y}) scale({s})"); p.shadow(0, 2, 130, 9); bands(p, -120, -16, 240, ((4, .5, .2), (12, .1, -.4)), WOOD, 2)
    for q in (-100, 100): p.rect(q - 6, -170, 12, 156, p.cyl(WOOD), 2); [p.rect(q - 7, -164 + k * 6, 14, 1.8, p.lin((0, "#2a160c", .6), (1, "#2a160c", .2))) for k in range(14)]; p.ell(q, -174, 9, 9, p.ball(WOOD))
    p.rect(-116, -138, 232, 13, p.lin(tone(WOOD, .5), (.4, WOOD), tone(WOOD, -.5)), 5)
    for q in (-44, -14, 14, 44): p.rect(q - 1, -126, 2, 112, p.lin("#fff6dc", "#b79f6c"))
    for k in range(6): p.rect(-66 + (k % 2) * 2, -16 - 6 * (k + 1), 132, 5.4, p.lin("#fffaf0", (.5, "#eadfc4"), "#b7a27a"), 2)
    p.close()

def room():
    W, H = 2000, 1100; p = P(W, H, "dr"); r = random.Random(21)
    p.rect(0, 0, W, 860, p.lin("#0d1236", (.35, "#1c2560"), (.8, "#2a3676"), "#202a62")); [p.rect(k * 80, 0, 80, 860, p.lin((0, "#93a2ee", .01), (.5, "#93a2ee", .09), (1, "#93a2ee", .01), x=1, y=0)) for k in range(25)]
    a, b = p.lin((0, "#c4ceff", .34), (1, "#7583d4", .16)), p.lin((0, "#8a98e6", .26), (1, "#4a58ac", .12))
    for i in range(9):
        for k in range(21): x, y = k * 100 + (50 if i % 2 else 0), 120 + i * 84; sprig(p, x, y, .95, a, b) if (i + k) % 2 else p.path(moon(x, y - 14, 11), p.lin((0, "#f5e3a4", .5), (1, "#c9a558", .22)))
    # まん中上：アーチの大窓（月夜）
    A = lambda g: f"M{700+g} 640V{250+g}Q{700+g} {70+g} 1000 {22+g}Q{1300-g} {70+g} {1300-g} {250+g}V640Z"
    for g, u, d in ((0, .4, -.3), (8, -.4, -.1), (15, .3, -.4)): p.path(A(g), p.lin(tone(WOOD, u), tone(WOOD, d), x=.4))
    p.path(A(24), gold(p)); p.path(A(30), p.lin("#141a52", (.5, "#3a4aa4"), "#8f8fd8")); p.d.append(f'<clipPath id="dw"><path d="{A(30)}"/></clipPath>'); p.o.append('<g clip-path="url(#dw)">')
    for _ in range(90): p.ell(r.uniform(720, 1280), r.uniform(60, 440), *(2 * [r.uniform(.7, 2)]), "#fff8dc", f'opacity="{r.uniform(.3,.95):.2f}"')
    p.ell(1080, 200, 230, 200, p.glow("#ffeeb8", .6)); p.path(moon(1070, 204, 66), p.lin("#fffdf0", (.5, "#ffe9ae"), "#e2ac60")); [(p.ell(x, y, q * 3, q * 3, p.glow("#fff0b8", .5)), p.path(star(x, y, q, 1.2), p.lin("#ffffff", "#f4d694"))) for x, y, q in ((840, 170, 13), (930, 100, 9), (1190, 120, 10), (800, 290, 9), (1130, 204, 14))]
    for y, c in ((470, "#5a66b8"), (520, "#3a468e"), (575, "#222a62")): p.path(f"M700 700V{y}" + "".join(f"Q{745+i*100} {y-r.uniform(20,46):.0f} {800+i*100} {y}" for i in range(7)) + "V700Z", p.lin(tone(c, .2), tone(c, -.3)))
    for x in (850, 1000, 1150): p.rect(x - 6, 20, 12, 640, p.cyl(WOOD))
    for y in (250, 440): p.rect(700, y, 600, 11, p.lin(tone(WOOD, .45), tone(WOOD, -.45)))
    p.o.append("</g>"); bands(p, 676, 630, 648, ((6, .6, .25), (16, .16, -.2), (8, -.3, -.55)), WOOD, 2); p.path(star(1000, 30, 22, 1.3), gold(p)); p.ell(1000, 420, 520, 420, p.glow("#aab4ff", .2))
    # 天井の梁・左右の本棚・ランプ
    shelfcase(p, r, 40, 380, 120, 4, 150); shelfcase(p, r, 1620, 1960, 120, 4, 150)
    for q, x in ((1, 540), (-1, 1460)):   # 壁の飾り：とじ糸の巻きと、標本の表紙
        p.rect(x - 74, 214, 148, 200, p.lin((0, "#04061a", .5), (1, "#04061a", .2)), 8); p.rect(x - 78, 204, 156, 200, gold(p, .7), 4); p.rect(x - 68, 214, 136, 180, p.lin("#f6eed8", "#cdbd94"), 2); c = ("#4a6a96", "#8f4a4c")[q < 0]; p.rect(x - 44, 236, 88, 126, p.lin(tone(c, .35), (.5, c), tone(c, -.5), x=.6), 5); p.rect(x - 44, 236, 13, 126, p.lin((0, "#000000", .4), (1, "#ffffff", .1), x=1, y=0)); p.path((moon if q > 0 else star5)(x + 5, 288, 21), gold(p)); p.rect(x - 24, 330, 58, 4, gold(p)); p.rect(x - 14, 340, 38, 3, gold(p))
    bands(p, 0, 0, W, ((26, -.1, .1), (8, .4, -.1), (12, -.3, -.6)), WOOD); [carved(p, x, 24, .55) for x in range(40, W, 80)]; p.rect(0, 46, W, 60, p.lin((0, "#04051a", .6), (1, "#04051a", 0)))
    lamp(p, 480, 96, 1.05); lamp(p, 1520, 96, 1.05)
    # 腰板と作業台
    p.rect(0, 740, W, 160, p.lin(tone(DARK, .1), tone(DARK, -.3))); bands(p, 0, 722, W, ((5, .5, .2), (12, .12, -.2), (5, -.4, -.3)), WOOD); [panel(p, 8 + k * 125, 754, 109, 120, DARK) for k in range(16)]
    p.rect(0, 890, W, 210, p.lin("#7a5038", (.3, "#64402c"), "#2c1a12"))
    for i, (y, h) in enumerate(((902, 40), (943, 50), (994, 60), (1055, 50))): [p.rect((k * 420 + i * 170) % 2400 - 400, y, 417, h - 2, p.lin(tone("#7a5038", r.uniform(-.05, .2)), tone("#7a5038", r.uniform(-.45, -.25)), x=.1), 2) for k in range(7)]
    bands(p, 0, 884, W, ((5, .62, .3), (12, .2, -.1), (4, -.3, -.4)), WOOD); [p.ell(x, 900, 420, 60, p.glow("#ffd890", .34)) for x in (480, 1520)]
    press(p, 200, 892, 1.08); frame(p, 1790, 892, 1.02)
    for x, c in ((420, "#8f4a4c"), (470, "#d6b062"), (516, "#4f7a5c")): p.shadow(x, 893, 24, 5); p.rect(x - 15, 850, 30, 40, p.lin(tone(c, -.5), (.35, tone(c, .4)), (.6, c), tone(c, -.55), x=1, y=0), 4); [p.rect(x - 15, 854 + q * 5, 30, 1.6, p.lin((0, "#ffffff", .3), (1, "#000000", .2))) for q in range(7)]; [p.rect(x - 19, y, 38, 6, p.lin(tone(WOOD, .5), tone(WOOD, -.4)), 2) for y in (846, 888)]
    p.shadow(1560, 893, 70, 6); [p.rect(1500 + i * 3, 878 - i * 12, 116 - i * 6, 11.4, p.lin("#fffaf0", (.5, "#efe4c8"), "#b7a27a"), 2) for i in range(4)]
    p.rect(0, 0, W, H, p.rad((.4, "#05071c", 0), (1, "#05071c", .62), cx=.5, cy=.42, r=.78)); return p
if __name__ == "__main__":
    f = OUT + "donate_room.svg"; open(f, "w", encoding="utf8").write(room().svg()); print(os.path.getsize(f) // 1024, "KB")
