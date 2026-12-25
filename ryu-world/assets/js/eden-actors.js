/* =========================================================
   龍の世界 / 悠久の楽園 ― 動く姿
   =========================================================
   作者の絵を関節ごとの部品に分けたもの（assets/eden/places/rig/、分け方は tools/eden-rig/cut.py）を、
   関節で回して動かす。絵そのものを曲げたり、裏返したりはしない。
   エカマータの翼は一枚のまま。体の側の切り口は動かさず、外の羽根ほど大きく開くので、二重にも途切れにもならない。

     EdenRigs(置き場所)          … 部品を描く。ekamata / lilin / dove
     EdenActors.mount(箱, 名)    … 「楽園の者たち」などで、箱の中にひとり（ひと組）を動かして見せる
                                    名：dragon / seraph / sephirot / ekamata / lilin / angels
   絵のない者は、まだ動かせない。絵が届いたら、部品を足してここに書く。
   ========================================================= */

window.EdenRigs = function (base) {

    "use strict";

    const wings = window.EdenRigs.wings;

    const TAU = Math.PI * 2, DEG = Math.PI / 180, pics = {};

    // 小さく描くときにちらつかないよう、半分ずつ縮めた絵を持っておく
    function pic(n, px) {
        let p = pics[n];
        if (!p) { p = pics[n] = { im: new Image(), s: [] }; p.im.src = base + "rig/" + n + ".webp"; }
        if (!p.im.complete || !p.im.naturalWidth) return null;
        let src = p.im, w = p.im.naturalWidth, h = p.im.naturalHeight, i = 0;
        while (w > px * 2 && w > 24) {
            w = Math.ceil(w / 2); h = Math.ceil(h / 2);
            if (!p.s[i]) { const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(src, 0, 0, w, h); p.s[i] = c; }
            src = p.s[i++];
        }
        return src;
    }

    // 絵の中の (px, py) を軸に、a だけ回して置く。ox, oy は体の中心
    function piece(c, n, w, h, ox, oy, px, py, a, dx, dy) {
        const im = pic(n, w * (c._d || 1));
        if (!im) return false;
        c.save();
        c.translate((px - ox) * w + (dx || 0), (py - oy) * h + (dy || 0));
        if (a) c.rotate(a);
        c.drawImage(im, -px * w, -py * h, w, h);
        c.restore();
        return true;
    }

    const LILIN = [[507, 284, 268 / 507, 87 / 284], [296, 294, 176.5 / 296, 193.5 / 294], [600, 380, 313 / 600, 99.5 / 380]];

    return {
        // w 絵の横幅、t 時刻、o.fan 翼の開き（-1 たたむ〜1 開く）、o.look 顔の向き（-1〜1）、o.eye 瞳の向き [x, y]、o.tail 尾 [ゆれ幅, 位相, 上下]、o.halo 光輪 [傾き, 横, 縦, 平たさ]、o.tilt 体の傾き
        ekamata(c, x, y, w, t, o) {
            o = o || {};
            const h = w * 928 / 1400, ox = 0.35, oy = 0.45;
            c.save(); c.translate(x, y); c.rotate(o.tilt || 0);
            const q = wings.draw(base, w * (c._d || 1), t, o);
            if (q) { const k = w / 1400; c.drawImage(q.cv, 0, q.cv.height - q.h, q.w, q.h, (-150 - ox * 1400) * k, (-170 - oy * 928) * k, 1700 * k, 1260 * k); }
            else for (const n of ["ek-body", "ek-wl", "ek-wr", "ek-head", "ek-iris", "ek-halo"]) piece(c, n, w, h, ox, oy, 0.345, 0.20, 0);
            c.restore();
        },
        // k 三つの姿のどれか、ph 羽ばたきの位相、o.lx o.ly 瞳の向き、o.weak 弱り（0〜1）
        lilin(c, k, x, y, w, ph, o) {
            o = o || {};
            const [iw, ih, cx, cy] = LILIN[k], h = w * ih / iw, n = "li" + (k + 1), s = Math.sin(ph), a = (6 + 21 * s) * DEG * (1 - 0.55 * (o.weak || 0)) - 16 * DEG * (o.weak || 0), r = w * 0.016;
            c.save(); c.translate(x, y - s * h * 0.07); if (o.flip < 0) c.scale(-1, 1); c.rotate(o.tilt || 0);
            piece(c, n + "-wl", w, h, cx, cy, cx, cy, a);
            piece(c, n + "-wr", w, h, cx, cy, cx, cy, -a);
            piece(c, n + "-ball", w, h, cx, cy, cx, cy, 0);
            piece(c, n + "-iris", w, h, cx, cy, cx, cy, 0, (o.lx || 0) * r * (o.flip < 0 ? -1 : 1), (o.ly || 0) * r);
            c.restore();
        },
        // 鳩。fly 0 とまっている／1 飛んでいる、ph 羽ばたき
        dove(c, x, y, w, ph, o) {
            o = o || {};
            const h = w * 631 / 593, ox = 0.55, oy = 0.62, up = Math.cos(ph);
            const wing = (dx, dim) => {
                const im = pic("dv-wing", w * (c._d || 1));
                if (!im) return;
                c.save(); c.globalAlpha *= dim; c.translate((0.62 - ox) * w + dx, (0.42 - oy) * h);
                c.rotate((up > 0 ? 6 : -14) * DEG * Math.abs(up)); c.scale(1, up * 0.86 + (up < 0 ? -0.10 : 0.10));
                c.drawImage(im, -0.62 * w, -0.42 * h, w, h); c.restore();
            };
            c.save(); c.translate(x, y); if (o.flip < 0) c.scale(-1, 1); c.rotate(o.tilt || 0);
            if (o.open) wing(w * 0.05, 0.72);
            piece(c, o.fly ? "dv-fly" : "dv-body", w, h, ox, oy, 0.55, 0.85, o.nod || 0);
            if (o.open) wing(0, 1);
            c.restore();
        },
        ready: (n) => !!pic(n, 99999)
    };

};


