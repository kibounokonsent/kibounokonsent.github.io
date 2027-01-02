import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, mergeStatic } from './gfx.js';
import { foodMesh, foodMat, stick } from './food.js';

// 羽根1枚：根元が細く、中ほどが広く、先が丸い。軸に沿ってわずかに反らせる
function feather(L, W, c0, c1) {
  const g = new THREE.PlaneGeometry(1, 1, 2, 5), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(), a = new THREE.Color(c0), b = new THREE.Color(c1);
  for (let i = 0; i < p.count; i++) { const u = p.getY(i) + .5, x = p.getX(i), w = Math.min(1, .35 + u * 2.2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - .72) / .285) ** 2)); p.setXYZ(i, x * W * w, u * L, (Math.abs(x) > .1 ? -.018 : .012) - u * u * L * .07); k.copy(a).lerp(b, Math.max(0, (u - .55) / .45)); if (Math.abs(x) < .1) k.multiplyScalar(.9); k.toArray(c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g;
}
// 翼1枚。鳥の翼と同じ並びで、外側に初列風切、内側に次列風切、その根元を大小の雨覆が覆う。+x方向へ広がる
function wingGeo() {
  const L = [], put = (g, x, y, z, a) => { g.rotateZ(a); g.translate(x, y, z); L.push(g); }, bone = u => [u * 1.25, Math.sin(u * 2.6) * .3]; // 腕の骨の線
  for (let i = 0; i < 10; i++) { const u = i / 9, [x, y] = bone(.72 + u * .28); put(feather(1.5 - Math.abs(u - .6) * .45, .2, '#fff8e8', '#f0b63c'), x, y, -.02 - i * .006, -Math.PI + 1.12 * u + .55); }
  for (let i = 0; i < 11; i++) { const u = i / 10, [x, y] = bone(u * .74); put(feather(.72 + u * .28, .19, '#fffaf0', '#f6d489'), x, y, -.01 - i * .004, -Math.PI + .1 + u * .42); }
  for (let i = 0; i < 13; i++) { const u = i / 12, [x, y] = bone(u); put(feather(.5 + u * .16, .17, '#ffffff', '#fff1cf'), x, y + .02, .025 + i * .003, -Math.PI + .08 + u * u * 1.25); }
  for (let i = 0; i < 14; i++) { const u = i / 13, [x, y] = bone(u); put(feather(.27, .14, '#ffffff', '#ffffff'), x, y + .05, .06 + i * .002, -Math.PI + .05 + u * u * 1.3); }
  const g = mergeGeometries(L); g.computeVertexNormals(); return g;
}
export const featherGeo = () => { const g = feather(.34, .1, '#ffffff', '#f3c65a'); g.translate(0, -.17, 0); g.computeVertexNormals(); return g; };

// バーガー神。六対（12枚）の翼と、フライドポテトの光背を持つ。夜を越えた店員を、雲の上で迎える
export class God {
  constructor(g) {
    this.g = g; this.t = 0; const r = this.root = new THREE.Group(), body = this.body = foodMesh([{ t: 'bun', c: 1 }, { t: 'patty', c: 1 }, { t: 'cheese', c: 0 }], true); body.scale.setScalar(16); r.add(body);
    const gold = mat({ color: '#f0bf3a', roughness: .3, metalness: .6 }), fry = foodMat(), halo = this.halo = new THREE.Group(); for (let i = 0; i < 32; i++) { const L = i % 2 ? .3 : .5, m = new THREE.Mesh(stick(.1, L), fry), a = i / 32 * 6.283; m.position.set(Math.cos(a) * (1.62 + L / 2), Math.sin(a) * (1.62 + L / 2), 0); m.rotation.z = a - Math.PI / 2; halo.add(m); }
    for (const q of [1.55, 1.68]) halo.add(new THREE.Mesh(new THREE.TorusGeometry(q, .045, 8, 48), gold)); mergeStatic(halo); halo.position.z = -.75; r.add(halo);
    const wg = wingGeo(), wm = mat({ vertexColors: true, roughness: .7, side: THREE.DoubleSide }), wl = wg.clone(); wl.scale(-1, 1, 1); this.wings = []; this.core = [body]; // 左は鏡写し
    for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(s > 0 ? wg : wl, wm); m.position.set(s * (.95 + .12 * Math.sin(i / 5 * 3.14)), .85 - i * .3, -.45 - i * .05); m.userData = { s, i }; r.add(m); this.wings.push(m); }
    this.sp = 0;
    // 半眼の目と、額の白毫の代わりのゴマ
    const white = mat({ color: '#f7f2e6', roughness: .2 }), iris = mat({ color: '#3a1c0c', roughness: .1 }), lid = mat({ color: '#a9581e', roughness: .5 }); this.lids = [];
    for (const s of [-1, 1]) { const e = new THREE.Group(); e.add(new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), white)); const k = new THREE.Mesh(new THREE.SphereGeometry(.11, 14, 10), iris); k.position.z = .115; e.add(k); const l = new THREE.Mesh(new THREE.SphereGeometry(.216, 18, 8, 0, 6.2832, 0, Math.PI / 2), lid); e.add(l); this.lids.push(l); e.position.set(s * .5, .2, 1.3); e.rotation.y = s * .36; e.scale.set(1.5, 1.15, 1); r.add(e); this.core.push(e); }
    const seed = new THREE.Mesh(new THREE.SphereGeometry(.075, 10, 8), mat({ color: '#fff3cf' })); seed.scale.set(.7, 1, .5); seed.position.set(0, .56, 1.22); r.add(seed); this.core.push(seed); this.beat = 0;
    // 後光
    const add = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); this.rays = new THREE.Group(); const P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, w = .16; P.push(0, 0, 0, Math.cos(a - w) * 9, Math.sin(a - w) * 9, 0, Math.cos(a + w) * 9, Math.sin(a + w) * 9, 0); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.rayMat = add('#ffd977', .2); this.rays.add(new THREE.Mesh(rg, this.rayMat)); this.rays.position.z = -1; r.add(this.rays);
    r.visible = false; g.scene.add(r);
  }
  // 翼と光背だけを、ほかの誰かが背負う
  wear(on) { for (const c of this.core) c.visible = !on; this.halo.position.y = on ? .35 : 0; }
  whole() { this.wear(false); this.beat = 0; this.calmEyes = false; this.rays.visible = true; for (const w of this.wings) w.visible = true; }
  pose(dt, x, y, z, s, yaw = Math.PI) { this.t += dt; const t = this.t, r = this.root; r.visible = true; r.position.set(x, y + Math.sin(t * 1.1) * .12, z); r.rotation.set(.1, yaw + Math.sin(t * .5) * .08, 0); r.scale.setScalar(s); this.halo.rotation.z = t * .12; this.rays.rotation.z = -t * .07; this.lids.forEach(l => { l.rotation.x = (this.calmEyes ? .18 : -.35) + Math.sin(t * .7) * .06; });
    for (const m of this.wings) { const { s, i } = m.userData, f = Math.sin(t * (this.beat ? 16 : 2.1) - i * .35) * (this.beat ? .5 : .22); m.rotation.set(0, s * (-.25 + f * .5), s * (.62 - i * .36 + f)); } }
}
