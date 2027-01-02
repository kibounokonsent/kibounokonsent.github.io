/* ═════ the rooms to come ═════
   The first visit to a room is slow because its walls, posters and labels are painted at the door. They are painted ahead instead, all of a
   floor's rooms in one go, behind the floor's title card — never while you play: even standing still, a hitch is felt. What does not fit into
   the wait is painted in the dark of its own door. */
const AHEAD={done:new Set(),on:false,still:0,px:0};
function aheadNext(){const L=S.layer,R=LOC[L];if(!R)return null;let best=null,bs=-1;for(const id in R){const lc=R[id],k=L+':'+id;if(AHEAD.done.has(k)||id===S.room&&!AHEAD.card||lc.type!=='room'&&lc.type!=='hall')continue;const sc=lc.back===S.room||R[S.room]&&R[S.room].back===id?3:(R[S.room]&&R[S.room].entries||{})[id]?2:0;if(sc>bs){bs=sc;best=id}}return best}
function aheadBuild(id){const L=S.layer,k=L+':'+id,keep={...E},S0=S,st={...STK},bt={...BATCH},bx=BODY.X,ts=tseed,ex=renderer.toneMappingExposure;AHEAD.done.add(k);AHEAD.on=true;
  try{S=JSON.parse(JSON.stringify(S0));S.room=id;S.flags={};S.stk={};E.sc=null;E.P={...E.P,x:0,z:(LOC[L][id].z0||0)-1,yaw:0};E.gaze={...E.gaze};buildLoc(LOC[L][id]);
    const sc=E.sc,cam=E.cam;if(E.rrt){sc.traverse(o=>{if(o.isLight)o.layers.enable(1);for(const m of[].concat(o.material||[]))if(m&&m.map&&m.map.userData&&m.map.userData.keep&&m.map.image)renderer.initTexture(m.map)});cam.layers.enableAll();cam.layers.disable(LX);renderer.setRenderTarget(E.rrt);renderer.render(sc,cam);renderer.setRenderTarget(null);keepPrograms()}}
  catch(x){console.warn('ahead',id,x)}
  finally{const mine=E.sc;S=S0;for(const q in E)if(!(q in keep))delete E[q];Object.assign(E,keep);for(const q in STK)delete STK[q];Object.assign(STK,st);Object.assign(BATCH,bt);BODY.X=bx;tseed=ts;if(mine&&mine!==E.sc)disposeScene(mine);AHEAD.on=false;renderer.toneMappingExposure=ex;E.dirty=true}}
{/* nothing that a real visit would note down */const quiet=f=>function(...a){if(AHEAD.on)return;return f.apply(this,a)};seen=quiet(seen);say=quiet(say);saveRun=quiet(saveRun);humSet=quiet(humSet);buzzSet=quiet(buzzSet);
  }
/* the card stays up until the rooms are ready (or for seven seconds at most), and shows how far it is */
function aheadAll(done){const L=S.layer,R=LOC[L],N=Object.keys(R).filter(id=>/room|hall/.test(R[id].type)&&!AHEAD.done.has(L+':'+id)).length,bar=document.createElement('div');bar.className='ld';bar.innerHTML='<i></i>';const el=scr.querySelector('.scr');if(el)el.appendChild(bar);
  const t0=performance.now();let n=0;AHEAD.card=1;const fin=()=>{AHEAD.card=0;bar.classList.add('ok');done()};
  const step=()=>{if(!S||S.dead||scr.hidden){AHEAD.card=0;return}let id=null;if(renderer&&glOK&&performance.now()-t0<7000)try{id=aheadNext();if(id){aheadBuild(id);n++}}catch(x){console.warn(x)}
    bar.firstChild.style.transform=`scaleX(${N?Math.min(1,n/N):1})`;if(id)setTimeout(step,16);else setTimeout(fin,120)};setTimeout(step,450)}
{const _l=layerIntro;layerIntro=function(L){_l(L);const tip=scr.querySelector('.tip'),was=tip&&tip.textContent;if(tip)tip.textContent='';
  setTimeout(()=>{const f=scr.onclick;if(!f)return;scr.onclick=null;aheadAll(()=>{if(tip)tip.textContent=was;scr.onclick=f})},90)};
  const _r=resume;resume=function(){/* going on from a saved game: the same wait, on black */if(!SAVE.run||!renderer||!glOK)return _r();S=JSON.parse(JSON.stringify(SAVE.run));S.dead=false;S.stk=S.stk||{};showScreen('<div class="scr wait"></div>');aheadAll(()=>_r())}}
/* an attack always ends, even if its scene was taken away from under it */
{const _j=jumpscare;jumpscare=function(g,h,cb,o){let d=0;const f=()=>{if(d)return;d=1;cb()};setTimeout(()=>{if(!d&&S&&S.dead){stage.classList.remove('scare');cut(1);f()}},9000);return _j(g,h,f,o)}}
