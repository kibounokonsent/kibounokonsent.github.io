/* =========================================================
   龍の世界 / フロンズワールド ― 時の川
   ---------------------------------------------------------
   光の柱から垂れたしずくが四つの大河になり、時代を下っていく。
   ページを下へ送ると、川を下りながら八つの時代の景色を旅する。

   ・景色は時代ごとに「遠・中・近」の絵。近づくと川の左右へ分かれて流れ去る
   ・二・三・五・六・七の時代に立っているのは、作者の各作品のサイトの絵を切り分けたもの
     （assets/images/works/fronz/。切り分けた手順は tools/works/fronz_layers.py）。
     作品や国がいくつもある時代（三と七）は、下へ送るごとに次の作品・次の国へ川を下っていく。ダイヤを押すとそこまで下る
   ・どの時代も真ん中は開けておく。川は地平まで見えていて、止まっていても流れ続ける
   ・絵は必要になったときに一度だけ描き、遠ざかった時代の絵は捨てる（軽さのため）
   ・揺らぎOFF／動きを減らす設定では、スクロールしたときだけ描き直す
   ・realm.js が作る .era（時代ごとの区画）の位置から、いまいる時代を決める
   ========================================================= */

(function () {

    "use strict";

    const canvas = document.getElementById("fronz-river");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const root = document.documentElement;
    const lite = window.matchMedia("(max-width: 700px)").matches ||
        (window.matchMedia("(pointer: coarse)").matches && window.matchMedia("(max-width: 1100px)").matches);
    const still = () => root.dataset.motion === "off" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const band = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };


    /* ---------- 四つの流れ（世界地図と同じ色） ---------- */

    const RIVERS = [[201, 162, 74], [154, 111, 201], [95, 143, 201], [79, 174, 157]];


    /* ---------- 時代ごとの空の色 ----------
     * sky：天頂 → 地平線、fog：遠景がにじむ色、light：その時代の灯り、ground：大地
     */
    const ERAS = {
        0: { sky: [[2, 4, 5], [10, 26, 26]], fog: [26, 56, 54], light: [190, 235, 220], ground: [4, 9, 9], stars: 0.55 },
        1: { sky: [[3, 6, 18], [30, 52, 96]], fog: [74, 108, 168], light: [196, 222, 255], ground: [8, 15, 32], stars: 1 },
        2: { sky: [[7, 11, 13], [46, 62, 62]], fog: [92, 116, 112], light: [255, 196, 120], ground: [7, 12, 11], stars: 0.25, moon: [0.76, 0.17, 0.034] },
        3: { sky: [[6, 8, 16], [44, 44, 62]], fog: [72, 74, 98], light: [255, 226, 170], ground: [7, 8, 12], stars: 0.2, moon: [0.2, 0.15, 0.03] },
        4: { sky: [[2, 2, 4], [24, 23, 32]], fog: [48, 47, 62], light: [226, 224, 244], ground: [5, 5, 8], stars: 0.4, eclipse: true },
        5: { sky: [[5, 8, 18], [36, 50, 78]], fog: [66, 86, 118], light: [255, 150, 74], ground: [38, 52, 76], stars: 0.45, snow: true },
        6: { sky: [[12, 9, 7], [84, 62, 42]], fog: [122, 94, 66], light: [255, 190, 104], ground: [13, 10, 8], stars: 0.05 },
        7: { sky: [[3, 7, 17], [24, 50, 74]], fog: [54, 92, 120], light: [160, 232, 255], ground: [5, 10, 16], stars: 0.7, moon: [0.77, 0.23, 0.115] },
        8: { sky: [[6, 6, 10], [72, 38, 38]], fog: [94, 58, 58], light: [255, 140, 110], ground: [9, 8, 9], stars: 0.6, moon: [0.24, 0.16, 0.028] }
    };
    const LAST = 8;


    /* =========================================================
       景色を描く道具（横 1800 × 縦 640 の絵。下の端が地平線）
       ========================================================= */

    const LW = 1800, LH = 640, MID = LW / 2;

    function sheet(draw) {
        const k = lite ? 0.62 : 1;
        const c = document.createElement("canvas");
        c.width = LW * k; c.height = LH * k;
        const g = c.getContext("2d");
        g.scale(k, k);
        draw(g);
        // 左右の端と下の縁を溶かす（四角い絵の縁が見えないように）
        g.globalCompositeOperation = "destination-out";
        for (const [x0, x1] of [[0, 150], [LW, LW - 150]]) {
            const e = g.createLinearGradient(x0, 0, x1, 0);
            e.addColorStop(0, "#000"); e.addColorStop(1, "rgba(0,0,0,0)");
            g.fillStyle = e; g.fillRect(Math.min(x0, x1), 0, 150, LH);
        }
        return c;
    }

    // 稜線：大きな山なりに細かな起伏を重ねる
    function ridgeLine(seed, base, amp, rough, lift) {
        const r = seeded(seed), oct = [];
        for (let i = 0; i < 7; i++) oct.push([r() * TAU, 1 / (620 / Math.pow(1.95, i)), Math.pow(rough, i)]);
        return (x) => {
            let v = 0;
            oct.forEach(([ph, f, a]) => { v += (1 - Math.abs(Math.sin(x * f * Math.PI + ph))) * a; });
            return base - amp * (v / 1.9) - (lift ? lift(x) : 0);
        };
    }
    function ridge(g, line, top, bottom, rim) {
        const gr = g.createLinearGradient(0, LH * 0.25, 0, LH);
        gr.addColorStop(0, top); gr.addColorStop(1, bottom);
        g.beginPath(); g.moveTo(0, LH);
        for (let x = 0; x <= LW; x += 3) g.lineTo(x, line(x));
        g.lineTo(LW, LH); g.closePath(); g.fillStyle = gr; g.fill();
        if (rim) {
            g.beginPath();
            for (let x = 0; x <= LW; x += 3) x ? g.lineTo(x, line(x)) : g.moveTo(x, line(x));
            g.strokeStyle = rim; g.lineWidth = 1.1; g.stroke();
        }
    }
    function mist(g, y, h, col, a) {
        const m = g.createLinearGradient(0, y - h, 0, y + h * 0.6);
        m.addColorStop(0, rgba(col, 0)); m.addColorStop(0.6, rgba(col, a)); m.addColorStop(1, rgba(col, 0));
        g.fillStyle = m; g.fillRect(0, y - h, LW, h * 1.6);
    }
    function glow(g, x, y, r, col, a) {
        const m = g.createRadialGradient(x, y, 0, x, y, r);
        m.addColorStop(0, rgba(col, a)); m.addColorStop(0.35, rgba(col, a * 0.35)); m.addColorStop(1, rgba(col, 0));
        g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const poly = (g, pts, fill, stroke, lw) => {
        g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
        if (fill) { g.fillStyle = fill; g.fill(); }
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
    };
    const vgrad = (g, y0, y1, a, b) => { const m = g.createLinearGradient(0, y0, 0, y1); m.addColorStop(0, a); m.addColorStop(1, b); return m; };
    // 川が通る真ん中を避けた x（side: -1 左 / 1 右）
    const bank = (side, near, far, t) => MID + side * lerp(near, far, t);

    // 杉：段になった枝が下ほど広い
    function cedar(g, x, y, h, col, r) {
        g.fillStyle = col;
        g.beginPath(); g.moveTo(x, y - h);
        const n = 11, R = [];
        for (let i = 1; i <= n; i++) {
            const t = i / n, w = h * 0.17 * Math.pow(t, 0.85) * (0.82 + 0.36 * r());
            g.lineTo(x + w, y - h * (1 - t * 0.94) + h * 0.018); g.lineTo(x + w * 0.52, y - h * (1 - t * 0.94));
            R.push([w * (0.85 + 0.3 * r()), y - h * (1 - t * 0.94)]);
        }
        g.lineTo(x + h * 0.012, y - h * 0.05); g.lineTo(x + h * 0.012, y); g.lineTo(x - h * 0.012, y); g.lineTo(x - h * 0.012, y - h * 0.05);
        for (let i = n - 1; i >= 0; i--) { g.lineTo(x - R[i][0] * 0.52, R[i][1]); g.lineTo(x - R[i][0], R[i][1] + h * 0.018); }
        g.closePath(); g.fill();
    }


    /* =========================================================
       八つの時代
       ========================================================= */

    const SCENES = {




        /* 四 エクリプスラボ：蝕まれた太陽の下、窓のない巨大な管理施設 */
        4(E) {
            const F = E.fog, L = E.light;
            const far = sheet((g) => { ridge(g, ridgeLine(61, 618, 60, 0.5), rgba(mix(F, E.sky[1], 0.4), 1), rgba(F, 0.6)); mist(g, 610, 130, F, 0.4); });
            const slab = (g, x, w, h, d, tone) => {
                const c = mix([13, 13, 19], F, tone), top = LH - h;
                poly(g, [[x, LH], [x + w * 0.05, top], [x + w * 0.95, top], [x + w, LH]], vgrad(g, top, LH, rgba(mix(c, [255, 255, 255], 0.07), 1), rgba(c, 1)));
                poly(g, [[x + w, LH], [x + w * 0.95, top], [x + w * 0.95 + d, top + d * 0.35], [x + w + d, LH]], rgba(mix(c, [0, 0, 0], 0.5), 1));
                g.strokeStyle = rgba(L, 0.34); g.lineWidth = 1; g.beginPath(); g.moveTo(x + w * 0.05, top); g.lineTo(x + w * 0.95, top); g.stroke();
                g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 1;
                for (let y = top + 26; y < LH; y += 26) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); }
                for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + w * (0.05 + 0.15 * i), top); g.lineTo(x + w * i / 6, LH); g.stroke(); }
            };
            const mid = sheet((g) => {
                [[270, 180, 150, 22, 0.42], [1360, 190, 168, 22, 0.4], [420, 150, 214, 20, 0.26], [1240, 150, 200, 20, 0.28]].forEach((a) => slab(g, ...a));
                // 川の両岸に立つ、二つの円筒の本棟。右のほうが高く、正面に印が灯る
                [[MID - 236, 190, LH - 214], [MID + 246, 250, LH - 292]].forEach(([cx, w, top]) => {
                const cg = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
                cg.addColorStop(0, "#07070b"); cg.addColorStop(0.3, "#2c2b38"); cg.addColorStop(0.46, "#3a3947"); cg.addColorStop(1, "#050508");
                g.fillStyle = cg; g.beginPath(); g.ellipse(cx, LH, w / 2, 20, 0, 0, Math.PI); g.lineTo(cx - w / 2, top); g.ellipse(cx, top, w / 2, 17, 0, Math.PI, TAU); g.closePath(); g.fill();
                g.fillStyle = "#15151d"; g.beginPath(); g.ellipse(cx, top, w / 2, 17, 0, 0, TAU); g.fill(); g.strokeStyle = rgba(L, 0.6); g.lineWidth = 1.1; g.stroke();
                g.lineWidth = 1; for (let i = 1; i < 11; i++) { g.strokeStyle = i % 3 ? "rgba(0,0,0,0.42)" : rgba(L, 0.16); g.beginPath(); g.ellipse(cx, top + i * 27, w / 2, 17, 0, 0, Math.PI); g.stroke(); }
                for (let i = -5; i <= 5; i++) { const x = cx + Math.sin(i * 0.27) * w / 2 * 0.98; g.fillStyle = rgba(L, i === 0 ? 0 : 0.5 * (1 - Math.abs(i) / 6)); g.fillRect(x - 1, top + 58 + 17 * Math.cos(i * 0.27), 2, 34); }
                g.fillStyle = "#050508"; g.fillRect(cx - 20, LH - 74, 40, 74); g.fillStyle = rgba(L, 0.9); g.fillRect(cx - 1, LH - 70, 2, 70); glow(g, cx, LH - 40, 90, L, 0.38);
                });
                mist(g, 636, 60, F, 0.35);
            });
            const near = sheet((g) => {
                // 外壁と監視灯
                for (const s of [-1, 1]) {
                    poly(g, [[bank(s, 250, 0, 0), LH], [bank(s, 262, 0, 0), LH - 52], [bank(s, 905, 0, 0), LH - 150], [bank(s, 905, 0, 0), LH]], vgrad(g, LH - 150, LH, "rgba(17,17,24,1)", "rgba(7,7,10,1)"), rgba(L, 0.2), 1);
                    for (let i = 0; i < 4; i++) {
                        const t = 0.12 + i * 0.27, x = bank(s, 262, 905, t), y = LH - lerp(52, 150, t), h = lerp(46, 120, t);
                        g.strokeStyle = "rgba(9,9,13,1)"; g.lineWidth = lerp(2, 5, t); g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y - h); g.stroke();
                        g.fillStyle = "rgba(9,9,13,1)"; g.fillRect(x - 8 * (0.6 + t), y - h - 5, 16 * (0.6 + t), 7);
                        glow(g, x, y - h + 3, 34 + 40 * t, L, 0.5);
                    }
                }
            });
            return [[far, 0.12], [mid, 0.42], [near, 1]];
        },




        /* 八 終末世界：崩れた塔に草が茂る。地平に、細い夜明け */
        8(E) {
            const F = E.fog, L = E.light;
            const ruin = (g, x, y, w, h, tilt, c, r) => {
                g.save(); g.translate(x, y); g.rotate(tilt);
                const pts = [[-w / 2, 20], [-w * 0.46, -h * lerp(0.7, 0.95, r())]]; const n = 9; for (let i = 1; i < n; i++) pts.push([lerp(-w * 0.46, w * 0.44, i / n), -h * lerp(0.66, 1.02, r())]); pts.push([w * 0.44, -h * lerp(0.5, 0.85, r())], [w / 2, 20]);
                poly(g, pts, vgrad(g, -h, 0, rgba(mix(c, F, 0.12), 1), rgba(c, 1)), rgba(L, 0.2), 0.9); g.clip();
                for (let yy = -h; yy < 0; yy += 15) { g.fillStyle = "rgba(4,4,6,0.5)"; g.fillRect(-w, yy, w * 2, 2); for (let xx = -w / 2 + 6; xx < w / 2 - 5; xx += 12) if (r() < 0.75) { g.fillStyle = `rgba(4,4,6,${0.4 + 0.5 * r()})`; g.fillRect(xx, yy + 4, 8, 8); } }
                g.restore();
                // 剥き出しの鉄筋と、垂れる蔦
                g.strokeStyle = rgba(c, 1); g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + tilt + (r() - 0.5) * 0.9, bx = x + Math.sin(tilt) * h * 0.86 + (r() - 0.5) * w * 0.8, by = y - Math.cos(tilt) * h * 0.86; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(a) * 16, by + Math.sin(a) * 16, bx + Math.cos(a) * 26 + (r() - 0.5) * 14, by + Math.sin(a) * 28); g.stroke(); }
                for (let i = 0; i < 6; i++) { const vx = x + (r() - 0.5) * w * 0.9, y0 = y - h * lerp(0.35, 0.85, r()), l = h * lerp(0.2, 0.5, r()); g.strokeStyle = "rgba(52,72,54,0.75)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(vx + Math.sin(tilt) * h * 0.5, y0); g.quadraticCurveTo(vx + 6, y0 + l * 0.5, vx + Math.sin(tilt) * h * 0.3, y0 + l); g.stroke(); g.fillStyle = "rgba(66,92,66,0.7)"; for (let j = 0; j < 12; j++) { const t = j / 12; g.beginPath(); g.ellipse(vx + Math.sin(tilt) * h * lerp(0.5, 0.3, t) + (r() - 0.5) * 9, y0 + l * t, 3.4, 2, r() * 3, 0, TAU); g.fill(); } }
            };
            const grass = (g, line, n, h, col, r) => { g.strokeStyle = col; for (let i = 0; i < n; i++) { const x = r() * LW, y = line(x) + 3, l = h * lerp(0.4, 1, r()), d = (r() - 0.35) * l * 0.7; g.lineWidth = lerp(0.7, 1.7, r()); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * 0.2, y - l * 0.6, x + d, y - l); g.stroke(); } };
            const far = sheet((g) => {
                glow(g, MID, 628, 780, [255, 150, 110], 0.5); const s = g.createLinearGradient(0, 560, 0, 632); s.addColorStop(0, "rgba(255,190,150,0)"); s.addColorStop(1, "rgba(255,214,180,0.6)"); g.fillStyle = s; g.fillRect(260, 560, 1280, 72);
                const r = seeded(131); for (let i = 0; i < 34; i++) { const x = r() * LW; ruin(g, x, LH, lerp(24, 54, r()), lerp(50, 200, Math.pow(r(), 1.5)), (r() - 0.5) * 0.24, mix(F, [44, 30, 34], 0.4 + 0.3 * r()), r); }
                mist(g, 612, 150, F, 0.42);
            });
            const mid = sheet((g) => {
                const r = seeded(137);
                // 大地に突き刺さった、大きな輪の残骸
                g.save(); g.translate(MID + 330, 650); g.rotate(-0.28);
                g.lineWidth = 30; g.strokeStyle = "rgba(30,25,29,1)"; g.beginPath(); g.arc(0, 0, 250, Math.PI * 1.04, Math.PI * 1.66); g.stroke(); g.lineWidth = 1.2; g.strokeStyle = rgba(L, 0.42); g.beginPath(); g.arc(0, 0, 265, Math.PI * 1.04, Math.PI * 1.65); g.stroke();
                g.strokeStyle = "rgba(8,7,9,0.8)"; g.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = Math.PI * lerp(1.05, 1.65, i / 23); g.beginPath(); g.moveTo(Math.cos(a) * 236, Math.sin(a) * 236); g.lineTo(Math.cos(a) * 264, Math.sin(a) * 264); g.stroke(); } g.restore();
                [[-180, 74, 270, 0.09], [-330, 92, 200, -0.06], [-500, 80, 290, 0.03], [-660, 100, 170, -0.1], [190, 66, 176, -0.12], [560, 88, 250, 0.07], [710, 96, 180, -0.04]].forEach(([d, w, h, t]) => ruin(g, MID + d, LH, w, h, t, mix([22, 19, 23], [38, 30, 34], r()), r));
                const hill = ridgeLine(141, 636, 30, 0.4, (x) => Math.pow(Math.abs(x - MID) / MID, 1.6) * 34); ridge(g, hill, "rgba(30,34,30,1)", "rgba(15,17,16,1)"); grass(g, hill, 900, 20, "rgba(62,78,58,0.75)", r);
            });
            const near = sheet((g) => { const r = seeded(149), hill = ridgeLine(151, 656, 24, 0.35, (x) => 120 * Math.pow(clamp((Math.abs(x - MID) - 330) / 570, 0, 1), 1.3)); grass(g, hill, 1500, 74, "rgba(13,16,14,1)", r); ridge(g, hill, "rgba(12,14,13,1)", "rgba(7,8,8,1)"); });
            return [[far, 0.12], [mid, 0.45], [near, 1]];
        }
    };


    /* =========================================================
       画面と、いまいる時代
       ========================================================= */

    let W = 0, H = 0, HZ = 0, HZ0 = 0;
    let marks = [];                      // 時代 i の [着くところ, 去るところ] のスクロール量。景色が一つの時代は同じ値
    let q = 0, dirty = true;
    const at = {};                       // 時代 i の中で、いま何番目の景色にいるか（0 〜 景色の数-1、小数）
    const stops = (i) => (WORK_SETS[i] || [0]).length;
    const layers = {};

    function measure() {
        const y = window.scrollY;
        marks = [[0, 0]];
        document.querySelectorAll(".era").forEach((el, k) => {
            const b = el.getBoundingClientRect(), mid = b.top + y + Math.max(0, b.height - H) / 2, half = (stops(k + 1) - 1) * STEP * H / 2;
            marks.push([mid - half, mid + half]);
        });
        dirty = true;
    }
    function where() {
        const y = window.scrollY;
        // 景色と景色のあいだでは、着いたところで少し留まるように、進みに緩急をつける
        for (let i = 1; i < marks.length; i++) { const n = stops(i) - 1; if (n) { const e = clamp((y - marks[i][0]) / Math.max(1, marks[i][1] - marks[i][0]), 0, 1) * n, f = Math.min(n - 1, Math.floor(e)); at[i] = f + band(e - f, 0.12, 0.88); } else at[i] = 0; }
        for (let i = 1; i < marks.length; i++) {
            if (y < marks[i][0]) return i - 1 + clamp((y - marks[i - 1][1]) / Math.max(1, marks[i][0] - marks[i - 1][1]), 0, 1);
            if (y <= marks[i][1]) return i;
        }
        const end = root.scrollHeight - H, m = marks[marks.length - 1][1];
        return marks.length - 1 + 0.5 * clamp((y - m) / Math.max(1, end - m), 0, 1);
    }
    function resize() {
        W = window.innerWidth; H = window.innerHeight;
        const dpr = RyuPace.fit(lite ? 1.25 : 1.5);
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        HZ = HZ0 = H * (W < 700 ? 0.5 : 0.58);
        measure();
    }

    // 近い時代の絵だけを持つ
    function prepare() {
        const want = [Math.round(q), Math.floor(q), Math.ceil(q), Math.round(q) + 1].filter((i) => i >= 1 && i <= LAST);
        const missing = want.find((i) => SCENES[i] && !layers[i]);
        if (missing) { layers[missing] = { set: SCENES[missing](ERAS[missing]), born: performance.now() }; dirty = true; }
        Object.keys(layers).forEach((k) => { if (Math.abs(k - q) > 2.2) delete layers[k]; });
    }


    /* ---------- 空 ---------- */

    const rs = seeded(77);
    const STARS = Array.from({ length: lite ? 150 : 320 }, () => ({ x: rs(), y: Math.pow(rs(), 1.35), s: 0.5 + 1.1 * Math.pow(rs(), 3), a: 0.3 + 0.7 * rs(), p: rs() * TAU, v: 0.4 + rs() }));
    const FLAKES = Array.from({ length: lite ? 90 : 210 }, () => ({ x: rs(), y: rs(), z: 0.35 + rs() * 0.9, p: rs() * TAU }));

    function pal(key) {
        const i = clamp(Math.floor(q), 0, LAST), j = Math.min(LAST, i + 1), t = band(q - i, 0.3, 0.7);
        const a = ERAS[i], b = ERAS[j];
        if (key === "stars") return lerp(a.stars, b.stars, t);
        if (key === "sky0") return mix(a.sky[0], b.sky[0], t);
        if (key === "sky1") return mix(a.sky[1], b.sky[1], t);
        return mix(a[key], b[key], t);
    }
    // 時代 i の見え方：近づくと現れ、過ぎると消える
    const seen = (i) => band(q, i - 0.72, i - 0.34) * (1 - (i === LAST ? 0 : band(q, i + 0.32, i + 0.68)));

    function drawSky(t) {
        const s0 = pal("sky0"), s1 = pal("sky1");
        const g = ctx.createLinearGradient(0, 0, 0, HZ);
        g.addColorStop(0, rgba(s0, 1)); g.addColorStop(0.5, rgba(mix(s0, s1, 0.36), 1)); g.addColorStop(1, rgba(s1, 1));
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 1);
        const sa = pal("stars");
        if (sa > 0.02) {
            ctx.fillStyle = "#fff";
            STARS.forEach((s) => { ctx.globalAlpha = sa * s.a * (1 - s.y * 0.8) * (0.72 + 0.28 * Math.sin(t * s.v + s.p)); const k = s.s; ctx.fillRect(s.x * W, s.y * HZ, k, k); });
            ctx.globalAlpha = 1;
        }
        // 一の時代：月のない空の、天の川
        const milk = seen(1) + 0.35 * (1 - band(q, 0.2, 0.7));
        if (milk > 0.02) {
            ctx.save(); ctx.translate(W * 0.5, HZ * 0.42); ctx.rotate(-0.32);
            const m = ctx.createLinearGradient(0, -HZ * 0.24, 0, HZ * 0.24); m.addColorStop(0, "rgba(150,180,240,0)"); m.addColorStop(0.5, `rgba(170,196,246,${0.13 * milk})`); m.addColorStop(1, "rgba(150,180,240,0)");
            ctx.fillStyle = m; ctx.fillRect(-W, -HZ * 0.24, W * 2, HZ * 0.48); ctx.restore();
        }
        // 月：古代文明が去ったあとの空にだけある
        for (let i = 2; i <= LAST; i++) {
            const M = ERAS[i].moon, a = M ? seen(i) : 0;
            if (a < 0.02) continue;
            // 縦長の画面では、文字に重ならないよう端へ寄せて小さく
            const tall = W < 700, x = W * (tall ? (M[0] > 0.5 ? 0.84 : 0.16) : M[0]), y = H * (tall ? 0.125 : M[1]), r = Math.max(H * (tall ? Math.min(M[2], 0.05) : M[2]), 12);
            const hl = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 4.2); hl.addColorStop(0, `rgba(226,236,246,${0.26 * a})`); hl.addColorStop(1, "rgba(226,236,246,0)"); ctx.fillStyle = hl; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
            ctx.globalAlpha = a; ctx.drawImage(moonArt(), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
        }
        // 四の時代：蝕
        const ec = seen(4);
        if (ec > 0.02) {
            const x = W / 2, y = H * (W < 700 ? 0.23 : 0.235), r = Math.min(H * 0.165, W * 0.3);
            const c = ctx.createRadialGradient(x, y, r * 0.96, x, y, r * 2.6); c.addColorStop(0, `rgba(240,238,255,${0.85 * ec})`); c.addColorStop(0.06, `rgba(214,210,240,${0.42 * ec})`); c.addColorStop(0.3, `rgba(160,156,196,${0.13 * ec})`); c.addColorStop(1, "rgba(120,116,150,0)");
            ctx.fillStyle = c; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
            ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = "lighter";
            for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + 0.3, l = r * (1.25 + 0.55 * Math.abs(Math.sin(i * 2.7)) + 0.04 * Math.sin(t * 0.5 + i)); const s = ctx.createLinearGradient(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * l, Math.sin(a) * l); s.addColorStop(0, `rgba(226,222,250,${0.16 * ec})`); s.addColorStop(1, "rgba(226,222,250,0)"); ctx.strokeStyle = s; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98); ctx.lineTo(Math.cos(a + 0.05) * l, Math.sin(a + 0.05) * l); ctx.stroke(); }
            ctx.restore(); ctx.fillStyle = `rgba(3,3,6,${ec})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        }
    }
    let _moon = null;
    function moonArt() {
        if (_moon) return _moon;
        const n = 260, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"), r = seeded(8);
        g.beginPath(); g.arc(n / 2, n / 2, n / 2 - 1, 0, TAU); g.clip();
        const m = g.createRadialGradient(n * 0.4, n * 0.38, n * 0.05, n / 2, n / 2, n * 0.52); m.addColorStop(0, "#f6f8fa"); m.addColorStop(0.75, "#dfe5ea"); m.addColorStop(1, "#a9b4be"); g.fillStyle = m; g.fillRect(0, 0, n, n);
        g.filter = "blur(5px)"; [[0.36, 0.34, 0.17], [0.55, 0.3, 0.12], [0.63, 0.44, 0.13], [0.3, 0.55, 0.16], [0.44, 0.7, 0.09], [0.72, 0.6, 0.06]].forEach(([x, y, s]) => { g.fillStyle = "rgba(140,152,166,0.42)"; g.beginPath(); g.ellipse(x * n, y * n, s * n, s * n * 0.8, r() * 3, 0, TAU); g.fill(); });
        g.filter = "none"; for (let i = 0; i < 70; i++) { const x = r() * n, y = r() * n, s = 1 + 6 * Math.pow(r(), 3); g.fillStyle = "rgba(120,132,146,0.22)"; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 0.7; g.beginPath(); g.arc(x, y, s, 0.6, 3.4); g.stroke(); }
        return (_moon = c);
    }


    /* ---------- 景色 ---------- */

    function drawScenes(now) {
        const lwid = Math.max(W * 1.06, H * 1.42);
        for (let i = 1; i <= LAST; i++) {
            const a = seen(i);
            if (a < 0.01 || !layers[i]) continue;
            const age = still() ? 1 : clamp((performance.now() - layers[i].born) / 500, 0, 1);
            if (age < 1) dirty = true;
            const d = q - i;
            layers[i].set.forEach(([img, depth]) => {
                const s = Math.pow(1.9, d * (0.3 + 1.5 * depth)) , w = lwid * s, h = w * LH / LW;
                // 近い絵ほど先に脇へ抜ける
                ctx.globalAlpha = clamp(a * age * (1 - depth * band(d, 0.05, 0.5) * 0.8), 0, 1);
                ctx.drawImage(img, W / 2 - w / 2 + shiftX(now, depth), HZ - h + depth * 8 + 1, w, h);
            });
        }
        ctx.globalAlpha = 1;
    }


    /* ---------- 作品の景色：作者の絵を、奥から手前へ立てる ---------- */

    // [絵, 近さ]。tall は、縦長の画面で見せたいものへ寄せる量。絵は 1800×1280 で、縦の真ん中が地平線。床や道は抜いてあり、そこを川が流れる
    const WORK_SETS = {
        2: [{ work: "龍の里", set: [["sato-far", 0.06], ["sato-back", 0.2], ["sato-mid", 0.42], ["sato-front", 0.9]] }],
        3: [{ work: "エイコウ", set: [["eikou-far", 0.1], ["eikou-alley", 0.42], ["eikou-front", 0.92]] },
            { work: "血と肉", set: [["mura-far", 0.2], ["mura-right", 0.55], ["mura-left", 0.8]] },
            { work: "狂乱病院", clear: true, set: [["byoin-far", 0.08], ["byoin-mid", 0.42], ["byoin-near", 0.9]] },
            { work: "マガイラボ", clear: true, set: [["magai-far", 0.08], ["magai-mid", 0.42], ["magai-near", 0.9]] }],
        5: [{ work: "フロスタン", tall: -110, set: [["yuki-far", 0.06], ["yuki-tani", 0.2], ["yuki-boiler", 0.36], ["yuki-ie", 0.6], ["yuki-near", 0.98]] }],
        6: [{ work: "ROSTER", set: [["haguruma-far", 0.1], ["haguruma-mid", 0.36], ["haguruma-near", 0.7]] }],
        7: [{ work: "MOON CORE", place: "ヒューバート", tall: 170, wet: 0.3, set: [["tsuki-far", 0.08], ["tsuki-mid", 0.26], ["tsuki-tower", 0.5], ["tsuki-near", 0.95]] },
            { work: "MOON CORE", place: "ニポラン", wet: 0.3, set: [["kuni-niporan-0", 0.3], ["kuni-niporan-1", 0.85]] },
            { work: "MOON CORE", place: "サンルド", wet: 0.3, set: [["kuni-sanrudo-0", 0.3], ["kuni-sanrudo-1", 0.85]] },
            { work: "MOON CORE", place: "マイモック", wet: 0.34, set: [["kuni-maimok-0", 0.3], ["kuni-maimok-1", 0.85]] },
            { work: "MOON CORE", place: "ヲンヘード", wet: 0.32, set: [["kuni-wonhead-0", 0.3], ["kuni-wonhead-1", 0.85]] },
            { work: "MOON CORE", place: "タスメニオ", wet: 0.36, set: [["kuni-tasumenio-0", 0.3], ["kuni-tasumenio-1", 0.7]] },
            { work: "MOON CORE", place: "ラリアフルス", tall: -190, wet: 0.24, set: [["kuni-larliafrus-0", 0.22], ["kuni-larliafrus-1", 0.75]] }]
    };
    // 回る歯車：[絵, 横, 縦, 半径, 近さ, 速さ, どの絵のうしろに置くか]
    const GEARS = [
        ["gear-steel", 640, 470, 118, 0.2, 0.05, 1], ["gear-gear", 1130, 520, 150, 0.24, -0.04, 1],
        ["gear-small", 470, 600, 96, 0.5, -0.09, 2], ["gear-gear", 300, 640, 230, 0.55, 0.035, 2], ["gear-steel", 1490, 610, 190, 0.55, 0.045, 2],
        ["gear-small", 1690, 520, 120, 0.6, -0.07, 2]
    ];
    const ART_DIR = new URL("../images/works/fronz/", document.currentScript.src).href, ART = {};
    const art = (n) => ART[n] || (ART[n] = Object.assign(new Image(), { onload() { this.ok = true; dirty = true; }, src: `${ART_DIR}${n}.webp` }));
    const STEP = 1.05;                   // 次の景色までに下る長さ（画面の高さの何倍か）
    let before = 0, mx = 0, my = 0, tx = 0, ty = 0;
    const calmly = (y) => window.scrollTo({ top: y, behavior: still() ? "auto" : "smooth" });
    // ダイヤを押したら、その作品の景色のところまで川を下る（さかのぼる）
    const MINE = WORKS.filter((x) => x.world === "fronz");
    window.addEventListener("ryu-work", (e) => {
        const w = MINE[e.detail.index], all = w && WORK_SETS[w.era]; dirty = true;
        if (!all || all.length < 2 || !marks[w.era]) return;
        const j = all.findIndex((s) => s.work === w.title), now = Math.round(at[w.era] || 0), [a, b] = marks[w.era];
        if (j < 0 || (Math.round(q) === w.era && all[now].work === w.title)) return;
        calmly(a + (b - a) * j / (all.length - 1));
    });
    window.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; } }, { passive: true });

    // 近いものほど、視線の動きで大きくずれる
    const shiftX = (t, k) => (still() ? 0 : -(mx * 26 + 9 * Math.sin(t * 0.17)) * k), shiftY = (k) => (still() ? 0 : -my * 9 * k);
    const zoom = (d, k) => Math.pow(1.9, (d < 0 ? d * 0.45 : d) * (0.3 + 1.5 * k));

    // 一の時代：海の上に浮かぶ円環。のぞき込む向きと時間で、少しずつ回って見える（tools/works/kodai_seq.py）
    const RINGS = 21;
    let rings = 0;
    function drawEnoch(t) {
        const a = seen(1), d = q - 1; if (a < 0.01) return;
        const step = lite ? 2 : 1, name = (i) => `enoch-${String(i).padStart(2, "0")}`, mid = (RINGS - 1) / 2;
        // まず真ん中の一枚、読めたら残りを順に
        if (art(name(mid)).ok && !rings) { rings = 1; for (let i = 0; i < RINGS; i += step) setTimeout(() => art(name(i)), 120 * Math.abs(i - mid)); }
        const turn = still() ? mid : clamp(mid + mx * 5 + 5 * Math.sin(t * 0.09), 0, RINGS - 1), i0 = Math.floor(turn / step) * step, i1 = Math.min(RINGS - 1, i0 + step), f = clamp((turn - i0) / step, 0, 1);
        const A = art(name(i0)), B = art(name(i1)), base = A.ok ? A : art(name(mid)); if (!base.ok) return;
        // 海面からはっきり離れて、宙に浮いている
        const k = 0.5, z = zoom(d, k), w = Math.min(W * 0.92, H * 0.54) * z, h = w * 0.879, x = W / 2 - w / 2 + shiftX(t, k), y = HZ - Math.min(H * 0.1, w * 0.2) * z - h * 0.967 + shiftY(k) + (still() ? 0 : Math.sin(t * 0.5) * 4);
        const al = a * clamp(1 - k * band(d, 0.05, 0.5) * 0.8, 0, 1);
        // 水面に落ちる影
        ctx.save(); ctx.globalAlpha = al * 0.12; ctx.beginPath(); ctx.rect(0, HZ, W, H); ctx.clip(); ctx.translate(0, HZ + (HZ - y - h) * 0.42 + H * 0.02); ctx.scale(1, -0.4); ctx.drawImage(base, x, -h, w, h); ctx.restore();
        // 円環の光が、下の海へ淡く落ちる
        ctx.save(); ctx.globalAlpha = al; ctx.globalCompositeOperation = "lighter";
        const lx = W / 2 + shiftX(t, k), fall = ctx.createLinearGradient(0, y + h * 0.8, 0, HZ + H * 0.06); fall.addColorStop(0, rgba(pal("light"), 0.036)); fall.addColorStop(1, rgba(pal("light"), 0.008));
        [0.34, 0.31, 0.28, 0.25, 0.22, 0.19, 0.16, 0.13, 0.1, 0.07].forEach((m) => { ctx.fillStyle = fall; ctx.beginPath(); ctx.moveTo(lx - w * m * 0.5, y + h * 0.82); ctx.lineTo(lx + w * m * 0.5, y + h * 0.82); ctx.lineTo(lx + w * m, HZ + H * 0.06); ctx.lineTo(lx - w * m, HZ + H * 0.06); ctx.closePath(); ctx.fill(); });
        ctx.translate(lx, HZ + H * 0.05); ctx.scale(1, 0.16); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.7); g.addColorStop(0, rgba(pal("light"), 0.34)); g.addColorStop(1, rgba(pal("light"), 0)); ctx.fillStyle = g; ctx.fillRect(-w, -w, w * 2, w * 2); ctx.restore(); ctx.globalAlpha = al;
        ctx.drawImage(base, x, y, w, h);
        if (A.ok && B.ok && f > 0.01) { ctx.globalAlpha = al * f; ctx.drawImage(B, x, y, w, h); }
        ctx.globalAlpha = 1;
    }

    // 五の時代：煙突の煙と、火の明かりのゆらぎ（横, 縦, 近さ, 大きさ）
    const SMOKE = [[1165 + 12, 332, 0.36, 1], [525, 470, 0.36, 0.5], [160, 455, 0.6, 0.6], [1512, 598, 0.6, 0.45]], FIRE = [[1190, 560, 0.36, 210], [440, 600, 0.36, 170], [1420, 660, 0.6, 190], [255, 690, 0.6, 170]];
    const puff = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(150,164,182,0.5)"); r.addColorStop(1, "rgba(150,164,182,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })();
    function drawBreath(t, al, d, u, k0, off) {
        const s = still() ? 0 : t;
        SMOKE.forEach(([x, y, k, m], n) => { if (k !== k0) return; const z = zoom(d, k) * u;
            for (let i = 0; i < 11; i++) { const p = ((i / 11 + s * 0.045 + n * 0.37) % 1 + 1) % 1, r = (9 + 60 * p) * m * z; ctx.globalAlpha = al * 0.62 * Math.sin(Math.PI * Math.pow(p, 0.5)); ctx.drawImage(puff, W / 2 + (off + x - MID + (70 * p * p + 8 * Math.sin(p * 9 + n + s * 0.4)) * m) * z + shiftX(t, k) - r, HZ + (y - LH - 190 * p * m) * z + shiftY(k) - r, r * 2, r * 2); } });
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        FIRE.forEach(([x, y, k, r], n) => { if (k !== k0) return; const z = zoom(d, k) * u, X = W / 2 + (off + x - MID) * z + shiftX(t, k), Y = HZ + (y - LH) * z, R = r * z, f = 0.2 + 0.05 * Math.sin(s * 5.1 + n * 2) * Math.sin(s * 2.3 + n);
            const g = ctx.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(255,140,60,${f})`); g.addColorStop(1, "rgba(255,120,50,0)"); ctx.globalAlpha = al; ctx.fillStyle = g; ctx.fillRect(X - R, Y - R, R * 2, R * 2); });
        ctx.restore();
    }

    // ひとつの景色の見え方：遠くから現れ、左右へ分かれて去る
    // 同じ時代の中で移るときは、二つの街が重なって見えないよう、あいだに夜をはさむ
    const near = (d, i) => Math.abs(q - i) < 0.001 ? band(d, -0.6, -0.28) * (1 - band(d, 0.24, 0.56)) : band(d, -0.72, -0.34) * (1 - band(d, 0.32, 0.68));

    // 作品（国）ひとつぶんの景色を、奥から手前へ描く。d は、着いたところを 0 とした遠さ
    function drawSet(s, i, d, al, u, t) {
        const fog = pal("fog"), off = W < H * 0.9 ? s.tall || 0 : 0;
        // 街の灯りが、川と濡れた地面に映る
        if (s.wet) {
            ctx.save(); ctx.beginPath(); ctx.rect(0, HZ, W, H - HZ); ctx.clip(); ctx.globalCompositeOperation = "lighter";
            s.set.slice(0, 3).forEach(([n, k]) => { const im = art(n); if (!im.ok) return; const z = zoom(d, k) * u, w = LW * z, h = LH * 2 * z;
                ctx.save(); ctx.globalAlpha = al * s.wet * (1 - 0.4 * k); ctx.translate(0, HZ + 2); ctx.scale(1, -0.72); ctx.beginPath(); ctx.rect(0, -H * 2, W, H * 2); ctx.clip(); RyuTrim(ctx, im, n, W / 2 - w / 2 + off * z + shiftX(t, k) + (still() ? 0 : 2.5 * Math.sin(t * 0.9 + k * 9)), -h / 2, w, h); ctx.restore(); });
            ctx.restore();
        }
        s.set.forEach(([n, k], j) => {
            if (i === 6) GEARS.filter((g) => g[6] === j).forEach(([f, x, y, r, gk, v]) => {
                const im = art(f), z = zoom(d, gk) * u; if (!im.ok) return;
                ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HZ + 4); ctx.clip(); ctx.globalAlpha = al * (1 - gk * band(d, 0.05, 0.5) * 0.8); ctx.translate(W / 2 + (x - MID) * z + shiftX(t, gk), HZ + (y - LH) * z + shiftY(gk)); ctx.rotate(t * v); ctx.drawImage(im, -r * z, -r * z, r * 2 * z, r * 2 * z); ctx.restore();
            });
            const im = art(n); if (!im.ok) return;
            const z = zoom(d, k) * u, w = LW * z, h = LH * 2 * z;
            ctx.globalAlpha = al * clamp(1 - k * band(d, 0.05, 0.5) * 0.8, 0, 1);
            RyuTrim(ctx, im, n, W / 2 - w / 2 + off * z + shiftX(t, k), HZ - h / 2 + shiftY(k), w, h);
            if (i === 5) drawBreath(t, al, d, u, k, off);
            // 層のあいだの霞：遠いものほど、その時代の空気に沈む
            if (j < s.set.length - 1 && !s.clear) {
                const f = ctx.createLinearGradient(0, HZ - H * 0.2, 0, HZ + H * 0.06), c = 0.34 - 0.08 * j;
                f.addColorStop(0, rgba(fog, 0)); f.addColorStop(0.72, rgba(fog, c)); f.addColorStop(1, rgba(fog, 0));
                ctx.globalAlpha = al; ctx.fillStyle = f; ctx.fillRect(0, HZ - H * 0.2, W, H * 0.26);
            }
        });
    }

    function drawWorks(t) {
        const dt = clamp(t - before, 0, 0.1), lw = Math.max(W * 1.06, H * 1.42), u = lw / LW; before = t;
        mx += (tx - mx) * Math.min(1, dt * 3); my += (ty - my) * Math.min(1, dt * 3);
        for (let i = 2; i <= 7; i++) {
            const a = seen(i), all = WORK_SETS[i];
            if (!all || Math.abs(q - i) > 1.6) continue;
            const e = at[i] || 0;
            // 次の景色まで先に読んでおく
            all.forEach((s, j) => { if (Math.abs(j - e) < 1.6) s.set.forEach(([n]) => art(n)); });
            if (a < 0.01) continue;
            for (let j = Math.min(all.length - 1, Math.ceil(e + 0.7)); j >= Math.max(0, Math.floor(e - 0.7)); j--) {
                const s = all[j], d = q - i + e - j, al = near(d, i);
                if (al < 0.01) continue;
                drawSet(s, i, d, al, u, t);
            }
            ctx.globalAlpha = 1;
        }
        drawEnoch(t);
        // 四の時代：建物の正面に、エクリプスラボの盾の印が灯る
        const e4 = seen(4);
        if (e4 > 0.01 && layers[4]) {
            const im = art("eclipse-mark"), d = q - 4, k = 0.45, z = Math.pow(1.9, d * (0.3 + 1.5 * k)) * u, r = 74 * z;
            if (im.ok) { ctx.globalAlpha = e4 * (0.82 + 0.18 * Math.sin(t * 1.1)); ctx.drawImage(im, W / 2 + 246 * z - r + shiftX(t, k), HZ - 178 * z - r + shiftY(k), r * 2, r * 2); ctx.globalAlpha = 1; }
        }
    }


    /* ---------- 大地と四つの大河 ---------- */

    const N = lite ? 70 : 120, ZN = 1, ZF = 60;
    // 四本の流れ：網状河川のように、分かれては中洲を残して、また寄り合う
    function strand(i, Z) {
        const m = 0.75 * Math.sin(Z * 0.41) + 0.55 * Math.sin(Z * 0.173 + 1);
        const b = 0.5 + 0.34 * Math.sin(Z * 0.29 + i * 1.3);
        return m + b * Math.sin(Z * 0.62 + i * Math.PI / 2 + 0.7 * Math.sin(Z * 0.21 + i));
    }
    // 岸辺の草むら・石・雪の起伏（川といっしょに流れ去る）
    const rg = seeded(303);
    const TUFTS = Array.from({ length: lite ? 170 : 420 }, () => ({ x: (rg() * 2 - 1), z: rg(), s: 0.4 + rg(), k: rg(), p: rg() * TAU }));
    const DEPTH = 34;

    function drawGround(t) {
        const gd = pal("ground"), fg = pal("fog"), lt = pal("light"), snow = seen(5);
        const g = ctx.createLinearGradient(0, HZ, 0, H);
        g.addColorStop(0, rgba(mix(gd, fg, 0.6), 1)); g.addColorStop(0.14, rgba(mix(gd, fg, 0.26), 1)); g.addColorStop(0.5, rgba(gd, 1)); g.addColorStop(1, rgba(mix(gd, [0, 0, 0], 0.4), 1));
        const spot = `${q},${at[3] || 0},${at[7] || 0},${HZ}`;

        const travel = (q + (at[3] || 0) * 0.7 + (at[7] || 0) * 0.7) * 17, birth = 1 - band(q, 0.1, 0.85), U = Math.max(W * 0.25, 200), GH = (H - HZ) * 1.06;
        let cam = 0; for (let i = 0; i < 4; i++) cam += strand(i, travel + 3) / 4;
        const pt = (i, z) => {
            const k = ZN / z, conv = birth * band(z, 1.5, 14);
            const X = lerp(strand(i, travel + z) - cam, 0, conv);
            return [W / 2 + X * U * k * 1.5, HZ + GH * k, k];
        };

        // 起伏と草むら
        const hi = mix(gd, snow > 0.4 ? [236, 243, 248] : fg, snow > 0.4 ? 0.8 : 0.5), lo = mix(gd, [0, 0, 0], snow > 0.4 ? 0.2 : 0.5);
        const tufts = (ctx, blades) => TUFTS.forEach((f) => {
            let z = (f.z * DEPTH - travel) % DEPTH; if (z < 0) z += DEPTH; z = ZN * 0.86 + z * z / DEPTH;
            const k = ZN / z, x = W / 2 + f.x * U * 9 * k * Math.sqrt(z), y = HZ + GH * k;
            if (x < -80 || x > W + 80 || y > H + 20) return;
            const w = (26 + 60 * f.s) * k * U / 300 * 1.6, fade = clamp((k - 0.03) * 12, 0, 1) * clamp((1.16 - k) * 6, 0, 1);
            // 地面の起伏：細く不揃いな帯を数本。楕円の板に見えないように
            if (!blades) {
            ctx.globalAlpha = (snow > 0.4 ? 0.3 : 0.2) * fade; ctx.fillStyle = rgba(f.k < 0.5 ? hi : lo, 1);
            ctx.beginPath();
            for (let j = 0; j < 3; j++) {
                const o = Math.sin(f.p + j * 2.4), ww = Math.min(150, w) * (0.5 + 0.4 * Math.abs(o)), yy = y + (j - 1) * Math.min(150, w) * 0.075, xx = x + o * w * 0.5, hh = Math.min(5, 0.7 + w * 0.035);
                ctx.moveTo(xx - ww, yy); ctx.quadraticCurveTo(xx - ww * 0.2, yy - hh, xx + ww, yy + hh * 0.2); ctx.quadraticCurveTo(xx + ww * 0.1, yy + hh * 0.7, xx - ww, yy);
            }
            ctx.fill();
            return;
            }
            if (snow < 0.4 && f.k > 0.32 && k > 0.09) {
                ctx.globalAlpha = 0.6 * fade; ctx.strokeStyle = rgba(mix(lo, fg, 0.3), 1); ctx.lineWidth = Math.max(0.5, 1.5 * k);
                ctx.beginPath();
                for (let j = 0; j < 6; j++) { const dx = (j - 2.5) * w * 0.13, h = w * (0.26 + 0.2 * Math.sin(j * 2.1 + f.p)), sw = Math.sin(t * 0.9 + f.p + j) * w * 0.02; ctx.moveTo(x + dx, y); ctx.quadraticCurveTo(x + dx * 1.2, y - h * 0.6, x + dx * 1.7 + sw, y - h); }
                ctx.stroke();
            }
        });
        RyuPace.hold(ctx, "land", spot, (c) => { c.fillStyle = g; c.fillRect(0, HZ, W, H - HZ); tufts(c, false); c.globalAlpha = 1; });
        tufts(ctx, true);
        ctx.globalAlpha = 1;

        // 川の形：外側から、岸の影 → 水 → それぞれの流れの色
        const S = RIVERS.map((_, i) => {
            const P = [];
            for (let n = 0; n <= N; n++) {
                const z = ZN * 0.9 * Math.pow(ZF, n / N), [x, y, k] = pt(i, z);
                P.push([x, y, (0.15 + 0.045 * Math.sin((travel + z) * 0.9 + i * 2) + 0.02 * Math.sin((travel + z) * 2.7 + i)) * U * k, k]);
            }
            return P;
        });
        // ここから流れの色までは動かない。止まって眺めているあいだは、描いた水面をそのまま使う
        RyuPace.hold(ctx, "water", spot, (ctx) => {
        const shape = (P, f, add) => {
            ctx.beginPath();
            P.forEach(([x, y, w, k], n) => { const v = x - w * f - add * k; n ? ctx.lineTo(v, y) : ctx.moveTo(v, y); });
            for (let n = N; n >= 0; n--) { const [x, y, w, k] = P[n]; ctx.lineTo(x + w * f + add * k, y); }
            ctx.closePath();
        };
        S.forEach((P) => { shape(P, 1.12, 9); ctx.fillStyle = rgba(mix(gd, [0, 0, 0], snow > 0.4 ? 0.3 : 0.6), 0.55); ctx.fill(); });
        S.forEach((P) => { shape(P, 1.04, 2.5); ctx.fillStyle = rgba(mix(mix(gd, fg, 0.55), lt, 0.22), 0.75); ctx.fill(); });
        // 水：四本が重なるところは一つの水面になる。地平に近いほど空を映して明るい
        const s1 = pal("sky1"), wg = ctx.createLinearGradient(0, HZ, 0, H), deep = mix(s1, [3, 9, 13], 0.72);
        wg.addColorStop(0, rgba(mix(s1, [255, 255, 255], 0.42), 1)); wg.addColorStop(0.1, rgba(mix(s1, lt, 0.22), 1)); wg.addColorStop(0.42, rgba(mix(deep, s1, 0.4), 1)); wg.addColorStop(1, rgba(deep, 1));
        ctx.fillStyle = wg;
        S.forEach((P) => { shape(P, 1, 0); ctx.fill(); });
        // 流れの色：芯ほど濃く、岸へ向かって水に溶ける
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        S.forEach((P, i) => {
            const col = RIVERS[i], cg = ctx.createLinearGradient(0, HZ, 0, H);
            const st = lite ? 1 : 0.5;
            cg.addColorStop(0, rgba(col, 0.2 * st)); cg.addColorStop(0.3, rgba(col, 0.14 * st)); cg.addColorStop(1, rgba(col, 0.075 * st));
            ctx.fillStyle = cg;
            (lite ? [0.94, 0.7, 0.46, 0.22] : [0.97, 0.86, 0.75, 0.64, 0.52, 0.4, 0.28, 0.15]).forEach((f) => { shape(P, f, 0); ctx.fill(); });
        });
        ctx.restore();
        });
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        // さざ波：水面に横たわる細い光。流れに乗って動く
        const dir = q < 0.5 ? 1 : -1, M = lite ? 26 : 64;
        S.forEach((_, i) => {
            const col = mix(RIVERS[i], [255, 255, 255], 0.6);
            for (let j = 0; j < M; j++) {
                let u = (j * 0.618 + i * 0.13 - dir * t * 0.016) % 1; if (u < 0) u += 1;
                const z = ZN * 0.95 * Math.pow(30, u), [x, y, k] = pt(i, z), hw = 0.13 * U * k;
                const off = Math.sin(j * 7.3 + i) * 0.72, tw = 0.5 + 0.5 * Math.sin(t * 1.3 + j * 2.1), l = hw * (0.1 + 0.26 * Math.abs(Math.sin(j * 3.7)));
                ctx.globalAlpha = 0.42 * tw * Math.sin(Math.PI * u) * (1 - 0.6 * Math.abs(off));
                ctx.fillStyle = rgba(col, 1);
                ctx.beginPath(); ctx.ellipse(x + off * hw, y, l, Math.max(0.45, 1.5 * k), 0, 0, TAU); ctx.fill();
            }
        });
        // 流れ：川すじに沿って走る光の筋。止まって眺めていても、水は先へ先へと流れていく
        const FL = lite ? 16 : 34, live = still() ? 0 : t; ctx.lineCap = "round";
        S.forEach((_, i) => {
            ctx.strokeStyle = rgba(mix(RIVERS[i], [255, 255, 255], 0.72), 1);
            for (let j = 0; j < FL; j++) {
                let u = (j * 0.618 + i * 0.21 - dir * live * (0.045 + 0.02 * Math.sin(j * 5.1))) % 1; if (u < 0) u += 1;
                const z = ZN * 0.92 * Math.pow(34, u), off = Math.sin(j * 11.7 + i * 2) * 0.8, L = 0.09 + 0.1 * Math.abs(Math.sin(j * 2.9));
                ctx.globalAlpha = 0.46 * Math.sin(Math.PI * Math.min(1, u * 1.3)) * (1 - 0.5 * Math.abs(off)); ctx.beginPath();
                for (let n = 0; n <= 5; n++) { const [x, y, k] = pt(i, z * (1 + L * n / 5)), X = x + off * 0.13 * U * k; n ? ctx.lineTo(X, y) : ctx.moveTo(X, y); if (!n) ctx.lineWidth = Math.max(0.5, 2.1 * k); }
                ctx.stroke();
            }
        });
        ctx.restore();
        // 地平線の霞
        const hz = ctx.createLinearGradient(0, HZ - H * 0.05, 0, HZ + H * 0.07); hz.addColorStop(0, rgba(fg, 0)); hz.addColorStop(0.45, rgba(fg, 0.42)); hz.addColorStop(1, rgba(fg, 0));
        ctx.fillStyle = hz; ctx.fillRect(0, HZ - H * 0.05, W, H * 0.12);
    }


    /* ---------- 光の柱：楽園から四つの流れを束ねて降りてくる ---------- */

    function drawPillar(t) {
        const a = 1 - band(q, 0.42, 0.8);
        if (a < 0.01) return;
        const x = W / 2, s = 1 + 5 * band(q, 0, 0.8), y1 = HZ + 6 * s;
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        [[46, 0.05], [20, 0.09], [7, 0.2]].forEach(([w, al]) => {
            const g = ctx.createLinearGradient(x - w * s, 0, x + w * s, 0); g.addColorStop(0, "rgba(210,240,232,0)"); g.addColorStop(0.5, `rgba(222,246,240,${al * a})`); g.addColorStop(1, "rgba(210,240,232,0)");
            ctx.fillStyle = g; ctx.fillRect(x - w * s, 0, w * 2 * s, y1);
        });
        RIVERS.forEach((col, i) => {
            ctx.beginPath();
            for (let y = 0; y <= y1; y += 7) { const xx = x + Math.sin(y * 0.021 - t * 0.5 + i * Math.PI / 2) * 6.5 * s; y ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); }
            ctx.strokeStyle = rgba(mix(col, [255, 255, 255], 0.25), 0.62 * a); ctx.lineWidth = 1.4 * Math.sqrt(s); ctx.stroke();
        });
        const r = H * 0.2 * Math.sqrt(s), g = ctx.createRadialGradient(x, HZ, 0, x, HZ, r); g.addColorStop(0, `rgba(236,252,246,${0.75 * a})`); g.addColorStop(0.2, `rgba(170,226,206,${0.28 * a})`); g.addColorStop(1, "rgba(150,212,186,0)");
        ctx.save(); ctx.translate(x, HZ); ctx.scale(1, 0.34); ctx.translate(-x, -HZ); ctx.fillStyle = g; ctx.fillRect(x - r, HZ - r, r * 2, r * 2); ctx.restore();
        ctx.restore();
        // 文字の後ろだけ、柱の光を闇でやわらげる
        const v = 0.8 * a, ey = H * lerp(0.27, 0.34, band(q, 0, 0.5)), ew = Math.min(W * 0.62, 470), eh = H * 0.27;
        ctx.save(); ctx.translate(x, ey); ctx.scale(ew, eh);
        const d = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, `rgba(2,7,8,${v})`); d.addColorStop(0.55, `rgba(2,7,8,${v * 0.82})`); d.addColorStop(1, "rgba(2,7,8,0)");
        ctx.fillStyle = d; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
    }

    function drawSnow(t) {
        const a = seen(5);
        if (a < 0.02) return;
        ctx.fillStyle = "#fff";
        FLAKES.forEach((f) => {
            const y = ((f.y + t * 0.055 * f.z) % 1) * H * 1.05 - 10, x = (((f.x - t * 0.03 * f.z + 0.012 * Math.sin(t * 0.8 + f.p)) % 1) + 1) % 1 * W;
            ctx.globalAlpha = a * (0.25 + 0.5 * f.z); ctx.beginPath(); ctx.arc(x, y, f.z * 1.9, 0, TAU); ctx.fill();
        });
        ctx.globalAlpha = 1;
    }


    /* ---------- 文字の読みやすさ・現在地 ---------- */

    const rail = [...document.querySelectorAll("#era-rail a")];
    const eraEls = [...document.querySelectorAll(".era")];
    let current = -1, spot = "";
    // 着いている景色の作品のダイヤを灯し、国の名を時代の名の下に添える
    const placeEl = Object.keys(WORK_SETS).reduce((o, i) => {
        if (!WORK_SETS[i].some((s) => s.place) || !eraEls[i - 1]) return o;
        const p = document.createElement("p"); p.className = "era-place"; eraEls[i - 1].querySelector(".era-mark").appendChild(p); o[i] = p; return o;
    }, {});
    eraEls.forEach((el, k) => { const n = stops(k + 1); if (n > 1) { el.classList.add("is-long"); el.style.setProperty("--stops", n - 1); el.style.setProperty("--step", STEP); } });
    function syncSpot() {
        const i = clamp(Math.round(q), 1, LAST), all = WORK_SETS[i]; if (!all || all.length < 2) return;
        const j = Math.round(at[i] || 0), key = i + ":" + j; if (key === spot) return; spot = key;
        if (new Set(all.map((s) => s.work)).size > 1) eraEls[i - 1].querySelectorAll(".work").forEach((b) => b.classList.toggle("is-now", MINE[b.dataset.index].title === all[j].work));
        const p = placeEl[i]; if (p) { p.textContent = all[j].place; p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; }
    }
    // 景色の絵がまだ届いていないあいだだけ、「読み込み中」を出す
    let since = 0;
    function syncWait(now) {
        const i = Math.round(q), all = i >= 1 && WORK_SETS[i], s = all && all[Math.round(at[i] || 0)];
        const wait = i === 1 ? !art("enoch-10").ok : !!s && s.set.some(([n]) => { const im = art(n); return !im.ok && !im.complete; });
        if (!wait) since = 0; else if (!since) since = now;
        if (window.RyuLoading) RyuLoading(wait && now - since > 350);
    }
    function syncPage() {
        syncSpot();
        eraEls.forEach((el, k) => {
            const v = band(q, k + 1 - 0.5, k + 1 - 0.22) * (1 - (k + 1 === LAST ? 0 : band(q, k + 1 + 0.22, k + 1 + 0.5)));
            el.style.setProperty("--seen", v.toFixed(3));
            el.classList.toggle("is-here", v > 0.4);
        });
        const c = q < 0.5 ? 0 : clamp(Math.round(q), 1, LAST);
        if (c !== current) { current = c; rail.forEach((a, k) => a.toggleAttribute("aria-current", k + 1 === c)); document.body.classList.toggle("in-eras", c > 0); }
    }


    /* ---------- 毎コマ ---------- */

    let last = 0, went = -1, stir = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        const nq = where(), way = nq + (at[3] || 0) + (at[7] || 0), moved = Math.abs(way - went) > 0.0004;
        if (moved || dirty) { q = nq; went = way; syncPage(); }
        if (still() && !moved && !dirty) return;
        if (lite && !moved && now - last < 32) return;
        if (!moved && !dirty && !RyuPace.due(now, last, now - stir > 400)) return;
        if (moved) { if (!RyuPace.due(now, last)) { dirty = true; return; } stir = now; }
        last = now; dirty = false;
        HZ = HZ0 + H * (W < 700 ? 0.06 : 0.085) * seen(1);      // 一の時代は、円環を見上げる
        prepare(); syncWait(now);
        const t = still() ? 0 : now * 0.001;
        drawSky(t); drawScenes(t); drawGround(t); drawWorks(t); drawPillar(t); drawSnow(t);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("load", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    resize();
    requestAnimationFrame(frame);

})();
