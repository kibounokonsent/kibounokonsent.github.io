/* ═════ セラフィム — 羽野 after the change ═════
   The user's own drawing (serafimu.svg, rasterised to SERAPH_PNG) is used as it is. It is cut into its six wings — wedges
   round the eye, split where the drawing has its gaps — and each wing is a bendable sheet hinged near the centre. The wings
   beat: a quicker down-and-forward stroke, a slower recovery, the tips lagging behind the roots so each one curls through the
   stroke, the three pairs following one another from the top down. The eye and the lace round it stay still on top. */
function seraphMesh(){
  const g=new THREE.Group(),C=new THREE.Group();C.position.y=2.35;g.add(C);
  const IW=1024,IH=978,EX=512,EY=509,S=4.4/IW;/* image size, the eye in it, world units per pixel */
  const tex=new THREE.TextureLoader().load(typeof SERAPH_PNG!=='undefined'?SERAPH_PNG:'');tex.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const D=Math.PI/180,uvOf=(x,y)=>[(EX+x/S)/IW,1-(EY-y/S)/IH];
  /* the wedges, in degrees clockwise from straight up: [from, to, the wing's own direction] */
  const WEDGES=[[-62,0,-18],[0,58,15],[58,125,87],[125,180,152],[180,233,205],[233,298,270]];
  const pair=c=>{const a=Math.abs(((c+180)%360+360)%360-180);return a<50?0:a<120?1:2};/* 0 the rising pair, 1 the side pair, 2 the falling pair */
  const R0=70*S,R1=525*S,NA=14,NR=16,wings=[];
  for(const [a0,a1,c] of WEDGES){const pos=[],uv=[],idx=[];
    for(let j=0;j<=NR;j++){const r=R0*.6+(R1-R0*.6)*Math.pow(j/NR,1.1);for(let i=0;i<=NA;i++){const a=(a0+(a1-a0)*i/NA)*D,x=Math.sin(a)*r,y=Math.cos(a)*r;pos.push(x,y,0);uv.push(...uvOf(x,y))}}
    for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const k=j*(NA+1)+i;idx.push(k,k+1,k+NA+2,k,k+NA+2,k+NA+1)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
    const m=new THREE.Mesh(geo,mat);m.renderOrder=1;m.frustumCulled=false;C.add(m);wings.push({m,base:Float32Array.from(pos),dir:[Math.sin(c*D),Math.cos(c*D)],pair:pair(c)})}
  /* the centre, still: the eye and its lace */
  {const geo=new THREE.CircleGeometry(R0*1.15,28),p=geo.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(...uvOf(p.getX(i),p.getY(i)));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const m=new THREE.Mesh(geo,mat);m.position.z=.02;m.renderOrder=3;C.add(m)}
  /* a soft light behind it that swells with each stroke */
  const gc=document.createElement('canvas');gc.width=gc.height=128;{const x=gc.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,252,240,.9)');gr.addColorStop(.35,'rgba(255,250,235,.35)');gr.addColorStop(1,'rgba(255,250,235,0)');x.fillStyle=gr;x.fillRect(0,0,128,128)}
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true,opacity:.35}));glow.scale.set(4.6,4.6,1);glow.position.z=-.3;glow.renderOrder=0;C.add(glow);
  /* one wingbeat: a smooth, even stroke */
  const beat=w=>Math.sin(w)+.1*Math.sin(2*w-.6);
  const HINGE=R0*1.05,A=.3,OM=.85,LAG=.8,PH=[0,.55,1.1];/* slow and wide-spaced: one beat every seven seconds or so, the wings never folding far */
  g.userData.tick=t=>{for(const o of wings){const P=o.m.geometry.attributes.position,b=o.base,[dx,dy]=o.dir,ph=PH[o.pair];
      for(let k=0;k<P.count;k++){const x=b[k*3],y=b[k*3+1],al=x*dx+y*dy,px=x-al*dx,py=y-al*dy;
        if(al<=HINGE){P.setXYZ(k,x,y,0);continue}
        const d=al-HINGE,f=d/(R1-HINGE),phi=A*beat(OM*t-ph-LAG*f)*(.5+.6*f)+.06;/* the tip trails the root, and bends further */
        const na=HINGE+d*Math.cos(phi);P.setXYZ(k,px+na*dx,py+na*dy,d*Math.sin(phi))}
      P.needsUpdate=true}
    C.position.y=2.35+beat(OM*t-.4)*.035;glow.material.opacity=.3+.12*beat(OM*t-.3);/* lifted on each downstroke */C.rotation.z=Math.sin(t*.23)*.025};
  g.userData.pose=()=>{};g.userData.core=C;g.userData.tick(0);
  return g}
