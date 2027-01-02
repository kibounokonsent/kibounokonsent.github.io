/* debug switches, set from the debug panel (debug.js) */
const DBG={spd:1,clip:false,stam:false,god:false};
/* ═════════════════════════ 3D ENGINE ═════════════════════════
   rooms  : fixed standpoint, the gaze follows the cursor (2.5D)
   halls  : free walking; the gaze follows the cursor, screen edges turn the body
   all surfaces are painted on canvases at start-up (no image files)            */
const SANS='"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif',HAND='"Klee One","Zen Kurenaido","Hiragino Maru Gothic ProN",sans-serif',MONO='"DotGothic16","Osaka-Mono",monospace';
/* handwriting, one hand per writer: the ones who came before you (walls), the founder whose name was cut off, 羽野, 望月, 戸叶 */
const HF={subj:'"Yusei Magic",'+HAND,s0001:'"Yuji Syuku",'+HAND,s0000:'"Zen Kurenaido",'+HAND,mochi:'"Yomogi",'+HAND,s0005:'"Hachi Maru Pop",'+HAND};
const HFTXT={subj:'足音が近づいてくるロッカーに隠れる調べまであとm戻る目をそらす部屋出急げ0123456789―振りほどいた。次は、助からない。ミタナマタキタノウタヲオボエテシズカニソトハニセモノウシロヲミナイデここから下へ四つ目の踊り場で止まれ避難の順に',s0001:'昼は食べろ遅かった私が',s0000:'明日には戻る4/12',mochi:'桐原望月須藤—0231冷蔵庫の羊羹食べた人名乗り出てください',s0005:'すみません戸叶'};
let tseed=1;const rnd=()=>{tseed|=0;tseed=tseed+0x6D2B79F5|0;let t=Math.imul(tseed^tseed>>>15,1|tseed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+rnd()*(b-a);
function cv(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return[c,c.getContext('2d')]}
function noise(cx,cy,alpha){const[c,x]=cv(cx,cy);const d=x.createImageData(c.width,c.height);for(let i=0;i<c.width*c.height;i++){const v=rnd()*255|0;if(alpha){d.data[i*4+3]=v}else{d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}}x.putImageData(d,0,0);return c}
function grain(x,w,h,cells,oct,alpha,op='soft-light'){x.save();x.globalCompositeOperation=op;x.imageSmoothingEnabled=true;
  for(let i=0;i<oct&&cells<=w/2;i++){const cy=Math.max(2,Math.round(cells*h/w));const sx=w/cells,sy=h/cy;x.globalAlpha=alpha*Math.pow(.68,i);x.drawImage(noise(cells+1,cy+1),-sx*.5,-sy*.5,w+sx,h+sy);cells*=2}x.restore()}
function speck(x,w,h,a=.16){x.save();x.globalCompositeOperation='overlay';x.globalAlpha=a;x.imageSmoothingEnabled=true;x.drawImage(noise(w/2,h/2),0,0,w,h);x.restore()}
function blot(x,cx,cy,rx,ry,col){x.save();x.translate(cx,cy);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.beginPath();x.arc(0,0,rx,0,7);x.fill();x.restore()}
function blob(x,cx,cy,r,n=11){x.beginPath();for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,q=r*(.55+rnd()*.6);i?x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*.8):x.moveTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*.8)}x.closePath()}
function sootLayer(x,w,h,s,top=.62,plumes=[],P=128,col='11,9,7'){const[c,y]=cv(w,h);const g=y.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(${col},${s})`);g.addColorStop(top*.4,`rgba(${col},${s*.8})`);g.addColorStop(top,`rgba(${col},0)`);y.fillStyle=g;y.fillRect(0,0,w,h);
  plumes.forEach(px=>{const X=px*P;y.beginPath();y.moveTo(X-.2*P,h*.72);y.bezierCurveTo(X-.35*P,h*.42,X-.8*P,h*.18,X-1.1*P,0);y.lineTo(X+1.1*P,0);y.bezierCurveTo(X+.8*P,h*.18,X+.35*P,h*.42,X+.2*P,h*.72);y.closePath();const pg=y.createLinearGradient(0,h*.75,0,0);pg.addColorStop(0,`rgba(${col},0)`);pg.addColorStop(.45,`rgba(${col},${s*.6})`);pg.addColorStop(1,`rgba(${col},${Math.min(1,s*.95)})`);y.fillStyle=pg;y.fill()});
  y.globalCompositeOperation='destination-out';y.imageSmoothingEnabled=true;let cells=Math.max(3,Math.round(w/P*2.2));for(let i=0;i<4;i++){const cy=Math.max(2,Math.round(cells*h/w));y.globalAlpha=.6*Math.pow(.72,i);y.drawImage(noise(cells+1,cy+1,true),0,0,w,h);cells*=2}
  x.drawImage(c,0,0)}
function ashLayer(x,w,h,a=.5,P=128){/* pale ash settled on every ledge, thicker low down */
  const[c,y]=cv(w,h);const g=y.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(200,198,192,${a*.35})`);g.addColorStop(1,`rgba(214,212,206,${a})`);y.fillStyle=g;y.fillRect(0,0,w,h);
  y.globalCompositeOperation='destination-out';let cells=Math.max(3,Math.round(w/P*3));for(let i=0;i<4;i++){const cy=Math.max(2,Math.round(cells*h/w));y.globalAlpha=.75*Math.pow(.7,i);y.drawImage(noise(cells+1,cy+1,true),0,0,w,h);cells*=2}
  x.drawImage(c,0,0)}
function charLayer(x,w,h,P=128){/* charring: soft blackened patches and fine alligator cracks */
  for(let i=0;i<w*h/(P*P)*14;i++)blot(x,rnd()*w,rnd()*h*.9,rr(.05,.22)*P,rr(.04,.16)*P,`rgba(5,4,3,${rr(.12,.3).toFixed(2)})`);
  x.lineWidth=Math.max(.6,P/160);for(let i=0;i<w*h/(P*P)*26;i++){let px=rnd()*w,py=rnd()*h*.85;x.strokeStyle=`rgba(0,0,0,${rr(.25,.5).toFixed(2)})`;x.beginPath();x.moveTo(px,py);for(let k=0;k<4;k++){px+=rr(-.06,.06)*P;py+=rr(-.03,.07)*P;x.lineTo(px,py)}x.stroke()}
  x.strokeStyle='rgba(120,100,90,.08)';for(let i=0;i<w*h/(P*P)*8;i++){x.beginPath();const px=rnd()*w,py=rnd()*h;x.moveTo(px,py);x.lineTo(px+rr(-.05,.05)*P,py+rr(0,.05)*P);x.stroke()}}
let renderer=null;const TC=new Map();
/* the retro look (everything except なにか): textures drawn at a quarter of their size and shown with hard pixels,
   vertices that snap to a coarse screen grid, colour cut down to a few bits with an ordered dither */
function lowres(c,o){if(!(typeof CFG!=='undefined'&&CFG.retro)||o.hi)return c;const k=o.lowK||.3,w=Math.max(8,Math.round(c.width*k)),h=Math.max(8,Math.round(c.height*k));if(w>=c.width)return c;const[d,x]=cv(w,h);x.imageSmoothingEnabled=true;x.drawImage(c,0,0,w,h);if(c.userData)d.userData=c.userData;return d}
function T(c,o={}){const rt=typeof CFG!=='undefined'&&CFG.retro&&!o.hi;const t=new THREE.CanvasTexture(lowres(c,o));if(o.srgb!==false)t.encoding=THREE.sRGBEncoding;t.anisotropy=rt?1:Math.min(4,renderer.capabilities.getMaxAnisotropy());if(rt){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter}if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(o.rep[0],o.rep[1])}return t}
/* cached texture: key → canvas painter */
function TX(key,paint,o={}){const k=key+'|'+(o.rep||'')+'|'+(o.srgb===false?0:1);if(TC.has(k))return TC.get(k);tseed=hash(key)|1;const t=T(paint(),o);t.userData={keep:1};TC.set(k,t);return t}

/* per-layer look: 煤 / 灰 / 炭 */
const LOOK=[
  {upper:'#b9b6ae',lower:'#2c3850'/* a faded navy: 0001's blue */,soot:.86,sootTop:.68,fl:[100,94],ft:[8,3,-6],ceilSoot:.55,lamp:'#e9efe9',lampI:1.75,hemi:['#a9b2b0','#2a241e',.16],fog:'#030303',fogD:.075,exp:1.15},
  {upper:'#aaa9a6',lower:'#46506a',soot:.55,sootTop:.62,fl:[118,114],ft:[2,2,1],ceilSoot:.42,lamp:'#dfe8ee',lampI:1.55,hemi:['#b4bcc0','#2e2e2e',.2],fog:'#0b0b0c',fogD:.085,exp:1.1,ash:1},
  {upper:'#4c443e',lower:'#302c29',soot:.95,sootTop:.86,fl:[62,56],ft:[6,0,-4],ceilSoot:.82,lamp:'#ffc2ad',lampI:1.3,hemi:['#8a5a50','#1c0a08',.42],fog:'#040101',fogD:.095,exp:1.25,char:1,red:'#ff4a2a'}];
const LK=()=>LOOK[S?S.layer:0];

/* grime from photographs of real walls, floors and ceilings (assets/photo/grime_*.png: cut from the user's reference sheets,
   made to tile and reduced to twelve dithered greys). Laid over the painted surface in overlay, a tile per ~1.3 m, each tile
   turned and flipped at random so the repeat does not show. */
const GRIME={};for(const k in GRIME_PNG){const im=new Image();im.src=GRIME_PNG[k];GRIME[k]=im}
function grime(x,w,h,P,keys,a=.5,m=1.3){x.save();x.globalCompositeOperation='overlay';x.globalAlpha=a;const t=Math.max(8,m*P|0);
  for(let j=0;j*t<h+t;j++)for(let i=0;i*t<w+t;i++){const im=GRIME[keys[(rnd()*keys.length)|0]];if(!im||!im.complete||!im.width)continue;x.save();x.translate(i*t+t/2,j*t+t/2);x.rotate(((rnd()*4)|0)*Math.PI/2);x.scale(rnd()<.5?-1:1,1);x.drawImage(im,-t/2,-t/2,t,t);x.restore()}
  x.restore()}
function wallPaint(L,wm,hm,o={}){const K=LOOK[L],P=o.ppm||100,w=Math.round(wm*P),h=Math.round(hm*P);const[c,x]=cv(w,h);const band=o.band??1.05,by=h-band*P;
  x.fillStyle=o.upper||K.upper;x.fillRect(0,0,w,h);
  if(band){x.fillStyle=o.lower||K.lower;x.fillRect(0,by,w,h-by);x.fillStyle='rgba(28,30,28,.55)';x.fillRect(0,by-2,w,3);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,by+1,w,1)}
  if(o.tile){/* glazed tile walls (labs, washrooms) */const t=.15*P;x.fillStyle='rgba(30,30,28,.35)';for(let i=0;i*t<w;i++)x.fillRect(i*t-1,0,2,o.tile*P);for(let j=0;j*t<o.tile*P;j++)x.fillRect(0,h-o.tile*P+j*t-1,w,2)}
  x.fillStyle='#33322e';x.fillRect(0,h-.09*P,w,.09*P);
  grain(x,w,h,Math.max(3,Math.ceil(wm*1.6)),6,.6);speck(x,w,h);
  for(let i=0;i<wm*3;i++)blot(x,rnd()*w,rnd()*h,rr(.2,.7)*P,rr(.1,.4)*P,`rgba(${90+rnd()*30|0},${70+rnd()*20|0},42,${rr(.06,.15).toFixed(2)})`);
  for(let i=0;i<wm*20;i++){const sx=rnd()*w,sy=rnd()*h*.55,len=rr(.3,1.6)*P,sw=rr(1,4.5);const g=x.createLinearGradient(0,sy,0,sy+len);const a=rr(.08,.22).toFixed(2);g.addColorStop(0,'rgba(38,30,22,0)');g.addColorStop(.15,`rgba(38,30,22,${a})`);g.addColorStop(1,'rgba(38,30,22,0)');x.fillStyle=g;x.fillRect(sx,sy,sw,len)}
  if(band)for(let i=0;i<wm*.9;i++){const cx=rnd()*w,cy=by+rr(.08,band-.15)*P,r=rr(.03,.14)*P;x.fillStyle='rgba(20,18,15,.25)';blob(x,cx+1,cy+1.5,r);x.fill();x.fillStyle='rgba(128,124,114,.75)';blob(x,cx,cy,r);x.fill()}
  for(let i=0;i<wm*.5;i++){const cx=rnd()*w,cy=rr(.2,.5)*h,r=rr(.04,.12)*P;x.fillStyle='rgba(118,112,102,.6)';blob(x,cx,cy,r);x.fill()}
  wear(x,w,h,P,wm,hm,K,o,by);if(o.hurt)hurtWall(o.hurt,x,w,h,P,wm,hm,K,o,by);
  grime(x,w,h,P,['wall','wall2'],.42);if(band)grime(x,w,h,P,['rust'],.18,1);
  if(o.draw)o.draw(x,P,w,h);
  if(K.char)charLayer(x,w,h,P);
  sootLayer(x,w,h,o.soot??K.soot,o.sootTop??K.sootTop,o.plumes||[],P);
  if(K.ash)ashLayer(x,w,h,.55,P);
  const fg=x.createLinearGradient(0,h,0,h-.4*P);fg.addColorStop(0,'rgba(18,14,10,.6)');fg.addColorStop(1,'rgba(18,14,10,0)');x.fillStyle=fg;x.fillRect(0,h-.4*P,w,.4*P);
  const tg=x.createLinearGradient(0,0,0,.3*P);tg.addColorStop(0,'rgba(8,6,5,.55)');tg.addColorStop(1,'rgba(8,6,5,0)');x.fillStyle=tg;x.fillRect(0,0,w,.3*P);
  if(o.ao){const e=.4*P;[[0,e],[w,w-e]].forEach(([a,b])=>{const g=x.createLinearGradient(a,0,b,0);g.addColorStop(0,'rgba(8,6,5,.5)');g.addColorStop(1,'rgba(8,6,5,0)');x.fillStyle=g;x.fillRect(Math.min(a,b),0,e,h)})}
  return c}
