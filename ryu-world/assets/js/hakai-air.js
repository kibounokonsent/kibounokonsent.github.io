/* =========================================================
   龍の世界 / 破壊之王の間 ― 絵の外へ続く夜と、章ごとの空気
   ---------------------------------------------------------
   ・作者の絵（4:3）の外側に、同じ月夜と城影を続けて、黒い余白をなくす
   ・読んでいるところの data-air に合わせて、空気が少しずつ入れ替わる
       moon 蝙蝠と月明かり／blood 立ちのぼる血の靄／rain 血の雨／fire 燃える夜／ring 憎悪の炎の輪
       flower 花の夜／ember 熾火／eyes 闇に光る無数の眼／ash 灰
   ・本文と人物の絵には手を加えない
   ========================================================= */

(function () {

    "use strict";

    const cv = document.getElementById("hakai-air"), layer = document.getElementById("eden-canvas");
    if (!cv || !layer) return;
    const ctx = cv.getContext("2d"), root = document.documentElement, TAU = Math.PI * 2;
    const still = () => root.dataset.motion === "off";
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
    const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const small = innerWidth < 700;

    const img = (n) => { const i = new Image(); i.decoding = "async"; i.onload = () => { i.ok = true; dress(); }; i.src = `../../assets/images/works/stage/${n}.webp`; return i; };
    const sky = img("hakai-0"), castle = img("hakai-1"), spire = img("hakai-2");

    let W = 0, H = 0, D = 1, box = null, side = document.createElement("canvas");

    // 絵の外側：続きの夜を一度だけ描いておく（内側へ向かって薄くなる）
    function dress() {
        if (!W || !sky.ok || !castle.ok || !spire.ok) return;
        side.width = Math.round(W * D); side.height = Math.round(H * D);
        const g = side.getContext("2d"), r = seeded(7), b = box, wide = b.left > 1 || b.right < W - 1, tall = b.bottom < H - 1 || b.top > 1;
        g.scale(D, D);
// 空は、端の一列を引きのばして地にし、その上へ星のある帯をもとの縦横の比のまま重ねる（星が横に伸びないように）
        const night = (x, w, right) => {
            const K = 0.24, sw = sky.naturalWidth, sh = sky.naturalHeight, bw = H * sw * K / sh, n = 40, x0 = right ? x : x + w, hold = Math.min(0.55, b.width * 0.1 / bw);
            const col = document.createElement("canvas"); col.width = 1; col.height = 14; const q = col.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(sky, 0, 0, sw * 0.03, sh, 0, 0, 1, 14);
            g.imageSmoothingQuality = "high"; g.drawImage(col, 0, 0.5, 1, 13, x, 0, w, H);
            for (let i = 0; i < n; i++) { const u = i / n, k = clamp((u - hold) / (1 - hold), 0, 1); g.globalAlpha = 1 - k * k * (3 - 2 * k); g.save(); g.translate(x0, 0); if (right) g.scale(-1, 1); g.drawImage(sky, sw * K * (1 - u - 1 / n), 0, sw * K / n, sh, -bw * (u + 1 / n), 0, bw / n + 0.6, H); g.restore(); }
            // 月の赤みを、絵の外まで回す
            const mx = b.left + b.width * 0.5, my = H * 0.32, m = g.createRadialGradient(mx, my, b.width * 0.36, mx, my, b.width * 1.05); m.addColorStop(0, "rgba(150,6,26,0.5)"); m.addColorStop(0.35, "rgba(120,4,24,0.24)"); m.addColorStop(1, "rgba(90,0,18,0)"); g.globalAlpha = 1; g.globalCompositeOperation = "screen"; g.fillStyle = m; g.fillRect(x, 0, w, H); g.globalCompositeOperation = "source-over";
            g.globalAlpha = 1;
        };
        const tower = (im, x, h, a, flip) => { const w = h * im.naturalWidth / im.naturalHeight; g.save(); g.globalAlpha = a; g.translate(x, H * 1.02); if (flip) g.scale(-1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); };
        if (wide) {
            const L = Math.max(0, b.left), R = Math.max(0, W - b.right), snap = (v) => Math.round(v * D) / D, in_ = b.width * 0.1;
            for (const [x, w, right] of [[0, snap(L + in_), false], [snap(W - R - in_), W - snap(W - R - in_), true]]) {
                if ((right ? R : L) < 1) continue;
                g.save(); g.beginPath(); g.rect(x, 0, w, H); g.clip();
                night(x, w, right);
                g.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { g.globalAlpha = 0.15 + r() * 0.5; g.fillRect(x + r() * w, r() * H * 0.6, 1.3, 1.3); } g.globalAlpha = 1;
                // 右へ行くほど遠い城並み。王と背くらべにならないように、どれも低く、靄に沈める
                if (right) {
                    const w0 = Math.max(R, 1), row = [[0.1, 0.36, 0.34], [0.2, 0.24, 0.24], [0.36, 0.42, 0.42], [0.5, 0.22, 0.24], [0.63, 0.3, 0.32], [0.78, 0.38, 0.38], [0.93, 0.25, 0.26]].filter((_, i) => R > H * 0.5 || i % 2 === 0);
                    row.forEach(([u, h, a], i) => { g.save(); g.translate(0, -H * 0.1); tower(castle, W - R + w0 * u, H * h, a, i % 2 === 1); g.restore(); });
                }
                const fog = g.createLinearGradient(0, H * 0.5, 0, H); fog.addColorStop(0, "rgba(58,4,20,0)"); fog.addColorStop(0.6, "rgba(40,2,16,0.72)"); fog.addColorStop(0.8, "rgba(26,0,11,0.97)"); fog.addColorStop(1, "rgba(16,0,8,1)"); g.fillStyle = fog; g.fillRect(x, 0, w, H);
                g.globalCompositeOperation = "destination-in"; const e = right ? g.createLinearGradient(x, 0, x + in_ * 1.05, 0) : g.createLinearGradient(x + w, 0, x + w - in_ * 1.05, 0); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(1, "#000"); g.fillStyle = e; g.fillRect(x, 0, w, H);
                g.restore();
            }
        }
        if (tall && !wide) {
            const y = b.bottom - b.height * 0.16, h = H - y;
            const e = g.createLinearGradient(0, y, 0, y + b.height * 0.2); e.addColorStop(0, "rgba(16,0,8,0)"); e.addColorStop(1, "rgba(16,0,8,1)"); g.fillStyle = e; g.fillRect(0, y, W, h);
// 縦長の画面：絵の下は、城を重ねずに、赤い靄だけを底へ沈める
            const m = g.createRadialGradient(W / 2, H * 1.08, 0, W / 2, H * 1.08, W * 0.95); m.addColorStop(0, "rgba(120,8,28,0.42)"); m.addColorStop(1, "rgba(120,8,28,0)"); g.fillStyle = m; g.fillRect(0, b.bottom, W, H - b.bottom);
        }
    }

    function fit() {
        W = innerWidth; H = cv.clientHeight || innerHeight; D = window.RyuPace ? RyuPace.fit(1.25) : 1;
        cv.width = Math.round(W * D); cv.height = Math.round(H * D); box = layer.getBoundingClientRect(); dress();
    }

    // 粒の種
    const r0 = seeded(31), P = Array.from({ length: small ? 90 : 170 }, () => ({ x: r0(), y: r0(), z: 0.35 + r0() * 0.9, s: r0() * TAU, v: 0.5 + r0(), k: r0() }));
    const BATS = Array.from({ length: small ? 6 : 11 }, () => ({ y: 0.08 + r0() * 0.4, v: 0.012 + r0() * 0.02, s: r0(), z: 0.35 + r0() * 0.9, f: 5 + r0() * 4, d: r0() < 0.5 ? 1 : -1 }));
    const EYES = Array.from({ length: small ? 34 : 70 }, () => ({ x: r0(), y: 0.45 + Math.pow(r0(), 0.6) * 0.55, z: 0.4 + r0(), s: r0() * 30, t: r0() }));
    const blot = (rgb) => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.4, `rgba(${rgb},0.4)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return c; };
    const RED = blot("150,8,26"), FLAME = blot("255,112,30"), PALE = blot("190,200,255");

    const petal = (x, y, s, a, turn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(turn))); ctx.beginPath(); ctx.moveTo(0, s); ctx.bezierCurveTo(-s * 1.1, s * 0.1, -s * 0.7, -s, -s * 0.12, -s * 0.86); ctx.lineTo(0, -s * 0.66); ctx.lineTo(s * 0.12, -s * 0.86); ctx.bezierCurveTo(s * 0.7, -s, s * 1.1, s * 0.1, 0, s); ctx.fill(); ctx.restore(); };

    const AIR = {
        moon(a, t) {
            ctx.fillStyle = "#0a0208";
            BATS.forEach((b) => { const u = (b.s + t * b.v) % 1.2 - 0.1, x = (b.d > 0 ? u : 1 - u) * W, y = (b.y + 0.03 * Math.sin(t * 0.7 + b.s * 9)) * H, s = 12 * b.z + 5, f = Math.sin(t * b.f + b.s * 9) * 0.6;
                const near = Math.hypot(x - box.left - box.width * 0.28, y - box.top - box.height * 0.27) / box.height; ctx.globalAlpha = a * 0.95 * clamp((near - 0.27) * 9, 0, 1); ctx.beginPath(); ctx.moveTo(x, y + s * 0.25); for (const d of [1, -1]) { ctx.moveTo(x, y - s * 0.1); ctx.quadraticCurveTo(x + d * s * 0.5, y - s * (0.55 + f), x + d * s * 1.35, y - s * (0.2 + f * 0.9)); ctx.quadraticCurveTo(x + d * s * 0.98, y - s * f * 0.35, x + d * s * 0.86, y + s * (0.2 - f * 0.3)); ctx.quadraticCurveTo(x + d * s * 0.6, y - s * 0.02, x + d * s * 0.42, y + s * 0.26); ctx.quadraticCurveTo(x + d * s * 0.22, y + s * 0.06, x, y + s * 0.42); } ctx.fill();
                ctx.beginPath(); ctx.moveTo(x - s * 0.13, y - s * 0.06); ctx.lineTo(x - s * 0.11, y - s * 0.3); ctx.lineTo(x, y - s * 0.17); ctx.lineTo(x + s * 0.11, y - s * 0.3); ctx.lineTo(x + s * 0.13, y - s * 0.06); ctx.fill(); });
        },
        blood(a, t) { ctx.globalCompositeOperation = "screen"; for (let i = 0; i < 9; i++) { const p = P[i], y = 1.1 - ((t * 0.018 * p.v + p.y) % 1.3), s = Math.max(W, H) * (0.3 + 0.24 * p.z); ctx.globalAlpha = a * 0.5 * clamp(Math.min(y + 0.1, 1.1 - y) * 2.4, 0, 1); ctx.drawImage(RED, (p.x + 0.04 * Math.sin(t * 0.2 + p.s)) * W - s / 2, y * H - s / 3, s, s * 0.66); } ctx.globalCompositeOperation = "source-over"; },
        rain(a, t) { ctx.lineCap = "round"; P.forEach((p) => { const y = (p.y + t * (0.75 + 0.5 * p.z)) % 1.15 - 0.08, x = ((p.x + y * -0.05) % 1 + 1) % 1, l = 26 * p.z + 12; ctx.globalAlpha = a * (0.3 + 0.45 * p.k) * Math.min(1, p.z); ctx.strokeStyle = p.k > 0.6 ? "#ff4a58" : "#b01226"; ctx.lineWidth = 1.1 * p.z; ctx.beginPath(); ctx.moveTo(x * W, y * H); ctx.lineTo(x * W - l * 0.07, y * H + l); ctx.stroke(); });
            const g = ctx.createLinearGradient(0, H * 0.6, 0, H); g.addColorStop(0, "rgba(120,0,18,0)"); g.addColorStop(1, `rgba(120,0,18,${0.4 * a})`); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); },
        fire(a, t) { ctx.globalCompositeOperation = "lighter"; const fl = 0.8 + 0.2 * Math.sin(t * 7.3) * Math.sin(t * 3.1), g = ctx.createLinearGradient(0, H, 0, H * 0.35); g.addColorStop(0, `rgba(255,96,16,${0.5 * a * fl})`); g.addColorStop(0.45, `rgba(190,30,10,${0.2 * a * fl})`); g.addColorStop(1, "rgba(120,0,0,0)"); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
            const N = small ? 18 : 34; for (let i = 0; i < N; i++) { const p = P[i], c = t * (0.5 + 0.4 * p.v) + p.s, hi = H * (0.13 + 0.26 * p.y * p.y + 0.06 * Math.sin(c * 3)), bw = W * (0.012 + 0.022 * p.z) + 9, x0 = p.x * W; for (const [k, col] of [[1, "200,34,8"], [0.62, "255,110,20"], [0.3, "255,214,120"]]) { const q = ctx.createLinearGradient(0, H * 1.02, 0, H * 1.02 - hi * (0.5 + 0.5 * k)); q.addColorStop(0, `rgba(${col},${0.3 * a})`); q.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = q; ctx.beginPath(); for (let d = -1; d <= 1; d += 2) for (let j = 0; j <= 9; j++) { const u = (d < 0 ? j : 9 - j) / 9, wob = (Math.sin(c * 4 - u * 5) * 0.6 + Math.sin(c * 7 - u * 11) * 0.25) * bw * u * 1.4; ctx.lineTo(x0 + wob + d * bw * k * Math.pow(1 - u, 0.85) * (0.75 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 2.2))), H * 1.02 - hi * u * (0.5 + 0.5 * k)); } ctx.closePath(); ctx.fill(); } }
            ctx.globalCompositeOperation = "source-over"; AIR.ember(a, t, 1); },
        ember(a, t, more) { ctx.globalCompositeOperation = "lighter"; P.forEach((p) => { if (p.k > (more ? 0.9 : 0.4)) return; const l = (p.y + t * 0.055 * p.v * (more ? 2 : 1)) % 1, x = (p.x + 0.03 * Math.sin(l * 9 + p.s)) * W, y = (1.02 - l) * H, s = (2 + 5 * p.z) * (1 - l * 0.6); ctx.globalAlpha = a * (1 - l) * (0.55 + 0.45 * Math.sin(t * 5 * p.v + p.s)); ctx.drawImage(FLAME, x - s * 2, y - s * 2, s * 4, s * 4); ctx.fillStyle = "#ffd9a0"; ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6); }); ctx.globalCompositeOperation = "source-over"; },
        ring(a, t) { AIR.fire(a * 0.55, t); ctx.save(); ctx.globalCompositeOperation = "lighter"; const cx = box.left + box.width * 0.3, cy = box.top + box.height * 0.42, R = box.height * 0.47, N = small ? 44 : 76; for (let i = 0; i < N; i++) { const p = P[i % P.length], n = i / N * TAU + t * 0.16, k = 0.6 + 0.4 * Math.sin(t * 4 * p.v + p.s), r = R * (1 + 0.035 * Math.sin(n * 5 + t * 2)), s = R * (0.13 + 0.12 * k) * (0.7 + p.z * 0.5); ctx.globalAlpha = a * 0.34 * k; const x = cx + Math.cos(n) * r, y = cy + Math.sin(n) * r; ctx.save(); ctx.translate(x, y); ctx.rotate(n + Math.PI / 2 + 0.5); ctx.scale(1.7, 0.72); ctx.drawImage(FLAME, -s, -s, s * 2, s * 2); ctx.restore(); } ctx.restore(); },
        flower(a, t) { ctx.globalAlpha = 1; ctx.fillStyle = `rgba(18,22,66,${0.34 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = a * 0.3; const s = Math.max(W, H); ctx.drawImage(PALE, W * 0.3 - s / 2, -s * 0.5, s, s); ctx.globalCompositeOperation = "source-over";
            P.forEach((p) => { if (p.k > 0.42) return; const l = (p.y + t * 0.03 * p.v) % 1.1, x = ((p.x + l * 0.16 + 0.025 * Math.sin(t * 0.8 * p.v + p.s)) % 1) * W, y = (l - 0.05) * H; ctx.globalAlpha = a * (0.55 + 0.4 * p.z) * clamp((1.05 - l) * 6, 0, 1); ctx.fillStyle = p.k < 0.16 ? "#ffd6e2" : p.k < 0.3 ? "#f6f1ff" : "#f2a9c2"; petal(x, y, 3.5 + 5 * p.z, t * 0.5 * p.v + p.s, t * 1.1 * p.v + p.s); }); },
        eyes(a, t) { const g = ctx.createLinearGradient(0, H * 0.35, 0, H); g.addColorStop(0, "rgba(4,0,3,0)"); g.addColorStop(1, `rgba(4,0,3,${0.86 * a})`); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); EYES.forEach((e) => { const b = (t + e.s) % (5 + e.t * 6), open = b < 0.22 ? Math.abs(b - 0.11) / 0.11 : 1, s = (2.6 + 4 * (e.y - 0.4)) * e.z * 1.5, x = e.x * W, y = e.y * H, al = a * clamp((e.y - 0.42) * 3.4, 0, 1); ctx.fillStyle = "#ff3a48"; ctx.globalAlpha = al; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * s * 0.5, y + s * 0.18); ctx.quadraticCurveTo(x + d * s * 1.2, y - s * 0.75 * open, x + d * s * 2, y - s * 0.32); ctx.quadraticCurveTo(x + d * s * 1.3, y + s * 0.5 * open, x + d * s * 0.5, y + s * 0.18); ctx.fill(); } }); },
        ash(a, t) { ctx.globalAlpha = 1; ctx.fillStyle = `rgba(8,6,8,${0.42 * a})`; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#cfc6c6"; P.forEach((p) => { if (p.k > 0.75) return; const l = (p.y + t * 0.022 * p.v) % 1.05, x = ((p.x + 0.03 * Math.sin(t * 0.35 * p.v + p.s)) % 1) * W; ctx.globalAlpha = a * 0.5 * p.z * clamp((1 - l) * 5, 0, 1); ctx.save(); ctx.translate(x, l * H); ctx.rotate(t * 0.4 * p.v + p.s); ctx.fillRect(-1.6 * p.z, -0.8 * p.z, 3.2 * p.z, 1.7 * p.z); ctx.restore(); }); }
    };

    // いま読んでいるところ
    const marks = [...document.querySelectorAll("[data-air]")], W8 = {}; Object.keys(AIR).forEach((k) => { W8[k] = 0; }); W8.moon = 1;
    let now = "moon";
    function read() { const y = innerHeight * 0.55; let k = "moon"; marks.forEach((m) => { const b = m.getBoundingClientRect(); if (b.top < y && b.bottom > innerHeight * 0.2) k = m.dataset.air; }); if (scrollY < innerHeight * 0.5) k = "moon"; now = k; }
    addEventListener("scroll", read, { passive: true });

    let last = 0, drawn = "";
    function frame(ms) {
        requestAnimationFrame(frame);
        const dt = Math.min(0.1, (ms - last) / 1000); last = ms; let live = false;
        for (const k in W8) { const g = k === now ? 1 : 0; W8[k] += (g - W8[k]) * (1 - Math.exp(-dt / 0.9)); if (Math.abs(g - W8[k]) < 0.004) W8[k] = g; else live = true; }
        const arrived = document.body.classList.contains("is-arrived"), key = now + W + H + (sky.ok && castle.ok && spire.ok);
        if (still() && !live && drawn === key && arrived && fade >= 1) return;
        // 炎や蝙蝠は毎秒30回ほど、落ちる雨だけは細かく
        if (window.RyuPace && !RyuPace.due(ms, inked, !live && now !== "rain" && fade >= 1)) return; const df = Math.min(0.1, (ms - inked) / 1000); inked = ms; drawn = key;
        const t = still() ? 8 : ms / 1000;
        ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H); if (!arrived) return;
        fade = Math.min(1, fade + df / 1.6); ctx.globalAlpha = fade; ctx.drawImage(side, 0, 0, W, H);
        for (const k in W8) if (W8[k] > 0.004) { ctx.globalAlpha = 1; AIR[k](W8[k] * fade, t); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
    }
    let fade = 0, inked = 0;
    addEventListener("resize", fit); fit(); read(); requestAnimationFrame(frame);

})();
