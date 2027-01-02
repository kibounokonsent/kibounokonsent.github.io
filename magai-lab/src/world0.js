/* ═════════════════════════ LOCATIONS — 第一層　煤 ═════════════════════════
   B2 収容棟 → B1 研究棟 → GL 管理棟　（see the facility map）                     */
const LOC=[{},{},{}];
const PI=Math.PI,LW=PI/2,RW=-PI/2;           /* wall rotations: left wall faces +x, right wall faces −x */
const far=(f)=>say('もう少し近づかないと、よく見えない。');
function sayLocked(t){sfx.locked();say(t)}
function tryDoor(f,ok,to,entry){if(blocked(f))return;if(ok){sfx.door();go(to,entry)}}

/* ---------- B2 隔離室 B-3 ---------- */
LOC[0].cell={type:'room',name:'隔離室　B-3',W:3.6,D:4.2,H:2.6,view:{lx:-.1},
  build(c,f){const m=mk(c);shell(c,3.6,4.2,2.6,{key:'cell',pb:[2.4],pl:[1.6]});
    lamp(c,0,2.6,1.9,{shadow:1});
    wallText(c,'1',-.55,1.55,.012,0,.9,{col:'#2a2420',fs:120,font:SANS,wt:800});
    /* shelf with the key */
    const sh=shelfUnit(c,-1.32,.32,0,{w:.8,h:1.42,levels:[.08,.5,.92,1.34],fill:false});
    for(let i=0;i<3;i++)c.add(B(rr(.12,.2),rr(.06,.14),.25),M({color:'#2a241f'}),-1.55+i*.25,.55+rr(0,.05),.3,{ry:rr(-.3,.3)});
    if(!f.gotKey){const k=lpKey(c,.17,.925,.04,sh,'#8a6a3a');k.rotation.set(0,.5,0);c.glow(k,{s:1.4})}
    const n=f.shelfN||0;if(n>=6){for(let i=0;i<Math.min(14,(n-5)*5);i++){c.add(new THREE.SphereGeometry(.012,8,6),M({color:'#020202',roughness:.3}),-.3+rnd()*.6,.55+rnd()*.75,-.1+rnd()*.1,{cast:false,to:sh});}
      c.billboard('n15',-1.32,.93,.2,.38,{glow:'#111'})}
    c.hs(sh,'shelf','焦げた棚',f=>{f.shelfN=(f.shelfN||0)+1;const n=f.shelfN;
      if(!f.gotKey){f.gotKey=1;render();give('rkey','焦げた棚の奥に、錆びた鍵が残っていた。');return}
      if(n>=9){die('shelf');return}if(n===6){sfx.scrape();seen('n15');say('……棚の奥で、何かが動いた。');render();return}
      if(n>=7){say(n===7?'黒い点が、こちらを見ている。':'黒い点が、増えている。……次に手を入れたら、つかまれる。');render();return}say('もう何も残っていない。')},{box:1});
    /* door B-3 */
    const d=door(c,.75,0,0,{label:'B-3',open:f.doorOpen?.5:0,window:true,wired:1});
    c.hs(d,'door','扉',f=>{if(f.doorOpen){sfx.door();go('b2','cell');return}if(has('rkey')){f.doorOpen=1;sfx.unlock();render();say('錆びた鍵が、きしみながら回った。');return}sayLocked('鍵がかかっている。')});
    /* emergency exit */
    const ex=door(c,-1.8,2.75,LW,{label:'非常口',lc:['#1f6a3e','#eef6ec'],exit:1,col:'#5a6478'});
    c.hs(ex,'exit','非常口',()=>{sfx.door();go('trap')});
    /* bed and the meal tray */
    const bd=bed(c,1.28,2.6,0,{blanket:1});c.hs(bd,'bed','寝台',()=>say('焼け焦げた寝台。毛布が、寝ていた形のまま固まっている。'),{box:1});
    const tray=c.g(1.25,0,1.15,.2);c.add(B(.36,.02,.26),M({color:'#7f8a86',roughness:.5,metalness:.3}),0,.01,0,{to:tray});c.add(C(.05,.045,.05,16),M({color:'#d6d0c2'}),-.08,.045,0,{to:tray});c.add(C(.035,.03,.07,12),M({color:'#d6d0c2'}),.1,.045,.02,{to:tray});
    c.hs(tray,'tray','トレー',()=>say('食器の載ったトレー。番号札に「B-3」とある。中身は、一度も手をつけられていない。'));
    c.hs(c.paper(-.2,2.3,.4),'r1','床の紙',()=>readDoc('r1'));
    c.add(B(.6,.18,.02),m.black,0,2.38,.015,{cast:false});for(let i=0;i<4;i++)c.add(B(.56,.012,.025),m.dsteel,0,2.31+i*.04,.025,{cast:false});
  }};

/* ---------- 非常口の先 ---------- */
/* a first-time trap, but not a dead end: there is a moment to back out (Space or the button) before it reaches you */
LOC[0].trap={type:'room',name:'非常口の先',W:3,D:3.4,H:2.5,back:'cell',fogFar:9,
  canBack(){setTimeout(()=>say('後ろ手に扉を閉めた。……あの向こうには、まだ何かがいる。'),520);return true},
  enter(){const T=SAVE.near&&SAVE.near.includes('trap')?6.5:9;S.flags.trapT=T;sfx.sting2();seen(trapForm());say('……！　なにかが、いる。');later(()=>{if(S.room!=='trap')return;say('こっちに来る。……後ろの扉は、まだ開いている。');peril('trap',{is:'なにかが、近づいてくる',act:'部屋を出る',key:'Space',t:T-1.2})},1200);
    for(let k=2.4;k<T;k+=1.1)later(()=>{if(S.room==='trap')sfx.step()},k*1000);later(()=>{if(S.room==='trap')die('trap')},T*1000)},
  build(c,f){shell(c,3,3.4,2.5,{key:'trap',wall:{soot:.95}});lamp(c,0,2.5,1.7,{i:.9,flick:.4});
    wallText(c,'ミタナ',1.49,1.7,1.4,RW,.42,{col:'#5e140a',fs:80});
    const b=c.billboard(trapForm(),0,0,.8,2.35,{glow:'#1c1c1c',maxW:2.7,nk:99});const t0=E.t;c.anim((dt,t)=>{const k=Math.min(1,(t-t0)/(S.flags.trapT||6.5));b.position.z=.8+k*k*1.5;return true});
    c.hs(b,'nk','なにか',()=>say('触れてはいけない。……後ろへ。'))}};

