/* 調べ：琴・尺八・ししおどし（音声ファイルなし、その場で合成） */
let ac,master,wet,playing=false,tPhrase,tShishi;
const bgmTag=document.getElementById('bgmTag');
const SCALE=[146.83,164.81,196.00,220.00,261.63,293.66,329.63,392.00,440.00,523.25,587.33]; // 陽音階 D E G A C
function noiseBuf(sec){const b=ac.createBuffer(1,ac.sampleRate*sec,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function setupAudio(){
  ac=new (window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
  wet=ac.createDelay(2);wet.delayTime.value=.47;const fb=ac.createGain();fb.gain.value=.4;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1600;
  wet.connect(lp);lp.connect(fb);fb.connect(wet);lp.connect(master);
  [73.42,110].forEach((f,i)=>{const o=ac.createOscillator();o.frequency.value=f;const g=ac.createGain();g.gain.value=.03;o.connect(g);g.connect(master);o.start();
    const l=ac.createOscillator();l.frequency.value=.04+i*.03;const lg=ac.createGain();lg.gain.value=.02;l.connect(lg);lg.connect(g.gain);l.start();});
  const n=ac.createBufferSource();n.buffer=noiseBuf(2);n.loop=true;
  const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=450;bp.Q.value=.7;
  const ng=ac.createGain();ng.gain.value=.011;n.connect(bp);bp.connect(ng);ng.connect(master);n.start();
  const wl=ac.createOscillator();wl.frequency.value=.06;const wg=ac.createGain();wg.gain.value=220;wl.connect(wg);wg.connect(bp.frequency);wl.start();
  const s=ac.createBufferSource();s.buffer=noiseBuf(3);s.loop=true;
  const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=2400;
  const sg=ac.createGain();sg.gain.value=.006;s.connect(hp);hp.connect(sg);sg.connect(master);s.start();
}
function koto(f,t,vol){
  const o=ac.createOscillator(),o2=ac.createOscillator(),o3=ac.createOscillator(),g=ac.createGain();
  o.type='triangle';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2.004;o3.type='sine';o3.frequency.value=f*3.01;
  const g2=ac.createGain();g2.gain.value=.3;const g3=ac.createGain();g3.gain.value=.08;
  o2.connect(g2);g2.connect(g);o3.connect(g3);g3.connect(g);o.connect(g);
  o.frequency.setValueAtTime(f*1.012,t);o.frequency.exponentialRampToValueAtTime(f,t+.08);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+2.8);
  g.connect(master);g.connect(wet);[o,o2,o3].forEach(x=>{x.start(t);x.stop(t+3)});
}
function shakuhachi(f,t,dur){
  const o=ac.createOscillator();o.type='sine';o.frequency.value=f;
  const vib=ac.createOscillator();vib.frequency.value=5;const vg=ac.createGain();vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.012,t+dur*.6);
  vib.connect(vg);vg.connect(o.frequency);
  const br=ac.createBufferSource();br.buffer=noiseBuf(dur+.5);const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*2;bp.Q.value=3;
  const bg=ac.createGain();bg.gain.value=.5;br.connect(bp);bp.connect(bg);
  const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.7);g.gain.setValueAtTime(.05,t+dur-.9);g.gain.linearRampToValueAtTime(0,t+dur);
  o.connect(g);bg.connect(g);g.connect(master);g.connect(wet);
  o.frequency.setValueAtTime(f*.97,t);o.frequency.linearRampToValueAtTime(f,t+.5);
  o.start(t);vib.start(t);br.start(t);o.stop(t+dur);vib.stop(t+dur);br.stop(t+dur);
}
function shishiodoshi(){
  if(!playing)return;
  const t=ac.currentTime+.05;
  const o=ac.createOscillator();o.type='sine';o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(140,t+.12);
  const g=ac.createGain();g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);
  const n=ac.createBufferSource();n.buffer=noiseBuf(.2);const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=4;
  const ng=ac.createGain();ng.gain.setValueAtTime(.12,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.08);
  o.connect(g);n.connect(bp);bp.connect(ng);[g,ng].forEach(x=>{x.connect(master);x.connect(wet)});
  o.start(t);o.stop(t+.3);n.start(t);
  tShishi=setTimeout(shishiodoshi,16000+Math.random()*14000);
}
let idx=5;
function phrase(){
  if(!playing)return;
  const t=ac.currentTime+.05,r=Math.random();
  if(r<.18){for(let k=0;k<6;k++)koto(SCALE[3+k],t+k*.06,.045);idx=8;}
  else if(r<.33){shakuhachi(SCALE[Math.floor(Math.random()*4)+3],t,3.5+Math.random()*2);}
  else{const n=1+Math.floor(Math.random()*3);
    for(let k=0;k<n;k++){idx=Math.max(2,Math.min(SCALE.length-1,idx+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)]));
      koto(SCALE[idx],t+k*(.4+Math.random()*.35),.08+Math.random()*.03);}}
  tPhrase=setTimeout(phrase,2200+Math.random()*2800);
}
function startBgm(){
  if(!ac)setupAudio();ac.resume();
  if(playing)return;playing=true;
  master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(master.gain.value,ac.currentTime);master.gain.linearRampToValueAtTime(.9,ac.currentTime+3);
  bgmTag.setAttribute('aria-pressed','true');phrase();tShishi=setTimeout(shishiodoshi,6000);
}
function stopBgm(){
  playing=false;clearTimeout(tPhrase);clearTimeout(tShishi);bgmTag.setAttribute('aria-pressed','false');
  if(ac){master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(master.gain.value,ac.currentTime);master.gain.linearRampToValueAtTime(0,ac.currentTime+1.5)}
}
bgmTag.onclick=()=>playing?stopBgm():startBgm();