/* what fire and years do to a painted wall: paint lifted off in hard-edged sheets (a pale torn lip, a shadow under it, bare
   render below), cracks that branch, rust running down from fixings, a tide line of soot. Hard edges, not clouds: they are what
   still reads once the texture is a few dozen texels across. */
function wear(x,w,h,P,wm,hm,K,o,by){const flake=(cx,cy,r,st)=>{const n=9+(rnd()*6|0),pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=r*rr(.5,1.15);pts.push([cx+Math.cos(a)*q*st,cy+Math.sin(a)*q])}
    const path=(dx,dy)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a+dx,b+dy):x.moveTo(a+dx,b+dy));x.closePath()};
    const u=Math.max(1.6,P*.018);path(-u*.7,-u);x.fillStyle='rgba(236,230,216,.55)';x.fill();path(u*.6,u);x.fillStyle='rgba(8,7,6,.6)';x.fill();
    path(0,0);const v=K.char?46:K.ash?104:92,q=rr(-10,10);x.fillStyle=`rgb(${v+q+6|0},${v+q|0},${v+q-9|0})`;x.fill();
    x.save();x.clip();x.fillStyle='rgba(30,26,20,.35)';for(let i=0;i<r*r*.05;i++)x.fillRect(cx+rr(-r,r)*st,cy+rr(-r,r),rr(1,3.4),rr(1,3.4));x.fillStyle='rgba(205,196,178,.22)';for(let i=0;i<r*r*.02;i++)x.fillRect(cx+rr(-r,r)*st,cy+rr(-r,r),rr(1,3),rr(1,3));
      const g=x.createLinearGradient(0,cy-r,0,cy+r);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.35,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r*2,cy-r*1.2,r*4,r*2.4);x.restore()};
  const tiled=!!o.tile;
  /* a few big losses, each with a scatter of small ones round it */
  for(let i=0;i<Math.ceil(wm*(o.hurt?.3:.85));i++){const cx=rnd()*w,cy=(rnd()<.45?rr(.04,.3):rr(.45,.95))*h,r=rr(.07,.24)*P;if(tiled&&cy>h-o.tile*P)continue;flake(cx,cy,r,rr(.8,1.8));for(let k=0;k<5;k++)flake(cx+rr(-2.2,2.2)*r,cy+rr(-1.6,1.6)*r,r*rr(.1,.32),rr(.7,1.6))}
  if(o.band!==0)for(let i=0;i<wm*3;i++)flake(rnd()*w,by+rr(-.03,.05)*P,rr(.015,.05)*P,rr(1,2.6));/* the edge of the painted band, chipped by trolleys */
  if(tiled){/* tiles gone from the wall, the mortar bed showing */const t=.15*P,rows=Math.floor(o.tile*P/t);for(let i=0;i<wm*3.4;i++){const a=(rnd()*(w/t)|0)*t,b=h-o.tile*P+(rnd()*rows|0)*t;x.fillStyle=rnd()<.6?'#5b554b':'#40392f';x.fillRect(a+1,b+1,t-2,t-2);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(a+1,b+1,t-2,2.2);x.fillRect(a+1,b+1,2.2,t-2)}
    for(let i=0;i<wm*5;i++){const a=(rnd()*(w/t)|0)*t,b=h-o.tile*P+(rnd()*rows|0)*t;x.fillStyle=`rgba(255,255,250,${rr(.06,.2).toFixed(2)})`;x.fillRect(a+2,b+2,t-4,t-4)}}
  const crack=(px,py,a,n,lw)=>{x.lineWidth=lw;for(let k=0;k<n;k++){const qx=px+Math.cos(a)*rr(.04,.12)*P,qy=py+Math.sin(a)*rr(.04,.12)*P;x.strokeStyle='rgba(10,8,6,.7)';x.beginPath();x.moveTo(px,py);x.lineTo(qx,qy);x.stroke();x.strokeStyle='rgba(235,228,214,.16)';x.beginPath();x.moveTo(px+lw,py+lw*.6);x.lineTo(qx+lw,qy+lw*.6);x.stroke();
      px=qx;py=qy;a+=rr(-.7,.7);if(rnd()<.16&&lw>1)crack(px,py,a+rr(-1,1),n*.5|0,lw*.6)}};
  for(let i=0;i<Math.ceil(wm*.6);i++)crack(rnd()*w,rnd()<.6?0:rr(.3,.9)*h,rr(.7,2.4),8+rnd()*10|0,Math.max(1.4,P*.014));
  for(let i=0;i<wm*.7;i++){/* rust from an old fixing */const sx=rnd()*w,sy=rr(.1,.6)*h,len=rr(.2,.75)*P;x.fillStyle='#1c1512';x.fillRect(sx-2,sy-2,P*.03,P*.03);const g=x.createLinearGradient(0,sy,0,sy+len);g.addColorStop(0,'rgba(116,56,24,.62)');g.addColorStop(1,'rgba(116,56,24,0)');x.fillStyle=g;x.fillRect(sx-1,sy,P*.024,len);x.fillRect(sx+P*.02,sy,P*.01,len*.6)}}
/* no two rooms burnt or rotted the same way. Each has one kind of damage, drawn after the real thing:
   burn: the V a fire climbs up a wall, scoured pale in the middle where even the soot burnt off
   leak: water down from the floor above, a brown rim round each stain and salts where it dried
   mold: black spotting that starts in a low corner and climbs
   lath: plaster gone in one great piece, the blockwork bare behind it
   peel: gloss paint let go in long tongues, curling, a shadow under each
   heat: paint blistered into coins, some burst
   tile: a whole patch of glazed tile dropped off its bed */
const HURT={hall:['leak','burn','peel','lath','mold','heat'],'0cell':'peel','0trap':'burn','0obs':'leak','0duty':'mold','0lab':'tile','0vault':'heat','0mon':'leak','0lounge':'lath','0r0':'heat','0lobby':'burn','0cafe':'burn','0office':'mold','0cult':'tile','0frz':'leak','1cell':'mold','1spec':'tile','1fur':'burn','2cell':'lath','2mir':'heat','2arc':'leak'};
function hurtWall(kind,x,w,h,P,wm,hm,K,o,by){const pale=K.char?'120,102,90':'206,198,182',bare=K.char?'70,58,50':'124,116,104',R=(a,b)=>rr(a,b);
  const jagPath=(cx,cy,rx,ry,n=18,j=.22)=>{x.beginPath();for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=1-j+rnd()*j*2;const X=cx+Math.cos(a)*rx*q,Y=cy+Math.sin(a)*ry*q;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()};
  if(kind==='burn'){for(let n=0;n<Math.max(1,Math.round(wm/3));n++){const cx=R(.2,.8)*w,b=R(.12,.24)*P,t=R(.7,1.05)*P;for(let k=0;k<9;k++){const q=1-k/11;x.fillStyle='rgba(8,6,5,.13)';x.beginPath();x.moveTo(cx-b*q,h);x.lineTo(cx-t*q+R(-6,6),0);x.lineTo(cx+t*q+R(-6,6),0);x.lineTo(cx+b*q,h);x.closePath();x.fill()}
      /* clean burn */for(let k=0;k<5;k++){x.fillStyle=`rgba(${pale},.16)`;jagPath(cx+R(-.05,.05)*P,h*.72,b*(1.5-k*.2),h*(.26-k*.035),16,.16);x.fill()}
      for(let k=0;k<9;k++){x.fillStyle=`rgba(${bare},.8)`;jagPath(cx+R(-.35,.35)*P,h*R(.35,.9),R(.02,.07)*P,R(.02,.06)*P,8,.3);x.fill()}}}
  else if(kind==='leak'){for(let n=0;n<Math.ceil(wm*.55);n++){const cx=R(.05,.95)*w,rx=R(.16,.42)*P,len=R(.5,1.7)*P;const g=x.createLinearGradient(0,0,0,len*1.1);g.addColorStop(0,'rgba(60,44,24,.42)');g.addColorStop(1,'rgba(60,44,24,.08)');
      for(let k=0;k<3;k++){const q=1-k*.24,X=cx+R(-.06,.06)*P;x.beginPath();x.moveTo(X-rx*q,0);x.bezierCurveTo(X-rx*q*1.1,len*.5*q,X-rx*q*.7,len*q,X-rx*q*.1,len*q);x.bezierCurveTo(X+rx*q*.5,len*q*1.02,X+rx*q*1.2,len*.6*q,X+rx*q,0);x.closePath();x.fillStyle=g;x.fill();x.strokeStyle='rgba(84,54,22,.62)';x.lineWidth=P*.013;x.stroke();x.strokeStyle=`rgba(${pale},.3)`;x.lineWidth=P*.007;x.stroke()}
      for(let k=0;k<5;k++){const X=cx+R(-.8,.8)*rx,y=len*R(.5,.95),l=R(.3,1.1)*P;const q=x.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(50,34,16,.5)');q.addColorStop(1,'rgba(50,34,16,0)');x.fillStyle=q;x.fillRect(X,y,R(2,6),l)}}}
  else if(kind==='mold'){for(const s of rnd()<.5?[0,1]:[1]){const cx=s*w,N=wm*420;for(let i=0;i<N;i++){const u=Math.pow(rnd(),1.7),v=Math.pow(rnd(),1.5);if(u+v>1.15)continue;const X=cx+(s?-1:1)*u*w*.62,Y=h-v*h*.8,r=R(.004,.022)*P*(1.25-v);x.fillStyle=`rgba(${rnd()<.75?'12,15,11':'44,52,34'},${R(.35,.8).toFixed(2)})`;x.beginPath();x.arc(X,Y,r,0,7);x.fill()}
      for(let i=0;i<5;i++)blot(x,cx+(s?-1:1)*R(0,.5)*P,h-R(.1,.9)*P,R(.15,.35)*P,R(.12,.3)*P,'rgba(14,18,12,.45)')}}
  else if(kind==='lath'){const cx=R(.22,.78)*w,cy=h*R(.42,.6),rx=Math.min(w*.3,R(.42,.7)*P),ry=R(.42,.66)*P;x.save();jagPath(cx-P*.012,cy-P*.02,rx*1.03,ry*1.03,26,.13);x.restore();
    const pts=[];for(let i=0;i<28;i++){const a=i/28*Math.PI*2,q=R(.84,1.12);pts.push([cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q])}const path=(d,e)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a+d,b+e):x.moveTo(a+d,b+e));x.closePath()};
    path(-P*.012,-P*.016);x.fillStyle=`rgba(${pale},.75)`;x.fill();path(P*.012,P*.018);x.fillStyle='rgba(0,0,0,.6)';x.fill();path(0,0);x.save();x.clip();x.fillStyle=K.char?'#2a221e':'#5a534a';x.fillRect(cx-rx*1.3,cy-ry*1.3,rx*2.6,ry*2.6);
    const bw=.21*P,bh=.075*P;for(let j=-8;j<9;j++)for(let i=-5;i<6;i++){const v=R(-14,14),q=K.char?[78,56,46]:[128,102,84];x.fillStyle=`rgb(${q.map(t=>t+v|0)})`;x.fillRect(cx+i*bw+(j&1)*bw/2,cy+j*bh,bw-P*.014,bh-P*.014);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(cx+i*bw+(j&1)*bw/2,cy+(j+1)*bh-P*.022,bw-P*.014,P*.008)}
    x.lineWidth=P*.07;x.strokeStyle='rgba(0,0,0,.4)';path(P*.02,P*.03);x.stroke();x.restore()}
  else if(kind==='peel'){for(let n=0;n<wm*3.2;n++){const cx=R(.02,.98)*w,y=R(0,.72)*h,l=R(.14,.55)*P,q=R(.03,.09)*P;x.fillStyle=`rgba(${bare},.95)`;x.beginPath();x.moveTo(cx-q,y);x.lineTo(cx+q,y+R(-4,4));x.lineTo(cx+q*.7,y+l);x.lineTo(cx-q*.6,y+l*.9);x.closePath();x.fill();
      /* the tongue itself, folded over at the foot of its scar */const t=l*R(.25,.45);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(cx-q*.7+3,y+l*.9+3,q*1.5,t);const g=x.createLinearGradient(cx-q,0,cx+q,0);g.addColorStop(0,`rgba(${pale},.95)`);g.addColorStop(.6,`rgba(${bare},1)`);g.addColorStop(1,'rgba(30,26,22,1)');x.fillStyle=g;x.beginPath();x.moveTo(cx-q*.7,y+l*.88);x.lineTo(cx+q*.8,y+l*.95);x.lineTo(cx+q*.35,y+l*.9+t);x.lineTo(cx-q*.35,y+l*.9+t*.8);x.closePath();x.fill()}}
  else if(kind==='heat'){for(let n=0;n<wm*1.3;n++){const cx=rnd()*w,cy=R(.08,.8)*h,s=R(.18,.42)*P;for(let i=0;i<26;i++){const a=rnd()*7,d=Math.sqrt(rnd())*s,r=R(.012,.042)*P*(1.2-d/s*.6),X=cx+Math.cos(a)*d*1.4,Y=cy+Math.sin(a)*d;x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.arc(X+r*.25,Y+r*.35,r,0,7);x.fill();
        if(rnd()<.3){x.fillStyle=`rgba(${bare},1)`;jagPath(X,Y,r,r,8,.25);x.fill()}else{const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.1,X,Y,r);g.addColorStop(0,`rgba(${pale},.75)`);g.addColorStop(1,`rgba(${bare},.55)`);x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill()}}}}
  else if(kind==='tile'&&o.tile){const t=.15*P,top=h-o.tile*P,rows=Math.floor(o.tile*P/t);for(let n=0;n<Math.ceil(wm*.45);n++){let a=(rnd()*(w/t)|0),b=(rnd()*rows|0);const N=9+(rnd()*13|0);for(let i=0;i<N;i++){const X=a*t,Y=top+b*t;x.fillStyle=rnd()<.8?'#4f483d':'#6a6254';x.fillRect(X,Y,t,t);x.fillStyle='rgba(150,140,120,.32)';for(let k=1;k<5;k++)x.fillRect(X+2,Y+k*t/5,t-4,1.6);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X,Y,t,2.5);
          const d=rnd()*4|0;a=Math.max(0,Math.min(w/t-1|0,a+[1,-1,0,0][d]));b=Math.max(0,Math.min(rows-1,b+[0,0,1,-1][d]))}}
    /* rust and lime down from the joint above */for(let i=0;i<wm*2;i++){const X=rnd()*w,l=R(.3,.9)*P;const g=x.createLinearGradient(0,top,0,top+l);g.addColorStop(0,'rgba(108,62,26,.5)');g.addColorStop(1,'rgba(108,62,26,0)');x.fillStyle=g;x.fillRect(X,top,R(3,9),l)}}}
