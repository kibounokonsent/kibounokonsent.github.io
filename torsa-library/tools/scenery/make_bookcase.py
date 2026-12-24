"""本棚の絵（bookcase_b2・bookcase_c・bookcase_d）を作るプログラム
使いかた：図書館のフォルダで  python3 tools/scenery/make_bookcase.py
できるもの：assets/parts/ と assets/themes/（棟）/ の bookcase_*.svg（このあと tools/optimize/rasterize.js で .webp にする）
・段の高さ（SHELF）は館内の本の置き場所と合わせてあるので、変えないこと
・棚に何を並べるかは ROWS。"*" はすきまをうめる本、("set", 冊数) は全集、("p", 名前) は小物
"""
import math, os, random, re
from paint import auto  # 枠線なし・1色塗りはグラデーションに
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "")
W, H = 480, 730.4
SHELF = [216, 332, 448, 564, 680]      # 棚板の上の面
X0, X1 = 57, 423                        # 棚の内がわ
f = lambda v: ("%.1f" % v).rstrip("0").rstrip(".") if v else "0"
def rgb(h): return [int(h[i:i+2], 16) for i in (1, 3, 5)]
def mix(a, b, t): return "#" + "".join("%02x" % round(x + (y - x) * t) for x, y in zip(rgb(a), rgb(b)))
lum = lambda c: sum(k * v for k, v in zip((.3, .59, .11), rgb(c))) / 255
def star(x, y, r, k=1): return f"M{f(x)} {f(y-r*k)}Q{f(x)} {f(y)} {f(x+r)} {f(y)}Q{f(x)} {f(y)} {f(x)} {f(y+r*k)}Q{f(x)} {f(y)} {f(x-r)} {f(y)}Q{f(x)} {f(y)} {f(x)} {f(y-r*k)}Z"
def moon(x, y, r): return f"M{f(x+r*.2)} {f(y-r)}A{f(r)} {f(r)} 0 1 0 {f(x+r)} {f(y+r*.42)} {f(r*.8)} {f(r*.8)} 0 1 1 {f(x+r*.2)} {f(y-r)}Z"

T = {
 "main": dict(wood="#9a704d", dk="#5f402b", lt="#cfa276", back="#2b1d17", gold="#dcb668", crystal=("#3d4aa1", "#5fa9f5", "#d6ecff"), boss="moon", pot="#b0754d",
   books=["#7a2f3a", "#8c4a3c", "#5b3a2c", "#3f5478", "#345a72", "#2f4a63", "#55457c", "#70518a", "#8a6a3a", "#3f5c4c", "#6b2d4d", "#2c2b45", "#a08355"]),
 "east": dict(wood="#8a4a3b", dk="#52261f", lt="#c47a5e", back="#26120f", gold="#e6b765", crystal=("#a9651f", "#ffb950", "#fff0c4"), boss="sun", pot="#9a4f3c",
   books=["#8a3230", "#6c2430", "#a0533a", "#4a2a24", "#7c5a2c", "#a9803f", "#3e5146", "#2f4550", "#5c3558", "#3a2030", "#8d6b4a", "#264047", "#703c28"]),
 "west": dict(wood="#5a6781", dk="#2f374b", lt="#96a5c2", back="#141826", gold="#cdd2e2", crystal=("#6a2a96", "#cf6cf5", "#fbdcff"), boss="star", pot="#5f6c88",
   books=["#2f3b66", "#3d4f7e", "#25294a", "#55508a", "#7a70a8", "#4b3f6e", "#6d7a92", "#8c97ab", "#384a5c", "#5e3f66", "#1f2438", "#486a80", "#a8a4bd"]),
 "annex": dict(wood="#8a5f41", dk="#4d3322", lt="#c19468", back="#201812", gold="#d9bd72", crystal=("#1f7a55", "#58dfa0", "#dcffe9"), boss="leaf", pot="#a56f4a",
   books=["#2f5a47", "#47705a", "#6a7a4a", "#23423a", "#7c5a36", "#5a3c2a", "#9a7a48", "#3c5662", "#7a3f38", "#2c3a3a", "#8c8460", "#54406a", "#a58d5c"]),
}
# 棚ごとの並び（上の段から）
ROWS = {
 "b2": [["*", ("set", 5), "*", ("p", "crystal"), "*", ("p", "pot"), ("set", 4), "*"],
        [("set", 6), "*", ("p", "hourglass"), "*", ("lean", 2), ("p", "stack"), "*"],
        ["*", ("p", "globe"), "*", ("set", 7), "*", ("p", "crystal"), "*"],
        [("p", "pot"), "*", ("set", 5), "*", ("lean", 1), ("p", "sheep"), "*"],
        [("big", 6), "*", ("p", "scrolls"), "*", ("big", 4), ("p", "pot")]],
 "c":  [[("set", 8), "*", ("p", "clock"), "*", ("lean", 2), ("p", "crystal"), "*"],
        ["*", ("p", "pot"), "*", ("set", 5), "*", ("p", "ink"), ("p", "stack")],
        [("p", "scrolls"), "*", ("set", 6), "*", ("lean", 1), ("p", "hourglass"), "*"],
        ["*", ("p", "crystal"), ("set", 4), "*", ("p", "openbook"), "*", ("set", 5)],
        [("p", "pot"), ("big", 5), "*", ("p", "globe"), "*", ("big", 5)]],
 "d":  [["*", ("p", "stack"), "*", ("set", 6), "*", ("p", "globe"), "*"],
        [("p", "crystal"), "*", ("set", 7), "*", ("p", "box"), "*", ("lean", 2), "*"],
        ["*", ("set", 4), "*", ("p", "sheep"), "*", ("set", 5), ("p", "pot")],
        [("p", "openbook"), "*", ("lean", 1), ("p", "crystal"), "*", ("set", 6), "*"],
        [("big", 5), "*", ("p", "stack"), "*", ("big", 6), ("p", "scrolls")]],
}

