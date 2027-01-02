/* ═════════════════════════ STORY ═════════════════════════
   You are one of the people B区画 grew to be given to the マガイモノ: raised in a tank, brought up to adult size with the
   growth agent, and taught nothing — instead a copy of a brain's data is written into each new body. When one of you
   dies, the data that one carried is saved and written into the next. So the records survive death, and so each time
   you wake the place has burnt down a little further: years go by between one of you and the next.            */
Object.assign(DOCS,{
  r1:{t:'B区画勤務者へ（収容管理課掲示）',b:['一、個体に名前を付けないこと。番号で呼ぶこと。','一、個体の質問には答えないこと。特に「自分は何か」という質問には答えないこと。','一、転写直後の個体は混乱している。前の個体の記憶を自分のものとして話すことがあるが、訂正しないこと。','一、隔離室の棚を繰り返し覗き込まないこと。','一、処置日の前日は、個体の食事を下げること。','（1996年11月　改訂）']},
  r2:{t:'引き継ぎメモ（保管庫担当）',b:['保管庫の鍵、また仮面に食べさせてあります。','開け方：左の目を火の色、右の目を灰の色にして、最後に鼻。','取ったらすぐ部屋を出てください。最近、口の奥に何か棲みついてる気がする。','あと、B-3の子の管理票、まだ保管庫に入れたままです。処置日、延ばしてもらえないか聞いてみます。','（4/9）']},
  r3:{t:'被験者管理票（一部焼損）',b:['個体番号：B-3-■■（焼損）','由来：B区画　培養','育成：成長剤投与　第4段階（成人相当）','記憶：転写　第14版','処置区分：安定化','処置予定日：1997年4月1■日','備考（手書き）：まだ自分のことを話せる。転写した記憶じゃなく、自分の言葉で。もう少しだけ待ってほしい。']},
  r4:{t:'前の私へ',hand:true,hf:'subj',b:['これを読んでいるなら、あなたは、わたしの次。','頭の中にあるのは、わたしたちの記憶。あなたが死んでも、それは次に渡される。だから、知ったことは無駄にならない。','オルゴールの歌を覚えておいて。標本たちは、同じ歌で眠る。','足音が聞こえたら、ロッカーへ。中では絶対に動かないで。','それから、出口は、うそをつくと開かない。']},
  r5:{t:'安定化処置 実施要領（第4版）',b:['研究管理部','一、対象紛異体の活動が不安定となった場合、B区画の個体を対象と同一区画に収容する。','二、外部からの調達（児童）は、B区画の培養が軌道に乗った時点で停止する。','三、個体は成長剤により成人相当まで育成のうえ、記憶を転写して用いる。教育は行わない。','四、処置後の個体記録は抹消する。転写元データは保持する。','（余白に、角ばった右上がりの字で）<span class="hf-0001">これは管理ではない。</span>']},
  r6:{t:'MEMORY TRANSFER LOG',term:true,b:['[MEMORY TRANSFER SYSTEM]','UNIT: B-3 LINE','POWER: AUXILIARY (DEGRADED)','――――','1997/04/14  BODY 14 … LOST (FIRE)','1997/04/15  BODY 15 … TRANSFER OK','2003/■■/■■  BODY 15 … LOST / DATA SAVED','2003/■■/■■  BODY 16 … TRANSFER OK','――――','NEXT BODY : READY','（誰も止めていない）']},
  r7:{t:'メモ（職員・私物）',hand:true,b:['また一人、B区画から出された。','番号で呼べと言われた。あの子は成長剤で三か月で大きくなって、まだ、好きな食べ物の話をしていたのに。','好きな食べ物も、転写された記憶なんだろうか。','理解するための管理、だそうだ。','何を理解したら、これが正しくなるんだろう。','（3/28）']},
  r8:{t:'視認試験記録',b:['研究員記録。鏡越しに「なにか」の観察を試みた。','観察者三名の報告は、すべて異なる形状を示した。','うち一名は「自分の後ろに立っていた」と報告。その位置に対象は確認されていない。','補記：B区画の個体に名前を答えさせると、多くは転写元の職員の名前を答える。答えた個体ほど、早く「なにか」に寄られる。'] },
  r9:{t:'SUBJECT RECORD QUERY',term:true,b:['SUBJECT No.: B-3-[DATA CORRUPTED]','ORIGIN: CULTURED','STATUS: PROCESSED','TRANSFER SOURCE: [DATA CORRUPTED]','RECORD: SCHEDULED FOR DELETION','―― 付記（職員入力） ――','消去の指示は受けた。でも、消さない。','あの子たちは誰かの記憶の入れ物じゃない。いつか誰かがここから出るとき、自分が誰だったか分からなくても、ここにいたことだけは残るように。']}
});
INTRO[0]='焼け落ちた研究所で、あなたは目を覚ました。自分が誰なのか、思い出せない。';
INTRO[1]='あなたは死んだ。そして、別の誰かとして、また目を覚ました。……覚えていることだけが、同じだった。';
INTRO[2]='三度目の目覚め。補助電源は、もう持たない。次は、ない。';
const INTRO_ONE=['','昇降機は、下へ降りた。……誰も、次に目を覚ますことはない。あなたで、最後だ。','炉の奥は、下へ続いていた。焼け残った熱の中を、這って降りた。'];
Object.assign(ENDS,{
  cut:{k:'BAD END',n:'途絶',fx:'ash',note:'たった一度きり。それでも、出口はある。',lines:['目を覚ますことは、もうなかった。','培養槽は止まっている。次の一人は、どこにもいない。','あなたが最後だった。'],art:ENDS.bad.art},
  dawn:{k:'TRUE END',n:'最後のひとり',fx:'dust',note:'一度も死なずに。遊んでくれて、ありがとう。',lines:['「……わからない」','扉が、音もなく開いた。','背後で、止めた培養槽の列が、静かに冷えていく。','あなたの次は、もういない。','自分が誰の記憶でできているのかも、分からないまま。','それでも、これは、あなたの足だった。'],art:endTrue}
});
DEATHS.cut2={t:'ひとりきり',d:'次の一人は、もういない。'};
/* one life: once the tanks are stopped, death is the end */
gameOver=function(c){const D=DEATHS[c],one=!!S.oneLife,last=S.layer>=2||one;$('#hud').hidden=true;$('#nav-back').hidden=true;
  showScreen(`<div class="scr go"><p class="go-k">GAME OVER</p><h2>死因：${D.t}</h2><p class="go-d">${D.d}</p><p class="go-n">${one?'培養槽は止まっている。……次の一人は、もういない。':last?'……もう、目は覚めない気がする。':'視界が灰に埋もれていく。<br>頭の中のものが、どこかへ運ばれていく。'}</p><button class="btn" type="button" id="go-next">${last?'終わりへ':'目を覚ます'}</button></div>`);
  $('#go-next').focus({preventScroll:true});
  $('#go-next').onclick=()=>{sfx.click();if(one){ending('cut');return}if(last){ending('bad');return}S.dead=false;S.layer++;S.flags={};S.items=S.items.filter(i=>i==='tag'||i==='light');S.deaths++;S.room=START[S.layer];saveRun();layerIntro(S.layer)}};
