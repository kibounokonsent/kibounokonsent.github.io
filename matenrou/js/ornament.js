/* =========================================================
   どのページでも使う飾り（ロゴの部品）
   ORN.use(名前)   … 花 flower／花・下向き flowerD／天使の小翼 orb／悪魔の小翼 orbD／鎖（横向き）chain
   ORN.rule(領域)  … 鎖と小翼の区切り線。heaven／ground／abyss
   ORN.halo()      … 見出しの紋章のうしろの光の輪
   形はロゴ（icons.js の LOGO）からそのまま取り出している。色は領域の色（style.css の --orn）
   ========================================================= */
(function () {
  'use strict';
  var S = { flower: [[6, 7, 8], '218 46 44 31'], flowerD: [[9, 10, 11], '218 283 44 31'], orb: [[0, 1, 2], '211 74.5 57 21'], orbD: [[3, 4, 5], '208.5 266 63 18.5'] };
  var d = LOGO.g.match(/ d="[^"]*"/g) || [];
  var box = document.createElement('div'); box.hidden = true;
  box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg">' + Object.keys(S).map(function (k) {
    return '<symbol id="o-' + k + '" viewBox="' + S[k][1] + '">' + S[k][0].map(function (i) { return '<path' + d[i] + '/>'; }).join('') + '</symbol>';
  }).join('') + '<symbol id="o-chain" viewBox="0 0 149 10"><g transform="rotate(-90) translate(-310.6 -105.6)">' + [18, 19].map(function (i) { return '<path' + d[i] + '/>'; }).join('') + '</g></symbol></svg>';
  document.body.insertBefore(box, document.body.firstChild);
  function use(k, cls) { return '<svg class="orn o-' + k + (cls ? ' ' + cls : '') + '" viewBox="' + (k === 'chain' ? '0 0 149 10' : '0 0 ' + S[k][1].split(' ').slice(2).join(' ')) + '" aria-hidden="true"><use href="#o-' + k + '"/></svg>'; }
  function rule(kind, cls) { return '<div class="rule ' + (cls || '') + '" aria-hidden="true">' + use('chain') + use(kind === 'abyss' ? 'orbD' : kind === 'heaven' ? 'orb' : 'flower') + use('chain') + '</div>'; }
  function halo() {
    var r = '', i, a, c, s, q = function (x, y) { return (x * c - y * s).toFixed(1) + ' ' + (x * s + y * c).toFixed(1); };
    for (i = 0; i < 48; i++) { a = i * 7.5 * Math.PI / 180; c = Math.cos(a); s = Math.sin(a); r += 'M' + q(-1, -86) + 'L' + q(0, i % 4 ? i % 2 ? -94 : -102 : -116) + 'L' + q(1, -86) + 'Z'; }
    return '<svg class="halo" viewBox="-120 -120 240 240" aria-hidden="true"><path d="' + r + '"/><circle r="82"/><circle r="70"/><circle class="dt" r="76"/></svg>';
  }
  window.ORN = { use: use, rule: rule, halo: halo };
})();
