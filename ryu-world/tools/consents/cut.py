"""作者のベクター絵を、動かす部品に切り分ける： python3 tools/consents/cut.py
   source/*.svg の線を、書かれた順の番号で部品にまとめる。重なりの下に隠れた所まで描かれているので、
   動かしても穴があかない。作者の絵には何も描き足さない。
   blobs … まわりにやわらかく落ちる影。はみ出さないよう、下にある部品の中だけに重ねる。
   書き出すもの： assets/consents/parts/*.webp（部品を並べた一枚）と assets/js/consents-parts.js（どこに何があるか）
                 assets/js/consents-art.js（手元のファイルを直接開いたとき用の予備。サイトでは読まれない）"""
import base64, io, json, os, re
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../assets/")

def R(s):
    out = []
    for p in s.split(","):
        a = p.split("-"); out += range(int(a[0]), int(a[-1]) + 1)
    return out

# s 拡大率、o 原点（元の絵の中で、サイトの絵の左上にあたる所）、W 幅、skip ふちどりなど使わない線
FIGS = {
    "zetubou": dict(s=3.4146, o=(4.333, 4.667), W=803, skip="0-2", blobs="35,108,127,162,176,191", layers=[
        ("cord", "3-6"), ("pack", "7-33"), ("cordEnd", "34"), ("coat", "36"),
        ("armL", "37-39"), ("foreL", "40-42,44-46"), ("handL", "43,47-55"),
        ("legR", "56-68,72,76-78"), ("toe", "69-71,73-75"), ("legL", "79-101"), ("hip", "102-107"),
        ("chest", "109-111"), ("hemL", "112-122"), ("side", "123"), ("collar", "124-126"), ("skirt", "128-135"),
        ("armR", "136-138"), ("foreR", "139-145"), ("handR", "146-153"), ("cape", "154-157"), ("sash", "158-159"), ("ruff", "160-161"),
        ("dropL", "163-165"), ("lockL", "166"), ("earL", "167-175"), ("cheek", "177-179"), ("hair", "180-181"), ("earR", "182-190"),
        ("face", "192"), ("lockR", "193"), ("mark", "194-195"), ("band", "196"), ("bangs", "197"), ("eye", "198,200-202"), ("line", "199"), ("dropR", "203-205"), ("bolt", "206"), ("nose", "207-208")]),
    "kibou": dict(s=3.2717, o=(5, 5.03), W=1007, skip="0-8", blobs="22,23,70,71,143,148,160,183", layers=[
        ("coat", "9"), ("tail", "10-12"), ("cord", "13-14,19-20"), ("plug", "15-18,21"), ("legs", "24-69"),
        ("armL", "72-74"), ("foreL", "75-77,85-87"), ("handL", "78-80"), ("f1", "81"), ("f2", "82"), ("f3", "83"), ("f4", "84"),
        ("tassL", "88"), ("collar", "89-91"), ("capeL", "92-95"), ("chest", "96-98"), ("skirt", "99-109,149"),
        ("armR", "110-112"), ("foreR", "113-115,123-125"), ("handR", "116-118"), ("g1", "119"), ("g2", "120"), ("g3", "121"), ("g4", "122"),
        ("cape", "126-129"), ("hemL", "130-138"), ("sash", "139-140"), ("tassR", "141"), ("ruff", "142"), ("tip", "144-147"),
        ("knob", "150"), ("earL", "151-159"), ("dropL", "161-163"), ("lockL", "164"), ("cheek", "165-167"), ("hair", "168"), ("face", "169-170"), ("mark", "171-172"),
        ("lockR", "173"), ("earR", "174-182"), ("band", "184"), ("bangs", "185,195"), ("eye", "186,189-191"), ("mouth", "187"), ("line", "188"), ("dropR", "192-194")]),
    "kuukyo": dict(s=2.958, o=(5.144, 4.657), W=1324, skip="0-10", blobs="663,679", layers=[
        ("wireL1", "11"), ("wireL2", "12"), ("wireL3", "13"), ("wireR1", "14"), ("wireR2", "15"), ("wireR3", "16"),
        ("tail", "17-113"), ("legL", "114-160"), ("legR1", "161-169"), ("legR2", "170-178"), ("legR3", "179-192"), ("legR4", "193-209"), ("spine", "210-291"),
        ("armL", "292-305"), ("foreL", "306-322"), ("armL2", "323"), ("handL", "324-368"), ("armL3", "369-371"),
        ("torso", "372-493"), ("sinew", "494-521"), ("core", "522-529"), ("ribs", "530-542"), ("pelvis", "543-550"), ("clothL", "551-559"), ("skirt", "560-578"), ("cape", "579-582"), ("sash", "583-584"),
        ("foreR", "585-601"), ("armR", "602-606"), ("handR", "607-651"), ("joint", "652-654"), ("ruff", "655"),
        ("maw", "656"), ("earL", "657-662,664-665"), ("jaw", "666"), ("hair", "667"), ("cheek", "668-670"), ("earR", "671-678"), ("band", "680"), ("fang", "681"), ("face", "682"), ("gill", "683-685"), ("eye", "686-687"), ("bangs", "688-690")]),
}
# 空虚の二枚（立つ姿、光線を放つ姿）は、同じ線を同じ順に回して描いてある。番号の対応
def pair(i): return i + 661 if 14 <= i <= 16 else i - 14 if 17 <= i <= 208 else i - 15 if 210 <= i <= 520 else i - 16 if 522 <= i <= 690 else None
TURN = [(n, [i for i in R(r) if pair(i) is not None and i not in (663, 679)]) for n, r in FIGS["kuukyo"]["layers"] if not n.startswith("wireL")]
# 放つ姿の部品は、立つ姿と同じ分け方。原点は、両足がほとんど動かないように取る
FIGS["beam"] = dict(src="kuukyo-beam", s=2.958, o=(315.13, 66.35), W=1324, skip=None, blobs="647,663", layers=
    [("wireL1", "0"), ("wireL2", "1"), ("wireL3", "2")] + sorted([(n, ",".join(str(pair(i)) for i in ix)) for n, ix in TURN], key=lambda L: R(L[1])[0]) + [
        ("swipe", "678-681", 0.5), ("lampS", "682-686"), ("lampT", "687-692"), ("lampB", "693-696"),
        ("cone", "697-704", 0.5), ("ray", "705", 0.5), ("halo", "723", 0.2), ("orb", "706-708"), ("ringA", "709-712"), ("ringB", "713-716", 0.7), ("ringC", "719-722", 0.7), ("ringO", "717-718")])
