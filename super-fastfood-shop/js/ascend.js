import * as THREE from 'three';
import { CFG } from './config.js';
import { mergeStatic, U as UN } from './gfx.js';
const R = CFG.room, rnd = (a, b) => a + Math.random() * (b - a), V = new THREE.Vector3(), O = new THREE.Object3D(), C = new THREE.Color(), sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// 客をさばくほど、店の壁・天井・床が1枚ずつはがれて空へ昇り、最後は店ごと雲の上に出る。
// prog は進み具合（朝0〜1、昼1〜2、夕方2〜3、夜3〜4）。部品ごとの th を超えたら、その部品がはがれる
export class Ascend {
  constructor(g, shop) {
    this.g = g; this.S = shop; this.bits = shop.pieces.map((q, i) => i < 2 ? null : Object.assign(this.piece({ p: q.c, d: q.d, th: q.th, hover: q.hover }), { i })).filter(Boolean); this.Mx = new THREE.Matrix4(); this.My = new THREE.Matrix4();
    this.sets = []; this.groups = []; this.skip = []; this.prog = 0; this.shine = 0; this.h = 0; this.k = 1; this.R0 = { ...R };
    // 空：上と下の色と、星
    this.U = { top: { value: new THREE.Color('#5fa6d8') }, bot: { value: new THREE.Color('#dfeaf0') }, st: { value: 0 }, t: { value: 0 } }; const dome = this.dome = new THREE.Mesh(new THREE.SphereGeometry(52, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.U, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform vec3 top,bot;uniform float st,t;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
void main(){float y=clamp(v.y*1.5+.12,0.,1.);vec3 c=mix(bot,top,pow(y,.7));vec3 q=normalize(v)*62.,i=floor(q),f=fract(q)-.5;float r=h(i);if(r>.982){float d=length(f-(vec3(h(i+1.),h(i+2.),h(i+3.))-.5)*.5);c+=vec3(1.,.95,.85)*smoothstep(.17,.0,d)*st*(.65+.35*sin(t*3.+r*900.))*smoothstep(-.05,.25,v.y);}gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); dome.renderOrder = 3; dome.position.set(0, 0, 0); g.scene.add(dome); this.skip.push(dome);
    // 雲。店が昇ると上から下へ流れ、最後は足もとの雲海になる
    const N = this.N = 130, P = this.P = new Float32Array(N * 3), S = new Float32Array(N); this.cl = Array.from({ length: N }, (_, i) => { const a = i * 2.4, r = 13 + Math.sqrt(i / N) * 30; S[i] = rnd(5, 11); return [Math.cos(a) * r, rnd(-8.5, -4.6) - (r > 30 ? 0 : 1), 3 + Math.sin(a) * r, rnd(0, 46)]; }); const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(P, 3)); cg.setAttribute('s', new THREE.BufferAttribute(S, 1)); this.CU = { c: { value: new THREE.Color('#fff') }, a: { value: 0 }, h: { value: 700 } };
    this.clouds = new THREE.Points(cg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.CU, vertexShader: 'attribute float s;uniform float h;varying float k;void main(){k=s;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(420.,s*h/-p.z);}', fragmentShader: `uniform vec3 c;uniform float a;varying float k;float n(vec2 p){return sin(p.x*5.+k*7.)*sin(p.y*4.-k*3.)*.5+sin(p.x*9.-k)*sin(p.y*8.+k*2.)*.25;}
void main(){vec2 p=gl_PointCoord*2.-1.;p.y*=1.7;float r=length(p)+.3*n(p);float m=smoothstep(1.,.25,r);if(m<.02)discard;gl_FragColor=vec4(c*(1.-.22*smoothstep(-.4,.9,p.y)),m*a*.8);
#include <colorspace_fragment>
}` })); this.clouds.frustumCulled = false; this.clouds.renderOrder = 1; this.clouds.visible = false; g.scene.add(this.clouds); this.skip.push(this.clouds);
    // 夜、客が歩いて来るための飛び石
    this.stones = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, .16, 1.1), new THREE.MeshLambertMaterial({ color: '#cfc5b0' }), 10); this.stones.visible = false; this.stones.frustumCulled = false; g.scene.add(this.stones); this.skip.push(this.stones);
    this.city = new THREE.Group(); g.scene.add(this.city); this.skip.push(this.city);
  }
  // 同じ形のパネルをまとめて描く。list の p＝元の位置、d＝はがれる向き、th＝はがれる時期
  panels(size, mat, list, uv) { const q = new THREE.BoxGeometry(...size); if (uv) { const a = q.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * uv[0], a.getY(i) * uv[1]); } const m = new THREE.InstancedMesh(q, mat, list.length); m.frustumCulled = false; m.receiveShadow = true; this.g.scene.add(m); this.skip.push(m); this.sets.push({ m, L: list.map(i => this.piece(i)) }); }
  piece(i) { return { p: new THREE.Vector3(...i.p), d: new THREE.Vector3(...i.d), th: i.th, t: -1, up: rnd(.5, 1.15), w: new THREE.Vector3(rnd(-1.3, 1.3), rnd(-1, 1), rnd(-1.3, 1.3)), hover: i.hover }; }
  // 残りの部品（ポスター・照明・机・窓枠・看板の模型）を、場所ごとの塊に分ける。街は別にまとめる
  gather(cy) {
    const g = this.g, B = new THREE.Box3(), S = new THREE.Vector3(), K = new Map(); g.scene.updateMatrixWorld(true); this.cy = cy;
    for (const o of [...g.scene.children]) { if (o === cy || this.skip.includes(o) || o.isLight || !(o.isMesh || o.isGroup)) continue; B.setFromObject(o); if (B.isEmpty()) continue; const c = B.getCenter(new THREE.Vector3()); B.getSize(S); if (S.x > 40 || c.z > 9.5) { this.city.attach(o); continue; } let k, th, d, hover = 0; const s = Math.sign(c.x);
      if (c.y > 2.25 && c.z > -3.6) { k = 'h' + Math.round(c.x / 1.5) + '_' + Math.round(c.z / 2.4); th = c.z < 0 ? 2.5 : Math.abs(c.x) < 2.4 ? 2.7 : 1.3 + Math.abs(c.z) * .08; d = [0, 1, .2]; if (c.z > 7.6) { k = 'f' + Math.round(c.x / 2.2); th = 2.6; d = [s * .2, .3, 1]; } } else if (c.z < 1.4) continue; else if (Math.abs(c.x) > 6.2 && c.y > 1.1) { k = 'p' + s + Math.round(c.z / 2.6); th = c.z < 4 ? .55 : 1.1; d = [-s * .3, .2, 0]; } else if (c.z > 7.6) { k = 'f' + Math.round(c.x / 2.2); th = 2.6 + Math.abs(c.x) * .06; d = [s * .2, .1, 1]; } else if (Math.abs(c.x) > 3.4) { k = 't' + s + (c.z > 5.1 ? 1 : 0); th = 2.75 + (c.z > 5.1 ? 0 : .3); d = [s * .5, 0, .2]; hover = 1; } else continue;
      if (!K.has(k)) K.set(k, { L: [], th: th + rnd(0, .25), d, hover }); K.get(k).L.push(o); }
    for (const q of K.values()) { B.makeEmpty(); q.L.forEach(o => B.expandByObject(o)); const c = B.getCenter(new THREE.Vector3()), G = new THREE.Group(); G.position.copy(c); g.scene.add(G); G.updateMatrixWorld(true); q.L.forEach(o => G.attach(o)); mergeStatic(G); this.skip.push(G); this.groups.push(Object.assign(this.piece({ p: c.toArray(), d: q.d, th: q.th, hover: q.hover }), { G })); }
    mergeStatic(this.city); this.draw(true);
  }
  // 店を体の大きさに合わせて育てる。カウンターの中心 (0, 0, .4) を基準に、壁も天井も設備も k 倍
  grow(k) {
    if (Math.abs(k - this.k) < 1e-4) return; this.k = k; UN.k.value = k; const g = this.g, o = this.R0, z = v => .4 + (v - .4) * k; R.x0 = o.x0 * k; R.x1 = o.x1 * k; R.h = o.h * k; R.z0 = z(o.z0); R.z1 = z(o.z1);
    for (const m of g.shop) { m.matrix.makeScale(k, k, k).setPosition(0, 0, .4 * (1 - k)); m.matrixWorldNeedsUpdate = true; } g.obst.forEach((q, i) => { const b = (this.o0 ||= g.obst.map(e => ({ ...e })))[i]; q.x0 = b.x0 * k; q.x1 = b.x1 * k; q.z0 = z(b.z0); q.z1 = z(b.z1); q.top = b.top * k; }); this.draw(true);
  }
  size(out) { const k = this.k; if (k !== 1) { out.position.set(out.position.x * k, out.position.y * k, .4 + (out.position.z - .4) * k); out.scale.multiplyScalar(k); } }
  reset() { this.prog = 0; this.h = 0; this.shine = 0; for (const p of this.all()) p.t = -1; this.city.visible = this.cy.visible = true; this.draw(true); }
  *all() { for (const s of this.sets) yield* s.L; yield* this.groups; yield* this.bits; }
  tint(a, b, st, k) { this.U.top.value.lerp(C.set(a), k); this.U.bot.value.lerp(C.set(b), k); this.U.st.value += (st - this.U.st.value) * k; this.CU.c.value.lerp(C.set(b).lerp(V2, .45), k); }
  update(dt) {
    const g = this.g, w = g.fin?.home ? 0 : g.boss.on || g.won ? 4 : g.w + Math.min(1, g.goal ? g.got / g.goal : 0), was = this.prog; this.prog = g.phase === 'ready' ? 0 : Math.max(this.prog, Math.min(4, w)); this.U.t.value += dt; let n = 0; for (const p of this.all()) { if (p.t < 0 && this.prog > p.th) { p.t = 0; if (n++ < 2 && g.phase === 'run') { g.audio.crack(); g.fx.smoke(p.p.clone(), 1, .5); g.shake(.03); } } if (p.t >= 0) p.t += dt; }
    this.h += (sm(2.35, 3.5, this.prog) - this.h) * Math.min(1, dt * .55); this.draw();
  }
  at(p, out) { const t = p.t; if (t < 0) { out.position.copy(p.p); out.rotation.set(0, 0, 0); out.scale.setScalar(1); return; } const T = this.U.t.value; if (p.hover) { const u = sm(0, 5, t); out.position.set(p.p.x + p.d.x * u * 2.4, p.p.y + u * (1.3 + p.up) + Math.sin(T * .8 + p.p.x) * .2 * u, p.p.z + p.d.z * u); out.rotation.set(p.w.x * .3 * u, p.w.y * T * .16 * u, p.w.z * .3 * u); out.scale.setScalar(1); return; }
    const q = t * t; out.position.set(p.p.x + p.d.x * (.5 * t + .25 * q), p.p.y + p.d.y * .3 * t + p.up * .8 * q, p.p.z + p.d.z * (.5 * t + .2 * q)); out.rotation.set(p.w.x * t * .7, p.w.y * t * .6, p.w.z * t * .7); out.scale.setScalar(t > 9 ? 0 : 1); }
  draw(force) {
    for (const s of this.sets) { if (!force && !s.L.some(p => p.t >= 0 && p.t < 9.3)) continue; s.L.forEach((p, i) => { this.at(p, O); this.size(O); O.updateMatrix(); s.m.setMatrixAt(i, O.matrix); }); s.m.instanceMatrix.needsUpdate = true; }
    let up = force; for (const p of this.bits) { if (!force && (p.t < 0 || p.t > 9.3 && !p.hover)) continue; up = true; this.at(p, O); O.updateMatrix(); this.Mx.multiplyMatrices(O.matrix, this.My.makeTranslation(-p.p.x, -p.p.y, -p.p.z)); this.Mx.toArray(this.S.pm, p.i * 16); }
    { const y = -this.h * 62; if (this.S.pm[29] !== y) { this.S.pm[29] = y; up = true; } if (up) this.S.pt.needsUpdate = true; }
    for (const p of this.groups) { if (p.t < 0 && !force) continue; this.at(p, p.G); this.size(p.G); p.G.visible = p.G.scale.x > 0; }
    const h = this.h, y = h * 62; this.city.position.y = -y; if (this.cy) this.cy.position.y = 7 - y; const low = y > 24; if (this.cy) this.city.visible = this.cy.visible = !low; this.clouds.visible = h > .02; if (h > .02) { this.CU.a.value = Math.min(1, h * 4); this.CU.h.value = innerHeight * .9 * Math.min(1, this.g.renderer ? this.g.renderer.getPixelRatio() : 1); this.cl.forEach((c, i) => { this.P[i * 3] = c[0] + Math.sin(this.U.t.value * .05 + i) * 1.5; this.P[i * 3 + 1] = c[1] + (1 - h) * (16 + c[3]); this.P[i * 3 + 2] = c[2]; }); this.clouds.geometry.attributes.position.needsUpdate = true; }
    this.stones.visible = h > .05; if (h > .05) { for (let i = 0; i < 10; i++) { O.position.set((i % 2 ? .75 : -.75) + Math.sin(i * 3) * .3, -.1 - (1 - h) * 14 * (1 + i * .1) + Math.sin(this.U.t.value + i) * .05, R.z1 + .7 + i * .72); O.rotation.set(Math.sin(this.U.t.value * .7 + i) * .05, i * .4, 0); O.scale.setScalar(1); O.updateMatrix(); this.stones.setMatrixAt(i, O.matrix); } this.stones.instanceMatrix.needsUpdate = true; }
  }
}
const V2 = new THREE.Color('#ffffff');
