    else if(/^theme/.test(tune)){
      /* 夜をこすごとに、楽器が一つずつ加わる。theme0＝第一夜（ピアノとオルゴールだけ）… theme9＝第十夜、theme10＝物語のあと。番号なしは全部入り */
      const lv=tune==="theme"?9:+tune.slice(5),HAS={v:1,ka:2,str:3,kb:4,bass:5,V:6,run:7,kx:8,top:9,after:10},has=k=>lv>=HAS[k],cast=b=>{let o=b;if(!has("V"))o=o.replace("V","v");if(!has("v"))o=o.replace("v",/p/.test(o)?"":"p");return o};
      let pm=0,pk=0;const mx=(a,u)=>a?a[0]+(a[1]-a[0])*u:0;pre=new Float32Array(Math.ceil(sr*215));
      const put=(t,d,v)=>{for(let j=Math.max(0,Math.round(t*sr)),i=0;i<d.length&&j<pre.length;i++,j++)pre[j]+=d[i]*v};
      const main_=(z,b)=>/ワルツ（ピアノ）/.test(z.name||"")&&b>3;   // 物語のあとは、はじめのワルツにもオルゴールが寄りそう
      for(const z of SCORE){const n=z.c.length,tr=z.tr||0;/*SECT*/
        for(let b=0;b<n;b++){const u=(b+.5)/n,G=mx(z.g,u),last=b===n-1,W=k=>(k==="str"||k==="run")&&!has(k)?0:mx(z.acc[k],u),by=cast(Array.isArray(z.by)?z.by[b]:z.by),sp=60/mx(z.bpm,u),ru=last&&z.rit?z.rit:b%4===3?1.02:1,at=q=>{const u=q/3;return sp*3*(u*(1+(ru-1)*u))},sw=G*(.90+.10*Math.sin(Math.PI*(b%8+.6)/8)),c=CHD[z.c[b]];
          if(c){const lo=c[0]+tr,in_=c[1].map(x=>x+tr),h=R()*.01,P=W("pah"),A=W("arp"),S=W("str"),Q=W("run"),H=W("thin");
            put(T+h,piano(lo,2.6,880),.205*G*Math.min(1,P+A+H*.85));
            if(P>.02){if(has("bass"))put(T+h,pluck(lo),.13*G*P);for(const[q,v]of[[1,.064],[2,.05]])in_.forEach((x,i)=>put(T+at(q)-(q===1?.028:0)+i*.008+R()*.007,piano(x,.7,1500),v*G*P))}
            if(A>.02)[in_[0],in_[1],in_[2],in_[1]+(b%2?12:0),in_[0]+(b%2?12:0)].forEach((x,i)=>put(T+at((i+1)/2)+R()*.012,piano(x,1.8,1350),(i%2?.056:.046)*A));
            if(S>.02)in_.forEach((x,i)=>{if(i||S>.8)put(T,pad(x,at(3)),.66*S*G)});
            if(Q>.02){[0,.5,1,1.5,2,2.5].forEach((q,i)=>put(T+at(q),piano([in_[0]+12,in_[1]+12,in_[2]+12,in_[1]+12,in_[0]+12,in_[2]][i],.9,1900),.036*G*Q));if(b%2===0)put(T,piano(lo-12,3,600),.12*G*Q)}
            if(H>.02){put(T+at(1),piano(in_[1],1.4,1200),.05*G*H);put(T+at(2),piano(in_[2],1.4,1200),.04*G*H)}}
          const run=(m,by,vol,main)=>{let q=0;const L=by.length>1&&!/V/.test(by)?.82:1;for(let i=0;i<m.length;i+=2){const x=m[i],l=m[i+1];if(x){const y=x+tr,t=T+at(q)+R()*.01,D=at(q+l)-at(q),v=vol*L*sw*(q===0?1.05:1),fr=main?pm:pk,leap=fr&&Math.abs(y-fr)>=5?fr:0;
              /*NOTE*/
              if(/p/.test(by))put(t+.01,piano(y,2.6,3000),.175*v);
              if(/v/.test(by))put(t-(leap?.02:0),bow(y,D*.97,{w:TV,lp:2700,n:2,from:leap}),.125*v);
              if(/V/.test(by)){put(t-(leap?.02:0),bow(y,D*.97,{w:TV,lp:2900,n:3,from:leap}),.125*v);put(t,bow(y-12,D*.96,{w:TV,lp:1900,n:2}),.05*v);if(has("top"))put(t+.01,tine(y+12),.045*v)}
              if(/c/.test(by))put(t,bow(y,D*.97,{w:TC,lp:1500,n:2,vib:.0042,from:leap}),.115*v);
              if(/t/.test(by))put(t+.015,tine(y+12),(by==="t"?.17:.085)*v);
              if(main)pm=y;else pk=y}else if(main)pm=0;q+=l}};
          run(z.m[b],by,1,true);if(has("after")&&main_(z,b))run(z.m[b],"t",.5,true);if(z.k&&z.k[b]&&has(z.kv?"kx":z.acc.arp&&z.acc.arp[0]>=1?"kb":"ka"))run(z.k[b],"c",(z.kv||1)*.85,false);T+=at(3);await rest(400000)}}
      for(let i=0;i<pre.length;i++)pre[i]*=.74}
