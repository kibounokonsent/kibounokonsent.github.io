/* 音：すべてブラウザ内で合成（資料集サイトと同じしくみ）。FX が効果音の中身 */
const sound=(()=>{
  let sceneG=null,duckM=null,duckR=null,rainG=null,ctx=null,fxBus,tuneBus,crackleG,hornIn,out,rev,musicBus,musicLP,roomBus,backBus,backLP,sizzle,hum;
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
    ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:small?.09:.05});nb=noiseBuf(3);
    out=gain(0);out.connect(ctx.destination);
    rev=ctx.createConvolver();rev.buffer=impulse(small?1.6:2.4,2.4);const rg=gain(.32);rev.connect(rg).connect(out);
    // 音楽：部屋の響きを足す
    musicBus=gain(vol.music*.9);const mhp=filt("highpass",70);musicLP=filt("lowpass",3600);
    musicBus.connect(mhp).connect(musicLP);duckM=gain(1);farF=filt("lowpass",18000,.5);farG=gain(farV);musicLP.connect(farF).connect(farG).connect(duckM);far(farV,.01);duckM.connect(out);sceneG=gain(vol.music*.9);sceneG.connect(out);const ms=gain(.6);duckM.connect(ms).connect(rev);
    tuneBus=gain(1);
    tuneBus.connect(musicBus);hornIn=gain(1);crackleG=gain(0);crackleG.connect(musicBus);   // hornIn は、針を下ろす音だけが通る
    const peak=(f,q,db)=>{const x=filt("peaking",f,q);x.gain.value=db;return x};
    hornIn.connect(filt("highpass",210,.8)).connect(filt("highpass",170,.7)).connect(peak(430,2.2,5)).connect(peak(880,2.6,4)).connect(peak(1550,2.4,6)).connect(peak(2350,3,3)).connect(filt("lowpass",2700,.9)).connect(filt("lowpass",3300,.7)).connect(gain(.62)).connect(musicBus);
    // 効果音：店の明るさに左右されず近くで鳴る。大きくなりすぎないよう最後に抑える
    fxBus=gain(vol.fx);const lim=ctx.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.002;const fb=gain(2.1);fxBus.connect(fb).connect(lim).connect(ctx.destination);
    const fs=gain(.22),fr=ctx.createConvolver();fr.buffer=impulse(1,3);fb.connect(fs).connect(fr).connect(lim);
    // 店内の物音
    roomBus=gain(vol.room);duckR=gain(1);roomBus.connect(duckR);duckR.connect(out);const rs=gain(.25);duckR.connect(rs).connect(rev);
    const air=ctx.createBufferSource();air.buffer=nb;air.loop=true;air.connect(filt("lowpass",240)).connect(gain(.32)).connect(roomBus);air.start();
    const sz=ctx.createBufferSource();sz.buffer=nb;sz.loop=true;sizzle=gain(0);sz.connect(filt("highpass",3800)).connect(sizzle).connect(roomBus);sz.start();
    const rn=ctx.createBufferSource();rn.buffer=nb;rn.loop=true;rn.playbackRate.value=.42;rainG=gain(0);const rl=filt("lowpass",620);rn.connect(filt("highpass",45)).connect(rl).connect(rainG).connect(roomBus);rn.start();
    const ho=ctx.createOscillator();ho.frequency.value=56;hum=gain(0);ho.connect(hum).connect(roomBus);ho.start();
    // 奥から聞こえる音：壁越し
    backBus=gain(vol.back);backLP=filt("lowpass",380);backBus.connect(backLP).connect(out);const bs=gain(.5);backLP.connect(bs).connect(rev);
  }

  function burst(bus,t,dur,type,f,q,v,attack=.002){
    const s=ctx.createBufferSource();s.buffer=nb;const fl=filt(type,f,q),g=ctx.createGain();
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(fl).connect(g).connect(bus);s.start(t,R()*2);s.stop(t+dur+.05);return fl;
  }
  function thump(bus,t,f0,f1,v,dur){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.6);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(bus);o.start(t);o.stop(t+dur+.05)}

  /* ---------- 曲を先に作っておく ----------
     一曲ぶんの波形を裏で計算し、できあがったものをくり返し流す。演奏中は合成しないので、画面が重くなっても途切れない
     tune＝曲、sr＝標本の細かさ、forms＝節のくり返しの数、nap＝画面の処理をゆずる関数（裏方が使えないときだけ） */
  async function bakeTune(tune,sr,forms,nap){
    const R=Math.random,mtof=m=>440*Math.pow(2,(m-69)/12),P2=6.283185307;let work=0;const rest=async n=>{if(nap&&(work+=n)>250000){work=0;await nap()}};
    const biq=(type,f,q,db)=>{const w=P2*Math.min(f,sr*.49)/sr,c=Math.cos(w),sn=Math.sin(w);let b0,b1,b2,a0,a1,a2;
      if(type==="pk"){const A=Math.pow(10,db/40),al=sn/(2*q);b0=1+al*A;b1=a1=-2*c;b2=1-al*A;a0=1+al/A;a2=1-al/A}
      else{const al=sn/(2*Math.pow(10,q/20));a0=1+al;a1=-2*c;a2=1-al;if(type==="lp"){b1=1-c;b0=b2=b1/2}else{b1=-(1+c);b0=b2=-b1/2}}
      b0/=a0;b1/=a0;b2/=a0;a1/=a0;a2/=a0;return d=>{let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<d.length;i++){const x=d[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;d[i]=y}return d}};
    const osc=(d,f,a)=>{if(f>sr*.45)return;const w=P2*f/sr,k=2*Math.cos(w);let p=-Math.sin(w)*a,q=0;for(let i=0;i<d.length;i++){d[i]+=q;const n=k*q-p;p=q;q=n}};
    /* 音の強さの線：[秒, 値, 直線か（1）指数か（0）] */
    const env=(d,L)=>{let k=0;for(let i=0;i<d.length;i++){const t=i/sr;while(k<L.length-1&&t>=L[k+1][0])k++;const a=L[k],b=L[k+1];let v=a[1];if(b){const u=(t-a[0])/(b[0]-a[0]);v=b[2]?a[1]+(b[1]-a[1])*u:a[1]*Math.pow(b[1]/a[1],u)}d[i]*=v}return d};
    const memo={},once=(k,f)=>memo[k]||(memo[k]=f()),len=x=>new Float32Array(Math.ceil(x*sr));
    const piano=(m,dur,br,det=0)=>once([m,dur,br,det].join(),()=>{const d=len(dur+.05),f=mtof(m)*Math.pow(2,det/1200);[1,-1/9,1/25,-1/49].forEach((a,i)=>osc(d,f*(2*i+1),a*.8106));osc(d,f*2.002,.28);osc(d,f*3.01,.08);biq("lp",br,.7)(d);return env(d,[[0,0],[.008,1,1],[.35,.35,0],[dur,.0001,0],[dur+1,.0001,1]])});
    const strings=(m,dur)=>{const d=len(dur+1.15);[-5,6].forEach(c=>{const f=mtof(m)*Math.pow(2,(c+(R()-.5)*3)/1200);for(let n=1;n<=11&&n*f<3200;n++)osc(d,n*f,(n%2?1:-1)*.6366/n)});biq("lp",620,.7)(d);return env(d,[[0,0],[1.4,.026,1],[dur-.6,.026,1],[dur+1.1,0,1],[dur+9,0,1]])};
    const tine=m=>once("t"+m,()=>{const d=len(2.42),f=mtof(m);[[1,1,2.4],[2.01,.12,.9],[6.27,.16,.22]].forEach(([k,a,l])=>{const e=len(l+.02);osc(e,f*k,1);env(e,[[0,0],[.002,a,1],[l,.00005,0],[9,.00005,1]]);for(let i=0;i<e.length&&i<d.length;i++)d[i]+=e[i]});const n=len(.014);for(let i=0;i<n.length;i++)n[i]=(R()*2-1)*.16*Math.exp(-i/sr*380);biq("hp",3000,.7)(n);for(let i=0;i<n.length;i++)d[i]+=n[i];return d});
    /* 広間の響き（蓄音機を通さない曲）と、仕上げの音量 */
    async function hall(o,N,vol){
      /* 石の広間の響き。二周まわして、終わりの余韻を頭へつなぐ */
      const wet=new Float32Array(N);for(const[ms,g]of[[59.3,.83],[67.1,.81],[73.9,.795],[83.7,.77]]){const n=Math.round(ms*sr/1000),z=new Float32Array(n);let k=0,lp=0;for(let c=0;c<2;c++){for(let i=0;i<N;i++){const y=z[k];lp+=(y-lp)*.42;z[k]=o[i]+lp*g;if(++k===n)k=0;if(c)wet[i]+=y*.25}await rest(N*2)}}
      for(const ms of[9.7,3.3]){const n=Math.round(ms*sr/1000),z=new Float32Array(n);let k=0;for(let c=0;c<2;c++)for(let i=0;i<N;i++){const y=z[k],x=wet[i];if(c)wet[i]=y-.6*x;z[k]=x+.6*(c?wet[i]:y-.6*x);if(++k===n)k=0}await rest(N*2)}
      let pk=0;for(let i=0;i<N;i++){o[i]=Math.tanh((o[i]*.85+wet[i]*.36)*1.1);pk=Math.max(pk,Math.abs(o[i]))}for(let i=0;i<N;i++)o[i]*=vol/pk;
      return{music:o};
    }
    /* 譜面 */
    const CH=[[45,[57,60,64]],[41,[57,60,65]],[38,[57,62,65]],[40,[56,59,64]],[45,[57,60,64]],[41,[57,60,65]],[38,[57,62,65]],[40,[56,59,62]]],SC=[69,71,72,74,76,77,80,81,83,84,86,88];
    const tones=c=>c[1].map(n=>n+12).concat(c[1].map(n=>n+24)).filter(n=>n>=69&&n<=88);
    const phrase=lift=>{const bars=[];let cur=SC.indexOf(76);CH.forEach((c,bi)=>{const tt=tones(c),notes=[],near=tt.reduce((a,b)=>Math.abs(b-SC[cur]-lift)<Math.abs(a-SC[cur]-lift)?b:a);notes.push(near);cur=Math.max(0,SC.indexOf(SC.find(s=>s>=near))||0);for(let k=0;k<2;k++){if(R()<.22){notes.push(null);continue}cur=Math.min(SC.length-1,Math.max(0,cur+[-2,-1,-1,1,1,2][Math.floor(R()*6)]));notes.push(SC[cur])}if(bi===7){notes[1]=null;notes[2]=null}bars.push(notes)});return bars};
    const E=[];let T=0,pre=null;const put=(t,d,v)=>E.push([Math.max(0,t),d,v]);
    /*<譜面*/
    /* 楽器。店のテーマと、下の曲たちが使う */
      const tab=(n,roll)=>{const w=new Float32Array(2049);for(let h=1;h<=n;h++)for(let i=0;i<=2048;i++)w[i]+=Math.pow(h,-roll)*Math.sin(P2*h*i/2048);return w},TV=tab(9,1.25),TC=tab(7,1.1);
      /* 弓：弱くはじまり、のばすあいだにふくらんで、しぼむ。大きくとぶときは、下からすべりこむ（from＝前の音）。n＝何挺か */
      const bow=(m,dur,o)=>{const d=len(dur+.24),n=o.n||2,g0=o.from?Math.max(-5,Math.min(5,o.from-m)):0;for(let q=0;q<n;q++){const f=mtof(m)*Math.pow(2,((q-(n-1)/2)*8+(R()-.5)*4)/1200),vr=5.1+R()*.7,vp=R()*6;let ph=R()*2048;for(let i=0;i<d.length;i++){const t=i/sr,sl=g0?Math.pow(2,g0*Math.exp(-t*30)*.35/12):1;ph+=2048*f*sl*(1+(o.vib||.005)*Math.min(1,Math.max(0,(t-.13)*3.5))*Math.sin(P2*vr*t+vp))/sr;while(ph>=2048)ph-=2048;const k=ph|0;d[i]+=(o.w[k]+(o.w[k+1]-o.w[k])*(ph-k))/n}}biq("lp",o.lp,.7)(d);const pk=Math.min(dur*.55,.7);return env(d,[[0,0],[.05,.72,1],[pk,1,1],[dur,.62,1],[dur+.22,0,1],[dur+9,0,1]])};
      /* のばす弦：高さごとに長い音をひとつ作っておき、要る長さだけ切り出す */
      const pad=(m,dur)=>{const src=once("pd"+m,()=>{const d=len(4.4);[-5,6].forEach(c=>{const f=mtof(m)*Math.pow(2,(c+(R()-.5)*3)/1200);for(let n=1;n<=9&&n*f<2400;n++)osc(d,n*f,(n%2?1:-1)*.6366/n)});return biq("lp",620,.7)(d)}),d=src.slice(0,Math.min(src.length,Math.ceil((dur+1)*sr)));return env(d,[[0,0],[.9,.026,1],[dur-.2,.026,1],[dur+.95,0,1],[dur+9,0,1]])};
      const pluck=m=>once("pz"+m,()=>{const d=len(1),f=mtof(m);for(let h=1;h<=6;h++){const e=len(1);osc(e,f*h,1/(h*h*.8));env(e,[[0,0],[.005,1,1],[.95/Math.sqrt(h),.0005,0],[9,.0004,1]]);for(let i=0;i<d.length;i++)d[i]+=e[i]}return d});
    /* 『人外レストラン』店のテーマ（自作・完成稿）。A＝不気味なワルツ、B＝昔の記憶。旋律は一小節ごとに [音, 拍数, …]、0 は休み
       ならび：前ぶれ → A（ピアノ）→ A（ヴァイオリン、下でチェロが答える）→ B（ゆっくり）→ B（ひろがる）→ A が半音高くもどり、下で B が同時に鳴る → 半音ずれおちて → オルゴールが途中で止まる → 頭へ */
    const CHD={Am:[45,[57,60,64]],"Am/C":[48,[57,60,64]],"Am/E":[40,[57,60,64]],Dm:[38,[57,62,65]],E7:[40,[56,59,62]],"E7/G#":[44,[56,59,62]],F:[41,[57,60,65]],F7:[41,[57,60,63]],A7:[49,[55,61,64]],Bb:[46,[58,62,65]],"C/E":[40,[55,60,64]],"C/G":[43,[55,60,64]],C:[48,[55,60,64]],C7:[48,[58,60,64]],G7:[43,[55,59,65]],G:[43,[55,59,62]],Fm:[41,[56,60,65]],Bdim:[47,[56,62,65]],Em:[40,[55,59,64]],Eb5:[45,[57,60,63]]};
    const w=s=>s.split(" ");
    const A1=[[69,1,77,2],[76,1,75,1,74,1],[71,1,80,2],[81,2,76,1],[69,1,77,2],[76,1,75,1,74,1],[72,1,81,2],[80,2,0,1]],
     A2=[[69,1,77,2],[76,1,75,1,73,1],[74,1,82,2],[81,1,80,1,79,1],[77,1,76,1,72,1],[71,1,74,1,68,1],[69,3],[0,3]],
     /* 二度目は、のばす音に飾りをつける */
     A1o=[[69,1,77,2],[76,1,75,1,74,1],[71,1,80,2],[81,1,83,.5,81,.5,76,1],[69,1,77,2],[76,1,75,1,74,1],[72,1,81,1.5,83,.5],[80,1,81,.5,80,.5,76,1]],
     A2o=[[69,1,77,2],[76,1,75,1,73,1],[74,1,82,2],[81,1,80,1,79,1],[77,1,76,1,72,1],[71,.5,72,.5,74,1,68,1],[69,3],[0,2,72,1]],
     cA1=w("Am Dm E7 Am Am/C Dm F E7"),cA2=w("Am A7 Dm Bb Am/E E7 Am Am"),
     B1=[[72,1,77,1,81,1],[79,2,74,1],[76,1,79,1,83,1],[81,3],[81,2,79,1],[76,2,72,1],[74,1,76,1,77,1],[76,3]],cB1=w("F G Em Am F C/E Dm E7"),
     B2=[[72,1,77,1,81,1],[83,2,79,1],[83,1,84,1,83,1],[81,3],[77,2,81,1],[76,2,72,1],[74,1,72,1,71,1],[72,3]],cB2=w("F G Em Am Dm C/G G7 C"),
     B3=[[72,1,77,1,81,1],[83,2,79,1],[84,1,83,1,79,1],[81,3],[81,1,83,1,84,1],[84,2,79,1],[77,1,76,1,74,1],[79,3]],cB3=w("F G Em Am F C/E Dm G7"),
     /* いちばん高い音は、三小節目の頭。和音の外の音からもたれかかって、おりる */
     B4=[[84,2,81,1],[80,2,84,1],[86,1,84,1,79,1],[85,2,81,1],[81,1,77,1,74,1],[74,1,77,1,80,1],[76,1,75,1,76,1],[71,1,74,1,68,1]],cB4=w("F Fm C/G A7 Dm Bdim E7 E7"),
     /* チェロの答え（A の下を、半音まじりでおりていく） */
     K1=[[60,3],[57,3],[56,3],[57,2,59,1],[60,3],[57,3],[60,2,57,1],[59,2,56,1]],K2=[[57,3],[61,3],[62,3],[62,2,58,1],[60,3],[59,2,62,1],[60,3],[57,3]],
     KB1=[[57,3],[59,3],[59,2,55,1],[57,3],[60,3],[60,2,55,1],[57,3],[56,3]],KB2=[[57,3],[59,3],[55,3],[57,3],[65,2,62,1],[64,3],[62,2,59,1],[60,3]],
     KB3=[[65,3],[62,3],[64,3],[60,3],[65,3],[67,3],[62,3],[59,3]],KB4=[[65,3],[65,3],[64,3],[67,3],[65,2,62,1],[62,3],[59,3],[62,2,59,1]],
     /* B の旋律を、A の和音に合わせた形。山場で A と同時に鳴る */
     X1=[[60,1,69,1,72,1],[69,2,62,1],[64,1,68,1,71,1],[69,3],[60,1,69,1,72,1],[69,2,65,1],[65,1,69,1,72,1],[71,3]],X2=[[60,1,69,1,72,1],[73,2,67,1],[62,1,65,1,74,1],[74,3],[72,2,64,1],[68,1,71,1,74,1],[72,3],[69,3]];
    /* c 和音、m 旋律、by 旋律の楽器（p ピアノ、v ヴァイオリン、V 三挺＋上下のオクターブ、c チェロ、t オルゴール。小節ごとに替えるときは配列）、k 対旋律（チェロ。null は休み）
       bpm・g（強さ）・acc（伴奏の混ぜぐあい）は [はじめ, おわり]。境目で一度に変わらないよう、前の節のおわりと次の節のはじめを同じ値にしてある
       伴奏 pah＝ズンチャッチャ、arp＝分散和音、str＝のばす弦、run＝八分の走り、thin＝まばら */
    const N_=null,rep=(x,n)=>Array(n).fill(x);
    const SCORE=[
     {name:"前ぶれ",c:w("Am Eb5 Am Eb5"),m:[[76,2,79,1],[75,3],[0,3],[0,2,64,1]],by:["t","t","t","p"],acc:{pah:[.7,1]},bpm:[86,100],g:[.55,.78]},
     {name:"ワルツ（ピアノ）",c:cA1,m:A1,by:"p",acc:{pah:[1,1]},bpm:[100,102],g:[.80,.84]},
     /* 後ろの節の楽器が、前の節の終わりから入ってくる */
     {c:cA2,m:A2.slice(0,7).concat([[0,2,64,1]]),by:rep("p",6).concat("pv","v"),k:[N_,N_,N_,N_,[60,3],[59,3],[60,3],[57,3]],acc:{pah:[1,1]},bpm:[102,102],g:[.84,.88]},
     {name:"ワルツ（ヴァイオリン）",c:cA1,m:A1o,by:["pv","pv"].concat(rep("v",6)),k:K1,acc:{pah:[1,1],str:[0,.3]},bpm:[102,104],g:[.89,.93]},
     {c:cA2,m:A2o.slice(0,7).concat([[69,3]]),by:"v",k:K2,acc:{pah:[1,.7],arp:[0,.35],str:[.3,.5]},bpm:[104,98],g:[.94,.84]},
     /* 橋：ズンチャッチャがほどけて、分散和音に変わっていく。和音は Am から C7 をへて、B のはじめの F へ */
     {c:w("Am Em Dm C7"),m:[[69,3],[71,2,76,1],[74,2,77,1],[76,1,74,1,70,1]],by:["v","pv","pt","pt"],k:[[57,3],[55,3],[57,3],[58,3]],acc:{pah:[.65,.1],arp:[.4,1],str:[.6,.6]},bpm:[98,92],g:[.83,.72]},
     {name:"昔の記憶",c:cB1,m:B1,by:"pt",k:[N_,N_,N_,N_].concat(KB1.slice(4)),acc:{arp:[1,1],str:[.4,.6]},bpm:[92,91],g:[.71,.74]},
     {c:cB2,m:B2,by:["pvt","pvt"].concat(rep("v",6)),k:KB2,acc:{arp:[1,1],str:[.6,.9]},bpm:[91,93],g:[.75,.82]},
     {name:"記憶がひろがる",c:cB3,m:B3,by:"v",k:KB3,acc:{arp:[1,1],str:[.9,1]},bpm:[93,95],g:[.83,.93]},
     {c:cB4,m:B4,by:rep("V",5).concat("v","v","v"),k:KB4,acc:{arp:[1,.8],str:[1,.8],pah:[0,.25]},bpm:[95,93],g:[.97,.84],rit:1.06},
     /* 橋：低い E を鳴らしつづけ、その上にワルツのかけらが戻ってくる。F7 が、半音高いワルツへの入口 */
     {name:"ワルツが戻ってくる",c:w("E7 E7 Bdim E7 F7 F7"),m:[[71,1,80,2],[76,1,75,1,74,1],[74,1,83,2],[80,1,79,1,76,1],[72,1,81,2],[77,1,75,1,72,1]],by:["p","pv","pv","v","v","V"],k:[[59,3],[56,3],[62,3],[59,3],[60,3],[63,3]],acc:{arp:[.75,.2],pah:[.3,1],str:[.6,.9],run:[0,.6]},bpm:[93,107],g:[.80,1.02]},
     {name:"二つが重なる",c:cA1,m:A1o,by:"V",k:X1,kv:1.3,acc:{pah:[1,1],str:[1,1],run:[.7,1]},bpm:[107,110],g:[1.03,1.10],tr:1},
     {c:cA2.slice(0,5).concat("E7","E7"),m:A2.slice(0,5).concat([[71,1,74,1,80,1],[80,2,76,1]]),by:rep("V",6).concat("v"),k:X2.slice(0,5).concat([[68,1,71,1,74,1],[71,3]]),kv:1.3,acc:{pah:[1,.45],str:[1,.8],run:[1,0]},bpm:[110,94],g:[1.10,.80],tr:1},
     /* F7 が、こんどは半音下の E7 へすべって、もとの高さへ。上の音はほとんど動かさない */
     {name:"止まるオルゴール",c:w("E7 Am Dm Am E7 Am"),m:[[80,2,76,1],[81,3],[69,1,77,2],[76,1,75,1,72,1],[71,1,80,2],[81,2,76,1]],by:["v","vt","pt","pt","t","t"],k:[[59,3],[60,3],[57,3],[57,3],N_,N_],acc:{pah:[.4,0],thin:[.5,1],str:[.7,0]},bpm:[93,80],g:[.78,.60]},
     {c:w("Am Eb5 -"),m:[[69,1,77,2],[76,1,75,2],[0,3]],by:"t",acc:{thin:[.7,0]},bpm:[78,64],g:[.58,.50]}];
    /* ===== 舞踏会の曲と、人物の旋律（自作）。A・B・X・K は theme.js の旋律。どれも店のテーマとつながっている =====
       c 和音、m 小節ごとの旋律（mm＝小節をまたぐ旋律 [音, 拍数, …]）、by 楽器（v ヴァイオリン、V 三挺＋オクターブ下、f 笛、h 低い金管、c チェロ、t オルゴール、k 調子の外れたピアノ、z つまびく弦、n ファゴット、b 金管、B 金管＋オクターブ下、a 合唱）
       k・kk 対旋律と楽器、acc 伴奏と [はじめ, おわり] の強さ、tr 移調、bpm・g は [はじめ, おわり] */
    Object.assign(CHD,{Gm:[43,[58,62,67]],Aa:[45,[55,61,64]],Cc:[36,[58,60,64]],Dd:[38,[57,60,66]],Bm:[46,[58,61,65]],Ed:[40,[58,61,67]],Emn:[40,[59,64,67]],Bx:[47,[57,63,66]],Fd:[41,[57,59,62]],"F/C":[48,[57,60,65]],Gg:[43,[59,62,65]],Ad:[45,[60,63,66]],Abm:[44,[56,59,63]]});
    const dbl=L=>L.flat().map((x,i)=>i%2?x*2:x),two=L=>L.flatMap(x=>[x,x]);
    /* 舞踏会の二つめの旋律 */
    const mA=[[69,1,74,1,77,1],[76,2,74,1],[70,1,74,1,79,1],[76,2,73,1],[69,1,74,1,77,1],[82,2,81,1],[79,1,77,1,74,1],[76,3],[69,1,74,1,77,1],[81,2,77,1],[79,1,82,1,79,1],[76,2,72,1],[77,1,81,1,84,1],[82,1,79,1,74,1],[76,1.5,77,.5,73,1],[74,2,0,1]],
     mB=[[81,3],[79,1,77,1,72,1],[82,3],[79,1.5,77,.5,76,1],[79,3],[76,1,74,1,70,1],[81,2,77,1],[72,3],[81,2,77,1],[84,1,81,1,78,1],[82,3],[79,2,82,1],[85,2,82,1],[81,1,77,1,72,1],[79,1,82,1,76,1],[73,1,76,1,79,1]],
     cel=[[53,3],[57,2,53,1],[52,3],[55,3],[58,3],[55,2,52,1],[53,3],[57,3],[53,3],[54,3],[55,3],[58,3],[58,2,53,1],[57,3],[55,3],[57,3]],
     cMA=w("Dm Dm Gm Aa Dm Bb Gm Aa Dm Dm Gm Cc F Gm Aa Dm"),cMB=w("F F Cc Cc Cc Cc F F F Dd Gm Gm Bm F Ed Aa"),
     rise=[[71,1,80,2],[76,1,75,1,74,1],[72,1,81,2],[80,3],[71,1,80,2],[76,1,75,1,74,1],[74,1,83,2],[80,1,76,1,71,1]];
    /* サタンの動機（八小節）。d だけ高さをずらす。sM は、その上で鳴る「昔の記憶」の形 */
    const sA=d=>[[62,1.5,62,.5,69,1],[70,2,68,1],[65,1.5,64,.5,62,1],[61,3],[62,1.5,62,.5,69,1],[70,2,74,1],[73,1.5,70,.5,67,1],[69,3]].map(m=>m.map((x,i)=>i%2?x:x+d)),
     sM=[[69,1,74,1,77,1],[77,3],[74,1,79,1,82,1],[81,3],[74,1,77,1,81,1],[82,2,86,1],[85,1,82,1,79,1],[76,3]];
    const kB=[[71,1.5,72,.5,71,1],[67,2,62,1],[67,1.5,69,.5,67,1],[64,3],[64,1.5,66,.5,67,1],[69,1,71,1,72,1],[71,1,69,1,66,1],[64,2,0,1]];
    const PIECES={
     /* 舞踏会：サタンの動機 → 呼び声 → 店のテーマ → 舞踏会の旋律 → 記憶の旋律を倍の長さで → 店のテーマと記憶が重なる */
     ball:{vol:.46,air:4,s:[
      {c:w("Dm Bm Gm Aa"),m:sA(0).slice(0,4),by:["b","b","ba","ba"],acc:{org:[1,1.2],trem:[.5,1],tim:[1,1]},bpm:[138,146],g:[.8,.85],hit:[0],hv:.8},
      {c:w("E7 E7 F E7 E7 E7 Bdim E7"),m:rise,by:["h","h","h","h","hv","hv","hV","V"],acc:{wal:[.2,.9],tim:[.3,1]},bpm:[150,170],g:[.55,.92],tr:5},
      {c:cA1.concat(cA2),m:A1.concat(A2.slice(0,7),[[0,2,64,1]]),by:"v",k:[N_,N_,N_,N_,N_,N_,N_,N_].concat(K2),acc:{wal:[1,1]},bpm:[171,172],g:[.84,.90],tr:5},
      {c:cA1.concat(cA2),m:A1o.concat(A2o.slice(0,7),[[69,3]]),by:rep("vf",8).concat(rep("Vf",8)),k:K1.concat(K2),acc:{wal:[1,1],harp:[.2,.7]},bpm:[172,172],g:[.90,.94],tr:5},
      {c:cMA,m:mA,by:rep("v",8).concat(rep("V",8)),acc:{wal:[1,1],harp:[.6,.5],rum:[.6,1]},bpm:[172,172],g:[.90,.95]},
      {c:cMB,m:mB,by:"V",k:cel,kv:1.2,acc:{wal:[.9,.7],harp:[.7,1],rum:[1,.5]},bpm:[172,166],g:[.95,.84]},
      {c:two(cB1),mm:dbl(B1),by:"vh",acc:{wal:[.6,.6],harp:[1,1],org:[.3,.5]},bpm:[166,164],g:[.80,.88],tr:-7},
      {c:two(cB4),mm:dbl(B4),by:"Vf",acc:{wal:[.6,.95],harp:[1,.8],org:[.5,1],tim:[0,.7]},bpm:[164,172],g:[.90,1.04],tr:-7},
      /* のぼりつめる寸前で、ぜんぶ消えて、笛ひとつになる */
      {c:w("E7 E7 Bdim E7"),m:rise.slice(4),by:"f",acc:{harp:[.35,.5]},bpm:[150,132],g:[.8,.8],tr:5,roll:1.1},
      {c:cA1.concat(cA2),m:A1o.concat(A2),by:"Vf",k:X1.concat(X2),kk:"ch",kv:1.25,hit:[0,8],hv:.6,acc:{hemi:[0,1.2],cho:[.6,.7],wal:[1,1],harp:[.8,.8],org:[1,1],tim:[1,1],run:[.5,1]},bpm:[172,186],g:[1.08,1.14],tr:5},
      {c:w("F Fm Am/E E7 Am Am"),m:[[81,2,77,1],[80,2,77,1],[76,2,72,1],[71,1,74,1,80,1],[81,3],[0,3]],by:"V",acc:{wal:[1,.5],harp:[.8,.3],org:[1,.3],tim:[1,.5]},bpm:[184,140],g:[1.06,.62],tr:5}]},
     last:{vol:.46,air:4,s:[
      {c:w("E7 E7 Bdim E7"),m:rise.slice(4),by:"hV",acc:{wal:[.8,1],tim:[1,1],run:[.4,.8]},bpm:[206,216],g:[.86,1],tr:6},
      {c:cA1.concat(cA2),m:A1o.concat(A2),by:"Vf",k:K1.concat(K2),acc:{wal:[1,1],run:[.8,1],tim:[.8,.8]},bpm:[216,224],g:[1,1.04],tr:6},
      {c:cMA,m:mA,by:"Vf",acc:{wal:[1,1],run:[1,1],tim:[.8,.8],hemi:[0,1]},bpm:[224,232],g:[1.02,1.04],tr:1},
      {c:cA1.concat(cA2),m:A1o.concat(A2),by:"Vf",k:X1.concat(X2),kk:"cb",kv:1.2,hit:[0,8],hv:.6,acc:{hemi:[.7,1.3],cho:[.7,.8],wal:[1,1],run:[1,1],org:[1,1],tim:[1.1,1.1]},bpm:[232,254],g:[1.08,1.16],tr:6},
      /* 回りつづけて、ふいに断たれる */
      {c:w("Am Am"),m:[[81,1,0,2],[0,3]],by:"BVa",acc:{},bpm:[200,140],g:[1.2,1],tr:6,hit:[0],hv:1.2}]},
     /* サタン（ニ短調、舞踏会の一曲目と同じ調）：
          名のり（一撃と、金管だけの低い動機）→ 歩み（きざみが動きだす）→ 玉座（合唱がのる）→ 裁き（短い和音だけで、上へ上へ）
          → アベル（ぜんぶ消えて、昔の記憶がオルゴールで鳴る）→ 降臨（動機と記憶が同時に鳴り、とちゅうで半音あがる）→ 断つ
          動機 S は「同じ音を二度ふんで、五度とび、さらに半音あがって、悪魔の音程へ落ちる」 */
     satan:{vol:.50,air:8,s:[
      {c:w("Dm Dm Bm Aa"),m:[[0,3],[50,1.5,50,.5,57,1],[58,2,56,1],[57,3]],by:["b","b","b","ba"],acc:{org:[1.2,1],trem:[0,1],toll:[1,1]},bpm:[100,108],g:[1.15,1.05],hit:[0],hv:1.5,roll:.6},
      {c:w("Dm Bm Gm Aa Dm Bb Ed Aa"),m:sA(-12),by:["b","b","b","b","bc","bc","bc","bc"],acc:{march:[1,1.1],org:[.5,.7],trem:[.4,.8]},bpm:[112,114],g:[1,1.04],hit:[0],hv:1.1},
      {c:w("Dm Bm Gm Aa Dm Bb Ed Aa"),m:sA(0),by:"bV",k:[[62,3],[61,3],[58,3],[57,3],[62,3],[62,3],[61,3],[61,3]],kk:"a",kv:.9,acc:{march:[1.1,1.1],org:[.8,1],cho:[.5,.7]},bpm:[114,115],g:[.98,1.04],hit:[0,4],hv:.8},
      {c:w("Dm Fm Gm Bm Dm Abm Ed Aa"),m:[[74,2,69,1],[72,2,68,1],[74,2,70,1],[73,3],[77,2,74,1],[75,2,71,1],[79,1,76,1,73,1],[69,1,73,1,76,1]],by:["Va","Va","Va","Va","Va","VaB","VB","VB"],acc:{march:[.8,1.2],org:[.9,1.2],harp:[.9,.9]},bpm:[115,116],g:[.94,1.1],hit:[4],hv:.7,roll:1},
      {c:cB1.slice(0,7).concat("E7"),m:B1.slice(0,7).concat([[76,2,0,1]]),by:["t","t","t","t","tv","tv","tv","t"],acc:{harp:[.5,.7],trem:[0,0]},bpm:[84,80],g:[.72,.72],tr:-7,hit:[0],hv:.5,roll:1},
      {c:w("Dm Bm Gm Aa Dm Bb Ed Aa"),m:sA(0),by:"BVa",k:sM,kk:"vf",kv:1.05,acc:{march:[1.2,1.2],org:[1.3,1.3],cho:[.8,.8]},bpm:[116,117],g:[1.08,1.12],hit:[0,4],hv:1},
      {c:w("Dm Bm Gm Aa Dm Bb Ed Aa"),m:sA(0),by:"BVa",k:sM,kk:"Vf",kv:1.05,acc:{march:[1.3,1.3],org:[1.4,1.4],cho:[1,1],harp:[1,1],toll:[.6,.6]},bpm:[117,118],g:[1.16,1.2],tr:1,hit:[0,4],hv:1.1,roll:1.1},
      {c:w("Bm Ed Dm Dm"),m:[[70,1.5,70,.5,68,1],[67,1.5,64,.5,61,1],[62,3],[0,3]],by:"BVa",acc:{org:[1.4,.7],cho:[1,.4],toll:[1,1]},bpm:[104,84],g:[1.1,.8],hit:[0,2],hv:1.1}]},
     /* キール：「キキキッ」と同じ音を三つ笑って、悪魔の音程（三全音）へ落ちる。ときどき刃が鳴る */
     keel:{vol:.34,s:[
      {c:w("Emn Emn Emn F Am Ad Bx Emn"),m:[[88,.5,88,.5,88,.5,82,1.5],[83,1,79,1,76,1],[88,.5,88,.5,88,.5,82,1.5],[84,1,81,1,77,1],[81,.5,84,.5,81,.5,75,1.5],[76,1,78,1,81,1],[83,1,82,1,81,1],[76,2,0,1]],by:"k",acc:{hop:[1,1],blade:[1,1]},bpm:[192,194],g:[.9,.95]},
      {c:w("Emn Emn Emn F Am Ad Bx Emn"),m:[[88,.5,88,.5,88,.5,82,1.5],[83,1,79,1,76,1],[88,.5,88,.5,88,.5,82,1.5],[84,1,81,1,77,1],[81,.5,84,.5,81,.5,75,1.5],[76,1,78,1,81,1],[83,1,82,1,81,1],[76,2,0,1]],by:"kz",acc:{hop:[1,1],blade:[1,1]},bpm:[194,196],g:[.95,1]},
      /* 気のいい顔：肩で風を切る、中くらいの高さの歌 */
      {c:w("Emn G C Emn Am F Bx Emn"),m:kB,by:"zn",acc:{hop:[.6,.6]},bpm:[182,180],g:[.62,.66]},
      {c:w("Emn G C Emn Am F Bx Emn"),m:kB,by:"zv",k:[[52,3],[55,3],[52,3],[52,3],[57,3],[53,3],[51,3],[52,3]],kv:.8,acc:{hop:[.7,.8]},bpm:[180,186],g:[.7,.8]},
      {c:w("Am Am Emn Emn F F Bx Bx"),m:[[57,.5,58,.5,57,.5,56,.5,57,1],[60,2,57,1],[52,.5,53,.5,52,.5,51,.5,52,1],[55,2,52,1],[53,.5,54,.5,53,.5,52,.5,53,1],[57,2,60,1],[59,1,63,1,66,1],[69,1,71,1,75,1]],by:"kn",acc:{hop:[.7,1],blade:[.6,1]},bpm:[190,200],g:[.85,1]},
      /* のぼりきったところで、だまる。来るのか来ないのか……小さな笑い */
      {c:w("Emn Emn"),m:[[0,3],[0,1,88,.5,88,.5,88,.5,82,.5]],by:"z",acc:{},bpm:[170,150],g:[.9,.9]},
      {c:w("Emn Emn Emn F Am Ad Bx Emn"),m:[[88,.5,88,.5,88,.5,82,1.5],[83,1,79,1,76,1],[88,.5,88,.5,88,.5,82,1.5],[84,1,81,1,77,1],[81,.5,84,.5,81,.5,75,1.5],[76,1,78,1,81,1],[83,.5,82,.5,81,.5,78,.5,75,1],[76,1,0,2]],by:"kv",acc:{hop:[1,1],blade:[1.2,1]},bpm:[200,204],g:[1,1.02]}]},
     /* カンデラ：つつましい小さなメヌエット。ときどき、ロウのしずくが半音ずつ落ちる */
     wax:{vol:.32,s:[
      {c:w("F Cc Dm Am Bb F/C Gg Cc F Aa Dm Bdim F/C Cc F F"),m:[[77,2,76,1],[74,1,72,2],[74,1,77,1,81,1],[76,3],[74,2,77,1],[72,3],[74,1,71,1,74,1],[72,3],[77,2,76,1],[73,1,76,1,79,1],[77,2,74,1],[80,2,77,1],[81,2,77,1],[79,1,76,1,70,1],[77,3],[0,3]],by:"t",acc:{box:[1,1],pad:[.6,.8],drip:[1,1]},bpm:[86,84],g:[.8,.9]},
      {c:w("Gm Dm Aa Dm Gm F/C Gg Cc"),m:[[70,1,74,1,79,1],[77,3],[76,1,73,1,69,1],[74,3],[70,1,74,1,82,1],[81,2,77,1],[79,1,74,1,71,1],[72,3]],by:"t",kv:.72,k:[[55,3],[53,3],[52,3],[53,3],[58,3],[57,3],[55,2,53,1],[52,3]],acc:{box:[.5,.5],pad:[.3,.3]},bpm:[84,78],g:[.78,.74]},
      {c:w("F Aa Dm Bdim F/C Cc F F"),m:[[77,2,76,1],[73,1,76,1,79,1],[77,2,74,1],[80,2,77,1],[81,2,77,1],[79,1,76,1,70,1],[77,3],[0,3]],by:"t",acc:{box:[1,.7],pad:[.8,.5],drip:[1,1]},bpm:[80,60],g:[.85,.66]}]},
     /* スヴァカ：六つの音を、六本の腕が一音ずつ受けもつ。はじめの六小節で、腕が一本ずつふえていく */
     suva:{vol:.38,s:[
      {c:w("Dm Dm Gm Aa Dm Bb Ed Aa"),m:rep([0,3],8),by:"z",acc:{six:[1,1]},arms:1,bpm:[126,128],g:[.8,.9]},
      {c:w("Dm Dm Gm Aa Bb F Ed Aa Dm Dd Gm Cc F Bb Aa Dm"),m:[[62,2,65,1],[69,3],[70,1,69,1,67,1],[64,2,61,1],[65,2,70,1],[69,1,67,1,65,1],[67,2,64,1],[61,3],[62,2,65,1],[66,1,69,1,74,1],[74,2,70,1],[72,1,70,1,67,1],[69,2,72,1],[74,1,70,1,65,1],[64,1,67,1,61,1],[62,3]],by:"c",acc:{six:[1,1],pad:[.3,.7]},bpm:[128,130],g:[.92,1]},
      {c:w("Bb F Gm Dm Bb F Ed Aa Dm Dd Gm Cc F Bb Aa Dm"),m:[[74,2,77,1],[81,2,77,1],[79,1,77,1,74,1],[77,3],[74,2,77,1],[84,2,81,1],[82,1,79,1,76,1],[73,3],[74,2,77,1],[78,1,81,1,86,1],[86,2,82,1],[84,1,82,1,79,1],[81,2,77,1],[82,1,77,1,74,1],[76,1,79,1,73,1],[74,3]],by:"v",k:[[58,3],[57,3],[58,3],[57,3],[58,3],[60,3],[58,3],[57,3],[62,2,65,1],[66,1,69,1,62,1],[62,3],[60,3],[57,3],[58,3],[55,3],[53,3]],acc:{six:[1,1.1],pad:[.8,1]},bpm:[130,136],g:[1,1.14]},
      /* いちばん高いところで、六本の腕がいっせいに止まる。ひと息おいて、頭へもどり、また一本ずつ動きだす */
      {c:w("Dm Dm Ed Aa"),m:[[86,3],[0,3],[74,2,70,1],[73,3]],by:"v",acc:{},bpm:[110,84],g:[1,.55]}]}};
    async function orch(P){
      const mx=(a,u)=>a?a[0]+(a[1]-a[0])*u:0,buf=new Float32Array(Math.ceil(sr*240)),put=(t,d,v)=>{for(let j=Math.max(0,Math.round(t*sr)),i=0;i<d.length&&j<buf.length;i++,j++)buf[j]+=d[i]*v},TF=tab(4,1.8),TH=tab(8,.95);
      const organ=(m,dur)=>once("o"+m+dur.toFixed(2),()=>{const d=len(dur+.3),f=mtof(m);[[.5,.5],[1,1],[2,.5],[3,.16],[4,.2]].forEach(([k,a])=>{osc(d,f*k,a);osc(d,f*k*1.0016,a*.5)});return env(d,[[0,0],[.12,1,1],[dur,1,1],[dur+.28,0,1],[dur+9,0,1]])});
      const drum=()=>once("tm",()=>{const d=len(1.2);let ph=0;for(let i=0;i<d.length;i++){const t=i/sr;ph+=P2*(74+22*Math.exp(-t*30))/sr;d[i]=Math.sin(ph)*Math.exp(-t*4.5)+.35*Math.sin(ph*1.5)*Math.exp(-t*7)}return d});
      const harp=m=>once("h"+m,()=>{const d=len(1.3),f=mtof(m);[1,.45,.2,.08].forEach((a,h)=>{const e=len(1.3);osc(e,f*(h+1),a);env(e,[[0,0],[.003,1,1],[1.25/(1+h*.6),.001,0],[9,.0008,1]]);for(let i=0;i<d.length;i++)d[i]+=e[i]});return d});
      const toll=m=>once("bl"+m,()=>{const d=len(5),f=mtof(m);[[.5,.6,5],[1,1,4],[1.19,.5,3],[1.5,.35,2.4],[2,.4,2],[2.74,.2,1.2],[4.1,.12,.7]].forEach(([k,a,l])=>{const e=len(5);osc(e,f*k,a);env(e,[[0,0],[.004,1,1],[l,.001,0],[9,.0008,1]]);for(let i=0;i<d.length;i++)d[i]+=e[i]});return d});
      const blade=()=>{const d=len(.5);[3140,4710,5230].forEach((f,i)=>osc(d,f*(1+(R()-.5)*.02),.5/(i+1)));let lp=0;for(let i=0;i<d.length;i++){const w=R()*2-1;lp+=(w-lp)*.4;d[i]=d[i]*.5+(w-lp)*.7*Math.exp(-i/sr*16)}return env(d,[[0,0],[.03,1,1],[.48,.002,0],[9,.001,1]])};
      const stac=m=>once("st"+m,()=>bow(m,.16,{w:TV,lp:1800,n:2,vib:0})),cb=(m,d)=>once("cb"+m+d.toFixed(1),()=>bow(m,d,{w:TC,lp:900,n:2,vib:0}));
      /* 金管：息が強くなるほど、音が明るく割れる。のばすあいだに、もう一度ふくらむ */
      const TB=tab(16,.62),brass=(m,dur,n=2)=>{const d=len(dur+.2),f=mtof(m),pkf=Math.min(5200,Math.max(1500,f*9));for(let q=0;q<n;q++){const ff=f*Math.pow(2,((q-(n-1)/2)*7+(R()-.5)*4)/1200),vp=R()*6;let ph=R()*2048,a=0,b=0;for(let i=0;i<d.length;i++){const t=i/sr,sc=Math.pow(2,-.35*Math.exp(-t*38)/12);ph+=2048*ff*sc*(1+.0028*Math.min(1,Math.max(0,(t-.35)*2))*Math.sin(P2*5.2*t+vp))/sr;while(ph>=2048)ph-=2048;const k=ph|0,x=TB[k]+(TB[k+1]-TB[k])*(ph-k),br=(1-Math.exp(-t*30))*(.42+.58*Math.exp(-t*5)+.34*Math.min(1,Math.max(0,t-.4)*1.1))*(t>dur?Math.exp(-(t-dur)*16):1),c=1-Math.exp(-P2*(220+pkf*br)/sr);a+=(x-a)*c;b+=(a-b)*c;d[i]+=b/n}}for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*1.5)*.75;return env(d,[[0,0],[.028,1,1],[.16,.78,1],[Math.max(.2,dur*.8),.92,1],[Math.max(.22,dur),.7,1],[dur+.19,0,1],[dur+9,0,1]])};
      /* 合唱：のどの形（ひびく高さ三つ）をかけた、「オー」の声 */
      const TO=tab(22,.9),choir=(m,dur)=>once("ch"+m+dur.toFixed(1),()=>{const d=len(dur+.6),f=mtof(m);for(let q=0;q<4;q++){const ff=f*Math.pow(2,((q-1.5)*9+(R()-.5)*6)/1200),vr=4.7+R()*.9,vp=R()*6;let ph=R()*2048;for(let i=0;i<d.length;i++){const t=i/sr;ph+=2048*ff*(1+.006*Math.min(1,t*2)*Math.sin(P2*vr*t+vp))/sr;while(ph>=2048)ph-=2048;const k=ph|0;d[i]+=(TO[k]+(TO[k+1]-TO[k])*(ph-k))/4}}biq("lp",380,.7)(d);biq("pk",470,3.2,17)(d);biq("pk",830,4,17)(d);biq("pk",2500,4,13)(d);return env(d,[[0,0],[.13,.8,1],[Math.max(.2,dur*.55),1,1],[Math.max(.25,dur),.75,1],[dur+.55,0,1],[dur+9,0,1]])});
      /* ファゴット：鼻にかかった、とぼけた低い木管 */
      const TN=tab(14,.75),reed=(m,dur)=>{const d=bow(m,dur,{w:TN,lp:2600,n:1,vib:.0022});biq("pk",480,3.5,9)(d);biq("pk",1150,3,5)(d);return d};
      /* 低い弦のきざみ、ふるえる弦、大太鼓、どらのうねり */
      const chug=m=>once("cg"+m,()=>{const d=bow(m,.13,{w:TV,lp:1500,n:3,vib:0});for(let i=0;i<d.length;i++)d[i]=d[i]*Math.exp(-i/sr*9)+(R()*2-1)*.10*Math.exp(-i/sr*90);return d}),
       trem=(m,dur)=>{const d=bow(m,dur,{w:TV,lp:3400,n:3,vib:.002});for(let i=0;i<d.length;i++)d[i]*=.45+.55*Math.abs(Math.sin(P2*6.4*i/sr));return d},
       gran=()=>once("gr",()=>{const d=len(2);let ph=0,lp=0;for(let i=0;i<d.length;i++){const t=i/sr;ph+=P2*(46+46*Math.exp(-t*22))/sr;lp+=((R()*2-1)-lp)*.09;d[i]=Math.sin(ph)*Math.exp(-t*2.6)+.4*Math.sin(ph*2.4)*Math.exp(-t*9)+lp*1.6*Math.exp(-t*7)}return d}),
       gong=()=>once("gg",()=>{const d=len(4.5);[92,137,181,233,311,418,547,689,873,1130,1490].forEach((f,i)=>{const e=len(4.5);osc(e,f*(1+R()*.01),1/(1+i*.22));env(e,[[0,0],[.02+i*.03,1,1],[4.4-i*.28,.004,0],[9,.001,1]]);for(let j=0;j<d.length;j++)d[j]+=e[j]*.3});return d});
      let pm=0,pk=0,sec=0;
      for(const z of P.s){const n=z.c.length,tr=z.tr||0,B=[T],Wp=[];for(let b=0;b<n;b++){B.push(B[b]+180/mx(z.bpm,(b+.5)/n)*(b%8===7?1.015:1))}
        const at=x=>{const b=Math.min(n-1,x/3|0),u=(x-b*3)/3;return B[b]+(B[b+1]-B[b])*u},gz=b=>mx(z.g,(b+.5)/n)*(.91+.09*Math.sin(Math.PI*(b%8+.6)/8));
        for(let b=0;b<n;b++){const u=(b+.5)/n,G=gz(b),W=k=>mx(z.acc[k],u),c=CHD[z.c[b]],bar=B[b+1]-B[b],t0=B[b]+R()*.008;if(!c)throw z.c[b];const fold=x=>x<36?x+12:x>47&&tr>0?x-12:x,lo=fold(c[0]+tr),in_=c[1].map(x=>x+tr>68?x+tr-12:x+tr<54?x+tr+12:x+tr).sort((p,q)=>p-q),tq=q=>at(b*3+q);let v;
          if((v=W("wal"))>.02){put(t0,pluck(lo),.25*v*G);put(t0,cb(lo,bar*.45),.085*v*G);for(const[q,a]of[[1,.066],[2,.052]])for(const x of in_)put(tq(q)-(q===1?bar*.022:0)+R()*.008,stac(x),a*v*G)}
          if((v=W("harp"))>.02)[in_[0],in_[1],in_[2],in_[0]+12,in_[1]+12,in_[2]+12].forEach((x,i)=>put(tq(i/2),harp(b%2?[in_[2]+12,in_[1]+12,in_[0]+12,in_[2],in_[1],in_[0]][i]:x),.055*v*G));
          if((v=W("run"))>.02)[0,1,2,1,2,1].forEach((x,i)=>put(tq(i/2),stac(in_[x]+12),.034*v*G));
          if((v=W("org"))>.02){put(t0,organ(lo,bar),.055*v*G);put(t0,organ(in_[0],bar),.028*v*G)}
          if((v=W("pad"))>.02)in_.forEach(x=>put(t0,pad(x,bar),1.1*v*G));
          if((v=W("tim"))>.02&&(b%4===0||b===n-1))put(t0,drum(),.24*v*G),b===n-1&&[1,1.5,2,2.5].forEach((q,i)=>put(tq(q),drum(),(.07+i*.03)*v*G));
          if((v=W("toll"))>.02&&b%4===0)put(t0,toll(45),.13*v*G);
          if((v=W("hop"))>.02){put(t0,piano(lo,.5,1100,-14),.2*v*G);put(t0,pluck(lo),.12*v*G);for(const q of[1,2])in_.forEach((x,i)=>put(tq(q)+i*.004,piano(x,.28,2200,i%2?17:-12),.052*v*G))}
          if((v=W("blade"))>.02&&b%4===3)put(tq(b%8===7?2:0),blade(),.05*v*G);
          if((v=W("box"))>.02){put(t0,pluck(lo),.13*v*G);put(tq(1),tine(in_[1]+12),.04*v*G);put(tq(2),tine(in_[2]+12),.034*v*G)}
          if((v=W("drip"))>.02&&(b%8===3||b%8===7))[0,1,2,3,4].forEach(i=>put(tq(1+i*.42),tine(96-i),(.05-i*.008)*v*G));
          if((v=W("six"))>.02){const F=[in_[0]-12<48?in_[0]:in_[0]-12,in_[1],in_[2],in_[0]+12,in_[1]+12,in_[2]+12],O=b%2?[5,3,4,2,3,1]:[0,2,1,3,2,4],arm=z.arms?Math.min(6,b+1):6;O.forEach((k,i)=>{if(i<arm)put(tq(i/2)+R()*.006,harp(F[k]),(i%3?.085:.12)*v*G)});put(t0,pluck(lo),.17*v*G);if(b%2===0)put(t0,cb(lo,bar*.8),.05*v*G)}
          /* march：三拍子のまま進む、低い弦のきざみ（タン・タタ・タンタ・タンタ）。hit：節の頭の一撃。roll：つぎの節へのたたみかけ */
          if((v=W("march"))>.02){const rt=lo<43?lo+12:lo,fi=in_.map(x=>x-12).find(x=>(x-rt+48)%12===7||(x-rt+48)%12===6)||rt+7,hi=in_[1]-12;[[0,rt,1.3],[.5,rt,.7],[.75,rt,.75],[1,fi,1],[1.5,rt,.72],[2,hi,.95],[2.5,fi,.8]].forEach(([q,m,a])=>{put(tq(q)+R()*.004,chug(m),.13*a*v*G);if(m-12>31)put(tq(q),chug(m-12),.07*a*v*G)});put(t0,cb(lo,bar*.42),.09*v*G);put(t0,drum(),.17*v*G);put(tq(2),drum(),.08*v*G);b%2&&put(tq(2.5),drum(),.09*v*G)}
          if((v=W("trem"))>.02)in_.slice(1).forEach(x=>put(t0,trem(x+12,bar),.035*v*G));
          if((v=W("cho"))>.02)in_.forEach((x,i)=>put(t0,choir(x-(i?0:12),bar),.075*v*G));
          /* hemi：三拍子の上に、二拍ずつの金管をぶつけて、拍をぐらつかせる。rum：床の下の太鼓 */
          if((v=W("hemi"))>.02)for(const q of b%2?[1]:[0,2]){in_.forEach(x=>put(tq(q),brass(x-12<40?x:x-12,bar*.2,1),.05*v*G));put(tq(q),drum(),.12*v*G)}
          if((v=W("rum"))>.02)for(let i=0;i<6;i++)put(tq(i/2),drum(),(i?.028:.05)*v*G);
          if(z.hit&&z.hit.includes(b)){const h=z.hv||1;put(t0,gran(),.34*h);put(t0,gong(),.10*h);[lo<41?lo+12:lo,in_[0]-12,in_[1]-12,in_[2]-12].forEach(x=>put(t0,brass(x,.5,1),.07*h))}
          if(z.roll&&b===n-1)for(let i=0;i<12;i++)put(tq(i/4),drum(),(.03+.2*Math.pow(i/11,1.6))*z.roll);
          await rest(300000)}
        const sing=(L,by,vol,main)=>{let x=0;for(let i=0;i<L.length;i+=2){const m=L[i],l=L[i+1];if(m){const b=Math.min(n-1,x/3|0),y=m+tr,t=at(x)+R()*.01,D=at(Math.min(n*3,x+l))-at(x)+(x+l>n*3?.2:0),V_=Array.isArray(by)?by[b]:by,v=vol*gz(b)*(x%3===0?1.05:1),fr=main?pm:pk,lp=fr&&Math.abs(y-fr)>=5&&D>.3?fr:0;
              for(const q of V_){if(q==="v")put(t,bow(y,D*.96,{w:TV,lp:3000,n:3,from:lp}),.175*v);
                if(q==="V"){put(t,bow(y,D*.96,{w:TV,lp:3200,n:3,from:lp}),.17*v);put(t,bow(y-12,D*.95,{w:TV,lp:2100,n:2}),.085*v)}
                if(q==="f")put(t,bow(y>83?y:y+12,D*.94,{w:TF,lp:4200,n:1,vib:.006}),.055*v);
                if(q==="h")put(t,bow(y>74?y-12:y,D*.95,{w:TH,lp:1300,n:2,vib:.0015}),.115*v);
                if(q==="c")put(t,bow(y,D*.97,{w:TC,lp:1700,n:2,vib:.0042,from:lp}),.16*v);
                if(q==="o")put(t,organ(y,D),.07*v);
                if(q==="t")put(t,tine(y+12),.17*v);
                if(q==="k"){put(t,piano(y,Math.min(1.1,D*1.3),3200,-16),.12*v);put(t+.006,piano(y,Math.min(1.1,D*1.3),3200,19),.10*v)}
                if(q==="z")put(t,pluck(y),.13*v);
                if(q==="b"){const z_=y>76?y-12:y;put(t,brass(z_,D*.94,3),.15*v)}   // 金管（三本）。B は上のオクターブも
                if(q==="B"){put(t,brass(y,D*.94,3),.13*v);put(t,brass(y-12,D*.94,2),.10*v)}
                if(q==="n")put(t,reed(y>66?y-12:y,D*.72),.105*v);   // ファゴット
                if(q==="a")put(t,choir(y>69?y-12:y,D),.15*v);   // 合唱
                if(q==="p")put(t,piano(y,2.4,2800),.17*v)}
              if(main)pm=y;else pk=y}x+=l}};
        const flat=(L,rest_)=>L.flatMap(x=>x||[0,3]);if(!z.mm)z.m.forEach((m,i)=>{let q=0;for(let j=1;j<m.length;j+=2)q+=m[j];if(q!==3)throw "拍"+i});
        sing(z.mm||flat(z.m),z.by,1,true);if(z.k)sing(flat(z.k),z.kk||"c",(z.kv||1)*.8,false);T=B[n];await rest(400000)}
      const N=Math.round(T*sr),o=buf.slice(0,N);for(let i=N;i<buf.length&&i<2*N;i++)o[i-N]+=buf[i];if(P.air){biq("pk",2300,.55,P.air)(o);biq("pk",4600,.6,P.air*.7)(o)}return hall(o,N,P.vol);
    }
    if(PIECES[tune])return orch(PIECES[tune]);
    /*譜面>*/
    if(tune==="nocturne"){const N=[[45,52,57,60,64],[41,48,57,60,65],[38,50,57,62,65],[40,52,56,59,62],[45,52,57,60,64],[43,50,55,59,65],[41,48,53,57,64],[40,47,56,59,64]],e=.6;
      for(let bar=0;bar<16*forms;bar++){const c=N[bar%8];for(let b=0;b<8;b++){const t=T+R()*.025;if(b===0){put(t,piano(c[0],4.2,700),.27);for(const m of c.slice(2)){const d=strings(m,e*8);put(t,d,1);await rest(d.length*30)}}else if(b<6||R()<.4)put(t,piano(c[[0,1,2,3,4,3,2,3][b]],2.4,1300),.085);
        if((b===2||b===5)&&R()<.55)put(t+.02,piano(c[2+Math.floor(R()*3)]+(R()<.6?12:24),3.4,2400),.17);T+=e*(b===7?1.09:1);await rest(200000)}}}
    /*<テーマ*/
    else if(/^theme/.test(tune)){
      /* 夜をこすごとに、楽器が一つずつ加わる。theme0＝第一夜（ピアノとオルゴールだけ）… theme9＝第十夜、theme10＝物語のあと。番号なしは全部入り */
      const lv=tune==="theme"?9:+tune.slice(5),HAS={v:1,ka:2,str:3,kb:4,bass:5,V:6,run:7,kx:8,top:9,after:10},has=k=>lv>=HAS[k],cast=b=>{let o=b;if(!has("V"))o=o.replace("V","v");if(!has("v"))o=o.replace("v",/p/.test(o)?"":"p");return o};
      let pm=0,pk=0;const mx=(a,u)=>a?a[0]+(a[1]-a[0])*u:0;pre=new Float32Array(Math.ceil(sr*215));
      const put=(t,d,v)=>{for(let j=Math.max(0,Math.round(t*sr)),i=0;i<d.length&&j<pre.length;i++,j++)pre[j]+=d[i]*v};
      const main_=(z,b)=>/ワルツ（ピアノ）/.test(z.name||"")&&b>3;   // 物語のあとは、はじめのワルツにもオルゴールが寄りそう
      for(const z of SCORE){const n=z.c.length,tr=z.tr||0;
        for(let b=0;b<n;b++){const u=(b+.5)/n,G=mx(z.g,u),last=b===n-1,W=k=>(k==="str"||k==="run")&&!has(k)?0:mx(z.acc[k],u),by=cast(Array.isArray(z.by)?z.by[b]:z.by),sp=60/mx(z.bpm,u),ru=last&&z.rit?z.rit:b%4===3?1.02:1,at=q=>{const u=q/3;return sp*3*(u*(1+(ru-1)*u))},sw=G*(.90+.10*Math.sin(Math.PI*(b%8+.6)/8)),c=CHD[z.c[b]];
          if(c){const lo=c[0]+tr,in_=c[1].map(x=>x+tr),h=R()*.01,P=W("pah"),A=W("arp"),S=W("str"),Q=W("run"),H=W("thin");
            put(T+h,piano(lo,2.6,880),.205*G*Math.min(1,P+A+H*.85));
            if(P>.02){if(has("bass"))put(T+h,pluck(lo),.13*G*P);for(const[q,v]of[[1,.064],[2,.05]])in_.forEach((x,i)=>put(T+at(q)-(q===1?.028:0)+i*.008+R()*.007,piano(x,.7,1500),v*G*P))}
            if(A>.02)[in_[0],in_[1],in_[2],in_[1]+(b%2?12:0),in_[0]+(b%2?12:0)].forEach((x,i)=>put(T+at((i+1)/2)+R()*.012,piano(x,1.8,1350),(i%2?.056:.046)*A));
            if(S>.02)in_.forEach((x,i)=>{if(i||S>.8)put(T,pad(x,at(3)),.66*S*G)});
            if(Q>.02){[0,.5,1,1.5,2,2.5].forEach((q,i)=>put(T+at(q),piano([in_[0]+12,in_[1]+12,in_[2]+12,in_[1]+12,in_[0]+12,in_[2]][i],.9,1900),.036*G*Q));if(b%2===0)put(T,piano(lo-12,3,600),.12*G*Q)}
            if(H>.02){put(T+at(1),piano(in_[1],1.4,1200),.05*G*H);put(T+at(2),piano(in_[2],1.4,1200),.04*G*H)}}
          const run=(m,by,vol,main)=>{let q=0;const L=by.length>1&&!/V/.test(by)?.82:1;for(let i=0;i<m.length;i+=2){const x=m[i],l=m[i+1];if(x){const y=x+tr,t=T+at(q)+R()*.01,D=at(q+l)-at(q),v=vol*L*sw*(q===0?1.05:1),fr=main?pm:pk,leap=fr&&Math.abs(y-fr)>=5?fr:0;
              if(/p/.test(by))put(t+.01,piano(y,2.6,3000),.175*v);
              if(/v/.test(by))put(t-(leap?.02:0),bow(y,D*.97,{w:TV,lp:2700,n:2,from:leap}),.125*v);
              if(/V/.test(by)){put(t-(leap?.02:0),bow(y,D*.97,{w:TV,lp:2900,n:3,from:leap}),.125*v);put(t,bow(y-12,D*.96,{w:TV,lp:1900,n:2}),.05*v);if(has("top"))put(t+.01,tine(y+12),.045*v)}
              if(/c/.test(by))put(t,bow(y,D*.97,{w:TC,lp:1500,n:2,vib:.0042,from:leap}),.115*v);
              if(/t/.test(by))put(t+.015,tine(y+12),(by==="t"?.17:.085)*v);
              if(main)pm=y;else pk=y}else if(main)pm=0;q+=l}};
          run(z.m[b],by,1,true);if(has("after")&&main_(z,b))run(z.m[b],"t",.5,true);if(z.k&&z.k[b]&&has(z.kv?"kx":z.acc.arp&&z.acc.arp[0]>=1?"kb":"ka"))run(z.k[b],"c",(z.kv||1)*.85,false);T+=at(3);await rest(400000)}}
      for(let i=0;i<pre.length;i++)pre[i]*=.74}
    /*テーマ>*/
    else for(let f=0;f<forms;f++){const A=phrase(0),B=phrase(5),spb=60/(62+Math.sin(f+1)*2);for(const ph of[A,A,B,A]){for(let q=0;q<24;q++){const bar=q/3|0,b=q%3,c=CH[bar],m=ph[bar][b];await rest(200000);
        if(tune==="box"){if(b===0)put(T,tine(c[0]+24),.1);else put(T,tine(c[1][b]+12),.05);if(m){put(T+.012,tine(m+12),.13);if(b===1&&R()<.3)put(T+.36,tine(m+(R()<.5?14:9)),.05)}T+=.72*(q>18?1+(q-18)*.075:1)}
        else{const t=T+R()*.03;if(b===0)put(t,piano(c[0],2.6,900),.22);else c[1].forEach((n,i)=>put(t+i*.012,piano(n,1.1,1600),.055));if(m)put(t+.02,piano(m,2.4,3000,R()<.035?-38:0),.13+R()*.04);T+=spb}}
        if(tune==="box")T+=.9}}
    /* 重ねる。終わりの余韻は、頭へ回しこむ（つなぎ目が分からないように） */
    const N=Math.round(T*sr),o=new Float32Array(N);if(pre){for(let i=0;i<pre.length;i++)o[i%N]+=pre[i];pre=null}for(const[t,d,v]of E){let j=Math.round(t*sr)%N;for(let i=0;i<d.length;i++){o[j]+=d[i]*v;if(++j===N)j=0}await rest(d.length)}
    if(tune==="box"){for(let i=0;i<N;i++)o[i]*=1.5;return{music:o}}
    /* 蓄音機：盤の回転ムラ → 溝の歪み → ラッパ */
    const horn=async d=>{for(const f of[["hp",210,.8],["hp",170,.7],["pk",430,2.2,5],["pk",880,2.6,4],["pk",1550,2.4,6],["pk",2350,3,3],["lp",2700,.9],["lp",3300,.7]]){biq(...f)(d);await rest(d.length*2)}for(let i=0;i<d.length;i++)d[i]*=.62;return d};
    const g=new Float32Array(N),L=N/sr,cyc=f=>Math.round(f*L)/L,W=[[cyc(78/60),.00042],[cyc(.31),.0011],[cyc(6.4),.000028]],k0=Math.tanh(.14);for(let i=0;i<N;i++){const t=i/sr;let x=i-(.03+W[0][1]*Math.sin(P2*W[0][0]*t)+W[1][1]*Math.sin(P2*W[1][0]*t)+W[2][1]*Math.sin(P2*W[2][0]*t))*sr;if(x<0)x+=N;const a=x|0,u=x-a;g[i]=(Math.tanh(1.7*2*(o[a]*(1-u)+o[(a+1)%N]*u)+.14)-k0)*.4;if(nap&&!(i&65535))await rest(260000)}
    /* 針のノイズ */
    const rv=60/78,turns=12,ck=new Float32Array(Math.floor(sr*rv*turns)),pop=(at,a,ms)=>{const k=Math.floor(at*sr),n=Math.max(2,Math.floor(ms*sr/1000)),f=900+R()*2200;for(let q=0;q<n*5&&k+q<ck.length;q++)ck[k+q]+=a*Math.exp(-q/n)*Math.sin(P2*f*q/sr+.6)};
    for(let i=0;i<ck.length;i++)ck[i]=(R()*2-1)*.05*(.72+.28*Math.sin(P2*((i/sr/rv)%1)));for(let n=0;n<turns;n++)[[.12,.5],[.147,.28],[.61,.34]].forEach(([u,a])=>pop((n+u)*rv,a*(.7+R()*.5),.5));for(let n=0;n<150;n++)pop(R()*turns*rv,Math.min(.5,.05*Math.pow(1-R(),-.6)),.25+R()*.5);
    return{music:await horn(g),hiss:await horn(ck)};
  }
  const small=matchMedia("(pointer:coarse)").matches,SR=24000,baked={};
  const CHARA=/^(satan|keel|wax|suva|lap|sir|kara|beel)$/;   // 人物の曲は短いので、一度作ったら取っておく
  function bake(k){
    if(k==="none")return Promise.resolve({});if(baked[k])return baked[k];if(small&&CHARA.test(k)&&k!=="satan")for(const q in baked)if(CHARA.test(q)&&q!=="satan")delete baked[q];for(const q in baked)if(!CHARA.test(q)&&!CHARA.test(k)&&!(/^(ball|last)$/.test(k)&&/^(ball|last)$/.test(q)))delete baked[q];
    if(REAL[k]||/^theme/.test(k))return baked[k]=real(k).catch(()=>{const p=synth(k);return p});
    return baked[k]=synth(k)}
  /* 録音された楽器で組んだ曲（bgm/*.js。作りかたは tools/bgm/real/）。数字は音量。読めないときは、下の synth が計算の音で代わりに弾く */
  const REAL={satan:.56,ball:.46,last:.46,keel:.30,wax:.25,suva:.33,lap:.28,sir:.33,kara:.25,beel:.34};
  const THEME=.46;   // 店のテーマの音量
  /* bgm/名前.js を読んで、[波形, …] にほどく。前後の余分を落として、くり返しのつなぎ目をぴったりに */
  async function unpack(k){
    if(!window.BGM?.[k])await new Promise((ok,ng)=>{const s=document.createElement("script");s.src=`bgm/${k}.js`;s.onload=()=>{s.remove();ok()};s.onerror=ng;document.head.append(s)});
    const {pre,d,b,g,e}=BGM[k],r=atob(b),u=new Uint8Array(r.length);delete BGM[k];for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i);
    const sr=small?32000:44100,C=new(window.OfflineAudioContext||webkitOfflineAudioContext)(2,1,sr),x=await new Promise((ok,ng)=>C.decodeAudioData(u.buffer,ok,ng)?.catch?.(ng));
    const N=Math.round(d*sr),o=Math.round(pre*sr),ch=[];for(let c=0;c<x.numberOfChannels;c++)ch.push(x.getChannelData(c).subarray(o,o+N));return{ch,N,sr,C,g,e}}
  async function real(k){
    if(/^theme/.test(k))return theme(k==="theme"?9:+k.slice(5));
    const {ch,N,sr,C}=await unpack(k),m=C.createBuffer(ch.length,N,sr);ch.forEach((a,c)=>{for(let i=0;i<a.length;i++)a[i]*=REAL[k];m.copyToChannel(a,c)});return{musicB:m}}
  /* 店のテーマ：楽器の重ね（b ピアノとオルゴール、v ヴァイオリン、c チェロ、p のばす弦と低音、f 合奏・ハープ・ホルン、o 物語のあと）を、その夜の混ぜぐあいで一本にする。
     混ぜぐあいは tools/bgm/real/theme.py の MIX。要る重ねだけを読む */
  async function theme(lv){
    const B=await unpack("theme_b"),{N,sr,C}=B,G=B.g[lv],m=C.createBuffer(2,N,sr),out=[m.getChannelData(0),m.getChannelData(1)],rest=()=>new Promise(r=>setTimeout(r));
    const add=async({ch},v)=>{for(let c=0;c<2;c++){const a=ch[c]||ch[0],o=out[c],n=Math.min(N,a.length);for(let i=0;i<n;i++)o[i]+=a[i]*v;await rest()}};
    await add(B,G.b);B.ch=null;for(const k in G)if(k!=="b")await add(await unpack("theme_"+k),G[k]);
    for(const o of out){for(let i=0;i<N;i++){const x=o[i],a=Math.abs(x);o[i]=(a>.6?Math.sign(x)*(.6+.36*Math.tanh((a-.6)/.36)):x)*THEME}await rest()}
    const h=await unpack("hiss"),hb=h.C.createBuffer(1,h.N,h.sr),q=hb.getChannelData(0);for(let i=0;i<h.ch[0].length;i++)q[i]=h.ch[0][i]*h.e;
    return{musicB:m,hissB:hb}}
  function synth(k){
    const here=()=>bakeTune(k,SR,small?1:2,()=>new Promise(r=>setTimeout(r,12)));
    return new Promise((ok,ng)=>{let w,u;const end=()=>{w?.terminate();u&&URL.revokeObjectURL(u)};try{u=URL.createObjectURL(new Blob(["const f="+bakeTune.toString()+";onmessage=async e=>{const r=await f(...e.data);postMessage(r,Object.values(r).map(x=>x.buffer))}"],{type:"text/javascript"}));w=new Worker(u);w.onmessage=e=>{end();ok(e.data)};w.onerror=e=>{e.preventDefault?.();end();here().then(ok,ng)};w.postMessage([k,SR,small?1:2,null])}catch(e){end();here().then(ok,ng)}});
  }
  const toBuf=(o,k)=>{if(o[k]&&!o[k+"B"]){const b=ctx.createBuffer(1,o[k].length,SR);b.copyToChannel(o[k],0);o[k+"B"]=b;o[k]=null}return o[k+"B"]};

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
    if(k==="music"){place(where);sceneG.gain.setTargetAtTime(v*.9,t,.2)}if(k==="room")roomBus.gain.setTargetAtTime(v,t,.2);if(k==="fx")fxBus.gain.setTargetAtTime(v,t,.05);if(k==="back")backBus.gain.setTargetAtTime(v,t,.2)}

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
    /* カットイン：紙が裂ける → 目に火が入る（at 秒後）。低い一打と、濁った鐘。小さなスピーカーでも聞こえるよう、上の倍音も足す */
    cutin(at=.24){const t=ctx.currentTime;paper("tear",.5);burst(fxBus,t+.02,.20,"bandpass",900,.7,.35,.05);thump(fxBus,t+at,88,31,1.25,2.2);thump(fxBus,t+at,176,62,.5,.7);burst(fxBus,t+at,.09,"lowpass",900,.7,.7,.001);ring([[73.4,1,4.8],[110,.5,3.8],[155.6,.42,3.4],[220,.22,2.4],[466,.12,1.8]],.34,at);burst(fxBus,t+at,1.5,"bandpass",2600,.6,.05,.02)},
    satan(){const t=ctx.currentTime;thump(fxBus,t,62,38,1,1.8);ring([[98,1,4.5],[233,.5,3.6],[412,.32,2.6],[655,.2,1.8]],.26);burst(fxBus,t,2.2,"lowpass",140,.8,.4,.6)},
    slap(){const t=ctx.currentTime;thump(fxBus,t,88,42,.55,.3);burst(fxBus,t,.12,"lowpass",900,.8,.3,.004);const f=burst(fxBus,t+.14,.7,"bandpass",1500,3.5,.09,.2);f.frequency.linearRampToValueAtTime(620,t+.8)},
    ember(){const t=ctx.currentTime;burst(fxBus,t,1.5,"bandpass",420,.7,.16,.5);burst(fxBus,t+.5,1.2,"highpass",2600,.6,.035,.3);thump(fxBus,t+.05,52,30,.34,1.1)},
    bang(){const t=ctx.currentTime;[0,.42,.95].forEach((d,i)=>{const v=[.7,.5,.9][i];thump(fxBus,t+d,74,34,v,.5);burst(fxBus,t+d,.09,"lowpass",700,.8,v*.4,.002);ring([[131,1,1.3],[307,.6,.9],[523,.35,.6],[911,.18,.3]],v*.11,d)});voice(fxBus,t+1.5,1.6,88,60,[360,260],[820,620],.22,19)},
    magic(){ring([[523,1,1.4],[784,.6,1.2],[1175,.45,1],[1568,.3,.8]],.09);ring([[2093,.6,.5],[3136,.3,.4]],.05,.12);const f=burst(fxBus,ctx.currentTime,.7,"bandpass",900,2,.12,.12);f.frequency.linearRampToValueAtTime(3200,ctx.currentTime+.6)},
    clink(){ring([[2640,1,.7],[4180,.55,.5],[6900,.25,.3]],.06);ring([[2810,.6,.5],[5230,.3,.3]],.035,.05)},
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
    page(v=1){paper("slide",.34*v);paper("hang",.16*v,.16);paper("slide",.14*v,.3)},   // 頁をつまんで返し、寝かせる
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
  let tune="theme";
  const isGram=()=>/^theme/.test(tune)||tune==="waltz"||tune==="nocturne";
  /* 針を下ろす：コツンと当たって溝をすべり、雑音が立ち上がってから曲が始まる */
  function needle(at){const t=ctx.currentTime+at;
    thump(hornIn,t,300,170,.5,.07);burst(hornIn,t,.03,"bandpass",1700,1,.5,.001);
    const f=burst(hornIn,t+.05,.34,"bandpass",1300,1.1,.34,.03);f.frequency.linearRampToValueAtTime(2300,t+.3);burst(hornIn,t+.44,.03,"bandpass",1500,1,.3,.001);
    crackleG.gain.setTargetAtTime(HISS,t+.06,.12)}
  /* 流れている盤：src＝曲、crk＝針のノイズ、at0＝流しはじめた時刻、pos＝止めたときの位置 */
  let src=null,crk=null,at0=0,pos=0,turn=0;
  function lift(t){[src,crk].forEach(n=>{if(n)try{n.stop(t)}catch(e){}});src=crk=null}
  const where_=()=>src&&ctx.currentTime>at0?(pos+ctx.currentTime-at0)%src.buffer.duration:pos;
  async function cue(at){ // 盤をかける。pos から流す
    const id=++turn,want=ctx.currentTime+at,k=tune,g=isGram();if(k==="none")return;const o=await bake(k);if(id!==turn||!on||halt)return;
    const m=toBuf(o,"music"),h=toBuf(o,"hiss"),t=Math.max(want,ctx.currentTime+.05);lift(t);tuneBus.gain.cancelScheduledValues(0);tuneBus.gain.setValueAtTime(1,t);crackleG.gain.cancelScheduledValues(0);crackleG.gain.setValueAtTime(0,t);
    src=ctx.createBufferSource();src.buffer=m;src.loop=true;src.connect(tuneBus);at0=t+(g?1.7:.3);pos%=m.duration;src.start(at0,pos);
    if(g){crk=ctx.createBufferSource();crk.buffer=h;crk.loop=true;crk.connect(crackleG);crk.start(t);needle(t+.1-ctx.currentTime)}}
  /* ぜんまいが切れるように、回転が落ちながら止まる */
  function slow(){const t=ctx.currentTime;pos=where_();turn++;[src,crk].forEach(n=>{if(!n)return;const r=n.playbackRate;r.cancelScheduledValues(t);r.setValueAtTime(1,t);r.linearRampToValueAtTime(.86,t+.4);r.linearRampToValueAtTime(.5,t+1);r.linearRampToValueAtTime(.2,t+1.6)});tuneBus.gain.setTargetAtTime(0,t+1.05,.18);crackleG.gain.cancelScheduledValues(t);crackleG.gain.setTargetAtTime(0,t+1,.2);lift(t+2.2)}
  function setTune(k){if(k===tune){if(want0())bake(k);return}const was=isGram();tune=k;pos=0;if(want0())bake(k);if(!ctx||!on)return;const t=ctx.currentTime;
    if(was)burst(hornIn,t,.16,"bandpass",1900,1.2,.4,.02);   // 針を上げる
    turn++;tuneBus.gain.cancelScheduledValues(t);tuneBus.gain.setTargetAtTime(0,t,was?.05:k==="last"?.4:.25);crackleG.gain.cancelScheduledValues(t);crackleG.gain.setTargetAtTime(0,t+.1,.04);lift(t+(k==="last"?1.8:.9));if(!halt)cue(k==="last"?1.9:1)}
  /* つぎにかける曲を、先に作っておく */
  const ready=k=>{if(want0())bake(k)};
  const want0=()=>{try{if(held||!localStorage.getItem("jr3-op"))return false;return JSON.parse(localStorage.getItem("jr3-sound"))!==false}catch(e){return true}};

  /* 曲を遠くから聞こえるようにする（オープニング）。v：0＝聞こえない、1＝店の中 */
  let farF,farG,farV=1;function far(v,sec=1){farV=v;if(!ctx)return;const t=ctx.currentTime;farG.gain.cancelScheduledValues(t);farG.gain.setTargetAtTime(v,t,sec/3);farF.frequency.cancelScheduledValues(t);farF.frequency.setTargetAtTime(v>=1?18000:260+2600*v*v,t,sec/3);duckR?.gain.setTargetAtTime(v>=1?1:0,t,.3);backBus?.gain.setTargetAtTime(v>=1?vol.back:0,t,.3)}   // 外にいるあいだは、店の物音も鳴らさない
  /* オープニングのあいだは、店の音をまるごと止めて、曲の組み立ても始めない */
  let held=false;function rest0(h){if(held===h)return;held=h;if(!ctx||!on)return;if(h)ctx.suspend();else{ctx.resume();if(!halt)cue(.4)}}
  function start(){
    if(!ctx)init();on=true;ctx.resume();if(held)ctx.suspend();
    out.gain.setTargetAtTime(.8,ctx.currentTime,.8);place(where);
    out.gain.cancelScheduledValues(0);out.gain.setTargetAtTime(.8,ctx.currentTime,.4);clearTimeout(stopT);if(!halt&&!held)cue(.4);
    clearTimeout(roomTimer);roomLoop();clearTimeout(moanT);moanLoop();clearTimeout(backTimer);backTimer=setTimeout(()=>{if(on){backEvent();backLoop()}},9000+R()*6000);
  }
  /* 止めるとき：蓄音機ならぜんまいが切れるように、音程が落ちながら止まる */
  let stopT=null;
  function stop(){on=false;clearTimeout(scT);if(scK){scK=null;drop(.4);duckM?.gain.setTargetAtTime(1,ctx.currentTime+1.2,.2)}if(!ctx)return;const t=ctx.currentTime;if(isGram()&&!halt){slow();out.gain.setTargetAtTime(0,t+.95,.16)}else{turn++;pos=where_();out.gain.setTargetAtTime(0,t,.3);lift(t+1.6)}clearTimeout(roomTimer);clearTimeout(backTimer);clearTimeout(moanT);stopT=setTimeout(()=>{if(!on)ctx.suspend()},2600)}
  /* 息をのむ間：曲と店の音が、すっと消える（v=1）。戻すとき（v=0）は、曲だけゆっくり。蓄音機の盤は、止まりかけて音が沈む */
  let hold=0;function still(v){hold=v;if(!ctx||!duckM)return;const t=ctx.currentTime;[duckM,duckR].forEach((n,i)=>{n.gain.cancelScheduledValues(t);n.gain.setTargetAtTime(v?i?.10:0:i||!scK?1:0,t+(v?.02:0),v?.10:i?.5:1.1)});
    if(src&&isGram()&&!halt)[src,crk].forEach(n=>{if(!n)return;const r=n.playbackRate;r.cancelScheduledValues(t);if(v){r.setValueAtTime(r.value,t);r.linearRampToValueAtTime(.45,t+.4)}else r.setValueAtTime(1,t)})}
  /* 人物の曲：その人が話すあいだ、店の曲を下げて流す。k を空にすると、店の曲へもどる。つづけて同じ人なら、流れつづける */
  let scK=null,scS=null,scT=null;
  async function scene(k){
    clearTimeout(scT);if(!k){if(scK)scT=setTimeout(()=>{scK=null;drop(1.1);if(ctx&&!hold){const t=ctx.currentTime;duckM.gain.cancelScheduledValues(t);duckM.gain.setTargetAtTime(1,t+.5,.9)}},350);return}
    if(k===scK||!ctx||!on||tune==="none")return;scK=k;drop(.5);const o=await bake(k);if(scK!==k||!on)return;const b=toBuf(o,"music"),t=ctx.currentTime+.05,s=ctx.createBufferSource(),g=gain(0);duckM.gain.cancelScheduledValues(t);duckM.gain.setTargetAtTime(0,t,.35);s.buffer=b;s.loop=true;s.connect(g).connect(sceneG);const at=k==="satan"?.05:.3;g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(1,t+(at<.1?.06:.75));s.start(t+at);scS={s,g}}
  function drop(sec){if(!scS)return;const t=ctx.currentTime,{s,g}=scS;scS=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,sec/3);try{s.stop(t+sec*2)}catch(e){}}
  /* ぜんまい：切れると、音が沈みながら止まる。巻くと針を下ろし直し、つづきから流れる */
  let halt=false;function wound(v){if(halt===!v)return;halt=!v;if(!ctx||!on)return;halt?slow():cue(.3)}
  /* 曲を聴く（album.js）：店の曲と物音を下げ、選んだ一曲だけを、部屋の響きをつけずに流す。pos0＝流しはじめた位置、d＝長さ */
  const ost=(()=>{let G=null,cur=null,k0=null,id=0,loop=true,pos0=0,t0=0,d=0,done=null;
    const cut=()=>{if(!cur)return;const t=ctx.currentTime,{g,L}=cur;cur=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.06);L.forEach(n=>{n.onended=null;try{n.stop(t+.4)}catch(e){}})};
    const at=()=>{if(!cur)return pos0;const x=pos0+Math.max(0,ctx.currentTime-t0);return loop?x%d:Math.min(x,d)};
    const quiet=v=>{const t=ctx.currentTime;[duckM,duckR].forEach(n=>{n.gain.cancelScheduledValues(t);n.gain.setTargetAtTime(v?0:1,t+(v?1.2:0),.3)});backBus.gain.setTargetAtTime(v?0:vol.back,t,.3)};
    async function play(k,p=0){const my=++id;cut();k0=k;pos0=p;const o=await bake(k);if(my!==id||!G||!on)return false;const b=toBuf(o,"music"),g=gain(0),s=ctx.createBufferSource(),L=[s];d=b.duration;pos0=p%d;s.buffer=b;s.loop=loop;s.connect(g);
      if(/^theme/.test(k)&&(o.hissB||o.hiss)){const h=ctx.createBufferSource(),hg=gain(.16);h.buffer=toBuf(o,"hiss");h.loop=true;h.connect(filt("lowpass",3800)).connect(hg).connect(g);h.start();L.push(h)}
      g.connect(G);t0=ctx.currentTime+.06;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(1,t0+.05);s.start(t0,pos0);s.onended=()=>{if(cur&&cur.L===L){cut();pos0=0;done?.()}};cur={g,L};return true}
    return{enter(){halt||wound(false);if(!on)start();quiet(true);G=gain(vol.music*.9);G.connect(out)},
      leave(){id++;cut();const q=G;G=null;setTimeout(()=>q?.disconnect(),900);quiet(false);wound(true)},
      play,pause(){pos0=at();id++;cut()},at,get len(){return d},get on(){return!!cur},get key(){return k0},loop(v){const p=at();loop=v;if(cur)play(k0,p)},onend(f){done=f}}})();
  return {ost,start,stop,far,hold:rest0,wound,still,scene,get on(){return on},play,arrive,place,burn,setVol,vol,setTune,ready,hush(h){if(ctx&&on&&!held)h?ctx.suspend():ctx.resume()}};
})();
