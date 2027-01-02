# 人外レストラン 試作ゲーム（3D版）

`index.html` をブラウザで開くか、フォルダごとサーバーに置くと遊べます。WebGL2 が動くブラウザが必要です。

| ファイル | 内容 |
| --- | --- |
| data.js | **料理・夜ごとの客の数・せりふ・物語・店の手入れ。ここだけ書き換えれば内容を変えられます** |
| figures.js | 影の客の姿（2D の絵。3D の店内に立てて使う） |
| main.js | ゲームの進行（切る・焼く・煮る・仕上げる・配膳、夜の出来事） |
| bond.js | 常連の「おかわり」と、閉店後の話（いまはスヴァカの三話）。せりふはすべて仮 |
| save.js | 記録の引き継ぎ（進みぐあいを合言葉にして、別の端末で読みこむ） |
| bar.js | 飲み物（血のワイン）を注いで運ぶしくみと、人外舞踏会 |
| world.js | 3D の店内（光、映り込み、炎、血、壁の目、カメラ） |
| sound.js | 音（すべてブラウザ内で合成） |
| packs.js、packs/ | 店内・肉・料理・道具・キールとスヴァカの絵。小分けにしてあり、届いたものから使う。一度届いたものは端末にしまう。「full」と、形と絵を簡略にした「lite」の二通り |
| tables.js | 質感と、部屋ごとの火の位置の表 |
| three.js | 3D 表示のライブラリ（three.js r170、MIT License） |
| img/ | 伝票や手持ちに出る小さな絵 |

画面の重さの段階は `world.js` の `QL`、設定の画面は `main.js` の `settings`。

## 仮のもの

部位の呼び方、客・サタン・ベルゼブブの姿、せりふ、十夜の区切り方と結末の分け方、謎かけの客と急ぎの客、キールの性格と手伝い、夜の出来事、客の好み、肉の札のことば、銀貨と給料の額、店の手入れはすべて仮です。資料集サイトには載せていません。

もとにした設定は、サタンの過去（アベル、リリス、ルシファー）、魂を喰って力をつけていること、客から情報を集めていること、同僚のシェフのキール・シャルメナ、ベルゼブブの来店と、店の跡継ぎです。

## 絵の差し替え

- キールの絵はコンセント。`tools/keel` の SVG を直して `python3 build.py keel.js ../../img` のあと `tools/pack/pack.py` を動かすと、部品（`tools/keel/keel.js` と `packs/`）と顔・立ち絵（`img/keel_face.webp`、`img/keel.webp`）を作り直せます。動きは `puppet.js` の `KEEL_RIG`。立つ場所は `main.js` の `KEEL_AT`。
- キールとスヴァカは、せりふの言葉で姿勢が変わります。姿勢の形は `puppet.js` の `FEELS`、言葉と気持ちの対応は `READ` にあります
- 影の姿は `figures.js`。サタンは `FIG.satan`、ベルゼブブは `FIG.beel`、謎かけの客は `FIG.mask`、急ぎの客は `FIG.thin`

- 紙・布・金具の素材は `img/ui_*.webp`（slip＝注文伝票、laid＝会話と明細の古紙、kraft＝包み紙、manila＝荷札、ledger＝帳面、wood＋brass＝暗い枠、leather＝部屋の札、seal＝封蝋）。当てている場所は style.css の「紙と金具」にまとめてあります

## 変え方（data.js）

