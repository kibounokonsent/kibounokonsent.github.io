/* =====================================================================
   データ：文章・人物・場面・絵の場所は、すべてこのファイルにある
   fields: [項目, 値, 赤字なら1]   body: 段落。{x} の文字は欠落して見える。
   {spoiler:true, t:'…'} の段落は「ネタバレあり」のときだけ出る。 {sec:'見出し'} は小見出し。
   ===================================================================== */
const on = () => S.spoil;   // ネタバレありか（S は js/app.js）

const PEOPLE = [
  { id:'iida',   name:'飯田 春樹', ruby:'いいだ はるき', age:31, line:'警察官。年齢の割に若々しく、20代に見える。' },
  { id:'kanda',  name:'神田 五十嵐', ruby:'かんだ いがらし', age:43, line:'警察官。飯田の先輩・上司・相棒。煙草を吸う。' },
  { id:'hanae',  name:'飯田 花恵', ruby:'いいだ はなえ', age:null, line:'飯田春樹の妻。御身神村に住む。' },
  { id:'haruko', name:'飯田 晴子', ruby:'いいだ はるこ', age:null, line:'飯田春樹の娘。御身神村に住む。' },
  { id:'streamer', name:'配信者', ruby:'氏名 ○○', age:null, line:'御身神山に入った動画配信者。行方不明。' },
];

