"""月・太陽・星・葉の窓を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_window.py → rasterize.js window）
・ガラスの形（ARCH）と大きさは、館内の光や扉の位置と合わせてあるので、変えないこと
・枠線なし。鉛の線は描かず、花びら形のガラスを重ねて、色と明るさの差だけで1枚ずつを見せる
  （組みかたは実物のバラ窓：まん中の丸窓 → そのまわりの花びら → 先のとがったアーチ）"""
import math, os, random
from paint import *
from make_furniture import star, moon
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/")
CX, CY, BAR = 544, 544, 727
ARCH = "M346.8 822.8V550.8C346.8 442 412.5 376.700 544 355C675.500 376.700 741.200 442 741.200 550.8V822.8Z"
rad_ = math.radians
K = {
 "window": dict(wood="#8c6749", gold="#dcb668", glow="#fff4cf", sky=("#6f7fd0", "#3a4397", "#1a1c56"), deep=("#255a86", "#43358a", "#2c4694", "#5a3f92"), petal=("#4f86d8", "#8a68cc", "#3f9db4", "#6a5cc8"), tip=("#bfe0ff", "#e2ccff", "#c0f0ee", "#cfc8ff"), small=("#9fd4f0", "#c9b4f2"), night=("#4a5cb8", "#1b2160"), hill=("#3f5a9c", "#1b2458")),
 "window_celestial": dict(wood="#7a4436", gold="#e6b765", glow="#fff0c0", sky=("#ffe2a0", "#ef9f58", "#a8486a"), deep=("#8a4a52", "#3f6f74", "#7c3f66", "#a06a38"), petal=("#e0a24a", "#c8607a", "#5fa094", "#e07a52"), tip=("#fff0b8", "#ffd0cc", "#d4f4dc", "#ffdcae"), small=("#ffd98a", "#f4a88a"), night=("#9a5684", "#38204e"), hill=("#8a4468", "#3a1f40")),
 "window_star": dict(wood="#59678a", gold="#cfd6ea", glow="#f4f8ff", sky=("#e6efff", "#8ea9ea", "#3c4ca6"), deep=("#2f4c9c", "#51489c", "#2a438c", "#4467ac"), petal=("#6f94e4", "#9a88dc", "#5f86d2", "#7cb0dc"), tip=("#eaf3ff", "#efe6ff", "#d8e6ff", "#dff6ff"), small=("#dce8ff", "#d2c6fa"), night=("#4a62bc", "#161d58"), hill=("#38509a", "#182352")),
 "window_annex": dict(wood="#7c6a45", gold="#d8bf74", glow="#fbffe0", sky=("#8fc4a8", "#3a7a74", "#143c4a"), deep=("#22605a", "#3c6a48", "#1f5560", "#4c6e40"), petal=("#4f9c7c", "#8fae5c", "#3a8a94", "#6aa66a"), tip=("#ccf4dc", "#f2f4bc", "#c6eef6", "#e0f6c0"), small=("#b8e4b0", "#a0d8d0"), night=("#35706e", "#123240"), hill=("#3a6e58", "#12342f")),
 "window_leaf": dict(wood="#7c6a45", gold="#d8bf74", glow="#f8ffd8", sky=("#eef6c0", "#92bd78", "#2f6a58"), deep=("#2a6452", "#44743e", "#235a60", "#5c7436"), petal=("#5fa468", "#a9b452", "#3f9484", "#7fae52"), tip=("#dcf6c4", "#f6f2b4", "#c6f2e2", "#ecf6b4"), small=("#cfe89a", "#a4d8c0"), night=("#3f7a78", "#14363e"), hill=("#3d7556", "#143830")),
}
def petal(r0, r1, w0, w1, g=0):
    """中心から外へのびる花びら（先はとがったアーチ）。g だけ内側に小さくする"""
    a, b, m = r0 + g, r1 - g * 1.5, r0 + (r1 - r0) * .52; w0, w1 = max(w0 - g, .6), w1 - g
    return f"M{-w0:.1f} {-a:.1f}C{-w0*1.1:.1f} {-(a+m)/2:.1f} {-w1:.1f} {-(m-8):.1f} {-w1:.1f} {-m-4:.1f}C{-w1:.1f} {-(m+(b-m)*.62):.1f} {-w1*.34:.1f} {-(b-(b-m)*.16):.1f} 0 {-b:.1f}C{w1*.34:.1f} {-(b-(b-m)*.16):.1f} {w1:.1f} {-(m+(b-m)*.62):.1f} {w1:.1f} {-m-4:.1f}C{w1:.1f} {-(m-8):.1f} {w0*1.1:.1f} {-(a+m)/2:.1f} {w0:.1f} {-a:.1f}Q0 {-a-3:.1f} {-w0:.1f} {-a:.1f}Z"

