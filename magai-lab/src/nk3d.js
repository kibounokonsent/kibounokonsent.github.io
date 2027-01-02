/* ═════════════════════════ なにか in 3D ═════════════════════════
   The bodies are cylinders: each drawing is thinned to its centre lines, and a tube of the
   drawing's own width is swept along every line. The colours are read off the original art
   along the tube, so the gradients stay. A black dot marks the open end of a tube: it is
   built as a hollow, recessed mouth at one end only.                                        */
const NKG=new Map();
/* growing one takes a few tenths of a second, so it is done a few milliseconds at a time and never holds up a frame. What a room is
   waiting for goes first; the rest are grown ahead, quietly, so they are usually ready before they are met */
const NKJ={q:[],on:false};
function nkGeo(key,ahead){let e=NKG.get(key);if(e){if(!ahead)e.want=1;return e.p}
  e={key,want:ahead?0:1};NKG.set(key,e);
  e.p=artTex(key).then(tex=>new Promise(res=>{e.res=res;const c=tex.image;if(!NKDEF[key]){e.it=(function*(){return nkBuild(key,c)})();NKJ.q.push(e);nkRun();return}
    const px=c.getContext('2d').getImageData(0,0,c.width,c.height).data,A=[key,NKDEF[key],ART[key].v,c.width,c.height,px];
    e.local=()=>{if(e.it||e.fin)return;e.it=(function*(){return nkFin(yield*nkMake(...A))})();NKJ.q.push(e);nkRun()};if(!nkSend(e,A))e.local()}));return e.p}
/* away from the picture: a second thread does the growing where there is one. If it cannot be had, they are grown here in small pieces as before */
const NKW={w:null,bad:false,m:new Map()};
function nkWorker(){if(NKW.w||NKW.bad)return NKW.w;try{
    const src='const F='+nkMake.toString()+';onmessage=e=>{const a=e.data;let v=null;try{const it=F.apply(null,a);let r;do r=it.next();while(!r.done);v=r.value}catch(x){v=null}postMessage({key:a[0],v},v?[v.P.buffer,v.N.buffer,v.C.buffer,v.W.buffer,v.I.buffer]:[])}';
    const w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));w.onmessage=d=>{const e=NKW.m.get(d.data.key);if(!e)return;NKW.m.delete(d.data.key);if(e.fin||e.it)return;if(!d.data.v){e.local();return}nkEnd(e,nkFin(d.data.v))};
    w.onerror=x=>{x.preventDefault&&x.preventDefault();NKW.bad=true;NKW.w=null;const L=[...NKW.m.values()];NKW.m.clear();L.forEach(e=>e.local())};NKW.w=w}catch(x){NKW.bad=true}return NKW.w}
function nkSend(e,A){const w=nkWorker();if(!w)return false;try{NKW.m.set(e.key,e);w.postMessage(A);return true}catch(x){NKW.m.delete(e.key);NKW.bad=true;return false}}
function nkStep(e,until){try{for(;;){const r=e.it.next();if(r.done){nkEnd(e,r.value);return true}if(performance.now()>until)return false}}catch(x){console.warn('nk3d',e.key,x);nkEnd(e,null);return true}}
function nkEnd(e,v){if(e.fin)return;e.fin=1;const i=NKJ.q.indexOf(e);if(i>=0)NKJ.q.splice(i,1);e.it=null;if(v)ATC.delete(e.key);/* the drawing has been read; it need not be kept */e.res(v)}
function nkRun(){if(NKJ.on)return;NKJ.on=true;let t0=performance.now();const go=()=>{const e=NKJ.q.find(q=>q.want)||NKJ.q[0];if(!e){NKJ.on=false;return}
    /* where a picture takes long anyway, a longer turn is not noticed */const t=performance.now(),b=Math.min(45,Math.max(11,(t-t0)*.7));nkStep(e,t+(e.want?b:4));t0=performance.now();setTimeout(go,e.want?0:24)};setTimeout(go,0)}
