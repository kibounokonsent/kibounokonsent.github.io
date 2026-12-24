"""禁書庫の石と鉄を作るプログラム（使いかた：図書館のフォルダで  python3 tools/scenery/make_vault.py → rasterize.js vault grim_ stone_floor）
棚は、本を鎖で棚の鉄棒につないだ実物の「鎖つき図書館」と、鍵のかかる格子戸の棚にならった。
光は、青白いろうそくと、門のむこうの赤だけ。枠線なし（paint.py）"""
import os, math, random
from paint import *
from make_furniture import star, moon, star5
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets/"); V = "themes/vault/"
STONE, IRON, COLD, RED = "#4a4354", "#3b3746", "#aab6ee", "#e2304e"
def lit(c, l, to=COLD): return mix(c, to, l) if l > 0 else mix(c, "#040207", -l)
def ell(x, y, a, b): return f"M{x-a:.2f} {y:.2f}a{a:.2f} {b:.2f} 0 1 0 {2*a:.2f} 0a{a:.2f} {b:.2f} 0 1 0 {-2*a:.2f} 0Z"
EO = 'fill-rule="evenodd"'
def bolt(p, x, y, r=2.4): p.ell(x, y + r * .5, r * 1.3, r * 1.2, p.rad((0, "#030105", .8), (1, "#030105", 0), cx=.5, cy=.5, r=.5)); p.ell(x, y, r, r, p.ball(lit(IRON, .22), .6, .7))
def chain(p, pts, s=1.0):   # 鎖：たるんだ線（点の並び）にそって、輪を表・横と交互に
    for i in range(len(pts) - 1):
        (a, b), (c, d) = pts[i], pts[i + 1]; x, y = (a + c) / 2, (b + d) / 2; t = f'transform="translate({x:.1f} {y:.1f}) rotate({math.degrees(math.atan2(d-b, c-a)):.0f}) scale({s})"'
        if i % 2: p.rect(-4, -.9, 8, 1.8, p.lin(lit(IRON, .5), lit(IRON, -.5)), .9, t)
        else: p.path("M-4.6 0a2.4 2.5 0 0 1 2.4 -2.5h4.4a2.4 2.5 0 0 1 0 5h-4.4a2.4 2.5 0 0 1 -2.400 -2.5ZM-3 0a1 1.100 0 0 0 1 1.100h4a1 1.100 0 0 0 0 -2.200h-4a1 1.100 0 0 0 -1 1.100Z", p.lin(lit(IRON, .55), (.5, lit(IRON, .12)), lit(IRON, -.6)), EO + " " + t)
def sag(x0, y0, x1, y1, d, step=6.2):
    q = lambda t: (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * d * t * (1 - t)); L = sum(math.dist(q(i / 40), q((i + 1) / 40)) for i in range(40)); n = max(2, round(L / step)); return [q(i / n) for i in range(n + 1)]
def lock(p, x, y, s=1):
    p.open(f"translate({x} {y}) scale({s})"); p.ell(1, 6, 15, 15, p.rad((0, "#030105", .7), (1, "#030105", 0), cx=.5, cy=.5, r=.5)); p.path("M-7 -1V-7a7 7 0 0 1 14 0V-1H4V-7a4 4 0 0 0 -8 0V-1Z", p.lin(lit(IRON, .5), (.5, lit(IRON, .1)), lit(IRON, -.5), x=1)); p.path("M-10 -2Q0 -5 10 -2V9Q8 15 0 17Q-8 15 -10 9Z", p.lin(lit(IRON, .46), (.45, lit(IRON, 0)), lit(IRON, -.6), x=.5)); p.ell(0, 5, 2, 2, "#060208"); p.path("M-1 5H1L2 11H-2Z", p.lin("#060208", RED)); p.close()

def book(p, r, x, base, w, h, c):
    g = p.lin(lit(c, -.72), (.22, lit(c, -.2)), (.42, lit(c, .16)), (.7, lit(c, -.3)), lit(c, -.8), x=1, y=0); y = base - h; p.path(f"M{x:.1f} {base}V{y+2:.1f}Q{x+w/2:.1f} {y-1.5:.1f} {x+w-.7:.1f} {y+2:.1f}V{base}Z", g); m = p.lin(lit("#7d6a4c", -.6), (.4, lit("#a98f62", .05)), lit("#6a5638", -.6), x=1, y=0)
    for k in ((.14, .3, .72, .88) if w > 10 else (.18, .82)): p.rect(x, y + h * k, w - .7, 2.1, p.lin(lit(c, .3), lit(c, -.7))); p.rect(x + .8, y + h * k + 2.2, w - 2.4, .7, m)
    if w > 13:
        k = r.randint(0, 3); cx, cy = x + w / 2, y + h * .51; s = min(5.2, w * .3)
        if k == 0: p.path(star(cx, cy, s), m)
        elif k == 1: p.path(moon(cx, cy, s), m)
        elif k == 2: p.path(f"M{cx-s} {cy}Q{cx} {cy-s} {cx+s} {cy}Q{cx} {cy+s} {cx-s} {cy}Z" + ell(cx, cy, s * .34, s * .34), m, EO)
        else: p.path(star5(cx, cy, s), m)