PAD = 220                                                                     # 元の絵の外へはみ出す所も拾う

def shoot(g, idx):
    g.evaluate("ix=>{const s=new Set(ix);P.forEach((p,i)=>p.style.display=s.has(i)?'':'none')}", list(idx))
    return np.asarray(Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert("RGBA")).astype(np.float32) / 255
def over(a, b):                                                               # b を a の上へ（どちらも掛け算済み）
    return b + a * (1 - b[..., 3:])
def pre(m): return np.dstack([m[..., :3] * m[..., 3:], m[..., 3:]])

def pack(sizes, wide):
    # 積んだ山の高さを覚えておき、いちばん低く置ける所へ大きいものから置く
    sky = np.zeros(wide // 4 + 1, int); at = {}
    for i in sorted(range(len(sizes)), key=lambda i: -max(sizes[i]) * 4 - min(sizes[i])):
        w, h = sizes[i][0] + 8, sizes[i][1] + 8; n = (w + 3) // 4
        if n > wide // 4: return at, 9999
        tops = np.lib.stride_tricks.sliding_window_view(sky[:wide // 4], n).max(1); k = int(tops.argmin()); y = int(tops[k])
        at[i] = (k * 4 + 4, y + 4); sky[k:k + n] = y + h
    return at, int(sky.max())

DOTS = """()=>[...document.querySelectorAll('svg path')].map(p=>{let L=0;try{L=p.getTotalLength()}catch(e){}if(!L)return null;const m=p.getScreenCTM(),o=[];for(let i=0;i<24;i++){const q=p.getPointAtLength(L*i/24).matrixTransform(m);o.push([q.x,q.y])}return o})"""
def turns(b):
    """立つ姿の部品を、どれだけ回して動かせば放つ姿になるか。[中心 x, y, 角度, 倍率, 移った先 x, y] を部品ごとに（同じ動きの線はまとめる）"""
    P = []
    for n in ("kuukyo", "beam"):
        f = FIGS[n]; g = b.new_page(viewport={"width": 800, "height": 500}); g.set_content('<body style="margin:0">' + open(f"{HERE}/source/{f.get('src', n)}.svg").read())
        P.append([None if q is None else (np.array(q) - np.array(f["o"])) * f["s"] for q in g.evaluate(DOTS)])
    out = {}
    for n, ix in TURN:
        rows = []
        for i in ix:
            u, v = P[0][i], P[1][pair(i)]
            if u is None or v is None: continue
            cu, cv = u.mean(0), v.mean(0); z = (u - cu) @ [1, 1j]; w = (v - cv) @ [1, 1j]; k = (np.conj(z) * w).sum() / max((abs(z) ** 2).sum(), 1e-9)
            a, m = float(np.angle(k)), float(abs(k)); t = cv - m * np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]) @ cu
            for r in rows:
                if abs(r[2] - a) < 0.012 and abs(r[3] - m) < 0.01 and np.abs(r[6] - t).max() < 6: break
            else: rows.append([*cu, a, m, *cv, t])
        out[n] = [[round(float(x), 3 if j in (2, 3) else 1) for j, x in enumerate(r[:6])] for r in rows]
    return out

BIG = 1.75                                                                    # 大きな画面用（名前に @2 が付く）は、元の絵からこの倍率で細かく書き出す

def main():
    book, art = {}, {}
    os.makedirs(ROOT + "consents/parts", exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for name, f, big in [(n, f, z) for n, f in FIGS.items() for z in (1, BIG)]:
            svg = open(f"{HERE}/source/{f.get('src', name)}.svg").read(); w, h = map(float, re.search(r'width="([\d.]+)" height="([\d.]+)"', svg).groups())
            s, (ox, oy) = f["s"] * big, f["o"]; ex = PAD / f["s"] if name != "beam" else 325; ey = 30 if name != "beam" else 62
            vw, vh = int(w + 2 * ex) + 1, int(h + 2 * ey) + 1
            g = b.new_page(viewport={"width": vw, "height": vh}, device_scale_factor=s)
            g.set_content(f'<body style="margin:0;background:transparent"><div style="position:absolute;left:{ex - ox}px;top:{ey - oy}px">{svg}'); g.evaluate("()=>{window.P=[...document.querySelectorAll('svg path')]}")
            box = g.evaluate("()=>P.map(p=>{const b=p.getBoundingClientRect();return [(b.left+b.right)/2,(b.top+b.bottom)/2]})")
            got = []
            for L in f["layers"]:
                idx = R(L[1]); k = L[2] if len(L) == 3 else 1
                if len(L) == 4: idx = [i for i in idx if (box[i][1] - ey + oy < L[2]) == (L[3] == "<")]
                m = pre(shoot(g, idx)); ys, xs = np.where(m[..., 3] > 0.004); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
                got.append([L[0], m[y0:y1, x0:x1].copy(), k, max(idx), (slice(y0, y1), slice(x0, x1))])
            seen = {i for L in f["layers"] for i in R(L[1])}
            for i in R(f["blobs"]):
                m = pre(shoot(g, [i])); seen.add(i)
                for q in got:
                    if q[3] < i: a = q[1][..., 3:]; c = m[q[4]]; q[1] = np.dstack([c[..., :3] * a + q[1][..., :3] * (1 - c[..., 3:]), a])
            # 点検：重ねたものが、もとの絵と同じか
            if big == 1:
                whole = pre(shoot(g, sorted(seen))); back = np.zeros_like(whole)
                for q in got: back[q[4]] = over(back[q[4]], q[1])
                d = np.abs(whole - back)[..., :3].max(2) * (whole[..., 3] > 0.98); left = set(range(len(box))) - seen - set(R(f["skip"]) if f["skip"] else [])
                print(name, "差のある画素 %.3f%%" % (100 * (d > 0.08).sum() / (whole[..., 3] > 0.98).sum()), "使っていない線", [i for i in left if box[i][0] > ex - ox + 2])
                Image.fromarray((np.clip(d * 4, 0, 1) * 255).astype(np.uint8)).save(f"/tmp/diff_{name}.png")
            g.close()
            cuts = []
            for n, c, k, _, (sy, sx) in got:
                x0, x1, y0, y1 = sx.start, sx.stop, sy.start, sy.stop
                al = c[..., 3:]; im = Image.fromarray((np.dstack([np.where(al > 0, c[..., :3] / np.maximum(al, 1e-6), 0), al]).clip(0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
                if k < 1: im = im.convert("RGBa").resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).convert("RGBA")
                cuts.append((n, im, [round(float(v), 1) for v in ((x0 - ex * s) / big, (y0 - ey * s) / big, (x1 - x0) / big, (y1 - y0) / big)]))
            zoom, most = 1.0, 2048 if big == 1 else 4096
            while True:                                                       # 入りきらないときだけ、少しずつ縮める
                sizes = [(max(1, round(c[1].width * zoom)), max(1, round(c[1].height * zoom))) for c in cuts]
                fit = [(H * wd, wd) for wd in range(1024, most + 1, 32) for H in [pack(sizes, wd)[1]] if H <= most]
                if fit: break
                zoom -= 0.02
            if zoom < 1: cuts = [(n, im.convert("RGBa").resize(z, Image.LANCZOS).convert("RGBA"), r) for (n, im, r), z in zip(cuts, sizes)]
            best = (0, 0, min(fit)[1])
            at, H = pack(sizes, best[2]); sheet = Image.new("RGBA", (best[2], H))
            for i, (n, im, r) in enumerate(cuts): sheet.paste(im, at[i])
            tag = name if big == 1 else name + "@2"
            buf = io.BytesIO(); sheet.save(buf, "WEBP", quality=90, method=6, alpha_quality=100, use_sharp_yuv=True); open(ROOT + f"consents/parts/{tag}.webp", "wb").write(buf.getvalue())
            if big == 1: art[name] = base64.b64encode(buf.getvalue()).decode()
            book[tag] = dict(size=list(sheet.size), parts=[[n, *at[i], *im.size, *r] for i, (n, im, r) in enumerate(cuts)]); print("  ", tag, sheet.size, "縮め %.2f" % zoom, len(buf.getvalue()) // 1024, "KB", len(cuts), "部品")
        turn = turns(b); b.close()
    rows = ",\n".join(f'    "{k}": {{ size: {v["size"]}, parts: [\n' + ",\n".join("        " + json.dumps(x) for x in v["parts"]) + "\n    ] }" for k, v in book.items())
    open(ROOT + "js/consents-parts.js", "w").write("/* tools/consents/cut.py が書き出す。直接直さない\n   [名前, 部品の一枚の中の x, y, 幅, 高さ, 立ち姿の中の x, y, 幅, 高さ]（重ねる順） */\nwindow.CONSENTS_PARTS = {\n" + rows + ",\n    // 空虚：立つ姿 → 放つ姿。[中心 x, y, 角度, 倍率, 移った先 x, y]\n    turn: " + json.dumps(turn) + "\n};\n")
    open(ROOT + "js/consents-art.js", "w").write("/* tools/consents/cut.py が書き出す。サイトでは読み込まれない */\nwindow.CONSENTS_ART = {\n" + ",\n".join(f'    {k}: "data:image/webp;base64,{v}"' for k, v in art.items()) + "\n};\n")
main()