/* something is about to bite: whatever is still missing is finished at once */
function nkRush(key){const e=NKG.get(key);if(!e||e.fin)return;if(NKW.m.has(key)){const t=performance.now();e.rushT=e.rushT||t;if(t-e.rushT<700)return}if(e.local)e.local();if(e.it)nkStep(e,Infinity)}
/* two or three slow things are also made while the title is up, one at a time */
function warmUp(){const W=[()=>photoTex(),()=>charGeo(0),()=>charGeo(1),()=>charGeo(2)];const go=()=>{if(S||!W.length)return;try{W.shift()()}catch(x){console.warn('warm',x)}setTimeout(go,900)};setTimeout(go,2500)}
/* grow the rest in the background, the ones that attack first */
function nkAhead(){const K=[...new Set(['mini',...Object.keys(NKDEF).filter(k=>/^n\d/.test(k)&&ART[k]),'tendril'])].filter(k=>ART[k]);let i=0;const go=()=>{if(i>=K.length)return;if(NKJ.q.length||NKW.m.size||document.hidden){setTimeout(go,400);return}nkGeo(K[i++],true);setTimeout(go,250)};setTimeout(go,1500)}
function nkBuild(key,src){const[vx,vy,vw,vh]=ART[key].v,CW=src.width,CH=src.height,ww=CW-8,hh=CH-8;
  const px=src.getContext('2d').getImageData(0,0,CW,CH).data;
  const st=Math.max(1,Math.ceil(CH/170)),GW=Math.ceil(CW/st),GH=Math.ceil(CH/st),G=GW*GH;
  const at=(x,y)=>{x=Math.max(0,Math.min(CW-1,x|0));y=Math.max(0,Math.min(CH-1,y|0));const i=(y*CW+x)*4;return[px[i],px[i+1],px[i+2],px[i+3]]};
  const mask=new Uint8Array(G),dark=new Uint8Array(G);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const c=at(i*st+st/2,j*st+st/2);if(c[3]>110){mask[j*GW+i]=1;if(c[0]<40&&c[1]<40&&c[2]<40&&c[3]>200)dark[j*GW+i]=1}}
  /* distance to the outside (grid units) */
  const D=new Float32Array(G);for(let i=0;i<G;i++)D[i]=mask[i]?1e6:0;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const q=j*GW+i;if(!D[q])continue;let v=D[q];v=Math.min(v,i?D[q-1]+1:1,j?D[q-GW]+1:1,(i&&j)?D[q-GW-1]+1.414:1.414,(j&&i<GW-1)?D[q-GW+1]+1.414:1.414);D[q]=v}
  for(let j=GH-1;j>=0;j--)for(let i=GW-1;i>=0;i--){const q=j*GW+i;if(!D[q])continue;let v=D[q];v=Math.min(v,i<GW-1?D[q+1]+1:1,j<GH-1?D[q+GW]+1:1,(i<GW-1&&j<GH-1)?D[q+GW+1]+1.414:1.414,(j<GH-1&&i)?D[q+GW-1]+1.414:1.414);D[q]=v}
  /* eyes: round dark blobs */
  const eyes=[];{const seen=new Uint8Array(G);for(let q=0;q<G;q++){if(!dark[q]||seen[q])continue;const stack=[q],cells=[];seen[q]=1;while(stack.length){const c=stack.pop();cells.push(c);const ci=c%GW,cj=(c/GW)|0;
      for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=GW||nj>=GH)continue;const n=nj*GW+ni;if(dark[n]&&!seen[n]){seen[n]=1;stack.push(n)}}}
    if(cells.length<6)continue;let sx=0,sy=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;cells.forEach(c=>{const ci=c%GW,cj=(c/GW)|0;sx+=ci;sy+=cj;x0=Math.min(x0,ci);x1=Math.max(x1,ci);y0=Math.min(y0,cj);y1=Math.max(y1,cj)});
    const bw=x1-x0+1,bh=y1-y0+1,fill=cells.length/(bw*bh);if(bw/bh>1.6||bh/bw>1.6||fill<.55)continue;eyes.push({x:sx/cells.length,y:sy/cells.length,r:Math.sqrt(cells.length/Math.PI),used:0})}}
  /* Zhang–Suen thinning */
  const S=mask.slice();const N=(i,j)=>(i<0||j<0||i>=GW||j>=GH)?0:S[j*GW+i];let changed=true;
  while(changed){changed=false;for(const pass of[0,1]){const del=[];for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){if(!S[j*GW+i])continue;
      const p2=N(i,j-1),p3=N(i+1,j-1),p4=N(i+1,j),p5=N(i+1,j+1),p6=N(i,j+1),p7=N(i-1,j+1),p8=N(i-1,j),p9=N(i-1,j-1);const B=p2+p3+p4+p5+p6+p7+p8+p9;if(B<2||B>6)continue;
      const seq=[p2,p3,p4,p5,p6,p7,p8,p9,p2];let A=0;for(let k=0;k<8;k++)if(!seq[k]&&seq[k+1])A++;if(A!==1)continue;
      if(pass===0?(p2*p4*p6||p4*p6*p8):(p2*p4*p8||p2*p6*p8))continue;del.push(j*GW+i)}if(del.length){changed=true;del.forEach(q=>S[q]=0)}}}
  /* remove staircase corners so the skeleton is one pixel thin in the 8-connected sense */
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){if(!S[j*GW+i])continue;const n=N(i,j-1),e=N(i+1,j),so=N(i,j+1),w=N(i-1,j);
    if((n&&e&&!so&&!w)||(e&&so&&!n&&!w)||(so&&w&&!n&&!e)||(w&&n&&!so&&!e))S[j*GW+i]=0}
  /* trace the skeleton into branches */
  const nb=q=>{const i=q%GW,j=(q/GW)|0,out=[];for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=GW||jj>=GH)continue;const n=jj*GW+ii;if(S[n])out.push(n)}return out};
  const deg=new Uint8Array(G);for(let q=0;q<G;q++)if(S[q])deg[q]=nb(q).length;
  const isNode=q=>deg[q]!==2;const used=new Set(),branches=[];const ek=(a,b)=>a<b?a+'_'+b:b+'_'+a;
  const walk=(a,b)=>{const path=[a,b];used.add(ek(a,b));let prev=a,cur=b;while(!isNode(cur)){const nx=nb(cur).filter(n=>n!==prev&&!used.has(ek(cur,n)));if(!nx.length)break;const n=nx[0];used.add(ek(cur,n));path.push(n);prev=cur;cur=n;if(path.length>4000)break}return path};
  for(let q=0;q<G;q++)if(S[q]&&isNode(q))for(const n of nb(q))if(!used.has(ek(q,n)))branches.push(walk(q,n));
  for(let q=0;q<G;q++)if(S[q]&&deg[q]===2)for(const n of nb(q))if(!used.has(ek(q,n)))branches.push(walk(q,n));/* pure loops */
  /* prune short spurs */
  const ends=q=>deg[q]===1;const R=q=>D[q];
  let br=branches.filter(b=>b.length>=2);
  /* repeatedly drop short side twigs (they are only bumps in the outline), joining what remains */
  const joinAll=()=>{for(let guard=0;guard<300;guard++){const cnt=new Map();br.forEach((b,k)=>{[b[0],b[b.length-1]].forEach(q=>{if(!cnt.has(q))cnt.set(q,[]);cnt.get(q).push(k)})});
    let joined=false;for(const[q,ks]of cnt){if(ks.length!==2||ks[0]===ks[1])continue;let A=br[ks[0]],Bb=br[ks[1]];if(A[A.length-1]!==q)A=A.slice().reverse();if(Bb[0]!==q)Bb=Bb.slice().reverse();
      const nb2=A.concat(Bb.slice(1));br=br.filter((_,k)=>k!==ks[0]&&k!==ks[1]);br.push(nb2);joined=true;break}if(!joined)break}};
  for(let pass=0;pass<4&&br.length>1;pass++){const cnt=new Map();br.forEach(b=>[b[0],b[b.length-1]].forEach(q=>cnt.set(q,(cnt.get(q)||0)+1)));
    const keep=br.filter(b=>{const ea=cnt.get(b[0])===1,eb=cnt.get(b[b.length-1])===1;if(ea&&eb)return true;if(!ea&&!eb)return true;const root=ea?b[b.length-1]:b[0];return b.length>R(root)*3.2});
    if(keep.length===br.length)break;br=keep.length?keep:[br.sort((a,b)=>b.length-a.length)[0]];joinAll()}
  if(!br.length){let best=0,bq=0;for(let q=0;q<G;q++)if(D[q]>best){best=D[q];bq=q}br=[[bq]]}
  /* join branches through nodes left with exactly two branches, so a body is one continuous tube */
  for(let guard=0;guard<200;guard++){const cnt=new Map();br.forEach((b,k)=>{[b[0],b[b.length-1]].forEach(q=>{if(!cnt.has(q))cnt.set(q,[]);cnt.get(q).push(k)})});
    let joined=false;for(const[q,ks]of cnt){if(ks.length!==2||ks[0]===ks[1])continue;let A=br[ks[0]],Bb=br[ks[1]];if(A[A.length-1]!==q)A=A.slice().reverse();if(Bb[0]!==q)Bb=Bb.slice().reverse();
      const nb2=A.concat(Bb.slice(1));br=br.filter((_,k)=>k!==ks[0]&&k!==ks[1]);br.push(nb2);joined=true;break}if(!joined)break}
  const tipNode=q=>{let n=0;br.forEach(b=>{if(b[0]===q)n++;if(b[b.length-1]===q)n++});return n<=1};
  /* geometry: plain cylinders with round ends, swept along smoothed centre lines */
  const P=[],Cc=[],I=[],EP=[],EI=[];const SEG=30;
  const X=x=>vx+(x*st-4+st/2)/ww*vw,Y=y=>vy+(y*st-4+st/2)/hh*vh,U=v=>v*st/hh*vh;
  const colAt=(i,j)=>{const c=at(i*st+st/2,j*st+st/2);return[c[0]/255,c[1]/255,c[2]/255]};
  const nearEye=(i,j)=>eyes.find(e=>Math.hypot(e.x-i,e.y-j)<e.r+1.2);
  const vert=(x,y,z,c)=>{P.push(x,y,z);Cc.push(c[0],c[1],c[2]);return P.length/3-1};
  const lin=c=>c.map(v=>Math.pow(v,2.2));
  function cap(i,j,ti,tj,r,c,s){/* a hemisphere closing the tube, pointing along s·t */const base=P.length/3,la=10,n=[-tj,ti];
    for(let a=0;a<=la;a++){const th=a/la*Math.PI/2;for(let k=0;k<=SEG;k++){const ph=k/SEG*Math.PI*2,cr=Math.cos(th)*r,ax=Math.sin(th)*r*s;vert(X(i+n[0]*Math.cos(ph)*cr+ti*ax),Y(j+n[1]*Math.cos(ph)*cr+tj*ax),U(Math.sin(ph)*cr),c)}}
    for(let a=0;a<la;a++)for(let k=0;k<SEG;k++){const p0=base+a*(SEG+1)+k,p1=p0+SEG+1;I.push(p0,p1,p0+1,p1,p1+1,p0+1)}}
  const lines=[];
  for(const b of br){
    let pts=b.map(q=>[q%GW,(q/GW)|0,D[q]]);
    /* heavy smoothing (keeps the ends fixed), then resample by arc length */
    const core=pts.slice(Math.floor(pts.length*.2),Math.max(Math.floor(pts.length*.2)+1,Math.ceil(pts.length*.8)));const rs=core.map(p=>p[2]).sort((a,b)=>a-b);const med=Math.max(.9,rs[Math.floor(rs.length*.5)]);
    for(let it=0;it<8+Math.round(med*2);it++)pts=pts.map((p,k)=>k===0||k===pts.length-1?p:[(pts[k-1][0]+2*p[0]+pts[k+1][0])/4,(pts[k-1][1]+2*p[1]+pts[k+1][1])/4,p[2]]);
    const out=[pts[0]];let acc=0;for(let k=1;k<pts.length;k++){acc+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);if(acc>=.7||k===pts.length-1){out.push(pts[k]);acc=0}}
    /* radius: the branch's own width, smoothed hard; only a gentle taper is allowed */
    /* thick tubes need a calmer path, or the rings pinch in the bends */
    {const w=Math.max(2,Math.round(med*1.2));for(let it=0;it<3;it++){const o2=out.map((p,k)=>{if(k===0||k===out.length-1)return p;let sx=0,sy=0,n=0;for(let d=-w;d<=w;d++){const q=out[Math.max(0,Math.min(out.length-1,k+d))];const wt=1-Math.abs(d)/(w+1);sx+=q[0]*wt;sy+=q[1]*wt;n+=wt}return[sx/n,sy/n,p[2]]});out.splice(0,out.length,...o2)}}
    /* one constant radius per tube; a leg that thins out tapers smoothly toward its tip only */
    const tipA=out[0][2]<med*.55,tipB=out[out.length-1][2]<med*.55,nO=out.length;
    const rad=out.map((p,k)=>{const t=nO>1?k/(nO-1):0;let f=1;if(tipA&&t<.45)f=Math.min(f,.35+.65*Math.sin(t/.45*Math.PI/2));if(tipB&&t>.55)f=Math.min(f,.35+.65*Math.sin((1-t)/.45*Math.PI/2));return med*f});
    let lastC=null;const rings=out.map((p,k)=>{const[i,j]=p;let c=colAt(i,j);if(nearEye(i,j))c=lastC||[.9,.9,.9];else lastC=c;
      const a=out[Math.max(0,k-3)],z=out[Math.min(out.length-1,k+3)];let ti=z[0]-a[0],tj=z[1]-a[1];const tl=Math.hypot(ti,tj)||1;return{i,j,r:rad[k],c,ti:ti/tl,tj:tj/tl}});
    /* smooth the colours along the tube too */
    for(let it=0;it<24;it++)rings.forEach((R0,k)=>{const A=rings[Math.max(0,k-1)].c,Bc=rings[Math.min(rings.length-1,k+1)].c;R0.c=R0.c.map((v,m)=>(A[m]+2*v+Bc[m])/4)});
    rings.forEach(R0=>R0.cl=lin(R0.c));
    let prev=null;for(const R0 of rings){const n=[-R0.tj,R0.ti],cur=[];for(let k=0;k<=SEG;k++){const a=k/SEG*Math.PI*2;cur.push(vert(X(R0.i+n[0]*Math.cos(a)*R0.r),Y(R0.j+n[1]*Math.cos(a)*R0.r),U(Math.sin(a)*R0.r),R0.cl))}
      if(prev)for(let k=0;k<SEG;k++)I.push(prev[k],cur[k],prev[k+1],cur[k],cur[k+1],prev[k+1]);prev=cur}
    const f=rings[0],l=rings[rings.length-1];if(rings.length>1){if(tipNode(b[0]))cap(f.i,f.j,f.ti,f.tj,f.r,f.cl,-1);else cap(f.i,f.j,f.ti,f.tj,f.r*.97,f.cl,-1);if(tipNode(b[b.length-1]))cap(l.i,l.j,l.ti,l.tj,l.r,l.cl,1);else cap(l.i,l.j,l.ti,l.tj,l.r*.97,l.cl,1)}else cap(f.i,f.j,0,1,f.r,f.cl,1),cap(f.i,f.j,0,1,f.r,f.cl,-1);
    lines.push(rings)}
  /* eyes: a black disc lying on the FRONT of the tube, sunk a hair into the surface */
  const allR=[];lines.forEach(rg=>rg.forEach((R0,k)=>allR.push(Object.assign({end:k===0?-1:k===rg.length-1?1:0},R0))));
  const surfZ=(x,y)=>{let m=0;for(const R0 of allR){const dx=x-R0.i,dy=y-R0.j;if(Math.abs(dx)>R0.r+2||Math.abs(dy)>R0.r+2)continue;const along=dx*R0.ti+dy*R0.tj,l=-dx*R0.tj+dy*R0.ti;const o=R0.end?along*R0.end:0;
    if(!R0.end&&Math.abs(along)>1.2)continue;const z=Math.sqrt(Math.max(0,R0.r*R0.r-l*l-(o>0?o*o:0)));if(z>m)m=z}return m};
  /* the black parts are pits — mouths sunk into the front of the body, dark at the bottom */
  const vx0=v=>(v-vx)/vw*ww/st+(4-st/2)/st,vy0=v=>(v-vy)/vh*hh/st+(4-st/2)/st;/* svg → grid */
  for(const e of eyes){let best=null,bd=1e9;for(const R0 of allR){const d=Math.hypot(R0.i-e.x,R0.j-e.y);if(d<bd){bd=d;best=R0}}if(!best)continue;
    let ex=e.x,ey=e.y;if(bd>best.r*.45){const k=best.r*.45/bd;ex=best.i+(e.x-best.i)*k;ey=best.j+(e.y-best.j)*k}
    const re=Math.min(e.r,best.r*.9)*1.05,depth=best.r*.75,ez=surfZ(ex,ey);
    for(let v=0;v<P.length/3;v++){const gx=vx0(P[v*3]),gy=vy0(P[v*3+1]),gz=P[v*3+2]/vh*hh/st;if(gz<ez*.25)continue;const d=Math.hypot(gx-ex,gy-ey);if(d>=re)continue;
      const k=1-(d/re)*(d/re),sk=k*k*(3-2*k);P[v*3+2]-=U(depth*sk);const dk=Math.min(1,sk*2.6);for(let m=0;m<3;m++)Cc[v*3+m]*=(1-dk)}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));geo.setIndex(I);geo.computeVertexNormals();
  let eg=null;if(EI.length){eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(EP,3));eg.setIndex(EI);eg.computeVertexNormals()}
  return{geo,eg}}

