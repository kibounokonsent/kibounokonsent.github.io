/* ═════════════════════════ NAVIGATION · INPUT · HUD ═════════════════════════ */
let uid=0,pendingBG=null;
const loc=()=>LOC[S.layer][S.room];
const room=loc;
const bgHide=()=>{if(renderer)renderer.domElement.hidden=true};
sfx.breath=snd(t=>{nz(t,1.1,2.4,.2,'lowpass',260,1,110);tn('sine',44,t,1.1,2.4,.12,38)});
function render(){if(!S)return;if(scene.firstChild)scene.innerHTML='';buildLoc(loc());hud()}
function hud(){if(!S)return;const lc=loc();$('#hud-layer').innerHTML=`<i>${PAL[S.layer].name}</i><span>第${KAN[S.layer]}層</span>`;$('#hud-room').textContent=lc.name;$('#rec-n').textContent=S.records.length;$('#btn-nk').hidden=!SAVE.notebook;$('#nk-n').textContent=SAVE.forms.length;
  $('#inv').innerHTML=S.items.map(i=>`<button class="it" type="button" data-item="${i}" aria-label="${ITEMS[i].name}" title="${ITEMS[i].name}">${ICO[i]}</button>`).join('');
  $('#nav-back').hidden=!lc.back&&!E.zoom;$('#pad').hidden=lc.type!=='hall';$('#hint-ctl').innerHTML=(lc.type==='hall'?[['W S','歩く'],['A D','横歩き'],['← →','向き'],['Shift','走る']]:[['カーソル','見る'],['クリック','調べる']]).concat(S.items.includes('light')?[['F','ライト']]:[],[['Esc','一時停止']]).map(([k,t])=>`<span><kbd>${k}</kbd>${t}</span>`).join('')}
function go(id,entry){if(busy)return;busy=true;hintEl.classList.remove('on');fade.classList.add('on');
  setTimeout(()=>{const prev=S?S.room:null;try{if(!S||S.dead)return;/* caught at the door: the attack goes on where it began */clearT();S.room=id;const lc=loc();if(!lc){console.warn('no such room',S.layer,id);S.room=prev;return}E.keys.clear();
    if(lc.type==='hall'){const en=(lc.entries||{})[entry||prev]||(lc.entries||{}).start||{z:lc.z0-1,yaw:0};Object.assign(E.P,{x:en.x||0,z:en.z,yaw:en.yaw||0,pitch:0,v:0,s:0,w:0});
      const up=WANDER.filter(k=>ART[k].v[2]/ART[k].v[3]<1.15);S.flags.wander=Math.random()<.45&&!S.flags.chasing?{room:id,k:up[(Math.random()*up.length)|0],x:rr(-.5,.5),z:lc.z1+rr(2.5,6)}:null}
    E.gaze.x=E.gaze.y=E.gaze.tx=E.gaze.ty=0;lc.enter&&lc.enter();render();saveRun()}
    catch(x){console.error('go',id,x)}finally{settle(()=>{fade.classList.remove('on');busy=false})}},280)}
/* still in the dark: what the room needs to be drawn (the なにか in it, shaders, pictures sent to the graphics card) is done here, so that the first
   steps in it are smooth. Whatever happens the screen never stays black */
function settle(done){let over=0;const end=()=>{if(over)return;over=1;done()};setTimeout(end,1500);try{const t=performance.now();for(const e of NKJ.q.filter(e=>e.want)){if(performance.now()-t>260)break;nkStep(e,Infinity)}}catch(x){}
  const t0=performance.now(),late=()=>performance.now()-t0<600&&[...NKW.m.values()].some(e=>e.want),fin=()=>{if(late()){setTimeout(fin,20);return}setTimeout(()=>{try{if(E.sc&&S&&!S.dead&&!renderer.domElement.hidden){retroRender();E.dirty=true}}catch(x){console.warn('settle',x)}requestAnimationFrame(()=>requestAnimationFrame(end))},0)};fin()}
