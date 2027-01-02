// 体の改造・合体進化・厄介ごと・小ネタの一覧。増やすときは、まずここに足す
export const MODS = {
  arms: { max: 2, name: ['腕が4本になる', '腕が6本になる'], text: '投げるたび、近くの客の顔にも一緒に投げる' },
  bread: { max: 1, name: ['口からパンが出る'], text: '火を当てるだけで、客の顔にパンが貼り付く' },
  fries: { max: 1, name: ['目からポテトが出る'], text: '油を当てるだけで、客の顔にポテトが貼り付く' },
  neck: { max: 2, name: ['首が伸びる', '首がもっと伸びる'], text: '顔の上の生の材料を、勝手に焼いて回る' },
  giant: { max: 2, name: ['巨大化する', 'さらに巨大化する'], text: '火と油が太くなり、まとめて焼ける' },
  lungs: { max: 2, name: ['肺がふくらむ', '肺がパンパンになる'], text: '火と油の減りが、ずっと遅くなる' },
  sauce: { max: 2, name: ['激うまソース', '超激うまソース'], text: '飛んだ客の熱風で、周りの生の材料も焼ける' },
  tongue: { max: 2, name: ['舌がムチになる', '舌が止まらない'], text: 'ときどき舌が伸びて、焼けた材料を客の顔に貼る' },
  hands: { max: 2, name: ['手がデカくなる', '手がデカすぎる'], text: '貼った材料が、隣の客の顔にもはみ出す' },
  ear: { max: 2, name: ['耳から湯気が出る', '耳がやかんになる'], text: '火と油が、何もしなくても戻ってくる' },
  clock: { max: 2, name: ['腹に時計がつく', '腹時計が狂う'], text: '残り時間と客のイライラが、ゆっくり進む' },
  clone: { max: 2, name: ['分身する', 'もっと分身する'], text: '緑の服の自分が増えて、完成品を勝手に投げる' },
  gold: { max: 2, name: ['歯が金になる', '全部の歯が金になる'], text: 'さばいた時、たまに大当たり。時間が一気に増える' },
  bowl: { max: 1, name: ['客がボウリング球になる'], text: '飛んだ客がぶつかると、材料を貼った客も道連れ' },
  voice: { max: 2, name: ['声がデカくなる', '声がデカすぎる'], text: 'ときどき大声を出し、全員の顔に材料を1つ貼る' },
};
export const BADS = {
  critic: { max: 3, name: '評論家が増える（1人で3皿）' }, phone: { max: 3, name: '電話中の客が増える' }, hasty: { max: 3, name: '短気な客が増える' },
  drain: { max: 2, name: '火と油の減りが速くなる' }, wait: { max: 2, name: '客が待ってくれなくなる' }, eater: { max: 2, name: '大食いが1人多く来る' },
};
// 合体進化。2つの改造がそろうと別物に化ける（組み合わせはゲーム内では教えない）
export const EVOS = {
  senju: { need: ['arms', 'bread'], name: '千手バーガー', text: 'ひと投げで、全員の顔に届く' },
  dragon: { need: ['neck', 'giant'], name: '火竜店員', text: '首がうねり、火と油で列をなぎ払う' },
  beam: { need: ['fries', 'sauce'], name: 'ポテトビーム', text: '目からの油が何でも貫いて焼く' },
  chame: { need: ['tongue', 'hands'], name: 'カメレオン店員', text: '舌が一度に3人をなめ回す' },
  army: { need: ['clone', 'voice'], name: '全員俺', text: '分身が店にあふれる' },
  steam: { need: ['ear', 'lungs'], name: '蒸気機関人間', text: '5人連続から先は、火も油も減らない' },
  strike: { need: ['bowl', 'gold'], name: '人間ストライク', text: '飛んだ客に当たった全員が道連れ。時間も増える' },
  stop: { need: ['clock', 'sauce'], name: '時止めソース', text: '10人連続ごとに、時間が3秒止まる' },
};
// 小ネタ。hint は図鑑で未発見のときに見せる、ぼかした手がかり
export const TIPS = {
  grill: { name: '使うなと言ったはずだ', hint: '店長は、設備を使われるのが嫌いらしい' },
  sign: { name: '看板にお供え', hint: '天井のあれも、腹が減っている' },
  poster: { name: 'ポスターも顔で受けた', hint: '「顔で受けろ」と書いてあるが' },
  reg: { name: 'レジ強盗（自分の店）', hint: '金は熱いうちに打て' },
  phone: { name: '通話終了', hint: '話が長い客には、熱意を伝えよう' },
  afro: { name: 'アフロ同好会', hint: '焼きすぎた髪も、集まれば文化' },
  lazy: { name: 'サボり', hint: '働かないと、どうなる？' },
  hay: { name: '花粉症', hint: '止められるものを、あえて止めない' },
  lucky: { name: '77人目のお客様', hint: '縁起のいい数字' },
  bell: { name: '除夜の鐘', hint: '煩悩の数だけさばけ' },
  gold: { name: '金の客', hint: 'ごくまれに来る、まぶしい人' },
  code: { name: 'バーガー人間', hint: '上上下下……' },
  gift: { name: '神への差し入れ', hint: 'いちばん偉い人にも、腹は減る' },
  eve: { name: '年末年始も営業中', hint: 'カレンダーを見てから来よう' },
};
// 2日目からは、日ごとに営業の様子が変わる
export const DAYS = {
  critic: { name: '評論家が集まる日', text: '1人で3皿。★3つで大もうけ' }, phone: { name: '電波がいい日', text: '全員、電話がつながってしまう' }, hasty: { name: '全員が急いでいる日', text: '急げば急ぐほど、時間が増える' },
  huge: { name: '客がデカい日', text: '顔もデカいので当てやすい。胃袋もデカい' }, tiny: { name: '客が小さい日', text: 'よく見て投げよう' }, float: { name: '重力が弱い日', text: '客が落ち着かない' },
  fries: { name: 'ポテトの日', text: '油を切らしたら終わり' }, burger: { name: 'バーガーの日', text: '火を切らしたら終わり' }, afro: { name: 'アフロの日', text: '全員、もう焼けている' },
};
// 枠の計算。進化した2つは1枠。いっぱいの時に新しい改造を選ぶと、どれかが消える
export const slots = (mod, evo) => { const used = new Set(); for (const k in evo) EVOS[k].need.forEach(n => used.add(n)); return Object.keys(evo).length + Object.keys(mod).filter(k => !used.has(k)).length; };
export function loser(mod, evo, k, max) { if (mod[k]) return null; const m = { ...mod, [k]: 1 }, e = evolve(m, evo); if (slots(m, e ? { ...evo, [e]: 1 } : evo) <= max) return null; const used = new Set(); for (const q in evo) EVOS[q].need.forEach(n => used.add(n)); const L = Object.keys(mod).filter(q => !used.has(q)); if (L.length) return { mod: L[(Math.random() * L.length) | 0] }; const E = Object.keys(evo); return { evo: E[(Math.random() * E.length) | 0] }; }
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const evolve = (mod, evo) => Object.keys(EVOS).find(k => !evo[k] && EVOS[k].need.every(n => mod[n]));
export function deal(mod, bad, evo, max = 5) {
  const m = shuffle(Object.keys(MODS).filter(k => (mod[k] || 0) < MODS[k].max)), b = shuffle(Object.keys(BADS).filter(k => (bad[k] || 0) < BADS[k].max)), L = [];
  // 進化まであと1つの改造は、かなりの確率で並ぶ
  const near = shuffle(Object.keys(EVOS).filter(k => !evo[k])).map(k => EVOS[k].need.filter(n => !mod[n])).filter(n => n.length === 1).map(n => n[0]); if (near.length && Math.random() < .8) { const k = near[0], i = m.indexOf(k); if (i >= 0) { m.splice(i, 1); m.splice((Math.random() * 3) | 0, 0, k); } }
  for (let i = 0; i < 3; i++) { const k = m[i]; let x = b.length ? b[i % b.length] : null; if ((k === 'lungs' || k === 'ear') && x === 'drain' || k === 'clock' && x === 'wait') x = b.find(q => q !== 'drain' && q !== 'wait') || null; const out = k ? loser(mod, evo, k, max) : null; L.push(k ? { out, lose: out ? (out.mod ? MODS[out.mod].name[mod[out.mod] - 1] : EVOS[out.evo].name) : '', omen: !!evolve({ ...mod, [k]: 1 }, evo), mod: k, bad: x, name: MODS[k].name[mod[k] || 0], text: MODS[k].text, cost: x ? BADS[x].name : '' } : { rest: true, name: 'まかないを食べる', text: '残り時間が15秒増える', cost: '' }); } return L;
}

// 結末。条件は図鑑の見出しに出す
export const ENDS = {
  god: { name: '新たなバーガー神', hint: '力ずくで、神の座を奪う', text: '神を満腹にして、翼を受け継いだ。次の日からも翼が残り、火と油が長持ちする' },
  duo: { name: '神と店員のバーガー屋', hint: '神を前にして、あえて何もしない', text: '神と二人で店を開いた。次の日からも、神が隣で手伝ってくれる' },
};
