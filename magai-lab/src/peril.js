/* ═════ being hunted: what is coming, from where, and what to do about it ═════ */
const perilEl=(()=>{const d=document.createElement('div');d.id='peril';d.hidden=true;d.setAttribute('role','alert');d.innerHTML='<i class="pe"></i><div class="pb"><p class="pt1"></p><p class="pt2"><b></b><kbd></kbd></p><div class="pg"><i></i></div></div>';stage.appendChild(d);return d})();
const PERIL={id:null,t:0,T:0,v:null};
/* id, what it is, what to do, the key for it, seconds left (or a value set from outside, 1 safe … 0 caught) */
function peril(id,o){if(!S||S.dead)return;if(PERIL.id!==id){PERIL.id=id;perilEl.querySelector('.pt1').textContent=o.is||'';perilEl.querySelector('.pt2 b').textContent=o.act;const k=perilEl.querySelector('kbd');k.textContent=E.touch?'':(o.key||'');k.hidden=!k.textContent;perilEl.hidden=false;PERIL.t=PERIL.T=o.t||0;PERIL.v=o.t?null:1}
  if(o.v!==undefined)PERIL.v=o.v;perilEl.dataset.dir=o.dir||'';}
function perilOff(id){if(id&&PERIL.id!==id)return;PERIL.id=null;perilEl.hidden=true}
function perilFrame(dt){if(!PERIL.id)return;if(!S||S.dead||!scr.hidden){perilOff();return}if(PERIL.T)PERIL.t=Math.max(0,PERIL.t-dt);const v=PERIL.T?PERIL.t/PERIL.T:PERIL.v;perilEl.style.setProperty('--v',clamp(v,0,1).toFixed(3));perilEl.classList.toggle('near',v<.4);perilEl.classList.toggle('mute',!CFG.hints)}
/* which side of the picture a place is on */
function dirOf(x,z){const P=E.P,a=Math.atan2(-(x-P.x),-(z-P.z))-P.yaw,q=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(q)<.55?'':Math.abs(q)>2.3?'back':q>0?'left':'right'}
{const _c=clearT;clearT=function(){perilOff();return _c.apply(this,arguments)}}
{const _f=loopFrame;loopFrame=function(dt,live){_f(dt,live);perilFrame(dt)}}

/* how each of them is survived, said once the first time it nearly has you, and again on the screen after a death */
const LESSON={trap:'なにかがいる部屋では、すぐに「戻る」。立ち止まらなければ、追ってはこない。',shelf:'黒い点が増えている場所には、もう手を入れない。',drain:'白いものが見えた穴は、二度とのぞかない。',mask:'鍵を取ったら、口が開ききる前に部屋を出る。',rabbit:'動かないものには、触らず通り過ぎる。',caught:'足音が聞こえたら、廊下の中ほどのロッカーに隠れる。',peek:'ロッカーの中では、足音が消えるまで動かない。',specimen:'瓶の鳴る順は、歌の書きつけに残っている。間違えるほど、起こしてしまう。',eternal:'四つ目の踊り場で足を止め、来た道を戻る。',eye:'目のあるものが垂れていたら、触らずに離れる。',door:'答えのない扉を、何度もたたかない。',gaze:'立っているものは見つめない。目をそらしたまま、横を通り過ぎる。'};
/* where it comes from, seen from your eyes */
const FROM={drain:[0,-2.3,-1.3],eye:[0,2.1,-1.6],shelf:[-1.1,-.4,-1.7],door:[0,-.2,-2.6],specimen:[.1,-.3,-1.8],mask:[0,0,-1.6],peek:[0,0,-1.5]};
const LIVE_NK=['trap','caught','gaze','rabbit','eye','eternal'];

/* ---------- the attack. You are turned to face it if it was behind you; it crosses the room from where it stood; its mouth fills
   the picture, holds there a moment, and closes over everything ---------- */