function wander(c,f,zA,zB){const w=f.wander;if(!w||w.room!==S.room||f.chasing)return;
  {const p=nkPlace(w.x,w.z,.42);w.x=p[0];w.z=p[1]}const b=c.billboard(w.k,w.x,0,w.z,2.2,{glow:'#2a2a2a',maxW:(loc().W||2.4)-.4,nk:6});
  c.hs(b,'wander','奥にいる何か',()=>{},{range:0});
  c.anim(()=>{if(!b.visible)return false;b.lookAt(E.cam.position.x,0,E.cam.position.z);const d=Math.hypot(E.P.x-w.x,E.P.z-w.z);
    if(d<7.5){b.visible=false;f.wander=null;seen(w.k);sfx.creak();say(['……今、奥に何かがいた。','瞬きをした間に、いなくなった。','見間違いではなかった、と思う。'][(Math.random()*3)|0]);return true}return false})}
/* a free spot near the one wanted: not in a locker, a cart or a bed */
function nkPlace(x,z,r){const hit=(X,Z)=>E.blocks.some(b=>X+r>b[0]&&X-r<b[2]&&Z+r>b[1]&&Z-r<b[3]);for(const d of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3,-3])for(const X of[x,0,-x])if(!hit(X,z+d))return[X,z+d];return[0,z]}
function face(c,g){c.anim(()=>{if(E.cam)g.lookAt(E.cam.position.x,g.position.y,E.cam.position.z);return false})}
const _saveRun=saveRun;
saveRun=function(){if(S&&loc&&LOC[S.layer][S.room]&&E.kind==='hall')S.pos={x:E.P.x,z:E.P.z,yaw:E.P.yaw};else if(S)S.pos=null;_saveRun()};

/* ---------- pointer ---------- */
let drag=null;
function npos(e){const r=stage.getBoundingClientRect();return[((e.clientX-r.left)/r.width-.5)*2,((e.clientY-r.top)/r.height-.5)*2]}
const playing=()=>S&&!S.dead&&scr.hidden&&ov.hidden&&!busy;
stage.addEventListener('pointermove',e=>{if(!playing()){hintEl.classList.remove('on');return}if(e.target.closest('#hud,#nav-back,#pad'))return;const[nx,ny]=npos(e);
  if(e.pointerType==='mouse'){E.touch=false;E.mouse.in=true;E.gaze.tx=clamp(nx*1.08,-1,1);E.gaze.ty=clamp(ny*1.08,-1,1)}
  else if(drag){E.touch=true;if(E.kind==='hall'){const r=stage.getBoundingClientRect();E.P.yaw=drag.yaw-(e.clientX-drag.x)/r.width*2.4;E.P.pitch=clamp(drag.p-(e.clientY-drag.y)/r.height*1.2,-.5,.5)}else{E.gaze.tx=clamp(nx*1.08,-1,1);E.gaze.ty=clamp(ny*1.08,-1,1)}}
  if(drag)drag.moved=Math.max(drag.moved,Math.hypot(e.clientX-drag.x,e.clientY-drag.y));
  if(e.pointerType==='mouse')hoverAt(e.clientX,e.clientY)});
/* what is under the pointer is looked up a few times a second, not for every movement */
let hovT=0,hovQ=null;function hoverAt(X,Y){const n=performance.now();if(n-hovT<60){hovQ||(hovQ=setTimeout(()=>{hovQ=null;hoverAt(...hoverAt.p)},60));hoverAt.p=[X,Y];return}hovT=n;if(!playing()){hintEl.classList.remove('on');return}
  const e={clientX:X,clientY:Y},p=pickAt(X,Y);
  if(p&&p.h&&p.h.id!=='wander'){const r=stage.getBoundingClientRect();hintEl.textContent=p.h.label+(p.h.obj.userData.open?'（開いている）':'');hintEl.style.left=Math.min(e.clientX-r.left,r.width-140)+'px';hintEl.style.top=(e.clientY-r.top)+'px';hintEl.classList.add('on');stage.style.cursor='pointer'}
  else{hintEl.classList.remove('on');stage.style.cursor=''}}
