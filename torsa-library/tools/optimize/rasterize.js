/* 重い部品の SVG を、軽い絵（.webp）にするプログラム
   使いかた（このフォルダで。playwright と sharp が必要：npm i playwright sharp）
     1. 図書館のフォルダでサーバーを動かす：python -m http.server 8765
     2. node rasterize.js
   できた .webp は SVG と同じ場所に入ります。data/scene.json の file を .webp にすると使われます
   （棟ごとの色ちがい assets/themes/○○/ も、もとの部品が .webp なら .webp を使います）。 */
const { chromium } = require("playwright");
const sharp = require("sharp");
const path = require("path");
const ROOT = path.resolve(__dirname, "../..");
// [ファイル, 横, 縦]：1080p の画面に出る大きさの約2倍
const JOBS = [
  ["assets/parts/bookcase_b2.svg", 1051, 1600], ["assets/themes/east/bookcase_b2.svg", 1051, 1600], ["assets/themes/west/bookcase_b2.svg", 1051, 1600], ["assets/themes/annex/bookcase_b2.svg", 1051, 1600],
  ...["assets/parts", "assets/themes/east", "assets/themes/west"].flatMap((d) => ["c", "d"].map((k) => [`${d}/bookcase_${k}.svg`, 1051, 1600])),
  ["assets/parts/tree_small_a.svg", 548, 820], ["assets/parts/tree_small_b.svg", 436, 820], ["assets/parts/tree_a.svg", 433, 820], ["assets/parts/tree_b.svg", 576, 760],
  ["assets/parts/blossom_a.svg", 489, 700], ["assets/parts/blossom_b.svg", 421, 560], ["assets/parts/plant.svg", 813, 800],
  // 窓（ステンドグラス）
  ...["window", "window_celestial", "window_star", "window_leaf"].map((n) => [`assets/parts/${n}.svg`, 950, 1120]), ["assets/themes/west/window_star.svg", 950, 1120], ["assets/themes/annex/window.svg", 950, 1120],
  // 扉
  ...["assets/parts/end_door", "assets/parts/donate_door", "assets/parts/forbidden_door", "assets/themes/east/end_door", "assets/themes/west/end_door", "assets/themes/vault/end_door"].map((n) => [`${n}.svg`, 619, 990]),
  // 手前の植物（ぼかして暗くした版。もとは front_plant.svg で、front_plant_dark.svg はそれにぼかしをかけたもの）
  ["assets/parts/front_plant_dark.svg", 454, 447],
  // 赤い月の間と、そこへの廊下
  ["kaneru/red_room.svg", 1920, 1200], ["kaneru/red_corridor.svg", 2354, 1100], ["kaneru/red_door.svg", 480, 892], ["kaneru/red_candelabra.svg", 250, 600],
  // 羊の間への廊下
  ["assets/parts/sheep_wall.svg", 700, 1207], ["assets/parts/sheep_wall_fade.svg", 700, 1207], ["assets/parts/sheep_art_a.svg", 320, 424], ["assets/parts/sheep_art_b.svg", 320, 424], ["assets/parts/sheep_mat.svg", 600, 148],
  // 禁書庫
  ...["grim_shelf", "grim_shelf_b", "grim_shelf_c"].map((n) => [`assets/parts/${n}.svg`, 800, 1217]), ["assets/parts/vault_gate.svg", 950, 1120], ["assets/parts/vault_ceiling.svg", 1444, 602], ["assets/themes/vault/far_gallery.svg", 594, 1067], ["assets/themes/vault/far_pavilion.svg", 1287, 1056],
  // 空・つる（じゅうたん carpet・rug・机 desk・天球儀 orrery は、SVG のほうが軽いので変えない）
  ...["assets/svg/custom/sky", "assets/themes/east/sky", "assets/themes/west/sky"].map((n) => [`${n}.svg`, 2166, 903]), ["assets/parts/turu.svg", 420, 339], ["assets/parts/aloe.svg", 286, 320],
  // 図書館の間
  ["assets/parts/annex_room.svg", 2880, 1200], ["assets/parts/annex_cabinet.svg", 420, 372], ["assets/parts/annex_drawer.svg", 132, 150], ...[1, 2, 3, 4].map((n) => [`assets/parts/annex_stand_${n}.svg`, 480, 200 + n * 300]),
  // 寄贈の間
  ["assets/parts/donate_room.svg", 2000, 1100],
  // 羊の間
  ["assets/parts/sheeproom.svg", 2240, 1400], ["assets/parts/sheeproom_bed.svg", 1150, 1680], ["assets/parts/sheeproom_curtain.svg", 280, 1440], ["assets/parts/sheeproom_yarn.svg", 340, 260],
  // 奥の回廊（遠くにあるので、ほぼ等倍）
  ...["assets/parts", "assets/themes/east", "assets/themes/west"].flatMap((d) => [[`${d}/far_gallery.svg`, 594, 1067], [`${d}/far_pavilion.svg`, 1287, 1056], [`${d}/far_stairs.svg`, 216, 780]])
];
(async () => {
  const b = await chromium.launch();
  const only = process.argv.slice(2);   // node rasterize.js door far_ のように書くと、名前にその文字が入るものだけ作る
  for (const [src, w, h] of JOBS) {
    if (only.length && !only.some((o) => src.includes(o))) continue;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto("http://localhost:8765/tools/");
    await p.setContent(`<html><body style="margin:0;background:transparent"><img src="http://localhost:8765/${src}" style="display:block;width:${w}px;height:${h}px"></body></html>`);
    await p.waitForTimeout(400);
    const png = await p.screenshot({ omitBackground: true }); await p.close();
    await sharp(png).webp({ quality: 75, alphaQuality: 86, effort: 6 }).toFile(path.join(ROOT, src.replace(/\.svg$/, ".webp")));
    console.log("できた", src.replace(/\.svg$/, ".webp"));
  }
  await b.close();
})();