/* floor tiles lifted, split and missing */
function brokenTiles(x,w,h,P,t){const nx=Math.max(1,Math.round(w/t)),nz=Math.max(1,Math.round(h/t));for(let k=0;k<nx*nz*.075;k++){const a=(rnd()*nx|0)*t,b=(rnd()*nz|0)*t;
    if(rnd()<.5){x.fillStyle='#2b2822';x.fillRect(a,b,t,t);x.fillStyle='rgba(120,112,98,.3)';for(let i=0;i<14;i++)x.fillRect(a+rnd()*t,b+rnd()*t,rr(2,6),rr(2,5));x.fillStyle='rgba(0,0,0,.6)';x.fillRect(a,b,t,3);x.fillRect(a,b,3,t);x.fillStyle='rgba(220,214,200,.28)';x.fillRect(a,b+t-2,t,2)}
    else{const px=a+rr(.2,.8)*t,py=b+rr(.2,.8)*t;x.strokeStyle='rgba(8,7,6,.75)';x.lineWidth=2;for(let i=0;i<4;i++){const an=i*1.6+rr(-.4,.4);x.beginPath();x.moveTo(px,py);x.lineTo(Math.max(a,Math.min(a+t,px+Math.cos(an)*t)),Math.max(b,Math.min(b+t,py+Math.sin(an)*t)));x.stroke()}
      x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'230,224,210'},.12)`;x.beginPath();x.moveTo(px,py);x.lineTo(a,b);x.lineTo(a+t,b);x.closePath();x.fill()}}}
function floorPaint(L,wm,dm,o={}){const K=LOOK[L],P=o.ppm||100,w=Math.round(wm*P),h=Math.round(dm*P);const[c,x]=cv(w,h),[rc,r]=cv(w,h);const t=(o.tile||.3)*P;
  for(let i=0;i*t<w;i++)for(let j=0;j*t<h;j++){const v=rr(-6,6),b=(i+j)%2?K.fl[0]:K.fl[1];x.fillStyle=`rgb(${b+v+K.ft[0]|0},${b+v+K.ft[1]|0},${b+v+K.ft[2]|0})`;x.fillRect(i*t,j*t,t,t)}
  x.fillStyle='rgba(22,20,16,.55)';for(let i=0;i*t<=w;i++)x.fillRect(i*t-1,0,2,h);for(let j=0;j*t<=h;j++)x.fillRect(0,j*t-1,w,2);
  grain(x,w,h,Math.ceil(wm*1.5),6,.42);speck(x,w,h,.2);brokenTiles(x,w,h,P,t);
  r.fillStyle='#d8d8d8';r.fillRect(0,0,w,h);grain(r,w,h,Math.ceil(wm*2),4,.3,'source-over');
  for(let i=0;i<wm*dm*.5;i++)blot(x,rnd()*w,rnd()*h,rr(.3,.9)*P,rr(.2,.7)*P,`rgba(10,8,6,${rr(.25,.55).toFixed(2)})`);
  const wet=o.wet??(K.ash?.08:.25);
  for(let i=0;i<wm*dm*wet;i++){const cx=rnd()*w,cy=rnd()*h,rx=rr(.2,.7)*P,ry=rr(.12,.4)*P;blot(x,cx,cy,rx,ry,'rgba(6,7,8,.45)');r.save();r.translate(cx,cy);r.scale(1,ry/rx);const g=r.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'#5c5c5c');g.addColorStop(.7,'#7a7a7a');g.addColorStop(1,'rgba(216,216,216,0)');r.fillStyle=g;r.beginPath();r.arc(0,0,rx,0,7);r.fill();r.restore()}
  for(let i=0;i<wm*dm*40;i++){x.fillStyle=`rgba(${rnd()<.5?'20,18,15':'150,145,135'},${rr(.2,.6).toFixed(2)})`;const s=rr(1,3.5);x.fillRect(rnd()*w,rnd()*h,s,s*rr(.5,1.2))}
  grime(x,w,h,P,['floor','wall'],.38,1.8);
  if(K.ash)ashLayer(x,w,h,.75,P);
  if(K.char)for(let i=0;i<wm*dm*6;i++){x.fillStyle=`rgba(4,3,2,${rr(.3,.7).toFixed(2)})`;blob(x,rnd()*w,rnd()*h,rr(.05,.25)*P);x.fill()}
  if(o.edge){const e=.45*P;const g1=x.createLinearGradient(0,0,e,0);g1.addColorStop(0,'rgba(10,8,6,.6)');g1.addColorStop(1,'rgba(10,8,6,0)');x.fillStyle=g1;x.fillRect(0,0,e,h);const g2=x.createLinearGradient(w,0,w-e,0);g2.addColorStop(0,'rgba(10,8,6,.6)');g2.addColorStop(1,'rgba(10,8,6,0)');x.fillStyle=g2;x.fillRect(w-e,0,e,h);
    if(o.edge>1){const g3=x.createLinearGradient(0,0,0,e);g3.addColorStop(0,'rgba(10,8,6,.6)');g3.addColorStop(1,'rgba(10,8,6,0)');x.fillStyle=g3;x.fillRect(0,0,w,e)}}
  return{map:c,rough:rc}}
function ceilPaint(L,wm,dm,o={}){const K=LOOK[L],P=o.ppm||80,w=Math.round(wm*P),h=Math.round(dm*P);const[c,x]=cv(w,h);const t=.6*P;
  x.fillStyle=K.ash?'#b4b2ac':'#a7a398';x.fillRect(0,0,w,h);grain(x,w,h,Math.ceil(wm*2),5,.5);speck(x,w,h,.2);
  for(let i=0;i*t<w;i++)for(let j=0;j*t<h;j++){if(rnd()<(o.miss??.08)){x.fillStyle='#070605';x.fillRect(i*t+2,j*t+2,t-4,t-4)}else if(rnd()<.3){x.fillStyle=`rgba(80,62,40,${rr(.1,.3).toFixed(2)})`;blob(x,i*t+t/2,j*t+t/2,t*.4);x.fill()}}
  grime(x,w,h,P,['ceil'],.6,.6);x.fillStyle='rgba(150,148,140,.6)';for(let i=0;i*t<=w;i++)x.fillRect(i*t-1.5,0,3,h);for(let j=0;j*t<=h;j++)x.fillRect(0,j*t-1.5,w,3);
  x.fillStyle=`rgba(10,8,6,${K.ceilSoot})`;x.fillRect(0,0,w,h);if(K.char)charLayer(x,w,h,P);return c}
function paintPanel(w,h,base,o={}){const[c,x]=cv(w,h);x.fillStyle=base;x.fillRect(0,0,w,h);const gx=GFX();grain(x,w,h,6,5,(o.g??.45)*(gx?.5:1));speck(x,w,h,gx?.24:.14);
  if(gx&&!o.clean){const mn=Math.min(w,h);const eg=(a,b,cw,ch,q)=>{x.fillStyle=q;x.fillRect(a,b,cw,ch)};
    for(let i=0;i<26;i++){/* paint rubbed and chipped along the edges, where hands and trolleys reach */const sd=rnd()*4|0,L=rr(.02,.11)*mn,d=rr(.006,.028)*mn;const u=rnd();const X=sd<2?u*w:sd<3?0:w-d,Y=sd<2?(sd?h-d:0):u*h;eg(X,Y,sd<2?L:d,sd<2?d:L,rnd()<.55?'rgba(26,20,16,.7)':'rgba(200,190,172,.4)')}
    for(let i=0;i<5;i++){const cx=rnd()*w,cy=rr(.35,1)*h,r=rr(.015,.05)*mn;x.fillStyle='rgba(232,224,208,.3)';blob(x,cx-1,cy-1.5,r*1.08,7);x.fill();x.fillStyle=o.rust?'rgba(74,40,24,.85)':'rgba(40,36,30,.7)';blob(x,cx,cy,r,7);x.fill()}
    for(let i=0;i<3;i++){const cx=rnd()*w,sy=rr(0,.5)*h,l=rr(.2,.5)*h;const g=x.createLinearGradient(0,sy,0,sy+l);g.addColorStop(0,'rgba(24,18,12,.4)');g.addColorStop(1,'rgba(24,18,12,0)');x.fillStyle=g;x.fillRect(cx,sy,rr(1.5,5),l)}}
  if(o.scratch)for(let i=0;i<o.scratch;i++){x.strokeStyle=`rgba(${rnd()<.5?'230,225,210':'30,26,20'},${rr(.08,.25).toFixed(2)})`;x.lineWidth=rr(.6,1.5);x.beginPath();const sx=rnd()*w,sy=rnd()*h;x.moveTo(sx,sy);x.lineTo(sx+rr(-40,40),sy+rr(-8,8));x.stroke()}
  if(o.rust)for(let i=0;i<o.rust;i++)blot(x,rnd()*w,h*rr(.7,1),rr(6,22),rr(4,14),`rgba(110,58,28,${rr(.25,.5).toFixed(2)})`);
  if(o.draw)o.draw(x,w,h);
  const L=S?S.layer:0;if(LOOK[L].char&&!o.clean)charLayer(x,w,h,Math.max(w,h)/2);
  if(o.soot!==0)sootLayer(x,w,h,o.soot??.6,o.sootTop??.6,[],h/2);if(LOOK[L].ash&&!o.clean)ashLayer(x,w,h,.45,h/2);return[c,x]}
function paper(w,h,tone='#e4dccb'){const[c,x]=cv(w,h);x.fillStyle=tone;x.fillRect(0,0,w,h);grain(x,w,h,4,4,.35);const g=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.75);g.addColorStop(0,'rgba(120,90,50,0)');g.addColorStop(1,'rgba(110,78,40,.45)');x.fillStyle=g;x.fillRect(0,0,w,h);return[c,x]}
function burnEdge(x,w,h,amt=.5){x.save();x.globalCompositeOperation='source-atop';for(let i=0;i<6;i++){const cx=rnd()<.5?rr(0,w*.2):rr(w*.8,w),cy=rnd()<.5?rr(0,h*.2):rr(h*.8,h);blot(x,cx,cy,rr(.15,.35)*w,rr(.15,.35)*h,`rgba(30,18,8,${amt})`)}x.restore()}
function lines(x,arr,X,Y,lh,font,col){x.font=font;x.fillStyle=col;arr.forEach((t,i)=>x.fillText(t,X,Y+i*lh))}
function plate(t,o={}){const w=o.w||256,h=o.h||96;const[c,x]=cv(w,h);x.fillStyle=o.bg||'#2f4a3e';x.fillRect(0,0,w,h);grain(x,w,h,6,3,.35);x.fillStyle=o.fg||'#e8e4da';x.font=`700 ${o.fs||52}px ${o.font||SANS}`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,o.sub?h*.4:h/2+2);
  if(o.sub){x.font=`500 ${o.subfs||18}px ${SANS}`;x.fillText(o.sub,w/2,h*.8)}if(o.soot!==0)sootLayer(x,w,h,o.soot??.5,.8,[],h);return c}
function graffiti(t,o={}){const fs=o.fs||64,w=o.w||Math.round(fs*[...t].length*1.05+40),h=o.h||Math.round(fs*1.6);const[c,x]=cv(w,h);x.font=`${o.wt||600} ${fs}px ${o.font||HF.subj}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=o.col||'#141210';
  x.globalAlpha=o.a??.85;x.fillText(t,w/2,h/2);x.globalCompositeOperation='destination-out';x.globalAlpha=.5;x.drawImage(noise(w/6,h/6,true),0,0,w,h);return c}
