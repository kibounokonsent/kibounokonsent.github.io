import * as THREE from 'three';
import { CFG } from './config.js';
import { Ascend } from './ascend.js';
import { foodMesh, foodMat, lowFries, lowBurger } from './food.js';
import { mat, mergeStatic, LIGHT } from './gfx.js';

const tex = (w, h, draw, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
const std = mat;

export function buildWorld(game) {
  const { scene } = game, R = CFG.room, obst = game.obst = [];
  const steelT = null, wood = null;
  const M = game.mats = {
    steel: std({ color: '#c9ccce', metalness: .85, roughness: .34 }), dark: std({ color: '#26282b', metalness: .5, roughness: .5 }), plate: std({ color: '#4a4744', metalness: .75, roughness: .38 }),
    oil: std({ color: '#c98a1b', roughness: .06, metalness: .1 }), wood: std({ color: '#9a6a42', roughness: .55 }), white: std({ color: '#ece7dc', roughness: .7 }), red: std({ color: '#a8231a', roughness: .42 }), wall: std({ color: '#efd08c', roughness: .9 }), green: std({ color: '#b3261a', roughness: .6 }), yellow: std({ color: '#f0b32a', roughness: .5 }), rubber: std({ color: '#1c1c1d', roughness: .9 }),
  };
  const mesh = (geo, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; (o.parent || scene).add(m); return m; };
  const col = () => {}; // 当たり判定は obst（箱の一覧）と部屋の壁だけで計算する
  const box = (w, h, d, x, y, z, mat, o = {}) => { const m = mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, o); if (!o.ghost) col(w, h, d, x, y, z); return m; };
  const block = (w, d, x, z, top) => obst.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, top });
  const W = R.x1 - R.x0, D = R.z1 - R.z0;

  const asc = game.asc = new Ascend(game, game.shop3); scene.add(game.shop3.mesh); asc.skip.push(game.shop3.mesh);
  // 外の街
  const cy = mesh(new THREE.CylinderGeometry(32, 32, 15, 40, 1, true), game.cityMat, 0, 7, 3, { cast: false }); cy.userData.keep = 1; cy.renderOrder = 2; game.sky = cy.material;
  // 当たり判定（物が上に乗る所）
  for (const [w, d, x, z, t] of [[1.1, .55, -3.9, -4.7, 2], [1.1, .55, 5.85, -4.7, 2], [.9, .8, -5.45, -4.55, 1.9], [7.9, .64, .35, -4.65, .86], [4.24, .82, 0, -2.75, .875], [7.56, .74, 0, .4, 1]]) block(w, d, x, z, t);
  const by = -4.65, gx = 1.35, tz = -2.75, cz = .4;
  // 置いてあるだけの食べ物
  for (let i = 0; i < 6; i++) { const m = foodMesh([{ t: 'patty', c: i % 3 ? 1 : 0 }], true); m.position.set(gx - .36 + (i % 3) * .27, .995, by - .12 + (i / 3 | 0) * .2); m.rotation.y = i; scene.add(m); } for (let i = 0; i < 9; i++) { const m = foodMesh([{ t: 'potato', c: 1 }], true); m.position.set(-1.36 + (i % 5) * .19, .92 + (i > 4 ? .05 : 0), by - .1 + (i % 2) * .12); m.rotation.y = i * 1.7; scene.add(m); }
  for (const [t, x] of [['bun', -1.4], ['patty', 0], ['potato', 1.4]]) for (let i = 0; i < (t === 'patty' ? 16 : 8); i++) { const m = foodMesh([{ t, c: t === 'bun' ? 1 : 0 }], true), n = i % 4, lay = (i / 4) | 0; m.position.set(x - .125 + (n % 2) * .25 + Math.random() * .02, .915 + lay * (t === 'patty' ? .03 : .075), tz - .13 + (n >> 1) * .23); m.rotation.y = Math.random() * 6; scene.add(m); }
  for (let i = 0; i < 6; i++) { const m = foodMesh([{ t: 'patty', c: i % 3 ? 1 : 0 }], true); m.scale.setScalar(1.05); m.position.set(-3.56 + (i % 3) * .22, 1.18, cz - .13 + (i / 3 | 0) * .23); m.rotation.y = i * 2; scene.add(m); } for (const d of [-.19, .19]) for (let i = 0; i < 3; i++) { const m = foodMesh([{ t: 'potato', c: 1 }], true); m.scale.setScalar(1.1); m.position.set(3.32 + d + (i - 1) * .05, 1.25 + (i % 2) * .03, cz - .08 + i * .05); m.rotation.y = 1.5 + i * .4; scene.add(m); }
  const note = tex(700, 500, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8231a'; g.lineWidth = 12; g.strokeRect(18, 18, w - 36, h - 36); g.fillStyle = '#2b1a12'; g.textAlign = 'center'; g.font = '64px "Dela Gothic One",sans-serif'; g.fillText('お知らせ', w / 2, 118); g.font = '46px "Dela Gothic One",sans-serif'; g.fillText('グリルとフライヤーは', w / 2, 222); g.fillText('遅いので使わないこと', w / 2, 290); g.font = '34px "Dela Gothic One",sans-serif'; g.fillText('各自、体でやってください', w / 2, 372); g.textAlign = 'right'; g.fillText('店長', w - 70, 444); });
  mesh(new THREE.PlaneGeometry(.78, .56), std({ map: note, roughness: .8 }), .15, 1.68, -4.965, { cast: false });

  // 壁のメニュー板（絵は商品のサムネイルができてから描く）
  const mc = document.createElement('canvas'); mc.width = 1024; mc.height = 640; game.menuCanvas = mc; game.menuTex = new THREE.CanvasTexture(mc); game.menuTex.colorSpace = THREE.SRGBColorSpace; game.menuTex.anisotropy = 8;
  box(2.2, 1.4, .05, 3.95, 1.95, -4.95, M.dark, { ghost: 1 }); mesh(new THREE.PlaneGeometry(2.1, 1.31), new THREE.MeshBasicMaterial({ map: game.menuTex, toneMapped: false, color: '#ffffff' }), 3.95, 1.95, -4.92, { cast: false });
  // 店内サイン
  const sign = tex(2048, 256, (g, w, h) => { g.fillStyle = '#a8231a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23e'; g.font = '150px "Dela Gothic One",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('スーパーファーストフードショップ', w / 2, h / 2 + 6, w - 80); });
  const sm = mesh(new THREE.PlaneGeometry(5.8, .725), new THREE.MeshBasicMaterial({ map: sign, toneMapped: false, color: '#e6e6e6' }), 0, 2.83, -4.96 + .0, { cast: false }); sm.position.z = -4.5;

  for (const [x, z] of [[-5, 3.8], [-5, 6.5], [5, 3.8], [5, 6.5]]) block(.7, .7, x, z, .75);
  // ---- バーガー屋らしい物 ----
  const show = (parts, sc, x, y, z, ry = 0, rx = 0) => { const m = foodMesh(parts.map(t => ({ t, c: 1 })), true); m.scale.setScalar(sc); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); scene.add(m); return m; };
  const paper = std({ color: '#f7f1e2', roughness: .8 }), cup = (x, y, z, k = 1) => { mesh(new THREE.CylinderGeometry(.05 * k, .037 * k, .15 * k, 14), M.red, x, y + .075 * k, z); mesh(new THREE.CylinderGeometry(.053 * k, .053 * k, .014 * k, 14), paper, x, y + .155 * k, z); mesh(new THREE.CylinderGeometry(.005 * k, .005 * k, .1 * k, 6), paper, x + .012 * k, y + .2 * k, z).rotation.z = -.15; };
  const fryBox = (sc, x, y, z, ry = 0) => { const m = mesh(lowFries(), foodMat(), x, y, z); m.scale.setScalar(sc); m.rotation.y = ry; return m; };
  // 天井から吊った巨大な看板模型（バーガー・ポテト・ドリンク）
  show(['bun', 'patty', 'cheese', 'patty', 'cheese'], 6.6, 0, 2.86, 6, .4, -.12); fryBox(5.2, -1.6, 2.62, 6, 0); cup(1.6, 2.42, 6, 4.4); for (const [x, y] of [[-.35, 3.15], [.35, 3.15], [-1.8, 2.95], [-1.4, 2.95], [1.6, 3.2]]) mesh(new THREE.CylinderGeometry(.008, .008, R.h - y, 6), M.dark, x, (R.h + y) / 2, 6, { cast: false });
  // 絵の看板とポスター。写真ができてから描く
  game.posters = []; const poster = (kind, w, h, x, y, z, ry) => { const c = document.createElement('canvas'); c.width = Math.round(w * 340); c.height = Math.round(h * 340); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const f = mesh(new THREE.BoxGeometry(w + .06, h + .06, .03), M.dark, x, y, z, { cast: false }); f.rotation.y = ry; const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: '#e6e2da' }), x + Math.sin(ry) * .02, y, z + Math.cos(ry) * .02, { cast: false }); m.rotation.y = ry; game.posters.push({ c, t, kind }); };
  for (const s of [-1, 1]) { poster(s < 0 ? 'burger' : 'fries', 1.15, 1.5, s * (R.x1 - .03), 2.05, 2.4, -s * Math.PI / 2); poster(s < 0 ? 'face' : 'set', 1.15, 1.5, s * (R.x1 - .03), 2.05, 5.1, -s * Math.PI / 2); poster('band', 3.6, .62, s * 4.3, 3.0, R.z1 - .08, Math.PI); }
  // 年末年始だけの飾り：パンの鏡餅
  if (game.eve) { const x = .02, w = std({ color: '#d9b98a', roughness: .8 }), o = std({ color: '#f08a1c', roughness: .5 }), g = std({ color: '#3f7d3a', roughness: .7 }); box(.34, .05, .34, x, 1.02, cz + .12, w, { ghost: 1 }); const pl = box(.42, .012, .42, x, 1.05, cz + .12, paper, { ghost: 1 }); pl.rotation.y = .785; show(['bun'], 1.5, x, 1.11, cz + .12); show(['bun'], 1.1, x, 1.2, cz + .12); mesh(new THREE.SphereGeometry(.04, 14, 10), o, x, 1.27, cz + .12); const l = mesh(new THREE.SphereGeometry(.03, 8, 6), g, x + .03, 1.31, cz + .12); l.scale.set(1.3, .15, .6); l.rotation.z = .4; }
  // 通りの向かい側に立つ、店の背の高い看板（窓から見える）
  mesh(new THREE.CylinderGeometry(.12, .12, 2.4, 12), M.dark, -3.9, 1.2, 15); show(['bun', 'patty', 'cheese'], 11, -3.9, 2.3, 15, .3);

  // 光
  // 固定の部品をまとめる（動く椅子は別に、1脚ずつまとめる）
  asc.gather(cy); game.shop = mergeStatic(scene, new Set([cy, ...asc.skip])); obst.forEach(o => { o.low = o.top < 1.2; });
  // 人物と食べ物に当たる光。店そのものの光は焼き付け済み
  scene.add(new THREE.HemisphereLight('#fffaf2', '#a58670', 2.15)); const sun = new THREE.DirectionalLight('#fff1dc', 2.3); sun.position.set(2.6, 7, 2.2); sun.target.position.set(0, 1, 1.5); scene.add(sun, sun.target); const back = new THREE.DirectionalLight('#dfeaff', 1.1); back.position.set(-2, 3, 10); scene.add(back, back.target); game.sun = sun;
}

// 人間用の足場の高さ（客は低い障害物なら上を走り抜ける）
export const floorAt = (obst, x, z, m = .1) => { let h = 0; for (const o of obst) if (o.low && x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m) h = Math.max(h, o.top); return h; };