class Win:
    def __init__(s, key): s.p = P(475, 560, "w", 300); s.k = K[key]; s.key = key; s.r = random.Random(key)
    def at(s, a, t=""): return f'transform="translate({CX} {CY}) rotate({a:g}){t}"'
    def ring(s, r0, r1, f): s.p.path("".join(f"M{CX-r} {CY}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z" for r in (r1, r0)), f, 'fill-rule="evenodd"')
    def petals(s, n, off, r0, r1, w0, w1, cols, tips, shine=.4):
        p = s.p
        for i in range(n):
            c, t, at = cols[i % len(cols)], tips[i % len(tips)], s.at(off + i * 360 / n)
            p.path(petal(r0, r1, w0, w1), p.lin((0, tone(c, -.34)), (.36, tone(c, -.08)), (.72, mix(c, t, .22)), (1, mix(c, t, .72))), at)
            p.ell(-w1 * .22, -(r0 + (r1 - r0) * .56), w1 * .62, (r1 - r0) * .36, p.glow("#ffffff", shine), at)   # ガラスにたまる光
            m = r0 + (r1 - r0) * .52   # 片がわだけ暗くして、ふくらみを出す
            p.path(f"M0 {-r0}L0 {-r1}C{w1*.34:.1f} {-(r1-(r1-m)*.16):.1f} {w1} {-(m+(r1-m)*.62):.1f} {w1} {-m-4:.1f}C{w1} {-(m-8):.1f} {w0*1.1:.1f} {-(r0+m)/2:.1f} {w0} {-r0}Z", p.lin((0, tone(c, -.5), .1), (1, tone(c, -.6), .3), x=1, y=.25), at)
    def ball(s, x, y, r, c, halo=2.4):
        p = s.p; p.ell(x, y, r * halo, r * halo, p.glow(s.k["glow"], .5)); p.ell(x, y, r, r, p.rad(tone(c, .75), (.4, c), (1, tone(c, -.5)))); p.ell(x - r * .3, y - r * .36, r * .34, r * .24, p.glow("#ffffff", .95))
    def star(s, x, y, r, halo=2.6): p = s.p; p.ell(x, y, r * halo, r * halo, p.glow(s.k["glow"], .55)); p.path(star(x, y, r, 1.2), p.lin("#ffffff", (.55, s.k["glow"]), tone(s.k["gold"], .1), x=.4)); p.path(star(x, y, r * .5, 1), "#ffffff", 'opacity=".8"')

    def scene(s):
        p, k = s.p, s.k; RD = 113; a, b, c = k["sky"]
        p.d.append(f'<clipPath id="dc"><circle cx="{CX}" cy="{CY}" r="{RD}"/></clipPath>'); p.o.append('<g clip-path="url(#dc)">')
        cx, cy = (.36, .52) if s.key in ("window", "window_annex") else (.5, .5); p.ell(CX, CY, RD, RD, p.rad((0, a), (.42, b), (1, c), cx=cx, cy=cy, r=.72))
        for x, y, u, v, cc, o in ((600, 480, 70, 34, "#ffffff", .2), (480, 620, 80, 30, a, .34), (620, 600, 64, 40, k["petal"][1], .4), (470, 470, 60, 38, k["petal"][2], .32)): p.ell(x, y, u, v, p.glow(cc, o))
        for _ in range(34):
            q, z = s.r.uniform(0, 6.3), s.r.uniform(20, 108); p.ell(CX + math.cos(q) * z, CY + math.sin(q) * z, *(2 * [s.r.uniform(.6, 1.7)]), "#ffffff", f'opacity="{s.r.uniform(.35,.9):.2f}"')
        def cloud(y, amp, f):   # 月あかりの雲
            x = CX - 124; d = f"M{x} 670V{y}"
            while x < CX + 124: w = s.r.uniform(22, 44); h = s.r.uniform(.6, 1) * amp; d += f"C{x-3:.1f} {y-h:.1f} {x+w+3:.1f} {y-h:.1f} {x+w:.1f} {y:.1f}"; x += w
            p.path(d + "V670Z", f)
        if s.key in ("window", "window_annex"):
            cr = "M560.5 456.8A93 93 0 1 0 626.5 572.5A76 76 0 1 1 560.5 456.8Z"
            p.ell(532, 548, 150, 150, p.glow(k["glow"], .55))
            p.path(cr, p.lin("#fffdf0", (.4, "#ffefb8"), (.75, "#f8d98e"), "#eab46c", x=.35)); p.d.append(f'<clipPath id="cr"><path d="{cr}"/></clipPath>'); p.o.append('<g clip-path="url(#cr)">')
            for x, y, r in ((474, 556, 10), (500, 604, 13), (480, 520, 6), (542, 625, 8), (492, 578, 5), (572, 622, 5), (512, 486, 7), (462, 584, 5)): p.ell(x, y, r, r * .92, p.lin((0, "#c98a4c", .5), (.6, "#e6b566", .25), (1, "#fff8dc", .55), x=.5))
            p.ell(452, 500, 46, 80, p.glow("#ffffff", .7)); p.o.append("</g>")
            for q in ((588, 508, 15), (608, 552, 9), (627, 512, 6), (570, 560, 5)): s.star(*q)
            cloud(636, 22, p.lin((0, k["tip"][0], .7), (.3, k["petal"][3], .7), (1, c, .9))); cloud(650, 18, p.lin((0, k["tip"][1], .85), (.3, k["petal"][1], .8), (1, k["night"][1], .95)))
        elif s.key == "window_celestial":
            p.ell(CX, CY, 150, 150, p.glow("#fff6cc", .9))
            for i in range(16):
                L, w, f = ((108, 11, p.lin("#fff6cc", (.3, "#ffe9a0"), (1, "#f0a03c"))) if i % 2 == 0 else (88, 9, p.lin("#ffe0a0", (.4, "#f29a4c"), (1, "#c8503c"))))
                at = s.at(i * 22.5)
                if i % 2: p.path(f"M{-w} -48C{-w*1.6:.1f} {-L*.72:.1f} {w*.9} {-L*.74:.1f} 0 {-L}C{w*1.9:.1f} {-L*.74:.1f} {w*.4:.1f} {-L*.68:.1f} {w} -48Z", f, at)
                else: p.path(f"M{-w} -48L0 {-L}L{w} -48Z", f, at); p.path(f"M0 -48L0 {-L}L{w} -48Z", p.lin((0, "#c8602c", .1), (1, "#c8602c", .5), x=1, y=.2), at)
            p.ell(CX, CY, 60, 60, p.rad((.8, "#b84a34", .7), (1, "#b84a34", 0), cx=.5, cy=.5, r=.5)); p.ell(CX, CY, 52, 52, p.rad("#fffef0", (.45, "#ffe28a"), (.82, "#f4a742"), "#d8703a", cx=.4, cy=.36, r=.72))
            p.ell(526, 522, 20, 14, p.glow("#ffffff", .9))
        elif s.key == "window_star":
            p.ell(CX, CY, 140, 140, p.glow("#ffffff", .75))
            for L, w, off, c1, c2 in ((74, 26, 22.5, ("#ffffff", "#9fb4ee"), ("#a9b8f0", "#5a68b8")), (109, 30, 0, ("#ffffff", "#dfe8ff"), ("#c4d2fa", "#6f86d4"))):
                for i in range(8):
                    LL = L if (off or i % 2 == 0) else 84; at = s.at(i * 45 + off); bx, by = w * math.sin(rad_(22.5)), -w * math.cos(rad_(22.5))
                    p.path(f"M0 0L{-bx:.1f} {by:.1f}L0 {-LL}Z", p.lin(*c1), at); p.path(f"M0 0L{bx:.1f} {by:.1f}L0 {-LL}Z", p.lin(*c2), at)
            s.ball(CX, CY, 11, "#dfe6ff", 3.4)
        else:
            p.ell(CX, CY - 20, 140, 140, p.glow("#ffffe8", .95)); g = p.lin("#b98a5c", (.5, "#8a6240"), "#4c3626", x=1, y=0)
            for y, amp, f in ((636, 14, p.lin("#a9cf78", "#4c8a58")), (648, 10, p.lin("#6aa860", "#245a48"))): p.path(f"M420 670V{y}Q480 {y-amp} 544 {y-amp*.7}T670 {y}V670Z", f)
            p.path("M528 646Q538 626 537 596Q536 578 512 560L486 540L490 536L518 554Q532 562 538 566Q540 540 542 500H546Q548 540 550 562Q560 554 576 540L600 520L603 524L580 548Q556 570 554 592Q552 626 562 646Q545 638 528 646Z", g)
            G = (("#eaf6b4", "#9ccb6a", "#3f8458"), ("#d4f0c0", "#78b878", "#2c6e58"), ("#f6fac8", "#b9d670", "#5a9450"))
            for x, y, q, i in ((478, 534, 34, 1), (612, 520, 34, 1), (508, 498, 38, 0), (582, 488, 38, 1), (545, 470, 40, 2), (496, 556, 22, 0), (598, 550, 24, 0), (546, 520, 30, 0)):
                p.ell(x, y, q, q * .84, p.rad(G[i][0], (.45, G[i][1]), G[i][2], cx=.4, cy=.26, r=.82))
                for _ in range(9): a, z = s.r.uniform(0, 6.3), s.r.uniform(.2, .95) * q; lx, ly = x + math.cos(a) * z, y + math.sin(a) * z * .84; p.path("M0 7C-5 3 -5 -4 0 -9C5 -4 5 3 0 7Z", p.lin(G[(i + 2) % 3][0], (.6, G[i][1]), G[i][2]), f'transform="translate({lx:.1f} {ly:.1f}) rotate({s.r.randint(-70,70)})"')
            for x, y, q in ((470, 520, 7), (500, 484, 8), (545, 452, 8), (588, 474, 8), (622, 512, 7), (530, 506, 7), (566, 516, 7), (606, 548, 6), (490, 554, 6), (556, 480, 6), (520, 462, 6)):
                for i in range(5): p.o.append(f'<path transform="translate({x} {y}) rotate({i*72}) scale({q/7:.2f})" d="M0 0C-5 -2 -5 -8 0 -8.5C5 -8 5 -2 0 0Z" fill="{p.lin("#ffffff", (.6, "#fff8ec"), "#f0c8b8")}"/>')
                p.ell(x, y, q * .26, q * .26, p.ball("#f0c050"))
        p.ell(CX, CY, RD, RD, p.rad((.72, tone(c, -.4), 0), (1, tone(c, -.5), .6), cx=.5, cy=.5, r=.5)); p.o.append("</g>")

    def upper(s):
        p, k = s.p, s.k
        p.rect(340, 350, 410, 480, p.lin(tone(k["deep"][1], -.1), (.5, tone(k["deep"][2], -.3)), tone(k["deep"][0], -.5), x=.3))
        s.petals(16, 11.25, 138, 318, 16, 44, k["deep"], [mix(q, "#ffffff", .3) for q in k["deep"]], .2)
        s.petals(16, 0, 120, 190, 14, 28.5, k["petal"], k["tip"], .55)
        s.petals(16, 11.25, 118, 153, 5, 9.6, k["small"], [mix(q, "#ffffff", .7) for q in k["small"]], .6)
        for i in range(16):   # 花びらの先と先のあいだの、小さなガラス玉
            a = rad_(i * 22.5 + 11.25); x, y = CX + math.cos(a) * 180, CY + math.sin(a) * 180
            if y < BAR - 8: s.ball(x, y, 6.2 if i % 2 else 4.6, (k["gold"], k["tip"][i // 2 % 4])[i % 2])
        p.ell(CX, CY, 128, 128, p.rad((.86, "#0a0a34", .55), (1, "#0a0a34", 0), cx=.5, cy=.5, r=.5)); s.scene(); g = k["gold"]
        s.ring(110, 119, p.lin(tone(g, .7), (.3, g), (.55, tone(g, .35)), tone(g, -.45), x=.6)); s.ring(113.5, 116, p.lin(tone(g, -.35), tone(g, .55), x=.6))
        for i in range(16): a = rad_(i * 22.5); p.ell(CX + math.cos(a) * 114.6, CY + math.sin(a) * 114.6, 3, 3, p.ball(g, .8))

    def lower(s):   # 三つ葉形のアーチが7つならぶアーケード（小柱・柱頭つき）。夜空と丘は、アーチをまたいでつながる。手前は、クッションをのせた長いす
        p, k, n, x0, x1, y0, y1 = s.p, s.k, 7, 346.8, 741.2, BAR + 6, 822.8; w = (x1 - x0) / n; wd, g = k["wood"], k["gold"]; sp = y0 + 41
        def A(i, q):   # 三つ葉形：左右の小さな弧と、上の大きな弧
            x, a = x0 + w * (i + .5), 21.5 + q; return f"M{x-a:.1f} {y1}V{sp}C{x-a:.1f} {sp-13-q:.1f} {x-a*.72:.1f} {sp-19-q:.1f} {x-a*.44:.1f} {sp-15-q*.5:.1f}C{x-a*.74:.1f} {sp-27-q:.1f} {x-a*.3:.1f} {sp-36-q:.1f} {x:.1f} {sp-39-q:.1f}C{x+a*.3:.1f} {sp-36-q:.1f} {x+a*.74:.1f} {sp-27-q:.1f} {x+a*.44:.1f} {sp-15-q*.5:.1f}C{x+a*.72:.1f} {sp-19-q:.1f} {x+a:.1f} {sp-13-q:.1f} {x+a:.1f} {sp}V{y1}Z"
        p.rect(x0, BAR, x1 - x0, y1 - BAR, p.lin(tone(wd, .34), (.4, tone(wd, .04)), tone(wd, -.45), x=.1)); al = lambda q: "".join(A(i, q) for i in range(n))
        for q, a, b in ((4.6, .45, -.1), (3, -.4, -.5), (1.6, .3, -.35)): p.path(al(q), p.lin(tone(wd, a), tone(wd, b), x=.25))
        p.d.append(f'<clipPath id="lw"><path d="{al(0)}"/></clipPath>'); p.o.append('<g clip-path="url(#lw)">')
        a, b = k["night"]; p.rect(x0, y0, x1 - x0, y1 - y0, p.lin(b, (.55, a), mix(a, k["tip"][1], .6))); p.ell(CX, y1 - 14, 220, 46, p.glow(k["glow"], .6))
        for _ in range(60): p.ell(s.r.uniform(x0, x1), s.r.uniform(y0 + 4, y0 + 58), *(2 * [s.r.uniform(.4, 1.2)]), "#ffffff", f'opacity="{s.r.uniform(.4,.9):.2f}"')
        h1, h2 = k["hill"]
        for y, amp, ph, f in ((786, 11, 0, p.lin(mix(h1, a, .5), mix(h1, k["glow"], .1))), (797, 8, 1, p.lin(mix(h1, k["glow"], .12), h2)), (806, 6, 0, p.lin(h2, tone(h2, -.4)))):
            p.path(f"M{x0} {y1}V{y}" + "".join(f"Q{x0+w*(i+.5):.1f} {y-amp*(1.8 if (i+ph)%2 else -1):.1f} {x0+w*(i+1):.1f} {y}" for i in range(n)) + f"V{y1}Z", f)
        for i in range(n):   # とがった木立ち
            for q in range(3): x = x0 + w * (i + .2 + q * .3) + s.r.uniform(-3, 3); h = s.r.uniform(8, 17); p.path(f"M{x-3.6:.1f} 806Q{x-1:.1f} {806-h*.5:.1f} {x:.1f} {806-h:.1f}Q{x+1:.1f} {806-h*.5:.1f} {x+3.6:.1f} 806Z", p.lin(mix(h2, k["glow"], .18), tone(h2, -.3)))
        for i in range(n):
            x, y = x0 + w * (i + .5), y0 + (32 if i % 2 else 24)
            if s.key == "window_celestial" and i % 2 == 0: s.ball(x, y, 8, ("#efa850", "#6fc3d6", "#e2604e", "#b99ae0")[i // 2])
            else: s.star(x, y, 6.5 if i % 2 else 9.5)
        for i in range(n): x = x0 + w * i; p.rect(x + 5, y0, 15, 96, p.lin((0, "#07072c", .42), (1, "#07072c", 0), x=1, y=0))
        p.rect(x0, y0, x1 - x0, 14, p.lin((0, "#0a0a34", .5), (1, "#0a0a34", 0))); p.o.append("</g>")
        for i in range(n + 1):   # 小柱：台・胴・輪・葉の柱頭。上には、色ガラスの四つ葉
            x = x0 + w * i; p.rect(x - 3.6, sp + 2, 7.2, 54, p.cyl(tone(wd, .08))); p.rect(x - 5, sp + 22, 10, 3, p.lin(tone(g, .6), tone(g, -.3)), 1.5)
            p.path(f"M{x-4} {sp+5}Q{x-5} {sp-1} {x-9} {sp-5}H{x+9}Q{x+5} {sp-1} {x+4} {sp+5}Z", p.lin(tone(wd, .55), tone(wd, -.35), x=.4)); p.rect(x - 9.6, sp - 8, 19.2, 3.6, p.lin(tone(wd, .65), tone(wd, -.1)), 1)
            [p.path(f"M{x+d*2.4-2.6} {sp+4}Q{x+d*3.4-3} {sp-3} {x+d*4.4} {sp-4}Q{x+d*3+3} {sp-2} {x+d*2.4+1.4} {sp+4}Z", p.lin(tone(g, .5), tone(g, -.35))) for d in (-1, 0, 1)]
            if 0 < i < n:
                c = k["petal"][i % 4]; t = k["tip"][i % 4]; y = sp - 25; p.ell(x, y, 10.4, 10.4, p.lin(tone(wd, -.5), tone(wd, .35))); p.ell(x, y, 15, 15, p.glow(t, .45))
                for a_ in (0, 90, 180, 270): p.ell(0, -4.2, 3.9, 4.4, p.rad(mix(t, "#ffffff", .5), (.5, mix(c, t, .4)), tone(c, -.3)), f'transform="translate({x:.1f} {y:.1f}) rotate({a_})"')
                p.ell(x, y, 2, 2, p.ball(g, .8))
        # 長いす：ふくらんだクッションと、留めボタン
        c = k["petal"][1]; cw = (x1 - x0 + 8) / 6; p.rect(x0 - 4, y1 - 21, x1 - x0 + 8, 10, p.lin((0, "#05020c", 0), (1, "#05020c", .5)))
        for i in range(6):
            x = x0 - 4 + i * cw; p.path(f"M{x+1:.1f} {y1}Q{x-1.5:.1f} {y1-12} {x+6:.1f} {y1-13.5}Q{x+cw/2:.1f} {y1-18} {x+cw-6:.1f} {y1-13.5}Q{x+cw+1.5:.1f} {y1-12} {x+cw-1:.1f} {y1}Z", p.lin(mix(c, "#ffffff", .42), (.4, tone(c, -.12)), tone(c, -.62), x=.2)); p.ell(x + cw * .42, y1 - 11.6, cw * .3, 3, p.glow("#ffffff", .5)); p.rect(x + 3, y1 - 5.4, cw - 6, 1.8, p.lin(tone(g, .5), tone(g, -.3)), .9); p.path(star(x + cw / 2, y1 - 9, 4), p.lin(tone(g, .7), tone(g, -.1)))
        p.rect(342, BAR + 5, 404, 7, p.lin((0, "#05020c", .5), (1, "#05020c", 0)))   # 上下を分ける桟
        p.rect(342, BAR - 8, 404, 14, p.lin(tone(wd, .55), (.35, tone(wd, .1)), tone(wd, -.5))); p.rect(342, BAR - 4.4, 404, 3.4, p.lin(tone(g, .6), tone(g, -.3)))
        for i in range(n * 2 + 1): x = x0 + w * i / 2; (p.ell(x, BAR - 1.4, 5, 5, p.ball(g, .75)) if i % 2 == 0 else p.path(star(x, BAR - 1.4, 6), p.lin(tone(g, .7), tone(g, -.2))))

    def frame(s):
        p, k = s.p, s.k; wd, g = k["wood"], k["gold"]; p.d.append('<clipPath id="ab"><rect x="300" y="290" width="475" height="535"/></clipPath>'); p.o.append('<g clip-path="url(#ab)">')
        fr = lambda w, c: p.o.append(f'<path d="{ARCH}" fill="none" stroke="{c}" stroke-width="{w:.1f}" stroke-linejoin="round"/>')
        def band(a, b, c0, c1, n=9):
            for i in range(n + 1): fr(a + (b - a) * i / n, mix(c0, c1, i / n))
        band(66, 47, tone(wd, -.3), tone(wd, .4), 14); band(46, 32, tone(wd, -.38), tone(wd, .2), 12); band(31, 19, tone(g, -.3), tone(g, .55), 10); band(18, 8, tone(wd, -.3), tone(wd, -.6), 8)
        p.o.append("</g>")
        for x, y in ((356, 452), (396, 398), (464, 359), (624, 359), (692, 398), (732, 452)): x += -6 if x < CX else 6; p.ell(x, y - 3, 7.4, 7.4, p.lin(tone(wd, .3), tone(wd, -.5))); p.path(star(x, y - 3, 6), p.lin(tone(g, .7), tone(g, -.2)))
        for x in (311, 741): p.rect(x, 800, 36, 22, p.lin(tone(wd, .4), (.4, wd), tone(wd, -.45), x=.4), 2); p.rect(x - 2, 796, 40, 5, p.lin(tone(wd, .55), tone(wd, -.3)), 2); p.path(star(x + 18, 811, 7), p.lin(tone(g, .6), tone(g, -.35)))
    def sill(s):
        p, k = s.p, s.k; wd, g = k["wood"], k["gold"]
        p.rect(309, 822, 470, 6, p.lin(tone(wd, .6), tone(wd, .1)), 2); p.rect(311, 828, 466, 13, p.lin(tone(wd, .16), tone(wd, -.35)), 1); p.rect(311, 841, 466, 6, p.lin(tone(wd, -.35), tone(wd, -.65)), 2)
        for i in range(20): x = 322 + i * 23.4; p.rect(x - 9, 829.6, 18, 9.6, p.lin(tone(wd, -.42), tone(wd, .2), x=.3), 2); (p.path(star(x, 834.4, 4.8), p.lin(tone(g, .7), tone(g, -.3))) if i % 2 else p.path(moon(x, 834.4, 3.6), p.lin(tone(g, .6), tone(g, -.2))))
        p.path("M526 341Q540 334 544 316Q548 334 562 341Z", p.lin(tone(wd, .5), tone(wd, -.3))); s.star(544, 313, 17, 1.3)
    def draw(s):
        p = s.p; s.frame(); p.d.append(f'<clipPath id="ar"><path d="{ARCH}"/></clipPath><clipPath id="up"><rect x="340" y="340" width="410" height="{BAR-340}"/></clipPath>')
        p.o.append('<g clip-path="url(#ar)"><g clip-path="url(#up)">'); s.upper(); p.o.append("</g>"); s.lower()
        for i in range(8): p.o.append(f'<path d="{ARCH}" fill="none" stroke="#06062a" stroke-opacity=".09" stroke-width="{4+i*4}"/>')   # 枠が落とす、やわらかい影
        p.o.append("</g>"); s.sill(); return p.svg().replace('viewBox="300 0 475 560"', 'viewBox="300 290 475 560"')
if __name__ == "__main__":
    for key in K:
        svg = Win(key).draw(); outs = {"window_star": ["parts/window_star", "themes/west/window_star"], "window_annex": ["themes/annex/window"]}.get(key, ["parts/" + key])
        for o in outs: open(R + o + ".svg", "w", encoding="utf8").write(svg)
        print(key, len(svg) // 1024, "KB")