function exitSignTex(){const w=320,h=120;const[c,x]=cv(w,h);x.fillStyle='#1f8a4a';x.fillRect(0,0,w,h);x.fillStyle='#f1f7ef';x.font=`700 54px ${SANS}`;x.textAlign='center';x.textBaseline='middle';x.fillText('非常口',w/2+40,h/2+3);
  x.fillRect(22,20,60,80);x.fillStyle='#1f8a4a';x.fillRect(32,30,40,70);x.fillStyle='#f1f7ef';x.beginPath();x.arc(58,46,7,0,7);x.fill();x.fillRect(48,56,14,22);x.fillRect(40,74,8,22);x.fillRect(60,72,8,20);return c}

/* ───────── renderer & scene graph helpers ───────── */
/* floors: per-pixel Phong so wet patches catch the lamps; specular map = inverted roughness */
function invC(c){const[o,x]=cv(c.width,c.height);x.filter='invert(1)';x.drawImage(c,0,0);x.filter='none';x.globalCompositeOperation='multiply';x.fillStyle='#8a8a8a';x.fillRect(0,0,o.width,o.height);return o}
const RETRO={snap:{value:new THREE.Vector2(320,240)}};
RETRO.aff={value:0};/* off: up close it made walls swim and felt sick */
/* affine texture mapping, like the first PlayStation: the texture is interpolated across the screen without perspective,
   so it swims a little on surfaces close to the eye. uAff blends it in (0 = correct, 1 = full PS1) */
function retro(m){if(!(typeof CFG!=='undefined'&&CFG.retro))return m;m.onBeforeCompile=sh=>{sh.uniforms.uSnap=RETRO.snap;sh.uniforms.uAff=RETRO.aff;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 uSnap;varying vec3 vAff;').replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_UV\nvAff=vec3(vUv*gl_Position.w,gl_Position.w);\n#endif');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uAff;varying vec3 vAff;').replace('#include <map_fragment>','#ifdef USE_MAP\nvec4 texelColor=texture2D(map,mix(vUv,vAff.xy/vAff.z,uAff));texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;\n#endif');
    };m.customProgramCacheKey=()=>'retro';return m}
const FM=(map,spec)=>retro(new THREE.MeshPhongMaterial({map,bumpMap:GFX()?map:null,bumpScale:.012,specularMap:spec,specular:new THREE.Color('#b8b8b8'),shininess:38}));
/* Lambert everywhere else: about half the per-pixel cost of the PBR shader, which matters on weak GPUs */
const M=o=>{o=Object.assign({},o);const met=o.metalness||0,relief=o.relief||0;delete o.relief;['roughness','metalness','roughnessMap','envMap'].forEach(k=>delete o[k]);for(const k in o)if(o[k]===undefined)delete o[k];
  if(met>.3&&!o.map&&o.color){const cc=new THREE.Color(o.color);cc.multiplyScalar(1-met*.25);o.color=cc}
  /* nothing in this building is clean: a plain-coloured part gets a worn, stained surface tinted by its colour */
  const clean=o.clean;delete o.clean;if(!clean&&!o.map&&!o.transparent&&!o.emissive&&o.color!==undefined&&typeof S!=='undefined'&&S){o.map=grimeTex(hash(String(o.color instanceof THREE.Color?o.color.getHexString():o.color))%3,met>.3)}
  if(!GFX())return retro(new THREE.MeshLambertMaterial(o));
  /* lit per pixel: at 240 lines it costs next to nothing, and light falls off across a wall instead of between its corners */
  const pm=new THREE.MeshPhongMaterial(o);pm.specular.set(met>.3?'#262624':'#0b0b0b');pm.shininess=met>.3?26:12;
  if(relief&&o.map){pm.bumpMap=o.map;pm.bumpScale=relief}
  return retro(pm)};
function grimeTex(v,metal){return TX('grime'+S.layer+':'+v+(metal?'m':''),()=>{const[c]=paintPanel(128,128,'#ece9e1',{soot:.45,sootTop:.35,scratch:metal?22:8,rust:metal?2:0,g:.6,draw:(x,w,h)=>{
    for(let i=0;i<4;i++)blot(x,rr(0,w),rr(0,h),rr(10,34),rr(8,26),`rgba(70,58,44,${rr(.18,.4).toFixed(2)})`);
    for(let i=0;i<5;i++){x.fillStyle=`rgba(40,32,24,${rr(.06,.16).toFixed(2)})`;x.fillRect(rr(0,w),rr(h*.3,h),rr(1,3),rr(10,50))}/* drips */
    const m=w*.14;[[0,0,w,m,0,0,0,m],[0,h-m,w,m,0,h,0,h-m],[0,0,m,h,0,0,m,0],[w-m,0,m,h,w,0,w-m,0]].forEach(([a,b,cw,ch,x0,y0,x1,y1])=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(30,24,16,.42)');g.addColorStop(1,'rgba(30,24,16,0)');x.fillStyle=g;x.fillRect(a,b,cw,ch)});
    if(metal){x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(rr(0,w),0);x.lineTo(rr(0,w),h);x.stroke()}}}});return c})}
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),C=(a,b,h,s=16,hs=1,open=false)=>new THREE.CylinderGeometry(a,b,h,s,hs,open),PS=(w,h)=>new THREE.PlaneGeometry(w,h,Math.max(1,Math.round(w/.3)),Math.max(1,Math.round(h/.3))),PL=(w,h)=>new THREE.PlaneGeometry(w,h);
let CS=null,GLOWT=null,TWT=null;
function eng0(){if(renderer)return true;try{
  renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  E.res=resMax();renderer.setPixelRatio(E.res);renderer.debug.checkShaderErrors=location.hash==='#debug';/* asking for the log stalls until the shader is done */renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=false;renderer.domElement.id='gl';stage.insertBefore(renderer.domElement,scene);
  const[c,x]=cv(128,128);const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.6,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);CS=new THREE.CanvasTexture(c);
  new ResizeObserver(()=>eResize()).observe(stage);eResize();requestAnimationFrame(frame);return true}catch(e){console.error(e);return false}}
function eResize(){if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);if(E.cam){E.cam.aspect=w/h;E.cam.updateProjectionMatrix()}E.dirty=true}

const E={sc:null,cam:null,loc:null,kind:null,hs:[],anims:[],lamps:[],dirty:true,nks:[],blocks:[],hemis:[],dark:0,gaze:{x:0,y:0,tx:0,ty:0},P:{x:0,z:0,yaw:0,pitch:0,v:0,s:0,w:0,bob:0},keys:new Set(),hover:null,mouse:{x:0,y:0,in:false},t:0,stepT:0,frozen:false};
function disposeScene(sc){if(!sc)return;sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isLight&&o.shadow&&o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}const m=o.material;if(m){(Array.isArray(m)?m:[m]).forEach(mm=>{for(const k of['map','emissiveMap','alphaMap','bumpMap','specularMap'])if(mm[k]&&!(mm[k].userData&&mm[k].userData.keep))mm[k].dispose();mm.dispose()})}
  if(o.skeleton)o.skeleton.dispose()/* the bones ride in a texture of their own */})}

