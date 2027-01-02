/* ═════ glimpses at セツ ═════
   セツ comes from the paradise, where time and place run together. Looking down at it, the burnt corridor slips and you
   see a day from long ago that is nobody's memory: 羽野 and 0001, before any of this, at ease with each other. Back then
   he says 俺 and talks roughly, and 羽野 talks to him as an equal, softly, calling him 君. Nothing happens in them, and nothing eats you at the end.
   One different day each time you reach the window; they come in no order, because there is no order there. */
const GLIMPSES=[
 {id:'g1',scene:'gEvening',lines:['夕方。窓の外が、少しずつ橙色になっていく。','資料をめくる音と、ペンの音だけがしている。',
   '「なあ、それ冷めてるぞ」','「知ってる、君もだろう？」','「俺のはいいんだよ」','二人とも、そのまま動かなかった。']},
 /* the town he once made. He does not say its name, or when */
 {id:'g5',scene:'gNight',lines:['夜の屋上。遠くに、町の灯りが並んでいる。','「君は、町を見るときだけ黙るね」','「……昔、町を造ったことがある。火を囲んで、みんなで飯を食うだけの場所だった」',
   '「いい町だった？」','「ああ。最初はな」','「途中から、誰も俺の話を聞かなくなった。……俺も、言うのをやめた」','所長は、しばらく灯りを見ていた。',
   '「そこにいた人たちのこと、いつか聞かせてよ。忘れないように、私が書いておくから」','「……長くなるぞ」']},
 {id:'g2',scene:'gAsleep',lines:['夜。蛍光灯が一本、低く鳴っている。','所長は、机に突っ伏して眠っていた。','もう一人が椅子から立って、自分の白衣を脱ぐ。',
   '「……ったく。風邪ひくぞ」','白衣を肩に掛けても、所長は起きなかった。','「おやすみ」']},
 {id:'g3',scene:'gRain',lines:['雨が、窓を叩いている。','「\u0000、楽園にも雨って降るのかな」','「さあな。降ってたかもしれねえし、降ってなかったかもしれねえ。覚えてねえよ」',
   '「ふーん……そうか」','「なら、こっちの方がいいね」','もう一人は、少しだけ笑った。']},
 {id:'g4',scene:'gRoof',lines:['晴れた日の屋上。風が強い。','所長は、さっきから空ばかり見ている。','「何か見えんのか」','「なんにも。……でも、ずっと見ていられる」','「変なやつ」','所長は笑って、まだ空を見ていた。']}];
/* a warm, quiet light for all of them */
const GW=['#2a1e10','#fff0d0',.45];
MSCENE.gEvening=function(c){const R=mRoom(c,4.6,4.4,2.7,{lamps:[[0,-2.2]],off:[0],fog:'#2a2218',fn:5,ff:14,hemi:.5,sky:'#f0b878'});
  const win=ctex('gwin',16,16,x=>{const g=x.createLinearGradient(0,0,0,16);g.addColorStop(0,'#f6c47a');g.addColorStop(1,'#d47a3a');x.fillStyle=g;x.fillRect(0,0,16,16);x.fillStyle='#5a3a24';x.fillRect(7,0,2,16);x.fillRect(0,7,16,2)});mFlat(c,1.8,1.2,win,0,1.6,-4.38,0);
  const sun=new THREE.PointLight('#ffb070',1.2,8,2);sun.position.set(0,1.6,-3.6);c.sc.add(sun);
  mDesk(c,0,-3.0,2.2,.8,.76,LP.lgray);labMug(c,undefined,-.3,.76,-2.9);labMug(c,undefined,.35,.76,-3.05,LP.copper);
  for(let i=0;i<5;i++)c.add(B(.21,.003,.29),KM('#f0eee6'),rr(-.9,.9),.765,-3+rr(-.2,.2),{ry:rr(-.5,.5),cast:false});binders(c,undefined,.7,.76,-3.25,5);
  officeChair(c,-.5,-2.4,PI);officeChair(c,.5,-2.4,PI);cast(c,'hano',-.5,-2.4,PI,{sit:.48,after:CASTMOVE.lookDown()});cast(c,'cain',.5,-2.4,PI,{sit:.48,after:(b,t)=>{b.neck.rotation.x+=.3;b.foreR.rotation.x-=.3+.05*Math.sin(t*6)}});
  labBoard(c,-2.27,1.5,-2,PI/2);wallClock(c,1.4,2.2,-4.38,0);coatHooks(c,2.27,-1,-PI/2,2);
  return{cam:[1.9,1.55,-1.1],at:[-.1,1.0,-2.9],nk:[0,-40],grade:GW,R}};
