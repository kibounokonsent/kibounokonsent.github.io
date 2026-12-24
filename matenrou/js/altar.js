/* =========================================================
   トップの祭壇（ロゴの飾りで組んだ塔）
   大きな金の十字架が、そのまま塔になっている。
     ・縦の柱：ロゴの菱形の鎖。上は天使の翼、下は悪魔の翼（ロゴと同じ、上下で裏返る形）
     ・横の腕：人の世。先端の円に「一般人」の紋章。腕の線が地平になり、今の街が影で立つ
     ・光の輪：聖体顕示台の光条と、サムネイルの赤い輪
     ・左右の扉：祭壇画の開き扉。上半分に天使の階級、下半分に悪魔の階級
   絵の部品は icons.js の LOGO と EMBLEMS（自作のロゴ・紋章）をそのまま使う。
   座標は中心が (0,0)、1＝ロゴの高さの 1/380。色は style.css の --al-…
   ========================================================= */
(function () {
  'use strict';
  function rnd(s) { var x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); }
  /* ロゴの中の部品：[パスの番号, 中心x, 中心y] */
  var PARTS = {
    orb: [[0, 1, 2], 239.5, 84.5], orbD: [[3, 4, 5], 239.5, 275], flower: [[6, 7, 8], 240, 61], flowerD: [[9, 10, 11], 240, 298.5],
    wingR: [[13], 269, 107], wingL: [[15], 211, 107], dwingR: [[12], 268, 296], dwingL: [[14], 212, 296],
    chain: [[16, 17], 317.5, 180], thin: [[18, 19], 305.5, 180]
  };
  /* 狭い画面では、画面の外になる扉と遠くの街を描かない */
  var wideMQ = matchMedia('(min-width: 901px)');
  function hero() {
    var wide = wideMQ.matches, W = wide ? 2200 : 960, H = 1240, d = (LOGO.g.match(/ d="[^"]*"/g) || []).map(function (x) { return x.slice(4, -1); });
    var defs = Object.keys(PARTS).map(function (k) { var p = PARTS[k]; return '<g id="al-' + k + '" transform="translate(' + -p[1] + ' ' + -p[2] + ')">' + p[0].map(function (i) { return '<path d="' + d[i] + '"/>'; }).join('') + '</g>'; }).join('');
    /* どの部品も、祭壇ぜんたいで一つのグラデーション（上＝白金、下＝赤）になるように色を合わせる */
    var grads = '', gn = 0;
    function use(k, x, y, s, r) {
      var id = 'al-u' + (++gn), p = PARTS[k];
      grads += '<linearGradient id="' + id + '" href="#al-g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-480" y2="480" gradientTransform="translate(' + p[1] + ' ' + p[2] + ') scale(' + (1 / s).toFixed(4) + ')' + (r ? ' rotate(' + -r + ')' : '') + ' translate(' + -x + ' ' + -y + ')"/>';
      return '<use fill="url(#' + id + ')" href="#al-' + k + '" transform="translate(' + x + ' ' + y + ')' + (r ? ' rotate(' + r + ')' : '') + ' scale(' + s + ')"/>'; }
    function tone(y) {
      var t = Math.max(0, Math.min(1, (y + 480) / 960)), S = [[0, 0], [.42, 1], [.56, 2], [1, 3]], i = t < .42 ? 0 : t < .56 ? 1 : 2, q = (t - S[i][0]) / (S[i + 1][0] - S[i][0]);
      return 'color-mix(in srgb, var(--al-g' + (i + 1) + ') ' + Math.round(q * 100) + '%, var(--al-g' + i + '))';
    }
    function emb(k, x, y, h) { var e = EMBLEMS[k], v = e.vb.split(/[ ,]+/).map(Number), w = h * v[2] / v[3]; if (w > h * 1.5) { w = h * 1.5; h = w * v[3] / v[2]; } return '<svg style="color:' + tone(y) + ';fill:' + tone(y) + '" x="' + (x - w / 2).toFixed(1) + '" y="' + (y - h / 2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" viewBox="' + e.vb + '">' + e.g + '</svg>'; }
    function both(f) { return f(-1) + f(1); }
    var i, k;

    /* 街：いまの街の影と、地の下に映る影 */
    var town = '', lit = '', x;
    both(function (s) {
      x = 236; k = s > 0 ? 40 : 0;
      while (x < W / 2) {
        var w = 16 + rnd(k + 5) * 30, h = 16 + rnd(k + 70) * 44 + (rnd(k + 33) > .82 ? 34 : 0), a = s > 0 ? x : -x - w, t = -h;
        town += 'M' + a.toFixed(1) + ' 0V' + t.toFixed(1) + (rnd(k + 9) > .6 ? 'h' + (w * .3).toFixed(1) + 'v-6h' + (w * .4).toFixed(1) + 'v6h' + (w * .3).toFixed(1) : 'h' + w.toFixed(1)) + 'V0Z';
        if (rnd(k + 14) > .72) town += 'M' + (a + w * .5).toFixed(1) + ' ' + t.toFixed(1) + 'v-20h1.4v20Z';
        for (var wy = t + 5; wy < -5; wy += 6) for (var wx = a + 4; wx < a + w - 4; wx += 5) if (rnd(wx * 1.7 + wy * 3.1) > .8) lit += 'M' + wx.toFixed(1) + ' ' + wy.toFixed(1) + 'h2v2.6h-2Z';
        x += w + (rnd(k + 21) > .7 ? 5 : 0); k++;
      } return '';
    });
    /* 街に立つ、ひとり。映った影にだけ翼がある */
    var man = 'M-2.4 0L-3 -9Q0 -13 3 -9L2.4 0Z M-1.9 -14.4a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z';
    var folk = '<g class="al-man" transform="translate(-522 0)"><path d="' + man + '"/></g><g class="al-man sh" transform="translate(-522 0) scale(1 -1)"><path d="' + man + '"/>' + use('wingR', 2, -5, .42) + use('wingL', -2, -5, .42) + '</g>';

    /* 光条：文字の通る真上・真下は空ける */
    var rays = '', rad = Math.PI / 180;
    for (i = 0; i < 96; i++) {
      var a = i / 96 * 360, up = Math.min(a, 360 - a), dn = Math.abs(180 - a), hz = Math.min(Math.abs(a - 90), Math.abs(a - 270));
      if (up < 42 || dn < 42 || hz < 7) continue;
      var L = i % 4 === 0 ? 96 : i % 2 ? 34 : 60, b = i % 4 === 0 ? 3.2 : 1.8;
      var c = Math.cos(a * rad), n = Math.sin(a * rad), q = function (px, py) { return (px * c - py * n).toFixed(1) + ' ' + (px * n + py * c).toFixed(1); };
      rays += 'M' + q(-b, -257) + 'L' + q(0, -257 - L) + 'L' + q(b, -257) + 'Z';
    }
    /* 打ち出しの点（祭壇画の金箔に打つ模様） */
    var dots = '<circle class="al-dots" r="238"/>';

    /* 塔の柱と、段の境の翼 */
    var col = both(function (s) {
      return [-337, 0, 337].map(function (y) { return use('chain', s * 192, y, 1.7); }).join('') +
        [-444, -222, 0, 222, 444].map(function (y) { return Math.abs(y) < 1 ? '' : use('thin', s * 217, y, 1.42); }).join('');
    });
    col += use('wingR', 226, -318, 2.7) + use('wingL', -226, -318, 2.7) + use('dwingR', 226, 318, 2.7) + use('dwingL', -226, 318, 2.7);
    col += use('orb', 0, -398, 2.6) + use('flower', 0, -452, 3) + '<g class="al-foot">' + use('orbD', 0, 398, 2.6) + use('flowerD', 0, 452, 3) + '</g>';
    /* 十字架の腕：人の世 */
    var arm = both(function (s) {
      return use('thin', s * 312, 0, .82, 90) + '<circle class="al-seal" cx="' + s * 420 + '" r="46"/><circle class="al-l2" cx="' + s * 420 + '" r="46"/><circle class="al-l" cx="' + s * 420 + '" r="39"/>' + emb('human', s * 420, 0, 58) +
        use('flower', s * 482, 0, 1.15, s * 90) + use('flower', s * 420, -62, .72) + use('flowerD', s * 420, 62, .72);
    });
    /* 祭壇画の扉 */
    var RA = ['a-ou', 'a-mei', 'a-rei'], RD = ['d-tsukasa', 'd-ou', 'd-mei'];
    var doors = !wide ? '' : both(function (s) {
      return [[598, 58, 246], [722, 50, 196], [830, 42, 150]].map(function (q, n) {
        var c = s * q[0], w = q[1], h = q[2], sp = h - w * 1.25;
        function arch(w, h, sp, m) { return 'M' + (c - w) + ' 0V' + m * sp + 'C' + (c - w) + ' ' + m * (sp + w * .72) + ' ' + (c - w * .36) + ' ' + m * (h - w * .2) + ' ' + c + ' ' + m * h + 'C' + (c + w * .36) + ' ' + m * (h - w * .2) + ' ' + (c + w) + ' ' + m * (sp + w * .72) + ' ' + (c + w) + ' ' + m * sp + 'V0'; }
        var o = '';
        [-1, 1].forEach(function (m) { o += '<path class="al-pane' + (m > 0 ? ' dn' : '') + '" d="' + arch(w, h, sp, m) + 'Z"/><path class="al-l2" d="' + arch(w, h, sp, m) + '"/><path class="al-l" d="' + arch(w - 7, h - 11, sp, m) + '"/>'; });
        return o + emb(RA[n], c, -h * .56, w * 1.12) + emb(RD[n], c, h * .56, w * .98) + use('flower', c, -h - 11, .62 - n * .06) + use('flowerD', c, h + 11, .62 - n * .06);
      }).join('');
    });
    var g = function (id, stops) { return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-480" y2="480">' + stops.map(function (q) { return '<stop offset="' + q[0] + '" style="stop-color:var(--al-' + q[1] + ')"/>'; }).join('') + '</linearGradient>'; };
    return '<svg class="hero-altar" style="--w:' + (W / 380).toFixed(3) + '" viewBox="' + -W / 2 + ' ' + -H / 2 + ' ' + W + ' ' + H + '" aria-hidden="true"><defs>' + defs + grads +
      g('al-g', [[0, 'g0'], [.42, 'g1'], [.56, 'g2'], [1, 'g3']]) + g('al-b', [[0, 'b0'], [.5, 'b1'], [1, 'b2']]) +
      '<radialGradient id="al-ring"><stop offset=".5" style="stop-color:var(--al-ring)" stop-opacity="0"/><stop offset=".73" style="stop-color:var(--al-ring)" stop-opacity=".16"/><stop offset=".765" style="stop-color:var(--al-ring)" stop-opacity=".42"/><stop offset=".8" style="stop-color:var(--al-ring)" stop-opacity=".17"/><stop offset="1" style="stop-color:var(--al-ring)" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="al-core"><stop offset="0" style="stop-color:var(--al-core)" stop-opacity=".55"/><stop offset=".6" style="stop-color:var(--al-core)" stop-opacity=".16"/><stop offset="1" style="stop-color:var(--al-core)" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="al-med"><stop offset="0" style="stop-color:var(--al-m0)"/><stop offset=".62" style="stop-color:var(--al-m1)"/><stop offset=".93" style="stop-color:var(--al-m1)"/><stop offset="1" style="stop-color:var(--al-m2)"/></radialGradient>' +
      '<pattern id="al-pat" width="44" height="44" patternUnits="userSpaceOnUse"><path class="al-l" d="M22 4a9 9 0 0 1 9 9a9 9 0 0 1 9 9a9 9 0 0 1 -9 9a9 9 0 0 1 -9 9a9 9 0 0 1 -9 -9a9 9 0 0 1 -9 -9a9 9 0 0 1 9 -9a9 9 0 0 1 9 -9ZM22 14l8 8l-8 8l-8 -8ZM0 -5l5 5l-5 5l-5 -5ZM44 -5l5 5l-5 5l-5 -5ZM0 39l5 5l-5 5l-5 -5ZM44 39l5 5l-5 5l-5 -5Z"/></pattern></defs>' +
      '<circle class="al-ring" r="520" fill="url(#al-ring)"/>' +
      '<rect class="al-band" x="-180" y="' + -H / 2 + '" width="360" height="' + H + '" fill="url(#al-b)"/><rect class="al-pat" x="-180" y="' + -H / 2 + '" width="360" height="' + H + '" fill="url(#al-pat)"/>' +
      '<circle r="330" fill="url(#al-core)"/><circle r="246" fill="url(#al-med)"/>' +
      '<g class="al-orn far">' + doors + '</g>' +
      '<path class="al-town" d="' + town + '"/><path class="al-town ref" d="' + town + '" transform="scale(1 -1)"/><path class="al-lit" d="' + lit + '"/>' + folk +
      '<path class="al-hz" d="M' + -W / 2 + ' 0H-232M232 0H' + W / 2 + '"/>' +
      '<g class="al-orn"><path class="al-rays" d="' + rays + '"/>' + dots + '<circle class="al-l2" r="250"/><circle class="al-l" r="226"/>' + arm + col + '</g></svg>';
  }
  /* 画面の幅が大きく変わったときだけ描き直す */
  if (wideMQ.addEventListener) wideMQ.addEventListener('change', function () { var el = document.querySelector('.hero-altar'); if (el) el.outerHTML = hero(); });
  window.ALTAR = { hero: hero };
})();
