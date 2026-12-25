/* =========================================================
   龍の世界 / 龍の書 ― 章ごとの景色
   =========================================================
   書かれていることに合わせて、うしろの景色が変わっていく。
     表紙・一 眠る龍 ／ 二 大樹 ／ 三 光と闇の戦 ／ 四 四つの流れ ／ 五 二本の樹と三つの光
     六 遠ざかる大樹 ／ 七 灯から都市エノクへ ／ 八 エイリアス ／ 九 抜け殻と羽根 ／ 終 還る光
   姿の決まっていない者は、光でだけ見せる。
   調律の「景色」が前の形のときは、何もしない。
   ========================================================= */

(function () {

    "use strict";

    const $ = (s) => document.querySelector(s);
    const root = document.documentElement, box = $("#scenes");
    if (root.dataset.look === "plain") { box.remove(); return; }
    box.hidden = false;

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const ease = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
    const mix = (a, b, t) => a + (b - a) * t;
    const rand = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7 + 3.1) * 43758.5453; return v - Math.floor(v); };
    const TAU = Math.PI * 2, PI = Math.PI;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => root.dataset.motion === "off" || (!root.dataset.motion && reduce.matches);
    const IMG = document.body.dataset.images, EDEN = document.body.dataset.eden;

    let VW = 0, VH = 0, tall = false, T = 0, dt = 0;
    const paint = $("#paint"), P = paint.getContext("2d");
    const canvas = () => { const c = document.createElement("canvas"); c.x = c.getContext("2d"); return c; };
    const buffer = canvas(), layer = canvas(), maskC = canvas(), low = canvas();
    const half = EdenShade($("#shade"), $("#dusk")), mask = EdenShade(maskC);
    const livesC = $("#lives"), lives = EdenLives(livesC, { art: EDEN + "places/" });

    /* ---------- 絵（必要になってから読み込む） ---------- */

    const pics = {};
    const pic = (path) => { if (!pics[path]) { const im = pics[path] = new Image(); im.onload = () => { dirty = true; }; im.src = path; } const im = pics[path]; return im.complete && im.naturalWidth ? im : null; };
    const eden = (n) => IMG + "eden/" + n + ".webp", side = () => (tall ? "tall" : "wide");
    const FEATHER = ["1e88b8b0b156.webp", "587a3963929d.webp"].map((f) => EDEN + f);

    function cover(c, im, zoom, fx, fy, dy) {
        if (!im) return;
        const k = Math.max(VW / im.naturalWidth, VH / im.naturalHeight) * (zoom || 1), w = im.naturalWidth * k, h = im.naturalHeight * k;
        c.drawImage(im, (VW - w) * (fx === undefined ? 0.5 : fx), (VH - h) * (fy === undefined ? 0.5 : fy) + (dy || 0), w, h);
    }

    const dots = {};
    function glow(c, x, y, r, rgb, a) {
        if (a < 0.004 || r < 0.4) return;
        let g = dots[rgb];
        if (!g) {
            g = dots[rgb] = canvas(); g.width = g.height = 64;
            const q = g.x.createRadialGradient(32, 32, 0, 32, 32, 32);
            q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.16, `rgba(${rgb},.6)`); q.addColorStop(0.5, `rgba(${rgb},.12)`); q.addColorStop(1, `rgba(${rgb},0)`);
            g.x.fillStyle = q; g.x.fillRect(0, 0, 64, 64);
        }
        c.globalAlpha = Math.min(1, a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
    }

    /* ---------- 共通の景色 ---------- */

    // 闇の絵と光の絵を、うずの境で分ける。水面には逆の姿が映る（angle：ANG_L で左が光、ANG_R で右が光）
    const ANG_R = 1.62, ANG_L = 1.62 + PI;
    function duo(c, name, angle, zoom, hz) {
        const D = pic(eden(`${name}-${side()}-dark`)), L = pic(eden(`${name}-${side()}-light`));
        if (!D || !L) return;
        const k = Math.max(VW / D.naturalWidth, VH / D.naturalHeight), Y = VH / 2 + (hz - 0.5) * D.naturalHeight * k;
        const place = (q, im) => { const s = k * zoom, w = im.naturalWidth * s, h = im.naturalHeight * s, ox = VW / 2, oy = Y; q.drawImage(im, ox - w / 2, oy - hz * h, w, h); };
        mask.draw(angle, T);
        const f = layer.width / VW, q = layer.x;
        [[D, L, 0], [L, D, 1]].forEach(([under, over, water]) => {
            c.save(); c.beginPath(); c.rect(0, water ? Y : 0, VW, water ? VH - Y : Y); c.clip();
            place(c, under);
            q.setTransform(f, 0, 0, f, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, VW, VH);
            place(q, over);
            q.globalCompositeOperation = "destination-in";
            if (water) { q.translate(0, Y); q.scale(1, -Math.max(1 / 2.3, (VH - Y) / Y + 0.02)); q.translate(0, -Y); }
            q.drawImage(maskC, 0, 0, VW, VH);
            c.drawImage(layer, 0, 0, VW, VH);
            c.restore();
        });
        return Y;
    }

    function feathers(c, o, n, dark) {
        for (let i = 0; i < n; i++) {
            const im = pic(FEATHER[i & 1]);
            if (!im) continue;
            const z = 0.35 + 0.65 * Math.pow(rand(i, 3), 2), v = 0.7 + 0.6 * rand(i, 5), t = T * v * 0.9 + rand(i, 4) * TAU, h = VH * 1.2, y = ((rand(i, 2) * h + T * VH * 0.034 * v * (0.5 + z)) % h) - VH * 0.1, w = (tall ? 34 : 54) * z;
            c.save(); c.globalAlpha = o * (0.35 + 0.6 * z);
            c.translate(rand(i, 1) * VW + Math.sin(t) * VW * 0.022 * z, y - Math.abs(Math.cos(t)) * 9 * z);
            c.rotate(Math.cos(t) * 0.75 + (rand(i, 6) - 0.5) * 0.7); c.scale(1, 0.55 + 0.45 * Math.cos(t * 0.7 + i));
            c.drawImage(im, -w / 2, -w * 0.2, w, w * im.naturalHeight / im.naturalWidth);
            c.restore();
        }
    }

    function dragon(c, s, o, y) {
        cover(c, pic(eden("void")), 1.08);
        const im = pic(eden("dragon-veil"));
        if (!im) return;
        const h = (tall ? VW * 1.30 : VH) * s, w = h * 4 / 3;
        c.globalAlpha = o; c.drawImage(im, VW / 2 - w / 2, VH * (y || 0.47) - h * 0.45 + Math.sin(T * 0.35) * 3, w, h); c.globalAlpha = 1;
    }

    function gem(c, x, y, s, a, broken) {
        const w = s * 0.56, m = -s * 0.12;
        c.save(); c.translate(x, y); c.rotate(a);
        [[-w, 0, 0.42], [0, w * 0.36, 0.16], [w * 0.36, w, 0.62]].forEach(([l, r, t]) => {
            c.fillStyle = `rgba(24,24,28,${t})`; c.beginPath(); c.moveTo(0, -s); c.lineTo(l, m); c.lineTo(r, m); c.fill();
            if (!broken) { c.fillStyle = `rgba(24,24,28,${t + 0.14})`; c.beginPath(); c.moveTo(0, s); c.lineTo(l, m); c.lineTo(r, m); c.fill(); }
        });
        if (broken) { c.fillStyle = "rgba(24,24,28,.5)"; c.beginPath(); c.moveTo(-w, m); c.lineTo(-w * 0.5, m + s * 0.30); c.lineTo(-w * 0.12, m + s * 0.10); c.lineTo(w * 0.3, m + s * 0.42); c.lineTo(w * 0.6, m + s * 0.14); c.lineTo(w, m); c.fill(); }
        c.restore();
    }

    /* =========================================================
       章ごとの景色
       paint(c, p)  c に描く。p はその章の読み進み（0〜1）
       shade(p)     光と闇の境 { angle, rough }。無い章は明るさを裏返さない
       lives(p, a)  動くもの（mono のときは背景と反転）
       ========================================================= */

    const tree = lives.flock({ n: 26, seed: 41, spots: [[0, 0], [1, 1]], circles: [[0.5, 0.32, 0.22], [0.5, 0.46, 0.28], [0.5, 0.58, 0.18]], ratio: 0.6, roam: 1, hide: (x, y) => ease((Math.hypot((x - 0.5) / 0.25, (y - 0.42) / 0.33) - 0.9) / 0.15) });
    const screen = (x, y) => [x * VW, y * VH];

    // 三　砕けた世界のかけら
    const SHARDS = Array.from({ length: 54 }, (_, i) => ({ a: rand(i, 31) * TAU, r: 0.10 + 1.0 * rand(i, 32), s: 6 + 60 * Math.pow(rand(i, 33), 3), w: (rand(i, 34) - 0.5) * 0.5, b: rand(i, 35) < 0.75 }));
    function crack(c, x, y, a, len, w, seed, o) {
        c.beginPath(); c.moveTo(x, y);
        let px = x, py = y;
        for (let i = 1; i <= 9; i++) { const d = a + (rand(seed, i) - 0.5) * 1.3; px += Math.cos(d) * len / 9; py += Math.sin(d) * len / 9; c.lineTo(px, py); if (i === 4 && w > 1.2) { c.stroke(); crack(c, px, py, a + (rand(seed, 20) - 0.5) * 1.8, len * 0.5, w * 0.5, seed + 7, o); c.lineWidth = w; c.beginPath(); c.moveTo(px, py); } }
        c.lineWidth = w; c.stroke();
    }

    // 四　四つの流れ：命・知・創造・魂
    const RIVERS = [["188,232,206", -1.25], ["186,212,246", -0.42], ["246,222,170", 0.42], ["214,196,246", 1.25]];
    function river(c, X0, Y0, dir, rgb, grow) {
        const pt = (u, o) => { const w = 2 + 118 * Math.pow(u, 1.5) * (tall ? 0.45 : 1), x = X0 + dir * VW * (tall ? 0.34 : 0.25) * (0.35 * u + 0.95 * u * u) + (Math.sin(u * 8.5 + dir * 2.6 - T * 0.10) * 0.050 + Math.sin(u * 17 + dir * 5) * 0.012) * VW * Math.pow(u, 0.7) * (tall ? 1.6 : 1), y = Y0 + VH * 0.92 * Math.pow(u, 1.12); return [x + o * w + Math.sin(u * 16 - T * 1.1 + o * 5) * w * 0.10, y + Math.abs(o) * w * 0.10]; };
        c.globalCompositeOperation = "lighter";
        for (let k = 0; k < 22; k++) {
            const o = (k / 21 - 0.5) * 2 * (0.9 + 0.1 * Math.sin(k * 3));
            const g = c.createLinearGradient(0, Y0, 0, VH);
            g.addColorStop(0, `rgba(${rgb},.75)`); g.addColorStop(0.35, `rgba(${rgb},.34)`); g.addColorStop(0.85, `rgba(${rgb},.20)`); g.addColorStop(1, `rgba(${rgb},0)`);
            c.strokeStyle = g; c.lineWidth = 0.7 + 1.5 * rand(k, 51); c.globalAlpha = 0.45 + 0.55 * Math.pow(1 - Math.abs(o), 0.6);
            c.beginPath();
            for (let j = 0; j <= 40; j++) { const u = j / 40 * grow, q = pt(u, o); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
            c.stroke();
        }
        for (let i = 0; i < 26; i++) {
            const u = (rand(i, 52) + T * (0.030 + 0.03 * rand(i, 53))) % 1;
            if (u > grow) continue;
            const q = pt(u, (rand(i, 54) - 0.5) * 1.7);
            glow(c, q[0], q[1], 2.5 + 9 * u * rand(i, 55), rgb, 0.9 * ease(u / 0.1) * ease((1 - u) / 0.15));
        }
        c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }

    // 七　都市エノク：段をなす塔と、低い家並み。遠く、ぼけた影だけ
    const TOWN = Array.from({ length: 92 }, (_, i) => { const x = rand(i, 61), near = Math.exp(-Math.pow((x - 0.52) / 0.20, 2)); return { x, w: 0.012 + 0.026 * rand(i, 62), h: 0.018 + 0.05 * rand(i, 63) + 0.10 * near * rand(i, 64), t: 0.06 + 0.72 * Math.pow(rand(i, 65), 0.8) - 0.10 * near, lit: rand(i, 66), k: rand(i, 67) }; });
    function town(c, p) {
        const f = 0.22, hz = VH * 0.70, q = low.x;
        low.width = Math.round(VW * f); low.height = Math.round(VH * f);
        q.setTransform(f, 0, 0, f, 0, 0);
        const sky = q.createLinearGradient(0, 0, 0, hz);
        sky.addColorStop(0, "#08090d"); sky.addColorStop(0.6, `rgb(${18 + 14 * p | 0},${17 + 9 * p | 0},${22 + 2 * p | 0})`); sky.addColorStop(1, `rgb(${30 + 74 * p | 0},${24 + 42 * p | 0},${24 + 16 * p | 0})`);
        q.fillStyle = sky; q.fillRect(-20, -20, VW + 40, VH + 40);
        // いちばん大きな、段の塔
        const z = ease((p - 0.45) / 0.5), W = tall ? VW * 1.7 : VW, X = (x) => VW / 2 + (x - 0.5) * W;
        const step = (x, w, h, col) => { for (let i = 0; i < 6; i++) { const ww = w * (1 - i * 0.145); q.fillStyle = col; q.fillRect(x - ww / 2, hz - h * (i + 1) / 6, ww, h / 6 + 1); } };
        step(X(0.56), VH * 0.44, VH * 0.42 * z, "#1b1715");
        step(X(0.38), VH * 0.24, VH * 0.20 * ease((p - 0.55) / 0.35), "#181512");
        TOWN.forEach((b) => { const g = ease((p - b.t) / 0.12), h = b.h * VH * g; if (!g) return; q.fillStyle = b.k < 0.5 ? "#14110f" : "#1a1614"; q.fillRect(X(b.x) - b.w * W / 2, hz - h, b.w * W, h + 2); });
        const land = q.createLinearGradient(0, hz, 0, VH); land.addColorStop(0, "#120f0e"); land.addColorStop(1, "#050506");
        q.fillStyle = land; q.fillRect(-20, hz, VW + 40, VH - hz + 40);
        c.imageSmoothingQuality = "high"; c.drawImage(low, 0, 0, VW, VH);
        // 灯：一つの火から、窓へ、町じゅうへ
        c.globalCompositeOperation = "lighter";
        const fire = 1 + 0.10 * Math.sin(T * 7.1) + 0.07 * Math.sin(T * 11.3), first = 1 - 0.5 * ease((p - 0.4) / 0.4);
        glow(c, X(0.52), hz + VH * 0.03, VH * 0.16 * fire, "255,170,90", 0.75 * ease(p / 0.06 + 0.25) * first);
        glow(c, X(0.52), hz + VH * 0.03, VH * 0.022 * fire, "255,236,200", ease(p / 0.06 + 0.25));
        TOWN.forEach((b, i) => {
            const g = ease((p - b.t - 0.03) / 0.08);
            if (!g) return;
            const fl = 0.85 + 0.15 * Math.sin(T * (2 + 3 * b.k) + i);
            for (let k = 0; k < 1 + b.h * 36; k++) if (rand(i * 9 + k, 68) < 0.55) glow(c, X(b.x + (rand(i * 9 + k, 69) - 0.5) * b.w * 0.8), hz - VH * b.h * (0.12 + 0.76 * rand(i * 9 + k, 70)) * g, VH * (0.006 + 0.007 * rand(i, 71)), "255,196,120", 0.85 * g * fl);
        });
        for (let i = 0; i < 6; i++) glow(c, X(0.56) + (rand(i, 72) - 0.5) * VH * 0.05, hz - VH * 0.07 * (i + 1) * z, VH * 0.012, "255,214,150", z * 0.8);
        // 都市へ集まってくる人々の灯
        for (let i = 0; i < 34; i++) { const s = i & 1 ? 1 : -1, u = (rand(i, 73) + T * 0.010 * (0.6 + rand(i, 74))) % 1, x = 0.52 + s * mix(0.62, 0.05, u), y = hz + VH * (0.02 + 0.20 * (1 - u) * (0.3 + 0.7 * rand(i, 75))); glow(c, X(x), y + Math.sin(T * 3 + i) * 0.8, VH * (0.007 + 0.006 * (1 - u)), "255,190,110", 0.8 * ease(p / 0.25) * ease(u / 0.1) * ease((1 - u) / 0.1)); }
        c.globalCompositeOperation = "source-over";
    }

    const HUSKS = [[-0.66, -0.22, 0.34], [0.40, -0.30, 0.28], [-0.36, 0.30, 0.22], [0.36, 0.30, 0.26], [0.86, 0.10, 0.30], [-0.92, 0.18, 0.22], [0.74, -0.36, 0.20], [0.66, 0.40, 0.18], [0.02, 0.42, 0.13], [-0.24, -0.42, 0.16]];

    const SCENES = [
        {   // 表紙と、龍の言葉
            paint(c, p) { dragon(c, 0.78 + 0.10 * p, 0.92); feathers(c, 0.5, 14); },
            shade: () => ({ angle: ANG_L - PI + (tall ? -1.0 + 0.15 * Math.sin(T * 0.12) : 0.5 * Math.sin(T * 0.12)) }), mono: true,       // スマホでは、目次のある下側を光に
            lives(p, a) { lives.retinue(VW / 2, VH * 0.46, tall ? VW * 0.62 : VH * 0.60, tall ? 5 : 7, a * 0.8, 30); }
        },
        {   // 一　悠久の龍
            paint(c, p) { dragon(c, 1.0 + 0.32 * p, 0.95); feathers(c, 0.35 + 0.65 * ease((p - 0.55) / 0.2), p > 0.5 ? 46 : 20); },
            shade: (p) => ({ angle: ANG_L + TAU * ease((p - 0.15) / 0.5) + 0.12 * Math.sin(T * 0.2) }), mono: true,
            lives(p, a) { lives.retinue(VW / 2, VH * 0.46, tall ? VW * 0.66 : VH * 0.70, tall ? 5 : 8, a * 0.7, 24); }
        },
        {   // 二　楽園
            paint(c, p) { duo(c, "entry", ANG_R + 0.18 * Math.sin(T * 0.17), 1.0 + 0.12 * p, tall ? 0.70 : 0.745); }, mono: true,
            lives(p, a) {
                tree(screen, tall ? 4.5 : 6, a, "255,255,255");
                // 死せる者は、楽園へ還る
                const o = a * ease((p - 0.42) / 0.12);
                if (o > 0.01) { lives.touch(); for (let i = 0; i < 70; i++) { const u = (rand(i, 81) + T * (0.02 + 0.02 * rand(i, 82))) % 1, s = i & 1 ? 1 : -1, x = VW / 2 + s * VW * mix(0.62, 0.04, ease(u)) * (0.6 + 0.4 * rand(i, 83)), y = mix(VH * (0.80 + 0.16 * rand(i, 84)), VH * (0.30 + 0.25 * rand(i, 85)), u * u); lives.glow(x, y + Math.sin(T + i) * 4, 5 + 9 * rand(i, 86), "255,255,255", o * ease(u / 0.12) * ease((1 - u) / 0.2)); } }
            }
        },
        {   // 三　原初の戦
            paint(c, p) {
                cover(c, pic(eden("void")), 1.1);
                const war = ease((p - 0.18) / 0.14) * (1 - ease((p - 0.66) / 0.12)), k = 0.35 + 0.9 * ease((p - 0.1) / 0.6);
                SHARDS.forEach((s, i) => { const a = s.a + T * 0.02 * (1.4 - s.r), r = s.r * k * Math.max(VW, VH) * 0.62; c.globalAlpha = 0.25 + 0.75 * war; gem(c, VW / 2 + Math.cos(a) * r, VH / 2 + Math.sin(a) * r * 0.62, s.s * (tall ? 0.7 : 1), s.w * T + s.a, s.b && p > 0.2); });
                c.globalAlpha = 1;
                c.lineJoin = "round";
                for (let i = 0; i < 9; i++) {
                    const o = war * Math.pow(0.5 + 0.5 * Math.sin(T * 0.55 + i * 2.3), 2);
                    if (o < 0.02) continue;
                    c.strokeStyle = `rgba(14,14,18,${0.85 * o})`; c.lineWidth = 2.6;
                    crack(c, VW / 2, VH * 0.5, i / 9 * TAU + 0.4, Math.max(VW, VH) * (0.35 + 0.35 * rand(i, 36)), 2.4, i * 13 + 1, o);
                }
                // 深き眠りへ。残された四つの流れと、三枚の羽根
                const e = ease((p - 0.70) / 0.16);
                if (e > 0) {
                    c.fillStyle = `rgba(216,216,218,${0.85 * e})`; c.fillRect(0, 0, VW, VH);
                    [-1.5, -0.5, 0.5, 1.5].forEach((d, i) => { const g = c.createLinearGradient(0, VH * 0.2, 0, VH); g.addColorStop(0, "rgba(20,20,24,0)"); g.addColorStop(1, `rgba(20,20,24,${0.6 * e})`); c.strokeStyle = g; for (let k = -3; k < 4; k++) { c.lineWidth = 1; c.beginPath(); for (let j = 0; j <= 20; j++) { const u = j / 20; c.lineTo(VW * 0.60 + d * VW * 0.24 * u * u + k * (1 + 9 * u) + Math.sin(u * 9 - T * 0.8 + k + i) * 4 * u, VH * (0.2 + 0.85 * u)); } c.stroke(); } });
                    for (let i = 0; i < 3; i++) { const im = pic(FEATHER[i & 1]); if (!im) continue; const t = T * 0.8 + i * 2, w = tall ? 60 : 96, y = ((T * 0.025 + i * 0.31) % 1.1) - 0.05; c.save(); c.globalAlpha = e * ease(y / 0.15) * ease((1.02 - y) / 0.15); c.translate(VW * (0.50 + 0.13 * i) + Math.sin(t) * 26, VH * y); c.rotate(Math.cos(t) * 0.6 - 0.3); c.drawImage(im, -w / 2, -w * 0.2, w, w * im.naturalHeight / im.naturalWidth); c.restore(); }
                }
            },
            shade(p) { const war = ease((p - 0.18) / 0.14) * (1 - ease((p - 0.66) / 0.12)); return { angle: ANG_L + 0.10 * Math.sin(T * 0.3) + war * 0.75 * Math.sin(T * 0.45), rough: 1 + 3.4 * war }; }, mono: true
        },
        {   // 四　四つの流れ
            paint(c, p) {
                c.fillStyle = "#07080b"; c.fillRect(0, 0, VW, VH);
                const X0 = VW * (tall ? 0.5 : 0.36), Y0 = VH * (tall ? 0.17 : 0.20);
                for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(230,232,240,${0.12 + 0.4 * rand(i, 41) * (0.7 + 0.3 * Math.sin(T + i))})`; c.fillRect(rand(i, 42) * VW, rand(i, 43) * VH, 1.2, 1.2); }
                const t = pic(eden("entry-" + side() + "-dark"));
                if (t) { const h = VH * 0.30, w = h * t.naturalWidth / t.naturalHeight; // 流れの源の大樹。絵の四角い縁は溶かす
                    const q = layer.x, f = layer.width / VW, ty = Y0 - h * 0.30;
                    q.setTransform(f, 0, 0, f, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, VW, VH); q.drawImage(t, X0 - w / 2, Y0 - h * (tall ? 0.70 : 0.745), w, h);
                    q.globalCompositeOperation = "destination-in"; const g = q.createRadialGradient(X0, ty, Math.min(w, h) * 0.30, X0, ty, Math.min(w, h) * 0.50); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = g; q.fillRect(0, 0, VW, VH);
                    c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.85; c.drawImage(layer, 0, 0, VW, VH); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
                RIVERS.forEach(([rgb, d], i) => river(c, X0, Y0, d, rgb, clamp((p - 0.05 - i * 0.045) / 0.22 + 0.25, 0.06, 1)));
                // 流れから生まれる、無数の世界
                const w = ease((p - 0.48) / 0.18);
                c.globalCompositeOperation = "lighter";
                for (let i = 0; i < 34; i++) {
                    const big = i < 2, x = big ? X0 + (i ? 0.17 : -0.17) * VW : X0 + (rand(i, 44) - 0.5) * VW * 0.95, y = big ? VH * 0.46 : VH * (0.30 + 0.55 * rand(i, 45)), s = (big ? 46 : 5 + 13 * rand(i, 46)) * (tall ? 0.7 : 1), o = w * ease((w * 1.6 - rand(i, 47) * 0.6)) * (big ? 0.9 : 0.6), q = y + Math.sin(T * 0.4 + i) * 4, rgb = RIVERS[i % 4][0];
                    if (o < 0.01) continue;
                    glow(c, x, q, s * 2.2, rgb, o * 0.35);
                    c.strokeStyle = `rgba(${rgb},${o})`; c.lineWidth = big ? 1.1 : 0.8; const m = q - s * 0.12, k = s * 0.56;
                    c.beginPath(); c.moveTo(x, q - s); c.lineTo(x + k, m); c.lineTo(x, q + s); c.lineTo(x - k, m); c.closePath(); c.moveTo(x - k, m); c.lineTo(x + k, m); if (big) { c.moveTo(x, q - s); c.lineTo(x + k * 0.36, m); c.lineTo(x, q + s); } c.stroke();
                }
                c.globalCompositeOperation = "source-over";
                // 流れの落ちた深淵
                const d = ease((p - 0.72) / 0.2), g = c.createLinearGradient(0, VH * 0.55, 0, VH);
                g.addColorStop(0, "rgba(3,3,5,0)"); g.addColorStop(1, `rgba(3,3,5,${0.35 + 0.65 * d})`); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
            }
        },
        {   // 五　始まりの子ら
            paint(c, p) {
                duo(c, "two", ANG_L + 0.14 * Math.sin(T * 0.19), 1.0 + 0.05 * p, tall ? 0.57 : 0.735);
                // 四羽の神鳥は、四つの色の光で
                const o = ease((p - 0.80) / 0.06);
                if (o > 0) [["120,200,255", "255,150,90"], null, ["90,150,255"], ["230,50,70"]].forEach((q, i) => {
                    for (let k = 0; k < 26; k++) { const t = T * 0.16 + i * 1.57 - k * 0.018, x = VW * (0.60 + 0.34 * Math.cos(t)), y = VH * (0.30 + 0.14 * Math.sin(t * 2 + i) + 0.03 * i), h = (t * 200 + k * 12) % 360, rgb = q ? q[k % q.length] : ["255,120,120", "255,220,120", "140,240,160", "130,190,255", "210,150,255"][k / 5.3 | 0]; glow(c, x, y, (k ? 15 : 24) * (1 - k / 30), rgb, o * (k ? 0.55 : 1) * (1 - k / 26)); if (!k) glow(c, x, y, 9, "255,255,255", o); }
                });
            }, mono: true,
            lives(p, a) {
                // 三枚の羽根から生まれた三つの光。知恵の樹へ、生命の樹へ、そして真ん中に残る者
                lives.touch();
                const s = ease((p - 0.04) / 0.14), g = ease((p - 0.26) / 0.12), y = VH * (tall ? 0.555 : 0.715);
                [[-0.235, 0], [0.235, 1], [0, 2]].forEach(([d, i]) => { const x = VW * (0.5 + mix((i === 2 ? 0 : d * 0.4), d * (tall ? 1.3 : 0.86), g)), Y = mix(-VH * 0.1, y, s) + Math.sin(T * 0.9 + i * 2) * 3; lives.glow(x + Math.sin(T * 0.7 + i) * 18 * (1 - s), Y, 40 + 5 * Math.sin(T * 1.3 + i * 2), "255,255,255", a); lives.glow(x, Y, 11, "255,255,255", a); });
                // 天使たちが生まれる
                const b = ease((p - 0.62) / 0.12);
                for (let i = 0; i < 34; i++) { const u = (rand(i, 91) + T * 0.035) % 1, an = -PI / 2 + (rand(i, 92) - 0.5) * 2.5, r = u * VH * 0.72; lives.bird(VW / 2 + Math.cos(an) * r, y - 20 + Math.sin(an) * r * 0.9, (tall ? 5 : 8) * (0.7 + 0.6 * rand(i, 93)), an, 0, T * 12 + i, 0.6, "255,255,255", a * b * ease(u / 0.12) * ease((1 - u) / 0.25)); }
            }
        },
        {   // 六　失われし楽園
            paint(c, p) {
                c.fillStyle = "#050506"; c.fillRect(0, 0, VW, VH);
                const im = pic(eden("entry-" + side() + "-dark")), k = ease(p), z = mix(1.12, 0.40, k), hz = tall ? 0.70 : 0.745, X = VW * mix(0.5, tall ? 0.5 : 0.36, k), Y = VH * mix(hz, 0.60, k);
                if (im) {
                    const s = Math.max(VW / im.naturalWidth, VH / im.naturalHeight) * z, w = im.naturalWidth * s, h = im.naturalHeight * s;
                    const q = layer.x, f = layer.width / VW;
                    q.setTransform(f, 0, 0, f, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, VW, VH); q.drawImage(im, X - w / 2, Y - hz * h, w, h);
                    // 絵の縁を、闇へ溶かす
                    q.globalCompositeOperation = "destination-in"; q.save(); q.translate(X, Y - h * 0.28); q.scale(w * 0.5, h * 0.53); const g = q.createRadialGradient(0, 0, 0.5, 0, 0, 1); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = g; q.fillRect(-2, -2, 4, 4); q.restore();
                    c.globalAlpha = 1 - 0.45 * ease((p - 0.35) / 0.3) + 0.45 * ease((p - 0.78) / 0.12); c.drawImage(layer, 0, 0, VW, VH); c.globalAlpha = 1;
                }
                // 流れた血
                const r = ease((p - 0.50) / 0.08) * (1 - ease((p - 0.70) / 0.12));
                if (r > 0) { c.globalCompositeOperation = "multiply"; c.fillStyle = `rgba(150,16,24,${0.80 * r})`; c.fillRect(0, 0, VW, VH); c.globalCompositeOperation = "source-over"; const g = c.createRadialGradient(X, Y, 0, X, Y, VH * 0.6); g.addColorStop(0, `rgba(120,10,18,${0.34 * r})`); g.addColorStop(1, "rgba(120,10,18,0)"); c.fillStyle = g; c.fillRect(0, 0, VW, VH); }
                // 楽園を離れていく灯。終わりには、魂がまた還る
                const out = ease((p - 0.66) / 0.08) * (1 - ease((p - 0.82) / 0.04)), back = ease((p - 0.84) / 0.05);
                c.globalCompositeOperation = "lighter";
                for (let i = 0; i < 110; i++) { let u = (rand(i, 21) + T * (0.022 + 0.018 * rand(i, 22))) % 1; const o = Math.max(out, back); if (o < 0.01) break; if (back > out) u = 1 - u; const d = (i & 1 ? 1 : -1) * (0.15 + 0.85 * rand(i, 23)), w = u * u; glow(c, X + d * VW * 0.62 * w, Y + VH * 0.02 + VH * 0.42 * w * (0.4 + 0.6 * rand(i, 24)) - (back > out ? VH * 0.3 * (1 - u) * rand(i, 25) : 0), 6 + 15 * w, "255,240,214", 0.85 * o * ease(u / 0.1) * ease((1 - u) / 0.15)); }
                c.globalCompositeOperation = "source-over";
            }
        },
        { paint(c, p) { town(c, p); } },                                                // 七　人の時代
        {   // 八　エイリアス
            paint(c, p) {
                c.fillStyle = "#040407"; c.fillRect(0, 0, VW, VH);
                [["L2", 0, 0.42], ["L1", 0.42, 0.68], ["L4", 0.68, 2]].forEach(([n, a, b], i) => { const im = pic(IMG + "alias/" + n + ".webp"), o = (i ? ease((p - a + 0.06) / 0.12) : 1); if (o > 0 && p < b + 0.08) { c.globalAlpha = o; cover(c, im, 1.06 + 0.16 * clamp((p - a) / 0.4, 0, 1), i === 1 ? 0.35 : 0.5); c.globalAlpha = 1; } });
                // 沈んでくる、忘れられた願いと記憶
                c.globalCompositeOperation = "lighter";
                for (let i = 0; i < 60; i++) { const v = 0.5 + rand(i, 26), y = (rand(i, 27) + T * 0.014 * v) % 1; glow(c, (rand(i, 28) + 0.01 * Math.sin(T * 0.4 + i)) * VW, y * VH, 2 + 5 * rand(i, 29), "206,214,236", 0.5 * Math.sin(PI * y)); }
                c.globalCompositeOperation = "source-over";
            }
        },
        {   // 九　龍の理
            paint(c, p) {
                dragon(c, 0.92 - 0.10 * p, 0.92);
                const im = pic(eden("husk")), u = tall ? VH * 0.62 : Math.min(VW * 0.62, VH), o = ease(p / 0.10) * (1 - 0.7 * ease((p - 0.62) / 0.15));
                if (im) HUSKS.forEach(([x, y, s], i) => { const t = still() ? 0.3 : (T / (15 + i % 4 * 2.5) + i * 0.37) % 1, fall = ease((t - 0.62) / 0.22), w = s * u * 1.75; c.save(); c.globalAlpha = 0.95 * o * ease(t / 0.16) * (1 - fall); c.translate(VW / 2 + x * u * (tall ? 0.62 : 0.8), VH * 0.47 + y * u + fall * w * 0.16); c.rotate(fall * 0.7 * (i & 1 ? 1 : -1)); c.drawImage(im, -w / 2, -w * 0.36, w, w * 0.72); c.restore(); });
                feathers(c, 0.25 + 0.75 * ease((p - 0.50) / 0.12), p > 0.45 ? 46 : 16);
            },
            shade: () => ({ angle: ANG_L + PI + 0.12 * Math.sin(T * 0.2) }), mono: true
        },
        {   // 終　帰郷
            paint(c, p) {
                c.fillStyle = "#050506"; c.fillRect(0, 0, VW, VH);
                cover(c, pic(eden("door-" + side() + "-open")), 1.0 + 1.1 * p * p);
                const X = VW / 2, Y = VH * 0.52, k = ease((p - 0.02) / 0.8), R = Math.max(VW, VH);
                c.globalCompositeOperation = "lighter";
                for (let i = 0; i < 90; i++) { const u = (rand(i, 11) + T * (0.03 + 0.03 * rand(i, 12))) % 1, a = rand(i, 13) * TAU + u, r = R * 0.62 * (1 - u) * (0.7 + 0.4 * rand(i, 14)); glow(c, X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.75, 4 + 9 * rand(i, 15), "255,244,220", 0.8 * ease(u / 0.1) * ease((1 - u) / 0.15)); }
                c.globalCompositeOperation = "source-over";
                const g = c.createRadialGradient(X, Y, 0, X, Y, R * (0.18 + 1.0 * k)); g.addColorStop(0, `rgba(248,247,243,${0.35 + 0.65 * k})`); g.addColorStop(0.45, `rgba(248,247,243,${0.15 + 0.80 * k})`); g.addColorStop(1, `rgba(248,247,243,${ease((k - 0.55) / 0.45)})`);
                c.fillStyle = g; c.fillRect(0, 0, VW, VH);
            }
        }
    ];


    /* ---------- 章の位置と、いまの章の印 ---------- */

    const heads = [...document.querySelectorAll(".book-chapter")];
    const parts = [{ el: $(".place-hero"), light: false }].concat(heads.map((el) => ({ el, light: el.classList.contains("is-light"), body: el.querySelector(".chapter-body"), head: el.querySelector(".chapter-head") })));
    const nav = document.createElement("nav");
    nav.id = "chapters"; nav.setAttribute("aria-label", "章");
    parts.slice(1).forEach((q) => {
        const b = document.createElement("button"); b.type = "button";
        b.innerHTML = "<span></span>"; b.firstChild.textContent = q.el.querySelector("h2").textContent;
        b.setAttribute("aria-label", b.textContent);
        b.addEventListener("click", () => scrollTo({ top: q.top, behavior: "auto" }));
        nav.append(b); q.btn = b;
    });
    document.body.append(nav);
    // 目次も、章の景色が見えるところへ
    document.querySelectorAll(".book-toc a").forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); e.stopImmediatePropagation(); scrollTo({ top: parts[i + 1].top + VH * 0.02, behavior: "auto" }); }, true));

    const VEILS = Object.fromEntries([...document.querySelectorAll("#veil i")].map((e) => [e.className.replace(" ", "-"), e]));

    function measure() {
        parts.forEach((q, i) => {
            const r = q.el.getBoundingClientRect(); q.top = r.top + scrollY; q.h = r.height;
            if (q.body) { q.a = q.head.getBoundingClientRect().top + scrollY; q.b = q.body.getBoundingClientRect().bottom + scrollY; }
        });
        parts[0].h = parts[1].top - parts[0].top;
    }

    function resize() {
        VW = innerWidth; VH = innerHeight; tall = VW / VH <= 0.9;
        const d = RyuPace.fit(Math.min(1.5, 1600 / VW));
        [paint, buffer].forEach((c) => { c.width = Math.round(VW * d); c.height = Math.round(VH * d); });
        const f = Math.min(1, 1100 / VW);
        layer.width = Math.round(VW * f); layer.height = Math.round(VH * f);
        half.build(VW, VH, VW / 2, VH * 0.48, tall);
        mask.build(VW, VH, VW / 2, VH * 0.42, tall);
        measure(); dirty = true; wake();
    }

    const showEl = (e, o) => { o = +o.toFixed(3); if (e._o !== o) { e._o = o; e.style.opacity = o; e.style.visibility = o ? "visible" : "hidden"; } };

    let sy = scrollY, last = 0, dirty = true, raf = 0;
    function draw() {
        // 章のあいだで、景色を入れ替える
        const at = sy + VH * 0.62;
        let i = 0;
        while (i < parts.length - 1 && at >= parts[i + 1].top) i++;
        const next = parts[i + 1], x = next ? ease((at - (next.top - VH * 0.42)) / (VH * 0.42)) : 0;
        const prog = (q) => clamp((sy + VH * 0.62 - q.top) / Math.max(1, q.h - VH * 0.42), 0, 1);
        const A = SCENES[i], B = next && x > 0 ? SCENES[i + 1] : null, pa = prog(parts[i]), pb = next ? prog(next) : 0;
        const d = paint.width / VW;

        P.setTransform(d, 0, 0, d, 0, 0); P.globalAlpha = 1; P.globalCompositeOperation = "source-over";
        // 境のある景色と無い景色が重なると明るさが裏返るので、いちど闇へ沈めてから入れ替える
        const main = B && x >= 0.5 ? B : A, p = main === B ? pb : pa, dim = B ? Math.abs(x * 2 - 1) : 1;
        P.fillStyle = "#050506"; P.fillRect(0, 0, VW, VH);
        const s = main.shade && main.shade(p);
        main.paint(P, p);
        P.globalAlpha = 1; P.globalCompositeOperation = "source-over";
        if (s) half.draw(s.angle, T, 1, s.rough);
        $("#shade").style.visibility = $("#dusk").style.visibility = s ? "visible" : "hidden";

        const mono = !!main.mono;
        if (livesC._m !== mono) { livesC._m = mono; livesC.className = mono ? "is-mono" : ""; }
        lives.begin(VW, VH, RyuPace.fit(2), T, dt);
        if (main.lives) main.lives(p, 1);
        lives.end();
        showEl(curtain, 1 - ease(dim));

        // 文章のうしろの沈み
        const phone = VW <= 860, veil = {};
        parts.forEach((q, n) => {
            if (!q.body) return;
            const o = ease((sy + VH * 0.92 - q.a) / (VH * 0.35)) * (1 - ease((sy + VH * 0.30 - q.b) / (VH * 0.35)));
            const k = (phone ? "f" : n & 1 ? "l" : "r") + (q.light ? "-w" : "");
            veil[k] = Math.max(veil[k] || 0, o);
            const now = n === (main === B ? i + 1 : i);
            if (q._now !== now) { q._now = now; q.btn.classList.toggle("is-now", now); }
        });
        veil.f = Math.max(veil.f || 0, 0.72 * ease((sy - VH * 0.55) / (VH * 0.35)) * (1 - ease((sy - parts[1].top + VH * 0.62) / (VH * 0.3))));      // 龍の言葉
        if (!phone) veil["l-w"] = Math.max(veil["l-w"] || 0, 0.55 * (1 - ease(sy / (VH * 0.6))));          // 表紙の目次
        Object.entries(VEILS).forEach(([k, e]) => showEl(e, veil[k] || 0));
        nav.classList.toggle("is-on", sy > VH * 0.9);
    }

    const curtain = document.createElement("div");
    curtain.style.cssText = "position:absolute;inset:0;background:#050506;opacity:0";
    box.insertBefore(curtain, $("#veil"));

    function frame(now) {
        raf = 0;
        if (document.hidden) return;
        if (now - last < 30 && !dirty) { raf = requestAnimationFrame(frame); return; }
        const d = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        const calm = still(), want = scrollY, old = sy;
        dt = calm ? 0 : d; T += dt;
        sy = calm || Math.abs(want - sy) > VH * 2 ? want : sy + (want - sy) * (1 - Math.exp(-d * 9));
        if (Math.abs(want - sy) < 0.3) sy = want;
        if (!calm || dirty || old !== sy) { const was = dirty; dirty = false; draw(was); }
        raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf) { last = 0; dirty = true; raf = requestAnimationFrame(frame); } }

    addEventListener("resize", resize);
    addEventListener("scroll", () => { dirty = true; }, { passive: true });
    addEventListener("load", resize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    document.addEventListener("visibilitychange", wake);
    addEventListener("ryu-tuning", wake);
    // 次の章の絵を先に読む
    setTimeout(() => { ["entry", "two"].forEach((n) => ["dark", "light"].forEach((s) => pic(eden(`${n}-${side()}-${s}`)))); }, 2500);
    resize();

})();