/* going down without dying (only after the tanks are stopped) */
function descend(){if(!S)return;closeOv();S.layer++;S.flags={};S.items=S.items.filter(i=>i==='tag'||i==='light');S.room=START[S.layer];saveRun();
  const keep=INTRO[S.layer];INTRO[S.layer]=INTRO_ONE[S.layer];layerIntro(S.layer);INTRO[S.layer]=keep}
const _gallery=gallery;
gallery=function(){const E=['happy','loop','bad','true','cut','dawn'];
  showScreen(`<div class="scr gal"><h2>結末の記録</h2><h3>結末　${E.filter(e=>SAVE.endings.includes(e)).length} / ${E.length}</h3><div class="gal-grid">${E.map(id=>SAVE.endings.includes(id)?`<div class="got"><small>${ENDS[id].k}</small>${ENDS[id].n}</div>`:`<div><small>？？？</small>――</div>`).join('')}</div>
  <h3>なにか　${SAVE.forms.length} / ${NK.length}　／　死因　${SAVE.deaths.length} / ${Object.keys(DEATHS).length}</h3><div class="gal-grid d">${Object.keys(DEATHS).map(k=>SAVE.deaths.includes(k)?`<div class="got">${DEATHS[k].t}</div>`:`<div class="dim">？？？</div>`).join('')}</div><button class="btn" type="button" id="g-back">戻る</button></div>`);
  $('#g-back').onclick=e=>{e.stopPropagation();sfx.click();title()}};

