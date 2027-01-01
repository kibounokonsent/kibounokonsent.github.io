"use strict";
/* ============================================================
   常連との話
   満足が続くと、その客が「おかわり」を頼む。合う皿を出せると、閉店後に残って話をする。
   一人につき三話。客をふやすときは、BOND に同じ形で書き足す。

   need＝この話が始まるのに要る「なじみ」の点（大満足 2、満足 1）
   dish＝おかわりの正解（関数でもよい）。その夜の品書きに無いときは、次の夜まで待つ
   ask＝おかわりの頼みかた、hint＝伝票を押したときに常連帳に出る手がかり
   ok／no／late＝合っていた、違った、待たせすぎた。stay＝「あとで話そう」
   talk＝閉店後の話。三つ目の文字は、しぐさ（puppet.js）。choose＝主人公がすること（どれを選んでも進む）
   note＝話のあと、常連帳に残る一言（選んだものごと）

   ここのせりふと展開は、すべて仮。
   設定（元は人間、家族と雪山でスキー、吹雪ではぐれて雪崩、ベルゼブブの手で蘇った、寒さを嫌う、
   いまの姿を気に入っていて感謝している）は、コンセントさんのもの。
   家族をどう思っているかは、まだ決まっていないので、三話では触れずに残してある
   ============================================================ */
