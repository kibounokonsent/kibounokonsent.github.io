import * as THREE from 'three';
import { mat, LIGHT } from './gfx.js';
import { motion, REST } from './motions.js';
const b64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), LIB = {}, FREE = {};
// 口を開けたときに見える口の中
const CAVE = new THREE.SphereGeometry(1, 12, 8), CAVEM = new THREE.MeshBasicMaterial({ color: '#3a0b0b' });
export async function loadPerson(id, tick) {
  const d = await (await fetch(`people/${id}.json`)).json(); tick(); const TL = new THREE.TextureLoader(), crowd = id !== 'staff';
  const tex = async f => { const t = await TL.loadAsync('people/' + f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LIGHT ? 2 : 8; return t; };
  const meshes = await Promise.all(d.parts.map(async p => {
    const g = new THREE.BufferGeometry(), q = b64(p.p, Int16Array), f = new Float32Array(q.length); for (let i = 0; i < q.length; i++) f[i] = q[i] / 10000;
    if (!crowd && p.k === 'hair' && /short/.test(p.tex)) { const cy = d.h - .083; for (let i = 0; i < f.length; i += 3) { const lo = cy - .012; if (f[i + 1] < lo) { if (f[i + 2] > .085) { f[i + 1] = lo - (lo - f[i + 1]) * .3; f[i + 2] = Math.min(f[i + 2], .15); } continue; } const e = Math.hypot(f[i] / .1046, (f[i + 1] - cy) / .11, (f[i + 2] - .024) / .128); if (e > .94) { const k = .94 / e; f[i] *= k; f[i + 1] = cy + (f[i + 1] - cy) * k; f[i + 2] = .024 + (f[i + 2] - .024) * k; } } }
    g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setAttribute('normal', new THREE.BufferAttribute(b64(p.nm, Int8Array), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(b64(p.uv, Uint16Array), 2, true));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(b64(p.si, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(b64(p.sw, Uint8Array), 4, true)); g.setIndex(new THREE.BufferAttribute(b64(p.i, Uint16Array), 1));
    if (crowd) scalp(g, d.j.head[1] - .02); const alpha = crowd || p.k === 'hair', mk = t => mat({ map: t, vertexColors: crowd, roughness: p.k === 'skin' ? .58 : p.k === 'hair' ? .5 : p.k === 'eye' ? .12 : .78, side: alpha || p.k === 'cloth' ? THREE.DoubleSide : THREE.FrontSide, alphaTest: alpha ? .35 : 0 });
    return { g, m: crowd ? (await Promise.all([0, 1].map(v => tex(`${id}_${v}.webp`)))).map(mk) : await (async () => { let t = await tex(p.tex); if (/casual/.test(p.tex)) t = uniform(t); return p.k === 'cloth' && /casual/.test(p.tex) ? [mk(t), mk(green(t))] : [mk(t)]; })() };
  }));
  LIB[id] = { ...d, meshes }; tick();
}
// 制服を描く：編み目の入った赤いシャツ、襟、名札、黒いエプロン、背中の店名
function burgerMark(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); const f = (c, d) => { g.fillStyle = c; g.beginPath(); d(); g.fill(); }; f('#ffd23e', () => g.arc(0, 0, 60, 0, 7)); f('#a8231a', () => { g.arc(0, 0, 54, 0, 7); }); f('#ffd23e', () => { g.moveTo(-36, -6); g.bezierCurveTo(-36, -44, 36, -44, 36, -6); g.closePath(); }); f('#8ed04a', () => { g.moveTo(-40, -1); for (let i = 0; i <= 8; i++) g.lineTo(-40 + i * 10, i % 2 ? 7 : 0); g.lineTo(40, -3); g.lineTo(-40, -3); }); f('#4a2413', () => g.roundRect(-37, 6, 74, 12, 6)); f('#ffd23e', () => g.roundRect(-36, 21, 72, 15, [3, 3, 11, 11])); g.fillStyle = '#fff3cf'; for (const [a, b] of [[-16, -22], [0, -28], [16, -22], [-7, -15], [9, -14]]) { g.beginPath(); g.ellipse(a, b, 3.6, 2.1, .5, 0, 7); g.fill(); } g.restore(); }
function uniform(t) {
  const S = 1024, k = S / 900, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.drawImage(t.image, 0, 0, S, S); g.save(); g.beginPath(); g.rect(0, 0, S, 360 * k); g.clip(); g.scale(k, k); g.fillStyle = '#b21c13'; g.fillRect(0, 0, 900, 360);
  // 折りじわの陰影と編み目
  for (const [x, y, w, h, a, r] of [[60, 200, 12, 120, .16, .25], [270, 205, 12, 120, .16, -.25], [165, 250, 60, 9, .12, .1], [120, 300, 50, 8, .12, -.15], [215, 290, 55, 8, .12, .2], [420, 200, 10, 110, .15, .2], [600, 205, 10, 110, .15, -.2], [45, 130, 9, 60, .2, -.3], [285, 130, 9, 60, .2, .3], [400, 120, 9, 60, .2, -.3], [612, 120, 9, 60, .2, .3]]) { g.save(); g.translate(x, y); g.rotate(r); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(40,0,0,${a * 2})`); q.addColorStop(1, 'rgba(40,0,0,0)'); g.scale(w, h); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,.10)'; for (let y = 0; y < 360; y += 2.6) g.fillRect(0, y, 900, 1); g.fillStyle = 'rgba(255,255,255,.045)'; for (let x = 0; x < 900; x += 2.6) g.fillRect(x, 0, 1, 360);
  const L = (w, col, ...p) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, arc = (x, y, rx, ry, w, col) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI); g.stroke(); };
  // 袖口の白い2本線（袖の形は元の絵と同じ場所）
  for (const [w, col] of [[22, '#f6efe0'], [7, '#1d1a19']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.ellipse(758, 212, 72, 60, .05, Math.PI * .98, Math.PI * 1.93); g.stroke(); g.beginPath(); g.ellipse(752, 345, 74, 58, -.02, Math.PI * 1.06, Math.PI * 2.02); g.stroke(); }
  // エプロン：前は胸から下、後ろは腰ひもと首ひも
  g.fillStyle = '#211d1d'; g.beginPath(); g.moveTo(452, 128); g.lineTo(556, 128); g.quadraticCurveTo(566, 205, 622, 222); g.lineTo(632, 360); g.lineTo(380, 360); g.lineTo(388, 222); g.quadraticCurveTo(442, 205, 452, 128); g.fill(); L(5, '#ffd23e', [452, 129], [556, 129]); g.setLineDash([5, 4]); L(1.6, '#8a7a5a', [458, 138], [550, 138]); g.setLineDash([]); for (const s of [-1, 1]) { L(10, '#211d1d', [504 + s * 46, 130], [504 + s * 40, 50]); g.fillStyle = '#d8dadb'; g.beginPath(); g.arc(504 + s * 46, 136, 5, 0, 7); g.fill(); } L(3, '#3a3534', [455, 262], [455, 320], [553, 320], [553, 262]); L(3, '#3a3534', [504, 262], [504, 320]); L(4, '#ffd23e', [453, 262], [555, 262]);
  L(13, '#211d1d', [0, 262], [330, 262]); L(11, '#211d1d', [118, 24], [126, 44], [162, 56], [198, 44], [206, 24]); for (const s of [-1, 1]) { g.fillStyle = '#211d1d'; g.beginPath(); g.ellipse(162 + s * 24, 258, 25, 12, s * .35, 0, 7); g.fill(); g.strokeStyle = '#4a4341'; g.lineWidth = 2; g.stroke(); L(9, '#211d1d', [162 + s * 5, 264], [162 + s * 20, 322]); } g.fillStyle = '#332d2c'; g.beginPath(); g.ellipse(162, 262, 9, 10, 0, 0, 7); g.fill();
  // 襟・名札・ロゴ
  arc(504, 38, 52, 38, 15, '#f6efe0'); arc(504, 38, 44, 31, 3, '#b21c13'); L(15, '#f6efe0', [112, 22], [120, 44]); L(15, '#f6efe0', [204, 44], [212, 22]); arc(162, 24, 46, 24, 12, '#f6efe0');
  burgerMark(g, 504, 196, .52); g.fillStyle = '#fbf7ea'; g.beginPath(); g.roundRect(556, 150, 40, 22, 4); g.fill(); g.fillStyle = '#211d1d'; g.font = '15px "Dela Gothic One",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('店員', 576, 162);
  burgerMark(g, 162, 118, .62); g.fillStyle = '#ffd23e'; g.font = '19px "Dela Gothic One",sans-serif'; g.fillText('スーパー', 162, 172, 150); g.font = '23px "Dela Gothic One",sans-serif'; g.fillText('ファーストフード', 162, 196, 168); g.font = '19px "Dela Gothic One",sans-serif'; g.fillText('ショップ', 162, 221, 150); L(5, '#f6efe0', [26, 352], [300, 352]); g.restore();
  const n = new THREE.CanvasTexture(c); n.colorSpace = THREE.SRGBColorSpace; n.flipY = t.flipY; n.anisotropy = 8; return n;
}
// 髪のすき間から見える頭の地肌を、髪に近い色へ沈める
function scalp(g, hy) { const p = g.attributes.position, u = g.attributes.uv, H = [], n = p.count, c = new Float32Array(n * 3).fill(1); for (let i = 0; i < n; i++) if (u.getX(i) > .5 && u.getY(i) < .5) H.push(i); for (let i = 0; i < n; i++) { if (u.getX(i) > .5 || u.getY(i) < .5 || p.getY(i) < hy) continue; let m = 1; for (const j of H) m = Math.min(m, (p.getX(i) - p.getX(j)) ** 2 + (p.getY(i) - p.getY(j)) ** 2 + (p.getZ(i) - p.getZ(j)) ** 2); const k = Math.max(0, Math.min(1, (.034 - Math.sqrt(m)) / .014)) * Math.max(0, Math.min(1, (.62 - g.attributes.normal.getZ(i)) * 3)); c[i * 3] = 1 - k * .80; c[i * 3 + 1] = 1 - k * .83; c[i * 3 + 2] = 1 - k * .84; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
// 相棒は赤い制服を緑に塗り替えて見分ける
function green(t) { const c = document.createElement('canvas'), im = t.image; c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i] > a[i + 1] * 1.6 && a[i] > 50) { const r = a[i]; a[i] = r * .22; a[i + 1] = r * .62; a[i + 2] = r * .34; } g.putImageData(d, 0, 0); const n = new THREE.CanvasTexture(c); n.colorSpace = THREE.SRGBColorSpace; return n; }
// 客は使い回す（毎回作り直すと引っかかるため）
export function takePerson(id) { const L = FREE[id]; if (L?.length) { const p = L.pop(); p.reset(); return p; } return new Person(id); }
export function giveBack(p) { (FREE[p.id] ||= []).push(p); p.root.removeFromParent(); }

export class Person {
  constructor(id, look) {
    const d = LIB[id]; this.id = id; this.look = look; this.h = d.h; this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.inner = new THREE.Group(); this.root.add(this.tilt); this.tilt.add(this.inner); this.B = {};
    const bones = d.bones.map(n => { const b = new THREE.Bone(); b.name = n; this.B[n] = b; return b; });
    d.bones.forEach((n, i) => { const p = d.par[i], a = d.j[n], o = p < 0 ? [0, 0, 0] : d.j[d.bones[p]]; bones[i].position.set(a[0] - o[0], a[1] - o[1], a[2] - o[2]); if (p >= 0) bones[p].add(bones[i]); });
    this.hipY = d.j.hips[1]; this.tilt.position.y = this.hipY; this.inner.position.y = -this.hipY; this.inner.add(bones[0]); this.root.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones);
    this.meshes = d.meshes.map(({ g, m }) => { const s = new THREE.SkinnedMesh(g, m[0]); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; this.inner.add(s); s.bind(sk, new THREE.Matrix4()); return s; }); this.mats = d.meshes.map(x => x.m);
    // 基準姿勢は腕が斜め。体の横に下ろす角度と、肘の曲げ軸を求める
    this.arm = {}; for (const s of 'LR') { const a = d.j['uarm' + s], b = d.j['hand' + s], down = -Math.atan2(b[0] - a[0], a[1] - b[1]) + (s === 'L' ? .16 : -.16); this.arm[s] = { down, ax: X.clone().applyAxisAngle(Z, -down) }; }
    this.j = d.j; this.o = {}; this.mouth = new THREE.Object3D(); this.mouth.position.set(0, d.j.jaw[1] - d.j.head[1] - .035, .1); this.B.head.add(this.mouth); this.cave = new THREE.Mesh(CAVE, CAVEM); this.cave.position.set(0, this.mouth.position.y + .012, .052); this.B.head.add(this.cave); this.palm = new THREE.Object3D(); const u = d.j.uarmR, h = d.j.handR; this.palm.position.set(h[0] - u[0], h[1] - u[1], h[2] - u[2]).normalize().multiplyScalar(.1); this.B.handR.add(this.palm); this.reset();
    if (id === 'staff') { this.cap(); }
  }
  reset() { this.P = { ...REST }; this.t = Math.random() * 10; this.ph = Math.random() * 6; this.tilt.rotation.set(0, 0, 0); this.tilt.position.set(0, this.hipY, 0); const v = this.look ?? (Math.random() < .5 ? 0 : 1); this.meshes.forEach((m, i) => m.material = this.mats[i][v] || this.mats[i][0]); this.root.scale.setScalar(this.id === 'staff' ? 1 : .94 + Math.random() * .12); }
  cap() {
    const m = mat({ color: '#1d1d20', roughness: .8, side: 2 }), w = mat({ color: '#a51d15', roughness: .8, side: 2 }), g = new THREE.Group(), dome = new THREE.Mesh(new THREE.SphereGeometry(.1125, 28, 14, 0, 6.3, 0, 1.5), m), band = new THREE.Mesh(new THREE.CylinderGeometry(.1135, .1145, .028, 28, 1, true), w); dome.scale.set(.93, .98, 1.14); band.scale.set(.93, 1, 1.14); band.position.y = .008;
    const s = new THREE.Shape(); s.absellipse(0, 0, .1, .105, 0, Math.PI); const bill = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .005, bevelEnabled: false, curveSegments: 22 }), m); bill.rotation.x = Math.PI / 2 + .14; bill.position.set(0, .006, .085); const em = document.createElement('canvas'); em.width = em.height = 128; const eg = em.getContext('2d'); burgerMark(eg, 64, 64, 1.05); const et = new THREE.CanvasTexture(em); et.colorSpace = THREE.SRGBColorSpace; const lg = new THREE.Mesh(new THREE.CircleGeometry(.032, 24), mat({ map: et, roughness: .5 })); lg.position.set(0, .058, .122); lg.rotation.x = -.42; g.add(dome, band, bill, lg);
    g.position.set(0, this.h - this.j.head[1] - .083, .024 - this.j.head[2]); g.rotation.x = -.1; this.hat = g; this.B.head.add(g);
  }
  // 指定した骨の部分だけを見せる（null で全身）
  only(re) { const L = LIB[this.id], key = re ? re.source : ''; this.full ||= this.meshes.map(m => m.geometry); this.cut ||= {}; const C = this.cut[key] ||= this.full.map(g => { if (!re) return g; const keep = L.bones.map(n => re.test(n)), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, x = g.index.array, out = [], ok = v => { let w = 0; for (let k = 0; k < 4; k++) if (keep[si.getComponent(v, k)]) w += sw.getComponent(v, k); return w > .5; }; for (let i = 0; i < x.length; i += 3) if (ok(x[i]) && ok(x[i + 1]) && ok(x[i + 2])) out.push(x[i], x[i + 1], x[i + 2]); if (!out.length) return null; const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(out); return n; }); this.meshes.forEach((m, i) => { m.visible = !!C[i]; if (C[i]) m.geometry = C[i]; }); return this; }
  // 腕だけを残した体。腕を増やす改造に使う
  armsOnly() { const L = LIB[this.id], keep = new Set(L.bones.map((n, i) => /^(uarm|larm|hand)/.test(n) ? i : -1)); this.meshes.forEach(m => { const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ix = g.index, out = [], ok = v => { let w = 0; for (let k = 0; k < 4; k++) if (keep.has(si.getComponent(v, k))) w += sw.getComponent(v, k); return w > .5; }; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (ok(a) && ok(b) && ok(c)) out.push(a, b, c); } if (!out.length) { m.visible = false; return; } const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(out); m.geometry = n; }); this.B.head.visible = false; return this; }
  // name＝動きの名前（motions.js）、k＝その動きが始まってからの秒数、st＝速さなど
  pose(dt, name, k, st = {}) {
    const B = this.B, P = this.P, sp = st.speed || 0; this.t += dt; this.ph += dt * (sp > .1 ? 3.2 + sp * 2.1 : 0); const o = Object.assign(this.o, REST); motion(name, o, k, this.t, this.ph, sp, st);
    const e = 1 - Math.exp(-dt * (o.rate || 15)); for (const n in REST) if (n[0] !== '_') P[n] += (o[n] - P[n]) * e;
    B.hips.position.y = this.hipY + P.bob - P.squat; B.hips.rotation.set(P.lean * .25, P.twist * .3, P.side * .5); B.spine.rotation.set(P.lean * .4, P.twist * .4, P.side * .3); B.chest.rotation.set(P.lean * .35, P.twist * .5, P.side * .2);
    B.spine.scale.set(P.belly, 1, 1 + (P.belly - 1) * 1.7); B.chest.scale.set(1 / P.belly, 1, 1 / (1 + (P.belly - 1) * 1.7)); B.neck.scale.set(P.gulp, 1, P.gulp); B.head.scale.set(P.big / P.gulp, P.big, P.big / P.gulp);
    B.head.rotation.set(P.head - P.lean * .6, P.hy - P.twist * .6, -P.side * .5); B.jaw.rotation.x = P.jaw * .62; const cv = this.cave; cv.visible = P.jaw > .12; if (cv.visible) cv.scale.set(.034, .012 + P.jaw * .03, .042);
    for (const n of 'LR') { const a = this.arm[n]; B['uarm' + n].rotation.set(P['a' + n], 0, a.down + P['s' + n], 'XYZ'); B['larm' + n].quaternion.setFromAxisAngle(a.ax, -P['e' + n]); B['thigh' + n].rotation.set(P['t' + n] - P.lean * .25, 0, n === 'L' ? P.open : -P.open); B['shin' + n].rotation.x = P['k' + n]; B['foot' + n].rotation.x = -(P['t' + n] + P['k' + n]) * .45; }
    const T = this.tilt; if (o._spin) { T.rotation.x += o._x * dt; T.rotation.y += o._y * dt; T.rotation.z += o._z * dt; } else { const w = a => { a = (a + Math.PI) % 6.2832; return (a < 0 ? a + 6.2832 : a) - Math.PI; }; const f = 1 - Math.exp(-dt * 12); T.rotation.x = w(T.rotation.x) + (o._x - w(T.rotation.x)) * f; T.rotation.y = w(T.rotation.y) * (1 - f) + o._y * f; T.rotation.z = w(T.rotation.z) * (1 - f) + o._z * f; }
    T.position.y += (this.hipY * o._h - T.position.y) * (1 - Math.exp(-dt * 14));
  }
}
