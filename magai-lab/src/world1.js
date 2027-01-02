/* ═════════════════════════ LOCATIONS — 第二層　灰 ═════════════════════════ */
/* the torch: found in the second isolation room (or the third, if it was missed) and kept from then on */
ICO.light=`<svg viewBox="0 0 40 40"><g transform="rotate(-35 20 20)"><rect x="9" y="16" width="17" height="8" rx="1.5" fill="#2f2c28"/><rect x="11" y="17.2" width="13" height="1.2" fill="#55504a"/><path d="M26 14 L33 12 L33 28 L26 26 Z" fill="#8c8a84"/><rect x="33" y="12" width="2" height="16" fill="#e8e0b8"/><rect x="15" y="22.5" width="4" height="2" fill="#a3402a"/></g></svg>`;
ITEMS.light={name:'懐中電灯',desc:'懐中電灯：誰かの私物らしい。持ち手に「ヤ」とだけ彫ってある。Fキーで点けたり消したりできる。'};
function torch(c,x0,z0,ry){const g=c.g(x0,.03,z0,ry);c.add(C(.024,.024,.17,12),M({color:'#2f2c28'}),0,0,0,{to:g,rz:Math.PI/2});c.add(C(.038,.026,.06,14),M({color:'#8c8a84',metalness:.6}),.11,0,0,{to:g,rz:Math.PI/2});
  c.add(new THREE.CircleGeometry(.035,14),new THREE.MeshBasicMaterial({color:'#d8d0a8'}),.141,0,0,{to:g,ry:Math.PI/2});c.contact(.35,.18,x0,z0,.6);
  c.glow(g);c.hs(g,'light','懐中電灯',()=>{give('light','懐中電灯を拾った。電池はまだ生きている。（Fキーで点け消し）');E.flashOff=false;render()},{box:[.3,.12,.16,x0,.05,z0]});return g}
LOC[1].cell2={type:'room',name:'隔離室',W:3.6,D:4.2,H:2.6,
  build(c,f){const m=mk(c);shell(c,3.6,4.2,2.6,{key:'cell',pb:[2.4],pl:[1.6]});lamp(c,0,2.6,1.9,{shadow:1});
    wallText(c,'マタ　キタノ',-.35,1.45,.012,0,.42,{col:'#1b1a18',fs:72});wallText(c,'1',-1.3,.9,.012,0,.5,{col:'#3a3936',a:.4,fs:110,font:SANS,wt:800});
    rubble(c,-1.3,.5,{r:.5,n:10,s:.8});
    const d=door(c,.75,0,0,{label:'B-3',open:.9,wired:1});c.hs(d,'door','扉',()=>{sfx.door();go('hall2','cell2')});
    const ex=door(c,-1.8,2.75,LW,{kind:'brick'});c.hs(ex,'exit','塗り固められた扉',()=>say('非常口があった場所は、塗り固められている。'));
    bed(c,1.28,2.6,0,{blanket:1});
    const mb=c.g(1.25,.56,2.3,-.3);c.add(B(.2,.11,.14),m.wood,0,.055,0,{to:mb});c.add(B(.21,.03,.15),M({color:'#5e4231',roughness:.6}),0,.12,-.02,{to:mb,rx:-.5});c.add(C(.006,.006,.06,6),m.chrome,.12,.06,0,{rz:LW,to:mb});
    c.hs(mb,'mbox','オルゴール',()=>musicOv(),{box:1});if(!has('light'))torch(c,.55,1.5,.7);
    c.hs(c.paper(-.2,2.3,.4),'r4','床の紙',()=>readDoc('r4'));
    debris(c,-1.6,1.6,1,4,10)}};

LOC[1].hall2={type:'hall',name:'廊下',W:2.4,H:2.6,z0:1,z1:-26,
  entries:{start:{z:-1.4,yaw:0},cell2:{z:-2,x:-.45,yaw:-.5},observe:{z:-6,x:.45,yaw:.5},specimen:{z:-10,x:-.45,yaw:-.5},eternal:{z:-14,x:.45,yaw:.5},furnace:{z:-24.8,yaw:PI}},
  enter(){const f=S.flags;f.chasing=0;if(has('handle')&&!f.chaseDone)later(startChase,1100)},
  build(c,f){const m=mk(c);hall(c,2.4,2.6,1,-26,{key:'h2'});
    const dc=door(c,-1.2,-2,LW,{label:'隔離室',open:.9,wired:1});c.hs(dc,'dcell','隔離室',f=>tryDoor(f,1,'cell2'));
    const dob=door(c,1.2,-6,RW,{label:'観測室',lc:['#3a3a44','#e8e4da'],window:false});c.hs(dob,'dobs','観測室',f=>tryDoor(f,1,'observe'));
    const dsp=door(c,-1.2,-10,LW,{label:'標本室',col:'#5a6058'});c.hs(dsp,'dspec','標本室',f=>tryDoor(f,1,'specimen'));
    const dst=door(c,1.2,-14,RW,{label:'非常階段',exit:1,lc:['#1f6a3e','#eef6ec'],col:'#5a6478'});c.hs(dst,'dstair','非常階段',f=>tryDoor(f,1,'eternal'));
    const dfu=door(c,0,-26,0,{label:'焼却室',w:1.2,col:'#4a4a46',window:false});c.hs(dfu,'dfur','焼却室',f=>tryDoor(f,1,'furnace'));
    const lk=c.solid(locker(c,-1.2+.26,-12.5,LW,{}));const lk2=c.solid(locker(c,-1.2+.26,-13.0,LW,{card:'予備'}));
    const lkAct=f=>{if(f.chasing){enterLocker();return}if(f.chaseDone){say('……もう、足音は聞こえない。');return}say('人ひとりが入れそうなロッカー。扉の隙間から、外の様子が見えそうだ。')};
    c.hs(lk,'locker','ロッカー',lkAct,{range:3.2,box:1});c.hs(lk2,'locker2','ロッカー',lkAct,{range:3.2,box:1});
    wallText(c,'ウタヲ　オボエテ',1.19,1.5,-8,RW,.36,{col:'#141312',fs:64});wallText(c,'4',1.19,.9,-8.9,RW,.6,{col:'#3a3936',a:.45,fs:110,font:SANS,wt:800});
    /* the faceless rabbit: from the way you come, a round white thing with two ears; the rest of it lies behind, and a neck stands up at the back */
    const rb=c.billboard('n9',-.6,0,-16.6,1.55,{glow:'#2e2e2e',nk:3.2});rb.rotation.y=PI/2;c.contact(.6,.45,-.6,-16.6,.8);c.block(-1.2,-16.95,-.3,-16.25);
    c.hs(rb,'rabbit','白いもの',f=>{if(blocked(f))return;f.rab=(f.rab||0)+1;if(f.rab===1){sfx.scrape();seen('n9');say('白くて丸いものが、壁際にうずくまっている。うさぎの耳のようなものが、二つ。……その後ろから、長い首が立ち上がっている。動かない。触らずに、横を通り過ぎよう。')}else die('rabbit')});
    if(f.tagDrop&&!f.gotTag){const t=c.add(B(.09,.004,.06),M({map:TX('tagT',()=>{const[cc,x]=cv(180,120);x.fillStyle='#d9d2c4';x.fillRect(0,0,180,120);x.fillStyle='#2a1d16';x.fillRect(20,30,70,10);x.fillRect(20,55,110,10);x.fillRect(20,80,50,10);burnEdge(x,180,120,.8);return cc})}),.0,.004,-12.2,{ry:.4,cast:false});
      c.glow(t);c.hs(t,'tag','落ちている職員証',f=>{f.gotTag=1;render();give('tag','焦げた職員証を拾った。名前も顔写真も、焼けて読めない。')})}
    debris(c,-1,1,-25,0,22);for(let i=0;i<6;i++)c.paper(rr(-.9,.9),rr(-25,-1),rr(0,3));
    if(f.chasing)chaserMesh(c);else wander(c,f,-25,-21)},
  tick(dt,P,f){chaseTick(dt,P,f)}};
