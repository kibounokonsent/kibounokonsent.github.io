import * as THREE from 'three';
import { CFG } from './config.js';
import { Spot } from './boss.js';
import { Person } from './people.js';
import { Customer } from './guests.js';
import { lowBurger, foodMat } from './food.js';
import { featherGeo } from './heaven.js';
import { mat } from './gfx.js';
const F = CFG.final, V3 = (x, y, z) => new THREE.Vector3(x, y, z), V = V3(), W = V3(), rnd = (a, b) => a + Math.random() * (b - a), ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// 翼を全部もいだあとに狙う、胴の上の場所（神の模型の中の座標）
const BODY = [[-.28, .66], [.3, .68], [-.9, .4], [.92, .38], [-.55, -.3], [.55, -.3], [0, .28], [0, -.62], [-.95, -.1], [.95, -.1]];

// 神が投げ返してくる巨大バーガー。届く前に仕上げれば、そのまま神に打ち返せる
class Shot extends Spot {
  constructor(fin, T) { super(fin, 99, Math.random() < .6 ? 'burger' : 'fries', 'shot', 1); this.T = T; this.t = 0; this.from = fin.at.clone().add(V3(rnd(-1.4, 1.4), rnd(-.2, .5), -.6)); this.m = new THREE.Mesh(lowBurger(['patty']), foodMat()); this.g.scene.add(this.m); this.place(); }
  place() { const g = this.g, f = this.boss; if (!this.from) { this.head.set(0, -9, 0); this.p.set(0, 0, 3); return; } if (this.s === 'eat') { this.head.lerp(f.at, .16); } else { const u = Math.min(1, this.t / this.T), q = g.player; V.set(q.pos.x, 1.62 * q.size, q.pos.z + .35); this.head.lerpVectors(this.from, V, u * u * .55 + u * .45); this.head.y += Math.sin(u * 3.14) * .9; } this.p.set(this.head.x, 0, 3); this.h = this.head.y + .35; if (this.m) { this.m.position.copy(this.head); this.m.position.z += .25; this.m.rotation.set(1.2 + this.t * 2, this.t * 3, 0); this.m.scale.setScalar(4.6); } }
  update(dt) { this.t += dt; if (this.s === 'wait' && this.t >= this.T) { this.gone = true; this.boss.slam(); } super.update(dt); }
  finish() { } // 改造の自動攻撃では落とせない
  dispose() { super.dispose(); this.m.removeFromParent(); }
}