/* build context handed to every location */
function makeCtx(sc,L,f){
  const c={sc,L,f,K:LOOK[L]};
  c.add=(geo,mat,x0,y0,z0,o={})=>{const m=new THREE.Mesh(geo,mat);m.position.set(x0,y0,z0);if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;m.castShadow=o.cast!==false;m.receiveShadow=o.recv!==false;(o.to||sc).add(m);return m};
  c.g=(x0=0,y0=0,z0=0,ry=0,to)=>{const g=new THREE.Group();g.position.set(x0,y0,z0);g.rotation.y=ry;(to||sc).add(g);return g};
  c.contact=(w,d,x0,z0,o=.85,to)=>{const m=new THREE.Mesh(PL(w,d),new THREE.MeshBasicMaterial({map:CS,transparent:true,depthWrite:false,opacity:o}));m.rotation.x=-Math.PI/2;m.position.set(x0,.006,z0);(to||sc).add(m);return m};
  c.hs=(obj,id,label,act,o={})=>{if(/^r\d$/.test(id)&&!S.records.includes(id))setTimeout(()=>{if(obj.parent)c.glow(obj,{k:.45,s:.8})});obj.traverse(m=>{m.userData.hs=id});E.hs.push({obj,id,label,act,range:o.range,far:o.far});
    if(o.box){let sz=new THREE.Vector3(),ct=new THREE.Vector3();if(Array.isArray(o.box)){sz.set(o.box[0],o.box[1],o.box[2]);ct.set(o.box[3],o.box[4],o.box[5])}else{obj.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(obj);bb.getSize(sz);bb.getCenter(ct)}
      const hb=new THREE.Mesh(B(sz.x+.02,sz.y+.02,sz.z+.02),new THREE.MeshBasicMaterial({visible:false}));hb.position.copy(ct);hb.userData.hs=id;sc.add(hb)}return obj};
  c.anim=fn=>E.anims.push(fn);
  /* things you can take give off a faint, slow pulse of light, so a key on a dark floor can still be found */
  c.glow=(obj,o={})=>{{let r=obj;while(r.parent)r=r.parent;r.updateMatrixWorld(true)}/* the parents' transforms too, or a key on a shelf glows somewhere else */const bb=new THREE.Box3().setFromObject(obj);if(bb.isEmpty())return obj;const ct=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3());
    if(!GLOWT){/* a chunky pixel halo, like an old console's pickup sparkle */const[cc,x]=cv(12,12);for(let jj=0;jj<12;jj++)for(let ii=0;ii<12;ii++){const d=Math.hypot(ii-5.5,jj-5.5)/6;if(d>1)continue;const a=Math.round((1-d)*4)/4;x.fillStyle=`rgba(255,${200+40*a|0},${120+80*a|0},${a.toFixed(2)})`;x.fillRect(ii,jj,1,1)}GLOWT=new THREE.CanvasTexture(cc);GLOWT.magFilter=GLOWT.minFilter=THREE.NearestFilter;GLOWT.generateMipmaps=false}
    const sm=new THREE.SpriteMaterial({map:GLOWT,color:o.col||'#ffa540',transparent:true,depthWrite:false,depthTest:o.s>3,blending:THREE.AdditiveBlending,opacity:.6,toneMapped:false,fog:false});const sp=new THREE.Sprite(sm);const r=Math.max(.36,Math.min(.8,Math.max(sz.x,sz.y,sz.z)*2.4))*(o.s||1);sp.scale.set(r,r,1);sp.position.copy(ct);sp.raycast=()=>{};if(!(o.s>3))sp.layers.set(1);/* drawn after the colour grade, so it stays warm against the cold rooms */sc.add(sp);
    const ems=[];obj.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive){m.material=m.material.clone();ems.push(m.material)}});const k=o.k??1,ph=Math.random()*6;
    /* a pixel star that blinks on and off: you can pick this up */
    let tw=null;if(!(o.s>3)){if(!TWT){const[cc,x]=cv(9,9);x.fillStyle='#fff';x.fillRect(4,0,1,9);x.fillRect(0,4,9,1);x.fillRect(3,3,3,3);TWT=new THREE.CanvasTexture(cc);TWT.magFilter=TWT.minFilter=THREE.NearestFilter}
      tw=new THREE.Sprite(new THREE.SpriteMaterial({map:TWT,color:'#fff3cc',transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));tw.scale.set(.09,.09,1);tw.position.copy(ct);tw.position.y+=sz.y*.5+.04;tw.raycast=()=>{};tw.renderOrder=5;tw.layers.set(1);sc.add(tw)}
    c.anim((dt,t)=>{if(!obj.parent){sp.visible=false;if(tw)tw.visible=false;return false}const p=.5+.5*Math.sin(t*2.4+ph);sm.opacity=(.45+.55*p)*k;if(tw){const q=(t*.7+ph)%1.6;tw.visible=q<.7;const z=q<.7?Math.sin(q/.7*Math.PI):0;tw.scale.set(.04+.12*z,.04+.12*z,1);tw.material.rotation=t*2}ems.forEach(e=>e.emissive.setRGB(.22*p*k,.17*p*k,.1*p*k));return true});return obj};
  c.paper=(x0,z0,rot,o={})=>{const t=TX('paperfloor',floorPaperTex);
    return c.add(PL(o.w||.21,o.h||.29),M({map:t,side:THREE.DoubleSide,roughness:.85}),x0,(o.y||.007),z0,{rx:-Math.PI/2,rz:rot,cast:false})};
  c.billboard=(key,x0,y0,z0,h,o={})=>{const g=c.g(x0,y0,z0,o.ry||0);const mat=new THREE.MeshLambertMaterial({transparent:true,alphaTest:.03,side:THREE.DoubleSide,emissive:new THREE.Color(o.glow||'#262626'),opacity:o.opacity??1,depthWrite:o.depthWrite!==false});
    const m=new THREE.Mesh(PL(1,1),mat);m.visible=false;g.add(m);const a=ART[key].v;let hh=h,wd=h*a[2]/a[3];if(o.maxW&&wd>o.maxW){hh*=o.maxW/wd;wd=o.maxW}
    const flat=()=>artTex(key).then(t=>{mat.map=t;mat.emissiveMap=t;mat.needsUpdate=true;m.scale.set(o.flip?-wd:wd,hh,1);m.position.y=o.top?-hh/2:hh/2;m.visible=true;E.dirty=true});
    if(o.flat!==true&&/^(n\d+|rabbit|tendril|setsu|mini)$/.test(key)){mat.transparent=!!o.fade;nkSolid(g,mat,key,h,o).then(ok=>{if(!ok)flat()})}else flat();
    g.userData.mesh=m;g.userData.mat=mat;
    /* なにか always turn to face you: slowly, so you can catch them doing it */
    const nkf=o.face&&!/^(n\d+|tendril)$/.test(key);/* なにか keep their bodies still: only the neck turns (nk3d.js) */if(nkf){let first=1;const wp=new THREE.Vector3(),pq=new THREE.Quaternion(),eu=new THREE.Euler();
      c.anim(dt=>{if(!E.cam||!g.visible||!g.parent)return false;g.getWorldPosition(wp);g.parent.getWorldQuaternion(pq);eu.setFromQuaternion(pq,'YXZ');
        const ty=Math.atan2(E.cam.position.x-wp.x,E.cam.position.z-wp.z)-eu.y;let d=ty-g.rotation.y;d=((d+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
        if(first||o.face){g.rotation.y+=d;first=0;return Math.abs(d)>.003}if(Math.abs(d)<.003)return false;g.rotation.y+=d*Math.min(1,(dt||.016)*1.6);return true})}
    if(o.nk)E.nks.push({g,r:o.nk});return g};
  c.zoomable=(obj,label,pos,at)=>c.hs(obj,'zoom:'+label,label+'（近づいて見る）',()=>{if(E.zoom)return;E.zoom={pos,at};sfx.step&&sfx.step();E.dirty=true;hud()},{});
  c.block=(x0,z0,x1,z1)=>E.blocks.push([Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1)]);
  c.solid=(obj,p=0)=>{obj.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(obj);c.block(bb.min.x-p,bb.min.z-p,bb.max.x+p,bb.max.z+p);return obj};
  return c}

/* SVG art → texture (cached) */
const ATC=new Map();
function artTex(key,px=512){if(ATC.has(key))return ATC.get(key);const a=ART[key],[vx,vy,vw,vh]=a.v,ww=Math.round(px*vw/vh),hh=px;
  const p=new Promise(res=>{const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${ww}" height="${hh}">${a.b}</svg>`;const img=new Image();
    img.onload=()=>{const[c,x]=cv(ww+8,hh+8);x.drawImage(img,4,4,ww,hh);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.userData={keep:1};res(t)};
    img.onerror=()=>{const[c]=cv(4,4);res(new THREE.CanvasTexture(c))};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
  ATC.set(key,p);return p}

/* lamp: ceiling fluorescent fixture with optional light */
function lamp(c,x0,y0,z0,o={}){const K=c.K,on=o.on!==false;const g=c.g(x0,y0,z0,o.ry||0);
  const fix=M({map:TX(`fix${c.L}`,()=>paintPanel(128,64,'#b5b0a4',{soot:.7,sootTop:.9,rust:3,g:.5})[0])});c.add(B(.2,.06,1.25),fix,0,-.03,0,{to:g,cast:false});
  const tube=on?new THREE.MeshStandardMaterial({color:'#fff',emissive:new THREE.Color(o.color||K.lamp),emissiveIntensity:1.3}):M({color:'#666',roughness:.4});
  c.add(C(.014,.014,1.18,8),tube,0,-.07,0,{rx:Math.PI/2,to:g,cast:false});
  if(o.hang){g.rotation.z=o.hang;g.position.y-=.25}
  const shaft=on&&o.light!==false?lampShaft(c,x0,y0,z0,o.ry||0,o.color||K.lamp):null;
  if(o.pool){const src={pos:new THREE.Vector3(x0,y0-.18,z0),color:new THREE.Color(o.color||K.lamp),base:(o.i||K.lampI),light:null,tube,shaft,flick:o.flick??.06,f:1,lit:on&&o.light!==false};E.lamps.push(src);return g}
  let light=null;if(on&&o.light!==false){light=new THREE.PointLight(o.color||K.lamp,(o.i||K.lampI),o.dist||8,2);light.position.set(x0,y0-.18,z0);
    if(o.shadow){light.castShadow=true;light.shadow.mapSize.set(512,512);light.shadow.bias=-.004;light.shadow.radius=4;light.shadow.camera.near=.1}c.sc.add(light)}
  E.lamps.push({light,tube,shaft,base:light?light.intensity:0,flick:o.flick??.06,f:1,pos:new THREE.Vector3(x0,y0-.18,z0)});return g}

/* smoke still hangs in the air: under a working lamp it shows as a faint column of light */
let SHG=null;function lampShaft(c,x0,y0,z0,ry,col){if(!GFX())return null;
  if(!SHG){SHG=new THREE.CylinderGeometry(.2,.95,2.1,14,1,true);SHG.translate(0,-1.05,0);SHG.dispose=()=>{}}
  const m=new THREE.Mesh(SHG,new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(col)},uO:{value:1}},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'varying vec3 vN,vV;varying float vH;void main(){vH=uv.y;vN=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);vV=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform vec3 uC;uniform float uO;varying vec3 vN,vV;varying float vH;void main(){float e=abs(dot(normalize(vN),normalize(vV)));float d=length(vV);gl_FragColor=vec4(uC,uO*.17*pow(clamp(e,0.,1.),2.6)*pow(clamp(vH,0.,1.),1.9)*smoothstep(.5,2.2,d));}'}));
  m.scale.z=1.35;  m.position.set(x0,y0-.08,z0);m.rotation.y=ry;m.castShadow=false;m.raycast=()=>{};c.sc.add(m);return m}

/* room shell: x∈[-W/2,W/2], z∈[0(back wall),D(front)], camera stands near z=D */
function shell(c,W,D,H,o={}){const L=c.L,k=o.key||'r',Dx=D+.4;
  const wm=(wm,pl,sd)=>M({map:TX(`w${L}${k}${sd}${wm}`,()=>wallPaint(L,wm,H,Object.assign({plumes:pl,ppm:150,ao:1,hurt:HURT[L+k]},o.wall||{})),{lowK:.42}),relief:.014});
  c.add(PS(W,H),wm(W,o.pb||[W*.6],'b'),0,H/2,0,{cast:false});
  c.add(PS(Dx,H),wm(Dx,o.pl||[Dx*.4],'l'),-W/2,H/2,Dx/2,{ry:Math.PI/2,cast:false});
  c.add(PS(Dx,H),wm(Dx,o.pr||[Dx*.7],'r'),W/2,H/2,Dx/2,{ry:-Math.PI/2,cast:false});
  const ft=TX(`f${L}${k}${W}${Dx}`,()=>{const f=floorPaint(L,W,Dx,Object.assign({edge:2},o.floor||{}));f.map.userData={r:f.rough};return f.map});
  const fr=TX(`fr${L}${k}${W}${Dx}`,()=>invC(ft.image.userData.r),{srgb:false});
  c.add(PS(W,Dx),FM(ft,fr),0,0,Dx/2,{rx:-Math.PI/2,cast:false});
  c.add(PS(W,Dx),M({map:TX(`c${L}${k}${W}${Dx}`,()=>ceilPaint(L,W,Dx,o.ceil||{}))}),0,H,Dx/2,{rx:Math.PI/2,cast:false});
  const K=c.K;const hm=new THREE.HemisphereLight(K.hemi[0],K.hemi[1],K.hemi[2]);c.sc.add(hm);E.hemis.push({l:hm,b:hm.intensity});
  const fill=new THREE.PointLight('#c9b79a',.32,9,2);fill.position.set(0,1.6,D+1);c.sc.add(fill);E.hemis.push({l:fill,b:fill.intensity});
  if(K.red){const r=new THREE.PointLight(K.red,.5,6,2);r.position.set(W/2-.3,H-.3,D*.5);c.sc.add(r)}
  if(GFX())dressRoom(c,W,D,H,k);
  return{W,D,H}}