LOC[1].observe=obsRoom(1);

const JR={i:-1,t:0};
LOC[1].specimen={type:'room',name:'標本室',W:4.4,D:4,H:2.6,back:'hall2',view:{ly:1.1,gy:.6},
  enter(){S.flags.seq=[];jarForms().forEach(seen)},
  build(c,f){const m=mk(c);shell(c,4.4,4,2.6,{key:'spec',wall:{tile:1.1,lower:'#9aa49e'},pb:[]});lamp(c,0,2.6,1.6,{shadow:1});
    wallText(c,'シズカニ',0,2.1,.012,0,.32,{col:'#262522',a:.6,fs:64});
    const ct=c.g(0,0,.4,0);specimenBench(c,ct);c.contact(4,1,0,.4,.85);
    const forms=jarForms();const jars=[];
    for(let i=0;i<5;i++){if(i===2&&f.specDone){for(let k=0;k<6;k++)c.add(B(rr(.04,.1),.005,rr(.03,.08)),new THREE.MeshStandardMaterial({color:'#9bb3aa',transparent:true,opacity:.4,roughness:.05}),rr(-.3,.3),.89,.4+rr(-.15,.15),{ry:rr(0,3),cast:false});jars.push(null);continue}
      const j=jarMesh(c,-1.2+i*.6,.885,.4,forms[i],{h:.55,r:.14,level:.88-i*.12,i});jars.push(j);c.hs(j,'j'+i,'標本瓶',f=>jarPlay(i,f))}
    c.anim((dt,t)=>{jars.forEach((j,i)=>{if(!j)return;const b=j.userData.mini;if(!b)return;const u=b.userData,since=JR.i===i?t-JR.t:9;
      /* drifting: slow bob and a lazy roll */
      const ph=u.ph+i*1.3;b.position.y=u.y0+Math.sin(t*.9+ph)*.02;b.position.x=Math.sin(t*.55+ph*2)*.012;b.rotation.y=Math.sin(t*.4+ph)*.5;b.rotation.z=Math.sin(t*.7+ph)*.1;
      /* struck: a start, a jerk, and the mouth opening wide while it groans */
      if(since<1.6){const jk=Math.max(0,1-since/.25);b.position.x+=Math.sin(since*70)*.008*jk;b.position.y+=.015*jk;const sc=1+.1*Math.max(0,1-since/.35);b.scale.set(sc,sc*.92,sc)}else b.scale.set(1,1,1);
      const mu=b.userData.mouthU;if(mu){const op=since<1.6?Math.min(1,since/.12)*Math.max(0,1-Math.max(0,since-1.0)/.6):0;mu.value=1+1.05*op}});return true});
    if(f.specDone){c.add(new THREE.CircleGeometry(.5,24),M({color:'#3a4030',roughness:.15,transparent:true,opacity:.7}),0,.008,1.3,{rx:-LW,cast:false});
      if(!f.gotHandle){const h=c.g(.1,.02,1.25,.7);c.add(B(.03,.03,.24),MAT.dsteel,0,0,0,{to:h});c.add(B(.12,.035,.04),MAT.dsteel,0,0,.12,{to:h});c.glow(h);c.hs(h,'handle','炉の取っ手',f=>{f.gotHandle=1;render();give('handle','割れた瓶の中から、金属の取っ手を拾い上げた。')})}
      c.hs(c.paper(-.7,1.6,.9,{y:.009}),'r5','濡れた紙',()=>readDoc('r5'))}
    oldJars(c,-1.05,1.66,.02,['worm','teeth','hair','hand']);oldJars(c,1.1,1.66,.02,['eye','dry','hand','worm']);shelfUnit(c,-1.85,2.2,LW,{w:.9});cabinet(c,1.9,2.6,RW);debris(c,-2,2,1,3.8,8)}};

