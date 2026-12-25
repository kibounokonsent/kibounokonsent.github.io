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
const QUEUE = [[0, -3.45], [-1.15, -4.0], [1.1, -4.2]], BM = ["pot", "pan", "pan", "pot"];
const SLOT = [0, -.52, -1.04], FINPOS = { wine: .55, herb: .88, salt: 1.2 }, PX = [-1.3, -.7, -.05, .6, 1.15, .85], BOX3 = [.8, 4.2], CUTK = Object.keys(CUTS);
let S = null, running = false, busy = false, prog = Object.assign({ night: 0, stars: [], cleared: false, up: [], money: 0 }, store.get("prog", {}));
const SEAT = ["左の卓", "奥の卓", "右の卓"], job = k => !!S?.def.jobs.includes(k);
const has = k => prog.up.includes(k);

/* ---------- 動き（時間つきの変化） ---------- */
const tw = []; let now = 0;
function tween(d, f, e = k => 1 - Math.pow(1 - k, 3)) { return new Promise(done => tw.push({ t: 0, d, f, e, done })) }
const lerp = (a, b, k) => a + (b - a) * k, io = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function glide(o, to, d = .5, hop = 0, e = io) { const a = o.position.clone(); return tween(d, k => { o.position.lerpVectors(a, to, k); o.position.y += Math.sin(Math.PI * k) * hop }, e) }

/* ---------- 店に置いてある道具 ---------- */
const P = {};
function props() {
  BM.forEach((m, i) => { const g = World.use(m, "kitchen", { at: [World.BURN[i], 4.1, .975] }); if (m === "pan") g.rotation.y = i === 1 ? .5 : -.5; P["b" + i] = g; g.fire = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, s = World.spr(World.tex().tFlame); s.position.copy(W("kitchen", World.BURN[i] + Math.cos(a) * .168, 4.1 + Math.sin(a) * .168, .968)); s.center.set(.5, .1); s.scale.set(.05, .06, 1); s.visible = false; World.scene().add(s); g.fire.push(s) } });
  P.wine = World.use("sauceboat", "kitchen", { at: [FINPOS.wine, 2.32, .93] }); P.herb = World.use("herbpot", "kitchen", { at: [FINPOS.herb, 2.36, .93] }); P.salt = World.use("saltbox", "kitchen", { at: [FINPOS.salt, 2.32, .93] });
  CUTK.forEach((c, i) => { if (c === "bone") { const g = World.use("bonebox", "butchery", { at: [...BOX3, .919] }); g.rotation.y = -.16; g.sw = 0; g.ph = 0; g.box = 1; P.pbone = g; return } const g = World.use("hang_" + c, "butchery", { at: [PX[i], 3.05, [2.27, 2.25, 2.22, 2.2, 2.2][i]] }); g.sw = 0; g.ph = i * 1.7; P["p" + c] = g });
  P.cleaver = World.use("cleaver", "butchery"); P.saw = World.use("saw", "butchery"); for (const k of ["cleaver", "saw"]) { World.scene().add(P[k]); P[k].visible = false }
  P.restK = World.use("cleaver", "butchery", { at: [.62, 1.75, .945] }); P.restK.rotation.set(Math.PI / 2, 0, .5);
  // 花とろうそく
  P.flowers = World.TB.map(([x, y]) => { const g = World.use("herbpot", "dining", { at: [x + .02, y + .3, .752] }); g.scale.setScalar(.62); g.traverse(o => { if (o.isMesh && /leaf/.test(o.name)) {} }); const n = new T.Group(); for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(.017, 1), new T.MeshBasicMaterial({ color: [0x8a1020, 0xb02030, 0x6a0a18][i % 3] })); m.position.set((Math.random() - .5) * .15, .2 + Math.random() * .09, (Math.random() - .5) * .15); n.add(m) } g.add(n); return g });
  P.candles = []; const wax = new T.MeshBasicMaterial({ color: 0xc9a878 });
  for (const [r, x, y, z] of [["dining", -4.42, 3.4, 1.15], ["dining", -4.42, 4.6, 1.15], ["dining", 4.42, 6.2, 1.15], ["dining", -3.0, 7.86, 1.15], ["dining", 3.0, 7.86, 1.15], ["reception", 2.25, -2.35, 1.12], ["reception", -3.25, -4.6, 1.15]]) for (let i = 0; i < 3; i++) { const h = .1 + i * .045, a = i * 2.1, m = new T.Mesh(new T.CylinderGeometry(.017, .019, h, 10), wax); m.position.copy(W(r, x + Math.cos(a) * .035, y + Math.sin(a) * .035, z + h / 2)); World.scene().add(m); const f = World.addFlame(r, W(r, x + Math.cos(a) * .035, y + Math.sin(a) * .035, z + h + .018)); P.candles.push({ m, f }) }
  P.stone = new T.Mesh(new T.BoxGeometry(.26, .035, .085), new T.MeshBasicMaterial({ color: 0x3a3a35 })); P.stone.position.copy(W("butchery", -.52, 1.95, .952)); World.scene().add(P.stone); World.ST.hone = [["butchery", -.6, 1.28, 1.52], ["butchery", -.42, 1.96, .95], 40];
  { const a = World.use("limbs", "butchery", { at: [-2.08, 3.35, .3] }); a.scale.setScalar(1.5); World.use("hands", "butchery", { at: [1.5, 4.25, .93] }) }
  P.box = World.use("tinbox", "butchery", { at: [.36, 1.72, .935] }); gore();
  { const b = new T.Box3().setFromObject(World.rooms.dining.shellac).getCenter(V(0, 0, 0)); P.gram = b.add(V(0, .22, 0)) }
  P.line = new T.Mesh(new T.BoxGeometry(.004, .15, .28), new T.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: .75, toneMapped: false, depthTest: false })); const eg = new T.LineSegments(new T.EdgesGeometry(P.line.geometry), new T.LineBasicMaterial({ color: 0xffe2a0, transparent: true, depthTest: false, toneMapped: false })); eg.renderOrder = 7; P.line.add(eg); P.line.renderOrder = 6; P.line.visible = false; World.scene().add(P.line);
  P.hand = new T.Group(); World.cam().add(P.hand);
  P.stream = new T.Mesh(new T.CylinderGeometry(.004, .003, 1, 8), new T.MeshBasicMaterial({ color: 0x3a0410 })); P.stream.visible = false; World.scene().add(P.stream);
  dress();
}
/* 店の飾り。窓の外の触手、標本、骨、額の絵 */
let pulse = [];
function furnish() {
  const D = World.deco, q = Math.PI / 2, X = World.tentacle;
  // 客席
  D("goat", "dining", 0, 7.6, 3.38, 0, 1.45); D("jareye", "dining", -4.18, 5.72, .95, q, 1); D("jarhand", "dining", -4.2, 6.1, .95, q, 1); D("jarheart", "dining", -4.18, 6.46, .95, q + .5, 1); D("bottles", "dining", -4.36, 5.42, 1.316, q); D("bottles", "dining", -4.36, 6.2, 1.676, q); D("bottles", "dining", -4.36, 5.5, 1.676, q); D("jareye", "dining", -4.36, 6.5, 1.316, q, .85);
  [[-1.35, 1.35, 1], [-1, 4, 2], [-1, 7.1, 3], [1, 3.25, 4], [1, 5.75, 5]].forEach(([s, y, n]) => World.painting("dining", Math.sign(s) * 4.545, y, 2.35, .62, .86, s < 0 ? "-x" : "x", n));
  X("dining", [-3.05, 8.62, .15], { len: 3.3, rad: .15, dir: .12, curl: 1.5, seed: 1 }); X("dining", [-1.95, 8.32, .35], { len: 2.7, rad: .125, dir: -.12, curl: -2.6, seed: 4.2, face: .5 }); X("dining", [-2.45, 9.0, 4.1], { len: 2.4, rad: .12, dir: 3.0, curl: 1.8, seed: 7 });
  X("dining", [2.0, 8.36, .1], { len: 3.2, rad: .15, dir: .16, curl: 2.3, seed: 2.6, face: .5 }); X("dining", [3.15, 8.75, .3], { len: 2.9, rad: .13, dir: -.2, curl: -1.3, seed: 5.5 }); X("dining", [2.75, 9.05, 4.2], { len: 2.3, rad: .11, dir: 3.3, curl: -2.2, seed: 9 });
  World.blood("dining", "hand", [-2.2, 8.03, 1.75], [.34, .34], "y", { seed: 6, rot: .3, wet: .3 }); World.blood("dining", "hand", [2.95, 8.03, 1.62], [.34, .34], "y", { seed: 7, rot: -.25, wet: .3 });
  // 受付
  D("goat", "reception", 0, -5.28, 2.93, Math.PI, 1.15); D("coat", "reception", 2.5, -4.62, 1.72, Math.PI + .5, 1); D("jarhand", "reception", 2.4, -2.12, 1.12, -q, .95); [[-1, -.7, 6], [-1, -4.55, 7], [1, -.75, 8], [1, -4.5, 9]].forEach(([s, y, n]) => World.painting("reception", s * 3.345, y, 2.3, .6, .84, s < 0 ? "-x" : "x", n)); World.painting("reception", -3.322, -1.7, 2.0, .5, .68, "-x", 10);
  X("reception", [.62, -5.85, .1], { len: 2.7, rad: .12, dir: .05, curl: -2.0, seed: 3, turn: Math.PI, flip: 1 }); X("reception", [-.6, -6.1, 3.3], { len: 2.2, rad: .1, dir: 3.05, curl: 1.6, seed: 8, turn: Math.PI });
  // 厨房
  [["jareye", 2.76, 2.4, 1.37], ["jarheart", 2.76, 2.78, 1.37], ["jarhand", 2.76, 3.2, 1.37], ["jarhand", 2.76, 2.5, 1.8], ["jareye", 2.76, 3.3, 1.8]].forEach(([k, x, y, z]) => D(k, "kitchen", x, y, z, -q, .95)); for (const [y, z] of [[2.25, 1.37], [2.8, 1.37], [2.4, 1.8], [2.95, 1.8]]) D("bottles", "kitchen", -2.78, y, z, q, 1.1);
  [-2.45, -2.1, -1.7, 1.65, 2.0, 2.4].forEach((x, i) => D("hangherb", "kitchen", x, 3.35, 2.25, i, .95)); D("goat", "kitchen", 0, 3.42, 2.24, 0, .95);
  [["jarhand", -2.55, 1.24], ["jareye", -2.2, 1.24], ["jarheart", -1.88, 1.24], ["jareye", -1.95, 1.58], ["jarhand", 2.0, 1.24], ["jarheart", 2.4, 1.24], ["jareye", 2.58, 1.58]].forEach(([k, x, z]) => D(k, "kitchen", x, 4.56, z, 0, .92)); for (const [x, z] of [[-2.65, 1.58], [1.78, 1.58], [2.1, 1.58]]) D("bottles", "kitchen", x, 4.58, z, 0, 1);
  { const b = World.blood, K = "kitchen", o = { lamp: [0, 3.5, 2.2] }; b(K, "spat", [-1.75, 4.688, 1.35], [1.3, 1.3], "y", { seed: 5, k: .85, ...o }); b(K, "drip", [2.15, 4.689, 1.0], [1.1, .5], "y", { seed: 4, k: .8, ...o }); b(K, "pool", [-1.32, 2.2, .9315], [.42, .34], "z", { seed: 8, k: .9, ...o }); b(K, "spat", [1.45, 2.62, .932], [.5, .4], "z", { seed: 9, k: .8, ...o }) }
  // 解体所
  D("cage", "butchery", 2.02, 3.3, 2.72, .5, 1.02); D("grinder", "butchery", 1.86, 4.3, .919, .45, 1.15); D("goat", "butchery", -2.5, 2.85, 2.0, q - .15, 1.5); D("goat", "butchery", 2.55, 2.2, 2.1, -q + .1, 1.4); [["jareye", 3.1, 1.37], ["jarheart", 3.5, 1.37], ["jarhand", 3.9, 1.37], ["jarheart", 3.25, 1.74], ["jareye", 3.75, 1.74]].forEach(([k, y, z]) => D(k, "butchery", 2.53, y, z, -q, .95));
  pulse = [D("fleshy", "butchery", 1.95, 4.67, 2.15, 0, 1.25), D("fleshy", "butchery", -2.25, 4.67, 1.95, 0, 1.15), D("fleshy", "butchery", 2.67, 1.45, 1.45, -q, 1.1), D("fleshy", "butchery", -2.67, 4.0, 2.25, q, 1.1)];
  World.sigil("butchery", 0, 2.98, 1.2); const sg = World.sigil("butchery", 0, 1.95, .37); sg.position.y = .9342; sg.renderOrder = 1;
  const gl = World.spr(World.tex().tGlow, { a: .3, c: 0xff5a30 }); gl.position.set(-1, 1.3, -4.4); gl.scale.setScalar(1.1); World.rooms.butchery.g.add(gl); World.door = gl;
  World.blood("butchery", "pool", [-1.0, 4.2, .005], [1.3, .9], "z", { seed: 12, k: 1.05 }); World.blood("butchery", "drag", [-.75, 3.75, .0055], [1.7, .6], "z", { seed: 6, rot: 1.35 }); World.blood("butchery", "hand", [-1.42, 4.53, 1.05], [.3, .3], "y", { seed: 9, rot: .2 }); World.blood("butchery", "hand", [-.62, 4.53, .78], [.3, .3], "y", { seed: 10, rot: -.35 });
}
/* 血のあとと、壁の目 */
function gore() {
  const b = World.blood, B = "butchery", hang = { lamp: [0, 2, 2.3] };
  b(B, "pool", [.15, 2.95, .004], [2.3, 1.7], "z", { seed: 1, k: 1.15 }); b(B, "pool", [-1.05, 3.35, .005], [1.5, 1.2], "z", { seed: 2, rot: .8 }); b(B, "pool", [1.35, 3.1, .005], [1.3, 1.0], "z", { seed: 3, rot: 2 }); b(B, "drag", [-1.45, 1.35, .004], [2.5, .95], "z", { seed: 1, rot: .22 }); b(B, "drag", [.75, 1.0, .004], [1.9, .7], "z", { seed: 2, rot: -.5, k: .8 }); b(B, "spat", [-.2, 1.5, .006], [1.4, 1.1], "z", { seed: 4 });
  b(B, "spat", [-1.05, 4.688, 1.25], [1.9, 1.9], "y", { seed: 1, k: 1.1 }); b(B, "spat", [.35, 4.687, 1.5], [1.5, 1.7], "y", { seed: 2, rot: .3 }); b(B, "spat", [1.75, 4.688, 1.75], [1.5, 1.4], "y", { seed: 3, rot: -.5, k: .9 }); b(B, "drip", [-.3, 4.689, .95], [2.2, 1.0], "y", { seed: 1, k: .85 });
  b(B, "hand", [-2.69, 2.55, 1.28], [.36, .36], "-x", { seed: 1, rot: .3 }); b(B, "hand", [-2.69, 2.95, 1.05], [.36, .36], "-x", { seed: 2, rot: -.25 }); b(B, "hand", [-2.688, 3.3, .72], [.36, .36], "-x", { seed: 3, rot: -.7 }); b(B, "spat", [2.688, 3.2, 1.4], [1.9, 1.8], "x", { seed: 5 }); b(B, "drip", [2.689, 2.6, 1.25], [1.6, .9], "x", { seed: 2, k: .8 });
  b(B, "pool", [.02, 1.98, .9325], [.95, .62], "z", { seed: 6, k: .95 }); b(B, "spat", [-.35, 1.82, .933], [.7, .5], "z", { seed: 7 }); b(B, "drag", [.42, 2.12, .9335], [.7, .3], "z", { seed: 3, k: .8 }); b(B, "drip", [0, 1.548, .84], [1.62, .19], "y", { seed: 3, k: 1.1 });
  b("kitchen", "drag", [2.0, 1.25, .004], [1.6, .6], "z", { seed: 4, k: .75 }); b("kitchen", "hand", [2.888, .62, 1.3], [.32, .32], "x", { seed: 4, rot: .2, k: .8 }); b("dining", "drag", [3.6, 1.7, .004], [1.6, .5], "z", { seed: 5, k: .62, wet: .5 });
  furnish(); const E = World.addEye; for (const [y, z] of [[2.1, 1.95], [2.7, 2.6], [4.62, 2.05], [5.3, 2.75], [6.3, 1.9], [7.2, 2.4]]) { E("dining", -4.585, y, z, "-x", .15 + Math.random() * .08); E("dining", 4.585, y + .3, z + (y % 1 - .5) * .3, "x", .15 + Math.random() * .08) }
  for (const [x, z] of [[-3.9, 1.7], [-4.2, 2.8], [-1.35, 2.9], [1.4, 2.85], [-1.4, 1.75], [3.85, 2.9], [3.95, 1.8]]) E("dining", x, 7.985, z, "y", .16 + Math.random() * .07);
  for (const [x, z] of [[-2.7, 1.9], [-1.2, 2.75], [1.25, 2.8], [2.6, 2.0], [-2.2, 1.3], [2.3, 1.35]]) E("reception", x, -5.385, z, "y", .16 + Math.random() * .06); for (const y of [-1.4, -2.9, -4.2]) { E("reception", -3.385, y, 2.1 + (y % 1) * .5, "-x"); E("reception", 3.385, y - .3, 2.2 + (y % 1) * .6, "x") }
  setInterval(() => { if (running && World.room === B && !document.hidden) sound.play("drip") }, 2600);
}
function dress() { P.flowers.forEach(f => f.visible = has("flower")); P.candles.forEach(c => { c.m.visible = has("candle"); c.f.on = has("candle") }); P.stone.visible = !!S && job("sharp"); if (P.box) P.box.visible = !!S && job("things"); World.dread = (S ? S.def.dread : .22) * (has("candle") ? .5 : 1); [0, 1, 2, 3].forEach(i => P["b" + i].scale.setScalar(has("pan") ? 1.1 : 1)) }

