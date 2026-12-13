/* =========================================================
   龍の世界 / 悠久の楽園 ― 四つの層
   =========================================================
   ・入口：楽園の断面図（触った層へ降りる）
   ・第四層から第一層へ、スクロールで登っていく
   ・層ごとに背景を入れ替える
       第四層：扉の景色（Scratch作品）＋ 色の光
       第一層：龍の眠る間（Scratch作品）
   ・左端に、いまいる層を示す小さな断面図
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    const root = document.documentElement;
    const body = document.body;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));


    /* ---------- 楽園の形（世界地図のダイヤと同じ割合） ----------
     * 高さ h：ダイヤの赤道（大樹の地面）が 0、上の頂点が 82、下の先端が -56。
     * 層の境目：第一/第二 = 41（大樹の扉）、第二/第三 = 0、第三/第四 = -38。
     */
    const TOP = 82;
    const BOTTOM = -56;
    const LAYERS = [
        { id: "1",    top: 82,  bottom: 41,  label: "第一層　龍の間" },
        { id: "door", top: 41,  bottom: 41,  label: "大樹の扉" },
        { id: "2",    top: 41,  bottom: 0,   label: "第二層　知恵の樹と生命の樹" },
        { id: "3",    top: 0,   bottom: -38, label: "第三層　七つの天界" },
        { id: "4",    top: -38, bottom: -56, label: "第四層　扉" }
    ];
    const centerOf = (L) => (L.top + L.bottom) / 2;
    const halfWidthAt = (h) => (h >= 0 ? 1 - h / TOP : 1 - h / BOTTOM);   // 0〜1


    /* ---------- 音楽 ---------- */

    const music = EdenMusic.init(
        document.getElementById("music"),
        document.getElementById("music-toggle")
    );


    /* ---------- 層への移動 ---------- */

    const sectionOf = (id) => document.getElementById(id === "door" ? "door" : `layer-${id}`);

    function goTo(id) {
        const el = id === "cross" ? document.getElementById("cross") : sectionOf(id);
        if (!el) return;
        // 楽園へ踏み入るのは、ここで初めて（音楽もここから）
        music.start();
        el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }

    document.querySelectorAll("a[data-layer]").forEach((a) => {
        a.addEventListener("click", (e) => {
            e.preventDefault();
            goTo(a.dataset.layer);
        });
    });

    document.querySelector(".to-top").addEventListener("click", (e) => {
        e.preventDefault();
        goTo("cross");
    });


    /* =========================================================
       入口：楽園の断面図
       ========================================================= */

    const cv = document.getElementById("cross-canvas");
    const cx = cv.getContext("2d");
    const figure = cv.parentElement;
    const crossList = document.querySelector(".cross-list");
    const crossLinks = [...crossList.querySelectorAll("a[data-layer]")];

    let CW = 0;
    let CH = 0;
    let hot = null;

    // 高さ h → キャンバスの y、半幅
    const geo = () => {
        const pad = CH * 0.04;
        const s = (CH - pad * 2) / (TOP - BOTTOM);
        return {
            s,
            yOf: (h) => pad + (TOP - h) * s,
            half: CW * 0.46
        };
    };

    // 魂の光：ダイヤの中を下から上へ立ちのぼる
    const souls = Array.from({ length: 46 }, () => ({
        h: BOTTOM + Math.random() * (TOP - BOTTOM),
        u: Math.random() * 2 - 1,
        v: 1.5 + Math.random() * 3,
        r: 0.6 + Math.random() * 1.2,
        hue: Math.floor(Math.random() * 12) * 30
    }));

    function sizeCross() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const r = figure.getBoundingClientRect();
        CW = r.width;
        CH = r.height;
        cv.width = Math.round(CW * dpr);
        cv.height = Math.round(CH * dpr);
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // 層の名前を、それぞれの層の高さにそろえる
        const g = geo();
        if (window.matchMedia("(max-width: 720px)").matches) {
            crossLinks.forEach((a) => { a.parentElement.style.top = ""; });
        } else {
            crossLinks.forEach((a) => {
                const L = LAYERS.find((x) => x.id === a.dataset.layer);
                a.parentElement.style.top = `${g.yOf(centerOf(L))}px`;
            });
        }
    }

    function diamondPath(g) {
        cx.beginPath();
        cx.moveTo(CW / 2, g.yOf(TOP));
        cx.lineTo(CW / 2 + g.half, g.yOf(0));
        cx.lineTo(CW / 2, g.yOf(BOTTOM));
        cx.lineTo(CW / 2 - g.half, g.yOf(0));
        cx.closePath();
    }

    function drawCross(t) {

        const g = geo();
        const mx = CW / 2;
        const y0 = g.yOf(0);

        cx.clearRect(0, 0, CW, CH);

        // 光輪：黒い太い輪に、白い細い線（世界地図の楽園と同じ）
        cx.save();
        cx.translate(mx, g.yOf(16));
        cx.scale(1, 0.24);
        cx.beginPath();
        cx.arc(0, 0, g.half * 1.55, 0, Math.PI * 2);
        cx.lineWidth = 10;
        cx.strokeStyle = "rgba(0,0,0,0.85)";
        cx.stroke();
        cx.lineWidth = 1;
        cx.strokeStyle = "rgba(255,255,255,0.4)";
        cx.stroke();
        cx.restore();

        // 面：黒。左はわずかに明るい
        diamondPath(g);
        cx.fillStyle = "#08080a";
        cx.fill();

        cx.save();
        diamondPath(g);
        cx.clip();

        cx.beginPath();
        cx.moveTo(mx, g.yOf(TOP));
        cx.lineTo(mx - g.half, y0);
        cx.lineTo(mx, g.yOf(BOTTOM));
        cx.closePath();
        cx.fillStyle = "rgba(255,255,255,0.035)";
        cx.fill();

        // 第四層：色が生まれ始める
        const y38 = g.yOf(-38);
        const yb = g.yOf(BOTTOM);
        const hues = [345, 205, 140, 42, 275];
        hues.forEach((hue, i) => {
            const px = mx + Math.sin(t * 0.00025 + i * 1.7) * g.half * 0.4;
            const py = y38 + (yb - y38) * (0.3 + 0.15 * Math.cos(t * 0.0003 + i));
            const gr = cx.createRadialGradient(px, py, 0, px, py, g.half * 0.55);
            gr.addColorStop(0, `hsla(${hue},70%,62%,0.32)`);
            gr.addColorStop(1, `hsla(${hue},70%,62%,0)`);
            cx.fillStyle = gr;
            cx.fillRect(mx - g.half, y38, g.half * 2, yb - y38);
        });

        // 触れている層を明るく
        if (hot && hot !== "door") {
            const L = LAYERS.find((x) => x.id === hot);
            cx.fillStyle = "rgba(255,255,255,0.08)";
            cx.fillRect(0, g.yOf(L.top), CW, g.yOf(L.bottom) - g.yOf(L.top));
        }

        // 面の筋
        cx.strokeStyle = "rgba(255,255,255,0.16)";
        cx.lineWidth = 0.7;
        [0.42, -0.42].forEach((k) => {
            cx.beginPath();
            cx.moveTo(mx, g.yOf(TOP));
            cx.lineTo(mx + g.half * k, y0);
            cx.lineTo(mx, g.yOf(BOTTOM));
            cx.stroke();
        });

        // 層の境目
        [[41, true], [0, false], [-38, false]].forEach(([h, door]) => {
            const y = g.yOf(h);
            cx.beginPath();
            cx.moveTo(0, y);
            cx.lineTo(CW, y);
            cx.setLineDash(door ? [3, 4] : []);
            cx.strokeStyle = door
                ? (hot === "door" ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.6)")
                : "rgba(255,255,255,0.45)";
            cx.lineWidth = door ? 1 : 0.9;
            cx.stroke();
            cx.setLineDash([]);
        });

        // 大樹の扉：境目の真ん中に、小さなアーチ
        {
            const y = g.yOf(41);
            const w = g.half * 0.09;
            cx.beginPath();
            cx.moveTo(mx - w, y);
            cx.lineTo(mx - w, y - w * 1.3);
            cx.arc(mx, y - w * 1.3, w, Math.PI, 0);
            cx.lineTo(mx + w, y);
            cx.strokeStyle = hot === "door" ? "#fff" : "rgba(255,255,255,0.75)";
            cx.lineWidth = 1;
            cx.stroke();
        }

        // 第一層：白と黒の結晶（龍の印）。左半分が白、右半分が黒
        {
            const y = g.yOf(62);
            const s = g.half * 0.085;
            cx.beginPath();
            cx.moveTo(mx, y - s * 1.6);
            cx.lineTo(mx - s, y);
            cx.lineTo(mx, y + s * 1.6);
            cx.closePath();
            cx.fillStyle = "#f4f2ec";
            cx.fill();
            cx.beginPath();
            cx.moveTo(mx, y - s * 1.6);
            cx.lineTo(mx + s, y);
            cx.lineTo(mx, y + s * 1.6);
            cx.closePath();
            cx.fillStyle = "#050506";
            cx.fill();
            cx.beginPath();
            cx.moveTo(mx, y - s * 1.6);
            cx.lineTo(mx + s, y);
            cx.lineTo(mx, y + s * 1.6);
            cx.lineTo(mx - s, y);
            cx.closePath();
            cx.strokeStyle = "rgba(255,255,255,0.85)";
            cx.lineWidth = 1;
            cx.stroke();
        }

        // 第二層：知恵の樹（白い球）と生命の樹（黒い球）
        {
            const y = g.yOf(17);
            const r = g.half * 0.075;
            const dx = g.half * 0.3;
            cx.beginPath();
            cx.arc(mx - dx, y, r, 0, Math.PI * 2);
            cx.fillStyle = "#fbfbf8";
            cx.fill();
            cx.beginPath();
            cx.arc(mx + dx, y, r, 0, Math.PI * 2);
            cx.fillStyle = "#0d0d10";
            cx.fill();
            cx.strokeStyle = "rgba(255,255,255,0.75)";
            cx.lineWidth = 1;
            cx.stroke();
            [mx - dx, mx + dx].forEach((x) => {
                cx.beginPath();
                cx.arc(x, y, r * 1.6, 0, Math.PI * 2);
                cx.setLineDash([2, 2]);
                cx.strokeStyle = "rgba(255,255,255,0.4)";
                cx.stroke();
                cx.setLineDash([]);
            });
        }

        // 第三層：七つの天界（七重の細い輪）
        for (let i = 0; i < 7; i++) {
            const h = -34 + i * 5;
            const w = g.half * halfWidthAt(h) * 0.86;
            cx.beginPath();
            cx.ellipse(mx, g.yOf(h), w, w * 0.09, 0, 0, Math.PI * 2);
            cx.setLineDash([1.5, 2.5]);
            cx.strokeStyle = `rgba(255,255,255,${0.32 + i * 0.05})`;
            cx.lineWidth = 0.7;
            cx.stroke();
            cx.setLineDash([]);
        }

        // 魂の光
        souls.forEach((p) => {
            const w = halfWidthAt(p.h);
            const x = mx + p.u * g.half * w * 0.9;
            const y = g.yOf(p.h);
            const inFour = p.h < -38;
            const a = 0.5 * Math.min(1, w * 3);
            cx.beginPath();
            cx.arc(x, y, p.r, 0, Math.PI * 2);
            cx.fillStyle = inFour
                ? `hsla(${p.hue},75%,72%,${a})`
                : `rgba(255,255,255,${a})`;
            cx.fill();
        });

        cx.restore();

        // 輪郭：白い線
        diamondPath(g);
        cx.strokeStyle = "rgba(255,255,255,0.92)";
        cx.lineWidth = 1.2;
        cx.stroke();

    }

    function layerAtY(y) {
        const g = geo();
        const h = TOP - (y - CH * 0.04) / g.s;
        if (Math.abs(h - 41) < 3) return "door";
        const L = LAYERS.find((x) => x.id !== "door" && h <= x.top && h >= x.bottom);
        return L ? L.id : null;
    }

    function setHot(id) {
        if (hot === id) return;
        hot = id;
        crossLinks.forEach((a) => a.classList.toggle("is-hot", a.dataset.layer === id));
    }

    cv.addEventListener("pointermove", (e) => {
        const r = cv.getBoundingClientRect();
        setHot(layerAtY(e.clientY - r.top));
    });
    cv.addEventListener("pointerleave", () => setHot(null));
    cv.addEventListener("click", (e) => {
        const r = cv.getBoundingClientRect();
        const id = layerAtY(e.clientY - r.top);
        if (id) goTo(id);
    });
    crossLinks.forEach((a) => {
        a.addEventListener("pointerenter", () => setHot(a.dataset.layer));
        a.addEventListener("pointerleave", () => setHot(null));
    });


    /* =========================================================
       左端の小さな断面図
       ========================================================= */

    const gauge = document.getElementById("gauge");
    const gBands = gauge.querySelector(".g-bands");
    const gMark = gauge.querySelector(".g-mark");
    const gList = gauge.querySelector(".g-list");
    const gy = (h) => (h >= 0 ? -h * 66 / TOP : -h * 50 / BOTTOM * -1);
    const gHalf = (h) => 26 * halfWidthAt(h);

    LAYERS.filter((L) => L.id !== "door").forEach((L) => {
        const pts = [];
        const add = (h) => pts.push([gHalf(h), gy(h)]);
        const hs = [L.top, ...(L.top > 0 && L.bottom < 0 ? [0] : []), L.bottom];
        hs.forEach(add);
        const left = pts.map(([x, y]) => [-x, y]).reverse();
        const poly = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        poly.setAttribute("points", [...pts, ...left].map((p) => p.join(",")).join(" "));
        poly.setAttribute("class", "g-band");
        poly.dataset.layer = L.id;
        poly.addEventListener("click", () => goTo(L.id));
        gBands.appendChild(poly);
    });

    LAYERS.forEach((L) => {
        const li = document.createElement("li");
        li.textContent = L.label;
        li.dataset.layer = L.id;
        gList.appendChild(li);
    });

    document.querySelectorAll(".heavens li").forEach((li, i) => {
        li.style.setProperty("--i", String(6 - i));
    });


    /* =========================================================
       背景の景色（Scratch作品）：その層にいるときだけ動かす
       ========================================================= */

    const assetBase = body.dataset.assets || "../../../assets/eden/";

    function makeScene(canvasId, project, sounds) {

        const canvas = document.getElementById(canvasId);
        const scene = { player: null, loading: null, running: false, failed: false };

        scene.ensure = () => {
            if (scene.loading || scene.failed || !window.EdenPlayer) return scene.loading;
            const player = new EdenPlayer(canvas, project, assetBase);
            Object.assign(player.sounds, sounds);
            scene.loading = player.load().then(() => {
                scene.player = player;
                const fit = () => {
                    const r = canvas.getBoundingClientRect();
                    player.resize(r.width, r.height, Math.min(window.devicePixelRatio || 1, 1.5));
                };
                fit();
                window.addEventListener("resize", fit);
                window.addEventListener("pointermove", (e) => {
                    player.setMouseFromClient(e.clientX, e.clientY, canvas.getBoundingClientRect());
                }, { passive: true });
            }).catch(() => { scene.failed = true; });
            return scene.loading;
        };

        scene.want = (on) => {
            if (on) {
                scene.ensure();
                if (!scene.player || scene.running) return;
                if (scene.started) scene.player.resume();
                else { scene.player.start(); scene.started = true; }
                scene.running = true;
            } else if (scene.running) {
                scene.player.stop();
                scene.running = false;
            }
        };

        return scene;
    }

    // Scratch側の「歓喜の歌」「ポップ」は、ページの <audio> の曲に置き換える
    const songHook = () => { music.start(); return () => false; };

    const gateScene = typeof EDEN_HUB_PROJECT !== "undefined"
        ? makeScene("gate-canvas", EDEN_HUB_PROJECT, { "ポップ": songHook })
        : null;
    const dragonScene = typeof EDEN_PROJECT !== "undefined"
        ? makeScene("dragon-canvas", EDEN_PROJECT, { "歓喜の歌": songHook, "ポップ": () => null })
        : null;


    /* =========================================================
       空：立ちのぼる魂の淡い光（第四層では色づく）
       ========================================================= */

    const sky = document.getElementById("sky");
    const sx = sky.getContext("2d");
    let SW = 0;
    let SH = 0;

    const motes = Array.from({ length: 70 }, () => ({
        x: Math.random(),
        y: Math.random(),
        v: 0.004 + Math.random() * 0.012,
        r: 0.5 + Math.random() * 1.4,
        hue: Math.floor(Math.random() * 12) * 30,
        ph: Math.random() * Math.PI * 2
    }));

    function sizeSky() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        SW = window.innerWidth;
        SH = window.innerHeight;
        sky.width = Math.round(SW * dpr);
        sky.height = Math.round(SH * dpr);
        sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawSky(t, dt, w, climb) {
        sx.clearRect(0, 0, SW, SH);
        // 登っているとき（スクロールで下へ進むとき）、光は少し速く下へ流れる＝自分が昇っている
        const rise = reduceMotion ? 0 : dt * 0.001;
        motes.forEach((m) => {
            m.y -= m.v * rise;
            m.y += climb / SH;
            if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
            if (m.y > 1.02) { m.y = -0.02; m.x = Math.random(); }
            const tw = 0.55 + 0.45 * Math.sin(t * 0.0012 + m.ph);
            const a = (0.18 + 0.32 * tw) * (1 - w.x * 0.5);
            sx.beginPath();
            sx.arc(m.x * SW, m.y * SH, m.r, 0, Math.PI * 2);
            sx.fillStyle = w["4"] > 0.05
                ? `hsla(${m.hue},${Math.round(70 * w["4"])}%,${78 - 8 * w["4"]}%,${a})`
                : `rgba(255,255,255,${a})`;
            sx.fill();
        });
    }


    /* =========================================================
       スクロール：どの層にいるか
       ========================================================= */

    const SECTIONS = [
        { key: "x", el: document.getElementById("cross") },
        ...LAYERS.map((L) => ({ key: L.id, el: sectionOf(L.id), L }))
    ];

    const weights = { x: 1, "4": 0, "3": 0, "2": 0, door: 0, "1": 0 };

    function measure() {
        const vh = window.innerHeight;
        const vc = vh / 2;
        SECTIONS.forEach((s) => {
            const r = s.el.getBoundingClientRect();
            const c = r.top + r.height / 2;
            const reach = r.height / 2 + vh * 0.35;
            const d = Math.abs(c - vc);
            const k = clamp(1 - Math.max(0, d - r.height * 0.25) / (reach - r.height * 0.25), 0, 1);
            weights[s.key] = k * k * (3 - 2 * k);
        });

        root.style.setProperty("--wx", weights.x.toFixed(3));
        root.style.setProperty("--w4", weights["4"].toFixed(3));
        root.style.setProperty("--w3", weights["3"].toFixed(3));
        root.style.setProperty("--w2", weights["2"].toFixed(3));
        root.style.setProperty("--wd", weights.door.toFixed(3));
        root.style.setProperty("--w1", weights["1"].toFixed(3));

        body.classList.toggle("is-climbing", weights.x < 0.5);

        // いまいる層と、目印の高さ
        let best = null;
        let sum = 0;
        let hSum = 0;
        LAYERS.forEach((L) => {
            const w = weights[L.id];
            sum += w;
            hSum += w * centerOf(L);
            if (!best || w > weights[best.id]) best = L;
        });
        const h = sum > 0.001 ? hSum / sum : BOTTOM + 6;
        gMark.setAttribute("cy", gy(h).toFixed(2));
        gBands.querySelectorAll(".g-band").forEach((b) => {
            b.classList.toggle("is-now", best && b.dataset.layer === best.id && weights[best.id] > 0.2);
        });
        gList.querySelectorAll("li").forEach((li) => {
            li.classList.toggle("is-now", best && li.dataset.layer === best.id && weights[best.id] > 0.2);
        });

        // 景色：見えている層だけ読み込み・再生
        if (gateScene) {
            if (weights["4"] > 0 || weights.x < 0.9) gateScene.ensure();
            gateScene.want(weights["4"] > 0.02);
        }
        if (dragonScene) {
            if (weights["1"] > 0 || weights.door > 0) dragonScene.ensure();
            dragonScene.want(weights["1"] > 0.02);
        }
    }


    /* ---------- 一文ずつ浮かび上がる ---------- */

    const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((en) => {
            if (en.isIntersecting) {
                en.target.classList.add("is-visible");
                obs.unobserve(en.target);
            }
        });
    }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });

    document.querySelectorAll(
        ".layer-head, .lines p, .heavens, .dominions, .ekamata, .trees, .sephirot, .places"
    ).forEach((el) => {
        el.classList.add("reveal");
        io.observe(el);
    });

    root.classList.add("has-reveal");


    /* ---------- 動かす ---------- */

    let lastY = window.scrollY;
    let lastT = performance.now();
    let crossVisible = true;

    new IntersectionObserver((en) => { crossVisible = en[0].isIntersecting; })
        .observe(document.getElementById("cross"));

    function frame(t) {
        const dt = Math.min(64, t - lastT);
        lastT = t;

        const y = window.scrollY;
        const climb = (y - lastY) * 0.15;
        lastY = y;

        measure();

        if (crossVisible) {
            if (!reduceMotion) {
                souls.forEach((p) => {
                    p.h += p.v * dt * 0.001 * 2;
                    if (p.h > TOP) { p.h = BOTTOM; p.u = Math.random() * 2 - 1; }
                });
            }
            drawCross(t);
        }

        drawSky(t, dt, { x: weights.x, "4": weights["4"] }, climb);

        requestAnimationFrame(frame);
    }

    function resize() {
        sizeCross();
        sizeSky();
    }

    window.addEventListener("resize", resize);
    resize();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeCross);

    // # 付きで開かれたら、その層から
    const start = location.hash.replace("#", "");
    if (start) {
        const el = document.getElementById(start);
        if (el) el.scrollIntoView();
    }

    requestAnimationFrame(frame);

    // 読み込みの覆いを外す（景色の読み込みは待たない）
    requestAnimationFrame(() => body.classList.add("is-ready"));

});
