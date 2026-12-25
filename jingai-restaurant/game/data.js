/* ------------------------------------------------------------
   書き換えて遊べるデータ。名前・せりふ・金額はすべて「仮」です。
   もとにした設定：サタンが作った、地獄の底のレストラン／弱気な人外の
   主人公／人肉料理／客が怒ってもサタンが抑えるので、襲われはしない
   ------------------------------------------------------------ */

/* 部位。id は img/raw_○○.webp・img/dish_○○.webp と、解体所に吊るす順番に対応 */
const CUTS = {
  leg:      { name: "もも" },
  shoulder: { name: "かた" },
  rib:      { name: "あばら" },
  liver:    { name: "きも" },
  cheek:    { name: "ほほ" },
  bone:     { name: "ほね" }
};
const METHODS  = { pan: "焼く", pot: "煮る" };
const FINISHES = { wine: "赤ワインソース", herb: "香草", salt: "岩塩" };

/* 料理：部位・調理・仕上げの組み合わせ */
const DISHES = [
  { id: "leg",      name: "もも肉のロースト",     cut: "leg",      method: "pan", finish: "wine" },
  { id: "shoulder", name: "かた肉の煮込み",       cut: "shoulder", method: "pot", finish: "herb" },
  { id: "rib",      name: "あばらの炙り",         cut: "rib",      method: "pan", finish: "salt" },
  { id: "liver",    name: "きものソテー",         cut: "liver",    method: "pan", finish: "herb" },
  { id: "cheek",    name: "ほほ肉の赤ワイン煮",   cut: "cheek",    method: "pot", finish: "wine" },
  { id: "bone",     name: "ほねのスープ",         cut: "bone",     method: "pot", finish: "salt" }
];

/* 肉についている札のひとこと。年齢と性別は、そのつど決まる（22〜85歳） */
const TAGS = {
  leg:      ["船に乗っていた", "錨の刺青あり", "泳ぎが得意だった", "毎朝、走っていた"],
  shoulder: ["時計を直していた", "肩に縫ったあと", "荷運び", "ピアノを弾いた"],
  rib:      ["会社づとめ", "式の帰り", "銀行の窓口", "歌がうまかった"],
  liver:    ["酒をやめたばかり", "酒は飲まない", "よく笑う", "薬を飲んでいた"],
  cheek:    ["眼鏡がないと見えない", "そばかす", "話し好き", "写真がきらい"],
  bone:     ["名前不明", "背が高かった", "字がにじんで読めない", "古い骨折あり"]
};
/* 客の好み */
const TASTES = [{ name: "若い男", old: false, sex: "男" }, { name: "若い女", old: false, sex: "女" }, { name: "老いた男", old: true, sex: "男" }, { name: "老いた女", old: true, sex: "女" }, { name: "老人", old: true }];
/* 肉に残っている持ち物 */
const THINGS = { ring: "指輪", watch: "腕時計", tooth: "金歯", key: "鍵", button: "貝のボタン" };

/* 夜ごとの営業。guests＝客の数、gap＝次の客が来るまでの秒数、menu＝出せる料理、patience＝客が怒りだすまでの秒数
   silent＝口をきかず、壁の影で注文する客の数  picky＝焼き加減を言う客の数
   dark＝何人目の注文のあとに明かりが消えるか（0 なら消えない）
   jobs＝その夜までに増えた仕事（下の JOBS）、dread＝壁の目の開きやすさ */
const NIGHTS = [
  { name: "第一夜", guests: 3, gap: 46, patience: 190, menu: ["leg", "shoulder"], silent: 0, picky: 0, dark: 0, jobs: [], dread: .06, note: "まずは一皿ずつ。火にかけた鍋は、右上でいつでも見える。" },
  { name: "第二夜", guests: 4, gap: 40, patience: 180, menu: ["leg", "shoulder", "rib"], silent: 0, picky: 0, dark: 2, jobs: ["things"], dread: .12, note: "底のほうが騒がしい。明かりが消えたら、ろうそくに火を。" },
  { name: "第三夜", guests: 5, gap: 38, patience: 175, menu: ["leg", "shoulder", "rib", "liver"], silent: 1, picky: 0, dark: 0, jobs: ["things", "clean", "taste"], dread: .2, note: "口をきかない客がいる。壁の影をよく見ること。" },
  { name: "第四夜", guests: 6, gap: 34, patience: 170, menu: ["leg", "shoulder", "rib", "liver", "cheek"], silent: 1, picky: 4, dark: 0, jobs: ["things", "clean", "taste", "sharp"], dread: .3, note: "火の通しかたに、うるさい客が多い。" },
  { name: "第五夜", guests: 7, gap: 30, patience: 165, menu: ["leg", "shoulder", "rib", "liver", "cheek", "bone"], silent: 2, picky: 2, dark: 4, jobs: ["things", "clean", "taste", "sharp", "wind"], dread: .45, note: "いちばん長い夜。なんでも起こる。" }
];
const FREE = { name: "通常営業", guests: 10, gap: 28, patience: 160, menu: DISHES.map(d => d.id), silent: 3, picky: 3, dark: 5, jobs: ["things", "clean", "taste", "sharp", "wind"], dread: .35, note: "いつもの夜。" };

