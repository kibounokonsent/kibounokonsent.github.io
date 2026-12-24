"""赤い月の間と、そこへの廊下を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_redmoon.py → rasterize.js kaneru/red_）
red_room … 部屋（1600×1000。窓の穴は透けていて、うしろに月と城が見える） / red_corridor … 廊下（2140×1000） / red_door … 扉 / red_candelabra … 燭台
黒い石・黒檀・ビロード・古い銀。光は赤い月だけなので、明るい面はどれも月のほうを向いた面。枠線なし（paint.py）"""
import os, math, random
from paint import *
from make_furniture import star
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "kaneru/")
STONE, EBON, VELV, SILV, MOON = "#2a1c25", "#22151c", "#6a0f20", "#8d8590", "#ff4a5e"
def lit(c, l): return mix(c, MOON, l) if l > 0 else mix(c, "#050207", -l)   # 明るい側＝赤い月の光、暗い側＝黒
def lancet(x, y, w, b, g=0): x, y, w, b = x + g, y + g * 1.3, w - 2 * g, b - g; s = y + (b - y) * .3; return f"M{x:.1f} {b:.1f}V{s:.1f}Q{x:.1f} {y:.1f} {x+w/2:.1f} {y:.1f}Q{x+w:.1f} {y:.1f} {x+w:.1f} {s:.1f}V{b:.1f}Z"
def light(x, y, w, b, g=0):   # とがったアーチの小窓
    x, y, w, b = x + g, y + g * 1.6, w - 2 * g, b - g; s = y + w * .8; return f"M{x:.1f} {b:.1f}V{s:.1f}C{x:.1f} {s-w*.42:.1f} {x+w*.3:.1f} {y+w*.16:.1f} {x+w/2:.1f} {y:.1f}C{x+w*.7:.1f} {y+w*.16:.1f} {x+w:.1f} {s-w*.42:.1f} {x+w:.1f} {s:.1f}V{b:.1f}Z"
def circ(x, y, r): return f"M{x-r:.1f} {y:.1f}a{r:.1f} {r:.1f} 0 1 0 {2*r:.1f} 0a{r:.1f} {r:.1f} 0 1 0 {-2*r:.1f} 0Z"
def quat(x, y, r, g=0):   # 四つ葉
    d, q = r * .34 - g * .5, r * .42 - g; return f"M{x-d:.1f} {y-d:.1f}" + "".join(f"A{q:.1f} {q:.1f} 0 1 1 {x+a*d:.1f} {y+b*d:.1f}" for a, b in ((1, -1), (1, 1), (-1, 1), (-1, -1))) + "Z"
def petal(cx, cy, a, r0, r1, hw, g=0, ky=1):   # 丸窓の花びら形の穴（中心から a の向き）
    r0, r1, hw = r0 + g, r1 - g * 1.4, hw - g; P = lambda r, t: (cx + (math.cos(a) * r - math.sin(a) * t), cy + (math.sin(a) * r + math.cos(a) * t) * ky); m = r0 + (r1 - r0) * .55; f = lambda p: f"{p[0]:.1f} {p[1]:.1f}"
    return f"M{f(P(r0,-hw*.62))}L{f(P(m,-hw))}Q{f(P(r1-(r1-m)*.25,-hw*.9))} {f(P(r1,0))}Q{f(P(r1-(r1-m)*.25,hw*.9))} {f(P(m,hw))}L{f(P(r0,hw*.62))}Q{f(P(r0-hw*.35,0))} {f(P(r0,-hw*.62))}Z"
EO = 'fill-rule="evenodd"'

