/* =========================================================
   龍の世界 / その他の世界 ― 宇宙に浮かぶ結晶
   ---------------------------------------------------------
   結晶のひとつひとつが、独立した世界。色も大きさも違う。
   結晶を押すと近づき、景色と説明が開く。作品が増えると、結晶の置き場所は自動で決まる。

   ・作品の景色は works.js の scene で選ぶ：
     "garando" 荒れた伽藍 / "tower" 天界と魔界をつなぐ塔 / "yomi" 白街道の鳥居と彼岸花
     "hakai" 赤い月と城（作者の絵） / "consents" 希望・空虚・絶望の印（印も背景も作者の絵）
     scene が無い作品は、結晶の中に星雲だけが見える
   ・小さな結晶は名の無い世界。色の近いものどうしで集まっている
   ・揺らぎOFF／動きを減らす設定では、開け閉めしたときだけ描き直す
   ========================================================= */

(function () {

    "use strict";

    const canvas = document.getElementById("realm-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const root = document.documentElement;
    const lite = window.matchMedia("(max-width: 700px)").matches ||
        (window.matchMedia("(pointer: coarse)").matches && window.matchMedia("(max-width: 1100px)").matches);
    const still = () => root.dataset.motion === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ASSETS = document.currentScript ? new URL("../", document.currentScript.src).href : "../../assets/";

    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const band = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const hsl = (h, s, l) => { const f = (n) => { const k = (n + h * 12) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; };

    const PW = 1600, PH = 1000;

    function sheet(w, h, k, draw) {
        const c = document.createElement("canvas"); c.width = w * k; c.height = h * k;
        const g = c.getContext("2d"); g.scale(k, k); g.lineCap = "round"; g.lineJoin = "round"; draw(g); return c;
    }
    const painting = (draw) => sheet(PW, PH, lite ? 0.7 : 1.1, draw);
    const vg = (g, y0, y1, ...cs) => { const m = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => Array.isArray(c) ? m.addColorStop(c[0], c[1]) : m.addColorStop(i / (cs.length - 1), c)); return m; };
    const poly = (g, p, f, s, w) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 1; g.stroke(); } };
    const line = (g, x0, y0, x1, y1, s, w) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    function glow(g, x, y, r, c, a) { const m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, rgba(c, a)); m.addColorStop(0.35, rgba(c, a * 0.35)); m.addColorStop(1, rgba(c, 0)); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); }
    function haze(g, x, y, w, h, c, a) { g.save(); g.translate(x, y); g.scale(w, h); const m = g.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, rgba(c, a)); m.addColorStop(0.5, rgba(c, a * 0.45)); m.addColorStop(1, rgba(c, 0)); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore(); }


    /* =========================================================
       結晶の中の景色
       ========================================================= */

    const SCENES = {

        /* 伽藍堂：闇に置かれた、作者の資料集サイトの焼け焦げた古紙 */
        garando: () => ST.stage("garando", () => { dirty = true; }),


        /* 魔天楼：天の光から奈落の闇まで、一本の塔が貫く。塔・街・雲は作者の資料集サイトのもの */
        tower: () => ST.stage("tower", () => { dirty = true; }),


        /* 黄泉に懺悔を：白街道の街に立つ鳥居。くぐった先だけが赤い黄泉のソナタ（作者のサイトの版画） */
        yomi: () => ST.stage("yomi", () => { dirty = true; }),

        /* 破壊之王の間：作者の絵から、赤い月と城だけ */
        hakai: () => ST.stage("hakai", () => { dirty = true; }),

        /* コンセントズ：希望・空虚・絶望の三つの印。印も背景の絵も作者のもの。人物は出さない */
        consents: () => ST.stage("consents", () => { dirty = true; })
    };

    const nebula = (c, s) => painting((g) => { const r = seeded(s * 71 + 3); g.fillStyle = rgba(mix(c, [4, 4, 12], 0.9), 1); g.fillRect(0, 0, PW, PH); for (let i = 0; i < 80; i++) haze(g, r() * PW, r() * PH, 120 + 320 * r(), 60 + 200 * r(), mix(c, r() < 0.5 ? [255, 255, 255] : [30, 20, 60], 0.4 * r()), 0.13); for (let i = 0; i < 700; i++) { const k = 0.6 + 2 * Math.pow(r(), 6); g.fillStyle = `rgba(255,255,255,${0.2 + 0.8 * r()})`; g.fillRect(r() * PW, r() * PH, k, k); } });


    /* =========================================================
       宇宙の組み立て
       ========================================================= */

    const works = WORKS.filter((w) => w.world === "other");
    // 最初の画面での見え方：sx, sy 画面中央からの位置 / hh 大きさ / z 遠さ / c 色
    const LOOK = [
        { wide: [-0.35, -0.03, 0.235], tall: [-0.27, 0.0, 0.115], z: 900, c: [224, 184, 122], a: 0.5 },
        { wide: [0.345, -0.05, 0.3], tall: [0.25, 0.02, 0.145], z: 1350, c: [160, 196, 255], a: 1.0 },
        { wide: [-0.165, 0.2, 0.165], tall: [-0.27, 0.285, 0.1], z: 1800, c: [255, 128, 140], a: 0.2 },
        { wide: [0.165, 0.205, 0.175], tall: [0.27, 0.315, 0.095], z: 2300, c: [196, 104, 232], a: 0.75 },
        { wide: [0.0, 0.255, 0.115], tall: [0.01, 0.2, 0.065], z: 2800, c: [240, 226, 92], a: 1.3 }
    ];
    // 六つ目からは、見出しとほかの結晶を避けて、いちばん空いているところへ置く
    const crowd = Math.min(1, Math.sqrt(6.5 / works.length));
    LOOK.forEach((L) => { L.wide[2] *= crowd; L.tall[2] *= crowd; });
    for (let i = LOOK.length; i < works.length; i++) {
        const r = seeded(900 + i * 53), spot = (key, asp, hh, y0, y1, ok) => {
            let best = [0, 0.3], top = -9;
            for (let k = 0; k < 500; k++) { const x = (r() - 0.5) * 0.88, y = lerp(y0, y1, r()); if (!ok(x, y)) continue; let d = 9; for (let n = 0; n < i; n++) { const o = LOOK[n][key]; d = Math.min(d, Math.hypot((x - o[0]) * asp, (y - o[1]) * 0.72) - (o[2] + hh) * 0.62); } if (d > top) { top = d; best = [x, y]; } }
            return [...best, hh];
        };
        LOOK.push({ wide: spot("wide", 1.7, 0.12 * crowd, -0.31, 0.32, (x, y) => y > 0.04 || Math.abs(x) > 0.27), tall: spot("tall", 0.47, 0.075 * crowd, -0.08, 0.4, () => true), z: 2800 + 330 * (i - 4), c: hsl((0.42 + i * 0.381) % 1, 0.7, 0.72), a: i });
    }
    // 縦長の画面で六つ以上になったら、三列にそろえて、名前が切れないようにする
    if (works.length > 5) {
        const rows = Math.ceil(works.length / 3), cell = 0.55 / rows;
        works.forEach((_, i) => { const col = i % 3, last = works.length % 3, solo = i >= works.length - last && last ? (col - (last - 1) / 2) * 0.32 : (col - 1) * 0.32; LOOK[i].tall = [solo, -0.13 + cell * (Math.floor(i / 3) + 0.42) + (col === 1 ? cell * 0.14 : 0), Math.min(0.095, cell * 0.32) * (1 - 0.12 * (i % 2))]; });
    }
    const big = works.map((w, i) => { const L = LOOK[i]; return { w, i, L, c: L.c, X: 0, Y: 0, Z: L.z, hh: 0, sx: 0, sy: 0, sr: 0 }; });
    const art = {};
    const paint = (b) => { const k = b.w.scene && SCENES[b.w.scene] ? b.w.scene : `n${b.i}`; if (!art[k]) { const v = SCENES[k] ? SCENES[k]() : nebula(b.c, b.i + 1); art[k] = v.im ? v : { im: v, ready: true }; } return art[k].im; };

    // 小さな結晶の姿：十二の色 × 回る向き
    const SPIN = 6;
    const chips = Array.from({ length: 12 }, (_, h) => Array.from({ length: SPIN }, (_, s) => sheet(44, 64, lite ? 1 : 1.5, (g) => {
        const c = hsl(h / 12, 0.55, 0.7); g.translate(22, 32); facets(s / SPIN * TAU / 4, 18, 29).forEach((f) => { poly(g, f.p, rgba(mix(mix([10, 10, 26], c, 0.5), [255, 255, 255], f.l * 0.5), 0.86), rgba(mix(c, [255, 255, 255], 0.5), 0.7), 0.7); });
    })));
    const small = [];
    {
        const r = seeded(404), n = lite ? 220 : 560;
        for (let i = 0; i < n; i++) { const h = i % 12, a = h / 12 * TAU + (r() + r() - 1) * 0.42, R = 380 + 1900 * Math.pow(r(), 0.8), z = 500 + 4800 * r(); small.push({ x: Math.cos(a) * R, y: Math.sin(a) * R * 0.62, z, s: 10 + 38 * Math.pow(r(), 3), h, p: r() * TAU, v: 0.1 + 0.25 * r() }); }
        small.sort((a, b) => b.z - a.z);
    }
    const stars = (() => { const r = seeded(9), a = []; for (let i = 0; i < (lite ? 320 : 700); i++) a.push([(r() - 0.5) * 7600, (r() - 0.5) * 5200, 300 + 6600 * r(), 0.7 + 2.2 * Math.pow(r(), 5), r() * TAU, r()]); return a; })();

    // いちばん奥の空：銀河の帯と、使徒の色の星雲
    const sky = sheet(1800, 1150, lite ? 0.6 : 1, (g) => {
        const r = seeded(33); g.fillStyle = "#04040a"; g.fillRect(0, 0, 1800, 1150);
        for (let i = 0; i < 60; i++) { const a = (i % 12) / 12 * TAU + (r() - 0.5) * 0.5, R = 260 + 640 * r(); haze(g, 900 + Math.cos(a) * R, 575 + Math.sin(a) * R * 0.62, 130 + 260 * r(), 80 + 160 * r(), mix(hsl((i % 12) / 12, 0.5, 0.45), [70, 74, 120], 0.45), 0.055); }
        for (let i = 0; i < 260; i++) { const t = r(), x = -100 + 2000 * t, y = 930 - 700 * t + (r() + r() + r() - 1.5) * 200; haze(g, x, y, 60 + 150 * r(), 30 + 70 * r(), r() < 0.3 ? [4, 4, 10] : mix([150, 150, 200], [230, 200, 190], r()), r() < 0.3 ? 0.16 : 0.045); }
        for (let i = 0; i < 5200; i++) { const b = r() < 0.6, t = r(), x = b ? 1800 * t : r() * 1800, y = b ? 900 - 640 * t + (r() + r() + r() - 1.5) * 250 : r() * 1150, s = 0.5 + 1.5 * Math.pow(r(), 9); g.fillStyle = rgba(mix([255, 255, 255], hsl(r(), 0.8, 0.75), 0.5 * r()), 0.12 + 0.75 * Math.pow(r(), 2)); g.fillRect(x, y, s, s); }
    });

    // 見えている面だけを返す。rot 向き / w 半幅 / h 半分の高さ
    function facets(rot, w, h) {
        const v = [0, 1, 2, 3].map((k) => { const a = rot + k * TAU / 4; return [Math.sin(a) * w, Math.cos(a) * h * 0.085, a]; }), out = [];
        for (let k = 0; k < 4; k++) { const A = v[k], B = v[(k + 1) % 4], m = A[2] + TAU / 8; if (Math.cos(m) <= 0.0001) continue; const s = Math.sin(m); out.push({ p: [[0, -h], [A[0], A[1]], [B[0], B[1]]], l: clamp(0.62 - 0.55 * s, 0, 1), s, up: 1 }, { p: [[0, h], [A[0], A[1]], [B[0], B[1]]], l: clamp(0.24 - 0.24 * s, 0, 1), s, up: 0 }); }
        return out;
    }

    // 四つの流れ：この無数の世界を生んだもの。遠くを細く流れている
    const FLOW = [[201, 162, 74], [154, 111, 201], [95, 143, 201], [79, 174, 157]];
    const flows = FLOW.map((c, i) => { const a = i * TAU / 4 + 0.5, p = []; for (let k = 0; k <= 90; k++) { const t = k / 90; p.push([Math.cos(a + t * 2.6) * (160 + 1500 * t) + 60 * Math.sin(t * 9 + i), Math.sin(a + t * 2.6) * (90 + 760 * t) + 380 * (1 - t), 5200 - 4300 * t + 90 * Math.sin(t * 7 + i * 2)]); } return { c, p }; });


    /* ---------- 近づく・離れる ---------- */

    const ST = window.RyuStage;
    let W = 0, H = 0, F = 0, OW = 0, OH = 0, R = null, dirty = true, mx = 0, my = 0, tx = 0, ty = 0, hot = -1, CX = 0, CY = 0;
    const cam = { x: 0, y: 0, z: 0 };
    let keys = [], trip = null, at = -1;

    function resize() {
        W = window.innerWidth; H = window.innerHeight; F = Math.max(H, W * 0.55) * 1.05; R = ST.room(W, H);
        const d = RyuPace.fit(lite ? 1.25 : 1.5), tall = W < H * 0.9;
        canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
        // 近づいたときの結晶は、四隅に宇宙が残るくらいの大きさ
        OW = R.w * (R.tall ? 0.86 : 0.66); OH = R.h * (R.tall ? 0.86 : 1.0);
        keys = big.map((b) => { const [sx, sy, k] = tall ? b.L.tall : b.L.wide; b.X = sx * W * b.Z / F; b.Y = sy * H * b.Z / F; b.hh = k * H * b.Z / F; return [b.X, b.Y, b.Z - b.hh * F / OH]; });
        const k = at < 0 ? [0, 0, 0] : keys[at]; cam.x = k[0]; cam.y = k[1]; cam.z = k[2]; trip = null; dirty = true;
    }
    function travel(now) {
        if (ST.sel !== at) { trip = { a: [cam.x, cam.y, cam.z], b: ST.sel < 0 ? [0, 0, 0] : keys[ST.sel], t0: now, d: still() ? 1 : 1700, back: at >= 0 && ST.sel >= 0 ? 560 : 0 }; at = ST.sel; }
        if (trip) {
            const l = clamp((now - trip.t0) / trip.d, 0, 1), e = band(l, 0, 1);
            // 隣の世界へは、いったん離れてから向かう
            cam.x = lerp(trip.a[0], trip.b[0], e); cam.y = lerp(trip.a[1], trip.b[1], e); cam.z = lerp(trip.a[2], trip.b[2], e) - (still() ? 0 : Math.sin(Math.PI * e) * trip.back);
            if (l >= 1) trip = null;
        }
        const any = Math.max(0, ...big.map((b) => openOf(b.i))); CX = lerp(W / 2, R.x, any); CY = lerp(H / 2, R.y, any);
        return !!trip;
    }
    const openOf = (i) => ST.open(i);

    function crystal(b, t) {
        const d = b.Z - cam.z; if (d < 12) return;
        const k = F / d, o = openOf(b.i), x = CX + (b.X - cam.x - mx * 26 * (1 - o)) * k, y = CY + (b.Y - cam.y - my * 18 * (1 - o)) * k + Math.sin(t * 0.5 + b.i * 1.9) * 6 * (1 - o);
        const h = b.hh * k, w = lerp(h * 0.6, OW * h / OH, o), near = band(d, 12, 150);
        b.sx = x; b.sy = y; b.sr = h; ST.place(b.i, x, y + h + 6);
        if (x + w < -20 || x - w > W + 20 || y + h < -20 || y - h > H + 20 || near <= 0) return;
        const im = paint(b); if (im.look) im.look(mx, my, t, o);
        const base = b.L.a + t * 0.12, sq = Math.round(base / (TAU / 4)) * (TAU / 4), rot = lerp(base, sq, band(o, 0.1, 1)), hv = hot === b.i ? 1 : 0;
        ctx.save(); ctx.globalAlpha = near; ctx.translate(x, y);
        const gr = h * 1.5, m = ctx.createRadialGradient(0, 0, h * 0.2, 0, 0, gr); m.addColorStop(0, rgba(b.c, (0.42 + 0.25 * hv) * (1 - o * 0.6))); m.addColorStop(0.5, rgba(b.c, 0.1)); m.addColorStop(1, rgba(b.c, 0)); ctx.fillStyle = m; ctx.fillRect(-gr, -gr, gr * 2, gr * 2);
        const sc = lerp(Math.max(2 * h / PH, 2 * w / PW) * 1.06, Math.max(R.w / PW, R.h / PH) * (1.16 + 0.03 * Math.sin(t * 0.11 + b.i)), o), iw = PW * sc, ih = PH * sc, fs = facets(rot, w, h), slackX = Math.max(0, iw - R.w) / 2, slackY = Math.max(0, ih - R.h) / 2, lx = o * slackX * 0.85 * clamp(-mx + ST.sway * Math.sin(t * 0.16), -1, 1), ly = o * slackY * 0.85 * clamp(-my + 0.3 * Math.sin(t * 0.17 + 1), -1, 1);
        fs.forEach((f) => {
            ctx.save(); ctx.beginPath(); f.p.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.clip();
            // 面ごとに景色がわずかに屈折する
            const off = 1 - o; ctx.drawImage(im, -iw / 2 + lx + (R.x - x) * o + f.s * w * 0.3 * off, -ih / 2 + ly + (R.y - y) * o + (f.up ? 1 : -1) * h * 0.05 * off, iw, ih);
            ctx.fillStyle = rgba(mix(b.c, [255, 255, 255], f.l * 0.7), (0.05 + 0.24 * f.l) * off + 0.05 * hv); ctx.fillRect(-w, -h, w * 2, h * 2);
            ctx.fillStyle = `rgba(4,4,14,${(1 - f.l) * 0.3 * off})`; ctx.fillRect(-w, -h, w * 2, h * 2);
            ctx.restore();
        });
        if (o > 0.4) { ctx.save(); ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.lineTo(0, h); ctx.lineTo(-w, 0); ctx.closePath(); ctx.clip(); const vw = R.w + 60; ST.life(ctx, b.w.scene, t, { x: -vw / 2, y: -R.h / 2, w: vw, h: R.h, cx: lx, cy: ly - ih * 0.08 }, band(o, 0.4, 1)); ctx.restore(); }
        const ec = mix(b.c, [255, 255, 255], 0.55);
        fs.forEach((f) => { ctx.beginPath(); f.p.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.strokeStyle = rgba(ec, lerp(0.75, 0.13, o)); ctx.lineWidth = 1.1; ctx.stroke(); });
        // 外の縁は、近づいても残る
        const xs = fs.flatMap((f) => f.p), lf = xs.reduce((a, p) => p[0] < a[0] ? p : a), rt = xs.reduce((a, p) => p[0] > a[0] ? p : a);
        ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(rt[0], rt[1]); ctx.lineTo(0, h); ctx.lineTo(lf[0], lf[1]); ctx.closePath();
        ctx.strokeStyle = rgba(b.c, 0.22); ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = rgba(ec, 0.9); ctx.lineWidth = 1.4 + hv; ctx.stroke();
        ctx.restore();
    }

    function draw(t) {
        const any = Math.max(0, ...big.map((b) => openOf(b.i)));
        const sc = Math.max(W / 1800, H / 1150) * 1.2, sw = 1800 * sc, sh = 1150 * sc;
        const kx = (W - sw) / 2 - clamp(cam.x * 0.03, -sw * 0.08, sw * 0.08), ky = (H - sh) / 2 - clamp(cam.y * 0.03, -sh * 0.08, sh * 0.08);
        RyuPace.hold(ctx, "sky", `${kx},${ky}`, (g) => g.drawImage(sky, kx, ky, sw, sh));
        stars.forEach(([x, y, z, s, p, u]) => { const d = ((z - cam.z) % 6900 + 6900) % 6900; if (d < 60) return; const k = F / d, px = CX + (x - cam.x - mx * 26) * k, py = CY + (y - cam.y - my * 18) * k; if (px < 0 || px > W || py < 0 || py > H) return; const r = clamp(s * k * 2.4, 0.6, 2.4); ctx.fillStyle = `rgba(${u < 0.3 ? "200,215,255" : u > 0.8 ? "255,225,200" : "255,255,255"},${(0.45 + 0.35 * Math.sin(t * 0.8 + p)) * band(d, 60, 400)})`; ctx.fillRect(px, py, r, r); });
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        flows.forEach((f, n) => { for (const [lw, al] of [[9, 0.035], [1.5, 0.26]]) { let on = false; ctx.beginPath(); f.p.forEach(([x, y, z], i) => { const d = z - cam.z; if (d < 200) { on = false; return; } const k = F / d, px = CX + (x + 14 * Math.sin(t * 0.3 + i * 0.12 + n) - cam.x) * k, py = CY + (y - cam.y) * k; on ? ctx.lineTo(px, py) : ctx.moveTo(px, py); on = true; }); ctx.strokeStyle = rgba(mix(f.c, [255, 255, 255], 0.2), al); ctx.lineWidth = lw; ctx.stroke(); } });
        ctx.restore();
        // 奥から順に、小さな結晶と名のある結晶を重ねる
        const list = big.slice().sort((a, b) => b.Z - a.Z); let bi = 0;
        small.forEach((s) => {
            while (bi < list.length && list[bi].Z > s.z) crystal(list[bi++], t);
            const d = s.z - cam.z; if (d < 60 || (any > 0.5 && at >= 0 && s.z < big[at].Z)) return; const k = F / d, x = CX + (s.x - cam.x - mx * 26) * k, y = CY + (s.y - cam.y - my * 18) * k + Math.sin(t * 0.4 + s.p) * 5 * k, h = s.s * k; if (h < 0.8 || x < -h || x > W + h || y < -h || y > H + h) return;
            // 名のある結晶と、その名前の手前は横切らない
            if (any < 0.5 && big.some((v) => s.z < v.Z && Math.abs(x - v.sx) < Math.max(v.sr * 0.6, 60) + h && y > v.sy - v.sr - h && y < v.sy + v.sr + 44 + h)) return;
            ctx.globalAlpha = band(d, 60, 420) * clamp(1.25 - d / 7600, 0.25, 0.95) * (1 - 0.35 * any); const im = chips[s.h][Math.floor(((t * s.v + s.p) % TAU) / TAU * SPIN * 4) % SPIN]; ctx.drawImage(im, x - h * 0.76, y - h * 1.1, h * 1.52, h * 2.2); ctx.globalAlpha = 1;
        });
        while (bi < list.length) crystal(list[bi++], t);
        shade(any);
    }

    // 文字の後ろを闇でやわらげる
    function shade(any) {
        const a = 0.85 * (1 - band(any, 0, 0.5));
        if (a > 0.02) haze(ctx, W / 2, H * 0.25, Math.min(W * 0.8, 600), H * 0.3, [4, 4, 12], a);
        const f = ctx.createLinearGradient(0, H * 0.72, 0, H); f.addColorStop(0, "rgba(4,4,12,0)"); f.addColorStop(1, `rgba(4,4,12,${0.8 * any})`); ctx.fillStyle = f; ctx.fillRect(0, H * 0.72, W, H * 0.28);
    }

    // 結晶そのものに触れて開く
    const gates = [...document.querySelectorAll("#stage-gates button")];
    const hit = (e) => { if (ST.sel >= 0 || e.target.closest("a, button, aside, input, .ryu-tuning")) return -1; const b = big.filter((v) => Math.abs(e.clientX - v.sx) / Math.max(24, v.sr * 0.62) + Math.abs(e.clientY - v.sy) / Math.max(34, v.sr) < 1).sort((a, c) => a.Z - c.Z)[0]; return b ? b.i : -1; };
    window.addEventListener("click", (e) => { const i = hit(e); if (i >= 0) gates[i].click(); });
    gates.forEach((a, i) => { for (const n of ["pointerenter", "focus"]) a.addEventListener(n, () => { hot = i; dirty = true; }); for (const n of ["pointerleave", "blur"]) a.addEventListener(n, () => { hot = -1; dirty = true; }); });
    if (window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", (e) => {
        tx = (e.clientX / W - 0.5) * 2; ty = (e.clientY / H - 0.5) * 2;
        if (e.target.closest("aside, #stage-gates, .ryu-tuning")) tx = ty = 0;   // 説明を読んでいるあいだは、景色を正面に戻す
        if (e.target.closest("#stage-gates")) return;
        const i = hit(e); if (i !== hot) { hot = i; dirty = true; } root.style.cursor = i >= 0 ? "pointer" : "";
    }, { passive: true });

    function prepare() { const b = big.find((v) => !art[v.w.scene && SCENES[v.w.scene] ? v.w.scene : `n${v.i}`]); if (b) { paint(b); dirty = true; setTimeout(prepare, 30); } }

    let last = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        if (!trip && ST.sel === at && !dirty && (still() || now - last < (lite ? 40 : 24))) return;
        const a = ST.tick(now, big.length), b = travel(now);
        last = now; dirty = a || b;
        if (still()) { mx = my = 0; } else { mx += (tx - mx) * 0.05; my += (ty - my) * 0.05; }
        draw(still() ? 0 : now * 0.001);
    }
    window.addEventListener("resize", resize);
    resize(); prepare(); requestAnimationFrame(frame);

})();