stage.addEventListener('pointerleave',()=>{E.mouse.in=false;hintEl.classList.remove('on')});
stage.addEventListener('pointerdown',e=>{if(!playing()||e.target.closest('#hud,#nav-back,#pad,#ov,#screen'))return;drag={x:e.clientX,y:e.clientY,moved:0,yaw:E.P.yaw,p:E.P.pitch};
  if(e.pointerType!=='mouse'){E.touch=true;if(E.kind!=='hall'){const[nx,ny]=npos(e);E.gaze.tx=clamp(nx*1.08,-1,1);E.gaze.ty=clamp(ny*1.08,-1,1)}}});
stage.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.moved>8||!playing())return;const p=pickAt(e.clientX,e.clientY);if(!p||!p.h)return;
  const lc=loc();if(lc.type==='hall'&&p.h.range!==0&&p.d>(p.h.range||2.9)){far();return}hintEl.classList.remove('on');p.h.act(S.flags)});
stage.addEventListener('pointercancel',()=>drag=null);
const KEYMAP={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',ArrowRight:'r',KeyA:'sl',KeyD:'sr',KeyQ:'l',KeyE:'r',ShiftLeft:'run',ShiftRight:'run'};
addEventListener('keydown',e=>{if(playing()&&!e.repeat){
    /* Space / Backspace / X: back out of a room. F: torch on and off */
    if((e.code==='Space'||e.code==='Backspace'||e.code==='KeyX')&&!$('#nav-back').hidden){e.preventDefault();goBack();return}
    if(e.code==='KeyF'&&S.items.includes('light')){e.preventDefault();E.flashOff=!E.flashOff;sfx.click();E.dirty=true;return}}
  const k=KEYMAP[e.code];if(!k||!playing())return;e.preventDefault();E.keys.add(k)});
addEventListener('keyup',e=>{const k=KEYMAP[e.code];if(k)E.keys.delete(k)});
addEventListener('blur',()=>E.keys.clear());
$('#pad').querySelectorAll('button').forEach(b=>{const k=b.dataset.k;const on=e=>{e.preventDefault();e.stopPropagation();E.keys.add(k)},off=e=>{e&&e.stopPropagation();E.keys.delete(k)};
  b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);b.addEventListener('contextmenu',e=>e.preventDefault())});
function goBack(){if(busy||!S||S.dead)return;const lc=loc(),f=S.flags;if(E.zoom&&PERIL.id)E.zoom=null;/* no time to step back first */if(E.zoom){E.zoom=null;sfx.step&&sfx.step();hud();return}if(!lc.back)return;if(f.chasing){say('戻る余裕はない！');return}
  if(lc.canBack){const m=lc.canBack();if(m!==true){say(m);return}}sfx.door();go(lc.back,S.room)}
$('#nav-back').innerHTML='<svg viewBox="0 0 52 30" aria-hidden="true"><path d="M4 6 L26 24 L48 6" fill="none" stroke="#e8ddd2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>戻る</span><kbd>Space</kbd>';
$('#nav-back').addEventListener('click',goBack);
$('#inv').addEventListener('click',e=>{const b=e.target.closest('[data-item]');if(b){sfx.click();say(ITEMS[b.dataset.item].desc)}});
$('#btn-rec').addEventListener('click',()=>{if(S&&!S.dead){sfx.click();recordsOv()}});
$('#btn-nk').addEventListener('click',()=>{if(S&&!S.dead){sfx.click();notebookOv(0)}});
$('#btn-snd').addEventListener('click',e=>{AU.on=!AU.on;ac();if(AU.m)AU.m.gain.value=AU.on?.9:0;e.currentTarget.textContent=AU.on?'音 ON':'音 OFF'});