const DOCS = {
  /* ---- 署の資料 ---- */
  case: { no:'資料 01', title:'事件概要', kind:'捜査資料',
    fields:()=>[['件名','御身神山における行方不明事案'],['対象','動画配信者 1名'],['場所','御身神山'],['状況','山に入ったまま帰らない','1']],
    body:()=>['御身神山に入った動画配信者が、行方不明となっている。','配信・録画された映像が残っており、山の中で何か異常なものに遭遇した可能性がある。','以上を受け、御身神山の捜索・調査を行う。'] },
  video: { no:'資料 02', title:'配信映像についての報告書', kind:'報告書',
    fields:()=>[['対象','御身神山で撮影された配信・録画映像'],['状態','映像のみ残る'],['反響','映像が話題になっている']],
    body:()=>['配信者は、噂のある山として御身神山を探索していた。','配信の途中で、異常が起こる。映像には、人型の異常な存在が映っている。','この映像により、御身神山で何か異常なことが起きていると認識された。'] },
  mountain: { no:'資料 03', title:'御身神山', kind:'地域資料', go:true,
    fields:()=>[['区分','山'],['経路','山道 → 村への道 → 御身神村'],['集落','御身神村（飯田春樹の故郷）'],['備考','噂のある山。配信者が入った山']],
    body:()=>['配信者が入り、行方が分からなくなった山。','山の先に御身神村があり、村へは山道を通って向かう。'] },

  /* ---- 人物 ---- */
  iida: { no:'人物 01', title:'飯田 春樹', ruby:'いいだ はるき', kind:'人物資料', person:true,
    fields:()=>[['年齢','31歳'],['職業','警察官'],['家族','妻・花恵　娘・晴子'],['故郷','御身神村']],
    body:()=>['年齢の割に若々しく、20代に見える。そのことで、神田からは嫉妬されている。','神田の煙草は嫌い。どちらかと言うと、酒が好き。','御身神山の先、御身神村に妻と娘がいる。'] },
  kanda: { no:'人物 02', title:'神田 五十嵐', ruby:'かんだ いがらし', kind:'人物資料', person:true,
    fields:()=>[['年齢','43歳'],['職業','警察官'],['関係','飯田の先輩・上司・相棒']],
    body:()=>['非常に優秀な警察官。煙草を吸う。帽子と髭が似合う。','飯田が年齢の割に若々しいことを、羨ましがっている。'] },
  hanae: { no:'人物 03', title:'飯田 花恵', ruby:'いいだ はなえ', kind:'人物資料', person:true,
    fields:()=>[['続柄','飯田春樹の妻'],['居住','御身神村']], body:()=>[] },
  haruko: { no:'人物 04', title:'飯田 晴子', ruby:'いいだ はるこ', kind:'人物資料', person:true,
    fields:()=>[['続柄','飯田春樹の娘'],['居住','御身神村']], body:()=>[] },
  streamer: { no:'人物 05', title:'配信者', ruby:'氏名 ○○', kind:'人物資料', person:true,
    fields:()=>[['職業','動画配信者'],['経緯','噂のある山として御身神山を探索'],['現在','行方不明','1']],
    body:()=>['配信中に異常が起こり、以後の行方は知れない。'] },

  /* ---- 山で見つける資料 ---- */
  enter: { no:'記録 01', title:'入山', kind:'捜査記録',
    fields:()=>[['位置','御身神山'],['人員','6名'],['車両','使用可'],['通信','良好']],
    body:()=>['捜索のため、車で御身神山へ入る。','同行は飯田、神田ほか4名。'] },
  comm: { no:'記録 02', title:'通信途絶', kind:'捜査記録',
    fields:()=>[['位置','御身神山 山道'],['通信','接続不能','1'],['外部連絡','不可','1']],
    body:()=>['山道に入ってから、インターネット・通信が繋がらない。','外部との連絡が取れないまま、捜索を続ける。'] },
  slide: { no:'記録 03', title:'土砂', kind:'捜査記録',
    fields:()=>[['位置','御身神山 山道'],['車両','使用不能','1'],['帰路','通行不能','1']],
    body:()=>['土砂災害が発生した。乗ってきた車両は土砂により壊れた。','来た道も土砂で塞がれ、引き返すことはできない。'] },
  trace: { no:'記録 04', title:'捜索状況', kind:'捜査記録',
    fields:()=>[['位置','御身神山 山中'],['配信者','発見に至らず'],['所見','配信映像の経路と重なる']],
    body:()=>['現在の進路は、配信映像に映っていた山道と同じ経路上にあると思われる。','配信者の行方は、依然知れない。'] },
  meet: { no:'記録 05', title:'遭遇', kind:'捜査記録',
    fields:()=>[['位置','御身神山 山中'],['接触','人型の異常な存在','1'],['人員','4名']],
    body:()=>['山中で、人型の異常な存在と遭遇した。配信映像に映っていたものと同種と思われる。','同行者2名の所在が分からなくなった。'] },
  way: { no:'記録 06', title:'村への道', kind:'捜査記録',
    fields:()=>[['位置','村への道'],['人員','2名','1']],
    body:()=>['さらに2名の所在が分からなくなった。','残っているのは飯田、神田の2名。','2名は、御身神村へたどり着いた。'] },
  village: { no:'資料 04', title:'御身神村', kind:'地域資料', decay:true,
    fields:()=>[['区分','集落（飯田春樹の故郷）'],['住民', on()?'感染':'不明','1'],['施設情報','{記}{載}{途}{切}れ'],['飯田宅', on()?'マザーが形成されている':'内部に何かが形成されている']],
    body:()=>['ここは飯田の{故}郷である。','村の様子が、以前と{違}う。人の姿をしたものがいるが、元の人間とはかけ離れている。',
      {spoiler:true, t:'村全体が巨大な感染地帯になっている。村人も、近所の住民も、山中で所在が分からなくなった警察官たちも、感染している。'},
      '飯田が帰ろうと{し}ていた場所は、'] },
  chitoniku: { no:'資料 05', title:'血と肉', kind:'異常存在', hanko:'閲覧可', figure:true,
    fields:()=>[['区分','人型の異常な存在'],['確認地点','御身神山、御身神村'],['性質','人や生物に感染する'],['閲覧条件','感染']],
    body:()=>['配信映像に映り、御身神山および御身神村で確認された異常な存在。','感染した人や生物は、元の姿とはかけ離れたものになる。',
      {sec:'種類'}, ...KINDS.filter(k=>!k.spoiler||on()).map(k=>({t:`<b>${k.name}</b>　${k.text}`, spoiler:k.spoiler})),
      {sec:'個体記録'}, '確認された個体は No.01 から No.10 として記録している。個体記録から閲覧できる。'] },
  /* ネタバレ記事：内容は全てネタバレ。資料側では一般区分だと閲覧制限（DB_LOCK）、ゲームではネタバレありの村でのみ登場する */
  mother: { no:'資料 06', title:'マザー', kind:'異常存在',
    fields:()=>[['確認地点','御身神村 飯田宅'],['正体','飯田花恵・晴子が融合した存在','1'],['性質','純粋種を絶えず生み続ける','1']],
    body:()=>['御身神村の飯田宅に形成された存在。',
      {spoiler:true, t:'飯田の妻・花恵と娘・晴子が融合したもの。'},
      {spoiler:true, t:'マザーは、純粋種を絶えず生み続けている。'}] },
  kandaFall: { no:'記録 07', title:'神田', kind:'捜査記録',
    fields:()=>[['位置','御身神村'],['人員','1名','1']],
    body:()=>['村の中で、神田が感染した。','神田は倒れた。'] },
};

