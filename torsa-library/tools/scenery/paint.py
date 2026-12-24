"""絵柄のきまり：枠線（縁取りの線）は使わない。形は色の面とグラデーションだけで出す。
auto() … 描いた絵の中の1色塗り（fill="#rrggbb"）を、その色から作ったグラデーションに置きかえる
P      … グラデーションを作りながら描くための小さな道具（make_furniture.py で使う）"""
import re, colorsys
def rgb(h): return [int(h[i:i+2], 16) for i in (1, 3, 5)]
def mix(a, b, t): return "#" + "".join("%02x" % max(0, min(255, round(x + (y - x) * t))) for x, y in zip(rgb(a), rgb(b)))
def tone(c, l, warm=0):
    """明るくするときは光の色（あたたかい白）へ、暗くするときは紫がかった影の色へ寄せる"""
    return mix(c, "#fff2d8", l) if l > 0 else mix(c, "#170c2e", -l)
def lum(c): r, g, b = rgb(c); return (.3 * r + .59 * g + .11 * b) / 255
def auto(svg, up=.2, down=.34, pre="ag", skip=(), radial=False):
    seen = {}
    def rep(m):
        c = m[1].lower()
        if c in skip or c in ("#000000", "#ffffff"): return m[0]
        seen.setdefault(c, f"{pre}{len(seen)}"); return f'fill="url(#{seen[c]})"'
    head, body = svg.split("</defs>", 1); body = re.sub(r'(?<![-\w])fill="(#[0-9a-fA-F]{6})"', rep, body); d = ""
    for c, i in seen.items():
        h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in rgb(c)]); gold = .08 < h < .17 and s > .35 and v > .62
        st = [(0, tone(c, up + .16)), (.32, c), (.5, tone(c, up + .1)), (.72, tone(c, -.1)), (1, tone(c, -down))] if gold else [(0, tone(c, up)), (.45, c), (1, tone(c, -down))]
        S = "".join(f'<stop offset="{o}" stop-color="{k}"/>' for o, k in st)
        d += f'<radialGradient id="{i}" cx=".38" cy=".3" r=".95">{S}</radialGradient>' if radial else f'<linearGradient id="{i}" x1="0" y1="0" x2=".34" y2="1">{S}</linearGradient>'
    return head + d + "</defs>" + body
class P:
    def __init__(s, w, h, pre="g", x0=0): s.x0 = x0; s.w, s.h, s.pre, s.d, s.k, s.o = w, h, pre, [], {}, []
    def _add(s, key, body):
        if key not in s.k: s.k[key] = f"{s.pre}{len(s.k)}"; s.d.append(body.replace("@", s.k[key]))
        return f"url(#{s.k[key]})"
    def _st(s, st):
        n = len(st); return "".join(f'<stop offset="{q[0] if isinstance(q, tuple) else round(i/(n-1),3)}" stop-color="{(q[1] if isinstance(q, tuple) else q)[:7]}"' + (f' stop-opacity="{q[2]}"' if isinstance(q, tuple) and len(q) > 2 else "") + "/>" for i, q in enumerate(st))
    def lin(s, *st, x=0, y=1): return s._add(("l", st, x, y), f'<linearGradient id="@" x1="0" y1="0" x2="{x}" y2="{y}">{s._st(st)}</linearGradient>')
    def rad(s, *st, cx=.38, cy=.3, r=.8): return s._add(("r", st, cx, cy, r), f'<radialGradient id="@" cx="{cx}" cy="{cy}" r="{r}">{s._st(st)}</radialGradient>')
    # よく使う質感
    def cyl(s, c, x=1, y=0): return s.lin(tone(c, -.42), (.18, tone(c, -.05)), (.36, tone(c, .42)), (.55, c), (.82, tone(c, -.3)), (1, tone(c, -.5)), x=x, y=y)   # 丸い棒
    def soft(s, c, up=.26, dn=.4, x=.35, y=1): return s.lin(tone(c, up), (.42, c), (1, tone(c, -dn)), x=x, y=y)
    def ball(s, c, up=.5, dn=.55): return s.rad(tone(c, up), (.4, c), (1, tone(c, -dn)))
    def glow(s, c, a=.7): return s.rad((0, c, a), (.45, c, round(a * .3, 2)), (1, c, 0), cx=.5, cy=.5, r=.5)
    def path(s, d, fill, extra=""): s.o.append(f'<path d="{d}" fill="{fill}" {extra}/>')
    def rect(s, x, y, w, h, fill, r=0, extra=""): s.o.append(f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{r}" fill="{fill}" {extra}/>')
    def ell(s, x, y, a, b, fill, extra=""): s.o.append(f'<ellipse cx="{x:g}" cy="{y:g}" rx="{a:g}" ry="{b:g}" fill="{fill}" {extra}/>')
    def shadow(s, x, y, a, b=8): s.ell(x, y, a, b, s.rad((0, "#05030f", .6), (.6, "#05030f", .32), (1, "#05030f", 0), cx=.5, cy=.5, r=.5))
    def open(s, t): s.o.append(f'<g transform="{t}">')
    def close(s): s.o.append("</g>")
    def svg(s): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.w}" height="{s.h}" viewBox="{s.x0} 0 {s.w} {s.h}"><defs>{"".join(s.d)}</defs>{"".join(s.o)}</svg>'
