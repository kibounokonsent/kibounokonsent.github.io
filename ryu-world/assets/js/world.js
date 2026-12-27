/* =========================================================
   龍の世界 / 世界地図（立体）
   ---------------------------------------------------------
   描画は <canvas> 1枚に、自前の3D投影で行う。
   （以前は CSS の3D変換で数百の要素を組んでいたが、
     スマホや性能の低いPCでは重く、カクつきの原因になっていた）
   見た目・配置・世界の設定は従来のものをそのまま引き継いでいる。
   ========================================================= */

/*
 * ------------------------------------------------------
 * 世界データ
 * ------------------------------------------------------
 *
 * ここに書くのは「地図で見せる分」だけ。
 * 詳しい設定・年表・作品情報は各世界のページ側に置く。
 * ------------------------------------------------------
 */

const WORLD_DATA = {

    eden: {
        title: "ETERNAL EDEN",
        yomi: "エターナルエデン",
        name: "悠久の楽園",
        description: "龍が眠る、すべての中心にして、すべての外側。時は流れず、天使たちがただ見守る。魂あるものは皆、最後にはここへ還る。",
        url: "eden/"
    },

    fronz: {
        title: "FRONZ WORLD",
        name: "フロンズワールド",
        description: "四つの流れが生み出した無数の世界のうち、大いなる世界として語られる一つ。龍の世界における、主な物語の舞台。",
        url: "fronz/"
    },

    misseo: {
        title: "MISSEO WORLD",
        name: "ミスセオワールド",
        description: "フロンズとは異なる、同じ構造を持つもう一つの世界。多くの他の世界と交わりながら、フロンズとは異なる物語が存在する。",
        url: "misseo/"
    },

    other: {
        title: "OTHER WORLDS",
        name: "その他の世界",
        description: "流れはやがて無数の世界を生み出した。そのひとつひとつに、それぞれの宇宙が広がっている。フロンズ・ミスセオとは異なる、独立した物語の数々。",
        url: "other/"
    },

    soul: {
        title: "SOUL REALM",
        name: "魂界",
        description: "死せる者の魂が行き着く、無数の魂の世界。迷える魂も、傷ついた魂も、やがてここから楽園へ還っていく。",
        url: "soul/"
    },

    alias: {
        title: "ALIAS WORLD",
        name: "エイリアスワールド",
        description: "四つの流れから零れ落ちた深淵。忘れられた願い、失われた記憶、叶わなかった創造が沈み、積み重なって、すべての世界の礎となった。そこには秩序は無い。されど世界を支え、守るものはそこに在る。縁には十二使徒が立ち、中心には、奈落へ通じる穴が閉ざされている。",
        url: "alias/"
    },

    // ※説明文は仮。設定が固まったら差し替える
    abyss: {
        title: "EPHEMERAL ABYSS",
        yomi: "エフェメラルアビス",
        name: "刹那の奈落",
        description: "悠久の楽園と対をなす、すべての底。堕ちた魂や天使が行き着く、呪われし場所。腐った根が、穢らわしき無数の世界を抱え込み、そこに住まう人外たちは、美しき上の世界を憎しみの目で見上げている。奈落は誰も拒まない。されど、救いもしない。",
        url: "abyss/",
        lead: "エイリアスのさらに底。すべての下に口を開ける、深い奈落。",
        lore: [
            {
                heading: "刹那の奈落",
                text: [
                    "龍の世界の底の底。\nエイリアスのさらに下に、刹那の奈落は在る。",
                    "かつてそこへ、二人の天使が落ちた。\nヘレル・ベン・シャハルエル。\nアマイエル。",
                    "彼らは悠久の楽園に在り。\nされど満たされず。\nされど足りず。",
                    "一人は高きを望み。\n一人はすべてを望んだ。",
                    "やがて二人は堕ち。\n神へ背き。\nそして敗れた。",
                    "ゆえに奈落へ落ちた。\nゆえに名を失った。",
                    "ヘレル・ベン・シャハルエルはルシファーとなり。\nアマイエルはマモンとなった。",
                    "それより後。\n刹那の奈落には悪魔たちが集う。",
                    "堕ちた者。\n背いた者。\n欲した者。",
                    "されど奈落は彼らを拒まず。\nされど奈落は彼らを救わず。",
                    "ただ底に在り。\nただ堕ちた者を受け入れ続ける。"
                ]
            }
        ]
    },

};


/*
 * ------------------------------------------------------
 * 地図の寸法（px。z は上が正）
 * ------------------------------------------------------
 */

const LAYOUT = {
    edenZ: 320,
    fronzZ: 150,
    misseoZ: 0,
    aliasZ: -150,       // エイリアス（大地）の表面
    aliasRadius: 470,
    aliasThickness: 26,
    abyssZ: -330
};

/*
 * 刹那の奈落は、エイリアスの大地の裏側を境に、
 * 龍の世界を真下へ鏡写しにした位置に在る。
 */
const MIRROR_Z = LAYOUT.aliasZ - LAYOUT.aliasThickness - 22;
// 真下へ鏡に映すが、深さは七割に縮める（そのままだと深すぎて見えにくい）
const MIRROR_DEPTH = 0.7;
const mz = (z) => MIRROR_Z - (z - MIRROR_Z) * MIRROR_DEPTH;

/* 四つの川（色は創世ページと同じ）。角度は画面上の方向。side は名前を川のどちら側に添えるか */
const RIVERS = [
    // ラプラタ（生命）は生命の樹の側、ナイル（知識）は知恵の樹の側（楽園の第二層と同じ並び）
    { key: "life", name: "ラプラタ", color: "#c9a24a", angle: -45, side: 1 },
    { key: "creation", name: "ドナウ", color: "#9a6fc9", angle: -135, side: -1 },
    { key: "knowledge", name: "ナイル", color: "#5f8fc9", angle: 135, side: 1 },
    { key: "soul", name: "ガンジス", color: "#4fae9d", angle: 45, side: -1 }
];

/* その他の世界（角度°・中心からの距離・高さ） */
const OTHER_WORLDS = [
    { a: 212, r: 262, z: 196 },   // フロンズの名前の線にかからない高さへ
    { a: 335, r: 265, z: 132 },
    { a: 20, r: 230, z: 112 },   // ミスセオの名前にかからない高さへ
    { a: 110, r: 285, z: 95 },
    { a: 160, r: 215, z: 30 },
    { a: 250, r: 300, z: 20 },
    { a: 300, r: 225, z: -12 },
    { a: 60, r: 310, z: -5 }
];

/* 螺旋には、川の色の彩度を落として使う */
const HELIX_COLORS = ["#b3a27c", "#7f97b5", "#9787ad", "#7aa39a"];


