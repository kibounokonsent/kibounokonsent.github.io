"""窓の前の天球儀と書き物机を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_study.py → rasterize.js orrery desk）
天球儀は、木のろくろ台から出た腕が水平の輪を支え、その中に子午線の輪と黄道の帯がおさまる、昔の本物の組みかたにならった。枠線なし（paint.py）
・天球儀のまん中（185.6, 138）と輪の大きさは、館内で回る2つの星（index.html の drawOrrery）に合わせてあるので、変えないこと
・机の天板の高さ（y=216）とランプ（514, 70）も、本や光の位置に合わせてある"""
import os, math, random
from paint import *
from make_furniture import star, moon
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/")
TH = {"main": ("parts/", "#96694a", "#dcb668", "#ffe9a8", "#3d58b0", "#5b6fc4"), "east": ("themes/east/", "#86463a", "#e6b765", "#ffdc94", "#a8424c", "#c86a4a"), "west": ("themes/west/", "#5f6c88", "#cdd2e2", "#f0ecff", "#5a4fa8", "#8a7ac8"), "annex": ("themes/annex/", "#86603f", "#d9bd72", "#fff0b4", "#2f7a5c", "#5a9a6a")}
CX, CY = 185.6, 138; EO = 'fill-rule="evenodd"'
def turned(p, x, prof, w):   # ろくろ引き：(y, 半径) の並びをなめらかにつなぐ
    L = [(x - r, y) for y, r in prof]; Q = [(x + r, y) for y, r in prof][::-1]
    c = lambda A: "".join(f"C{A[i][0]:.1f} {(A[i][1]+A[i+1][1])/2:.1f} {A[i+1][0]:.1f} {(A[i][1]+A[i+1][1])/2:.1f} {A[i+1][0]:.1f} {A[i+1][1]:.1f}" for i in range(len(A) - 1))
    p.path(f"M{L[0][0]:.1f} {L[0][1]}" + c(L) + f"L{Q[0][0]:.1f} {Q[0][1]}" + c(Q) + "Z", p.cyl(w))
def metal(p, g, x=1, y=.15): return p.lin(tone(g, -.5), (.16, tone(g, .15)), (.34, tone(g, .7)), (.55, g), (.8, tone(g, -.35)), tone(g, .1), x=x, y=y)