/* builds a form from its hand-written description (nkdef.js) as ONE skin. Every tube and lump is a distance in a field; where two
   meet they flow into each other, so there is no seam, no joint, nothing stuck on. The skin is then drawn over the whole */
/* (it uses nothing from outside itself, so that it can also be run in a worker: see nkWorker) */
function*nkMake(key,def,vb,CW,CH,px){const[vx,vy,vw,vh]=vb,ww=CW-8,hh=CH-8,MO=def.mouths||[];
  const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
  class V{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}clone(){return new V(this.x,this.y,this.z)}sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this}dot(v){return this.x*v.x+this.y*v.y+this.z*v.z}multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this}addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this}normalize(){return this.multiplyScalar(1/(Math.hypot(this.x,this.y,this.z)||1))}crossVectors(a,b){const x=a.y*b.z-a.z*b.y,y=a.z*b.x-a.x*b.z,z=a.x*b.y-a.y*b.x;this.x=x;this.y=y;this.z=z;return this}}
  const inMouth=(x,y)=>MO.some(m=>Math.hypot(x-m[0],y-m[1])<m[2]*1.45);
  const samp=(x,y)=>{if(inMouth(x,y))return null;const X=Math.round((x-vx)/vw*ww+4),Y=Math.round((y-vy)/vh*hh+4);if(X<0||Y<0||X>=CW||Y>=CH)return null;const i=(Y*CW+X)*4;if(px[i+3]<200)return null;return px[i]/255};
  const lin=v=>Math.pow(v,2.2);
  const cell=(def.cell||Math.max(1.05,Math.max(vw,vh)/118))*1.18,thin=cell*1.3,K0=def.k||9;
  /* tubes: a smooth curve through the points, cut into short cones */
  const parts=[],wires=[];
  def.parts.forEach((pt,pi)=>{
    if(pt.t==='O'){const c=pt.c,r=pt.r,a=pt.a||0,c0=samp(c[0],c[1]);
      parts.push({o:1,c,r,ca:Math.cos(a),sa:Math.sin(a),k:pt.kk??K0,g:pt.col!=null?()=>pt.col:pt.k?()=>.03:pt.rad?(x,y,z)=>pt.rad[0]+(pt.rad[1]-pt.rad[0])*Math.min(1,Math.hypot((x-c[0])/r[0],(z-c[2])/r[2])):(x,y)=>samp(c[0]+(x-c[0])*.8,c[1]+(y-c[1])*.8)??samp(c[0]+(x-c[0])*.45,c[1]+(y-c[1])*.45)??c0??.75});return}
    const cp=pt.p,n=cp.length,loop=!!pt.loop,S=[],g=i=>loop?cp[(i+n)%n]:cp[Math.max(0,Math.min(n-1,i))];
    for(let i=0;i<(loop?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),L=Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2]),N=Math.max(2,Math.ceil(L/Math.max(1.6,Math.min(b[3],c[3])*.42)));
      for(let q=0;q<N;q++){const t=q/N,t2=t*t,t3=t2*t,f=m=>.5*((2*b[m])+(-a[m]+c[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t2+(-a[m]+3*b[m]-3*c[m]+d[m])*t3);S.push([f(0),f(1),f(2),Math.max(.15,b[3]+(c[3]-b[3])*(t2*(3-2*t))),b[4]!=null?b[4]+(c[4]-b[4])*t:null])}}
    S.push(loop?S[0].slice():cp[n-1].slice());const m=S.length;
    let cs=S.map((s,i)=>s[4]!=null?s[4]:pt.k?.03:pt.fade?pt.fade[0]+(pt.fade[1]-pt.fade[0])*i/(m-1):samp(s[0],s[1])),last=cs.find(c=>c!=null)??.85;cs=cs.map(c=>c!=null?(last=c):last);
    /* a mouth hides the colour under it: carry on from the skin beside it */
    for(let i=m-2;i>=0;i--)if(S[i][4]==null&&!pt.k&&!pt.fade&&samp(S[i][0],S[i][1])==null)cs[i]=cs[i+1];
    for(let it=0;it<6;it++)cs=cs.map((c,i)=>(cs[Math.max(0,i-1)]+2*c+cs[Math.min(m-1,i+1)])/4);
    const arc=[0];for(let i=1;i<m;i++)arc.push(arc[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1],S[i][2]-S[i-1][2]));
    if(pt.w){wires.push({S,cs,arc,pt});return}
    /* what is too fine for the field — the point of a thorn, a hair-thin leg — is drawn by itself, starting inside the skin */
    let e=m;while(e>0&&S[e-1][3]<thin)e--;if(e<m){const b=Math.max(0,e-5);wires.push({S:S.slice(b).map((q,i)=>i<5?[q[0],q[1],q[2],q[3]*(1+.06*Math.min(1,i/3)),q[4]]:[q[0],q[1],q[2],q[3]*(1+.06*Math.max(0,1-(i-5)/6)),q[4]]),cs:cs.slice(b),arc:arc.slice(b),pt})}
    if(e>=2)parts.push({S:S.slice(0,e),cs,arc,k:pt.kk??Math.min(K0,Math.max(...S.map(s=>s[3]))*.9),pi})});
  /* one distance: to a part, and where along it */
  const HIT={i:0,t:0};
  const dTube=(p,x,y,z)=>{let m=1e9;const S=p.S;for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],l=ex*ex+ey*ey+ez*ez||1;let t=((x-a[0])*ex+(y-a[1])*ey+(z-a[2])*ez)/l;t=t<0?0:t>1?1:t;const X=x-a[0]-ex*t,Y=y-a[1]-ey*t,Z=z-a[2]-ez*t,d=Math.sqrt(X*X+Y*Y+Z*Z)-a[3]-(b[3]-a[3])*t;if(d<m){m=d;HIT.i=i;HIT.t=t}}return m};
  const dBall=(p,x,y,z)=>{const X=x-p.c[0],Y=y-p.c[1],Z=z-p.c[2],u=X*p.ca+Y*p.sa,v=-X*p.sa+Y*p.ca,[a,b,c]=p.r,k0=Math.hypot(u/a,v/b,Z/c),k1=Math.hypot(u/a/a,v/b/b,Z/c/c);return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1};
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of parts){const L=p.o?[[...p.c,Math.max(...p.r)]]:p.S;p.lo=[1e9,1e9,1e9];p.hi=[-1e9,-1e9,-1e9];for(const s of L)for(let a=0;a<3;a++){const r=p.o?(p.sa?Math.max(p.r[0],p.r[1]):p.r[a]):s[3];p.lo[a]=Math.min(p.lo[a],s[a]-Math.max(r,p.o&&a===2?p.r[2]:0));p.hi[a]=Math.max(p.hi[a],s[a]+Math.max(r,p.o&&a===2?p.r[2]:0))}for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p.lo[a]);hi[a]=Math.max(hi[a],p.hi[a])}}
  const BAND=def.band||8,NN=[0,1,2].map(a=>Math.ceil((hi[a]-lo[a])/cell)+7),[nx,ny,nz]=NN;lo=lo.map(v=>v-3*cell);const F=new Float32Array(nx*ny*nz).fill(50),id=(i,j,k)=>i+nx*(j+ny*k);
  /* each part is written only into the cells round it, a short run of cones at a time */
  const T=new Float32Array(F.length).fill(50);
  for(const p of parts){const pad=BAND+p.k*.6,runs=p.o?[null]:Array.from({length:Math.ceil((p.S.length-1)/4)},(_,q)=>p.S.slice(q*4,q*4+5));const B0=[1e9,1e9,1e9],B1=[-1,-1,-1];
    for(const R of runs){const q=R?{S:R}:p,a=[0,1,2].map(d=>Math.max(0,Math.floor(((R?Math.min(...R.map(s=>s[d]-s[3])):p.lo[d])-pad-lo[d])/cell))),b=[0,1,2].map(d=>Math.min(NN[d]-1,Math.ceil(((R?Math.max(...R.map(s=>s[d]+s[3])):p.hi[d])+pad-lo[d])/cell)));for(let d=0;d<3;d++){B0[d]=Math.min(B0[d],a[d]);B1[d]=Math.max(B1[d],b[d])}
      for(let k=a[2];k<=b[2];k++,yield)for(let j=a[1];j<=b[1];j++)for(let i=a[0];i<=b[0];i++){const x=lo[0]+i*cell,y=lo[1]+j*cell,z=lo[2]+k*cell,v=p.o?dBall(p,x,y,z):dTube(q,x,y,z),c=id(i,j,k);if(v<T[c])T[c]=v}}
    const K=p.k;for(let k=B0[2];k<=B1[2];k++,yield)for(let j=B0[1];j<=B1[1];j++)for(let i=B0[0];i<=B1[0];i++){const c=id(i,j,k),a=F[c],b=T[c];if(b>=50)continue;T[c]=50;const h=Math.max(0,K-Math.abs(a-b))/K;F[c]=Math.min(a,b)-h*h*h*K/6}}
  const at=(x,y,z)=>{let X=(x-lo[0])/cell,Y=(y-lo[1])/cell,Z=(z-lo[2])/cell;if(X<0||Y<0||Z<0||X>=nx-1||Y>=ny-1||Z>=nz-1)return 50;const i=X|0,j=Y|0,k=Z|0;X-=i;Y-=j;Z-=k;const c=id(i,j,k),A=F[c]+(F[c+1]-F[c])*X,B=F[c+nx]+(F[c+nx+1]-F[c+nx])*X,q=c+nx*ny,C=F[q]+(F[q+1]-F[q])*X,D=F[q+nx]+(F[q+nx+1]-F[q+nx])*X,E=A+(B-A)*Y;return E+(C+(D-C)*Y-E)*Z};
  /* the skin: one point in every cell the surface passes through */
  const P=[],I=[],ix=new Int32Array(F.length).fill(-1);
  for(let k=0;k<nz-1;k++,yield)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const c=id(i,j,k);let m=0,sx=0,sy=0,sz=0,n=0;const v=[F[c],F[c+1],F[c+nx],F[c+nx+1],F[c+nx*ny],F[c+nx*ny+1],F[c+nx*ny+nx],F[c+nx*ny+nx+1]];for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(m===0||m===255)continue;
    for(let a=0;a<8;a++)for(const d of[1,2,4]){const b=a|d;if(b===a||((m>>a)&1)===((m>>b)&1))continue;const t=v[a]/(v[a]-v[b]);sx+=(a&1)+(d===1?t:0);sy+=((a>>1)&1)+(d===2?t:0);sz+=((a>>2)&1)+(d===4?t:0);n++}
    ix[c]=P.length/3;P.push(lo[0]+(i+sx/n)*cell,lo[1]+(j+sy/n)*cell,lo[2]+(k+sz/n)*cell)}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++,yield)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const c=id(i,j,k),s=F[c]<0;if(s!==F[c+1]<0)quad(ix[c-nx-nx*ny],ix[c-nx*ny],ix[c],ix[c-nx],s);if(s!==F[c+nx]<0)quad(ix[c-1-nx*ny],ix[c-1],ix[c],ix[c-nx*ny],s);if(s!==F[c+nx*ny]<0)quad(ix[c-1-nx],ix[c-nx],ix[c],ix[c-1],s)}
  let nv=P.length/3;const N=[],C=[],S1=[],WG=[],OW=new Int32Array(nv).fill(-1),AT=new Float32Array(nv);
  for(let v=0;v<nv;v++){if(v%128===0)yield;let x=P[v*3],y=P[v*3+1],z=P[v*3+2];const e=cell*.8;let a=at(x+e,y,z)-at(x-e,y,z),b=at(x,y+e,z)-at(x,y-e,z),c=at(x,y,z+e)-at(x,y,z-e),l=1/(Math.hypot(a,b,c)||1);a*=l;b*=l;c*=l;
    const f=at(x,y,z);if(Math.abs(f)<cell){x-=a*f;y-=b*f;z-=c*f;P[v*3]=x;P[v*3+1]=y;P[v*3+2]=z}N.push(a,b,c);
    /* colour: of every part close by, weighted by how close */
    let wd=1e9;const L=[];for(let q=0;q<parts.length;q++){const p=parts[q],m=p.k+3;if(x<p.lo[0]-m||y<p.lo[1]-m||z<p.lo[2]-m||x>p.hi[0]+m||y>p.hi[1]+m||z>p.hi[2]+m)continue;const d=p.o?dBall(p,x,y,z):dTube(p,x,y,z);L.push([d,p.o?p.g(x,y,z):p.cs[HIT.i]+(p.cs[HIT.i+1]-p.cs[HIT.i])*HIT.t,q,p.o?0:p.arc[HIT.i]+(p.arc[HIT.i+1]-p.arc[HIT.i])*HIT.t]);if(d<wd)wd=d}
    let sw=0,sc=0,ow=-1,ar=0;for(const[d,g,q,s]of L){const w=Math.exp(-(d-wd)/2.6);sw+=w;sc+=w*lin(g);if(d===wd){ow=q;ar=s}}OW[v]=ow;AT[v]=ar;
    /* creases and undersides hold the dark */
    let ao=1;for(const h of[2.2,5.5])ao*=.62+.38*Math.min(1,Math.max(0,at(x+a*h,y+b*h,z+c*h)/h));C.push(sw?sc/sw*ao:.6);S1.push(ar);WG.push(0,0)}
  /* fine legs and thorn points, and (セツ) the small ones half out of the skin */
  const tipsOut=[],nF=I.length;
  for(const{S,cs,arc,pt}of wires){yield;const m=S.length,seg=pt.w?9:7,pos=S.map(s=>new V(s[0],s[1],s[2]));let Nn=null,prev=-1;const L=arc[m-1]-arc[0]||1,ph=hash(key+S[0][0].toFixed(1)+S[0][1].toFixed(1))%628/100;
    const ringAt=(p,t,A,B,r,g,nz,wg,s)=>{const b=P.length/3;for(let q=0;q<=seg;q++){const a=q/seg*Math.PI*2,u=A.clone().multiplyScalar(Math.cos(a)).addScaledVector(B,Math.sin(a)),v=p.clone().addScaledVector(u,r);P.push(v.x,v.y,v.z);const n=u.multiplyScalar(Math.sqrt(1-nz*nz)).addScaledVector(t,nz);N.push(n.x,n.y,n.z);C.push(lin(g));S1.push(s);WG.push(wg,ph)}return b};
    const join=(a,b)=>{for(let q=0;q<seg;q++)I.push(a+q,a+q+1,b+q,b+q,a+q+1,b+q+1)};let t,A,B;
    for(let i=0;i<m;i++){t=pos[Math.min(m-1,i+1)].clone().sub(pos[Math.max(0,i-1)]).normalize();if(!Nn){Nn=new V().crossVectors(t,Math.abs(t.z)<.9?new V(0,0,1):new V(1,0,0)).normalize()}else Nn.addScaledVector(t,-Nn.dot(t)).normalize();A=Nn.clone();B=new V().crossVectors(t,A);const f=(arc[i]-arc[0])/L,b=ringAt(pos[i],t,A,B,S[i][3]*(pt.w?1+.55*Math.pow(1-f,3):1),cs[i],0,pt.w?f*f*S[0][3]:0,arc[i]);if(prev>=0)join(prev,b);prev=b}
    const r=S[m-1][3],g=cs[m-1],wg=pt.w?S[0][3]:0;for(const a of[.45,.85,1.15]){const b=ringAt(pos[m-1].clone().addScaledVector(t,Math.sin(a)*r),t,A,B,Math.cos(a)*r,g,Math.sin(a),wg,arc[m-1]);join(prev,b);prev=b}
    if(pt.w){/* its mouth, or (inside the maw) a white one */const col=pt.inv?1:0;let b=ringAt(pos[m-1].clone().addScaledVector(t,r*.78),t,A,B,r*.62,col,1,wg,0);b=ringAt(pos[m-1].clone().addScaledVector(t,r*1.0),t,A,B,r*.6,col,1,wg,0);const c2=ringAt(pos[m-1].clone().addScaledVector(t,r*(pt.inv?1.1:.96)),t,A,B,.01,col,1,wg,0);join(b,c2);tipsOut.push([pos[m-1].x,pos[m-1].y,pos[m-1].z,r])}}
  const nAll=P.length/3;
  /* mouths: a hole in the front of the body, with a lip round it */
  const MZ=[],RE=new Uint8Array(nv);for(const[mx,my,mr]of MO){let zt=-1e9;for(let v=0;v<nv;v++)if(Math.hypot(P[v*3]-mx,P[v*3+1]-my)<Math.max(cell*1.2,mr*.4)&&P[v*3+2]>zt)zt=P[v*3+2];if(zt<-1e8)continue;MZ.push([mx,my,zt,mr]);
    const re=mr*1.06,dep=mr*(def.deep||.8);for(let v=0;v<nv;v++){const dx=P[v*3]-mx,dy=P[v*3+1]-my,dz=P[v*3+2]-zt;if(dz<-mr*1.1)continue;const d=Math.hypot(dx,dy,dz*.5);if(d<re){const k=1-(d/re)*(d/re),sk=k*k*(3-2*k);P[v*3+2]-=dep*sk}
      const lp=Math.exp(-Math.pow((d-mr*1.14)/(mr*.15),2))*Math.min(1,mr/6);if(lp>.02){P[v*3]+=N[v*3]*lp*mr*.06;P[v*3+1]+=N[v*3+1]*lp*mr*.06;P[v*3+2]+=N[v*3+2]*lp*mr*.09;}if(d<mr*1.6)RE[v]=1}}
  /* round the mouths the skin has been moved: smooth it, and take the light from where it is now */
  yield;if(MZ.length){const S3=new Float32Array(nv*3),K=new Float32Array(nv);for(let it=0;it<2;it++){S3.fill(0);K.fill(0);for(let q=0;q<nF;q+=3)for(let e=0;e<3;e++){const a=I[q+e],b=I[q+(e+1)%3];if(!RE[a])continue;S3[a*3]+=P[b*3];S3[a*3+1]+=P[b*3+1];S3[a*3+2]+=P[b*3+2];K[a]++}for(let v=0;v<nv;v++)if(RE[v]&&K[v]>2)for(let e=0;e<3;e++)P[v*3+e]=P[v*3+e]*.5+S3[v*3+e]/K[v]*.5}
    S3.fill(0);for(let q=0;q<nF;q+=3){const a=I[q],b=I[q+1],c=I[q+2];if(!RE[a]&&!RE[b]&&!RE[c])continue;const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const v of[a,b,c]){S3[v*3]+=x;S3[v*3+1]+=y;S3[v*3+2]+=z}}
    for(let v=0;v<nv;v++)if(RE[v]){const l=1/(Math.hypot(S3[v*3],S3[v*3+1],S3[v*3+2])||1);for(let e=0;e<3;e++)N[v*3+e]=S3[v*3+e]*l}}
  /* and the whole of it is smoothed, the way a stone in a river is: no ridge, no dent, no grain left from how it was made */
  {const A3=new Float32Array(nv*3),A1=new Float32Array(nv),K=new Float32Array(nv);const pass=(src,n,w)=>{const T=n===3?A3:A1;T.fill(0);K.fill(0);for(let q=0;q<nF;q+=3)for(let e=0;e<3;e++){const a=I[q+e],b=I[q+(e+1)%3];for(let d=0;d<n;d++)T[a*n+d]+=src[b*n+d];K[a]++}for(let v=0;v<nv;v++)if(K[v]>2)for(let d=0;d<n;d++)src[v*n+d]+=(T[v*n+d]/K[v]-src[v*n+d])*w};
    for(let i=0;i<4;i++){pass(P,3,.55);yield;pass(P,3,-.57);yield}
    N.fill(0,0,nv*3);for(let q=0;q<nF;q+=3){const a=I[q],b=I[q+1],c=I[q+2],ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],wx=P[c*3]-P[a*3],wy=P[c*3+1]-P[a*3+1],wz=P[c*3+2]-P[a*3+2],x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;for(const v of[a,b,c]){N[v*3]+=x;N[v*3+1]+=y;N[v*3+2]+=z}}
    for(let v=0;v<nv;v++){const l=1/(Math.hypot(N[v*3],N[v*3+1],N[v*3+2])||1);N[v*3]*=l;N[v*3+1]*=l;N[v*3+2]*=l}
    for(let i=0;i<7;i++,yield)pass(N,3,.6);for(let i=0;i<6;i++,yield)pass(C,1,.6)}
  /* necks: from each mouth back along its own tube. The skin is turned by where it lies along that line, so nothing tears */
  const dOther=(x,y,z,own)=>{let m=1e9;parts.forEach((p,q)=>{if(q===own)return;m=Math.min(m,p.o?dBall(p,x,y,z):dTube(p,x,y,z))});return m};
  const necks=[];MZ.forEach(([mx,my,zt,mr],mi)=>{let best=null,bd=1e9;parts.forEach((p,q)=>{if(p.o)return;for(const e of[0,p.S.length-1]){const c=p.S[e],d=Math.hypot(c[0]-mx,c[1]-my);if(d<c[3]*2.2+mr&&d<bd){bd=d;best={p,q,e}}}});
    if(best){const{p,q,e}=best,R=p.S,dir=e===0?1:-1,r0=R[e][3],tot=p.arc[R.length-1],Lm=Math.min(tot*.6,Math.max(r0*4.5,vh*.25)),idx=[];
      for(let j=e;j>=0&&j<R.length;j+=dir){const s=Math.abs(p.arc[j]-p.arc[e]);if(s>Lm)break;if(s>r0*1.2&&dOther(R[j][0],R[j][1],R[j][2],q)<R[j][3]*.75)break;idx.push(j)}if(idx.length<3)return;
      const s=idx.map(j=>Math.abs(p.arc[j]-p.arc[e])),end=s[s.length-1],vi=[],vj=[];for(let v=0;v<nv;v++){if(OW[v]!==q)continue;const a=Math.abs(AT[v]-p.arc[e]);if(a>=end)continue;let j=0;while(j<s.length-2&&s[j+1]<=a)j++;vi.push(v);vj.push(j+Math.max(0,Math.min(.9999,(a-s[j])/(s[j+1]-s[j]||1))))}
      const Ns=[];let n0=null;idx.forEach((j,k)=>{const a=R[idx[Math.max(0,k-1)]],b=R[idx[Math.min(idx.length-1,k+1)]],t=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();if(!n0)n0=new V().crossVectors(t,Math.abs(t.z)<.9?new V(0,0,1):new V(1,0,0)).normalize();else n0.addScaledVector(t,-n0.dot(t)).normalize();Ns.push([n0.x,n0.y,n0.z])});
      necks.push({m:[mx,my,zt],P:idx.map(j=>R[j].slice(0,3)),N:Ns,s:s.map(v=>v/r0),vi:new Int32Array(vi),vj:new Float32Array(vj),maxA:1.35,i:mi});return}
    parts.forEach((p,q)=>{if(!p.o||necks.some(k=>k.i===mi))return;const r=Math.max(...p.r);if(mr>r*.28&&Math.hypot(p.c[0]-mx,p.c[1]-my)<r&&parts.length===1){const vi=[];for(let v=0;v<nv;v++)vi.push(v);necks.push({m:[mx,my,zt],P:[p.c],N:[[1,0,0]],s:[0],vi:new Int32Array(vi),vj:new Float32Array(vi.length),maxA:.9,rigid:1,i:mi})}})});
  yield;const C3=new Float32Array(nAll*3);for(let v=0;v<nAll;v++){C3[v*3]=C[v];C3[v*3+1]=C[v]*.985;C3[v*3+2]=C[v]*.955}
  for(let v=0;v<nAll;v++){const l=1/(Math.hypot(N[v*3],N[v*3+1],N[v*3+2])||1);N[v*3]*=l;N[v*3+1]*=l;N[v*3+2]*=l}
  return{P:new Float32Array(P),N:new Float32Array(N),C:C3,W:new Float32Array(WG),I:nAll>65535?new Uint32Array(I):new Uint16Array(I),mouths:MZ,necks,tips:tipsOut}}
