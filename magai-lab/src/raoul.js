/* ═════════════════ ラオル (0002) in the Magai Lab years, before the fire ═════════════════
   A wolf half-human: white, shaggy, layered hair, tall wolf ears, gold eyes, a big soft white tail.
   Dressed like 羽野 but paler: a lab coat over grey, a green tie. */
function raoulMesh(mk=m=>m){const g=new THREE.Group(),P=Math.PI,U=.3,UP=.2;/* shorter legs than the others: fewer heads tall */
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
  const COAT='#e8e6de',SKIN='#f3ebe4',DARK='#4a4c54',TIE='#2f6e3c',HAIR='#dcdcd8';
  /* the body: white coat over the chest and arms; bare hands; dark trousers. The open front of the coat (dark shirt, tie, collar)
     is a small painted texture laid flat over the chest, so its edges stay clean instead of following the coarse faces */
  const RG=(x,y,z)=>{const ax=Math.abs(x);if(y<.075)return'shoe';if(neckSkin(x,y-UP,z))return'skin';if(ax>.19&&y<.94+UP)return'skin';if(y<1.1+UP&&ax<.19)return y<.99+UP?'pants':'under';return'coat'};
  const FY0=.82+UP,FY1=1.7+UP;
  const front=can(288,384,(x,w,h)=>{x.scale(3,3);w=96;h=128;x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<50;i++){x.fillStyle=`rgba(0,0,0,${(.015+rn()*.03).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,2+(rn()*6|0),2+(rn()*5|0))}
    const X=v=>(v/.5+.5)*w,Y=y=>(1-(y-FY0)/(FY1-FY0))*h,poly=(c,pts)=>{x.fillStyle=c;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b+UP)):x.moveTo(X(a),Y(b+UP)));x.closePath();x.fill()};
    /* the inside of the open coat: dark shirt from the collar down to the hem (trousers below the belt) */
    poly('#4a4c54',[[-.055,1.64],[.055,1.64],[.05,1.25],[.05,.82],[-.05,.82],[-.05,1.25]]);poly('#3c3e45',[[-.05,1.0],[.05,1.0],[.05,.82],[-.05,.82]]);
    /* shirt collar: two white points either side of the tie knot */
    poly('#ecece8',[[-.058,1.665],[-.004,1.62],[-.03,1.585]]);poly('#ecece8',[[.058,1.665],[.004,1.62],[.03,1.585]]);

    /* lapels: the coat folded back, white with a soft grey shadow along the fold and under the notch */
    for(const sd of[-1,1]){
      x.strokeStyle='rgba(120,116,104,.6)';x.lineWidth=1;x.beginPath();[[sd*.05,1.25],[sd*.05,.82]].forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b+UP)):x.moveTo(X(a),Y(b+UP)));x.stroke();
      }/* the notch */
    poly(SKIN,NECKLINE);x.fillStyle='#fff';x.fillRect(0,h-3,3,3)});/* a clean white corner for everything that is not the front */
  const bodyG=lpBody(bodyPrims({coat:1,arm:.007,lift:U,w:.95,neck:.1,slope:1}),{key:'raoul',color:(x,y,z)=>({shoe:'#17140f',skin:SKIN,pants:'#3a3c44',under:'#4a4c54',coat:COAT})[RG(x,y,z)]}).clone();
  {const Q=bodyG.attributes.position,UVa=bodyG.attributes.uv,N=bodyG.attributes.normal;for(let f=0;f<Q.count;f+=3){const cx=(Q.getX(f)+Q.getX(f+1)+Q.getX(f+2))/3,cy=(Q.getY(f)+Q.getY(f+1)+Q.getY(f+2))/3,cz=(Q.getZ(f)+Q.getZ(f+1)+Q.getZ(f+2))/3;
    const frontFace=RG(cx,cy,cz)==='coat'&&cz>0&&N.getZ(f)>.15&&Math.abs(cx)<.2&&cy>FY0;for(let v=0;v<3;v++){if(frontFace)UVa.setXY(f+v,Q.getX(f+v)/.5+.5,(Q.getY(f+v)-FY0)/(FY1-FY0));else UVa.setXY(f+v,.02,.02)}}UVa.needsUpdate=true}
  const bodyMesh=add(bodyG,mk(new THREE.MeshLambertMaterial({vertexColors:true,map:front})),0,0,0);
  /* the coat below the waist: straight, to the knee, open at the front */
  const SK=[];for(let i=0;i<=6;i++){const k=i/6,y=1.12+UP-k*.64;SK.push([y,.156+k*.075,.132+k*.055,0,-.014])}/* wide enough at the top to clear the hips (no flicker where they meet) */
  /* trouser hems over the shoes */
  const BPc=bodyPrims({coat:1,arm:.007,lift:U,w:.95,neck:.1,slope:1});/* the body, to lay the collar, lapels and hair onto */
  for(const sd of[-1,1])add(paint(trouserHem(BPc,sd),'#3a3c44'),bodyM2,0,0,0);
  const lineM=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:12}));/* the line behind a lapel always loses to the lapel */
  /* the coat collar, turned up a little at the back of the neck */
  add(shadeCloth(paint(neckCollar(BPc,Object.assign({t0:.07},COLLAR.shirt),UP),'#f0f0ec')),bodyM2,0,0,0);add(shadeCloth(paint(neckCollar(BPc,Object.assign({t0:.72},COLLAR.coat),UP),COAT)),bodyM2,0,0,0);add(paint(tieKnot(BPc,1.556+UP),'#2f6e3c'),bodyM2,0,0,0);/* a low collar round the base of the neck, mostly at the back: it no longer climbs the neck in two white flaps */
  /* lapels in 3D: the coat folded back over the chest, from the neck down past the notch, standing a little off the body */
  const tri=(pts,hex)=>{const pos=[];for(let i=1;i<pts.length-1;i++)pos.push(...pts[0],...pts[i],...pts[i+1]);let gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg=sub(sub(gg));gg.computeVertexNormals();return add(hugBody(BPc,paint(gg,hex),.007,.013),bodyM2,0,0,0)};/* flat on the chest */
  const sub=gg=>{const a=gg.attributes.position,o=[];for(let i=0;i<a.count;i+=3){const v=[0,1,2].map(k=>[a.getX(i+k),a.getY(i+k),a.getZ(i+k)]),m=(p,q)=>p.map((c,k)=>(c+q[k])/2),ab=m(v[0],v[1]),bc=m(v[1],v[2]),ca=m(v[2],v[0]);o.push(...v[0],...ab,...ca,...ab,...v[1],...bc,...ca,...bc,...v[2],...ab,...bc,...ca)}const n=new THREE.BufferGeometry();n.setAttribute('position',new THREE.Float32BufferAttribute(o,3));return n};
  for(const sd of[-1,1]){const Q=(x,y,z)=>[sd*x,y+UP,z];
    for(const k of[.0045,0]){const F=[[.05,1.612,.082],[.116,1.552,.104],[.095,1.514,.116],[.104,1.49,.116],[.05,1.24,.112],[.043,1.45,.118]].map(([x,y,z],i)=>[sd*(x+k*[0,1,.6,1,.3,-1][i]),y+UP+k*[1,.4,0,-.6,-1,0][i],z]);add(paint(layFlat(BPc,F,k?.004:.0125,k?.0065:.018),k?'#918d84':'#f2f0ea'),k?lineM:bodyM2,0,0,0)}}/* lapels, with a line round them */
  g.userData.sewn=dressFront({BP:BPc,UP,W:.95,add,paint,mat:bodyM2,S:{},loft,cloth:COAT,kind:'open',tie:'#2f6e3c',belt:'#26272c'});
  /* the head: narrow closed eyes, a small smile */
  const HY=1.897,face=can(256,128,(x,w,h)=>{x.scale(2,2);w=128;h=64;x.fillStyle=SKIN;x.fillRect(0,0,w,h);for(let i=0;i<400;i++){x.fillStyle=`rgba(160,120,110,${(.012+rn()*.025).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,1,1)}
    /* an anime face, after the drawing: big gold eyes under a heavy black upper lash that flicks out at the corner,
       a dark band across the top of the iris, a slit pupil, one white highlight; a small cat-like mouth */
    const cx=w*.25,X0=(sd,c)=>cx+sd*c-(sd<0?.6:0),px=(a,b,c,d,col)=>{x.fillStyle=col;x.fillRect(a,b,c,d)};
    if(GFX())browShade(x,cx,34,-1);
    for(const sd of[-1,1]){const IN=3.6,OUT=14.6,MID=8.4,EY=32.4,op=7.4,top=EY-op*.56,bot=EY+op*.42,X=(c,wd=.5)=>cx+sd*c-(sd<0?wd:0),K='#14100f';
      const lid=c=>{const f=(c-IN)/(OUT-IN);return top+(EY-1.6-top)*Math.pow(Math.abs(f-.42)/.58,2.1)},low=c=>{const f=(c-IN)/(OUT-IN);return bot-(bot-EY)*Math.pow(Math.abs(f-.5)/.5,2.6)};
      for(let c=IN+.5;c<OUT;c+=.5){const a=lid(c),b=low(c);if(b>a)px(X(c),a,.5,b-a,'#f4f0e8')}
      /* a gold iris almost as tall as the eye: brown under the lid, bright at the bottom, a slit pupil, one clear light */
      for(let c=-3.6;c<3.6;c+=.5){const cc=MID+c,e=Math.sqrt(Math.max(0,1-(c+.25)*(c+.25)/13)),a=Math.max(lid(cc),EY-.2-4.2*e),b=Math.min(low(cc),EY-.2+3.6*e);if(b<=a)continue;px(X(cc),a,.5,b-a,'#d9a21a');px(X(cc),a,.5,(b-a)*.38,'#7c5207');px(X(cc),b-1,.5,.9,'#f6d766');if(Math.abs(c)>3)px(X(cc),a,.5,b-a,'#8a5c0a')}
      for(let k=-2.6;k<=2.4;k+=.5)px(X(MID-(Math.abs(k)<1.6?.5:.25),1),EY-.2+k,Math.abs(k)<1.6?1:.5,.5,'#1c0f03');px(X(MID-1.9,1),EY-2.4,1,1.2,'#fffdf2');px(X(MID+1.4),EY+1,.5,.5,'rgba(255,253,242,.7)');
      for(let c=IN;c<=OUT;c+=.5){const f=(c-IN)/(OUT-IN);px(X(c),lid(c)-1-f*.7,.5,1.2+f*.8,K)}px(X(OUT+.5),lid(OUT)-1.5,.5,1.2,K);px(X(OUT+1),lid(OUT)-2,.5,1,K);px(X(OUT+1.5),lid(OUT)-2.5,.5,.6,K);/* the lash, flicked up at the end */
      for(let c=OUT-5;c<OUT;c+=.5)px(X(c),low(c),.5,.5,'rgba(60,40,34,.55)');
      for(let c=IN;c<12.5;c+=.5)px(X(c),top-2.9-(c-IN)*.12,.5,.6,'rgba(120,112,112,.6)');
      for(let k=0;k<3;k++)px(X(OUT-4.6+k*1.6),EY+5+(k%2)*.3,.8,.5,'rgba(232,140,136,.35)')}
    px(cx+.1,37.8,.5,.7,'rgba(110,70,62,.6)');px(cx+.5,38.4,.5,.7,'rgba(110,70,62,.6)');/* under the nose */
    const m='rgba(112,66,62,.8)';for(const sd of[-1,1])for(const[c,y]of[[.25,43.2],[.7,43.8],[1.3,44.1],[1.9,43.9],[2.5,43.3]])px(X0(sd,c),y,.6,.5,m)});/* the :3 mouth */
  const head=new THREE.Group();head.position.set(0,HY+.01,.022)/* forward a little: the neck joins under the back half of the skull */;head.scale.set(1.2,1.14,1.2);/* a bigger head than the others: he is shorter, drawn with fewer heads to his height */g.add(head);
  const hm=new THREE.Mesh(headGeo({key:'raoulHead',jaw:.95,lower:.8}),mk(new THREE.MeshLambertMaterial({map:face})));head.add(hm);face.wrapS=THREE.RepeatWrapping;/* a real head shape, with a profile */
  /* hair: a cap over the skull that leaves the face open, a long fall down the back, strands over each shoulder, one sticking up */
  const hairM=bodyM2;
  /* the hair, as drawn: not a helmet but a light cap close over the skull with pointed locks coming off it.
     Long bangs swept from the right to the left that stop at the eyes, one lock falling between the eyes, a big lock down the right cheek,
     a few strands at the left and right flicking outward, short pointed ends at the nape, two spikes on top.
     Each lock is a tapered spike melted only a little into the cap, and neighbouring locks alternate two shades of white,
     so they read as separate locks the way the drawing's outlines separate them */
  {const H=hairMake({style:'raoul',color:'#e4e4e2',seed:11});hairOffBody(H.geo,head,BPc,.016);const m=new THREE.Mesh(H.geo,hairM);m.userData.hair=1;head.add(m)}
  /* wolf ears: tall, pointed, white, grey inside, tilted outward */
  for(const sd of[-1,1]){const e=new THREE.Group();e.position.set(sd*.06,.103,-.006)/* set into the cap, so the ear grows out of the hair */;e.rotation.set(-.15,0,-sd*.36);e.scale.setScalar(1.3);head.add(e);/* big ears, as drawn */
    const o=new THREE.ConeGeometry(.053,.125,10,3).toNonIndexed();o.translate(0,.042,0);/* the base sinks into the hair, so the ear grows out of the head */o.scale(1,1,.5);o.computeVertexNormals();const om=new THREE.Mesh(paint(o,HAIR),hairM);om.rotation.y=P/4;e.add(om);
    const n=new THREE.ConeGeometry(.03,.07,3,1).toNonIndexed();n.translate(0,.03,0);n.scale(1,1,.25);n.computeVertexNormals();const nm=new THREE.Mesh(paint(n,'#b0aeb4'),bodyM);nm.position.set(0,.008,.02);e.add(nm)}
  /* the tail: big, deep-furred, from under the coat at the small of the back, swinging out and curling up to a point; white, a little
     grey along the back of the curl and at the tip. The ears have fur inside them too */
  {const B=.94,tg=furTail([[0,B+.06,-.06],[.01,B-.06,-.22],[.03,B-.12,-.42],[.05,B-.02,-.63],[.06,B+.2,-.74],[.05,B+.44,-.7],[.02,B+.6,-.55],[0,B+.62,-.4]],u=>u<.42?.045+.115*Math.sin(u/.42*P/2):u<.7?.16:.16*Math.pow(Math.max(0,1-(u-.7)/.3),.7)+.004,
      (u,q)=>'#'+new THREE.Color('#fbfaf6').lerp(new THREE.Color('#a4a7b6'),Math.min(1,Math.pow(q,2.2)*.62+(u>.84?(u-.84)*2.6:0))).getHexString(),{rows:46,per:22,len:.17,wide:.019,seed:5});
    g.userData.tail=add(tg,bodyM2,0,0,0);g.userData.tail.userData.hair=1;
    for(const sd of[-1,1]){const e=furTail([[sd*.05,.112,.012],[sd*.066,.145,.012],[sd*.08,.185,.008]],u=>.017*(1-u*.7),()=>'#f4f2ee',{rows:5,per:7,len:.05,wide:.006,seed:7+sd});const m=new THREE.Mesh(e,bodyM2);m.userData.hair=1;head.add(m)}}
  {const BP=bodyPrims({coat:1,arm:.007,lift:U,w:.95,neck:.1,slope:1}),q=new THREE.Vector3();const hairGeo=[];g.children.forEach(m=>{if(m.material===hairM&&m.parent===g)hairGeo.push(m)});
    for(const m of hairGeo){const A=m.geometry.attributes.position;for(let i=0;i<A.count;i++){q.set(A.getX(i)+m.position.x,A.getY(i)+m.position.y,A.getZ(i)+m.position.z);if(q.y<1.62+UP-.0&&q.y>.6){
      let d=sdBody(BP,[q.x,q.y,q.z]);if(d<.016){const e=.004,gx=sdBody(BP,[q.x+e,q.y,q.z])-d,gy=sdBody(BP,[q.x,q.y+e,q.z])-d,gz=sdBody(BP,[q.x,q.y,q.z+e])-d,gl=Math.hypot(gx,gy,gz)||1;
        const push=.018-d;A.setXYZ(i,A.getX(i)+gx/gl*push,A.getY(i)+gy/gl*push,A.getZ(i)+gz/gl*push)}}}A.needsUpdate=true;m.geometry.computeVertexNormals()}}/* hair never passes through the coat */
  g.scale.setScalar(.786);/* 162 cm to the top of the hair (the ears stand above that) */
  g.userData.head=head;g.userData.face=hm;g.userData.tick=t=>{const q=g.userData.tail;if(!q.userData.r)q.userData.r=q.rotation.clone();q.rotation.set(q.userData.r.x+Math.sin(t*.8)*.025,q.userData.r.y+Math.sin(t*1.15)*.13,q.userData.r.z)};/* it sways */armCuffs(g,{U,W:.95,SL:1,at:[1.93],color:'#efeee8',paint,mat:bodyM});
  /* standing: polite but a little sweet. On both feet, a little apart, knees soft, toes only slightly out; hands held
     arms down along the body with the hands flicked outward; head tilted a little. No joint dead straight. */
  rigFigure(g,bodyMesh,{U,W:.95,SL:1,prims:BPc,shoes:'#17140f',attach:g.userData.sewn,restPos:{hips:[0,-.004,0]},rest:{
    hips:[0,0,0],spine:[.01,0,0],chest:[.02,0,0],neck:[0,0,-.01],head:[.05,-.04,.09],
    thighL:[-.03,0,.03],shinL:[.06,0,0],footL:[-.03,-.1,.03],thighR:[-.03,0,-.03],shinR:[.06,0,0],footR:[-.03,.1,-.03],
    armL:[.03,0,.05],armR:[.03,0,-.04],foreL:[-.14,0,-.02],foreR:[-.14,0,.02],handL:[.05,0,-.5],handR:[.05,0,.46]}});/* arms down along the body, the hands turned out from the wrist */
  skirtCloth(g,{pin:3,cols:21,coat:{},rings:coatRows(SK,1.27+UP),t0:.3,t1:2*P-.3,color:COAT,map:weave,mk,legR:.9,prims:BPc});
  return g}
