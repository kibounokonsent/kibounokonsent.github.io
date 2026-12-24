/* =========================================================
   トルサ図書館：部品を組み合わせて作る表紙（cover.parts）と、表紙をつくる画面
   ---------------------------------------------------------
   books.json の本の cover に "parts" を書くと、部品を組み合わせた表紙になります。
   （"parts" がなければ、今までどおり template の表紙です）

   "cover": {
     "color": "#2f4a7a", "accent": "#e8c26a", "textColor": "", "plateColor": "",
     "title": "題名", "subtitle": "副題", "titleDirection": "horizontal",
     "emblem": "star",
     "parts": { "base": "leather", "scene": "none", "pattern": "diamonds", "sparkle": "stars",
                "spine": "banded", "frame": "double", "corners": "metal", "band": "none",
                "emblemBase": "circle", "emblemPos": "middle",
                "plate": "plate", "titleDeco": "none", "titlePos": "bottom",
                "clasp": "none", "bookmark": "none", "finish": "none" }
   }

   選べる名前は下の PARTS（いじりやすい場所）。URL の最後に ?covers を付けて開くと、
   「表紙をつくる」画面で部品を選んで、できた表紙の書き方をコピーできます。
   本の寄贈の間（donate.html）でも、この部品で表紙を作ります。
   ========================================================= */