- 飲み物：`DRINKS`。人外舞踏会：`BALL`（客の数、段取り、せりふ、前後の物語）
- 人外舞踏会の広間：形と光は `packs/`（元は Blender の書き出し）、入れかえは `world.js` の `setHall`、魔法陣・触手・目は `bar.js` の `hallDress`、席は `world.js` の `HTB`。影の客の群れと踊る組は `world.js` の `setCrowd`、椅子と卓の位置は `tables.js` の `HALLS`
- 遠火の術：値段は `UPGRADES.magic`、休む秒数は `MAGIC.cool`
- 料理：`DISHES`（`name` は品書きの名、`call` は伝票とせりふの短い名、`gloss` は説明、`prep` は仕込み、`ask` は焼き加減をかならず聞かれる料理）。店の手入れ：`UPGRADES`（`cost` の数だけ段階がある）
- 夜ごとの内容：`NIGHTS`。`patience` は客が怒りだすまでの秒数、`jobs` はその夜までに増えた仕事、`dread` は壁の目の開きやすさ（0〜1）
- 特別な客：`VIPS` と `RIDDLES`、ベルゼブブのせりふは `BEEL` と `BEEL_BOSS`
- サタンの帳面：`CLUES`　会話と選択肢：`STORY`（`need` は必要な頁の数）　結末の名前：`ENDS`
- 増える仕事の説明：`JOBS`　客の好み：`TASTES`　肉の札：`TAGS`
- 給料と差し引き：`WAGE` と `FINE`　怒ったときのせりふ：`RAGE`　サタンのせりふ：`SATAN`

main.js では、火の通る秒数が `DUR`、弱火の進み方が `LOW`、食べごろの幅が `BAND`、返す・混ぜるところが `FLIP` と `STIR` です。

## しくみ

- 移動・切る・研ぐ・仕込む・仕上げる・配膳するあいだと、移動して一秒ほどは、火は進みません。弱火にすると、強火の10分の1の速さになります
- 遅い、焦げ、生焼け、注文違い、持ち物の混入で客が怒り、サタンが止めて、給料から引かれます。一度目の「遅い」は、注文が残ります

- 「満足」以上がつづくと、心づけが増えます（`WAGE.run`）。通常営業は、最高の給料が記録に残ります

## 操作

