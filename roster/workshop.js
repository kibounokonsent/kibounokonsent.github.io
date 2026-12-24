/* =====================================================================
   工房：3Dで作った絵（assets/shop-*.jpg）の上で、動くものだけを描く
   歯車・圧力計・煙・蒸気・ランプ・マグ。時刻は sound.js の WS に合わせる
   ===================================================================== */
(function(){
"use strict";
/* 絵の中の位置（0〜1） */
var DATA = {"wide": {"w": 2200, "h": 1050, "gauge": [0.6175, 0.2554], "gauger": 0.0246, "gear": [0.7997, 0.3988], "gearr": 0.0735, "valve": [0.6226, 0.6362], "vent": [0.65, 0.5595], "lamp": [0.5232, 0.193], "lamptop": [0.5236, -0.2855], "mug": [0.7295, 0.8344], "mugtop": [0.7301, 0.7626], "benchedge": [0.5, 0.8039], "win": [[0.1234, 0.1472], [0.3867, 0.7242]], "tower": [0.3115, 0.3687], "stacks": [[0.1109, 0.2692, 0], [0.1337, 0.379, 0], [0.2229, 0.2946, 0], [0.1021, 0.3171, 1], [0.1943, 0.3732, 1], [0.2807, 0.3557, 1], [0.3328, 0.3911, 1], [0.3921, 0.412, 1], [0.153, 0.4646, 2], [0.1828, 0.4403, 2], [0.2521, 0.3895, 2], [0.2756, 0.4656, 2], [0.1058, 0.4909, 3], [0.1719, 0.4865, 3], [0.2482, 0.4995, 3], [0.3179, 0.5273, 3], [0.3621, 0.5604, 3]], "gearbox": [0.6277, 0.0267, 0.9909, 0.7114], "mugbox": [0.4486, 0.7457, 0.8477, 1], "lampbox": [0.4655, 0, 0.5814, 0.2362], "puddle": 0.6604, "gearN": 12, "mugN": 8}, "tall": {"w": 930, "h": 1240, "gauge": [0.7167, 0.1819], "gauger": 0.0542, "gear": [0.7587, 0.3853], "gearr": 0.1035, "valve": [0.8003, 0.6159], "vent": [0.7141, 0.5387], "lamp": [0.3033, 0.1035], "lamptop": [0.2994, -0.3844], "mug": [0.8043, 0.83], "mugtop": [0.8053, 0.7556], "benchedge": [0.5, 0.7843], "win": [[0.091, 0.1864], [0.5719, 0.7043]], "tower": [0.4424, 0.3784], "stacks": [[0.0664, 0.2873, 0], [0.1281, 0.3859, 0], [0.3809, 0.3101, 0], [0.2179, 0.4206, 1], [0.2896, 0.3196, 1], [0.3399, 0.3125, 1], [0.5811, 0.3703, 1], [0.6701, 0.3577, 1], [0.1438, 0.4604, 2], [0.312, 0.3731, 2], [0.6773, 0.4088, 2], [0.0733, 0.4352, 3], [0.3908, 0.5036, 3]], "gearbox": [0.5161, 0.1992, 1, 0.5435], "mugbox": [0.014, 0.7379, 1, 1], "lampbox": [0.1387, 0, 0.4667, 0.1476], "puddle": 0.5452, "gearN": 12, "mugN": 8}};
var WORKSHOP = window.WORKSHOP = {};
var scene = document.getElementById("scene"), cv = document.getElementById("workshop"), cx = cv.getContext("2d"), shop = document.getElementById("shop");
var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
var W = 0, H = 0, DPR = 1, V = "", D, S = 1, OX = 0, OY = 0, IMG = {}, running = true, last = 0;
var smoke = [], steam = [], motes = [], clouds = [], puff = cloudSprite(), layer = document.createElement("canvas"), lx = layer.getContext("2d");
var mugOn = false, mugT = 0, mugFrom = 0;

function rnd(seed){ return function(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
function cloudSprite(){
  var s = 256, c = document.createElement("canvas"); c.width = c.height = s; var x = c.getContext("2d"), R = rnd(9);
  for (var i = 0; i < 26; i++){ var px = 70 + R() * 116, py = 80 + R() * 96, r = 30 + R() * 50; var g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, "rgba(226,204,178,.2)"); g.addColorStop(1, "rgba(226,204,178,0)"); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  return c;
}
function load(v){
  if (IMG[v]) return;
  var o = IMG[v] = {};
  ["gear", "mug", "lamp", "mask"].forEach(function(k){
    var im = new Image(); im.onload = function(){ o[k] = im; if (reduce || !running) frame(performance.now()); };
    im.src = "assets/" + v + "-" + k + (k === "mask" ? ".png" : ".webp");
  });
}
function X(u){ return OX + u * D.w * S; }
function Y(v){ return OY + v * D.h * S; }

function build(){
  W = scene.clientWidth; H = scene.clientHeight; if (!W || !H) return;
  DPR = Math.min(1.5, window.devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR;
  V = window.matchMedia("(max-width:760px)").matches ? "tall" : "wide"; D = DATA[V]; load(V);
  S = Math.max(W / D.w, H / D.h); OX = (W - D.w * S) / 2; OY = H - D.h * S;
  smoke = []; steam = [];
  var R = rnd(5); motes = [];
  for (var m = 0; m < (V === "tall" ? 20 : 44); m++) motes.push({x: W * R(), y: H * (.1 + R() * .7), r: .5 + R() * 1.2, ph: R() * 6.283, sp: .1 + R() * .25});
  var C = rnd(17); clouds = [];
  for (var c = 0; c < 5; c++) clouds.push({x: C() * W, y: H * (.12 + C() * .55), w: W * (.4 + C() * .4), h: H * (.3 + C() * .25), v: (.05 + C() * .08) * (C() < .5 ? -1 : 1), a: .14 + C() * .16});
  placeHots();
  if (window.SFX){
    var P = SFX.pos, pn = function(u){ return Math.max(-.9, Math.min(.9, X(u) / W * 2 - 1)); };
    P.gear = pn(D.gear[0]); P.valve = pn(D.valve[0]); P.gauge = pn(D.gauge[0]); P.window = pn((D.win[0][0] + D.win[1][0]) / 2); P.lamp = pn(D.lamp[0]); P.mug = pn(D.mug[0]);
  }
}

/* 触れるところ */
var hostH = document.getElementById("hots"), HOT = [
  {k: "valve", label: "蒸気を逃がす", fn: function(){ WS.burstNow(); }},
  {k: "gauge", label: "圧力計を叩く", fn: function(){ WS.kick("gauge"); }},
  {k: "gear", label: "歯車を小突く", fn: function(){ WS.kick("gear"); }},
  {k: "lamp", label: "ランプを揺らす", fn: function(){ WS.kick("lamp"); }}
];
HOT.forEach(function(h){
  var b = document.createElement("button");
  b.type = "button"; b.className = "hot"; b.dataset.k = h.k; b.setAttribute("aria-label", h.label);
  b.innerHTML = '<span class="tip">' + h.label + '</span>';
  b.addEventListener("click", function(){ h.fn(); if (reduce) frame(performance.now()); });
  hostH.appendChild(b); h.el = b;
});
function put(el, x, y, w, h){ el.style.left = x + "px"; el.style.top = y + "px"; el.style.width = w + "px"; el.style.height = (h || w) + "px"; }
function placeHots(){
  var u = D.w * S, spots = {
    valve: [X(D.valve[0]), Y(D.valve[1]), Math.max(46, u * .045)],
    gauge: [X(D.gauge[0]), Y(D.gauge[1]), Math.max(46, D.gauger * u * 2.4)],
    gear: [X(D.gear[0]), Y(D.gear[1]), D.gearr * u * 1.8],
    lamp: [X(D.lamp[0]), Y(D.lamp[1]), Math.max(50, u * .05)]
  };
  HOT.forEach(function(h){ var s = spots[h.k]; put(h.el, s[0], s[1], s[2]); });
  var top = Y(D.mugtop[1]), bot = Y(D.mug[1] * 2 - D.mugtop[1]), hgt = Math.max(48, bot - top);
  put(document.getElementById("mug"), X(D.mug[0]) + hgt * .12, (top + bot) / 2, hgt * 1.25, hgt);
  runnel();
}

/* こぼれたコーヒーは手前へ広がり、新聞の上端の下へもぐる。染みはその真下から */
function runnel(){
  var paper = document.getElementById("paper"); if (!paper || !D) return;
  var pr = paper.getBoundingClientRect(); WORKSHOP.spillX = Math.max(60, Math.min(pr.width - 60, X(D.puddle) - pr.left));
}

/* 絵の一部（コマ）を同じ位置に重ねる */
function cell(im, box, n, cols, a){
  if (!im) return;
  var cw = im.naturalWidth / cols, rows = Math.ceil(D[im === IMG[V].gear ? "gearN" : "mugN"] / cols), ch = im.naturalHeight / rows;
  cx.globalAlpha = a === undefined ? 1 : a;
  cx.drawImage(im, (n % cols) * cw, Math.floor(n / cols) * ch, cw, ch, X(box[0]), Y(box[1]), (box[2] - box[0]) * D.w * S, (box[3] - box[1]) * D.h * S);
  cx.globalAlpha = 1;
}

function frame(now){
  if (!reduce && running) requestAnimationFrame(frame);
  if (!reduce && now - last < 32) return;
  if (!W || !D) return;
  var dt = Math.min(.1, (now - last) / 1000); last = now;
  var t = WS.now(), P = WS.pressure(t), wh = WS.whistle(t), I = IMG[V], u = D.w * S;
  cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, W, H);

  /* 窓の外：煙突の煙と歯車塔（窓枠の手前には出さない） */
  if (I.mask){
    var bx = Math.floor(X(D.win[0][0]) - 4), by = Math.floor(Y(D.win[0][1]) - 4), bw = Math.ceil(X(D.win[1][0]) + 4 - bx), bh = Math.ceil(Y(D.win[1][1]) + 4 - by);
    if (layer.width !== Math.round(bw * DPR) || layer.height !== Math.round(bh * DPR)){ layer.width = Math.round(bw * DPR); layer.height = Math.round(bh * DPR); }
    lx.setTransform(DPR, 0, 0, DPR, -bx * DPR, -by * DPR); lx.globalCompositeOperation = "source-over"; lx.clearRect(bx, by, bw, bh);
    if (!reduce) D.stacks.forEach(function(s){
      if (Math.random() < .055 * (1 + 5 * wh) && smoke.length < 220) smoke.push({x: X(s[0]), y: Y(s[1]), r: u * (.0014 + s[2] * .0004), a: .5 + wh * .2, vx: 4 + s[2] * 2 + Math.random() * 5, vy: -7 - s[2] * 2 - Math.random() * 5 - wh * 14, g: 1.6 + s[2] * .7});
    });
    for (var i = smoke.length - 1; i >= 0; i--){
      var p = smoke[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.g * dt; p.a -= .045 * dt;
      if (p.a <= 0){ smoke.splice(i, 1); continue; }
      lx.globalAlpha = p.a; lx.drawImage(puff, p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4);
    }
    lx.globalAlpha = 1; tower(lx, X(D.tower[0]), Y(D.tower[1]), u * .017, t * .25);
    lx.globalCompositeOperation = "destination-in"; lx.drawImage(I.mask, X(D.win[0][0] - .01), Y(D.win[0][1] - .01), (D.win[1][0] - D.win[0][0] + .02) * u, (D.win[1][1] - D.win[0][1] + .02) * D.h * S);
    cx.drawImage(layer, bx, by, layer.width / DPR, layer.height / DPR);
  }

  /* 歯車は一歯ずつ「カチッ」と送られる。3歯で1周分のコマ */
  if (I.gear){
    var th = WS.teeth(t) % 3; if (th < 0) th += 3;
    var kj = WS.since("gear"), jx = 0, jy = 0;
    if (kj < .5){ var je = 1 - kj / .5; jx = Math.sin(kj * 70) * 1.6 * je; jy = Math.cos(kj * 55) * 1.1 * je; }
    cx.save(); cx.translate(jx, jy); cell(I.gear, D.gearbox, Math.round(th / 3 * D.gearN) % D.gearN, 3); cx.restore();
  }

  /* 圧力計の針 */
  var gx = X(D.gauge[0]), gy = Y(D.gauge[1]), gr = D.gauger * u, tp = WS.since("gauge"), wob = tp < 2 ? Math.sin(tp * 24) * .07 * Math.exp(-tp * 2.6) : 0;
  var shk = P.venting ? Math.sin(t * 41) * .02 * P.vent : (P.p > .85 ? Math.sin(t * 33) * .008 : 0);
  var na = Math.PI * .75 + Math.PI * 1.5 * Math.min(1.02, P.p + Math.sin(t * 7) * .006 + shk + wob), c = Math.cos(na), s = Math.sin(na);
  function needle(ox, oy, col){
    cx.fillStyle = col; cx.beginPath(); cx.moveTo(gx + c * gr * .76 + ox, gy + s * gr * .76 + oy); cx.lineTo(gx - s * gr * .045 - c * gr * .2 + ox, gy + c * gr * .045 - s * gr * .2 + oy); cx.lineTo(gx + s * gr * .045 - c * gr * .2 + ox, gy - c * gr * .045 - s * gr * .2 + oy); cx.fill();
    cx.beginPath(); cx.arc(gx + ox, gy + oy, gr * .09, 0, 7); cx.fill();
  }
  needle(gr * .05, gr * .07, "rgba(40,18,4,.35)"); needle(0, 0, "#17110b");
  cx.fillStyle = "#c79a4c"; cx.beginPath(); cx.arc(gx, gy, gr * .04, 0, 7); cx.fill();
  if (P.venting || (P.p > .86 && Math.sin(t * 9) > 0)){
    var wg = cx.createRadialGradient(gx, gy, gr * .3, gx, gy, gr * 2); wg.addColorStop(0, "rgba(255,80,30,.28)"); wg.addColorStop(1, "rgba(255,80,30,0)"); cx.globalCompositeOperation = "lighter"; cx.fillStyle = wg; cx.fillRect(gx - gr * 2, gy - gr * 2, gr * 4, gr * 4); cx.globalCompositeOperation = "source-over";
  }

  /* マグ：倒れるコマを順に重ねる */
  if (I.mug){
    var N = D.mugN - 1, target = mugOn ? N : 0;
    if (reduce) mugT = target; else if (mugT !== target) mugT = mugOn ? Math.min(N, mugT + dt / .13) : Math.max(0, mugT - dt / .09);
    var f0 = Math.floor(mugT); cell(I.mug, D.mugbox, f0, 2); if (mugT > f0) cell(I.mug, D.mugbox, f0 + 1, 2, mugT - f0);
    if (mugT === 0 && !reduce && Math.random() < .22) steam.push({x: X(D.mugtop[0]) + (Math.random() - .5) * u * .018, y: Y(D.mugtop[1]) + 2, r: u * .003, a: .2, vx: (Math.random() - .5) * 5, vy: -17 - Math.random() * 9, g: u * .0055, f: .1});
  }

  /* 安全弁の蒸気 */
  var vx = X(D.vent[0]), vy = Y(D.vent[1]);
  if (!reduce){
    if (Math.random() < .12 + Math.max(0, P.p - .6) * 1.3) steam.push({x: vx, y: vy, r: 3, a: .26, vx: 6 + Math.random() * 14, vy: -30 - Math.random() * 20, g: 10, f: .15});
    if (P.venting) for (var n = Math.ceil(5 * P.vent); n > 0 && steam.length < 320; n--) steam.push({x: vx, y: vy, r: 4 + Math.random() * 4, a: .12 + .42 * P.vent, vx: 20 + Math.random() * 70, vy: -170 - Math.random() * 150, g: 26, f: .2, drag: .93});
  }
  for (var k = steam.length - 1; k >= 0; k--){
    var q = steam[k]; q.x += q.vx * dt; q.y += q.vy * dt; if (q.drag){ q.vx *= q.drag; q.vy *= q.drag; } q.r += q.g * dt; q.a -= q.f * dt;
    if (q.a <= 0){ steam.splice(k, 1); continue; }
    cx.globalAlpha = q.a; cx.drawImage(puff, q.x - q.r * 2, q.y - q.r * 2, q.r * 4, q.r * 4);
  }

  /* 室内のもやと塵 */
  clouds.forEach(function(o){ o.x += o.v * 60 * dt; if (o.x > W + o.w) o.x = -o.w; if (o.x < -o.w * 1.2) o.x = W + o.w * .2; cx.globalAlpha = o.a; cx.drawImage(puff, o.x - o.w / 2, o.y - o.h / 2, o.w, o.h); });
  cx.fillStyle = "rgba(255,226,180,.8)";
  motes.forEach(function(m){ m.x += Math.sin(t * m.sp + m.ph) * .22; m.y -= m.sp * .25; if (m.y < H * .08) m.y = H * .8; cx.globalAlpha = .12 + .4 * (Math.sin(t * 1.5 + m.ph) * .5 + .5); cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 6.283); cx.fill(); });
  cx.globalAlpha = 1;

  /* 吊りランプ */
  var lk = WS.since("lamp"), sw = Math.sin(t * .6) * .008 + (lk < 14 ? .16 * Math.exp(-lk * .42) * Math.sin(lk * 2.9) : 0);
  var fl = (.94 + Math.sin(t * 9) * .02 + Math.sin(t * 2.3) * .03) * WS.flicker(t) * (lk < 1.2 && Math.sin(lk * 40) > .4 ? .45 : 1);
  var dark = Math.max(0, Math.min(.42, (.94 - fl) * .7));
  if (dark > .004){ cx.fillStyle = "rgba(14,6,1," + dark + ")"; cx.fillRect(0, 0, W, H); }
  var px = X(D.lamp[0]), py = Y(D.lamp[1]), L = py - Math.min(Y(0), -H * .25);
  cx.save(); cx.translate(px, py - L); cx.rotate(sw); cx.translate(-px, -(py - L));
  cx.strokeStyle = "#0d0805"; cx.lineWidth = Math.max(1.5, u * .0014); cx.beginPath(); cx.moveTo(px, py - L); cx.lineTo(px, Y(Math.max(0, D.lampbox[1])) + 2); cx.stroke();
  if (I.lamp){ var b = D.lampbox; cx.drawImage(I.lamp, X(b[0]), Y(b[1]), (b[2] - b[0]) * u, (b[3] - b[1]) * D.h * S); }
  var glow = cx.createRadialGradient(px, py + u * .012, 0, px, py + u * .012, u * .11);
  glow.addColorStop(0, "rgba(255,206,130," + .62 * fl + ")"); glow.addColorStop(.16, "rgba(255,170,80," + .26 * fl + ")"); glow.addColorStop(1, "rgba(255,150,60,0)");
  cx.globalCompositeOperation = "lighter"; cx.fillStyle = glow; cx.fillRect(px - u * .11, py - u * .1, u * .22, u * .23); cx.globalCompositeOperation = "source-over";
  cx.restore();
}
function tower(x, a, b, r, rot){
  x.save(); x.translate(a, b); x.rotate(rot); x.fillStyle = "#4a2d29"; x.beginPath();
  for (var i = 0; i < 48; i++){ var q = i / 48 * 6.283, R = i % 4 < 2 ? r : r * .8; x.lineTo(Math.cos(q) * R, Math.sin(q) * R); }
  x.closePath(); for (var h = 0; h < 5; h++){ var ha = h / 5 * 6.283; x.moveTo(Math.cos(ha) * r * .45 + r * .15, Math.sin(ha) * r * .45); x.arc(Math.cos(ha) * r * .45, Math.sin(ha) * r * .45, r * .15, 0, 6.283, true); }
  x.fill("evenodd"); x.restore();
}

WORKSHOP.mug = function(on){ mugOn = on; if (!last){ mugT = on ? D ? D.mugN - 1 : 5 : 0; } if (reduce || !running) frame(performance.now()); };
var rt; window.addEventListener("resize", function(){ clearTimeout(rt); rt = setTimeout(function(){ build(); if (reduce || !running) frame(performance.now()); }, 120); });
build(); window.addEventListener("load", runnel);
if ("IntersectionObserver" in window) new IntersectionObserver(function(es){ var vis = es[0].isIntersecting; if (vis && !running){ running = true; if (!reduce) requestAnimationFrame(frame); } else if (!vis) running = false; }).observe(scene);
requestAnimationFrame(frame);

/* ── 作業台の道具（上から見たところ） ── */
var props = document.getElementById("props");
/* 絵, 幅px, 紙の端からの距離（内向きが負）, 上からの位置, 回転 */
var LEFT = [["blue", 440, -70, 60, -9], ["gear", 250, -30, 210, 0], ["steel", 150, -10, 420, 20], ["nut", 50, 20, 590, 12], ["wrench", 138, 18, 700, 24], ["shells", 250, -40, 1200, 8], ["caliper", 190, 0, 1640, -14], ["gear", 210, -40, 2240, 40], ["bolts", 150, 10, 2620, 0], ["small", 160, 0, 3200, 0]];
var RIGHT = [["watch", 270, -10, 90, 6], ["driver", 105, 50, 560, -28], ["bolts", 150, 20, 980, 30], ["small", 170, -30, 1360, 0], ["nut", 48, 70, 1560, 40], ["blue", 440, -90, 1840, 7], ["steel", 190, 10, 2300, 0], ["wrench", 130, 30, 2700, -30], ["shells", 230, -30, 3300, -12]];
function add(k, w, side, off, top, r){
  var im = document.createElement("img"); im.className = "prop"; im.src = "assets/prop-" + k + ".webp"; im.alt = ""; im.loading = "lazy"; im.width = w; im.style.top = top + "px"; im.style[side] = off + "px"; im.style.transform = "rotate(" + r + "deg)";
  props.appendChild(im);
}
var pw = 0;
function place(){
  var w = props.clientWidth; if (w === pw) return; pw = w; props.innerHTML = "";
  var gut = (w - Math.min(1040, w - 32)) / 2;
  if (gut >= 90){
    var k = Math.min(1, .62 + gut / 700);
    LEFT.forEach(function(p){ add(p[0], p[1] * k, "right", w - gut + p[2] * k, p[3], p[4]); });
    RIGHT.forEach(function(p){ add(p[0], p[1] * k, "left", w - gut + p[2] * k, p[3], p[4]); });
  }
}
place(); window.addEventListener("resize", place);
})();