class Red:
    def __init__(s, w, h, pre, floor, src): s.p = P(w, h, pre); s.W, s.F, s.src = w, floor, src; s.r = random.Random(8)
    def clip(s, i, d): s.p.d.append(f'<clipPath id="{i}"><path d="{d}" clip-rule="evenodd"/></clipPath>'); s.p.o.append(f'<g clip-path="url(#{i})">')
    def near(s, x, y=420): return max(0, 1 - min(math.hypot(x - a, (y - b) * .8) / k for a, b, k in s.src))   # 月の光にどれだけ近いか
    def side(s, x): a = min(s.src, key=lambda q: abs(q[0] - x))[0]; return 1 if a > x else -1
    def wall(s, holes, top=0):
        p, F = s.p, s.F; s.clip("wl", f"M0 0H{s.W}V{F}H0Z" + "".join(holes)); p.rect(0, 0, s.W, F, p.lin("#08050a", (.5, "#130b11"), "#0d070b"))
        y, k = top, 0
        while y < F:   # 石積み：線は引かず、1つずつの明るさのちがいと、上の面にあたる光で見せる
            x = -(k % 2) * 62 - s.r.randint(0, 20)
            while x < s.W:
                w = s.r.choice((104, 118, 132, 146)); n = s.near(x + w / 2, y + 30); c = lit("#1c1219", s.r.uniform(-.24, .02)); sd = s.side(x + w / 2)
                p.rect(x + 1.5, y + 1.5, w - 3, 57, p.lin(lit(c, .02 + n * .15), (.3, lit(c, n * .075)), lit(c, -.4), x=.25 * sd, y=1), 3); x += w
            y += 60; k += 1
        for a, b, q in s.src: p.ell(a, b, q * .95, q * .95, p.glow("#c81e3a", .26))
        p.o.append("</g>")
    def wains(s, holes, y0):   # 腰板：黒檀に、とがったアーチのひだ
        p, F = s.p, s.F; s.clip("ws", f"M0 {y0}H{s.W}V{F}H0Z" + "".join(holes)); p.rect(0, y0, s.W, F - y0, p.lin(lit(EBON, -.1), lit(EBON, -.55)))
        w = 64
        for i in range(int(s.W / w) + 1):
            x = i * w; n = s.near(x + 32, y0 + 40); c = EBON
            p.path(light(x + 7, y0 + 24, w - 14, F - 22), p.lin(lit(c, -.8), lit(c, -.4 + n * .15))); p.path(light(x + 7, y0 + 24, w - 14, F - 22, 5), p.lin(lit(c, .06 + n * .2), (.4, lit(c, n * .08)), lit(c, -.5), x=.5 * s.side(x), y=1))
            p.path(light(x + 7, y0 + 24, w - 14, F - 22, 15), p.lin(lit(c, -.5), (.5, lit(c, -.2)), lit(c, .03 + n * .16), x=.5, y=1))
        for y, h, a, b in ((y0, 5, .24, .06), (y0 + 5, 8, .08, -.35), (F - 18, 5, .13, -.15), (F - 13, 13, -.1, -.6)): p.rect(0, y, s.W, h, p.lin(lit(EBON, a), lit(EBON, b)))
        p.rect(0, y0 + 13, s.W, 14, p.lin((0, "#020103", .7), (1, "#020103", 0))); p.o.append("</g>")
    def vault(s, xs, ys, top, apex):   # 天井：とがったリブと、その奥の闇
        p = s.p; C = lambda x0, x1, a, g: f"M{x0+g} {ys}C{x0+g} {ys-60+g*.2:.0f} {(x0+x1)/2-(x1-x0)*.24:.0f} {a+22+g} {(x0+x1)/2} {a+g}C{(x0+x1)/2+(x1-x0)*.24:.0f} {a+22+g} {x1-g} {ys-60+g*.2:.0f} {x1-g} {ys}"
        for (x0, x1), a in zip(zip(xs, xs[1:]), apex):
            p.path(f"M{x0} -5V{ys}" + C(x0, x1, a, 0)[len(f'M{x0} {ys}'):] + f"V-5Z", p.lin("#030204", (.7, "#0a060a"), "#160c13")); n = s.near((x0 + x1) / 2, 200)
            for g, h, l, d in ((0, 9, -.1, -.5), (9, 9, .14 + n * .2, -.05), (18, 5, -.6, -.4), (23, 7, .1 + n * .22, -.25)):
                p.path(C(x0, x1, a, g) + "L" + C(x0, x1, a, g + h)[1:], "none"); q = C(x0, x1, a, g); z = C(x0, x1, a, g + h)
                p.path(q + f"L{x1-g-h} {ys}" + s.rev(x0, x1, a, g + h, ys) + "Z", p.lin(lit(STONE, d), (.5, lit(STONE, l)), lit(STONE, d), x=1, y=0))
            m = (x0 + x1) / 2; p.ell(m, a + 14, 17, 15, p.rad(lit(STONE, .5), (.5, lit(STONE, .08)), lit(STONE, -.6), cy=.8)); p.path(star(m, a + 14, 10), p.lin(lit(SILV, -.3), lit(SILV, .3)))
    def rev(s, x0, x1, a, g, ys): w = x1 - x0; m = (x0 + x1) / 2; return f"C{x1-g} {ys-60+g*.2:.0f} {m+w*.24:.0f} {a+22+g} {m} {a+g}C{m-w*.24:.0f} {a+22+g} {x0+g} {ys-60+g*.2:.0f} {x0+g} {ys}"
    def pillar(s, x, y0, w=64):   # 束ね柱：太い柱に、細い柱が2本
        p, F, sd, n = s.p, s.F, s.side(x), s.near(x); L = .16 + n * .34
        def cyl(c): st = [(0, lit(c, -.75)), (.28, lit(c, -.45)), (.55, lit(c, -.1)), (.8, lit(c, L)), (.92, lit(c, L * .5)), (1, lit(c, -.4))]; return p.lin(*(st if sd > 0 else [(round(1 - a, 2), b) for a, b in st[::-1]]), x=1, y=0)
        p.rect(x - w * 1.1, y0, w * 2.2, F - y0 + 20, p.lin((0, "#020103", 0), (.5, "#020103", .7), (1, "#020103", 0), x=1, y=0))
        for d, q in ((-.42, .3), (.42, .3), (0, .62)): p.rect(x + d * w - w * q / 2, y0, w * q, F - y0, cyl(STONE))
        for y, h, e in ((y0 - 18, 7, 22), (y0 - 11, 6, 14), (y0 - 5, 5, 6), (y0 + 26, 5, 8), (F - 40, 5, 8), (F - 35, 13, 16), (F - 22, 6, 24), (F - 16, 26, 30)): p.rect(x - w / 2 - e / 2, y, w + e, h, cyl(lit(STONE, .06)), 2)
        for i in range(5): u = x - w / 2 + w * (i + .5) / 5; p.path(f"M{u-7} {y0+26}Q{u-9} {y0+8} {u} {y0}Q{u+9} {y0+8} {u+7} {y0+26}Q{u} {y0+18} {u-7} {y0+26}Z", p.lin(lit(STONE, L * .8), lit(STONE, -.5), x=.5 * sd))
    def mould(s, d, clip, L, w0=46):   # アーチの型枠
        p = s.p; p.o.append(f'<g clip-path="url(#{clip})">')
        for a, b, c0, c1 in ((w0, w0 * .72, -.7, .06), (w0 * .7, w0 * .46, .02 + L * .5, -.4), (w0 * .44, w0 * .3, -.75, -.5), (w0 * .28, 0, -.45, L)):
            for i in range(9): p.o.append(f'<path d="{d}" fill="none" stroke="{p.lin(lit(STONE, (c0+(c1-c0)*i/8) * (.3 if c0+(c1-c0)*i/8 > 0 else 1.2) - .12), (.55, lit(STONE, (c0+(c1-c0)*i/8) * (.55 if c0+(c1-c0)*i/8 > 0 else 1.1))), lit(STONE, c0+(c1-c0)*i/8))}" stroke-width="{2*(a+(b-a)*i/8):.1f}"/>')
        p.o.append("</g>")
    def window(s, x, y, w, b, clip, glass=True):   # とがった窓：2つの小窓と四つ葉の飾り窓
        p = s.p; O = lancet(x, y, w, b); s.mould(O, clip, .36, w * .13); m = x + w / 2; hw = w * .41; H = lambda g: light(x + w * .055, y + (b - y) * .33, hw, b - 8, g) + light(m + w * .035, y + (b - y) * .33, hw, b - 8, g) + quat(m, y + (b - y) * .185, w * .215, g * .7)
        if glass: p.path(H(0), p.lin((0, "#7a1c8a", .34), (.5, "#a01838", .1), (1, "#d01838", .22)), EO)
        p.path(O + H(5), p.lin(lit(STONE, -.35), (.5, lit(STONE, .02)), lit(STONE, .42), x=.15), EO)   # 月の光があたる、ななめの面
        p.path(O + H(0), p.lin(lit(STONE, -.72), (.5, lit(STONE, -.5)), lit(STONE, -.66)), EO)
        for y0, h, e, a, c in ((b, 6, 26, .38, .04), (b + 6, 10, 20, .05, -.45), (b + 16, 7, 8, -.3, -.7)): p.rect(x - e, y0, w + 2 * e, h, p.lin(lit(STONE, a), lit(STONE, c)), 2)
    def floor(s, vx):   # みがいた黒い石の床（奥へ向かってすぼまる石板）
        p, F = s.p, s.F; p.rect(0, F, s.W, 1000 - F, p.lin("#1a0e14", (.4, "#0c0609"), "#040203")); ys = [F, F + 16, F + 38, F + 70, F + 112, 1002]; vy = F - 330
        for r in range(5):
            y0, y1 = ys[r], ys[r + 1]; n = 40
            for i in range(-n, n):
                k0, k1 = (y0 - vy) / 470, (y1 - vy) / 470; X = lambda q, k: vx + q * 150 * k
                if max(X(i + 1, k1), X(i + 1, k0)) < 0 or min(X(i, k0), X(i, k1)) > s.W: continue
                l = s.near(X(i + .5, k0), 470) * .34 * (1 if (i + r) % 2 else .45); c = "#1b1017" if (i + r) % 2 else "#100910"
                p.path(f"M{X(i,k0)+.6:.1f} {y0+.5}H{X(i+1,k0)-.6:.1f}L{X(i+1,k1)-.8:.1f} {y1-.7}H{X(i,k1)+.8:.1f}Z", p.lin(lit(c, l), lit(c, -.35)))
        p.rect(0, F, s.W, 22, p.lin((0, "#020103", .75), (1, "#020103", 0)))
