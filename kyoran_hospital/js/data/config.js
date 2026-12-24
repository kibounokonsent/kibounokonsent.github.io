/* =========================================================
   狂乱病院 ARCHIVE — サイト設定
   ここを書き換えるだけで、タイトルやロゴを差し替えられます。
   ========================================================= */
const SITE = {
  title: '狂乱病院',
  subtitle: 'KYORAN HOSPITAL ARCHIVE',
  tagline: 'あなたは平常でいられるかな？',

  /* ── ロゴ画像 ───────────────────────────────
     ロゴが完成したら assets/images/logo/ に置いて、パスを書くだけ。
     空文字 '' のあいだは、文字のタイトルが表示されます。
       例) logo: 'assets/images/logo/logo.png',
     ヘッダー用に小さい版を分けたい場合は logoSmall も指定できます。 */
  logo: '',
  logoSmall: '',

  /* ── トップのロゴ（SVG・グリッチ／文字化け演出つき） ─────────
     assets/images/logo/logo.svg を差し替えるだけで、ロゴを入れ替えられます。
     SVGの中の id の付け方は logo.svg 冒頭のコメントを参照。
     空文字 '' にすると、従来の文字タイトル表示に戻ります。 */
  heroLogo: 'assets/images/logo/logo.svg',

  /* ── 演出 ──────────────────────────────────
     entryGate     : 初回アクセス時の「入院同意」画面（ネタバレモードの選択）
     sanityGauge   : 記事を開くたびに減る精神ゲージ（演出のみ）
     sanityLoss    : 記事1件あたりの減少量
     sanityDrain   : 記事を読んでいるあいだ、何秒ごとにいくつ減るか（止めるなら amount: 0）
     redactLoss    : 黒塗りを覗いたときの減少量
     corruption    : 精神ゲージが減ったときの文字化け・ノイズ・責める言葉
     zeroRot       : 精神ゲージ 0 のとき、古い記事の文字が壊れている割合（0〜1）
     destroy       : 精神ゲージ 0 のとき、古い記事を叩いて壊せる
     destroyHits   : 1件を壊すのに必要な回数
     jumpscare     : すべて壊したときのジャンプスケア（画像は jumpscareImages）
     sound         : 効果音（叩く音・扉・注射・悲鳴）。ブラウザ内で合成するので音声ファイルは不要
     soundVolume   : 音量（0〜1）。すべての音の全体音量
     ambient       : 環境音（蛍光灯の唸り・空調のサー音・院内の物音）。精神ゲージが減るほど不穏になる
     ambientVolume : 環境音だけの音量（0〜1）
     ecg           : 心電図モニターの「ピッ…ピッ…」。ゲージが減るほど速く・不規則に、0 では心停止音も
     whispers      : 背景にまれに浮かぶ囁き
     ── ここから下は js/core/horror.js の演出（ゲージが 60 を切ると始まる） ──
     hall          : 背景の廊下。ゲージが減るたびにオルドレンジが近づいてくる
     cctv          : トップの監視カメラ
     blackout      : 停電
     steps         : 近づいてくるときの足音と、画面の揺れ
     handprints    : 画面を内側から叩く、血の手形
     peek          : 手を止めていると、画面の端からオルドレンジが覗く
     falseText     : 読んでいる文が、一瞬だけ別の文に変わる
     phantomFloor  : 案内板に、存在しない階が増える
     tabTitle      : 別のタブを見ているあいだ、タブの名前が変わる */
  /* entryGate を false にしたときの初期モード：'safe'（ネタバレなし） / 'spoiler'（ネタバレあり） */
  defaultMode: 'safe',

  effects: {
    entryGate: true,
    sanityGauge: true,
    sanityLoss: 6,
    sanityDrain: { seconds: 15, amount: 1 },
    redactLoss: 3,
    corruption: true,
    zeroRot: 0.22,
    destroy: true,
    destroyHits: 7,
    jumpscare: true,
    sound: true,
    soundVolume: 0.7,
    ambient: true,
    ambientVolume: 0.6,
    ecg: true,
    whispers: true,
    hall: true,
    cctv: true,
    blackout: true,
    handprints: true,
    steps: true,
    peek: true,
    falseText: true,
    phantomFloor: true,
    tabTitle: true,
  },

  /* トップページを流れる「院内放送」。空の配列 [] にすると非表示 */
  notices: [
    '本日の面会時間は終了しました',
    '院内では医師の指示に従ってください',
    '地下への立ち入りは禁止されています',
    '退院の予定はありません',
  ],

  /* 精神ゲージが 30 未満になると、画面に一瞬チラつく言葉（0 で頻度・数が増える） */
  blameTexts: [
    'お前のせいだ', 'なんで助けなかった', '見捨てたくせに', 'お前が殺した',
    '全部お前が悪い', '嘘つき', 'どうして逃げた', '許さない',
    '役立たず', 'お前さえいなければ', 'こっちを見ろ', 'ぜんぶ おまえの',
  ],

  /* すべての記録を壊したときに画面いっぱいに現れる画像（ランダムで1枚）
     focus: [横, 縦] は「顔の位置」。0〜1 の割合（左上が 0,0）。ここに向かってズームします。
     'パス' だけ書いた場合は画像の中心にズーム。 */
  jumpscareImages: [
    { src: 'assets/images/oldrange/mantis.svg',    focus: [0.11, 0.12] },
    { src: 'assets/images/oldrange/centipede.svg', focus: [0.08, 0.24] },
  ],

  whisperTexts: [
    'たすけて', 'ここからだして', 'みている', 'つぎはあなた',
    'しんさつのじかんです', 'めだまをください', 'にげられない', 'わらって',
  ],

  /* 読んでいる文が、一瞬だけこれに変わる（ゲージ 30 未満） */
  falseTexts: [
    'おまえが読んでいるのを、ずっと見ている。', 'この先を読んではいけない。', 'うしろに、いる。',
    'もう何度も、ここへ来ているだろう。', 'あなたの病室は、用意できています。', '読むのをやめたら、来る。',
  ],
  /* 別のタブを見ているあいだの、タブの名前（ゲージ 60 未満） */
  tabTitles: ['うしろ', 'どこへ いくの', 'まだ みてるよ', 'もどってきて'],

  /* 院内案内図の階の色（上から順に。categories.js に color: '#…' と書くとそちらが優先） */
  floorColors: ['#3f6b66', '#8b6a33', '#8d1f1c', '#55704e', '#3f5a76', '#6d4c5e', '#3a2a2a'],

  /* 背景の廊下：左から順に、ゲージ 60以上／45〜59／30〜44／15〜29／1〜14／0 */
  hallImages: [0, 1, 2, 3, 4, 5].map((n) => `assets/images/scene/hall-${n}.webp`),

  /* 監視カメラ。images は左がふだん、右へ行くほど精神が低いときの映像（枚数は自由）。
     clip を書くと、精神が低いあいだだけ映像が流れる */
  cameras: [
    { name: '廊下',   images: ['assets/images/scene/cam-hall-0.webp'], clip: 'assets/images/scene/cam-hall.mp4' },
    { name: '手術室', images: ['assets/images/scene/cam-operating-0.webp', 'assets/images/scene/cam-operating-1.webp'] },
    { name: '非常口', images: ['assets/images/scene/cam-exit-0.webp', 'assets/images/scene/cam-exit-1.webp'] },
  ],

  /* モニターの下の一言。左から順に、ふだん／ゲージ 45〜59／30〜44／15〜29／1〜14／0 */
  cameraNotes: ['異常なし', '扉の奥に、赤い光。', '扉から、何か出てくる。', '廊下に、いる。', 'こちらに気づいている。', 'カメラの前に、いる。'],

  /* 画像のない記事に出す記録写真。左が cat の名前、右が下の placeholderFiles の名前。
     院内名簿（people）は対象外：人物は image を書くまで「写真なし」のまま */
  placeholders: {
    overview: 'ward', facility: 'door', system: 'monitor', glossary: 'ward', routes: 'exit',
  },
  placeholderFiles: {
    ward: 'assets/images/scene/photo-ward.webp', door: 'assets/images/scene/photo-door.webp', monitor: 'assets/images/scene/photo-monitor.webp',
    exit: 'assets/images/scene/exit-0.webp', operating: 'assets/images/scene/operating-0.webp',
  },
};
