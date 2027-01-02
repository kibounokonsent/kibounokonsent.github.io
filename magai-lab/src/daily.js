/* ═════ the everyday, and what sat next to it ═════
   Making it a sad game, not a louder one: what weighs is that people lived ordinary days here, a step away from the
   処置. So: papers from the staff's days (a menu, a birthday card, a duty log, a letter never sent, a resignation never
   handed in), traces of the children, the notes the earlier bodies left in the same hand, and the cold store under the
   specimen room — which stopped when the building was abandoned, so what was kept in it has rotted.
   Nothing here is a record (the exit does not count them). */
function dailyNote(c,id,at,label,title,lines,o={}){const [x,z,r]=at;const p=c.paper(x,z,r);c.hs(p,id,label,()=>{sfx.paper();tseed=hash(id)|1;paperOv({no:o.no||'記録外',title,lines,hand:o.hand,hf:o.hf})})}
const DAILY={
  /* the staff's days */
  cafe:[c=>dailyNote(c,'dmenu',[-1.9,4.2,.3],'献立表','今週の献立（職員食堂）',['月　さばの味噌煮　／　B区画　給餌（流動食）','火　カレーライス　／　B区画　給餌（流動食）','水　鶏の照り焼き　／　B区画　給餌（流動食）','木　肉じゃが　／　B区画　給餌（流動食）','金　ハンバーグ（売り切れ注意）　／　B区画　給餌なし（処置日）','','※金曜のデザートはプリンです。'])],
  lounge:[c=>dailyNote(c,'dcard',[-1.9,3.8,-.4],'色紙','鳴瀬さん　お誕生日おめでとう',['おめでとうございます！　今年もよろしくお願いします。','いつもコーヒーありがとう。今度は自分のぶんも淹れてね。','誕生日くらい定時で帰ってください（笑）','明日の処置当番、代わりましょうか？　ゆっくり休んでください。','おめでとう。体に気をつけて。','（一番下に、子供の字で）　なるせさん　おめでと'],{hand:true})],
  duty:[c=>dailyNote(c,'dduty0',[-1.3,3.0,.6],'古い当直日誌','当直日誌（1996年・綴りから外れた一枚）',['10/03　22:00　巡回、異常なし。','10/03　23:30　給湯室のポット故障。総務に連絡済み。','10/04　01:00　巡回、異常なし。','10/04　02:15　B-3-07　処置済み。','10/04　04:00　巡回、異常なし。','10/04　06:30　引き継ぎ。ポットはまだ直っていない。'])],
  office:[c=>dailyNote(c,'dletter',[1.8,3.6,.2],'封筒','（宛名だけ書かれた封筒の中身）',['元気にしてるか。','運動会、今年も行けそうにない。ごめんな。お母さんに写真を撮ってもらってくれ。','父さんの仕事は、人の役に立つ仕事だ。','……そう書こうとして、三回書き直した。','四回目は、書けなかった。','（切手は貼ってあるが、消印はない）'],{hand:true}),
           c=>dailyNote(c,'dleave',[-1.6,1.1,-.5],'書類','有給休暇申請書',['申請者：（焼損）','期間：1997年4月14日〜4月16日','理由：私用のため','','上長印：　　　（未押印）'])],
  lab:[c=>dailyNote(c,'dresign',[1.7,1.3,.9],'くしゃくしゃの紙','辞表（下書き）',['一身上の都合により、','一身上の都合により、','一身上の都合により、退職いたしたく','（ここで終わっている。同じ紙が、ほかにも何枚も丸めてある）'],{hand:true})],
  /* the children */
  cell2:[c=>{wallText(c,'わたしのなまえは',-1.799,.55,2.6,LW,.16,{col:'#3a2a20',a:.7,fs:56});/* low on the wall, at a child's height; the rest is burnt away */
    dailyNote(c,'ddraw',[1.0,3.3,-.3],'クレヨンの絵','（子供の描いた絵）',['家と、人が四人描いてある。','大きい人がふたり、小さい人がふたり。','小さい人のひとりの横にだけ、名前のかわりに「C-11」と書いてある。','その人は、ほかの三人より少しだけ大きく描かれている。'],{no:'メモ'})}],
  /* the earlier bodies: the same hand every time, shorter every time */
  b2:[c=>{if((S.deaths||0)>=1)dailyNote(c,'dprev2',[.6,-12,.4],'床の紙','前の私へ（二枚目）',['記録を集めて。名前を覚えて。','それだけでいい。','わたしは、ここまでだった。'],{hand:true,hf:'subj',no:'メモ'})}],
  hall2:[c=>{if((S.deaths||0)>=2)dailyNote(c,'dprev3',[-.6,-8,.7],'床の紙','前の私へ（三枚目）',['まただめだった。','あなたは、わたしより先に行けるといい。'],{hand:true,hf:'subj',no:'メモ'})}],
  hall3:[c=>{if((S.deaths||0)>=4)dailyNote(c,'dprev4',[.5,-6,.2],'床の紙','前の私へ',['わたしは、だれ'],{hand:true,hf:'subj',no:'メモ'})}],
  cell:[c=>{const n=14+(S.deaths||0);/* the tally scratched into the wall: one stroke for each body woken here */let s='';for(let i=0;i<Math.floor(n/5);i++)s+='正';const r=n%5;s+=['','一','丅','下','止'][r];
    wallText(c,s,1.799,.9,2.9,RW,.14,{col:'#2a2622',a:.75,fs:48});c.hs(c.add(PL(.5,.2),M({color:'#000',transparent:true,opacity:0}),1.79,.9,2.9,{ry:RW,cast:false}),'dtally','壁の傷',()=>say(`壁に、正の字が刻んである。数えると${n}本。一番新しい一本だけ、まだ削りかすが落ちている。`),{r:.3})}]};
