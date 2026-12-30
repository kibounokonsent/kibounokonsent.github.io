/* =========================================================
   龍の世界 / コンセントズ ― 三体の部屋
   =========================================================
   作者の枠の絵を部屋の奥に灯し、その前に一体が立つ。
   両脇の結晶（それぞれの印）を押すと、その一体が前へ出てくる。
   キャラクターを増やす・説明を書くときは CONSENTS を書き換える。

   bg     : 枠（背景）の絵        assets/consents/
   image  : 本体の絵              assets/consents/
   mark   : 結晶の中の印          assets/images/other/
   light  : 結晶と電気の色
   room   : 部屋の色。base 壁と床／glow 奥の光（far は強さ）／wire 配線／volt・core 電気
   tint   : 結晶の中の枠の絵に重ねる色（希望は黒、空虚は灰、絶望は白）
   height : 本体の元の高さ（Scratchのステージ単位。大きさの基準になる）
   lines  : 説明文。1つの "" が1段落、段落の中の改行は「\n」
   ========================================================= */

const CONSENTS = [
    {
        id: "kibou",
        name: "希望のコンセント",
        en: "CONSENT OF HOPE",
        bg: "kibou-bg.webp",
        image: "kibou.webp",
        mark: "mark-kibou.webp",
        light: "255, 226, 20",
        room: { base: "7,6,0", glow: "255,226,20", far: 0.1, wire: "255,226,20", volt: "255,226,20", core: "255,255,240" },
        tint: "rgba(8,7,0,0.8)",
        height: 351.75,
        ratio: "1007 / 1150",
        lines: [
            "コンセントの、主な代理。",
            "騒がしく、わりと前向き。頭は悪い。",
            "一人称は「俺」。"
        ]
    },
    {
        id: "kuukyo",
        name: "空虚のコンセント",
        en: "CONSENT OF VOID",
        bg: "kuukyo-bg.webp",
        image: "kuukyo.webp",
        mark: "mark-kuukyo.webp",
        light: "214, 214, 196",
        room: { base: "58,58,57", glow: "214,214,206", far: 0.34, wire: "226,226,218", volt: "245,245,238", core: "255,255,255" },
        tint: "rgba(104,104,102,0.6)",
        height: 389.12,
        ratio: "1324 / 1150",
        lines: [
            "ほとんど喋らず、世界を恨んでいる。",
            "口から光線を放つ。",
            "一人称は「私」。"
        ]
    },
    {
        id: "zetubou",
        name: "絶望のコンセント",
        en: "CONSENT OF DESPAIR",
        bg: "zetubou-bg.webp",
        image: "zetubou.webp",
        mark: "mark-zetubou.webp",
        light: "255, 240, 150",
        room: { base: "232,229,216", glow: "255,255,252", far: 0.95, wire: "58,50,14", volt: "46,38,4", core: "20,17,4" },
        tint: "rgba(255,255,253,0.76)",
        height: 337.0,
        ratio: "803 / 1150",
        lines: [
            "コンセントの、もうひとつの代理。",
            "口が悪く、敵対している相手も多い。",
            "一人称は「僕」。"
        ]
    }
];