class Case:
    def __init__(s, th, key):
        s.t, s.r, s.o, s.glow = T[th], random.Random(f"{key}-7"), [], []
        s.key = key; s.last = None
    def col(s):
        while True:
            c = s.r.choice(s.t["books"])
            if c != s.last: s.last = c; return mix(c, s.r.choice(["#000000", "#ffffff"]), s.r.uniform(0, .1))
    # 立てた本：背はまるく、頭は少しへこむ。バンド・題簽・箔押しで装丁を変える
    def book(s, x, b, w, h, c, kind, lab=None):
        g, o, y = s.t["gold"], [], b - h
        if lum(c) > .52: g = mix(g, "#3a2410", .55)
        o.append(f'<path d="M{f(x)} {f(b)}V{f(y+1.6)}Q{f(x+w/2)} {f(y-1.4)} {f(x+w)} {f(y+1.6)}V{f(b)}Z" fill="{c}"/>')
        ln = lambda yy, t=1, op=.9, col=None: o.append(f'<rect x="{f(x)}" y="{f(yy)}" width="{f(w)}" height="{f(t)}" fill="{col or g}" opacity="{op}"/>')
        cx = x + w / 2
        if kind == "bands":
            n = 5; top, bot = y + h * .1, b - h * .1; st = (bot - top) / n
            lab = lab or s.r.choice(["#6d2228", "#1f2420", "#2d4436", "#3a2433"])
            o.append(f'<rect x="{f(x+.6)}" y="{f(top+st+1)}" width="{f(w-1.2)}" height="{f(st-1)}" fill="{lab}"/>')
            for q in (.3, .55): o.append(f'<rect x="{f(cx-w*.27)}" y="{f(top+st*(1+q))}" width="{f(w*.54)}" height="1.1" fill="{s.t["gold"]}" opacity=".9"/>')
            for i in range(n + 1):
                yy = top + st * i - 1.3
                o.append(f'<rect x="{f(x-.3)}" y="{f(yy+2)}" width="{f(w+.6)}" height="1.5" fill="#000" opacity=".38"/><rect x="{f(x-.3)}" y="{f(yy)}" width="{f(w+.6)}" height="2.6" rx="1" fill="{mix(c,"#ffffff",.2)}"/>')
                if i < n and i != 1 and w > 9: o.append(f'<path d="{star(cx, top+st*(i+.5)+.4, min(w*.24, st*.3))}" fill="{g}" opacity=".85"/>')
            ln(y + 3.4, .9, .8); ln(b - 4.4, .9, .8)
        elif kind == "ornate":
            ln(y + 4, 1.4); ln(y + 7, .7, .8); ln(b - 8, .7, .8); ln(b - 5.6, 1.4)
            o.append(f'<rect x="{f(x+w*.18)}" y="{f(y+11)}" width="{f(w*.64)}" height="{f(h-23)}" rx="{f(w*.3)}" fill="none" stroke="{g}" stroke-width=".9" opacity=".8"/>')
            o.append(f'<path d="{(moon if s.r.random()<.5 else star)(cx, y+h*.33, w*.2)}" fill="{g}"/><path d="{star(cx, y+h*.62, w*.2, 1.7)}" fill="{g}" opacity=".85"/>')
        elif kind == "vellum":
            ink = "#5a4330"
            ln(y + h * .2, .7, .5, ink); ln(y + h * .46, .7, .5, ink)
            for i in range(3): o.append(f'<path d="M{f(x+w*.22)} {f(y+h*(.26+.06*i))}h{f(w*(.56-.1*(i==2)))}" stroke="{ink}" stroke-width=".9" opacity=".75"/>')
            o.append(f'<path d="M{f(x)} {f(b-h*.2)}h{f(w)}M{f(x)} {f(b-h*.17)}h{f(w)}" stroke="#a2433a" stroke-width=".8" opacity=".6"/>')
        elif kind == "label":
            o.append(f'<rect x="{f(x+1.2)}" y="{f(y+h*.16)}" width="{f(w-2.4)}" height="{f(h*.25)}" rx=".8" fill="#efe2c2"/><rect x="{f(x+2.2)}" y="{f(y+h*.16+1.2)}" width="{f(w-4.4)}" height="{f(h*.25-2.4)}" fill="none" stroke="#8c6a3c" stroke-width=".6"/>')
            for q in (.23, .28, .33): o.append(f'<rect x="{f(cx-w*.2)}" y="{f(y+h*q)}" width="{f(w*.4)}" height=".9" fill="#5a4330" opacity=".75"/>')
            ln(b - h * .14, 1, .75); ln(b - h * .14 + 2.4, .6, .6)
        else:  # cloth：布装。細い金の線と小さな題字
            ln(y + h * .12, 1, .8); ln(y + h * .15, .6, .7); ln(b - h * .1, 1, .8)
            for i in range(s.r.choice([3, 4, 5])): o.append(f'<rect x="{f(cx-w*.17)}" y="{f(y+h*.24+i*h*.062)}" width="{f(w*.34)}" height="{f(h*.038)}" rx=".6" fill="{g}" opacity=".7"/>')
        o.append(f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="url(#rd)"/><path d="M{f(x+.8)} {f(y+2)}Q{f(cx)} {f(y-.6)} {f(x+w-.8)} {f(y+2)}" stroke="#fff" stroke-opacity=".3" stroke-width=".9" fill="none"/>')
        return "".join(o)
    def style(s): return s.r.choices(["bands", "cloth", "ornate", "label", "vellum"], [32, 30, 14, 14, 10])[0]
    def one(s, hi, big=False):
        k = s.style(); c = mix("#d9c7a0", s.col(), .12) if k == "vellum" else s.col()
        w = s.r.uniform(15, 22) if big else s.r.uniform(8.5, 17); h = s.r.uniform(.86, .98) * hi if big else s.r.uniform(.64, .93) * hi
        return ("b", w, h, c, k, None)
    def items(s, tok, hi):
        n = tok[1]
        if tok[0] in ("set", "big"):
            if tok[0] == "big": return [s.one(hi, True) for _ in range(n)]
            c, k, w, h, lab = s.col(), s.r.choice(["bands", "bands", "ornate", "cloth"]), s.r.uniform(10, 13.5), s.r.uniform(.72, .92) * hi, s.r.choice(["#6d2228", "#1f2420", "#2d4436"])
            return [("b", w, h, c, k, lab) for _ in range(n)]
        if tok[0] == "lean":
            out = []
            for i in range(n): q = s.one(hi * .94); out.append(("l",) + q[1:] + (s.r.uniform(8, 11) + 0,))
            return out
        return [("p", PW[n], n)]
    def row(s, toks, base, hi):
        L = [t if t == "*" else s.items(t, hi) for t in toks]
        wd = lambda q: q[1] if q[0] != "l" else q[1] + 1.2 + (q[2] * .17 if True else 0)
        used = sum(wd(q) for t in L if t != "*" for q in t) + 5 * sum(1 for t in L if t != "*" and t[0][0] == "p")
        free = (X1 - X0 - 5) - used; stars = [i for i, t in enumerate(L) if t == "*"]
        for k, i in enumerate(stars):
            quota = free / (len(stars) - k); L[i] = []
            while quota > 9:
                q = s.one(hi)
                if q[1] > quota: q = q[:1] + (quota if quota < 20 else q[1],) + q[2:]
                L[i].append(q); quota -= q[1]; free -= q[1]
        x = X0 + 2.5 + max(0, free) / 2
        for t in L:
            for q in t:
                if q[0] == "b": s.o.append(s.book(x, base, *q[1:])); x += q[1]
                elif q[0] == "l":
                    # 左の本にもたれた本
                    a = math.degrees(math.asin(.17)); s.o.append(f'<g transform="rotate({f(-a)} {f(x+q[1]+q[2]*.17)} {f(base)})">' + s.book(x + q[2] * .17, base, *q[1:6]) + "</g>"); x += wd(q)
                else: x += 2.5; PROP[q[2]](s, x + q[1] / 2, base); x += q[1] + 2.5
        # 上の棚板が落とす影と、足もとの暗がり
        s.o.append(f'<rect x="{X0}" y="{f(base-112 if base>216 else 107)}" width="{X1-X0}" height="34" fill="url(#ts)"/><rect x="{X0}" y="{base-9}" width="{X1-X0}" height="9" fill="url(#fs)"/>')

# ---------- 小物 ----------
PW = dict(pot=40, crystal=26, globe=38, hourglass=22, scrolls=50, ink=34, sheep=46, box=38, clock=34, openbook=50, stack=50)
def embed(path, x, y, w, h, flip=False, pre=""):
    """もとからある部品（鉢・ツタ）を、id がぶつからないようにして中に入れる"""
    t = open(R + path, encoding="utf8").read(); m = re.search(r'viewBox="([^"]+)"', t).group(1); body = t[t.index(">", t.index("<svg")) + 1:t.rindex("</svg>")]
    body = re.sub(r'\bid="([^"]+)"', lambda k: f'id="{pre}{k[1]}"', body); body = re.sub(r'url\(#([^)]+)\)', lambda k: f"url(#{pre}{k[1]})", body); body = re.sub(r'href="#([^"]+)"', lambda k: f'href="#{pre}{k[1]}"', body)
    g = f'<svg x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" viewBox="{m}" preserveAspectRatio="none">{body}</svg>'
    return f'<g transform="translate({f(2*x+w)} 0) scale(-1 1)">{g}</g>' if flip else g
def shadow(s, x, b, w): s.o.append(f'<ellipse cx="{f(x)}" cy="{b-1}" rx="{f(w)}" ry="3" fill="#000" opacity=".45"/>')
def p_pot(s, x, b):
    t = open(R + "assets/parts/aloe.svg", encoding="utf8").read(); a = [float(v) for v in re.search(r'viewBox="([^"]+)"', t).group(1).split()]; w = 58; h = w * a[3] / a[2]
    s.pots = getattr(s, "pots", 0) + 1; s.o.append(embed("assets/parts/aloe.svg", x - w / 2, b - h + 1.5, w, h, s.pots % 2 == 0, f"a{s.pots}"))
def p_crystal(s, x, b):
    c = s.t["crystal"]; s.glow.append((x, b - 17))
    s.o.append(f'<circle cx="{f(x)}" cy="{b-18}" r="34" fill="url(#cg)"/><path d="M{f(x-9)} {b}h18l-2.500-5h-13z" fill="{s.t["gold"]}"/><path d="M{f(x-9)} {b-1}h18" stroke="#000" stroke-opacity=".35"/><circle cx="{f(x)}" cy="{b-17}" r="13" fill="url(#cb)"/><path d="M{f(x-8)} {b-22}q3-6 9-6.500" stroke="#fff" stroke-opacity=".75" stroke-width="1.8" fill="none" stroke-linecap="round"/>')
def p_globe(s, x, b):
    g = s.t["gold"]; shadow(s, x, b, 15); y = b - 31
    s.o.append(f'<path d="M{f(x-12)} {b}q12-7 24 0z" fill="{s.t["dk"]}"/><path d="M{f(x)} {b-3}v-10" stroke="{g}" stroke-width="3"/><circle cx="{f(x)}" cy="{y}" r="16" fill="url(#gl)"/><path d="M{f(x-9)} {y-8}q6-5 9 0t6 1q-2 7-8 6t-7-7zM{f(x+1)} {y+4}q7-3 10 1q-2 7-7 8q-4-4-3-9zM{f(x-13)} {y+3}q5-1 6 4q-2 4-4 3z" fill="#c9b27a" opacity=".85"/><g fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".7"><ellipse cx="{f(x)}" cy="{y}" rx="7" ry="16"/><path d="M{f(x-16)} {y}h32"/></g><path d="M{f(x-7)} {y-18.500}A19.500 19.500 0 1 0 {f(x+13)} {y+14.500}" stroke="{g}" stroke-width="2.400" fill="none" transform="rotate(200 {f(x)} {y})"/><circle cx="{f(x-5)}" cy="{y-6}" r="4" fill="#fff" opacity=".22"/>')
def p_hourglass(s, x, b):
    g = s.t["gold"]; shadow(s, x, b, 10)
    s.o.append(f'<path d="M{f(x-7)} {b-4}q0-13 5.500-16q-5.500-3-5.500-16h14q0 13-5.500 16q5.500 3 5.500 16z" fill="#cfe2ee" fill-opacity=".42"/><path d="M{f(x-5.500)} {b-5}q0-6 5.500-8q5.500 2 5.500 8zM{f(x-4.500)} {b-29}h9q-1 6-4.500 9q-3.500-3-4.500-9z" fill="{mix(g,"#ffffff",.2)}"/><path d="M{f(x)} {b-20}v9" stroke="{g}"/><path d="M{f(x-9.500)} {b-4}v-32M{f(x+9.500)} {b-4}v-32" stroke="{s.t["lt"]}" stroke-width="1.800"/><rect x="{f(x-11)}" y="{b-4}" width="22" height="4" rx="1.500" fill="{g}"/><rect x="{f(x-11)}" y="{b-40}" width="22" height="4" rx="1.500" fill="{g}"/>')
def p_scrolls(s, x, b):
    shadow(s, x, b, 23); P = [(x-15, b-7.500), (x, b-7.500), (x+15, b-7.500), (x-7.500, b-20), (x+7.500, b-20), (x, b-32.500)]
    for i, (a, y) in enumerate(P):
        c = ["#e9d9b2", "#dfcaa0", "#efe3c4"][i % 3]; rb = s.t["books"][(i * 3) % 13]
        s.o.append(f'<circle cx="{f(a)}" cy="{f(y)}" r="7.500" fill="{mix(c,"#5a3f22",.35)}"/><circle cx="{f(a)}" cy="{f(y)}" r="6.600" fill="{c}"/><path d="M{f(a-4.500)} {f(y)}a4.500 4.500 0 1 1 4.500 4.500a3.200 3.200 0 1 1 3-3a2 2 0 1 1-2.500-1.500" fill="none" stroke="#8a6a3e" stroke-width="1"/><path d="M{f(a-7.500)} {f(y+.5)}a7.500 7.500 0 0 1 3-6" stroke="{rb}" stroke-width="2.600" fill="none"/>')
def p_ink(s, x, b):
    shadow(s, x, b, 13)
    s.o.append(f'<path d="M{f(x-13)} {b}v-9q0-3 4-4v-4h9v4q4 1 4 4v9z" fill="#27304f"/><path d="M{f(x-10.500)} {b-2}v-7" stroke="#8fa6e0" stroke-width="1.600" opacity=".7"/><rect x="{f(x-10)}" y="{b-19}" width="11" height="3" rx="1" fill="{s.t["gold"]}"/><path d="M{f(x-4)} {b-14}Q{f(x+2)} {b-34} {f(x+15)} {b-50}q2 14-5 25q-6 9-13 12z" fill="#efe9da"/><path d="M{f(x-4)} {b-13}Q{f(x+3)} {b-32} {f(x+14)} {b-47}" stroke="#a89c84" stroke-width=".9" fill="none"/><path d="M{f(x+2)} {b-24}l9-4M{f(x+5)} {b-31}l7-3M{f(x)} {b-19}l8-3" stroke="#c9bfa8" stroke-width=".7"/>')
def p_sheep(s, x, b):  # 眠っている羊の置きもの
    shadow(s, x, b, 20); w = "#f1ebe0"; d = "#d5cbbf"
    s.o.append("".join(f'<circle cx="{f(x+a)}" cy="{f(b+y)}" r="{r}" fill="{d}"/>' for a, y, r in [(-12,-7,7),(-3,-6.5,7),(7,-7,7),(13,-8,6)]) + "".join(f'<circle cx="{f(x+a)}" cy="{f(b+y)}" r="{r}" fill="{w}"/>' for a, y, r in [(-12,-12,7),(-4,-16,8),(6,-15,8),(13,-11,6.5),(1,-10,8)])
      + f'<path d="M{f(x-9)} {b-15}a4 4 0 1 1 5 5M{f(x+3)} {b-17}a3.500 3.500 0 1 1 5 4" stroke="{d}" stroke-width="1.200" fill="none"/><ellipse cx="{f(x-15)}" cy="{b-7}" rx="7.500" ry="6" fill="#6d5a58"/><ellipse cx="{f(x-9)}" cy="{b-10}" rx="4" ry="2" fill="#5a4848" transform="rotate(24 {f(x-9)} {b-10})"/><path d="M{f(x-19)} {b-6.500}q1.800 1.700 3.600 0" stroke="#fff" stroke-width="1.100" fill="none" stroke-linecap="round"/><path d="M{f(x-12)} {b-13}a4 4 0 1 1-3 5" fill="none" stroke="{s.t["gold"]}" stroke-width="2.400" stroke-linecap="round"/><circle cx="{f(x-17)}" cy="{b-13}" r="3.500" fill="{w}"/>')
def p_box(s, x, b):
    c, g = s.t["books"][4], s.t["gold"]; shadow(s, x, b, 18)
    s.o.append(f'<rect x="{f(x-18)}" y="{b-17}" width="36" height="17" rx="1.500" fill="{c}"/><path d="M{f(x-18)} {b-17}q0-11 10-11h16q10 0 10 11z" fill="{mix(c,"#ffffff",.12)}"/><path d="M{f(x-18)} {b-17}h36M{f(x-11)} {b}v-27M{f(x+11)} {b}v-27" stroke="{g}" stroke-width="2"/><rect x="{f(x-4)}" y="{b-20}" width="8" height="8" rx="1.500" fill="{g}"/><path d="M{f(x)} {b-17}v2.500" stroke="#3a2410" stroke-width="1.600"/><rect x="{f(x-18)}" y="{b-28}" width="36" height="28" fill="url(#rd)" opacity=".7"/>')
def p_clock(s, x, b):
    g = s.t["gold"]; shadow(s, x, b, 15)
    s.o.append(f'<path d="M{f(x-15)} {b}v-5h4v-26q11-17 22 0v26h4v5z" fill="{s.t["wood"]}"/><path d="M{f(x-11)} {b-31}q11-17 22 0" stroke="{s.t["lt"]}" stroke-width="1.500" fill="none"/><circle cx="{f(x)}" cy="{b-26}" r="9" fill="{g}"/><circle cx="{f(x)}" cy="{b-26}" r="7.500" fill="#f6efdc"/><path d="M{f(x)} {b-26}v-5M{f(x)} {b-26}l3.500 2" stroke="#33261c" stroke-width="1.300" stroke-linecap="round"/><path d="{moon(x,b-10,3.6)}" fill="{g}"/>')
def p_openbook(s, x, b):  # 書見台にのせてひらいた本
    c = s.t["books"][0]; shadow(s, x, b, 20)
    s.o.append(f'<path d="M{f(x-15)} {b}l5-12h20l5 12z" fill="{s.t["dk"]}"/><path d="M{f(x-25)} {b-8}l3-33q12-4 22 2q10-6 22-2l3 33q-14-4-25 2q-11-6-25-2z" fill="{c}"/><path d="M{f(x-22.500)} {b-10.500}l2.500-30q10-3 20 3v30q-10-6-22.500-3zM{f(x+22.500)} {b-10.500}l-2.500-30q-10-3-20 3v30q10-6 22.500-3z" fill="#f3ead2"/><path d="M{f(x)} {b-37}v29" stroke="#b9a57c" stroke-width="1.400"/>' + "".join(f'<path d="M{f(x-18)} {b-35+i*4.6}q7-2 14.500 1.500M{f(x+18)} {b-35+i*4.6}q-7-2-14.500 1.500" stroke="#9c8b6c" stroke-width=".9" fill="none"/>' for i in (1,2,3,4)) + f'<path d="{star(x-11,b-34,3.4)}" fill="#a03c3c"/>')
def p_stack(s, x, b):  # 平積みの本
    y = b; n = s.r.choice([4, 5]); shadow(s, x, b, 24); g = s.t["gold"]
    for i in range(n):
        h = s.r.uniform(8, 12); w = 49 - i * s.r.uniform(1.6, 3.2); a = x - w / 2 + s.r.uniform(-2, 2); c = s.col(); y -= h
        s.o.append(f'<rect x="{f(a)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="1.600" fill="{c}"/>' + "".join(f'<rect x="{f(a+w*q)}" y="{f(y)}" width="{t}" height="{f(h)}" fill="{g}" opacity=".85"/>' for q, t in ((.08, 1.4), (.13, .8), (.86, .8), (.9, 1.4))) + f'<rect x="{f(a+w*.3)}" y="{f(y+h*.3)}" width="{f(w*.4)}" height="{f(h*.38)}" rx=".8" fill="{g}" opacity=".7"/><rect x="{f(a)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="1.600" fill="url(#rh)"/>')
    s.o.append(f'<path d="M{f(x-5)} {f(y)}q-1-6 5-6q6 0 5 6z" fill="{g}"/><circle cx="{f(x)}" cy="{f(y-7.500)}" r="2" fill="{g}"/><path d="M{f(x-7)} {f(y)}h14" stroke="{g}" stroke-width="1.800"/>')  # 上に小さなベル
PROP = {k[2:]: v for k, v in list(globals().items()) if k.startswith("p_")}

def draw(th, key):
    s = Case(th, key); t = s.t; wd, dk, lt = t["wood"], t["dk"], t["lt"]
    o = s.o
    # 箱と、奥の板
    o.append(f'<rect x="38" y="86" width="404" height="618" fill="{dk}"/><rect x="{X0-2}" y="106" width="{X1-X0+4}" height="580" fill="{t["back"]}"/>')
    for x in range(X0 + 44, X1, 46): o.append(f'<path d="M{x} 106V686" stroke="#000" stroke-opacity=".35" stroke-width="1.500"/><path d="M{x+1.4} 106V686" stroke="{lt}" stroke-opacity=".07"/>')
    o.append(f'<rect x="{X0-2}" y="106" width="{X1-X0+4}" height="580" fill="url(#bk)"/>')
    for i, toks in enumerate(ROWS[key]): s.row(toks, SHELF[i], 92 if i else 90)
    # 水晶のあかりが、となりの本に少しうつる
    for x, y in s.glow: o.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="44" ry="38" fill="url(#cg)" opacity=".45"/>')
    # 棚板：玉縁と、まんなかの真鍮の札差し
    for y in SHELF:
        o.append(f'<rect x="{X0-7}" y="{y+11}" width="{X1-X0+14}" height="9" fill="url(#ts)"/><rect x="{X0-7}" y="{y}" width="{X1-X0+14}" height="12" fill="{wd}"/><rect x="{X0-7}" y="{y}" width="{X1-X0+14}" height="2.600" fill="{lt}"/><rect x="{X0-7}" y="{y+8.6}" width="{X1-X0+14}" height="3.400" fill="{dk}"/>')
        o.append(f'<rect x="222" y="{y+1.2}" width="36" height="9.600" rx="1.600" fill="{t["gold"]}"/><rect x="224.500" y="{y+3}" width="31" height="6" fill="#f2e7ca"/><path d="M230 {y+5}h20M233 {y+7}h14" stroke="#6b5136" stroke-width=".8"/>')
    # 両わきの柱：たてみぞと、段ごとの花の飾り
    for a, fl in ((38, 0), (424, 1)):
        o.append(f'<rect x="{a}" y="92" width="18" height="612" fill="url(#pl)"/><path d="M{a+5.5} 122V676M{a+9} 122V676M{a+12.5} 122V676" stroke="{dk}" stroke-width="1.500" opacity=".75"/><path d="M{a+6.8} 122V676M{a+10.3} 122V676M{a+13.8} 122V676" stroke="{lt}" stroke-width=".7" opacity=".55"/>')
        for y in SHELF: o.append(f'<rect x="{a}" y="{y-3}" width="18" height="18" fill="{wd}"/><rect x="{a+2}" y="{y-1}" width="14" height="14" fill="{dk}" opacity=".45"/><path d="{star(a+9, y+6, 5.6)}" fill="{t["gold"]}" opacity=".9"/>')
        o.append(f'<path d="M{a+(17.5 if not fl else .5)} 106V686" stroke="#000" stroke-opacity=".5" stroke-width="1.500"/>')
    # 台座
    o.append(f'<rect x="34" y="692" width="412" height="15" fill="{wd}"/><rect x="34" y="692" width="412" height="2.500" fill="{lt}"/><rect x="34" y="702" width="412" height="5" fill="{dk}"/>')
    # 上の飾り：山形の板・歯形・苔のついた天板
    o.append(f'<path d="M168 68Q240 30 312 68Z" fill="{wd}"/><path d="M168 68Q240 30 312 68Q240 36 168 68Z" fill="{lt}"/><path d="M186 67Q240 40 294 67Z" fill="{dk}" opacity=".55"/><circle cx="240" cy="56" r="9.500" fill="{t["gold"]}"/><circle cx="240" cy="56" r="7.600" fill="{dk}"/>')
    B = dict(moon=f'<path d="{moon(239.4,56,5.4)}" fill="{t["gold"]}"/>', sun=f'<path d="{star(240,56,7.4)}" fill="{t["gold"]}"/><path d="{star(240,56,5.4)}" fill="{t["gold"]}" transform="rotate(45 240 56)"/><circle cx="240" cy="56" r="2.800" fill="#fff3cf"/>', star=f'<path d="{star(240,56,7.2)}" fill="{t["gold"]}"/>', leaf=f'<path d="M240 62q-7-6 0-13q7 7 0 13z" fill="{t["gold"]}"/><path d="M240 63v-10" stroke="{dk}"/>')
    o.append(B[t["boss"]])
    o.append(f'<rect x="38" y="88" width="404" height="18" fill="{wd}"/><rect x="38" y="99" width="404" height="7" fill="url(#ts)" opacity=".8"/>' + "".join(f'<rect x="{x}" y="90" width="7" height="7.500" fill="{lt}" opacity=".85"/><rect x="{x}" y="95.500" width="7" height="2" fill="{dk}" opacity=".6"/>' for x in range(45, 434, 13)))
    o.append(f'<rect x="28" y="67" width="424" height="8" rx="2" fill="{lt}"/><path d="M30 75H450L442 89H38Z" fill="{wd}"/><rect x="37" y="83" width="406" height="7" fill="url(#ts)" opacity=".7"/>')
    r = random.Random(3); m = "M28 72V67Q40 63 52 66"  # 苔
    for x in range(52, 452, 20): m += f"Q{x+10} {f(66-r.uniform(1,4.5))} {x+20} {f(66+r.uniform(-1,1))}"
    m += "V71"
    for x in range(452, 28, -16): m += f"Q{x-8} {f(72+r.uniform(1,8))} {max(28,x-16)} {f(71+r.uniform(-1,1.5))}"
    o.append(f'<path d="{m}Z" fill="url(#ms)"/>')
    # ツタ：上の鉢から、棚の前に垂れる
    V = {"b2": [(62, 74, 74, 118, 0), (300, 72, 50, 84, 1)], "c": [(376, 72, 78, 128, 1), (52, 74, 48, 80, 0)], "d": [(36, 72, 60, 96, 0), (384, 72, 58, 150, 1), (212, 74, 40, 62, 0)]}[key]
    tv = open(R + "assets/parts/turu.svg", encoding="utf8").read(); vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', tv).group(1).split()]
    for i, (x, y, w, h, fl) in enumerate(V):
        # turu.svg は3本のツタが横にならんでいるので、1本ぶんだけ使う
        part = [(0, .34), (.34, .3), (.66, .34)][i % 3 if key != "c" else (i + 1) % 3 if i else 0]
        e = embed("assets/parts/turu.svg", x, y, w, h, bool(fl), f"v{i}"); e = e.replace(f'viewBox="{" ".join(re.search(chr(118)+"iewBox=\"([^\"]+)\"", tv).group(1).split())}"', f'viewBox="{f(vb[2]*part[0])} 0 {f(vb[2]*part[1])} {vb[3]}"'); o.append(e)
    p = {"b2": 104, "c": 372, "d": 120}[key]; p_pot(s, p, 68)
    c = t["crystal"]
    defs = f'''<linearGradient id="rd"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".16" stop-color="#000" stop-opacity=".1"/><stop offset=".36" stop-color="#fff" stop-opacity=".24"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity=".24"/><stop offset="1" stop-color="#000" stop-opacity=".58"/></linearGradient><linearGradient id="rh" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient><linearGradient id="ts" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><linearGradient id="fs" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient><linearGradient id="bk"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient><linearGradient id="pl"><stop offset="0" stop-color="{dk}"/><stop offset=".2" stop-color="{wd}"/><stop offset=".45" stop-color="{mix(wd,lt,.5)}"/><stop offset="1" stop-color="{mix(wd,dk,.5)}"/></linearGradient><linearGradient id="ms" x2="0" y2="1"><stop offset="0" stop-color="#86a468"/><stop offset="1" stop-color="#4a6a45"/></linearGradient><radialGradient id="cb" cx=".5" cy=".66" r=".62"><stop offset="0" stop-color="{c[2]}"/><stop offset=".4" stop-color="{c[1]}"/><stop offset="1" stop-color="{c[0]}"/></radialGradient><radialGradient id="cg"><stop offset="0" stop-color="{c[1]}" stop-opacity=".5"/><stop offset="1" stop-color="{c[1]}" stop-opacity="0"/></radialGradient><radialGradient id="gl" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#7fb0c4"/><stop offset=".6" stop-color="#3a6684"/><stop offset="1" stop-color="#1c3350"/></radialGradient>'''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{defs}</defs>{"".join(o)}</svg>'

if __name__ == "__main__":
    for th, d in (("main", "assets/parts/"), ("east", "assets/themes/east/"), ("west", "assets/themes/west/"), ("annex", "assets/themes/annex/")):
        for key in (["b2"] if th == "annex" else ["b2", "c", "d"]):
            open(R + d + f"bookcase_{key}.svg", "w", encoding="utf8").write(auto(draw(th, key), .24, .4, "bg")); print("できた", d + f"bookcase_{key}.svg")