ROWS = (155, 238, 321, 404, 487)
def shelf(kind):
    W, H = 343.58, 522.81; p = P(W, H, "gs" + str(kind)); r = random.Random(20 + kind); f = lit(IRON, -.05); C = ["#4c1d29", "#2f2c44", "#4a3a22", "#1f343d", "#3f1d3e", "#2c3826", "#55202a", "#39343f"]
    p.shadow(W / 2, 518, 170, 7); p.rect(14, 40, 315.6, 470, p.lin(lit(f, -.35), (.5, lit(f, -.6)), lit(f, -.8))); p.rect(26, 58, 291.6, 446, p.lin("#0b070e", (.5, "#130c17"), "#080509"))
    for n, y in enumerate(ROWS):
        p.rect(26, y - 74, 291.6, 74, p.rad((0, "#3c2238", .7), (1, "#0a060c", 0), cx=.5, cy=.9, r=.7)); x = 30; chains = []; relic = kind == 2 and n in (1, 3); gap = (110, 214) if n == 1 else (146, 246)
        while x < 306:
            if relic and gap[0] - 6 < x < gap[1]: x = gap[1]; continue
            w = r.choice((8, 10, 12, 14, 16, 19)); h = r.uniform(50, 68)
            if x + w > 314: break
            if r.random() < .05: x += 9; continue
            c = r.choice(C); book(p, r, x, y, w, h, c)
            if kind != 1 and w > 11 and r.random() < .55: chains.append((x + w / 2, y - h * r.uniform(.2, .42)))
            x += w
        if relic and n == 1:   # 釣り鐘形のガラスに、封じた赤い星
            cx = 160; p.ell(cx, y - 34, 46, 40, p.glow(RED, .5)); p.path(star(cx, y - 32, 15), p.lin("#ffd0d0", (.4, "#f0506a"), "#8a1028")); p.path(f"M{cx-22} {y-8}V{y-40}Q{cx-22} {y-64} {cx} {y-64}Q{cx+22} {y-64} {cx+22} {y-40}V{y-8}Z", p.lin((0, "#dfe6ff", .34), (.3, "#dfe6ff", .05), (.8, "#ff8a9a", .1), (1, "#dfe6ff", .3), x=1, y=.2)); p.ell(cx, y - 66, 3.4, 3.4, p.ball(COLD)); p.rect(cx - 27, y - 9, 54, 9, p.lin(lit(IRON, .4), lit(IRON, -.5)), 3)
        if relic and n == 3:   # 青いろうそくと、寝かせた本
            for i, (a, w, c) in enumerate(((156, 62, "#4c1d29"), (160, 54, "#2f2c44"))): p.rect(a, y - 13 * (i + 1), w, 12.4, p.lin(lit(c, .26), (.4, c), lit(c, -.7)), 2); p.rect(a + w - 7, y - 13 * (i + 1) + 2, 6, 8.4, p.lin("#8f8676", "#4a4238")); p.rect(a + 7, y - 13 * (i + 1), 2.4, 12.4, p.lin("#a98f62", "#4a3a22"))
            cx = 184; p.ell(cx, y - 56, 34, 30, p.glow("#7fa8ff", .6)); p.rect(cx - 5, y - 47, 10, 21, p.lin("#cfd0dc", (.4, "#8f8fa6"), "#4a4860", x=1, y=0), 2); p.path(f"M{cx} {y-68}Q{cx+7} {y-56} {cx} {y-48}Q{cx-7} {y-56} {cx} {y-68}Z", p.lin("#5a78ff", (.5, "#a8d0ff"), "#ffffff")); p.ell(228, y - 11, 11, 11, p.ball(lit("#5a4a70", .1), .6)); p.rect(217, y - 3, 22, 3, p.lin(lit(IRON, .3), lit(IRON, -.5)), 1.5)
        p.rect(26, y - 80, 291.6, 26, p.lin((0, "#030105", .85), (1, "#030105", 0)))
        # 棚板（鉄）と、その手前を走る鎖の棒
        p.rect(20, y, 303.6, 9, p.lin(lit(f, .3), (.3, lit(f, -.02)), lit(f, -.7))); p.rect(26, y + 9, 291.6, 9, p.lin((0, "#030105", .7), (1, "#030105", 0)))
        if kind != 1:
            for a, b in chains: e = a + r.uniform(-9, 9); chain(p, sag(a, b, e, y + 5, r.uniform(1, 5)), .78); p.path(ell(e, y + 5.4, 3.2, 3.2) + ell(e, y + 5.4, 1.7, 1.7), p.lin(lit(IRON, .6), lit(IRON, -.4)), EO); p.ell(a, b, 2.2, 2.2, p.ball(lit(IRON, .35), .7))
            p.rect(18, y + 3.4, 307.6, 3.2, p.lin(lit(IRON, .62), (.4, lit(IRON, .12)), lit(IRON, -.6)), 1.6)
            for a in (24, 320): p.rect(a - 5, y - 1, 10, 12, p.lin(lit(IRON, .4), lit(IRON, -.5)), 2)
    if kind == 1:   # 鍵つきの格子戸
        p.d.append('<clipPath id="gd"><rect x="30" y="62" width="283.6" height="438"/></clipPath>'); p.rect(26, 58, 291.6, 446, p.lin((0, "#05020a", .42), (1, "#05020a", .3))); p.o.append('<g clip-path="url(#gd)">'); q = 36
        for s in (1, -1):
            for i in range(-14, 24):
                x = i * q; a = (x, 40, x + 470, 510) if s > 0 else (x + 470 - 120, 40, x - 120, 510); p.path(f"M{a[0]-1.7} {a[1]}L{a[2]-1.7} {a[3]}H{a[2]+1.7}L{a[0]+1.7} {a[1]}Z", p.lin(lit(IRON, .28 if s > 0 else .12), (.5, lit(IRON, .1 if s > 0 else 0)), lit(IRON, -.4), x=.1))
        p.o.append("</g>")
        for x0, x1 in ((26, 171), (172.6, 317.6)):
            for x, y, a, b in ((x0, 58, 11, 446), (x1 - 11, 58, 11, 446)): p.rect(x, y, a, b, p.cyl(f))
            for y in (58, 275, 493): p.rect(x0, y, x1 - x0, 11, p.lin(lit(f, .34), (.4, f), lit(f, -.6)))
            for y in (63.5, 280.5, 498.5): [bolt(p, x, y) for x in (x0 + 5.5, x1 - 5.5, (x0 + x1) / 2)]
        chain(p, sag(120, 262, 224, 262, 26), 1.25); chain(p, sag(120, 300, 224, 300, 12), 1.25); lock(p, 172, 300, 1.35)
    # 枠：鉄の柱・びょう・角の金具・かさ木
    for x in (8, 317.6): p.rect(x, 40, 18, 470, p.cyl(f)); [bolt(p, x + 9, y, 2.2) for y in range(66, 500, 34)]
    for y, h in ((28, 6), (34, 14), (48, 10)): e = 6 if y == 28 else 2 if y == 34 else 8; p.rect(e, y, W - 2 * e, h, p.lin(lit(f, .42 if y != 48 else .1), (.4, lit(f, 0)), lit(f, -.6)), 2)
    for y, h, e in ((502, 8, 4), (510, 12, 0)): p.rect(e, y, W - 2 * e, h, p.lin(lit(f, .32), (.4, lit(f, -.05)), lit(f, -.65)), 2)
    for sx in (0, 1): p.o.append(f'<g transform="translate({W if sx else 0} 0) scale({-1 if sx else 1} 1)"><path d="M8 56H46Q40 66 30 68Q26 80 24 98H8Z" fill="{p.lin(lit(f,.24),lit(f,-.45),x=.6)}"/><path d="M8 504H46Q40 492 30 490Q26 478 24 462H8Z" fill="{p.lin(lit(f,.12),lit(f,-.55),x=.6)}"/></g>')
    c = W / 2; p.path(f"M{c-66} 29Q{c-34} 26 {c-20} 14Q{c-10} 5 {c} 2Q{c+10} 5 {c+20} 14Q{c+34} 26 {c+66} 29Z", p.lin(lit(f, .42), (.5, f), lit(f, -.4))); p.ell(c, 17, 20, 15, p.glow(RED, .5)); p.ell(c, 17, 7.4, 7.4, p.lin(lit(IRON, .5), lit(IRON, -.5))); p.ell(c, 17, 5.2, 5.2, p.rad("#ffc2c8", (.4, RED), "#4a0714", cx=.38, cy=.3, r=.8)); return p

