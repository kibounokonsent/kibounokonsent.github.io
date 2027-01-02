/* ═════ keeping it light ═════
   The picture is only 300 lines high; what cost time was everything round it: shaders rebuilt at every door, one draw call for
   every screw, and a ray cast through the whole room for every twitch of the mouse. */
/* shaders: three.js throws a shader away with the last material that used it, and each room is new materials. Keep them */
function keepPrograms(){const P=renderer.info.programs;if(P.length===keepPrograms.n)return;for(const p of P)if(!p.kept){p.kept=1;p.usedTimes++}keepPrograms.n=P.length}
/* and give every room one of a few fixed sets of lights, since a different count is a different shader */
function evenLights(sc){let sh=0,pl=0;sc.traverse(o=>{if(o.isPointLight)o.castShadow?sh++:pl++});const want=sh>=3?1:pl<=2?2:pl<=4?4:pl;for(let i=pl;i<want;i++){const l=new THREE.PointLight('#000',0,.01,2);l.position.set(0,-50,0);l.userData.pad=1;sc.add(l)}}
{const _p=prepShadows;prepShadows=function(sc,lc){_p(sc,lc);if(GFX())evenLights(sc)}}

/* one mesh for everything that stands still and is made of the same stuff. The separate pieces stay in the scene for the pointer to
   find, on a layer that is never drawn; one that moves, hides or changes colour goes back to being drawn by itself */
