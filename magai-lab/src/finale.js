/* ═════ the way without death, and the end ═════
   1. The master switch in B-1 only moves for someone who has seen all ten memories: the procedure is in them.
   2. Once it is down (one life), the memories come back one by one as you go deeper, in the order they happened, whole —
      and they end quietly, with no なにか at the end of them.
   3. At the bottom, looking out at セツ, the last memory: 羽野's own, the 400 hours.
   4. Out of the exit: the sky, and 羽野 in it. The picture breaks into noise, goes black, and then only 「私は誰？」. */

/* ---------- 3: 羽野's memory ---------- */
const MEMS_LAST={id:'m11',who:'羽野 藍良',role:'所長',when:'1995年',form:'n5',scene:'paradise',
  lines:['光しかなかった。上も下も、白かった。',
   'ここに来て、どれくらい経ったのか分からない。時計はない。あったとしても、針はたぶん動かない。',
   '遠くで誰かが私を呼んでいる気がした。羽野、と。……それが私の名前だったか、もう自信がない。',
   '考えたことを数えた。数えるのにも飽きた。四百時間ぶんの考えごとを、私はひとりでした。',
   '戻ったら、あの人に言おう。楽園は、すごい場所なんかじゃなかった、と。',
   '目を開けると、指が羽根から離れていた。「十七秒」と、あの人の声がした。',
   '私は誰だ。四百時間あそこにいた私と、十七秒しかいなかった私の、どちらが本当だ。']};
/* the paradise: nothing but white, falling feathers */
MSCENE.paradise=function(c){c.sc.background=new THREE.Color('#c9c7c0');c.sc.fog=new THREE.Fog('#c9c7c0',3,22);
  const hm=new THREE.HemisphereLight('#ffffff','#e8e6de',1.1);c.sc.add(hm);
  c.add(new THREE.PlaneGeometry(80,80),new THREE.MeshBasicMaterial({color:'#bebcb4'}),0,0,-10,{rx:-PI/2,cast:false});
  const ft=new THREE.TextureLoader().load(FEATHER_PNG);ft.encoding=THREE.sRGBEncoding;const fm=new THREE.SpriteMaterial({map:ft,transparent:true,alphaTest:.05,color:'#ffffff',fog:true});
  const fs=[];for(let i=0;i<26;i++){const s=new THREE.Sprite(fm);const k=.25+Math.random()*.35;s.scale.set(k,k*.79,1);c.sc.add(s);fs.push({s,x:(Math.random()-.5)*8,y:Math.random()*5,z:-1-Math.random()*9,ph:Math.random()*7,v:.12+Math.random()*.12})}
  c.anim((dt,t)=>{for(const f of fs){f.y-=f.v*dt;if(f.y<0)f.y=5;f.s.position.set(f.x+Math.sin(t*.6+f.ph)*.5,f.y,f.z);f.s.material.rotation=Math.sin(t*.8+f.ph)*.6}return true});
  /* a figure far off in the white: him, standing, seen from behind */
  const h=cast(c,'hano',0,-7,PI);
  return{cam:[0,1.6,1],at:[0,1.4,-7],nk:[0,-40],grade:['#9a9890','#ffffff',.25],R:{lights:[],hm}}};

/* ---------- 2: the memories, replayed whole and quiet ---------- */
let REPLAY=false;
/* playMemory ends with the lights failing and the なにか; when replaying, it fades out instead */
{const _jump=jumpscare;jumpscare=function(g,h,cb){if(REPLAY){cut(1);setTimeout(cb,900);return}return _jump(g,h,cb)}}
{const _reveal=sfx.reveal;sfx.reveal=function(){if(REPLAY)return;return _reveal.apply(this,arguments)}}
function replayMemory(m,after){if(!S)return;REPLAY=true;S.inMem=1;$('#hud').hidden=true;$('#nav-back').hidden=true;cut(1);
  const G=MEMGEN;setTimeout(()=>G===MEMGEN&&playMemory(m,true,()=>{REPLAY=false;S.inMem=0;E.grade=null;stage.classList.remove('nohint');$('#hud').hidden=false;render();setTimeout(()=>cut(0),120);after&&after()}),700)}