/* the stairwell that keeps going down */
const LAND=k=>-3-5*(k-1);
LOC[1].eternal={type:'hall',name:'非常階段……？',W:1.8,H:2.6,z0:1,z1:-36,fogD:.1,
  entries:{hall2:{z:.2,yaw:0}},enter(){S.flags.step=0},
  build(c,f){const m=mk(c);hall(c,1.8,2.6,1,-36,{key:'et',wall:{band:0,upper:'#8a8680'}});
    const dr=door(c,0,1,PI,{label:'B2',exit:1,col:'#5a6478'});dr.visible=(f.step||0)<5;c.hs(dr,'dback','扉（廊下へ）',f=>{if((f.step||0)>=5){say('振り返っても、扉が見えない。');return}sfx.door();go('hall2','eternal')});E.loc._door=dr;
    for(let k=1;k<=7;k++){const z=LAND(k);wallPic(c,TX('land'+k,()=>plate('B'+(k+2),{w:200,h:120,fs:64,bg:'#d9d2c4',fg:'#2a2622',soot:.5})),.36,.22,-.89,1.7,z,LW);
      c.add(B(1.8,.02,.6),M({color:'#5a5650',roughness:.8}),0,.01,z+.3,{cast:false})}
    c.add(C(.02,.02,37,6),MAT.dsteel,.85,.9,-17.5,{rx:LW,cast:false});c.block(.72,-36,.95,1);
    wallText(c,'四つ目の踊り場で　止まれ',-.89,1.35,-.6,LW,.26,{col:'#e6e2da',a:.8,fs:56});
    if(!f.gotR6){const p=c.paper(.1,LAND(4)-.4,.5);c.hs(p,'r6','床の紙',f=>{readDoc('r6')})}
    const nk=c.billboard('n24',.1,0,-35,2.3,{glow:'#202020',nk:9});nk.visible=false;E.loc._nk=nk},
  tick(dt,P,f){let k=0;for(let i=1;i<=7;i++)if(P.z<LAND(i))k=i;let st=f.step||0;
    if(st>=5&&P.z>LAND(5)+1.2){f.step=st=4;perilOff('eternal');if(E.loc._door)E.loc._door.visible=true;if(E.loc._nk)E.loc._nk.visible=false;say('息づかいが、遠ざかった。……上に、扉が見える。')}
    if(st>=5)peril('eternal',{is:'下で、何かが口を開けている',act:'来た道を戻る',v:clamp((P.z-LAND(7))/(LAND(5)-LAND(7)),0,1),dir:Math.cos(P.yaw)<0?'back':''});
    if(k>st){f.step=k;sfx.step();if(k>=5)seen('n24');if(k>=7){die('eternal');return}
      say({1:'足音が、やけに響く。',2:'踊り場の数字が、ひとつ増えた。',3:'空気が冷たくなってきた。',4:'床に、紙が落ちている。',5:'うしろで、扉の閉まる音がした。',6:'暗闇の奥で、何かが口を開けている。'}[k]);
      if(k>=5&&E.loc._door)E.loc._door.visible=false;if(k>=6&&E.loc._nk){E.loc._nk.visible=true;E.loc._nk.position.z=P.z-6}}
    if(E.sc&&E.sc.fog)E.sc.fog.density=.1+(f.step||0)*.022}};

LOC[1].furnace={type:'room',name:'焼却室　搬送口',W:4.8,D:4.2,H:2.8,back:'hall2',view:{ly:1.2},
  build(c,f){const m=mk(c);shell(c,4.8,4.2,2.8,{key:'fur',wall:{band:0,upper:'#86827a'},pb:[]});lamp(c,0,2.8,1.8,{shadow:1,i:1.3});
    wallText(c,'ここから　下へ',0,2.35,.012,0,.3,{col:'#262522',a:.7,fs:60});
    const fu=c.g(0,0,.05,0);furnaceBody(c,fu);
    const hp=c.g(.42,.95,.95,0,fu);hp.rotation.y=f.furOpen?1.95:0;/* outwards */furnaceDoor(c,hp,has('handle')||f.furOpen);
    if(f.furOpen){c.add(new THREE.CircleGeometry(.39,32),new THREE.MeshBasicMaterial({map:signT('furin',80,80,(x,w,h)=>{x.fillStyle='#1c0a04';x.fillRect(0,0,w,h);for(let r=0;r<9;r++)for(let k=-1;k<6;k++){x.fillStyle=`rgb(${70+rnd()*60|0},${20+rnd()*20|0},8)`;x.fillRect(k*16+(r%2)*8+1,r*9+1,14,7)}const g=x.createRadialGradient(40,70,4,40,56,52);g.addColorStop(0,'rgba(255,190,90,.95)');g.addColorStop(.45,'rgba(220,90,20,.55)');g.addColorStop(1,'rgba(20,4,0,.75)');x.fillStyle=g;x.fillRect(0,0,w,h)}),color:'#b8b0a8'}),0,.95,.911,{to:fu,cast:false});{const fm=new THREE.MeshBasicMaterial({map:fireTex(),transparent:true,alphaTest:.4,color:'#c8b8a8'});c.add(PL(.56,.5),fm,0,.89,.914,{to:fu,cast:false});let k=0;c.anim(dt=>{k+=dt;if(k>.07){k=0;fireStep()}return true})}const pl=new THREE.PointLight('#ff7a2a',1.4,4,2);pl.position.set(0,.95,1.4);c.sc.add(pl);c.anim((dt,t)=>{pl.intensity=1.2+Math.sin(t*7)*.25+Math.sin(t*13)*.1;return true})}
    c.hs(fu,'hatch','焼却炉',f=>{if(f.furOpen){choice('炉の中は、不思議と温かそうに見える。<br>中に入れば、きっと――',[['中に入る',()=>{sfx.fire();die('furnace')}],['やめる']]);return}
      if(has('handle')){f.furOpen=1;sfx.grind();render();say('取っ手をはめて回すと、重い扉が開いた。');return}sayLocked('取っ手が外されていて、開けられない。')});
    const cp=c.g(-2.39,1.3,1.2,LW);c.add(B(.55,.45,.12),M({color:'#5a5c58',metalness:.4,roughness:.5}),0,0,.06,{to:cp});c.add(PL(.4,.24),M({color:'#0b0905',emissive:new THREE.Color('#ff8a2a'),emissiveIntensity:.25}),0,.04,.121,{to:cp,cast:false});
    c.hs(cp,'ctrl','焼却装置の制御盤',()=>termNote('INCINERATION CONTROL',['B BLOCK / FURNACE No.2','――――','1997/04/14  04:52','SEQUENCE : ALL ZONES','AUTH CODE : ▒▒▒1','STATUS : EXECUTED','――――','（承認番号は焼けて、最後の一桁しか読めない）']));
    const ev=door(c,2.39,1.4,RW,{kind:'elev',w:1.3,h:2.2,label:'搬送口'});c.hs(ev,'cargo','搬送用エレベーター',()=>sayLocked('搬送用のエレベーター。呼び出しボタンを押しても、何も起きない。'));
    const cb=c.g(2.39,1.4,2.7,RW);c.add(B(.24,.32,.02),m.wood,0,0,.01,{to:cb});c.add(PL(.22,.28),M({map:TX('manifest',()=>docTex('TRANSFER MANIFEST',['A-011  ……  ✓','B-004  ……  ✓','C-019  ……  ✓','D-002-SC  ……  ✕'],{w:300,h:400,fs:16,font:MONO}))}),0,0,.022,{to:cb,cast:false});
    c.hs(cb,'manifest','移送記録',()=>termNote('TRANSFER MANIFEST',['DATE : 1997/04/14  02:10','DESTINATION : ████████','――――','A-011 ……… TRANSFERRED','B-004 ……… TRANSFERRED','C-019 ……… TRANSFERRED','C-022 ……… TRANSFERRED','（以下、十数件　すべて TRANSFERRED）','D-002-SC … NOT TRANSFERABLE','――――','HUMAN SUBJECTS (B BLOCK) : ―','LIFT LOAD : +17 KG（積荷の合計と合わない。確認は不要、とのこと）','STAFF : RAOUL ……… BURNS / EVACUATED SEPARATELY','（その行の横に、角ばった右上がりの字で）<span class="hf-0001">遅かった。私が。</span>']));
    const tags=c.g(1.6,0,3.0,0);for(let i=0;i<14;i++)c.add(B(.08,.003,.05),M({color:rnd()<.5?'#d8c9a0':'#c9b88a'}),rr(-.3,.3),.003+i*.0006,rr(-.2,.2),{to:tags,ry:rr(0,3),cast:false});
    c.hs(tags,'tags','札の束',()=>say('針金で束ねられた札が、床に散らばっている。どれにも同じ判が押してある。「移送済」。'),{box:1});
    debris(c,-2.2,2.2,1,4,12)}};

