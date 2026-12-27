/* 音：すべてブラウザ内で合成（資料集サイトと同じしくみ）。FX が効果音の中身 */
const sound=(()=>{
  let rainG=null,ctx=null,fxBus,tuneBus,crackleG,gramIn,cleanIn,hornIn,wowD,out,rev,musicBus,musicLP,roomBus,backBus,backLP,sizzle,hum;
  let on=false,where="reception",musicTimer=null,roomTimer=null,backTimer=null;
  const vol={music:.6,room:.5,back:.45,fx:.7};
  const mtof=m=>440*Math.pow(2,(m-69)/12);
  const R=()=>Math.random();
  const noiseBuf=sec=>{const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*sec),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;return b};
  let nb=null;
  function impulse(sec,decay){const n=Math.ceil(ctx.sampleRate*sec),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,decay)}return b}
  function filt(type,f,q=.7){const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x}
  function gain(v){const g=ctx.createGain();g.gain.value=v;return g}

  function init(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();nb=noiseBuf(3);
    out=gain(0);out.connect(ctx.destination);
    rev=ctx.createConvolver();rev.buffer=impulse(2.8,2.4);const rg=gain(.32);rev.connect(rg).connect(out);
    // 音楽：部屋の響きを足す
    musicBus=gain(vol.music*.9);const mhp=filt("highpass",70);musicLP=filt("lowpass",3600);
    musicBus.connect(mhp).connect(musicLP);musicLP.connect(out);const ms=gain(.6);musicLP.connect(ms).connect(rev);
    tuneBus=gain(1);
    cleanIn=gain(0);gramIn=gain(0);tuneBus.connect(cleanIn).connect(musicBus);tuneBus.connect(gramIn);
    // 蓄音機：盤の回転ムラ → 溝の歪み → ラッパ。毎分78回転なので1周は約0.77秒
    wowD=ctx.createDelay(3);wowD.delayTime.value=.03;
    [[78/60,.00042],[.31,.0011],[6.4,.000028]].forEach(([f,a])=>{const o=ctx.createOscillator(),g=gain(a);o.frequency.value=f;o.connect(g).connect(wowD.delayTime);o.start()});
    const drive=gain(2),sh=ctx.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;cv[i]=Math.tanh(1.7*x+.14)-Math.tanh(.14)}sh.curve=cv;sh.oversample="2x";
    hornIn=gain(1);gramIn.connect(wowD).connect(drive).connect(sh).connect(gain(.4)).connect(hornIn);
    const peak=(f,q,db)=>{const x=filt("peaking",f,q);x.gain.value=db;return x};
    hornIn.connect(filt("highpass",210,.8)).connect(filt("highpass",170,.7)).connect(peak(430,2.2,5)).connect(peak(880,2.6,4)).connect(peak(1550,2.4,6)).connect(peak(2350,3,3)).connect(filt("lowpass",2700,.9)).connect(filt("lowpass",3300,.7)).connect(gain(.62)).connect(musicBus);
    // 効果音：店の明るさに左右されず近くで鳴る。大きくなりすぎないよう最後に抑える
    fxBus=gain(vol.fx);const lim=ctx.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.002;const fb=gain(2.1);fxBus.connect(fb).connect(lim).connect(ctx.destination);
    const fs=gain(.22),fr=ctx.createConvolver();fr.buffer=impulse(1.5,3);fb.connect(fs).connect(fr).connect(lim);
    // 針のノイズ
    const sr=ctx.sampleRate,rev78=60/78,turns=12,ck=ctx.createBuffer(1,Math.floor(sr*rev78*turns),sr),cd=ck.getChannelData(0);
    const pop=(at,a,ms)=>{let k=Math.floor(at*sr),n=Math.floor(ms*sr/1000);const f=900+R()*2200;for(let q=0;q<n*5&&k+q<cd.length;q++)cd[k+q]+=a*Math.exp(-q/n)*Math.sin(6.283*f*q/sr+.6)};
    for(let i=0;i<cd.length;i++){const u=(i/sr/rev78)%1;cd[i]=(R()*2-1)*.05*(.72+.28*Math.sin(6.283*u))}   // 1周ごとに寄せて返す「サー」
    const scr=[[.12,.5],[.147,.28],[.61,.34]];   // 盤の傷：毎周おなじ所で鳴る
    for(let n=0;n<turns;n++)scr.forEach(([u,a])=>pop((n+u)*rev78,a*(.7+R()*.5),.5));
    for(let n=0;n<150;n++)pop(R()*turns*rev78,.05*Math.pow(1-R(),-.6),.25+R()*.5);
    const crackle=ctx.createBufferSource();crackle.buffer=ck;crackle.loop=true;crackleG=gain(0);crackle.connect(crackleG).connect(hornIn);crackle.start();
    // 店内の物音
    roomBus=gain(vol.room);roomBus.connect(out);const rs=gain(.25);roomBus.connect(rs).connect(rev);
    const air=ctx.createBufferSource();air.buffer=nb;air.loop=true;air.connect(filt("lowpass",240)).connect(gain(.32)).connect(roomBus);air.start();
    const sz=ctx.createBufferSource();sz.buffer=nb;sz.loop=true;sizzle=gain(0);sz.connect(filt("highpass",3800)).connect(sizzle).connect(roomBus);sz.start();
    const rn=ctx.createBufferSource();rn.buffer=nb;rn.loop=true;rn.playbackRate.value=.42;rainG=gain(0);const rl=filt("lowpass",620);rn.connect(filt("highpass",45)).connect(rl).connect(rainG).connect(roomBus);rn.start();
    const ho=ctx.createOscillator();ho.frequency.value=56;hum=gain(0);ho.connect(hum).connect(roomBus);ho.start();
    // 奥から聞こえる音：壁越し
    backBus=gain(vol.back);backLP=filt("lowpass",380);backBus.connect(backLP).connect(out);const bs=gain(.5);backLP.connect(bs).connect(rev);
  }

  /* --- 楽器 --- */
  let wowT=0;
  function piano(bus,t,m,v,dur,bright=2800,detune=0){
    const f=mtof(m),g=ctx.createGain(),lp=filt("lowpass",bright);
    const wow=0;
    [[ "triangle",1,1],["sine",2.002,.28],["sine",3.01,.08]].forEach(([type,mul,a])=>{
      const o=ctx.createOscillator(),og=gain(a);o.type=type;o.frequency.value=f*mul;o.detune.value=wow+detune;o.connect(og).connect(lp);o.start(t);o.stop(t+dur+.1)});
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(v*.35,t+.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    lp.connect(g).connect(bus);
  }
  function burst(bus,t,dur,type,f,q,v,attack=.002){
    const s=ctx.createBufferSource();s.buffer=nb;const fl=filt(type,f,q),g=ctx.createGain();
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(fl).connect(g).connect(bus);s.start(t,R()*2);s.stop(t+dur+.05);return fl;
  }
  function thump(bus,t,f0,f1,v,dur){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.6);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(bus);o.start(t);o.stop(t+dur+.05)}

  /* --- 店内の音楽 --- */
  const CH=[ // [ベース, 和音]
    [45,[57,60,64]],[41,[57,60,65]],[38,[57,62,65]],[40,[56,59,64]],
    [45,[57,60,64]],[41,[57,60,65]],[38,[57,62,65]],[40,[56,59,62]]];
  const SCALE=[69,71,72,74,76,77,80,81,83,84,86,88];
  const tones=c=>c[1].map(n=>n+12).concat(c[1].map(n=>n+24)).filter(n=>n>=69&&n<=88);
  function phrase(lift){
    const bars=[];let cur=SCALE.indexOf(76);
    CH.forEach((c,bi)=>{
      const tt=tones(c),notes=[];
      const near=tt.reduce((a,b)=>Math.abs(b-SCALE[cur]-lift)<Math.abs(a-SCALE[cur]-lift)?b:a);
      notes.push(near);cur=Math.max(0,SCALE.indexOf(SCALE.find(s=>s>=near))||0);
      for(let k=0;k<2;k++){
        if(R()<.22){notes.push(null);continue}
        cur=Math.min(SCALE.length-1,Math.max(0,cur+[-2,-1,-1,1,1,2][Math.floor(R()*6)]));notes.push(SCALE[cur]);
      }
      if(bi===7){notes[1]=null;notes[2]=null}
      bars.push(notes);
    });
    return bars;
  }
  let form=[],formIdx=0,beat=0,nextT=0,A=null,B=null,cycle=0;
  function newForm(){A=phrase(0);B=phrase(5);form=[A,A,B,A];formIdx=0;cycle++}
  function scheduleMusic(){
    const spb=60/(62+Math.sin(cycle)*2);
    while(nextT<ctx.currentTime+.4){
      const bar=Math.floor(beat/3)%8,b=beat%3,ph=form[formIdx],c=CH[bar];
      const swing=(R()-.5)*.03;const t=nextT+swing;
      if(b===0)piano(tuneBus,t,c[0],.22,2.6,900);
      else c[1].forEach((n,i)=>piano(tuneBus,t+i*.012,n,.055,1.1,1600));
      const m=ph[bar][b];
      if(m){const odd=R()<.035?-38:0;   // ごくまれに、レコードが歪んだように音程が沈む
        piano(tuneBus,t+.02,m,.13+R()*.04,2.4,3000,odd);}
      beat++;nextT+=spb;
      if(beat%24===0){formIdx++;if(formIdx>=form.length)newForm();}
    }
  }

  /* --- 店内の物音 --- */
  function clink(t,far){const v=far?.05:.12;[2630,3940,5210].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*(far?.93:1)*(1+(R()-.5)*.03);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/(i+1.4),t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+(far?1.4:.9));o.connect(g).connect(roomBus);o.start(t);o.stop(t+1.5)})}
  /* 声のような音：のこぎり波を、口の形（二つの共鳴）に通す */
  function voice(bus,t,dur,f0,f1,A,B,v,rough=0){const o=ctx.createOscillator(),g=ctx.createGain();o.type="sawtooth";o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur);
    const l=ctx.createOscillator(),lg=gain(f0*(rough?.22:.018));l.type=rough?"square":"sine";l.frequency.value=rough||5.2;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+dur+.1);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.25);g.gain.linearRampToValueAtTime(0,t+dur);[A,B].forEach((p,i)=>{const b=filt("bandpass",p[0],6);b.frequency.setValueAtTime(p[0],t);b.frequency.linearRampToValueAtTime(p[1],t+dur);o.connect(b).connect(gain(i?.5:1)).connect(g)});g.connect(bus);o.start(t);o.stop(t+dur+.1)}
  function moan(){const t=ctx.currentTime+.05,n=1+Math.floor(R()*3);for(let i=0;i<n;i++){const p=110+R()*230;voice(backBus,t+i*(.4+R()),2.2+R()*2.4,p*1.1,p*.72,[620,380],[1150,820],.5)}}
  let moanT=null;function moanLoop(){moanT=setTimeout(()=>{if(!on)return;moan();moanLoop()},16000+R()*26000)}
  function roomLoop(){roomTimer=setTimeout(()=>{if(!on)return;const t=ctx.currentTime+.05;
    if(where==="reception"&&R()<.3)FX.bell(.05);
    else{clink(t,where!=="dining"||R()<.4);if(R()<.4)clink(t+.15+R()*.3,true)}
    roomLoop()},6000+R()*11000)}

  /* --- 奥から聞こえる音（解体） --- */
  function chop(t,v){thump(backBus,t,130,48,.9*v,.28);burst(backBus,t,.07,"bandpass",1300,.9,.55*v);burst(backBus,t+.012,.16,"lowpass",650,.7,.28*v,.01)}
  function crack(t,v){for(let i=0;i<3;i++)burst(backBus,t+i*.013+R()*.01,.04,"highpass",2200,.6,.45*v);burst(backBus,t,.09,"bandpass",3200,3,.2*v)}
  function saw(t,strokes,v){for(let i=0;i<strokes;i++){const st=t+i*.48;const f=burst(backBus,st,.42,"bandpass",800,2.2,.32*v,.18);
    f.frequency.setValueAtTime(i%2?1100:720,st);f.frequency.linearRampToValueAtTime(i%2?720:1100,st+.4)}return t+strokes*.48}
  function drip(t){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(1300,t);o.frequency.exponentialRampToValueAtTime(520,t+.08);
    g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g).connect(backBus);o.start(t);o.stop(t+.15)}
  function backEvent(){
    let t=ctx.currentTime+.1;const v=.6+R()*.4;
    const r=R();
    if(r<.55){const n=2+Math.floor(R()*4);for(let i=0;i<n;i++){chop(t,v*(.8+R()*.3));if(R()<.25)crack(t+.05,v);t+=.55+R()*.35}}
    else if(r<.85){t=saw(t,3+Math.floor(R()*4),v);crack(t+.1,v)}
    else{chop(t,v);t+=1.4;chop(t,v*.7)}
    if(where==="butchery")for(let i=0;i<3;i++)drip(t+1+i*(.9+R()*.6));
  }
  function backLoop(){const near=where==="butchery";backTimer=setTimeout(()=>{if(!on)return;backEvent();backLoop()},(near?7000:20000)+R()*(near?8000:26000))}

  /* --- 場所ごとの聞こえ方 --- */
  function place(s){
    where=s||"reception";if(!ctx)return;const t=ctx.currentTime;
    const mLP={reception:3400,dining:3800,kitchen:1500,butchery:520}[where];
    const bLP={reception:340,dining:380,kitchen:900,butchery:2600}[where];
    musicLP.frequency.setTargetAtTime(mLP,t,.8);backLP.frequency.setTargetAtTime(bLP,t,.8);
    musicBus.gain.setTargetAtTime(vol.music*.9*(where==="butchery"?.55:1),t,.8);
    rainG.gain.setTargetAtTime({reception:.5,dining:.26,kitchen:.14,butchery:.16}[where]||0,t,.7);sizzle.gain.setTargetAtTime(burnN*(where==="kitchen"?.03:.006),t,.3);hum.gain.setTargetAtTime(where==="butchery"?.045:0,t,.6);
  }
  function setVol(k,v){vol[k]=v;if(!ctx)return;const t=ctx.currentTime;
    if(k==="music")place(where);if(k==="room")roomBus.gain.setTargetAtTime(v,t,.2);if(k==="fx")fxBus.gain.setTargetAtTime(v,t,.05);if(k==="back")backBus.gain.setTargetAtTime(v,t,.2)}

  /* --- 効果音 ---
     紙：小さな「パチッ」の集まり。粒の強さはべき乗分布（弱い粒が多く、強い粒はまれ）で、下に擦れる音を薄く敷く
     金属：固有振動の重ね合わせ。高い振動ほど早く消える */
  const paperCache={};
  function paperBuf(kind){ // [長さ, 粒の数, 擦れ, 山の位置]
    const list=paperCache[kind]||(paperCache[kind]=[]);
    if(list.length<4){
      const [sec,n,rub,peak]={pick:[.2,60,.05,.3],slide:[.42,120,.11,.35],hang:[.34,95,.07,.2],tear:[.4,420,.16,.6]}[kind];
      const sr=ctx.sampleRate,N=Math.ceil(sr*sec),b=ctx.createBuffer(1,N,sr),d=b.getChannelData(0);
      const env=u=>Math.pow(u<peak?u/peak:(1-u)/(1-peak),1.3);
      let lp=0;for(let k=0;k<N;k++){const w=R()*2-1;lp+=(w-lp)*.45;d[k]=(w-lp)*rub*env(k/N)*(.75+.25*Math.sin(k/sr*61+n))}
      for(let g=0;g<n;g++){
        const u=R();if(R()>env(u)+.05)continue;
        const a=Math.min(1,.05*Math.pow(1-R(),-.75)),f=1500+R()*5200,dec=.0008+R()*.0035,s0=Math.floor(u*N),ph=R()*6.28;
        for(let k=0,m=Math.min(N-s0,Math.floor(dec*6*sr));k<m;k++){const t=k/sr;d[s0+k]+=a*Math.exp(-t/dec)*(.55*Math.sin(6.283*f*t+ph)+.45*(R()*2-1))}
      }
      let mx=0;for(const x of d)mx=Math.max(mx,Math.abs(x));for(let k=0;k<N;k++)d[k]*=.9/mx;
      list.push(b);return b;
    }
    return list[Math.floor(R()*list.length)];
  }
  function paper(kind,v,at=0){const t=ctx.currentTime+at,s=ctx.createBufferSource(),g=gain(v);s.buffer=paperBuf(kind);s.playbackRate.value=.88+R()*.24;s.connect(filt("highpass",420)).connect(filt("lowpass",8200)).connect(g).connect(fxBus);s.start(t)}
  /* parts:[周波数, 強さ, 余韻(秒)] */
  function ring(parts,v,at=0,bus=fxBus){const t=ctx.currentTime+at,k=1+(R()-.5)*.012;
    parts.forEach(([f,a,d])=>[1,1.0021].forEach((w,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*k*w;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a*(i?.42:.58),t+.0015);g.gain.exponentialRampToValueAtTime(.00005,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.02)}))}
  const tick=(v,at=0,f=3600)=>burst(fxBus,ctx.currentTime+at,.018,"bandpass",f,1.4,v,.0006);
  let burnN=0;function burn(n){burnN=n;if(ctx)place(where)}
  const FX={
    growl(v=.5){const t=ctx.currentTime;voice(fxBus,t,1.2,74,58,[320,240],[900,600],v,27);burst(fxBus,t,1.0,"lowpass",220,.8,v*.5,.2)},
    roar(){const t=ctx.currentTime;[[92,54],[61,40],[138,71]].forEach(([a,b],i)=>voice(fxBus,t+i*.05,1.9,a,b,[480,300],[1250,700],.75,31+i*7));burst(fxBus,t,1.7,"bandpass",700,.6,.55,.12);thump(fxBus,t,80,30,.9,.9)},
    satan(){const t=ctx.currentTime;thump(fxBus,t,62,38,1,1.8);ring([[98,1,4.5],[233,.5,3.6],[412,.32,2.6],[655,.2,1.8]],.26);burst(fxBus,t,2.2,"lowpass",140,.8,.4,.6)},
    slap(){const t=ctx.currentTime;thump(fxBus,t,88,42,.55,.3);burst(fxBus,t,.12,"lowpass",900,.8,.3,.004);const f=burst(fxBus,t+.14,.7,"bandpass",1500,3.5,.09,.2);f.frequency.linearRampToValueAtTime(620,t+.8)},
    ember(){const t=ctx.currentTime;burst(fxBus,t,1.5,"bandpass",420,.7,.16,.5);burst(fxBus,t+.5,1.2,"highpass",2600,.6,.035,.3);thump(fxBus,t+.05,52,30,.34,1.1)},
    bang(){const t=ctx.currentTime;[0,.42,.95].forEach((d,i)=>{const v=[.7,.5,.9][i];thump(fxBus,t+d,74,34,v,.5);burst(fxBus,t+d,.09,"lowpass",700,.8,v*.4,.002);ring([[131,1,1.3],[307,.6,.9],[523,.35,.6],[911,.18,.3]],v*.11,d)});voice(fxBus,t+1.5,1.6,88,60,[360,260],[820,620],.22,19)},
    coin(){[0,.08,.15].forEach((d,i)=>ring([[3100+i*420,1,.3],[5200+i*300,.5,.2]],.07,d))},
    hone(){const t=ctx.currentTime;const f=burst(fxBus,t,.26,"bandpass",4200,2.4,.3,.05);f.frequency.linearRampToValueAtTime(5600,t+.24);ring([[4700,.4,.3]],.03,.05)},
    wind(){for(let i=0;i<7;i++)tick(.22,i*.09,2100+i*60)},
    wipe(){const t=ctx.currentTime;for(let i=0;i<3;i++){const f=burst(fxBus,t+i*.2,.2,"bandpass",1500,.8,.12,.07);f.frequency.linearRampToValueAtTime(900,t+i*.2+.18)}ring([[1980,1,.2],[3870,.5,.1]],.07,.62)},
    drop(){ring([[2300,1,.18],[3900,.7,.12],[6100,.3,.08]],.1);tick(.2,.0,3100);ring([[2050,.6,.14]],.05,.09)},
    drip(){drip(ctx.currentTime)},
    step(){const t=ctx.currentTime;thump(fxBus,t,95+R()*20,48,.16,.09);burst(fxBus,t,.05,"lowpass",700+R()*300,.7,.07,.003)},
    thunder(){const t=ctx.currentTime;burst(fxBus,t,.5,"lowpass",900,.6,.5,.01);for(let i=0;i<4;i++){const f=burst(fxBus,t+.12+i*.42+R()*.2,1.6+R(),"lowpass",190,.8,.75-i*.12,.12);f.frequency.linearRampToValueAtTime(70,t+2.4)}},
    match(){const t=ctx.currentTime;const f=burst(fxBus,t,.28,"bandpass",3000,.8,.4,.02);f.frequency.linearRampToValueAtTime(5200,t+.2);burst(fxBus,t+.2,.7,"bandpass",700,.6,.25,.1)},
    sawing(){const t=ctx.currentTime;const f=burst(fxBus,t,.17,"bandpass",R()<.5?1500:1050,1.8,.42,.05);f.frequency.linearRampToValueAtTime(1300,t+.15)},
    slice(){const t=ctx.currentTime;const f=burst(fxBus,t,.3,"bandpass",2600,1.1,.2,.09);f.frequency.linearRampToValueAtTime(1200,t+.28);thump(fxBus,t+.25,130,70,.2,.08)},
    pour(){const t=ctx.currentTime;for(let i=0;i<3;i++)thump(fxBus,t+i*.05+R()*.03,300+R()*260,520+R()*300,.06,.07)},
    shake(){for(let i=0;i<4;i++)burst(fxBus,ctx.currentTime+i*.022+R()*.01,.03,"highpass",5200,.7,.12,.002)},
    creak(){const t=ctx.currentTime;const o=ctx.createOscillator(),g=ctx.createGain(),b=filt("bandpass",900,5);o.type="sawtooth";o.frequency.setValueAtTime(70,t);o.frequency.linearRampToValueAtTime(105,t+.5);o.frequency.linearRampToValueAtTime(62,t+1.1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.2);g.gain.linearRampToValueAtTime(0,t+1.15);o.connect(b).connect(g).connect(fxBus);o.start(t);o.stop(t+1.2)},
    shadow(){const t=ctx.currentTime;[55,58.3,82.4].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type="triangle";o.frequency.value=f*2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+1.1);g.gain.linearRampToValueAtTime(0,t+3.6);o.connect(filt("lowpass",420)).connect(g).connect(fxBus);o.start(t);o.stop(t+3.7)})},
    chop(){const t=ctx.currentTime;thump(fxBus,t,150,55,.75,.2);burst(fxBus,t,.05,"bandpass",1500,.9,.5,.001);ring([[3350,1,.16],[5900,.5,.08]],.05,.004)},
    sizzle(){const t=ctx.currentTime;burst(fxBus,t,1.3,"highpass",3200,.6,.34,.03);burst(fxBus,t+.05,.5,"bandpass",5200,1,.2,.02)},
    boil(){const t=ctx.currentTime;burst(fxBus,t,.35,"bandpass",700,1.2,.5,.03);for(let i=0;i<5;i++)thump(fxBus,t+.12+i*.09+R()*.05,260+R()*160,420+R()*200,.1,.08)},
    write(){for(let i=0;i<5;i++){const f=burst(fxBus,ctx.currentTime+i*.085+R()*.02,.07,"bandpass",3300+R()*900,1.8,.13,.015);f.frequency.linearRampToValueAtTime(2500+R()*2400,ctx.currentTime+i*.085+.07)}},
    plate(){ring([[1980,1,.22],[3870,.6,.12],[6100,.3,.06]],.1);tick(.1,0,2600)},
    ready(){ring([[1568,1,.9],[4300,.2,.3]],.09);ring([[2093,1,1.1],[5700,.2,.3]],.08,.13)},
    great(){[1047,1319,1568,2093].forEach((f,i)=>ring([[f,1,1.3],[f*2.76,.14,.35]],.08,i*.09))},
    bell(v=.3,at=0){tick(v*.9,at,5200);thump(fxBus,ctx.currentTime+at,240,120,v*.25,.05);ring([[2093,1,2.6],[5920,.34,.9],[11300,.1,.3]],v,at)},
    pick(){paper("pick",.3)},
    slide(at=0){paper("slide",.24,at)},
    stamp(at=0){const t=ctx.currentTime+at;thump(fxBus,t,150,62,.8,.14);burst(fxBus,t,.035,"lowpass",1500,.7,.5,.001);paper("pick",.1,at+.05)},
    hang(){paper("hang",.32);ring([[4150,.5,.09],[6480,.3,.06]],.09,.13);tick(.2,.13,3000);ring([[1870,.4,.16],[3320,.3,.1]],.05,.15)},   // 紙を差し込み、玉が真鍮のレールに当たる
    tear(){paper("tear",.42)},
    cloche(at=0){ring([[640,.35,1.0],[1510,1,1.7],[2740,.6,1.2],[4380,.3,.6]],.17,at);tick(.12,at,2400);ring([[3150,1,.12],[5230,.5,.07]],.05,at+.045)},   // 銀の蓋が皿に触れる
    cutlery(at=0){[0,.07+R()*.05].forEach((d,i)=>ring([[2480+i*390,1,.35],[4630+i*510,.6,.22],[7300,.3,.1]],.09,at+d));ring([[2890,1,1.1],[6350,.25,.4]],.045,at+.3)},
    chain(at=0){for(let i=0,t=at;i<7;i++){ring([[1350+R()*900,1,.13],[3100+R()*1500,.7,.08],[6200+R()*900,.3,.04]],.06+R()*.06,t);tick(.07,t,2600);t+=.035+R()*.085}ring([[870,1,.7],[2210,.6,.4]],.035,at+.5)},
    curtain(at=0){const t=ctx.currentTime+at,f=burst(fxBus,t,.95,"bandpass",620,.6,.3,.32);f.frequency.linearRampToValueAtTime(1250,t+.8);for(let i=0;i<5;i++)ring([[2700+R()*800,1,.06],[5100,.4,.04]],.02,at+.08+i*.11+R()*.04)},
    fire(at=0){const t=ctx.currentTime+at,f=burst(fxBus,t,.6,"bandpass",420,.7,.34,.07);f.frequency.exponentialRampToValueAtTime(1100,t+.12);tick(.18,at,2600);tick(.14,at+.05,2900)}
  };
  function play(name,...a){if(on&&ctx)FX[name](...a)}
  /* 記事を開いたときに、その絵にあるものが一度だけ鳴る */
  const ARRIVE={reception:"bell",satan:"curtain",origin:"curtain",dining:"cutlery",guests:"cutlery",dish:"cloche",hero:"cloche",kitchen:"fire",butchery:"chain",overview:"hang"};
  function arrive(pic){if(!on)return;const n=ARRIVE[pic];if(!n)return;n==="bell"?FX.bell(.13,.42):FX[n](.42)}

  /* --- 音楽の種類 --- */
  const HISS=.24;
  let tune="waltz";
  const isGram=()=>tune==="waltz"||tune==="nocturne";
  /* 針を下ろす：コツンと当たって溝をすべり、雑音が立ち上がってから曲が始まる */
  function needle(at){const t=ctx.currentTime+at;
    thump(hornIn,t,300,170,.5,.07);burst(hornIn,t,.03,"bandpass",1700,1,.5,.001);
    const f=burst(hornIn,t+.05,.34,"bandpass",1300,1.1,.34,.03);f.frequency.linearRampToValueAtTime(2300,t+.3);burst(hornIn,t+.44,.03,"bandpass",1500,1,.3,.001);
    crackleG.gain.setTargetAtTime(HISS,t+.06,.12)}
  function cue(at){ // 今の曲を頭から始める
    const t=ctx.currentTime+at,g=isGram();
    [tuneBus,crackleG,gramIn,cleanIn].forEach(x=>x.gain.cancelScheduledValues(t));
    gramIn.gain.setValueAtTime(g?1:0,t);cleanIn.gain.setValueAtTime(g?0:1.5,t);tuneBus.gain.setTargetAtTime(1,t,.05);
    if(g)needle(at+.1);nextT=t+(g?1.7:.3)}
  function setTune(k){const was=isGram();if(k===tune&&form.length)return;tune=k;if(!ctx)return;beat=0;formIdx=0;if(form.length)newForm();const t=ctx.currentTime;
    if(was&&on)burst(hornIn,t,.16,"bandpass",1900,1.2,.4,.02);   // 針を上げる
    tuneBus.gain.cancelScheduledValues(t);tuneBus.gain.setTargetAtTime(0,t,was?.05:.25);crackleG.gain.cancelScheduledValues(t);crackleG.gain.setTargetAtTime(0,t+.1,.04);
    if(on)cue(1);nextT=Math.max(nextT,t+1.3)}
  /* 夜想曲：低い分散和音と弦。旋律は少なめ */
  const NCH=[[45,52,57,60,64],[41,48,57,60,65],[38,50,57,62,65],[40,52,56,59,62],[45,52,57,60,64],[43,50,55,59,65],[41,48,53,57,64],[40,47,56,59,64]];
  function strings(t,ms,dur){ms.forEach((m,i)=>[-5,6].forEach(dt=>{const o=ctx.createOscillator(),g=ctx.createGain(),lp=filt("lowpass",620);o.type="sawtooth";o.frequency.value=mtof(m);o.detune.value=dt+(R()-.5)*3;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.026,t+1.4);g.gain.setValueAtTime(.026,t+dur-.6);g.gain.linearRampToValueAtTime(0,t+dur+1.1);o.connect(lp).connect(g).connect(tuneBus);o.start(t);o.stop(t+dur+1.2)}))}
  function nocturne(){const e=60/50/2;while(nextT<ctx.currentTime+.4){
    const bar=Math.floor(beat/8)%8,b=beat%8,c=NCH[bar],t=nextT+(R()-.5)*.025;
    if(b===0){piano(tuneBus,t,c[0],.27,4.2,700);strings(t,[c[2],c[3],c[4]],e*8)}
    else if(b<6||R()<.4)piano(tuneBus,t,c[[0,1,2,3,4,3,2,3][b]],.085,2.4,1300);
    if((b===2||b===5)&&R()<.55){const m=c[2+Math.floor(R()*3)]+(R()<.6?12:24);piano(tuneBus,t+.02,m,.17,3.4,2400)}
    beat++;nextT+=e*(b===7?1.09:1)}}
  /* オルゴール：金属の歯をはじく音。ぜんまいが緩むように、節の終わりで遅くなる */
  function tine(t,m,v){const f=mtof(m);[[1,1,2.4],[2.01,.12,.9],[6.27,.16,.22]].forEach(([k,a,d])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.002);g.gain.exponentialRampToValueAtTime(.00005,t+d);o.connect(g).connect(tuneBus);o.start(t);o.stop(t+d+.05)});burst(tuneBus,t,.012,"highpass",3000,.7,v*.16,.0005)}
  function musicbox(){while(nextT<ctx.currentTime+.4){
    const bar=Math.floor(beat/3)%8,b=beat%3,c=CH[bar],m=form[formIdx][bar][b],t=nextT,q=beat%24;
    if(b===0)tine(t,c[0]+24,.1);else tine(t,c[1][b]+12,.05);
    if(m){tine(t+.012,m+12,.13);if(b===1&&R()<.3)tine(t+.36,m+(R()<.5?14:9),.05)}
    beat++;nextT+=.72*(q>18?1+(q-18)*.075:1);
    if(beat%24===0){formIdx++;nextT+=.9;if(formIdx>=form.length)newForm()}}}
  const schedule=()=>halt?void(nextT=ctx.currentTime+.3):({waltz:scheduleMusic,nocturne,box:musicbox,none(){nextT=ctx.currentTime+.3}})[tune]();

  function start(){
    if(!ctx)init();on=true;ctx.resume();
    out.gain.setTargetAtTime(.8,ctx.currentTime,.8);place(where);
    if(!form.length)newForm();beat=0;formIdx=0;clearTimeout(stopT);const sd=wowD.delayTime;sd.cancelScheduledValues(0);sd.value=.03;tuneBus.gain.cancelScheduledValues(0);tuneBus.gain.value=0;crackleG.gain.cancelScheduledValues(0);crackleG.gain.value=0;out.gain.cancelScheduledValues(0);out.gain.setTargetAtTime(.8,ctx.currentTime,.4);cue(.4);
    clearInterval(musicTimer);musicTimer=setInterval(schedule,120);
    clearTimeout(roomTimer);roomLoop();clearTimeout(moanT);moanLoop();clearTimeout(backTimer);backTimer=setTimeout(()=>{if(on){backEvent();backLoop()}},9000+R()*6000);
  }
  /* 止めるとき：蓄音機ならぜんまいが切れるように、音程が落ちながら止まる */
  let stopT=null;
  function stop(){on=false;if(!ctx)return;const t=ctx.currentTime,d=wowD.delayTime;
    if(isGram()){d.cancelScheduledValues(t);d.setValueAtTime(.03,t);d.linearRampToValueAtTime(.09,t+.4);d.linearRampToValueAtTime(.27,t+.8);d.linearRampToValueAtTime(.6,t+1.25);crackleG.gain.setTargetAtTime(0,t+.7,.2);out.gain.setTargetAtTime(0,t+.85,.16)}
    else out.gain.setTargetAtTime(0,t,.3);clearInterval(musicTimer);clearTimeout(roomTimer);clearTimeout(backTimer);clearTimeout(moanT)}
  /* ぜんまい：切れると、音が沈みながら止まる。巻くと針を下ろし直す */
  let halt=false;function wound(v){if(halt===!v)return;halt=!v;if(!ctx||!on)return;const t=ctx.currentTime,d=wowD.delayTime;if(halt){d.cancelScheduledValues(t);d.setValueAtTime(.03,t);d.linearRampToValueAtTime(.09,t+.5);d.linearRampToValueAtTime(.27,t+1);d.linearRampToValueAtTime(.6,t+1.6);tuneBus.gain.setTargetAtTime(0,t+1.1,.2);crackleG.gain.cancelScheduledValues(t);crackleG.gain.setTargetAtTime(0,t+1,.2)}else{d.cancelScheduledValues(0);d.value=.03;cue(.3)}}
  return {start,stop,wound,get on(){return on},play,arrive,place,burn,setVol,vol,setTune,hush(h){if(ctx&&on)h?ctx.suspend():ctx.resume()}};
})();