jumpscare=function(g,h,cb,o={}){const cam=E.cam;if(!cam.parent)E.sc.add(cam);const miss=o.miss;
  const go=()=>{nkNear(g);if(g.userData.wall){g.userData.wall.value.set(-1e4,1e4,-1e4,1e4);g.userData.floor.value=-1e4}if(g.userData.mat){g.userData.mat.color.set('#87837e');g.userData.mat.emissive.set('#050505')}/* so close, the lamp would burn the skin out */let from=null,turn=0;
    if(LIVE_NK.includes(o.cause)){let best=null,bd=99;for(const n of E.nkm||[]){if(n.g===g||!n.g.parent||!shown(n.g))continue;const w=n.g.getWorldPosition(new THREE.Vector3()),d=w.distanceTo(cam.position);if(d<bd&&d<14){bd=d;best=n.g;from=w}}if(best)best.visible=false}
    cam.rotation.order='YXZ';if(from){const dx=from.x-cam.position.x,dz=from.z-cam.position.z,a=Math.atan2(-dx,-dz)-cam.rotation.y;turn=Math.atan2(Math.sin(a),Math.cos(a))}
    const y0=cam.rotation.y,p0=cam.rotation.x,Tt=Math.abs(turn)>.5?.26:.08,Ta=miss?.42:.5,Th=miss?.12:.2,Tb=miss?0:.24;
    const st=from?new THREE.Vector3(0,-.2,-Math.max(1.6,Math.hypot(from.x-cam.position.x,from.z-cam.position.z))):new THREE.Vector3(...(FROM[o.cause]||[0,-.2,-3]));
    cam.add(g);g.visible=false;g.rotation.set(0,0,0);const lt=new THREE.PointLight('#efe6da',0,7,2);lt.position.set(-.85,.55,-.15);cam.add(lt);evenOut(lt);
    stopAmb&&stopAmb();humSet(0);stage.classList.add('nohint');sfx.sting2();let t=0,cried=0,done=0;const M=new THREE.Vector3(),A=new THREE.Vector3(),F=new THREE.Vector3(0,0,-.6);
    const fit=()=>{const b=g.userData.bite,th=Math.tan(cam.fov*Math.PI/360);return b?F.z*-th/b.r:2.2};/* the scale at which the mouth is as tall as the picture */
    E.anims.push(dt=>{if(done)return false;t+=dt;const kt=clamp(t/Tt,0,1);if(turn){cam.rotation.y=y0+turn*kt*kt*(3-2*kt);cam.rotation.x=p0*(1-kt)}
      if(t<Tt)return true;if(!cried){cried=1;g.visible=true;lt.intensity=.85;stage.classList.add('scare');miss?sfx.static():sfx.scream()}
      const a=clamp((t-Tt)/Ta,0,1),e=a*a*a*.7+a*.3,b=Tb?clamp((t-Tt-Ta-Th)/Tb,0,1):0,q=fit();
      const s=(1+(q*(miss?1:1.42)-1)*e)*(1+b*b*1.6);g.scale.setScalar(s);const j=(.015+.05*a)*(b?1.6:1);g.rotation.set((Math.random()-.5)*j*.5,0,(Math.random()-.5)*j);
      if(g.userData.mouthU)g.userData.mouthU.value=.62-.12*a+Math.sin(t*38)*.03+1.5*b;A.lerpVectors(st,F,e);g.updateMatrix();if(g.userData.bite)M.copy(g.userData.bite.at()).applyEuler(g.rotation).multiplyScalar(s);else M.set(0,h*.7*s,0);
      g.position.set(A.x-M.x+(Math.random()-.5)*j,A.y-M.y+(Math.random()-.5)*j,A.z-M.z);lt.intensity=.85*(Math.random()<.2?.35:1);
      if(b>.62)cut(1);if(t>=Tt+Ta+Th+Tb){done=1;cut(1);stage.classList.remove('scare');setTimeout(()=>{cam.remove(g);cam.remove(lt);cb()},miss?380:650)}return true})};
  let n=0;const wait=()=>{nkRush(g.userData.form);if(g.userData.bite||n++>34)go();else setTimeout(wait,30)};wait()};
/* one more light would mean new shaders at the worst moment: it takes the place of one of the idle ones */
function evenOut(){let p=null;E.sc.traverse(o=>{if(o.userData.pad&&o.visible)p=o});if(p)p.visible=false}

/* ---------- the first time, it only takes hold of you. What it was and how to live through it is said; the second time it is death ---------- */
const NOMERCY=['furnace','nanika'];
const MISS={
  trap(){S.flags.trapSeen=1;S.room='cell'},caught(){const f=S.flags,P=E.P;f.chasing=1;f.chaseT=0;f.chaseZ=clamp(P.z+(f.chaseZ>P.z?1:-1)*10,LOC[1].hall2.z1+1,LOC[1].hall2.z0-.6)},
  gaze(){const st=S.stk&&S.stk[S.layer+':'+S.room];if(st){st.X=.3;E.P.yaw+=Math.PI*.55}},mask(){S.flags.maskMonster=0;S.flags.mouthOpen=0;S.room=LOC[S.layer][S.room].back||S.room},
  drain(){S.flags.drainN=1},shelf(){S.flags.shelfN=6},rabbit(){S.flags.rab=1},eye(){S.flags.eyeN=1},door(){S.flags.doorN=2},specimen(){S.flags.wrong=1;S.flags.seq=[]},
  eternal(){S.flags.step=4;E.P.z=LAND(4)-.6;E.P.yaw=PI}};
const _die1=die;
die=function(c){if(!S||S.dead)return;SAVE.near=SAVE.near||[];perilOff();
  if(NOMERCY.includes(c)||!MISS[c]||SAVE.near.includes(c)||SAVE.deaths.includes(c)||die.force){S.lastDeath=c;lessonEl.hidden=true;return _die1(c)}
  SAVE.near.push(c);persist();S.dead=true;clearT();closeOv();hintEl.classList.remove('on');msgEl.textContent='';E.keys.clear();E.zoom=null;$('#hud').hidden=true;$('#nav-back').hidden=true;
  const form=DFORM[c]||(c==='trap'?trapForm():'n25');if(form[0]==='n')seen(form);
  jumpscare(killerGroup(form,2.3),2.3,()=>{S.dead=false;BODY.jolt=.8;sfx.thud();MISS[c]();stage.classList.remove('nohint');$('#hud').hidden=false;render();startAmb(S.layer);cut(0);saveRun();
    if(c==='caught')chaseFoot();lessonShow(c)},{cause:c,miss:1})};
/* said large, in the middle, long enough to read; the game does not wait for it */
const lessonEl=(()=>{const d=document.createElement('div');d.id='lesson';d.hidden=true;stage.appendChild(d);return d})();let lesT=0;
function lessonShow(c){lessonEl.innerHTML=`<p>――振りほどいた。次は、助からない。</p><p>${LESSON[c]}</p>`;lessonEl.hidden=false;clearTimeout(lesT);lesT=setTimeout(()=>lessonEl.hidden=true,7500)}

{const _g=go;go=function(id,en){if(!busy)lessonEl.hidden=true;return _g(id,en)}}
