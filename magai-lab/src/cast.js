/* ═════ the cast, in the memories ═════
   The people in a memory are the real models (cain.js, hano.js, raoul.js, staff.js), not stand-ins. Their faces are never
   shown: the face is taken off and the same static as everywhere else sits in its place, framed by their own hair.
   cast(c, who, x, z, turn, {pose, after}) puts one in the scene; pose is one of the rig's movements ('none', 'walk', …) and
   after(bones, t) can bend them further each frame (a hand raised to vote, a nod while talking); sit: the seat height, to sit
   them down on a chair placed at the same spot. */
function castMesh(id){if(id==='cain')return cainMesh();if(id==='hano')return hanoMesh();if(id==='raoul')return raoulMesh();if(/^bg\d+$/.test(id))return bgStaffMesh(+id.slice(2));return staffMesh(id)}
/* cloth and hair for people: folds worked out from where on the body a point is, so they stay put as it moves; the undersides
   darker, a thin cold edge of light that lifts a dark figure off a dark wall, and strands in the hair */
/* the fringe throws a shadow across the brow and eyes, with a ragged lower edge; below it the face is clear */
function browShade(x,cx,low,sd=1){x.fillStyle='rgba(128,84,76,.30)';x.beginPath();x.moveTo(cx-30,4);x.lineTo(cx-30,low-2);const Z=[[-22,2],[-15,4.5],[-11,1.5],[-6,3.2],[-2.5,-1.5],[1,4],[5,.5],[9,3.8],[14,1],[19,4.2],[26,0],[30,-1]];for(const[a,b]of Z)x.lineTo(cx+a*sd,low+b);x.lineTo(cx+30*sd,4);x.closePath();x.fill()}
function figMat(m0,hair){const o={};for(const k of['map','color','side','vertexColors','transparent','opacity','alphaTest','emissive','emissiveMap','skinning','morphTargets','depthWrite','flatShading'])if(m0[k]!==undefined)o[k]=m0[k];
  for(const k in o)if(o[k]===undefined||o[k]===null)delete o[k];if(hair)o.side=THREE.DoubleSide;const m=new THREE.MeshPhongMaterial(o);m.specular.set(hair?'#000000':'#0c0c0c');m.shininess=8;
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBP;varying float vUp;'+(hair?'attribute vec4 aH;varying vec4 vH;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvBP=position;'+(hair?'vH=aH;':'')).replace('#include <fog_vertex>','#include <fog_vertex>\nvUp=(vec4(transformedNormal,0.)*viewMatrix).y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBP;varying float vUp;'+(hair?'varying vec4 vH;':'')).replace('#include <color_fragment>','#include <color_fragment>\n'+(hair?
      `{vec3 k=diffuseColor.rgb;float a=atan(vBP.x,vBP.z);
        if(vH.x==0.)k*=.95+.07*sin(a*61.+vBP.y*37.)*sin(a*23.-vBP.y*11.);else{
          /* combed lines running down the lock, and one band of light round the head with a toothed edge, as hair is drawn */
          float x=vH.x*6.2832,far=smoothstep(.9,.25,fwidth(vH.x)*4.);float ln=smoothstep(.55,.95,sin(x*2.+sin(vH.y*3.+x)*.5))*.5+smoothstep(.7,.98,sin(x*3.3+1.7))*.5;k*=1.-.3*ln*far*smoothstep(1.05,.3,vH.y);
          float tooth=abs(fract(vH.x*2.+.25)-.5)*.13+abs(fract(vH.x*.73)-.5)*.11,d=vH.z,s=smoothstep(-.11+tooth,-.085+tooth,d)*smoothstep(.115-tooth*.5,.085-tooth*.5,d)*vH.w;
          float L=dot(k,vec3(.3,.59,.11));k=mix(k,mix(k*1.9+vec3(.016,.02,.034),mix(k,vec3(1.),.42),smoothstep(.04,.35,L)),min(1.,s*1.35));
          if(!gl_FrontFacing&&vH.x>0.)k*=.55;}
        diffuseColor.rgb=k;}`:
      `{vec3 p=vBP,k=diffuseColor.rgb;float lum=dot(k,vec3(.3,.59,.11));float skin=smoothstep(.1,.22,k.r-k.b)*step(.12,lum);
        float w=p.y*44.+sin(p.x*17.+p.z*13.)*2.3+sin(p.y*10.+p.x*8.)*1.8,n=sin(p.x*29.+p.y*8.)*sin(p.y*21.-p.z*17.);
        /* folds are only where cloth folds — the crook of the elbow, the waist, the back of the knee, over the shoe — and they are soft */
        float at=max(max(exp(-pow((p.y-1.44)/.07,2.))*smoothstep(.2,.24,abs(p.x)),exp(-pow((p.y-1.33)/.09,2.))*.6*step(abs(p.x),.2)),max(exp(-pow((p.y-.66)/.08,2.)),exp(-pow((p.y-.17)/.06,2.))));
        float cr=smoothstep(.3,1.,sin(w))*smoothstep(-.4,.5,n)*at;float f=1.-.17*cr;f*=mix(.8,1.,smoothstep(.1,.9,p.y));diffuseColor.rgb*=mix(f,1.,skin)*mix(1.,.9,smoothstep(.4,.8,lum))*mix(vec3(1.),vec3(1.07,.985,.94),skin);}`))
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`/* light in flat steps with a clean edge, as the drawings are shaded: each step half as bright again as the one below, the lower ones a little colder */
        {vec3 Wt=vec3(.3,.59,.11);float L=log2(max(dot(outgoingLight,Wt),1e-4)/max(dot(diffuseColor.rgb,Wt),1e-4)),k=L*1.35+.15,fl=floor(k),q=(fl+smoothstep(.45,.55,k-fl)-.15)/1.35;outgoingLight*=exp2(q-L)*mix(vec3(.94,.96,1.07),vec3(1.),smoothstep(-2.2,-.6,q));}
        gl_FragColor = vec4( outgoingLight, diffuseColor.a );`)
      .replace('#include <dithering_fragment>',`{float up=.5+.5*vUp;gl_FragColor.rgb*=.86+.2*up;float e=clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);/* a hair below zero here would be NaN after pow, and the bloom would spread it over the whole picture */gl_FragColor.rgb+=vec3(.5,.58,.7)*pow(e,3.2)*(.035+.2*dot(gl_FragColor.rgb,vec3(.34)));}\n#include <dithering_fragment>`)};
  m.customProgramCacheKey=()=>'fig'+(hair?1:0);return m}
