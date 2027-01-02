/* ───────── start ───────── */
{const v=document.createElement('div');v.id='vig';stage.insertBefore(v,$('#hud'))}
/* the sheet every panel is cut from: navy enamel, scorched at the corners, chipped to grey primer. Drawn at 160 pixels and shown three times as large */
{const[c,x]=cv(160,120);tseed=77;x.fillStyle='#121824';x.fillRect(0,0,160,120);for(let i=0;i<900;i++){x.fillStyle=rnd()<.5?'rgba(255,255,255,.022)':'rgba(0,0,0,.08)';x.fillRect(rnd()*160|0,rnd()*120|0,1+(rnd()*6|0),1)}for(let i=0;i<9;i++)blot(x,rnd()*160,rnd()*120,rr(14,44),rr(10,30),'rgba(4,5,8,.4)');
  for(let i=0;i<22;i++){const e=rnd()*4|0,cx=e<2?(e?160:0)+rr(-2,2):rnd()*160,cy=e<2?rnd()*120:(e>2?120:0)+rr(-1.5,1.5),r=rr(1.2,3.2);x.fillStyle='#56606a';blob(x,cx,cy,r,6);x.fill();x.fillStyle='#4a2f20';blob(x,cx,cy+.6,r*.6,6);x.fill()}for(let i=0;i<14;i++){x.fillStyle=`rgba(190,200,210,${rr(.04,.12).toFixed(2)})`;x.fillRect(rnd()*150|0,rnd()*120|0,rr(4,18)|0,1)}
  document.documentElement.style.setProperty('--plate',`url(${c.toDataURL()})`)}
const glOK=(typeof THREE!=='undefined')&&eng0();
try{Promise.race([Promise.all(['20px "Klee One"','600 20px "Klee One"','20px "Noto Sans JP"','700 20px "Noto Sans JP"'].map(f=>document.fonts.load(f)).concat(Object.keys(HFTXT).map(k=>document.fonts.load('20px '+HF[k].split(',')[0],HFTXT[k])))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{})}catch(e){}
if(location.hash==='#debug'){const dbgm=window.__m;window.__m={get S(){return S},set S(v){S=v},newRun,render,go,die,ending,layerIntro,hideScreen,resume,readDoc,E,LOC,give,pickAt,nkGeo,nkSolid,ART,artTex,pause,titleCfg,CFG,retroRender,setsu3D,get R(){return renderer},get busy(){return busy},get SAVE(){return SAVE},MEMS,playMemory,corrHit,STK,BODY,jumpscare,buildLoc:(l)=>buildLoc(l),finale,replayMemory,MEMS_LAST,readJournal,playGlimpse,GLIMPSES};Object.assign(window.__m,dbgm)}
title();
if(glOK){nkAhead();warmUp()}
if(!glOK)showScreen('<div class="scr go"><p class="go-k">WebGL</p><h2>3D表示を開始できませんでした</h2><p class="go-d">このブラウザ、または端末では3D表示が使えないようです。別のブラウザでお試しください。</p></div>');
try{applyCfg()}catch(e){}

/* the recordings come last, once the title can be used */
setTimeout(sndLoad,1200);
