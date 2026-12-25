/* =========================================================
   龍の世界 / 悠久の楽園 ― 光と闇の境
   =========================================================
   ゆるいうずの形の境で画面を二つに分け、片側を裏返す。
     shade … 白く塗ったところ（CSS の mix-blend-mode: difference で、下の明るさが裏返る）
     dusk  … 裏返した側を、端へ行くほど深く沈める（省いてもよい）
   小さな絵を引き伸ばして使うので軽い。
   ========================================================= */

window.EdenShade = function (shade, dusk) {

    "use strict";

    const ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
    const sx = shade.getContext("2d"), dx = dusk && dusk.getContext("2d");
    let S = null;

    return {
        // cx, cy 境のめぐる中心
        build(W, H, cx, cy, tall) {
            const w = tall ? 130 : 240, h = Math.round(w * H / W), n = w * h, f = () => new Float32Array(n);
            shade.width = w; shade.height = h;
            if (dusk) { dusk.width = w; dusk.height = h; }
            S = { w, h, img: sx.createImageData(w, h), deep: dx && dx.createImageData(w, h), g: f(), a: f(), r: f(), k: f(), x: f(), y: f() };
            S.img.data.fill(255);
            for (let j = 0, i = 0; j < h; j++) for (let l = 0; l < w; l++, i++) {
                const x = ((l + 0.5) / w - cx / W) * W / H, y = (j + 0.5) / h - cy / H, r = Math.hypot(x, y);
                S.a[i] = Math.atan2(y, x) - 0.9 * Math.log(r + 0.12); S.r[i] = Math.max(r, 0.06) * 40; S.k[i] = Math.min(1, r / 0.10); S.x[i] = x; S.y[i] = y;
                S.g[i] = 0.12 + 0.62 * ease((Math.hypot(x * H / W * 1.25, y) - 0.14) / 0.42);
            }
        },
        // angle 境の向き、T 時刻、amount 濃さ、rough 境の荒れ方（ふだんは 1）
        draw(angle, T, amount, rough) {
            if (!S) return;
            const { w, h, img, deep, g, a, r, k, x, y } = S, d = img.data, b = deep && deep.data, q = rough || 1, t = T * 0.10 * (q > 1 ? 1 + (q - 1) * 0.8 : 1), m = 255 * (amount === undefined ? 1 : amount);
            for (let i = 0, n = w * h; i < n; i++) {
                const f = Math.sin(x[i] * 5.1 + t + 1.7 * Math.sin(y[i] * 4.3 - t * 0.7)) * 0.16 + Math.sin(y[i] * 11.0 - x[i] * 7.0 + t * 1.4) * 0.07 + Math.sin(x[i] * 21 + y[i] * 15 - t * 2) * 0.03;
                const e = (Math.sin(a[i] - angle) + f * q) * k[i] * r[i];
                const v = e > 7 ? 0 : e < -7 ? m : m / (1 + Math.exp(e));
                d[i * 4 + 3] = v;
                if (b) b[i * 4 + 3] = v * g[i];
            }
            sx.putImageData(img, 0, 0);
            if (b) dx.putImageData(deep, 0, 0);
        }
    };

};