/* エカマータの、翼の開き・尾のゆれ・頭と瞳の動き。
   絵を細かい網目に分け、網目の点を平らな面の中で動かす。描けない端末では、元の絵のまま置く */
window.EdenRigs.wings = (function () {

    "use strict";

    const NAMES = ["ek-body", "ek-wl", "ek-wr", "ek-head", "ek-iris", "ek-halo"], NX = 56, NY = 40;
    let gl = null, cv = null, prog = null, u = {}, tex = {}, state = 0, count = 0;

    const VS = `#version 300 es
        in vec2 p; out vec2 v; uniform int kind; uniform vec4 fan; uniform vec3 tail; uniform vec3 head; uniform vec4 halo;
        vec2 rot(vec2 d, float a) { float s = sin(a), c = cos(a); return vec2(d.x * c - d.y * s, d.x * s + d.y * c); }
        void main() {
            vec2 q = p * vec2(1400., 928.); v = p;
            if (kind == 0) { float k = pow(max(0., q.x - 470.) / 900., 1.35) * smoothstep(430., 620., q.y); q.y += k * (tail.x * sin(tail.y - q.x * .0036) + tail.z); }
            if (kind == 1 || kind == 2) {
                // 肩を軸に、体から遠い羽根ほど大きく回る。羽根の先は少し遅れる
                vec2 o = kind == 1 ? vec2(318., 90.) : vec2(632., 88.), d = q - o; float a = atan(d.y, d.x), r = clamp(length(d) / 900., 0., 1.);
                float g = kind == 1 ? smoothstep(1.55, 2.12, a) : 1. - smoothstep(.62, 1.27, a), f = mix(kind == 1 ? fan.x : fan.z, kind == 1 ? fan.y : fan.w, r);
                q = o + rot(d, (kind == 1 ? 1. : -1.) * f * g);
            }
            // 光輪は、頭の上に浮いたまま、傾きながら揺れる
            if (kind == 5) { vec2 d = rot(q - vec2(445., 58.), .20); d.y *= halo.w; q = vec2(445., 58.) + rot(d, halo.x - .20) + halo.yz; }
            if (kind >= 3) { if (kind == 4) q += head.yz; q = vec2(486., 186.) + rot(q - vec2(486., 186.), head.x); }
            vec2 z = (q + vec2(150., 170.)) / vec2(1700., 1260.); gl_Position = vec4(z.x * 2. - 1., 1. - z.y * 2., 0., 1.);
        }`, FS = `#version 300 es
        precision mediump float; in vec2 v; out vec4 o; uniform sampler2D s; void main() { o = texture(s, v); }`;

    function init(base) {
        state = -1;
        cv = document.createElement("canvas"); cv.width = cv.height = 16;
        gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
        if (!gl) return;
        const sh = (T, s) => { const e = gl.createShader(T); gl.shaderSource(e, s); gl.compileShader(e); return e; };
        prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
        gl.useProgram(prog);
        ["kind", "fan", "tail", "head", "halo"].forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });
        const pts = [], idx = [];
        for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) pts.push(i / NX, j / NY);
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
        count = idx.length;
        const l = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        cv.addEventListener("webglcontextlost", () => { state = -1; });
        let left = NAMES.length;
        NAMES.forEach((n) => { const im = new Image(); im.onload = () => { try {
            tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            if (!--left) state = 1;
            } catch (e) { /* ファイルを直接開いたときなど。元の絵のまま置く */ }
        }; im.src = base + "rig/" + n + ".webp"; });
    }

    return {
        draw(base, px, t, o) {
            if (!state) init(base);
            if (state !== 1) return null;
            const w = Math.min(1700, Math.round(px * 1700 / 1400)), h = Math.round(w * 1260 / 1700), f = o.fan || 0, g = o.lag === undefined ? f : o.lag;
            if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
            gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
            const e = o.eye || [0, 0];
            gl.uniform4f(u.fan, f * 0.17, g * 0.17, f * 0.16, g * 0.16);
            gl.uniform3f(u.tail, (o.tail || [17])[0], (o.tail || [0, t * 1.5])[1], (o.tail || [0, 0, 0])[2]);
            const H = o.halo || [0.06 * Math.sin(t * 1.1), 2 * Math.sin(t * 0.8), 4 * Math.sin(t * 1.3), 1]; gl.uniform4f(u.halo, H[0], H[1], H[2], H[3]);
            gl.uniform3f(u.head, (o.look || 0) * 0.15, e[0] * 9, e[1] * 9);
            NAMES.forEach((n, i) => { gl.uniform1i(u.kind, i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); });
            return { cv, w, h };
        }
    };

})();