def orrery(th, hexa=False):
    _, w, g, lamp, c1, c2 = TH[th]; p = P(371.17, 537.25, "o"); m, dk = metal(p, g), p.lin(tone(g, -.62), (.5, tone(g, -.3)), tone(g, -.65), x=1, y=0)
    if hexa: V = lambda r, k=1, o=30: [(r * math.cos(math.radians(o + i * 60)), r * k * math.sin(math.radians(o + i * 60))) for i in range(6)]
    def half(rx, ry, t, front, f, h=0):   # 輪の手前半分／奥半分（h は帯の幅）
        if hexa:
            a = [(rx * math.cos(math.radians(i * 60)), ry * 1.12 * math.sin(math.radians(i * 60))) for i in (range(0, 4) if front else range(3, 7))]; k = 1 - t / rx
            if h: p.path("M" + "L".join(f"{x:.1f} {y-h/2:.1f}" for x, y in a) + "L" + "L".join(f"{x:.1f} {y+h/2:.1f}" for x, y in a[::-1]) + "Z", f)
            else: p.path("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in a) + "L" + "L".join(f"{x*k:.1f} {y*k:.1f}" for x, y in a[::-1]) + "Z", f)
            return
        s = 0 if front else 1
        if h: p.path(f"M{-rx} {-h/2}A{rx} {ry} 0 0 {s} {rx} {-h/2}V{h/2}A{rx} {ry} 0 0 {1-s} {-rx} {h/2}Z", f)
        else: p.path(f"M{-rx} 0A{rx} {ry} 0 0 {s} {rx} 0H{rx-t}A{rx-t} {ry-t*.62:.1f} 0 0 {1-s} {-rx+t} 0Z", f)
    def ringv(r0, r1, f):   # 正面から見た輪（子午線）
        if hexa: q = lambda r: "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in V(r)) + "Z"; p.path(q(r1) + q(r0), f, EO)
        else: p.path("".join(f"M{-r} 0a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z" for r in (r1, r0)), f, EO)
    p.shadow(CX, 527, 104, 9)
    # 台：丸い台座・ろくろ引きの柱
    for y, h, a, u, d in ((508, 15, 92, .1, -.55), (500, 9, 98, .5, -.05), (484, 16, 78, .16, -.4), (478, 7, 82, .55, 0)): p.rect(CX - a, y, 2 * a, h, p.lin(tone(w, -.55), (.2, tone(w, u * .4)), (.38, tone(w, u + .12)), (.62, tone(w, -.05)), tone(w, -.62), x=1, y=0), 4)
    for x in (-74, 74): p.ell(CX + x, 524, 15, 9, p.ball(w, .3))
    for i in range(5): x = (i - 2) * 30; p.path(star(CX + x, 492, 6 - abs(i - 2) * .7), p.lin(tone(g, .6), tone(g, -.35)))
    turned(p, CX, ((480, 40), (468, 34), (460, 16), (450, 20), (436, 30), (418, 27), (398, 13), (388, 11)), w); turned(p, CX, ((390, 11), (384, 18), (377, 18), (371, 9), (352, 8), (330, 12), (318, 17), (308, 10)), w)
    for y, r in ((388, 20), (377, 19), (460, 21), (310, 17)): p.rect(CX - r, y - 3, 2 * r, 6.5, m, 3)
    p.path(f"M{CX-26} 296H{CX+26}Q{CX+22} 312 {CX+9} 314H{CX-9}Q{CX-22} 312 {CX-26} 296Z", m); p.ell(CX, 296, 26, 5, p.lin(tone(g, .6), tone(g, -.2)))
    # 水平の輪を支える、4分の1の弧（奥の2本は暗く）
    def arm(e, k, f):
        a, b = CX + e, 148 + k; p.path(f"M{CX+(5 if e>0 else -5)} 300C{CX+e*.62:.1f} 296 {a:.1f} {b+92:.1f} {a:.1f} {b}h{-9 if e>0 else 9}C{a-(9 if e>0 else -9):.1f} {b+82:.1f} {CX+e*.54:.1f} 284 {CX} 288Z", f)
    arm(-96, -40, dk); arm(96, -40, dk)
    p.ell(CX, CY, 118, 118, p.glow(lamp, .62)); p.open(f"translate({CX} {CY})")
    # 奥がわ
    half(181, 54, 13, False, dk); p.open("rotate(-23.5)"); half(108, 34, 0, False, dk, 15)
    for y, r in ((-62, 88), (62, 88)): p.open(f"translate(0 {y})"); half(r, r * .2, 5, False, dk); p.close()
    p.rect(-2.4, -132, 4.8, 264, m, 2); p.close()
    # 中心の星
    p.ell(0, 0, 66, 66, p.glow(lamp, .95)); 
    for i in range(16): p.path(f"M-4 -26Q{3 if i%2 else 0} -34 0 {-46 if i%2 else -40}Q5 -34 4 -26Z", p.lin("#fff6d0", tone(g, .1)), f'transform="rotate({i*22.5})"')
    p.ell(0, 0, 29, 29, p.rad("#ffffff", (.34, lamp), (.72, g), tone(g, -.4), cx=.36, cy=.3, r=.8)); p.ell(-9, -11, 10, 7, p.glow("#ffffff", .9))
    # 手前がわ：回帰線・黄道の帯・子午線・水平の輪
    p.open("rotate(-23.5)")
    for y, r in ((-62, 88), (62, 88)): p.open(f"translate(0 {y})"); half(r, r * .2, 5, True, m); p.close()
    half(108, 34, 0, True, m, 16); half(108, 34, 0, True, p.lin(tone(c1, -.35), (.4, tone(c1, .3)), tone(c1, -.4), x=1, y=.1), 9)
    for i in range(1, 12): t = math.pi * i / 12; x, y = 108 * math.cos(t), (34 * 1.0) * math.sin(t); (p.path((star if i % 2 else moon)(x, y, 3.6), p.lin("#fffbe6", tone(g, .3))) if not hexa else p.ell(x, min(y * 1.06, 33), 1.8, 1.8, "#fff4d0"))
    p.close()
    ringv(113, 127, p.lin(tone(g, .7), (.3, g), (.5, tone(g, -.4)), (.7, tone(g, .4)), tone(g, -.5), x=.8)); ringv(117, 122, p.lin(tone(g, -.4), (.5, tone(g, .5)), tone(g, -.3), x=.8))
    if not hexa: [p.rect(-.8, -121.5, 1.6, 4 if i % 3 else 7, tone(g, -.55), .5, f'transform="rotate({i*10})"') for i in range(36)]
    p.path(star(0, -133, 13, 1.2), p.lin("#ffffff", (.5, tone(g, .5)), tone(g, -.2))); p.close()
    arm(-172, 0, m); arm(172, 0, m); p.open(f"translate({CX} {CY})")
    half(183, 56, 0, True, p.lin(tone(g, -.6), (.3, tone(g, -.1)), (.45, tone(g, .2)), (.7, tone(g, -.25)), tone(g, -.62), x=1, y=0), 9); p.open("translate(0 -4)"); half(183, 56, 15, True, m)
    if not hexa: [p.ell(175 * math.cos(t), 51 * math.sin(t), 2.2, 1.4, p.ball(c2, .5)) for t in [math.pi * i / 14 for i in range(1, 14)]]
    p.close(); [p.ell(x, 0, 6, 6, p.ball(g, .8)) for x in (-178, 178)]; p.close(); return p

def desk(th):
    _, w, g, lamp, c1, c2 = TH[th]; p = P(716.5, 505, "d", -8); r = random.Random(4); p.open("translate(0 8)"); p.d.clear(); m = metal(p, g)
    p.shadow(346, 488, 350, 8)
    leg = ((290, 15), (300, 15), (306, 9), (314, 14), (322, 9), (350, 17), (392, 13), (428, 8), (436, 13), (444, 8), (456, 11), (470, 13), (484, 9))
    for x in (92, 600): p.open(f"translate({x} 0)"); turned(p, 0, leg, tone(w, -.5)); p.close()
    for a, b in ((60, 632),): p.rect(a, 440, b - a, 9, p.lin(tone(w, -.05), tone(w, -.6)), 4)
    p.path("M296 440Q300 404 330 396L346 372L362 396Q392 404 396 440H378Q374 416 346 412Q318 416 314 440Z", p.lin(tone(w, .3), (.5, w), tone(w, -.45), x=.4)); p.path(moon(344, 426, 11), m)
    for x in (32, 660): p.open(f"translate({x} 0)"); turned(p, 0, leg, w); [p.rect(-15, y, 30, 5, m, 2.5) for y in (311, 433)]; p.ell(0, 484, 13, 7, p.ball(g)); p.close()
    # 引き出しのついた幕板
    p.rect(12, 236, 668, 60, p.lin(tone(w, .06), (.5, tone(w, -.12)), tone(w, -.5)), 3); p.rect(12, 236, 668, 15, p.lin((0, "#0c0408", .55), (1, "#0c0408", 0)))
    for x, ww in ((52, 178), (248, 196), (462, 178)):
        p.rect(x, 246, ww, 42, p.lin(tone(w, -.55), tone(w, .25), x=.3), 5); p.rect(x + 3, 249, ww - 6, 36, p.lin(tone(w, .36), (.3, tone(w, .08)), tone(w, -.3), x=.4), 4); p.rect(x + 11, 256, ww - 22, 22, p.lin(tone(w, -.3), (.5, tone(w, -.02)), tone(w, .2), x=.3), 3)
        for q in (x + ww * .3, x + ww * .7): p.path(star(q, 267, 9), m); p.ell(q, 267, 4, 4, p.ball(g, .8))
        p.path(moon(x + ww / 2 - 1, 267, 7), m)
    for x in (32, 660): p.rect(x - 16, 240, 32, 54, p.cyl(w), 3); p.path(star(x, 267, 9, 1.5), p.lin(tone(w, .6), tone(w, -.2)))
    for y, h, e, a, b in ((216, 5, 0, .6, .25), (221, 9, -3, .2, -.12), (230, 5, 4, -.35, -.5), (235, 4, 8, .25, -.2)): p.rect(-2 + e, y, 696 - 2 * e, h, p.lin(tone(w, a), tone(w, b)), 2.5)
    p.ell(514, 218, 150, 8, p.glow(lamp, .55))
    # 積んだ本
    for x, y, ww, h, c in ((22, 184, 152, 32, c1), (34, 153, 132, 31, "#7c3a52"), (26, 126, 124, 27, c2)):
        p.rect(x, y, ww, h, p.lin(tone(c, .42), (.35, c), tone(c, -.5)), 5); p.rect(x + ww - 14, y + 4, 14, h - 8, p.lin("#d8cba8", (.4, "#fff8e4"), "#a89878"), 2); [p.rect(x + q, y, 5, h, p.lin(tone(g, .5), tone(g, -.4))) for q in (15, 26, ww - 34)]; p.path(star(x + ww / 2 - 6, y + h / 2, 7), m)
    # ひらいた本と羽ペン
    p.path("M222 214Q226 196 246 194L334 206L422 194Q442 196 446 214Z", p.lin(tone(c1, .2), tone(c1, -.5)))
    for s in (-1, 1): p.path(f"M334 206C{334+s*30} 186 {334+s*70} 184 {334+s*100} 192L{334+s*104} 204C{334+s*70} 198 {334+s*34} 200 334 213Z", p.lin("#fffaf0", (.6, "#efe3c6"), "#c8b48e", x=s * .2 + .3)); [p.path(f"M{334+s*24} {194+i*3.6-i*.4:.1f}Q{334+s*56} {187+i*3.6:.1f} {334+s*90} {191+i*3.4:.1f}v1.300Q{334+s*56} {188.4+i*3.6:.1f} {334+s*24} {195.4+i*3.6-i*.4:.1f}Z", "#a8977a", 'opacity=".55"') for i in range(3)]
    p.path("M436 206Q440 190 452 190H462Q474 190 478 206Q480 216 474 216H440Q434 216 436 206Z", p.lin(tone(c1, .5), (.4, c1), tone(c1, -.6), x=.6)); p.rect(446, 184, 22, 8, m, 3)
    p.path("M455 188Q440 130 404 92Q398 130 424 158Q440 176 455 188Z", p.lin("#ffffff", (.5, tone(c2, .6)), tone(c2, .1), x=.7)); p.path("M457 188Q438 132 404 92Q430 132 454 189Z", p.lin("#ffffff", tone(g, .3)))
    # ランプ：花びら形のガラスのかさ
    p.ell(514, 210, 34, 7, m); turned(p, 514, ((210, 24), (202, 12), (190, 7), (170, 9), (160, 5), (118, 4)), g); p.ell(514, 74, 88, 74, p.glow(lamp, .75))
    p.path("M484 24H544Q560 66 588 100Q576 114 563 104Q550 118 538 106Q526 118 514 107Q502 118 490 106Q478 118 465 104Q452 114 440 100Q468 66 484 24Z", p.lin(tone(lamp, .5), (.45, lamp), (1, tone(g, -.12))))
    for i in range(6): a, b = 484 + i * 10, 440 + i * 24.7; p.path(f"M{a} 24H{a+10}Q{(a+b)/2+16:.1f} 70 {b+24.7:.1f} 101Q{b+12:.1f} 114 {b:.1f} 101Q{(a+b)/2+4:.1f} 70 {a} 24Z", p.lin((0, "#b06a30", .34), (.5, "#ffffff", .2), (1, "#b06a30", .3), x=1, y=0))
    p.path("M484 20H544L540 30H488Z", m); p.ell(514, 14, 8, 8, p.ball(g, .8)); p.close(); return p

if __name__ == "__main__":
    for th in TH:
        for n, q in (("orrery", orrery(th)), ("desk", desk(th))): open(R + TH[th][0] + n + ".svg", "w", encoding="utf8").write(q.svg() if n == "orrery" else q.svg().replace('viewBox="-8 0 ', 'viewBox="-8 0 ')); print(th, n)
    q = orrery("east", True); open(R + "parts/orrery_hex.svg", "w", encoding="utf8").write(q.svg())
