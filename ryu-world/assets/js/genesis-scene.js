/* =========================================================
   龍の世界 ― はじまり（創世）の景色
   ---------------------------------------------------------
   スクロールそのものを創世の時間にする。下へ送れば世界が生まれ、上へ戻せば生まれる前へ帰る。
   言葉（index.html の .beat）が何番目まで来たかを p（小数）とし、景色はすべて p から決める。

     0      闇。眠る龍の言葉
     1– 8   悠久の龍 … 通り過ぎる光に、大きすぎる龍の一部だけが浮かぶ
     9–14   楽園     … 遠い一点の光へ近づき、包まれ、時の止まった大樹の前に立つ
     15–24  原初の戦 … 霧の世界が光と闇に分かれてぶつかり、鏡のように砕ける（ここまで色は無い）
     25–33  四つの流れ … 三枚の羽根が落ち、はじめて色が生まれる
     34–35  無数の世界 … 川のほとりに結晶が生まれ、世界が光に満ちる。真ん中の水晶が入口

   龍と大樹は作者の絵と楽園の絵、羽根は tools/genesis/art.py。
   ========================================================= */

(function () {

    "use strict";

    const cv = document.getElementById("genesis");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const root = document.documentElement, body = document.body;
    const lite = root.classList.contains("is-lite");
    const still = () => root.dataset.motion === "off";
    const TAU = Math.PI * 2;

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const ease = (t) => t * t * (3 - 2 * t);
    const up = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));                 // a から b にかけて 0→1
    const bump = (v, a, b, c, d) => up(v, a, b) * (1 - up(v, c, d));              // a–b で現れ、c–d で去る
    const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

    // ひな型の絵
    const IMG = {};
    const art = (n, src) => { const im = new Image(); im.decoding = "async"; im.onload = () => { im.ok = true; dirty = true; }; im.src = "assets/images/" + src; IMG[n] = im; return im; };
    let dirty = true;
    art("dragon", "eden/dragon-veil.webp"); art("haze", "eden/haze.webp");
    const later = () => { if (IMG.tree) return; art("tree", "genesis/tree.webp"); art("husk", "eden/husk.webp"); art("feather", "genesis/feather.webp"); };


    /* ---------- 言葉 ---------- */

    const beats = [...document.querySelectorAll(".beat")];
    beats.forEach((b) => {
        const say = document.createElement("div"); say.className = "say";
        while (b.firstChild) say.appendChild(b.firstChild);
        b.appendChild(say); b.say = say;
        if (b.dataset.h) b.style.setProperty("--h", b.dataset.h);
    });
    root.classList.add("is-ready");
    const LAST = beats.length - 1;

    let tops = [], W = 0, H = 0, DPR = 1, target = 0, p = 0, first = true;

    function measure() {
        W = innerWidth; H = cv.clientHeight || innerHeight;
        DPR = window.RyuPace ? RyuPace.fit(lite ? 1.5 : 1.25) : 1;
        cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
        const y = scrollY;
        tops = beats.map((b) => b.getBoundingClientRect().top + y);
        tops[LAST] = Math.min(tops[LAST], root.scrollHeight - innerHeight - 40);
        tops.push(tops[LAST] + beats[LAST].offsetHeight);
        fieldSize(); dirty = true;
    }

    function where() {
        const max = root.scrollHeight - innerHeight, y = scrollY;
        // 最後の言葉は、いちばん下でちょうど読み終わる位置に
        let i = 0; while (i < LAST && y >= tops[i + 1]) i++;
        if (i >= LAST || max <= tops[LAST]) { const q = max > tops[LAST] ? clamp((y - tops[LAST]) / (max - tops[LAST]), 0, 1) : (y >= max - 2 ? 1 : 0); if (i >= LAST) return LAST + q * 0.5; }
        return i + clamp((y - tops[i]) / (tops[i + 1] - tops[i]), 0, 1);
    }

    function say() {
        beats.forEach((b, i) => {
            const u = p - i;
            const a = i === 0 ? 1 - up(u, 0.62, 0.92) : i === LAST ? up(u, -0.06, 0.12) : bump(u, 0.02, 0.24, 0.74, 0.95);
            const v = a.toFixed(3); if (b.last === v) return; b.last = v;
            b.say.style.opacity = v; b.say.style.visibility = a > 0.004 ? "visible" : "hidden";
            b.say.style.transform = i === LAST || i === 0 ? "" : `translateY(${((0.45 - u) * 14).toFixed(1)}px)`;
            const link = b.say.querySelector("a"); if (link) link.style.pointerEvents = a > 0.6 ? "auto" : "none";
        });
        body.classList.toggle("is-past", p > 0.35);
        body.classList.toggle("is-bright", p > 34.93);
    }


    /* ---------- 塵：はじめから漂っているもの ---------- */

    const R0 = seeded(11);
    const DUST = Array.from({ length: lite ? 90 : 190 }, () => ({ x: R0(), y: R0(), z: 0.25 + R0() * R0() * 1.2, s: R0() * TAU, v: 0.3 + R0(), k: R0() }));

    function drawDust(t) {
        const many = 0.14 + 0.86 * up(p, 7.6, 8.8), stop = bump(p, 12, 12.4, 14.4, 15);         // 「そこに時は流れず」で止まる
        const a0 = up(p, 0.3, 1.4) * (1 - up(p, 34.4, 35)) * 0.75;
        if (a0 < 0.01) return;
        ctx.fillStyle = "#f6f5f0";
        const tt = held(t, stop), rush = p * 0.14, battle = bump(p, 18, 20, 23.8, 24.6);
        DUST.forEach((d) => {
            if (d.k > many) return;
            const x = ((d.x + Math.sin(tt * 0.05 * d.v + d.s) * 0.03 + battle * Math.sin(tt * 0.9 * d.v + d.s) * 0.02) % 1 + 1) % 1, y = ((d.y - tt * 0.004 * d.v - rush * d.z * 0.5) % 1 + 1) % 1;
            const r = d.z * 1.25, tw = 0.45 + 0.55 * Math.sin(tt * 0.6 * d.v + d.s);
            ctx.globalAlpha = a0 * clamp(0.16 + 0.5 * tw, 0, 1) * Math.min(1, d.z) * Math.min(1, Math.min(x, 1 - x, y, 1 - y) * 14);
            ctx.beginPath(); ctx.arc(x * W, y * H, r, 0, TAU); ctx.fill();
        });
        ctx.globalAlpha = 1;
    }
    // 時が止まるあいだ、時計の進みを止めておく
    let clock = 0, lastT = 0;
    function held(t, stop) { return clock; }
    function tick(t) { const d = Math.min(0.1, t - lastT); lastT = t; clock += d * (1 - bump(p, 12, 12.4, 14.4, 15)); }

    function haze(a, x, y, w, h, comp) {
        const im = IMG.haze; if (!im.ok || a < 0.004) return;
        ctx.save(); ctx.globalAlpha = Math.min(1, a); if (comp) ctx.globalCompositeOperation = comp; ctx.drawImage(im, x - w / 2, y - h / 2, w, h); ctx.restore();
    }


    /* ---------- 一　悠久の龍 ---------- */

    const veil = document.createElement("canvas"), vx = veil.getContext("2d");

    function drawDragon(t) {
        const a = up(p, 1.6, 2.5) * (1 - up(p, 8.3, 9.2)); if (a < 0.004 || !IMG.dragon.ok) return;
        const T = still() ? 0 : t, big = Math.max(W, H * 1.1);
        // 近すぎて全体の見えないところから、ゆっくり離れていく
        const far = up(p, 2, 8.2), w = big * mix(3.1, W < H ? 1.5 : 1.02, Math.pow(far, 0.8)), h = w * 0.75;
        const cx = W / 2 + mix(big * 0.42, 0, far) + Math.sin(T * 0.07) * 14, cy = H * 0.5 + mix(-big * 0.3, h * 0.0, far) + Math.sin(T * 0.11) * 9;
        const s = 0.5, vw = Math.ceil(W * s), vh = Math.ceil(H * s);
        if (veil.width !== vw || veil.height !== vh) { veil.width = vw; veil.height = vh; }
        // 光の当たったところだけが見える
        vx.setTransform(s, 0, 0, s, 0, 0); vx.globalCompositeOperation = "source-over"; vx.clearRect(0, 0, W, H);
        const M = Math.max(W, H), lamp = (x, y, r, k) => { if (k < 0.004) return; const g = vx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.45, `rgba(0,0,0,${k * 0.5})`); g.addColorStop(1, "rgba(0,0,0,0)"); vx.fillStyle = g; vx.fillRect(0, 0, W, H); };
        const lit = bump(p, 2.9, 3.4, 3.9, 4.25) + 0.9 * bump(p, 5, 5.5, 5.95, 6.25) * (0.62 + 0.38 * Math.sin(p * 9)), god = bump(p, 6.9, 7.5, 8.2, 8.9), first = bump(p, 1.7, 2.4, 2.8, 3.3);
        lamp(W * (0.5 + 0.34 * Math.sin(T * 0.13)), H * (0.45 + 0.2 * Math.cos(T * 0.17)), M * 0.4, 0.2 * first);
        lamp(W * (mix(-0.05, 0.42, up(p, 2.9, 4))), H * 0.4, M * 0.62, 0.5 * lit);
        lamp(W * 0.5, H * 0.46, M * 0.75, 0.46 * god);
        lamp(W * (0.74 + 0.1 * Math.sin(T * 0.1)), H * 0.55, M * 0.4, 0.13 * up(p, 3, 4) * (1 - god));
        vx.globalCompositeOperation = "source-in"; vx.drawImage(IMG.dragon, cx - w / 2, cy - h / 2, w, h);
        ctx.globalAlpha = a; ctx.drawImage(veil, 0, 0, W, H); ctx.globalAlpha = 1;
        // 「龍は闇なり」：ほの明るい霧の前に、闇の姿で立つ
        const dark = bump(p, 3.95, 4.4, 4.85, 5.2) + bump(p, 5.95, 6.4, 6.85, 7.2);
        if (dark > 0.01 && IMG.husk && IMG.husk.ok) {
            const g = ctx.createRadialGradient(W * 0.42, H * 0.46, 0, W * 0.42, H * 0.46, M * 0.62); g.addColorStop(0, `rgba(196,196,192,${0.5 * dark})`); g.addColorStop(0.5, `rgba(120,120,120,${0.26 * dark})`); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
            const dw = Math.min(W * 1.25, H * 1.45) * (1 + 0.05 * (p - 4)), dh = dw * 0.72; ctx.globalAlpha = dark; for (let n = 0; n < 2; n++) ctx.drawImage(IMG.husk, W * 0.42 - dw / 2, H * 0.48 - dh / 2, dw, dh); ctx.globalAlpha = 1;
        }
    }


    /* ---------- 二　楽園 ---------- */

    function drawEden(t) {
        const a = up(p, 8.9, 9.8) * (1 - up(p, 14.75, 15.5)); if (a < 0.004) return;
        later(); const im = IMG.tree;
        // 中心（遠い一点）→ 外側（包まれる）→ 大樹の前
        const base = W < H ? W * 2.0 : Math.min(W * 1.06, H * 1.72);
        let z = mix(0.035, 0.34, up(p, 9.4, 10.6)); z = mix(z, 3.6, Math.pow(up(p, 10.7, 11.75), 1.6)); const settle = up(p, 11.75, 12.25), inside = bump(p, 11.05, 11.4, 11.8, 12.2);
        const cy = H * 0.44;
        const put = (k, al, dy) => { if (!im.ok || al < 0.004) return; const w = base * k, h = w * 0.625; ctx.globalAlpha = al * a; ctx.drawImage(im, W / 2 - w * 0.5, cy + dy - h * 0.40, w, h); };
        // 一点の光
        const pt = bump(p, 9.1, 9.8, 10.7, 11.2), g = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, H * 0.5);
        g.addColorStop(0, `rgba(255,255,252,${0.85 * pt * a})`); g.addColorStop(0.012, `rgba(255,255,252,${0.5 * pt * a})`); g.addColorStop(0.1, `rgba(230,230,228,${0.13 * pt * a})`); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        put(z, up(p, 9.9, 10.5) * (1 - up(p, 11.35, 11.8)), 0);
        if (inside > 0.01) { ctx.fillStyle = `rgba(0,0,0,${0.5 * inside * a})`; ctx.fillRect(0, 0, W, H); haze(0.34 * inside * a, W * 0.4, H * 0.4, W * 2.4, H * 1.9); haze(0.26 * inside * a, W * 0.66, H * 0.6, W * 2, H * 1.7); const q = ctx.createRadialGradient(W / 2, H / 2, H * 0.1, W / 2, H / 2, Math.max(W, H) * 0.7); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(1, `rgba(236,236,232,${0.42 * inside * a})`); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); }
        // 眠る龍。大樹の向こうに、ほとんど気配だけ
        const sl = bump(p, 13.7, 14.3, 14.8, 15.4);
        if (sl > 0.01 && IMG.dragon.ok) { const w = Math.max(W * 1.15, H * 1.5), h = w * 0.75; ctx.globalAlpha = 0.2 * sl; ctx.drawImage(IMG.dragon, W / 2 - w / 2, H * 0.4 - h / 2 + Math.sin(clock * 0.2) * 6, w, h); }
        put(mix(1.12, 1, settle) - 0.02 * (p - 12), settle, 0);
        ctx.globalAlpha = 1;
        haze(0.1 * settle * a, W * (0.5 + 0.03 * Math.sin(clock * 0.06)), H * 0.72, W * 1.7, H * 0.5);
    }


    /* ---------- 三　原初の戦 ---------- */

    const field = document.createElement("canvas"), fx = field.getContext("2d");
    let FW = 0, FH = 0, SH = [];

    // 割れ目：一点から走る放射のひびと、それをつなぐ輪のひび（実物の割れた鏡にならう）
    function fieldSize() {
        FW = Math.ceil(W * 0.5); FH = Math.ceil(H * 0.5); field.width = FW; field.height = FH;
        const r = seeded(23), N = lite ? 13 : 17, X = 0.53, Y = 0.44, far = 1.35, rings = [0, 0.11, 0.25, 0.46, 0.78, far];
        const spokes = Array.from({ length: N }, (_, i) => (i + 0.1 + r() * 0.75) / N * TAU);
        const at = rings.map((q, k) => spokes.map((s) => { const e = k === rings.length - 1 ? q * 1.3 : q * (0.72 + r() * 0.6), n = s + (r() - 0.5) * 0.12; return [X * W + Math.cos(n) * e * Math.max(W, H) * 0.8, Y * H + Math.sin(n) * e * Math.max(W, H) * 0.8]; }));
        SH = [];
        for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) {
            const j = (i + 1) % N, a = at[k][i], b = at[k + 1][i], c = at[k + 1][j], d = at[k][j];
            // 大きい破片は、ななめにもう一度割れる
            const parts = k === 0 ? [[[X * W, Y * H], b, c]] : r() < 0.55 ? [[a, b, c], [a, c, d]] : [[a, b, c, d]];
            parts.forEach((pts) => { const mx = pts.reduce((s, q) => s + q[0], 0) / pts.length, my = pts.reduce((s, q) => s + q[1], 0) / pts.length; SH.push({ pts, mx, my, dx: mx - X * W, dy: my - Y * H, r: r(), s: (r() - 0.5) * 2, k, z: 0.4 + r() * 1.5 }); });
        }
    }

    const cloud = (n, seedy) => { const r = seeded(seedy); return Array.from({ length: n }, () => ({ x: r(), y: r(), r: 0.16 + r() * 0.3, s: r() * TAU, v: 0.4 + r() })); };
    const PALE = cloud(lite ? 12 : 20, 5), GLOOM = cloud(lite ? 12 : 20, 9), FLAME = cloud(lite ? 26 : 46, 14);

    // やわらかい染み。毎回計算せず、一度作った絵を使い回す
    const blot = (rgb) => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return c; };
    const SMOKE = blot("58,58,62"), MIST = blot("150,150,156");

    // 光と闇のせめぎ合う境。y（0–1）での x（0–1）
    function front(y, t, force) {
        const push = Math.sin(t * 0.55) * 0.07 + Math.sin(t * 1.31 + 1) * 0.045;
        return 0.5 + (y - 0.5) * -0.26 + force * (push + 0.05 * Math.sin(y * 7 + t * 1.1) + 0.028 * Math.sin(y * 17 - t * 1.9) + 0.014 * Math.sin(y * 41 + t * 2.6));
    }

    function drawField(t) {
        const g = fx, w = FW, h = FH, T = still() ? 3 : t, split = up(p, 17.7, 18.8), war = bump(p, 19.6, 20.3, 23.9, 24.3), M = Math.max(w, h);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
        const base = mix(26, 7, split); g.fillStyle = `rgb(${base},${base},${base + 1})`; g.fillRect(0, 0, w, h);
        const im = IMG.haze;
        // 境のない霧
        if (im.ok) { g.globalAlpha = 0.4 * (1 - split * 0.75); g.drawImage(im, w * (-0.5 + 0.06 * Math.sin(T * 0.08)), -h * 0.35, w * 2, h * 1.7); g.globalAlpha = 0.26 * (1 - split * 0.75); g.drawImage(im, w * (-0.2 + 0.07 * Math.cos(T * 0.06)), h * 0.1, w * 1.7, h * 1.2); g.globalAlpha = 1; }
        // 外なるもの：霧の奥をよぎる、形の定まらない影
        const roam = bump(p, 16.9, 17.3, 18.1, 18.8);
        if (roam > 0.01) [[0.16, 0.3, 0.5], [0.23, 0.62, 0.8], [0.12, 0.5, 0.34]].forEach(([v, y, s], i) => { const x = ((T * v * 0.16 + i * 0.37 + p * 0.22) % 1.7) - 0.35; for (let n = 0; n < 7; n++) { const u = n / 6, px = (i % 2 ? 1 - x + u * 0.24 * s : x - u * 0.24 * s) * w, py = (y + 0.05 * Math.sin(T * 0.7 + n * 0.8 + i) - u * 0.05) * h, r = h * s * (0.2 * (1 - u) + 0.05); const q = g.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, `rgba(3,3,4,${0.42 * roam})`); q.addColorStop(1, "rgba(3,3,4,0)"); g.fillStyle = q; g.fillRect(px - r, py - r, r * 2, r * 2); } });
        if (split > 0.01) {
            const force = 0.35 + 1.25 * war, edge = (k) => { g.beginPath(); g.moveTo(-9, -9); for (let i = 0; i <= 44; i++) { const y = i / 44; g.lineTo((front(y, T, force) + k) * w, y * h); } g.lineTo(-9, h + 9); g.closePath(); };
            // 光の側
            for (let n = 0; n < 14; n++) { edge(0.13 * Math.pow(1 - n / 13, 1.7)); g.fillStyle = `rgba(232,232,231,${(n === 13 ? 0.4 : 0.022) * split * mix(0.55, 0.9, war)})`; g.fill(); }
            g.save(); edge(0); g.clip();
            if (im.ok) { g.globalCompositeOperation = "screen"; g.globalAlpha = 0.34 * split; g.drawImage(im, w * (-0.5 + 0.04 * Math.sin(T * 0.2)), -h * 0.3, w * 1.5, h * 1.6); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; }
            GLOOM.forEach((c) => { const x = (c.x * 0.7 + 0.03 * Math.sin(T * 0.3 * c.v + c.s)) * w, y = c.y * h, r = c.r * M * 0.55; g.globalAlpha = 0.3 * split; g.drawImage(SMOKE, x - r, y - r, r * 2, r * 2); }); g.globalAlpha = 1;
            g.restore();
            // 闇の側に湧く、灰の雲
            PALE.forEach((c) => { const x = (0.42 + c.x * 0.62 + 0.03 * Math.sin(T * 0.25 * c.v + c.s)) * w, y = c.y * h, r = c.r * M * 0.5; g.globalAlpha = 0.1 * split; g.drawImage(MIST, x - r, y - r, r * 2, r * 2); }); g.globalAlpha = 1;
            // 境の白い火花
            g.save(); g.globalCompositeOperation = "lighter"; g.lineJoin = "round";
            for (const [lw, a] of [[M * 0.07, 0.022], [M * 0.052, 0.026], [M * 0.036, 0.034], [M * 0.022, 0.05], [M * 0.011, 0.09], [M * 0.0035, 0.55]]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const y = i / 60; g.lineTo(front(y, T, force) * w + (lw < 9 ? Math.sin(i * 2.1 + T * 5) * war * 3 : 0), y * h); } g.lineWidth = lw; g.strokeStyle = `rgba(255,255,254,${a * split * (0.5 + 0.5 * war)})`; g.stroke(); }
            g.restore();
            // 龍：境を越えて、ひと息に薙ぐ
            const pass = clamp((p - 20) / 1.05, 0, 1), sw = Math.sin(pass * Math.PI);
            if (sw > 0.01 && IMG.dragon.ok) { const dw = M * 1.75, dh = dw * 0.75, x = mix(1.15, -0.15, ease(pass)) * w, y = (0.52 - 0.12 * sw) * h; g.save(); g.translate(x, y); g.rotate(-0.16 + pass * 0.3); g.globalAlpha = 0.42 * sw; if (IMG.husk && IMG.husk.ok) { g.drawImage(IMG.husk, -dw * 0.36 - w * 0.12, -dh * 0.36, dw * 0.72, dh * 0.72); g.drawImage(IMG.husk, -dw * 0.36 - w * 0.12, -dh * 0.36, dw * 0.72, dh * 0.72); } g.globalCompositeOperation = "screen"; g.globalAlpha = 0.36 * sw; g.drawImage(IMG.dragon, -dw / 2, -dh / 2, dw, dh); g.restore(); }
        }
        // 光は裂け：光の側に、黒い裂け目が走る
        const tear = up(p, 21, 21.45) * (1 - up(p, 24, 24.3));
        if (tear > 0.01) TEARS.forEach((q, n) => { const L = clamp(tear * 1.5 - n * 0.22, 0, 1); if (L <= 0) return; const m = Math.max(2, Math.floor(q.length * L));
            const side = (o, i) => (o * Math.sin(Math.PI * Math.min(1, i / (m - 1)) * 0.94 + 0.06)) * q.w * w * (0.4 + 0.9 * up(p, 21, 23));
            for (const [k, col] of [[1.9, "rgba(255,255,253,0.32)"], [1.25, "rgba(255,255,253,0.95)"], [1, "#050506"]]) { g.beginPath(); for (let i = 0; i < m; i++) g.lineTo(q[i][0] * w - side(k, i) * (0.7 + q[i][2]), q[i][1] * h); for (let i = m - 1; i >= 0; i--) g.lineTo(q[i][0] * w + side(k, i) * (0.7 + q[i][3]), q[i][1] * h); g.closePath(); g.fillStyle = col; g.fill(); } });
        // 闇は燃えた：色のない火。闇の側から立ちのぼる白い炎と灰
        const burn = up(p, 22, 22.5) * (1 - up(p, 23.8, 24.3));
        if (burn > 0.01) { g.save(); g.globalCompositeOperation = "lighter";
            // 炎の舌：根もとが広く、先へ細く、ゆらぎながら千切れる
            const low = g.createLinearGradient(0, h, 0, h * 0.62); low.addColorStop(0, `rgba(214,214,210,${0.24 * burn})`); low.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = low; g.beginPath(); g.moveTo(w + 9, h + 9); g.lineTo(w + 9, 0); for (let i = 0; i <= 20; i++) { const y = i / 20; g.lineTo((front(y, T, 1.6) + 0.02) * w, y * h); } g.closePath(); g.fill();
            FLAME.forEach((c, i) => { const cyc = T * (0.34 + 0.3 * c.v) + c.s * 2, beat = 0.55 + 0.45 * Math.sin(cyc * 2.1), hi = h * (0.16 + 0.5 * c.y * c.y + 0.12 * beat) * burn, bw = w * (0.018 + c.r * 0.075), x0 = (0.45 + c.x * 0.58) * w, wob = (u) => (Math.sin(cyc * 3 - u * 5) * 0.55 + Math.sin(cyc * 5.3 - u * 11 + i) * 0.25) * bw * u * 1.5, n = 12;
                for (const [k, al] of [[1, 0.05], [0.62, 0.06], [0.3, 0.1]]) { const q = g.createLinearGradient(0, h * 1.02, 0, h * 1.02 - hi * (0.55 + 0.45 * k)); q.addColorStop(0, `rgba(238,238,234,${al})`); q.addColorStop(0.55, `rgba(200,200,198,${al * 0.75})`); q.addColorStop(1, "rgba(150,150,150,0)"); g.fillStyle = q; g.beginPath(); const e = (u) => Math.pow(1 - u, 0.85) * (0.75 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 2.2)));
                    for (let j = 0; j <= n; j++) { const u = j / n; g.lineTo(x0 + wob(u) - bw * k * e(u), h * 1.02 - hi * u * (0.55 + 0.45 * k)); } for (let j = n; j >= 0; j--) { const u = j / n; g.lineTo(x0 + wob(u) + bw * k * e(u), h * 1.02 - hi * u * (0.55 + 0.45 * k)); } g.closePath(); g.fill(); } });
            g.fillStyle = "#fbfaf5"; FLAME.forEach((c, i) => { const l = (T * 0.11 * (1 + c.v) + c.s * 3) % 1; g.globalAlpha = burn * (1 - l) * 0.85; g.fillRect((0.42 + c.x * 0.6 + Math.sin(l * 7 + c.s) * 0.03) * w, (1 - l) * h, 1.6, 1.6); }); g.restore(); }
    }

    const TEARS = [[0.30, -0.03, 0.05, 1.04, 0.012, 3], [0.12, 0.1, 0.42, 0.62, 0.007, 8], [0.03, 0.66, 0.34, 0.5, 0.006, 17]].map(([x0, y0, x1, y1, w, s]) => { const r = seeded(s), q = []; for (let i = 0; i <= 34; i++) { const u = i / 34; q.push([mix(x0, x1, u) + (r() - 0.5) * 0.035 + 0.03 * Math.sin(u * 9 + s), mix(y0, y1, u) + (r() - 0.5) * 0.02, r() * 0.8, r() * 0.8]); } q.w = w; return q; });

    function drawWar(t) {
        const a = up(p, 15.2, 16.2) * (1 - up(p, 24.6, 25.2)); if (a < 0.004) return;
        later(); drawField(t);
        const T = still() ? 0 : t, shake = (bump(p, 18, 18.1, 18.5, 19) + bump(p, 22.95, 23.05, 23.6, 24)) * (still() ? 0 : 1);
        ctx.save(); ctx.globalAlpha = a; if (shake > 0.01) ctx.translate(Math.sin(T * 47) * 3.5 * shake, Math.cos(T * 39) * 3 * shake);
        const b = p - 23;
        if (b <= 0.02) { ctx.drawImage(field, 0, 0, W, H); ctx.restore(); return; }
        // 三度に分けて砕け、最後はゆっくり闇へ沈む
        const hit = up(b, 0.02, 0.09) * 0.22 + up(b, 0.24, 0.32) * 0.36 + up(b, 0.46, 0.56) * 0.42, fall = Math.max(0, b - 0.62);
        const glass = ctx.createPattern(field, "no-repeat"), gx = W / FW, gy = H / FH;
        SH.forEach((s) => {
            const o = hit * (3 + s.k * 3) * (0.6 + s.r) + fall * fall * 240 * s.z, l = Math.hypot(s.dx, s.dy) || 1, x = s.dx / l * o, y = s.dy / l * o + fall * fall * 420 * s.z, rot = s.s * (hit * 0.035 + fall * fall * 0.9), k = 1 - fall * 0.32 * s.z, fade = clamp(1.25 - fall * 0.85 * (0.7 + s.r * 0.7), 0, 1);
            if (fade <= 0.01 || k < 0.05) return;
            ctx.save(); ctx.globalAlpha = a * fade; ctx.translate(s.mx + x, s.my + y); ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-s.mx, -s.my);
            ctx.beginPath(); s.pts.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.closePath();
            // 破片ごとに切り抜く代わりに、景色を模様として塗る
            const sl = s.s * hit * 16; glass.setTransform(new DOMMatrix([gx, 0, 0, gy, sl, sl * 0.6])); ctx.fillStyle = glass; ctx.fill(); const sh = s.s * 0.26 * hit; ctx.fillStyle = sh > 0 ? `rgba(255,255,255,${sh})` : `rgba(0,0,0,${-sh * 1.6})`; ctx.fill();
            ctx.lineWidth = 1.1; ctx.strokeStyle = `rgba(255,255,253,${0.62 * hit})`; ctx.stroke(); ctx.restore();
        });
        // 砕ける瞬間の光
        const fl = (bump(b, 0.02, 0.04, 0.05, 0.13) + bump(b, 0.24, 0.26, 0.27, 0.36) + bump(b, 0.46, 0.48, 0.5, 0.64)) * 0.3; if (fl > 0.01) { ctx.globalAlpha = 1; ctx.fillStyle = `rgba(255,255,252,${fl * a})`; ctx.fillRect(0, 0, W, H); }
        ctx.restore();
    }


    /* ---------- 四　四つの流れ ---------- */

    // 色の向きは世界地図の真上と同じ（左上ドナウ、右上ラプラタ、左下ナイル、右下ガンジス）
    const RIV = [
        { k: "life", c: [226, 184, 84], d: [150, 104, 14], a: -0.72 },
        { k: "knowledge", c: [104, 164, 242], d: [28, 84, 168], a: Math.PI - 0.72 },
        { k: "creation", c: [178, 124, 240], d: [102, 48, 172], a: Math.PI + 0.72 },
        { k: "soul", c: [88, 214, 186], d: [10, 122, 100], a: 0.72 }
    ];
    const col = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

    let CX = 0, CY = 0, SC = 0, TILT = 1, TURN = 0;
    function camera(t) {
        const go = up(p, 33.7, 35), dive = leaving ? ease(clamp((performance.now() - leaving) / 1250, 0, 1)) : 0;
        CX = W / 2; CY = H * mix(0.5, 0.68, go); SC = Math.hypot(W, H) * 0.56 * mix(1.12, W < H ? 0.8 : 0.92, go) * (1 + dive * 7);
        TILT = mix(W < H ? 1.05 : 0.86, W < H ? 0.72 : 0.44, go); TURN = 0.05 * Math.sin((still() ? 0 : t) * 0.05) + mix(-0.16, 0, up(p, 27, 33));
        return dive;
    }
    const plane = (r, th, z = 0) => [CX + Math.cos(th + TURN) * r * SC, CY + Math.sin(th + TURN) * r * SC * TILT - z * SC];
    // 川すじ：真ん中から外へ。生まれたての曲がりくねり
    const bend = (i, r) => RIV[i].a + 0.34 * Math.sin(r * 3.1 + i * 1.7) * Math.min(1, r * 2.4) + 0.05 * Math.sin(r * 8 + i * 2.3) / (1 + r * r * 3);
    const wide = (r) => 0.008 + 0.062 * Math.pow(Math.min(r, 1.3), 1.15);
    function bank(i, r, off, z) { const e = 0.012, A = plane(r, bend(i, r)), B = plane(r + e, bend(i, r + e)), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, w = off * wide(r) * SC; return [A[0] - dy / l * w, A[1] + dx / l * w * mix(1, TILT, 0.5) - (z || 0)]; }

    // やわらかい重ね塗りは、小さな紙で済ませてから広げる（ぼかしなので見え方は変わらない）
    const soft = {};
    function wash(id, k, comp, draw) {
        const c = soft[id] || (soft[id] = document.createElement("canvas")), w = Math.ceil(W * k), h = Math.ceil(H * k), g = c.getContext("2d");
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h); }
        g.setTransform(k, 0, 0, k, 0, 0); draw(g);
        ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = comp; ctx.imageSmoothingQuality = "low"; ctx.drawImage(c, 0, 0, w / k, h / k); ctx.restore();
    }

    function drawRivers(t, tone) {
        const T = still() ? 0 : t, seed = up(p, 26.45, 26.9), run = up(p, 26.95, 27.9); if (seed < 0.01) return;
        // 源の光
        const s0 = (0.35 + 0.65 * run) * seed, R = Math.min(W, H) * (0.16 + 0.12 * run), g = ctx.createRadialGradient(CX, CY, 0, CX, CY, R);
        ctx.save(); ctx.globalCompositeOperation = tone > 0.5 ? "source-over" : "lighter"; g.addColorStop(0, `rgba(255,255,250,${0.9 * s0})`); g.addColorStop(0.06, `rgba(255,253,244,${0.5 * s0})`); g.addColorStop(0.35, `rgba(220,226,232,${0.12 * s0})`); g.addColorStop(1, "rgba(220,226,232,0)"); ctx.fillStyle = g; ctx.fillRect(CX - R, CY - R, R * 2, R * 2); ctx.restore();
        const now4 = RIV.map((v, i) => {
            const own = up(p, 28 + i - 0.05, 28.5 + i), now = bump(p, 28 + i, 28.4 + i, 28.8 + i, 29.3 + i) + 0.55 * bump(p, 33 + i * 0.1, 33.2 + i * 0.1, 33.9, 34.3), L = Math.max(0.13 * seed * (0.6 + 0.4 * Math.sin(p * 20 + i * 2)) * (1 - run), mix(0, 0.62, run) + 0.9 * own);
            if (L < 0.02) return null;
            const c = v.c.map((q, n) => mix([214, 218, 222][n], q, 0.12 * run + 0.88 * own)), ink = v.d, n = 60, a = 0.35 + 0.65 * own;
            const body = (ctx, w0, off, al, dark) => { ctx.beginPath(); for (let q = 0; q <= n; q++) { const r = L * q / n; ctx.lineTo(...bank(i, r, off + w0)); } for (let q = n; q >= 0; q--) { const r = L * q / n; ctx.lineTo(...bank(i, r, off - w0)); } ctx.closePath(); const e = plane(L, bend(i, L)), gr = ctx.createLinearGradient(CX, CY, e[0], e[1]), C = dark ? ink : c; gr.addColorStop(0, col(C, al)); gr.addColorStop(0.55, col(C, al * 0.9)); gr.addColorStop(0.8, col(C, al * 0.6)); gr.addColorStop(1, col(C, dark || own < 0.97 ? 0 : al * 0.4)); ctx.fillStyle = gr; ctx.fill(); };
            return { i, L, c, ink, n, a, now, body };
        }).filter(Boolean), lit = 1 - tone, K0 = DPR * 0.5;
        if (lit > 0.02) wash("glow", K0, "lighter", (g) => { g.globalCompositeOperation = "lighter"; now4.forEach(({ i, a, now, body }) => { const m = a * lit * (0.75 + 0.5 * now); for (let q = 0; q < 10; q++) body(g, 1 + q * q * 0.036, 0, 0.034 * m); body(g, 0.9, 0, 0.12 * m); body(g, 0.5, 0.1 * Math.sin(T * 0.3 + i), 0.16 * m); }); });
        if (tone > 0.02) wash("ink", K0, "source-over", (g) => now4.forEach(({ body }) => { for (let q = 0; q < 9; q++) body(g, 0.6 + q * q * 0.036, 0, 0.055 * tone, true); }));
        now4.forEach(({ i, L, c, ink, n, a }) => {
            // 水の筋
            ctx.save(); ctx.lineCap = "round"; if (lit > 0.5) ctx.globalCompositeOperation = "lighter";
            const K = lite ? 4 : 7; for (let k = 0; k < K; k++) { const o = (k / (K - 1) - 0.5) * 1.7; ctx.beginPath(); for (let q = 1; q <= n; q++) { const r = L * q / n * 0.97; ctx.lineTo(...bank(i, r, o + 0.18 * Math.sin(r * 13 + k * 2.1 - T * 0.5))); } ctx.lineWidth = k % 3 === 1 ? 1.5 : 0.8; ctx.strokeStyle = lit > 0.5 ? col(c.map((q) => mix(q, 255, 0.45)), 0.3 * a * lit) : col(ink, 0.24 * tone); ctx.stroke(); }
            // 先へ先へと走る光
            const F = lite ? 18 : 34; for (let k = 0; k < F; k++) { const u = (k * 0.618 + T * (0.035 + 0.018 * Math.sin(k * 3.7))) % 1, r = Math.pow(u, 1.25) * L, o = Math.sin(k * 11.7 + i) * 0.82; if (r < 0.015) continue; const l = 0.012 + 0.045 * r; ctx.beginPath(); for (let q = 0; q <= 4; q++) ctx.lineTo(...bank(i, Math.min(L, r + l * q / 4), o)); ctx.lineWidth = 0.7 + 1.9 * r; ctx.strokeStyle = lit > 0.5 ? `rgba(255,255,250,${0.62 * lit * a * Math.sin(Math.PI * u)})` : `rgba(255,255,255,${0.8 * tone * Math.sin(Math.PI * u)})`; ctx.stroke(); }
            ctx.restore();
        });
    }

    // 三枚の羽根
    function drawFeathers(t) {
        const im = IMG.feather; later(); if (!im || !im.ok) return;
        [[0.24, 0, 0.62, -0.5, 1], [0.76, 0.12, 0.5, 0.42, -1], [0.55, 0.26, 0.34, 0.2, 1]].forEach(([x, wait, s, r, f], i) => {
            const u = clamp((p - 25.75 - wait) / 1.75, 0, 1); if (u <= 0 || u >= 1) return;
            const T = still() ? 0 : t, h = Math.min(H, W * 1.25) * s, w = h * 299 / 800, sway = Math.sin(u * 8.5 + i * 2 + T * 0.35);
            ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * u) ** 0.7 * 0.92; ctx.translate(W * x + sway * W * 0.045, mix(-h * 0.55, H + h * 0.35, u * 0.86 + 0.02)); ctx.rotate(r + sway * 0.34); ctx.scale(f * (0.55 + 0.45 * Math.abs(Math.cos(u * 4 + i + T * 0.2))), 1); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
        });
    }


    /* ---------- 無数の世界 ---------- */

    // エイリアスの十二の色。似た世界は、同じ色どうしで集まる
    const HUES = [[232, 96, 96], [236, 140, 84], [232, 184, 88], [206, 214, 96], [134, 210, 104], [92, 210, 150], [88, 212, 200], [96, 178, 236], [112, 134, 240], [150, 116, 238], [200, 112, 232], [234, 108, 174]];
    const R1 = seeded(77), WORLDS = Array.from({ length: lite ? 96 : 190 }, (_, n) => { const i = n % 4, r = 0.1 + Math.pow(R1(), 0.8) * 1.02, off = (R1() < 0.5 ? -1 : 1) * (0.05 + R1() * 0.42), g = Math.floor((((RIV[i].a + off) / TAU + 2) % 1) * 12); return { i, r, off, c: HUES[g], z: 0.02 + R1() * R1() * 0.42, s: 0.3 + R1() * R1() * 1.5, born: 0.02 + r * 0.42 + R1() * 0.34, w: R1() * TAU }; }).sort((a, b) => Math.sin(RIV[a.i].a + a.off) * a.r - Math.sin(RIV[b.i].a + b.off) * b.r);

    // 八面の結晶ひとつ。光の当たる面と影の面で濃さを変える
    function crystal(x, y, w, h, c, a, turn, tone) {
        const m = Math.cos(turn) * w * 0.42, T = [x, y - h], B = [x, y + h * 0.92], L = [x - w, y], R = [x + w, y], F = [x + m, y + w * 0.2], face = (q, k) => { ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.lineTo(...q[2]); ctx.closePath(); ctx.fillStyle = col(tone > 0.5 ? c.map((v) => mix(v * 0.86, 255, clamp(k, 0, 1) * 0.55)) : c.map((v) => v * (0.35 + k * 0.75)), a * (tone > 0.5 ? 0.72 : 0.62)); ctx.fill(); };
        face([T, L, F], 0.95); face([T, F, R], 0.55); face([B, L, F], 0.4); face([B, F, R], 0.16);
        ctx.lineWidth = Math.max(0.5, w * 0.03); ctx.strokeStyle = tone > 0.5 ? `rgba(255,255,255,${0.95 * a})` : `rgba(255,255,252,${0.6 * a})`; ctx.beginPath(); ctx.moveTo(...T); ctx.lineTo(...L); ctx.lineTo(...B); ctx.lineTo(...R); ctx.lineTo(...T); ctx.lineTo(...F); ctx.lineTo(...B); ctx.moveTo(...L); ctx.lineTo(...F); ctx.lineTo(...R); ctx.stroke();
    }

    function drawWorlds(t, tone, dive) {
        const life = clamp((p - 33.85) / 1.05, 0, 1.4); if (life <= 0) return;
        const T = still() ? 0 : t, unit = Math.min(W, H) * 0.021 * (1 + dive * 3), titleY = H * 0.5;
        WORLDS.forEach((o) => {
            const g = up(life, o.born, o.born + 0.3); if (g < 0.01) return;
            const q = plane(o.r * mix(0.86, 1, g), bend(o.i, o.r) + o.off * ease(g), o.z * g + 0.006 * Math.sin(T * 0.5 + o.w)), near = clamp(0.6 + Math.sin(RIV[o.i].a + o.off) * o.r * 0.75, 0.3, 1.5), s = unit * o.s * near * g;
            if (q[0] < -60 || q[0] > W + 60 || q[1] < -60 || q[1] > H + 60) return;
            // 題字と重なるものは、うすく引く
            const quiet = tone * clamp(1.15 - Math.hypot((q[0] - W / 2) / (W * (W < H ? 0.62 : 0.36)), (q[1] - H * 0.31) / (H * 0.24)), 0, 1), a = clamp(0.35 + near * 0.6, 0, 1) * (1 - 0.92 * Math.min(1, quiet * 1.9));
            if (tone < 0.5) { const gl = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], s * 4); gl.addColorStop(0, col(o.c, 0.26 * a * g * (1 - tone * 2))); gl.addColorStop(1, col(o.c, 0)); ctx.fillStyle = gl; ctx.fillRect(q[0] - s * 4, q[1] - s * 4, s * 8, s * 8); }
            crystal(q[0], q[1], s * 0.78, s * 1.25, o.c, a * g, T * 0.25 + o.w, tone);
        });
    }

    // 入口の水晶。中に、これから入る宇宙がのぞく
    const R2 = seeded(5), STARS = Array.from({ length: 90 }, () => [R2() * 2 - 1, R2() * 2 - 1, R2(), R2() * TAU]);
    let hover = 0, hot = false;
    function drawGate(t, dive) {
        const a = up(p, 34.35, 34.95); if (a < 0.01) return;
        hover += ((hot ? 1 : 0) - hover) * 0.08; const T = still() ? 0 : t, s = Math.min(W * 0.2, H * 0.115) * (0.7 + 0.3 * a) * (1 + 0.07 * hover) * (1 + dive * dive * 22), x = CX, y = CY - H * 0.022 + Math.sin(T * 0.7) * 3 * (1 - dive), h = s * 1.12, w = s * 0.72;
        // 楽園へのぼる光の柱
        ctx.save(); const g = ctx.createLinearGradient(0, y - H * 0.62, 0, y); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${0.95 * a})`); ctx.fillStyle = g; for (const k of [0.34, 0.16, 0.05]) { ctx.globalAlpha = k === 0.05 ? 0.9 : 0.35; ctx.fillRect(x - w * k, y - H * 0.62, w * k * 2, H * 0.62); }
        ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.lineTo(x - w, y); ctx.closePath(); ctx.shadowColor = "rgba(70,80,120,0.45)"; ctx.shadowBlur = 34; ctx.fillStyle = "#07080f"; ctx.fill(); ctx.shadowBlur = 0; ctx.clip();
        HUES.forEach((c, i) => { const n = i / 12 * TAU + T * 0.04, gx = x + Math.cos(n) * w * 0.62, gy = y + Math.sin(n) * h * 0.5, r = s * 0.62, q = ctx.createRadialGradient(gx, gy, 0, gx, gy, r); q.addColorStop(0, col(c, 0.2 + 0.1 * hover)); q.addColorStop(1, col(c, 0)); ctx.fillStyle = q; ctx.fillRect(gx - r, gy - r, r * 2, r * 2); });
        ctx.fillStyle = "#fff"; STARS.forEach(([u, v, z, f]) => { ctx.globalAlpha = a * (0.25 + 0.75 * z) * (0.7 + 0.3 * Math.sin(T * 1.3 + f)); ctx.beginPath(); ctx.arc(x + u * w, y + v * h, (0.4 + z * 1.1) * (1 + dive * 4), 0, TAU); ctx.fill(); });
        const m = Math.cos(T * 0.12) * w * 0.28; ctx.globalAlpha = a; for (const [q, k] of [[[[0, -h], [-w, 0], [m, w * 0.16]], 0.13], [[[0, h], [w, 0], [m, w * 0.16]], -0.3]]) { ctx.beginPath(); q.forEach((e) => ctx.lineTo(x + e[0], y + e[1])); ctx.closePath(); ctx.fillStyle = k > 0 ? `rgba(255,255,255,${k})` : `rgba(0,0,0,${-k})`; ctx.fill(); }
        ctx.restore(); ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + m, y + w * 0.16); ctx.lineTo(x, y + h); ctx.moveTo(x - w, y); ctx.lineTo(x + m, y + w * 0.16); ctx.lineTo(x + w, y); ctx.stroke(); ctx.strokeStyle = "rgba(40,44,66,0.55)"; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.lineTo(x - w, y); ctx.closePath(); ctx.stroke(); ctx.restore();
    }

    // 真ん中から光が満ちていく
    function drawTone(k) {
        if (k < 0.004) return;
        wash("tone", k > 0.5 ? 0.25 : 0.5, "source-over", (ctx) => {
        const R = Math.hypot(W, H) * mix(0.12, 1.5, k), g = ctx.createRadialGradient(CX, CY, 0, CX, CY, R), a = Math.min(1, k * 1.5);
        g.addColorStop(0, `rgba(251,250,246,${a})`); g.addColorStop(0.5, `rgba(247,246,243,${Math.min(1, a * mix(0.6, 1.4, k))})`); g.addColorStop(1, `rgba(238,238,238,${clamp(k * 2.2 - 1.2, 0, 1)})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        if (k > 0.5) RIV.forEach((v) => { const e = plane(0.95, v.a), r = Math.max(W, H) * 0.6, q = ctx.createRadialGradient(e[0], e[1], 0, e[0], e[1], r); q.addColorStop(0, col(v.c, 0.2 * (k - 0.5) * 2)); q.addColorStop(1, col(v.c, 0)); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); });
        });
    }


    /* ---------- 描く ---------- */

    let leaving = 0, lastNow = 0, shown = 0, drawn = 0, stir = 0;

    function frame(now) {
        requestAnimationFrame(frame);
        const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
        const was = target; target = where(); if (was !== target) mark();
        if (first) { p = target; first = false; }
        const gap = target - p, old = p;
        p = Math.abs(gap) < 0.0006 || still() ? target : p + gap * (1 - Math.exp(-dt * (Math.abs(gap) > 2.5 ? 9 : 6)));
        if (old !== p || dirty) { say(); cues(old, p); }
        // 揺らぎを止めているときは、変わったときだけ描く
        if (still() && old === p && !dirty && !leaving && hover === (hot ? 1 : 0)) return;
        // 眺めているだけのときは毎秒30回ほど。戦いと、下へ送っているあいだはなめらかに
        if (old !== p || leaving) stir = now;
        if (window.RyuPace && !RyuPace.due(now, drawn, now - stir > 400 && !(p > 15.2 && p < 25.2))) return;
        drawn = now;
        dirty = false; const t = now / 1000; tick(t);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
        if (p > 1) later();
        const dive = camera(t), tone = up(p, 34.3, 34.95);
        drawDragon(t); drawEden(t); drawWar(t);
        if (p > 25.2) { drawTone(up(p, 34, 34.98)); drawRivers(t, tone); drawFeathers(t); drawWorlds(t, tone, dive); drawGate(t, dive); }
        drawDust(t);
        const need = p < 1.5 ? null : p < 9 ? IMG.dragon : p < 15 ? IMG.tree : p < 25 ? IMG.haze : null;
        if (window.RyuLoading) { if (!need || need.ok) shown = 0; else if (!shown) shown = now; RyuLoading(!!shown && now - shown > 350); }
    }

    // 言葉が現れたときの音（下へ進んだときに一度だけ）
    const rung = new Set();
    function cues(a, b) { if (b <= a || b - a > 1.5) return; beats.forEach((el, i) => { const at = i + 0.1; if (el.dataset.cue && a < at && b >= at && !rung.has(i)) { rung.add(i); window.RyuTuning?.cue?.(el.dataset.cue); } }); }


    /* ---------- 操作 ---------- */

    const rail = [...document.querySelectorAll("#chapter-rail a")], heads = rail.map((a) => beats.indexOf(document.querySelector(a.getAttribute("href")).querySelector(".beat")));
    const goTo = (i, smooth) => scrollTo({ top: i >= LAST ? root.scrollHeight : tops[i] + (tops[i + 1] - tops[i]) * 0.42, behavior: smooth && !still() ? "smooth" : "auto" });
    rail.forEach((a, n) => a.addEventListener("click", (e) => { e.preventDefault(); const far = Math.abs(heads[n] - p) > 8; goTo(heads[n], !far); }));
    const mark = () => { let n = -1; heads.forEach((h, i) => { if (target >= h - 0.05) n = i; }); rail.forEach((a, i) => i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); };

    const enter = document.getElementById("world-enter");
    if (enter) {
        ["pointerenter", "focus"].forEach((e) => enter.addEventListener(e, () => { hot = true; dirty = true; })); ["pointerleave", "blur"].forEach((e) => enter.addEventListener(e, () => { hot = false; dirty = true; }));
        enter.addEventListener("click", (e) => { if (enter.target === "_blank" || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); leaving = still() ? 0 : performance.now(); body.classList.add("leaving"); setTimeout(() => { location.href = enter.getAttribute("href"); }, still() ? 200 : 1300); });
    }
    // 戻るボタンでこのページに帰ってきたとき
    addEventListener("pageshow", () => { leaving = 0; hot = false; body.classList.remove("leaving"); dirty = true; });

    let rw = 0; addEventListener("resize", () => { const same = innerWidth === rw && Math.abs(innerHeight - H) < 140 && lite; rw = innerWidth; if (same) return; const keep = target; measure(); const i = Math.min(LAST, Math.floor(keep)); if (keep > 0.2) scrollTo(0, i >= LAST ? root.scrollHeight : tops[i] + (tops[i + 1] - tops[i]) * (keep - i)); });
    addEventListener("ryu-tuning", () => { dirty = true; });
    rw = innerWidth; measure(); addEventListener("load", () => { measure(); mark(); }); say();
    requestAnimationFrame(frame);


    /* ---------- おのずと進む物語 ----------
       しばらく触れずにいると、言葉を読む速さで進む。動かすのは ryu-flow.js。ここでは言葉ごとの時間だけを決める */

    const readTime = beats.map((b) => clamp(2.5 + b.say.textContent.replace(/\s/g, "").length * 0.15, 3.6, 8.5) * clamp((Number(b.dataset.h) || 58) / 58, 1, 1.5));   // 言葉ひとつぶんの時間（秒）
    const toY = (v) => { const i = Math.min(LAST, Math.floor(v)), end = root.scrollHeight - innerHeight; return i >= LAST ? tops[LAST] + Math.max(0, end - tops[LAST]) * Math.min(1, (v - LAST) * 2) : tops[i] + (tops[i + 1] - tops[i]) * (v - i); };
    let av = 0;
    window.RyuStory = { begin() { av = where(); }, step(d) { av = Math.min(LAST + 0.5, av + d / readTime[Math.min(LAST, Math.floor(av))]); return toY(av); } };

    // 確かめるための窓口（道具から使う）
    window.RyuGenesis = { go: (v) => { const i = Math.min(LAST, Math.floor(v)); scrollTo(0, v >= LAST ? tops[LAST] + (root.scrollHeight - innerHeight - tops[LAST]) * Math.min(1, (v - LAST) * 2) : tops[i] + (tops[i + 1] - tops[i]) * (v - i)); target = p = where(); say(); dirty = true; }, get p() { return p; } };

})();