/* half facet, half rounded: the planes of the body still show, but light no longer breaks into hard patches on a sleeve */
function softNormals(g){if(g.userData.soft||!g.attributes.normal)return;g.userData.soft=1;const P=g.attributes.position,N=g.attributes.normal,S={},K=i=>(P.getX(i)*500|0)+','+(P.getY(i)*500|0)+','+(P.getZ(i)*500|0);for(let i=0;i<P.count;i++){const s=S[K(i)]||(S[K(i)]=[0,0,0]);s[0]+=N.getX(i);s[1]+=N.getY(i);s[2]+=N.getZ(i)}
  for(let i=0;i<P.count;i++){const s=S[K(i)],l=Math.hypot(...s)||1,x=N.getX(i)*.06+s[0]/l,y=N.getY(i)*.06+s[1]/l,z=N.getZ(i)*.06+s[2]/l,q=Math.hypot(x,y,z)||1;N.setXYZ(i,x/q,y/q,z/q)}N.needsUpdate=true}
function figDress(root,head){if(!GFX())return;root.traverse(o=>{if(o.isSkinnedMesh)softNormals(o.geometry)});const done=new Map(),inHead=o=>{for(let p=o;p&&p!==root;p=p.parent)if(p===head)return true;return false};
  root.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||!o.material.isMeshLambertMaterial||o.material.transparent)return;const h=!!o.userData.hair,k=o.material.uuid+(h?1:0);if(!done.has(k))done.set(k,figMat(o.material,h));o.material=done.get(k)})}
/* the face is never seen, but the head is there: the same head with nothing painted on it, and the static drawn over its front, following its
   round, so it holds from the side too */
function blankHead(head,hm,hex){let col=hex;if(!col){const im=hm.material.map&&hm.material.map.image;try{const d=im.getContext('2d').getImageData(3,im.height>>1,1,1).data;col='rgb('+d[0]+','+d[1]+','+d[2]+')'}catch(e){col='#e3cfbd'}}
  const b=new THREE.Mesh(hm.geometry,new THREE.MeshLambertMaterial({color:new THREE.Color(col).convertSRGBToLinear()}));b.position.copy(hm.position);b.rotation.copy(hm.rotation);b.scale.copy(hm.scale);b.userData.hair=1;b.raycast=()=>{};hm.visible=false;head.add(b);return b}
