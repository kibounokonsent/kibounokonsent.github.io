/* =========================================================
   龍の世界 / 悠久の楽園 ― 天使たち・知恵の樹・生命の樹
   =========================================================
   ・知恵の樹：梢から根もとへ降りていく。白い球に、上から順に白い光が灯る
   ・生命の樹：根もとから梢へ登っていく。黒い球が、下から順に黒い光で膨らむ
   ・天使たち：色の生まれる葉の下の空。文章の向かいで、絵のある者が動く
   樹とエカマータ、リリン、鳩は作者の絵。文章は各ページの index.html
   ========================================================= */

(function () {

    "use strict";

    const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
    const rand = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
    const root = document.documentElement, body = document.body, place = body.dataset.place, light = body.classList.contains("is-light");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)"), still = () => root.dataset.motion === "off" || (!root.dataset.motion && reduce.matches);

    EdenMusic.init($("#music"), $("#music-toggle")).start();

    // 楽園のほかの場所
    EDEN_PLACES.filter((p) => p.id !== place).forEach((p) => { const a = document.createElement("a"); a.href = `../${p.id}/index.html`; a.textContent = p.name; $(".ways").append(a); });

    $$(".beat").forEach((b) => { const p = document.createElement("div"); p.className = "pane"; while (b.firstChild) p.append(b.firstChild); b.append(p); });
    const beats = $$(".beat").map((el) => ({ el, pane: $(".pane", el), at: el.dataset.at, actor: el.dataset.actor, last: el.classList.contains("is-last"), top: 0, h: 1, o: 0 }));
    const VEILS = $$("#veil i").map((e) => [e.className.replace(" ", "-"), e]);

    let VW = 0, VH = 0, phone = false, T = 0, sy = scrollY, last = 0, raf = 0, dirty = true;
    const pic = (src) => { const im = new Image(); im.onload = () => { dirty = true; }; im.src = src; return im; };


    /* ---------- 樹 ---------- */

    // 球の位置（絵の幅・高さに対する割合）。根もと → 梢の順
    const SPHERES = {
        life: [[55.54, 91.87], [85.12, 83.46], [37.39, 77.8], [39.59, 59.34], [47.1, 43.35], [15.51, 38.34], [58.82, 26.89], [51.81, 9.71]],
        knowledge: [[44.48, 91.7], [15.16, 83.69], [62.26, 77.94], [59.23, 59.96], [52.8, 43.61], [84.39, 38.9], [40.42, 27.26], [48.73, 9.55]]
    };

    function Tree() {
        const cv = $("#tree"), c = cv.getContext("2d"), W = 0.5726, ink = light ? "24,24,27" : "255,255,255", sky = light ? ["#f4f4f2", "#dededc", "#c9c9c8"] : ["#0a0a0c", "#17171a", "#26262a"];
        const im = pic(body.dataset.places + `tree-${place}.webp`), haze = pic(body.dataset.images + "eden/haze.webp");
        const S = SPHERES[place].map(([x, y]) => [x / 100 - 0.5, 1 - y / 100]), line = S.filter(([x]) => Math.abs(x) < 0.3);
        const midX = (h) => { let a = line[0]; for (const b of line) { if (h <= b[1]) return mix(a[0], b[0], ease((h - a[1]) / (b[1] - a[1] || 1))); a = b; } return a[0]; };

        // 遠くの森。樹の大きさの目安になる
        function wood(seed, n, h, rgb) {
            const w = document.createElement("canvas"); w.width = 2048; w.height = 128;
            const g = w.getContext("2d"); g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 116, 2048, 12); for (let i = 0; i < 700; i++) { const x = rand(i, seed + 5) * 2048, k = 6 + 14 * rand(i, seed + 6); g.beginPath(); g.moveTo(x - k * 0.45, 118); g.lineTo(x, 118 - k); g.lineTo(x + k * 0.45, 118); g.fill(); }
            for (let i = 0; i < n; i++) {
                const x = rand(i, seed) * 2048, k = h * (0.35 + 0.65 * rand(i, seed + 1)) * (0.65 + 0.35 * Math.sin(x * 0.0092 + seed)), b = k * (0.17 + 0.10 * rand(i, seed + 2));
                for (const X of [x - 2048, x, x + 2048]) { g.beginPath(); g.moveTo(X, 126 - k); for (let j = 1; j <= 4; j++) { g.lineTo(X + b * j / 4, 126 - k * (1 - j / 4.4)); g.lineTo(X + b * j / 7, 126 - k * (1 - j / 4.4)); } g.lineTo(X + b * 0.3, 128); g.lineTo(X - b * 0.3, 128); for (let j = 4; j > 0; j--) { g.lineTo(X - b * j / 7, 126 - k * (1 - j / 4.4)); g.lineTo(X - b * j / 4, 126 - k * (1 - j / 4.4)); } g.fill(); }
            }
            return w;
        }
        const far = wood(3, 260, 74, light ? "176,176,175" : "36,36,40"), near = wood(9, 210, 112, light ? "52,52,56" : "6,6,8");
        const MOTES = Array.from({ length: 54 }, (_, i) => [rand(i, 21), rand(i, 22), 0.4 + 0.6 * rand(i, 23), rand(i, 24) * 6.28]);

        const glow = (x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.42, `rgba(${rgb},${a * 0.5})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
        const strip = (w, y, u, shift, flip) => { const L = u * 2.4, h = L / 16; c.save(); c.translate(0, y); if (flip) c.scale(1, -0.6); for (let x = ((shift % L) + L) % L - L; x < VW; x += L) c.drawImage(w, x, -h * 0.98, L + 1, h); c.restore(); };

        return {
            resize() { const d = RyuPace.fit(1.6); cv.width = Math.round(VW * d); cv.height = Math.round(VH * d); c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = "high"; },
            paint() {
                const a = beats[0], z = beats[beats.length - 1], span = z.top - a.top;
                const into = ease((sy - a.top + VH * 0.95) / (VH * 0.95)), out = ease((sy - z.top + VH * 0.85) / (VH * 0.85)), go = ease(clamp((sy - a.top + VH * 0.1) / (span - VH * 0.9), 0, 1) * 0.94 + 0.03), k = into * (1 - out);
                const whole = Math.min(VH * (phone ? 0.60 : 0.74), VW * 1.35), close = phone ? Math.min(VH * 1.15, VW * 2.5) : Math.min(VH * 1.75, VW * 1.3);
                const u = Math.exp(mix(Math.log(mix(whole, VH * (phone ? 0.46 : 0.52), out)), Math.log(close), k));
                // 文章の向かい側へ、少し寄る
                let side = 0, sum = 0; beats.forEach((b) => { if (b.at !== "c") { const w = Math.max(0, 1 - Math.abs(sy - b.top - b.h * 0.3) / (VH * 1.25)); side += w * (b.at === "l" ? 1 : -1); sum += w; } });
                side = phone || !sum ? 0 : side / Math.max(1, sum) * k;
                const h = place === "life" ? mix(0.13, 0.86, go) : mix(0.86, 0.13, go), cx = VW * (0.5 + side * 0.165) + Math.sin(T * 0.16) * 3, base = mix(mix(VH * (phone ? 0.78 : 0.86), VH * (phone ? 0.60 : 0.63), out), VH * (phone ? 0.30 : 0.5) + h * u, k), ox = cx - midX(h) * W * u * k;

                const g = c.createLinearGradient(0, Math.min(0, base - u * 1.3), 0, Math.max(base, 1));
                sky.forEach((s, i) => g.addColorStop(i / 2, s)); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, VW, VH);
                glow(ox, base - u * 0.55, u * 0.9, light ? "255,255,255" : "120,122,130", light ? 0.9 : 0.30);
                if (haze.naturalWidth) [[0, 0.30, 1.5], [1, 0.72, 1.1]].forEach(([i, y, s]) => { const w = Math.max(VW, u) * s * 1.5; c.globalAlpha = light ? 0.55 : 0.10; c.drawImage(haze, VW / 2 - w / 2 + Math.sin(T * 0.024 + i * 2.2) * VW * 0.10 + (cx - VW / 2) * 0.4, base - u * y - w * 0.25, w, w / 2); });
                c.globalAlpha = 1;
                if (base < VH + u * 0.2) strip(far, base, u, (cx - VW / 2) * 0.5 + 300, 0);

                if (im.naturalWidth) { c.drawImage(im, ox - W * u / 2, base - u, W * u, u); }

                // 球に、順に光が灯る
                S.forEach(([x, y], i) => {
                    const n = place === "knowledge" ? S.length - 1 - i : i, q = still() ? 0.10 : ((T - n * 0.95) / 9.6 % 1 + 1) % 1, on = ease(q / 0.06) * (1 - ease((q - 0.10) / 0.42)), X = ox + x * W * u, Y = base - y * u, r = 0.0603 * W * u;
                    if (Y < -r * 5 || Y > VH + r * 5 || on < 0.01) return;
                    if (!light) { c.globalCompositeOperation = "lighter"; glow(X, Y, r * (2.0 + 1.4 * on), "255,255,255", 0.75 * on); c.globalCompositeOperation = "source-over"; }
                    else { const R = r * (1 + 0.42 * on); glow(X, Y, R * 2.5, "0,0,0", 0.72 * on); c.fillStyle = `rgba(6,6,8,${0.94 * on})`; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill(); c.strokeStyle = `rgba(255,255,255,${0.75 * on})`; c.lineWidth = Math.max(0.8, r * 0.035); c.beginPath(); c.arc(X, Y, R * 1.03, 0, 7); c.stroke(); }
                });

                // 光の粒。知恵の樹では降り、生命の樹では登る
                MOTES.forEach(([x, y, s, p]) => { const f = ((y + (place === "life" ? -1 : 1) * T * 0.012 * s) % 1 + 1) % 1, X = ox + (x - 0.5) * u * 1.1 + Math.sin(T * 0.3 + p) * 8, Y = base - (1 - f) * u * 1.1; if (Y > -9 && Y < VH + 9) glow(X, Y, (phone ? 3 : 4.4) * s * (0.7 + 0.5 * u / VH), ink, 0.75 * Math.sin(Math.PI * f) * (0.6 + 0.4 * Math.sin(T * 0.9 + p))); });

                // 水面。樹と森が、ゆらいで映る
                if (base < VH) {
                    const w = c.createLinearGradient(0, base, 0, base + u * 0.5); w.addColorStop(0, sky[2]); w.addColorStop(1, light ? "#b4b4b4" : "#060608");
                    c.fillStyle = w; c.fillRect(0, base, VW, VH - base);
                    if (im.naturalWidth) { const n = 46, D = Math.min(u * 0.6, VH - base); for (let i = 0; i < n; i++) { const f = i / n, v = f * D / (u * 0.6); if (v > 0.98) break; const sh = im.naturalHeight * D / (u * 0.6) / n, Y0 = im.naturalHeight * (1 - v) - sh; if (Y0 < 0) break; c.save(); c.globalAlpha = 0.42 * (1 - f * 0.8); c.translate(ox - W * u / 2 + Math.sin(i * 0.9 + T * 1.1) * (0.4 + 5 * f), base + f * D + D / n); c.scale(1, -1); c.drawImage(im, 0, Y0, im.naturalWidth, sh, 0, 0, W * u, D / n + 0.6); c.restore(); } }
                    c.globalAlpha = 0.4; strip(near, base, u, (cx - VW / 2) * 1.0 + 900, 1); c.globalAlpha = 1;
                    c.strokeStyle = `rgba(${ink},.10)`; c.lineWidth = 1; for (let i = 0; i < 16; i++) { const f = Math.pow((i + 1) / 16, 1.8), y = base + f * u * 0.5, L = VW * (0.10 + 0.25 * rand(i, 31)), x = rand(i, 32) * VW + Math.sin(T * 0.2 + i) * 14; c.beginPath(); c.moveTo(x - L / 2, y); c.lineTo(x + L / 2, y); c.stroke(); }
                }
                if (base < VH + u * 0.2) {
                    strip(near, base + 1, u, (cx - VW / 2) + 900, 0);
                    const m = c.createLinearGradient(0, base - u * 0.10, 0, base + u * 0.05), t = light ? "236,236,234" : "70,70,76"; m.addColorStop(0, `rgba(${t},0)`); m.addColorStop(0.65, `rgba(${t},.34)`); m.addColorStop(1, `rgba(${t},0)`); c.fillStyle = m; c.fillRect(0, base - u * 0.10, VW, u * 0.15);
                }
            }
        };
    }


    /* ---------- 天使たち ---------- */

    function Sky() {
        const cv = $("#lives"), lives = EdenLives(cv, { art: body.dataset.places }), cast = $("#cast"), canopy = $(".canopy"), hazes = $$(".haze");
        const HUES = ["255,214,140", "255,190,205", "190,236,170", "170,206,255", "255,240,170", "214,190,255", "255,250,236"];
        const BIRDS = Array.from({ length: 26 }, (_, i) => ({ a: rand(i, 1) * 6.28, r: 0.18 + 0.4 * rand(i, 2), y: rand(i, 3), v: (0.05 + 0.06 * rand(i, 4)) * (i % 3 ? 1 : -1), s: 0.6 + 0.8 * rand(i, 5) }));
        const acts = beats.filter((b) => b.actor).map((b) => { const box = document.createElement("div"); box.dataset.actor = b.actor; box.dataset.side = b.at === "l" ? "r" : "l"; cast.append(box); return { b, box, run: null }; });
        return {
            resize() { },
            paint(dt) {
                const go = sy / Math.max(1, root.scrollHeight - VH);
                canopy.style.transform = `translate3d(${(Math.sin(T * 0.05) * 0.8).toFixed(2)}%,${(-go * 5).toFixed(2)}%,0) scale(${(1.05 + 0.10 * go).toFixed(4)})`;
                hazes.forEach((e, i) => { e.style.transform = `translate3d(${(Math.sin(T * 0.03 + i * 2.1) * 6 + [-10, 14][i]).toFixed(2)}vw,${[22, 34][i] - go * 8}vh,0) scale(${[1, 1.3][i]})`; });
                lives.begin(VW, VH, RyuPace.fit(2), T, dt); lives.touch();
                // 葉のあいだから差す、七つの色の光と、遠くを巡る鳥たち
                HUES.forEach((rgb, i) => lives.glow(VW * (0.06 + 0.147 * i) + Math.sin(T * 0.07 + i) * 20, VH * (0.30 + 0.05 * Math.sin(i * 2.3)), Math.max(VW, VH) * 0.17, rgb, 0.16 + 0.05 * Math.sin(T * 0.3 + i * 1.9)));
                BIRDS.forEach((b, i) => { const a = b.a + T * b.v, x = VW * (0.5 + b.r * Math.cos(a) * (phone ? 1.1 : 1)), y = VH * (0.26 + 0.34 * b.y + 0.07 * Math.sin(a)); lives.bird(x, y, (phone ? 4.4 : 6.6) * b.s, a + (b.v > 0 ? 1 : -1) * Math.PI / 2, 0, T * 9 + i, 0.6 * clamp(Math.sin(T * 0.5 + i) * 1.4, 0, 1), "255,240,210", 0.62); });
                lives.end();
                acts.forEach((q) => {
                    const o = q.b.o;
                    if (o > 0.01 && !q.run) q.run = EdenActors.mount(q.box, q.b.actor, { places: body.dataset.places });
                    if (o < 0.005 && q.run) { q.run.stop(); q.run = null; q.box.replaceChildren(); }
                    q.box.style.opacity = o.toFixed(3);
                });
            }
        };
    }

    const scene = body.classList.contains("is-angels") ? Sky() : Tree();


    /* ---------- 動かす ---------- */

    function resize() {
        VW = innerWidth; VH = innerHeight; phone = VW <= 720;
        beats.forEach((b) => { const r = b.el.getBoundingClientRect(); b.top = r.top + scrollY; b.h = r.height; b.pane.style.setProperty("--h", b.pane.offsetHeight + "px"); });
        scene.resize(); dirty = true; wake();
    }

    function words() {
        const veil = {};
        beats.forEach((b) => {
            const y = scrollY - b.top, stop = b.h - VH * 0.5;
            let o = ease((y + VH * 0.38) / (VH * 0.24));
            if (!b.last) o *= 1 - ease((y - (stop - VH * 0.32)) / (VH * 0.24));
            if (b.o !== o || b.first !== 1) { b.first = 1; b.o = o; b.pane.style.opacity = o; b.pane.style.visibility = o < 0.02 ? "hidden" : "visible"; }
            const v = (b.at === "c" ? "low" : phone ? "b" : b.at) + (light ? "-w" : "");
            veil[v] = Math.max(veil[v] || 0, o);
        });
        VEILS.forEach(([k, e]) => { const o = (veil[k] || 0).toFixed(3); if (e._o !== o) { e._o = o; e.style.opacity = o; } });
    }

    function frame(now) {
        raf = 0;
        if (document.hidden) return;
        if (now - last < 30 && !dirty) { raf = requestAnimationFrame(frame); return; }
        const d = last ? Math.min(0.1, (now - last) / 1000) : 0, calm = still(), old = sy; last = now;
        if (!calm) T += d;
        sy = calm || Math.abs(scrollY - sy) > VH * 3 ? scrollY : sy + (scrollY - sy) * (1 - Math.exp(-d * 6));
        if (Math.abs(scrollY - sy) < 0.3) sy = scrollY;
        if (!calm || dirty || old !== sy) { words(); scene.paint(calm ? 0 : d); }
        dirty = false;
        raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf) { last = 0; dirty = true; raf = requestAnimationFrame(frame); } }

    addEventListener("resize", resize);
    addEventListener("load", resize);
    addEventListener("scroll", () => { dirty = true; }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    document.addEventListener("visibilitychange", wake);
    addEventListener("ryu-tuning", wake);
    resize();
    body.classList.add("is-ready");

})();