/* ---------- picture / terminal notes ---------- */
function picOv(t,canvas,note){sfx.paper();openOv(`<div class="panel pic"><p class="pt">${t}</p><img alt="${t}" src="${canvas.toDataURL('image/jpeg',.9)}"><p class="note">${note||''}</p><button class="btn" type="button" data-close>閉じる</button></div>`)}
function termNote(t,ls){sfx.blip();openOv(`<article class="paper term"><p class="no">SYSTEM OUTPUT</p><h3>${t}</h3>${ls.map(l=>`<p>${l}</p>`).join('')}<p class="tip">クリックで閉じる</p></article>`,()=>closeOv())}
function onRecord(){if(S.records.length===9&&S.layer===2&&!S.flags.revealed){S.flags.revealed=1;later(()=>{sfx.grind();say('どこかで、重いシャッターが巻き上がる音がした。',6000);if(S.room==='b3')render()},1200)}}

/* ---------- the chase & the locker ---------- */
function startChase(){const f=S.flags;if(f.chaseDone||S.layer!==1||S.room!=='hall2')return;const lc=loc();f.chasing=1;f.wander=null;f.chaseT=0;f.chaseZ=E.P.z<-13?lc.z0-.6:lc.z1+1.2;
  seen('n2');render();sfx.sting2();say('……足音。廊下の奥から、何かが来る。ロッカーに隠れなければ！',9000);chaseFoot()}
function chaseFoot(){let iv=950;const f=S.flags,foot=()=>{if(!f.chasing)return;sfx.step();iv=Math.max(320,iv*.93);later(foot,iv)};foot()}
function chaserMesh(c){const f=S.flags;const b=c.billboard('n2',0,0,f.chaseZ,2.3,{glow:'#383838',maxW:2.1,nk:6.5});E.loc._ch=b}
function chaseTick(dt,P,f){if(!f.chasing||!E.loc._ch||S.dead||!ov.hidden)return;f.chaseT+=dt;const sp=Math.min(2.6,.55+f.chaseT*.14),dir=P.z>f.chaseZ?1:-1;f.chaseZ+=sp*dt*dir;
  const b=E.loc._ch;b.position.set(P.x*.4,0,f.chaseZ);b.lookAt(P.x,0,P.z);E.dirty=true;const lz=-12.75,nr=Math.abs(P.z-lz)<2.6;peril('chase',{is:'足音が、近づいてくる',act:nr?'ロッカーを調べる':'ロッカーに隠れる',v:Math.min(1,(Math.abs(P.z-f.chaseZ)-1.15)/14),dir:dirOf(P.x*.4,f.chaseZ)});perilEl.querySelector('.pt2 b').textContent=nr?'ロッカーを調べる':`ロッカーまで　あと ${Math.round(Math.abs(P.z-lz))}m`;if(Math.abs(P.z-f.chaseZ)<1.15){f.chasing=0;die('caught')}}
function enterLocker(){const f=S.flags;f.chasing=0;f.passed=0;f.peekN=0;clearT();sfx.locker();setTimeout(()=>sfx.breath(),700);
  if(E.loc._ch)E.loc._ch.visible=false;const cam=E.cam,P=E.P;const lz=clamp(P.z,-13.2,-12.3);
  cam.position.set(-.85,1.5,lz);cam.rotation.order='YXZ';cam.rotation.set(-.05,-LW+.55,0);renderer.render(E.sc,cam);let url='';try{url=renderer.domElement.toDataURL('image/jpeg',.85)}catch(e){}
  let slits='M0 0H960V600H0Z';for(let k=0;k<7;k++){const y=170+k*42;slits+=`M110 ${y}H850V${y+24}H110Z`}
  openOv(`<div class="locker"><svg viewBox="0 0 960 600" aria-label="ロッカーの中。扉の隙間から廊下が見える">${GDEFS}<image href="${url}" width="960" height="600" preserveAspectRatio="xMidYMid slice"/><g class="pass"><g transform="translate(0 620) scale(1.5)">${art('n2',0,0,240)}</g></g><rect width="960" height="600" fill="#000" opacity=".5"/><path d="${slits}" fill="#0b0a09" fill-rule="evenodd"/></svg><p class="lk-msg" id="lk-msg">息を殺す。……動かないで。</p><button class="btn lk-out" type="button" id="lk-out">外に出る</button></div>`,
    e=>{if(!e.target.closest('#lk-out'))return;if(!f.passed){if(!f.peekN){f.peekN=1;sfx.creak();const m=$('#lk-msg');if(m)m.textContent='……すぐ外にいる。足音が消えるまで、動いてはいけない。';return}closeOv();die('peek');return}
      closeOv();f.chaseDone=1;f.tagDrop=1;sfx.locker();Object.assign(E.P,{x:-.2,z:lz,yaw:-LW*.6});render();say('足音は遠ざかった。……床に、何かが落ちている。')},{closable:false});
  const hb=()=>{if(f.passed)return;sfx.heart();later(hb,900)};later(hb,400);
  [1900,2600,3300,4000,4700,5400,6100,6800].forEach(t=>later(()=>sfx.step(),t));
  later(()=>{f.passed=1;const m=$('#lk-msg');if(m)m.textContent='足音が、遠ざかっていく……'},8600)}

