/* ============ 里のデータ（ここを書き換えて増やす） ============
   name … 里の名前　　text … 紹介文
   kiri … true の間は地図の上で霧に隠れる。設定が決まったら false にすると霧が晴れる
   x, y … 地図の上の位置（左上が 0,0、右下が 1,1） */
const VILLAGES = [
  {name:"最初の里",   text:"ジーングの旅が始まる里。", kiri:false, x:.1162, y:.6919},
  {name:"二の里",     text:"（未記録）",               kiri:true,  x:.2986, y:.5490},
  {name:"三の里",     text:"（未記録）",               kiri:true,  x:.4738, y:.6314},
  {name:"四の里",     text:"（未記録）",               kiri:true,  x:.6713, y:.5757},
  {name:"まだ見ぬ里", text:"この先は霧の中。",         kiri:true,  x:.8650, y:.7101},
];
/* 旅人が歩く道。谷の川に沿っている */
const MICHI = [[.1162,.6919],[.1401,.6874],[.1668,.6718],[.1946,.6487],[.2221,.62],[.2481,.5899],[.2726,.5653],[.2986,.549],[.3162,.5485],[.3363,.5566],[.356,.5715],[.3757,.5896],[.3957,.6056],[.4163,.6185],[.4376,.6276],[.4738,.6314],[.482,.6307],[.5044,.6261],[.5265,.6175],[.5481,.607],[.5695,.5967],[.5908,.5861],[.6122,.5777],[.6338,.5731],[.6713,.5757],[.6783,.5782],[.7021,.5928],[.7272,.6144],[.7534,.6401],[.781,.6649],[.8096,.6857],[.8381,.7016],[.865,.7101]];