/* ---------- B2 収容棟 廊下 ---------- */
const B2DOORS={'B-1':'B-1。扉の小窓は、煤で真っ黒に塗りつぶされている。','B-2':'B-2。鍵がかかっている。','B-4':'B-4。扉の縁が、内側から溶接されている。','B-5':'B-5。小窓の向こうは真っ暗で、何も見えない。','B-6':'B-6。ノブに、焼けた布が巻きつけてある。'};
LOC[0].b2={type:'hall',name:'収容棟　B区画',W:2.4,H:2.6,z0:1,z1:-28,
  entries:{start:{z:-6.2,yaw:0},cell:{z:-6.5,x:-.45,yaw:-.5},observe:{z:-20,x:-.45,yaw:-.5},duty:{z:-17.5,x:.45,yaw:.5},b1:{z:-26.8,yaw:PI}},
  build(c,f){const m=mk(c);hall(c,2.4,2.6,1,-28,{key:'b2'});
    [[-1,-1.5,'B-1'],[1,-3.5,'B-2'],[1,-8.5,'B-4'],[-1,-11.5,'B-5'],[1,-13.5,'B-6']].forEach(([s,z,l])=>{const d=door(c,s*1.2,z,s<0?LW:RW,{label:l,wired:1});c.hs(d,'d'+l,'隔離室 '+l,()=>sayLocked(B2DOORS[l]))});
    const d3=door(c,-1.2,-6.5,LW,{label:'B-3',open:.9,wired:1});c.hs(d3,'dB-3','隔離室 B-3',f=>tryDoor(f,1,'cell'));
    const du=door(c,1.2,-17.5,RW,{label:'当直室',col:'#6a6458',window:false});c.hs(du,'dduty','当直室',f=>tryDoor(f,1,'duty'));
    const ob=door(c,-1.2,-20,LW,{label:'観測室',lc:['#3a3a44','#e8e4da'],window:false});c.hs(ob,'dobs','観測室',f=>tryDoor(f,1,'observe'));
    [-22.2,-22.67].forEach((z,i)=>c.hs(c.solid(locker(c,1.2-.26,z,RW,{card:i?'予備':null})),'locker'+i,'ロッカー',()=>say('人ひとりが入れそうなロッカー。中は空っぽだ。'),{box:1}));
    const fd=door(c,0,-28,0,{kind:'fire',w:1.9,h:2.15,open:.5,label:'防火扉'});c.hs(fd,'dfire','防火扉（B1へ）',f=>tryDoor(f,1,'b1','b2'));
    wallText(c,'4',1.19,1.45,-10.2,RW,.9,{col:'#2a2420',fs:120,font:SANS,wt:800});
    hangSign(c,'収容棟　B区画','CONTAINMENT WING B',0,2.28,-9.8);
    /* the meal cart: one tray per cell */
    const cart=c.g(-.8,0,-15.8,.1);c.add(B(.5,.03,.9),m.steel,0,.85,0,{to:cart});c.add(B(.5,.03,.9),m.steel,0,.45,0,{to:cart});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>c.add(C(.012,.012,.86,6),m.steel,a*.23,.43,b*.43,{to:cart}));
    for(let i=0;i<5;i++)c.add(B(.36,.02,.15),M({color:'#7f8a86',roughness:.5,metalness:.3}),0,.88,-.34+i*.17,{to:cart});c.contact(.8,1.2,0,0,.8,cart);c.block(-1.2,-16.35,-.5,-15.25);
    c.hs(cart,'cart','配膳カート',()=>say('配膳カート。トレーが番号順に並んでいる。B-1、B-2、B-4……B-3の段だけが、空いている。'),{range:3});
    debris(c,-1,1,-27,0,20);for(let i=0;i<6;i++)c.paper(rr(-.9,.9),rr(-26,-1),rr(0,3));
    wander(c,f,-27,-22)}};

/* ---------- 第一収容区画 観測室 (shutter closed) ---------- */
function obsRoom(L){return{type:'room',name:'第一収容区画　観測室',W:5,D:3.6,H:2.7,back:L===0?'b2':'hall2',view:{ly:1.35},
  build(c,f){const m=mk(c);shell(c,5,3.6,2.7,{key:'obs',pb:[]});lamp(c,0,2.7,2.2,{shadow:1,i:LOOK[c.L].lampI*.85});
    /* the big window looks DOWN into the shaft: a deep sill, glass leaning outward, steel shutter */
    const g=c.g(0,0,0,0);c.add(B(4.3,.12,.5),m.dsteel,0,.95,.2,{to:g});c.add(B(4.4,.1,.12),m.dsteel,0,2.42,.06,{to:g});[-2.2,2.2].forEach(x=>c.add(B(.1,1.5,.12),m.dsteel,x,1.7,.06,{to:g}));
    const shut=M({map:TX('obsshut'+c.L,()=>{const[cc,x]=paintPanel(512,256,'#6f726d',{rust:20,soot:.7,draw:(x,w,h)=>{for(let r=0;r<h;r+=14){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,r,w,3);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(0,r+3,w,2)}}});return cc}),metalness:.45,roughness:.5});
    const gap=L===1?.05:0;c.add(B(4.3,1.42-gap,.04),shut,0,1.7+gap/2,.03,{to:g});
    if(L===1){const gl=c.add(B(4.3,gap,.02),new THREE.MeshBasicMaterial({color:'#ff3a1c'}),0,1.01,.0,{to:g,cast:false});const pl=new THREE.PointLight('#ff3a1c',.9,2.4,2);pl.position.set(0,1.05,.5);c.sc.add(pl);
      c.anim((dt,t)=>{pl.intensity=.7+Math.sin(t*1.05)*.35;return true})}
    c.hs(g,'win','観測窓',()=>{sfx.setsu();say(L===0?'シャッターが下りている。……向こう側の、ずっと下のほうから、ゆっくりとした息づかいが聞こえる。':'シャッターの下に、指一本ぶんの隙間がある。下から、赤い光と、生温かい息が上がってくる。')});
    const nm=wallPic(c,TX('obsplate',()=>plate('第一収容区画　観測窓',{w:512,h:80,fs:30,bg:'#8a7650',fg:'#2a2010',soot:.4,sub:'収容対象名：',subfs:16})),.9,.14,0,.78,.46,0);
    c.hs(nm,'plate','銘板',()=>say('銘板：「第一収容区画　観測窓」。その下の「収容対象名」の欄だけが、削り取られている。'));
    const dk=desk(c,-1.6,1.4,.3,{w:1.3});const lg=c.add(PL(.3,.4),M({map:TX('obslog',()=>docTex('観測日誌',['4/2　呼吸、毎分三回。','4/5　落下 十一体。','4/8　形、一致せず。','4/11　こちらを……'],{w:300,h:400,fs:18}))}),-1.6,.757,1.4,{rx:-LW,rz:.2,cast:false});
    c.hs(dk,'log','観測卓の日誌',()=>showNote('第一収容区画　観測日誌（抜粋）',['4/2　呼吸、毎分三回。変化なし。','4/5　体表から落ちたもの、本日十一体。回収班が追いつかない。','4/8　落ちたものは、どれも同じ形をしていない。','4/11　今日はずっと、こちらを見上げている気がする。窓の遮光を申請。','4/13　呼吸、毎分九回。記録以来、最多。']));
    chair(c,-1.3,2.1,2.6);c.add(C(.03,.03,.95,8),m.dsteel,1.7,.47,1.0);c.add(new THREE.SphereGeometry(.13,16,10),M({color:'#3a3a36',metalness:.4,roughness:.4}),1.7,1.0,1.0);
    if(L===0){cabinet(c,2.1,2.4,RW,{h:1.1,n:3})}
    debris(c,-2,2,1,3.4,10)}}}
LOC[0].observe=obsRoom(0);

/* ---------- 当直室 ---------- */
LOC[0].duty={type:'room',name:'当直室',W:3.4,D:3.6,H:2.5,back:'b2',
  build(c,f){const m=mk(c);shell(c,3.4,3.6,2.5,{key:'duty',pb:[1.2]});lamp(c,0,2.5,1.6,{shadow:1});
    const dk=desk(c,-.7,.5,0,{w:1.3});crt(c,-1.05,.74,.45,.15,{});
    const lg=c.add(PL(.24,.32),M({map:TX('dutylog',()=>docTex('当直日誌',['4/12','4/13','4/14'],{w:300,h:400,fs:20}))}),-.45,.757,.58,{rx:-LW,rz:-.25,cast:false});
    c.hs(dk,'log','当直日誌',()=>showNote('当直日誌（B区画）',['4/12　22:00　巡回、異常なし。','4/13　03:10　観測室より。第一収容区画の呼吸、毎分九回。','4/13　21:40　研究棟Aの方が、まだ戻らないそうだ。','4/14　02:10　搬送EV稼働。管理部の指示により、本件は記録しない。','4/14　02:40　B区画の被験者の扱いを問い合わせた。「指示を待て」とのこと。','（以下、記入なし）']));
    chair(c,-.6,1.1,PI+.3);
    const cot=bed(c,1.25,2.0,0,{folded:1});c.hs(cot,'cot','仮眠用の寝台',()=>say('仮眠用の簡易寝台。畳んだ毛布の上に、目覚まし時計が載っている。'),{box:1});
    locker(c,1.45,.4,RW,{card:'桐原'});
    wallPic(c,TX('cal'+c.L,()=>calendarTex()),.34,.49,.4,1.5,.006,0);
    c.add(C(.07,.06,.03,20),M({color:'#6f7a78',roughness:.15,transparent:true,opacity:.8}),-.15,.755,.35);
    debris(c,-1.5,1.5,1.5,3.5,8)}};

