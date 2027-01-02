// 動きの辞書。a=腕の前後 s=腕の開き e=肘 t=もも k=ひざ（L/R）、lean=前傾 side=横揺れ twist=ひねり head=うなずき hy=首ふり
// jaw=口の開き gulp=喉の太さ belly=腹のふくらみ big=頭の大きさ。_x_y_z=体全体の傾き（_spin のときは回転の速さ） _h=腰の高さの倍率
export const REST = { aL: 0, aR: 0, sL: 0, sR: 0, eL: .18, eR: .18, tL: 0, tR: 0, kL: 0, kR: 0, lean: .03, side: 0, twist: 0, head: 0, hy: 0, jaw: 0, gulp: 1, belly: 1, big: 1, bob: 0, squat: 0, open: 0, _x: 0, _y: 0, _z: 0, _h: 1, _spin: 0, rate: 15 };
const { sin, cos, abs, max, min, PI } = Math, S = (k, a, b) => { k = min(1, max(0, (k - a) / (b - a))); return k * k * (3 - 2 * k); };
function legs(o, ph, sp, amp = 1) { const w = min(1, sp / 1.4), run = min(1, max(0, (sp - 2.2) / 2.4)), s = sin(ph), c = cos(ph), A = (.48 + run * .5) * w * amp; o.tL = -s * A; o.tR = s * A; o.kL = (max(0, c) * (.8 + run * .9) + .1) * w; o.kR = (max(0, -c) * (.8 + run * .9) + .1) * w; o.bob = abs(c) * (.03 + run * .05) * w; o.twist = s * .1 * w; o.lean = .03 + run * .2 * w; o.aL = s * A * .9; o.aR = -s * A * .9; o.eL = o.eR = .2 + run * 1.2 * w; return s; }
function ball(o) { o.tL = o.tR = -1.9; o.kL = o.kR = 2.1; o.aL = o.aR = -1; o.eL = o.eR = 1.6; o.lean = .5; o.jaw = .5; }
function star(o) { o.sL = 1.35; o.sR = -1.35; o.aL = o.aR = 0; o.eL = o.eR = .05; o.open = .5; o.jaw = .7; }
function flail(o, t, q) { o.aL = -1.4 + sin(t * 19) * q; o.aR = -1.4 + cos(t * 17) * q; o.sL = .8; o.sR = -.8; o.tL = sin(t * 15) * q * .9 - .15; o.tR = cos(t * 14) * q * .9 - .1; o.kL = o.kR = .4 + q * .4; o.jaw = .6 * q; }
const M = {
  jog(o, k, t, ph, sp) { legs(o, ph, sp); },
  // ---- 並んで待つ（ふつうの客） ----
  idle(o, k, t) { o.side = sin(t * 1.1) * .035; o.hy = sin(t * .5) * .25; o.head = -.06; },
  look(o, k, t) { o.head = -.2; o.hy = sin(t * .8) * .35; o.aR = -.5; o.eR = 2; o.sR = .2; o.side = .04; },              // あごに手、メニューを見る
  watch(o, k, t) { const u = max(0, sin(t * .9)); o.aL = -.75 * u; o.eL = .2 + 1.5 * u; o.head = .28 * u; o.hy = .2 * u; o.kR = .12; },   // 腕時計を見る
  cross(o, k, t) { o.aL = o.aR = -.55; o.eL = o.eR = 1.75; o.sL = -.32; o.sR = .32; o.tR = -max(0, sin(t * 6)) * .12; o.side = -.03; },     // 腕組み
  hips(o, k, t) { o.sL = .5; o.sR = -.5; o.eL = o.eR = 1.5; o.aL = o.aR = .15; o.hy = sin(t * .6) * .2; },
  // 顔に材料が貼り付いたまま、じっと待つ
  faced(o, k, t) { o.sL = .22; o.sR = -.22; o.head = -.12; o.lean = -.05; o.side = sin(t * 1.4) * .02; },
  gulp(o, k) {
    const up = S(k, 0, .16), open = S(k, .16, .34) - S(k, .58, .66), th = S(k, .62, .7) - S(k, .84, .98), be = S(k, .88, 1.0), pop = S(k, .88, .98) - S(k, 1.0, 1.25);
    o.rate = 26; o.aR = -2.15 * up + S(k, .62, .9) * 1.7; o.eR = .18 + .95 * up - S(k, .62, .9) * .5; o.sR = .22 * up; o.aL = -.2; o.sL = .45 * up; o.eL = .5;
    o.head = -.62 * (S(k, .12, .3) - S(k, .7, .9)); o.lean = -.22 * (S(k, .12, .3) - S(k, .8, 1)); o.jaw = 1.05 * open; o.big = 1 + .12 * open; o.gulp = 1 + 1.05 * th; o.belly = 1 + .2 * be + .28 * pop; o.squat = .05 * th; o.bob = .05 * pop;
    if (k > 1.02) { o.aR = -.85; o.aL = -.85; o.eR = o.eL = 1.45; o.sR = .3; o.sL = -.3; o.lean = -.14; o.head = -.12; }
  },
  full(o, k, t, ph, sp) { const s = legs(o, ph, sp, .6); o.belly = 1.24; o.lean = -.2; o.side = s * .16; o.open = .14; o.aR = o.aL = -.7 + sin(t * 8) * .08; o.eR = o.eL = 1.4; o.sR = .3; o.sL = -.3; o.head = -.1; },
  stomp(o, k, t) { const q = sin(t * 13); o.tL = q > 0 ? -1 * q : 0; o.kL = q > 0 ? 1.5 * q : 0; o.tR = q < 0 ? q : 0; o.kR = q < 0 ? -1.5 * q : 0; o.aL = o.aR = -.5; o.eL = o.eR = 1.7; o.sL = .3; o.sR = -.3; o.head = .2; },
  flyCart(o, k, t) { o._spin = 1; o._z = 13; star(o); }, flyFlip(o, k, t) { o._spin = 1; o._x = -12; ball(o); },
  flySuper(o, k, t) { o._x = 1.45; o._z = sin(t * 9) * .3; o.aL = o.aR = -3; o.eL = o.eR = .05; o.head = -.7; o.jaw = .7; o.tL = sin(t * 20) * .2; o.tR = -o.tL; },
  flyTwist(o, k, t) { o._spin = 1; o._y = 19; star(o); o._x = 0; }, flyFlail(o, k, t) { o._x = -1.2; flail(o, t, 1); },
  cannon(o) { o._spin = 1; o._x = 17; ball(o); o.rate = 30; },
  phone(o, k, t) { o.aR = -1.15; o.eR = 2.45; o.sR = -.35; o.hy = -.12; o.side = sin(t * .9) * .05; o.aL = -.3 + sin(t * 2.3) * .25; o.eL = 1.2; o.sL = .2; o.jaw = max(0, sin(t * 8)) * .25; },
  snob(o, k, t) { o.aL = o.aR = .35; o.eL = o.eR = .9; o.sL = -.1; o.sR = .1; o.head = -.22; o.lean = -.06; o.hy = sin(t * .7) * .2; },
  show(o, k, t, ph, sp, st) { o.sL = 1.1; o.sR = -1.1; o.aL = o.aR = -.15; o.eL = o.eR = 1.75 + sin(t * 5) * .08; o.lean = -.04; o.bob = abs(sin(t * 2.5)) * .015;  if (st && st.big) { o.sL = 1.5; o.sR = -1.5; o.aL = o.aR = -.5; o.eL = o.eR = .5 + sin(t * 5) * .12; } },
  giant(o, k, t, ph, sp, st) { o.lean = 0; o.hy = st.hy; o.head = -st.back; o.side = -st.tilt * 2; o.jaw = st.jaw * 1.1; o.rate = 14; o.bob = o.squat = 0; },
  // ---- 店員 ----
  clerk(o, k, t, ph, sp, st) {
    legs(o, ph, sp, .9); o.lean = .04; o.twist *= .5; if (sp < .3) o.side = sin(t * 1.3) * .015; if (st.carry) { o.aL = -.75; o.eL = 1.35; o.sL = .12; }
    if (st.shot > 0) { const u = st.shot; o.aR = -2.3 + (1 - u) * 1.6; o.eR = u * 1.1; o.twist = (.5 - u) * .6; o.rate = 34; }
    if (st.fire) { o.jaw = 1.15; o.big = 1.08; o.lean = .24; o.head = -.12 - st.up; o.belly = 1 + st.gas * .22; o.gulp = 1.25; if (!st.shot && !st.carry) { o.aL = .5; o.sL = .35; } if (!st.shot) { o.aR = .5; o.sR = -.35; } o.kL = max(o.kL, .3); o.tL -= .2; o.rate = 28; }
    else if (st.gas < 1) { o.jaw = .22; o.belly = 1 + .16 * (1 - abs(st.gas * 2 - 1)); }
    if (st.extra) { o.sL += .55 * st.extra; o.sR -= .55 * st.extra; if (!(st.shot > 0)) { o.aL -= .5; o.aR -= .5; o.eL = o.eR = 1; } }
    if (st.sweep) { o.hy += st.sweep; o.rate = 34; }
    if (st.lung) o.belly += st.lung * .24;
    if (st.oil) { o.big = max(o.big, 1.05); o.head = -.05 - st.up; o.lean = max(o.lean, .16); o.rate = 28; if (!st.shot && !st.carry) { o.aL = -.1; o.sL = .5; } }
  },
};
export const FLYS = ['flyFlip', 'flySuper', 'flyTwist', 'flyFlail', 'cannon'];
export const IDLES = ['idle', 'look', 'watch', 'cross', 'hips'];
export function motion(n, o, k, t, ph, sp, st) { (M[n] || M.idle)(o, k, t, ph, sp, st); if (st.hit) { o.head -= st.hit * .75; o.lean -= st.hit * .28; o.rate = 30; } }