/* ═════════════════════════ LOCATIONS — 第三層　炭 ═════════════════════════ */
LOC[2].cell3={type:'room',name:'隔離室',W:3.6,D:4.2,H:2.6,
  build(c,f){const m=mk(c);shell(c,3.6,4.2,2.6,{key:'cell',pb:[2.4,.6],pl:[1.6],wall:{upper:'#7a6b60',lower:'#4c443e',soot:.62}});lamp(c,.75,2.5,2.1,{shadow:1,i:1.9,hang:.32,flick:.1});cellRuin(c,3.6,4.2,2.6);
    wallText(c,'|||'.slice(0,Math.min(3,S.deaths+1)),-1.0,1.5,.012,0,.6,{col:'#8a2418',a:.75,fs:110,font:SANS,wt:800});
    const d=door(c,.75,0,0,{open:.9,wired:1});c.hs(d,'door','扉',()=>{sfx.door();go('hall3','cell3')});
    const bd=bed(c,1.18,2.75,.42,{burnt:1});c.hs(bd,'bed','寝台',()=>say('寝台は炭になっている。触れると崩れそうだ。'),{box:1});
    c.hs(c.paper(-.2,2.3,.4),'r7','床の紙',()=>readDoc('r7'));if(!has('light'))torch(c,.5,1.6,.4);debris(c,-1.6,1.6,1,4,14)}};
LOC[2].hall3={type:'hall',name:'廊下',W:2.4,H:2.6,z0:1,z1:-24,
  entries:{start:{z:-2.4,yaw:0},cell3:{z:-3,x:-.45,yaw:-.5},b3:{z:-22.8,yaw:PI}},
  build(c,f){const m=mk(c);hall(c,2.4,2.6,1,-24,{key:'h3',dead:[1,3],wall:{upper:'#64574e',lower:'#403833',soot:.72}});E.lamps.forEach(l=>{l.base*=1.15});
    bulkhead(c,1.18,1.92,-4.4,RW);bulkhead(c,-1.18,1.92,-7.6,LW,{flick:.16});bulkhead(c,1.18,1.92,-12.9,RW);bulkhead(c,-1.18,1.92,-20.2,LW);fallenDuct(c,-.55,-13.6,2.6);
    const dc=door(c,-1.2,-3,LW,{label:'隔離室',open:.9,lc:['#3a2220','#a8908a']});c.hs(dc,'dcell','隔離室',()=>{sfx.door();go('cell3')});
    [[1,-6,'B-2'],[-1,-10,'B-5'],[1,-15,'B-6']].forEach(([s,z,l])=>{const d=door(c,s*1.2,z,s<0?LW:RW,{label:l,lc:['#3a2220','#a8908a']});c.hs(d,'d'+l,l,()=>sayLocked('扉は、熱で枠ごと歪んでいる。'))});
    const ev=door(c,0,-24,0,{kind:'elev',w:1.3,h:2.2,power:1,card:1,label:'搬送用'});c.hs(ev,'cargo','搬送用エレベーター（下へ）',()=>{sfx.elev();go('b3','hall3')});
    const hg=c.billboard('n18',.35,2.62,-12,2.05,{top:1,glow:'#2a2a2a',face:1,nk:4.5});
    c.hs(hg,'hang','天井から垂れ下がるもの',f=>{f.eyeN=(f.eyeN||0)+1;seen('n18');if(f.eyeN>=2){die('eye');return}sfx.creak();say('天井から、白いものが垂れ下がっている。……先端に、目がある。触れてはいけない。')},{range:4});
    c.anim((dt,t)=>{hg.rotation.z=Math.sin(t*.8)*.03;return false});
    debris(c,-1,1,-23,0,26);wander(c,f,-23,-18)}};

/* B3: the observation gallery around the shaft */
/* the first containment block, seen through the gallery windows: a hall so big that what lies on its floor fills it.
   セツ lies there, enormous, the whole body in view from the window; the light from below comes off its skin */
