/* 音：すべてブラウザ内で合成（資料集サイトと同じしくみ）。FX が効果音の中身 */
const sound=(()=>{
  let rainG=null,ctx=null,fxBus,tuneBus,crackleG,hornIn,out,rev,musicBus,musicLP,roomBus,backBus,backLP,sizzle,hum;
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
    musicBus.connect(mhp).connect(musicLP);musicLP.connect(out);const ms=gain(.6);musicLP.connect(ms).connect(rev);
    tuneBus=gain(1);
    tuneBus.connect(musicBus);hornIn=gain(1);crackleG=gain(0);crackleG.connect(musicBus);   // hornIn は、針を下ろす音だけが通る
    const peak=(f,q,db)=>{const x=filt("peaking",f,q);x.gain.value=db;return x};
    hornIn.connect(filt("highpass",210,.8)).connect(filt("highpass",170,.7)).connect(peak(430,2.2,5)).connect(peak(880,2.6,4)).connect(peak(1550,2.4,6)).connect(peak(2350,3,3)).connect(filt("lowpass",2700,.9)).connect(filt("lowpass",3300,.7)).connect(gain(.62)).connect(musicBus);
    // 効果音：店の明るさに左右されず近くで鳴る。大きくなりすぎないよう最後に抑える
    fxBus=gain(vol.fx);const lim=ctx.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.002;const fb=gain(2.1);fxBus.connect(fb).connect(lim).connect(ctx.destination);
    const fs=gain(.22),fr=ctx.createConvolver();fr.buffer=impulse(1,3);fb.connect(fs).connect(fr).connect(lim);
    // 店内の物音
    roomBus=gain(vol.room);roomBus.connect(out);const rs=gain(.25);roomBus.connect(rs).connect(rev);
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
    /* 城の舞踏会のワルツ（この場面のための自作曲）。蓄音機ではなく、広間の楽団が弾く
       伴奏は一拍目が低い弦、二・三拍目が内声。二拍目をわずかに前へ出すのは、ウィーンのワルツの弾きかた
       fast＝最後の曲：半音上げ、足を速め、太鼓と走る内声が加わる */
    async function ball(fast){
      const up=fast?1:0,bar=60/(fast?73:57),L2=bar*.3,L3=bar*.652,out=[];let T=0;
      const tab=(n,roll)=>{const w=new Float32Array(2049);for(let h=1;h<=n;h++){const a=Math.pow(h,-roll);for(let i=0;i<=2048;i++)w[i]+=a*Math.sin(P2*h*i/2048)}return w},TV=tab(9,1.25),TL=tab(7,1.1),TS=tab(4,1.8);
      /* 弦：弾き手ごとに、音の高さと揺れをすこしずつずらす */
      const bow=(m,dur,o)=>once("b"+[m,dur.toFixed(3),o.k],()=>{const rel=o.rel||.12,d=len(dur+rel),n=o.n||3;for(let q=0;q<n;q++){const f=mtof(m)*Math.pow(2,((q-(n-1)/2)*7+(R()-.5)*3)/1200),vr=5.1+R()*.8,vp=R()*6;let ph=R()*2048;for(let i=0;i<d.length;i++){const t=i/sr,vb=o.vib*Math.min(1,Math.max(0,(t-.12)*4))*Math.sin(P2*vr*t+vp);ph+=2048*f*(1+vb)/sr;if(ph>=2048)ph-=2048;const k=ph|0;d[i]+=(o.w[k]+(o.w[k+1]-o.w[k])*(ph-k))/n}}biq("lp",o.lp,.7)(d);return env(d,[[0,0],[o.at,1,1],[dur,o.end||.75,1],[dur+rel,0,1],[dur+9,0,1]])});
      const VN={k:"v",w:TV,n:3,vib:.0042,lp:3000,at:.045,end:.8,rel:.16},VC={k:"c",w:TL,n:2,vib:.0035,lp:1500,at:.06,end:.8,rel:.18},IN={k:"i",w:TV,n:2,vib:0,lp:1900,at:.014,end:.3,rel:.09},FLT={k:"f",w:TS,n:1,vib:.006,lp:4200,at:.03,end:.8,rel:.1};
      const pluck=m=>once("p"+m,()=>{const d=len(1.1),f=mtof(m);for(let h=1;h<=6;h++){const e=len(1.1);osc(e,f*h,1/(h*h*.8));env(e,[[0,0],[.005,1,1],[1.05/Math.sqrt(h),.0005,0],[9,.0004,1]]);for(let i=0;i<d.length;i++)d[i]+=e[i]}return d});
      const harp=m=>once("h"+m,()=>{const d=len(1.3),f=mtof(m);[1,.45,.2,.08].forEach((a,h)=>{const e=len(1.3);osc(e,f*(h+1),a);env(e,[[0,0],[.003,1,1],[1.25/(1+h*.6),.001,0],[9,.0008,1]]);for(let i=0;i<d.length;i++)d[i]+=e[i]});return d});
      const organ=(m,dur)=>once("o"+m+dur.toFixed(3),()=>{const d=len(dur+.3),f=mtof(m);[[.5,.5],[1,1],[2,.5],[3,.16],[4,.2]].forEach(([k,a])=>{osc(d,f*k,a);osc(d,f*k*1.0016,a*.5)});return env(d,[[0,0],[.12,1,1],[dur,1,1],[dur+.28,0,1],[dur+9,0,1]])});
      const drum=()=>once("tm",()=>{const d=len(1.2);let ph=0;for(let i=0;i<d.length;i++){const t=i/sr;ph+=P2*(74+22*Math.exp(-t*30))/sr;d[i]=Math.sin(ph)*Math.exp(-t*4.5)+.35*Math.sin(ph*1.5)*Math.exp(-t*7)}return d});
      /* 和音：[低い音, 五度, 内声] */
      const C={Dm:[38,45,[57,62,65]],Gm:[43,38,[58,62,67]],A7:[45,40,[55,61,64]],Bb:[46,41,[58,62,65]],C7:[36,43,[58,60,64]],F:[41,36,[57,60,65]],D7:[38,45,[57,60,66]],Bbm:[46,41,[58,61,65]],Edim:[40,46,[58,61,67]]};
      const cA="Dm Dm Gm A7 Dm Bb Gm A7 Dm Dm Gm C7 F Gm A7 Dm".split(" "),cB="F F C7 C7 C7 C7 F F F D7 Gm Gm Bbm F Edim A7".split(" ");
      /* 旋律：一小節ごとに [音, 拍数]… */
      const mA=[[69,1,74,1,77,1],[76,2,74,1],[70,1,74,1,79,1],[76,2,73,1],[69,1,74,1,77,1],[82,2,81,1],[79,1,77,1,74,1],[76,3],[69,1,74,1,77,1],[81,2,77,1],[79,1,82,1,79,1],[76,2,72,1],[77,1,81,1,84,1],[82,1,79,1,74,1],[76,1.5,77,.5,73,1],[74,2,0,1]];
      const mB=[[81,3],[79,1,77,1,72,1],[82,3],[79,1.5,77,.5,76,1],[79,3],[76,1,74,1,70,1],[81,2,77,1],[72,3],[81,2,77,1],[84,1,81,1,78,1],[82,3],[79,2,82,1],[85,2,82,1],[81,1,77,1,72,1],[79,1,82,1,76,1],[73,1,76,1,79,1]];
      const cel=[[65,3],[69,2,65,1],[64,3],[67,3],[70,3],[67,2,64,1],[65,3],[69,3],[65,3],[66,3],[67,3],[70,3],[70,2,65,1],[69,3],[67,3],[69,3]];
      const at=b=>b<=1?b*L2:b<=2?L2+(b-1)*(L3-L2):L3+(b-2)*(bar-L3),line=(t,l,o,v,sh=0)=>{let b=0;for(let i=0;i<l.length;i+=2){const s=at(b),e=at(b+l[i+1]);if(l[i])out.push([t+s+R()*.012,bow(l[i]+up+sh,Math.max(.12,(e-s)*.95),o),v*(b===0?1.08:1)]);b+=l[i+1]}};
      const sec=["A","A2","B","A3"];
      for(const s of sec){const B=s==="B",full=s==="A3"||fast;for(let i=0;i<16;i++){const c=C[(B?cB:cA)[i]],swell=.86+.14*Math.sin(Math.PI*(i%8+.5)/8),low=(i%2?c[1]:c[0])+up;
          out.push([T,pluck(low),.25],[T,bow(low,bar*.5,{...VC,k:"cb"}),.095]);
          for(const[t,v]of[[L2,.06],[L3,.048]])for(const n of c[2])out.push([T+t+R()*.008,bow(n+up,bar*(fast?.13:.17),IN),v*(B?.8:1)]);
          line(T,(B?mB:mA)[i],VN,(B?.2:.21)*swell);
          if(s==="A2"||full&&!B)line(T,mA[i],FLT,.075*swell,12);
          if(full)line(T,(B?mB:mA)[i],{...VC,k:"vl",lp:1900},.085*swell,-12);
          if(B){line(T,cel[i],VC,.13*swell,-12);const h=[c[2][0],c[2][1],c[2][2],c[2][0]+12,c[2][1]+12,c[2][2]+12];if(!fast)h.forEach((n,k)=>out.push([T+at(k/2),harp(n+up),.062]))}
          if(s==="A3")out.push([T,organ(c[0]+up+(c[0]<41?12:0),bar),.05]);
          if(s==="A3"&&!fast)for(let k=0;k<6;k++)out.push([T+at(k/2),harp([c[2][0],c[2][2],c[2][1]+12,c[2][2]+12,c[2][1]+12,c[2][2]][k]+up),.04]);
          if(fast){[0,1,2,1,2,1].forEach((x,k)=>out.push([T+at(k/2),bow(c[2][x]+12+up,bar*.1,IN),.03]));if(i%4===0||i===15)out.push([T,drum(),.26]);if(i===15)for(let k=1;k<6;k++)out.push([T+at(k/2),drum(),.06+k*.03])}
          else if(s==="A3"&&i%8===0)out.push([T,drum(),.2]);
          T+=bar*(i===15&&!fast?1.06:1);await rest(300000)}}
      const N=Math.round(T*sr),o=new Float32Array(N);for(const[t,d,v]of out){let j=Math.round(t*sr)%N;for(let i=0;i<d.length;i++){o[j]+=d[i]*v;if(++j===N)j=0}await rest(d.length)}
      /* 石の広間の響き。二周まわして、終わりの余韻を頭へつなぐ */
      const wet=new Float32Array(N);for(const[ms,g]of[[59.3,.83],[67.1,.81],[73.9,.795],[83.7,.77]]){const n=Math.round(ms*sr/1000),z=new Float32Array(n);let k=0,lp=0;for(let c=0;c<2;c++){for(let i=0;i<N;i++){const y=z[k];lp+=(y-lp)*.42;z[k]=o[i]+lp*g;if(++k===n)k=0;if(c)wet[i]+=y*.25}await rest(N*2)}}
      for(const ms of[9.7,3.3]){const n=Math.round(ms*sr/1000),z=new Float32Array(n);let k=0;for(let c=0;c<2;c++)for(let i=0;i<N;i++){const y=z[k],x=wet[i];if(c)wet[i]=y-.6*x;z[k]=x+.6*(c?wet[i]:y-.6*x);if(++k===n)k=0}await rest(N*2)}
      let pk=0;for(let i=0;i<N;i++){o[i]=Math.tanh((o[i]*.85+wet[i]*.36)*1.1);pk=Math.max(pk,Math.abs(o[i]))}for(let i=0;i<N;i++)o[i]*=.46/pk;
      return{music:o};
    }
    /* 譜面 */
    const CH=[[45,[57,60,64]],[41,[57,60,65]],[38,[57,62,65]],[40,[56,59,64]],[45,[57,60,64]],[41,[57,60,65]],[38,[57,62,65]],[40,[56,59,62]]],SC=[69,71,72,74,76,77,80,81,83,84,86,88];
    const tones=c=>c[1].map(n=>n+12).concat(c[1].map(n=>n+24)).filter(n=>n>=69&&n<=88);
    const phrase=lift=>{const bars=[];let cur=SC.indexOf(76);CH.forEach((c,bi)=>{const tt=tones(c),notes=[],near=tt.reduce((a,b)=>Math.abs(b-SC[cur]-lift)<Math.abs(a-SC[cur]-lift)?b:a);notes.push(near);cur=Math.max(0,SC.indexOf(SC.find(s=>s>=near))||0);for(let k=0;k<2;k++){if(R()<.22){notes.push(null);continue}cur=Math.min(SC.length-1,Math.max(0,cur+[-2,-1,-1,1,1,2][Math.floor(R()*6)]));notes.push(SC[cur])}if(bi===7){notes[1]=null;notes[2]=null}bars.push(notes)});return bars};
    const E=[];let T=0;const put=(t,d,v)=>E.push([Math.max(0,t),d,v]);
    if(tune==="ball"||tune==="last"){return ball(tune==="last")}
    if(tune==="nocturne"){const N=[[45,52,57,60,64],[41,48,57,60,65],[38,50,57,62,65],[40,52,56,59,62],[45,52,57,60,64],[43,50,55,59,65],[41,48,53,57,64],[40,47,56,59,64]],e=.6;
      for(let bar=0;bar<16*forms;bar++){const c=N[bar%8];for(let b=0;b<8;b++){const t=T+R()*.025;if(b===0){put(t,piano(c[0],4.2,700),.27);for(const m of c.slice(2)){const d=strings(m,e*8);put(t,d,1);await rest(d.length*30)}}else if(b<6||R()<.4)put(t,piano(c[[0,1,2,3,4,3,2,3][b]],2.4,1300),.085);
        if((b===2||b===5)&&R()<.55)put(t+.02,piano(c[2+Math.floor(R()*3)]+(R()<.6?12:24),3.4,2400),.17);T+=e*(b===7?1.09:1);await rest(200000)}}}
    else for(let f=0;f<forms;f++){const A=phrase(0),B=phrase(5),spb=60/(62+Math.sin(f+1)*2);for(const ph of[A,A,B,A]){for(let q=0;q<24;q++){const bar=q/3|0,b=q%3,c=CH[bar],m=ph[bar][b];await rest(200000);
        if(tune==="box"){if(b===0)put(T,tine(c[0]+24),.1);else put(T,tine(c[1][b]+12),.05);if(m){put(T+.012,tine(m+12),.13);if(b===1&&R()<.3)put(T+.36,tine(m+(R()<.5?14:9)),.05)}T+=.72*(q>18?1+(q-18)*.075:1)}
        else{const t=T+R()*.03;if(b===0)put(t,piano(c[0],2.6,900),.22);else c[1].forEach((n,i)=>put(t+i*.012,piano(n,1.1,1600),.055));if(m)put(t+.02,piano(m,2.4,3000,R()<.035?-38:0),.13+R()*.04);T+=spb}}
        if(tune==="box")T+=.9}}
    /* 重ねる。終わりの余韻は、頭へ回しこむ（つなぎ目が分からないように） */
    const N=Math.round(T*sr),o=new Float32Array(N);for(const[t,d,v]of E){let j=Math.round(t*sr)%N;for(let i=0;i<d.length;i++){o[j]+=d[i]*v;if(++j===N)j=0}await rest(d.length)}
    if(tune==="box"){for(let i=0;i<N;i++)o[i]*=1.5;return{music:o}}
    /* 蓄音機：盤の回転ムラ → 溝の歪み → ラッパ */
    const horn=async d=>{for(const f of[["hp",210,.8],["hp",170,.7],["pk",430,2.2,5],["pk",880,2.6,4],["pk",1550,2.4,6],["pk",2350,3,3],["lp",2700,.9],["lp",3300,.7]]){biq(...f)(d);await rest(d.length*2)}for(let i=0;i<d.length;i++)d[i]*=.62;return d};
    const g=new Float32Array(N),L=N/sr,cyc=f=>Math.round(f*L)/L,W=[[cyc(78/60),.00042],[cyc(.31),.0011],[cyc(6.4),.000028]],k0=Math.tanh(.14);for(let i=0;i<N;i++){const t=i/sr;let x=i-(.03+W[0][1]*Math.sin(P2*W[0][0]*t)+W[1][1]*Math.sin(P2*W[1][0]*t)+W[2][1]*Math.sin(P2*W[2][0]*t))*sr;if(x<0)x+=N;const a=x|0,u=x-a;g[i]=(Math.tanh(1.7*2*(o[a]*(1-u)+o[(a+1)%N]*u)+.14)-k0)*.4;if(nap&&!(i&65535))await rest(260000)}
    /* 針のノイズ */
    const rv=60/78,turns=12,ck=new Float32Array(Math.floor(sr*rv*turns)),pop=(at,a,ms)=>{const k=Math.floor(at*sr),n=Math.max(2,Math.floor(ms*sr/1000)),f=900+R()*2200;for(let q=0;q<n*5&&k+q<ck.length;q++)ck[k+q]+=a*Math.exp(-q/n)*Math.sin(P2*f*q/sr+.6)};
    for(let i=0;i<ck.length;i++)ck[i]=(R()*2-1)*.05*(.72+.28*Math.sin(P2*((i/sr/rv)%1)));for(let n=0;n<turns;n++)[[.12,.5],[.147,.28],[.61,.34]].forEach(([u,a])=>pop((n+u)*rv,a*(.7+R()*.5),.5));for(let n=0;n<150;n++)pop(R()*turns*rv,.05*Math.pow(1-R(),-.6),.25+R()*.5);
    return{music:await horn(g),hiss:await horn(ck)};
  }
  const small=matchMedia("(pointer:coarse)").matches,SR=24000,baked={};
  function bake(k){
    if(k==="none")return Promise.resolve({});if(baked[k])return baked[k];for(const q in baked)if(!(/^(ball|last)$/.test(k)&&/^(ball|last)$/.test(q)))delete baked[q];
    const here=()=>bakeTune(k,SR,small?1:2,()=>new Promise(r=>setTimeout(r,12)));
    return baked[k]=new Promise((ok,ng)=>{let w,u;const end=()=>{w?.terminate();u&&URL.revokeObjectURL(u)};try{u=URL.createObjectURL(new Blob(["const f="+bakeTune.toString()+";onmessage=async e=>{const r=await f(...e.data);postMessage(r,Object.values(r).map(x=>x.buffer))}"],{type:"text/javascript"}));w=new Worker(u);w.onmessage=e=>{end();ok(e.data)};w.onerror=e=>{e.preventDefault?.();end();here().then(ok,ng)};w.postMessage([k,SR,small?1:2,null])}catch(e){end();here().then(ok,ng)}});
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
  const want0=()=>{try{return JSON.parse(localStorage.getItem("jr3-sound"))!==false}catch(e){return true}};

  function start(){
    if(!ctx)init();on=true;ctx.resume();
    out.gain.setTargetAtTime(.8,ctx.currentTime,.8);place(where);
    out.gain.cancelScheduledValues(0);out.gain.setTargetAtTime(.8,ctx.currentTime,.4);clearTimeout(stopT);if(!halt)cue(.4);
    clearTimeout(roomTimer);roomLoop();clearTimeout(moanT);moanLoop();clearTimeout(backTimer);backTimer=setTimeout(()=>{if(on){backEvent();backLoop()}},9000+R()*6000);
  }
  /* 止めるとき：蓄音機ならぜんまいが切れるように、音程が落ちながら止まる */
  let stopT=null;
  function stop(){on=false;if(!ctx)return;const t=ctx.currentTime;if(isGram()&&!halt){slow();out.gain.setTargetAtTime(0,t+.95,.16)}else{turn++;pos=where_();out.gain.setTargetAtTime(0,t,.3);lift(t+1.6)}clearTimeout(roomTimer);clearTimeout(backTimer);clearTimeout(moanT);stopT=setTimeout(()=>{if(!on)ctx.suspend()},2600)}
  /* ぜんまい：切れると、音が沈みながら止まる。巻くと針を下ろし直し、つづきから流れる */
  let halt=false;function wound(v){if(halt===!v)return;halt=!v;if(!ctx||!on)return;halt?slow():cue(.3)}
  return {start,stop,wound,get on(){return on},play,arrive,place,burn,setVol,vol,setTune,ready,hush(h){if(ctx&&on)h?ctx.suspend():ctx.resume()}};
})();