const $=id=>document.getElementById(id);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const keep={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ============ 襖とネタバレ ============ */
const fusuma=$('fusuma'),others=[$('obi'),$('top'),document.querySelector('main')];
others.forEach(e=>e.inert=true);
let shiraseT;
function shirase(t){const s=$('shirase');s.textContent=t;s.classList.add('on');clearTimeout(shiraseT);shiraseT=setTimeout(()=>s.classList.remove('on'),2600)}
function setSpoiler(on){
  document.body.dataset.spoiler=on?'on':'off';
  $('spTag').setAttribute('aria-pressed',on);
  keep.set('ryu-spoiler',on?'on':'off');
}
$('spTag').onclick=()=>{
  const on=document.body.dataset.spoiler!=='on';
  document.body.classList.add('akeru');setSpoiler(on);
  shirase(on?'秘録を開きました（ネタバレあり）':'秘録を閉じました（ネタバレなし）');
};
function enter(on){
  setSpoiler(on);others.forEach(e=>e.inert=false);
  if($('bgmAsk').checked)startBgm();
  document.body.classList.add('hairu');fusuma.classList.add('open');
  setTimeout(()=>fusuma.hidden=true,still?0:2400);
}
$('pickOff').onclick=()=>enter(false);
$('pickOn').onclick=()=>enter(true);
$(keep.get('ryu-spoiler')==='on'?'pickOn':'pickOff').focus({preventScroll:true});

/* ============ 帯：いまいる巻 ============ */
const links=[...document.querySelectorAll('.obi-list a')],rooms=[$('top'),...document.querySelectorAll('.maki')];
function whereAmI(){
  const y=innerHeight*.45;let now=rooms[0];rooms.forEach(r=>{if(r.getBoundingClientRect().top<=y)now=r});
  links.forEach(a=>a.hash==='#'+now.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
}

/* ============ 入口の景色：重ねた版と、煙・灯り・鳥 ============ */
const SW=2400,SH=1350,stage=$('stage'),layers=[...stage.children].map(el=>({el,d:+el.dataset.d})),gate=$('top');
/* 家の位置と大きさ（絵の幅・高さに対する比） */
const IE=[[.5243,.9576,.0576],[.6093,.9449,.0416],[.383,.872,.0454],[.4518,.8422,.0439],[.5704,.8782,.0366],[.3577,.7921,.0356],[.4776,.7892,.0359],[.5533,.7913,.0323],[.9572,.7977,.0416],[.8433,.7818,.0341],[.897,.7338,.0337],[.7585,.7212,.0287],[.4817,.7244,.0301],[.5438,.7126,.0263],[.4202,.7016,.0288],[.6204,.6628,.0225],[.6688,.6354,.021]];
const KEMURI=[0,3,5,9,13];
const air=$('air'),ag=air.getContext('2d');
let W,H,sw,sh,bx,by;const pt={x:0,y:0,tx:0,ty:0};
function fit(){
  W=gate.clientWidth;H=gate.clientHeight;
  const k=Math.max((W+70)/SW,(H+26)/SH);sw=SW*k;sh=SH*k;
  const obi=innerWidth>820?76:0,fx=W<700?.475:.5;
  bx=Math.min(-35,Math.max(W-sw+35,(W+obi)/2-sw*fx));by=H-sh+13;
  stage.style.width=sw+'px';stage.style.height=sh+'px';
  const D=Math.min(1.5,devicePixelRatio||1);air.width=sw*D;air.height=sh*D;ag.setTransform(D,0,0,D,0,0);
}
const puff=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(120,120,118,.26)');r.addColorStop(.5,'rgba(120,120,118,.11)');r.addColorStop(1,'rgba(120,120,118,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c})();
const hi=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c})();
function drawAir(t){
  ag.clearRect(0,0,sw,sh);
  IE.forEach(([x,y,s],i)=>{const f=.42+Math.sin(t*.0021+i*2.3)*.12+Math.sin(t*.0093+i)*.05,r=s*sw*.55;ag.globalAlpha=f;ag.drawImage(hi,x*sw-r,y*sh-r*.45,r*2,r*1.0)});
  KEMURI.forEach((n,j)=>{const[x,y,s]=IE[n],w=s*sw;
    for(let k=0;k<11;k++){const q=((t*.00005+k/11+j*.13)%1),r=w*(.07+q*.34),sx=Math.sin(q*4.2+j+t*.00018)*w*.22*q+q*q*w*.8;
      ag.globalAlpha=Math.min(1,q*7)*(1-q)*.85;ag.drawImage(puff,x*sw+w*.12+sx-r,y*sh-w*.52-q*w*2.3-r,r*2,r*2)}});
  /* 鳥：谷をゆっくり渡る */
  ag.globalAlpha=1;ag.fillStyle='#2a2b2c';ag.strokeStyle='rgba(31,32,33,.3)';ag.lineWidth=.8;
  for(let i=0;i<4;i++){
    const q=((t*.0000085+.12+i*.017)%1),x=sw*(.74-q*.8)+Math.sin(i*4)*16,y=sh*(.555+Math.sin(q*7)*.03)+(i%2?-1:1)*i*9,s=sw/2400*(13-i*.8),f=Math.sin(t*.0042+i*1.4);
    ag.beginPath();ag.moveTo(x-s*1.5,y);ag.quadraticCurveTo(x-s*.4,y-s*.22,x+s*.9,y);ag.quadraticCurveTo(x-s*.2,y+s*.26,x-s*1.5,y);
    ag.moveTo(x-s*.4,y);ag.quadraticCurveTo(x+s*.05,y-s*1.0*f,x+s*.5,y-s*1.7*f);ag.quadraticCurveTo(x+s*.55,y-s*.7*f,x+s*.42,y);ag.fill();ag.stroke();
  }
}
function place(){
  pt.x+=(pt.tx-pt.x)*.05;pt.y+=(pt.ty-pt.y)*.05;
  const s=Math.min(scrollY,H);
  layers.forEach(({el,d})=>{el.style.transform=`translate3d(${(bx-pt.x*44*d).toFixed(1)}px,${(by-pt.y*14*d+s*(1-d)*.3).toFixed(1)}px,0)`});
}
let raf,seen=true,last=0;
function loop(t){if(t-last>30){last=t;place();drawAir(t)}raf=seen&&!document.hidden?requestAnimationFrame(loop):0}
function wake(){if(still){place();drawAir(4000)}else if(!raf&&seen)raf=requestAnimationFrame(loop)}
fit();wake();
const gateWatch=new IntersectionObserver(e=>{seen=e[0].isIntersecting;wake()});gateWatch.observe(gate);
document.addEventListener('visibilitychange',wake);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){pt.tx=e.clientX/innerWidth-.5;pt.ty=e.clientY/innerHeight-.5}},{passive:true});
addEventListener('scroll',whereAmI,{passive:true});
addEventListener('resize',()=>{fit();place();drawAir(last||4000);whereAmI()});
whereAmI();