/* 夜が進むと増える仕事 */
const JOBS = {
  things: { name: "持ち物を外す", text: "肉に指輪や腕時計が残っている。切る前に取り、箱へ入れる。混ざったまま出すと、客が怒る" },
  clean:  { name: "卓の片づけ", text: "客が帰った卓は汚れている。片づけるまで、次の客を座らせられない" },
  taste:  { name: "肉の好み", text: "「若い男がいい」「老人がいい」と言う客がいる。解体所で札を見て、好みの肉を選ぶ" },
  sharp:  { name: "刃を研ぐ", text: "切るたびに刃がなまる。解体所の砥石で研ぐ" },
  wind:   { name: "蓄音機のねじ", text: "音楽が止まると、客がいらだつ。客席の蓄音機を巻く" }
};

/* 給料（銀貨）。pay＝一皿ごと、fine＝客が怒ったときの差し引き */
const WAGE = { base: 12, great: 14, good: 10, okay: 6, wrong: 4, bad: 0, thing: 2 };
const FINE = { late: 8, burnt: 12, raw: 12, over: 8, wrong: 10, thing: 14, left: 15 };

/* 火の通しかた */
const DONE = { rare: "赤めで", normal: "ふつう", well: "よく焼いて" };
const DONE_POT = { rare: "さっと煮て", normal: "ふつう", well: "とろけるまで" };

/* 給料で買う、店の手入れ */
const UPGRADES = {
  stone:  { name: "上等な砥石",   cost: 40, text: "切るときのずれが小さくなり、刃もなまりにくい" },
  pan:    { name: "厚い鍋",       cost: 45, text: "食べごろの幅が広がる" },
  flower: { name: "卓の花",       cost: 35, text: "客が怒りだすまでが長くなる。各テーブルに飾る" },
  candle: { name: "ろうそくを足す", cost: 30, text: "店が明るくなり、壁の目が開きにくい" },
  mat:    { name: "玄関の敷物",   cost: 30, text: "次の客が来るまでの間が、少し長くなる" }
};

/* 影の客が言うこと。{d} に料理名が入る */
const LINES = {
  picky: ["{d}。{s}。", "{d}を、{s}頼む。"],
  nod: ["（うなずいた）"],
  shake: ["（首をふった）"],
  order: ["{d}を。", "……{d}。", "今夜は、{d}がいい。", "{d}は、あるか。", "{d}。血は、残しておけ。"],
  taste: ["{t}が、いい。", "{t}のを、頼む。", "できれば、{t}で。"],
  fit: ["ああ、{t}だ。わかるとも。", "{t}の味がする。いい目利きだ。"],
  great: ["……これだ。", "うまい。まだ、泣いている味がする。", "いい肉だ。よく生きた味がする。", "骨まで、しみる。"],
  good:  ["うん。悪くない。", "あたたかいな。さっきまで、歩いていたようだ。", "ごちそうさま。"],
  okay:  ["……まあ、食べられる。", "……腹は、ふくれた。"],
  wait1: ["……まだか。", "……腹が、鳴る。", "……おい。"],
  wait2: ["おまえでも、いいんだぞ。", "いつまで、待たせる。", "……近くに、いるじゃないか。肉が。"]
};
/* 怒ったときのせりふ */
const RAGE = {
  late:  ["もう待てん。", "おまえを食う。"],
  burnt: ["炭を、食わせるのか。", "焦がしたな。せっかくの、人を。"],
  raw:   ["生だ。まだ、冷たいぞ。", "火が、通っていない。"],
  over:  ["言ったはずだ。加減を。", "火が入りすぎだ。"],
  wrong: ["これは、頼んでいない。", "だれの皿だ、これは。"],
  thing: ["……歯に、当たった。なんだ、これは。", "金物を食わせるのか。"],
  left:  ["二度も、待たせたな。"]
};
/* サタンが止めに入るとき。一行目は客へ、二行目は主人公へ。{n} に枚数が入る */
const SATAN = [
  ["そこまでに、しておきましょうか。", "……この分は、給料から差し引いておきますね。銀貨{n}枚。"],
  ["お客様。店の者は、品書きにございません。", "お怪我は？　では、銀貨{n}枚、引いておきます。"],
  ["お席に、どうぞ。", "怖がらなくて結構。引かれるのは、銀貨{n}枚だけです。"],
  ["わたくしの店で、大きな声はいけません。", "銀貨{n}枚。帳面に、つけておきますね。"]
];