/* ---------- B-1: the culture room. Behind the blackened window, the tanks the next ones sleep in ---------- */
LOC[0].culture={type:'room',name:'培養室　B-1',W:5.2,D:5,H:2.8,back:'b2',view:{ly:1.25,gx:1.8},
  enter(){if(!S.flags.cultSeen){S.flags.cultSeen=1;later(()=>say('液体の中に、人の形が並んでいる。……どれも、眠っている。'),400)}},
  build(c,f){const m=mk(c);const off=!!S.oneLife;shell(c,5.2,5,2.8,{key:'cult',wall:{tile:1.0,lower:'#7e8a86'},pb:[]});lamp(c,0,2.8,2.4,{shadow:1,i:off?.5:.8,flick:.3});
    /* two rows of tanks; a dim shape in each, too blurred to be a face */
    /* the fluid is lit from the base: brightest there, murky towards the top. The far side glows behind the figure and only a thin
       veil lies in front of it, so what floats inside stays black */
    if(!off)[-1.35,1.35].forEach(x=>{const l=new THREE.PointLight('#4fe0b0',.85,3.4,2);l.position.set(x,.7,1.7);c.sc.add(l)});
    const tanks=[];[-1.98,1.98].forEach(x=>{for(let i=0;i<4;i++){const z=.5+i*.8,g=c.g(x,0,z,0);const no=17+i+(x>0?4:0),pm=podMesh({RA:.285,H0:.3,top:2.02,up:.5,figScale:rr(.4,.46),lamp:false,off,solid:1,bub:7,phase:rnd()*7,face:rr(-.35,.35),swing:.35,loose:1,rod:.3,metal:MAT.steel,dark:MAT.dark,steel:MAT.chrome,no});pm.rotation.y=x<0?LW:RW;g.add(pm);tanks.push(pm);
      c.hs(g,'tank'+(x<0?-2:2)+i,'培養槽',()=>say(off?'培養槽の液は、もう動いていない。中の人影は、ただ静かに浮いている。':['ラベルには「B-3-'+(17+i+(x>0?4:0))+'」。……わたしと、同じ番号の続き。','人影が、ゆっくりと浮き沈みしている。息をしているように見える。','液の中で、小さな指が少しだけ動いた。'][i%3]),{box:1})}});
    c.anim((dt,t)=>{tanks.forEach(k=>k.userData.tick(t));return true});/* drifting in the liquid */
    /* the transfer machine in the middle, and its master switch */
    const mc=c.g(0,0,.45,0);transferConsole(c,mc,off);
    c.hs(mc,'xfer','記憶転写装置',()=>termNote('MEMORY TRANSFER SYSTEM',off?['UNIT: B-3 LINE','――――','ALL TANKS : STOPPED','NEXT BODY : NONE']:['UNIT: B-3 LINE','POWER: AUXILIARY','――――','STORED IMAGE : B-3 (LATEST)','TANKS READY : 8','NEXT BODY : B-3-17','――――','（あなたが死ねば、ここに書き込まれる）']));
    const sw=c.g(-1.1,1.25,.02,0);c.add(B(.4,.55,.08),M({color:'#7a2a1e'}),0,0,0,{to:sw});c.add(B(.08,.22,.08),m.chrome,0,off?-.1:.1,.06,{to:sw});
    c.hs(sw,'mainsw','主電源レバー',()=>{if(off){say('レバーは下りている。もう、何も動いていない。');return}
      choice('培養槽と転写装置の、主電源。<br>下ろせば、次の一人はもう目を覚まさない。……あなたが死んでも、次はない。',[['下ろす',()=>{S.oneLife=1;sfx.grind();saveRun();render();later(()=>say('液の泡が、止まった。……次の一人は、もういない。あなたで、最後だ。',7000),300)}],['やめる']])});
    /* 0001's recorder on the desk */
    /* on a stool of its own beside the machine, in the light */const ry0=.74;{const g=c.g(1.02,0,.98,0);c.add(C(.19,.19,.03,18),m.steel,0,ry0-.015,0,{to:g});for(let i=0;i<4;i++){const a=i*PI/2+.78;c.add(C(.011,.011,ry0,6),m.chrome,Math.cos(a)*.15,ry0/2,Math.sin(a)*.15,{to:g})}c.add(C(.15,.15,.012,18),m.chrome,0,.22,0,{to:g})}
    const rc=c.g(1.02,ry0,.98,-.3);{const bd=M({color:'#34312e'}),dk=M({color:'#141414'}),lt=M({color:'#b8b2a4'});/* a reporter's cassette recorder, lying on its back */
      c.add(B(.34,.075,.24),bd,0,.0375,0,{to:rc});c.add(B(.2,.006,.11),dk,-.045,.077,-.035,{to:rc});for(const s of[-1,1]){c.add(C(.03,.03,.01,14),lt,-.045+s*.05,.081,-.035,{to:rc});c.add(B(.012,.012,.03),dk,-.045+s*.05,.084,-.035,{to:rc})}
      for(let i=0;i<5;i++)c.add(B(.042,.022,.034),i?lt:M({color:'#a03020'}),-.12+i*.05,.082,.085,{to:rc});for(let i=0;i<6;i++)c.add(B(.05,.004,.007),dk,.115,.077,-.08+i*.018,{to:rc});c.add(B(.36,.016,.02),m.chrome,0,.05,-.135,{to:rc})}
    {const hit=c.add(B(.52,.5,.42),new THREE.MeshBasicMaterial({transparent:true,opacity:.06,depthWrite:false,colorWrite:false}),0,.13,0,{to:rc,cast:false,recv:false})}/* a generous reach round it: it is small, and far from the eye */
    c.glow(rc,{k:.6});c.hs(rc,'rec0001','録音機',()=>{sfx.blip();showNote('録音機（テープ）',['（雑音。それから、低い男の声）',
      '<span class="hf-0001">……燃やせ、と言った。運べる紛異体は、先に運ばせた。あれらに罪はない。</span>',
      '<span class="hf-0001">いちばん下のものだけは、まだ動かせない。……昔、私を守ってくれたやつだ。閉じ込めたのも、私だ。</span>',
      '<span class="hf-0001">ここにいる子たちは、運べなかった。槽から出せば、三日ともたない。</span>',
      '<span class="hf-0001">だから、せめて電源だけは残す。いつか誰かが、ここを止められるように。止めるかどうかを、その子が自分で選べるように。</span>',
      '<span class="hf-0001">罪なら、私にある。ひとりを手にかけたことだけじゃない。止めなかったこと。見ていて、何も言わなかったこと。……数えだすと、きりがない。</span>',
      '<span class="hf-0001">今度は、見ているだけにはしない。</span>',
      '<span class="hf-0001">……羽野。お前なら、何と言っただろうな。</span>','（テープは、そこで終わっている）']);afterTape()});
    debris(c,-2,2,.5,4.5,10)}};