MSCENE.gAsleep=function(c){const R=mRoom(c,4.6,4.4,2.7,{lamps:[[0,-2.6]],li:.55,ld:5,fog:'#0e1016',fn:4,ff:12,hemi:.12,sky:'#6a7488'});
  mDesk(c,-.3,-3.0,1.6,.8,.76,LP.lgray);mCrt(c,-.75,.77,-3.15,0,greenScr());labMug(c,undefined,.2,.76,-2.85);
  for(let i=0;i<7;i++)c.add(B(.21,.003,.29),KM('#f0eee6'),-.3+rr(-.6,.6),.765,-3+rr(-.25,.25),{ry:rr(-.6,.6),cast:false});
  officeChair(c,-.3,-2.45,PI);cast(c,'hano',-.3,-2.45,PI,{sit:.48,after:(b,t)=>{b.spine.rotation.x+=.55;b.chest.rotation.x+=.35;b.neck.rotation.x+=.4;b.head.rotation.z+=.5;
    for(const sd of['L','R']){b['arm'+sd].rotation.x-=1.2;b['fore'+sd].rotation.x-=1.0;b['fore'+sd].rotation.z+=(sd==='L'?.9:-.9)}b.chest.rotation.x+=Math.sin(t*1.2)*.02}});/* asleep on his arms, breathing */
  const cg=cast(c,'cain',.55,-2.2,-.9,{after:(b,t)=>{b.neck.rotation.x+=.35;b.chest.rotation.x+=.12}});/* standing over him */
  wallClock(c,1.4,2.2,-4.38,0);labBoard(c,-2.27,1.5,-2,PI/2);
  return{cam:[1.6,1.55,-.4],at:[-.1,1.0,-2.7],nk:[0,-40],grade:['#0e1220','#e8e4f0',.45],R}};
MSCENE.gRain=function(c){const R=mRoom(c,4.6,4.4,2.7,{lamps:[[0,-1.6]],li:.8,ld:6,fog:'#1a202c',fn:5,ff:14,hemi:.3,sky:'#5a6478'});
  const win=ctex('grain',16,16,x=>{x.fillStyle='#141c2a';x.fillRect(0,0,16,16);x.fillStyle='rgba(150,170,200,.35)';for(let i=0;i<14;i++)x.fillRect((i*7)%16,(i*5)%16,1,3);x.fillStyle='#3a3e46';x.fillRect(7,0,2,16);x.fillRect(0,7,16,2)});
  const w=mFlat(c,2.2,1.4,win,0,1.55,-4.38,0);const drops=[];const dm=new THREE.MeshBasicMaterial({color:'#9ab0cc',transparent:true,opacity:.5});
  for(let i=0;i<30;i++){const d=c.add(B(.008,.06,.002),dm,rr(-1,1),rr(1,2.2),-4.36,{cast:false});drops.push({d,v:rr(.3,.7),y0:2.2})}
  c.anim((dt,t)=>{for(const o of drops){o.d.position.y-=o.v*dt;if(o.d.position.y<.88)o.d.position.y=o.y0}return true});
  cast(c,'hano',-.35,-3.7,PI+.15);cast(c,'cain',.45,-3.6,PI-.2,{after:CASTMOVE.talk(.8)});
  mDesk(c,-1.6,-2.8,1.2,.7,.76,LP.lgray);labMug(c,undefined,-1.5,.76,-2.7);labMug(c,undefined,-1.8,.76,-2.9,LP.copper);
  return{cam:[.6,1.6,-.6],at:[0,1.45,-4],nk:[0,-40],grade:['#0c1220','#dfe4ee',.45],R}};
MSCENE.gRoof=function(c){c.sc.background=new THREE.Color('#7a94b8');c.sc.fog=new THREE.Fog('#90a6c4',20,120);const hm=new THREE.HemisphereLight('#e8eef8','#6a6a64',.6);c.sc.add(hm);
  const sky=new THREE.Mesh(new THREE.CylinderGeometry(90,90,160,24,1,true,Math.PI*.6,Math.PI*.8),new THREE.MeshBasicMaterial({map:SKYT,side:THREE.BackSide,fog:false,color:'#a8b4cc'}));sky.position.set(0,60,0);c.sc.add(sky);
  c.add(new THREE.PlaneGeometry(14,10),KM('#8e8e8a'),0,0,-3,{rx:-PI/2,cast:false});
  for(let i=-6;i<=6;i++)c.add(B(.04,1.1,.04),KM(LP.silver),i*.6,.55,-6.5);c.add(B(7.4,.05,.05),KM(LP.silver),0,1.1,-6.5);c.add(B(7.4,.04,.04),KM(LP.silver),0,.6,-6.5);
  c.add(B(1.2,1.4,1),KM(LP.white2),3,.7,-4);c.add(C(.25,.25,.9,8),KM(LP.silver),-3,.45,-5);
  cast(c,'hano',0,-5.4,PI,{after:(b,t)=>{b.neck.rotation.x-=.5;b.head.rotation.x-=.3}});/* looking up */
  cast(c,'cain',.9,-4.4,PI+.35);
  return{cam:[.4,1.55,-1.4],at:[0,1.9,-6],nk:[0,-40],grade:['#1c2840','#e4e8f0',.35],R:{lights:[],hm}}};