const BOND = {
  suva: { name: "スヴァカ", keep: .8, eps: [
    { title: "六本の腕", need: 1, dish: "rib",
      ask: "もう一皿いいかね。今度は、六本ぜんぶの手でつかめるやつがいい。", slip: "六本ぜんぶの手で<br>つかめる皿",
      hint: "六本の手ぜんぶでつかめる皿。骨のところを持って食べるやつかな。",
      ok: "これだよ、これ！　見ていたまえ♪", no: "うむ……これじゃないな。いや、気にしないでくれたまえ。また今度頼むよ。", late: "おっと、今夜は間に合わなかったか。いいとも。また今度頼むよ。",
      stay: "店が閉まったら、すこし寄ってもいいかな。",
      talk: [["", "椅子をあげていたら、天井から糸がおりてきた。"],
        ["suva", "やぁ。さっきの食べ方は見てくれたかい。", "hello"],
        ["me", "はい。六本の手で、一本ずつ持ってました。"],
        ["suva", "そうとも。一本ずつ持てば、どれから食べるか迷わなくていい。", "joy"],
        ["me", "（二本目と五本目で、ずいぶん迷ってた）"],
        ["suva", "この腕は気に入っていてね。編み物をしながら本が読める。荷物を持って傘をさしても、まだ余る。", "talk"],
        ["me", "余った手は、なにをするんですか。"],
        ["suva", "うむ。それが困りものでね。"],
        ["", "下の二本の手が、さっきから卓の上で指を組んだりほどいたりしている。"],
        { choose: [
          { k: "cup", t: "温かい杯をわたす", go: [["me", "あの、これ。ただのお湯ですけど。"], ["suva", "おお、あったかい。", "joy"], ["", "余っていた二本の手が杯を包んだ。のこりの四本もあとから寄ってきて、杯が見えなくなった。"], ["suva", "おおっと。これは六本でも足りないな♪", "joy"]] },
          { k: "cloth", t: "布巾をわたす", go: [["me", "じゃあ、これ。"], ["suva", "おおっと？　私は客だぞ、君。", "talk"], ["", "そう言いながら、卓を三つ、いっぺんに拭いてしまった。"], ["suva", "君、これをいつもひとりでやっているのかね。"], ["me", "はい。あ、でもキールさんも見ててくれます。座って。"], ["suva", "ふむ。よくやっているじゃないか。", "joy"]] },
          { k: "hand", t: "握手をしてみる", go: [["me", "あ、握手とか、どうですか。"], ["suva", "おおっと。君の手は小さいな。"], ["", "ぼくの手が、手首まですっぽり隠れた。思っていたよりずっとあたたかい。"], ["suva", "うむ。この一本は、これから君のぶんにしておこう♪", "joy"], ["me", "（どの腕だったか、覚えておかなきゃ）"]] }] },
        ["suva", "さて、冷えるまえに帰るとしよう。また六本ぶん頼むよ♪", "hello"]],
      note: { cup: "手が余っているときは温かい杯を出す。中身はお湯でいい。", cloth: "卓を三つ、いっぺんに拭ける。手伝ってもらったことは店主に言っていない。", hand: "左の、上から二本目。この腕はぼくのぶんだそうだ。" } },

    { title: "すきま風", need: 6, dish: "blood",
      ask: "もう一皿頼む。肉はいらない。赤くて、うんと熱いやつを。", slip: "肉はいらない<br>赤くて、うんと熱いもの",
      hint: "寒そうだった。肉のない、赤くて熱い一皿。スープだと思う。",
      ok: "……あぁ、あったかい。", no: "ありがとう。だが、これじゃないんだ。また今度頼むよ。", late: "いや、いいんだ。今夜はもう帰るよ。",
      stay: "すまないが、閉めたあともすこしだけ、火のそばにいさせてくれないか。",
      talk: [["", "窓の建てつけが悪くて、すきま風が笛みたいに鳴っている。スヴァカは六本の腕で自分を抱えていた。", "cold"],
        ["me", "寒いですか。"],
        ["suva", "寒くはないよ。スープをもらったからね。"],
        ["", "風がもう一度鳴った。スヴァカの肩がはねた。", "cold"],
        ["suva", "この音がね。すこし似ているんだ。", "cold"],
        ["me", "なんの音にですか。"],
        ["suva", "なんだったかな。……いやはや、情けないぞ、私。"],
        { choose: [
          { k: "seal", t: "窓のすきまに布をつめる", go: [["", "布巾を裂いて、すきまに押しこんだ。音が止んだ。"], ["suva", "君、布巾がもったいないじゃないか。"], ["me", "もう三枚くらい裂いちゃったので。"], ["suva", "……ありがとう。"]] },
          { k: "sit", t: "となりに座る", go: [["", "となりの椅子を引いて座った。なにを言えばいいのかわからないので、いっしょに窓を見た。"], ["", "風が鳴って、しばらくして、また鳴った。"], ["suva", "ふむ。よく聞くと、ずいぶん下手な笛だな。"], ["me", "はい。音、外れてます。"]] },
          { k: "gram", t: "蓄音機のねじを巻く", go: [["", "針をおろした。ワルツが風の音にかぶさった。"], ["suva", "ふふ。君は商売がうまいな。", "joy"], ["me", "え？"], ["suva", "帰れなくなるじゃないか。もう一曲だけ聞いていくよ。"], ["", "もう一曲と言って、結局四曲聞いていった。"]] }] },
        ["suva", "これは礼だ。手が余るのでね、編んでいたのさ。", "talk"],
        ["", "手のひらに丸いレースがのっていた。細かい輪が、まんなかへ向かって何重にも集まっている。"],
        ["me", "わあ、きれい。なんの模様ですか。"],
        ["suva", "蜘蛛の巣さ♪", "joy"],
        ["me", "あ。……きれいな蜘蛛の巣です。"]],
      note: { seal: "風の強い夜は、先に窓を見ておく。布巾は多めに買う。", sit: "すきま風は下手な笛。いっしょに聞いた。", gram: "風の強い夜は曲をすこし大きめに。四曲ぶん、ねじを巻く。" }, gift: "スヴァカの編んだレースを、客席の壁に掛けた" },

    { title: "白い日", need: 11, dish: () => prog.suva?.d || "shoulder",
      ask: "今夜はあれを頼むよ。はじめて来た夜に私が頼んだ皿だ。覚えているかね？", slip: "はじめて来た夜に<br>頼んだ皿",
      hint: () => `はじめて来た夜に出したのは「${dishOf(prog.suva?.d || "shoulder").name}」。ちゃんと書いてある。`,
      ok: "覚えていてくれたのか。", no: "うむ、惜しいな。いいんだ、思い出したらまた出してくれたまえ。", late: "そんなに考えこまなくていいんだぞ。また今度頼むよ。",
      stay: "今夜は話をしに来たんだ。あとで聞いてくれるかね。",
      talk: [["", "看板の灯りを落とした。スヴァカは窓のほうを向いて座っている。いつもは背中を向けるのに。"],
        ["suva", "私はね、もとは人間だった。"],
        ["me", "……はい。"],
        ["suva", "雪山にスキーをしに行ったんだ。家族とね。朝はよく晴れていたよ。"],
        ["suva", "昼すぎに急に吹雪いてきて、みんなの声が聞こえなくなった。それから山が鳴った。", "cold"],
        ["", "六本の手が、いつのまにか皿のふちに集まっていた。"],
        ["suva", "雪の中は静かだったな。自分の時計の音が聞こえるんだ。それが止まって、おしまいさ。"],
        { choose: [
          { k: "cold", t: "「寒かったですよね」", go: [["me", "寒かったですよね。"], ["", "スヴァカはしばらく返事をしなかった。"], ["suva", "ああ。寒かった。", "cold"], ["suva", "ものすごく寒かったんだよ、君。", "cold"]] },
          { k: "warm", t: "皿を温めなおす", go: [["", "皿を下げて火にかけなおして、もう一度前に置いた。湯気が立った。"], ["suva", "冷めていたかね。"], ["me", "お話が長かったので。"], ["suva", "ふっ……あはは！　君も言うようになったじゃないか。", "joy"]] },
          { k: "now", t: "「いまは寒くないですか」", go: [["me", "いまは寒くないですか。"], ["suva", "いまかね。火があって、皿があって、君が布巾を握りしめている。"], ["me", "あっ、これは、拭こうと思って。"], ["suva", "うむ。悪くないよ。", "joy"]] }] },
        ["", "家族のことを聞こうとして、やめた。"],
        ["suva", "つぎに目を開けたら腕が六本あった。ベルゼブブが私を見おろして、なにか食べていたよ。", "talk"],
        ["me", "びっくりしました？"],
        ["suva", "したとも！　だが、もう寒くなかったからね。まず、そっちに驚いた。"],
        ["suva", "感謝しているんだよ。あいつは、礼なら皿を寄こせと言うがね♪", "joy"],
        ["suva", "さて、湿っぽいのはここまでだ。君に一本あずけよう。", "talk"],
        ["", "天井から細い糸が一本、厨房までおりてきた。"],
        ["suva", "手が足りないときは引きたまえ。皿の一枚くらい運んでやろう。一晩に一度だけだぞ♪", "hello"],
        ["me", "スヴァカさん。"],
        ["suva", "うむ？"],
        ["me", "また来てください。煮込み、作っておきます。"],
        ["suva", "もちろんだとも。皿は熱いうちに頼むよ。", "joy"]],
      note: { cold: "ものすごく寒かった、と二回言っていた。", warm: "話が長いときは皿を温めなおす。笑ってくれた。", now: "布巾を握りしめていたのを見られた。いまは寒くないそうだ。" }, gift: "厨房に糸が一本おりている。皿を持っているときに引くと、一晩に一度、客席まで運んでくれる" }] }
};

