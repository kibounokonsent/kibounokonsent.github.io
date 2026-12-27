/* =========================================================
   龍の世界 / 魂界 ― 魂の還る道
   ---------------------------------------------------------
   四つの流れのうち、魂の還る道となったガンジス（緑）。
   岸から流された灯りと魂の光が川を下り、空へ昇って楽園へ還っていく。

   ・最初の画面で、川の上に浮かぶ魂の靄（もやのかかった丸い光）を押すと、作品の景色と説明が開く
   ・ページを下へ送ると、視点が川から空へ昇り、楽園の光に着く
   ・作品の景色は works.js の scene で選ぶ："wish" 望みの世界
     scene が無い作品は、靄の中に魂の光だけが見える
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
    const glow = (g, x, y, r, c, a) => haze(g, x, y, r, r, c, a);


    /* =========================================================
       川から楽園まで、縦に長い一枚の空（1600×2600。下が川、上が楽園）
       ========================================================= */

    const TH = 2600, HZ = 2080, EDEN = 345, F = 520, EYE = 1.6;
    const Q = (x, y, z) => [800 + x * F / z, HZ + (EYE - y) * F / z];

    const sky = sheet(PW, TH, lite ? 0.55 : 0.95, (g) => {
        const r = seeded(19);
        g.fillStyle = vg(g, 0, TH, [0, "#16181d"], [0.12, "#0b0f14"], [0.34, "#05131a"], [0.6, "#08262c"], [0.74, "#114645"], [0.8, "#3f8f80"], [1, "#0a2a2c"]); g.fillRect(0, 0, PW, TH);
        for (let i = 0; i < 120; i++) haze(g, r() * PW, 300 + r() * 1750, 120 + 330 * r(), 40 + 130 * r(), r() < 0.5 ? [40, 120, 116] : [60, 96, 150], 0.055);
        for (let i = 0; i < 1500; i++) { const y = r() * 2040, s = 0.6 + 1.9 * Math.pow(r(), 7); g.fillStyle = `rgba(226,250,246,${(0.15 + 0.7 * Math.pow(r(), 2)) * (1 - y / 2500)})`; g.fillRect(r() * PW, y, s, s); }

        // 楽園：色を持たない、白い光の大樹
        glow(g, 800, EDEN, 780, [255, 255, 255], 0.34); glow(g, 800, EDEN - 30, 330, [255, 255, 255], 0.6);
        const br = (x, y, l, a, w, d) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; g.strokeStyle = `rgba(255,255,255,${0.2 + 0.07 * d})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a - 0.2) * l * 0.5, y + Math.sin(a - 0.2) * l * 0.5, ex, ey); g.stroke(); if (d < 4) for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(255,255,255,${0.12 + 0.5 * r()})`; g.beginPath(); g.arc(ex + (r() - 0.5) * 46, ey + (r() - 0.5) * 32, 0.8 + 2.4 * r() * r(), 0, TAU); g.fill(); } if (!d) return; for (const s of [-1, 1]) br(ex, ey, l * lerp(0.7, 0.86, r()), a + s * lerp(0.2, 0.56, r()), w * 0.64, d - 1); };
        br(800, 452, 74, -Math.PI / 2, 15, 8); for (const s of [-1, -0.45, 0.45, 1]) { g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 5; g.beginPath(); g.moveTo(800, 448); g.quadraticCurveTo(800 + s * 18, 474, 800 + s * 92, 494); g.stroke(); }

        // 無数の魂の世界：それぞれに小さな灯をともした、透きとおる珠
        for (let i = 0; i < 74; i++) {
            const x = r() * PW, y = 640 + 1350 * r(), R = 7 + 58 * Math.pow(r(), 2.6), c = mix([110, 226, 200], [150, 196, 255], r()), a = 0.35 + 0.5 * r();
            if (Math.abs(x - 800) < 210 + R) continue;
            glow(g, x, y, R * 2.3, c, 0.24 * a);
            const m = g.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R); m.addColorStop(0, rgba(c, 0.05)); m.addColorStop(0.75, rgba(c, 0.13 * a)); m.addColorStop(1, rgba(mix(c, [255, 255, 255], 0.4), 0.7 * a)); g.fillStyle = m; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
            if (R > 15) { g.save(); g.beginPath(); g.arc(x, y, R * 0.96, 0, TAU); g.clip(); g.fillStyle = "rgba(4,26,30,0.75)"; g.beginPath(); g.moveTo(x - R, y + R); for (let k = 0; k <= 10; k++) g.lineTo(x - R + R * 0.2 * k, y + R * (0.42 - 0.26 * Math.abs(Math.sin(k * 1.3 + i)))); g.lineTo(x + R, y + R); g.fill(); for (let k = 0; k < 5; k++) { g.fillStyle = "rgba(255,236,190,0.9)"; g.fillRect(x + (r() - 0.5) * R * 1.3, y + R * (0.4 + 0.3 * r()), 1.6, 1.6); } g.restore(); }
            g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = Math.max(0.8, R * 0.05); g.beginPath(); g.arc(x, y, R * 0.8, Math.PI * 1.1, Math.PI * 1.4); g.stroke();
        }

        // 遠い岸と、地平の光
        haze(g, 800, HZ, 980, 190, [176, 250, 222], 0.55);
        [[3, 92, [40, 110, 108]], [5, 58, [20, 72, 74]]].forEach(([s, amp, c]) => { const q = seeded(s * 47), o = [0, 1, 2, 3, 4].map((i) => [q() * TAU, Math.pow(2, i) / 520, Math.pow(0.5, i)]); g.beginPath(); g.moveTo(0, HZ + 14); for (let x = 0; x <= PW; x += 4) { let v = 0; o.forEach(([p, f, k]) => { v += (1 - Math.abs(Math.sin(x * f * Math.PI + p))) * k; }); g.lineTo(x, HZ + 8 - amp * v * (0.25 + 0.75 * band(Math.abs(x - 800), 30, 560))); } g.lineTo(PW, HZ + 14); g.fillStyle = vg(g, HZ - amp * 1.4, HZ + 10, rgba(c, 1), rgba(mix(c, [150, 230, 206], 0.5), 1)); g.fill(); });

        // 川
        g.fillStyle = vg(g, HZ, TH, "#a6ecd2", "#3d9484", "#14514f", "#07282c"); g.fillRect(0, HZ + 6, PW, TH);
        for (let i = 0; i < 900; i++) { const z = 1.5 * Math.pow(26, r()), p = Q((r() - 0.5) * 5, 0, z), w = F / z * (0.05 + 0.24 * r()); g.fillStyle = r() < 0.6 ? `rgba(190,255,232,${0.06 + 0.24 * Math.exp(-Math.pow((p[0] - 800) / (40 + 170 / z), 2))})` : "rgba(2,28,32,0.16)"; g.beginPath(); g.ellipse(p[0], p[1], w, Math.max(0.6, w * 0.05), 0, 0, TAU); g.fill(); }

        // 両岸：水へ降りる石段。段ごとに灯りが置かれている
        const X0 = 2.35, N = 9, tw = 0.36, th = 0.15, zn = 1.35, zf = 46, lamps = [];
        for (const s of [-1, 1]) {
            for (let i = N; i >= 0; i--) {
                const x0 = X0 + tw * i, x1 = i === N ? 40 : x0 + tw, y = th * (i + 1), l = i / N;
                const top = vg(g, HZ - 30, TH, "#5fa899", rgba(mix([24, 66, 68], [16, 44, 50], l), 1), rgba(mix([12, 38, 42], [8, 24, 30], l), 1));
                poly(g, [Q(s * x0, y, zn), Q(s * x1, y, zn), Q(s * x1, y, zf), Q(s * x0, y, zf)], top);
                poly(g, [Q(s * x0, y - th, zn), Q(s * x0, y, zn), Q(s * x0, y, zf), Q(s * x0, y - th, zf)], vg(g, HZ, TH, "#3f8278", "#0e3236", "#061b20"));
                const a = Q(s * x0, y, zn), b = Q(s * x0, y, zf); line(g, a[0], a[1], b[0], b[1], "rgba(170,244,222,0.28)", 1.2);
                for (let z = zn; z < zf; z *= 1.13) { const c = Q(s * x0, y, z + 0.1 * (i % 2)), d = Q(s * x0, y - th, z + 0.1 * (i % 2)); line(g, c[0], c[1], d[0], d[1], "rgba(2,18,22,0.4)", Math.max(0.5, 2.4 / z)); }
                for (let k = 0; k < 15; k++) lamps.push([s * (x0 + 0.1 + 0.18 * r()), y, 1.7 * Math.pow(22, Math.pow(r(), 0.8))]);
            }
        }
        lamps.sort((a, b) => b[2] - a[2]).forEach(([x, y, z]) => { const p = Q(x, y, z), k = F / z; glow(g, p[0], p[1] - 0.05 * k, 0.24 * k, [255, 190, 96], 0.55); g.fillStyle = "#5a2f1a"; g.beginPath(); g.ellipse(p[0], p[1], 0.045 * k, 0.018 * k, 0, 0, TAU); g.fill(); g.fillStyle = "#fff0c0"; g.beginPath(); g.ellipse(p[0], p[1] - 0.04 * k, 0.012 * k + 0.4, 0.032 * k + 0.6, 0, 0, TAU); g.fill(); });
        haze(g, 800, HZ + 4, 420, 46, [226, 255, 242], 0.75);
        g.fillStyle = vg(g, TH - 260, TH, "rgba(2,14,18,0)", "rgba(2,14,18,0.8)"); g.fillRect(0, TH - 260, PW, 260);
    });


    /* =========================================================
       還る道：川を下り、地平で空へ昇る
       ========================================================= */

    const TURN = 0.42;
    function way(s) {
        if (s < TURN) { const z = 1.5 * Math.pow(26.7, s / TURN), k = F / z; return [800, HZ + EYE * k, 2.15 * k]; }
        const k = (s - TURN) / (1 - TURN), n = Math.sin(Math.PI * k);
        return [800 + 205 * Math.sin(k * TAU * 1.15) * Math.pow(n, 0.8), lerp(HZ + 21, EDEN, Math.pow(k, 0.92)), 28 * (1 - k) + 112 * Math.pow(n, 1.3) * (1 - 0.5 * k) + 3];
    }
    const PATH = Array.from({ length: 181 }, (_, i) => way(i / 180));
    const strands = Array.from({ length: lite ? 9 : 15 }, (_, i) => { const u = -0.92 + 1.84 * i / (lite ? 8 : 14), p = new Path2D(); PATH.forEach(([x, y, w], k) => { if (k < 62) return; const q = u * Math.cos(k * 0.05 + i * 0.7) * 0.6 + u * 0.4; k === 62 ? p.moveTo(x + w * q, y) : p.lineTo(x + w * q, y); }); return p; });
    // 川の身：幅の違う帯を重ねて、縁をぼかす
    const body = Array.from({ length: 9 }, (_, n) => { const m = 0.22 + 0.115 * n, p = new Path2D(), a = PATH.slice(74); a.forEach(([x, y, w], i) => i ? p.lineTo(x - w * m, y) : p.moveTo(x - w * m, y)); a.slice().reverse().forEach(([x, y, w]) => p.lineTo(x + w * m, y)); p.closePath(); return p; });

    // 魂の光：青白い灯。尾をわずかに引く
    const wisp = sheet(64, 96, lite ? 1 : 1.5, (g) => { glow(g, 32, 60, 32, [150, 236, 240], 0.75); haze(g, 32, 40, 9, 36, [190, 250, 246], 0.6); g.fillStyle = "#f4ffff"; g.beginPath(); g.moveTo(32, 34); g.quadraticCurveTo(42, 56, 38, 65); g.quadraticCurveTo(32, 72, 26, 65); g.quadraticCurveTo(22, 56, 32, 34); g.fill(); });
    // 流される灯り：葉の器に、花と火
    const lamp = sheet(120, 120, lite ? 0.8 : 1.3, (g) => {
        glow(g, 60, 52, 58, [255, 190, 96], 0.7); haze(g, 60, 98, 30, 16, [255, 200, 110], 0.5);
        g.fillStyle = "#1d4a30"; g.beginPath(); g.moveTo(20, 70); g.quadraticCurveTo(28, 95, 60, 96); g.quadraticCurveTo(92, 95, 100, 70); g.quadraticCurveTo(60, 84, 20, 70); g.fill(); g.strokeStyle = "#5c9a62"; g.lineWidth = 1.6; g.stroke(); for (let i = 0; i < 5; i++) line(g, 60, 95, 30 + i * 15, 76, "rgba(140,200,130,0.5)", 1);
        const r = seeded(7); for (let i = 0; i < 15; i++) { const x = 28 + 64 * (i / 14), y = 74 + 5 * Math.sin(Math.PI * i / 14) - 4 * r(), c = [[246, 150, 40], [250, 206, 70], [226, 66, 70], [250, 226, 226]][i % 4]; for (let k = 0; k < 5; k++) { g.fillStyle = rgba(c, 1); g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 3, y + Math.sin(k * 1.26) * 2.2, 2.5, 0, TAU); g.fill(); } }
        g.fillStyle = "#8a4a28"; g.beginPath(); g.ellipse(60, 70, 13, 5, 0, 0, TAU); g.fill(); g.fillStyle = "#ffb648"; g.beginPath(); g.moveTo(60, 34); g.quadraticCurveTo(71, 54, 66, 65); g.quadraticCurveTo(60, 71, 54, 65); g.quadraticCurveTo(49, 54, 60, 34); g.fill(); g.fillStyle = "#fff6d2"; g.beginPath(); g.moveTo(60, 46); g.quadraticCurveTo(65, 58, 63, 65); g.quadraticCurveTo(60, 68, 57, 65); g.quadraticCurveTo(55, 58, 60, 46); g.fill();
    });
    const souls = (() => { const r = seeded(303); return Array.from({ length: lite ? 230 : 520 }, () => ({ p: r(), v: 0.006 + 0.007 * r(), u: (r() + r() - 1) * 0.95, w: r() * TAU, s: 0.6 + 0.9 * r() * r(), k: r() })).sort((a, b) => a.p - b.p); })();
    // 迷える魂：道から離れてさまよう
    const lost = (() => { const r = seeded(77); return Array.from({ length: lite ? 30 : 70 }, () => [r() * PW, 380 + r() * 1650, r() * TAU, 0.5 + r(), 30 + 90 * r()]); })();


    /* =========================================================
       作品の景色
       ========================================================= */

    const SCENES = {

        /* 死を生きる：都市と、その外に続く白い世界。翼と輪の印は作者のもの */
        wish: () => ST.stage("wish", () => { dirty = true; })
    };
    const plain = () => sheet(PW, PH, 0.6, (g) => { const r = seeded(12); g.fillStyle = vg(g, 0, PH, "#05161c", "#1a5c58"); g.fillRect(0, 0, PW, PH); for (let i = 0; i < 80; i++) haze(g, r() * PW, r() * PH, 100 + 260 * r(), 60 + 160 * r(), [90, 220, 200], 0.09); for (let i = 0; i < 110; i++) { const s = 20 + 80 * r() * r(); g.drawImage(wisp, r() * PW, r() * PH, s, s * 1.5); } });


    /* =========================================================
       描く
       ========================================================= */

    const works = WORKS.filter((w) => w.world === "soul");
    const art = {}, keyOf = (i) => SCENES[works[i].scene] ? works[i].scene : "plain";
    const paint = (i) => { const k = keyOf(i); return art[k] || (art[k] = SCENES[k] ? SCENES[k]() : plain()); };

    let W = 0, H = 0, R = null, sc = 1, dirty = true, mx = 0, my = 0, tx = 0, ty = 0, hot = -1, rise = 0, scroll = 0;
    const gems = works.map((_, i) => ({ i, x: 0, y: 0, h: 0 }));

    function resize() {
        W = window.innerWidth; H = window.innerHeight; R = ST.room(W, H); sc = Math.max(W / PW, H / PH) * 1.03;
        const d = RyuPace.fit(lite ? 1.25 : 1.5), tall = W < H * 0.9, n = works.length;
        canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
        // 一つなら川の真ん中に。増えたら川の両側へ、互い違いに並べる
        const per = tall ? 3 : 6, rows = Math.ceil(n / per);
        gems.forEach((g) => { const row = Math.floor(g.i / per), inRow = Math.min(per, n - row * per), c = (g.i % per) - (inRow - 1) / 2, cell = 0.4 / rows; g.h = H * Math.min(n === 1 ? (tall ? 0.08 : 0.105) : tall ? 0.062 : 0.088, cell * 0.36); g.bx = W / 2 + c * W * (tall ? 0.31 : 0.155); g.by = H * (n === 1 ? (tall ? 0.62 : 0.665) : 0.5 + cell * (row + 0.5) + ((g.i % per) % 2 ? 0.03 : 0)); });
        dirty = true;
    }

    const sprite = (im, x, y, w, h, a) => { ctx.globalAlpha = a; ctx.drawImage(im, x - w / 2, y - h * 0.62, w, h); };

    function world(t, any) {
        const e = rise, top = lerp(TH - PH, 0, e), oy = H / 2 - (top + PH / 2) * sc - my * 6, ox = W / 2 - 800 * sc - mx * 10;
        // 空：見えているところだけ貼る
        const k = sky.height / TH, vy = clamp((-oy) / sc, 0, TH - 10), vh = Math.min(TH - vy, H / sc + 2), vx = clamp(-ox / sc, 0, PW - 10), vw = Math.min(PW - vx, W / sc + 2);
        ctx.fillStyle = "#04100f"; ctx.fillRect(0, 0, W, H); ctx.drawImage(sky, vx * k, vy * k, vw * k, vh * k, ox + vx * sc, oy + vy * sc, vw * sc, vh * sc);
        ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.globalCompositeOperation = "lighter";
        const m = ctx.createLinearGradient(0, HZ + 20, 0, EDEN); m.addColorStop(0, "rgba(90,210,170,0.075)"); m.addColorStop(0.5, "rgba(56,160,140,0.055)"); m.addColorStop(0.88, "rgba(150,226,206,0.06)"); m.addColorStop(1, "rgba(255,255,255,0.12)"); ctx.fillStyle = m; body.forEach((p) => ctx.fill(p));
        strands.forEach((p, i) => { ctx.lineWidth = 1.1; ctx.strokeStyle = `rgba(150,244,208,${0.16 + 0.05 * Math.sin(t * 0.5 + i)})`; ctx.stroke(p); if (still()) return; ctx.setLineDash([46 + i * 6, 150 + i * 11]); ctx.lineDashOffset = -t * (46 + i * 3); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(206,255,234,0.5)"; ctx.stroke(p); ctx.setLineDash([]); });
        ctx.restore();
        const S = (x, y) => [ox + x * sc, oy + y * sc];
        lost.forEach(([x, y, p, v, a]) => { const q = S(x + Math.sin(t * 0.09 * v + p) * a, y + Math.cos(t * 0.07 * v + p * 2) * a * 0.6); if (q[1] < -40 || q[1] > H + 40) return; const s = (9 + 12 * v) * sc; sprite(wisp, q[0], q[1], s, s * 1.5, 0.3 + 0.25 * Math.sin(t * 0.6 * v + p)); });
        // 遠いものから：川の上では灯りとして、空では魂として
        for (let i = 0; i < souls.length; i++) souls[i].q = fr(souls[i].p + t * souls[i].v);
        souls.sort((a, b) => b.q - a.q).forEach((o) => {
            const [x, y, w] = way(o.q), q = S(x + w * (o.u + 0.06 * Math.sin(t * 0.7 + o.w)), y); if (q[1] < -60 || q[1] > H + 90) return;
            const wat = o.q < TURN, lampy = wat && o.k < 0.6, s = (wat ? w * (lampy ? 0.15 : 0.085) + 3 : 7 + w * 0.13) * o.s * sc, a = band(o.q, 0, 0.03) * (1 - band(o.q, 0.965, 1)) * (0.72 + 0.28 * Math.sin(t * 1.3 + o.w));
            if (lampy) { const f = 1 - band(o.q, TURN - 0.06, TURN); sprite(lamp, q[0], q[1] + Math.sin(t * 0.9 + o.w) * s * 0.03, s, s, a * f); if (f < 1) sprite(wisp, q[0], q[1], s, s * 1.5, a * (1 - f)); }
            else sprite(wisp, q[0], q[1], s, s * 1.5, a);
        });
        ctx.globalAlpha = 1;
    }

    /* ---------- 魂の靄：縁のほどけた、丸い光 ---------- */

    // 丸く抜くための型。縁は小さな靄を重ねて、輪郭を決めない
    const puff = (g, x, y, q, c, a) => { const m = g.createRadialGradient(x, y, 0, x, y, q); m.addColorStop(0, rgba(c, a)); m.addColorStop(0.5, rgba(c, a * 0.45)); m.addColorStop(1, rgba(c, 0)); g.fillStyle = m; g.fillRect(x - q, y - q, q * 2, q * 2); };
    const veil = sheet(400, 400, 1, (g) => { const r = seeded(83), m = g.createRadialGradient(200, 200, 60, 200, 200, 158); m.addColorStop(0, "#fff"); m.addColorStop(0.45, "rgba(255,255,255,0.8)"); m.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = m; g.fillRect(0, 0, 400, 400); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * 0.3, d = 96 + 38 * r(); puff(g, 200 + Math.cos(a) * d, 200 + Math.sin(a) * d, 30 + 34 * r(), [255, 255, 255], 0.5); } });
    // 縁をめぐる靄（二枚を逆向きに回す）
    const smoke = [5, 9].map((sd) => sheet(400, 400, 1, (g) => { const r = seeded(sd * 131); for (let i = 0; i < 44; i++) { const a = r() * TAU, d = 104 + 52 * r() * r() + 10 * Math.sin(a * 3 + sd), q = 20 + 40 * r(); puff(g, 200 + Math.cos(a) * d, 200 + Math.sin(a) * d, Math.min(q, 198 - d), r() < 0.75 ? [104, 206, 190] : [196, 246, 236], 0.15); } }));
    const tmp = document.createElement("canvas"), tg = tmp.getContext("2d");

    function gem(g, t) {
        // 川の上に浮いているので、視点が昇ると川といっしょに下へ離れていく
        const o = ST.open(g.i), river = (TH - PH) * rise * sc, q0 = g.h * 0.86; g.x = g.bx - mx * 10 * (1 - o); g.y = g.by + river * (1 - o) + Math.sin(t * 0.7 + g.i * 2) * 5;
        if (!o && g.y > H + g.h * 2) { ST.place(g.i, -999, -999); return; }
        const sl = still() ? 0 : t, hv = hot === g.i && !o ? 1.08 : 1, br = 1 + 0.025 * Math.sin(sl * 0.9 + g.i), x = lerp(g.x, R.x, o), y = lerp(g.y, R.y, o);
        // 閉じているときは丸、開くと画面いっぱいの靄の窓
        const h = lerp(q0 * hv * br, R.h * (R.tall ? 0.82 : 0.8), o), w = lerp(q0 * hv * br, R.w * (R.tall ? 0.86 : 0.74), o);
        ST.place(g.i, g.x, g.y + q0 + 6);
        const ring = (im, a, k, al) => { ctx.save(); ctx.globalAlpha = al; ctx.scale(w * k / 150, h * k / 150); ctx.rotate(a); ctx.drawImage(im, -200, -200); ctx.restore(); };
        ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = "lighter";
        haze(ctx, 0, 0, w * 1.9, h * 1.9, [70, 190, 172], 0.26 * (1 - o * 0.6));
        if (o < 0.5) for (let i = 0; i < 7; i++) { const p = fr(t * 0.2 + i / 7), s = g.h * (0.7 - 0.38 * p); ctx.globalAlpha = (1 - o * 2) * Math.sin(Math.PI * p) * 0.45; ctx.drawImage(wisp, Math.sin(i * 2.4 + t * 0.6) * w * 0.6 * (1 - p) - s / 2, -h * (0.3 + 1.2 * p) - s * 0.7, s, s * 1.5); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";

        // 景色を別の紙に描き、靄の型で丸く抜いてから貼る
        const vw = Math.min(w * 1.34, W), vh = Math.min(h * 1.34, H), d = Math.min(ctx.getTransform().a, Math.sqrt(1.5e6 / (4 * vw * vh))), tw = Math.ceil(vw * 2 * d), th = Math.ceil(vh * 2 * d);
        if (tmp.width !== tw || tmp.height !== th) { tmp.width = tw; tmp.height = th; } else { tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = "source-over"; tg.globalAlpha = 1; tg.clearRect(0, 0, tw, th); }
        tg.setTransform(d, 0, 0, d, tw / 2, th / 2);
        const im = paint(g.i), s = lerp(Math.max(2 * h / PH, 2 * w / PW) * 1.3, Math.max(R.w / PW, R.h / PH) * (1.14 + 0.03 * Math.sin(sl * 0.11)), o), iw = PW * s, ih = PH * s;
        const lx = o * Math.max(0, iw - R.w) / 2 * 0.85 * clamp(-mx + ST.sway * Math.sin(sl * 0.16), -1, 1), ly = o * Math.max(0, ih - R.h) / 2 * 0.85 * clamp(-my + 0.3 * Math.sin(sl * 0.17 + 1), -1, 1);
        if (im.look) im.look(mx, my, sl, o);
        tg.drawImage(im, -iw / 2 + lx + (R.x - x) * o, -ih / 2 + ly + (R.y - y) * o, iw, ih);
        if (o > 0.4) { tg.save(); ST.life(tg, keyOf(g.i), t, { x: -R.w / 2 - 30, y: -R.h / 2, w: R.w + 60, h: R.h, cx: lx, cy: ly + ih * 0.02 }, band(o, 0.4, 1)); tg.restore(); }
        if (o < 1) { tg.globalAlpha = 1 - o; tg.fillStyle = "rgba(60,170,158,0.24)"; tg.fillRect(-w * 2, -h * 2, w * 4, h * 4); tg.globalAlpha = 1; }
        tg.globalCompositeOperation = "destination-in"; tg.scale(w / 150, h / 150); tg.rotate(sl * 0.05 + g.i); tg.drawImage(veil, -200, -200);
        tg.globalCompositeOperation = "source-over";
        ctx.drawImage(tmp, -tw / 2 / d, -th / 2 / d, tw / d, th / d);

        ring(smoke[0], sl * 0.09 + g.i, 1.04, lerp(0.75, 0.3, o)); ring(smoke[1], -sl * 0.06, 1.14, lerp(0.6, 0.25, o));
        ctx.restore();
    }

    function draw(t) {
        const any = Math.max(0, ...gems.map((g) => ST.open(g.i))), show = 1 - any;
        world(t, any);
        if (any > 0.02) { ctx.fillStyle = `rgba(2,12,14,${0.5 * any})`; ctx.fillRect(0, 0, W, H); }
        // 文字の後ろをやわらげる
        const h0 = show * (1 - band(scroll / H, 0.15, 0.6)); if (h0 > 0.02) haze(ctx, W / 2, H * 0.25, Math.min(W * 0.85, 620), H * 0.3, [2, 14, 18], 0.85 * h0);
        const l0 = show * band(scroll / H, 0.45, 0.85); if (l0 > 0.02) haze(ctx, W / 2, H * lerp(0.5, 0.72, band(rise, 0.6, 1)), Math.min(W * 0.95, 560), H * 0.38, [3, 12, 16], 0.78 * l0);
        const f = ctx.createLinearGradient(0, H * 0.75, 0, H); f.addColorStop(0, "rgba(2,12,14,0)"); f.addColorStop(1, `rgba(2,12,14,${0.8 * any})`); ctx.fillStyle = f; ctx.fillRect(0, H * 0.75, W, H * 0.25);
        gems.slice().sort((a, b) => ST.open(a.i) - ST.open(b.i)).forEach((g) => gem(g, t));
    }

    const gates = [...document.querySelectorAll("#stage-gates button")];
    const hit = (e) => { if (ST.sel >= 0 || e.target.closest("a, button, aside, input, dialog, .ryu-tuning")) return -1; const g = gems.find((v) => Math.hypot(e.clientX - v.x, e.clientY - v.y) < Math.max(34, v.h * 0.95)); return g ? g.i : -1; };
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
        ST.changed = false; last = now; scroll = y; rise = clamp(y / Math.max(1, root.scrollHeight - H), 0, 1); rise = rise * rise * (3 - 2 * rise) * 0.5 + rise * 0.5;
        dirty = ST.tick(now, works.length);
        if (still()) { mx = my = 0; } else { mx += (tx - mx) * 0.05; my += (ty - my) * 0.05; }
        draw(still() ? 0 : now * 0.001);
    }
    window.addEventListener("resize", resize);
    resize(); setTimeout(() => { works.forEach((_, i) => paint(i)); dirty = true; }, 30); requestAnimationFrame(frame);

})();
