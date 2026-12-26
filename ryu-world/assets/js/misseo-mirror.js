/* =========================================================
   龍の世界 / ミスセオワールド ― もしもの窓
   ---------------------------------------------------------
   同じ一つの景色（湖のほとりの樹と家）が、窓ごとに違う「もしも」になっている。
   作品もその窓の一枚。窓のダイヤを押すと、開いて景色と説明が出る。

   ・窓の中の絵は一度だけ描き、毎コマは切り抜いて貼るだけ
   ・作品の絵は works.js の scene で選ぶ（"town" 疫病の街 / "library" 魔法の図書館）。
     湖の景色の名前（"crystal" など）も選べる。scene が無い作品は「もしもの景色」の一枚を使うので、作品を足してもそのまま動く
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

    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const band = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

    const PW = 1600, PH = 1000;                       // 絵の大きさ（どの窓も同じ構図）

    function painting(draw) {
        const k = lite ? 0.7 : 1.1, c = document.createElement("canvas");
        c.width = PW * k; c.height = PH * k;
        const g = c.getContext("2d"); g.scale(k, k); g.lineCap = "round"; g.lineJoin = "round";
        draw(g);
        return c;
    }
    const vg = (g, y0, y1, ...cs) => { const m = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => m.addColorStop(i / (cs.length - 1), c)); return m; };
    const poly = (g, p, f, s, w) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 1; g.stroke(); } };
    function glow(g, x, y, r, c, a) { const m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, rgba(c, a)); m.addColorStop(0.35, rgba(c, a * 0.35)); m.addColorStop(1, rgba(c, 0)); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); }


    /* =========================================================
       もしもの景色：湖のほとりの、一本の樹と一軒の家
       ========================================================= */

    const IFS = {
        // sky：天頂・中ほど・地平　hill：遠い山　ground：岸　bark：幹　leaf：葉の色（無ければ枯れ木）
        night:  { sky: [[8, 9, 24], [30, 32, 66], [88, 84, 132]], hill: [54, 54, 94], ground: [15, 17, 32], bark: [18, 17, 30], leaf: [[34, 42, 70], [64, 76, 112], [120, 130, 172]], light: [255, 206, 140], stars: 1, orb: "moon" },
        spring: { sky: [[62, 58, 98], [158, 122, 156], [244, 196, 190]], hill: [128, 112, 150], ground: [60, 72, 64], bark: [62, 44, 52], leaf: [[196, 122, 150], [240, 172, 192], [255, 226, 232]], light: [255, 226, 180], stars: 0.15, orb: "sun", petals: true },
        dusk:   { sky: [[40, 24, 50], [150, 66, 66], [248, 158, 92]], hill: [96, 54, 74], ground: [36, 22, 28], bark: [28, 17, 22], leaf: [[132, 48, 32], [206, 92, 42], [248, 166, 84]], light: [255, 196, 112], stars: 0.1, orb: "sunset", fallen: true },
        snow:   { sky: [[34, 44, 64], [104, 122, 146], [196, 208, 220]], hill: [138, 154, 176], ground: [196, 208, 220], bark: [44, 46, 58], leaf: null, light: [255, 188, 112], stars: 0, orb: "pale", snow: true },
        ruin:   { sky: [[12, 14, 18], [50, 56, 60], [120, 122, 112]], hill: [66, 72, 74], ground: [28, 32, 30], bark: [24, 25, 26], leaf: null, light: [0, 0, 0], stars: 0, orb: "veiled", ruin: true },
        flood:  { sky: [[6, 18, 30], [20, 62, 82], [98, 166, 170]], hill: [44, 92, 106], ground: [14, 44, 54], bark: [14, 34, 42], leaf: [[28, 82, 80], [54, 128, 118], [136, 206, 186]], light: [190, 246, 226], stars: 0.6, orb: "moon", flood: true },
        crystal:{ sky: [[16, 8, 34], [64, 38, 106], [168, 124, 206]], hill: [96, 70, 146], ground: [34, 22, 60], bark: [46, 30, 82], leaf: [[128, 96, 200], [180, 156, 240], [238, 228, 255]], light: [226, 212, 255], stars: 1, orb: "twin", crystal: true }
    };
    const WATER = 640;

    // 樹の骨組み：どの「もしも」でも同じ形
    const TREE = (() => {
        const r = seeded(29), limbs = [], tips = [];
        const br = (x, y, l, a, w, d) => {
            const bend = (r() - 0.5) * 0.7, mx = x + Math.cos(a + bend) * l * 0.55, my = y + Math.sin(a + bend) * l * 0.55, ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
            limbs.push([x, y, mx, my, ex, ey, w, d]);
            if (d <= 3) tips.push([ex, ey, d]);
            if (!d) return;
            br(ex, ey, l * lerp(0.72, 0.86, r()), a - lerp(0.2, 0.52, r()), w * 0.68, d - 1);
            br(ex, ey, l * lerp(0.66, 0.82, r()), a + lerp(0.2, 0.52, r()), w * 0.62, d - 1);
            if (d > 3 && r() < 0.5) br(ex, ey, l * 0.6, a + (r() - 0.5) * 0.3, w * 0.45, d - 2);
        };
        br(1130, 842, 128, -Math.PI / 2 - 0.05, 40, 8);
        return { limbs, tips };
    })();

    function ifScene(key) {
        const V = IFS[key];
        return painting((g) => {
            const r = seeded(7), hz = V.sky[2];
            g.fillStyle = vg(g, 0, WATER, rgba(V.sky[0], 1), rgba(V.sky[1], 1), rgba(hz, 1)); g.fillRect(0, 0, PW, WATER + 2);
            for (let i = 0; i < 520 * V.stars; i++) { const y = Math.pow(r(), 1.5) * 540, s = 0.5 + 1.5 * Math.pow(r(), 5); g.fillStyle = `rgba(255,255,255,${(0.25 + 0.75 * r()) * (1 - y / 620)})`; g.fillRect(r() * PW, y, s, s); }
            // 空の丸いもの：位置は同じで、姿が違う
            const ox = 560, oy = 232;
            const disc = (x, y, R, c1, c2, h, hc) => { glow(g, x, y, R * 5.5, hc || c1, h); const m = g.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R); m.addColorStop(0, rgba(c1, 1)); m.addColorStop(1, rgba(c2, 1)); g.fillStyle = m; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); };
            if (V.orb === "moon") disc(ox, oy, 44, [250, 250, 246], [204, 210, 226], 0.4);
            if (V.orb === "sun") disc(ox, oy + 120, 40, [255, 252, 236], [255, 228, 196], 0.7);
            if (V.orb === "sunset") disc(ox, WATER - 40, 74, [255, 240, 196], [255, 168, 88], 0.75, [255, 176, 96]);
            if (V.orb === "pale") disc(ox, oy + 40, 38, [250, 252, 255], [220, 228, 238], 0.42);
            if (V.orb === "veiled") { glow(g, ox, oy, 210, [214, 214, 196], 0.36); g.fillStyle = "rgba(226,226,210,0.5)"; g.beginPath(); g.arc(ox, oy, 38, 0, TAU); g.fill(); }
            if (V.orb === "twin") { disc(ox - 40, oy + 26, 54, [252, 246, 255], [198, 172, 236], 0.42); disc(ox + 66, oy - 44, 24, [255, 236, 250], [232, 164, 214], 0.36); }
            // 雲：細くたなびく
            for (let i = 0; i < 26; i++) { const y = 150 + r() * 400, x = r() * PW, w = lerp(120, 420, r()), m = g.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, rgba(mix(hz, [255, 255, 255], V.ruin ? 0 : 0.25), (V.ruin ? 0.3 : 0.15) * (0.4 + r()))); m.addColorStop(1, rgba(hz, 0)); g.save(); g.translate(x, y); g.scale(w, w * 0.07); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore(); }
            // 遠い山：三重
            [[31, 210, 0.34], [47, 150, 0.6], [61, 88, 0.86]].forEach(([sd, amp, d], n) => {
                const q = seeded(sd), oc = Array.from({ length: 7 }, (_, i) => [q() * TAU, Math.pow(1.95, i) / 700, Math.pow(0.47, i)]);
                const ln = (x) => { let v = 0; oc.forEach(([p, f, a]) => { v += (1 - Math.abs(Math.sin(x * f * Math.PI + p))) * a; }); return WATER - amp * v / 1.55; };
                const c = mix(hz, V.hill, d);
                g.beginPath(); g.moveTo(0, WATER + 2); for (let x = 0; x <= PW; x += 3) g.lineTo(x, ln(x)); g.lineTo(PW, WATER + 2); g.fillStyle = vg(g, WATER - amp * 1.3, WATER, rgba(c, 1), rgba(mix(c, hz, 0.45), 1)); g.fill();
                if (V.snow || (key === "night" && !n)) { g.save(); g.clip(); for (let x = 0; x < PW; x += 5) { const y = ln(x), h = 8 + 26 * Math.abs(Math.sin(x * 0.043)) * (amp / 200); g.fillStyle = V.snow ? "rgba(246,250,253,0.6)" : "rgba(196,200,232,0.13)"; g.fillRect(x, y, 5, h); } g.restore(); }
            });
            g.fillStyle = vg(g, WATER - 70, WATER, rgba(hz, 0), rgba(hz, 0.55)); g.fillRect(0, WATER - 70, PW, 70);

            // 湖：空を逆さに映し、さざ波でほどく
            g.save(); g.beginPath(); g.rect(0, WATER, PW, PH - WATER); g.clip();
            g.save(); g.translate(0, WATER * 2); g.scale(1, -1); g.globalAlpha = 0.86; g.drawImage(g.canvas, 0, 0, g.canvas.width, g.canvas.height * WATER / PH, 0, 0, PW, WATER); g.restore();
            g.fillStyle = vg(g, WATER, PH, rgba(mix(hz, V.ground, 0.25), 0.25), rgba(mix(V.sky[0], V.ground, 0.5), 0.88)); g.fillRect(0, WATER, PW, PH - WATER);
            for (let i = 0; i < 620; i++) { const t = Math.pow(r(), 1.6), y = WATER + 4 + t * 330, w = lerp(14, 130, t) * (0.4 + r()), x = r() * PW, near = Math.exp(-Math.pow((x - ox) / (60 + 190 * t), 2)); g.fillStyle = r() < 0.55 ? rgba(mix(hz, [255, 255, 255], 0.45), 0.06 + 0.5 * near * (V.ruin ? 0.3 : 1)) : rgba(V.sky[0], 0.13); g.beginPath(); g.ellipse(x, y, w, 0.7 + 1.6 * t, 0, 0, TAU); g.fill(); }
            g.restore();

            // 手前の岸
            const shore = (x) => 838 - 60 * Math.exp(-Math.pow((x - 1130) / 260, 2)) - 78 * Math.exp(-Math.pow((x - 390) / 250, 2)) + 34 * Math.sin(x * 0.0042 + 0.6) + 5 * Math.sin(x * 0.031);
            const lift = V.flood ? 96 : 0;
            const gr = V.ground;
            g.beginPath(); g.moveTo(0, PH); for (let x = 0; x <= PW; x += 4) g.lineTo(x, shore(x) + lift); g.lineTo(PW, PH); g.fillStyle = vg(g, 760, PH, rgba(mix(gr, hz, 0.24), 1), rgba(mix(gr, [0, 0, 0], V.snow ? 0.32 : 0.45), 1)); g.fill();
            if (V.snow) for (let i = 0; i < 90; i++) { const x = r() * PW, y = shore(x) + 14 + r() * 140; g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.4)" : "rgba(120,140,166,0.2)"; g.beginPath(); g.ellipse(x, y, 30 + 80 * r(), 3 + 4 * r(), 0, 0, TAU); g.fill(); }

            // 家
            const hx = 400, hy = shore(400) + 14 + lift * (V.flood ? 0.45 : 1), fy = V.crystal ? -58 : 0;
            g.save(); g.translate(hx, hy + fy); if (V.ruin) g.rotate(-0.035);
            const wall = V.ruin ? [64, 64, 60] : mix([96, 82, 78], hz, 0.2), wd = mix(wall, V.sky[0], 0.55), roof = mix(V.bark, hz, 0.12);
            if (V.crystal) { poly(g, [[-96, 4], [-50, 40], [-8, 86], [40, 52], [112, 4]], vg(g, 0, 90, rgba(mix(gr, hz, 0.3), 1), rgba(gr, 0.7)), rgba(V.light, 0.4), 1); }
            poly(g, [[-78, 0], [-78, -62], [-22, -62], [-22, 0]], rgba(wd, 1)); poly(g, [[-22, 0], [-22, -62], [30, -116], [84, -62], [84, 0]], vg(g, -116, 0, rgba(mix(wall, hz, 0.15), 1), rgba(wall, 1)));
            if (!V.ruin) { poly(g, [[-90, -58], [-34, -124], [30, -124], [-24, -58]], vg(g, -124, -58, rgba(mix(roof, hz, 0.28), 1), rgba(roof, 1))); poly(g, [[30, -130], [94, -60], [86, -54], [30, -116], [-24, -54], [-32, -60]], rgba(mix(roof, [0, 0, 0], 0.25), 1)); }
            else { poly(g, [[-90, -58], [-60, -94], [-42, -86], [-24, -100], [-14, -70], [-24, -58]], rgba(roof, 1)); g.strokeStyle = rgba(roof, 1); g.lineWidth = 4; [[30, -122, 88, -60], [30, -122, -20, -60], [-34, -118, 30, -122], [6, -96, -54, -92]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); }
            g.fillStyle = rgba(mix(roof, wall, 0.2), 1); g.fillRect(-52, -150, 15, 46);
            const win = (x, y, w, h) => { g.fillStyle = V.ruin ? "rgba(8,9,10,0.9)" : rgba(V.light, 0.96); g.fillRect(x, y, w, h); g.strokeStyle = rgba(roof, 0.9); g.lineWidth = 2; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke(); if (!V.ruin) glow(g, x + w / 2, y + h / 2, 74, V.light, 0.42); };
            win(-6, -46, 20, 22); win(22, -92, 16, 18); win(-60, -44, 20, 20); g.fillStyle = rgba(mix(roof, [0, 0, 0], 0.3), 1); g.fillRect(44, -42, 22, 42);
            if (V.snow) { g.fillStyle = "rgba(250,252,254,0.97)"; g.beginPath(); g.moveTo(-94, -58); g.lineTo(-36, -132); g.quadraticCurveTo(0, -139, 30, -138); g.lineTo(98, -62); g.quadraticCurveTo(92, -53, 84, -60); g.lineTo(30, -119); g.lineTo(-22, -56); g.quadraticCurveTo(-60, -50, -94, -58); g.fill(); }
            g.restore();
            // 煙
            if (!V.ruin && !V.flood && !V.crystal) for (let i = 0; i < 40; i++) { const t = i / 40, R = 5 + 26 * t, x = hx - 44 + Math.sin(t * 5) * 14 + t * 60, y = hy - 154 - t * 190, m = g.createRadialGradient(x, y, 0, x, y, R); m.addColorStop(0, rgba(mix(hz, [255, 255, 255], 0.4), 0.15 * (1 - t))); m.addColorStop(1, rgba(hz, 0)); g.fillStyle = m; g.fillRect(x - R, y - R, R * 2, R * 2); }

            // 樹
            const dy = shore(1130) + 10 - 842 + lift * 0.4;
            g.save(); g.translate(0, dy);
            const leaves = (lo, hi, n, tone, s) => { const q = seeded(91 + tone * 13); TREE.tips.forEach(([x, y, d]) => { for (let i = 0; i < n; i++) { const a = q() * TAU, R = Math.pow(q(), 0.6) * (30 + d * 6), px = x + Math.cos(a) * R * 1.15, py = y + Math.sin(a) * R * 0.8 + lo; g.fillStyle = rgba(mix(V.leaf[tone], hz, 0.1 * q()), hi * (0.55 + 0.45 * q())); if (V.crystal) { const k = s * (0.8 + q()); poly(g, [[px, py - k * 1.5], [px + k * 0.8, py], [px, py + k * 1.5], [px - k * 0.8, py]], g.fillStyle); } else { g.beginPath(); g.ellipse(px, py, s * (0.8 + 0.7 * q()), s * 0.62, a, 0, TAU); g.fill(); } } }); };
            if (V.leaf) leaves(12, 0.92, lite ? 9 : 14, 0, 6.5);
            TREE.limbs.forEach(([x, y, mx, my, ex, ey, w, d]) => { g.strokeStyle = rgba(mix(V.bark, hz, 0.03 * (8 - d)), 1); g.lineWidth = Math.max(0.9, w); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); });
            TREE.limbs.filter((l) => l[7] > 3).forEach(([x, y, mx, my, ex, ey, w]) => { g.strokeStyle = rgba(mix(V.bark, hz, 0.5), 0.5); g.lineWidth = Math.max(0.7, w * 0.16); g.beginPath(); g.moveTo(x - w * 0.3, y); g.quadraticCurveTo(mx - w * 0.3, my, ex - w * 0.2, ey); g.stroke(); });
            [[-70, 30, 22], [-34, 26, 26], [40, 28, 26], [84, 26, 18]].forEach(([d, h, w]) => { g.strokeStyle = rgba(V.bark, 1); g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(1130 + d * 0.12, 806); g.quadraticCurveTo(1130 + d * 0.35, 838, 1130 + d, 842 + h * 0.3); g.stroke(); });
            if (V.snow) TREE.limbs.forEach(([x, y, mx, my, ex, ey, w]) => { if (Math.abs(ex - x) < Math.abs(ey - y) * 0.35) return; g.strokeStyle = "rgba(250,252,254,0.92)"; g.lineWidth = Math.max(1.2, w * 0.42); g.beginPath(); g.moveTo(x, y - w * 0.4); g.quadraticCurveTo(mx, my - w * 0.4, ex, ey - w * 0.3); g.stroke(); });
            if (V.leaf) { leaves(0, 0.85, lite ? 8 : 13, 1, 5.6); leaves(-10, 0.8, lite ? 4 : 7, 2, 4.2); }
            g.restore();

            // 水に沈んだ世界：水面が上がり、岸も幹も水の中
            if (V.flood) { const wy = 792; g.fillStyle = vg(g, wy, PH, "rgba(96,176,178,0.5)", "rgba(6,34,46,0.93)"); g.fillRect(0, wy, PW, PH - wy); for (let i = 0; i < 300; i++) { const t = Math.pow(r(), 1.4), y = wy + 2 + t * 200; g.fillStyle = `rgba(214,250,240,${0.05 + 0.26 * r() * (1 - t)})`; g.beginPath(); g.ellipse(r() * PW, y, lerp(16, 100, r()), 0.8 + 1.4 * t, 0, 0, TAU); g.fill(); } }
            // 草・花びら・落ち葉
            if (!V.flood) for (let i = 0; i < 1500; i++) { const x = r() * PW, t = r(), y = shore(x) + t * 170, h = (V.snow ? 9 : 17) * (0.5 + t * 1.5) * (0.5 + r()); g.strokeStyle = V.snow ? "rgba(92,96,108,0.4)" : rgba(mix(mix(gr, hz, 0.3 * r()), [0, 0, 0], 0.3 * t), 0.9); g.lineWidth = 0.8 + t; const s = (r() - 0.4) * h * 0.7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 0.2, y - h * 0.6, x + s, y - h); g.stroke(); }
            if (V.petals || V.fallen) for (let i = 0; i < 520; i++) { const up = r() < 0.3, x = 1130 + (r() - 0.5) * (up ? 900 : 640), y = up ? 420 + r() * 400 : shore(clamp(x, 0, PW)) + r() * 90; g.fillStyle = rgba(V.leaf[1 + (r() * 2 | 0)], 0.5 + 0.5 * r()); g.beginPath(); g.ellipse(x, y, 3.6, 2, r() * 3, 0, TAU); g.fill(); }
            if (V.crystal) for (let i = 0; i < 60; i++) { const x = r() * PW, y = 120 + r() * 560, k = 2 + 7 * Math.pow(r(), 3); poly(g, [[x, y - k * 1.6], [x + k, y], [x, y + k * 1.6], [x - k, y]], rgba([236, 226, 255], 0.3 + 0.5 * r())); }
        });
    }


    /* =========================================================
       作品の景色
       ========================================================= */

    // 一点透視の道具：x 左右 / y 高さ / z 奥行き
    const persp = (f, cx, cy, eye) => (x, y, z) => [cx + x * f / z, cy - (y - eye) * f / z];

    const WORKSCENES = {

        /* 疫病の街（いまは使っていない。works.js で scene: "town" と書けば出る）：上の階ほど張り出す木組みの家が、狭い通りに覆いかぶさる。手前へ濡れた石畳 */
        town() {
            return painting((g) => {
                const r = seeded(41), fog = [92, 98, 94], P = persp(880, 800, 560, 1.7);
                g.fillStyle = vg(g, 0, 620, "#0c1013", "#283034", rgba(mix(fog, [150, 150, 130], 0.4), 1)); g.fillRect(0, 0, PW, PH);
                glow(g, 800, 330, 330, [208, 214, 188], 0.42); g.fillStyle = "rgba(232,236,214,0.9)"; g.beginPath(); g.arc(800, 262, 40, 0, TAU); g.fill();
                for (let i = 0; i < 30; i++) { const x = 500 + r() * 600, y = 170 + r() * 260, w = 90 + 210 * r(), m = g.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, `rgba(26,32,34,${0.3 * r() + 0.08})`); m.addColorStop(1, "rgba(26,32,34,0)"); g.save(); g.translate(x, y); g.scale(w, w * 0.1); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore(); }
                // 奥の教会の尖塔
                const ch = rgba(mix(fog, [30, 36, 38], 0.42), 1);
                poly(g, [[752, 566], [752, 430], [768, 430], [768, 392], [800, 268], [832, 392], [832, 430], [848, 430], [848, 566]], ch); g.fillStyle = ch; g.fillRect(798.5, 244, 3, 30); g.fillRect(792, 252, 16, 3); g.fillStyle = "rgba(220,214,170,0.4)"; g.beginPath(); g.moveTo(790, 446); g.lineTo(790, 420); g.quadraticCurveTo(800, 402, 810, 420); g.lineTo(810, 446); g.fill();

                // 石畳
                g.fillStyle = vg(g, 560, PH, rgba(mix(fog, [40, 44, 44], 0.35), 1), "#0d1011"); g.fillRect(0, 560, PW, PH - 560);
                for (let zi = 0; zi < 76; zi++) { const z0 = 2.5 * Math.pow(1.047, zi), z1 = z0 * 1.041, f = clamp(z0 / 46, 0, 1), n = 26; for (let i = 0; i < n; i++) { const off = (zi % 2) * 0.5, x0 = lerp(-3.3, 3.3, (i + off) / n), x1 = lerp(-3.3, 3.3, (i + off + 0.86) / n), v = r(), c = mix(mix([34, 39, 40], [58, 64, 62], v), fog, f * 0.8); poly(g, [P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)], rgba(c, 1)); if (v > 0.6) { const a = P(lerp(x0, x1, 0.2), 0, z1), b = P(lerp(x0, x1, 0.8), 0, z1); g.strokeStyle = `rgba(206,206,170,${0.24 * (1 - f)})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } } }

                // 家々：奥から手前へ
                const H = [];
                for (const s of [-1, 1]) { let z = 4.1 + (s > 0 ? 0.9 : 0); while (z < 46) { const d = lerp(3.2, 5, r()); H.push({ s, z0: z, z1: z + d - 0.05, st: r() < 0.62 ? 3 : 2, g: lerp(1.6, 2.6, r()), t: r(), k: r() }); z += d; } }
                H.sort((a, b) => b.z0 - a.z0).forEach((h) => {
                    const f = clamp((h.z0 - 3) / 40, 0, 1), F = (c) => mix(c, fog, Math.pow(f, 0.72) * 0.86);
                    const plaster = F(mix([116, 108, 92], [82, 80, 74], h.t)), wood = F([25, 20, 18]), W0 = 3.3, lv = [0, 2.6];
                    for (let i = 1; i < h.st; i++) lv.push(lv[i] + 2.35);
                    const wx = (i) => W0 - 0.42 * i;                         // 上の階ほど通りへ張り出す
                    const quad = (x, y0, y1, z0, z1, c) => poly(g, [P(h.s * x, y0, z0), P(h.s * x, y1, z0), P(h.s * x, y1, z1), P(h.s * x, y0, z1)], c);
                    const beam = (x, ya, za, yb, zb, w) => { const a = P(h.s * x, ya, za), b = P(h.s * x, yb, zb); g.strokeStyle = rgba(wood, 1); g.lineWidth = Math.max(0.7, w * 880 / ((za + zb) / 2)); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
                    // こちらを向いた側面と屋根
                    for (let i = 0; i < h.st; i++) { const x = wx(i); poly(g, [P(h.s * x, lv[i], h.z0), P(h.s * (x + 5), lv[i], h.z0), P(h.s * (x + 5), lv[i + 1], h.z0), P(h.s * x, lv[i + 1], h.z0)], rgba(mix(plaster, [10, 12, 14], 0.55), 1)); g.strokeStyle = rgba(wood, 1); g.lineWidth = Math.max(0.8, 0.16 * 880 / h.z0); for (const q of [0, 1.6, 3.2]) { g.beginPath(); g.moveTo(...P(h.s * (x + q), lv[i], h.z0)); g.lineTo(...P(h.s * (x + q), lv[i + 1], h.z0)); g.stroke(); } g.beginPath(); g.moveTo(...P(h.s * x, lv[i + 1], h.z0)); g.lineTo(...P(h.s * (x + 5), lv[i + 1], h.z0)); g.stroke(); }
                    const top = lv[h.st], xt = wx(h.st - 1), zm = (h.z0 + h.z1) / 2;
                    // 通りに向いた切妻
                    poly(g, [P(h.s * (xt - 0.12), top - 0.1, h.z0 - 0.15), P(h.s * (xt - 0.12), top + h.g, zm), P(h.s * (xt + 5), top + h.g, zm), P(h.s * (xt + 5), top - 0.1, h.z0 - 0.15)], rgba(F([28, 27, 30]), 1));
                    for (let i = 0; i < h.st; i++) {
                        const x = wx(i), y0 = lv[i], y1 = lv[i + 1];
                        quad(x, y0, y1, h.z0, h.z1, vg(g, P(0, y1, h.z0)[1], P(0, y0, h.z0)[1], rgba(plaster, 1), rgba(mix(plaster, [14, 16, 16], i ? 0.25 : 0.55), 1)));
                        const n = 5; for (let j = 0; j <= n; j++) { const z = lerp(h.z0, h.z1, j / n); beam(x, y0, z, y1, z, j % n ? 0.1 : 0.17); }
                        beam(x, y1, h.z0, y1, h.z1, 0.2); beam(x, y0 + 0.05, h.z0, y0 + 0.05, h.z1, 0.2); if (i) beam(x, (y0 + y1) / 2, h.z0, (y0 + y1) / 2, h.z1, 0.09);
                        if (i) { beam(x, y0, lerp(h.z0, h.z1, 0), y1, lerp(h.z0, h.z1, 0.2), 0.1); beam(x, y0, h.z1, y1, lerp(h.z0, h.z1, 0.8), 0.1); }
                        // 窓：ほとんどは鎧戸を閉ざし、灯りはわずか
                        const zs = i ? [0.3, 0.62] : [0.7]; zs.forEach((q, n2) => { const za = lerp(h.z0, h.z1, q - 0.09), zb = lerp(h.z0, h.z1, q + 0.09), on = ((h.k * 97 + i * 31 + n2 * 17) % 1) < 0.24; quad(x, y0 + 0.85, y1 - 0.45, za, zb, on ? rgba(mix([255, 190, 100], fog, f * 0.6), 1) : rgba(F([20, 21, 22]), 1)); const c = P(h.s * x, (y0 + y1) / 2 + 0.2, (za + zb) / 2); if (on) glow(g, c[0], c[1], 900 / za * 0.75, [255, 176, 84], 0.42 * (1 - f)); beam(x, (y0 + y1) / 2 + 0.2, za, (y0 + y1) / 2 + 0.2, zb, 0.05); beam(x, y0 + 0.85, (za + zb) / 2, y1 - 0.45, (za + zb) / 2, 0.05); });
                        if (!i) { // 戸口：印のついた扉
                            const za = lerp(h.z0, h.z1, 0.16), zb = lerp(h.z0, h.z1, 0.42); quad(x, 0, 2.05, za, zb, rgba(F([30, 23, 20]), 1)); for (let j = 1; j < 4; j++) beam(x, 0, lerp(za, zb, j / 4), 2.05, lerp(za, zb, j / 4), 0.03);
                            if (h.k > 0.45) { const zc = (za + zb) / 2; g.strokeStyle = rgba(mix([176, 42, 34], fog, f * 0.8), 0.9); g.lineWidth = Math.max(1, 0.1 * 880 / zc); g.beginPath(); g.moveTo(...P(h.s * x, 1.75, zc)); g.lineTo(...P(h.s * x, 0.75, zc)); g.moveTo(...P(h.s * x, 1.38, lerp(za, zb, 0.2))); g.lineTo(...P(h.s * x, 1.38, lerp(za, zb, 0.8))); g.stroke(); }
                        }
                        if (i) { const e = [P(h.s * wx(i - 1), y0, h.z0), P(h.s * x, y0, h.z0), P(h.s * x, y0, h.z1), P(h.s * wx(i - 1), y0, h.z1)]; poly(g, e, rgba(F([12, 11, 12]), 1)); }
                    }
                    poly(g, [P(h.s * xt, top, h.z0), P(h.s * xt, top + h.g, zm), P(h.s * xt, top, h.z1)], rgba(mix(plaster, [14, 16, 16], 0.15), 1)); beam(xt, top, h.z0, top + h.g, zm, 0.22); beam(xt, top, h.z1, top + h.g, zm, 0.22); beam(xt, top, zm, top + h.g, zm, 0.1); beam(xt, top + h.g * 0.45, lerp(h.z0, zm, 0.45), top + h.g * 0.45, lerp(h.z1, zm, 0.45), 0.1);
                    // 吊り灯籠
                    if (h.k < 0.42 && h.z0 < 26) { const z = lerp(h.z0, h.z1, 0.85), a = P(h.s * 2.7, 2.95, z), b = P(h.s * 2.2, 2.95, z), c = P(h.s * 2.2, 2.4, z), k = 880 / z; g.strokeStyle = rgba(wood, 1); g.lineWidth = Math.max(1, 0.05 * k); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.stroke(); g.fillStyle = rgba(mix([255, 206, 122], fog, f * 0.4), 1); g.fillRect(c[0] - 0.12 * k, c[1], 0.24 * k, 0.34 * k); g.strokeRect(c[0] - 0.12 * k, c[1], 0.24 * k, 0.34 * k); glow(g, c[0], c[1] + 0.17 * k, 2.1 * k, [255, 178, 88], 0.55); const w = P(h.s * 2.2, 0, z); g.save(); g.translate(w[0], w[1]); g.scale(1, 0.24); glow(g, 0, 0, 1.9 * k, [255, 178, 88], 0.4); g.restore(); }
                });
                // 地を這う霧
                for (let i = 0; i < 46; i++) { const t = r(), y = 580 + 330 * t * t, x = r() * PW, w = lerp(160, 520, t), m = g.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, rgba(mix(fog, [160, 166, 150], 0.3), 0.13)); m.addColorStop(1, rgba(fog, 0)); g.save(); g.translate(x, y); g.scale(w, w * 0.13); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore(); }
                // 鴉
                [[640, 250, 11], [688, 214, 8], [930, 208, 10], [968, 246, 7], [900, 288, 6]].forEach(([x, y, s]) => { g.fillStyle = "#0b0e10"; g.beginPath(); g.moveTo(x - s * 2, y - s * 0.8); g.quadraticCurveTo(x - s * 0.8, y - s * 0.9, x, y); g.quadraticCurveTo(x + s * 0.9, y - s, x + s * 2, y - s * 0.5); g.quadraticCurveTo(x + s, y - s * 0.1, x + s * 0.2, y + s * 0.5); g.quadraticCurveTo(x - s * 0.9, y, x - s * 2, y - s * 0.8); g.fill(); });
                const v = g.createRadialGradient(800, 500, 360, 800, 520, 1000); v.addColorStop(0, "rgba(4,7,8,0)"); v.addColorStop(1, "rgba(4,7,8,0.72)"); g.fillStyle = v; g.fillRect(0, 0, PW, PH);
            });
        },

        /* トルサ図書館：作者のサイトの、月の窓と書架 */
        library: () => ST.stage("library", () => { dirty = true; }),

        /* 二次創作シリーズ：ペスト医師の時計と、終末鳥の黒い森の門 */
        forest: () => ST.stage("forest", () => { dirty = true; }),
    };


    /* =========================================================
       窓の並び
       ========================================================= */

    const works = WORKS.filter((w) => w.world === "misseo");
    const order = ["night", "spring", "ruin", "flood", "snow", "dusk", "crystal"].filter((k) => !works.some((w) => w.scene === k));
    // もしもの景色のあいだに、作品の窓を挟む
    const all = [];
    let panes = all;                       // いま並べている窓（狭い画面では減らす）
    {
        const gap = Math.max(1, Math.round(order.length / (works.length + 1)));
        let w = 0;
        order.forEach((k, i) => { all.push({ key: k, work: -1 }); if ((i + 1) % gap === 0 && w < works.length) { all.push({ key: works[w].scene || order[(i + 3) % order.length], work: w }); w++; } });
        while (w < works.length) { all.push({ key: works[w].scene || order[w % order.length], work: w }); w++; }
    }
    panes.forEach((p, i) => { const r = seeded(100 + i * 37); r(); p.base = 0.8 + 0.55 * r(); p.tilt = (r() - 0.5) * 0.2 + (i % 2 ? 0.05 : -0.05); p.ph = r() * TAU; p.dy = (r() - 0.5) * 26; p.dx = (r() - 0.5) * 40; });
    const art = {};
    const paint = (k) => art[k] || (art[k] = WORKSCENES[k] ? WORKSCENES[k]() : ifScene(IFS[k] ? k : "night"));

    const ST = window.RyuStage;
    let W = 0, H = 0, R = null, dirty = true, mx = 0, my = 0, tx = 0, ty = 0, hot = -1;
    function resize() {
        W = window.innerWidth; H = window.innerHeight; R = ST.room(W, H);
        const d = RyuPace.fit(lite ? 1.25 : 1.5);
        canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
        dirty = true;
    }

    // 作品 i の窓の開き具合
    const openOf = (i) => ST.open(i);

    // 窓の並び：両端は必ず「もしも」の窓。作品が増えたら、そのぶん「もしも」を間引く
    const plans = {};
    function arrange(narrow) {
        if (plans[narrow]) return plans[narrow];
        const n = works.length, ifs = all.filter((p) => p.work < 0 && !(narrow && ["ruin", "dusk"].includes(p.key))), w = all.filter((p) => p.work >= 0);
        const keep = Math.min(ifs.length, Math.max(2, (narrow ? 6 : 9) - n)), list = [ifs[0]];
        for (let i = 0, used = 1; i < n; i++) { list.push(w[i]); const upto = 1 + Math.floor((keep - 1) * (i + 1) / n); while (used < upto) list.push(ifs[used++]); }
        return (plans[narrow] = list);
    }

    function draw(t) {
        ctx.fillStyle = "#050409"; ctx.fillRect(0, 0, W, H);
        const narrow = W < 700;
        // 狭い画面では、いちどに見える窓を減らして一枚を太く
        panes = arrange(narrow);
        const wts = panes.map((p) => {
            const o = p.work >= 0 ? openOf(p.work) : 0;
            return p.base * (1 + 0.07 * Math.sin(t * 0.21 + p.ph)) * (1 + Math.pow(o, 1.6) * 90);
        });
        const sum = wts.reduce((a, b) => a + b, 0), any = Math.max(0, ...works.map((_, i) => openOf(i)));
        const gap = lerp(narrow ? 3 : 5, 9, band(any, 0.05, 0.5)) * (1 - band(any, 0.9, 1) * 0.6), m = H * (narrow ? 0.06 : 0.14), lean = !narrow ? 1 : works.length > 2 ? 0.35 : 0.75;
        let x = -m; const span = (R.tall ? W : lerp(W, R.w, any)) + m * 2;
        const xs = [x]; wts.forEach((w) => { x += w / sum * span; xs.push(x); });
        const edge = (i, y) => { const tl = i === 0 || i === panes.length ? 0 : panes[i].tilt * lean * (1 - any * 0.55) + 0.012 * Math.sin(t * 0.17 + i * 1.7); return xs[i] + tl * (y - H / 2); };
        panes.forEach((p, i) => {
            if (xs[i + 1] - xs[i] < gap + 1) return;
            const L0 = edge(i, 0) + gap / 2, L1 = edge(i, H) + gap / 2, R0 = edge(i + 1, 0) - gap / 2, R1 = edge(i + 1, H) - gap / 2;
            if (Math.max(R0, R1) < 0 || Math.min(L0, L1) > W) return;
            const im = paint(p.key), o = p.work >= 0 ? openOf(p.work) : 0, loose = 1 - o;
            if (im.look) im.look(-mx, -my, t, o);
            p.box = [L0, R0, L1, R1];
            ctx.save(); ctx.beginPath(); ctx.moveTo(L0, 0); ctx.lineTo(R0, 0); ctx.lineTo(R1, H); ctx.lineTo(L1, H); ctx.closePath(); ctx.clip();
            // 絵はどの窓でもほぼ同じ位置。わずかなずれが「別の世界」の証
            const sc = lerp(Math.max(W / PW, H / PH) * 1.12, Math.max(R.w / PW, R.h / PH) * (1.16 + 0.03 * Math.sin(t * 0.11)), o), w = PW * sc, h = PH * sc, gx0 = lerp(W / 2, R.x, o), gy0 = lerp(H / 2, R.y, o);
            // 開いた景色は、カーソルの向きとゆっくりした揺れで見回せる
            const lx = o * Math.max(0, w - R.w) / 2 * 0.85 * clamp(mx + ST.sway * Math.sin(t * 0.16), -1, 1), ly = o * Math.max(0, h - R.h) / 2 * 0.85 * clamp(my + 0.3 * Math.sin(t * 0.17 + 1), -1, 1);
            const par = (i / panes.length - 0.5) * 2;
            // 縦長の画面：窓の中ほどに樹や家が来るように絵を送る
            const cxp = (L0 + R0 + L1 + R1) / 4, pan = narrow && p.work < 0 ? (cxp / W - 0.5) * (w - W) * -0.55 : 0;
            // 窓を沈める闇は地の色と同じなので、上から塗らずに、絵のほうを薄く描く（見え方は同じで、塗る手間が一度減る）
            const dusk = p.work < 0 || o < 0.5 ? 0.14 + 0.5 * any * (1 - o) : 0, late = o > 0.4;
            if (!late) ctx.globalAlpha = 1 - dusk;
            ctx.drawImage(im, gx0 - w / 2 + pan + lx + (p.dx + mx * (10 + 12 * par)) * loose, gy0 - h / 2 + ly + (p.dy + my * 8) * loose, w, h);
            ctx.globalAlpha = 1;
            if (late) ST.life(ctx, p.key, t, { x: R.x - R.w / 2 - 30, y: R.y - R.h / 2, w: R.w + 60, h: R.h, cx: R.x, cy: R.y }, band(o, 0.4, 1));
            // 選んでいない窓は、作品が開くにつれて暗く
            if (late && dusk) { ctx.fillStyle = `rgba(5,4,10,${dusk})`; ctx.fillRect(0, 0, W, H); }
            // 硝子の照り返し
            const gx = Math.min(L0, L1), gw = Math.max(R0, R1) - gx, gl = ctx.createLinearGradient(gx, 0, gx + gw, H * 0.3);
            const ga = 0.13 * loose; gl.addColorStop(0, `rgba(255,255,255,${ga})`); gl.addColorStop(0.18, "rgba(255,255,255,0)"); gl.addColorStop(0.55, "rgba(255,255,255,0)"); gl.addColorStop(0.62, `rgba(255,255,255,${ga * 0.6})`); gl.addColorStop(0.7, "rgba(255,255,255,0)");
            ctx.fillStyle = gl;
            // 光るところ（二本の帯）だけを塗る
            if (ga > 0.002) { const vx = gw, vy = H * 0.3, vl = (vx * vx + vy * vy), far = H + gw, nx = -vy / Math.sqrt(vl) * far, ny = vx / Math.sqrt(vl) * far; for (const [u0, u1] of [[-0.6, 0.18], [0.55, 0.7]]) { ctx.beginPath(); ctx.moveTo(gx + vx * u0 + nx, vy * u0 + ny); ctx.lineTo(gx + vx * u1 + nx, vy * u1 + ny); ctx.lineTo(gx + vx * u1 - nx, vy * u1 - ny); ctx.lineTo(gx + vx * u0 - nx, vy * u0 - ny); ctx.closePath(); ctx.fill(); } }
            if (p.work >= 0 && hot === p.work) { ctx.fillStyle = `rgba(214,206,248,${0.13 * loose})`; ctx.fillRect(0, 0, W, H); }
            ctx.restore();
            // 窓の縁：藤色の光
            const el = 0.75 * (1 - band(any, 0.9, 1) * 0.5);
            ctx.lineWidth = 1.1; ctx.strokeStyle = `rgba(214,206,248,${el})`; ctx.beginPath(); ctx.moveTo(L0, 0); ctx.lineTo(L1, H); ctx.stroke();
            ctx.strokeStyle = `rgba(150,138,210,${el * 0.6})`; ctx.beginPath(); ctx.moveTo(R0, 0); ctx.lineTo(R1, H); ctx.stroke();
        });
        shade(any);
        pillar(t, any);
        // 作品の窓には、結晶がひとつ浮かぶ
        panes.forEach((p) => { if (p.work < 0 || !p.box || any > 0.6) return; const y = H * (R.tall ? 0.6 : 0.58), k = y / H, x = (lerp(p.box[0], p.box[2], k) + lerp(p.box[1], p.box[3], k)) / 2; gem(x, y + Math.sin(t * 0.9 + p.work * 2) * 5, hot === p.work ? 38 : 32, (1 - any / 0.6)); ST.place(p.work, x, y + 48); });
    }

    function gem(x, y, h, a) {
        const w = h * 0.66; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); const m = ctx.createRadialGradient(0, 0, 0, 0, 0, h * 3); m.addColorStop(0, "rgba(206,196,255,0.6)"); m.addColorStop(1, "rgba(206,196,255,0)"); ctx.fillStyle = m; ctx.fillRect(-h * 3, -h * 3, h * 6, h * 6);
        [[[0, -h], [-w, 0], [0, h * 0.15], "#e2dcff"], [[0, -h], [w, 0], [0, h * 0.15], "#ada2e2"], [[-w, 0], [0, h * 0.15], [0, h], "#8478c4"], [[w, 0], [0, h * 0.15], [0, h], "#584d96"]].forEach((f) => poly(ctx, f.slice(0, 3), f[3], "rgba(255,255,255,0.85)", 1)); ctx.restore();
    }

    // 文字の後ろを闇でやわらげる
    function shade(any) {
        const spot = (y, w, h, a) => { if (a < 0.02) return; ctx.save(); ctx.translate(W / 2, y); ctx.scale(w, h); const d = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, `rgba(6,5,14,${a})`); d.addColorStop(0.55, `rgba(6,5,14,${a * 0.8})`); d.addColorStop(1, "rgba(6,5,14,0)"); ctx.fillStyle = d; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); };
        spot(H * 0.29, Math.min(W * 0.8, 640), H * 0.38, 0.8 * (1 - band(any, 0, 0.5)));
        const f = ctx.createLinearGradient(0, H * 0.72, 0, H); f.addColorStop(0, "rgba(5,4,10,0)"); f.addColorStop(1, "rgba(5,4,10,0.8)"); ctx.fillStyle = f; ctx.fillRect(0, H * 0.72, W, H * 0.28);
    }

    // 楽園からの光の柱は、ミスセオも貫いている
    const FLOW = [[201, 162, 74], [154, 111, 201], [95, 143, 201], [79, 174, 157]];
    function pillar(t, any) {
        const a = 1 - band(any, 0.05, 0.5);
        if (a < 0.01) return;
        const x = W / 2; ctx.save(); ctx.globalCompositeOperation = "lighter";
        // 題名のあいだは控えめに、下は地の底まで抜けていく
        const fade = (s) => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${s},${0.8 * a})`); g.addColorStop(0.13, `rgba(${s},${0.16 * a})`); g.addColorStop(0.42, `rgba(${s},${0.16 * a})`); g.addColorStop(0.56, `rgba(${s},${0.75 * a})`); g.addColorStop(0.74, `rgba(${s},${0.7 * a})`); g.addColorStop(1, `rgba(${s},${0.25 * a})`); return g; };
        ctx.globalAlpha = 0.16; ctx.fillStyle = fade("226,220,255"); [26, 12, 5].forEach((w) => ctx.fillRect(x - w, 0, w * 2, H)); ctx.globalAlpha = 1;
        FLOW.forEach((c, i) => { ctx.beginPath(); for (let y = 0; y <= H; y += 7) ctx.lineTo(x + Math.sin(y * 0.021 - t * 0.5 + i * Math.PI / 2) * 6.5, y); ctx.strokeStyle = fade(mix(c, [255, 255, 255], 0.3).map(Math.round).join(",")); ctx.lineWidth = 1.4; ctx.stroke(); });
        ctx.restore();
    }

    // 窓そのものに触れて開く
    const gates = [...document.querySelectorAll("#stage-gates button")];
    const hit = (e) => { if (e.target.closest("a, button, aside, input, .ryu-tuning")) return -1; const k = e.clientY / H, p = panes.find((v) => v.work >= 0 && v.work !== ST.sel && v.box && e.clientX > lerp(v.box[0], v.box[2], k) && e.clientX < lerp(v.box[1], v.box[3], k)); return p ? p.work : -1; };
    window.addEventListener("click", (e) => { const i = hit(e); if (i >= 0) gates[i].click(); });
    gates.forEach((a, i) => { for (const n of ["pointerenter", "focus"]) a.addEventListener(n, () => { hot = i; dirty = true; }); for (const n of ["pointerleave", "blur"]) a.addEventListener(n, () => { hot = -1; dirty = true; }); });

    // 手の空いたときに、まだ描いていない窓を一枚ずつ用意する
    const queue = all.map((p) => p.key);
    function prepare() { const k = queue.find((n) => !art[n]); if (k) { paint(k); dirty = true; setTimeout(prepare, 30); } }

    let last = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        if (!dirty && !ST.changed && (still() || now - last < (lite ? 40 : 24))) return;
        ST.changed = false; last = now; dirty = ST.tick(now, works.length);
        if (still()) { mx = my = 0; } else { mx += (tx - mx) * 0.05; my += (ty - my) * 0.05; }
        draw(still() ? 0 : now * 0.001);
    }
    if (window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", (e) => {
        tx = -(e.clientX / W - 0.5) * 2; ty = -(e.clientY / H - 0.5) * 2;
        if (e.target.closest("aside, #stage-gates, .ryu-tuning")) tx = ty = 0;   // 説明を読んでいるあいだは、景色を正面に戻す
        if (e.target.closest("#stage-gates")) return;
        const i = hit(e); if (i !== hot) { hot = i; dirty = true; } root.style.cursor = i >= 0 ? "pointer" : "";
    }, { passive: true });
    window.addEventListener("resize", resize);
    resize(); prepare(); requestAnimationFrame(frame);

})();