const bondOf = k => prog.bond?.[k] || { ep: 0, pick: [] }, epOf = (k, n) => BOND[k]?.eps[n], epDish = e => typeof e.dish === "function" ? e.dish() : e.dish, epHint = e => typeof e.hint === "function" ? e.hint() : e.hint;
/* つぎの話を、今夜はじめられるか。はじめられるなら何話目か、だめなら -1 */
function bondNext(k, def) { const n = bondOf(k).ep, e = epOf(k, n); return e && regOf(k).p >= e.need && !def.ball && !def.keel && def.menu.includes(epDish(e)) ? n : -1 }
/* 話が残っているあいだは、来る見込みを上げる。話ができる夜は、かならず来る */
const bondAgain = (k, def, base) => bondNext(k, def) >= 0 ? 1 : epOf(k, bondOf(k).ep) ? Math.max(base, BOND[k].keep) : base;
const bondCard = () => Object.keys(BOND).filter(k => S.book?.[k] != null).map(k => `<div class="newjob gold"><b>予約札「${BOND[k].name}」</b>一皿目に満足してもらえたら、おかわりを頼まれるかもしれない</div>`).join("");

/* ---------- 営業中 ---------- */
const encoreReady = g => g.bond != null && !g.enc && /great|good/.test(g.rank);
function encore(g) {
  const e = epOf(g.reg, g.bond), pay = WAGE[g.rank] + lv("sign") * 2 + (g.tip || 0); S.pay += pay; coin("＋" + pay); sound.play("coin"); S.results.push({ d: g.dish.name, r: g.rank, s: g.score, p: pay });
  { const d = g.dg; if (d) tween(.7, k => World.fade(d, k)).then(() => d.removeFromParent()) } Object.assign(g, { enc: 1, dg: null, until: 0, dish: dishOf(epDish(e)), st: "hold", wt: 0, tip: 0, hide: true, usual: false, spec: null, taste: null, cooled: 0, one: g.rank }); hung.delete(g.id); sound.play("write"); sound.play("hang"); g.sh.act?.("talk", 3); say(g, e.ask, 6); toast(`${REG[g.reg].name}が、おかわりを頼んだ。伝票を押すと、手がかりが見られる`, 4200); if (/^(table|plate)\d/.test(World.rig.st) && !S.mode) World.moveTo("dining");
}
/* おかわりを出した。違っていても怒らず、話はつぎの機会に残る */
async function encoreEat(g, why, s) {
  const e = epOf(g.reg, g.bond); g.hide = false; sound.play("cutlery"); if (!why) { g.sh.act?.("eat", 1.9); await wait(1900) } else await wait(700); if (S !== s) return;
  if (why) { g.rank = "okay"; g.score = 70; g.sh.act?.("talk", 2.6); say(g, e.no, 5); g.until = S.t + 5.4 } else { g.sh.act?.("joy", 3); say(g, e.ok, 2.8); g.won = 1; s.bond = { k: g.reg, n: g.bond }; g.until = S.t + 7.6; setTimeout(() => S === s && !g.sh.dead && (g.sh.act?.("talk", 3), say(g, e.stay, 4.4)), 3000) } endMode(true);
}
function encoreLate(g) { const e = epOf(g.reg, g.bond); g.hide = false; g.rank = "okay"; g.score = 70; g.st = "eat"; g.not = "客が話している"; g.sh.ang = g.sh.mo = 0; g.sh.act?.("talk", 2.6); say(g, e.late, 4); g.until = S.t + 4.4; sig = "" }

