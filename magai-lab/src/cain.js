/* ═════════════════ 0001 (カイン) — a low-poly figure from the design sheet ═════════════════
   A machine body: a dark round head with "0001" on it and a pale ring turning around it, no face;
   a long navy coat that hangs open below the waist and swings to one side, white collar, blue tie.
   Works on its own (preview page) or inside the game: pass mk to wrap materials (the game passes retro). */
function cainMesh(mk=m=>m){const g=new THREE.Group(),P=Math.PI,UP=.343-LEGS;/* UP: how much the legs were lengthened beyond the first proportions */
  const can=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.encoding=THREE.sRGBEncoding;return t};
  const rn=(()=>{let s=1;return()=>((s=Math.imul(s^s>>>15,2246822519)+0x6d2b79f5|0)>>>0)/4294967296})();
  const cloth=(x,w,h,base,k=1)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<w*h*.5*k;i++){x.fillStyle=rn()<.5?`rgba(0,0,0,${(.04+rn()*.1).toFixed(3)})`:`rgba(255,255,255,${(.02+rn()*.05).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,1+(rn()*2|0),1)}};
  const L=(col,map,o={})=>mk(new THREE.MeshLambertMaterial(Object.assign({color:col,map,side:o.ds?THREE.DoubleSide:THREE.FrontSide},o.e?{emissive:new THREE.Color(o.e)}:{})));
  const add=(geo,mat,x,y,z,r=[0,0,0],s)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(r[0],r[1],r[2]);if(s)m.scale.set(s[0],s[1],s[2]);g.add(m);return m};
  /* loft: rings of [y, half-width, half-depth, dx, dz] joined into a faceted tube. θ=0 faces forward; u=0.5 is the front */
  const loft=(R,N,t0=-P,t1=P,cap)=>{const pos=[],uv=[],idx=[];R.forEach(([y,w,d,dx=0,dz=0],i)=>{for(let j=0;j<=N;j++){const th=t0+(t1-t0)*j/N;pos.push(Math.sin(th)*w+dx,y,Math.cos(th)*d+dz);uv.push((th+P)/(2*P),(y-R[0][0])/(R[R.length-1][0]-R[0][0]||1))}});
    for(let i=0;i<R.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,e=c+1;idx.push(a,b,e,a,e,c)}
    let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo=geo.toNonIndexed();geo.computeVertexNormals();return geo};
  const seg=(a,b,r1,r2,n,mat)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),len=d.length();const geo=new THREE.CylinderGeometry(r2,r1,len,n,1).toNonIndexed();geo.translate(0,len/2,0);geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,mat);m.position.copy(A);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(m);return m};
  /* the coat's upper body, painted: white shirt in the opening, blue tie, lapels, buttons, pale seams like the drawing's outline */
  const torsoT=can(64,64,(x,w,h)=>{cloth(x,w,h,'#253150',1.2);const U=u=>u*w;
    x.fillStyle='rgba(150,190,240,.28)';[.25,.75].forEach(u=>x.fillRect(U(u)|0,0,1,h));x.fillRect(0,0,1,h);
    x.fillStyle='#2e3c60';x.beginPath();x.moveTo(U(.4),0);x.lineTo(U(.5),h*.6);x.lineTo(U(.6),0);x.fill();/* lapels */
    x.fillStyle='#dfe6f0';x.beginPath();x.moveTo(U(.445),0);x.lineTo(U(.5),h*.5);x.lineTo(U(.555),0);x.fill();/* shirt */
    x.fillStyle='#2c56b0';x.fillRect(U(.493),3,Math.max(2,U(.014))|0,h*.42);x.fillRect(U(.488),1,Math.max(3,U(.024))|0,4);/* tie */
    x.fillStyle='rgba(150,190,240,.45)';x.beginPath();x.moveTo(U(.4),0);x.lineTo(U(.5),h*.6);x.lineTo(U(.6),0);x.lineWidth=1;x.strokeStyle='rgba(150,190,240,.45)';x.stroke();
    x.fillStyle='rgba(10,14,24,.7)';x.fillRect(U(.505),h*.6,1,h*.4);x.fillStyle='#0d1220';[.7,.85].forEach(v=>x.fillRect(U(.51),h*v,2,2));
    x.fillStyle='rgba(0,0,0,.3)';x.fillRect(U(.3),h*.78,U(.1),1);x.fillRect(U(.6),h*.78,U(.1),1)});
  const coatT=can(32,64,(x,w,h)=>{x.fillStyle='#253150';x.fillRect(0,0,w,h);for(let i=0;i<w*h*.4;i++){x.fillStyle=rn()<.5?`rgba(0,0,0,${(.04+rn()*.1).toFixed(3)})`:`rgba(255,255,255,${(.02+rn()*.04).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,1,2+(rn()*4|0))}/* the weave runs down the coat */x.fillStyle='rgba(150,190,240,.28)';[0,w*.25,w*.75].forEach(u=>x.fillRect(u|0,0,1,h));x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<6;i++)x.fillRect(rn()*w|0,h*.4+rn()*h*.5|0,1,6+rn()*10|0)});
  const torso=L('#ffffff',torsoT),coat=L('#ffffff',coatT,{ds:true}),coatIn=L('#121828',null,{ds:true});
  const pants=L('#ffffff',can(16,16,(x,w,h)=>cloth(x,w,h,'#1c2232'))),glove=L('#2a2e36'),shoe=L('#101216'),shirt=L('#dfe6f0');
  /* a limb as one faceted tube along a path of [x,y,z,half-width,half-depth]; the ring turns to follow the path */
  const limb=(pts,N=8,mat)=>{const V=a=>new THREE.Vector3(a[0],a[1],a[2]),pos=[],uv=[],idx=[];const F=new THREE.Vector3(0,0,1);
    pts.forEach((pt,i)=>{const p0=V(pts[Math.max(0,i-1)]),p1=V(pts[Math.min(pts.length-1,i+1)]),t=p1.sub(p0).normalize(),sd=new THREE.Vector3().crossVectors(t,F).normalize(),fw=new THREE.Vector3().crossVectors(sd,t).normalize(),c=V(pt);
      for(let j=0;j<=N;j++){const th=-P+2*P*j/N,v=c.clone().addScaledVector(sd,-Math.sin(th)*pt[3]).addScaledVector(fw,Math.cos(th)*pt[4]);pos.push(v.x,v.y,v.z);uv.push(j/N,i/(pts.length-1))}});
    for(let i=0;i<pts.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,e=c+1;idx.push(a,e,b,a,c,e)}
    /* close the far end */const last=(pts.length-1)*(N+1),tip=V(pts[pts.length-1]);pos.push(tip.x,tip.y,tip.z);uv.push(.5,1);const ti=pos.length/3-1;for(let j=0;j<N;j++)idx.push(last+j,ti,last+j+1);
    let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo=geo.toNonIndexed();geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,mat);g.add(m);return m};
  /* the body, all one piece: coat over the chest and arms, shirt and tie in the opening, gloves, trousers, shoes */
  const weave=can(16,16,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<w*h*.6;i++){x.fillStyle=rn()<.5?`rgba(0,0,0,${(.05+rn()*.12).toFixed(3)})`:`rgba(255,255,255,.1)`;x.fillRect(rn()*w|0,rn()*h|0,1,1+(rn()*3|0))}});
  const bodyG=lpBody(bodyPrims({coat:1,noNeck:true,arm:.006,lift:.443-LEGS}),{key:'cain',color:(x,y,z)=>{const ax=Math.abs(x);
      if(y<.075)return'#17140f';if(ax>.19&&y<.94+UP)return'#2a2e36';if(ax>.19&&y<.985+UP)return'#3a4a70';if(y<1.03+UP&&ax<.19)return'#1c2232';
      return'#253150'}}).clone();
  /* the front of the coat is painted flat, so the shirt, tie and lapels have clean edges instead of following the facets */
  const FY0=1.03+UP,FY1=1.72+UP;
  const front=can(96,128,(x,w,h)=>{x.fillStyle='#222c48';x.fillRect(0,0,w,h);for(let i=0;i<w*h*.1;i++){x.fillStyle=`rgba(0,0,0,${(.04+rn()*.08).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,1,1+(rn()*3|0))}/* same tone and weave as the rest of the coat */const X=v=>(v/.5+.5)*w,Y=y=>(1-(y-FY0)/(FY1-FY0))*h;
    const poly=(c,pts)=>{x.fillStyle=c;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b+UP)):x.moveTo(X(a),Y(b+UP)));x.closePath();x.fill()},line=(c,pts)=>{x.strokeStyle=c;x.lineWidth=1;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b+UP)):x.moveTo(X(a),Y(b+UP)));x.stroke()};
    poly('#2f3d62',[[-.075,1.67],[.075,1.67],[0,1.3]]);/* lapels */
    poly('#dfe6f0',[[-.05,1.67],[.05,1.67],[0,1.37]]);/* shirt */
    poly('#2c56b0',[[-.013,1.645],[.013,1.645],[.009,1.615],[-.009,1.615]]);poly('#2c56b0',[[-.008,1.615],[.008,1.615],[.014,1.42],[0,1.385],[-.014,1.42]]);/* tie: knot and blade */
    line('rgba(20,40,100,.6)',[[-.008,1.615],[.008,1.615]]);
    line('rgba(150,190,240,.5)',[[-.075,1.67],[0,1.3],[.075,1.67]]);/* the pale outline of the drawing */
    line('rgba(10,14,24,.75)',[[.03,1.3],[.03,1.03]]);[1.27,1.19,1.11].forEach(v=>{for(const sd of[-1,1]){x.fillStyle='#9fb4d8';x.fillRect(X(sd*.05)|0,Y(v+UP)|0,2,2);x.fillStyle='#3a4a70';x.fillRect((X(sd*.05)|0)+1,(Y(v+UP)|0)+1,1,1)}});/* double-breasted: two rows of pale metal buttons */
    for(const sd of[-1,1]){line('rgba(0,0,0,.3)',[[sd*.13,1.2],[sd*.075,1.2]]);line('rgba(150,190,240,.3)',[[sd*.13,1.205],[sd*.075,1.205]])}/* pocket flaps */
    x.fillStyle='#fff';x.fillRect(0,h-3,3,3)});
  {const Q=bodyG.attributes.position,UVa=bodyG.attributes.uv,N=bodyG.attributes.normal,CA=bodyG.attributes.color,base=new THREE.Color('#253150').convertSRGBToLinear();
    for(let f=0;f<Q.count;f+=3){const cx=(Q.getX(f)+Q.getX(f+1)+Q.getX(f+2))/3,cy=(Q.getY(f)+Q.getY(f+1)+Q.getY(f+2))/3,cz=(Q.getZ(f)+Q.getZ(f+1)+Q.getZ(f+2))/3;
      const c=new THREE.Color(CA.getX(f),CA.getY(f),CA.getZ(f)),coatFace=Math.abs(c.r-base.r)<.02&&Math.abs(c.b-base.b)<.03;
      const ff=coatFace&&cz>0&&N.getZ(f)>.15&&Math.abs(cx)<.2&&cy>FY0;for(let v=0;v<3;v++){if(ff){UVa.setXY(f+v,Q.getX(f+v)/.5+.5,(Q.getY(f+v)-FY0)/(FY1-FY0));CA.setXYZ(f+v,1,1,1)}else UVa.setXY(f+v,.02,.02)}}
    UVa.needsUpdate=true;CA.needsUpdate=true}
  const bodyM=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave})),bodyM2=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave,side:THREE.DoubleSide}));const bodyMesh=add(bodyG,mk(new THREE.MeshLambertMaterial({vertexColors:true,map:front})),0,0,0);
  /* everything else made of cloth gets the same colouring and weave as the body, so the coat reads as one coat */
  const paint=(geo,hex)=>{const c=new THREE.Color(hex).convertSRGBToLinear(),P2=geo.attributes.position,n=P2.count,col=new Float32Array(n*3),uv=new Float32Array(n*2);
    for(let i=0;i<n;i++){const f=i-i%3,jit=1;col[i*3]=c.r*jit;col[i*3+1]=c.g*jit;col[i*3+2]=c.b*jit;uv[i*2]=(Math.atan2(P2.getX(i),P2.getZ(i))/P+1)*2;uv[i*2+1]=P2.getY(i)*3}
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return geo};
  /* trouser hems: the cloth breaks over the shoe, a little wider than the leg, with a dark fold at the bottom */
  {const BPh=bodyPrims({coat:1,noNeck:true,arm:.006,lift:.443-LEGS}),pl=new THREE.Color('#4a5878').convertSRGBToLinear();for(const sd of[-1,1]){const h=paint(trouserHem(BPh,sd),'#232a3c'),A=h.attributes.position,C=h.attributes.color;for(let i=0;i<A.count;i+=3)if((A.getY(i)+A.getY(i+1)+A.getY(i+2))/3<0)for(let k=0;k<3;k++)C.setXYZ(i+k,pl.r,pl.g,pl.b);add(h,bodyM2,0,0,0)}}/* a pale stitched edge, like the drawing's outline */
  /* the skirt: open at the front, longer at the back, swinging out to one side as it falls */
  const SK=[];for(let i=0;i<=8;i++){const k=i/8,y=1.12+UP-k*(1.02+UP);SK.push([y,.142+Math.min(k*2,1)*.03+k*.1,.098+Math.min(k*2,1)*.03+k*.055,k*k*.15,-.01-k*.045])}/* starts tucked inside the waist, so there is no seam where it meets the body */
  /* (hung as cloth once the skeleton exists, with a pale blue lining that shows when the coat swings) */
  /* collar: the shirt's, and the coat's standing up behind it; inside, only black */
  {const BP0=bodyPrims({coat:1,noNeck:true,arm:.006,lift:.443-LEGS});/* as drawn: a white collar in a ring round nothing, folded over, its points either side of the knot; you look down into black */
    const F=(pts,lo,hi,c)=>add(paint(layFlat(BP0,pts.map(([x,y,z])=>[x,y+UP,z]),lo,hi),c),bodyM2,0,0,0);
    F([[-.056,1.655,.06],[.056,1.655,.06],[.03,1.54,.1],[-.03,1.54,.1]],.003,.005,'#dfe6f0');F([[-.0075,1.6,.09],[.0075,1.6,.09],[.0105,1.53,.1],[-.0105,1.53,.1]],.0055,.0075,'#2c56b0');
    add(shadeCloth(paint(neckCollar(BP0,{t0:.09,r:.066,off:.004,yf:1.625,yb:1.655,h:[.04,.04],leaf:[.05,.05],tip:.024,spread:.5},UP),'#dfe6f0')),bodyM2,0,0,0);
    add(paint(tieKnot(BP0,1.622+UP),'#2c56b0'),bodyM2,0,0,0);
    add(new THREE.CircleGeometry(.066,18),new THREE.MeshBasicMaterial({color:'#000'}),0,1.66+UP,-.004,[-P/2,0,0]);
    /* the coat's collar lies round the back of it and runs down into wide notched lapels, edged pale as in the drawing */
    add(shadeCloth(paint(neckCollar(BP0,{t0:.8,r:.078,off:.004,yf:1.57,yb:1.6,h:[.034,.05],leaf:[.095,.11],out:.5},UP),'#33446e')),bodyM2,0,0,0);
    for(const sd of[-1,1])for(const k of[.0045,0])F([[.06,1.625,.08],[.128,1.56,.09],[.104,1.516,.1],[.124,1.482,.1],[.008,1.3,.12],[.036,1.46,.11]].map(([x,y,z],i)=>[sd*(x+k*[0,1,.6,1,.3,-1][i]),y+k*[1,.4,0,-.6,-1,0][i],z]),k?.005:.0105,k?.008:.014,k?'#6f8fc4':'#2f3f66')}
  /* the head: sits straight on the collar, no neck. Dark, lighter on top, a small 0001 low on one side */
  const hT=can(192,96,(x,w,h)=>{x.fillStyle='#20242d';x.fillRect(0,0,w,h);
    /* two flat steps of blue light on the upper side, edges clean, as in the drawing */x.save();const el=(cx,cy,rx,ry,c)=>{x.fillStyle=c;for(const o of[-w,0,w]){x.beginPath();x.ellipse(cx+o,cy,rx,ry,0,0,7);x.fill()}};el(w*.6,h*.12,w*.3,h*.36,'#0b3f9e');el(w*.56,h*.13,w*.2,h*.26,'#1459e0');x.restore();
    const D={'0':['111','101','101','101','111'],'1':['01','11','01','01','01']};let px=w*.705|0;for(const ch of'0001'){const m=D[ch];m.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1'){x.fillStyle='#dfe8ff';x.fillRect(px+i*2,47+j*2,2,2)}}));px+=m[0].length*2+2}/* low on his left cheek, as in the drawing */
    for(let i=0;i<260;i++){x.fillStyle=`rgba(0,0,0,${(.03+rn()*.07).toFixed(2)})`;x.fillRect(rn()*w|0,rn()*h|0,1,1)}});
  const head=add(new THREE.SphereGeometry(.128,18,12).rotateY(3.6)/* turned in the geometry, so the tilt set each frame (rotation.z) cannot flip it */,mk(new THREE.MeshLambertMaterial({map:hT,emissive:new THREE.Color('#04070e')})),0,1.842+UP,0);
  /* the ring: pale blue, broken, with a hook at one end; it turns slowly and wobbles */
  const rm=new THREE.MeshBasicMaterial({color:'#9cc6ff',side:THREE.DoubleSide});const ring=new THREE.Group();ring.position.set(0,1.877+UP,0);g.add(ring);
  const rg=new THREE.Group();rg.rotation.set(.42,0,-.28);ring.add(rg);
  const tor=new THREE.Mesh(new THREE.TorusGeometry(.205,.01,3,16,P*1.72),rm);tor.rotation.x=P/2;rg.add(tor);
  const hk=new THREE.Mesh(new THREE.TorusGeometry(.04,.011,3,6,P*1.2),rm);hk.position.set(.205*Math.cos(P*1.72),0,-.205*Math.sin(P*1.72));hk.rotation.set(P/2,0,P*.2);rg.add(hk);
  {const h2=new THREE.Mesh(new THREE.TorusGeometry(.036,.011,3,6,P*1.05),rm);h2.position.set(.205+.012,0,.034);h2.rotation.set(P/2,0,P*.95);rg.add(h2)}/* and a hook at the other end */
  for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.03,.012,.012),rm);const a=P*(.3+i*.45);b.position.set(.205*Math.cos(a),.018*(i%2?1:-1),-.205*Math.sin(a));b.rotation.y=a;rg.add(b)}
  g.userData.tick=t=>{ring.rotation.y=t*.6;rg.rotation.z=-.28+Math.sin(t*.9)*.05;if(ring.userData.y0===undefined){ring.userData.y0=ring.position.y;head.userData.y0=head.position.y}ring.position.y=ring.userData.y0+Math.sin(t*1.3)*.012;/* the head floats above the collar, nothing joins them */head.position.y=head.userData.y0+Math.sin(t*1.3)*.012;head.rotation.z=Math.sin(t*.37)*.05+Math.max(0,Math.sin(t*.23))**8*.22;/* now and then the head tilts, like a machine trying to understand */if(g.userData.glow)g.userData.glow.material.opacity=.4+Math.sin(t*2.1)*.15};
  /* the whole figure brought to his height; the head shrinks a little less, so it does not look tiny */
  /* things that make him himself: a belt at the waist with a pale metal buckle, metal cuffs where the gloves meet the sleeves,
     and a faint blue glow in the gap under the floating head */
  {const BPc=bodyPrims({coat:1,noNeck:true,arm:.006,lift:.443-LEGS});
    add(hugBody(BPc,paint(loft([[1.026+UP,.15,.11],[1.066+UP,.148,.108]],36),'#141a2a'),.0175,.0215),bodyM2,0,0,0);softNormals2(g.children[g.children.length-1].geometry);
    add(paint(new THREE.BoxGeometry(.036,.03,.01).toNonIndexed(),'#a8bcd8'),bodyM,0,1.048+UP,frontAt(BPc,0,1.048+UP,.021)[2]);add(paint(new THREE.BoxGeometry(.022,.016,.012).toNonIndexed(),'#141a2a'),bodyM,0,1.048+UP,frontAt(BPc,0,1.048+UP,.022)[2]);
    for(const sd of[-1,1]){const c=new THREE.Mesh(paint(new THREE.TorusGeometry(.042,.007,4,10).toNonIndexed(),'#8aa0c8'),bodyM);const A=new THREE.Vector3(sd*.262,1.21+UP,-.012),B=new THREE.Vector3(sd*.31,.96+UP,.03);c.position.copy(A).lerp(B,.92);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),B.clone().sub(A).normalize());g.add(c)}/* round the wrist, square to the forearm */
    const gl=new THREE.Mesh(new THREE.TorusGeometry(.055,.006,3,14),new THREE.MeshBasicMaterial({color:'#7fb2ff',transparent:true,opacity:.55}));gl.rotation.x=P/2;gl.position.set(0,1.696+UP,0);g.add(gl);g.userData.glow=gl}
  g.scale.setScalar(.786*2.1/(2.1-LEGS));head.scale.setScalar(1.1);ring.scale.setScalar(1.1);/* 182 cm to the top of the head */
  head.userData.hair=1;/* no cloth folds on a machine */g.userData.head=head;rigFigure(g,bodyMesh,{U:.443-LEGS,shoes:'#101216',W:1,onHead:[ring],attach:[[g.userData.glow,'neck']],rest:{armR:[.32,0,-.2],foreR:[-.45,0,-.6],armL:[0,0,.12],foreL:[-.1,0,0]},prims:bodyPrims({coat:1,noNeck:true,arm:.006,lift:.443-LEGS})});/* stands straight, one hand behind the back */
  skirtCloth(g,{pin:3,rings:coatRows(SK,1.17+UP),coat:{pockets:0,belt:0,vent:0,buttons:[]},t0:.42,t1:2*P-.42,cols:21,color:'#253150',lining:'#34497e',map:weave,mk,prims:bodyPrims({coat:1,noNeck:true,arm:.006,lift:.443-LEGS})});/* the long coat tails: cloth, swinging as he walks */
  return g}