window.EdenActors = (function () {

    "use strict";

    const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
    const root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => root.dataset.motion === "off" || (!root.dataset.motion && reduce.matches);
    const rand = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7 + 1.7) * 43758.5453; return v - Math.floor(v); };

    // 生命の樹の並び（横、下からの高さ）と、つなぐ道
    const SEPH = [[0, 4], [1, 3.5], [-1, 3.5], [1, 2.5], [-1, 2.5], [0, 2], [1, 1.5], [-1, 1.5], [0, 1], [0, 0]];
    const PATHS = [[0, 1], [0, 2], [1, 2], [0, 5], [1, 5], [2, 5], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5], [3, 6], [4, 7], [5, 6], [5, 7], [6, 7], [5, 8], [6, 8], [7, 8], [8, 9], [6, 9], [7, 9]];

    // 龍（作者の Scratch 作品）を動かす部品は、要るときに一度だけ読む
    let dragonScripts = null;
    function scripts(assets) {
        const add = (src) => new Promise((ok, ng) => { const e = document.createElement("script"); e.src = src; e.onload = ok; e.onerror = ng; document.head.appendChild(e); });
        return dragonScripts || (dragonScripts = Promise.all([add(assets + "eden/project.js"), add(assets + "js/eden-player.js")]));
    }

    const back = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.5, `rgba(${rgb},${a * 0.3})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

    const DRAW = {
        /* 枝の上で過ごすエカマータ（絵は 1600×1280、tools/eden-render/nook.py）。エカマータは飛べないので、枝に座ったまま。36秒でひとめぐり：
             弱ったリリンが膝もとへ来る → 翼を寄せて見守る → 光になって昇るのを見送る → 葉から生まれた子を、翼を広げて迎える → 巣で休むのを見届ける
           リリンは三人。毎回ひとりが去り、ひとりが生まれる */
        ekamata(k) {
            const { c, w, h, t, rig } = k, B = k.pic("nook-back"), F = k.pic("nook-front");
            if (!B || !F) return;
            const LEN = 36, tt = t + LEN * 3 - 6, n = Math.floor(tt / LEN), u = tt - n * LEN, on = (a, b) => ease((u - a) / (b - a)), mix = (a, b, v) => a + (b - a) * v;
            const s = Math.max(Math.min(w / 1480, h / 1040), w / 1600), X = (x) => w / 2 + (x - 790) * s, Y = (y) => h * 0.5 + (y - 590) * s, puff = (x, y, r, rgb, a) => { if (a > 0.004) back(c, X(x), Y(y), r * s, rgb, a); };
            const layer = (im) => c.drawImage(im, X(0), Y(0), 1600 * s, 1280 * s);

            // エカマータ：尾を枝に横たえて座る。動くのは翼と、上体と、顔と、尾の先だけ
            const W = 820, welcome = on(14.6, 18.4) * (1 - on(24.5, 28)), cover = on(3, 6) * (1 - on(9, 11.5)), shake = on(28, 28.4) * (1 - on(28.7, 29.7));
            const wing = (v) => -0.25 + 0.09 * Math.sin(v * 1.25) - 0.5 * cover + 1.2 * welcome + 0.12 * welcome * Math.sin(v * 1.9) + 0.22 * shake * Math.sin(v * 17);
            const lean = 0.030 * on(2, 4.5) * (1 - on(9, 11)) - 0.028 * on(12.8, 15.5) * (1 - on(24, 27)) + 0.016 * on(27, 29) * (1 - on(33, 35.6)) + 0.006 * Math.sin(tt * 0.8), eye = [470, 420];

            // 尾：ふだんはゆったり、うれしいときは大きく速く。枝の上をなでるように動く
            const glad = on(16, 19) * (1 - on(29, 32)), tail = [30 + 26 * glad, tt * 1.35 + 0.9 * Math.sin(tt * 0.31), 14 + 12 * Math.sin(tt * 0.47) - 10 * glad];
            // 光輪：浮いて傾き、顔の動きに少し遅れてついてくる
            const halo = [0.10 * Math.sin(tt * 0.9) + 0.05 * Math.sin(tt * 1.7), 4 * Math.sin(tt * 0.7), -5 + 6 * Math.sin(tt * 1.15) - 6 * glad, 1 + 0.20 * Math.sin(tt * 0.9 + 1.2)];

            // リリン
            const GONE = n % 3;
            const roam = (j) => { const a = tt * (0.23 + 0.05 * j) + j * 2.2, sit = ease((Math.sin(tt * 0.19 + j * 2.1) - 0.1) / 0.4); return [mix(800 + 480 * Math.cos(a), 1095 + 72 * j, sit), mix(380 + 130 * Math.sin(a * 1.37 + j) + 16 * Math.sin(tt * 1.1 + j), 618 + 4 * Math.sin(tt * 2 + j), sit), Math.sin(a * 0.83 + j), sit]; };
            const kin = [0, 1, 2].map((j) => {
                const r = roam(j), q = { j, k: (j + 1) % 3, x: r[0], y: r[1], front: r[2] > 0, inNest: r[3] > 0.55, s: 1 - 0.12 * r[3], a: 1, weak: 0, tilt: 0.12 * Math.sin(tt * 0.6 + j), ph: tt * 6.6 + j };
                if (j === GONE && u < 12) {                         // 去る者。膝もとへ降りて弱り、光になる
                    const v = on(0, 3); q.x = mix(q.x, 640, v); q.y = mix(q.y, 744, v) - 60 * Math.sin(Math.PI * v); q.weak = on(2.4, 5); q.a = 1 - on(8, 10); q.front = q.front || v > 0.35; q.inNest = q.inNest && v < 0.1; q.tilt = mix(q.tilt, 0.12, v); q.ph = u * 6.6 - 5.2 * Math.max(0, u - 2.5);
                } else if (j === GONE) {                            // 葉から生まれた者。エカマータのところへ降りてくる
                    const come = on(15.2, 20), home = on(24.4, 29.4), free = on(30.5, 35), a = tt * 1.5;
                    let x = mix(1130, 650 + 34 * Math.cos(a), come), y = mix(262, 322 + 24 * Math.sin(a), come) + 50 * Math.sin(Math.PI * come);
                    x = mix(x, 1165, home); y = mix(y, 618, home) - 90 * Math.sin(Math.PI * home);
                    q.x = mix(x, r[0], free); q.y = mix(y, r[1], free); q.a = on(13.8, 15.4); q.s = mix(mix(0.42, 0.74, come), q.s, free); q.front = home < 0.5 || r[2] > 0; q.inNest = home > 0.8 && free < 0.3 || free > 0.6 && r[3] > 0.55;
                }
                // 顔の前は横切らない
                const ax = q.x - eye[0], ay = q.y - eye[1], ad = Math.hypot(ax, ay) + 1, push = Math.max(0, 185 - ad); if (!q.inNest) { q.x += ax / ad * push; q.y += ay / ad * push; }
                return q;
            });
            const me = kin[GONE], far = kin.filter((q) => q !== me)[0];
            // 見つめる先：去る者 → 昇る光 → 生まれた者 → ときどき、ほかの子
            let lx = me.x, ly = me.y; const rise = on(8.6, 10.4) * (1 - on(12, 13.6)); ly = mix(ly, 250, rise); lx = mix(lx, 720, rise);
            const other = on(31, 32.2) * (1 - on(34.6, 35.8)); lx = mix(lx, far.x, other); ly = mix(ly, far.y, other);
            const dx = lx - eye[0], dy = ly - eye[1], dl = Math.hypot(dx, dy) + 60, gaze = [dx / dl, dy / dl];

            const lilin = (q) => {
                if (q.a < 0.01) return;
                puff(q.x, q.y + 6, 92 * q.s, "46,34,10", 0.42 * q.a);
                c.globalAlpha = q.a * (1 - 0.25 * q.weak);
                rig.lilin(c, q.k, X(q.x), Y(q.y), 150 * s * q.s * [1, 0.66, 1.05][q.k], q.ph, { weak: q.weak, tilt: q.tilt, lx: clamp((eye[0] - q.x) / 160, -1, 1), ly: clamp((eye[1] - q.y) / 160, -1, 1) });
                c.globalAlpha = 1;
            };
            const shade = (x, y, rx, ry, a) => { c.save(); c.translate(X(x), Y(y)); c.scale(1, ry / rx); back(c, 0, 0, rx * s, "6,5,4", a); c.restore(); };

            c.globalAlpha = 1; layer(B);
            puff(1186, 600, 210, "255,220,150", 0.13 + 0.03 * Math.sin(tt * 0.9));
            puff(1130, 250, 60 + 130 * on(12.6, 15), "255,246,214", 0.85 * on(12.4, 14.4) * (1 - on(15.4, 18)));
            // 舞い落ちる、色の葉
            for (let i = 0; i < 16; i++) { const v = (tt * (0.030 + 0.018 * rand(i, 1)) + rand(i, 2)) % 1, x = 90 + 1430 * rand(i, 3) + 60 * Math.sin(tt * 0.5 + i * 2), y = 120 + 900 * v; c.save(); c.translate(X(x), Y(y)); c.rotate(tt * 0.6 + i); c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(tt * 0.9 + i))); c.globalAlpha = 0.75 * Math.sin(Math.PI * v); c.fillStyle = `rgb(${["236,205,120", "150,205,160", "226,128,150", "170,150,216"][Math.min(3, Math.floor(x / 400))]})`; c.beginPath(); c.arc(0, 0, 5 * s + 0.4, 0, TAU); c.fill(); c.restore(); }
            c.globalAlpha = 1;
            kin.filter((q) => q.inNest).forEach(lilin);
            layer(F);
            kin.filter((q) => !q.inNest && !q.front).forEach(lilin);
            // 枝に落ちる影。尾の下は濃く、翼の下は淡く
            shade(640, 836, 330, 46, 0.85); shade(610, 850, 520, 90, 0.55);
            puff(500, 560, 400, "255,228,150", 0.10 + 0.05 * welcome);
            // 尾が枝に触れているところ（530, 830）を軸に、上体だけがわずかに傾く
            const px = 530, py = 830, ex = 195 + W * 0.35 - px, ey = 352 + W * 0.6629 * 0.45 - py, cs = Math.cos(lean), sn = Math.sin(lean);
            rig.ekamata(c, X(px + ex * cs - ey * sn), Y(py + ex * sn + ey * cs), W * s, tt, { fan: wing(tt), lag: wing(tt - 0.22), look: clamp(gaze[1] * 0.9 + (gaze[0] - 0.6) * 0.3, -1, 1), eye: gaze, tail, halo, tilt: lean });
            kin.filter((q) => !q.inNest && q.front).forEach(lilin);
            // 光になって、葉へ還っていく
            if (u > 7.6 && u < 14.5) { puff(640, 744, 150, "255,240,196", 0.6 * on(7.6, 9) * (1 - on(9.4, 11))); for (let i = 0; i < 26; i++) { const v = (u - 8 - 1.5 * rand(i, 5)) / (3 + 1.8 * rand(i, 6)); if (v > 0 && v < 1) puff(640 + 80 * v + (rand(i, 7) - 0.5) * 120 * (1 + v) + 24 * Math.sin(v * 7 + i), 744 - 580 * v * (0.6 + 0.5 * rand(i, 8)), 12 + 12 * rand(i, 9), "255,240,196", 0.95 * Math.sin(Math.PI * v)); } }

            // まわりは、ゆるやかに闇へ溶かす
            c.save(); c.globalCompositeOperation = "destination-in"; const rx = Math.min(w / 2, 780 * s), ry = Math.min(h / 2, 500 * s);
            c.translate(w / 2, h / 2); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, 1], [0.68, 1], [0.78, 0.86], [0.88, 0.46], [0.96, 0.12], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(0,0,0,${a})`));
            c.fillStyle = g; c.fillRect(-w / rx, -h / ry, 2 * w / rx, 2 * h / ry); c.restore();
        },
        lilin(k) {
            const { c, w, h, t, rig } = k, m = Math.min(w, h * 1.1);
            for (let i = 0; i < 6; i++) {
                // 生まれて、飛んで、弱って、光になる
                const life = 13 + 5 * rand(i, 1), n = t / life + i / 6 + 0.12, u = n - Math.floor(n), g = Math.floor(n) * 7 + i, up = ease(u / 0.12), weak = ease((u - 0.70) / 0.2), fade = 1 - ease((u - 0.90) / 0.08);
                const x = w * (0.27 + 0.46 * (i % 2) + 0.12 * (rand(g, 2) - 0.5)) + Math.sin(t * 0.42 + g) * w * 0.07, y = h * (0.18 + 0.29 * (i >> 1) + 0.06 * (i % 2) + 0.08 * rand(g, 3)) + Math.sin(t * 0.55 + g * 2) * h * 0.05 + weak * h * 0.06, s = m * (0.24 + 0.10 * rand(g, 4)) * (0.3 + 0.7 * up), K = Math.floor(rand(g, 5) * 3);
                back(c, x, y, s * 0.8, "255,244,206", 0.20 * fade * up + 0.55 * (1 - ease(u / 0.16)));
                c.globalAlpha = up * fade * (1 - 0.25 * weak);
                rig.lilin(c, K, x, y, s * [1, 0.62, 1.08][K], t * (7 - 3.5 * weak) + g, { weak, flip: rand(g, 6) < 0.5 ? -1 : 1, tilt: 0.10 * Math.sin(t * 0.6 + g), lx: Math.sin(t * 0.7 + g), ly: 0.5 * Math.cos(t * 0.5 + g) });
                c.globalAlpha = 1;
                if (u > 0.88) for (let j = 0; j < 14; j++) { const v = (u - 0.88) / 0.12; back(c, x + (rand(g * 9 + j, 7) - 0.5) * s, y + (rand(g * 9 + j, 8) - 0.5) * s * 0.4 - v * h * 0.10 * rand(g + j, 9), 3 + 4 * rand(j, 3), "255,238,190", Math.sin(Math.PI * v)); }
            }
        },
        angels(k) {
            const { c, w, h, t, rig, lives } = k, m = Math.min(w, h);
            back(c, w * 0.5, h * 0.5, m * 0.7, "255,232,176", 0.12);
            for (let i = 0; i < 9; i++) { const a = t * (0.10 + 0.05 * rand(i, 1)) + i * 0.9, X = w * (0.5 + 0.44 * Math.cos(a)), Y = h * (0.24 + 0.10 * Math.sin(a) + 0.14 * (rand(i, 2) - 0.5)); lives.bird(X, Y, m * 0.022 * (0.8 + 0.5 * rand(i, 3)), a + Math.PI / 2, 0, t * 11 + i, 0.6 * clamp(Math.sin(t * 0.5 + i) * 1.4, 0, 1), "255,240,210", 0.75); c.globalAlpha = 1; }
            // 横切っていく者
            [[0, 9, 0.36, 0.23, 1], [4.6, 11, 0.56, 0.18, -1]].forEach(([o, d, y, s, f]) => { const u = ((t + o) % d) / d, x = f > 0 ? -0.2 + 1.4 * u : 1.2 - 1.4 * u, glide = ease((u - 0.42) / 0.06) * (1 - ease((u - 0.60) / 0.06)); rig.dove(c, x * w, h * (y + 0.05 * Math.sin(u * 7)) - Math.cos(t * 12) * m * 0.006 * (1 - glide), m * s, glide > 0.5 ? 0.35 : t * 12, { fly: 1, open: 1, flip: f, tilt: -0.10 }); });
            // 枝にとまっている者。ときどき羽を広げる
            const u = t % 9, f = ease((u - 5.2) / 0.3) * (1 - ease((u - 7.0) / 0.3)), nod = 0.05 * Math.sin(Math.floor(t * 1.3) * 2.4) * ease((t * 1.3 % 1) / 0.2);
            c.strokeStyle = "rgba(150,132,104,.8)"; c.lineCap = "round"; c.lineWidth = m * 0.020; c.beginPath(); c.moveTo(w * 1.02, h * 0.90); c.quadraticCurveTo(w * 0.62, h * 0.865, w * 0.16, h * 0.885); c.stroke();
            c.lineWidth = m * 0.009; c.beginPath(); c.moveTo(w * 0.44, h * 0.876); c.quadraticCurveTo(w * 0.34, h * 0.84, w * 0.26, h * 0.80); c.stroke();
            const s = m * 0.42; rig.dove(c, w * 0.54, h * 0.873 - s * 0.355 - f * Math.abs(Math.sin(t * 9)) * m * 0.010, s, t * 13, { open: f > 0.5, nod: nod * (1 - f) });
        },
        seraph(k) { const { w, h, lives } = k; lives.seraph(w * 0.5, h * 0.46, Math.min(w * 0.43, h * 0.52), 1); },
        sephirot(k) {
            const { c, w, h, lives } = k, r = Math.min(h * 0.185, w * 0.36), at = SEPH.map(([x, z]) => [w * 0.5 + x * r * 0.866, h * 0.5 + (2 - z) * r]);
            c.strokeStyle = "rgba(255,233,189,.34)"; c.lineWidth = 1; c.beginPath(); PATHS.forEach(([a, b]) => { c.moveTo(at[a][0], at[a][1]); c.lineTo(at[b][0], at[b][1]); }); c.stroke();
            lives.sephirot(at, PATHS, 1);
            c.globalAlpha = 1; c.fillStyle = "#fffaf0"; at.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 6.5, 0, TAU); c.fill(); });
        }
    };

    // o.places … 絵の置き場所、o.assets … assets/ まで
    function mount(box, name, o) {

        let raf = 0, last = 0, t = 6, live = true, stop = () => {};

        if (name === "dragon") {
            box.classList.add("is-dragon");
            const cv = document.createElement("canvas");
            box.append(cv); cv.className = "body";
            let player = null;
            const fit = () => { const r = box.getBoundingClientRect(); if (!r.width) return; const w = Math.max(r.width * 1.15, r.height * 1.36); cv.style.width = w + "px"; cv.style.height = w * 0.75 + "px"; if (player) player.resize(w, w * 0.75, RyuPace.fit(2)); };
            const ro = new ResizeObserver(fit); ro.observe(box);
            scripts(o.assets).then(async () => {
                if (!live) return;
                const p = new EdenPlayer(cv, EDEN_PROJECT, o.assets + "eden/");
                p.sounds["歓喜の歌"] = () => () => false; p.sounds["ポップ"] = () => null;
                await p.load(); await p.skipAhead(30);
                if (!live) return;
                player = p; fit(); p.resume(); box.classList.add("is-ready");
                if (still()) setTimeout(() => p.stop(), 2500);
            }).catch(() => { box.hidden = true; });
            stop = () => { ro.disconnect(); if (player) { player.stop(); const g = cv.getContext("webgl") || cv.getContext("webgl2"), x = g && g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } };
        } else {
            const cv = document.createElement("canvas"), c = cv.getContext("2d");
            cv.className = "body"; box.append(cv);
            const pics = {}, pic = (n) => { let im = pics[n]; if (!im) { im = pics[n] = new Image(); im.src = o.places + "../../images/eden/" + n + ".webp"; } return im.complete && im.naturalWidth ? im : null; };
            const k = { c, pic, rig: EdenRigs(o.places), lives: window.EdenLives && EdenLives(cv, { art: o.places }) };
            box.classList.add("is-ready");
            const loop = (now) => {
                if (!live) return;
                raf = requestAnimationFrame(loop);
                if (now - last < 30 || document.hidden) return;
                const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
                const w = box.clientWidth, h = box.clientHeight;
                if (!w || !h) return;
                const d = RyuPace.fit(2);
                if (!still()) t += dt;
                c._d = d;
                if (k.lives) { k.lives.begin(w, h, d, t, still() ? 0 : dt); k.lives.touch(); }
                else { if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); }
                c.imageSmoothingQuality = "high"; c.globalAlpha = 1;
                DRAW[name]({ ...k, w, h, t, dt });
                c.globalAlpha = 1;
            };
            raf = requestAnimationFrame(loop);
        }

        return { stop() { if (!live) return; live = false; cancelAnimationFrame(raf); stop(); } };
    }

    return { mount, scripts, has: (n) => n === "dragon" || !!DRAW[n] };

})();