/* ---------- 閉店後の話 ---------- */
function bondTale(k, n, done, replay) {
  const e = epOf(k, n), b = bondOf(k); let c = 0, chosen = b.pick[n]; const who_ = () => cast.find(h => h.k === k), rest = i => e.talk.slice(i + 1), ci = e.talk.findIndex(l => l.choose);
  S?.dirty?.forEach((d, i) => { if (d) { d.forEach(o => o.removeFromParent()); S.dirty[i] = null } }); if (S?.imp) S.imp.sh.vis = 0;
  const end = () => over.classList.remove("side"); over.classList.add("side"); tale({ room: "dining", shape: k, lines: [...e.talk.slice(0, ci), { ask: e.talk[ci].choose.map(o => ({ t: o.t, on: () => chosen = o.k, go: [...o.go, ...rest(ci)] })) }],
    act: a => who_()?.act?.(a, a === "cold" ? 7 : 3.2), talk: (w, t) => { const h = who_(); if (!h) return; if (w === k) h.feel?.(t); const i = ++c; if (h.pup) h.pup.say = w === k; setTimeout(() => { if (i === c && h.pup) h.pup.say = 0 }, 400 + t.length * 85) } }, () => {
      c++; end(); if (!replay) { const q = (prog.bond ||= {})[k] = { ep: Math.max(b.ep, n + 1), pick: b.pick.slice() }; q.pick[n] = chosen; store.set("prog", prog); dress() } done(chosen) });
}
/* 閉店のあいさつの前に、残っている客の話を入れる */
const bondClose = go => { const q = S.bond; if (!q) return go(); bondTale(q.k, q.n, () => { q.done = 1; go() }) };
const bondRes = q => q?.done ? `<div class="newjob gold"><b>${BOND[q.k].name}の話「${epOf(q.k, q.n).title}」</b>${epOf(q.k, q.n).note[bondOf(q.k).pick[q.n]] || ""}${epOf(q.k, q.n).gift ? `<br>${epOf(q.k, q.n).gift}` : ""}</div>` : "";