def fold(p, L, Rr, c, n, glow, flip):   # ビロードのひだ：左右のふちを n 本に分ける
    rows = len(L)
    for i in range(n):
        f = lambda t: [(a[0] + (b[0] - a[0]) * t, a[1]) for a, b in zip(L, Rr)]; A, B = f(i / n), f((i + 1) / n)
        def cur(q): d = ""; [d := d + f"C{q[j][0]:.1f} {(q[j][1]+q[j+1][1])/2:.1f} {q[j+1][0]:.1f} {(q[j][1]+q[j+1][1])/2:.1f} {q[j+1][0]:.1f} {q[j+1][1]:.1f}" for j in range(rows - 1)]; return d
        l = glow * ((i + 1) / n if not flip else 1 - i / n) ** 1.6; st = [(0, lit(c, -.82)), (.3, lit(c, -.45)), (.62, lit(c, l * .75)), (.8, lit(c, l * .25 - .1)), (1, lit(c, -.8))]
        if flip: st = [(round(1 - a, 2), b) for a, b in st[::-1]]
        p.path(f"M{A[0][0]:.1f} {A[0][1]}" + cur(A) + f"Q{(A[-1][0]+B[-1][0])/2:.1f} {A[-1][1]+9} {B[-1][0]:.1f} {B[-1][1]}" + cur(B[::-1]) + "Z", p.lin(*st, x=1, y=0))

