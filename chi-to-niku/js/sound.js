/* 音（合成音のみ・外部ファイル不使用）。音量とミュートは SND_SET に入る */
const SND_KEY='chitoniku-snd-v1';
let SND_SET=(()=>{ try{ const v=JSON.parse(localStorage.getItem(SND_KEY)); if(v&&typeof v==='object') return {muted:!!v.muted, vol:typeof v.vol==='number'?Math.min(1,Math.max(0,v.vol)):.6}; }catch(e){} return {muted:false, vol:.6}; })();
const sndSave=()=>{ try{ localStorage.setItem(SND_KEY, JSON.stringify(SND_SET)); }catch(e){} };

const Sound=(()=>{
  let ctx=null, master=null, amb=null, noiseBuf=null, nodes={}, pending=null, windT=null;
  const targetVol=()=>SND_SET.muted?0:SND_SET.vol;

  function makeNoiseBuffer(c){
    const len=c.sampleRate*2, buf=c.createBuffer(1,len,c.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    return buf;
  }
  function noiseSource(){ const s=ctx.createBufferSource(); s.buffer=noiseBuf; s.loop=true; return s; }

  function build(){
    if(ctx) return;
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    ctx=new AC();
    /* 大きい心臓音でも割れないよう、最後にコンプレッサーを通す */
    const comp=ctx.createDynamicsCompressor(); comp.threshold.value=-14; comp.knee.value=10; comp.ratio.value=4; comp.attack.value=.004; comp.release.value=.2;
    comp.connect(ctx.destination);
    master=ctx.createGain(); master.gain.value=targetVol(); master.connect(comp);
    /* 環境音（風・ノイズ・ドローン）はこのバスにまとめ、鼓動のたびに少し沈めて心臓音を前に出す */
    amb=ctx.createGain(); amb.gain.value=1; amb.connect(master);
    noiseBuf=makeNoiseBuffer(ctx);
  }
  function unlock(){
    build();
    if(ctx&&ctx.state==='suspended') ctx.resume();
    if(pending){ const p=pending; pending=null; setScene(p.name,p.opts); }
  }

  /* 常設の音の「ベッド」：風／静電ノイズ／ドローン／端末のファン。シーンに応じて音量だけを揺らす */
  function bed(kind){
    const g=ctx.createGain(); g.gain.value=0; g.connect(amb);
    const src=noiseSource(), filt=ctx.createBiquadFilter();
    if(kind==='hiss'){ filt.type='highpass'; filt.frequency.value=1800; }
    else if(kind==='fan'){ filt.type='bandpass'; filt.frequency.value=380; filt.Q.value=.6; }
    else { filt.type='lowpass'; filt.frequency.value=500; }
    src.connect(filt); filt.connect(g); src.start();
    return {g,filt};
  }
  function drone(freq,det){
    const g=ctx.createGain(); g.gain.value=0; g.connect(amb);
    const o1=ctx.createOscillator(); o1.type='sine'; o1.frequency.value=freq;
    const o2=ctx.createOscillator(); o2.type='sine'; o2.frequency.value=freq*(det||1.0105);
    o1.connect(g); o2.connect(g); o1.start(); o2.start();
    return {g};
  }
  function ensureNodes(){
    if(nodes.built) return;
    nodes.wind=bed('lp');            // 風・部屋の低い空気音
    nodes.hiss=bed('hiss');          // 感染時の静電ノイズ
    nodes.fan=bed('fan');            // 資料照会端末の冷却ファン
    nodes.droneLow=drone(52,1.003);  // 山の低いドローン
    nodes.droneInf=drone(61,1.0618); // 感染時の不協和なドローン
    nodes.hum=drone(100,1.002);      // 端末の電源の低いうなり
    nodes.built=true;
    (function windLFO(){
      if(!ctx) return;
      nodes.wind.filt.frequency.linearRampToValueAtTime(360+Math.random()*420, ctx.currentTime+2.2);
      windT=setTimeout(windLFO, 1800+Math.random()*1800);
    })();
  }
  function rampTo(g,v,t){ if(!ctx||!g) return; g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(g.gain.value,ctx.currentTime); g.gain.linearRampToValueAtTime(Math.max(0,v), ctx.currentTime+(t??1.1)); }

  /* ---------- 心臓音 ----------
     一度動き出したら止めずに鳴らし続け、速さ（bpm）と強さ（gain）だけを目標値へ少しずつ寄せる。
     山道 → 村へ近づくほど大きく速くなり、村・感染後は環境音を押しのけるほど目立つ。 */
  const H={cur:{bpm:50,gain:0}, tgt:{bpm:50,gain:0}, timer:null, rushUntil:0, duck:0};
  function thump(t,f,g){
    /* 低い胴鳴り（サイン波）＋ 1オクターブ上の倍音（小さいスピーカーでも聞こえる）＋ こもったノイズの「ドッ」 */
    const out=ctx.createGain(); out.gain.setValueAtTime(.0001,t); out.gain.linearRampToValueAtTime(g,t+.014); out.gain.exponentialRampToValueAtTime(.0004,t+.34); out.connect(master);
    const o=ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(Math.max(28,f*.55),t+.2);
    const o2=ctx.createOscillator(); o2.type='triangle'; o2.frequency.setValueAtTime(f*2,t); o2.frequency.exponentialRampToValueAtTime(f*1.1,t+.15);
    const g2=ctx.createGain(); g2.gain.value=.32;
    o.connect(out); o2.connect(g2); g2.connect(out);
    o.start(t); o2.start(t); o.stop(t+.38); o2.stop(t+.38);
    const n=noiseSource(), lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=170; lp.Q.value=1.4;
    const ng=ctx.createGain(); ng.gain.setValueAtTime(.0001,t); ng.gain.linearRampToValueAtTime(g*1.5,t+.01); ng.gain.exponentialRampToValueAtTime(.0004,t+.11);
    n.connect(lp); lp.connect(ng); ng.connect(master); n.start(t); n.stop(t+.14);
  }
  function heartTick(){
    H.timer=null; if(!ctx) return;
    const c=H.cur, tg=H.tgt;
    c.bpm+=(tg.bpm-c.bpm)*.22; c.gain+=(tg.gain-c.gain)*(tg.gain<=0?.45:.25);   // 一拍ごとに目標へ寄せる（急に変わらない）
    if(c.gain<.006 && tg.gain<=0){ c.gain=0; return; }
    const rush=performance.now()<H.rushUntil ? 1.18 : 1;          // 歩いている間は少し速まる
    const bpm=c.bpm*rush, gain=c.gain*(rush>1?1.12:1);
    const t0=ctx.currentTime+.02, gap=Math.max(.13,.26-bpm/900);
    thump(t0, 56, gain);
    thump(t0+gap, 48, gain*.62);
    if(H.duck>0){  // 鼓動に合わせて環境音を一瞬沈める
      amb.gain.cancelScheduledValues(t0); amb.gain.setValueAtTime(1,t0);
      amb.gain.linearRampToValueAtTime(1-H.duck,t0+.03); amb.gain.linearRampToValueAtTime(1,t0+gap+.32);
    }
    const jitter=1+(Math.random()-.5)*.05*(bpm>90?2:1);           // 速いほど少し乱れる
    H.timer=setTimeout(heartTick, 60000/bpm*jitter);
  }
  function setHeart(bpm,gain,duck){
    H.tgt.bpm=bpm; H.tgt.gain=gain; H.duck=duck||0;
    if(gain>0 && !H.timer){ if(H.cur.gain<=0){ H.cur.bpm=bpm; H.cur.gain=gain*.35; } heartTick(); }
  }
  function stopHeart(){ H.tgt.gain=0; H.duck=0; }
  function exert(){ H.rushUntil=performance.now()+3400; }

  /* シーン切り替え：desk／mountain／village／infected／db／silence をクロスフェードで渡す */
  function setScene(name, opts={}){
    if(!ctx){ pending={name,opts}; return; }
    ensureNodes();
    const p=Math.min(1,Math.max(0,(opts.progress||0)*7));
    const a=Math.max(0,opts.approach||0), a1=Math.min(1,a);
    const offDB=()=>{ rampTo(nodes.fan.g,0,.8); rampTo(nodes.hum.g,0,.8); };
    if(name==='desk'){
      offDB();
      rampTo(nodes.wind.g, opts.ruin?.035:.02, 1.4); rampTo(nodes.hiss.g, opts.ruin?.05:0, 1.4);
      rampTo(nodes.droneLow.g, opts.ruin?.02:.012, 1.4); rampTo(nodes.droneInf.g, opts.ruin?.035:0, 1.4);
      opts.ruin ? setHeart(44,.12,.1) : stopHeart();
    } else if(name==='mountain'){
      offDB();
      rampTo(nodes.wind.g, .05+.05*p, 1.4); rampTo(nodes.hiss.g, .01+.03*p, 1.4);
      rampTo(nodes.droneLow.g, .02+.02*p, 1.4); rampTo(nodes.droneInf.g, .02*a1*a1, 1.4);
      /* 署を出た直後はかすかに、村が近づくほど大きく速く（a=村への近さ 0〜1） */
      if(a<=0) stopHeart(); else setHeart(54+30*a1, .07+.55*Math.pow(a1,1.4), .15+.4*a1);
    } else if(name==='village'){
      offDB();
      const k=Math.min(1,(a-1)*1.5);   // 村の奥へ進むほど
      rampTo(nodes.wind.g, .03, 1.4); rampTo(nodes.hiss.g, .05+.04*p, 1.4);
      rampTo(nodes.droneLow.g, .025, 1.4); rampTo(nodes.droneInf.g, .02+.03*p, 1.4);
      setHeart(88+14*k, .66+.14*k, .6);
    } else if(name==='infected'){
      offDB();
      rampTo(nodes.wind.g, .02, 1.2); rampTo(nodes.hiss.g, .1+.07*p, 1.2);
      rampTo(nodes.droneLow.g, .01, 1.2); rampTo(nodes.droneInf.g, .05+.05*p, 1.2);
      /* 感染後は鼓動が重く遅く落ちる。二周目は少し速く */
      opts.lap2 ? setHeart(66,.85,.65) : setHeart(58,.85,.65);
    } else if(name==='db'){
      ['wind','hiss','droneLow','droneInf'].forEach(k=>rampTo(nodes[k].g,0,.8));
      rampTo(nodes.fan.g,.014,1.2); rampTo(nodes.hum.g,.004,1.2);
      stopHeart();
    } else {
      Object.keys(nodes).forEach(k=>{ if(nodes[k]&&nodes[k].g) rampTo(nodes[k].g,0,1.0); });
      stopHeart();
    }
  }

  /* 単発の効果音：ノイズ乱れ／ジャンプスケア／足音／紙の音 */
  function burstNoise(t0,dur,gain,hp,dest){
    const src=noiseSource(), filt=ctx.createBiquadFilter(); filt.type='highpass'; filt.frequency.value=hp||800;
    const g=ctx.createGain(); g.gain.setValueAtTime(.0001,t0); g.gain.linearRampToValueAtTime(gain,t0+Math.min(.03,dur*.2)); g.gain.exponentialRampToValueAtTime(.0005,t0+dur);
    src.connect(filt); filt.connect(g); g.connect(dest||master); src.start(t0); src.stop(t0+dur+.05);
  }
  function noiseBurst(intensity,ms){ if(!ctx) return; burstNoise(ctx.currentTime, Math.max(.08,(ms||150)/1000), Math.min(.5,.08+.35*(intensity||.3)), 1200); }
  function sting(){
    if(!ctx) return;
    const t0=ctx.currentTime;
    burstNoise(t0,.4,.3,300);
    const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(220,t0); o.frequency.exponentialRampToValueAtTime(40,t0+.5);
    const g=ctx.createGain(); g.gain.setValueAtTime(.0001,t0); g.gain.linearRampToValueAtTime(.12,t0+.03); g.gain.exponentialRampToValueAtTime(.0005,t0+.55);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0+.6);
  }
  function footstep(){ if(!ctx) return; burstNoise(ctx.currentTime,.09,.05+Math.random()*.03,500); }
  function paperOpen(){
    if(!ctx) return;
    const t0=ctx.currentTime;
    const src=noiseSource(), filt=ctx.createBiquadFilter(); filt.type='bandpass'; filt.frequency.setValueAtTime(2200,t0); filt.frequency.exponentialRampToValueAtTime(900,t0+.22); filt.Q.value=.7;
    const g=ctx.createGain(); g.gain.setValueAtTime(.0001,t0); g.gain.linearRampToValueAtTime(.06,t0+.02); g.gain.exponentialRampToValueAtTime(.0005,t0+.24);
    src.connect(filt); filt.connect(g); g.connect(master); src.start(t0); src.stop(t0+.3);
  }

  /* ---------- 資料照会端末の音：キーボード／マウス／ディスクアクセス／ビープ ---------- */
  function tick(t,freq,q,dur,gain){   // 帯域を絞ったノイズの短い粒
    const src=noiseSource(), bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=freq; bp.Q.value=q;
    const g=ctx.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(gain,t+.002); g.gain.exponentialRampToValueAtTime(.0004,t+dur);
    src.connect(bp); bp.connect(g); g.connect(master); src.start(t,Math.random()*1.5); src.stop(t+dur+.02);
  }
  /* キーを打つ音：カチッ（キートップが底を打つ）＋コトッ（筐体の低い響き）。Space・Enter は少し重い */
  function key(kind){
    if(!ctx) return;
    const t=ctx.currentTime, big=kind==='enter'||kind==='space', r=Math.random();
    tick(t, 2600+r*1400, 2.2, .028, big?.17:.12+r*.04);
    tick(t+.004, big?260:420+r*120, 1.6, big?.07:.045, big?.24:.15);
    if(big) tick(t+.06, 1800, 3, .02, .04);         // 戻りのカチャ
  }
  /* マウスのクリック：押したとき（カチ）と離したとき（小さくカチ） */
  function mouseDown(){ if(!ctx) return; const t=ctx.currentTime; tick(t,4200,4,.012,.22); tick(t+.001,1500,3,.02,.09); }
  function mouseUp(){ if(!ctx) return; const t=ctx.currentTime; tick(t,3600,4,.01,.11); }
  function wheel(){ if(!ctx) return; tick(ctx.currentTime,3000,6,.008,.025); }
  /* ハードディスクのアクセス音：短いジジッ、という粒を不規則に */
  function disk(len){
    if(!ctx) return;
    const t0=ctx.currentTime, n=Math.round(4+10*(len||.4));
    let t=t0+.03; for(let i=0;i<n;i++){ t+=.018+Math.random()*.06; tick(t,700+Math.random()*900,5,.012,.02+Math.random()*.02); }
  }
  function beep(){
    if(!ctx) return;
    const t=ctx.currentTime, o=ctx.createOscillator(), g=ctx.createGain(); o.type='square'; o.frequency.value=1320;
    g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.025,t+.005); g.gain.setValueAtTime(.025,t+.09); g.gain.exponentialRampToValueAtTime(.0004,t+.12);
    o.connect(g); g.connect(master); o.start(t); o.stop(t+.14);
  }

  function applyVolume(){ if(master&&ctx) master.gain.linearRampToValueAtTime(targetVol(), ctx.currentTime+.15); }

  return { unlock, setScene, noiseBurst, sting, footstep, paperOpen, exert, key, mouseDown, mouseUp, wheel, disk, beep, applyVolume };
})();