function hideFace(head,hm){const G=hm.geometry,key=G.uuid;let g=hideFace.C&&hideFace.C[key];if(!g){const A=G.attributes.position,N=G.attributes.normal,p=[],uv=[];let hi=-9,lo=9;for(let i=0;i<A.count;i++){hi=Math.max(hi,A.getY(i));lo=Math.min(lo,A.getY(i))}const H=hi-lo,y0=lo-.13*H,y1=lo+.93*H,S=1.72;
    for(let i=0;i<A.count;i+=3){let ok=false;const t=[];for(let k=0;k<3;k++){const x=A.getX(i+k),y=A.getY(i+k),z=A.getZ(i+k),az=Math.atan2(x,z+.02*H);if(Math.abs(az)<S*.8)ok=true;t.push([x+N.getX(i+k)*.0045,y+N.getY(i+k)*.0045,z+N.getZ(i+k)*.0045,.5+az/(2*S),(y-y0)/(y1-y0)])}if(!ok||t.some(q=>q[3]<.01||q[3]>.99))continue;for(const q of t){p.push(q[0],q[1],q[2]);uv.push(q[3],q[4])}}
    g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));(hideFace.C=hideFace.C||{})[key]=g}
  const sp=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:hazeTex(),transparent:true,alphaTest:.5,fog:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));sp.position.copy(hm.position);sp.rotation.copy(hm.rotation);sp.scale.copy(hm.scale);sp.raycast=()=>{};head.add(sp);return sp}
function cast(c,id,x0,z0,ry,o={}){const g=c.g(x0,0,z0,ry),m=castMesh(id);g.add(m);g.userData.fig=m;giveHands(m);if(STAFF[id]&&STAFF[id].kid&&!m.userData.kid){m.userData.kid=1;m.userData.head.scale.multiplyScalar(1.36);m.userData.head.position.y+=.03;m.scale.x*=1.2;m.scale.z*=1.2;m.scale.y*=.94}/* children: a bigger head on a small body */const noFace=!!(m.userData.face&&m.userData.head);/* 0001 has no face to hide */if(noFace)m.userData.blank=blankHead(m.userData.head,m.userData.face);figDress(m,m.userData.head);c.contact(.85,.6,0,0,.7,g);
  if(noFace)hideFace(m.userData.head,m.userData.face);
  m.traverse(o2=>{if(o2.isMesh)o2.raycast=()=>{}});/* nothing in a memory can be clicked */
  const mode=o.pose||'none';
  /* sitting: thighs level, shins down, the whole body lowered until the seat is under it */
  if(o.sit!==undefined){const inner=o.after;let drop=null;o.after=(b,t,mm)=>{for(const sd of['L','R']){b['thigh'+sd].rotation.set(-1.5,0,sd==='L'?.06:-.06);b['shin'+sd].rotation.set(1.45,0,0);b['foot'+sd].rotation.set(.05,0,0)}b.hips.rotation.set(0,0,0);b.spine.rotation.x+=-.05;
      if(drop===null){mm.updateMatrixWorld(true);const hp=new THREE.Vector3().setFromMatrixPosition(b.hips.matrixWorld);g.worldToLocal(hp);drop=o.sit+.11-hp.y;g.position.y=drop}
      if(inner)inner(b,t,mm)}}
  c.anim((dt,t)=>{if(!g.parent)return false;if(m.userData.pose)m.userData.pose(mode,t);{const b=m.userData.bones;if(b&&b.armL&&mode==='none'){/* at rest the arms hang, the elbows give a little, and they breathe */b.armR.rotation.z-=.07;b.armL.rotation.z+=.07;b.foreL.rotation.x-=.14;b.foreR.rotation.x-=.1;const br=Math.sin(t*1.25+x0*3);b.chest.rotation.x+=br*.012;b.neck.rotation.x-=br*.008}}if(o.after&&m.userData.bones)o.after(m.userData.bones,t,m);if(m.userData.tick)m.userData.tick(t);HZ.t+=dt;if(HZ.t>.09){HZ.t=0;hazeDraw()}return true});
  return g}
/* small movements shared by the scenes */
const CASTMOVE={
  talk:(ph=0)=>(b,t)=>{b.head.rotation.x+=Math.max(0,Math.sin(t*2.1+ph))*.06;b.head.rotation.z+=Math.sin(t*.7+ph)*.03},/* nodding along while talking */
  laugh:(ph=0)=>(b,t)=>{const k=Math.max(0,Math.sin(t*.8+ph));b.chest.rotation.x+=k*.06+Math.max(0,Math.sin(t*9))*k*.02;b.head.rotation.x-=k*.08},/* shoulders shaking a little */
  vote:(delay=0)=>{let t0=null;return(b,t)=>{if(t0===null)t0=t;const k=Math.min(1,Math.max(0,(t-t0-delay)/1.2)),e=k*k*(3-2*k);b.armR.rotation.z+=e*2.35;b.armR.rotation.x-=e*.25;b.foreR.rotation.z+=e*.25;b.foreR.rotation.x=b.foreR.rotation.x*(1-e)}},/* a hand going up */
  lookDown:()=>(b,t)=>{b.neck.rotation.x+=.25;b.head.rotation.x+=.15}};