def room():
    s = Red(1600, 1000, "rr", 860, ((800, 410, 640),)); p = s.p; C, MY = 800, 410; LW, RW = (233, 258, 234, 720), (1133, 258, 234, 720); N = 16; A = [i * 2 * math.pi / N for i in range(N)]
    holes = [circ(C, MY, 264), lancet(*LW), lancet(*RW)]; s.wall(holes, 20); s.wains(holes[:1], 738)
    s.window(*LW, "wl"); s.window(*RW, "wl")
    # 丸窓：月は丸ごと見える。まわりに花びら形の窓が16
    H = lambda g: circ(C, MY, 184 - g) + "".join(petal(C, MY, a, 194, 254, 27, g) for a in A) + "".join(circ(C + math.cos(a + math.pi / N) * 250, MY + math.sin(a + math.pi / N) * 250, 9.5 - g * .5) for a in A); O = circ(C, MY, 268)
    for i, a in enumerate(A): p.path(petal(C, MY, a, 194, 254, 27), p.lin(*(((0, "#ff5a70", .42), (1, "#8a1030", .3)) if i % 2 else ((0, "#b04ad0", .42), (1, "#4a1070", .34))), x=.5))
    p.path(O + H(5), p.lin(lit(STONE, -.3), (.5, lit(STONE, .12)), lit(STONE, .5)), EO); p.path(O + H(0), p.rad((.66, lit(STONE, -.28)), (.84, lit(STONE, -.5)), (1, lit(STONE, -.75)), cx=.5, cy=.5, r=.5), EO)
    for i in range(32):   # 迫石
        a0, a1 = i * math.pi / 16 + .012, (i + 1) * math.pi / 16 - .012; q = lambda r, a: f"{C+math.cos(a)*r:.1f} {MY+math.sin(a)*r:.1f}"; v = s.r.uniform(-.12, .1)
        p.path(f"M{q(270,a0)}A270 270 0 0 1 {q(270,a1)}L{q(300,a1)}A300 300 0 0 0 {q(300,a0)}Z", s.p._add(("vs", i), f'<radialGradient id="@" cx="{C}" cy="{MY}" r="302" gradientUnits="userSpaceOnUse"><stop offset=".89" stop-color="{lit(STONE, .26+v)}"/><stop offset=".93" stop-color="{lit(STONE, .02+v)}"/><stop offset="1" stop-color="{lit(STONE, -.5+v)}"/></radialGradient>'))
    ring = lambda r0, r1, *st: p.path(circ(C, MY, r1) + circ(C, MY, r0), p._add(("rg", r0, r1), f'<radialGradient id="@" cx="{C}" cy="{MY}" r="{r1}" gradientUnits="userSpaceOnUse">' + "".join(f'<stop offset="{(r0+(r1-r0)*o)/r1:.4f}" stop-color="{c}"/>' for o, c in st) + "</radialGradient>"), EO)
    ring(260, 272, (0, lit(STONE, -.5)), (.45, lit(STONE, .3)), (1, lit(STONE, -.6))); ring(300, 312, (0, lit(STONE, -.85)), (.6, lit(STONE, -.4)), (1, lit(STONE, -.1))); ring(312, 324, (0, lit(STONE, .16)), (.5, lit(STONE, 0)), (1, lit(STONE, -.7)))
    for k in range(4): p.o.append(f'<g transform="rotate({k*90} {C} {MY})"><path d="M{C-20} {MY-268}L{C-27} {MY-328}Q{C} {MY-340} {C+27} {MY-328}L{C+20} {MY-268}Z" fill="{p.lin(lit(STONE,-.4),(.6,lit(STONE,.05)),lit(STONE,.6))}"/><path d="{star(C,MY-300,17,1.2)}" fill="{p.lin(lit(SILV,-.5),lit(SILV,.35))}"/></g>')
    s.vault([-20, 130, 512, 1088, 1470, 1620], 152, 0, [70, 34, 6, 34, 70])
    s.floor(800); s.pillar(130, 150, 70); s.pillar(1470, 150, 70)
    for x in (512, 1088): p.path(f"M{x-30} 146H{x+30}V158Q{x+18} 178 {x+6} 196Q{x} 210 {x-6} 196Q{x-18} 178 {x-30} 158Z", p.lin(lit(STONE, .25), lit(STONE, -.7), x=.3)); p.rect(x - 34, 140, 68, 9, p.lin(lit(STONE, .3), lit(STONE, -.4)), 2)
    # 床に落ちる月の光：丸窓の形のまま
    fy, ky = 934, .2; p.d.append('<clipPath id="fl"><rect y="860" width="1600" height="140"/></clipPath>'); p.o.append('<g clip-path="url(#fl)">')
    p.path("M640 1002L752 862H848L960 1002Z", p.lin("#4a0a18", (.5, "#5e0e1f"), "#2a060f")); p.path("M655 1002L757 862H761L669 1002ZM945 1002L843 862H839L931 1002Z", p.lin(lit(SILV, -.75), lit(SILV, -.5)))
    p.ell(C, fy, 470, 100, p.glow("#ff2a48", .42)); E = lambda x, y, a, b: f"M{x-a} {y}a{a} {b} 0 1 0 {2*a} 0a{a} {b} 0 1 0 {-2*a} 0Z"
    p.path(E(C, fy, 186, 186 * ky), p.rad((0, "#ff8a94", .5), (.7, "#ff3a55", .36), (1, "#ff2a48", .2), cx=.5, cy=.5, r=.5))
    for i, a in enumerate(A): p.path(petal(C, fy, a, 200, 268, 27, 0, ky), p.lin((0, "#ff5a70" if i % 2 else "#c45ae0", .36), (1, "#ff2a48" if i % 2 else "#8a2ab0", .22)))
    for q, x in ((-1, 350), (1, 1250)): p.path(f"M{x-104} 862H{x-6}L{x-6-q*34} 926H{x-128-q*34}ZM{x+6} 862H{x+104}L{x+128-q*34} 926H{x+6-q*34}Z", p.lin((0, "#ff3a55", .1), (1, "#ff3a55", .24))); p.ell(x - q * 30, 920, 150, 24, p.glow("#ff2a48", .22))
    p.o.append("</g>")
    p.path(f"M616 {MY}L560 {fy}H1040L984 {MY}Z", p.lin((0, "#ff4a60", 0), (.35, "#ff4a60", .07), (1, "#ff4a60", .13)))
    # ビロードのカーテン（束ねて房でとめる）
    for sg in (-1, 1):
        X = lambda d: C + sg * d; T = ((86, 330, 214), (250, 330, 222), (430, 322, 250), (478, 316, 268), (560, 326, 246), (760, 336, 222), (872, 342, 216)); L = [(X(b if sg > 0 else a), y) for y, a, b in T]; Q = [(X(a if sg > 0 else b), y) for y, a, b in T]
        p.path(f"M{X(208)} 90L{X(200)} 872H{X(236)}V90Z", p.lin((0, "#020103", 0), (.5, "#020103", .5), (1, "#020103", 0), x=1, y=0)); fold(p, L, Q, VELV, 8, .34, sg > 0)
        p.path(f"M{X(336)} 84Q{X(272)} {150} {X(206)} 84Z", p.lin(lit(VELV, -.3), (.6, lit(VELV, .12)), lit(VELV, -.6))); p.path(f"M{X(336)} 84Q{X(304)} 128 {X(272)} 84Q{X(240)} 128 {X(206)} 84Z", p.lin(lit(VELV, -.55), (.7, lit(VELV, .3)), lit(VELV, -.2)))
        p.rect(min(X(200), X(344)), 74, 144, 11, p.lin(lit(SILV, .1), (.4, lit(SILV, -.35)), lit(SILV, -.85)), 5); [p.ell(X(d), 79.5, 10, 10, p.ball(lit(SILV, -.3), .4, .8)) for d in (198, 346)]
        p.path(f"M{X(324)} 462Q{X(292)} 478 {X(262)} 466L{X(262)} 482Q{X(292)} 494 {X(324)} 478Z", p.lin("#d8b070", (.5, "#8a5f2c"), "#3a2010")); x = X(270); p.ell(x, 484, 8, 8, p.ball("#b98a48")); p.path(f"M{x-7} 490H{x+7}L{x+11} 540Q{x} 546 {x-11} 540Z", p.lin("#e0ba78", (.4, "#94682f"), "#3e2412"))
    # 四すみの闇
    p.rect(0, 0, 1600, 1000, p.rad((.52, "#030104", 0), (1, "#030104", .8), cx=.5, cy=.46, r=.72)); return p