const LX=6,DRAWN=~(1<<LX);
const BATCH={src:[],sc:null};
function batchKey(m,o){const c=v=>v?v.getHexString():'';return[m.type,m.map?m.map.uuid:0,m.bumpMap?m.bumpMap.uuid:0,m.bumpScale||0,m.specularMap?m.specularMap.uuid:0,c(m.specular),m.shininess||0,m.side,m.alphaTest,m.flatShading?1:0,m.fog?1:0,m.vertexColors?1:0,m.polygonOffset?1:0,o.castShadow?1:0,o.receiveShadow?1:0].join('|')}
function shown(o){while(o){if(!o.visible)return false;o=o.parent}return true}
function batchScene(sc){BATCH.src=[];BATCH.sc=sc;if(!GFX())return;sc.updateMatrixWorld(true);const G=new Map(),tubes=new Set(E.lamps.map(l=>l.tube)),hall=E.kind==='hall';
  sc.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.layers.mask!==1||o.renderOrder||!o.frustumCulled||o.morphTargetInfluences&&o.morphTargetInfluences.length)return;const g=o.geometry,MM=[].concat(o.material),fc=Array.isArray(o.material);
    if(!MM.length||fc&&!g.groups.length||MM.some(m=>!m||m.transparent||tubes.has(m)||!(m.isMeshPhongMaterial||m.isMeshLambertMaterial)||m.emissiveMap||m.emissive&&m.emissive.getHex()||m.opacity<1||m.customProgramCacheKey()!=='retro'))return;
    const A=g.attributes;if(!A.position||!A.normal||A.position.count>5000||A.position.usage===THREE.DynamicDrawUsage||MM.some(m=>m.map&&!A.uv||m.vertexColors&&!A.color))return;
    if(o.matrixWorld.determinant()<=0||!shown(o))return;
    for(const gr of fc?g.groups:[null]){const mi=gr?gr.materialIndex:0,m=MM[mi];if(!m)continue;const k=batchKey(m,o)+(hall?'|'+Math.floor(o.matrixWorld.elements[14]/14):'');let a=G.get(k);if(!a)G.set(k,a=[]);a.push({o,m,gr,mi,fc})}});
  /* a box goes in whole or not at all */
  for(let again=1;again;){again=0;const lone=new Set();for(const[k,L]of G)if(L.length<2){L.forEach(q=>lone.add(q.o));G.delete(k)}if(lone.size)for(const[k,L]of G){const n=L.filter(q=>!lone.has(q.o));if(n.length!==L.length){again=1;G.set(k,n)}}}
  const n3=new THREE.Matrix3();
  for(const L of G.values()){if(!L.length)continue;let nv=0,ni=0;for(const {o,gr} of L){nv+=o.geometry.attributes.position.count;ni+=gr?gr.count:o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}
    const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*3),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,t=0;const geo=new THREE.BufferGeometry(),recs=[];
    for(const {o,m:M0,gr,mi,fc} of L){const g=o.geometry,A=g.attributes,p=A.position,q=A.normal,u=A.uv,cl=M0.vertexColors?A.color:null,e=o.matrixWorld.elements,cc=M0.color;n3.getNormalMatrix(o.matrixWorld);const n=n3.elements,cnt=p.count,t0=t;
      for(let i=0;i<cnt;i++){const j=v+i,x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=q.getX(i),b=q.getY(i),c=q.getZ(i);P[j*3]=e[0]*x+e[4]*y+e[8]*z+e[12];P[j*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[j*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
        const X=n[0]*a+n[3]*b+n[6]*c,Y=n[1]*a+n[4]*b+n[7]*c,Z=n[2]*a+n[5]*b+n[8]*c,l=1/(Math.hypot(X,Y,Z)||1);N[j*3]=X*l;N[j*3+1]=Y*l;N[j*3+2]=Z*l;if(u){U[j*2]=u.getX(i);U[j*2+1]=u.getY(i)}
        C[j*3]=cc.r*(cl?cl.getX(i):1);C[j*3+1]=cc.g*(cl?cl.getY(i):1);C[j*3+2]=cc.b*(cl?cl.getZ(i):1)}
      {const ix=g.index,s0=gr?gr.start:0,s1=gr?gr.start+gr.count:ix?ix.count:cnt;for(let i=s0;i<s1;i++)I[t++]=(ix?ix.getX(i):i)+v}v+=cnt;
      recs.push({o,geo,a:t0,b:t,m:e.slice(),c:cc.getHex(),mp:M0.map,mt:M0,mi,fc,pv:p.version,g,on:1})}
    geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));geo.setAttribute('uv',new THREE.BufferAttribute(U,2));geo.setAttribute('color',new THREE.BufferAttribute(C,3));geo.setIndex(new THREE.BufferAttribute(I,1));
    const m=retro(L[0].m.clone());m.color.set('#fff');m.vertexColors=true;const b=new THREE.Mesh(geo,m);b.castShadow=L[0].o.castShadow;b.receiveShadow=L[0].o.receiveShadow;b.matrixAutoUpdate=false;b.raycast=()=>{};b.userData.nohit=b.userData.batch=1;sc.add(b);
    for(const r of recs){r.o.layers.set(LX);BATCH.src.push(r)}}}
function batchSync(sc){if(BATCH.sc!==sc)return;let any=0;for(const r of BATCH.src){if(!r.on)continue;const o=r.o,e=o.matrixWorld.elements,m=r.m,M=r.fc?o.material[r.mi]:o.material;let same=M===r.mt&&M.map===r.mp&&o.geometry===r.g&&r.g.attributes.position.version===r.pv&&M.color.getHex()===r.c&&!M.transparent&&!(M.emissive&&M.emissive.getHex());
    if(same)for(let i=0;i<15;i++)if(Math.abs(e[i]-m[i])>1e-5){same=false;break}
    if(same&&shown(o))continue;any=1;for(const q of BATCH.src)if(q.o===o&&q.on){q.on=0;const ix=q.geo.index;ix.array.fill(0,q.a,q.b);ix.needsUpdate=true}o.layers.set(0)}
  if(any)BATCH.src=BATCH.src.filter(r=>r.on)}
{const _b=buildLoc;buildLoc=function(lc){_b(lc);batchScene(E.sc)}}
/* a new floor: the pictures of the last one leave the graphics memory (they come back by themselves if they are needed) */
{let L0=null;const _b=buildLoc;buildLoc=function(lc){const L=S?S.layer:null;if(L0!==null&&L!==null&&L!==L0)TC.forEach(t=>t.dispose());L0=L;_b(lc)}}
