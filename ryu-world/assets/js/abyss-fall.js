/* =========================================================
   龍の世界 / 刹那の奈落 ― 底へ降りる
   ---------------------------------------------------------
   エイリアスの大地の裏から、黒い森が逆さに垂れ下がる。
   楽園へ昇る魂界とは反対に、ページを下へ送るほど底へ落ちていく。
   底には、地図と同じ七つの段の穴が口を開けている。

   ・光らせない。結晶は光を持たない黒い石。灯りは滲んだ血の色だけ
   ・目は世界地図と同じ絵（abyss-eye.js）。森の陰で、ときどき薄く開く
   ・最初の画面の黒いダイヤを押すと、作品の景色と説明が開く
   ・作品の景色は works.js の scene で選ぶ："restaurant" 人外レストランの客席
     scene が無い作品は、ダイヤの中に黒い森だけが見える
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
    const vg = (g, y0, y1, ...cs) => { const m = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => Array.isArray(c) ? m.addColorStop(c[0], c[1]) : m.addColorStop(i / (cs.length - 1), c)); return m; };
    const poly = (g, p, f, s, w) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 1; g.stroke(); } };
    const line = (g, x0, y0, x1, y1, s, w) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    const haze = (g, x, y, w, h, c, a) => { g.save(); g.translate(x, y); g.scale(w, h); const m = g.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, rgba(c, a)); m.addColorStop(0.4, rgba(c, a * 0.42)); m.addColorStop(1, rgba(c, 0)); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore(); };


    /* =========================================================
       逆さの黒い森
       ========================================================= */

    // 枝：dir の向きへ伸びながら、下へねじれていく。先からは気根が垂れる
    function hang(g, r, x, y, a, len, w, d, col, rim, roots) {
        const bend = (r() - 0.5) * 0.9, mx = x + Math.cos(a + bend) * len * 0.5, my = y + Math.sin(a + bend) * len * 0.5, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
        g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
        if (rim && w > 5) { g.strokeStyle = rim; g.lineWidth = Math.max(0.8, w * 0.09); g.beginPath(); g.moveTo(x + w * 0.4, y); g.quadraticCurveTo(mx + w * 0.4, my, ex + w * 0.28, ey); g.stroke(); }
        if (roots && w > 2 && r() < 0.75) for (let i = 0, n = 1 + r() * 5 | 0; i < n; i++) { const t = r(), rx = lerp(x, ex, t), ry = lerp(y, ey, t), l = roots * (0.3 + r() * 0.9), s = (r() - 0.5) * 26; g.strokeStyle = col; g.lineWidth = 0.7 + r() * w * 0.12; g.beginPath(); g.moveTo(rx, ry); g.bezierCurveTo(rx + s, ry + l * 0.3, rx - s, ry + l * 0.65, rx + s * 0.4, ry + l); g.stroke(); }
        if (!d) return;
        for (let i = 0, n = r() < 0.35 ? 3 : 2; i < n; i++) { let b = a + (i - (n - 1) / 2) * lerp(0.5, 1.15, r()) + (r() - 0.5) * 0.3; b = lerp(b, Math.PI / 2, 0.12); hang(g, r, ex, ey, b, len * lerp(0.62, 0.84, r()), w * 0.66, d - 1, col, rim, roots); }
    }
    // 絞め殺しの幹：芯の木に、何本もの根が巻きついて網になる
    function strangled(g, r, x, y0, y1, w, col, rim) {
        const edge = (s) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([x + s * w * (0.62 + 0.5 * Math.pow(1 - t, 3) + 0.22 * Math.pow(t, 4)) + Math.sin(t * 7 + s + x) * w * 0.1, lerp(y0, y1, t)]); } return p; };
        poly(g, [...edge(-1), ...edge(1).reverse()], col);
        for (let i = 0; i < 13; i++) { const p0 = r() * TAU, tw = (r() - 0.5) * 9, k = 0.05 + r() * 0.13; for (const [lw, c, dx] of [[w * k + 2, col, 0], [Math.max(0.8, w * k * 0.24), rim, w * k * 0.28]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let j = 0; j <= 30; j++) { const t = j / 30, q = p0 + tw * t; g.lineTo(x + dx + Math.sin(q) * w * (0.66 + 0.4 * Math.pow(1 - t, 3)), lerp(y0, y1, t)); } g.stroke(); } }
    }

    const TH = 3200, DROP = TH - PH;        // 背景の高さと、降りる距離
    const PIT = 2690;                       // 穴の口

    /* ---------- いちばん奥：灰から血、血から闇へ ---------- */
    const back = sheet(PW, TH, lite ? 0.5 : 0.85, (g) => {
        const r = seeded(13);
        g.fillStyle = vg(g, 0, TH, [0, "#5e5856"], [0.1, "#585150"], [0.22, "#3e3535"], [0.36, "#261b1d"], [0.52, "#1a0d10"], [0.7, "#25080b"], [0.82, "#1a0507"], [1, "#060203"]); g.fillRect(0, 0, PW, TH);
        for (let i = 0; i < 150; i++) { const y = r() * TH, c = mix([128, 120, 116], [70, 10, 14], clamp(y / 1700, 0, 1)); haze(g, r() * PW, y, 180 + 380 * r(), 40 + 90 * r(), r() < 0.45 ? [8, 4, 5] : c, 0.15); }
        haze(g, 800, 520, 620, 330, [150, 142, 136], 0.26);
        // 遠くに吊り下がる、逆さの森：灰にかすむ
        for (const [n, tone, len, w, sd] of [[26, 0.62, 120, 9, 5], [19, 0.82, 165, 15, 6]]) { const q = seeded(sd * 77); for (let i = 0; i < n; i++) { const x = (i + q()) / n * PW, near = Math.exp(-Math.pow((x - 800) / 340, 2)); hang(g, q, x, -30, Math.PI / 2 + (q() - 0.5) * 0.3, len * (1.15 - 0.45 * near), w, 5, rgba(mix([92, 85, 83], [12, 8, 9], tone), 1), null, 90); } for (let i = 0; i < 26; i++) haze(g, q() * PW, 60 + 460 * q(), 240, 46, [116, 108, 104], 0.1); }
        // 写しの世界：光を持たない黒い石が、逆さに漂う
        for (let i = 0; i < 44; i++) { const x = r() * PW, y = 820 + 1420 * r(), s = 9 + 54 * Math.pow(r(), 2.4), f = 0.3 + 0.7 * s / 63; if (Math.abs(x - 800) < 250) continue; poly(g, [[x, y - s], [x - s * 0.6, y], [x, y + s * 0.1]], rgba([34, 20, 22], f)); poly(g, [[x, y - s], [x + s * 0.6, y], [x, y + s * 0.1]], rgba([14, 8, 10], f)); poly(g, [[x - s * 0.6, y], [x, y + s * 0.1], [x, y + s]], rgba([64, 10, 14], f)); poly(g, [[x + s * 0.6, y], [x, y + s * 0.1], [x, y + s]], rgba([30, 5, 8], f)); g.strokeStyle = rgba([128, 40, 42], 0.4 * f); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.6, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.6, y); g.closePath(); g.stroke(); }
        // 七つの段の穴
        haze(g, 800, PIT + 40, 1000, 330, [120, 14, 16], 0.5);
        for (let i = 0; i < 7; i++) {
            const t = i / 6, rx = lerp(1010, 118, Math.pow(t, 0.72)), ry = rx * lerp(0.27, 0.3, t), cy = PIT + 40 + 262 * Math.pow(t, 0.9), dep = lerp(66, 26, t);
            const ring = (dy, rr) => { const p = []; const q = seeded(300 + i); const a0 = q() * 9; for (let k = 0; k <= 160; k++) { const a = k / 160 * TAU, n = 1 + 0.018 * Math.sin(a * 9 + a0) + 0.012 * Math.sin(a * 23 + a0 * 2); p.push([800 + Math.cos(a) * rr * n, cy + dy + Math.sin(a) * ry * (rr / rx) * n]); } return p; };
            poly(g, ring(0, rx), vg(g, cy - ry, cy + ry, rgba(mix([74, 16, 18], [20, 3, 4], t), 1), rgba(mix([40, 9, 11], [8, 1, 2], t), 1)), rgba([170, 46, 44], 0.42 - 0.2 * t), 1.6);
            poly(g, ring(dep, rx * 0.955), rgba(mix([18, 5, 6], [3, 0, 1], t), 1));
            // 段の縁から垂れる根とひび
            const q = seeded(500 + i * 9); for (let k = 0; k < 120; k++) { const a = Math.PI + q() * Math.PI, x = 800 + Math.cos(a) * rx * 0.98, y = cy + Math.sin(a) * ry * 0.98, l = dep * (0.4 + 1.3 * q()); line(g, x, y, x + (q() - 0.5) * 12, y + l, rgba([10, 4, 5], 0.9), 0.8 + 3 * q() * (1 - t)); }
        }
        haze(g, 800, PIT + 312, 130, 44, [0, 0, 0], 1); haze(g, 800, PIT + 312, 100, 30, [0, 0, 0], 1);
        g.fillStyle = vg(g, TH - 150, TH, "rgba(3,1,2,0)", "rgba(3,1,2,0.9)"); g.fillRect(0, TH - 150, PW, 150);
    });

    /* ---------- 中ほど：手前へ張り出す森（少し速く動く） ---------- */
    const MF = 1.22, MH = PH + DROP * MF;
    const wood = sheet(PW, MH, lite ? 0.45 : 0.75, (g) => {
        const r = seeded(31), C = (y) => rgba(mix([15, 10, 11], [7, 2, 3], clamp(y / MH, 0, 1)), 1), R = (y) => rgba(mix([112, 100, 97], [116, 26, 28], clamp(y / 1300, 0, 1)), 0.4);
        // 上から垂れる大樹
        for (const [x, w, l] of [[70, 78, 640], [300, 46, 400], [1330, 52, 430], [1550, 84, 700], [560, 22, 210], [1070, 24, 220]]) { strangled(g, r, x, -20, l, w, C(0), R(0)); for (let k = 0; k < 5; k++) hang(g, r, x + (r() - 0.5) * w, l - 26 - k * l * 0.1, Math.PI / 2 + (r() - 0.5) * 2.2, 74 + w * 0.7, w * 0.3, 5, C(0), R(0), 170); }
        for (let i = 0; i < 230; i++) { const x = r() * PW, n = Math.abs(x - 800) / 800, l = 60 + (120 + 420 * n) * r(), s = (r() - 0.5) * 34; g.strokeStyle = C(0); g.lineWidth = 0.8 + 3.4 * r() * r(); g.beginPath(); g.moveTo(x, -10); g.bezierCurveTo(x + s, l * 0.3, x - s, l * 0.7, x + s * 0.4, l); g.stroke(); }
        // 両脇の壁から、降りるにつれて枝が伸びてくる
        for (let y = 620; y < MH - 640; y += 150) for (const s of [-1, 1]) { const x = 800 + s * (760 + 90 * r()), yy = y + r() * 110; hang(g, r, x, yy, s < 0 ? 0.35 + (r() - 0.5) * 0.6 : Math.PI - 0.35 + (r() - 0.5) * 0.6, 120 + 90 * r(), 26 + 26 * r(), 6, C(yy), R(yy), 150); }
        for (const s of [-1, 1]) { const p = [[800 + s * 830, -40]]; for (let y = -40; y <= MH; y += 40) p.push([800 + s * (822 - band(y, 120, 760) * (52 + 88 * Math.abs(Math.sin(y * 0.0043 + s)) + 34 * r())), y]); p.push([800 + s * 830, MH]); poly(g, p, vg(g, 380, MH, "#120c0d", "#080304", "#030102"), "rgba(120,34,34,0.3)", 1.4); }
    });

    /* ---------- 目：世界地図の奈落と同じ絵 ---------- */
    let eye = null;
    if (window.ABYSS_EYE_SVG) { const im = new Image(); im.onload = () => { eye = sheet(400, 304, 1, (g) => g.drawImage(im, 0, 0, 400, 304)); dirty = true; }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(window.ABYSS_EYE_SVG); }
    // 中ほどの森の座標で置く。どれも幹や壁の陰
    const eyes = [[84, 330, 46, -0.12], [1536, 474, 58, 0.16], [1420, 1080, 34, 0.1], [150, 1300, 52, -0.2], [1494, 1690, 66, 0.12], [96, 1960, 40, -0.1], [236, 2380, 30, 0.2], [1512, 2440, 48, -0.14]].map((e, i) => ({ x: e[0], y: e[1], w: e[2], a: e[3], p: i * 0.37, s: 0.028 + 0.012 * (i % 3) }));

    /* ---------- 触手：森のあいだから垂れ、ゆっくりうねる ---------- */
    const arms = (() => { const r = seeded(88), a = []; const add = (x, y, l, w, d) => a.push({ x, y, l, w, d, p: r() * TAU, v: 0.16 + 0.2 * r(), c: r() < 0.5 ? -1 : 1, k: 0.6 + 0.7 * r() }); [[196, 520, 24], [430, 390, 15], [1196, 420, 17], [1456, 560, 27]].forEach(([x, l, w]) => add(x, -30, l, w, Math.PI / 2)); for (let y = 900; y < MH - 900; y += lite ? 420 : 270) for (const s of [-1, 1]) add(800 + s * 760, y + 160 * r(), 330 + 220 * r(), 18 + 13 * r(), s < 0 ? 0.55 : Math.PI - 0.55); return a; })();
    function arm(o, t, ox, oy, k) {
        const n = 26, L = [], M = []; let x = o.x, y = o.y, a = o.d;
        for (let i = 0; i <= n; i++) { const u = i / n, w = o.w * Math.pow(1 - u, 0.85) + 0.7; a += (Math.sin(t * o.v + o.p - u * 4.2) * 0.075 * o.k + o.c * 0.13 * u * u) + (Math.PI / 2 - a) * 0.012; L.push([ox + (x - Math.sin(a) * w) * k, oy + (y + Math.cos(a) * w) * k]); M.push([ox + (x + Math.sin(a) * w) * k, oy + (y - Math.cos(a) * w) * k, w, a]); x += Math.cos(a) * o.l / n; y += Math.sin(a) * o.l / n; }
        const f = clamp(o.y / 1500, 0, 1);
        poly(ctx, [...L, ...M.slice().reverse()], rgba(mix([17, 12, 13], [10, 3, 4], f), 1));
        ctx.strokeStyle = rgba(mix([122, 110, 106], [140, 32, 34], f), 0.5); ctx.lineWidth = 1.2 * k; ctx.beginPath(); M.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        ctx.fillStyle = rgba(mix([52, 42, 41], [52, 15, 17], f), 0.75); for (let i = 1; i < n - 2; i += 1) { const p = L[i], q = M[i], s = q[2] * 0.2 * k; if (s < 0.6) break; ctx.beginPath(); ctx.ellipse(lerp(p[0], q[0], 0.2), lerp(p[1], q[1], 0.2), s, s * 0.7, q[3], 0, TAU); ctx.fill(); }
    }

    const ash = (() => { const r = seeded(41); return Array.from({ length: lite ? 60 : 130 }, () => [r(), r(), r(), r(), r()]); })();


    /* =========================================================
       作品の景色
       ========================================================= */

    const SCENES = {

        /* 人外レストラン：作者の資料集サイトの、灯のともる客席 */
        restaurant: () => ST.stage("restaurant", () => { dirty = true; })
    };
    const plain = () => sheet(PW, PH, 0.6, (g) => { const r = seeded(9); g.fillStyle = vg(g, 0, PH, "#5a5251", "#2a1a1c", "#1a0507"); g.fillRect(0, 0, PW, PH); for (let i = 0; i < 16; i++) hang(g, r, r() * PW, -20, Math.PI / 2 + (r() - 0.5) * 0.4, 150, 26, 6, "#0a0607", "rgba(120,50,50,0.3)", 200); });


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
        const bx = ox - (Math.abs(tx - mx) < 0.01 ? tx : mx) * 6, by = paste(back, TH, DROP * e, bx, null);
        RyuPace.hold(ctx, "back", `${by},${bx},${sc}`, (g) => { g.fillStyle = "#060203"; g.fillRect(0, 0, W, H); paste(back, TH, DROP * e, bx, g); });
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
            const oy = paste(wood, MH, DROP * MF * e, ow + dx);
            arms.forEach((o) => { if (side && (o.x - 800) * side < 0) return; const y = oy + o.y * sc; if (y > H + 60 || y + o.l * sc < -160) return; arm(o, still() ? 0 : t, ow + dx, oy, sc); });
            if (eye) eyes.forEach((o) => { if (side && (o.x - 800) * side < 0) return; const y = oy + o.y * sc; if (y < -80 || y > H + 80) return; const c = fr(t * o.s + o.p), op = still() ? 0.55 : Math.min(band(c, 0.1, 0.16), 1 - band(c, 0.62, 0.68)) * (0.62 + 0.1 * Math.sin(t * 0.7 + o.p * 9)); if (op < 0.03) return; const w = o.w * sc, h = w * 0.76; ctx.save(); ctx.translate(ow + dx + (inner ? lerp(o.x, 800, 0.42) : o.x) * sc, y); ctx.rotate(o.a); ctx.beginPath(); ctx.moveTo(-w * 0.52, 0); ctx.quadraticCurveTo(0, -h * 0.82 * op, w * 0.52, 0); ctx.quadraticCurveTo(0, h * 0.72 * op, -w * 0.52, 0); ctx.clip(); ctx.globalAlpha = 0.86; ctx.drawImage(eye, -w / 2, -h / 2, w, h); ctx.restore(); });
            if (side) ctx.restore();
        };
        if (inner) { const dx = Math.max((PW * sc - W) / 2 * 0.42, W / 2 + 20); draw2(dx, -1); draw2(-dx, 1); } else draw2(0, 0);
        // 舞い落ちる灰
        for (let i = 0; i < ash.length * 0.6; i++) { const n = ash[i], y = fr(n[0] + t * 0.018 * (0.5 + n[1]) - e * 1.6 * (0.6 + n[4])) * H * 1.08 - 20, x = fr(n[2] + Math.sin(t * 0.17 + i) * 0.012) * W; ctx.fillStyle = `rgba(${n[3] < 0.5 ? "14,8,9" : "150,140,136"},${0.5 * (1 - 0.5 * e)})`; ctx.beginPath(); ctx.ellipse(x, y, (1 + 2.6 * n[4]) * sc * 1.1, (0.7 + 1.2 * n[4]) * sc * 1.1, t * 0.4 + i, 0, TAU); ctx.fill(); }
    }

    // 光を持たない黒い石。上から垂れた根がつかんでいる
    function gem(g, t) {
        const o = ST.open(g.i), off = scroll * (1 - o); g.x = g.bx; g.y = g.by - off + Math.sin(t * 0.5 + g.i * 2) * 4;
        if (!o && g.y < -g.h * 3) { ST.place(g.i, -999, -999); return; }
        const hv = hot === g.i && !o ? 1 : 0, k = 1 + 0.06 * hv, x = lerp(g.x, R.x, o), y = lerp(g.y, R.y, o), h = lerp(g.h * k, R.h * (R.tall ? 0.86 : 1), o), w = lerp(g.h * 0.62 * k, R.w * (R.tall ? 0.86 : 0.66), o);
        ST.place(g.i, g.x, g.y + g.h + 8);
        ctx.save(); ctx.translate(x, y); ctx.lineCap = "round";
        if (o < 0.6) { ctx.globalAlpha = 1 - o / 0.6; haze(ctx, 0, 0, h * 1.7, h * 1.8, [8, 3, 4], 0.75); haze(ctx, 0, h * 0.35, h * 1.25, h * 1.1, [120, 12, 14], 0.26 + 0.2 * hv); for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, s = Math.sin(t * 0.4 + i) * 5; ctx.strokeStyle = i % 2 ? "#0c0708" : "#161011"; ctx.lineWidth = 2 + 5 * (1 - Math.abs(a)); ctx.beginPath(); ctx.moveTo(a * h * 0.75 + s, -h * 6); ctx.bezierCurveTo(a * h * 0.6 - s, -h * 2.6, a * h * 0.12, -h * 1.7, a * w * 0.1, -h * 0.98); ctx.stroke(); } ctx.globalAlpha = 1; }
        const im = paint(g.i); if (im.look) im.look(mx, my, still() ? 0 : t, o);
        const sl = still() ? 0 : t, s = lerp(Math.max(2 * h / PH, 2 * w / PW) * 1.05, Math.max(R.w / PW, R.h / PH) * (1.12 + 0.03 * Math.sin(sl * 0.11)), o), iw = PW * s, ih = PH * s;
        const lx = o * Math.max(0, iw - R.w) / 2 * 0.85 * clamp(-mx + ST.sway * Math.sin(sl * 0.16), -1, 1), ly = o * Math.max(0, ih - R.h) / 2 * 0.85 * clamp(-my + 0.3 * Math.sin(sl * 0.17 + 1), -1, 1);
        const mid = h * 0.07 * (1 - o), fs = [[[0, -h], [-w, 0], [0, mid], 0.16, -1], [[0, -h], [w, 0], [0, mid], 0.38, 1], [[-w, 0], [0, mid], [0, h], 0.3, -1], [[w, 0], [0, mid], [0, h], 0.56, 1]];
        fs.forEach(([a, b, d, l, sd]) => { ctx.save(); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...d); ctx.closePath(); ctx.clip(); ctx.drawImage(im, -iw / 2 + lx + (R.x - x) * o + sd * w * 0.12 * (1 - o), -ih / 2 + ly + (R.y - y) * o, iw, ih); ctx.fillStyle = `rgba(8,3,4,${l * (1 - o) * (1 - 0.45 * hv)})`; ctx.fillRect(-w, -h, w * 2, h * 2); ctx.restore(); });
        if (o > 0.4) { ctx.save(); ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.lineTo(0, h); ctx.lineTo(-w, 0); ctx.closePath(); ctx.clip(); ST.life(ctx, keyOf(g.i), t, { x: -R.w / 2 - 30, y: -R.h / 2, w: R.w + 60, h: R.h, cx: lx, cy: ly }, band(o, 0.4, 1)); ctx.restore(); }
        ctx.strokeStyle = rgba([150, 66, 62], lerp(0.75, 0.1, o)); ctx.lineWidth = 1; fs.forEach(([a, b, d]) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...d); ctx.closePath(); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.lineTo(0, h); ctx.lineTo(-w, 0); ctx.closePath(); ctx.strokeStyle = "rgba(10,4,5,0.9)"; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = rgba(mix([176, 74, 68], [226, 150, 140], hv), 0.95); ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
    }

    function draw(t) {
        const any = Math.max(0, ...gems.map((g) => ST.open(g.i))), show = 1 - any;
        world(t);
        if (any > 0.02) { ctx.fillStyle = `rgba(4,1,2,${0.6 * any})`; ctx.fillRect(0, 0, W, H); }
        const h0 = show * (1 - band(scroll / H, 0.15, 0.6)); if (h0 > 0.02) haze(ctx, W / 2, H * 0.22, Math.min(W * 0.85, 600), H * 0.28, [10, 6, 7], 0.86 * h0);
        const l0 = show * band(scroll / H, 0.45, 0.85); if (l0 > 0.02) haze(ctx, W / 2, H * lerp(0.5, 0.32, band(fall, 0.85, 1)), Math.min(W * 0.95, 560), H * 0.42, [6, 2, 3], 0.78 * l0);
        const f = ctx.createLinearGradient(0, H * 0.75, 0, H); f.addColorStop(0, "rgba(4,1,2,0)"); f.addColorStop(1, `rgba(4,1,2,${0.8 * any})`); ctx.fillStyle = f; ctx.fillRect(0, H * 0.75, W, H * 0.25);
        gems.slice().sort((a, b) => ST.open(a.i) - ST.open(b.i)).forEach((g) => gem(g, t));
    }

    const gates = [...document.querySelectorAll("#stage-gates button")];
    const hit = (e) => { if (ST.sel >= 0 || e.target.closest("a, button, aside, input, dialog, .ryu-tuning")) return -1; const g = gems.find((v) => Math.abs(e.clientX - v.x) / Math.max(28, v.h * 0.68) + Math.abs(e.clientY - v.y) / Math.max(36, v.h * 1.08) < 1); return g ? g.i : -1; };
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
    window.addEventListener("resize", resize);
    resize(); setTimeout(() => { works.forEach((_, i) => paint(i)); dirty = true; }, 30); requestAnimationFrame(frame);

})();