function shaftBack(c,x0,z0,z1){const zc=(z0+z1)/2,DEP=58,FAR=96,HW=70;
  const wall=M({map:TX('shaftw',shaftTex,{rep:[8,4]}),roughness:.95});
  c.add(PL(2*HW,DEP+30),wall,x0-FAR,-DEP/2+8,zc,{ry:LW,cast:false});
  c.add(PL(FAR,DEP+30),wall,x0-FAR/2,-DEP/2+8,zc-HW,{cast:false});c.add(PL(FAR,DEP+30),wall,x0-FAR/2,-DEP/2+8,zc+HW,{ry:PI,cast:false});
  c.add(PL(2*HW,DEP+2),wall,x0-.05,-DEP/2-1,zc,{ry:LW,cast:false});/* the wall under the windows, going down */
  /* galleries along the walls at a few heights, and lamps, so the scale reads */
  const cw=MAT.dsteel;for(let i=0;i<3;i++){const y=-6-i*9;c.add(B(1.6,.1,2*HW),cw,x0-FAR+.8,y,zc,{cast:false});c.add(B(FAR,.1,1.6),cw,x0-FAR/2,y,zc-HW+.8,{cast:false});c.add(B(FAR,.1,1.6),cw,x0-FAR/2,y,zc+HW-.8,{cast:false});
    for(let k=0;k<6;k++){if(hash('gl'+i+k)%2)continue;const lz=zc-HW+10+k*22;c.add(B(.2,.1,.8),new THREE.MeshBasicMaterial({color:'#e8dcc4'}),x0-FAR+1.5,y-.15,lz,{cast:false})}}
  /* pipes and cables hanging into the hall */
  for(let i=0;i<9;i++){const x=x0-rr(10,FAR-6),z=zc+rr(-HW+6,HW-6),l=rr(10,28);c.add(C(.08,.08,l,6),M({color:'#161412'}),x,8-l/2,z,{cast:false})}
  const fl=c.add(PL(FAR,2*HW),M({map:TX('shaftfloor2',()=>{const[cc,x]=paintPanel(512,512,'#3a3330',{soot:.4,g:.7,clean:1,draw:(x,w,h)=>{x.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<=8;i++){x.fillRect(i*64-1,0,2,h);x.fillRect(0,i*64-1,w,2)}for(let i=0;i<30;i++){x.fillStyle=`rgba(0,0,0,${rr(.15,.4).toFixed(2)})`;blob(x,rnd()*w,rnd()*h,rr(8,30));x.fill()}}});return cc},{rep:[4,6]})}),x0-FAR/2,-DEP,zc,{rx:-LW,cast:false});
  const SE=setsu3D(c,x0-46,-DEP,zc+4,LW+.15,74);
  /* one cold light from high above, falling on its back only; the floor and the low sides stay in the dark */
  const glow=new THREE.PointLight('#ff3a1c',.6,60,1.6);glow.position.set(x0-46,-DEP+4,zc);c.sc.add(glow);
  /* rows of floodlights high on the walls of the hall, every one turned on it */
  const tgt=new THREE.Object3D();tgt.position.set(x0-46,-DEP+4,zc+4);c.sc.add(tgt);const lampM=new THREE.MeshBasicMaterial({color:'#fff2dc',fog:false}),houseM=M({color:'#1e1c1a',metalness:.5});
  const fixtures=[];for(let k=0;k<7;k++)fixtures.push([x0-FAR+1.2,-14,zc-HW+14+k*(2*HW-28)/6]);for(let k=0;k<5;k++){fixtures.push([x0-FAR+12+k*(FAR-24)/4,-14,zc-HW+1.2]);fixtures.push([x0-FAR+12+k*(FAR-24)/4,-14,zc+HW-1.2])}
  fixtures.forEach(([fx,fy,fz],i)=>{const g=new THREE.Group();g.position.set(fx,fy,fz);c.sc.add(g);g.lookAt(tgt.position);const hs=new THREE.Mesh(B(3.2,1.8,1.4),houseM);hs.position.z=-.4;g.add(hs);const fc=new THREE.Mesh(PL(2.9,1.5),lampM);fc.position.z=.31;g.add(fc);c.glow(fc,{s:6,k:.7,col:'#ffe8c8'});
    c.add(B(.15,.15,1.6),houseM,fx+(fx<x0-FAR+2?-.4:0),fy+.6,fz+(fz<zc-HW+2?-.4:fz>zc+HW-2?.4:0),{cast:false});
    if(i%3===0){const sp=new THREE.SpotLight('#ffeedd',1.5,200,.2,.55,1);sp.position.set(fx,fy,fz);sp.target=tgt;c.sc.add(sp)}});
  /* eight great pillars holding up the roof, half lost in the dark */
  const pm=M({map:TX('pillar',()=>paintPanel(256,512,'#3a3632',{soot:.85,rust:10,scratch:14,draw:(x,w,h)=>{for(let r=0;r<h;r+=64){x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,r,w,4)}}})[0],{rep:[1,4]})});
  [[-12,-46],[-12,46],[-30,-62],[-30,62],[-64,-62],[-64,62],[-84,-34],[-84,34]].forEach(([dx,dz])=>{const p=c.add(B(4.5,DEP+40,4.5),pm,x0+dx,-DEP+(DEP+40)/2,zc+dz,{cast:false});c.add(B(6,1.2,6),MAT.dsteel,x0+dx,-DEP+.6,zc+dz,{cast:false})});
  c.anim((dt,t)=>{const ph=Math.sin(t*2*Math.PI/5.6);SE.g.scale.set(1+ph*.012,1+ph*.035,1+ph*.02);SE.tick(dt,false);glow.intensity=.5+ph*.2;return true})}
