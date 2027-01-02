/* デバッグ：好きな客を呼んだり、出来事を起こしたりして確かめるための画面。
   題名のロゴを五回つづけて押すか、アドレスの終わりに ?debug をつけると、題名の品書きに「デバッグ」が出る。
   ここで開けた夜は記録に残らない（prog を写しておき、題名に戻るときに元へ戻す）。
   いらなくなったら、このファイルと index.html の <script src="debug.js"> の行を消せばよい */
"use strict";
{
  const D = { on: false, keep: "", n: 0, call: true, up: false, reg: false, sp: 1, calm: false, dish: "", how: "", lost: false };
  const NIGHT = [...NIGHTS.map((d, i) => [i, d.name]), [98, "人外舞踏会"], [99, "通常営業"], [100, "キールの夜"]], defOf = i => i === 99 ? FREE : i === 100 ? KNIGHT.def : i === 98 ? BALL.def : NIGHTS[i];
  const seen = () => store.get("dbg", false) || /[?&]debug\b/.test(location.search);

  /* 本番の記録を守る */
  const set0 = store.set; store.set = (k, v) => { if (!(D.on && k === "prog")) set0(k, v) };
  const enterDbg = () => { if (!D.on) { D.keep = JSON.stringify(prog); D.on = true } prog = JSON.parse(D.keep); prog.tut = 2; prog.sup = []; prog.buff = null; prog.clues = CLUES.map((_, i) => i); prog.money = 9999; prog.solo = {}; if (D.up) prog.up = Object.keys(UPGRADES).flatMap(k => UPGRADES[k].cost.map(() => k)); if (D.reg) { prog.reg = prog.reg || {}; for (const k of FIG_KEYS) prog.reg[k] = { p: 9, n: 5 } } };
  const leaveDbg = () => { if (!D.on) return; prog = JSON.parse(D.keep); D.on = false; D.lost = false; D.sp = 1; D.calm = false; btn.hidden = true };

  const btn = document.createElement("button"); btn.id = "b-dbg"; btn.textContent = "デバッグ"; btn.hidden = true; $("#b-sound").before(btn); btn.onclick = () => panel();
  addEventListener("keydown", e => { if (D.on && running && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "d") panel() });

  /* 題名 */
  const title0 = title; let taps = 0, last = 0;
  title = function (...a) {
    leaveDbg(); title0(...a); const L = over.querySelector(".logo");
    if (L) L.onclick = () => { const t = Date.now(); taps = t - last < 900 ? taps + 1 : 1; last = t; if (taps >= 5 && !seen()) { taps = 0; store.set("dbg", true); sound.play("stamp"); title() } };
    if (seen()) { const m = over.querySelector(".menu"); m?.insertAdjacentHTML("beforeend", `<button id="o-dbg"><span>デバッグ</span><i></i><em>客を呼ぶ</em></button>`); if (m) $("#o-dbg").onclick = setup }
  };

  const opt = (k, L) => `<div class="row tunes dbgr">${L.map(([v, t]) => `<button data-o="${k}" data-v="${v}" class="${String(D[k]) === String(v) ? "main" : ""}">${t}</button>`).join("")}</div>`;
  const opts = re => over.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { const k = b.dataset.o, v = b.dataset.v; D[k] = v === "true" ? true : v === "false" ? false : k === "n" || k === "sp" ? +v : v; sound.play("pick"); over.querySelectorAll(`[data-o="${k}"]`).forEach(x => x.classList.toggle("main", x === b)); re?.(k) });

  function setup() {
    show(`<div class="res"><div class="sheet dbg"><h2>デバッグ</h2><p>ここで開けた夜は、記録に残りません。銀貨も常連帳も、もとのままです。</p><p class="lbl">どの夜で試すか</p>${opt("n", NIGHT)}<p class="lbl">客の来かた</p>${opt("call", [[true, "自分で呼ぶ"], [false, "いつもどおり"]])}<p class="lbl">店の手入れ</p>${opt("up", [[false, "いまのまま"], [true, "全部済み"]])}<p class="lbl">常連帳</p>${opt("reg", [[false, "いまのまま"], [true, "全部埋まった"]])}<div class="row"><button id="d-tale">物語を見る</button><button class="main" id="d-go">この夜を開ける</button></div><div class="row"><button id="d-hide">題名から隠す</button><button id="ok">もどる</button></div></div></div>`);
    opts(); $("#ok").onclick = title; $("#d-hide").onclick = () => { store.set("dbg", false); title() }; $("#d-tale").onclick = tales; $("#d-go").onclick = open_;
  }
  async function open_() {
    if (soundOn() && !sound.on) sound.start(); label(); over.querySelectorAll("button").forEach(b => b.disabled = true); $("#d-go").textContent = "店を開けています"; await ready(D.n); if (D.n === 98) await loadHall(); enterDbg(); uncast(); const own = D.call && D.n !== 98, d0 = defOf(D.n), d = own ? { ...d0, guests: 0, vip: null, rush: 0, dark: 0, lost: 0, silent: 0, picky: 0 } : { ...d0 };
    prep(d, D.n); btn.hidden = false; if (!own) return; S.named = null; S.waxAt = S.suvaAt = S.lapAt = S.sirAt = S.karaAt = -1; S.lostOn = false; S.manual = true; hide(); running = true; toast("右上の「デバッグ」から、客を呼べます", 4200);
  }
  /* 物語だけを見る */
  function tales() {
    const L = [[`パウィひとり「${SOLO.first.title}」`, SOLO.first, 0], ...NIGHTS.flatMap((d, i) => SOLO[i] ? [[`パウィひとり「${SOLO[i].title}」`, SOLO[i], i]] : []), ...STORY.flatMap((s, i) => [[`${NIGHTS[i].name}の前`, s.before, i], [`${NIGHTS[i].name}のあと`, s.after, i]]), ["人外舞踏会の前", BALL.before, 98], ["城に着いたところ", BALL.arrive, 98], ["人外舞踏会のあと", BALL.after, 98], ["キールの夜の前", KNIGHT.before, 100], ...Object.entries({ best: "上機嫌", good: "ふつう", low: "不機嫌" }).map(([k, t]) => [`キールの夜のあと（${t}）`, KNIGHT.after[k], 100]), ...BOND.suva.eps.map((e, i) => [`スヴァカの話「${e.title}」`, { bond: i }, 4])].filter(x => x[1]);
    show(`<div class="res"><div class="sheet dbg"><h2>物語を見る</h2><p>帳面の頁がすべてそろった状態で見ます。</p><div class="row tunes dbgr two">${L.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join("")}</div><div class="row"><button class="main" id="ok">もどる</button></div></div></div>`); $("#ok").onclick = setup;
    over.querySelectorAll("[data-i]").forEach(b => b.onclick = async () => { const [, st, n] = L[+b.dataset.i]; b.textContent = "お待ちください"; await ready(n); if (n === 98) await loadHall(); enterDbg(); uncast(); newNight({ ...defOf(n) }, n); S.night = n; if (st.bond != null) return bondTale("suva", st.bond, () => { title(); tales() }, 1); if (st === BALL.before) enterHall(false); tale(st, () => { title(); tales() }) });
  }

  /* 営業中の画面 */
  const SP = [["riddle", VIPS.riddle.name], ["haste", VIPS.haste.name], ["beel", VIPS.beel.name], ["suva1", "スヴァカ<small>はじめて</small>"], ["suva", "スヴァカ<small>二回目から</small>"], ...BOND.suva.eps.map((e, i) => [`sb${i}`, `スヴァカのおかわり<small>${i + 1}話「${e.title}」</small>`]), ["wax1", "カンデラ<small>はじめて</small>"], ["wax", "カンデラ<small>二回目から</small>"], ["lap1", "ラプラス<small>はじめて</small>"], ["lap", "ラプラス<small>二回目から</small>"], ["sir1", "シリウクス<small>はじめて</small>"], ["sir", "シリウクス<small>二回目から</small>"], ["kara1", "カラミキス<small>はじめて</small>"], ["kara", "カラミキス<small>二回目から</small>"], ["named", "名札の客<small>名札の肉つき</small>"], ["lost", "迷い込んだ人間"]];
  const EV = [["rush", "込み合う<small>三人まとめて</small>"], ["dark", "明かりを消す"], ["wind", "音楽を止める"], ["mad", "客を怒らせる"], ["dish", "料理を出す<small>注文どおりの皿</small>"], ["meat", "肉を出す<small>注文どおりの切り身</small>"]];
  function panel() {
    if (!running || !S) return; if (S.mode) return toast("いまの作業が終わってから"); running = false;
    show(`<div class="res"><div class="sheet dbg"><h2>デバッグ</h2><p>${S.def.name}　待っている客 ${queue()}人、席に ${S.guests.filter(g => g.seat != null).length}人</p><p class="lbl">影の客を呼ぶ</p><div class="row tunes dbgr">${FIG_KEYS.map(k => `<button data-g="${k}">${REG[k].name}</button>`).join("")}</div><div class="dbgs"><label>注文<select id="d-dish"><option value="">おまかせ</option>${S.def.menu.map(m => `<option value="${m}" ${D.dish === m ? "selected" : ""}>${dishOf(m).name}</option>`).join("")}</select></label><label>頼みかた<select id="d-how">${[["", "ふつう"], ["silent", "口をきかない"], ["picky", "焼き加減にうるさい"]].map(([v, t]) => `<option value="${v}" ${D.how === v ? "selected" : ""}>${t}</option>`).join("")}</select></label></div><p class="lbl">特別な客を呼ぶ</p><div class="row tunes dbgr">${SP.map(([k, t]) => `<button data-g="${k}">${t}</button>`).join("")}</div><p class="lbl">起こす</p><div class="row tunes dbgr">${EV.map(([k, t]) => `<button data-e="${k}">${t}</button>`).join("")}</div><p class="lbl">火と待ち時間の速さ</p>${opt("sp", [[1, "等倍"], [2, "2倍"], [4, "4倍"]])}<p class="lbl">客の機嫌</p>${opt("calm", [[false, "待たせると怒る"], [true, "怒らない"]])}<div class="row"><button id="d-end">夜を終える</button><button id="d-home">題名へ戻る</button><button class="main" id="d-ok">つづける</button></div></div></div>`);
    opts(); const back = f => { hide(); running = true; sound.play("pick"); f?.() }; $("#d-ok").onclick = () => back(); $("#d-home").onclick = title; $("#d-dish").onchange = e => D.dish = e.target.value; $("#d-how").onchange = e => D.how = e.target.value; $("#d-end").onclick = () => back(close_);
    over.querySelectorAll("[data-g]").forEach(b => b.onclick = () => back(() => call(b.dataset.g))); over.querySelectorAll("[data-e]").forEach(b => b.onclick = () => back(() => event(b.dataset.e)));
  }
  const queue = () => S.guests.filter(g => /come|wait/.test(g.st)).length;
  /* いまの順番に、客を n 人ぶん割りこませる。あとの予定は、うしろへずらす */
  function insert(n, kind, dish) {
    const i = S.come, mv = v => v >= i ? v + n : v; for (let k = 0; k < n; k++) { S.menu.splice(i, 0, dish || pick(S.def.menu)); S.kinds.splice(i, 0, kind) } S.def.guests += n; if (S.waxAt >= 0) S.waxAt = mv(S.waxAt); if (S.suvaAt >= 0) S.suvaAt = mv(S.suvaAt); if (S.lapAt >= 0) S.lapAt = mv(S.lapAt); if (S.sirAt >= 0) S.sirAt = mv(S.sirAt); if (S.karaAt >= 0) S.karaAt = mv(S.karaAt); if (S.sure >= 0) S.sure = mv(S.sure); if (S.named && S.named.st !== "gone") S.named.at = mv(S.named.at); if (S.rush && !S.rush.warn) S.rush.at = S.rush.at.map(mv); return i;
  }
  function call(k) {
    if (k === "lost") { if (S.lost && S.lost.st !== "gone") return toast("人間は、もう来ている"); S.lost = null; D.lost = true; return }
    if (S.dark) return toast("明かりが戻ってから"); if (queue() >= 3) return toast("受付がいっぱい。先に席へ案内しよう"); const vip = VIPS[k], M = S.def.menu, plain = M.filter(m => !/raw|fry/.test(dishOf(m).method) && m !== "blood"); let d = M.includes(D.dish) ? D.dish : "";
    if (vip) {
      if (S.guests.some(g => g.vip)) return toast("特別な客は、一度にひとりまで"); S.kinds.forEach((x, i) => { if (x === "vip" && i >= S.come) S.kinds[i] = "" }); const ok = M.filter(m => k !== "riddle" || RIDDLES[m]), L = shuffle(ok).concat(shuffle(M)); if (ok.includes(d)) L.unshift(d); S.vip = { who: k, clue: { riddle: 0, haste: 1, beel: 3 }[k], list: L.slice(0, k === "beel" ? 4 : 1) }; insert(1, "vip"); return void enter(S.come++);
    }
    if (/^sb\d$/.test(k)) {
      const n = +k[2]; if (S.guests.some(g => g.reg === "suva")) return toast("その客は、もう来ている"); prog.suva ||= { n: 2, d: "bone" }; prog.bond = { suva: { ep: n, pick: ["hand", "sit"].slice(0, n) } }; prog.reg = { ...prog.reg, suva: { p: 12, n: 6 } }; if (!M.includes(epDish(epOf("suva", n)))) return toast("この夜の品書きに、おかわりの皿がない。第五夜からあとで試して", 3600);
      S.book = { suva: n }; S.bond = null; S.suvaAt = insert(1, ""); return void enter(S.come++);
    }
    const m = /^(suva|wax|lap|sir|kara)(1?)$/.exec(k);
    if (m) { const [, w, one] = m; if (S.guests.some(g => g.reg === w)) return toast("その客は、もう来ている"); if (/suva|kara/.test(w) && S.guests.some(g => g.reg === (w === "suva" ? "kara" : "suva"))) return toast("カラミキスは蜘蛛がこわいので、スヴァカとは同じ夜に来ない", 3600); if (one) prog[w] = null; else prog[w] ||= { n: 2, hot: 0 }; if (w === "wax" && !one) { prog.wax.away = 0; P.ice.visible = P.iced.visible = true; fit() } const i = insert(1, ""); S[w + "At"] = i; enter(S.come++); if (d && !(w === "kara" && !KARA.kana[d])) S.guests.at(-1).dish = dishOf(d); return }
    if (k === "named") {
      if (!job("taste")) return toast("名札の肉は、第三夜からの仕事"); if (S.named && S.named.st !== "gone") return toast("名札の肉は、もう届いている"); const L = Object.entries(NAMED).filter(([, N]) => M.includes(N.to ? REG[N.to].fav : N.dish)); if (!L.length) return toast("この夜の品書きに、合う名札がない");
      const [id, N] = pick(L), i = insert(1, ""), q = nmOf(id); q.done = null; q.n++; S.named = { id, cut: N.cut, to: N.to || pick(FIG_KEYS), dish: N.to ? REG[N.to].fav : N.dish, at: i, st: "hang", isNew: false }; enter(S.come++); return toast(`「${CUTS[N.cut].name}」に、「${N.name}」の名札が掛かった`, 3600);
    }
    if (D.how === "picky") { S.def.picky ||= 1; if (d && !plain.includes(d)) { d = ""; toast("その料理は、焼き加減を選べない。おまかせで呼んだ", 3000) } d ||= pick(plain) }
    const i = insert(1, D.how, d); S.shapes[i % S.shapes.length] = k; enter(S.come++); if (d) { const g = S.guests.at(-1); if (g.dish.id !== d || g.usual) { g.dish = dishOf(d); g.usual = g.hide = false } }
  }
  function event(k) {
    const H = holds();
    if (k === "rush") { if (S.rush?.warn) return toast("もう、込み合いはじめている"); S.rush ||= { at: [], warn: 0, k: 0, nx: 0, id: 0, set: {} }; const i = insert(3, ""); S.rush.at.unshift(i); return }
    if (k === "dark") return S.dark ? toast("もう、消えている") : blackout();
    if (k === "wind") { if (!job("wind")) return toast("音楽が止まるのは、第五夜から"); S.wind = Math.min(S.wind, .001); return }
    if (!H.length) return toast("注文を聞いた客が、まだいない");
    if (k === "mad") { S.cut = 0; if (World.rig.path) return; const g = H.find(g => !g.meek); if (!g) return toast(`${[...new Set(H.map(g => REG[g.reg].name))].join("と")}は、怒らない`); return void rage(g, "late") }
    let n = 0; for (const g of H) { if (S.tray.length >= cap()) { toast("両手がふさがっている"); break } if (k === "dish" ? okDish(g) : S.tray.some(t => t.kind === "cut" && t.cut === g.dish.cut)) continue; const d = g.dish, p = d.cut === "blood" ? null : person(g.taste || undefined), it = { id: ++S.seq, kind: "cut", cut: d.cut, p, cq: 1 }; if (k === "dish") Object.assign(it, { kind: "dish", at: S.t, prep: d.prep, method: d.method, done: g.spec || "normal", kq: 1, finish: d.finish, fq: 1, ...(g.cold ? { cold: true } : {}) }); S.tray.push(it); S.sel = it.id; if (g.hide) g.hide = false; n++ }
    sig = ""; if (n) toast(k === "dish" ? "注文どおりの皿を、手に持った" : "注文どおりの切り身を、手に持った");
  }
  function close_() { if (!S.results.length) return toast("まだ一皿も出していない。題名へ戻るなら「題名へ戻る」"); if (S.lost && S.lost.st !== "gone") { S.lost.sh.dispose(); S.lost = null } D.lost = false; S.fin = true; S.manual = false; endNight() }

  /* 毎こまの進みに、速さと機嫌をかける。自分で呼ぶ夜は、客がいなくなっても閉店しない（そのあいだだけ fin を立てる） */
  const step0 = step;
  step = function (dt) {
    if (!D.on) return step0(dt); const s = S; for (let i = 0; i < D.sp && S === s && running; i++) { if (D.calm) for (const g of S.guests) g.wt = Math.min(g.wt || 0, limit(g) * .5); const idle = S.manual && !S.guests.length && !S.fin; if (idle) S.fin = true; step0(dt); if (idle) s.fin = false } if (S !== s || !running) return;
    if (D.lost && !S.lost) { S.lostOn = true; const a = S.asked; S.asked = Math.max(2, a); S.def.guests++; stepLost(0, 0); S.def.guests--; S.asked = a } if (S.lost) D.lost = false; if (S.manual) $("#h-left").textContent = `呼んだ客 ${S.come}`;
  };
}