クリックかタップで遊べます。画面をなぞると見回せます。キーボードでは 1〜4 で部屋の移動、Esc でひと休み。移動のしかたは「休む」から選べます（すぐに移る／歩く）。進みぐあいはブラウザに保存されます。
- 厨房は「火の前」と「作業台」の二つに分かれています（仕込みと仕上げは、どちらも作業台）。台が変わるのは、自分で選んだときだけです（`main.js` の `STN` と `fit()`）
- 壁の目は、コンセントさんの絵（`packs/` の中の `t_eye.webp`）です。大きさと場所は `World.addEye(部屋, x, y, 高さ, 壁の向き, 大きさ)` で変えられます
- 悪魔の紋様は `world.js` の `crest()` で、古い図版をなぞって描いています。`beel` は『グリモリウム・ウェルム』のベルゼブートの印章、`satan` はエリファス・レヴィの「黒い降霊と契約の円」に、1634年ルーダンの契約書の署名 Satanas を合わせたもの。色は `SIG`、足もとに出す処理は `main.js` の `omens()` です
- 紙の汚れは `img/ui_st1.webp`〜`ui_st9.webp`。夜の番号と同じ枚目を使います（`grime()`）
- 紙や金具の絵は、一枚を 360×360 以下にしてください。大きいと、紙だけ遅れて出ることがあります
- 迷い込んだ人間：来る夜は `NIGHTS` の `lost: 1`、せりふ・待つ秒数・銀貨は `data.js` の `LOST`、影は `figures.js` の `human`。せりふも姿も仮です
- 常連帳：客の名前、好きな皿、札の文、段が上がる条件は `data.js` の `REG`。どれも仮です。客の絵を差し替えるときは、`tall` などの名前を変えなければ札にも反映されます
- キールのせりふは `data.js` の `KEEL`。書くときの決まり（一人称「オレ」、相手は「オメェ」、荒っぽい、言い出しがカタカナ、語尾は「ヨォ」「サァ」「ネェ」「ナァ」、「キキキッ」）も、そこに書いてあります
- 仕入れは `MARKET`、まかないは `MEAL`（`data.js`）。皿の名前や値段、見どころの文は仮です
- 外伝「キールの夜」は `data.js` の `KNIGHT`。注文の中身、秒数、物語、終わりの分かれ目はここで変えられます（すべて仮）
- スマホの操作札は `main.js` の「スマホの手もと札」（`padCells()`）。部屋ごとに、押せることを並べています
- クレジットは `data.js` の `CREDITS`。題名の画面と、第十夜の物語のあとに出ます
- 絵のタッチ（ペンと淡彩・油彩・そのまま）は `world.js` の `paint()`。3D の店内だけにかかり、客・サタン・キール・炎・伝票・文字にはかかりません。最初は「ペンと淡彩」。選べる道具の縁取りは `main.js` の `aids()`。題名の画面と「休む」で切り替えます
- 食べ物は絵のタッチをほとんどかけず、触れる道具は半分だけかけています。どれを薄めるかは `world.js` の `lite()` で決まります
- 込み合う時刻は `data.js` の `RUSH`（夜ごとの回数は `rush`）。連夜営業は `RUN`。取り決めの札は `cards` に一行足せば増やせます（どれも仮）
- 軽くするための工夫：遠くの飾りの形を粗くする、床の映り込みを数こまに一度だけ描く、待っているあいだはスマホと紙の画面を毎秒30こまにする（`World.fps`）
- 名のついた札（堕ちた人と天使族）は `data.js` の `NAMED` と `NM`。人物もせりふも仮です。一人足すときは、`cut` と `to`（関わりのある常連）、`tag`、`arrive`、`keel`、`say`、`after` を書きます
- まちがえた皿をキールが食べてくれる回数とせりふは `data.js` の `FEED`。`max` を変えると回数が変わります
- カンデラは `data.js` の `WAX`（会話・注文・来はじめる夜・冷える秒数）と `REG.wax`（常連帳）。絵はコンセントさんの `tools/wax/wax.svg` と、服の `fuku.svg`。`tools/wax/build.py` で部品に分け（`wax.js`）、動きは `puppet.js` の `WAX_RIG`（`P.op`＝頭の開き）です。差し替えたら build.py のあと `tools/pack` で詰め直します
- ラプラスは `data.js` の `LAP`（会話・注文・来はじめる夜・予言のせりふ。どれも仮）と `REG.lap`（常連帳）。絵はコンセントさんの `tools/lap/lap.svg`。`tools/lap/build.py` で部品に分け（`lap.js`）、動きは `puppet.js` の `LAP_RIG`（`P.fold`＝翼のたたみ）です。注文とちがう皿を返すところは `main.js` の `lapBack`、つぎの客の注文を言い当てるところは `lapSee`
- シリウクスは `data.js` の `SIR`（会話・しぐさの文・来はじめる夜）と `REG.sir`。絵はコンセントさんの `tools/sir/sir.svg`、部品は `tools/sir/build.py`、動きは `puppet.js` の `SIR_RIG`。注文は絵で見せる（`main.js` の `askCard`、絵は `img/memo_*.webp`＝`tools/sir/memo.py`）。いつか出る犬の悪魔とは、同じ夜に来させない
- カラミキスは `data.js` の `KARA`（会話・注文・来はじめる夜・`kana`＝料理のひらがなの呼び名。せりふと来はじめる夜、店でのはたらきは仮）と `REG.kara`。文の終わりは、かならず「な行」にする。絵はコンセントさんの `tools/kara/kara.svg`、部品は `tools/kara/build.py`、動きは `puppet.js` の `KARA_RIG`（`p.sd`＝首をかしげる向き）。店にいるあいだ、ほかの客のいらだちをゆるめるのは `main.js` の `warmOn`。蜘蛛がこわいので、スヴァカと同じ夜には来させない
- 揚げものの注文は、前の揚げものから二人あける（`main.js` の `SPARE`）
- 客ごとの性分（待てる長さ・食べる早さ・卓の汚しかた）は `data.js` の `TEMPER`。皿の位置は `world.js` の `SETY`、燭台とグラスは `CDL`・`GLS`、花は `main.js` の `FLW`
- オープニングの通しの曲は `bgm/opening.js`（`tools/bgm/real/opening.py`。場面の秒と組になっているので、物音（`scape.js`・`foley.py`）も一緒に焼いてある。`opening.js` の `CUT`〜`FIN` や `SHOT`（撮影台本）の秒を動かしたら曲も作り直す。CC0 の録音だけ）。景色は `tools/op/inside.py`（腐った実の内側）、からすは `tools/op/crow.py`（コンセントさんの `karasu.svg`）
- オープニングは `opening.js`。語りの文と出る秒は `SAY`、カメラの道すじは `K`。絵は `op_art.js`（`tools/op/pack.py` で「龍の世界」の刹那の奈落の絵から作る）。戸口のサタンの影は `tools/satan/satan.svg` から作る。窓の影絵は `tools/op/guests.py`（キール・ラプラス・カンデラは本人の絵から、鹿と羊の客は仮）。店の外観は仮。音は `opening.js` の `Scape`（音の作り方）と `SCORE`（鳴らす秒）。流れるのは初めて開いたときだけで（`jr3-op`）、「設定」から何度でも見られる
- せりふや地の文を足すときは `tools/text/STYLE.md` の決まりに合わせる。影の常連ごとの言いかたは `data.js` の `VOICE`

