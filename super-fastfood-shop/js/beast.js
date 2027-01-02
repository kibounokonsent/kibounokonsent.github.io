import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat } from './gfx.js';
// 竜とカメレオンの体。背骨の曲線に沿った1本の管を毎コマ作り直すので、首も胴も尻尾もうねる
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), T = V3(), S = V3(), N = V3(), D = V3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), SC = V3(), P0 = V3(), lerp = (a, b, k) => a + (b - a) * k, keyed = (K, u) => { u *= K.length - 1; const i = Math.min(K.length - 2, u | 0); return lerp(K[i], K[i + 1], u - i); };

// 鱗の模様。トカゲの背中と同じく、1段ごとに半分ずらして重なり、中央に稜が走る
function scaleTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#6d6d6d'; g.fillRect(0, 0, 256, 256); const n = 6, w = 256 / n;
  for (let r = n * 2 + 1; r >= -2; r--) for (let i = -1; i <= n; i++) { const x = (i + (r & 1 ? .5 : 0) + .5) * w, y = r * w / 2, q = g.createLinearGradient(x, y - w * .2, x, y + w * .95); q.addColorStop(0, '#8d8d8d'); q.addColorStop(.6, '#e2e2e2'); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.strokeStyle = '#4e4e4e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - w * .5, y); g.quadraticCurveTo(x - w * .5, y + w * .62, x, y + w * .98); g.quadraticCurveTo(x + w * .5, y + w * .62, x + w * .5, y); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + w * .3); g.lineTo(x, y + w * .82); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let TEX; export const scales = () => TEX ||= scaleTex();
const col = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const plain = g => { const n = g.index ? g.toNonIndexed() : g; for (const k in n.attributes) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); return n; };
// 太さの変わる管（足・角・煙突などの動かない部品用）
export function limb(pts, rs, c, seg = 10, ring = 9) {
  const C = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), P = [], U = [], I = [], f = C.computeFrenetFrames(ring, false); for (let i = 0; i <= ring; i++) { const u = i / ring, p = C.getPointAt(u), r = keyed(rs, u); for (let j = 0; j <= seg; j++) { const a = j / seg * 6.2832; D.copy(f.normals[i]).multiplyScalar(Math.cos(a) * r).addScaledVector(f.binormals[i], Math.sin(a) * r).add(p); P.push(D.x, D.y, D.z); U.push(j / seg * 2, u * C.getLength() * 2.4); } } for (let i = 0; i < ring; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return plain(col(g, c));
}
export const claw = (p, d, L, r, c = '#efe3c4') => { const g = new THREE.ConeGeometry(r, L, 7); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(...d).normalize())); g.translate(...p); return plain(col(g, c)); };
export const merge = L => { const g = mergeGeometries(L); return g; };