function nkFin(r){if(!r)return null;const geo=new THREE.BufferGeometry(),A=(a,n)=>new THREE.BufferAttribute(a,n);geo.setAttribute('position',A(r.P,3));geo.setAttribute('normal',A(r.N,3));geo.setAttribute('color',A(r.C,3));geo.setAttribute('aW',A(r.W,2));geo.setIndex(A(r.I,1));return{geo,eg:null,mouths:r.mouths,necks:r.necks,tips:r.tips}}
/* keep it inside the room: moved away from a wall it would stand in, and held off by the walls however its neck turns */
function nkWalls(g,hold,geo,lc,h,o){if(!lc||g.parent!==E.sc||h<.6||g.position.y<-10||Math.abs(g.rotation.x)>.1||lc.type==='view')return;const hall=lc.type!=='room',W=(lc.W||2.4)/2-.05,z0=hall?(lc.z1??-40)+.06:.05,z1=hall?(lc.z0??2)-.06:(lc.D||4)+2;
  g.userData.wall.value.set(-W,W,z0,z1);if(!o.top&&g.position.y<.02)g.userData.floor.value=.008;
  g.updateMatrixWorld(true);if(!geo.boundingBox)geo.computeBoundingBox();const b=geo.boundingBox.clone().applyMatrix4(hold.matrixWorld),m=.06,fit=(a,c,lo,hi)=>c-a>hi-lo?(lo+hi)/2-(a+c)/2:a<lo?lo-a:c>hi?hi-c:0;
  g.position.x+=fit(b.min.x,b.max.x,-W+m,W-m);if(!hall)g.position.z+=Math.max(0,z0+m-b.min.z)}