## 第一夜の案内と、店の強化の見た目
- 第一夜だけ、キールが手順を一つずつ教えます。文は `data.js` の `COACH`（仮のせりふ）。「遊び方」からもう一度見られます。
- 厨房の「キールと話す」で、つぎにやること・鍋の見張り・まちがえた皿を頼めます。せりふは `data.js` の `KEEL`（`hey` `next`）。
- 店の強化を買うと、店の中の物が増えます。置き場所は `main.js` の `gear()`。

## スヴァカ（動く絵の客）
- 絵はコンセント。`tools/suvaka/suvaka.svg` を約60個の部品に分け、`puppet.js` の骨で動かしています（呼吸、まばたき、視線、口、髪と外套の揺れ、六本の腕）。
- 絵を直したら：`suvaka.svg` を差し替えて `python3 build.py ../../suvaka.js`（Python と playwright、Pillow が要ります）。線の順番が変わったときは `parts.py` の番号も合わせます。
- せりふと決まりは `data.js` の `SUVA`（仮）。第三夜から、熱いうちに出してほしい客として来ます。

## 題字と、銀貨の使い道
- サタンの絵はコンセント。`tools/satan/satan.svg` を部品に分け、`puppet.js` の `SATAN_RIG` で動かしています。姿勢は `FEELS`、せりふとの対応は `READ` で変えられます。目の魔法陣は `parts.py` の `CIRCLE` で別に取り出し、虹彩の形で切り抜いて回しています（速さは `P.spin`、光は `gw`）。絵を直したら `python3 build.py satan.js` のあと `tools/pack/pack.py` を動かします。
- 題名のロゴはコンセント。`img/logo.svg`（紙の上）と `img/logo-dark.svg`（暗い画面）は、色と魔方陣の濃さだけを変えたものです。
- `data.js` の `SUPPLY`（一晩だけの支度）、`DECOR`（飾り）、`PORTRAIT`（常連の肖像）で、値段と文を直せます。

- `img/logo-ring.svg`（回る輪）と `img/logo-core.svg`（中身と文字）は、読み込み画面のために `logo-dark.svg` を分けたものです。
- 品書きにない作り方の皿は `data.js` の `ODD`。絵は `img/dish_x_*.webp`。

## デバッグ
題名のロゴを五回つづけて押すか、アドレスの終わりに `?debug` をつけると、題名の品書きに「デバッグ」が出ます。夜を選んで開けると、右上の「デバッグ」（または D キー）から客を呼べます。記録には残りません。
いらなくなったら `debug.js` と、`index.html` の `<script src="debug.js">` の行を消してください。