// 背骨の管。keys＝太さ、rx＝横幅の比、paint(u, s)＝色（s は背中1〜腹−1）
export class Spine {
  constructor(o) {
    Object.assign(this, { n: 64, seg: 16, rx: 1, ...o }); const { n, seg } = this, c = (n + 1) * (seg + 1), g = this.geo = new THREE.BufferGeometry(), C = new Float32Array(c * 3), U = new Float32Array(c * 2), I = [], k = new THREE.Color(); this.P = new Float32Array(c * 3); this.N = new Float32Array(c * 3);
    for (let i = 0; i <= n; i++) for (let j = 0; j <= seg; j++) { const q = i * (seg + 1) + j, s = Math.sin(j / seg * 6.2832); k.set(this.paint(i / n, s, i)).toArray(C, q * 3); U[q * 2] = j / seg * 4; U[q * 2 + 1] = i / n * o.rep; if (i < n && j < seg) I.push(q, q + 1, q + seg + 1, q + seg + 1, q + 1, q + seg + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); this.mat = mat({ vertexColors: true, map: scales(), roughness: .55, side: 2 }); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.curve = new THREE.CatmullRomCurve3([]); this.pt = []; this.tip = V3(); this.chest = V3();
    // 背びれ：背中の線に沿って並ぶとげ
    const f = o.fin || 30, sg = new THREE.ConeGeometry(.5, 1, 6); sg.translate(0, .42, 0); sg.scale(.34, 1, 1); this.fin = new THREE.InstancedMesh(sg, mat({ color: o.finColor, roughness: .5 }), f + 14); this.fin.frustumCulled = false; this.nf = f;
  }
  update(points) {
    const { n, seg, curve } = this, L = this.pt; curve.points = points; for (let i = 0; i <= n; i++) curve.getPoint(i / n, L[i] ||= V3()); S.set(1, 0, 0); let f = 0; const w = seg + 1, every = n / this.nf; let next = every * .6;
    for (let i = n; i >= 0; i--) { T.copy(L[Math.min(n, i + 1)]).sub(L[Math.max(0, i - 1)]).normalize(); S.addScaledVector(T, -S.dot(T)).normalize(); N.crossVectors(T, S); const r = keyed(this.keys, i / n), rx = r * lerp(1, this.rx, Math.min(1, Math.sin(i / n * 3.14) * 1.8)); for (let j = 0; j <= seg; j++) { const a = j / seg * 6.2832, c = Math.cos(a), s = Math.sin(a), q = (i * w + j) * 3; D.copy(S).multiplyScalar(c * rx).addScaledVector(N, s * r); this.P[q] = L[i].x + D.x; this.P[q + 1] = L[i].y + D.y; this.P[q + 2] = L[i].z + D.z; D.copy(S).multiplyScalar(c * r).addScaledVector(N, s * rx).normalize(); D.toArray(this.N, q); }
      if (n - i >= next && f < this.nf) { next += every; const h = this.finH(i / n, r); M.makeBasis(S, N, D.copy(T).negate().multiplyScalar(1)); M.makeBasis(D.copy(S).negate(), N, T); Q.setFromRotationMatrix(M); P0.copy(L[i]).addScaledVector(N, r * .9); this.fin.setMatrixAt(f++, M.compose(P0, Q, SC.set(h * .8, h, h * .9))); }
      if (i === n) { this.tip.copy(L[i]); if (this.mane) for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832; D.copy(S).multiplyScalar(Math.cos(a)).addScaledVector(N, Math.sin(a)); P0.copy(L[i]).addScaledVector(D, r * .8); D.addScaledVector(T, -.75).normalize(); Q.setFromUnitVectors(SC.set(0, 1, 0), D); this.fin.setMatrixAt(f++, M.compose(P0, Q, SC.setScalar(this.mane * (k & 1 ? .8 : 1.15)))); } } }
    this.fin.count = f; this.fin.instanceMatrix.needsUpdate = true; this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
// コウモリと同じ作りの翼：上腕・前腕・長い4本の指、そのあいだに膜。+x へ広がる
export function wing(c0, c1, bone) {
  const W = [1.05, .95, 0], tips = [[2.45, 1.25, -.1], [2.5, .3, -.16], [1.95, -.42, -.12], [1.15, -.72, -.06], [.02, -.55, 0]], root = [0, 0, 0], el = [.5, .5, 0], g = new THREE.BufferGeometry(), P = [], C = [], I = [], a = new THREE.Color(c0), b = new THREE.Color(c1), k = new THREE.Color(), nt = 7, ns = 7;
  const ray = (i, t) => i < 4 ? [0, 1, 2].map(q => lerp(W[q], tips[i][q], t) + (q === 1 ? Math.sin(t * 3.14) * .13 * (1 - i * .2) : 0)) : [0, 1, 2].map(q => lerp(lerp(W[q], el[q], Math.min(1, t * 2)), lerp(root[q], tips[4][q], Math.max(0, t * 2 - 1)), t > .5 ? 1 : t * 2 > .999 ? 1 : t * 0));
  const last = t => t < .5 ? [0, 1, 2].map(q => lerp(W[q], el[q], t * 2)) : t < .8 ? [0, 1, 2].map(q => lerp(el[q], root[q], (t - .5) / .3)) : [0, 1, 2].map(q => lerp(root[q], tips[4][q], (t - .8) / .2));
  for (let i = 0; i < 4; i++) { const o = P.length / 3; for (let s = 0; s <= ns; s++) for (let t = 0; t <= nt; t++) { const u = s / ns, v = t / nt, d = 1 - .26 * Math.sin(u * 3.14), A = ray(i, v * d), B = i < 3 ? ray(i + 1, v * d) : last(v); for (let q = 0; q < 3; q++) P.push(lerp(A[q], B[q], u) + (q === 2 ? -.16 * Math.sin(u * 3.14) * v : 0)); k.copy(a).lerp(b, v * .9 * (.45 + .55 * Math.sin(u * 3.14))).toArray(C, C.length); if (s < ns && t < nt) { const z = o + s * (nt + 1) + t; I.push(z, z + 1, z + nt + 1, z + nt + 1, z + 1, z + nt + 2); } } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const f = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color']) f.setAttribute(n, g.attributes[n]); f.setIndex(I); const skin = f.toNonIndexed(), strip = q => { q.deleteAttribute('uv'); return q; };
  return merge([skin, strip(limb([root, [.28, .33, .02], el], [.1, .085, .06], bone)), strip(limb([el, [.8, .78, .02], W], [.065, .05, .045], bone)), strip(claw(W, [.1, 1, .1], .2, .035)), ...[0, 1, 2, 3].map(i => strip(limb([0, .33, .66, 1].map(t => ray(i, t)), [.036, .026, .018, .006], bone, 6)))]);
}
