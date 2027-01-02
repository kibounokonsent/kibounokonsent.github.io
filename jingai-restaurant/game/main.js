"use strict";
/* ============================================================
   人外レストラン：ゲームの進行
   world.js の 3D 空間の中で、客・肉・料理・道具を動かす
   ============================================================ */
const $ = s => document.querySelector(s);
const game = $("#game"), over = $("#over"), cv = $("#cv"), labels = $("#labels"), { W, V, T } = World;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("jr3-" + k)) ?? d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem("jr3-" + k, JSON.stringify(v)) } catch (e) {} } };
const pick = a => a[Math.floor(Math.random() * a.length)], clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const dishOf = id => DISHES.find(d => d.id === id);
const ROOMS = { reception: "受付", dining: "客席", kitchen: "厨房", butchery: "解体所" };
const QUEUE = [[0, -3.45], [-1.15, -4.0], [1.1, -4.2]], BM = ["pot", "pan", "pan", "pot", "fry"];
const SLOT = [0, -.52, -1.04], FINPOS = { wine: .55, herb: .88, salt: 1.2, yolk: .66, bread: .98 }, FINY = { yolk: 2.66, bread: 2.66 }, PX = [-1.65, -1.0, -.35, .3, .92, 0, -2.3], PY = 3.4, BOX3 = [2.17, 3.72], CUTK = Object.keys(CUTS).filter(c => c !== "blood");
const BD = [-.5, 2.6], CT = [.12, 2.6], VI = i => 1.68 + i * .12, VY = 2.46, JUG = [1.86, 2.04], TYPES = ["A", "B", "O", "AB"], FL = k => W("kitchen", FINPOS[k], FINY[k] ? 2.6 : 2.02, FINY[k] ? 1.14 : .93);
let S = null, running = false, busy = false;
/* 記録を、遊べる形に整える。こわれた値は、はじめの値に戻す（開いたときと、引き継いだときに使う） */
function mend(o) {
  const p = Object.assign({ night: 0, stars: [], cleared: false, up: [], money: 0, clues: [], ends: [], free: false }, o);
  for (const k of ["stars", "up", "clues", "ends"]) if (!Array.isArray(p[k])) p[k] = []; for (const k of ["sup", "dec", "pic", "meals", "ink"]) if (p[k] != null && !Array.isArray(p[k])) p[k] = []; p.night = Math.min(NIGHTS.length - 1, Math.max(0, Math.floor(+p.night) || 0)); p.money = Math.max(0, Math.floor(+p.money) || 0);
  for (const k of ["reg", "suva", "wax", "lap", "sir", "kara", "run", "runBest", "buff", "nm", "bond", "chat", "promise", "rs"]) if (p[k] != null && typeof p[k] !== "object" && k !== "nm") delete p[k];
  for (const q of Object.values(p.bond || {})) { q.ep = Math.max(0, Math.min(3, Math.floor(+q?.ep) || 0)); if (!Array.isArray(q.pick)) q.pick = [] }
  if (p.promise && !REG[p.promise.k]) delete p.promise; for (const k in p.chat || {}) if (!Array.isArray(p.chat[k])) delete p.chat[k];
  if (!p.v) { if (p.cleared) { p.night = 5; p.cleared = false; p.free = true } p.v = 2 }   // 五夜までだったころの記録を引き継ぐ
  return p;
}
let prog = mend(store.get("prog", {})); if (!store.get("prog", null)?.v) store.set("prog", prog);
const PAIL = [1.5, 2.5], ICE = [-1.27, 2.66], ICER = .36;
const SEATS = [["左の卓", "奥の卓", "右の卓"], ["左の卓", "左奥の卓", "右の卓", "右奥の卓"], ["左端の卓", "左の卓", "右の卓", "右端の卓", "奥左端の卓", "奥左の卓", "奥右の卓", "奥右端の卓"]], SEAT = new Proxy([], { get: (_, n) => SEATS[World.hall ? 2 : +World.big][n] }), job = k => !!S?.def.jobs.includes(k);
const lv = k => prog.up.filter(u => u === k).length, has = k => lv(k) > 0, cap = () => has("tray") ? 8 : 6;
/* 品物と料理のつながり。同じ部位から、作り方のちがう料理ができる */
const onMenu = f => !S || S.def.menu.some(id => f(dishOf(id))), dishFor = it => [...DISHES, ...ODD].find(d => d.cut === it.cut && d.method === it.method) || DISHES.find(d => d.cut === it.cut), rawKey = it => it.prep === "coat" ? "coat" : it.cut, menuCuts = () => [...new Set(S.def.menu.map(id => dishOf(id).cut))].filter(c => c !== "blood");
const steps = d => [["cut", CUTS[d.cut].name], ...(d.prep ? [["prep", PREPS[d.prep], { mince: "たたく", coat: "衣をつける" }[d.prep]]] : []), ...(d.method === "raw" ? [] : [["cook", METHODS[d.method]]]), ["fin", FINISHES[d.finish]]], recipe = d => steps(d).map(s => s[1]).join(" → ");

/* できた皿の立体。品書きにない組み合わせは、空の皿に、焼いた（煮た）肉のかたまりをのせる */
function plateOf(it, room, o) {
  const d = dishFor(it); if (!d.odd) return World.use("dish_" + d.id, room, o); const pot = d.method === "pot", G = World.use(pot ? "dish_shoulder" : "dish_leg", room, o), K = G.children.filter((c, i) => i === 0 || pot && i === 1 || c.name === "sh"); G.children.slice().forEach(c => K.includes(c) || c.removeFromParent());
  const m = World.use("raw_" + it.cut, room), z = it.done === "burnt" ? .4 : it.done === "rare" ? 1.15 : 1; m.children.filter(c => c.name === "sh").forEach(c => c.removeFromParent()); m.traverse(c => c.material?.uniforms?.uTint?.value.setRGB(...(pot ? [.60, .72, .46] : it.cut === "bone" ? [.80, .66, .42] : [.72, .86, .48]).map(v => v * z))); m.scale.setScalar(it.cut === "bone" ? .5 : pot ? .5 : .56); m.position.y = pot ? .036 : .02; m.rotation.y = .3; G.add(m);
  World.use({ wine: "dish_leg", herb: "dish_shoulder", salt: "dish_steak" }[d.finish], room).children.filter(c => c.name === "fin").forEach(c => { if (d.finish !== "wine") c.position.y += .035; G.add(c) }); return G;
}

/* ---------- 動き（時間つきの変化） ---------- */
const tw = []; let now = 0;
function tween(d, f, e = k => 1 - Math.pow(1 - k, 3)) { return new Promise(done => tw.push({ t: 0, d, f, e, done })) }
const lerp = (a, b, k) => a + (b - a) * k, io = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function glide(o, to, d = .5, hop = 0, e = io) { const a = o.position.clone(); return tween(d, k => { o.position.lerpVectors(a, to, k); o.position.y += Math.sin(Math.PI * k) * hop }, e) }

/* ---------- 店に置いてある道具 ---------- */
const P = {};
function props() {
  BM.forEach((m, i) => { const fr = m === "fry", g = World.use(fr ? "fryer" : m, "kitchen", { at: [World.BURN[i], 4.1, fr ? 0 : .975] }); if (m === "pan") g.rotation.y = i === 1 ? .5 : -.5; P["b" + i] = g; g.fire = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, s = World.spr(World.tex().tFlame); s.position.copy(W("kitchen", World.BURN[i] + Math.cos(a) * (fr ? .13 : .168), 4.1 + Math.sin(a) * (fr ? .13 : .168), fr ? .38 : .968)); s.center.set(.5, .1); s.scale.set(.05, .06, 1); s.visible = false; World.scene().add(s); g.fire.push(s) } });
  P.wine = World.use("sauceboat", "kitchen", { at: [FINPOS.wine, 2.32, .93] }); P.herb = World.use("herbpot", "kitchen", { at: [FINPOS.herb, 2.36, .93] }); P.pail = World.use("pail", "kitchen", { at: [...PAIL, .93], sh: .6 }); P.pail.scale.setScalar(.92); P.pail.rotation.y = .5; P.salt = World.use("saltbox", "kitchen", { at: [FINPOS.salt, 2.32, .93] });
  P.yolk = World.use("eggbowl", "kitchen", { at: [FINPOS.yolk, FINY.yolk, .93] }); P.bread = World.use("breads", "kitchen", { at: [FINPOS.bread, FINY.bread, .93] }); P.board = World.use("board", "kitchen", { at: [...BD, .93], sh: .6 }); P.board.scale.setScalar(.92); P.crumbs = World.use("crumbtray", "kitchen", { at: [...CT, .93], sh: .5 });
  P.vials = TYPES.map((t, i) => { const g = World.use("vial", "butchery", { at: [VI(i), VY, .93] }), c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d"); x.fillStyle = "#cdb88c"; x.fillRect(0, 0, 96, 96); x.fillStyle = "#5a0d12"; x.font = "800 58px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 48, 52); const m = new T.Mesh(new T.PlaneGeometry(.05, .05), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: 0x9a7a5c })); m.position.set(0, .075, .0392); g.add(m); return g });
  P.ice = World.use("icebox", "kitchen", { at: [...ICE, .93], sh: .7 }); P.ice.rotation.y = ICER; P.iced = World.use("iceboxd", "kitchen"); { const p = new T.Vector3(-.172, 0, .161).applyAxisAngle(new T.Vector3(0, 1, 0), ICER); P.iced.position.copy(P.ice.position).add(p); P.iced.rotation.y = ICER; World.scene().add(P.iced) } P.ice.visible = P.iced.visible = false;
  Object.assign(World.ST, { ice: [["kitchen", ICE[0] + .5, 1.42, 1.5], ["kitchen", ICE[0] + .1, 2.7, 1.12], 44], pail: [["kitchen", PAIL[0] - .34, 1.06, 1.74], ["kitchen", PAIL[0] - .04, 2.9, 1.34], 46], board: [["kitchen", BD[0] + .06, 1.76, 1.6], ["kitchen", BD[0], 2.6, .96], 38], coat: [["kitchen", CT[0] + .04, 1.76, 1.58], ["kitchen", CT[0], 2.6, .96], 36], mix: [["butchery", 1.88, 1.22, 1.52], ["butchery", 1.85, 2.32, 1.07], 42] });
  CUTK.forEach((c, i) => { if (c === "bone") { const g = World.use("bonebox", "butchery", { at: [...BOX3, .919] }); g.rotation.y = -.5; g.sw = 0; g.ph = 0; g.box = 1; P.pbone = g; return } const g = World.use("hang_" + c, "butchery", { at: [PX[i], PY, [2.27, 2.25, 2.22, 2.2, 2.2, 0, 2.24][i]] }); g.sw = 0; g.ph = i * 1.7; P["p" + c] = g });
  P.cleaver = World.use("cleaver", "butchery"); P.saw = World.use("saw", "butchery"); for (const k of ["cleaver", "saw"]) { World.scene().add(P[k]); P[k].visible = false }
  P.restK = World.use("cleaver", "butchery", { at: [.62, 1.75, .945] }); P.restK.rotation.set(Math.PI / 2, 0, .5);
  // 花とろうそく
  P.flowers = [0, 1, 2, 3].map(i => { const [x, y] = World.TB[i] || [0, 0]; const g = World.use("herbpot", "dining", { at: [x + FLW[0], y + FLW[1], .752] }); g.scale.setScalar(.62); g.traverse(o => { if (o.isMesh && /leaf/.test(o.name)) {} }); const n = new T.Group(); for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(.017, 1), new T.MeshBasicMaterial({ color: [0x8a1020, 0xb02030, 0x6a0a18][i % 3] })); m.position.set((Math.random() - .5) * .15, .2 + Math.random() * .09, (Math.random() - .5) * .15); n.add(m) } g.add(n); return g });
  P.candles = []; const wax = new T.MeshBasicMaterial({ color: 0xc9a878 });
  for (const [r, x, y, z] of [["dining", -4.42, 3.4, 1.15], ["dining", -4.42, 4.6, 1.15], ["dining", 4.42, 6.2, 1.15], ["dining", -3.0, 7.86, 1.15], ["dining", 3.0, 7.86, 1.15], ["reception", 2.25, -2.35, 1.12], ["reception", -3.25, -4.6, 1.15]]) for (let i = 0; i < 3; i++) { const h = .1 + i * .045, a = i * 2.1, m = new T.Mesh(new T.CylinderGeometry(.017, .019, h, 10), wax); m.position.copy(W(r, x + Math.cos(a) * .035, y + Math.sin(a) * .035, z + h / 2)); World.scene().add(m); const f = World.addFlame(r, W(r, x + Math.cos(a) * .035, y + Math.sin(a) * .035, z + h + .018)); P.candles.push({ m, f }) }
  P.stone = new T.Mesh(new T.BoxGeometry(.26, .035, .085), new T.MeshBasicMaterial({ color: 0x3a3a35 })); P.stone.position.copy(W("butchery", -.52, 1.95, .952)); World.scene().add(P.stone); World.ST.hone = [["butchery", -.6, 1.28, 1.52], ["butchery", -.42, 1.96, .95], 40];
  { const a = World.use("limbs", "butchery", { at: [-2.62, 3.0, .3] }); a.scale.setScalar(1.5); World.use("hands", "butchery", { at: [2.4, 3.05, .93] }) }
  P.box = World.use("tinbox", "butchery", { at: [.36, 1.72, .935] }); soulJar(); gore();
  { const b = new T.Box3().setFromObject(World.rooms.dining.shellac).getCenter(V(0, 0, 0)); P.gram = b.add(V(0, .22, 0)) }
  /* 切り口の焼き印。肉のまるみに沿う帯で、下の二枚は消えかけの火と、燃え上がった火。steel は刃の照り返し */
  const strip = (a, b, c, seed) => { const k = document.createElement("canvas"); k.width = 64; k.height = 512; const g = k.getContext("2d"); let sd = seed; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; const lay = (w, col, al, jt) => { g.globalAlpha = al; g.fillStyle = col; for (let y = 0; y < 512; y += 3) { const q = w * (.72 + R() * .4), x = 32 + Math.sin(y * .05 + seed) * jt + (R() - .5) * jt; g.fillRect(x - q / 2, y, q, 4) } }; lay(44, a, .5, 5); lay(30, a, .95, 4); lay(17, b, 1, 3); lay(7, c, 1, 2); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; return t };
  const mark = (b, c) => { const k = document.createElement("canvas"); k.width = k.height = 128; const g = k.getContext("2d"), dr = (col, w) => { g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(64, 14); g.lineTo(64, 100); g.moveTo(30, 22); g.bezierCurveTo(26, 52, 44, 62, 64, 62); g.bezierCurveTo(84, 62, 102, 52, 98, 22); g.moveTo(44, 82); g.lineTo(84, 82); g.stroke(); g.beginPath(); g.arc(64, 108, 7, 0, 7); g.stroke() }; dr("#1a0503", 19); dr(b, 9); dr(c, 3.5); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; return t };
  P.tx = { low: strip("#1c0502", "#ff4a10", "#ffc46a", 5), hot: strip("#3a0a02", "#ffb52e", "#fffbe0", 9), steel: strip("#0a0c10", "#9fb0bd", "#ffffff", 3), mlow: mark("#ff4a10", "#ffc46a"), mhot: mark("#ffb52e", "#fffbe0") };
  const NB = 41, bm = t => new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const band = (t, o) => { const g = new T.BufferGeometry(), u = [], ix = []; for (let i = 0; i < NB; i++) { u.push(0, i / (NB - 1), 1, i / (NB - 1)); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2) } g.setAttribute("position", new T.BufferAttribute(new Float32Array(NB * 6), 3)); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); const b = new T.Mesh(g, bm(t)); b.frustumCulled = false; b.renderOrder = o; b.visible = false; World.scene().add(b); return b };
  P.marks = [0, 1, 2, 3, 4].map(() => { const b = band(P.tx.low, 7), k = new T.Mesh(new T.PlaneGeometry(.078, .078), bm(P.tx.mlow)); k.rotation.x = -Math.PI / 2; k.renderOrder = 7; k.frustumCulled = false; b.add(k); b.k = k; return b }); P.steel = band(P.tx.steel, 8);
  P.hand = new T.Group(); World.cam().add(P.hand);
  P.stream = new T.Mesh(new T.CylinderGeometry(.004, .003, 1, 8), new T.MeshBasicMaterial({ color: 0x3a0410 })); P.stream.visible = false; World.scene().add(P.stream);
  barProps(); dress();
}
/* 額の絵：悪魔を描いた、昔の絵（著作権の切れたもの）。gallery.js は重いので、店が開いてから読む */
function hang() { if (window.GALLERY || hang.on) return; hang.on = 1; const e = document.createElement("script"); e.src = "gallery.js"; e.onload = () => { World.hangArt(GALLERY); for (const [k, m] of Object.entries(P.art || {})) { const i = new Image(); i.onload = () => { const c = m.material.map.image, g = c.getContext("2d"), w = c.width, h = c.height, b = w * .075; g.drawImage(i, b, b, w - b * 2, h - b * 2); const q = g.createRadialGradient(w / 2, h * .45, h * .3, w / 2, h * .5, h * .74); q.addColorStop(0, "#0000"); q.addColorStop(1, "#0a0402aa"); g.fillStyle = q; g.fillRect(b, b, w - b * 2, h - b * 2); m.material.map.needsUpdate = true }; i.src = GALLERY[k] } }; document.body.append(e) }
/* 正面の壁の、大きな額。客席のものは、常連の肖像を一枚でも掛けたら、場所をゆずる */
function bigArt() {
  const F = (r, x, y, z, w, h, face) => World.board(r, x, y, z, w, h, face, (g, W2, H2) => { const b = g.createLinearGradient(0, 0, W2, H2), e = W2 * .075; b.addColorStop(0, "#c99a45"); b.addColorStop(.5, "#6e4614"); b.addColorStop(1, "#b98a36"); g.fillStyle = b; g.fillRect(0, 0, W2, H2); g.strokeStyle = "#3a2008"; g.lineWidth = 4; g.strokeRect(2, 2, W2 - 4, H2 - 4); g.strokeRect(e * .55, e * .55, W2 - e * 1.1, H2 - e * 1.1); g.fillStyle = "#120706"; g.fillRect(e, e, W2 - e * 2, H2 - e * 2) }, 420);
  P.art = { 11: F("dining", 0, World.back - .27, 2.38, .86, 1.16, "y"), 12: F("reception", 1.42, -5.33, 1.62, .56, .76, "r") };
}
/* 店の飾り。窓の外の触手、標本、骨、額の絵 */
let pulse = [];
function furnish() {
  const D = World.deco, q = Math.PI / 2, X = World.tentacle; bigArt();
  // 客席
  D("goat", "dining", 0, 7.6, 3.5, 0, 1.45); D("jareye", "dining", -4.18, 5.72, .95, q, 1); D("jarhand", "dining", -4.2, 6.1, .95, q, 1); D("jarheart", "dining", -4.18, 6.46, .95, q + .5, 1); D("bottles", "dining", -4.36, 5.42, 1.316, q); D("bottles", "dining", -4.36, 6.2, 1.676, q); D("bottles", "dining", -4.36, 5.5, 1.676, q); D("jareye", "dining", -4.36, 6.5, 1.316, q, .85);
  [[-1.35, 1.35, 1], [-1, 4, 2], [-1, 6.42, 3, 2.6], [1, 3.25, 4], [1, 5.75, 5]].forEach(([s, y, n, z]) => World.painting("dining", Math.sign(s) * 4.545, y, z || 2.35, .62, .86, s < 0 ? "-x" : "x", n));
  X("dining", [-3.05, 8.62, .15], { len: 3.3, rad: .15, dir: .12, curl: 1.5, seed: 1 }); X("dining", [-1.95, 8.32, .35], { len: 2.7, rad: .125, dir: -.12, curl: -2.6, seed: 4.2, face: .5 }); X("dining", [-2.45, 9.0, 4.1], { len: 2.4, rad: .12, dir: 3.0, curl: 1.8, seed: 7 });
  X("dining", [2.0, 8.36, .1], { len: 3.2, rad: .15, dir: .16, curl: 2.3, seed: 2.6, face: .5 }); X("dining", [3.15, 8.75, .3], { len: 2.9, rad: .13, dir: -.2, curl: -1.3, seed: 5.5 }); X("dining", [2.75, 9.05, 4.2], { len: 2.3, rad: .11, dir: 3.3, curl: -2.2, seed: 9 });
  World.blood("dining", "hand", [-2.2, 8.03, 1.75], [.34, .34], "y", { seed: 6, rot: .3, wet: .3 }); World.blood("dining", "hand", [2.95, 8.03, 1.62], [.34, .34], "y", { seed: 7, rot: -.25, wet: .3 });
  // 受付
  D("goat", "reception", 0, -5.28, 2.93, Math.PI, 1.15); D("coat", "reception", 2.5, -4.62, 1.72, Math.PI + .5, 1); D("jarhand", "reception", 2.4, -2.12, 1.12, -q, .95); [[-1, -.7, 6], [-1, -4.22, 7], [1, -.47, 8], [1, -4.22, 9]].forEach(([s, y, n]) => World.painting("reception", s * 3.345, y, 2.3, .6, .84, s < 0 ? "-x" : "x", n)); World.painting("reception", -3.322, -1.7, 2.0, .5, .68, "-x", 10);
  X("reception", [.62, -5.85, .1], { len: 2.7, rad: .12, dir: .05, curl: -2.0, seed: 3, turn: Math.PI, flip: 1 }); X("reception", [-.6, -6.1, 3.3], { len: 2.2, rad: .1, dir: 3.05, curl: 1.6, seed: 8, turn: Math.PI });
  // 厨房
  [["jareye", 2.76, 2.4, 1.37], ["jarheart", 2.76, 2.78, 1.37], ["jarhand", 2.76, 3.2, 1.37], ["jarhand", 2.76, 2.5, 1.8], ["jareye", 2.76, 3.3, 1.8]].forEach(([k, x, y, z]) => D(k, "kitchen", x, y, z, -q, .95)); for (const [y, z] of [[2.25, 1.37], [2.8, 1.37], [2.4, 1.8], [2.95, 1.8]]) D("bottles", "kitchen", -2.78, y, z, q, 1.1);
  [-2.45, -2.1, -1.7, 1.65, 2.0, 2.4].forEach((x, i) => D("hangherb", "kitchen", x, 3.35, 2.25, i, .95)); D("goat", "kitchen", 0, 3.42, 2.24, 0, .95);
  [["jarhand", -2.55, 1.24], ["jareye", -2.2, 1.24], ["jarheart", -1.88, 1.24], ["jareye", -1.95, 1.58], ["jarhand", 2.0, 1.24], ["jarheart", 2.4, 1.24], ["jareye", 2.58, 1.58]].forEach(([k, x, z]) => D(k, "kitchen", x, 4.56, z, 0, .92)); for (const [x, z] of [[-2.65, 1.58], [1.78, 1.58], [2.1, 1.58]]) D("bottles", "kitchen", x, 4.58, z, 0, 1);
  { const b = World.blood, K = "kitchen", o = { lamp: [0, 3.5, 2.2] }; b(K, "spat", [-1.75, 4.688, 1.35], [1.3, 1.3], "y", { seed: 5, k: .85, ...o }); b(K, "drip", [2.15, 4.689, 1.0], [1.1, .5], "y", { seed: 4, k: .8, ...o }); b(K, "pool", [-1.32, 2.2, .9315], [.42, .34], "z", { seed: 8, k: .9, ...o }); b(K, "spat", [1.45, 2.62, .932], [.5, .4], "z", { seed: 9, k: .8, ...o }) }
  // 解体所
  D("grinder", "butchery", 2.5, 2.72, .93, -.5, 1.1);
  const FL3 = [[-.05, .12, .2], [.2, -.1, .13], [-.24, -.16, .11]], flesh = (x, y, z, rot, s, face) => { pulse.push(Object.assign(D("fleshy", "butchery", x, y, z, rot, s), { b: s })); for (const [a, h, e] of FL3) { const o = .19 * s; World.addEye("butchery", face === "y" ? x + a * s : face === "x" ? x - o : x + o, face === "y" ? y - o : face === "x" ? y - a * s : y + a * s, z + h * s, face, e * s, .55) } };
  flesh(2.5, 5.87, 2.35, 0, 1.35, "y"); flesh(-2.55, 5.87, 2.2, 0, 1.25, "y"); flesh(3.27, 4.5, 2.2, -q, 1.35, "x"); flesh(3.27, 1.9, 2.05, -q, 1.0, "x"); flesh(-3.27, 5.0, 2.35, q, 1.15, "-x");
  X("butchery", [2.92, 5.45, -.05], { len: 2.5, rad: .13, dir: -.16, curl: -1.9, seed: 2, cold: 1 }); X("butchery", [-2.95, 5.5, 3.6], { len: 1.9, rad: .1, dir: 2.95, curl: -1.5, seed: 6, cold: 1 }); X("butchery", [1.2, 5.6, 3.6], { len: 1.25, rad: .07, dir: 3.3, curl: 1.7, seed: 11, cold: 1 });
  const gl = World.spr(World.tex().tGlow, { a: .3, c: 0xff5a30 }); gl.position.set(-1, 1.3, -5.55); gl.scale.setScalar(.9); World.rooms.butchery.g.add(gl); World.door = gl;
  // サタンの紋様は、奥の壁と肉切り台に焼きつけてある。店主が変われば紋様も変わる
  P.crest = World.sigil("satan", 1.02, { on: 1, wall: 1, room: "butchery", dim: .5 }); P.crest.m.position.copy(W("butchery", .98, 5.886, 2.28)); P.brand = World.sigil("satan", .36, { on: 1, room: "butchery", dim: .5, order: 1 }); P.brand.m.position.copy(W("butchery", .02, 1.95, .9318));
  P.omen = { satan: World.sigil("satan", 1.5, { dim: .55 }), beel: World.sigil("beel", 1.5, { dim: .4 }) };
  World.blood("butchery", "drag", [-.85, 4.7, .0055], [1.9, .62], "z", { seed: 6, rot: 1.42 });
}
/* 血のあとと、壁の目 */
function gore() {
  const b = World.blood, B = "butchery", hang = { lamp: [0, 2.1, 2.7] };
  b(B, "pool", [-.35, 3.45, .004], [1.9, 1.1], "z", { seed: 1, k: 1.1 }); b(B, "pool", [.95, 3.4, .005], [1.1, .8], "z", { seed: 3, rot: 2 }); b(B, "drag", [-1.75, 3.2, .0045], [1.5, .5], "z", { seed: 2, rot: 1.2, k: .85 }); b(B, "drag", [-1.5, 1.25, .004], [2.3, .8], "z", { seed: 1, rot: .22, k: .8 });
  b(B, "spat", [.35, 5.888, 1.35], [1.7, 1.7], "y", { seed: 2, rot: .3 }); b(B, "drip", [-2.35, 5.889, .95], [1.1, .8], "y", { seed: 1, k: .8 }); b(B, "spat", [3.288, 3.3, 1.45], [1.6, 1.5], "x", { seed: 5, k: .9 }); b(B, "drip", [2.17, 1.874, .84], [1.1, .16], "y", { seed: 2, k: .9 }); b(B, "spat", [2.2, 2.5, .932], [.8, .5], "z", { seed: 9, k: .75 });
  b(B, "pool", [.02, 1.98, .9325], [.95, .62], "z", { seed: 6, k: .95 }); b(B, "spat", [-.35, 1.82, .933], [.7, .5], "z", { seed: 7 }); b(B, "drag", [.42, 2.12, .9335], [.7, .3], "z", { seed: 3, k: .8 }); b(B, "drip", [0, 1.548, .84], [1.62, .19], "y", { seed: 3, k: 1.1 });
  b("kitchen", "drag", [2.0, 1.25, .004], [1.6, .6], "z", { seed: 4, k: .75 }); b("kitchen", "hand", [2.888, .62, 1.3], [.32, .32], "x", { seed: 4, rot: .2, k: .8 }); b("dining", "drag", [3.6, 1.7, .004], [1.6, .5], "z", { seed: 5, k: .62, wet: .5 });
  furnish(); const E = World.addEye; for (const [x, z] of [[.35, 2.75], [-.25, 3.05], [1.75, 2.75]]) E(B, x, 5.88, z, "y", .09 + Math.random() * .07, .25); for (const y of [2.6, 3.7]) E(B, -3.28, y, 2.5 + (y % 1) * .4, "-x", .12, .2); for (const [f, L] of [[-1, [[2.0, 1.9], [2.8, 2.6], [4.0, 1.58], [5.25, 2.85], [6.4, 3.35], [7.4, 2.3]]], [1, [[1.5, 2.2], [3.25, 1.58], [4.95, 2.85], [5.05, 1.6], [6.6, 2.6], [7.25, 2.1]]]]) for (const [y, z] of L) E("dining", f * 4.585, y, z, f < 0 ? "-x" : "x", .15 + Math.random() * .08)   // 壁の目。額・燭台・棚と重ならない所だけ
  for (const [x, z] of [[-3.9, 1.7], [-4.2, 2.8], [-1.35, 2.9], [1.4, 2.85], [-1.4, 1.75], [3.85, 2.9], [3.95, 1.8]]) E("dining", x, 7.985, z, "y", .16 + Math.random() * .07);
  for (const [x, z] of [[-2.7, 1.9], [-1.2, 2.75], [1.25, 2.8], [2.6, 2.0], [-2.2, 1.3], [2.3, 1.35]]) E("reception", x, -5.385, z, "y", .16 + Math.random() * .06); for (const y of [-1.4, -2.9, -4.2]) { E("reception", -3.385, y, 2.1 + (y % 1) * .5, "-x"); E("reception", 3.385, y - .3, 2.2 + (y % 1) * .6, "x") }
  setInterval(() => { if (running && World.room === B && !document.hidden) sound.play("drip") }, 2600);
}
const FLW = [.36, -.14];   // 卓の花。客と皿のあいだをふさがないよう、脇に寄せる
function dress() {
  barDress(); gear(); P.flowers.forEach((f, i) => { const t = World.TB[i]; f.visible = has("flower") && !!t; if (t) f.position.copy(W("dining", t[0] + FLW[0], t[1] + FLW[1], .752)); f.scale.setScalar(lv("flower") > 1 ? .82 : .62) }); P.yolk.visible = onMenu(d => d.finish === "yolk"); P.bread.visible = P.crumbs.visible = P.b4.visible = !!S && onMenu(d => d.method === "fry"); P.board.visible = onMenu(d => d.prep === "mince"); P.vials.forEach(v => v.visible = onMenu(d => d.cut === "blood")); P.candles.forEach(c => { c.m.visible = has("candle"); c.f.on = has("candle") }); P.stone.visible = !!S && job("sharp"); if (P.box) P.box.visible = !!S && job("things"); if (P.jar) P.jar.visible = !!S && job("soul"); if (P.b4) fit(); World.dread = (S ? S.def.dread : .22) * (has("candle") ? .5 : 1); [0, 1, 2, 3].forEach(i => P["b" + i].scale.setScalar(1 + .07 * lv("pan"))) }

/* 店の強化で増える物。段があがると、見た目も変わる */
const SIGNT = [["#14090a", "#c9963f", "#8a6428"], ["#1b0d0c", "#e3b052", "#c08a36"], ["#3a0a10", "#ffd36b", "#ffd36b"]];
function gear() {
  const U = P.up ||= {}, put = (id, a, r, at, rot = 0, sc = 1) => { const G = U[id] = World.use(a, r, { at }); G.rotation.y = rot; G.scale.setScalar(sc); return G }, show = (id, on) => { if (U[id]) [].concat(U[id]).forEach(o => o.visible = on) };
  if (!U.tray) {
    put("mit1", "mitts", "kitchen", [-.64, 3.5, 1.93]); put("mit2", "mitts", "kitchen", [.64, 3.5, 1.93]); put("tray", "bigtray", "kitchen", [-1.1, 2.12, .934], .3); put("wh1", "whet1", "butchery", [-.52, 1.95, .934]); put("wh2", "whet2", "butchery", [-.52, 1.95, .934]); put("bell", "hbell", "reception", [.86, -5.33, 1.72], Math.PI, 1.35);
    const g = P.gram, kx = U.key = World.use("windkey", "dining"); kx.position.copy(g).add(V(-.05, -.34, .3)); kx.scale.setScalar(1.9); [kx, U.bell].forEach(G => G.traverse(o => o.material?.uniforms?.uTint?.value.setScalar(3.2))); World.scene().add(kx);
    U.lids = [[-.17, 0], [.17, .1]].map(([a, b]) => { const l = World.use("cloche", "dining"); l.position.copy(W("dining", -4.12 + b, 5.72 + a * 1.5, .965)); l.scale.setScalar(.92); World.scene().add(l); return l });
    const ring = (i, y, c) => { const fry = i < 0, m = new T.Mesh(new T.TorusGeometry(/0|3/.test(i) ? .128 : .142, .0075, 8, 44), new T.MeshBasicMaterial({ color: c })); m.rotation.x = Math.PI / 2; m.position.y = y; World.lite(m, "kitchen"); P["b" + i].add(m); return m };
    U.rim1 = []; U.rim2 = []; [0, 1, 2, 3].forEach(i => { const h = BM[i] === "pot" ? .165 : .052; U.rim1.push(ring(i, h, 0xd8a03a)); U.rim2.push(ring(i, h - (BM[i] === "pot" ? .09 : .03), 0xffd36b)) });
    const rug = (big) => World.board("reception", 0, -4.35, .016, big ? 1.9 : 1.45, big ? 1.15 : .8, "z", (g, w, h) => {
      g.fillStyle = big ? "#14301f" : "#2a2016"; g.fillRect(0, 0, w, h); g.strokeStyle = big ? "#e3b052" : "#a5814a"; g.lineWidth = 7; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40); if (big) for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(24 + i * (w - 48) / 25, 24); g.lineTo(30 + i * (w - 48) / 25, 34); g.moveTo(24 + i * (w - 48) / 25, h - 24); g.lineTo(30 + i * (w - 48) / 25, h - 34); g.stroke() }
      const x = w / 2, y = h / 2, a = h * .42, b = h * .24; g.lineWidth = 4; g.beginPath(); g.moveTo(x - a * 1.5, y); g.quadraticCurveTo(x, y - b * 2.1, x + a * 1.5, y); g.quadraticCurveTo(x, y + b * 2.1, x - a * 1.5, y); g.fillStyle = big ? "#e8d6a6" : "#7a5f3a"; g.fill(); g.stroke(); g.fillStyle = "#8c1420"; g.beginPath(); g.arc(x, y, b * .82, 0, 7); g.fill(); g.fillStyle = "#0b0506"; g.beginPath(); g.ellipse(x, y, b * .24, b * .74, 0, 0, 7); g.fill();
    }); U.rug1 = rug(0); U.rug2 = rug(1);
    U.sign = SIGNT.map(([bg, a, b], k) => World.board("reception", -1.3, -5.33, 1.64, .66, .98, "r", (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = a; g.lineWidth = 8 + k * 4; g.strokeRect(8, 8, w - 16, h - 16); if (k) { g.lineWidth = 2; g.strokeRect(24, 24, w - 48, h - 48) } if (k > 1) for (const [x, y] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) { g.fillStyle = "#ffe9a8"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill() }
      g.textAlign = "center"; g.fillStyle = a; g.font = `800 ${40 + k * 4}px "Shippori Mincho B1",serif`; g.fillText("品書き", w / 2, 78); g.fillStyle = b; g.font = '700 23px "Shippori Mincho B1",serif'; ["もも", "かた", "あばら", "ほほ", "肝", "骨", "ロース"].forEach((t, i) => { g.fillText(t, w / 2 - 44, 126 + i * 33); g.fillText(["十二", "十四", "十四", "十六", "十六", "十八", "二十"][i], w / 2 + 52, 126 + i * 33) });
    }));
  }
  if (!U.pic) {
    const eye = (g, x, y, a) => { g.beginPath(); g.moveTo(x - a * 1.5, y); g.quadraticCurveTo(x, y - a * 1.3, x + a * 1.5, y); g.quadraticCurveTo(x, y + a * 1.3, x - a * 1.5, y); g.stroke(); g.beginPath(); g.arc(x, y, a * .36, 0, 7); g.fill() };
    U.carpet = World.board("dining", 0, 4.75, .014, 5.6, 3.5, "z", (g, w, h) => { g.fillStyle = "#3d0810"; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = "#c79a44"; g.lineWidth = 10; g.strokeRect(16, 16, w - 32, h - 32); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68); g.strokeRect(74, 74, w - 148, h - 148); for (let x = 54; x < w - 40; x += (w - 108) / 14) { eye(g, x, 54, 9); eye(g, x, h - 54, 9) } for (let y = 54 + (h - 108) / 8; y < h - 60; y += (h - 108) / 8) { eye(g, 54, y, 9); eye(g, w - 54, y, 9) } g.globalAlpha = .5; g.lineWidth = 2; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) eye(g, 130 + i * (w - 260) / 8 + (j % 2 ? 30 : 0), 122 + j * (h - 244) / 4, 13) }, 1024);
    U.pic = {}; PKEYS.forEach((k, i) => U.pic[k] = portrait(k, PSPOT[i]));
  }
  if (P.art) { const m = P.art[11]; m.visible = !World.hall && !(prog.pic || []).length; m.position.z = W("dining", 0, World.back - .27, 0).z }
  lace(); U.carpet.visible = dec("carpet"); PKEYS.forEach((k, i) => { const m = U.pic[k]; m.visible = (prog.pic || []).includes(k); m.position.z = W("dining", 0, World.back - .27, 0).z });
  gild(P.cleaver, dec("goldknife")); gild(P.restK, dec("goldknife")); gildGram(dec("goldgram"));
  U.far ||= (() => { const s = World.sigil("satan", .24, { wall: 1, room: "kitchen", dim: .6 }); s.m.position.copy(W("kitchen", 0, 4.66, 1.5)); return s })(); U.far.to = has("magic") ? 1 : 0; U.far.m.scale.setScalar(.82 + .12 * lv("magic"));
  const pan = lv("pan"), st = !!S && job("sharp"), sg = lv("sign"); show("rim1", pan > 0); show("rim2", pan > 1); show("mit1", has("glove")); show("mit2", lv("glove") > 1); show("tray", has("tray")); show("wh1", st && lv("stone") === 1); show("wh2", st && lv("stone") > 1); P.stone.material.color.set(lv("stone") > 1 ? 0x8a8f86 : lv("stone") ? 0x5d5f55 : 0x3a3a35); P.stone.position.y = W("butchery", 0, 0, .952 + (lv("stone") ? .018 : 0)).y;
  show("key", has("spring")); show("lids", has("cover")); show("rug1", lv("mat") === 1); show("rug2", lv("mat") > 1); show("bell", has("bell")); U.sign.forEach((m, i) => m.visible = sg === i + 1);
}
const dec = k => (prog.dec || []).includes(k), PKEYS = [...FIG_KEYS, "wax", "suva", "lap", "sir", "kara"], PSPOT = [[-.88, 2.72], [-.44, 2.72], [0, 2.72], [.44, 2.72], [.88, 2.72], [-.84, 2.1], [-.42, 2.1], [0, 2.1], [.42, 2.1], [.84, 2.1], [0, 3.34]];
const gild = (G, on, c = [3.4, 2.0, .5]) => G?.traverse(o => { const u = o.material?.uniforms?.uTint; if (u && (on || u.gd)) { u.value.setRGB(...(on ? c : [1, 1, 1])); u.gd = on } });
function gildGram(on) { const R = World.rooms.dining, B = new T.Box3(), c = V(0, 0, 0); if (!P.gramM) { P.gramM = []; R.g.traverse(o => { if (!o.isMesh || !o.material?.uniforms?.uTint) return; B.setFromObject(o); if (B.isEmpty()) return; B.getCenter(c); const s = B.getSize(V(0, 0, 0)); if (Math.hypot(c.x - P.gram.x, c.z - P.gram.z) < .5 && s.x < 1.4 && s.z < 1.4 && c.y > .5) P.gramM.push(o) }) } P.gramM.forEach(o => gild(o, on, [7, 4.6, 1.3])) }
/* 常連の肖像。姿の絵を、金の額に入れて暗い油絵にする */
function portrait(k, [x, z]) {
  const f = FIG[k], m = World.board("dining", x, World.back - .27, z, .39, .53, "y", (g, w, h) => { const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, "#e8bf62"); b.addColorStop(.5, "#8a5c1c"); b.addColorStop(1, "#d9a748"); g.fillStyle = b; g.fillRect(0, 0, w, h); g.strokeStyle = "#4a2c0a"; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); g.strokeRect(20, 20, w - 40, h - 40) });
  const c = m.material.map.image, g = c.getContext("2d"), w = c.width, h = c.height, i = new Image(); i.onload = () => {
    g.save(); g.beginPath(); g.rect(24, 24, w - 48, h - 48); g.clip(); const q = g.createRadialGradient(w / 2, h * .4, 10, w / 2, h * .45, h * .62); q.addColorStop(0, "#e0a06a"); q.addColorStop(.55, "#9a4a32"); q.addColorStop(1, "#34130f"); g.fillStyle = q; g.fillRect(0, 0, w, h);
    if (f.face) { const s = (w - 40) / i.width * 1.08; g.drawImage(i, w / 2 - i.width * s / 2, h - 20 - i.height * s, i.width * s, i.height * s) } else { const s = w / 400 * (k === "wide" ? .74 : 1.02), top = Math.min(...f.half.map(p => p[1])), y0 = h * .2 - top * s; g.drawImage(i, w / 2 - 200 * s, y0, 400 * s, 600 * s); g.fillStyle = "#ffd98a"; for (const [ex, ey] of f.eyes) for (const d of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + d * ex * s, y0 + ey * s, 5, 3.4, 0, 0, 7); g.fill() } }
    g.globalAlpha = .16; for (let n = 0; n < 60; n++) { g.strokeStyle = n % 2 ? "#ffcf90" : "#000"; g.lineWidth = 1 + n % 4; const X = n * 53 % w, Y = n * 97 % h; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + 14, Y - 9, X + 30, Y + 5); g.stroke() } g.restore(); m.material.map.needsUpdate = true };
  i.src = f.face || "data:image/svg+xml;charset=utf-8," + encodeURIComponent(figure(k, true).replace('fill="#fff"', 'fill="#0c0506" stroke="#c98a4a" stroke-width="3" stroke-opacity=".55"')); return m;
}
/* 買った物を見せるときの立ち位置 */
const GEARV = { magic: [["kitchen", 0, 2.5, 1.6], ["kitchen", 0, 4.69, 1.45], 52], goldknife: [["butchery", .3, .95, 1.55], ["butchery", .62, 1.8, .95], 44], carpet: [["dining", 0, .6, 2.1], ["dining", 0, 4.8, .1], 58], pic: [["dining", 0, 5.6, 1.8], ["dining", 0, 8, 2.4], 50], pan: [["kitchen", 0, 2.7, 1.75], ["kitchen", 0, 4.05, 1.0], 58], glove: [["kitchen", -.3, 2.2, 1.72], ["kitchen", -.4, 3.6, 1.72], 48], tray: [["kitchen", -.7, 1.1, 1.6], ["kitchen", -1.0, 2.2, .95], 50], stone: [["butchery", -.6, 1.2, 1.5], ["butchery", -.5, 1.98, .95], 42], spring: null, cover: [["dining", -2.8, 5.0, 1.5], ["dining", -4.2, 5.75, 1.0], 50], mat: [["reception", .1, -2.3, 1.75], ["reception", 0, -4.5, .1], 56], bell: [["reception", .5, -3.7, 1.6], ["reception", .86, -5.3, 1.68], 48], sign: [["reception", -.9, -3.6, 1.55], ["reception", -1.3, -5.3, 1.62], 48] };

/* 第六夜からは、奥行きのある客席に入れかわる。重いので、近づいてから読みこむ */
let bigP = null;
function loadBig() { return bigP ||= Pack.load("big").then(() => World.loadBig()).catch(() => { bigP = null }) }
function widen(b) { const w = World.big; if (World.setBig(b) === w) return; const d = World.big ? -1.8 : 1.8; P.candles.forEach(c => { if (c.f.r === "dining" && c.m.position.z < (World.big ? -7.4 : -9.2)) { c.m.position.z += d; c.f.p.z += d } }); P.flowers.forEach(f => World.setRoom(f, "dining")); dress() }
async function ready(i) { if (i !== 98) enterHall(false); if (i < 5) return widen(false); if (!World.big && !bigP) toast("店を広げています", 4000); await loadBig(); if (!World.hall) widen(true); if (i === 7 || i === 98) loadHall() }

/* ---------- 一晩の状態 ---------- */
function newNight(def, idx) { lampsOn(); if (P.cleaver) shutSign(true); cutLoad("satan"); sound.ready("satan");
  clearNight(); let o = [def.menu.at(-1)]; while (o.length < def.guests) o = o.concat(shuffle(def.order || def.menu)); o = shuffle(o.slice(0, def.guests));
  const kinds = Array.from({ length: def.guests }, (_, i) => i ? "" : "-"), put = (n, k) => { for (const i of shuffle(kinds.map((_, i) => i))) if (n && kinds[i] === "") { kinds[i] = k; n-- } }; if (def.vip) kinds[Math.min(def.guests - 1, def.guests > 5 ? 2 : 1)] = "vip"; put(def.silent, "silent"); put(def.picky, "picky");
  S = { def, idx, t: 0, next: 1, come: 0, guests: [], tray: [], burners: BM.map(() => null), plates: [null, null, null], sel: null, results: [], seq: 0, asked: 0, shapes: shuffle(FIG_KEYS), menu: o, kinds, mode: null, dark: null, darkDone: false, dirty: [null, null, null, null], edge: 1, wind: 1, fine: 0, things: 0, souls: 0, gone: 0, help: (def.help || 0) + (def.help != null ? lv("glove") : 0), still: 0, pay: 0, sat: Math.floor(Math.random() * 4) }; sound.wound(true); World.spin = 1; dress();
  if (def.vip) { const who = def.vip.who === "any" ? pick(prog.cleared ? ["riddle", "haste"] : Object.keys(VIPS)) : def.vip.who; S.vip = { who, clue: def.vip.clue, list: shuffle(def.menu.filter(m => who !== "riddle" || RIDDLES[m])).concat(shuffle(def.menu)).slice(0, who === "beel" ? def.vip.n : 1) } }
  { const k = def.boss === "beel" || idx >= 99 && prog.cleared ? "beel" : "satan"; P.crest.set(k); P.brand.set(k) } grime(idx >= 90 ? 9 : idx);
  { const k = S.keel = World.shade("keel", "kitchen"); k.G.position.copy(W("kitchen", ...KEEL_SIT, 0)); k.G.scale.setScalar(.92); k.u.uEc.value.set(.35, 1.5, .4) }
  S.ice = []; S.waxAt = -1; P.ice.visible = P.iced.visible = !!prog.wax; if (!def.keel && (def.ball ? prog.wax : idx >= WAX.from || prog.wax)) { const L = kinds.map((k, i) => i).filter(i => kinds[i] === ""); S.waxAt = !prog.wax ? 0 : prog.wax.away ? -1 : prog.wax.back ? L[0] ?? 0 : Math.random() < WAX.again && L.length ? pick(L) : -1 } S.suvaAt = -1; if (!def.keel && idx >= SUVA.from && !(def.ball && !prog.suva) && (!prog.suva || Math.random() < bondAgain("suva", def, SUVA.again))) { const L = kinds.map((k, i) => i).filter(i => kinds[i] === "" && i !== S.waxAt && i > 0); if (L.length) S.suvaAt = prog.suva ? pick(L) : L[0]; if (S.suvaAt > 0 && prog.suva && bondNext("suva", def) >= 0) S.book = { suva: bondNext("suva", def) } } S.lapAt = -1; if (!def.keel && !def.ball && idx >= LAP.from && (!prog.lap || Math.random() < LAP.again)) { const L = kinds.map((k, i) => i).filter(i => kinds[i] === "" && i !== S.waxAt && i !== S.suvaAt && i > 0), M = L.length ? L : kinds.map((k, i) => i).filter(i => /silent|picky/.test(kinds[i])); if (M.length) { S.lapAt = prog.lap ? pick(M) : M[0]; kinds[S.lapAt] = "" } } S.sirAt = -1; if (!def.keel && !def.ball && idx >= SIR.from && (!prog.sir || Math.random() < SIR.again)) { const L = kinds.map((k, i) => i).filter(i => kinds[i] === "" && ![S.waxAt, S.suvaAt, S.lapAt].includes(i) && i > 0), M = L.length ? L : kinds.map((k, i) => i).filter(i => /silent|picky/.test(kinds[i])); if (M.length) { S.sirAt = prog.sir ? pick(M) : M[0]; kinds[S.sirAt] = "" } } S.karaAt = -1; /* 蜘蛛がこわいので、スヴァカとは同じ夜に来ない。約束があるほうを先に、なければ、かわるがわる */ if (!def.ball && !def.keel && S.suvaAt >= 0 && (prog.promise?.k === "kara" || prog.suva && prog.promise?.k !== "suva" && !S.book && idx >= KARA.from && (!prog.kara || Math.random() < .5))) { S.suvaAt = -1; if (S.book) delete S.book.suva } if (!def.keel && !def.ball && S.suvaAt < 0 && prog.promise?.k !== "suva" && idx >= KARA.from && (!prog.kara || Math.random() < KARA.again)) { const L = kinds.map((k, i) => i).filter(i => kinds[i] === "" && ![S.waxAt, S.suvaAt, S.lapAt, S.sirAt].includes(i) && i > 0), M = L.length ? L : kinds.map((k, i) => i).filter(i => /silent|picky/.test(kinds[i])); if (M.length) { S.karaAt = prog.kara ? pick(M) : M[0]; kinds[S.karaAt] = "" } } keepWord(def, kinds); spread(); S.waxOut = !!prog.wax?.away && !def.keel; if (S.waxOut && prog.wax.relic && !def.ball) relic(1); fit(); World.flames.forEach(f => { if (f.snuf) { f.on = true; f.snuf = 0 } });
  ballNight(def); S.sup = {}; if (def.ball) S.sup.band = 1; if (!def.keel) for (const k of prog.sup || []) S.sup[k] = 1; if (S.sup.hook) S.fresh = (S.fresh || 0) + 4;
  if (S.sup.band) { const g = P.gram, c = W("dining", 0, 4.4, 0); S.band = [-.55, .05, .6].map((q, i) => { const sh = World.shade("small", "dining"), d = V(c.x - g.x, 0, c.z - g.z).normalize(); sh.G.position.set(g.x + d.x * .62 - d.z * q, .02, g.z + d.z * .62 + d.x * q); sh.G.scale.setScalar(.36 + .05 * (i % 2)); return sh }) }
  if (S.band && World.hall) S.band.forEach((b, i) => { b.G.position.copy(W("dining", -1.1 + i * 1.1, 19.6, .17)); b.G.scale.setScalar(.6) });
  if (has("imp") && !def.ball) { const sh = World.shade("small", "dining"); sh.G.position.copy(W("dining", -3.5, 5.0, 0)); sh.G.scale.setScalar(.42); S.imp = { sh } }
}
/* 油の鍋は一つしかないので、揚げものの注文は続けて来ないようにする。前の揚げものから、二人はあける（SPARE） */
const SPARE = 2, isFry = d => dishOf(d).method === "fry", other = ok => { const M = S.def.menu.filter(m => !isFry(m) && (!ok || ok(dishOf(m)))); return M.length ? pick(M) : null };
function spread() { let n = -9; S.menu.forEach((d, i) => { if (!isFry(d)) return; if (i - n > SPARE) return void (n = i); const j = S.menu.findIndex((e, k) => k > i + SPARE && !isFry(e) && !S.menu.slice(Math.max(0, k - SPARE), k + SPARE + 1).some(isFry)); if (j > 0) [S.menu[i], S.menu[j]] = [S.menu[j], d]; else S.menu[i] = other() || d }) }
/* 好物や「いつもの」で重なったときも、揚げもののお客さんがまだ待っていれば、ほかの皿にしてもらう */
function spareFry(g, i) { if (g.dish.method !== "fry") return; if (!g.sure && !g.vip && S.named?.at !== i && (i - (S.fryN ?? -9) <= SPARE || S.guests.some(o => o !== g && /^(come|wait|walk|ask|hold)$/.test(o.st) && o.dish?.method === "fry"))) { const d = other(d => d.method !== "raw"); if (d) { g.dish = dishOf(d); g.usual = g.hide = false; if (g.dish.ask && !g.spec && !g.sir && !g.lap && !g.kara && !g.cold && !g.suva) g.spec = pick(["rare", "normal", "well"]); return } } S.fryN = i }
function clearNight() { sound.scene(null); sound.still(0); if (!S) return; ballClear(); S.dirty.forEach(d => d && d.forEach(o => o.removeFromParent())); S.satan?.dispose(); S.keel?.dispose(); S.imp?.sh.dispose(); S.band?.forEach(b => b.dispose()); S.lost?.sh.dispose(); World.watch = null; $("#satan").classList.remove("on"); for (const g of S.guests) g.sh?.dispose(); for (const o of Object.values(S.obj || {})) o.removeFromParent(); S.burners.forEach(b => b?.g?.removeFromParent()); S.plates.forEach(p => p?.g?.removeFromParent()); S.guests.forEach(g => g.dg?.removeFromParent()); endMode(true); P.hand.clear(); handKey = ""; if (S.dark) relight(); BM.forEach((m, i) => fire(i, false)); sound.burn(0) }

/* ---------- 注文と手持ちのつながり ---------- */
const holds = () => S.guests.filter(g => g.st === "hold"), selItem = () => S.tray.find(i => i.id === S.sel), freeSeat = () => World.TB.map((_, n) => n).find(n => !S.dirty[n] && S.lost?.seat !== n && !S.guests.some(g => g.seat === n));
const ln = (g, k) => g?.kind === "silent" && MUTE[k] || (VOICE[g?.reg] || VOICE[g?.who])?.[k] || LINES[k] || RAGE[k] || CALM[k] || (k === "chilly" ? WAX.chilly : k === "dry" ? [DRINKS.dry] : NM[k]);   // その客の言いかた。無ければ、ふつうの客の
const tm = g => TEMPER[g?.reg || g?.who] || {};   // 客の性分（待てる長さ、食べる早さ、卓の汚しかた）
const limit = g => S.def.patience * (1 + .25 * lv("flower")) * (g?.vip?.rush || 1) * (tm(g).wait || 1) * (1 + REG.wait * (g?.lv || 0)) * (1 + .15 * bf("calm")) * (S.sup?.incense ? 1.2 : 1) * (S.warm ? 1.15 : 1), anger = g => clamp((g.wt || 0) / limit(g), 0, 1), patience = g => 1 - anger(g);
const HANDS = { pour: 1, cut: 1, fin: 1, shadow: 1, serve: 1, pick: 1, rage: 1, hone: 1, prep: 1, mix: 1, sneak: 1, ice: 1 };   // 手がふさがっているあいだ、火は進まない
const isCold = it => !!it.cold || it.method === "raw", okDish = g => { const d = matchDish(g); return d && g.cold && !isCold(d) ? null : d };
/* その客に出すとよい皿。割りあては pipeline がまとめて決めるので、隣の客の皿を取りちがえない */
const matchDish = g => { const p = pipeline().get(g.id); return p?.n === 4 && S.tray.includes(p.i) ? p.i : null };
/* 伝票ごとに、いま店のどこまで進んでいるか。n：1 切った、2 火にかけた、3 皿の上、4 できあがり
   同じ料理を頼んだ客が何人もいるときは、焼きかげんと肉の好みがいちばん合う組から決めていく。off＝合っていないところ（"done" 焼きかげん、"taste" 肉） */
function pipeline() {
  const pool = [...S.tray.map(i => ({ i, n: i.kind === "dish" ? 4 : 1 })), ...S.ice.map(e => ({ i: e.it, n: 4 })), ...S.plates.filter(Boolean).map(i => ({ i, n: 3 })), ...S.burners.filter(Boolean).map(b => ({ i: b.item, n: 2, m: b.m, b }))], out = new Map(), L = [], used = new Set();
  const ok = (p, d) => p.i.cut === d.cut && (p.n === 1 ? !p.i.prep || p.i.prep === d.prep : (p.i.method || p.m) === d.method) && (p.n < 4 || p.i.finish === d.finish);
  holds().forEach((g, o) => { const d = g.dish, sp = g.spec || "normal"; for (const p of pool) {
    if (!ok(p, d)) continue; const bad = !fits(g.taste, p.i.p); if (bad && p.n === 1) continue;   // 好みに合わない切り身は、まだ割りあてない（切りなおせる）
    const over = p.n >= 3 ? p.i.done !== sp : p.n === 2 && pct(p.b) >= BAND[sp][1], c = (p.n >= 3 && p.i.done === "burnt" ? 3 : over ? 1 : 0) + (bad ? 1 : 0) + (!g.cold && p.i.cold && p.i.method !== "raw" ? 1 : 0) + (p.i.p?.nm ? .2 : 0);
    L.push({ g, p, c, o, off: over ? "done" : bad ? "taste" : "", v: p.n + (p.i.prep && p.i.prep === d.prep ? .5 : 0) + (g.cold && p.n === 4 && isCold(p.i) ? .4 : 0) });
  } });
  L.sort((a, b) => a.c - b.c || !!b.g.taste - !!a.g.taste || b.v - a.v || a.o - b.o);
  for (const { g, p, c, off } of L) if (!out.has(g.id) && !used.has(p)) { used.add(p); out.set(g.id, { ...p, c, off }) } return out;
}
const seatOf = g => SEAT[g.seat].replace("の卓", "");
const done = (k, p) => p ? { cut: p.n >= 1, prep: p.n >= 2 || !!p.i.prep, cook: p.n >= 3, fin: p.n >= 4 }[k] : false;
const owner = it => { const q = pipeline(); return holds().find(g => q.get(g.id)?.i === it) }, want = it => owner(it)?.dish || DISHES.find(d => S.def.menu.includes(d.id) && d.cut === it.cut && (!it.prep || d.prep === it.prep)) || DISHES.find(d => d.cut === it.cut), methodOf = it => want(it).method, finishOf = p => dishFor(p).finish;
const canPrep = it => it?.kind === "cut" && !it.prep ? DISHES.find(d => S.def.menu.includes(d.id) && d.cut === it.cut && d.prep) : null;
const needCuts = () => { const q = pipeline(); return holds().filter(g => !g.hide && !q.has(g.id)).map(g => g.dish.cut) };

/* ---------- 火加減 ---------- */
const DUR = { pan: 27, pot: 33, fry: 25 }, LOW = .1, BAND = { rare: [.60, .75], normal: [.75, .94], well: [.94, 1.14] }, BURNT = 1.45;
const dur = b => DUR[b.m] * (1 + .3 * lv("pan")) * (1 + .15 * bf("fire")), pct = b => b.t / dur(b);
const FLIP = [.26, .52], STIR = [[.18, .34], [.42, .58]];
const picky = () => S.def.picky > 0 || onMenu(d => d.ask);
/* いま鍋に手を出すと何になるか */
function act(b) {
  const p = pct(b);
  if (b.m !== "pot" && !b.flip && p >= .20 && p < .60) return "flip";
  if (b.m === "pot") { const i = STIR.findIndex(([a, z], i) => !b.stir[i] && p >= a && p < z); if (i >= 0) return "stir" }
  return p >= .60 ? "lift" : null;
}
const pk = b => b.m !== "fry" && b.item.cut !== "blood" && picky();
const calls = b => { const p = pct(b); return (b.m !== "pot" && !b.flip && p >= FLIP[0] && p < FLIP[1]) || (b.m === "pot" && STIR.some(([a, z], i) => !b.stir[i] && p >= a && p < z)) || p >= (pk(b) ? BAND.rare[0] : BAND.normal[0]) };

/* ---------- 次にすること ---------- */
function hint() {
  const G = S.guests, q = pipeline();
  if (S.mode) return [S.mode.tip, null];
  if (S.dark) return [`明かりが消えた。ろうそくに火をつける　${S.dark.lit}／${S.dark.spots.length}`, S.dark.spots.find(s => !s.lit)?.r];
  const b = S.burners.find(b => b && calls(b)); if (b) { const a = act(b); return [a === "flip" ? "肉をひっくり返す" : a === "stir" ? "吹きこぼれそう。かき混ぜる" : "火から上げる", "kitchen"] }
  if (S.lost?.fear) return [`${SEAT[S.lost.seat]}の人間を、なだめる`, "dining"]; if (S.lost?.st === "wait") return ["受付に目の光らない人がいる", "reception"];
  if (S.wind <= 0) return ["音楽が止まった。蓄音機のねじを巻く", "dining"];
  if (S.toast && !S.toast.done) return S.toast.n < BALL.toast ? [`乾杯の「サン・ムスー」を注ぐ　${S.toast.n}／${BALL.toast}`, "dining"] : ["乾杯", null]; if (G.some(g => cupFor(g))) return ["飲み物を客席へ運ぶ", "dining"]; if (G.some(g => g.st === "hold" && okDish(g))) return ["料理を客席へ運ぶ", "dining"]; if (S.ice.some(e => e.t <= 0) && S.tray.length < cap()) return ["冷えた皿を冷蔵庫から出す", "plate"]; if (G.some(g => g.st === "hold" && g.cold && matchDish(g)) && S.ice.length < WAX.slots) return ["冷蔵庫で冷やす", "plate"];
  const p = S.plates.find(Boolean); if (p) return [`${dishFor(p).name}を「${FINISHES[finishOf(p)]}」で仕上げる`, "plate"];
  for (const c of S.tray) { const d = c.kind === "cut" && owner(c)?.dish; if (!d) continue; if (d.prep && !c.prep) { if (d.prep === "coat" || S.plates.some(x => !x)) return [`${CUTS[c.cut].name}を${PREPS[d.prep]}`, "prep"] } else if (S.burners.some((b, i) => !b && BM[i] === d.method)) return [`${CUTS[c.cut].name}を${METHODS[d.method]}`, "fire"] }
  if (G.some(g => g.st === "ask")) return ["注文を聞く", "dining"];
  if (G.some(g => g.st === "wait") && freeSeat() == null && S.dirty.some(Boolean)) return [S.dirty.some(d => d?.relic) ? "席になにか残っている" : "汚れた卓を片づける", "dining"];
  if (!S.def.ball && G.some(g => g.st === "wait") && freeSeat() != null) return ["受付の客を席へ案内する", "reception"];
  const dk = needDrinks(); if (dk.length && S.cups.length < BAR.max) return [`酒の台で「${drinkOf(dk[0]).name}」を注ぐ`, "dining"];
  const n = needCuts(); if (S.def.ball && n.length) return [`解体所で、キールから「${CUTS[n[0]].name}」を受けとる`, "butchery"]; if (n[0] === "blood") return ["解体所で、四つの血を合わせる", "butchery"]; if (n.length && job("sharp") && S.edge < .4) return ["刃がなまっている。砥石で研ぐ", "butchery"]; if (n.length) return [`解体所で「${CUTS[n[0]].name}」を切り分ける`, "butchery"];
  if (G.some(g => g.st === "hold" && g.hide)) return [G.some(g => g.st === "hold" && g.enc) ? "おかわりに合う肉を解体所で選ぶ" : G.some(g => g.st === "hold" && g.usual && g.hide) ? "「いつもの」の肉を、解体所で選ぶ" : "謎の注文にあう肉を解体所で選ぶ", "butchery"]; if (S.dirty.some(Boolean)) return [S.dirty.some(d => d?.relic) ? "席になにか残っている" : "汚れた卓を片づける", "dining"]; if (S.burners.some(Boolean)) return ["火が通るのを待つ", "fire"];
  { const E = G.filter(g => g.st === "eat" && !g.mad); if (E.some(canChat)) return ["食べ終わった常連がまだ席にいる", "dining"]; if (E.some(g => !g.not)) return ["客が食べている", "dining"]; if (E.length) return [E[0].not, "dining"] }
  return S.def.ball ? ["次の注文を待つ", "dining"] : ["次の客を待つ", "reception"];
}

/* ---------- 画面の上の札と伝票 ---------- */
let sig = "", hung = new Set(), lsig = "";
function ui() {
  if (!S) return; const q = pipeline(), G = S.guests, H = holds(), h = hint(); $("#h-night").textContent = S.def.name; $("#h-left").textContent = S.rush?.warn > S.t ? `込み合うまで ${Math.ceil(S.rush.warn - S.t)}` : `${S.def.ball ? "残りの注文" : "残りの客"} ${S.def.guests - S.gone}`;
  const cnt = { reception: G.filter(g => g.st === "wait").length + (S.lost?.st === "wait" ? 1 : 0), dining: G.filter(g => g.st === "ask" || (g.st === "hold" && (okDish(g) || cupFor(g)))).length + (needDrinks().length ? 1 : 0) + S.dirty.filter(Boolean).length + (S.wind <= 0 ? 1 : 0) + (S.lost?.fear ? 1 : 0), kitchen: S.burners.filter(b => b && calls(b)).length, butchery: 0 }, near = World.room;
  const k = JSON.stringify([H.map(g => g.id + ":" + (q.get(g.id)?.n || 0) + (q.get(g.id)?.i.prep || "") + g.dish.id + (g.hide ? "?" : "") + (g.eaten || 0) + (g.drink ? g.drink.k + g.drink.ok : "")), S.cups.map(c => c.id), S.toast?.n, S.tray.map(i => i.id + (i.prep || "")), dumps().length, S.fed, S.ice.map(e => e.t <= 0 ? 1 : 0), S.tray.map(i => i.cold ? 1 : 0), S.sel, cnt, near, stn(), S.plates.map(p => p ? 1 : 0), h, !!S.mode, S.mode?.kind, S.gone, S.threaded, World.room, prog.tut, S.help, S.burners.map(b => b ? (b.keel ? 2 : 1) : 0)]); if (k === sig) return; sig = k;
  coach(h); $("#hint").textContent = S.def.ball ? h[0].replace("客席", "広間") : h[0]; $("#hint").dataset.r = h[1] || ""; $("#hint").classList.toggle("tip", !h[1]);
  $("#tickets").innerHTML = H.map(g => { const n = q.get(g.id)?.n || 0, of = q.get(g.id)?.off, d = g.dish, nw = !hung.has(g.id); hung.add(g.id); if (g.hide) return `<button class="tk vip ${nw ? "nw" : ""}" data-t="${g.id}"><b>${g.usual || g.enc ? REG[g.reg].name : g.vip.name}</b><q>${slipNo(g)}</q><u data-s="${SEAT[g.seat].replace("の卓", "")}">${SEAT[g.seat]}</u><p>${g.usual ? "「いつもの」<br>押して常連帳へ" : g.enc ? epOf(g.reg, g.bond).slip : RIDDLES[d.id]}</p>${drinkBadge(g)}<span class="wax"><i data-w="${g.id}"></i></span></button>`; return `<button class="tk ${g.vip ? "vip" : ""} ${nw ? "nw" : ""} ${g.taste && g.spec ? "two" : ""} ${of === "done" && n > 2 ? "off" : ""}" data-t="${g.id}" data-n="${n}">${g.taste ? `<i class="ws ${n && !fits(g.taste, q.get(g.id).i.p) ? "no" : ""}">${g.taste.name}</i>` : ""}<b class="${callOf(d).length > 6 ? "lg" : ""}">${callOf(d)}</b><q>${slipNo(g)}</q><u data-s="${SEAT[g.seat].replace("の卓", "")}">${SEAT[g.seat]}</u>${g.list?.length > 1 ? `<s>あと${g.list.length - g.eaten}皿</s>` : ""}<ol class="n${steps(d).length}">${steps(d).map(([k, t, u]) => `<li class="${done(k, q.get(g.id)) ? "ok" : ""}">${u || t}${k === "cut" && g.taste ? `<em class="wt ${n && !fits(g.taste, q.get(g.id).i.p) ? "no" : ""}">${g.taste.name}${n && !fits(g.taste, q.get(g.id).i.p) ? "ではない" : ""}</em>` : ""}${k === "cook" && (g.spec || of === "done" && n > 2) ? `<em class="${of === "done" && n > 2 ? "wt no" : ""}">${of === "done" && n > 2 ? "焼きかげんが違う" : (d.method === "pot" ? DONE_POT : DONE)[g.spec]}</em>` : ""}${k === "fin" && g.cold ? `<em class="cold">冷やす</em>` : ""}${k === "fin" && g.suva ? `<em class="warm">熱いうちに</em>` : ""}</li>`).join("")}</ol>${drinkBadge(g)}<span class="wax"><i data-w="${g.id}"></i></span></button>` }).join(""); $("#bar").classList.toggle("full", H.length > 3);
  $("#tray").innerHTML = S.tray.map(i => `<button class="it ${i.kind === "cut" ? "raw" : "dish"}" data-i="${i.id}" aria-pressed="${i.id === S.sel}"><img src="img/${i.kind === "cut" ? "raw_" + rawKey(i) : "dish_" + dishFor(i).id}.webp" alt=""><span>${i.kind === "cut" ? CUTS[i.cut].name + (i.prep ? "・衣" : "") : (i.cold ? "冷・" : "") + dishFor(i).name}</span>${i.kind === "dish" ? trayTo(i, q) : ""}</button>`).join("") + cupTray() + threadBtn();
  { const at = stn(), n = { fire: S.burners.filter(b => b && calls(b)).length + S.tray.filter(i => i.kind === "cut" && owner(i) && need1(i) === "fire").length, plate: S.plates.filter(Boolean).length + S.tray.filter(i => canPrep(i) && owner(i)?.dish.prep).length }, e = $("#stn"), on = near === "kitchen" && !S.mode; e.hidden = !on; if (on) e.innerHTML = Object.entries(STN).map(([k, t]) => `<button data-s="${k}" aria-current="${k === at}">${t}${n[k] ? `<i>${n[k]}</i>` : ""}</button>`).join("") + `<button class="kl" data-s="keel"><span class="sg" style="--d:-${(performance.now() / 1000 % 48).toFixed(1)}s">${KEEL_SIGIL}</span><span>キールと<br>話す</span>${S.burners.some(b => b && !b.keel) && S.help > 0 ? "<i>！</i>" : ""}</button>` } $("#rooms").classList.toggle("r3", !!S.def.ball); $("#rooms").innerHTML = Object.entries(ROOMS).filter(([k]) => !S.def.ball || k !== "reception").map(([k, n]) => `<button data-r="${k}" aria-current="${k === near}">${S.def.ball && k === "dining" ? "広間" : n}${cnt[k] ? `<i>${cnt[k]}</i>` : ""}</button>`).join(""); cue(h);
}
/* できた皿の札に、行き先を出す。合う客がいなければ、焼きかげんを書く */
function trayTo(i, q) { const g = holds().find(g => q.get(g.id)?.i === i && q.get(g.id).c < 1 && !g.hide); return g ? `<u class="to">${seatOf(g)}へ</u>` : picky() && !/raw|fry/.test(i.method) && i.cut !== "blood" ? `<u class="to no">${{ rare: "赤め", normal: "ふつう", well: "よく焼き", burnt: "焦げ" }[i.done]}</u>` : "" }
/* 第一夜の案内。キールが、そのつど一つずつ教える。いちど出来たことは、もう言わない */
const coaching = () => !!S && !S.idx && S.night === 0 && prog.tut !== 2 && (prog.night === 0 || prog.tut === 1);
let coachAt = "";
function coach(h) {
  const el = $("#coach"), off = () => { el.hidden = true; document.body.classList.remove("coaching"); coachAt = "" }; if (!coaching()) return off(); const q = S.coach ||= { top: 0, seen: {} }, m = S.mode, H = holds(), room = World.room; let id = "";
  if (S.gone > 0) id = "end"; else if (m) id = m.kind === "cut" ? "knife" : m.kind === "fin" ? "pour" : ""; else { const b = S.burners.find(b => b && calls(b)); id = b ? act(b) : H.some(okDish) ? "serve" : S.plates.some(Boolean) ? "finish" : S.tray.some(i => i.kind === "cut") ? (room === "kitchen" && stn() === "fire" ? "fire" : "carry") : S.guests.some(g => g.st === "ask") ? "ask" : S.guests.some(g => g.st === "wait") ? "seat" : needCuts().length ? (room === "butchery" ? "cut" : "slip") : S.burners.some(Boolean) ? "watch" : "" }
  const K = Object.keys(COACH), n = K.indexOf(id), turn = /flip|stir/.test(id); if (n < 0 || n < q.top && !(turn && !q.seen[id])) return off(); if (!turn) q.top = Math.max(q.top, n); q.seen[id] = 1; if (id === "end" && !q.end) { q.end = 1; const s = S; setTimeout(() => { if (S === s) { prog.tut = 2; store.set("prog", prog); sig = "" } }, 14000) }
  el.hidden = false; document.body.classList.add("coaching"); if (coachAt === id) return; coachAt = id; el.innerHTML = `<img src="${KEEL_ART.face}" alt=""><p>${COACH[id]}</p><button aria-label="案内を閉じる">もういい</button>`; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); sound.play("pick", .4);
}
function cue(h) { if (!coachAt || S.mode || !h[1]) return; const to = ROOMS[h[1]] ? h[1] : "kitchen", st = h[1] === "prep" ? "plate" : h[1]; (World.room !== to ? $(`#rooms [data-r="${to}"]`) : STN[st] && stn() !== st ? $(`#stn [data-s="${st}"]`) : null)?.classList.add("cue") }
const slipNo = g => "№ " + String((S.night > 90 ? 11 : S.night + 1) * 100 + g.id % 100).padStart(4, "0");
let toastT; function toast(s, ms = 2300) { const t = $("#toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), ms) }
/* 3D の中の位置についてくる札 */
const L = new Map();
function lab(id, html, cls, pos, sh) { let e = L.get(id); if (!e) { e = { el: document.createElement("div") }; labels.append(e.el); L.set(id, e) } if (e.h !== html) { e.el.innerHTML = html; e.h = html } if (e.c !== cls) { e.el.className = "lb " + cls; e.c = cls; e.to = "" } e.pos = pos; e.sh = sh; e.seen = true }
/* ふきだしの置き場所。頭の上に入りきらないときは、顔にかぶせず、顔の横（入るなら）か、あごの下に出す。戻り値は、しっぽの向き */
function sayAt(e, x, top) {
  const h = e.sh.headY(), g = e.sh.G.position, q = y => World.toScreen(V(g.x, g.y + y, g.z)), a = q(h * (e.sh.pup?.open ? 1.07 : 1)), b = q(h - .42), k = Math.abs(b.y - a.y), w = e.w / 2, side = k * .62 + w + 14, L = a.x - side - w > 6, R = a.x + side + w < innerWidth - 6, flo = $("#bar").offsetTop - 8;
  if (L || R) { const r = R && (!L || a.x < innerWidth / 2); e.x = a.x + (r ? side : -side); e.y = clamp((a.y + b.y) / 2 + e.hh / 2, top, Math.max(top, flo)); return r ? "byR" : "byL" }
  e.y = Math.max(top, Math.min(b.y + 12 + e.hh, flo)); e.x = x; return "byD";
}
function drawLabels() {
  L.forEach(e => e.seen = false); if (S && running) marks(); const T = [];
  L.forEach((e, id) => {
    if (!e.seen) { e.el.remove(); L.delete(id); return } const p = World.toScreen(e.pos), say = e.c === "say", on = p.ok || say && Math.abs(p.x / innerWidth - .5) < .5; e.el.style.display = on ? "" : "none"; e.box = null; if (!on) return;
    if (e.m !== e.h + e.c + innerWidth) { e.w = e.el.offsetWidth; e.hh = e.el.offsetHeight; e.m = e.h + e.c + innerWidth } const w = e.w / 2 + 8; e.x = clamp(p.x, w, innerWidth - w); e.y = p.y; if (say) { const top = e.hh + (innerWidth < 700 && innerHeight > innerWidth ? Math.max(66, Math.round(hudEnd() * innerHeight)) + 14 : 64), to = p.y >= top ? "" : e.sh ? sayAt(e, e.x, top) : (e.y = top, ""); if (e.to !== to) { e.el.classList.remove("byL", "byR", "byD"); if (to) e.el.classList.add(to); e.to = to } }
    if (/^(tag|gn|gwrap)/.test(e.c)) { const g = e.c === "gwrap", up = g ? e.el.lastElementChild?.offsetHeight || 0 : 0; e.box = { w: Math.max(e.w, g ? 90 : 0), h: e.hh + up, o: e.c[1] === "n" ? 0 : g ? -up / 2 : 0, fix: g }; T.push(e) }
  });
  /* 近すぎる札は、下のほうを押し下げる（鍋の表示は動かさない） */
  const GAP = 9, floorY = $("#stn").hidden ? $("#bar").offsetTop + ($("#tickets").firstChild ? 0 : 30) : $("#stn").offsetTop - 2; if (S && !S.mode && World.room === "kitchen") for (const e of T) if (e.y > floorY - e.box.h / 2 && e.y < floorY + 26) e.y = floorY - e.box.h / 2 - 2; for (let k = 0; k < 6; k++) { T.sort((a, b) => a.y - b.y); let hit = false; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j], dx = (a.box.w + b.box.w) / 2 + GAP - Math.abs(a.x - b.x), dy = (a.box.h + b.box.h) / 2 + GAP - Math.abs(b.y + b.box.o - a.y - a.box.o); if (dx <= 0 || dy <= 0) continue; hit = true; if (dx < dy * .7) { const q = (b.x >= a.x ? 1 : -1) * dx; if (a.box.fix) b.x += q; else if (b.box.fix) a.x -= q; else { a.x -= q / 2; b.x += q / 2 } } else if (b.box.fix || !a.box.fix && b.y + b.box.o + dy + b.box.h / 2 > floorY) a.y -= dy; else b.y += dy } if (!hit) break }
  L.forEach(e => { if (e.el.style.display !== "none") e.el.style.transform = `translate(${e.x}px,${e.y}px)` });
}
const labAct = { board: () => startPrep("mince"), crumb: () => startPrep("coat"), vial: () => startMix(), pail: () => keelTalk(), ice: () => chill(), hone: () => startHone(), lost: () => S.lost.fear ? soothe() : meetLost() };
function labTap(x, y) {
  for (const [id, e] of L) { const b = e.box; if (!b || e.c === "gwrap" || Math.abs(e.x - x) > b.w / 2 + 5 || Math.abs(e.y + b.o - y) > b.h / 2 + 5) continue; const f = labAct[id] || (/^bt\d/.test(id) ? () => tapBurner(+id[2]) : /^f(wine|herb|salt|yolk|bread)$/.test(id) ? () => startFin(id.slice(1)) : /^p/.test(id) && CUTS[id.slice(1)] ? () => startCut(id.slice(1)) : null); if (f) return f }
}
const HZ = [1.52, 1.58, 1.58, 1.66, 1.74, 0, 1.56], LP = (c, i) => c === "bone" ? W("butchery", BOX3[0], BOX3[1] - .3, .98) : W("butchery", PX[i], PY - .15, HZ[i]);
/* 席についたときの高さ。体の大きさは変えず、腰を落とす（足もとは卓と床に隠れる） */
const lift = s => -.19 * s.headY() + ({ small: .34, wide: .06, suva: -.06, satan: .24, lap: -.02, sir: .0, kara: .3 }[s.k] || 0), gv = g => g.sh.G.position;
function marks() {
  const r = World.room, mv = !!World.rig.path, m = S.mode;
  if (S.dark) for (const [i, s] of S.dark.spots.entries()) if (!s.lit && s.r === r) lab("d" + i, "火", "mark warm", s.p);
  if (r === "dining" && !mv && !m) { S.dirty.forEach((d, n) => d && lab("c" + n, d.relic ? "見る" : "片づけ", "mark small", W("dining", World.TB[n][0], World.TB[n][1] + .15, 1.0))); if (job("wind") && S.wind < .3) lab("wind", "ねじ", "mark warm", P.gram) }
  if (r === "dining" && !mv && !m && !phone && job("drink")) lab("cask", "酒の台", "tag" + (needDrinks().length ? " need" : " dim"), W("dining", BAR.at[0] - .2, BAR.at[1], 1.62));
  if (r === "butchery" && !mv && !m && !phone && job("sharp") && S.edge < .8) lab("hone", "研ぐ", "tag" + (S.edge < .4 ? " need" : ""), W("butchery", -.52, 1.78, .95));
  if (m?.kind === "cut" && m.items) m.items.forEach((q, i) => lab("i" + i, "", "glint", q.o.position));
  for (const g of S.guests) {
    if (!g.sh || g.sh.r !== r && !(r === "dining" && g.st === "walk")) continue; const p = gv(g).clone(); p.y += g.sh.headY() * (g.sh.pup?.open ? 1.07 : 1) + .12;
    if (g.say) { lab("s" + g.id, g.say, "say", p.add(V(0, .02, 0)), g.sh); continue }
    if (mv || m) continue; if (g.st === "wait" && r === "reception") lab("g" + g.id, "案内", "mark", p); if (g.st === "ask") lab("g" + g.id, "注文", "mark", p); if (g.st === "hold" && cupFor(g)) lab("g" + g.id, "杯", "mark", p); else if (canChat(g)) lab("g" + g.id, "声をかける", "tag need", p); else if (g.st === "hold" && S.tray.some(i => i.kind === "dish")) lab("g" + g.id, "配膳", "mark", p);
  }
  if (S.chat?.h && r === "dining" && !mv && !m && !S.chat.h.g?.say) { const h = S.chat.h, p = h.sh.G.position.clone(); p.y += h.sh.headY() + .14; lab("chat", S.chat.s, "say", p, h.sh) }
  { const q = S.lost; if (q && q.sh.r === r && q.st !== "gone") { const p = q.sh.G.position.clone(); p.y += q.sh.headY() + .12; if (q.say) lab("lost", q.say, "say", p, q.sh); else if (!mv && !m && (q.st === "wait" || q.fear)) lab("lost", q.fear ? "なだめる" : "声をかける", "tag need", p) } }
  if (mv && r !== "kitchen") return;
  if (r === "butchery" && !m && !phone) { const n = needCuts(); menuCuts().forEach(c => { const i = CUTK.indexOf(c); lab("p" + c, CUTS[c].name + (S.named?.cut === c && S.named.st === "hang" ? `<i class="nt">名札</i>` : ""), "tag hang" + (n.includes(c) ? " need" : " dim"), LP(c, i)) }); if (P.vials[0].visible) lab("vial", "血を合わせる", "tag" + (n.includes("blood") ? " need" : " dim"), W("butchery", VI(1.5), VY - .28, .97)) }
  if (m?.kind === "prep" && m.k === "mince" && !m.lock) m.bins.forEach((n, i) => n < 4 && lab("mb" + i, 4 - n, "tag need", W("kitchen", BD[0] + (i - 1) * .1, BD[1] + .1, .99)));
  if (m?.kind === "mix") { if (!m.lock && m.v == null) TYPES.forEach((t, i) => m.used.includes(i) || lab("v" + i, t + "型", "tag need", W("butchery", VI(i), VY, 1.215))) }
  if (r === "kitchen" && !(m && /fin|prep|mix/.test(m.kind))) {
    const it = selItem(), at = stn();
    if (phone) { if (at === "plate" && !mv && !m) S.plates.forEach((q, i) => q && lab("pl" + i, `${dishFor(q).name}${job("taste") && q.p ? `<small>${who(q.p)}</small>` : ""}`, "gn on", W("kitchen", SLOT[i], phone ? 2.06 : 2.0, .93))); return }
    if (at === "plate" && !mv && !m) { const nd = S.tray.filter(canPrep).map(owner).find(g => g?.dish.prep); if (P.board.visible) lab("board", "たたく", "tag" + (nd?.dish.prep === "mince" ? " need" : ""), W("kitchen", BD[0], BD[1] - .04, 1.06)); if (P.crumbs.visible) lab("crumb", "衣をつける", "tag" + (nd?.dish.prep === "coat" ? " need" : ""), W("kitchen", CT[0], CT[1] - .04, 1.06)) }
    if (at === "fire") BM.forEach((k, i) => { if (k === "fry" && !P.b4.visible) return; const b = S.burners[i], x = World.BURN[i]; if (b) lab("b" + i, gauge(b) + `<span class="gn">${CUTS[b.item.cut].name}${job("taste") && b.item.p ? `<small>${who(b.item.p)}</small>` : ""}${pk(b) && owner(b.item) ? `<small>${seatOf(owner(b.item))}・${owner(b.item).spec ? (b.m === "pot" ? DONE_POT : DONE)[owner(b.item).spec] : "ふつうに"}</small>` : ""}${b.keel ? "<small>キールが番</small>" : ""}</span>`, "gwrap", W("kitchen", x, 4.1, b.m === "pot" ? 1.52 : 1.42)); else if (!mv) lab("bt" + i, METHODS[k], "tag" + (it?.kind === "cut" && methodOf(it) === k && !(want(it).prep && !it.prep) ? " need" : ""), W("kitchen", x, 4.1, k === "pot" ? 1.27 : 1.12)) });
    if (at === "plate" && !mv) { const p = S.plates.find(Boolean); for (const k in FINPOS) if (P[k].visible) lab("f" + k, k === "wine" ? "ソース" : FINISHES[k], "tag" + (p && finishOf(p) === k ? " need" : ""), FL(k)); if (!m && P.ice.visible) lab("ice", iceText(), "tag" + (iceNeed() ? " need" : ""), W("kitchen", ICE[0] + .06, ICE[1] - .2, 1.16)); if (!m) { if (0) lab("pail", "", "tag kraft", W("kitchen", PAIL[0], PAIL[1] - .1, 1.2)); S.plates.forEach((q, i) => q && lab("pl" + i, `${dishFor(q).name}${job("taste") && q.p ? `<small>${who(q.p)}</small>` : ""}`, "gn on", W("kitchen", SLOT[i], phone ? 2.06 : 2.0, .93))) } }
  }
}
const arc = (a, b, r = 38) => { const p = t => [50 + r * Math.sin(t * 6.283), 50 - r * Math.cos(t * 6.283)], [x1, y1] = p(a), [x2, y2] = p(b); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}` };
/* 右上の丸：どの部屋にいても火加減が見え、強火と弱火を切りかえられる */
let stT = 0; const stE = [];
function stove(dt) {
  if ((stT -= dt) > 0) return; stT = .1; pad(); aids(); { const e = $("#stove"), y = phone && innerWidth < innerHeight ? Math.round($("#hint").getBoundingClientRect().bottom + 6) + "px" : ""; if (e.style.top !== y) e.style.top = y;
    /* 横長のスマホでは、下の台のボタンにかからない段数で折り返す */
    const q = phone && innerWidth > innerHeight ? Math.max(2, Math.floor(((World.room === "kitchen" ? $("#stn") : $("#rooms")).getBoundingClientRect().top - 54) / 41)) : 0; if (e.q !== q) { e.q = q; e.style.gridTemplateRows = q ? `repeat(${q},38px)` : "" } } S.burners.forEach((b, i) => {
    let e = stE[i]; if (!e) { e = stE[i] = document.createElement("div"); e.className = "sv"; e.innerHTML = `<button class="g" data-b="${i}"></button><button class="f" data-f="${i}"></button>`; $("#stove").append(e) } const on = !!b; if (e.on !== on) { e.on = on; e.classList.toggle("on", on) } if (!b) return;
    const mg = has("magic") && calls(b) && !b.keel, h = gauge(b) + (mg && S.mg > 0 ? `<i class="mgc">${Math.ceil(S.mg)}</i>` : ""); e.classList.toggle("mg", !!mg && !(S.mg > 0)); if (e.h !== h) { e.h = h; e.firstChild.innerHTML = h; e.firstChild.setAttribute("aria-label", `${CUTS[b.item.cut].name}の${METHODS[b.m]}具合`) } const t = `<b>${CUTS[b.item.cut].name}</b>${b.low ? "弱火" : "強火"}`; if (e.t !== t) { e.t = t; e.lastChild.innerHTML = t; e.lastChild.classList.toggle("low", !!b.low) } });
}
$("#stove").onclick = e => { const b = e.target.closest("button"); if (!b || !running || S.mode?.lock) return; if (b.dataset.f) { const q = S.burners[+b.dataset.f]; if (q) { q.low = !q.low; stT = 0; sound.play("pick"); toast(q.low ? "弱火にした。ほとんど火は進まない" : "強火に戻した", 1300) } } else if (!farHand(+b.dataset.b, b)) go("fire") };
/* 遠火の術：右上の丸を押して、離れたところから返す・混ぜる・上げる。使うと MAGIC.cool 秒だけ休む。使いどころでないときは、これまでどおり火の前へ行く */
function farHand(i, el) {
  const b = S.burners[i], n = lv("magic"); if (!n || !b || b.lock || b.keel || !calls(b) || World.room === "kitchen" && stn() === "fire" && !S.mode) return false;
  if (S.mg > 0) { toast(`遠火の術は、あと${Math.ceil(S.mg)}秒`, 1200); return true } if (act(b) === "lift" && !S.plates.some(x => !x)) { toast("皿を置く場所がない。先に仕上げよう"); return true }
  S.mg = MAGIC.cool[n]; sound.play("magic"); const c = document.createElement("span"); c.className = "cast"; c.innerHTML = KEEL_SIGIL; el.append(c); setTimeout(() => c.remove(), 900); for (let k = 0; k < 10; k++) World.puff(W("kitchen", World.BURN[i] + Math.cos(k * .63) * .2, 4.1 + Math.sin(k * .63) * .2, 1.12), { c: 0xa060ff, add: 1, a: .6, z: .03, g: .06, l: 1.1, vy: .3 }); tapBurner(i); stT = 0; return true;
}
function gauge(b) {
  const p = pct(b), a = act(b), hot = calls(b), z = pk(b) ? Object.keys(BAND) : ["normal"], f = x => x / BURNT, n = b.m !== "pot" ? (b.flip ? [] : [FLIP]) : STIR.filter((_, i) => !b.stir[i]);
  const cur = Object.keys(BAND).find(k => p >= BAND[k][0] && p < BAND[k][1]), txt = p > 1.04 ? "焦げる" : hot && a === "flip" ? "返す" : hot && a === "stir" ? "混ぜる" : hot && cur ? (pk(b) ? { rare: "赤め", normal: "ふつう", well: "よく" }[cur] : "今！") : "";
  return `<svg class="gauge ${hot ? "now" : ""}" viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="38"/>${n.map(q => `<path class="n" d="${arc(f(q[0]), f(q[1]))}"/>`).join("")}${z.map(k => `<path class="z ${k}" d="${arc(f(BAND[k][0]), f(BAND[k][1]))}"/>`).join("")}<line class="p" x1="50" y1="25" x2="50" y2="5" transform="rotate(${(f(p) * 360).toFixed(0)} 50 50)"/><text x="50" y="57">${txt}</text></svg>`;
}

/* ---------- スマホの手もと札 ----------
   画面が小さいときは、いまの部屋でできることを全部、親指の届く下のほうに大きな札で並べる。3D の中の小さな札は出さない */
let phone = false, padF = {}, padBar = 0; const padE = new Map();
function place() {
  phone = innerWidth <= 700 && innerWidth < innerHeight || innerHeight <= 480 && innerWidth > innerHeight; document.body.classList.toggle("ph", phone); padBar = 0; if (!phone) { document.documentElement.style.removeProperty("--bar"); $("#pad").hidden = true }
  const s = $("#stn"), b = $("#bar"); if (phone) b.insertBefore(s, $("#pad")); else if (s.parentNode === b) game.insertBefore(s, b); sig = "";
}
const PADI = { pan: '<path d="M4 15h22a11 7 0 0 1-22 0zM26 16l11-4" />', pot: '<path d="M8 13h24v13a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4zM5 17h3M32 17h3M10 10h20" />', fry: '<path d="M5 14h30a15 14 0 0 1-30 0zM12 9q3-3 0-6M20 9q3-3 0-6M28 9q3-3 0-6" />' }, padI = k => `<svg class="pi" viewBox="0 0 40 34" aria-hidden="true">${PADI[k]}</svg>`;
function padCells() {
  const r = World.room, C = [], put = (id, html, f, cls = "", st = "") => C.push({ id, html, f, cls, st }), need = "need", T = S.tray;
  if (S.dark) { const s = S.dark.spots.find(s => !s.lit && s.r === r); if (s) { put("cd", "ろうそくに火をつける", () => lightUp(s), need, "grid-column:1/-1"); return ["one", C] } }
  if (r === "reception") {
    const w = S.guests.filter(g => g.st === "wait"), q = S.lost; put("seat", w.length ? `席へ案内する<small>${freeSeat() == null ? "いまは満席" : w.length + "人待っている"}</small>` : "だれも待っていない", w.length ? () => seatGuest(w[0]) : null, w.length && freeSeat() != null ? need : ""); if (q?.st === "wait") put("lost", "声をかける<small>目の光らない人</small>", meetLost, need); return [C.length > 1 ? "two" : "one", C]
  }
  if (r === "dining") {
    (World.hall ? [4, 5, 6, 7, 0, 1, 2, 3] : World.TB.length > 3 ? [1, 3, 0, 2] : World.TB.map((_, n) => n)).forEach(n => {
      const g = S.guests.find(g => g.seat === n && g.st !== "bye"), nm = SEAT[n].replace("の卓", ""), q = S.lost; let t = World.hall ? "……" : "空席", f = null, c = "";
      if (q?.seat === n) { t = q.fear ? "なだめる" : "人間が座っている"; f = q.fear ? soothe : null; c = q.fear ? need : "" } else if (S.dirty[n]) { t = S.dirty[n].relic ? "なにか残っている" : "片づける"; f = () => clean(n); c = need } else if (g) { if (g.st === "ask") { t = "注文を聞く"; f = () => takeOrder(g); c = need } else if (g.st === "hold") { const cu = cupFor(g), ok = cu || okDish(g), any = T.some(i => i.kind === "dish"); t = cu ? "杯を出す" : ok ? "料理を出す" : "待っている"; f = cu ? () => bringCup(g, cu) : ok ? () => serve(g) : any ? () => serve(g) : null; c = ok ? need : "" } else if (canChat(g)) { t = "声をかける"; f = () => chatTo(g); c = need } else t = g.st === "eat" ? (g.mad ? "怒っている" : g.not ? "食べていない" : "食べている") : "席に着くところ" }
      put("t" + n, `<u>${nm}</u>${t}${g?.st === "hold" ? `<small>${g.hide ? "？？？" : callOf(g.dish)}</small>` : ""}`, f, c) }); if (job("drink")) { const n = needDrinks(); put("cask", S.toast && !S.toast.done ? `乾杯の「サン・ムスー」を注ぐ<small>${S.toast.n}／${BALL.toast}</small>` : `酒の台<small>${n.length ? [...new Set(n)].map(k => drinkOf(k).short2 + n.filter(x => x === k).length + "杯").join("　") : "それはだれも頼んでいない"}</small>`, S.toast?.done === 0 && S.toast.n >= BALL.toast ? null : askPour, n.length ? need : "", "grid-column:1/-1") }
    if (job("wind") && S.wind < .3) put("wind", "蓄音機のねじを巻く", wind, S.wind <= 0 ? need : "", "grid-column:1/-1"); return [World.hall ? "four" : World.TB.length > 3 ? "two" : "three", C]
  }
  if (r === "butchery") {
    const n = needCuts(); menuCuts().forEach(c => put("c" + c, `<img src="img/raw_${c}.webp" alt="">${CUTS[c].name}${S.named?.cut === c && S.named.st === "hang" ? `<i class="nt">名札</i>` : ""}`, () => startCut(c), n.includes(c) ? need : "")); if (P.vials[0].visible) put("cblood", '<img src="img/raw_blood.webp" alt="">血', startMix, n.includes("blood") ? need : ""); if (job("sharp")) put("hone", `研ぐ<small>${S.edge < .4 ? "なまっている" : S.edge < .8 ? "すこし鈍い" : "よく切れる"}</small>`, startHone, S.edge < .4 ? need : ""); return ["cuts", C]
  }
  const at = stn(), it = selItem();
  if (at === "plate") { const nd = T.filter(canPrep).map(owner).find(g => g?.dish.prep)?.dish.prep; if (P.board.visible) put("board", '<img src="img/raw_leg.webp" alt="">たたく', () => startPrep("mince"), "w5" + (nd === "mince" ? " need" : "")); if (P.crumbs.visible) put("crumb", '<img src="img/raw_coat.webp" alt="">衣をつける', () => startPrep("coat"), "w5" + (nd === "coat" ? " need" : "")) }
  if (at === "plate") { const L = S.plates.filter(Boolean); Object.keys(FINPOS).filter(k => P[k].visible).forEach(k => { const q = L.find(p => finishOf(p) === k); put("f" + k, `${q ? `<img src="img/dish_${dishFor(q).id}.webp" alt="">` : ""}${k === "wine" ? "ソース" : FINISHES[k]}`, () => startFin(k), "w2" + (q ? " need" : "")) }); if (P.ice.visible) put("ice", iceText(), chill, "w5" + (iceNeed() ? " need" : ""), "grid-column:1/-1"); return ["work", C] }
  BM.forEach((k, i) => { if (k === "fry" && !P.b4.visible) return; const b = S.burners[i], x = i + 1; if (!b) { const fit = it?.kind === "cut" && methodOf(it) === k && !(want(it).prep && !it.prep); return put("b" + i, `${padI(k)}${METHODS[k]}${fit ? "<small>のせる</small>" : ""}`, () => tapBurner(i), fit ? need : "", `grid-column:${x};grid-row:1/-1`) }
    const g = owner(b.item), sp = g?.spec || "normal", s = pk(b) ? g?.spec ? (b.m === "pot" ? DONE_POT : DONE)[sp] : "ふつうに" : "", nowOn = calls(b) && (act(b) !== "lift" || !pk(b) || pct(b) >= BAND[sp][0]); put("b" + i, `${gauge(b)}<b>${CUTS[b.item.cut].name}</b>${b.keel ? "<small>キールが番</small>" : s ? `<small>${g && holds().filter(h => h.dish.id === g.dish.id).length > 1 ? seatOf(g) + "・" : ""}${s}</small>` : ""}`, () => tapBurner(i), "on" + (nowOn ? " now" : ""), `grid-column:${x};grid-row:1`); put("l" + i, b.low ? "弱火" : "強火", () => { b.low = !b.low; sound.play("pick"); toast(b.low ? "弱火にした。ほとんど火は進まない" : "強火に戻した", 1300) }, "low" + (b.low ? " is" : ""), `grid-column:${x};grid-row:2`) });
  return ["fire", C];
}
/* 選べる道具の縁取り。いま要るものは、金色で脈うつ */
const AIDS = { ice: () => [P.ice, P.iced], board: () => [P.board], crumb: () => [P.crumbs], hone: () => [P.stone], cblood: () => P.vials };
function aids() {
  const a = World.aid = { sel: [], need: [] }; if (!S || !running || S.mode || S.dark || !/kitchen|butchery/.test(World.room)) return;
  for (const c of padCells()[1]) { const id = c.id, L = AIDS[id] ? AIDS[id]() : /^b\d/.test(id) ? [P[id]] : id[0] === "f" ? [P[id.slice(1)]] : id[0] === "c" ? [P["p" + id.slice(1)]] : []; a[/need|now/.test(c.cls) ? "need" : "sel"].push(...L.filter(Boolean)) }
}
function pad() {
  const e = $("#pad"), on = phone && S && !S.mode && running; e.hidden = !on; if (on) {
    const [k, C] = padCells(), seen = new Set(); if (e.className !== k) e.className = k; padF = {}; let i = 0;
    for (const c of C) { seen.add(c.id); if (c.f) padF[c.id] = c.f; let b = padE.get(c.id); if (!b) { b = document.createElement("button"); b.dataset.p = c.id; padE.set(c.id, b) } const cl = "pc " + c.cls + (c.f ? "" : " off"); if (b.h !== c.html) { b.innerHTML = c.html; b.h = c.html } if (b.className !== cl) b.className = cl; if (b.s !== c.st) { b.style.cssText = c.st; b.s = c.st } if (e.children[i] !== b) e.insertBefore(b, e.children[i] || null); i++ }
    for (const [id, b] of padE) if (!seen.has(id)) { b.remove(); padE.delete(id) }
  }
  document.body.classList.toggle("kf", !!on && stn() === "fire"); World.shiftTo = on && !game.classList.contains("facing") ? viewUp() : 0;
  if (phone) { const h = $("#bar").offsetHeight; if (h !== padBar) { padBar = h; document.documentElement.style.setProperty("--bar", h + "px") } }
}

/* スマホで、景色をどれだけ上へずらすか。上の案内と火の表示の下から、下の台までのまん中に合わせる。
   客の前では、頭が火の表示の下にもぐらず、目が台に隠れないところで止める */
const SVH = 54;
function viewUp() {
  const r = World.room, tall = innerHeight > innerWidth, guest = r === "dining" || r === "reception", top = $("#hint").getBoundingClientRect().bottom + (tall && guest ? SVH : 0), low = innerHeight - $("#bar").offsetHeight; let to = (r === "butchery" ? .3 : 1) * (innerHeight / 2 - (top + low) / 2);
  const m = /^table(\d)$/.exec(World.rig.st), g = m && !World.rig.path && S.guests.find(g => g.seat === +m[1] && g.sh && !g.sh.dead && g.sh.r === "dining");
  if (g) { const p = gv(g), h = g.sh.headY(), y = k => World.toScreen(V(p.x, p.y + h * k, p.z)).y + World.shift; to = Math.max(Math.min(to, y(1) - top - 6), y(.8) - low + 24) } else if (m && World.shiftTo) return World.shiftTo;
  return Math.abs(to - (World.shiftTo || 0)) < 5 && World.shiftTo ? World.shiftTo : Math.round(to);
}

/* ---------- 移動 ---------- */
/* 厨房でキールがいる場所（かまどから離れた、左の壁ぎわ） */
const KEEL_SIT = [-2.0, 3.3];
const STN = { fire: "火の前", plate: "作業台" }, stn = () => { const s = World.rig.st; return World.room !== "kitchen" || s === "keel" ? "" : /^(prep|board|coat)$/.test(s) || /^(plate|fin|pail|ice)/.test(s) ? "plate" : "fire" };
const need1 = i => { const d = want(i); return d.prep && !i.prep ? "prep" : "fire" }, bench = () => S?.kst || "fire";   // 仕込みと仕上げは、同じ作業台でする
/* 台ごとの立ち位置。縦長の画面では一歩さがる */
function fit() { const v = innerWidth < innerHeight, f = P.b4?.visible, k = "kitchen", x = f ? .42 : 0; Object.assign(World.ST, { title: v ? [["dining", -1.5, .75, 1.35], ["dining", .7, 5.6, 1.5], 52] : World.big ? [["dining", -2.6, .9, 1.4], ["dining", -3.1, 5.6, 1.5], 54] : [["dining", -1.1, .75, 1.35], ["dining", -1.45, 5.6, 1.5], 54], prep: v ? [[k, -.42, .95, 1.66], [k, -.42, 2.6, .98], 52] : [[k, -.36, 1.42, 1.66], [k, -.36, 2.66, 1.0], 48], fire: v ? [[k, 0, 1.2, 1.78], [k, 0, 4.1, 1.12], 54] : [[k, x, 2.12, 1.76], [k, x, 4.1, 1.1], 56], plate: v ? [[k, .16, .62, 2.02], [k, .16, 2.42, .93], 50] : P.ice?.visible ? [[k, .04, .88, 1.8], [k, .04, 2.44, .97], 58] : [[k, .16, .92, 1.78], [k, .16, 2.44, .95], 54] }) }
addEventListener("resize", () => { if (P.b4) fit(); place() }); place();
/* 厨房に入ると、最後に立っていた台へ戻る。台は、自分で選んだときだけ変わる */
function go(st) { if (S?.mode?.lock || S?.def.ball && st === "reception") return; if (st === "kitchen" && S) st = bench(); if (st === "prep") st = "plate"; if (S && STN[st]) S.kst = st; if (S?.mode && S.mode.kind !== "fin") endMode(true); else if (S?.mode) endMode(true); if (st !== World.rig.st) { sound.play("pick"); sound.place(World.ST[st][0][0]); return World.moveTo(st).then(face) } face(); return Promise.resolve() }
/* 縦長の画面では、いま用のあるものの方を向く */
function face(now) {
  if (innerWidth > innerHeight * 1.15 || !S || S.mode || World.rig.path && now !== true) return; const r = World.rig.st, G = S.guests; let p = null;
  if (S.dark) { const s = S.dark.spots.find(s => !s.lit && s.r === World.room); if (s) p = s.p }
  else if (r === 'dining' && S.wind <= 0) p = P.gram; else if (r === 'dining') { const g = G.find(g => g.st === 'hold' && matchDish(g)) || G.find(g => g.st === 'ask') || G.find(g => g.st === 'walk' && g.seat != null); if (g) p = W('dining', ...World.TB[g.seat], 1) }
  else if (r === 'butchery') { const n = needCuts()[0]; if (n) p = n === "blood" ? W("butchery", VI(1.5), VY, 1.1) : n === 'bone' ? W('butchery', ...BOX3, 1.1) : W('butchery', PX[CUTK.indexOf(n)], PY, 1.9) }
  else if (r === 'fire' && P.b4.visible) { const i = S.burners.findIndex(b => b && calls(b)), it = selItem(), k = i >= 0 ? i : it?.kind === 'cut' && (!want(it).prep || it.prep) && methodOf(it) === 'fry' ? 4 : -1; if (k === 4) p = W('kitchen', 1.95, 4.1, 1) }
  if (p) World.yawTo(p, 1.1, now === true); else if (now !== true && World.rig.dyaw) World.turnTo(0);
}
World.onCut = () => face(true);
let glT; function glance(st, ms) { return; World.moveTo(st, { d: .7 }); clearTimeout(glT); glT = setTimeout(() => { if (World.rig.st === st && !S?.mode) World.moveTo(World.ST[st][0][0]) }, ms) }
World.onStep = () => sound.play("step");
addEventListener("keydown", e => { if (!running || e.ctrlKey || e.metaKey) return; if (/^Arrow(Left|Right)$/.test(e.key) && World.room === "kitchen" && !S.mode) { const L = Object.keys(STN), i = L.indexOf(stn()) + (e.key === "ArrowLeft" ? -1 : 1); if (L[i]) go(L[i]) } const r = Object.keys(ROOMS)[+e.key - 1 + (S.def.ball ? 1 : 0)]; if (r) go(r); if (e.key === "Escape") pause() });
$("#bar").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || !running || S.mode?.lock) return; const d = b.dataset; if (d.p) return padF[d.p] && !S.mode && !World.rig.path ? padF[d.p]() : void 0; if (d.s) return; if (d.dump) return discard();
  if (d.r) go(d.r); if (d.i) { S.sel = +d.i; sound.play("pick"); const it = selItem(); if (it.kind === "dish") go("dining"); else if (World.room !== "kitchen") go(need1(it)) }
  if (d.thread) return threadPull(+d.thread); if (d.t && peek(S.guests.find(g => g.id === +d.t))) return;
  if (d.t) { const n = pipeline().get(+d.t)?.n || 0; const q = pipeline().get(+d.t)?.i; go(n === 0 ? "butchery" : n < 3 ? (n === 1 && q?.kind === "cut" ? need1(q) : "fire") : n === 3 ? "plate" : "dining") }
});
$("#stn").onclick = e => { const b = e.target.closest("button"); if (b && running && !S.mode) b.dataset.s === "keel" ? keelTalk() : go(b.dataset.s) };
$("#coach").onclick = e => { if (!e.target.closest("button")) return; prog.tut = 2; store.set("prog", prog); sig = ""; sound.play("pick"); toast("「キールと話す」で、いつでも聞ける", 3000) };
/* 汚れた卓・ねじ */
function clean(n) { const d = S.dirty[n]; if (!d || d.busy) return; d.busy = 1; if (d.relic) return seeRelic(n, d); sound.play("wipe"); const s = S; if (d.more) { d.more = 0; const X = d.splice(3); return void tween(.6, k => X.forEach(o => o.traverse(m => { if (m.material?.uniforms?.k) m.material.uniforms.k.value = 1 - k }))).then(() => { X.forEach(o => o.removeFromParent()); d.busy = 0; if (S === s) toast("まだ汚れている。もう一度", 1500) }) } tween(.7, k => d.forEach(o => o.traverse(m => { if (m.material?.uniforms?.k) m.material.uniforms.k.value = 1 - k; else if (o.name === "left") o.position.y = o.userData.y + k * .25 }))).then(() => { d.forEach(o => o.removeFromParent()); if (S === s) s.dirty[n] = null }) }
function wind() { S.wind = 1; sound.play("wind"); setTimeout(() => sound.wound(true), 800); World.spin = S.dark ? .25 : 1; toast("ねじを巻いた。また曲が流れはじめた") }
/* キールにまかせた鍋は、返す・混ぜる・上げるをやってくれる */
/* 話しているあいだ、文の長さだけ口を動かす */
function keelMouth(t) { const K = S?.keel; if (!K) return; if (String(t).trim()) K.feel?.(t); const n = K.tk = (K.tk || 0) + 1; K.mo = .3; setTimeout(() => { if (!K.dead && K.tk === n) K.mo = 0 }, Math.min(4200, 350 + 80 * String(t).replace(/<[^>]*>/g, "").length)) }
/* キールの正面。話す箱に隠れないよう、横長の画面では左に、縦長では上に寄せて写す */
function keelView() {
  const p = S.keel.G.position, wide = innerWidth > innerHeight, low = innerHeight < 480; p.copy(W("kitchen", ...KEEL_SIT, 0)); game.classList.add("facing");
  World.ST.keel = tallView() ? frame(S.keel, "kitchen", ["kitchen", KEEL_SIT[0] + 1.7, KEEL_SIT[1] - .36, 0], { top: hudEnd() + .02, end: .7, low: 1.0 }) : [["kitchen", KEEL_SIT[0] + 1.74, KEEL_SIT[1] - .36, 1.5], ["kitchen", KEEL_SIT[0] + (wide ? .1 : 0), KEEL_SIT[1] + (wide ? .44 : 0), wide ? low ? 1.36 : 1.3 : 1.02], wide ? 46 : 42]; return World.moveTo("keel");
}
/* 上に並ぶ札や見出しの、下の端（画面の高さに対する割合）。アプリの中でもブラウザでも、実際の並びを測って、頭がかぶらないようにする */
const hudEnd = () => { let y = 0; for (const q of [".plate", ".btns", "#hint", "#kq:not([hidden])"]) { const e = $(q); if (!e || q === "#hint" && game.classList.contains("facing")) continue; const r = e.getBoundingClientRect(); if (r.width) y = Math.max(y, r.bottom) } return Math.min(.3, y / innerHeight) };
function keelTalk() {
  if (!running || !S || S.mode || S.dark || World.room !== "kitchen") return; const L = S.burners.filter(b => b && !b.keel && b.t >= 0), n = Math.max(0, FEED.max - (S.fed || 0)), D = dumps().length, s0 = S, st0 = World.rig.st, bye = () => { if (S === s0 && running && World.rig.st === "keel" && !S.mode) World.moveTo(st0) };
  sound.play("pick"); keelView(); keelMouth("　".repeat(16)); S.keel.act?.("hello", 1.5);
  pickBox("talk", "", `<div class="kh"><img src="${KEEL_ART.face}" alt=""><p><b>キール・シャルメナ</b>${pick(KEEL.hey)}</p></div><button data-k="what"><b>つぎは、なにをすればいい？</b><em>つぎは、なに？</em><small>いまやることを、教えてもらう</small></button><button data-k="pot" ${S.help < 1 || !L.length ? "disabled" : ""}><b>火の番を、頼みたい</b><em>火の番${S.def.help && S.help > 0 ? `（あと${S.help}回）` : ""}</em><small>${!S.def.help ? "これは第二夜から" : S.help < 1 ? "今夜はもう頼めない" : L.length ? `今夜はあと${S.help}回` : "火にかけたものがまだない"}</small></button><button data-k="eat" ${D ? "" : "disabled"}><b>${n ? "まちがえちゃった……" : "これ、捨てられない？"}</b><em>${n ? `食べて（あと${n}回）` : "これ、捨てる？"}</em><small>${!D ? "まちがえた皿はない" : n ? `食べてもらう。今夜はあと${n}回` : "キールはもう満腹"}</small></button><button class="no" data-k="x"><b>もどる</b></button>`, k => {
    endMode(true); if (k === "x") { bye(); return sound.play("pick") } if (k === "eat") { if (fedUp()) setTimeout(bye, 9000); return discard() }
    if (k === "what") { const h = hint(); kshout(pick(KEEL.next).replaceAll("{h}", h[0]), h[1] && ROOMS[h[1]] && h[1] !== "kitchen" ? `行き先は「${ROOMS[h[1]]}」` : "", 1); return setTimeout(bye, 3400) }
    const b = L.sort((a, b) => pct(b) - pct(a))[0]; setTimeout(bye, 2800); if (pct(b) > 1.1) return kshout(pick(KEEL.burnt), "", 1); S.help--; b.keel = 1; b.low = false; sound.play("pick"); kshout(pick(KEEL.watch).replaceAll("{c}", CUTS[b.item.cut].name), `あと${S.help}回`, 1);
  });
}
function keelWatch(b, i) {
  if (b.lock || b.t < 0 || S.mode?.kind === "rage") return; const p = pct(b), a = act(b), k = pk(b) && owner(b.item)?.spec || "normal", [z0, z1] = BAND[k];
  if (a === "flip" && p >= .34 && p < FLIP[1]) return tapBurner(i); if (a === "stir" && STIR.some(([q, z], n) => !b.stir[n] && p >= q + .05 && p < z)) return tapBurner(i);
  if (p >= z0 + (z1 - z0) * .35) { if (S.plates.some(x => !x)) tapBurner(i); else b.low = true }
}
$("#hint").onclick = () => { const r = $("#hint").dataset.r; if (running && r) go(r) };

/* ---------- 客 ---------- */
function enter(i) {
  const g = { id: ++S.seq, st: "come", seat: null, dish: dishOf(S.menu[i]), kind: S.kinds[i], pen: 0 }; regular(g, S.shapes[i % S.shapes.length]); if (S.sure === i) { g.dish = dishOf(S.menu[i]); g.usual = g.hide = false; g.sure = 1 } const plain = () => !/raw|fry/.test(g.dish.method) && g.dish.cut !== "blood"; if (g.kind === "picky") { if (plain()) g.spec = pick(["rare", "well"]); else g.kind = "" } if (job("taste") && !g.usual && g.kind !== "picky" && g.dish.cut !== "blood" && Math.random() < .6) g.taste = pick(TASTES); if (g.kind === "vip") { g.vip = VIPS[S.vip.who]; g.who = S.vip.who; g.list = S.vip.list; g.eaten = 0; g.dish = dishOf(g.list[0]); g.taste = null; g.hide = g.who === "riddle" } if (g.dish.ask && !g.spec && !g.vip) g.spec = pick(["rare", "normal", "well"]);
  if (S.named?.at === i) { const k = S.named.to; Object.assign(g, { kind: "", vip: null, who: null, list: null, hide: false, usual: false, spec: null, taste: null, reg: k, lv: regLv(k), dish: dishOf(S.named.dish) }) }
  if (S.waxAt === i && S.named?.at !== i) { const f = REG.wax.fav, M = S.def.menu.filter(m => !/raw/.test(dishOf(m).method)); g.kind = ""; g.spec = g.taste = null; g.usual = g.hide = false; g.reg = "wax"; g.lv = regLv("wax"); g.cold = g.meek = 1; g.first = !prog.wax; g.dish = dishOf(M.includes(f) && (g.first || Math.random() < .6) ? f : pick(M)) }
  if (S.suvaAt === i && S.named?.at !== i) { const M = S.def.menu.filter(m => !/raw/.test(dishOf(m).method)), L = M.filter(m => SUVA.like.includes(m)); g.kind = ""; g.spec = g.taste = null; g.usual = g.hide = false; g.reg = "suva"; g.suva = 1; g.lv = regLv("suva"); g.first = !prog.suva; g.dish = dishOf(L.length && (g.first || Math.random() < .75) ? pick(L) : pick(M)); if (S.book?.suva != null) { g.bond = S.book.suva; const x = epDish(epOf("suva", g.bond)), O = M.filter(m => m !== x); if (g.dish.id === x && O.length) g.dish = dishOf(pick(O.filter(m => SUVA.like.includes(m)).concat(O).slice(0, 2))) } }
  if (S.lapAt === i && S.named?.at !== i) { const f = REG.lap.fav, M = S.def.menu.filter(m => !/raw/.test(dishOf(m).method)); Object.assign(g, { kind: "", spec: null, taste: null, usual: false, hide: false, reg: "lap", lap: 1, meek: 1, lv: regLv("lap"), first: !prog.lap, dish: dishOf(M.includes(f) && Math.random() < .55 ? f : pick(M)) }) }
  if (S.karaAt === i && S.named?.at !== i) { const f = REG.kara.fav, M = S.def.menu.filter(m => KARA.kana[m]); Object.assign(g, { kind: "", spec: null, taste: null, usual: false, hide: false, reg: "kara", kara: 1, meek: 1, lv: regLv("kara"), first: !prog.kara, dish: dishOf(M.includes(f) && Math.random() < .5 ? f : pick(M)) }) }
  if (S.sirAt === i && S.named?.at !== i) { const f = REG.sir.fav, M = S.def.menu.filter(m => !/raw/.test(dishOf(m).method)); Object.assign(g, { kind: "", spec: null, taste: null, usual: false, hide: false, reg: "sir", sir: 1, lv: regLv("sir"), first: !prog.sir, dish: dishOf(M.includes(f) && Math.random() < .45 ? f : pick(M)) }) }
  spareFry(g, i); g.sh = World.shade(g.vip?.shape || g.reg, "reception"); if (g.who === "beel") g.sh.u.uEc.value.set(1.6, .22, .12); g.sh.G.position.copy(W("reception", 0, -5.05, 0)); World.flash(.9); sound.play("creak"); setTimeout(() => sound.play("bell", .22), 700); S.guests.push(g); reQueue(); if (i === S.pAt && g.reg === S.prom?.k) wordKept(g); if (g.vip) setTimeout(() => { if (S && !g.sh.dead) toast(`${g.vip.name}が、来た`, 2600) }, 900);
  if (g.first && TUNED.includes(g.reg)) sound.ready(g.reg);   // はじめての会話の曲を、先に読んでおく
}
function reQueue() { S.guests.filter(g => g.st === "come" || g.st === "wait").forEach((g, i) => { const [x, y] = QUEUE[i]; if (g.q === i) return; g.q = i; warp(g, "reception", x, y, 0).then(ok => { if (ok && g.st === "come") g.st = "wait" }) }) }
/* 影が歩く。途中で行き先が変わったら前の歩みはやめる */
function walk(g, pts, sp) {
  const P0 = [g.sh.G.position.clone(), ...pts.map(p => W(p[0], p[1], p[2], 0))], c = P0.length > 2 ? new T.CatmullRomCurve3(P0, false, "centripetal") : new T.LineCurve3(...P0), len = Math.max(.01, c.getLength()), id = g.wk = (g.wk || 0) + 1; let off = 0, sd = 0, t0 = now;
  return tween(len / sp, k => { if (g.wk !== id || g.sh.dead) return; const p = c.getPointAt(k, g.sh.G.position), tg = c.getTangentAt(Math.min(.999, k)), q = World.cam().position, dx = q.x - p.x, dz = q.z - p.z, al = dx * tg.x + dz * tg.z, la = dx * tg.z - dz * tg.x, h = Math.min(.05, Math.max(0, now - t0)); t0 = now; p.y = 0;
    /* 主人公にぶつからないよう、近くではふくらんで通る */
    let to = 0; if (Math.abs(al) < 2) { sd ||= Math.abs(la) > .15 ? Math.sign(la) : 1; to = sd * Math.max(sd * la, 1.15 * Math.pow(Math.cos(Math.PI / 4 * al), 2)) - la } off += (to - off) * Math.min(1, h * 7); const o = off * Math.min(1, (1 - k) / .08); p.x -= tg.z * o; p.z += tg.x * o }, k => k).then(() => g.wk === id);
}
async function seatGuest(g, self) {
  if (g.first) return freeSeat() == null ? toast("席がいっぱい。先に料理を出そう") : g.suva ? meetSuva(g) : g.lap ? meetSuva(g, "lap", LAP) : g.sir ? meetSuva(g, "sir", SIR) : g.kara ? meetSuva(g, "kara", KARA) : meetWax(g);
  const n = freeSeat(); if (n == null) return toast("席がいっぱい。先に料理を出そう"); const [x, y] = World.TB[n]; g.seat = n; g.st = "walk"; sound.play("bell", .2); if (!self) toast(pick(["い、いらっしゃいませ……", "こ、こちらへどうぞ……", "お席へご案内します……"]));
  /* 歩かせない。受付でふっと消えて、席に座った姿で現れる */
  warp(g, "dining", x, y + .84, 1, running && !self ? 620 : 420).then(ok => { if (ok) { g.st = "ask"; if (g.prom) say(g, CHAT.who[g.reg].come, 2.8) } }); reQueue(); if (self) return; await wait(260); if (running && !g.sh.dead && !S.mode) go("dining");
}
/* 客を別の場所へ移す：薄れて消え、つぎの場所に浮かびあがる */
async function warp(g, r, x, y, seat, d = 420) {
  const sh = g.sh, id = g.wk = (g.wk || 0) + 1, s = S, ok = () => g.wk === id && !sh.dead && S === s; sh.fr = 7; if (sh.u.uIn.value > .03) { sh.vis = 0; await wait(d); if (!ok()) return false } sh.u.uIn.value = 0; sh.seat = seat ? 1 : 0; sh.r = r; sh.G.position.copy(W(r, x, y, 0)); if (seat) sh.G.position.y = lift(sh); sh.warp = 1; sh.fr = 4; sh.vis = 1; await wait(800); if (!ok()) return false; sh.fr = 0; return true;
}
async function takeOrder(g) {
  if (g.busy || S.guests.some(x => x.busy)) return; g.busy = true; await go("table" + g.seat); g.busy = false; if (g.st !== "ask" || !running || S.mode) return;
  if (g.kind === "silent" && !g.told) return askShadow(g); if (g.sir && !g.told) return askCard(g);
  g.st = "hold"; g.t0 = S.t; g.wt = 0; const s = g.spec && (g.dish.method === "pot" ? DONE_POT : DONE)[g.spec];
  giveDrink(g); if (g.usual) toast(`${REG[g.reg].name}の「いつもの」。伝票を押すと、常連帳がひらく`, 3200); const told = S.named && S.named.st !== "gone" && NAMED[S.named.id].to === g.reg && !g.vip && g.kind === "" && NAMED[S.named.id].hint; if (told) { nmOf(S.named.id).heard = 1; store.set("prog", prog) } if (g.suva) g.sh.act("talk", 3); if (g.lap) g.sh.act("shy", 2.4); if (g.kara) { g.sh.act("joy", 2.2); if (!S.karaT) { S.karaT = 1; setTimeout(() => S && toast(KARA.near, 4600), 2600) } } if (g.sure) setTimeout(() => S && toast(LAP.hit, 2200), 900); say(g, g.sir ? pick(SIR.yes) : g.kara ? pick(KARA.order).replaceAll("{d}", KARA.kana[g.dish.id] || "おにく") : (g.lap ? pick(g.lv === 3 ? [...LAP.order, REG.lap.hello + "<br>{d}をお願いします。"] : LAP.order).replaceAll("{d}", callOf(g.dish)) : g.suva ? pick(SUVA.order).replaceAll("{d}", callOf(g.dish)) : g.cold && prog.wax?.back ? WAX.back.replaceAll("{d}", callOf(g.dish)) : g.cold && !g.usual ? pick(prog.wax?.last === "hot" ? WAX.sorry : WAX.order).replaceAll("{d}", callOf(g.dish)) : g.usual ? "いつもの。" : g.lv === 3 && Math.random() < .6 && g.kind === "" ? REG[g.reg].hello + `<br>${callOf(g.dish)}を。` : g.hide ? RIDDLES[g.dish.id] : g.who === "beel" ? pick(BEEL.first).replaceAll("{d}", callOf(g.dish)) : g.kind === "silent" ? pick(LINES.nod) : g.spec ? pick(ln(g, "picky")).replaceAll("{d}", callOf(g.dish)).replaceAll("{s}", s) : pick((VOICE[g.reg]?.order || LINES.order).filter(l => !/血/.test(l) || !/^(blood|bone)$/.test(g.dish.cut))).replaceAll("{d}", callOf(g.dish))) + (g.taste ? `<br>${pick(g.kind === "silent" ? LINES.show : ln(g, "taste")).replaceAll("{t}", g.taste.name)}` : "") + (g.drink ? `<br>それと、${drinkOf(g.drink.k).order}。` : "") + (told ? `<br>${told}` : ""), told || g.cold && prog.wax?.back ? 7 : g.taste ? 5.5 : 4); sound.play("write"); sound.play("hang"); S.asked++; S.still = 2;
  await wait(2300); if (S.def.dark && S.asked >= S.def.dark && !S.darkDone && running) blackout();
}
function say(g, s, d) { if (g.sir && !/^[（<]/.test(s)) s = "……"; g.sh?.feel?.(s); g.say = s; g.sayT = S.t + d }
/* 口をきかない客：壁の影が、食べたいものの形になる */
async function askShadow(g) {
  const [x, y] = World.TB[g.seat], rt = x > 1; S.mode = { kind: "shadow", lock: true, tip: "壁の影を見て、注文を選ぶ" }; say(g, "……", 2.2); World.setLevel(.3); World.veil = 1; sound.play("shadow"); const sx = x + (rt ? -1.75 : 1.75); World.wallShadow(g.sh, "dining", sx, World.back - .38, .5, 1.5, .97); World.wallIcon(g.sh, g.dish.id, 0);
  World.turnTo(rt ? -.17 : .17, .1); await wait(2100); if (!S.mode) return; World.wallIcon(g.sh, g.dish.id, 1); await wait(1500); if (!S.mode) return;
  const o = shuffle([g.dish.id, ...shuffle(S.def.menu.filter(m => m !== g.dish.id)).slice(0, 2)]), box = document.createElement("div"); box.className = "choose"; box.innerHTML = o.map(k => `<button data-k="${k}"><img src="img/dish_${k}.webp" alt=""><b>${dishOf(k).name}</b></button>`).join(""); game.append(box); S.mode.el = box;
  box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k !== g.dish.id) { g.pen += 7; b.disabled = true; sound.play("stamp"); say(g, pick(LINES.shake), 1.6); return } g.told = true; endMode(true); World.setLevel(1); g.sh.wallO = 0; World.wallIcon(g.sh, null, 0); World.turnTo(0); takeOrder(g) };
}
/* シリウクス：紙に描いた絵を見せてくる。なんの料理かを読んで答える（字の札だけを並べるので、絵をよく見る） */
async function askCard(g) {
  S.mode = { kind: "shadow", lock: true, tip: "絵を見て、注文を選ぶ" }; g.sh.act("show", 30); say(g, pick(SIR.card), 2.4); sound.play("tear"); await wait(1100); if (!S.mode) return;
  const near = S.def.menu.filter(m => m !== g.dish.id && !isFry(m)), o = shuffle([g.dish.id, ...shuffle(near).slice(0, 2)]), box = document.createElement("div"); box.className = "choose memos"; box.innerHTML = `<img class="memo" src="img/memo_${g.dish.id}.webp" alt="シリウクスが描いた皿の絵"><div>${o.map(k => `<button data-k="${k}"><b>${dishOf(k).name}</b></button>`).join("")}</div>`; game.append(box); S.mode.el = box;
  box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k !== g.dish.id) { g.pen += SIR.miss; b.disabled = true; sound.play("stamp"); g.sh.act("edge", 1.6); setTimeout(() => g.sh.act("show", 30), 1700); say(g, pick(SIR.miss_), 2.2); return } g.told = true; g.sh.act("look", 1.4); endMode(true); takeOrder(g) };
}
function serve(g, it) {
  if (!it) { const c = cupFor(g); if (c) return bringCup(g, c) }
  const D = S.tray.filter(i => i.kind === "dish"); if (!D.length) return toast(`待っているのは「${callOf(g.dish)}」`); if (!it) { const m = okDish(g); if (m && pipeline().get(g.id).c < 1 && !D.some(d => d.p?.nm)) it = m } if (it) return bring(g, it);
  const box = document.createElement("div"); box.className = "choose"; box.innerHTML = D.map(d => `<button data-k="${d.id}"><img src="img/dish_${dishFor(d).id}.webp" alt=""><b>${dishFor(d).name}${picky() && !/raw|fry/.test(d.method) && d.cut !== "blood" ? `<small>${{ rare: "赤め", normal: "ふつう", well: "よく焼き", burnt: "焦げ" }[d.done]}</small>` : ""}${job("taste") && d.p ? `<small>${who(d.p)}</small>` : ""}</b></button>`).join("") + `<button class="no" data-k="x"><b>やめる</b></button>`; game.append(box); S.mode = { kind: "pick", lock: true, tip: `${SEAT[g.seat]}の客に、どの皿を出す？`, el: box };
  box.onclick = e => { const b = e.target.closest("button"); if (!b) return; endMode(true); if (b.dataset.k !== "x") bring(g, D.find(d => d.id === +b.dataset.k)); else sound.play("pick") };
}
async function bring(g, it) {
  if (it.p?.nm && !it.okd) return askNamed(g, it);
  const s = S; S.tray = S.tray.filter(x => x !== it); S.sel = S.tray.find(x => x.kind === "dish")?.id ?? S.tray[0]?.id ?? null; g.st = "eat"; g.sh.ang = g.sh.mo = 0; const d = g.dish;
  const hit = (it.cut === d.cut) + (it.method === d.method) + (it.finish === d.finish), want = g.spec || "normal", ord = ["rare", "normal", "well"], i0 = ord.indexOf(it.done), i1 = ord.indexOf(want), off = it.done === "burnt" ? 3 : Math.abs(i0 - i1), kq = it.kq * [1, .5, .15, .05][off];
  let why = it.thing ? "thing" : it.cut !== d.cut || it.method !== d.method ? "wrong" : it.done === "burnt" ? "burnt" : i0 < i1 && it.done === "rare" ? "raw" : off >= 2 ? "over" : null, V1 = g.vip; const miss = V1?.any && (it.cut !== d.cut || it.method !== d.method);
  if (V1?.any || g.cold) why = g.cold && why ? "off" : null; const chilly = !g.cold && !g.lap && !g.kara && it.cold && it.method !== "raw", tepid = g.suva && !chilly && !has("cover") && S.t - (it.at ?? S.t) > SUVA.warm; g.hide = false; g.score = clamp(Math.round(hit * 15 + it.cq * 15 + kq * 17 + it.fq * 10 + patience(g) * 13 - g.pen - (fits(g.taste, it.p) ? 0 : 18) - (chilly ? 25 : tepid ? 14 : 0)), 5, 100); g.tip = !why && g.taste && fits(g.taste, it.p) ? 4 : 0; if (g.suva && !why && !chilly && !tepid) g.tip += SUVA.tip; if (g.lap && !why) g.tip += LAP.tip; if (g.kara && !why) g.tip += KARA.tip; if (g.sir && !why) g.tip += SIR.tip; if (!why && grade(d.cut) === "good") g.tip += MARKET.tip; if (V1 && !why) { if (!miss) g.eaten++; g.more = g.eaten < g.list.length; g.miss = miss; if (!g.more) g.tip = V1.tip } if (g.drink && !g.drink.ok) { g.score = Math.max(5, g.score - 8); g.dry = 1 } if (why) g.score = Math.min(g.score, 20); g.rank = why ? g.lap || g.kara ? "okay" : "bad" : g.score >= 85 ? "great" : g.score >= 68 ? "good" : "okay";
  const [x, y] = World.TB[g.seat], far = it.far; if (!far) { S.mode = { kind: "serve", lock: true, tip: "" }; await World.moveTo("plate" + g.seat, { d: .8 }); if (S !== s) return }
  const dg = g.dg = plateOf(it, "dining"), lid = World.use("cloche", "dining"); dress3(dg, it); dg.add(lid); lid.position.y = .005; dg.scale.setScalar(.86); World.scene().add(dg); const to = W("dining", x, y + World.SETY, .752); dg.position.copy(to).add(V(.1, .3, .35)); await glide(dg, to, .55); sound.play("plate"); await wait(420); if (S !== s) return;
  sound.play("cloche"); for (let i = 0; i < 9; i++) setTimeout(() => World.puff(to.clone().add(V((Math.random() - .5) * .16, .08, (Math.random() - .5) * .16)), { l: 2.4, a: .5, z: .08, g: .34, vy: .22 }), i * 70);
  tween(.9, k => { lid.position.set(.34 * k, .005 + Math.sin(k * 2) * .3, -.05 * k); lid.rotation.z = -.9 * k; lid.traverse(o => { if (o.isMesh) o.visible = k < .97 }) }); await wait(900); if (S !== s) return; await wait(500); if (S !== s) return;
  if (g.cold) return waxEat(g, it, why, s); if (g.lap && /wrong|thing/.test(why)) return lapBack(g, it, why, s); if (it.p?.nm && !why) return tellNamed(g, it, lid, s); if (g.enc) return encoreEat(g, why, s);
  sound.play("cutlery"); g.sh.mo = g.suva || g.lap || g.sir || g.kara ? 0 : .5; if (g.lap || g.kara || (g.suva || g.sir) && !why) { g.sh.act("eat", 1.9); await wait(1900); if (S !== s) return } if (why && !g.lap && !g.kara) { await wait(1000); if (S !== s) return; S.mode = null; return rage(g, why) }
  if (g.suva) g.sh.act(chilly || tepid ? "cold" : "joy", 2.8); if (g.lap) g.sh.act(why ? "shy" : g.rank === "great" ? "joy" : "", 2.4); if (g.kara) g.sh.act(why || hit < 3 ? "ask" : "joy", 2.6); const sv = g.kara ? pick(why ? KARA[why] || KARA.okay : it.cold && it.method !== "raw" ? KARA.chill : hit < 3 ? KARA.okay : KARA[g.rank] || KARA.okay).replaceAll("{d}", KARA.kana[g.dish.id] || "おにく") : g.sir ? pick(SIR[hit < 3 ? "okay" : g.rank] || SIR.okay) : g.lap ? why ? LAP[why] : it.cold && it.method !== "raw" ? LAP.chill : pick(hit < 3 ? LAP.okay : LAP[g.rank] || LAP.okay) : g.suva && pick(chilly ? SUVA.cold : tepid ? SUVA.cool : hit < 3 ? SUVA.okay : SUVA[g.rank] || SUVA.okay), last = V1 && !g.more, clue = last ? CLUES[S.vip.clue] : null, LG = ln(g, g.rank).filter((l, i) => !i || d.cut !== "blood" && d.cut !== "bone" || !/肉|骨|歩|切|塩|重ね/.test(l)), mild = clue ? clue.say : g.who === "beel" ? (miss ? BEEL.other[0].replaceAll("{d}", callOf(d)) : last ? BEEL.last[0] : pick(ln(g, g.rank))) : chilly ? pick(ln(g, "chilly")) : !fits(g.taste, it.p) ? pick(ln(g, "nott")).replaceAll("{t}", g.taste.name) : hit < 3 ? pick(ln(g, "off")) : off ? pick(ln(g, i0 < i1 ? "soon" : "long")) : null; say(g, sv || mild || (g.dry && !V1 ? pick(ln(g, "dry")) : 0) || (V1 ? pick(LG) + (last ? "これは礼だ。" : "") : g.tip && g.taste ? pick(ln(g, "fit")).replaceAll("{t}", g.taste.name) : pick(LG)), clue ? 5.5 : 3); setTimeout(() => { if (!g.sh.dead) g.sh.mo = 0 }, 900); if (!far) endMode(true); g.until = S.t + (clue ? 6.4 : g.more ? 3 : 4.6 + (tm(g).eat || 0)); if (g.lap) lapSee(g, why, s); if (g.sir) sirTell(g, s); if (g.kara && !why) { prog.kara = { ...prog.kara, n: (prog.kara?.n || 0) + 1 }; store.set("prog", prog) }
}
/* まだ食べる客：皿を下げて、次の注文 */
function again(g) {
  const pay = (WAGE[g.rank] || WAGE.okay) + lv("sign") * 2; S.pay += pay; coin("＋" + pay); sound.play("coin"); S.results.push({ d: g.dish.name, r: g.rank, s: g.score, p: pay }); { const d = g.dg; if (d) tween(.7, k => World.fade(d, k)).then(() => d.removeFromParent()) } g.dg = null; g.until = 0; g.dish = dishOf(g.list[g.eaten]); g.st = "hold"; g.wt = 0; g.burst = 0; g.more = false; hung.delete(g.id); sound.play("write"); sound.play("hang"); if (!g.miss) say(g, pick(BEEL.next).replaceAll("{d}", callOf(g.dish)), 3.5); if (/^(table|plate)\d/.test(World.rig.st) && !S.mode) World.moveTo("dining");
}
/* 客が怒る → サタンが止める → 給料から引かれる */
/* カットイン。黒い紙が横に裂けて、奥から目がのぞく。k＝だれ（絵は img/cut_k.webp と、光る目だけの cut_k_eyes.webp）、text＝せりふ。
   一晩に一度だけ使う。絵が読めていなければ false を返し、いつもの流れになる。触れると早く終わる */
const CUT = {};
function cutLoad(k) { return CUT[k] ||= Promise.all(["", "_eyes"].map(async s => { const i = new Image(); i.alt = ""; i.src = `img/cut_${k}${s}.webp`; await i.decode(); return i })).then(a => CUT[k].im = a).catch(() => { CUT[k] = null }) }
async function cutin(k, text) {
  const im = CUT[k]?.im; if (!im) return false; const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, el = document.createElement("div"); el.id = "cutin"; el.dataset.k = k; el.innerHTML = `<div class="cr"></div><div class="ct"><div class="cp"></div></div><p>${text.replace(/[^、]+、?/g, "<span>$&</span>")}</p>`; el.querySelector(".cp").append(...im); document.body.append(el);
  /* 裂け目の形：上下のふちに、ちぎれた紙のぎざぎざ。o＝開きぐあい */
  const N = 46, J = [0, 1].map(() => Array.from({ length: N + 1 }, (_, i) => (Math.random() - .5) * (i % 5 ? 2.2 : 6.5))), poly = (o, m) => { const P = []; for (let i = 0; i <= N; i++) { const u = i / N, e = o * (.90 + .10 * Math.sin(Math.PI * u)); P.push(`${(u * 100).toFixed(1)}% ${(50 - 46 * e - m * Math.min(1, o * 6) + J[0][i] * Math.min(1, o * 3)).toFixed(2)}%`) } for (let i = N; i >= 0; i--) { const u = i / N, e = o * (.90 + .10 * Math.sin(Math.PI * u)); P.push(`${(u * 100).toFixed(1)}% ${(50 + 46 * e + m * Math.min(1, o * 6) + J[1][i] * Math.min(1, o * 3)).toFixed(2)}%`) } return `polygon(${P})` };
  const tear = el.querySelector(".ct"), rim = el.querySelector(".cr"), eyes = im[1], open = (a, b, ms, ease) => { if (calm) return; for (const [n, m] of [[tear, 0], [rim, 1.5]]) n.animate([{ clipPath: poly(a, m) }, { clipPath: poly(b, m) }], { duration: ms, easing: ease, fill: "both" }) };
  let hurry; const tap = new Promise(r => hurry = r), nap = ms => Promise.race([wait(ms), tap]); el.onclick = () => hurry(); tear.style.clipPath = poly(calm ? 1 : 0, 0); rim.style.clipPath = poly(calm ? 1 : 0, 1.5); eyes.style.opacity = 0;
  await nap(calm ? 60 : 420); sound.play("cutin"); open(0, 1, 230, "cubic-bezier(.12,.9,.2,1)"); el.classList.add("cg"); await nap(240);
  eyes.style.opacity = ""; eyes.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .55, offset: .3 }, { opacity: 1 }], { duration: calm ? 500 : 420, fill: "both" }); el.classList.add("cs"); await nap(1650);
  open(1, 0, 150, "cubic-bezier(.7,0,.9,.4)"); el.classList.add("ce"); await wait(calm ? 250 : 150); el.classList.add("co"); setTimeout(() => el.remove(), 420); return true;
}
async function rage(g, why) {
  const s = S, back = World.rig.st, n = FINE[why], [x, y] = World.TB[g.seat], ok = () => S === s && !g.sh.dead; S.mode = { kind: "rage", lock: true, tip: "" }; g.say = null; g.mad = 1; $("#toast").classList.remove("on");
  await World.moveTo("table" + g.seat); if (!ok()) return; g.sh.ang = 1; g.sh.mo = 1; g.sh.big = 1.04; World.setLevel(.26); World.flash(1.6); World.rig.shake = 1; sound.play("roar"); if (g.sir) g.sh.act("edge", 9); say(g, pick(g.sir ? SIR.rage : g.suva ? SUVA.rage[why] : ln(g, why)), 2.6); await wait(1900); if (!ok()) return;
  /* 客は席を立たない。カメラが、すっと吸い寄せられる */
  const hy = g.sh.G.position.y + g.sh.headY() * (g.suva ? .80 : .84); World.ST.rage = [["dining", x + .1, y - .42, clamp(hy + .06, 1.22, 1.6)], ["dining", x, y + .84, hy], 46]; sound.play("growl", .7); g.say = null; await World.moveTo("rage", { go: .5 }); if (!ok()) return; await wait(420); if (!ok()) return;
  // 明かりが落ち、うしろにサタンが立つ
  const bz = s.def.boss === "beel" || (s.night >= 99 && prog.cleared), big = !bz && !s.cut && CUT.satan?.im; World.setLevel(.03); if (big) { s.cut = 1; sound.still(1) } else sound.play("satan"); const sn = s.satan = World.shade(bz ? "beel" : "satan", "dining"); if (bz) sn.u.uEc.value.set(1.6, .22, .12); sn.G.position.copy(W("dining", x + (x > 1 ? -1 : 1) * (bz ? .62 : tallView() ? .34 : .74), Math.min(World.back - .5, y + 1.5), 0)); sn.G.scale.setScalar(bz ? 1.22 : 1); sn.sig = bz ? "beel" : "satan"; sn.u.uGold.value = 1; sn.vis = 1; sn.wallO = 0; g.sh.mo = 0; const LL = bz ? BEEL_BOSS : SATAN, L = big ? (s.sat = 1, LL[0]) : LL[s.sat++ % LL.length];
  /* その夜ではじめて止めに入るときは、曲が消え、カットインのあと、低いところから見上げる */
  if (big) { const T = World.ST["table" + g.seat][0], f = frame(sn, "dining", T); if (!tallView()) { f[0][3] = .82; f[1][3] = 1.52; f[2] = 54 } if (tallView()) g.sh.vis = 0; World.ST.loom = f; voice(sn, L[0]); setTimeout(() => ok() && World.moveTo("loom", { cut: true }), 700); setTimeout(() => ok() && sound.scene("satan"), 400); await cutin("satan", L[0]); if (!ok()) return sound.still(0); await wait(1250); g.sh.vis = 1; if (!ok()) { sound.scene(null); return sound.still(0) } }
  /* 背の高いサタンの顔まで入るように、すこし引いて見上げる */
  { const A = World.ST["table" + g.seat], q = JSON.parse(JSON.stringify(A)); if (!bz && Array.isArray(q[0])) { q[1][3] += .14; q[0][2] -= .30; q[1][1] += (x > 1 ? -1 : 1) * (tallView() ? .16 : .22); q[2] = (q[2] || 46) + (tallView() ? 5 : 4); World.ST["judge" + g.seat] = q } World.moveTo(!bz && World.ST["judge" + g.seat] ? "judge" + g.seat : "table" + g.seat, { go: .9 }) } await wait(900); if (big) sound.still(0); if (!ok()) return; const box = $("#satan"); let skip; const line = async (t, ms) => { box.innerHTML = `<b>${bz ? "ベルゼブブ" : "サタン"}</b>${t}`; box.classList.toggle("sa", !bz); voice(sn, t); box.classList.add("on"); await Promise.race([wait(ms), new Promise(r => skip = r)]) }; box.onclick = () => skip?.();
  if (!big) await line(L[0], 2300); if (!ok()) return; g.sh.ang = 0; g.sh.big = 1; World.setLevel(bz ? .3 : .45); box.classList.remove("on"); await wait(500); if (!ok()) return;
  /* 客は、しぶしぶ引きさがる */
  { const stay = why === "late" && !g.burst, y0 = g.sh.G.position.y; if (g.sir) g.sh.act("look", 2.4); say(g, pick(g.sir ? SIR[stay ? "stay" : "go"] : g.suva ? SUVA.calm[stay ? "stay" : "go"] : ln(g, stay ? "stay" : "go")), 2.4); if (g.suva) g.sh.act("talk", 1.6); sound.play("growl", .16); tween(.9, k => { if (!g.sh.dead) g.sh.G.position.y = y0 - .035 * Math.sin(Math.PI * k) }); await wait(2200); if (!ok()) return; g.say = null } await line(L[1].replaceAll("{n}", n), 3000); if (!ok()) return; box.classList.remove("on"); s.fine += n; g.fine = (g.fine || 0) + n; sound.play("coin"); coin("−" + n); if (big) sound.scene(null); sn.vis = 0; sn.gone = 1; World.setLevel(s.dark ? .045 + s.dark.lit * .13 : 1); setTimeout(() => { sn.dispose(); if (s.satan === sn) s.satan = null }, 1300);
  await wait(700); if (!ok()) return; s.mode = null; if (why === "late" && !g.burst) { g.burst = 1; g.mad = 0; g.wt = limit(g) * .5 } else { if (why === "late" || why === "left") g.score = 0; g.rank = "bad"; leave(g) }
  if (back !== World.rig.st && !/^(table|plate[0-2])/.test(back)) go(back); else World.moveTo("dining");
}
function coin(t) { const f = document.createElement("div"); f.className = "coin" + (t[0] === "−" ? " minus" : ""); f.textContent = "銀貨 " + t; game.append(f); setTimeout(() => f.remove(), 2200) }
function dress3(dg, it) { dg.children.forEach(m => { if (m.name === "sh" || !m.material?.defines) return; const fn = !!it.finish && it.finish === dishFor(it).finish; if (m.name === "fin") m.visible = fn; if (m.name === "mid") m.visible = !fn; const d = it.done; if (m.name === "base" && /./.test(m.name) && m.material.defines.VC) { const c = m.material.uniforms.uTint.value, n = m.material.uniforms.uRough.value; if (d === "burnt") c.setScalar(n > .13 ? .42 : 1) } }) }
const RANK = { great: "大満足", good: "満足", okay: "まあまあ", bad: "怒った" };
function leave(g) {
  known(g); wordDone(g); if (g.rush) rushSee(g); if (S.kq) keelSee(g.rank); if (g.rank === "great") g.tip = (g.tip || 0) + Math.round(2 * bf("tip")); S.run = /great|good/.test(g.rank) ? (S.run || 0) + 1 : 0; S.top = Math.max(S.top || 0, S.run); if (S.band && /great|good/.test(g.rank)) g.tip = (g.tip || 0) + 3; const more = Math.min(5, Math.max(0, S.run - 1)) * WAGE.run; S.more = (S.more || 0) + more; const pay = WAGE[g.rank] + (g.rank === "bad" ? 0 : lv("sign") * 2) + (g.tip || 0); S.pay += pay; if (more) setTimeout(() => { if (S) { toast(`${S.run}皿つづけて満足　心づけ 銀貨${more}枚`, 2200); sound.play("coin") } }, 900); if (pay) { coin("＋" + pay); sound.play("coin") } S.results.push({ d: g.dish.name, r: g.rank, s: g.score, p: pay - (g.fine || 0) }); g.st = "bye"; S.gone++; if (g.host) g.host.rest = S.t + 6; if (g.vip && g.rank !== "bad" && CLUES[S.vip.clue]) { S.got = S.vip.clue; if (!prog.clues.includes(S.got)) { prog.clues.push(S.got); store.set("prog", prog) } setTimeout(() => { if (S) toast("サタンの帳面に一頁ふえた", 2600); sound.play("write") }, 2400) } if (!g.host) g.sh.vis = 0; g.sh.wallO = 0; sound.play(g.rank === "great" ? "great" : "stamp"); const p = gv(g).clone(); if (!g.host) for (let i = 0; i < 10; i++) World.puff(p.clone().add(V((Math.random() - .5) * .6, .5 + Math.random() * .8, 0)), { c: 0x140608, a: .5, z: .2, g: .5, l: 1.8 });
  const f = document.createElement("div"); f.className = "float"; f.textContent = RANK[g.rank]; if (World.room === "dining") { const s = World.toScreen(p.add(V(0, 1.25, 0))); f.style.left = clamp(s.x, 90, innerWidth - 90) + "px"; f.style.top = clamp(s.y, 130, innerHeight * .6) + "px"; game.append(f); setTimeout(() => f.remove(), 2600) }
  if (/^(table|plate)\d/.test(World.rig.st) && !S.mode) World.moveTo("dining"); const s = S, d = g.dg; let out = 0; const end = () => { if (out) return; out = 1; if (g.host) { g.host.g = null; g.sh.ang = g.sh.mo = 0 } else g.sh.dispose(); if (d) d.removeFromParent(); g.cg?.removeFromParent(); s.guests = s.guests.filter(x => x !== g); if (S === s && job("clean") && d && !S.fin) { const m = g.mess ?? tm(g).mess ?? 1; if (m) soil(g.seat, m); else if (World.room === "dining") toast(`${SEAT[g.seat]}は拭かなくてよさそうだ`, 1800) } }; tween(1.5, k => d && World.fade(d, Math.min(1, 1.03 - Math.exp(-3.7 * k))), k => k).then(end); setTimeout(end, 5000);
}

/* 食べ終えた卓。m＝汚しかた（.5 少し、1 ふつう、2 ひどい。ひどい卓は、二度ふく。-1 ロウのしずく） */
function soil(n, m = 1) {
  const [x, y0] = World.TB[n], y = y0 + World.SETY, o = { free: 1, rot: n * 2, lamp: [0, 3.7, 2.75] }, L = [World.blood("dining", "pool", [x + .02, y, .757], m < 1 ? [.24, .18] : [.5, .38], "z", { ...o, seed: 11 + n })];
  if (m < 0) { L.pop().removeFromParent(); const G = new T.Group(); for (let i = 0; i < 11; i++) { const c = new T.Mesh(new T.CylinderGeometry(1, 1.15, .5, 14), new T.MeshBasicMaterial({ color: i % 3 ? 0xb9a47c : 0xa08a62, transparent: true })), q = .008 + Math.random() * .016; c.scale.set(q, .006, q); c.position.set((Math.random() - .5) * .34, .002, (Math.random() - .5) * .22); World.lite(c, "dining"); G.add(c) } G.position.copy(W("dining", x, y, .757)); World.scene().add(G); L.push(G) }
  if (m >= 1) { L.push(World.blood("dining", "spat", [x + .08, y - .14, .758], [.6, .5], "z", { ...o, seed: 21 + n, rot: n })); const l = World.use("raw_bone", "dining", { at: [x - .02, y, .757] }); l.scale.setScalar(.36); l.rotation.y = n * 1.3; l.name = "left"; l.userData.y = l.position.y; L.push(l) }
  if (m > 1) L.push(World.blood("dining", "pool", [x + .22, y0 - .2, .759], [.36, .3], "z", { ...o, seed: 31 + n, rot: n + 1 }), World.blood("dining", "spat", [x - .2, y0 - .12, .76], [.55, .5], "z", { ...o, seed: 41 + n, rot: n + 2 }));
  S.dirty[n] = L; L.more = m > 1 ? 1 : 0; L.forEach(o => { World.fade(o, 1); tween(.9, k => World.fade(o, 1 - k)) });
}

/* ---------- 明かりが消える夜 ---------- */
function blackout() {
  S.darkDone = true; World.flash(2.4); sound.play("thunder"); toast("……！", 1500); World.setLevel(.045); World.spin = .25; const c = World.flames.filter(f => f.kind === "candle" && f.on);
  c.forEach(f => { const table = f.r === "dining" && f.p.y < 1.1; if (!table) { f.on = false; f.out = true } });
  const near = (r, x, y) => { const p = W(r, x, y, 2.3); return World.flames.filter(f => f.out && f.r === r && Math.hypot(f.p.x - p.x, f.p.z - p.z) < .6) }, sp = [["dining", -3.8, World.back - .2], ["dining", 1.45, World.back - .2], ["reception", 1.75, -5.2], ["reception", -1.75, -5.2]].map(([r, x, y]) => { const fl = near(r, x, y); return { r, p: W(r, x, y + (y < 0 ? .1 : -.1), 2.42), fl } });
  S.dark = { spots: sp, lit: 0 };
}
function lightUp(s) {
  s.lit = true; S.dark.lit++; sound.play("match"); s.fl.forEach(f => { f.on = true; f.always = true }); World.setLevel(.045 + S.dark.lit * .13); for (let i = 0; i < 4; i++) World.puff(s.p, { c: 0xffc070, add: 1, a: .7, z: .1, g: .3, l: .7 });
  if (S.dark.lit < S.dark.spots.length) face(); else setTimeout(() => { relight(); toast("明かりが戻った"); sound.play("ready") }, 900);
}
function relight() { World.setLevel(1); World.spin = S && S.wind <= 0 ? 0 : 1; World.flames.forEach(f => { if (f.out) { f.on = true; f.out = false } f.always = false }); if (S) S.dark = null; dress() }

/* ---------- 解体所 ---------- */
const BZ = .935, BY = 1.95;
const KIND = { leg: "sweep", shoulder: "sweep", rib: "aim", liver: "slice", cheek: "trim", bone: "saw", loin: "sweep" };
const TIP = { sweep: "刃の光が焼き印の線に重なったら押す", aim: "刃の光を焼き印の線に合わせて離す", slice: "焼き印の線を手前から奥へなぞる", trim: "光った輪を消える前に押す", saw: "手前と奥へゆっくり引く" };
/* 肉の素性。年齢はすべて成人 */
function person(t) { const old = t ? t.old : Math.random() < .4, sex = t?.sex || pick(["男", "女"]); return { old, sex, age: old ? 62 + Math.floor(Math.random() * 24) : 22 + Math.floor(Math.random() * 12) } }
const fits = (t, p) => !t || !!p && t.old === p.old && (!t.sex || t.sex === p.sex);
const who = p => p.nm ? NAMED[p.nm].name : `${p.old ? "老いた" : "若い"}${p.sex}`;
function chooseMeat(c) {
  const g = holds().find(g => g.dish.cut === c && g.taste && !S.tray.some(i => i.cut === c && fits(g.taste, i.p)) && !S.plates.some(i => i?.cut === c && fits(g.taste, i.p)) && !S.burners.some(b => b?.item.cut === c && fits(g.taste, b.item.p))), a = person(g?.taste), all = shuffle([[0, "男"], [0, "女"], [1, "男"], [1, "女"]]).map(([o, x]) => person({ old: !!o, sex: x })).filter(p => who(p) !== who(a) && !(g && fits(g.taste, p))).slice(0, 2), L = shuffle([a, ...all]);
  const nh = S.named?.cut === c && S.named.st === "hang" ? NAMED[S.named.id] : null; const N = shuffle(TAGS[c]), box = document.createElement("div"); box.className = "choose tags"; box.innerHTML = (nh ? `<button class="nm" data-k="nm"><b>${nh.name}</b>${nh.tag}</button>` : "") + L.map((p, i) => `<button data-k="${i}"><b>${p.age}歳　${p.sex}</b>${N[i % N.length]}</button>`).join("") + `<button class="no" data-k="x"><b>やめる</b></button>`; game.append(box); S.mode = { kind: "pick", lock: true, tip: g ? `${CUTS[c].name}の札を見て選ぶ。好みは「${g.taste.name}」` : `${CUTS[c].name}の札を見て選ぶ`, el: box };
  box.onclick = e => { const b = e.target.closest("button"); if (!b) return; endMode(true); if (b.dataset.k === "x") return sound.play("pick"); if (b.dataset.k === "nm") return namedTag(c); startCut(c, L[+b.dataset.k], N[+b.dataset.k % N.length]) };
}
async function startCut(c, p, note) {
  if (S.def.ball) return keelCut(c);
  if (S.tray.length >= cap()) return toast("両手がふさがっている。先に火にかけよう"); if (!p && job("taste")) return chooseMeat(c); p = p || person(); note = note || pick(TAGS[c]); const card = document.createElement("div"); card.className = "toe"; card.innerHTML = `<b>${CUTS[c].name}</b>${p.nm ? NAMED[p.nm].name : `${p.age}歳　${p.sex}`}<br>${note}`; if (p.nm) card.classList.add("nm"); const pr = P["p" + c]; S.mode = { kind: "cut", p, c, how: KIND[c], lock: true, tip: "", n: 0, q: 0, t: 0, x: 0, y: 0, cuts: [], pieces: [], el: card }; const m = S.mode; game.append(card); pr.sw = 1; sound.play("tear");
  const at = pr.position.clone(); if (!pr.box) tween(.5, k => { pr.position.y = at.y - .9 * k; pr.position.z = at.z + .5 * k; pr.traverse(o => { if (o.isMesh) o.visible = k < .9 }) }).then(() => setTimeout(() => { pr.position.copy(at); pr.traverse(o => { if (o.isMesh) o.visible = true }) }, 2500));
  await World.moveTo("cut", { d: 1.0 }); if (S.mode !== m) return; pieces(m); sound.play("stamp"); m.lock = false; m.tip = TIP[m.how]; if (job("things")) putThings(m); if (job("soul")) putSoul(m); P.restK.visible = false;
  const tool = P[m.how === "saw" ? "saw" : "cleaver"]; if (m.how !== "trim") tool.visible = true; m.tool = tool; m.tol = (1 + .3 * bf("hand")) * (1 + .45 * lv("stone")) * (job("sharp") ? .8 + .2 * S.edge : 1);
  if (tool.visible) tool.position.copy(W("butchery", 0, BY, BZ + .3)); const bs = m.bs = World.spr(World.tex().tSoft); bs.visible = false; m.ex = [...(m.ex || []), bs]; const sd = new T.Mesh(new T.PlaneGeometry(.7, .42), new T.MeshBasicMaterial({ map: World.tex().tSoft, color: 0, transparent: true, opacity: .6, depthWrite: false })); sd.rotation.x = -Math.PI / 2; sd.position.copy(W("butchery", 0, BY, BZ + .003)); World.scene().add(sd); m.ex.push(sd);
  if (!m.items?.length) m.tip = TIP[m.how]; if (m.how === "sweep") m.lines = [-.1, .0, .1].map(x => x + (Math.random() - .5) * .05); if (m.how === "aim") m.gaps = [-.136, -.068, 0, .068, .136]; if (m.how === "slice") m.lines = [-.11, -.02, .075];
  if (m.how === "trim") m.spots = shuffle([[-.13, .05], [-.05, -.05], [.03, .02], [.12, .06], [.15, -.03]]).map(([x, y]) => ({ x, y })); if (m.how === "trim") m.st = 0;
}
/* 肉に残っている持ち物。切る前に取って箱へ入れる */
function putThings(m) {
  m.items = []; const n = grade(m.c) === "poor" ? 2 : Math.random() < .3 && S.asked > 1 ? 0 : Math.random() < .6 ? 1 : 2, K = shuffle(Object.keys(THINGS)), ray = new T.Raycaster(); World.scene().updateMatrixWorld(true);
  for (let i = 0; i < n; i++) for (let t = 0; t < 12; t++) { const p = W("butchery", (Math.random() - .5) * .26, BY + (Math.random() - .5) * .1, 1.6); ray.set(p, V(0, -1, 0)); const h = ray.intersectObjects(m.pieces, true).find(h => h.object.name !== "sh"); if (!h || h.point.y < BZ + .03 || m.items.some(q => q.o.position.distanceTo(h.point) < .07)) continue; const o = World.use("i_" + K[i], "butchery"); o.scale.setScalar(K[i] === "watch" ? 1.15 : 1.7); o.position.copy(h.point); o.rotation.set((Math.random() - .5) * .5, Math.random() * 6, (Math.random() - .5) * .5); World.scene().add(o); m.items.push({ o, k: K[i] }); m.ex = m.ex || []; break }
  if (m.items.length) m.tip = "持ち物が残っている。取ってから切る";
}
/* 魂の瓶。すり合わせの栓がついた、ガラスの薬瓶（円い胴、肩、細い首、平たい口）。サタンの印の札が貼ってある。入れた魂は、中で光って増えていく */
const JH = .175;
function soulJar() {
  const J = P.jar = new T.Group(), gl = (pts, o) => { const m = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: "varying vec3 n,v;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}", fragmentShader: `varying vec3 n,v;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float f=clamp(dot(N,normalize(v)),0.,1.),e=1.-f;vec3 c=mix(vec3(.30,.42,.46),vec3(.72,.86,.90),pow(e,1.5));float a=.10+.42*pow(e,1.8);float s=smoothstep(.10,.0,abs(N.x+.52))*.75+smoothstep(.05,.0,abs(N.x-.66))*.45;c=mix(c,vec3(1.),s);a=max(a,s*.8);float k=smoothstep(.20,.10,f);c=mix(c,vec3(.03,.02,.02),k);a=max(a,k*.95);if(!gl_FrontFacing)a*=.35;gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
    }` })); m.renderOrder = o; return m };
  const body = gl([[0, .004], [.05, .004], [.056, .010], [.057, .10], [.054, .118], [.040, .134], [.026, .142], [.0235, .150], [.0235, .166], [.034, .169], [.036, JH], [.022, JH]], 8), st = J.st = new T.Group(); st.add(gl([[0, -.024], [.017, -.024], [.021, 0], [.012, .005], [.011, .012], [.026, .021], [.031, .031], [.024, .042], [0, .046]], 9)); st.position.y = JH;
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 192; const g = cv.getContext("2d"); g.fillStyle = "#dcc79a"; g.fillRect(0, 0, 256, 192); g.fillStyle = "#8a5a2a33"; for (let i = 0; i < 40; i++) g.fillRect(i * 71 % 256, i * 43 % 192, 3 + i % 9, 2 + i % 5); g.strokeStyle = "#7d1420"; g.lineWidth = 4; g.strokeRect(9, 9, 238, 174); g.lineWidth = 6; g.lineJoin = "round"; const ci = (x, y, q) => { g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke() }; ci(128, 96, 72); g.beginPath(); g.moveTo(128, 38); g.lineTo(78, 130); g.lineTo(178, 130); g.closePath(); g.stroke(); ci(128, 90, 13); ci(107, 115, 11); ci(149, 115, 11);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const lb = new T.Mesh(new T.CylinderGeometry(.0578, .0578, .062, 20, 1, true, -.72, 1.44), new T.MeshBasicMaterial({ map: t, toneMapped: false })); lb.material.color.setScalar(.82); lb.position.y = .056; lb.renderOrder = 9;
  const fl = new T.Mesh(new T.CircleGeometry(.075, 28), new T.MeshBasicMaterial({ map: World.tex().tSoft, color: 0, transparent: true, opacity: .55, depthWrite: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = .0015; J.in = new T.Group(); const h = J.halo = World.spr(World.tex().tSoft, { c: 0x5aa8f0, a: 0 }); h.material.blending = T.AdditiveBlending; h.material.depthTest = false; h.position.y = .07; h.scale.setScalar(.34); h.renderOrder = 10;
  J.add(fl, J.in, body, st, lb, h); J.traverse(o => o.layers.set(1)); J.position.copy(W("butchery", ...JARP, .934)); J.rotation.y = Math.atan2(W("butchery", -.46, 1.3, 0).x - J.position.x, W("butchery", -.46, 1.3, 0).z - J.position.z); J.scale.setScalar(1.12); World.scene().add(J); J.n = 0; J.pop = 0;
}
const JARP = [.4, 2.07];
/* 中の魂。ゆっくり巡り、多いほど瓶が明るい */
function stepJar(dt) {
  const J = P.jar; if (!J?.visible) return; const n = Math.min(12, S?.souls || 0); while (J.in.children.length > n * 2) J.in.children.pop().material.dispose(); while (J.in.children.length < n * 2) { const i = J.in.children.length >> 1; for (const [c, a, z] of [[0x5aa8f0, .6, .05], [0xe8f6ff, .95, .017]]) { const q = World.spr(World.tex().tSoft, { c, a }); q.material.blending = T.AdditiveBlending; q.scale.setScalar(z); q.layers.set(1); q.renderOrder = 7; q.userData.i = i; J.in.add(q) } }
  for (const q of J.in.children) { const i = q.userData.i, a = now * (.5 + i % 3 * .16) + i * 2.4, k = .012 + .02 * ((i * .37) % 1); q.position.set(Math.cos(a) * k, .03 + .075 * ((i * .618) % 1) + Math.sin(now * .9 + i) * .008, Math.sin(a) * k) }
  J.glow = (J.glow || 0) + (Math.min(.5, n * .07) * (.85 + .15 * Math.sin(now * 2.2)) + J.pop * .5 - (J.glow || 0)) * Math.min(1, dt * 5); J.halo.material.opacity = J.glow; J.pop = Math.max(0, J.pop - dt * 1.6);
}
/* 切っているあいだ、肉の上に白い魂が浮く。押すと瓶に入る */
function putSoul(m) { const T0 = World.tex(), o = new T.Group(), a = World.spr(T0.tSoft, { c: 0x5aa8f0, a: .55 }), b = World.spr(T0.tSoft, { c: 0xe8f6ff, a: .9 }); [a, b].forEach(q => { q.material.blending = T.AdditiveBlending; q.material.depthTest = false; q.renderOrder = 9 }); a.scale.setScalar(.26); b.scale.setScalar(.085); o.add(a, b); o.traverse(q => q.layers.set(1)); World.scene().add(o); m.ex = [...(m.ex || []), o]; m.soul = { o, a, t: 0, ph: Math.random() * 6 } }
function stepSoul(m, dt) { const s = m.soul; if (!s) return; s.t += dt; const k = Math.min(1, s.t / 1.2), t = s.t * .8 + s.ph; if (s.got) return; s.o.position.copy(W("butchery", Math.sin(t) * .27, BY + .06 + Math.cos(t * .7) * .05, BZ + .12 + .2 * k + Math.sin(t * 1.7) * .035)); s.a.scale.setScalar(.26 + .04 * Math.sin(s.t * 6)); if (Math.random() < dt * 9) World.puff(s.o.position, { c: 0xa8dcff, add: 1, a: .4, z: .03, g: .05, l: .9, vy: -.05 }) }
function takeSoul(m, x, y) { const s = m.soul; if (!s || s.got || s.t < .3) return false; const q = World.toScreen(s.o.position); if (Math.hypot(q.x - x, q.y - y) > 48) return false; s.got = 1; sound.play("pick"); const J = P.jar, me = S, p = s.o.position.clone(), top = J.position.clone().add(V(0, JH * 1.12 + .05, 0)), low = J.position.clone().add(V(0, .08, 0)); tween(.3, k => { J.st.position.set(.055 * k, JH + .06 * k, 0); J.st.rotation.z = -.7 * k });
  tween(.5, k => { s.o.position.lerpVectors(p, top, k); s.o.position.y += Math.sin(k * Math.PI) * .07; s.o.scale.setScalar(1 - .55 * k) }).then(() => tween(.3, k => { s.o.position.lerpVectors(top, low, k); s.o.scale.setScalar(.45 - .2 * k) }, k => k * k)).then(() => { s.o.visible = false; if (S === me) { S.souls++; J.pop = 1; toast("魂を瓶に入れた", 1100) } sound.play("drop"); tween(.22, k => { J.st.position.set(.055 * (1 - k), JH + .06 * (1 - k), 0); J.st.rotation.z = -.7 * (1 - k) }) }); return true }
function takeThing(m, x, y) {
  if (!m.items?.length) return false; const q = m.items.map(q => { const s = World.toScreen(q.o.position); return [Math.hypot(s.x - x, s.y - y), q] }).sort((a, b) => a[0] - b[0])[0]; if (q[0] > 46) return false; const it = q[1]; m.items = m.items.filter(z => z !== it); S.things++; sound.play("pick"); glide(it.o, P.box.position.clone().add(V((Math.random() - .5) * .1, .02, (Math.random() - .5) * .06)), .55, .16).then(() => { sound.play("drop"); (S.obj = S.obj || {})["t" + S.things] = it.o }); toast(`${THINGS[it.k]}を外した`, 1100); if (!m.items.length) m.tip = TIP[m.how]; return true;
}
/* 刃を研ぐ */
async function startHone() { S.mode = { kind: "hone", lock: true, tip: "", n: 0, y: 0, trv: 0 }; const m = S.mode; await World.moveTo("hone"); if (S.mode !== m) return; m.lock = false; m.tip = "砥石の上で、刃を左右に引く"; P.restK.visible = false; P.cleaver.visible = true; m.x = 0 }
function stepHone(m, dt) { if (!P.cleaver.visible) return; P.cleaver.position.copy(P.stone.position).add(V(clamp(m.x, -.11, .11), .05, .0)); P.cleaver.rotation.set(1.15, 0, 0) }
/* 切り口ごとに分けて描き直す（同じ肉を、見せる範囲を変えて並べる） */
function pieces(m) {
  m.pieces.forEach(p => p.removeFromParent()); const e = [-9, ...m.cuts.slice().sort((a, b) => a - b), 9], old = m.pieces.map(p => p.position.x); m.pieces = [];
  for (let i = 0; i + 1 < e.length; i++) { const g = World.use("raw_" + m.c, "butchery", { cut: true, at: [0, BY, BZ] }); g.userData.mats.forEach(q => q.uniforms.uCut.value.set(e[i], e[i + 1])); const c = (i - (e.length - 2) / 2) * .034, x0 = g.position.x, from = x0 + (i - (e.length - 2) / 2) * .012; m.pieces.push(g); tween(.28, k => { g.position.x = lerp(from, x0 + c, k); g.rotation.z = Math.sin(k * Math.PI) * (c < 0 ? .07 : -.07) }) }
}
const MX = () => W("butchery", 0, BY, 0), localX = x => { const i = MX().x; return x - i };
function chopAt(m, x, q) {
  m.cuts.push(x); m.n++; m.q += q; m.hold = now + .34; const k = m.tool; sound.play("chop"); World.rig.shake = 1; if (Math.random() < .8) stain(m, x); const y0 = k.position.y; tween(.09, e => k.position.y = lerp(y0, BZ + .005, e)).then(() => { pieces(m); for (let i = 0; i < 9; i++) World.bit(W("butchery", x, BY + (Math.random() - .5) * .16, BZ + .03), V((Math.random() - .5) * .9, .5 + Math.random() * .7, (Math.random() - .5) * .7), { c: 0x5a0a10, s: .004 + Math.random() * .004, y: BZ + .002, l: 2.5 }); tween(.22, e => k.position.y = lerp(BZ + .005, BZ + .26, e)) });
  toast(q > .9 ? "きれいに切れた" : q > .5 ? "少しずれた" : "ずれてしまった", 900); if (m.n >= 3) finishCut(m, m.q / 3);
}
function stain(m, x) { const b = World.blood("butchery", "spat", [x + (Math.random() - .5) * .1, BY + (Math.random() - .5) * .2, .9345], [.34, .28], "z", { free: 1, seed: 30 + Math.floor(Math.random() * 3), rot: Math.random() * 6 }); (S.obj = S.obj || {})["b" + (S.bn = ((S.bn || 0) + 1) % 14)]?.removeFromParent(); S.obj["b" + S.bn] = b }
function finishCut(m, q) {
  if (m.end) return; m.end = true; m.lock = true; m.tip = ""; setTimeout(async () => { if (S.mode !== m) return; const it = { id: ++S.seq, kind: "cut", cut: m.c, p: m.p, cq: S.fresh > 0 || grade(m.c) === "good" ? 1 : (grade(m.c) === "poor" ? .75 : 1) * clamp(q, .1, 1) * (job("sharp") ? .6 + .4 * S.edge : 1), thing: !!m.items?.length }; if (job("sharp")) S.edge = Math.max(0, S.edge - (S.def.blunt ? 1.8 : 1) * [.24, .14, .08][lv("stone")]); if (S.fresh > 0) { S.fresh--; q = 1 } S.tray.push(it); S.sel = it.id; if (it.p?.nm && S.named) S.named.st = "cut"; const rd = holds().find(g => g.hide && g.dish.cut === it.cut); if (rd) { rd.hide = false; sound.play("great"); setTimeout(() => toast(rd.usual ? `思い出した。「${callOf(rd.dish)}」` : `謎が解けた。「${callOf(rd.dish)}」`, 2600), 1500) } toast(it.thing ? "なにか混じったままのような気がする" : `${CUTS[m.c].name}：${q > .88 ? "見事な切り口" : q > .6 ? "よい切り口" : "少し不ぞろい"}`); sound.play("pick"); endMode(true); World.moveTo("butchery") }, 750);
}
function endMode(q) {
  World.veil = 0;
  const m = S?.mode; if (!m) return; m.el?.remove(); m.items?.forEach(q => q.o.removeFromParent()); m.pieces?.forEach(p => p.removeFromParent()); m.ex?.forEach(o => o.removeFromParent()); P.stream.visible = false; unmark(); if (P.cleaver.visible && World.room === "kitchen") World.setRoom(P.cleaver, "butchery"); P.cleaver.visible = P.saw.visible = false; P.restK.visible = true; if (m.kind === "pour") pourEnd(); P.iced.rotation.y = ICER; if (m.kind === "mix") P.vials.forEach((g, i) => { g.rotation.z = 0; g.position.copy(W("butchery", VI(i), VY, .93)) }); document.querySelectorAll(".pourbar,.ring").forEach(e => e.remove());
  if (m.kind === "shadow") { World.setLevel(S.dark ? .045 + S.dark.lit * .13 : 1); S.guests.forEach(g => { if (g.sh) { g.sh.wallO = 0; g.sh.iconTo = 0 } }) } if (m.kind === "fin") resetTools(); S.mode = null;
}
function stepCut(m, dt) {
  if (!m.tool || m.end) return unmark(); m.t += dt; const k = m.tool, hold = m.hold > now;
  if (m.how === "sweep") { if (!hold) { m.x = sweepX(m, m.t); k.position.x = MX().x + m.x; k.position.z = MX().z; k.position.y = BZ + .2; k.rotation.set(0, -Math.PI / 2, 0); } const l = m.lines[m.n]; brand(m, l == null ? [] : [l], m.x, l != null && near(Math.abs(m.x - seen(m, l)), m) === 1) }
  if (m.how === "aim") { if (!hold) { k.position.set(MX().x + m.x, BZ + .2, MX().z); k.rotation.set(0, -Math.PI / 2, 0) } const L = gapsOf(m); brand(m, L, m.x, L.some(g => near(Math.abs(seen(m, g) - m.x), m) === 1)) }
  if (m.how === "slice") { k.rotation.set(0, -Math.PI / 2 , 0); k.position.set(MX().x + m.x, BZ + (m.down ? .05 : .16), -(OFFY() + BY + m.y)); const l = m.lines[m.n]; brand(m, l == null ? [] : [l], m.x, m.down && l != null && near(Math.abs(m.x - seen(m, l)) * .9, m) === 1, m.down) }
  if (m.how === "saw") { k.position.set(MX().x, BZ + .115 - Math.min(m.n, 12) / 12 * .06, MX().z - clamp(m.y, -.12, .12)); k.rotation.set(0, -Math.PI / 2, 0) }
  if (m.how === "trim") { m.st += dt; const s = m.spots[m.n]; if (s) { const p = W("butchery", s.x, BY + s.y, BZ + .09), d = 1.9 * m.tol, r = 1 - m.st / d; let e = $(".ring"); if (!e) { e = document.createElement("div"); e.className = "ring"; e.innerHTML = "<i></i>"; labels.append(e) } const q = World.toScreen(p); e.style.transform = `translate(${q.x}px,${q.y}px)`; e.firstChild.style.transform = `scale(${1 + r * 1.3})`; if (r <= 0) { m.n++; m.st = 0; toast("逃した", 700); trimEnd(m) } } }
}
const OFFY = () => .55;
function trimEnd(m) { if (m.n >= m.spots.length) { $(".ring")?.remove(); finishCut(m, m.q / m.spots.length) } }
/* 切るたびに肉は左右へ開く。線も判定も、開いたあとの見えている位置で合わせる */
const opened = (m, x) => (m.cuts.filter(c => c < x).length - m.cuts.length / 2) * .034, seen = (m, x) => x + opened(m, x);
const gapsOf = m => m.gaps.filter(g => !m.cuts.some(c => Math.abs(c - g) < .02));
/* 肉の高さの地図。三角形を一度だけなぞって作る（焼き印の線を、まるみに沿わせるため） */
const HM = {}, HX = 61, HY = 41, HW = .27, HD = .2;
function heights(m) {
  if (HM[m.c]) return HM[m.c]; const H = new Float32Array(HX * HY).fill(BZ), o = MX(), v = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)], G = m.pieces[0]; G.updateMatrixWorld(true);
  G.traverse(q => { if (!q.isMesh || q.name === "sh") return; const p = q.geometry.attributes.position, ix = q.geometry.index, n = ix ? ix.count : p.count; for (let t = 0; t < n; t += 3) {
    for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(p, ix ? ix.getX(t + k) : t + k).applyMatrix4(q.matrixWorld); v[k].x = (v[k].x - o.x + HW) / (2 * HW) * (HX - 1); v[k].z = (o.z - v[k].z + HD) / (2 * HD) * (HY - 1) } const [a, b, c] = v, d = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(d) < 1e-9) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(a.z, b.z, c.z))); y <= Math.min(HY - 1, Math.max(a.z, b.z, c.z)); y++) for (let x = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x))); x <= Math.min(HX - 1, Math.max(a.x, b.x, c.x)); x++) { const s = ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (y - c.z)) / d, u = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (y - c.z)) / d; if (s < -.001 || u < -.001 || s + u > 1.001) continue; const h = s * a.y + u * b.y + (1 - s - u) * c.y, i = y * HX + x; if (h > H[i]) H[i] = h }
  } }); return HM[m.c] = H;
}
/* 見えている位置 X での肉の高さ。切れて開いたすき間は、板の高さ */
function surf(m, X, y) {
  const e = [-9, ...m.cuts.slice().sort((a, b) => a - b), 9], H = heights(m); for (let i = 0; i + 1 < e.length; i++) { const x = X - (i - (e.length - 2) / 2) * .034; if (x < e[i] - 1e-6 || x > e[i + 1] + 1e-6) continue; const fx = clamp((x + HW) / (2 * HW), 0, 1) * (HX - 1), fy = clamp((y + HD) / (2 * HD), 0, 1) * (HY - 1), a = Math.min(HX - 2, Math.floor(fx)), b = Math.min(HY - 2, Math.floor(fy)), p = fx - a, q = fy - b; return lerp(lerp(H[b * HX + a], H[b * HX + a + 1], p), lerp(H[b * HX + HX + a], H[b * HX + HX + a + 1], p), q) } return BZ;
}
function lay(b, m, X, w) {
  const k = X.toFixed(4) + w.toFixed(4) + m.cuts.length + m.c; b.visible = true; if (b.key === k) return; b.key = k; const p = b.geometry.attributes.position, o = MX(), n = p.count / 2, h = []; for (let i = 0; i < n; i++) h.push(surf(m, X, lerp(-.165, .165, i / (n - 1))));
  const top = h.indexOf(Math.max(...h)); let end = n - 1; if (h[top] > BZ + .02) for (let i = top; i < n; i++) if (h[i] < h[top] - .014) { end = i - 1; break }   /* 向こう側へ回りこむ分は描かない */
  for (let j = 0; j < n; j++) { const i = Math.min(j, end), y = Math.max(h[i], ((h[i - 1] ?? h[i]) + h[i] * 2 + (h[i + 1] ?? h[i])) / 4) + .003, z = o.z - lerp(-.165, .165, i / (n - 1)); p.setXYZ(j * 2, o.x + X - w / 2, y, z); p.setXYZ(j * 2 + 1, o.x + X + w / 2, y, z) } p.needsUpdate = true; if (b.k) b.k.position.set(o.x + X, BZ + .004, o.z + .207);
}
const unmark = () => { P.steel.visible = false; P.marks.forEach(b => b.visible = false) };
/* 切る所に焼き印の線、刃の真下に銀の照り返し。重なると、焼き印が燃え上がる */
function brand(m, L, X, ok, steel = true) {
  P.marks.forEach((b, i) => { const l = L[i]; if (l == null) { b.visible = false; return } const x = seen(m, l), hot = ok && L.every(q => Math.abs(seen(m, q) - X) >= Math.abs(x - X)); lay(b, m, x, hot ? .034 : .026); b.material.map = hot ? P.tx.hot : P.tx.low; b.k.material.map = hot ? P.tx.mhot : P.tx.mlow; b.material.opacity = b.k.material.opacity = hot ? 1 : .8 + .2 * Math.sin(now * 5 + i); b.k.scale.setScalar(hot ? 1.25 : 1);
    if (hot && Math.random() < .5) { const y = (Math.random() - .5) * .26; World.puff(V(MX().x + x, surf(m, x, y) + .01, MX().z - y), { c: 0xffa040, add: 1, a: .7, z: .012, g: .02, l: .5, vy: .25 }) } });
  if (steel && !(m.hold > now)) lay(P.steel, m, X, .011); else P.steel.visible = false;
}
/* 切る判定の幅（メートル）。[成功, 少しずれた, 成功の上限, 少しずれたの上限]。手入れで広がっても、上限より甘くはしない
   2027-01-02：「シビアすぎる」という声で、およそ二倍に広げた（前は sweep・slice .012／.03、aim .013／.024） */
const CUTW = { sweep: [.024, .05, .040, .066], slice: [.021, .042, .034, .056], aim: [.021, .032, .030, .034] };
const near = (d, m) => { const [a, b, A, B] = CUTW[m.how] || CUTW.slice; return d < Math.min(A, a * m.tol) ? 1 : d < Math.min(B, b * m.tol) ? .65 : .25 };
/* 動く刃は、押してから伝わるまでのわずかな遅れを差し引く。その間に線を通っていれば、線の上で切れたことにする */
const sweepX = (m, t) => -.21 * Math.cos(t * (1.55 + Math.min(S.idx, 4) * .12)), LAG = () => matchMedia("(pointer:coarse)").matches ? .08 : .035;

/* ---------- 厨房 ---------- */
function fire(i, on) { P["b" + i].fire.forEach(s => s.visible = on); P["b" + i].lit = on }
async function putOn(i) {
  let it = selItem(); if (S.burners[i]) return; const fr = BM[i] === "fry", ok = x => x?.kind === "cut" && (fr ? x.prep === "coat" : x.prep !== "coat") && (x.cut !== "blood" || BM[i] === "pot"); if (!ok(it)) it = S.tray.find(x => ok(x) && methodOf(x) === BM[i]) || (it?.kind === "cut" ? null : S.tray.find(ok)); if (!it) return toast(fr ? "揚げるものがない。ロースに衣をつけよう" : S.tray.some(x => x.prep) ? "衣のついた肉は揚げ釜へ" : S.tray.some(x => x.cut === "blood") ? "血は鍋で煮よう" : "火にかけるものがない。解体所で切り分けよう");
  S.tray = S.tray.filter(x => x !== it); S.sel = S.tray.find(x => x.kind === "cut")?.id ?? S.tray[0]?.id ?? null; const m = BM[i], bl = it.cut === "blood", g = World.use("raw_" + rawKey(it), "kitchen"), b = S.burners[i] = { item: it, m, t: -1.2, g, stir: [0, 0], flip: 0, kq: 1, i, low: false }; g.scale.setScalar(bl ? .8 : m === "pan" ? .56 : .5); World.scene().add(g); fire(i, true); glance("burn" + i, 2100);
  const to = W("kitchen", World.BURN[i], 4.1, m === "pan" ? .995 : fr ? .86 : 1.05); g.position.copy(to).add(V(0, .5, .25)); await tween(.55, k => { g.position.lerpVectors(to.clone().add(V(0, .5, .3)), to, k) }, k => k * k); if (bl) { sound.play("pour"); g.visible = false } sound.play(m === "pot" ? "boil" : "sizzle"); sound.burn(S.burners.filter(Boolean).length); for (let k = 0; k < 8; k++) World.puff(to.clone().add(V((Math.random() - .5) * .16, .05, (Math.random() - .5) * .16)), { a: .55, l: 1.6 });
  if (m === "pot") { const s = b.soup = new T.Mesh(new T.CircleGeometry(.155, 28), new T.MeshBasicMaterial({ color: bl ? 0x3a0307 : 0x4a200c })); s.rotation.x = -Math.PI / 2; s.position.copy(W("kitchen", World.BURN[i], 4.1, 1.09)); World.lite(s, "kitchen"); World.scene().add(s); b.sp = World.use("spoon", "kitchen", { at: [World.BURN[i] + .05, 4.1, 1.03] }); b.sp.rotation.z = -.25 }
}
async function tapBurner(i) {
  const b = S.burners[i]; if (!b) return putOn(i); if (b.t < 0 || b.lock) return; const a = act(b), p = pct(b), g = b.g, y = g.position.y;
  if (!a) return toast({ pan: "まだ焼けていない", pot: "まだ煮えていない", fry: "まだ揚がっていない" }[b.m]);
  if (a === "flip") { b.flip = 1; const good = p >= FLIP[0] && p < FLIP[1]; if (!good) b.kq -= .25; toast(good ? "いい返しだ" : p < FLIP[0] ? "少し早かった" : "少し遅かった", 1000); sound.play("sizzle"); b.lock = true; await tween(.55, k => { g.position.y = y + Math.sin(Math.PI * k) * .2; g.rotation.x = Math.PI * k }, k => k); g.position.y = y + .035; b.lock = false; for (let k = 0; k < 5; k++) World.puff(g.position, { a: .5, l: 1.4 }); return }
  if (a === "stir") { b.stir[STIR.findIndex(([q, z], k) => !b.stir[k] && p >= q && p < z)] = 1; sound.play("boil"); toast("よく混ざった", 900); b.lock = true; await tween(1.1, k => { const q = k * 12.6; b.sp.position.copy(W("kitchen", World.BURN[i] + Math.cos(q) * .07, 4.1 + Math.sin(q) * .07, 1.03)); g.rotation.y = q * .5 }, k => k); b.lock = false; return }
  const n = S.plates.findIndex(x => !x); if (n < 0) return toast("皿を置く場所がない。先に仕上げよう");
  const done = p < BAND.normal[0] ? "rare" : p < BAND.normal[1] ? "normal" : p < BAND.well[1] ? "well" : "burnt"; let q = b.kq; if (b.m !== "pot" && !b.flip) q -= .4; if (b.m === "pot") q -= b.stir.filter(x => !x).length * .25;
  S.burners[i] = null; b.soup?.removeFromParent(); b.sp?.removeFromParent(); fire(i, false); sound.burn(S.burners.filter(Boolean).length); const it = S.plates[n] = { cut: b.item.cut, prep: b.item.prep, cq: b.item.cq, thing: b.item.thing, p: b.item.p, kq: clamp(q, .1, 1), method: b.m, done }; toast(done === "burnt" ? "焦がしてしまった……" : pk(b) ? `火の通り：${{ rare: "赤め", normal: "ふつう", well: "よく" }[done]}` : done === "normal" ? "ちょうど食べごろ" : done === "rare" ? "少し早かった" : "少し火が入りすぎた");
  if (b.item.cut !== "blood") await glide(g, W("kitchen", SLOT[n], 2.25, .98), .8, .35); g.removeFromParent(); plateUp(it, n); for (let k = 0; k < 6; k++) World.puff(it.g.position.clone().add(V((Math.random() - .5) * .14, .06, 0)), { a: .4 });
}
function plateUp(it, n) { const d = it.g = plateOf(it, "kitchen", { at: [SLOT[n], 2.25, .931] }); it.n = n; d.scale.setScalar(.9); dress3(d, it); sound.play("plate") }
/* 仕込み：まな板でたたく（タルタル）、パン粉をつける（コートレット） */
async function startPrep(k) {
  if (S.mode) return; const ok = i => canPrep(i)?.prep === k; let it = selItem(); if (!ok(it)) it = S.tray.find(i => ok(i) && owner(i)?.dish.prep) || S.tray.find(ok); if (!it) return toast(k === "mince" ? "たたくのはもも。解体所で切り分けよう" : "衣をつけるのはロース。解体所で切り分けよう");
  if (k === "mince" && !S.plates.some(x => !x)) return toast("皿を置く場所がない。先に仕上げよう"); const m = S.mode = { kind: "prep", k, it, lock: true, tip: "", n: 0, bins: [0, 0, 0], cov: Array(6).fill(0), ex: [], hold: 0 }; sound.play("pick"); await World.moveTo(k === "mince" ? "board" : "coat"); if (S.mode !== m) return; m.lock = false;
  if (k === "mince") { m.tip = "数字がなくなるまで、まんべんなくたたく"; const a = m.a = World.use("raw_leg", "kitchen", { at: [...BD, .957] }), b = m.b = World.use("raw_mince", "kitchen", { at: [...BD, .957] }); a.scale.setScalar(.72); b.scale.setScalar(.01); m.ex.push(a, b); World.setRoom(P.cleaver, "kitchen"); P.cleaver.visible = true; P.cleaver.rotation.set(0, -Math.PI / 2, 0); P.cleaver.position.copy(W("kitchen", BD[0], BD[1], 1.14)) }
  else { m.tip = "肉を端から端までこする"; const a = m.a = World.use("raw_loin", "kitchen", { at: [...CT, .95] }); a.scale.setScalar(.62); m.ex.push(a); m.co = m.cov.map((_, i) => { const g = World.use("raw_coat", "kitchen", { cut: true, at: [...CT, .9515] }); g.scale.setScalar(.655); g.visible = false; g.userData.mats.forEach(q => q.uniforms.uCut.value.set(i ? -.18 + i * .06 : -9, i < 5 ? -.12 + i * .06 : 9)); m.ex.push(g); return g }) }
}
function mince(m, x) {
  if (m.hold > now || m.end) return; m.hold = now + .13; const i = x < -.045 ? 0 : x > .045 ? 2 : 1, k = P.cleaver, z0 = .985; m.bins[i]++; m.n++; k.position.x = W("kitchen", BD[0] + clamp(x, -.12, .12), 0, 0).x; sound.play("chop"); tween(.05, q => k.position.y = lerp(1.12, z0, q)).then(() => tween(.09, q => k.position.y = lerp(z0, 1.12, q)));
  for (let j = 0; j < 5; j++) World.bit(W("kitchen", BD[0] + x, BD[1], .99), V((Math.random() - .5) * .8, .5 + Math.random() * .4, (Math.random() - .5) * .6), { c: 0x7a1018, s: .005, y: .934, l: 2 });
  const p = m.bins.reduce((a, n) => a + Math.min(n, 4), 0) / 12; m.a.scale.set(.72 * (1 - .15 * p), .72 * (1 - .85 * p), .72 * (1 - .2 * p)); m.b.scale.set(.25 + .85 * p, .15 + .85 * p, .25 + .85 * p); if (p > .82) m.a.visible = false; if (p >= 1) prepDone(m, clamp(1 - (m.n - 13) * .06, .4, 1));
}
function rub(m, x, d) { if (m.end) return; const i = clamp(Math.floor((x + .12) / .24 * 6), 0, 5); m.cov[i] += d; if (now > (m.sn || 0)) { sound.play("shake"); m.sn = now + .16 } if (Math.random() < .5) World.bit(W("kitchen", CT[0] + x, CT[1] + (Math.random() - .5) * .1, 1.02), V((Math.random() - .5) * .3, .3, (Math.random() - .5) * .3), { c: 0xd8b880, s: .005, y: .945, l: 2 }); if (m.cov[i] > .055) m.co[i].visible = true; if (m.cov.every(c => c > .055)) { m.a.visible = false; prepDone(m, 1) } }
function prepDone(m, q) {
  m.end = true; m.lock = true; m.tip = ""; toast(m.k === "mince" ? (q > .85 ? "きれいにたたけた" : "少し、たたきすぎた") : "衣がむらなくついた"); setTimeout(() => {
    if (S?.mode !== m) return; const it = m.it; endMode(true); if (m.k === "coat") { it.prep = "coat"; S.sel = it.id; return World.moveTo("plate") }
    const n = S.plates.findIndex(x => !x); S.tray = S.tray.filter(x => x !== it); S.sel = S.tray.find(x => x.kind === "cut")?.id ?? S.tray[0]?.id ?? null; S.plates[n] = { cut: it.cut, prep: "mince", cq: it.cq, thing: it.thing, p: it.p, kq: q, method: "raw", done: "normal" }; plateUp(S.plates[n], n); World.moveTo("plate") }, 650);
}
/* 四つの血を、同じ量ずつ水差しへ */
async function startMix() {
  if (S.def.ball) return keelCut("blood");
  if (S.mode) return; if (S.tray.length >= cap()) return toast("両手がふさがっている"); const m = S.mode = { kind: "mix", lock: true, tip: "", a: 0, q: 0, used: [], v: null, ex: [] }; sound.play("pick"); await World.moveTo("mix"); if (S.mode !== m) return; m.lock = false; m.tip = "瓶を押すと注ぐ。金の印で止める";
  const j = m.j = World.use("raw_blood", "butchery", { at: [...JUG, .93] }); j.scale.setScalar(.9); m.ex.push(j); const b = document.createElement("div"); b.className = "pourbar mix"; b.innerHTML = "<i></i>" + [1, 2, 3, 4].map(i => `<b style="left:${i * 22 - 2.5}%"></b>`).join(""); game.append(b); m.bar = b;
}
function mixDown(m, x, y) {
  if (m.v != null) { m.down = !m.down; m.stop = !m.down; m.t0 = now; return } const q = TYPES.map((_, i) => { const p = World.toScreen(W("butchery", VI(i), VY, 1.1)); return [Math.hypot((p.x - x) * 1.6, (p.y - y) * .6), i] }).filter(q => !m.used.includes(q[1])).sort((a, b) => a[0] - b[0])[0]; if (!q || q[0] > 90) return;
  m.v = q[1]; m.down = true; m.stop = false; m.t0 = now; m.a0 = m.a; sound.play("pick"); glide(P.vials[m.v], W("butchery", JUG[0] + .17, JUG[1] + .02, 1.21), .22);
}
function mixUp(m) { if (m.v == null || m.stop || !m.down) return; if (now - m.t0 > .35) m.down = false; else toast("もう一度押すと止まる", 1200) }
function stepMix(m, dt) {
  if (m.v == null) return; const g = P.vials[m.v], to = m.down ? 1.95 : 0; g.rotation.z += (to - g.rotation.z) * Math.min(1, dt * 10); P.stream.visible = false;
  if (m.down && g.rotation.z > 1.5) { m.a += dt * .27; if (now > (m.sn || 0)) { sound.play("pour"); m.sn = now + .13 } const top = g.position.clone().add(V(-.205 * Math.sin(g.rotation.z), .205 * Math.cos(g.rotation.z), 0)), bot = W("butchery", JUG[0], JUG[1], 1.06); P.stream.visible = true; P.stream.position.lerpVectors(top, bot, .5); P.stream.scale.set(1, top.distanceTo(bot), 1); P.stream.quaternion.setFromUnitVectors(V(0, 1, 0), top.clone().sub(bot).normalize()); if (m.a >= 1) m.down = false }
  m.bar.firstChild.style.width = Math.min(1, m.a) * 100 + "%"; if (m.down || m.a - m.a0 < .02) { if (!m.down && g.rotation.z < .1) { const v = m.v; m.v = null; g.rotation.z = 0; glide(g, W("butchery", VI(v), VY, .93), .25) } return }
  const d = Math.abs(m.a - (m.used.length + 1) * .22), q = d < .028 ? 1 : d < .06 ? .65 : .3, v = m.v; m.q += q; m.used.push(v); m.v = null; P.stream.visible = false; toast(q === 1 ? "ちょうど" : m.a < m.used.length * .22 ? "少し足りない" : "少し多い", 800); tween(.25, k => g.rotation.z = lerp(1.95, 0, k)).then(() => { g.rotation.z = 0; glide(g, W("butchery", VI(v), VY, .93), .25) });
  if (m.used.length < 4) return; m.end = m.lock = true; m.tip = ""; setTimeout(() => { if (S?.mode !== m) return; const it = { id: ++S.seq, kind: "cut", cut: "blood", p: null, cq: grade("blood") === "good" ? 1 : m.q / 4 * (grade("blood") === "poor" ? .75 : 1) }; S.tray.push(it); S.sel = it.id; toast(m.q > 3.4 ? "四つの血がよく混ざった" : "四つの血を合わせた"); endMode(true); World.moveTo("butchery") }, 700);
}
/* まちがえた料理や、焦がした肉は、キールが食べる。一晩に FEED.max 回まで。そのあとは、出すしかない */
const dumps = () => [...S.tray.map(i => ({ i, at: "手持ち" })), ...S.plates.map((i, n) => i && { i, n, at: "皿の上" }).filter(Boolean), ...S.burners.map((b, n) => b && b.t >= 0 && !b.lock && { i: b.item, b, n, at: { pot: "鍋の中", pan: "フライパンの上", fry: "揚げ釜の中" }[b.m] }).filter(Boolean)];
const fedUp = () => (S.fed || 0) >= FEED.max;
/* 手も、鍋も、作業台もふさがって、出せる皿がひとつもない */
const jammed = () => S.tray.length >= cap() && !S.tray.some(i => i.kind === "dish") && S.plates.every(Boolean) && S.burners.every((b, i) => b || !S.tray.some(c => want(c)?.method === BM[i]));
async function discard() {
  if (S.mode || S.dark) return; if (!dumps().length) return toast("まちがえた皿はない"); sound.play("pick");
  if (fedUp()) { if (!jammed()) { const s = S, first = !s.askd; s.askd = 1; if (!first) return kshout(pick(FEED.full), "出すしかない。……怒られるかもしれない"); await talk([["キール", FEED.full[0]], ["主人公", FEED.ask], ["キール", FEED.loss]]); return S === s && toast("出すしかない。……怒られるかもしれない", 3000) } const i = S.tray.pop(); S.fine += FEED.fine; S.sel = S.tray[0]?.id ?? null; sound.play("satan"); mshout([FEED.jam.replaceAll("{c}", CUTS[i.cut].name)]); return toast(`給料から 銀貨${FEED.fine}枚`, 2600) }
  const m = S.mode = { kind: "pick", lock: true, tip: `キールに食べてもらうものを選ぶ（今夜はあと${FEED.max - (S.fed || 0)}回）` }, K = S.keel, home = K.G.position.clone(), back = () => { K.G.position.copy(home); K.mo = 0 }; K.G.position.copy(W("kitchen", PAIL[0] + .06, 3.2, 0)); m.back = back; sound.place("kitchen"); await World.moveTo("pail"); if (S?.mode !== m) return back();
  const D = dumps(), box = m.el = document.createElement("div"); box.className = "choose dumps"; game.append(box); box.innerHTML = D.map((d, k) => { const c = d.i.kind === "cut" || d.b, bad = d.i.done === "burnt" || d.b && pct(d.b) >= BAND.well[1]; return `<button data-k="${k}"><img src="img/${c ? "raw_" + rawKey(d.i) : "dish_" + dishFor(d.i).id}.webp" alt=""><b>${c ? CUTS[d.i.cut].name : dishFor(d.i).name}<small>${d.at}${bad ? "・焦げ" : ""}</small></b></button>` }).join("") + `<button class="no" data-k="x"><b>もどる</b></button>`;
  const leave = () => { back(); endMode(true); World.moveTo(bench()).then(face) };
  box.onclick = async e => { const b = e.target.closest("button"); if (!b || m.end) return; m.end = 1; const s = S, d = D[+b.dataset.k]; if (!d) { sound.play("pick"); return leave() }
    if (d.b) { const q = S.burners[d.n]; if (q !== d.b) return leave(); S.burners[d.n] = null; q.g.removeFromParent(); q.soup?.removeFromParent(); q.sp?.removeFromParent(); fire(d.n, false); sound.burn(S.burners.filter(Boolean).length) } else if (d.n != null) { S.plates[d.n] = null; d.i.g?.removeFromParent() } else { S.tray = S.tray.filter(i => i !== d.i); if (S.sel === d.i.id) S.sel = S.tray[0]?.id ?? null }
    const n = S.fed = (S.fed || 0) + 1, left = FEED.max - n, nm = d.i.p?.nm, how = d.i.done === "burnt" || d.b && pct(d.b) >= BAND.well[1] ? "burnt" : d.i.kind === "cut" || d.b ? "raw" : "dish"; if (nm && S.named) { S.named.st = "gone"; S.named.end = FEED.namedEnd }
    m.tip = ""; box.remove(); toss(d); await wait(620); if (S !== s) return; K.mo = .7; K.act?.("eat", 1.2); for (const t of [0, 330, 620]) setTimeout(() => S === s && sound.play("tear"), t); await wait(1000); if (S !== s) return; K.mo = 0;
    kshout(nm ? FEED.named : (n === 1 || how === "dish" ? "" : FEED.pre[how]) + pick(FEED.say[n - 1]), left ? `今夜は、あと${left}回` : "もう食べてもらえない"); await wait(2600); if (S !== s) return; S.mode === m ? leave() : back() };
}
function toss(d) {
  const c = d.i.kind === "cut" || d.b, g = (c ? World.use("raw_" + rawKey(d.i), "kitchen") : plateOf(d.i, "kitchen")), k0 = c ? .5 : .55, x = PAIL[0], y = PAIL[1]; if (!c) dress3(g, d.i); World.scene().add(g); g.scale.setScalar(k0); g.position.copy(W("kitchen", x - .3, y - .22, 1.32)); const a = g.position.clone(), z = W("kitchen", x, y, 1.1);
  tween(.42, k => { g.position.lerpVectors(a, z, k); g.position.y += Math.sin(Math.PI * k) * .12; g.rotation.z = -2.1 * k; g.scale.setScalar(k0 * (1 - .45 * k * k)) }, k => k).then(() => { g.removeFromParent(); sound.play("drop"); if (!c) sound.play("plate"); for (let i = 0; i < 9; i++) World.bit(W("kitchen", x + (Math.random() - .5) * .1, y, 1.12), V((Math.random() - .5) * .7, .5 + Math.random() * .5, (Math.random() - .5) * .5), { c: d.b || c ? 0x7a1018 : 0x5a2a14, s: .007, y: .934, l: 1.6 }) }); 
}
/* 仕上げ：ソースは注ぐ、香草は置く、岩塩は振る、卵黄は落とす、パンははさんで切る */
function startFin(k) {
  if (S.mode) return; let n = S.plates.findIndex(p => p && finishOf(p) === k); if (n < 0) n = S.plates.findIndex(Boolean); if (n < 0) return toast("仕上げる皿がない"); if (S.tray.length >= cap()) return toast("両手がふさがっている。先に運ぼう"); const it = S.plates[n]; if (!it.g) return; World.moveTo("fin" + n);
  const m = S.mode = { kind: "fin", k, it, n, a: 0, c: 0, ex: [], tip: { wine: "長押しかタップで注ぐ。金の印で止める", herb: "皿の好きなところを押して、二枝のせる", salt: "三回だけ押して、ひとつまみ振る", yolk: "殻がまんなかに来たら、押して落とす", bread: "押すと、パンではさむ" }[k] }; sound.play("pick");
  /* 奈落の香草と岩塩。第二夜からあと、はじめて使うときに一度だけ気づく */
  const odd = { herb: "この香草、もう摘んであるのにまだ動いてる", salt: "裏の壁の岩塩、きのう削ったあとがもうふさがってた" }[k]; if (odd && S.night > 0 && !prog.odd?.[k]) { (prog.odd ||= {})[k] = 1; store.set("prog", prog); toast(odd, 3400) }
  const g = P[k], x = SLOT[n]; if (k === "yolk") { const c = m.sh = new T.Group(); c.add(World.use("eggshell", "kitchen"), m.yk = World.use("yolk", "kitchen")); c.position.copy(W("kitchen", x, 2.25, 1.19)); World.scene().add(c); m.ex.push(c) } if (k === "bread") { const c = m.sl = World.use("slice", "kitchen"); c.position.copy(W("kitchen", x - .018, 2.265, 1.16)); c.scale.setScalar(.95); World.scene().add(c); m.ex.push(c) }
  if (/wine|salt/.test(k)) glide(g, W("kitchen", x + (k === "wine" ? .16 : .1), 2.25, k === "wine" ? 1.09 : 1.12), .5, .1);
  if (k === "wine") { const b = document.createElement("div"); b.className = "pourbar"; b.innerHTML = "<i></i><b></b>"; game.append(b); m.bar = b }
}
function resetTools() { for (const k of ["wine", "herb", "salt"]) { const g = P[k]; glide(g, W("kitchen", FINPOS[k], k === "herb" ? 2.36 : 2.32, .93), .4, .05); g.rotation.z = 0 } }
function stepFin(m, dt) {
  if (m.k === "yolk" && !m.drop) { m.t = (m.t || 0) + dt; m.x = .125 * Math.sin(m.t * 2.3); m.sh.position.x = W("kitchen", SLOT[m.n] + m.x, 0, 0).x; m.sh.rotation.z = -m.x * 1.2 }
  if (m.k === "bread" && m.c === 1 && now > m.hold) { P.cleaver.visible = true; m.t = (m.t || 0) + dt; m.x = -.11 * Math.cos(m.t * 2.2); P.cleaver.position.copy(W("kitchen", SLOT[m.n] - .016 + m.x, 2.25, 1.16)); P.cleaver.rotation.set(0, -Math.PI / 2, 0) }
  if (m.k === "wine") { const g = P.wine; const to = m.down ? .62 : 0; g.rotation.z += (to - g.rotation.z) * Math.min(1, dt * 9); if (m.down && g.rotation.z > .4) { m.a += dt * .42; m.any = true; if (now > (m.sn || 0)) { sound.play("pour"); m.sn = now + .13 } const x = SLOT[m.n], top = g.position.clone().add(V(-.125, .055, 0)), bot = W("kitchen", x + .02, 2.25, .96); P.stream.visible = true; P.stream.position.lerpVectors(top, bot, .5); P.stream.scale.set(1, top.distanceTo(bot), 1); P.stream.quaternion.setFromUnitVectors(V(0, 1, 0), top.clone().sub(bot).normalize()); sauce(m) } else P.stream.visible = false; m.bar.firstChild.style.width = Math.min(1, m.a) * 100 + "%"; if (m.a >= 1) m.down = false, finDone(m); else if (m.down) m.off = now; else if (m.any && now - m.off > .9) finDone(m) }
  if (m.k === "salt") { const g = P.salt; g.rotation.z += (0 - g.rotation.z) * Math.min(1, dt * 7); if (m.c && now - m.last > 1.0) finDone(m) }
}
function sauce(m) { const f = m.it.g.children.filter(c => c.name === "fin"), k = Math.sqrt(clamp(m.a / .7, .05, 1.25)); if (finishOf(m.it) === "wine") f.forEach(c => { c.visible = true; c.scale.set(k, 1, k) }); else { if (!m.pool) { m.pool = new T.Mesh(new T.CircleGeometry(.11, 30), new T.MeshBasicMaterial({ color: 0x2a0409, transparent: true, opacity: .92 })); m.pool.rotation.x = -Math.PI / 2; m.pool.position.set(.03, .013, .05); m.it.g.add(m.pool) } m.pool.scale.setScalar(k) } }
function finDone(m) {
  if (m.end) return; m.end = true; m.lock = true; const it = m.it; let q = 1; if (m.k === "wine") { const a = m.a; q = a >= .56 && a <= .76 ? 1 : a > .42 && a < .9 ? .65 : .3; toast(q === 1 ? "ちょうどいい量" : a < .56 ? "少し足りない" : "少しかけすぎた", 1200) } if (m.k === "salt") { q = m.c === 3 ? 1 : m.c === 2 || m.c === 4 ? .65 : .3; toast(q === 1 ? "いい塩かげん" : m.c < 3 ? "少し薄い" : "しょっぱそうだ", 1200) } if (m.k === "herb") q = m.fq; if (/yolk|bread/.test(m.k)) { q = m.fq; toast(m.k === "yolk" ? (q === 1 ? "まんなかに落ちた" : q > .5 ? "少しそれた" : "端に落ちてしまった") : q === 1 ? "きれいな切り口" : q > .5 ? "少しかたよった" : "大きさがばらばらだ", 1200) }
  setTimeout(async () => { if (S.mode !== m) return; const lid = World.use("cloche", "kitchen"); lid.scale.setScalar(.9); const at = it.g.position.clone(); World.scene().add(lid); m.ex.push(lid); lid.position.copy(at).add(V(0, .5, 0)); resetTools(); await tween(.45, k => lid.position.y = at.y + .5 * (1 - k), k => k * k); sound.play("cloche"); await wait(420); if (S.mode !== m) return; it.g.removeFromParent(); S.plates[m.n] = null; const d = { id: ++S.seq, kind: "dish", at: S.t, cut: it.cut, prep: it.prep, method: it.method, done: it.done, thing: it.thing, p: it.p, cq: it.cq, kq: it.kq, finish: m.k, fq: q }; S.tray.push(d); S.sel = d.id; endMode(true); World.moveTo("plate"); if (holds().some(g => matchDish(g))) toast(`できあがり。${SEAT[holds().find(g => matchDish(g)).seat]}へ`) }, 700);
}

/* ---------- 指とマウス ---------- */
let dn = null;
cv.addEventListener("pointerdown", e => { if (!running) return; cv.setPointerCapture(e.pointerId); dn = { x: e.clientX, y: e.clientY, yaw: World.rig.dyaw, pit: World.rig.dpit, mv: 0 }; const m = S.mode; if (m && !m.lock && !m.end) aim(m, e, "down") });
cv.addEventListener("pointermove", e => {
  World.rig.my = (.5 - e.clientX / innerWidth) * -2 * (e.pointerType === "mouse" ? 1 : 0); World.rig.mp = (.5 - e.clientY / innerHeight) * 2 * (e.pointerType === "mouse" ? 1 : 0); if (!running) return; const m = S.mode;
  if (m && !m.lock && !m.end) return aim(m, e, "move"); if (!dn) { cv.style.cursor = !m && World.pick(e.clientX, e.clientY) ? "pointer" : "grab"; return }
  dn.mv = Math.max(dn.mv, Math.hypot(e.clientX - dn.x, e.clientY - dn.y)); if (dn.mv > 8 && !World.rig.path) { World.rig.dyaw = clamp(dn.yaw - (e.clientX - dn.x) / innerWidth * 1.9 * conf.look, -1.15, 1.15); World.rig.dpit = clamp(dn.pit + (e.clientY - dn.y) / innerHeight * conf.look, -.45, .5) }
});
const up = e => { if (!dn) return; const d = dn; dn = null; if (!running) return; const m = S.mode; if (m) { if (!m.lock && !m.end) aim(m, e, "up"); return } if (d.mv <= 8) tap(e) };
cv.addEventListener("pointerup", up); /* 端末が長押しを横取りしても、注いでいる手は止めない（もう一度押すと止まる） */
cv.addEventListener("pointercancel", () => { dn = null; const m = S?.mode; if (!m) return; if (m.kind === "fin" && m.k === "wine") { if (m.down) toast("もう一度押すと止まる", 1200) } else m.down = false; m.eat = 0 });
cv.addEventListener("touchstart", e => { if (running) e.preventDefault() }, { passive: false }); for (const k of ["contextmenu", "selectstart", "dragstart"]) document.addEventListener(k, e => e.preventDefault());
function aim(m, e, ty) {
  if (m.kind === "sneak") { if (ty === "down") m.down = true; if (ty === "up") m.down = false; return }
  if (m.kind === "hone") { const p = World.planeAt(e.clientX, e.clientY, .97); if (!p) return; const x = p.x - P.stone.position.x; if (ty === "down") { m.down = true; m.px = x; m.dir = 0; m.trv = 0 } if (ty === "up") m.down = false; if (ty === "move" && m.down) { const d = x - m.px; m.px = x; m.x = x; m.trv += Math.abs(d); const q = Math.sign(d); if (q && q !== m.dir && m.trv > .06) { m.dir = q; m.trv = 0; m.n++; sound.play("hone"); for (let i = 0; i < 3; i++) World.puff(P.stone.position.clone().add(V(clamp(x, -.1, .1), .04, 0)), { c: 0xffc070, add: 1, a: .5, z: .02, g: .05, l: .4 }); if (m.n >= 7) { m.end = true; S.edge = 1; toast("刃がよく光る"); setTimeout(() => { if (S?.mode === m) { endMode(true); World.moveTo("butchery") } }, 600) } } else if (q && !m.dir) m.dir = q } return }
  if (m.kind === "cut") {
    if (!m.tool || m.hold > now) return; if (ty === "down" && (takeSoul(m, e.clientX, e.clientY) || takeThing(m, e.clientX, e.clientY))) { m.eat = 1; return } if (m.eat) { if (ty === "up") m.eat = 0; return } const p = World.planeAt(e.clientX, e.clientY, BZ + .06), x = p ? clamp(p.x - MX().x, -.24, .24) : 0, y = p ? clamp(MX().z - p.z, -.16, .18) : 0;
    if (m.how === "sweep" && ty === "down") { const l = m.lines[m.n], o = opened(m, l), a = sweepX(m, m.t), b = sweepX(m, Math.max(0, m.t - LAG())), c = l + o, d = (a - c) * (b - c) <= 0 ? 0 : Math.min(Math.abs(a - c), Math.abs(b - c)), q = near(d, m); chopAt(m, q === 1 ? l : m.x - o, q) }
    if (m.how === "aim") { m.x = x; if (ty === "up") { const g = gapsOf(m).sort((a, b) => Math.abs(seen(m, a) - x) - Math.abs(seen(m, b) - x))[0], d = Math.abs(seen(m, g) - x); { const q = near(d, m); chopAt(m, q === 1 ? g : x - opened(m, g), q) } } }
    if (m.how === "slice") { m.x = x; m.y = y; if (ty === "down") { m.down = true; m.tr = [[x, y]] } if (ty === "move" && m.down) m.tr.push([x, y]); if (ty === "up" && m.down) { m.down = false; const ys = m.tr.map(q => q[1]), l = m.lines[m.n], er = m.tr.reduce((a, q) => a + Math.abs(q[0] - seen(m, l)), 0) / m.tr.length; if (Math.max(...ys) - Math.min(...ys) < .1) return toast("もっと長くなぞる", 900); sound.play("slice"); const q = near(er * .9, m); m.cuts.push(l); m.n++; m.q += q; m.hold = now + .3; pieces(m); toast(q > .9 ? "するりと切れた" : q > .5 ? "少しゆがんだ" : "ゆがんでしまった", 900); if (m.n >= 3) finishCut(m, m.q / 3) } }
    if (m.how === "saw") { if (ty === "down") { m.down = true; m.px = y; m.dirx = 0; m.trv = 0 } if (ty === "up") m.down = false; if (ty === "move" && m.down) { const dx = y - m.px; m.px = y; m.y = y; m.trv += Math.abs(dx); const s = Math.sign(dx); if (s && s !== m.dirx && m.trv > .06) { const v = m.trv / Math.max(.05, now - (m.lt || now - .3)); m.lt = now; m.dirx = s; m.trv = 0; m.n++; m.bad = (m.bad || 0) + (v > 2 * m.tol ? 1 : 0); if (v > 2 * m.tol) toast("速すぎる。ゆっくり", 700); sound.play("sawing"); for (let i = 0; i < 4; i++) World.bit(W("butchery", (Math.random() - .5) * .04, BY + (Math.random() - .5) * .1, BZ + .05), V((Math.random() - .5) * .4, .3, (Math.random() - .5) * .4), { c: 0xd8c8a8, s: .004, y: BZ + .002, l: 3 }); if (m.n >= 12) { m.cuts.push(0); pieces(m); sound.play("chop"); m.tool.visible = false; finishCut(m, 1 - (m.bad || 0) * .09) } } else if (s && !m.dirx) m.dirx = s } }
    if (m.how === "trim" && ty === "down") { const s = m.spots[m.n]; if (!s) return; const q = World.toScreen(W("butchery", s.x, BY + s.y, BZ + .09)); if (Math.hypot(q.x - e.clientX, q.y - e.clientY) < 58) { m.q += m.st < 1.45 * m.tol ? 1 : .7; m.n++; m.st = 0; sound.play("slice"); for (let i = 0; i < 5; i++) World.bit(W("butchery", s.x, BY + s.y, BZ + .08), V((Math.random() - .5) * .6, .7, .2 + Math.random() * .5), { c: 0xe8d4ba, s: .008, y: BZ + .002, l: 2 }); trimEnd(m) } }
  }
  if (m.kind === "prep") { const o = m.k === "mince" ? BD : CT, p = World.planeAt(e.clientX, e.clientY, .99); if (!p) return; const x = p.x - W("kitchen", o[0], 0, 0).x; if (m.k === "mince") { if (ty === "down" && Math.abs(x) < .3) mince(m, clamp(x, -.13, .13)); return } if (ty === "down") { m.down = true; m.px = x } if (ty === "up") m.down = false; if (ty === "move" && m.down) { if (Math.abs(x) < .17) { const d = Math.abs(x - m.px), n = Math.max(1, Math.ceil(d / .02)); for (let i = 1; i <= n; i++) rub(m, lerp(m.px, x, i / n), d / n) } m.px = x } return }
  if (m.kind === "pour") return pourAim(m, ty);
  if (m.kind === "mix") { if (ty === "down") mixDown(m, e.clientX, e.clientY); if (ty === "up") mixUp(m); return }
  if (m.kind === "fin") {
    if (m.k === "yolk" && ty === "down" && !m.drop) { m.drop = 1; const d = Math.abs(m.x); m.fq = d < .022 ? 1 : d < .055 ? .65 : .3; const y = m.yk, wp = y.getWorldPosition(V(0, 0, 0)), g = m.it.g; g.add(y); g.worldToLocal(wp); y.position.copy(wp); const x0 = wp.x, y0 = wp.y; tween(.3, k => y.position.set(x0, lerp(y0, .074 - Math.min(.05, d * .5), k), lerp(wp.z, .004, k)), k => k * k).then(() => { sound.play("drop"); if (m.fq === 1) { y.visible = false; g.children.forEach(c => { if (c.name === "fin") c.visible = true }) } }); tween(.4, k => m.sh.position.y += .004 * k); finDone(m) }
    if (m.k === "bread" && ty === "down") { if (!m.c) { m.c = 1; m.hold = now + .45; m.tip = "まんなかで、押して切る"; World.setRoom(P.cleaver, "kitchen"); const c = m.sl, y0 = c.position.y; tween(.3, k => c.position.y = lerp(y0, 1.0, k), k => k * k).then(() => sound.play("plate")) } else if (m.c === 1 && now > m.hold && m.x != null) { m.c = 2; const d = Math.abs(m.x); m.fq = d < .018 ? 1 : d < .045 ? .65 : .3; const y0 = P.cleaver.position.y; sound.play("chop"); tween(.1, k => P.cleaver.position.y = lerp(y0, .955, k)).then(() => { m.sl.visible = false; m.it.g.children.forEach(c => { if (c.name === "fin") c.visible = true; if (c.name === "mid") c.visible = false }); tween(.25, k => P.cleaver.position.y = lerp(.955, 1.2, k)) }); finDone(m) } }
    if (m.k === "wine") { if (ty === "down") { m.stop = m.down; m.down = !m.down; m.t0 = now; m.off = now } if (ty === "up" && !m.stop && m.down) { if (now - m.t0 > .32) m.down = false; else toast("もう一度押すと止まる", 1200) } }
    if (m.k === "herb" && ty === "down") { const p = World.planeAt(e.clientX, e.clientY, 1.0), c = m.it.g.position; if (!p) return; const d = Math.hypot(p.x - c.x, p.z - c.z); if (d > .3) return toast("皿の上に", 700); const k = Math.min(1, .1 / Math.max(.001, d)), s = World.use("sprig", "kitchen"); s.position.set((p.x - c.x) * k / .9, .3, (p.z - c.z) * k / .9); s.rotation.set(.5, Math.random() * 6, .3); m.it.g.add(s); tween(.35, q => s.position.y = lerp(.3, .062, q), q => q * q); sound.play("shake"); m.fq = Math.min(m.fq ?? 1, d < .16 ? 1 : .7); if (++m.c >= 2) finDone(m) }
    if (m.k === "salt" && ty === "down") { m.c++; m.last = now; P.salt.rotation.z = .55; sound.play("shake"); const c = m.it.g.position; for (let i = 0; i < 16; i++) { const b = World.bit(c.clone().add(V((Math.random() - .5) * .14, .26 + Math.random() * .05, (Math.random() - .5) * .12)), V((Math.random() - .5) * .1, 0, (Math.random() - .5) * .1), { c: 0xfff4e6, s: .0045, y: c.y + .055 + Math.random() * .012, stay: 1 }); m.ex.push(b) } }
  }
}
/* 何を押したか：3D の中の物の近さで決める */
function tap(e) {
  const r = World.room, x = e.clientX, y = e.clientY, near = (p, d) => { const q = World.toScreen(p); return q.ok ? Math.hypot(q.x - x, q.y - y) / d : 9 }, big = Math.min(innerWidth, innerHeight * 1.6) / 1000, C = [];
  if (S.dark) S.dark.spots.forEach(s => { if (!s.lit && s.r === r) C.push([near(s.p, 80), () => lightUp(s)]) });
  for (const g of S.guests) { if (!g.sh || (g.sh.r !== r)) continue; const p = gv(g).clone(); p.y += g.sh.headY() * .72; const h = p.clone(); h.y += g.sh.headY() * .4 + .1; const d = Math.min(near(p, 110 * Math.max(.8, big)), near(h, 60)); if (g.st === "wait") C.push([d, () => seatGuest(g)]); if (g.st === "ask") C.push([d, () => takeOrder(g)]); if (g.st === "hold") C.push([d, () => serve(g)]); if (canChat(g)) C.push([d, () => chatTo(g)]) }
  if (S.lost?.sh.r === r && (S.lost.st === "wait" || S.lost.fear)) { const h = S.lost.sh.G.position.clone(), q = S.lost.sh.headY(); h.y += q + .14; const b = h.clone(); b.y -= q * .4; C.push([Math.min(near(h, 60), near(b, 80 * Math.max(.8, big))), () => S.lost.fear ? soothe() : meetLost()]) }
  if (r === "dining") { S.dirty.forEach((q, n) => q && C.push([near(W(r, World.TB[n][0], World.TB[n][1] + .15, .9), 70), () => clean(n)])); if (job("wind") && S.wind < .7) C.push([near(P.gram, 60), wind]); if (job("drink")) C.push([Math.min(near(W(r, BAR.at[0] - .2, BAR.at[1], 1.62), 60), near(W(r, BAR.at[0] - .1, BAR.at[1], 1.15), 85)), askPour]) }
  if (r === "butchery" && job("sharp")) C.push([Math.min(near(P.stone.position, 50), near(W(r, -.52, 1.78, .95), 45)), startHone]);
  if (r === "butchery") menuCuts().forEach(c => { const i = CUTK.indexOf(c); C.push([Math.min(near(c === "bone" ? W(r, ...BOX3, 1.12) : W(r, PX[i], PY, 1.9), 75), near(LP(c, i), 55)), () => startCut(c)]) });
  if (r === "butchery" && P.vials[0].visible) C.push([Math.min(near(W(r, VI(1.5), VY, 1.05), 70), near(W(r, VI(1.5), VY - .28, .97), 45)), startMix]);
  if (r === "kitchen") {
    const at = stn(); if (at === "plate") { if (P.board.visible) C.push([near(W(r, ...BD, .97), 90), () => startPrep("mince")]); if (P.crumbs.visible) C.push([near(W(r, ...CT, .97), 80), () => startPrep("coat")]) }
    if (at === "fire") BM.forEach((m, i) => (m !== "fry" || P.b4.visible) && C.push([Math.min(near(W(r, World.BURN[i], 4.1, 1.05), 95), S.burners[i] ? near(W(r, World.BURN[i], 4.1, 1.45), 62) : 9), () => tapBurner(i)]));
    if (at === "plate") { if (P.ice.visible) C.push([Math.min(near(W(r, ICE[0], ICE[1] - .1, 1.2), 90), near(W(r, ICE[0] + .06, ICE[1] - .2, 1.16), 60)), chill]); C.push([near(W(r, ...PAIL, 1.03), 70), keelTalk]); for (const [k, fx] of Object.entries(FINPOS)) if (P[k].visible) C.push([Math.min(near(W(r, fx, FINY[k] || 2.3, 1.0), 80), near(FL(k), 45)), () => startFin(k)]); S.plates.forEach((p, i) => p && C.push([near(W(r, SLOT[i], 2.25, .96), 90), () => toast(`「${FINISHES[finishOf(p)]}」で仕上げる`)])) }
  }
  const lt = !S.dark && !S.mode && labTap(x, y); if (lt) return lt(); C.sort((a, b) => a[0] - b[0]); if (C[0] && C[0][0] < 1) { if (!World.calm) World.rig.dyaw = World.rig.dpit = 0; C[0][1]() }
}

/* ---------- 仕入れと、まかない ---------- */
const bf = k => S?.buff?.k === k ? S.buff.v : 0, grade = c => S?.def.stock?.[c];
const keelSays = (t, id = "") => `<div class="ks"><img src="${KEEL_ART.face}" style="object-position:${KEEL_ART.at}" alt=""><p ${id ? `id="${id}"` : ""}><b>キール</b>${t}</p></div>`;
const GR = ["good", "fair", "poor"], between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
/* 通常営業の前の仕入れ。買った肉で、今夜の品書きが決まる */
const rangePay = n => MARKET.range[Math.min(n, 6)] || 0;
/* その夜、満足してもらえた肉の種類 */
const cutsServed = rows => new Set(rows.filter(r => /great|good/.test(r.r)).map(r => DISHES.find(d => d.name === r.d)?.cut).filter(Boolean)).size;
function market(base = FREE, idx = 99) {
  running = false; uncast(); clearNight(); S = null; game.classList.add("off"); World.setLevel(1); World.moveTo("butchery"); sound.place("butchery");
  const kindOf = c => /liver|bone|blood/.test(c) ? c : "meat", LOTS = shuffle(Object.keys(CUTS)).map(c => {
    const g = pick(["good", "good", "good", "fair", "fair", "fair", "poor", "poor"]), w = GR.indexOf(g), v = [0, 1, 2].map(() => Math.floor(Math.random() * (w + 1))); v[Math.floor(Math.random() * 3)] = w; const hid = Math.random() < MARKET.hide ? Math.floor(Math.random() * 3) : -1;
    return { c, g, cost: between(MARKET.cost[g]), look: MARKET.look[kindOf(c)].map(([n, ...t], i) => ({ n, t: t[v[i]], hid: i === hid })) } });
  let spot = 1, aim = false, drawn = 0, say = pick(KEEL.market); const buy = new Set(), kinds = () => new Set([...MARKET.base, ...[...buy].map(i => LOTS[i].c)]).size;
  const draw = () => {
    const top = $(".res")?.scrollTop || 0, sum = [...buy].reduce((a, i) => a + LOTS[i].cost, 0), left = prog.money - sum;
    show(`<div class="res"><div class="sheet mkt"><h2>仕入れ</h2>${keelSays(say)}<p>四つまで買える。買った肉で、今夜の品書きが決まる。等級は、見どころの<strong>いちばん悪いところ</strong>で決まる。ももとかたは、昨日の残りがある。</p><p class="rng">今夜の肉　<b>${kinds()}種</b>${rangePay(kinds()) ? `　ぜんぶで満足してもらえたら、品ぞろえの手当 <b>銀貨${rangePay(kinds())}枚</b>` : `　三種からは、品ぞろえの手当がつく`}</p><div class="lots">${LOTS.map((l, i) => { const on = buy.has(i), ng = !on && (buy.size >= MARKET.max || l.cost > left); return `<button data-l="${i}" class="lot ${on ? "on" : ""}" aria-pressed="${on}" ${ng && !aim ? "disabled" : ""}><img src="img/raw_${l.c}.webp" alt=""><b>${CUTS[l.c].name}</b><i>銀貨${l.cost}枚</i>${l.seen ? `<em class="${l.g}">${MARKET.name[l.g]}</em>` : ""}<dl>${l.look.map(q => `<dt>${q.n}</dt><dd ${q.hid && !l.seen ? 'class="x"' : ""}>${q.hid && !l.seen ? "（汚れて読めない）" : q.t}</dd>`).join("")}</dl></button>` }).join("")}</div><div class="row foot"><p>手持ち 銀貨${left}枚　買った数 ${buy.size}／${MARKET.max}</p><button id="k-spot" ${spot ? "" : "disabled"}>${aim ? "見てもらう肉を押す" : "キールに目利きを頼む（一回）"}</button><button id="k-back">やめる</button><button class="main" id="k-ok">これで開ける</button></div></div></div>`); $(".res").scrollTop = top; if (drawn++) $(".mkt").classList.add("still");
    over.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { const i = +b.dataset.l, l = LOTS[i]; if (aim) { aim = false; if (!l.seen) { l.seen = 1; spot = 0; say = KEEL.spot[l.g].replaceAll("{c}", CUTS[l.c].name); sound.play("stamp"); draw(); $(".res").scrollTop = 0; return } return draw() } buy.has(i) ? buy.delete(i) : buy.add(i); sound.play("pick"); draw() });
    $("#k-spot").onclick = () => { aim = !aim; draw() }; $("#k-back").onclick = title; $("#k-ok").onclick = () => done(sum);
  };
  const done = sum => {
    const L = [...buy].map(i => LOTS[i]), stock = Object.fromEntries(L.map(l => [l.c, l.g])), have = new Set([...MARKET.base, ...L.map(l => l.c)]), menu = DISHES.filter(d => have.has(d.cut)).map(d => d.id); prog.money -= sum; store.set("prog", prog); if (sum) sound.play("coin");
    const def = { ...base, menu, stock, order: menu.concat(menu.filter(m => stock[dishOf(m).cut])) }, go1 = () => prep(def, idx); if (!L.length) { show(`<div class="res"><div class="sheet mkt"><h2>仕入れ</h2>${keelSays(KEEL.none)}<div class="row"><button class="main" id="ok">店へもどる</button></div></div></div>`); return $("#ok").onclick = go1 }
    const w = L.some(l => l.g === "poor") ? "poor" : L.some(l => l.g === "good") ? "good" : "fair"; sound.play("stamp");
    show(`<div class="res"><div class="sheet mkt"><h2>買い付けた肉</h2><div class="lots got">${L.map(l => `<div class="lot"><img src="img/raw_${l.c}.webp" alt=""><b>${CUTS[l.c].name}</b><em class="${l.g}">${MARKET.name[l.g]}</em><p>${{ good: "かならず見事に切れて、心づけがつく", fair: "いつもどおり", poor: "切り口が落ちる。持ち物がかならず残っている" }[l.g]}</p></div>`).join("")}</div>${keelSays(pick(KEEL.got[w]))}<div class="row"><button class="main" id="ok">店へもどる</button></div></div></div>`); $("#ok").onclick = go1;
  };
  draw();
}
/* 閉店後のまかない。肉と添えものを選び、火を止める頃合いを見る */
function meal(n, back) {
  const at = Math.min(n, 9), known = prog.meals || [], M = { meat: null, side: null }, say = pick(KEEL.meal); let drawn = 0; World.moveTo("fire"); sound.place("kitchen");
  const draw = () => {
    const top = $(".res .ings") ? $(".res").scrollTop : 0, btn = (k, id, o) => `<button data-m="${k}" data-v="${id}" class="ing ${M[k] === id ? "on" : ""}" aria-pressed="${M[k] === id}" ${o.from > at ? "disabled" : ""}>${o.img ? `<img src="img/${o.img}.webp" alt="">` : ""}<b>${o.from > at ? "まだ店にない" : o.name}</b></button>`, key = M.meat && M.side && M.meat + "+" + M.side;
    show(`<div class="res"><div class="sheet mkt"><h2>まかない</h2>${keelSays(say)}<h3>余ったもの</h3><div class="ings">${Object.entries(MEAL.meat).map(([k, o]) => btn("meat", k, o)).join("")}</div><h3>合わせるもの</h3><div class="ings">${Object.entries(MEAL.side).map(([k, o]) => btn("side", k, o)).join("")}</div>${kfav().length ? `<p class="kf">キールの紙切れ：${kfav().map(f => MEAL.dish[f] + "（" + f.split("+").map((x, i) => (i ? MEAL.side : MEAL.meat)[x].name).join("と") + "）").join("、")}</p>` : ""}<p class="mk">${key ? known.includes(key) ? `「${MEAL.dish[key]}」になる` : "まだ作ったことのない組み合わせ" : "ひとつずつ選ぶ"}　<span>作った皿 ${known.length}／${Object.keys(MEAL.dish).length}</span></p><div class="row"><button id="m-back">今夜は作らない</button><button class="main" id="m-ok" ${key ? "" : "disabled"}>火にかける</button></div></div></div>`);
    if (drawn++) { $(".mkt").classList.add("still"); $(".res").scrollTop = top }
    over.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { M[b.dataset.m] = b.dataset.v; sound.play("pick"); draw() }); $("#m-back").onclick = back; $("#m-ok").onclick = () => cook(key);
  };
  const cook = key => {
    const z = .56 + Math.random() * .24, w = .11; let t = 0, last = performance.now(), end = false; sound.play("sizzle");
    show(`<div class="res"><div class="sheet mkt"><h2>火にかけた</h2><p>湯気が金の印に入ったところで、火を止める。</p><div class="simmer"><i></i><b style="left:${z * 100}%;width:${w * 100}%"></b></div><div class="row"><button class="main" id="m-stop">火を止める</button></div></div></div>`); const bar = $(".simmer i");
    const stop = () => { if (end) return; end = true; const p = t, q = p >= z && p <= z + w ? "good" : p > z + w + .06 ? "burnt" : p > z - .12 ? "ok" : "ok"; served(key, q) };
    const f = now => { if (end || !bar.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt * (.16 + .34 * t); bar.style.width = Math.min(1, t) * 100 + "%"; if (t >= 1) return stop(); requestAnimationFrame(f) }; requestAnimationFrame(f); $("#m-stop").onclick = stop;
  };
  const served = (key, q) => {
    const [a, b] = key.split("+"), fav = MEAL.fav.includes(key) && q === "good", name = MEAL.dish[key], fresh = !known.includes(key) && q !== "burnt", k = MEAL.side[b].buff, li = q === "burnt" ? KEEL.ate.burnt : fav ? KEEL.ate.fav : a === "none" ? KEEL.ate.none[b] : KEEL.ate[q]; if (fresh) known.push(key); prog.meals = known; prog.buff = q === "burnt" ? null : { k, v: q === "good" ? 1 : .5, name, help: fav }; store.set("prog", prog); if (S) S.ate = 1; sound.play(q === "burnt" ? "stamp" : "cloche");
    show(`<div class="res"><div class="sheet mkt"><h2>${q === "burnt" ? "炭" : name}</h2>${fresh ? `<p class="rec">はじめて作った皿　${known.length}／${Object.keys(MEAL.dish).length}</p>` : ""}${keelSays(pick(li))}${prog.buff ? `<div class="newjob gold"><b>次の夜に</b>${MEAL.buff[k]}${q === "good" ? "" : "（ききめは半分）"}${fav ? "。キールに頼める回数も、一回ふえる" : ""}</div>` : `<p class="miss">焦がしてしまった。次の夜に、いいことはなさそうだ</p>`}<div class="row"><button class="main" id="ok">皿を洗う</button></div></div></div>`); $("#ok").onclick = back;
  };
  draw();
}

/* ---------- 込み合う時刻 ---------- */
function stepRush() {
  const R = S.rush; if (S.dark) return; if (!R.warn) { R.warn = S.t + RUSH.wait; R.k = 0; R.nx = 0; R.id++; R.set[R.id] = { n: 0, ok: 0, all: Math.min(3, S.def.guests - S.come) }; sound.play("bell", .5); setTimeout(() => sound.play("bell", .5), 420); return toast(RUSH.warn, 4200) }
  if (S.t < R.warn) return; if (S.t >= R.nx && S.guests.filter(g => /come|wait/.test(g.st)).length < 3) { if (!R.k) toast(RUSH.come, 2600); enter(S.come++); S.guests.at(-1).rush = R.id; R.k++; R.nx = S.t + 2.4 }
  if (R.k >= R.set[R.id].all) { R.at.shift(); R.warn = 0; S.next = S.t + S.def.gap * 1.4 }
}
function rushSee(g) { const q = S.rush.set[g.rush], s = S; q.n++; if (/great|good/.test(g.rank)) q.ok++; if (q.n < q.all) return; if (q.ok === q.all) { S.pay += RUSH.pay; setTimeout(() => { if (S === s) { toast(RUSH.done.replaceAll("{n}", RUSH.pay), 3000); sound.play("great"); coin("＋" + RUSH.pay) } }, 2300) } }

/* ---------- 連夜営業 ---------- */
const CARD = id => RUN.cards.find(c => c.id === id), runRate = () => (prog.run?.cards || []).reduce((a, c) => a + CARD(c).rate, 0), hearts = n => `<span class="hp" aria-label="評判 ${n}／${RUN.hp}">${"<i></i>".repeat(Math.max(0, n))}${"<u></u>".repeat(Math.max(0, RUN.hp - n))}</span>`;
const pct100 = v => (v > 0 ? "＋" : v < 0 ? "−" : "±") + Math.abs(Math.round(v * 100)) + "％";
function runInfo() { const r = prog.run; return `<div class="newjob gold"><b>評判　${hearts(r.hp)}</b>客を一人怒らせるごとに、ひとつ減る。星三つの夜で、ひとつ戻る${r.cards.length ? `<br>取り決め：${r.cards.map(c => CARD(c).name).join("、")}（給料 ${pct100(runRate())}）` : ""}</div>` }
function runDef() {
  const r = prog.run, n = r.n, d = { ...FREE, name: `連夜営業　${n}日目`, run: 1, guests: Math.min(11, 5 + n), gap: Math.max(23, 34 - n * 1.5), patience: Math.max(145, 184 - n * 5), silent: n > 2 ? 1 : 0, picky: n > 1 ? 1 : 0, dark: 0, rush: n > 1 ? 1 : 0, dread: .15 + n * .05, lost: 0, note: n >= RUN.nights ? RUN.last : RUN.note };
  for (const c of r.cards) CARD(c).mod?.(d); return d;
}
function startRun() {
  clearNight(); S = null; running = false; game.classList.add("off"); World.setLevel(1); World.moveTo("reception"); sound.place("reception"); const r = prog.run ||= { n: 1, hp: RUN.hp, cards: [], sum: 0 }; store.set("prog", prog);
  show(`<div class="res"><div class="sheet mkt"><h2>連夜営業</h2>${keelSays(pick(KEEL.run))}<p>${RUN.text}</p>${runInfo()}${prog.runBest ? `<p class="rec">最長 ${prog.runBest.n}夜　稼ぎ 銀貨${prog.runBest.sum}枚</p>` : ""}<div class="row"><button id="k-back">やめる</button><button class="main" id="ok">${r.n}日目の仕入れへ</button></div></div></div>`); $("#k-back").onclick = title; $("#ok").onclick = () => market(runDef(), 101);
}
/* 夜と夜のあいだに、二枚から一枚を選ぶ */
function dealCards() {
  const r = prog.run, L = r.deal || (r.deal = shuffle(RUN.cards.filter(c => !r.cards.includes(c.id) && !(c.ease && r.hp >= RUN.hp))).slice(0, 2).map(c => c.id)); store.set("prog", prog); clearNight(); S = null; World.moveTo("reception"); sound.play("tear");
  show(`<div class="res"><div class="sheet mkt"><h2>明日からの取り決め</h2><p>どちらか一枚を選ぶ。選んだ札は、この連夜営業が終わるまで効く。</p><div class="deals">${L.map(id => { const c = CARD(id); return `<button data-c="${id}" class="deal ${c.ease ? "ease" : ""}"><b>${c.name}</b><span>${c.text}</span><i>給料 ${pct100(c.rate)}</i></button>` }).join("")}</div>${runInfo()}</div></div>`);
  over.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const c = CARD(b.dataset.c); r.cards.push(c.id); if (c.ease) r.hp = Math.min(RUN.hp, r.hp + 1); delete r.deal; store.set("prog", prog); sound.play("stamp"); market(runDef(), 101) });
}
function runEnd(rows, st, total) {
  const r = prog.run, rate = runRate(), bad = rows.filter(x => x.r === "bad").length, n = r.n; r.hp -= bad; if (st === 3 && r.hp > 0) r.hp = Math.min(RUN.hp, r.hp + 1); r.sum += total; const win = r.hp > 0 && n >= RUN.nights, over = win || r.hp <= 0, best = prog.runBest, kept = r.hp > 0 ? n : n - 1, rec = over && (!best || kept > best.n || kept === best.n && r.sum > best.sum);
  if (rec) prog.runBest = { n: kept, sum: r.sum }; if (win) prog.runWin = (prog.runWin || 0) + 1; if (over) prog.run = null; else r.n++; store.set("prog", prog);
  return { rate, over, html: `<div class="newjob gold"><b>${over ? (win ? "七夜をやりきった" : "看板をおろす") : "評判"}　${hearts(r.hp)}</b>${bad ? `怒らせた客 ${bad}人。` : "怒らせた客はいない。"}${over ? `${kept}夜つづいて、稼ぎは銀貨${r.sum}枚。${rec ? "これまででいちばん長い" : ""}` : `これまでの稼ぎ 銀貨${r.sum}枚`}</div>${over ? keelSays(pick(win ? KEEL.runWin : KEEL.runLose)) : ""}` };
}

/* ---------- 外伝「キールの夜」 ---------- */
const kfav = () => MEAL.fav.slice(0, (prog.knight || 0) >= 4 ? 4 : (prog.knight || 0) >= 2 ? 2 : 0);
/* キールの札を押すと、できること */
const kact = () => { const q = S?.kq; if (!q || q.off) return ""; if (q.bite) return World.room === "kitchen" ? "つまみ食いを止める" : "厨房へ"; if (q.cur?.id === "feed" && S.tray.some(i => i.kind === "dish")) return World.room === "kitchen" ? "皿をわたす" : ""; return "" };
let kqsig = "";
function kqui() {
  const e = $("#kq"), q = S?.kq; e.hidden = !q || S.fin || !!S.mode; if (!q) { kqsig = ""; return } const a = kact(), c = q.cur, t = q.bite ? "厨房で、なにか食べる音がする" : q.off ? (q.hot ? "キールが本気を出している" : "キールは寝ている") : c ? c.short + (c.n > 1 ? `　${q.got}／${c.n}` : "") : "次の注文を考えている"; const k = [t, a, q.mood].join("|");
  if (k !== kqsig) { kqsig = k; e.className = (a ? "act " : "") + (q.bite ? "bad" : q.hot ? "hot" : ""); e.innerHTML = `<img src="${KEEL_ART.face}" style="object-position:${KEEL_ART.at}" alt=""><span><em aria-label="機嫌 ${q.mood}／5">機嫌<s>${"<i></i>".repeat(q.mood)}${"<u></u>".repeat(5 - q.mood)}</s></em><b>${t}</b>${a ? `<strong>${a}</strong>` : ""}</span><q></q>` }
  e.lastChild.style.width = (q.bite ? q.bite.t / 9 : c ? Math.max(0, q.t / c.t) : 0) * 100 + "%";
}
const ksay = (t, ms = 3200) => keelMouth(t) || toast(`キール「${t}」`, ms);
function kmood(ok, line) { const q = S.kq; q.mood = clamp(q.mood + (ok ? 1 : -1), 0, 5); q.cur = null; q.gap = 10; sound.play(ok ? "great" : "growl", ok ? 1 : .3); ksay(line || pick(ok ? KNIGHT.ok : KNIGHT.ng)) }
function keelSee(rank) {
  const q = S.kq, c = q.cur; if (!c || q.off) return; const good = /great|good/.test(rank);
  if (c.id === "great" && rank === "great" || c.id === "quick" && rank !== "bad" || c.id === "run" && good) q.got++; else if (c.id === "run") q.got = 0; if (/great|quick|run/.test(c.id) && q.got >= c.n) setTimeout(() => { if (S?.kq === q && q.cur === c) kmood(true) }, 1300);
}
function stepKeel(dt, k) {
  const q = S.kq; kqui(); if (q.off || S.mode?.kind === "rage") return;
  if (S.gone >= 5 && !q.bite && !S.mode && !World.rig.path) { q.cur = null; q.off = 1; if (q.mood >= 3) { q.hot = 1; q.mood = Math.min(5, q.mood + 1); World.flash(.8); sound.play("sizzle"); kshout(KNIGHT.hot, KNIGHT.hotNote) } else kshout(KNIGHT.sleep, KNIGHT.sleepNote); return }
  /* つまみ食い：仕上げ前の皿を置いて、作業台を離れると始まる */
  const i = S.plates.findIndex(p => p?.g && p.kq > .3); if (q.bite) { const p = q.bite.p; if (!S.plates.includes(p)) q.bite = null; else if ((q.bite.t -= dt * k) <= 0) { p.kq *= .7; q.bite = null; q.bites++; q.eat = -20; sound.play("cutlery"); ksay(pick(KNIGHT.bite)) } }
  else if (i >= 0 && World.room !== "kitchen" && !S.mode && q.bites < 2) { if ((q.eat += dt * k) > 6) { q.bite = { p: S.plates[i], t: 9 }; q.eat = 0; sound.play("cutlery"); ksay(pick(KNIGHT.steal), 2400) } } else if (i < 0) q.eat = Math.min(q.eat, 0);
  if (q.cur) { q.t -= dt * k; if (q.cur.id === "fire") { q.got = Math.min(2, S.burners.filter(b => b && b.t >= 0).length); if (q.got >= 2) return kmood(true) } if (q.t <= 0) kmood(false) }
  else if (!q.bite && !S.mode && (q.gap -= dt * k) <= 0 && q.i < KNIGHT.ask.length && S.asked > 0) { q.cur = KNIGHT.ask[q.i++]; q.t = q.cur.t; q.got = 0; sound.play("bell", .18); ksay(q.cur.say, 4600) }
}
/* 大きな声：下の箱に、顔つきで出す */
async function kshout(t, note) { const s = S, box = $("#satan"); let skip; keelMouth(t); box.innerHTML = `<b>キール</b>${t}`; box.classList.remove("sa"); box.classList.add("on"); box.onclick = () => skip?.(); await Promise.race([wait(4600), new Promise(r => skip = r)]); box.classList.remove("on"); if (S === s && note) toast(note, 3000) }
$("#kq").onclick = () => {
  const q = S?.kq, a = kact(); if (!running || !a || S.mode || World.rig.path) return; if (a === "厨房へ") return go("kitchen");
  if (q.bite) { q.bite = null; q.bites++; q.eat = -20; sound.play("bang"); World.rig.shake = .4; return ksay(pick(KNIGHT.caught)) }
  const D = S.tray.filter(i => i.kind === "dish"), it = D.find(i => i.id === S.sel) || D[0]; S.tray = S.tray.filter(x => x !== it); S.sel = S.tray[0]?.id ?? null; sound.play("plate"); kmood(true, pick(KNIGHT.fed));
};

/* ---------- 常連帳 ---------- */
const regOf = k => (prog.reg = prog.reg || {})[k] || { p: 0, n: 0 }, regLv = k => REG.need.filter(n => regOf(k).p >= n).length;
/* 来た客が顔なじみなら、好きな皿を選びやすくする */
function regular(g, k) {
  if (g.kind === "vip") return; g.reg = k; g.lv = regLv(k); const f = REG[k].fav; if (g.kind || !g.lv || !S.def.menu.includes(f)) return;
  if (g.dish.id === f || Math.random() < REG.often[g.lv]) { g.dish = dishOf(f); if (g.lv > 1 && Math.random() < REG.usual) g.usual = g.hide = true }
}
/* 帰るときに、札へ書き足す */
function known(g) {
  if (!g.reg) return; const k = g.reg, r = { ...regOf(k) }, a = regLv(k), R = REG[k]; r.n++; r.p = Math.max(0, r.p + ({ great: 2, good: 1, bad: -1 }[g.one || g.rank] || 0) + (g.won || 0)); prog.reg[k] = r; store.set("prog", prog); const b = regLv(k), t = g.rank === "bad" ? 0 : g.usual ? REG.usualTip : g.lv && g.dish.id === R.fav ? REG.tip : 0; g.tip = (g.tip || 0) + t;
  if (b > a) { (S.wrote = S.wrote || []).push([k, b]); setTimeout(() => { if (S) { sound.play("write"); toast(`常連帳に、${R.name}のことを書き足した`, 2600) } }, 2600) } else if (g.usual && t) setTimeout(() => S && toast(`「いつもの」が当たった。心づけ 銀貨${t}枚`, 2200), 2200);
}
const regKeys = () => [...FIG_KEYS, ...(prog.wax ? ["wax"] : []), ...(prog.suva ? ["suva"] : []), ...(prog.lap ? ["lap"] : []), ...(prog.sir ? ["sir"] : []), ...(prog.kara ? ["kara"] : [])];
const inkFig = k => FIG[k].face ? `<img class="fc" src="${FIG[k].face}" alt="">` : figure(k, true).replace('width="512" height="768" viewBox="0 0 400 600"', `viewBox="20 ${{ small: 185, wide: 122 }[k] || 0} 360 415" aria-hidden="true"`).replace("#fff", "#2a120c");
function regCard(k) {
  const R = REG[k], r = regOf(k), l = regLv(k); return `<div class="rc ${r.n ? "" : "no"}">${inkFig(k)}<div><b>${r.n ? R.name : "まだ来ていない"}</b><span class="st" aria-label="なじみ${l}">${[1, 2, 3].map(i => `<i class="${i <= l ? "on" : ""}"></i>`).join("")}</span>${r.n ? `<em>${r.n}回目</em>${TEMPER[k] ? `<p class="tmp">${TEMPER[k].say}</p>` : ""}` : ""}${R.note.slice(0, l).map((t, i) => `<p>${i ? "" : `<u>${dishOf(R.fav).name}</u>`}${t}</p>`).join("")}${k === "wax" && prog.wax?.away ? `<p class="dim">しばらく来ていない</p>` : ""}${Object.entries(NAMED).filter(([id, N]) => N.to === k && N.hint && prog.nm?.[id]?.heard && !prog.nm[id].done).map(([, N]) => `<p class="told">「${N.hint}」</p>`).join("")}${Object.entries(NAMED).filter(([id, N]) => N.to === k && prog.nm?.[id]?.done).map(([, N]) => `<p>${N.after}</p>`).join("")}${r.n && l < 3 ? `<p class="dim">${l ? "つづきはまだ書けない" : "好みはまだわからない"}</p>` : ""}${bondNote(k)}</div></div>`;
}
/* 「いつもの」の伝票を押したとき、その客の札を出す */
function peek(g) {
  if (!g?.usual && !g?.enc || !g.hide || S.mode) return false; const box = document.createElement("div"); box.className = "choose peek"; box.innerHTML = regCard(g.reg) + `<button class="no" data-k="x"><b>閉じる</b></button>`; game.append(box); S.mode = { kind: "pick", lock: true, tip: g.enc ? `${REG[g.reg].name}の、おかわりは？` : `${SEAT[g.seat]}の客の「いつもの」は？`, el: box }; sound.play("tear"); $("#toast").classList.remove("on"); box.onclick = () => { endMode(true); sound.play("pick") }; return true;
}

/* ---------- カンデラ ---------- */
/* 座っているあいだ、その卓のろうそくを消しておく */
function snuff(n) {
  const t = World.TB[n], p = t && W("dining", t[0], t[1], .8); World.flames.forEach(f => {
    if (f.snuf) { f.snuf = 0; if (S.dark) f.out = true; else f.on = true }
    if (p && f.kind === "candle" && f.r === "dining" && f.on && Math.hypot(f.p.x - p.x, f.p.z - p.z) < .6) { f.on = false; f.snuf = 1; for (let i = 0; i < 4; i++) World.puff(f.p.clone(), { c: 0xcfc4b8, a: .3, z: .03, g: .16, l: 1.8 }) } });
}
const waxOpen = (g, on) => { if (g.sh.dead) return; World.morph(g.sh, on ? "waxo" : "wax"); if (on && g.st === "eat") g.sh.act?.("eat", 1.9); sound.play(on ? "tear" : "drop"); const p = gv(g).clone().add(V(0, g.sh.headY(), 0)); for (let i = 0; i < 6; i++) World.puff(p.clone().add(V((Math.random() - .5) * .3, -.1, .05)), { c: 0xe8d8b4, a: .3, z: .06, g: .25, l: 1.2 }) };
function meetWax(g) {
  const s = S, back = alone(g); if (g.sh.pup) g.sh.pup.hold = 1; tale({ room: "reception", near: 1, lines: WAX.first, act: k => waxOpen(g, k === "open") }, () => {
    if (S !== s) return; back(); World.morph(g.sh, "wax"); if (g.sh.pup) g.sh.pup.hold = 0; game.classList.remove("off"); g.first = false; prog.wax = { n: 0, hot: 0 }; store.set("prog", prog); P.ice.visible = P.iced.visible = true; fit(); sig = ""; running = true; seatGuest(g) });
}
/* はじめての会話：ほかの客にはいったん隠れてもらい、話す相手を真ん中に立たせる */
function alone(g) {
  const L = [...S.guests.filter(o => o !== g).map(o => o.sh), S.lost?.sh].filter(h => h && h.r === "reception"); L.forEach(h => h.hid = 1); g.wk = (g.wk || 0) + 1; g.q = null; g.sh.G.position.copy(W("reception", 0, -3.4, 0)); g.sh.warp = 1; g.sh.vis = 1; g.sh.fr = 0; return () => L.forEach(h => { h.hid = 0; h.u.uIn.value = 0 });
}
/* はじめて来たとき。しぐさは puppet.js の骨が動かす */
function meetSuva(g, K = "suva", D = SUVA) {
  const s = S, p = g.sh.pup, back = alone(g); let n = 0; tale({ room: "reception", near: 1, lines: D.first, act: k => g.sh.act(k, 3.2), talk: (who, t) => { if (who === K) g.sh.feel(t); const k = ++n; p.say = who === K; setTimeout(() => { if (k === n) p.say = 0 }, 400 + t.length * 85) } }, () => {
    if (S !== s) return; back(); n++; p.say = 0; game.classList.remove("off"); g.first = false; prog[K] = { n: 1, d: g.dish.id }; store.set("prog", prog); sig = ""; running = true; seatGuest(g) });
}
/* ラプラス：注文とちがう皿は、怒らずに返してくる。皿は手もとにもどり、本人は待ちつづける */
async function lapBack(g, it, why, s) {
  await wait(500); if (S !== s) return; g.sh.act("ask", 3.4); await wait(500); if (S !== s) return; say(g, why === "thing" ? LAP.thing : it.back === g.id ? LAP.twice : pick(LAP.wrong).replaceAll("{d}", callOf(g.dish)), 4.4); await wait(3000); if (S !== s) return;
  const d = g.dg; g.dg = null; if (d) tween(.45, k => World.fade(d, k)).then(() => d.removeFromParent()); it.back = g.id; it.okd = 0; S.tray.push(it); S.sel = it.id; g.pen += LAP.pen; g.st = "hold"; endMode(true); sound.play("plate"); toast(LAP.back, 2600); sig = "";
}
/* 食べ終わると、つぎの客の注文を言い当てる（S.sure＝言い当てた客の番。その客は、かならずそれを頼む）。二度目に満足した夜は、横を向いているわけも話す */
async function lapSee(g, why, s) {
  const ok = () => S === s && !g.sh.dead && g.st === "eat"; prog.lap = { ...prog.lap, n: (prog.lap?.n || 0) + (why ? 0 : 1) }; store.set("prog", prog); if (why) return; g.until = S.t + 30; await wait(3200); if (!ok()) return;
  if (!prog.lap.side && prog.lap.n > 2) { prog.lap.side = 1; store.set("prog", prog); g.sh.act("shy", 5.4); say(g, LAP.side, 6); await wait(6200); if (!ok()) return }
  const i = S.come, any = i < S.def.guests, sp = any && (S.kinds[i] === "vip" || S.named?.at === i || i === S.waxAt || i === S.suvaAt || i === S.sirAt || i === S.karaAt); g.sh.act("think", 4); await wait(700); if (!ok()) return;
  if (any && !sp) { const d = callOf(dishOf(S.menu[i])); if (S.come === i) S.sure = i; say(g, pick(LAP.see).replaceAll("{d}", d), 4.6); toast(LAP.seen.replaceAll("{d}", d), 5200) } else say(g, any ? LAP.odd : LAP.last, 4.4); g.until = S.t + 5;
}
/* 二度目からのきげんのいい夜、食べ終わったあとに、昔なにがあったかを紙に書いて見せてくれる（一度だけ。押すとつぎの紙） */
async function sirTell(g, s) {
  const q = prog.sir = { ...prog.sir, n: (prog.sir?.n || 0) + 1 }; store.set("prog", prog); if (q.told || q.n < 3 || g.rank === "okay") return; g.until = S.t + 99; await wait(3000); if (S !== s || g.sh.dead) return; if (S.mode || World.room !== "dining" || World.rig.path) { g.until = S.t + 1.5; return }
  sound.scene("sir"); q.told = 1; prog.sir = q; store.set("prog", prog); g.say = null; g.sh.act("show", 60); g.sh.feel("カテッラ"); let i = 0; const box = document.createElement("div"); box.className = "choose memos tell"; const put = () => { box.innerHTML = `<button class="sheetp" aria-label="つぎの紙"><p>${SIR.tell[i]}</p><small>${i + 1} / ${SIR.tell.length}</small></button>`; sound.play("tear") }; game.append(box); S.mode = { kind: "pick", lock: true, tip: "シリウクスが紙に書いてくれている", el: box }; put();
  await new Promise(r => box.onclick = () => ++i < SIR.tell.length ? put() : r()); if (S !== s) return; endMode(true); g.sh.act("look", 2); await talk(SIR.after); sound.scene(null); if (S === s) g.until = S.t + 1.5;
}
/* 自分の曲がある客。はじめての会話と、声をかけているあいだに鳴る。ベルゼブブは、サタンのいない物語の場面で鳴る */
const TUNED = ["wax", "suva", "lap", "sir", "kara", "beel"];
/* カラミキスが店にいるあいだは、あたたかい */
const warmOn = () => !!S?.guests.some(g => g.kara && !g.sh.dead && /^(ask|hold|eat)$/.test(g.st));
const iceDone = () => S.ice.find(e => e.t <= 0), iceGuest = () => holds().find(g => g.cold && matchDish(g) && !okDish(g));
const iceText = () => { const d = iceDone(), e = S.ice[0]; return d ? `取り出す<small>${dishFor(d.it).name}</small>` : e ? `冷えるまで ${Math.ceil(Math.min(...S.ice.map(e => e.t)))}` : "冷蔵庫" }, iceNeed = () => !!iceDone() || S.ice.length < WAX.slots && !!iceGuest();
async function chill() {
  if (S.mode || S.dark) return; const s = S, out = iceDone(), D = S.tray.filter(i => i.kind === "dish" && !isCold(i)); if (out && S.tray.length >= cap()) return toast("両手がふさがっている。先に運ぼう");
  if (!out && !D.length) return toast(S.ice.length ? "まだ、冷えていない" : "冷やすのはできあがった皿"); if (!out && S.ice.length >= WAX.slots) return toast("冷蔵庫はいっぱい");
  const g = iceGuest(), it = out ? out.it : g ? matchDish(g) : D.find(i => i.id === S.sel) || D[0], m = S.mode = { kind: "ice", lock: true, tip: "" }, ok = () => S === s && S.mode === m; sound.play("pick"); sound.place("kitchen"); await World.moveTo("ice"); if (!ok()) return;
  const door = (a, b) => tween(.4, k => P.iced.rotation.y = ICER - lerp(a, b, k)); sound.play("creak"); await door(0, 1.95); const pl = plateOf(it, "kitchen"); dress3(pl, it); pl.scale.setScalar(.56); m.ex = [pl]; World.scene().add(pl); const IN = W("kitchen", ICE[0], ICE[1] - .02, 1.014), HAND = W("kitchen", ICE[0] + .2, ICE[1] - .72, 1.16);
  for (let i = 0; i < 7; i++) World.puff(IN.clone().add(V((Math.random() - .5) * .2, .05, .16)), { c: 0xcfe0e6, a: .28, z: .07, g: .22, vy: -.1, l: 1.6 }); if (out) { s.ice = s.ice.filter(e => e !== out); it.cold = 1; pl.position.copy(IN); await glide(pl, HAND, .5) } else { s.tray = s.tray.filter(i => i !== it); s.ice.push({ it, t: WAX.chill }); pl.position.copy(HAND); await glide(pl, IN, .5) }
  pl.removeFromParent(); if (S !== s) return; if (out) s.tray.push(it); s.sel = out ? it.id : s.tray[0]?.id ?? null; await door(1.95, 0); sound.play("drop"); if (!ok()) return; endMode(true); World.moveTo("plate"); if (out) toast(`${dishFor(it).name}　よく冷えている`); else if (prog.wax && !prog.wax.keel) { prog.wax.keel = 1; store.set("prog", prog); kshout(WAX.keel, `冷えるまで、${WAX.chill}秒くらい`) } else toast("冷えるまで、少し待つ");
}
/* 来なくなった席に残ったもの */
function relic(n) {
  const [x, y] = World.TB[n], G = new T.Group(), put = (geo, c, px, py, z, s) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c })); m.position.set(px, z, py); if (s) m.scale.set(...s); World.lite(m, "dining"); G.add(m) }, B = new T.SphereGeometry(1, 20, 10), C = new T.CylinderGeometry(.016, .016, .004, 20);
  [[0, 0, .062, .008], [.05, .02, .036, .007], [-.045, .03, .03, .006], [.02, -.05, .026, .006], [.1, .05, .014, .006], [-.09, -.02, .012, .006], [.075, -.06, .01, .005]].forEach(([a, b, r, h], i) => { put(B, 0x8a5a1e, a, b, 0, [r * 1.06, h * .7, r * 1.02]); put(B, i % 2 ? 0xf2c978 : 0xffdf9c, a, b, .003, [r, h, r * .94]) });
  for (let i = 0; i < 6; i++) put(C, i % 2 ? 0xd9d2c4 : 0xa8a196, .19 + Math.sin(i * 2) * .002, .02, .003 + i * .0042); [[.23, .05], [.16, .065], [.225, -.015], [.15, -.02]].forEach(([a, b], i) => { put(C, 0x4a4238, a, b, .002, [1.08, 1, 1.08]); put(C, i % 2 ? 0xd9d2c4 : 0xc6bfb1, a, b, .0045) });
  G.position.copy(W("dining", x - .04, y + World.SETY - .02, .757)); World.scene().add(G); S.dirty[n] = [G]; S.dirty[n].relic = 1;
}
async function seeRelic(n, d) {
  const s = S; sound.play("pick"); await go("table" + n); if (S !== s) return; prog.wax.relic = 0; store.set("prog", prog); await wait(500); await talk(WAX.relic.map(t => ["主人公", t])); if (S !== s) return;
  S.pay += WAX.coins; coin("＋" + WAX.coins); sound.play("coin"); d.forEach(o => o.removeFromParent()); s.dirty[n] = null; World.moveTo("dining");
}
/* 怒らない。熱いと、溶けて、あやまる */
async function waxEat(g, it, why, s) {
  const hot = !isCold(it), w = prog.wax ||= { n: 0, hot: 0 }, tired = hot && (w.row || 0) + 1 >= WAX.limit, L = tired ? WAX.gone : hot ? pick(WAX.hot) : [why ? pick(WAX.off) : w.back ? WAX.thanks : pick(WAX.cold)]; w.row = hot && !tired ? (w.row || 0) + 1 : 0; w.back = 0; if (tired) { w.away = WAX.away; w.relic = 1 } w.n++; w.last = hot ? "hot" : "cold"; if (hot) { w.hot++; g.mess = -1 } g.tip = 0;
  if (it.p?.nm && S.named) { nmOf(it.p.nm).log.push("wax"); S.named.st = "gone"; S.named.end = "カンデラに出した。……違う人だったみたいだ。同じ名の札は、また届く" }
  if (hot) { g.score = Math.min(g.score, 45); g.rank = "okay"; sound.play("sizzle"); g.sh.act?.("melt", tired ? 9 : 5); const p = gv(g).clone().add(V(0, g.sh.headY() * .92, .04)); for (let i = 0; i < 14; i++) setTimeout(() => S === s && World.bit(p.clone().add(V((Math.random() - .5) * .16, -Math.random() * .1, 0)), V(0, -.05, .05), { c: 0xe8d8b4, s: .012, y: .76, l: 2.6 }), i * 130) } else if (why) { g.score = Math.min(g.score, 40); g.rank = "okay" } else { g.tip = WAX.tip; if (g.score >= 60) g.rank = "great" }
  for (const [i, t] of L.entries()) { say(g, t, 3.4); if (i === 0) await wait(hot ? 2300 : 1300); else await wait(tired ? 3000 : 1500); if (S !== s) return }
  store.set("prog", prog); if (!hot || why) { waxOpen(g, true); await wait(1900); if (S !== s) return; waxOpen(g, false) } g.sh.big = 1; endMode(true); if (hot) toast("卓にロウのしずくが落ちている", 2800); g.until = S.t + 2.6;
}

/* ---------- 名のついた札 ----------
   堕ちた人と、天使族。届いた肉がだれだったのかを読んで、だれに出すかを決める */
const nmOf = id => (prog.nm ||= {})[id] ||= { n: 0, log: [] };
function pickNamed(def, idx) {
  S.named = null; if (def.keel || def.ball || idx < NM.from || !job("taste") || Math.random() > (def.run ? NM.chance / 2 : NM.chance)) return;
  const L = Object.entries(NAMED).filter(([id, N]) => !nmOf(id).done && def.menu.includes(N.to ? REG[N.to].fav : N.dish)); if (!L.length) return;
  const least = Math.min(...L.map(([id]) => nmOf(id).n)), [id, N] = pick(L.filter(([id]) => nmOf(id).n === least)), free = S.kinds.map((k, i) => [k, i]).filter(([k, i]) => k === "" && ![S.waxAt, S.suvaAt, S.lapAt, S.sirAt, S.karaAt, S.pAt].includes(i) && i >= Math.floor(def.guests * .35)).map(x => x[1]), at = free.length ? pick(free) : def.guests - (S.pAt === def.guests - 1 ? 2 : 1), m = nmOf(id);
  S.named = { id, cut: N.cut, to: N.to || pick(FIG_KEYS), dish: N.to ? REG[N.to].fav : N.dish, at, st: "hang", isNew: !m.n }; m.n++; store.set("prog", prog);
}
const pickBox = (cls, tip, html, f) => { const box = document.createElement("div"); box.className = "choose " + cls; box.innerHTML = html; game.append(box); S.mode = { kind: "pick", lock: true, tip, el: box }; box.onclick = e => { const b = e.target.closest("button"); if (b && !b.disabled) f(b.dataset.k) } };
/* 解体所で札を手に取ったとき */
function namedTag(c) {
  const q = S.named, N = NAMED[q.id]; sound.play("tear"); pickBox("lost", `「${N.name}」　${N.tag}`, `<button data-k="cut"><b>切り分ける</b><small>だれに出すかはあとで決める</small></button><button data-k="keel" ${q.asked ? "disabled" : ""}><b>キールに聞く</b><small>${q.asked ? "もう教えてくれない" : "なにか、知っているかもしれない"}</small></button><button data-k="tell"><b>${master()}に渡す</b><small>名前を消してもらう。銀貨${NM.pay}枚</small></button><button class="no" data-k="x"><b>もどす</b></button>`, k => {
    endMode(true); if (k === "x") return sound.play("pick"); if (k === "cut") return startCut(c, { ...N.p, nm: q.id }, N.tag); if (k === "keel") { q.asked = 1; sound.play("pick"); return kshout(N.keel, "名札はまだ掛かっている") }
    const bz = master() !== "サタン"; q.st = "gone"; q.end = NM.toldEnd.replaceAll("{m}", master()); S.bonus = (S.bonus || 0) + NM.pay; nmOf(q.id).log.push("master"); store.set("prog", prog); sound.play("satan"); coin("＋" + NM.pay); mshout(bz ? NM.beel : N.angel ? NM.satanAngel : NM.satan);
  });
}
const mshout = L => talk(L.map(t => [master(), t]));
async function talk(L) { const s = S, box = $("#satan"); let skip; for (const [w, t] of L) { box.innerHTML = `<b>${w === "主人公" ? "パウィ" : w}</b>${t}`; box.classList.toggle("sa", w === "サタン"); box.classList.add("on"); box.onclick = () => skip?.(); await Promise.race([wait(3400), new Promise(r => skip = r)]); if (S !== s) break } box.classList.remove("on") }
/* 出す前に、たしかめる */
function askNamed(g, it) { if (S.mode) return; const N = NAMED[it.p.nm], nm = g.vip ? g.vip.name : REG[g.reg].name; sound.play("tear"); pickBox("lost two", `この皿は「${N.name}」`, `<button data-k="y"><b>${nm}に出す</b><small>${SEAT[g.seat]}</small></button><button class="no" data-k="x"><b>やめる</b></button>`, k => { endMode(true); if (k !== "y") return sound.play("pick"); it.okd = 1; bring(g, it) }) }
/* だれに出したかで、話が変わる */
async function tellNamed(g, it, lid, s) {
  const id = it.p.nm, N = NAMED[id], m = nmOf(id), key = g.who === "beel" ? "beel" : g.vip ? "vip" : g.reg, right = N.to ? key === N.to : !!N.each[key], L = right ? (N.to ? N.say : g.kind === "silent" ? MUTE.angel : [N.each[key]]) : [pick(ln(g, N.angel ? "angel" : "fall"))], nm = g.vip ? g.vip.name : REG[g.reg].name;
  if (right && N.cover) g.not = "客が皿を見ている";   // 食べずに蓋をしてもらう客
  g.sh.mo = right && N.cover ? 0 : .5; if (!(right && N.cover)) sound.play("cutlery"); if (right) { World.setLevel(.5); await wait(900) } for (const t of L) { if (S !== s) return; say(g, t, 3.6); sound.play("write"); await wait(right ? 3300 : 1200) } if (S !== s) return;
  if (right && N.cover) { g.not = "皿に蓋をした"; lid.traverse(o => { if (o.isMesh) o.visible = true }); const a = lid.position.clone(), z = lid.rotation.z; tween(.8, k => { lid.position.set(a.x * (1 - k), a.y + (.005 - a.y) * k, a.z * (1 - k)); lid.rotation.z = z * (1 - k) }); await wait(900); if (S !== s) return; sound.play("cloche"); await wait(700) }
  if (g.vip && !g.more && S === s && CLUES[S.vip.clue]) { say(g, CLUES[S.vip.clue].say, 5); await wait(4600) }
  if (S !== s) return; World.setLevel(S.dark ? .045 + S.dark.lit * .13 : 1); g.sh.mo = 0; m.log.push(key); if (right) { m.done = key; g.rank = "great"; g.score = Math.max(g.score, 90); if (!g.vip) g.tip = NM.tip } S.named && (S.named.st = "gone", S.named.end = right ? `${nm}に出した。「${L.at(-1)}」` : `${nm}に出した。……違う人だったみたいだ。同じ名の札は、また届く`); store.set("prog", prog); endMode(true); if (right) { sound.play("great"); setTimeout(() => S === s && toast("常連帳の、札の控えに書き足した", 2600), 1200) } g.until = S.t + 2.4;
}
/* 常連帳のうしろの、札の控え */
function nmBook() {
  const L = Object.entries(NAMED).filter(([id]) => prog.nm?.[id]?.n); if (!L.length) return ""; const nm = k => k === "beel" ? "ベルゼブブ" : k === "vip" ? "特別な客" : k === "master" || k === "kuyo" ? "店主" : REG[k].name;
  return `<h3>札の控え　${L.filter(([id]) => prog.nm[id].done).length}／${Object.keys(NAMED).length}</h3><p>名前の書かれた札と、だれに出したか。</p><div class="nms">${L.map(([id, N]) => { const m = prog.nm[id]; return `<div class="nmc ${m.done ? "ok" : ""}"><b>${N.name}</b><span>${N.tag}</span>${m.done ? `<p><u>${nm(m.done)}</u>${(N.to ? N.say : [N.each[m.done]]).join("<br>")}</p>` : m.log.length ? `<p class="dim">${[...new Set(m.log.map(nm))].join("、")}に渡した。違ったようだ</p>` : `<p class="dim">まだだれにも出していない</p>`}</div>` }).join("")}</div>`;
}

/* ---------- 迷い込んだ人間 ---------- */
const master = () => S?.def.boss === "beel" || S?.night >= 99 && prog.cleared ? "ベルゼブブ" : "サタン";
/* 前の夜に助けた人からの置き手紙。一度だけ */
function letter() { const k = prog.letter; if (!k) return ""; prog.letter = null; prog.money += LOST.gift; store.set("prog", prog); return `<div class="newjob gold"><b>置き手紙</b>${LOST.letter[k]}<br>銀貨${LOST.gift}枚が、包んであった。</div>` }
const lostSay = (s, d = 3) => { if (S?.lost) { S.lost.say = s; S.lost.sayT = S.t + d } };
function lostOver(end) { const q = S.lost; if (!q || q.st === "gone") return; q.st = "gone"; q.end = end; q.fear = 0; q.say = null; q.sh.vis = 0; World.watch = null; setTimeout(() => q.sh.dispose(), 1500); const L = prog.lost = prog.lost || {}; L[end] = (L[end] || 0) + 1; if (/free|hide/.test(end)) prog.letter = end; store.set("prog", prog) }
function stepLost(dt, k) {
  let q = S.lost; if (q?.say && q.sayT < S.t) q.say = null; if (S.mode || S.dark) return;
  if (!q) { if (S.lostOn == null) S.lostOn = S.night < 90 || S.def.run ? !!S.def.lost : Math.random() < LOST.chance; if (!S.lostOn || S.asked < 2 || S.guests.some(g => /come|walk/.test(g.st)) || S.come >= S.def.guests && !S.guests.length) return;
    q = S.lost = { sh: World.shade("human", "reception"), st: "come", t: 0, n: 0, next: 9 }; q.sh.u.uEc.value.set(.13, .11, .10); q.sh.G.position.copy(W("reception", .3, -5.05, 0)); q.sh.vis = 1; sound.play("creak"); toast(LOST.come, 3400); warp(q, "reception", .88, -2.8, 0).then(ok => { if (ok && q.st === "come") { q.st = "wait"; lostSay(pick(LOST.first), 4) } }); return }
  q.t += dt * k; q.sh.big = q.fear ? 1 + .012 * Math.sin(now * 38) : 1;
  if (q.st === "wait") { if (q.t > 28 && !q.nag) { q.nag = 1; lostSay(pick(LOST.nag)); if (World.room !== "reception") toast("受付で、だれかが呼んでいる") } if (q.t > LOST.wait) return caught() }
  if (q.st === "hide") {
    if (q.fear) { q.fear += dt * k; if (q.fear > 17) return caught() } else if ((q.next -= dt * k) < 0) { q.fear = .01; sound.play("cutlery"); lostSay(pick(LOST.shake), 2.6); if (World.room !== "dining") toast(`${SEAT[q.seat]}の人間が震えている`) }
  }
}
/* 声をかけて、どうするか選ぶ */
function meetLost() {
  if (S.mode) return; const q = S.lost, m = master(), full = freeSeat() == null, box = document.createElement("div"); q.say = null; sound.play("pick"); box.className = "choose lost"; box.innerHTML = Object.entries(LOST.pick).map(([k, [t, d]]) => `<button data-k="${k}" ${k === "hide" && full ? "disabled" : ""}><b>${t.replaceAll("{m}", m)}</b><small>${k === "hide" && full ? "いまは席が空いていない" : d}</small></button>`).join("") + `<button class="no" data-k="x"><b>もどる</b></button>`;
  game.append(box); S.mode = { kind: "pick", lock: true, tip: `${LOST.me}どうする？`, el: box };
  box.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; const k = b.dataset.k; endMode(true); if (k === "x") return sound.play("pick"); ({ free: startSneak, hide: hideLost, meat: lostMeat, tell: () => lostMaster("tell") })[k]() };
}
/* 帰す：押しているあいだ扉へ進む。壁の目が開いたら止まる */
const SNEAK = [[.88, -2.8], [.8, -3.7], [.45, -4.5], [0, -5.2]];
async function startSneak() {
  const m = S.mode = { kind: "sneak", lock: true, tip: "", p: 0, seen: 0, eye: 0, t: 1.6 }; World.watch = 0; await World.moveTo("reception"); if (S?.mode !== m) return; m.lock = false; const b = document.createElement("div"); b.className = "pourbar sneak"; b.innerHTML = "<i></i><u></u><u></u><u></u>"; game.append(b); m.bar = b; m.tip = "押しているあいだ、扉へ進む。目が開いたら、はなす";
}
function stepSneak(m, dt) {
  if (m.lock || m.end) return; const q = S.lost, G = q.sh.G; m.t -= dt;
  if (m.t < 0) { m.eye = (m.eye + 1) % 3; m.hit = 0; m.t = m.eye === 0 ? 1.5 + Math.random() * 1.7 : m.eye === 1 ? .6 : 1.2 + Math.random() * 1.1; if (m.eye === 1) sound.play("shadow"); m.op = 0 }   // 閉じている → うす目 → 開いている
  World.watch = [0, .3, 1][m.eye]; m.op += dt; m.wk = !!m.down; m.bar.classList.toggle("open", m.eye === 2); m.bar.classList.toggle("half", m.eye === 1);
  if (m.wk) { m.p = Math.min(1, m.p + dt / 9); if ((m.st = (m.st || 0) - dt) < 0) { m.st = .5; sound.play("step") } }
  if (m.eye === 2 && m.wk && m.op > .28 && !m.hit) { m.hit = 1; m.seen++; m.p = Math.max(0, m.p - .24); m.down = false; World.flash(.7); sound.play("growl", .5); m.bar.children[m.seen]?.classList.add("on"); toast(m.seen < 3 ? "見られた" : "見つかった", 1000) }
  m.bar.firstChild.style.width = m.p * 100 + "%"; const s = m.p * (SNEAK.length - 1), i = Math.min(SNEAK.length - 2, Math.floor(s)), f = s - i, a = SNEAK[i], b = SNEAK[i + 1]; G.position.copy(W("reception", lerp(a[0], b[0], f), lerp(a[1], b[1], f), m.wk ? Math.abs(Math.sin(m.p * 60)) * .03 : 0));
  if (m.seen >= 3) { m.end = true; World.watch = 1; setTimeout(() => { if (S?.mode === m) { m.bar.remove(); endMode(true); caught() } }, 700); return }
  if (m.p >= 1) { m.end = true; World.watch = 0; m.tip = ""; lostSay(LOST.bye.free, 2.4); sound.play("creak"); setTimeout(() => { if (S?.mode !== m) return; m.bar.remove(); lostOver("free"); endMode(true); sound.play("bell", .16); toast("扉の外へ帰した", 2200) }, 2300) }
}
/* 客のふりをさせる */
async function hideLost() {
  const q = S.lost, n = freeSeat(), [x, y] = World.TB[n]; q.seat = n; q.st = "walk"; toast("空いた席へそっと連れていく"); const ok = await warp(q, "dining", x, y + .84, 1);
  if (!ok || q.st !== "walk") return; q.sh.seat = 1; q.st = "hide"; q.next = 7; q.sh.G.position.y = lift(q.sh);
}
function soothe() {
  const q = S.lost; if (!q.fear || S.mode) return; q.fear = 0; q.next = 11 + Math.random() * 7; sound.play("cloche"); toast(LOST.calm_[q.n++ % LOST.calm_.length], 2400); if (q.n < LOST.calm) return lostSay("……はい。", 1.6);
  setTimeout(() => { if (S?.lost !== q || q.st !== "hide") return; q.st = "leave"; lostSay(LOST.bye.hide, 3); setTimeout(() => { if (S?.lost !== q || q.st !== "leave") return; warp(q, "reception", .3, -3.6, 0).then(ok => { if (!ok || S?.lost !== q) return; q.seat = null; lostOver("hide"); sound.play("bell", .16); toast("人間が自分の足で出ていった", 2400) }) }, 2600) }, 2500);
}
/* 解体所へ：見せるのは、閉まる扉だけ */
async function lostMeat() {
  const q = S.lost, s = S, m = S.mode = { kind: "rage", lock: true, tip: "" }; lostSay("あ、ありがとうございます。出口、そっちなんですか？", 2.6); await wait(2500); if (S !== s || S.mode !== m) return; lostOver("meat"); await World.moveTo("butchery"); if (S !== s) return; World.setLevel(.12); World.peep = 1; sound.play("creak"); await wait(900); sound.play("bang"); World.rig.shake = 1; await wait(1500); if (S !== s || S.mode !== m) return; World.setLevel(1); s.fresh = LOST.fresh; s.mode = null; sound.play("chain"); toast("……つぎの三つはかならず見事に切れる", 2800);
}
const caught = () => lostMaster("found");
/* サタン（店主）が引き取る */
async function lostMaster(why) {
  const s = S, q = S.lost, r = q.sh.r, mode = S.mode = { kind: "rage", lock: true, tip: "" }, ok = () => S === s && s.mode === mode, n = why === "tell" ? LOST.pay : LOST.fine, bz = master() !== "サタン"; q.wk = (q.wk || 0) + 1; q.fear = 0; if (why === "found") toast("人間がいるのを気づかれた", 1800);
  await World.moveTo(r === "dining" && q.seat != null ? "table" + q.seat : "reception"); if (!ok()) return; await wait(500); if (!ok()) return; World.setLevel(.05); sound.play("satan"); const p = q.sh.G.position, sn = s.satan = World.shade(bz ? "beel" : "satan", r), rc = r === "reception"; if (bz) sn.u.uEc.value.set(1.6, .22, .12); else sn.u.uGold.value = 1; sn.sig = bz ? "beel" : "satan"; sn.G.position.set(p.x + (p.x > .8 ? -.8 : .8), 0, p.z + (rc ? .55 : -.55)); sn.G.scale.setScalar(bz ? 1.2 : 1); sn.vis = 1;
  await wait(1100); if (!ok()) return; const box = $("#satan"), L = LOST[bz ? "beel" : "satan"][why]; let skip; const line = async (t, ms) => { box.innerHTML = `<b>${master()}</b>${t}`; box.classList.toggle("sa", !bz); voice(sn, t); box.classList.add("on"); await Promise.race([wait(ms), new Promise(r => skip = r)]) }; box.onclick = () => skip?.();
  await line(L[0], 2600); if (!ok()) return; World.setLevel(.3); await line(L[1].replaceAll("{n}", n), 3200); if (!ok()) return; box.classList.remove("on"); lostOver(why); if (why === "tell") s.bonus = (s.bonus || 0) + n; else s.fine += n; sound.play("coin"); coin((why === "tell" ? "＋" : "−") + n); sn.vis = 0; sn.gone = 1; q.seat = null; World.setLevel(1); setTimeout(() => { sn.dispose(); if (s.satan === sn) s.satan = null }, 1300); s.mode = null; if (r === "dining") World.moveTo("dining");
}

/* サタンやベルゼブブが現れると、足もとにその悪魔の紋様が浮かぶ */
function omens(dt) {
  const A = [...cast.map(c => [c.sig, c]), S?.satan && !S.satan.gone && [S.satan.sig, S.satan], ...(S?.guests || []).filter(g => g.who === "beel" && g.st !== "bye").map(g => ["beel", g.sh])].filter(Boolean);
  for (const k in P.omen) {
    const o = P.omen[k], f = A.find(a => a[0] === k), q = f?.[1], m = o.m; if (!q || q.dead) { o.to = 0; continue }
    const p = q.G.position, x = p.x, y = .028, z = p.z;   // 紋様は、いつも足もとの床にだけ出る
    if (Math.hypot(m.position.x - x, m.position.z - z) > 2.5 && o.u.v.value > .02) { o.to = 0; continue }
    m.position.set(x, y, z); m.rotation.z = z > 0 ? Math.PI : 0; if (!o.to) sound.play("ember"); o.to = 1;
  }
}
/* 夜が進むほど、店じゅうの紙に跡がふえる */
function grime(n) { document.documentElement.style.setProperty("--st", n > 0 ? `url(img/ui_st${Math.min(9, n)}.webp)` : "linear-gradient(#0000,#0000)") }

/* ---------- 毎こま ---------- */
let uiT = 0, handKey = "", sway = 6, thunder = 14, slap = 9;
function tick(dt) { stepJar(dt);
  now += dt; for (let i = tw.length; i--;) { const t = tw[i]; t.t += dt; const k = Math.min(1, t.t / t.d); t.f(t.e(k)); if (k >= 1) { tw.splice(i, 1); t.done() } }
  CUTK.forEach((c, i) => { const g = P["p" + c]; if (g.box) return; g.sw *= Math.exp(-dt * .5); g.rotation.z = Math.sin(now * 2.1 + g.ph) * (.012 + g.sw * .22); g.rotation.x = Math.cos(now * 1.7 + g.ph) * (.008 + g.sw * .1); g.visible = !S || !running || S.def.menu.includes(c) || true });
  if ((sway -= dt) < 0) { sway = 9 + Math.random() * 14; const g = P["p" + pick(CUTK.slice(0, 5))]; g.sw = .5 + Math.random() * .4; if (World.room === "butchery") sound.play("creak") }   // だれも触っていない包みが揺れる
  pulse.forEach((g, i) => { const k = Math.pow(Math.max(0, Math.sin(now * 1.55 + i * 1.3)), 6), b = g.b; g.scale.set(b * (1 + .03 * k), b * (1 + .03 * k), b * (1 + .22 * k)) });
  if ((slap -= dt) < 0) { slap = 13 + Math.random() * 20; if (/reception|dining/.test(World.room)) { const t = pick(World.tents.filter(t => t.r === World.room)); t.hit = 1; setTimeout(() => sound.play("slap"), 130) } else if (World.room === "butchery") { World.peep = 1; sound.play("bang") } }   // 扉の向こうに、なにかいる   // 触手が硝子を叩く
  if ((thunder -= dt) < 0) { thunder = 22 + Math.random() * 30; if (!over.classList.contains("quiet")) { World.flash(World.calm ? .45 : .7 + Math.random() * .6); setTimeout(() => sound.play("thunder"), 900 + Math.random() * 900) } }
  BM.forEach((_, i) => { const q = P["b" + i]; if (q.lit) q.fire.forEach((s, k) => { s.scale.set(.046, .052 + .018 * Math.sin(now * 17 + k * 2.4), 1) }) });
  if (S?.keel && running) S.keel.hid = /^(keel|pail)$/.test(World.rig.st) ? 0 : 1;   // 作業中は写さない。話しかけたときと、皿を食べてもらうときに、墨の切り替えと一緒に現れる
  World.live = !!(tw.length || S?.mode || World.rig.gl || World.rig.shake > .02 || S?.burners.some(b => b?.lock));   // 手もとが動いているあいだは、景色も毎こま描く
  World.fps = over.classList.contains("on") ? 30 : World.mobile && !S?.mode && !World.rig.path ? 30 : 0;   // 待っているあいだは、こま数を抑えて熱と電池を節約する
  omens(dt); if (S && running) step(dt); drawLabels(); hand(dt);
}
function hand(dt) { // 手に持っているものを、画面の手前に出す
  const it = S && running && !S.mode && !phone ? selItem() : null, key = it ? it.id + World.room : ""; if (key !== handKey) { handKey = key; P.hand.clear(); if (it) { const g = World.use(it.kind === "cut" ? "raw_" + rawKey(it) : "cloche", World.room), pl = it.kind === "dish" ? plateOf(it, World.room) : null; if (pl) { pl.children.forEach(c => { c.visible = !/fin|mid/.test(c.name) }); P.hand.add(pl) } P.hand.add(g); P.hand.userData.y = -.2 } }
  if (!it) return; const h = P.hand, a = innerWidth / innerHeight, s = a > 1 ? .36 : .27; h.userData.y += (0 - h.userData.y) * Math.min(1, dt * 7); h.scale.setScalar(s); h.position.set(0, (a > 1 ? -.165 : -.13) + h.userData.y + Math.sin(now * 1.6) * .003 + (World.rig.path?.hops ? Math.sin(now * 8) * .006 : 0), -.55); h.rotation.set(.12, -.35, 0);
}
function step(dt) {
  S.t += dt; const G = S.guests;
  if (S.rush?.at.length && S.come >= S.rush.at[0]) stepRush(); else if (S.host) stepOrders(); else if (S.come < S.def.guests && !S.dark) { const idle = !G.some(g => ["come", "wait", "walk", "ask", "hold"].includes(g.st)); if (idle && S.come) S.next = Math.min(S.next, S.t + 2.5); if (S.t >= S.next && G.filter(g => ["come", "wait"].includes(g.st)).length < 3) { enter(S.come++); S.next = S.t + S.def.gap * (1 + .2 * lv("mat")) } }
  const go1 = !!World.rig.path || World.time - World.moved < 1.1, busyH = !!HANDS[S.mode?.kind] || go1 || S.still > 0; S.still = Math.max(0, S.still - dt); if (S.mg > 0) S.mg = Math.max(0, S.mg - dt); $("#stove").classList.toggle("held", busyH);   // 移動しているあいだと、着いてすぐも、火は進まない
  if ((has("bell") || S.def.ball) && !S.mode && !S.dark) { const g = G.find(g => g.st === "wait" && !g.first); if (g && freeSeat() != null && (g.bw = (g.bw || 0) + dt) > 1.5) seatGuest(g, true) }
  if (S.imp && !S.imp.go) { const n = S.dirty.findIndex(d => d && !d.busy); if (n >= 0) { const s = S, q = S.imp, [x, y] = World.TB[n]; q.go = 1; walk(q, [["dining", x < 0 ? x + .95 : x - .95, y - .1]], 1.5).then(async () => { await wait(500); if (S !== s) return; clean(n); await wait(1200); q.go = 0 }) } } if (S.band) { S.wind = 1; S.band.forEach((b, i) => { b.G.position.y = .02 + Math.abs(Math.sin(now * 4.2 + i * 1.1)) * .05; b.mo = .35 + .35 * Math.sin(now * 6 + i * 2) }) } if (S.sup.incense && World.room === "dining" && Math.random() < dt * 5) World.puff(W("dining", -4.12, 6.25, 1.05), { c: 0xb9a4c8, a: .3, z: .05, g: .3, l: 3.4, vy: .3 }); if (job("wind") && S.wind > 0 && !busyH && !S.band) { S.wind -= dt / (has("spring") ? 250 : 135); if (S.wind <= 0) { S.wind = 0; sound.wound(false); World.spin = 0; toast("音楽が止まった") } else if (S.wind < .25) World.spin = S.dark ? .25 : .35 + S.wind * 2.6 }
  if (coaching() && S.come >= 1 && S.gone < 1) S.next = Math.max(S.next, S.t + 7);   // 案内のあいだは、一人目が帰るまで次の客を待たせる
  for (const e of S.ice) if (e.t > 0 && (e.t -= dt) <= 0) { sound.play("ready"); toast(`${dishFor(e.it).name}が、よく冷えた`) }
  { const c = G.find(g => g.cold && g.seat != null && /ask|hold|eat/.test(g.st)), n = c ? c.seat : -1; if (n !== (S.snuf ?? -1)) { S.snuf = n; snuff(n) } }
  for (const g of G) if (g.meek && g.st === "hold") { const a0 = anger(g); g.wt = Math.min(limit(g) * .78, g.wt + dt * (go1 || S.dark ? 0 : busyH ? .5 : 1)); const a = anger(g); [.4, .7].forEach((z, k) => { if (a0 < z && a >= z) say(g, (g.lap ? LAP : g.kara ? KARA : WAX).wait[k], 4) }) }
  for (const g of G) if (g.st === "hold" && !g.meek && !S.dark && !g.mad) { const a0 = anger(g); g.wt += dt * (go1 ? 0 : busyH ? .5 : 1) * (S.wind <= 0 ? 1.7 : 1) * (warmOn() ? KARA.warm : 1) * (has("cover") && matchDish(g) ? .35 : 1) * (coaching() ? .3 : 1); const a = anger(g); g.sh.ang = clamp((a - .5) / .5, 0, 1) * .55; g.sh.mo = a > .82 ? .3 : 0; for (const [z, k] of [[.55, "wait1"], [.82, "wait2"]]) if (a0 < z && a >= z) { if (g.sir) g.sh.act(k === "wait1" ? "look" : "edge", 3); say(g, pick(g.sir ? SIR[k] : g.suva ? SUVA[k] : ln(g, k)), 3); if (g.suva) g.sh.act(k === "wait1" ? "cold" : "talk", 2.6); sound.play("growl", World.room === "dining" ? .5 : .25); if (World.room !== "dining") toast(`${SEAT[g.seat]}の客が、${k === "wait1" ? "いらだっている" : "怒りだしそうだ"}`) } if (a >= 1 && !S.mode && !World.rig.path) { g.enc ? encoreLate(g) : rage(g, g.burst ? "left" : "late"); break } }
  for (const g of G) if (g.meek && g.sh.pup && !g.sh.dead && !g.first) g.sh.pup.say = !!g.say && S.t < g.sayT - 1.1;
  for (const g of G) if (g.suva && !g.sh.dead) { g.sh.pup.say = !!g.say && S.t < g.sayT - 1.1; if (g.st === "hold" && !g.cooled && !has("cover")) { const d = matchDish(g); if (d && S.t - (d.at ?? S.t) > SUVA.warm) { g.cooled = 1; toast(SUVA.cooling) } } }
  for (const g of G) { if (g.say && g.sayT < S.t) g.say = null; if (g.st === "eat" && g.until && S.t > g.until) g.more ? again(g) : encoreReady(g) ? encore(g) : linger(g) || leave(g); if (g.st === "eat" && g.until && !g.not) g.sh.G.position.y = lift(g.sh) + Math.max(0, Math.sin(now * 6)) * -.02 }
  S.burners.forEach((b, i) => {
    if (!b) return; const w = pct(b), was = calls(b); if (S.kq?.hot) b.keel = 1; b.t += b.t < 0 ? dt : S.kq?.hot ? dt * (b.low ? LOW : 1.25) : busyH ? 0 : dt * (b.low ? LOW : 1); const p = pct(b); if (b.t < 0) return; if (p > BURNT) b.t = dur(b) * BURNT; if (!was && calls(b)) sound.play("ready"); if (w < 1.0 && p >= 1.0) { sound.play("sizzle"); toast(`${CUTS[b.item.cut].name}が焦げそうだ`) }
    const c = clamp((p - .1) / .8, 0, 1), k = clamp((p - 1) / .28, 0, 1); if (b.keel) keelWatch(b, i); b.g.userData.mats.forEach(m => m.uniforms.uTint.value.setRGB(lerp(1, .62, c) * (1 - k * .75), lerp(1, 1.25, c) * (1 - k * .8), lerp(1, .55, c) * (1 - k * .8)));
    STIR.forEach(([a, z], n) => { if (b.m === "pot" && !b.stir[n] && w < z && p >= z) { toast("吹きこぼれた"); sound.play("sizzle"); for (let q = 0; q < 12; q++) World.puff(W("kitchen", World.BURN[i] + (Math.random() - .5) * .3, 4.05, 1.1), { a: .7, g: .5, l: 1.6 }) } });
    if (b.soup) { const hot = act(b) === "stir"; b.soup.position.y = 1.09 + (hot ? .05 + Math.sin(now * 20) * .004 : Math.sin(now * 9) * .003); b.g.position.y = b.soup.position.y - .02 + Math.sin(now * 5) * .006 } else if (!b.lock) { b.g.position.y += Math.sin(now * 40) * .0004; if (b.m === "fry" && Math.random() < dt * 22 * (1.2 - Math.min(1, p))) World.bit(W("kitchen", World.BURN[i] + (Math.random() - .5) * .26, 4.1 + (Math.random() - .5) * .22, .888), V(0, .16, 0), { c: 0xe8b860, s: .006, y: .886, l: .35 }) }
    if (Math.random() < dt * (b.m === "pan" ? 5 : 8)) World.puff(W("kitchen", World.BURN[i] + (Math.random() - .5) * .2, 4.1 + (Math.random() - .5) * .16, b.m === "pan" ? 1.03 : b.m === "fry" ? .95 : 1.16), k > .1 ? { c: 0x1a1210, a: .7, g: .5, l: 2.6 } : { a: .34, l: 2.2 });
  });
  const m = S.mode; if (m?.kind === "cut") { stepCut(m, dt); stepSoul(m, dt) } if (m?.kind === "fin" && !m.end) stepFin(m, dt); if (m?.kind === "hone") stepHone(m, dt); if (m?.kind === "mix" && !m.end) stepMix(m, dt); if (m?.kind === "pour" && !m.end) stepPour(m, dt); stepBall(dt); if (m?.kind === "sneak") stepSneak(m, dt); stepLost(dt, go1 ? 0 : busyH ? .5 : 1); if (S.kq) stepKeel(dt, go1 ? 0 : busyH ? .5 : 1); if ((uiT -= dt) <= 0 || !sig) { uiT = .07; ui() } stove(dt);
  document.querySelectorAll("[data-w]").forEach(w => { const g = G.find(g => g.id === +w.dataset.w); if (g) { const a = anger(g); w.style.width = a * 100 + "%"; w.closest(".tk").classList.toggle("mad", a > .8) } });
  if (S.gone >= S.def.guests && !G.length && !S.fin && !S.mode && !(S.lost && S.lost.st !== "gone")) { S.fin = true; endNight() }
}

/* ---------- 題名・物語・結果 ---------- */
function show(h, quiet) { World.aid = null; World.shiftTo = 0; $("#toast").classList.remove("on"); over.innerHTML = h; over.classList.add("on"); over.classList.toggle("quiet", !!quiet) } function hide() { over.classList.remove("on", "quiet"); over.innerHTML = "" }
const stars = n => [0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}" style="--i:${i}"></i>`).join(""), soundOn = () => store.get("sound", true);
let cast = []; const uncast = () => { cast.forEach(c => c.dispose()); cast = []; if (S?.keel) S.keel.hid = 0 };
/* 題名の画面で席に座っている客。開くたびに替わる（会ったことのある客も、来ていることがある）。絵が届くまでは、枝角の客 */
let sat_ = "antler";
function sitTitle(swap) {
  const L = [...FIG_KEYS, ...["wax", "suva", "lap", "sir", "kara"].filter(k => prog[k])].filter(k => k !== sat_ || !FULL), k = FULL ? pick(L) : "antler", [x, y] = World.TB[1], o = swap && cast[0]; sat_ = k; if (o) { o.vis = 0; o.fr = 4; setTimeout(() => o.dispose(), 1200); cast.length = 0 }
  const s = World.shade(k, "dining"); s.G.position.copy(W("dining", x, y + .84, 0)); s.G.position.y = lift(s); s.seat = 1; if (swap) s.u.uIn.value = 0; cast.push(s);
}
function title(intro) {
  running = false; clearNight(); S = null; World.aid = null; uncast(); enterHall(false); bgm(); game.classList.add("off"); lampsOn(); if (FULL) { if (prog.night >= 4) loadBig(); widen(prog.night >= 5) } World.moveTo("title", { cut: true }); const n = Math.min(prog.night, NIGHTS.length - 1), fresh = !prog.night;
  sitTitle(); if (FULL) dress();
  /* 題名は、卓に置かれた品書き。一行が一品 */
  const row = (id, t, v = "", x = "") => `<button ${id} ${x}><span>${t}</span><i></i><em>${v}</em></button>`; grime(prog.cleared ? 9 : prog.night);
  show(`<div class="title"><div class="card"><h1 class="logo"><img src="img/logo.svg" width="330" height="115" alt="人外レストラン"></h1><p class="hrs">深夜営業</p><div class="menu"><button class="go" data-n="${prog.cleared ? "free" : ballNext() ? "ball" : n}"><small>今夜の一皿</small>${fresh ? "店を開ける" : prog.cleared ? "通常営業をはじめる" : ballNext() ? "人外舞踏会をひらく" : NIGHTS[n].name + "をはじめる"}</button>${fresh ? "" : row('id="o-pick"', "夜をえらぶ", prog.cleared ? "全十夜と、舞踏会" : `${NIGHTS[n].name}まで`) + (prog.free ? row('id="o-run"', "連夜営業", prog.run ? prog.run.n + "日目から" : prog.runBest ? `最長 ${prog.runBest.n}夜` : "七夜つづけて") : "") + (prog.night >= 5 ? row('data-n="keel"', "キールの夜", prog.knight == null ? "外伝" : `機嫌 ${prog.knight}／5`) : "") + (ballOpen() && !ballNext() ? row('data-n="ball"', "人外舞踏会", prog.ball ? "★".repeat(prog.ball) : "まだ") : "") + row('id="o-shop"', "店の手入れ", `銀貨${prog.money}枚`)}${prog.night > 1 ? row('id="o-book"', "サタンの帳面", `${prog.clues.length}／${CLUES.length}頁`) : ""}${prog.reg ? row('id="o-reg"', "常連帳", `${regKeys().filter(k => regLv(k)).length}／${regKeys().length}人`) : ""}${fresh ? "" : row('id="o-tales"', "物語を見返す", prog.cleared ? "全十夜" : Album.past() + "夜ぶん") + row('id="o-ost"', "曲を聴く", Album.heard().join("／") + "曲")}${row('id="o-how"', "遊び方", "はじめての方に")}${row('id="o-set"', "設定", "画質・音・引き継ぎ")}${/\/game\//.test(location.pathname) ? '<a href="../index.html"><span>資料集へ戻る</span><i></i><em>店の外</em></a>' : ""}</div><p class="sub">${prog.best ? `通常営業の最高記録　銀貨${prog.best}枚<br>` : ""}試作版。影の客の姿とせりふは仮のものです。</p><button class="cr" id="o-cr">クレジット</button></div></div>`); $("#o-cr").onclick = () => credits(title, "もどる"); if ($("#o-run")) $("#o-run").onclick = async () => { if (soundOn() && !sound.on) sound.start(); label(); sound.play("tear"); $("#o-run em").textContent = "店を広げています"; await ready(99); uncast(); startRun() };
  $("#o-how").onclick = how; if ($("#o-tales")) { $("#o-tales").onclick = () => { sound.play("page"); Album.tales() }; $("#o-ost").onclick = Album.songs } $("#o-set").onclick = () => settings(title); if ($("#o-book")) $("#o-book").onclick = book; if ($("#o-pick")) $("#o-pick").onclick = picker; if ($("#o-reg")) $("#o-reg").onclick = () => regBook(title); if ($("#o-shop")) $("#o-shop").onclick = () => shop(title, "もどる"); openers(); if (intro === 1) inkTitle() }
/* オープニングのあと：だれもいない客席に、上から品書きの紙がおりてきて、字が一行ずつ書かれていく。どこかを押せば、すぐに書きあがる */
function inkTitle() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return; const box = $("#over .title"), card = box.querySelector(".card"), G = cast[0], L = [card.querySelector(".logo img"), card.querySelector(".hrs"), ...card.querySelectorAll(".menu>*"), card.querySelector(".sub"), card.querySelector(".cr")], N = L.length, ok = () => box.isConnected, T0 = [], at = (ms, f) => T0.push(setTimeout(() => ok() && f(), ms)); let end = 0;
  if (G) { G.vis = 0; G.u.uIn.value = 0 } box.classList.add("wait"); L.forEach(e => e.classList.add("no-ink"));
  const fin = () => { if (end) return; end = 1; T0.forEach(clearTimeout); box.classList.remove("wait", "drop"); L.forEach(e => e.classList.remove("no-ink", "inking")); if (G && !G.dead) G.vis = 1 };
  box.addEventListener("click", e => { if (end || !ok()) return; const b = e.target.closest("button,a"); if (b && !b.classList.contains("no-ink")) return fin(); e.stopPropagation(); e.preventDefault(); fin() }, true);
  at(1900, () => { box.classList.remove("wait"); box.classList.add("drop"); sound.play("tear", .5) }); let t = 3650; L.forEach((e, i) => { const d = i ? i === 2 ? 620 : 430 : 1150; at(t, () => { e.style.setProperty("--w", d + "ms"); e.classList.replace("no-ink", "inking"); if (i < N - 1) sound.play("write", i ? .35 : .55) }); t += i ? d * .62 : d * .9 }); at(t - 900, () => { if (G && !G.dead) G.vis = 1 }); at(t + 500, fin);
}
/* 夜を開けるボタン（題名の画面と、夜の一覧で使う） */
function openers() {
  over.querySelectorAll("[data-n]").forEach(b => b.onclick = async () => { if (soundOn() && !sound.on) sound.start(); label(); sound.play("tear"); sound.play("bell", .3, .45); const v = b.dataset.n, i = v === "free" ? 99 : v === "keel" ? 100 : v === "ball" ? 98 : +v; over.querySelectorAll("button").forEach(x => x.disabled = true); if (i >= 5 && !World.big && bigP !== 1) b.lastChild.textContent = "店を広げています"; await ready(i); uncast(); v === "free" ? market() : v === "keel" ? Opening.night("dawn", { name: "キールの夜", line: DUSK.keel, n: 1, q: 0 }, () => tale(KNIGHT.before, () => prep(KNIGHT.def, 100))) : v === "ball" ? ballGo() : dawn(+v) });
}
/* 夜の幕開け。店の外の景色に夜の名前が出て、窓に灯りがともってから、話に入る（opening.js の night） */
const dawn = i => i ? dawn_(i) : solo("first", () => dawn_(0));
const dawn_ = i => Opening.night("dawn", { name: NIGHTS[i].name, line: DUSK.open[i], n: i, q: Math.min(5, Math.max(1, NIGHTS[i].guests - 2)) }, () => tale(STORY[i].before, () => prep(NIGHTS[i], i)));
function picker() {
  const L = NIGHTS.slice(0, prog.night + 1), rest = NIGHTS.length - L.length;
  show(`<div class="res"><div class="sheet"><h2>夜をえらぶ</h2><div class="nlist">${prog.free ? `<button data-n="free"><b>通常営業</b><i>${prog.best ? "最高 銀貨" + prog.best + "枚" : "物語なしで、いつもの夜"}</i></button>` : ""}${prog.night >= 5 ? `<button data-n="keel"><b>外伝　キールの夜</b><i>${KNIGHT.def.note}</i><span>${prog.knight == null ? "まだ" : "機嫌 " + prog.knight + "／5"}</span></button>` : ""}${ballOpen() ? `<button data-n="ball"><b>人外舞踏会</b><i>第八夜と第九夜のあいだ。${BALL.def.note}</i><span>${prog.ball ? "★".repeat(prog.ball) : "まだ"}</span></button>` : ""}${L.map((x, i) => `<button data-n="${i}"><b>${x.name}</b><i>${x.note}</i><span aria-label="星${prog.stars[i] || 0}つ">${prog.stars[i] ? "★".repeat(prog.stars[i]) : "まだ"}</span></button>`).reverse().join("")}</div>${rest ? `<p>この先に、あと${rest}夜。</p>` : ""}<div class="row"><button class="main" id="ok">もどる</button></div></div></div>`);
  $("#ok").onclick = title; openers();
}
/* サタンの帳面（book）と常連帳（regBook）は close.js */
function credits(back, t = "つぎへ") { show(`<div class="res"><div class="sheet"><h2>クレジット</h2><dl class="creds">${CREDITS.map(([k, ...v]) => `<dt>${k}</dt><dd>${v.join("<br>")}</dd>`).join("")}</dl><p class="fin">${CREDIT_END}</p><div class="row"><button class="main" id="ok">${t}</button></div></div></div>`); $("#ok").onclick = back }
function how() { show(`<div class="res"><div class="sheet"><h2>遊び方</h2><div class="row"><button id="tut">キールに、はじめから教えてもらう（第一夜）</button></div><ul class="how"><li><b>受付</b>影の客を押して、席へ案内する</li><li><b>客席</b>注文を聞く。料理ができたら運ぶ</li><li><b>解体所</b>伝票に合う包みを下ろして切る。切り方は部位ごとに違う</li><li><b>厨房の台</b>火の前と作業台の二つ。仕込みも仕上げも、作業台でする。上の小さな札（または左右の矢印キー）で行き来する。勝手には移らない</li><li><b>厨房</b>焼くものは途中で返し、煮るものはかき混ぜる。金色のところで火から上げ、ソース・香草・岩塩で仕上げる</li><li><b>仕込み</b>タルタルは、ももをまな板でたたく。コートレットは、ロースに衣をつけて揚げ釜へ。チェルニナは、解体所の台で四つの瓶を同じだけ合わせてから煮る</li>${prog.night >= DRINKS.from ? "<li><b>血のワイン</b>第七夜から。客席の酒の台で注ぐ。先に出すと、客の機嫌がなおる。サン・ルージュ（若い血）は金の印で止め、サン・ヴュー（古い血）は澱が来るまえに止め、サン・ムスー（泡の血）は休みながら注ぐ</li>" : ""}${prog.suva ? "<li><b>おかわり</b>満足が続くと、常連がもう一皿頼むことがある。伝票を押すと、常連帳の手がかりが見られる。合う皿を出せると、閉店後に話をしに来る。違っても怒らないし、またつぎの機会がある</li>" : ""}<li><b>名のついた札</b>第四夜から。名前の書かれた肉が届くことがある。札と客がこぼす話と常連帳を読んで、だれに出すかを決める。出した相手で、話が変わる</li>${prog.wax ? "<li><b>冷蔵庫</b>作業台の左。できあがった皿を入れておくと、少しして冷える。二皿まで。冷やすのは、カンデラの皿だけ</li>" : ""}<li><b>込み合う時刻</b>鐘が鳴って少しすると、三人まとめて来る。静かなうちに肉を切っておくと楽になる</li><li><b>連夜営業</b>第五夜のあとから。日ごとに「取り決め」を一枚選んで、七夜を目指す。三人怒らせると看板</li><li><b>仕入れ</b>通常営業の前に、肉を四つまで買う。買った肉で品書きが決まる。等級は、見どころのいちばん悪いところで決まる</li><li><b>まかない</b>第二夜からは、閉店後にキールと食べる皿を作れる。うまくできると、次の夜がすこし楽になる</li><li><b>キールの夜</b>第五夜を終えると遊べる外伝。キールの注文に応えて、機嫌をよくする</li><li><b>常連帳</b>満足して帰った客のことが書き足される。なじみの客は「いつもの」とだけ言うことがある。伝票を押すと、その客の札が見られる</li><li><b>迷い込んだ人間</b>たまに、目の光らない人が受付に来る。帰す、客のふりをさせる、解体所へ連れていく、店主に知らせる、から選ぶ。放っておくと見つかる</li><li><b>まちがえたとき</b>ちがう肉や料理、焦がしたものは、キールが食べてくれる。厨房の「キールと話す」から頼む。火の番や、つぎにやることも聞ける。一晩に三回まで。そのあとは、そのまま出すしかない</li><li><b>店の手入れ</b>もらった銀貨で、厨房や客席をよくする。題名の画面からも開ける</li><li><b>右上の丸</b>火にかけたものの火加減が、どこにいても見える。「遠火の術」を覚えると、押すだけで返す・混ぜる・上げるができる。手が離せないときは弱火にしておく。移動・切る・仕込む・仕上げるあいだ、火は進まない</li><li><b>怒る客</b>遅い、焦げている、生焼け、注文と違う。そうなると客が怒る。サタンが止めてくれるが、給料から引かれる</li><li><b>心づけ</b>客を続けて「満足」以上にすると、銀貨が増える。途切れると、はじめから</li><li><b>特別な客</b>謎で注文する、待てない、つぎつぎ頼む。満足させると、銀貨と、サタンにまつわる話をくれる</li><li><b>キール</b>厨房で、火の番をひとつ頼める。返すのも、上げるのもやってくれる</li></ul><p>画面の上の「次にすること」を押すと、その場所まで歩いていきます。画面をなぞると見回せます。</p><div class="row"><button class="main" id="ok">わかった</button></div></div></div>`); $("#tut").onclick = async () => { prog.tut = 1; store.set("prog", prog); await ready(0); uncast(); prep(NIGHTS[0], 0) }; $("#ok").onclick = title }
const KEEL_AT = { reception: [-1.5, -2.95], butchery: [1.35, 2.9], kitchen: [-1.95, 3.2], dining: [0, 0] };
/* 話す相手を大きく写す視点。縦長の画面では、頭が画面の上寄り（top）、胴の下（low）が箱やボタンのすぐ上（end）に来るように、背の高さから逆算する */
const tallView = () => innerHeight > innerWidth * 1.15, SPAN = { keel: 1.16, suva: 1.12, satan: 1.34 };
function frame(h, r, from, { top = .1, end = .68, low = .8 } = {}) {
  const p = h.G.position, O = W(r, 0, 0, 0), ux = W(r, 1, 0, 0).sub(O), uy = W(r, 0, 1, 0).sub(O), loc = q => { const e = q.clone().sub(O).setY(0); return [e.dot(ux), e.dot(uy)] }, d = W(...from).sub(p).setY(0).normalize();
  if (!tallView()) return [[r, ...loc(p.clone().addScaledVector(d, 1.62)), 1.46], [r, ...loc(p), innerHeight < 480 ? 1.42 : 1.38], 48];
  const L = 1.5, as = innerWidth / innerHeight, T = p.y + h.top(), w = SPAN[h.k] || Math.min(1.2, h.wide() * 1.04), H = Math.max((T - low) / (end - top), w / as), c = T - (.5 - top) * H;
  return [[r, ...loc(p.clone().addScaledVector(d, L)), (h.k === "satan" ? 1.2 : Math.max(1.3, Math.min(1.5, c + .15)))], [r, ...loc(p), c], 2 * Math.atan(H / 2 / L * as / 1.056) * 180 / Math.PI];
}
/* 営業中に客の卓へ寄るとき。上の伝票と、下のボタンのあいだに収める */
World.onView = st => {
  if (st !== "keel") game.classList.remove("facing");
  const m = /^table(\d)$/.exec(st); if (!m) return; const n = +m[1], [x, y] = World.TB[n], g = tallView() && S?.guests.find(g => g.seat === n && !g.sh.dead && g.sh.seat && g.sh.r === "dining"), b = [["dining", x + .22, y - 1.18, 1.42], ["dining", x, y + .75, 1.2], 47]; World.ST[st] = g ? frame(g.sh, "dining", ["dining", x + .1, y - 1.18, 0], { top: innerHeight < 680 ? .39 : .36, end: .68, low: .74 }) : b;
};
/* 部品で動く人（サタンなど）に、せりふに合わせて姿勢を変えさせ、口を動かす */
function voice(h, t) { if (!h?.pup) return; h.feel?.(t); const k = h.vn = (h.vn || 0) + 1; h.pup.say = 1; setTimeout(() => { if (h.vn === k && !h.dead) h.pup.say = 0 }, 350 + 95 * String(t).replace(/<[^>]*>/g, "").length) }
/* 行のかわりに書いた関数を、いまの記憶で開く */
const lines_ = L => L.flatMap(l => typeof l === "function" ? l() : [l]);
/* ひとりの場面の視点。話す相手を写すときより少し引いて、足もとの近くまで入れる */
function soloView(h, r, at, cam) { const v = frame(h, r, cam ? [r, ...cam, 1.5] : World.ST[r][0], tallView() ? { end: .7, low: .42, top: .2 } : {}); if (!tallView()) { const a = v[0], b = v[1]; v[0] = cam ? [r, ...cam, 1.3] : [r, a[1] + (b[2] - a[2]) * .45, b[2] + (a[2] - b[2]) * 1.45, 1.3]; v[1] = [b[0], b[1], b[2], 1.06]; v[2] = 50 } return v }
async function tale(st, done) {
  st = { ...st, lines: lines_(st.lines) };
  running = false; uncast(); if (/^face_/.test(World.rig.st)) World.rig.st = st.room === "butchery" || st.room === "kitchen" ? st.room : st.room === "reception" ? "reception" : "dining"; game.classList.add("off"); const r = st.room, sh = !st.shape ? [] : Array.isArray(st.shape) ? st.shape : st.shape === "all" ? ["horn", "tall", "wide"] : [st.shape]; let i = 0, LN = st.lines;
  /* 話す人の曲。ひとことふたことの場面や、舞踏会の城では、流れている曲のまま */
  const cut_ = L => L.some(l => l.cut || l.ask && l.ask.some(o => cut_(o.go))), tune = World.hall || LN.length < 4 ? null : cut_(LN) ? "satan" : sh.includes("satan") ? null : TUNED.find(k => sh.includes(k) || LN.some(l => l[0] === k)) || (LN.some(l => l[0] === "keel") ? "keel" : null); sound.scene(st.stage ? null : tune); let busy = 0; if (st.stage) { cutLoad("satan"); sound.ready("satan") }
  const ice = (r === "kitchen") && P.ice.visible; if (ice) P.ice.visible = P.iced.visible = false;   // 台の冷蔵庫が、話すキールの前に立ってしまう
  sh.forEach((k, n) => { const s = World.shade(k, r === "reception" ? "reception" : "dining"); if (k === "satan" || k === "beel") s.sig = k; if (k === "satan") s.u.uGold.value = 1; if (k === "beel") s.u.uEc.value.set(1.6, .22, .12); if (r === "reception") s.G.position.copy(W("reception", 0, -3.2, 0)); else if (World.hall) s.G.position.copy(W("dining", 0, 4.75, 0)); else { const [x, y] = World.TB[sh.length > 1 ? n : 1]; s.G.position.copy(W("dining", x, y + .84, lift(s))); s.G.position.y = lift(s); s.seat = 1 } cast.push(s) }); sound.place(r);
  if (st.open && World.hall) { ["tall", "small", "horn", "wide", "wing", "mask", "beel", "antler"].forEach((k, n) => { const s = World.shade(k, "dining"), [x, y] = World.TB[n]; s.G.position.copy(W("dining", x, y + .84, 0)); s.G.position.y = lift(s); s.seat = 1; s.sig = 0; s.side = 1; cast.push(s) }) }
  /* ひとりの場面（solo.js）：ここでだけ、主人公のパウィを映す */
  const pw = st.solo ? World.shade("pawi", r) : null; if (pw) { pw.G.position.copy(W(r, ...st.solo, 0)); pw.warp = 1; pw.pup.P.bare = st.bare; cast.push(pw); const h = S?.keel; if (h) h.hid = 1; S?.guests?.forEach(g => g.sh && (g.sh.hid = 1)) }
  const dim = sh.includes("satan") && !World.hall && !S?.dark; if (dim && !st.stage) World.setLevel(.62);   // サタンがいるあいだ、店の火が沈む
  let open = !!st.open; if (open) cast.filter(c => !c.side).forEach(c => { c.vis = 0; c.u.uIn.value = 0 });
  /* キールは、その場に立っている */
  const face_ = {}; let kn = 0, kl = null, base = r; if (!st.voice && JSON.stringify(st.lines).includes('["keel"')) { const at = KEEL_AT[r], [tx, ty] = World.hall ? [0, 3.9] : World.TB[1], h = S?.keel; if (h) h.hid = 1; kl = World.shade("keel", r === "reception" ? "reception" : r); kl.G.position.copy(r === "dining" ? W(r, tx + (cast.some(c => c.k === "satan") ? 2.7 : 1.45), ty + .75, 0) : W(r, at[0] + (cast.some(c => c.k === "satan") ? -1 : 0), at[1], 0)); cast.push(kl) }
  show(`<button class="tale" aria-label="つぎへ"><div class="box"></div></button><div class="asks" hidden></div><button class="skip">とばす</button>`); const put = () => {
    const l = LN[i], A = $(".asks"); if (l.cut) return slash(l); if (l.ask) { A.hidden = false; const n = prog.clues.length; A.innerHTML = l.ask.map((o, k) => (o.need || 0) <= n ? `<button data-k="${k}">${o.t}</button>` : `<button disabled>？？？<small>帳面の頁が、あと${o.need - n}枚</small></button>`).join(""); A.onclick = e => { const b = e.target.closest("button[data-k]"); if (!b) return; const o = l.ask[+b.dataset.k]; if (o.end) { if (!prog.ends.includes(o.end)) { prog.ends.push(o.end); store.set("prog", prog) } if (S) S.end = o.end } o.on?.(); A.hidden = true; sound.play("pick"); LN = lines_(o.go); i = 0; put() }; return }
    const [who, s] = l, box = $(".box"); box.className = "box" + (who ? who === "satan" ? " sa" : "" : " n"); box.innerHTML = (who ? `<b>${{ me: "パウィ", guest: "影の客", satan: "サタン", keel: "キール・シャルメナ", beel: "ベルゼブブ", wax: "カンデラ", suva: "スヴァカ", lap: "ラプラス", sir: "シリウクス", kara: "カラミキス" }[who]}</b>` : "") + s; if (l[2] !== "off") look(who); if (pw) { if (l[3]) sound.play(l[3]); if (who === "me") voice(pw, s); else pw.pup.say = 0; if (l[2]) pw.act(l[2], { start: 2.4, bow: 2, sway: 30, chew: 3.5, sniff: 3.2, count: 4, shake: 2.5 }[l[2]] || 3); else if (pw.pup.act !== "start") pw.pup.at = 0 } if (who === "satan") voice(cast.find(c => c.k === "satan"), s); if (who === "wax") voice(S?.guests.find(g => g.cold && g.first)?.sh || cast.find(c => c.k === "wax"), s); st.talk?.(who, s); if (l[2] && l[2] !== "off") st.stage ? cue(l[2]) : st.act?.(l[2]) }, fin = () => { if (ice) P.ice.visible = P.iced.visible = true; if (dim) World.setLevel(1); if (st.stage) sound.far(1, .8); hide(); uncast(); sound.scene(null); done() };
  /* 引いた絵で始まる場面（st.stage）。カットインが入ったところで寄って、サタンの曲が鳴る */
  let rose = 0, near = 0; const near_ = () => face_.satan ? "face_satan" : "omen", VIEW = { guest: "meet", satan: "omen", beel: "table0", keel: "omen" };
  function cue(k) { if (k === "wide") World.moveTo(st.stage); else if (k === "near") { if (!near) { near = 1; World.moveTo(near_()) } } else if (k === "gone") { const c = cast.find(c => c.k === "satan"); if (c) c.vis = 0; World.setLevel(1); sound.play("creak"); World.moveTo(face_.beel ? "face_beel" : "table0") } else if (k === "hush") { World.setLevel(.3); sound.far(.1, .6); sound.play("shadow") } else if (k === "bell") sound.play("bell") }
  const risen = () => { if (rose) return; rose = near = 1; sound.far(1, .3); sound.scene(tune); World.setLevel(.62); World.moveTo(near_()) };
  /* カットインと同時に曲を出す。寄るのは、裂け目が閉じる前の、画面がふさがっているあいだ */
  async function slash(l) { busy = 1; const T_ = $(".tale"), b = $(".skip"); T_.style.visibility = b.style.visibility = "hidden"; setTimeout(() => T_.isConnected && risen(), CUT[l.cut]?.im ? 400 : 0); const hit = await cutin(l.cut, l.text); if (!T_.isConnected) return; risen(); if (hit) i++; else LN = [...LN.slice(0, i), [l.cut, l.text + "。"], ...LN.slice(i + 1)]; T_.style.visibility = b.style.visibility = ""; busy = 0; put() }
  { const om = cast.some(c => c.sig), [tx, ty] = World.hall ? [0, 3.9] : World.TB[1]; const up = cast.some(c => c.k === "satan");   // サタンは、下から見上げる
    if (om) World.ST.omen = up ? r === "reception" ? [["reception", .06, -1.72, 1.2], ["reception", 0, -3.3, 1.46], 54] : [["dining", tx + .16, ty - .78, 1.22], ["dining", tx + .02, ty + .84, 1.42], 54] : r === "reception" ? [["reception", .08, -1.3, 1.46], ["reception", 0, -3.4, 1.46], 48] : [["dining", tx + .26, ty - 1.55, 1.44], ["dining", tx + .04, ty + .6, 1.26], 48]; World.ST.meet = st.near && S?.guests.some(g => g.kara && g.sh.r === "reception" && !g.sh.hid) ? [["reception", .06, -1.5, 1.3], ["reception", 0, -3.45, .86], 46] : [["reception", .06, -1.55, 1.46], ["reception", 0, -3.45, 1.5], 46];   // 背の低い客には、かがんで話す
    base = om ? "omen" : st.near ? "meet" : r === "dining" && sh.length === 1 ? "table1" : r; const near = st.near && S?.guests.map(g => g.sh).find(h => h.r === "reception" && !h.hid), rest = cast.filter(c => c !== kl && !c.side); if (open && kl) { kl.vis = 0; kl.u.uIn.value = 0 }
    for (const w of ["keel", "satan", "beel", "guest", "wax", "suva", "lap", "sir", "kara"]) { const h = w === "keel" ? kl : w === "satan" || w === "beel" ? rest.find(c => c.k === w) : near || rest.find(c => !/^(satan|beel)$/.test(c.k)); if (h && (w === "keel" || tallView())) { World.ST["face_" + w] = frame(h, r, World.ST[base][0], { low: h.seat ? .82 : .9 }); face_[w] = 1 } }
    if (pw) { World.ST.solo = soloView(pw, r, st.solo, st.cam); base = "solo" } const f = LN.find(l => face_[l[0]]); if (tallView() && f) base = "face_" + f[0]; if (st.stage) World.moveTo(st.stage); else if (open) World.moveTo("dining"); else if (!face_[LN[0][0]]) World.moveTo(r === "kitchen" && face_.keel ? "face_keel" : base) }; put();   // 相手と、目の高さで話す
  $(".tale").onclick = () => { if (i >= LN.length || busy) return; sound.play("pick"); if (LN[i].ask) return; ++i < LN.length ? put() : fin() }; $(".skip").onclick = () => { if (i >= LN.length || busy) return; const k = LN.findIndex((l, j) => l.ask && j >= i); if (k < 0) { i = LN.length; return fin() } if (st.stage) { const P_ = LN.slice(i, k); if (P_.some(l => l.cut)) risen(); else if (P_.some(l => l[2] === "near")) cue("near"); i = k - 1; put() } i = k; put() };
  /* 話している相手のほうを、ゆっくり向く。主人公の声と地の文では、向きを変えない */
  function look(who) {
    if (open && who && who !== "me") { open = false; cast.forEach(c => c.vis = 1) } const to = who && who !== "me" ? st.stage && !near && !(who === "keel" && face_.keel) ? st.stage : face_[who] ? "face_" + who : st.stage ? VIEW[who] : base : ""; if (to && World.rig.st !== to) World.moveTo(to); if (who === "keel" && kl) { kl.mo = .32; kl.feel?.(String(LN[i]?.[1])); const t = ++kn; setTimeout(() => { if (t === kn && !kl.dead) kl.mo = 0 }, 350 + 80 * String(LN[i]?.[1] || "").replace(/<[^>]*>/g, "").length) } else if (who && who !== "me") { kn++; if (kl) kl.mo = 0; if (!to) World.glance(null) }
  }
}
function prep(def, idx) {
  if (idx === 4) loadBig();
  running = false; newNight(def, idx); const bu = S.buff = def.keel ? null : prog.buff || null; S.kq = def.keel ? { mood: 1, i: 0, gap: 9, cur: null, eat: 0, bite: null, bites: 0, say: "" } : null; kqui(); if (def.keel) S.lostOn = false; if (bu) { prog.buff = null; store.set("prog", prog); if (bu.help) S.help += 1 } S.idx = Math.min(idx, 4); S.night = idx; const oldJ = NIGHTS[idx - 1]?.jobs || [], nj = idx < 90 ? def.jobs.filter(j => !oldJ.includes(j)) : []; S.rush = def.rush ? { at: (def.rush > 1 ? [.25, .65] : [.45]).map(k => Math.max(1, Math.min(def.guests - 3, Math.round(def.guests * k)))), warn: 0, k: 0, nx: 0, id: 0, set: {} } : null; sig = ""; game.classList.remove("off"); ui(); const home = World.hall ? "dining" : "reception"; World.moveTo(home); sound.place(home); const prev = NIGHTS[idx - 1]?.menu || [], nw = idx < 90 ? def.menu.filter(m => !prev.includes(m)).map(dishOf) : [];
  pickNamed(def, idx); const sheet = () => { game.classList.remove("off"); World.moveTo(home); sound.place(home); show(`<div class="res"><div class="sheet"><h2>${def.name}</h2><p>${def.note}</p>${S.named ? `<div class="newjob gold"><b>名のついた札「${NAMED[S.named.id].name}」</b>${NM.text.replaceAll("{c}", CUTS[S.named.cut].name)}</div>` : ""}${letter()}${wordCard()}${bondCard()}${bu ? `<div class="newjob gold"><b>まかない「${bu.name}」のおかげ</b>${MEAL.buff[bu.k]}${bu.help ? "。キールに頼める回数が、一回ふえる" : ""}</div>` : ""}${Object.keys(S.sup || {}).filter(k => !def.ball || (prog.sup || []).includes(k)).map(k => `<div class="newjob gold"><b>支度「${SUPPLY[k].name}」</b>${SUPPLY[k].on}</div>`).join("")}${def.stock ? `<div class="newjob"><b>今夜の品書き</b>${def.menu.map(m => dishOf(m).name).join("、")}${(n => rangePay(n) ? `<br>肉${n}種ぜんぶで満足してもらえたら、品ぞろえの手当 銀貨${rangePay(n)}枚` : "")(new Set(def.menu.map(m => dishOf(m).cut)).size)}</div>` : ""}${nw.map(d => `<div class="rcp"><img src="img/dish_${d.id}.webp" alt=""><div><b>${d.name}</b><br>${recipe(d)}${d.gloss ? `<small>${d.gloss}</small>` : ""}</div></div>`).join("")}${nj.map(j => `<div class="newjob"><b>今夜から：${JOBS[j].name}</b>${JOBS[j].text}</div>`).join("")}${def.rush ? `<div class="newjob"><b>込み合う時刻</b>${RUSH.text}</div>` : ""}${def.run ? runInfo() : ""}${def.keel ? `<div class="newjob gold"><b>キールの注文</b>${KNIGHT.rule}</div>` : ""}${def.ball ? BALL.plan.map(([a, b]) => `<div class="newjob gold"><b>${a}</b>${b}</div>`).join("") : ""}${def.vip && idx < 90 ? `<div class="newjob gold"><b>特別な客：${VIPS[def.vip.who].name}</b>${VIPS[def.vip.who].text}</div>` : ""}<div class="row"><button class="main" id="ok">${def.ball ? `舞踏会をはじめる　注文 ${def.guests}つ` : `開店する　客 ${def.guests}人`}</button></div></div></div>`); $("#ok").onclick = () => Opening.night("open", { back: home }, () => { hide(); game.classList.remove("off"); sound.play("curtain"); running = true }) }; S.named && S.named.isNew ? tale({ room: "butchery", lines: NAMED[S.named.id].arrive }, sheet) : sheet();
}
function endNight() {
  if (S.waxOut && prog.wax?.away) { if (!--prog.wax.away) { prog.wax.back = 1; prog.wax.relic = 0 } }
  const av = S.results.reduce((a, r) => a + r.s, 0) / S.results.length, st = av >= 84 ? 3 : av >= 68 ? 2 : 1, n = S.night, story = n < NIGHTS.length, lastN = n === NIGHTS.length - 1, first = story && !prog.stars[n]; if (story) { prog.stars[n] = Math.max(prog.stars[n] || 0, st); prog.night = Math.max(prog.night, Math.min(n + 1, NIGHTS.length - 1)); if (n >= 4) prog.free = true; if (lastN) prog.cleared = true; store.set("prog", prog) } const rows = S.results, def = S.def, tips = S.things * WAGE.thing, soulP = S.souls * WAGE.soul, got = S.got, end = S.end, more = S.more || 0, gift = def.ball ? prog.ball == null ? BALL.gift : BALL.again : 0, rgN = def.stock ? cutsServed(rows) : 0, rgP = rangePay(rgN), total = Math.max(0, Math.round((WAGE.base + gift + rgP + (S.bonus || 0) + S.pay + more + tips + soulP - S.fine) * (def.run ? 1 + runRate() : 1))), rec = !story && !S.kq && !def.ball && !def.run && total > (prog.best || 0), old = prog.best || 0; if (rec) prog.best = total; const bill = { more, souls: S.souls, soulP, top: S.top || 0, base: WAGE.base, pay: S.pay, tips, fine: S.fine, things: S.things }; prog.money += total; if (S.sup && Object.keys(S.sup).length) prog.sup = []; store.set("prog", prog);
  const wrote = (S.wrote || []).slice(), KM = S.kq?.mood, kg = KM >= 4 ? "best" : KM >= 2 ? "good" : "low", kn = S.kq && KM > (prog.knight ?? -1); if (kn) { prog.knight = KM; store.set("prog", prog) } $("#kq").hidden = true;
  const ballFirst = def.ball && prog.ball == null; if (def.ball) { prog.ball = Math.max(prog.ball || 0, st); store.set("prog", prog) } const toNine = ballFirst && !prog.cleared && prog.night === BALL.after8;
  const ran = def.run ? runEnd(rows, st, total) : null; const lostEnd = S.lost ? LOST.end[S.lost.end].replaceAll("{m}", master()) : "", bonus = S.bonus || 0;
  let shown = 0; const told = S.bond, res = () => { running = false; const S0end = S?.end || end; game.classList.remove("off"); game.classList.add("off"); if (s9.shut && shown && !World.hall) duskAgain(); World.moveTo(s9.shut && !World.hall ? "last" : "dining"); const bt = billTop(def.name, rows, st, total, shown); shown = 1; show(`<div class="res cl">${bt.html}<div class="sheet"><h3>給料明細</h3><table class="pay"><tr><td>基本給</td><td>${bill.base}</td></tr>${gift ? `<tr><td>サタンからの祝儀</td><td>${gift}</td></tr>` : ""}<tr><td>料理 ${rows.length}皿${S?.wineN ? `と、飲み物 ${S.wineN}杯` : ""}</td><td>${bill.pay}</td></tr>${bill.more ? `<tr><td>心づけ（最高${bill.top}皿つづけて）</td><td>${bill.more}</td></tr>` : ""}${rgP ? `<tr><td>品ぞろえの手当（肉${rgN}種）</td><td>${rgP}</td></tr>` : ""}${bill.things ? `<tr><td>持ち物の買い取り ${bill.things}点</td><td>${bill.tips}</td></tr>` : ""}${bill.souls ? `<tr><td>納めた魂 ${bill.souls}つ</td><td>${bill.soulP}</td></tr>` : ""}${bonus ? `<tr><td>人間を知らせた礼</td><td>${bonus}</td></tr>` : ""}${bill.fine ? `<tr class="fine"><td>差し引き（お客様への対応）</td><td>−${bill.fine}</td></tr>` : ""}${def.run && ran.rate ? `<tr><td>取り決めの上乗せ</td><td>${ran.rate > 0 ? "＋" : "−"}${Math.abs(Math.round(ran.rate * 100))}％</td></tr>` : ""}<tr class="sum"><td>お渡し</td><td>銀貨 ${total}枚</td></tr></table>${got != null ? `<div class="newjob gold"><b>サタンの帳面「${CLUES[got].t}」</b>${CLUES[got].page}</div>` : def.vip?.clue != null ? `<p class="miss">特別な客から、話を聞きそびれた。もう一度この夜を開ければ、また来る</p>` : ""}${wrote.length ? `<div class="newjob gold"><b>常連帳に書き足したこと</b>${wrote.map(([k, l]) => `${REG[k].name}　${REG[k].note[l - 1]}`).join("<br>")}</div>` : ""}${bondRes(S?.bond || told)}${S?.named?.end ? `<div class="newjob gold"><b>名のついた札「${NAMED[S.named.id].name}」</b>${S.named.end}</div>` : ""}${lostEnd ? `<div class="newjob"><b>迷い込んだ人間</b>${lostEnd}</div>` : ""}${S0end ? `<p class="rec">結末「${ENDS[S0end]}」　${prog.ends.length}／${Object.keys(ENDS).length}</p>` : ""}${def.keel ? `<div class="newjob gold"><b>キールの機嫌　${KM}／5</b>${KM >= 2 ? `まな板に、紙切れ。${KNIGHT.memo}。<br>${kfav().map(f => MEAL.dish[f]).join("、")}${kfav().length < MEAL.fav.length ? "……の先は油で読めない" : ""}` : "紙切れ一枚、置いていかなかった"}</div>` : ""}${def.run ? ran.html : ""}${story || def.keel || def.ball || def.run ? "" : `<p class="rec">${rec ? "最高記録を更新" + (old ? `（これまで ${old}枚）` : "") : `最高記録　銀貨 ${old}枚`}</p>`}${n > 0 && !S?.ate ? `<div class="row meal"><button class="main" id="r-meal">まかないを作る<small>キールが、腹をへらしている</small></button></div>` : ""}<div class="row"><button id="r-home">店を閉める</button><button id="r-again" ${def.run ? 'class="main"' : ""}>${def.run ? (ran.over ? "はじめから" : "つぎの日へ") : "もう一度"}</button>${story || toNine ? `<button class="main" id="r-next">${lastN ? "通常営業へ" : toNine ? "第九夜へ" : n === BALL.after8 - 1 && ballNext() ? "舞踏会へ" : "次の夜へ"}</button>` : ""}</div></div></div>`); { const q = over.querySelector(".cl"); fitBill(q); const f = e => { if (!q.isConnected) return removeEventListener("resize", f); if (q.classList.contains("still")) fitBill(q); else q.refit = 1 }; addEventListener("resize", f); document.fonts?.ready.then(f); bt.play(q); new MutationObserver((_, o) => { if (!q.classList.contains("still")) return; o.disconnect(); if (q.refit) fitBill(q) }).observe(q, { attributes: true, attributeFilter: ["class"] }) }   /* 動いているあいだに測りなおすと、演出が頭からやり直しになる（スマホはアドレスバーの出入りで大きさが変わる）。並び終わってから合わせる */
    const next = async () => { const b = $("#r-next"); if (b) b.textContent = "お待ちください"; if (toNine) { await ready(8); return dawn(8) } await ready(n + 1); if (n === BALL.after8 - 1 && ballNext()) return ballGo(); lastN ? market() : dawn(n + 1) }, up = f => { lampsOn(); enterHall(false); upgrade(f) }; if ($("#r-meal")) $("#r-meal").onclick = () => { lampsOn(); enterHall(false); meal(n, res) }; $("#r-home").onclick = () => up(title); $("#r-again").onclick = () => up(() => def.keel || def.ball ? prep(def, n) : def.run ? (prog.run ? dealCards() : startRun()) : n > 90 ? market() : prep(def, n)); if ($("#r-next")) $("#r-next").onclick = () => up(() => story && !s9.kq ? solo(n, next) : next()) };
  const s9 = S, shut = () => Opening.can() ? Opening.night("dusk", { line: pick(DUSK.done[st]), back: lastTable() }, () => { if (S !== s9) return; s9.shut = 1; duskAgain(); shutSign(false); res() }) : closing(s9, res); setTimeout(() => { if (S !== s9) return; running = false; bondClose(() => story ? tale(STORY[n].after, lastN ? () => credits(shut) : shut) : def.keel ? tale(KNIGHT.after[kg], shut) : def.ball ? tale(BALL.after, res) : shut()) }, 900);
}
const upNext = k => UPGRADES[k].cost[lv(k)];
const picNext = () => PKEYS.filter(k => (/^(wax|suva|lap|sir|kara)$/.test(k) ? prog[k] : 1) && regLv(k) >= PORTRAIT.need && !(prog.pic || []).includes(k));
function upgrade(done) { const m = prog.money; Object.keys(UPGRADES).some(k => upNext(k) <= m) || Object.keys(SUPPLY).some(k => SUPPLY[k].cost <= m) ? shop(done, "買わずに進む") : done() }
/* 買った物を、店の中で見せる */
async function reveal(v, name, sub, gram) {
  hide(); const g = P.gram; World.ST.gear = v || [["dining", 0, 0, 0], ["dining", 0, 0, 0], 46]; await World.moveTo(v ? "gear" : "dining", { cut: false });
  if (gram) { const c = W("dining", 0, 4.6, 0); World.rig.p.set(g.x + (c.x - g.x) * .42, 1.5, g.z + (c.z - g.z) * .42); World.rig.t.copy(g).add(V(0, -.2, 0)); World.rig.fov = 46 }
  sound.play("great"); const f = document.createElement("div"); f.className = "gearname"; f.innerHTML = `<b>${name}</b>${sub}`; document.body.append(f); await wait(2100); f.remove();
}
function shop(done, bye) {
  const R = [...new Set(Object.values(UPGRADES).map(u => u.room))], top = $(".shop")?.parentNode.scrollTop || 0, M = prog.money, sup = prog.sup || [], all = Object.keys(UPGRADES).every(k => upNext(k) == null), P3 = picNext(), pics = prog.pic || [], PW = PKEYS.filter(k => !pics.includes(k) && regOf(k).n);
  const cell = (at, name, em, cost, text, off, max, tag) => `<button ${at} ${off || cost > M ? "disabled" : ""} class="${max ? "max" : ""}"><b>${name}${em}<i>${max ? tag : `銀貨${cost}枚`}</i></b><span>${text}</span></button>`;
  const SU = `<h3>つぎの一晩の支度</h3><div class="ups">${Object.entries(SUPPLY).map(([k, u]) => cell(`data-sup="${k}"`, u.name, "", u.cost, u.text, sup.includes(k), sup.includes(k), "用意した")).join("")}</div>`, UP = R.map(r => `<h3>${r}</h3><div class="ups">${Object.keys(UPGRADES).filter(k => UPGRADES[k].room === r).map(k => { const u = UPGRADES[k], c = upNext(k); return cell(`data-u="${k}"`, u.name, u.cost.length > 1 ? `<em>${u.cost.map((_, i) => i < lv(k) ? "●" : "○").join("")}</em>` : "", c, Array.isArray(u.text) ? u.text[Math.min(lv(k), u.text.length - 1)] : u.text, c == null, c == null, "済み") }).join("")}</div>`).join("");
  const DE = `<h3>飾り</h3><div class="ups">${Object.entries(DECOR).map(([k, u]) => cell(`data-dec="${k}"`, u.name, "", u.cost, u.text, dec(k), dec(k), "済み")).join("")}</div><h3>常連の肖像<small>${pics.length}／${PKEYS.length}</small></h3>${PW.length ? `<div class="ups">${PW.map(k => P3.includes(k) ? cell(`data-pic="${k}"`, REG[k].name, "", PORTRAIT.cost, "肖像を頼む", 0, 0) : cell("", REG[k].name, "", PORTRAIT.cost, `常連帳の札が、あと${PORTRAIT.need - regLv(k)}段で頼める`, 1, 0)).join("")}</div>` : `<p class="pn">${pics.length === PKEYS.length ? PORTRAIT.done : PORTRAIT.text}</p>`}`;
  show(`<div class="res"><div class="sheet shop"><h2>店の手入れ</h2><p>手持ちの銀貨　<b>${M}枚</b></p>${all ? SU + DE + UP : UP + SU + DE}<div class="row"><button class="main" id="u-no">${bye}</button></div></div></div>`); $(".res").scrollTop = top; $("#u-no").onclick = done;
  let once = 0; const no = c => once || !(c <= prog.money) || !(once = 1), buy = (cost, f) => { prog.money -= cost; f(); store.set("prog", prog); dress(); sound.play("coin") }, back = () => shop(done, "この店で進む");
  over.querySelectorAll("[data-sup]").forEach(b => b.onclick = () => { const k = b.dataset.sup; if (no(SUPPLY[k].cost)) return; buy(SUPPLY[k].cost, () => prog.sup = [...sup, k]); back() });
  over.querySelectorAll("[data-dec]").forEach(b => b.onclick = async () => { const k = b.dataset.dec; if (no(DECOR[k].cost)) return; buy(DECOR[k].cost, () => prog.dec = [...(prog.dec || []), k]); if (k === "goldknife") P.restK.visible = true; await reveal(GEARV[k], DECOR[k].name, "店に加わった", k === "goldgram"); back() });
  over.querySelectorAll("[data-pic]").forEach(b => b.onclick = async () => { const k = b.dataset.pic; if (no(PORTRAIT.cost)) return; buy(PORTRAIT.cost, () => prog.pic = [...pics, k]); await reveal(GEARV.pic, REG[k].name + "の肖像", "奥の壁に掛けた"); back() });
  over.querySelectorAll("[data-u]").forEach(b => b.onclick = async () => { const k = b.dataset.u; if (no(upNext(k) ?? NaN)) return; buy(upNext(k), () => prog.up.push(k)); if (k !== "imp") { if (k === "stone") P.stone.visible = P.up["wh" + Math.min(2, lv("stone"))].visible = true; await reveal(GEARV[k], UPGRADES[k].name, lv(k) > 1 ? `${lv(k)}段目` : "店に加わった", k === "spring") } back() });
}
/* 絵のタッチ（world.js の paint）。文字や札にはかからない */
const FX_NAMES = { pen: "ペンと淡彩", oil: "油彩", "": "そのまま" }, fxKey = () => { const k = store.get("fx2", "pen"); return k in FX_NAMES ? k : "pen" }, fxName = () => FX_NAMES[fxKey()], setFx = k => { store.set("fx2", k); World.setFx(k) };
/* 設定。look＝見回す感度、ink＝墨の切り替えの速さ、q＝画面の重さ（auto か 0〜3）、vol＝音の大きさ（1＝もとの大きさ） */
const CONF = { look: 1, ink: 1, q: "auto", vol: { music: 1, fx: 1, room: 1 } }, conf = (() => { const c = store.get("conf", {}) || {}, n = (v, a, b, d) => Number.isFinite(+v) && v !== null ? clamp(+v, a, b) : d; return { look: n(c.look, .3, 2.5, 1), ink: n(c.ink, 0, 2, 1), q: c.q === "auto" || [0, 1, 2, 3].includes(c.q) ? c.q : "auto", vol: { music: n(c.vol?.music, 0, 1.5, 1), fx: n(c.vol?.fx, 0, 1.5, 1), room: n(c.vol?.room, 0, 1.5, 1) } } })();
const QN = ["とても軽い", "軽い", "ふつう", "きれい"], saveConf = () => store.set("conf", conf), VOL0 = { ...sound.vol }, setVols = () => { for (const k of ["music", "fx", "room"]) sound.setVol(k, VOL0[k] * conf.vol[k]); sound.setVol("back", VOL0.back * conf.vol.room) }; setVols();
/* 自動：はじめの段階を端末から見当をつけ、遊んでいて重ければ world.js が一段ずつ下げる。下がった段階は、つぎに開いたときも引きつぐ */
/* 絵を描く部品（GPU）の名前。使えていないときは、そう知らせる */
const gpuNote = () => { const u = World.gpu.replace(/\((R|TM)\)/gi, ""), n = (/ANGLE \([^,]*, ([^,(]+)/.exec(u)?.[1] || u).replace(/Direct3D.*/, "").trim().slice(0, 40); return /swiftshader|llvmpipe|basic render|software/i.test(u) ? "ブラウザがGPUを使えていないため、とても重くなります。ブラウザの設定で「ハードウェア アクセラレーション」（グラフィック アクセラレーション）を入れてください。" : n ? `使っているGPUは「${n}」。` : "" };
/* 自動で下げた段の記録。GPUが変わったら（設定で使えるようにしたときなど）忘れて、選び直す */
const autoQ = () => { if (store.get("qgpu", "") !== World.gpu) { store.set("qgpu", World.gpu); store.set("qauto", null) } return store.get("qauto", null) };
const guessQ = () => { const m = World.mobile, c = navigator.hardwareConcurrency || 8, g = navigator.deviceMemory || 8, u = World.gpu; if (/swiftshader|llvmpipe|basic render|software/i.test(u)) return 0; if (c <= 2 || g <= 2) return 0; if (Pack.lite) return 1; if (m) return c <= 4 || g <= 3 ? 1 : 2;
  return /intel|uhd|iris|hd graphics|radeon\(tm\) graphics|vega|mali|adreno/i.test(u) || c <= 4 ? 2 : 3 };   // 絵を描く部品（GPU）の名前を見て、はじめの段を決める
const setQ = () => { const a = conf.q === "auto"; World.setQuality(a ? clamp(Math.min(autoQ() ?? 3, guessQ()), 0, 3) : conf.q, a) };
World.onQuality = n => { store.set("qauto", n); if (running) toast("重そうなので、画面を軽くしました。「休む」の設定で変えられます", 3600) };
function settings(back) {
  const pickRow = (k, L, v) => `<div class="row tunes">${L.map(([x, n]) => `<button data-${k}="${x}" class="${String(x) === String(v) ? "main" : ""}">${n}</button>`).join("")}</div>`, bar = (id, n, v, a, b, l, r) => `<label class="sl"><span>${n}</span><i>${l}</i><input type="range" id="${id}" min="${a}" max="${b}" step=".05" value="${v}"><i>${r}</i></label>`;
  show(`<div class="res"><div class="sheet"><h2>設定</h2><p class="lbl">画面の重さ</p>${pickRow("q", [["auto", "自動"], ...QN.map((n, i) => [i, n]).reverse()], conf.q)}<p class="pn" id="s-q"></p><p class="lbl">操作</p>${bar("s-look", "見回す感度", conf.look, .3, 2.5, "にぶい", "敏感")}<p class="lbl">場所の移りかた（「歩く」は、画面が大きく動きます）</p>${pickRow("c", [[true, "すぐに移る"], [false, "歩く"]], store.get("calm", true))}<p class="lbl">切り替わりの墨</p>${pickRow("i", [[.7, "ゆっくり"], [1, "ふつう"], [1.7, "はやい"], [0, "なし"]], conf.ink)}<p class="lbl">絵のタッチ</p>${pickRow("f", Object.entries(FX_NAMES), fxKey())}<p class="lbl">線（「ペンと淡彩」のとき。画面の重さが最軽量なら、ここで押すと強弱がつきます）</p>${pickRow("l", [[2, "強弱をつける"], [0, "均一"]], store.get("line", 1) === 1 ? World.quality > 0 ? 2 : 0 : store.get("line", 1))}<p class="lbl">音</p><div class="row tunes"><button id="s-snd"></button></div>${bar("s-music", "曲", conf.vol.music, 0, 1.5, "小", "大")}${bar("s-fx", "効果音", conf.vol.fx, 0, 1.5, "小", "大")}${bar("s-room", "店の物音", conf.vol.room, 0, 1.5, "小", "大")}<p class="lbl">蓄音機でかける曲</p>${pickRow("t", [...["theme", "waltz", "nocturne", "box"].map(k => [k, DISC[k][0] + "<small class=\"dn\">" + DISC[k][1] + "</small>"]), ["none", "曲なし"]], store.get("tune", "theme"))}${S ? "" : `<p class="lbl">夜のはじめと終わり（店の外の景色）</p>${pickRow("nt", [[1, "見る"], [0, "とばす"]], store.get("nt", 1))}<p class="lbl">オープニング</p><div class="row"><button id="o-op">オープニングを見る</button></div><p class="lbl">記録</p><div class="row"><button id="s-save">記録の引き継ぎ<small>別の端末で続きを遊ぶ</small></button></div>`}<div class="row"><button id="s-def">はじめの設定にもどす</button><button class="main" id="ok">もどる</button></div></div></div>`);
  const on = (k, f) => over.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { over.querySelectorAll(`[data-${k}]`).forEach(x => x.classList.toggle("main", x === b)); sound.play("pick"); f(b.getAttribute("data-" + k)) }), sl = (id, f) => $("#" + id).oninput = e => { f(+e.target.value); saveConf() }, qt = () => $("#s-q").textContent = gpuNote() + (conf.q === "auto" ? `端末に合わせて選び、重いときは自動で軽くします。いまは「${QN[World.quality]}」` : ["物の形と絵を簡略にして、読みこむ量も減らします。映りこみやほこりは出ません", "物の形と絵を簡略にし、映りこみとほこりを消します", "スマホ向きの、ほどよい細かさです", "いちばん細かく描きます。パソコン向き"][conf.q] + ((conf.q <= 1) !== Pack.lite ? "。形の細かさは、つぎに開いたときから変わります" : "")), sn = () => $("#s-snd").textContent = soundOn() ? "音を出す：入" : "音を出す：切"; qt(); sn();
  on("q", v => { conf.q = v === "auto" ? "auto" : +v; store.set("qauto", null); saveConf(); setQ(); qt() }); on("c", v => { store.set("calm", v === "true"); World.setCalm(v === "true") }); on("i", v => { conf.ink = +v; World.setInk(+v); saveConf(); World.snap() }); on("f", setFx); on("nt", v => store.set("nt", +v)); on("l", v => { store.set("line", +v); World.setLine(+v) }); on("t", v => { store.set("tune", v); bgm() });
  sl("s-look", v => conf.look = v); for (const k of ["music", "fx", "room"]) sl("s-" + k, v => { conf.vol[k] = v; setVols() }); $("#s-fx").onchange = () => sound.play("bell", .3); $("#s-snd").onclick = () => { store.set("sound", !soundOn()); if (!soundOn()) sound.on && sound.stop(); else if (S && !sound.on) sound.start(); sn(); label() };
  if ($("#o-op")) $("#o-op").onclick = () => { if (soundOn() && !sound.on) sound.start(); label(); uncast(); Opening.play(() => title(1)) }; if ($("#s-save")) $("#s-save").onclick = () => Save.open(() => settings(back)); $("#s-def").onclick = () => { Object.assign(conf, JSON.parse(JSON.stringify(CONF))); store.set("qauto", null); saveConf(); setQ(); setVols(); World.setInk(1); store.set("calm", true); World.setCalm(true); setFx("pen"); store.set("line", 1); World.setLine(1); settings(back) }; $("#ok").onclick = back;
}
function pause() {
  if (!running) return; running = false; show(`<div class="res"><div class="sheet"><h2>ひと休み</h2><p>休んでいるあいだは、火も客も止まります。</p><div class="row"><button id="p-set">設定<small>画面の重さ・感度・音</small></button><button id="p-reg">常連帳を見る</button><button id="p-home">店を閉める</button><button class="main" id="p-ok">つづける</button></div></div></div>`);
  const again = () => { running = true; pause() }; $("#p-ok").onclick = () => { hide(); running = true }; $("#p-home").onclick = title; $("#p-reg").onclick = () => regBook(again); $("#p-set").onclick = () => settings(again);
}
$("#b-pause").onclick = pause; const label = () => $("#b-sound").textContent = sound.on ? "音：入" : "音：切"; $("#b-sound").onclick = () => { sound.on ? sound.stop() : sound.start(); store.set("sound", sound.on); label() };
if (!store.get("mv2", false)) { store.set("mv2", true); store.set("calm", true) } World.setCalm(store.get("calm", true)); document.addEventListener("visibilitychange", () => sound.hush(document.hidden)); if (!store.get("mv3", false)) { store.set("mv3", true); if (store.get("tune", "theme") === "waltz") store.set("tune", "theme") } label();
/* 紙や金具の絵は、開店前に読んで開いておく。使うときに読みはじめると、紙だけ遅れて出る */
const PAPER = ["laid", "slip", "kraft", "manila", "ledger", "red", "wood", "leather", "brass", "edge", "edgeb", "ring", "blood", "seal", "seal0", ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => "st" + i)].map(k => `img/ui_${k}.webp`), KEEP = [...PAPER, KEEL_ART.stand, KEEL_ART.face].map(s => { const i = new Image(); i.src = s; return i });
const papers = Promise.race([Promise.all(KEEP.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 9000))]); { const w = document.createElement("div"); w.id = "warm"; w.setAttribute("aria-hidden", "true"); w.innerHTML = PAPER.map(s => `<i style="background-image:url(${s})"></i>`).join("") + `<img src="${KEEL_ART.face}" alt="">`; document.body.append(w) }
/* 開店の順番：客席だけ読んで題名を出し、残り（ほかの部屋・肉と道具・客の絵）は、題名を見ているあいだに裏で仕込む */
let FULL = false, LATE = 0;
(Pack.onTitle = p => { $("#load i").style.width = p * 70 + "%" })(Pack.p || 0), Pack.onWeak = v => { $("#load p") && ($("#load p").textContent = v ? "電波が弱いようです。つながるのを待っています" : "店の灯りをつけています") };
const first = World.init(cv, p => { $("#load i").style.width = 70 + p * 30 + "%" }).then(() => Promise.race([papers, new Promise(r => setTimeout(r, 2500))])).then(() => { World.dry = true; setQ(); World.setInk(conf.ink); World.setFx(fxKey()); World.setLine(store.get("line", 1)); World.pre = Opening.step; title(); if (!store.get("op")) Opening.gate(() => title(1)); else Opening.knock(() => { label(); title() }); World.dry = false; World.open(); $("#load").classList.add("gone"); setTimeout(() => $("#load").remove(), 1200); window.TITLE = 1 }).catch(e => { window.ERR = e.stack; $("#load p").textContent = "この端末では3Dを表示できませんでした。別のブラウザで開いてみてください。"; throw e });
const later = first.then(async () => {
  /* 届いた割合と、仕込みの進みぐあいを合わせて見せる。荷は三つに分かれて、並んで届く */
  const D = [0, 0, 0], KB = ["rooms", "art", "kit"]; let R = 0; const see = () => { LATE = .62 * (D[0] * .3 + D[1] * .18 + D[2] * .52) + .24 * R; waiting() }; Pack.onWeak = waiting; KB.forEach((k, i) => Pack.load(k, p => { D[i] = p; see() }));
  await World.rest(p => { R = p; see() }); await papers; const at = $("#over .title"); if (at) World.snap();  props(); for (const g of [P.steel, ...P.marks]) for (const o of [g, ...g.children]) o.layers.set(1); World.onTick(tick); LATE = .86; waiting(); await World.warm(); LATE = 1; FULL = true; World.full = true; dress(); if ($("#over .title") && !S && !Opening.on) sitTitle(1); if (prog.night >= 4) loadBig(); widen(prog.night >= 5); hang(); setTimeout(Opening.fetchArt, 4000); window.READY = 1;
}); later.catch(e => { window.ERR ||= e.stack });
/* 仕込みが終わるまえに夜を開けようとしたら、ボタンの上で待ってもらい、終わったらそのまま始める */
let held_ = null; const waiting = () => { if (held_?.b.isConnected) held_.b.innerHTML = `${Pack.weak() ? "<small>電波が弱いようです。届いたぶんから、つづけています</small>" : ""}仕込み中　${Math.min(99, Math.round(LATE * 100))}%` };
over.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (FULL || !b || b.matches("#o-op,#op-go,#o-how,#o-set,#ok,[data-c],[data-f],[data-t],[data-q],[data-i],[data-l],#s-snd,#s-def")) return; e.stopPropagation(); e.preventDefault(); if (held_) { if (held_.b.isConnected) return } const h = held_ = { b, t: b.innerHTML }; sound.play("pick"); waiting();
  try { await later; if (held_ === h) held_ = null; b.innerHTML = h.t; if (b.isConnected) b.click() } catch (e) { b.textContent = "通信が切れたようです。押すと読みなおします"; held_ = null; b.onclick = () => location.reload(); FULL = true }
}, true);