/* ---------- B1 研究棟A・中央通路 ---------- */
LOC[0].b1={type:'hall',name:'研究棟A　中央通路',W:2.6,H:2.7,z0:1,z1:-26,
  entries:{b2:{z:-.2,yaw:0},lab:{z:-3,x:-.5,yaw:-.5},monitor:{z:-4,x:.5,yaw:.5},room0000:{z:-9,x:-.5,yaw:-.5},lounge:{z:-20,x:-.5,yaw:-.5},lobby:{z:-11,x:.5,yaw:.5},elev:{z:-24.8,yaw:PI}},
  build(c,f){const m=mk(c);hall(c,2.6,2.7,1,-26,{key:'b1',wall:{upper:LOOK[c.L].ash?undefined:'#bdb7a8'}});
    const fd=door(c,0,1,PI,{kind:'fire',w:1.9,h:2.15,open:.5,label:'防火扉'});c.hs(fd,'dfire','防火扉（B2へ）',f=>tryDoor(f,1,'b2','b1'));
    const dl=door(c,-1.3,-3,LW,{label:'研究室A',col:'#56607a'});c.hs(dl,'dlab','研究室A',f=>tryDoor(f,1,'lab'));
    const d0=door(c,-1.3,-9,LW,{label:'羽野',col:'#4e5550',window:false,lc:['#1e1e1e','#d8d2c6']});
    c.hs(d0,'d0000','研究室（羽野）',f=>{if(blocked(f))return;if(f.power){sfx.door();go('room0000');return}sayLocked('扉のプレートには「羽野」とだけある。電子錠のランプは消えている。')});
    const dB=door(c,-1.3,-15,LW,{label:'研究室B',col:'#56607a'});c.hs(dB,'dlabB','研究室B',()=>say('扉の向こうは、崩れた瓦礫で埋まっている。'));
    const dg=door(c,-1.3,-20,LW,{label:'休憩室',col:'#7a6c58',window:false});c.hs(dg,'dlounge','職員休憩室',f=>tryDoor(f,1,'lounge'));
    const dm=door(c,1.3,-4,RW,{label:'監視室',col:'#4e5a70'});c.hs(dm,'dmon','監視室',f=>tryDoor(f,1,'monitor'));
    const ds=door(c,1.3,-11,RW,{label:'階段　1F',exit:1,col:'#5a6478',lc:['#1f6a3e','#eef6ec']});c.hs(ds,'dstair','階段（1Fへ）',f=>tryDoor(f,1,'lobby'));
    const dw=door(c,1.3,-17,RW,{label:'更衣室',col:'#6a6458'});c.hs(dw,'dlock','更衣室',()=>sayLocked('更衣室。中から棚が倒れて、扉が開かない。'));
    const dsh=door(c,1.3,-22,RW,{kind:'shutter',w:1.4,label:'研究棟B'});c.hs(dsh,'dwingB','研究棟Bへ',()=>sayLocked('研究棟Bへの連絡通路。防火シャッターが下りたまま、動かない。'));
    const ev=door(c,0,-26,0,{kind:'elev',w:1.2,h:2.1,power:f.power,card:has('card'),label:'職員用'});
    c.hs(ev,'elev','職員用エレベーター',f=>{if(blocked(f))return;if(!f.power){sayLocked('エレベーターだ。電気が来ていない。');return}if(!has('card')){sayLocked('カードリーダーが赤く点滅している。');return}sfx.elev();go('elev')});
    hangSign(c,'研究棟A','RESEARCH WING A',0,2.36,-6.5);hangSign(c,'↑ 1F　管理棟','',0,2.36,-14,.8);
    rubble(c,-.75,-13.2,{r:.6,n:12,rebar:1});c.block(-1.3,-13.7,-.2,-12.7);
    const tag=c.add(B(.12,.07,.005),M({color:'#c9b23a',roughness:.6}),-1.295,1.4,-12.4,{ry:LW,cast:false});c.hs(tag,'svtag','壁のラベル',()=>say('壁に、ここだけ新しいラベルが貼られている。「EL-SV-03　2004/09　ここより先　未調査」'));
    debris(c,-1.1,1.1,-25,0,22);for(let i=0;i<5;i++)c.paper(rr(-1,1),rr(-25,-1),rr(0,3));
    wander(c,f,-25,-18)}};

/* ---------- 研究室A (mask puzzle) ---------- */
function maskTex(){const w=256,h=340;const[c,x]=cv(w,h);const g=x.createRadialGradient(w*.45,h*.38,10,w/2,h/2,w*.62);g.addColorStop(0,'#f0ebe2');g.addColorStop(.7,'#cfc8bb');g.addColorStop(1,'#8e877c');
  x.fillStyle=g;x.beginPath();x.ellipse(w/2,h/2,w*.46,h*.47,0,0,7);x.fill();
  [[.31,.4],[.69,.4]].forEach(([u,v])=>{blot(x,w*u,h*v,34,22,'rgba(30,26,22,.7)')});
  blot(x,w/2,h*.56,18,40,'rgba(120,110,98,.4)');x.fillStyle='rgba(40,30,26,.9)';x.beginPath();x.ellipse(w/2,h*.74,30,6,0,0,7);x.fill();
  x.globalCompositeOperation='source-atop';sootLayer(x,w,h,.35,.5,[],128);return c}