/* the specimen jars */
/* each small one groans at its own pitch: low, rough, but the note is clear */
sfx.groan=snd((t,i)=>{const c=AU.ctx,f=PENTA[i]/2,out=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(f*2.2,t);lp.frequency.linearRampToValueAtTime(f*5,t+.15);lp.frequency.exponentialRampToValueAtTime(f*1.6,t+1.5);lp.Q.value=4;
  out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.32,t+.07);out.gain.setValueAtTime(.3,t+.9);out.gain.exponentialRampToValueAtTime(.0001,t+1.6);lp.connect(out);out.connect(AU.m);
  const rasp=c.createGain();rasp.gain.value=.65;const lfo=c.createOscillator();lfo.frequency.value=31;const lg=c.createGain();lg.gain.value=.35;lfo.connect(lg);lg.connect(rasp.gain);rasp.connect(lp);
  const vib=c.createOscillator();vib.frequency.value=5.2;const vg=c.createGain();vg.gain.value=f*.018;vib.connect(vg);
  [['sawtooth',1,.5],['square',1.004,.25],['sine',.5,.6]].forEach(([ty,m,g0])=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f*m*.9,t);o.frequency.exponentialRampToValueAtTime(f*m,t+.09);vg.connect(o.frequency);g.gain.value=g0;o.connect(g);g.connect(rasp);o.start(t);o.stop(t+1.7)});
  lfo.start(t);vib.start(t);lfo.stop(t+1.7);vib.stop(t+1.7);nz(t,.01,.12,.08,'bandpass',f*6,2,f*2)});
function jarPlay(i,f){sfx.groan(i);JR.i=i;JR.t=E.t;E.dirty=true;
  if(f.specDone)return;f.seq=f.seq||[];f.seq.push(i);const k=f.seq.length-1;
  if(MEL[k]!==i){f.wrong=(f.wrong||0)+1;f.seq=[];setTimeout(()=>sfx.wrong(),250);
    if(f.wrong>=3){later(()=>die('specimen'),600);return}say(f.wrong===1?'標本たちが、一斉にこちらを向いた。':'瓶の中で、何かが暴れている。……次はない。');return}
  if(f.seq.length===MEL.length){f.specDone=1;later(()=>{sfx.crack();render();say('最後の音が響くと、真ん中の瓶にひびが入り、割れた。')},500)}}

/* loop ending shows the first cell again */
function showLoopCell(){const L=S.layer,R0=S.room,F=S.flags;S.layer=0;S.room='cell';S.flags={gotKey:1};E.gaze.tx=E.gaze.ty=E.gaze.x=E.gaze.y=0;buildLoc(LOC[0].cell);S.layer=L;S.room=R0;S.flags=F}