/* drop-in for billboards: the tube body, scaled to height h (standing on the floor, or hanging from the top) */
const NK_T={value:0};const NK_EYE=new THREE.MeshBasicMaterial({color:'#020202',side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function nkSolid(g,mat,key,h,o){const a=ART[key].v,[vx,vy,vw,vh]=a;let s=h/vh;if(o.maxW&&vw*s>o.maxW)s=o.maxW/vw;const sc0=E.sc,lc0=E.loc;
  return nkGeo(key).then(r=>{if(!r)return false;if(E.sc!==sc0)return true;/* you have already left that room */
    const geo=r.geo.clone();const pa=geo.attributes.position,na=geo.attributes.normal;const RP=pa.array.slice(),RN=na.array.slice();if(!geo.attributes.aW){geo.setAttribute('aW',new THREE.BufferAttribute(new Float32Array(pa.count*2),2))}g.userData.tips=r.tips;geo.setAttribute('aRest',new THREE.Float32BufferAttribute(RP.slice(),3));
    pa.setUsage(THREE.DynamicDrawUsage);na.setUsage(THREE.DynamicDrawUsage);
    const pm=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:22,specular:new THREE.Color('#1c1b1a'),emissive:new THREE.Color('#080808'),transparent:mat.transparent,opacity:mat.opacity});g.userData.mat=pm;const MU=(r.mouths||[]).slice(0,40);const uMS={value:1};g.userData.mouthU=uMS;/* the walls it may not pass: x from, to, z from, to, and the floor */const uWb={value:new THREE.Vector4(-1e4,1e4,-1e4,1e4)},uFl={value:-1e4};g.userData.wall=uWb;g.userData.floor=uFl;
    pm.onBeforeCompile=sh=>{sh.uniforms.uMS=uMS;sh.uniforms.uWb=uWb;sh.uniforms.uFl=uFl;sh.uniforms.uT=NK_T;sh.uniforms.uSz={value:vh};sh.uniforms.uM={value:MU.map(m=>new THREE.Vector4(m[0],m[1],m[2],m[3])).concat(Array(40-MU.length).fill(0).map(()=>new THREE.Vector4(0,0,-1e5,0)))};sh.uniforms.uN={value:MU.length};
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aRest;attribute vec2 aW;uniform float uT,uSz,uFl;uniform vec4 uWb;varying vec3 vOP;\nfloat nkSq(float x,float a,float b){const float k=.22;if(x>b-k)x=b-k*exp(-(x-b+k)/k);if(x<a+k)x=a+k*exp((x-a-k)/k);return x;}').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=aRest;\ntransformed+=vec3(sin(uT*1.1+aW.y),cos(uT*.9+aW.y*1.7),0.)*aW.x*.55;').replace('#include <project_vertex>','#include <project_vertex>\nif(uWb.y<9e3){/* soft flesh pressed against a wall gives way; it does not go through */vec4 nw=modelMatrix*vec4(transformed,1.);nw.x=nkSq(nw.x,uWb.x,uWb.y);nw.z=nkSq(nw.z,uWb.z,uWb.w);nw.y=max(nw.y,uFl);mvPosition=viewMatrix*nw;gl_Position=projectionMatrix*mvPosition;}');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;uniform vec4 uM[40];uniform int uN;uniform float uMS,uSz;')
        .replace('#include <color_fragment>','#include <color_fragment>\nfloat nkD=0.;for(int i=0;i<40;i++){if(i>=uN)break;vec4 m=uM[i];if(vOP.z<m.z-m.w*1.9)continue;float d=length(vOP.xy-m.xy);float mw=m.w*uMS;nkD=max(nkD,smoothstep(mw*.97,mw*.8,d)*smoothstep(m.z-m.w*1.9,m.z-m.w*1.3,vOP.z));}diffuseColor.rgb*=1.-nkD;')
        .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')/* never turned by a folded face at the lip */
        /* the glow that lets you find it in the dark follows its shape and its colour, so it never goes flat */
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb*(.25+1.35*max(0.,dot(normal,normalize(vec3(-.35,.75,.6)))));')
        .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\nspecularStrength*=.25+.75*min(1.,diffuseColor.r*1.6);')
        .replace('#include <output_fragment>','{float nv=1.-abs(dot(normalize(vViewPosition),normal));outgoingLight+=diffuseColor.rgb*pow(nv,2.6)*.16*(.4+dot(outgoingLight,vec3(1.)));}\n#include <output_fragment>')
        .replace('#include <dithering_fragment>','gl_FragColor.rgb*=1.-nkD;/* a mouth stays black however it is lit */\n#include <dithering_fragment>')};
    const hold=new THREE.Group();const mesh=new THREE.Mesh(geo,pm);mesh.frustumCulled=false;mesh.layers.set(1);(E.nkm||(E.nkm=[])).push({mesh,pm,g,far:false});/* drawn in the full-resolution pass */hold.add(mesh);g.userData.key=key;
    const cx=vx+vw/2;hold.scale.set(o.flip?-s:s,-s,s);hold.position.set(-cx*(o.flip?-s:s),o.top?vy*s:(vy+vh)*s,0);g.add(hold);nkWalls(g,hold,r.geo,lc0,h,o);
    {const mp=new THREE.Vector3();if(MU.length){MU.forEach(m=>mp.add(new THREE.Vector3(m[0],m[1],m[2])));mp.multiplyScalar(1/MU.length)}else mp.set(cx,vy,0);g.userData.mouthL=()=>{hold.updateMatrix();return mp.clone().applyMatrix4(hold.matrix)}
      /* the widest mouth, nearest the middle: the one that comes at you. Found again on the skin each time, since the neck bends */
      const bm=MU.slice().sort((a,b)=>(b[3]-a[3])||Math.abs(a[0]-cx)-Math.abs(b[0]-cx))[0];const ids=[];
      if(bm){const D=[];for(let i=0;i<RP.length/3;i++){if(RP[i*3+2]<bm[2]-bm[3]*2.2)continue;const d=Math.hypot(RP[i*3]-bm[0],RP[i*3+1]-bm[1]);if(d<bm[3]*1.1)D.push([d,i])}D.sort((a,b)=>a[0]-b[0]);D.slice(0,12).forEach(q=>ids.push(q[1]))}
      g.userData.bite={r:(bm?bm[3]:Math.min(vw,vh)*.16)*s,at:()=>{const v=new THREE.Vector3();if(!ids.length)v.copy(mp);else{for(const i of ids)v.add(new THREE.Vector3(pa.getX(i),pa.getY(i),pa.getZ(i)));v.multiplyScalar(1/ids.length)}hold.updateMatrix();return v.applyMatrix4(hold.matrix)}}}E.dirty=true;E.nkLive=true;
    /* the necks turn the mouths towards you: each ring of the neck is turned a little more than the one below it, so the neck bends
       along its length without changing thickness; a slow wave runs up it while it looks */
    const NK=(r.necks||[]);if(!NK.length||o.still)return true;
    const camL=new THREE.Vector3(),tgt=new THREE.Vector3(),wp=new THREE.Vector3(),Z=new THREE.Vector3(0,0,1),D=new THREE.Vector3(),q=new THREE.Quaternion(),qw=new THREE.Quaternion(),qr=new THREE.Quaternion(),qa=new THREE.Quaternion(),ID=new THREE.Quaternion(),eu=new THREE.Euler(),ax=new THREE.Vector3(),M3=new THREE.Matrix3(),M4=new THREE.Matrix4();
    let init=1;const seed=hash(key)%97;
    E.nkUp.push(dt=>{if(!E.cam||!g.visible)return;g.getWorldPosition(wp);if(wp.distanceTo(E.cam.position)>20)return;hold.updateMatrixWorld();tgt.copy(E.cam.position);hold.worldToLocal(tgt);
      if(init){camL.copy(tgt);init=0}else camL.lerp(tgt,Math.min(1,dt*1.5));const T=E.t,A=pa.array,Nn=na.array;
      for(const nk of NK){const[mx,my,mz]=nk.m,K=nk.P.length-1,fi=nk.i+seed;D.set(camL.x-mx,camL.y-my,camL.z-mz).normalize();q.setFromUnitVectors(Z,D);const ang=2*Math.acos(Math.min(1,Math.abs(q.w)));if(ang>nk.maxA)q.copy(ID).slerp(q,nk.maxA/ang);
        eu.set(Math.sin(T*.8+fi*1.7)*.13,Math.sin(T*.63+fi*2.1)*.17,Math.sin(T*.5+fi)*.06);qw.setFromEuler(eu);q.multiply(qw);
        /* per ring: its turn, and where its centre ends up (worked out from the base upwards) */
        const RM=[],PC=[];for(let j=0;j<=K;j++){const f=K?1-j/K:1,w=nk.rigid?1:f*f*(3-2*f);qr.copy(ID).slerp(q,w);
          if(!nk.rigid&&K){const n=nk.N[j],env=4*w*(1-w);ax.set(n[0],n[1],n[2]);qa.setFromAxisAngle(ax,Math.sin(T*2.1-nk.s[j]*.9+fi)*.2*env);qr.multiply(qa)}
          M4.makeRotationFromQuaternion(qr);RM[j]=new THREE.Matrix3().setFromMatrix4(M4).elements}
        PC[K]=nk.P[K].slice();for(let j=K-1;j>=0;j--){const e=RM[j],a0=nk.P[j],b0=nk.P[j+1],dx=a0[0]-b0[0],dy=a0[1]-b0[1],dz=a0[2]-b0[2];const pb=PC[j+1];
          PC[j]=[pb[0]+e[0]*dx+e[3]*dy+e[6]*dz,pb[1]+e[1]*dx+e[4]*dy+e[7]*dz,pb[2]+e[2]*dx+e[5]*dy+e[8]*dz]}
        if(nk.rigid)PC[0]=nk.P[0].slice();
        const vi=nk.vi,vj=nk.vj;for(let k=0;k<vi.length;k++){const j=vj[k]|0,u=vj[k]-j,i3=vi[k]*3,x=RP[i3],y=RP[i3+1],z=RP[i3+2],nx=RN[i3],ny=RN[i3+1],nz=RN[i3+2];let X=0,Y=0,Z=0,a=0,b=0,c=0;
          for(let h=0;h<2;h++){const w=h?u:1-u;if(w<.001)continue;const jj=Math.min(K,j+h),e=RM[jj],c0=nk.P[jj],c1=PC[jj],dx=x-c0[0],dy=y-c0[1],dz=z-c0[2];X+=w*(c1[0]+e[0]*dx+e[3]*dy+e[6]*dz);Y+=w*(c1[1]+e[1]*dx+e[4]*dy+e[7]*dz);Z+=w*(c1[2]+e[2]*dx+e[5]*dy+e[8]*dz);a+=w*(e[0]*nx+e[3]*ny+e[6]*nz);b+=w*(e[1]*nx+e[4]*ny+e[7]*nz);c+=w*(e[2]*nx+e[5]*ny+e[8]*nz)}
          A[i3]=X;A[i3+1]=Y;A[i3+2]=Z;Nn[i3]=a;Nn[i3+1]=b;Nn[i3+2]=c}}
      pa.needsUpdate=true;na.needsUpdate=true});
    return true})}