/* the B-1 door in the corridor: soot-blackened window, opens with the card key */
{const b2=LOC[0].b2,ob=b2.build;b2.entries.culture={z:-1.5,x:-.45,yaw:-.5};b2.build=function(c,f){ob.call(this,c,f);
  const h=E.hs.find(h=>h.id==='dB-1');if(h)h.act=f=>{if(has('card')||f.cultOpen){f.cultOpen=1;sfx.unlock();sfx.door();go('culture','b2');return}sayLocked('B-1。扉の小窓は、内側から煤で塗りつぶされている。……カードキーの読み取り口がある。')}}}
/* the lift: once the tanks are stopped, it goes down instead of up */
{const ev=LOC[0].elev,ob=ev.build;ev.build=function(c,f){ob.call(this,c,f);const h=E.hs.find(h=>h.id==='panel');
  if(h&&S.oneLife)h.act=()=>choice('「1F」のボタンが光っている。その下に、焦げた「B2」のボタン。',[['上へ行く',()=>{sfx.elev();ending('happy')}],['下へ行く',()=>{sfx.elev();descend()}],['やめる']])}}
/* the furnace: in one life, the way down is through it */
{const fu=LOC[1].furnace,ob=fu.build;fu.build=function(c,f){ob.call(this,c,f);const h=E.hs.find(h=>h.id==='hatch');if(!h||!S.oneLife)return;const old=h.act;
  h.act=f=>{if(f.furOpen){choice('炉の中は、不思議と温かそうに見える。<br>奥に、下へ続く煙道が見える。',[['煙道を降りる',()=>{sfx.fire();descend()}],['やめる']]);return}old(f)}}}
