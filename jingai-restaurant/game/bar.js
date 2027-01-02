"use strict";
/* ============================================================
   飲み物（血のワイン）と、人外舞踏会
   せりふ・酒の名前・値段は data.js の DRINKS と BALL（すべて仮）
   g.drink ＝ 客が頼んだ飲み物 { k, ok }、S.cups ＝ 注いで持っている杯 [{ id, k, q }]
   ============================================================ */
/* 酒の台：客席の右の壁ぎわ。at＝台の中心、注ぐ場所は種類ごとに左右へずれる */
const BAR = { get at() { return World.hall ? [4.95, 7.35] : [4.12, 5.42] }, dy: { young: -.46, old: .02, fizz: .42 }, max: 4, cup: 1.32 };
const barX = () => BAR.at[0], barP = (k, dx, z) => W("dining", BAR.at[0] + dx, BAR.at[1] - BAR.dy[k], z);
const hasBar = () => S ? job("drink") : prog.night >= DRINKS.from;
const drinkOf = k => DRINKS.list[k], cupFor = g => g.st === "hold" && g.drink && !g.drink.ok ? S.cups.find(c => c.k === g.drink.k) : null;
/* まだ注いでいない飲み物の種類 */
const needDrinks = () => { if (!S || !job("drink")) return []; if (S.toast && !S.toast.done) return S.toast.n < BALL.toast ? ["fizz"] : []; const have = S.cups.map(c => c.k), out = []; for (const g of holds()) if (g.drink && !g.drink.ok) { const i = have.indexOf(g.drink.k); if (i >= 0) have.splice(i, 1); else out.push(g.drink.k) } return out };

/* ---------- 杯と瓶の立体 ---------- */
/* 杯：脚つきのガラス。横から見える縁だけが光る。中身は、注いだ高さまで描く */
const CUPB = [[.0905, .0], [.092, .012], [.098, .024], [.108, .034], [.12, .0395], [.132, .040], [.146, .0375], [.160, .0335], [.172, .031]];   // 椀の内側 [高さ, 半径]
const cupR = h => { for (let i = 1; i < CUPB.length; i++) if (h <= CUPB[i][0]) { const [a, r] = CUPB[i - 1], [b, q] = CUPB[i]; return lerp(r, q, (h - a) / (b - a)) } return .031 };
function mkCup(k) {
  const G = new T.Group(), lv = World.lights(), pf = [[0, 0], [.034, 0], [.035, .002], [.018, .006], [.0045, .012], [.0035, .045], [.0045, .080], [.012, .088], ...CUPB.slice(1).map(([h, r]) => [r + .0012, h]), [.0312, .174]].map(([r, h]) => new T.Vector2(r, h));
  const vs = "varying vec3 n,v;varying float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);h=position.y;gl_Position=projectionMatrix*p;}";
  const glass = new T.Mesh(new T.LatheGeometry(pf, 36), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { L: lv }, vertexShader: vs, fragmentShader: "varying vec3 n,v;varying float h;uniform float L;void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(v))),2.2),s=pow(max(0.,dot(N,normalize(vec3(-.45,.55,.7)))),40.)+.7*pow(max(0.,dot(N,normalize(vec3(.6,.25,.75)))),70.);gl_FragColor=vec4(vec3(1.,.86,.70)*(.35+.65*L),clamp(.07+f*.62+s,0.,.95));}" })); glass.renderOrder = 6;
  const c = new T.Color(drinkOf(k).color), u = { L: lv, c: { value: c }, e: { value: new T.Color(drinkOf(k).edge) } };
  const body = new T.Mesh(new T.LatheGeometry(CUPB.map(([h, r]) => new T.Vector2(r, h)), 32), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...u, y: { value: 0 } }, vertexShader: vs, fragmentShader: "varying vec3 n,v;varying float h;uniform vec3 c,e;uniform float L,y;void main(){if(h>y)discard;float f=abs(dot(normalize(n),normalize(v)));vec3 o=mix(e,c,smoothstep(.0,.75,f));o+=vec3(1.,.6,.4)*pow(max(0.,dot(normalize(n),normalize(vec3(-.45,.55,.7)))),30.)*.35;gl_FragColor=vec4(o*(.3+.7*L),1.);}" })); body.renderOrder = 4;
  const top = new T.Mesh(new T.CircleGeometry(1, 32), new T.ShaderMaterial({ uniforms: { ...u, f: { value: k === "fizz" ? 1 : 0 }, t: { value: 0 } }, vertexShader: "varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 q;uniform vec3 c,e;uniform float L,f,t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}void main(){float r=length(q);vec3 o=mix(c*1.25,e*1.5,smoothstep(.55,1.,r));o+=vec3(.9,.6,.4)*smoothstep(.09,.0,length(q-vec2(-.35,.4)))*.5;if(f>.5){vec2 g=floor(q*13.);float b=step(.45,h(g))*smoothstep(.62,.3,length(fract(q*13.)-.5));o=mix(o,vec3(.96,.72,.68),b*smoothstep(.45,1.,r)*.8);}gl_FragColor=vec4(o*(.3+.7*L),1.);}" })); top.rotation.x = -Math.PI / 2; top.renderOrder = 5;
  G.add(body, top); if (k === "fizz") { const fm = G.foam = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 28), new T.MeshBasicMaterial({ color: 0xd99a92 })); fm.renderOrder = 5; fm.visible = false; G.add(fm) } G.add(glass);
  /* a＝注いだ量（0〜1、椀の縁まで）、foam＝泡の厚み */
  G.fill = (a, foam = 0) => { const y = .091 + clamp(a, 0, 1) * .081; body.material.uniforms.y.value = y; body.visible = top.visible = a > .005; top.position.y = y; top.scale.setScalar(cupR(y) * .985); if (G.foam) { const f = clamp(foam, 0, 1 - a) * .081; G.foam.visible = f > .001; G.foam.scale.set(cupR(y + f / 2) * .985, Math.max(.0001, f), cupR(y + f / 2) * .985); G.foam.position.y = y + f / 2 } };
  G.fill(0); G.scale.setScalar(BAR.cup); G.traverse(o => { if (o.isMesh) { o.layers.set(1); o.frustumCulled = false } }); return G;
}