def corridor():
    W, F = 2140, 838; CW = [(1080, 250, 160, 580), (1680, 250, 160, 580)]; s = Red(W, 1000, "rc", F, ((1160, 420, 420), (1760, 420, 420), (560, 520, 380))); p = s.p
    holes = [lancet(*q) for q in CW]; s.wall(holes, 10); s.wains([], 612)
    for q in CW: s.window(*q, "wl")
    # 扉のまわりの石の枠
    O = "M440 838V528Q440 404 560 396Q680 404 680 528V838Z"; p.d.append(f'<clipPath id="dr"><path d="M0 0H{W}V838H0Z{O}" clip-rule="evenodd"/></clipPath>'); s.mould(O, "dr", .3, 40); p.path(O, "#050305"); p.path("M534 400L526 346Q560 334 594 346L586 400Z", p.lin(lit(STONE, .3), lit(STONE, -.6))); p.ell(560, 370, 13, 13, p.rad("#ffb0b8", (.4, "#e02a48"), "#4a0512"))
    s.vault([60, 860, 1460, 2060, 2660], 150, 0, [30, 44, 44, 44]); p.path("M-5 -5H60V150H-5Z", "#060406"); s.floor(1160)
    for x in (60, 860, 1460, 2060): s.pillar(x, 150, 58)
    # 細長いじゅうたんと、窓から落ちる光
    p.rect(0, F + 38, W, 50, p.lin("#4a0b19", (.5, "#5a0f20"), "#2a060f")); [p.rect(0, y, W, 3, p.lin(lit(SILV, -.55), lit(SILV, -.85))) for y in (F + 42, F + 81)]
    for x in range(30, W, 60): p.path(star(x, F + 63, 9, .6), p.lin(lit(VELV, .45), lit(VELV, -.2)))
    for x, y, w, b in CW:
        c = x + w / 2 - 70; p.path(f"M{x+8} {b}L{c-w*.62} {F+64}H{c-6}L{x+w/2-4} {b}ZM{x+w/2+4} {b}L{c+6} {F+64}H{c+w*.62}L{x+w-8} {b}Z", p.lin((0, "#ff4a60", .16), (1, "#ff4a60", .07))); p.ell(c, F + 62, 150, 34, p.glow("#ff2a48", .5)); [p.path(f"M{c+q*6} {F+40}H{c+q*92}L{c+q*108} {F+88}H{c+q*8}Z", p.lin((0, "#ff5a6e", .22), (1, "#ff2a48", .3))) for q in (-1, 1)]
    for x in (860, 1460, 2060):   # 壁の燭台（ろうそくは別の絵）
        g = p.lin(lit(SILV, -.85), (.4, lit(SILV, -.35)), lit(SILV, -.85), x=1, y=0); p.path(f"M{x-13} 520Q{x} 500 {x+13} 520L{x+7} 566Q{x} 578 {x-7} 566Z", g); p.path(f"M{x-4} 532Q{x-13} 505 {x-4} 482H{x+4}Q{x+13} 505 {x+4} 532Z", g); p.ell(x, 507, 9, 6, p.ball(lit(SILV, -.3), .4, .8)); p.path(f"M{x-22} 470H{x+22}Q{x+18} 482 {x} 484Q{x-18} 482 {x-22} 470Z", g); p.ell(x, 470, 22, 4, p.lin(lit(SILV, .25), lit(SILV, -.5)))
    p.rect(0, 0, W, 1000, p.lin((0, "#030104", .55), (.3, "#030104", 0), (.72, "#030104", 0), (1, "#030104", .5))); return p

