/* =========================================================
   龍の世界 / 刹那の奈落 ― 底へ降りる
   ---------------------------------------------------------
   エイリアスの大地の裏から、腐った根が垂れ下がり、汚れた世界を無数に抱え込む。
   楽園へ昇る魂界とは反対に、ページを下へ送るほど底へ落ちていく。
   底には、七つの段の穴が口を開け、根はそこへ流れ込む。

   ・絵は assets/images/abyss/（tools/abyss/art.py）：根の肌、腐った世界、作品の入る破れた皮
   ・目は世界地図と同じ絵（abyss-eye.js）。根の陰で、ときどき薄く開く。
     「憎しみの目」の言葉を読むところでは、いっせいに見開く
   ・最初の画面の、いちばん大きな実を押すと、破れ目へもぐって作品の景色と説明が開く
   ・作品の景色は works.js の scene で選ぶ："restaurant" 人外レストランの客席
     scene が無い作品は、実の中に濁った闇だけが見える
   ・揺らぎOFF／動きを減らす設定では、動いたときだけ描き直す
   ========================================================= */

(function () {

    "use strict";

    const canvas = document.getElementById("realm-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const root = document.documentElement;
    const ST = window.RyuStage, still = ST.still;
    const lite = window.matchMedia("(max-width: 700px)").matches ||
        (window.matchMedia("(pointer: coarse)").matches && window.matchMedia("(max-width: 1100px)").matches);

    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const band = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const fr = (v) => ((v % 1) + 1) % 1;
    const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

    const PW = 1600, PH = 1000;
    function sheet(w, h, k, draw) { const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext("2d"); g.scale(k, k); g.lineCap = "round"; g.lineJoin = "round"; draw(g); return c; }
    // 大きな下描きは、根を一本描くごとに区切り、画面を止めないよう少しずつ進める
    function* slowSheet(w, h, k, draw) { const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext("2d"); g.scale(k, k); g.lineCap = "round"; g.lineJoin = "round"; yield* draw(g); return c; }
    const little = (gen, done) => { const t0 = performance.now(); let q; do q = gen.next(); while (!q.done && performance.now() - t0 < 9); if (q.done) done(q.value); else setTimeout(() => little(gen, done), 6); };
    const vg = (g, y0, y1, ...cs) => { const m = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => Array.isArray(c) ? m.addColorStop(c[0], c[1]) : m.addColorStop(i / (cs.length - 1), c)); return m; };
    const poly = (g, p, f, s, w) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 1; g.stroke(); } };
    const line = (g, x0, y0, x1, y1, s, w) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    const haze = (g, x, y, w, h, c, a) => { g.save(); g.translate(x, y); g.scale(w, h); const m = g.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, rgba(c, a)); m.addColorStop(0.4, rgba(c, a * 0.42)); m.addColorStop(1, rgba(c, 0)); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore(); };


    /* =========================================================
       腐った根
       ========================================================= */

    const ART = {};
    const BW = 2048, BH = 224, CELL = 448;

    // 点を通るなめらかな線を、同じ間隔に刻む
    function smooth(p, step) {
        const o = [];
        for (let i = 0; i < p.length - 1; i++) {
            const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
            for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); o.push([f(0), f(1)]); }
        }
        o.push(p[p.length - 1]); return o;
    }
    // 節くれだった根を一本。肌の絵を細く刻んで、曲がりに沿って貼っていく
    function root1(g, r, pts, w0, w1, o = {}) {
        const step = o.step || 5, q = smooth(pts, step), n = q.length, skin = r() * 3 | 0, a1 = r() * 9, a2 = r() * 9;
        const W1 = (i) => { const u = i / n; return lerp(w0, w1, Math.pow(u, o.taper || 0.9)) * (1 + 0.13 * Math.sin(i * step * 0.021 + a1) + 0.09 * Math.sin(i * step * 0.053 + a2)) * (o.flare ? 1 + 0.7 * Math.exp(-i * step / 60) : 1); };
        const nm = (i) => { const a = q[Math.max(0, i - 2)], b = q[Math.min(n - 1, i + 2)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
        // うしろへ落ちる影
        if (o.shadow !== 0) for (const [k, a] of [[0.98, 0.16], [0.78, 0.2], [0.6, 0.3]]) { const L = [], M = []; for (let i = 0; i < n; i += 3) { const [dx, dy] = nm(i), w = W1(i) * k; L.push([q[i][0] + 7 - dy * w * 0.62, q[i][1] + 10 + dx * w * 0.62]); M.push([q[i][0] + 7 + dy * w * 0.62, q[i][1] + 10 - dx * w * 0.62]); } poly(g, [...L, ...M.reverse()], `rgba(4,2,2,${a})`); }
        let sx = r() * 1500, dir = 1;
        for (let i = 0; i < n - 1; i++) {
            const [dx, dy] = nm(i), w = W1(i), l = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]), sw = Math.max(1, l * BH / (w * 1.5) * 0.8);
            if (sx + dir * sw > BW - 8 || sx + dir * sw < 0) dir = -dir;
            g.save(); g.transform(dx, dy, -dy, dx, q[i][0], q[i][1]);
            g.drawImage(ART.bark, clamp(sx, 0, BW - sw - 2), skin * BH, sw + 1, BH, -1, -w * 0.75, l + 2.6, w * 1.5);
            g.restore(); sx += dir * sw;
        }
        return q;
    }
    // うねりながら下へ向かう道すじ
    const path = (r, x0, y0, x1, y1, wob, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, k = Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.12)); return [lerp(x0, x1, u) + (i && (i < n || wob > 40) ? (r() - 0.5) * 2 * wob * k : 0), lerp(y0, y1, u) + (i && i < n ? (r() - 0.5) * wob * 0.5 : 0)]; });
    // 枯れたひげ根
    function hairs(g, r, x, y, n, len, col) { for (let i = 0; i < n; i++) { const l = len * (0.3 + r()), s = (r() - 0.5) * 36, X = x + (r() - 0.5) * 26; g.strokeStyle = col; g.lineWidth = 0.6 + 1.6 * r(); g.beginPath(); g.moveTo(X, y); g.bezierCurveTo(X + s, y + l * 0.3, X - s, y + l * 0.65, X + s * 0.5, y + l); g.stroke(); } }
    const fruit = (g, i, x, y, s, flip) => { g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(ART.worlds, (i % 4) * CELL, (i >> 2) * CELL, CELL, CELL, -s / 2, -s * 0.06, s, s); g.restore(); };

    const TH = 3200, DROP = TH - PH;        // 背景の高さと、降りる距離
    const PIT = 2690;                       // 穴の口

    /* ---------- いちばん奥：濁った霧の底に、数えきれない世界が生る ---------- */
    let back = null, wood = null, stem = null;
    const FOG = [[0, [82, 24, 21]], [0.16, [68, 18, 17]], [0.36, [44, 11, 12]], [0.58, [22, 6, 8]], [0.78, [34, 6, 7]], [1, [5, 1, 2]]];
    const fogAt = (u) => { for (let i = 1; i < FOG.length; i++) if (u <= FOG[i][0]) return mix(FOG[i - 1][1], FOG[i][1], (u - FOG[i - 1][0]) / (FOG[i][0] - FOG[i - 1][0])); return FOG[FOG.length - 1][1]; };
    const makeBack = () => slowSheet(PW, TH, lite ? 0.5 : 0.85, function* (g) {
        const r = seeded(13);
        g.fillStyle = vg(g, 0, TH, ...FOG.map(([u, c]) => [u, rgba(c, 1)])); g.fillRect(0, 0, PW, TH);
        for (let i = 0; i < 170; i++) { const y = r() * TH, c = fogAt(clamp(y / TH, 0, 1)), k = r() < 0.5; haze(g, r() * PW, y, 180 + 380 * r(), 40 + 100 * r(), k ? mix(c, [6, 2, 3], 0.8) : mix(c, [[150, 116, 46], [84, 96, 44], [96, 40, 96], [170, 48, 34]][r() * 4 | 0], 0.55), 0.26); }   // 赤と黒の中に、黄土・苔・紫の濁り
        haze(g, 800, 540, 640, 380, [186, 66, 44], 0.26);
        // 奥の根と世界を三段に重ね、遠いほど霧へ沈める
        for (const [cnt, w, worlds, s0, s1, tone, sd] of [[30, 12, 130, 26, 62, 0.8, 5], [17, 30, 52, 60, 118, 0.58, 6], [9, 56, 20, 110, 190, 0.32, 7]]) {
            const layer = yield* slowSheet(PW, TH, lite ? 0.4 : 0.7, function* (h) {
                const q = seeded(sd * 77), ends = [];
                for (let i = 0; i < cnt; i++) {
                    const x = (i + q()) / cnt * PW, n = Math.abs(x - 800) / 800, l = (0.12 + 0.86 * Math.pow(n, 0.6) * (0.35 + 0.65 * q())) * PIT, m = Math.max(4, Math.round(l / 170));
                    const p = root1(h, q, path(q, x, -40, 800 + (x - 800) * (0.86 + 0.24 * q()), l, 30 + w, m), w * (0.8 + 0.6 * q()), w * 0.2, { step: lite ? 12 : 6, shadow: 0 });
                    ends.push(p[p.length - 1]); yield;
                    for (let b = 0; b < m - 1; b++) { if (q() < 0.55) continue; const a = p[(p.length * (0.15 + 0.8 * q())) | 0], s = q() < 0.5 ? -1 : 1, e = [a[0] + s * w * (0.8 + 1.4 * q()), a[1] + w * (4 + 6 * q())]; root1(h, q, path(q, a[0], a[1], e[0], e[1], w * 0.7, 3), w * 0.5, w * 0.1, { step: lite ? 12 : 6, shadow: 0 }); ends.push(e); yield; }
                }
                for (let i = 0; i < worlds; i++) { const e = i < ends.length ? ends[i] : [q() * PW, 300 + q() * (PIT - 700)], s = lerp(s0, s1, q() * q()); if (i >= ends.length) line(h, e[0], e[1] - s * (1 + 3 * q()), e[0], e[1] + 4, "#160808", 1 + w * 0.05); fruit(h, q() * 8 | 0, e[0], e[1] - s * 0.04, s, q() < 0.5); if (i % 6 === 0) yield; }
                h.globalCompositeOperation = "source-atop"; h.fillStyle = vg(h, 0, TH, ...FOG.map(([u, c]) => [u, rgba(mix(c, [40, 10, 10], 0.3), tone)])); h.fillRect(0, 0, PW, TH);
            });
            g.drawImage(layer, 0, 0, PW, TH); yield;
            const q = seeded(sd * 31); for (let i = 0; i < 16; i++) { const y = 60 + (PIT - 200) * q(); haze(g, q() * PW, y, 300, 60, fogAt(y / TH), 0.3 * tone); }
        }
        // 七つの段の穴
        haze(g, 800, PIT + 40, 1000, 330, [122, 34, 14], 0.5);
        for (let i = 0; i < 7; i++) {
            const t = i / 6, rx = lerp(1010, 118, Math.pow(t, 0.72)), ry = rx * lerp(0.27, 0.3, t), cy = PIT + 40 + 262 * Math.pow(t, 0.9), dep = lerp(66, 26, t);
            const ring = (dy, rr) => { const p = []; const q = seeded(300 + i); const a0 = q() * 9; for (let k = 0; k <= 160; k++) { const a = k / 160 * TAU, n = 1 + 0.018 * Math.sin(a * 9 + a0) + 0.012 * Math.sin(a * 23 + a0 * 2); p.push([800 + Math.cos(a) * rr * n, cy + dy + Math.sin(a) * ry * (rr / rx) * n]); } return p; };
            poly(g, ring(0, rx), vg(g, cy - ry, cy + ry, rgba(mix([74, 16, 18], [20, 3, 4], t), 1), rgba(mix([40, 9, 11], [8, 1, 2], t), 1)), rgba([170, 46, 44], 0.42 - 0.2 * t), 1.6);
            poly(g, ring(dep, rx * 0.955), rgba(mix([18, 5, 6], [3, 0, 1], t), 1));
            // 段の縁から垂れる根とひび
            const q = seeded(500 + i * 9); for (let k = 0; k < 120; k++) { const a = Math.PI + q() * Math.PI, x = 800 + Math.cos(a) * rx * 0.98, y = cy + Math.sin(a) * ry * 0.98, l = dep * (0.4 + 1.3 * q()); line(g, x, y, x + (q() - 0.5) * 12, y + l, rgba([10, 4, 5], 0.9), 0.8 + 3 * q() * (1 - t)); }
        }
        // 腐った根が、段を越えて穴へ流れ込む
        { const q = seeded(808); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = 800 + s * (560 + 420 * q()), w = 26 + 44 * q(); root1(g, q, [[800 + s * (900 + 100 * q()), PIT - 620 - 200 * q()], [x + s * 60, PIT - 330], [lerp(x, 800, 0.2), PIT - 60 + 50 * q()], [lerp(x, 800, 0.56), PIT + 110 + 50 * q()], [lerp(x, 800, 0.82), PIT + 235], [800 + s * 36 * q(), PIT + 330]], w, 5, { taper: 1.2, step: lite ? 10 : 5 }); yield; } }
        haze(g, 800, PIT + 312, 130, 44, [0, 0, 0], 1); haze(g, 800, PIT + 312, 100, 30, [0, 0, 0], 1);
        g.fillStyle = vg(g, PIT - 500, TH, "rgba(8,3,2,0)", "rgba(8,3,2,0.42)"); g.fillRect(0, PIT - 500, PW, TH);
        g.fillStyle = vg(g, TH - 150, TH, "rgba(3,1,2,0)", "rgba(3,1,2,0.9)"); g.fillRect(0, TH - 150, PW, 150);
    });

    /* ---------- 手前：両脇を下りていく太い根（ページと同じ速さで動く） ---------- */
    // 手前の根は、実や言葉とぴったり同じ速さで送る。だから高さは、ページの長さに合わせて決める
    let MH = 3700, woodH = 0;
    const worlds = [];                      // 手前の根に生った世界。重く、ゆっくり揺れる
    const makeWood = () => slowSheet(PW, MH, lite ? 0.45 : 0.75, function* (g) {
        const r = seeded(31), fresh = [];
        const bear = (e, s) => fresh.push({ x: e[0], y: e[1], s, i: r() * 8 | 0, f: r() < 0.5, p: r() * TAU, v: 0.35 + 0.3 * r() });
        // 底まで続く根。左右に四本ずつ、よじれ合いながら
        for (const s of [-1, 1]) for (const [off, w] of [[790, 170], [700, 96], [610, 62], [735, 120]]) {
            const m = Math.round(MH / 168), pts = Array.from({ length: m + 1 }, (_, i) => { const u = i / m; return [800 + s * (off + (r() - 0.5) * (off > 760 ? 50 : 130) + (off < 650 ? 60 * u : 0)), lerp(-70, MH + 70, u)]; });
            const p = root1(g, r, pts, w, w * 0.82, { flare: true, step: lite ? 12 : 6 }); yield;
            // 内側へ垂れる側根。先に世界が生る
            for (let y = 300 + 260 * r(); y < MH - 900; y += 330 + 420 * r()) { const a = p[Math.min(p.length - 1, Math.floor(p.length * y / MH))], dx = 60 + 190 * r(), dy = 130 + 240 * r(), e = [clamp(a[0] - s * dx, 60, PW - 60), a[1] + dy]; if (Math.abs(e[0] - 800) < 330) e[0] = 800 + s * (330 + 60 * r()); root1(g, r, [[a[0] + s * 8, a[1] - 24], [lerp(a[0], e[0], 0.42), a[1] + dy * 0.16], [lerp(a[0], e[0], 0.86), a[1] + dy * 0.55], e], w * (0.3 + 0.14 * r()), 6, { flare: true, step: lite ? 11 : 5 }); yield; hairs(g, r, e[0], e[1] - 30, 5, 110, "#140707"); if (r() < 0.78) bear([e[0], e[1] - 8], 120 + 130 * r()); }
        }
        // 大地の裏から垂れる根の天蓋。題と実のまわりはあけておく
        for (let i = 0; i < 26; i++) { const x = (i + r()) / 26 * PW, n = Math.abs(x - 800) / 800, l = 46 + (70 + 430 * n * n) * (0.4 + 0.8 * r()), w = 18 + 40 * r() * (0.4 + n); const p = root1(g, r, path(r, x, -50, x + (r() - 0.5) * 90, l, 24, 4), w, 4, { flare: true, step: lite ? 11 : 5 }), e = p[p.length - 1]; hairs(g, r, e[0], e[1] - 40, 4, 80 + 90 * n, "#140707"); yield; if (n > 0.5 && r() < 0.4) bear([e[0], e[1] - 6], 90 + 60 * r()); }
        g.globalCompositeOperation = "source-atop";
        g.fillStyle = vg(g, 0, MH, [0, "rgba(6,4,3,0.86)"], [0.035, "rgba(10,7,5,0.3)"], [0.16, "rgba(12,8,5,0.12)"], [0.5, "rgba(14,5,4,0.34)"], [1, "rgba(8,2,2,0.72)"]); g.fillRect(0, 0, PW, MH);
        for (const s of [-1, 1]) { const m = g.createLinearGradient(800 + s * 800, 0, 800 + s * 560, 0); m.addColorStop(0, "rgba(5,3,2,0.72)"); m.addColorStop(1, "rgba(5,3,2,0)"); g.fillStyle = m; g.fillRect(0, 0, PW, MH); }
        worlds.splice(0, worlds.length, ...fresh);
    });

    // 作品の実を吊るす根
    const SW = 220, SH = 900;
    const makeStem = () => sheet(SW, SH, 1, (g) => { const r = seeded(17); root1(g, r, path(r, 74, -30, 104, SH - 170, 26, 6), 26, 12, { step: 4 }); root1(g, r, path(r, 160, -30, 116, SH - 90, 30, 6), 34, 14, { step: 4 }); root1(g, r, path(r, 108, -30, 110, SH + 6, 20, 7), 50, 34, { step: 4 }); hairs(g, r, 110, SH - 260, 9, 170, "#140707"); });

    /* ---------- 目：世界地図の奈落と同じ絵 ---------- */
    let eye = null;
    if (window.ABYSS_EYE_SVG) { const im = new Image(); im.onload = () => { eye = sheet(400, 304, 1, (g) => g.drawImage(im, 0, 0, 400, 304)); dirty = true; }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(window.ABYSS_EYE_SVG); }
    // 中ほどの森の座標で置く。どれも幹や壁の陰
    const spots = [[84, 330, 46, -0.12], [1536, 474, 58, 0.16], [1420, 1080, 34, 0.1], [150, 1300, 52, -0.2], [1494, 1690, 66, 0.12], [96, 1960, 40, -0.1], [236, 2380, 30, 0.2], [1512, 2440, 48, -0.14]];
    const eyes = Array.from({ length: 6 }, (_, k) => spots.map((e, i) => ({ x: e[0] + (k ? 40 * Math.sin(k * 7 + i) : 0), y: e[1] + k * 2500, w: e[2], a: e[3], p: (i + k * 3) * 0.37, s: 0.028 + 0.012 * (i % 3) }))).flat();

    const glare = (() => { const r = seeded(555); return Array.from({ length: lite ? 12 : 22 }, (_, i) => ({ x: (i * 0.618 + 0.08) % 1, y: (i + 0.3 + 0.5 * r()) / (lite ? 12 : 22), w: 48 + 92 * r() * r(), a: (r() - 0.5) * 0.3, d: r() })); })();
    const hate = [...document.querySelectorAll("#realm-lore .lore-block")].find((b) => b.textContent.includes("憎しみ"));
    let gaze = 0;

    /* ---------- まだ動く根：あいだから垂れ、ゆっくりうねる ---------- */
    const arms = (() => { const r = seeded(88), a = []; const add = (x, y, l, w, d) => r() < 0.45 ? 0 : a.push({ x, y, l, w, d, p: r() * TAU, v: 0.16 + 0.2 * r(), c: r() < 0.5 ? -1 : 1, k: 0.6 + 0.7 * r() }); [[196, 520, 24], [430, 390, 15], [1196, 420, 17], [1456, 560, 27]].forEach(([x, l, w]) => add(x, -30, l, w, Math.PI / 2)); for (let y = 900; y < 14000; y += lite ? 420 : 270) for (const s of [-1, 1]) add(800 + s * 760, y + 160 * r(), 330 + 220 * r(), 18 + 13 * r(), s < 0 ? 0.55 : Math.PI - 0.55); return a; })();
    function arm(o, t, ox, oy, k) {
        const n = 26, L = [], M = []; let x = o.x, y = o.y, a = o.d;
        for (let i = 0; i <= n; i++) { const u = i / n, w = o.w * Math.pow(1 - u, 0.85) + 0.7; a += (Math.sin(t * o.v + o.p - u * 4.2) * 0.075 * o.k + o.c * 0.13 * u * u) + (Math.PI / 2 - a) * 0.012; L.push([ox + (x - Math.sin(a) * w) * k, oy + (y + Math.cos(a) * w) * k]); M.push([ox + (x + Math.sin(a) * w) * k, oy + (y - Math.cos(a) * w) * k, w, a]); x += Math.cos(a) * o.l / n; y += Math.sin(a) * o.l / n; }
        if (!ART.bark) return;
        const m = ctx.getTransform();
        for (let i = 0; i < n; i++) {
            const a = M[i], b = M[i + 1], cx = (a[0] + L[i][0]) / 2, cy = (a[1] + L[i][1]) / 2, dx = (b[0] + L[i + 1][0]) / 2 - cx, dy = (b[1] + L[i + 1][1]) / 2 - cy, l = Math.hypot(dx, dy) || 1, w = a[2] * k * 3, u = ((o.p * 200 + i * 56) % 1900) | 0;
            ctx.transform(dx / l, dy / l, -dy / l, dx / l, cx, cy); ctx.drawImage(ART.bark, u, (o.c > 0 ? 0 : 1) * BH, 60, BH, -w * 0.06, -w / 2, l + w * 0.12 + 1, w); ctx.setTransform(m);
        }
    }

    const ash = (() => { const r = seeded(41); return Array.from({ length: lite ? 60 : 130 }, () => [r(), r(), r(), r(), r()]); })();


    /* =========================================================
       作品の景色
       ========================================================= */

    const SCENES = {

        /* 人外レストラン：作者の資料集サイトの、灯のともる客席 */
        restaurant: () => ST.stage("restaurant", () => { dirty = true; })
    };
    const plain = () => sheet(PW, PH, 0.6, (g) => { const r = seeded(9); g.fillStyle = vg(g, 0, PH, "#4a1a16", "#200a0a", "#0a0303"); g.fillRect(0, 0, PW, PH); for (let i = 0; i < 40; i++) haze(g, r() * PW, r() * PH, 260, 80, r() < 0.5 ? [140, 104, 40] : [10, 5, 3], 0.2); for (let i = 0; i < 70; i++) haze(g, r() * PW, PH * (0.55 + 0.35 * r()), 9, 9, [255, 150, 60], 0.9); });

    /* =========================================================
       描く
       ========================================================= */

    const works = WORKS.filter((w) => w.world === "abyss");
    const art = {}, keyOf = (i) => SCENES[works[i].scene] ? works[i].scene : "plain";
    const paint = (i) => { const k = keyOf(i); return art[k] || (art[k] = SCENES[k] ? SCENES[k]() : plain()); };

    let W = 0, H = 0, R = null, sc = 1, dirty = true, mx = 0, my = 0, tx = 0, ty = 0, hot = -1, fall = 0, scroll = 0;
    const gems = works.map((_, i) => ({ i, x: 0, y: 0, h: 0 }));

    function resize() {
        W = window.innerWidth; H = window.innerHeight; R = ST.room(W, H); sc = Math.max(W / PW, H / PH) * 1.03;
        const d = RyuPace.fit(lite ? 1.25 : 1.5), tall = W < H * 0.9, n = works.length;
        canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
        const per = tall ? 3 : 6, rows = Math.ceil(n / per);
        gems.forEach((g) => { const row = Math.floor(g.i / per), inRow = Math.min(per, n - row * per), c = (g.i % per) - (inRow - 1) / 2, cell = 0.44 / rows; g.h = H * Math.min(n === 1 ? (tall ? 0.13 : 0.185) : tall ? 0.085 : 0.13, cell * 0.36); g.bx = W / 2 + c * W * (tall ? 0.31 : 0.155); g.by = H * (n === 1 ? (tall ? 0.6 : 0.635) : 0.46 + cell * (row + 0.5) + ((g.i % per) % 2 ? 0.03 : 0)); });
        dirty = true;
    }

    const paste = (im, full, top, ox, g = ctx) => { const k = im.height / full, oy = H / 2 - (top + PH / 2) * sc, vy = clamp(-oy / sc, 0, full - 10), vh = Math.min(full - vy, H / sc + 2), vx = clamp(-ox / sc, 0, PW - 10), vw = Math.min(PW - vx, W / sc + 2); if (g) g.drawImage(im, vx * k, vy * k, vw * k, vh * k, ox + vx * sc, oy + vy * sc, vw * sc, vh * sc); return oy; };

    function world(t) {
        const e = fall, ox = W / 2 - 800 * sc;
        // 縦長の画面では、両脇の森が画面の内側へ来るように寄せる
        const inner = W < PW * sc * 0.75 ? 1 : 0;
        const bx = ox - (Math.abs(tx - mx) < 0.01 ? tx : mx) * 6, by = !back ? 0 : paste(back, TH, DROP * e, bx, null);
        if (!wood) { ctx.fillStyle = "#1c0807"; ctx.fillRect(0, 0, W, H); return; }
        if (!back) { ctx.fillStyle = vg(ctx, 0, H, "#3c1210", "#1c0807"); ctx.fillRect(0, 0, W, H); }
        else RyuPace.hold(ctx, "back", `${by},${bx},${sc}`, (g) => { g.fillStyle = "#060203"; g.fillRect(0, 0, W, H); paste(back, TH, DROP * e, bx, g); });
        // 四つの流れの、赤い写し：細く垂れ落ちて、底へ吸われていく
        ctx.save(); ctx.translate(ox - mx * 6, by); ctx.scale(sc, sc);
        for (let i = 0; i < 4; i++) { const x0 = 800 + (i - 1.5) * 118; const p = new Path2D(); for (let y = -20; y <= PIT + 300; y += 40) { const u = clamp(y / (PIT + 300), 0, 1); p.lineTo(lerp(x0, 800, Math.pow(u, 3)) + Math.sin(y * 0.0052 + i * 1.7) * 24 * (1 - u * u), y); } const a = ctx.createLinearGradient(0, 300, 0, PIT + 300); a.addColorStop(0, "rgba(110,16,20,0)"); a.addColorStop(0.3, "rgba(110,16,20,0.5)"); a.addColorStop(1, "rgba(140,18,20,0.75)"); ctx.strokeStyle = a; ctx.lineWidth = 2.6; ctx.stroke(p); if (!still()) { ctx.setLineDash([34, 330 + i * 40]); ctx.lineDashOffset = -t * (62 + i * 9) - i * 90; ctx.lineWidth = 6; ctx.stroke(p); ctx.setLineDash([]); } }
        // 七つの暗い灯り：不規則に息をする
        for (let i = 0; i < 7; i++) { const u = i / 6, rx = lerp(1010, 118, Math.pow(u, 0.72)), cy = PIT + 40 + 262 * Math.pow(u, 0.9), a = 0.7 + i * 2.3, p = 0.35 + 0.3 * Math.sin(t * (0.5 + 0.13 * i) + i * 2) * Math.sin(t * 0.31 + i); haze(ctx, 800 + Math.cos(a) * rx * 0.86, cy + Math.sin(a) * rx * 0.24, 74 - 7 * i, 34 - 3 * i, [186, 26, 22], Math.max(0.12, p)); }
        // 穴へ巻き込まれていく塵
        for (let i = 0; i < ash.length; i++) { const n = ash[i], q = fr(n[0] + t * 0.014 * (0.5 + n[1])), rx = lerp(1000, 40, Math.pow(q, 0.8)), a = n[2] * TAU + q * 9; ctx.fillStyle = `rgba(${n[3] < 0.4 ? "150,40,38" : "20,7,8"},${0.75 * Math.sin(Math.PI * q)})`; ctx.beginPath(); ctx.ellipse(800 + Math.cos(a) * rx, PIT + 40 + 270 * Math.pow(q, 0.9) + Math.sin(a) * rx * 0.27, 1.4 + 4.4 * n[4] * (1 - q), 1 + 1.6 * n[4], a, 0, TAU); ctx.fill(); }
        ctx.restore();

        const ow = ox - mx * 14, draw2 = (dx, side) => {
            const cut = ow + dx + 800 * sc; if (side) { ctx.save(); ctx.beginPath(); side < 0 ? ctx.rect(0, 0, cut, H) : ctx.rect(cut, 0, W - cut, H); ctx.clip(); }
            const oy = paste(wood, woodH || MH, scroll / sc, ow + dx);
            worlds.forEach((o) => {
                if (side && (o.x - 800) * side < 0) return;
                const s = o.s * sc, x = ow + dx + o.x * sc, y = oy + o.y * sc; if (y > H + 20 || y + s * 1.1 < 0 || x < -s || x > W + s) return;
                const tt = still() ? 0 : t, dk = clamp(o.y / MH, 0, 1);
                ctx.save(); ctx.translate(x, y); ctx.rotate(0.045 * Math.sin(tt * o.v + o.p));
                haze(ctx, 0, s * 0.56, s * 0.7, s * 0.62, [6, 3, 2], 0.5);
                fruit(ctx, o.i, 0, 0, s, o.f);
                haze(ctx, 0, s * 0.58, s * 0.42, s * 0.34, [255, 140, 50], 0.16 + 0.07 * Math.sin(tt * 1.7 + o.p) * Math.sin(tt * 4.1 + o.p * 3) - 0.05 * dk);
                ctx.restore();
            });
            arms.forEach((o) => { if (side && (o.x - 800) * side < 0) return; const y = oy + o.y * sc; if (y > H + 60 || y + o.l * sc < -160) return; arm(o, still() ? 0 : t, ow + dx, oy, sc); });
            if (eye) eyes.forEach((o) => { if (side && (o.x - 800) * side < 0) return; const y = oy + o.y * sc; if (y < -80 || y > H + 80) return; const c = fr(t * o.s + o.p), op = still() ? 0.55 : Math.max(gaze * (0.86 + 0.1 * Math.sin(t * 3 + o.p * 9)), Math.min(band(c, 0.1, 0.16), 1 - band(c, 0.62, 0.68)) * (0.62 + 0.1 * Math.sin(t * 0.7 + o.p * 9))); if (op < 0.03) return; const w = o.w * sc, h = w * 0.76; ctx.save(); ctx.translate(ow + dx + (inner ? lerp(o.x, 800, 0.42) : o.x) * sc, y); ctx.rotate(o.a); ctx.beginPath(); ctx.moveTo(-w * 0.52, 0); ctx.quadraticCurveTo(0, -h * 0.82 * op, w * 0.52, 0); ctx.quadraticCurveTo(0, h * 0.72 * op, -w * 0.52, 0); ctx.clip(); ctx.globalAlpha = 0.86; ctx.drawImage(eye, -w / 2, -h / 2, w, h); ctx.restore(); });
            if (side) ctx.restore();
        };
        if (inner) { const dx = Math.max((PW * sc - W) / 2 * 0.42, W / 2 + 20); draw2(dx, -1); draw2(-dx, 1); } else draw2(0, 0);
        // 「憎しみの目」：言葉を読むところで、闇のあちこちからいっせいに見開き、上を見る
        if (eye && gaze > 0.02) glare.forEach((o) => {
            const op = clamp(gaze * 1.7 - o.d * 0.7, 0, 1); if (op < 0.03) return;
            const tall = W < H * 0.9, w = o.w * sc * (tall ? 0.8 : 1), h = w * 0.76, x = W * (tall ? o.x : 0.5 + (o.x < 0.5 ? -1 : 1) * (0.24 + 0.24 * Math.abs(o.x - 0.5) * 2)), y = H * (tall ? (o.y < 0.5 ? o.y * 0.42 : 1 - (1 - o.y) * 0.42) : 0.06 + o.y * 0.88), up = still() ? 0 : 1.2 * Math.sin(t * 0.9 + o.d * 20);
            haze(ctx, x, y, w * 1.15, w * 0.8, [5, 2, 2], 0.9 * op);
            ctx.save(); ctx.translate(x, y); ctx.rotate(o.a); ctx.beginPath(); ctx.moveTo(-w * 0.52, 0); ctx.quadraticCurveTo(0, -h * 0.66 * op, w * 0.52, 0); ctx.quadraticCurveTo(0, h * 0.42 * op, -w * 0.52, 0); ctx.clip(); ctx.globalAlpha = 0.95; ctx.drawImage(eye, -w / 2, -h / 2 - h * 0.07 + up, w, h); ctx.restore();
        });
        // 舞い落ちる灰
        for (let i = 0; i < ash.length * 0.6; i++) { const n = ash[i], y = fr(n[0] + t * 0.018 * (0.5 + n[1]) - e * 1.6 * (0.6 + n[4])) * H * 1.08 - 20, x = fr(n[2] + Math.sin(t * 0.17 + i) * 0.012) * W; ctx.fillStyle = `rgba(${n[3] < 0.5 ? "14,8,9" : "150,140,136"},${0.5 * (1 - 0.5 * e)})`; ctx.beginPath(); ctx.ellipse(x, y, (1 + 2.6 * n[4]) * sc * 1.1, (0.7 + 1.2 * n[4]) * sc * 1.1, t * 0.4 + i, 0, TAU); ctx.fill(); }
    }

    // 作品の入った実。皮の破れ目から景色が見え、押すと破れ目へもぐっていく
    const HX = 0.004, HY = 0.071, AX = 0.204, AY = 0.19;      // 皮の絵の中での、破れ目の中心と半径（絵の幅を 1 として）
    function gem(g, t) {
        const o = ST.open(g.i), off = scroll * (1 - o), sl = still() ? 0 : t; g.x = g.bx - mx * 14 * (1 - o); g.y = g.by - off;
        if (!o && g.y < -g.h * 4) { ST.place(g.i, -999, -999); return; }
        const hv = hot === g.i && !o ? 1 : 0, k = 1 + 0.05 * hv, x = lerp(g.x, R.x, o), y = lerp(g.y, R.y, o);
        const S0 = g.h * 3.5 * k, SX = lerp(S0, R.w * 0.62 / AX, o), SY = lerp(S0, R.h * 0.6 / AY, o), w = SX * AX * 1.2, h = SY * AY * 1.24;
        ST.place(g.i, g.x, g.y + S0 * 0.36);
        if (!ART.husk) return;
        ctx.save(); ctx.translate(x, y);
        // 吊るす根と、まわりの影。根もとを軸に、わずかに揺れる
        const top = -S0 * (0.5 + HY), sway = 0.016 * Math.sin(sl * 0.5 + g.i * 2) * (1 - o);
        ctx.translate(0, top - S0); ctx.rotate(sway); ctx.translate(0, -(top - S0));
        if (o < 0.7) {
            ctx.globalAlpha = 1 - o / 0.7;
            haze(ctx, 0, 0, S0 * 0.72, S0 * 0.72, [8, 4, 2], 0.8);
            if (stem) { const sh = Math.max(g.by + S0, S0 * 2), sw = S0 * 0.56; ctx.drawImage(stem, -HX * S0 - sw * 0.5 - S0 * 0.02, top - sh + S0 * 0.03, sw, sh); }
            ctx.globalAlpha = 1;
        }
        // 中の景色
        const im = paint(g.i); if (im.look) im.look(mx, my, sl, o);
        const s = lerp(Math.max(2 * h / PH, 2 * w / PW) * 1.05, Math.max(R.w / PW, R.h / PH) * (1.12 + 0.03 * Math.sin(sl * 0.11)), o), iw = PW * s, ih = PH * s;
        const lx = o * Math.max(0, iw - R.w) / 2 * 0.85 * clamp(-mx + ST.sway * Math.sin(sl * 0.16), -1, 1), ly = o * Math.max(0, ih - R.h) / 2 * 0.85 * clamp(-my + 0.3 * Math.sin(sl * 0.17 + 1), -1, 1);
        ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, TAU); ctx.clip();
        ctx.drawImage(im, -iw / 2 + lx, -ih / 2 + ly, iw, ih);
        if (o > 0.4) ST.life(ctx, keyOf(g.i), t, { x: -R.w / 2 - 30, y: -R.h / 2, w: R.w + 60, h: R.h, cx: lx, cy: ly }, band(o, 0.4, 1));
        // 破れ目のふちほど暗い
        ctx.save(); ctx.scale(w, h); const v = ctx.createRadialGradient(0, 0, 0.3, 0, 0, 0.92); v.addColorStop(0, "rgba(8,3,2,0)"); v.addColorStop(1, `rgba(8,3,2,${lerp(0.86 - 0.25 * hv, 0.9, o)})`); ctx.fillStyle = v; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
        ctx.restore();
        // 皮。もぐるほど闇に沈む
        const X = -SX * (0.5 + HX), Y = -SY * (0.5 + HY);
        ctx.drawImage(ART.husk, X, Y, SX, SY);
        if (o > 0.01) { ctx.globalAlpha = Math.min(1, o * 1.15); ctx.drawImage(ART.dark, X, Y, SX, SY); ctx.globalAlpha = 1; }
        if (hv) { ctx.globalCompositeOperation = "lighter"; haze(ctx, 0, 0, w * 1.5, h * 1.4, [150, 70, 24], 0.16); }
        ctx.restore();
    }

    function draw(t) {
        if (hate) { const b = hate.getBoundingClientRect(); gaze = 1 - band(Math.abs(b.top + b.height / 2 - H / 2) / H, 0.34, 0.62); }
        const any = Math.max(0, ...gems.map((g) => ST.open(g.i))), show = 1 - any;
        world(t);
        if (any > 0.02) { ctx.fillStyle = `rgba(4,1,2,${0.6 * any})`; ctx.fillRect(0, 0, W, H); }
        const h0 = show * (1 - band(scroll / H, 0.15, 0.6)); if (h0 > 0.02) haze(ctx, W / 2, H * 0.22, Math.min(W * 0.85, 600), H * 0.28, [10, 6, 7], 0.86 * h0);
        const l0 = show * band(scroll / H, 0.45, 0.85); if (l0 > 0.02) haze(ctx, W / 2, H * lerp(0.5, 0.32, band(fall, 0.85, 1)), Math.min(W * 0.95, 560), H * 0.42, [6, 2, 3], 0.78 * l0);
        const f = ctx.createLinearGradient(0, H * 0.75, 0, H); f.addColorStop(0, "rgba(4,1,2,0)"); f.addColorStop(1, `rgba(4,1,2,${0.8 * any})`); ctx.fillStyle = f; ctx.fillRect(0, H * 0.75, W, H * 0.25);
        gems.slice().sort((a, b) => ST.open(a.i) - ST.open(b.i)).forEach((g) => gem(g, t));
    }

    const gates = [...document.querySelectorAll("#stage-gates button")];
    const hit = (e) => { if (ST.sel >= 0 || e.target.closest("a, button, aside, input, dialog, .ryu-tuning")) return -1; const g = gems.find((v) => Math.abs(e.clientX - v.x) / Math.max(28, v.h * 1.3) + Math.abs(e.clientY - v.y) / Math.max(36, v.h * 1.4) < 1); return g ? g.i : -1; };
    window.addEventListener("click", (e) => { const i = hit(e); if (i >= 0) gates[i].click(); });
    gates.forEach((a, i) => { for (const n of ["pointerenter", "focus"]) a.addEventListener(n, () => { hot = i; dirty = true; }); for (const n of ["pointerleave", "blur"]) a.addEventListener(n, () => { hot = -1; dirty = true; }); });
    if (window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", (e) => {
        tx = (e.clientX / W - 0.5) * 2; ty = (e.clientY / H - 0.5) * 2;
        if (e.target.closest("aside, #stage-gates, .ryu-tuning")) tx = ty = 0;   // 説明を読んでいるあいだは、景色を正面に戻す
        if (e.target.closest("#stage-gates")) return;
        const i = hit(e); if (i !== hot) { hot = i; dirty = true; } root.style.cursor = i >= 0 ? "pointer" : "";
    }, { passive: true });

    let last = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        const y = window.scrollY, moved = Math.abs(y - scroll) > 0.4;
        if (!moved && !dirty && !ST.changed && (still() || now - last < (lite ? 40 : 24))) return;
        ST.changed = false; last = now; scroll = y; fall = clamp(y / Math.max(1, root.scrollHeight - H), 0, 1);
        dirty = ST.tick(now, works.length);
        if (still()) { mx = my = 0; } else { mx += (tx - mx) * 0.05; my += (ty - my) * 0.05; }
        draw(still() ? 0 : now * 0.001);
    }
    // ページの長さが変わって手前の根が足りなくなったら、描き足す
    const need = () => Math.round(PH + Math.max(0, root.scrollHeight - H) / sc + 260);
    let again = 0;
    window.addEventListener("resize", () => { resize(); clearTimeout(again); again = setTimeout(() => { if (wood && back && need() - 200 > MH) { const was = MH; MH = need(); const next = makeWood(); woodH = was; little(next, (c) => { wood = c; woodH = MH; dirty = true; }); } }, 500); });
    // 絵がそろったら、手前の根、奥の世界の順に、一度だけ描き上げる
    const load = (n) => new Promise((ok) => { const im = new Image(); im.onload = () => { ART[n] = im; ok(); }; im.onerror = ok; im.src = `../../assets/images/abyss/${n}.webp`; });
    const wait = setTimeout(() => window.RyuLoading && RyuLoading(true), 350);
    Promise.all(["bark", "worlds", "husk"].map(load)).then(() => {
        clearTimeout(wait); if (window.RyuLoading) RyuLoading(false);
        if (!ART.bark || !ART.worlds || !ART.husk) return;
        ART.dark = sheet(512, 512, 1, (g) => { g.drawImage(ART.husk, 0, 0, 512, 512); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(8,4,3,0.86)"; g.fillRect(0, 0, 512, 512); });
        // 重い下描きは一つずつ。あいだで画面を止めない
        stem = makeStem(); MH = need(); dirty = true;
        little(makeWood(), (c) => { wood = c; dirty = true; little(makeBack(), (d) => { back = d; dirty = true; }); });
    });
    resize(); setTimeout(() => { works.forEach((_, i) => paint(i)); dirty = true; }, 30); requestAnimationFrame(frame);

})();
