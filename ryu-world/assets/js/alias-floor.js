/* =========================================================
   龍の世界 / エイリアスワールド ― 世界の底へ沈む
   ---------------------------------------------------------
   先に計算して作った絵（assets/images/alias/）を、下へ送る
   動きに合わせて寄せたり流したりする。毎コマ描くのは、
   舞う灰と世界の結晶だけなので軽い。

     1 闇の縁   … 十二使徒が、底の見えない闇へ沈んでいる
     2 沈む     … 一本の杭に沿って、闇の中をどこまでも落ちる
     3 底       … 杭の足もと。沈んだ扉や船から見上げる
     4 真上     … 大地の中心から空を見上げる。十二本と、その名前

   ・見え方の約束：飲み込まれそうなほど深いが、邪悪ではない闇。
     青みのある静かな黒にして、赤い霧や雲は使わない
   ・絵は 横長（L）と 縦長（P）の二組。hero.webp は 2 の手前の杭
   ・使徒の色は世界地図と同じ並び（赤から 30 度ずつ）。
     名前は works.js の apostles
   ========================================================= */

(function () {

    "use strict";

    const canvas = document.getElementById("realm-canvas");
    if (!canvas) return;

    const root = document.documentElement;
    const DIR = new URL("../images/alias/", document.currentScript.src).href;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => root.dataset.motion === "off" || calm.matches;
    const lite = window.matchMedia("(max-width: 700px)").matches || window.matchMedia("(pointer: coarse)").matches;

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const band = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const fr = (v) => ((v % 1) + 1) % 1;
    const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };


    /* ---------- 場面を組み立てる ---------- */

    const el = (cls, parent, tag) => { const e = document.createElement(tag || "div"); e.className = cls; parent.appendChild(e); return e; };
    const view = document.createElement("div");
    view.id = "alias-view";
    view.setAttribute("aria-hidden", "true");
    canvas.before(view);

    const scene = (n) => { const s = el(`av-scene av-${n}`, view), box = el("av-box", s), img = el("", box, "img"); img.alt = ""; img.decoding = "async"; return { s, box, img }; };
    const top = scene(1), fall = scene(2), floor = scene(3), sky = scene(4);
    const hero = el("av-hero", fall.s, "img"); hero.alt = "";
    const veil = el("av-veil", view);

    const names = (REALMS.alias.apostles || []).map((n) => [].concat(n));
    const tag = (n, parent, i) => { const t = el("av-name", parent); t.style.setProperty("--hue", `${i * 30}`); t.textContent = n[0]; if (n[1]) el("", t, "small").textContent = n[1]; return t; };
    const HERO = 8;                                        // 3 の手前に立つ杭
    const heroName = names[HERO] ? tag(names[HERO], floor.box, HERO) : null;
    const ring = names.map((n, i) => tag(n, sky.box, i));

    // スマホ：流れてくる文章と名前が重なるあいだは、名前を消しておく
    const clear = (n) => { if (!tall) return 1; const a = n.getBoundingClientRect(); return [...document.querySelectorAll("#realm-lore p, #realm-lore h2")].some((p) => { const b = p.getBoundingClientRect(); return b.top < a.bottom + 10 && b.bottom > a.top - 10; }) ? 0 : 1; };
    let W = 0, H = 0, tall = null, marks = [0, 1, 2, 3, 4, 5, 6], dirty = true;
    // 絵を画面いっぱいに敷く（はみ出しは切る）。名前はこの箱の中の位置で置く
    const cover = (o, aw, ah) => { const k = Math.max(W / aw, H / ah); o.w = aw * k; o.h = ah * k; o.box.style.width = `${o.w}px`; o.box.style.height = `${o.h}px`; o.box.style.left = `${(W - o.w) / 2}px`; o.box.style.top = `${(H - o.h) / 2}px`; };

    function resize() {
        W = window.innerWidth; H = window.innerHeight;
        const t = W < H * 0.85;
        if (t !== tall) { tall = t; const p = t ? "P" : "L"; top.img.src = `${DIR}${p}1.webp`; setTimeout(() => { fall.img.src = `${DIR}L2.webp`; hero.src = `${DIR}hero.webp`; floor.img.src = `${DIR}${p}3.webp`; sky.img.src = `${DIR}${p}4.webp`; }, 60); }
        const [a, b] = t ? [840, 1680] : [1680, 1050];
        cover(top, a, b); cover(floor, a, b); cover(sky, a, b); cover(fall, 1680, 1260);
        fall.box.style.height = `${(fall.h = Math.max(fall.h, H * 1.22, W * 0.86))}px`; fall.box.style.width = `${(fall.w = fall.h * 1680 / 1260)}px`; fall.box.style.left = `${(W - fall.w) / 2 + W * (tall ? -0.24 : 0.035)}px`;      // 光の柱を文字から外す fall.box.style.top = "0";
        hero.w = tall ? W * 0.72 : Math.min(W * 0.4, H * 0.72); hero.h = hero.w * 5; hero.style.width = `${hero.w}px`; hero.style.left = `${tall ? W * 0.5 : W * 0.6}px`;
        if (heroName) { heroName.style.left = tall ? "17%" : "14%"; heroName.style.top = tall ? "24%" : "60%"; }
        // 真上を見上げた絵：中心から 30 度ごと。杭の頂のすこし外側へ、名前を置く（内側は文章の場所）
        const r = (tall ? RING_P : RING_L) * sky.h;
        ring.forEach((n, i) => { const q = i * Math.PI / 6; n.style.left = `${sky.w / 2 + Math.cos(q) * r}px`; n.style.top = `${sky.h / 2 - Math.sin(q) * r}px`; });
        const d = RyuPace.fit(lite ? 1 : 1.25); canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
        measure();
    }
    function measure() {
        const mid = (e) => { const b = e.getBoundingClientRect(); return b.top + window.scrollY + b.height / 2 - H / 2; };
        const bl = [...document.querySelectorAll("#realm-lore .lore-block")], ps = bl.length ? [...bl[bl.length - 1].querySelectorAll("p")] : [], max = Math.max(1, root.scrollHeight - H);
        marks = bl.length >= 3 && ps.length >= 4 ? [0, mid(bl[0]), mid(bl[1]), mid(ps[0]), mid(ps[1]), mid(ps[ps.length - 2]), max] : marks.map((_, i) => max * i / 6);
        for (let i = 1; i < marks.length; i++) marks[i] = Math.max(marks[i], marks[i - 1] + 1);
        dirty = true;
    }
    const where = (y) => { let i = 0; while (i < marks.length - 2 && y > marks[i + 1]) i++; return i + clamp((y - marks[i]) / (marks[i + 1] - marks[i]), 0, 1); };


    /* ---------- 下へ送った位置で、場面を動かす ---------- */

    const RING_L = 0.365, RING_P = 0.187;       // 名前の輪の半径（絵の高さに対して）
    let k = 0, mx = 0, my = 0, tx = 0, ty = 0;
    const show = (s, on, a) => { s.style.visibility = on ? "visible" : "hidden"; if (on) s.style.opacity = a == null ? 1 : a; };

    function place() {
        // 1 闇へ近づき、沈みこむ
        const a = clamp(k / 0.62, 0, 1);
        show(top.s, k < 0.66);
        if (k < 0.66) top.box.style.transform = `translate3d(${-mx * 10}px,${-my * 6 - a * a * H * 0.26}px,0) scale(${1.04 + a * a * 0.55})`;
        // 2 杭に沿って落ちる。奥はゆっくり、手前は速く
        const b = clamp((k - 0.56) / 1.96, 0, 1), on2 = k > 0.54 && k < 2.54;
        show(fall.s, on2);
        if (on2) { fall.box.style.transform = `translate3d(${-mx * 6}px,${-b * (fall.h - H) - my * 4}px,0) scale(1.02)`; hero.style.transform = `translate3d(${-mx * 26}px,${lerp(H * 0.05, H - hero.h, b) - my * 10}px,0)`; }
        // 3 杭の足もと
        const c = clamp((k - 2.44) / 2.1, 0, 1), on3 = k > 2.42 && k < 4.56;
        show(floor.s, on3);
        if (on3) { floor.box.style.transformOrigin = "38% 84%"; floor.box.style.transform = `translate3d(${-mx * 12}px,${-my * 8}px,0) scale(${1.03 + c * 0.13})`; if (heroName) heroName.style.opacity = band(k, 2.9, 3.3) * (1 - band(k, 4.2, 4.5)) * clear(heroName); }
        // 4 真上を見上げる。色相の順に名前が灯る
        const d = clamp((k - 4.46) / 1.5, 0, 1), on4 = k > 4.44;
        show(sky.s, on4);
        if (on4) { sky.box.style.transform = `translate3d(${-mx * 10}px,${-my * 10}px,0) scale(${lerp(1.3, 1.02, band(d, 0, 0.8))})`; ring.forEach((n, i) => { n.style.opacity = band(k, 5.1 + i * 0.045, 5.35 + i * 0.045); }); }
        // 場面のあいだは、闇に包まれる
        const fog = Math.max(...[[0.6, 0.2], [2.48, 0.2], [4.5, 0.18]].map(([m, w]) => 1 - band(Math.abs(k - m), w * 0.3, w)));
        veil.style.opacity = fog; veil.style.visibility = fog > 0.01 ? "visible" : "hidden";
    }


    /* ---------- 舞う灰と、生まれる世界 ---------- */

    const ctx = canvas.getContext("2d"), r0 = seeded(11);
    const ash = Array.from({ length: lite ? 26 : 48 }, () => [r0(), r0(), r0(), r0()]);
    const worlds = Array.from({ length: lite ? 9 : 16 }, () => [r0(), r0(), r0(), r0() * 12 | 0]);
    const gem = Array.from({ length: 12 }, (_, i) => { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d"), m = g.createRadialGradient(48, 48, 0, 48, 48, 48), q = i * 30; m.addColorStop(0, `hsla(${q},60%,70%,0.55)`); m.addColorStop(0.35, `hsla(${q},60%,60%,0.16)`); m.addColorStop(1, `hsla(${q},60%,60%,0)`); g.fillStyle = m; g.fillRect(0, 0, 96, 96); [[-1, -1, 82], [1, -1, 62], [-1, 1, 52], [1, 1, 34]].forEach(([x, y, l]) => { g.fillStyle = `hsl(${q},46%,${l}%)`; g.beginPath(); g.moveTo(48, 48 + y * 21); g.lineTo(48 + x * 13, 48); g.lineTo(50, 51); g.closePath(); g.fill(); }); return c; });
    function dust(t) {
        ctx.clearRect(0, 0, W, H);
        const up = band(k, 1.35, 1.8) * (1 - band(k, 2.2, 2.42));
        if (up > 0.01) for (const o of worlds) { const u = fr(o[0] + t * 0.018 * (0.6 + o[1]) + k * 0.25), s = (18 + 62 * o[2] * o[2]) * (0.4 + 0.6 * band(u, 0, 0.3)); ctx.globalAlpha = up * band(u, 0, 0.2) * (1 - band(u, 0.75, 1)); ctx.drawImage(gem[o[3]], fr(o[1] * 7.3) * W - s / 2, H * (0.98 - u * 0.95) - s / 2, s, s); }
        for (const n of ash) { const z = 0.4 + n[3], y = fr(n[0] + t * 0.012 * z - k * 0.55 * z) * (H + 20) - 10, x = fr(n[1] + Math.sin(t * 0.13 + n[2] * 9) * 0.012) * W, s = 0.7 + 1.5 * n[2]; ctx.globalAlpha = 0.1 + 0.26 * n[3]; ctx.fillStyle = "#dfe2ee"; ctx.fillRect(x, y, s, s); }
        ctx.globalAlpha = 1;
    }

    let last = 0, seen = -1;
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        const y = window.scrollY, moved = y !== seen, drift = Math.abs(tx - mx) + Math.abs(ty - my) > 0.004;
        if (moved || dirty || (drift && !still())) { seen = y; dirty = false; if (still()) mx = my = 0; else { mx += (tx - mx) * 0.06; my += (ty - my) * 0.06; } k = where(y); place(); if (still()) dust(20); }
        if (!still() && now - last > (lite ? 45 : 32)) { last = now; dust(now * 0.001); }
    }
    if (window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", (e) => { tx = (e.clientX / W - 0.5) * 2; ty = (e.clientY / H - 0.5) * 2; }, { passive: true });
    window.addEventListener("resize", resize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    resize(); requestAnimationFrame(frame);

})();