window.TorsaCoverParts = (H) => {
  "use strict";
  const { emblemSVG, titleSVG, fitSize, mix, star4, f1, esc, rng } = H;
  const TAU = Math.PI * 2;

  // 部品の種類（名前: 画面に出す名前）
  const PARTS = {
    base:       { label: "地（素材）", opts: { plain: "無地", leather: "革", cloth: "布", linen: "麻", velvet: "ビロード", marble: "マーブル", wood: "木目", washi: "和紙", night: "夜空", metal: "金属板", parchment: "羊皮紙", gradient: "グラデーション", twilight: "夕暮れ", stone: "石", lacquer: "漆", goldleaf: "金箔", ice: "氷", suminagashi: "墨流し", patchwork: "つぎはぎ", stained: "ステンドグラス", crackle: "ひび", half: "半革装", comb: "くし目マーブル", brocade: "金襴", raden: "螺鈿", silk: "絹", watercolor: "水彩", repousse: "打ち出しの金", dawn: "朝焼け" } },
    scene:      { label: "背景の絵", opts: { none: "なし", mountains: "山なみ", forest: "森", sea: "海", castle: "お城", city: "街なみ", moonclouds: "月と雲", tower: "塔", flowers: "花畑", bamboo: "竹林", dunes: "砂丘", lonetree: "丘の一本木", aurora: "オーロラ", battlefield: "戦場", japanese: "和風（鳥居と富士）", western: "洋館", love: "LOVE", fantasy: "ファンタジー（浮島）", dragon: "ドラゴン", ryu: "龍", serpent: "蛇", spider: "蜘蛛の巣", rainbow: "虹", chinese: "中華風", sakuratree: "桜の木", constellation: "星座", undersea: "海の底", graveyard: "墓地とこうもり", magiccircle: "大きな魔法陣", gears: "歯車", space: "宇宙", lighthouse: "灯台", snowtown: "雪の町", whale: "空とぶくじら", nighttrain: "夜汽車", library: "書架の回廊", lanterns: "灯籠の夜", bigclock: "大時計", moonlake: "月の湖", volcano: "火の山", wisteria: "藤の花", curtain: "舞台の幕", rosewindow: "ばら窓" } },
    pattern:    { label: "地模様", opts: { none: "なし", dots: "水玉", diamonds: "菱", stripes: "しま", waves: "青海波", stars: "星", scales: "うろこ", checks: "市松", lattice: "格子", vines: "唐草", hexes: "亀甲", rays: "放射", hearts: "ハート", crosses: "十字", asanoha: "麻の葉", shippo: "七宝", clouds: "雲", zigzag: "山形", plaid: "チェック", florets: "小花", ripples: "波紋", bricks: "れんが", triangles: "鱗文", crescents: "三日月", damask: "ダマスク", peacock: "孔雀の羽" } },
    sparkle:    { label: "ちらし", opts: { none: "なし", stars: "星", glitter: "きらきら", petals: "花びら", sakura: "桜", bubbles: "泡", snow: "雪", rain: "雨", leaves: "木の葉", embers: "火の粉", moons: "月", hearts: "ハート", feathers: "羽根", notes: "音符", butterflies: "蝶", fireflies: "蛍", dust: "光の粒", sunago: "金砂子", shooting: "流れ星", bokeh: "玉ぼけ" } },
    spine:      { label: "背", opts: { none: "なし", plain: "背革", banded: "帯つき", gilt: "金の線", studs: "鋲", raised: "背バンド", stitched: "縫い目", wajitoji: "和綴じ", chain: "鎖", cloth: "布背", tooled: "金の背飾り" } },
    frame:      { label: "枠", opts: { none: "なし", single: "一本線", double: "二重線", triple: "三重線", rounded: "角丸", deco: "段々", gothic: "アーチ", dotted: "点線", rope: "縄", vine: "ツタ", filigree: "飾り枠", wave: "波線", zigzag: "ぎざぎざ", beads: "玉", chain: "鎖", greek: "雷文", thorns: "いばら", scallop: "花びら形", lace: "レース", notched: "切り欠き", nouveau: "アール・ヌーヴォー", baroque: "バロック", kasumi: "霞（和）", chinese: "中華", hearts: "ハート", stars: "星", flowers: "花", laurel: "月桂樹", runes: "ルーン文字", scales: "うろこ", serpent: "蛇", web: "蜘蛛の巣", film: "フィルム", stitch: "縫い目", stamp: "切手", brush: "筆", relief: "彫りの額", jewels: "宝石の枠", embroidery: "刺繍の花", arabesque: "細密の縁" } },
    corners:    { label: "角の飾り", opts: { none: "なし", metal: "金具", star: "星", leaf: "葉", round: "丸鋲", filigree: "渦", gem: "宝石", bracket: "かぎ", heart: "ハート", flower: "花", moon: "月", triangle: "三角", cross: "十字", fan: "扇", wing: "羽", knot: "結び", leather: "角革", jewelmount: "宝石の金具" } },
    band:       { label: "帯", opts: { none: "なし", top: "上", bottom: "下", both: "上下", middle: "まんなか", sash: "ななめ", vertical: "たて", cross: "十字", wave: "波", corner: "角", lines: "細い線", lace: "レース" } },
    emblemBase: { label: "紋章の台", opts: { none: "なし", circle: "丸", ring: "輪", diamond: "ひし形", shield: "盾", sunburst: "光", wreath: "葉の輪", window: "窓", hexagon: "六角", star: "星形", octagon: "八角", cartouche: "楕円の額", flower: "花形", gear: "歯車", magic: "魔法陣", crescent: "三日月", mandorla: "花形メダイヨン", cabochon: "大粒の宝石", halo: "やわらかな光" } },
    emblemPos:  { label: "紋章の位置", opts: { top: "上", middle: "まんなか", bottom: "下", none: "出さない" } },
    plate:      { label: "題名の札", opts: { none: "なし", plate: "金属の板", label: "紙のラベル", ribbon: "リボン", scroll: "巻物", tag: "荷札", slip: "題簽（和本）", banner: "旗", oval: "楕円", frame: "額縁", darkband: "黒い帯", emboss: "箔押し", card: "角切り", cloud: "雲形", arch: "アーチ", glass: "すりガラス", leather: "革のラベル", engraved: "彫金の板" } },
    titleDeco:  { label: "題名の飾り", opts: { none: "なし", lines: "線", dots: "点", flourish: "唐草", stars: "星", diamonds: "ひし", wave: "波", brackets: "かぎ" } },
    titlePos:   { label: "題名の位置", opts: { top: "上", middle: "まんなか", bottom: "下" } },
    clasp:      { label: "留め具", opts: { none: "なし", strap: "ベルト", lock: "錠前", ribbon: "リボン", seal: "封蝋", buckle: "バックル", chain: "鎖", button: "ボタンと紐", keyhole: "鍵穴", twostraps: "ベルト二本", cord: "こはぜ", goldclasp: "金の留め金" } },
    bookmark:   { label: "しおり", opts: { none: "なし", ribbon: "リボン", double: "二本", tassel: "房", charm: "飾りつき" } },
    finish:     { label: "仕上げ", opts: { none: "なし", gloss: "つや", worn: "使いこまれた", gilt: "金の縁", burnt: "焦げ", stains: "しみ", frost: "霜", shadow: "影", lamp: "灯り", pearl: "虹のつや" } }
  };
  // 表紙をつくる画面での並び（まとまりごと）
  const GROUPS = [
    ["地", ["base", "scene", "pattern", "sparkle"]],
    ["ふち", ["spine", "frame", "corners", "band"]],
    ["紋章", ["emblem", "emblemBase", "emblemPos"]],
    ["題名", ["plate", "titleDeco", "titlePos"]],
    ["小物と仕上げ", ["clasp", "bookmark", "finish"]]
  ];
  const DEFAULT = { base: "leather", scene: "none", pattern: "none", sparkle: "none", spine: "plain", frame: "double", corners: "metal", band: "none", emblemBase: "circle", emblemPos: "middle", plate: "plate", titleDeco: "none", titlePos: "bottom", clasp: "none", bookmark: "none", finish: "none" };

  /* ---------- 見本（ひと押しで、色・紋章・部品がまとめて入る。1行たすと見本がふえる） ---------- */
  const PRESETS = [
    { name: "魔導書", color: "#2a1c3e", accent: "#d8b05a", emblem: "eye", parts: { base: "leather", frame: "relief", corners: "jewelmount", emblemBase: "magic", plate: "engraved", spine: "tooled", clasp: "goldclasp", finish: "shadow" } },
    { name: "宝飾写本", color: "#5a1424", accent: "#e0b04c", emblem: "sun", parts: { base: "repousse", frame: "jewels", corners: "none", emblemBase: "cabochon", plate: "engraved", spine: "tooled", clasp: "goldclasp" } },
    { name: "半革の古書", color: "#2c4a52", accent: "#d6b26a", emblem: "none", parts: { base: "half", frame: "none", corners: "none", emblemPos: "none", plate: "leather", titlePos: "middle", spine: "raised", finish: "worn" } },
    { name: "くし目の見返し", color: "#23507a", accent: "#e2a65c", emblem: "none", parts: { base: "comb", frame: "none", corners: "leather", emblemPos: "none", plate: "label", titlePos: "middle", spine: "tooled" } },
    { name: "刺繍の祈祷書", color: "#4a1c3c", accent: "#e8c274", emblem: "rose", parts: { base: "velvet", frame: "embroidery", corners: "none", emblemBase: "halo", plate: "ribbon", spine: "cloth", clasp: "goldclasp" } },
    { name: "細密装飾", color: "#7a2626", accent: "#e2b860", emblem: "planet", parts: { base: "leather", frame: "arabesque", corners: "none", emblemBase: "mandorla", emblemPos: "middle", plate: "emboss", spine: "tooled" } },
    { name: "和綴じ", color: "#2e4660", accent: "#d8c48c", emblem: "none", titleDirection: "vertical", parts: { base: "washi", sparkle: "sunago", frame: "none", corners: "none", emblemPos: "none", plate: "slip", spine: "wajitoji" } },
    { name: "金襴の経本", color: "#5c1a34", accent: "#e6bc5c", emblem: "none", titleDirection: "vertical", parts: { base: "brocade", frame: "none", corners: "none", emblemPos: "none", plate: "slip", spine: "none", clasp: "cord" } },
    { name: "螺鈿の箱書", color: "#1a1626", accent: "#d8b86a", emblem: "none", parts: { base: "raden", frame: "none", corners: "none", emblemPos: "none", plate: "leather", titlePos: "bottom", spine: "plain", finish: "gloss" } },
    { name: "藤の歌集", color: "#6a4a9a", accent: "#f0dc9a", emblem: "none", parts: { base: "gradient", scene: "wisteria", frame: "none", corners: "none", emblemPos: "none", plate: "slip", spine: "none" } },
    { name: "月の湖", color: "#24407c", accent: "#f0d490", emblem: "none", parts: { base: "night", scene: "moonlake", frame: "none", corners: "none", emblemPos: "none", plate: "card", spine: "plain" } },
    { name: "空とぶくじら", color: "#2c4a94", accent: "#f2c890", emblem: "none", parts: { base: "night", scene: "whale", frame: "none", corners: "none", emblemPos: "none", plate: "none", titlePos: "bottom", spine: "cloth" } },
    { name: "夜汽車", color: "#1e2c60", accent: "#f0b860", emblem: "none", parts: { base: "night", scene: "nighttrain", frame: "none", corners: "none", emblemPos: "none", plate: "none", titlePos: "bottom", spine: "cloth" } },
    { name: "灯籠の夜", color: "#243056", accent: "#f4b45c", emblem: "none", parts: { base: "night", scene: "lanterns", frame: "none", corners: "none", emblemPos: "none", plate: "none", spine: "plain" } },
    { name: "書架の回廊", color: "#3e2836", accent: "#eebc68", emblem: "none", parts: { base: "wood", scene: "library", frame: "relief", corners: "none", emblemPos: "none", plate: "engraved", spine: "tooled" } },
    { name: "大時計", color: "#3a2c28", accent: "#d8a850", emblem: "none", parts: { base: "metal", scene: "bigclock", frame: "none", corners: "metal", emblemPos: "none", plate: "engraved", spine: "studs" } },
    { name: "ばら窓", color: "#26204a", accent: "#e4c070", emblem: "none", parts: { base: "stone", scene: "rosewindow", frame: "none", corners: "none", emblemPos: "none", plate: "leather", spine: "raised" } },
    { name: "火の山", color: "#4a1c2a", accent: "#f09a48", emblem: "none", parts: { base: "leather", scene: "volcano", frame: "none", corners: "metal", emblemPos: "none", plate: "leather", spine: "studs", finish: "burnt" } },
    { name: "舞台の幕", color: "#7a1a2c", accent: "#e8bc5c", emblem: "none", parts: { base: "velvet", scene: "curtain", frame: "none", corners: "none", emblemPos: "none", plate: "none", titlePos: "middle", sparkle: "dust", spine: "gilt" } },
    { name: "水彩の詩集", color: "#5a8cb8", accent: "#e8909c", emblem: "bird", parts: { base: "watercolor", frame: "none", corners: "none", emblemBase: "none", emblemPos: "middle", plate: "label", titlePos: "bottom", spine: "none" } },
    { name: "朝の手紙", color: "#4a5aa0", accent: "#f4c07a", emblem: "feather", parts: { base: "dawn", frame: "single", corners: "none", emblemBase: "halo", plate: "label", spine: "cloth", clasp: "seal" } },
    { name: "花の日記", color: "#b0607c", accent: "#f8dca4", emblem: "flower", parts: { base: "silk", pattern: "damask", frame: "scallop", corners: "heart", emblemBase: "wreath", plate: "ribbon", spine: "cloth", bookmark: "ribbon", finish: "pearl" } },
    { name: "孔雀の書", color: "#124a58", accent: "#dcb458", emblem: "butterfly", parts: { base: "silk", pattern: "peacock", frame: "nouveau", corners: "none", emblemBase: "mandorla", plate: "engraved", spine: "tooled" } },
    { name: "星の観測帳", color: "#1c2450", accent: "#e8cc84", emblem: "compass", parts: { base: "night", sparkle: "shooting", frame: "notched", corners: "star", emblemBase: "halo", plate: "card", spine: "gilt" } }
  ];

  /* ---------- 増やした紋章（index.html の紋章に足して使える） ---------- */
  const EXTRA_EMB_JP = { rose: "ばら", sakura: "桜", clover: "クローバー", tree: "木", bird: "鳥", cat: "ねこ", rabbit: "うさぎ", fish: "魚", wing: "つばさ", book: "本", castle: "城", lantern: "ランタン", compass: "羅針盤", gear: "歯車", note: "音符", chalice: "杯", shell: "貝", wave: "波", mountain: "山", planet: "惑星" };
  function emblemExtra(kind, cx, cy, R, col, hi) {
    const st = `fill="${col}"`;
    const P = (x, y) => `${f1(cx + x * R)} ${f1(cy + y * R)}`;
    switch (kind) {
      case "rose": { // 外から内へ、花びらを重ねる
        const ring = (n, d, w, l, a0, o) => { let p = ""; for (let i = 0; i < n; i++) { const t = `transform="rotate(${f1(a0 + i * 360 / n)} ${f1(cx)} ${f1(cy - R * .12)})"`; p += `<ellipse cx="${f1(cx)}" cy="${f1(cy - R * (.12 + d))}" rx="${f1(R * w)}" ry="${f1(R * l)}" fill="${col}" ${t}/><path d="M${f1(cx - R * w * .8)} ${f1(cy - R * (.12 + d) - R * l * .45)}Q${f1(cx)} ${f1(cy - R * (.12 + d) - R * l * 1.35)} ${f1(cx + R * w * .8)} ${f1(cy - R * (.12 + d) - R * l * .45)}Q${f1(cx)} ${f1(cy - R * (.12 + d) - R * l * .75)} ${f1(cx - R * w * .8)} ${f1(cy - R * (.12 + d) - R * l * .45)}Z" fill="${hi}" opacity="${o}" ${t}/>`; } return p; };
        return `<path d="M${P(-.2, .5)}Q${P(-.95, .4)} ${P(-1.05, .98)}Q${P(-.4, 1.1)} ${P(-.2, .5)}ZM${P(.2, .5)}Q${P(.95, .4)} ${P(1.05, .98)}Q${P(.4, 1.1)} ${P(.2, .5)}Z" fill="${col}"/>` + ring(5, .44, .42, .36, 0, .55) + ring(5, .27, .3, .26, 36, .7) + ring(3, .12, .19, .17, 10, .9) + `<circle cx="${f1(cx)}" cy="${f1(cy - R * .12)}" r="${f1(R * .08)}" fill="${hi}"/>`;
      }
      case "sakura": { let p = ""; for (let i = 0; i < 5; i++) p += `<path d="M${cx} ${cy}C${P(-.5, -.35)} ${P(-.42, -.95)} ${P(-.13, -1)}L${P(0, -.84)}L${P(.13, -1)}C${P(.42, -.95)} ${P(.5, -.35)} ${cx} ${cy}Z" transform="rotate(${i * 72} ${cx} ${cy})" ${st}/>`; return p + `<circle cx="${cx}" cy="${cy}" r="${f1(R * .16)}" fill="${hi}"/>`; }
      case "clover": return [[0, -.45], [.45, 0], [0, .45], [-.45, 0]].map(([x, y]) => `<circle cx="${f1(cx + x * R)}" cy="${f1(cy + y * R - R * .1)}" r="${f1(R * .4)}" ${st}/>`).join("") + `<path d="M${P(0, .1)}Q${P(.15, .7)} ${P(.45, 1)}" stroke="${col}" stroke-width="${f1(R * .12)}" fill="none" stroke-linecap="round"/><circle cx="${cx}" cy="${f1(cy - R * .1)}" r="${f1(R * .12)}" fill="${hi}"/>`;
      case "tree": return `<path d="M${P(-.12, 1)}L${P(-.08, .3)}L${P(.08, .3)}L${P(.12, 1)}Z" ${st}/><circle cx="${cx}" cy="${f1(cy - R * .35)}" r="${f1(R * .55)}" ${st}/><circle cx="${f1(cx - R * .45)}" cy="${f1(cy - R * .05)}" r="${f1(R * .4)}" ${st}/><circle cx="${f1(cx + R * .45)}" cy="${f1(cy - R * .05)}" r="${f1(R * .4)}" ${st}/><circle cx="${f1(cx - R * .15)}" cy="${f1(cy - R * .5)}" r="${f1(R * .12)}" fill="${hi}"/>`;
      case "bird": return `<path d="M${P(-1, -.75)}Q${P(-.35, -.8)} ${P(-.02, -.1)}Q${P(.2, -.32)} ${P(.45, -.3)}Q${P(.62, -.3)} ${P(.7, -.16)}L${P(1, -.06)}L${P(.7, .02)}Q${P(.6, .42)} ${P(.1, .5)}L${P(-.62, .95)}L${P(-.5, .55)}L${P(-.95, .55)}Q${P(-.5, .35)} ${P(-.25, .08)}Q${P(-.85, -.2)} ${P(-1, -.75)}Z" ${st}/><path d="M${P(-.8, -.62)}Q${P(-.3, -.5)} ${P(.12, .12)}Q${P(-.45, .02)} ${P(-.8, -.62)}Z" fill="${hi}" opacity=".55"/><circle cx="${f1(cx + R * .5)}" cy="${f1(cy - R * .14)}" r="${f1(R * .06)}" fill="${hi}"/>`;
      case "cat": return `<path d="M${P(-.72, -.25)}L${P(-.62, -.95)}L${P(-.2, -.55)}L${P(.2, -.55)}L${P(.62, -.95)}L${P(.72, -.25)}C${P(.85, .45)} ${P(.45, .82)} ${P(0, .82)}C${P(-.45, .82)} ${P(-.85, .45)} ${P(-.72, -.25)}Z" ${st}/><ellipse cx="${f1(cx - R * .3)}" cy="${f1(cy + R * .05)}" rx="${f1(R * .11)}" ry="${f1(R * .16)}" fill="${hi}"/><ellipse cx="${f1(cx + R * .3)}" cy="${f1(cy + R * .05)}" rx="${f1(R * .11)}" ry="${f1(R * .16)}" fill="${hi}"/><path d="M${P(-.1, .32)}L${P(0, .4)}L${P(.1, .32)}M${P(-.25, .45)}L${P(-.9, .35)}M${P(-.25, .52)}L${P(-.88, .6)}M${P(.25, .45)}L${P(.9, .35)}M${P(.25, .52)}L${P(.88, .6)}" stroke="${hi}" stroke-width="${f1(R * .05)}" fill="none" stroke-linecap="round"/>`;
      case "rabbit": return `<ellipse cx="${f1(cx - R * .25)}" cy="${f1(cy - R * .5)}" rx="${f1(R * .17)}" ry="${f1(R * .5)}" transform="rotate(-10 ${f1(cx - R * .25)} ${f1(cy - R * .5)})" ${st}/><ellipse cx="${f1(cx + R * .25)}" cy="${f1(cy - R * .5)}" rx="${f1(R * .17)}" ry="${f1(R * .5)}" transform="rotate(10 ${f1(cx + R * .25)} ${f1(cy - R * .5)})" ${st}/><ellipse cx="${cx}" cy="${f1(cy + R * .35)}" rx="${f1(R * .62)}" ry="${f1(R * .55)}" ${st}/><circle cx="${f1(cx - R * .22)}" cy="${f1(cy + R * .28)}" r="${f1(R * .08)}" fill="${hi}"/><circle cx="${f1(cx + R * .22)}" cy="${f1(cy + R * .28)}" r="${f1(R * .08)}" fill="${hi}"/><ellipse cx="${f1(cx - R * .25)}" cy="${f1(cy - R * .5)}" rx="${f1(R * .06)}" ry="${f1(R * .3)}" fill="${hi}" opacity=".6"/><ellipse cx="${f1(cx + R * .25)}" cy="${f1(cy - R * .5)}" rx="${f1(R * .06)}" ry="${f1(R * .3)}" fill="${hi}" opacity=".6"/>`;
      case "fish": return `<path d="M${P(-.75, 0)}C${P(-.4, -.6)} ${P(.35, -.6)} ${P(.6, 0)}C${P(.35, .6)} ${P(-.4, .6)} ${P(-.75, 0)}ZM${P(.5, 0)}L${P(1, -.45)}V${f1(cy + .45 * R)}Z" ${st}/><circle cx="${f1(cx - R * .4)}" cy="${f1(cy - R * .08)}" r="${f1(R * .09)}" fill="${hi}"/><path d="M${P(-.15, -.3)}Q${P(0, 0)} ${P(-.15, .3)}M${P(.1, -.3)}Q${P(.25, 0)} ${P(.1, .3)}" stroke="${hi}" stroke-width="${f1(R * .05)}" fill="none"/>`;
      case "wing": { let p = ""; for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { const a = (-14 + i * 17 + j * 5) * Math.PI / 180, l = R * (1.75 - j * .42 - i * .13), ox = cx - R * .85 + i * R * .05, oy = cy - R * .5 + i * R * .13 + j * R * .05, ex = ox + Math.cos(a) * l, ey = oy + Math.sin(a) * l, w = R * .15; p += `<path d="M${f1(ox)} ${f1(oy)}Q${f1((ox + ex) / 2 + Math.sin(a) * w * 2)} ${f1((oy + ey) / 2 - Math.cos(a) * w * 2)} ${f1(ex)} ${f1(ey)}Q${f1((ox + ex) / 2 - Math.sin(a) * w)} ${f1((oy + ey) / 2 + Math.cos(a) * w)} ${f1(ox)} ${f1(oy)}Z" ${j === 1 ? `fill="${hi}" opacity=".5"` : st}/>`; } return p + `<path d="M${P(-1, -.2)}Q${P(-1.05, -.75)} ${P(-.5, -.8)}Q${P(.1, -.78)} ${P(.5, -.55)}Q${P(-.1, -.5)} ${P(-.5, -.3)}Q${P(-.75, -.1)} ${P(-.6, .3)}Q${P(-.95, .1)} ${P(-1, -.2)}Z" ${st}/>`; }
      case "book": return `<path d="M${P(0, -.55)}C${P(-.35, -.8)} ${P(-.7, -.75)} ${P(-.95, -.6)}V${f1(cy + .7 * R)}C${P(-.7, .55).split(" ")[0]} ${f1(cy + .55 * R)} ${P(-.35, .6)} ${P(0, .8)}C${P(.35, .6)} ${P(.7, .55)} ${P(.95, .7)}V${f1(cy - .6 * R)}C${P(.7, -.75)} ${P(.35, -.8)} ${P(0, -.55)}Z" ${st}/><path d="M${P(0, -.55)}V${f1(cy + .8 * R)}M${P(-.75, -.3)}Q${P(-.4, -.45)} ${P(-.15, -.25)}M${P(-.75, 0)}Q${P(-.4, -.15)} ${P(-.15, .05)}M${P(.15, -.25)}Q${P(.4, -.45)} ${P(.75, -.3)}M${P(.15, .05)}Q${P(.4, -.15)} ${P(.75, 0)}" stroke="${hi}" stroke-width="${f1(R * .05)}" fill="none" stroke-linecap="round"/>`;
      case "castle": return `<path d="M${P(-.95, .9)}V${f1(cy - .35 * R)}H${P(-.85, 0).split(" ")[0]}V${f1(cy - .5 * R)}H${P(-.75, 0).split(" ")[0]}V${f1(cy - .35 * R)}H${P(-.6, 0).split(" ")[0]}V${f1(cy - .5 * R)}H${P(-.5, 0).split(" ")[0]}V${f1(cy - .35 * R)}H${P(-.25, 0).split(" ")[0]}V${f1(cy - .75 * R)}L${P(0, -1.05)}L${P(.25, -.75)}V${f1(cy - .35 * R)}H${P(.5, 0).split(" ")[0]}V${f1(cy - .5 * R)}H${P(.6, 0).split(" ")[0]}V${f1(cy - .35 * R)}H${P(.75, 0).split(" ")[0]}V${f1(cy - .5 * R)}H${P(.85, 0).split(" ")[0]}V${f1(cy - .35 * R)}H${P(.95, 0).split(" ")[0]}V${f1(cy + .9 * R)}Z" ${st}/><path d="M${P(-.2, .9)}V${f1(cy + .45 * R)}A${f1(R * .2)} ${f1(R * .2)} 0 0 1 ${P(.2, .45)}V${f1(cy + .9 * R)}Z" fill="${hi}"/><rect x="${f1(cx - R * .07)}" y="${f1(cy - R * .45)}" width="${f1(R * .14)}" height="${f1(R * .25)}" rx="${f1(R * .07)}" fill="${hi}"/>`;
      case "lantern": return `<path d="M${P(-.25, -.95)}H${P(.25, 0).split(" ")[0]}L${P(.45, -.7)}H${P(-.45, 0).split(" ")[0]}Z" ${st}/><rect x="${f1(cx - R * .55)}" y="${f1(cy - R * .7)}" width="${f1(R * 1.1)}" height="${f1(R * 1.35)}" rx="${f1(R * .2)}" ${st}/><path d="M${P(-.45, .65)}L${P(-.3, .9)}H${P(.3, 0).split(" ")[0]}L${P(.45, .65)}Z" ${st}/><path d="M${P(0, -.4)}C${P(.28, -.05)} ${P(.22, .35)} ${P(0, .4)}C${P(-.22, .35)} ${P(-.28, -.05)} ${P(0, -.4)}Z" fill="${hi}"/><path d="M${P(-.2, -.7)}V${f1(cy + .65 * R)}M${P(.2, -.7)}V${f1(cy + .65 * R)}" stroke="${col}" stroke-width="${f1(R * .06)}" opacity=".7"/>`;
      case "compass": return `<circle cx="${cx}" cy="${cy}" r="${f1(R * .95)}" fill="none" stroke="${col}" stroke-width="${f1(R * .12)}"/><path d="${star4(cx, cy, R * .85)}" ${st}/><path d="M${P(0, -.85)}L${P(.14, 0)}L${P(0, 0)}Z" fill="${hi}"/><path d="${star4(cx, cy, R * .45)}" fill="${col}" transform="rotate(45 ${cx} ${cy})"/><circle cx="${cx}" cy="${cy}" r="${f1(R * .1)}" fill="${hi}"/>`;
      case "gear": { let p = ""; const n = 10, s = TAU / n; for (let i = 0; i < n; i++) { const a0 = i * s; [[a0, .78], [a0 + s * .12, 1], [a0 + s * .42, 1], [a0 + s * .54, .78]].forEach(([a, rr], k) => { p += (i || k ? "L" : "M") + f1(cx + Math.cos(a) * rr * R) + " " + f1(cy + Math.sin(a) * rr * R); }); } return `<path d="${p}Z" ${st}/><circle cx="${cx}" cy="${cy}" r="${f1(R * .4)}" fill="none" stroke="${hi}" stroke-width="${f1(R * .08)}"/><circle cx="${cx}" cy="${cy}" r="${f1(R * .15)}" fill="${hi}"/>`; }
      case "note": return `<ellipse cx="${f1(cx - R * .5)}" cy="${f1(cy + R * .6)}" rx="${f1(R * .3)}" ry="${f1(R * .22)}" transform="rotate(-20 ${f1(cx - R * .5)} ${f1(cy + R * .6)})" ${st}/><ellipse cx="${f1(cx + R * .5)}" cy="${f1(cy + R * .4)}" rx="${f1(R * .3)}" ry="${f1(R * .22)}" transform="rotate(-20 ${f1(cx + R * .5)} ${f1(cy + R * .4)})" ${st}/><path d="M${P(-.24, .55)}V${f1(cy - .7 * R)}L${P(.76, -.9)}V${f1(cy + .35 * R)}" fill="none" stroke="${col}" stroke-width="${f1(R * .1)}" stroke-linejoin="round"/><path d="M${P(-.24, -.7)}L${P(.76, -.9)}V${f1(cy - .65 * R)}L${P(-.24, -.45)}Z" fill="${col}"/>`;
      case "chalice": return `<path d="M${P(-.7, -.9)}H${P(.7, 0).split(" ")[0]}C${P(.7, -.1)} ${P(.35, .15)} ${P(.1, .2)}V${f1(cy + .65 * R)}L${P(.5, .95)}H${P(-.5, 0).split(" ")[0]}L${P(-.1, .65)}V${f1(cy + .2 * R)}C${P(-.35, .15)} ${P(-.7, -.1)} ${P(-.7, -.9)}Z" ${st}/><path d="M${P(-.5, -.6)}Q${P(0, -.5)} ${P(.5, -.6)}" stroke="${hi}" stroke-width="${f1(R * .06)}" fill="none"/><circle cx="${cx}" cy="${f1(cy - R * .3)}" r="${f1(R * .12)}" fill="${hi}"/>`;
      case "shell": { let ribs = ""; for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * .127); ribs += `M${P(0, .75)}L${f1(cx + Math.cos(a) * R * .95)} ${f1(cy + .75 * R + Math.sin(a) * R * 1.55)}`; } return `<path d="M${P(0, .75)}L${P(-.95, -.1)}C${P(-.8, -.95)} ${P(.8, -.95)} ${P(.95, -.1)}Z" ${st}/><path d="${ribs}" stroke="${hi}" stroke-width="${f1(R * .05)}" opacity=".85"/><path d="M${P(-.3, .55)}L${P(-.45, .95)}H${P(.45, 0).split(" ")[0]}L${P(.3, .55)}Z" ${st}/>`; }
      case "wave": return `<path d="M${P(-1, .85)}C${P(-.9, .1)} ${P(-.4, -.75)} ${P(.25, -.8)}C${P(.8, -.8)} ${P(1, -.35)} ${P(.85, -.05)}C${P(.7, -.4)} ${P(.35, -.45)} ${P(.15, -.2)}C${P(.4, -.15)} ${P(.45, .15)} ${P(.25, .3)}C${P(.6, .4)} ${P(.85, .55)} ${P(1, .85)}Z" ${st}/><path d="M${P(-.6, .6)}Q${P(-.4, -.2)} ${P(.15, -.55)}" stroke="${hi}" stroke-width="${f1(R * .07)}" fill="none" stroke-linecap="round"/>`;
      case "mountain": return `<path d="M${P(-1, .8)}L${P(-.35, -.75)}L${P(0, -.05)}L${P(.35, -.45)}L${P(1, .8)}Z" ${st}/><path d="M${P(-.35, -.75)}L${P(-.55, -.28)}L${P(-.38, -.38)}L${P(-.25, -.25)}L${P(-.15, -.4)}ZM${P(.35, -.45)}L${P(.22, -.15)}L${P(.35, -.2)}L${P(.48, -.12)}Z" fill="${hi}"/>`;
      case "planet": return `<path d="M${P(-1, .1)}A${f1(R)} ${f1(R * .32)} -15 0 1 ${P(1, -.1)}" fill="none" stroke="${col}" stroke-width="${f1(R * .1)}"/><circle cx="${cx}" cy="${cy}" r="${f1(R * .6)}" ${st}/><path d="M${P(-1, .1)}A${f1(R)} ${f1(R * .32)} -15 0 0 ${P(1, -.1)}" fill="none" stroke="${col}" stroke-width="${f1(R * .1)}"/><path d="M${P(-.95, .08)}A${f1(R)} ${f1(R * .32)} -15 0 0 ${P(.95, -.08)}" fill="none" stroke="${hi}" stroke-width="${f1(R * .03)}"/><circle cx="${f1(cx - R * .2)}" cy="${f1(cy - R * .25)}" r="${f1(R * .12)}" fill="${hi}" opacity=".7"/>`;
    }
    return "";
  }
  const emb = (kind, cx, cy, R, col, hi) => emblemExtra(kind, cx, cy, R, col, hi) || emblemSVG(kind, cx, cy, R, col, hi);

  // 三日月の形（円から、ずらした円をくり抜く）
  function crescentPath(cx, cy, R, kx = .42, ky = -.18, k2 = .82) {
    const ox = cx + R * kx, oy = cy + R * ky, r2 = R * k2, dx = ox - cx, dy = oy - cy, dd = Math.hypot(dx, dy);
    const a = (R * R - r2 * r2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, R * R - a * a));
    const mx = cx + a * dx / dd, my = cy + a * dy / dd, p1 = [mx + h * dy / dd, my - h * dx / dd], p2 = [mx - h * dy / dd, my + h * dx / dd];
    return `M${f1(p1[0])} ${f1(p1[1])}A${f1(R)} ${f1(R)} 0 1 0 ${f1(p2[0])} ${f1(p2[1])}A${f1(r2)} ${f1(r2)} 0 1 1 ${f1(p1[0])} ${f1(p1[1])}Z`;
  }
  const poly = (cx, cy, n, R, rot = -Math.PI / 2, R2) => { let p = ""; const m = R2 ? n * 2 : n; for (let i = 0; i < m; i++) { const a = rot + i * TAU / m, rr = R2 && i % 2 ? R2 : R; p += (i ? "L" : "M") + f1(cx + Math.cos(a) * rr) + " " + f1(cy + Math.sin(a) * rr); } return p + "Z"; };

  // 渦をまく雲（龍の背景など）
  const cloudSwirls = (r, pts, col, o) => pts.map(([x, y]) => `<g fill="none" stroke="${col}" stroke-width="2" opacity="${o}" stroke-linecap="round"><path d="M${x - 30} ${y + 8}C${x - 30} ${y - 8} ${x - 10} ${y - 14} ${x} ${y - 4}C${x + 4} ${y - 16} ${x + 26} ${y - 14} ${x + 26} ${y}C${x + 36} ${y - 2} ${x + 40} ${y + 8} ${x + 34} ${y + 10}H${x - 30}"/><path d="M${x - 4} ${y + 2}c0-6 8-6 8-1c0 3-4 4-5 2"/><path d="M${x - 40} ${y + 16}H${x + 22}"/></g>`).join("");
  const X0 = 26, CX = 163, W = 274;
  const Y = { top: 82, middle: 196, bottom: 318 };
  const FR = { x: 44, y: 18, w: 238, h: 364 };
  // 枠の四辺にそって点を並べる（内向きの向き nx, ny つき）
  function perimPts(ins, step) {
    const x0 = FR.x + ins, y0 = FR.y + ins, x1 = FR.x + FR.w - ins, y1 = FR.y + FR.h - ins, pts = [];
    const seg = (ax, ay, bx, by, nx, ny) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step)); for (let i = 0; i < n; i++) { const t = i / n; pts.push([ax + (bx - ax) * t, ay + (by - ay) * t, nx, ny]); } };
    seg(x0, y0, x1, y0, 0, 1); seg(x1, y0, x1, y1, -1, 0); seg(x1, y1, x0, y1, 0, -1); seg(x0, y1, x0, y0, 1, 0);
    return pts;
  }

  /* ---------- 文字の読みやすさ ----------
     下地の色と近すぎる文字の色を、読めるところまで明るく（または暗く）する。もともと読める色は、そのまま使う */
  const lum = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(mix(h, h, 0)); if (!m) return null; const v = [0, 2, 4].map((i) => { const n = parseInt(m[1].slice(i, i + 2), 16) / 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); }); return v[0] * .2126 + v[1] * .7152 + v[2] * .0722; };
  const contrast = (a, b) => { const A = lum(a), B = lum(b); return A == null || B == null ? 21 : (Math.max(A, B) + .05) / (Math.min(A, B) + .05); };
  function readable(col, bg, min = 4.5) {
    if (contrast(col, bg) >= min) return col;
    const to = contrast("#ffffff", bg) > contrast("#120c08", bg) ? "#ffffff" : "#120c08";
    for (let t = .15; t < 1; t += .1) { const c = mix(col, to, t); if (contrast(c, bg) >= min) return c; }
    return to;
  }

  function render(book, c, id) {
    const P = { ...DEFAULT, ...(c.parts || {}) };
    const base = c.color || "#3a3a6a", acc = c.accent || "#d6b062", ink = c.textColor || acc, plateCol = c.plateColor || "";
    const T = c.title || String(book.title || "").replace(/^仮題・/, ""), sub = c.subtitle || "", em = c.emblem || "star", vert = c.titleDirection === "vertical";
    const r = rng([...String(book.id || T)].reduce((a, ch) => a + ch.charCodeAt(0), 7));
    const plateFill = `url(#${id}mp)`; // 題名をのせる金属の板（文字の下が暗くならないように、むらをおさえた色）
    const metal = `url(#${id}m)`, hi = "#fff8e2", dark = mix(base, "#000", .45), light = mix(base, "#fff", .25), sil = mix(base, "#000", .55);
    let d = `<linearGradient id="${id}mp" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${mix(acc, "#fff", .42)}"/><stop offset=".3" stop-color="${mix(acc, "#fff", .1)}"/><stop offset=".62" stop-color="${acc}"/><stop offset="1" stop-color="${mix(acc, "#000", .14)}"/></linearGradient>`, g = "";
    const baseG = `url(#${id}bg)`; d += `<linearGradient id="${id}bg" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${mix(base, "#fff", .16)}"/><stop offset=".42" stop-color="${base}"/><stop offset="1" stop-color="${mix(base, "#04040e", .38)}"/></linearGradient>`;
    const rect = (fill, extra = "") => `<rect width="300" height="400" rx="6" fill="${fill}" ${extra}/>`;
    // グラデーションを作って、塗りの名前を返す（stops は [位置, 色, すけ具合]）
    let gn = 0;
    const stp = (a) => a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op == null ? "" : ` stop-opacity="${op}"`}/>`).join("");
    const lg = (a, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const n = id + "g" + gn++; d += `<linearGradient id="${n}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stp(a)}</linearGradient>`; return `url(#${n})`; };
    const rg = (a, cx = .5, cy = .5, rr = .5) => { const n = id + "g" + gn++; d += `<radialGradient id="${n}" cx="${cx}" cy="${cy}" r="${rr}">${stp(a)}</radialGradient>`; return `url(#${n})`; };
    const el = (x, y, rx, ry, f, e = "") => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}" ${e}/>`;
    const pa = (p, f, e = "") => `<path d="${p}" fill="${f}" ${e}/>`;
    const area = (f, e = "") => `<rect x="${X0}" width="${W}" height="400" fill="${f}" ${e}/>`;
    const glow = (c, o = .6) => rg([[0, c, o], [.45, c, o * .4], [1, c, 0]]);
    const gold = () => lg([[0, mix(acc, "#fff", .6)], [.35, acc], [.7, mix(acc, "#2a1406", .38)], [1, mix(acc, "#fff", .25)]], 0, 0, 1, 1);
    const gemF = (c) => rg([[0, mix(c, "#fff", .75)], [.3, mix(c, "#fff", .2)], [.75, c], [1, mix(c, "#000", .6)]], .36, .3, .75);
    d += `<linearGradient id="${id}au" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="400">${[0, .14, .3, .46, .62, .8, 1].map((o, i) => `<stop offset="${o}" stop-color="${[mix(acc, "#fff", .3), acc, mix(acc, "#fff", .5), mix(acc, "#2a1406", .22), mix(acc, "#fff", .35), acc, mix(acc, "#2a1406", .25)][i]}"/>`).join("")}</linearGradient><linearGradient id="${id}pp" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#f3ead2"/><stop offset="1" stop-color="#dccba6"/></linearGradient>`;
    const auL = `url(#${id}au)`, paper = `url(#${id}pp)`;
    // k 文字目からあとに描いたものを、箔のグラデーションにして、下にうすい影を敷く（枠線のかわりに、光と影で形を見せる）
    const lift = (k, sx = .9, sy = 1.6, o = .32, max = 16000) => { let q = g.slice(k); if (!q) return; q = q.split(`"${acc}"`).join(`"${auL}"`); const sh = q.length < max ? `<g transform="translate(${sx} ${sy})" opacity="${o}">${q.replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#000"').replace(/<text[\s\S]*?<\/text>/g, "")}</g>` : ""; g = g.slice(0, k) + sh + q; };
    const GEMS = ["#b3122f", "#1c4fa8", "#147a52", "#7a2f9a"];

    /* ---------- 地 ---------- */
    switch (P.base) {
      case "half": { // 背と角だけ革、ひらはマーブル紙（半革装）
        const cs = [mix(base, "#fff", .22), base, mix(base, acc, .45), mix(base, "#000", .35)];
        g += rect(baseG);
        for (let i = 0; i < 46; i++) { const x = X0 + r() * W, y = r() * 400, s = 14 + r() * 30, c = cs[Math.floor(r() * 4)]; g += pa(`M${f1(x - s)} ${f1(y)}Q${f1(x - s * .4)} ${f1(y - s * .9)} ${f1(x + s * .3)} ${f1(y - s * .5)}T${f1(x + s)} ${f1(y + s * .2)}Q${f1(x + s * .2)} ${f1(y + s * .8)} ${f1(x - s)} ${f1(y)}Z`, c, `opacity="${f1(.35 + r() * .4)}"`); }
        const lt = lg([[0, mix(base, "#5a2c18", .6)], [.5, mix(base, "#3a1a0e", .7)], [1, mix(base, "#1c0c06", .8)]], 0, 0, 1, 1), au = gold();
        g += `<rect x="26" width="46" height="400" fill="${lt}"/><rect x="72" width="2.6" height="400" fill="${au}"/>` + pa("M228 0H300V72Z", lt) + pa("M224.500 0H228L300 72V75.500Z", au) + pa("M300 328V400H228Z", lt) + pa("M300 324.500V328L228 400H224.500Z", au);
        break;
      }
      case "comb": { // くしで引いたマーブル紙
        const cs = [mix(base, "#fff", .5), base, mix(acc, "#fff", .15), mix(base, "#000", .4), mix(base, acc, .5)];
        g += rect(cs[3]);
        for (let y = -20, i = 0; y < 440; y += 13, i++) { let p = `M${X0} ${y}`; for (let x = X0; x < 300; x += 23) p += `Q${x + 4} ${y + 26} ${x + 11.5} ${y + 28}Q${x + 19} ${y + 26} ${x + 23} ${y}`; p += `V${y + 11}`; for (let x = 302; x > X0 + 3; x -= 23) p += `Q${x - 4} ${y + 33} ${x - 11.5} ${y + 35}Q${x - 19} ${y + 33} ${x - 23} ${y + 11}`; g += pa(p + "Z", cs[i % 5], `opacity=".9"`); }
        g += area(lg([[0, "#fff", .16], [.4, "#fff", 0], [1, "#000", .3]], 0, 0, 1, 1)); break;
      }
      case "brocade": { // 金襴（金の糸で文様を織り出した布）
        g += rect(lg([[0, mix(base, "#fff", .16)], [.5, base], [1, mix(base, "#000", .42)]], 0, 0, 1, 1));
        const au = lg([[0, mix(acc, "#fff", .5)], [.5, acc], [1, mix(acc, "#3a1c08", .4)]], 0, 0, 1, 1);
        const fl = (x, y, s) => { let o = ""; for (let k = 0; k < 8; k++) o += `<ellipse cx="${x}" cy="${f1(y - s * .62)}" rx="${f1(s * .2)}" ry="${f1(s * .38)}" transform="rotate(${k * 45} ${x} ${y})"/>`; return o + `<circle cx="${x}" cy="${y}" r="${f1(s * .16)}"/>`; };
        let o = ""; for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { const x = 40 + i * 50 + (j % 2) * 25, y = 20 + j * 52; if (x > 312) continue; o += fl(x, y, 16) + `<path d="M${x - 25} ${y - 9}Q${x - 19} ${y} ${x - 25} ${y + 9}Q${x - 31} ${y} ${x - 25} ${y - 9}Z"/><path d="M${x} ${y + 18}Q${x + 7} ${y + 26} ${x} ${y + 34}Q${x - 7} ${y + 26} ${x} ${y + 18}Z"/>`; }
        g += `<g fill="${au}" opacity=".8">${o}</g>`; d += `<pattern id="${id}bw" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="1" fill="#000" opacity=".16"/></pattern>`; g += area(`url(#${id}bw)`); break;
      }
      case "raden": { // 螺鈿（漆の地に、貝をはめこむ）
        g += rect(lg([[0, mix(base, "#0a0810", .62)], [.5, mix(base, "#050409", .8)], [1, mix(base, "#000", .9)]], 0, 0, 1, 1));
        const sh = [["#bff5e4", "#7fb6f0", "#e7a6e0"], ["#f7d9f0", "#93e6d0", "#7aa0ea"], ["#fff2c8", "#a4ecd6", "#b49af0"]].map((c) => lg([[0, c[0]], [.5, c[1]], [1, c[2]]], 0, 0, 1, 1));
        const leafP = (x, y, l, a) => pa(`M0 0Q${f1(l * .5)} ${f1(-l * .3)} ${f1(l)} 0Q${f1(l * .5)} ${f1(l * .3)} 0 0Z`, sh[Math.floor(r() * 3)], `transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})" opacity=".92"`);
        [[48, 400, -72, 1], [292, 0, 108, 1]].forEach(([x, y, a0]) => { let a = a0; for (let i = 0; i < 17; i++) { const ra = a * Math.PI / 180; const nx = x + Math.cos(ra) * 13, ny = y + Math.sin(ra) * 13; g += pa(`M${f1(x)} ${f1(y)}L${f1(nx)} ${f1(ny)}L${f1(nx + 1.4)} ${f1(ny + 1)}L${f1(x + 1.6)} ${f1(y + 1)}Z`, mix(acc, "#fff", .2)); g += leafP(nx, ny, 17 + r() * 7, a + (i % 2 ? 58 : -58)); if (i % 5 === 3) for (let k = 0; k < 6; k++) g += leafP(nx + (i % 2 ? -13 : 13), ny + 4, 11, k * 60 + 10); x = nx; y = ny; a += Math.sin(i * .55) * 9; } });
        for (let i = 0; i < 60; i++) g += el(X0 + r() * W, r() * 400, .6 + r() * 1.1, .6 + r() * 1.1, sh[i % 3], `opacity="${f1(.3 + r() * .6)}"`);
        g += pa(`M90 0H170L${X0} 230V120Z`, lg([[0, "#fff", .13], [1, "#fff", 0]])); break;
      }
      case "silk": { // 光のうねる絹
        g += rect(lg([[0, mix(base, "#fff", .25)], [1, mix(base, "#000", .35)]], 0, 0, 1, 1));
        for (let i = 0; i < 8; i++) { const y = -60 + i * 66; g += pa(`M${X0} ${y + 60}C100 ${y + 10} 190 ${y + 110} 300 ${y + 20}V${y + 62}C190 ${y + 150} 100 ${y + 60} ${X0} ${y + 104}Z`, lg(i % 2 ? [[0, "#000", 0], [.5, "#000", .26], [1, "#000", 0]] : [[0, "#fff", 0], [.5, mix(base, "#fff", .7), .4], [1, "#fff", 0]])); } break;
      }
      case "watercolor": { // にじみの水彩
        g += rect(mix(base, "#fffaf0", .82)); const cs = [base, acc, mix(base, acc, .5), mix(base, "#fff", .35)];
        for (let i = 0; i < 22; i++) { const x = X0 + r() * W, y = r() * 400, s = 34 + r() * 66, c = cs[i % 4], n = 12, ph = r() * 6; let p = ""; const pt = (k) => { const a = k * TAU / n, q = s * (.78 + .22 * Math.sin(k * 2.3 + ph)); return f1(x + Math.cos(a) * q) + " " + f1(y + Math.sin(a) * q); }; for (let k = 0; k < n; k++) p += k ? (k % 2 ? "Q" : " ") + pt(k) : "M" + pt(0); p += " " + pt(0); g += pa(p + "Z", rg([[0, c, .1], [.7, c, .3], [.93, c, .5], [1, c, .12]])); }
        break;
      }
      case "repousse": { // 金の板を打ち出した宝飾装丁の地
        g += rect(lg([[0, mix(acc, "#fff", .45)], [.3, acc], [.6, mix(acc, "#3a1c06", .4)], [.8, acc], [1, mix(acc, "#200e02", .55)]], 0, 0, 1, 1));
        const up = rg([[0, mix(acc, "#fff", .6), .95], [.6, acc, .6], [1, mix(acc, "#200e02", .6), .75]], .35, .3, .75);
        for (let j = 0; j < 14; j++) for (let i = 0; i < 10; i++) { const x = 40 + i * 28 + (j % 2) * 14, y = 14 + j * 29; if (x > 298) continue; let o = ""; for (let k = 0; k < 4; k++) o += `<ellipse cx="${x}" cy="${y - 6}" rx="3.4" ry="5.6" transform="rotate(${k * 90 + 45} ${x} ${y})"/>`; g += `<g fill="${up}">${o}<circle cx="${x}" cy="${y}" r="2.4"/></g>`; } break;
      }
      case "dawn":
        g += rect(lg([[0, mix(base, "#0a0a26", .5)], [.4, base], [.68, mix(base, "#e8809a", .6)], [.86, mix(acc, "#ffb27a", .6)], [1, mix(acc, "#fff2c8", .65)]]));
        for (let i = 0; i < 9; i++) { const y = 210 + r() * 170, x = X0 + r() * W, w = 50 + r() * 80; g += el(x, y, w, 5 + r() * 7, lg([[0, "#fff", .5], [1, mix(base, "#e8809a", .5), .15]])); } break;
      case "leather":
        d += `<filter id="${id}fl" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
        g += rect(baseG) + rect(base, `filter="url(#${id}fl)"`); break;
      case "cloth":
        d += `<pattern id="${id}cl" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4M0 2H4" stroke="#000" stroke-opacity=".12"/><path d="M0 0V4M2 0V4" stroke="#fff" stroke-opacity=".06"/></pattern>`;
        g += rect(baseG) + rect(`url(#${id}cl)`); break;
      case "linen":
        d += `<pattern id="${id}ln" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 1.5H7M0 5H7" stroke="#fff" stroke-opacity=".09" stroke-width="1.6"/><path d="M1.5 0V7M5 0V7" stroke="#000" stroke-opacity=".12" stroke-width="1.3"/></pattern>`;
        g += rect(baseG) + rect(`url(#${id}ln)`);
        for (let i = 0; i < 26; i++) g += `<path d="M${X0} ${f1(r() * 400)}H300" stroke="#fff" stroke-opacity="${f1(.03 + r() * .05)}" stroke-width="${f1(.6 + r() * 1.2)}"/>`;
        break;
      case "velvet":
        d += `<radialGradient id="${id}vv" cx=".55" cy=".35" r=".85"><stop offset="0" stop-color="${light}"/><stop offset=".6" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`;
        g += rect(`url(#${id}vv)`); break;
      case "marble": { // 大理石：太さの変わる筋と、にじみ
        g += rect(baseG); for (let i = 0; i < 16; i++) g += el(X0 + r() * W, r() * 400, 40 + r() * 70, 24 + r() * 44, rg([[0, i % 2 ? light : dark, .4], [1, i % 2 ? light : dark, 0]]), `transform="rotate(${f1(-40 + r() * 30)} 163 200)"`);
        for (let i = 0; i < 13; i++) { let x = X0 - 10, y = r() * 520 - 40; const up = [], dn = [], k = -.35 - r() * .5, w0 = i % 3 ? 1 : 2.6; while (x < 306) { const w = w0 * (.2 + r() * 1.3); up.push([x, y - w]); dn.unshift([x, y + w]); const st = 10 + r() * 18; x += st; y += st * k + (r() - .5) * 15; } g += pa("M" + up.concat(dn).map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z", i % 4 === 1 ? auL : mix(base, "#fff", .6), `opacity="${f1(.3 + r() * .45)}"`); }
        break;
      }
      case "wood": { // 木目：板3枚、年輪の山と節
        g += rect(baseG); const c = mix(base, "#8a5a32", .3); [[26, 92], [118, 92], [210, 90]].forEach(([x0, w], b) => { g += `<rect x="${x0}" width="${w}" height="400" fill="${lg([[0, mix(c, "#fff", .18)], [.5, c], [1, mix(c, "#1a0a04", .45)]], 0, 0, 1, 0)}" opacity=".85"/>`; const kx = x0 + w * (.3 + r() * .4), ky = 80 + r() * 240, kr = 7 + r() * 5; for (let i = 0; i < 12; i++) { const x = x0 + 4 + i * (w - 8) / 11, dx = x - kx, push = Math.sign(dx || 1) * kr * 2 * Math.exp(-Math.abs(dx) / 22), q = .5 + r() * 1.1; g += pa(`M${f1(x)} 0C${f1(x)} ${f1(ky - 60)} ${f1(x + push)} ${f1(ky - 30)} ${f1(x + push)} ${f1(ky)}S${f1(x)} ${f1(ky + 60)} ${f1(x)} 400H${f1(x + q)}C${f1(x + q)} ${f1(ky + 60)} ${f1(x + push + q)} ${f1(ky + 30)} ${f1(x + push + q)} ${f1(ky)}S${f1(x + q)} ${f1(ky - 60)} ${f1(x + q)} 0Z`, i % 3 ? mix(c, "#140602", .6) : mix(c, "#fff", .35), `opacity="${f1(.25 + r() * .3)}"`); } g += el(kx, ky, kr * .8, kr * 1.35, rg([[0, mix(c, "#140602", .85)], [.6, mix(c, "#140602", .5)], [1, c]])); if (b) g += `<rect x="${x0 - 1}" width="2" height="400" fill="#000" opacity=".35"/>`; }); break;
      }
      case "washi": { // 和紙：からむ繊維と、すきこみの花びら
        g += rect(baseG); for (let i = 0; i < 9; i++) g += el(X0 + r() * W, r() * 400, 50 + r() * 60, 40 + r() * 50, rg([[0, hi, .13], [1, hi, 0]])); for (let i = 0; i < 90; i++) { const x = X0 + r() * W, y = r() * 400, a = r() * 6.3, l = 10 + r() * 26, b = (r() - .5) * 14; g += pa(`M${f1(x)} ${f1(y)}q${f1(Math.cos(a) * l * .5 + b)} ${f1(Math.sin(a) * l * .5 - b)} ${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}q${f1(-Math.cos(a) * l * .5 + b + .8)} ${f1(-Math.sin(a) * l * .5 - b + .8)} ${f1(-Math.cos(a) * l)} ${f1(-Math.sin(a) * l)}Z`, hi, `opacity="${f1(.14 + r() * .24)}"`); } break;
      }
      case "night":
        d += `<linearGradient id="${id}nt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark}"/><stop offset=".65" stop-color="${base}"/><stop offset="1" stop-color="${mix(base, acc, .3)}"/></linearGradient>`;
        g += rect(`url(#${id}nt)`);
        for (let i = 0; i < 40; i++) g += `<circle cx="${f1(X0 + 6 + r() * (W - 12))}" cy="${f1(6 + r() * 388)}" r="${f1(.5 + r() * 1.3)}" fill="${hi}" opacity="${f1(.25 + r() * .55)}"/>`;
        break;
      case "metal":
        d += `<linearGradient id="${id}mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".45" stop-color="${base}"/><stop offset=".55" stop-color="${mix(base, "#fff", .15)}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;
        g += rect(`url(#${id}mt)`);
        for (let y = 4; y < 400; y += 3) g += `<path d="M${X0} ${y}H300" stroke="#fff" stroke-opacity="${f1(.02 + r() * .04)}"/>`;
        break;
      case "parchment": {
        const pc = mix("#efe0b8", base, .25);
        d += `<radialGradient id="${id}pc" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="${pc}"/><stop offset="1" stop-color="${mix(pc, "#6b4a2a", .45)}"/></radialGradient>`;
        g += rect(`url(#${id}pc)`);
        for (let i = 0; i < 5; i++) g += `<ellipse cx="${f1(60 + r() * 200)}" cy="${f1(40 + r() * 320)}" rx="${f1(20 + r() * 30)}" ry="${f1(14 + r() * 20)}" fill="#6b4a2a" opacity=".06"/>`;
        break;
      }
      case "gradient":
        d += `<linearGradient id="${id}gr" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${mix(base, "#fff", .3)}"/><stop offset="1" stop-color="${mix(base, "#000", .5)}"/></linearGradient>`;
        g += rect(`url(#${id}gr)`); break;
      case "twilight":
        d += `<linearGradient id="${id}tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(base, "#000", .5)}"/><stop offset=".55" stop-color="${base}"/><stop offset=".85" stop-color="${mix(base, acc, .55)}"/><stop offset="1" stop-color="${mix(acc, "#ffb070", .4)}"/></linearGradient>`;
        g += rect(`url(#${id}tw)`);
        for (let i = 0; i < 18; i++) g += `<circle cx="${f1(X0 + 6 + r() * (W - 12))}" cy="${f1(6 + r() * 170)}" r="${f1(.5 + r() * 1)}" fill="${hi}" opacity="${f1(.2 + r() * .5)}"/>`;
        break;
      case "stone":
        d += `<filter id="${id}fs" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 -1.6 0 1"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
        g += rect(baseG) + rect(dark, `filter="url(#${id}fs)" opacity=".55"`);
        for (let i = 0; i < 6; i++) { let x = X0 + r() * W, y = r() * 400, p = `M${f1(x)} ${f1(y)}`; for (let k = 0; k < 4; k++) { x += -14 + r() * 28; y += 8 + r() * 18; p += `L${f1(x)} ${f1(y)}`; } g += `<path d="${p}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1"/>`; }
        break;
      case "lacquer": {
        const lq = mix(base, "#000", .35);
        d += `<linearGradient id="${id}lq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(lq, "#fff", .08)}"/><stop offset=".5" stop-color="${lq}"/><stop offset="1" stop-color="${mix(lq, "#000", .5)}"/></linearGradient>`;
        g += rect(`url(#${id}lq)`) + `<path d="M120 0H170L40 400H${X0}V340Z" fill="#fff" opacity=".07"/><path d="M190 0H202L70 400H58Z" fill="#fff" opacity=".06"/>`;
        break;
      }
      case "goldleaf": { // 金箔：ちぎれた箔がかさなる
        g += rect(baseG); for (let i = 0; i < 74; i++) { const x = X0 + r() * W, y = r() * 400, s = 3 + r() * r() * 30, n = 6; let p = ""; for (let k = 0; k < n; k++) { const a = k * TAU / n + r() * .6, q = s * (.6 + r() * .5); p += (k ? "L" : "M") + f1(x + Math.cos(a) * q) + " " + f1(y + Math.sin(a) * q); } g += pa(p + "Z", i % 3 ? auL : metal, `opacity="${f1(.35 + r() * .6)}"`); } break;
      }
      case "ice": { // 氷：割れ目の面が光る
        g += rect(lg([[0, mix(base, "#f0fbff", .75)], [.5, mix(base, "#a8dcf4", .45)], [1, mix(base, "#0a1a30", .35)]], 0, 0, 1, 1)); for (let i = 0; i < 26; i++) { const x = X0 + r() * W, y = r() * 400, s = 26 + r() * 66, a = r() * TAU, b = a + .5 + r() * 1.1; g += pa(`M${f1(x)} ${f1(y)}L${f1(x + Math.cos(a) * s)} ${f1(y + Math.sin(a) * s)}L${f1(x + Math.cos(b) * s * .8)} ${f1(y + Math.sin(b) * s * .8)}Z`, lg([[0, "#fff", .5], [1, i % 2 ? "#fff" : mix(base, "#0a2a50", .4), .04]], r() < .5 ? 0 : 1, 0, 1, 1)); }
        for (let i = 0; i < 9; i++) { const x = X0 + r() * W, y = r() * 400; let q = `M${f1(x)} ${f1(y)}`, bk = "", X = x, Yy = y; const a = r() * TAU; for (let k = 0; k < 4; k++) { X += Math.cos(a + (r() - .5)) * 22; Yy += Math.sin(a + (r() - .5)) * 22; q += `L${f1(X)} ${f1(Yy)}`; bk = `L${f1(X + 1.6)} ${f1(Yy + 1)}` + bk; } g += pa(q + bk + "Z", "#fff", `opacity=".75"`); } for (let i = 0; i < 26; i++) { const s = 1 + r() * 3; g += el(X0 + r() * W, r() * 400, s, s, rg([[0, "#fff", .1], [1, "#fff", .65]])); } break;
      }
      case "suminagashi": {
        g += rect(mix(base, "#fff", .55));
        const ring = (cx0, cy0, rad, ph) => { let p = ""; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, rr = rad * (1 + .08 * Math.sin(a * 3 + ph) + .05 * Math.sin(a * 5 - ph)); p += (i ? "L" : "M") + f1(cx0 + Math.cos(a) * rr) + " " + f1(cy0 + Math.sin(a) * rr * 1.2); } return p + "Z"; };
        for (let k = 0; k < 3; k++) { const cx0 = 60 + r() * 200, cy0 = 60 + r() * 280, ph = r() * 6; for (let rad = 16; rad < 200; rad += 9 + r() * 6) g += `<path d="${ring(cx0, cy0, rad, ph + rad * .03)}" fill="none" stroke="${(rad | 0) % 2 ? base : mix(base, acc, .4)}" stroke-opacity="${f1(.35 + r() * .35)}" stroke-width="${f1(1.5 + r() * 3)}"/>`; }
        break;
      }
      case "patchwork": { // つぎはぎ：柄のちがう布と、ぬいめ
        const cols = [base, mix(base, acc, .45), mix(base, "#000", .25), mix(base, "#fff", .25), mix(base, acc, .2), mix(acc, "#fff", .25)]; g += rect(baseG);
        for (let y = 0, j = 0; y < 400; y += 66.7, j++) for (let x = X0, i = 0; x < 299; x += 68.5, i++) { const c = cols[Math.floor(r() * 6)], c2 = mix(c, r() < .5 ? "#fff" : "#04040e", .3), k = Math.floor(r() * 5); g += `<rect x="${f1(x)}" y="${f1(y)}" width="68.500" height="66.700" fill="${lg([[0, mix(c, "#fff", .2)], [.5, c], [1, mix(c, "#04040e", .32)]], 0, 0, 1, 1)}"/>`; if (k === 0) for (let b = 0; b < 9; b++) g += el(x + 12 + (b % 3) * 22, y + 12 + Math.floor(b / 3) * 21, 4, 4, c2); if (k === 1) for (let b = 0; b < 4; b++) g += `<rect x="${f1(x + 6 + b * 16)}" y="${f1(y)}" width="7" height="66.700" fill="${c2}" opacity=".75"/>`; if (k === 2) { for (let b = 0; b < 6; b++) g += el(x + 34, y + 21, 7, 12, c2, `transform="rotate(${b * 60} ${f1(x + 34)} ${f1(y + 33)})"`); g += el(x + 34, y + 33, 5, 5, mix(acc, "#fff", .4)); } if (k === 3) g += pa(`M${f1(x)} ${f1(y)}H${f1(x + 34)}L${f1(x)} ${f1(y + 33)}ZM${f1(x + 68.5)} ${f1(y + 66.7)}H${f1(x + 34)}L${f1(x + 68.5)} ${f1(y + 33)}Z`, c2);
          for (let b = 0; b < 8; b++) g += `<rect x="${f1(x + 4 + b * 8)}" y="${f1(y + 3)}" width="4.500" height="1.400" rx=".7" fill="${hi}" opacity=".6"/><rect x="${f1(x + 3)}" y="${f1(y + 4 + b * 8)}" width="1.400" height="4.500" rx=".7" fill="${hi}" opacity=".6"/>`; g += `<rect x="${f1(x)}" y="${f1(y + 63)}" width="68.500" height="3.700" fill="#000" opacity=".16"/><rect x="${f1(x + 65)}" y="${f1(y)}" width="3.500" height="66.700" fill="#000" opacity=".16"/>`; } break;
      }
      case "stained": {
        g += rect(mix(base, "#08060e", .82));
        const cols = [mix(base, "#fff", .1), mix(base, acc, .45), mix(base, "#4aa0d0", .4), mix(base, "#c0485e", .4), mix(base, "#70b060", .35), light].map((c) => rg([[0, mix(c, "#fff", .55)], [.6, c], [1, mix(c, "#04040e", .35)]], .4, .35, .75));
        const nx = 6, ny = 8, pts = [];
        for (let j = 0; j <= ny; j++) { pts[j] = []; for (let i = 0; i <= nx; i++) { const edgeX = i === 0 || i === nx, edgeY = j === 0 || j === ny; pts[j][i] = [X0 + i * W / nx + (edgeX ? 0 : -14 + r() * 28), j * 400 / ny + (edgeY ? 0 : -14 + r() * 28)]; } }
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = pts[j][i], b = pts[j][i + 1], cc = pts[j + 1][i + 1], e = pts[j + 1][i], fl = (r() < .5); const tris = fl ? [[a, b, cc], [a, cc, e]] : [[a, b, e], [b, cc, e]]; tris.forEach((t) => { const mx = (t[0][0] + t[1][0] + t[2][0]) / 3, my = (t[0][1] + t[1][1] + t[2][1]) / 3; g += pa("M" + t.map((p) => f1(mx + (p[0] - mx) * .87) + " " + f1(my + (p[1] - my) * .87)).join("L") + "Z", cols[Math.floor(r() * cols.length)]); }); }
        break;
      }
      case "crackle": { // ひび焼き：釉薬の割れ目に色がしみる
        g += rect(baseG); for (let i = 0; i < 9; i++) g += el(X0 + r() * W, r() * 400, 60, 50, rg([[0, light, .3], [1, light, 0]])); const nx = 7, ny = 9, pt = []; for (let j = 0; j <= ny; j++) { pt[j] = []; for (let k = 0; k <= nx; k++) pt[j][k] = [X0 - 10 + k * (W + 20) / nx + (r() - .5) * 34, -10 + j * 420 / ny + (r() - .5) * 40]; }
        const ck = (a, b) => { if (r() < .12) return; const mx = (a[0] + b[0]) / 2 + (r() - .5) * 9, my = (a[1] + b[1]) / 2 + (r() - .5) * 9, w = .5 + r() * 1.1; const p = `M${f1(a[0])} ${f1(a[1])}Q${f1(mx - w)} ${f1(my - w)} ${f1(b[0])} ${f1(b[1])}Q${f1(mx + w)} ${f1(my + w)} ${f1(a[0])} ${f1(a[1])}Z`; g += pa(p, "#fff", `opacity=".28" transform="translate(1 1.200)"`) + pa(p, dark, `opacity=".9"`); };
        for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) { if (k < nx) ck(pt[j][k], pt[j][k + 1]); if (j < ny) ck(pt[j][k], pt[j + 1][k]); if (j < ny && k < nx && r() < .35) ck(pt[j][k], pt[j + 1][k + 1]); } break;
      }
      default: g += rect(baseG);
    }

    /* ---------- 背景の絵 ---------- */
    const dk = (t) => mix(base, "#04040e", t), lt = (t) => mix(base, "#ffffff", t), wa = (t) => mix(base, acc, t);
    const sky = (a, b, c, o = .92) => area(lg([[0, a], [.52, b], [1, c]]), `opacity="${o}"`);
    const starsIn = (n, y0, y1, o = .9) => { let q = ""; for (let i = 0; i < n; i++) { const s = .5 + r() * r() * 1.9; q += el(X0 + r() * W, y0 + r() * (y1 - y0), s, s, hi, `opacity="${f1(.25 + r() * (o - .25))}"`); } return q; };
    const fullMoon = (x, y, q) => el(x, y, q * 3, q * 3, glow("#fff2cc", .55)) + el(x, y, q, q, rg([[0, "#fffef4"], [.6, mix(acc, "#fff6d6", .75)], [1, mix(acc, "#ffeab8", .4)]], .4, .35, .75)) + [[-.3, -.2, .2], [.25, .15, .26], [-.1, .45, .13], [.3, -.4, .1]].map(([a, b, c]) => el(x + a * q, y + b * q, c * q, c * q * .85, mix(acc, "#c8b088", .5), `opacity=".22"`)).join("");
    const cloud = (x, y, s, f) => [[-1.5, .3, .8, .42], [-.8, -.05, .8, .62], [0, -.35, .95, .85], [.9, -.05, .8, .62], [1.7, .28, .8, .42], [.1, .38, 2, .4]].map(([a, b, c, e]) => el(x + a * s, y + b * s, c * s, e * s, f)).join("");
    const fir = (x, y, h, f) => { let p = ""; for (let i = 0; i < 5; i++) { const a = y - h + i * h * .17, b = a + h * .29, w = h * (.085 + i * .046); p += `M${f1(x)} ${f1(a)}Q${f1(x + w * .35)} ${f1(b - h * .08)} ${f1(x + w)} ${f1(b)}Q${f1(x)} ${f1(b - h * .035)} ${f1(x - w)} ${f1(b)}Q${f1(x - w * .35)} ${f1(b - h * .08)} ${f1(x)} ${f1(a)}Z`; } return pa(p + `M${f1(x - h * .02)} ${f1(y - h * .1)}H${f1(x + h * .02)}V${f1(y)}H${f1(x - h * .02)}Z`, f); };
    const ridge = (y, amp, n, f, ph = 0) => { let p = `M${X0} ${y}`; const w = W / n; for (let i = 0; i < n; i++) { const x = X0 + i * w, k = Math.sin(i * 2.4 + ph) * amp; p += `C${f1(x + w * .35)} ${f1(y - k)} ${f1(x + w * .65)} ${f1(y - k)} ${f1(x + w)} ${f1(y)}`; } return pa(p + `V400H${X0}Z`, f); };
    const winF = lg([[0, "#fffbe0"], [1, mix(acc, "#ffae4c", .55)]]);
    const wallF = (c) => lg([[0, mix(c, "#fff", .3)], [.35, c], [1, mix(c, "#04040e", .62)]], 0, 0, 1, 0);
    const roofF = lg([[0, mix(acc, "#fff", .25)], [.4, mix(acc, base, .55)], [1, dk(.7)]], 0, 0, 1, .4);
    const lit = (x, y, w, h) => el(x + w / 2, y + h / 2, w * 2.2, h * 1.6, glow("#ffd890", .55)) + pa(`M${f1(x)} ${f1(y + h)}V${f1(y + w / 2)}A${f1(w / 2)} ${f1(w / 2)} 0 0 1 ${f1(x + w)} ${f1(y + w / 2)}V${f1(y + h)}Z`, winF);
    const turret = (x, yb, w, h, rh, wf) => `<rect x="${f1(x - w / 2)}" y="${f1(yb - h)}" width="${f1(w)}" height="${f1(h)}" fill="${wf}"/><rect x="${f1(x - w * .62)}" y="${f1(yb - h)}" width="${f1(w * 1.24)}" height="${f1(w * .28)}" rx="1" fill="${wf}"/>` + pa(`M${f1(x)} ${f1(yb - h - rh)}Q${f1(x + w * .2)} ${f1(yb - h - rh * .4)} ${f1(x + w * .72)} ${f1(yb - h)}Q${f1(x)} ${f1(yb - h + w * .16)} ${f1(x - w * .72)} ${f1(yb - h)}Q${f1(x - w * .2)} ${f1(yb - h - rh * .4)} ${f1(x)} ${f1(yb - h - rh)}Z`, roofF);
    const puffs = (x, y, s, fs, n = 26) => { let q = ""; for (let i = 0; i < n; i++) { const a = r() * TAU, l = Math.sqrt(r()) * s, t = s * (.26 + r() * .2); q += el(x + Math.cos(a) * l * 1.15, y + Math.sin(a) * l * .8, t, t * .86, fs[Math.min(fs.length - 1, Math.floor((Math.sin(a) * l / s + 1) / 2 * fs.length))]); } return q; };
    const glint = (x, y0, n, w, c) => { let q = ""; for (let i = 0; i < n; i++) { const k = i / n; q += el(x - 6 + r() * 12, y0 + i * 9, w * (.35 + r() * .65) * (1 + k * .5), 1.8 + k, c, `opacity="${f1(.8 - k * .5)}"`); } return q; };
    switch (P.scene) {
      case "mountains": {
        g += sky(dk(.45), base, wa(.5)) + el(212, 176, 130, 110, glow(mix(acc, "#fff", .5), .7)) + starsIn(22, 6, 130);
        const pk = (x, y, w, h, a, b, s) => { const yb = y + h; return pa(`M${x} ${y}L${x - w} ${yb}H${x + w * .1}L${x - w * .1} ${y + h * .6}L${x + w * .06} ${y + h * .32}Z`, a) + pa(`M${x} ${y}L${x + w * .06} ${y + h * .32}L${x - w * .1} ${y + h * .6}L${x + w * .1} ${yb}H${x + w}Z`, b) + pa(`M${x} ${y}L${x - w * .3} ${y + h * .3}L${x - w * .2} ${y + h * .27}L${x - w * .13} ${y + h * .37}L${x - w * .03} ${y + h * .26}L${x + w * .05} ${y + h * .3}Z`, lg([[0, "#fff"], [1, mix(s, "#fff", .5)]])) + pa(`M${x} ${y}L${x + w * .05} ${y + h * .3}L${x + w * .13} ${y + h * .25}L${x + w * .2} ${y + h * .35}L${x + w * .3} ${y + h * .3}Z`, lg([[0, mix(s, "#fff", .7)], [1, mix(s, "#fff", .25)]])); };
        const a1 = lg([[0, lt(.42)], [1, wa(.35)]]), b1 = lg([[0, lt(.12)], [1, wa(.28)]]), a2 = lg([[0, lt(.25)], [1, dk(.1)]]), b2 = lg([[0, dk(.25)], [1, dk(.45)]]);
        g += pk(90, 176, 96, 170, a1, b1, base) + pk(246, 190, 90, 160, a1, b1, base) + pk(164, 140, 122, 230, a2, b2, base) + pk(56, 238, 88, 150, a2, b2, base) + pk(286, 244, 84, 150, a2, b2, base);
        for (const [y, o] of [[298, .5], [334, .4]]) g += el(120, y, 170, 13, lg([[0, "#fff", o], [1, lt(.6), 0]])) + el(250, y + 9, 120, 10, lg([[0, "#fff", o], [1, lt(.6), 0]]));
        const ff = lg([[0, dk(.35)], [1, dk(.8)]]); for (let x = X0; x < 306; x += 12 + r() * 9) g += fir(x, 404, 32 + r() * 34, ff); break;
      }
      case "forest": {
        g += sky(dk(.3), lt(.12), wa(.4)) + el(170, 180, 150, 170, glow(mix(acc, "#fff", .65), .7));
        [[lt(.35), 150, 318, 13], [lt(.12), 185, 350, 17], [dk(.25), 215, 384, 24], [dk(.68), 265, 416, 40]].forEach(([c, h, y, st], k) => { const f = lg([[0, c], [1, mix(c, k < 3 ? lt(.5) : "#02020a", k < 3 ? .55 : .4)]]); for (let x = X0 - 8 + r() * 10; x < 314; x += st + r() * st) { if (k > 1 && Math.abs(x - 170) < 26 + k * 9) continue; g += fir(x, y, h * (.62 + r() * .4), f); } if (k < 3) g += el(163, y - 8, 180, 16, lg([[0, lt(.75), .02], [.5, lt(.8), .32], [1, lt(.8), 0]])); });
        for (let i = 0; i < 5; i++) { const x = 112 + i * 26; g += pa(`M${x} 0H${x + 11}L${x + 52 - i * 16} 380H${x + 8 - i * 16}Z`, lg([[0, "#fff8d8", .16], [1, "#fff8d8", 0]])); }
        for (let i = 0; i < 14; i++) g += el(60 + r() * 210, 220 + r() * 150, 4, 4, glow("#fff3b8", .95)); break;
      }
      case "sea": {
        g += sky(dk(.35), wa(.25), mix(acc, "#ffb088", .45)) + el(200, 232, 150, 120, glow(mix(acc, "#fff0c0", .6), .85)) + el(200, 232, 33, 33, rg([[0, "#fffdf0"], [1, mix(acc, "#ffd890", .5)]]));
        for (let i = 0; i < 7; i++) g += el(X0 + r() * W, 90 + i * 19, 46 + r() * 50, 4 + r() * 4, lg([[0, "#fff", .55], [1, mix(acc, "#e8809a", .5), .2]]));
        g += `<rect x="${X0}" y="244" width="${W}" height="156" fill="${lg([[0, wa(.55)], [.25, base], [1, dk(.65)]])}"/>` + glint(200, 248, 14, 30, mix(acc, "#fff6d8", .6));
        for (let j = 0; j < 5; j++) { const y = 276 + j * 27; let p = `M${X0} ${y}`; for (let x = X0; x < 300; x += 46) p += `C${x + 14} ${y - 9 - j * 2} ${x + 28} ${y - 9 - j * 2} ${x + 46} ${y}`; g += pa(p + `V${y + 40}H${X0}Z`, lg([[0, lt(.5 - j * .06), .5], [.12, lt(.15), .35], [1, dk(.4), .25]]), `transform="translate(${-j * 9} 0)"`); }
        g += pa("M86 262Q104 274 138 262L130 276H94Z", lg([[0, dk(.2)], [1, dk(.8)]])) + pa("M110 258V196Q82 226 82 256Z", lg([[0, "#fff"], [1, mix(acc, "#fff", .5)]], 0, 0, 1, 1)) + pa("M114 258V204Q136 230 137 256Z", lg([[0, mix(acc, "#fff", .7)], [1, wa(.6)]])); break;
      }
      case "castle": {
        g += sky(dk(.55), base, wa(.5)) + starsIn(30, 6, 190) + fullMoon(212, 118, 34) + cloud(70, 206, 24, lg([[0, lt(.55), .5], [1, base, .1]])) + cloud(262, 232, 20, lg([[0, lt(.55), .5], [1, base, .1]]));
        g += ridge(318, 20, 4, lg([[0, lt(.12)], [1, dk(.4)]]), 1) + pa("M60 400Q92 326 163 318Q240 326 276 400Z", lg([[0, dk(.15)], [1, dk(.72)]]));
        const w1 = wallF(lt(.3)), w2 = wallF(lt(.12)); g += turret(163, 300, 30, 128, 58, w2) + turret(122, 312, 22, 92, 42, w2) + turret(206, 312, 22, 98, 44, w2);
        g += `<rect x="112" y="270" width="104" height="56" fill="${w1}"/>`; for (let x = 112; x < 212; x += 13) g += `<rect x="${x}" y="262" width="8" height="10" fill="${w1}"/>`; g += turret(98, 334, 26, 72, 46, w1) + turret(230, 334, 26, 78, 48, w1);
        g += pa("M148 328V306A15 17 0 0 1 178 306V328Z", lg([[0, dk(.85)], [1, mix(acc, "#ff9a40", .3)]])); [[159, 190, 7, 14], [159, 224, 7, 14], [119, 236, 6, 12], [203, 230, 6, 12], [94, 280, 7, 13], [227, 276, 7, 13], [130, 284, 6, 12], [190, 284, 6, 12]].forEach((q) => { g += lit(...q); });
        for (const [x, y] of [[163, 114], [98, 216], [230, 208]]) g += pa(`M${x} ${y - 14}h1.500v18h-1.500ZM${x + 1.500} ${y - 14}q8 -3 15 2q-7 3 -15 6Z`, mix(acc, "#e05a50", .35)); g += pa("M154 328H172Q186 362 214 400H128Q160 362 154 328Z", lg([[0, mix(acc, "#fff", .35)], [1, wa(.25)]]), `opacity=".7"`); break;
      }
      case "city": {
        g += sky(dk(.6), base, mix(acc, "#e88a90", .35)) + starsIn(26, 6, 150) + fullMoon(84, 84, 20) + el(163, 330, 200, 110, glow(mix(acc, "#fff", .3), .5));
        [[lt(.12), 150, .35, 24], [dk(.25), 122, .7, 28], [dk(.68), 86, 1, 34]].forEach(([c, h, o, bw], k) => { const f = lg([[0, mix(c, "#fff", .1)], [1, mix(c, "#04040e", .25)]], 0, 0, 1, 1); let x = X0 - 4; while (x < 300) { const w = bw * (.7 + r() * .7), y = 400 - h - r() * (100 - k * 18); g += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(400 - y)}" fill="${f}"/>`; const t = r(); if (t < .3) g += pa(`M${f1(x + w * .2)} ${f1(y)}L${f1(x + w * .5)} ${f1(y - 16)}L${f1(x + w * .8)} ${f1(y)}Z`, f); else if (t < .55) g += `<rect x="${f1(x + w * .46)}" y="${f1(y - 20)}" width="1.800" height="20" fill="${f}"/>` + el(x + w * .46 + 1, y - 20, 4, 4, glow("#ff7a60", 1)); if (k) for (let yy = y + 9; yy < 392; yy += 11) for (let xx = x + 5; xx < x + w - 7; xx += 8) if (r() < .42) g += `<rect x="${f1(xx)}" y="${f1(yy)}" width="4" height="5.500" fill="${winF}" opacity="${f1(o * (.5 + r() * .5))}"/>`; x += w + 1; } }); break;
      }
      case "moonclouds": {
        g += sky(dk(.5), base, wa(.35)) + starsIn(34, 6, 220) + fullMoon(190, 128, 50); const a = lg([[0, "#fff", .9], [1, wa(.4), .15]]), b = lg([[0, lt(.6), .9], [1, base, .25]]), c = lg([[0, lt(.35)], [1, dk(.35)]]);
        g += cloud(236, 160, 25, b) + cloud(72, 104, 16, b) + cloud(132, 190, 20, a); for (let x = 20; x < 330; x += 62) g += cloud(x + r() * 16, 268 + r() * 16, 27, b); for (let x = 0; x < 330; x += 66) g += cloud(x + r() * 16, 318 + r() * 12, 32, a); for (let x = 24; x < 340; x += 70) g += cloud(x + r() * 16, 372, 40, c); break;
      }
      case "tower": {
        g += sky(dk(.4), base, wa(.55)) + starsIn(26, 6, 160) + fullMoon(86, 100, 24) + ridge(300, 24, 4, lg([[0, lt(.2)], [1, dk(.2)]]), 2); const w = wallF(lt(.28));
        g += pa("M176 400L184 176H226L236 400Z", w) + pa("M168 176H242L234 158H176Z", w); for (let x = 170; x < 240; x += 12) g += `<rect x="${x}" y="150" width="8" height="10" fill="${w}"/>`; g += `<rect x="184" y="112" width="42" height="46" fill="${w}"/>` + pa("M205 38Q212 88 238 114Q205 122 172 114Q198 88 205 38Z", roofF) + el(205, 36, 3.4, 3.4, gold()) + pa("M205 20h1.500v16h-1.500ZM206.500 20q9 -3 17 2q-8 3 -17 6Z", mix(acc, "#e05a50", .35));
        g += lit(200, 126, 11, 20) + lit(192, 200, 8, 15) + lit(212, 244, 8, 15) + lit(192, 290, 9, 16) + lit(212, 336, 9, 16);
        for (let i = 0; i < 34; i++) { const y = 180 + r() * 216; g += `<rect x="${f1(184 + r() * 40)}" y="${f1(y)}" width="${f1(5 + r() * 6)}" height="3" rx="1.500" fill="${i % 2 ? "#fff" : "#000"}" opacity=".12"/>`; }
        for (let i = 0; i < 34; i++) { const y = 400 - r() * 150, s = 4 + r() * 5; g += el(180 + (400 - y) * .03 + r() * 14, y, s, s * .7, lg([[0, mix(base, "#8ac86a", .6)], [1, mix(base, "#1e4a2a", .7)]])); }
        g += cloud(62, 330, 28, lg([[0, "#fff", .8], [1, base, .1]])) + cloud(276, 356, 30, lg([[0, "#fff", .8], [1, base, .1]])) + cloud(150, 388, 34, lg([[0, "#fff", .85], [1, base, .2]])); break;
      }
      case "flowers": {
        g += sky(lt(.18), lt(.38), mix(acc, "#fff", .4)) + el(210, 150, 130, 120, glow("#fffbe0", .7)) + ridge(262, 18, 3, lg([[0, mix(base, "#a8d890", .55)], [1, mix(base, "#3a7a48", .55)]]), 1) + ridge(300, 14, 4, lg([[0, mix(base, "#7ac070", .6)], [1, mix(base, "#1e4a30", .65)]]), 3);
        const C = [acc, mix(acc, "#ff8aa8", .7), "#fff4f0", mix(acc, "#9ab4ff", .75)].map((c) => rg([[0, mix(c, "#a02848", .25)], [.35, c], [1, mix(c, "#fff", .55)]], .5, 1, 1)), lf = lg([[0, mix(base, "#a8e080", .65)], [1, mix(base, "#1a4a2a", .7)]]);
        const it = []; for (let i = 0; i < 46; i++) { const k = i / 45; it.push([X0 + r() * W, 282 + k * 96 + r() * 12, 3 + k * k * 15]); }
        it.forEach(([x, y, s], i) => { g += pa(`M${f1(x - s * .09)} ${f1(y)}Q${f1(x + s * .5)} ${f1(y + s * 2)} ${f1(x)} ${f1(y + s * 5)}H${f1(x + s * .2)}Q${f1(x + s * .8)} ${f1(y + s * 2)} ${f1(x + s * .1)} ${f1(y)}ZM${f1(x + s * .3)} ${f1(y + s * 2.6)}q${f1(s * 1.5)} ${f1(-s * 1.4)} ${f1(s * 1.8)} ${f1(-s * .3)}q${f1(-s * .5)} ${f1(s)} ${f1(-s * 1.8)} ${f1(s * .3)}Z`, lf); const n = i % 3 ? 6 : 10; for (let k = 0; k < n; k++) g += el(x, y - s * .56, s * (n > 6 ? .22 : .36), s * .54, C[i % 4], `transform="rotate(${f1(k * 360 / n + i * 9)} ${f1(x)} ${f1(y)})"`); g += el(x, y, s * .25, s * .25, "#ffe08a"); }); break;
      }
      case "bamboo": {
        g += sky(lt(.3), lt(.15), dk(.3)) + el(166, 130, 140, 170, glow("#f8ffd8", .75));
        [[lt(.32), 6, 8], [mix(base, "#6aa860", .5), 11, 6], [mix(base, "#2e6a3a", .6), 19, 5]].forEach(([c, w, n], k) => { const f = lg([[0, mix(c, "#fff", .5)], [.3, mix(c, "#fff", .1)], [1, mix(c, "#04140a", .55)]], 0, 0, 1, 0); for (let i = 0; i < n; i++) { let x = X0 + 6 + (i + r() * .6) * W / n; if (k && Math.abs(x - 163) < 40 + k * 14) x += x < 163 ? -44 : 44; const st = 48 + k * 14; for (let y = -20 - r() * 40; y < 400; y += st) g += `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${st - 1.5}" rx="${f1(w * .18)}" fill="${f}"/><rect x="${f1(x - w * .08)}" y="${f1(y + st - 3.5)}" width="${f1(w * 1.16)}" height="3" rx="1.500" fill="${mix(c, "#fff", .45)}"/>`; } });
        const l1 = lg([[0, mix(base, "#d0f0a0", .7)], [1, mix(base, "#2e7a40", .6)]], 0, 0, 1, 0), l2 = lg([[0, mix(base, "#8ac870", .65)], [1, mix(base, "#0e3a20", .75)]], 0, 0, 1, 0);
        for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, x = s > 0 ? X0 + r() * 88 : 300 - r() * 88, y = r() * 170 + (i % 5 ? 0 : 170), l = 26 + r() * 26; for (let k = 0; k < 3; k++) g += pa(`M0 0Q${f1(l * .3)} ${f1(-l * .13)} ${f1(l)} 0Q${f1(l * .3)} ${f1(l * .13)} 0 0Z`, k % 2 ? l1 : l2, `transform="translate(${f1(x)} ${f1(y)}) rotate(${f1((s > 0 ? 20 : 160) + (k - 1) * 28 + r() * 30)})"`); } break;
      }
      case "dunes": {
        g += sky(dk(.55), mix(base, "#8a4a7a", .25), mix(acc, "#ff9a60", .35)) + starsIn(44, 6, 210) + fullMoon(218, 92, 24);
        [[230, 26, lt(.2), 0], [262, 34, wa(.45), 1.4], [306, 40, wa(.65), 3], [352, 34, wa(.5), 5]].forEach(([y, a, c, ph], i) => { const cx = 90 + ((i * 97) % 160); g += pa(`M${X0} ${y + a * .5}Q${cx - 40} ${y + a * .6} ${cx} ${y - a}Q${cx + 60} ${y + a * .7} 300 ${y - a * .1}V400H${X0}Z`, lg([[0, mix(c, "#fff", .45)], [.5, c], [1, mix(c, dk(.6), .5)]])) + pa(`M${cx} ${y - a}Q${cx + 60} ${y + a * .7} 300 ${y - a * .1}V${y + 60}Q${cx + 70} ${y + 90} ${cx - 26} ${y + 100}Q${cx + 34} ${y + 30} ${cx} ${y - a}Z`, lg([[0, mix(c, dk(.6), .65)], [1, mix(c, dk(.6), .2), .1]])); });
        const cm = dk(.75); for (let i = 0; i < 3; i++) { const x = 66 + i * 30, y = 266 - i * 3; g += pa(`M${x} ${y}q2 -9 6 -9q3 -8 6 0q5 1 6 5q4 -1 4 -9l5 -1q1 3 -3 4q0 12 -8 12l1 10h-1.500l-2 -9h-6l-1 9h-1.500l0 -10q-3 0 -5.500 -2Z`, cm); } break;
      }
      case "lonetree": {
        g += sky(dk(.4), base, wa(.55)) + starsIn(30, 6, 160) + fullMoon(178, 190, 66) + ridge(332, 16, 3, lg([[0, lt(.2)], [1, dk(.2)]]), 2) + pa(`M${X0} 372Q150 304 300 356V400H${X0}Z`, lg([[0, mix(base, "#6aa870", .4)], [1, dk(.75)]]));
        g += pa("M162 334Q172 300 166 266L142 238L148 236L168 254L172 216L179 216L180 252L206 230L211 234L186 268Q184 304 200 334Q182 326 162 334Z", lg([[0, mix(base, "#8a5a3a", .6)], [1, dk(.8)]], 0, 0, 1, 0));
        const fs = [mix(base, "#d8f0a0", .7), mix(base, "#8ac870", .6), mix(base, "#4a9058", .55), mix(base, "#1c5038", .65)].map((c) => rg([[0, mix(c, "#fff", .25)], [1, c]], .4, .3, .7)); g += puffs(176, 188, 58, fs, 54);
        for (let i = 0; i < 15; i++) g += el(100 + r() * 180, 236 + r() * 130, 2.6, 1.5, fs[1], `transform="rotate(${f1(r() * 180)} 170 290)"`); for (let i = 0; i < 26; i++) { const x = X0 + r() * W; g += pa(`M${f1(x)} 400q${f1(-3 + r() * 6)} -16 ${f1(-6 + r() * 12)} -${f1(20 + r() * 20)}q1 16 4 ${f1(20 + r() * 12)}Z`, dk(.6)); } break;
      }
      case "aurora": {
        g += sky(dk(.7), dk(.3), mix(base, "#1a5a6a", .4)) + starsIn(60, 6, 270);
        [[90, "#6affc0", 0], [128, "#5ad0ff", 2], [76, "#c88aff", 4]].forEach(([y, c, ph], j) => { for (let i = 0; i < 46; i++) { const x = X0 + i * W / 45, t = i * .16 + ph, yy = y + Math.sin(t) * 26 + Math.sin(t * 2.3) * 9, h = 90 + Math.sin(i * .7 + ph) * 26 + r() * 22; if (!i) g += `<g fill="${lg([[0, mix(acc, c, .7), 0], [.7, mix(acc, c, .75), .32], [.94, mix(c, "#fff", .5), .7], [1, c, 0]])}">`; g += `<rect x="${f1(x)}" y="${f1(yy)}" width="8" height="${f1(h)}" rx="3"/>`; } g += "</g>"; });
        g += ridge(306, 40, 4, lg([[0, lt(.7)], [.4, lt(.25)], [1, dk(.3)]]), 1) + pa(`M${X0} 362Q120 336 190 354T300 342V400H${X0}Z`, lg([[0, "#fff"], [1, mix(base, "#8ac0e0", .4)]])); const f = lg([[0, dk(.3)], [1, dk(.78)]]); [40, 58, 74, 252, 268, 288].forEach((x, i) => { g += fir(x, 370, 44 + (i * 17) % 34, f); }); break;
      }
      case "battlefield": {
        g += sky(dk(.55), mix(base, "#7a2a2a", .4), mix(acc, "#ff7a3a", .5)) + el(170, 306, 170, 110, glow("#ffb060", .8)); for (let i = 0; i < 14; i++) g += el(X0 + r() * W, 30 + r() * 170, 44 + r() * 46, 14 + r() * 16, rg([[0, dk(.6), .5], [1, dk(.6), 0]]));
        g += ridge(316, 14, 4, lg([[0, mix(base, "#8a3a2a", .35)], [1, dk(.6)]]), 1); const bl = lg([[0, "#fff"], [.5, "#aab4c8"], [1, "#4a5268"]], 0, 0, 1, 0), wd = lg([[0, "#7a5638"], [1, "#1e120c"]], 0, 0, 1, 0), au = gold();
        const flag = (x, y, h, a, c) => { g += `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 1.6}" y="${y - h}" width="3.200" height="${h}" fill="${wd}"/>` + pa(`M${x - 3.5} ${y - h}L${x} ${y - h - 13}L${x + 3.5} ${y - h}Z`, au) + pa(`M${x + 1.5} ${y - h + 4}Q${x + 22} ${y - h - 6} ${x + 40} ${y - h + 6}T${x + 70} ${y - h + 6}L${x + 62} ${y - h + 18}L${x + 71} ${y - h + 28}L${x + 58} ${y - h + 32}L${x + 62} ${y - h + 45}Q${x + 42} ${y - h + 38} ${x + 26} ${y - h + 45}T${x + 1.5} ${y - h + 42}Z`, lg([[0, mix(c, "#fff", .3)], [.3, c], [.55, mix(c, "#000", .35)], [.8, c], [1, mix(c, "#000", .5)]], 0, 0, 1, .1)) + "</g>"; };
        const sword = (x, y, h, a) => { g += `<g transform="rotate(${a} ${x} ${y})">` + pa(`M${x - 4} ${y}L${x - 3.4} ${y - h}H${x + 3.4}L${x + 4} ${y}Z`, bl) + pa(`M${x - 15} ${y - h - 4}H${x + 15}V${y - h + 1}H${x - 15}Z`, au) + `<rect x="${x - 2.2}" y="${y - h - 21}" width="4.400" height="18" fill="${wd}"/>` + el(x, y - h - 23, 4.4, 4.4, au) + "</g>"; };
        flag(84, 372, 182, -5, mix(base, "#c03a2a", .6)); flag(212, 360, 148, 7, mix(acc, base, .3)); sword(150, 360, 58, -9); sword(262, 372, 66, 14); sword(54, 384, 52, 12); sword(186, 388, 62, 5); g += pa(`M${X0} 372Q100 352 170 370T300 360V400H${X0}Z`, lg([[0, mix(dk(.5), "#8a3a1a", .3)], [1, "#06040a"]])); for (let i = 0; i < 30; i++) { const s = 1.5 + r() * 2.5; g += el(X0 + r() * W, 150 + r() * 230, s, s, glow("#ffc070", 1)); } break;
      }
      case "japanese": {
        g += sky(mix(base, "#1a1a4a", .3), wa(.3), mix(acc, "#fff0d0", .5)) + el(214, 116, 100, 100, glow("#ffe0b0", .6)) + el(214, 116, 34, 34, lg([[0, "#ff8a60"], [1, "#d83a30"]]));
        g += pa("M34 290Q106 262 146 170Q163 162 180 170Q220 262 300 292Z", lg([[0, lt(.35)], [.5, mix(base, "#5a78b8", .45)], [1, mix(base, "#e8b0a8", .35)]])) + pa("M146 170Q163 162 180 170Q189 192 198 208L188 202L182 220L172 202L163 224L153 203L143 221L138 201L127 210Q138 190 146 170Z", lg([[0, "#fff"], [1, mix(base, "#e8f0ff", .8)]]));
        const ks = (x, y, w, f) => { for (let i = 0; i < 3; i++) g += `<rect x="${x + (i % 2) * 26}" y="${y + i * 8}" width="${w - i * 18}" height="9" rx="4.500" fill="${f}"/>`; }, kf = lg([[0, "#fff6da"], [.5, mix(acc, "#ffe8b0", .5)], [1, mix(acc, "#fff", .2), .4]]); ks(12, 226, 120, kf); ks(206, 250, 110, kf); ks(16, 60, 84, kf);
        g += `<rect x="${X0}" y="296" width="${W}" height="104" fill="${lg([[0, mix(acc, "#e8b0a8", .4)], [.4, base], [1, dk(.55)]])}"/>` + glint(163, 300, 11, 34, mix(acc, "#fff4d8", .6));
        const v = lg([[0, "#ff9468"], [.4, "#dc4028"], [1, "#741410"]], 0, 0, 1, 0), v2 = lg([[0, "#ff8a5c"], [1, "#a82418"]]), bk = lg([[0, "#4a3a44"], [1, "#0e0a12"]]); g += pa("M111 368L118 252H130L125 368Z", v) + pa("M201 368L196 252H208L215 368Z", v) + `<rect x="102" y="272" width="122" height="10" fill="${v2}"/><rect x="157" y="253" width="12" height="20" fill="${v2}"/>` + pa("M94 240Q163 250 232 240L229 253Q163 260 97 253Z", v2) + pa("M88 229Q163 246 238 229L234 241Q163 252 92 241Z", bk) + `<rect x="109" y="360" width="18" height="12" rx="2" fill="${bk}"/><rect x="199" y="360" width="18" height="12" rx="2" fill="${bk}"/>` + el(118, 376, 26, 4, "#fff", `opacity=".3"`) + el(208, 376, 26, 4, "#fff", `opacity=".3"`);
        g += pa("M300 34Q262 30 232 52Q258 44 300 48Z", lg([[0, "#8a5a3a"], [1, "#2a1610"]])); [[246, 48, 18], [270, 36, 22], [292, 52, 22], [228, 58, 12]].forEach(([x, y, s]) => { for (let k = 0; k < 13; k++) g += pa(`M${x} ${y}q${f1((k - 6) * s * .13)} -${f1(s * .6)} ${f1((k - 6) * s * .17)} -${f1(s * (1 - Math.abs(k - 6) * .06))}q-1 ${f1(s * .5)} ${f1(-(k - 6) * s * .17)} ${f1(s * (1 - Math.abs(k - 6) * .06))}Z`, k % 2 ? "#5a9a60" : "#1e5a3c"); }); break;
      }
      case "western": {
        g += sky(dk(.65), base, wa(.35)) + starsIn(34, 6, 170) + fullMoon(226, 88, 30) + ridge(318, 14, 4, lg([[0, dk(.1)], [1, dk(.6)]]), 2); const w1 = wallF(lt(.26)), w2 = wallF(lt(.08)), rf = lg([[0, mix(acc, base, .45)], [1, dk(.72)]]);
        g += `<rect x="144" y="166" width="38" height="100" fill="${w2}"/>` + pa("M163 92Q170 140 192 168H134Q156 140 163 92Z", rf) + el(163, 188, 10, 10, winF) + el(163, 188, 14, 14, glow("#ffd890", .6)) + pa("M162.300 181h1.500v7l4 3l-1 1.300l-4.500 -3.300Z", "#3a2416");
        g += `<rect x="62" y="262" width="202" height="86" fill="${w1}"/>` + pa("M50 264L78 214H248L276 264Z", rf); for (const x of [92, 234]) g += `<rect x="${x - 17}" y="226" width="34" height="42" fill="${w2}"/>` + pa(`M${x} 196L${x + 23} 228H${x - 23}Z`, rf) + lit(x - 6, 238, 12, 20); for (const x of [116, 204]) g += `<rect x="${x}" y="192" width="9" height="26" fill="${w2}"/>`;
        [76, 102, 128, 188, 214, 240].forEach((x) => { g += lit(x, 278, 11, 20) + lit(x, 312, 11, 22); }); g += pa("M146 348V304H180V348Z", w2) + pa("M142 304L163 288L184 304Z", rf) + pa("M155 348V322A8 9 0 0 1 171 322V348Z", lg([[0, "#fff0b8"], [1, mix(acc, "#c86a28", .5)]])); g += pa(`M${X0} 352Q160 340 300 350V400H${X0}Z`, lg([[0, mix(base, "#4a7a58", .35)], [1, dk(.8)]])) + pa("M152 348H174Q190 372 208 400H118Q140 372 152 348Z", lg([[0, mix(acc, "#fff", .4)], [1, wa(.2)]]), `opacity=".7"`);
        const ir = lg([[0, dk(.5)], [1, "#04040a"]]); for (let x = 30; x < 300; x += 11) if (Math.abs(x - 163) > 36) g += pa(`M${x} 400V362L${x + 1.6} 356L${x + 3.200} 362V400Z`, ir); g += `<rect x="${X0}" y="370" width="100" height="3" fill="${ir}"/><rect x="200" y="370" width="100" height="3" fill="${ir}"/>`; for (const x of [126, 196]) g += `<rect x="${x - 6}" y="350" width="12" height="50" fill="${w2}"/>` + el(x, 344, 20, 20, glow("#ffd890", .8)) + el(x, 344, 5, 6, winF); break;
      }
      case "love": {
        g += sky(lt(.2), base, wa(.35)) + el(163, 190, 170, 180, glow(mix(acc, "#fff", .5), .5)); const c0 = mix(acc, "#ff5a8a", .6), hf = [rg([[0, mix(c0, "#fff", .75)], [.45, mix(c0, "#fff", .2)], [1, mix(c0, "#7a0a3a", .5)]], .34, .28, .8), rg([[0, "#fff"], [.6, mix(c0, "#fff", .6)], [1, c0]], .34, .28, .8), rg([[0, mix(acc, "#fff", .8)], [.5, acc], [1, mix(acc, "#7a2a1a", .5)]], .34, .28, .8)];
        const ht = (x, y, s, f, a, o = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a}) scale(${f1(s / 10) || .1})" opacity="${o}">${pa("M0 9C-13 0 -11 -11 -5 -11C-2 -11 0 -9 0 -6C0 -9 2 -11 5 -11C11 -11 13 0 0 9Z", hf[f])}${el(-5.4, -6.4, 2.4, 1.5, "#fff", `opacity=".55" transform="rotate(-30 -5.400 -6.400)"`)}</g>`;
        for (let i = 0; i < 30; i++) g += ht(X0 + r() * W, r() * 400, 4 + r() * 7, i % 3, f1(-30 + r() * 60), f1(.35 + r() * .5)); const rb = lg([[0, "#fff"], [.5, mix(c0, "#fff", .5)], [1, c0]], 0, 0, 1, 0); g += pa("M26 250C90 200 120 330 190 270S270 200 300 236V246C270 212 240 240 194 282S90 216 26 262Z", rb, `opacity=".75"`);
        [[84, 104, 38, 0, -14], [236, 130, 48, 1, 12], [126, 206, 58, 0, -8], [222, 300, 44, 2, 14], [74, 330, 40, 1, -12]].forEach(([x, y, s, f, a]) => { g += el(x, y, s * 1.7, s * 1.6, glow("#fff", .35)) + ht(x, y, s, f, a); }); break;
      }
      case "fantasy": {
        g += sky(dk(.35), lt(.1), mix(acc, "#fff", .35)) + starsIn(22, 6, 120) + el(200, 150, 140, 120, glow("#fff6d8", .55)) + el(66, 62, 24, 24, rg([[0, lt(.7)], [1, mix(base, "#b88ae8", .5)]], .35, .3, .75));
        const gr = lg([[0, mix(base, "#c8f090", .75)], [1, mix(base, "#3e8a50", .6)]]), rk = lg([[0, mix(base, "#b89a80", .55)], [.5, mix(base, "#6a5068", .5)], [1, dk(.6)]], 0, 0, 1, 1), cl = lg([[0, "#fff", .95], [1, lt(.5), .15]]), wt = lg([[0, "#fff", .95], [1, "#d0f0ff", .05]]);
        const isl = (x, y, s) => pa(`M${x - s} ${y}Q${x - s * .8} ${y + s * .36} ${x - s * .52} ${y + s * .4}L${x - s * .36} ${y + s * .78}L${x - s * .18} ${y + s * .62}L${x} ${y + s * 1.25}L${x + s * .22} ${y + s * .66}L${x + s * .42} ${y + s * .84}L${x + s * .56} ${y + s * .38}Q${x + s * .86} ${y + s * .34} ${x + s} ${y}Z`, rk) + pa(`M${x - s * 1.04} ${y}Q${x - s * .5} ${y - s * .26} ${x} ${y - s * .14}Q${x + s * .6} ${y - s * .28} ${x + s * 1.04} ${y}Q${x + s * .6} ${y + s * .2} ${x + s * .2} ${y + s * .1}Q${x - s * .4} ${y + s * .24} ${x - s * 1.04} ${y}Z`, gr);
        g += isl(78, 138, 30) + puffs(74, 118, 15, [mix(base, "#d8f0a0", .7), mix(base, "#4a9058", .6)], 12) + isl(256, 98, 24) + puffs(256, 84, 11, [mix(base, "#ffc0d8", .7), mix(base, "#d8709a", .6)], 10) + cloud(168, 312, 34, cl) + isl(172, 220, 80); const w = wallF(lt(.6)); g += turret(172, 208, 20, 66, 40, w) + turret(150, 212, 14, 40, 26, w) + turret(196, 212, 14, 46, 28, w) + `<rect x="146" y="190" width="54" height="22" fill="${w}"/>` + lit(168, 156, 6, 12) + lit(169, 196, 7, 14) + lit(193, 178, 5, 9);
        g += pa("M216 226Q222 222 228 226Q233 292 236 352H212Q218 290 216 226Z", wt) + puffs(118, 206, 17, [mix(base, "#d8f0a0", .7), mix(base, "#6ab068", .6), mix(base, "#2e6a48", .6)], 16) + puffs(236, 210, 10, [mix(base, "#d8f0a0", .7), mix(base, "#4a9058", .6)], 9) + cloud(60, 262, 20, cl); for (let x = 6; x < 330; x += 58) g += cloud(x + r() * 14, 378 + r() * 10, 32, cl);
        [[116, 78], [130, 86], [104, 88]].forEach(([x, y]) => { g += pa(`M${x} ${y}q4 -5 8 0q4 -5 8 0q-4 -2 -8 2.500q-4 -4.500 -8 -2.500Z`, "#fff"); }); break;
      }
      case "dragon": { // 背すじの点と太さから、体をなめらかにつくる
        g += sky(dk(.6), mix(base, "#6a2030", .3), mix(acc, "#ff8a4a", .45)) + starsIn(24, 6, 160) + fullMoon(212, 140, 68) + ridge(338, 40, 4, lg([[0, mix(base, "#5a3040", .4)], [1, dk(.7)]]), 1);
        const sp = [[40, 316, 1], [58, 332, 4], [84, 330, 7], [108, 310, 10], [130, 284, 14], [156, 258, 21], [184, 234, 25], [208, 206, 21], [222, 178, 14], [226, 154, 10.5], [234, 134, 9.5], [246, 122, 9]], L = [], R2 = [];
        const cr = (p, i, t, k) => { const a = p[Math.max(0, i - 1)][k], b = p[i][k], c = p[Math.min(p.length - 1, i + 1)][k], e = p[Math.min(p.length - 1, i + 2)][k]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t * t * t); };
        const ce = []; for (let i = 0; i < sp.length - 1; i++) for (let t = 0; t < 1; t += .25) ce.push([cr(sp, i, t, 0), cr(sp, i, t, 1), cr(sp, i, t, 2)]); ce.push(sp[sp.length - 1]);
        ce.forEach(([x, y, q], i) => { const n = ce[Math.min(ce.length - 1, i + 1)], o = ce[Math.max(0, i - 1)], l = Math.hypot(n[0] - o[0], n[1] - o[1]) || 1, nx = -(n[1] - o[1]) / l, ny = (n[0] - o[0]) / l; L.push([x + nx * q, y + ny * q, nx, ny]); R2.push([x - nx * q, y - ny * q, x + nx * q * .15, y + ny * q * .15]); });
        const pp = (a) => a.map((p, i) => (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1])).join(""), bd = lg([[0, mix(base, "#b0a8c8", .5)], [.45, dk(.3)], [1, dk(.85)]]), be = lg([[0, mix(acc, "#fff", .45)], [1, mix(acc, "#7a3a1a", .45)]]), ho = lg([[0, mix(acc, "#fff", .6)], [1, mix(acc, "#5a2a14", .6)]], 0, 0, 0, 1);
        const wing = (dx, dy, k, f, bn) => { const W0 = [196, 206], E0 = [178, 146], T = [[34, 96], [26, 158], [54, 212], [98, 250]], w = [146 + dx, 78 + dy], t = T.map(([x, y]) => [x + dx * k, y + dy * k]); let m = `M${W0[0]} ${W0[1]}L${E0[0]} ${E0[1]}L${w[0]} ${w[1]}Q${(w[0] + t[0][0]) / 2} ${(w[1] + t[0][1]) / 2 - 22} ${t[0][0]} ${t[0][1]}`; for (let i = 1; i < 4; i++) m += `Q${f1((t[i - 1][0] + t[i][0]) / 2 + 26)} ${f1((t[i - 1][1] + t[i][1]) / 2 + 2)} ${t[i][0]} ${t[i][1]}`; m += `Q132 236 164 250Z`; let q = pa(m, f); t.slice(0, 4).forEach(([x, y]) => { q += pa(`M${w[0] - 2} ${w[1] + 3}Q${(w[0] + x) / 2 + 8} ${(w[1] + y) / 2 - 8} ${x} ${y}Q${(w[0] + x) / 2 + 12} ${(w[1] + y) / 2 - 3} ${w[0] + 4} ${w[1] + 5}Z`, bn); }); return q + pa(`M${W0[0] - 8} ${W0[1] + 8}Q168 176 ${E0[0] - 7} ${E0[1]}L${w[0] - 4} ${w[1] + 3}L${w[0] + 2} ${w[1] - 14}L${w[0] + 6} ${w[1] + 1}L${E0[0] + 6} ${E0[1] - 4}Q188 176 ${W0[0] + 10} ${W0[1] - 4}Z`, bd); };
        g += wing(34, -30, 1, lg([[0, mix(base, "#5a1424", .5)], [1, dk(.75)]]), dk(.55)); for (const [x, y] of [[150, 268], [198, 240]]) g += pa(`M${x - 14} ${y - 14}Q${x + 18} ${y - 6} ${x + 8} ${y + 16}L${x + 12} ${y + 30}L${x + 22} ${y + 38}L${x + 10} ${y + 36}L${x + 6} ${y + 44}L${x + 1} ${y + 35}L${x - 7} ${y + 39}L${x} ${y + 26}Q${x - 18} ${y + 14} ${x - 14} ${y - 14}Z`, bd);
        g += pa(pp(L) + pp(R2.slice().reverse()).replace("M", "L") + "Z", bd) + pa(pp(L.slice(14).map(([x, y]) => [x, y])) + pp(ce.slice(14).map(([x, y, q], i) => { const l = L[14 + i]; return [l[0] - l[2] * q * .55, l[1] - l[3] * q * .55]; }).reverse()).replace("M", "L") + "Z", be, `opacity=".85"`);
        R2.forEach(([x, y], i) => { if (i % 3 !== 1 || i < 3) return; const l = L[i], s = 3 + ce[i][2] * .32; g += pa(`M${f1(x + l[3] * s * .7)} ${f1(y - l[2] * s * .7)}L${f1(x - l[2] * s * 1.3)} ${f1(y - l[3] * s * 1.3)}L${f1(x - l[3] * s * .7)} ${f1(y + l[2] * s * .7)}Z`, ho); }); g += pa("M44 318L20 312L30 296L40 306L52 300Z", ho);
        g += pa("M250 114Q232 100 214 100Q232 108 238 122ZM256 110Q244 90 226 82Q240 96 244 116Z", ho) + pa("M234 124Q238 106 258 108Q268 110 274 116L292 121Q299 124 296 131L270 132L290 138Q284 145 264 142Q246 144 236 138Z", bd) + pa("M270 131.500L296 131L290 138Z", "#7a1a1a") + [276, 283, 290].map((x) => pa(`M${x} 131l1.500 5l2 -5Z`, "#fff4dc")).join("") + el(262, 117, 7, 7, glow("#fff0a0", .9)) + pa("M256 118Q262 111 268 118Q262 121 256 118Z", "#ffe45a") + el(262.500, 117, 1, 2.4, "#1a0808") + el(292, 124, 1.3, 1, "#0a0408");
        g += wing(0, 0, 1, lg([[0, mix(acc, "#d0402a", .5)], [.55, mix(base, "#7a1c2a", .6)], [1, dk(.55)]], 1, 0, 0, 1), mix(base, "#2a0c14", .6)); for (let i = 0; i < 24; i++) { const s = 1.5 + r() * 2.5; g += el(X0 + r() * W, 220 + r() * 170, s, s, glow("#ffc070", 1)); } break;
      }
      case "ryu": {
        g += sky(dk(.5), base, mix(base, "#3a7a8a", .35)) + el(230, 104, 120, 110, glow(mix(acc, "#fff", .4), .6)); const cl = lg([[0, lt(.75), .85], [1, base, .15]]), body = "M30 390C80 360 40 300 110 300S170 360 210 310S180 220 120 230S60 180 110 150S200 160 220 110"; g += cloud(70, 100, 20, cl) + cloud(250, 220, 22, cl) + cloud(72, 262, 18, cl); const sc = mix(base, "#1e7a5a", .55), sf = lg([[0, mix(sc, "#fff", .4)], [1, mix(sc, "#04100c", .5)]]);
        const ln = (c, w, e = "") => `<path d="${body}" fill="none" stroke="${c}" stroke-width="${w}" ${e}/>`; g += ln(mix(acc, "#e0502a", .4), 31, `stroke-dasharray="3 6"`) + ln(mix(sc, "#04100c", .6), 24, `stroke-linecap="round"`) + ln(sc, 20, `stroke-linecap="round"`) + ln(mix(sc, "#fff", .4), 9, `stroke-linecap="round" opacity=".55" transform="translate(-3 -4)"`) + ln(mix(acc, "#fff", .25), 5, `transform="translate(4 5)" opacity=".9"`) + ln(mix(sc, "#04100c", .5), 17, `stroke-dasharray="1.500 5" opacity=".4"`);
        const mn = lg([[0, mix(acc, "#fff", .35)], [1, mix(acc, "#c0401a", .55)]]), au = gold(); g += [[186, 78, -28], [180, 96, -8], [184, 114, 12], [194, 130, 32], [200, 66, -50]].map(([x, y, a]) => pa("M30 0Q8 -11 -18 0Q8 9 30 8Z", mn, `transform="translate(${x + 12} ${y + 4}) rotate(${a + 10})"`)).join("");
        g += pa("M204 126Q198 98 222 88Q236 82 244 90Q262 86 274 96Q284 98 283 107Q272 112 256 110Q264 116 276 116Q270 128 252 126Q232 138 204 126Z", sf) + pa("M256 110Q266 113 276 116Q264 121 250 117Z", "#a02a2a") + [260, 267, 274].map((x) => pa(`M${x} 109l2 6l2.500 -6Z`, "#fff8e8")).join("") + pa("M226 90Q214 70 222 44Q226 56 234 58Q230 74 238 88ZM240 89Q238 68 252 50Q252 62 260 66Q248 76 248 90Z", au) + el(240, 101, 5, 3.6, "#fff6c0") + el(241, 101, 2, 2.8, "#1a0a08") + pa("M230 96Q240 90 250 97Q240 94 230 98Z", mn) + el(279, 101, 1.6, 1.2, "#06140e");
        for (const p of ["M274 106Q300 118 292 158Q290 128 270 110Z", "M268 112Q278 140 252 164Q268 138 262 114Z"]) g += pa(p, au); [[104, 302, 14], [140, 226, 10], [196, 322, -20]].forEach(([x, y, a]) => { g += `<g transform="translate(${x} ${y}) rotate(${a})">` + pa("M-6 0Q-14 16 -2 26L-10 36L0 31L3 40L7 30L16 33L8 23Q10 10 8 0Z", sf) + "</g>"; }); g += el(284, 74, 22, 22, glow("#fff", .9)) + el(284, 74, 10, 10, rg([[0, "#fff"], [.5, mix(acc, "#a8e8ff", .6)], [1, mix(base, "#5a5ac8", .5)]], .35, .3, .8)) + cloud(66, 376, 26, cl) + cloud(262, 360, 28, cl) + cloud(164, 398, 28, cl); break;
      }
      case "serpent": {
        g += sky(dk(.55), base, dk(.5)) + el(180, 140, 160, 150, glow(mix(acc, "#fff", .3), .45)); const body = "M36 392C150 370 60 300 150 280S250 210 160 180S110 110 196 92", sc = mix(base, acc, .32), lf = lg([[0, mix(base, "#8ac890", .5)], [1, dk(.75)]], 0, 0, 1, 1); for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, x = s > 0 ? 26 : 300, y = 20 + i * 27, l = 50 + r() * 30; g += pa(`M0 0Q${f1(l * .4)} ${f1(-l * .3)} ${f1(l)} 0Q${f1(l * .4)} ${f1(l * .3)} 0 0Z`, lf, `transform="translate(${x} ${y}) rotate(${f1((s > 0 ? 0 : 180) - 25 + r() * 50)})" opacity=".85"`); }
        const ln = (c, w, e = "") => `<path d="${body}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${e}/>`; g += ln("#000", 28, `opacity=".3" transform="translate(4 7)"`) + ln(mix(sc, "#04040e", .7), 27) + ln(sc, 23) + ln(mix(sc, "#fff", .5), 11, `opacity=".5" transform="translate(-4 -5)"`) + `<path d="${body}" fill="none" stroke="${mix(acc, "#fff", .2)}" stroke-width="16" stroke-dasharray="7 12" opacity=".6"/><path d="${body}" fill="none" stroke="${dk(.6)}" stroke-width="8" stroke-dasharray="4 15" stroke-dashoffset="-1.500" opacity=".7"/>`;
        g += pa("M182 104Q178 82 200 74Q226 68 246 82Q256 90 248 97Q230 112 206 112Q190 112 182 104Z", lg([[0, mix(sc, "#fff", .4)], [.5, sc], [1, mix(sc, "#04040e", .6)]])) + pa("M206 106Q230 106 250 93Q240 110 214 112Z", mix(acc, "#fff", .4), `opacity=".7"`) + el(222, 84, 9, 9, glow("#fff0a0", .8)) + el(222, 84, 4.6, 4, "#ffe26a") + el(222, 84, 1.2, 3.6, "#140808") + el(243, 87, 1.4, 1, dk(.8)) + pa("M250 92Q262 94 270 86Q266 93 278 97Q266 99 250 95Z", "#d8303a"); break;
      }
      case "spider": {
        g += sky(dk(.6), base, dk(.45)) + fullMoon(222, 96, 40); const web = (cx0, cy0, sx, sy, n, rad) => { let p = "", dw = ""; const df = rg([[0, "#fff"], [.6, mix(acc, "#d8f0ff", .6)], [1, "#fff", .2]], .35, .3, .7); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p += `M${cx0} ${cy0}L${f1(cx0 + sx * Math.cos(a) * rad)} ${f1(cy0 + sy * Math.sin(a) * rad)}`; } for (let k = 1; k <= 7; k++) { const rr = rad * k / 7.4; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI / 2, a1 = (i + 1) / n * Math.PI / 2, am = (a0 + a1) / 2; p += `M${f1(cx0 + sx * Math.cos(a0) * rr)} ${f1(cy0 + sy * Math.sin(a0) * rr)}Q${f1(cx0 + sx * Math.cos(am) * rr * .86)} ${f1(cy0 + sy * Math.sin(am) * rr * .86)} ${f1(cx0 + sx * Math.cos(a1) * rr)} ${f1(cy0 + sy * Math.sin(a1) * rr)}`; if (r() < .55) { const s = 1 + r() * 2; dw += el(cx0 + sx * Math.cos(am) * rr * .925, cy0 + sy * Math.sin(am) * rr * .925, s, s, df); } } } return `<path d="${p}" fill="none" stroke="${lg([[0, "#fff"], [1, mix(acc, "#fff", .5)]])}" stroke-width="1" opacity=".6"/>` + dw; };
        g += web(X0, 0, 1, 1, 7, 206) + web(300, 400, -1, -1, 6, 150) + `<rect x="221.400" y="0" width="1.200" height="180" fill="#fff" opacity=".6"/>`; const lgF = lg([[0, mix(base, "#8a80a0", .4)], [1, "#08060e"]]);
        for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const y = 186 + i * 5, up = i < 2 ? -1 : 1, kx = 222 + s * (26 + i * 2), ky = y + up * (i === 0 ? 26 : i === 3 ? 18 : 12), ex = 222 + s * (38 - (i === 1 || i === 2 ? -4 : 4)), ey = y + (i < 2 ? -2 + i * 8 : 22 + (i - 2) * 24); g += pa(`M${222 + s * 6} ${y - 1.6}L${kx} ${ky - 1.8}L${ex} ${ey}L${kx - s * 2.5} ${ky + 2}L${222 + s * 6} ${y + 2}Z`, lgF); }
        g += el(222, 212, 17, 21, rg([[0, mix(base, "#a090c0", .5)], [.5, dk(.6)], [1, "#06040c"]], .35, .3, .75)) + el(222, 188, 10, 9, rg([[0, mix(base, "#a090c0", .5)], [1, "#06040c"]], .35, .3, .75)) + pa("M222 200Q228 208 222 214Q228 220 222 228Q216 220 222 214Q216 208 222 200Z", mix(acc, "#e0302a", .6)) + [[218, 184], [226, 184], [215, 188], [229, 188]].map(([x, y]) => el(x, y, 1.3, 1.3, "#ffd860")).join(""); break;
      }
      case "rainbow": {
        g += sky(mix(base, "#5a9ae0", .45), lt(.35), lt(.7)) + el(70, 60, 110, 100, glow("#fffbe0", .8)); ["#e8506a", "#f0904a", "#f4d05a", "#6ac070", "#5aa0e0", "#8a70d0"].forEach((c, i) => { const q = 142 - i * 9; g += pa(`M${163 - q} 326A${q} ${q} 0 0 1 ${163 + q} 326H${163 + q - 9.5}A${q - 9.5} ${q - 9.5} 0 0 0 ${163 - q + 9.5} 326Z`, lg([[0, mix(c, "#fff", .35), .95], [.7, mix(c, "#fff", .15), .8], [1, c, .25]])); });
        const a = lg([[0, "#fff"], [1, mix(base, "#d8e8ff", .7), .5]]), b = lg([[0, "#fff"], [1, mix(base, "#b8ccf0", .6)]]); g += cloud(214, 92, 20, a) + cloud(92, 142, 15, a) + ridge(330, 14, 3, lg([[0, mix(base, "#b8e88a", .7)], [1, mix(base, "#3a8a58", .55)]]), 2) + cloud(48, 328, 24, b) + cloud(280, 326, 26, b) + ridge(362, 10, 4, lg([[0, mix(base, "#8ad070", .7)], [1, mix(base, "#1e5a40", .65)]]), 4); for (let i = 0; i < 26; i++) { const x = X0 + r() * W, y = 366 + r() * 30; g += el(x, y, 2.4, 2.4, i % 3 ? "#fff" : mix(acc, "#ff9ab8", .5)); } [[150, 118], [168, 126], [134, 130]].forEach(([x, y]) => { g += pa(`M${x} ${y}q5 -6 10 0q5 -6 10 0q-5 -2 -10 3q-5 -5 -10 -3Z`, "#fff"); }); break;
      }
      case "chinese": {
        g += sky(dk(.4), base, wa(.25)); const st = lg([[0, mix(base, "#fff", .5)], [.5, mix(base, "#b8a890", .4)], [1, dk(.4)]], 0, 0, 1, 1), y = 250;
        g += el(CX, y, 104, 104, st) + `<clipPath id="${id}mg"><circle cx="${CX}" cy="${y}" r="90"/></clipPath><g clip-path="url(#${id}mg)"><rect x="60" y="150" width="206" height="200" fill="${lg([[0, dk(.35)], [.6, wa(.45)], [1, mix(acc, "#fff", .4)]])}"/>` + fullMoon(190, 206, 25) + ridge(290, 34, 4, lg([[0, lt(.4)], [1, wa(.4)]]), 1) + el(163, 338, 120, 30, lg([[0, mix(acc, "#fff", .4)], [1, base]])); const br = lg([[0, mix(base, "#8a5a3a", .6)], [1, dk(.7)]]), pk = rg([[0, "#fff"], [1, mix(acc, "#ff9ab8", .7)]], .5, .5, .6); g += pa("M70 300Q100 262 128 262Q150 250 164 226Q158 252 134 268Q160 268 176 282Q150 276 126 274Q100 282 74 318Z", br); for (let i = 0; i < 17; i++) { const x = 92 + r() * 84, yy = 290 - (x - 90) * .62 + r() * 26 - 4; for (let k = 0; k < 5; k++) g += el(x, yy - 3, 2.6, 3.4, pk, `transform="rotate(${k * 72} ${f1(x)} ${f1(yy)})"`); } g += "</g>";
        const tl = lg([[0, mix(base, "#6ab8a0", .5)], [.5, mix(base, "#1e5a50", .6)], [1, dk(.7)]]), rd = lg([[0, "#f07048"], [1, "#8a1a18"]]), au = gold(); g += `<rect x="40" y="92" width="246" height="14" fill="${rd}"/>`; for (let x = 48; x < 284; x += 22) g += pa(`M${x} 106h12l-3 8h-6Z`, au); g += pa("M14 74Q44 90 64 62Q163 34 262 62Q282 90 312 74Q300 96 270 96H56Q26 96 14 74Z", tl); for (let i = 0; i < 17; i++) { const x = 52 + i * 14; g += `<rect x="${x}" y="${f1(66 - 18 * Math.sin((x - 50) / 226 * Math.PI))}" width="4" height="${f1(28 + 18 * Math.sin((x - 50) / 226 * Math.PI))}" rx="2" fill="#fff" opacity=".14"/>` + el(x + 2, 95, 4.4, 4.4, au); } g += pa("M70 58Q163 30 256 58L250 50Q163 20 76 50Z", au);
        for (const [x, l] of [[60, 30], [268, 46], [286, 18]]) g += `<rect x="${x - .6}" y="96" width="1.200" height="${l}" fill="#7a1a18"/>` + el(x, 96 + l + 15, 40, 36, glow("#ff9a50", .55)) + el(x, 96 + l + 15, 16, 14, rg([[0, "#ffe8a0"], [.45, "#f0603a"], [1, "#9a1a1a"]])) + `<rect x="${x - 7}" y="${96 + l - 1}" width="14" height="4" rx="1" fill="${au}"/><rect x="${x - 7}" y="${96 + l + 27}" width="14" height="4" rx="1" fill="${au}"/>` + [-3, 0, 3].map((k) => `<rect x="${x + k - .6}" y="${96 + l + 31}" width="1.200" height="17" fill="#e05038"/>`).join(""); g += `<rect x="${X0}" y="354" width="${W}" height="46" fill="${st}"/>`; for (let x = 34; x < 300; x += 26) g += pa(`M${x} 390V378H${x + 14}V366H${x + 5}V372H${x + 9}V375H${x + 2}V363H${x + 17}V381H${x + 3}V390Z`, dk(.4), `opacity=".45"`); break;
      }
      case "sakuratree": {
        g += sky(mix(base, "#3a4a9a", .25), lt(.25), mix(acc, "#ffc0d0", .5)) + fullMoon(216, 86, 28) + ridge(322, 20, 3, lg([[0, lt(.35)], [1, base]]), 1) + pa(`M${X0} 366Q160 332 300 360V400H${X0}Z`, lg([[0, mix(base, "#9ac890", .5)], [1, dk(.6)]])); const br = lg([[0, mix(base, "#a07060", .6)], [.5, mix(base, "#5a3438", .7)], [1, "#1a0c14"]], 0, 0, 1, 0);
        g += pa("M58 376Q92 336 88 276Q84 232 48 204L54 198Q84 214 94 236Q100 196 86 150L94 146Q112 184 110 224Q138 190 184 178L188 185Q150 202 126 242Q170 226 228 232V240Q170 240 128 268Q122 330 156 376Q106 362 58 376Z", br);
        const c = mix(acc, "#ff9ec0", .75), fs = [mix(c, "#fff", .85), mix(c, "#fff", .6), mix(c, "#fff", .25), mix(c, "#a83a78", .3)].map((q) => rg([[0, mix(q, "#fff", .5)], [1, q, .9]], .4, .3, .7)); [[48, 190, 34], [92, 132, 44], [188, 172, 40], [142, 168, 34], [232, 230, 32], [122, 206, 26], [60, 236, 20]].forEach(([x, y, s]) => { g += puffs(x, y, s, fs, 26); }); const sk = (x, y, s) => { let q = ""; for (let k = 0; k < 5; k++) q += el(x, y - s * .55, s * .34, s * .52, fs[k % 2], `transform="rotate(${k * 72} ${f1(x)} ${f1(y)})"`); return q + el(x, y, s * .2, s * .2, mix(c, "#c02860", .5)); };
        for (let i = 0; i < 30; i++) { const q = [[48, 190, 34], [92, 132, 44], [188, 172, 40], [142, 168, 34], [232, 230, 32]][i % 5], a = r() * TAU, l = r() * q[2]; g += sk(q[0] + Math.cos(a) * l * 1.1, q[1] + Math.sin(a) * l * .8, 5 + r() * 3); } for (let i = 0; i < 28; i++) { const x = X0 + r() * W, y = 220 + r() * 170; g += el(x, y, 3.6, 2, fs[i % 3], `transform="rotate(${f1(r() * 180)} ${f1(x)} ${f1(y)})"`); } break;
      }
      case "constellation": {
        g += sky(dk(.65), dk(.2), mix(base, "#5a3a8a", .35)); for (let i = 0; i < 26; i++) { const k = i / 25; g += el(40 + k * 250 + r() * 30, 380 - k * 350 + (r() - .5) * 70, 34 + r() * 34, 20 + r() * 22, rg([[0, mix(i % 2 ? base : acc, "#fff", .55), .22], [1, mix(base, "#a08ae0", .5), 0]])); } g += starsIn(150, 4, 396);
        const pts = [[84, 60], [120, 96], [108, 150], [156, 176], [204, 150], [250, 176], [232, 232], [168, 250], [120, 300], [186, 330], [262, 312]], ln = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 3], [7, 8], [8, 9], [9, 10]], lf = mix(acc, "#fff", .4); ln.forEach(([a, b]) => { const [x1, y1] = pts[a], [x2, y2] = pts[b], L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L * .8, ny = (x2 - x1) / L * .8, m = [(x1 + x2) / 2, (y1 + y2) / 2]; g += pa(`M${x1} ${y1}L${f1(m[0] + nx)} ${f1(m[1] + ny)}L${x2} ${y2}L${f1(m[0] - nx)} ${f1(m[1] - ny)}Z`, lf, `opacity=".85"`); }); pts.forEach(([x, y], i) => { const s = i % 3 ? 7 : 12; g += el(x, y, s * 2, s * 2, glow(i % 2 ? "#d8e4ff" : "#fff0c8", .7)) + pa(star4(x, y, s), "#fffdf0"); }); break;
      }
      case "undersea": {
        g += sky(mix(base, "#8ae0f0", .5), base, dk(.65)) + el(170, 0, 170, 100, glow("#f0ffff", .8)); for (let i = 0; i < 6; i++) { const x = 60 + i * 34; g += pa(`M${x} 0H${x + 15}L${x + (i - 2) * 22 + 34} 330H${x + (i - 2) * 22 - 12}Z`, lg([[0, "#fff", .32], [1, "#fff", 0]])); }
        const fi = (x, y, s, c, a = 1) => { const f = lg([[0, mix(c, "#fff", .55)], [.5, c], [1, mix(c, "#0a1040", .45)]]); g += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(a * s) / 10} ${f1(s) / 10})">` + pa("M-10 0Q-2 -9 9 -1L17 -8Q14 0 17 8L9 1Q-2 9 -10 0ZM-2 -6Q4 -13 8 -6Z", f) + el(-5.500, -1.500, 1.2, 1.2, "#0a1030") + el(-5.800, -1.800, .4, .4, "#fff") + "</g>"; }; for (let i = 0; i < 12; i++) fi(170 + (i % 4) * 25 + r() * 10, 90 + Math.floor(i / 4) * 17 + r() * 8, 5, lt(.4)); fi(92, 170, 15, mix(acc, "#ff8a4a", .4)); fi(222, 216, 12, mix(acc, "#6ad0e0", .5), -1); fi(118, 232, 10, mix(acc, "#fff", .1));
        const jf = lg([[0, "#fff", .85], [1, mix(acc, "#ff9ad0", .6), .35]]); for (const [x, y, s] of [[70, 86, 17], [250, 146, 13]]) { g += el(x, y, s * 2.4, s * 2.4, glow("#ffe0f8", .4)) + pa(`M${x - s} ${y}A${s} ${s * 1.1} 0 0 1 ${x + s} ${y}Q${x + s * .7} ${y + s * .25} ${x + s * .4} ${y}Q${x} ${y + s * .3} ${x - s * .4} ${y}Q${x - s * .7} ${y + s * .25} ${x - s} ${y}Z`, jf); for (let k = -2; k < 3; k++) g += pa(`M${x + k * s * .34 - 1} ${y}q${k % 2 ? 6 : -6} ${s} 0 ${s * 1.8}q${k % 2 ? 4 : -4} ${-s * .9} 2.500 ${-s * 1.8}Z`, jf); }
        g += pa(`M${X0} 372Q90 350 160 368T300 356V400H${X0}Z`, lg([[0, mix(acc, "#fff", .25)], [1, wa(.3)]])); const co = ["#ff7a8a", "#ffb060", "#c08aff"].map((c) => lg([[0, mix(c, "#fff", .45)], [1, mix(c, base, .5)]])); const cr = (x, y, l, a, w, f, d2) => { const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; g += pa(`M${f1(x - w)} ${f1(y)}L${f1(nx - w * .8)} ${f1(ny)}H${f1(nx + w * .8)}L${f1(x + w)} ${f1(y)}Z`, f) + el(nx, ny, w * .9, w * .9, f); if (d2) { cr(nx, ny, l * .72, a - .5, w * .78, f, d2 - 1); cr(nx, ny, l * .72, a + .45, w * .78, f, d2 - 1); } }; cr(58, 388, 26, -1.6, 5, co[0], 3); cr(262, 384, 28, -1.5, 5, co[1], 3); cr(206, 390, 17, -1.7, 4, co[2], 3);
        const wd = lg([[0, mix(base, "#8ae0a0", .6)], [1, mix(base, "#0e4a40", .7)]]); for (const [x, h] of [[96, 120], [112, 160], [126, 96], [286, 170], [236, 110], [36, 150]]) g += pa(`M${x} 396C${x - 22} ${396 - h * .3} ${x + 20} ${396 - h * .6} ${x} ${396 - h}C${x + 28} ${396 - h * .6} ${x - 12} ${396 - h * .3} ${x + 9} 396Z`, wd); const bb = rg([[0, "#fff", .05], [.75, "#fff", .2], [1, "#fff", .75]]); for (let i = 0; i < 20; i++) { const s = 1.5 + r() * 5; g += el(X0 + r() * W, r() * 340, s, s, bb); } break;
      }
      case "graveyard": {
        g += sky(dk(.65), base, mix(base, "#4a6a70", .4)) + fullMoon(202, 112, 46); const bt = dk(.85); for (const [x, y, s] of [[86, 84, 16], [128, 126, 11], [240, 70, 12], [264, 150, 9], [170, 100, 8]]) g += pa(`M${x} ${y}q${-s * .15} ${-s * .4} ${-s * .2} ${-s * .55}l${-s * .1} ${s * .25}q${-s * .4} ${-s * .55} ${-s} ${-s * .5}q${s * .1} ${s * .3} ${-s * .1} ${s * .75}q${s * .35} ${-s * .2} ${s * .55} ${s * .1}q${s * .3} ${-s * .15} ${s * .5} ${s * .45}q${s * .45} ${-s * .6} ${s * .85} ${-s * .45}q${s * .2} ${-s * .3} ${s * .55} ${-s * .1}q${-s * .2} ${-s * .45} ${-s * .1} ${-s * .75}q${-s * .6} ${-s * .05} ${-s} ${s * .5}l${-s * .1} ${-s * .25}q${0} ${s * .3} ${-s * .1} ${s * .55}Z`, bt);
        g += ridge(308, 20, 4, lg([[0, lt(.12)], [1, dk(.4)]]), 1) + pa("M30 400Q50 330 40 270Q30 240 26 236L34 232Q44 246 48 262Q56 226 82 206L87 211Q62 236 60 274Q74 254 104 248V255Q76 264 64 292Q62 350 84 400Z", lg([[0, mix(base, "#6a5868", .5)], [1, "#06060e"]], 0, 0, 1, 0)); g += pa(`M${X0} 344Q160 322 300 340V400H${X0}Z`, lg([[0, mix(base, "#5a8a68", .4)], [1, dk(.8)]]));
        const s1 = lg([[0, lt(.6)], [.4, mix(base, "#8a90a0", .6)], [1, dk(.5)]], 0, 0, 1, .4), cr = (x, y, s) => pa(`M${x - s * .13} ${y}V${y - s * .62}H${x - s * .38}V${y - s * .86}H${x - s * .13}V${y - s * 1.2}H${x + s * .13}V${y - s * .86}H${x + s * .38}V${y - s * .62}H${x + s * .13}V${y}Z`, s1) + `<rect x="${x - s * .3}" y="${y - 2}" width="${s * .6}" height="7" rx="1" fill="${s1}"/>`, tb = (x, y, w, h) => pa(`M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`, s1) + pa(`M${x - w * .28} ${y - h * .5}h${w * .56}v2.500h${-w * .56}ZM${x - w * .2} ${y - h * .36}h${w * .4}v2.500h${-w * .4}Z`, dk(.5), `opacity=".6"`) + `<rect x="${x - w * .62}" y="${y - 3}" width="${w * 1.24}" height="7" rx="1" fill="${s1}"/>`;
        g += cr(158, 344, 34) + tb(256, 350, 24, 38) + tb(122, 366, 32, 50) + cr(212, 380, 56) + tb(278, 392, 34, 46) + tb(160, 398, 30, 34); for (const [x, y] of [[138, 374], [240, 388]]) g += el(x, y - 9, 22, 22, glow("#ffd070", .8)) + `<rect x="${x - 2}" y="${y - 6}" width="4" height="8" fill="#fff4dc"/>` + pa(`M${x} ${y - 15}q4 6 0 9q-4 -3 0 -9Z`, "#ffc050"); for (let i = 0; i < 6; i++) g += el(X0 + r() * W, 340 + r() * 50, 80, 9, lg([[0, "#fff", .02], [.5, "#fff", .28], [1, "#fff", 0]])); break;
      }
      case "magiccircle": {
        g += sky(dk(.55), base, dk(.45)) + el(CX, 200, 170, 170, glow(mix(acc, "#fff", .3), .6)) + starsIn(36, 6, 394, .7); const au = gold(), rn = (R1, w, f = au) => pa(`M${CX - R1} 200a${R1} ${R1} 0 1 0 ${R1 * 2} 0a${R1} ${R1} 0 1 0 ${-R1 * 2} 0ZM${CX - R1 + w} 200a${R1 - w} ${R1 - w} 0 1 1 ${(R1 - w) * 2} 0a${R1 - w} ${R1 - w} 0 1 1 ${-(R1 - w) * 2} 0Z`, f, `fill-rule="evenodd"`), pl = (n, R1, w, a) => pa(poly(CX, 200, n, R1, a) + poly(CX, 200, n, R1 - w, a), au, `fill-rule="evenodd"`);
        g += rn(130, 3) + rn(124, 21, lg([[0, mix(acc, "#fff", .3), .3], [1, acc, .1]])) + rn(103, 2.5) + pl(3, 103, 6, -Math.PI / 2) + pl(3, 103, 6, Math.PI / 2) + rn(54, 2.5) + pl(4, 54, 4, 0) + pl(4, 54, 4, Math.PI / 4) + rn(27, 2); for (let i = 0; i < 24; i++) g += pa(["M-1 -6h2v5l4 -4v3l-4 4v4h-2Z", "M-4 -6h2v5h4v-5h2v12h-2v-5h-4v5h-2Z", "M-1 -6l5 4l-3 2l3 2l-5 4Z", "M0 -6L4 0L0 6L-4 0Z"][i % 4], mix(acc, "#fff", .5), `transform="translate(${f1(CX + Math.cos(i * TAU / 24) * 113.5)} ${f1(200 + Math.sin(i * TAU / 24) * 113.5)}) rotate(${i * 15 + 90})"`);
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - Math.PI / 2, x = CX + Math.cos(a) * 80, y = 200 + Math.sin(a) * 80; g += el(x, y, 15, 15, glow("#fff", .7)) + pa(star4(x, y, 7), "#fffbe8"); } g += el(CX, 200, 34, 34, glow("#fff", .8)); break;
      }
      case "gears": {
        g += sky(dk(.3), base, dk(.55)); const gear = (cx0, cy0, R0, n, c) => { let p = ""; const st = TAU / n; for (let i = 0; i < n; i++) { const a0 = i * st; [[a0, R0 * .85], [a0 + st * .1, R0], [a0 + st * .4, R0], [a0 + st * .5, R0 * .85]].forEach(([a, rr], k) => { p += (i || k ? "L" : "M") + f1(cx0 + Math.cos(a) * rr) + " " + f1(cy0 + Math.sin(a) * rr); }); } const cc = (q) => `M${f1(cx0 - q)} ${cy0}a${f1(q)} ${f1(q)} 0 1 0 ${f1(q * 2)} 0a${f1(q)} ${f1(q)} 0 1 0 ${f1(-q * 2)} 0Z`, F = lg([[0, mix(c, "#fff", .6)], [.35, c], [.7, mix(c, "#1a0c06", .5)], [1, mix(c, "#fff", .1)]], 0, 0, 1, 1), I = lg([[0, mix(c, "#1a0c06", .6)], [1, mix(c, "#fff", .3)]], 0, 0, 1, 1); g += `<g transform="translate(3 5)" opacity=".35">${pa(p + "Z" + cc(R0 * .6), "#000", `fill-rule="evenodd"`)}</g>` + pa(p + "Z" + cc(R0 * .6), F, `fill-rule="evenodd"`) + pa(cc(R0 * .74) + cc(R0 * .7), I, `fill-rule="evenodd"`); for (let k = 0; k < 5; k++) g += pa(`M${cx0 - R0 * .09} ${cy0}L${cx0 - R0 * .06} ${cy0 - R0 * .64}H${cx0 + R0 * .06}L${cx0 + R0 * .09} ${cy0}Z`, F, `transform="rotate(${k * 72} ${cx0} ${cy0})"`); g += el(cx0, cy0, R0 * .24, R0 * .24, I) + el(cx0, cy0, R0 * .19, R0 * .19, F) + el(cx0, cy0, R0 * .08, R0 * .08, dk(.8)); };
        gear(206, 34, 46, 14, mix(base, "#8a90a8", .5)); gear(46, 226, 44, 13, mix(base, "#8a90a8", .5)); gear(268, 300, 48, 14, mix(base, "#8a90a8", .5)); gear(272, 112, 68, 20, mix(acc, "#b06a30", .35)); gear(66, 350, 86, 24, mix(acc, "#b06a30", .25)); gear(184, 372, 42, 13, acc); gear(66, 66, 50, 15, acc); gear(204, 176, 26, 10, mix(acc, "#fff", .1)); break;
      }
      case "space": {
        g += sky(dk(.8), dk(.35), dk(.7)); for (let i = 0; i < 26; i++) g += el(60 + r() * 220, 40 + r() * 320, 40 + r() * 60, 24 + r() * 40, rg([[0, [mix(base, "#8a5ae0", .6), mix(acc, "#e0508a", .5), mix(base, "#3aa0d0", .5)][i % 3], .28], [1, base, 0]])); g += starsIn(130, 4, 396);
        const c = mix(acc, "#c87a4a", .3), pf = lg([[0, mix(c, "#fff", .7)], [.2, c], [.3, mix(c, "#fff", .45)], [.42, mix(c, "#6a2a2a", .3)], [.55, mix(c, "#fff", .25)], [.7, mix(c, "#6a2a2a", .5)], [1, mix(c, "#0a0418", .85)]], .2, 0, .8, 1), rf = lg([[0, mix(acc, "#fff", .7), .9], [.5, mix(acc, base, .3), .7], [1, mix(acc, "#fff", .4), .9]], 0, 0, 1, 0), ring = (top) => { let q = ""; for (const [a, b, w] of [[104, 27, 9], [90, 22.5, 5]]) q += pa(`M${-a} 0A${a} ${b} 0 0 ${top ? 1 : 0} ${a} 0L${a - w} 0A${a - w} ${b - w * .28} 0 0 ${top ? 0 : 1} ${-a + w} 0Z`, rf); return `<g transform="translate(196 288) rotate(-18)">${q}</g>`; }; g += ring(1) + el(196, 288, 60, 60, pf, `transform="rotate(-18 196 288)"`) + el(196, 288, 60, 60, rg([[0, "#fff", .3], [.5, "#fff", 0], [1, "#04020e", .7]], .32, .28, .85)) + ring(0);
        g += el(86, 106, 60, 60, glow(mix(base, "#8ac0ff", .5), .4)) + el(86, 106, 27, 27, rg([[0, "#d8f4ff"], [.4, mix(base, "#5a9ae0", .6)], [1, "#06081e"]], .32, .28, .85)) + el(228, 84, 11, 11, rg([[0, "#fff0d8"], [.5, mix(acc, "#d0604a", .5)], [1, "#1a0612"]], .32, .28, .85)); g += pa("M130 196L238 146L133 201Z", lg([[0, "#fff"], [1, "#fff", 0]], 0, 1, 1, 0)) + el(131, 198, 9, 9, glow("#fff", 1)) + el(131, 198, 2.6, 2.6, "#fff"); break;
      }
      case "lighthouse": {
        g += sky(dk(.65), base, wa(.4)) + starsIn(40, 6, 200) + pa("M214 128L26 60V186Z", lg([[0, "#fff6c8", 0], [1, "#fff6c8", .75]], 0, 0, 1, 0)) + pa("M214 128L300 104V152Z", lg([[0, "#fff6c8", .6], [1, "#fff6c8", .05]], 0, 0, 1, 0)); g += `<rect x="${X0}" y="290" width="${W}" height="110" fill="${lg([[0, wa(.45)], [.3, base], [1, dk(.7)]])}"/>` + glint(110, 294, 11, 34, mix(acc, "#fff6d8", .5));
        g += pa("M150 400Q160 344 188 334Q214 322 246 332Q288 344 300 366V400Z", lg([[0, mix(base, "#8a8090", .5)], [.4, dk(.3)], [1, dk(.85)]])); const w = lg([[0, "#fff"], [.45, mix(base, "#f0ece8", .85)], [1, mix(base, "#4a4a68", .6)]], 0, 0, 1, 0), rd = lg([[0, mix(acc, "#ff7a60", .7)], [.45, mix(acc, "#c83a30", .8)], [1, "#4a1018"]], 0, 0, 1, 0), xl = (y) => 199 - (y - 152) * .055, xr = (y) => 229 + (y - 152) * .055; for (let i = 0; i < 6; i++) { const y = 152 + i * 31.5, z = y + 32; g += pa(`M${f1(xl(y))} ${y}H${f1(xr(y))}L${f1(xr(z))} ${z}H${f1(xl(z))}Z`, i % 2 ? rd : w); }
        const ir = lg([[0, mix(base, "#8a90a8", .6)], [1, "#0a0a16"]], 0, 0, 1, 0); g += `<rect x="190" y="146" width="48" height="7" rx="1" fill="${ir}"/>`; for (let x = 191; x < 238; x += 6) g += `<rect x="${x}" y="137" width="1.400" height="10" fill="${ir}"/>`; g += `<rect x="190" y="135" width="48" height="2" fill="${ir}"/><rect x="202" y="114" width="24" height="32" fill="${lg([[0, "#fffef0"], [1, mix(acc, "#ffcf60", .5)]])}"/>` + [202, 209.400, 217, 224.400].map((x) => `<rect x="${x}" y="114" width="1.600" height="32" fill="${ir}"/>`).join("") + pa("M198 115Q200 98 214 95Q228 98 230 115Z", rd) + el(214, 92, 3.6, 3.6, ir) + `<rect x="213.300" y="80" width="1.400" height="12" fill="${ir}"/>` + el(214, 130, 62, 56, glow("#fff4c0", .95)) + lit(210, 196, 8, 14) + lit(210, 258, 8, 14) + pa("M206 341V322A8 9 0 0 1 222 322V341Z", dk(.7));
        for (let i = 0; i < 9; i++) g += el(150 + i * 17, 388 - Math.sin(i) * 7, 18, 6, lg([[0, "#fff", .8], [1, "#fff", 0]])); for (const [x, y] of [[92, 226], [112, 216], [72, 238]]) g += pa(`M${x} ${y}q6 -7 12 0q6 -7 12 0q-6 -2 -12 3.500q-6 -5.500 -12 -3.500Z`, "#fff", `opacity=".9"`); break;
      }
      case "snowtown": {
        g += sky(dk(.6), base, lt(.3)) + starsIn(26, 6, 130) + fullMoon(244, 142, 19) + ridge(262, 46, 4, lg([[0, lt(.55)], [1, lt(.1)]]), 1); const sn = lg([[0, "#fff"], [1, mix(base, "#c8dcf4", .65)]]), f = lg([[0, mix(base, "#5a8a88", .4)], [1, dk(.65)]]); [44, 62, 250, 272, 290].forEach((x, i) => { const h = 62 + (i * 23) % 34; g += fir(x, 306, h, f) + pa(`M${x} ${306 - h}q${h * .05} ${h * .16} ${h * .12} ${h * .22}q${-h * .12} ${-h * .06} ${-h * .24} 0q${h * .07} ${-h * .06} ${h * .12} ${-h * .22}Z`, sn); }); g += pa(`M${X0} 304Q160 284 300 302V400H${X0}Z`, sn);
        const hs = (x, y, w, h, c) => { const wl = lg([[0, mix(c, "#fff", .25)], [1, mix(c, "#04040e", .5)]], 0, 0, 1, 0); g += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wl}"/>` + pa(`M${x} ${y - h}L${x + w / 2} ${y - h - w * .56}L${x + w} ${y - h}Z`, wl) + `<rect x="${x + w * .7}" y="${y - h - w * .56}" width="${w * .13}" height="${w * .4}" fill="${wl}"/><rect x="${x + w * .67}" y="${y - h - w * .6}" width="${w * .19}" height="4" rx="2" fill="#fff"/>` + pa(`M${x - w * .1} ${y - h + 3}L${x + w / 2} ${y - h - w * .66}L${x + w * 1.1} ${y - h + 3}Q${x + w * 1.03} ${y - h + 7} ${x + w * .97} ${y - h + 2}L${x + w / 2} ${y - h - w * .44}L${x + w * .03} ${y - h + 2}Q${x - w * .03} ${y - h + 7} ${x - w * .1} ${y - h + 3}Z`, sn) + lit(x + w * .16, y - h * .72, w * .18, h * .42) + lit(x + w * .62, y - h * .72, w * .18, h * .42) + el(x + w / 2, y - h - w * .16, w * .08, w * .08, winF); for (let k = 0; k < 3; k++) g += el(x + w * .77 + k * 4, y - h - w * .7 - k * 10, 5 + k * 2.5, 4 + k * 2, rg([[0, "#fff", .5], [1, "#fff", 0]])); };
        hs(78, 316, 40, 30, mix(base, "#8a5a6a", .5)); hs(204, 316, 42, 30, mix(base, "#5a7a9a", .5)); g += turret(163, 318, 24, 74, 50, wallF(mix(base, "#b0a0a8", .55))) + pa("M163 192Q168 224 181 246Q163 240 145 246Q158 224 163 192Z", sn) + lit(158, 258, 10, 18) + el(163, 292, 7, 7, winF); hs(40, 352, 54, 40, mix(base, "#9a6a4a", .55)); hs(230, 354, 54, 42, mix(base, "#8a4a50", .55)); hs(132, 350, 50, 36, mix(base, "#5a6a8a", .5)); g += pa(`M${X0} 358Q120 338 190 354T300 346V400H${X0}Z`, sn); for (let i = 0; i < 46; i++) { const s = .8 + r() * 2.4; g += el(X0 + r() * W, r() * 390, s, s, "#fff", `opacity="${f1(.4 + r() * .6)}"`); } break;
      }
      case "whale": {
        g += area(lg([[0, mix(base, "#04061c", .6)], [.55, base], [1, mix(base, acc, .55)]]));
        for (let i = 0; i < 34; i++) { const q = .6 + r() * 1.6; g += el(X0 + r() * W, r() * 230, q, q, hi, `opacity="${f1(.3 + r() * .6)}"`); }
        const bd = lg([[0, mix(base, "#cfe0ff", .55)], [.45, mix(base, "#5a7ac0", .45)], [1, mix(base, "#0a1030", .5)]]), be = lg([[0, mix(acc, "#fff", .7)], [1, mix(base, "#dfe8ff", .4)]]);
        g += el(160, 190, 130, 76, glow(mix(acc, "#fff", .4), .35));
        g += pa("M58 196C60 154 110 132 164 140C206 146 232 164 250 158C262 148 262 130 252 114C268 118 278 132 279 146C286 134 296 130 300 130V152C294 162 284 168 274 172C262 206 206 238 138 236C90 234 58 224 58 196Z", bd) + pa("M58 200C72 206 100 210 134 206C168 202 196 212 214 212C190 230 164 236 138 236C92 234 60 224 58 200Z", be, `opacity=".9"`);
        for (let i = 0; i < 5; i++) g += pa(`M${72 + i * 6} ${210 + i * 3}Q120 ${216 + i * 4} ${184 - i * 6} ${214 + i * 4}Q120 ${219 + i * 4} ${72 + i * 6} ${210 + i * 3}Z`, mix(base, "#3a4a80", .5), `opacity=".45"`);
        g += pa("M142 206C150 232 172 256 194 260C194 236 180 212 164 200Z", bd) + el(86, 190, 3.4, 3.4, "#0a1026") + el(85, 189, 1.2, 1.2, "#fff");
        for (let i = 0; i < 9; i++) g += el(110 + (i % 3 - 1) * i * 3.2, 128 - i * 7, 3 + (i % 3), 3 + (i % 3), glow("#ffffff", .9));
        const cl = lg([[0, "#fff", .75], [1, mix(base, acc, .5), .1]]); for (let j = 0; j < 3; j++) for (let x = 10; x < 320; x += 36) g += el(x + r() * 20, 336 + j * 28, 30 + r() * 16, 16 + r() * 10, cl); break;
      }
      case "nighttrain": {
        g += area(lg([[0, mix(base, "#02030f", .65)], [.6, base], [1, mix(base, acc, .35)]])) + el(226, 84, 90, 90, glow("#ffeec0", .55)) + el(226, 84, 27, 27, rg([[0, "#fffdf0"], [1, mix(acc, "#fff0c0", .5)]], .4, .35, .7));
        for (let i = 0; i < 40; i++) { const q = .5 + r() * 1.3; g += el(X0 + r() * W, r() * 210, q, q, hi, `opacity="${f1(.3 + r() * .6)}"`); }
        g += pa(`M${X0} 300Q90 232 150 276T300 240V400H${X0}Z`, lg([[0, mix(base, "#000", .35)], [1, mix(base, "#000", .6)]]));
        const br = lg([[0, mix(base, acc, .22)], [.25, mix(base, "#000", .42)], [1, mix(base, "#000", .75)]]); let p = `M${X0} 262H300V400H${X0}Z`; for (let x = 32; x < 300; x += 46) p += `M${x + 5} 400V312A16 18 0 0 1 ${x + 37} 312V400Z`; g += pa(p, br, `fill-rule="evenodd"`) + `<rect x="${X0}" y="258" width="${W}" height="5" fill="${gold()}"/>`;
        const tr = lg([[0, mix(base, "#fff", .22)], [.4, mix(base, "#000", .3)], [1, mix(base, "#000", .72)]]), wi = lg([[0, "#fffbe0"], [1, mix(acc, "#ffb050", .5)]]);
        [150, 214, 278].forEach((x) => { g += `<rect x="${x}" y="226" width="60" height="30" rx="4" fill="${tr}"/>`; for (let k = 0; k < 4; k++) g += `<rect x="${x + 6 + k * 13}" y="232" width="9" height="11" rx="2" fill="${wi}"/>`; });
        g += pa("M70 256V240Q70 232 80 232H112V218H146V256Z", tr) + pa("M82 232V218L78 212H94L90 218V232Z", tr) + `<rect x="118" y="224" width="16" height="12" rx="2" fill="${wi}"/>` + el(68, 242, 26, 12, glow("#ffe9a8", .9));
        [80, 96, 124, 140, 162, 198, 226, 262].forEach((x) => { g += el(x, 256, 6, 6, tr); }); for (let i = 0; i < 9; i++) g += el(88 + i * 17, 204 - i * 7 + (i % 2) * 5, 9 + i * 2.2, 7 + i * 1.7, rg([[0, "#fff", .55 - i * .035], [1, "#fff", 0]])); break;
      }
      case "library": {
        g += area(lg([[0, mix(base, "#000", .6)], [1, mix(base, "#000", .35)]]));
        g += pa(`M108 400V150A55 62 0 0 1 218 150V400Z`, lg([[0, mix(acc, "#fff", .55)], [.6, mix(acc, base, .35)], [1, mix(base, "#000", .3)]])) + el(163, 170, 110, 130, glow(mix(acc, "#fff", .5), .7));
        const cs = [mix(base, "#b04040", .5), mix(base, "#3a5aa8", .5), mix(base, acc, .6), mix(base, "#3a8a68", .5), mix(base, "#fff", .3)].map((c) => lg([[0, mix(c, "#fff", .3)], [.4, c], [1, mix(c, "#000", .55)]], 0, 0, 1, 0)), wd = lg([[0, mix(base, "#c08a50", .5)], [1, mix(base, "#2a1408", .7)]]);
        for (const s of [1, -1]) { const e = (x) => s > 0 ? x : 326 - x; for (let j = 0; j < 7; j++) { const t0 = 18 + j * 55, k0 = 92 + j * 34; let x = 28; while (x < 104) { const w = 6 + r() * 6, t = (x - 26) / 82, t2 = (x + w - 1 - 26) / 82, yb = t0 + 46 + (k0 + 30 - t0 - 46) * t, yb2 = t0 + 46 + (k0 + 30 - t0 - 46) * t2, h = (42 - 14 * t) * (.72 + r() * .26); g += pa(`M${f1(e(x))} ${f1(yb)}V${f1(yb - h)}L${f1(e(x + w - 1))} ${f1(yb2 - h)}V${f1(yb2)}Z`, cs[Math.floor(r() * 5)]); x += w; } g += pa(`M${e(26)} ${t0 + 46}L${e(108)} ${k0 + 30}V${k0 + 34}L${e(26)} ${t0 + 53}Z`, wd); } g += `<rect x="${s > 0 ? 104 : 214}" y="0" width="8" height="400" fill="${wd}"/>`; }
        g += pa("M112 400L150 300H176L214 400Z", lg([[0, mix(acc, "#fff", .4)], [1, mix(base, "#8a2030", .5)]])); for (let i = 0; i < 18; i++) g += el(116 + r() * 94, 110 + r() * 240, 3, 3, glow("#fff6d0", .9)); break;
      }
      case "lanterns": {
        g += area(lg([[0, mix(base, "#03040f", .65)], [.62, mix(base, "#000", .1)], [.74, mix(base, acc, .4)], [.75, mix(base, "#000", .45)], [1, mix(base, "#000", .7)]]));
        g += pa(`M${X0} 296Q70 262 120 284T220 270T300 288V300H${X0}Z`, lg([[0, mix(base, "#000", .35)], [1, mix(base, "#000", .62)]]));
        const pp = lg([[0, mix(acc, "#d8502a", .35)], [.45, mix(acc, "#fff4c0", .7)], [1, mix(acc, "#e06a2a", .3)]]);
        for (let i = 0; i < 17; i++) { const k = i / 16, s = 5 + k * 17, x = X0 + 14 + ((i * 97) % 246), y = 246 - k * 190 + r() * 50; g += el(x, y, s * 2.4, s * 2.4, glow("#ffca70", .5)) + pa(`M${f1(x - s * .62)} ${f1(y - s * .8)}Q${f1(x)} ${f1(y - s * 1.1)} ${f1(x + s * .62)} ${f1(y - s * .8)}L${f1(x + s * .5)} ${f1(y + s * .8)}Q${f1(x)} ${f1(y + s * .95)} ${f1(x - s * .5)} ${f1(y + s * .8)}Z`, pp) + el(x, y + s * .72, s * .3, s * .16, "#fff8d8"); if (k < .5) g += el(x, 316 + k * 120, s * 1.6, 3 + s * .3, glow("#ffca70", .75)); } break;
      }
      case "bigclock": {
        g += area(rg([[0, mix(base, acc, .3)], [.6, base], [1, mix(base, "#000", .6)]], .5, .45, .75)); const au = gold(), y = 168;
        g += el(CX, y, 122, 122, glow("#000000", .7)) + el(CX, y, 108, 108, au) + el(CX, y, 99, 99, lg([[0, mix(acc, "#2a1406", .5)], [1, mix(acc, "#fff", .5)]], 0, 0, 1, 1)) + el(CX, y, 95, 95, rg([[0, mix("#fffaf0", acc, .06)], [.75, mix("#f4e8cc", acc, .15)], [1, mix("#b89c6c", base, .3)]], .42, .36, .72));
        for (let i = 0; i < 60; i++) g += `<rect x="${CX - (i % 5 ? .5 : 1.4)}" y="${y - 90}" width="${i % 5 ? 1 : 2.8}" height="${i % 5 ? 5 : 9}" fill="${dark}" transform="rotate(${i * 6} ${CX} ${y})"/>`;
        ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((t, i) => { g += `<text x="${CX}" y="${y - 65}" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="${dark}" transform="rotate(${i * 30} ${CX} ${y})">${t}</text>`; });
        g += el(CX, y, 50, 50, rg([[0, mix(base, "#fff", .15), .5], [1, mix(base, "#000", .2), .16]])); const hand = (a, l, w) => pa(`M${CX} ${y - l}Q${CX + w} ${y - l * .6} ${CX + w * .4} ${y - l * .4}L${CX + w * .35} ${y + 14}H${CX - w * .35}L${CX - w * .4} ${y - l * .4}Q${CX - w} ${y - l * .6} ${CX} ${y - l}Z`, lg([[0, mix(base, "#fff", .15)], [1, mix(base, "#000", .7)]], 0, 0, 1, 0), `transform="rotate(${a} ${CX} ${y})"`); g += hand(-52, 52, 9) + hand(12, 80, 7) + el(CX, y, 7, 7, au); break;
      }
      case "moonlake": {
        g += area(lg([[0, mix(base, "#03051a", .55)], [.5, base], [.62, mix(base, acc, .45)]])); for (let i = 0; i < 30; i++) { const q = .5 + r() * 1.3; g += el(X0 + r() * W, r() * 200, q, q, hi, `opacity="${f1(.3 + r() * .6)}"`); }
        g += el(CX, 158, 150, 150, glow("#fff0c8", .6)) + el(CX, 158, 72, 72, rg([[0, "#fffef4"], [.6, mix(acc, "#fff6d6", .75)], [1, mix(acc, "#fff0c0", .35)]], .4, .35, .75)); [[140, 140, 14], [184, 170, 19], [150, 192, 9], [176, 124, 7]].forEach(([x, y, q]) => { g += el(x, y, q, q * .9, rg([[0, mix(acc, "#c8b088", .5), .42], [1, mix(acc, "#c8b088", .5), .06]])); });
        g += pa(`M${X0} 246L62 214L96 236L128 218L170 244L216 208L252 234L300 206V262H${X0}Z`, lg([[0, mix(base, "#8090c0", .3)], [1, mix(base, "#000", .45)]])) + `<rect x="${X0}" y="258" width="${W}" height="142" fill="${lg([[0, mix(base, acc, .45)], [.3, base], [1, mix(base, "#02030f", .7)]])}"/>`;
        for (let i = 0; i < 15; i++) { const w = 62 - i * 1.6 + r() * 16; g += el(CX - 8 + r() * 16, 266 + i * 9, w * (.4 + r() * .6), 2.4, mix(acc, "#fff8dc", .6), `opacity="${f1(.75 - i * .035)}"`); }
        for (let i = 0; i < 16; i++) { const x = i < 9 ? 28 + r() * 48 : 258 + r() * 42, h = 60 + r() * 80, b = -10 + r() * 20; g += pa(`M${f1(x)} 400Q${f1(x + b * .3)} ${f1(400 - h * .6)} ${f1(x + b)} ${f1(400 - h)}Q${f1(x + 4 + b * .3)} ${f1(400 - h * .6)} ${f1(x + 5)} 400Z`, lg([[0, mix(base, "#5a8a70", .4)], [1, mix(base, "#000", .75)]])); } break;
      }
      case "volcano": {
        g += area(lg([[0, mix(base, "#08040c", .6)], [.5, mix(base, "#5a1420", .5)], [.8, mix(acc, "#e0502a", .5)], [1, mix(base, "#1a0608", .7)]])) + el(163, 150, 130, 120, glow("#ff9a4a", .8));
        for (let i = 0; i < 22; i++) { const k = i / 21; g += el(163 + (r() - .5) * 190 * (1 - k), 14 + k * 105, 48 - k * 28, 26 - k * 11, rg([[0, mix(base, "#d8684a", k * .5), .75], [1, mix(base, "#1a0a14", .6), 0]])); }
        g += pa(`M${X0} 340L74 290L140 152Q163 166 186 152L240 284L300 336V400H${X0}Z`, lg([[0, mix(base, "#7a3040", .5)], [.4, mix(base, "#1c0a14", .7)], [1, "#0a0408"]])); const la = lg([[0, "#fff6c0"], [.3, "#ffb040"], [.75, "#e0401a"], [1, "#7a1408"]]);
        g += pa("M140 152Q163 166 186 152Q180 166 176 182Q190 226 178 268Q196 312 214 344Q188 330 170 288Q168 250 162 226Q152 260 138 282Q130 312 104 340Q116 300 130 270Q148 224 150 184Q146 166 140 152Z", la) + pa("M163 156C140 118 156 96 150 62C170 86 166 100 174 78C186 104 180 132 163 156Z", la); for (let i = 0; i < 34; i++) { const a = -Math.PI * (.1 + r() * .8), l = 30 + r() * 120, q = 1 + r() * 2.2; g += el(163 + Math.cos(a) * l, 150 + Math.sin(a) * l, q * 2, q * 2, glow("#ffd070", 1)); } break;
      }
      case "wisteria": {
        g += area(lg([[0, mix(base, "#fff", .35)], [.5, mix(base, "#e8d8f4", .25)], [1, mix(base, "#000", .3)]])) + el(180, 300, 150, 130, glow("#fff6e0", .4));
        const c = mix(base, "#a884e0", .5), fs = [[0, mix(c, "#fff", .75)], [.5, mix(c, "#fff", .3)], [1, mix(c, "#2a1450", .35)]], f = [lg(fs), lg([[0, mix(c, "#fff", .5)], [1, mix(c, "#2a1450", .5)]]), lg([[0, "#fff8ff"], [1, mix(c, "#fff", .25)]])];
        for (let k = 0; k < 9; k++) { const x = 34 + ((k * 5) % 9) * 32, l = 130 + r() * 150, y0 = 8 + r() * 14; for (let y = 0; y < l; y += 7.5) { const t = y / l, w = 17 * Math.sin(Math.PI * Math.min(1, .28 + t * .72)); for (let i = 0; i < 3; i++) { const px = x + (r() - .5) * 2 * w, s = 7.4 * (1 - t * .5); g += el(px, y0 + y, s * .62, s, f[Math.floor(r() * 3)], `transform="rotate(${f1((px - x) * -2)} ${f1(px)} ${f1(y0 + y)})" opacity=".92"`); } } }
        for (let i = 0; i < 26; i++) { const x = X0 + r() * W, l = 20 + r() * 16; g += pa(`M0 0Q${f1(l * .5)} -7 ${f1(l)} 0Q${f1(l * .5)} 7 0 0Z`, lg([[0, mix("#bfe08a", base, .15)], [1, mix("#2e6a3a", base, .3)]], 0, 0, 1, 0), `transform="translate(${f1(x)} ${f1(r() * 22)}) rotate(${f1(20 + r() * 130)})"`); } break;
      }
      case "curtain": {
        g += area(lg([[0, mix(base, "#000", .75)], [1, mix(base, "#000", .5)]])) + pa("M120 0H206L258 400H68Z", lg([[0, mix(acc, "#fff", .6), .5], [1, mix(acc, "#fff", .5), .1]])) + el(163, 344, 104, 20, glow(mix(acc, "#fff", .6), .8));
        const fo = [[0, mix(base, "#000", .5)], [.35, mix(base, "#fff", .28)], [.6, base], [1, mix(base, "#000", .65)]], cu = lg(fo, 0, 0, 1, 0);
        for (const s of [1, -1]) { const e = (x) => s > 0 ? x : 326 - x; for (let i = 0; i < 5; i++) { const a = 26 + i * 18, b = a + 21; g += pa(`M${e(a)} 0H${e(b)}Q${e(b - 4 - i * 5)} 160 ${e(30 + i * 5.500)} 238Q${e(32 + i * 9)} 320 ${e(30 + i * 13)} 400H${e(18 + i * 13)}Q${e(24 + i * 8)} 320 ${e(25 + i * 5)} 238Q${e(a - 4 - i * 4)} 160 ${e(a)} 0Z`, cu); } g += pa(`M${e(24)} 230Q${e(44)} 246 ${e(60)} 228V240Q${e(44)} 258 ${e(24)} 242Z`, gold()) + pa(`M${e(56)} 236L${e(48)} 272H${e(66)}Z`, gold()) + el(e(57), 238, 5, 5, gold()); }
        for (let i = 0; i < 5; i++) { const x = 26 + i * 55; g += pa(`M${x} 0H${x + 56}V30Q${x + 28} 78 ${x} 30Z`, lg([[0, mix(base, "#000", .45)], [.5, mix(base, "#fff", .22)], [1, mix(base, "#000", .35)]])) + pa(`M${x} 30Q${x + 28} 78 ${x + 56} 30V36Q${x + 28} 86 ${x} 36Z`, gold()); } break;
      }
      case "rosewindow": {
        g += area(rg([[0, mix(base, "#000", .2)], [1, mix(base, "#000", .75)]], .5, .45, .8)); const y = 170, C = ["#c22a48", "#2a5cc0", "#d89a2a", "#2a946c", "#8a3cb0", "#3aa0c8"].map((c) => mix(c, base, .18)).map((c) => rg([[0, mix(c, "#fff", .72)], [.55, mix(c, "#fff", .15)], [1, mix(c, "#000", .35)]], .5, .4, .7));
        g += el(CX, y, 142, 142, glow(mix(acc, "#fff", .4), .5)) + el(CX, y, 114, 114, gold()) + el(CX, y, 107, 107, mix(base, "#050308", .75));
        for (let i = 0; i < 24; i++) g += el(CX, y - 97, 7.5, 7.5, C[i % 6], `transform="rotate(${i * 15} ${CX} ${y})"`);
        for (let i = 0; i < 12; i++) { const t = `transform="rotate(${i * 30} ${CX} ${y})"`; g += pa(`M${CX} ${y - 38}C${CX - 13} ${y - 54} ${CX - 17} ${y - 70} ${CX - 15} ${y - 76}A15.500 13 0 0 1 ${CX + 15} ${y - 76}C${CX + 17} ${y - 70} ${CX + 13} ${y - 54} ${CX} ${y - 38}Z`, C[i % 2 ? 1 : 0], t) + el(CX, y - 72, 6.4, 6.4, C[2], t); }
        for (let i = 0; i < 6; i++) g += el(CX, y - 22, 9, 13, C[i % 2 ? 3 : 4], `transform="rotate(${i * 60 + 15} ${CX} ${y})"`); g += el(CX, y, 9, 9, C[2]); break;
      }
    }

    /* ---------- 地模様 ---------- */
    const pat = (w, h, body, op = .2, pid = "pt") => { d += `<pattern id="${id}${pid}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`; g += `<rect x="${X0}" width="${W}" height="400" fill="url(#${id}${pid})" opacity="${f1(Math.min(.8, op * 1.7))}"/>` + area(lg([[0, "#fff", .1], [.45, "#fff", 0], [1, "#04040e", .22]], 0, 0, .6, 1)); };
    switch (P.pattern) {
      case "damask": pat(64, 92, `<g fill="${acc}">${[[32, 46], [0, 0], [64, 0], [0, 92], [64, 92]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 -36C10 -26 9 -16 0 -8C-9 -16 -10 -26 0 -36ZM0 -6C8 -14 22 -12 22 0C22 9 12 10 9 4C10 14 4 22 0 30C-4 22 -10 14 -9 4C-12 10 -22 9 -22 0C-22 -12 -8 -14 0 -6Z"/><path d="M12 14C20 14 24 20 22 28C15 27 11 22 12 14ZM-12 14C-20 14 -24 20 -22 28C-15 27 -11 22 -12 14Z"/></g>`).join("")}</g>`, .24); break;
      case "peacock": { const a = rg([[0, mix(acc, "#fff", .4)], [.22, mix(base, "#000", .5)], [.42, mix(base, "#38c0c0", .55)], [.7, acc], [1, acc, .1]], .5, .4, .5); pat(44, 44, [[22, 14], [0, 36], [44, 36], [0, -8], [44, -8]].map(([x, y]) => el(x, y, 15, 19, a)).join(""), .5); break; }
      case "dots": pat(24, 24, `<circle cx="6" cy="6" r="2.6" fill="${acc}"/><circle cx="18" cy="18" r="2.6" fill="${acc}"/>`); break;
      case "diamonds": pat(26, 26, `<path d="M13 1L25 13L13 25L1 13Z" fill="none" stroke="${acc}" stroke-width="1"/><circle cx="13" cy="13" r="1.6" fill="${acc}"/>`); break;
      case "stripes": pat(18, 18, `<path d="M0 18L18 0" stroke="${acc}" stroke-width="3"/>`, .14); break;
      case "waves": pat(40, 20, `<path d="M0 20A20 20 0 0 1 40 20M6 20A14 14 0 0 1 34 20M12 20A8 8 0 0 1 28 20M-20 10A20 20 0 0 1 20 10M20 10A20 20 0 0 1 60 10" fill="none" stroke="${acc}" stroke-width="1.2"/>`, .22); break;
      case "stars": pat(40, 40, `<path d="${star4(10, 10, 4)}${star4(30, 28, 3)}" fill="${acc}"/><circle cx="28" cy="8" r="1" fill="${acc}"/>`, .3); break;
      case "scales": pat(24, 14, `<path d="M0 14A12 12 0 0 1 24 14M-12 7A12 12 0 0 1 12 7M12 7A12 12 0 0 1 36 7" fill="none" stroke="${acc}" stroke-width="1.1"/>`, .22); break;
      case "checks": pat(30, 30, `<rect width="15" height="15" fill="${acc}"/><rect x="15" y="15" width="15" height="15" fill="${acc}"/>`, .1); break;
      case "lattice": pat(28, 28, `<path d="M0 0L28 28M28 0L0 28" stroke="${acc}" stroke-width="1"/><circle cx="14" cy="14" r="2" fill="${acc}"/>`, .2); break;
      case "vines": pat(60, 60, `<path d="M0 30C15 10 30 50 45 30S60 30 60 30" fill="none" stroke="${acc}" stroke-width="1.4"/><path d="M15 18c6-6 12-4 12 2c-6 2-10 2-12-2ZM45 42c-6 6-12 4-12-2c6-2 10-2 12 2Z" fill="${acc}"/>`, .2); break;
      case "hexes": pat(30, 26, `<path d="M8 0H22L30 13L22 26H8L0 13Z" fill="none" stroke="${acc}" stroke-width="1"/>`, .2); break;
      case "rays": for (let i = 0; i < 24; i++) { const a0 = i * Math.PI / 12, a1 = a0 + Math.PI / 24; g += `<path d="M${CX} 200L${f1(CX + Math.cos(a0) * 420)} ${f1(200 + Math.sin(a0) * 420)}L${f1(CX + Math.cos(a1) * 420)} ${f1(200 + Math.sin(a1) * 420)}Z" fill="${acc}" opacity=".07"/>`; } break;
      case "hearts": pat(36, 36, `<path d="M9 14C3 9 5 4 9 7C13 4 15 9 9 14ZM27 32C21 27 23 22 27 25C31 22 33 27 27 32Z" fill="${acc}"/>`, .22); break;
      case "crosses": pat(26, 26, `<path d="M6 3V9M3 6H9M19 16V22M16 19H22" stroke="${acc}" stroke-width="1.6" stroke-linecap="round"/>`, .3); break;
      case "asanoha": {
        const s = 30, h = s * .866; let p = "";
        for (let j = -1; j < 400 / h + 1; j++) for (let i = -1; i < W / s + 2; i++) {
          const ox = X0 + i * s + (j % 2 ? s / 2 : 0), oy = j * h;
          const A = [ox, oy], B = [ox + s, oy], C = [ox + s / 2, oy + h], D = [ox + s * 1.5, oy + h];
          [[A, B, C], [B, D, C]].forEach(([a, b, cc]) => { const gx = (a[0] + b[0] + cc[0]) / 3, gy = (a[1] + b[1] + cc[1]) / 3; p += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}L${f1(cc[0])} ${f1(cc[1])}ZM${f1(gx)} ${f1(gy)}L${f1(a[0])} ${f1(a[1])}M${f1(gx)} ${f1(gy)}L${f1(b[0])} ${f1(b[1])}M${f1(gx)} ${f1(gy)}L${f1(cc[0])} ${f1(cc[1])}`; });
        }
        d += `<clipPath id="${id}ac"><rect x="${X0}" width="${W}" height="400"/></clipPath>`;
        g += `<path d="${p}" fill="none" stroke="${acc}" stroke-width=".9" opacity=".22" clip-path="url(#${id}ac)"/>`;
        break;
      }
      case "shippo": pat(24, 24, `<circle cx="12" cy="12" r="12" fill="none" stroke="${acc}" stroke-width="1"/><circle cx="0" cy="0" r="12" fill="none" stroke="${acc}" stroke-width="1"/><circle cx="24" cy="0" r="12" fill="none" stroke="${acc}" stroke-width="1"/><circle cx="0" cy="24" r="12" fill="none" stroke="${acc}" stroke-width="1"/><circle cx="24" cy="24" r="12" fill="none" stroke="${acc}" stroke-width="1"/>`, .22); break;
      case "clouds": pat(64, 44, `<path d="M6 20c0-8 10-10 14-4c2-8 14-8 16 0c6-2 10 4 6 8H8c-2 0-2-2-2-4Z M38 40c0-6 8-8 11-3c2-6 11-6 12 0" fill="none" stroke="${acc}" stroke-width="1.2"/><path d="M14 22c3-3 7-3 9 0" fill="none" stroke="${acc}" stroke-width="1"/>`, .24); break;
      case "zigzag": pat(20, 14, `<path d="M0 10L5 4L10 10L15 4L20 10" fill="none" stroke="${acc}" stroke-width="1.6"/>`, .22); break;
      case "plaid":
        pat(40, 40, `<rect y="12" width="40" height="8" fill="${acc}"/><rect x="12" width="8" height="40" fill="${acc}"/><rect y="30" width="40" height="2" fill="${acc}"/><rect x="30" width="2" height="40" fill="${acc}"/>`, .14);
        break;
      case "florets": pat(34, 34, `<g fill="${acc}">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${f1(9 + Math.cos(a * Math.PI / 180) * 3)}" cy="${f1(9 + Math.sin(a * Math.PI / 180) * 3)}" r="2.2"/>`).join("")}<circle cx="26" cy="26" r="1.6"/></g><circle cx="9" cy="9" r="1.4" fill="${hi}"/>`, .3); break;
      case "ripples": pat(40, 40, `<circle cx="20" cy="20" r="5" fill="none" stroke="${acc}"/><circle cx="20" cy="20" r="10" fill="none" stroke="${acc}" stroke-opacity=".7"/><circle cx="20" cy="20" r="15" fill="none" stroke="${acc}" stroke-opacity=".4"/>`, .22); break;
      case "bricks": pat(32, 16, `<path d="M0 .5H32M0 8.5H32M.5 0V8M16.5 8V16" stroke="${acc}" stroke-width="1"/>`, .2); break;
      case "triangles": pat(20, 18, `<path d="M0 18L10 0L20 18Z" fill="${acc}"/>`, .1); break;
      case "crescents": pat(36, 36, `<path d="${crescentPath(10, 10, 4.5)}${crescentPath(27, 27, 3.5)}" fill="${acc}"/>`, .3); break;
    }

    /* ---------- ちらし ---------- */
    const scatter = (n, fn) => { for (let i = 0; i < n; i++) g += fn(X0 + 10 + r() * (W - 20), 10 + r() * 380, r()); };
    const rot = (k, x, y) => `transform="rotate(${f1(k * 360)} ${f1(x)} ${f1(y)})"`;
    switch (P.sparkle) {
      case "sunago": { const au = gold(); for (let i = 0; i < 230; i++) { const e = i % 3, x = X0 + r() * W, y = e === 2 ? r() * 400 : (e ? 400 - r() * r() * 170 : r() * r() * 170), s = .7 + r() * (i % 9 ? 1.6 : 5); g += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" fill="${au}" opacity="${f1(.4 + r() * .6)}" transform="rotate(${f1(r() * 90)} ${f1(x)} ${f1(y)})"/>`; } break; }
      case "shooting": { const tl = lg([[0, "#fff", 0], [1, "#fffbe4", .95]], 1, 0, 0, 0); scatter(9, (x, y, k) => { const l = 40 + k * 60, yy = y * .7; return `<g transform="translate(${f1(x)} ${f1(yy)}) rotate(-32)">${pa(`M0 -1.500L${f1(l)} 0L0 1.500Z`, tl)}</g>` + el(x, yy, 6, 6, glow("#fff6d0", .9)) + pa(star4(x, yy, 3 + k * 3), hi); }); break; }
      case "bokeh": { const b = [hi, acc, mix(base, "#fff", .5)].map((c) => rg([[0, c, .16], [.8, c, .3], [.95, c, .42], [1, c, 0]])); scatter(20, (x, y, k) => el(x, y, 7 + k * 21, 7 + k * 21, b[Math.floor(k * 97) % 3])); break; }
      case "stars": scatter(22, (x, y, k) => { const s = 3 + k * k * 9; return el(x, y, s * 1.6, s * 1.6, glow("#fff2c8", .6)) + pa(star4(x, y, s), hi); }); break;
      case "glitter": scatter(26, (x, y, k) => { const s = 3 + k * k * 15; return el(x, y, s, s, glow("#fff", .7)) + pa(star4(x, y, s * 1.2), "#fff", `opacity=".9"`) + pa(star4(x, y, s * .6), hi, `transform="rotate(45 ${f1(x)} ${f1(y)})"`); }); break;
      case "petals": { const f = lg([[0, mix(acc, "#fff", .75)], [1, mix(acc, "#ff9ab8", .55)]]); scatter(26, (x, y, k) => { const s = 5 + k * 6; return pa(`M0 ${f1(-s)}Q${f1(s * .8)} ${f1(-s * .2)} 0 ${f1(s)}Q${f1(-s * .7)} ${f1(s * .1)} 0 ${f1(-s)}Z`, f, `transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(k * 997 % 360)})" opacity="${f1(.6 + k * .4)}"`); }); break; }
      case "sakura": { const c = mix(acc, "#ffb0cc", .75), f = rg([[0, mix(c, "#d8407a", .35)], [.4, c], [1, "#fff"]], .5, 1, 1); scatter(17, (x, y, k) => { const s = 5 + k * 9, a = k * 997 % 72; let q = ""; for (let i = 0; i < 5; i++) q += pa(`M0 0C${f1(-s * .6)} ${f1(-s * .4)} ${f1(-s * .45)} ${f1(-s)} ${f1(-s * .14)} ${f1(-s)}L0 ${f1(-s * .82)}L${f1(s * .14)} ${f1(-s)}C${f1(s * .45)} ${f1(-s)} ${f1(s * .6)} ${f1(-s * .4)} 0 0Z`, f, `transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a + i * 72)})"`); return q + el(x, y, s * .15, s * .15, "#ffe08a"); }); break; }
      case "bubbles": { const f = rg([[0, "#fff", .03], [.72, "#fff", .14], [.95, "#fff", .7], [1, "#fff", .25]]); scatter(24, (x, y, k) => { const s = 3 + k * k * 18; return el(x, y, s, s, f) + el(x - s * .4, y - s * .42, s * .24, s * .15, "#fff", `opacity=".9" transform="rotate(-38 ${f1(x - s * .4)} ${f1(y - s * .42)})"`); }); break; }
      case "snow": scatter(30, (x, y, k) => { if (k < .55) return el(x, y, 1.5 + k * 5, 1.5 + k * 5, rg([[0, "#fff", .95], [1, "#fff", 0]])); const s = k * 11; let q = ""; for (let i = 0; i < 6; i++) q += `<path d="M-.700 0L-.400 ${f1(-s)}H.400L.700 0ZM-.500 ${f1(-s * .5)}L${f1(-s * .3)} ${f1(-s * .8)}L${f1(-s * .22)} ${f1(-s * .84)}L.500 ${f1(-s * .55)}L${f1(s * .22)} ${f1(-s * .84)}L${f1(s * .3)} ${f1(-s * .8)}Z" transform="rotate(${i * 60})"/>`; return `<g fill="#fff" opacity=".85" transform="translate(${f1(x)} ${f1(y)})">${q}</g>`; }); break;
      case "rain": { const f = lg([[0, "#fff", 0], [1, "#e8f4ff", .85]]); scatter(64, (x, y, k) => { const l = 14 + k * 30; return pa(`M${f1(x)} ${f1(y)}L${f1(x - l * .28 - .8)} ${f1(y + l)}h1.800Z`, f); }); break; }
      case "leaves": { const f = [[mix(acc, "#fff", .5), mix(acc, "#a0401a", .4)], [mix(acc, "#e0603a", .5), mix(acc, "#5a1a14", .6)], [mix(acc, "#c8d878", .5), mix(acc, "#3a6a30", .6)]].map((c) => lg([[0, c[0]], [1, c[1]]], 0, 0, 1, 1)); scatter(21, (x, y, k) => { const l = 9 + k * 12; return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(k * 997 % 360)})">` + pa(`M${f1(-l)} 0Q${f1(-l * .2)} ${f1(-l * .75)} ${f1(l)} 0Q${f1(-l * .2)} ${f1(l * .75)} ${f1(-l)} 0Z`, f[Math.floor(k * 91) % 3]) + pa(`M${f1(-l * 1.35)} -.600L${f1(l * .8)} 0L${f1(-l * 1.35)} .600Z`, "#3a1c0c", `opacity=".45"`) + "</g>"; }); break; }
      case "embers": scatter(44, (x, y, k) => { const s = 1.5 + k * k * 7; return el(x, y, s * 1.7, s * 1.7, glow("#ff9a4a", .95)) + el(x, y, s * .4, s * .4, "#fff0c0"); }); break;
      case "moons": scatter(8, (x, y, k) => `<g opacity="${f1(.4 + k * .45)}">${emblemSVG("moon", x, y, 4 + k * 5, hi, hi)}</g>`); break;
      case "hearts": scatter(12, (x, y, k) => `<g opacity="${f1(.45 + k * .4)}" transform="rotate(${f1(-25 + k * 50)} ${f1(x)} ${f1(y)})">${emblemSVG("heart", x, y, 4 + k * 5, mix(acc, "#ff7aa0", .5), mix(acc, "#ff7aa0", .5))}</g>`); break;
      case "feathers": scatter(9, (x, y, k) => `<g opacity="${f1(.4 + k * .4)}" ${rot(k, x, y)}>${emblemSVG("feather", x, y, 6 + k * 8, hi, hi)}</g>`); break;
      case "notes": scatter(10, (x, y, k) => `<g opacity="${f1(.4 + k * .45)}">${emblemExtra("note", x, y, 5 + k * 5, hi, hi)}</g>`); break;
      case "butterflies": scatter(8, (x, y, k) => `<g opacity="${f1(.45 + k * .45)}" transform="rotate(${f1(-30 + k * 60)} ${f1(x)} ${f1(y)})">${emblemSVG("butterfly", x, y, 6 + k * 6, mix(acc, "#fff", .3), hi)}</g>`); break;
      case "fireflies": scatter(24, (x, y, k) => { const s = 7 + k * 16; return el(x, y, s, s, glow(mix(acc, "#e8ff8a", .6), .85)) + el(x, y, 1.7, 1.7, "#fffff0"); }); break;
      case "dust": scatter(60, (x, y, k) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.4 + k * 1.1)}" fill="${hi}" opacity="${f1(.2 + k * .5)}"/>`); break;
    }

    /* ---------- 背 ---------- */
    const spineRect = `<rect width="34" height="400" rx="6" fill="${lg([[0, mix(dark, "#000", .35)], [.4, mix(dark, "#fff", .22)], [1, mix(dark, "#000", .3)]], 0, 0, 1, 0)}"/>`;
    const ks = g.length;
    switch (P.spine) {
      case "tooled": { const au = gold(); g += `<rect width="34" height="400" rx="6" fill="${lg([[0, mix(dark, "#000", .4)], [.45, mix(dark, "#fff", .2)], [1, mix(dark, "#000", .3)]], 0, 0, 1, 0)}"/>`; [8, 72, 136, 200, 264, 328, 388].forEach((y, i) => { g += `<rect y="${y}" width="34" height="3" fill="${au}"/>`; if (i < 6) { const c = y + 33; for (let k = 0; k < 4; k++) g += el(17, c - 8, 3.2, 7, au, `transform="rotate(${k * 90} 17 ${c})"`); g += el(17, c, 2.4, 2.4, hi) + `<rect y="${y + 5}" width="34" height="1.200" fill="${au}"/>`; } }); break; }
      case "plain": g += spineRect; break;
      case "banded": g += spineRect + [70, 110, 290, 330].map((y) => `<rect x="0" y="${y}" width="34" height="8" fill="${metal}"/>`).join(""); break;
      case "gilt": g += spineRect + `<path d="M38 0V400M42 0V400" stroke="${acc}" stroke-width="1.4" opacity=".85"/>`; break;
      case "studs": g += spineRect + [30, 100, 170, 240, 310, 370].map((y) => `<circle cx="17" cy="${y}" r="4" fill="${metal}" stroke="#3a2a14" stroke-width=".8"/>`).join(""); break;
      case "raised": g += spineRect + [60, 130, 200, 270, 340].map((y) => `<rect x="0" y="${y - 5}" width="34" height="10" rx="2" fill="${mix(dark, "#fff", .14)}"/><path d="M0 ${y - 5}H34" stroke="#fff" stroke-opacity=".3"/><path d="M0 ${y + 5}H34" stroke="#000" stroke-opacity=".45" stroke-width="1.5"/>`).join(""); break;
      case "stitched": g += spineRect + `<path d="M38 8V392" stroke="${acc}" stroke-width="1.8" stroke-dasharray="6 4" opacity=".85"/><path d="M6 8V392" stroke="${acc}" stroke-width="1.2" stroke-dasharray="4 4" opacity=".55"/>`; break;
      case "wajitoji": {
        const tc = mix(acc, "#fff", .3), ys = [52, 146, 254, 348];
        g += `<rect x="0" y="0" width="22" height="22" fill="${mix(acc, base, .4)}"/><rect x="0" y="378" width="22" height="22" fill="${mix(acc, base, .4)}"/>`;
        g += `<path d="M16 ${ys[0]}V${ys[3]}M16 ${ys[0]}V0M16 ${ys[3]}V400" stroke="${tc}" stroke-width="2.6"/>` + ys.map((y) => `<path d="M0 ${y}H16" stroke="${tc}" stroke-width="2.6"/><circle cx="16" cy="${y}" r="2.6" fill="#1a1410"/>`).join("") + `<path d="M0 22H16" stroke="${tc}" stroke-width="2.6"/><path d="M0 378H16" stroke="${tc}" stroke-width="2.6"/>`;
        break;
      }
      case "chain": { g += spineRect; for (let y = 6; y < 400; y += 16) g += (y / 16 | 0) % 2 ? `<rect x="15" y="${y}" width="4" height="14" rx="2" fill="${metal}"/>` : `<rect x="11" y="${y}" width="12" height="14" rx="6" fill="none" stroke="${metal}" stroke-width="3"/>`; break; }
      case "cloth": {
        const cc = mix(acc, base, .55);
        d += `<pattern id="${id}sc" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4M0 2H4" stroke="#000" stroke-opacity=".15"/></pattern>`;
        g += `<rect width="52" height="400" rx="6" fill="${cc}"/><rect width="52" height="400" rx="6" fill="url(#${id}sc)"/><path d="M52 0V400" stroke="#000" stroke-opacity=".35" stroke-width="2"/><path d="M54 0V400" stroke="${acc}" stroke-opacity=".6"/>`;
        break;
      }
    }

    lift(ks, 1, 1.4, .3);

    /* ---------- 帯 ---------- */
    const k1 = g.length;
    const hband = (y, h) => `<rect x="${X0}" y="${y}" width="${W}" height="${h}" fill="${acc}" opacity=".85"/><rect x="${X0}" y="${y + h + 4}" width="${W}" height="2" fill="${acc}" opacity=".55"/>`;
    switch (P.band) {
      case "top": g += hband(28, 20); break;
      case "bottom": g += hband(352, 20); break;
      case "both": g += hband(28, 16) + hband(356, 16); break;
      case "middle": g += hband(186, 28); break;
      case "sash": g += `<path d="M${X0} 310L300 150V196L${X0} 356Z" fill="${acc}" opacity=".8"/>`; break;
      case "vertical": g += `<rect x="226" y="0" width="24" height="400" fill="${acc}" opacity=".8"/><rect x="254" y="0" width="2" height="400" fill="${acc}" opacity=".55"/>`; break;
      case "cross": g += `<rect x="${X0}" y="188" width="${W}" height="22" fill="${acc}" opacity=".75"/><rect x="152" y="0" width="22" height="400" fill="${acc}" opacity=".75"/>`; break;
      case "wave": { let p = `M${X0} 352`; for (let x = X0; x < 300; x += 28) p += `q7 -10 14 0t14 0`; g += `<path d="${p}V400H${X0}Z" fill="${acc}" opacity=".7"/><path d="${p.replace(/352/, "342")}" fill="none" stroke="${acc}" stroke-width="2" opacity=".5"/>`; break; }
      case "corner": g += `<path d="M216 0H300V84Z" fill="${acc}" opacity=".85"/><path d="M204 0H212L300 88V96Z" fill="${acc}" opacity=".5"/><path d="M${X0} 316V400H110Z" fill="${acc}" opacity=".85"/><path d="M${X0} 304V312L118 400H110Z" fill="${acc}" opacity=".5"/>`; break;
      case "lines": [34, 40, 46, 354, 360, 366].forEach((y, i) => { g += `<path d="M${X0} ${y}H300" stroke="${acc}" stroke-width="${i % 3 === 1 ? 2.4 : 1}" opacity=".8"/>`; }); break;
      case "lace": {
        g += `<rect x="${X0}" y="364" width="${W}" height="36" fill="${hi}" opacity=".7"/>`;
        for (let x = X0 + 6; x < 300; x += 12) g += `<circle cx="${x}" cy="364" r="6" fill="${hi}" opacity=".7"/><circle cx="${x}" cy="376" r="2" fill="${base}" opacity=".7"/>`;
        g += `<path d="M${X0} 388H300" stroke="${base}" stroke-opacity=".4" stroke-dasharray="2 3"/>`;
        break;
      }
    }

    lift(k1, 0, 3, .22);
    let k0 = g.length;
    const cornersAt = (fn) => [[X0, 0, 1, 1], [300, 0, -1, 1], [X0, 400, 1, -1], [300, 400, -1, -1]].map(([x, y, sx, sy]) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${fn()}</g>`).join("");
    /* ---------- 枠 ---------- */
    const { x: fx0, y: fy0, w: fw, h: fh } = FR;
    const wavy = (ins, amp, period, fn, sw, extra = "") => { const pts = perimPts(ins, period / 8); const pd = pts.map(([x, y, nx, ny], i) => { const o = amp * fn(i / 8); return `${i ? "L" : "M"}${f1(x + nx * o)} ${f1(y + ny * o)}`; }).join("") + "Z"; return `<path d="${pd}" fill="none" stroke="${acc}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`; };
    switch (P.frame) {
      case "relief": { const a = gold(), b = lg([[0, mix(acc, "#2a1406", .6)], [.5, mix(acc, "#2a1406", .2)], [1, mix(acc, "#fff", .5)]], 0, 0, 1, 1), ring = (k, w, f) => pa(`M${fx0 + k} ${fy0 + k}H${fx0 + fw - k}V${fy0 + fh - k}H${fx0 + k}ZM${fx0 + k + w} ${fy0 + k + w}V${fy0 + fh - k - w}H${fx0 + fw - k - w}V${fy0 + k + w}Z`, f); g += ring(-4, 4, b) + ring(0, 12, a) + ring(12, 3, b); perimPts(6, 17).forEach(([x, y, nx]) => { g += el(x, y, nx ? 3 : 5.4, nx ? 5.4 : 3, b, `opacity=".8"`) + el(x - .8, y - .8, nx ? 1.4 : 3, nx ? 3 : 1.4, hi, `opacity=".7"`); }); break; }
      case "jewels": { const a = gold(), gs = GEMS.map(gemF), pe = gemF("#e8e0d8"); g += pa(`M${fx0 - 6} ${fy0 - 6}H${fx0 + fw + 6}V${fy0 + fh + 6}H${fx0 - 6}ZM${fx0 + 14} ${fy0 + 14}V${fy0 + fh - 14}H${fx0 + fw - 14}V${fy0 + 14}Z`, a); perimPts(4, 23).forEach(([x, y, nx], i) => { if (i % 2) g += el(x, y, 3.4, 3.4, pe); else { const w = nx ? 5.6 : 8, h = nx ? 8 : 5.6; g += el(x, y, w + 2, h + 2, mix(acc, "#2a1406", .55)) + el(x, y, w, h, gs[(i / 2) % 4]); } }); break; }
      case "embroidery": { // 糸の目を重ねた刺繍の花づな
        const C = [mix(acc, "#fff", .2), mix(base, "#e07890", .65), mix(base, "#78a8e0", .6)], ro = (x, y, s, c, a0) => { let o = ""; for (let k = 0; k < 14; k++) o += el(x, y - s * .6, s * .15, s * .46, k % 2 ? c : mix(c, "#fff", .4), `transform="rotate(${f1(k * 25.7 + a0)} ${f1(x)} ${f1(y)})"`); return o + el(x, y, s * .24, s * .24, mix(acc, "#fff", .45)); }, lf = lg([[0, mix(base, "#b8e08a", .7)], [1, mix(base, "#2e6a3a", .7)]], 0, 0, 1, 0);
        perimPts(7, 12).forEach(([x, y, nx, ny], i) => { const a = Math.atan2(nx, -ny) * 180 / Math.PI; g += pa("M0 0Q6 -6 14 -5Q9 2 0 0ZM0 0Q6 6 14 5Q9 -2 0 0Z", lf, `transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"`); if (i % 4 === 0) g += ro(x, y, i % 8 ? 9 : 13, C[(i / 4) % 3], i * 7); }); break;
      }
      case "arabesque": { const a = gold(), bg = lg([[0, mix(base, "#1c4fa8", .45)], [1, mix(base, "#0a1440", .6)]], 0, 0, 1, 1); g += pa(`M${fx0 - 6} ${fy0 - 6}H${fx0 + fw + 6}V${fy0 + fh + 6}H${fx0 - 6}ZM${fx0 + 18} ${fy0 + 18}V${fy0 + fh - 18}H${fx0 + fw - 18}V${fy0 + 18}Z`, bg, `opacity=".9"`); [[-6, 2.2], [16, 2.2]].forEach(([k, w]) => { g += pa(`M${fx0 + k} ${fy0 + k}H${fx0 + fw - k}V${fy0 + fh - k}H${fx0 + k}ZM${fx0 + k + w} ${fy0 + k + w}V${fy0 + fh - k - w}H${fx0 + fw - k - w}V${fy0 + k + w}Z`, a); }); perimPts(6, 19).forEach(([x, y, nx, ny], i) => { const t = `transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(Math.atan2(nx, -ny) * 180 / Math.PI)})"`; g += pa(i % 2 ? "M0 -8C4 -4 4 4 0 8C-4 4 -4 -4 0 -8Z" : "M-10 0C-6 -8 -2 -7 0 -2C2 -7 6 -8 10 0C6 8 2 7 0 2C-2 7 -6 8 -10 0Z", a, t) + el(x, y, 1.6, 1.6, i % 2 ? hi : "#c22a48"); }); break; }
      case "single": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" fill="none" stroke="${acc}" stroke-width="2.4"/>`; break;
      case "double": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" rx="5" fill="none" stroke="${acc}" stroke-width="2.4" opacity=".9"/><rect x="${fx0 + 9}" y="${fy0 + 9}" width="${fw - 18}" height="${fh - 18}" rx="3" fill="none" stroke="${acc}" stroke-width="1" opacity=".55"/>`; break;
      case "triple": [0, 7, 13].forEach((k, i) => { g += `<rect x="${fx0 + k}" y="${fy0 + k}" width="${fw - k * 2}" height="${fh - k * 2}" fill="none" stroke="${acc}" stroke-width="${[2.6, 1, 1.6][i]}" opacity="${[.95, .6, .8][i]}"/>`; }); break;
      case "rounded": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" rx="26" fill="none" stroke="${acc}" stroke-width="3"/>`; break;
      case "deco": { const st = (k, o) => { const a = fx0 + k, b = fx0 + fw - k, t = fy0 + k, u = fy0 + fh - k, n = 14; return `<path d="M${a + n} ${t}H${b - n}V${t + n}H${b}V${u - n}H${b - n}V${u}H${a + n}V${u - n}H${a}V${t + n}H${a + n}Z" fill="none" stroke="${acc}" stroke-width="${k ? 1 : 2.4}" opacity="${o}"/>`; }; g += st(0, .9) + st(8, .55); break; }
      case "gothic": g += `<path d="M${fx0} ${fy0 + fh}V${fy0 + 120}Q${fx0} ${fy0} ${CX} ${fy0}Q${fx0 + fw} ${fy0} ${fx0 + fw} ${fy0 + 120}V${fy0 + fh}Z" fill="none" stroke="${acc}" stroke-width="2.6"/><path d="M${fx0 + 10} ${fy0 + fh - 10}V${fy0 + 126}Q${fx0 + 10} ${fy0 + 12} ${CX} ${fy0 + 12}Q${fx0 + fw - 10} ${fy0 + 12} ${fx0 + fw - 10} ${fy0 + 126}V${fy0 + fh - 10}Z" fill="none" stroke="${acc}" stroke-width="1" opacity=".55"/>`; break;
      case "dotted": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" rx="4" fill="none" stroke="${acc}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`; break;
      case "rope": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" rx="6" fill="none" stroke="${acc}" stroke-width="5"/><rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" rx="6" fill="none" stroke="${dark}" stroke-width="5" stroke-dasharray="3 5" opacity=".5"/>`; break;
      case "vine": {
        const vine = (x, dir) => { let v = `<path d="M${x} ${fy0 + fh}C${x + dir * 14} 300 ${x - dir * 12} 240 ${x + dir * 8} 180S${x - dir * 10} 60 ${x + dir * 4} ${fy0}" fill="none" stroke="${acc}" stroke-width="2.4"/>`; for (let y = 40; y < 380; y += 36) { const a = (y / 36) % 2 ? 1 : -1; v += `<path d="M${x} ${y}c${a * 14} -5 ${a * 20} -14 ${a * 17} -20c${-a * 10} 2 ${-a * 17} 11 ${-a * 17} 20Z" fill="${acc}" opacity=".85"/>`; } return v; };
        g += vine(fx0, 1) + vine(fx0 + fw, -1); break;
      }
      case "filigree": {
        g += `<path d="M${fx0 + 24} ${fy0}H${fx0 + fw - 24}A24 24 0 0 0 ${fx0 + fw} ${fy0 + 24}V${fy0 + fh - 24}A24 24 0 0 0 ${fx0 + fw - 24} ${fy0 + fh}H${fx0 + 24}A24 24 0 0 0 ${fx0} ${fy0 + fh - 24}V${fy0 + 24}A24 24 0 0 0 ${fx0 + 24} ${fy0}Z" fill="none" stroke="${acc}" stroke-width="2.4"/>`;
        [[CX, fy0], [CX, fy0 + fh]].forEach(([x, y], k) => { const s = k ? -1 : 1; g += `<path d="M${x - 40} ${y}C${x - 30} ${y + s * 14} ${x - 12} ${y + s * 14} ${x} ${y + s * 4}C${x + 12} ${y + s * 14} ${x + 30} ${y + s * 14} ${x + 40} ${y}" fill="none" stroke="${acc}" stroke-width="1.8"/><circle cx="${x}" cy="${y + s * 6}" r="3.5" fill="${acc}"/>`; });
        break;
      }
      case "wave": g += wavy(0, 3.5, 24, (p) => Math.sin(p * TAU), 2.2) + wavy(9, 0, 24, () => 0, 1, `opacity=".5"`); break;
      case "zigzag": g += wavy(0, 4, 16, (p) => 4 * Math.abs(((p + .25) % 1) - .5) - 1, 2) + `<rect x="${fx0 + 10}" y="${fy0 + 10}" width="${fw - 20}" height="${fh - 20}" fill="none" stroke="${acc}" stroke-width="1" opacity=".5"/>`; break;
      case "beads": g += perimPts(0, 12).map(([x, y], i) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${i % 2 ? 2.2 : 3.6}" fill="${i % 2 ? acc : metal}"/>`).join(""); break;
      case "chain": g += perimPts(0, 13).map(([x, y, nx], i) => { const hz = nx === 0; return i % 2 ? `<path d="M${f1(x - (hz ? 6 : 0))} ${f1(y - (hz ? 0 : 6))}L${f1(x + (hz ? 6 : 0))} ${f1(y + (hz ? 0 : 6))}" stroke="${metal}" stroke-width="3.4" stroke-linecap="round"/>` : `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${hz ? 8 : 4}" ry="${hz ? 4 : 8}" fill="none" stroke="${metal}" stroke-width="2.4"/>`; }).join(""); break;
      case "greek": {
        d += `<pattern id="${id}gk" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M1 15V1H15V12H5V5H11V9" fill="none" stroke="${acc}" stroke-width="1.6"/></pattern>`;
        const b = 16;
        g += `<path d="M${fx0} ${fy0}h${fw}v${fh}h${-fw}ZM${fx0 + b} ${fy0 + b}v${fh - b * 2}h${fw - b * 2}v${-(fh - b * 2)}Z" fill="url(#${id}gk)" fill-rule="evenodd" opacity=".85"/><rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" fill="none" stroke="${acc}" stroke-width="1.6"/><rect x="${fx0 + b}" y="${fy0 + b}" width="${fw - b * 2}" height="${fh - b * 2}" fill="none" stroke="${acc}" stroke-width="1.2"/>`;
        break;
      }
      case "thorns": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" fill="none" stroke="${acc}" stroke-width="2"/>` + perimPts(0, 18).map(([x, y, nx, ny], i) => { const s = i % 2 ? 1 : -1, tx = -ny, ty = nx; return `<path d="M${f1(x - tx * 3)} ${f1(y - ty * 3)}L${f1(x + nx * s * 8 + tx * 2)} ${f1(y + ny * s * 8 + ty * 2)}L${f1(x + tx * 3)} ${f1(y + ty * 3)}Z" fill="${acc}"/>`; }).join(""); break;
      case "scallop": g += wavy(0, 5, 20, (p) => -Math.abs(Math.sin(p * Math.PI)), 2.2) + `<rect x="${fx0 + 8}" y="${fy0 + 8}" width="${fw - 16}" height="${fh - 16}" fill="none" stroke="${acc}" stroke-width="1" opacity=".55"/>`; break;
      case "lace": g += wavy(0, 6, 20, (p) => -Math.abs(Math.sin(p * Math.PI)), 1.8) + perimPts(4, 10).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.6" fill="${acc}" opacity=".8"/>`).join("") + `<rect x="${fx0 + 10}" y="${fy0 + 10}" width="${fw - 20}" height="${fh - 20}" fill="none" stroke="${acc}" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>`; break;
      case "notched": { const k = 20, a = fx0, b = fx0 + fw, t = fy0, u = fy0 + fh; const pth = (o) => `M${a + k + o} ${t + o}H${b - k - o}A${k} ${k} 0 0 0 ${b - o} ${t + k + o}V${u - k - o}A${k} ${k} 0 0 0 ${b - k - o} ${u - o}H${a + k + o}A${k} ${k} 0 0 0 ${a + o} ${u - k - o}V${t + k + o}A${k} ${k} 0 0 0 ${a + k + o} ${t + o}Z`; g += `<path d="${pth(0)}" fill="none" stroke="${acc}" stroke-width="2.6"/><path d="${pth(8)}" fill="none" stroke="${acc}" stroke-width="1" opacity=".55"/>`; break; }
      case "nouveau": {
        g += `<rect x="${fx0 + 6}" y="${fy0 + 6}" width="${fw - 12}" height="${fh - 12}" rx="14" fill="none" stroke="${acc}" stroke-width="1.2" opacity=".7"/>`;
        g += cornersAt(() => `<path d="M18 120C18 60 30 34 60 26C90 18 110 30 130 24M18 120C26 96 30 70 46 56C58 46 74 48 74 62C74 74 58 76 54 66" fill="none" stroke="${acc}" stroke-width="2.4" stroke-linecap="round"/><path d="M30 92c8-10 20-10 22 0c-10 6-18 6-22 0Z" fill="${acc}" opacity=".85"/>`);
        break;
      }
      case "baroque": {
        g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" rx="3" fill="none" stroke="${metal}" stroke-width="4"/><rect x="${fx0 + 8}" y="${fy0 + 8}" width="${fw - 16}" height="${fh - 16}" fill="none" stroke="${acc}" stroke-width="1" opacity=".7"/>`;
        g += cornersAt(() => `<path d="M18 70C18 40 40 18 70 18M18 70C30 70 38 62 38 52C38 44 30 40 26 46M70 18C70 30 62 38 52 38C44 38 40 30 46 26" fill="none" stroke="${metal}" stroke-width="3.4" stroke-linecap="round"/><circle cx="30" cy="30" r="5" fill="${metal}"/>`);
        [fy0, fy0 + fh].forEach((y, k) => { const s = k ? -1 : 1; g += `<path d="M${CX - 34} ${y}C${CX - 26} ${y - s * 16} ${CX - 8} ${y - s * 16} ${CX} ${y - s * 4}C${CX + 8} ${y - s * 16} ${CX + 26} ${y - s * 16} ${CX + 34} ${y}C${CX + 18} ${y + s * 8} ${CX - 18} ${y + s * 8} ${CX - 34} ${y}Z" fill="${metal}"/><circle cx="${CX}" cy="${y + s * 2}" r="4" fill="${hi}" opacity=".8"/>`; });
        break;
      }
      case "kasumi": {
        g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" fill="none" stroke="${acc}" stroke-width="1.4" opacity=".75"/>`;
        const bar = (x, y, w) => `<path d="M${x + 8} ${y}H${x + w - 8}A8 8 0 0 1 ${x + w - 8} ${y + 16}H${x + 8}A8 8 0 0 1 ${x + 8} ${y}Z" fill="${metal}" opacity=".85"/><path d="M${x + 14} ${y + 5}H${x + w - 20}" stroke="${hi}" stroke-width="1.4" opacity=".5"/>`;
        g += bar(fx0 - 6, fy0 + 10, 120) + bar(fx0 + 70, fy0 + 30, 100) + bar(fx0 + fw - 120, fy0 + fh - 46, 126) + bar(fx0 + 10, fy0 + fh - 26, 110);
        break;
      }
      case "chinese": {
        const st = (o, w) => { const a = fx0 + o, b = fx0 + fw - o, t = fy0 + o, u = fy0 + fh - o, n = 12; return `<path d="M${a + n} ${t}H${b - n}V${t + n}H${b}V${u - n}H${b - n}V${u}H${a + n}V${u - n}H${a}V${t + n}H${a + n}Z" fill="none" stroke="${acc}" stroke-width="${w}"/>`; };
        g += st(0, 3) + st(7, 1);
        g += cornersAt(() => `<g transform="translate(46 44)"><path d="M0 0c-10-10 4-20 10-10c6-10 20 0 10 10c10 6 0 20-10 10c-6 10-20 0-10-10Z" fill="${mix(acc, "#d02a1e", .55)}" stroke="${acc}" stroke-width="1.4"/></g>`);
        break;
      }
      case "hearts": g += `<rect x="${fx0 + 10}" y="${fy0 + 10}" width="${fw - 20}" height="${fh - 20}" fill="none" stroke="${acc}" stroke-width="1" opacity=".6"/>` + perimPts(0, 22).map(([x, y]) => emblemSVG("heart", f1(x), f1(y), 5.5, acc, acc)).join(""); break;
      case "stars": g += `<rect x="${fx0 + 10}" y="${fy0 + 10}" width="${fw - 20}" height="${fh - 20}" fill="none" stroke="${acc}" stroke-width="1" opacity=".6"/>` + perimPts(0, 18).map(([x, y], i) => `<path d="${star4(x, y, i % 2 ? 3.5 : 6)}" fill="${acc}"/>`).join(""); break;
      case "flowers": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" fill="none" stroke="${acc}" stroke-width="1.2" opacity=".6"/>` + perimPts(0, 26).map(([x, y], i) => i % 2 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="${acc}"/>` : emblemSVG("flower", f1(x), f1(y), 6.5, acc, hi)).join(""); break;
      case "laurel": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" fill="none" stroke="${acc}" stroke-width="1.6"/>` + perimPts(0, 11).map(([x, y, nx, ny], i) => { const a = Math.atan2(ny, nx) * 180 / Math.PI + (i % 2 ? 50 : -50); return `<ellipse cx="${f1(x + nx * 2)}" cy="${f1(y + ny * 2)}" rx="6" ry="2.4" transform="rotate(${f1(a + 90)} ${f1(x + nx * 2)} ${f1(y + ny * 2)})" fill="${acc}" opacity=".9"/>`; }).join(""); break;
      case "runes": {
        g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" fill="none" stroke="${acc}" stroke-width="1.6"/><rect x="${fx0 + 16}" y="${fy0 + 16}" width="${fw - 32}" height="${fh - 32}" fill="none" stroke="${acc}" stroke-width="1"/>`;
        const RUNES = ["M0 -5V5M0 -5L4 -1", "M-3 -5V5M-3 0L3 -5M-3 0L3 5", "M0 -5V5M-4 -5L4 5", "M-3 5V-5L3 0L-3 5", "M0 -5V5M0 -2L4 -5M0 1L4 -2", "M-4 -5L0 5L4 -5", "M-3 -5V5M3 -5V5M-3 -2L3 2"];
        g += perimPts(8, 18).map(([x, y], i) => `<path d="${RUNES[i % RUNES.length]}" transform="translate(${f1(x)} ${f1(y)})" stroke="${acc}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`).join("");
        break;
      }
      case "scales": g += perimPts(0, 12).map(([x, y, nx, ny]) => { const a = Math.atan2(ny, nx) * 180 / Math.PI - 90; return `<path d="M-6 0A6 6 0 0 0 6 0" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})" fill="none" stroke="${acc}" stroke-width="1.8"/>`; }).join("") + `<rect x="${fx0 + 8}" y="${fy0 + 8}" width="${fw - 16}" height="${fh - 16}" fill="none" stroke="${acc}" stroke-width="1" opacity=".6"/>`; break;
      case "serpent": {
        g += wavy(0, 3, 30, (p) => Math.sin(p * TAU), 5, `opacity=".9"`) + wavy(0, 3, 30, (p) => Math.sin(p * TAU), 2, `stroke-dasharray="3 3" opacity=".5"`).replace(`stroke="${acc}"`, `stroke="${dark}"`);
        g += `<path d="M${fx0 - 2} ${fy0 + 30}C${fx0 - 14} ${fy0 + 18} ${fx0 - 10} ${fy0 + 2} ${fx0 + 4} ${fy0 + 4}C${fx0 + 14} ${fy0 + 12} ${fx0 + 10} ${fy0 + 26} ${fx0 - 2} ${fy0 + 30}Z" fill="${acc}"/><circle cx="${fx0 + 1}" cy="${fy0 + 12}" r="1.6" fill="${dark}"/><path d="M${fx0 + 6} ${fy0 + 2}L${fx0 + 12} ${fy0 - 6}M${fx0 + 12} ${fy0 - 6}l4 -1M${fx0 + 12} ${fy0 - 6}l1 -4" stroke="${mix(acc, "#d03030", .6)}" stroke-width="1.2" fill="none"/>`;
        break;
      }
      case "web": {
        g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" fill="none" stroke="${acc}" stroke-width="1.2" opacity=".7"/>`;
        g += cornersAt(() => { let p = ""; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p += `M0 0L${f1(Math.cos(a) * 90)} ${f1(Math.sin(a) * 90)}`; } for (let k = 1; k <= 4; k++) { const rr = k * 20; for (let i = 0; i < 5; i++) { const a0 = i / 5 * Math.PI / 2, a1 = (i + 1) / 5 * Math.PI / 2, am = (a0 + a1) / 2; p += `M${f1(Math.cos(a0) * rr)} ${f1(Math.sin(a0) * rr)}Q${f1(Math.cos(am) * rr * .85)} ${f1(Math.sin(am) * rr * .85)} ${f1(Math.cos(a1) * rr)} ${f1(Math.sin(a1) * rr)}`; } } return `<path d="${p}" fill="none" stroke="${acc}" stroke-width=".9" opacity=".75"/>`; });
        break;
      }
      case "film": {
        g += `<rect x="${X0}" y="0" width="24" height="400" fill="#0a0a0a" opacity=".75"/><rect x="276" y="0" width="24" height="400" fill="#0a0a0a" opacity=".75"/>`;
        for (let y = 8; y < 400; y += 18) g += `<rect x="${X0 + 7}" y="${y}" width="10" height="9" rx="2" fill="${hi}" opacity=".8"/><rect x="283" y="${y}" width="10" height="9" rx="2" fill="${hi}" opacity=".8"/>`;
        break;
      }
      case "stitch": g += `<rect x="${fx0}" y="${fy0}" width="${fw}" height="${fh}" rx="10" fill="none" stroke="${acc}" stroke-width="2.2" stroke-dasharray="8 6" stroke-linecap="round"/><rect x="${fx0 - 6}" y="${fy0 - 6}" width="${fw + 12}" height="${fh + 12}" rx="14" fill="none"/>`; break;
      case "stamp": {
        g += `<rect x="${X0 + 10}" y="10" width="${W - 20}" height="380" fill="none" stroke="${acc}" stroke-width="1.6" opacity=".8"/>`;
        let holes = ""; for (let x = X0 + 6; x <= 300; x += 12) holes += `<circle cx="${x}" cy="0" r="4.5"/><circle cx="${x}" cy="400" r="4.5"/>`; for (let y = 6; y <= 400; y += 12) holes += `<circle cx="300" cy="${y}" r="4.5"/>`;
        g += `<g fill="#0a0812" opacity=".85">${holes}</g>`;
        break;
      }
      case "brush": {
        let p = ""; for (let k = 0; k < 3; k++) { const j = () => f1(-3 + r() * 6); p += `M${fx0 + j()} ${fy0 + j()}L${fx0 + fw + j()} ${fy0 + j()}L${fx0 + fw + j()} ${fy0 + fh + j()}L${fx0 + j()} ${fy0 + fh + j()}Z`; }
        g += `<path d="${p}" fill="none" stroke="${acc}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/><path d="M${fx0 + fw - 30} ${fy0 + fh + 2}l40 6" stroke="${acc}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
        break;
      }
    }

    /* ---------- 角の飾り ---------- */
    const cornersUp = (fn) => [[X0 + 28, 28], [272, 28], [X0 + 28, 372], [272, 372]].map(([x, y]) => fn(x, y)).join(""); // 上下を反転しない（ハートなど）
    switch (P.corners) {
      case "leather": { const l = lg([[0, mix(dark, "#fff", .25)], [1, mix(dark, "#000", .35)]], 0, 0, 1, 1), a = gold(); g += cornersAt(() => pa("M0 0H66L0 66Z", l) + pa("M66 0H70L0 70V66Z", a) + pa("M54 0H56L0 56V54Z", a, `opacity=".7"`)); break; }
      case "jewelmount": { const a = gold(), gm = gemF(GEMS[0]), b = lg([[0, mix(acc, "#fff", .3)], [1, mix(acc, "#2a1406", .6)]], 0, 0, 1, 1); g += cornersAt(() => pa("M0 0H64Q58 10 46 11Q52 24 38 38Q24 52 11 46Q10 58 0 64Z", a) + pa("M5 5H50Q46 8 38 8Q44 22 33 33Q22 44 8 38Q8 46 5 50Z", b, `opacity=".55"`) + el(21, 21, 10.5, 10.5, b) + el(21, 21, 8.5, 8.5, gm)); break; }
      case "metal": g += cornersAt(() => `<path d="M0 0H52Q36 9 31 31Q9 36 0 52Z" fill="${metal}"/><circle cx="13" cy="13" r="3.6" fill="${hi}" opacity=".85"/>`); break;
      case "star": g += cornersAt(() => `<path d="${star4(30, 30, 11)}" fill="${acc}"/><path d="${star4(30, 30, 4)}" fill="${hi}"/>`); break;
      case "leaf": g += cornersAt(() => `<path d="M8 8C30 6 44 18 44 34C30 34 14 26 8 8Z" fill="${acc}" opacity=".9"/><path d="M8 8L40 31" stroke="${dark}" stroke-width="1" opacity=".5"/>`); break;
      case "round": g += cornersAt(() => `<circle cx="28" cy="28" r="7" fill="${metal}"/><circle cx="26" cy="26" r="2.2" fill="${hi}" opacity=".8"/>`); break;
      case "filigree": g += cornersAt(() => `<path d="M10 54C10 26 26 10 54 10M18 50C18 30 30 18 50 18" fill="none" stroke="${acc}" stroke-width="2"/><path d="M22 22c8 0 12 6 8 10c-4 3-9-1-6-5" fill="none" stroke="${acc}" stroke-width="1.6"/>`); break;
      case "gem": g += cornersAt(() => `<path d="M28 16L40 28L28 40L16 28Z" fill="${mix(acc, "#c0102c", .55)}" stroke="${metal}" stroke-width="2.4"/><path d="M28 20L34 28L28 28Z" fill="#fff" opacity=".6"/>`); break;
      case "bracket": g += cornersAt(() => `<path d="M14 48V14H48" fill="none" stroke="${acc}" stroke-width="3.4"/><path d="M22 40V22H40" fill="none" stroke="${acc}" stroke-width="1.2" opacity=".7"/>`); break;
      case "heart": g += cornersUp((x, y) => emblemSVG("heart", x, y, 11, acc, hi)); break;
      case "flower": g += cornersUp((x, y) => emblemSVG("flower", x, y, 11, acc, hi)); break;
      case "moon": g += cornersUp((x, y) => `<path d="${crescentPath(x, y, 10)}" fill="${acc}"/>`); break;
      case "triangle": g += cornersAt(() => `<path d="M0 0H46L0 46Z" fill="${acc}" opacity=".85"/><path d="M6 6H34L6 34Z" fill="none" stroke="${dark}" stroke-width="1.2" opacity=".6"/>`); break;
      case "cross": g += cornersAt(() => `<path d="M28 14V42M14 28H42" stroke="${metal}" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="28" r="6" fill="none" stroke="${acc}" stroke-width="2"/>`); break;
      case "fan": g += cornersAt(() => { let ribs = ""; for (let i = 1; i < 6; i++) { const a = i * Math.PI / 12; ribs += `M6 6L${f1(6 + Math.cos(a) * 46)} ${f1(6 + Math.sin(a) * 46)}`; } return `<path d="M6 6H52A46 46 0 0 1 6 52Z" fill="${acc}" opacity=".8"/><path d="${ribs}" stroke="${dark}" stroke-width="1" opacity=".55"/><circle cx="8" cy="8" r="3" fill="${metal}"/>`; }); break;
      case "wing": g += cornersAt(() => [0, 1, 2].map((i) => `<ellipse cx="${26 + i * 4}" cy="${18 + i * 7}" rx="${20 - i * 4}" ry="4.5" transform="rotate(${30 + i * 12} ${26 + i * 4} ${18 + i * 7})" fill="${acc}" opacity="${.9 - i * .15}"/>`).join("")); break;
      case "knot": g += cornersAt(() => `<path d="M28 28c-14-14-22 0-8 4c-14 4-6 18 8 4c14 14 22 0 8-4c14-4 6-18-8-4Z" fill="none" stroke="${acc}" stroke-width="2.2"/><path d="M34 34l12 12M38 34l8 14" stroke="${acc}" stroke-width="1.6" stroke-linecap="round"/>`); break;
    }

    lift(k0);

    /* ---------- 紋章（と台） ---------- */
    const titleY = vert ? null : Y[P.titlePos] ?? Y.bottom;
    const dipF = lg([[0, mix(base, "#04040e", .6), .85], [1, mix(base, "#fff", .12), .7]], 0, 0, .4, 1);
    let ex = vert ? 112 : CX, ey = Y[P.emblemPos] ?? Y.middle;
    if (!vert && P.emblemPos === P.titlePos) ey += P.titlePos === "top" ? 92 : -92;
    const R = 34, k2 = g.length;
    if (P.emblemPos !== "none" && em !== "none") {
      switch (P.emblemBase) {
        case "mandorla": { const a = gold(), m = (h, w, f) => { let p = ""; const n = 20; for (let i = 0; i <= n * 4; i++) { const t = i / (n * 4) * TAU, k = 1 + .07 * Math.abs(Math.sin(t * 8)), q = Math.pow(Math.abs(Math.sin(t)), .9); p += (i ? "L" : "M") + f1(ex + Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), 1.5) * w * k) + " " + f1(ey + Math.sign(Math.sin(t)) * q * h * k); } return pa(p + "Z", f); }; g += m(R + 46, R + 28, a) + m(R + 40, R + 23, lg([[0, mix(base, "#fff", .12)], [1, mix(base, "#000", .55)]])); for (const s of [1, -1]) g += pa(`M${ex} ${ey + s * (R + 48)}Q${ex + 9} ${ey + s * (R + 58)} ${ex} ${ey + s * (R + 72)}Q${ex - 9} ${ey + s * (R + 58)} ${ex} ${ey + s * (R + 48)}Z`, a); break; }
        case "cabochon": { const pe = gemF("#e8e0d8"); g += el(ex, ey, R + 26, R + 26, gold()) + el(ex, ey, R + 14, R + 14, mix(acc, "#2a1406", .65)) + el(ex, ey, R + 12, R + 12, gemF(mix(base, "#1c4fa8", .3))) + el(ex - 12, ey - 24, 16, 8, "#fff", `opacity=".35" transform="rotate(-24 ${ex - 12} ${ey - 24})"`); for (let i = 0; i < 20; i++) { const a = i * TAU / 20; g += el(ex + Math.cos(a) * (R + 20), ey + Math.sin(a) * (R + 20), 3.4, 3.4, pe); } break; }
        case "halo": g += el(ex, ey, R + 48, R + 48, glow(mix(acc, "#fff", .55), .75)) + el(ex, ey, R + 16, R + 16, rg([[0, "#fff", .12], [.85, hi, .22], [1, hi, 0]])); break;
        case "circle": g += `<circle cx="${ex}" cy="${ey}" r="${R + 18}" fill="none" stroke="${acc}" stroke-width="2"/><circle cx="${ex}" cy="${ey}" r="${R + 11}" fill="#000" opacity=".18"/>`; break;
        case "ring": g += `<circle cx="${ex}" cy="${ey}" r="${R + 14}" fill="none" stroke="${metal}" stroke-width="7"/><circle cx="${ex}" cy="${ey}" r="${R + 14}" fill="none"/>`; break;
        case "diamond": g += `<path d="M${ex} ${ey - R - 26}L${ex + R + 26} ${ey}L${ex} ${ey + R + 26}L${ex - R - 26} ${ey}Z" fill="${dipF}" stroke="${metal}" stroke-width="3.5"/>`; break;
        case "shield": g += `<path d="M${ex - R - 12} ${ey - R - 16}H${ex + R + 12}V${ey + 4}C${ex + R + 12} ${ey + R + 6} ${ex} ${ey + R + 24} ${ex} ${ey + R + 24}C${ex} ${ey + R + 24} ${ex - R - 12} ${ey + R + 6} ${ex - R - 12} ${ey + 4}Z" fill="${dark}" stroke="${metal}" stroke-width="3.5"/>`; break;
        case "sunburst": for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, l = i % 2 ? R + 18 : R + 32; g += `<path d="M${f1(ex + Math.cos(a) * (R + 4))} ${f1(ey + Math.sin(a) * (R + 4))}L${f1(ex + Math.cos(a) * l)} ${f1(ey + Math.sin(a) * l)}" stroke="${acc}" stroke-width="${i % 2 ? 1.4 : 2.6}" stroke-linecap="round"/>`; } break;
        case "wreath": for (let i = 0; i < 18; i++) { const a = Math.PI * .62 + i * Math.PI * 1.76 / 17, x = ex + Math.cos(a) * (R + 16), y = ey + Math.sin(a) * (R + 16), rt = a * 180 / Math.PI + (i < 9 ? 70 : 110); g += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="8" ry="3.6" transform="rotate(${f1(rt)} ${f1(x)} ${f1(y)})" fill="${acc}" opacity=".9"/>`; } break;
        case "window": { const w = (k) => `M${ex - R - k} ${ey + R + k + 2}V${ey - 6}A${R + k} ${R + k} 0 0 1 ${ex + R + k} ${ey - 6}V${ey + R + k + 2}Z`; g += pa(w(15), auL) + pa(w(10), rg([[0, mix(acc, "#fff", .4)], [.6, mix(base, acc, .35)], [1, mix(base, "#04040e", .5)]], .5, .45, .7)); break; }
        case "hexagon": g += `<path d="${poly(ex, ey, 6, R + 22)}" fill="${dipF}" stroke="${metal}" stroke-width="3.5"/><path d="${poly(ex, ey, 6, R + 14)}" fill="none" stroke="${acc}" stroke-width="1" opacity=".6"/>`; break;
        case "star": g += `<path d="${poly(ex, ey, 8, R + 32, -Math.PI / 2, R + 17)}" fill="${dark}" stroke="${acc}" stroke-width="2" stroke-linejoin="round"/>`; break;
        case "octagon": g += `<path d="${poly(ex, ey, 8, R + 20, -Math.PI / 8)}" fill="#000" fill-opacity=".2" stroke="${metal}" stroke-width="3"/><path d="${poly(ex, ey, 8, R + 13, -Math.PI / 8)}" fill="none" stroke="${acc}" stroke-width=".8"/>`; break;
        case "cartouche": g += `<ellipse cx="${ex}" cy="${ey}" rx="${R + 16}" ry="${R + 26}" fill="${dipF}" stroke="${metal}" stroke-width="3.5"/><path d="M${ex - 10} ${ey - R - 30}h20M${ex - 10} ${ey + R + 30}h20" stroke="${metal}" stroke-width="5" stroke-linecap="round"/>`; break;
        case "flower": { const f = lg([[0, mix(acc, "#fff", .55)], [1, mix(acc, "#7a3a1a", .35)]]); for (let i = 0; i < 8; i++) g += el(ex, ey - R - 6, 17, 22, f, `transform="rotate(${i * 45} ${ex} ${ey})"`); g += el(ex, ey, R + 11, R + 11, mix(base, "#04040e", .35)) + el(ex, ey, R + 8, R + 8, lg([[0, mix(base, "#04040e", .5)], [1, mix(base, "#fff", .16)]])); break; }
        case "gear": { let p = ""; const n = 14, s = TAU / n; for (let i = 0; i < n; i++) { const a0 = i * s; [[a0, R + 18], [a0 + s * .15, R + 27], [a0 + s * .45, R + 27], [a0 + s * .6, R + 18]].forEach(([a, rr], k) => { p += (i || k ? "L" : "M") + f1(ex + Math.cos(a) * rr) + " " + f1(ey + Math.sin(a) * rr); }); } g += `<path d="${p}Z" fill="${dark}" stroke="${metal}" stroke-width="2.2" stroke-linejoin="round"/>`; break; }
        case "magic": {
          g += `<circle cx="${ex}" cy="${ey}" r="${R + 26}" fill="none" stroke="${acc}" stroke-width="1.8" opacity=".9"/><circle cx="${ex}" cy="${ey}" r="${R + 16}" fill="none" stroke="${acc}" stroke-width="1" opacity=".8"/>`;
          g += `<path d="${poly(ex, ey, 3, R + 16)}${poly(ex, ey, 3, R + 16, Math.PI / 2)}" fill="none" stroke="${acc}" stroke-width="1" opacity=".7"/>`;
          for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .26; g += `<path d="${star4(ex + Math.cos(a) * (R + 21), ey + Math.sin(a) * (R + 21), 2.6)}" fill="${acc}"/>`; }
          break;
        }
        case "crescent": g += el(ex, ey, R + 40, R + 40, glow(mix(acc, "#fff", .4), .4)) + pa(crescentPath(ex - 6, ey + 2, R + 28, .5, -.25, .86), gold()); break;
      }
      g += emb(em, ex, ey, R, metal, hi);
    }
    if (P.emblemBase !== "halo" && P.emblemBase !== "crescent") lift(k2, 1.2, 2.2, .38);

    /* ---------- 題名の札と題名 ---------- */
    const DARK_INK = "#2b2118";
    const paperPlates = { label: 1, tag: 1, slip: 1, scroll: 1, oval: 1, cloud: 1 };
    const onMetal = P.plate === "plate" || P.plate === "card" || P.plate === "engraved";
    const pc = onMetal ? readable(plateCol || base, acc) : plateCol || (paperPlates[P.plate] ? DARK_INK : ink);
    const ribInk = readable(plateCol || mix(base, "#000", .35), mix(acc, "#000", .08)), darkInk = readable(plateCol || ink, dark), subInk = readable(ink, base);
    const foil = contrast(acc, base) >= 3 ? metal : readable(acc, base, 4); // 箔押し：地の色にうもれるときは、読める色の箔に
    const deco = P.titleDeco;
    const lthr = mix(base, "#4a1812", .7), lthrInk = readable(plateCol || mix(acc, "#fff", .35), lthr), outlined = P.plate === "none" || P.plate === "darkband" || P.plate === "glass";
    const strokeOut = `stroke="#0a0812" stroke-width="3" paint-order="stroke"`;
    if (P.scene !== "none" && (P.plate === "none" || P.plate === "emboss")) { const bk = [[0, "#05040f", .62], [.6, "#05040f", .4], [1, "#05040f", 0]]; g += vert ? el(236, 172, 46, 190, rg(bk)) : el(CX, titleY - 4, 158, 46, rg(bk)); }
    const k3 = g.length;
    if (vert) {
      const px = 236, py0 = 44, py1 = 300, n = Math.max(1, Array.from(T).length), fs = Math.max(10, Math.min(24, (py1 - py0 - 24) / (n * 1.12)));
      switch (P.plate) {
        case "leather": g += `<rect x="${px - 27}" y="${py0}" width="54" height="${py1 - py0}" rx="3" fill="${lg([[0, mix(lthr, "#fff", .18)], [1, mix(lthr, "#000", .35)]])}"/><rect x="${px - 23}" y="${py0}" width="2" height="${py1 - py0}" fill="${gold()}"/><rect x="${px + 21}" y="${py0}" width="2" height="${py1 - py0}" fill="${gold()}"/>`; break;
        case "engraved": g += pa(`M${px - 18} ${py0 - 6}H${px + 18}Q${px + 20} ${py0 + 6} ${px + 32} ${py0 + 8}V${py1 - 8}Q${px + 20} ${py1 - 6} ${px + 18} ${py1 + 6}H${px - 18}Q${px - 20} ${py1 - 6} ${px - 32} ${py1 - 8}V${py0 + 8}Q${px - 20} ${py0 + 6} ${px - 18} ${py0 - 6}Z`, gold()) + `<rect x="${px - 25}" y="${py0 + 10}" width="50" height="${py1 - py0 - 20}" rx="4" fill="${plateFill}"/>`; break;
        case "plate": g += `<rect x="${px - 28}" y="${py0}" width="56" height="${py1 - py0}" rx="4" fill="${plateFill}"/>`; break;
        case "label": case "slip": g += `<rect x="${px - 26}" y="${py0}" width="52" height="${py1 - py0}" fill="${paper}"/><rect x="${px - 21}" y="${py0 + 5}" width="42" height="${py1 - py0 - 10}" fill="none" stroke="${acc}" stroke-width=".8" opacity=".7"/>`; break;
        case "ribbon": case "banner": g += `<path d="M${px - 26} ${py0}H${px + 26}V${py1}L${px} ${py1 - 20}L${px - 26} ${py1}Z" fill="${mix(acc, "#000", .1)}"/>`; break;
        case "scroll": g += `<rect x="${px - 24}" y="${py0}" width="48" height="${py1 - py0}" fill="${paper}"/><rect x="${px - 30}" y="${py0 - 8}" width="60" height="10" rx="5" fill="${mix("#efe0b8", "#6b4a2a", .35)}"/><rect x="${px - 30}" y="${py1 - 2}" width="60" height="10" rx="5" fill="${mix("#efe0b8", "#6b4a2a", .35)}"/>`; break;
        case "tag": g += `<path d="M${px - 24} ${py0 + 20}L${px} ${py0}L${px + 24} ${py0 + 20}V${py1}H${px - 24}Z" fill="${paper}"/><circle cx="${px}" cy="${py0 + 18}" r="4" fill="none" stroke="${mix(acc, "#000", .3)}" stroke-width="1.6"/>`; break;
        case "oval": g += `<rect x="${px - 27}" y="${py0}" width="54" height="${py1 - py0}" rx="27" fill="${paper}"/>`; break;
        case "frame": g += `<rect x="${px - 30}" y="${py0}" width="60" height="${py1 - py0}" fill="${dark}" stroke="${metal}" stroke-width="6"/><rect x="${px - 22}" y="${py0 + 8}" width="44" height="${py1 - py0 - 16}" fill="none" stroke="${acc}" stroke-width=".8"/>`; break;
        case "darkband": g += `<rect x="${px - 32}" y="0" width="64" height="400" fill="#000" opacity=".45"/><path d="M${px - 32} 0V400M${px + 32} 0V400" stroke="${acc}" stroke-opacity=".7"/>`; break;
        case "card": g += `<path d="M${px - 18} ${py0}H${px + 18}L${px + 28} ${py0 + 10}V${py1 - 10}L${px + 18} ${py1}H${px - 18}L${px - 28} ${py1 - 10}V${py0 + 10}Z" fill="${plateFill}"/>`; break;
        case "cloud": g += `<rect x="${px - 28}" y="${py0}" width="56" height="${py1 - py0}" rx="20" fill="${paper}" stroke-dasharray="10 3"/>`; break;
        case "arch": g += `<path d="M${px - 28} ${py1}V${py0 + 28}A28 28 0 0 1 ${px + 28} ${py0 + 28}V${py1}Z" fill="${dark}" stroke="${metal}" stroke-width="3"/>`; break;
        case "glass": g += `<rect x="${px - 28}" y="${py0}" width="56" height="${py1 - py0}" rx="10" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".45"/>`; break;
      }
      lift(k3, 1.2, 2.6, .34);
      // 題名の飾り（縦書き）
      const dl = px - 38, dr = px + 38;
      switch (deco) {
        case "lines": g += `<path d="M${dl} ${py0}V${py1}M${dr} ${py0}V${py1}" stroke="${acc}" stroke-width="1.4" opacity=".8"/>`; break;
        case "dots": for (let y = py0 + 4; y < py1; y += 12) g += `<circle cx="${dl}" cy="${y}" r="1.6" fill="${acc}"/><circle cx="${dr}" cy="${y}" r="1.6" fill="${acc}"/>`; break;
        case "wave": { let a = `M${dl} ${py0}`, b = `M${dr} ${py0}`; for (let y = py0; y < py1; y += 16) { a += `q-4 4 0 8t0 8`; b += `q4 4 0 8t0 8`; } g += `<path d="${a}${b}" fill="none" stroke="${acc}" stroke-width="1.3" opacity=".8"/>`; break; }
        case "flourish": case "stars": case "diamonds": [py0 - 16, py1 + 16].forEach((y, k) => { g += deco === "stars" ? `<path d="${star4(px, y, 8)}" fill="${acc}"/>` : deco === "diamonds" ? `<path d="M${px} ${y - 7}L${px + 7} ${y}L${px} ${y + 7}L${px - 7} ${y}Z" fill="${acc}"/><path d="M${px - 26} ${y}H${px - 11}M${px + 11} ${y}H${px + 26}" stroke="${acc}" stroke-width="1.2"/>` : `<path d="M${px - 26} ${y}C${px - 18} ${y + (k ? 8 : -8)} ${px - 6} ${y + (k ? 8 : -8)} ${px} ${y}C${px + 6} ${y + (k ? 8 : -8)} ${px + 18} ${y + (k ? 8 : -8)} ${px + 26} ${y}" fill="none" stroke="${acc}" stroke-width="1.6"/><circle cx="${px}" cy="${y}" r="2.4" fill="${acc}"/>`; }); break;
        case "brackets": g += `<path d="M${dl + 8} ${py0 - 8}H${dl}V${py0 + 26}M${dr - 8} ${py0 - 8}H${dr}V${py0 + 26}M${dl + 8} ${py1 + 8}H${dl}V${py1 - 26}M${dr - 8} ${py1 + 8}H${dr}V${py1 - 26}" fill="none" stroke="${acc}" stroke-width="2.2"/>`; break;
      }
      const vcol = P.plate === "leather" ? lthrInk : P.plate === "emboss" ? foil : (P.plate === "ribbon" || P.plate === "banner") ? ribInk : outlined ? readable(ink, "#0a0812") : P.plate === "frame" || P.plate === "arch" ? darkInk : pc;
      g += titleSVG(T, px, py0 + 12 + fs, fs, vcol, true, outlined ? strokeOut : P.plate === "emboss" ? `stroke="#000" stroke-opacity=".4" stroke-width="1"` : "");
      if (sub) g += titleSVG(sub, deco !== "none" ? px - 52 : px - 46, py0 + 12, fitSize(sub, 230, 14, 9), subInk, true);
    } else {
      const room = { leather: 180, engraved: 150, tag: 140, slip: 130, oval: 150, cloud: 140, arch: 150, frame: 170, card: 170, glass: 180, darkband: 220, emboss: 200 }[P.plate] || 158;
      const nT = Array.from(T).length, narrow = P.band === "vertical" ? 46 : 0; // 右に縦の帯があるときは、帯にかくれないように左へ寄せて小さく
      const units = Array.from(T).reduce((n, ch) => n + (/[ -~]/.test(ch) ? (/[A-Z]/.test(ch) ? .78 : .6) : 1.02), 0) || 1; // 英字は幅がせまいぶん、大きくできる
      const fs = Math.max(11, Math.min(P.plate === "none" || P.plate === "emboss" ? 30 : 27, (room - narrow - (P.plate === "emboss" ? 3 : 2) * nT * .6 + 10) / units)), ty = titleY;
      switch (P.plate) {
        case "leather": g += `<rect x="58" y="${ty - 30}" width="210" height="56" rx="3" fill="${lg([[0, mix(lthr, "#fff", .18)], [1, mix(lthr, "#000", .35)]])}"/><rect x="58" y="${ty - 25}" width="210" height="2.200" fill="${gold()}"/><rect x="58" y="${ty + 19}" width="210" height="2.200" fill="${gold()}"/>`; break;
        case "engraved": { const a = gold(); g += pa(`M60 ${ty - 22}Q72 ${ty - 22} 74 ${ty - 34}H252Q254 ${ty - 22} 266 ${ty - 22}Q258 ${ty - 2} 266 ${ty + 18}Q254 ${ty + 18} 252 ${ty + 30}H74Q72 ${ty + 18} 60 ${ty + 18}Q68 ${ty - 2} 60 ${ty - 22}Z`, a) + pa(`M80 ${ty - 28}H246Q249 ${ty - 19} 257 ${ty - 17}Q252 ${ty - 2} 257 ${ty + 13}Q249 ${ty + 15} 246 ${ty + 24}H80Q77 ${ty + 15} 69 ${ty + 13}Q74 ${ty - 2} 69 ${ty - 17}Q77 ${ty - 19} 80 ${ty - 28}Z`, plateFill); break; }
        case "plate": g += `<rect x="64" y="${ty - 28}" width="198" height="52" rx="4" fill="${plateFill}"/><rect x="68" y="${ty - 24}" width="190" height="44" rx="3" fill="none"/>`; break;
        case "label": g += `<rect x="66" y="${ty - 30}" width="194" height="56" fill="${paper}"/><rect x="71" y="${ty - 25}" width="184" height="46" fill="none" stroke="${acc}" stroke-width=".8" opacity=".7"/>`; break;
        case "slip": g += `<rect x="84" y="${ty - 30}" width="158" height="56" fill="${paper}"/>`; break;
        case "ribbon": g += `<path d="M40 ${ty - 22}L58 ${ty - 4}L40 ${ty + 14}H76V${ty - 22}Z M286 ${ty - 22}L268 ${ty - 4}L286 ${ty + 14}H250V${ty - 22}Z" fill="${mix(acc, "#000", .35)}"/><rect x="62" y="${ty - 30}" width="202" height="46" fill="${acc}"/><rect x="62" y="${ty - 30}" width="202" height="4" fill="#fff" opacity=".25"/>`; break;
        case "banner": g += `<path d="M58 ${ty - 30}H268L254 ${ty - 4}L268 ${ty + 22}H58L72 ${ty - 4}Z" fill="${mix(acc, "#000", .1)}"/>`; break;
        case "scroll": g += `<rect x="70" y="${ty - 28}" width="186" height="50" fill="${paper}"/><rect x="62" y="${ty - 34}" width="12" height="62" rx="6" fill="${mix("#efe0b8", "#6b4a2a", .35)}"/><rect x="252" y="${ty - 34}" width="12" height="62" rx="6" fill="${mix("#efe0b8", "#6b4a2a", .35)}"/>`; break;
        case "tag": g += `<g transform="rotate(-4 ${CX} ${ty})"><path d="M70 ${ty - 28}H236L260 ${ty - 2}L236 ${ty + 24}H70Z" fill="${paper}"/><circle cx="242" cy="${ty - 2}" r="4.5" fill="none" stroke="${mix(acc, "#000", .3)}" stroke-width="1.6"/></g>`; break;
        case "oval": g += `<ellipse cx="${CX}" cy="${ty - 3}" rx="100" ry="33" fill="${paper}"/><ellipse cx="${CX}" cy="${ty - 3}" rx="93" ry="27" fill="none" stroke="${acc}" stroke-width=".8" opacity=".7"/>`; break;
        case "frame": g += `<rect x="58" y="${ty - 34}" width="210" height="62" fill="${dark}" stroke="${metal}" stroke-width="6"/><rect x="66" y="${ty - 26}" width="194" height="46" fill="none" stroke="${acc}" stroke-width=".8" opacity=".8"/>`; break;
        case "darkband": g += `<rect x="${X0}" y="${ty - 30}" width="${W}" height="54" fill="#000" opacity=".5"/><path d="M${X0} ${ty - 30}H300M${X0} ${ty + 24}H300" stroke="${acc}" stroke-opacity=".7"/>`; break;
        case "card": g += `<path d="M74 ${ty - 30}H252L264 ${ty - 18}V${ty + 14}L252 ${ty + 26}H74L62 ${ty + 14}V${ty - 18}Z" fill="${plateFill}"/><path d="M78 ${ty - 25}H248L258 ${ty - 15}V${ty + 11}L248 ${ty + 21}H78L68 ${ty + 11}V${ty - 15}Z" fill="none"/>`; break;
        case "cloud": { let p = `M80 ${ty + 24}A27 27 0 0 1 80 ${ty - 30}`; for (let i = 1; i <= 5; i++) p += `A22 22 0 0 1 ${f1(80 + i * 33.2)} ${ty - 30}`; p += `A27 27 0 0 1 246 ${ty + 24}`; for (let i = 1; i <= 5; i++) p += `A22 22 0 0 1 ${f1(246 - i * 33.2)} ${ty + 24}`; g += `<path d="${p}Z" fill="${paper}"/>`; break; }
        case "arch": g += `<path d="M68 ${ty + 26}V${ty - 8}Q68 ${ty - 40} ${CX} ${ty - 40}Q258 ${ty - 40} 258 ${ty - 8}V${ty + 26}Z" fill="${dark}" stroke="${metal}" stroke-width="3"/>`; break;
        case "glass": g += `<rect x="60" y="${ty - 30}" width="206" height="56" rx="10" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".45"/>`; break;
      }
      lift(k3, 1.2, 2.6, .34);
      // 題名の飾り（横書き）
      const above = ty - 40, below = ty + 36;
      switch (deco) {
        case "lines": g += `<path d="M${CX - 80} ${above}H${CX + 80}M${CX - 80} ${below}H${CX + 80}" stroke="${acc}" stroke-width="1.4" opacity=".85"/><path d="M${CX - 60} ${above - 4}H${CX + 60}M${CX - 60} ${below + 4}H${CX + 60}" stroke="${acc}" stroke-width=".7" opacity=".6"/>`; break;
        case "dots": for (let x = CX - 70; x <= CX + 70; x += 10) g += `<circle cx="${x}" cy="${above}" r="1.6" fill="${acc}"/><circle cx="${x}" cy="${below}" r="1.6" fill="${acc}"/>`; break;
        case "flourish": [above, below].forEach((y, k) => { const s = k ? 1 : -1; g += `<path d="M${CX - 70} ${y}C${CX - 50} ${y + s * 10} ${CX - 20} ${y + s * 10} ${CX} ${y}C${CX + 20} ${y + s * 10} ${CX + 50} ${y + s * 10} ${CX + 70} ${y}M${CX - 70} ${y}c-6 -4 -10 2 -6 5M${CX + 70} ${y}c6 -4 10 2 6 5" fill="none" stroke="${acc}" stroke-width="1.5"/><circle cx="${CX}" cy="${y}" r="2.6" fill="${acc}"/>`; }); break;
        case "stars": [above, below].forEach((y) => { g += `<path d="${star4(CX, y, 7)}${star4(CX - 24, y, 4)}${star4(CX + 24, y, 4)}" fill="${acc}"/><path d="M${CX - 70} ${y}H${CX - 34}M${CX + 34} ${y}H${CX + 70}" stroke="${acc}" stroke-width="1"/>`; }); break;
        case "diamonds": [above, below].forEach((y) => { g += `<path d="M${CX} ${y - 6}L${CX + 6} ${y}L${CX} ${y + 6}L${CX - 6} ${y}Z" fill="${acc}"/><path d="M${CX - 70} ${y}H${CX - 12}M${CX + 12} ${y}H${CX + 70}" stroke="${acc}" stroke-width="1.2"/><circle cx="${CX - 74}" cy="${y}" r="2" fill="${acc}"/><circle cx="${CX + 74}" cy="${y}" r="2" fill="${acc}"/>`; }); break;
        case "wave": [above, below].forEach((y) => { let p = `M${CX - 72} ${y}`; for (let i = 0; i < 9; i++) p += `q4 -4 8 0t8 0`; g += `<path d="${p}" fill="none" stroke="${acc}" stroke-width="1.3" opacity=".85"/>`; }); break;
        case "brackets": g += `<path d="M66 ${above + 12}V${above}H90M260 ${above + 12}V${above}H236M66 ${below - 12}V${below}H90M260 ${below - 12}V${below}H236" fill="none" stroke="${acc}" stroke-width="2.2"/>`; break;
      }
      const tc = P.plate === "leather" ? lthrInk : outlined ? readable(ink, "#0a0812") : P.plate === "emboss" ? foil : (P.plate === "ribbon" || P.plate === "banner") ? ribInk : (P.plate === "frame" || P.plate === "arch") ? darkInk : pc;
      const tx = P.plate === "tag" ? 156 : CX - narrow * .55;
      const textExtra = outlined ? `letter-spacing="2" ${strokeOut}` : P.plate === "emboss" ? `letter-spacing="3" stroke="#000" stroke-opacity="${lum(base) > .35 ? .12 : .45}" stroke-width="1.2" paint-order="stroke"` : `letter-spacing="2"`;
      if (onMetal) g += titleSVG(T, tx, ty + fs * .34 + 1.1, fs, lum(pc) > .4 ? "#000" : "#fff", false, `letter-spacing="2" opacity=".38"`); // 板に彫った文字の、ふちの光
      g += titleSVG(T, tx, ty + fs * .34, fs, tc, false, textExtra);
      if (sub) { const off = deco !== "none" ? 58 : 46; const sy = P.titlePos === "bottom" ? ty - off : ty + off + 2; g += titleSVG(sub, tx, sy, fitSize(sub, 170, 15, 10), subInk, false, `letter-spacing="2.4" stroke="${lum(subInk) > .4 ? "#000" : "#fff"}" stroke-opacity=".3" stroke-width="2.4" paint-order="stroke"`); }
    }

    /* ---------- 留め具 ---------- */
    const cy0 = vert ? 116 : P.titlePos === "middle" ? -80 : 0; // 題名とかさならないように、留め具をずらす（縦書きは下へ、題名がまんなかのときは上へ）
    const k4 = g.length;
    const ribF = lg([[0, mix(acc, "#ff9aa8", .6)], [.45, mix(acc, "#c0485e", .6)], [1, mix(acc, "#6a1430", .7)]]);
    const strapF = lg([[0, mix(dark, "#fff", .28)], [.4, dark], [1, mix(dark, "#000", .5)]]);
    const strapAt = (y) => `<rect x="268" y="${y - 12}" width="32" height="24" fill="${strapF}"/><rect x="262" y="${y - 10}" width="14" height="20" rx="3" fill="none" stroke="${metal}" stroke-width="3.4"/><path d="M262 ${y}H276" stroke="${metal}" stroke-width="2"/>`;
    if (P.clasp === "twostraps") g += strapAt(vert ? 330 : 100) + strapAt(vert ? 370 : 300);
    if (cy0) g += `<g transform="translate(0 ${cy0})">`;
    switch (P.clasp) {
      case "goldclasp": { const a = gold(), b = lg([[0, mix(acc, "#fff", .4)], [1, mix(acc, "#2a1406", .55)]]); g += pa("M300 184H270Q262 184 258 176Q250 186 240 188Q246 200 240 212Q250 214 258 224Q262 216 270 216H300Z", a) + pa("M300 190H274Q264 190 259 184Q254 192 248 193Q252 200 248 207Q254 208 259 216Q264 210 274 210H300Z", b, `opacity=".6"`) + el(262, 200, 7, 7, gemF(GEMS[1])) + `<rect x="284" y="180" width="5" height="40" rx="2" fill="${b}"/>`; break; }
      case "strap": g += `<rect x="252" y="176" width="48" height="48" rx="3" fill="${strapF}"/><rect x="246" y="186" width="26" height="28" rx="4" fill="none" stroke="${metal}" stroke-width="4"/><circle cx="259" cy="200" r="4" fill="${hi}"/>`; break;
      case "lock": g += `<rect x="264" y="174" width="36" height="52" fill="${strapF}"/><path d="M262 190V182A12 12 0 0 1 286 182V190" fill="none" stroke="${metal}" stroke-width="4"/><rect x="256" y="188" width="36" height="30" rx="4" fill="${metal}"/><circle cx="274" cy="200" r="3.5" fill="#1a120c"/><path d="M274 202v8" stroke="#1a120c" stroke-width="2.4"/>`; break;
      case "ribbon": g += `<rect x="${X0}" y="192" width="${W}" height="16" fill="${ribF}"/><path d="M270 200c-14-20-34-14-28 0c-6 14 14 20 28 0Zm0 0c14-20 34-14 28 0" fill="${ribF}"/><circle cx="270" cy="200" r="6" fill="${mix(acc, "#c0485e", .7)}"/>`; break;
      case "seal": if (!vert && P.titlePos === "bottom") g += `<g transform="translate(0 -250)">`; g += `${pa("M262 328Q270 326 274 332Q284 334 282 343Q288 350 282 357Q283 367 273 368Q268 375 260 371Q250 374 247 365Q238 360 242 351Q238 341 247 337Q252 328 262 328Z", rg([[0, "#f07a78"], [.45, "#b8202c"], [1, "#5a0812"]], .36, .3, .75))}${el(262, 350, 14, 14, lg([[0, "#6a0a16"], [1, "#d8404a"]]))}${el(262, 350, 12.4, 12.4, "#a01a26")}<path d="${star4(262, 351, 9)}" fill="#e86a6c"/><path d="${star4(262, 350, 8.500)}" fill="#6a0a16"/><path d="M248 338c-6 4-8 10-6 14M276 362c4-2 8-8 6-12" stroke="#c84a50" stroke-width="2" fill="none" opacity=".6"/>`; if (!vert && P.titlePos === "bottom") g += `</g>`; break;
      case "buckle": g += `<rect x="244" y="186" width="56" height="28" fill="${strapF}"/><rect x="240" y="180" width="22" height="40" rx="4" fill="none" stroke="${metal}" stroke-width="4.5"/><path d="M240 200H256" stroke="${metal}" stroke-width="3" stroke-linecap="round"/><circle cx="276" cy="200" r="2.4" fill="#000" opacity=".5"/><circle cx="288" cy="200" r="2.4" fill="#000" opacity=".5"/>`; break;
      case "chain": { for (let i = 0; i < 4; i++) { const x = 294 - i * 14; g += i % 2 ? `<path d="M${x - 6} 200H${x + 6}" stroke="${metal}" stroke-width="4" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="200" rx="8" ry="5" fill="none" stroke="${metal}" stroke-width="2.8"/>`; } g += `<path d="M240 196V190A8 8 0 0 1 256 190V196" fill="none" stroke="${metal}" stroke-width="3"/><rect x="236" y="194" width="24" height="20" rx="3" fill="${metal}"/><circle cx="248" cy="203" r="2.4" fill="#1a120c"/>`; break; }
      case "button": g += `<circle cx="262" cy="200" r="11" fill="${metal}"/><circle cx="259" cy="197" r="1.8" fill="#1a120c"/><circle cx="265" cy="197" r="1.8" fill="#1a120c"/><circle cx="259" cy="203" r="1.8" fill="#1a120c"/><circle cx="265" cy="203" r="1.8" fill="#1a120c"/><path d="M300 192C284 186 270 186 262 192C254 198 254 206 262 208C270 210 284 212 300 206" fill="none" stroke="${mix(acc, "#7a3a2a", .5)}" stroke-width="2.4"/>`; break;
      case "keyhole": g += `<path d="M262 170C276 170 286 180 284 192C292 196 292 204 284 208C286 220 276 230 262 230C248 230 238 220 240 208C232 204 232 196 240 192C238 180 248 170 262 170Z" fill="${metal}"/><circle cx="262" cy="195" r="5" fill="#120c08"/><path d="M259 197L256 212H268L265 197Z" fill="#120c08"/>`; break;
      case "cord": g += `<path d="M300 196H268M300 204H268" stroke="${mix(acc, "#4a2a1a", .4)}" stroke-width="2.4"/><rect x="258" y="184" width="10" height="32" rx="5" fill="${hi}" stroke="${mix(acc, "#000", .4)}"/><path d="M263 188V212" stroke="${mix(acc, "#000", .4)}" stroke-width=".8" opacity=".6"/>`; break;
    }
    if (cy0) g += `</g>`;

    /* ---------- しおり ---------- */
    const rib = (x, len, col) => `<path d="M${x} 0H${x + 14}V${len}L${x + 7} ${len - 8}L${x} ${len}Z" fill="${lg([[0, mix(col, "#fff", .4)], [.3, col], [.6, mix(col, "#000", .3)], [1, mix(col, "#fff", .1)]], 0, 0, 1, 0)}"/><path d="M${x + 2} 0V${len - 4}" stroke="#fff" stroke-opacity=".2"/>`;
    switch (P.bookmark) {
      case "ribbon": g += rib(266, 96, mix(acc, "#a0203a", .55)); break;
      case "double": g += rib(250, 86, mix(acc, "#a0203a", .55)) + rib(268, 70, mix(acc, "#2a4a8a", .5)); break;
      case "tassel": g += `<path d="M274 0C272 24 280 40 274 62" fill="none" stroke="${mix(acc, "#a0203a", .4)}" stroke-width="2.4"/><circle cx="274" cy="64" r="4.5" fill="${metal}"/>` + [-5, -2.5, 0, 2.5, 5].map((o) => `<path d="M274 68L${274 + o} 92" stroke="${mix(acc, "#a0203a", .4)}" stroke-width="1.6"/>`).join(""); break;
      case "charm": g += `<path d="M272 0C270 26 278 44 272 66" fill="none" stroke="${metal}" stroke-width="1.6"/>` + emblemSVG("star", 272, 78, 11, metal, hi); break;
    }

    lift(k4, 1.4, 2.6, .36);

    /* ---------- 仕上げ ---------- */
    switch (P.finish) {
      case "pearl": g += area(lg([[0, "#ffd0ec", .28], [.25, "#c8f0ff", .1], [.5, "#fff6c8", .24], [.75, "#c8ffe8", .08], [1, "#d8c8ff", .3]], 0, 0, 1, 1)); break;
      case "gloss": g += `<path d="M${X0} 0H150L${X0} 170Z" fill="#fff" opacity=".1"/><path d="M170 0H186L${X0} 210V190Z" fill="#fff" opacity=".08"/>`; break;
      case "worn":
        d += `<radialGradient id="${id}wn" cx=".55" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a0a" stop-opacity=".45"/></radialGradient>`;
        g += rect(`url(#${id}wn)`);
        for (let i = 0; i < 14; i++) { const x = X0 + r() * W, y = r() * 400; g += `<path d="M${f1(x)} ${f1(y)}l${f1(-20 + r() * 40)} ${f1(-6 + r() * 12)}" stroke="#fff" stroke-opacity="${f1(.06 + r() * .1)}" stroke-width="1"/>`; }
        g += `<path d="M300 0V24L276 0Z M300 400V376L276 400Z" fill="${hi}" opacity=".18"/>`;
        break;
      case "gilt": g += `<rect x="2" y="2" width="296" height="396" rx="5" fill="none" stroke="${metal}" stroke-width="4"/><rect x="7" y="7" width="286" height="386" rx="3" fill="none" stroke="${acc}" stroke-width=".8" opacity=".6"/>`; break;
      case "burnt":
        d += `<radialGradient id="${id}bu" cx=".55" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset=".85" stop-color="#3a1a06" stop-opacity=".5"/><stop offset="1" stop-color="#120600" stop-opacity=".92"/></radialGradient>`;
        g += rect(`url(#${id}bu)`); break;
      case "stains": for (let i = 0; i < 12; i++) { const x = X0 + r() * W, y = r() * 400, s = 3 + r() * 16; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s)}" fill="#6b4a1a" opacity="${f1(.06 + r() * .12)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s)}" fill="none" stroke="#6b4a1a" stroke-opacity=".12"/>`; } break;
      case "frost":
        d += `<radialGradient id="${id}fr" cx="0" cy="0" r="1"><stop offset="0" stop-color="#f4fbff" stop-opacity=".7"/><stop offset="1" stop-color="#f4fbff" stop-opacity="0"/></radialGradient>`;
        [[X0, 0, 1, 1], [300, 0, -1, 1], [X0, 400, 1, -1], [300, 400, -1, -1]].forEach(([x, y, sx, sy]) => { g += `<rect x="0" y="0" width="90" height="90" fill="url(#${id}fr)" transform="translate(${x} ${y}) scale(${sx} ${sy})"/>`; });
        for (let i = 0; i < 40; i++) { const corner = i % 4, x = corner % 2 ? 300 - r() * 70 : X0 + r() * 70, y = corner < 2 ? r() * 70 : 400 - r() * 70; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.5 + r())}" fill="#fff" opacity=".7"/>`; }
        break;
      case "shadow":
        d += `<radialGradient id="${id}sh" cx=".55" cy=".45" r=".75"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>`;
        g += rect(`url(#${id}sh)`); break;
      case "lamp":
        d += `<radialGradient id="${id}lp" cx=".6" cy="0" r=".9"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".38"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>`;
        g += rect(`url(#${id}lp)`); break;
    }
    return { defs: d, g };
  }

  /* ---------- 表紙をつくる画面 ----------
     opts.emblems：紋章の名前の一覧（"none" で終わる）
     opts.plain：true にすると、書き方（プログラムの文字）を出さない（寄贈の間で使う）
     opts.fields：false にすると、題名・色などの入力欄を出さない（外から setCover で渡す）
     opts.onChange(cover)：表紙が変わるたびに呼ばれる
     もどり値：{ get(), set(cover) } */
  function maker(wrap, coverHTML, opts = {}) {
    const base = (opts.emblems || ["star", "moon", "leaf", "key", "eye", "heart", "feather", "flame", "sun", "crown", "flower", "drop", "bell", "hourglass", "sword", "snowflake", "anchor", "butterfly"]).filter((e) => e !== "none");
    const EMB = [...new Set([...base, ...Object.keys(EXTRA_EMB_JP)]), "none"];
    const EMB_JP = { star: "星", moon: "月", leaf: "葉", key: "鍵", eye: "目", heart: "ハート", feather: "羽根", flame: "炎", sun: "太陽", crown: "王冠", flower: "花", drop: "しずく", bell: "鈴", hourglass: "砂時計", sword: "剣", snowflake: "雪の結晶", anchor: "いかり", butterfly: "蝶", ...EXTRA_EMB_JP, none: "なし" };
    const plain = !!opts.plain, fields = opts.fields !== false;
    const state = { title: "星降る夜の物語", subtitle: "", titleDirection: "horizontal", color: "#2f4a7a", accent: "#e8c26a", textColor: "", plateColor: "", emblem: "star", ...(opts.initial || {}) };
    state.parts = { ...DEFAULT, ...((opts.initial && opts.initial.parts) || {}) };
    const chip = (group, key, label) => `<button type="button" class="cm-chip" data-g="${group}" data-k="${key}">${esc(label)}</button>`;
    const groupHTML = (k) => k === "emblem"
      ? `<div class="cm-group"><h4>紋章<button type="button" class="cm-dice" data-dice="emblem" title="紋章だけおまかせ">おまかせ</button></h4>${EMB.map((e) => chip("emblem", e, EMB_JP[e] || e)).join("")}</div>`
      : `<div class="cm-group"><h4>${esc(PARTS[k].label)}<button type="button" class="cm-dice" data-dice="${k}" title="${esc(PARTS[k].label)}だけおまかせ">おまかせ</button></h4>${Object.entries(PARTS[k].opts).map(([o, l]) => chip(k, o, l)).join("")}</div>`;
    const fieldHTML = fields ? `<div class="cm-row"><label>題名<input id="cmTitle" value="${esc(state.title)}"></label><label>副題<input id="cmSub" value="${esc(state.subtitle)}"></label></div>` : "";
    wrap.innerHTML = `<div class="cm${plain ? " plain" : ""}"><div class="cm-prev"><div class="cm-book" id="cmBook"></div><div class="cm-btns"><button type="button" class="btn small" id="cmRand">ぜんぶおまかせ</button>${plain ? "" : `<button type="button" class="btn small" id="cmCopy">書き方をコピー</button>`}</div>${plain ? "" : `<textarea id="cmOut" readonly spellcheck="false" aria-label="books.json の cover に書く内容"></textarea><p class="cm-note">books.json の本の <code>"cover"</code> を、この中身に置きかえると、この表紙になります。</p>`}</div>
      <div class="cm-ctrl">${fieldHTML}
      <div class="cm-row"><label>地の色<input type="color" id="cmColor" value="${state.color}"></label><label>飾りの色<input type="color" id="cmAccent" value="${state.accent}"></label><label>題名の色<input type="color" id="cmText" value="${state.textColor || state.accent}"></label><label class="cm-cb"><input type="checkbox" id="cmVert"${state.titleDirection === "vertical" ? " checked" : ""}>縦書き</label></div>
      <div class="cm-tabs" role="tablist"><button type="button" class="cm-tab on" data-tab="p" role="tab">見本から選ぶ</button>${GROUPS.map(([name], i) => `<button type="button" class="cm-tab" data-tab="${i}" role="tab">${esc(name)}</button>`).join("")}</div>
      <div class="cm-pane" data-pane="p"><p class="cm-tip">近いものを選んでから、色や部品をかえられます。</p><div class="cm-pre">${PRESETS.map((p, i) => `<button type="button" class="cm-set" data-set="${i}"><span class="cm-th">${coverHTML({ id: "cmset" + i, title: p.name, cover: { ...p, title: p.name, parts: { ...DEFAULT, ...p.parts } } })}</span><span>${esc(p.name)}</span></button>`).join("")}</div></div>
      ${GROUPS.map(([, keys], i) => `<div class="cm-pane" data-pane="${i}" hidden>${keys.map(groupHTML).join("")}</div>`).join("")}</div></div>`;
    const $q = (s) => wrap.querySelector(s);
    const cover = () => { const o = { title: state.title, subtitle: state.subtitle, titleDirection: state.titleDirection, color: state.color, accent: state.accent }; if (state.textColor) o.textColor = state.textColor; o.emblem = state.emblem; o.parts = { ...state.parts }; return o; };
    const draw = () => {
      $q("#cmBook").innerHTML = coverHTML({ id: opts.bookId || "maker", title: state.title || " ", cover: { ...state, title: state.title || " ", parts: { ...state.parts } } });
      if (!plain) $q("#cmOut").value = `"cover": ${JSON.stringify(cover(), null, 2)}`;
      wrap.querySelectorAll(".cm-chip").forEach((b) => b.classList.toggle("on", (b.dataset.g === "emblem" ? state.emblem : state.parts[b.dataset.g]) === b.dataset.k));
      if (opts.onChange) opts.onChange(cover());
    };
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const sync = () => { $q("#cmColor").value = state.color; $q("#cmAccent").value = state.accent; $q("#cmText").value = state.textColor || state.accent; $q("#cmVert").checked = state.titleDirection === "vertical"; };
    const QUIET = { scene: .55, sparkle: .4, band: .5, clasp: .55, bookmark: .6, finish: .45, titleDeco: .45 }; // おまかせで「なし」になりやすい部品（にぎやかになりすぎないように）
    const rollPart = (k) => { const keys = Object.keys(PARTS[k].opts); state.parts[k] = QUIET[k] && Math.random() < QUIET[k] ? "none" : pick(keys); };
    wrap.addEventListener("click", (e) => {
      const tab = e.target.closest(".cm-tab");
      if (tab) { wrap.querySelectorAll(".cm-tab").forEach((t) => t.classList.toggle("on", t === tab)); wrap.querySelectorAll(".cm-pane").forEach((p) => { p.hidden = p.dataset.pane !== tab.dataset.tab; }); return; }
      const dice = e.target.closest(".cm-dice");
      if (dice) { if (dice.dataset.dice === "emblem") state.emblem = pick(EMB.slice(0, -1)); else { const keys = Object.keys(PARTS[dice.dataset.dice].opts).filter((o) => o !== state.parts[dice.dataset.dice]); state.parts[dice.dataset.dice] = pick(keys); } draw(); return; }
      const set = e.target.closest(".cm-set");
      if (set) { const p = PRESETS[+set.dataset.set]; Object.assign(state, { color: p.color, accent: p.accent, textColor: "", plateColor: "", emblem: p.emblem, titleDirection: p.titleDirection || "horizontal", parts: { ...DEFAULT, ...p.parts } }); sync(); draw(); wrap.querySelectorAll(".cm-set").forEach((b) => b.classList.toggle("on", b === set)); return; }
      const b = e.target.closest(".cm-chip"); if (!b) return;
      if (b.dataset.g === "emblem") state.emblem = b.dataset.k; else state.parts[b.dataset.g] = b.dataset.k; draw();
    });
    if (fields) {
      $q("#cmTitle").addEventListener("input", (e) => { state.title = e.target.value; draw(); });
      $q("#cmSub").addEventListener("input", (e) => { state.subtitle = e.target.value; draw(); });
    }
    $q("#cmColor").addEventListener("input", (e) => { state.color = e.target.value; draw(); });
    $q("#cmAccent").addEventListener("input", (e) => { state.accent = e.target.value; if (!state.textColor) $q("#cmText").value = e.target.value; draw(); });
    $q("#cmText").addEventListener("input", (e) => { state.textColor = e.target.value; draw(); });
    $q("#cmVert").addEventListener("change", (e) => { state.titleDirection = e.target.checked ? "vertical" : "horizontal"; draw(); });
    $q("#cmRand").addEventListener("click", () => {
      Object.keys(PARTS).forEach(rollPart);
      if (state.parts.emblemPos === "none" && Math.random() < .7) state.parts.emblemPos = "middle";
      state.emblem = pick(EMB.slice(0, -1));
      const hue = Math.floor(Math.random() * 360), hsl = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); };
      state.color = hsl(hue, .45, .25); state.accent = hsl((hue + 160 + Math.random() * 60) % 360, .6, .72); state.textColor = "";
      $q("#cmColor").value = state.color; $q("#cmAccent").value = state.accent; $q("#cmText").value = state.accent; draw();
    });
    if (!plain) $q("#cmCopy").addEventListener("click", () => { const t = $q("#cmOut"); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand("copy"); } $q("#cmCopy").textContent = "コピーしました"; setTimeout(() => { $q("#cmCopy").textContent = "書き方をコピー"; }, 1600); });
    draw();
    return {
      get: cover,
      set(c) { // 題名などを外から変える（寄贈の間の入力欄から）
        Object.assign(state, c || {}); if (c && c.parts) state.parts = { ...DEFAULT, ...c.parts };
        sync();
        draw();
      }
    };
  }

  const CSS = `.cm-pre { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 12px 10px; }
.cm-set { appearance: none; border: 0; background: none; padding: 5px 5px 7px; border-radius: 8px; cursor: pointer; font: inherit; font-size: 12px; line-height: 1.4; color: inherit; text-align: center; }
.cm-set:hover, .cm-set.on { background: rgba(214,176,98,.24); } .cm-set:focus-visible { outline: 2px solid #d6b062; outline-offset: 2px; }
.cm-th { display: block; aspect-ratio: 3 / 4; margin-bottom: 5px; pointer-events: none; } .cm-th svg { display: block; width: 100%; height: 100%; }
.cm-tip { margin: 0 0 10px; font-size: 13px; }
.cm { display: grid; grid-template-columns: minmax(180px, 300px) 1fr; gap: 20px; align-items: start; }
.cm-prev { position: sticky; top: 8px; display: grid; gap: 10px; }
.cm-book { aspect-ratio: 3 / 4; border-radius: 6px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,.5); }
.cm-book svg { width: 100%; height: 100%; display: block; }
.cm-btns { display: flex; gap: 8px; flex-wrap: wrap; }
.cm textarea { width: 100%; box-sizing: border-box; height: 170px; font: 11px/1.5 ui-monospace, monospace; background: #120e1e; color: #e8e0f4; border: 1px solid rgba(214,176,98,.4); border-radius: 8px; padding: 8px; }
.cm-note { font-size: 12px; opacity: .8; margin: 0; }
.cm-row { display: flex; flex-wrap: wrap; gap: 10px 14px; margin-bottom: 10px; align-items: end; }
.cm-row label { display: grid; gap: 4px; font-size: 12px; }
.cm-row input:not([type=checkbox]) { font: inherit; font-size: 14px; padding: 5px 8px; border-radius: 6px; border: 1px solid rgba(214,176,98,.5); background: #1a1528; color: #f2ecdc; min-width: 0; }
.cm-row input[type=color] { width: 54px; height: 32px; padding: 2px; }
.cm-row .cm-cb { display: flex; gap: 6px; align-items: center; font-size: 13px; }
.cm-tabs { display: flex; flex-wrap: wrap; gap: 4px; margin: 4px 0 12px; border-bottom: 1px solid rgba(214,176,98,.35); }
.cm-tab { border: 1px solid rgba(214,176,98,.35); border-bottom: 0; background: rgba(255,255,255,.03); color: #d8d0e8; border-radius: 8px 8px 0 0; padding: 6px 14px; font: 13px/1.4 var(--font-ui, sans-serif); cursor: pointer; }
.cm-tab.on { background: #e8c26a; color: #2b2118; font-weight: 700; }
.cm-group { margin-bottom: 12px; }
.cm-group h4 { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; font-size: 12px; letter-spacing: .14em; color: #e8c26a; font-weight: 700; }
.cm-dice { border: 1px dashed rgba(214,176,98,.55); background: none; color: #e8c26a; border-radius: 999px; padding: 1px 9px; font: 11px/1.5 var(--font-ui, sans-serif); letter-spacing: 0; cursor: pointer; }
.cm-chip { border: 1px solid rgba(214,176,98,.45); background: rgba(255,255,255,.04); color: #f2ecdc; border-radius: 999px; padding: 4px 11px; margin: 0 5px 5px 0; font: 12px/1.4 var(--font-ui, sans-serif); cursor: pointer; }
.cm-chip.on { background: #e8c26a; color: #2b2118; border-color: #e8c26a; font-weight: 700; }
@media (max-width: 640px) { .cm { grid-template-columns: 1fr; gap: 12px; } .cm-prev { position: sticky; top: 0; z-index: 5; display: flex; gap: 12px; align-items: center; padding: 8px; margin: 0 -8px; background: #17143a; border-radius: 0 0 12px 12px; box-shadow: 0 8px 16px rgba(0,0,0,.35); } .cm-book { flex: 0 0 112px; } .cm-btns { flex-direction: column; } .cm.plain .cm-prev textarea, .cm-prev textarea, .cm-note { display: none; } }`;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  return { render, maker, readable, contrast, PARTS, PRESETS, DEFAULT, emblemExtra, EXTRA_EMB_JP };
};
