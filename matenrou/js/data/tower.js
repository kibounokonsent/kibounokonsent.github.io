/* =========================================================
   魔天楼の塔（サイトの階層構造）
   ・HEAVEN：地上から上へ。天使の階級をのぼり、最上階に「神への扉」
   ・ABYSS ：地上から下へ。悪魔の階級をくだり、最下層に「魔神への扉」
   ・floor：階の表示 ／ name：名前 ／ text：説明 ／ links：関連記事ID
   ・choirs を持つ階は、その中に小さな階段（段）を表示します
   ・echo：その階で感じる「人の世の遠さ」の一行（階の上に小さく出ます。空欄なら出ません）
   ・扉（gate）の text は自由に書き換えてください
   ========================================================= */
window.TOWER = {
  ground: {
    floor: 'G', name: '地上', sub: '人の世',
    text: '人が暮らし、天使が紛れ、悪魔と契約者が戦う場所。ここから上へ昇れば天界へ、下へ潜れば魔界へ近づく。',
    echo: '街の灯と、人の声がある。'
  },

  heaven: {
    title: '昇塔', latin: 'Ad Caelum', sub: '天界へ',
    floors: [ /* 下から上の順 */
      { floor: '1F', echo: '街の音が、まだ足もとから聞こえる。', name: '化級', text: '武装した人間数人と互角。本能で動き、言葉を持たない。天使にだけある階級。', links: ['angel-ranks/ka', 'shoshinden'] },
      { floor: '2F', echo: '人の声が、遠のいていく。', name: '霊級', text: '契約者ペアと互角か、やや上。小さな異能力を持ち、擬態や攪乱に長ける。', links: ['angel-ranks/rei'] },
      { floor: '3F', echo: '地上の灯が、星と見分けられない。', name: '命級', text: '契約者ペアでは苦戦する。戦う力も知能も高く、人の言葉を解すものもいる。', links: ['angel-ranks/mei'] },
      { floor: '4F', echo: '人の言葉が、意味をなくしはじめる。', name: '王級', text: '広い範囲に及ぶ強力な異能を扱い、独自の戦術を持つ。人の世に深く潜むこともできる。メシア教会を作ったのも、王級天使である。', links: ['angel-ranks/ou', 'messiah-church'] },
      { floor: '5F', echo: '音が、ない。', name: '司級', text: '国家災害級。意思と社会性を持ち、組織で動く。世界で16体が確認されている。司級の天使には九つの階位があり、上へ行くほど神に近い。', links: ['angel-ranks/tsukasa', 'angel-hierarchy'],
        choirs: [ /* 下から上の順 */
          { name: 'アンゲロイ', note: '人と最も関わりが深い／共天教会の創設者' },
          { name: 'アルカンゲロイ', note: 'ラファエルの創設者' },
          { name: 'アルカイ' }, { name: 'エクスーシアイ' }, { name: 'デュナメイス' },
          { name: 'キュリオテーテス' }, { name: 'トロノイ' }, { name: 'ケルビム' },
          { name: 'セラフィム', note: '神と対話ができる' }
        ] },
      { floor: '6F', echo: 'ここに、人の居場所はない。', name: '神級', text: '世界崩壊レベル。天使では「メシア」がこれに当たる。', links: ['angel-ranks/kami', 'messiah'] }
    ],
    gate: { name: '神への扉', latin: 'Porta Dei', text: '塔の頂。この扉の向こうは、天界だとされる。上位の天使ほど神と対話ができるという。', links: ['angel-hierarchy', 'blessing'] }
  },

  abyss: {
    title: '降塔', latin: 'De Profundis', sub: '魔界へ',
    floors: [ /* 上から下の順 */
      { floor: 'B1', echo: '人の足音が、頭上に響いている。', name: '霊級', text: '悪魔の多くはこの階級で現れる。小さな異能力を持ち、擬態や攪乱に長ける。', links: ['demon-ranks/rei', 'demon'] },
      { floor: 'B2', echo: '陽の光は、もう届かない。', name: '命級', text: 'この階級になると、悪魔の人格も独り立ちする。', links: ['demon-ranks/mei'] },
      { floor: 'B3', echo: '誰かの名を呼ぶ声が、熱に溶ける。', name: '王級', text: '広い範囲に及ぶ、強力な異能を扱う。階級が上がるほど人の形を会得し、その姿は前世の姿だとされる。', links: ['demon-ranks/ou', 'soul-cycle'] },
      { floor: 'B4', echo: '人の形をしたものだけが、ここにいる。', name: '司級', text: '国家災害級。世界で9体が確認されている。王級天使との戦いには、司級悪魔の力が要る。', links: ['demon-ranks/tsukasa'] },
      { floor: 'B5', echo: '記録は、ここで途切れている。', name: '神級', text: '悪魔の神級は、確認されていない。', links: ['demon-ranks/kami'], unknown: true }
    ],
    gate: { name: '魔神への扉', latin: 'Porta Inferi', text: '塔の底。この扉の向こうは、魔界だとされる。', links: ['blessing', 'seven-sins'] }
  }
};
