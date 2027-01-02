/* ═════════════════ 羽野 藍良 (0000), as a man — from the design sheet ═════════════════
   Long straight black hair parted to one side, with a few strands falling forward over the chest and one sticking up on top;
   narrow eyes, a quiet smile. Dark clothes under a white lab coat worn open, navy tie.
   In the game his face is covered by static like everyone else; the preview can show it. */
function hanoMesh(mk=m=>m){const g=new THREE.Group(),P=Math.PI,U=.443-LEGS,UP=.343-LEGS;
  const can=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.encoding=THREE.sRGBEncoding;return t};
  const rn=(()=>{let s=7;return()=>((s=Math.imul(s^s>>>15,2246822519)+0x6d2b79f5|0)>>>0)/4294967296})();
  const add=(geo,mat,x,y,z,r=[0,0,0],s)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(r[0],r[1],r[2]);if(s)m.scale.set(s[0],s[1],s[2]);g.add(m);return m};
  const loft=(R,N,t0=-P,t1=P)=>{const pos=[],idx=[];R.forEach(([y,w,d,dx=0,dz=0])=>{for(let j=0;j<=N;j++){const th=t0+(t1-t0)*j/N;pos.push(Math.sin(th)*w+dx,y,Math.cos(th)*d+dz)}});
    for(let i=0;i<R.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,e=c+1;idx.push(a,b,e,a,e,c)}
    let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo=geo.toNonIndexed();geo.computeVertexNormals();return geo};
  const paint=(geo,hex)=>{const c=new THREE.Color(hex).convertSRGBToLinear(),Q=geo.attributes.position,n=Q.count,col=new Float32Array(n*3),uv=new Float32Array(n*2);
    for(let i=0;i<n;i++){const f=i-i%3,jit=1;col[i*3]=c.r*jit;col[i*3+1]=c.g*jit;col[i*3+2]=c.b*jit;uv[i*2]=(Math.atan2(Q.getX(i),Q.getZ(i))/P+1)*2;uv[i*2+1]=Q.getY(i)*3}
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return geo};
  /* a quiet cotton texture: soft blotches, no streaks (streaks on white read as fur) */const weave=can(16,16,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.fillStyle=`rgba(0,0,0,${(.02+rn()*.04).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,2+(rn()*4|0),2+(rn()*3|0))}});
  const bodyM=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave})),bodyM2=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave,side:THREE.DoubleSide}));
  const COAT='#e2e0d8',SKIN='#e3cfbd',DARK='#24252b',TIE='#1e2b4c',HAIR='#15120f';
  /* the body: white coat over the chest and arms; bare hands; dark trousers. The open front of the coat (dark shirt, tie, collar)
     is a small painted texture laid flat over the chest, so its edges stay clean instead of following the coarse faces */
  const RG=(x,y,z)=>{const ax=Math.abs(x);if(y<.075)return'shoe';if(neckSkin(x,y-UP,z))return'skin';if(ax>.19&&y<.94+UP)return'skin';if(y<1.1+UP&&ax<.19)return y<.99+UP?'pants':'under';/* the coat tails are cloth now and never cut into the legs, so the legs are trousers all the way up */return'coat'};
  const FY0=.82+UP,FY1=1.7+UP;
  const front=can(288,384,(x,w,h)=>{x.scale(3,3);w=96;h=128;x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<50;i++){x.fillStyle=`rgba(0,0,0,${(.015+rn()*.03).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,2+(rn()*6|0),2+(rn()*5|0))}
    const X=v=>(v/.5+.5)*w,Y=y=>(1-(y-FY0)/(FY1-FY0))*h,poly=(c,pts)=>{x.fillStyle=c;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b+UP)):x.moveTo(X(a),Y(b+UP)));x.closePath();x.fill()};
    /* the inside of the open coat: dark shirt from the collar down to the hem (trousers below the belt) */
    poly('#2a2b31',[[-.055,1.64],[.055,1.64],[.05,1.25],[.05,.82],[-.05,.82],[-.05,1.25]]);poly('#1d1e23',[[-.05,1.0],[.05,1.0],[.05,.82],[-.05,.82]]);
    /* shirt collar: two white points either side of the tie knot */
    poly('#ecece8',[[-.058,1.665],[-.004,1.62],[-.03,1.585]]);poly('#ecece8',[[.058,1.665],[.004,1.62],[.03,1.585]]);

    /* lapels: the coat folded back, white with a soft grey shadow along the fold and under the notch */
    for(const sd of[-1,1]){
      x.strokeStyle='rgba(84,80,72,.9)';x.lineWidth=1;x.beginPath();[[sd*.05,1.25],[sd*.05,.82]].forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b+UP)):x.moveTo(X(a),Y(b+UP)));x.stroke();
      }/* the notch */
    poly(SKIN,NECKLINE);x.fillStyle='#fff';x.fillRect(0,h-3,3,3)});/* a clean white corner for everything that is not the front */
  const bodyG=lpBody(bodyPrims({coat:1,arm:.007,lift:U,w:1,neck:.1,male:1}),{key:'hano',color:(x,y,z)=>({shoe:'#17140f',skin:SKIN,pants:'#1a1b20',under:'#2a2b31',coat:COAT})[RG(x,y,z)]}).clone();
  {const Q=bodyG.attributes.position,UVa=bodyG.attributes.uv,N=bodyG.attributes.normal;for(let f=0;f<Q.count;f+=3){const cx=(Q.getX(f)+Q.getX(f+1)+Q.getX(f+2))/3,cy=(Q.getY(f)+Q.getY(f+1)+Q.getY(f+2))/3,cz=(Q.getZ(f)+Q.getZ(f+1)+Q.getZ(f+2))/3;
    const frontFace=RG(cx,cy,cz)==='coat'&&cz>0&&N.getZ(f)>.15&&Math.abs(cx)<.2&&cy>FY0;for(let v=0;v<3;v++){if(frontFace)UVa.setXY(f+v,Q.getX(f+v)/.5+.5,(Q.getY(f+v)-FY0)/(FY1-FY0));else UVa.setXY(f+v,.02,.02)}}UVa.needsUpdate=true}
  const bodyMesh=add(bodyG,mk(new THREE.MeshLambertMaterial({vertexColors:true,map:front})),0,0,0);
  /* the coat below the waist: straight, to the knee, open at the front */
  const SK=[];for(let i=0;i<=6;i++){const k=i/6,y=1.12+UP-k*.64;SK.push([y,.156+k*.085,.13+k*.06,0,-.012])}/* narrower over the hips, seen from the front *//* wide enough at the top to clear the hips (no flicker where they meet) */
  /* trouser hems over the shoes */
  const BPc=bodyPrims({coat:1,arm:.007,lift:U,w:1,neck:.1,male:1});/* the body, to lay the collar, lapels and hair onto */
  for(const sd of[-1,1])add(paint(trouserHem(BPc,sd),'#1a1b20'),bodyM2,0,0,0);
  const lineM=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:12}));/* the line behind a lapel always loses to the lapel */
  /* the coat collar, turned up a little at the back of the neck */
  add(shadeCloth(paint(neckCollar(BPc,Object.assign({t0:.07},COLLAR.shirt),UP),'#f0f0ec')),bodyM2,0,0,0);add(shadeCloth(paint(neckCollar(BPc,Object.assign({t0:.72},COLLAR.coat),UP),COAT)),bodyM2,0,0,0);add(paint(tieKnot(BPc,1.556+UP),'#22305a'),bodyM2,0,0,0);/* a low collar round the base of the neck, mostly at the back: it no longer climbs the neck in two white flaps */
  /* lapels in 3D: the coat folded back over the chest, from the neck down past the notch, standing a little off the body */
  const tri=(pts,hex)=>{const pos=[];for(let i=1;i<pts.length-1;i++)pos.push(...pts[0],...pts[i],...pts[i+1]);let gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg=sub(sub(gg));gg.computeVertexNormals();return add(hugBody(BPc,paint(gg,hex),.007,.013),bodyM2,0,0,0)};/* flat on the chest */
  const sub=gg=>{const a=gg.attributes.position,o=[];for(let i=0;i<a.count;i+=3){const v=[0,1,2].map(k=>[a.getX(i+k),a.getY(i+k),a.getZ(i+k)]),m=(p,q)=>p.map((c,k)=>(c+q[k])/2),ab=m(v[0],v[1]),bc=m(v[1],v[2]),ca=m(v[2],v[0]);o.push(...v[0],...ab,...ca,...ab,...v[1],...bc,...ca,...bc,...v[2],...ab,...bc,...ca)}const n=new THREE.BufferGeometry();n.setAttribute('position',new THREE.Float32BufferAttribute(o,3));return n};
  for(const sd of[-1,1]){const Q=(x,y,z)=>[sd*x,y+UP,z];
    for(const k of[.0045,0]){const F=[[.05,1.612,.082],[.116,1.552,.104],[.095,1.514,.116],[.104,1.49,.116],[.05,1.24,.112],[.043,1.45,.118]].map(([x,y,z],i)=>[sd*(x+k*[0,1,.6,1,.3,-1][i]),y+UP+k*[1,.4,0,-.6,-1,0][i],z]);add(paint(layFlat(BPc,F,k?.004:.0095,k?.007:.013),k?'#918d84':'#f2f0ea'),k?lineM:bodyM2,0,0,0)}}/* lapels, with a line round them */
  g.userData.sewn=dressFront({BP:BPc,UP,W:1,add,paint,mat:bodyM2,S:{},loft,cloth:COAT,kind:'open',tie:'#22305a',belt:'#0e0f12'});
  /* the head: narrow closed eyes, a small smile */
  const HY=2.07-LEGS,face=can(256,128,(x,w,h)=>{x.scale(2,2);w=128;h=64;x.fillStyle=SKIN;x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(150,100,80,${(.015+rn()*.03).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,1,1)}
    /* drawn like an anime face, after the drawing: eyes closed to a narrow line, set a little below the middle of the head and one eye-width apart;
       a thin brow well above; the nose only a small shadow; a short, quiet mouth close under it; a faint warmth on the cheeks */
    const cx=w*.25,px=(a,b,c,d,col)=>{x.fillStyle=col;x.fillRect(a,b,c,d)};
    if(GFX())browShade(x,cx,33);px(cx+.2,37.6,.5,.7,'rgba(92,56,48,.6)');px(cx+.6,38.2,.5,.7,'rgba(92,56,48,.6)');
    for(const sd of[-1,1]){const ex=cx+sd*8;for(let k=0;k<3;k++)px(ex+sd*(4.5+k*.7)-.3,32.2-k*.45,.8,.5,'#2a1d1a');for(let k=0;k<3;k++)px(ex+sd*(4+k*.7)-.3,33.2+k*.4,.8,.5,'#2a1d1a');
      px(ex-4,32,8,1,'#2a1d1a');px(sd<0?ex-4:ex+3,33,1,1,'#2a1d1a');px(sd<0?ex-5:ex+4,33,1,1,'rgba(42,29,26,.7)');/* the closed eye: a lash line, the outer end dipping */
      px(ex-3,30,6,1,'rgba(120,80,64,.35)');/* the lid crease */
      px(ex-3,27,6,1,'rgba(40,28,24,.55)');px(sd<0?ex-4:ex+3,28,1,1,'rgba(40,28,24,.4)');/* thin brow */
      px(ex+(sd<0?-3:0),37,3,1,'rgba(230,140,130,.18)')}/* cheeks */
    px(cx+1,40,1,1,'rgba(150,100,84,.45)');/* under the nose */
    px(cx-2,45.5,4,.5,'rgba(120,70,64,.7)');px(cx-2.5,45,.5,.5,'rgba(120,70,64,.4)');px(cx+2,45,.5,.5,'rgba(120,70,64,.5)')});/* mouth, the corner turned up very slightly */
  const head=new THREE.Group();head.scale.setScalar(1.17);/* nearer eight heads tall than nine */head.position.set(0,HY+.02,.022)/* forward a little: the neck joins under the back half of the skull */;g.add(head);
  const hm=new THREE.Mesh(headGeo({key:'hanoHead',jaw:1}),mk(new THREE.MeshLambertMaterial({map:face})));head.add(hm);face.wrapS=THREE.RepeatWrapping;/* a real head shape, with a profile */
  /* hair: a cap over the skull that leaves the face open, a long fall down the back, strands over each shoulder, one sticking up */
  const hairM=bodyM2;
  {const H=hairMake({style:'hano',color:'#2c2933',seed:5});hairOffBody(H.geo,head,BPc,.026);const m=new THREE.Mesh(H.geo,hairM);m.userData.hair=1;head.add(m);
    for(const a of H.acc){const t=new THREE.Mesh(paint(new THREE.TorusGeometry(a[2],.007,4,10).toNonIndexed(),a[3]),hairM);t.position.set(...a[1]);t.scale.y=.8;head.add(t)}}
  g.scale.setScalar(.795*2.215/(2.215-LEGS));/* 176 cm */
  g.userData.head=head;g.userData.face=hm;g.userData.tick=()=>{};armCuffs(g,{U,W:1,at:[1.93],color:'#ecebe4',paint,mat:bodyM});/* coat cuffs */
  rigFigure(g,bodyMesh,{U,W:1,prims:BPc,shoes:'#15120f',attach:g.userData.sewn});
  skirtCloth(g,{pin:3,cols:21,coat:{},rings:coatRows(SK,1.27+UP),t0:.3,t1:2*P-.3,color:COAT,map:weave,mk,prims:BPc});/* the coat tails hang as cloth */
  return g}