/* hall shell: x∈[-W/2,W/2], z from z0 (start) down to z1 (far end) */
function hall(c,W,H,z0,z1,o={}){const L=c.L,Lg=z0-z1,k=o.key||'h';
  const vari=[0,1,2,3].map(i=>M({map:TX(`hw${L}${k}${i}`,()=>wallPaint(L,3,H,Object.assign({plumes:rnd()<.6?[rr(.6,2.4)]:[],ppm:128,hurt:HURT.hall[(i+L*2)%6]},o.wall||{})),{lowK:.45}),relief:.014}));
  for(let i=0;i<Lg/3;i++){const z=z0-1.5-i*3;c.add(PS(3,H),vari[(hash(k+i)%4)],-W/2,H/2,z,{ry:Math.PI/2,cast:false});c.add(PS(3,H),vari[(hash(k+'r'+i)%4)],W/2,H/2,z,{ry:-Math.PI/2,cast:false})}
  const ft=TX(`hf${L}${k}${W}`,()=>{const f=floorPaint(L,W,6,{edge:1});f.map.userData={r:f.rough};return f.map},{rep:[1,Lg/6]});
  const fr=TX(`hfr${L}${k}${W}`,()=>invC(ft.image.userData.r),{srgb:false,rep:[1,Lg/6]});
  c.add(PS(W,Lg),FM(ft,fr),0,0,(z0+z1)/2,{rx:-Math.PI/2,cast:false});
  c.add(PS(W,Lg),M({map:TX(`hc${L}${k}${W}`,()=>ceilPaint(L,W,6,{miss:.12}),{rep:[1,Lg/6]})}),0,H,(z0+z1)/2,{rx:Math.PI/2,cast:false});
  if(o.ends!==false){c.add(PS(W,H),M({map:TX(`he${L}${k}a${W}`,()=>wallPaint(L,W,H,{}))}),0,H/2,z0,{ry:Math.PI,cast:false});c.add(PS(W,H),M({map:TX(`he${L}${k}b${W}`,()=>wallPaint(L,W,H,{band:0}))}),0,H/2,z1,{cast:false})}
  /* pipes, tray, brackets */
  const rust=M({map:TX(`pipe${L}`,()=>paintPanel(256,64,'#7a4e34'/* copper, sooted */,{rust:30,g:.6,soot:0})[0],{rep:[Lg/2,1]}),metalness:.4,roughness:.6}),steel=M({map:TX(`hst${L}`,()=>paintPanel(128,128,'#7d7a72',{rust:8,soot:.6,g:.55})[0])});
  c.add(C(.06,.06,Lg,14),rust,W/2-.38,H-.16,(z0+z1)/2,{rx:Math.PI/2,cast:false});c.add(C(.035,.035,Lg,10),steel,W/2-.58,H-.1,(z0+z1)/2,{rx:Math.PI/2,cast:false});
  c.add(B(.32,.04,Lg),M({color:'#3a3935',metalness:.4,roughness:.6}),-W/2+.58,H-.12,(z0+z1)/2,{cast:false});
  for(let z=z0-1;z>z1;z-=2)c.add(B(.6,.03,.04),steel,W/2-.5,H-.06,z,{cast:false});
  const K=c.K;const hm=new THREE.HemisphereLight(K.hemi[0],K.hemi[1],K.hemi[2]*1.1);c.sc.add(hm);E.hemis.push({l:hm,b:hm.intensity});
  /* fixtures every 4 m; every other one carries a light */
  const lamps=[];let k2=0;for(let z=z0-2.5;z>z1+.5;z-=4,k2++){const dead=(o.dead||[]).includes(k2)||(hash(k+'L'+k2+S.seed)%7===0);const red=K.red&&k2%2===1;
    lamp(c,0,H,z,{pool:1,on:!dead,light:!dead&&(k2%2===0||red),color:red?K.red:undefined,i:red?.9:undefined,flick:k2===2?.12:.04});}
  if(GFX())dressHall(c,W,H,z0,z1,k,steel);
  return{W,H,z0,z1}}

/* structure overhead: beams, sagging cable, a panel hanging by one corner. All above head height, clear of doors and signs */
function sagCable(c,a,b,sag,r=.012){const mid=a.clone().add(b).multiplyScalar(.5);mid.y-=sag;c.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,mid,b),7,r,4,false),MAT.black||M({color:'#0a0a0a'}),0,0,0,{recv:false}).userData.nohit=1}
function dressHall(c,W,H,z0,z1,k,steel){mats();const r=rng(hash('dress'+c.L+k)),V=(x,y,z)=>new THREE.Vector3(x,y,z);const conc=M({map:TX('beam'+c.L,()=>paintPanel(256,64,['#7d7a72','#8d8b86','#3c3632'][c.L],{soot:.75,sootTop:1,g:.6,scratch:12})[0])});
  for(let z=z0-.5;z>z1+.4;z-=4){c.add(B(W,.13,.2),conc,0,H-.065,z);
    if(r()<.7){const s=r()<.5?-1:1;sagCable(c,V(s*W*.3,H-.12,z),V(-s*W*r()*.3,H-.12,Math.max(z1+.4,z-4)),.06+r()*.1)}
    if(r()<.3){const p=c.g((r()-.5)*W*.4,H,z-1.1,r()*3);c.add(B(.56,.02,.56),conc,0,-.24,.1,{to:p,rx:.95});c.add(C(.004,.004,.2,3),MAT.black,0,-.1,-.05,{to:p,cast:false})}}}
function dressRoom(c,W,D,H,k){mats();const r=rng(hash('dress'+c.L+k)),V=(x,y,z)=>new THREE.Vector3(x,y,z);const conc=MAT.frame;
  /* a coping where wall meets ceiling, one downstand beam, and a cable that has come away */
  c.add(B(W,.1,.07),conc,0,H-.05,.035,{cast:false});c.add(B(.07,.1,D),conc,-W/2+.035,H-.05,D/2,{cast:false});c.add(B(.07,.1,D),conc,W/2-.035,H-.05,D/2,{cast:false});
  c.add(B(W,.16,.16),conc,0,H-.08,.95);sagCable(c,V(-W*.46,H-.12,.12),V(-W*(.1+r()*.2),H-.12,.12),.1+r()*.12);if(r()<.6)sagCable(c,V(W*.47,H-.1,.15),V(W*.47,H-.5-r()*.4,.5+r()*.4),.08,.01)}

/* ───────── shadows ─────────
   Hard-edged and coarse, as on a PlayStation 2. The maps of the ceiling lamps are only redrawn when something in them can have
   moved (a lamp is taken over by another light, or a なにか is in the room); the torch redraws its own as it moves.
   Drawn by hand before the picture, with every layer on, so a なにか throws a shadow even though it is painted in a later pass. */
const GFX=()=>typeof CFG!=='undefined'&&CFG.retro&&CFG.shadow!==false&&CFG.q!=='low';
function setShadow(l,size,bias){l.castShadow=true;l.shadow.mapSize.set(size,size);l.shadow.bias=bias;l.shadow.normalBias=.015;l.shadow.radius=1.6;l.shadow.camera.near=.12;l.userData.sh=1}
function prepShadows(sc,lc){E.sh=[];E.shLive=0;renderer.shadowMap.enabled=GFX();renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=THREE.PCFShadowMap;sc.traverse(o=>{if(o.isLight)o.castShadow=false;
    if(o.isMesh){const m=Array.isArray(o.material)?o.material[0]:o.material;if(m&&(m.transparent&&!/nk/.test(o.name)||m.isMeshBasicMaterial))o.castShadow=false}});
  if(!GFX())return;
  /* signs, beams and pipes hang right under the lamps: their shadows would be thrown huge across the walls, so they cast none */
  {sc.updateMatrixWorld(true);const bb=new THREE.Box3();sc.traverse(o=>{if(o.isMesh&&o.castShadow&&o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(bb.min.y>1.9)o.castShadow=false}})}
  if(E.pool)E.pool.forEach(l=>{setShadow(l,256,-.006);E.sh.push(l)});
  else if(E.kind==='room'){const ls=E.lamps.map(l=>l.light).filter(Boolean).sort((a,b)=>b.intensity-a.intensity).slice(0,2);ls.forEach(l=>{setShadow(l,320,-.006);E.sh.push(l)})}
  /* memories: the people in them, and the furniture, stand in the light of the room's own lamps */
  else if(E.kind==='view'&&lc.name==='記憶'){const ls=[];sc.traverse(o=>{if(o.isPointLight&&o.intensity>.2&&o.distance)ls.push(o);if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.material.transparent&&!o.material.isMeshBasicMaterial&&o.geometry&&o.geometry.type!=='PlaneGeometry'){o.castShadow=true;o.receiveShadow=!/^(fig|retroSnap)/.test(o.material.customProgramCacheKey?o.material.customProgramCacheKey():'')}});
    ls.sort((a,b)=>b.intensity-a.intensity).slice(0,2).forEach(l=>{setShadow(l,320,-.008);E.sh.push(l)});E.shLive=1}
  if(E.flash){setShadow(E.flash,512,-.002);E.flash.shadow.camera.far=14}
  E.shN=3}
function drawShadows(){if(!renderer.shadowMap.enabled||!E.sh)return;const L=[],fl=E.flash;E.shF=(E.shF||0)+1;
  const lag=(E.slow||0)>2;if(fl&&(!fl.shadow.map||fl.intensity>.01&&(!lag||E.shF%3===0)))L.push(fl);
  if(E.shN>0){E.shN--;L.push(...E.sh)}else if(E.sh.length){const mv=E.nkLive&&E.shF%(lag?9:4)===0;E.sh.forEach(l=>{if(E.shLive&&E.shF%(lag?8:2)===0||l.userData.stale||!l.shadow.map||mv&&l.intensity>.01&&E.nks.some(n=>n.g.visible&&n.g.getWorldPosition(SHV).distanceTo(l.position)<7))L.push(l);l.userData.stale=0})}
  if(!L.length)return;(E.nkm||[]).forEach(n=>n.mesh.castShadow=true);
  /* three.js draws shadow maps at the start of a render, with that render's camera: hand it our list, and let it see every layer */
  const sm=renderer.shadowMap;if(!sm.r0){sm.r0=sm.render;sm.render=(ls,sc,cam)=>{const q=E.shQ;if(!q||sc!==E.sc)return;E.shQ=null;const m=cam.layers.mask;cam.layers.mask=DRAWN;sm.needsUpdate=true;sm.r0(q,sc,cam);cam.layers.mask=m}}
  E.shQ=L}
const SHV=new THREE.Vector3();