document.addEventListener("DOMContentLoaded", () => {

    const IMG = "../../assets/consents/", MARK = "../../assets/images/other/";
    const root = document.documentElement, body = document.body, N = CONSENTS.length;
    const panel = document.getElementById("panel"), figures = document.getElementById("figures"), info = document.getElementById("consent-info");
    const still = () => root.dataset.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };

    /* ---------- 三体・枠・結晶を並べる ---------- */

    const parts = CONSENTS.map((c, i) => {

        const face = el("div", "face");
        face.style.backgroundImage = `url(${IMG}${c.bg})`;
        panel.appendChild(face);

        const fig = el("div", "figure", `<img class="mirror" src="${IMG}${c.image}" alt=""><img class="shade" src="${IMG}${c.image}" alt=""><img class="body" src="${IMG}${c.image}" alt="${c.name}">`);
        fig.style.setProperty("--ar", c.ratio);
        fig.style.setProperty("--s", Math.min(1, c.height * 0.94 / 360).toFixed(3));
        figures.appendChild(fig);

        const gem = el("button", "crystal", `<span class="gem"><span class="edge"></span><span class="in" style="background-image:linear-gradient(${c.tint},${c.tint}),url(${IMG}${c.bg})"></span><img class="mark" src="${MARK}${c.mark}" alt=""><span class="facet"></span></span><span class="name">${c.name}</span>`);
        gem.type = "button";
        gem.style.setProperty("--own", c.light);
        gem.addEventListener("click", () => show(i));
        figures.appendChild(gem);

        return { face, fig, gem, live: null };

    });

    /* ---------- 切り替えの放電の音 ----------
       音源は使わず、その場で作る。実際の火花と同じ順に重ねる：
       ごく短い破裂 → まばらなパチパチ → 交流に合わせて途切れるジジッという唸り
       曲を消しているとき、調律の「響き」を静めているときは鳴らさない */

    let ac = null;

    function silent() {
        if (window.RyuTuning?.get("sound") === "off") return true;
        try { return localStorage.getItem("ryu-consents-music") === "off"; } catch (e) { return false; }
    }

    function crackle(rate, rnd = Math.random) {
        const n = Math.floor(rate * 0.6), d = new Float32Array(n);
        const pop = (at, len, amp) => { const s = Math.floor(at * rate), m = Math.floor(len * rate * 7); let last = 0; for (let i = 0; i < m && s + i < n; i++) { const w = rnd() * 2 - 1, hi = w - last * 0.75; last = w; d[s + i] += hi * amp * Math.exp(-i / (len * rate)); } };
        pop(0, 0.0035, 1.5); pop(0.004, 0.02, 0.8); pop(0.034, 0.006, 1.1);
        for (let k = 0, t = 0.05; k < 26 && t < 0.5; k++) { pop(t, 0.0008 + rnd() * 0.0022, (0.25 + rnd() * 0.65) * Math.exp(-t * 4.2)); t += 0.004 + rnd() * rnd() * 0.055; }
        let a = 0, b = 0;
        for (let i = 0; i < n; i++) {
            const t = i / rate, gate = Math.pow(Math.abs(Math.sin(Math.PI * 60 * t)), 9), w = (rnd() * 2 - 1) * gate;
            a += (w - a) * 0.5; b += (a - b) * 0.08;
            d[i] += (a - b) * 0.75 * Math.exp(-t * 8) + Math.sin(2 * Math.PI * (52 * t + 1.6 * (1 - Math.exp(-t * 28)))) * 0.55 * Math.exp(-t * 26);
            d[i] = Math.tanh(d[i] * 1.3) * Math.min(1, (n - i) / (rate * 0.05));
        }
        return d;
    }

    function zap() {
        if (silent()) return;
        try {
            ac = ac || new (window.AudioContext || window.webkitAudioContext)();
            if (ac.state !== "running") ac.resume();
            const d = crackle(ac.sampleRate), buf = ac.createBuffer(1, d.length, ac.sampleRate), src = ac.createBufferSource(), vol = ac.createGain();
            buf.copyToChannel(d, 0); src.buffer = buf; vol.gain.value = 0.34; src.connect(vol).connect(ac.destination); src.start();
        } catch (e) { /* 音が出せない環境でも、切り替えは動かす */ }
    }

    // 空虚の光線：低いうなりと、焼けるような雑音
    function roar() {
        if (silent()) return;
        try {
            ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume();
            const t = ac.currentTime, n = Math.floor(ac.sampleRate * 2.1), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0), src = ac.createBufferSource(), cut = ac.createBiquadFilter(), vol = ac.createGain();
            let low = 0; for (let i = 0; i < n; i++) { low += (Math.random() * 2 - 1 - low) * 0.18; d[i] = low * (0.75 + 0.25 * Math.sin(i / ac.sampleRate * 380)); }
            src.buffer = buf; cut.type = "lowpass"; cut.frequency.setValueAtTime(5200, t); cut.frequency.exponentialRampToValueAtTime(500, t + 2);
            vol.gain.setValueAtTime(0.0001, t); vol.gain.exponentialRampToValueAtTime(0.3, t + 0.05); vol.gain.setValueAtTime(0.3, t + 1.5); vol.gain.exponentialRampToValueAtTime(0.0001, t + 2.05);
            const hum = ac.createOscillator(), hv = ac.createGain(); hum.type = "sawtooth"; hum.frequency.setValueAtTime(130, t); hum.frequency.exponentialRampToValueAtTime(46, t + 1.9); hv.gain.value = 0.22;
            // 壁の崩れる音：重い一撃と、ばらばら落ちる塊
            const m = Math.floor(ac.sampleRate * 2.6), buf2 = ac.createBuffer(1, m, ac.sampleRate), e = buf2.getChannelData(0), src2 = ac.createBufferSource(), v2 = ac.createGain();
            const thud = (at, len, amp, k) => { const s = Math.floor(at * ac.sampleRate); let l = 0; for (let i = 0; i < len * ac.sampleRate * 5 && s + i < m; i++) { l += (Math.random() * 2 - 1 - l) * k; e[s + i] += l * amp * Math.exp(-i / (len * ac.sampleRate)); } };
            thud(0.05, 0.22, 3.2, 0.05); thud(0.06, 0.05, 0.9, 0.5); for (let i = 0, q = 0.25; i < 26; i++) { q += Math.random() * 0.12; thud(q, 0.012 + Math.random() * 0.03, (0.4 + Math.random() * 1.1) * Math.exp(-q * 0.8), 0.12 + Math.random() * 0.3); }
            src2.buffer = buf2; v2.gain.value = 0.34; src2.connect(v2).connect(ac.destination); src2.start(t);
            src.connect(cut); hum.connect(hv).connect(cut); cut.connect(vol).connect(ac.destination); src.start(t); hum.start(t); hum.stop(t + 2.1);
        } catch (e) { /* 音が出せない環境でも、光線は出る */ }
    }

    // 光線の紙。撃っているあいだだけ使う。やわらかい光なので、粗くてよい
    const flare = el("canvas", "flare"), fg = flare.getContext("2d"); flare.hidden = true; figures.appendChild(flare);
    function glow({ fig, live }) {
        const on = !!live?.lit; if (!on) { if (!flare.hidden) flare.hidden = true; return; }
        const w = Math.round(W * 0.75), h = Math.round(H * 0.75); if (flare.width !== w || flare.height !== h) { flare.width = w; flare.height = h; }
        flare.hidden = false; fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = "source-over"; fg.globalAlpha = 1; fg.clearRect(0, 0, w, h); fg.scale(0.75, 0.75);
        live.shine(fg, fig.offsetLeft - fig.offsetWidth / 2, fig.offsetTop);
        const end = fg.createLinearGradient(0, H - 90, 0, H); end.addColorStop(0, "rgba(0,0,0,0)"); end.addColorStop(1, "#000"); fg.globalCompositeOperation = "destination-out"; fg.fillStyle = end; fg.fillRect(0, H - 90, W, 90);
    }

    /* ---------- 空虚の光線が壁を壊す（consents-breach.js） ---------- */

    const dent = el("canvas", "breach"); panel.appendChild(dent);
    const breach = window.ConsentsBreach?.make(dent), plates = {};
    CONSENTS.forEach((c) => { if (c.id === "kuukyo") { plates[c.id] = new Image(); plates[c.id].src = IMG + c.bg; } });

    function smash(lip, unit) {
        if (!breach) return;
        if (dent.width !== room.width || dent.height !== room.height) { dent.width = room.width; dent.height = room.height; }
        // いま見えている壁を写し取る：部屋の壁と、その上の枠の絵
        const wall = document.createElement("canvas"), w = wall.getContext("2d"), f = parts[current].face.getBoundingClientRect(), o = figures.getBoundingClientRect(), art = plates[CONSENTS[current].id];
        wall.width = room.width; wall.height = room.height; w.drawImage(base, 0, 0); if (art?.complete) w.drawImage(art, (f.left - o.left) * D, (f.top - o.top) * D, f.width * D, f.height * D);
        const x = lip[0], y = parts[current].fig.offsetTop + lip[1];
        breach.aim({ x: x * 0.3, y, rx: x * 0.6, ry: Math.min(unit * 420, H * 0.27), floor: foot - H * 0.06, W, H }, wall, D);
    }

    /* ---------- 前へ出す ---------- */

    let current = -1, surge = null;

    function show(index) {

        if (index === current) return;

        const c = CONSENTS[index], from = parts[index].gem.querySelector(".gem").getBoundingClientRect();
        if (current >= 0) zap();
        if (current >= 0) surge = { t0: performance.now(), x: from.left + from.width / 2, y: from.top + from.height / 2 + scrollY };
        current = index; breach?.clear();
        // 動く姿は、はじめて前へ出たときに用意する（consents-live.js）
        if (window.ConsentsLive && !parts[index].live) { parts[index].live = ConsentsLive.open(c.id, parts[index].fig, IMG) || { draw() {} }; Object.assign(parts[index].live, { onaim: smash, onfire() { roar(); breach?.fire(performance.now()); } }); }
        body.dataset.consent = c.id;

        parts.forEach((p, i) => {
            const on = i === index;
            p.face.classList.toggle("is-on", on);
            p.fig.classList.toggle("is-on", on);
            p.gem.dataset.slot = on ? "front" : i === (index + 1) % N ? "right" : "left";
            p.gem.setAttribute("aria-pressed", on);
        });

        info.querySelector(".info-en").textContent = c.en;
        info.querySelector(".info-name").textContent = c.name;

        const text = info.querySelector(".info-text");
        text.textContent = "";
        (c.lines.length ? c.lines : ["この記録は、まだ綴られていない。"]).forEach((para) => {
            const p = document.createElement("p");
            para.split("\n").forEach((line, i) => {
                if (i > 0) p.appendChild(document.createElement("br"));
                p.appendChild(document.createTextNode(line));
            });
            text.appendChild(p);
        });
        text.classList.toggle("is-empty", !c.lines.length);

        info.classList.remove("is-shown");
        void info.offsetWidth;
        info.classList.add("is-shown");

        paint();
        if (location.hash !== `#${c.id}`) history.replaceState(null, "", `#${c.id}`);

    }

    window.addEventListener("keydown", (e) => {
        if (e.target.closest?.("input, select, textarea, [role=slider]")) return;
        if (e.key === "ArrowRight") show((current + 1) % N);
        if (e.key === "ArrowLeft") show((current + N - 1) % N);
    });

    /* ---------- 部屋：床・壁の配線・流れる電気 ---------- */

    const room = document.getElementById("room"), spark = document.getElementById("spark");
    const g = room.getContext("2d"), z = spark.getContext("2d"), base = document.createElement("canvas");
    const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    let W = 0, H = 0, D = 1, wires = [], foot = 0;

    function lay() {
        const r = seeded(11), cx = W / 2, bot = foot - H * 0.1; wires = [];
        for (let i = 0; i < (W < 700 ? 16 : 34); i++) {
            const side = i % 2 ? 1 : -1; const lid = side < 0 || W <= H ? H * (W <= H ? 0.18 : 0.25) : H * 0.13; let x = cx + side * (W * 0.5 + 10), y = lid + r() * (bot - lid); const pts = [[x, y]], q = 14 + r() * 26;
            for (let k = 0; k < 7 && Math.abs(x - cx) > W * 0.12; k++) { x -= side * q * (1 + r() * 3.4); pts.push([x, y]); if (r() < 0.75) { const d = (r() < 0.5 ? -1 : 1) * q * (0.5 + r()); x -= side * Math.abs(d); y = Math.max(lid, Math.min(bot, y + d)); pts.push([x, y]); } }
            let len = 0; const at = [0]; for (let k = 1; k < pts.length; k++) { len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); at.push(len); }
            wires.push({ pts, at, len, s: r(), v: 0.6 + r(), w: r() });
        }
    }

    function paint() {
        if (!W || current < 0) return;
        const R = CONSENTS[current].room, L = R.wire, pale = CONSENTS[current].id === "zetubou", b = base.getContext("2d"), cx = W / 2, hz = foot - H * 0.09;
        base.width = room.width; base.height = room.height; b.scale(D, D);
        b.fillStyle = `rgb(${R.base})`; b.fillRect(0, 0, W, H);
        // 壁
        const q = b.createRadialGradient(cx, H * 0.42, 0, cx, H * 0.42, Math.max(W, H) * 0.62); q.addColorStop(0, `rgba(${R.glow},${R.far})`); q.addColorStop(0.55, `rgba(${R.glow},${R.far * 0.35})`); q.addColorStop(1, `rgba(${R.glow},0)`); b.fillStyle = q; b.fillRect(0, 0, W, hz);
        b.lineJoin = "round"; wires.forEach((w) => { b.strokeStyle = `rgba(${L},${0.1 + 0.13 * w.w})`; b.lineWidth = w.w > 0.7 ? 1.8 : 1; b.beginPath(); w.pts.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.stroke(); const e = w.pts[w.pts.length - 1]; b.fillStyle = `rgba(${L},0.4)`; b.beginPath(); b.arc(e[0], e[1], 2.2, 0, 7); b.fill(); });
        // 床
        const f = b.createLinearGradient(0, hz, 0, H); f.addColorStop(0, `rgba(${L},0.13)`); f.addColorStop(0.5, `rgba(${L},0.05)`); f.addColorStop(1, pale ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)"); b.fillStyle = f; b.fillRect(0, hz, W, H - hz);
        b.lineWidth = 1; for (let i = -26; i <= 26; i++) { const e = b.createLinearGradient(0, hz, 0, H); e.addColorStop(0, `rgba(${L},0.02)`); e.addColorStop(1, `rgba(${L},0.2)`); b.strokeStyle = e; b.beginPath(); b.moveTo(cx + i * W * 0.028, hz); b.lineTo(cx + i * W * 0.15, H); b.stroke(); }
        for (let i = 0; i < 9; i++) { const y = hz + (H - hz) * Math.pow(i / 8, 2); b.strokeStyle = `rgba(${L},${0.05 + 0.13 * i / 8})`; b.beginPath(); b.moveTo(0, y); b.lineTo(W, y); b.stroke(); }
        b.save(); b.translate(cx, foot + H * 0.01); b.scale(1, 0.2); const p = b.createRadialGradient(0, 0, 0, 0, 0, H * 0.75); p.addColorStop(0, `rgba(${R.glow},${pale ? 0.8 : 0.36})`); p.addColorStop(1, `rgba(${R.glow},0)`); b.fillStyle = p; b.fillRect(-W, -H, W * 2, H * 2); b.restore();
        const v = b.createLinearGradient(0, 0, 0, H * 0.2); v.addColorStop(0, `rgba(${R.base},0.75)`); v.addColorStop(1, `rgba(${R.base},0)`); b.fillStyle = v; b.fillRect(0, 0, W, H * 0.2);
        still0 = "";
    }

    function fit() {
        W = room.clientWidth; H = room.clientHeight; D = window.RyuPace ? RyuPace.fit(1.5) : 1;
        [room, spark].forEach((c) => { c.width = Math.round(W * D); c.height = Math.round(H * D); });
        foot = H * (W <= H ? 0.59 : 0.74); lay(); paint();
    }

    const spot = (w, d) => { let i = 1; while (i < w.at.length - 1 && w.at[i] < d) i++; const k = Math.max(0, Math.min(1, (d - w.at[i - 1]) / (w.at[i] - w.at[i - 1] || 1))), a = w.pts[i - 1], b = w.pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };

    // 稲妻：両端を結び、間を折れさせる
    function bolt(x0, y0, x1, y1, seed, w, a, L, C) {
        const r = seeded(seed), n = 13, d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
        z.beginPath(); z.moveTo(x0, y0); for (let i = 1; i < n; i++) { const k = i / n, o = (r() - 0.5) * d * 0.17 * Math.sin(Math.PI * k); z.lineTo(x0 + (x1 - x0) * k + nx * o, y0 + (y1 - y0) * k + ny * o); } z.lineTo(x1, y1);
        z.lineJoin = "miter"; for (const [lw, al, c] of [[w * 7, 0.16, L], [w * 2.6, 0.55, L], [w, 1, C]]) { z.strokeStyle = `rgba(${c},${al * a})`; z.lineWidth = lw; z.stroke(); }
    }

    let still0 = "", shook = 0, inked = 0, seen = -1e9;
    const look = { x: 0, y: 0, on: false };
    function frame(ms) {
        requestAnimationFrame(frame);
        if (scrollY > H) return;
        if (window.RyuPace && !RyuPace.due(ms, inked)) return; const dt = Math.min(0.05, (ms - inked) / 1000); inked = ms;
        const quiet = still();
        look.x = x; look.y = y; look.on = ms - seen < 3500; parts[current].live?.draw(ms, dt, look, quiet); glow(parts[current]);
        // 光線のあいだ、部屋が震えて白む
        const force = quiet ? 0 : parts[current].live?.force || 0;
        if (force || shook) {
            // 大きな揺れに、細かい震えを重ねる。揺れるぶんだけわずかに寄って、端の切れ目を見せない
            const t = ms / 1000, a = Math.min(26, 8 + Math.min(W, H) * 0.018) * force, r = () => (Math.random() - 0.5) * 0.5, x = Math.sin(t * 57) * 0.45 + Math.sin(t * 89) * 0.3 + r(), y = Math.sin(t * 71 + 1) * 0.4 + Math.sin(t * 43) * 0.3 + r();
            figures.style.transform = panel.style.transform = force ? `translate(${x * a * 0.6}px, ${y * a * 0.6}px) rotate(${Math.sin(t * 49) * 0.16 * force}deg) scale(${1 + 1.7 * a / W})` : ""; shook = force;
        }
        breach?.draw(ms);
        const key = current + "/" + W + "/" + H; if (quiet && !surge && still0 === key) return; still0 = key;
        const t = ms / 1000, c = CONSENTS[current], L = c.room.volt, C = c.room.core, slow = c.id === "kuukyo" ? 0.4 : c.id === "zetubou" ? 0.65 : 1;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, room.width, room.height); g.drawImage(base, 0, 0); g.setTransform(D, 0, 0, D, 0, 0);
        z.setTransform(D, 0, 0, D, 0, 0); z.clearRect(0, 0, W, H);
        if (force) { const r = z.createRadialGradient(W * 0.36, foot - H * 0.34, 0, W * 0.36, foot - H * 0.34, H * 1.34 - foot); r.addColorStop(0, `rgba(255,252,225,${0.13 * Math.min(1, force)})`); r.addColorStop(1, `rgba(255,252,225,0)`); z.fillStyle = r; z.fillRect(0, 0, W, H); }
        if (!quiet) {
            // 配線を、枠へ向かって電気が流れる
            g.lineCap = "round"; g.globalCompositeOperation = c.id === "zetubou" ? "source-over" : "lighter";
            wires.forEach((w) => { const d = ((t * 0.16 * w.v * slow + w.s) % 1.5) * w.len; if (d > w.len) return; for (let k = 0; k < 7; k++) { const a = d - k * 7; if (a < 0) break; const p = spot(w, a), q = spot(w, Math.max(0, a - 7)); g.strokeStyle = `rgba(${L},${0.85 * (1 - k / 7)})`; g.lineWidth = 2.2 - k * 0.2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } });
            g.globalCompositeOperation = "source-over";
            // 希望の部屋だけ、枠の角がときどき放電する
            const beat = (t * 0.42) % 1, turn = Math.floor(t * 0.42);
            if (c.id === "kibou" && beat < 0.13) { const f = document.querySelector(".face.is-on").getBoundingClientRect(), s = turn % 2 ? 1 : -1, x = s > 0 ? f.right : f.left; bolt(x - s * 8, f.top + scrollY + 14, x + s * W * 0.09, f.top + scrollY + H * (0.1 + 0.2 * ((turn * 7) % 5) / 5), turn * 31 + Math.floor(beat * 60), 1.1, 1 - beat / 0.13, L, C); }
        }
        // 切り替えの通電：押した結晶から、前の一体の胸へ
        if (surge) { const k = (ms - surge.t0) / 900; if (k >= 1 || quiet) surge = null; else if (k > 0) { const a = Math.sin(Math.PI * Math.min(1, k * 1.15)), s = Math.floor(ms / 45); for (let i = 0; i < 3; i++) bolt(surge.x, surge.y, W / 2 + (i - 1) * H * 0.05, foot - H * 0.36 + i * H * 0.05, s * 3 + i, 1.7 - i * 0.4, a * (1 - i * 0.25), L, C); } }
    }

    /* ---------- 見る角度で、奥と手前がわずかにずれる ---------- */

    // 押すと、前に立つ一体が反応する
    window.addEventListener("click", (e) => { const l = parts[current].live; if (still() || !l?.ready || e.target.closest("button, a, input, .ryu-tuning")) return; const b = parts[current].fig.getBoundingClientRect(); if (Math.abs(e.clientX - b.left - b.width / 2) < b.width * 0.36 && e.clientY > b.top && e.clientY < b.bottom) { const now = performance.now() / 1000; if (c0() !== "kuukyo" || now - l.hit > 5.6) l.hit = now; } });
    const c0 = () => CONSENTS[current].id;

    let tx = 0, ty = 0, x = 0, y = 0, gliding = false;
    function glide() { x += (tx - x) * 0.08; y += (ty - y) * 0.08; body.style.setProperty("--px", x.toFixed(3)); body.style.setProperty("--py", y.toFixed(3)); if (Math.abs(tx - x) + Math.abs(ty - y) > 0.004) requestAnimationFrame(glide); else gliding = false; }
    window.addEventListener("pointermove", (e) => { if (still()) return; seen = performance.now(); tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!gliding) { gliding = true; requestAnimationFrame(glide); } }, { passive: true });

    const fromHash = CONSENTS.findIndex((c) => `#${c.id}` === location.hash);
    show(fromHash >= 0 ? fromHash : 0);
    window.addEventListener("resize", fit);
    fit();
    requestAnimationFrame(frame);

    requestAnimationFrame(() => body.classList.add("is-ready"));


    /* ---------- 音楽（Experimental Model / D'elf） ---------- */

    const audio = document.getElementById("music");

    if (audio && window.RyuMusic) {
        RyuMusic.init({
            audio,
            button: document.getElementById("music-toggle"),
            key: "ryu-consents-music",
            volume: 0.55,
            fadeIn: 2500
        }).start();
    }

});