document.addEventListener("DOMContentLoaded", () => {

    const page = document.getElementById("world-page");
    const stage = document.getElementById("world-stage");
    const canvas = document.getElementById("world-canvas");
    const ctx = canvas.getContext("2d");
    const hint = document.getElementById("world-hint");
    const tip = document.getElementById("world-tip");
    const resetButton = document.getElementById("view-reset");

    const Tuning = window.RyuTuning || null;

    // 「揺らぎ」を止めているときは、動きを静止させる（調律：ryu-tuning.js）
    let reduceMotion = Tuning
        ? Tuning.get("motion") === "off"
        : window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 「眺め」：立体（3d）か、真上からの平面（flat）か
    let flatMode = Tuning ? Tuning.get("view") === "flat" : false;

    const sound = {
        select: (k) => Tuning?.select(k),
        cue: (n) => Tuning?.cue(n),
        mood: (m) => Tuning?.mood(m)
    };

    const coarse = window.matchMedia("(pointer: coarse)").matches;

    const L = LAYOUT;
    const R = L.aliasRadius;
    const TAU = Math.PI * 2;
    const rad = (d) => (d * Math.PI) / 180;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));


    /*
     * ======================================================
     * 小さな道具
     * ======================================================
     */

    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const len = (a) => Math.hypot(a[0], a[1], a[2]);
    const norm = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ];

    const hexRgb = (hex) => [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16)
    ];

    /* 色。br は明るさ（CSS の filter: brightness と同じ考え方） */
    function rgba(r, g, b, a, br = 1) {
        return (
            `rgba(${Math.min(255, (r * br) | 0)},${Math.min(255, (g * br) | 0)},` +
            `${Math.min(255, (b * br) | 0)},${a < 0 ? 0 : a > 1 ? 1 : a.toFixed(3)})`
        );
    }

    function hslToRgb(h, s, l) {
        const f = (n) => {
            const k = (n + h * 12) % 12;
            const a = s * Math.min(l, 1 - l);
            return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
        };
        return [f(0), f(8), f(4)];
    }

    const rhombus = (a, b) => [[a, 0], [0, b], [-a, 0], [0, -b]];

    /* 決まった並びの乱数（星の配置が毎回同じになるように） */
    function seeded(seed) {
        let s = seed >>> 0;
        return () => {
            s = (s + 0x6d2b79f5) >>> 0;
            let t = s;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    /* 水平な円（3D点の列） */
    function ring(cx, cy, z, r, n, offset = 0) {
        const pts = [];
        for (let i = 0; i < n; i++) {
            const t = offset + (TAU * i) / n;
            pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r, z]);
        }
        return pts;
    }

    /* 放射状グラデーションの小さな絵（光・魂の灯に使い回す） */
    function radialSprite(stops, size = 128) {
        const c = document.createElement("canvas");
        c.width = c.height = size;
        const g = c.getContext("2d");
        const h = size / 2;
        // CSS の radial-gradient(circle, …) は「一番遠い角」までが 100%
        const grad = g.createRadialGradient(h, h, 0, h, h, h * Math.SQRT2);
        stops.forEach(([o, col]) => grad.addColorStop(o, col));
        g.fillStyle = grad;
        g.fillRect(0, 0, size, size);
        return c;
    }

    const EDEN_GLOW = radialSprite([
        [0, "rgba(255,255,255,0.58)"],
        [0.14, "rgba(255,255,255,0.2)"],
        [0.34, "rgba(255,255,255,0.06)"],
        [0.62, "rgba(255,255,255,0)"]
    ], 256);

    // 奈落の光は、光というより滲んだ血の色
    const ABYSS_GLOW = radialSprite([
        [0, "rgba(120,10,12,0.55)"],
        [0.3, "rgba(70,4,6,0.22)"],
        [0.68, "rgba(40,0,2,0)"]
    ]);

    // 奈落のまわりの星を飲み込む、深い闇
    const ABYSS_VOID = radialSprite([
        [0, "rgba(0,0,0,0.92)"],
        [0.35, "rgba(2,0,0,0.6)"],
        [0.7, "rgba(0,0,0,0)"]
    ], 256);

    /*
     * 刹那の奈落に開く目（abyss-eye.js の赤い目の絵）。
     * 読み込みが済むまでは描かない。
     */
    const EYE = { img: null, ratio: 30.37 / 40 };
    if (window.ABYSS_EYE_SVG) {
        const im = new Image();
        im.onload = () => {
            // 毎回SVGを描き直すと重いので、一度だけ絵にしておく
            const c = document.createElement("canvas");
            c.width = 400;
            c.height = Math.round(400 * EYE.ratio);
            c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
            EYE.img = c;
        };
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(window.ABYSS_EYE_SVG);
    }

    // 魂の靄：縁のほどけた丸い光（魂界のページの、もやもやした丸と同じ姿）。形の違うものを三つ
    const WISPS = [11, 29, 53].map((seed) => {
        const rnd = seeded(seed);
        const c = document.createElement("canvas");
        c.width = c.height = 160;
        const g = c.getContext("2d");
        const puff = (x, y, r, col, a) => {
            const m = g.createRadialGradient(x, y, 0, x, y, r);
            m.addColorStop(0, `rgba(${col},${a})`);
            m.addColorStop(0.5, `rgba(${col},${a * 0.42})`);
            m.addColorStop(1, `rgba(${col},0)`);
            g.fillStyle = m;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        };
        puff(80, 80, 72, "96,196,206", 0.5);
        for (let k = 0; k < 22; k++) {
            const a = rnd() * TAU;
            const d = 14 + 26 * rnd();
            puff(80 + Math.cos(a) * d, 80 + Math.sin(a) * d, 20 + 20 * rnd(),
                rnd() < 0.7 ? "120,220,214" : "204,244,242", 0.15);
        }
        puff(80, 80, 36, "230,255,252", 0.8);
        return c;
    });

    /* 星の小さな光（外の世界の瞬きに使う） */
    const STAR_GLOW = radialSprite([
        [0, "rgba(255,255,255,1)"],
        [0.12, "rgba(255,255,255,0.5)"],
        [0.32, "rgba(255,255,255,0.08)"],
        [0.6, "rgba(255,255,255,0)"]
    ], 64);


    /*
     * ------------------------------------------------------
     * 結晶の中の宇宙
     * ------------------------------------------------------
     * 世界のひとつひとつには、それぞれ独自の宇宙がある。
     * 結晶（ダイヤ）の内側に、その世界だけの星雲と星々を描いておく。
     * palette は星雲の色（その世界の色味）。
     */
    function makeUniverse(seed, palette, size = 320) {

        const rnd = seeded(seed);
        const c = document.createElement("canvas");
        c.width = c.height = size;
        const g = c.getContext("2d");
        const h = size / 2;

        // 深い宇宙の地
        const base = g.createRadialGradient(h, h, 0, h, h, h * 1.45);
        base.addColorStop(0, "#0b0d18");
        base.addColorStop(0.55, "#05060d");
        base.addColorStop(1, "#020205");
        g.fillStyle = base;
        g.fillRect(0, 0, size, size);

        g.globalCompositeOperation = "lighter";

        // 星雲：色の雲をいくつも重ね、帯のように流す
        const bandAngle = rnd() * Math.PI;
        for (let i = 0; i < 16; i++) {
            const col = palette[i % palette.length];
            const along = (rnd() - 0.5) * size * 0.9;
            const across = (rnd() - 0.5) * size * 0.32;
            const x = h + Math.cos(bandAngle) * along - Math.sin(bandAngle) * across;
            const y = h + Math.sin(bandAngle) * along + Math.cos(bandAngle) * across;
            const r = size * (0.12 + rnd() * 0.22);
            const a = 0.1 + rnd() * 0.16;
            const grad = g.createRadialGradient(x, y, 0, x, y, r);
            grad.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
            grad.addColorStop(0.5, `rgba(${col[0]},${col[1]},${col[2]},${a * 0.35})`);
            grad.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
            g.fillStyle = grad;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        }

        // 小さな渦巻く銀河
        {
            const gx = h + (rnd() - 0.5) * size * 0.5;
            const gy = h + (rnd() - 0.5) * size * 0.5;
            const tilt = rnd() * Math.PI;
            const squash = 0.4 + rnd() * 0.3;
            const col = palette[(rnd() * palette.length) | 0];
            const core = g.createRadialGradient(gx, gy, 0, gx, gy, size * 0.05);
            core.addColorStop(0, "rgba(255,250,240,0.7)");
            core.addColorStop(1, "rgba(255,250,240,0)");
            g.fillStyle = core;
            g.fillRect(gx - size * 0.05, gy - size * 0.05, size * 0.1, size * 0.1);
            for (let arm = 0; arm < 2; arm++) {
                for (let k = 0; k < 90; k++) {
                    const t = k / 90;
                    const ang = arm * Math.PI + t * 3.4 * Math.PI / 2 + (rnd() - 0.5) * 0.35;
                    const rr = size * (0.008 + t * 0.075);
                    const lx = Math.cos(ang) * rr;
                    const ly = Math.sin(ang) * rr * squash;
                    const x = gx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
                    const y = gy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
                    g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${0.35 * (1 - t)})`;
                    g.fillRect(x, y, 1.2, 1.2);
                }
            }
        }

        // 星々
        for (let i = 0; i < 420; i++) {
            const x = rnd() * size;
            const y = rnd() * size;
            const a = 0.15 + rnd() * rnd() * 0.85;
            const s = rnd() < 0.08 ? 1.6 : 0.9;
            g.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
            g.fillRect(x, y, s, s);
        }

        // ひときわ明るい星（十字の光）
        for (let i = 0; i < 9; i++) {
            const x = size * 0.08 + rnd() * size * 0.84;
            const y = size * 0.08 + rnd() * size * 0.84;
            const r = 6 + rnd() * 9;
            g.drawImage(STAR_GLOW, x - r, y - r, r * 2, r * 2);
            g.fillStyle = "rgba(255,255,255,0.35)";
            g.fillRect(x - r * 0.9, y - 0.4, r * 1.8, 0.8);
            g.fillRect(x - 0.4, y - r * 0.9, 0.8, r * 1.8);
        }

        return c;

    }

    /*
     * 大いなる世界（フロンズ・ミスセオ）の宇宙は、二つの層で奥行きを出す。
     *  ・遠い層 … 数えきれない微細な星、遠くの銀河の群れ、星雲の大きな帯
     *  ・近い層 … 少しの明るい星と、手前の銀河（遠い層とずれて動く）
     * 結晶の中の小さな空間に、果てしなく大きな宇宙が収まって見えるように。
     */
    function drawGalaxy(g, x, y, r, tilt, squash, col, arms, rnd, bright = 1) {
        const core = g.createRadialGradient(x, y, 0, x, y, r * 0.45);
        core.addColorStop(0, `rgba(255,248,235,${0.75 * bright})`);
        core.addColorStop(0.4, `rgba(${col[0]},${col[1]},${col[2]},${0.25 * bright})`);
        core.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
        g.save();
        g.translate(x, y);
        g.rotate(tilt);
        g.scale(1, squash);
        g.fillStyle = core;
        g.beginPath();
        g.arc(0, 0, r * 0.45, 0, TAU);
        g.translate(-x, -y);
        g.fill();
        g.restore();
        const n = Math.max(30, r * 9);
        for (let arm = 0; arm < arms; arm++) {
            for (let k = 0; k < n; k++) {
                const t = k / n;
                const ang = (arm * TAU) / arms + t * 3.6 + (rnd() - 0.5) * 0.4;
                const rr = r * (0.08 + t * 0.95);
                const lx = Math.cos(ang) * rr;
                const ly = Math.sin(ang) * rr * squash;
                const px = x + lx * Math.cos(tilt) - ly * Math.sin(tilt);
                const py = y + lx * Math.sin(tilt) + ly * Math.cos(tilt);
                g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(0.5 * (1 - t) * bright).toFixed(3)})`;
                g.fillRect(px, py, r > 20 ? 1.3 : 0.8, r > 20 ? 1.3 : 0.8);
            }
        }
    }

    function makeDeepUniverse(seed, palette) {

        const rnd = seeded(seed);
        const size = 448;
        const h = size / 2;

        // ---- 遠い層 ----
        const far = document.createElement("canvas");
        far.width = far.height = size;
        const g = far.getContext("2d");
        const base = g.createRadialGradient(h, h, 0, h, h, h * 1.45);
        base.addColorStop(0, "#090b16");
        base.addColorStop(0.6, "#04050b");
        base.addColorStop(1, "#010103");
        g.fillStyle = base;
        g.fillRect(0, 0, size, size);
        g.globalCompositeOperation = "lighter";

        // 星雲の大きな帯（細い筋が何本も重なる）
        const band = rnd() * Math.PI;
        for (let i = 0; i < 46; i++) {
            const col = palette[i % palette.length];
            const along = (rnd() - 0.5) * size * 1.1;
            const across = (rnd() - 0.5) * size * 0.22 * (1 + Math.sin(along / 60));
            const x = h + Math.cos(band) * along - Math.sin(band) * across;
            const y = h + Math.sin(band) * along + Math.cos(band) * across;
            const r = size * (0.04 + rnd() * rnd() * 0.2);
            const a = 0.05 + rnd() * 0.11;
            const gr = g.createRadialGradient(x, y, 0, x, y, r);
            gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
            gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
            g.fillStyle = gr;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        }

        // 帯に沿って密になる、数えきれない微細な星（多さがそのまま遠さになる）
        for (let i = 0; i < 2600; i++) {
            let x;
            let y;
            if (rnd() < 0.55) {
                const along = (rnd() - 0.5) * size * 1.2;
                const across = (rnd() + rnd() + rnd() - 1.5) * size * 0.12;
                x = h + Math.cos(band) * along - Math.sin(band) * across;
                y = h + Math.sin(band) * along + Math.cos(band) * across;
            } else {
                x = rnd() * size;
                y = rnd() * size;
            }
            g.fillStyle = `rgba(255,255,255,${(0.12 + rnd() * rnd() * 0.6).toFixed(2)})`;
            g.fillRect(x, y, 0.7, 0.7);
        }

        // 遠くの銀河の群れ（大小さまざまに。小さいほど、遠い）
        for (let i = 0; i < 26; i++) {
            const col = palette[(rnd() * palette.length) | 0];
            const r = 2 + rnd() * rnd() * 14;
            drawGalaxy(g, rnd() * size, rnd() * size, r, rnd() * Math.PI, 0.25 + rnd() * 0.6, col, 2, rnd, 0.5 + rnd() * 0.5);
        }

        // ---- 近い層（透明の上に） ----
        const near = document.createElement("canvas");
        near.width = near.height = size;
        const n = near.getContext("2d");
        n.globalCompositeOperation = "lighter";

        // 手前の大きな渦巻き銀河
        drawGalaxy(n, h + (rnd() - 0.5) * size * 0.4, h + (rnd() - 0.5) * size * 0.4, size * 0.13,
            rnd() * Math.PI, 0.45, palette[0], 2, rnd, 1);

        // 明るい星（ごく少しだけ）
        for (let i = 0; i < 70; i++) {
            const x = rnd() * size;
            const y = rnd() * size;
            const big = rnd() < 0.12;
            if (big) {
                const r = 5 + rnd() * 6;
                n.drawImage(STAR_GLOW, x - r, y - r, r * 2, r * 2);
            }
            n.fillStyle = `rgba(255,255,255,${(0.4 + rnd() * 0.5).toFixed(2)})`;
            n.fillRect(x, y, big ? 1.6 : 1.1, big ? 1.6 : 1.1);
        }

        return { far, near };

    }

    // 世界ごとの宇宙（色味は地図上の結晶の色・創世の四色から）
    const UNIVERSE = {
        fronz: makeDeepUniverse(11, [[80, 200, 165], [70, 130, 205], [170, 230, 205], [40, 150, 140]]),
        misseo: makeDeepUniverse(23, [[150, 104, 214], [196, 128, 214], [110, 112, 214], [172, 96, 190]]),
        // 楽園：色の無い宇宙。白と灰の星雲、黒い暗黒星雲
        eden: makeDeepUniverse(77, [[210, 210, 214], [150, 150, 156], [240, 240, 238], [90, 90, 96]]),
        // その他の世界：十二の色相から、いくつかの宇宙を用意して使い回す
        other: [0, 3, 6, 9].map((hue, i) =>
            makeUniverse(37 + i * 13, [
                hslToRgb(hue / 12, 0.55, 0.6),
                hslToRgb(((hue + 2) % 12) / 12, 0.5, 0.55),
                hslToRgb(((hue + 11) % 12) / 12, 0.45, 0.65)
            ], 160)
        )
    };


    /*
     * ======================================================
     * 世界の組み立て（3Dの形はここで一度だけ計算する）
     * ======================================================
     */

    // 光は「斜め上・手前」から
    const LIGHT = norm([-0.35, 0.45, 0.82]);

    /* 上下に尖った結晶（双角錐）。面ごとの陰影は最初に決めておく */
    const crystals = [];

    function makeCrystal(world, pos, base, up, down, look) {

        const T = [0, 0, up];
        const D = [0, 0, -down];
        const center = [0, 0, (up - down) / 4];
        const faces = [];

        const face = (P0, P1, P2, color, ambient) => {
            let n = norm(cross(sub(P1, P0), sub(P2, P0)));
            const c = mul(add(add(P0, P1), P2), 1 / 3);
            // 頂点の並びは「外から見て左回り」にそろえる（表裏の判定に使う）
            let pts = [P0, P1, P2];
            if (dot(n, sub(c, center)) < 0) {
                n = mul(n, -1);
                pts = [P0, P2, P1];
            }
            const lit = ambient + (1 - ambient) * Math.max(0, dot(n, LIGHT));
            faces.push({
                pts,
                rgb: color.map((v) => v * lit)
            });
        };

        base.forEach((p, i) => {
            const q = base[(i + 1) % base.length];
            const A = [p[0], p[1], 0];
            const B = [q[0], q[1], 0];
            const colorOf = (isTop) =>
                typeof look.color === "function" ? look.color(i, isTop) : look.color;
            face(A, B, T, colorOf(true), look.ambient);
            face(B, A, D, colorOf(false), look.ambient * 0.8);
        });

        /*
         * 内側に宇宙を持つ結晶は、中に浮かぶ星も3Dの点として持つ
         * （傾けると、星がガラスの奥で前後に動いて見える）
         */
        const inner = [];
        if (look.universe) {
            const rnd = seeded(world.length * 97 + base[0][0]);
            const a = base[0][0];
            const b = base[1][1];
            while (inner.length < (look.stars || 40)) {
                const z = -down + rnd() * (up + down);
                const s = z > 0 ? 1 - z / up : 1 + z / down;
                const u = (rnd() * 2 - 1) * a;
                const v = (rnd() * 2 - 1) * b;
                if (Math.abs(u) / a + Math.abs(v) / b > s * 0.86) continue;
                inner.push({
                    p: [u, v, z],
                    size: 0.7 + rnd() * rnd() * 2.2,
                    a: 0.35 + rnd() * 0.6,
                    tw: 2 + rnd() * 4,
                    ph: rnd() * TAU,
                    rgb: rnd() < 0.3 ? look.starTint || [255, 255, 255] : [255, 255, 255]
                });
            }
        }

        crystals.push({
            world,
            pos,
            faces,
            inner,
            universe: look.universe || null,
            galaxy: look.galaxy || null,
            tintBack: look.tintBack ?? 0.1,
            tintFront: look.tintFront ?? 0.09,
            centerZ: (up - down) / 4,
            alpha: look.alpha,
            edge: look.edge,
            edgeRgb: look.edgeRgb || [255, 255, 255],
            glass: Boolean(look.glass),
            // 大地より下（刹那の奈落の側）に在るもの
            below: Boolean(look.below),
            hull: [...base.map((p) => [p[0], p[1], 0]), T, D]
        });

    }

    {
        // フロンズ（緑）と見分けられるよう、ミスセオのページの湖と同じ紫にまとめる。面ごとに少しずつ違う
        const tints = [
            [150, 124, 214], [178, 138, 220], [204, 150, 206], [128, 132, 216]
        ];
        makeCrystal(
            "misseo", [0, 0, L.misseoZ], rhombus(150, 88), 62, 80,
            {
                color: (i, isTop) => (isTop ? tints[i] : tints[(i + 2) % 4]),
                alpha: 0.5, edge: 0.6, ambient: 0.4,
                universe: UNIVERSE.misseo, stars: 54,
                galaxy: { r: 112, lean: 0.22, turn: 0.5, core: 0.12, glow: radialSprite([[0, "rgba(255,214,240,0.6)"], [0.2, "rgba(190,110,220,0.24)"], [0.6, "rgba(90,40,160,0)"]]) }, starTint: [236, 206, 255],
                tintBack: 0.3, tintFront: 0.17, edgeRgb: [226, 212, 255]
            }
        );
    }

    makeCrystal(
        "fronz", [0, 0, L.fronzZ], rhombus(140, 82), 60, 74,
        {
            color: [150, 212, 186], alpha: 0.46, edge: 0.7, ambient: 0.45,
            universe: UNIVERSE.fronz, stars: 54,
            galaxy: { r: 98, lean: 0.1, turn: 0, core: 1, glow: radialSprite([[0, "rgba(255,240,206,0.6)"], [0.2, "rgba(90,210,180,0.22)"], [0.6, "rgba(20,110,120,0)"]]) }, starTint: [190, 255, 230],
            tintBack: 0.17, tintFront: 0.12, edgeRgb: [214, 255, 238]
        }
    );

    // 悠久の楽園：光と闇が混じり合う（白い面と黒い面を市松に組む）
    makeCrystal(
        "eden", [0, 0, L.edenZ], rhombus(32, 32), 82, 56,
        {
            // 黒いダイヤに白い線。中の白い樹が浮かぶ
            // 面は黒、線は白
            color: [10, 10, 12],
            alpha: 0.86, edge: 1, ambient: 0.8,
            // 光と闇（白と黒の市松）を残しつつ、奥に色の無い宇宙が広がる
            universe: UNIVERSE.eden, stars: 18, starTint: [255, 255, 255],
            tintBack: 0.55, tintFront: 0.3,
            glass: true   // 中の樹を見せるガラスの結晶（奥の面は必ず樹の後ろに描く）
        }
    );


    /*
     * ------------------------------------------------------
     * 刹那の奈落（エフェメラルアビス）：穢らわしき場所、フェドゥス
     * ------------------------------------------------------
     * 上の世界（プルケェス）は、楽園に包まれ、エイリアスに守られている。
     * 奈落はその逆で、大地の裏から垂れた腐った根が、無数の汚れた世界を抱え込む。
     *  ・根     … 大地の裏から籠のようにふくらんで垂れ、底の核へ寄り集まる
     *  ・世界   … 根に生った、腐りかけの実。破れ目から濁った宇宙と、人外たちの灯がのぞく
     *  ・目     … 美しい上の世界に触れると、いっせいに見開いて見上げる
     */

    /*
     * 奈落の目：楽園の位置の写しには、結晶ではなく巨大な目が開いている。
     * 吊り下がった世界のあいだにも、大小の目がいくつも開き、ときどき瞬く。
     */
    const ABYSS_PLATE_Z = mz(L.aliasZ);
    const mixN = (a, b, t) => a + (b - a) * t;
    const rotRoots = [];     // { pts:[[x,y,z],…], w:[…], skin }
    const rootLayers = { mark: null, list: [0, 1].map(() => ({ cv: document.createElement("canvas"), box: null, mid: 0 })) };
    const rotWorlds = [];    // { pos, size, img, ph, flip }
    const rotWebs = [];      // 根と根のあいだに張る、白い菌糸
    {
        const rnd = seeded(909);
        const depth = ABYSS_PLATE_Z - mz(L.edenZ);
        // 節くれだって垂れる一本。at は根もと、to は先。はじめはまっすぐ下へ、途中から先の方へ寄る
        const grow = (at, to, w0, n, bend, tip = 0.1) => {
            const p = [rnd() * TAU, rnd() * TAU, rnd() * TAU, rnd() * TAU], pts = [], w = [];
            for (let k = 0; k <= n; k++) {
                const u = k / n, e = u ** bend, g = Math.sin(u * Math.PI) ** 0.5 * w0;
                pts.push([
                    mixN(at[0], to[0], e) + g * (1.1 * Math.sin(u * 7 + p[0]) + 0.5 * Math.sin(u * 19 + p[1])),
                    mixN(at[1], to[1], e) + g * (1.1 * Math.sin(u * 8 + p[2]) + 0.5 * Math.sin(u * 17 + p[3])),
                    mixN(at[2], to[2], u ** 0.92) + g * 0.35 * Math.sin(u * 21 + p[1])
                ]);
                w.push(w0 * mixN(1, tip, u ** 0.8) * (1 + 0.2 * Math.sin(k * 1.7 + p[0]) * Math.sin(k * 0.6 + p[2])) * (1 + 0.55 * Math.exp(-k / 1.2)));
            }
            const root = { pts, w, skin: (rnd() * 3) | 0, off: rnd() * 0.4 };
            rotRoots.push(root);
            return root;
        };
        const bear = (p, lo, hi) => rotWorlds.push({ pos: p, size: lo + rnd() * rnd() * (hi - lo), img: (rnd() * 8) | 0, ph: rnd() * TAU, flip: rnd() < 0.5 });
        for (let i = 0; i < 30; i++) {
            const ring = i < 14 ? 0 : i < 24 ? 1 : 2;
            const a = i * 2.39996 + (rnd() - 0.5) * 0.4, r0 = [360 + rnd() * 90, 200 + rnd() * 120, 60 + rnd() * 90][ring];
            const hold = ring === 0 ? i % 3 !== 2 : i % 2 === 0;          // 核を抱え込む根と、途中で腐り落ちた根
            const r1 = hold ? 22 + rnd() * 30 : r0 * (0.72 + rnd() * 0.3), a1 = a + (rnd() - 0.5) * (hold ? 1.6 : 0.5);
            const z0 = ABYSS_PLATE_Z + 6, z1 = z0 - depth * (hold ? 0.86 + rnd() * 0.3 : 0.32 + rnd() * 0.62);
            const w0 = [30, 23, 18][ring] * (0.75 + rnd() * 0.6);
            const main = grow([Math.cos(a) * r0, Math.sin(a) * r0, z0], [Math.cos(a1) * r1, Math.sin(a1) * r1, z1], w0, 15, hold ? 2.3 : 1.5);
            if (!hold) bear(main.pts[15], 66, 128);
            // 側根：途中で分かれ、だらりと垂れて、先に世界を生らす
            for (let b = 0; b < (ring === 2 ? 1 : 3); b++) {
                const k = 3 + ((rnd() * 10) | 0), p = main.pts[k], t = rnd() * TAU, d = 24 + rnd() * 62;
                const side = grow(p, [p[0] + Math.cos(t) * d, p[1] + Math.sin(t) * d, p[2] - 40 - rnd() * 130], main.w[k] * (0.4 + rnd() * 0.25), 7, 0.7, 0.16);
                if (rnd() < 0.72) bear(side.pts[7], 40, 104);
            }
        }
        const mains = rotRoots.filter((x) => x.pts.length > 10);
        for (let i = 0; i < 70; i++) {
            const A = mains[(rnd() * mains.length) | 0].pts, k = 1 + ((rnd() * 13) | 0), a = A[k];
            let best = null, bd = 1e9;
            mains.forEach((m) => { if (m.pts === A) return; const b = m.pts[Math.min(15, k + ((rnd() * 4) | 0))], dd = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (dd < bd) { bd = dd; best = b; } });
            const sag = 5 + rnd() * 20;
            rotWebs.push(Array.from({ length: 6 }, (_, j) => { const t = j / 5; return [mixN(a[0], best[0], t), mixN(a[1], best[1], t), mixN(a[2], best[2], t) - sag * 4 * t * (1 - t)]; }));
        }
    }

    const tentacles = [];
    {
        const rnd = seeded(4242);
        for (let i = 0; i < 9; i++) {
            const a = rnd() * TAU;
            const r = 90 + rnd() * 330;
            tentacles.push({
                root: [Math.cos(a) * r, Math.sin(a) * r, ABYSS_PLATE_Z],
                len: 150 + rnd() * 260,
                w: 5 + rnd() * 6,
                // うねりの向き・速さ・位相
                ang: rnd() * TAU,
                speed: 0.25 + rnd() * 0.35,
                phase: rnd() * TAU,
                amp: 26 + rnd() * 40,
                curl: rnd() < 0.5 ? 1 : -1
            });
        }
    }

    /*
     * 龍の世界は、それ自体が一本の巨大な大樹のような姿をしている。
     *   樹冠 … 悠久の楽園と、そこから広がる世界
     *   幹   … 楽園から大地を貫き、奈落の核まで通る光（と闇）の柱
     *   根   … 奈落の側へ垂れる、腐った根と触手
     * なので楽園に別の木は描かない（楽園からはみ出してしまうため）。
     */

    // 楽園から、ゆっくり舞い降りる光の粒（羽根の欠片）
    const edenMotes = Array.from({ length: 42 }, (_, i) => {
        const rnd = seeded(500 + i);
        return {
            a: rnd() * TAU,
            r: 20 + rnd() * 260,
            fall: 0.012 + rnd() * 0.02,
            ph: rnd(),
            size: 0.8 + rnd() * 1.8,
            sway: 6 + rnd() * 20
        };
    });

    /*
     * ------------------------------------------------------
     * 刹那の奈落の、淀み・滴り・ひび
     * ------------------------------------------------------
     */
    const ABYSS_FOG = radialSprite([
        [0, "rgba(66,13,10,0.44)"],
        [0.35, "rgba(42,8,7,0.24)"],
        [0.7, "rgba(26,4,4,0)"]
    ], 128);

    const abyssFog = Array.from({ length: 9 }, (_, i) => {
        const rnd = seeded(800 + i);
        return {
            a: rnd() * TAU, r: 60 + rnd() * 320,
            z: ABYSS_PLATE_Z - 60 - rnd() * 380,
            size: 260 + rnd() * 260, speed: (rnd() - 0.5) * 0.04, ph: rnd() * TAU
        };
    });

    // 大地の裏から、血のように滴り落ちるしずく
    const abyssDrips = Array.from({ length: 44 }, (_, i) => {
        const rnd = seeded(1200 + i);
        const a = rnd() * TAU;
        const r = 60 + rnd() * 400;
        return {
            x: Math.cos(a) * r, y: Math.sin(a) * r,
            ph: rnd(), speed: 0.05 + rnd() * 0.08, len: 6 + rnd() * 14
        };
    });

    // 大地の裏を走る、赤黒いひび（中心から外へ、ねじれながら枝分かれする）
    const abyssCracks = [];
    {
        const rnd = seeded(3131);
        const crack = (x, y, ang, len, depth) => {
            const pts = [[x, y]];
            let a = ang;
            for (let k = 0; k < 6; k++) {
                a += (rnd() - 0.5) * 0.9;
                x += Math.cos(a) * len / 6;
                y += Math.sin(a) * len / 6;
                if (Math.hypot(x, y) > R - 8) break;
                pts.push([x, y]);
                if (depth > 0 && rnd() < 0.28) crack(x, y, a + (rnd() - 0.5) * 1.6, len * 0.5, depth - 1);
            }
            abyssCracks.push({ pts, w: depth + 0.6 });
        };
        for (let i = 0; i < 11; i++) crack(0, 0, (TAU * i) / 11 + rnd() * 0.4, 300 + rnd() * 140, 2);
    }

    // 奈落の穴：核の下で、赤黒い塵が渦を巻きながら底へ吸い込まれていく
    const abyssVortex = Array.from({ length: 150 }, (_, i) => {
        const rnd = seeded(5000 + i);
        return {
            arm: i % 3,
            u: rnd(),                 // 渦のどのあたりか（0：外側の口 → 1：底）
            off: (rnd() - 0.5) * 0.5, // 腕からのずれ
            speed: 0.02 + rnd() * 0.03,
            size: 0.8 + rnd() * 1.6,
            hot: rnd() < 0.18
        };
    });

    /*
     * 天使：天使族は、ふだん人と鳥のあいだのような姿で暮らし、人の世へ降りるときは鳥の姿になる。
     * 楽園のまわりを、白い小さな鳥の影がゆっくり巡る。
     */
    const angels = Array.from({ length: 9 }, (_, i) => {
        const rnd = seeded(2200 + i);
        return {
            r: 110 + rnd() * 150,
            swell: 20 + rnd() * 40,        // 旋回の輪のふくらみ（円ではなく、ゆるくうねる）
            z: L.edenZ - 60 + rnd() * 140,
            a: rnd() * TAU,
            speed: (0.07 + rnd() * 0.05) * (rnd() < 0.3 ? -1 : 1),
            cycle: 6 + rnd() * 4,          // 羽ばたき＋滑空の一巡りの長さ（秒）
            ph: rnd() * 20,
            size: 9 + rnd() * 5,
            bob: 10 + rnd() * 14
        };
    });

    /* 天使の、ある時刻の位置（軌跡を描くため、時刻から直接求められる形にしておく） */
    function angelAt(an, t) {
        const a = an.a + t * an.speed;
        const r = an.r + Math.sin(t * 0.23 + an.ph) * an.swell;
        return [Math.cos(a) * r, Math.sin(a) * r, an.z + Math.sin(t * 0.31 + an.ph) * an.bob];
    }

    /*
     * 七つの天界（第3層）：楽園を選んだときだけ、楽園の下に七重の輪として浮かぶ。
     * 名前は伝統的な七天の名称。
     */
    const HEAVENS = ["ヴィロン", "ラキア", "シェハキム", "ゼブル", "マオン", "マコン", "アラボト"];

    /*
     * 七つの大罪：奈落の穴の口のまわりで、七つの暗い灯りが不規則に明滅する。
     * 傲慢（ルシファー自身）だけは、核のすぐそばで少し強く。
     */
    /*
     * 七つの大罪は、奈落の穴（漏斗）の七つの段として降りていく。
     * ダンテ『神曲』煉獄篇では、七つの大罪に対応する七つの環道が段になって重なり、
     * 一番下が「傲慢」。ここでは漏斗の一番深い段を傲慢（ルシファー）とする。
     * 上（大地に近い側）から：色欲・暴食・強欲・怠惰・憤怒・嫉妬・傲慢
     */
    const SINS = ["色欲", "暴食", "強欲", "怠惰", "憤怒", "嫉妬", "傲慢"].map((name, i) => {
        const rnd = seeded(7000 + i);
        return { name, pride: i === 6, a0: rnd() * TAU, f1: 1.3 + rnd() * 2.2, f2: 3.1 + rnd() * 4, ph: rnd() * TAU };
    });
    const SIN_GLOW = radialSprite([
        [0, "rgba(255,120,90,0.9)"],
        [0.12, "rgba(200,30,30,0.55)"],
        [0.35, "rgba(110,8,10,0.18)"],
        [0.65, "rgba(60,0,0,0)"]
    ], 64);

    const abyssEyes = [];
    {
        const rnd = seeded(13);
        let made = 0;
        while (made < 12) {
            const a = rnd() * TAU;
            const r = 70 + rnd() * 360;
            const z = mz(L.aliasZ) - 40 - rnd() * (L.edenZ - L.aliasZ - 40);
            if (r < 120 && z < mz(L.edenZ) + 140) continue;
            abyssEyes.push({
                pos: [Math.cos(a) * r, Math.sin(a) * r, z],
                size: 16 + rnd() * rnd() * 34,
                period: 5 + rnd() * 9,
                phase: rnd() * 30,
                // 開いている時間の長さ（小さいほど、たまにしか開かない）
                wake: 0.35 + rnd() * 0.6
            });
            made++;
        }
    }

    /*
     * ------------------------------------------------------
     * 大地の紋様
     * ------------------------------------------------------
     * 上（プルケェス）… 「神の印」（シギルム・デイ・エメト。ジョン・ディーの写本 Sloane MS 3188、1582年）の骨組み。
     *   四十に区切られた円環、七角形、編み込まれた七芒星、二重の七角形、その芯に五芒星。
     * 下（フェドゥス）… 『真正奥義書（グリモリウム・ウェルム）』の、文字の円環とルシファーの印章。
     * どちらも真ん中に、奈落へ通じる穴が閉ざされている。
     * 平面の絵を一度だけ作り、毎フレームは大地の向きに合わせて貼る。
     */
    const HOLE_R = 58;                         // 穴の半径（地図の長さ）
    const sealSheet = (S2, draw) => {
        const c = document.createElement("canvas");
        c.width = c.height = S2;
        const g = c.getContext("2d");
        g.translate(S2 / 2, S2 / 2);
        g.scale(S2 / 2, S2 / 2);               // 半径を 1 とする
        g.lineCap = g.lineJoin = "round";
        draw(g);
        // 小さく映るときに細い線が点々に途切れないよう、半分ずつ縮めた絵も持っておく
        for (let a = c; a.width > 80; a = a.half) {
            const h = document.createElement("canvas");
            h.width = h.height = a.width / 2;
            h.getContext("2d").drawImage(a, 0, 0, h.width, h.width);
            a.half = h;
        }
        return c;
    };
    const SMALL = window.innerWidth <= 700;
    const SEAL_PX = SMALL ? 1024 : 1536;
    const spot = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
    const poly2 = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };
    // 末広がりの小さな十字（写本の、文字のあいだに置かれた印）
    const pattee = (g, x, y, k, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 4; i++) { const t = (TAU * i) / 4; const u = [Math.cos(t), Math.sin(t)], v = [-u[1], u[0]]; g.moveTo(u[0] * k * 0.12, u[1] * k * 0.12); g.lineTo(u[0] * k + v[0] * k * 0.42, u[1] * k + v[1] * k * 0.42); g.lineTo(u[0] * k - v[0] * k * 0.42, u[1] * k - v[1] * k * 0.42); g.closePath(); } g.fill(); g.restore(); };
    // 編み込まれた星。帯を一度ぜんぶ引いてから、それぞれの前半だけ引き直すと、上、下、と交互にくぐる
    const woven = (g, n, step, rad0, wide, turn, line) => {
        const V = Array.from({ length: n }, (_, i) => spot(rad0, turn + (TAU * i) / n));
        const band = (i, t1) => {
            const a = V[i], e = V[(i + step) % n], dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy), nx = (-dy / l) * wide, ny = (dx / l) * wide;
            const b = [a[0] + dx * t1, a[1] + dy * t1], q = [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
            g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; poly2(g, q); g.fill();
            g.globalCompositeOperation = "source-over"; line();
            g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.moveTo(...q[3]); g.lineTo(...q[2]); g.stroke();
        };
        V.forEach((_, i) => band(i, 1)); V.forEach((_, i) => band(i, 0.5));
        return V;
    };

    const SEAL_HOLY = sealSheet(SEAL_PX, (g) => {
        const W = (a, w) => { g.strokeStyle = g.fillStyle = `rgba(238,242,255,${a})`; g.lineWidth = w; };
        const circle = (q) => { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); };
        const up = -Math.PI / 2, seven = (q) => Array.from({ length: 7 }, (_, i) => spot(q, up + (TAU * i) / 7));
        // 四十の区切りのある円環
        W(0.62, 0.0043); circle(0.9); W(0.5, 0.0036); circle(0.815);
        for (let i = 0; i < 40; i++) {
            const a = up + (TAU * (i + 0.5)) / 40, m = up + (TAU * i) / 40;
            W(0.3, 0.0024); g.beginPath(); g.moveTo(...spot(0.815, a)); g.lineTo(...spot(0.9, a)); g.stroke();
            W(0.6, 0.0036);
            if (i % 5 === 0) pattee(g, ...spot(0.8575, m), 0.021, m);
            else { g.beginPath(); g.arc(...spot(0.8575, m), 0.0045, 0, TAU); g.fill(); }
        }
        // 七角形の帯
        W(0.6, 0.0041); poly2(g, seven(0.815)); g.stroke();
        W(0.34, 0.0026); poly2(g, seven(0.755)); g.stroke();
        // 編み込まれた七芒星と、その先の十字
        woven(g, 7, 2, 0.735, 0.019, up, () => W(0.62, 0.0036));
        W(0.7, 0.0036); seven(0.655).forEach((q, i) => pattee(g, q[0], q[1], 0.02, up + (TAU * i) / 7));
        // 内側の、二重の七角形
        W(0.5, 0.0036); poly2(g, seven(0.445)); g.stroke();
        W(0.28, 0.0024); poly2(g, seven(0.4)); g.stroke();
        // 芯の五芒星
        woven(g, 5, 2, 0.355, 0.0125, up, () => W(0.66, 0.0036));
        // 真ん中は、穴のためにあける
        g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(0, 0, HOLE_R / R, 0, TAU); g.fill();
    });

    // 『真正奥義書』の、ルシファーの印章（原典の図の並びを、中心が菱形の真ん中に来るように置く）
    const LUCIFER = [
        [[12, 15], [292, 15]], [[12, 15], [246, 281]], [[292, 15], [58, 281]],
        [[115, 326], [155, 413], [198, 326]], [[92, 326], [125, 326]], [[183, 326], [212, 326]]
    ];
    const SEAL_CURSED = sealSheet(SEAL_PX, (g) => {
        const rnd = seeded(666), W = (a, w) => { g.strokeStyle = g.fillStyle = `rgba(214,38,34,${a})`; g.lineWidth = w; };
        // 血で引いたような線：太さをゆらし、二度なぞる
        const blood = (pts, w, a) => {
            for (let pass = 0; pass < 2; pass++) for (let i = 0; i < pts.length - 1; i++) {
                const [p, q] = [pts[i], pts[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(l / 0.03));
                for (let k = 0; k < n; k++) {
                    const at = (t) => [mixN(p[0], q[0], t) + (rnd() - 0.5) * w * 0.35, mixN(p[1], q[1], t) + (rnd() - 0.5) * w * 0.35], u = at(k / n), v = at((k + 1) / n);
                    W(a * (0.6 + 0.4 * rnd()), w * (0.55 + 0.6 * rnd())); g.beginPath(); g.moveTo(...u); g.lineTo(...v); g.stroke();
                }
            }
        };
        const arc = (q, w, a) => blood(Array.from({ length: 73 }, (_, i) => spot(q, (TAU * i) / 72)), w, a);
        arc(0.93, 0.008, 0.75); arc(0.9, 0.0035, 0.5); arc(0.7, 0.007, 0.75);
        // 外へ向く棘
        for (let i = 0; i < 36; i++) { const a = (TAU * i) / 36, h = i % 3 ? 0.02 : 0.045; W(0.6, 0.003); poly2(g, [spot(0.932, a - 0.018), spot(0.932 + h, a), spot(0.932, a + 0.018)]); g.fill(); }
        // 円環の文字：原典の、鉤と稲妻のような字に倣ったもの（意味は持たない）
        const marks = [
            [[-1, -1], [0, -0.4], [-0.6, 0], [0.4, 0.3], [-0.2, 1]], [[-0.7, 1], [-0.7, -1], [0.7, -0.5]], [[-1, 0.8], [-0.5, -0.9], [0, 0.4], [0.5, -0.9], [1, 0.8]],
            [[-0.6, -1], [0.6, -0.6], [-0.3, -0.1], [0.7, 0.3], [-0.6, 1]], [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.9], [0.9, 0.7]], [[0, -1], [0, 1], [-0.7, 0.4], [0, 1], [0.7, 0.4]],
            [[-0.8, -0.6], [0.1, -1], [0.5, -0.3], [-0.3, 0.1], [0.6, 0.6], [-0.1, 1]], [[-0.8, 1], [0, -1], [0.8, 1], [-0.5, 0.2], [0.5, 0.2]]
        ];
        for (let i = 0; i < 18; i++) {
            const a = (TAU * i) / 18, c0 = spot(0.8, a), k = 0.052, cs = Math.cos(a + Math.PI / 2), sn = Math.sin(a + Math.PI / 2);
            blood(marks[(i * 5) % 8].map(([x, y]) => [c0[0] + (x * cs - y * sn) * k, c0[1] + (x * sn + y * cs) * k]), 0.0085, 0.85);
        }
        // 印章
        const U = 0.665 / 257, T = ([x, y]) => [(x - 153) * U, (y - 230) * U];
        const hook = (m) => { const f = (x) => (m ? 306 - x : x), P2 = [[292, 15], [121, 355]].map(([x, y]) => [f(x), y]), o = [...P2]; [[108, 384], [88, 397], [66, 391], [55, 373], [59, 357], [68, 360]].forEach(([x, y]) => o.push([f(x), y])); return o; };
        [...LUCIFER, hook(false), hook(true)].forEach((l) => blood(l.map(T), 0.017, 0.95));
        g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(0, 0, HOLE_R / R, 0, TAU); g.fill();
    });

    /*
     * 閉ざされた穴：七枚の石の羽根が、渦を巻いて隙間なく噛み合い、口をふさいでいる。
     * 上からは、継ぎ目に奈落の赤が滲む。下からは、継ぎ目に美しい世界の光が漏れ、爪の跡が残る。
     */
    const makeLid = (below) => {
        const px = SMALL ? 320 : 512, blade = (g, i) => {
            const a = (TAU * i) / 7, n = 14;
            g.beginPath(); g.moveTo(0, 0);
            for (let k = 1; k <= n; k++) g.lineTo(...spot((0.8 * k) / n, a + 0.95 * Math.sin((k / n) * 1.5)));
            g.arc(0, 0, 0.8, a + 0.95 * Math.sin(1.5), a + TAU / 7 + 0.95 * Math.sin(1.5));
            for (let k = n; k >= 1; k--) g.lineTo(...spot((0.8 * k) / n, a + TAU / 7 + 0.95 * Math.sin((k / n) * 1.5)));
            g.closePath();
        };
        const stone = sealSheet(px, (g) => {
            const rnd = seeded(below ? 77 : 33), tone = below ? [92, 40, 36] : [74, 76, 88];
            const col = (k, a = 1) => `rgba(${tone.map((v) => Math.round(Math.min(255, v * k))).join(",")},${a})`;
            // 穴のふち：段のある石の輪
            [[1, 0.5], [0.96, 1.15], [0.875, 0.42], [0.845, 0.16]].forEach(([q, k]) => { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fillStyle = col(k); g.fill(); });
            for (let i = 0; i < 28; i++) { const a = (TAU * i) / 28; g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 0.012; g.beginPath(); g.moveTo(...spot(0.88, a)); g.lineTo(...spot(0.955, a)); g.stroke(); }
            // 羽根：渦の内側ほど暗く、縁に光
            for (let i = 0; i < 7; i++) {
                g.save(); blade(g, i); g.clip();
                const a = (TAU * (i + 0.5)) / 7 + 0.6, m = g.createLinearGradient(...spot(0.7, a - 0.8), ...spot(0.7, a + 0.7));
                m.addColorStop(0, col(0.95)); m.addColorStop(0.5, col(0.55)); m.addColorStop(1, col(0.2)); g.fillStyle = m; g.fillRect(-1, -1, 2, 2);
                for (let k = 0; k < 60; k++) { const q = spot(0.8 * Math.sqrt(rnd()), rnd() * TAU); g.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,0.22)" : col(1.6, 0.14); g.beginPath(); g.arc(q[0], q[1], 0.008 + 0.03 * rnd(), 0, TAU); g.fill(); }
                g.restore(); blade(g, i); g.strokeStyle = col(1.7, 0.55); g.lineWidth = 0.008; g.stroke();
            }
            if (below) for (let i = 0; i < 9; i++) { const a = rnd() * TAU, c0 = spot(0.25 + 0.4 * rnd(), rnd() * TAU); for (let k = 0; k < 4; k++) { const o = (k - 1.5) * 0.045, l = 0.2 + 0.12 * rnd(); g.strokeStyle = "rgba(196,120,104,0.5)"; g.lineWidth = 0.011; g.beginPath(); g.moveTo(c0[0] - Math.sin(a) * o, c0[1] + Math.cos(a) * o); g.lineTo(c0[0] - Math.sin(a) * o + Math.cos(a) * l, c0[1] + Math.cos(a) * o + Math.sin(a) * l); g.stroke(); } }
            // 封じる菱形と、ふちを留める七つの十字
            g.fillStyle = col(1.5); for (let i = 0; i < 7; i++) pattee(g, ...spot(0.915, (TAU * i) / 7 - Math.PI / 2), 0.05, (TAU * i) / 7);
            [[0.2, 0.3], [0.165, 1.7], [0.13, 0.5]].forEach(([k, t]) => { poly2(g, [[0, -k * 1.35], [k, 0], [0, k * 1.35], [-k, 0]]); g.fillStyle = col(t); g.fill(); });
        });
        const seam = sealSheet(px, (g) => {
            const c = below ? "226,236,255" : "255,60,40";
            [[0.09, 0.07], [0.045, 0.16], [0.016, 0.9]].forEach(([w, a]) => { g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; for (let i = 0; i < 7; i++) { g.beginPath(); for (let k = 3; k <= 14; k++) { const q = spot((0.8 * k) / 14, (TAU * i) / 7 + 0.95 * Math.sin((k / 14) * 1.5)); if (k === 3) g.moveTo(...q); else g.lineTo(...q); } g.stroke(); } });
            const m = g.createRadialGradient(0, 0, 0, 0, 0, 0.55); m.addColorStop(0, `rgba(${c},0.4)`); m.addColorStop(1, `rgba(${c},0)`); g.fillStyle = m; g.fillRect(-1, -1, 2, 2);
            g.globalCompositeOperation = "destination-out"; poly2(g, [[0, -0.27], [0.2, 0], [0, 0.27], [-0.2, 0]]); g.fill();
        });
        return { stone, seam };
    };
    const LID_ABOVE = makeLid(false);
    const LID_BELOW = makeLid(true);
    function drawLid(lid, z, alpha, sign) {
        // ふちは少しだけ盛り上がっている
        const f = P(0, 0, z)[3];
        [0, 2, 4].forEach((h) => {
            pathPoly(ring(0, 0, z + h * sign, HOLE_R, 48).map((p) => P(p[0], p[1], p[2])));
            ctx.fillStyle = sign > 0 ? rgba(16, 16, 20, 1, alpha) : rgba(20, 6, 7, 1, alpha);
            ctx.fill();
            ctx.strokeStyle = sign > 0 ? rgba(150, 152, 168, 0.4, alpha) : rgba(150, 50, 46, 0.4, alpha);
            ctx.lineWidth = lw(0.9, f);
            ctx.stroke();
        });
        drawOnDisk(lid.stone, z + 5 * sign, alpha, 0, HOLE_R);
        ctx.globalCompositeOperation = "lighter";
        drawOnDisk(lid.seam, z + 5 * sign, alpha * (reduceMotion ? 0.8 : 0.74 + 0.26 * Math.sin(time * 0.9)), 0, HOLE_R);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
    }

    /* 平らな絵を、高さ z の大地の円に合わせて貼る */
    function drawOnDisk(img, z, alpha, rot = 0, size = R) {
        const ax = P(Math.cos(rot) * size, Math.sin(rot) * size, z);
        const axn = P(-Math.cos(rot) * size, -Math.sin(rot) * size, z);
        const ay = P(-Math.sin(rot) * size, Math.cos(rot) * size, z);
        const ayn = P(Math.sin(rot) * size, -Math.cos(rot) * size, z);
        ctx.save();
        ctx.setTransform(
            dpr * (ax[0] - axn[0]) / 2, dpr * (ax[1] - axn[1]) / 2,
            dpr * (ay[0] - ayn[0]) / 2, dpr * (ay[1] - ayn[1]) / 2,
            dpr * (ax[0] + axn[0] + ay[0] + ayn[0]) / 4,
            dpr * (ax[1] + axn[1] + ay[1] + ayn[1]) / 4
        );
        ctx.globalAlpha = clamp(alpha, 0, 1);
        const wide = Math.max(Math.hypot(ax[0] - axn[0], ax[1] - axn[1]), Math.hypot(ay[0] - ayn[0], ay[1] - ayn[1])) * dpr;
        while (img.half && img.width > wide * 1.6) img = img.half;
        ctx.drawImage(img, -1, -1, 2, 2);
        ctx.restore();
    }

    /*
     * ------------------------------------------------------
     * 結晶の中の樹 ― 横から見れば樹、真上から見れば虫
     * ------------------------------------------------------
     * 龍は蚕（かいこ）をモチーフにしている。結晶の中に、立体の樹を組む。
     *  ・根 … 地面から放射状に広がり、枝分かれしながら下へ深く張る
     *  ・幹 … 根元から、ゆるく曲がって立ち上がる
     *  ・樹冠 … 翅の形をした四枚の薄い膜。枝は、その膜を支える翅脈として広がる
     * 横から見ると膜は線に潰れて、根を張った樹に見える。
     * 真上から見ると四枚の膜が翅として開き、幹の頂から伸びる二本の小枝が触角になって、虫になる。
     * 立体なので、回すと枝ぶりも変わる。座標は結晶の中心が原点（結晶の内側に収める）。
     */
    function makeWingTree(seed, dark) {
        const rnd = seeded(seed);
        const A = 32;
        const UP = 82;
        const DOWN = 56;
        // tone: 0 = 光（白）, 1 = 闇（黒）。楽園は左右で入れ替わる。奈落はすべて闇
        const segs = [];        // [a, b, 太さ, tone]
        const membranes = [];   // 根の翅の膜 { pts, tone }
        const tips = [];
        const leaves = [];      // { p, size, ang, tone }
        const inside = (p, margin = 0.95) => {
            const s2 = (p[2] >= 0 ? 1 - p[2] / UP : 1 + p[2] / DOWN) * margin;
            const m = (Math.abs(p[0]) + Math.abs(p[1])) / A;
            const z = clamp(p[2], -DOWN * 0.96, UP * 0.94);
            if (m > s2 && m > 0) {
                const k = Math.max(0, s2) / m;
                return [p[0] * k, p[1] * k, z];
            }
            return [p[0], p[1], z];
        };
        // 楽園の樹は根まで白（光）。奈落の樹は黒（闇）
        const toneOf = () => (dark ? 1 : 0);
        const curve = (a, c, b, w0, w1, n, tone) => {
            let prev = a;
            for (let i = 1; i <= n; i++) {
                const t = i / n;
                const q = [0, 1, 2].map((j) => (1 - t) * (1 - t) * a[j] + 2 * (1 - t) * t * c[j] + t * t * b[j]);
                const tn = tone === "root" ? (dark ? 1 : 0) : tone;
                segs.push([prev, q, w0 + (w1 - w0) * (t - 0.5 / n), tn]);
                prev = q;
            }
        };

        // ---- 幹：地面（ダイヤのいちばん広い中央）から、上へ ----
        const G = 0;
        const T = [0, 0, 30];
        curve([0, 0, G], [-1.5, 1, 15], T, 5, 3.2, 5, dark ? 1 : 0);

        // ---- 樹冠：ダイヤの上半分に、こんもりと ----
        const limb = (p, ang, tilt, len, w, depth) => {
            const q = inside([p[0] + Math.cos(ang) * Math.cos(tilt) * len, p[1] + Math.sin(ang) * Math.cos(tilt) * len, p[2] + Math.sin(tilt) * len], 0.9);
            const c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + len * 0.15];
            curve(p, c, q, w, w * 0.66, 2, toneOf(q[0], false));
            if (depth <= 0) {
                tips.push(q);
                return;
            }
            for (let i = 0; i < 2; i++) {
                limb(q, ang + (i ? 0.55 : -0.55) + (rnd() - 0.5) * 0.3, tilt + (rnd() - 0.45) * 0.3, len * 0.72, w * 0.66, depth - 1);
            }
        };
        for (let i = 0; i < 6; i++) limb(T, (TAU * i) / 6 + 0.2, 0.55 + rnd() * 0.3, 12 + rnd() * 3, 2.6, 3);
        limb(T, 0.4, 1.4, 16, 2.4, 3);
        // 葉：樹冠の丸い塊（上半分の中に収める）
        if (!dark) {
            let made = 0;
            let guard = 0;
            while (made < 150 && guard++ < 4000) {
                const u = rnd() * TAU;
                const v = rnd() * 2 - 1;
                const r = Math.cbrt(rnd());
                const p = [Math.cos(u) * Math.sqrt(1 - v * v) * r * 20, Math.sin(u) * Math.sqrt(1 - v * v) * r * 20, 46 + v * r * 16];
                const q = inside(p, 0.9);
                if (q[0] !== p[0]) continue;   // はみ出すところには置かない
                leaves.push({ p: q, size: 1 + rnd() * 0.9, ang: rnd() * Math.PI, tone: toneOf(q[0], false) });
                made++;
            }
        }

        // ---- 根：ダイヤのいちばん広いところで横へ大きく張り（真上から見ると翅）、そこから下へ ----
        const FORE = dark
            ? [[2, 1], [8, 11], [18, 14], [22, 9], [19, 2], [10, -1]]
            : [[2, 1], [7, 10], [16, 14], [21, 12], [19.5, 8.5], [17, 3], [9, 0]];
        const HIND = dark
            ? [[2, -1], [11, -4], [18, -10], [16, -17], [7, -16], [2, -7]]
            : [[2, -1], [9, -3], [14, -8], [12, -13], [6, -12], [2, -6]];
        const WS = 1.5;
        [-1, 1].forEach((sx) => {
            [[FORE, -2], [HIND, -4]].forEach(([shape, zc]) => {
                const tone = "root";
                // 翅の縁：外へいくほど少し垂れ下がる
                const ring2 = shape.map(([x, y]) => inside([sx * x * WS, y * WS, zc - Math.hypot(x, y) * WS * 0.12], 0.97));
                membranes.push({ pts: ring2, tone: dark ? 1 : 0 });
                const cx = ring2.reduce((s3, p) => s3 + p[0], 0) / ring2.length;
                const cy = ring2.reduce((s3, p) => s3 + p[1], 0) / ring2.length;
                const hub = inside([cx * 0.35, cy * 0.35, zc - 1]);
                curve([0, 0, G], [sx * 2, cy * 0.1, G - 1], hub, 3, 2, 3, tone);
                ring2.forEach((p, i) => {
                    if (i === 0) return;
                    // 横へ這う根（翅脈）
                    const mid = inside([(hub[0] + p[0]) / 2, (hub[1] + p[1]) / 2, Math.min(hub[2], p[2]) - 2]);
                    curve(hub, mid, p, 0.9, 0.4, 3, tone);
                    // ところどころ、縁から下へうねりながら降りる根（すだれにならないよう、まばらに）
                    if (i % 2 === 0 || rnd() < 0.35) return;
                    const wob = (rnd() - 0.5) * 8;
                    const down = inside([p[0] * 0.6 + wob, p[1] * 0.6 - wob * 0.5, p[2] - 14 - rnd() * 12], 0.95);
                    curve(p, [p[0] * 0.95 - wob, p[1] * 0.95, p[2] - 4], down, 0.9, 0.45, 3, tone);
                    const down2 = inside([down[0] * 0.45 + wob * 0.5, down[1] * 0.45, down[2] - 8 - rnd() * 10], 0.95);
                    curve(down, [down[0] * 0.9 + wob, down[1] * 0.7, down[2] - 3], down2, 0.45, 0.2, 2, tone);
                });
            });
        });
        // まっすぐ下へ降りる太い根
        curve([0, 0, G], [1, 0.5, -20], [0, 0, -48], 3.2, 0.8, 5, "root");
        // 地面から横へ這い、外で下へ曲がる太い主根
        for (let i = 0; i < 6; i++) {
            const a = (TAU * i) / 6 + 0.25;
            const out = inside([Math.cos(a) * 22, Math.sin(a) * 22, G - 6], 0.95);
            curve([0, 0, G - 1], [Math.cos(a) * 12, Math.sin(a) * 12, G - 1], out, 2.2, 1.1, 3, "root");
            const end = inside([Math.cos(a) * 10, Math.sin(a) * 10, G - 30 - rnd() * 8], 0.95);
            curve(out, [Math.cos(a) * 20, Math.sin(a) * 20, G - 20], end, 1.6, 0.5, 3, "root");
        }

        // 触角：真上から見たとき、胴（樹冠）の前から伸びる二本
        [-1, 1].forEach((sx) => {
            const base = [sx * 1.5, 6, 52];
            const tip = inside([sx * 8, 20, 40], 0.92);
            curve(base, [sx * 3, 14, 54], tip, 0.6, 0.35, 3, toneOf(sx, false));
            if (!dark) {
                for (let k = 1; k <= 5; k++) {
                    const u = k / 6;
                    const p = [base[0] + (tip[0] - base[0]) * u, base[1] + (tip[1] - base[1]) * u, base[2] + (tip[2] - base[2]) * u + Math.sin(u * Math.PI) * 3];
                    segs.push([p, inside([p[0] + sx * 1.8, p[1] - 0.8, p[2] + 0.6], 0.92), 0.3, toneOf(sx, false)]);
                }
            }
        });

        // 太さ・光闇の近い線をまとめておく（描くときに一筆で済ませる）
        const buckets = new Map();
        segs.forEach(([, , w, tone], i) => {
            const wk = w >= 4 ? 4.4 : w >= 2.6 ? 3 : w >= 1.5 ? 1.8 : w >= 0.8 ? 1 : 0.45;
            const key = `${wk}:${tone}`;
            if (!buckets.has(key)) buckets.set(key, { w: wk, tone, idx: [] });
            buckets.get(key).idx.push(i);
        });
        return { segs, membranes, tips, leaves, groups: [...buckets.values()] };
    }

    const EDEN_WINGTREE = makeWingTree(31, false);
    // 奈落：同じ作りの樹を、上下さかさまに（核の結晶も逆さなので、z を反転する）

    /*
     * 結晶 cr の中に、立体の樹を描く。
     * look.tone[0] = 光の側の色, look.tone[1] = 闇の側の色（それぞれ { core, rim, leaf, membrane }）
     */
    function pushWingTree(cr, tree, look) {
        const lift = liftOf(cr.world);
        const [bx, by, bz] = cr.pos;
        const at = (p) => P(bx + p[0], by + p[1], bz + p[2] + lift);
        const q = at([0, 0, cr.centerZ]);
        const hull = convexHull(cr.hull.map((p) => P(bx + p[0], by + p[1], bz + p[2] + lift)));
        const segs = tree.segs.map(([a, b]) => [at(a), at(b)]);
        const mems = tree.membranes.map((m) => ({ pts: m.pts.map(at), tone: m.tone }));
        const tips = tree.tips.map(at);
        const leaves = tree.leaves.map((lf) => [at(lf.p), lf.size, lf.ang, lf.tone]);
        push(q[2], () => {
            const b = Math.min(brOf(cr.world), 1.4);
            const k = cam.S * q[3];
            const face = Math.abs(cam.ct);       // 真上・真下から見るほど 1
            ctx.save();
            pathPoly(hull);
            ctx.clip();
            // 根の翅の膜：真上から見るほどはっきり
            mems.forEach((m) => {
                const tc = look.tone[m.tone];
                pathPoly(m.pts);
                ctx.globalAlpha = clamp((0.08 + 0.6 * face * face) * b, 0, 1);
                ctx.fillStyle = tc.membrane;
                ctx.fill();
                ctx.globalAlpha = clamp((0.3 + 0.5 * face) * b, 0, 1);
                ctx.strokeStyle = tc.core;
                ctx.lineWidth = Math.max(0.5, 0.6 * k);
                ctx.stroke();
            });
            // 枝・幹・根：縁取り → 芯、の二度描き（太さ・光闇の段ごとに一筆で）
            for (let pass = 0; pass < 2; pass++) {
                ctx.globalAlpha = clamp(b * (pass === 0 ? 0.65 : 0.95), 0, 1);
                tree.groups.forEach((grp) => {
                    const tc = look.tone[grp.tone];
                    ctx.strokeStyle = pass === 0 ? tc.rim : tc.core;
                    ctx.lineWidth = Math.max(0.5, grp.w * k * (pass === 0 ? 1.7 : 1));
                    ctx.beginPath();
                    grp.idx.forEach((i) => {
                        ctx.moveTo(segs[i][0][0], segs[i][0][1]);
                        ctx.lineTo(segs[i][1][0], segs[i][1][1]);
                    });
                    ctx.stroke();
                });
            }
            // 葉：光の側は白、闇の側は黒（縁取り → 葉）
            [0, 1].forEach((tone) => {
                const tc = look.tone[tone];
                const list = leaves.filter((lf) => lf[3] === tone);
                if (!list.length) return;
                for (let pass = lite ? 1 : 0; pass < 2; pass++) {
                    ctx.beginPath();
                    list.forEach(([lp, sz, an]) => {
                        const r = sz * k * (pass === 0 ? 1.35 : 1);
                        ctx.moveTo(lp[0] + Math.cos(an) * r, lp[1] + Math.sin(an) * r);
                        ctx.ellipse(lp[0], lp[1], r, r * 0.62, an, 0, TAU);
                    });
                    ctx.globalAlpha = clamp(b * (pass === 0 ? 0.55 : 0.9), 0, 1);
                    ctx.fillStyle = pass === 0 ? tc.rim : tc.leaf;
                    ctx.fill();
                }
            });
            // 枝先の小さな光
            ctx.fillStyle = look.tip;
            const sz = Math.max(0.8, 1.1 * k);
            for (let lot = 0; lot < 4; lot++) {
                ctx.beginPath();
                tips.forEach((t, i) => {
                    const tw = reduceMotion ? 0.8 : 0.55 + 0.45 * Math.sin(time * 1.2 + i * 1.7);
                    if (Math.min(3, (tw * 4) | 0) === lot) ctx.rect(t[0] - sz / 2, t[1] - sz / 2, sz, sz);
                });
                ctx.globalAlpha = clamp(b * (lot + 0.5) / 4, 0, 1);
                ctx.fill();
            }
            ctx.restore();
            ctx.globalAlpha = 1;
        });
    }

    /* 小さな結晶（常に正面を向く絵） */
    const sprites = [];

    /*
     * 十二使徒：大地の縁に打ち込まれた、十二本の杭。
     * 上は龍の世界へ、下は大地を貫いて奈落の側へ突き出す。
     * 世界を支え、守るもの（十二色の色相環）。
     */
    const apostles = [];

    for (let i = 0; i < 12; i++) {
        const t = (TAU * i) / 12;
        const r = R - 16;
        const x = Math.cos(t) * r;
        const y = Math.sin(t) * r;
        const H = 118 + (i % 3) * 10;
        const rgb = hslToRgb(i / 12, 0.42, 0.62);
        const hw = 6;
        // 四角い断面（角の一つを中心へ向ける）
        const corners = [0, 1, 2, 3].map((k) => {
            const a = t + (k * Math.PI) / 2;
            return [x + Math.cos(a) * hw, y + Math.sin(a) * hw];
        });
        const zTop = L.aliasZ + H;
        const zCap = zTop + 22;
        const zUnder = L.aliasZ - L.aliasThickness;
        const zTip = zUnder - 86;
        const faces = [];
        const shade = (pts, isAbove) => {
            const c = mul(pts.reduce((acc, p) => add(acc, p), [0, 0, 0]), 1 / pts.length);
            let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
            if (dot(n, sub(c, [x, y, c[2]])) < 0) n = mul(n, -1);
            const lit = 0.42 + 0.58 * Math.max(0, dot(n, LIGHT));
            faces.push({ pts, lit, above: isAbove });
        };
        for (let k = 0; k < 4; k++) {
            const a = corners[k];
            const b = corners[(k + 1) % 4];
            // 地上の柱
            shade([[a[0], a[1], L.aliasZ], [b[0], b[1], L.aliasZ], [b[0], b[1], zTop], [a[0], a[1], zTop]], true);
            // 頂の尖り
            shade([[a[0], a[1], zTop], [b[0], b[1], zTop], [x, y, zCap]], true);
            // 大地を貫いて、奈落の側へ突き出す切っ先
            shade([[a[0], a[1], zUnder], [b[0], b[1], zUnder], [x, y, zTip]], false);
        }
        apostles.push({
            x, y, H, rgb, faces, corners, zTop, zCap, zTip,
            glow: radialSprite([
                [0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.85)`],
                [0.2, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.28)`],
                [0.6, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`]
            ], 64)
        });
    }

    /* その他の世界：フロンズ・ミスセオの周りに浮かぶ */
    const otherPos = OTHER_WORLDS.map((s) => {
        const t = rad(s.a);
        return [Math.cos(t) * s.r, Math.sin(t) * s.r, s.z];
    });

    otherPos.forEach((p, i) => {
        sprites.push({
            world: "other", pos: p, w: 28, h: 40,
            rgb: [176, 196, 230], alpha: 0.45, edge: 0.6,
            universe: UNIVERSE.other[i % UNIVERSE.other.length],
            spinPhase: i * 1.3
        });
    });

    /*
     * 龍の世界の中には、ほかにも無数の世界がある。
     * 名前を持たない小さな結晶を、天蓋の内側いっぱいに散らす
     * （触れると「その他の世界」として扱う）。
     *
     * 世界は十二使徒の色・性質ごとに自然とまとまっている。
     * そこで、それぞれの使徒の杭が立つ方角に、その使徒の色の世界が集まる。
     */
    const APOSTLE_UNIVERSE = Array.from({ length: 12 }, (_, g) =>
        makeUniverse(600 + g, [
            hslToRgb(g / 12, 0.6, 0.6),
            hslToRgb(g / 12, 0.45, 0.45),
            hslToRgb(((g + 1) % 12) / 12, 0.4, 0.62)
        ], 128)
    );
    {
        const rnd = seeded(404);
        let made = 0;
        while (made < 60) {
            const group = made % 12;
            // 使徒の方角を中心に、ゆるく寄り集まる
            const a = (TAU * group) / 12 + (rnd() + rnd() - 1) * 0.32;
            const r = 110 + rnd() * 330;
            const z = L.aliasZ + 30 + rnd() * (L.edenZ - L.aliasZ - 60) * (1 - (r - 110) / 520);
            const p = [Math.cos(a) * r, Math.sin(a) * r, z];
            // 大いなる世界の結晶とは重ならないように
            if (Math.abs(z - L.fronzZ) < 70 && r < 175) continue;
            if (Math.abs(z - L.misseoZ) < 75 && r < 185) continue;
            const size = 8 + rnd() * rnd() * 12;
            const tint = hslToRgb(group / 12, 0.45, 0.72);
            sprites.push({
                world: "other", pos: p, w: size, h: size * 1.45,
                rgb: tint, alpha: 0.3, edge: 0.32, edgeRgb: hslToRgb(group / 12, 0.5, 0.85),
                universe: APOSTLE_UNIVERSE[group],
                spinPhase: rnd() * TAU,
                group
            });
            made++;
        }
    }

    // 名前の付いた「その他の世界」の大きな結晶も、その方角の使徒の色に
    sprites.forEach((sp) => {
        if (sp.world !== "other" || sp.w < 28) return;
        const group = ((Math.round(Math.atan2(sp.pos[1], sp.pos[0]) / (TAU / 12)) % 12) + 12) % 12;
        sp.rgb = hslToRgb(group / 12, 0.45, 0.72);
        sp.edgeRgb = hslToRgb(group / 12, 0.5, 0.88);
        sp.universe = APOSTLE_UNIVERSE[group];
        sp.group = group;
    });

    /* 魂界：大地の輪をゆっくり巡る、もやもやした丸い魂の光 */
    const SOUL_R = 400;
    const SOUL_Z = L.aliasZ + 30;
    const wisps = Array.from({ length: 14 }, (_, i) => ({
        a: (TAU * i) / 14 + (i % 3) * 0.07,
        z: (i * 7) % 16 + 6,
        size: 32 + ((i * 17) % 18),
        img: i % 3,
        delay: (i * 0.37) % 3
    }));

    /*
     * ------------------------------------------------------
     * 龍の世界の外：無数の外の世界が、星々のように広がる
     * ------------------------------------------------------
     * 世界は十二使徒の色・性質ごとに自然とまとまっている。
     * そこで外の世界は、十二の色相ごとの星団として散らす。
     *
     *  ・遠い星空（skyStars）… 方向だけを持つ、果てしなく遠い星。
     *                          地図の向こう側の半球だけを描く。
     *  ・近い外の世界（outer）… 龍の世界のすぐ外に漂う、瞬く世界。
     */
    const CLUSTER_HUES = Array.from({ length: 12 }, (_, i) => hslToRgb(i / 12, 0.5, 0.72));
    const rgbStr = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

    const skyStars = [];
    {
        const rnd = seeded(2026);
        // 星団の中心（方向）
        const clusters = Array.from({ length: 12 }, (_, i) => {
            const az = (TAU * i) / 12 + (rnd() - 0.5) * 0.3;
            const el = (rnd() - 0.5) * 1.6;
            return [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
        });
        for (let i = 0; i < 1700; i++) {
            let d;
            let tint = null;
            if (i % 3 === 0) {
                // 星団に寄った星：その色を帯びる
                const g = i % 12;
                const c = clusters[g];
                d = norm([
                    c[0] + (rnd() - 0.5) * 0.7,
                    c[1] + (rnd() - 0.5) * 0.7,
                    c[2] + (rnd() - 0.5) * 0.7
                ]);
                tint = CLUSTER_HUES[g];
            } else {
                // 一様に散らばる星
                const z = rnd() * 2 - 1;
                const t = rnd() * TAU;
                const r = Math.sqrt(1 - z * z);
                d = [Math.cos(t) * r, Math.sin(t) * r, z];
            }
            const bright = rnd();
            skyStars.push({
                d,
                size: bright > 0.985 ? 2.2 : bright > 0.9 ? 1.5 : 0.9,
                a: 0.18 + bright * bright * 0.75,
                glow: bright > 0.985,
                tw: bright > 0.8 ? 2.5 + rnd() * 5 : 0,
                ph: rnd() * TAU,
                fill: rgbStr(tint || [255, 255, 255])
            });
        }
    }

    // 遠い星空の、ごく淡い星雲（星団の色をうっすら帯びる）
    const skyNebulae = [0, 2, 4, 5, 7, 9, 10].map((g, i) => {
        const az = (TAU * g) / 12 + 0.2;
        const el = ((i % 3) - 1) * 0.5;
        const col = CLUSTER_HUES[g];
        return {
            d: [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)],
            size: 0.55 + (i % 3) * 0.18,
            img: radialSprite([
                [0, `rgba(${col[0]},${col[1]},${col[2]},0.16)`],
                [0.3, `rgba(${col[0]},${col[1]},${col[2]},0.05)`],
                [0.62, `rgba(${col[0]},${col[1]},${col[2]},0)`]
            ], 128)
        };
    });

    // 空のいちばん奥：銀河の連なる網と、ごく遠い銀河（向きだけを持つ）
    const onSphere = (rnd) => { const z = rnd() * 2 - 1, t = rnd() * TAU, r = Math.sqrt(1 - z * z); return [Math.cos(t) * r, Math.sin(t) * r, z]; };
    const skyLayer = document.createElement("canvas");
    const skyDeep = Array.from({ length: 14 }, (_, i) => {
        const z = 1 - (2 * i + 1) / 14, t = i * 2.39996, r = Math.sqrt(1 - z * z);   // 球の上に、まんべんなく
        return { d: [Math.cos(t) * r, Math.sin(t) * r, z], size: 1.25 + (i % 3) * 0.2, img: i % 3, turn: i * 1.7, a: 0.3 };
    });
    const skyGalaxies = (() => {
        const rnd = seeded(8080);
        return Array.from({ length: 280 }, (_, i) => ({ d: onSphere(rnd), size: 5 + 40 * rnd() ** 6 + 6 * rnd(), img: i % 8, a: 0.35 + 0.5 * rnd() }));
    })();

    // 龍の世界のすぐ外に漂う、外の世界（十二色の星団ごとに）
    const outer = [];
    {
        const rnd = seeded(77);
        for (let g = 0; g < 12; g++) {
            const az = (TAU * g) / 12 + (rnd() - 0.5) * 0.4;
            const n = 15 + ((g * 5) % 7);
            for (let k = 0; k < n; k++) {
                // 星団の芯ほど密に、外へいくほどまばらに
                const spread = rnd() * rnd();
                const a = az + (rnd() - 0.5) * (0.25 + spread * 0.7);
                const r = 570 + rnd() * rnd() * 760;
                outer.push({
                    pos: [Math.cos(a) * r, Math.sin(a) * r, -900 + rnd() * 1500],
                    size: 2.4 + rnd() * rnd() * 7,
                    rgb: CLUSTER_HUES[g],
                    tw: 2.5 + rnd() * 5,
                    ph: rnd() * TAU
                });
            }
        }
    }

    /* 礎の根：すべての世界は、エイリアスから伸びた光に支えられている */
    const roots = [
        ...otherPos.map((p) => [p[0], p[1], p[2] - 18]),
        // 大いなる世界は、二本ずつ
        [150, 0, L.misseoZ], [-150, 0, L.misseoZ],
        [0, 82, L.fronzZ], [0, -82, L.fronzZ]
    ];

    /* 四つの川 */
    const rivers = RIVERS.map((river, i) => {
        const t = rad(river.angle);
        return {
            ...river,
            rgb: hexRgb(river.color),
            d: [Math.cos(t), Math.sin(t), 0],
            p: [-Math.sin(t), Math.cos(t), 0],
            flow: 1.6 + i * 0.25,
            fall: 2.2 + i * 0.3,
            // 砂粒の位置（毎回同じになるよう、決まった並びで散らす）
            sand: Array.from({ length: 34 }, (_, k) => ({
                u: (((k * 37) % 29) / 29 - 0.5) * 24,
                s: ((k * 53) % 97) / 97,
                white: k % 3 === 0
            }))
        };
    });

    /*
     * フロンズの大河：光の柱から垂れたしずくが、フロンズの地で小さく四つに分かれたもの。
     * エイリアスの川と同じ向き・同じ色で、細く蛇行しながら結晶の縁の手前で消える。
     */
    const fronzRivers = rivers.map((rv, i) => {
        const pts = [];
        for (let s = 8; s <= 60; s += 1.5) {
            const w = Math.sin(s * 0.13 + i * 1.7) * 2.2 + Math.sin(s * 0.06 + i * 2.9) * 1.8;
            pts.push([
                rv.d[0] * s + rv.p[0] * w,
                rv.d[1] * s + rv.p[1] * w,
                L.fronzZ + 0.5
            ]);
        }
        return { rgb: rv.rgb, pts };
    });

    /*
     * 楽園の四つの流れ（第二層）：
     * 樹の根元から色の無い四本が×の形に流れ、楽園の縁から落ちるときに色に染まる。
     * 落ちた四本は柱の芯へ寄り集まり、ねじれ合いながら一本の光の柱になっていく。
     * 座標は楽園の結晶の中心（腰＝大樹の地面）からの相対。
     */
    const EDEN_EDGE = 32 / Math.SQRT2;   // 腰の菱形の、川の向きでの縁までの距離
    const edenFlows = rivers.map((rv) => {
        const at = (r, z, turn = 0) => {
            const t = rad(rv.angle) + turn;
            return [Math.cos(t) * r, Math.sin(t) * r, z];
        };
        // ×の流れ（色を持たない）
        const cross = [];
        for (let r = 3; r <= EDEN_EDGE; r += 1) cross.push(at(r, 4));
        // 縁からこぼれ、外へ少し張り出して落ち、芯へ寄って、ねじれながら柱に溶ける
        const fall = [];
        const N = 70;
        for (let k = 0; k <= N; k++) {
            const u = k / N;
            let r, z, turn = 0;
            if (u < 0.12) {
                const v = u / 0.12;
                r = EDEN_EDGE + 5 * Math.sin(v * Math.PI / 2);
                z = 4 - 8 * v * v;
            } else if (u < 0.55) {
                const v = (u - 0.12) / 0.43;
                r = EDEN_EDGE + 5 - (EDEN_EDGE + 1) * (v * v * (3 - 2 * v));
                z = -4 - 76 * v;
            } else {
                const v = (u - 0.55) / 0.45;
                r = 4 - 1 * v;
                z = -80 - 62 * v;
                turn = v * TAU * 1.4;
            }
            fall.push(at(r, z, turn));
        }
        return { rgb: rv.rgb, cross, fall };
    });
    // 二本の樹の灯り：生命の樹（ラプラタの側）と知恵の樹（ナイルの側）
    const EDEN_TREE_LIGHTS = ["life", "knowledge"].map((key) => {
        const rv = rivers.find((r) => r.key === key);
        return { rgb: rv.rgb, pos: [rv.d[0] * 9, rv.d[1] * 9, 6] };
    });

    /* 螺旋：世界同士・外の世界をつなぐもの */
    const helixH = HELIX_COLORS.map((color, k) => {
        const phase = (Math.PI / 2) * k;
        const pts = [];
        for (let x = 0; x <= 1240; x += 4) {
            pts.push([x - 620, Math.sin((x / 30) * TAU + phase) * 6, L.misseoZ - 4]);
        }
        return { rgb: hexRgb(color), pts };
    });

    const helixV = [];
    HELIX_COLORS.forEach((color, k) => {
        const phase = (Math.PI / 2) * k;
        const span = L.fronzZ - L.misseoZ;
        [0, 1].forEach((axis) => {
            const pts = [];
            for (let z = 0; z <= span; z += 3) {
                const o = Math.sin((z / 26) * TAU + phase) * 6;
                pts.push(axis ? [o, 0, L.misseoZ + z] : [0, o, L.misseoZ + z]);
            }
            helixV.push({ rgb: hexRgb(color), pts });
        });
    });

    /* 楽園の光輪 */
    const haloFlat = ring(0, 0, 0, 95, 48);
    const haloTilted = ring(0, 0, 0, 125, 48).map(([x, y]) => {
        // rotateX(72deg) rotateY(14deg)
        const b = rad(14);
        const a = rad(72);
        const x1 = x * Math.cos(b);
        const z1 = -x * Math.sin(b);
        return [x1, y * Math.cos(a) - z1 * Math.sin(a), y * Math.sin(a) + z1 * Math.cos(a)];
    });

    /* 楽園の放射する光（48本） */
    const rays = Array.from({ length: 48 }, (_, i) => ({
        t: (TAU * i) / 48,
        long: i % 4 === 0,
        r2: i % 4 === 0 ? 300 : 150 + ((i * 37) % 90)
    }));


    /*
     * ======================================================
     * 視点と投影
     * ======================================================
     */

    const TILT_MIN = 0;
    // 180° で真下から見上げる（大地の裏側と、逆さの奈落が正面に来る）
    const TILT_MAX = 180;
    const TILT_REST = 66;
    const ZOOM_MIN = 0.7;
    const ZOOM_MAX = 2.6;
    const PERSPECTIVE = 1600;
    const PERSPECTIVE_ORIGIN_Y = 0.45;

    /*
     * 傾けるほど縦の軸（楽園〜奈落）が画面に現れるので、
     * その中ほど（Z_CENTER）が画面の中央に来るよう上下にずらす。
     */
    const Z_CENTER = -100;

    const view = {
        tilt: 0, tiltTarget: 0,
        spin: -24, spinTarget: -24,
        zoom: 1, zoomTarget: 1,
        // 指でずらした量
        panX: 0, panY: 0, panXTarget: 0, panYTarget: 0,
        // 情報パネルを開いたとき、地図をパネルの無い側へ寄せる量
        offX: 0, offY: 0, offXTarget: 0, offYTarget: 0,
        // 0 = 立体（遠近あり）、1 = 平面（真上から、遠近なし）
        flat: 0, flatTarget: 0
    };

    const clampTilt = (t) => (flatMode ? 0 : clamp(t, TILT_MIN, TILT_MAX));
    const restTilt = () => (flatMode ? 0 : TILT_REST);

    let W = 0;
    let H = 0;
    let dpr = 1;
    let fitScale = 1;
    let narrow = false;
    // スマホの縦長画面：地図が上に寄って下が空くので、少し下げて大きく見せる
    let portraitDrop = 0;

    // 投影の係数（毎フレーム更新）
    const cam = { cs: 1, ss: 0, ct: 1, st: 0, S: 1, tx: 0, ty: 0, ox: 0, oy: 0, invP: 1 / PERSPECTIVE };

    function setupCamera() {
        const t = rad(view.tilt);
        const s = rad(view.spin);
        cam.cs = Math.cos(s);
        cam.ss = Math.sin(s);
        cam.ct = Math.cos(t);
        cam.st = Math.sin(t);
        cam.S = fitScale * view.zoom;
        cam.tx = W / 2 + view.offX + view.panX;
        cam.ty = H / 2 + Z_CENTER * cam.st * cam.S + view.offY + view.panY + portraitDrop * (1 - view.flat * 0.5);
        cam.ox = W / 2;
        cam.oy = H * PERSPECTIVE_ORIGIN_Y;
        cam.invP = (1 - view.flat) / PERSPECTIVE;
    }

    /*
     * 地図に貼る絵：大地の肌（tools/map/ground.py）と、結晶ひとつひとつの中に広がる宇宙（tools/map/cosmos.py）。
     * 届くまでは無しで描き、届いたら描き直す。
     */
    const ART = {};
    // 小さく描くところでは、前もって縮めておいた絵を使う（大きい絵を毎回縮めると重い）
    const shrink = (im, w) => { const c = document.createElement("canvas"); c.width = c.height = w; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, w, w); return c; };
    const sizes = (im) => { const a = shrink(im, 1024), b = shrink(a, 512), d = shrink(b, 256); return (px) => (px > 760 ? a : px > 330 ? b : d); };
    ["ground", "cosmos-fronz", "cosmos-misseo", "cosmos-eden", "cosmos-other", "galaxy-fronz", "galaxy-misseo", "souls", "deep", "galaxies", "rotten", "roots"].forEach((n) => {
        const im = new Image();
        im.decoding = "async";
        im.onload = () => {
            ART[n] = /^(cosmos-(fronz|misseo)|galaxy)/.test(n) ? sizes(im) : im;
            // 楽園：樹のうしろの、色の無い宇宙
            if (n === "cosmos-eden") UNIVERSE.eden.far = shrink(im, 512);
            // その他の世界：十二通りの宇宙を、一枚ずつに切り分ける
            if (n === "cosmos-other") {
                ART.cells = Array.from({ length: 12 }, (_, g) => {
                    const c = document.createElement("canvas"), w = im.naturalWidth / 4;
                    c.width = c.height = w;
                    c.getContext("2d").drawImage(im, (g % 4) * w, Math.floor(g / 4) * w, w, w, 0, 0, w, w);
                    return [c, shrink(c, 96), shrink(c, 40)];
                });
            }
            // 魂・外の闇・遠い銀河・腐った世界：横（縦）に並んだ絵を切り分ける
            const cut = (cols, rows, small) => Array.from({ length: cols * rows }, (_, i) => {
                const c = document.createElement("canvas"), w = im.naturalWidth / cols;
                c.width = c.height = w;
                c.getContext("2d").drawImage(im, (i % cols) * w, Math.floor(i / cols) * w, w, w, 0, 0, w, w);
                return small ? [c, shrink(c, small)] : c;
            });
            if (n === "souls") ART.souls = cut(3, 1, 80);
            if (n === "deep") ART.deep = cut(3, 1);
            if (n === "galaxies") ART.galaxies = cut(8, 1);
            if (n === "roots") {
                // 根の肌：三本ぶん。細い根や遠くには縮めたほうを使う
                const c = document.createElement("canvas"); c.width = 768; c.height = 192;
                c.getContext("2d").drawImage(im, 0, 0, 768, 192); ART.roots = [im, c];
            }
            if (n === "rotten") ART.rotten = cut(4, 2, 96);
            lastDraw = -Infinity; wake();
        };
        im.src = `../assets/images/map-${n}.webp`;
    });

    /* 3Dの点 → 画面上の点 [x, y, 手前ほど大きい奥行き, 遠近の倍率] */
    function P(x, y, z) {
        const x1 = x * cam.cs - y * cam.ss;
        const y1 = x * cam.ss + y * cam.cs;
        const y2 = y1 * cam.ct - z * cam.st;
        const z2 = y1 * cam.st + z * cam.ct;
        const X = x1 * cam.S + cam.tx;
        const Y = y2 * cam.S + cam.ty;
        const Z = z2 * cam.S;
        const f = 1 / (1 - Z * cam.invP);
        return [cam.ox + (X - cam.ox) * f, cam.oy + (Y - cam.oy) * f, Z, f];
    }

    const lw = (w, f) => Math.max(0.5, w * cam.S * f);


    /*
     * ======================================================
     * 状態（選択・明るさ・浮上）
     * ======================================================
     */

    const WORLD_KEYS = Object.keys(WORLD_DATA);

    // 各世界と、世界に属さない装飾（"_"）の明るさ・浮上
    const tone = {};
    [...WORLD_KEYS, "_"].forEach((k) => {
        tone[k] = { br: 1, lift: 0 };
    });

    const brOf = (k) => tone[k || "_"].br;
    const liftOf = (k) => (k ? tone[k].lift : 0);

    /*
     * 平面の眺めでは、真上から見ると重なってしまう大いなる世界を
     * 上下に離して並べる（上：フロンズ、中：楽園、下：ミスセオ）。
     */
    const FLAT_SPREAD = { fronz: -140, misseo: 140 };
    const spreadOf = (k) => (FLAT_SPREAD[k] || 0) * view.flat;

    let selectedWorld = null;
    let hoverKey = null;
    let edenHovered = false;

    const aura = { op: 0.42, scale: 0.68, rays: 0.25, dim: 1 };
    const ash = { k: 0 };   // 奈落を選んだときの、背景の灰白さ
    const heavens = { k: 0 };   // 七つの天界の輪の見え方

    function targetBr(k) {
        if (k === "eden" && (edenHovered || selectedWorld === "eden")) return 1.45;
        if (k !== "_" && k === hoverKey) return 1.55;
        if (!selectedWorld) return 1;
        return k === selectedWorld ? 1.35 : 0.42;
    }


    /*
     * ======================================================
     * 描画
     * ======================================================
     */

    let lite = false;
    // スマホでは、見た目が変わらない範囲で線と面の数を減らす（焼いた絵を貼る、隠れた面を描かない、線をまとめる）
    const slim = () => narrow || lite;
    let time = 0;
    const prims = [];   // 奥行きで並べ替えて描くもの
    const hits = [];    // 当たり判定（最後に描いたフレームのもの）

    function push(d, fn) {
        prims.push({ d, fn });
    }

    function pathPoly(pts, close = true) {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        if (close) ctx.closePath();
    }

    /*
     * 3Dの線を短い区間に分けて、それぞれを奥行きで並べる
     * （輪や柱が、世界の前後を正しく回り込むように）
     */
    const NO_DASH = [];

    function pushPolyline(pts3, closed, seg, style) {

        const pp = pts3.map((p) => P(p[0], p[1], p[2]));
        const n = pp.length;
        const count = closed ? n : n - 1;
        if (slim()) seg = seg >= 6 ? seg * 2 : Math.ceil(seg * 1.5);

        for (let i = 0; i < count; i += seg) {

            const end = Math.min(i + seg, count);
            let d = 0;
            let f = 0;

            for (let j = i; j <= end; j++) {
                d += pp[j % n][2];
                f += pp[j % n][3];
            }

            d /= end - i + 1;
            f /= end - i + 1;

            const mid = (i + end) / 2 / count;

            push(d, () => {
                ctx.beginPath();
                ctx.moveTo(pp[i][0], pp[i][1]);
                for (let j = i + 1; j <= end; j++) {
                    const q = pp[j % n];
                    ctx.lineTo(q[0], q[1]);
                }
                style(f, mid);
                ctx.stroke();
                ctx.setLineDash(NO_DASH);
            });
        }
    }

    /* 柔らかい光の線（太さのある光を、細い線の重ね描きで表す） */
    function glowLine(a, b, alphaA, alphaB, rgb, layers, br) {

        const f = (a[3] + b[3]) / 2;

        // グラデーションは一本だけ作り、層ごとの濃さは globalAlpha で変える
        const grad = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
        grad.addColorStop(0, rgba(rgb[0], rgb[1], rgb[2], alphaA, br));
        grad.addColorStop(1, rgba(rgb[0], rgb[1], rgb[2], alphaB, br));
        ctx.strokeStyle = grad;
        layers.forEach((layer) => {
            ctx.globalAlpha = clamp(layer.a, 0, 1);
            ctx.lineWidth = Math.max(0.6, layer.w * cam.S * f);
            ctx.beginPath();
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
            ctx.stroke();
        });
        ctx.globalAlpha = 1;

    }

    /* 縦に伸びる光を区間に分けて並べる。alphaAt(0..1) は下→上の濃さ */
    function pushBeam(x, y, zBottom, zTop, segs, alphaAt, rgb, layers, worldKey) {

        if (slim()) segs = Math.ceil(segs / 2);
        for (let i = 0; i < segs; i++) {
            const k0 = i / segs;
            const k1 = (i + 1) / segs;
            const a = P(x, y, zBottom + (zTop - zBottom) * k0);
            const b = P(x, y, zBottom + (zTop - zBottom) * k1);
            push((a[2] + b[2]) / 2, () =>
                glowLine(a, b, alphaAt(k0), alphaAt(k1), rgb, layers, brOf(worldKey))
            );
        }

    }

    function convexHull(points) {
        const pts = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const crossZ = (o, a, b) =>
            (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lower = [];
        for (const p of pts) {
            while (lower.length >= 2 && crossZ(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
            lower.push(p);
        }
        const upper = [];
        for (let i = pts.length - 1; i >= 0; i--) {
            const p = pts[i];
            while (upper.length >= 2 && crossZ(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
            upper.push(p);
        }
        upper.pop();
        lower.pop();
        return lower.concat(upper);
    }

    /* ---------- 結晶 ---------- */

    function drawCrystal(c, sorted) {

        const lift = liftOf(c.world);
        const [bx, by0, bz] = c.pos;
        const by = by0 + spreadOf(c.world);
        const br = () => brOf(c.world);

        const hull = convexHull(c.hull.map((p) => P(bx + p[0], by + p[1], bz + p[2] + lift)));
        const center = P(bx, by, bz + lift);

        // 内側の宇宙を貼る大きさ・向き（どの面から覗いても同じ一つの宇宙に見えるよう、
        // 面ごとではなく結晶全体の画面上の大きさに合わせる）
        let uni = null;
        if (c.universe) {
            let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
            hull.forEach(([x, y]) => {
                x0 = Math.min(x0, x); x1 = Math.max(x1, x);
                y0 = Math.min(y0, y); y1 = Math.max(y1, y);
            });
            const mid = P(bx, by, bz + lift + c.centerZ);
            uni = {
                x: mid[0], y: mid[1],
                size: Math.max(x1 - x0, y1 - y0) * 1.5,
                // 宇宙はゆっくり巡り、視点を回すと少し遅れてついてくる
                rot: (reduceMotion ? 0 : time * 0.012) + rad(view.spin) * 0.45
            };
        }

        const drawUniverse = (alpha, farOnly = false) => {
            ctx.save();
            ctx.clip();
            ctx.translate(uni.x, uni.y);
            ctx.globalAlpha = clamp(alpha, 0, 1);
            if (c.universe.far) {
                // 遠い層はゆっくり、近い層は視点に合わせて大きくずれる（奥行き）
                const fs = uni.size * 1.35;
                ctx.save();
                ctx.rotate(uni.rot * 0.5);
                ctx.drawImage(c.universe.far, -fs / 2, -fs / 2, fs, fs);
                ctx.restore();
                if (!farOnly) {
                    const ns = uni.size * 1.1;
                    const shift = (view.tilt - 60) * 0.004 * uni.size;
                    ctx.rotate(uni.rot * 1.6);
                    ctx.drawImage(c.universe.near, -ns / 2, -ns / 2 + shift, ns, ns);
                }
            } else {
                ctx.rotate(uni.rot);
                ctx.drawImage(c.universe, -uni.size / 2, -uni.size / 2, uni.size, uni.size);
            }
            ctx.restore();
        };

        /*
         * 大いなる世界の結晶は、宇宙をのぞく窓。
         *   果ての星雲 … 限りなく遠いので、結晶に貼りつかず、視点を回したぶんだけ横へ流れる
         *   銀河       … 結晶の真ん中に浮かぶ、本物の3Dの円盤。光の柱がその芯を貫く
         *   手前の星   … inner（下で描く）
         * 奥の面より後ろに一度だけ描き、面は縁と照り返しだけにする
         */
        const deep = ART[`cosmos-${c.world}`] && ART[`galaxy-${c.world}`] && !c.glass && !c.below;
        if (deep) {
            const far = ART[`cosmos-${c.world}`](uni.size * dpr), disc = ART[`galaxy-${c.world}`](uni.size * dpr);
            const zc = bz + lift + c.centerZ;
            const drawDeep = () => {
                const b = br(), T = uni.size * 1.02, u = -(view.spin / 360 + (reduceMotion ? 0 : time * 0.0006)) * 2 * T, v = (view.tilt - 60) * 0.006 * T;
                ctx.save();
                pathPoly(hull); ctx.clip();
                ctx.globalAlpha = clamp(b, 0, 1);
                // 絵は上下左右がつながっているので、流れたぶんだけ敷き直す
                const ox = uni.x - T / 2 + (((u % T) + T) % T), oy = uni.y - T / 2 + (((v % T) + T) % T);
                const hx = hull.map((q) => q[0]), hy = hull.map((q) => q[1]), L0 = Math.min(...hx), R0 = Math.max(...hx), T0 = Math.min(...hy), B0 = Math.max(...hy);
                for (let ix = -1; ix <= 1; ix++) for (let iy = -1; iy <= 1; iy++) if (ox + ix * T < R0 && ox + (ix + 1) * T > L0 && oy + iy * T < B0 && oy + (iy + 1) * T > T0) ctx.drawImage(far, ox + ix * T, oy + iy * T, T + 0.5, T + 0.5);
                // 円盤：中心と、二つの向きの先を画面に映して傾ける
                ctx.globalCompositeOperation = "lighter";
                const spin = (reduceMotion ? 0 : time * 0.02) + c.galaxy.turn, r = c.galaxy.r, lean = c.galaxy.lean;
                const at = (a) => [bx + Math.cos(a) * r, by + Math.sin(a) * r, zc + Math.cos(a - 0.6) * r * lean];
                const o = P(bx, by, zc), e1 = P(...at(spin)), e2 = P(...at(spin + Math.PI / 2));
                const calm = 1 - 0.65 * Math.abs(cam.ct) ** 3;   // 真上から見ると円盤が正面を向くので、芯をおさえる
                const glow = (k, al) => { const g = uni.size * k; al *= calm; ctx.globalAlpha = clamp(al * b, 0, 1); ctx.drawImage(c.galaxy.glow, o[0] - g / 2, o[1] - g / 2, g, g); };
                glow(0.5, c.galaxy.core * 0.6 * (b > 1.05 ? 0.6 : 1));
                ctx.save();
                ctx.transform(e1[0] - o[0], e1[1] - o[1], e2[0] - o[0], e2[1] - o[1], o[0], o[1]);
                ctx.globalAlpha = clamp(1.0 * b, 0, 1);
                ctx.drawImage(disc, -1, -1, 2, 2);
                if (b > 1.05) { ctx.globalAlpha = clamp((b - 1) * 0.35, 0, 0.3); ctx.drawImage(disc, -1, -1, 2, 2); }
                ctx.restore();
                glow(0.13, c.galaxy.core * (b > 1.05 ? 0.35 : 0.75));
                ctx.restore();
            };
            let dMin = Infinity;
            c.faces.forEach((face) => face.pts.forEach((p) => { dMin = Math.min(dMin, P(bx + p[0], by + p[1], bz + p[2] + lift)[2]); }));
            if (sorted) push(dMin - 1, drawDeep); else drawDeep();
        }

        // 中に樹を抱くガラスの結晶は、奥の面を必ず樹の後ろ、手前の面を必ず前に描く
        // （面の重心だけで並べると、見る角度によって奥の面が樹を塗りつぶしてしまう）
        const coreD = c.glass ? P(bx, by, bz + lift + c.centerZ)[2] : 0;

        c.faces.forEach((face) => {

            const pp = face.pts.map((p) => P(bx + p[0], by + p[1], bz + p[2] + lift));
            let d = (pp[0][2] + pp[1][2] + pp[2][2]) / 3;
            if (c.glass) {
                const ar =
                    (pp[1][0] - pp[0][0]) * (pp[2][1] - pp[0][1]) -
                    (pp[1][1] - pp[0][1]) * (pp[2][0] - pp[0][0]);
                d = ar > 0 ? Math.max(d, coreD + 0.5) : Math.min(d, coreD - 0.5);
            }
            const f = (pp[0][3] + pp[1][3] + pp[2][3]) / 3;

            const draw = () => {
                const b = br();
                const [r, g, bl] = face.rgb;
                pathPoly(pp);

                if (!uni) {
                    let fa = c.alpha;
                    if (c.glass) {
                        const ar =
                            (pp[1][0] - pp[0][0]) * (pp[2][1] - pp[0][1]) -
                            (pp[1][1] - pp[0][1]) * (pp[2][0] - pp[0][0]);
                        if (ar > 0) fa *= 0.32;
                    }
                    ctx.fillStyle = rgba(r, g, bl, fa, b);
                    ctx.fill();
                    ctx.strokeStyle = rgba(c.edgeRgb[0], c.edgeRgb[1], c.edgeRgb[2], c.edge, b);
                    ctx.lineWidth = lw(1, f);
                    ctx.stroke();
                    return;
                }

                // 画面上での向き：こちらを向いた面か、奥の面か
                const area =
                    (pp[1][0] - pp[0][0]) * (pp[2][1] - pp[0][1]) -
                    (pp[1][1] - pp[0][1]) * (pp[2][0] - pp[0][0]);

                if (deep) {
                    // 面は色を塗らず、縁の光と、斜めの照り返しだけ（中の宇宙を隠さない）
                    const back = area <= 0;
                    const [e0, e1, tip] = pp, mx = (e0[0] + e1[0]) / 2, my = (e0[1] + e1[1]) / 2;
                    if (!back) {
                        const lum = (face.rgb[0] + face.rgb[1] + face.rgb[2]) / 765;
                        const g1 = ctx.createLinearGradient(tip[0], tip[1], mx, my);
                        g1.addColorStop(0, rgba(c.edgeRgb[0], c.edgeRgb[1], c.edgeRgb[2], 0.02 + 0.08 * lum * lum, b));
                        g1.addColorStop(0.55, rgba(c.edgeRgb[0], c.edgeRgb[1], c.edgeRgb[2], 0, b));
                        g1.addColorStop(1, rgba(r, g, bl, 0.1 + 0.12 * lum, b));
                        ctx.fillStyle = g1;
                        ctx.fill();
                    }
                    ctx.strokeStyle = rgba(c.edgeRgb[0], c.edgeRgb[1], c.edgeRgb[2], c.edge * (back ? 0.22 : 0.95), b);
                    ctx.lineWidth = lw(back ? 0.7 : 1.1, f);
                    ctx.stroke();
                    return;
                }

                if (area <= 0) {
                    // 奥の面：ここに宇宙の果てが映る
                    drawUniverse(0.95 * Math.min(b, 1.25));
                    pathPoly(pp);
                    ctx.fillStyle = rgba(r, g, bl, c.tintBack, b);
                    ctx.fill();
                    ctx.strokeStyle = rgba(c.edgeRgb[0], c.edgeRgb[1], c.edgeRgb[2], c.edge * 0.35, b);
                    ctx.lineWidth = lw(0.8, f);
                    ctx.stroke();
                } else {
                    // 手前の面：うすいガラス越しに、中の宇宙が透けて見える
                    // ガラスの結晶は、真上・真下から覗き込むほど手前の面を透かす（中の形を見せる）
                    const see = c.glass ? 1 - 0.75 * Math.abs(cam.ct) : 1;
                    drawUniverse(0.22 * see * Math.min(b, 1.25), true);
                    pathPoly(pp);
                    ctx.fillStyle = rgba(r, g, bl, c.tintFront * see, b);
                    ctx.fill();
                    ctx.strokeStyle = rgba(c.edgeRgb[0], c.edgeRgb[1], c.edgeRgb[2], c.edge, b);
                    ctx.lineWidth = lw(1, f);
                    ctx.stroke();
                }
            };

            if (sorted) push(d, draw);
            else draw();

        });

        // 結晶の中に浮かぶ星（奥の面と手前の面のあいだに描かれる）
        if (sorted && c.inner.length && !(lite && coarse)) {
            c.inner.forEach((s) => {
                const q = P(bx + s.p[0], by + s.p[1], bz + s.p[2] + lift);
                push(q[2], () => {
                    const b = Math.min(br(), 1.4);
                    const tw = reduceMotion ? 0.8 : 0.55 + 0.45 * Math.sin(time * s.tw + s.ph);
                    const sz = Math.max(0.7, s.size * cam.S * q[3]);
                    ctx.globalAlpha = clamp(s.a * tw * b, 0, 1);
                    if (s.size > 2) {
                        const g = sz * 5;
                        ctx.drawImage(STAR_GLOW, q[0] - g / 2, q[1] - g / 2, g, g);
                    }
                    ctx.fillStyle = rgbStr(s.rgb);
                    ctx.fillRect(q[0] - sz / 2, q[1] - sz / 2, sz, sz);
                    ctx.globalAlpha = 1;
                });
            });
        }

        hits.push({ world: c.world, kind: "poly", pts: hull, d: center[2] });

    }

    /* ---------- 小さな結晶（正面を向く絵） ---------- */

    /* 小さな結晶ひとつ。g2d の (x, y) を中心に描く。res は画素の細かさ */
    function paintGem(g2d, s, x, y, hw, hh, mid, k, b, res) {
            const [r, g, bl] = s.rgb;
            // 小さな結晶の中にも、それぞれの宇宙が広がっている
            const cosmos = s.group !== undefined && ART.cells ? ART.cells[s.group][hh * res > 62 ? 0 : hh * res > 26 ? 1 : 2] : s.universe;
            if (cosmos && hh > 2.2) {
                g2d.save();
                g2d.beginPath();
                g2d.moveTo(x, y - hh);
                g2d.lineTo(x + hw, y);
                g2d.lineTo(x, y + hh);
                g2d.lineTo(x - hw, y);
                g2d.closePath();
                g2d.clip();
                g2d.translate(x, y);
                g2d.rotate((reduceMotion ? 0 : time * 0.02) + s.spinPhase + rad(view.spin) * 0.45);
                g2d.globalAlpha = clamp(0.95 * Math.min(b, 1.3), 0, 1);
                const us = Math.max(hw, hh) * 2.15;
                g2d.drawImage(cosmos, -us / 2, -us / 2, us, us);
                g2d.restore();
            }

            const facetAlpha = s.universe ? s.alpha * 0.2 : s.alpha;

            g2d.lineWidth = Math.max(0.5, k);
            const er = s.edgeRgb || [255, 255, 255];
            g2d.strokeStyle = rgba(er[0], er[1], er[2], s.edge, b);
            g2d.lineJoin = "round";

            [
                [[0, -hh], [-hw, 0], [0, mid], 1],
                [[0, -hh], [hw, 0], [0, mid], 0.78],
                [[-hw, 0], [0, mid], [0, hh], 0.55],
                [[hw, 0], [0, mid], [0, hh], 0.4]
            ].forEach(([p0, p1, p2, kk]) => {
                g2d.beginPath();
                g2d.moveTo(x + p0[0], y + p0[1]);
                g2d.lineTo(x + p1[0], y + p1[1]);
                g2d.lineTo(x + p2[0], y + p2[1]);
                g2d.closePath();
                g2d.fillStyle = rgba(r * kk, g * kk, bl * kk, facetAlpha, b);
                g2d.fill();
                g2d.stroke();
            });

    }

    // 大きさごとに焼いておいた結晶。中の宇宙が少し巡るたびに、順番に焼き直す
    let bakes = 0;
    function bakedGem(s, hh, hw, mid, k) {
        const px = hh * dpr, size = px < 14 ? 14 : px < 24 ? 24 : px < 44 ? 44 : px < 80 ? 80 : 0;
        if (!size) return null;
        const turn = (reduceMotion ? 0 : time * 0.02) + rad(view.spin) * 0.45, art = !!ART.cells;
        let e = s.baked;
        if (!e || e.size !== size || e.art !== art || (Math.abs(e.turn - turn) > 0.09 && bakes < 2)) {
            bakes++;
            const f = size / hh, m = 3;
            e = s.baked = Object.assign(e || { c: document.createElement("canvas") }, { size, art, turn, half: size + m });
            e.wide = Math.ceil(hw * f) + m;
            e.c.width = e.wide * 2; e.c.height = e.half * 2;
            const g = e.c.getContext("2d");
            paintGem(g, s, e.wide, e.half, hw * f, size, mid * f, k * f, 1, 1);
        }
        return e;
    }

    function drawSprite(s) {

        const lift = liftOf(s.world);
        const q = P(s.pos[0], s.pos[1], s.pos[2] + lift);
        const k = cam.S * q[3];
        const hw = (s.w / 2) * k;
        const hh = (s.h / 2) * k;
        const mid = s.h * 0.08 * k;

        push(q[2], () => {

            const b = brOf(s.world);
            const x = q[0];
            const y = q[1];

            const e = slim() ? bakedGem(s, hh, hw, mid, k) : null;
            if (e) {
                const f = hh / e.size, w = e.wide * f, h = e.half * f;
                ctx.globalAlpha = clamp(b, 0, 1);
                ctx.drawImage(e.c, x - w, y - h, w * 2, h * 2);
                if (b > 1.04) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = clamp((b - 1) * 0.8, 0, 1); ctx.drawImage(e.c, x - w, y - h, w * 2, h * 2); ctx.globalCompositeOperation = "source-over"; }
                ctx.globalAlpha = 1;
            } else paintGem(ctx, s, x, y, hw, hh, mid, k, b, dpr);

        });

        hits.push({
            world: s.world, kind: "circle",
            x: q[0], y: q[1], r: Math.max(9, Math.max(hw, hh) * 1.05), d: q[2]
        });

    }

    /* ---------- 十二使徒の杭 ---------- */

    function pushApostle(ap, above) {

        const lift = liftOf("alias");

        ap.faces.forEach((face) => {
            if (face.above !== above) return;
            // まっすぐ立つ面のうち、向こうを向いているものは、手前の面に隠れて見えない
            if (face.stand === undefined) {
                const m = face.pts.reduce((o, p) => [o[0] + p[0] / face.pts.length, o[1] + p[1] / face.pts.length], [0, 0]);
                const up = face.pts.length === 4 && face.pts.every((p) => face.pts.filter((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < 0.01).length === 2);
                face.stand = up ? [m[0] - ap.x, m[1] - ap.y] : null;
            }
            if (slim() && face.stand && (face.stand[0] * cam.ss + face.stand[1] * cam.cs) * cam.st < 0) return;
            const pp = face.pts.map((p) => P(p[0], p[1], p[2] + lift));
            let d = 0;
            let f = 0;
            pp.forEach((q) => { d += q[2]; f += q[3]; });
            d /= pp.length;
            f /= pp.length;
            push(d, () => {
                const br = brOf("alias");
                const [r, g, b] = ap.rgb;
                const k = face.lit;
                pathPoly(pp);
                // エイリアスのページと同じ姿：暗い鉄の杭に、頂の灯りが上から色を落とす
                let y0 = Infinity;
                let y1 = -Infinity;
                pp.forEach((q) => { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
                const up = above ? 0.95 : 0.3;
                const g2 = ctx.createLinearGradient(0, y0, 0, y1 + 0.1);
                g2.addColorStop(0, rgba(r * k * up + 12, g * k * up + 12, b * k * up + 14, 0.98, br));
                g2.addColorStop(0.45, rgba(r * k * 0.34 + 10, g * k * 0.34 + 10, b * k * 0.34 + 13, 0.98, br));
                g2.addColorStop(1, rgba(r * k * 0.1 + 8, g * k * 0.1 + 8, b * k * 0.1 + 12, 0.98, br));
                ctx.fillStyle = g2;
                ctx.fill();
                ctx.strokeStyle = rgba(r, g, b, 0.42, br);
                ctx.lineWidth = lw(0.9, f);
                ctx.stroke();
            });
        });

        if (above) {
            // 頂に灯る、その使徒の色の光
            const q = P(ap.x, ap.y, ap.zCap + lift);
            push(q[2] + 0.5, () => {
                const br = brOf("alias");
                const breathe = reduceMotion ? 0.8 : 0.65 + 0.35 * Math.sin(time * 0.9 + ap.x * 0.01);
                const size = 74 * cam.S * q[3];
                ctx.globalAlpha = clamp(breathe * Math.min(br, 1.3), 0, 1);
                ctx.drawImage(ap.glow, q[0] - size / 2, q[1] - size / 2, size, size);
                ctx.globalAlpha = 1;
            });
            const hull = convexHull([
                ...ap.corners.map((c) => P(c[0], c[1], L.aliasZ + lift)),
                ...ap.corners.map((c) => P(c[0], c[1], ap.zTop + lift)),
                P(ap.x, ap.y, ap.zCap + lift)
            ]);
            hits.push({ world: "alias", kind: "poly", pts: hull, d: q[2] });
        }

    }

    /* ---------- 刹那の奈落：逆さに映った、もう一つの龍の世界（大地の下：最初に描く） ---------- */

    function drawAbyss(fromBelow = false) {

        const lift = liftOf("abyss");
        const br = brOf("abyss");
        const before = prims.length;

        // 奈落の目（楽園の写しの位置）のまわり
        const coreZ = mz(L.edenZ) + lift;
        const c = P(0, 0, coreZ);

        // 心臓の鼓動のように、二度ずつ脈打つ（とく、とく……）
        const beatAt = (t) => {
            const u = t % 1.7;
            return Math.exp(-((u - 0.1) ** 2) / 0.003) + 0.6 * Math.exp(-((u - 0.36) ** 2) / 0.004);
        };

        const drawGlow = () => {
            // まず闇で、まわりの星を飲み込む
            const voidSize = 980 * cam.S * c[3];
            ctx.globalAlpha = clamp((fromBelow ? 0.3 : 0.95) * Math.min(br, 1), 0, 1);   // 下から見るときは、裏の魔法陣を隠さない
            ctx.drawImage(ABYSS_VOID, c[0] - voidSize / 2, c[1] - voidSize / 2, voidSize, voidSize);
            // 滲む血のような光
            const flicker = 0.85 + 0.15 * Math.sin(time * 7.3) * Math.sin(time * 2.1);
            const pulse = reduceMotion ? 0.6 : (0.42 + 0.42 * beatAt(time)) * flicker;
            const glowSize = 520 * cam.S * c[3];
            ctx.globalAlpha = clamp(pulse * Math.min(br, 1.3), 0, 1);
            ctx.drawImage(ABYSS_GLOW, c[0] - glowSize / 2, c[1] - glowSize / 2, glowSize, glowSize);
            ctx.globalAlpha = 1;
        };

        // 逆さの天蓋：奈落の大地から下へ。ところどころ途切れた、崩れかけの輪
        const domeHeight = L.edenZ - L.aliasZ - 40;
        const plateZ = mz(L.aliasZ) + lift;
        const drawPlate = () => drawAbyssPlate(plateZ, br);
        /*
         * 目の開き具合（0：閉じている 〜 1：開いている）。
         * 大きな目はときどき瞬き、小さな目は開いたり閉じたりを繰り返す。
         */
        const gaze = hoverKey || selectedWorld, envy = gaze && gaze !== "abyss" && gaze !== "alias";
        const openOf = (eye) => {
            if (reduceMotion) return eye.core ? 1 : eye.wake > 0.6 ? 1 : 0;
            // 美しい上の世界に触れているあいだ、すべての目が見開いて、それを見上げる
            if (envy) return 1;
            const t = (time + eye.phase) % eye.period;
            const u = t / eye.period;
            const ease = (x) => clamp(x, 0, 1) ** 0.6;
            let open = eye.core ? 1 : ease(Math.min(t / 0.7, (eye.wake * eye.period - t) / 0.5));
            if (!eye.core && u > eye.wake) open = 0;
            // 瞬き（約0.22秒）
            const blinkAt = eye.period * (eye.core ? 0.5 : eye.wake * 0.55);
            const d = Math.abs(t - blinkAt);
            if (d < 0.11) open *= d / 0.11;
            return open;
        };

        abyssEyes.forEach((eye) => {
            const q = P(eye.pos[0], eye.pos[1], eye.pos[2] + lift);
            const w = eye.size * cam.S * q[3];
            hits.push({ world: "abyss", kind: "circle", x: q[0], y: q[1], r: Math.max(10, w * 0.45), d: q[2] });
            push(q[2], () => {
                if (!EYE.img) return;
                const open = openOf(eye);
                const b = Math.min(brOf("abyss"), 1.3);
                // 目の奥からの、にじんだ赤
                const gs = w * (eye.core ? 2.4 : 2);
                ctx.globalAlpha = clamp((0.12 + 0.28 * open) * b, 0, 1);
                ctx.drawImage(ABYSS_GLOW, q[0] - gs / 2, q[1] - gs / 2, gs, gs);
                if (open < 0.04) {
                    // 閉じた目：細い赤い裂け目だけが残る
                    ctx.globalAlpha = clamp(0.5 * b, 0, 1);
                    ctx.strokeStyle = "rgba(150,20,24,1)";
                    ctx.lineWidth = Math.max(0.6, w * 0.025);
                    ctx.beginPath();
                    ctx.moveTo(q[0] - w * 0.42, q[1]);
                    ctx.quadraticCurveTo(q[0], q[1] + w * 0.06, q[0] + w * 0.42, q[1]);
                    ctx.stroke();
                } else {
                    const h = w * EYE.ratio * open;
                    // 闇に溶けるように、少し沈ませて描く
                    ctx.globalAlpha = clamp((eye.core ? 0.82 : 0.7) * b, 0, 1);
                    ctx.drawImage(EYE.img, q[0] - w / 2, q[1] - h / 2, w, h);
                }
                ctx.globalAlpha = 1;
            });
        });

        // 腐った根と、触手
        // 赤い縁取り → 黒い芯、の二度描きで、闇の中に輪郭だけを浮かせる。
        // 線は太さの段ごとに一筆でまとめて描く（線ごとに描くと重い）
        const EDGE = rgba(100, 12, 16, 0.4, brOf("abyss"));
        const CORE = "rgba(3,1,2,1)";

        const strokeGroups = (groups, f) => {
            for (let pass = 0; pass < 2; pass++) {
                ctx.strokeStyle = pass === 0 ? EDGE : CORE;
                for (let g = 0; g < groups.length; g++) {
                    const grp = groups[g];
                    ctx.lineWidth = Math.max(0.6, grp.w * cam.S * f + (pass === 0 ? 1.6 : 0));
                    ctx.beginPath();
                    const pts = grp.pts;
                    if (grp.strip) {
                        ctx.moveTo(pts[0][0], pts[0][1]);
                        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
                    } else {
                        for (let i = 0; i < pts.length; i += 2) {
                            ctx.moveTo(pts[i][0], pts[i][1]);
                            ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
                        }
                    }
                    ctx.stroke();
                }
            }
        };

        // 上から見ているあいだ、大地の円盤にすっかり隠れるものは描かない
        const dc = P(0, 0, L.aliasZ), da = L.aliasRadius * 0.93 * cam.S * dc[3], db = da * cam.ct;
        const hidden = (p) => cam.ct > 0.15 && ((p[0] - dc[0]) / da) ** 2 + ((p[1] - dc[1]) / db) ** 2 < 0.9;

        // 腐った根：黒茶に変わり、皮がむけ、黴が斑に浮く。肌の絵を、節ごとに向きを変えて貼る
        // 奥と手前の二枚に分けて描きためておき、見え方が半画素ほど動いたときだけ描き直す
        const paintRoots = (g, list, x0, y0) => {
                    const base = (a, b2, c2, d, e, f) => g.setTransform(a * dpr, b2 * dpr, c2 * dpr, d * dpr, (e - x0) * dpr, (f - y0) * dpr);
                    g.lineCap = g.lineJoin = "round";
                    list.forEach(({ root, q, n, k0, k1, mid }) => {
                        const near = clamp(0.66 + (mid - c[2]) / (850 * cam.S), 0.22, 1);       // 奥の根ほど闇に沈む
                        const big = root.w[k0] * cam.S * q[k0][3] * dpr > 34, im = ART.roots[big ? 0 : 1], f = big ? 2 : 1, sw = 32;
                        const rw = root.w[k0] * cam.S * q[k0][3], hop = !slim() || rw > 18 || ash.k > 0.3 ? 1 : rw > 6 ? 2 : 3;       // スマホでは、細い根ほど節をまとめて貼る
                        for (let k = k0; k < k1; k += hop) {
                            const a = q[k], b2 = q[Math.min(k1, k + hop)], dx = b2[0] - a[0], dy = b2[1] - a[1], l = Math.hypot(dx, dy) || 1;
                            const w = (root.w[k] + root.w[k + 1]) * 0.5 * cam.S * a[3] * 1.45, over = Math.min(w * 0.22, 7);
                            if (w < 0.6 || (hidden(a) && hidden(b2))) continue;
                            // 付け根は、大地の闇から溶け出すように
                            g.globalAlpha = n > 10 ? [0.16, 0.42, 0.75][k] ?? 1 : k ? 1 : 0.7;
                            base(dx / l, dy / l, -dy / l, dx / l, a[0], a[1]);
                            g.drawImage(im, ((k + root.off * 10) * sw % 700) * f, root.skin * 64 * f, sw * f, 64 * f, -over, -w / 2, l + over * 2, w);
                        }
                        const shade = 1 - near * Math.min(1, 0.45 + 0.55 * brOf("abyss"));
                        if (shade > 0.04) {
                            base(1, 0, 0, 1, 0, 0);
                            g.globalAlpha = 1;
                            g.beginPath();
                            for (let k = k0; k <= k1; k++) if (k === k0) g.moveTo(q[k][0], q[k][1]); else g.lineTo(q[k][0], q[k][1]);
                            g.strokeStyle = rgba(3, 2, 2, shade * 0.85);
                            g.lineWidth = root.w[(k0 + k1) >> 1] * cam.S * q[k0][3] * 1.02;
                            g.stroke();
                        }
                    });
        };
        if (ART.roots) {
            const R = rootLayers, ab = brOf("abyss");
            const mark = [[470, 0, plateZ], [0, 470, plateZ], [-470, 0, plateZ], [0, 0, coreZ]].flatMap((p) => P(p[0], p[1], p[2]).slice(0, 2));
            // 視点が動き続けているときは、紙に描きためず、そのまま描く（紙の受け渡しのほうが重い）
            const direct = slim() || R.run > 1;
            const moved = direct || !R.mark || R.w !== W || R.h !== H || R.im !== ART.roots || Math.abs(R.ab - ab) > 0.04 || mark.some((v, i) => Math.abs(v - R.mark[i]) > 0.8);
            const shifted = !R.mark || mark.some((v, i) => Math.abs(v - R.mark[i]) > 0.8);
            R.run = shifted ? (R.run || 0) + 1 : 0;
            if (moved) {
                Object.assign(R, { mark, w: W, h: H, im: ART.roots, ab });
                const parts = [];
                rotRoots.forEach((root, ri) => {
                    if (lite && root.pts.length < 10 && ri % 2) return;
                    const q = root.pts.map((p) => P(p[0], p[1], p[2] + lift)), n = q.length;
                    // 太い根は途中で二つに分けて、奥行きの前後を正しく重ねる
                    (n > 10 ? [[0, n >> 1], [n >> 1, n - 1]] : [[0, n - 1]]).forEach(([k0, k1]) => { if (!(hidden(q[k0]) && hidden(q[k1]) && hidden(q[(k0 + k1) >> 1]))) parts.push({ root, q, n, k0, k1, mid: q[(k0 + k1) >> 1][2] }); });
                });
                parts.sort((a, b2) => a.mid - b2.mid);
                [parts.slice(0, parts.length >> 1), parts.slice(parts.length >> 1)].forEach((list, li) => {
                    const layer = R.list[li];
                    // 画面に入っている分だけの大きさにする
                    let x0 = W, y0 = H, x1 = 0, y1 = 0;
                    list.forEach((t) => { for (let k = t.k0; k <= t.k1; k++) { const p = t.q[k], w = t.root.w[k] * cam.S * p[3] + 8; x0 = Math.min(x0, p[0] - w); x1 = Math.max(x1, p[0] + w); y0 = Math.min(y0, p[1] - w); y1 = Math.max(y1, p[1] + w); } });
                    x0 = Math.floor(Math.max(0, x0)); y0 = Math.floor(Math.max(0, y0)); x1 = Math.ceil(Math.min(W, x1)); y1 = Math.ceil(Math.min(H, y1));
                    layer.box = x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
                    if (!layer.box || !list.length) { layer.box = null; return; }
                    layer.mid = list[list.length >> 1].mid;
                    if (direct) { x0 = y0 = 0; layer.box = null; push(layer.mid, () => { ctx.save(); paintRoots(ctx, list, 0, 0); ctx.restore(); }); R.mark = shifted ? mark : R.mark; return; }
                    const cv = layer.cv, g = cv.getContext("2d"), cw = Math.ceil((x1 - x0) * dpr), ch = Math.ceil((y1 - y0) * dpr);
                    if (cv.width < cw || cv.height < ch || cv.width > cw * 1.6 || cv.height > ch * 1.6) { cv.width = Math.ceil(cw * 1.15); cv.height = Math.ceil(ch * 1.15); }
                    g.setTransform(1, 0, 0, 1, 0, 0);
                    g.clearRect(0, 0, cv.width, cv.height);
                    paintRoots(g, list, x0, y0);
                });
            }
            R.list.forEach((layer) => {
                if (!layer.box) return;
                push(layer.mid, () => {
                    const [x, y, w, h] = layer.box;
                    ctx.globalAlpha = 1;
                    ctx.drawImage(layer.cv, 0, 0, w * dpr, h * dpr, x, y, w, h);
                });
            });
        }

        // 白い菌糸：根のあいだに、くもの巣のように張る
        if (!lite) {
            const webs = rotWebs.map((w) => w.map((p) => P(p[0], p[1], p[2] + lift)));
            push(c[2] - 40 * cam.S, () => {
                ctx.beginPath();
                webs.forEach((w) => w.forEach((p, k) => { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }));
                ctx.strokeStyle = rgba(176, 166, 138, 0.17, brOf("abyss"));
                ctx.lineWidth = Math.max(0.5, 0.8 * cam.S);
                ctx.stroke();
            });
        }

        // 根に生った、汚れた世界。重く、ゆっくり揺れる
        rotWorlds.forEach((w, i) => {
            if (lite && i % 2) return;
            const q = P(w.pos[0], w.pos[1], w.pos[2] + lift), sz = w.size * cam.S * q[3];
            if (hidden([q[0], q[1] + sz * 0.8])) return;
            hits.push({ world: "abyss", kind: "circle", x: q[0], y: q[1] + sz * 0.35, r: Math.max(8, sz * 0.32), d: q[2] });
            push(q[2] + 2, () => {
                if (!ART.rotten) return;
                const b = Math.min(brOf("abyss"), 1.3), sway = reduceMotion ? 0 : 0.07 * Math.sin(time * 0.5 + w.ph);
                ctx.save();
                ctx.translate(q[0], q[1]);
                ctx.rotate(sway);
                if (w.flip) ctx.scale(-1, 1);
                // 下から見上げるときも、根から垂れて見えるように縦だけ少し縮める
                ctx.scale(1, 0.7 + 0.3 * Math.abs(cam.st));
                ctx.globalAlpha = clamp(0.4 + 0.6 * b, 0, 1);
                ctx.drawImage(ART.rotten[w.img][sz * dpr > 110 ? 0 : 1], -sz / 2, -sz * 0.1, sz, sz);
                ctx.restore();
                ctx.globalAlpha = 1;
            });
        });

        // 触手：根元は太く、先へいくほど細く、ゆっくりうねる（太さは三段）
        const SEG = 12;
        tentacles.forEach((tn, ti) => {
            if (lite && ti % 2) return;
            const t = reduceMotion ? 0 : time * tn.speed;
            const cs = Math.cos(tn.ang);
            const sn = Math.sin(tn.ang);
            const pts = [];
            let d = 0;
            for (let k = 0; k <= SEG; k++) {
                const u = k / SEG;
                const wave = Math.sin(u * 5 - t * 2 + tn.phase) * tn.amp * u ** 1.4;
                const coil = Math.cos(u * 4 - t * 1.4 + tn.phase) * tn.amp * 0.6 * u ** 1.8 * tn.curl;
                const q = P(
                    tn.root[0] + cs * wave - sn * coil,
                    tn.root[1] + sn * wave + cs * coil,
                    tn.root[2] + lift - tn.len * u
                );
                pts.push(q);
                d += q[2];
            }
            const groups = [
                { w: tn.w, strip: true, pts: pts.slice(0, 5) },
                { w: tn.w * 0.55, strip: true, pts: pts.slice(4, 9) },
                { w: tn.w * 0.22, strip: true, pts: pts.slice(8) }
            ];
            push(d / pts.length, () => strokeGroups(groups, pts[0][3]));
        });

        // 幹：楽園から降りてきた光の柱は、大地を貫き、奈落の側では闇の幹となって核へ届く
        // （龍の世界は、楽園と奈落が中心でつながった一本の大樹）
        pushBeam(
            0, 0, coreZ + 40, L.aliasZ - L.aliasThickness, 26,
            (k) => 0.35 + 0.65 * k,
            [120, 70, 74],
            [{ w: 18, a: 0.06 }, { w: 7, a: 0.16 }, { w: 2, a: 0.5 }],
            "abyss"
        );

        // 核：いちばん大きく腐った世界。根がからみ、破れ目から大きな目が開く
        push(c[2] - 6, () => {
            if (!ART.rotten) return;
            const s0 = 250 * cam.S * c[3], b = Math.min(brOf("abyss"), 1.3);
            ctx.globalAlpha = clamp(0.5 + 0.5 * b, 0, 1);
            ctx.drawImage(ART.rotten[6][0], c[0] - s0 / 2, c[1] - s0 * 0.555, s0, s0);
            ctx.globalAlpha = 1;
        });
        // 使徒の杭の切っ先
        apostles.forEach((ap) => pushApostle(ap, false));

        // 奈落の穴：核の下、渦を巻いて狭まる漏斗（まとめて一度に描く）
        {
            const top = coreZ - 60;
            const depth = 150;
            const spin = reduceMotion ? 0 : time * 0.25;
            const pts = abyssVortex.map((v) => {
                const u = reduceMotion ? v.u : (v.u + time * v.speed) % 1;
                const r = 230 * (1 - u) ** 1.6 + 6;
                const a = (TAU * v.arm) / 3 + u * 7 + v.off - spin;
                return [P(Math.cos(a) * r, Math.sin(a) * r, top - depth * u), u, v];
            });
            push(P(0, 0, top - depth * 0.5)[2], () => {
                const b = Math.min(br, 1.2);
                const lots = new Map();
                pts.forEach(([q, u, v]) => {
                    if (hidden(q)) return;
                    const al = Math.round(clamp((v.hot ? 0.85 : 0.55) * Math.sin(u * Math.PI) * b, 0, 1) * 8), key = v.hot ? al + 20 : al;
                    if (al) (lots.get(key) || lots.set(key, []).get(key)).push(q[0], q[1], Math.max(0.7, v.size * cam.S * q[3]));
                });
                lots.forEach((l, key) => {
                    ctx.globalAlpha = (key % 20) / 8;
                    ctx.fillStyle = key >= 20 ? "#b0161c" : "#4a0a0e";
                    ctx.beginPath();
                    for (let i = 0; i < l.length; i += 3) ctx.rect(l[i] - l[i + 2] / 2, l[i + 1] - l[i + 2] / 2, l[i + 2], l[i + 2]);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;
            });
        }

        /*
         * 七つの大罪：楽園の「七つの天界」が楽園のすぐ下に重なるのと対に、
         * 奈落の核のすぐ上に七重の輪として重なる。核にいちばん近い（深い）輪が傲慢。
         */
        const sinLabels = [];
        SINS.forEach((sn, k) => {
            // 核のダイヤに沿って、上（色欲）から下の先端近く（傲慢）へ降りていく
            const h = 40 - k * 17;
            const z = coreZ + h;
            const r = 12 + diamondRadius(34, 56, 82, h) * 1.15;
            const turn = reduceMotion ? 0 : -time * 0.05 * (1 + k * 0.2);
            pushPolyline(ring(0, 0, z, r, 40, turn), true, 8, (f) => {
                const uu = cam.S * f;
                ctx.setLineDash([6 * uu, 5 * uu]);
                ctx.strokeStyle = rgba(140, 18, 22, (sn.pride ? 0.6 : 0.36) + ash.k * 0.2, brOf("abyss"));
                ctx.lineWidth = lw(sn.pride ? 1.4 : 1, f);
            });
            // 輪の上を巡りながら、不規則に明滅する灯り
            const la = sn.a0 + turn;
            const q = P(Math.cos(la) * r, Math.sin(la) * r, z);
            push(q[2] + 0.5, () => {
                const t = reduceMotion ? 1 : time;
                let fl = 0.5 + 0.5 * Math.sin(t * sn.f1 + sn.ph) * Math.sin(t * sn.f2);
                fl = reduceMotion ? 0.7 : 0.25 + fl * 0.75;
                const size = (sn.pride ? 30 : 20) * cam.S * q[3];
                ctx.globalAlpha = clamp((sn.pride ? 0.95 : 0.8) * fl * Math.min(br, 1.3), 0, 1);
                ctx.drawImage(SIN_GLOW, q[0] - size / 2, q[1] - size / 2, size, size);
                ctx.globalAlpha = 1;
            });
            if (ash.k > 0.02) {
                const pts = ring(0, 0, z, r, 32).map((p) => P(p[0], p[1], p[2]));
                let best = pts[0];
                pts.forEach((pq) => { if (pq[0] > best[0]) best = pq; });
                sinLabels.push({ x: best[0], y: best[1], d: best[2], text: `${k + 1}  ${sn.name}`,
                    font: `400 ${sn.pride ? 12 : 10}px ${FONT_FAMILY}`,
                    fill: sn.pride ? "rgba(255,170,160,1)" : "rgba(225,135,130,1)" });
            }
        });
        // 奈落を選んだときだけ、名前を縦一列に（七つの天界と同じ並べ方）
        if (sinLabels.length) {
            const dTop = Math.max(...sinLabels.map((l) => l.d)) + 1000;
            push(dTop, () => drawLabelColumn(sinLabels, ash.k * 0.95, "rgba(225,135,130,1)"));
        }

        // 赤黒い霧：ゆっくり渦を巻きながら淀む
        abyssFog.forEach((fg) => {
            const a = fg.a + (reduceMotion ? 0 : time * fg.speed);
            const q = P(Math.cos(a) * fg.r, Math.sin(a) * fg.r, fg.z + lift);
            push(q[2], () => {
                const sz = fg.size * cam.S * q[3];
                const sw = reduceMotion ? 1 : 0.75 + 0.25 * Math.sin(time * 0.2 + fg.ph);
                ctx.globalAlpha = clamp(0.8 * sw * Math.min(br, 1.2), 0, 1);
                ctx.drawImage(ABYSS_FOG, q[0] - sz / 2, q[1] - sz * 0.35, sz, sz * 0.7);
                ctx.globalAlpha = 1;
            });
        });

        // 滴り落ちるしずく（まとめて一度に描く）
        {
            const fallSpan = L.edenZ - L.aliasZ + 120;
            const drops = abyssDrips.map((dp) => {
                const u = reduceMotion ? dp.ph : (dp.ph + time * dp.speed) % 1;
                // 落ちはじめはゆっくり、だんだん速く
                const z = plateZ - 4 - fallSpan * u * u;
                return [P(dp.x, dp.y, z), P(dp.x, dp.y, z + dp.len * (0.4 + u)), Math.sin(u * Math.PI)];
            });
            push(P(0, 0, plateZ - fallSpan * 0.4)[2], () => {
                ctx.strokeStyle = "rgba(120,8,12,1)";
                for (let lot = 0; lot < 5; lot++) {
                    ctx.globalAlpha = clamp(0.75 * (lot + 0.5) / 5 * Math.min(br, 1.2), 0, 1);
                    ctx.lineWidth = Math.max(0.8, 1.8 * cam.S * c[3]);
                    ctx.beginPath();
                    drops.forEach(([a, b2, fade]) => {
                        if (Math.min(4, (fade * 5) | 0) !== lot || (hidden(a) && hidden(b2))) return;
                        ctx.moveTo(b2[0], b2[1]);
                        ctx.lineTo(a[0], a[1]);
                    });
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
            });
        }

        const own = prims.splice(before).sort((a, b) => a.d - b.d);
        const drawHanging = () => {
            own.forEach((p) => p.fn());
            ctx.setLineDash([]);
        };

        /*
         * 上から見るとき：吊り下がる世界 → 奈落の大地（手前）の順。
         * 真下から見るとき：奈落の大地 → 吊り下がる世界（手前）の順。
         */
        if (fromBelow) {
            drawPlate();
            drawGlow();
            drawHanging();
        } else {
            drawGlow();
            drawHanging();
            drawPlate();
        }

    }

    /* 奈落の大地：逆さの世界を映す、半ば透けた鏡のような板 */
    function drawAbyssPlate(plateZ, br) {

        const f = P(0, 0, plateZ)[3];

        // 大地の裏を走る、赤黒いひび（ゆっくり、鈍く脈打つ）
        const throb = reduceMotion ? 0.6 : 0.45 + 0.3 * Math.sin(time * 0.8);
        ctx.strokeStyle = rgba(130, 10, 14, clamp(throb, 0, 1), br);
        abyssCracks.forEach((ck) => {
            ctx.lineWidth = lw(ck.w * 0.8, f);
            ctx.beginPath();
            ck.pts.forEach(([x, y], i) => {
                const q = P(x, y, plateZ - 1);
                if (i) ctx.lineTo(q[0], q[1]);
                else ctx.moveTo(q[0], q[1]);
            });
            ctx.stroke();
        });
        [0, 7, 14, 21, 26].forEach((dz, idx) => {
            const pts = ring(0, 0, plateZ + dz, R, 96).map((p) => P(p[0], p[1], p[2]));
            pathPoly(pts);
            if (idx === 4) {
                ctx.fillStyle = rgba(22, 5, 8, 0.42, br);
                ctx.fill();
            }
            ctx.strokeStyle = rgba(180, 80, 80, 0.12 + idx * 0.05, br);
            ctx.lineWidth = lw(idx === 4 ? 1.2 : 1, f);
            ctx.stroke();
        });

        const strokeRing = (r, a) => {
            pathPoly(ring(0, 0, plateZ, r, 96).map((p) => P(p[0], p[1], p[2])));
            ctx.strokeStyle = rgba(220, 110, 110, a, br);
            ctx.lineWidth = lw(1.2, f);
            ctx.stroke();
        };
        strokeRing(R - 4, 0.3);

        // 魔法陣：文字の円環と、ルシファーの印章。ひびの鼓動に合わせて、鈍く灯る
        const seen = cam.ct < 0.15;
        if (seen || !slim()) drawOnDisk(SEAL_CURSED, plateZ, (0.62 + 0.3 * throb) * Math.min(br, 1.15));

        // 写しの四つの流れ：色を失い、血のような暗い赤で流れている
        rivers.forEach((rv) => {
            const s0 = P(0, 0, plateZ);
            const s1 = P(rv.d[0] * (R - 2), rv.d[1] * (R - 2), plateZ);
            const grad = ctx.createLinearGradient(s0[0], s0[1], s1[0], s1[1]);
            grad.addColorStop(0, rgba(150, 30, 34, 0, br));
            grad.addColorStop(0.25, rgba(150, 30, 34, 0.55, br));
            grad.addColorStop(1, rgba(150, 30, 34, 0.55, br));
            ctx.strokeStyle = grad;
            ctx.lineWidth = lw(3, f);
            ctx.beginPath();
            ctx.moveTo(s0[0], s0[1]);
            ctx.lineTo(s1[0], s1[1]);
            ctx.stroke();
        });

        // 真ん中の、閉ざされた穴（奈落の側）
        if (seen) drawLid(LID_BELOW, plateZ - 1, Math.min(br, 1), -1);

    }

    /* ---------- エイリアスワールド（大地）と、その上を流れる川 ---------- */

    function drawGround(fromBelow = false) {

        const lift = liftOf("alias");
        const br = brOf("alias");
        const z0 = L.aliasZ + lift;
        const c = P(0, 0, z0);
        const f = c[3];

        // 厚み：縁の輪を何枚か重ねて、横から見たときの側面にする
        // （真下から見るときは、底の面が一番手前に来るよう逆の順に重ねる）
        const rims = fromBelow ? [[-7, 0], [-14, 1], [-21, 2], [-26, 3]] : [[-26, 3], [-21, 2], [-14, 1], [-7, 0]];
        if (fromBelow) {
            // 上の世界を隠す、大地の不透明な面
            pathPoly(ring(0, 0, z0, R, 96).map((p) => P(p[0], p[1], p[2])));
            ctx.fillStyle = rgba(8, 8, 10, 1, br);
            ctx.fill();
        }
        rims.forEach(([dz, k]) => {
            const pts = ring(0, 0, z0 + dz, R, 96).map((p) => P(p[0], p[1], p[2]));
            pathPoly(pts);
            if (k === 3) {
                ctx.fillStyle = rgba(6, 6, 7, 1, br);
                ctx.fill();
            }
            ctx.strokeStyle = rgba(150, 150, 158, 0.42 - k * 0.09, br);
            ctx.lineWidth = lw(k === 3 ? 1.2 : 1, f);
            ctx.stroke();
        });

        // 大地の裏側：うっすらと輪だけが刻まれている
        if (fromBelow) {
            [R - 30, 330, 168].forEach((r, i) => {
                pathPoly(ring(0, 0, z0 - 26, r, 96).map((p) => P(p[0], p[1], p[2])));
                ctx.strokeStyle = rgba(170, 170, 180, i === 0 ? 0.16 : 0.08, br);
                ctx.lineWidth = lw(1.1, f);
                ctx.stroke();
            });
        }

        // 表面（真下から見るときは、大地の向こう側なので描かない）
        if (!fromBelow) {
        const outer = ring(0, 0, z0, R, 96).map((p) => P(p[0], p[1], p[2]));
        const ax = P(R, 0, z0);
        const axn = P(-R, 0, z0);
        const ay = P(0, R, z0);
        const ayn = P(0, -R, z0);

        pathPoly(outer);
        ctx.save();
        ctx.setTransform(
            dpr * (ax[0] - axn[0]) / 2, dpr * (ax[1] - axn[1]) / 2,
            dpr * (ay[0] - ayn[0]) / 2, dpr * (ay[1] - ayn[1]) / 2,
            dpr * (ax[0] + axn[0] + ay[0] + ayn[0]) / 4,
            dpr * (ax[1] + axn[1] + ay[1] + ayn[1]) / 4
        );
        const floor = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        floor.addColorStop(0, rgba(28, 28, 32, 0.42, br));
        floor.addColorStop(0.6, rgba(13, 13, 16, 0.92, br));
        floor.addColorStop(1, rgba(10, 10, 12, 0.97, br));
        ctx.fillStyle = floor;
        ctx.fill();
        ctx.restore();

        // 大地の肌：沈み積もった闇のうねりと、川が地にこぼす光
        if (ART.ground) drawOnDisk(ART.ground, z0, Math.min(1, 0.95 * br));

        const strokeRing = (r, a, w) => {
            pathPoly(ring(0, 0, z0, r, 96).map((p) => P(p[0], p[1], p[2])));
            ctx.strokeStyle = rgba(255, 255, 255, a, br);
            ctx.lineWidth = lw(w, f);
            ctx.stroke();
        };

        strokeRing(R - 4, 0.38, 1.4);

        // 紋様：神の印
        drawOnDisk(SEAL_HOLY, z0, 0.8 * Math.min(br, 1.3));
        }

        // 触れる範囲：外側の輪（内側は上の世界・下の奈落に譲る）
        hits.push({
            world: "alias", kind: "annulus",
            outer: ring(0, 0, z0, R, 48).map((p) => P(p[0], p[1], p[2])),
            inner: ring(0, 0, z0, 330, 48).map((p) => P(p[0], p[1], p[2])),
            d: -Infinity
        });

        // 四つの川：中心から流れ、縁を越えてこぼれ落ちる
        const rbr = brOf("_");
        const zr = L.aliasZ + 1;

        rivers.forEach((rv) => {

            const [r, g, b] = rv.rgb;
            const quadAt = (from, to, w0, w1) => [
                P(rv.d[0] * from + rv.p[0] * w0, rv.d[1] * from + rv.p[1] * w0, zr),
                P(rv.d[0] * to + rv.p[0] * w0, rv.d[1] * to + rv.p[1] * w0, zr),
                P(rv.d[0] * to + rv.p[0] * w1, rv.d[1] * to + rv.p[1] * w1, zr),
                P(rv.d[0] * from + rv.p[0] * w1, rv.d[1] * from + rv.p[1] * w1, zr)
            ];

            if (!fromBelow) {
            const s0 = P(0, 0, zr);
            const s1 = P(rv.d[0] * (R - 2), rv.d[1] * (R - 2), zr);
            const grad = ctx.createLinearGradient(s0[0], s0[1], s1[0], s1[1]);
            grad.addColorStop(0, rgba(r, g, b, 0, rbr));
            grad.addColorStop(0.22, rgba(r, g, b, 1, rbr));
            grad.addColorStop(1, rgba(r, g, b, 1, rbr));
            ctx.fillStyle = grad;

            // 縁はぼかし、芯は濃く
            ctx.globalAlpha = 0.32;
            pathPoly(quadAt(0, R - 2, -6, 6));
            ctx.fill();
            ctx.globalAlpha = 0.92;
            pathPoly(quadAt(0, R - 2, -2.2, 2.2));
            ctx.fill();

            // 流れる光
            if (!lite || !coarse) {
                const phase = reduceMotion ? 0 : ((time / rv.flow) * 40) % 40;
                const total = R - 2 + 40;
                ctx.strokeStyle = rgba(255, 255, 255, 1, rbr);
                for (let s = phase - 40 + 21; s < R - 6; s += 40) {
                    if (s < 6) continue;
                    const k = (s + 40 - 21) / total;
                    const m = k < 0.08 ? 0 : k < 0.3 ? (k - 0.08) / 0.22 : 1;
                    if (m <= 0) continue;
                    const a = P(rv.d[0] * (s - 4), rv.d[1] * (s - 4), zr);
                    const e = P(rv.d[0] * (s + 4), rv.d[1] * (s + 4), zr);
                    ctx.globalAlpha = 0.42 * m;
                    ctx.lineWidth = Math.max(0.8, 4 * cam.S * a[3]);
                    ctx.beginPath();
                    ctx.moveTo(a[0], a[1]);
                    ctx.lineTo(e[0], e[1]);
                    ctx.stroke();
                }
            }
            }

            ctx.globalAlpha = 1;

            // 縁からこぼれ、砂のように崩れて消えていく
            const rim = [rv.d[0] * (R + 1), rv.d[1] * (R + 1)];
            const fallAt = (u, dz) =>
                P(rim[0] + rv.p[0] * u, rim[1] + rv.p[1] * u, zr + dz);

            const top = fallAt(0, 0);
            const bottom = fallAt(0, -210);
            const fg = ctx.createLinearGradient(top[0], top[1], bottom[0], bottom[1]);
            fg.addColorStop(0, rgba(r, g, b, 0.33, rbr));
            fg.addColorStop(0.35, rgba(r, g, b, 0.12, rbr));
            fg.addColorStop(0.7, rgba(r, g, b, 0, rbr));
            ctx.fillStyle = fg;

            [[16, 0.45], [8, 0.7]].forEach(([w, a]) => {
                ctx.globalAlpha = a;
                pathPoly([fallAt(-w, 0), fallAt(w, 0), fallAt(w, -210), fallAt(-w, -210)]);
                ctx.fill();
            });

            if (!lite) {
                const speed = 90 / rv.fall;
                rv.sand.forEach((grain) => {
                    const k = (grain.s + (reduceMotion ? 0 : (time * speed * (grain.white ? 0.75 : 1)) / 210)) % 1;
                    const vm = k < 0.35 ? 1 - (k / 0.35) * 0.45 : 0.55 * (1 - (k - 0.35) / 0.65);
                    const hm = 1 - Math.abs(grain.u) / 13;
                    if (hm <= 0) return;
                    const q = fallAt(grain.u, -k * 210);
                    const sz = Math.max(0.8, (grain.white ? 1.6 : 2.2) * cam.S * q[3]);
                    ctx.globalAlpha = vm * hm * (grain.white ? 0.8 : 1);
                    ctx.fillStyle = grain.white ? "#fff" : rv.color;
                    ctx.fillRect(q[0] - sz / 2, q[1] - sz / 2, sz, sz);
                });
            }

            ctx.globalAlpha = 1;

        });

        // 真ん中の、閉ざされた穴
        if (!fromBelow) drawLid(LID_ABOVE, z0 + 1, Math.min(br, 1), 1);

    }

    /* ---------- 大地より上の、奥行きで並べて描くもの ---------- */

    function collectScene() {

        const L_ = L;

        // 十二使徒の杭（地上の部分）
        apostles.forEach((ap) => pushApostle(ap, true));

        // 龍の世界の境界：十二使徒の立つ縁から、淡い光の天蓋が架かる
        const domeHeight = L_.edenZ - L_.aliasZ - 40;
        const aliasLift = liftOf("alias");

        [12, 30, 48, 64, 78].forEach((deg, k) => {
            const t = rad(deg);
            const r = R * Math.cos(t) - 2;
            const z = L_.aliasZ + aliasLift + domeHeight * Math.sin(t);
            pushPolyline(ring(0, 0, z, r, 64), true, 8, (f) => {
                ctx.strokeStyle = rgba(225, 228, 240, 0.2 - k * 0.025, brOf("alias"));
                ctx.lineWidth = lw(1.2, f);
            });
        });

        // 魂界
        const soulLift = liftOf("soul");
        const orbit = reduceMotion ? 0 : (TAU * time) / 180;

        pushPolyline(
            ring(0, 0, SOUL_Z - 10 + soulLift, SOUL_R, 96, orbit), true, 6,
            (f) => {
                ctx.setLineDash([2 * cam.S * f, 10 * cam.S * f]);
                ctx.strokeStyle = rgba(140, 210, 230, 0.22, brOf("soul"));
                ctx.lineWidth = lw(1.2, f);
                return f;
            }
        );

        wisps.forEach((w) => {
            const t = w.a + orbit;
            const q = P(Math.cos(t) * SOUL_R, Math.sin(t) * SOUL_R, SOUL_Z + w.z + soulLift);
            const size = w.size * cam.S * q[3];
            const fl = reduceMotion ? 0.35 : 0.5 - 0.5 * Math.cos((TAU * (time + w.delay)) / 3.2);
            push(q[2], () => {
                const br = brOf("soul");
                // 二枚を逆向きにゆっくり回し、輪郭が決まらないようにする
                const turn = reduceMotion ? w.delay : time * 0.12 + w.delay * 3;
                const big = size * (1 + 0.08 * fl);
                ctx.save();
                ctx.translate(q[0], q[1]);
                ctx.rotate(turn);
                // 中には、宇宙ではなく、水に溶けた光のような魂の流れと、灯りの粒
                if (ART.souls) {
                    const s1 = big * 1.5;
                    ctx.globalCompositeOperation = "lighter";
                    ctx.globalAlpha = clamp((0.5 + 0.2 * fl) * br, 0, 1);
                    const sv = s1 * dpr > 120 ? 0 : 1;
                    ctx.drawImage(ART.souls[w.img][sv], -s1 / 2, -s1 / 2, s1, s1);
                    ctx.rotate(-turn * 2.1);
                    ctx.globalAlpha = clamp((0.15 + 0.3 * fl) * br, 0, 1);
                    ctx.drawImage(ART.souls[(w.img + 1) % 3][sv], -s1 * 0.42, -s1 * 0.4, s1 * 0.84, s1 * 0.8);
                    ctx.restore();
                    ctx.globalAlpha = 1;
                    return;
                }
                ctx.globalAlpha = clamp(0.8 * br, 0, 1);
                ctx.drawImage(WISPS[w.img], -big / 2, -big / 2, big, big);
                ctx.rotate(-turn * 1.8);
                ctx.globalAlpha = clamp((0.3 + 0.4 * fl) * br, 0, 1);
                ctx.drawImage(WISPS[(w.img + 1) % 3], -big * 0.56, -big * 0.5, big * 1.12, big);
                ctx.restore();
                ctx.globalAlpha = 1;
            });
            hits.push({ world: "soul", kind: "circle", x: q[0], y: q[1], r: Math.max(12, size * 0.34), d: q[2] });
        });

        // 龍の世界のすぐ外に漂う、外の世界（瞬く星）
        const outerBr = 0.45 + 0.55 * clamp(brOf("_"), 0, 1);
        outer.forEach((o, i) => {
            if (lite && i % 2) return;
            const q = P(o.pos[0], o.pos[1], o.pos[2]);
            // 視点のすぐ手前に来たものは描かない（大きくなりすぎるため）
            if (q[3] > 2.2 || q[3] <= 0) return;
            if (q[0] < -40 || q[0] > W + 40 || q[1] < -40 || q[1] > H + 40) return;
            push(q[2], () => {
                const tw = reduceMotion ? 0.75 : 0.5 + 0.5 * Math.sin(time * (TAU / o.tw) + o.ph);
                const k = cam.S * Math.min(q[3], 1.5);
                const s = o.size * k;
                const [r, g, b] = o.rgb;
                ctx.globalAlpha = clamp((0.35 + 0.5 * tw) * outerBr, 0, 1);
                // 光のにじみ
                if (s > 3) {
                    const gs = s * 6;
                    ctx.drawImage(STAR_GLOW, q[0] - gs / 2, q[1] - gs / 2, gs, gs);
                }
                // 小さな菱形の世界
                ctx.beginPath();
                ctx.moveTo(q[0], q[1] - s);
                ctx.lineTo(q[0] + s * 0.6, q[1]);
                ctx.lineTo(q[0], q[1] + s);
                ctx.lineTo(q[0] - s * 0.6, q[1]);
                ctx.closePath();
                ctx.fillStyle = rgba(r, g, b, 0.85);
                ctx.fill();
                if (s > 5 && ART.cells) {
                    ctx.save(); ctx.clip(); ctx.globalAlpha = clamp((0.6 + 0.4 * tw) * outerBr, 0, 1);
                    ctx.drawImage(ART.cells[(i * 5) % 12][2], q[0] - s, q[1] - s, s * 2, s * 2); ctx.restore();
                }
                // 十字の光（強く瞬いたときだけ）
                if (tw > 0.88 && s > 2.4) {
                    const len = s * (1.5 + tw * 2);
                    ctx.globalAlpha = clamp((tw - 0.88) * 4 * outerBr, 0, 1);
                    ctx.fillStyle = rgba(r, g, b, 0.7);
                    ctx.fillRect(q[0] - len, q[1] - 0.5, len * 2, 1);
                    ctx.fillRect(q[0] - 0.5, q[1] - len, 1, len * 2);
                }
                ctx.globalAlpha = 1;
            });
        });

        // 四つの川から、世界が生まれ続ける：
        // 川面から光の種がこぼれ、立ちのぼりながら小さな結晶（世界）になって、やがて溶けていく
        rivers.forEach((rv, ri) => {
            const seeds = [];
            for (let k = 0; k < 7; k++) {
                const ph = ((k * 0.618 + ri * 0.31) % 1);
                const u = reduceMotion ? ph : (ph + time * 0.045) % 1;
                const along = 90 + ((k * 97 + ri * 41) % 330);
                const drift = 1 + u * 0.35;
                const q = P(
                    rv.d[0] * along * drift + rv.p[0] * Math.sin(u * 5 + k) * 14,
                    rv.d[1] * along * drift + rv.p[1] * Math.sin(u * 5 + k) * 14,
                    L.aliasZ + 2 + u * 230
                );
                seeds.push([q, u]);
            }
            push(seeds[3][0][2], () => {
                const [r, g, b] = rv.rgb;
                const bb = brOf("_");
                seeds.forEach(([q, u]) => {
                    const grow = Math.min(1, u / 0.35);
                    const fade = u < 0.08 ? u / 0.08 : u > 0.75 ? (1 - u) / 0.25 : 1;
                    const s = (1.5 + grow * 5) * cam.S * q[3];
                    ctx.globalAlpha = clamp(0.6 * fade * bb, 0, 1);
                    const gs = s * 5;
                    ctx.drawImage(STAR_GLOW, q[0] - gs / 2, q[1] - gs / 2, gs, gs);
                    // 種 → 小さな菱形の結晶へ
                    ctx.beginPath();
                    ctx.moveTo(q[0], q[1] - s);
                    ctx.lineTo(q[0] + s * 0.6 * grow, q[1]);
                    ctx.lineTo(q[0], q[1] + s);
                    ctx.lineTo(q[0] - s * 0.6 * grow, q[1]);
                    ctx.closePath();
                    ctx.fillStyle = rgba(r, g, b, 0.9);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;
            });
        });

        // 礎の根
        const ground = L_.aliasZ + 1;
        roots.forEach(([x, y, top]) => {
            const a = P(x, y, ground);
            const b = P(x, y, top);
            push((a[2] + b[2]) / 2, () => {
                const br = brOf("_");
                const grad = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
                grad.addColorStop(0, rgba(190, 190, 205, 0.4, br));
                grad.addColorStop(0.6, rgba(190, 190, 205, 0.12, br));
                grad.addColorStop(1, rgba(190, 190, 205, 0, br));
                ctx.strokeStyle = grad;
                ctx.lineWidth = Math.max(0.6, 2 * cam.S * a[3]);
                ctx.beginPath();
                ctx.moveTo(a[0], a[1]);
                ctx.lineTo(b[0], b[1]);
                ctx.stroke();
            });
        });

        // 光の柱：楽園から大地まで貫く（上は濃く、下へ消える）
        pushBeam(
            0, 0, L_.aliasZ, L_.edenZ - 20, 30,
            (k) => (k > 0.45 ? 1 : k / 0.45),
            [255, 255, 255],
            [{ w: 14, a: 0.08 }, { w: 6, a: 0.18 }, { w: 1.6, a: 0.62 }],
            null
        );

        // 天へ伸びる光
        const edenLift = liftOf("eden");
        pushBeam(
            0, 0, L_.edenZ + 90 + edenLift, L_.edenZ + 420 + edenLift, 4,
            (k) => 1 - k,
            [255, 255, 255],
            [{ w: 16, a: 0.08 }, { w: 6, a: 0.2 }, { w: 1.8, a: 0.7 }],
            "eden"
        );

        // 螺旋：横（ミスセオの高さで、世界の外まで伸びる）
        helixH.forEach((h) => {
            pushPolyline(h.pts, false, 6, (f, mid) => {
                // 端はなめらかに消えていく（途中でぷつりと切れないように）
                const e = Math.min(mid, 1 - mid) / 0.3;
                const fade = e >= 1 ? 1 : e * e * (3 - 2 * e);
                ctx.strokeStyle = rgba(h.rgb[0], h.rgb[1], h.rgb[2], 0.38 * fade, brOf("_"));
                ctx.lineWidth = lw(1.3, f);
            });
        });

        // 螺旋：縦（フロンズとミスセオをつなぐ）
        helixV.forEach((h) => {
            pushPolyline(h.pts, false, 4, (f) => {
                ctx.strokeStyle = rgba(h.rgb[0], h.rgb[1], h.rgb[2], 0.38, brOf("_"));
                ctx.lineWidth = lw(1.3, f);
            });
        });

        // フロンズの大河：柱の根元から四つに分かれ、縁へ向かって細くなる
        {
            const fl = liftOf("fronz");
            const fs = spreadOf("fronz");
            const ease = (mid) => (mid < 0.2 ? mid / 0.2 : mid > 0.75 ? Math.max(0, (1 - mid) / 0.25) : 1);
            // 銀河の絵が届いたら、四つの大河は四本の腕として見えるので、細い筋は描かない
            if (!ART["galaxy-fronz"]) fronzRivers.forEach((fr) => {
                const pts = fr.pts.map((p) => [p[0], p[1] + fs, p[2] + fl]);
                const [r, g, b] = fr.rgb;
                pushPolyline(pts, false, 3, (f, mid) => {
                    ctx.strokeStyle = rgba(r, g, b, 0.16 * ease(mid), brOf("fronz"));
                    ctx.lineWidth = lw(3 * (1 - 0.45 * mid), f);
                });
                pushPolyline(pts, false, 3, (f, mid) => {
                    ctx.strokeStyle = rgba(r, g, b, 0.62 * ease(mid), brOf("fronz"));
                    ctx.lineWidth = lw(1.1 * (1 - 0.5 * mid), f);
                });
            });
        }

        // 悠久の楽園の光輪
        const ez = L_.edenZ + edenLift;
        // 光輪：黒い太い輪に、白い細い線が一本だけ走る（黒が多く、白は細く）
        const flat = haloFlat.map((p) => [p[0], p[1], p[2] + ez]);
        pushPolyline(flat, true, 8, (f) => {
            ctx.strokeStyle = rgba(6, 6, 8, 0.95, brOf("eden"));
            ctx.lineWidth = lw(3.2, f);
        });
        pushPolyline(flat, true, 8, (f) => {
            ctx.strokeStyle = rgba(255, 255, 255, 0.55, brOf("eden"));
            ctx.lineWidth = lw(0.6, f);
        });
        // もう一本、少し外側の黒い輪
        pushPolyline(haloFlat.map((p) => [p[0] * 1.32, p[1] * 1.32, p[2] + ez - 8]), true, 8, (f) => {
            ctx.strokeStyle = rgba(6, 6, 8, 0.85, brOf("eden"));
            ctx.lineWidth = lw(2, f);
        });

        const tilted = haloTilted.map((p) => [p[0], p[1], p[2] + ez]);
        pushPolyline(tilted, true, 6, (f) => {
            ctx.strokeStyle = rgba(6, 6, 8, 0.95, brOf("eden"));
            ctx.lineWidth = lw(3, f);
        });
        pushPolyline(tilted, true, 6, (f) => {
            ctx.strokeStyle = rgba(255, 255, 255, 0.22, brOf("eden"));
            ctx.lineWidth = lw(0.6, f);
        });

        // 結晶たち
        crystals.filter((c) => !c.below).forEach((c) => drawCrystal(c, true));
        pushWingTree(crystals.find((c) => c.world === "eden"), EDEN_WINGTREE, {
            tone: [
                { core: "#ffffff", rim: "rgba(10,10,14,1)", leaf: "rgba(240,240,236,1)", membrane: "#ffffff" },
                { core: "#08080a", rim: "rgba(230,230,226,0.9)", leaf: "rgba(14,14,18,1)", membrane: "#000000" }
            ],
            tip: "#ffffff"
        });

        // 楽園の四つの流れ：×に流れ、縁から色づいて落ち、柱へねじれ込む
        {
            const el = liftOf("eden");
            const ebr = () => brOf("eden");
            const shift = (pts) => pts.map((p) => [p[0], p[1], L_.edenZ + p[2] + el]);
            edenFlows.forEach((fl) => {
                const [r, g, b] = fl.rgb;
                pushPolyline(shift(fl.cross), false, 4, (f, mid) => {
                    ctx.strokeStyle = rgba(255, 255, 255, 0.5 * Math.min(1, mid * 4), ebr());
                    ctx.lineWidth = lw(0.9, f);
                });
                pushPolyline(shift(fl.fall), false, 3, (f, mid) => {
                    // 縁を越えたところから色に染まり、柱の中で薄れて溶ける
                    const c = Math.min(1, mid / 0.2);
                    const cr = Math.round(255 + (r - 255) * c);
                    const cg = Math.round(255 + (g - 255) * c);
                    const cb = Math.round(255 + (b - 255) * c);
                    const a = mid < 0.6 ? 0.7 : 0.7 * Math.max(0, 1 - (mid - 0.6) / 0.4);
                    ctx.strokeStyle = rgba(cr, cg, cb, a, ebr());
                    ctx.lineWidth = lw(1.1 - 0.4 * mid, f);
                });
            });
            EDEN_TREE_LIGHTS.forEach((lt) => {
                const q = P(lt.pos[0], lt.pos[1], L_.edenZ + lt.pos[2] + el);
                push(q[2], () => {
                    const s = 7 * cam.S * q[3];
                    const [r, g, b] = lt.rgb;
                    const grd = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], s);
                    grd.addColorStop(0, rgba(255, 255, 255, 0.9, ebr()));
                    grd.addColorStop(0.25, rgba(r, g, b, 0.75, ebr()));
                    grd.addColorStop(1, rgba(r, g, b, 0, ebr()));
                    ctx.fillStyle = grd;
                    ctx.beginPath();
                    ctx.arc(q[0], q[1], s, 0, TAU);
                    ctx.fill();
                });
            });
        }

        sprites.filter((sp) => !sp.below).forEach(drawSprite);

        // 楽園は、光の中心にも当たり判定を置く（触れやすく）
        const e = P(0, 0, ez);
        hits.push({ world: "eden", kind: "circle", x: e[0], y: e[1], r: 55 * cam.S * e[3], d: e[2] });

    }

    /* ---------- 楽園のまわり：天界の輪・天使・舞い降りる光（上の世界の一番奥に描く） ---------- */

    /* 輪の名前を、重ならないよう縦一列にそろえて並べる（細い引き出し線つき） */
    function drawLabelColumn(items, alpha, lineRgb, left) {
        if (!items.length) return;
        const gap = narrow ? 14 : 16;
        let colX = left ? Infinity : -Infinity;
        items.forEach((it) => { colX = left ? Math.min(colX, it.x) : Math.max(colX, it.x); });
        colX += left ? -18 : 18;
        const sorted = items.slice().sort((a, b) => a.y - b.y);
        // 上から順に、間隔が足りなければ下へずらす → 全体を元の中心に戻す
        let prev = -Infinity;
        sorted.forEach((it) => { it.ly = Math.max(it.y, prev + gap); prev = it.ly; });
        const shift = (sorted.reduce((a, it) => a + it.y, 0) - sorted.reduce((a, it) => a + it.ly, 0)) / sorted.length;
        sorted.forEach((it) => { it.ly += shift; });
        ctx.textAlign = left ? "right" : "left";
        ctx.textBaseline = "middle";
        const sg = left ? -1 : 1;
        sorted.forEach((it) => {
            ctx.globalAlpha = clamp(alpha * 0.5, 0, 1);
            ctx.strokeStyle = lineRgb;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(it.x + 2 * sg, it.y);
            ctx.lineTo(colX - 10 * sg, it.ly);
            ctx.lineTo(colX - 4 * sg, it.ly);
            ctx.stroke();
            ctx.globalAlpha = clamp(alpha, 0, 1);
            ctx.font = it.font;
            // 光の筋の上でも読めるよう、黒い影を敷く
            ctx.save();
            ctx.shadowColor = "rgba(0,0,0,0.95)";
            ctx.shadowBlur = 6;
            ctx.fillStyle = "rgba(0,0,0,0.9)";
            ctx.fillText(it.text, colX, it.ly);
            ctx.restore();
            ctx.fillStyle = it.fill;
            ctx.fillText(it.text, colX, it.ly);
        });
        ctx.globalAlpha = 1;
    }

    /* 菱形（ダイヤ）の高さ h での断面のおおよその半径 */
    function diamondRadius(R0, up, down, h) {
        return h >= 0 ? R0 * Math.max(0, 1 - h / up) : R0 * Math.max(0, 1 + h / down);
    }

    /* 層と天界の名前：光の筋や結晶より手前に出すため、場面を描き終えてから描く */
    const heavenLabels = [];
    function flushHeavenLabels() {
        heavenLabels.forEach((fn) => fn());
        heavenLabels.length = 0;
        ctx.globalAlpha = 1;
    }

    function drawEdenWings() {

        const lift = liftOf("eden");
        const e = P(0, 0, L.edenZ + lift);
        const br = brOf("eden");
        const k = cam.S * e[3];

        /*
         * 楽園の四つの層（上から）：
         *   第1層 龍の間／第2層 知恵の樹と生命の樹（アダムとイヴ、熾天使）
         *   第3層 七つの天界（大天使から上の天使たち）／第4層 天使族の居住区（扉）
         * 上半分の樹冠側が第1・第2層、赤道（大樹の地面）から下が第3・第4層。
         * 七つの天界は第3層だけに重なり、第七天（アラボト）が上端＝龍にいちばん近い。
         */
        const drawHeavens = () => {
            if (heavens.k <= 0.01) return;
            const base = L.edenZ + lift;
            const ringPts = (h, pad) => {
                const r = pad + diamondRadius(34, 82, 56, h) * 1.15;
                return ring(0, 0, base + h, r, 48).map((p) => P(p[0], p[1], p[2]));
            };
            const extreme = (pts, left) => {
                let b = pts[0];
                pts.forEach((q) => { if (left ? q[0] < b[0] : q[0] > b[0]) b = q; });
                return b;
            };
            const fade = heavens.k * Math.min(br, 1.4);

            // 層の境目：細い実線の輪（第1/2、第2/3＝赤道、第3/4）
            const LAYER_EDGES = [41, 0, -38];
            LAYER_EDGES.forEach((h, i) => {
                const pts = ringPts(h, 16);
                pathPoly(pts);
                ctx.globalAlpha = clamp(fade * (i === 1 ? 0.55 : 0.4), 0, 1);
                ctx.strokeStyle = "#fff";
                ctx.lineWidth = lw(i === 1 ? 1.1 : 0.8, pts[0][3]);
                ctx.stroke();
            });
            // 層の名前は左側に
            const LAYER_MID = [62, 20, -19, -47];
            const LAYER_NAME = ["龍の間", "知恵の樹・生命の樹", "七つの天界", "天使族の居住区"];
            const layerLabels = LAYER_MID.map((h, i) => {
                const b = extreme(ringPts(h, 16), true);
                return { x: b[0], y: b[1], text: `第${"一二三四"[i]}層　${LAYER_NAME[i]}`,
                    font: `400 ${narrow ? 10 : 11}px ${FONT_FAMILY}`,
                    fill: i === 2 ? "rgba(240,238,232,1)" : "rgba(196,194,190,1)" };
            });
            heavenLabels.push(() => drawLabelColumn(layerLabels, fade * 0.75, "rgba(220,218,214,1)", true));

            // 七つの天界：第3層の中に、下（第一天）から上（第七天）へ
            const labels = [];
            HEAVENS.forEach((name, i) => {
                const h = -34 + i * 5;
                const pts = ringPts(h, 10);
                const a = fade * (0.42 + i * 0.03);
                pathPoly(pts);
                ctx.globalAlpha = clamp(a, 0, 1);
                ctx.strokeStyle = "#fff";
                ctx.lineWidth = lw(0.7, pts[0][3]);
                ctx.setLineDash([2 * k, 3 * k]);
                ctx.stroke();
                ctx.setLineDash([]);
                const b = extreme(pts, false);
                labels.push({ x: b[0], y: b[1], text: `${i + 1}  ${name}`,
                    font: `400 ${narrow ? 10 : 11}px ${FONT_FAMILY}`, fill: "rgba(240,238,232,1)" });
            });
            heavenLabels.push(() => drawLabelColumn(labels, fade * 0.9, "rgba(240,238,232,1)"));
            ctx.globalAlpha = 1;
        };

        // 天使：数回羽ばたいては、翼を広げて長く滑空する。うっすらと光の軌跡を残して
        angels.forEach((an) => {
            const t = reduceMotion ? an.ph : time + an.ph;
            const p = angelAt(an, t);
            const q = P(p[0], p[1], p[2] + lift);
            const s = an.size * cam.S * q[3];
            const alpha = clamp(Math.min(br, 1.3) * aura.dim, 0, 1);

            // 軌跡：少し前の位置をたどる、細く消えていく光
            if (!reduceMotion) {
                ctx.beginPath();
                for (let k = 0; k <= 10; k++) {
                    const pp = angelAt(an, t - k * 0.12);
                    const qq = P(pp[0], pp[1], pp[2] + lift);
                    if (k) ctx.lineTo(qq[0], qq[1]); else ctx.moveTo(qq[0], qq[1]);
                }
                const tail = angelAt(an, t - 1.2);
                const tq = P(tail[0], tail[1], tail[2] + lift);
                const tg = ctx.createLinearGradient(q[0], q[1], tq[0], tq[1]);
                tg.addColorStop(0, `rgba(255,255,255,${(0.35 * alpha).toFixed(3)})`);
                tg.addColorStop(1, "rgba(255,255,255,0)");
                ctx.strokeStyle = tg;
                ctx.lineWidth = Math.max(0.6, s * 0.08);
                ctx.stroke();
            }

            // 羽ばたき：一巡りのはじめの三割だけ羽ばたき、あとは翼を少し上げたまま滑空
            const u = (t % an.cycle) / an.cycle;
            const flapping = u < 0.3;
            const beat = reduceMotion ? 0.2
                : flapping ? Math.sin((u / 0.3) * TAU * 3) * Math.sin((u / 0.3) * Math.PI)
                : 0.18 + 0.05 * Math.sin(t * 1.3);
            const up = beat * s * 0.65;

            // 進む向きに、からだを少し傾ける
            const ahead = angelAt(an, t + 0.1);
            const qa = P(ahead[0], ahead[1], ahead[2] + lift);
            const bank = clamp((qa[1] - q[1]) * 0.05, -0.35, 0.35);

            ctx.save();
            ctx.translate(q[0], q[1]);
            ctx.rotate(bank);
            ctx.globalAlpha = alpha;
            // ほのかな光
            const gs = s * 3.2;
            ctx.globalAlpha = alpha * 0.35;
            ctx.drawImage(STAR_GLOW, -gs / 2, -gs / 2, gs, gs);
            ctx.globalAlpha = alpha * 0.92;
            ctx.fillStyle = "#fff";
            // 三日月形の翼（左右）：付け根は太く、先は細くしなる
            [-1, 1].forEach((side) => {
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(side * s * 0.35, -s * 0.28 - up * 0.4, side * s * 0.75, -up * 0.9 - s * 0.12, side * s * 1.15, -up);
                ctx.bezierCurveTo(side * s * 0.7, -up * 0.55 + s * 0.02, side * s * 0.32, s * 0.04, 0, s * 0.1);
                ctx.closePath();
                ctx.fill();
            });
            // からだ
            ctx.beginPath();
            ctx.ellipse(0, s * 0.04, s * 0.09, s * 0.2, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
        });
        ctx.globalAlpha = 1;

        // 光の粒：楽園から、龍の世界へ静かに舞い降りる
        const span = L.edenZ - L.aliasZ;
        ctx.fillStyle = "#fff";
        edenMotes.forEach((m) => {
            const u = reduceMotion ? m.ph : (m.ph + time * m.fall) % 1;
            const sway = Math.sin(u * 9 + m.a * 3) * m.sway;
            const q = P(
                Math.cos(m.a) * (m.r + sway),
                Math.sin(m.a) * (m.r + sway),
                L.edenZ + lift - span * u
            );
            const fade = Math.sin(u * Math.PI);
            const sz = Math.max(0.7, m.size * cam.S * q[3]);
            ctx.globalAlpha = clamp(0.75 * fade * Math.min(br, 1.3) * aura.dim, 0, 1);
            ctx.fillRect(q[0] - sz / 2, q[1] - sz / 2, sz, sz);
        });
        ctx.globalAlpha = 1;

        // 層と天界の名前は、天使や光の筋に隠れないよう最後に描く
        drawHeavens();

    }

    /* ---------- 楽園の光（最後に「足す」ように重ねる） ---------- */

    function drawEdenLight() {

        const e = P(0, 0, L.edenZ + liftOf("eden"));
        const k = cam.S * e[3] * aura.scale;
        const breathe = reduceMotion ? 0.9 : 0.9 - 0.1 * Math.cos((TAU * time) / 7);
        const base = aura.op * aura.dim;

        ctx.globalCompositeOperation = "screen";

        const size = 640 * k;
        ctx.globalAlpha = clamp(base * breathe, 0, 1);
        ctx.drawImage(EDEN_GLOW, e[0] - size / 2, e[1] - size / 2, size, size);

        const turn = reduceMotion ? 0 : (TAU * time) / 90;
        const rayAlpha = base * aura.rays;

        if (rayAlpha > 0.01) {
            ctx.lineWidth = Math.max(0.5, k);
            [false, true].forEach((longOnes) => {
                ctx.beginPath();
                rays.forEach((ray) => {
                    if (ray.long !== longOnes) return;
                    const t = ray.t + turn;
                    const c = Math.cos(t);
                    const s = Math.sin(t);
                    ctx.moveTo(e[0] + c * 46 * k, e[1] + s * 46 * k);
                    ctx.lineTo(e[0] + c * ray.r2 * k, e[1] + s * ray.r2 * k);
                });
                ctx.globalAlpha = clamp(rayAlpha * (longOnes ? 0.32 : 0.16), 0, 1);
                ctx.strokeStyle = "#fff";
                ctx.stroke();
            });
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";

    }


    /*
     * ======================================================
     * 世界の名前
     * ======================================================
     *
     * 文字は最初に小さな絵として描いておき、毎フレームはそれを貼るだけ
     * （文字の影は描くのが重いため）。
     * 3Dの前後関係の影響を受けず、常に一番手前に出る。
     */

    const LABEL_STYLE = {
        base: { size: 13, ls: 0.26, color: "rgba(244,242,236,0.9)" },
        small: { size: 12, ls: 0.2, color: "rgba(244,242,236,0.9)" },
        river: { size: 14, ls: 0.3, weight: 500, color: "rgba(240,238,232,0.9)", plate: true, narrow: { size: 13, ls: 0.16 } },
        eden: { size: 15, ls: 0.4, color: "#fdfdfb", glow: true, narrow: { size: 13, ls: 0.3 } },
        alias: { size: 13, ls: 0.4, color: "rgba(228,228,234,0.8)" },
        soul: { size: 12, ls: 0.2, color: "rgba(196,238,248,0.9)" },
        abyss: { size: 15, ls: 0.4, color: "rgba(255,196,188,0.95)", glow: true, glowColor: "rgba(255,70,60,0.5)", narrow: { size: 13, ls: 0.3 } },
        outside: { size: 11, ls: 0.45, color: "rgba(185,185,195,0.55)", narrow: { size: 10, ls: 0.2, alpha: 0.7 } }
    };

    const labels = [];

    /*
     * 旅の記録：訪れたことのある世界は、名前の横に小さな灯りがともる
     * （記録は ryu-tuning.js が各世界のページを開いたときに残す）
     */
    let visits = Tuning?.visits?.() || {};
    const visited = (world) => Boolean(world && visits[world]);

    /*
     * 名前どうしが重なったときは、大事な名前を動かさず、
     * あとの名前を上下へ逃がす（逃げ場が無ければ薄くする）。
     * 数字が小さいほど優先。
     */
    const LABEL_PRIORITY = { abyss: 0, eden: 0, fronz: 1, misseo: 1, alias: 2, soul: 3, other: 4 };

    function addLabel(world, text, styleKey, pos, opts = {}) {
        labels.push({
            world, text, styleKey, pos,
            dx: opts.dx || 0, dy: opts.dy || 0,
            color: opts.color || null,
            side: opts.side || "c",
            alpha: 1, seen: opts.seen || "",
            prio: world ? LABEL_PRIORITY[world] ?? 5 : styleKey === "river" ? 6 : 7,
            shift: 0,       // 重なりを避けるための上下のずれ（なめらかに追う）
            crowd: 1,       // 重なって逃げ場が無いときの薄さ
            img: null, lit: null
        });
    }

    addLabel("alias", "エイリアスワールド", "alias", [0, 330, L.aliasZ + 4]);

    rivers.forEach((rv) => {
        addLabel(null, rv.name, "river", [
            rv.d[0] * 345 + rv.p[0] * rv.side * 44,
            rv.d[1] * 345 + rv.p[1] * rv.side * 44,
            L.aliasZ + 7
        ], { color: (() => {
            // 川の色を白に寄せて、暗い大地の上でも読める明るさに
            const [r, g, b] = rv.rgb.map((c) => Math.round(c + (255 - c) * 0.6));
            return `rgba(${r},${g},${b},1)`;
        })() });
    });

    addLabel("soul", "魂界", "soul", [
        Math.cos(rad(140)) * SOUL_R, Math.sin(rad(140)) * SOUL_R, SOUL_Z + 20
    ], { dy: -16 });

    addLabel(null, "龍の世界の外", "outside", [-560, 420, L.aliasZ + 40]);

    // 上の世界と、下の世界の呼び名
    addLabel(null, "美しき場所　プルケェス", "outside", [0, 0, 232], { dx: narrow ? 92 : 300, seen: "above" });
    addLabel(null, "穢らわしき場所　フェドゥス", "outside", [0, 0, mz(70)], { dx: narrow ? -84 : -330, seen: "below" });

    // 名前は結晶の横に添える（真上に置くと、上のフロンズの結晶に隠れてしまう）
    addLabel("misseo", "ミスセオワールド", "base", [0, 0, L.misseoZ + 30], { side: "r", dx: 170 });
    addLabel("fronz", "フロンズワールド", "base", [0, 0, L.fronzZ + 30], { side: "l", dx: -170 });

    // フロンズの名前と並ばないよう、右手前の結晶に添える
    addLabel("other", "その他の世界", "small", [
        otherPos[1][0], otherPos[1][1], otherPos[1][2] + 22
    ], { dy: -12 });

    addLabel("eden", "悠久の楽園", "eden", [0, 0, L.edenZ + 96], { dy: -18 });

    // 刹那の奈落の名前は、真下から見上げたときにだけ浮かぶ
    addLabel("abyss", "刹那の奈落", "abyss", [0, 0, mz(L.edenZ)], { dy: 52 });


    const FONT_FAMILY = '"Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", serif';

    function renderLabelImage(lb, lit) {

        let st = { ...LABEL_STYLE[lb.styleKey] };

        if (narrow) {
            st = { ...st, size: Math.min(st.size, 12), ls: Math.min(st.ls, 0.14), ...(st.narrow || {}) };
        }

        const color = lit ? "#ffffff" : lb.color || st.color;
        const font = `${st.weight || 400} ${st.size}px ${FONT_FAMILY}`;
        const measure = document.createElement("canvas").getContext("2d");
        measure.font = font;

        const chars = [...lb.text];
        const spacing = st.size * st.ls;
        const widths = chars.map((ch) => measure.measureText(ch).width);
        // 訪れた世界の灯り（名前の前に置く小さな結晶）
        const markW = visited(lb.world) ? Math.round(st.size * 1.15) : 0;
        const textW = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1) + markW;

        // 横に添える名前は、結晶へ向かう細い線を引く
        const lineW = lb.side === "c" ? 0 : narrow ? 12 : 22;
        const gap = lb.side === "l" ? st.size * 0.6 : lb.side === "r" ? st.size * 0.8 : 0;
        const pad = 18;
        const w = Math.ceil(textW + lineW + gap + pad * 2);
        const h = Math.ceil(st.size * 1.6 + pad * 2);

        const c = document.createElement("canvas");
        c.width = Math.ceil(w * dpr);
        c.height = Math.ceil(h * dpr);

        const g = c.getContext("2d");
        g.scale(dpr, dpr);
        g.font = font;
        g.textBaseline = "middle";

        const textX = pad + (lb.side === "r" ? lineW + gap : 0);
        const y = h / 2;

        const drawText = (fill) => {
            g.fillStyle = fill;
            let x = textX + markW;
            chars.forEach((ch, i) => {
                g.fillText(ch, x, y);
                x += widths[i] + spacing;
            });
        };

        // 川の名：川の光や杭の線と重なっても読めるように、後ろをうすく暗くする
        if (st.plate) {
            g.save();
            g.translate(w / 2, h / 2);
            g.scale(w / 2, h / 2);
            const m = g.createRadialGradient(0, 0, 0, 0, 0, 1);
            m.addColorStop(0, "rgba(4,4,8,0.72)");
            m.addColorStop(0.55, "rgba(4,4,8,0.5)");
            m.addColorStop(1, "rgba(4,4,8,0)");
            g.fillStyle = m;
            g.fillRect(-1, -1, 2, 2);
            g.restore();
        }

        // 影（画面外に描いた文字の影だけを、ずらして持ってくる）
        const OFF = 4000;
        g.save();
        g.translate(-OFF, 0);
        g.shadowOffsetX = OFF * dpr;
        [[3, "#000"], [8, "#000"], [16, "rgba(0,0,0,0.9)"]].forEach(([blur, col]) => {
            g.shadowBlur = blur * dpr;
            g.shadowColor = col;
            drawText("#000");
        });
        if (st.glow) {
            g.shadowBlur = 12 * dpr;
            g.shadowColor = st.glowColor || "rgba(255,255,255,0.45)";
            drawText("#000");
        }
        g.restore();

        drawText(color);

        if (markW) {
            const mx = textX + markW * 0.38;
            const r = Math.max(2.4, st.size * 0.22);
            g.save();
            g.shadowBlur = 7 * dpr;
            g.shadowColor = "rgba(255,250,235,0.9)";
            g.fillStyle = lit ? "#ffffff" : "rgba(255,252,242,0.92)";
            g.beginPath();
            g.moveTo(mx, y - r * 1.35);
            g.lineTo(mx + r * 0.8, y);
            g.lineTo(mx, y + r * 1.35);
            g.lineTo(mx - r * 0.8, y);
            g.closePath();
            g.fill();
            g.restore();
        }

        if (lineW) {
            g.fillStyle = "rgba(240,238,232,0.45)";
            const lx = lb.side === "l" ? textX + textW + gap : pad;
            g.fillRect(lx, Math.round(y), lineW, 1);
        }

        return {
            canvas: c, w, h, pad, lineW,
            // 横に添える名前の「結晶側の端」が、画像のどこにあるか
            anchorX: lb.side === "l" ? w - pad : lb.side === "r" ? pad : w / 2,
            alpha: st.alpha || 1
        };

    }

    function buildLabels() {
        labels.forEach((lb) => {
            lb.img = renderLabelImage(lb, false);
            lb.lit = renderLabelImage(lb, true);
        });
    }

    // 優先度の高い順（重なりを避けるとき、先に置いたものが動かない）
    const labelsByPrio = () => labels.slice().sort((a, b) => a.prio - b.prio);
    let labelOrder = null;
    let labelsSettling = false;   // 名前が逃げている途中（次のコマも描く）

    function drawLabels() {

        if (!labelOrder) labelOrder = labelsByPrio();
        labelsSettling = false;

        // 下から見上げているほど 1。大地の向こうの名前は薄れ、奈落の名前が現れる
        const belowK = clamp(-cam.ct * 2.5, 0, 1);

        const placed = [];

        labelOrder.forEach((lb) => {

            if (!lb.img) return;

            const viewAlpha = lb.world === "abyss" || lb.seen === "below" ? belowK : lb.seen === "above" ? 1 - belowK : lb.styleKey === "outside" ? 1 : 1 - belowK * 0.94;
            if (viewAlpha < 0.02) return;

            const lift = liftOf(lb.world);
            const q = P(lb.pos[0], lb.pos[1] + spreadOf(lb.world), lb.pos[2] + lift);
            const k = cam.S * q[3];
            // 平面では、楽園の名前を結晶の少し上へ
            const dy = lb.world === "eden" ? lb.dy - 30 * view.flat : lb.dy;
            const isLit = lb.world && (lb.world === selectedWorld || lb.world === hoverKey);
            const img = isLit ? lb.lit : lb.img;

            let x = q[0] + lb.dx * k;
            const y0 = q[1] + dy * k;

            // 画面の端からはみ出さないように寄せる（スマホの縦長画面向け）
            const textW = img.w - img.pad * 2;
            if (lb.side === "l") x = Math.max(x, textW + 6);
            if (lb.side === "r") x = Math.min(x, W - textW - 6);
            if (lb.side === "c") x = clamp(x, textW / 2 + 6, Math.max(textW / 2 + 6, W - textW / 2 - 6));

            /*
             * 文字の箱（線を含む）。すでに置いた名前と重なるなら、
             * 上 → 下 → さらに上 … と逃げ場を探す。
             */
            const bw = img.w - img.pad * 2;
            const bh = img.h - img.pad * 2;
            const left = x - img.anchorX + img.pad;
            const stepY = bh + 4;
            const hitsAt = (yy) => placed.some((b) =>
                left < b.r && left + bw > b.l &&
                yy - bh / 2 < b.b && yy + bh / 2 > b.t
            );

            let target = 0;
            let crowdTarget = 1;
            if (hitsAt(y0 + lb.shift) || hitsAt(y0)) {
                const tries = [0, -1, 1, -2, 2];
                const found = tries.find((n) => !hitsAt(y0 + n * stepY));
                if (found === undefined) {
                    crowdTarget = 0.25;
                } else {
                    target = found * stepY;
                }
            }

            // ガタつかないよう、ずれ・薄さはなめらかに追いかける
            if (reduceMotion) {
                lb.shift = target;
                lb.crowd = crowdTarget;
            } else {
                lb.shift += (target - lb.shift) * 0.22;
                if (Math.abs(target - lb.shift) < 0.3) lb.shift = target;
                lb.crowd += (crowdTarget - lb.crowd) * 0.18;
                if (lb.shift !== target || Math.abs(crowdTarget - lb.crowd) > 0.01) labelsSettling = true;
            }

            const y = y0 + lb.shift;

            if (lb.crowd > 0.5 && viewAlpha > 0.4) {
                placed.push({ l: left - 4, r: left + bw + 4, t: y - bh / 2 - 2, b: y + bh / 2 + 2 });
            }

            ctx.globalAlpha = lb.alpha * img.alpha * lb.crowd * viewAlpha;
            ctx.drawImage(
                img.canvas,
                Math.round(x - img.anchorX), Math.round(y - img.h / 2),
                img.w, img.h
            );

        });

        ctx.globalAlpha = 1;

    }


    /* ---------- 遠い星空（龍の世界の外の、無数の世界） ---------- */

    function drawSky() {

        // 星は「方向」だけを持つ。地図と同じ向きに回し、向こう側の半球を描く
        const Rs = Math.hypot(W, H) * 0.62 * (1 + (view.zoom - 1) * 0.12);
        const cx = W / 2 + view.panX * 0.12 + view.offX * 0.35;
        const cy = H / 2 + view.panY * 0.12 + view.offY * 0.35;
        const dim = 0.5 + 0.5 * clamp(brOf("_"), 0, 1);

        const project = (d) => {
            const x1 = d[0] * cam.cs - d[1] * cam.ss;
            const y1 = d[0] * cam.ss + d[1] * cam.cs;
            const y2 = y1 * cam.ct - d[2] * cam.st;
            const z2 = y1 * cam.st + d[2] * cam.ct;
            return [cx + x1 * Rs, cy + y2 * Rs, z2];
        };

        // 星雲と、銀河の連なる網（暗く、果てなく）。
        // どれもぼけた光なので、小さな画布にまとめて描いてから、一度で大きく敷く
        {
            const f = Math.min(0.25, 400 / Math.max(W, H)), w = Math.ceil(W * f), h = Math.ceil(H * f), g = skyLayer.getContext("2d");
            const mark = [...project([1, 0, 0]), ...project([0, 0, 1]), w * 9, h * 9, dim * 60, ART.deep ? 99 : 0];
            if (!skyLayer.mark || mark.some((v, i) => Math.abs(v - skyLayer.mark[i]) > (slim() ? 1.6 : 0.8))) {
            skyLayer.mark = mark;
            if (skyLayer.width !== w || skyLayer.height !== h) { skyLayer.width = w; skyLayer.height = h; }
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.clearRect(0, 0, w, h);
            g.scale(w / W, h / H);
            g.globalCompositeOperation = "lighter";
            skyNebulae.forEach((nb) => {
                const q = project(nb.d);
                if (q[2] > 0.3) return;
                const size = Rs * nb.size;
                g.globalAlpha = (q[2] < 0 ? 1 : 1 - q[2] / 0.3) * dim;
                g.drawImage(nb.img, q[0] - size / 2, q[1] - size / 2, size, size);
            });
            if (ART.deep) skyDeep.forEach((s) => {
                const q = project(s.d);
                if (q[2] > 0.35) return;
                const size = Rs * s.size, sq = 0.45 + 0.55 * Math.min(1, Math.abs(q[2]) * 1.3);
                if (q[0] + size / 2 < 0 || q[0] - size / 2 > W || q[1] + size / 2 < 0 || q[1] - size / 2 > H) return;
                g.save();
                g.translate(q[0], q[1]);
                // 空の縁へいくほど、奥へ回り込んで細く見える
                g.rotate(Math.atan2(q[1] - cy, q[0] - cx)); g.scale(sq, 1); g.rotate(s.turn);
                g.globalAlpha = clamp((q[2] < 0 ? 1 : 1 - q[2] / 0.35) * dim * s.a, 0, 1);
                g.drawImage(ART.deep[s.img], -size / 2, -size / 2, size, size);
                g.restore();
            });
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = "source-over";
            ctx.drawImage(skyLayer, 0, 0, W, H);
        }
        // ごく遠い銀河：それぞれが、名も知らない世界の集まり
        if (ART.galaxies) {
            ctx.globalCompositeOperation = "lighter";
            for (let i = 0; i < skyGalaxies.length; i += lite ? 2 : 1) {
                const s = skyGalaxies[i], q = project(s.d);
                if (q[2] > 0.2 || q[0] < -30 || q[0] > W + 30 || q[1] < -30 || q[1] > H + 30) continue;
                ctx.globalAlpha = s.a * dim * (q[2] < 0 ? 1 : 1 - q[2] / 0.2);
                ctx.drawImage(ART.galaxies[s.img], q[0] - s.size / 2, q[1] - s.size / 2, s.size, s.size);
            }
        }
        ctx.globalCompositeOperation = "source-over";

        // 星
        const stepN = lite ? 2 : 1;
        for (let i = 0; i < skyStars.length; i += stepN) {
            const s = skyStars[i];
            const q = project(s.d);
            if (q[2] > 0.25) continue;
            if (q[0] < -4 || q[0] > W + 4 || q[1] < -4 || q[1] > H + 4) continue;
            const fade = q[2] < 0 ? 1 : 1 - q[2] / 0.25;
            const tw = s.tw && !reduceMotion ? 0.6 + 0.4 * Math.sin(time * (TAU / s.tw) + s.ph) : 1;
            ctx.globalAlpha = s.a * fade * tw * dim;
            if (s.glow) {
                const g = 14;
                ctx.drawImage(STAR_GLOW, q[0] - g / 2, q[1] - g / 2, g, g);
            }
            ctx.fillStyle = s.fill;
            ctx.fillRect(q[0] - s.size / 2, q[1] - s.size / 2, s.size, s.size);
        }

        ctx.globalAlpha = 1;

    }


    /* ---------- 1フレーム ---------- */

    function render() {

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        setupCamera();

        hits.length = 0;
        prims.length = 0;
        bakes = 0;

        // 奈落を見ているとき（真下から・奈落を選んだとき）は、背景がうっすら濁る（黒い根を浮かび上がらせる）
        const ashK = Math.max(clamp(-cam.ct * 1.6, 0, 1), ash.k);
        if (ashK > 0.005) {
            ctx.fillStyle = `rgba(140,52,42,${(0.13 * ashK).toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
        }

        if (window.__prof) {
            const t0 = performance.now();
            drawSky();
            window.__prof.sky = (window.__prof.sky || 0) + performance.now() - t0;
        } else drawSky();

        // 真上〜真横（傾き90°まで）は上から、それを越えたら下から見ている
        const fromBelow = cam.ct < 0;

        const pf = window.__prof;
        const tm = (name, fn) => {
            if (!pf) return fn();
            const t0 = performance.now();
            fn();
            pf[name] = (pf[name] || 0) + performance.now() - t0;
        };
        const drawUpper = () => {
            tm("u.wings", drawEdenWings);
            tm("u.collect", collectScene);
            prims.sort((a, b) => a.d - b.d);
            if (window.__prof) window.__prof.nprims = (window.__prof.nprims || 0) + prims.length;
            tm("u.draw", () => { for (let i = 0; i < prims.length; i++) prims[i].fn(); });
            prims.length = 0;
            ctx.setLineDash([]);
            drawEdenLight();
            flushHeavenLabels();
        };

        if (fromBelow) {
            // 下から：龍の世界 → 大地 → 奈落（一番手前）
            tm("upper", drawUpper);
            tm("ground", () => drawGround(true));
            tm("abyss", () => drawAbyss(true));
        } else {
            // 上から：奈落 → 大地 → 龍の世界（一番手前）
            tm("abyss", () => drawAbyss());
            tm("ground", () => drawGround());
            tm("upper", drawUpper);
        }

        drawLabels();

    }


    /*
     * ======================================================
     * 時間の進行
     * ======================================================
     */

    let autoSpin = !reduceMotion;
    let intro = null;
    let stepIntroActive = false;
    let running = false;
    let lastTime = 0;
    let lastDraw = -Infinity;
    let interacting = false;
    let ambientFps = 30;

    // 端末の性能を見て、重ければ自動で軽くする（形・配置・操作はそのまま）
    const perf = { cost: [], gaps: [], decided: false };

    function watchPerformance(cost, gap) {

        if (perf.decided) return;

        perf.cost.push(cost);
        if (gap < 1000) perf.gaps.push(gap);

        // とても重い端末では45枚を待たず、2秒半で決める
        perf.from = perf.from || performance.now();
        if (perf.cost.length < 45 && (perf.cost.length < 8 || performance.now() - perf.from < 2500)) return;

        perf.decided = true;

        const median = (arr) => arr.slice().sort((a, b) => a - b)[arr.length >> 1];

        if (median(perf.cost) > 8 || median(perf.gaps) > 40) {
            lite = true;
            ambientFps = 24;
            page.classList.add("is-lite");
            resize();
        }

    }

    // 選んだ直後・閉じた直後だけ true
    let glideUntil = 0;
    const gliding = () => performance.now() < glideUntil;

    function approach(cur, target, k, eps) {
        const next = cur + (target - cur) * k;
        return Math.abs(target - next) < eps ? target : next;
    }

    function step(dt) {

        const k = 1 - Math.exp(-dt / 0.35);

        // 到着の演出（真上 → 斜め）。操作で目標が変えられたら打ち切る
        if (intro) {
            if (view.tiltTarget !== intro.lastTilt || view.spinTarget !== intro.lastSpin) {
                intro = null;
            } else {
                const u = clamp((performance.now() - intro.start) / intro.dur, 0, 1);
                const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
                view.tilt = view.tiltTarget = intro.tilt0 + (intro.tilt1 - intro.tilt0) * e;
                view.spin = view.spinTarget = intro.spin0 + (intro.spin1 - intro.spin0) * e;
                intro.lastTilt = view.tiltTarget;
                intro.lastSpin = view.spinTarget;
                if (u >= 1) intro = null;
                else {
                    stepIntroActive = true;
                }
            }
        }

        if (autoSpin && !intro) view.spinTarget += dt * 1.6;

        view.tilt = approach(view.tilt, view.tiltTarget, k, 0.01);
        view.spin = approach(view.spin, view.spinTarget, k, 0.01);
        // 世界へ寄る・離れるときは、指での拡大よりゆっくり
        const kz = 1 - Math.exp(-dt / (gliding() ? 0.42 : 0.12));
        view.zoom = approach(view.zoom, view.zoomTarget, kz, 0.0005);
        view.panX = approach(view.panX, view.panXTarget, kz, 0.3);
        view.panY = approach(view.panY, view.panYTarget, kz, 0.3);
        view.offX = approach(view.offX, view.offXTarget, k, 0.3);
        view.offY = approach(view.offY, view.offYTarget, k, 0.3);
        view.flat = approach(view.flat, view.flatTarget, k, 0.001);

        // エイリアス選択時だけ、世界全体がゆっくり沈む
        const slow = selectedWorld === "alias";
        const kb = 1 - Math.exp(-dt / (slow ? 0.6 : 0.33));
        const kl = 1 - Math.exp(-dt / (slow ? 0.6 : 0.3));

        let changing = false;

        Object.keys(tone).forEach((key) => {
            const t = tone[key];
            const br = targetBr(key);
            // 選んだ世界は浮き上がる（逆さの奈落は、下へ沈み込む）
            const lift = key === selectedWorld ? (key === "abyss" ? -22 : 22) : 0;
            t.br = approach(t.br, br, kb, 0.003);
            t.lift = approach(t.lift, lift, kl, 0.05);
            if (t.br !== br || t.lift !== lift) changing = true;
        });

        {
            const hv = selectedWorld === "eden" || edenHovered ? 1 : 0;
            heavens.k = approach(heavens.k, hv, 1 - Math.exp(-dt / 0.5), 0.002);
            if (heavens.k !== hv) changing = true;
            const target = selectedWorld === "abyss" ? 1 : 0;
            ash.k = approach(ash.k, target, 1 - Math.exp(-dt / 0.8), 0.002);
            if (ash.k !== target) changing = true;
        }

        const radiant = edenHovered || selectedWorld === "eden";
        const ka = 1 - Math.exp(-dt / (radiant ? 0.3 : 0.5));
        aura.op = approach(aura.op, radiant ? 1 : 0.42, ka, 0.002);
        aura.scale = approach(aura.scale, radiant ? 1.08 : 0.68, ka, 0.001);
        aura.rays = approach(aura.rays, radiant ? 1 : 0.25, ka, 0.002);
        aura.dim = approach(aura.dim, selectedWorld && selectedWorld !== "eden" ? 0.3 : 1, kb, 0.002);

        if (aura.op !== (radiant ? 1 : 0.42) || aura.scale !== (radiant ? 1.08 : 0.68)) changing = true;

        labels.forEach((lb) => {
            const target = selectedWorld && lb.world !== selectedWorld ? 0.32 : 1;
            lb.alpha = approach(lb.alpha, target, kb, 0.003);
            if (lb.alpha !== target) changing = true;
        });

        const settled =
            view.tilt === view.tiltTarget &&
            view.spin === view.spinTarget &&
            view.zoom === view.zoomTarget &&
            view.panX === view.panXTarget &&
            view.panY === view.panYTarget &&
            view.offX === view.offXTarget &&
            view.offY === view.offYTarget &&
            view.flat === view.flatTarget;

        if (labelsSettling) changing = true;
        if (stepIntroActive) {
            changing = true;
            stepIntroActive = false;
        }

        // 自動回転だけなら、ゆっくりなので毎秒30コマで十分
        return changing || !(settled || (autoSpin && view.tilt === view.tiltTarget));

    }

    function loop(now) {

        const dt = Math.min(0.1, (now - lastTime) / 1000 || 0.016);
        lastTime = now;

        if (!reduceMotion) time += dt;

        const moving = step(dt);
        const fast = moving || interacting;
        const interval = fast ? 0 : 1000 / ambientFps;

        if (now - lastDraw >= interval - 2) {
            const t0 = performance.now();
            render();
            watchPerformance(performance.now() - t0, now - lastDraw);
            lastDraw = now;
        }

        if (fast || !reduceMotion || autoSpin) {
            window.requestAnimationFrame(loop);
        } else {
            running = false;
        }

    }

    function wake() {
        if (running) return;
        running = true;
        lastTime = performance.now();
        window.requestAnimationFrame(loop);
    }


    /*
     * ======================================================
     * 画面の大きさ
     * ======================================================
     */

    function resize() {

        const rect = stage.getBoundingClientRect();
        const wasNarrow = narrow;

        W = Math.max(1, rect.width);
        H = Math.max(1, rect.height);
        narrow = W <= 700;

        // 高解像度の画面でも、描く量は控えめに（見た目はほぼ変わらない）
        const maxDpr = lite ? 1.25 : 1.75;
        const nextDpr = RyuPace.fit(maxDpr);
        const dprChanged = nextDpr !== dpr;
        dpr = nextDpr;

        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        canvas.style.width = `${W}px`;
        canvas.style.height = `${H}px`;

        // スマホの縦長画面では、外周の漂う結晶が少し切れても地図を大きく見せる
        const tall = narrow && H / W > 1.5;
        const fitWidth = tall ? 740 : narrow ? 820 : 1180;
        fitScale = Math.min(W / fitWidth, H / 1220);
        portraitDrop = tall ? H * 0.075 : 0;

        if (dprChanged || wasNarrow !== narrow || !labels[0].img) buildLabels();

        if (selectedWorld) focusOn(selectedWorld);

        lastDraw = -Infinity;
        wake();

    }

    // resize() は下の makeRoomForPanel を使うため、関数の定義後に呼ぶ


    /*
     * ======================================================
     * 当たり判定
     * ======================================================
     */

    function inPoly(pts, x, y) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const xi = pts[i][0];
            const yi = pts[i][1];
            const xj = pts[j][0];
            const yj = pts[j][1];
            if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
                inside = !inside;
            }
        }
        return inside;
    }

    function distToSeg(px, py, a, b) {
        const vx = b[0] - a[0];
        const vy = b[1] - a[1];
        const t = clamp(((px - a[0]) * vx + (py - a[1]) * vy) / (vx * vx + vy * vy || 1), 0, 1);
        return Math.hypot(px - (a[0] + vx * t), py - (a[1] + vy * t));
    }

    function distTo(h, x, y) {
        if (h.kind === "circle") return Math.max(0, Math.hypot(x - h.x, y - h.y) - h.r);
        if (inPoly(h.pts, x, y)) return 0;
        let d = Infinity;
        for (let i = 0; i < h.pts.length; i++) {
            d = Math.min(d, distToSeg(x, y, h.pts[i], h.pts[(i + 1) % h.pts.length]));
        }
        return d;
    }

    /*
     * 触れた点の世界を探す。
     *   1. 形の中に入っている世界のうち、一番手前のもの
     *   2. （指の場合）少し外れていても、近くにある世界
     *   3. 大地（エイリアス）の外側の輪
     */
    function hitTest(x, y, tolerance) {

        let best = null;

        hits.forEach((h) => {
            if (h.kind === "annulus") return;
            if (distTo(h, x, y) === 0 && (!best || h.d > best.d)) best = h;
        });

        if (best) return best.world;

        if (tolerance > 0) {
            let near = null;
            let nearD = tolerance;
            hits.forEach((h) => {
                if (h.kind === "annulus") return;
                const d = distTo(h, x, y);
                if (d < nearD) {
                    nearD = d;
                    near = h;
                }
            });
            if (near) return near.world;
        }

        const ground = hits.find((h) => h.kind === "annulus");

        if (ground && inPoly(ground.outer, x, y) && !inPoly(ground.inner, x, y)) {
            return "alias";
        }

        return null;

    }


    /*
     * ======================================================
     * 世界の選択
     * ======================================================
     *
     * 同じ世界 → 解除
     * 別の世界 → 切り替え（一度閉じてから開き直さない）
     * 何もない所 → 解除
     */

    const worldPanel = document.getElementById("world-panel");
    const panelEyebrow = document.getElementById("panel-eyebrow");
    const panelName = document.getElementById("panel-name");
    const panelDesc = document.getElementById("panel-desc");
    const panelLink = document.getElementById("panel-link");
    const panelClose = document.getElementById("panel-close");
    const panelSoon = document.getElementById("panel-soon");

    function updateEdenRadiance() {
        page.classList.toggle("is-eden-radiant", edenHovered || selectedWorld === "eden");
        wake();
    }

    /*
     * パネルを開いたら、地図をパネルの無い側へ少し寄せて、
     * 選んだ世界がパネルに隠れないようにする
     * （PC：左へ／スマホ：下からのパネルなので上へ）。
     */
    // 選んだ世界へ寄る。選ぶ前の眺めは覚えておいて、閉じたら戻す
    const FOCUS = { eden: [L.edenZ, 1.6], fronz: [L.fronzZ, 1.75], misseo: [L.misseoZ, 1.75], other: [60, 1.18], soul: [-60, 1.18], alias: [L.aliasZ, 1.1], abyss: [mz(L.fronzZ) + 10, 1.45] };
    const ABYSS_TILT = 101;
    let before = null;

    function focusOn(key) {
        const f = FOCUS[key];
        if (!f || flatMode) { makeRoomForPanel(true); return; }
        if (!before) before = { zoom: view.zoomTarget, panX: view.panXTarget, panY: view.panYTarget };
        // 奈落だけは、大地の下へもぐって、垂れた根を少し見上げる。ほかを選ぶか閉じたら、元の傾きへ戻す
        if (view.tiltTarget === ABYSS_TILT && before.tilt !== undefined) view.tiltTarget = before.tilt;
        if (key === "abyss" && view.tiltTarget < 92) { before.tilt = view.tiltTarget; view.tiltTarget = ABYSS_TILT; }
        view.offXTarget = view.offYTarget = 0;
        // 寄り終わった先での見え方を先に計算して、パネルの無い側の真ん中へ来るようにする
        const keep = { ...view }, zoom = 1 + (f[1] - 1) * (narrow ? 0.45 : 1);
        Object.assign(view, { zoom, panX: 0, panY: 0, offX: 0, offY: 0, tilt: view.tiltTarget, spin: view.spinTarget });
        setupCamera();
        const q = P(0, 0, f[0]);
        Object.assign(view, keep);
        setupCamera();
        view.zoomTarget = zoom;
        view.panXTarget = (narrow ? W / 2 : (W - worldPanel.offsetWidth * 0.86) / 2) - q[0];
        view.panYTarget = H * (narrow ? 0.31 : 0.47) - q[1];
        wake();
    }

    function makeRoomForPanel(open) {
        view.offXTarget = open && !narrow ? -worldPanel.offsetWidth * 0.42 : 0;
        view.offYTarget = (open && narrow ? -H * 0.16 : 0) - (open && selectedWorld === "abyss" ? H * (narrow ? 0.22 : 0.34) : 0);
        wake();
    }

    function stopAuto() {
        autoSpin = false;
        hint?.classList.add("is-gone");
    }

    function clearSelection() {

        if (selectedWorld) {
            sound.cue("close");
            sound.mood("base");
        }

        selectedWorld = null;

        page.classList.remove("is-alias", "is-eden-dim");
        updateEdenRadiance();

        worldPanel.classList.remove("is-open");
        worldPanel.setAttribute("aria-hidden", "true");

        makeRoomForPanel(false);
        if (before) {
            view.zoomTarget = before.zoom;
            view.panXTarget = before.panX;
            view.panYTarget = before.panY;
            if (view.tiltTarget === ABYSS_TILT && before.tilt !== undefined) view.tiltTarget = before.tilt;
            before = null;
        }

    }

    function selectWorld(key) {

        const data = WORLD_DATA[key];

        if (!data) return;

        selectedWorld = key;

        sound.select(key);
        sound.mood(["eden", "alias", "abyss", "soul"].includes(key) ? key : "base");

        page.classList.toggle("is-alias", key === "alias");
        page.classList.toggle("is-eden-dim", key !== "eden");
        updateEdenRadiance();

        // 一度訪れた世界には、小さく「訪れた世界」と添える
        panelEyebrow.textContent = visited(key) ? `${data.title}　·　訪れた世界` : data.title;
        panelName.textContent = data.name;
        if (data.yomi) {
            const ruby = document.createElement("ruby"), rt = document.createElement("rt");
            rt.textContent = data.yomi; ruby.append(data.name, rt); panelName.replaceChildren(ruby);
        }
        panelDesc.textContent = data.description;
        panelLink.href = data.url;

        // まだページの無い世界は、リンクの代わりに「準備中」と添える
        const ready = true;
        panelLink.hidden = !ready;
        panelSoon.hidden = ready;

        worldPanel.classList.add("is-open");
        worldPanel.setAttribute("aria-hidden", "false");

        focusOn(key);

    }

    function toggleWorld(key) {

        glideUntil = performance.now() + 2200;

        stopAuto();

        if (selectedWorld === key) clearSelection();
        else selectWorld(key);

    }

    function setHover(key) {
        if (key === hoverKey) return;
        if (key) sound.cue("tick");
        hoverKey = key;
        stage.classList.toggle("is-pointing", Boolean(key));
        wake();
    }

    resize();

    // 世界のページから「戻る」で帰ってきたとき、旅の記録を読み直して灯りを更新する
    window.addEventListener("pageshow", (e) => {
        if (!e.persisted) return;
        visits = Tuning?.visits?.() || {};
        buildLabels();
        lastDraw = -Infinity;
        wake();
    });

    if ("ResizeObserver" in window) {
        new ResizeObserver(resize).observe(stage);
    } else {
        window.addEventListener("resize", resize);
    }

    // 明朝体の読み込みが終わったら、文字を描き直す
    document.fonts?.load(`13px ${FONT_FAMILY}`).then(() => {
        buildLabels();
        lastDraw = -Infinity;
        wake();
    }).catch(() => {});


    /*
     * ======================================================
     * 操作
     * ======================================================
     *
     * ドラッグ（1本指）        … 回す・傾ける
     * ピンチ（2本指）／ホイール … 拡大・縮小（2本指で動かすと、ずらせる）
     * タップ／クリック          … 世界を選ぶ
     */

    function updateHint() {
        if (!hint) return;
        hint.textContent = coarse
            ? (flatMode ? "ドラッグで動かす・ピンチで拡大・タップで選ぶ" : "ドラッグで回す・ピンチで拡大・タップで選ぶ")
            : flatMode
                ? "ドラッグで動かす ／ ホイールで拡大"
                : "ドラッグで回す・傾ける ／ ホイールで拡大";
    }

    updateHint();

    // 到着：真上からの同心円 → ゆっくり傾いて、縦の軸が見えてくる
    if (flatMode) {
        view.flat = view.flatTarget = 1;
        view.spin = view.spinTarget = 0;
        autoSpin = false;
    }

    if (reduceMotion) {
        view.tilt = view.tiltTarget = restTilt();
        view.spin = view.spinTarget = 0;
    } else {
        /*
         * 以前は 1.2秒待ってから目標値を切り替えていたため、
         * 動き出しが一番速い（急にガクッと傾く）動きになっていた。
         * ページが浮かび上がるのと重ねて、ゆっくり動き出し・ゆっくり止まる
         * 曲線で傾ける。途中で触られたら、そこで演出をやめて操作を優先する。
         */
        intro = {
            start: performance.now() + 500,
            dur: 2800,
            tilt0: view.tilt, tilt1: restTilt(),
            spin0: view.spin, spin1: flatMode ? view.spin : 0,
            lastTilt: view.tiltTarget, lastSpin: view.spinTarget
        };
    }

    wake();

    const pointers = new Map();
    let gesture = null;

    const local = (e) => {
        const r = stage.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
    };

    function clampPan() {
        const mx = W * 0.5 * view.zoomTarget;
        const my = H * 0.5 * view.zoomTarget;
        view.panXTarget = clamp(view.panXTarget, -mx, mx);
        view.panYTarget = clamp(view.panYTarget, -my, my);
    }

    /* 指定した点を中心に拡大・縮小する（指の下の世界がずれないように） */
    function zoomAround(nextZoom, x, y, base = null) {

        const from = base || { zoom: view.zoomTarget, panX: view.panXTarget, panY: view.panYTarget, x, y };
        const z = clamp(nextZoom, ZOOM_MIN, ZOOM_MAX);
        const r = z / from.zoom;

        view.zoomTarget = z;
        view.panXTarget = x - W / 2 - (from.x - W / 2 - from.panX) * r;
        view.panYTarget = y - H / 2 - (from.y - H / 2 - from.panY) * r;

        clampPan();
        updateResetButton();
        wake();

    }

    function startDrag(id, x, y, moved) {
        gesture = {
            type: "drag", id, x, y, moved,
            tilt: view.tiltTarget, spin: view.spinTarget,
            panX: view.panXTarget, panY: view.panYTarget
        };
    }

    function startPinch() {
        const [a, b] = [...pointers.values()];
        gesture = {
            type: "pinch",
            dist: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
            x: (a[0] + b[0]) / 2,
            y: (a[1] + b[1]) / 2,
            zoom: view.zoomTarget,
            panX: view.panXTarget,
            panY: view.panYTarget
        };
    }

    stage.addEventListener("pointerdown", (event) => {

        if (event.pointerType === "mouse" && event.button !== 0) return;

        const p = local(event);
        pointers.set(event.pointerId, p);

        try { stage.setPointerCapture(event.pointerId); } catch (e) { /* 無視 */ }

        interacting = true;

        if (pointers.size === 1) {
            startDrag(event.pointerId, p[0], p[1], false);
        } else if (pointers.size === 2) {
            stopAuto();
            startPinch();
        }

        wake();

    });

    stage.addEventListener("pointermove", (event) => {

        const p = local(event);

        if (pointers.has(event.pointerId)) {

            pointers.set(event.pointerId, p);

            if (gesture?.type === "pinch" && pointers.size >= 2) {

                const [a, b] = [...pointers.values()];
                const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
                const mx = (a[0] + b[0]) / 2;
                const my = (a[1] + b[1]) / 2;

                zoomAround(gesture.zoom * (dist / gesture.dist), mx, my, gesture);

            } else if (gesture?.type === "drag" && gesture.id === event.pointerId) {

                const dx = p[0] - gesture.x;
                const dy = p[1] - gesture.y;

                if (!gesture.moved && Math.hypot(dx, dy) > (event.pointerType === "mouse" ? 5 : 10)) {
                    gesture.moved = true;
                    gesture.x = p[0];
                    gesture.y = p[1];
                    stopAuto();
                    stage.classList.add("is-dragging");
                    setHover(null);
                    tip?.classList.remove("is-shown");
                }

                if (gesture.moved) {
                    // 下へドラッグすると手前に起き上がり、真上からの視点へ近づく
                    const ddx = p[0] - gesture.x;
                    const ddy = p[1] - gesture.y;
                    if (flatMode) {
                        // 平面の眺め：地図そのものをずらす
                        view.panXTarget = gesture.panX + ddx;
                        view.panYTarget = gesture.panY + ddy;
                        clampPan();
                    } else {
                        const touchK = event.pointerType === "mouse" ? 1 : 0.85;
                        view.tiltTarget = clampTilt(gesture.tilt - ddy * 0.22 * touchK);
                        view.spinTarget = gesture.spin + ddx * 0.28 * touchK;
                    }
                    wake();
                }

            }

            return;

        }

        // マウスを合わせているだけのとき：世界を淡く光らせ、名前を添える
        if (event.pointerType !== "mouse") return;

        const key = hitTest(p[0], p[1], 4);

        setHover(key);

        const overEden = key === "eden";
        if (overEden !== edenHovered) {
            edenHovered = overEden;
            updateEdenRadiance();
        }

        // 名前の見えている大きな世界には出さず、数の多い小さな世界にだけ添える
        if (tip) {
            if (key === "soul" || key === "other") {
                tip.textContent = WORLD_DATA[key].name;
                tip.style.transform = `translate(${event.clientX + 16}px, ${event.clientY + 14}px)`;
                tip.classList.add("is-shown");
            } else {
                tip.classList.remove("is-shown");
            }
        }

    });

    function endPointer(event) {

        if (!pointers.has(event.pointerId)) return;

        const p = local(event);
        const wasTap =
            event.type === "pointerup" &&
            gesture?.type === "drag" &&
            gesture.id === event.pointerId &&
            !gesture.moved;

        pointers.delete(event.pointerId);

        if (wasTap) {
            const key = hitTest(p[0], p[1], event.pointerType === "mouse" ? 4 : 26);
            if (key) toggleWorld(key);
            else if (selectedWorld) clearSelection();
        }

        if (pointers.size === 1) {
            // ピンチの後に残った指で、そのまま回し続けられるように
            const [id, q] = [...pointers.entries()][0];
            startDrag(id, q[0], q[1], true);
        } else if (pointers.size === 0) {
            gesture = null;
            interacting = false;
            stage.classList.remove("is-dragging");
        }

        wake();

    }

    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);

    stage.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "mouse") return;
        tip?.classList.remove("is-shown");
        setHover(null);
        if (edenHovered) {
            edenHovered = false;
            updateEdenRadiance();
        }
    });

    /* ---------- ホイール（トラックパッドのピンチも含む） ---------- */

    stage.addEventListener(
        "wheel",
        (event) => {
            event.preventDefault();
            stopAuto();
            const [x, y] = local(event);
            const k = event.ctrlKey ? 0.01 : 0.0015;
            zoomAround(view.zoomTarget * Math.exp(-event.deltaY * k), x, y);
        },
        { passive: false }
    );

    /* ---------- 視点を戻す ---------- */

    function updateResetButton() {
        if (!resetButton) return;
        const changed =
            Math.abs(view.zoomTarget - 1) > 0.02 ||
            Math.abs(view.panXTarget) > 4 ||
            Math.abs(view.panYTarget) > 4 ||
            Math.abs(view.tiltTarget - restTilt()) > 3;
        resetButton.classList.toggle("is-shown", changed);
    }

    resetButton?.addEventListener("click", () => {
        stopAuto();
        view.zoomTarget = 1;
        view.panXTarget = 0;
        view.panYTarget = 0;
        view.tiltTarget = restTilt();
        updateResetButton();
        sound.cue("close");
        wake();
    });

    stage.addEventListener("pointerup", updateResetButton);
    // 指で動かし始めたら、すぐ手についてくるように
    stage.addEventListener("pointerdown", () => { glideUntil = 0; });
    stage.addEventListener("wheel", () => { glideUntil = 0; }, { passive: true });

    /* ---------- キーボード ---------- */

    window.addEventListener("keydown", (event) => {

        const step = {
            ArrowUp: [6, 0],
            ArrowDown: [-6, 0],
            ArrowLeft: [0, -10],
            ArrowRight: [0, 10]
        }[event.key];

        if (step && flatMode) {
            event.preventDefault();
            view.panXTarget -= step[1] * 4;
            view.panYTarget += step[0] * 6;
            clampPan();
            updateResetButton();
            wake();
        } else if (step) {
            event.preventDefault();
            stopAuto();
            view.tiltTarget = clampTilt(view.tiltTarget + step[0]);
            view.spinTarget += step[1];
            updateResetButton();
            wake();
        }

        if (event.key === "+" || event.key === "=") zoomAround(view.zoomTarget * 1.15, W / 2, H / 2);
        if (event.key === "-") zoomAround(view.zoomTarget / 1.15, W / 2, H / 2);

        if (event.key === "Escape") clearSelection();

    });

    /* ---------- キーボード・読み上げ用の一覧 ---------- */

    document.querySelectorAll("#world-index button").forEach((btn) => {
        btn.addEventListener("click", () => toggleWorld(btn.dataset.world));
    });

    const edenIndexButton = document.querySelector('#world-index [data-world="eden"]');

    edenIndexButton?.addEventListener("focus", () => {
        edenHovered = true;
        updateEdenRadiance();
    });

    edenIndexButton?.addEventListener("blur", () => {
        edenHovered = false;
        updateEdenRadiance();
    });

    panelClose?.addEventListener("click", clearSelection);

    /* ---------- 調律が変わったとき ---------- */

    window.addEventListener("ryu-tuning", (event) => {

        const { key, value } = event.detail;

        if (key === "motion") {
            reduceMotion = value === "off";
            if (reduceMotion) autoSpin = false;
        }

        if (key === "view") {
            flatMode = value === "flat";
            view.flatTarget = flatMode ? 1 : 0;
            view.tiltTarget = restTilt();
            // 平面は北を上に固定する（回さない）
            if (flatMode) view.spinTarget = Math.round(view.spinTarget / 360) * 360;
            stopAuto();
            updateHint();
            updateResetButton();
        }

        lastDraw = -Infinity;
        wake();

    });

    // 別のタブに移っている間は描かない（電池の節約）
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            lastTime = performance.now();
            wake();
        }
    });

    // 確認用（開発時のみ使う）
    window.__worldMap = { view, hitTest: (x, y) => hitTest(x, y, 26), selectWorld, get lite() { return lite; }, bench(n = 60) { const t0 = performance.now(); for (let i = 0; i < n; i++) { time += 0.016; render(); } return { ms: (performance.now() - t0) / n, prims: prims.length }; } };

});