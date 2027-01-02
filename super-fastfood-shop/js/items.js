import * as THREE from 'three';
import { CFG } from './config.js';
import { lowBurger, rawGeo, foodMat } from './food.js';
import { floorAt } from './world.js';
const M = new THREE.Object3D(), C = new THREE.Color(), C2 = new THREE.Color(), rnd = (a, b) => a + Math.random() * (b - a), S = 1.2, W = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
// 肉の色は実物どおり、赤 → ピンク → 灰 → 茶。ポテトは白っぽい黄 → きつね色
const TINT = { patty: ['#f2938a', '#efb9ab', '#bda896', '#a5623a'], potato: ['#fbf4d8', '#ffe6a0', '#ffc659', '#f0a03a'] };
function grey(g) { const c = g.attributes.color, a = new Float32Array(c.array.length); let m = 0; for (let i = 0; i < c.count; i++) m = Math.max(m, c.getX(i) + c.getY(i) + c.getZ(i)); for (let i = 0; i < c.count; i++) a.fill(.35 + .65 * (c.getX(i) + c.getY(i) + c.getZ(i)) / m, i * 3, i * 3 + 3); const n = g.clone(); n.setAttribute('color', new THREE.BufferAttribute(a, 3)); return n; }

// 食材。mode：free＝物理で飛ぶ／転がる、face＝客の顔に貼り付き、hand＝店員の手元、eat＝食べられている
export class Items {
  constructor(g) {
    this.g = g; this.list = []; const m = foodMat(), D = { patty: [grey(rawGeo('patty')), .017], bun: [rawGeo('bun'), .04], potato: [rawGeo('potato'), .035], burger: [lowBurger(['patty']), .056], rare: [lowBurger(['raw']), .056] };
    this.T = {}; for (const k in D) { const im = new THREE.InstancedMesh(D[k][0], m, 70); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.setColorAt(0, C.set('#fff')); g.scene.add(im); this.T[k] = { im, r: D[k][1] * S, n: 0 }; }
  }
  add(type, p, v, o = {}) { const i = { type, p: p.clone(), v: v ? v.clone() : new THREE.Vector3(), a: new THREE.Vector3(rnd(-.3, .3), rnd(0, 6), rnd(-.3, .3)), w: new THREE.Vector3(rnd(-7, 7), rnd(-4, 4), rnd(-7, 7)), cook: 0, done: type === 'bun', mode: 'free', t: 0, s: 1, ...o }; this.list.push(i); if (this.list.length > 180) { const k = this.list.findIndex(q => q.mode === 'free' && q.still); if (k >= 0) this.list.splice(k, 1); } return i; }
  remove(i) { i.gone = true; const k = this.list.indexOf(i); if (k >= 0) this.list.splice(k, 1); }
  // 火や油を当てる。焼き上がったら true
  heat(i, dt) { if (i.done) return false; i.cook += dt / CFG.cook[i.type === 'potato' ? 'potato' : 'patty']; if (i.cook < 1) return false; i.cook = 1; i.done = true; if (i.type === 'rare') i.type = 'burger'; i.way = i.mode === 'face' ? 'face' : i.still ? 'rest' : 'air'; return true; }
  update(dt) {
    const g = this.g, R = CFG.room, L = this.list; for (const i of [...L]) {
      if (i.gone || i.mode !== 'free') continue; i.t += dt; if (i.still) { if (i.floor && i.t > 9) this.remove(i); continue; }
      const p = i.p, v = i.v, r = this.T[i.type].r; v.y -= CFG.throw.g * dt; const oy = p.y; p.addScaledVector(v, dt);
      // 狙った相手が動いたぶんだけ、飛んでいる物も一緒にずらす（動く顔にもちゃんと届く）
      if (i.to && !['eat', 'fly', 'leave'].includes(i.to.s) && !i.to.gone && i.t < 1.2) { const h = i.to.head; if (i.hp) p.add(W.copy(h).sub(i.hp)); (i.hp = i.hp || new THREE.Vector3()).copy(h); } i.a.addScaledVector(i.w, dt);
      if (i.hot !== false && g.crowd.catch(i)) continue;
      if (g.asc.prog < 2.2 && Math.abs(p.x) > R.x1 - r) { p.x = Math.sign(p.x) * (R.x1 - r); v.x *= -.4; } if (p.z < R.z0 + r || p.z > R.z1 - r && g.asc.prog < 2.8 && !g.boss.on) { p.z = p.z < 0 ? R.z0 + r : R.z1 - r; v.z *= -.4; } if (p.y > R.h - r && g.asc.prog < 1.8) { p.y = R.h - r; v.y *= -.3; }
      if (p.y < -12) { this.remove(i); continue; } const f = Math.abs(p.x) > R.x1 || p.z > R.z1 ? (g.asc.prog > 2.8 ? -99 : 0) : floorAt(g.obst, p.x, p.z, 0); if (p.y - r < f && oy - r >= f - .12) { p.y = f + r; if (f > .95 && p.z > -.2) p.z = Math.max(.4 - .26 * g.asc.k, Math.min(.4 + .24 * g.asc.k, p.z)); if (v.y < -1.6) { v.y *= -.16; v.x *= .1; v.z *= .1; i.w.multiplyScalar(.3); g.audio.thud(.4); } else { i.still = true; i.floor = f < .5; i.t = 0; i.a.x = i.a.z = 0; v.set(0, 0, 0); if (i.floor && !i.lost) { i.lost = true; g.stats.waste++; } } } else if (p.y - r < f) { v.z *= -.3; v.x *= -.3; p.z += v.z * dt * 2; if (p.y < .3) p.y = r; }
    }
  }
  put(i, x, y, z, q, s) { const T = this.T[i.type], n = T.n; if (n >= 70) return; T.n++; M.position.set(x, y, z); M.quaternion.copy(q); M.scale.setScalar(s); M.updateMatrix(); T.im.setMatrixAt(n, M.matrix); const c = TINT[i.type]; if (c) { const u = i.cook * 3, k = Math.min(2, u | 0); C.set(c[k]).lerp(C2.set(c[k + 1]), u - k); } else C.set('#fff'); T.im.setColorAt(n, C); }
  draw() { for (const k in this.T) this.T[k].n = 0; if (!this.g.hid) for (const i of this.list) { if (i.q) Q.copy(i.q); else Q.setFromEuler(E.set(i.a.x, i.a.y, i.a.z)); this.put(i, i.p.x, i.p.y, i.p.z, Q, S * i.s); } for (const k in this.T) { const T = this.T[k]; T.im.count = T.n; T.im.instanceMatrix.needsUpdate = true; T.im.instanceColor.needsUpdate = true; } }
}
