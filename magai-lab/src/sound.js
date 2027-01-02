/* ═════ recorded sounds over the synthesized ones ═════
   "Oculus Audio Pack 01" (Oculus VR, LLC, CC BY 4.0) made old with tools/sound_make.py: 22 kHz mono, the top cut, the bits lowered.
   They live in sounds.js beside index.html ({name: base64 mp3}), fetched after the title is up. Until a recording is there, when the
   file is missing, or when 「録音の音」 is off in the settings, the synthesized sound plays, so nothing ever goes silent. */
const SND={buf:{},asked:0,turn:{},last:{},far:30};
const SND_MAP={step:['step1','step2','step3','step4','step5'],stepm:['stepm1','stepm2','stepm3'],door:['door1'],doorh:['door2'],locked:['locked'],unlock:['unlock'],locker:['locker'],lever:['lever'],power:['power'],
  paper:['paper1','paper1','paper2'],pickup:['pickup'],creak:['creak1','creak2'],grind:['grind'],breath:['breath'],setsu:['breath'],squish:['squish1','squish2'],bones:['bones'],scrape:['scrape1','scrape2'],whisper:['whisper'],sting:['sting1','sting2']};
/* level of each, against what it replaces */
const SND_VOL={step:.3,stepm:.26,door:.5,doorh:.5,locked:.5,unlock:.42,locker:.48,lever:.34,power:.42,paper:.5,pickup:.27,creak:.17,grind:.27,breath:.18,setsu:.25,squish:.5,bones:.8,scrape:.16,whisper:.2,sting:.7,chain:.4,creature:.4,thud1:.5,thud2:.5};
const SND_LOOP={amb0:[.1,12.1],amb1:[.1,10.1],amb2:[.1,14.1],hvac:[.1,10.1]};
function sndLoad(){if(SND.asked)return;SND.asked=1;const s=document.createElement('script');s.src='sounds.js';s.async=true;s.onerror=()=>{};
  s.onload=async()=>{const D=window.MAGAI_SOUNDS,O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!D||!O)return;let c;try{c=new O(1,1,22050)}catch(e){try{c=new O(1,1,44100)}catch(e2){return}}/* decoded at their own rate: a third of the memory */
    for(const n in D){try{const b=atob(D[n]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);SND.buf[n]=await new Promise((ok,ng)=>c.decodeAudioData(u.buffer,ok,ng))}catch(e){}D[n]=null;await new Promise(r=>setTimeout(r,12))}
    window.MAGAI_SOUNDS=null;if(AU.ambG&&S)bedOn(S.layer)};
  document.body.appendChild(s)}
/* one recording. vol: against its own level, rate: lower is slower and deeper, pan −1…1, low: cut above this (far away, behind a wall), at: seconds from now */
function sndPlay(k,{vol=1,rate=1,pan=0,low=0,at=0}={}){if(!CFG.rec)return false;const names=SND_MAP[k]||[k],i=(SND.turn[k]=((SND.turn[k]??-1)+1)%names.length),b=SND.buf[names[i]];if(!b)return false;const c=ac();if(!c)return false;
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate*(.97+Math.random()*.06);g.gain.value=vol*(SND_VOL[k]??.6);let o=s;
  if(low){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=low;o.connect(f);o=f}o.connect(g);o=g;if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;o.connect(p);o=p}o.connect(AU.m);s.start(c.currentTime+at);return true}
/* rooms shut with steel, and floors of steel */
const STEEL=['cell','cell2','cell3','trap','vault','culture','furnace','specimen','cold','b2','b3','hall3'],GRATE=['elev','eternal'];
{const syn={...sfx},wrap=(k,f)=>{sfx[k]=(...a)=>{if(!f(...a)&&syn[k])syn[k](...a)}},once=(k,ms)=>{const t=performance.now();if(t-(SND.last[k]||-1e9)<ms)return false;SND.last[k]=t;return true};
  for(const k of['locked','unlock','lever','power','paper','pickup','creak','grind','sting'])wrap(k,()=>sndPlay(k));
  wrap('step',()=>sndPlay(S&&GRATE.includes(S.room)?'stepm':'step'));wrap('door',()=>sndPlay(S&&STEEL.includes(S.room)?'doorh':'door'));
  sfx.locker=()=>{sndPlay('locker')||syn.door()};sfx.scrape=()=>{sndPlay('scrape')||syn.creak()};
  /* your own breath is three seconds long: one at a time */
  wrap('breath',()=>!CFG.rec||!SND.buf.breath?false:(once('breath',2500)&&sndPlay('breath'),true));
  /* セツ breathes: the same lungs, far down and very large, over the low tone that was always there */
  sfx.setsu=()=>{syn.breath();sndPlay('setsu',{rate:.42,low:900})};
  sfx.squish=()=>{syn.thud();sndPlay('squish')};
  wrap('scream',()=>{syn.scream();sndPlay('sting',{vol:.8});sndPlay('bones',{at:.62});return true})}
/* the air of each floor lies under the synthesized drone, which keeps its drips and settling */
function bedOn(L){const c=AU.ctx,n=['amb0','amb1','amb2'][L],b=SND.buf[n];if(!CFG.rec||!c||!b||!AU.ambG||AU.ambG.bed)return;AU.ambG.bed=1;const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime;s.buffer=b;s.loop=true;[s.loopStart,s.loopEnd]=SND_LOOP[n];
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime([.22,.16,.075][L],t+3);s.connect(g);g.connect(AU.ambG);s.start(t,SND_LOOP[n][0]);AU.amb.push(s)}
{const _s=startAmb;startAmb=function(L){_s(L);bedOn(L)}}
/* now and then, a long way off and through walls. Rare, so that it is noticed */
function farTick(dt,live){if(!live||!S||S.dead||!AU.ambG||BODY.X>.2||S.flags.chasing||PERIL.id)return;SND.far-=dt;if(SND.far>0)return;SND.far=rr(38,85);const L=S.layer,r=Math.random(),pan=rr(-.8,.8);
  if(L===2&&r<.35)sndPlay('chain',{vol:.4,low:1100,pan});else if(L>0&&r<.55)sndPlay('creature',{vol:.3,rate:.8,low:650,pan});else if(r<.75)sndPlay(Math.random()<.5?'thud1':'thud2',{vol:.5,rate:.8,low:700,pan});else sndPlay('creak',{vol:.6,rate:.85,low:1000,pan})}
{const _f=loopFrame;loopFrame=function(dt,live){_f(dt,live);farTick(dt,live)}}