/* ---------- 一晩の状態 ---------- */
function newNight(def, idx) {
  clearNight(); let o = [def.menu.at(-1)]; while (o.length < def.guests) o = o.concat(shuffle(def.menu)); o = shuffle(o.slice(0, def.guests));
  const kinds = Array.from({ length: def.guests }, (_, i) => i ? "" : "-"), put = (n, k) => { for (const i of shuffle(kinds.map((_, i) => i))) if (n && kinds[i] === "") { kinds[i] = k; n-- } }; put(def.silent, "silent"); put(def.picky, "picky");
  S = { def, idx, t: 0, next: 1, come: 0, guests: [], tray: [], burners: [null, null, null, null], plates: [null, null, null], sel: null, results: [], seq: 0, asked: 0, shapes: shuffle(FIG_KEYS), menu: o, kinds, mode: null, dark: null, darkDone: false, dirty: [null, null, null], edge: 1, wind: 1, fine: 0, things: 0, pay: 0, sat: Math.floor(Math.random() * 4) }; sound.wound(true); World.spin = 1; dress();
}
function clearNight() { if (!S) return; S.dirty.forEach(d => d && d.forEach(o => o.removeFromParent())); S.satan?.dispose(); $("#satan").classList.remove("on"); for (const g of S.guests) g.sh?.dispose(); for (const o of Object.values(S.obj || {})) o.removeFromParent(); S.burners.forEach(b => b?.g?.removeFromParent()); S.plates.forEach(p => p?.g?.removeFromParent()); S.guests.forEach(g => g.dg?.removeFromParent()); endMode(true); P.hand.clear(); handKey = ""; if (S.dark) relight(); BM.forEach((m, i) => fire(i, false)); sound.burn(0) }

/* ---------- 注文と手持ちのつながり ---------- */
const holds = () => S.guests.filter(g => g.st === "hold"), selItem = () => S.tray.find(i => i.id === S.sel), freeSeat = () => [0, 1, 2].find(n => !S.dirty[n] && !S.guests.some(g => g.seat === n));
const limit = () => S.def.patience * (has("flower") ? 1.3 : 1), anger = g => clamp((g.wt || 0) / limit(), 0, 1), patience = g => 1 - anger(g);
const HANDS = { cut: 1, fin: 1, shadow: 1, serve: 1, pick: 1, rage: 1, hone: 1 };   // 手がふさがっているあいだ、火は進まない
const orderFor = (cut, m) => holds().find(g => g.dish.cut === cut && !(pipeline().get(g.id)?.n >= 3)) || holds().find(g => g.dish.cut === cut);
const methodOf = c => (holds().find(g => g.dish.cut === c)?.dish || DISHES.find(d => d.cut === c)).method, finishOf = c => (holds().find(g => g.dish.cut === c)?.dish || DISHES.find(d => d.cut === c)).finish;
const matchDish = g => { const L = S.tray.filter(i => i.kind === "dish" && i.cut === g.dish.cut && i.method === g.dish.method && i.finish === g.dish.finish); return L.find(i => i.done === (g.spec || "normal") && fits(g.taste, i.p)) || L.find(i => fits(g.taste, i.p)) || L[0] };
function pipeline() {
  const pool = [...S.tray.map(i => ({ i, n: i.kind === "dish" ? 4 : 1 })), ...S.plates.filter(Boolean).map(i => ({ i, n: 3 })), ...S.burners.filter(Boolean).map(b => ({ i: b.item, n: 2, m: b.m }))].sort((a, b) => b.n - a.n), out = new Map();
  for (const g of holds()) { const k = pool.findIndex(p => !p.used && p.i.cut === g.dish.cut && (p.n < 4 || p.i.finish === g.dish.finish) && (p.n === 1 || (p.i.method || p.m) === g.dish.method)); if (k >= 0) { pool[k].used = true; out.set(g.id, pool[k]) } }
  return out;
}
const needCuts = () => { const q = pipeline(); return holds().filter(g => !q.has(g.id)).map(g => g.dish.cut) };

/* ---------- 火加減 ---------- */
const DUR = { pan: 27, pot: 33 }, LOW = .1, BAND = { rare: [.60, .75], normal: [.75, .94], well: [.94, 1.14] }, BURNT = 1.45;
const dur = b => DUR[b.m] * (has("pan") ? 1.35 : 1), pct = b => b.t / dur(b);
const FLIP = [.26, .52], STIR = [[.18, .34], [.42, .58]];
const picky = () => S.def.picky > 0;
/* いま鍋に手を出すと何になるか */
function act(b) {
  const p = pct(b);
  if (b.m === "pan" && !b.flip && p >= .20 && p < .60) return "flip";
  if (b.m === "pot") { const i = STIR.findIndex(([a, z], i) => !b.stir[i] && p >= a && p < z); if (i >= 0) return "stir" }
  return p >= .60 ? "lift" : null;
}
const calls = b => { const p = pct(b); return (b.m === "pan" && !b.flip && p >= FLIP[0] && p < FLIP[1]) || (b.m === "pot" && STIR.some(([a, z], i) => !b.stir[i] && p >= a && p < z)) || p >= (picky() ? BAND.rare[0] : BAND.normal[0]) };

/* ---------- 次にすること ---------- */
function hint() {
  const G = S.guests, q = pipeline();
  if (S.mode) return [S.mode.tip, null];
  if (S.dark) return [`明かりが消えた。ろうそくに火をつける　${S.dark.lit}／${S.dark.spots.length}`, S.dark.spots.find(s => !s.lit)?.r];
  const b = S.burners.find(b => b && calls(b)); if (b) { const a = act(b); return [a === "flip" ? "肉をひっくり返す" : a === "stir" ? "吹きこぼれそう。かき混ぜる" : "火から上げる", "kitchen"] }
  if (S.wind <= 0) return ["音楽が止まった。蓄音機のねじを巻く", "dining"];
  if (G.some(g => g.st === "hold" && matchDish(g))) return ["料理を客席へ運ぶ", "dining"];
  const p = S.plates.find(Boolean); if (p) return [`${CUTS[p.cut].name}を「${FINISHES[finishOf(p.cut)]}」で仕上げる`, "plate"];
  const c = S.tray.find(i => i.kind === "cut" && holds().some(g => g.dish.cut === i.cut)); if (c && S.burners.some((b, i) => !b && BM[i] === methodOf(c.cut))) return [`${CUTS[c.cut].name}を${METHODS[methodOf(c.cut)]}`, "kitchen"];
  if (G.some(g => g.st === "ask")) return ["注文を聞く", "dining"];
  if (G.some(g => g.st === "wait") && freeSeat() == null && S.dirty.some(Boolean)) return ["汚れた卓を片づける", "dining"];
  if (G.some(g => g.st === "wait") && freeSeat() != null) return ["受付の客を席へ案内する", "reception"];
  const n = needCuts(); if (n.length && job("sharp") && S.edge < .4) return ["刃がなまっている。砥石で研ぐ", "butchery"]; if (n.length) return [`解体所で「${CUTS[n[0]].name}」を切り分ける`, "butchery"];
  if (S.dirty.some(Boolean)) return ["汚れた卓を片づける", "dining"]; if (S.burners.some(Boolean)) return ["火が通るのを待つ", "kitchen"];
  if (G.some(g => g.st === "eat")) return ["客が食べている", "dining"];
  return ["次の客を待つ", "reception"];
}

