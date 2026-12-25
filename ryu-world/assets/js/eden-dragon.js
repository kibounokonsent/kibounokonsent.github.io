/* =========================================================
   龍の世界 / 龍の間 ― 眠る龍へ近づいていく
   =========================================================
   ・龍は作者の Scratch 作品をそのまま再生する（eden-player.js）
   ・光と闇は、作者の絵の中の白と黒だけで見せる。景色を白黒に分けたり、龍の眼を光らせたりはしない
   文章は world/eden/dragon/index.html
   ========================================================= */

(async function () {

    "use strict";

    const $ = (s, r) => (r || document).querySelector(s);
    const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const ease = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
    const mix = (a, b, t) => a + (b - a) * t;
    const root = document.documentElement, body = document.body;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => root.dataset.motion === "off" || (!root.dataset.motion && reduce.matches);

    const music = EdenMusic.init($("#music"), $("#music-toggle"));
    music.start();

    $$(".beat").forEach((b) => {
        const p = document.createElement("div");
        p.className = "pane";
        while (b.firstChild) p.appendChild(b.firstChild);
        b.appendChild(p);
    });


    /* ---------- 龍（作者の Scratch 作品） ---------- */

    const stage = $("#stage"), flash = $("#flash");
    // 龍を形づくる層。視線と一緒に、わずかに動く
    const LAYERS = [3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21].map((n) => "スプライト" + n);
    const CHEST = [0.508, 0.51], FACE = [0.497, 0.325];

    const player = new EdenPlayer(stage, EDEN_PROJECT, body.dataset.dragon);
    player.sounds["歓喜の歌"] = () => () => false;       // 曲はページが流している
    player.sounds["ポップ"] = () => null;
    player.extra.gazeTargets = new Set(LAYERS);
    let ready = false, running = false, playedAt = 0, seen = 0;

    player.load().then(() => player.skipAhead(30)).then(() => { ready = true; resize(); }).catch(() => body.classList.add("no-webgl"));


    /* ---------- 景色の部品 ---------- */

    const lives = EdenLives($("#lives"), { art: body.dataset.dragon + "places/" });
    const hazes = $$(".haze"), hollow = $(".void");
    const hc = $("#husks"), hx = hc.getContext("2d"), fc = $("#feathers"), fx = fc.getContext("2d");
    const picture = (src) => { const im = new Image(); im.src = src; return im; };
    const FEATHER = ["1e88b8b0b156.webp", "587a3963929d.webp"].map((f) => picture(body.dataset.dragon + f));
    const rand = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };

    // 抜け殻：同じ龍の姿の影を、遠くに置く
    let husk = null;                                                  // 影だけの絵なので、闇の中では白く浮かせる
    { const im = picture(body.dataset.images + "eden/husk.webp"); im.onload = () => { const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = im.naturalWidth; c.height = im.naturalHeight; g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#e4e4e6"; g.fillRect(0, 0, c.width, c.height); husk = c; }; }      // 作者の龍の絵から、影のところだけを抜いたもの
    const HUSKS = [[-0.62, -0.20, 0.34], [0.60, -0.26, 0.30], [-0.36, 0.30, 0.22], [0.40, 0.28, 0.26], [-0.86, 0.16, 0.24], [0.88, 0.10, 0.26], [-0.22, -0.40, 0.17], [0.28, -0.42, 0.16], [-0.68, 0.42, 0.18], [0.70, 0.44, 0.19], [0.06, 0.44, 0.13], [-0.98, -0.40, 0.18], [1.0, -0.38, 0.17]];

    function paintHusks(o) {
        if (o < 0.01 && !hc._on) return;
        const d = hc.width / VW, u = tall ? VH * 0.62 : Math.min(VW * 0.62, VH);
        hx.setTransform(d, 0, 0, d, 0, 0); hx.globalAlpha = 1; hx.clearRect(0, 0, VW, VH);
        hc._on = o >= 0.01;
        if (!husk || o < 0.01) return;
        HUSKS.forEach(([x, y, s], i) => {
            // 倒れて薄れ、また同じ所に現れる
            const c = still() ? 0.3 : (T / (15 + i % 4 * 2.5) + i * 0.37) % 1, fall = ease((c - 0.62) / 0.22), rise = ease(c / 0.16);
            const w = s * u * 1.75, X = VW / 2 + x * u * (tall ? 0.62 : 0.80), Y = VH * 0.47 + y * u + fall * w * 0.16;
            hx.save();
            hx.globalAlpha = o * rise * (1 - fall) * (0.62 + 0.38 * s / 0.34);
            hx.translate(X, Y); hx.rotate(fall * 0.7 * (i & 1 ? 1 : -1));
            hx.drawImage(husk, -w / 2, -w * 0.36, w, w * 0.72);
            hx.restore();
        });
    }

    const FALL = Array.from({ length: 46 }, (_, i) => ({ x: rand(i, 1), y: rand(i, 2), z: 0.35 + 0.65 * Math.pow(rand(i, 3), 2), a: rand(i, 4) * 6.28, v: 0.7 + 0.6 * rand(i, 5), k: i & 1, spin: (rand(i, 6) - 0.5) * 0.7 }));
    function paintFeathers(o) {
        if (o < 0.01 && !fc._on) return;
        const d = fc.width / VW;
        fx.setTransform(d, 0, 0, d, 0, 0); fx.globalAlpha = 1; fx.clearRect(0, 0, VW, VH);
        fc._on = o >= 0.01;
        if (o < 0.01) return;
        FALL.forEach((f, i) => {
            const im = FEATHER[f.k];
            if (!im.complete || !im.naturalWidth) return;
            // 左右にゆれながら、ゆれの端で向きを変えて落ちる
            const t = T * f.v * 0.9 + f.a, h = VH * 1.2, y = ((f.y * h + T * VH * 0.035 * f.v * (0.5 + f.z)) % h) - VH * 0.1, sw = Math.sin(t) * VW * 0.022 * f.z;
            const w = (tall ? 34 : 54) * f.z;
            fx.save();
            fx.globalAlpha = o * (0.35 + 0.6 * f.z) * ease((y + VH * 0.1) / (VH * 0.15)) * (i / FALL.length < 0.25 + o ? 1 : 0);
            fx.translate(f.x * VW + sw, y + Math.abs(Math.cos(t)) * -9 * f.z);
            fx.rotate(Math.cos(t) * 0.75 + f.spin); fx.scale(1, 0.55 + 0.45 * Math.cos(t * 0.7 + f.a));
            fx.drawImage(im, -w / 2, -w * 0.2, w, w * im.naturalHeight / im.naturalWidth);
            fx.restore();
        });
    }

    // 還っていく魂：四方から、龍の胸へ
    const SOULS = Array.from({ length: 80 }, (_, i) => ({ a: rand(i, 11) * 6.283, r: 0.7 + 0.5 * rand(i, 12), p: rand(i, 13), v: 0.035 + 0.03 * rand(i, 14), s: 2.4 + 4 * Math.pow(rand(i, 15), 3), w: rand(i, 16) * 6.28 }));
    function paintSouls(o, x, y) {
        if (o < 0.01) return;
        lives.touch();
        const R = Math.max(VW, VH) * 0.62;
        SOULS.forEach((q) => {
            const u = (q.p + T * q.v) % 1, k = 1 - u * u * (1.6 - 0.6 * u), a = q.a + 1.5 * u + 0.12 * Math.sin(T * 0.5 + q.w), r = R * q.r * k;
            for (let j = 0; j < 3; j++) {
                const rr = r * (1 + j * 0.022), aa = a - j * 0.018;
                lives.glow(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.72, q.s * (2.2 - j * 0.5), "255,255,255", o * (0.95 - j * 0.3) * ease(u / 0.12) * ease((1 - u) / 0.10));
            }
        });
    }


    /* ---------- 文章と、そのうしろの沈み ---------- */

    const beats = $$(".beat").map((el) => ({ el, pane: $(".pane", el), at: el.dataset.at, light: el.classList.contains("is-light"), show: el.dataset.show, top: 0, h: 1 }));
    const VEILS = $$("#veil i").map((e) => [e.className.replace(" ", "-"), e]);

    let VW = 0, VH = 0, tall = false, T = 0, dt = 0, last = 0, sy = scrollY, dirty = true, raf = 0, base = [1, 1];
    const pointer = { x: 0, y: 0 };

    function resize() {
        VW = innerWidth; VH = innerHeight; tall = VW / VH <= 0.9;
        const w = tall ? VW * 1.75 : Math.min(VH * 1.38, VW * 1.05), k = 1.35;          // 近づいても粗くならない大きさで描く
        base = [w, w * 0.75];
        stage.style.width = w + "px"; stage.style.height = w * 0.75 + "px";
        if (ready) player.resize(w, w * 0.75, Math.min(2, RyuPace.fit(1.6) * k));
        const d = RyuPace.fit(1.5);
        [hc, fc].forEach((c) => { c.width = Math.round(VW * d); c.height = Math.round(VH * d); });
        beats.forEach((b) => { const r = b.el.getBoundingClientRect(); b.top = r.top + scrollY; b.h = r.height; });
        dirty = true;
        wake();
    }

    const amount = (kind) => beats.reduce((m, b) => b.show !== kind ? m : Math.max(m, ease((sy - b.top + VH * 0.75) / (VH * 0.6)) * (1 - ease((sy - b.top - b.h + VH * 0.55) / (VH * 0.6)))), 0);

    function paint() {
        const at = (id) => beats.find((b) => b.el.id === id), end = at("home"), gz = at("gaze");
        const go = clamp(sy / (gz.top || 1), 0, 1), close = ease((sy - gz.top + VH * 0.7) / (VH * 1.1)), into = ease((sy - end.top + VH * 0.95) / (VH * 0.95));

        // 近づく：霧の向こうの姿から、傍らへ。最後は胸の光の中へ
        const s = mix(0.60, 1.12, ease(go * 0.9 + 0.05)) * mix(1, 1.72, close) * mix(1, 2.6, into * into);
        const f = close * (1 - into), fx_ = mix(CHEST[0], FACE[0], f), fy_ = mix(CHEST[1], FACE[1], f);
        const X = VW / 2, Y = VH * mix(tall ? 0.40 : 0.50, tall ? 0.36 : 0.42, f) + Math.sin(T * 0.35) * 3;
        const left = X - base[0] * fx_ * s, top = Y - base[1] * fy_ * s;
        stage.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
        if (ready) {
            if (!running) { running = true; playedAt = performance.now(); player.resume(); }
            seen = still() ? 1 : Math.min(1, seen + dt * 0.45);
            if (still() && performance.now() - playedAt > 3000) player.stop(); else if (!document.hidden) player.resume();
        }
        const husks = amount("husks"), rain = Math.max(0.16, amount("feathers"));
        stage.style.opacity = (ease(seen) * mix(0.72, 0.95, ease(go * 2)) * (1 - 0.18 * husks)).toFixed(3);
        hollow.style.transform = `scale(${(1 + 0.10 * go + 0.08 * close).toFixed(4)})`;
        paintHusks(husks);
        paintFeathers(rain * (1 - into));
        hazes.forEach((e, i) => {
            const c = (go * 1.4 + i / 2) % 1;
            e.style.opacity = (Math.sin(Math.PI * c) * 0.20 * (1 - close * 0.6)).toFixed(3);
            e.style.transform = `translate3d(${(Math.sin(T * 0.03 + i * 2.1) * 4 + [-12, 12][i]).toFixed(2)}vw,${[-8, 12][i]}vh,0) scale(${(0.7 + 1.7 * c).toFixed(3)})`;
        });

        // 龍は、触れている所をわずかに追う
        const aware = ready ? clamp(ease((sy - VH * 1.2) / (gz.top - VH * 1.2 || 1)) * 0.75 + close * 0.35, 0, 1) * (1 - into) : 0;
        const mx = clamp(pointer.x, -1, 1), my = clamp(pointer.y, -1, 1);
        player.extra.gaze.x = mx * 5 * aware; player.extra.gaze.y = -my * 3 * aware;

        // 傍らを巡る天使たちと、還る魂
        lives.begin(VW, VH, RyuPace.fit(2), T, dt);
        const near = tall ? VW * 0.62 : Math.min(VH * 0.62, VW * 0.46);
        lives.retinue(X, Y, near * (0.75 + 0.5 * s), (tall ? 5.5 : 8) * (0.7 + 0.5 * s), (0.45 + 0.5 * amount("retinue")) * ease(seen) * (1 - close), tall ? 26 : 40);
        paintSouls(amount("souls") * 0.9 + close * 0.45 * (1 - into), X, mix(Y, top + base[1] * s * CHEST[1], 0.8));
        lives.end();

        flash.style.visibility = into > 0.01 ? "visible" : "hidden";
        flash.style.opacity = (ease((into - 0.35) / 0.6) * 0.96).toFixed(3);

        // 文章
        const veil = {}, phone = VW <= 720;
        beats.forEach((b) => {
            const y = scrollY - b.top, stop = b.h - VH * 0.5;
            let o = ease((y + VH * 0.38) / (VH * 0.24));
            if (!b.el.classList.contains("is-last")) o *= 1 - ease((y - (stop - VH * 0.32)) / (VH * 0.24));
            if (b._o !== o) { b._o = o; b.pane.style.opacity = o; b.pane.style.visibility = o < 0.02 ? "hidden" : "visible"; }
            if (b === end) return;
            const v = (b.at === "c" ? "low" : phone ? "b" : b.at) + (b.light ? "-w" : "");
            if (o > 0) veil[v] = Math.max(veil[v] || 0, o);
        });
        VEILS.forEach(([k, e]) => { const o = (veil[k] || 0).toFixed(3); if (e._o !== o) { e._o = o; e.style.opacity = o; } });
    }

    function frame(now) {
        raf = 0;
        if (document.hidden) return;
        if (now - last < 30 && !dirty) { raf = requestAnimationFrame(frame); return; }
        const d = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        const calm = still(), want = scrollY;
        dt = calm ? 0 : d; T += dt;
        const old = sy;
        sy = calm || Math.abs(want - sy) > VH * 3 ? want : sy + (want - sy) * (1 - Math.exp(-d * 6));
        if (Math.abs(want - sy) < 0.3) sy = want;
        if (!calm || dirty || old !== sy) paint();
        dirty = false;
        raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf) { last = 0; dirty = true; raf = requestAnimationFrame(frame); } }

    addEventListener("resize", resize);
    addEventListener("scroll", () => { dirty = true; }, { passive: true });
    addEventListener("load", resize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    document.addEventListener("visibilitychange", () => { if (document.hidden) player.stop(); wake(); });
    addEventListener("ryu-tuning", wake);
    addEventListener("pointermove", (e) => {
        pointer.x = e.clientX / VW * 2 - 1; pointer.y = e.clientY / VH * 2 - 1; dirty = true;
        if (ready) player.setMouseFromClient(e.clientX, e.clientY, stage.getBoundingClientRect());
    }, { passive: true });
    resize();
    body.classList.add("is-ready");

})();