LOC[2].b3={type:'hall',name:'第一収容区画　観測回廊',W:2.6,H:2.6,z0:1,z1:-30,fogD:.009,far:260,
  tick(dt,P,f){if(f.sawSetsu||S.records.length<9||P.x>-.35)return;const cam=E.cam,fx=-Math.sin(cam.rotation.y);if(cam.rotation.x<-.12&&fx<-.45){f.sawSetsu=1;sfx.setsu();say('窓の向こうの、とてつもなく広い底に、白く巨大なものが横たわっている。……息をしている。息をするたびに、皮膚の下から小さなものが這い出してくる。',9000)}},
  entries:{hall3:{z:.2,yaw:0},mirror:{z:-6,x:.5,yaw:.5},archive:{z:-14,x:.5,yaw:.5},abyss:{z:-10,x:-.4,yaw:.9}},
  build(c,f){const m=mk(c);const open=S.records.length>=9;hall(c,2.6,2.6,1,-30,{key:'b3',ends:true});
    /* replace the left wall with the window band (glass + shutters) */
    c.sc.children.filter(o=>o.isMesh&&Math.abs(o.position.x+1.3)<.01&&o.geometry.parameters&&o.geometry.parameters.width===3).forEach(o=>{o.visible=false;o.userData.nohit=1});
    const lw=M({map:TX('b3low',()=>wallPaint(2,31,.9,{band:0,upper:'#3a3430'}),{}),roughness:.9});c.add(PL(31,.3),lw,-1.3,.15,-14.5,{ry:LW,cast:false});c.add(PL(31,.35),lw,-1.3,2.425,-14.5,{ry:LW,cast:false});
    c.add(B(.4,.06,31),M({color:'#24211e',roughness:.8}),-1.15,.31,-14.5,{cast:false});c.add(B(.04,.04,31),M({color:'#2a2622',metalness:.4}),-1.05,1.0,-14.5,{cast:false});c.add(B(.03,.03,31),M({color:'#2a2622',metalness:.4}),-1.05,.6,-14.5,{cast:false});c.block(-1.4,-31,-1.0,1);/* a tall window down to the knees, with a rail */
    const glass=new THREE.MeshStandardMaterial({color:'#20282a',transparent:true,opacity:.18,roughness:.05,metalness:.3,depthWrite:false});
    const shut=M({map:TX('b3shut',()=>{const[cc,x]=paintPanel(256,256,'#4a4844',{rust:14,soot:.8,draw:(x,w,h)=>{for(let r=0;r<h;r+=14){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,r,w,3)}}});return cc}),metalness:.45,roughness:.5});
    for(let z=-.5;z>-30;z-=3){const g=c.g(-1.3,0,z-1.5,LW);c.add(B(.08,2.0,.1),m.dsteel,-1.5,1.3,0,{to:g});const p=c.add(PL(2.9,2.0),glass,0,1.3,-.02,{to:g,cast:false});
      if(!open)c.add(PL(2.9,2.0),shut,0,1.3,.0,{to:g,cast:false});else c.add(B(2.9,.14,.08),shut,0,2.22,.0,{to:g});
      c.hs(g,'win'+z,'観測窓',()=>{if(!open){sfx.setsu();say('シャッターが下りている。下のほうから、規則正しい息づかいが上がってくる。');return}sfx.heart();S.flags.sawSetsu=1;say(['ガラスに手をついた。……下で、呼吸が一度だけ止まった。','あれが、ぜんぶ、生きている。','皮膚の穴から、また一つ、這い出してきた。'][(Math.random()*3)|0])},{range:3})}
    if(open)shaftBack(c,-1.3,1,-30);
    const ev=door(c,0,1,PI,{kind:'elev',w:1.3,h:2.2,power:1,card:1,label:'搬送用'});c.hs(ev,'cargo','搬送用エレベーター（上へ）',()=>{sfx.elev();go('hall3','b3')});
    const dm=door(c,1.3,-6,RW,{label:'視認試験室',lc:['#3a2220','#a8908a']});c.hs(dm,'dmir','視認試験室',()=>{sfx.door();go('mirror')});
    const da=door(c,1.3,-14,RW,{label:'記録端末室',lc:['#3a2220','#a8908a']});c.hs(da,'darc','記録端末室',()=>{sfx.door();go('archive')});
    /* the exit: nine sockets */
    const ex=c.g(0,0,-30,0);const n=S.records.length;c.add(B(2.1,2.5,.1),m.frame,0,1.25,.04,{to:ex});[-.5,.5].forEach(s=>c.add(B(.98,2.36,.06),M({color:'#1c1312',metalness:.4,roughness:.6}),s,1.2,.1,{to:ex}));
    c.add(B(.03,2.36,.07),new THREE.MeshBasicMaterial({color:'#ff3b1f'}),0,1.2,.12,{to:ex,cast:false});
    for(let k=0;k<9;k++){const on=k<n;c.add(new THREE.SphereGeometry(.045,12,8),on?new THREE.MeshBasicMaterial({color:'#ff7a2e'}):M({color:'#0a0606',roughness:.3}),-.28+(k%3)*.28,1.55-Math.floor(k/3)*.28,.15,{to:ex,cast:false})}
    if(n)(()=>{const pl=new THREE.PointLight('#ff5a2a',.25+n*.08,4,2);pl.position.set(0,1.4,-29);c.sc.add(pl)})();
    c.add(PL(.5,.16),M({map:TX('exitpl',exitPlTex),emissive:new THREE.Color('#fff'),emissiveMap:TX('exitpl',exitPlTex),emissiveIntensity:.6}),0,2.62,.13,{to:ex,cast:false});
    c.hs(ex,'exit','出口',f=>{const n=S.records.length;
      if(n<9){f.doorN=(f.doorN||0)+1;if(f.doorN>=4){die('door');return}sayLocked(f.doorN===3?'扉の隙間から、白いものがのぞいている。……これ以上は、まずい。':`扉には九つの窪みがある。灯っているのは ${n} つ。まだ、思い出していないことがある。`);return}
      if(!f.sawSetsu){say('扉は、まだ何かを待っているようだ。……窓の外を、見ていない。');return}
      sfx.sting2();choice('九つの灯りがそろうと、扉が問いかけてきた。<br>「あなたは、だれ？」',[['マガイラボの職員',()=>ending('loop')],['なにか',()=>die('nanika')],['わからない',()=>ending('true')]])});
    debris(c,-1,1.1,-29,0,20)}};
