/* =========================================================
   二つの異変の絵（canvas）
   ラグナロク  … 幾重もの翼に包まれて降りる神と、それを囲む天使の輪
   アポカリプス … 裂けた空からなだれ込む天使の軍勢と、街から迎え撃つ悪魔
   天使・悪魔の姿は自作の紋章（EMBLEMS）、翼は wing-angel.svg、雲は cloud.webp を使う。
   EVENT_ART.play(canvas, 種類, 長さ秒) … 動かす。返り値を呼ぶと止まる
   EVENT_ART.still(canvas, 種類)        … 異変のあと、頁の奥に残す静かな一枚
   ========================================================= */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  function rnd(s) { var x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function out(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  /* --- 部品（一度だけ作って使い回す） --- */
  var S = null, waiting = null;
  function img(src, done) { var i = new Image(); i.onload = function () { done(i); }; i.onerror = function () { done(null); }; i.src = src; }
  function emblemSprite(key, size, c0, c1, done) {
    var e = EMBLEMS[key], v = e.vb.split(/[ ,]+/).map(Number), k = size / Math.max(v[2], v[3]), w = Math.ceil(v[2] * k), h = Math.ceil(v[3] * k);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + e.vb + '"><g fill="#fff" color="#fff">' + e.g + '</g></svg>';
    img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), function (i) {
      var c = cv(w, h), x = c.getContext('2d'); if (i) x.drawImage(i, 0, 0, w, h);
      var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c0); g.addColorStop(1, c1);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = g; x.fillRect(0, 0, w, h); done(c);
    });
  }
  function tint(i, w, h, stops, a) {
    var c = cv(w, h), x = c.getContext('2d'); if (!i) return c; x.drawImage(i, 0, 0, w, h);
    var g = x.createLinearGradient(0, 0, 0, h); stops.forEach(function (s, n) { g.addColorStop(n / (stops.length - 1), s); });
    x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, w, h); return c;
  }
  function glow(r, stops) { var c = cv(r * 2, r * 2), x = c.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c; }
  function rays(r, n, seed) {
    var c = cv(r * 2, r * 2), x = c.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255,248,220,.9)'); g.addColorStop(.35, 'rgba(255,214,130,.35)'); g.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = g; x.translate(r, r);
    for (var i = 0; i < n; i++) { var a = (i + rnd(seed + i)) / n * TAU, w = .008 + rnd(seed + i + 50) * .03, L = r * (.55 + rnd(seed + i + 90) * .45); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); x.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); x.fill(); }
    return c;
  }
  function load(done) {
    if (S) return done(S); if (waiting) return waiting.push(done); waiting = [done];
    var T = {}, left = 0;
    function want(k, fn) { left++; fn(function (v) { T[k] = v; if (!--left) { S = T; waiting.forEach(function (f) { f(S); }); } }); }
    left++;
    want('ang', function (d) { emblemSprite('angel', 150, '#ffffff', '#ffe2a0', d); });
    want('ang2', function (d) { emblemSprite('angel', 110, '#ffe9b8', '#d99a45', d); });
    want('ang3', function (d) { emblemSprite('angel', 90, '#c98a48', '#6d2a20', d); });
    want('lead', function (d) { emblemSprite('a-tsukasa', 520, '#ffffff', '#ffdf9a', d); });
    want('dem', function (d) { emblemSprite('demon', 140, '#ffb27a', '#e2321f', d); });
    want('dem2', function (d) { emblemSprite('demon', 100, '#ff6a3c', '#a3141a', d); });
    want('dlead', function (d) { emblemSprite('d-tsukasa', 520, '#ff7a48', '#8a0f18', d); });
    want('god', function (d) { img('assets/img/wing-god.webp', d); });
    want('cloud', function (d) { img('assets/img/cloud.webp', d); });
    want('fea', function (d) { img('assets/img/feather-white.svg', d); });
    T.rays = rays(420, 90, 3); T.rays2 = rays(420, 54, 77);
    T.core = glow(400, [[0, 'rgba(255,255,255,1)'], [.12, 'rgba(255,252,236,.95)'], [.3, 'rgba(255,226,150,.5)'], [.62, 'rgba(230,130,50,.16)'], [1, 'rgba(160,30,20,0)']]);
    T.white = glow(400, [[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,255,255,1)'], [.34, 'rgba(255,253,240,.82)'], [.55, 'rgba(255,244,196,.42)'], [.78, 'rgba(255,232,150,.14)'], [1, 'rgba(255,226,130,0)']]);
    T.sky = glow(300, [[0, 'rgba(255,255,255,.8)'], [.16, 'rgba(255,250,232,.5)'], [.34, 'rgba(206,220,250,.26)'], [.6, 'rgba(140,170,232,.14)'], [1, 'rgba(90,126,200,0)']]);
    T.fire = glow(200, [[0, 'rgba(255,236,190,.95)'], [.2, 'rgba(255,150,60,.7)'], [.55, 'rgba(210,40,20,.28)'], [1, 'rgba(120,10,10,0)']]);
    T.spark = glow(80, [[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,226,170,.7)'], [1, 'rgba(255,120,50,0)']]);
    var t0 = left--; if (!left && t0) { S = T; waiting.forEach(function (f) { f(S); }); }
  }
  var DPR = 1, VW = 0, VH = 0, SHK = 0;
  function mip(s) { var m = [s], c = s; while (c.height > 28) { var n = cv(c.width / 2, c.height / 2); n.getContext('2d').drawImage(c, 0, 0, n.width, n.height); m.push(n); c = n; } s.mips = m; }
  function put(x, s, px, py, h, rot, a, flip) {
    if (!s || a <= 0) return; if (VW && !SHK) { var rr = h * Math.max(1, s.width / s.height) * .75; if (px < -rr || px > VW + rr || py < -rr || py > VH + rr) return; } if (s.getContext && s.height < 160) { if (!s.mips) mip(s); var q = 0; while (q + 1 < s.mips.length && s.mips[q + 1].height >= h * DPR) q++; s = s.mips[q]; } var w = h * s.width / s.height; x.save(); x.globalAlpha = Math.min(1, a); x.translate(px, py); if (rot) x.rotate(rot); if (flip) x.scale(-1, 1); x.drawImage(s, -w / 2, -h / 2, w, h); x.restore();
  }
  function disc(x, s, px, py, r, a, sy) { if (a <= 0) return; x.save(); x.globalAlpha = Math.min(1, a); x.drawImage(s, px - r, py - r * (sy || 1), r * 2, r * 2 * (sy || 1)); x.restore(); }

  /* 街の影 */
  function town(w, h, seed, fill, lit) {
    var c = cv(w, h), x = c.getContext('2d'), px = 0, k = seed; x.fillStyle = fill;
    var win = [];
    while (px < w) {
      var bw = h * (.12 + rnd(k) * .22), bh = h * (.22 + rnd(k + 40) * .42 + (rnd(k + 80) > .86 ? .26 : 0)); x.fillRect(px, h - bh, bw + 1, bh);
      if (rnd(k + 11) > .7) x.fillRect(px + bw * .5, h - bh - h * .12, 2, h * .12);
      for (var wy = h - bh + 6; wy < h - 8; wy += 9) for (var wx = px + 4; wx < px + bw - 5; wx += 8) if (rnd(wx * 1.3 + wy * 2.1) > .8) win.push([wx, wy]);
      px += bw; k++;
    }
    x.fillStyle = lit; win.forEach(function (q) { x.fillRect(q[0], q[1], 3, 4); }); return c;
  }

  /* 神の翼。奥から手前へ [枚数, 翼の先が届く半径, 長さ]。半径と長さは画面に合わせた大きさ R に対する割合。
     付け根は手前の段に隠れ、羽の先だけが何段も重なって見える。外へいくほど空に溶ける（FADE の半径のあいだで） */
  var WINGS = [[60, .78, .46], [54, .66, .44], [46, .54, .41], [38, .43, .37], [30, .33, .32], [22, .23, .24]], FADE = [.36, .80];
  /* 九重の天使の輪（九つの階位）。[半径, 人数]。中心から順に広がっていく */
  var CHOIRS = [[.52, 44], [.61, 52], [.71, 60], [.82, 68], [.94, 78], [1.07, 88], [1.21, 98], [1.36, 108], [1.52, 118]];

  /* ラグナロク。
     光・輪・雲・街は最初に一度だけ描いた層を動かすだけ。毎コマ描き直すのは、一枚ずつ羽ばたく翼と、一人ずつ飛ぶ天使だけ（flock） */
  function ragnarok(c, T, calm) {
    var w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, box = document.createElement('div'), anims = [], extra = [], M = Math.max(w, h * 1.15), R = Math.min(M * .62, h * .86), cx = w / 2, cy = h * .35, on = true;
    box.className = 'rg'; box.setAttribute('aria-hidden', 'true'); c.parentNode.insertBefore(box, c); c.style.display = 'none';
    var god = document.createElement('div'); god.className = 'rg-god'; box.appendChild(god);
    /* 層を一枚足す。x,y は中心、W,H は画面での大きさ、px は絵の細かさの上限 */
    function layer(to, X, Y, W, H, px, draw) {
      var k = Math.min(1, px / Math.max(W, H)), l = cv(W * k, H * k), g = l.getContext('2d'); g.setTransform(l.width / W, 0, 0, l.height / H, 0, 0);
      VW = 0; DPR = k; draw(g, W, H); l.style.cssText = 'left:' + (X - W / 2) + 'px;top:' + (Y - H / 2) + 'px;width:' + W + 'px;height:' + H + 'px'; to.appendChild(l); return l;
    }
    function move(el, frames, start, len, ease) { var a = el.animate(frames, { delay: start * 1000, duration: len * 1000, easing: ease || 'cubic-bezier(.16,.8,.3,1)', fill: 'both' }); if (calm) { a.pause(); a.currentTime = 7000; } anims.push(a); return a; }
    function fade(el, to, start, len) { return move(el, [{ opacity: 0 }, { opacity: to }], start, len, 'ease'); }
    load(function () {
      if (!on) return;
      var fall = move(god, [{ transform: 'translateY(' + -h * .47 + 'px)' }, { transform: 'none' }], 0, 3.4);
      /* 光 */
      var li = layer(god, cx, cy, R * 3, R * 3, 420, function (g, W) { disc(g, S.sky, W / 2, W / 2, W / 2, 1); });
      fade(li, 1, 0, 3);
      /* 目盛りのある大きな輪。時計が零時を指した、そのままの輪 */
      var rr = Math.max(R * .98, Math.min(w * .47, R * 1.25)), ring = layer(god, cx, cy, rr * 2.2, rr * 2.2, 1300, function (g, W) {
        var m = W / 2, i, a; g.strokeStyle = '#fff6d8'; g.translate(m, m);
        [[1, 4, .85], [.955, 1.2, .6], [1.07, .8, .4]].forEach(function (q) { g.globalAlpha = q[2]; g.lineWidth = q[1]; g.beginPath(); g.arc(0, 0, rr * q[0], 0, TAU); g.stroke(); });
        for (i = 0; i < 60; i++) { a = i / 60 * TAU; var L = i % 5 ? .022 : .05; g.globalAlpha = i % 5 ? .5 : .85; g.lineWidth = i % 5 ? 1.2 : 3; g.beginPath(); g.moveTo(Math.cos(a) * rr * (1 - L), Math.sin(a) * rr * (1 - L)); g.lineTo(Math.cos(a) * rr * (1 + L * .3), Math.sin(a) * rr * (1 + L * .3)); g.stroke(); }
      });
      fade(ring, .8, .4, 1.8); extra.push(move(ring, [{ transform: 'scale(.86) rotate(-10deg)' }, { transform: 'scale(1) rotate(0deg)', offset: .35, easing: 'linear' }, { transform: 'scale(1) rotate(8deg)' }], 0, T, 'ease-out'));
      /* 幾重もの翼と、九重の天使 */
      var fl = document.createElement('canvas'), Q = 1; fl.style.cssText = 'left:0;top:0;width:100%;height:100%'; box.appendChild(fl);
      var draw = flock(fl, w, h, cx, cy, R);
      /* 胸の光。まぶしくて、姿は見えない */
      var god2 = document.createElement('div'); god2.className = 'rg-god'; box.appendChild(god2); move(god2, [{ transform: 'translateY(' + -h * .47 + 'px)' }, { transform: 'none' }], 0, 3.4);
      var cr = Math.min(R * 1.3, w * 1.7); fade(layer(god2, cx, cy, cr, cr, 420, function (g, W) { disc(g, S.white, W / 2, W / 2, W / 2, 1); }), 1, .2, 2.6);
      /* 雲の額縁と街 */
      var cl = tint(S.cloud, 900, 516, ['#fffaf0', '#f6e6c4', '#7f8fb8'], .86);
      function clouds(list) { return function (g, W, H) { list.forEach(function (q, n) { put(g, cl, W * q[0], q[1] * h, M * q[2] * .52, q[3], .9, n % 2); }); }; }
      var up = layer(box, cx, h * .2, w, h * .4, 900, clouds([[-.05, .12, .46, .06], [1.05, .1, .48, -.06]])); move(up, [{ transform: 'translateY(-30%)' }, { transform: 'none' }], 0, 3.6);
      var lo = layer(box, cx, h * .75, w, h * .5, 1000, function (g, W, H) { g.translate(0, -h * .5); clouds([[-.02, .84, .62, .12], [1.02, .80, .66, -.12], [.2, 1, .6, .1], [.82, 1.02, .62, -.1]])(g, W, h); }); move(lo, [{ transform: 'translateY(36%)' }, { transform: 'none' }], 0, 3.6);
      layer(box, cx, h * .925, w, h * .15, 1600, function (g, W, H) { g.drawImage(town(W, H, 7, '#0c1326', 'rgba(255,220,130,.9)'), 0, 0, W, H); });
      /* 舞い降りる羽根 */
      if (S.fea) for (var i = 0; i < (w < 700 ? 16 : 28); i++) {
        var z = .5 + rnd(i + 5) * 1.1, H2 = 28 * z * (h / 800), f2 = new Image(), x0 = rnd(i + 2) * w, y0 = -h * .1 - rnd(i + 9) * h * .5; f2.src = S.fea.src; f2.style.cssText = 'left:' + x0 + 'px;top:0;height:' + H2 + 'px;opacity:' + (.4 + z * .35); box.appendChild(f2);
        var r0 = rnd(i) * 360, y1 = h * 1.1; f2.an = move(f2, [0, .25, .5, .75, 1].map(function (p) { return { transform: 'translate(' + (Math.sin(p * 9 + i) * 40 * z).toFixed(0) + 'px,' + (y0 + (y1 - y0) * p).toFixed(0) + 'px) rotate(' + (r0 + Math.sin(p * 7 + i) * 60).toFixed(0) + 'deg)' }; }), rnd(i + 30) * 3, 6 + (1.6 - z) * 3, 'linear'); extra.push(f2.an); f2.an.el = f2;
      }
      var sh = document.createElement('div'); sh.className = 'rg-shade'; box.appendChild(sh); fade(sh, 1, 2.4, 1.4);
      if (!calm) { var fin = document.createElement('div'); fin.className = 'rg-fin'; box.appendChild(fin); fade(fin, 1, T - 1.3, 1.2); }
      /* 毎秒30コマほどで足りる。追いつかない端末では、絵の細かさ → 羽根の数 → 目盛りの輪の回転 の順に減らす（羽根は KEEP 枚まで残る） */
      var t0 = performance.now(), last = 0, prev = 0, sum = 0, cnt = 0, step = 0, KEEP = 9;
      function off() { return -h * .47 * (1 - (fall.effect.getComputedTiming().progress || 0)); }
      if (calm) draw(7, 0); else requestAnimationFrame(function look(now) {
        if (!on) return; requestAnimationFrame(look);
        if (last && now - last < 26) return;
        if (last) { sum += now - last; if (++cnt === 6) { if (sum / cnt > 42) { if (Q > .5) draw.size(Q *= .78); else if (step === 0) { extra.splice(KEEP + 1).forEach(function (a) { a.cancel(); a.el.remove(); }); step = 1; } else if (step === 1) { extra[0].pause(); step = 2; } } sum = cnt = 0; } }
        last = now; draw((now - t0) / 1000, off());
      });
    });
    return function () { on = false; anims.forEach(function (a) { a.pause(); }); };
  }

  /* 群れ：翼は一枚ずつ、天使は一人ずつ、別々に動かして描く */
  function flock(c, w, h, cx, cy, R) {
    var x = c.getContext('2d'), k = 1, rows, G = S.god, CROP = .78;   // 翼は先のほう CROP だけ使う（付け根は手前の段に隠れるので描かない）
    var pale = tint(S.ang, S.ang.width, S.ang.height, ['#ffffff', '#ffe9ac'], 1); mip(pale);
    function size(q) {
      k = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1.1e6 / (w * h))) * q; c.width = w * k; c.height = h * k;
      rows = WINGS.map(function (r) {
        var ww = R * r[2], hh = ww * G.height / G.width, m = cv(ww * CROP * k * 1.1, hh * k * 1.1), y = m.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(G, 0, 0, G.width * CROP, G.height, 0, 0, m.width, m.height);
        var f = y.createLinearGradient(0, 0, m.width, 0), s, u; for (s = 0; s <= 6; s++) { u = Math.min(1, Math.max(0, (FADE[1] - (r[1] - s / 6 * CROP * r[2])) / (FADE[1] - FADE[0]))); f.addColorStop(s / 6, 'rgba(0,0,0,' + (Math.pow(u, 1.5) * (s === 6 ? 0 : s === 5 ? .6 : 1)).toFixed(3) + ')'); }
        y.globalCompositeOperation = 'destination-in'; y.fillStyle = f; y.fillRect(0, 0, m.width, m.height);
        return { n: r[0], r0: R * (r[1] - r[2]), tip: R * r[1], ww: ww, hh: hh, m: m };
      });
    }
    function draw(t, dy) {
      var y0 = cy + dy, i, a, e, P; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height);
      /* 天使：光のうしろ、中心から輪ごとに飛び出し、広がりきったあとも、ゆっくり外へ流れながら巡る */
      CHOIRS.forEach(function (q, j) {
        var sp = pale, dir = j % 2 ? 1 : -1;
        for (i = 0; i < q[1]; i++) {
          var z = rnd(i * 11 + j * 71), d = (t - 1.5 - (8 - j) * .2 - z * .12) / 2.4; if (d <= 0) continue; e = d < 1 ? out(d) : 1;
          var r = R * (.12 + (q[0] - .12) * e + Math.max(0, t - 3) * .012) + Math.sin(t * 1.7 + z * TAU) * R * .006, b = i / q[1] * TAU + j * .37 + dir * (t * .03 + (1 - e) * .8), X = cx + Math.cos(b) * r, Y = y0 + Math.sin(b) * r, H = R * (.046 + j * .0045) * (.35 + .65 * e);
          if (X < -H || X > w + H || Y < -H || Y > h + H) continue;
          var n = 0; while (n + 1 < sp.mips.length && sp.mips[n + 1].height >= H * k) n++; var m = sp.mips[n], W2 = H * sp.width / sp.height * (.78 + .22 * Math.sin(t * 5 + z * 40));   // 幅をわずかに伸び縮みさせて、はばたきに
          x.globalAlpha = Math.min(1, d * 3) * (j > 6 ? .8 : 1); x.setTransform(k, 0, 0, k, X * k, Y * k); x.rotate(b + Math.PI / 2); x.drawImage(m, -W2 / 2, -H / 2, W2, H);
        }
      });
      rows.forEach(function (o, j) {
        for (i = 0; i < o.n; i++) {
          var z1 = rnd(i * 3 + j * 91), z2 = rnd(i * 5 + j * 37), z3 = rnd(i * 7 + j * 53);
          e = (t - 1.1 - (5 - j) * .26 - z1 * .5) / 1.5; if (e <= 0) continue; e = e < 1 ? out(e) : 1;
          a = (i + (z1 - .5) * .6) / o.n * TAU + 1.2;
          /* 画面の外の翼は描かない */
          P = o.tip * .72; var px = cx - Math.cos(a) * P, py = y0 - Math.sin(a) * P, B = o.ww * .5; if (px < -B || px > w + B || py < -B || py > h + B) continue;
          /* 羽ばたき：周りを巡る大きな波と、一枚ごとにばらばらな揺れ */
          var wave = Math.sin(t * 1.9 - a * 3 + j * .9), own = Math.sin(t * (1.3 + z2 * 1.5) + z3 * TAU), amp = .55 + .45 * z2;
          x.globalAlpha = Math.min(1, e * 1.6); x.setTransform(k, 0, 0, k, cx * k, y0 * k); x.rotate(a - (1 - e) * .9); x.translate(-o.r0 * e, 0); x.rotate((wave * .055 + own * .075) * amp);
          var s = (.92 + z2 * .16) * (.25 + .75 * e) * (1 + .035 * own); x.scale(s, s * (1 + .13 * wave * amp)); x.drawImage(o.m, -o.ww * .97, -o.hh * .55, o.ww * CROP, o.hh);
        }
      });
    }
    size(1); draw.size = size; return draw;
  }

  /* 空の裂け目。縁はぎざぎざに、細い亀裂も走る */
  function rift(x, w, h, cx, ry, W, op) {
    var i;
      /* 縁はぎざぎざに、外へいくほど淡く。細い亀裂も走る */
      var N = 64, edge = function (u, k, dn) { var e = Math.pow(Math.sin(u * Math.PI), .7), z = .5 + .5 * rnd(Math.floor(u * 9) + k) + .34 * (rnd(Math.floor(u * 64) + k * 3) - .5) + .3 * (rnd(Math.floor(u * 23) + k * 7) - .5); return e * h * (dn ? .10 : .07) * op * z; };
      [[1.12, .22], [1, .95]].forEach(function (L, li) {
        x.beginPath(); for (i = 0; i <= N; i++) x.lineTo(cx - W * (1 + (L[0] - 1) * .12) + i / N * 2 * W * (1 + (L[0] - 1) * .12), ry - edge(i / N, 3, 0) * L[0]);
        for (i = N; i >= 0; i--) x.lineTo(cx - W * (1 + (L[0] - 1) * .12) + i / N * 2 * W * (1 + (L[0] - 1) * .12), ry + edge(i / N, 33, 1) * L[0]);
        x.closePath(); x.globalAlpha = L[1]; x.shadowColor = '#ffb347'; x.shadowBlur = li ? 46 : 90; if (!li) x.fillStyle = '#ffcf7e'; else { var rg = x.createRadialGradient(cx, ry, 0, cx, ry, W); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.5, '#fff3cf'); rg.addColorStop(.85, '#ffc56e'); rg.addColorStop(1, '#e0702c'); x.fillStyle = rg; } x.fill(); x.shadowBlur = 0;
      });
      x.strokeStyle = '#ffdca0'; x.lineJoin = 'bevel';
      for (i = 0; i < 14; i++) { var u0 = .06 + i / 14 * .9, dn = i % 2, px0 = cx - W + u0 * 2 * W, py0 = ry + (dn ? 1 : -1) * edge(u0, dn ? 33 : 3, dn) * .9, len = h * (.05 + rnd(i + 400) * .12) * op; x.globalAlpha = .75; x.lineWidth = 2.4; x.beginPath(); x.moveTo(px0, py0); for (var m = 1; m < 6; m++) { px0 += (u0 - .5) * len * .5 + (rnd(i * 9 + m) - .5) * len * .34; py0 += (dn ? 1 : -1) * len * .2; x.lineTo(px0, py0); } x.stroke(); }
      x.globalAlpha = 1;
  }
  function apocalypse(x, w, h, t, T, st) {
    var M = Math.max(w, h), cx = w / 2, ry = h * .13, gy = h * .9, q, i;
    var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a0a10'); g.addColorStop(.45, '#1d0408'); g.addColorStop(.8, '#4a0b0a'); g.addColorStop(1, '#150203'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, w, h);
    /* 揺れ：光の槍が落ちた瞬間 */
    var hits = [1.5, 2.3, 3.0, 3.8, 4.5, 5.3, 6.1, 6.9, 7.7, 8.5], shake = 0; hits.forEach(function (s) { if (t > s && t < s + .45) shake = Math.max(shake, 1 - (t - s) / .45); });
    x.save(); x.translate(Math.sin(t * 71) * 7 * shake, Math.cos(t * 63) * 6 * shake);
    st.sm = st.sm || tint(S.cloud, 900, 516, ['#5a1a1c', '#2a090c', '#0b0204'], .93); st.lit = st.lit || tint(S.cloud, 900, 516, ['#6d3a34', '#c98a62', '#fff0cc'], .85);
    /* 黒雲。裂け目のまわりだけ光を受ける */
    [[.08, .1, .8], [.36, .02, .7], [.68, .03, .74], [.95, .12, .8], [.2, .26, .5], [.82, .27, .52]].forEach(function (q, n) { put(x, st.sm, w * q[0] + Math.sin(t * .2 + n) * 18, h * q[1], M * q[2] * .5, 0, .95, n % 2); });
    /* 裂け目 */
    var op = out((t - .5) / 1.6), W = w * .40 * op, pts = [];
    x.globalCompositeOperation = 'lighter'; disc(x, S.core, cx, ry, M * .62 * op, .75, .62);
    for (i = 0; i < 9; i++) { var a = (i / 8 - .5) * 1.25, L = h * (.75 + rnd(i) * .3); x.globalAlpha = .085 * op * (.6 + .4 * Math.sin(t * 1.3 + i * 2)); x.fillStyle = '#ffe9b8'; x.beginPath(); x.moveTo(cx + a * W * .9 - 8, ry); x.lineTo(cx + a * W * .9 + 8, ry); x.lineTo(cx + a * w * .85 + 60, ry + L); x.lineTo(cx + a * w * .85 - 60, ry + L); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    if (op > .985) { if (!st.rift) { st.rift = cv(w, h * .5); rift(st.rift.getContext('2d'), w, h, cx, ry, w * .40, 1); } x.globalAlpha = 1; x.drawImage(st.rift, 0, 0); }
    else if (op > .02) rift(x, w, h, cx, ry, W, op);
    [[.26, .0, .44], [.74, .01, .44], [.12, .2, .34], [.88, .21, .34], [.5, -.05, .4]].forEach(function (q, n) { put(x, st.lit, w * q[0] - (q[0] < .5 ? 1 : q[0] > .5 ? -1 : 0) * op * w * .05 + Math.sin(t * .3 + n) * 8, h * q[1], M * q[2] * .4, 0, .92 * op, n % 2); });
    /* 地の陣：契約の七芒星 */
    var sl = ease((t - 1.4) / 1.6); if (sl > 0) { x.save(); x.translate(cx, gy); x.scale(1, .2); x.rotate(t * .16); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,84,40,' + .8 * sl + ')'; x.lineWidth = 3; var r = w * .36; x.globalAlpha = 1; [1, .93, .5].forEach(function (k) { x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.stroke(); }); x.beginPath(); for (i = 0; i <= 7; i++) { var b = i * 3 / 7 * TAU; x.lineTo(Math.cos(b) * r * .93, Math.sin(b) * r * .93); } x.stroke(); x.restore(); }
    x.globalCompositeOperation = 'lighter'; disc(x, S.fire, cx, gy, w * .62, .55 + .08 * Math.sin(t * 7), .3); x.globalCompositeOperation = 'source-over';
    /* 大いなる二つ：司級の天使と、それを見上げる司級の悪魔 */
    put(x, S.dlead, cx, h * .80 - out((t - 2.2) / 3) * h * .12, h * .46, 0, .5 * ease((t - 2) / 1.2));
    /* 軍勢 */
    function host(n, ang) {
      for (var i = 0; i < n; i++) {
        var sd = i + (ang ? 0 : 500), dl = (ang ? 1.0 : 1.9) + rnd(sd) * 3.2, du = 3.4 + rnd(sd + 1) * 2.4, p = (t - dl) / du; if (p < 0) continue; p = p % 1;
        var side = rnd(sd + 2) * 2 - 1, z = .35 + rnd(sd + 3) * .9, e = Math.pow(p, 1.35), x0, y0, x1, y1;
        if (ang) { x0 = cx + side * W * .8; y0 = ry; x1 = cx + side * w * .72; y1 = h * (.42 + rnd(sd + 4) * .34); } else { x0 = cx + side * w * .52; y0 = gy + 10; x1 = cx + side * w * .30 + (rnd(sd + 5) - .5) * w * .2; y1 = h * (.24 + rnd(sd + 4) * .26); }
        var bend = Math.sin(p * Math.PI) * (rnd(sd + 6) - .5) * w * .12, X = x0 + (x1 - x0) * e + bend, Y = y0 + (y1 - y0) * e, al = Math.min(1, p * 6) * Math.min(1, (1 - p) * 5), sz = h * .068 * z * (ang ? .35 + e * 1.0 : 1.05 - e * .35), dx = x1 - x0, dy = y1 - y0, le = Math.hypot(dx, dy), tl = h * .11 * z * (ang ? e + .2 : 1);
        x.globalAlpha = al * .5; x.strokeStyle = ang ? '#ffe9bd' : '#ff5a2a'; x.lineWidth = Math.max(1, sz * .035); x.beginPath(); x.moveTo(X, Y); x.lineTo(X - dx / le * tl, Y - dy / le * tl); x.stroke();
        put(x, ang ? (z > .7 ? S.ang : S.ang2) : (z > .7 ? S.dem : S.dem2), X, Y, sz, (ang ? -1 : 1) * Math.atan2(dx, Math.abs(dy)) * .55 + Math.sin(t * 5 + i) * .05, al);
      }
    }
    host(70, false); host(130, true);
    put(x, S.lead, cx, ry + out((t - 1.7) / 2.6) * h * .13 + Math.sin(t * 1.4) * 5, h * .40, 0, ease((t - 1.5) / 1));
    /* 光の槍と着弾 */
    x.globalCompositeOperation = 'lighter';
    hits.forEach(function (s, n) {
      var d = t - s; if (d < -.12 || d > 1.1) return; var X = w * (.1 + rnd(n + 60) * .8), sx = cx + (X - cx) * .3, a = d < 0 ? (d + .12) / .12 : clamp(1 - d * 2.4), wd = 5 + 9 * a;
      if (a > 0) { var lg = x.createLinearGradient(sx, ry, X, gy); lg.addColorStop(0, 'rgba(255,250,230,' + a + ')'); lg.addColorStop(1, 'rgba(255,210,130,' + a + ')'); x.globalAlpha = 1; x.fillStyle = lg; x.beginPath(); x.moveTo(sx - 2, ry); x.lineTo(sx + 2, ry); x.lineTo(X + wd, gy); x.lineTo(X - wd, gy); x.fill(); }
      if (d > 0) { disc(x, S.fire, X, gy, h * (.12 + .3 * out(d)), 1 - d / 1.1); x.globalAlpha = (1 - d / 1.1) * .8; x.strokeStyle = '#ffd9a0'; x.lineWidth = 2; x.beginPath(); x.ellipse(X, gy, h * .5 * out(d), h * .1 * out(d), 0, 0, TAU); x.stroke(); }
    });
    /* ぶつかり合う火花 */
    for (i = 0; i < 26; i++) { var c = 2.6 + i * .27, k = (t - c); if (k < 0 || k > .5) continue; var px = w * (.12 + rnd(i + 200) * .76), py = h * (.3 + rnd(i + 230) * .24), s2 = h * .07 * out(k * 3); disc(x, S.spark, px, py, s2, 1 - k * 2); x.globalAlpha = 1 - k * 2; x.drawImage(S.spark, px - s2 * 3, py - 2, s2 * 6, 4); x.drawImage(S.spark, px - 2, py - s2 * 2, 4, s2 * 4); }
    x.globalCompositeOperation = 'source-over';
    st.tw = st.tw || town(w + 40, h * .17, 23, '#0a0203', 'rgba(255,120,50,.9)'); x.globalAlpha = 1; x.drawImage(st.tw, -20, h - st.tw.height + 4);
    [[.1, .97, .4], [.45, 1.03, .42], [.85, .98, .44]].forEach(function (q, n) { put(x, st.sm, w * q[0] + Math.sin(t * .4 + n * 2) * 26, h * q[1], M * q[2] * .4, 0, .75, n % 2); });
    x.globalCompositeOperation = 'lighter';
    for (i = 0; i < 90; i++) { var sp = (rnd(i + 300) + t * (.10 + rnd(i + 310) * .16)) % 1, ex = rnd(i + 320) * w + Math.sin(t * 1.6 + i) * 22; x.globalAlpha = (1 - sp) * .9; x.fillStyle = i % 3 ? '#ff7a30' : '#ffd27a'; var es = 1.2 + rnd(i + 330) * 2.4; x.fillRect(ex, h - sp * h * .8, es, es); }
    x.globalCompositeOperation = 'source-over'; x.restore();
    var sh = x.createLinearGradient(0, h * .5, 0, h); sh.addColorStop(0, 'rgba(8,1,2,0)'); sh.addColorStop(.5, 'rgba(8,1,2,.44)'); sh.addColorStop(1, 'rgba(8,1,2,.4)'); x.globalAlpha = ease((t - 2.4) / 1.4); x.fillStyle = sh; x.fillRect(0, 0, w, h);
    var fl = clamp(1 - Math.abs(t - .62) / .28) * .8, fin = ease((t - (T - 1.1)) / 1); if (fl > 0) { x.globalAlpha = fl; x.fillStyle = '#fff4dc'; x.fillRect(0, 0, w, h); } if (fin > 0) { x.globalAlpha = fin; x.fillStyle = '#0d0204'; x.fillRect(0, 0, w, h); }
    x.globalAlpha = 1;
  }

  var DRAW = { apocalypse: apocalypse };
  function fit(c, q) { var k = Math.min(1.25, window.devicePixelRatio || 1) * (q || 1), w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight; if (w * h * k * k > 1.2e6) k = Math.sqrt(1.2e6 / (w * h)); c.width = w * k; c.height = h * k; DPR = k; VW = w; VH = h; c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); return [w, h]; }
  function play(c, kind, T, calm) {
    if (kind === 'ragnarok') return ragnarok(c, T, calm);
    var on = true, st = {}, x = c.getContext('2d'), z = fit(c), t0 = null, last = 0, sum = 0, n = 0, q = 1;
    load(function () {
      if (calm) { if (on) DRAW[kind](x, z[0], z[1], 6, 99, st); return; }
      requestAnimationFrame(function f(now) { if (!on) return; if (last && now - last < 24) { requestAnimationFrame(f); return; }   /* 毎秒30コマほどで足りる絵なので、それ以上は描かない */
        if (t0 == null) t0 = now; var t = (now - t0) / 1000; DRAW[kind](x, z[0], z[1], t, T, st);
        /* 追いつかない端末では、絵の細かさを自動で下げる */
        if (last) { sum += now - last; if (++n === 8) { if (sum / n > 44 && q > .4) { q *= sum / n > 60 ? .6 : .78; fit(c, q); } sum = n = 0; } } last = now;
        if (t < T + .3) requestAnimationFrame(f); });
    });
    return function () { on = false; };
  }
  /* 頁のいちばん上に残る一枚：動かさず、頁と一緒に流れて消える。文字のうしろに物の形は置かない */
  function still(c, kind) {
    var w = c.clientWidth || innerWidth, h = c.clientHeight || 500, k = Math.min(1, 700 / w); c.width = w * k; c.height = h * k; var x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0);
    load(function () {
      var R = Math.max(h, Math.min(w * .6, h * 1.5)), g; x.globalAlpha = .9; x.drawImage(S.rays, w / 2 - R, -R, R * 2, R * 2);
      x.globalCompositeOperation = 'source-in'; g = x.createLinearGradient(0, 0, 0, h); (kind === 'ragnarok' ? ['rgba(255,206,112,1)', 'rgba(214,150,60,0)'] : ['rgba(255,120,60,1)', 'rgba(170,30,20,0)']).forEach(function (q, i) { g.addColorStop(i, q); }); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, w, h);
    });
  }
  window.EVENT_ART = { play: play, still: still, load: function () { load(function () {}); } };
})();