/* 酒の台を店に置く（props から一度だけ） */
function barProps() {
  const g = P.bar = World.use("bar", "dining", { at: [...BAR.at, 0] }); g.rotation.y = -Math.PI / 2; g.scale.setScalar(1);
  P.bottle = World.use("wbottle", "dining"); P.bottle.visible = false; World.scene().add(P.bottle);
  /* 首を透かす、ろうそく */
  const c = P.barC = new T.Mesh(new T.CylinderGeometry(.013, .016, .25, 12), new T.MeshBasicMaterial({ color: 0xc9a878 })); const cp = barP("old", -.03, 1.065).add(V(0, 0, -.052)); c.position.copy(cp); World.scene().add(c); P.barF = World.addFlame("dining", cp.clone().setY(1.215)); P.barF.p.y = 1.215;
  const st = P.pour = new T.Mesh(new T.CylinderGeometry(.0035, .0026, 1, 8), new T.MeshBasicMaterial({ color: 0x5a0a14 })); st.visible = false; st.layers.set(1); World.scene().add(st);
  /* 首のなかを流れてくる澱 */
  const l = P.lees = new T.Mesh(new T.SphereGeometry(1, 14, 10), new T.MeshBasicMaterial({ color: 0x120604, transparent: true, opacity: .85, depthTest: false })); l.visible = false; l.layers.set(1); l.renderOrder = 7; World.scene().add(l); const nk = P.lit = new T.Mesh(new T.CylinderGeometry(.0112, .0125, .070, 14), new T.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { o: { value: 0 } }, vertexShader: "varying vec3 n,v;varying float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);h=position.y/.07;gl_Position=projectionMatrix*p;}", fragmentShader: "varying vec3 n,v;varying float h;uniform float o;void main(){float f=abs(dot(normalize(n),normalize(v)));vec3 c=mix(vec3(.16,.03,.012),vec3(.86,.34,.10),smoothstep(.25,1.,f)*(1.-.55*abs(h)));gl_FragColor=vec4(c,o);}" })); nk.visible = false; nk.layers.set(1); nk.renderOrder = 6; World.scene().add(nk);
  const gl = P.neck = World.spr(World.tex().tGlow, { a: 0, c: 0xff9a40 }); gl.scale.setScalar(.20); World.scene().add(gl);
  barDress();
}
function barDress() { if (!P.bar) return; const on = !!hasBar(); P.bar.visible = P.barC.visible = on; P.barF.r = on ? "dining" : "off"; if (P.barF.g) P.barF.g.visible = on; if (P.barF.f) P.barF.f.visible = on; P.bar.position.copy(W("dining", ...BAR.at, 0)); const cp = barP("old", -.03, 1.065).add(V(0, 0, -.052)); P.barC.position.copy(cp); P.barF.p.set(cp.x, 1.215, cp.z) }

