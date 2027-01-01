"use strict";
/* ============================================================
   一夜の終わりと、二つの帳面
   closing …（最軽量のとき）ろうそくが一本ずつ消える → 残った一卓へ。そのあと main.js の res() が伝票と給料袋を並べる
   Book …… 見開きの本。サタンの帳面と、主人公の常連帳で使う
   ============================================================ */
const calm_ = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
/* 扉の外に下がる札を、店の中から見たところ。両面の板なので、営業中のあいだ、中からは CLOSED の面が見える */
function shutSign(open) {
  const Q = P.shut ||= (() => { const f = t => (g, w, h) => {
      const y0 = h * .40, bh = h * .58, x0 = w * .03, bw = w * .94; g.clearRect(0, 0, w, h); g.strokeStyle = "#7a5a38"; g.lineWidth = w * .016; g.beginPath(); g.moveTo(w * .12, y0 + h * .07); g.lineTo(w / 2, h * .04); g.lineTo(w * .88, y0 + h * .07); g.stroke(); g.fillStyle = "#15090a"; g.beginPath(); g.arc(w / 2, h * .045, w * .02, 0, 7); g.fill();
      g.save(); g.beginPath(); g.roundRect(x0, y0, bw, bh, h * .07); g.fillStyle = "#3a1e12"; g.fill(); g.clip(); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${i % 3 ? "18,7,4" : "120,72,42"},${.08 + (i * 37 % 11) / 90})`; g.lineWidth = 1 + i % 3; const y = y0 + i * 43 % bh; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 5, w * .7, y - 5, w, y + 2); g.stroke() } g.restore(); g.strokeStyle = "#160806"; g.lineWidth = w * .012; g.beginPath(); g.roundRect(x0, y0, bw, bh, h * .07); g.stroke();
      g.font = `800 ${bh * (t.length > 4 ? .4 : .5)}px "Shippori Mincho B1",serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#120504"; g.fillText(t, w / 2, y0 + bh * .53); g.fillStyle = "#a89070"; g.fillText(t, w / 2, y0 + bh * .55) };
    const Q_ = ["CLOSED", "OPEN"].map(t => World.board("reception", -.47, -5.255, 1.70, .44, .36, "r", f(t), 420));
    Q_.forEach(m => { m.material.transparent = true; m.material.depthWrite = false; m.layers.set(1) }); return Q_ })();
  Q[0].visible = open; Q[1].visible = !open; return Q;
}
/* 消したろうそくを、ぜんぶともしなおす */
function lampsOn() { World.flames.forEach(f => { if (f.shut) { f.shut = 0; f.on = true } }); World.setLevel(1) }
/* まかないのあと、結果の紙へ戻るときに、もう一度うす暗くする */
function duskAgain() { const [x, y] = World.TB[1], last = W("dining", x, y, .8), L = World.flames.filter(f => f.r === "dining" && f.on && !f.always && f.kind === "candle").sort((a, b) => b.p.distanceTo(last) - a.p.distanceTo(last)); L.slice(0, -1).forEach(f => { f.on = false; f.shut = 1 }); World.setLevel(.26) }
/* 一夜の終わりに残る一卓を、見おろす視点 */
function lastTable() { const [x, y] = World.TB[1]; World.ST.last = [["dining", x, y - 1.25, 1.72], ["dining", x, y + .02, .76], 44]; return "last" }
async function closing(s, next) {
  if (World.hall || calm_() || !World.TB[1]) return next(); let stop = 0; s.shut = 1; const ok = () => !stop && S === s;
  hide(); game.classList.add("off"); const o = document.createElement("div"); o.id = "shut"; o.innerHTML = `<i></i><button class="skip">とばす</button>`; document.body.append(o); const veil = o.firstChild, end = () => { o.classList.add("out"); setTimeout(() => o.remove(), 700) };
  const [x, y] = World.TB[1], last = W("dining", x, y, .8); World.ST.shut = [["reception", -.2, -3.5, 1.56], ["reception", -.3, -5.3, 1.56], tallView() ? 34 : 30]; World.ST.dusk = [["dining", 0, .5, 1.72], ["dining", x * .4, 5.4, 1.0], tallView() ? 62 : 58]; lastTable();
  const L = World.flames.filter(f => f.r === "dining" && f.on && !f.always && f.kind === "candle").sort((a, b) => b.p.distanceTo(last) - a.p.distanceTo(last)), out = f => { f.on = false; f.shut = 1 }, rest = () => { duskAgain(); shutSign(false) };
  o.querySelector(".skip").onclick = () => { if (stop) return; stop = 1; rest(); World.moveTo("last", { cut: true }); end(); next() };
  shutSign(false);
  veil.style.opacity = 1; await wait(420); if (!ok()) return; World.moveTo("dusk", { cut: true }); await wait(160); veil.style.opacity = 0; await wait(700);
  /* 遠いほうから、一本ずつ。消えるたびに、部屋が一段ずつ暗くなる */
  const n = L.length - 1; for (let i = 0; i < n; i++) { if (!ok()) return; const f = L[i]; out(f); if (i % 2 === 0) sound.play("drop"); for (let j = 0; j < 2; j++) World.puff(f.p.clone(), { c: 0xcfc4b8, a: .3, z: .03, g: .16, l: 1.8 }); World.setLevel(1 - .74 * (i + 1) / n); await wait(Math.max(90, 2600 / n)) }
  await wait(500); if (!ok()) return; World.moveTo("last"); await wait(1500); if (!ok()) return; stop = 1; end(); next();
}
/* 伝票が一枚ずつ重なり、給料袋が置かれて、封蝋が押される。still＝二度目からは、並んだまま出す */
function billTop(name, rows, st, total, still) {
  const n = rows.length, d = Math.min(.16, 1.9 / n), D = .5 + n * d, R = i => ((i * 47) % 11 - 5) * 1.3, M = { great: "great", good: "good", okay: "okay", bad: "bad" };
  return { D, html: `<div class="left"><h2>${name}　閉店</h2><div class="slips">${rows.map((r, i) => `<div class="slp" style="--r:${R(i)}deg;--y:${(i * 29) % 9 - 4}px;--t:${(.3 + i * d).toFixed(2)}s"><small>№ ${String(i + 1).padStart(2, "0")}</small><b>${r.d}</b><i class="${M[r.r] || "okay"}">${RANK[r.r]}</i></div>`).join("")}</div><div class="env" style="--t:${D.toFixed(2)}s"><span>給料</span><div class="stars" aria-label="星${st}つ">${[0, 1, 2].map(i => `<i class="${i < st ? "on" : ""}" style="--t:${(D + .95 + i * .4).toFixed(2)}s"></i>`).join("")}</div><p>銀貨 <b>${total}</b>枚</p></div></div>`, play(box) {
    if (still || calm_()) return box.classList.add("still"); let on = 1; const T = [], at = (t, f) => T.push(setTimeout(() => on && box.isConnected && f(), t * 1000)); rows.forEach((r, i) => at(.5 + i * d, () => sound.play("write", .35))); at(D + .35, () => sound.play("plate")); for (let i = 0; i < st; i++) at(D + 1.1 + i * .4, () => sound.play("stamp")); at(D + 2.3, () => sound.play("tear", .4)); at(D + 2.4, () => sound.play("coin"));
    box.querySelector(".sheet").style.setProperty("--t", (D + 2.2).toFixed(2) + "s"); at(D + 3.2, () => box.classList.add("still")); box.addEventListener("click", e => { if (on && !box.classList.contains("still")) { on = 0; T.forEach(clearTimeout); box.classList.add("still"); if (!e.target.closest("button") || +getComputedStyle(box.querySelector(".sheet")).opacity > .6) return; e.stopPropagation(); e.preventDefault() } }, true);
  } };
}