def door():
    p = P(240, 446, "rd"); O = lambda g: f"M{g} {446-g*.2}V{132-g*.2}Q{g} {8+g} 120 {g}Q{240-g} {8+g} {240-g} {132-g*.2}V{446-g*.2}Z"; c = EBON; p.path(O(0), p.lin(lit(c, .2), (.5, lit(c, -.1)), lit(c, -.6), x=.4)); p.path(O(5), "#060306")
    p.d.append(f'<clipPath id="dc"><path d="{O(7)}"/></clipPath>'); p.o.append('<g clip-path="url(#dc)">'); p.rect(0, 0, 240, 446, p.lin(lit(c, .12), (.5, lit(c, -.05)), lit(c, -.5)))
    for sg in (-1, 1):
        x = 22 if sg < 0 else 130
        for y0, y1 in ((168, 296), (318, 430)):
            for k, f in ((0, p.lin(lit(c, -.85), lit(c, -.3))), (4, p.lin(lit(c, .34), (.5, lit(c, .06)), lit(c, -.35), x=.4)), (12, p.lin(lit(c, -.6), (.6, lit(c, -.25)), lit(c, .16)))): p.path(light(x, y0, 88, y1, k), f)
            for i in range(3): p.path(light(x + 17 + i * 18.5, y0 + 34 + abs(i - 1) * 12, 17, y1 - 16), p.lin(lit(c, -.6), (.35, lit(c, .3)), (.6, lit(c, 0)), lit(c, -.7), x=1, y=0))
        g = p.lin(lit(SILV, .2), (.4, lit(SILV, -.3)), lit(SILV, -.8)); e = lambda d: 120 + sg * d
        for y in (152, 307, 432): p.path(f"M{e(114)} {y-6}L{e(44)} {y-3}Q{e(42)} {y-12} {e(32)} {y-11}Q{e(38)} {y-7} {e(35)} {y-4}L{e(22)} {y}L{e(35)} {y+4}Q{e(38)} {y+7} {e(32)} {y+11}Q{e(42)} {y+12} {e(44)} {y+3}L{e(114)} {y+6}Z", g); [p.ell(e(d), y - .5, 2.2, 2.2, p.ball(lit(SILV, -.1), .6, .7)) for d in (102, 78, 54)]
        x = e(14); p.ell(x, 300, 6, 6, p.ball(lit(SILV, -.15), .6, .8)); p.path(circ(x, 314, 12) + circ(x, 313, 7.5), p.lin(lit(SILV, .35), (.5, lit(SILV, -.3)), lit(SILV, -.85), x=.5), EO)
    p.rect(110, 0, 20, 446, p.lin((0, "#020103", 0), (.5, "#020103", .8), (1, "#020103", 0), x=1, y=0)); p.rect(117, 0, 6, 446, p.lin(lit(c, -.7), (.5, lit(c, .26)), lit(c, -.7), x=1, y=0))
    # 赤い月の紋章
    p.ell(120, 90, 56, 56, p.glow("#ff2a48", .5)); p.ell(120, 92, 43, 43, p.rad((.8, "#020103", .8), (1, "#020103", 0), cx=.5, cy=.5, r=.5)); p.ell(120, 90, 38, 38, p.lin(lit(SILV, .35), (.4, lit(SILV, -.35)), lit(SILV, -.85), x=.5)); p.ell(120, 90, 32, 32, p.lin("#1a060c", lit(SILV, -.4))); p.ell(120, 90, 30, 30, p.rad("#ffc2c2", (.35, "#f0384e"), (.75, "#a80c26"), "#4a0412", cx=.4, cy=.34, r=.75))
    for x, y, r in ((108, 82, 6), (128, 98, 8), (126, 76, 4), (110, 102, 4)): p.ell(x, y, r, r * .9, p.lin((0, "#7a0418", .5), (1, "#ff9aa4", .3)))
    p.path(O(7) + O(20), p.lin((0, "#020103", .5), (1, "#020103", .2)), EO); p.rect(8, 396, 224, 50, p.lin((0, "#ff2a48", 0), (1, "#ff2a48", .4))); p.o.append("</g>"); return p

