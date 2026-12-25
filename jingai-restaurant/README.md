# 人外レストラン｜設定・資料集

静的サイトです。フォルダごとサーバーに置けば、そのまま動きます。`index.html` だけでなく `img/` も必ず一緒に置いてください。

## ファイル

| ファイル | 内容 |
| --- | --- |
| index.html | サイト本体（HTML・CSS・JavaScript をすべて含む） |
| img/ | 店内の絵。`名前.webp`（1600×900、背景用）と `名前-s.webp`（480×270、関連する資料のカード用）。`gramophone-s.webp` は音の設定パネルの絵 |
| game/ | ゲーム本体。`game/index.html` で開く。中の説明は `game/README.md` |
| ogp.png | SNS で共有したときの画像（1200×630） |
| favicon.svg / favicon-32.png | ブラウザのタブのアイコン |
| apple-touch-icon.png | iPhone のホーム画面のアイコン（180×180） |
| icon-512.png | 大きいアイコン（512×512） |
| site.webmanifest | ホーム画面に追加したときの名前とアイコン |

## 公開するときに直すところ

SNS の共有画像は、絶対 URL でないと表示されないサービスがあります。
公開先の URL が決まったら、index.html の次の2か所を書き換えてください。

```html
<meta property="og:image" content="ogp.png">
<meta name="twitter:image" content="ogp.png">
```

例：`content="https://example.com/jingai-restaurant/ogp.png"`

あわせて `<meta property="og:url" content="公開先のURL">` を追加すると確実です。

## ゲームへのリンク

開店画面、右上の「ゲーム」、記事「ゲーム概要」の3か所から `game/index.html` を開きます。別の場所に置くときは、index.html の `const GAME_URL="game/index.html"` を書き換えてください。ゲームを新しくするときは、`game/` の中身を入れ替えます。

## 記事の追加・編集

index.html の中の `const DOCS=[ ... ]` が記事のデータです。1件はこの形です。

```js
{id:"hero", cat:"creature", title:"主人公", no:"C-001",
 summary:"一覧の伝票に出る一文",
 fields:[["種別","人外"],["名前",null]],   // null は「未記入」と表示される（任意）
 body:["本文の段落1","本文の段落2"],
 list:["番号付きの確認事項"],                // 任意
 open:["まだ決まっていない項目"],            // 「未記入の項目」に並ぶ（任意）
 rel:["guests","kitchen"],                   // 関連する資料の id
 scene:"kitchen",                            // 場所。音の聞こえ方に使う（任意）
 pic:"hero"}                                 // 背景の絵。img/ のファイル名（任意）
```

- `cat` は `world`（世界観）・`creature`（人外図鑑）・`facility`（設備）・`menu`（料理）・`guide`（手引き）のどれか。
- `scene` は `reception`（受付）・`dining`（客席）・`kitchen`（厨房）・`butchery`（解体所）のどれか。省略するとカテゴリごとの場面になります。
- `pic` は `img/` にある絵の名前。省略すると `scene`（それも無ければカテゴリ）の絵が出ます。自分の絵を使うときは `名前.webp` と `名前-s.webp` の2枚を `img/` に入れて、その名前を書いてください。
- 狭い画面で絵のどこを中央に置くかは `FOCUS`、灯りのゆらぎの位置は `LIT` で決まります。どちらも書かなくても動きます。
- `id` は URL の末尾（`#hero`）にもなるので、英数字で付けてください。
- 血のにじみの形と位置は `id` から自動で決まります。

## 音について

音はすべてブラウザ内で合成しているため、音声ファイルはありません。
開店画面で「店内の音：あり／なし」を切り替えられます。選んだ内容は次に開いたときも引き継がれます。
音量と曲は右上の「音」から変えられます。

- 曲：ワルツ・夜想曲（この2曲は蓄音機で鳴らしている音）・オルゴール・曲なし。最初の曲を変えるときは、index.html の `"waltz"` を `nocturne`・`box`・`none` に変えます（`pickTune(` の行の最後）。
- 効果音：`const FX={ ... }` が音の中身、`const ARRIVE={ ... }` が「どの絵の記事を開いたときに何が鳴るか」です。`pic` と音の名前を並べると、新しい絵にも音を付けられます。

## 操作

- `←` `→`：前後の資料へ
- `/`：検索
- 左上の店名：開店画面へ戻る
