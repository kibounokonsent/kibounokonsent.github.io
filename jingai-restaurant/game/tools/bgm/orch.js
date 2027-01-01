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
        const sing=(L,by,vol,main)=>{let x=0;for(let i=0;i<L.length;i+=2){const m=L[i],l=L[i+1];if(m){const b=Math.min(n-1,x/3|0),y=m+tr,t=at(x)+R()*.01,D=at(Math.min(n*3,x+l))-at(x)+(x+l>n*3?.2:0),V_=Array.isArray(by)?by[b]:by,v=vol*gz(b)*(x%3===0?1.05:1),fr=main?pm:pk,lp=fr&&Math.abs(y-fr)>=5&&D>.3?fr:0;/*NOTE2*/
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
        sing(z.mm||flat(z.m),z.by,1,true);if(z.k)sing(flat(z.k),z.kk||"c",(z.kv||1)*.8,false);/*SECT2*/T=B[n];await rest(400000)}
      const N=Math.round(T*sr),o=buf.slice(0,N);for(let i=N;i<buf.length&&i<2*N;i++)o[i-N]+=buf[i];if(P.air){biq("pk",2300,.55,P.air)(o);biq("pk",4600,.6,P.air*.7)(o)}return hall(o,N,P.vol);
    }
    if(PIECES[tune])return orch(PIECES[tune]);
