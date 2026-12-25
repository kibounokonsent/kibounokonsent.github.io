/* =========================================================
   龍の世界 / 押すと世界が開くページの共通部分
   （ミスセオ misseo-mirror.js、その他の世界 other-crystals.js、魂界 soul-river.js、刹那の奈落 abyss-fall.js が使う）
   ---------------------------------------------------------
   ・どの作品が開いているか（realm.js が "ryu-work" で知らせる）
   ・説明のパネルを避けた、景色の見える範囲
   ・開いた世界の中で動き続けるもの（花びら、羽根、火の粉、霧など）
   ========================================================= */

window.RyuStage = (function () {

    "use strict";

    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const root = document.documentElement;
    const still = () => root.dataset.motion === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const S = { sel: -1, v: [], changed: false, still };

    // 指で触れる画面はカーソルで見回せないので、景色のほうが左右へゆっくり動く
    S.sway = window.matchMedia("(pointer: fine)").matches ? 0.3 : 0.42;

    S.sel = window.RyuOpenWork ?? -1;
    window.addEventListener("ryu-work", (e) => { S.sel = e.detail.index; S.changed = true; });

    // 開き具合を進める。動いているあいだは true
    let last = 0;
    S.tick = (now, n) => {
        const dt = Math.min(0.06, (now - last) / 1000); last = now; let moving = false;
        for (let i = 0; i < n; i++) {
            const to = S.sel === i ? 1 : 0, v = S.v[i] || 0;
            if (v === to) { S.v[i] = v; continue; }
            moving = true;
            S.v[i] = still() ? to : clamp(v + (to ? dt / 1.7 : -dt / 1.0), 0, 1);
        }
        return moving;
    };
    S.open = (i) => smooth(S.v[i] || 0);

    // ダイヤに添える名前（realm.js が作るボタン）を、ダイヤの下へ動かす
    let names = null;
    S.place = (i, x, y) => { names = names || [...document.querySelectorAll("#stage-gates button")]; const el = names[i]; if (el) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`; };

    // 景色の見える範囲（パソコンは右、縦長の画面は下がパネル）
    S.room = (W, H) => {
        if (W <= 700) return { w: W, h: H * 0.56, x: W / 2, y: H * 0.27, tall: true };
        const p = Math.min(420, W * 0.88), w = W - p;
        return { w: w + 40, h: H, x: w / 2 + 10, y: H / 2, tall: false };
    };


    /* ---------- 世界の中で動き続けるもの ---------- */

    const N = [...Array(120)].map((_, i) => { let s = 7919 * (i + 3); return [...Array(6)].map(() => { s = (s * 16807) % 2147483647; return s / 2147483647; }); });
    const fr = (v) => ((v % 1) + 1) % 1;

    function mist(g, t, b, c, a, y0) {
        for (let i = 0; i < 9; i++) { const n = N[i], x = b.x + b.w * (fr(n[0] + t * 0.006 * (0.4 + n[1])) * 1.5 - 0.25), y = b.y + b.h * (y0 + 0.2 * n[2]), w = b.w * (0.22 + 0.2 * n[3]); g.save(); g.translate(x, y + Math.sin(t * 0.2 + i) * 8); g.scale(w, w * 0.2); const m = g.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, `rgba(${c},${a * (0.6 + 0.4 * Math.sin(t * 0.3 + i * 2))})`); m.addColorStop(1, `rgba(${c},0)`); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore(); }
    }
    // 落ちる／昇る粒。vy 正で落ち、負で昇る。range は縦の範囲
    function drift(g, t, b, n, cols, o) {
        const [r0, r1] = o.range || [0, 1];
        for (let i = 0; i < n; i++) {
            const p = N[(i + (o.from || 0)) % N.length], k = fr(p[0] + t * o.vy * (0.5 + p[1])), x = b.x + b.w * fr(p[2] + t * (o.vx || 0) * (0.4 + p[3]) + Math.sin(t * 0.5 * (0.5 + p[4]) + i) * 0.012), y = b.y + b.h * (r0 + (r1 - r0) * k), s = o.size * (0.5 + p[5]), al = Math.sin(Math.PI * k) * (o.twinkle ? 0.55 + 0.45 * Math.sin(t * (1 + p[1] * 2) + i * 2) : 1) * (o.a ?? 1);
            if (al <= 0.02) continue;
            g.save(); g.translate(x, y); g.globalAlpha *= al; g.fillStyle = `rgb(${cols[i % cols.length]})`; g.beginPath();
            if (o.shape === "petal") { g.rotate(t * (0.4 + p[3]) + i); g.scale(1, 0.25 + 0.55 * Math.abs(Math.sin(t * (0.7 + p[4]) + i))); g.ellipse(0, 0, s, s * 0.5, 0, 0, TAU); }
            else if (o.shape === "feather") { g.rotate(Math.sin(t * 0.6 + i) * 0.8 + i); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.5, s, 0); g.quadraticCurveTo(0, s * 0.36, -s, 0); }
            else if (o.shape === "gem") { g.moveTo(0, -s); g.lineTo(s * 0.62, 0); g.lineTo(0, s); g.lineTo(-s * 0.62, 0); }
            else g.arc(0, 0, s * 0.5, 0, TAU);
            g.fill();
            if (o.glow) { g.globalAlpha *= 0.22; g.beginPath(); g.arc(0, 0, s * 2, 0, TAU); g.fill(); }
            g.restore();
        }
    }
    function bats(g, t, b) {
        g.fillStyle = "#0c0206";
        for (let i = 0; i < 7; i++) { const p = N[i + 40], x = b.x + b.w * (fr(p[0] + t * 0.018 * (0.6 + p[1])) * 1.3 - 0.15), y = b.y + b.h * (0.1 + 0.36 * p[2] + 0.03 * Math.sin(t * 0.8 + i)), s = b.h * (0.012 + 0.016 * p[3]), f = Math.sin(t * (7 + 3 * p[4]) + i) * 0.8; g.beginPath(); g.moveTo(x, y - s * 0.4); for (const m of [1, -1]) { const X = (v) => x + m * s * v; if (m < 0) g.lineTo(x, y + s * 0.6); m > 0 ? (g.quadraticCurveTo(X(0.8), y - s * (0.9 + f), X(2.1), y - s * f), g.quadraticCurveTo(X(1.7), y + s * 0.1, X(1.3), y + s * 0.45 - s * f * 0.4), g.quadraticCurveTo(X(0.9), y, X(0.55), y + s * 0.5), g.quadraticCurveTo(X(0.3), y + s * 0.2, x, y + s * 0.6)) : (g.quadraticCurveTo(X(0.3), y + s * 0.2, X(0.55), y + s * 0.5), g.quadraticCurveTo(X(0.9), y, X(1.3), y + s * 0.45 - s * f * 0.4), g.quadraticCurveTo(X(1.7), y + s * 0.1, X(2.1), y - s * f), g.quadraticCurveTo(X(0.8), y - s * (0.9 + f), x, y - s * 0.4)); } g.fill(); }
    }
    function arcs(g, t, b) {
        g.save(); g.globalCompositeOperation = "lighter"; g.lineJoin = "round";
        for (let i = 0; i < 4; i++) { const beat = Math.floor(t * 2.2 + i * 0.37), age = fr(t * 2.2 + i * 0.37); if ((beat * 7 + i * 3) % 5 > 1 || age > 0.45) continue; const rn = (k) => fr(Math.sin(beat * 12.9 + i * 78.2 + k * 37.7) * 43758.5), a = rn(1) * TAU, L = b.h * (0.12 + 0.13 * rn(2)); let x = b.cx + Math.cos(a) * b.h * 0.1, y = b.cy + Math.sin(a) * b.h * 0.13; for (const [w, al] of [[6, 0.25], [1.8, 1]]) { let px = x, py = y; g.beginPath(); g.moveTo(px, py); for (let k = 1; k < 7; k++) { px = x + Math.cos(a) * L * k / 6 + (rn(k + 9) - 0.5) * L * 0.34; py = y + Math.sin(a) * L * k / 6 + (rn(k + 20) - 0.5) * L * 0.34; g.lineTo(px, py); } g.strokeStyle = `rgba(255,244,150,${al * (1 - age / 0.45)})`; g.lineWidth = w; g.stroke(); } }
        g.restore();
    }

    const LIFE = {
        garando: (g, t, b) => drift(g, t, b, 34, ["214,196,150", "120,96,62"], { vy: -0.012, vx: 0.006, size: 3, a: 0.7 }),
        tower: (g, t, b) => { drift(g, t, b, 24, ["255,255,255", "255,246,224"], { vy: 0.022, vx: 0.006, size: 11, shape: "feather", range: [0, 0.58] }); drift(g, t, b, 40, ["255,96,48", "255,150,70"], { vy: -0.05, size: 4, range: [0.62, 1], twinkle: true, glow: true, from: 30 }); },
        yomi: (g, t, b) => { mist(g, t, b, "150,176,196", 0.07, 0.7); drift(g, t, b, 44, ["206,38,50", "150,18,34", "232,74,78"], { vy: 0.03, vx: 0.022, size: 8, shape: "petal" }); },
        hakai: (g, t, b) => { mist(g, t, b, "150,10,34", 0.34, 0.62); bats(g, t, b); drift(g, t, b, 40, ["255,60,60", "190,70,230"], { vy: -0.03, size: 4, twinkle: true, glow: true }); },
        consents: (g, t, b) => { drift(g, t, b, 40, ["255,240,120", "255,255,230"], { vy: -0.03, size: 4, twinkle: true, glow: true }); arcs(g, t, b); },
        library: (g, t, b) => drift(g, t, b, 70, ["255,232,170", "255,250,226"], { vy: -0.014, vx: 0.004, size: 4, twinkle: true, glow: true }),
        // 望みの世界：何も起こらない白。薄い羽が、ときどき落ちてくるだけ
        wish: (g, t, b) => drift(g, t, b, 14, ["150,150,154", "196,196,200"], { vy: 0.014, vx: 0.006, size: 8, shape: "feather" }),
        forest: (g, t, b) => { drift(g, t, { ...b, x: b.x + b.w * 0.55, w: b.w * 0.45 }, 24, ["236,190,20", "214,20,20"], { vy: 0.016, vx: 0.006, size: 4, twinkle: true }); drift(g, t, { ...b, w: b.w * 0.5 }, 12, ["28,28,32", "70,70,78"], { vy: 0.02, vx: 0.006, size: 9, shape: "feather", from: 30 }); },
        restaurant: (g, t, b) => { mist(g, t, b, "150,40,34", 0.1, 0.5); drift(g, t, b, 26, ["255,190,120", "230,150,90"], { vy: -0.01, vx: 0.003, size: 3, twinkle: true, a: 0.6 }); },
        town: (g, t, b) => { mist(g, t, b, "150,158,144", 0.2, 0.6); drift(g, t, b, 30, ["20,22,22"], { vy: 0.02, vx: 0.014, size: 4 }); },
        crystal: (g, t, b) => drift(g, t, b, 50, ["240,230,255", "196,172,248"], { vy: -0.02, size: 9, shape: "gem", twinkle: true }),
        spring: (g, t, b) => drift(g, t, b, 50, ["255,206,220", "240,160,186"], { vy: 0.03, vx: 0.02, size: 8, shape: "petal" }),
        dusk: (g, t, b) => drift(g, t, b, 40, ["230,120,50", "250,176,90"], { vy: 0.03, vx: 0.016, size: 9, shape: "petal" }),
        snow: (g, t, b) => drift(g, t, b, 90, ["255,255,255"], { vy: 0.045, vx: 0.008, size: 5 }),
        flood: (g, t, b) => drift(g, t, b, 40, ["190,250,232"], { vy: -0.025, size: 5, twinkle: true, glow: true, range: [0.4, 1] }),
        ruin: (g, t, b) => { mist(g, t, b, "140,146,140", 0.14, 0.6); drift(g, t, b, 40, ["150,150,140"], { vy: 0.02, vx: 0.01, size: 4 }); },
        plain: (g, t, b) => drift(g, t, b, 50, ["255,246,210"], { vy: -0.012, size: 4, twinkle: true, glow: true })
    };
    // b：景色の絵が置かれている四角（cx, cy は絵の中心あたり）
    S.life = (g, kind, t, b, a) => { if (a < 0.03 || still()) return; g.save(); g.globalAlpha = a; (LIFE[kind] || LIFE.plain)(g, t, b); g.restore(); };

    /* ---------- 奥行きのある景色 ----------
       作者の各作品の絵を、奥から手前への層に切り分けたもの（assets/images/works/stage/）。
       開いているあいだは、近い層ほど大きくずらして、のぞき込む向きで重なりが変わる。
       層：[絵, 近さ 0〜1, 漂う幅（任意。雲や宙に浮く本など）] */
    const STAGES = {
        garando: [["garando-0", 0], ["garando-1", 0.45], ["garando-2", 0.62]],
        tower: [["tower-sky", 0], ["tower-cloud0", 0.14, 14], ["tower-far", 0.28], ["tower-tower", 0.45], ["tower-near", 0.72], ["tower-cloud1", 0.95, 9]],
        yomi: [["yomi-0", 0.05], ["yomi-1", 0.22], ["yomi-2", 0.46], ["yomi-3", 1]],
        hakai: [["hakai-0", 0.06], ["hakai-1", 0.5], ["hakai-2", 0.92]],
        consents: [["consents-0", 0.05], ["consents-1", 0.38], ["consents-2", 0.7], ["consents-3", 1, 0, 6]],
        library: [["torsa-sky", 0], ["torsa-back", 0.22], ["torsa-mid", 0.62], ["torsa-midTop", 0.9, 0, 7]],
        forest: [["forest-0", 0], ["forest-1", 0.2], ["forest-clock", 0.42, 0, 5], ["forest-gate", 0.5], ["forest-2", 1]],
        wish: [["shi-0", 0], ["shi-1", 0.16], ["shi-mark", 0.3, 0, 6], ["shi-2", 0.46], ["shi-3", 0.95]],
        restaurant: [["restaurant-0", 0.1], ["restaurant-1", 0.5], ["restaurant-2", 1]]
    };
    // 開いた世界の絵がまだ届いていなければ「読み込み中」を出す
    const waiting = new Set();
    const askWait = () => { const w = WORKS.filter((x) => x.world === document.body.dataset.realm)[S.sel]; return !!(w && waiting.has(w.scene)); };
    const showWait = () => { if (window.RyuLoading) RyuLoading(askWait()); };
    window.addEventListener("ryu-work", () => { if (window.RyuLoading && !askWait()) RyuLoading(false); setTimeout(showWait, 350); });
    const STAGE_DIR = new URL("../images/works/stage/", document.currentScript.src).href;
    S.stage = (name, done) => {
        const small = window.matchMedia("(max-width: 700px)").matches, k = small ? 0.7 : 1;
        const c = document.createElement("canvas"); c.width = 1600 * k; c.height = 1000 * k;
        const g = c.getContext("2d"); let left = STAGES[name].length, last = ""; waiting.add(name);
        g.fillStyle = "#0b0a0e"; g.fillRect(0, 0, c.width, c.height);
        const set = STAGES[name].map(([f, d, wx, wy]) => {
            const im = new Image();
            im.onload = im.onerror = () => { if (!--left) { waiting.delete(name); showWait(); last = ""; c.look(0, 0, 0, 0); if (done) done(); } };
            im.src = `${STAGE_DIR}${f}.webp`;
            return { im, f, d, wx: wx || 0, wy: wy || 0 };
        });
        // mx, my：のぞき込む向き（-1〜1）／ t：時間 ／ o：開き具合。閉じているあいだは描き直さない
        c.look = (mx, my, t, o) => {
            if (left) return;
            const key = o ? "" : "rest"; if (key && key === last) return; last = key;
            const calm = still(), a = o ? o : 0, sway = calm ? 0 : S.sway * Math.sin(t * 0.16), push = calm ? 0 : 0.5 + 0.5 * Math.sin(t * 0.09 - 1.2);
            const px = clamp(mx + sway, -1, 1) * a, py = clamp(my + (calm ? 0 : 0.25 * Math.sin(t * 0.13)), -1, 1) * a;
            set.forEach(({ im, f, d, wx, wy }) => {
                if (!im.naturalWidth) return;
                const s = (1.02 + a * d * (0.05 + 0.1 * push)) * k, w = 1600 * s, h = 1000 * s;
                const x = 800 * k - w / 2 - px * d * 78 * k + (calm ? 0 : wx * Math.sin(t * 0.11 + d * 7) * a * k), y = 560 * k - h * 0.56 - py * d * 26 * k + (calm ? 0 : wy * Math.sin(t * 0.7 + d) * a * k);
                RyuTrim(g, im, f, x, y, w, h);
                // 手前の層は、ずれたときに端が空かないよう、縁を引き延ばして埋める
                if (d > 0.4) { const [tx, ty, tw, th] = ART_TRIM[f] || [0, 0, 1600, 1000], Y = y + h * ty / 1000, H = h * th / 1000; if (x > 0 && tx < 3) g.drawImage(im, 0, 0, 2, th, 0, Y, x + 1, H); if (x + w < c.width && tx + tw > 1597) g.drawImage(im, tw - 2, 0, 2, th, x + w - 1, Y, c.width - x - w + 1, H); }
            });
        };
        return c;
    };

    return S;

})();
