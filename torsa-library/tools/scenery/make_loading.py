"""読みこみ画面の絵（ひらいた本の上に、のぼる月）を作って、index.html の中に入れるプログラム。使いかた：python3 tools/scenery/make_loading.py
すぐ出したい絵なので、別のファイルにせず、index.html の <!--loading--> … <!--/loading--> のあいだに直接書きこむ。枠線なし（paint.py）"""
import os, re, math
from paint import *
from make_furniture import star, moon
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "index.html")
def art():
    p = P(320, 220, "ld"); g = "#dcb668"; p.ell(160, 84, 130, 84, p.glow("#8fa2ff", .4)); p.ell(160, 200, 128, 12, p.rad((0, "#02030e", .7), (1, "#02030e", 0), cx=.5, cy=.5, r=.5))
    p.ell(160, 168, 96, 40, p.glow("#ffe9b0", .55)); p.o.append('<g class="ld-moon">'); p.ell(160, 82, 82, 82, p.glow("#ffe9b0", .7)); p.path(moon(156, 82, 40), p.lin("#fffdf0", (.5, "#ffe6a4"), "#dba458")); p.path(star(184, 76, 13, 1.2), p.lin("#ffffff", "#f0cd86")); p.o.append("</g>")
    for x, y, q in ((74, 70, 8), (104, 32, 6), (252, 88, 7), (50, 118, 5), (222, 34, 8), (278, 124, 5)): p.o.append('<g class="ld-tw">'); p.ell(x, y, q * 2.4, q * 2.4, p.glow("#fff0c0", .5)); p.path(star(x, y, q, 1.2), p.lin("#ffffff", "#f0cd86")); p.o.append("</g>")
    p.path("M34 178Q30 184 38 194Q98 184 152 200H168Q222 184 282 194Q290 184 286 178L160 192Z", p.lin("#4b5cc0", (.4, "#2c3a8c"), "#141b50", x=1, y=.2)); p.path("M38 190Q98 180 152 196H168Q222 180 282 190V194Q222 184 168 200H152Q98 184 38 194Z", p.lin("#fff0c0", (.5, g), "#8a5f2c", x=1))
    for s in (1, -1):
        p.o.append(f'<g transform="translate(160 0) scale({s} 1)">')
        for i in range(4): p.path(f"M0 {190-i*3}Q54 {166-i*4} 118 {178-i*3.4:.1f}L{116-i*2} {170-i*4}Q54 {158-i*4} 0 {182-i*4}Z", p.lin(tone("#efe3c8", -.1 + i * .05), tone("#cdbb94", -.2 + i * .06), x=1, y=.2))
        p.path("M0 176Q8 146 52 142Q86 140 112 150L117 168Q58 150 0 182Z", p.lin("#c9b48c", (.16, "#f4ead2"), (.5, "#fffdf6"), "#e8dabb", x=1, y=.1)); [p.path(f"M20 {156+i*5}Q56 {146+i*4.6:.1f} 98 {152+i*4.4:.1f}v1.500Q56 {147.5+i*4.6:.1f} 20 {157.5+i*5}Z", "#b7a683", 'opacity=".5"') for i in range(4)]; p.o.append("</g>")
    p.path("M156 174L156 206L160 202L164 206V174Z", p.lin("#d8607a", "#7c2440")); return p.svg()
s = art(); s = re.sub(r"(\d+\.\d\d)\d+", r"\1", s).replace("<svg ", '<svg class="ld-art" aria-hidden="true" ', 1)
t = open(F, encoding="utf8").read(); n = re.sub(r"<!--loading-->.*?<!--/loading-->", lambda m: "<!--loading-->" + s + "<!--/loading-->", t, flags=re.S); assert "<!--loading-->" in n; open(F, "w", encoding="utf8").write(n); print(len(s) // 1024, "KB")
