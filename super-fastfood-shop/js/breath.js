import * as THREE from 'three';
import { CFG } from './config.js';
import { LIGHT, U, mat } from './gfx.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a), N = 340, D = 150;
// 口からの火。根元は細く青白く、先へ行くほど太く、黄 → 橙 → 暗い赤になって渦を巻きながら上へ流れる
class Flame {
  constructor(scene) {
    this.P = new Float32Array(N * 3); this.A = new Float32Array(N * 3); this.p = Array.from({ length: N }, () => ({ t: 9, T: 1, v: new THREE.Vector3(), x: new THREE.Vector3() })); this.i = 0; const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('a', new THREE.BufferAttribute(this.A, 3));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { h: { value: 700 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 a;varying vec2 v;uniform float h;void main(){v=a.xz;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(${LIGHT ? '150.' : '260.'},a.y*h/-p.z);if(a.x>=1.)gl_Position=vec4(9.);}`,
      fragmentShader: `varying vec2 v;float n(vec2 p){return sin(p.x*7.+v.y*9.)*sin(p.y*6.-v.y*5.+p.x*3.);}
void main(){vec2 p=gl_PointCoord*2.-1.;float s=sin(v.y*6.),c=cos(v.y*6.);p=mat2(c,-s,s,c)*p;float r=length(p)+.22*n(p*1.3)+.1*n(p*2.9);float m=smoothstep(1.,.15,r);if(m<.01)discard;float k=v.x+(1.-m)*.35;
${''}vec3 col=mix(vec3(.75,.85,1.),vec3(1.,.93,.55),smoothstep(0.,.1,k));col=mix(col,vec3(1.,.55,.08),smoothstep(.18,.5,k));col=mix(col,vec3(.75,.13,.02),smoothstep(.5,.85,k));col=mix(col,vec3(.1,.07,.06),smoothstep(.85,1.15,k));
float o=m*(1.-smoothstep(.6,1.,v.x));${LIGHT ? 'gl_FragColor=vec4(col*o*.95,o*mix(.45,.8,v.x));' : 'col=pow(col,vec3(1.75))*vec3(1.,1.08,.9)*mix(3.4,1.5,smoothstep(.1,.8,k));gl_FragColor=vec4(col*o,o*mix(.3,.8,v.x));'}}` })); this.m.frustumCulled = false; this.m.renderOrder = 5; scene.add(this.m);
  }
  emit(o, d, n, w = 1) { for (let k = 0; k < n; k++) { const q = this.p[this.i++ % N]; q.t = 0; q.T = rnd(.34, .52); q.s = Math.random(); q.x.copy(o).addScaledVector(d, rnd(0, .2)); q.v.copy(d).multiplyScalar(rnd(9.5, 13)); q.v.x += rnd(-.95, .95) * w; q.v.y += rnd(-.8, .95) * w; q.v.z += rnd(-.95, .95) * w; } }
  update(dt) { this.p.forEach((q, i) => { if (q.t < q.T) { q.t += dt; q.v.multiplyScalar(1 - dt * 1.1); q.v.y += dt * 4.5; q.x.addScaledVector(q.v, dt); } const u = Math.min(1, q.t / q.T); this.P[i * 3] = q.x.x; this.P[i * 3 + 1] = q.x.y; this.P[i * 3 + 2] = q.x.z; this.A[i * 3] = u; this.A[i * 3 + 1] = .07 + u * .85; this.A[i * 3 + 2] = q.s || 0; }); this.g.attributes.position.needsUpdate = this.g.attributes.a.needsUpdate = true; }
}
// 目からの油。左右の目から出る細い金色の2本の筋
class Oil {
  constructor(scene) { const g = new THREE.CapsuleGeometry(.013, .13, 2, 6); g.rotateX(Math.PI / 2); this.m = new THREE.InstancedMesh(g, mat({ color: '#e5a31c', emissive: '#7a4a00', roughness: .1, transparent: true, opacity: .86 }), D); this.m.frustumCulled = false; scene.add(this.m); this.p = Array.from({ length: D }, () => ({ t: 9, x: new THREE.Vector3(), v: new THREE.Vector3() })); this.i = 0; this.o = new THREE.Object3D(); }
  emit(o, d, dt) { const q = this.p[this.i++ % D]; q.t = 0; q.x.copy(o).addScaledVector(d, rnd(0, .2)); q.v.copy(d).multiplyScalar(13); q.v.y += .55; q.v.x += rnd(-.05, .05); q.v.y += rnd(-.05, .05); }
  update(dt) { let n = 0; for (const q of this.p) { if (q.t > .46) continue; q.t += dt; q.v.y -= 3 * dt; q.x.addScaledVector(q.v, dt); const o = this.o; o.position.copy(q.x); o.lookAt(W.copy(q.x).add(q.v)); o.scale.setScalar(q.t > .36 ? Math.max(.1, (.46 - q.t) * 10) : 1); o.updateMatrix(); this.m.setMatrixAt(n++, o.matrix); } this.m.count = n; this.m.instanceMatrix.needsUpdate = true; }
}
// 火と油の残量・届く範囲・当たり判定
export class Breath {
  constructor(g) { this.g = g; this.flame = new Flame(g.scene); this.oilfx = new Oil(g.scene); this.light = new THREE.PointLight('#ff9a3c', 0, 7, 1.5); 
    // ポテトビーム：芯と外側の光の2重の筒
    this.beam = new THREE.Group(); for (const [r, c, o] of [[.045, '#fff6c8', 1], [.13, '#ffb81f', .5]]) { const q = new THREE.CylinderGeometry(r, r * 1.5, 1, 12, 1, true); q.rotateX(Math.PI / 2); q.translate(0, 0, .5); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: 2, toneMapped: false })); m.renderOrder = 4; this.beam.add(m); } g.scene.add(this.beam); this.reset(); }
  reset() { this.flame.p.forEach(q => { q.t = 9; }); this.oilfx.p.forEach(q => { q.t = 9; }); this.flame.update(0); this.oilfx.update(0); this.beam.visible = false; for (const k of ['fire', 'oil']) this[k] = { gas: 1, on: false, t: 0, rest: 0, dry: false, one: 0 }; }
  refill(order, critic) { const r = CFG.refill[order]; ['fire', 'oil'].forEach((k, i) => { this[k].gas = Math.min(1, this[k].gas + r[i] / (1 + CFG.refill.less * (this.g.level - 1)) + (critic ? CFG.refill.critic : 0)); }); }
  gauge(k, want, dt) { const s = this[k], c = CFG[k]; if (!want || s.gas > .22) s.dry = false; s.on = want && !s.dry && s.gas > 0; if (s.on) { s.t += dt; s.rest = c.wait; s.gas -= dt / c.full * 1.25 ** (this.g.bad.drain || 0) * .58 ** (this.g.mod.lungs || 0) * (this.g.perk === 'god' ? .5 : 1) * (this.g.evo.steam && this.g.streak >= 5 ? 0 : 1); if (s.gas <= 0) { s.gas = 0; s.dry = true; this.g.audio.no(); } } else { s.t = 0; s.one = 0; if ((s.rest -= dt) < 0) s.gas = Math.min(1, s.gas + dt / c.back * (1 + 2.4 * (this.g.mod.ear || 0))); } this.g.audio.jet(k, s.on); return s.on ? Math.min(c.len, s.t * c.grow) : 0; }
  update(dt, pl, I) {
    const g = this.g, E = g.evo, w = 1 + (g.mod.giant || 0) * .75, F = this.gauge('fire', I.fire, dt), O = this.gauge('oil', I.oil, dt); pl.jets();
    if (F) { const d = V.copy(I.aim).sub(pl.mouth).normalize().clone(); this.flame.emit(pl.mouth, d, LIGHT ? 6 : 9, w); this.hit('fire', pl.mouth, d, F, .22 * w, .1 * w, dt); g.shake(.012); if (Math.random() < .3) g.fx.one(W.copy(pl.mouth).addScaledVector(d, rnd(1, F)).clone(), '#ffb347', .035, .5, new THREE.Vector3(rnd(-1, 1), rnd(.5, 2), rnd(-1, 1)), 1, 1); }
    // 火竜店員：首をうねらせ、狙いの左右までなぎ払う
    this.sweep = E.dragon && (F || O) ? Math.sin(g.time * 9) * .5 : 0; if (this.sweep) { const d = V.copy(I.aim).sub(pl.mouth).normalize().clone().applyAxisAngle(W.set(0, 1, 0), this.sweep); if (F) { this.flame.emit(pl.mouth, d, 5, w); this.hit('fire', pl.mouth, d, F * 1.4, .34 * w, .13 * w, dt * 1.6); } else { this.oilfx.emit(pl.mouth, d); this.hit('oil', pl.mouth, d, O * 1.4, .34 * w, .1 * w, dt * 1.6); } }
    this.beam.visible = !!(O && E.beam); if (this.beam.visible) { V.copy(pl.eyes[0]).add(pl.eyes[1]).multiplyScalar(.5); this.beam.position.copy(V); this.beam.lookAt(I.aim); const L = Math.min(11, this.oil.t * 30), p = 1 + Math.sin(g.time * 50) * .14; this.beam.scale.set(p * w, p * w, L); g.shake(.02); if (Math.random() < .5) g.fx.one(I.aim.clone(), '#ffd76a', .05, .4, new THREE.Vector3(rnd(-3, 3), rnd(0, 4), rnd(-3, 1)), 6, 1); this.hit('oil', pl.mouth, V.copy(I.aim).sub(pl.mouth).normalize().clone(), L, .4 * w, .05, dt * 2); }
    if (O) { for (const e of pl.eyes) { const d = V.copy(I.aim).sub(e).normalize().clone(); this.oilfx.emit(e, d); this.oilfx.emit(e, d); } const d = V.copy(I.aim).sub(pl.mouth).normalize().clone(); this.hit('oil', pl.mouth, d, O, .26 * w, .05 * w, dt); }
    this.light.intensity += ((F ? rnd(9, 16) : 0) - this.light.intensity) * Math.min(1, dt * 20); if (F) this.light.position.copy(pl.mouth).addScaledVector(V.copy(I.aim).sub(pl.mouth).normalize(), 1.1); U.fireP.value.copy(this.light.position); U.fireC.value.setRGB(1, .46, .14).multiplyScalar(this.light.intensity * .16); this.peck(dt, pl); this.flame.update(dt); this.oilfx.update(dt);
  }
  // 伸びた首が、顔の上の生の材料を勝手に焼いて回る
  peck(dt, pl) {
    const g = this.g, n = g.mod.neck || 0; if (!n || g.phase !== 'run') return; this.pt = (this.pt || 0) - dt; if (this.pc) { const c = this.pc; if (c.gone || !c.stuck.some(i => !i.done) || (this.pk -= dt) < 0) { this.pc = null; return; } const raw = c.stuck.find(i => !i.done), d = V.copy(c.head).sub(pl.mouth).normalize().clone(); if (raw.type === 'potato') for (const e of pl.eyes) this.oilfx.emit(e, d); else this.flame.emit(pl.mouth, d, 3); if (g.items.heat(raw, dt)) { g.cooked(raw, raw.type === 'potato' ? 'oil' : 'fire', 1); c.check(); } return; }
    if (this.pt < 0) { const c = g.crowd.list.find(c => c !== g.target && (c.s === 'wait' || c.s === 'come') && c.stuck.some(i => !i.done)); if (c) { this.pc = c; this.pk = .5; this.pt = .75 / n; } }
  }
  hit(k, o, d, L, r0, r1, dt) {
    const g = this.g, near = p => { const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, a = x * d.x + y * d.y + z * d.z; if (a < 0 || a > L) return false; return x * x + y * y + z * z - a * a < (r0 + a * r1) ** 2; };
    for (const i of [...g.items.list]) { if (i.done || i.mode === 'hand' || (i.type === 'potato') !== (k === 'oil') && !(k === 'oil' && g.evo.beam) || !near(i.p)) continue; if (g.items.heat(i, dt)) { this[k].one++; g.cooked(i, k, this[k].one); } }
    for (const c of g.crowd.list) if (near(c.head) && c.s !== 'leave' && c.s !== 'fly') { if (k === 'fire' && c.back && (c.ph = (c.ph || 0) + dt) > .8 && c.prop) { c.prop.removeFromParent(); c.back = false; g.fx.burst(c.head, '#ff9a3c', 14, 6); g.fx.smoke(c.head, 4, .5); g.audio.pop(); g.audio.boom(); c.hit = 1.4; g.ui.pop(c.head.clone().setY(c.h + .3), '熱っ！', 'angry'); g.pow.found('phone'); } if (k === 'fire') c.soot += dt * (c.stuck.length ? 1.1 : .5); c.hit = Math.max(c.hit, .22); const t = k === 'fire' ? g.mod.bread && 'bun' : g.mod.fries && 'potato'; if (t && c.wants(t) && (c.bt += dt) > .09) { c.bt = 0; c.take(g.items.add(t, c.head, null)); } if (c.stuck.length) c.check(); }
  }
}
