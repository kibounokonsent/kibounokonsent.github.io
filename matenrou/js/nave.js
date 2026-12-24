/* =========================================================
   塔の内側の絵（「塔を昇る」「塔を潜る」の頁）
   ゴシックの聖堂の身廊のつくりに沿う：束ねた柱（ピア）／階のあいだの四つ葉の帯／葉飾りのついた尖頭アーチ／内側のレース状の縁
   降塔は同じものを逆さにし、葉が棘に変わる。
   NAVE.arch(種類)     … 階のアーチ（天使＝上に、悪魔＝逆さに下へ）
   NAVE.vars(種類)     … 柱と帯の模様（くり返しの背景）を CSS の変数として返す
   NAVE.clouds(名前,n) … 雲の層。並びは CLOUDS で変えられる
   ========================================================= */
(function () {
  'use strict';
  var C = {
    heaven: { line: '#c9a45c', hi: '#f0d79a', s0: '#120d0d', s1: '#2c211d', s2: '#4b3a2e' },
    abyss: { line: '#a8362a', hi: '#e2694a', s0: '#080202', s1: '#1c0808', s2: '#3a1210' }
  };
  function n(v) { return v.toFixed(1); }
  function uri(w, h, body) { return "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + body + '</svg>').replace(/'/g, '%27') + "\")"; }
  /* アーチの曲線（左半分）。t=0 が柱の上、t=1 が頂 */
  var P = [[40, 300], [40, 165], [205, 104], [380, 46]];
  function at(t, k) {
    var u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t], x = 0, y = 0; k = k || 1;
    P.forEach(function (q, i) { x += b[i] * q[0]; y += b[i] * q[1]; });
    return [380 + (x - 380) * k, 300 + (y - 300) * k];
  }
  function half(k, m) { var q = P.map(function (p) { return n(380 + (p[0] - 380) * k * (m || 1)) + ' ' + n(300 + (p[1] - 300) * k); }); return q; }
  function curve(k) { var a = half(k), b = half(k, -1); return 'M' + a[0] + 'C' + a[1] + ' ' + a[2] + ' ' + a[3] + 'C' + b[2] + ' ' + b[1] + ' ' + b[0]; }
  function foil(x, y, r) {   // 円の中の四つ葉
    var q = r * .46, d = '';
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (v) { d += '<circle cx="' + n(x + v[0] * q * .86) + '" cy="' + n(y + v[1] * q * .86) + '" r="' + n(q * .8) + '"/>'; });
    return '<circle class="nv-l" cx="' + x + '" cy="' + y + '" r="' + r + '"/><circle class="nv-l thin" cx="' + x + '" cy="' + y + '" r="' + n(r * .88) + '"/><g class="nv-foil">' + d + '</g>';
  }
  function arch(kind) {
    var thorn = kind === 'abyss', a = curve(1), leaf = '', cusp = '', i, m, t, p, q, dx, dy, L, N = 9;
    [1, -1].forEach(function (m) {
      for (i = 1; i <= N; i++) {
        t = i / (N + 1); p = at(t, 1.012); q = at(t + .01, 1.012); dx = q[0] - p[0]; dy = q[1] - p[1]; L = Math.hypot(dx, dy); dx /= L; dy /= L;
        var X = function (u, v) { return n(m < 0 ? 760 - (p[0] + dx * u + dy * v) : p[0] + dx * u + dy * v) + ' ' + n(p[1] + dy * u - dx * v); };
        leaf += thorn ? 'M' + X(-4, 0) + 'L' + X(9, 19) + 'L' + X(5, 0) + 'Z' : 'M' + X(-4, 0) + 'C' + X(-5, 10) + ' ' + X(2, 17) + ' ' + X(10, 13) + 'C' + X(15, 9) + ' ' + X(10, 3) + ' ' + X(6, 7) + 'C' + X(5, 5) + ' ' + X(5, 2) + ' ' + X(5, 0) + 'Z';
      }
      /* 内側の縁：小さな弧をつないだレース */
      for (i = 0; i <= 10; i++) { p = at(i / 10, .9); if (m < 0) p[0] = 760 - p[0]; cusp += (i ? 'A24 24 0 0 ' + (m > 0 ? 1 : 0) + ' ' : 'M') + n(p[0]) + ' ' + n(p[1]); }
    });
    return '<svg class="nv-arch" viewBox="0 0 760 300" aria-hidden="true"><path class="nv-st" d="M0 0H760V300H720' + 'C' + half(1, -1)[1] + ' ' + half(1, -1)[2] + ' ' + half(1)[3] + 'C' + half(1)[2] + ' ' + half(1)[1] + ' ' + half(1)[0] + 'H0Z"/>' +
      foil(92, 74, 50) + foil(668, 74, 50) + foil(196, 42, 22) + foil(564, 42, 22) + foil(262, 26, 11) + foil(498, 26, 11) +
      '<path class="nv-l wide" d="' + a + '"/><path class="nv-l thin" d="' + curve(.975) + '"/><path class="nv-l" d="' + curve(.93) + '"/><path class="nv-l thin" d="' + cusp + '"/><path class="nv-f" d="' + leaf + '"/>' +
      '<use class="nv-f" href="#o-flower" x="350" y="2" width="60" height="42"/></svg>';
  }
  function vars(kind) {
    var c = C[kind], g = '<defs><linearGradient id="g"><stop offset="0" stop-color="' + c.s0 + '"/><stop offset=".38" stop-color="' + c.s2 + '"/><stop offset="1" stop-color="' + c.s0 + '"/></linearGradient></defs>', b = '', i;
    /* 束ねた柱：太い柱の両脇に細い柱。一定の高さごとに輪がはまる */
    [[0, 14], [14, 9], [23, 26], [49, 9], [58, 14]].forEach(function (q) { b += '<rect x="' + q[0] + '" width="' + q[1] + '" height="260" fill="url(#g)"/><path d="M' + (q[0] + q[1] * .36) + ' 0V260" stroke="' + c.line + '" stroke-opacity=".34" stroke-width=".8"/>'; });
    b += '<g stroke="' + c.line + '" stroke-width="1" fill="' + c.s1 + '"><rect x=".5" y="112" width="71" height="5"/><rect x=".5" y="119" width="71" height="10"/><rect x=".5" y="131" width="71" height="5"/></g><g fill="' + c.line + '">';
    for (i = 0; i < 6; i++) b += '<path d="M' + (6 + i * 12) + ' 120.5l3.5 3.5l-3.5 3.5l-3.5-3.5z"/>';
    b += '</g><path d="M.5 0V260M71.5 0V260" stroke="' + c.line + '" stroke-opacity=".8"/>';
    var f = '<rect width="38" height="40" fill="' + c.s1 + '"/><g fill="none" stroke="' + c.line + '" stroke-width="1"><path d="M0 1.5H38M0 5.5H38M0 34.5H38M0 38.5H38" stroke-opacity=".8"/><path d="M19 9a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1 0 11a5.5 5.5 0 0 1-11 0a5.5 5.5 0 0 1 0-11a5.5 5.5 0 0 1 5.5-5.5z"/></g><path d="M19 17l3 3l-3 3l-3-3zM0 17l3 3l-3 3zM38 17l-3 3l3 3z" fill="' + c.hi + '"/>';
    /* 鎖はロゴのものを縦に使う */
    var d = (LOGO.g.match(/ d="[^"]*"/g) || []);
    return '--pier:' + uri(72, 260, g + b) + ';--frieze:' + uri(38, 40, f) + ';--chain:' + uri(20, 150, '<g fill="' + c.line + '" transform="translate(-300.6 -105)"><path' + d[18] + '/><path' + d[19] + '/></g>');
  }
  /* 雲：[左からの位置%, 上からの位置%, 幅px, 反転, 濃さ] */
  var CLOUDS = {
    low: [[4, 58, 560, 0, .34], [97, 24, 620, 1, .42]],
    high: [[2, 22, 700, 1, .72], [99, 62, 760, 0, .8], [6, 86, 620, 0, .7]],
    into: [[8, 34, 980, 0, 1], [92, 30, 1040, 1, 1], [36, 44, 920, 1, 1], [68, 48, 960, 0, 1], [50, 26, 1100, 0, 1], [18, 68, 760, 1, .95], [84, 70, 780, 0, .95]],
    sea: [[4, 52, 940, 1, 1], [28, 60, 860, 0, 1], [52, 50, 980, 1, 1], [76, 60, 880, 0, 1], [98, 50, 960, 1, 1]]
  };
  function clouds(name) {
    return '<div class="nv-cl ' + name + '" aria-hidden="true">' + CLOUDS[name].map(function (q, i) { return '<img class="' + (q[3] ? 'fl' : '') + (i > 3 ? ' x' : '') + '" src="assets/img/cloud.webp" alt="" loading="lazy" decoding="async" style="left:' + q[0] + '%;top:' + q[1] + '%;--w:' + q[2] + 'px;opacity:' + q[4] + '">'; }).join('') + '</div>';
  }
  window.NAVE = { arch: arch, vars: vars, clouds: clouds };
})();