/* 結果の画面を、スクロールなしで一枚におさめる。入らなければ、詰める → 覚え書きを見出しにたたむ → ぜんたいを縮める、の順 */
function fitBill(root) {
  const sheet = root.querySelector(".sheet"), still = root.classList.contains("still"), over_ = () => root.scrollHeight > root.clientHeight + 2; root.classList.add("still"); root.classList.remove("c1", "c2"); root.style.setProperty("--z", 1);
  let N = sheet.querySelector(".nbx"); if (!N) { const L = [...sheet.children].filter(e => e.matches(".newjob,.miss,.rec")); if (L.length) { N = document.createElement("div"); N.className = "nbx"; L[0].before(N); N.append(...L); if (L.length > 1) { const T = document.createElement("div"); T.className = "mt"; T.innerHTML = L.map((e, i) => `<button data-m="${i}">${e.querySelector("b")?.textContent.replace(/「.*/, "") || (e.matches(".miss") ? "聞きそびれた話" : "記録")}</button>`).join(""); N.prepend(T); const open = i => { L.forEach((e, k) => e.classList.toggle("cur", k === i)); T.querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-pressed", k === i)) }; T.onclick = e => { const b = e.target.closest("button"); if (b) { sound.play("pick"); open(+b.dataset.m) } }; open(0) } } }
  if (!over_() && innerWidth >= 1400) for (let z = 1.05; z <= 1.36; z += .05) { root.style.setProperty("--z", z); if (over_() || root.scrollHeight - root.querySelector(".sheet").offsetHeight < 60) { root.style.setProperty("--z", z - .05); break } }
  if (over_()) root.classList.add("c1"); if (over_()) root.classList.add("c2"); for (let z = .96; over_() && z > .56; z -= .03) root.style.setProperty("--z", z); if (!still) root.classList.remove("still");
}
/* ---------- 画面の切り替え：墨 ----------
   部屋を移るときの墨と同じにじみ方で、紙や本の画面も切り替える。黒く覆ったところで中身を入れかえ、墨が引く */
const Ink = (() => {
  let c = null, x = null, M = null, im = null, on = 0; const W_ = 288, H_ = 180, h = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q) };
  const n = (a, b) => { const i = Math.floor(a), j = Math.floor(b); let u = a - i, v = b - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v };
  function make() { c = document.createElement("canvas"); c.id = "inkv"; c.width = W_; c.height = H_; x = c.getContext("2d"); im = x.createImageData(W_, H_); M = new Float32Array(W_ * H_); for (let i = 0; i < W_ * H_; i++) { im.data[i * 4] = 6; im.data[i * 4 + 1] = 2; im.data[i * 4 + 2] = 3 } }
  function seed() { const s = Math.random() * 90, as = innerWidth / innerHeight; for (let j = 0; j < H_; j++) for (let i = 0; i < W_; i++) { const u = i / W_, v = j / H_, a = u * as * 5 + s, b = v * 5 + s, z = n(a, b) * .55 + n(a * 2.3 + 7, b * 2.3 + 7) * .28 + n(a * 6.1, b * 6.1) * .17, g = Math.hypot((u - .5) * Math.min(as, 1.6), v - .5) * .95; M[j * W_ + i] = g * .62 + z * .5 } }
  /* lo より内がわが墨。k が進むと、まん中から外へ広がる */
  function draw(k, hole) { const e = k * 1.3 - .14, d = im.data; for (let i = 0; i < M.length; i++) { let a = (e - M[i]) / .05 + .5; a = a < 0 ? 0 : a > 1 ? 1 : a; d[i * 4 + 3] = 255 * (hole ? 1 - a : a) } x.putImageData(im, 0, 0) }
  const run = (ms, f) => new Promise(ok => { const t0 = performance.now(), s = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); f(k); k < 1 ? requestAnimationFrame(s) : ok() }; requestAnimationFrame(s) });
  return { get on() { return on }, async swap(f) { const v = conf.ink; if (!v || calm_() || on) return f(); on = 1; if (!c) make(); seed(); draw(0); document.body.append(c); try { await Promise.race([run(300 / v, k => draw(k * k * (3 - 2 * k))), wait(900)]); draw(1); try { f() } catch (e) { console.error(e) } await new Promise(r => setTimeout(r, 50)); seed(); await Promise.race([run(460 / v, k => draw(1 - Math.pow(1 - k, 1.7), 1)), wait(1400)]) } finally { c.remove(); on = 0 } } };
})();
/* 画面がまるごと変わる押しボタンは、墨をはさんでから働かせる */
over.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled || !FULL || e.defaultPrevented || b.inky || !b.matches("#o-how,#o-set,#o-book,#o-pick,#o-reg,#o-shop,#o-cr,#ok,#tut,#r-home,#r-again,#r-next,#r-meal,#u-no,.bknav .x,[data-bond]")) return;
  const cl = b.closest(".cl"), t = b.closest(".title"); if (t && t.matches(".wait,.drop") || cl && !cl.classList.contains("still") && +getComputedStyle(cl.querySelector(".sheet")).opacity <= .6 || !conf.ink || calm_()) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (Ink.on) return; sound.play("pick"); Ink.swap(() => { if (!b.isConnected) return; b.inky = 1; b.click(); b.inky = 0 });
}, true);
/* ---------- 見開きの本 ----------
   紙は、たてに細く割った帯を蝶番のようにつないで、しならせる。
   めくりはじめは指でつまんだ端が先に浮き、返ったあとは空気をはらんで端が遅れて落ちる。つまんで引けば、指についてくる */