// 最後の相手、バーガー神。倒せば新しい神になり、何もしなければ神が昔話を始める
export class Final {
  constructor(g) {
    this.g = g; this.st = 'off'; this.at = V3(-1.5, 2.95, 4.7); this.n = 0; this.jolt = 0; this.cam = { p: V3(), l: V3() }; this.cine = false; this.home = false;
    const fm = this.fe = new THREE.InstancedMesh(featherGeo(), mat({ color: '#ffffff', vertexColors: true, side: 2 }), 60); fm.frustumCulled = false; fm.visible = false; g.scene.add(fm); this.fp = Array.from({ length: 60 }, () => ({ t: 9, p: V3(), v: V3(), a: 0 })); this.fi = 0; this.O = new THREE.Object3D();
    this.heir = new Person('staff', 1); this.heir.root.visible = false; g.scene.add(this.heir.root);
    const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#f3c33c'; q.fillRect(0, 0, 2048, 256); q.fillStyle = '#a8231a'; q.fillRect(0, 0, 2048, 16); q.fillRect(0, 240, 2048, 16); q.font = '150px "Dela Gothic One",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('神と店員のバーガー屋', 1024, 134, 1960); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.sign = new THREE.Mesh(new THREE.PlaneGeometry(5.9, .76), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: '#ece8e0' })); this.sign.visible = false; g.scene.add(this.sign);
  }
  // 条件：体の5枠が全部進化で埋まったか、3日目以降で進化を8つとも見つけている
  ready() { const g = this.g; return !g.perk && (Object.keys(g.evo).length >= CFG.slots || g.day >= F.day && g.book.count('evos') >= 8); }
  row(i) { return i === 99 ? 2 : i < 12 ? 2 - ((i % 6) >> 1) : BODY[i - 12][1] > .3 ? 2 : BODY[i - 12][1] > -.2 ? 1 : 0; }
  world(i, out) { const G = this.g.god; if (i === 99) return out; if (i < 12) { const m = G.wings[i]; return m.localToWorld(out.set(m.userData.s * .78, -.3, .12)); } const [x, y] = BODY[i - 12]; return G.root.localToWorld(out.set(x, y, 1.42 - Math.abs(x) * .45 - Math.abs(y) * .2)); }
  mouth(out) { return this.g.god.root.localToWorld(out.set(0, -.05, 1.25)); }
  chomp(c) { this.jolt = 1; this.g.audio.gulp(); this.g.fx.burst(this.mouth(V).clone(), '#ffd23e', 8, 4); }
  get hp() { return this.max || 1; } get eaten() { return this.hit || 0; }
  clear() { this.st = 'off'; this.cine = this.home = false; this.heir.root.visible = this.sign.visible = this.fe.visible = false; this.g.god.whole(); this.g.god.root.visible = false; this.g.player.rise = 0; this.hit = 0; }
  go(st) { this.st = st; this.t = 0; this.line = 0; }
  // 決まった時刻にせりふを出す
  lines(L) { const q = L[this.line]; if (q && this.t > q[0]) { this.line++; this.g.ui.say(q[1] ? '「' + q[1] + '」' : ''); if (q[1]) this.g.audio.gong(); } }
  intro() { this.go('talk'); this.g.ui.say(''); this.g.crowd.clear(); document.getElementById('bossn').textContent = 'バーガー神'; }
  fight() {
    const g = this.g, n = Object.keys(g.evo).length; this.go('fight'); g.ui.say(''); g.crowd.clear(); this.whp = Array.from({ length: 12 }, () => Math.round(F.wing[0] + F.wing[1] * n * n)); this.bhp = Math.round(F.body[0] + F.body[1] * n * n); this.max = this.whp[0] * 12 + this.bhp; this.hit = 0; this.ph = 1; this.sh = 3; this.gu = F.gust; this.tele = 0; g.left = F.time; g.calm = 0; g.streak = 0; g.ui.big('神との決戦'); g.audio.boom(); g.audio.choir(); g.shake(.3); for (let i = 0; i < 7; i++) this.spawn();
  }
  spawn() { const g = this.g, use = new Set(g.crowd.list.map(c => c.i)), L = []; if (this.ph === 1) { for (let i = 0; i < 12; i++) if (this.whp[i] > 0 && !use.has(i)) L.push(i); } else for (let i = 12; i < 12 + BODY.length; i++) if (!use.has(i)) L.push(i); if (L.length) g.crowd.list.push(new Spot(this, L[(Math.random() * L.length) | 0], this.n++ % 5 < 3 ? 'burger' : 'fries')); }
  // 1つ仕上げた
  feed(c) {
    const g = this.g; if (this.st !== 'fight') return; const shot = c.kind === 'shot'; let d = shot ? F.back : 1; if (shot) { g.ui.pop(c.head.clone(), '打ち返した！', 'best'); g.breath.refill('burger', true); g.audio.boom(); g.shake(.15); }
    while (d-- > 0) { if (this.ph === 1) { let i = !shot && this.whp[c.i] > 0 ? c.i : this.whp.findIndex(h => h > 0); if (i < 0) break; this.hit++; if (--this.whp[i] <= 0) this.pluck(i); if (!this.whp.some(h => h > 0)) { this.ph = 2; g.ui.big('翼、全部もいだ！'); g.ui.toast('本体へ直接食わせろ'); g.audio.boom(); g.audio.stomp(); g.shake(.3); g.slow = .8; for (const q of g.crowd.list) if (q.i < 12 && q.s === 'wait') q.gone = true; } } else { this.hit++; if (--this.bhp <= 0) { this.win(); return; } } }
  }
  pluck(i) { const g = this.g, m = g.god.wings[i]; this.world(i, V); m.visible = false; g.audio.crack(); g.audio.launch(true); g.shake(.12); for (let k = 0; k < 14; k++) { const f = this.fp[this.fi++ % 60]; f.t = 0; f.a = rnd(0, 6); f.p.copy(V).add(W.set(rnd(-.5, .5), rnd(-.5, .4), rnd(-.2, .2))); f.v.set(rnd(-2.4, 2.4), rnd(1, 4), rnd(-3, 1)); } for (const q of g.crowd.list) if (q.i === i && q.s === 'wait') q.gone = true; }
  // 神のバーガーを顔面に受けた
  slam() { const g = this.g; g.left -= F.pain; g.streak = 0; g.ui.big('顔面で受けた！'); g.ui.toast('−' + F.pain + '秒'); g.audio.splat(); g.audio.boom(); g.shake(.3); g.fx.burst(g.player.mouth.clone(), '#f0c070', 20, 6); g.fx.burst(g.player.mouth.clone(), '#8a4a28', 12, 5); }
  win() { const g = this.g; this.hit = this.max; g.crowd.clear(); g.calm = 99; g.slow = 1; g.audio.boom(); g.audio.stomp(); g.shake(.3); g.ui.big('神、満腹'); this.go('fall'); }
  flash() { const f = document.getElementById('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  end(id) { const g = this.g; g.ui.say(''); g.ending = id; g.perk = id; g.book.add('ends', id); this.go('done'); g.win(); }
  update(dt) {
    const g = this.g, G = g.god, P = this.at, pl = g.player; this.t += dt; this.jolt = Math.max(0, this.jolt - dt * 3); const act = g.input.throw || g.input.fire || g.input.oil, t = this.t; this.feathers(dt); G.rayMat.opacity += ((this.st === 'fight' ? .07 : .2) - G.rayMat.opacity) * Math.min(1, dt * 2); if (this.st !== 'fight') g.calm = 1;
    const hover = (x = P.x, y = P.y, z = P.z, s = F.size, yaw) => G.pose(dt, x + rnd(-.06, .06) * this.jolt, y, z, s, yaw);
    if (this.st === 'talk') { const u = ease(t / 2.4); hover(.3 + (P.x - .3) * u, 3.9 + (P.y - 3.9) * u, 9.5 + (P.z - 9.5) * u, .95 + (F.size - .95) * u); this.lines([[.2, '……待て。その体、もう人の店員ではないな'], [3, 'よかろう。神の座が欲しければ、力で奪え'], [5.8, '']]); if (t > 5.8) { this.go('wait'); g.ui.big('さあ、来い'); } }
    else if (this.st === 'wait') { hover(); if (act) this.fight(); else if (t > F.idle) this.go('mono'); }
    else if (this.st === 'mono') {
      hover(); G.calmEyes = true; if (t < 1) g.audio.hush(); this.lines([[.1, '……なぜ、投げない'], [3.4, '……実はな。私も昔は、小さな店の店員だった'], [7.4, 'グリルを買う金がなくてな。毎日、口から火を吹いた'], [11.4, 'うますぎて、客はみんな空へ飛んでいった'], [15.2, '店には、誰も残らなかった。だから私も、空へ昇った'], [19.6, '……千年ぶりだ。隣に誰かが立っているのは'], [23.6, 'なあ。二人で、店をやらないか'], [27.4, '']]);
      if (act && t > .6 && t < 27.4) { G.calmEyes = false; g.ui.say('「……そうか。ならば、来い」'); this.go('reply'); } else if (t > 27.4) { this.flash(); this.shop(); }
    } else if (this.st === 'reply') { hover(); if (t > 1.8) { g.audio.bossOn(); this.fight(); } }
    else if (this.st === 'fight') {
      const r = this.hit / this.max; hover(P.x + Math.sin(g.time * .8) * .5 * (.4 + r), P.y + Math.sin(g.time * 1.3) * .12, P.z); if ((this.w = (this.w || 0) - dt) < 0) { this.w = .2; if (g.crowd.list.filter(c => c.s === 'wait' && c.i < 99).length < 8) this.spawn(); }
      if (g.phase !== 'run') return; if ((this.sh -= dt) < 0) { const n = Object.keys(g.evo).length; this.sh = F.every * (1 - .4 * r) / (1 + F.more * n); for (let i = 0; i < (n > 3 && this.ph > 1 ? 2 : 1); i++) g.crowd.list.push(new Shot(this, F.fly * (1 - .25 * r) + i * .5)); g.audio.launch(); if (!this.told) { this.told = true; g.ui.toast('神のバーガーが来る！ 届く前に仕上げて打ち返せ'); } }
      // 羽ばたき：焼けていない物が全部吹き飛ぶ
      if (this.tele > 0) { G.beat = 1 - this.tele / 1.6; if ((this.tele -= dt) <= 0) { G.beat = 0; for (const c of g.crowd.list) if (c.i < 99 && c.s === 'wait') c.blow(); g.audio.sneeze(); g.shake(.25); g.ui.big('バサァッ！'); for (let i = 0; i < 12; i++) g.fx.one(P.clone().add(V3(rnd(-2, 2), rnd(-1, 1), -1)), '#fff6dc', rnd(.3, .7), .7, V3(rnd(-3, 3), rnd(-1, 2), rnd(-9, -5)), 0, .8); this.gu = F.gust; } } else if (this.ph === 1 && (this.gu -= dt) < 0) { this.tele = 1.6; g.audio.inhale(); g.ui.toast('羽ばたきが来る！ 今ある分を焼け'); }
    } else if (this.st === 'fall') {
      const up = Math.max(0, t - 8.8); hover(P.x, P.y + up * up * 9, P.z, F.size * (1 + Math.min(1, t) * .12)); this.lines([[1, '……うまい'], [3.2, 'こんなにうまい物は、千年ぶりだ'], [6, 'あとは頼んだぞ。新しき、バーガー神よ'], [9.4, '']]); if (up > 0 && !this.up) { this.up = true; g.audio.launch(true); g.audio.boom(); } if (t > 10.6) { this.up = false; this.flash(); G.whole(); G.wear(true); pl.pos.x = 0; this.go('crown'); this.cine = true; g.mood(5); g.audio.boom(); g.audio.choir(); g.crowd.clear(); }
    } else if (this.st === 'crown') {
      // 翼と光背が、自分の背中に移る
      pl.rise = 2.2 * ease(t / 2.5); const a = -.7 + t * .17, d = 5.6 * Math.max(1, pl.size * .95); this.cam.p.set(pl.pos.x + Math.sin(a) * d, pl.rise + 1.5, pl.pos.z + Math.cos(a) * d); this.cam.l.set(pl.pos.x, pl.rise + 1.25 * pl.size, pl.pos.z); hover(pl.pos.x, pl.rise + 1.35 * pl.size, pl.pos.z - .15, .78 * pl.size * (.2 + .8 * ease((t - .6) / 1.2)), 0); if (this.line < 1 && t > 1.2) { this.line = 1; g.ui.big('新たなバーガー神、降臨'); g.audio.evolve(); } if (Math.random() < dt * 26) g.fx.one(V3(rnd(-3, 3), pl.rise + 4, rnd(-2, 2)), '#ffe08a', .09, 2.4, V3(rnd(-.4, .4), -1, 0), 0, 1); if (t > 6.6) { this.flash(); this.go('heir'); g.god.beat = 0; }
    } else if (this.st === 'heir') {
      // そして次の店員を、雲の上で迎える側になる
      const y = 4.2 - 2.2 * ease(t / 3); pl.pos.set(.35, 0, 6.6); pl.rise = y; hover(.35, y + 1.35 * pl.size, 6.75, .78 * pl.size, Math.PI); const h = this.heir; h.root.visible = true; h.root.position.set(-.1, 0, -1); h.root.rotation.y = 0; h.pose(dt, 'clerk', 0, { speed: 0, shot: 0, gas: 1, up: .25 }); h.B.head.rotation.x = -.3; this.cam.p.set(-.95, 1.95, -3.5); this.cam.l.set(.1, 2.5, 6); this.lines([[2.6, '……よくぞ、ここまで焼いた'], [5.4, 'その火、その油、しかと見届けた'], [8.4, 'さあ、次はおまえの番だ'], [11.6, '']]); if (t > 12) this.end('god');
    } else if (this.st === 'shop') {
      const K = g.asc.k; pl.pos.set(-1.15 * K, 0, -.95); hover(1.25 * K, 1.85 * K, -1.1, .42 * K, 0); this.cam.p.set(1.5 * K * Math.cos(t * .12), 2.1 * K, .4 + 5.6 * K); this.cam.l.set(0, 1.55 * K, -1); if (!this.line) { g.ui.big('二人の店、開店'); } this.lines([[0, ''], [4, '……店長は、おまえでいい'], [7.4, 'グリルは、買わんぞ'], [10.6, '……ありがとうな。さあ、次の客だ'], [14, '']]);
      if ((this.w = (this.w || 0) - dt) < 0) { this.w = .55; const L = g.crowd.list.filter(c => c.s === 'wait'); if (L.length && t > 1.5) { const c = L[(Math.random() * L.length) | 0]; c.finish(); pl.shot = 1; } for (let l = 0; l < 5; l++) if (!g.crowd.at(l, 0)) { this.guest(l); break; } } pl.shot = Math.max(0, pl.shot - dt * 5); if (t > 15.5) this.end('duo');
    } else if (this.st === 'done') { if (g.ending === 'god') hover(.35, pl.rise + 1.35 * pl.size, 6.75, .78 * pl.size, Math.PI); else { const K = g.asc.k; hover(1.25 * K, 1.85 * K, -1.1, .42 * K, 0); } }
  }
  guest(l, seat) { const g = this.g, c = new Customer(g, l, 0, g.crowd.n++, false, null); c.pat = c.pat0 = 999; if (seat) { c.p.set(CFG.lanes[l], 0, CFG.rows[0]); c.s = 'wait'; } g.crowd.list.push(c); }
  // 地上に戻って、二人で店を開く
  shop() { const g = this.g; g.god.calmEyes = true; this.go('shop'); this.cine = this.home = true; g.asc.reset(); g.mood(1); g.crowd.clear(); g.items.list = []; g.god.rays.visible = false; for (let l = 0; l < 5; l++) this.guest(l, true); this.sign.visible = true; this.sign.scale.setScalar(g.asc.k); this.sign.position.set(0, 2.84 * g.asc.k, 4e-1 - 4.86 * g.asc.k); g.audio.stop(); g.audio.bgm(); }
  // 結末のあとの日々：神の翼が背中に残るか、神が隣で働く
  daily(dt) { const g = this.g, pl = g.player, G = g.god; if (!g.perk || g.boss.on) return; const s = pl.size, sh = g.phase === 'pick' || g.phase === 'grow'; if (g.perk === 'god') { G.wear(true); G.pose(dt, pl.pos.x - Math.sin(pl.face) * .2, pl.pos.y + 1.45 * s, pl.pos.z - Math.cos(pl.face) * .2, (sh ? .6 : .32) * s, pl.face); G.rays.visible = sh; } else { G.pose(dt, Math.min(4, pl.pos.x + 1.4 * g.asc.k), 1.75 * g.asc.k, -1, .33 * g.asc.k, sh ? 0 : 0); G.rays.visible = false; if (g.phase === 'run' && !(g.calm > 0) && !g.pend && (this.dt = (this.dt || 0) - dt) < 0) { const L = g.pow.live(g.target).filter(o => o.next()), o = L[(Math.random() * L.length) | 0]; if (o) { this.dt = 1.3; g.pow.throwDone(G.root.position.clone(), o); g.audio.shot(); } } } }
  feathers(dt) { let n = 0; for (const f of this.fp) { if (f.t > 3.2) continue; f.t += dt; f.v.multiplyScalar(1 - dt * 1.3); f.v.y -= 2.4 * dt; f.p.addScaledVector(f.v, dt); this.O.position.copy(f.p); this.O.rotation.set(Math.sin(f.t * 4 + f.a), f.a + f.t, Math.cos(f.t * 3 + f.a) * 1.2); this.O.scale.setScalar(Math.min(1, (3.2 - f.t) * 2)); this.O.updateMatrix(); this.fe.setMatrixAt(n++, this.O.matrix); } this.fe.count = n; this.fe.visible = n > 0; this.fe.instanceMatrix.needsUpdate = true; }
}