/* ---------- 注ぐ ----------
   若い血：樽の栓をひねる。金の印で止めるだけ
   古い血：瓶を傾け、首をろうそくで透かす。底にたまった澱が口へ来るまえに止める
   泡の血：注ぐと泡が先に立つ。あふれるまえに休み、しずまったら足す */
function askPour() {
  if (S.mode || S.dark) return; if (S.cups.length >= BAR.max && !(S.toast && !S.toast.done)) return cupsFull(); const L = Object.keys(DRINKS.list).filter(k => k !== "fizz" || S.def.ball), n = needDrinks(); sound.play("pick");
  if (S.toast && !S.toast.done) return startPour("fizz");
  pickBox("lost cask", "どれを注ぐ？", L.map(k => `<button data-k="${k}"><b>${drinkOf(k).name}</b><small>${drinkOf(k).how}${n.includes(k) ? `<em>　${n.filter(x => x === k).length}杯、頼まれている</em>` : ""}</small></button>`).join("") + `<button class="no" data-k="x"><b>もどる</b></button>`, k => { endMode(true); k === "x" ? sound.play("pick") : startPour(k) });
}
/* 杯で手がふさがったとき。頼まれていないものは、キールが飲む */
function cupsFull() { const w = holds().filter(g => g.drink && !g.drink.ok).map(g => g.drink.k), i = S.cups.findIndex(c => !w.includes(c.k)); if (i < 0) return toast("杯は、四つまで。先に運ぼう"); S.cups.splice(i, 1); sig = ""; sound.play("pour"); toast("余った杯は、キールが飲んだ", 2200) }
async function startPour(k) {
  if (S.mode) return; if (S.cups.length >= BAR.max && !(S.toast && !S.toast.done)) return cupsFull();
  const D = drinkOf(k), m = S.mode = { kind: "pour", k, lock: true, tip: "", a: 0, f: 0, spill: 0, tilt: 0, ex: [], sed: k === "old" ? .50 + Math.random() * .24 : 9 }; sound.play("pick"); sound.place("dining");
  const dy = BAR.dy[k], y = BAR.at[1] - dy, x = barX(), tall = innerHeight > innerWidth; World.ST.cask = [["dining", x - (tall ? 1.02 : .92), y - .16, 1.36], ["dining", x - .1, y + .02, tall ? 1.02 : 1.0], tall ? 44 : 42]; await World.moveTo("cask"); if (S?.mode !== m) return;
  const c = m.c = mkCup(k); c.position.copy(barP(k, -.17, .94)); World.scene().add(c); m.ex.push(c); if (k !== "young") { P.bottle.visible = true; P.bottle.position.copy(barP(k, -.10, .94)); P.bottle.rotation.set(0, -Math.PI / 2, 0) }
  const b = m.bar = document.createElement("div"); b.className = "pourbar cup " + k; b.innerHTML = `<i></i><b></b>${k === "old" ? "<u></u>" : ""}${k === "fizz" ? "<s></s>" : ""}`; game.append(b); m.ex.push({ removeFromParent: () => b.remove() });
  m.goal = k === "old" ? Math.min(DRINKS.line, m.sed - .045) : DRINKS.line; b.querySelector("b").style.cssText = `left:${(m.goal - .035) * 100}%;width:7%`; if (m.sed < 1) b.querySelector("u").style.left = m.sed * 100 + "%"; m.tip = D.tip; m.lock = false;
}
function pourAim(m, ty) { if (ty === "down") { m.down = true; m.t0 = now } if (ty === "up") m.down = false }
function stepPour(m, dt) {
  if (!m.c) return; const k = m.k, tap = k === "young", c = m.c, base = c.position; m.tilt += ((m.down ? 1 : 0) - m.tilt) * Math.min(1, dt * (tap ? 14 : 7)); const run = m.down && m.tilt > .72;
  /* 瓶：口が杯の真上に来るように傾ける */
  if (!tap) { const g = P.bottle, th = m.tilt * (1.62 + m.a * .22), lip = V(base.x, base.y + .172 * BAR.cup + .045, base.z), rest = barP(k, -.10, .94).add(V(0, 0, -.12)), dir = V(0, Math.cos(th), Math.sin(th)), to = lip.clone().addScaledVector(dir, -.30); g.position.lerpVectors(rest, to, Math.min(1, m.tilt * 1.15)); g.quaternion.setFromUnitVectors(V(0, 1, 0), dir) }
  if (run) { const r = { young: .40, old: .24, fizz: .30 }[k]; m.a += dt * r; m.any = 1; if (k === "fizz") m.f += dt * r * 1.75; if (now > (m.sn || 0)) { sound.play("pour"); m.sn = now + .15 } if (k === "fizz" && Math.random() < dt * 26) World.bit(V(base.x + (Math.random() - .5) * .05, base.y + (.12 + m.a * .07) * BAR.cup, base.z + (Math.random() - .5) * .05), V(0, .25, 0), { c: 0xf0c0b4, s: .004, y: 0, l: .35 }) }
  else if (k === "fizz") m.f = Math.max(0, m.f - dt * .34 * (.35 + m.f));
  const st = P.pour; st.visible = run; if (run) { const top = tap ? barP(k, -.262, 1.262) : V(base.x, base.y + .172 * BAR.cup + .045, base.z), y1 = base.y + (.093 + m.a * .08) * BAR.cup, h = Math.max(.01, top.y - y1); st.material.color.set(drinkOf(k).color); st.position.set(base.x, y1 + h / 2, base.z); st.scale.set(1, h, 1) }
  c.fill(m.a, m.f);
  /* 澱：瓶の肩から口へ、にじり寄る */
  if (k === "old") { const s = clamp((m.a - (m.sed - .26)) / .26, 0, 1), on = m.tilt > .5, g = P.bottle, p = V(0, lerp(.232, .272, s), 0).applyQuaternion(g.quaternion).add(g.position), l = P.lees; l.visible = on; l.position.copy(p); l.position.y -= .002; l.quaternion.copy(g.quaternion); l.scale.set(.0088, .004 + .021 * s, .0088); l.material.opacity = .25 + .72 * s; const nk = P.lit; nk.visible = on; nk.material.uniforms.o.value = clamp((m.tilt - .5) * 2, 0, 1) * .92; nk.quaternion.copy(g.quaternion); nk.position.copy(V(0, .262, 0).applyQuaternion(g.quaternion).add(g.position)); P.neck.position.copy(V(0, .265, 0).applyQuaternion(g.quaternion).add(g.position)).add(V(.05, 0, 0)); P.neck.material.opacity = .95 * m.tilt }
  if (m.f + m.a > 1.0) { m.f = 1.0 - m.a - .12; m.spill++; m.a -= .02; m.down = false; sound.play("drop"); toast("あふれた。泡がしずまるまで待つ", 1500); for (let i = 0; i < 8; i++) World.bit(V(base.x, base.y + .17 * BAR.cup, base.z), V((Math.random() - .5) * .5, .1, (Math.random() - .5) * .5), { c: 0xb04048, s: .005, y: .945, l: 2 }) }
  if (m.a >= .97) m.down = false;
  const b = m.bar; b.firstChild.style.width = Math.min(1, m.a) * 100 + "%"; if (k === "fizz") { const s = b.querySelector("s"); s.style.left = m.a * 100 + "%"; s.style.width = Math.max(0, m.f) * 100 + "%" }
  if (!m.any || m.down || run || m.tilt > .3) return; if (k === "fizz" && m.a < m.goal - .05) return;
  const d = Math.abs(m.a - m.goal), dirty = m.a > m.sed; let q = d < .035 ? 1 : d < .09 ? .7 : .4; if (dirty) q = .25; q = Math.max(.25, q - m.spill * .2); m.end = m.lock = true; m.tip = ""; m.bar.remove(); c.fill(m.a, 0); sound.play(q === 1 ? "ready" : "plate"); P.lees.visible = P.lit.visible = false;
  toast(dirty ? "澱が、まじってしまった" : q === 1 ? (k === "old" ? "澱を残して、きれいに注げた" : "ちょうど") : m.a < m.goal ? "少し足りない" : "少し多い", 1200);
  const s0 = S; setTimeout(() => { if (S !== s0 || S.mode !== m) return; endMode(true); if (S.toast && !S.toast.done) { S.toast.n++; S.toast.q += q; sig = ""; return S.toast.n >= BALL.toast ? toastAll() : startPour("fizz") } S.cups.push({ id: ++S.seq, k, q }); sig = ""; World.moveTo("dining") }, 750);
}
/* endMode から呼ばれる後片づけ */
function pourEnd() { if (!P.bottle) return; P.bottle.visible = P.pour.visible = P.lees.visible = P.lit.visible = false; P.neck.material.opacity = 0 }

