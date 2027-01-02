import * as THREE from 'three';
import { CFG } from './config.js';
import { Person } from './people.js';
const B = CFG.boss, rnd = (a, b) => a + Math.random() * (b - a), V = new THREE.Vector3(), FQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), PQ = new THREE.Quaternion(), S = B.scale, CX = B.x;
// 顔の上で材料を貼れる場所（店の中の x, y）。最後の1つは鼻
const AT = [[-.85, 1.15], [.85, 1.15], [-.95, 1.6], [.95, 1.6], [-.55, 1.75], [.55, 1.75], [-1.15, 2.05], [1.15, 2.05], [-.95, 3.05], [-.32, 3.1], [.32, 3.1], [.95, 3.05], [0, 2.75], [0, 2.05]], NOSE = AT.length - 1;

// 顔の上の1か所。客と同じ形をしているので、狙う・投げる・焼く・改造の効果がそのまま使える
export class Spot {
  constructor(boss, i, order, nose, big) { const g = this.g = boss.g; Object.assign(this, { boss, i, order, kind: nose ? (nose === 'shot' ? 'shot' : 'nose') : null, s: 'wait', stuck: [], hit: 0, soot: 0, bt: 0, k: 0, pat: 99, row: boss.row ? boss.row(i) : AT[i][1] > 2.5 ? 2 : AT[i][1] > 1.4 ? 1 : 0, rad: .16, h: 0, head: new THREE.Vector3(), p: new THREE.Vector3(), man: { root: {} } }); this.tag = new THREE.Sprite(g.tags[order + (nose ? nose === 'shot' ? 'shot' : 'nose' : '')].clone()); this.ts = nose ? .66 : .42; g.scene.add(this.tag); this.place(); }
  place() { this.boss.world(this.i, this.head); this.p.set(this.head.x, 0, 3); this.h = this.head.y + .1; }
  wants(t) { if (this.s !== 'wait') return false; if (this.order === 'fries') return t === 'potato' && !this.stuck.length; return (t === 'bun' || t === 'patty') && !this.stuck.some(i => i.type === t); }
  next() { const on = t => this.g.items.list.some(i => i.to === this && i.type === t && i.mode === 'free' && i.t < 1); for (const t of this.order === 'fries' ? ['potato'] : ['patty', 'bun']) if (this.wants(t) && !on(t)) return t; return null; }
  take(i) { const g = this.g; i.mode = 'face'; i.still = true; this.stuck.push(i); g.audio.splat(); g.fx.burst(i.p, i.type === 'patty' ? '#c4605a' : '#f0d28a', 5, 1.8); g.stats.face++; this.boss.jolt = Math.min(1, this.boss.jolt + .12); this.g.pow.splash(this, i); this.check(); }
  check() { const L = this.stuck, g = this.g; if (this.s !== 'wait' || !L.length) return; if (this.order === 'burger') { const b = L.find(i => i.type === 'bun'), p = L.find(i => i.type === 'patty'); if (!(b && p && p.done)) return; g.items.remove(p); b.type = 'burger'; this.stuck = [b]; this.way = p.way; } else { if (!L[0].done) return; this.way = L[0].way; } this.s = 'eat'; this.k = 0; g.served(this); if (g.mod.bowl && Math.random() < (g.evo.strike ? .6 : .3)) { const o = g.crowd.list.find(c => c !== this && c.s === 'wait' && (g.evo.strike || c.stuck.length)); if (o) o.finish(); }
    const r = (g.mod.sauce || 0) * CFG.sauce; if (r) for (const c of [...g.crowd.list]) if (c !== this && c.s === 'wait' && c.head.distanceTo(this.head) < r) { for (const i of c.stuck) if (!i.done) { g.items.heat(i, 9); g.cooked(i, 'fire', 1); } c.check(); } }
  finish() { const g = this.g; if (this.s !== 'wait') return; for (const i of this.stuck) if (!i.done) g.items.heat(i, 9); for (const t of this.order === 'fries' ? ['potato'] : ['patty', 'bun']) if (this.wants(t)) this.take(g.items.add(t, this.head, null, { cook: 1, done: true, way: 'air', spl: true })); this.check(); }
  // くしゃみで、焼けていない物は吹き飛ぶ
  blow() { this.stuck.forEach(i => { i.mode = 'free'; i.still = false; i.q = null; i.t = 0; i.to = null; i.miss = this; i.v.set(rnd(-4, 4), rnd(1, 5), rnd(-9, -4)); }); this.stuck = []; }
  update(dt) {
    this.k += dt; this.place(); this.check(); const eat = this.s === 'eat', u = eat ? Math.min(1, this.k / .34) : 0; if (eat) this.boss.mouth(V); let n = .05;
    for (const i of this.stuck) { i.q = i.q || new THREE.Quaternion(); i.q.copy(i.type === 'potato' ? PQ : FQ); i.p.copy(this.head); i.p.z -= n; if (eat) { i.p.lerp(V, u * u); i.p.y += Math.sin(u * 3.14) * .35; i.p.z -= Math.sin(u * 3.14) * .5; } i.s = B.item * (1 - u * .35); n += i.type === 'bun' ? .13 : .06; }
    this.tag.visible = !eat && !this.g.hid; this.tag.position.set(this.head.x, this.head.y + .4, this.head.z - .35); this.tag.scale.setScalar(this.ts * (this.kind ? 1 + Math.sin(this.k * 16) * .12 : Math.min(1, this.k * 6))); if (eat && u >= 1) { this.gone = true; this.boss.chomp(this); }
  }
  dispose() { this.stuck.forEach(i => this.g.items.remove(i)); this.tag.removeFromParent(); this.tag.material.dispose(); }
}