for(const [i,id] of Object.keys(DAILY).entries()){const L=LOC.map(l=>l[id]).find(Boolean);if(!L)continue;const ob=L.build;L.build=function(c,f){ob.call(this,c,f);for(const fn of DAILY[id])fn(c,f)}}

/* ---------- the cold store (冷凍保管庫), off the specimen room ---------- */
LOC[1].freezer={type:'room',name:'冷凍保管庫',W:3.2,D:3.6,H:2.4,back:'specimen',
  enter(){say('冷気はない。ここが冷凍室だったと分かるのは、扉の厚さだけだ。甘く重い臭いが、喉の奥に貼りつく。')},
  build(c,f){const m=mk(c);shell(c,3.2,3.6,2.4,{key:'frz',wall:{upper:'#8e9496',lower:'#5a6066',tile:.6},pb:[]});lamp(c,0,2.4,1.6,{shadow:1,dim:.55});
    const steel=M({color:'#8a9094',roughness:.35,metalness:.5}),bagC=['#1a1a1c','#2a2a2c','#d8d6cc','#3a3c40'];
    /* racks down both sides, bags on them; some have split and leaked */
    for(const sx of[-1,1]){const g=c.g(sx*1.3,0,1.6,sx<0?LW:RW);for(const y of[.25,.75,1.25,1.75]){c.add(B(2.6,.03,.5),steel,0,y,0,{to:g});}
      for(const dz of[-1.25,1.25])c.add(B(.04,1.9,.04),steel,dz,.95,.23,{to:g});
      for(const y of[.27,.77,1.27])for(let k=0;k<4;k++){if(Math.random()<.2)continue;/* thick plastic sacks and vacuum packs, slumped flat as they thawed, a few tied off at one end; cardboard boxes between */const x0=-1+k*.65+rr(-.1,.1);if(Math.random()<.25){c.add(B(.4,.28,.34),M({color:'#7a6448',roughness:.9}),x0,y+.15,0,{to:g,ry:rr(-.2,.2)})}else{const bg=c.add(new THREE.BoxGeometry(.5,.14,.32,3,1,2),M({color:bagC[(Math.random()*4)|0],roughness:.22}),x0,y+.08,rr(-.05,.05),{to:g,ry:rr(-.25,.25)});const P=bg.geometry.attributes.position;for(let q=0;q<P.count;q++)P.setY(q,P.getY(q)*(1-Math.abs(P.getX(q))*1.1)+(Math.random()-.5)*.02);bg.geometry.computeVertexNormals();c.add(C(.02,.035,.07,5),M({color:bagC[0]}),x0+.28,y+.06,0,{to:g,rz:PI/2})}}}
    /* what has run out of the bags, dried black on the floor */
    for(let i=0;i<5;i++)c.add(new THREE.CircleGeometry(rr(.15,.4),10),M({color:'#1c0e0a',roughness:.2,transparent:true,opacity:.85}),rr(-1,1),.004,rr(.6,3.2),{rx:-PI/2,cast:false});
    /* the cooling unit, dead: a grille on the back wall, its little light out */
    c.add(B(1.2,.5,.3),steel,0,2.0,.15);c.add(B(1.1,.4,.02),M({color:'#2a2c2e'}),0,2.0,.31,{cast:false});c.add(new THREE.CircleGeometry(.02,8),M({color:'#3a1010'}),.5,1.72,.31,{cast:false});
    /* labels and the list */
    const tag=(x,y,z,ry)=>c.add(PL(.1,.06),M({color:'#d8d4c4',roughness:.8}),x,y,z,{ry,cast:false});const lb=tag(-1.04,1.06,1.2,LW);c.hs(lb,'flabel1','ラベル',()=>{sfx.paper();tseed=hash('fl1')|1;paperOv({no:'記録外',title:'袋のラベル',lines:['B-3-04','1996.11.02　処置後回収','保管区分：研究用（脳）']})},{r:.3});
    const lb2=tag(1.04,.56,2.2,RW);c.hs(lb2,'flabel2','ラベル',()=>{sfx.paper();tseed=hash('fl2')|1;paperOv({no:'記録外',title:'袋のラベル',lines:['（名前が書いてあったところに、太い線が二本引いてある）','→　C-11','1996.09.21　処置後回収']})},{r:.3});
    const lb3=tag(1.04,1.56,.9,RW);c.hs(lb3,'flabel3','ラベル',()=>{sfx.paper();tseed=hash('fl3')|1;paperOv({no:'記録外',title:'袋のラベル',lines:['はるか','1996.08','（これだけ、名前が消されていない。誰かが、消さなかった）'],hand:true})},{r:.3});
    dailyNote(c,'flist',[0,2.9,.1],'クリップボード','保管品目一覧（冷凍保管庫）',['研究管理部　管理','B-3系　余剰　　　　6体分　　廃棄予定','B-3系　研究用（脳）　11点','C系（外部調達）　処置後回収　　4体分','','※廃棄は焼却炉の稼働日にまとめて行うこと。','※ラベルは必ず番号で記入すること。名前は書かないこと。']);
    /* more flies here than anywhere */const fm=new THREE.SpriteMaterial({map:bugTex('fly'),transparent:true,alphaTest:.5});const fl=[];for(let i=0;i<14;i++){const s=new THREE.Sprite(fm);s.scale.set(.045,.045,1);c.sc.add(s);fl.push({s,ph:Math.random()*20,sp:1.5+Math.random()*2,x:rr(-1.1,1.1),z:rr(.8,3),y:rr(.6,1.8)})}
    c.anim((dt,t)=>{for(const o of fl){const k=t*o.sp+o.ph;o.s.position.set(o.x+Math.sin(k*1.4)*.25,o.y+Math.sin(k)*.12,o.z+Math.cos(k*1.2)*.25)}buzzSet(.55);return true})}};
/* the heavy door in the specimen room */
{const L=LOC[1].specimen,ob=L.build;L.build=function(c,f){ob.call(this,c,f);const d=door(c,2.199,2.9,RW,{label:'冷凍保管庫',col:'#7a8086',window:false,w:1.1});c.hs(d,'dfrz','冷凍保管庫',f=>tryDoor(f,1,'freezer'))}}