ARCHP = [((346.8, 822.8), (346.8, 550.8)), ((346.8, 550.8), (346.8, 442), (412.5, 376.7), (544, 355)), ((544, 355), (675.5, 376.7), (741.2, 442), (741.2, 550.8)), ((741.2, 550.8), (741.2, 822.8))]
ARCH = "M346.8 822.8V550.8C346.8 442 412.5 376.700 544 355C675.500 376.700 741.200 442 741.200 550.8V822.8Z"
def bez(q, t): return tuple(sum(c * v for c, v in zip(((1 - t), t) if len(q) == 2 else ((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3), a)) for a in zip(*q))
def facing(p, nx, ny, *st):   # (nx,ny) の外がわから内がわへ向かうグラデーション
    nx, ny = round(nx, 2), round(ny, 2); return p._add(("f", st, nx, ny), f'<linearGradient id="@" x1="{.5+nx/2:.2f}" y1="{.5+ny/2:.2f}" x2="{.5-nx/2:.2f}" y2="{.5-ny/2:.2f}">{p._st(st)}</linearGradient>')
def blocks(p, segs, n, a, b, r, inner=RED, k=.3):   # 迫石：道にそって石を1つずつ
    for q, m in zip(segs, n):
        P2 = [bez(q, i / (m * 6)) for i in range(m * 6 + 1)]; N = []
        for i in range(len(P2)): u, v = P2[max(0, i - 1)], P2[min(len(P2) - 1, i + 1)]; dx, dy = v[0] - u[0], v[1] - u[1]; l = math.hypot(dx, dy); N.append((dy / l, -dx / l))
        for i in range(m):
            I = range(i * 6, i * 6 + 7); g = lambda o: [(P2[j][0] + N[j][0] * o, P2[j][1] + N[j][1] * o) for j in I]; A, B = g(a), g(b)[::-1]; c = lit(STONE, r.uniform(-.22, .06)); mx, my = P2[i * 6 + 3]; nx, ny = N[i * 6 + 3]
            x0, x1 = (0, 1) if nx < 0 else (1, 0); A[0] = tuple(A[0][z] * .97 + A[1][z] * .03 for z in (0, 1)); p.path("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in A[:1] + [tuple(A[0][z] * .88 + A[1][z] * .12 for z in (0, 1))] + A[1:] + B[:-1] + [tuple(B[-1][z] * .88 + B[-2][z] * .12 for z in (0, 1))]) + "Z", facing(p, nx, ny, lit(c, .24), (.5, lit(c, -.06)), mix(c, inner, k)))
def gate():
    p = P(475, 560, "vg", 300); r = random.Random(3); p.d.append(f'<clipPath id="ga"><path d="{ARCH}"/></clipPath>'); p.o.append('<g clip-path="url(#ga)">'); cx = 544
    p.rect(340, 350, 410, 480, p.rad("#ffb0a8", (.12, "#f2485c"), (.4, "#a3142e"), (1, "#2c0510"), cx=.5, cy=.66, r=.7))
    # 奥へつづく通路：とがったアーチが、赤い霧の中へ小さくなっていく
    A = lambda s, o=0: (lambda w, b, t: f"M{cx-w:.1f} {b:.1f}V{t+w*.9:.1f}Q{cx-w:.1f} {t+w*.2:.1f} {cx} {t:.1f}Q{cx+w:.1f} {t+w*.2:.1f} {cx+w:.1f} {t+w*.9:.1f}V{b:.1f}Z")(200 * s - o, 700 + 130 * s, 640 - 285 * s + o)
    for i in range(6):
        s = .16 * 1.46 ** i; d = i / 5; c = mix("#7a1226", "#14060e", d ** .7); p.path(A(s * 1.42) + A(s), p.lin(tone(c, -.35), (.55, c), mix(c, "#ff6a78", .3 * (1 - d))), EO); p.path(A(s, -5 * s) + A(s, 3 * s), p.lin(mix(c, "#ff8a94", .2), mix(c, "#ff8a94", .7 - .4 * d)), EO)
    for i in range(8): y = 712 + i * i * 1.9 + i * 2; w = 34 + (y - 700) * 1.55; p.path(f"M{cx-w:.1f} {y:.1f}H{cx+w:.1f}L{cx+w+9:.1f} {y+8+i*2.2:.1f}H{cx-w-9:.1f}Z", p.lin(mix("#e0465a", "#2a0812", i / 9), mix("#7a1428", "#0c0306", i / 9)))
    p.ell(cx, 660, 130, 110, p.glow("#ff8a90", .7)); p.ell(cx, 770, 230, 60, p.glow("#ff4a5e", .5)); p.ell(430, 560, 120, 60, p.glow("#c02a48", .4)); p.ell(660, 610, 120, 50, p.glow("#c02a48", .4))
    # 鉄格子
    bar = p.lin(lit(IRON, -.8), (.25, lit(IRON, -.2)), (.42, lit(IRON, .34)), (.62, lit(IRON, -.25)), (.86, mix(IRON, RED, .3)), lit(IRON, -.8), x=1, y=0)
    for i in range(-4, 5):
        x = cx + i * 46 if i else cx; p.rect(x - 7, 340, 22, 490, p.lin((0, "#100206", .0), (.4, "#100206", .5), (1, "#100206", 0), x=1, y=0)); p.rect(x - 6.5, 340, 13, 490, bar)
        for y in (520, 716): p.path(f"M{x-6} {y}Q{x-14} {y+10} {x-6} {y+20}H{x+6}Q{x+14} {y+10} {x+6} {y}Z", bar)
    for y in (452, 612, 786):
        p.rect(340, y + 14, 410, 9, p.lin((0, "#100206", .6), (1, "#100206", 0))); p.rect(340, y, 410, 15, p.lin(lit(IRON, .4), (.35, lit(IRON, 0)), (.8, lit(IRON, -.55)), mix(IRON, RED, .3))); [bolt(p, cx + i * 46, y + 7.5, 3.8) for i in range(-4, 5)]
    # 封印：×にかけた鎖と、赤い石をはめた錠
    for a in ((352, 470, 744, 700), (744, 470, 352, 700)): chain(p, sag(*a, 10, 13), 2.1)
    p.ell(cx, 588, 78, 74, p.rad((.3, "#0a0206", .7), (1, "#0a0206", 0), cx=.5, cy=.5, r=.5)); p.path(ell(cx, 583, 48, 48), p.lin(lit(IRON, .5), (.4, lit(IRON, .02)), lit(IRON, -.65), x=.5)); p.path(ell(cx, 583, 40, 40), p.lin(lit(IRON, -.7), lit(IRON, .2), x=.4)); p.path(ell(cx, 583, 37, 37), p.rad("#54222e", (.6, "#2a0b15"), "#100308"))
    [bolt(p, cx + math.cos(i * math.pi / 4 + .39) * 44, 583 + math.sin(i * math.pi / 4 + .39) * 44, 3) for i in range(8)]; p.ell(cx, 583, 60, 60, p.glow("#ff4a5e", .6))
    for k in range(3): p.o.append(f'<path transform="rotate({k*60} {cx} 583)" d="M{cx-3.4} 583L{cx} 553L{cx+3.4} 583L{cx} 613Z" fill="{p.lin("#ffd0d0",(.5,"#ff5a6e"),"#a01028")}"/>')
    p.ell(cx, 583, 7, 7, p.rad("#ffffff", (.5, "#ff8a94"), "#c01a34"))
    for i in range(9): p.o.append(f'<path d="{ARCH}" fill="none" stroke="#050208" stroke-opacity=".12" stroke-width="{4+i*5}"/>')
    p.o.append("</g>"); p.d.append(f'<clipPath id="gb"><path d="M300 290H775V850H300Z{ARCH}" clip-rule="evenodd"/></clipPath>'); p.o.append('<g clip-path="url(#gb)">')
    p.o.append(f'<path d="{ARCH}" fill="none" stroke="#0b070d" stroke-width="78"/>'); blocks(p, ARCHP, (5, 5, 5, 5), 0, 40, r, k=.22); p.o.append(f'<path d="{ARCH}" fill="none" stroke="{p.lin(mix(STONE, RED, .1), mix(STONE, RED, .5))}" stroke-width="7"/></g>')
    p.path("M518 366L510 306Q544 294 578 306L570 366Q544 352 518 366Z", p.lin(lit(STONE, .42), (.5, lit(STONE, -.05)), mix(STONE, RED, .4))); p.path(star(544, 330, 14), p.lin(lit(IRON, .5), lit(IRON, -.5)))
    for y, h, e, a, b in ((820, 7, 0, .4, .05), (827, 14, 6, .1, -.4), (841, 8, 0, -.1, -.6)): p.rect(304 + e, y, 480 - 2 * e - 9, h, p.lin(lit(STONE, a), lit(STONE, b)), 2)
    p.o = [f'<g transform="translate(0 0)">'] + p.o + ["</g>"]; return p

def pillar():
    p = P(52.48, 546.98, "vp"); c = STONE; cyl = lambda k=0: p.lin(lit(c, -.8 + k), (.22, lit(c, -.2 + k)), (.38, lit(c, .26 + k)), (.6, lit(c, -.12 + k)), (.88, lit(c, -.6 + k)), lit(c, -.82), x=1, y=0)
    y = 34
    for i, h in enumerate((118, 116, 120, 114)): p.rect(8, y, 36.5, h - 1.6, cyl((0, -.06, .03, -.04)[i]), 1.5); p.rect(8, y + h - 12, 36.5, 10.4, p.lin((0, "#050208", 0), (1, "#050208", .5))); p.rect(8, y, 36.5, 5, p.lin((0, COLD, .22), (1, COLD, 0))); y += h
    for yy, h, e in ((0, 7, 0), (7, 5, 3), (24, 5, 5), (29, 5, 7), (502, 6, 6), (508, 12, 3), (520, 6, 5), (526, 21, 0)): p.rect(e, yy, 52.48 - 2 * e, h, p.lin(lit(c, .34), (.4, lit(c, -.1)), lit(c, -.7), x=.3), 2)
    p.path("M5 12H47.500Q45 22 41 25H11.500Q7 22 5 12Z", cyl(.05))
    for x in (13, 26.2, 39.5): p.path(f"M{x-5} 25Q{x-7} 15 {x} 11Q{x+7} 15 {x+5} 25Q{x} 20 {x-5} 25Z", p.lin(lit(c, .4), lit(c, -.5), x=.4))
    return p
def grand():
    p = P(722.44, 213.36, "va"); r = random.Random(5); k = .5523; cx, cy = 361.2, 206; a, b = 346, 192; S = [((cx - a, cy), (cx - a, cy - b * k), (cx - a * k, cy - b), (cx, cy - b)), ((cx, cy - b), (cx + a * k, cy - b), (cx + a, cy - b * k), (cx + a, cy))]
    O = f"M{cx-a} {cy}C{cx-a} {cy-b*k} {cx-a*k} {cy-b} {cx} {cy-b}C{cx+a*k} {cy-b} {cx+a} {cy-b*k} {cx+a} {cy}"; p.o.append(f'<path d="{O}" fill="none" stroke="#0b070d" stroke-width="24"/>'); blocks(p, S, (10, 10), -13, 13, r, COLD, .04)
    p.o.append(f'<path d="{O}" fill="none" stroke="{p.lin(lit(STONE,.3),lit(STONE,-.3))}" stroke-width="3.4" transform="translate({cx} {cy}) scale(.958 .925) translate({-cx} {-cy})"/>'); p.path(f"M{cx-19} 36L{cx-24} 1H{cx+24}L{cx+19} 36Z", p.lin(lit(STONE, .4), (.5, lit(STONE, -.05)), lit(STONE, -.5))); p.path(star(cx, 18, 11), p.lin(lit(IRON, .5), lit(IRON, -.4))); return p
def arch():
    p = P(715.95, 182, "vr"); p.open("translate(0 8)"); r = random.Random(6); W = 715.95; q = lambda o: ((20, 133 + o), (210, 26 + o), (506, 26 + o), (696, 133 + o)); S = q(0)
    p.path("M40 128Q358 -6 676 128Z", p.lin((0, "#08050b", .9), (1, "#120c17", .9)))
    for i in range(-7, 8):   # 欄間の鉄の飾り
        x = 358 + i * 40; h = 78 * (1 - (i / 8.2) ** 2); p.rect(x - 2.2, 128 - h, 4.4, h, p.lin(lit(IRON, .3), lit(IRON, -.5), x=1, y=.2)); p.path(star(x, 128 - h * .5, 8), p.lin(lit(IRON, .45), lit(IRON, -.4)))
    p.o.append(f'<path d="M{S[0][0]} {S[0][1]}C{S[1][0]} {S[1][1]} {S[2][0]} {S[2][1]} {S[3][0]} {S[3][1]}" fill="none" stroke="#0b070d" stroke-width="20"/>'); blocks(p, [S], (17,), -11, 11, r, COLD, .03)
    for y, h, a, b in ((126, 6, .42, .12), (132, 17, .08, -.42), (149, 4, -.6, -.4), (153, 6, .2, -.4)): p.rect(0, y, W, h, p.lin(lit(STONE, a), lit(STONE, b)))
    for i in range(1, 7): p.rect(i * W / 7 - 1, 132, 2.4, 17, p.lin((0, "#050208", .5), (.5, "#050208", .5), (1, COLD, .2), x=1, y=0))
    for x in range(26, 700, 34): bolt(p, x, 141, 2.6)
    p.path("M358 -6L369 26Q366 44 358 46Q350 44 347 26Z", p.lin(lit(IRON, .55), (.5, IRON), lit(IRON, -.5), x=.5)); p.ell(358, 28, 26, 22, p.glow(RED, .5)); p.ell(358, 28, 6.4, 6.4, p.rad("#ffc2c8", (.4, RED), "#4a0714", cx=.38, cy=.3, r=.8)); p.close(); return p
def floor():
    W, H = 722, 164.46; p = P(W, H, "vf"); r = random.Random(9); p.rect(0, 0, W, H, p.lin("#1a141c", "#0a070b")); p.rect(0, 0, W, 5, p.lin(lit(STONE, .26), lit(STONE, -.2))); p.rect(0, 5, W, 12, p.lin(lit(STONE, -.5), lit(STONE, -.8))); y = 18
    for i, h in enumerate((20, 25, 30, 35, 37)):
        n = (7, 6, 5, 5, 4)[i]; o = (0, .5, .2, .7, .35)[i]
        for j in range(-1, n + 1):
            x = (j + o) * W / n; w = W / n; s = random.Random(i * 50 + j % n); c = lit("#3a3342", s.uniform(-.42, -.06))
            p.rect(x + .8, y + .8, w - 1.6, h - 1.6, p.lin(lit(c, .16), (.25, c), lit(c, -.42), x=.12), 3); p.rect(x + 3, y + 1, w - 6, 1.4, p.lin((0, COLD, .05), (.5, COLD, .26), (1, COLD, .05), x=1, y=0), .7)
            if s.random() < .38: u = x + w * s.uniform(.35, .65); v = y + h * .52; p.ell(u, v, w * .26, h * .26, p.rad("#7a1a30", (.6, "#4a0f20", .9), (1, "#3a0a18", 0), cx=.5, cy=.4, r=.52)); p.ell(u - w * .04, v - h * .08, w * .13, h * .06, p.glow("#ffb8c4", .7))
        y += h
    p.rect(0, 17, W, 40, p.lin((0, "#030105", .6), (1, "#030105", 0))); return p

def far(kind):   # 奥の地下回廊：石積みの壁に、鉄格子の房がならぶ
    W, H, oy = (440, 790, 90) if kind == "g" else (1170, 960, 40); p = P(W, H, "v" + kind); r = random.Random(12); A = "#1b1622"; p.open(f"translate(0 {-oy})"); c = lambda x, k=.55: mix(x, A, k)
    top = lambda x: 90 if kind == "g" else 40
    if kind == "g": p.rect(0, 90, W, 790, p.lin("#0b080e", (.4, "#191420"), "#0a070c"))
    else: p.path("M5 1000V210Q585 30 1165 210V1000Z", p.lin("#120d17", (.4, "#1d1724"), "#0a070c")); p.d.append('<clipPath id="fw"><path d="M5 1000V210Q585 30 1165 210V1000Z"/></clipPath>'); p.o.append('<g clip-path="url(#fw)">')
    y, k = top(0), 0
    while y < 880:
        n = round(W / 73.3); w = W / n; o = .5 if k % 2 else 0
        for j in range(-1, n + 1): s = random.Random(k * 40 + j % n); g = c(lit(STONE, s.uniform(-.4, .0)), .35); p.rect((j + o) * w + 1, y + 1, w - 2, 34, p.lin(lit(g, .1), (.3, g), lit(g, -.4), x=.15), 3)
        y += 36; k += 1
    if kind == "p": p.o.append("</g>"); [p.path(f"M{5+i} 1000V{210+i*.9}Q585 {30+i*1.25} {1165-i} {210+i*.9}V1000H{1165-j}V{210+j*.9}Q585 {30+j*1.25} {5+j} {210+j*.9}V1000Z", p.lin(lit(STONE, a), lit(STONE, b))) for i, j, a, b in ((0, 9, .14, -.3), (9, 13, -.7, -.6), (13, 24, -.05, -.45))]
    cells = ((110, 78), (330, 78)) if kind == "g" else ((140, 84), (1030, 84))
    for cx, w in cells:
        D = lambda g: f"M{cx-w+g} 868V{440+g*.5}Q{cx-w+g} {358+g} {cx} {350+g}Q{cx+w-g} {358+g} {cx+w-g} {440+g*.5}V868Z"
        p.path(D(-17), p.lin(lit(STONE, -.05), lit(STONE, -.55), x=.3)); p.path(D(-6), p.lin(lit(STONE, -.6), lit(STONE, -.2))); p.path(D(0), p.rad("#3f1020", (.5, "#1d0810"), "#060206", cx=.5, cy=.75, r=.7)); p.ell(cx, 800, 60, 60, p.glow(RED, .28))
        i0 = f"{p.pre}c{cx}"; p.d.append(f'<clipPath id="{i0}"><path d="{D(0)}"/></clipPath>'); p.o.append(f'<g clip-path="url(#{i0})">'); [p.rect(cx + i * 24 - 3, 340, 6, 530, p.cyl(c(IRON, .3))) for i in range(-3, 4)]; [p.rect(cx - w, y, 2 * w, 7, p.lin(lit(c(IRON, .3), .25), lit(IRON, -.6))) for y in (470, 640, 810)]; p.o.append("</g>")
        # 上の段：小さな明かりとり
        p.path(f"M{cx-26} 270V204Q{cx-26} 176 {cx} 168Q{cx+26} 176 {cx+26} 204V270Z", p.lin(lit(STONE, -.7), lit(STONE, -.1))); p.path(f"M{cx-20} 266V206Q{cx-20} 183 {cx} 176Q{cx+20} 183 {cx+20} 206V266Z", p.lin("#2a3568", "#0c0e22")); [p.rect(cx + i * 12 - 1.6, 176, 3.2, 92, p.cyl(c(IRON, .4))) for i in (-1, 0, 1)]
    for x in ((0, 220, 440) if kind == "g" else (30, 256, 914, 1140)):
        g = c(STONE, .25); p.rect(x - 15, 96 if kind == "g" else 250, 30, 772, p.lin(lit(g, -.7), (.3, lit(g, -.15)), (.45, lit(g, .12)), (.7, lit(g, -.35)), lit(g, -.75), x=1, y=0)); [p.rect(x - 21, y, 42, h, p.lin(lit(g, .25), lit(g, -.5)), 2) for y, h in ((300, 8), (308, 12), (842, 10), (852, 16))]
        p.ell(x, 452, 66, 66, p.glow("#7fa8ff", .36)); p.path(f"M{x-9} 470H{x+9}L{x+4} 484H{x-4}Z", p.lin(lit(IRON, .3), lit(IRON, -.5))); p.path(f"M{x} 436Q{x+8} 452 {x} 466Q{x-8} 452 {x} 436Z", p.lin("#4a68f0", (.5, "#9cc4ff"), "#f4f8ff"))
    p.rect(0 if kind == "g" else 5, 300, W if kind == "g" else 1160, 10, p.lin(lit(c(STONE), .2), lit(c(STONE), -.5))); p.rect(0 if kind == "g" else 5, 600, W if kind == "g" else 1160, 280 if kind == "g" else 400, p.lin((0, "#060308", 0), (1, "#060308", .8))); p.rect(0, 90, W, 120, p.lin((0, "#030105", .7), (1, "#030105", 0))) if kind == "g" else None; p.close(); return p

def lantern():
    p = P(217.6, 322.24, "vl"); p.open("translate(0 0)"); f = IRON; c = 108.8; p.path(ell(c, 12, 11, 12) + ell(c, 12, 6, 7), p.lin(lit(f, .5), lit(f, -.5)), EO); p.rect(c - 5, 20, 10, 16, p.cyl(f))
    p.path(f"M{c-92} 72Q{c-40} 62 {c-22} 34H{c+22}Q{c+40} 62 {c+92} 72Z", p.lin(lit(f, .4), (.5, f), lit(f, -.6), x=.4)); p.rect(12, 70, 193.6, 13, p.lin(lit(f, .42), (.4, f), lit(f, -.6)), 4)
    p.path("M30 83H187.600L194 280H23.600Z", p.rad((0, "#dfeaff", .75), (.3, "#7fa0ff", .5), (1, "#141a3c", .72), cx=.5, cy=.55, r=.62)); p.ell(c, 178, 74, 92, p.glow("#8fb0ff", .75))
    p.rect(c - 17, 214, 34, 66, p.lin("#bfc4dc", (.35, "#f4f6ff"), (.7, "#a9adca"), "#6a6c8c", x=1, y=0), 5); p.path(f"M{c-17} 218Q{c-19} 240 {c-13} 246Q{c-8} 244 {c-9} 226Q{c} 232 {c+8} 224Q{c+8} 252 {c+13} 252Q{c+18} 248 {c+17} 218Z", p.lin("#ffffff", "#b4b8d4")); p.ell(c, 216, 17, 5, p.lin("#ffffff", "#c4c8e4")); p.rect(c - 1.4, 204, 2.8, 12, "#1a1830")
    p.path(f"M{c} 134Q{c+25} 176 {c+13} 198Q{c} 214 {c-13} 198Q{c-25} 176 {c} 134Z", p.lin((0, "#3a56f0", .5), (.45, "#6f9cff"), "#4a6af0")); p.path(f"M{c} 158Q{c+15} 184 {c+7} 200Q{c} 208 {c-7} 200Q{c-15} 184 {c} 158Z", p.lin("#a8d4ff", (.6, "#ffffff"), "#9cc4ff"))
    for a, b, s in ((24, 17, 0), (c - 4, c - 4, 0), (184, 191, 0)): p.path(f"M{a} 83H{a+(9 if a!=c-4 else 8)}L{b+(9 if a!=c-4 else 8)} 282H{b}Z", p.cyl(f))
    for x0, x1 in ((33, c - 4), (c + 4, 184)): m = (x0 + x1) / 2; p.path(f"M{x0} 83H{x1}V106Q{x1-4} 90 {m} 88Q{x0+4} 90 {x0} 106Z", p.lin(lit(f, .1), lit(f, -.4)))
    p.rect(8, 280, 201.6, 13, p.lin(lit(f, .42), (.4, f), lit(f, -.6)), 4); p.path("M18 293H199.600L176 316H41.600Z", p.lin(lit(f, .12), lit(f, -.7))); [bolt(p, x, 286.5, 3.4) for x in (24, c, 193)]; p.close(); return p
def ladder():
    W, H = 159.54, 513.25; p = P(W, H, "vd"); f = lit(IRON, .02)
    for i in range(10): y = 24 + i * 50; p.rect(10, y + 7, W - 20, 6, p.lin((0, "#030105", .6), (1, "#030105", 0))); p.rect(8, y, W - 16, 8.5, p.lin(lit(f, .5), (.4, f), lit(f, -.65)), 3)
    for x in (2, W - 16): p.rect(x, 4, 14, H - 6, p.cyl(f), 4); p.ell(x + 7, 6, 8, 6, p.ball(lit(f, .1))); [bolt(p, x + 7, 28 + i * 50, 3) for i in range(10)]; p.rect(x - 2, H - 12, 18, 11, p.lin(lit(f, .3), lit(f, -.6)), 3)
    return p
def pot():
    p = P(228, 276, "vt", 152); p.open("translate(0 -34)"); s = STONE; c = 265.5; p.shadow(c, 305, 40, 5)
    p.path(f"M{c-32} 252H{c+32}Q{c+33} 284 {c+20} 297H{c-20}Q{c-33} 284 {c-32} 252Z", p.lin(lit(s, -.45), (.32, lit(s, .32)), (.6, s), lit(s, -.7), x=1, y=.25)); [p.path(f"M{c+x-4} 257Q{c+x} 253 {c+x+4} 257L{c+x*.8+2.4} 290H{c+x*.8-2.4}Z", p.lin((0, "#0a0610", .4), (1, COLD, .12), x=1, y=0)) for x in (-24, -14, -4, 6, 16, 25)]
    for y, h, e in ((243, 6, 37), (248.5, 6, 33), (294, 5, 24), (299, 7, 28)): p.rect(c - e, y, 2 * e, h, p.lin(lit(s, .42), (.4, s), lit(s, -.6), x=.3), 2.5)
    p.path(star(c, 272, 9), p.lin("#ffb8d8", "#8a3a80")); p.close(); return p
def leaves():
    p = P(228, 276, "vw", 152); p.open("translate(0 -34)"); c = 265.5; p.ell(c, 160, 90, 100, p.glow("#e07ac8", .3))
    L = [((-8, 250), (-62, 196), (-96, 150), (-104, 176), 17, 0), ((8, 250), (62, 200), (92, 120), (106, 150), 17, 0), ((-4, 250), (-52, 170), (-70, 90), (-84, 104), 19, 1), ((4, 250), (46, 160), (66, 70), (88, 84), 19, 1), ((0, 250), (-20, 160), (16, 80), (-10, 40), 21, 2)]
    for a, b, d, e, w, z in L:
        q = [(c + x, y) for x, y in (a, b, d, e)]; T = [bez(q, i / 14) for i in range(15)]; l, r2 = [], []
        for i, (x, y) in enumerate(T):
            u, v = T[max(0, i - 1)], T[min(14, i + 1)]; dx, dy = v[0] - u[0], v[1] - u[1]; n = math.hypot(dx, dy); t = i / 14; k = w * (.42 + 1.5 * t * (1 - t)) * (1 - t ** 3); l.append((x - dy / n * k, y + dx / n * k)); r2.append((x + dy / n * k, y - dx / n * k))
        J = lambda A: "L".join(f"{x:.1f} {y:.1f}" for x, y in A); h = ("#8a3f92", "#b358ae", "#cf74bc")[z]; p.path(f"M{J(l)}L{J(T[::-1])}Z", p.lin(mix(h, "#ffe0f0", .55), (.5, h), mix(h, "#1c0a2c", .7))); p.path(f"M{J(r2)}L{J(T[::-1])}Z", p.lin(mix(h, "#ffd0ea", .25), (.5, mix(h, "#2a1040", .25)), mix(h, "#1c0a2c", .8)))
        [p.ell(*T[i], 2.2 - i * .1, 2.2 - i * .1, p.rad("#fff4fb", (.5, "#ffc4e6"), (1, "#ff9ad4", 0), cx=.5, cy=.5, r=.5)) for i in (4, 6, 8, 10)]
    p.close(); return p
def orb():
    p = P(63, 41, "vo", -2); p.open("translate(0 2)"); R1 = f'<g transform="rotate(-14 29.500 18.500)">'; ring = "M-1 18.500a30.500 7.400 0 0 1 61 0a30.500 7.400 0 0 1 -61 0ZM6 18.200a23.500 4.600 0 0 0 47 0a23.500 4.600 0 0 0 -47 0Z"; g = p.lin((0, "#8f90a8", .5), (.3, "#e8e6f4"), (.6, "#a5a2ba"), (1, "#6a6880", .5), x=1, y=0)
    p.o.append(R1); p.path(ring, g, EO); p.o.append("</g>"); p.ell(29.5, 18.5, 17, 17, p.rad("#e4e2f0", (.35, "#a19eb4"), (.75, "#57546a"), "#2c2938", cx=.34, cy=.28, r=.85)); [p.ell(x, y, a, a * .8, p.rad((0, "#3e3b4e", .7), (.7, "#4e4a60", .5), (1, "#d8d4e8", .25), cx=.4, cy=.35, r=.6)) for x, y, a in ((23, 13, 3), (35, 10, 2), (33, 27, 3.4), (20, 24, 2), (40, 19, 1.8))]
    p.d.append('<clipPath id="voc"><rect x="-6" y="18.500" width="80" height="30"/></clipPath>'); p.o.append(R1 + '<g clip-path="url(#voc)">'); p.path(ring, g, EO); p.o.append("</g></g>"); p.close(); return p
def ceiling():   # 天井：とがったリブがならぶ、石のヴォールト
    W, H = 1444, 602; p = P(W, H, "vc"); p.rect(0, 0, W, H, p.lin("#060408", (.35, "#17121c"), "#231d2a")); y, k = 236, 0
    while y < H:
        for j in range(-1, 14): r = random.Random(k * 50 + (j % 13)); g = mix(lit(STONE, r.uniform(-.45, -.1)), "#17121c", .5); w = W / 13; p.rect((j + (.5 if k % 2 else 0)) * w + 1, y + 1, w - 2, 44, p.lin(lit(g, .09), (.3, g), lit(g, -.4), x=.15), 3)
        y += 46; k += 1
    n = 6; w = W / n
    for i in range(n):
        x = i * w; A = lambda o, t: f"M{x+o} 262Q{x+o+6} {110+t} {x+w/2} {28+t}Q{x+w-o-6} {110+t} {x+w-o} 262Z"; p.path(f"M{x} 0H{x+w}V262H{x}Z", p.lin("#040206", (.6, "#110c15"), "#1b1521")); p.path(A(4, 0), p.lin(lit(STONE, -.35), lit(STONE, -.12))); p.path(A(15, 12), p.lin(lit(STONE, -.75), lit(STONE, -.5))); p.path(A(22, 20), p.rad("#2a2236", (.6, "#16111c"), "#08050b", cx=.5, cy=.95, r=.95))
        for d in (-1, 1): p.path(f"M{x+w/2-1} 48Q{x+w/2+d*46} 120 {x+w/2+d*58} 262H{x+w/2+d*66}Q{x+w/2+d*54} 116 {x+w/2+1} 48Z", p.lin(lit(STONE, -.5), lit(STONE, -.25)))
        p.ell(x + w / 2, 34, 13, 11, p.ball(lit(STONE, -.1), .3)); p.path(star(x + w / 2, 34, 8), p.lin(lit(STONE, .5), lit(STONE, -.3)))
    for i in range(n + 1): x = i * w; p.rect(x - 9, 262, 18, 340, p.lin(lit(STONE, -.75), (.35, lit(STONE, -.2)), (.6, lit(STONE, -.45)), lit(STONE, -.8), x=1, y=0)); p.path(f"M{x-24} 246H{x+24}Q{x+20} 268 {x+9} 278H{x-9}Q{x-20} 268 {x-24} 246Z", p.lin(lit(STONE, .1), lit(STONE, -.6), x=.3)); p.rect(x - 27, 238, 54, 9, p.lin(lit(STONE, .25), lit(STONE, -.4)), 2)
    p.rect(0, 0, W, 130, p.lin((0, "#030105", .85), (1, "#030105", 0))); return p

if __name__ == "__main__":
    for f, q in {"parts/grim_shelf": shelf(0), "parts/grim_shelf_b": shelf(1), "parts/grim_shelf_c": shelf(2), "parts/stone_floor": floor(), V + "pillar": pillar(), V + "grand_arch": grand(), V + "arch": arch(), V + "lantern": lantern(), V + "ladder": ladder(), "parts/vault_plant_pot": pot(), "parts/vault_plant_leaves": leaves(), "parts/vault_orb": orb(), "parts/vault_ceiling": ceiling(), V + "far_gallery": far("g"), V + "far_pavilion": far("p")}.items(): open(R + f + ".svg", "w", encoding="utf8").write(q.svg()); print(f, os.path.getsize(R + f + ".svg") // 1024, "KB")
    c = R + "parts/vault_ceiling.svg"; s = open(c, encoding="utf8").read(); open(c, "w", encoding="utf8").write(s.replace("<svg ", '<svg preserveAspectRatio="xMidYMax slice" ', 1))
    open(R + "parts/vault_gate.svg", "w", encoding="utf8").write(gate().svg().replace('viewBox="300 0 475 560"', 'viewBox="300 290 475 560"'))
