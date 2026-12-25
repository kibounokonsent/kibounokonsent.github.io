/* =========================================================
   龍の世界 / 悠久の楽園 ― 楽園に暮らす者たち（動く姿）
   =========================================================
   動きながら過ごすのは、作者の絵が載っている者だけ（いまはエカマータとリリン）。
   絵が増えたら、eden-actors.js に部品を足して、nursery と同じように動かす。
   ほかは景色の一部として動くもの：
     flock     鳥の姿の天使族。塔や巣から飛び立ち、灯りを運び、ただ巡り、水辺で休む
     sephirot  大樹の扉の十の光。それぞれの間合いで光り、光を渡し合う
     seraph    熾天使の内の天体
     retinue   龍の傍らを巡る鳥たち

   使い方： const lives = EdenLives(canvas, { art: "…/eden/places/" });
            lives.begin(幅, 高さ, 倍率, 時刻, 経過秒); lives.xxx(…); lives.end();
   ========================================================= */

(function () {

    "use strict";

    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const ease = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
    const mix = (a, b, t) => a + (b - a) * t;
    const rand = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v); };

    window.EdenLives = function (canvas, opt) {

        const cx = canvas.getContext("2d");
        let W = 0, H = 0, T = 0, dt = 0, hits = [], used = false;

        /* ---------- 光のにじみ（使い回す小さな絵） ---------- */

        const glows = {};
        function glow(x, y, r, rgb, a) {
            if (a < 0.004 || r < 0.5) return;
            let g = glows[rgb];
            if (!g) {
                g = glows[rgb] = document.createElement("canvas");
                g.width = g.height = 64;
                const c = g.getContext("2d"), q = c.createRadialGradient(32, 32, 0, 32, 32, 32);
                q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.18, `rgba(${rgb},.55)`); q.addColorStop(0.5, `rgba(${rgb},.13)`); q.addColorStop(1, `rgba(${rgb},0)`);
                c.fillStyle = q; c.fillRect(0, 0, 64, 64);
            }
            cx.globalAlpha = Math.min(1, a);
            cx.drawImage(g, x - r, y - r, r * 2, r * 2);
        }

        /* ---------- 鳥 ----------
           翼は肩と手首の二つで折れる。打ちおろしでは伸ばしきり、打ち上げでは手首をたたむ。
           s 片翼の長さ、yaw 向き（0 右、π/2 奥）、ph 羽ばたきの位相、amp 振り幅（0 で滑空） */
        const TILT = 0.34;
        function bird(x, y, s, yaw, slope, ph, amp, rgb, a, raise) {
            if (a < 0.01) return;
            const cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(slope), sr = Math.sin(slope);
            const P = (f, l, u) => {
                const px = f * cy - l * sy, py = -u + TILT * (f * sy + l * cy) * 0.8;
                return [x + (px * cr - py * sr) * s, y + (px * sr + py * cr) * s];
            };
            cx.globalAlpha = a;
            cx.fillStyle = `rgb(${rgb})`;
            const up = Math.max(0, Math.cos(ph)), q = (raise || 0.10) + amp * Math.sin(ph), q2 = q * 0.55 + amp * 1.05 * Math.sin(ph - 0.85) - 0.06, out = 0.60 * (1 - 0.38 * up * Math.min(1, amp * 1.6));
            [-1, 1].forEach((k) => {
                const wl = 0.44 * Math.cos(q), wu = 0.44 * Math.sin(q), tl = wl + out * Math.cos(q2), tu = wu + out * Math.sin(q2);
                const A = P(0.13, 0.03 * k, 0.02), B = P(0.22, wl * k, wu), C = P(-0.06 - 0.10 * up * amp, tl * k, tu), D = P(-0.20, (wl + 0.10) * k, wu * 0.96 + (tu - wu) * 0.16), E = P(-0.21, 0.03 * k, 0);
                const b1 = P(0.20, (wl + (tl - wl) * 0.6) * k, wu + (tu - wu) * 0.62), d1 = P(-0.19, (wl + (tl - wl) * 0.62) * k, wu + (tu - wu) * 0.55);
                cx.beginPath();
                cx.moveTo(A[0], A[1]);
                cx.lineTo(B[0], B[1]);
                cx.quadraticCurveTo(b1[0], b1[1], C[0], C[1]);
                cx.quadraticCurveTo(d1[0], d1[1], D[0], D[1]);
                cx.lineTo(E[0], E[1]);
                cx.fill();
            });
            // 胴と尾
            const h = P(0.36, 0, 0.03), m1 = P(0.06, 0.075, 0.075), m2 = P(0.06, -0.075, -0.075), t1 = P(-0.50, 0.10, 0), t2 = P(-0.50, -0.10, 0);
            cx.beginPath();
            cx.moveTo(h[0], h[1]); cx.quadraticCurveTo(m1[0], m1[1], t1[0], t1[1]); cx.lineTo(t2[0], t2[1]); cx.quadraticCurveTo(m2[0], m2[1], h[0], h[1]);
            cx.fill();
            cx.beginPath(); cx.ellipse((h[0] + m1[0] + m2[0]) / 3, (h[1] + m1[1] + m2[1]) / 3, s * (0.07 + 0.12 * Math.abs(cy)), s * 0.075, slope, 0, TAU); cx.fill();
        }

        // とまっている鳥。look で向きが変わる
        function sitting(x, y, s, look, rgb, a) {
            cx.globalAlpha = a; cx.fillStyle = `rgb(${rgb})`;
            cx.beginPath(); cx.ellipse(x, y - s * 0.22, s * 0.30, s * 0.19, -0.42 * look, 0, TAU); cx.fill();
            cx.beginPath(); cx.arc(x + s * 0.23 * look, y - s * 0.42, s * 0.115, 0, TAU); cx.fill();
            cx.beginPath(); cx.moveTo(x - s * 0.16 * look, y - s * 0.24); cx.lineTo(x - s * 0.58 * look, y - s * 0.02); cx.lineTo(x - s * 0.14 * look, y - s * 0.06); cx.fill();
        }

        /* ---------- 鳥の姿の天使族 ----------
           spots とまる所（絵の中の割合）。work 灯りを運ぶ者の割合 */
        function flock(o) {
            const list = Array.from({ length: o.n }, (_, i) => {
                const f = (n) => rand(i + (o.seed || 0) * 31, n);
                const roam = f(1) < (o.roam || 0);                          // 働かず、ただ巡っている者
                return { i, f, roam, work: !roam && f(2) < (o.work || 0), at: Math.floor(f(3) * o.spots.length), to: 0, t: -f(4) * 16, d: 0, look: f(5) < 0.5 ? -1 : 1, size: 0.75 + 0.5 * f(6), ph: f(7) * TAU, lit: 0 };
            });
            function depart(b) {
                let k = b.at;
                while (k === b.at) k = Math.floor(Math.random() * o.spots.length);
                const p = o.spots[b.at], q = o.spots[k], len = Math.hypot(q[0] - p[0], (q[1] - p[1]) * o.ratio);
                b.to = k; b.t = 0; b.d = 3.2 + len * (o.slow || 26) * (0.8 + 0.4 * Math.random());
                b.lift = (0.03 + len * 0.22) * (0.6 + Math.random()); b.bend = (Math.random() - 0.5) * 0.10; b.deep = (Math.random() - 0.5) * 0.9;
                b.look = q[0] > p[0] ? 1 : -1;
            }
            // 絵の割合 → 画面。map は [x, y]、k は画面での鳥の大きさ
            return function (map, size, a, rgb, water) {
                if (a < 0.01) return;
                used = true;
                list.forEach((b) => {
                    const s = size * b.size;
                    if (b.roam) {
                        const c = o.circles[b.i % o.circles.length], w = (0.10 + 0.07 * b.f(8)) * (b.f(9) < 0.5 ? -1 : 1), an = T * w + b.f(10) * TAU, r = 0.55 + 0.6 * b.f(11);
                        const x = c[0] + Math.cos(an) * c[2] * r, y = c[1] + (Math.sin(an) * c[2] * 0.30 * r + 0.018 * Math.sin(T * 0.23 + b.ph)) / 1, back = Math.sin(an) < 0;
                        const [X, Y] = map(x, y), beat = Math.max(0, Math.sin(T * 0.5 + b.ph) * 1.4 - 0.5);
                        const hide = back && o.hide ? o.hide(x, y) : 1;
                        bird(X, Y, s * (back ? 0.82 : 1.05), Math.atan2(Math.cos(an) * w * 0.8, -Math.sin(an) * w), 0.10 * Math.cos(an), T * 13 * (1.1 - 0.25 * b.size) + b.ph, 0.62 * Math.min(1, beat), rgb, a * hide * (back ? 0.62 : 0.92));
                        if (water) mirrored(X, Y, water, s, rgb, a * hide * 0.18);
                        return;
                    }
                    b.t += dt;
                    if (b.t < 0 || b.to === b.at) {                          // とまっている
                        if (b.t >= 0) { depart(b); return; }
                        const p = o.spots[b.at], [X, Y] = map(p[0] + (b.f(12) - 0.5) * (o.spread || 0.012), p[1]);
                        if (Math.random() < dt * 0.12) b.look *= -1;         // ときどき向きを変える
                        b.lit = Math.max(0, b.lit - dt * 0.35);
                        if (b.lit > 0) glow(X, Y, s * 3.4, "255,214,140", a * 0.8 * b.lit);
                        sitting(X, Y + Math.sin(T * 1.7 + b.ph) * s * 0.02, s * 0.8, b.look, rgb, a * 0.9);
                        return;
                    }
                    const u = clamp(b.t / b.d, 0, 1), k = u * u * (3 - 2 * u) * 0.5 + u * 0.5, p = o.spots[b.at], q = o.spots[b.to];
                    const pos = (k) => [mix(p[0], q[0], k) + b.bend * Math.sin(Math.PI * k), mix(p[1], q[1], k) - b.lift * Math.sin(Math.PI * Math.pow(k, 0.8))];
                    const [x, y] = pos(k), [x2, y2] = pos(Math.min(1, k + 0.01));
                    const [X, Y] = map(x, y), [X2, Y2] = map(x2, y2), dx = X2 - X, dy = Y2 - Y;
                    const start = 1 - ease(u / 0.22), end = ease((u - 0.86) / 0.10), cruise = 0.42 * ease(Math.sin(T * 0.9 + b.ph) * 1.6);
                    const amp = Math.max(start * 0.95, end * 0.75, cruise), hz = 11.5 + 5 * Math.max(start, end);
                    b.ph += dt * hz;
                    const yaw = Math.atan2(b.deep * Math.sin(Math.PI * u) + 0.12, Math.sign(dx) || 1), slope = clamp(Math.atan2(dy, Math.abs(dx) + 0.001) * 0.45, -0.5, 0.5) * (Math.sign(dx) || 1) - end * 0.5 * (Math.sign(dx) || 1);
                    if (b.work) { glow(X, Y + s * 0.42, s * 1.5, "255,214,140", a * 0.85); }
                    bird(X, Y, s * (1 + b.deep * 0.25 * Math.sin(Math.PI * u)), yaw, slope, b.ph, amp, rgb, a * 0.94);
                    if (water) mirrored(X, Y, water, s, rgb, a * 0.18);
                    if (u >= 1) { b.at = b.to; b.t = -(3 + Math.random() * (b.work ? 5 : 15)); b.lit = b.work ? 1 : 0; }
                });
            };
        }

        // 水に映る、かすかな影
        function mirrored(X, Y, hz, s, rgb, a) {
            if (Y >= hz) return;
            const y = hz + (hz - Y) / 2.3;
            if (y > H) return;
            cx.globalAlpha = a; cx.fillStyle = `rgb(${rgb})`;
            cx.beginPath(); cx.ellipse(X + Math.sin(T * 2 + y * 0.2) * s * 0.10, y, s * 0.62, s * 0.09, 0, 0, TAU); cx.fill();
        }

        /* ---------- 熾天使：内に抱く天体が、それぞれの速さで巡る ----------
           冥王星の軌道だけは、いまは巡る者がいない */
        const SPHERES = [[2.4, "ヘルメシエル"], [3.3, "アフロディエル"], [2.8, "アレシエル"], [6.6, "ゼウシエル"], [5.6, "サトゥルニエル"], [4.3, "ウラニエル"], [4.2, "ネプチュニエル"]];
        function seraph(x, y, r, a) {
            if (a < 0.01) return;
            used = true;
            const tilt = -0.157, ct = Math.cos(tilt), st = Math.sin(tilt), q = r / 100;
            cx.strokeStyle = "#fff";
            cx.lineWidth = Math.max(0.7, q * 0.7);
            const ring = (i) => r * (0.16 + 0.105 * i);
            for (let i = 0; i < 9; i++) {
                cx.globalAlpha = a * (i === 8 ? 0.30 : 0.42);
                if (i === 8) cx.setLineDash([q * 3, q * 7]);                 // 離れていった、冥王星の軌道
                cx.beginPath(); cx.ellipse(x, y, ring(i), ring(i) * 0.30, tilt, 0, TAU); cx.stroke();
                cx.setLineDash([]);
            }
            const bodies = SPHERES.map(([z], i) => {
                const R = ring(i + 1), an = T * 0.62 / Math.pow(1 + i * 0.62, 1.15) + i * 2.4, c = Math.cos(an) * R, s = Math.sin(an) * R * 0.30;
                return { x: x + c * ct - s * st, y: y + c * st + s * ct, front: Math.sin(an), z: z * Math.max(0.72, q), i };
            }).sort((p, k) => p.front - k.front);
            const sun = () => { const p = 1 + 0.05 * Math.sin(T * 0.9); glow(x, y, r * 0.62 * p, "255,255,255", a * 0.75); cx.globalAlpha = a; cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(x, y, r * 0.085 * p, 0, TAU); cx.fill(); };
            let shone = false;
            bodies.forEach((b) => {
                if (!shone && b.front > 0) { sun(); shone = true; }
                const k = 1 + 0.16 * b.front;
                glow(b.x, b.y, b.z * 3.6, "255,255,255", a * 0.42);
                cx.globalAlpha = a * (0.80 + 0.20 * b.front); cx.fillStyle = "#fff";
                cx.beginPath(); cx.arc(b.x, b.y, b.z * k, 0, TAU); cx.fill();
                if (b.i === 4) { cx.lineWidth = Math.max(0.8, q); cx.beginPath(); cx.ellipse(b.x, b.y, b.z * 2.1, b.z * 0.62, -0.42, 0, TAU); cx.stroke(); }
            });
            if (!shone) sun();
        }

        /* ---------- セフィロト：十の意思。それぞれの間合いで光り、光を渡し合う ---------- */

        const calls = [];
        function sephirot(pts, paths, a) {
            if (a < 0.01) return;
            used = true;
            pts.forEach(([x, y, k = 1], i) => {
                const w = 0.55 + 0.45 * Math.sin(T * (0.42 + 0.11 * (i * 7 % 10) / 3) + i * 1.9);
                pts[i].w = w;
                glow(x, y, 26 + 26 * w, "255,226,170", k * a * (0.25 + 0.55 * w));
            });
            if (dt && calls.length < 5 && Math.random() < dt * 0.9) { const p = paths[Math.floor(Math.random() * paths.length)], r = Math.random() < 0.5; calls.push({ a: p[r ? 0 : 1], b: p[r ? 1 : 0], t: 0, d: 1.6 + Math.random() * 1.4 }); }
            for (let i = calls.length - 1; i >= 0; i--) {
                const c = calls[i]; c.t += dt;
                if (c.t > c.d) { calls.splice(i, 1); if (Math.random() < 0.55) { const n = paths.filter((p) => p[0] === c.b || p[1] === c.b); const p = n[Math.floor(Math.random() * n.length)]; calls.push({ a: c.b, b: p[0] === c.b ? p[1] : p[0], t: 0, d: 1.6 + Math.random() * 1.4 }); } continue; }
                for (let k = 0; k < 7; k++) {
                    const u = ease(c.t / c.d - k * 0.035), p = pts[c.a], q = pts[c.b];
                    glow(mix(p[0], q[0], u), mix(p[1], q[1], u), 9 - k, "255,246,220", a * (0.9 - k * 0.12));
                }
            }
        }

        /* ---------- 龍の傍らを巡る天使たち ---------- */

        const court = Array.from({ length: 40 }, (_, i) => ({ r: 0.72 + 0.75 * rand(i, 21), a: rand(i, 22) * TAU, h: (rand(i, 23) - 0.5) * 1.5, s: 0.6 + 0.8 * rand(i, 24), w: 0.7 + 0.6 * rand(i, 25), ph: rand(i, 26) * TAU }));
        // R 巡る輪の大きさ、size 鳥の大きさ、part "back"（龍のうしろ）か "front" か ""（両方）
        function retinue(x, y, R, size, a, n) {
            if (a < 0.01) return;
            used = true;
            court.slice(0, n || court.length).forEach((b) => {
                const an = b.a + T * 0.045 * b.w / b.r, f = Math.sin(an), X = x + Math.cos(an) * R * b.r, Y = y + f * R * b.r * 0.20 + b.h * R * 0.42 + Math.sin(T * 0.3 + b.ph) * 4;
                const beat = Math.max(0, Math.sin(T * 0.42 + b.ph) * 1.5 - 0.4), inside = 1 - Math.min(1, Math.hypot(X - x, (Y - y) * 1.1) / (R * 0.62));
                bird(X, Y, size * b.s * (1 + 0.28 * f), an + Math.PI / 2, 0, T * 9.5 + b.ph, 0.6 * Math.min(1, beat), "255,255,255", a * (0.55 + 0.30 * f) * (f < 0 ? 1 - ease(inside * 3) : 1));
            });
        }

        /* ---------- 名のある者に触れる ---------- */

        const tag = opt.tag || null;
        let hover = null;
        const near = (x, y) => { let best = null, d = 1; hits.forEach((h) => { const k = Math.hypot(x - h.x, y - h.y) / h.r; if (k < d) { d = k; best = h; } }); return best; };
        const free = (e) => !(e.target.closest && e.target.closest("a,button,dialog,input,select,.ryu-tuning,.pane p,.pane li"));
        if (opt.open) {
            document.addEventListener("click", (e) => { const h = free(e) && near(e.clientX, e.clientY); if (h) opt.open(h.name); });
            document.addEventListener("pointermove", (e) => { hover = e.pointerType === "mouse" && free(e) ? [e.clientX, e.clientY] : null; }, { passive: true });
        }

        return {
            glow, bird, sitting, flock, seraph, sephirot, retinue,
            ctx: cx, touch() { used = true; },          // 自分で描くとき、次の回に消してもらう
            begin(w, h, d, t, delta) {
                W = w; H = h; T = t; dt = delta; hits = [];
                const cw = Math.round(w * d), ch = Math.round(h * d);
                if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
                cx.setTransform(d, 0, 0, d, 0, 0);
                if (used) { cx.globalAlpha = 1; cx.clearRect(0, 0, w, h); }
                used = false;
            },
            end() {
                cx.globalAlpha = 1;
                if (!tag) return;
                const h = hover && near(hover[0], hover[1]);
                document.documentElement.style.cursor = h ? "pointer" : "";
                if (h) { if (tag.textContent !== h.name) tag.textContent = h.name; tag.style.transform = `translate(${Math.round(h.x)}px,${Math.round(Math.max(20, h.y - Math.min(h.r, 70) - 16))}px) translate(-50%,-50%)`; }
                tag.classList.toggle("is-on", !!h);
            }
        };

    };

})();
