import * as THREE from 'three';
import { CFG } from './config.js';
import { MODS, EVOS, TIPS, ENDS } from './mods.js';
import { Person } from './people.js';
import { foodMesh } from './food.js';
const V = new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a), ok = c => (c.s === 'wait' || c.s === 'come' && c.p.z < 4.5) && !c.back;
// 図鑑：見つけた改造・進化・小ネタを、ブラウザに残す
export class Book {
  constructor() { this.d = { mods: [], evos: [], tips: [], ends: [] }; try { Object.assign(this.d, JSON.parse(localStorage.getItem('sffs-book') || '{}')); } catch { } }
  add(k, id) { if (this.d[k].includes(id)) return false; this.d[k].push(id); try { localStorage.setItem('sffs-book', JSON.stringify(this.d)); } catch { } return true; }
  count(k) { return this.d[k].length; }
  html() { const S = [['結末', 'ends', ENDS, e => e.text, e => e.hint], ['合体進化', 'evos', EVOS, e => e.text], ['小ネタ', 'tips', TIPS, e => '見つけた！', e => e.hint], ['改造', 'mods', MODS, e => e.text]]; return S.map(([t, k, D, f, h]) => `<h3>${t}<small>${this.count(k)} / ${Object.keys(D).length}</small></h3>${k === 'ends' ? '<p>体の5枠を全部進化で埋める。または進化を8つとも見つけて3日目以降に閉店まで行く。すると、神が本気になる。</p>' : ''}<ul>${Object.keys(D).map(i => { const on = this.d[k].includes(i), e = D[i]; return `<li class="${on ? 'on' : ''}"><b>${on ? (Array.isArray(e.name) ? e.name[0] : e.name) : '？？？'}</b><span>${on ? f(e) : h ? h(e) : 'まだ見ぬ姿'}</span></li>`; }).join('')}</ul>`).join(''); }
}
// 勝手に働く改造と、小ネタの判定
export class Powers {
  constructor(g) {
    this.g = g; this.clones = [0, 1, 2, 3].map(i => { const m = new Person('staff', 1); m.root.visible = false; g.scene.add(m.root); return { m, x: [-1.5, 1.5, -2.9, 2.9][i], t: 0, shot: 0, face: 0 }; });
    const tm = new THREE.MeshLambertMaterial({ color: '#d8606a' }); this.tongues = [0, 1, 2].map(() => { const q = new THREE.CylinderGeometry(.045, .03, 1, 8); q.rotateX(Math.PI / 2); q.translate(0, 0, .5); const m = new THREE.Mesh(q, tm); m.visible = false; g.scene.add(m); return { m, t: 0, c: null }; }); this.reset();
  }
  reset() { this.tt = 1; this.vt = 5; this.idle = 0; this.heat = {}; this.sneezes = 0; this.offer = 0; this.clones.forEach((c, i) => { c.t = 1 + i * .5; }); this.tongues.forEach(t => { t.t = 0; t.m.visible = false; }); }
  live(skip) { return this.g.crowd.list.filter(c => ok(c) && c !== skip); }
  // 貼った材料が隣にもはみ出す
  splash(c, i) { const g = this.g, n = g.mod.hands || 0; if (!n || i.spl) return; const L = this.live(c).filter(o => o.wants(i.type) && o.head.distanceTo(c.head) < 1.75).sort((a, b) => a.head.distanceToSquared(c.head) - b.head.distanceToSquared(c.head)); for (const o of L.slice(0, n)) o.take(g.items.add(i.type, o.head, null, { cook: i.cook, done: i.done, way: i.way, spl: true })); }
  // 完成品を投げる
  throwDone(from, c) { const g = this.g, T = CFG.throw; for (const t of c.order === 'fries' ? ['potato'] : ['patty', 'bun']) if (c.wants(t)) { const k = Math.max(.1, V.copy(c.head).sub(from).length() / T.speed), v = V.copy(c.head).sub(from).divideScalar(k).clone(); v.y += T.g * k / 2; const i = g.items.add(t, from, v, { cook: 1, done: true, way: 'air' }); i.to = c; } }
  update(dt) {
    const g = this.g, M = g.mod, E = g.evo, run = g.phase === 'run' && !(g.calm > 0) && !g.pend, p = g.player;
    // 分身
    const n = E.army ? 4 : M.clone || 0; this.clones.forEach((c, i) => { const on = i < n; c.m.root.visible = on && !g.hid; if (!on) return; c.shot = Math.max(0, c.shot - dt * 6); const x = Math.max(-4.3, Math.min(4.3, p.pos.x + c.x)); c.m.root.position.set(x, 0, -.95 + (i > 1 ? -.3 : 0)); if (run && (c.t -= dt) < 0) { const L = this.live(g.target).filter(o => o.next()), o = L[(Math.random() * L.length) | 0]; if (o) { c.t = 2.6; c.shot = 1; c.face = Math.atan2(o.head.x - x, o.head.z + .95); this.throwDone(V.set(x, 1.5, -.6).clone(), o); g.audio.shot(); } } c.m.root.rotation.y += (c.face - c.m.root.rotation.y) * Math.min(1, dt * 12); c.m.pose(dt, 'clerk', 0, { speed: 0, shot: c.shot, gas: 1, up: 0 }); });
    // 舌
    if (M.tongue && run && (this.tt -= dt) < 0) { const L = this.live(g.target).filter(o => o.stuck.length || o.next()); if (L.length) { this.tt = 1.7 / M.tongue; for (const t of this.tongues.slice(0, E.chame ? 3 : 1)) { const c = L.splice((Math.random() * L.length) | 0, 1)[0]; if (!c) break; t.c = c; t.t = .3; t.hit = false; } g.audio.lick(); } }
    for (const t of this.tongues) { t.m.visible = t.t > 0 && !g.hid; if (t.t <= 0) continue; t.t -= dt; const c = t.c, u = Math.sin(Math.min(1, (.3 - t.t) / .3) * Math.PI); t.m.position.copy(p.mouth); t.m.lookAt(c.head); t.m.scale.set(1, 1, Math.max(.05, p.mouth.distanceTo(c.head) * u)); if (!t.hit && u > .93) { t.hit = true; if (ok(c)) { for (const i of [...c.stuck]) if (!i.done) g.items.heat(i, 9); const k = c.next(); if (k && c.wants(k)) c.take(g.items.add(k, c.head, null, { cook: 1, done: true, way: 'air' })); else c.check(); } } }
    // 大声
    if (M.voice && run && (this.vt -= dt) < 0) { const L = this.live().filter(c => c.next()); if (L.length > 2) { this.vt = 11 / M.voice; g.ui.big('いらっしゃいませえええ！'); g.audio.shout(); g.shake(.2); for (const c of L) { const k = c.next(); if (k && c.wants(k)) c.take(g.items.add(k, c.head, null, { spl: true })); c.hit = 1.2; } } }
    this.tips(dt, run);
  }
  // 小ネタを見つけた
  found(id, bonus = 5) { const g = this.g, first = g.book.add('tips', id); if (this.heat['done' + id]) return false; this.heat['done' + id] = 1; if (first) { g.ui.find(TIPS[id].name, g.book.count('tips'), Object.keys(TIPS).length); g.audio.evolve(); } if (bonus && g.phase === 'run') g.left = Math.min(CFG.time.max, g.left + bonus); return true; }
  near(o, d, L, x, y, z, r) { const a = (x - o.x) * d.x + (y - o.y) * d.y + (z - o.z) * d.z; if (a < 0 || a > L) return false; return (x - o.x - d.x * a) ** 2 + (y - o.y - d.y * a) ** 2 + (z - o.z - d.z * a) ** 2 < r * r; }
  tips(dt, run) {
    const g = this.g, p = g.player, H = this.heat, b = g.breath, hot = (k, on, t) => { H[k] = on ? (H[k] || 0) + dt : Math.max(0, (H[k] || 0) - dt); return H[k] > t; };
    const f = b.fire.on, d = V.copy(g.input.aim).sub(p.mouth).normalize().clone(), K = g.asc.k, at = (x, y, z, r) => f && this.near(p.mouth, d, 6 * K, x * K, y * K, .4 + (z - .4) * K, r * K);
    if (hot('g', at(-3.32, 1.2, .4, .6) || at(3.32, 1.25, .4, .6), .9) && this.found('grill', 0)) { const x = g.input.aim.x > 0 ? 3.32 : -3.32; for (let i = 0; i < 9; i++) g.items.add('patty', V.set(x * K, 1.4 * K, .4), new THREE.Vector3(rnd(-4, 4), rnd(3, 7), rnd(-1, 6)), { cook: 1, done: true, lost: true }); g.audio.boom(); g.shake(.25); g.fx.smoke(V.set(x * K, 1.4 * K, .4).clone(), 6, .8); g.ui.big('店長「使うな！！」'); }
    if (hot('r', at(-1.95, 1.2, .4, .42) || at(1.95, 1.2, .4, .42), .9) && this.found('reg', 8)) { const x = g.input.aim.x > 0 ? 1.95 : -1.95; for (let i = 0; i < 5; i++) g.fx.burst(V.set(x * K, 1.3 * K, .4).clone(), '#ffd23e', 14, 5); g.audio.jackpot(); }
    if (g.stats.afro >= 5 && !g.fro && this.found('afro')) { g.fro = true; g.ui.big('アフロ、大流行'); }
    if (g.stats.served >= 77) this.found('lucky', 15) && (g.ui.big('祝！ 77人目！'), g.audio.jackpot()); if (g.stats.served >= 108) this.found('bell', 15) && (g.ui.big('ゴーーーン'), g.audio.gong());
    if (this.sneezes >= 3) this.found('hay', 0); this.idle = g.phase === 'ready' && document.body.classList.contains('play') ? this.idle + dt : 0; if (this.idle > 14 && this.found('lazy', 0)) { g.ui.big('店長「働け」'); g.audio.stomp(); }
    if (g.eve && g.phase === 'run') this.found('eve', 5);
    for (const i of g.items.list) if (i.mode === 'free' && !i.still && !i.lost) { const q = i.p; if (!i.sg && Math.hypot(q.x, q.y - 2.86 * K, q.z - .4 - 5.6 * K) < .85 * K) { i.sg = 1; if (++this.offer === 5 && this.found('sign', 10)) { g.ui.big('看板「ごちそうさま」'); g.audio.gulp(); for (let k = 0; k < 4; k++) g.fx.burst(V.set(0, 2.7, 5.4).clone(), '#ffd23e', 12, 5); } } if (Math.abs(q.x) > 6.5 * K - .25 && q.y > 1.3 * K && q.y < 2.8 * K && (Math.abs(q.z - .4 - 2 * K) < .6 * K || Math.abs(q.z - .4 - 4.7 * K) < .6 * K)) { i.still = true; i.floor = false; i.lost = true; i.a.set(0, 0, Math.PI / 2); g.audio.splat(); this.found('poster', 3); } }
  }
}
export function burgerHead() { const m = foodMesh(['bun', 'patty', 'cheese'].map(t => ({ t, c: 1 })), true); m.scale.setScalar(2.3); return m; }