/* 営業の前後の物語。room＝背景（reception / dining / kitchen / butchery）
   who: "me"＝主人公、"guest"＝影の客（shape で姿を選ぶ）、"satan"＝サタン、""＝地の文 */
const STORY = [
  { before: { room: "reception", shape: "satan", lines: [
      ["", "地の底の、いちばん下。火の粉の降る通りに、店がひとつある。"],
      ["satan", "今夜から、ひとりで回していただきます。"],
      ["me", "ひ、ひとりで……。"],
      ["satan", "お客様が怒っても、ご安心を。あなたが食べられる前に、わたくしが止めます。"],
      ["satan", "そのぶんは、給料から引きますが。"]] },
    after: { room: "dining", shape: "tall", lines: [
      ["", "最後の客が、まだ席にいる。"],
      ["me", "あ、あの。お口に、合いましたか。"],
      ["guest", "……"],
      ["guest", "また来る。"],
      ["me", "（また来る、だって）"]] } },
  { before: { room: "butchery", lines: [
      ["me", "今夜の肉が届いてる。……まだ、ぬるい。"],
      ["", "手首に、腕時計が巻いたままになっている。針は止まっていた。"],
      ["me", "……外しておかないと。お客さんの歯に当たったら、怒られる。"],
      ["me", "（怒られる、だけ。そう思うことにしよう）"]] },
    after: { room: "dining", shape: "horn", lines: [
      ["guest", "おまえ、声が小さいな。"],
      ["me", "す、すみません。"],
      ["guest", "いや。叫ばないのは、いいことだ。"]] } },
  { before: { room: "dining", lines: [
      ["", "壁紙の模様が、ゆっくりまばたきをした。"],
      ["me", "……見てない。ぼくは、なにも見てない。"],
      ["", "拭いたはずの卓に、だれかの手のあとが浮いている。"]] },
    after: { room: "dining", shape: "small", lines: [
      ["guest", "ねえ。これ、どこのだれ？"],
      ["me", "え。……札には、眼鏡がないと見えない、って。"],
      ["guest", "ふうん。知ってる人かと思った。"]] } },
  { before: { room: "reception", shape: "satan", lines: [
      ["satan", "刃が、なまっていますね。"],
      ["me", "は、はい。硬いところに、当たって。"],
      ["satan", "研いでおきなさい。切れない刃は、痛いですから。"],
      ["me", "（……だれが、痛いんだろう）"]] },
    after: { room: "dining", shape: "tall", lines: [
      ["guest", "今日は、聞こえた。"],
      ["me", "えっ。"],
      ["guest", "いらっしゃいませ、と。"]] } },
  { before: { room: "kitchen", lines: [
      ["me", "骨まで使えば、むだがない。そう思うと落ち着く。"],
      ["me", "……落ち着いてて、いいのかな。"],
      ["", "鍋の底で、なにかが、こつ、と鳴った。"]] },
    after: { room: "dining", shape: "all", lines: [
      ["guest", "ごちそうさま。"],
      ["guest", "……ごちそうさま。"],
      ["me", "ありがとうございました！"],
      ["me", "……あ。大きい声、出た。"],
      ["satan", "結構。では、明日もお願いします。"],
      ["", "窓の外を、長い列が下りてくる。明日の肉が、歩いて届く。"]] } }
];