/* ---------- 常連帳 ---------- */
/* つぎの話まで、あとなにが要るか */
function bondWay(k) {
  const e = epOf(k, bondOf(k).ep), r = e.need - regOf(k).p, R = REG[k].name; if (r > 0) return `つぎの話は、${R}が満足して帰る夜が、あと${Math.ceil(r / 2)}〜${r}回ほどあってから`;
  return `つぎの話ができる。合う皿が品書きにのる夜に、${R}が来る。一皿目に満足してもらうと「おかわり」を頼まれるので、伝票を押して手がかりを見て、合う皿を出す`;
}
function bondNote(k) {
  if (!BOND[k] || !regOf(k).n) return ""; const b = bondOf(k), g = S?.guests.find(g => g.reg === k && g.enc && g.st === "hold"), N = BOND[k].eps.length;
  return `<div class="bond">${BOND[k].eps.map((e, i) => i < b.ep ? `<p><button data-bond="${k}:${i}" ${S ? "disabled" : ""}>${e.title}</button>${e.note[b.pick[i]] || ""}</p>` : "").join("")}${g ? `<p class="told">「${epOf(k, g.bond).ask}」</p><p>${epHint(epOf(k, g.bond))}</p>` : b.ep < N ? `<p class="dim">閉店後の話　${b.ep}／${N}<br>${bondWay(k)}</p>` : ""}</div>`;
}
function bondWire(back, at) { over.querySelectorAll("[data-bond]").forEach(b => b.onclick = () => { const [k, n] = b.dataset.bond.split(":"); sound.play("pick"); bondTale(k, +n, () => { title(); regBook(back, at) }, 1) }) }

/* ---------- 置き土産：糸のレース ----------
   カナリア諸島のテネリフェ・レース（蜘蛛の巣レースとも呼ばれる）の組み立てにならう。
   放射状に張った糸を、まんなかは織りつめ、外では数本ずつ束ねて結び、縁を輪で留める */
function laceArt(g, w, h) {
  const X = w / 2, Y = h / 2, R = w * .36, N = 72, TAU = Math.PI * 2, at = (a, r) => [X + Math.cos(a) * r, Y + Math.sin(a) * r], line = (P, c, l) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke() };
  const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, "#d9ab52"); b.addColorStop(.5, "#7c5119"); b.addColorStop(1, "#c9963f"); g.fillStyle = b; g.fillRect(0, 0, w, h); g.strokeStyle = "#432708"; g.lineWidth = w * .008; g.strokeRect(w * .012, h * .012, w * .976, h * .976); const m = w * .07; g.strokeRect(m, m, w - m * 2, h - m * 2); const v = g.createRadialGradient(X, Y * .8, 8, X, Y, w * .62); v.addColorStop(0, "#4a2038"); v.addColorStop(1, "#1c0a18"); g.fillStyle = v; g.fillRect(m, m, w - m * 2, h - m * 2);
  g.lineCap = "round"; g.shadowColor = "#0009"; g.shadowBlur = w * .008; g.shadowOffsetY = w * .006; const thr = "#efe4d2", dim = "#cfc0b4", da = TAU / N;
  /* 張り糸。R の .55 で六本ずつ束ね、.80 で隣の束と三本ずつ組みかえる */
  const bund = (i, k) => (Math.floor(i / k) + .5) * k * da - da / 2; for (let i = 0; i < N; i++) { const a = i * da, a1 = bund(i, 6), a2 = bund((i + 3) % N, 6) - (i + 3 >= N ? 0 : 0), q = a2 - 3 * da + (i + 3 >= N ? TAU : 0); line([at(a, R * .06), at(a, R * .34), at(a1 + (a - a1) * .16, R * .56), at(q + (a - q) * .3, R * .80), at(a, R)], i % 2 ? thr : dim, w * .0032) }
  /* まんなかの織り目 */
  for (let r = .08; r < .33; r += .021) { const P = []; for (let i = 0; i <= N * 2; i++) P.push(at(i * da / 2, R * (r + (i % 2 ? .006 : -.006)))); line(P, r > .27 ? "#fff7e8" : thr, w * .0042) }
  for (let j = 0; j < N / 6; j++) { const a = (j + .5) * 6 * da - da / 2; /* 花びら：束のあいだを織って、葉の形に */ for (let k = 0; k < 9; k++) { const u = k / 8, r = R * (.36 + .18 * u), s = 2.6 * da * Math.sin(Math.PI * (.12 + .8 * (1 - u))); line([at(a - s, r), at(a + s, r)], thr, w * .0052) } g.fillStyle = "#fff7e8"; g.beginPath(); g.arc(...at(a, R * .565), w * .0085, 0, TAU); g.fill(); g.beginPath(); g.arc(...at(a + 3 * da, R * .80), w * .0075, 0, TAU); g.fill() }
  for (const r of [.44, .68, .90, .985]) { const P = []; for (let i = 0; i <= N; i++) P.push(at(i * da, R * (r + (i % 2 ? .005 : -.005)))); line(P, thr, w * (r > .95 ? .007 : .0034)) }
  for (let i = 0; i < N / 2; i++) { g.strokeStyle = thr; g.lineWidth = w * .0036; g.beginPath(); g.arc(...at((i + .5) * 2 * da, R * 1.035), R * .052, 0, TAU); g.stroke() }
}
let laceM = null, silkM = null; const lace = () => { const on = bondOf("suva").ep >= 2; if (on && !laceM) laceM = World.board("dining", ...LACE_AT, .5, .5, "y", laceArt, 512); if (laceM) { laceM.visible = on && !World.hall; laceM.position.z = W("dining", 0, World.back - .27, 0).z }
  if (bondOf("suva").ep >= 3 && !silkM) { silkM = new T.Group(); const mt = new T.MeshBasicMaterial({ color: 0xd8cfe4, transparent: true, opacity: .75 }), c = new T.Mesh(new T.CylinderGeometry(.0022, .0022, 1.5, 5), mt), o = new T.Mesh(new T.TorusGeometry(.028, .0032, 6, 22), mt); c.position.y = .78; silkM.add(c, o); silkM.position.copy(W("kitchen", 1.42, 3.3, 1.72)); World.scene().add(silkM) } if (silkM) silkM.visible = bondOf("suva").ep >= 3 };