MSCENE.gNight=function(c){c.sc.background=new THREE.Color('#0a0e18');c.sc.fog=new THREE.Fog('#0c1220',14,90);const hm=new THREE.HemisphereLight('#6a7ea6','#1c1a1c',.42);c.sc.add(hm);
  const ml=new THREE.DirectionalLight('#a8bce0',.35);ml.position.set(-3,6,2);c.sc.add(ml);
  c.add(new THREE.PlaneGeometry(14,10),KM('#6e6e70'),0,0,-3,{rx:-PI/2,cast:false});
  for(let i=-6;i<=6;i++)c.add(B(.04,1.1,.04),KM(LP.silver),i*.6,.55,-6.5);c.add(B(7.4,.05,.05),KM(LP.silver),0,1.1,-6.5);c.add(B(7.4,.04,.04),KM(LP.silver),0,.6,-6.5);
  c.add(B(1.2,1.4,1),KM(LP.white2),3.1,.7,-4);c.add(C(.25,.25,.9,8),KM(LP.silver),-3,.45,-5);
  /* hills, and the town in the fold between them: small lights, thicker towards the middle, a few of them going */
  const hill=new THREE.MeshBasicMaterial({color:'#070a12',fog:false});[[-13,-28,13,3.6],[12,-30,15,4.6],[0,-34,28,2.9]].forEach(([x,z,w,h])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,8),hill);m.scale.set(w,h,3);m.position.set(x,-1.4,z);c.sc.add(m)});
  c.sc.add(Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(70,9),hill),{name:'valley'}));c.sc.children[c.sc.children.length-1].position.set(0,-4,-26);
  const P=[],K=[];const N=150;for(let i=0;i<N;i++){const a=(rnd()+rnd()+rnd())/3-.5;P.push(a*26,.35+rnd()*1.15*(1-Math.abs(a)*1.5),-20-rnd()*3);const k=.45+rnd()*.55,w=rnd();K.push(k,k*(w<.75?.74:.9),k*(w<.75?.42:.86))}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));pg.setAttribute('color',new THREE.Float32BufferAttribute(K,3));c.sc.add(new THREE.Points(pg,new THREE.PointsMaterial({size:2,sizeAttenuation:false,vertexColors:true,fog:false})));
  const Q=[];for(let i=0;i<90;i++)Q.push(rr(-32,32),rr(5,24),-36);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));c.sc.add(new THREE.Points(sg,new THREE.PointsMaterial({size:1.2,sizeAttenuation:false,color:'#8a98b8',fog:false})));
  cast(c,'hano',-.55,-5.6,PI+.12,{after:(b,t)=>{b.neck.rotation.y+=Math.max(0,Math.sin(t*.35))*-.35}});cast(c,'cain',.55,-5.5,PI-.08,{after:(b,t)=>{b.neck.rotation.x+=.1+Math.sin(t*.5)*.03}});
  return{cam:[.35,1.75,-2.0],at:[0,1.5,-7],nk:[0,-40],grade:['#0a1024','#e6e4ec',.4],R:{lights:[],hm}}};
/* play one */
function playGlimpse(after){if(!S)return;SAVE.glimpse=SAVE.glimpse||0;const g=GLIMPSES[SAVE.glimpse%GLIMPSES.length];SAVE.glimpse++;persist();
  const m={id:g.id,who:'',role:'',when:'',form:'n5',scene:g.scene,lines:g.lines};
  msgEl.textContent='';replayMemory(m,after);const G=MEMGEN;setTimeout(()=>{if(G!==MEMGEN)return;const h=memoEl.querySelector('.mh');if(h)h.textContent='いつかの日'},800)}
/* at the window over セツ, and when you go out onto it */
for(const k of Object.keys(LOC[2])){const L=LOC[2][k];if(L.tick&&/sawSetsu/.test(L.tick.toString())){const t0=L.tick;
    L.tick=function(dt,P,f){const had=f.sawSetsu;t0.call(this,dt,P,f);if(!had&&f.sawSetsu&&!S.oneLife&&!S.glimpsed){S.glimpsed=1;later(()=>playGlimpse(),3600)}}}}
{const L=LOC[2].abyss;if(L){const e0=L.enter;L.enter=function(){e0&&e0.call(this);if(!S.oneLife&&!S.glimpsed){S.glimpsed=1;later(()=>playGlimpse(),4200)}}}}