function replayNext(){if(!S||!S.oneLife||S.inMem)return;S.rep=S.rep||0;if(S.rep>=MEMS.length)return;const m=MEMS[S.rep++];saveRun();replayMemory(m)}
{const _go=go;go=function(id,entry){const key=S&&(S.layer+':'+id),fresh=S&&S.oneLife&&!(S.seen2=S.seen2||{})[key];_go(id,entry);
  if(fresh){S.seen2[key]=1;setTimeout(replayNext,1500)}}}
{const _d=descend;descend=function(){_d();if(S&&S.oneLife)setTimeout(()=>{if(scr.hidden)replayNext();else{const iv=setInterval(()=>{if(!S||!scr.hidden)return;clearInterval(iv);setTimeout(replayNext,1200)},300)}},400)}}

/* ---------- 1: the switch wants all ten ---------- */
{const cu=LOC[0].culture,ob=cu.build;cu.build=function(c,f){ob.call(this,c,f);const h=E.hs.find(h=>h.id==='mainsw');if(!h||S.oneLife)return;const old=h.act;
  h.act=f=>{const n=SAVE.mem.length;if(n<MEMS.length){sayLocked(`レバーには、手順を書いた紙が貼ってある。半分以上が焦げて読めない。……誰かの記憶の中で、この手順を見た気がする。（記憶　${n} / ${MEMS.length}）`);return}
    old(f);/* after it goes down, the first memory comes back */const iv=setInterval(()=>{if(!S||!S.oneLife)return;if(!ov.hidden)return;clearInterval(iv);setTimeout(replayNext,2500)},300)}}}

/* ---------- 3: at セツ, 羽野's memory ---------- */
{const ob=LOC[2].corridor&&LOC[2].corridor.tick;for(const k of Object.keys(LOC[2])){const L=LOC[2][k];if(!L.tick||!/sawSetsu/.test(L.tick.toString()))continue;const t0=L.tick;
  L.tick=function(dt,P,f){const had=f.sawSetsu;t0.call(this,dt,P,f);if(!had&&f.sawSetsu&&S.oneLife&&!S.sawLast){S.sawLast=1;later(()=>replayMemory(MEMS_LAST),3200)}}}}
for(const k of Object.keys(LOC[2])){const L=LOC[2][k];if(!L.enter||!/sawSetsu=1/.test(L.enter.toString()))continue;const e0=L.enter;
  L.enter=function(){e0.call(this);if(S.oneLife&&!S.sawLast){S.sawLast=1;later(()=>replayMemory(MEMS_LAST),4200)}}}

/* ---------- 4: outside ---------- */
const SKYT=(()=>{const im=new Image();im.src=SKY_PNG;const t=new THREE.Texture(im);im.onload=()=>{t.needsUpdate=true};t.magFilter=t.minFilter=THREE.NearestFilter;t.encoding=THREE.sRGBEncoding;return t})();
function outsideLoc(){let t0=null,G=null;return{type:'view',name:'外',fov:55,far:600,exp:.6,grade:['#141a2c','#d4d4e0',.3],
  place(cam){const t=E.t-(t0??(t0=E.t));const k=Math.min(1,t/11),e=k*k*(3-2*k);/* from the ground, slowly up to him */
    cam.position.set(Math.sin(t*.2)*.04,1.6,6-e*.6);cam.lookAt(0,1.4+e*30,-40-e*20)},
  build(c){c.sc.background=new THREE.Color('#1a2238');c.sc.fog=new THREE.Fog('#1e2640',30,260);
    c.sc.add(new THREE.HemisphereLight('#8a94b8','#1a1814',.7));
    /* the sky: the dawn photograph, retro-reduced, on a great curved screen far off */
    const sky=new THREE.Mesh(new THREE.CylinderGeometry(300,300,560,32,1,true,Math.PI*.6,Math.PI*.8),new THREE.MeshBasicMaterial({map:SKYT,side:THREE.BackSide,fog:false}));sky.position.set(0,230,0);c.sc.add(sky);
    /* the ground outside the building: cracked concrete, a fence, the burnt shell behind */
    const gt=new THREE.MeshLambertMaterial({color:'#3a3a3c'});c.add(new THREE.PlaneGeometry(400,400),gt,0,0,0,{rx:-PI/2,cast:false});
    for(let i=-14;i<=14;i++){c.add(B(.06,2.2,.06),KM(LP.dgray),i*3,1.1,-30);}c.add(B(90,.05,.05),KM(LP.dgray),0,2.1,-30);c.add(B(90,.05,.05),KM(LP.dgray),0,1.2,-30);
    for(let i=0;i<9;i++)c.add(new THREE.IcosahedronGeometry(1+Math.random()*1.6,0),KM('#141614'),-40+i*10+Math.random()*4,1,-60-Math.random()*20);/* the tree line, black */
    /* 羽野: in the sky, enormous */
    G=seraphMesh();G.scale.setScalar(18);G.position.set(0,-2,-110);c.sc.add(G);c.anim((dt,t)=>{G.userData.tick(t);return true});
    this._g=G}}}