## 音楽と軽さ
- 曲はすべて自作です。譜面は `tools/bgm/theme.js`（店のテーマ）と `pieces.js`（舞踏会・サタン・キール・カンデラ・スヴァカ）、弾きかたは `inst.js`・`play.js`・`orch.js`。直したら `node tools/bgm/put.js` で `sound.js` に入ります。`node tools/bgm/bake.js 出力先 曲…` で wav に焼いて、音のぶつかりも点検できます
- 店のテーマは、夜をこすごとに楽器が一つずつ加わります（`bar.js` の `layer()` が番号、加わる順は `tools/bgm/real/theme.py` の `MIX`）
- 舞踏会の二曲と人物の曲は、録音された楽器で組んで mp3 にし、`bgm/*.js` に入れてあります。作りかたは `tools/bgm/real/`（`satan.py`＝サタン、`orch.py`＝ほか。素材を三つ取ってきて `SMP=置き場所` を指し、`score.js` → `orch.py`・`satan.py` → `pack.sh`）。音量は `sound.js` の `REAL`。読めないときだけ、`bakeTune` が計算の音で代わりに弾きます
- 常連の曲（`bgm/lap.js`・`sir.js`・`kara.js`・`beel.js`）は `tools/bgm/real/regulars.py` → `pack_reg.sh`。CC0 の録音だけ。曲がある常連は `main.js` の `TUNED`、音量は `sound.js` の `REAL`、曲名は `data.js` の `DISC`
- 楽器の録音は Sonatina Symphonic Orchestra（CC Sampling Plus 1.0。クレジットが要り、この作品そのもの以外の広告には使えません）と、VSCO 2 CE・VCSL（CC0）。**「忘れもののワルツ」だけは CC0 の録音だけで弾いているので、宣伝・広告にも使えます**（`theme.py` に sso の録音を足さないこと。チェレスタは sso の箱に入っているが、もとが CC0）
- 店のテーマも録音された楽器です。重ね（`bgm/theme_*.js`）を、夜ごとの混ぜぐあい（`tools/bgm/real/theme.py` の `MIX`）でゲームの中で一本にします。サタンの曲は `satan.py`（前の行進の版は `satan_march.py` に残してあります）
- 曲の名は `data.js` の `DISC`。人物の曲は `sound.scene("keel")` で流れはじめ、`sound.scene(null)` で店の曲へもどります。会話の場面（せりふ四つ以上）では `tale()` が自動でかけます
- 曲は `sound.js` の `bakeTune` が、開いたときに一曲ぶんまとめて作り、くり返し流します。演奏中は計算しません。
- 景色はカメラが止まっているあいだ間引いて描き、客と炎だけを毎こま重ねます（`world.js` の `draw`）。
- 部屋の切り替えの墨は `world.js` の `snap` と `ink`。長さは `ink.d`（秒）です。

## 店に掛けた絵（gallery.js）
どれも作者が亡くなって長くたち、著作権の切れた絵です。画像は Wikimedia Commons のものを切り抜き、色を店に合わせました。番号は `main.js` の額の番号です。店が開いてから読むので、なくても遊べます（そのときは顔のない肖像になります）。
- 1・12　ミヒャエル・パッハー「聖アウグスティヌスと悪魔」（File:Michael Pacher 004.jpg）
- 2・5・7・8・11　ギュスターヴ・ドレ『失楽園』の挿絵、1866年（File:Paradise Lost 6／12／3／9.jpg、File:GustaveDoreParadiseLostSatanProfile.jpg）
- 3・6　ピーテル・ブリューゲル（父）「反逆天使の墜落」部分、1562年（File:Pieter Bruegel the Elder - The Fall of the Rebel Angels (detail) - WGA03407.jpg）
- 4・9・10　マルティン・ショーンガウアー「聖アントニウスの誘惑」（File:Schongauer Anthony.jpg）
- カットインは `main.js` の `cutin(だれ, せりふ)`。絵は `img/cut_だれ.webp`（暗い顔）と `img/cut_だれ_eyes.webp`（光る目だけ）の二枚で、サタンのものは `tools/satan/cut.py` で作り直せます。サタンが客を止めるとき、一晩に一度だけ出ます
- `ogp.jpg` はリンクを貼ったときに出る絵。オープニングに出る店の外観を撮ったもの。登場人物は増えていくので、人物は並べない（`tools/ogp/` の `python3 ogp.py 3 39.6` → `python3 ogpc.py`）。置く場所を変えたら、`index.html` の og:url と og:image の住所も直す。
- `album.js` は、題名の画面から開く「物語を見返す」と「曲を聴く」。場面を足したら `scenes()`、曲を足したら `OST` に一行足す。見返しは記録の写しで流すので、選択を変えても記録は変わらない。
- 主人公の名前はパウィ。絵はコンセントさん（`tools/pawi/` → `pawi_art.js`、動きは `puppet.js` の `PAWI_RIG`）。出るのは、ひとりの場面（`solo.js`）だけ。ほかの人との会話では絵を出さない（画面はパウィの目線だから。吹き出しの横や、紙の中の顔も試してやめた）。