LOC[0].lab={type:'room',name:'研究室A',W:4.4,D:4.2,H:2.7,back:'b1',view:{ly:1.3},
  enter(){const f=S.flags;if(f.maskDone){f.mouthOpen=0;f.maskMonster=0}},
  build(c,f){const m=mk(c);shell(c,4.4,4.2,2.7,{key:'lab',wall:{tile:1.2,lower:'#9fa8a2'},pb:[1.2]});lamp(c,-.6,2.7,1.8,{shadow:1});lamp(c,1.2,2.7,1.8,{on:false});
    wallText(c,'7',-1.5,1.5,.012,0,1.0,{col:'#2a2420',fs:120,font:SANS,wt:800});
    /* the mask */
    const mg=c.g(0,1.52,.02,0);const mface=c.add(PL(.33,.44),M({map:TX('mask',maskTex),transparent:true,alphaTest:.1,roughness:.35}),0,0,.01,{to:mg,cast:false});c.zoomable(mface,'仮面',[0,1.5,.62],[0,1.5,0]);
    if(!f.maskMonster){[['eyeL',-.052,f.eyeL||0,'仮面の左目'],['eyeR',.052,f.eyeR||0,'仮面の右目']].forEach(([id,x0,v,lab])=>{const e=c.add(new THREE.SphereGeometry(.022,16,10),M({color:EYEC[v],roughness:.3,emissive:new THREE.Color(EYEC[v]),emissiveIntensity:.15}),x0,.045,.03,{to:mg,cast:false});
        c.hs(e,id,lab,f=>{f[id]=((f[id]||0)+1)%5;sfx.click();render()})});
      const nose=c.add(new THREE.ConeGeometry(.022,.07,10),M({color:'#d6cfc4',roughness:.4}),0,-.03,.04,{to:mg,rx:LW*.5,cast:false});
      c.hs(nose,'nose','仮面の鼻',f=>{if(f.maskDone){say('仮面は、もう何も応えない。');return}if(f.mouthOpen){say('口は開いている。');return}
        if((f.eyeL||0)===1&&(f.eyeR||0)===4){f.mouthOpen=1;sfx.grind();render();say('仮面の口が、ゆっくりと開いた。奥で何かが光っている。')}else{sfx.wrong();say('仮面が、くすくすと笑った気がした。')}})}
    const mo=c.add(PL(.1,f.mouthOpen?.07:.018),M({color:'#0a0605',roughness:.9}),0,-.1,.018,{to:mg,cast:false});
    if(f.mouthOpen===1&&!f.maskDone){const k=lpKey(c,0,-.1,.03,mg,'#c49a4c',.6);k.rotation.set(PI/2,0,.4);c.glow(k,{s:1})}
    if(f.maskMonster){const t=c.billboard('tendril',0,1.2,.2,.9,{glow:'#333',nk:99});c.anim((dt,tt)=>{t.scale.setScalar(1+Math.sin(tt*9)*.04);return true})}
    c.hs(mo,'mouth','仮面の口',f=>{if(f.mouthOpen===1&&!f.maskDone){f.maskDone=1;f.mouthOpen=0;render();give('vkey','口の奥から、生温かい鍵を引き抜いた。');
        later(()=>{f.mouthOpen=2;sfx.creak();render();say('仮面の口が、また開き始めている……！');peril('mask',{is:'口の奥から、出てこようとしている',act:'部屋を出る',key:'Space',t:9.5})},2600);later(()=>{f.maskMonster=1;sfx.sting2();render();later(()=>die('mask'),2200)},9900);return}
      if(f.mouthOpen===2){say('離れなければ。');return}say('固く閉ざされている。')});
    /* desk with the handover memo */
    const dk=desk(c,-1.45,1.6,LW,{w:1.4});c.add(PL(.21,.28),M({map:TX('memoR2',()=>memoTex(['保管庫の鍵、','また仮面に','食べさせて','あります'],{w:220,h:300,tone:'#ece6d6',fs:22}))}),-1.4,.757,1.5,{rx:-LW,rz:.3,cast:false});
    c.hs(dk,'desk','机の上のメモ',()=>readDoc('r2'));
    crt(c,-1.6,.74,2.05,LW+.2,{});chair(c,-.9,1.7,-LW+.4);
    /* lab bench with glassware */
    const bench=c.g(1.55,0,1.9,RW);c.add(B(2.0,.05,.7),M({color:'#2b2e2c',roughness:.4}),0,.9,0,{to:bench});c.add(B(1.96,.85,.66),m.cream,0,.43,0,{to:bench});
    const gl=new THREE.MeshStandardMaterial({color:'#a7b8b2',transparent:true,opacity:.35,roughness:.05,depthWrite:false});
    [[-.7,.1,.09,.22],[-.45,-.1,.06,.16],[-.2,.12,.05,.26],[.3,0,.1,.18],[.6,.1,.04,.3]].forEach(([a,b,r,h])=>c.add(C(r,r,h,18),gl,a,.925+h/2,b,{to:bench,cast:false}));
    c.add(B(.25,.4,.22),M({color:'#d2ccbd'}),.0,1.12,-.1,{to:bench});
    /* calendar */
    const cal=wallPic(c,TX('callab'+c.L,()=>calendarTex('lab')),.34,.49,2.19,1.55,1.0,RW);c.hs(cal,'cal','焦げたカレンダー',()=>say('焦げたカレンダー。1997年4月。13日にだけ丸がついていて、「朝　研究室」と書き込まれている。'));
    /* drain */
    const dr=c.g(.6,0,2.9,0);c.add(B(.34,.012,.34),m.black,0,.006,0,{to:dr,cast:false});for(let i=0;i<6;i++)c.add(B(.34,.016,.018),m.dsteel,0,.01,-.14+i*.056,{to:dr,cast:false});
    if((f.drainN||0)>=2){const e=c.add(PL(.2,.2),M({map:null,color:'#e8e4dc',emissive:new THREE.Color('#444')}),0,.004,0,{to:dr,rx:-LW,cast:false});e.visible=false;const b=c.billboard('n23',0,.003,0,.24,{glow:'#333'});b.rotation.x=-LW;b.position.set(.6,.004,2.9)}
    c.hs(dr,'drain','排水口',f=>{f.drainN=(f.drainN||0)+1;if(f.drainN===1)say('排水口だ。奥は暗くて見えない。');else if(f.drainN===2){sfx.scrape();seen('n23');render();say('暗闇の奥で、白いものがこちらを見上げている。……もう、のぞかないほうがいい。')}else die('drain')});
    /* vault door */
    const vd=door(c,-2.2,3.3,LW,{label:'保管庫',col:'#5b5d58',window:false,open:f.vaultOpen?.6:0});
    c.hs(vd,'dvault','保管庫',f=>{if(f.vaultOpen){sfx.door();go('vault');return}if(has('vkey')){f.vaultOpen=1;sfx.unlock();render();say('保管庫の鍵が開いた。');return}sayLocked('鍵がかかっている。')});
    debris(c,-2,2,.4,4,10)}};

/* ---------- 保管庫 ---------- */
LOC[0].vault={type:'room',name:'保管庫',W:3.6,D:3.8,H:2.5,back:'lab',
  build(c,f){const m=mk(c);shell(c,3.6,3.8,2.5,{key:'vault',wall:{band:0,upper:'#9a968c'},pb:[]});lamp(c,0,2.5,1.7,{shadow:1,i:1.4});
    wallText(c,'避難の順に',0,1.95,.012,0,.32,{col:'#e6d6c2',a:.6,fs:60});
    shelfUnit(c,-1.35,.25,0,{w:.8});shelfUnit(c,1.4,.25,0,{w:.7});
    /* the safe */
    const sf=c.g(.05,0,.35,0);{const sm=M({color:'#3c3d3a',metalness:.5,roughness:.45});if(!f.safeOpen)c.add(B(.62,.7,.55),sm,0,.35,0,{to:sf});else{/* open: a hollow steel box you can see into */
      c.add(B(.62,.05,.55),sm,0,.025,0,{to:sf});c.add(B(.62,.05,.55),sm,0,.675,0,{to:sf});c.add(B(.05,.7,.55),sm,-.285,.35,0,{to:sf});c.add(B(.05,.7,.55),sm,.285,.35,0,{to:sf});c.add(B(.62,.7,.05),sm,0,.35,-.25,{to:sf})}}
    const dp=c.g(-.31,0,.28,0,sf);dp.rotation.y=f.safeOpen?-1.6:0;c.add(B(.6,.66,.04),M({color:'#4a4b47',metalness:.55,roughness:.4}),.3,.35,0,{to:dp});c.add(C(.07,.07,.03,24),m.chrome,.3,.42,.03,{rx:LW,to:dp});c.add(B(.03,.12,.03),m.chrome,.47,.3,.03,{to:dp});
    if(f.safeOpen){c.add(B(.52,.6,.02),m.black,0,.35,-.22,{to:sf,cast:false});c.add(B(.52,.02,.46),m.dsteel,0,.36,0,{to:sf})}
    c.hs(sf,'safe','金庫',f=>{if(f.safeOpen){if(!E.zoom){E.zoom={pos:[.05,1.05,1.25],at:[.05,.36,.3]};hud()}return}safePanel()});
    if(f.safeOpen&&!f.gotCard){const cd=c.add(B(.085,.003,.055),M({map:TX('cardT',()=>{const[cc,x]=cv(170,110);x.fillStyle='#7fa9a2';x.fillRect(0,0,170,110);x.fillStyle='#d8e6e2';x.fillRect(12,14,50,32);x.fillStyle='#1d2a28';x.fillRect(12,70,110,10);burnEdge(x,170,110,.6);return cc}),roughness:.5}),.0,.38,.12,{to:sf,ry:.3});
      c.glow(cd);c.hs(cd,'card','カードキー',f=>{f.gotCard=1;render();give('card','焼け残ったカードキーを手に入れた。')})}
    if(f.safeOpen){const d=c.add(PL(.16,.21),M({map:TX('r3doc',()=>docTex('被験者管理票',['B-3','安定化'],{w:300,h:400,fs:20}))}),.12,.371,-.05,{to:sf,rx:-LW,rz:-.2,cast:false});c.hs(d,'r3','報告書',()=>readDoc('r3'))}
    /* the empty feather case */
    const tb=table(c,-1.0,2.35,LW,{w:1.3,d:.6,top:m.dsteel,h:.74});const cs=c.g(-1.0,.74,2.35,LW);c.add(B(1.0,.1,.24),M({color:'#2a2826',roughness:.6}),0,.05,0,{to:cs});c.add(B(.96,.02,.2),M({color:'#2a1210',roughness:.95}),0,.1,0,{to:cs});
    c.add(B(1.0,.01,.24),new THREE.MeshStandardMaterial({color:'#5a6466',transparent:true,opacity:.12,roughness:.05,depthWrite:false}),0,.106,0,{to:cs,cast:false});
    c.add(PL(.2,.04),M({map:TX('kinshi',()=>plate('視認禁止',{w:256,h:64,fs:34,bg:'#e8e2d2',fg:'#8a1a10',soot:.2}))}),.38,.103,.06,{to:cs,rx:-LW,cast:false});
    c.hs(cs,'case','細長いケース',()=>say('一メートルほどの、細長い空のケース。内張りに、羽根のような形のくぼみが残っている。札には「視認禁止」。中身はない。'));
    debris(c,-1.6,1.6,1,3.6,8)}};

