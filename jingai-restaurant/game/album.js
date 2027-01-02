"use strict";
/* ============================================================
   題名の画面から見る、物語の見返しと、曲を聴く画面
   ・物語：見終わった場面だけが並ぶ。本番と同じ tale() で流すので、選択肢も選びなおせる。
     見ているあいだは記録（prog）の写しを使い、終わったら元へ戻す。なにを選んでも記録は変わらない
   ・曲：会った客、こした夜の曲だけが聴ける。曲名と説明は仮。s＝[区切りの名前, 秒]
   場面や曲をふやすときは、scenes() と OST に足す
   ============================================================ */
const OST = [
  {"k": "theme", "who": "店", "t": "忘れもののワルツ", "x": "店の蓄音機でかかる曲。夜をこすごとに楽器がふえる。", "d": 191.51, "s": [["前ぶれ", 0], ["ワルツ（ピアノ）", 7.79], ["ワルツ（ヴァイオリン）", 36.31], ["昔の記憶", 72.31], ["記憶がひろがる", 103.86], ["ワルツが戻ってくる", 134.73], ["二つが重なる", 145.58], ["止まるオルゴール", 171.34]]},
  {"k": "keel", "who": "キール", "t": "刃こぼれスケルツォ", "x": "キールの曲。同じ音を三つ笑うところからはじまる。", "d": 47.52, "s": [["笑い声", 0], ["もう一度", 7.48], ["気のいい歌", 14.87], ["歌、ヴァイオリンも", 22.84], ["低いところ", 30.73], ["だまる", 38.13], ["おわり", 40.38]]},
  {"k": "satan", "who": "サタン", "t": "玉座に伏す獣", "x": "サタンの曲。低い弦だけで歩き、最後まで大声を出さない。", "d": 114.29, "s": [["いる", 0.0], ["歩く", 11.43], ["近づく", 34.29], ["見下ろす", 57.14], ["とまる", 80.0], ["目の前", 85.71], ["のどの奥", 108.57]]},
  {"k": "suva", "who": "スヴァカ", "t": "六本の腕のための練習曲", "x": "スヴァカの曲。六つの音を、六本の腕が一音ずつ弾く。", "d": 62.89, "s": [["腕がふえる", 0], ["低い旋律", 11.36], ["高い旋律", 33.73], ["腕が止まる", 55.43]]},
  {"k": "lap", "who": "ラプラス", "t": "一拍あまるカノン", "x": "ラプラスの曲。同じ旋律を三人で追いかけて、一拍あまる。", "d": 81.17, "s": [["入ってもいいですか", 0.0], ["ふたり", 5.71], ["三人", 25.51], ["星空", 44.52], ["はじめの旋律", 63.16], ["一拍あまる", 72.76]]},
  {"k": "kara", "who": "カラミキス", "t": "ろうそくかぞえうた", "x": "カラミキスの曲。オカリナと木琴と手拍子。まんなかで、みんな息をとめる。", "d": 58.47, "s": [["ひとつ、ふたつ", 0.0], ["かぞえうた", 3.58], ["おいかけっこ", 17.91], ["いとのあしおと", 31.82], ["かぞえなおし", 38.99], ["おわり", 52.7]]},
  {"k": "sir", "who": "シリウクス", "t": "足音のないタンゴ", "x": "シリウクスの曲。指ではじく弦の上で、ときどき刃が鳴る。", "d": 70.77, "s": [["いる", 0.0], ["探す", 5.11], ["つける", 25.53], ["追いつめる", 45.74], ["また歩く", 65.44]]},
  {"k": "wax", "who": "カンデラ", "t": "溶けないためのメヌエット", "x": "カンデラの曲。ロウのしずくのように、音が半音ずつ落ちる。", "d": 72.52, "s": [["はじめ", 0], ["三つの声", 33.95], ["おわり", 51.77]]},
  {"k": "beel", "who": "ベルゼブブ", "t": "おかわりの多いメヌエット", "x": "ベルゼブブの曲。鈴のような音がふたつ鳴ったら、もう一皿の合図。", "d": 92.96, "s": [["翅をひらく", 0.0], ["ひと皿め", 6.43], ["ふた皿め", 18.43], ["長居", 30.23], ["まだ頼む", 54.64], ["ごちそうさま", 77.86]]},
  {"k": "ball", "who": "舞踏会", "t": "赤き城の大円舞曲", "x": "城の広間で楽団が弾く曲。とちゅうで笛ひとつになる。", "d": 144.16, "s": [["サタンの動機", 0], ["呼び声", 5.07], ["店のテーマ", 14.1], ["楽器がふえる", 30.92], ["舞踏会の旋律", 47.7], ["高まり", 64.47], ["記憶の旋律", 81.55], ["記憶がひろがる", 99.04], ["笛ひとつ", 116.22], ["二つが重なる", 121.33], ["おわり", 137.46]]},
  {"k": "last", "who": "終曲", "t": "夜明けのない踊り", "x": "舞踏会のしめくくり。はじめから終わりまで速くなりつづける。", "d": 43.2, "s": [["呼び声", 0], ["店のテーマ", 3.41], ["舞踏会の旋律", 16.53], ["二つが重なる", 29.19], ["断たれる", 41.07]]}
];
const OST_NIGHTS = [[0, "第一夜"], [2, "第三夜"], [4, "第五夜"], [6, "第七夜"], [9, "第十夜"], [10, "物語のあと"]];
const Album = (() => {
  const past = () => prog.cleared ? NIGHTS.length : Math.min(prog.night, NIGHTS.length);

  /* ---------- 物語 ---------- */
  let keep_ = "", look = false; const set0 = store.set; store.set = (k, v) => { if (!(look && k === "prog")) set0(k, v) };
  const begin = () => { keep_ = JSON.stringify(prog); look = true }, end = () => { if (look) { prog = JSON.parse(keep_); look = false } };
  const FIRST = { suva: SUVA, lap: LAP, kara: KARA, sir: SIR, wax: WAX };
  /* [見出し, 添え書き, [[ボタンの名前, 場面, 夜の番号], …]] の組。見終わったものだけ */
  function scenes() {
    const L = [];
    for (let i = 0; i < past(); i++) { L.push([NIGHTS[i].name, "", [[SOLO.first.title, i ? null : SOLO.first, 0], ["開店前", STORY[i].before, i], ["閉店後", STORY[i].after, i], SOLO[i] && prog.solo?.[i] ? [`ひとり「${SOLO[i].title}」`, SOLO[i], i] : ["", null]]]); if (i === BALL.after8 - 1 && prog.ball != null) L.push(["人外舞踏会", "", [["店を出るまで", BALL.before, 98], ["城に着いて", BALL.arrive, 98], ["おわり", BALL.after, 98]]]) }
    if (prog.knight != null) L.push(["キールの夜", "外伝", [["開店前", KNIGHT.before, 100], ["閉店後", KNIGHT.after[prog.knight >= 4 ? "best" : prog.knight >= 2 ? "good" : "low"], 100]]]);
    const met = Object.keys(FIRST).filter(k => prog[k]); if (met.length) L.push(["はじめての来店", "", met.map(k => [REG[k].name, { meet: k }, 5])]);
    for (const k in BOND) { const n = bondOf(k).ep; if (n) L.push([`${BOND[k].name}の話`, "閉店後", BOND[k].eps.slice(0, n).map((e, i) => [e.title, { bond: [k, i] }, 5])]) }
    return L.map(([a, b, c]) => [a, b, c.filter(x => x[1])]).filter(x => x[2].length);
  }
  const defOf = n => n === 98 ? BALL.def : n === 100 ? KNIGHT.def : NIGHTS[n];
  function tales(at = 0) {
    const L = scenes(), F = L.flatMap(x => x[2]), rest = NIGHTS.length - past(); let n = 0;
    show(`<div class="res"><div class="sheet alb"><h2>物語を見返す</h2><p>見終わった場面を、もう一度見られます。ちがう返事を選んでも、記録は変わりません。</p>${Opening.can() ? '<div class="sc"><b>はじまり</b><div><button id="a-op">オープニング</button></div></div>' : ""}${L.map(([a, b, c]) => `<div class="sc"><b>${a}${b ? `<small>${b}</small>` : ""}</b><div>${c.map(x => `<button data-i="${n++}">${x[0]}</button>`).join("")}</div></div>`).join("")}${rest ? `<p class="more">この先に、あと${rest}夜あります。</p>` : ""}<div class="row"><button class="main" id="ok">もどる</button></div></div></div>`);
    const box = $(".res"); box.scrollTop = at; $("#ok").onclick = title; const wake = () => { if (soundOn() && !sound.on) sound.start(); label(); sound.play("page") };
    if ($("#a-op")) $("#a-op").onclick = () => { wake(); uncast(); Opening.play(() => { title(); tales() }) };
    over.querySelectorAll("[data-i]").forEach(b => b.onclick = async () => { const y = box.scrollTop; wake(); over.querySelectorAll("button").forEach(x => x.disabled = true); b.textContent = "支度しています"; await see(F[+b.dataset.i], () => tales(y)) });
  }
  async function see([, st, n], back) {
    await ready(n); if (n === 98) await loadHall(); begin(); uncast(); newNight({ ...defOf(n) }, n); S.night = n; const done = () => { end(); title(); back() };
    if (st.bond) return bondTale(...st.bond, done, 1);
    if (st.meet) { const k = st.meet, h = () => cast.find(c => c.k === k || c.k === "waxo"); let q = 0;
      return tale({ room: "reception", near: 1, shape: k, lines: FIRST[k].first, act: a => { const c = h(); if (!c) return; k === "wax" ? waxOpen({ sh: c }, a === "open") : c.act?.(a, 3.2) }, talk: (who, t) => { const c = h(), i = ++q; if (!c?.pup) return; if (who === k) c.feel?.(t); c.pup.say = who === k; setTimeout(() => { if (i === q && !c.dead) c.pup.say = 0 }, 400 + t.length * 85) } }, done) }
    if (n === 98) enterHall(st !== BALL.before); tale(st, done);
  }

  /* ---------- 曲 ---------- */
  const heard = o => o.k === "theme" || (o.k === "satan" || o.k === "keel" ? past() > 0 : o.k === "ball" || o.k === "last" ? prog.ball != null : o.k === "beel" ? past() >= 8 : !!prog[o.k]);
  const mm = t => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, "0")}`, SKY = { theme: "夜をこすと、楽器がふえます", ball: "人外舞踏会のあとで聴けます", last: "人外舞踏会のあとで聴けます", beel: "第八夜のあとで聴けます" };
  function songs() {
    const was = soundOn(), O = sound.ost, have = OST.filter(heard), lv = OST_NIGHTS.filter(([n]) => n <= past() && (n < 10 || prog.cleared)); let cur = null, lay = lv.at(-1)[0], one = store.get("ostone", true), tick = 0, busy = false, drag = false;
    const key = o => o.k === "theme" ? "theme" + lay : o.k; uncast(); view(); O.enter(); O.loop(one); O.onend(() => { const i = have.indexOf(cur); put(have[(i + 1) % have.length]) });
    show(`<div class="res ost"><div class="sheet alb"><h2>曲を聴く</h2><div class="recs">${OST.map((o, i) => heard(o) ? `<section data-r="${i}"><button class="rc0" aria-expanded="false"><i class="vinyl"></i><span><b>${o.t}</b><small>${o.who}</small></span><em>${mm(o.d)}</em></button><div class="op" hidden></div></section>` : `<section class="no"><div class="rc0"><i class="vinyl"></i><span><b>？？？</b><small>${SKY[o.k] || "まだ会っていない客の曲です"}</small></span></div></section>`).join("")}</div><div class="row tunes two"><button data-one="1">一曲をくり返す</button><button data-one="">つぎの曲へ進む</button></div><div class="row"><button class="main" id="ok">もどる</button></div></div></div>`);
    const mode = () => over.querySelectorAll("[data-one]").forEach(b => b.classList.toggle("main", !!b.dataset.one === one)); mode(); over.querySelectorAll("[data-one]").forEach(b => b.onclick = () => { one = !!b.dataset.one; store.set("ostone", one); O.loop(one); sound.play("pick"); mode() });
    const sec = o => over.querySelector(`[data-r="${OST.indexOf(o)}"]`);
    async function put(o, at = 0) {
      const nw = cur !== o; cur = o; busy = true;
      if (nw) { over.querySelectorAll(".recs section").forEach(s => { s.classList.remove("on"); s.querySelector(".rc0").setAttribute("aria-expanded", "false"); const d = s.querySelector(".op"); if (d) { d.hidden = true; d.innerHTML = "" } });
        const s = sec(o), d = s.querySelector(".op"); s.classList.add("on"); s.querySelector(".rc0").setAttribute("aria-expanded", "true"); d.hidden = false;
        d.innerHTML = `<p>${o.x}</p>${o.k === "theme" && lv.length > 1 ? `<div class="chips" role="group" aria-label="夜">${lv.map(([n, t]) => `<button data-lv="${n}">${t}</button>`).join("")}</div>` : ""}<div class="bar"><button class="pp0"></button><input type="range" min="0" max="${o.d}" step=".1" value="0" aria-label="曲の位置"><u></u></div><div class="chips cs" role="group" aria-label="区切り">${o.s.map(([t, x]) => `<button data-t="${x}">${t}</button>`).join("")}</div>`;
        const R = d.querySelector("input"); R.oninput = () => { drag = true; d.querySelector("u").textContent = mm(+R.value) }; R.onchange = () => { drag = false; put(o, +R.value) }; d.querySelector(".pp0").onclick = () => O.on ? O.pause() : put(o, O.at());
        d.onclick = e => { const b = e.target.closest("[data-t],[data-lv]"); if (!b) return; if (b.dataset.t != null) return void put(o, +b.dataset.t); const p = O.at(); lay = +b.dataset.lv; put(o, p) }; s.scrollIntoView({ block: "nearest" }) }
      draw(); const my = put.n = (put.n || 0) + 1; await O.play(key(o), at); if (my === put.n) { busy = false; draw() }
    }
    function draw() {
      const s = cur && sec(cur); if (!s) return; const t = O.at(), d = s.querySelector(".op"), R = d.querySelector("input"); s.classList.toggle("run", O.on); d.querySelector(".pp0").textContent = busy ? "盤を出しています" : O.on ? "止める" : "鳴らす"; if (!drag) { R.value = t; d.querySelector("u").textContent = `${mm(t)}／${mm(cur.d)}` }
      const k = cur.s.findLastIndex(x => x[1] <= t + .05); d.querySelectorAll("[data-t]").forEach((b, i) => b.classList.toggle("on", i === k)); d.querySelectorAll("[data-lv]").forEach(b => b.classList.toggle("on", +b.dataset.lv === lay));
    }
    over.querySelectorAll("section[data-r] .rc0").forEach(b => b.onclick = () => { const o = OST[+b.parentNode.dataset.r]; o !== cur ? put(o) : busy ? 0 : O.on ? (O.pause(), draw()) : put(o, O.at()) });
    const box = $(".ost"); tick = setInterval(() => { if (!box.isConnected) return leave(); draw() }, 200); let gone = 0;
    const leave = () => { if (gone) return; gone = 1; clearInterval(tick); put.n = -1; O.leave(); if (!was) sound.stop(); label() }; $("#ok").onclick = () => { leave(); title() }; label();
  }
  /* 蓄音機を写す。紙は右（縦長の画面では下）に出るので、そのぶんずらす */
  function view() {
    const g = P.gram; if (!g) return; const O = W("dining", 0, 0, 0), ux = W("dining", 1, 0, 0).sub(O), uy = W("dining", 0, 1, 0).sub(O), e = g.clone().sub(O), x = e.dot(ux), y = e.dot(uy), z = g.y, tall = innerHeight > innerWidth;
    World.ST.ost = tall ? [["dining", x * .45, y - 1.9, z + .45], ["dining", x, y, z - 1.0], 54] : [["dining", x * .45, y - 1.9, z + .35], ["dining", x + (innerHeight < 480 ? 1.75 : .62), y, z - .02], 44]; World.moveTo("ost", { cut: true });
  }
  return { tales, songs, past, heard: () => [OST.filter(heard).length, OST.length] };
})();