/* the picture breaks: static creeping in, bars of the image sliding, then nothing */
const breakEl=(()=>{const cv2=document.createElement('canvas');cv2.id='break';cv2.width=320;cv2.height=240;Object.assign(cv2.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',imageRendering:'pixelated',opacity:'0',zIndex:'40'});stage.appendChild(cv2);return cv2})();
function finale(){if(!S)return;clearT();closeOv();stopAmb&&stopAmb();buzzSet(0);S.dead=true;$('#hud').hidden=true;$('#nav-back').hidden=true;msgEl.textContent='';stage.classList.add('nohint');
  if(!SAVE.endings.includes('dawn'))SAVE.endings.push('dawn');SAVE.run=null;persist();
  cut(1);setTimeout(()=>{hideScreen();renderer.domElement.hidden=false;buildLoc(outsideLoc());cut(0);sfx.note&&sfx.note(4)},900);
  const x=breakEl.getContext('2d'),W=320,H=240,start=performance.now()+900;let st=null;
  const noise=()=>{const c=ac();if(!c)return;const s=c.createBufferSource();s.buffer=AU.nb;s.loop=true;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=900;const g=c.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(AU.m);s.start();return{s,g,c}};
  const tick=()=>{const t=(performance.now()-start)/1000;if(t<0){requestAnimationFrame(tick);return}
    const k=Math.max(0,Math.min(1,(t-14)/7));/* begins after he has been seen for a while */
    if(k>0){if(!st)st=noise();if(st)st.g.gain.value=k*k*.5;
      breakEl.style.opacity=String(Math.min(1,k*1.4));const id=x.createImageData(W,H),d=id.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=Math.random()<k*1.2?255:0}x.putImageData(id,0,0);
      /* bars torn sideways out of the picture */
      for(let b=0;b<Math.round(k*14);b++){const y=Math.random()*H|0,h=2+Math.random()*12|0;x.drawImage(renderer.domElement,0,y/H*renderer.domElement.height,renderer.domElement.width,h/H*renderer.domElement.height,(Math.random()-.5)*60*k,y,W,h)}
      renderer.domElement.style.filter=`contrast(${1+k}) saturate(${1-k})`}
    if(t<21.5){requestAnimationFrame(tick);return}
    /* ぷつり: black and silence */
    if(st){try{st.s.stop()}catch(e){}}breakEl.style.opacity='0';renderer.domElement.style.filter='';renderer.domElement.hidden=true;scene.innerHTML='';
    showScreen(`<div class="scr whoami" style="background:#000;display:flex;align-items:center;justify-content:center;cursor:default"><p style="color:#d8d8d8;font-size:clamp(20px,3.4vw,34px);letter-spacing:.3em;opacity:0;animation:wfade 4s ease 3s forwards">私は誰？</p></div><style>@keyframes wfade{to{opacity:1}}</style>`);
    let ok=false;setTimeout(()=>ok=true,8000);scr.onclick=()=>{if(!ok)return;scr.onclick=null;title()}};
  requestAnimationFrame(tick)}
/* the exit in one life ends here */
{const _e=ending;ending=function(id){if(S&&S.oneLife&&(id==='true'||id==='dawn')){finale();return}return _e(id)}}
ENDS.dawn.n='名もなき夜明け';ENDS.dawn.k='TRUE END';