/* ---------- 画面の上の札と伝票 ---------- */
let sig = "", hung = new Set(), lsig = "";
function ui() {
  if (!S) return; const q = pipeline(), G = S.guests, H = holds(), h = hint(); $("#h-night").textContent = S.def.name; $("#h-left").textContent = `残りの客 ${S.def.guests - S.results.length}`;
  const cnt = { reception: G.filter(g => g.st === "wait").length, dining: G.filter(g => g.st === "ask" || (g.st === "hold" && matchDish(g))).length + S.dirty.filter(Boolean).length + (S.wind <= 0 ? 1 : 0), kitchen: S.burners.filter(b => b && calls(b)).length, butchery: 0 }, near = World.room;
  const k = JSON.stringify([H.map(g => g.id + ":" + (q.get(g.id)?.n || 0)), S.tray.map(i => i.id), S.sel, cnt, near, h, !!S.mode]); if (k === sig) return; sig = k;
  $("#hint").textContent = h[0]; $("#hint").dataset.r = h[1] || ""; $("#hint").classList.toggle("tip", !h[1]);
  $("#tickets").innerHTML = H.map(g => { const n = q.get(g.id)?.n || 0, d = g.dish, nw = !hung.has(g.id); hung.add(g.id); return `<button class="tk ${nw ? "nw" : ""}" data-t="${g.id}"><b>${d.name}</b><u>${SEAT[g.seat]}</u><ol><li class="${n >= 1 ? "ok" : ""}">${CUTS[d.cut].name}${g.taste ? `<em>${g.taste.name}</em>` : ""}</li><li class="${n >= 3 ? "ok" : ""}">${METHODS[d.method]}${g.spec ? `<em>${(d.method === "pot" ? DONE_POT : DONE)[g.spec]}</em>` : ""}</li><li class="${n >= 4 ? "ok" : ""}">${FINISHES[d.finish]}</li></ol><span class="wax"><i data-w="${g.id}"></i></span></button>` }).join("");
  $("#tray").innerHTML = S.tray.map(i => `<button class="it" data-i="${i.id}" aria-pressed="${i.id === S.sel}"><img src="img/${i.kind === "cut" ? "raw_" : "dish_"}${i.cut}.webp" alt=""><span>${i.kind === "cut" ? CUTS[i.cut].name : CUTS[i.cut].name + "の皿"}</span></button>`).join("");
  $("#rooms").innerHTML = Object.entries(ROOMS).map(([k, n]) => `<button data-r="${k}" aria-current="${k === near}">${n}${cnt[k] ? `<i>${cnt[k]}</i>` : ""}</button>`).join("");
}
let toastT; function toast(s, ms = 2300) { const t = $("#toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), ms) }
/* 3D の中の位置についてくる札 */
const L = new Map();
function lab(id, html, cls, pos) { let e = L.get(id); if (!e) { e = { el: document.createElement("div") }; labels.append(e.el); L.set(id, e) } if (e.h !== html) { e.el.innerHTML = html; e.h = html } if (e.c !== cls) { e.el.className = "lb " + cls; e.c = cls } e.pos = pos; e.seen = true }
function drawLabels() {
  L.forEach(e => e.seen = false); if (S && running) marks(); L.forEach((e, id) => { if (!e.seen) { e.el.remove(); L.delete(id); return } const p = World.toScreen(e.pos); e.el.style.display = p.ok || e.c === "say" && Math.abs(p.x / innerWidth - .5) < .5 ? "" : "none"; const w = e.el.offsetWidth / 2 + 8; e.el.style.transform = `translate(${clamp(p.x, w, innerWidth - w)}px,${e.c === "say" ? Math.max(p.y, e.el.offsetHeight + 64) : p.y}px)` });
}
const HZ = [1.52, 1.58, 1.58, 1.66, 1.74], LP = (c, i) => c === "bone" ? W("butchery", BOX3[0], BOX3[1] - .3, .98) : W("butchery", PX[i], 2.9, HZ[i]);
const lift = s => ({ small: .34, wide: .06 }[s.k] || 0), gv = g => g.sh.G.position;
function marks() {
  const r = World.room, mv = !!World.rig.path, m = S.mode;
  if (S.dark) for (const [i, s] of S.dark.spots.entries()) if (!s.lit && s.r === r) lab("d" + i, "火", "mark warm", s.p);
  if (r === "dining" && !mv && !m) { S.dirty.forEach((d, n) => d && lab("c" + n, "片づけ", "mark small", W("dining", World.TB[n][0], World.TB[n][1] - .1, 1.0))); if (job("wind") && S.wind < .3) lab("wind", "ねじ", "mark warm", P.gram) }
  if (r === "butchery" && !mv && !m && job("sharp") && S.edge < .8) lab("hone", "研ぐ", "tag" + (S.edge < .4 ? " need" : ""), W("butchery", -.52, 1.78, .95));
  if (m?.kind === "cut" && m.items) m.items.forEach((q, i) => lab("i" + i, "", "glint", q.o.position));
  for (const g of S.guests) {
    if (!g.sh || g.sh.r !== r && !(r === "dining" && g.st === "walk")) continue; const p = gv(g).clone(); p.y += g.sh.headY() * (g.sh.bigv || 1) + .12;
    if (g.say) { lab("s" + g.id, g.say, "say", p.add(V(0, .02, 0))); continue }
    if (mv || m) continue; if (g.st === "wait" && r === "reception") lab("g" + g.id, "案内", "mark", p); if (g.st === "ask") lab("g" + g.id, "注文", "mark", p); if (g.st === "hold" && S.tray.some(i => i.kind === "dish")) lab("g" + g.id, "配膳", "mark", p);
  }
  if (mv && r !== "kitchen") return;
  if (r === "butchery" && !m) { const n = needCuts(); S.def.menu.forEach(id => { const c = dishOf(id).cut, i = CUTK.indexOf(c); lab("p" + c, CUTS[c].name, "tag hang" + (n.includes(c) ? " need" : ""), LP(c, i)) }) }
  if (r === "kitchen" && !(m && m.kind === "fin")) {
    const it = selItem(); BM.forEach((k, i) => { const b = S.burners[i], x = World.BURN[i]; if (b) lab("b" + i, gauge(b), "gwrap", W("kitchen", x, 4.1, b.m === "pot" ? 1.52 : 1.42)); else if (it?.kind === "cut" || !S.tray.length) lab("bt" + i, METHODS[k], "tag" + (it?.kind === "cut" && methodOf(it.cut) === k ? " need" : ""), W("kitchen", x, 4.1, k === "pot" ? 1.27 : 1.12)) });
    if (World.rig.st === "plate" || S.plates.some(Boolean)) { const p = S.plates.find(Boolean); for (const [k, x] of Object.entries(FINPOS)) lab("f" + k, k === "wine" ? "ソース" : FINISHES[k], "tag" + (p && finishOf(p.cut) === k ? " need" : ""), W("kitchen", x, 2.02, .93)) }
  }
}
const arc = (a, b, r = 38) => { const p = t => [50 + r * Math.sin(t * 6.283), 50 - r * Math.cos(t * 6.283)], [x1, y1] = p(a), [x2, y2] = p(b); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}` };
/* 右上の鍋：どの部屋にいても火加減が見え、強火と弱火を切りかえられる */
let stT = 0; const stE = [];
function stove(dt) {
  if ((stT -= dt) > 0) return; stT = .1; S.burners.forEach((b, i) => {
    let e = stE[i]; if (!e) { e = stE[i] = document.createElement("div"); e.className = "sv"; e.innerHTML = `<button class="g" data-b="${i}"></button><button class="f" data-f="${i}"></button>`; $("#stove").append(e) } const on = !!b; if (e.on !== on) { e.on = on; e.classList.toggle("on", on) } if (!b) return;
    const h = gauge(b); if (e.h !== h) { e.h = h; e.firstChild.innerHTML = h; e.firstChild.setAttribute("aria-label", `${CUTS[b.item.cut].name}の${METHODS[b.m]}具合`) } const t = `<b>${CUTS[b.item.cut].name}</b>${b.low ? "弱火" : "強火"}`; if (e.t !== t) { e.t = t; e.lastChild.innerHTML = t; e.lastChild.classList.toggle("low", !!b.low) } });
}
$("#stove").onclick = e => { const b = e.target.closest("button"); if (!b || !running || S.mode?.lock) return; if (b.dataset.f) { const q = S.burners[+b.dataset.f]; if (q) { q.low = !q.low; stT = 0; sound.play("pick"); toast(q.low ? "弱火にした。ほとんど火は進まない" : "強火に戻した", 1300) } } else go("kitchen") };
function gauge(b) {
  const p = pct(b), a = act(b), hot = calls(b), z = picky() ? Object.keys(BAND) : ["normal"], f = x => x / BURNT, n = b.m === "pan" ? (b.flip ? [] : [FLIP]) : STIR.filter((_, i) => !b.stir[i]);
  const cur = Object.keys(BAND).find(k => p >= BAND[k][0] && p < BAND[k][1]), txt = p > 1.04 ? "焦げる" : hot && a === "flip" ? "返す" : hot && a === "stir" ? "混ぜる" : hot && cur ? (picky() ? { rare: "赤め", normal: "ふつう", well: "よく" }[cur] : "今！") : "";
  return `<svg class="gauge ${hot ? "now" : ""}" viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="38"/>${n.map(q => `<path class="n" d="${arc(f(q[0]), f(q[1]))}"/>`).join("")}${z.map(k => `<path class="z ${k}" d="${arc(f(BAND[k][0]), f(BAND[k][1]))}"/>`).join("")}<line class="p" x1="50" y1="25" x2="50" y2="5" transform="rotate(${(f(p) * 360).toFixed(0)} 50 50)"/><text x="50" y="57">${txt}</text></svg>`;
}

/* ---------- 移動 ---------- */
function go(st) { if (S?.mode?.lock) return; if (S?.mode && S.mode.kind !== "fin") endMode(true); else if (S?.mode) endMode(true); if (st !== World.rig.st) { sound.play("pick"); sound.place(World.ST[st][0][0]); return World.moveTo(st).then(face) } face(); return Promise.resolve() }
/* 縦長の画面では、いま用のあるものの方を向く */
function face() {
  if (innerWidth > innerHeight * 1.15 || !S || S.mode || World.rig.path) return; const r = World.rig.st, G = S.guests; let p = null;
  if (S.dark) { const s = S.dark.spots.find(s => !s.lit && s.r === World.room); if (s) p = s.p }
  else if (r === 'dining' && S.wind <= 0) p = P.gram; else if (r === 'dining') { const g = G.find(g => g.st === 'hold' && matchDish(g)) || G.find(g => g.st === 'ask') || G.find(g => g.st === 'walk' && g.seat != null); if (g) p = W('dining', ...World.TB[g.seat], 1) }
  else if (r === 'butchery') { const n = needCuts()[0]; if (n) p = n === 'bone' ? W('butchery', ...BOX3, 1.1) : W('butchery', PX[CUTK.indexOf(n)], 3.05, 1.9) }
  else if (r === 'plate') { const q = S.plates.find(Boolean); if (q) p = W('kitchen', FINPOS[finishOf(q.cut)] * .8 + SLOT[S.plates.indexOf(q)] * .2, 2.3, 1) }
  if (p) World.yawTo(p); else World.rig.dyaw = 0;
}
let glT; function glance(st, ms) { return; World.moveTo(st, { d: .7 }); clearTimeout(glT); glT = setTimeout(() => { if (World.rig.st === st && !S?.mode) World.moveTo(World.ST[st][0][0]) }, ms) }
World.onStep = () => sound.play("step");
addEventListener("keydown", e => { if (!running || e.ctrlKey || e.metaKey) return; const r = Object.keys(ROOMS)[+e.key - 1]; if (r) go(r); if (e.key === "Escape") pause() });
$("#bar").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || !running || S.mode?.lock) return; const d = b.dataset;
  if (d.r) go(d.r); if (d.i) { S.sel = +d.i; sound.play("pick"); const it = selItem(); go(it.kind === "dish" ? "dining" : "kitchen") }
  if (d.t) { const n = pipeline().get(+d.t)?.n || 0; go(n === 0 ? "butchery" : n < 3 ? "kitchen" : n === 3 ? "plate" : "dining") }
});
/* 汚れた卓・ねじ */
function clean(n) { const d = S.dirty[n]; if (!d || d.busy) return; d.busy = 1; sound.play("wipe"); const s = S; tween(.7, k => d.forEach(o => o.traverse(m => { if (m.material?.uniforms?.k) m.material.uniforms.k.value = 1 - k; else if (o.name === "left") o.position.y = o.userData.y + k * .25 }))).then(() => { d.forEach(o => o.removeFromParent()); if (S === s) s.dirty[n] = null }) }
function wind() { S.wind = 1; sound.play("wind"); setTimeout(() => sound.wound(true), 800); World.spin = S.dark ? .25 : 1; toast("ねじを巻いた。曲が、また流れる") }
$("#hint").onclick = () => { const r = $("#hint").dataset.r; if (running && r) go(r) };

/* ---------- 客 ---------- */
function enter(i) {
  const g = { id: ++S.seq, st: "come", seat: null, dish: dishOf(S.menu[i]), kind: S.kinds[i], pen: 0 }; if (g.kind === "picky") g.spec = pick(["rare", "well"]); if (job("taste") && g.kind !== "picky" && Math.random() < .6) g.taste = pick(TASTES);
  g.sh = World.shade(S.shapes[i % S.shapes.length], "reception"); g.sh.G.position.copy(W("reception", 0, -5.05, 0)); World.flash(.9); sound.play("creak"); setTimeout(() => sound.play("bell", .22), 700); S.guests.push(g); reQueue();
}
function reQueue() { S.guests.filter(g => g.st === "come" || g.st === "wait").forEach((g, i) => { const [x, y] = QUEUE[i]; walk(g, [["reception", x, y]], 1.0).then(ok => { if (ok && g.st === "come") g.st = "wait" }) }) }
/* 影が歩く。途中で行き先が変わったら前の歩みはやめる */
function walk(g, pts, sp) {
  const P0 = [g.sh.G.position.clone(), ...pts.map(p => W(p[0], p[1], p[2], 0))], c = P0.length > 2 ? new T.CatmullRomCurve3(P0, false, "centripetal") : new T.LineCurve3(...P0), len = Math.max(.01, c.getLength()), id = g.wk = (g.wk || 0) + 1;
  return tween(len / sp, k => { if (g.wk !== id || g.sh.dead) return; c.getPointAt(k, g.sh.G.position); g.sh.G.position.y = Math.abs(Math.sin(k * len * 3.2)) * .035 * (k < 1 ? 1 : 0) }, k => k).then(() => g.wk === id);
}
async function seatGuest(g) {
  const n = freeSeat(); if (n == null) return toast("席がいっぱい。先に料理を出そう"); const [x, y] = World.TB[n]; g.seat = n; g.st = "walk"; sound.play("bell", .2); toast(pick(["い、いらっしゃいませ……", "こ、こちらへどうぞ……", "お席へ、ご案内します……"]));
  const p = g.sh.G.position; walk(g, [["reception", -.8, -1.7], ["dining", -.42, 0], ["dining", x < 0 ? x * .4 : -.3, 1.7], ["dining", x + (x > 1 ? -1.0 : 1.0), y - .1], ["dining", x + (x > 1 ? -.6 : .6), y + .95], ["dining", x, y + .84]], 2.35).then(() => { g.sh.seat = 1; g.st = "ask"; tween(.4, k => { g.sh.G.scale.setScalar(1 - .19 * k); g.sh.G.position.y = lift(g.sh) * k }) });
  setTimeout(() => { g.sh.r = "dining" }, 900); reQueue(); await wait(650); if (running) go("dining");
}
async function takeOrder(g) {
  if (g.busy || S.guests.some(x => x.busy)) return; g.busy = true; await go("table" + g.seat); g.busy = false; if (g.st !== "ask" || !running || S.mode) return;
  if (g.kind === "silent" && !g.told) return askShadow(g);
  g.st = "hold"; g.t0 = S.t; g.wt = 0; const s = g.spec && (g.dish.method === "pot" ? DONE_POT : DONE)[g.spec];
  say(g, g.kind === "silent" ? pick(LINES.nod) : g.spec ? pick(LINES.picky).replace("{d}", g.dish.name).replace("{s}", s) : pick(LINES.order).replace("{d}", g.dish.name) + (g.taste ? `<br>${pick(LINES.taste).replace("{t}", g.taste.name)}` : ""), 4); sound.play("write"); sound.play("hang"); S.asked++;
  await wait(2300); if (S.def.dark && S.asked >= S.def.dark && !S.darkDone && running) blackout();
}
function say(g, s, d) { g.say = s; g.sayT = S.t + d }
/* 口をきかない客：壁の影が、食べたいものの形になる */
async function askShadow(g) {
  const [x, y] = World.TB[g.seat]; S.mode = { kind: "shadow", lock: true, tip: "壁の影を見て、注文を選ぶ" }; say(g, "……", 2.2); World.setLevel(.3); sound.play("shadow"); const sx = x + (g.seat === 2 ? -1.75 : 1.75); World.wallShadow(g.sh, "dining", sx, 7.62, .5, 1.5, .97); World.wallIcon(g.sh, g.dish.cut, 0);
  World.moveTo("table" + g.seat, { d: .1 }); World.rig.dyaw = (g.seat === 2 ? -.17 : .17); World.rig.dpit = .1; await wait(2100); if (!S.mode) return; World.wallIcon(g.sh, g.dish.cut, 1); await wait(1500); if (!S.mode) return;
  const o = shuffle([g.dish.id, ...shuffle(S.def.menu.filter(m => m !== g.dish.id)).slice(0, 2)]), box = document.createElement("div"); box.className = "choose"; box.innerHTML = o.map(k => `<button data-k="${k}"><img src="img/dish_${k}.webp" alt=""><b>${dishOf(k).name}</b></button>`).join(""); game.append(box); S.mode.el = box;
  box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k !== g.dish.id) { g.pen += 7; b.disabled = true; sound.play("stamp"); say(g, pick(LINES.shake), 1.6); return } g.told = true; endMode(true); World.setLevel(1); g.sh.wallO = 0; World.wallIcon(g.sh, null, 0); World.rig.dpit = World.rig.dyaw = 0; takeOrder(g) };
}
function serve(g, it) {
  const D = S.tray.filter(i => i.kind === "dish"); if (!D.length) return toast(`待っているのは「${g.dish.name}」`); if (!it && D.length === 1 && matchDish(g)) it = D[0]; if (it) return bring(g, it);
  const box = document.createElement("div"); box.className = "choose"; box.innerHTML = D.map(d => `<button data-k="${d.id}"><img src="img/dish_${d.cut}.webp" alt=""><b>${dishOf(d.cut).name}${S.def.picky ? `<small>${{ rare: "赤め", normal: "ふつう", well: "よく焼き", burnt: "焦げ" }[d.done]}</small>` : ""}${job("taste") ? `<small>${who(d.p)}</small>` : ""}</b></button>`).join("") + `<button class="no" data-k="x"><b>やめる</b></button>`; game.append(box); S.mode = { kind: "pick", lock: true, tip: `${SEAT[g.seat]}の客に、どの皿を出す？`, el: box };
  box.onclick = e => { const b = e.target.closest("button"); if (!b) return; endMode(true); if (b.dataset.k !== "x") bring(g, D.find(d => d.id === +b.dataset.k)); else sound.play("pick") };
}
async function bring(g, it) {
  const s = S; S.tray = S.tray.filter(x => x !== it); S.sel = S.tray.find(x => x.kind === "dish")?.id ?? S.tray[0]?.id ?? null; g.st = "eat"; g.sh.ang = g.sh.mo = 0; const d = g.dish;
  const hit = (it.cut === d.cut) + (it.method === d.method) + (it.finish === d.finish), want = g.spec || "normal", ord = ["rare", "normal", "well"], i0 = ord.indexOf(it.done), i1 = ord.indexOf(want), off = it.done === "burnt" ? 3 : Math.abs(i0 - i1), kq = it.kq * [1, .5, .15, .05][off];
  const why = it.thing ? "thing" : it.cut !== d.cut || it.method !== d.method ? "wrong" : it.done === "burnt" ? "burnt" : i0 < i1 && it.done === "rare" ? "raw" : off >= 2 ? "over" : null;
  g.score = clamp(Math.round(hit * 15 + it.cq * 15 + kq * 17 + it.fq * 10 + patience(g) * 13 - g.pen - (fits(g.taste, it.p) ? 0 : 18)), 5, 100); g.tip = !why && g.taste && fits(g.taste, it.p) ? 4 : 0; if (why) g.score = Math.min(g.score, 20); g.rank = why ? "bad" : g.score >= 85 ? "great" : g.score >= 68 ? "good" : "okay";
  const [x, y] = World.TB[g.seat]; S.mode = { kind: "serve", lock: true, tip: "" }; await World.moveTo("plate" + g.seat, { d: .8 }); if (S !== s) return;
  const dg = g.dg = World.use("dish_" + it.cut, "dining"), lid = World.use("cloche", "dining"); dress3(dg, it); dg.add(lid); lid.position.y = .005; dg.scale.setScalar(.86); World.scene().add(dg); const to = W("dining", x, y - .12, .752); dg.position.copy(to).add(V(.1, .3, .35)); await glide(dg, to, .55); sound.play("plate"); await wait(420); if (S !== s) return;
  sound.play("cloche"); for (let i = 0; i < 9; i++) setTimeout(() => World.puff(to.clone().add(V((Math.random() - .5) * .16, .08, (Math.random() - .5) * .16)), { l: 2.4, a: .5, z: .08, g: .34, vy: .22 }), i * 70);
  tween(.9, k => { lid.position.set(.34 * k, .005 + Math.sin(k * 2) * .3, -.05 * k); lid.rotation.z = -.9 * k; lid.traverse(o => { if (o.isMesh) o.visible = k < .97 }) }); await wait(900); if (S !== s) return; if (S.mode) World.moveTo("table" + g.seat, { d: .9 }); await wait(700); if (S !== s) return;
  sound.play("cutlery"); g.sh.mo = .5; if (why) { await wait(1000); if (S !== s) return; S.mode = null; return rage(g, why) }
  const mild = !fits(g.taste, it.p) ? `${g.taste.name}がいいと、言ったのに。` : hit < 3 ? "味つけが、頼んだものと違う。……まあ、いい。" : off ? (i0 < i1 ? "……少し、早かったな。" : "……少し、火が入りすぎだ。") : null; say(g, mild || (g.tip ? pick(LINES.fit).replace("{t}", g.taste.name) : pick(LINES[g.rank])), 3); setTimeout(() => { if (!g.sh.dead) g.sh.mo = 0 }, 900); endMode(true); g.until = S.t + 4.6;
}
/* 客が怒る → サタンが止める → 給料から引かれる */
async function rage(g, why) {
  const s = S, back = World.rig.st, n = FINE[why], [x, y] = World.TB[g.seat], ok = () => S === s && !g.sh.dead; S.mode = { kind: "rage", lock: true, tip: "" }; g.say = null; g.mad = 1; $("#toast").classList.remove("on");
  await World.moveTo("table" + g.seat); if (!ok()) return; g.sh.ang = 1; g.sh.mo = 1; g.sh.big = 1.22; World.setLevel(.26); World.flash(1.6); World.rig.shake = 1; sound.play("roar"); say(g, pick(RAGE[why]), 2.6); await wait(1900); if (!ok()) return;
  const p0 = g.sh.G.position.clone(), p1 = p0.clone().lerp(World.cam().position.clone().setY(p0.y), .42); sound.play("growl", .7); g.say = null; await tween(.55, k => g.sh.G.position.lerpVectors(p0, p1, k), k => k * k); if (!ok()) return; await wait(350); if (!ok()) return;
  // 明かりが落ち、うしろにサタンが立つ
  World.setLevel(.03); sound.play("satan"); const sn = s.satan = World.shade("satan", "dining"); sn.G.position.copy(W("dining", x + (g.seat === 2 ? -.62 : .62), Math.min(7.5, y + 1.5), 0)); sn.G.scale.setScalar(1.22); sn.u.uGold.value = 1; sn.vis = 1; sn.wallO = 0; g.sh.mo = 0;
  tween(.7, k => g.sh.G.position.lerpVectors(p1, p0, k)); await wait(900); if (!ok()) return; const L = SATAN[s.sat++ % SATAN.length], box = $("#satan"); let skip; const line = async (t, ms) => { box.innerHTML = `<b>サタン</b>${t}`; box.classList.add("on"); await Promise.race([wait(ms), new Promise(r => skip = r)]) }; box.onclick = () => skip?.();
  await line(L[0], 2300); if (!ok()) return; g.sh.ang = 0; g.sh.big = 1; World.setLevel(.3); await line(L[1].replace("{n}", n), 3000); if (!ok()) return; box.classList.remove("on"); s.fine += n; g.fine = (g.fine || 0) + n; sound.play("coin"); coin("−" + n); sn.vis = 0; World.setLevel(s.dark ? .045 + s.dark.lit * .13 : 1); setTimeout(() => { sn.dispose(); if (s.satan === sn) s.satan = null }, 1300);
  await wait(700); if (!ok()) return; s.mode = null; if (why === "late" && !g.burst) { g.burst = 1; g.mad = 0; g.wt = limit() * .5 } else { if (why === "late" || why === "left") g.score = 0; g.rank = "bad"; leave(g) }
  if (back !== World.rig.st && !/^(table|plate[0-2])/.test(back)) go(back); else World.moveTo("dining");
}
function coin(t) { const f = document.createElement("div"); f.className = "coin" + (t[0] === "−" ? " minus" : ""); f.textContent = "銀貨 " + t; game.append(f); setTimeout(() => f.remove(), 2200) }
function dress3(dg, it) { dg.children.forEach(m => { if (m.name === "sh" || !m.material?.defines) return; if (m.name === "fin") m.visible = !!it.finish && it.finish === dishOf(it.cut).finish; const d = it.done; if (m.name === "base" && /./.test(m.name) && m.material.defines.VC) { const c = m.material.uniforms.uTint.value, n = m.material.uniforms.uRough.value; if (d === "burnt") c.setScalar(n > .13 ? .42 : 1) } }) }
const RANK = { great: "大満足", good: "満足", okay: "まあまあ", bad: "怒った" };
function leave(g) {
  const pay = WAGE[g.rank] + (g.tip || 0); S.pay += pay; if (pay) { coin("＋" + pay); sound.play("coin") } S.results.push({ d: g.dish.name, r: g.rank, s: g.score, p: pay - (g.fine || 0) }); g.st = "bye"; g.sh.vis = 0; g.sh.wallO = 0; sound.play(g.rank === "great" ? "great" : "stamp"); const p = gv(g).clone(); for (let i = 0; i < 10; i++) World.puff(p.clone().add(V((Math.random() - .5) * .6, .5 + Math.random() * .8, 0)), { c: 0x140608, a: .5, z: .2, g: .5, l: 1.8 });
  const f = document.createElement("div"); f.className = "float"; f.textContent = RANK[g.rank]; if (World.room === "dining") { const s = World.toScreen(p.add(V(0, 1.25, 0))); f.style.left = clamp(s.x, 90, innerWidth - 90) + "px"; f.style.top = clamp(s.y, 130, innerHeight * .6) + "px"; game.append(f); setTimeout(() => f.remove(), 2600) }
  if (/^(table|plate)/.test(World.rig.st) && !S.mode) World.moveTo("dining"); setTimeout(() => { g.sh.dispose(); const d = g.dg; if (d) d.removeFromParent(); if (S && job("clean") && g.dg && !S.fin) soil(g.seat); S.guests = S.guests.filter(x => x !== g) }, 1500);
}

function soil(n) {
  const [x, y] = World.TB[n], b = World.blood("dining", "pool", [x + .02, y - .1, .757], [.52, .4], "z", { free: 1, seed: 11 + n, rot: n * 2, lamp: [0, 3.7, 2.75] }), c = World.blood("dining", "spat", [x + .1, y - .22, .758], [.6, .5], "z", { free: 1, seed: 21 + n, rot: n, lamp: [0, 3.7, 2.75] }), l = World.use("raw_bone", "dining", { at: [x - .02, y - .1, .757] }); l.scale.setScalar(.36); l.rotation.y = n * 1.3; l.name = "left"; l.userData.y = l.position.y; S.dirty[n] = [b, c, l];
}

/* ---------- 明かりが消える夜 ---------- */
function blackout() {
  S.darkDone = true; World.flash(2.4); sound.play("thunder"); toast("……！", 1500); World.setLevel(.045); World.spin = .25; const c = World.flames.filter(f => f.kind === "candle" && f.on);
  c.forEach(f => { const table = f.r === "dining" && f.p.y < 1.1; if (!table) { f.on = false; f.out = true } });
  const near = (r, x, y) => { const p = W(r, x, y, 2.3); return World.flames.filter(f => f.out && f.r === r && Math.hypot(f.p.x - p.x, f.p.z - p.z) < .6) }, sp = [["dining", -3.8, 7.8], ["dining", 1.45, 7.8], ["reception", 1.75, -5.2], ["reception", -1.75, -5.2]].map(([r, x, y]) => { const fl = near(r, x, y); return { r, p: W(r, x, y + (y < 0 ? .1 : -.1), 2.42), fl } });
  S.dark = { spots: sp, lit: 0 };
}
function lightUp(s) {
  s.lit = true; S.dark.lit++; sound.play("match"); s.fl.forEach(f => { f.on = true; f.always = true }); World.setLevel(.045 + S.dark.lit * .13); for (let i = 0; i < 4; i++) World.puff(s.p, { c: 0xffc070, add: 1, a: .7, z: .1, g: .3, l: .7 });
  if (S.dark.lit < S.dark.spots.length) face(); else setTimeout(() => { relight(); toast("明かりが戻った"); sound.play("ready") }, 900);
}
function relight() { World.setLevel(1); World.spin = S && S.wind <= 0 ? 0 : 1; World.flames.forEach(f => { if (f.out) { f.on = true; f.out = false } f.always = false }); if (S) S.dark = null; dress() }

/* ---------- 解体所 ---------- */
const BZ = .935, BY = 1.95;
const KIND = { leg: "sweep", shoulder: "sweep", rib: "aim", liver: "slice", cheek: "trim", bone: "saw" };
const TIP = { sweep: "刃が光る線に重なったら押す", aim: "骨と骨のあいだに刃を合わせて押す", slice: "光る線を、手前から奥へなぞる", trim: "光ったところを、消える前に押す", saw: "手前と奥へ、ゆっくり引く" };
/* 肉の素性。年齢はすべて成人 */
function person(t) { const old = t ? t.old : Math.random() < .4, sex = t?.sex || pick(["男", "女"]); return { old, sex, age: old ? 62 + Math.floor(Math.random() * 24) : 22 + Math.floor(Math.random() * 12) } }
const fits = (t, p) => !t || !!p && t.old === p.old && (!t.sex || t.sex === p.sex);
const who = p => `${p.old ? "老いた" : "若い"}${p.sex}`;
function chooseMeat(c) {
  const g = holds().find(g => g.dish.cut === c && g.taste && !S.tray.some(i => i.cut === c && fits(g.taste, i.p)) && !S.plates.some(i => i?.cut === c && fits(g.taste, i.p)) && !S.burners.some(b => b?.item.cut === c && fits(g.taste, b.item.p))), a = person(g?.taste), all = shuffle([[0, "男"], [0, "女"], [1, "男"], [1, "女"]]).map(([o, x]) => person({ old: !!o, sex: x })).filter(p => who(p) !== who(a) && !(g && fits(g.taste, p))).slice(0, 2), L = shuffle([a, ...all]);
  const N = shuffle(TAGS[c]), box = document.createElement("div"); box.className = "choose tags"; box.innerHTML = L.map((p, i) => `<button data-k="${i}"><b>${p.age}歳　${p.sex}</b>${N[i % N.length]}</button>`).join("") + `<button class="no" data-k="x"><b>やめる</b></button>`; game.append(box); S.mode = { kind: "pick", lock: true, tip: g ? `${CUTS[c].name}の札を見て選ぶ。好みは「${g.taste.name}」` : `${CUTS[c].name}の札を見て選ぶ`, el: box };
  box.onclick = e => { const b = e.target.closest("button"); if (!b) return; endMode(true); if (b.dataset.k === "x") return sound.play("pick"); startCut(c, L[+b.dataset.k], N[+b.dataset.k % N.length]) };
}
async function startCut(c, p, note) {
  if (S.tray.length >= 6) return toast("両手がふさがっている。先に火にかけよう"); if (!p && job("taste")) return chooseMeat(c); p = p || person(); note = note || pick(TAGS[c]); const card = document.createElement("div"); card.className = "toe"; card.innerHTML = `<b>${CUTS[c].name}</b>${p.age}歳　${p.sex}<br>${note}`; const pr = P["p" + c]; S.mode = { kind: "cut", p, c, how: KIND[c], lock: true, tip: "", n: 0, q: 0, t: 0, x: 0, y: 0, cuts: [], pieces: [], el: card }; const m = S.mode; game.append(card); pr.sw = 1; sound.play("tear");
  const at = pr.position.clone(); if (!pr.box) tween(.5, k => { pr.position.y = at.y - .9 * k; pr.position.z = at.z + .5 * k; pr.traverse(o => { if (o.isMesh) o.visible = k < .9 }) }).then(() => setTimeout(() => { pr.position.copy(at); pr.traverse(o => { if (o.isMesh) o.visible = true }) }, 2500));
  await World.moveTo("cut", { d: 1.0 }); if (S.mode !== m) return; pieces(m); sound.play("stamp"); m.lock = false; m.tip = TIP[m.how]; if (job("things")) putThings(m); P.restK.visible = false;
  const tool = P[m.how === "saw" ? "saw" : "cleaver"]; if (m.how !== "trim") tool.visible = true; m.tool = tool; m.tol = (has("stone") ? 1.6 : 1) * (job("sharp") ? .7 + .3 * S.edge : 1);
  if (tool.visible) tool.position.copy(W("butchery", 0, BY, BZ + .3)); const bs = m.bs = World.spr(World.tex().tSoft); bs.visible = false; m.ex = [...(m.ex || []), bs]; const sd = new T.Mesh(new T.PlaneGeometry(.7, .42), new T.MeshBasicMaterial({ map: World.tex().tSoft, color: 0, transparent: true, opacity: .6, depthWrite: false })); sd.rotation.x = -Math.PI / 2; sd.position.copy(W("butchery", 0, BY, BZ + .003)); World.scene().add(sd); m.ex.push(sd);
  if (!m.items?.length) m.tip = TIP[m.how]; if (m.how === "sweep") m.lines = [-.1, .0, .1].map(x => x + (Math.random() - .5) * .05); if (m.how === "aim") m.gaps = [-.136, -.068, 0, .068, .136]; if (m.how === "slice") m.lines = [-.11, -.02, .075];
  if (m.how === "trim") m.spots = shuffle([[-.13, .05], [-.05, -.05], [.03, .02], [.12, .06], [.15, -.03]]).map(([x, y]) => ({ x, y })); if (m.how === "trim") m.st = 0;
}
/* 肉に残っている持ち物。切る前に取って箱へ入れる */
function putThings(m) {
  m.items = []; const n = Math.random() < .3 && S.asked > 1 ? 0 : Math.random() < .6 ? 1 : 2, K = shuffle(Object.keys(THINGS)), ray = new T.Raycaster(); World.scene().updateMatrixWorld(true);
  for (let i = 0; i < n; i++) for (let t = 0; t < 12; t++) { const p = W("butchery", (Math.random() - .5) * .26, BY + (Math.random() - .5) * .1, 1.6); ray.set(p, V(0, -1, 0)); const h = ray.intersectObjects(m.pieces, true).find(h => h.object.name !== "sh"); if (!h || h.point.y < BZ + .03 || m.items.some(q => q.o.position.distanceTo(h.point) < .07)) continue; const o = World.use("i_" + K[i], "butchery"); o.scale.setScalar(K[i] === "watch" ? 1.15 : 1.7); o.position.copy(h.point); o.rotation.set((Math.random() - .5) * .5, Math.random() * 6, (Math.random() - .5) * .5); World.scene().add(o); m.items.push({ o, k: K[i] }); m.ex = m.ex || []; break }
  if (m.items.length) m.tip = "持ち物が残っている。取ってから切る";
}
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
  if (m.end) return; m.end = true; m.lock = true; m.tip = ""; setTimeout(async () => { if (S.mode !== m) return; const it = { id: ++S.seq, kind: "cut", cut: m.c, p: m.p, cq: clamp(q, .1, 1) * (job("sharp") ? .6 + .4 * S.edge : 1), thing: !!m.items?.length }; if (job("sharp")) S.edge = Math.max(0, S.edge - (has("stone") ? .14 : .24)); S.tray.push(it); S.sel = it.id; toast(it.thing ? "……なにか、混じったままのような気がする" : `${CUTS[m.c].name}：${q > .88 ? "見事な切り口" : q > .6 ? "よい切り口" : "少し不ぞろい"}`); sound.play("pick"); endMode(true); World.moveTo("butchery") }, 750);
}
function endMode(q) {
  const m = S?.mode; if (!m) return; m.el?.remove(); m.items?.forEach(q => q.o.removeFromParent()); m.pieces?.forEach(p => p.removeFromParent()); m.ex?.forEach(o => o.removeFromParent()); P.line.visible = P.stream.visible = false; P.cleaver.visible = P.saw.visible = false; P.restK.visible = true; document.querySelectorAll(".pourbar,.ring").forEach(e => e.remove());
  if (m.kind === "shadow") { World.setLevel(S.dark ? .045 + S.dark.lit * .13 : 1); S.guests.forEach(g => { if (g.sh) { g.sh.wallO = 0; g.sh.iconTo = 0 } }) } if (m.kind === "fin") resetTools(); S.mode = null;
}
function stepCut(m, dt) {
  if (!m.tool || m.end) return; m.t += dt; const k = m.tool, hold = m.hold > now;
  if (m.how === "sweep") { if (!hold) { m.x = -.21 * Math.cos(m.t * (1.55 + Math.min(S.idx, 4) * .12)); k.position.x = MX().x + m.x; k.position.z = MX().z; k.position.y = BZ + .24; k.rotation.set(0, -Math.PI / 2, 0); } line(m.lines[m.n]) }
  if (m.how === "aim") { if (!hold) { k.position.set(MX().x + m.x, BZ + .24, MX().z); k.rotation.set(0, -Math.PI / 2, 0) } }
  if (m.how === "slice") { k.rotation.set(0, -Math.PI / 2 , 0); k.position.set(MX().x + m.x, BZ + (m.down ? .05 : .16), -(OFFY() + BY + m.y)); line(m.lines[m.n]) }
  if (m.how === "saw") { k.position.set(MX().x, BZ + .115 - Math.min(m.n, 12) / 12 * .06, MX().z - clamp(m.y, -.12, .12)); k.rotation.set(0, -Math.PI / 2, 0) }
  if (m.how === "trim") { m.st += dt; const s = m.spots[m.n]; if (s) { const p = W("butchery", s.x, BY + s.y, BZ + .09), d = 1.5 * m.tol, r = 1 - m.st / d; let e = $(".ring"); if (!e) { e = document.createElement("div"); e.className = "ring"; e.innerHTML = "<i></i>"; labels.append(e) } const q = World.toScreen(p); e.style.transform = `translate(${q.x}px,${q.y}px)`; e.firstChild.style.transform = `scale(${1 + r * 1.3})`; if (r <= 0) { m.n++; m.st = 0; toast("逃した", 700); trimEnd(m) } } }
}
const OFFY = () => .55;
function trimEnd(m) { if (m.n >= m.spots.length) { $(".ring")?.remove(); finishCut(m, m.q / m.spots.length) } }
function line(x) { P.line.visible = x != null; if (x == null) return; P.line.position.set(MX().x + x + (S.mode.cuts.filter(c => c < x).length - S.mode.n / 2) * .034, BZ + .09, MX().z); P.line.material.opacity = .3 + .14 * Math.sin(now * 7) }
const near = (d, m) => d < .012 * m.tol ? 1 : d < .03 * m.tol ? .65 : .25;

/* ---------- 厨房 ---------- */
function fire(i, on) { P["b" + i].fire.forEach(s => s.visible = on); P["b" + i].lit = on }
async function putOn(i) {
  let it = selItem(); if (it?.kind !== "cut") it = S.tray.find(x => x.kind === "cut"); if (!it) return toast("火にかけるものがない。解体所で切り分けよう"); if (S.burners[i]) return;
  S.tray = S.tray.filter(x => x !== it); S.sel = S.tray.find(x => x.kind === "cut")?.id ?? S.tray[0]?.id ?? null; const m = BM[i], g = World.use("raw_" + it.cut, "kitchen"), b = S.burners[i] = { item: it, m, t: -1.2, g, stir: [0, 0], flip: 0, kq: 1, i, low: false }; g.scale.setScalar(m === "pan" ? .56 : .5); World.scene().add(g); fire(i, true); glance("burn" + i, 2100);
  const to = W("kitchen", World.BURN[i], 4.1, m === "pan" ? .995 : 1.05); g.position.copy(to).add(V(0, .5, .25)); await tween(.55, k => { g.position.lerpVectors(to.clone().add(V(0, .5, .3)), to, k) }, k => k * k); sound.play(m === "pan" ? "sizzle" : "boil"); sound.burn(S.burners.filter(Boolean).length); for (let k = 0; k < 8; k++) World.puff(to.clone().add(V((Math.random() - .5) * .16, .05, (Math.random() - .5) * .16)), { a: .55, l: 1.6 });
  if (m === "pot") { const s = b.soup = new T.Mesh(new T.CircleGeometry(.155, 28), new T.MeshBasicMaterial({ color: 0x4a200c })); s.rotation.x = -Math.PI / 2; s.position.copy(W("kitchen", World.BURN[i], 4.1, 1.09)); World.scene().add(s); b.sp = World.use("spoon", "kitchen", { at: [World.BURN[i] + .05, 4.1, 1.03] }); b.sp.rotation.z = -.25 }
}
async function tapBurner(i) {
  const b = S.burners[i]; if (!b) return putOn(i); if (b.t < 0 || b.lock) return; const a = act(b), p = pct(b), g = b.g, y = g.position.y;
  if (!a) return toast(b.m === "pan" ? "まだ焼けていない" : "まだ煮えていない");
  if (a === "flip") { b.flip = 1; const good = p >= FLIP[0] && p < FLIP[1]; if (!good) b.kq -= .25; toast(good ? "いい返しだ" : p < FLIP[0] ? "少し早かった" : "少し遅かった", 1000); sound.play("sizzle"); b.lock = true; await tween(.55, k => { g.position.y = y + Math.sin(Math.PI * k) * .2; g.rotation.x = Math.PI * k }, k => k); g.position.y = y + .035; b.lock = false; for (let k = 0; k < 5; k++) World.puff(g.position, { a: .5, l: 1.4 }); return }
  if (a === "stir") { b.stir[STIR.findIndex(([q, z], k) => !b.stir[k] && p >= q && p < z)] = 1; sound.play("boil"); toast("よく混ざった", 900); b.lock = true; await tween(1.1, k => { const q = k * 12.6; b.sp.position.copy(W("kitchen", World.BURN[i] + Math.cos(q) * .07, 4.1 + Math.sin(q) * .07, 1.03)); g.rotation.y = q * .5 }, k => k); b.lock = false; return }
  const n = S.plates.findIndex(x => !x); if (n < 0) return toast("皿を置く場所がない。先に仕上げよう");
  const done = p < BAND.normal[0] ? "rare" : p < BAND.normal[1] ? "normal" : p < BAND.well[1] ? "well" : "burnt"; let q = b.kq; if (b.m === "pan" && !b.flip) q -= .4; if (b.m === "pot") q -= b.stir.filter(x => !x).length * .25;
  S.burners[i] = null; b.soup?.removeFromParent(); b.sp?.removeFromParent(); fire(i, false); sound.burn(S.burners.filter(Boolean).length); const it = S.plates[n] = { cut: b.item.cut, cq: b.item.cq, thing: b.item.thing, p: b.item.p, kq: clamp(q, .1, 1), method: b.m, done }; toast(done === "burnt" ? "焦がしてしまった……" : picky() ? `火の通り：${{ rare: "赤め", normal: "ふつう", well: "よく" }[done]}` : done === "normal" ? "ちょうど食べごろ" : done === "rare" ? "少し早かった" : "少し火が入りすぎた");
  await glide(g, W("kitchen", SLOT[n], 2.25, .98), .8, .35); g.removeFromParent(); const d = it.g = World.use("dish_" + it.cut, "kitchen", { at: [SLOT[n], 2.25, .931] }); it.n = n; d.scale.setScalar(.9); dress3(d, it); d.children.forEach(m => { if (m.name === "fin") m.visible = false }); sound.play("plate"); for (let k = 0; k < 6; k++) World.puff(d.position.clone().add(V((Math.random() - .5) * .14, .06, 0)), { a: .4 });
}
/* 仕上げ：ソースは注ぐ、香草は置く、岩塩は振る */
function startFin(k) {
  if (S.mode) return; let n = S.plates.findIndex(p => p && finishOf(p.cut) === k); if (n < 0) n = S.plates.findIndex(Boolean); if (n < 0) return toast("仕上げる皿がない"); if (S.tray.length >= 6) return toast("両手がふさがっている。先に運ぼう"); const it = S.plates[n]; if (!it.g) return; World.moveTo("fin" + n);
  const m = S.mode = { kind: "fin", k, it, n, a: 0, c: 0, ex: [], tip: { wine: "押しているあいだ注ぐ。金の印で離す", herb: "皿の好きなところを押して、二枝のせる", salt: "三回だけ押して、ひとつまみ振る" }[k] }; sound.play("pick");
  const g = P[k], x = SLOT[n]; if (k !== "herb") glide(g, W("kitchen", x + (k === "wine" ? .16 : .1), 2.25, k === "wine" ? 1.09 : 1.12), .5, .1);
  if (k === "wine") { const b = document.createElement("div"); b.className = "pourbar"; b.innerHTML = "<i></i><b></b>"; game.append(b); m.bar = b }
}
function resetTools() { for (const k of ["wine", "herb", "salt"]) { const g = P[k]; glide(g, W("kitchen", FINPOS[k], k === "herb" ? 2.36 : 2.32, .93), .4, .05); g.rotation.z = 0 } }
function stepFin(m, dt) {
  if (m.k === "wine") { const g = P.wine; const to = m.down ? .62 : 0; g.rotation.z += (to - g.rotation.z) * Math.min(1, dt * 9); if (m.down && g.rotation.z > .4) { m.a += dt * .42; m.any = true; if (now > (m.sn || 0)) { sound.play("pour"); m.sn = now + .13 } const x = SLOT[m.n], top = g.position.clone().add(V(-.125, .055, 0)), bot = W("kitchen", x + .02, 2.25, .96); P.stream.visible = true; P.stream.position.lerpVectors(top, bot, .5); P.stream.scale.set(1, top.distanceTo(bot), 1); P.stream.quaternion.setFromUnitVectors(V(0, 1, 0), top.clone().sub(bot).normalize()); sauce(m) } else P.stream.visible = false; m.bar.firstChild.style.width = Math.min(1, m.a) * 100 + "%"; if (m.a >= 1) m.down = false, finDone(m); else if (m.any && !m.down) finDone(m) }
  if (m.k === "salt") { const g = P.salt; g.rotation.z += (0 - g.rotation.z) * Math.min(1, dt * 7); if (m.c && now - m.last > 1.0) finDone(m) }
}
function sauce(m) { const f = m.it.g.children.filter(c => c.name === "fin"), k = Math.sqrt(clamp(m.a / .7, .05, 1.25)); if (finishOf(m.it.cut) === "wine" && dishOf(m.it.cut).finish === "wine") f.forEach(c => { c.visible = true; c.scale.set(k, 1, k) }); else { if (!m.pool) { m.pool = new T.Mesh(new T.CircleGeometry(.11, 30), new T.MeshBasicMaterial({ color: 0x2a0409, transparent: true, opacity: .92 })); m.pool.rotation.x = -Math.PI / 2; m.pool.position.set(.03, .013, .05); m.it.g.add(m.pool) } m.pool.scale.setScalar(k) } }
function finDone(m) {
  if (m.end) return; m.end = true; m.lock = true; const it = m.it; let q = 1; if (m.k === "wine") { const a = m.a; q = a >= .56 && a <= .76 ? 1 : a > .42 && a < .9 ? .65 : .3; toast(q === 1 ? "ちょうどいい量" : a < .56 ? "少し足りない" : "少しかけすぎた", 1200) } if (m.k === "salt") { q = m.c === 3 ? 1 : m.c === 2 || m.c === 4 ? .65 : .3; toast(q === 1 ? "いい塩かげん" : m.c < 3 ? "少し薄い" : "しょっぱそうだ", 1200) } if (m.k === "herb") q = m.fq;
  setTimeout(async () => { if (S.mode !== m) return; const lid = World.use("cloche", "kitchen"); lid.scale.setScalar(.9); const at = it.g.position.clone(); World.scene().add(lid); m.ex.push(lid); lid.position.copy(at).add(V(0, .5, 0)); resetTools(); await tween(.45, k => lid.position.y = at.y + .5 * (1 - k), k => k * k); sound.play("cloche"); await wait(420); if (S.mode !== m) return; it.g.removeFromParent(); S.plates[m.n] = null; const d = { id: ++S.seq, kind: "dish", cut: it.cut, method: it.method, done: it.done, thing: it.thing, p: it.p, cq: it.cq, kq: it.kq, finish: m.k, fq: q }; S.tray.push(d); S.sel = d.id; endMode(true); World.moveTo(S.plates.some(Boolean) ? "plate" : "kitchen"); if (holds().some(g => matchDish(g))) toast(`できあがり。${SEAT[holds().find(g => matchDish(g)).seat]}へ`) }, 700);
}

/* ---------- 指とマウス ---------- */
let dn = null;
cv.addEventListener("pointerdown", e => { if (!running) return; cv.setPointerCapture(e.pointerId); dn = { x: e.clientX, y: e.clientY, yaw: World.rig.dyaw, pit: World.rig.dpit, mv: 0 }; const m = S.mode; if (m && !m.lock && !m.end) aim(m, e, "down") });
cv.addEventListener("pointermove", e => {
  World.rig.my = (.5 - e.clientX / innerWidth) * -2 * (e.pointerType === "mouse" ? 1 : 0); World.rig.mp = (.5 - e.clientY / innerHeight) * 2 * (e.pointerType === "mouse" ? 1 : 0); if (!running) return; const m = S.mode;
  if (m && !m.lock && !m.end) return aim(m, e, "move"); if (!dn) { cv.style.cursor = !m && World.pick(e.clientX, e.clientY) ? "pointer" : "grab"; return }
  dn.mv = Math.max(dn.mv, Math.hypot(e.clientX - dn.x, e.clientY - dn.y)); if (dn.mv > 8 && !World.rig.path) { World.rig.dyaw = clamp(dn.yaw - (e.clientX - dn.x) / innerWidth * 1.9, -1.15, 1.15); World.rig.dpit = clamp(dn.pit + (e.clientY - dn.y) / innerHeight * 1.0, -.45, .5) }
});
const up = e => { if (!dn) return; const d = dn; dn = null; if (!running) return; const m = S.mode; if (m) { if (!m.lock && !m.end) aim(m, e, "up"); return } if (d.mv <= 8) tap(e) };
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", () => { dn = null; if (S?.mode) S.mode.down = false });
function aim(m, e, ty) {
  if (m.kind === "hone") { const p = World.planeAt(e.clientX, e.clientY, .97); if (!p) return; const x = p.x - P.stone.position.x; if (ty === "down") { m.down = true; m.px = x; m.dir = 0; m.trv = 0 } if (ty === "up") m.down = false; if (ty === "move" && m.down) { const d = x - m.px; m.px = x; m.x = x; m.trv += Math.abs(d); const q = Math.sign(d); if (q && q !== m.dir && m.trv > .06) { m.dir = q; m.trv = 0; m.n++; sound.play("hone"); for (let i = 0; i < 3; i++) World.puff(P.stone.position.clone().add(V(clamp(x, -.1, .1), .04, 0)), { c: 0xffc070, add: 1, a: .5, z: .02, g: .05, l: .4 }); if (m.n >= 7) { m.end = true; S.edge = 1; toast("刃が、よく光る"); setTimeout(() => { if (S?.mode === m) { endMode(true); World.moveTo("butchery") } }, 600) } } else if (q && !m.dir) m.dir = q } return }
  if (m.kind === "cut") {
    if (!m.tool || m.hold > now) return; if (ty === "down" && takeThing(m, e.clientX, e.clientY)) { m.eat = 1; return } if (m.eat) { if (ty === "up") m.eat = 0; return } const p = World.planeAt(e.clientX, e.clientY, BZ + .06), x = p ? clamp(p.x - MX().x, -.24, .24) : 0, y = p ? clamp(MX().z - p.z, -.16, .18) : 0;
    if (m.how === "sweep" && ty === "down") chopAt(m, m.lines[m.n] != null ? m.x : 0, near(Math.abs(m.x - m.lines[m.n]), m));
    if (m.how === "aim") { m.x = x; if (ty === "up") { const L = m.gaps.filter(g => !m.cuts.some(c => Math.abs(c - g) < .02)), d = Math.min(...L.map(g => Math.abs(g - x))); chopAt(m, x, d < .013 * m.tol ? 1 : d < .024 * m.tol ? .6 : .25) } }
    if (m.how === "slice") { m.x = x; m.y = y; if (ty === "down") { m.down = true; m.tr = [[x, y]] } if (ty === "move" && m.down) m.tr.push([x, y]); if (ty === "up" && m.down) { m.down = false; const ys = m.tr.map(q => q[1]), l = m.lines[m.n], er = m.tr.reduce((a, q) => a + Math.abs(q[0] - l), 0) / m.tr.length; if (Math.max(...ys) - Math.min(...ys) < .1) return toast("もっと長くなぞる", 900); sound.play("slice"); const q = near(er * .9, m); m.cuts.push(l); m.n++; m.q += q; m.hold = now + .3; pieces(m); toast(q > .9 ? "するりと切れた" : q > .5 ? "少しゆがんだ" : "ゆがんでしまった", 900); if (m.n >= 3) finishCut(m, m.q / 3) } }
    if (m.how === "saw") { if (ty === "down") { m.down = true; m.px = y; m.dirx = 0; m.trv = 0 } if (ty === "up") m.down = false; if (ty === "move" && m.down) { const dx = y - m.px; m.px = y; m.y = y; m.trv += Math.abs(dx); const s = Math.sign(dx); if (s && s !== m.dirx && m.trv > .06) { const v = m.trv / Math.max(.05, now - (m.lt || now - .3)); m.lt = now; m.dirx = s; m.trv = 0; m.n++; m.bad = (m.bad || 0) + (v > 1.5 * m.tol ? 1 : 0); if (v > 1.5 * m.tol) toast("速すぎる。ゆっくり", 700); sound.play("sawing"); for (let i = 0; i < 4; i++) World.bit(W("butchery", (Math.random() - .5) * .04, BY + (Math.random() - .5) * .1, BZ + .05), V((Math.random() - .5) * .4, .3, (Math.random() - .5) * .4), { c: 0xd8c8a8, s: .004, y: BZ + .002, l: 3 }); if (m.n >= 12) { m.cuts.push(0); pieces(m); sound.play("chop"); m.tool.visible = false; finishCut(m, 1 - (m.bad || 0) * .09) } } else if (s && !m.dirx) m.dirx = s } }
    if (m.how === "trim" && ty === "down") { const s = m.spots[m.n]; if (!s) return; const q = World.toScreen(W("butchery", s.x, BY + s.y, BZ + .09)); if (Math.hypot(q.x - e.clientX, q.y - e.clientY) < 58) { m.q += m.st < 1.1 * m.tol ? 1 : .7; m.n++; m.st = 0; sound.play("slice"); for (let i = 0; i < 5; i++) World.bit(W("butchery", s.x, BY + s.y, BZ + .08), V((Math.random() - .5) * .6, .7, .2 + Math.random() * .5), { c: 0xe8d4ba, s: .008, y: BZ + .002, l: 2 }); trimEnd(m) } }
  }
  if (m.kind === "fin") {
    if (m.k === "wine") { if (ty === "down") m.down = true; if (ty === "up") m.down = false }
    if (m.k === "herb" && ty === "down") { const p = World.planeAt(e.clientX, e.clientY, 1.0), c = m.it.g.position; if (!p) return; const d = Math.hypot(p.x - c.x, p.z - c.z); if (d > .3) return toast("皿の上に", 700); const k = Math.min(1, .1 / Math.max(.001, d)), s = World.use("sprig", "kitchen"); s.position.set((p.x - c.x) * k / .9, .3, (p.z - c.z) * k / .9); s.rotation.set(.5, Math.random() * 6, .3); m.it.g.add(s); tween(.35, q => s.position.y = lerp(.3, .062, q), q => q * q); sound.play("shake"); m.fq = Math.min(m.fq ?? 1, d < .16 ? 1 : .7); if (++m.c >= 2) finDone(m) }
    if (m.k === "salt" && ty === "down") { m.c++; m.last = now; P.salt.rotation.z = .55; sound.play("shake"); const c = m.it.g.position; for (let i = 0; i < 16; i++) { const b = World.bit(c.clone().add(V((Math.random() - .5) * .14, .26 + Math.random() * .05, (Math.random() - .5) * .12)), V((Math.random() - .5) * .1, 0, (Math.random() - .5) * .1), { c: 0xfff4e6, s: .0045, y: c.y + .055 + Math.random() * .012, stay: 1 }); m.ex.push(b) } }
  }
}
/* 何を押したか：3D の中の物の近さで決める */
function tap(e) {
  const r = World.room, x = e.clientX, y = e.clientY, near = (p, d) => { const q = World.toScreen(p); return q.ok ? Math.hypot(q.x - x, q.y - y) / d : 9 }, big = Math.min(innerWidth, innerHeight * 1.6) / 1000, C = [];
  if (S.dark) S.dark.spots.forEach(s => { if (!s.lit && s.r === r) C.push([near(s.p, 80), () => lightUp(s)]) });
  for (const g of S.guests) { if (!g.sh || (g.sh.r !== r)) continue; const p = gv(g).clone(); p.y += g.sh.headY() * .72; const h = p.clone(); h.y += g.sh.headY() * .4 + .1; const d = Math.min(near(p, 110 * Math.max(.8, big)), near(h, 60)); if (g.st === "wait") C.push([d, () => seatGuest(g)]); if (g.st === "ask") C.push([d, () => takeOrder(g)]); if (g.st === "hold") C.push([d, () => serve(g)]) }
  if (r === "dining") { S.dirty.forEach((q, n) => q && C.push([near(W(r, World.TB[n][0], World.TB[n][1] - .1, .9), 70), () => clean(n)])); if (job("wind") && S.wind < .7) C.push([near(P.gram, 60), wind]) }
  if (r === "butchery" && job("sharp")) C.push([Math.min(near(P.stone.position, 50), near(W(r, -.52, 1.78, .95), 45)), startHone]);
  if (r === "butchery") S.def.menu.forEach(id => { const c = dishOf(id).cut, i = CUTK.indexOf(c); C.push([Math.min(near(c === "bone" ? W(r, ...BOX3, 1.12) : W(r, PX[i], 3.05, 1.9), 75), near(LP(c, i), 55)), () => startCut(c)]) });
  if (r === "kitchen") { BM.forEach((m, i) => C.push([Math.min(near(W(r, World.BURN[i], 4.1, 1.05), 80), S.burners[i] ? near(W(r, World.BURN[i], 4.1, 1.45), 55) : 9), () => tapBurner(i)])); for (const [k, fx] of Object.entries(FINPOS)) C.push([Math.min(near(W(r, fx, 2.3, 1.0), World.rig.st === "plate" ? 90 : 50), near(W(r, fx, 2.02, .93), 45)), () => startFin(k)]); S.plates.forEach((p, i) => p && C.push([near(W(r, SLOT[i], 2.25, .96), 90), () => World.rig.st === "plate" ? toast("ソース・香草・岩塩から選ぶ") : go("plate")])) }
  C.sort((a, b) => a[0] - b[0]); if (C[0] && C[0][0] < 1) { World.rig.dyaw = World.rig.dpit = 0; C[0][1]() }
}

/* ---------- 毎こま ---------- */
let handKey = "", sway = 6, thunder = 14, slap = 9;
function tick(dt) {
  now += dt; for (let i = tw.length; i--;) { const t = tw[i]; t.t += dt; const k = Math.min(1, t.t / t.d); t.f(t.e(k)); if (k >= 1) { tw.splice(i, 1); t.done() } }
  CUTK.forEach((c, i) => { const g = P["p" + c]; if (g.box) return; g.sw *= Math.exp(-dt * .5); g.rotation.z = Math.sin(now * 2.1 + g.ph) * (.012 + g.sw * .22); g.rotation.x = Math.cos(now * 1.7 + g.ph) * (.008 + g.sw * .1); g.visible = !S || !running || S.def.menu.includes(c) || true });
  if ((sway -= dt) < 0) { sway = 9 + Math.random() * 14; const g = P["p" + pick(CUTK.slice(0, 5))]; g.sw = .5 + Math.random() * .4; if (World.room === "butchery") sound.play("creak") }   // だれも触っていない包みが揺れる
  pulse.forEach((g, i) => { const k = Math.pow(Math.max(0, Math.sin(now * 1.55 + i * 1.3)), 6), b = [1.25, 1.15, 1.1, 1.1][i]; g.scale.set(b * (1 + .03 * k), b * (1 + .03 * k), b * (1 + .22 * k)) });
  if (World.room === "butchery" && Math.random() < dt * 5) World.puff(W("butchery", (Math.random() - .5) * .8, 2.98 + (Math.random() - .5) * .5, .03), { c: 0xff7020, add: 1, a: .9, z: .012, g: .012, l: 2.2, vy: .45 });
  if ((slap -= dt) < 0) { slap = 13 + Math.random() * 20; if (/reception|dining/.test(World.room)) { const t = pick(World.tents.filter(t => t.r === World.room)); t.hit = 1; setTimeout(() => sound.play("slap"), 130) } else if (World.room === "butchery") { World.peep = 1; sound.play("bang") } }   // 扉の向こうに、なにかいる   // 触手が硝子を叩く
  if ((thunder -= dt) < 0) { thunder = 22 + Math.random() * 30; if (!over.classList.contains("quiet")) { World.flash(World.calm ? .45 : .7 + Math.random() * .6); setTimeout(() => sound.play("thunder"), 900 + Math.random() * 900) } }
  [0, 1, 2, 3].forEach(i => { const q = P["b" + i]; if (q.lit) q.fire.forEach((s, k) => { s.scale.set(.046, .052 + .018 * Math.sin(now * 17 + k * 2.4), 1) }) });
  if (S && running) step(dt); drawLabels(); hand(dt);
}
function hand(dt) { // 手に持っているものを、画面の手前に出す
  const it = S && running && !S.mode ? selItem() : null, key = it ? it.id + World.room : ""; if (key !== handKey) { handKey = key; P.hand.clear(); if (it) { const g = World.use(it.kind === "cut" ? "raw_" + it.cut : "cloche", World.room), pl = it.kind === "dish" ? World.use("dish_" + it.cut, World.room) : null; if (pl) { pl.children.forEach(c => { c.visible = c.name !== "fin" }); P.hand.add(pl) } P.hand.add(g); P.hand.userData.y = -.2 } }
  if (!it) return; const h = P.hand, a = innerWidth / innerHeight, s = a > 1 ? .36 : .27; h.userData.y += (0 - h.userData.y) * Math.min(1, dt * 7); h.scale.setScalar(s); h.position.set(0, (a > 1 ? -.165 : -.13) + h.userData.y + Math.sin(now * 1.6) * .003 + (World.rig.path?.hops ? Math.sin(now * 8) * .006 : 0), -.55); h.rotation.set(.12, -.35, 0);
}
function step(dt) {
  S.t += dt; const G = S.guests;
  if (S.come < S.def.guests && !S.dark) { const idle = !G.some(g => ["come", "wait", "walk", "ask", "hold"].includes(g.st)); if (idle && S.come) S.next = Math.min(S.next, S.t + 2.5); if (S.t >= S.next && G.filter(g => ["come", "wait"].includes(g.st)).length < 3) { enter(S.come++); S.next = S.t + S.def.gap * (has("mat") ? 1.25 : 1) } }
  const busyH = !!HANDS[S.mode?.kind]; if (job("wind") && S.wind > 0 && !busyH) { S.wind -= dt / 135; if (S.wind <= 0) { S.wind = 0; sound.wound(false); World.spin = 0; toast("音楽が、止まった") } else if (S.wind < .25) World.spin = S.dark ? .25 : .35 + S.wind * 2.6 }
  for (const g of G) if (g.st === "hold" && !S.dark && !g.mad) { const a0 = anger(g); g.wt += dt * (busyH ? .5 : 1) * (S.wind <= 0 ? 1.7 : 1); const a = anger(g); g.sh.ang = clamp((a - .5) / .5, 0, 1) * .55; g.sh.mo = a > .82 ? .3 : 0; for (const [z, k] of [[.55, "wait1"], [.82, "wait2"]]) if (a0 < z && a >= z) { say(g, pick(LINES[k]), 3); sound.play("growl", World.room === "dining" ? .5 : .25); if (World.room !== "dining") toast(`${SEAT[g.seat]}の客が、${k === "wait1" ? "いらだっている" : "怒りだしそうだ"}`) } if (a >= 1 && !S.mode && !World.rig.path) { rage(g, g.burst ? "left" : "late"); break } }
  for (const g of G) { if (g.say && g.sayT < S.t) g.say = null; if (g.st === "eat" && g.until && S.t > g.until) leave(g); if (g.st === "eat" && g.until) g.sh.G.position.y = lift(g.sh) + Math.max(0, Math.sin(now * 6)) * -.02 }
  S.burners.forEach((b, i) => {
    if (!b) return; const w = pct(b), was = calls(b); b.t += b.t < 0 ? dt : busyH ? 0 : dt * (b.low ? LOW : 1); const p = pct(b); if (b.t < 0) return; if (p > BURNT) b.t = dur(b) * BURNT; if (!was && calls(b)) sound.play("ready"); if (w < 1.0 && p >= 1.0) { sound.play("sizzle"); toast(`${CUTS[b.item.cut].name}が焦げそうだ`) }
    const c = clamp((p - .1) / .8, 0, 1), k = clamp((p - 1) / .28, 0, 1); b.g.userData.mats.forEach(m => m.uniforms.uTint.value.setRGB(lerp(1, .62, c) * (1 - k * .75), lerp(1, 1.25, c) * (1 - k * .8), lerp(1, .55, c) * (1 - k * .8)));
    STIR.forEach(([a, z], n) => { if (b.m === "pot" && !b.stir[n] && w < z && p >= z) { toast("吹きこぼれた"); sound.play("sizzle"); for (let q = 0; q < 12; q++) World.puff(W("kitchen", World.BURN[i] + (Math.random() - .5) * .3, 4.05, 1.1), { a: .7, g: .5, l: 1.6 }) } });
    if (b.soup) { const hot = act(b) === "stir"; b.soup.position.y = 1.09 + (hot ? .05 + Math.sin(now * 20) * .004 : Math.sin(now * 9) * .003); b.g.position.y = b.soup.position.y - .02 + Math.sin(now * 5) * .006 } else if (!b.lock) b.g.position.y += Math.sin(now * 40) * .0004;
    if (Math.random() < dt * (b.m === "pan" ? 5 : 6)) World.puff(W("kitchen", World.BURN[i] + (Math.random() - .5) * .2, 4.1 + (Math.random() - .5) * .16, b.m === "pan" ? 1.03 : 1.16), k > .1 ? { c: 0x1a1210, a: .7, g: .5, l: 2.6 } : { a: .34, l: 2.2 });
  });
  const m = S.mode; if (m?.kind === "cut") stepCut(m, dt); if (m?.kind === "fin" && !m.end) stepFin(m, dt); if (m?.kind === "hone") stepHone(m, dt); ui(); stove(dt);
  document.querySelectorAll("[data-w]").forEach(w => { const g = G.find(g => g.id === +w.dataset.w); if (g) { const a = anger(g); w.style.width = a * 100 + "%"; w.closest(".tk").classList.toggle("mad", a > .8) } });
  if (S.results.length >= S.def.guests && !G.length && !S.fin) { S.fin = true; endNight() }
}

/* ---------- 題名・物語・結果 ---------- */
function show(h, quiet) { $("#toast").classList.remove("on"); over.innerHTML = h; over.classList.add("on"); over.classList.toggle("quiet", !!quiet) } function hide() { over.classList.remove("on", "quiet"); over.innerHTML = "" }
const stars = n => "★".repeat(n) + `<i>${"★".repeat(3 - n)}</i>`, soundOn = () => store.get("sound", true);
let cast = []; const uncast = () => { cast.forEach(c => c.dispose()); cast = [] };
function title() {
  running = false; clearNight(); S = null; uncast(); game.classList.add("off"); World.setLevel(1); World.moveTo("title", { cut: true }); const n = Math.min(prog.night, NIGHTS.length - 1), fresh = !prog.night;
  const s = World.shade("antler", "dining"); s.G.position.copy(W("dining", World.TB[1][0], World.TB[1][1] + .84, 0)); s.G.scale.setScalar(.81); s.seat = 1; cast.push(s);
  show(`<div class="title"><h1>人外レストラン<small>深夜営業</small></h1><div class="menu"><button class="go" data-n="${prog.cleared ? "free" : n}">${fresh ? "店を開ける" : prog.cleared ? "通常営業をはじめる" : NIGHTS[n].name + "をはじめる"}</button>${fresh ? "" : `<div class="nights">${NIGHTS.map((x, i) => `<button data-n="${i}" ${i > prog.night ? "disabled" : ""}>${x.name}<span>${prog.stars[i] ? "★".repeat(prog.stars[i]) : "―"}</span></button>`).join("")}</div>`}<div class="links"><button id="o-how">遊び方</button><button id="o-snd"></button>${/\/game\//.test(location.pathname) ? '<a href="../index.html">資料集へ戻る</a>' : ""}</div><p class="sub">試作版。料理の名前、客とサタンの姿、せりふは仮のものです。</p></div></div>`);
  const w = () => $("#o-snd").textContent = soundOn() ? "店内の音：あり" : "店内の音：なし"; w(); $("#o-snd").onclick = () => { store.set("sound", !soundOn()); if (!soundOn() && sound.on) sound.stop(); w(); label() }; $("#o-how").onclick = how;
  over.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { if (soundOn() && !sound.on) sound.start(); label(); sound.play("tear"); sound.play("bell", .3, .45); uncast(); const v = b.dataset.n; v === "free" ? prep(FREE, 99) : tale(STORY[+v].before, () => prep(NIGHTS[+v], +v)) });
}
function how() { show(`<div class="res"><div class="sheet"><h2>遊び方</h2><ul class="how"><li><b>受付</b>影の客を押して、席へ案内する</li><li><b>客席</b>注文を聞く。料理ができたら運ぶ</li><li><b>解体所</b>伝票に合う包みを下ろして切る。切り方は部位ごとに違う</li><li><b>厨房</b>焼くものは途中で返し、煮るものはかき混ぜる。金色のところで火から上げ、ソース・香草・岩塩で仕上げる</li><li><b>右上の鍋</b>どこにいても火加減が見える。手が離せないときは弱火にしておく。切っているあいだや仕上げているあいだ、火は進まない</li><li><b>怒る客</b>遅い、焦げている、生焼け、注文と違う。そうなると客が怒る。サタンが止めてくれるが、給料から引かれる</li></ul><p>画面の上の「次にすること」を押すと、その場所まで歩いていきます。画面をなぞると見回せます。画面が動くと酔う人は、「休む」から移動のしかたを選べます。</p><div class="row"><button class="main" id="ok">わかった</button></div></div></div>`); $("#ok").onclick = title }
async function tale(st, done) {
  running = false; uncast(); game.classList.add("off"); const r = st.room, sh = !st.shape ? [] : st.shape === "all" ? ["horn", "tall", "wide"] : [st.shape]; let i = 0;
  sh.forEach((k, n) => { const s = World.shade(k, r === "reception" ? "reception" : "dining"); if (k === "satan") s.u.uGold.value = 1; if (r === "reception") s.G.position.copy(W("reception", 0, -3.2, 0)); else { const [x, y] = World.TB[sh.length > 1 ? n : 1]; s.G.position.copy(W("dining", x, y + .84, lift(s))); s.G.scale.setScalar(.81); s.seat = 1 } cast.push(s) }); sound.place(r);
  show(`<button class="tale" aria-label="つぎへ"><div class="box"></div></button><button class="skip">とばす</button>`); const box = $(".box"), put = () => { const [who, s] = st.lines[i]; box.className = "box" + (who ? "" : " n"); box.innerHTML = (who ? `<b>${{ me: "主人公", guest: "影の客", satan: "サタン" }[who]}</b>` : "") + s }, fin = () => { hide(); uncast(); done() }; put();
  World.moveTo(r === "dining" && sh.length === 1 ? "table1" : r === "reception" ? "reception" : r); $(".tale").onclick = () => { sound.play("pick"); ++i < st.lines.length ? put() : fin() }; $(".skip").onclick = fin;
}
function prep(def, idx) {
  running = false; newNight(def, idx); S.idx = Math.min(idx, 4); S.night = idx; const oldJ = NIGHTS[idx - 1]?.jobs || [], nj = idx < 90 ? def.jobs.filter(j => !oldJ.includes(j)) : []; sig = ""; game.classList.remove("off"); ui(); World.moveTo("reception"); sound.place("reception"); const prev = NIGHTS[idx - 1]?.menu || [], nw = idx < 90 ? def.menu.filter(m => !prev.includes(m)).map(dishOf) : [];
  show(`<div class="res"><div class="sheet"><h2>${def.name}</h2><p>${def.note}</p>${nw.map(d => `<div class="rcp"><img src="img/dish_${d.id}.webp" alt=""><div><b>${d.name}</b><br>${CUTS[d.cut].name}を${METHODS[d.method]} → ${FINISHES[d.finish]}</div></div>`).join("")}${nj.map(j => `<div class="newjob"><b>今夜から：${JOBS[j].name}</b>${JOBS[j].text}</div>`).join("")}<div class="row"><button class="main" id="ok">開店する　客 ${def.guests}人</button></div></div></div>`); $("#ok").onclick = () => { hide(); sound.play("curtain"); running = true };
}
function endNight() {
  const av = S.results.reduce((a, r) => a + r.s, 0) / S.results.length, st = av >= 84 ? 3 : av >= 68 ? 2 : 1, n = S.night, story = n < NIGHTS.length, lastN = n === NIGHTS.length - 1, first = story && !prog.stars[n]; if (story) { prog.stars[n] = Math.max(prog.stars[n] || 0, st); prog.night = Math.max(prog.night, Math.min(n + 1, NIGHTS.length - 1)); if (lastN) prog.cleared = true; store.set("prog", prog) } const rows = S.results, def = S.def, tips = S.things * WAGE.thing, total = Math.max(0, WAGE.base + S.pay + tips - S.fine), bill = { base: WAGE.base, pay: S.pay, tips, fine: S.fine, things: S.things }; prog.money += total; store.set("prog", prog);
  const res = () => { running = false; game.classList.remove("off"); sound.play("great"); World.moveTo("dining"); show(`<div class="res"><div class="sheet"><h2>${def.name}　閉店</h2><div class="stars" aria-label="星${st}つ">${stars(st)}</div><table>${rows.map(r => `<tr><td>${r.d}</td><td>${RANK[r.r]}</td></tr>`).join("")}</table><h3>給料明細</h3><table class="pay"><tr><td>基本給</td><td>${bill.base}</td></tr><tr><td>料理 ${rows.length}皿</td><td>${bill.pay}</td></tr>${bill.things ? `<tr><td>持ち物の買い取り ${bill.things}点</td><td>${bill.tips}</td></tr>` : ""}${bill.fine ? `<tr class="fine"><td>差し引き（お客様への対応）</td><td>−${bill.fine}</td></tr>` : ""}<tr class="sum"><td>お渡し</td><td>銀貨 ${total}枚</td></tr></table><div class="row"><button id="r-home">店を閉める</button><button id="r-again">もう一度</button>${story ? `<button class="main" id="r-next">${lastN ? "通常営業へ" : "次の夜へ"}</button>` : ""}</div></div></div>`);
    const next = () => lastN ? prep(FREE, 99) : tale(STORY[n + 1].before, () => prep(NIGHTS[n + 1], n + 1)), up = f => upgrade(f); $("#r-home").onclick = () => up(title); $("#r-again").onclick = () => up(() => prep(def, n)); if (story) $("#r-next").onclick = () => up(next) };
  setTimeout(() => { running = false; story ? tale(STORY[n].after, res) : res() }, 900);
}
function upgrade(done) {
  const o = Object.keys(UPGRADES).filter(k => !has(k)); if (!o.length || !o.some(k => UPGRADES[k].cost <= prog.money)) return done(); show(`<div class="res"><div class="sheet"><h2>店の手入れ</h2><p>手持ちの銀貨　${prog.money}枚</p><div class="ups">${o.map(k => `<button data-u="${k}" ${UPGRADES[k].cost > prog.money ? "disabled" : ""}><b>${UPGRADES[k].name}<i>銀貨${UPGRADES[k].cost}枚</i></b><span>${UPGRADES[k].text}</span></button>`).join("")}</div><div class="row"><button class="main" id="u-no">買わずに進む</button></div></div></div>`); $("#u-no").onclick = done;
  over.querySelectorAll("[data-u]").forEach(b => b.onclick = async () => { const k = b.dataset.u; prog.money -= UPGRADES[k].cost; prog.up.push(k); store.set("prog", prog); dress(); sound.play("coin"); hide(); await World.moveTo({ stone: "cut", pan: "kitchen", mat: "reception" }[k] || "dining"); await wait(1300); upgrade(done) });
}
function pause() {
  if (!running) return; running = false; show(`<div class="res"><div class="sheet"><h2>ひと休み</h2><p>休んでいるあいだは、火も客も止まります。</p><p class="lbl">移動のしかた（酔いやすい人は「またたき」）</p><div class="row tunes">${[[true, "またたき"], [false, "歩く"]].map(([k, n]) => `<button data-c="${k}" class="${store.get("calm", true) === k ? "main" : ""}">${n}</button>`).join("")}</div><p class="lbl">曲</p><div class="row tunes">${[["waltz", "ワルツ"], ["nocturne", "夜想曲"], ["box", "オルゴール"], ["none", "曲なし"]].map(([k, n]) => `<button data-t="${k}" class="${store.get("tune", "waltz") === k ? "main" : ""}">${n}</button>`).join("")}</div><div class="row"><button id="p-home">店を閉める</button><button class="main" id="p-ok">つづける</button></div></div></div>`); $("#p-ok").onclick = () => { hide(); running = true }; $("#p-home").onclick = title;
  over.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const v = b.dataset.c === "true"; store.set("calm", v); World.setCalm(v); over.querySelectorAll("[data-c]").forEach(x => x.classList.toggle("main", x === b)) });
  over.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { store.set("tune", b.dataset.t); sound.setTune(b.dataset.t); over.querySelectorAll("[data-t]").forEach(x => x.classList.toggle("main", x === b)) });
}
$("#b-pause").onclick = pause; const label = () => $("#b-sound").textContent = sound.on ? "音：入" : "音：切"; $("#b-sound").onclick = () => { sound.on ? sound.stop() : sound.start(); store.set("sound", sound.on); label() };
World.setCalm(store.get("calm", true)); document.addEventListener("visibilitychange", () => sound.hush(document.hidden)); sound.setTune(store.get("tune", "waltz")); label();
World.init(cv, p => { $("#load i").style.width = p * 100 + "%" }).then(() => { props(); World.onTick(tick); $("#load").classList.add("gone"); setTimeout(() => $("#load").remove(), 1200); title(); window.READY = 1 }).catch(e => { window.ERR = e.stack; $("#load p").textContent = "この端末では3Dを表示できませんでした。別のブラウザで開いてみてください。" });