/* ---------- 監視室 ---------- */
function evacMap(){const w=600,h=420;const[c,x]=paper(w,h,'#d6ccb8');x.fillStyle='#b9ac96';[[30,30,130,90],[60,170,460,64],[420,30,150,90],[220,270,150,80],[540,170,40,64]].forEach(r=>x.fillRect(...r));
  x.fillStyle='#2a1d16';x.font=`600 20px ${SANS}`;x.textAlign='center';[['隔離室',95,82],['B区画 廊下',290,210],['監視室',495,82],['研究室',295,318]].forEach(([t,a,b])=>x.fillText(t,a,b));x.font=`12px ${SANS}`;x.fillText('昇降機',560,205);
  x.fillStyle='#a3200f';[[95,128],[104,142],[116,154],[360,150],[392,140],[424,128],[490,134],[488,172],[480,214],[460,246],[432,266],[402,280]].forEach(([a,b],i)=>{x.beginPath();x.ellipse(a,b,7,5,i*.4,0,7);x.fill()});
  x.beginPath();x.arc(95,42,7,0,7);x.fill();x.font=`600 15px ${SANS}`;x.fillText('起点',130,47);sootLayer(x,w,h,.5,.5,[],200);burnEdge(x,w,h,.6);return c}
LOC[0].monitor={type:'room',name:'監視室',W:4.4,D:4,H:2.6,back:'b1',
  build(c,f){const m=mk(c);shell(c,4.4,4,2.6,{key:'mon',pb:[3]});lamp(c,0,2.6,1.8,{shadow:1,on:true,i:f.power?1.8:1.3});
    wallText(c,'2',-2.19,1.5,2.4,LW,.9,{col:'#2a2420',fs:120,font:SANS,wt:800});
    const dk=desk(c,0,.5,0,{w:2.4,d:.75});watchDesk(c,{on:f.power?'#9fb3b0':null,power:f.power});
    c.hs(dk,'mons','モニター',()=>monOv());
    const nb=c.add(B(.2,.02,.27),M({map:TX('nbcover',()=>{const[cc,x]=paintPanel(128,170,'#4a3a2c',{soot:.3});x.fillStyle='#d8cdb8';x.font=`600 14px ${HAND}`;x.fillText('なにかに',30,60);x.fillText('ついて',36,80);return cc})}),.9,.76,.95,{ry:-.3});
    c.hs(nb,'nbook','机の上の帳面',()=>{if(!SAVE.notebook){SAVE.notebook=true;persist();hud();say('「なにかについて」と書かれた帳面を拾った。右上から、いつでも開ける。')}notebookOv(0)});
    chair(c,-.4,1.2,PI);chair(c,.6,1.3,PI+.4);
    const mp=wallPic(c,floorMapTex(c.L),.9,.63,-2.19,1.55,1.4,LW,{frame:true});c.hs(mp,'map','避難経路図',()=>floorMapOv());
    /* breaker */
    const br=c.g(2.19,1.3,1.6,RW);c.add(B(.6,.75,.14),M({color:'#5a5c58',metalness:.4,roughness:.5}),0,0,.07,{to:br});c.add(PL(.5,.08),M({map:TX('brkl',()=>plate('配電盤',{w:256,h:40,fs:26,bg:'#d9c33a',fg:'#1a1a14',soot:.3}))}),0,.28,.141,{to:br,cast:false});
    for(let i=0;i<4;i++)c.add(B(.05,.14,.05),M({color:f.power?'#c8742e':'#7a3b22'}),-.18+i*.12,f.power?-.1:.04,.17,{to:br});
    c.add(new THREE.SphereGeometry(.02,10,8),M({color:'#222',emissive:new THREE.Color(f.power?'#6f6':'#300'),emissiveIntensity:1}),.22,-.27,.15,{to:br,cast:false});
    c.hs(br,'breaker','配電盤',f=>{if(f.power){say('配電盤は唸りを上げている。');return}breakerOv()});
    cabinet(c,1.8,3.2,RW);debris(c,-2,2,1.5,3.8,10)}};