/* ---------- 運ぶ ---------- */
async function bringCup(g, c) {
  if (S.mode || g.busy) return; const s = S, D = drinkOf(c.k); S.cups = S.cups.filter(x => x !== c); g.drink.ok = 1; g.drink.q = c.q; sig = ""; S.mode = { kind: "serve", lock: true, tip: "" }; await World.moveTo("plate" + g.seat, { d: .8 }); if (S !== s) return;
  const [x, y] = World.TB[g.seat], o = g.cg = mkCup(c.k), to = W("dining", x - .32, y + .02, .752); o.fill(DRINKS.line); o.scale.setScalar(1.25); World.scene().add(o); o.position.copy(to).add(V(.08, .22, .3)); await glide(o, to, .5); sound.play("clink"); if (S !== s) return;
  g.wt = (g.wt || 0) * (c.q >= .7 ? .45 : .7); const v = Math.round(D.pay * (c.q >= 1 ? 1.4 : c.q >= .7 ? 1 : .5)) + lv("cask") * 2; S.pay += v; S.wineN = (S.wineN || 0) + 1; g.sh.ang = 0; say(g, (g.kind === "silent" ? MUTE.drink : (VOICE[g.reg] || VOICE[g.who])?.drink)?.[c.q >= .7 ? 0 : 1] || pick(c.q >= 1 ? D.great : c.q >= .7 ? D.good : c.q < .3 && c.k === "old" ? DRINKS.lees : DRINKS.poor), 3); coin("＋" + v); sound.play("coin"); if (g.suva) g.sh.act("joy", 2.4);
  tween(1.6, k => o.fill(DRINKS.line * (1 - .55 * k)), k => k); await wait(1500); if (S !== s) return; if (S.mode?.kind === "serve") S.mode = null; if (/^plate/.test(World.rig.st)) World.moveTo("dining");
}
/* 注文に、飲み物をつける */
function giveDrink(g) { if (!job("drink") || g.drink || g.cold || g.sir || g.kara || g.kind === "silent" || g.hide) return; const b = S.def.ball; if (Math.random() > DRINKS.chance) return; g.drink = { k: b && Math.random() < .3 ? "fizz" : g.suva || Math.random() < .5 ? "young" : "old", ok: 0 }; if (S.drinkFirst == null && !b) { S.drinkFirst = 1; g.drink.k = "young" } }
const drinkBadge = g => g.drink ? `<i class="dk ${g.drink.k} ${g.drink.ok ? "ok" : ""}" title="${drinkOf(g.drink.k).name}">${DKI}${drinkOf(g.drink.k).short}</i>` : "";
const DKI = '<svg viewBox="0 0 20 28" aria-hidden="true"><path class="w" d="M4.6 9.5h10.8c0 4-2 6.6-5.4 6.6s-5.400-2.600-5.400-6.600z"/><path class="g" d="M4.500 2.500c-1.200 7 .4 13.600 5.500 13.600s6.700-6.600 5.500-13.600zM10 16.200v8.300M5.500 25.500h9"/></svg>';
const cupTray = () => S.cups.map(c => `<button class="it cup ${c.k}" data-cup="${c.id}">${DKI}<span>${drinkOf(c.k).short2}</span></button>`).join("");
$("#tray").addEventListener("click", e => { const b = e.target.closest("[data-cup]"); if (!b || !running) return; const c = S.cups.find(c => c.id === +b.dataset.cup), g = c && holds().find(g => g.drink && !g.drink.ok && g.drink.k === c.k); toast(!c ? "" : g ? `${SEAT[g.seat]}の客が、頼んでいる` : "いま、頼んでいる客はいない", 1800) });