def candelabra():
    p = P(100, 240, "rk"); S = "#5d545e"; v = p.lin(lit(S, -.85), (.22, lit(S, -.35)), (.4, "#a89ba3"), (.55, lit(S, -.2)), (.8, lit(S, .3)), (1, lit(S, -.7)), x=1, y=0); h = p.lin("#94878f", (.4, lit(S, -.2)), lit(S, -.8)); p.ell(50, 235, 40, 5, p.rad((0, "#020103", .8), (1, "#020103", 0), cx=.5, cy=.5, r=.5))
    for q in (-1, 1): p.path(f"M50 206Q{50+q*8} 218 {50+q*26} 222Q{50+q*36} 224 {50+q*35} 233Q{50+q*28} 238 {50+q*25} 231Q{50+q*12} 230 50 222Z", h); p.ell(50 + q * 31, 231, 4.6, 4.6, p.ball(S, .4, .8))
    p.path("M42 224Q50 212 58 224L55 236H45Z", v)
    p.path("M46.500 212Q41 200 46 190Q42.500 176 46.700 150Q40 142 46 132Q43.500 116 47 100Q40 92 46 84L47 60H53L54 84Q60 92 53 100Q56.500 116 54 132Q60 142 53.300 150Q57.500 176 54 190Q59 200 53.500 212Z", v)
    for y, a, b in ((206, 9, 3), (188, 8, 3), (150, 8, 3), (132, 7, 2.6), (99, 8, 3), (84, 7, 2.6)): p.ell(50, y, a, b, h)
    for q in (-1, 1):   # 渦を巻く腕
        p.path(f"M50 {104}C{50+q*16} 108 {50+q*40} 98 {50+q*38} 70L{50+q*34} 70C{50+q*34} 90 {50+q*16} 98 50 92Z", h); p.path(f"M{50+q*12} 101C{50+q*10} 116 {50+q*26} 118 {50+q*25} 107C{50+q*24} 101 {50+q*17} 103 {50+q*19} 108C{50+q*15} 108 {50+q*15} 103 {50+q*17} 100Z", h); p.path(star(50 + q * 27, 88, 5), p.lin("#efe4e8", lit(S, -.5)))
    for x, y in ((14, 54), (50, 44), (86, 54)): p.path(f"M{x-12} {y+1}H{x+12}Q{x+9} {y+9} {x+3} {y+11}L{x+4} {y+18}H{x-4}L{x-3} {y+11}Q{x-9} {y+9} {x-12} {y+1}Z", v); p.ell(x, y + 1, 12, 2.6, p.lin("#b5a7af", lit(S, -.4)))
    p.ell(50, 118, 4.6, 5.6, p.rad("#ffd0d0", (.4, "#e02a48"), "#4a0412")); return p
if __name__ == "__main__":
    for n, q in (("red_room", room()), ("red_corridor", corridor()), ("red_door", door()), ("red_candelabra", candelabra())): open(R + n + ".svg", "w", encoding="utf8").write(q.svg().replace('fill="none" ', 'fill="none" ')); print(n, os.path.getsize(R + n + ".svg") // 1024, "KB")