/* ---------- 職員休憩室 (lived-in) ---------- */
LOC[0].lounge={type:'room',name:'職員休憩室',W:5,D:4.8,H:2.7,back:'b1',
  build(c,f){const m=mk(c);shell(c,5,4.8,2.7,{key:'lounge',pb:[3.2,.8],pl:[1.3],pr:[3.9,1.2]});
    const names=[null,'桐原','ラオル','望月'];
    [.62,1.09,1.56,2.03].forEach((z,i)=>{if(i){const lk=locker(c,-2.24,z,LW,{card:names[i]||null,v:i});if(names[i]==='ラオル')c.hs(lk,'lkr','ラオルのロッカー',()=>say('名札は「ラオル」。カタカナで、ほかの名札より大きな字。扉の隙間に、灰色の硬い毛が何本も挟まっている。'),{box:1})}else{const lk=locker(c,-2.24,z,LW,{ajar:1.25});
      const ph=photoTex();const pm=c.add(PL(.17,.12),M({map:T(ph),roughness:.6}),-.01,1.3,-.226,{to:lk,cast:false});pm.rotation.z=.05;c.hs(pm,'photo','ロッカーの奥の写真',()=>picOv('ロッカーの奥の写真',ph,'裏に、角ばった右上がりの字で「'+"'93.6"+'」とだけある。'));
      const coat=TX('coat'+c.L,coatTex);
      c.add(PL(.36,.78),M({map:coat,transparent:true,alphaTest:.3,side:THREE.DoubleSide}),-.19,1.05,.03,{to:lk,ry:LW});c.hs(lk,'lk0','名札のないロッカー',()=>say('名札の抜かれたロッカー。扉が少し開いている。白衣が一着、掛かったままだ。'))}});
    c.contact(.7,1.9,-2.2,1.32,.9);
    const tb=table(c,.25,2.15,0);const tx=.25,tz=2.15;
    const mug=(x0,z0,col)=>{const mm=M({color:col,roughness:.35});c.add(C(.042,.038,.095,20),[mm,M({color:'#1d140c',roughness:.2}),mm],x0,.785,z0);c.add(new THREE.TorusGeometry(.028,.007,8,16,PI),mm,x0+.045,.79,z0,{rz:-LW})};
    mug(tx-.35,tz+.1,'#d9d4c8');mug(tx+.18,tz-.15,'#3e5670');
    c.add(C(.07,.06,.03,20),M({color:'#6f7a78',roughness:.15,metalness:.2,transparent:true,opacity:.8}),tx+.45,.755,tz+.12);
    const np=newspaper();const npm=c.add(PL(.48,.34),M({map:T(np),roughness:.85,side:THREE.DoubleSide}),tx-.05,.742,tz-.08,{rx:-LW,rz:.25,cast:false});c.hs(npm,'news','机の上の新聞',()=>picOv('机の上の新聞',np,'4月12日の朝刊。誰かが読みかけのまま、置いていった。'));
    flask(c,tx-.6,.738,tz-.22);
    chair(c,tx-.25,tz+.6,PI+.2);chair(c,tx+.4,tz-.62,.1);const fc=chair(c,tx+1.05,tz+.75,-1.1,{fallen:1});fc.position.set(tx+1.0,.21,tz+.85);
    /* kitchenette */
    kitchenRun(c,2.5,1.0);const frg=fridge(c,2.18,2.3);c.hs(frg,'fridge','冷蔵庫',()=>say('冷蔵庫。中には、名前の書かれた羊羹の空き箱だけが残っている。'));microwave(c,2.18,1.24,2.3,RW);c.contact(.9,2.6,2.15,1.4,.9);
    const nb=noticeBoard();const nbm=c.add(B(1.25,.88,.025),[m.dark,m.dark,m.dark,m.dark,M({map:T(nb),roughness:.95}),m.dark],-.55,1.55,.013);c.hs(nbm,'board','休憩室の掲示板',()=>picOv('休憩室の掲示板',nb,'当直表、健康診断のお知らせ、羊羹の貼り紙。'));
    const cal=calendarTex();const calm=wallPic(c,T(cal),.34,.49,.75,1.5,.006,0);c.hs(calm,'cal','壁のカレンダー',()=>picOv('壁のカレンダー',cal,'11日までは、毎日きちんと斜線が引かれている。'));
    clock(c,.2,2.25,.01,0,10,47);
    lamp(c,.1,2.7,1.7,{shadow:1});lamp(c,.1,2.35,3.35,{on:false,hang:.32});
    c.add(B(.6,.015,.6),M({map:TX('cpanel'+c.L,()=>paintPanel(128,128,'#8c887e',{soot:.7})[0])}),1.45,2.38,3.45,{rx:.95,rz:.15});
    debris(c,-2,2.2,.3,4.4,14)}};

/* ---------- 研究室 0000 ---------- */
LOC[0].room0000={type:'room',name:'研究室　羽野',W:3.6,D:3.8,H:2.6,back:'b1',
  build(c,f){const m=mk(c);shell(c,3.6,3.8,2.6,{key:'r0',pb:[2.6]});lamp(c,0,2.6,1.7,{shadow:1,i:1.4});
    const wb=wallPic(c,TX('wb0',()=>whiteboard('明日には戻る')),1.5,1.0,-.2,1.55,.02,0,{frame:m.steel,r:.4});c.hs(wb,'wb','ホワイトボード',()=>say('ホワイトボードの真ん中に、大きく「明日には戻る」。日付は4/12。ほかの書き込みは、全部消されている。'));
    const dk=desk(c,1.0,1.2,RW,{w:1.3});
    const bento=c.g(1.0,.74,1.0,.2);c.add(B(.2,.05,.14),M({color:'#2a2422',roughness:.5}),0,.025,0,{to:bento});c.add(B(.205,.012,.145),M({color:'#7a2a22',roughness:.4}),0,.055,0,{to:bento});
    const mm=c.add(PL(.09,.09),M({map:TX('memo0001',()=>memoTex(['昼は','食べろ'],{w:160,h:160,fs:36,y:62,lh:48,tone:'#f5efb0',col:'#1a1a1a',font:HF.s0001,burn:.2}))}),1.0,.786,.98,{rx:-LW,rz:.4,cast:false});
    c.hs(bento,'bento','弁当',()=>say('手のついていない弁当。ふたの上に、付箋が一枚。'));c.hs(mm,'memo','付箋',()=>showNote('付箋',['昼は食べろ','','――角ばった、右上がりの字。'],true));
    chair(c,.5,1.6,LW+1.2);shelfUnit(c,-1.35,.25,0,{w:.8});c.solid(boxStack(c,1.3,.42,-.15,{n:2}),.05);
    const bk=c.g(-1.75,0,2.4,LW);c.add(B(.9,1.9,.32),m.wood,0,.95,0,{to:bk});
    const coat=c.add(PL(.3,.7),M({map:TX('coat'+c.L,coatTex),transparent:true,alphaTest:.3,side:THREE.DoubleSide}),1.78,1.25,2.9,{ry:RW});
    debris(c,-1.5,1.5,1,3.4,8)}};

/* ---------- エレベーター (fake exit) ---------- */
LOC[0].elev={type:'room',name:'昇降機',W:2,D:2.2,H:2.5,back:'b1',view:{z:2.45,ly:1.3,gx:1.1},exp:1.2,fov:66,
  build(c,f){const m=mk(c);const st=M({map:TX('evwall',()=>paintPanel(256,320,'#848a8a',{scratch:46,rust:6,soot:.55,g:.3,draw:(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle='rgba(10,12,12,.75)';x.fillRect(i*w/4,0,4,h);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(i*w/4+4,0,2,h);for(let q=0;q<4;q++){x.fillStyle='#2c2f2f';x.fillRect(i*w/4+12,20+q*92,5,5);x.fillRect(i*w/4+w/4-12,20+q*92,5,5)}}x.fillStyle='#4c4f4e';x.fillRect(0,h-42,w,42);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,h-44,w,3)}})[0],{lowK:.42}),metalness:.6,roughness:.35});
    c.add(PL(2,2.5),st,0,1.25,0,{cast:false});c.add(PL(2.6,2.5),st,-1,1.25,1.3,{ry:LW,cast:false});c.add(PL(2.6,2.5),st,1,1.25,1.3,{ry:RW,cast:false});
    c.add(B(1.8,.05,.04),m.chrome,0,.92,.07);for(const s of[-1,1])c.add(B(.04,.05,1.5),m.chrome,s*.93,.92,.95);
    c.add(PL(2,2.6),M({color:'#4a4542',roughness:.7}),0,0,1.3,{rx:-LW,cast:false});c.add(PL(2,2.6),M({color:'#2a2c2d'}),0,2.5,1.3,{rx:LW,cast:false});
    const pl=new THREE.PointLight('#fff1d8',GFX()?1.05:1.6,6,2);pl.position.set(0,2.3,1.1);c.sc.add(pl);c.sc.add(new THREE.HemisphereLight('#c9c3b8','#2a2826',.35));
    c.add(B(1.6,.02,.6),new THREE.MeshStandardMaterial({color:'#fff',emissive:new THREE.Color('#fff1d8'),emissiveIntensity:.9}),0,2.49,1.1,{cast:false});
    wallText(c,'ソトハ　ニセモノ',0,1.4,.012,0,.22,{col:'#d6d0c6',a:.3,fs:50});
    const pn=c.g(.99,1.2,1.0,RW);c.add(B(.24,.5,.03),m.dsteel,0,0,0,{to:pn});[.12,0].forEach(y=>c.add(C(.03,.03,.02,16),M({color:'#151312'}),0,y,.02,{rx:LW,to:pn}));
    c.add(C(.03,.03,.02,16),M({color:'#ffd27a',emissive:new THREE.Color('#ffb04a'),emissiveIntensity:1.2}),0,-.12,.02,{rx:LW,to:pn});
    c.hs(pn,'panel','操作盤',()=>choice('「1F」のボタンだけが、ぼんやりと光っている。',[['上へ行く',()=>{sfx.elev();ending('happy')}],['やめる']]))}};