/* ---------- 人外舞踏会 ---------- */
const ballOpen = () => prog.night >= BALL.after8 || prog.cleared, ballNext = () => prog.night === BALL.after8 && prog.ball == null && !prog.cleared;
/* 舞踏会は、城の広間で開く。world.js の setHall が客席を広間に入れかえるので、W("dining", …) はそのまま広間の中の位置になる */
let hallP = null;
const loadHall = () => hallP ||= Pack.load("hall").then(() => World.loadHall()).catch(() => { hallP = null });
function enterHall(on) {
  const was = World.hall; if (World.setHall(on) === was) return; document.body.classList.toggle("ball", World.hall); bgm(); [P.bar, P.bottle].forEach(o => o && World.setRoom(o, "dining")); if (World.hall && !P.hallD) hallDress(); if (P.hallD) P.hallD.forEach(s => s.to = s.u.v.value = on ? 1 : 0); dress(); if (World.room === "dining") World.moveTo("dining", { cut: true });
}
/* いまの場所に合う曲をかける。城では楽団のワルツ、店では設定で選んだ曲。「曲なし」なら、城でもかけない */
/* 店のテーマは、夜をこすごとに楽器が一つずつ加わる（theme0＝第一夜 … theme9＝第十夜、theme10＝物語のあと。中身は tools/bgm/play.js の HAS） */
const layer = () => prog.cleared && !(S && S.night < NIGHTS.length) ? 10 : clamp(S && S.night < NIGHTS.length ? S.night : prog.night || 0, 0, 9);
function bgm() { let t = store.get("tune", "theme"); if (t === "theme") t += layer(); if (!World.hall || t === "none") return sound.setTune(t); sound.setTune(S?.last ? "last" : "ball"); if (!S?.last) sound.ready("last") }
/* 広間の飾り：床と丸窓の魔法陣、側廊の暗がりの触手と目 */
function hallDress() {
  const f = World.sigil("satan", 3.0, { dim: .55, room: "dining" }), r = World.sigil("satan", 2.12, { wall: 1, dim: .03, room: "dining" }), X = World.tentacle; f.m.position.copy(W("dining", 0, 14.4, .016)); r.m.position.copy(W("dining", 0, 27.62, 8.45)); P.hallD = [f, r];
  /* 窓の外：赤い炎の空が、上へいくほど紫に沈む */
  const glow = (x, z, w, h, rose) => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d"), q = rose ? g.createRadialGradient(64, 128, 4, 64, 128, 130) : g.createLinearGradient(0, 256, 0, 0); (rose ? [[0, "#ffb070"], [.28, "#f0482a"], [.62, "#a81428"], [1, "#4a0c4a"]] : [[0, "#ffa050"], [.3, "#d8301e"], [.65, "#8a1238"], [1, "#4a1a9a"]]).forEach(a => q.addColorStop(...a)); g.fillStyle = q; g.fillRect(0, 0, 128, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.copy(W("dining", x, 27.7, z)); World.scene().add(m) };
  glow(0, 8.45, 4.6, 4.6, 1); for (const s of [-1, 1]) glow(s * 4.1, 4.8, 1.7, 5.4);
  X("dining", [-7.7, 12.6, 0], { len: 5.2, rad: .27, dir: .18, curl: 1.7, seed: 1.3 }); X("dining", [7.6, 13.4, 0], { len: 5.6, rad: .29, dir: -.2, curl: -1.8, seed: 3.1 }); X("dining", [-6.9, 17.4, 7.2], { len: 4.2, rad: .22, dir: 3.0, curl: 2.0, seed: 5 }); X("dining", [7.0, 8.4, 7.2], { len: 3.8, rad: .2, dir: 3.25, curl: -2.1, seed: 7.7 }); X("dining", [-7.2, 8.0, 7.2], { len: 3.6, rad: .19, dir: 3.05, curl: 1.8, seed: 9.4 });
  for (const s of [-1, 1]) for (const [y, z, q] of [[4.6, 2.6, .3], [9.2, 3.6, .36], [9.2, 1.7, .22], [13.8, 2.7, .38], [18.4, 3.3, .4]]) World.addEye("dining", s * 8.94, y + s * .3, z, s < 0 ? "-x" : "x", q, .3);
}
/* 踊る影：床の魔法陣の上を、二人ずつ組んで回る */
function startDance() { const n = World.quality <= 1 ? 2 : 3, K = shuffle(["tall", "horn", "antler", "wide", "mask", "thin"]); S.dance = Array.from({ length: n * 2 }, (_, i) => { const sh = World.shade(K[i], "dining"); sh.G.scale.setScalar(.86); sh.fr = 1.2; sh.vis = 1; return { sh, p: Math.floor(i / 2) / n, s: i % 2 } }); S.danceT = 0; stepDance(0) }
function stepDance(dt) {
  const v = S.last ? 1.28 : 1; S.danceT += dt * v; World.danceT = S.danceT; const b = World.back; for (const { sh, p, s } of S.dance) { const a = S.danceT * .20 + p * 6.283, c = S.danceT * 1.75 + p * 4, X = Math.cos(a) * 3.0, Y = World.hall ? 14.4 + Math.sin(a) * 2.7 : b - 1.05 + Math.sin(a) * .42, o = (s ? 1 : -1) * .27, beat = Math.abs(Math.sin(S.danceT * 2.98)); sh.G.position.copy(W("dining", X + Math.cos(c) * o, Y + Math.sin(c) * o * .6, 0)); sh.G.position.y = .02 + beat * .035; sh.look = Math.cos(c) * (s ? -.6 : .6) }
}
/* 乾杯 */
async function toastAll() {
  const s = S, t = S.toast; S.mode = { kind: "serve", lock: true, tip: "" }; await World.moveTo("dining"); if (S !== s) return; const sn = t.sh = World.shade("satan", "dining"); sn.sig = "satan"; sn.u.uGold.value = 1; sn.G.position.copy(W("dining", 0, World.hall ? 3.3 : 5.0, 0)); sn.vis = 1; sn.fr = 2; sound.play("satan"); await wait(1100); if (S !== s) return sn.dispose();
  sn.mo = .3; sn.feel?.("", "host"); await talk(BALL.cheers); if (S !== s) return sn.dispose(); sn.mo = 0; for (let i = 0; i < 6; i++) setTimeout(() => S === s && sound.play("clink"), i * 130); World.flash(.9); for (let i = 0; i < 26; i++) World.puff(W("dining", (Math.random() - .5) * 6, 3.4 + Math.random() * 4.6, 1.2 + Math.random() * 1.6), { c: 0xffc060, add: 1, a: .7, z: .02, g: .05, l: 2.6, vy: .18 });
  const good = t.q / BALL.toast, v = Math.round(BALL.toastPay * (.5 + good * .5)); S.pay += v; coin("＋" + v); sound.play("coin"); t.done = 1; S.warm = good >= .7 ? 1 : 0; toast(S.warm ? "乾杯。席があたたまり、客が待ってくれる" : "乾杯。……すこし、量がそろっていない", 3000); sn.vis = 0; setTimeout(() => sn.dispose(), 2500); endMode(true); S.mode = null; S.next = S.t + 1.5; sig = "";
}
/* 舞踏会の一晩の用意と、進み */
function ballNight(def) {
  S.cups = []; S.dance = S.host = null; S.toast = null; enterHall(!!def.ball); bgm(); barDress(); if (!def.ball) return; S.lostOn = false; S.toast = { n: 0, q: 0, done: 0 }; startDance();
  if (!World.hall) return; const K = shuffle(["tall", "horn", "wide", "wing", "antler"]), ext = prog.suva ? "suva" : "mask", L = [K[0], "small", K[1], K[2], K[3], ext, "beel", K[4]];
  S.host = L.map((k, n) => { const sh = World.shade(k, "dining"), [x, y] = World.TB[n]; if (k === "beel") sh.u.uEc.value.set(1.6, .22, .12); sh.G.position.copy(W("dining", x, y + .84, 0)); sh.G.position.y = lift(sh); sh.seat = 1; sh.u.uIn.value = 1; return { k, sh, seat: n, g: null, rest: 0 } });
}
/* 席に着いている客が、つぎつぎに頼む */
function ballOrder(i) {
  const vip = S.kinds[i] === "vip", free = S.host.filter(h => !h.g && h.rest < S.t), h = vip ? free.find(h => h.k === "beel") : pick(free.filter(h => h.k !== "beel")); if (!h) return false;
  const g = { id: ++S.seq, st: "hold", seat: h.seat, dish: dishOf(S.menu[i]), kind: vip ? "vip" : "", pen: 0, sh: h.sh, host: h, t0: S.t, wt: 0 }; h.g = g;
  if (!vip) spareFry(g, i); if (vip) Object.assign(g, { vip: VIPS.beel, who: "beel", list: S.vip.list, eaten: 0, dish: dishOf(S.vip.list[0]) }); else { if (REG[h.k]) { g.reg = h.k; g.lv = regLv(h.k) } if (h.k === "suva") g.suva = 1; if (g.dish.ask) g.spec = pick(["rare", "normal", "well"]) }
  S.guests.push(g); S.asked++; giveDrink(g); const s = g.spec && DONE[g.spec]; say(g, (vip ? pick(BEEL.first).replaceAll("{d}", callOf(g.dish)) : g.suva ? pick(SUVA.order).replaceAll("{d}", callOf(g.dish)) : g.spec ? pick(ln(g, "picky")).replaceAll("{d}", callOf(g.dish)).replaceAll("{s}", s) : `${callOf(g.dish)}を。`) + (g.drink ? `<br>${drinkOf(g.drink.k).name}も。` : ""), 3.4);
  if (g.suva) g.sh.act("talk", 2.4); sound.play("write"); sound.play("hang"); if (World.room !== "dining" && !S.mode) toast(`${SEAT[g.seat]}の客が「${callOf(g.dish)}」を頼んだ`, 1800); return true;
}
function stepOrders() {
  if (!S.toast.done || S.come >= S.def.guests) return; const n = S.guests.length, max = S.last && innerWidth > 700 ? 5 : 4; if (!n) S.next = Math.min(S.next, S.t + 1); if (S.t < S.next || n >= max || S.chat?.h && S.t < S.chat.until + .3) return; if (ballOrder(S.come)) { S.come++; S.next = S.t + (S.last ? BALL.def.gap * .6 : BALL.def.gap) } else S.next = S.t + 1;
}
/* 舞踏会の夜だけは、キールが肉を切っておいてくれる */
function keelCut(c) {
  if (S.mode) return; if (S.tray.length >= cap()) return toast("両手がふさがっている。先に火にかけよう"); const it = { id: ++S.seq, kind: "cut", cut: c, p: c === "blood" ? null : person(), cq: 1 }; S.tray.push(it); S.sel = it.id; sig = ""; sound.play("chop"); const pr = P["p" + c]; if (pr) pr.sw = 1; toast(`キールが切っておいた「${CUTS[c].name}」を、受けとった`, 1500);
}
function stepBall(dt) {
  if (S.dance) stepDance(dt); if (!S.def.ball) return; if (!S.toast.done) S.next = S.t + 2.5; if (World.room === "dining" && Math.random() < dt * 3) World.puff(W("dining", (Math.random() - .5) * 8, 3 + Math.random() * 7, 3.4), { c: 0xffb850, add: 1, a: .5, z: .012, g: .02, l: 4.5, vy: -.28 });
  if (S.host) for (const h of S.host) if (!h.g) { h.sh.mo = Math.sin(now * 5 + h.seat * 2) * Math.sin(now * .7 + h.seat * 1.7) > .55 ? .22 : 0; h.sh.ang = 0 }
  stepChat();
  if (!S.last && S.toast.done && S.come >= S.def.guests - 4) { S.last = 1; bgm(); World.setLevel(.78); sound.play("bell", .3); toast("最後の曲が、始まった。注文が、さらに速くなる", 3000) }
}
/* スヴァカとベルゼブブの話。主人公が広間にいて、手がふさがっていないときに始まる */
function stepChat() {
  const f = k => S.host?.find(h => h.k === k); let c = S.chat; if (!c) { if (S.toast.done && S.gone >= 2 && f("suva") && World.room === "dining" && !S.mode && !World.rig.path) S.chat = { i: -1, until: 0 }; return }
  if (c.over || S.t < c.until) return; const h = f(BALL.chat[c.i + 1]?.[0]); if (c.h) c.h.sh.mo = 0; c.h = null; if (S.guests.some(g => g.say)) return; if (++c.i >= BALL.chat.length) { c.over = 1; c.h = null; return } c.h = h; c.s = BALL.chat[c.i][1]; c.until = S.t + 1.8 + c.s.length * .075; if (h.k === "suva") h.sh.act("talk", 2.2);
}
function ballClear() { S.dance?.forEach(d => d.sh.dispose()); S.host?.forEach(h => h.sh.dispose()); S.toast?.sh?.dispose?.(); for (const g of S.guests) g.cg?.removeFromParent() }
/* 店の扉を、城へつなぐ */
const ballGo = () => { loadHall(); tale(BALL.before, async () => { show('<p class="wait">扉を、城へつないでいます</p>', 1); await loadHall(); enterHall(true); tale(BALL.arrive, () => prep(BALL.def, 98)) }) };

bgm();