LOC[2].mirror={type:'room',name:'視認試験室',W:4,D:4,H:2.6,back:'b3',view:{ly:1.35},
  build(c,f){const m=mk(c);shell(c,4,4,2.6,{key:'mir',pb:[3.2]});lamp(c,0,2.6,2.0,{shadow:1,i:1.1});
    const mg=c.g(0,1.3,.02,0);c.add(B(1.6,1.9,.06),M({color:'#3a2418',roughness:.7}),0,0,.03,{to:mg});
    c.add(PL(1.44,1.74),M({color:'#0d1112',roughness:.04,metalness:.9}),0,0,.062,{to:mg,cast:false});
    const done=f.w0&&f.w1&&f.w2&&f.w3;
    if(done){const b=c.billboard('n14',.2,-.85,.07,1.2,{glow:'#404040',opacity:.85,nk:99});mg.add(b);b.position.set(.2,-.86,.065);b.scale.x=-1;
      wallPic(c,TX('mirtext',()=>{const[cc,x]=cv(640,110);x.translate(640,0);x.scale(-1,1);x.font=`64px ${HF.subj}`;x.fillStyle='#ff5a3a';x.textAlign='center';x.fillText('ウシロヲ　ミナイデ',320,78);return cc}),1.1,.19,0,1.95,.075,0,{alpha:1,emi:'#ff5a3a',ei:.5})}
    for(let i=0;i<4;i++){if(f['w'+i])continue;const s=c.add(PL(.72,.87),M({map:TX('mirsoot'+i,()=>{const[cc,x]=cv(128,160);x.fillStyle='rgba(20,15,12,.9)';x.fillRect(0,0,128,160);grain(x,128,160,4,4,.6);x.globalCompositeOperation='destination-out';x.imageSmoothingEnabled=true;x.globalAlpha=.55;x.drawImage(noise(6,8,true),-10,-10,148,180);x.globalAlpha=.3;x.drawImage(noise(12,15,true),-5,-5,138,170);return cc}),transparent:true,roughness:.9}),-.36+(i%2)*.72,.435-(i>>1)*.87,.07,{to:mg,cast:false});
      c.hs(s,'m'+i,'鏡の煤',f=>{f['w'+i]=1;sfx.wipe();render();if(f.w0&&f.w1&&f.w2&&f.w3){sfx.sting2();seen('n14');say('煤を拭い終えた。鏡に映っていたのは――')}else say('煤を拭った。')})}
    if(done){const p=c.add(PL(.16,.21),M({map:TX('paperfloor',floorPaperTex)}),.66,-.98,.09,{to:mg,rz:.2,cast:false});c.hs(p,'r8','鏡の縁の紙',()=>readDoc('r8'))}
    chair(c,0,2.6,PI);c.add(B(.8,.02,.5),M({color:'#2a1d18'}),0,.01,2.4,{cast:false});debris(c,-1.8,1.8,1,3.8,12)}};
LOC[2].archive={type:'room',name:'記録端末室',W:4.4,D:4,H:2.6,back:'b3',
  build(c,f){const m=mk(c);shell(c,4.4,4,2.6,{key:'arc',pb:[]});lamp(c,0,2.6,2.0,{shadow:1,i:.9,flick:.2});
    shelfUnit(c,-1.55,.25,0,{w:1.0});shelfUnit(c,1.55,.25,0,{w:1.0});
    const dk=desk(c,0,1.6,0,{w:1.4});const t=crt(c,0,.74,1.5,0,{on:'#ff8a2a'});const pl=new THREE.PointLight('#ff8a2a',.7,3,2);pl.position.set(0,1.0,2.0);c.sc.add(pl);
    c.hs(dk,'term','端末',()=>termOv());c.hs(t,'term2','端末',()=>termOv());chair(c,0,2.3,PI);
    const fl=c.g(-1.55,0,.25,0);c.hs(fl,'files','焼けた資料棚',()=>say('ほとんどの資料が、炭になっている。'),{box:[1.0,1.8,.4,-1.55,.9,.25]});
    debris(c,-2,2,1,3.8,14)}};

/* looking straight down the shaft */
const S2W=12;
LOC[2].abyss={type:'view',name:'第一収容区画',back:'b3',fov:44,far:200,
  enter(){S.flags.sawSetsu=1;sfx.setsu();say('手すりから身を乗り出す。ずっと、ずっと下の底に、白く長いものが横たわっている。……息をしている。息をするたびに、皮膚から小さなものが這い出してくる。',9000)},
  /* you lean over the sill of the observation window: the rail and the frame are in front of you, the shaft drops away below */
  place(cam,g){cam.up.set(0,1,0);cam.position.set(g.x*.35,.25-Math.max(0,g.y)*.2,S2W+.02-Math.max(0,g.y)*.2);cam.lookAt(g.x*9,-52-g.y*20,-S2W*.12+g.y*6)},
  build(c,f){const sc=c.sc;const D=52,S2=S2W;sc.fog=new THREE.Fog('#060202',18,96);const back=new THREE.PointLight('#c8a080',.9,4,2);back.position.set(0,.6,S2W+1.4);sc.add(back);/* the corridor light behind you falls on the sill */sc.background=new THREE.Color('#060202');
    const wall=M({map:TX('shaftw',shaftTex,{rep:[3,7]}),roughness:.95});
    [[0,-S2,0],[0,S2,PI],[-S2,0,LW],[S2,0,RW]].forEach(([x0,z0,ry])=>c.add(PL(2*S2,D),wall,x0,-D/2-1.1,z0,{ry,cast:false}));
    /* the window you are at: sill, rail, frame, and the wall above it */
    const ww=M({map:TX('b3up',()=>wallPaint(2,8,3,{band:0,upper:'#3a3430'}))});c.add(PL(2*S2,3),ww,0,3.1,S2,{ry:PI,cast:false});
    c.add(B(4.2,.12,.25),MAT.dsteel,0,-1.05,S2+.14,{cast:false});c.add(B(4.2,.05,.05),MAT.dsteel,0,-.35,S2+.05,{cast:false});[-1.2,0,1.2].forEach(x=>c.add(B(.04,.7,.04),MAT.dsteel,x,-.7,S2+.05,{cast:false}));
    [-2.05,2.05].forEach(x=>c.add(B(.14,3.2,.2),MAT.dsteel,x,.5,S2,{cast:false}));c.add(B(4.2,.14,.2),MAT.dsteel,0,2.05,S2,{cast:false});
    [-1,1].forEach(sx=>c.add(PL(S2-2.1,3.2),ww,sx*(S2+2.1)/2,.5,S2,{ry:PI,cast:false}));
    /* catwalk rings all the way down, each with a lamp or two, getting smaller and dimmer into the dark */
    const cw=M({color:'#2c2a27',metalness:.5,roughness:.6});
    for(let i=0;i<5;i++){const y=-6-i*8;/* no walkway on the near wall, under the window: it would hide the bottom */[[0,-S2+.7,0],[-S2+.7,0,LW],[S2-.7,0,RW]].forEach(([x0,z0,ry])=>{c.add(B(2*S2,.1,1.4),cw,x0,y,z0,{ry,cast:false});c.add(B(2*S2,.04,.04),cw,x0,y+.9,z0+(z0>0?-.65:z0<0?.65:0),{ry,cast:false})});
      for(let k=0;k<4;k++){if(hash('cwl'+i+k)%3)continue;const a=k*LW+.6;const lx=Math.cos(a)*(S2-1.2),lz=Math.sin(a)*(S2-1.2);c.add(B(.6,.08,.2),new THREE.MeshBasicMaterial({color:'#e0d6c4'}),lx,y-.12,lz,{cast:false});const pl=new THREE.PointLight('#e8dcc8',.8,12,2);pl.position.set(lx,y-.4,lz);sc.add(pl)}}
    /* cables hanging down the shaft */
    for(let i=0;i<7;i++){const x=rr(-S2+1,S2-1),z=rr(-S2+1,S2-1),l=rr(16,38);c.add(C(.03,.03,l,5),M({color:'#141210'}),x,-l/2,z,{cast:false})}
    const fl=M({map:TX('shaftfloor',()=>{const[cc,x]=paintPanel(512,512,'#36312e',{soot:0,g:.7,clean:1,draw:(x,w,h)=>{blot(x,w/2,h/2,w*.42,h*.42,'rgba(10,4,3,.6)');for(let i=0;i<40;i++){x.fillStyle=`rgba(0,0,0,${rr(.15,.4).toFixed(2)})`;blob(x,rnd()*w,rnd()*h,rr(5,26));x.fill()}x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<=4;i++){x.fillRect(i*128-1,0,2,h);x.fillRect(0,i*128-1,w,2)}}});return cc}),roughness:.85});
    c.add(PL(2*S2,2*S2),fl,0,-D,0,{rx:-LW,cast:false});
    const red=new THREE.PointLight('#ff5a3a',4,60,1.1);red.position.set(0,-D+22,2);sc.add(red);sc.add(new THREE.HemisphereLight('#4a4442','#0a0404',.25));
    /* セツ, lying on the floor at the bottom */
    const SE=setsu3D(c,0,-D,-1,.12,22.5);
    /* dust drifting down the shaft */
    const N=260,dp=new Float32Array(N*3);for(let i=0;i<N;i++){dp[i*3]=rr(-S2,S2);dp[i*3+1]=rr(-D,2);dp[i*3+2]=rr(-S2,S2)}const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
    const dust=new THREE.Points(dg,new THREE.PointsMaterial({color:'#b8a89a',size:.06,transparent:true,opacity:.5,depthWrite:false}));sc.add(dust);
    const glass={};
    c.hs(c.add(B(4.2,.3,.6),new THREE.MeshBasicMaterial({visible:false}),0,-.9,S2+.1),'glass','手すり',f=>{f.hold=E.t;sfx.heart();say('手すりを強く握った。……下で、呼吸が一度だけ止まった。')});
    c.anim((dt,t)=>{for(let i=0;i<N;i++){dp[i*3+1]-=dt*.6;if(dp[i*3+1]<-D)dp[i*3+1]=2}dg.attributes.position.needsUpdate=true;const hold=f.hold&&t-f.hold<2.6&&t>=f.hold;const ph=Math.sin(t*2*PI/5.6);SE.g.scale.set(hold?1:1+ph*.025,hold?1:1+ph*.04,hold?1:1+ph*.05);SE.tick(dt,hold);
      red.intensity=hold?1.6:3.6+ph*.6;return true})}};
