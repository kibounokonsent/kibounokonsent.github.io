/* =========================================================
   魔天楼の塔の絵（トップの「塔の断面」）
   実在のゴシックの塔のつくりに沿って、線を計算して描く。
     下：四角い塔身と控え壁 → 中：薔薇窓・尖頭窓 → 上：八角の鐘楼 → 頂：石を透かした尖塔
   降塔は同じ塔を逆さにし、深いほど軸がゆがみ、飾りの葉が棘に変わる。
   ・階の高さは HEAVEN_H / ABYSS_H、幅は HEAVEN_W / ABYSS_W で変えられる
   ・色は css/style.css の --tw-… で変えられる
   ========================================================= */
(function () {
  'use strict';
  var HEAVEN_H = [104, 118, 106, 126, 100, 132];   // 1F → 6F
  var HEAVEN_W = [96, 88, 80, 70, 50, 42];         // 塔身の半幅
  var ABYSS_H = [92, 104, 106, 100, 168];          // B1 → B5
  var ABYSS_W = [96, 84, 70, 54, 42];
  var uid = 0;
  function rnd(s) { var x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); }

  /* 線を引く道具。座標は「塔の軸から x、根もとから y（先へ行くほど大きい）」 */
  function Pen(map, thorn) {
    var out = [];
    function p(x, y) { var q = map(x, y); return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
    function poly(a, close) { return 'M' + a.map(function (q) { return p(q[0], q[1]); }).join('L') + (close === false ? '' : 'Z'); }
    function put(cls, d, extra) { out.push('<path class="' + cls + '" d="' + d + '"' + (extra || '') + '/>'); }
    /* 直線も塔のゆがみに沿うよう、縦は細かく刻む */
    function vert(x0, y0, x1, y1) { var a = [], n = Math.max(1, Math.round(Math.abs(y1 - y0) / 14)); for (var i = 0; i <= n; i++) a.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); return a; }
    function box(x0, y0, x1, y1, t) { t = t == null ? 0 : t; return poly(vert(x0, y0, x0 + t, y1).concat(vert(x1 - t, y1, x1, y0))); }
    function lancet(cx, y, w, h, open) {   // 尖頭アーチ
      var l = cx - w / 2, r = cx + w / 2, s = y + h - w * .95, t = y + h;
      return 'M' + p(l, y) + 'L' + p(l, s) + 'C' + p(l, s + w * .48) + ' ' + p(cx - w * .2, t - w * .16) + ' ' + p(cx, t) +
        'C' + p(cx + w * .2, t - w * .16) + ' ' + p(r, s + w * .48) + ' ' + p(r, s) + 'L' + p(r, y) + (open ? '' : 'Z');
    }
    function ring(cx, cy, r) {
      var k = r * .5523;
      return 'M' + p(cx - r, cy) + 'C' + p(cx - r, cy + k) + ' ' + p(cx - k, cy + r) + ' ' + p(cx, cy + r) + 'C' + p(cx + k, cy + r) + ' ' + p(cx + r, cy + k) + ' ' + p(cx + r, cy) +
        'C' + p(cx + r, cy - k) + ' ' + p(cx + k, cy - r) + ' ' + p(cx, cy - r) + 'C' + p(cx - k, cy - r) + ' ' + p(cx - r, cy - k) + ' ' + p(cx - r, cy) + 'Z';
    }
    /* 二連の窓と、頭の丸い飾り（トレーサリー） */
    function win(cx, y, w, h, lights) {
      put('tw-rev', lancet(cx, y - 2, w + 8, h + 8));
      put('tw-win', lancet(cx, y, w, h));
      put('tw-ln', lancet(cx, y - 2, w + 8, h + 8, true));
      if (lights) {
        var lw = w / lights, d = '';
        for (var i = 0; i < lights; i++) d += lancet(cx - w / 2 + lw * (i + .5), y, lw - 1.5, h - w * .62, true);
        d += ring(cx, y + h - w * .44, w * .19);
        put('tw-tr', d);
      }
    }
    /* 棟の飾り：昇塔は巻いた葉（クロケット）、降塔は棘 */
    function crockets(x0, y0, x1, y1, n, s) {
      var d = '', dir = x1 < x0 ? 1 : -1; if (x0 < 0) dir = -1;
      for (var i = 1; i <= n; i++) {
        var t = i / (n + 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, z = s * (1 - t * .45);
        d += thorn ? poly([[x, y - z * .5], [x + dir * z * 2.1, y + z * 1.3], [x, y + z * .5]])
          : 'M' + p(x, y - z * .5) + 'C' + p(x + dir * z, y - z * .4) + ' ' + p(x + dir * z * 1.7, y + z * .5) + ' ' + p(x + dir * z * 1.1, y + z) + 'C' + p(x + dir * z * .9, y + z * .4) + ' ' + p(x + dir * z * .3, y + z * .5) + ' ' + p(x, y + z * .7) + 'Z';
      }
      return d;
    }
    function finial(cx, y, s) {
      return thorn ? poly([[cx - s * .35, y - s], [cx, y + s * 3.4], [cx + s * .35, y - s]])
        : poly([[cx - s * .16, y - s], [cx - s * .16, y + s * .6], [cx - s, y + s * .9], [cx - s * .75, y + s * 1.5], [cx - s * .16, y + s * 1.2], [cx, y + s * 2.8], [cx + s * .16, y + s * 1.2], [cx + s * .75, y + s * 1.5], [cx + s, y + s * .9], [cx + s * .16, y + s * .6], [cx + s * .16, y - s]]);
    }
    function pinnacle(cx, y, w, h) {
      var b = h * .42, r = w / 2;
      put('tw-body', box(cx - r, y, cx + r, y + b));
      put('tw-body', poly([[cx - r * 1.25, y + b], [cx, y + h], [cx + r * 1.25, y + b]]));
      put('tw-orn', crockets(cx - r * 1.25, y + b, cx, y + h, 4, w * .2) + crockets(cx + r * 1.25, y + b, cx, y + h, 4, w * .2) + finial(cx, y + h, w * .24));
      put('tw-win', lancet(cx, y + b * .15, w * .42, b * .72));
      put('tw-shade', poly([[cx, y], [cx, y + h], [cx + r * 1.25, y + b], [cx + r, y + b], [cx + r, y]]));
    }
    function course(hw, y, t) {   // 階のあいだの水平の帯
      put('tw-band', box(-hw - 4, y - t, hw + 4, y));
      put('tw-hi', poly([[-hw - 4, y], [hw + 4, y]], false));
    }
    function buttress(side, x, w, y0, y1) {   // 控え壁：段ごとに細くなる
      var m = y0 + (y1 - y0) * .56, a = side * x, b = side * (x + w), c = side * (x + w * .62);
      put('tw-body', poly([[a, y0], [b, y0], [b, m], [c, m + 9], [c, y1 - 9], [a, y1]]));
      put(side > 0 ? 'tw-shade' : 'tw-lit', poly([[a, y0], [b, y0], [b, m], [c, m + 9], [c, y1 - 9], [a, y1]]));
      put('tw-ln', poly([[b, m], [a, m]], false) + poly([[a, y0], [a, y1]], false));
    }
    function stones(hw, y0, y1, seed) {   // 石の目地。ところどころだけ
      var d = '';
      for (var y = y0 + 9, r = 0; y < y1 - 5; y += 9, r++) for (var k = 0; k < 5; k++) {
        var s = seed + r * 7 + k; if (rnd(s) < .62) continue;
        var x = -hw + rnd(s + 3) * hw * 1.8, L = 7 + rnd(s + 5) * 12;
        d += poly([[x, y], [Math.min(hw, x + L), y]], false) + (rnd(s + 8) > .5 ? poly([[x, y], [x, y + 9]], false) : '');
      }
      put('tw-joint', d);
    }
    function gable(cx, y, w, h, n) {
      put('tw-body', poly([[cx - w / 2, y], [cx, y + h], [cx + w / 2, y]]));
      put('tw-ln', poly([[cx - w / 2 + 6, y + 1], [cx, y + h - 9], [cx + w / 2 - 6, y + 1]], false));
      put('tw-orn', crockets(cx - w / 2, y, cx, y + h, n, 3.4) + crockets(cx + w / 2, y, cx, y + h, n, 3.4) + finial(cx, y + h, 3.4));
    }
    function roseWin(cx, cy, r, petals) {
      put('tw-rev', ring(cx, cy, r + 5)); put('tw-win', ring(cx, cy, r)); put('tw-ln', ring(cx, cy, r + 5));
      var d = ring(cx, cy, r * .24);
      for (var i = 0; i < petals; i++) {
        var a = i / petals * Math.PI * 2, b = (i + .5) / petals * Math.PI * 2;
        d += poly([[cx + Math.sin(a) * r * .24, cy + Math.cos(a) * r * .24], [cx + Math.sin(a) * r * .7, cy + Math.cos(a) * r * .7]], false) + ring(cx + Math.sin(b) * r * .79, cy + Math.cos(b) * r * .79, r * .18);
      }
      put('tw-tr', d);
    }
    function wall(hw, y0, y1, flat) {
      put('tw-body', box(-hw, y0, hw, y1));
      if (!flat) put('tw-shade', poly(vert(hw * .3, y0, hw * .3, y1).concat(vert(hw, y1, hw, y0))));
    }
    /* 石を透かした尖塔 */
    function openSpire(hw, y0, y1, n) {
      var H = y1 - y0, L = function (t) { return hw * Math.pow(1 - t, 1.08); };
      put('tw-spire', poly([[-hw, y0]].concat([.2, .4, .6, .8].map(function (t) { return [-L(t), y0 + H * t]; }), [[0, y1]], [.8, .6, .4, .2].map(function (t) { return [L(t), y0 + H * t]; }), [[hw, y0]])));
      var d = '', q = '';
      for (var i = 0; i < n; i++) {
        var a = 1 - Math.pow(1 - i / n, 1.25), b = 1 - Math.pow(1 - (i + 1) / n, 1.25), ya = y0 + H * a, yb = y0 + H * b, wa = L(a), wb = L(b), m = (ya + yb) / 2, wm = (wa + wb) / 2, c = wa * .42, h = yb - ya;
        d += poly([[-wa, ya], [wa, ya]], false);
        if (i < n - 1) { q += ring(0, m, Math.min(wm * .32, h * .34)) + ring(-wm * .66, m, Math.min(wm * .2, h * .26)) + ring(wm * .66, m, Math.min(wm * .2, h * .26)); }
      }
      put('tw-win', q); put('tw-tr', q);
      put('tw-rib', d + poly([[-hw * .42, y0], [0, y1]], false) + poly([[hw * .42, y0], [0, y1]], false) + poly([[-hw, y0]].concat([.2, .4, .6, .8].map(function (t) { return [-L(t), y0 + H * t]; }), [[0, y1]]), false) + poly([[hw, y0]].concat([.2, .4, .6, .8].map(function (t) { return [L(t), y0 + H * t]; }), [[0, y1]]), false));
      put('tw-orn', crockets(-hw, y0, 0, y1, 10, 4.2) + crockets(hw, y0, 0, y1, 10, 4.2) + finial(0, y1, 5));
    }
    return { put: put, poly: poly, box: box, lancet: lancet, ring: ring, win: win, crockets: crockets, finial: finial, pinnacle: pinnacle, course: course, buttress: buttress, stones: stones, gable: gable, rose: roseWin, wall: wall, spire: openSpire, take: function () { var s = out.join(''); out = []; return s; } };
  }

  /* 階ごとの絵。k は下からの番号 */
  function heavenFloor(P, k, y0, y1) {
    var w = HEAVEN_W[k], h = y1 - y0, i;
    if (k === 5) { P.spire(w, y0, y1 - 14, 8); [-1, 1].forEach(function (s) { P.pinnacle(s * (w + 5), y0, 9, 46); }); P.course(w + 4, y0 + 3, 5); return; }
    if (k === 4) {   // 八角の鐘楼：正面の面と、斜めに退く左右の面
      P.wall(w, y0, y1);
      P.put('tw-shade', P.box(w * .46, y0, w, y1)); P.put('tw-lit', P.box(-w, y0, -w * .46, y1));
      P.win(0, y0 + 10, 32, h - 24, 2); P.win(-w * .74, y0 + 10, 13, h - 28); P.win(w * .74, y0 + 10, 13, h - 28);
      P.put('tw-ln', P.poly([[-w * .46, y0], [-w * .46, y1]], false) + P.poly([[w * .46, y0], [w * .46, y1]], false));
      P.gable(0, y1 - 12, 46, 30, 3);
      [-1, 1].forEach(function (s) { P.pinnacle(s * (w + 13), y0, 15, 92); P.put('tw-rib', P.poly([[s * (w + 8), y0 + 34], [s * w, y0 + 52]], false)); });
      P.course(w + 6, y0 + 3, 5); return;
    }
    P.wall(w, y0, y1); P.stones(w, y0, y1, k * 40 + 3);
    P.buttress(-1, w - 8, 18 - k * 2, y0, y1); P.buttress(1, w - 8, 18 - k * 2, y0, y1);
    if (k === 0) { for (i = -2; i <= 2; i++) P.win(i * 30, y0 + 16, 19, h - 34, 2); }
    if (k === 1) { P.rose(0, y0 + h * .5, 41, 12); [-1, 1].forEach(function (s) { P.win(s * 62, y0 + 18, 11, h - 42); }); }
    if (k === 2) { for (i = -1; i <= 1; i++) P.win(i * 43, y0 + 13, 28, h - 28, 2); }
    if (k === 3) {
      [-1, 1].forEach(function (s) { P.win(s * 26, y0 + 12, 32, h - 34, 2); P.gable(s * 26, y1 - 24, 46, 34, 4); });
      [-1, 1].forEach(function (s) { P.pinnacle(s * (w + 1), y1 - 8, 14, 58); });
    }
    P.course(w + (k === 0 ? 7 : 5), y0 + 3, 5);
  }
  function abyssFloor(P, k, y0, y1) {
    var w = ABYSS_W[k], h = y1 - y0, i;
    if (k === 4) { P.spire(w, y0, y1 - 20, 7); [-1, 1].forEach(function (s) { P.pinnacle(s * (w + 6), y0, 9, 54); }); return; }
    P.wall(w, y0, y1); P.stones(w, y0, y1, k * 33 + 90);
    P.buttress(-1, w - 8, 17 - k * 2, y0, y1); P.buttress(1, w - 8, 17 - k * 2, y0, y1);
    if (k === 0) { for (i = -2; i <= 2; i++) P.win(i * 31, y0 + 15, 21, h - 34); }
    if (k === 1) { for (i = -1; i <= 1; i++) P.win(i * 44, y0 + 13, 27, h - 32, 2); }
    if (k === 2) { P.rose(0, y0 + h * .48, 36, 7); }
    if (k === 3) { P.win(0, y0 + 10, 34, h - 24, 2);[-1, 1].forEach(function (s) { P.win(s * 35, y0 + 14, 11, h - 38); P.pinnacle(s * (w + 6), y0 + 12, 13, 84); }); }
    /* 亀裂：深い階ほど多い */
    var d = '';
    for (i = 0; i <= k + 1; i++) { var x = (rnd(k * 9 + i) - .5) * w * 1.7, a = [[x, y0]]; for (var j = 1; j < 6; j++) a.push([a[j - 1][0] + (rnd(k * 17 + i * 5 + j) - .5) * 15, y0 + h * j / 7]); d += P.poly(a, false); }
    P.put('tw-crack', d);
    P.course(w + 5, y0 + 5, 5);
  }
  function defs(u, kind, H) {
    var heaven = kind === 'heaven';
    return '<defs><linearGradient id="' + u + 'b" gradientUnits="userSpaceOnUse" x1="0" y1="' + (heaven ? H : 0) + '" x2="0" y2="' + (heaven ? 0 : H) + '"><stop offset="0" style="stop-color:var(--tw-' + (heaven ? 'h0' : 'a0') + ')"/><stop offset="1" style="stop-color:var(--tw-' + (heaven ? 'h1' : 'a1') + ')"/></linearGradient>' +
      '<linearGradient id="' + u + 'w" gradientUnits="userSpaceOnUse" x1="0" y1="' + (heaven ? H : 0) + '" x2="0" y2="' + (heaven ? 0 : H) + '"><stop offset="0" style="stop-color:var(--tw-' + (heaven ? 'hw0' : 'aw0') + ')"/><stop offset="1" style="stop-color:var(--tw-' + (heaven ? 'hw1' : 'aw1') + ')"/></linearGradient>' +
'</defs>';
  }
  /* 断面の塔。floors は {href, no, name, unknown} を根もとから順に */
  function section(kind, floors) {
    var heaven = kind === 'heaven', hs = heaven ? HEAVEN_H : ABYSS_H, W = 380, top = heaven ? 6 : 0, H = hs.reduce(function (a, b) { return a + b; }, 0) + top, u = 'tw' + (++uid);
    var P = Pen(heaven ? function (x, y) { return [W / 2 + x, H - y]; }
      : function (x, y) { var t = Math.max(0, y) / H; return [W / 2 + x + Math.sin(y * .021) * 20 * t * t + Math.sin(y * .13 + x * .05) * 1.7 * t, y + Math.sin(x * .06 + 1) * 5 * t]; }, !heaven);
    /* 昇塔の頂は雲の中。5F の途中から見えなくなり、6F は塔の姿を描かない */
    var y = 0, body = [], parts = floors.map(function (f, k) {
      var h = hs[k] || 100, y0 = y, y1 = y + h; y = y1;
      var hidden = heaven && k === hs.length - 1;
      if (!hidden) (heaven ? heavenFloor : abyssFloor)(P, Math.min(k, hs.length - 1), y0, y1);
      var cy = (k === hs.length - 1 ? y0 + h * .3 : y0 + h / 2), hw = (heaven ? HEAVEN_W : ABYSS_W)[k] + (hidden ? 52 : k === hs.length - 1 ? -8 : 14), Y = heaven ? H - cy : cy;
      var g = '<g class="tw-art a' + k + '">' + P.take() + '</g>';
      if (heaven) body.unshift(g);
      return '<a class="tf t' + k + (hidden ? ' veiled' : '') + (f.unknown ? ' unknown' : '') + '" href="' + f.href + '" aria-label="' + f.no + ' ' + f.name + '"><rect class="hit" x="60" y="' + (heaven ? H - y1 : y0) + '" width="320" height="' + h + '"/>' +
        (heaven ? '' : g) + '<path class="lead" d="M' + (W / 2 + hw + 4) + ' ' + Y + 'H' + 318 + '"/>' +
        '<text class="no" x="326" y="' + (Y - 9) + '">' + f.no + '</text><text class="nm" x="325" y="' + (Y + 11) + '">' + f.name + '</text></a>';
    });
    if (heaven) parts = parts.reverse();   // 先端から読み上げる順。絵は重ならないよう階で区切ってある
    /* 塔 → 雲 → 階の名前、の順に重ねる */
    var under = heaven ? '<g aria-hidden="true">' + body.join('') + '</g><image class="tw-cloud" href="assets/img/cloud.webp" x="-185" y="-84" width="750" height="430"/>' : roots(W, 74);
    return '<svg class="tw-sec ' + kind + '" viewBox="0 0 ' + W + ' ' + H + '" style="--b:url(#' + u + 'b);--w:url(#' + u + 'w)" role="group" aria-label="' + (heaven ? '昇塔の階' : '降塔の階') + '">' + defs(u, kind, H) + under + parts.join('') + '</svg>';
  }
  /* 地の下：塔の根もとを抱く土の層と石 */
  function roots(W, h) {
    var s = '<g class="tw-earth" aria-hidden="true">';
    for (var L = 0; L < 3; L++) { var a = 'M0 0H' + W, yb = h * (1 - L * .3); for (var x = W; x >= 0; x -= 19) a += 'L' + x + ' ' + (yb - 12 + rnd(L * 60 + x) * 12 - Math.pow(Math.abs(x - W / 2) / (W / 2), 2) * yb * .55).toFixed(1); s += '<path class="e' + L + '" d="' + a + 'Z"/>'; }
    return s + '</g>';
  }
  /* 地上：塔の大扉と、そのまわりの街。灯は人の気配 */
  function ground() {
    var W = 380, H = 400, w = 100, i, s = '', P = Pen(function (x, y) { return [W / 2 + x, H - y]; }, false), u = 'tw' + (++uid);
    P.wall(w, 0, H); P.stones(w, 250, H, 400);
    P.buttress(-1, w - 8, 24, 0, H); P.buttress(1, w - 8, 24, 0, H);
    for (i = -2; i <= 2; i++) P.win(i * 34, 296, 21, 78, 2);
    P.course(w + 9, 284, 6); P.course(w + 18, 402, 7);
    /* 幾重にも退く大扉 */
    P.gable(0, 176, 164, 104, 7);
    for (i = 0; i < 5; i++) P.put(i % 2 ? 'tw-rev' : 'tw-jamb', P.lancet(0, 0, 134 - i * 15, 212 - i * 13));
    for (i = 0; i < 5; i++) P.put('tw-ln', P.lancet(0, 0, 134 - i * 15, 212 - i * 13, true));
    P.put('tw-door', P.lancet(0, 0, 62, 150));
    P.put('tw-tr', P.poly([[0, 0], [0, 150]], false) + P.ring(0, 112, 11) + P.lancet(-15, 0, 26, 92, true) + P.lancet(15, 0, 26, 92, true));
    P.rose(0, 228, 15, 6);
    var tower = P.take();
    /* 家並み：切妻と煙突 */
    var far = '', near = '', win = '';
    function house(x, bw, bh, roof, seed, layer) {
      var t = H - bh, d = 'M' + x + ' ' + H + 'V' + t + 'L' + (x + bw / 2) + ' ' + (t - roof) + 'L' + (x + bw) + ' ' + t + 'V' + H + 'Z';
      if (rnd(seed) > .4) d += 'M' + (x + bw * .7) + ' ' + (t - roof * .1) + 'v-' + (roof * .75) + 'h5v' + (roof * .75) + 'Z';
      if (layer) near += d; else far += d;
      if (layer) for (var wy = t + 9; wy < H - 14; wy += 17) for (var wx = x + 6; wx < x + bw - 8; wx += 12) win += '<path class="' + (rnd(seed + wx * 1.7 + wy) > .52 ? 'on' : 'off') + '" d="M' + wx + ' ' + (wy + 9) + 'v-6q2.6 -4 5.2 0v6Z"/>';
    }
    [[-6, 40, 120, 26], [30, 34, 96, 30], [58, 30, 140, 34], [292, 32, 132, 36], [318, 36, 104, 26], [350, 40, 126, 30]].forEach(function (a, k) { house(a[0], a[1], a[2], a[3], k + 60, 0); });
    [[-12, 40, 66, 22], [26, 34, 84, 26], [56, 26, 54, 20], [298, 28, 60, 20], [323, 32, 88, 26], [353, 40, 62, 22]].forEach(function (a, k) { house(a[0], a[1], a[2], a[3], k + 80, 1); });
    /* 人影と街灯 */
    var folk = [[118, 15], [127, 14], [172, 16], [205, 15], [213, 11], [262, 15], [276, 14]].map(function (q) { var x = q[0], h = q[1]; return '<path d="M' + (x - h * .2) + ' ' + H + 'L' + (x - h * .26) + ' ' + (H - h * .62) + 'Q' + x + ' ' + (H - h * .84) + ' ' + (x + h * .26) + ' ' + (H - h * .62) + 'L' + (x + h * .2) + ' ' + H + 'Z"/><circle cx="' + x + '" cy="' + (H - h * .88) + '" r="' + (h * .15) + '"/>'; }).join('');
    var lamp = [104, 288].map(function (x) { return '<circle class="halo" cx="' + x + '" cy="' + (H - 42) + '" r="26" fill="url(#' + u + 'l)"/><path d="M' + (x - .8) + ' ' + H + 'v-38h1.6v38Z M' + (x - 3.5) + ' ' + (H - 38) + 'l1 -8h5l1 8Z"/>'; }).join('');
    s = '<svg class="tw-ground" viewBox="0 0 ' + W + ' ' + H + '" style="--b:url(#' + u + 'b);--w:url(#' + u + 'w)" aria-hidden="true"><defs>' +
      '<linearGradient id="' + u + 'b" x1="0" y1="0" x2="0" y2="1" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:var(--tw-h0)"/><stop offset="1" style="stop-color:var(--tw-h0)"/></linearGradient>' +
      '<linearGradient id="' + u + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--tw-hw0)"/><stop offset="1" style="stop-color:var(--tw-hw0)"/></linearGradient>' +
      '<radialGradient id="' + u + 'l"><stop offset="0" stop-color="#ffcf72" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf72" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'd" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#ffdf9a"/><stop offset=".6" stop-color="#d9973c"/><stop offset="1" stop-color="#6d3f17"/></radialGradient></defs>' +
      '<path class="tw-far" d="' + far + '"/><g class="tw-art" style="--door:url(#' + u + 'd)">' + tower + '</g><path class="tw-town" d="' + near + '"/><g class="tw-lit-w">' + win + '</g>' +
      '<ellipse cx="190" cy="' + H + '" rx="120" ry="34" fill="url(#' + u + 'l)"/><g class="tw-folk">' + lamp + folk + '</g></svg>';
    /* 大扉の上の高窓。頭は決まった形、下は行の高さに合わせて伸びる */
    var c = 'viewBox="0 0 380 ', v = ' style="--b:var(--tw-h0);--w:var(--tw-hw0)" aria-hidden="true">';
    var T = Pen(function (x, y) { return [W / 2 + x, 96 - y]; }, false);
    T.wall(w, -4, 96); T.buttress(-1, w - 8, 20, -4, 96); T.buttress(1, w - 8, 20, -4, 96);
    for (i = -1; i <= 1; i++) T.win(i * 52, -60, 34, 136, 2);
    var B = '<path class="tw-body" style="stroke:none" d="M78 0H302V10H78Z"/><path class="tw-shade" d="M220 0H302V10H220Z"/><path class="tw-lit" d="M78 0H98V10H78Z"/>';
    for (i = -1; i <= 1; i++) { var m = 190 + i * 52; B += '<path class="tw-rev" d="M' + (m - 21) + ' 0h42v10h-42Z"/><path class="tw-win" d="M' + (m - 17) + ' 0h34v10h-34Z"/><path d="M' + m + ' 0v10" class="tw-tr mid"/><path d="M' + (m - 16.25) + ' 0v10M' + (m + 16.25) + ' 0v10" class="tw-tr"/><path class="tw-ln" d="M' + (m - 21) + ' 0v10M' + (m + 21) + ' 0v10"/>'; }
    B += '<path class="tw-ln" d="M78 0v10M98 0v10M282 0v10M302 0v10"/>';
    return '<div class="tw-shaft"><svg class="hd" ' + c + '96"' + v + T.take() + '</svg><svg class="st" ' + c + '10" preserveAspectRatio="none"' + v + B + '</svg></div>' + s;
  }

  window.TOWER_ART = { section: section, ground: ground };
})();
