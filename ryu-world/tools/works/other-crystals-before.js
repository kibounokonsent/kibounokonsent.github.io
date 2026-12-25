/* =========================================================
   龍の世界 / その他の世界 ― 宇宙に浮かぶ結晶
   ---------------------------------------------------------
   結晶のひとつひとつが、独立した世界。色も大きさも違う。
   結晶を押すと近づき、景色と説明が開く。作品が増えると、結晶の置き場所は自動で決まる。

   ・作品の景色は works.js の scene で選ぶ：
     "garando" 荒れた伽藍 / "tower" 天界と魔界をつなぐ塔 / "yomi" 白い道と彼岸花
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

        /* 伽藍堂：古紙の色の空の下、荒れて空になった寺。瘴気が石段を這う */
        garando() {
            return painting((g) => {
                const r = seeded(17), paper = [206, 178, 128], ink = [30, 24, 22], mia = [84, 52, 104];
                g.fillStyle = vg(g, 0, 760, "#4b3a30", "#8d7150", "#cdb07c", "#dcc596"); g.fillRect(0, 0, PW, PH);
                for (let i = 0; i < 420; i++) haze(g, r() * PW, r() * 700, 20 + 90 * r(), 8 + 30 * r(), r() < 0.5 ? [90, 66, 44] : [240, 220, 170], 0.05);
                glow(g, 800, 250, 420, [250, 232, 186], 0.5); g.fillStyle = "rgba(248,234,200,0.85)"; g.beginPath(); g.arc(800, 236, 92, 0, TAU); g.fill();
                // 墨で描いたような山
                [[3, 560, 170, 0.22], [5, 640, 150, 0.42], [8, 720, 110, 0.62]].forEach(([s, y, a, d]) => { const q = seeded(s * 31), o = [0, 1, 2, 3, 4].map((i) => [q() * TAU, Math.pow(2, i) / 620, Math.pow(0.5, i)]); g.beginPath(); g.moveTo(0, PH); for (let x = 0; x <= PW; x += 4) { let v = 0; o.forEach(([p, f, k]) => { v += (1 - Math.abs(Math.sin(x * f * Math.PI + p))) * k; }); g.lineTo(x, y - a * v); } g.lineTo(PW, PH); g.fillStyle = vg(g, y - a * 1.6, y + 40, rgba(mix(paper, ink, d), 1), rgba(mix(paper, ink, d * 0.25), 1)); g.fill(); for (let i = 0; i < 9; i++) haze(g, r() * PW, y + 10, 260, 34, paper, 0.3); });

                // 反った軒の屋根：w 軒の半幅 / rw 棟の半幅 / h 高さ
                const roof = (cx, ey, w, rw, h, c, lift) => {
                    const pth = () => { g.beginPath(); g.moveTo(cx - w, ey - lift); g.quadraticCurveTo(cx - w * 0.6, ey, cx, ey); g.quadraticCurveTo(cx + w * 0.6, ey, cx + w, ey - lift); g.quadraticCurveTo(cx + lerp(rw, w, 0.42), ey - h * 0.42, cx + rw, ey - h); g.lineTo(cx - rw, ey - h); g.quadraticCurveTo(cx - lerp(rw, w, 0.42), ey - h * 0.42, cx - w, ey - lift); };
                    g.save(); g.translate(0, h * 0.08 + 2); pth(); g.fillStyle = rgba(mix(c, [0, 0, 0], 0.55), 1); g.fill(); g.restore();
                    pth(); g.fillStyle = vg(g, ey - h, ey, rgba(mix(c, paper, 0.34), 1), rgba(c, 1)); g.fill();
                    g.save(); g.clip(); const n = Math.round(w / 7); for (let i = -n; i <= n; i++) { const t = i / n, x0 = cx + rw * t, x1 = cx + w * t, y1 = ey - lift * t * t; g.strokeStyle = i % 2 ? "rgba(16,12,12,0.5)" : "rgba(214,186,136,0.17)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, ey - h); g.quadraticCurveTo(lerp(x0, x1, 0.42), ey - h * 0.42, x1, y1 + 2); g.stroke(); } g.restore();
                    g.strokeStyle = rgba(mix(c, [0, 0, 0], 0.4), 1); g.lineWidth = Math.max(3, h * 0.1); g.beginPath(); g.moveTo(cx - rw - 2, ey - h); g.lineTo(cx + rw + 2, ey - h); g.stroke();
                };
                // 五重塔：上の層ほど小さく。頂に相輪
                const tower = (cx, by, w, c, d) => {
                    const C = (k) => mix(k, paper, d); let y = by;
                    for (let i = 0; i < 5; i++) {
                        const s = 1 - 0.095 * i, bw = w * 0.52 * s, bh = w * (i ? 0.4 : 0.56) * s;
                        g.fillStyle = vg(g, y - bh, y, rgba(C([26, 18, 16]), 1), rgba(C([74, 52, 40]), 1)); g.fillRect(cx - bw, y - bh, bw * 2, bh);
                        for (let k = 0; k <= 3; k++) line(g, cx - bw + bw * 2 * k / 3, y, cx - bw + bw * 2 * k / 3, y - bh, rgba(C([102, 66, 48]), 1), w * 0.035);
                        g.fillStyle = rgba(C([14, 10, 10]), 1); g.fillRect(cx - bw * 0.26, y - bh * 0.72, bw * 0.52, bh * 0.72);
                        if (i) { for (const yy of [0.12, 0.25]) line(g, cx - bw * 1.28, y - bh * yy, cx + bw * 1.28, y - bh * yy, rgba(C([110, 72, 50]), 1), w * 0.02); for (let k = 0; k <= 10; k++) line(g, cx - bw * 1.28 + bw * 0.256 * k, y - bh * 0.25, cx - bw * 1.28 + bw * 0.256 * k, y, rgba(C([92, 60, 44]), 1), w * 0.013); }
                        // 組物：軒を支える段々
                        for (let k = 0; k < 3; k++) { g.fillStyle = rgba(C(mix([104, 70, 50], [40, 28, 24], k % 2 ? 0.7 : 0)), 1); const e = bw * (1.06 + 0.17 * k); g.fillRect(cx - e, y - bh - w * 0.036 * (k + 1), e * 2, w * 0.034); }
                        y -= bh + w * 0.09; roof(cx, y + w * 0.05, w * s, i === 4 ? w * 0.05 : w * 0.45 * s, w * (i === 4 ? 0.34 : 0.2) * s, C(c), w * 0.1 * s); y -= w * (i === 4 ? 0.29 : 0.13) * s;
                    }
                    line(g, cx, y, cx, y - w * 0.92, rgba(C([58, 46, 36]), 1), w * 0.03); for (let k = 0; k < 9; k++) { const yy = y - w * (0.16 + 0.062 * k), e = w * lerp(0.12, 0.066, k / 8); g.strokeStyle = rgba(C([74, 58, 42]), 1); g.lineWidth = w * 0.022; g.beginPath(); g.ellipse(cx, yy, e, e * 0.2, 0, 0, TAU); g.stroke(); } glow(g, cx, y - w * 0.93, w * 0.12, [240, 214, 150], 0.4); g.fillStyle = rgba(C([84, 66, 46]), 1); g.beginPath(); g.arc(cx, y - w * 0.93, w * 0.03, 0, TAU); g.fill();
                };
                tower(1120, 734, 118, [52, 44, 44], 0.2);
                for (let i = 0; i < 10; i++) haze(g, 880 + r() * 620, 716 + r() * 30, 220, 42, paper, 0.26);

                // 枯れた松
                const br = (x, y, l, a, w, d) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; g.strokeStyle = rgba(ink, 1); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.5) * l * 0.5, y + Math.sin(a + 0.5) * l * 0.5, ex, ey); g.stroke(); if (!d) return; br(ex, ey, l * lerp(0.6, 0.85, r()), a - lerp(0.2, 0.9, r()), w * 0.66, d - 1); br(ex, ey, l * lerp(0.5, 0.8, r()), a + lerp(0.2, 0.9, r()), w * 0.58, d - 1); };
                br(395, 850, 120, -1.35, 25, 7); br(1310, 850, 92, -1.9, 17, 6);

                // 本堂：扉は開いたまま、中はがらんどう
                const bx = 720, by = 772, hw = 238;
                g.fillStyle = vg(g, by, by + 60, "#6b5a46", "#2c2420"); g.fillRect(bx - hw - 42, by, hw * 2 + 84, 48); for (let i = 0; i < 22; i++) line(g, bx - hw - 42 + i * 26, by + (i % 2) * 24, bx - hw - 42 + i * 26, by + 24 + (i % 2) * 24, "rgba(20,14,12,0.5)", 1.4); line(g, bx - hw - 42, by + 24, bx + hw + 42, by + 24, "rgba(20,14,12,0.5)", 1.4);
                g.fillStyle = vg(g, by - 150, by, "#17100f", "#3c2a22"); g.fillRect(bx - hw, by - 150, hw * 2, 150);
                for (let i = 0; i < 7; i++) { const x0 = bx - hw + hw * 2 * i / 7, x1 = x0 + hw * 2 / 7; if (i > 1 && i < 5) { g.fillStyle = "#070506"; g.fillRect(x0, by - 134, x1 - x0, 134); } else { g.fillStyle = rgba([112, 90, 64], 0.55); g.fillRect(x0 + 6, by - 128, x1 - x0 - 12, 86); for (let k = 0; k < 6; k++) { line(g, x0 + 6 + (x1 - x0 - 12) * k / 5, by - 128, x0 + 6 + (x1 - x0 - 12) * k / 5, by - 42, "#231814", 2); } for (let k = 0; k < 5; k++) line(g, x0 + 6, by - 128 + 86 * k / 4, x1 - 6, by - 128 + 86 * k / 4, "#231814", 2); if (r() < 0.8) { g.fillStyle = "#0b0808"; g.fillRect(x0 + 6 + 22 * r(), by - 128 + 40 * r(), 22, 26); } } }
                for (let i = 0; i <= 7; i++) line(g, bx - hw + hw * 2 * i / 7, by, bx - hw + hw * 2 * i / 7, by - 150, "#6e4a38", 11);
                for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? "#2a1c18" : "#74503c"; const e = hw + 10 + 14 * k; g.fillRect(bx - e, by - 158 - 9 * k, e * 2, 9); }
                roof(bx, by - 166, hw + 96, hw * 0.62, 118, [48, 42, 44], 38);
                poly(g, [[bx - hw * 0.64, by - 282], [bx - hw * 0.3, by - 340], [bx + hw * 0.3, by - 340], [bx + hw * 0.64, by - 282]], "#2b2528"); roof(bx, by - 280, hw * 0.78, hw * 0.5, 74, [54, 47, 48], 18);
                for (const s of [-1, 1]) { g.fillStyle = "#241d1f"; g.beginPath(); g.moveTo(bx + s * hw * 0.48, by - 350); g.lineTo(bx + s * (hw * 0.48 + 22), by - 378); g.lineTo(bx + s * (hw * 0.48 + 14), by - 348); g.fill(); }
                // 破れた屋根
                [[-150, -214, 34], [96, -250, 24], [176, -196, 26]].forEach(([x, y, s]) => { const p = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; p.push([bx + x + Math.cos(a) * s * (0.6 + 0.6 * r()), by + y + Math.sin(a) * s * 0.5 * (0.6 + 0.6 * r())]); } poly(g, p, "#0c0909"); line(g, bx + x - s * 0.7, by + y, bx + x + s * 0.7, by + y - 6, "#4c372c", 3); line(g, bx + x - 4, by + y - s * 0.4, bx + x + 4, by + y + s * 0.4, "#4c372c", 3); });
                // 切れた注連縄と紙垂
                g.strokeStyle = "#b49a68"; g.lineWidth = 9; g.beginPath(); g.moveTo(bx - 104, by - 138); g.quadraticCurveTo(bx - 40, by - 96, bx + 26, by - 118); g.stroke(); g.beginPath(); g.moveTo(bx + 104, by - 138); g.quadraticCurveTo(bx + 90, by - 80, bx + 96, by - 42); g.stroke(); [[-74, -118], [-26, -106], [94, -66]].forEach(([x, y]) => { poly(g, [[bx + x, by + y], [bx + x + 11, by + y + 4], [bx + x + 4, by + y + 16], [bx + x + 15, by + y + 20], [bx + x + 5, by + y + 40], [bx + x + 7, by + y + 24], [bx + x - 4, by + y + 20]], "#ece0c0"); });

                // 石段と参道、欠けた灯籠
                g.fillStyle = vg(g, 812, PH, "#4a3c30", "#120e10"); g.fillRect(0, 816, PW, PH);
                for (let i = 0; i < 5; i++) { const y = by + 6 + i * 11, e = 74 + i * 9; g.fillStyle = i % 2 ? "#7a6850" : "#8d785c"; g.fillRect(bx - e, y, e * 2, 11); g.fillStyle = "rgba(20,14,12,0.55)"; g.fillRect(bx - e, y + 8, e * 2, 3); }
                for (let i = 0; i < 17; i++) { const t = Math.pow(i / 17, 1.5), t1 = Math.pow((i + 0.9) / 17, 1.5), y0 = 828 + 180 * t, y1 = 828 + 180 * t1, e0 = 108 + 230 * t, e1 = 108 + 230 * t1; for (let k = 0; k < 5; k++) { const a = -1 + 2 * k / 5, b = -1 + 2 * (k + 0.94) / 5; poly(g, [[bx + e0 * a, y0], [bx + e0 * b, y0], [bx + e1 * b, y1], [bx + e1 * a, y1]], rgba(mix([112, 94, 72], [40, 33, 32], clamp(t * 0.7 + 0.35 * r(), 0, 1)), 1)); } }
                [[520, 868, 1], [930, 868, 1]].forEach(([x, y], n) => { const c = "#3b3230", l = "#6d5b48"; g.fillStyle = c; g.fillRect(x - 24, y - 12, 48, 14); g.fillRect(x - 9, y - 78, 18, 68); g.fillStyle = l; g.fillRect(x - 9, y - 78, 5, 68); g.fillStyle = c; g.fillRect(x - 21, y - 88, 42, 11); if (n) { g.fillRect(x - 16, y - 120, 32, 32); g.fillStyle = "#0c090a"; g.fillRect(x - 9, y - 113, 18, 19); poly(g, [[x - 36, y - 116], [x - 12, y - 142], [x + 12, y - 142], [x + 36, y - 116]], c); g.fillStyle = l; g.fillRect(x - 12, y - 143, 24, 3); } else poly(g, [[x + 22, y - 6], [x + 58, y - 26], [x + 74, y - 2], [x + 34, y + 4]], c); });
                for (let i = 0; i < 900; i++) { const x = r() * PW, t = r(), y = 824 + t * 176, d = Math.abs(x - bx); if (d < 112 + 230 * t) continue; const h = (12 + 34 * t) * (0.5 + r()), s = (r() - 0.5) * h; g.strokeStyle = rgba(mix([124, 100, 64], [26, 20, 20], 0.3 + 0.7 * r()), 0.9); g.lineWidth = 1 + t; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - h * 0.6, x + s, y - h); g.stroke(); }
                // 瘴気：地を這い、堂の口から漏れ、細く巻き上がる
                for (let i = 0; i < 70; i++) { const x = bx + (r() - 0.5) * 1250; haze(g, x, 812 + 120 * r(), 90 + 190 * r(), 18 + 28 * r(), mix(mia, [30, 16, 42], r()), 0.3); }
                for (let i = 0; i < 24; i++) haze(g, bx + (r() - 0.5) * 220, by - 20 - 60 * r(), 70, 32, mia, 0.3);
                for (let n = 0; n < 9; n++) { let x = 340 + 120 * n + 40 * r(), y = 838, a = -1.5; for (let i = 0; i < 80; i++) { const t = i / 80; a += Math.sin(i * 0.13 + n * 2) * 0.09; x += Math.cos(a) * 5; y += Math.sin(a) * 4.6; haze(g, x, y, 24 - 14 * t, 20 - 12 * t, mia, 0.17 * (1 - t)); } }
                for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(28,20,22,${0.3 + 0.5 * r()})`; const s = 1 + 3 * r(); g.fillRect(200 + r() * 1200, 260 + r() * 560, s, s); }
                // 古い紙のしみ
                const v = g.createRadialGradient(800, 480, 380, 800, 520, 1000); v.addColorStop(0, "rgba(40,22,12,0)"); v.addColorStop(1, "rgba(28,14,10,0.75)"); g.fillStyle = v; g.fillRect(0, 0, PW, PH);
            });
        },

        /* 魔天楼：人の世を貫く塔。上は白い天界の門へ、下は黒い魔界の門へ */
        tower() {
            return painting((g) => {
                const r = seeded(23), X = 800, M = 478;
                g.fillStyle = vg(g, 0, PH, [0, "#fffdf4"], [0.12, "#f7ecd0"], [0.26, "#c9b9a8"], [0.38, "#6d6880"], [0.47, "#2c2738"], [0.57, "#1c0d13"], [0.85, "#0b0406"], [1, "#050203"]); g.fillRect(0, 0, PW, PH);
                // 天界の光
                glow(g, X, 60, 700, [255, 252, 236], 0.95); g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const a = Math.PI / 2 + (r() - 0.5) * 2.3, l = 560 + 220 * r(), w = 0.012 + 0.03 * r(); poly(g, [[X, 40], [X + Math.cos(a - w) * l, 40 + Math.sin(a - w) * l], [X + Math.cos(a + w) * l, 40 + Math.sin(a + w) * l]], vg(g, 40, 600, "rgba(255,240,200,0.16)", "rgba(255,230,190,0)")); } g.restore();
                const cloud = (y, n, c1, c2, sp) => { for (let i = 0; i < n; i++) { const x = r() * PW, s = lerp(40, 110, r()), yy = y + (r() - 0.5) * sp; const m = g.createRadialGradient(x - s * 0.2, yy - s * 0.35, s * 0.1, x, yy, s); m.addColorStop(0, rgba(c1, 0.6)); m.addColorStop(0.6, rgba(c2, 0.3)); m.addColorStop(1, rgba(c2, 0)); g.fillStyle = m; g.fillRect(x - s, yy - s, s * 2, s * 2); } };
                cloud(256, 70, [255, 250, 236], [214, 200, 196], 60);

                // 人の世：塔の足もとに広がる街
                for (let L = 0; L < 4; L++) { const c = mix([134, 122, 136], [22, 18, 28], L / 3.2); let x = -20; while (x < PW) { const w = 16 + 34 * r(), near = Math.exp(-Math.pow((x - X) / 420, 2)), h = (24 + 70 * r()) * (0.5 + near * 0.9) + L * 4, y = M - 12 + L * 12; g.fillStyle = rgba(c, 1); g.fillRect(x, y - h, w + 1, h + 40); const k = r(); if (k < 0.3) poly(g, [[x, y - h], [x + w / 2, y - h - w * (0.8 + r())], [x + w, y - h]], rgba(c, 1)); else if (k < 0.42) { g.fillRect(x + w / 2 - 1, y - h - 26, 2, 26); g.fillRect(x + w / 2 - 6, y - h - 19, 12, 2); } if (L > 0) for (let i = 0; i < h * w / 190; i++) if (r() < 0.55) { g.fillStyle = `rgba(255,${190 + 40 * r()},130,${0.3 + 0.6 * r()})`; g.fillRect(x + 3 + r() * (w - 7), y - h + 5 + r() * (h - 8), 2, 3); } x += w; } }
                // 街の下は、崩れた岩が逆さに垂れる
                g.beginPath(); g.moveTo(0, M + 30); g.lineTo(PW, M + 30); for (let x = PW; x >= 0; x -= 14) { const n = Math.exp(-Math.pow((x - X) / 520, 2)); g.lineTo(x, M + 46 + (20 + 78 * n) * (0.25 + r() * 0.9)); } g.closePath(); g.fillStyle = vg(g, M + 30, M + 150, "#1d1620", "#0b0508"); g.fill();
                glow(g, X, 760, 620, [170, 18, 20], 0.62); glow(g, X, 700, 270, [240, 56, 30], 0.42);

                // 塔：尖塔のように段をかさねる。dir -1 で昇り、+1 で潜る
                const spire = (dir, tiers, y0, light) => {
                    const st = (k) => dir < 0 ? mix([92, 82, 92], [255, 250, 236], Math.pow(k, 0.9)) : mix([44, 32, 40], [16, 8, 11], k), dk = (k) => dir < 0 ? mix([44, 38, 50], [206, 188, 160], k) : mix([18, 12, 16], [4, 2, 3], k), W = light;
                    let y = y0; tiers.forEach(([w, h], i) => {
                        const k = i / (tiers.length - 1), nx = tiers[i + 1] ? tiers[i + 1][0] : w * 0.2, y1 = y + dir * h, hg = g.createLinearGradient(X - w, 0, X + w, 0); hg.addColorStop(0, rgba(dk(k), 1)); hg.addColorStop(0.3, rgba(st(k), 1)); hg.addColorStop(0.55, rgba(mix(st(k), dk(k), 0.25), 1)); hg.addColorStop(1, rgba(dk(k), 1));
                        // 飛び梁と小尖塔
                        for (const s of [-1, 1]) { const px = X + s * w * 1.5; if (w > 24) { g.strokeStyle = rgba(mix(st(k), dk(k), 0.5), 1); for (const o of [0, 0.3]) { g.lineWidth = w * 0.09; g.beginPath(); g.moveTo(px, y + dir * h * (0.22 + o)); g.quadraticCurveTo(X + s * w * 1.18, y + dir * h * (0.36 + o), X + s * w * 0.98, y + dir * h * (0.62 + o)); g.stroke(); } g.fillStyle = rgba(mix(st(k), dk(k), s > 0 ? 0.75 : 0.25), 1); g.fillRect(px - w * 0.1, Math.min(y, y + dir * h * 0.66), w * 0.2, h * 0.66); poly(g, [[px - w * 0.13, y + dir * h * 0.65], [px, y + dir * h * 1.05], [px + w * 0.13, y + dir * h * 0.65]], rgba(mix(st(k), dk(k), 0.4), 1)); } const c = X + s * w * 0.92; g.fillStyle = rgba(mix(st(k), dk(k), s > 0 ? 0.8 : 0.1), 1); g.fillRect(c - w * 0.09, Math.min(y, y1), w * 0.18, h); poly(g, [[c - w * 0.12, y1], [c, y1 + dir * w * 0.62], [c + w * 0.12, y1]], g.fillStyle); }
                        poly(g, [[X - w, y], [X + w, y], [X + lerp(w, nx, 0.35), y1], [X - lerp(w, nx, 0.35), y1]], hg);
                        // 尖頭アーチの窓を縦に連ねる
                        const n = Math.max(1, Math.round(w / 15)), rows = Math.max(1, Math.round(h / 44)); for (let b = 0; b < rows; b++) for (let j = 0; j < n; j++) { const ww = w * 1.56 / n, wx = X - w * 0.78 + ww * (j + 0.5), hh = h / rows * 0.7, yb = y + dir * (h / rows) * (b + 0.14), yt = yb + dir * hh; g.beginPath(); g.moveTo(wx - ww * 0.3, yb); g.lineTo(wx - ww * 0.3, yb + dir * hh * 0.62); g.quadraticCurveTo(wx - ww * 0.26, yb + dir * hh * 0.86, wx, yt); g.quadraticCurveTo(wx + ww * 0.26, yb + dir * hh * 0.86, wx + ww * 0.3, yb + dir * hh * 0.62); g.lineTo(wx + ww * 0.3, yb); g.closePath(); g.fillStyle = r() < (dir < 0 ? 0.62 : 0.45) ? rgba(W, 0.55 + 0.45 * r()) : rgba(mix(dk(k), [0, 0, 0], 0.4), 1); g.fill(); line(g, wx, yb, wx, yt, rgba(dk(k), 0.9), Math.max(0.7, ww * 0.06)); }
                        line(g, X - w * 1.02, y1, X + w * 1.02, y1, rgba(mix(st(k), [255, 255, 255], dir < 0 ? 0.3 : 0.06), 1), Math.max(1.6, w * 0.06)); y = y1;
                    }); return y;
                };
                const ty = spire(-1, [[74, 78], [60, 73], [48, 66], [38, 56], [28, 46], [19, 34]], M + 10, [255, 214, 140]);
                const by = spire(1, [[70, 70], [57, 62], [45, 56], [33, 48], [22, 38]], M + 40, [226, 46, 34]);
                cloud(M + 6, 26, [150, 136, 150], [60, 52, 70], 26);
                // 門：同じ形で、白と黒
                const gate = (y, s, w, h, fill, edge) => { const p = () => { g.beginPath(); g.moveTo(X - w, y); g.lineTo(X - w, y + s * h * 0.55); g.quadraticCurveTo(X - w * 0.9, y + s * h * 0.84, X, y + s * h); g.quadraticCurveTo(X + w * 0.9, y + s * h * 0.84, X + w, y + s * h * 0.55); g.lineTo(X + w, y); g.closePath(); }; glow(g, X, y + s * h * 0.5, h * 2, edge, 0.75); p(); g.fillStyle = fill; g.fill(); g.strokeStyle = rgba(edge, 1); g.lineWidth = 3; g.stroke(); line(g, X, y, X, y + s * h, rgba(edge, 0.9), 1.4); };
                gate(ty + 6, -1, 34, 104, "#ffffff", [232, 206, 146]); gate(by - 4, 1, 30, 92, "#020001", [206, 34, 28]);
                cloud(150, 30, [255, 255, 250], [255, 244, 222], 120);
                // 羽根がわずかに舞い、下では火の粉が昇る
                for (let i = 0; i < 26; i++) { const x = X + (r() - 0.5) * 900, y = 90 + r() * 420, a = r() * TAU, s = 6 + 9 * r(); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(255,255,255,0.92)"; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.5, s, 0); g.quadraticCurveTo(0, s * 0.36, -s, 0); g.fill(); line(g, -s * 1.3, 0, s * 0.8, 0, "rgba(190,170,140,0.6)", 0.7); g.restore(); }
                for (let i = 0; i < 160; i++) { const x = X + (r() - 0.5) * 1000, y = 600 + r() * 360, s = 0.7 + 1.8 * Math.pow(r(), 3); g.fillStyle = `rgba(255,${60 + 90 * r()},40,${0.25 + 0.6 * r()})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
            });
        },

        /* 黄泉に懺悔を：闇のなかを延びる白い道。両側に彼岸花、行く手に注連縄を張った二本の石柱 */
        yomi() {
            return painting((g) => {
                const r = seeded(61), X = 800, HZ = 470, F = 700, P = (x, y, z) => [X + x * F / z, HZ + (1.5 - y) * F / z];
                g.fillStyle = vg(g, 0, 560, "#05060d", "#10131f", "#2a2c3e", "#5a5564"); g.fillRect(0, 0, PW, PH);
                for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(230,230,250,${0.15 + 0.5 * r()})`; const s = 0.6 + 1.3 * Math.pow(r(), 4); g.fillRect(r() * PW, r() * 380, s, s); }
                glow(g, X, 330, 430, [226, 222, 232], 0.42); const mg = g.createRadialGradient(X - 30, 300, 10, X, 330, 132); mg.addColorStop(0, "#fbf8f4"); mg.addColorStop(1, "#cfc8d2"); g.fillStyle = mg; g.beginPath(); g.arc(X, 330, 128, 0, TAU); g.fill(); for (let i = 0; i < 12; i++) haze(g, X + (r() - 0.5) * 180, 330 + (r() - 0.5) * 170, 20 + 34 * r(), 12 + 22 * r(), [170, 162, 178], 0.24);
                for (let i = 0; i < 26; i++) haze(g, X + (r() - 0.5) * 1300, 260 + 170 * r(), 130 + 200 * r(), 7 + 13 * r(), [18, 20, 34], 0.5);
                // 両側の黒い山なみ
                for (const [d, c] of [[1, [40, 40, 56]], [0, [16, 17, 27]]]) { const q = seeded(77 + d * 9), o = [0, 1, 2, 3, 4].map((i) => [q() * TAU, Math.pow(2, i) / 480, Math.pow(0.48, i)]); g.beginPath(); g.moveTo(0, 600); for (let x = 0; x <= PW; x += 4) { let v = 0; o.forEach(([p, f, k]) => { v += (1 - Math.abs(Math.sin(x * f * Math.PI + p))) * k; }); g.lineTo(x, HZ + 10 - (0.12 + 0.88 * band(Math.abs(x - X), 60, 620)) * (d ? 118 : 160) * v * 0.8); } g.lineTo(PW, 600); g.fillStyle = rgba(c, 1); g.fill(); }
                g.fillStyle = vg(g, HZ, PH, "#33293a", "#170b12", "#080406"); g.fillRect(0, HZ + 4, PW, PH);
                // 白い道
                const road = (w, f) => poly(g, [P(-w, 0, 60), P(w, 0, 60), P(w, 0, 1.9), P(-w, 0, 1.9)], f); road(1.5, vg(g, HZ, PH, "#8f8a98", "#77727c", "#4a464e")); road(1.36, vg(g, HZ, PH, "#fbf8f6", "#e6e1e2", "#b8b2b8"));
                for (let i = 0; i < 1500; i++) { const z = 2 * Math.pow(26, r()), x = (r() - 0.5) * 2.7, p = P(x, 0, z), s = F / z * 0.016 * (0.4 + r()); g.fillStyle = r() < 0.6 ? "rgba(120,112,124,0.32)" : "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(p[0], p[1], s * 1.5, s * 0.6, 0, 0, TAU); g.fill(); }

                // 彼岸花：葉のない茎の先に、細く反り返る花びらと、長く突き出る蕊
                const lily = [0, 1, 2, 3].map((n) => sheet(150, 230, 1, (h) => { const q = seeded(5 + n * 7), cx = 75, cy = 66, b = n === 3 ? [122, 22, 32] : [196 + 20 * n, 24, 38]; h.strokeStyle = "#3a5a34"; h.lineWidth = 4; h.beginPath(); h.moveTo(cx + (n - 1.5) * 7, 230); h.quadraticCurveTo(cx + (n - 1.5) * 9, 140, cx, cy + 8); h.stroke(); for (let f = 0; f < 7; f++) { const a = -Math.PI / 2 + (f - 3) * 0.62 + (q() - 0.5) * 0.2, fx = cx + Math.cos(a) * 17, fy = cy + Math.sin(a) * 12; for (let i = 0; i < 6; i++) { const e = a + (i - 2.5) * 0.44, l = 26 + 8 * q(), mx = fx + Math.cos(e) * l, my = fy + Math.sin(e) * l * 0.8, ex = mx - Math.cos(e) * 5 + Math.cos(e + (i < 3 ? -1.8 : 1.8)) * 13, ey = my + Math.sin(e + (i < 3 ? -1.8 : 1.8)) * 11 + 5; h.strokeStyle = rgba(mix(b, i % 2 ? [255, 120, 110] : [90, 4, 20], 0.3 * q()), 1); h.lineWidth = 3.4; h.beginPath(); h.moveTo(fx, fy); h.quadraticCurveTo(mx, my, ex, ey); h.stroke(); } for (let i = 0; i < 5; i++) { const e = a + (i - 2) * 0.16, l = 50 + 10 * q(), ex = fx + Math.cos(e) * l, ey = fy + Math.sin(e) * l * 0.85 - 6; h.strokeStyle = rgba(mix(b, [255, 150, 140], 0.35), 0.9); h.lineWidth = 1.1; h.beginPath(); h.moveTo(fx, fy); h.quadraticCurveTo(lerp(fx, ex, 0.6), lerp(fy, ey, 0.5) + 9, ex, ey); h.stroke(); h.fillStyle = "#ffd9b0"; h.fillRect(ex - 1.2, ey - 1.2, 2.6, 2.6); } } }));
                const things = [];
                for (let i = 0; i < (lite ? 1500 : 2400); i++) { const z = 2.4 * Math.pow(16, Math.pow(r(), 0.8)), s = r() < 0.5 ? -1 : 1, x = s * (1.62 + 7.5 * Math.pow(r(), 1.7) * (0.4 + z / 16)); things.push([z, 0, x, (0.55 + 0.32 * r()) * (z < 4 ? 0.85 : 1), r() * 4 | 0]); }
                for (let i = 0; i < 6; i++) for (const s of [-1, 1]) things.push([4.6 * Math.pow(1.5, i), 1, s * 1.95]);
                things.push([15, 2, 0]);
                things.sort((a, b) => b[0] - a[0]).forEach(([z, kind, x, h, n]) => {
                    const p = P(x, 0, z), k = F / z, fog = clamp((z - 5) / 34, 0, 0.72), C = (c) => rgba(mix(c, [92, 84, 104], fog), 1);
                    if (kind === 0) { const hh = h * k, ww = hh * 150 / 230; g.globalAlpha = 1 - fog * 0.55; g.drawImage(lily[z > 4 && n === 3 ? 3 : n % 3], p[0] - ww / 2, p[1] - hh, ww, hh); g.globalAlpha = 1; return; }
                    if (kind === 1) { const y = (v) => p[1] - v * k, c = C([66, 64, 76]), l = C([128, 124, 138]), R = (w, a, b, f) => { g.fillStyle = f; g.fillRect(p[0] - w * k, y(b), w * 2 * k, (b - a) * k); }; glow(g, p[0], y(1.2), 1.5 * k, [198, 214, 255], 0.5); R(0.24, 0, 0.12, c); R(0.09, 0.12, 0.86, c); R(0.03, 0.12, 0.86, l); R(0.21, 0.86, 0.97, c); R(0.16, 0.97, 1.32, c); R(0.105, 1.02, 1.27, "#eef4ff"); line(g, p[0], y(1.02), p[0], y(1.27), c, Math.max(1, 0.02 * k)); poly(g, [[p[0] - 0.33 * k, y(1.31)], [p[0] - 0.1 * k, y(1.54)], [p[0] + 0.1 * k, y(1.54)], [p[0] + 0.33 * k, y(1.31)], [p[0] + 0.22 * k, y(1.35)], [p[0] - 0.22 * k, y(1.35)]], c); g.fillStyle = c; g.beginPath(); g.ellipse(p[0], y(1.6), 0.06 * k, 0.09 * k, 0, 0, TAU); g.fill(); return; }
                    // 二本の石柱と注連縄
                    const a = P(-2, 0, z), b = P(2, 0, z), H = 4.4 * k; for (const q of [a, b]) { poly(g, [[q[0] - 0.3 * k, q[1]], [q[0] - 0.24 * k, q[1] - H], [q[0] + 0.05 * k, q[1] - H - 0.16 * k], [q[0] + 0.26 * k, q[1] - H + 0.06 * k], [q[0] + 0.3 * k, q[1]]], "#1b1a26"); poly(g, [[q[0] - 0.3 * k, q[1]], [q[0] - 0.24 * k, q[1] - H], [q[0] - 0.1 * k, q[1] - H - 0.05 * k], [q[0] - 0.12 * k, q[1]]], "#39384a"); }
                    const ry = a[1] - H * 0.84; for (let i = 0; i < 60; i++) { const t = i / 60, xx = lerp(a[0], b[0], t), yy = ry + Math.sin(t * Math.PI) * 0.55 * k, w = (0.05 + 0.13 * Math.sin(t * Math.PI)) * k; line(g, xx - w * 0.5, yy + w, xx + w * 0.6, yy - w, i % 2 ? "#c9b88e" : "#8f7f5c", 3); }
                    for (let i = 0; i < 4; i++) { const t = (i + 1) / 5, xx = lerp(a[0], b[0], t), yy = ry + Math.sin(t * Math.PI) * 0.55 * k + 0.14 * k, u = 0.17 * k; poly(g, [[xx, yy], [xx + u, yy + u * 0.3], [xx + u * 0.4, yy + u * 1.2], [xx + u * 1.3, yy + u * 1.5], [xx + u * 0.3, yy + u * 3.4], [xx + u * 0.6, yy + u * 1.9], [xx - u * 0.4, yy + u * 1.5]], "#f4f1ee"); }
                });
                for (let i = 0; i < 30; i++) haze(g, X + (r() - 0.5) * 1400, HZ + 20 + 90 * r() * r(), 160 + 200 * r(), 12 + 16 * r(), [170, 160, 182], 0.14);
                // 花びらと、青白い灯
                for (let i = 0; i < 60; i++) { g.save(); g.translate(200 + r() * 1200, 330 + r() * 480); g.rotate(r() * TAU); g.fillStyle = `rgba(${200 + 40 * r()},40,52,${0.5 + 0.5 * r()})`; const s = 4 + 6 * r(); g.beginPath(); g.ellipse(0, 0, s, s * 0.28, 0, 0, TAU); g.fill(); g.restore(); }
                const v = g.createRadialGradient(X, 480, 380, X, 520, 1000); v.addColorStop(0, "rgba(4,3,8,0)"); v.addColorStop(1, "rgba(4,3,8,0.78)"); g.fillStyle = v; g.fillRect(0, 0, PW, PH);
            });
        },

        /* 破壊之王の間：作者の絵から、赤い月と城だけ */
        hakai: () => pictures(["images/other/hakai.webp"], (g, [a]) => { const k = Math.max(PW / a.width, PH / a.height); g.drawImage(a, (PW - a.width * k) / 2, (PH - a.height * k) / 2, a.width * k, a.height * k); }),

        /* コンセントズ：希望・空虚・絶望の三つの印。印も背景の絵も作者のもの。人物は出さない */
        consents: () => pictures(["consents/kibou-bg.webp", "consents/kuukyo-bg.webp", "consents/zetubou-bg.webp", "images/other/mark-kibou.webp", "images/other/mark-kuukyo.webp", "images/other/mark-zetubou.webp"], (g, [ki, ku, ze, mki, mku, mze]) => {
            const r = seeded(88), FL = 660;
            g.fillStyle = vg(g, 0, FL, "#0c0b06", "#1d1a0a", "#3a3410"); g.fillRect(0, 0, PW, FL); g.fillStyle = vg(g, FL, PH, "#2a2610", "#0d0c06"); g.fillRect(0, FL, PW, PH - FL);
            // 壁の回路
            for (let i = 0; i < 46; i++) { let x = r() * PW, y = r() * FL; g.strokeStyle = `rgba(210,190,60,${0.05 + 0.12 * r()})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { if (r() < 0.5) x += (r() - 0.5) * 260; else y += (r() - 0.5) * 200; g.lineTo(x, y); } g.stroke(); g.strokeRect(x - 4, y - 4, 8, 8); }
            // 床の光の筋：正面の印へ向かう
            for (let i = -9; i <= 9; i++) line(g, 800 + i * 60, FL, 800 + i * 210, PH, "rgba(255,232,90,0.09)", 2);
            for (let i = 0; i < 7; i++) line(g, 0, FL + 6 + 260 * Math.pow(i / 7, 1.8), PW, FL + 6 + 260 * Math.pow(i / 7, 1.8), "rgba(255,232,90,0.07)", 2);
            // 印：後ろを少し沈めてから、光をまとわせて掲げる
            const mark = (im, x, y, h, c, a, dark) => { const w = im.width * h / im.height, R = Math.max(w, h); haze(g, x, y, R * 0.8, R * 0.72, dark, 0.95); haze(g, x, y, R * 0.62, R * 0.56, dark, 0.7); glow(g, x, y, R * 0.95, c, a); g.save(); g.shadowColor = rgba(c, 0.95); g.shadowBlur = 34 * a + 6; g.drawImage(im, x - w / 2, y - h / 2, w, h); g.restore(); };
            // 三枚の壁：左右は中央へ少し向く
            const panel = (im, x, y, w, sk, put) => {
                const h = w * 0.75, body = (al) => { g.save(); g.translate(x, y); g.transform(sk ? 0.8 : 1, sk, 0, 1, 0, 0); g.globalAlpha = al; g.fillStyle = "#0a0904"; g.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28); g.drawImage(im, -w / 2, -h / 2, w, h); put(); g.restore(); };
                g.save(); g.beginPath(); g.rect(0, FL, PW, PH - FL); g.clip(); g.translate(0, 2 * (y + h / 2 + 20)); g.scale(1, -1); body(0.28); g.restore(); body(1);
                g.strokeStyle = "rgba(255,236,110,0.25)"; g.lineWidth = 2; g.save(); g.translate(x, y); g.transform(sk ? 0.8 : 1, sk, 0, 1, 0, 0); g.strokeRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28); g.restore();
            };
            panel(ku, 432, 440, 340, -0.09, () => mark(mku, 0, 0, 118, [236, 236, 224], 0.35, [16, 16, 14]));
            panel(ze, 1168, 440, 340, 0.09, () => mark(mze, 0, 2, 188, [255, 214, 60], 0.35, [70, 60, 22]));
            panel(ki, 800, 420, 470, 0, () => mark(mki, 0, -2, 268, [255, 244, 120], 0.8, [40, 34, 0]));
            haze(g, 800, FL + 70, 560, 90, [255, 232, 90], 0.34);
            const v = g.createRadialGradient(800, 430, 420, 800, 500, 1020); v.addColorStop(0, "rgba(6,5,0,0)"); v.addColorStop(1, "rgba(6,5,0,0.78)"); g.fillStyle = v; g.fillRect(0, 0, PW, PH);
        })
    };

    // 画像を使う景色：読み込みが済んだら差し替える
    function pictures(files, draw) {
        const c = document.createElement("canvas"); c.width = 16; c.height = 10;
        const box = { im: c, ready: false };
        Promise.all(files.map((f) => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = ASSETS + f; })))
            .then((ims) => { box.im = painting((g) => draw(g, ims)); box.ready = true; dirty = true; }).catch(() => { box.im = nebula([120, 120, 150], 9); dirty = true; });
        return box;
    }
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
        const d = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.5), tall = W < H * 0.9;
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
        const im = paint(b), base = b.L.a + t * 0.12, sq = Math.round(base / (TAU / 4)) * (TAU / 4), rot = lerp(base, sq, band(o, 0.1, 1)), hv = hot === b.i ? 1 : 0;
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
        ctx.drawImage(sky, (W - sw) / 2 - clamp(cam.x * 0.03, -sw * 0.08, sw * 0.08), (H - sh) / 2 - clamp(cam.y * 0.03, -sh * 0.08, sh * 0.08), sw, sh);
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
