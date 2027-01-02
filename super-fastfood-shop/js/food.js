import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat } from './gfx.js';
// 食べ物。表面は1枚の絵（art/food.webp）と凹凸（foodn.webp）にまとめてあり、材質は全部で1つ
const rnd = (a, b) => a + Math.random() * (b - a), seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647, rndR = (r, a, b) => a + r() * (b - a);
// 絵の中の場所 [x, y, 幅]（1024角）
const C = { top: [0, 0, 512], meat: [512, 0, 512], cut: [0, 512, 256], side: [256, 512, 256], fry: [512, 512, 256], cheese: [768, 512, 256], rim: [0, 768, 256], box: [256, 768, 256], leaf: [512, 768, 256], white: [800, 800, 200] };
const uvOf = ([x, y, s], u, v) => [(x + 3 + u * (s - 6)) / 1024, 1 - (y + 3 + v * (s - 6)) / 1024];
function geo(P, U, I, col = '#ffffff', fn) { const g = new THREE.BufferGeometry(), c = new THREE.Color(), a = new Float32Array(P.length); for (let i = 0; i < P.length / 3; i++) { c.set(col); fn?.(c, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); c.toArray(a, i * 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
// 円盤を絞った形。絵の中心が形のてっぺん。prof は中心から外へ [半径, 高さ]
function disc(prof, seg, cell, { col, wob, down, span = 1 } = {}) {
  const P = [], U = [], I = [], L = [0]; for (let i = 1; i < prof.length; i++) L.push(L[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1])); const T = L[L.length - 1]; P.push(0, prof[0][1], 0); U.push(...uvOf(cell, .5, .5));
  for (let i = 1; i < prof.length; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * 6.28319, [r, y] = prof[i], k = r * (wob ? wob(a, i / (prof.length - 1)) : 1), s = L[i] / T * .5 * span; P.push(Math.cos(a) * k, y, Math.sin(a) * k); U.push(...uvOf(cell, .5 + Math.cos(a) * s, .5 + Math.sin(a) * s)); }
  const t = (a, b, c) => down ? I.push(a, b, c) : I.push(a, c, b); for (let j = 0; j < seg; j++) t(0, 1 + j, 2 + j); for (let i = 0; i < prof.length - 2; i++) for (let j = 0; j < seg; j++) { const a = 1 + i * (seg + 1) + j, b = a + seg + 1; t(a, b, b + 1); t(a, b + 1, a + 1); } return geo(P, U, I, col);
}
// 側面の帯。prof は上から下へ
function band(prof, seg, cell, { col, wob } = {}) { const P = [], U = [], I = [], n = prof.length; for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * 6.28319, k = prof[i][0] * (wob ? wob(a, 1) : 1); P.push(Math.cos(a) * k, prof[i][1], Math.sin(a) * k); U.push(...uvOf(cell, 1 - Math.abs(j / seg * 2 - 1), i / (n - 1))); if (i < n - 1 && j < seg) { const q = i * (seg + 1) + j, w = q + seg + 1; I.push(q, q + 1, w, w, q + 1, w + 1); } } return geo(P, U, I, col); }
const merge = L => mergeGeometries(L.map(g => g.index ? g : g));
const lift = (g, y) => g.translate(0, y, 0);
const wobP = a => 1 + .018 * Math.sin(a * 5 + 1) + .012 * Math.sin(a * 11 + 2) + .010 * Math.sin(a * 3);
// 実物のバンズは直径約10cm。見やすさのため1.7倍にして比率は保つ
const TOP = [[0, .0565], [.018, .0558], [.036, .0528], [.053, .047], [.068, .0382], [.079, .0275], [.0865, .0165], [.0875, .009], [.084, .0022], [.078, 0]];
const top = (c, seg = 26) => merge([disc(TOP, seg, C.top, { col: c ? '#ffffff' : '#fff0d8' }), disc([[0, 0], [.05, 0], [.078, 0]], seg, C.cut, { down: true })]);
const heel = (c, seg = 26) => merge([disc([[0, .0225], [.05, .0228], [.081, .0222]], seg, C.cut), band([[.081, .0222], [.0865, .018], [.087, .0115], [.083, .003], [.074, 0]], seg, C.side), disc([[0, 0], [.074, 0]], seg, C.cut, { down: true, col: '#c98f55' })]);
const patty = (c, seg = 24) => { const col = c ? '#a8643c' : '#ec8a80'; return merge([disc([[0, .0285], [.03, .0282], [.06, .0278], [.078, .0262], [.0875, .0215]], seg, C.meat, { col, wob: wobP }), band([[.0875, .0215], [.0915, .0145], [.0875, .006], [.08, .001]], seg, C.rim, { col, wob: wobP }), disc([[0, 0], [.04, 0], [.08, .001]], seg, C.meat, { col, wob: wobP, down: true })]); };
const cheese = () => { const g = new THREE.BoxGeometry(.162, .006, .162, 8, 1, 8), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); if (d > .078) p.setY(i, p.getY(i) - (d - .078) * 1.45); u.setXY(i, ...uvOf(C.cheese, .1 + u.getX(i) * .8, .1 + u.getY(i) * .8)); } g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); return g; };
// 縁が波打つレタス
const leaf = (r0 = .1, seg = 42) => { const P = [], U = [], I = []; for (let i = 0; i < 4; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * 6.28319, t = i / 3, w = t * t * .011, r = .045 + t * (r0 - .045) + Math.sin(a * 5 + 1) * .004 * t; P.push(Math.cos(a) * r, Math.sin(a * 13) * w + Math.sin(a * 7 + 2) * w * .6 - t * t * .006, Math.sin(a) * r); U.push(...uvOf(C.leaf, 1 - Math.abs(j / seg * 2 - 1), 1 - t)); if (i < 3 && j < seg) { const q = i * (seg + 1) + j, k = q + seg + 1; I.push(q, k, q + 1, k, k + 1, q + 1, q, q + 1, k, k, q + 1, k + 1); } } return geo(P, U, I); };
// ポテト1本：皮の角が濃い四角い棒。ゆるく曲がる
function fry(L, w, bend, col) { const g = new THREE.BoxGeometry(w, w, L, 1, 1, 3), p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), f = (i / 4 | 0) % 4, side = Math.abs(n.getZ(i)) < .5, s = side ? (Math.abs(n.getX(i)) > .5 ? p.getY(i) : p.getX(i)) / w + .5 : .5; u.setXY(i, ...uvOf(C.fry, (f + .02 + s * .96) * .25, z / L + .5)); p.setY(i, p.getY(i) + bend * z * z); } g.computeVertexNormals(); const c = new THREE.Color(col), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const tone = (c, r) => '#' + new THREE.Color(c ? '#f6bd55' : '#f7efd0').lerp(new THREE.Color(c ? '#d98a2c' : '#e9dcae'), r * .7).getHexString();
const fries = (c, n = 18) => { const r = seeded(21), L = []; for (let i = 0; i < n; i++) { const g = fry(rndR(r, .1, .158), rndR(r, .0135, .0165), rndR(r, -1.4, 1.4), tone(c, r())); g.rotateX(rndR(r, -.28, .28)); g.rotateZ(r() * 1.5); g.rotateY(rndR(r, -.55, .55)); g.translate(rndR(r, -.045, .045), rndR(r, .008, .062), rndR(r, -.014, .014)); L.push(g); } return merge(L); };
let G, M;
export async function initFood() {
  const T = new THREE.TextureLoader(), [a, n] = await Promise.all(['food', 'foodn'].map(f => T.loadAsync('art/' + f + '.webp'))); a.colorSpace = THREE.SRGBColorSpace; a.anisotropy = n.anisotropy = 4;
  M = mat({ map: a, normalMap: n, normalScale: new THREE.Vector2(.9, .9), vertexColors: true, roughness: .42 });
  G = { top: [top(0), top(1)], heel: [heel(0), heel(1)], patty: [patty(0), patty(1)], cheese: cheese(), leaf: leaf(), fries: [fries(0), fries(1)] };
}
// 材料の並び（parts）から見た目を組む。返り値の h は塊の高さ
export function foodMesh(parts, neat = false) {
  const g = new THREE.Group(), L = [], o = new THREE.Object3D(); let y = 0; const j = neat ? 0 : .016, add = (q, h, up = 0) => { o.position.set(rnd(-j, j), y + up, rnd(-j, j)); o.rotation.set(rnd(-j, j) * 4, neat ? .4 : rnd(0, 6.28), rnd(-j, j) * 4); o.updateMatrix(); L.push(q.clone().applyMatrix4(o.matrix)); y += h; };
  const by = t => parts.filter(p => p.t === t), buns = by('bun'), pat = by('patty'), ch = by('cheese'), fr = by('potato'), fill = Math.max(pat.length, ch.length);
  buns.forEach((b, i) => { if (i === 0 && parts.length > 1) { add(G.heel[b.c], .022); if (fill) add(G.leaf, .004, .006); } });
  for (let i = 0; i < fill; i++) { if (pat[i]) add(G.patty[pat[i].c], .026); if (ch[i]) add(G.cheese, .005, .004); }
  if (buns.length) fr.forEach(f => add(G.fries[f.c], .03)); buns.forEach((b, i) => { if (parts.length === 1) add(G.heel[b.c], .021); if (i) add(G.heel[b.c], .022); add(G.top[b.c], .055); }); if (!buns.length) fr.forEach(f => add(G.fries[f.c], .06));
  const h = Math.max(.012, y), q = mergeGeometries(L); L.forEach(x => x.dispose()); q.translate(0, -h / 2, 0); const m = new THREE.Mesh(q, M); g.add(m); g.userData.h = h; return g;
}
// 大量に出す用の、少し軽い形
export function lowBurger(layers = ['patty']) { const L = [heel(1, 16), lift(leaf(.1, 26), .027)]; let y = .025; for (const l of layers) { if (l === 'patty' || l === 'raw') { L.push(lift(patty(l === 'raw' ? 0 : 1, 16), y)); y += .027; } else { L.push(lift(cheese(), y + .004)); y += .006; } } L.push(lift(top(1, 18), y)); const m = merge(L); m.translate(0, -(y + .056) / 2, 0); return m; }
export function lowFries() { const L = [], R = seeded(8), P = [], U = [], I = [], a = [.062, .042], b = [.046, .03]; [[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 1]].forEach(([x, z], i) => { P.push(x * b[0], -.05, z * b[1], x * a[0], .05, z * a[1]); U.push(...uvOf(C.box, i % 2, 1), ...uvOf(C.box, i % 2, 0)); if (i < 4) { const q = i * 2; I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q, q + 2, q + 1, q + 2, q + 3, q + 1); } }); const bx = geo(P, U, I).toNonIndexed(); bx.computeVertexNormals(); bx.setIndex([...Array(bx.attributes.position.count).keys()]); L.push(bx); for (let i = 0; i < 20; i++) { const g = fry(rndR(R, .1, .13), .0135, rndR(R, -1, 1), tone(1, R())); g.rotateX(Math.PI / 2); g.rotateZ((R() - .5) * .5); g.translate((R() - .5) * .088, .06 + R() * .035, (R() - .5) * .046); L.push(g); } return merge(L); }
export const rawGeo = t => { const c = t === 'bun' || t === 'patty' ? 1 : 0; return foodMesh([{ t, c }], true).children[0].geometry; };
export const foodMat = () => M;

// 1本だけのポテト（縦向き）。ポテトの箱や、神の光背に使う
export const stick = (w, L = 1) => { const g = fry(L, w, 0, '#ffc766'); g.rotateX(Math.PI / 2); return g; };