const LACE_AT = [1.18, 7.7, 2.42];

/* ---------- 手助け：糸で一皿運ぶ ---------- */
const threadFor = it => bondOf("suva").ep >= 3 && !S.threaded && !S.def.ball && World.room !== "dining" && it?.kind === "dish" && !it.p?.nm && it.done === "normal" ? S.guests.find(g => g.st === "hold" && !g.cold && !g.vip && !g.enc && !cupFor(g) && (!g.drink || g.drink.ok) && matchDish(g) === it && !(g.spec && g.spec !== it.done) && fits(g.taste, it.p)) : null;
const threadDish = () => { const L = S.tray.filter(i => threadFor(i)); return L.find(i => i.id === S.sel) || L[0] };
const threadBtn = () => { const d = !S.mode && threadDish(); return d ? `<button class="it thr" data-thread="${d.id}" title="「${callOf(dishFor(d))}」を、スヴァカの糸で運ぶ（一晩に一度）"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0v17M20 17c-7 0-11 4-11 9s4 9 11 9 11-4 11-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M5 9l30 0M8 3l24 12M8 15L32 3" stroke="currentColor" stroke-width="1" opacity=".5"/></svg><span>糸を引く</span></button>` : "" };
function threadPull(id) {
  const it = S.tray.find(i => i.id === id), g = it && threadFor(it); if (!g || S.mode) return; S.threaded = 1; it.far = 1; const b = $("[data-thread]")?.getBoundingClientRect(), x = b ? b.left + b.width / 2 : innerWidth / 2, y = b ? b.top : innerHeight * .7, f = document.createElement("div"); f.className = "silk"; f.style.cssText = `left:${x}px;--y:${y}px`; f.innerHTML = `<img src="img/dish_${dishFor(it).id}.webp" alt="">`; game.append(f); setTimeout(() => f.remove(), 2300); sound.play("shadow"); toast(`スヴァカの糸が、${SEAT[g.seat]}へ皿を運んでいった`, 3200); sig = ""; bring(g, it);
}