/* ───────── frame loop ───────── */
let lastT=performance.now();
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();ray.layers.enableAll();
function frame(now){requestAnimationFrame(frame);if(typeof CFG!=='undefined'&&CFG.retro&&capped()&&now-lastT<1000/30-4)return;/* thirty pictures a second: do nothing in between */const dt=Math.min(.05,(now-lastT)/1000);lastT=now;E.t+=dt;
  if(!E.sc||!E.cam||renderer.domElement.hidden)return;
  if(E.nkLive){NK_T.value=E.t;(E.nkUp||[]).forEach(f=>f(dt));E.dirty=true}/* なにか never stop moving */
  const live=!E.frozen&&ov.hidden&&scr.hidden&&S&&!S.dead;
  /* lamps */
  /* a なにか nearby kills the power: lamps die, with a rare stutter of light */
  const nk=E.nks.filter(n=>n.g.visible).map(n=>({p:n.g.getWorldPosition(new THREE.Vector3()),r:n.r}));
  const camP=E.cam.position;const dk=nk.some(n=>n.p.distanceTo(camP)<n.r+1.5)?1:0;if(Math.abs(E.dark-dk)>.001){E.dark+=(dk-E.dark)*(1-Math.pow(.02,dt));if(Math.abs(E.dark-dk)<.01)E.dark=dk;E.hemis.forEach(h=>h.l.intensity=h.b*(1-.5*E.dark));/* the lights die around なにか, but it stays faintly visible: pale, as if it gave off its own light */E.nks.forEach(n=>{const m=n.g.userData.mat;if(!m)return;if(!m.userData.e0)m.userData.e0=m.emissive.clone();m.emissive.copy(m.userData.e0).addScalar(.012*E.dark)});E.dirty=true}
  for(const l of E.lamps){if(!l.light&&!l.lit)continue;const of=l.f;const out=nk.some(n=>n.p.distanceTo(l.pos)<n.r);
    if(out){if(!l.out){l.out=1;l.flash=0}if(Math.random()<dt*.5)l.flash=E.t+rr(.05,.16);l.f=E.t<l.flash?rr(.4,.9):0;if(l.f!==of){if(l.tube.emissiveIntensity!==undefined)l.tube.emissiveIntensity=1.3*l.f;E.dirty=true}if(l.light){l.light.intensity=l.base*l.f}continue}
    if(l.out){l.out=0;l.f=1;if(l.tube.emissiveIntensity!==undefined)l.tube.emissiveIntensity=1.3;E.dirty=true}
    if(Math.random()<l.flick*dt*8){l.f=Math.random()<.5?rr(.1,.5):1}else if(l.f<1&&Math.random()<dt*6)l.f=1;if(l.f!==of){if(l.tube.emissiveIntensity!==undefined)l.tube.emissiveIntensity=1.3*l.f;E.dirty=true}
    if(l.light){const v=l.base*l.f;if(Math.abs(l.light.intensity-v)>.01){l.light.intensity=v;E.dirty=true}}}
  if(E.pool){const cp=E.cam.position;const src=E.lamps.filter(l=>l.lit).sort((a,b)=>a.pos.distanceToSquared(cp)-b.pos.distanceToSquared(cp));
    /* a light keeps its lamp for as long as that lamp is among the nearest, so its shadows hold still */
    const want=src.slice(0,E.pool.length);E.pool.forEach(pl=>{if(!want.includes(pl.userData.src))pl.userData.src=null});
    want.forEach(l=>{if(!E.pool.some(pl=>pl.userData.src===l)){const pl=E.pool.find(p=>!p.userData.src);if(pl){pl.userData.src=l;pl.userData.stale=1}}});
    E.pool.forEach(pl=>{const l=pl.userData.src;if(!l){pl.intensity=0;return}pl.position.copy(l.pos);pl.color.copy(l.color);pl.intensity=l.base*l.f})}
  for(const l of E.lamps)if(l.shaft){const v=l.out&&l.f===1?0:l.f,u=l.shaft.material.uniforms.uO;if(u.value!==v){u.value=v;E.dirty=true}}
  for(const a of E.anims)if(a(dt,E.t))E.dirty=true;
  if(E.kind==='room'){const g=E.gaze;if(live){const kx=ax('r','l')+ax('sr','sl'),ky=ax('b','f');if(kx||ky){g.tx=clamp(g.tx+kx*dt*1.4,-1,1);g.ty=clamp(g.ty+ky*dt*1.4,-1,1)}}
    const k=1-Math.exp(-dt*17),ox=g.x,oy=g.y;g.x+=(g.tx-g.x)*k;g.y+=(g.ty-g.y)*k;const zt=E.zoom?1:0,zo=E.zk||0;if(zo!==zt){if(E.zoom)E.zoomC=E.zoom;E.zk=zt>zo?Math.min(1,zo+dt*1.8):Math.max(0,zo-dt*2.2)}
    if(Math.abs(g.x-ox)+Math.abs(g.y-oy)>1e-4||zo!==E.zk){placeRoomCam();E.dirty=true}}
  else if(E.kind==='hall'){walk(dt,live)}
  else if(E.kind==='view'){const g=E.gaze,k=1-Math.exp(-dt*12);g.x+=(g.tx-g.x)*k;g.y+=(g.ty-g.y)*k;E.loc.place(E.cam,g);E.dirty=true}
  else if(E.kind==='attract'){attract(dt);E.dirty=true}
  /* the torch follows the eyes, a little behind them */
  if(E.flash){const on=S&&S.items&&S.items.includes('light')&&!E.flashOff;const want=on?1.9*(E.dark?1-.35*E.dark*(Math.random()<.04?1:0):1):0;
    const cam=E.cam,fl=E.flash;fl.position.set(cam.position.x+.12,cam.position.y-.18,cam.position.z);const fw=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);
    const tx=cam.position.x+fw.x*4,ty=cam.position.y+fw.y*4,tz=cam.position.z+fw.z*4;const tg=fl.target.position;if(!E.flI){tg.set(tx,ty,tz);E.flI=1}else{const k=1-Math.pow(.0005,dt);tg.x+=(tx-tg.x)*k;tg.y+=(ty-tg.y)*k;tg.z+=(tz-tg.z)*k}
    if(Math.abs(fl.intensity-want)>.01||on){fl.intensity=want;E.dirty=true}}
  if(typeof loopFrame==='function')loopFrame(dt,live);
  if(E.dirty&&CFG.retro&&capped()&&now-(E.lr||0)<1000/30-4)return;/* PS-style: the picture only changes 30 times a second */E.lr=now;
  if(E.dirty){adapt(0,dt);/* before drawing: a change of size wipes the picture */if(CFG.retro&&E.kind!=='attract')retroRender();else{E.cam.layers.mask=DRAWN;renderer.render(E.sc,E.cam)}E.dirty=false}else AD.at=0}
/* retro rendering: the building is drawn small (about 300 lines high) and blown up with hard pixels; なにか are then drawn
   on top at full resolution, depth-tested against the small picture, so they keep their smooth look */
const BLIT=(()=>{const m=new THREE.ShaderMaterial({uniforms:{tC:{value:null},tD:{value:null},uT:{value:0},uN:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tC;uniform sampler2D tD;uniform float uT,uN;varying vec2 vU;
  void main(){vec2 o=(vU-.5)*.0022;vec3 c=vec3(texture2D(tC,vU+o).r,texture2D(tC,vU).g,texture2D(tC,vU-o).b);/* a little colour fringing, like an old lens */
    /* the grain of the film */float q=fract(52.98*fract(dot(floor(gl_FragCoord.xy*.5)+uT*vec2(17.3,9.1),vec2(.06711,.00584))));c+=(q-.5)*uN*(.25+min(1.,c.g*1.5));gl_FragColor=vec4(max(c,0.),1.);gl_FragDepthEXT=texture2D(tD,vU).r;}`,depthTest:true,depthWrite:true,depthFunc:THREE.AlwaysDepth});
  m.extensions.fragDepth=true;const sc=new THREE.Scene();const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);return{m,sc,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1)}})();
/* the small picture is finished before it is blown up: corners darkened from the depth (so things sit on the floor), light that
   bleeds from lamps and screens, highlights held back from pure white, each floor's own colour, then few colours with a dither */
const COMP=(()=>{const V='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false});
  const br=mk({tC:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D tC;uniform vec2 px;varying vec2 vU;void main(){vec3 s=vec3(0.);for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec3 c=texture2D(tC,vU+(vec2(float(i),float(j))-1.5)*px).rgb;float l=max(c.r,max(c.g,c.b));if(!(l>=0.&&l<64.))continue;s+=c*smoothstep(.72,1.,l);}gl_FragColor=vec4(s/16.,1.);}`);
  const co=mk({tC:{value:null},tD:{value:null},tB:{value:null},px:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2()},pr:{value:new THREE.Vector2()},uSh:{value:new THREE.Color()},uHi:{value:new THREE.Color()},uK:{value:.3},uAO:{value:1},uBl:{value:1},uG:{value:1.32}},
  `uniform sampler2D tC,tD,tB;uniform vec2 px,nf,pr;uniform vec3 uSh,uHi;uniform float uK,uAO,uBl,uG;varying vec2 vU;
  float Z(vec2 u){float d=texture2D(tD,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
  vec3 P(vec2 u){float z=Z(u);return vec3((u*2.-1.)*pr*z,-z);}
  float bay(vec2 p){vec2 a=mod(p,4.);float r=0.;for(int i=0;i<2;i++){vec2 b=mod(a,2.);r=r*4.+(b.x<1.?(b.y<1.?0.:3.):(b.y<1.?2.:1.));a=floor(a/2.);}return r/16.+.03125;}
  void main(){vec3 c=texture2D(tC,vU).rgb;if(!(dot(c,vec3(1.))>=0.&&dot(c,vec3(1.))<500.))c=vec3(0.);vec2 fc=floor(vU/px);
    vec3 p=P(vU);float ao=0.;
    if(uAO>0.&&p.z>-14.){vec3 l=P(vU-vec2(px.x,0.)),r=P(vU+vec2(px.x,0.)),d=P(vU-vec2(0.,px.y)),t=P(vU+vec2(0.,px.y));
      vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(d.z-p.z)<abs(t.z-p.z)?p-d:t-p;vec3 n=normalize(cross(dx,dy));
      float R=.42,a=bay(fc)*6.283;for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;float an=a+float(i)*2.4;vec2 o=vec2(cos(an),sin(an))*sqrt(k)*R/(-p.z)/pr*.5;vec3 v=P(vU+o)-p;float dd=dot(v,v);ao+=max(0.,dot(v,n)-.02-.004*-p.z)/(dd+.03)*step(dd,R*R*2.);}
      ao=clamp(ao/12.*.6,0.,.85);}
    c*=1.-ao*uAO;
    vec3 b=vec3(0.);for(int i=0;i<18;i++){float k=(float(i)+.5)/18.,an=float(i)*2.4;b+=texture2D(tB,vU+vec2(cos(an)*.62,sin(an))*k*.17).rgb*(1.-k*.75);}c+=b/18.*uBl;
    float y=dot(c,vec3(.299,.587,.114));vec3 g=mix(uSh*2.2,uHi,smoothstep(0.,.55,y));g/=max(.25,dot(g,vec3(.299,.587,.114)));c=mix(c,g*y,uK);
    c+=uSh*.16*(1.-smoothstep(0.,.35,y));c=pow(max(c,0.),vec3(uG))*(uG>1.2?1.2:1.3);c=c/(1.+.42*c*c);c=mix(c,c*c*(3.-2.*c),.3);if(uG<1.2){float q=dot(c,vec3(.299,.587,.114));c=mix(vec3(q),c,1.14);}/* memories keep their colour */
    c=floor(c*36.+bay(fc))/36.;gl_FragColor=vec4(max(c,0.),1.);}`);
  const sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),br);q.frustumCulled=false;sc.add(q);return{br,co,q,sc,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1)}})();
function composite(w,h,G){const U=COMP.co.uniforms,cam=E.cam;
  if(!E.crt||E.crt.width!==w||E.crt.height!==h){if(E.crt){E.crt.dispose();E.brt.dispose()}E.crt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false});E.brt=new THREE.WebGLRenderTarget(Math.max(2,w>>2),Math.max(2,h>>2),{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false})}
  COMP.br.uniforms.tC.value=E.rrt.texture;COMP.br.uniforms.px.value.set(1/w,1/h);COMP.q.material=COMP.br;renderer.setRenderTarget(E.brt);renderer.render(COMP.sc,COMP.cam);
  U.tC.value=E.rrt.texture;U.tD.value=E.rrt.depthTexture;U.tB.value=E.brt.texture;U.px.value.set(1/w,1/h);U.nf.value.set(cam.near,cam.far);const th=Math.tan(cam.fov*Math.PI/360);U.pr.value.set(th*cam.aspect,th);
  U.uAO.value=E.lite||(E.slow||0)>=3?0:1;U.uSh.value.set(G[0]);U.uHi.value.set(G[1]);U.uK.value=G[2];U.uG.value=E.grade?1.06:1.32;/* what is remembered is softer and lighter than what is left */COMP.q.material=COMP.co;renderer.setRenderTarget(E.crt);renderer.render(COMP.sc,COMP.cam);renderer.setRenderTarget(null);return E.crt.texture}
function retroRender(){const cv=renderer.domElement,H=cv.height,W=cv.width,k=Math.min(1,(CFG.retroH||(E.lite?220:GFX()?300:240))/Math.max(1,H)),w=Math.max(2,Math.round(W*k)),h=Math.max(2,Math.round(H*k));
  if(!E.rrt||E.rrt.width!==w||E.rrt.height!==h){if(E.rrt){E.rrt.depthTexture.dispose();E.rrt.dispose()}const rt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});rt.texture.encoding=THREE.sRGBEncoding;rt.depthTexture=new THREE.DepthTexture(w,h);rt.depthTexture.type=THREE.UnsignedIntType;E.rrt=rt;RETRO.snap.value.set(w/2,h/2)}
  NK_T.value=E.t;const sc=E.sc,cam=E.cam;sc.traverse(o=>{if(o.isLight)o.layers.enable(1)});sc.updateMatrixWorld();sc.autoUpdate=false;batchSync(sc);
  drawShadows();cam.layers.set(0);renderer.setRenderTarget(E.rrt);renderer.render(sc,cam);renderer.setRenderTarget(null);
  /* each floor has its own light: cold fluorescent green-white over blue, dry sepia, dying red */
  const G=E.grade||[['#0c1a24','#dfeadf',.34],['#22190f','#f0dcb8',.42],['#3a0906','#ffb296',.42]][S?S.layer:0]||['#222','#eee',0];BLIT.m.uniforms.tC.value=composite(w,h,G);BLIT.m.uniforms.tD.value=E.rrt.depthTexture;BLIT.m.uniforms.uT.value=Math.floor(E.t*9)%64;BLIT.m.uniforms.uN.value=CFG.grain?.05:0;renderer.render(BLIT.sc,BLIT.cam);
  cam.layers.set(1);const ac=renderer.autoClear,bg=sc.background;renderer.autoClear=false;sc.background=null;/* a colour background would clear the picture */renderer.render(sc,cam);sc.background=bg;renderer.autoClear=ac;cam.layers.mask=DRAWN;sc.autoUpdate=true;keepPrograms()}
