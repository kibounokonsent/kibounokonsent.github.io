# 血と肉 事件資料

`index.html` を開けば動きます。GitHub Pages には、このフォルダの中身をそのまま置いてください。

左が記録の一覧と検索、右が書類です。ネタバレの切り替えは右上。

| 場所 | 中身 |
|---|---|
| `js/data.js` | 文章・人物・個体・時系列・写真の場所。**書き足すのはほぼここだけ** |
| `js/app.js` | 画面の動きと、書類の様式 |
| `css/style.css` | 見た目 |
| `css/yogore.css` | 傷んだ紙の輪郭と汚れの画像 |
| `js/sound.js` | 音（合成音） |
| `img/` | ロゴと、血と肉の元の絵（SVG） |
| `photo/` | 現場写真、血と肉の写真（`kaibutsu-…`）、紙の汚れ |

## 人物の写真
`PORTRAIT_IMGS` に絵の場所を書く。縦長 3:4。空のうちは「未定」。
```js
const PORTRAIT_IMGS = { iida:'img/iida.svg', kanda:'', hanae:'', haruko:'', streamer:'' };
```

## 個体記録（No.01〜No.10）
`SPECIMENS` に名称・種類・確認地点・説明・絵の場所を書く。空の欄は「未定」。
絵の場所は、写真なら `photo/kaibutsu-no01.webp`、元の絵に戻すなら `img/no01.svg`。

## 書類を増やす
1. `DOCS` に足す（`no` 番号、`title` 件名、`kind` 種別、`fields` 表、`body` 本文）。
2. `CATS` の、載せたい分類の `docs` に名前を足す。

`kind` が「捜査記録」だと捜査報告書、`person:true` だと人物資料の様式になります。

## 写真を貼る
`PHOTOS` に `[ファイル, 説明]` を書くと、別添の台紙が付きます。2枚ごとに1ページ。
```js
way:[['photo/way1.webp','村への道']],
```

## そのほか
- `DIRT` … 紙の傷みと血。`[1枚目, 2枚目以降]` に `css/yogore.css` の名前を書く。きれいな紙に戻すなら行から消す
- `LOCK` … ネタバレなしで閲覧制限にする記録
- `TIMELINE` … 時系列表

← → で前後の書類へ移れます。