/* ============ 里巡りの絵地図 ============ */
const ezu=$('ezu'),waku=$('ezuWaku'),tabi=$('tabibito'),fudaBox=$('fuda'),michi=$('michi'),ato=$('ashiato');
{ /* 道を滑らかにつなぐ */
  const P=MICHI.map(([x,y])=>[x*2000,y*1180]);let d=`M${P[0]}`;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];
    d+=`C${b[0]+(c[0]-a[0])/6},${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6},${c[1]-(e[1]-b[1])/6} ${c[0]},${c[1]}`}
  michi.setAttribute('d',d);ato.setAttribute('d',d);
}
const len=michi.getTotalLength();
/* 里ごとに、道のどこにあたるかを求める */
const stops=VILLAGES.map(v=>{let best=0,bd=1e9;for(let i=0;i<=400;i++){const p=michi.getPointAtLength(len*i/400),q=Math.hypot(p.x-v.x*2000,p.y-v.y*1180);if(q<bd){bd=q;best=len*i/400}}return best});
const fuda=VILLAGES.map((v,i)=>{
  if(v.kiri){const k=document.createElement('span');k.className='kakure';k.style.left=v.x*100+'%';k.style.top=v.y*100+'%';fudaBox.append(k)}
  const b=document.createElement('button');b.type='button';b.className='fuda';b.textContent=v.name;b.style.left=v.x*100+'%';b.style.top=`calc(${(v.y-.075)*100}% - 24px)`;b.onclick=()=>go(i);
  return b;
});
fudaBox.append(...fuda);
let at=stops[0],here=0,walk;
function stand(l){at=l;const p=michi.getPointAtLength(l);tabi.style.left=p.x/20+'%';tabi.style.top=p.y/11.8+'%';ato.style.strokeDasharray=`${l} ${len+20}`;ato.style.strokeOpacity=l>4?1:0}
function show(i){
  const no='一二三四五六七八九十';
  $('satoNo').textContent=`第${no[i]||i+1}の里`;$('satoNa').textContent=VILLAGES[i].name;$('satoBun').textContent=VILLAGES[i].text;
  fuda.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('mae').disabled=i===0;$('tsugi').disabled=i===VILLAGES.length-1;
}
function go(i){
  here=i;show(i);
  const a=at,b=stops[i],t0=performance.now(),T=still?0:Math.min(3200,500+Math.abs(b-a)*3.2);
  if(waku.scrollWidth>waku.clientWidth)waku.scrollTo({left:VILLAGES[i].x*ezu.clientWidth-waku.clientWidth/2,behavior:still?'auto':'smooth'});
  tabi.classList.toggle('left',b<a);tabi.classList.add('aruku');cancelAnimationFrame(walk);
  (function step(t){const q=T?Math.min(1,Math.max(0,(t-t0)/T)):1,e=q<.5?2*q*q:1-2*(1-q)*(1-q);stand(a+(b-a)*e);q<1?walk=requestAnimationFrame(step):tabi.classList.remove('aruku')})(t0);
}
$('mae').onclick=()=>here>0&&go(here-1);
$('tsugi').onclick=()=>here<VILLAGES.length-1&&go(here+1);
stand(at);show(0);