/* 血と肉の絵。SVGファイルの場所を書く（例：'photo/kaibutsu-chitoniku.webp'）。
   「血と肉」の報告書に使われる。空なら「未定」の枠になる。 */
const CHITONIKU_IMG = 'photo/kaibutsu-chitoniku.webp';

/* 人物の写真。絵ができたら  iida:'img/iida.svg'  のように場所を書く（SVG・PNG・JPGどれでも）。
   空のうちは「未定」の枠が出る。縦長 3:4 の絵がぴったり収まる。人物資料の写真欄に出る */
const PORTRAIT_IMGS = {
  iida:'', kanda:'', hanae:'', haruko:'', streamer:'',
};

/* 血と肉 No.01〜No.10。名称・種類・確認地点・説明・絵の場所を書き込む。
   kind：'感染種' か '純粋種'（純粋種はネタバレなしだと「不明」と表示）
   text：説明の段落。空なら「記述なし」
   img ：その個体の写真か絵（例：'photo/kaibutsu-no01.webp'。元の絵の 'img/no01.svg' でもよい）。空なら「未定」の枠になる */
const SPECIMENS = [
  { name:'', kind:'', place:'', text:[], img:'photo/kaibutsu-no01.webp' },   // No.01
  { name:'', kind:'', place:'', text:[], img:'photo/kaibutsu-no02.webp' },   // No.02
  { name:'', kind:'', place:'', text:[], img:'photo/kaibutsu-no03.webp' },   // No.03
  { name:'', kind:'', place:'', text:[], img:'photo/kaibutsu-no04.webp' },   // No.04
  { name:'', kind:'', place:'', text:[], img:'' },   // No.05
  { name:'', kind:'', place:'', text:[], img:'' },   // No.06
  { name:'', kind:'', place:'', text:[], img:'' },   // No.07
  { name:'', kind:'', place:'', text:[], img:'' },   // No.08
  { name:'', kind:'', place:'', text:[], img:'' },   // No.09
  { name:'', kind:'', place:'', text:[], img:'' },   // No.10
];

/* 血と肉の種類。spoiler:true は「ネタバレあり」のみ */
const KINDS = [
  { name:'感染種', text:'人や生物が感染したもの。もともと人間や生物だったものが、感染することで生まれる。' },
  { name:'純粋種', text:'マザーから生まれた種類。感染したものとは違い、マザーから生み出される。', spoiler:true },
];