/* pages＝頁ごとの中身を返す関数。横に広い画面では見開き、せまい画面では一頁ずつ */
function Book(cls, pages, { at = 0, back, seen, wire } = {}) {
  const wide = () => innerWidth >= 860 && innerHeight >= 440, N = pages.length, NS = 16; let two = wide(), T = null, raf = 0; at = two ? at & ~1 : at;
  show(`<div class="res bookres"><div class="bk ${cls}"><i class="ed l"></i><i class="ed r"></i><div class="pp l"></div><div class="pp r"></div><i class="shd l"></i><i class="shd r"></i><div class="leaf"></div></div><nav class="bknav"><button data-b="-1">まえの頁</button><span></span><button data-b="1">つぎの頁</button><button class="x" data-b="x">閉じる</button></nav></div>`);
  const root = over.querySelector(".bookres"), bk = root.querySelector(".bk"), [l, r, leaf, cl_, cr_] = [".pp.l", ".pp.r", ".leaf", ".shd.l", ".shd.r"].map(q => bk.querySelector(q)), stp = () => two ? 2 : 1, body = i => i >= 0 && i < N ? `<div class="in">${pages[i]()}</div><em class="pn">${i + 1}</em>` : "", put = (e, i) => { e.innerHTML = body(i); e.scrollTop = 0 };
  const done = () => { T = null; bk.classList.remove("turning"); leaf.innerHTML = ""; cl_.style.opacity = cr_.style.opacity = 0; bk.classList.toggle("one", !two); bk.style.setProperty("--pl", at / N); if (two) { put(l, at); put(r, at + 1) } else put(r, at); root.querySelector(".bknav span").textContent = `${Math.floor(at / stp()) + 1}／${Math.ceil(N / stp())}`; root.querySelector('[data-b="-1"]').disabled = at <= 0; root.querySelector('[data-b="1"]').disabled = at + stp() >= N; seen?.(two ? [at, at + 1] : [at]); root.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(+b.dataset.go)); wire?.() };
  /* めくる紙を作る。to へ向かう。t＝0 が右に寝た形、1 が左に返った形 */
  function lift(to) {
    bk.classList.add("turning"); const f = to > at, a = f ? at : to, b = f ? to : at, W_ = leaf.clientWidth, w = W_ / NS, H_ = leaf.clientHeight, s0 = (f ? r : two ? r : r).scrollTop; const fr = body(two ? a + 1 : a), bb = two ? body(b) : "";
    if (two) f ? put(r, b + 1) : put(l, a); else if (f) put(r, b); let box = leaf; const S_ = []; leaf.innerHTML = "";
    for (let i = 0; i < NS; i++) { const d = document.createElement("div"); d.className = "fold"; d.style.cssText = `width:${w}px;left:${i ? w : 0}px`; d.innerHTML = `<div class="fc" style="width:${w + 1.1}px"><div class="pp r" style="width:${W_}px;height:${H_}px;left:${-i * w}px">${fr}</div><b></b></div><div class="fc bc" style="width:${w + 1.1}px"><div class="pp l" style="width:${W_}px;height:${H_}px;left:${-(NS - 1 - i) * w}px">${bb}</div><b></b></div>`; box.append(d); box = d; S_.push({ d, a: d.children[0].lastChild, b: d.children[1].lastChild }) }
    if (f && s0) leaf.querySelectorAll(".fc:not(.bc) .in").forEach(e => e.style.marginTop = -s0 + "px"); return T = { f, to, S_, t: f ? 0 : 1, w };
  }
  function bend(t) {
    T.t = t; const s = t * t * (3 - 2 * t), base = -180 * s, tot = -Math.sin(t * 6.2832) * (t < .5 ? 78 : 62), mid = Math.sin(Math.PI * t); let sum = 0; const w = T.S_.map((_, i) => { const u = (i + .5) / NS, q = (t < .5 ? .25 + 1.5 * u * u : .5 + 1.1 * (1 - u)) ; sum += q; return q }); let ang = base; const G = [];
    T.S_.forEach(({ d, a, b }, i) => { const k = tot * w[i] / sum; ang += k; d.style.transform = i ? `rotateY(${k}deg)` : `rotate3d(${.05 * mid},1,0,${base + k}deg)`; const g = Math.sin(Math.min(180, Math.max(0, -ang)) * Math.PI / 180); G.push(g) });
    /* 帯ごとに段がつかないよう、となりの帯の明るさへ、なめらかにつなぐ */
    const sh = (g, x, y) => (x * g + y * g * g).toFixed(3); T.S_.forEach(({ a, b }, i) => { const p = i ? (G[i - 1] + G[i]) / 2 : G[i], q = i < NS - 1 ? (G[i] + G[i + 1]) / 2 : G[i]; a.style.background = `linear-gradient(90deg,rgba(28,9,6,${sh(p, .05, .5)}),rgba(28,9,6,${sh(q, .05, .5)}))`; b.style.background = `linear-gradient(-90deg,rgba(28,9,6,${sh(p, .1, .26)}),rgba(28,9,6,${sh(q, .1, .26)}))` });
    cr_.style.opacity = mid * (1 - t) * 1.1; cl_.style.opacity = mid * t * 1.1;
  }
  const settle = (goal, v = 0) => new Promise(ok => { cancelAnimationFrame(raf); const t0 = T.t, d = goal - t0, D_ = 260 + 620 * Math.abs(d); let p = 0; const s0 = performance.now(), f = now_ => { if (!root.isConnected || !T) return ok(); p = Math.min(1, (now_ - s0) / D_); const e = v ? 1 - Math.pow(1 - p, 2.4) : (q => q * q * (3 - 2 * q))(Math.pow(p, .82)); bend(Math.max(0, Math.min(1, t0 + d * Math.min(1, e)))); p < 1 ? raf = requestAnimationFrame(f) : ok() }; raf = requestAnimationFrame(f) });
  async function go(to) {
    to = Math.max(0, Math.min(N - 1, two ? to & ~1 : to)); if (T || to === at) return; sound.play("page"); if (calm_()) { at = to; return done() } const q = lift(to); bend(q.t); await settle(q.f ? 1 : 0); if (root.isConnected) { at = to; done() }
  }
  root.querySelector(".bknav").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.b === "x") { sound.play("pick"); return back() } go(at + b.dataset.b * stp()) };
  /* つまんで引く */
  let g = null; bk.addEventListener("pointerdown", e => { if (T || calm_() || e.target.closest("button")) return; g = { x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0, lx: e.clientX } });
  addEventListener("pointermove", move); addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  function move(e) {
    if (!root.isConnected) return off(); if (!g) return; const d = e.clientX - g.x; if (!g.on) { if (Math.abs(d) < 9) return; if (Math.abs(e.clientY - g.y) > Math.abs(d)) return void (g = null); const to = at + (d < 0 ? 1 : -1) * stp(); if (to < 0 || to >= N || T) return void (g = null); g.on = 1; lift(to); sound.play("page", .5) }
    const dt = Math.max(1, e.timeStamp - g.t); g.v = .6 * g.v + .4 * (e.clientX - g.lx) / dt; g.lx = e.clientX; g.t = e.timeStamp; const k = Math.min(1, Math.max(0, (T.f ? -d : d) / (leaf.clientWidth * (two ? 1.7 : 1.1)))); bend(T.f ? k : 1 - k);
  }
  async function drop() { const q = g; g = null; if (!q?.on || !T) return; const k = T.f ? T.t : 1 - T.t, v = (T.f ? -1 : 1) * q.v, yes = k > .38 || v > .35; if (yes) sound.play("page", .6); const to = T.to, f = T.f; await settle(yes ? f ? 1 : 0 : f ? 0 : 1, 1); if (root.isConnected) { if (yes) at = to; done() } }
  function off() { removeEventListener("pointermove", move); removeEventListener("pointerup", drop); removeEventListener("pointercancel", drop) }
  const key = e => { if (!root.isConnected) return removeEventListener("keydown", key); if (Ink.on) return; if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1) * stp()) } else if (e.key === "Escape") Ink.swap(back) }, size = () => { if (!root.isConnected) return removeEventListener("resize", size); if (wide() !== two) { two = !two; if (two) at &= ~1; done() } }; addEventListener("keydown", key); addEventListener("resize", size);
  sound.play("page"); done(); return { go };
}
/* サタンの帳面。聞けた話は、はじめて開いたときに、白い頁へインクがにじみ出る */
function book() {
  const ink = prog.ink ||= [], night = i => NIGHTS.find(n => n.vip?.clue === i)?.name || "";
  const pages = [() => `<div class="ttl"><p class="cut">${prog.clues.includes(5) ? "アベル" : "<s></s>"}</p><h2>帳面</h2><p class="dim">特別な客を満足させると、話が一頁ずつふえる。<br>集まった頁の数で、第九夜のあとに言えることが変わる。</p></div>`,
    ...CLUES.map((c, i) => () => prog.clues.includes(i) ? `<div class="clue ${ink.includes(i) ? "" : "new"}"><small>${night(i)}</small><h3>${c.t}</h3><p>${c.page}</p><p class="sy">「${c.say}」</p></div>` : `<div class="clue blank"><small>${night(i)}</small></div>`),
    () => `<div class="clue"><small>${prog.ends.length}／${Object.keys(ENDS).length}</small><h3>見た結末</h3>${Object.entries(ENDS).map(([k, t]) => `<p class="en">${prog.ends.includes(k) ? `「${t}」` : "<s></s>"}</p>`).join("")}</div>`];
  const nw = prog.clues.find(i => !ink.includes(i)); Book("satan", pages, { at: nw != null ? nw + 1 : 0, back: title, seen: L => { let c = 0; for (const p of L) if (prog.clues.includes(p - 1) && !ink.includes(p - 1)) { ink.push(p - 1); c = 1 } if (c) { sound.play("write"); store.set("prog", prog) } } });
}
/* 主人公の常連帳。一人で見開きひとつ。左に似顔絵、右に書きとめたこと */
function regBook(back, at = 0) {
  const K = regKeys(), rs = prog.rs ||= {}, pr = k => prog.promise?.k === k, seenL = k => rs[k] ?? 0, nb = nmBook();
  const P_ = [() => `<div class="ttl"><h2>常連帳</h2><p>満足して帰ったお客さんのことを書きとめておく。三つまで。</p><p>なじみになると、長く待ってくれるし、好きな皿なら心づけもふえる。食べ終わったあとに声をかけると、話ができて、つぎの夜に来てもらう約束もできる。</p></div>`,
    () => `<ul class="ix">${K.map((k, i) => { const n = regOf(k).n, l = regLv(k); return `<li><button data-go="${2 + i * 2}"><span>${n ? REG[k].name : "？"}</span><i></i><em>${pr(k) ? "約束　" : ""}${n ? "★".repeat(l) || "まだ" : ""}</em></button></li>` }).join("")}${nb ? `<li><button data-go="${2 + K.length * 2}"><span>札の控え</span><i></i><em></em></button></li>` : ""}</ul>`];
  for (const k of K) P_.push(
    () => { const r = regOf(k), l = regLv(k); return `<div class="who ${r.n ? "" : "no"}">${pr(k) ? `<div class="rib">約束</div>` : ""}<div class="sk">${inkFig(k)}</div><h3>${r.n ? REG[k].name : "まだ来ていない"}</h3>${r.n ? `<p class="st" aria-label="なじみ${l}">${[1, 2, 3].map(i => `<i class="${i <= l ? "on" : ""}"></i>`).join("")}</p><p class="n">${r.n}回来た${TEMPER[k] ? `<br>${TEMPER[k].say}` : ""}</p>` : ""}</div>` },
    () => { const R = REG[k], r = regOf(k), l = regLv(k); if (!r.n) return ""; const told = Object.entries(NAMED).filter(([id, N]) => N.to === k && prog.nm?.[id]); return `<div class="notes">${l ? `<u>好物は、${dishOf(R.fav).name}</u>` : ""}${R.note.slice(0, l).map((t, i) => `<p class="${i >= seenL(k) ? "new" : ""}" style="--i:${Math.max(0, i - seenL(k))}">${t}</p>`).join("")}${k === "wax" && prog.wax?.away ? `<p class="dim">しばらく来ていない</p>` : ""}${told.filter(([id, N]) => N.hint && prog.nm[id].heard && !prog.nm[id].done).map(([, N]) => `<p class="told">「${N.hint}」</p>`).join("")}${told.filter(([id]) => prog.nm[id].done).map(([, N]) => `<p>${N.after}</p>`).join("")}${pr(k) ? `<p class="told">つぎの夜に来てくれる。席をとっておく。</p>` : ""}${l < 3 ? `<p class="dim">${l ? "（つづきはまだ書けない）" : "（好みはまだわからない）"}</p>` : ""}${bondNote(k)}</div>` });
  if (nb) P_.push(() => `<div class="nmx">${nb}</div>`, () => "");
  let here = at; Book("reg", P_, { at, back, seen: L => { here = L[0]; let c = 0; for (const p of L) { const k = K[(p - 3) / 2]; if (k && regOf(k).n && seenL(k) < regLv(k)) { rs[k] = regLv(k); c = 1 } } if (c) { sound.play("write"); store.set("prog", prog) } }, wire: () => bondWire(back, here) });
}