/* セツ in 3D, lying on a floor at local y=0: a whole body, built where the drawing has it (nkdef.js) and thick — it can be seen from the
   side. Small ones push out of its skin, slide off and crawl away across the floor */
function setsu3D(c,x0,y0,z0,ry,len,o={}){const g=c.g(x0,y0,z0,ry);const a=ART.setsu.v,wid=len*a[3]/a[2],pts=[],s=len/a[2];
  const lay=new THREE.Group();lay.rotation.x=-LW;lay.position.set(0,-.4*s,wid/2);g.add(lay);/* the drawing's page is the floor; what was towards the reader is up */
  nkSolid(lay,{transparent:false,opacity:1},'setsu',wid,{still:1}).then(ok=>{if(!ok||!lay.userData.mat)return;let m=null;lay.traverse(o=>{if(o.isMesh)m=o});g.userData.mat=lay.userData.mat;g.userData.mat.emissive.set('#000000');g.userData.mat.color.set(o.col||'#8a8682');g.userData.mat.specular.set('#121110');
    const R=m.geometry.attributes.aRest.array,N=m.geometry.attributes.normal.array;for(let i=0;i<R.length;i+=3)if(N[i+2]>.5&&R[i+2]>30&&Math.hypot(R[i]-45,R[i+1]-58)>22)pts.push([(R[i]-a[2]/2)*s,R[i+2]*s,(R[i+1]-a[3]/2)*s]);E.dirty=true});
  c.contact(len*1.05,wid*1.1,x0,z0,.9);
  const kids=[];for(let i=0;i<16;i++){const k=c.billboard('mini',0,0,0,len*.06,{glow:'#3a3a3a',fade:1});g.add(k);k.visible=false;kids.push({g:k,t:rnd()*12,p:null,a:rnd()*7})}
  return{g,tick(dt,hold){if(!pts.length)return;kids.forEach(k=>{k.t+=dt*(hold?0:1);const T=12;if(k.t>T||!k.p){k.t=k.p?0:k.t;k.p=pts[(rnd()*pts.length)|0];k.a=rnd()*7}const q=k.t/T;
    let[x,y,z]=k.p,e=1;k.g.visible=true;
    if(q<.2){e=q/.2;y-=(1-e)*len*.03}/* pushing out of the skin */
    else{const m=(q-.2)/.8,R=len*.3*m;x+=Math.cos(k.a)*R;z+=Math.sin(k.a)*R;y=Math.max(0,y*(1-m*2))}/* sliding down its side and away across the floor */
    k.g.position.set(x,y,z);k.g.scale.setScalar(Math.max(.01,e));const mt=k.g.userData.mat;if(mt){mt.transparent=true;mt.opacity=Math.min(1,e*1.5,(1-q)*4)}})}}}
function shaftTex(){const[cc,x]=paintPanel(512,512,'#3a3836',{soot:.8,g:.6,clean:1,draw:(x,w,h)=>{for(let r=0;r<8;r++){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,r*64,w,6);x.fillStyle='rgba(120,110,100,.15)';x.fillRect(0,r*64+6,w,2)}}});return cc}
function exitPlTex(){return plate('EXIT',{w:256,h:80,fs:50,bg:'#140808',fg:'#ff8a6a',font:MONO,soot:0})}