/* 時系列。上から起きた順。docs は関連する記録、comm/car/ret は通信・車両・帰路の途絶、gone は消えた人数 */
const TIMELINE = [
  { place:'御身神山', text:['御身神山に入った動画配信者が、行方不明となっている。'], docs:['case','video'] },
  { place:'御身神山', text:['車で山へ入る。','配信者が入った山。'], docs:['enter'] },
  { place:'山道', text:['木が深くなってきた。','携帯の電波が無い。'], docs:['comm'], comm:1 },
  { place:'山道', text:['土砂が崩れた。','車は壊れ、来た道も塞がれた。'], docs:['slide'], car:1, ret:1 },
  { place:'山道', text:['歩いて進む。','この道は、映像で見た道に似ている。'], docs:['trace'] },
  { place:'山中', text:['何かがいる。'], docs:['meet'], gone:2 },
  { place:'村への道', text:['二人になった。'], docs:['way'], gone:2 },
  { place:'御身神村', text:['{故}郷に着いた。'], docs:['village'] },
  { place:'御身神村', text:['……'], docs:['chitoniku','mother'] },
  { place:'御身神村', text:['神田さん。'], docs:['kandaFall'] },
  { place:'', text:['飯田は村から逃げた。','飯田は崖から落ちた。'], docs:[], end:1 },
];

/* 書類に貼る写真。[ファイル, 写真の説明]。photo/ に入れた画像の場所を書く */
const PHOTOS = {
  mountain:[['photo/mountain1.webp','御身神山　入口付近'],['photo/mountain2.webp','御身神山　山道']],
  video:[['photo/video1.webp','配信映像　山道'],['photo/video2.webp','配信映像　人型の異常な存在']],
  enter:[['photo/enter1.webp','入山地点']],
  comm:[['photo/comm1.webp','通信が途絶した地点']],
  slide:[['photo/slide1.webp','土砂の崩落箇所'],['photo/slide2.webp','土砂により壊れた車両']],
  trace:[['photo/trace1.webp','配信映像と経路が重なる地点'],['photo/trace2.webp','同地点から先の山道']],
  way:[['photo/way1.webp','村への道']],
  village:[['photo/village1.webp','御身神村　入口'],['photo/village2.webp','御身神村　集落内'],['photo/village3.webp','御身神村　集落の奥']],
};
/* 紙の傷みと血。[1枚目, 2枚目以降]。名前は css/yogore.css の .y-○○ */
const DIRT = { comm:['comm','comm-2'], slide:['slide','slide-2'], trace:['trace','trace-2'], meet:['meet'], way:['way','way-2'], village:['village','village-2'], kandaFall:['kandaFall'], mother:['mother'] };

/* 資料照会システムの分類。並び順もこの順 */
const CATS=[
  {id:'summary', name:'事件概要', note:'事件の発端と概要', docs:['case']},
  {id:'records', name:'捜査記録', note:'入山から現地での記録', docs:['enter','comm','slide','trace','meet','way','kandaFall']},
  {id:'people',  name:'関係者',   note:'警察官・家族・配信者', docs:PEOPLE.map(p=>p.id)},
  {id:'scene',   name:'現場記録', note:'御身神山・御身神村', docs:['mountain','village']},
  {id:'files',   name:'映像・異常存在', note:'配信映像と血と肉', docs:['video','chitoniku','mother']},
  {id:'spec',    name:'個体記録', note:'血と肉 No.01〜No.10', docs:SPECIMENS.map((_,i)=>'no'+String(i+1).padStart(2,'0'))},
  {id:'timeline',name:'時系列',   note:'発端から記録終了まで', docs:[]},
];
/* ネタバレなしでは閲覧制限になる記録 */
const LOCK=new Set(['slide','meet','way','kandaFall','mother']);
/* 関連資料 */
const REL={
  case:['video','streamer','mountain'], video:['case','streamer','chitoniku'], mountain:['enter','village','case'],
  village:['mountain','chitoniku','mother','hanae','haruko'], chitoniku:['mother','village','meet','video'], mother:['chitoniku','hanae','haruko','village'],
  iida:['enter','way','village','mother'], kanda:['enter','way','kandaFall'], hanae:['village','mother'], haruko:['village','mother'], streamer:['case','video','trace'],
  enter:['iida','kanda','mountain'], comm:['enter','slide'], slide:['comm','trace'], trace:['video','streamer'], meet:['chitoniku','video'],
  way:['village','iida','kanda'], kandaFall:['kanda','chitoniku','village'],
};