/* ---------- GL 管理棟 エントランス ---------- */
function nightTex(){const w=512,h=320;const[c,x]=cv(w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a0e18');g.addColorStop(.7,'#141a24');g.addColorStop(1,'#0c0c0e');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){x.fillStyle=`rgba(220,225,240,${rr(.1,.5).toFixed(2)})`;x.fillRect(rnd()*w,rnd()*h*.5,1.2,1.2)}
  x.fillStyle='#050608';x.fillRect(40,150,170,170);for(let r=0;r<5;r++)for(let k=0;k<6;k++){x.fillStyle=`rgba(${rnd()<.06?'200,170,110,.5':'20,22,26,.9'})`;x.fillRect(52+k*26,162+r*30,14,16)}
  x.fillRect(330,190,110,130);x.fillRect(400,60,26,140);x.fillStyle='#08090b';x.fillRect(0,290,w,30);
  x.fillStyle='rgba(200,200,210,.4)';x.font=`12px ${SANS}`;return c}
LOC[0].lobby={type:'room',name:'管理棟　エントランス',W:6,D:5.4,H:3.3,back:'b1',view:{ly:1.5,gx:1.6},
  build(c,f){const m=mk(c);shell(c,6,5.4,3.3,{key:'lobby',wall:{upper:'#c2baa8',lower:'#6b6258'},pb:[1.1,4.6],pr:[2.2]});
    lamp(c,-1.2,3.3,2.2,{shadow:1});lamp(c,1.4,3.3,2.2,{on:false});lamp(c,0,3.3,4.2,{});
    /* front entrance blocked */
    const en=c.g(0,0,0,0);c.add(B(2.2,2.5,.04),m.black,0,1.25,.02,{to:en,cast:false});burntFront(c,en);[-1.1,0,1.1].forEach(x=>c.add(B(.06,2.5,.06),m.dsteel,x,1.25,.04,{to:en}));c.add(B(2.3,.08,.08),m.dsteel,0,2.5,.04,{to:en});
    c.hs(en,'entr','正面玄関',()=>say('正面玄関は、崩れた瓦礫と鉄骨で塞がれている。外の光は、少しも入ってこない。'));rubble(c,0,.7,{r:1.3,n:26,s:1.4,rebar:1,hgt:1.6});
    const lt=TX('lobbyletters',()=>{const[cc,x]=cv(1024,110);x.fillStyle='rgba(205,198,184,.85)';x.font=`500 70px ${SANS}`;x.textAlign='center';x.textBaseline='middle';x.fillText('M A G A I   L A   O R A T O R Y',512,58);return cc});
    wallPic(c,lt,3.4,.36,0,2.85,.015,0,{alpha:1});const fb=c.add(PL(.22,.25),M({map:TX('letterB',()=>{const[cc,x]=cv(80,90);x.fillStyle='rgba(205,198,184,.9)';x.font=`500 80px ${SANS}`;x.fillText('B',8,76);return cc}),transparent:true,alphaTest:.2}),1.3,.008,1.6,{rx:-LW,rz:1.1,cast:false});
    /* reception */
    const ct=c.g(-2.0,0,2.2,LW);reception(c,ct);
    c.hs(ct,'counter','受付カウンター',()=>say('受付カウンター。来館者名簿は燃えて、表紙の「4月」の字だけが読める。'));
    const dir=wallPic(c,TX('dirb'+c.L,()=>{const[cc,x]=paintPanel(400,520,'#3a3f3a',{soot:.55,draw:(x,w,h)=>{x.fillStyle='#d8d2c4';x.font=`700 26px ${SANS}`;x.fillText('施設案内',24,46);x.font=`18px ${SANS}`;['B1　研究棟A・研究棟B','B2　収容棟','B3　――','GL　管理棟・職員食堂'].forEach((t,i)=>x.fillText(t,24,110+i*70))}});return cc}),.8,1.04,2.99,1.6,3.4,RW,{frame:true});
    c.hs(dir,'dir','施設案内図',()=>dirOv());
    const cs=wallPic(c,TX('corner'+c.L,cornerTex),.38,.53,1.75,1.1,.015,0,{});
    c.hs(cs,'corner','定礎の石',()=>say('定礎の石。「羽野研究所」と彫られた名前の上に、後から真鍮の札がねじ留めしてある。札には「マガイラボ」。ねじが一本抜けていて、下の字がのぞいている。'));
    /* doors: cafeteria, office */
    const dc=door(c,2.99,4.4,RW,{label:'職員食堂',col:'#7a6c58',window:false});c.hs(dc,'dcafe','職員食堂（渡り廊下）',()=>{sfx.door();go('cafe')});
    const doff=door(c,-2.99,4.3,LW,{label:'事務室',col:'#6a6458'});c.hs(doff,'doffice','事務室',()=>{sfx.door();go('office')});
    /* broken window: the dormitory is only seen from outside */
    const win=c.g(-2.99,1.7,1.0,LW);c.add(PL(1.0,.9),M({map:TX('night',nightTex),emissive:new THREE.Color('#fff'),emissiveMap:TX('night',nightTex),emissiveIntensity:.35}),0,0,0,{to:win,cast:false});
    c.add(B(1.1,.06,.08),m.dsteel,0,.47,.03,{to:win});c.add(B(1.1,.06,.08),m.dsteel,0,-.47,.03,{to:win});c.add(B(.06,.95,.08),m.dsteel,0,0,.03,{to:win});
    c.hs(win,'win','割れた窓',()=>say('割れた窓の向こうは夜だ。少し離れて、職員寮の黒い影。その奥に、焼却棟の煙突が立っている。……ここからは、出られない。'));
    const tc=c.g(-2.2,0,3.4,0);/* plant */c.add(C(.16,.12,.36,16),M({color:'#5a4a3e'}),0,.18,0,{to:tc});c.add(C(.01,.01,.6,5),M({color:'#2a2018'}),0,.6,0,{to:tc,rz:.3});
    debris(c,-2.6,2.6,1.5,5,20)}};
LOC[0].cafe={type:'room',name:'職員食堂',W:5.6,D:5,H:2.9,back:'lobby',
  build(c,f){const m=mk(c);shell(c,5.6,5,2.9,{key:'cafe',pb:[3.6],wall:{upper:'#c4bba6',lower:'#7a6a58'}});lamp(c,-1.2,2.9,2.4,{shadow:1});lamp(c,1.3,2.9,2.4,{flick:.2});
    const mb=wallPic(c,TX('menu'+c.L,()=>{const[cc,x]=cv(400,300);x.fillStyle='#1d2a24';x.fillRect(0,0,400,300);grain(x,400,300,8,3,.4);x.fillStyle='rgba(225,222,212,.85)';x.font=`600 30px ${HAND}`;x.fillText('4/14（月）',110,70);x.font=`600 26px ${HAND}`;x.fillText('日替わり',140,130);x.fillText('煮込みハンバーグ',90,180);x.font=`20px ${HAND}`;x.fillText('小鉢・味噌汁つき',120,230);sootLayer(x,400,300,.4,.6,[],150);return cc}),1.0,.75,-1.2,1.65,.015,0,{frame:m.wood});
    c.hs(mb,'menu','黒板',()=>say('黒板のメニュー。「4/14（月）　日替わり　煮込みハンバーグ」。チョークの字だけが、きれいに残っている。'));
    const hatch=c.g(1.4,0,.02,0);serveHatch(c,hatch);
    c.hs(hatch,'ctr','配膳口',()=>say('配膳口の奥は真っ暗だ。冷蔵庫の扉が、開いたままになっている。'));
    [[-1.2,2.2],[1.2,2.6],[-1.0,3.9]].forEach(([x0,z0],i)=>{const t=table(c,x0,z0,0,{w:1.4,d:.75});chair(c,x0-.35,z0+.55,PI);chair(c,x0+.35,z0-.55,0);if(i===1)chair(c,x0+.6,z0+.7,.8,{fallen:1});
      const tr=c.g(x0+.1,.74,z0,0);c.add(B(.36,.015,.26),M({color:'#8a7f6a',roughness:.5}),0,.008,0,{to:tr});c.add(C(.06,.05,.05,16),M({color:'#d6d0c2'}),-.08,.035,0,{to:tr});
      c.hs(t,'tbl'+i,'テーブル',()=>say(['焦げたトレーが、食べかけのまま残っている。','椅子が、慌てて引いたように倒れている。','湯呑みが二つ。片方には、まだ何かが入っていた跡がある。'][i]))});
    const tk=c.g(2.6,0,1.0,RW);ticketMachine(c,tk);
    c.hs(tk,'ticket','食券機',()=>say('食券機。「煮込みハンバーグ」のボタンに、手書きで「本日」と貼り紙がしてある。'));
    const win=c.g(2.79,1.7,3.6,RW);c.add(PL(1.0,.8),M({map:TX('night',nightTex),emissive:new THREE.Color('#fff'),emissiveMap:TX('night',nightTex),emissiveIntensity:.35}),0,0,0,{to:win,cast:false});c.add(B(.06,.85,.08),m.dsteel,0,0,.03,{to:win});
    c.hs(win,'win','窓',()=>say('窓の外に、焼却棟の煙突が見える。窓は鉄格子で、開かない。'));
    debris(c,-2.4,2.4,1,4.8,16)}};
LOC[0].office={type:'room',name:'事務室',W:4.8,D:4.4,H:2.7,back:'lobby',
  build(c,f){const m=mk(c);shell(c,4.8,4.4,2.7,{key:'office',pb:[2.8]});lamp(c,-.8,2.7,2.0,{shadow:1});lamp(c,1.2,2.7,2.0,{on:false});
    [[-1.4,1.4],[0,1.4],[-1.4,2.8],[0,2.8]].forEach(([x0,z0],i)=>{desk(c,x0,z0,PI,{w:1.2});chair(c,x0+.2,z0-.55,.2*i);if(i%2)crt(c,x0+.3,.74,z0+.1,PI,{})});
    for(let i=0;i<5;i++)c.add(PL(.21,.29),M({map:TX('paperfloor',floorPaperTex),roughness:.85}),rr(-2,.6),.757,rr(1.2,3),{rx:-LW,rz:rr(0,3),cast:false});
    /* time cards */
    const tcr=c.g(2.39,1.4,1.3,RW);c.add(B(.6,.8,.06),m.dsteel,0,0,.03,{to:tcr});for(let r=0;r<6;r++)for(let k=0;k<3;k++)c.add(B(.14,.05,.012),M({color:'#e4dccb'}),-.18+k*.18,.3-r*.12,.07,{to:tcr,cast:false});
    c.add(B(.3,.25,.25),M({color:'#5a5c58',metalness:.3}),0,-.6,.12,{to:tcr});
    c.hs(tcr,'timecard','タイムカード',()=>showNote('タイムカード（4月）',['どのカードも、14日の「出勤」まではきちんと打刻されている。','「退勤」の欄は、全員ぶん空いている。','B区画の被験者用のカードは、ここにはない。']),{box:1});
    /* wastebasket: the order drafts */
    const wb=c.g(1.6,0,.55,0);c.add(C(.17,.14,.35,18,1,true),M({color:'#4a4945',metalness:.4,roughness:.5,side:THREE.DoubleSide}),0,.175,0,{to:wb});
    for(let i=0;i<4;i++)c.add(new THREE.IcosahedronGeometry(.07,0),M({color:'#d8d0bc',roughness:.9}),rr(-.08,.08),.3+rr(0,.08),rr(-.08,.08),{to:wb});
    c.hs(wb,'drafts','ゴミ箱の紙',()=>showNote('丸められた書き損じ（複数）',['一枚目：「<span class="hf-0001">第一収容区画を含む全区画の、焼却処置を命ずる</span>」――上から線で消されている。','二枚目：「<span class="hf-0001">処置の前に、全職員の退避を確認してから</span>」――「全職員」に二重線。','三枚目：「<span class="hf-0001">中止を</span>」とだけ書かれて、握りつぶされている。','四枚目：清書。署名欄だけが、空白のまま。','どれも、角ばった右上がりの字。'],true),{box:1});
    shelfUnit(c,-2.0,.25,0,{w:.8});cabinet(c,-.9,.35,0,{h:1.3});cabinet(c,-.4,.35,0,{h:1.3,open:1});c.solid(boxStack(c,1.85,.42,.2,{n:3,open:1}),.05);
    const ph=c.g(.95,.74,1.4,0);c.add(B(.2,.08,.22),M({color:'#d8d2c2'}),0,.04,0,{to:ph});
    const mn=c.add(PL(.22,.3),M({map:TX('minutes',()=>docTex('運営会議　記録（写し）',['1997年3月　第4回','出席：アルビテル　クラトル','　　　スクルタトル　マギステル','　　　■■■','議題：B区画の安定化処置','決：継続（4対1）'],{w:300,h:410,fs:15}))}),-1.2,.757,1.25,{rx:-LW,rz:-.2,cast:false});
    c.hs(mn,'minutes','会議の記録',()=>showNote('運営会議　記録（写し）',['1997年3月　第4回運営会議','出席：アルビテル（調停）、クラトル（管理）、スクルタトル（研究）、マギステル（指導）、■■■（名前のところが焼けて読めない）','議題：B区画における安定化処置の継続について','スクルタトル：処置による抑制の効果は、現時点で代わる手段がない。','■■■：「処置」と書くのをやめてほしい。あれは人だ。','マギステル：言葉の問題ではない。続けなければ、外に出る。','アルビテル：両論を併記したうえで、決を採る。','決：継続（賛成4、反対1）','クラトル：本件の記録は管理課で保管し、閲覧を制限する。','（末尾に、別の筆跡で）<span class="hf-keep">反対者の発言は、正本から削ること。</span>']));
    const fb=wallPic(c,TX('founders'+c.L,foundersTex),.46,.66,.25,1.75,.012,0,{frame:true});
    c.hs(fb,'founders','運営の名札',()=>picOv('運営の名札',TX('founders'+c.L,foundersTex).image,'木の額に、真鍮の札が彫り込みで並んでいる。いちばん上の「所長」の札だけ、煤で真っ黒。「ラオル」の札は新しく、あとから足されたらしい。いちばん下の一枚は、名前のところが刃物で削り取られている。'));
    clock(c,1.2,2.2,.01,0,4,52);debris(c,-2.2,2.2,1,4,12)}};