/* the exit: in one life, the true ending is its own */
{const _e=ending;ending=function(id){if(S&&S.oneLife&&id==='true')id='dawn';return _e(id)}}

/* a plain low-poly person, arms hanging a little out from the body, head slightly bowed (about 1.45 tall) */
/* a faceted low-poly person (about 1.77 m), built once: few sides per limb, flat faces, no face on the head */
const LPH={};
/* outfit: colours for each part ({coat,shirt,pants,shoes,skin,long}); long = a lab coat that hangs to the knees. noHead leaves the head off */
function lpHumanGeo(o={},noHead){const key=JSON.stringify(o)+(noHead?'h':'');if(LPH[key])return LPH[key];const V=(x,y,z)=>new THREE.Vector3(x,y,z),parts=[],up=V(0,1,0);
  const C=k=>new THREE.Color(o[k]||o.shirt||'#8a8780');
  const tag=(g,col)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),cc=col.clone();for(let i=0;i<n;i++){/* a little variation per face, like hand-painted vertex colour */const f=1+((((i/3)|0)*7919)%13-6)*.012;a[i*3]=cc.r*f;a[i*3+1]=cc.g*f;a[i*3+2]=cc.b*f}g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*2),2));parts.push(g)};
  const seg=(a,b,r1,r2,n,col,op={})=>{const d=b.clone().sub(a),len=d.length();const g=new THREE.CylinderGeometry(r2,r1,len,n,1);g.translate(0,len/2,0);if(op.sz||op.sx)g.scale(op.sx||1,1,op.sz||1);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize())));g.translate(a.x,a.y,a.z);tag(g.toNonIndexed(),col)};
  const box=(w,h,d,x,y,z,col)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);tag(g.toNonIndexed(),col)};
  const coat=o.coat?C('coat'):C('shirt');
  seg(V(0,.86,0),V(0,1.0,0),.15,.155,7,o.long?coat:C('pants'),{sz:.7});seg(V(0,1.0,0),V(0,1.44,0),.152,.2,7,coat,{sz:.58});seg(V(0,1.44,0),V(0,1.49,0),.2,.11,7,coat,{sz:.58});
  if(o.coat&&!o.long)box(.07,.3,.02,0,1.2,.105,C('shirt'));/* the shirt showing between the lapels */
  if(o.long)seg(V(0,.98,0),V(0,.52,0),.158,.21,7,coat,{sz:.66});
  seg(V(0,1.48,0),V(0,1.57,.005),.052,.046,5,C('skin'));
  if(!noHead){const hd=new THREE.IcosahedronGeometry(.115,0);hd.scale(.84,1.13,.95);hd.translate(0,1.665,.012);tag(hd,C('skin'))}
  for(const s of[-1,1]){seg(V(s*.085,.92,0),V(s*.095,.49,.01),.088,.062,6,C('pants'));seg(V(s*.095,.49,.01),V(s*.09,.08,-.01),.06,.04,6,C('pants'));box(.09,.06,.22,s*.09,.03,.05,C('shoes'));
    seg(V(s*.2,1.41,0),V(s*.245,1.13,-.015),.052,.042,5,coat);seg(V(s*.245,1.13,-.015),V(s*.258,.87,.03),.041,.03,5,coat);box(.05,.12,.08,s*.262,.8,.035,C('skin'))}
  const g=THREE.BufferGeometryUtils.mergeBufferGeometries(parts);g.computeVertexNormals();LPH[key]=g;return g}
/* older callers expect a figure about 1.45 m tall */
function lowHuman(c,g,m,full,o,noHead){const mesh=new THREE.Mesh(lpHumanGeo(o,noHead),m);if(!full)mesh.scale.setScalar(.82);mesh.castShadow=false;g.add(mesh);return mesh}