// 閉店前に来る超巨大な客。店の正面から顔だけ突っ込んでくる。その顔がまるごと、まな板になる
export class Boss {
  constructor(g) { this.g = g; this.man = new Person('c3', 0); this.man.root.rotation.y = Math.PI; this.man.root.visible = false; g.scene.add(this.man.root); this.by = 1.27 - (this.man.j.jaw[1] - .03) * S; this.off(); }
  off() { this.on = false; this.st = 'off'; this.man.root.visible = false; this.hp = this.eaten = 0; this.jolt = 0; this.jaw = 0; }
  world(i, out) { return out.copy(this.loc[i]).applyMatrix4(this.man.B.head.matrixWorld); }
  mouth(out) { this.man.mouth.getWorldPosition(out); out.z -= .1; return out; }
  pose(dt, z) { const m = this.man, t = this.g.time, a = this.st === 'fight' ? (this.eaten > this.hp / 2 ? .8 : .45) : 0, sn = this.tele > 0 ? 1 - this.tele / B.warn : 0; m.root.position.set(CX + this.jolt * rnd(-.05, .05), this.by + (this.y || 0) + Math.sin(t * 1.3) * .04, z); m.pose(dt, 'giant', 0, { hy: Math.sin(t * .9) * .2 * a, tilt: Math.sin(t * 1.25) * .1 * a, jaw: Math.max(this.jaw, sn * .55), back: sn * .16 - this.jolt * .05 }); m.root.updateMatrixWorld(true); }
  // 正面から見た顔の表面に、貼る場所を割り付ける
  map() { const m = this.man, r = new THREE.Raycaster(), inv = m.B.head.matrixWorld.clone().invert(); m.meshes.forEach(q => { q.computeBoundingSphere(); q.computeBoundingBox?.(); }); this.loc = AT.map(([x, y]) => { r.set(new THREE.Vector3(CX + x, y, -2), new THREE.Vector3(0, 0, 1)); const h = r.intersectObjects(m.meshes, false)[0]; return (h ? h.point.clone() : new THREE.Vector3(CX + x, y, B.z)).applyMatrix4(inv); }); }
  start() { const g = this.g; document.getElementById('bossn').textContent = '超巨大客の満腹度'; this.on = true; this.st = 'come'; this.t = 0; this.y = 0; this.hp = Math.round(B.hp * (1 + CFG.day.hp * (g.day - 1))); this.eaten = 0; this.jolt = 0; this.tele = 0; this.sn = B.sneeze; this.step = 0; this.man.root.visible = true; this.man.root.scale.setScalar(S); for (const m of this.man.meshes) m.frustumCulled = false; g.crowd.clear(); g.items.list = g.items.list.filter(i => i.mode === 'hand'); g.audio.bossOn(); this.pose(1 / 60, 30); }
  spawn() { const L = this.g.crowd.list, use = new Set(L.map(c => c.i)), F = AT.map((_, i) => i).filter(i => i !== NOSE && !use.has(i)); if (!F.length) return; const i = F[(Math.random() * F.length) | 0]; L.push(new Spot(this, i, this.n++ % 5 < 3 ? 'burger' : 'fries')); }
  chomp() { this.jaw = 1; this.jolt = Math.min(1, this.jolt + .3); this.g.audio.gulp(); this.g.fx.burst(this.mouth(V).clone(), '#ffd23e', 8, 4); }
  // 1個食べさせた
  feed(c) { if (this.st === 'duel') { this.g.fin.feed(c); return; } const n = c.kind === 'nose' ? 4 : 1; this.eaten = Math.min(this.hp, this.eaten + n); if (c.kind === 'nose') { this.tele = 0; this.sn = B.sneeze; this.g.breath.refill('burger', true); this.g.ui.big('くしゃみ阻止！'); } if (this.eaten >= this.hp && this.st === 'fight') { this.st = 'full'; this.t = 0; this.tele = 0; this.g.calm = 99; this.g.slow = .7; this.g.ui.big('満腹！！'); this.g.audio.boom(); } }
  update(dt) {
    const g = this.g; if (!this.on) return; if (this.st === 'duel') { g.fin.update(dt); return; } this.t += dt; this.jolt = Math.max(0, this.jolt - dt * 2.6); this.jaw = Math.max(0, this.jaw - dt * 4); let z = B.z;
    if (this.st === 'come') {
      // 地響きが3回、そのあと正面から突っ込む
      const s = (this.t / .75) | 0; if (s > this.step && s < 4) { this.step = s; g.audio.stomp(); g.shake(.1 + s * .06); } const u = Math.max(0, Math.min(1, (this.t - 2.7) / .32)); z = 30 + (B.z - 30) * u * u; this.jaw = .5 * u; if (u >= 1) { this.st = 'fight'; this.t = 0; this.n = 0; this.pose(dt, z); this.map(); g.calm = 0; g.shake(.3); g.audio.boom(); g.audio.stomp(); for (let i = 0; i < 9; i++) g.fx.smoke(new THREE.Vector3(CX + rnd(-2.4, 2.4), rnd(.1, 3), B.z - .2), 2, 1.1); g.ui.big('超巨大客、来店！'); for (let i = 0; i < 6; i++) this.spawn(); }
    } else if (this.st === 'fight') {
      if ((this.w = (this.w || 0) - dt) < 0) { this.w = .22; if (g.crowd.list.filter(c => c.s === 'wait').length < (this.eaten > this.hp / 2 ? 9 : 7)) this.spawn(); }
      if (g.phase === 'run') { if (this.tele > 0) { if ((this.tele -= dt) <= 0) { this.sn = (this.eaten > this.hp / 2 ? .8 : 1) * B.sneeze * .92 ** (g.day - 1); this.sneeze(); } } else if ((this.sn -= dt) < 0) { this.tele = B.warn; g.crowd.list.push(new Spot(this, NOSE, 'burger', true)); g.audio.inhale(); g.ui.toast('くしゃみが来る！ 先に鼻へバーガーを食わせろ'); } }
    } else if (this.st === 'full') {
      const t = this.t; if (t < 1.7) { this.jolt = Math.min(1, t * .8); this.man.root.scale.setScalar(S * (1 + t * .06)); g.shake(t * .1); if (Math.random() < dt * 14) g.fx.smoke(new THREE.Vector3(CX + rnd(-1.8, 1.8), rnd(.2, 3), B.z - .4), 1, .7); this.jaw = Math.min(.9, t); } else { if (!this.gone) { this.gone = true; g.audio.launch(true); g.audio.boom(); g.audio.stomp(); g.shake(.3); g.freeze = .12; g.slow = 1.1; g.ui.big('完売！！'); for (let i = 0; i < 14; i++) g.fx.smoke(new THREE.Vector3(CX + rnd(-2.5, 2.5), rnd(.1, 3.2), B.z - rnd(0, 1.4)), 2, 1.5); for (let i = 0; i < 6; i++) g.fx.burst(new THREE.Vector3(CX + rnd(-2, 2), rnd(.4, 3), B.z - .6), '#ffd23e', 12, 8); for (const c of g.crowd.list) c.gone = true; } const q = t - 1.7; z = B.z + 34 * q; this.y = 17 * q * q; this.man.root.rotation.x = -q * .9; if (q > 1.6 && g.perk) { this.man.root.rotation.x = 0; this.gone = false; this.man.root.visible = false; g.crowd.clear(); this.off(); g.win(); return; } if (q > 2.4) { this.man.root.rotation.x = 0; this.gone = false; this.man.root.visible = false; this.st = 'god'; this.t = 0; this.line = 0; g.mood(5); g.crowd.clear(); return; } }
    } else if (this.st === 'god') {
      // 雲の上で、バーガー神が迎えてくれる
      const t = this.t, u = 1 - (1 - Math.min(1, Math.max(0, (t - 1) / 3.2))) ** 3, G = g.god; g.asc.shine = Math.min(1, t / 2); if (t > 1) G.pose(dt, .3, 17 - 13.1 * u + Math.max(0, t - 10.4) ** 2 * 5, 9.5, .95); if (!this.line && t > .9) { this.line = 1; g.audio.choir(); g.shake(.1); }
      if (t > 1 && Math.random() < dt * 16) g.fx.one(new THREE.Vector3(rnd(-6, 6), rnd(4, 8), rnd(2, 9)), Math.random() < .7 ? '#fffdf2' : '#ffe08a', .1, 2.6, new THREE.Vector3(rnd(-.5, .5), -1.1, rnd(-.4, .2)), 0, .95);
      for (const [n, at, s] of [[1, 3.6, '……よくぞ、ここまで焼いた'], [2, 5.9, 'その火、その油、しかと見届けた'], [3, 8.3, 'ごほうびをやろう。明日も頼むぞ']]) if (this.line === n && t > at && !(n > 1 && g.fin.ready())) { this.line++; g.ui.say('「' + s + '」'); g.audio.gong(); }
      if (t > 3) for (const i of g.items.list) if (i.mode === 'free' && !i.sg && Math.hypot(i.p.x - .3, i.p.y - 3.9, i.p.z - 9.5) < 2.3) { i.sg = 1; g.items.remove(i); g.audio.gulp(); g.fx.burst(i.p, '#ffd23e', 12, 5); if (g.pow.found('gift', 0)) { g.ui.say('「……うまい」'); g.extra++; } }
      if (t > 5.9 && g.fin.ready()) { g.asc.shine = 0; this.st = 'duel'; g.fin.intro(); return; }
      if (t > 11.6) { g.ui.say(''); G.root.visible = false; g.asc.shine = 0; this.off(); g.win(); } return;
    }
    this.pose(dt, z);
  }
  sneeze() { const g = this.g; g.pow.sneezes++; for (const c of g.crowd.list) { c.blow(); if (c.kind === 'nose') c.gone = true; } g.left -= B.pain; g.ui.toast('−' + B.pain + '秒'); g.streak = 0; this.jolt = 1; this.jaw = 1; g.shake(.3); g.audio.sneeze(); g.ui.big('ハックション！'); this.mouth(V); for (let i = 0; i < 12; i++) g.fx.one(V.clone().add(new THREE.Vector3(rnd(-.4, .4), rnd(-.2, .3), 0)), '#eef4f2', rnd(.3, .8), .8, new THREE.Vector3(rnd(-3, 3), rnd(-1, 2), rnd(-9, -4)), 0, 1); g.player.v.z = -5; }
}
