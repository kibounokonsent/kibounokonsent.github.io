/* =========================================================
   龍の世界 / コンセントズ ― 空虚の光線で壁が壊れ、やがて直る
   =========================================================
   いま見えている壁（と作者の枠の絵）を写し取り、ひび割れの形に切って飛ばす。
   鉄筋コンクリートの壁に穴があくときの順を手本にした：
     中心は細かく砕け、外へ行くほど大きな塊 → 放射状のひび → 縁は斜めに欠けて厚みが見え、格子の鉄筋が残る → 粉塵
   穴の向こうは、暗く果てのない外。
   落ちた塊は、しばらくすると浮き上がり、外側から順にはまっていく。
   直りきる前にもう一度撃たれたら、穴はそのままに、いまある所から塊を飛ばし直す（again）。

   make(絵を描く canvas) → { aim(当たる所, 壁の写し, 細かさ), fire(いま), draw(いま), clear() }
   割る準備は重いので、aim から fire までのあいだに少しずつ進める
   ========================================================= */

(() => {

    const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
    const WAIT = 4.6, HEAL = 4.4, FADE = 1.1;                                 // 崩れてから浮きはじめるまで、はまり終えるまで、継ぎ目が消えるまで（秒）

    function make(cv) {
        const g = cv.getContext("2d"); let run = null, job = null, dirty = false;
        const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
        const trace = (c, p, dx = 0, dy = 0) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0] + dx, q[1] + dy) : c.moveTo(q[0] + dx, q[1] + dy)); c.closePath(); };

        // hit = { x, y, rx, ry, floor, W, H }（画面の px）
        function* forge(hit, wall, D) {
            const { x: cx, y: cy, rx, ry, floor, W, H } = hit, rnd = Math.random;

            /* 割れ方：中心ほど細かい輪に種をまき、いちばん近い種ごとに区切る */
            const seeds = [[0, 0]], RING = [0.17, 0.36, 0.6, 0.9, 1.28, 1.75];
            RING.forEach((r, k) => { const n = [6, 9, 11, 12, 13, 13][k], o = rnd() * TAU; for (let i = 0; i < n; i++) { const a = o + (i + (rnd() - 0.5) * 0.7) / n * TAU, q = r * (1 + (rnd() - 0.5) * 0.3); seeds.push([Math.cos(a) * q, Math.sin(a) * q]); } });
            const cells = seeds.map(([sx, sy], i) => {
                let p = [[-2.4, -2.4], [2.4, -2.4], [2.4, 2.4], [-2.4, 2.4]];
                seeds.forEach(([ox, oy], j) => { if (i === j) return; const nx = ox - sx, ny = oy - sy, m = (ox * ox + oy * oy - sx * sx - sy * sy) / 2, side = (q) => q[0] * nx + q[1] * ny - m, out = []; p.forEach((a, k) => { const b = p[(k + 1) % p.length], u = side(a), v = side(b); if (u <= 0) out.push(a); if (u * v < 0) { const t = u / (u - v); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); p = out; });
                return { r: Math.hypot(sx, sy), p };
            });
            // となりと同じ点を通るまま、角をわずかに崩して直線ばかりにしない
            const bent = new Map(), corner = (q) => { const k = q.map((v) => v.toFixed(3)).join(); if (!bent.has(k)) bent.set(k, [cx + (q[0] + (rnd() - 0.5) * 0.05) * rx, cy + (q[1] + (rnd() - 0.5) * 0.05) * ry]); return bent.get(k); };
            const mids = new Map(), rough = (a, b) => { const k = [a, b].map((q) => q.map((v) => v.toFixed(1)).join()).sort().join("|"); if (!mids.has(k)) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = (rnd() - 0.5) * l * 0.16, t = 0.35 + rnd() * 0.3; mids.set(k, [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / (l || 1) * o, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / (l || 1) * o]); } return mids.get(k); };
            cells.forEach((c) => { const q = c.p.map(corner); c.q = q.flatMap((a, i) => [a, rough(a, q[(i + 1) % q.length])]); c.edge = 0.98 + (rnd() - 0.5) * 0.34; });
            const gone = cells.filter((c) => c.r < c.edge && c.q.length > 5);

            yield;

            /* 穴の向こうと、縁の厚み、鉄筋 */
            const hole = sheet(cv.width, cv.height), h = hole.getContext("2d"); h.scale(D, D); h.save(); h.beginPath(); gone.forEach((c) => c.q.forEach((q, i) => i ? h.lineTo(q[0], q[1]) : h.moveTo(q[0], q[1]))); h.clip("nonzero");
            const deep = h.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry) * 1.25); deep.addColorStop(0, "#12141c"); deep.addColorStop(0.5, "#07080d"); deep.addColorStop(1, "#020204"); h.fillStyle = deep; h.fillRect(0, 0, W, H);
            const mist = h.createRadialGradient(cx + rx * 0.2, cy - ry * 0.3, 0, cx + rx * 0.2, cy - ry * 0.3, rx * 0.9); mist.addColorStop(0, "rgba(126,132,160,0.20)"); mist.addColorStop(1, "rgba(126,132,160,0)"); h.fillStyle = mist; h.fillRect(0, 0, W, H);
            for (let i = 0; i < 150; i++) { const s = rnd() ** 4 * 1.5 + 0.35; h.fillStyle = `rgba(${rnd() < 0.2 ? "255,240,180" : "215,222,240"},${0.2 + rnd() * 0.6})`; h.beginPath(); h.arc(cx + (rnd() * 2 - 1) * rx * 1.2, cy + (rnd() * 2 - 1) * ry * 1.2, s, 0, TAU); h.fill(); }

            yield;
            // 縁：残った壁に接する辺から、奥へ向けて厚みを描く
            const count = new Map(), name = (a, b) => [a, b].map((q) => q.map((v) => v.toFixed(1)).join()).sort().join("|"); gone.forEach((c) => c.q.forEach((a, i) => { const b = c.q[(i + 1) % c.q.length], k = name(a, b); count.set(k, (count.get(k) || 0) + 1); }));
            const rim = []; gone.forEach((c) => c.q.forEach((a, i) => { const b = c.q[(i + 1) % c.q.length]; if (count.get(name(a, b)) === 1) rim.push([a, b]); }));
            const T = Math.min(rx, ry) * 0.16, within = new Map(), inner = (q) => { const k = q.map((v) => v.toFixed(1)).join(); if (!within.has(k)) { const d = Math.hypot(q[0] - cx, q[1] - cy) || 1, t = T * (0.65 + rnd() * 0.8); within.set(k, [q[0] - (q[0] - cx) / d * t, q[1] - (q[1] - cy) / d * t - T * 0.12]); } return within.get(k); };
            // 鉄筋：壁の厚みのまん中に格子で入っている。中心は焼き切れ、端が曲がって残る
            const pitch = Math.min(rx, ry) * 0.3, bar = Math.max(1.6, Math.min(rx, ry) * 0.019), reach = (a) => 0.52 + 0.2 * Math.sin(a * 5 + cx) + 0.12 * Math.sin(a * 11);
            const rods = []; for (const flat of [1, 0]) { const n = Math.ceil((flat ? ry : rx) * 1.2 / pitch); for (let i = -n; i <= n; i++) for (const way of [-1, 1]) { const off = (i + 0.35) * pitch, far = flat ? rx : ry, wide = flat ? ry : rx, u = off / wide; if (Math.abs(u) > 1.1) continue; const tip = far * Math.sqrt(Math.max(0, 1 - u * u)) * reach(i * 2.1 + way + flat * 3) * (Math.abs(u) > 0.75 ? 0.2 : 1), curl = (rnd() - 0.35) * pitch * 0.8, k = [[way * far * 1.35, off], [way * (tip + pitch * 0.9), off], [way * tip, off + curl]].map((q) => flat ? [cx + q[0], cy + q[1]] : [cx + q[1], cy + q[0]]); rods.push(k); } }
            const rod = (c, k, color, w) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = "butt"; c.beginPath(); c.moveTo(...k[0]); c.quadraticCurveTo(...k[1], ...k[2]); c.stroke(); };
            rods.forEach((k) => { rod(h, k.map((q) => [q[0] + 1.5, q[1] + bar]), "rgba(0,0,0,0.6)", bar * 1.5); rod(h, k, "#4c4a42", bar * 1.7); rod(h, k.map((q) => [q[0] - bar * 0.25, q[1] - bar * 0.35]), "#9a978a", bar * 0.6); });
            yield; let turn = 0;
            for (const [a, b] of rim) {
                if (++turn % 8 === 0) yield;
                const a2 = inner(a), b2 = inner(b), ny = ((a[1] + b[1]) / 2 - cy) / ry, l = Math.round(74 + 62 * ny + rnd() * 16); h.fillStyle = `rgb(${l + 5},${l + 4},${l - 4})`; h.strokeStyle = h.fillStyle; h.lineWidth = 0.8; trace(h, [a, b, b2, a2]); h.fill(); h.stroke();
                for (let i = 0; i < 7; i++) { const t = rnd(), u = rnd(), x = (a[0] + (b[0] - a[0]) * t) * (1 - u) + (a2[0] + (b2[0] - a2[0]) * t) * u, y = (a[1] + (b[1] - a[1]) * t) * (1 - u) + (a2[1] + (b2[1] - a2[1]) * t) * u, v = l + (rnd() - 0.45) * 60; h.fillStyle = `rgba(${v},${v},${v - 8},0.7)`; h.fillRect(x, y, 1 + rnd() * 2.4, 1 + rnd() * 1.8); }
                h.strokeStyle = `rgba(0,0,0,${0.35 + 0.3 * rnd()})`; h.lineWidth = 1; h.beginPath(); h.moveTo(...a2); h.lineTo(...b2); h.stroke();
            }
            h.restore();
            h.strokeStyle = "rgba(235,232,212,0.5)"; h.lineWidth = 1.1; rim.forEach(([a, b]) => { h.beginPath(); h.moveTo(...a); h.lineTo(...b); h.stroke(); });

            yield;
            // 縁の焼けた光。だんだん冷める
            const heat = sheet(cv.width, cv.height), q = heat.getContext("2d"); q.scale(D, D); q.lineCap = "round"; q.lineJoin = "round";
            for (const [w, a] of [[T * 1.1, 0.10], [T * 0.5, 0.22], [2.2, 0.95]]) { q.strokeStyle = `rgba(255,232,140,${a})`; q.lineWidth = w; q.beginPath(); rim.forEach(([a, b]) => { q.moveTo(...a); q.lineTo(...b); }); q.stroke(); }
            q.beginPath(); gone.forEach((c) => c.q.forEach((v, i) => i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1]))); q.clip();
            rods.forEach((k) => { const t = k[2]; for (const [r, a] of [[bar * 5, 0.16], [bar * 2.2, 0.6]]) { q.fillStyle = `rgba(255,214,110,${a})`; q.beginPath(); q.arc(t[0], t[1], r, 0, TAU); q.fill(); } });

            yield;
            // 残った壁に走る、放射状のひび
            const cracks = []; const crack = (x, y, a, len, w) => { const pts = [[x, y]], n = Math.max(3, Math.round(len / 14)); for (let i = 0; i < n; i++) { a += (rnd() - 0.5) * 0.75; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; pts.push([x, y]); if (w > 1 && i > 0 && rnd() < 0.3) crack(x, y, a + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.6), len * (0.25 + rnd() * 0.25), w * 0.55); } cracks.push({ pts, w }); };
            rim.forEach(([a]) => { if (rnd() < 0.42) crack(a[0], a[1], Math.atan2((a[1] - cy) / ry, (a[0] - cx) / rx), Math.min(rx, ry) * (0.22 + rnd() * 0.5), 1.1 + rnd() * 1.5); });

            /* 塊：壁の写しから切り抜き、うしろに厚みを付ける */
            const thick = Math.max(3, T * 0.42), shards = []; for (const c of gone) { yield; shards.push(((c) => {
                const xs = c.q.map((p) => p[0]), ys = c.q.map((p) => p[1]), x0 = Math.min(...xs) - 2, y0 = Math.min(...ys) - 2, w = Math.max(...xs) - x0 + 2, hh = Math.max(...ys) - y0 + 2, mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
                const face = sheet(w * D, hh * D), f = face.getContext("2d"); f.scale(D, D); trace(f, c.q, -x0, -y0); f.save(); f.clip(); f.drawImage(wall, x0 * D, y0 * D, w * D, hh * D, 0, 0, w, hh); f.restore();
                const slab = sheet((w + thick) * D, (hh + thick) * D), s = slab.getContext("2d"); s.scale(D, D); for (let i = thick; i > 0; i -= 0.8) { const l = 46 + 34 * (1 - i / thick) + rnd() * 10; s.fillStyle = `rgb(${l + 4},${l + 3},${l - 3})`; trace(s, c.q, -x0 + i * 0.75, -y0 + i); s.fill(); } s.drawImage(face, 0, 0, face.width / D, face.height / D); s.strokeStyle = "rgba(240,238,220,0.35)"; s.lineWidth = 0.8; trace(s, c.q, -x0, -y0); s.stroke();
                const m = { face, slab, ox: x0 - mx, oy: y0 - my, w, h: hh, mx, my, r: c.r, big: clamp(Math.sqrt(w * hh) / Math.min(rx, ry), 0.12, 1), bx: 0, by: 0, ba: 0, bz: 1 };
                launch(m, { cx, cy, rx, ry, floor, W, H }, 1); return m;
            })(c)); }
            yield;
            shards.sort((a, b) => a.ly - b.ly);
            const puff = sheet(128, 128), pg = puff.getContext("2d"), pr = pg.createRadialGradient(64, 64, 0, 64, 64, 64); pr.addColorStop(0, "rgba(196,194,182,0.5)"); pr.addColorStop(0.5, "rgba(170,168,158,0.2)"); pr.addColorStop(1, "rgba(150,148,140,0)"); pg.fillStyle = pr; pg.fillRect(0, 0, 128, 128);
            const R = { t0: 0, D, W, H, cx, cy, hit: { cx, cy, rx, ry, floor, W, H }, hole, heat, cracks, shards, puff, crack: 0 }; litter(R); return R;
        }

        // 塊ひとつを、いまの所（bx, by, ba, bz）から飛ばす
        function launch(m, { cx, cy, rx, ry, floor, W, H }, power) {
            const rnd = Math.random, x = m.mx + m.bx, y = m.my + m.by, a = Math.atan2(y - cy, x - cx) + (rnd() - 0.5) * 0.5, S = Math.min(H, 900), v = S * (0.34 + rnd() * 0.42) * (1.25 - m.big) * power, up = S * (0.12 + rnd() * 0.24) * (0.4 + 0.6 * power), G = 1500;
            m.delay = power < 1 ? 0.04 + rnd() * 0.25 : 0.05 + m.r * 0.34 + rnd() * 0.1; m.vx = Math.cos(a) * v + rx * 0.35 * (rnd() - 0.2) * power; m.vy = Math.sin(a) * v * 0.6 - up; m.spin = (rnd() - 0.5) * 7 * (1.2 - m.big) * power; m.pop = 1.1 + rnd() * 0.25; m.G = G;
            // 床に落ちるところを先に求めておく
            const land = Math.max(floor + rnd() * (H - floor) * 0.13 - m.h * 0.42, m.my + 20) - m.my, dy = Math.max(0, land - m.by); m.fall = (-m.vy + Math.sqrt(m.vy * m.vy + 2 * G * dy)) / G;
            m.lx = clamp(x + m.vx * m.fall, -W * 0.04, W * 1.02) - m.mx; m.ly = m.by + dy; m.la = m.ba + m.spin * m.fall; m.back = WAIT + (1 - clamp(m.r, 0, 1)) * (HEAL - 1.7) + rnd() * 0.35; m.trip = 1.25 + rnd() * 0.35;
        }
        // いま塊がどこにあるか → [x, y, 角度, 大きさ, はまっているか]
        function pose(m, t, H) {
            const k = t - m.delay;
            if (k <= 0) return [m.bx, m.by, m.ba, m.bz, !m.bx && !m.by];
            if (t >= m.back + m.trip) return [0, 0, 0, 1, true];
            if (t >= m.back) { const u = ease((t - m.back) / m.trip), v = 1 - u; return [m.lx * v, m.ly * v - Math.sin(Math.PI * u) * H * 0.05, m.la * v * v, 1 + (m.pop - 1) * v, false]; }
            if (k < m.fall) { const u = k / m.fall; return [m.bx + (m.lx - m.bx) * u, m.by + m.vy * k + m.G * k * k / 2, m.ba + m.spin * k, m.bz + (m.pop - m.bz) * u, false]; }
            const b = Math.max(0, 1 - (k - m.fall) * 3.2) * Math.abs(Math.sin((k - m.fall) * 11)) * 9, wake = Math.max(0, 1 - (m.back - t) / 0.7); return [m.lx, m.ly - b, m.la + wake * 0.02 * Math.sin(t * 40), m.pop, false];
        }
        // 細かいかけらと粉塵
        function litter(R) {
            const { cx, cy, rx, ry, floor, W, H } = R.hit, rnd = Math.random;
            const chips = Array.from({ length: Math.min(90, Math.round(W / 9)) }, () => { const a = rnd() * TAU, d = rnd(), v = Math.min(H, 900) * (0.2 + rnd() * 0.8), l = 52 + rnd() * 52; return { x: cx + Math.cos(a) * d * rx * 0.8, y: cy + Math.sin(a) * d * ry * 0.8, vx: Math.cos(a) * v + rx * 0.3, vy: Math.sin(a) * v - 160, s: 0.8 + rnd() * 2.4, c: `rgb(${l + 6},${l + 4},${l - 6})`, t: rnd() * 0.5, end: floor + rnd() * (H - floor) * 0.2, a: rnd() * 6 }; });
            const dust = Array.from({ length: 16 }, () => { const a = rnd() * TAU; return { x: cx + Math.cos(a) * rx * 0.8, y: cy + Math.sin(a) * ry * 0.8, vx: Math.cos(a) * rx * 0.5 + 20, vy: Math.sin(a) * ry * 0.25 - 14, s: Math.min(rx, ry) * (0.5 + rnd() * 0.8), t: rnd() * 0.5, l: 2.2 + rnd() * 2 }; });
            R.chips = chips; R.dust = dust;
        }
        function again(R, now) {
            const t = (now - R.t0) / 1000; R.crack = reach(R, t);
            for (const m of R.shards) { const [x, y, a, z, home] = pose(m, t, R.H); Object.assign(m, { bx: x, by: y, ba: a, bz: z }); launch(m, R.hit, home || y < m.ly - 12 ? 1 : 0.35); }
            R.shards.sort((a, b) => a.ly - b.ly); litter(R); R.t0 = now;
        }
        const mend = (t) => clamp((t - WAIT) / HEAL, 0, 1), reach = (R, t) => Math.max(R.crack, ease(t / 0.45)) * (1 - ease((mend(t) - 0.1) / 0.85));

        const step = (ms) => { const end = performance.now() + ms; do { const v = job.it.next(); if (v.done) { job.done = v.value; break; } } while (performance.now() < end); };
        function aim(hit, wall, D) { job = { it: forge(hit, wall, D), done: null }; }
        function fire(now) { if (run && (now - run.t0) / 1000 < WAIT + HEAL) { job = null; again(run, now); return; } if (!job) return; if (!job.done) step(Infinity); run = job.done; run.t0 = now; job = null; }

        function draw(now) {
            if (job && !job.done) step(4);
            if (!run) { if (dirty) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); dirty = false; } return; }
            const R = run, t = (now - R.t0) / 1000, all = WAIT + HEAL, D = R.D; dirty = true;
            g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); if (t > all + FADE || cv.width !== R.hole.width || cv.height !== R.hole.height) { run = null; dirty = false; return; }
            const heal = mend(t), tail = 1 - ease((t - all) / FADE);

            // ひび：外へ走り、直るときは先から消える
            g.setTransform(D, 0, 0, D, 0, 0); const run1 = reach(R, t); g.lineJoin = "round";
            if (run1 > 0.01) R.cracks.forEach((c) => { const n = Math.max(1, Math.ceil((c.pts.length - 1) * run1)); for (const [dx, col, w] of [[0.9, "rgba(255,252,232,0.28)", c.w * 0.7], [0, "rgba(6,6,8,0.85)", c.w]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= n && i < c.pts.length; i++) i ? g.lineTo(c.pts[i][0] + dx, c.pts[i][1] + dx) : g.moveTo(c.pts[i][0] + dx, c.pts[i][1] + dx); g.stroke(); } });
            if (tail <= 0) return;
            g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = tail; if (t < all) g.drawImage(R.hole, 0, 0);
            const hot = Math.exp(-t * 0.75) * (1 - heal); if (hot > 0.02) { g.globalAlpha = Math.min(1, hot * 1.5); g.globalCompositeOperation = "lighter"; g.drawImage(R.heat, 0, 0); g.globalCompositeOperation = "source-over"; }

            const put = (img, m, x, y, a, z) => { const c = Math.cos(a) * z * D, s = Math.sin(a) * z * D; g.setTransform(c, s, -s, c, x * D, y * D); g.drawImage(img, m.ox, m.oy, img.width / D, img.height / D); };
            const late = [];
            for (const m of R.shards) {
                const [x, y, a, z, home] = pose(m, t, R.H); g.globalAlpha = home ? tail : 1; put(home ? m.face : m.slab, m, m.mx + x, m.my + y, a, z);
                if (home && t > m.back) { const lit = 1 - (t - m.back - m.trip) / 0.9; if (lit > 0) late.push([m, lit]); }      // はまった。継ぎ目に光が残る
            }
            g.setTransform(D, 0, 0, D, 0, 0);
            if (late.length) { g.globalCompositeOperation = "lighter"; late.forEach(([m, lit]) => { g.globalAlpha = lit * lit; g.drawImage(m.glow = m.glow || edge(m, D), m.mx + m.ox - 6, m.my + m.oy - 6, m.w + 12, m.h + 12); }); g.globalCompositeOperation = "source-over"; }

            // 細かいかけらと粉塵
            for (const c of R.chips) { const k = t - c.t; if (k <= 0) continue; const y0 = c.y + c.vy * k + 750 * k * k, down = y0 > c.end, f = down ? (-c.vy + Math.sqrt(c.vy * c.vy + 3000 * Math.max(0, c.end - c.y))) / 1500 : k; g.globalAlpha = 1 - ease((t - WAIT) / 1.6); if (g.globalAlpha < 0.02) break; g.fillStyle = c.c; g.save(); g.translate(c.x + c.vx * Math.min(k, f), Math.min(y0, c.end)); g.rotate(c.a + Math.min(k, f) * 8); g.fillRect(-c.s, -c.s * 0.6, c.s * 2, c.s * 1.3); g.restore(); }
            for (const d of R.dust) { const k = (t - d.t) / d.l; if (k <= 0 || k >= 1) continue; const s = d.s * (0.5 + 1.5 * Math.sqrt(k)), q = Math.sqrt(k); g.globalAlpha = 0.75 * Math.sin(Math.PI * Math.min(1, k * 1.6 + 0.1)) * (1 - k * 0.6); if (k * 1.6 + 0.1 > 1) g.globalAlpha = 0; g.drawImage(R.puff, d.x + d.vx * q - s, d.y + d.vy * q - s, s * 2, s * 2); }
            g.globalAlpha = 1;
        }

        // はまった塊のふちの光
        function edge(m, D) { const c = sheet((m.w + 12) * D, (m.h + 12) * D), q = c.getContext("2d"); q.scale(D, D); q.shadowColor = "rgba(255,236,150,0.9)"; q.shadowBlur = 5 * D; q.drawImage(m.face, 6, 6, m.face.width / D, m.face.height / D); q.shadowBlur = 0; q.globalCompositeOperation = "destination-out"; q.drawImage(m.face, 6, 6, m.face.width / D, m.face.height / D); return c; }

        return { aim, fire, draw, clear() { run = job = null; }, get busy() { return !!run; } };
    }

    window.ConsentsBreach = { make };

})();