/* ---------- floor maps: a board near the start of every corridor, burnt in places ---------- */
function mapSVG(hid,here){const L=S.layer,lc=LOC[L][hid];if(!lc||lc.type!=='hall')return'';const z0=lc.z0,z1=lc.z1,Y=z=>50+(z0-z)/(z0-z1)*400;const r=rng(hash('map'+L+hid));
  const rooms=Object.entries(lc.entries||{}).filter(([k])=>k!=='start'&&LOC[L][k]);let g='';
  g+=`<rect x="128" y="40" width="44" height="420" fill="#d9d1bd" stroke="#3a3128" stroke-width="2"/>`;
  rooms.forEach(([k,en])=>{const nm=LOC[L][k].name.replace(/^.*?　/,'').replace(/（.*?）/,'');const y=Y(en.z);
    if(Math.abs(en.x||0)<.1){const top=Math.abs(en.z-z0)<Math.abs(en.z-z1);const yy=top?8:462;g+=`<rect x="100" y="${yy}" width="100" height="30" fill="#efe8d6" stroke="#3a3128" stroke-width="2"/><text x="150" y="${yy+20}" text-anchor="middle">${nm}</text>`}
    else{const left=en.x<0,x=left?18:176;g+=`<rect x="${x}" y="${y-18}" width="106" height="36" fill="#efe8d6" stroke="#3a3128" stroke-width="2"/><text x="${x+53}" y="${y+5}" text-anchor="middle">${nm}</text><line x1="${left?124:172}" y1="${y}" x2="${left?128:176}" y2="${y}" stroke="#3a3128" stroke-width="3"/>`}});
  /* you are here: in the corridor, or in the room you came from */
  let me=null;if(here)me=[150+clamp(here[0],-1,1)*14,Y(here[1])];else if(S.room===hid)me=[150+clamp(E.P.x,-1,1)*14,Y(E.P.z)];else{const en=(lc.entries||{})[S.room];if(en)me=[150+(en.x<0?-90:en.x>0?90:0),Y(en.z)]}
  if(me)g+=`<circle cx="${me[0]}" cy="${me[1]}" r="7" fill="#c0301c"/><text x="${me[0]+11}" y="${me[1]-9}" fill="#c0301c" font-size="13">現在地</text>`;
  let burn='';for(let i=0;i<3;i++){const cx=r()*300,cy=40+r()*420,rad=20+r()*45;burn+=`<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${rad.toFixed(0)}" fill="url(#mb)"/>`}
  return `<svg class="fmap" viewBox="0 0 300 500" role="img" aria-label="${lc.name}の案内図"><defs><radialGradient id="mb"><stop offset="0" stop-color="#140c08" stop-opacity=".9"/><stop offset=".6" stop-color="#3a2416" stop-opacity=".55"/><stop offset="1" stop-color="#3a2416" stop-opacity="0"/></radialGradient></defs>
    <rect width="300" height="500" fill="#e6dfcc"/><g font-family="${SANS.replace(/"/g,"'")}" font-size="14" fill="#2a241e">${g}</g>${burn}</svg>`}
function mapOv(hid){S.flags.maps=S.flags.maps||{};S.flags.maps[S.layer+':'+hid]=1;sfx.paper();const lc=LOC[S.layer][hid];
  openOv(`<div class="panel mapp"><p class="pt">${lc.name}　案内図</p>${mapSVG(hid)}<p class="note">壁に貼られた避難経路図。ところどころ焼けている。（Mキーでもう一度見られる）</p><button class="btn" type="button" data-close>閉じる</button></div>`)}
function curHall(){const lc=loc();if(lc.type==='hall')return S.room;if(lc.back&&LOC[S.layer][lc.back]&&LOC[S.layer][lc.back].type==='hall')return lc.back;return null}
addEventListener('keydown',e=>{if(e.code!=='KeyM'||!playing()||e.repeat)return;const h=curHall();if(h&&S.flags.maps&&S.flags.maps[S.layer+':'+h]){e.preventDefault();mapOv(h)}else if(h)say('この階の案内図は、まだ見ていない。')});