/* adaptive resolution: drop the pixel ratio while frames are slow */
/* the smooth なにか and the hard pixels need no more than about 800 lines */const resMax=()=>{const c=800/Math.max(1,stage.clientHeight),d=window.devicePixelRatio||1;return CFG.q==='low'?Math.min(.7,c):Math.max(.6,Math.min(d,1.5,CFG.q==='high'?9:c))};
const AD={n:0,sum:0,t:0,at:0,gap:0};
/* sixty pictures a second where the machine can, thirty where it cannot; the setting can ask for thirty. What is given up is given up in
   steps and not taken back at once, or the picture would keep changing size under the player */
const capped=()=>CFG.cap30||E.cap30;
function adapt(ms,dt){{const t=performance.now(),g=AD.at?t-AD.at:-1;AD.at=t;if(g<0)return;/* a door is one long wait, not a slow picture */if(g>150&&++AD.gap<4)return;if(g<=150)AD.gap=0;AD.n++;AD.sum+=g/1000;AD.t+=g/1000}if(AD.t<1.2)return;const fps=AD.n/Math.max(.001,AD.sum);AD.n=AD.sum=AD.t=0;
  if((AD.skip||0)>0){AD.skip--;return}
  const max=resMax(),mn=CFG.q==='high'?Math.min(1,max):Math.min(max,.5),goal=capped()?30:60,low=fps<goal*.8;let r=Math.min(E.res,max);AD.good=low?0:(AD.good||0)+1;
  if(low){if(!capped()&&fps<47){E.cap30=true;AD.skip=1}else if(capped()){if(CFG.q!=='high'&&!E.lite&&fps<24){E.lite=1;AD.skip=1}else if(r>mn)r=Math.max(mn,r-.2);if(fps<22)E.slow=Math.min(4,(E.slow||0)+1)}}
  else if(AD.good>6){if(E.slow)E.slow=0;else if(r<max&&!E.lite)r=Math.min(max,r+.15);AD.good=0}
  if(Math.abs(r-E.res)>.01){E.res=r;renderer.setPixelRatio(r);eResize()}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ax=(a,b)=>(E.keys.has(a)?1:0)-(E.keys.has(b)?1:0);
/* room camera: stands near the doorway and turns its head towards the cursor — far enough to see the side walls.
   A close look (E.zoom) walks it up to one thing, e.g. the mask. */
function placeRoomCam(){const g0=E.gaze,gx=g0.x*CFG.look,gy=g0.y*CFG.look,v=E.loc.view||{},cam=E.cam;const Z=v.z??(E.loc.D-.2),Y=v.y??1.5;
  const px=(v.x||0),tx=(v.lx||0),ty=(v.ly??1.2),tz=(v.lz??.3);const dx=tx-px,dy=ty-Y,dz=tz-Z;
  let yaw=Math.atan2(-dx,-dz)-gx*(v.yaw??1.0),pit=Math.atan2(dy,Math.hypot(dx,dz))-gy*(v.pitch??.4);let x=px-gx*(v.sx??.3),y=Y+gy*.08,z=Z;
  const k=E.zk||0;if(k>0&&E.zoomC){const q=k*k*(3-2*k),zc=E.zoomC;const zx=zc.at[0]-zc.pos[0],zy=zc.at[1]-zc.pos[1],zz=zc.at[2]-zc.pos[2];
    const zyaw=Math.atan2(-zx,-zz)-gx*.25,zpit=Math.atan2(zy,Math.hypot(zx,zz))-gy*.18;let d=zyaw-yaw;d=((d+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
    yaw+=d*q;pit+=(zpit-pit)*q;x+=(zc.pos[0]-gx*.04-x)*q;y+=(zc.pos[1]+gy*.03-y)*q;z+=(zc.pos[2]-z)*q}
  cam.position.set(x,y,z);cam.rotation.order='YXZ';cam.rotation.set(pit,yaw,0)}
function walk(dt,live){const P=E.P,lc=E.loc,g=E.gaze;
  const inF=live?ax('f','b'):0,inS=live?ax('sr','sl'):0;let inT=live?ax('l','r'):0;
  if(live&&E.mouse.in&&!E.touch){const ex=CFG.edge&&Math.abs(g.tx)>.72?(Math.abs(g.tx)-.72)/.28:0;inT-=Math.sign(g.tx)*ex*ex*1.15}
  /* running: Shift. It drains stamina; when it runs out you are out of breath until it comes back a little */
  const st=E.st||(E.st={v:1,ex:false,idle:0,br:0});const run=live&&E.keys.has('run')&&inF>0&&!st.ex&&st.v>0;
  if(run){st.v=Math.max(0,st.v-dt*.24);st.idle=0;if(st.v<=0){st.ex=true;sfx.breath&&sfx.breath()}}else{st.idle+=dt;if(st.idle>.6)st.v=Math.min(1,st.v+dt*(st.ex?.13:.2));if(st.ex&&st.v>.4)st.ex=false}
  if(st.ex){st.br-=dt;if(st.br<=0){st.br=1.3;sfx.breath&&sfx.breath()}}
  stamUI(st);
  if(DBG.stam){st.v=1;st.ex=false}
  const spd=(run?3.3:1.7)*DBG.spd;
  const sm=1-Math.pow(.004,dt);P.v+=(inF*spd-P.v)*sm;P.s+=(inS*1.2-P.s)*sm;P.w+=(inT*1.9*CFG.turn-P.w)*sm;
  P.yaw+=P.w*dt;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);
  const W=lc.W||2.4;const nx=clamp(P.x+(fx*P.v+rx*P.s)*dt,-W/2+.32,W/2-.32),nz=clamp(P.z+(fz*P.v+rz*P.s)*dt,lc.z1+.55,lc.z0-.35);
  const hit=(x,z)=>!DBG.clip&&E.blocks.some(b=>x>b[0]-.28&&x<b[2]+.28&&z>b[1]-.28&&z<b[3]+.28);
  if(!hit(nx,nz)){P.x=nx;P.z=nz}else if(!hit(nx,P.z))P.x=nx;else if(!hit(P.x,nz))P.z=nz;
  if(lc.clampZ)P.z=lc.clampZ(P.z);
  const sp2=Math.hypot(P.v,P.s),walking=Math.min(1,sp2/1.7),runK=Math.max(0,(sp2-1.7)/1.6);P.bob+=dt*walking*(8.5+runK*4);
  E.stepT-=dt*walking*(1+runK*.7);if(walking>.3&&E.stepT<=0){E.stepT=.55;sfx.step&&sfx.step()}
  const k=1-Math.pow(.002,dt);g.x+=(g.tx-g.x)*k;g.y+=(g.ty-g.y)*k;
  const cam=E.cam;cam.position.set(P.x,1.55+(CFG.bob?Math.sin(P.bob)*.028*walking*(1+runK*.8):0),P.z);cam.rotation.order='YXZ';
  const lean=lc.lean&&lc.lean(P)&&g.y>0;if(lean){cam.position.x=Math.max(-1.2,cam.position.x-.45*g.y);cam.position.y-=.25*g.y}/* lean out over the sill */
  cam.rotation.set(P.pitch-g.y*(g.y>0?(lean?1.45:.95):.42)*CFG.look,/* looking down goes much further than looking up: things lie on the floor */P.yaw-g.x*.62*CFG.look,(CFG.bob?Math.sin(P.bob*.5)*.004*walking:0)-P.w*.012);
  const sig=cam.position.x+cam.position.y*7+cam.position.z*13+cam.rotation.x*17+cam.rotation.y*19+cam.rotation.z*23;if(Math.abs(sig-(E.sig||0))>1e-5){E.sig=sig;E.dirty=true}
  if(lc.tick)lc.tick(dt,P,S.flags)}

/* build / show the current location */
function buildLoc(lc){const old=E.sc;E.nkLive=false;E.nkm=[];E.grade=lc.grade||null;E.nkUp=[];E.hs=[];E.anims=[];E.lamps=[];E.pool=null;E.nks=[];E.blocks=[];E.hemis=[];E.dark=0;
  const K=LOOK[S.layer];const sc=new THREE.Scene();sc.background=new THREE.Color(K.fog);
  sc.fog=(lc.type==='hall'||lc.type==='attract')?new THREE.FogExp2(K.fog,lc.fogD||K.fogD):new THREE.Fog(K.fog,lc.fogNear||5.5,lc.fogFar||14);
  E.expBase=lc.exp||K.exp;renderer.toneMappingExposure=E.expBase*CFG.bright;renderer.shadowMap.enabled=false;
  const cam=new THREE.PerspectiveCamera(lc.fov||(lc.type==='hall'||lc.type==='attract'?62:54),stage.clientWidth/Math.max(1,stage.clientHeight),.05,lc.far||60);
  if(E.loc!==lc){E.zoom=null;E.zk=0}E.sc=sc;E.cam=cam;E.loc=lc;E.kind=lc.type;tseed=hash(S.layer+':'+S.room+':'+S.seed)|1;
  const c=makeCtx(sc,S.layer,S.flags);lc.build(c,S.flags);buzzSet(0);placeRemains(c,lc,S.room);placeAmbientBugs(c,lc);
  /* every corridor has an evacuation map on the wall near where you come in */
  if(lc.type==='hall'&&!lc.noMap){const W=lc.W||2.4,ens=Object.values(lc.entries||{});const zm=lc.z0-1.7;const right=!ens.some(en=>(en.x||0)>.1&&Math.abs(en.z-zm)<1.3);const xm=right?W/2-.012:-W/2+.012;
    const mp=wallPic(c,hallMapTex(S.layer,S.room,[xm,lc.z0-1.7]),.42,.55,xm,1.45,lc.z0-1.7,right?RW:LW,{frame:true});
    c.hs(mp,'map','避難経路図',()=>mapOv(S.room))}
  if(lc.type==='hall'||lc.type==='attract'){E.pool=[0,1,2].map(()=>{const p=new THREE.PointLight('#fff',0,9,2);sc.add(p);return p})}
  if(lc.type!=='attract'){const fl=new THREE.SpotLight('#fff1d6',0,14,.5,.55,1.4);sc.add(fl);sc.add(fl.target);E.flash=fl}else E.flash=null;
  if(lc.type==='room'){placeRoomCam()}else if(lc.type==='hall'){walk(0,false)}else if(lc.type==='view'){lc.place&&lc.place(cam,E.gaze)}
  prepShadows(sc,lc);disposeScene(old);E.dirty=true;renderer.domElement.hidden=false}

/* pointer → hover label / click */
function pickAt(cx,cy){if(!E.sc||!E.cam)return null;const r=stage.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height*2-1));ray.setFromCamera(ndc,E.cam);ray.far=40;
  const hits=ray.intersectObjects(E.sc.children,true).filter(h=>h.object.visible&&!h.object.userData.nohit&&!(h.object.material&&h.object.material.transparent&&h.object.material.opacity<.05));let block=null;
  for(const h of hits){const id=h.object.userData.hs;if(id){if(block!==null&&h.distance-block>.35)return null;return{h:E.hs.find(x=>x.id===id),d:h.distance}}if(block===null)block=h.distance;if(h.distance-block>.35)return null}return null}

/* stamina bar: only shown while it is not full */
function stamUI(st){let el=document.getElementById('stam');if(!el){el=document.createElement('div');el.id='stam';el.innerHTML='<i></i>';stage.appendChild(el)}
  const show=st.v<.995&&E.kind==='hall';el.classList.toggle('on',show);el.classList.toggle('ex',st.ex);el.firstChild.style.width=(st.v*100).toFixed(1)+'%'}
