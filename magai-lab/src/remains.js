/* ═════ the people who burned ═════
   Checked against forensic descriptions of fire deaths before building: heat shrinks the muscles and the bigger flexors win,
   so the body ends in the "pugilistic attitude" — elbows and wrists bent with the fists drawn up in front of the chest, hips
   and knees drawn up, the head often pulled back. The skin chars black, greasy where it caught the light, and splits in lines
   (heat fractures) that show red-brown tissue beneath; the limbs thin and go knotted; scraps of clothing stay fused to the
   skin; the hair is gone to a black crust. The floor under a body is stained with soot and burnt fat.
   They are placed as bodies actually come to rest: on the floor, or slumped sitting with the back against a wall — and each
   one is settled after posing, so nothing sinks into the floor or a wall and nothing hangs in the air.
   More are found with every death (S.deaths). */
const CHART=(()=>{const im=new Image();im.src=CHAR_PNG;const t=new THREE.Texture(im);im.onload=()=>{t.needsUpdate=true;E.dirty=true};t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.encoding=THREE.sRGBEncoding;return t})();
const STAINT=(()=>{const im=new Image();im.src=STAIN_PNG;const t=new THREE.Texture(im);im.onload=()=>{t.needsUpdate=true;E.dirty=true};t.magFilter=t.minFilter=THREE.NearestFilter;return t})();
const BUGTEX={};function bugTex(k){if(BUGTEX[k])return BUGTEX[k];const im=new Image();im.src=BUG_PNG[k];const t=new THREE.Texture(im);im.onload=()=>{t.needsUpdate=true};t.magFilter=t.minFilter=THREE.NearestFilter;t.encoding=THREE.sRGBEncoding;return BUGTEX[k]=t}
/* where they lie. lie: [x, z, turn, roll]. wall: back against a wall — w L/R/B (left x=-W/2, right x=+W/2, back z=0 in a
   room; in a corridor only L/R), t = where along that wall. from: the death from which it is there */
const REMAINS={
  cell:[{wall:'B',t:-.2,from:3}],
  b2:[{lie:[-.35,-8.5,.08,0],from:0},{wall:'R',t:-19.5,from:2}],
  duty:[{lie:[.6,1.5,1.1,.3],from:0}],
  b1:[{wall:'L',t:-6.2,from:1}],
  lab:[{lie:[-1.1,1.4,.7,-.3],from:0}],
  lounge:[{lie:[1.5,1.5,-.6,0],from:0},{wall:'L',t:2.3,from:4}],
  lobby:[{wall:'B',t:2.1,from:0}],
  cafe:[{lie:[-1.5,1.7,1.9,.25],from:2}],
  office:[{wall:'R',t:1.4,from:1}]};
/* poses: the same flexion either way — only the hips and the back differ between lying and sitting */
function charPose(v,sit){return{hips:[sit?0:-.15,0,0],spine:[sit?.32:-.05,0,v*2],chest:[sit?.18:.1,0,0],neck:[sit?.35:-.35,0,0],head:[sit?.3:-.3,v*4,sit?.35:.1],/* pulled back on the floor; dropped forward and to one side against a wall */
  armL:[-.5-v,.2,-.12],foreL:[-1.95,0,.25],handL:[-.7,0,0],armR:[-.4+v,-.2,.14],foreR:[-2.05,0,-.25],handR:[-.75,0,0],/* elbows, wrists bent: fists up before the chest */
  thighL:sit?[-1.85+v,0,-.2]:[-.42+v,0,-.18],shinL:sit?[.75,0,0]:[.95,0,0],footL:[.45,0,0],thighR:sit?[-1.7-v,0,.22]:[-.3-v,0,.16],shinR:sit?[.45,0,0]:[.75,0,0],footR:[.4,0,0]}}
/* the body itself: thinner than the living, its surface knotted (each vertex pushed in or out by a little noise), the head a
   shrunken black lump, a few scraps of cloth fused to the chest and hips */
const CHARGEO={};function charGeo(seed){const k=seed%3;if(CHARGEO[k])return CHARGEO[k];const BP=bodyPrims({lift:.44,w:.66+k*.04,male:.6});const g0=lpBody(BP,{key:'remainsBase'+k});const geo=g0.clone();
  geo.computeVertexNormals();const P=geo.attributes.position,N=geo.attributes.normal,uv=[];
  const nz=(x,y,z)=>Math.sin(x*41+y*13)*Math.sin(y*37-z*29)*Math.sin(z*43+x*17);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),d=nz(x+k,y,z)*.012-.006;P.setXYZ(i,x+N.getX(i)*d,y+N.getY(i)*d,z+N.getZ(i)*d);uv.push(x*3.1+z*2.3,y*3.1)}
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return CHARGEO[k]={geo,BP}}
function charredBody(c,seed,sit){const g=c.g(0,0,0,0),U=.44,{geo,BP}=charGeo(seed);
  const mat=new THREE.MeshPhongMaterial({map:CHART,color:'#ffffff',specular:'#1a1410',shininess:30});/* black, and greasy where the light finds it */
  const F=new THREE.Group(),body=new THREE.Mesh(geo,mat);F.add(body);
  const hg=headGeo({key:'remainsHead',prof:1,lower:.9}).clone(),hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const s=1+Math.sin(hp.getX(i)*60+hp.getY(i)*40)*Math.sin(hp.getZ(i)*55)*.06;hp.setXYZ(i,hp.getX(i)*s,hp.getY(i)*s,hp.getZ(i)*s)}hg.computeVertexNormals();
  const head=new THREE.Group(),hm=new THREE.Mesh(hg,mat);hm.scale.set(.86,.9,.88);head.add(hm);head.position.set(0,2.07+(U-.443),.022);F.add(head);F.userData.head=head;F.userData.face=hm;
  /* scraps of clothing: a burnt coat or shirt, greyed by ash, stuck to the chest and the hips */
  const cloth=new THREE.MeshLambertMaterial({color:['#3a3733','#4a443c','#2e2c2a'][seed%3],side:THREE.DoubleSide});const scraps=[];
  for(const [x,y,z,w,h,ry] of[[.05,1.42,.13,.16,.2,.1],[-.1,1.25,.14,.12,.14,-.2],[.12,.98,.12,.14,.1,.3],[-.08,1.6,-.12,.14,.12,Math.PI]]){const sc=new THREE.Mesh(new THREE.PlaneGeometry(w,h,2,2),cloth);const sp=sc.geometry.attributes.position;for(let i=0;i<sp.count;i++)sp.setZ(i,(Math.random()-.5)*.012);sc.position.set(x,y-.443+U,z);sc.rotation.set(0,ry,(Math.random()-.5)*.6);F.add(sc);scraps.push([sc,y>1.1?'chest':'hips'])}
  const v=((seed%7)-3)*.03;
  rigFigure(F,body,{U,W:.75,prims:BP,rest:charPose(v,sit),attach:scraps});F.userData.pose('none',0);F.scale.setScalar(.94);
  const hold=new THREE.Group();hold.add(F);g.add(hold);
  F.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});return{g,F,hold}}
/* settle a body: points round it (joints with their thickness), so it can be pushed clear of the floor and walls */
function bodyPts(F,g){const B=F.userData.bones,out=[];g.updateMatrixWorld(true);const R={head:.1,neck:.06,chest:.13,spine:.12,hips:.13,armL:.05,armR:.05,foreL:.045,foreR:.045,handL:.045,handR:.045,thighL:.075,thighR:.075,shinL:.055,shinR:.055,footL:.05,footR:.05};
  for(const n in R){if(!B[n])continue;const p=B[n].getWorldPosition(new THREE.Vector3());out.push({n,p,r:R[n]})}
  for(const a of['footL','footR']){const q=new THREE.Vector3(0,-.04,.14).applyMatrix4(B[a].matrixWorld);out.push({n:a+'T',p:q,r:.035})}/* the toes too */
  return out}
function placeRemains(c,lc,id){const list=REMAINS[id];if(!list||!S||lc.type==='view')return;const here=list.filter(r=>(S.deaths||0)>=r.from);if(!here.length)return;
  const W=lc.W||3,inX=W/2-.02;const swarm=[],flies=[],spots=[];let seed=hash(id);
  /* the furniture already in the room: a body must not end up inside a desk, a bed or a chair */
  c.sc.updateMatrixWorld(true);const obs=[];c.sc.traverse(o=>{if(!o.isMesh||!o.visible||o.isSkinnedMesh)return;const bb=new THREE.Box3().setFromObject(o);const sz=bb.getSize(new THREE.Vector3());
    if(sz.x>2.4&&sz.z>2.4||sz.x>2.4&&sz.y>2||sz.z>2.4&&sz.y>2)return;/* floor, ceiling, walls */if(bb.max.y<.04||bb.min.y>1.6)return;/* papers on the floor, lamps overhead */obs.push(bb)});
  const hits=(F,g)=>{let n=0;for(const q of bodyPts(F,g)){const sph=new THREE.Sphere(q.p,q.r*.9);for(const bb of obs)if(bb.intersectsSphere(sph))n++}return n};
  for(const r of here){seed=(seed*16807)%2147483647;const sit=!!r.wall;const {g,F,hold}=charredBody(c,seed,sit);
    if(sit){/* back to the wall, facing into the room */const t=r.t;if(r.wall==='L'){g.position.set(-W/2+.3,0,t);g.rotation.y=PI/2}else if(r.wall==='R'){g.position.set(W/2-.3,0,t);g.rotation.y=-PI/2}else{g.position.set(t,0,.3);g.rotation.y=0}
      hold.rotation.x=-.12;/* the trunk leans back into the wall a little */}
    else{const [x0,z0,ry,roll]=r.lie;g.position.set(x0,0,z0);g.rotation.y=ry;F.rotation.x=-PI/2;F.position.set(0,0,.95);hold.rotation.z=roll||0;
      /* tip it about its width until the back of the head and the feet both rest on the floor */
      for(let it=0;it<6;it++){g.updateMatrixWorld(true);const B=F.userData.bones,wp=n=>g.worldToLocal(B[n].getWorldPosition(new THREE.Vector3()));const hd=wp('head'),ft=wp('footL').add(wp('footR')).multiplyScalar(.5);hold.rotation.x+=Math.atan2(ft.y-hd.y,Math.max(.5,hd.distanceTo(ft)))*(hd.z<ft.z?1:-1)*.9}}
    /* then push it clear: up off the floor until its lowest point just touches, and away from any wall it has gone into */
    const settle=()=>{for(let it=0;it<3;it++){const pts=bodyPts(F,g);let lo=9,dx=0,dz=0;for(const q of pts){lo=Math.min(lo,q.p.y-q.r);
        if(q.p.x-q.r<-inX)dx=Math.max(dx,-inX-(q.p.x-q.r));if(q.p.x+q.r>inX)dx=Math.min(dx,inX-(q.p.x+q.r));
        if(lc.type==='room'&&q.p.z-q.r<.02)dz=Math.max(dz,.02-(q.p.z-q.r))}
      g.position.y+=-lo+.005;g.position.x+=dx;g.position.z+=dz}};settle();
    if(sit){/* and back until it touches the wall it leans on: nothing in between */const pts=bodyPts(F,g);let gap=9;for(const q of pts){const d=r.wall==='L'?(q.p.x-q.r)+W/2:r.wall==='R'?W/2-(q.p.x+q.r):(q.p.z-q.r);gap=Math.min(gap,d)}
      const back=new THREE.Vector3(0,0,-1).applyAxisAngle(new THREE.Vector3(0,1,0),g.rotation.y);g.position.addScaledVector(back,gap-.015);settle()}
    /* if it has landed in furniture, look nearby for a clear spot: along the wall for one sitting, round about for one lying */
    if(hits(F,g)){const p0=g.position.clone(),r0=g.rotation.y;let best=null,bn=hits(F,g);
      const tries=sit?[.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2,-2].map(d=>[d,0,0]):[...Array(36)].map((_,i)=>{const a=i*2.4,rr=.35+i*.06;return[Math.cos(a)*rr,Math.sin(a)*rr,(i%4)*.8]});
      for(const [a,b,dr] of tries){if(sit){const al=new THREE.Vector3(1,0,0).applyAxisAngle(new THREE.Vector3(0,1,0),r0);g.position.copy(p0).addScaledVector(al,a)}else{g.position.set(p0.x+a,p0.y,p0.z+b);g.rotation.y=r0+dr}
        settle();const n=hits(F,g);if(n<bn){bn=n;best=[g.position.clone(),g.rotation.y]}if(n===0)break}
      if(best){g.position.copy(best[0]);g.rotation.y=best[1]}}
    g.updateMatrixWorld(true);
    const sp=bodyPts(F,g),cen=sp.find(q=>q.n==='hips').p;/* the stain under it */
    const st=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:STAINT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));st.rotation.x=-PI/2;st.rotation.z=seed%6;st.position.set(cen.x,.006,cen.z);st.renderOrder=1;st.raycast=()=>{};c.sc.add(st);
    /* maggots at the belly, where the char is split; flies over it */
    const bel=sp.find(q=>q.n==='spine').p;const mg=new THREE.SpriteMaterial({map:bugTex('maggot'),transparent:true,alphaTest:.5,color:'#d8d2c0'});
    for(let i=0;i<26;i++){const s=new THREE.Sprite(mg);s.scale.set(.07,.07,1);c.sc.add(s);swarm.push({s,cx:bel.x,cz:bel.z,a:Math.random()*PI*2,r:Math.random()*.18,ph:Math.random()*7,y:bel.y+.06+Math.random()*.05})}
    const fm=new THREE.SpriteMaterial({map:bugTex('fly'),transparent:true,alphaTest:.5});
    for(let i=0;i<5;i++){const s=new THREE.Sprite(fm);s.scale.set(.045,.045,1);c.sc.add(s);flies.push({s,cx:bel.x,cz:bel.z,y0:bel.y+.4,ph:Math.random()*20,sp:2+Math.random()*2})}
    spots.push(bel.clone())}
  c.anim((dt,t)=>{for(const o of swarm){o.a+=dt*.15*Math.sin(o.ph+t*.2);o.s.position.set(o.cx+Math.cos(o.a)*o.r,o.y+Math.sin(t*3+o.ph)*.004,o.cz+Math.sin(o.a)*o.r);o.s.scale.x=.07*(1+.25*Math.sin(t*8+o.ph))}
    for(const f of flies){const k=t*f.sp+f.ph;f.s.position.set(f.cx+Math.sin(k*1.3)*.35+Math.sin(k*5.1)*.05,f.y0+Math.sin(k*.9)*.22+Math.sin(k*6.7)*.04,f.cz+Math.cos(k*1.1)*.35)}
    if(E.cam){let d=99;for(const p of spots)d=Math.min(d,E.cam.position.distanceTo(p));buzzSet(Math.max(0,1-d/4.5))}return true})}
/* the buzzing: two detuned saws through a band-pass, trembling in pitch, louder the closer you are */
const BUZZ={};function buzzSet(v){const ac=AU.ctx;if(!ac||!AU.m)return;if(!BUZZ.g){BUZZ.g=ac.createGain();BUZZ.g.gain.value=0;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=2.2;bp.connect(BUZZ.g);BUZZ.g.connect(AU.m);
    for(const f of[182,197]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=7+Math.random()*5;lg.gain.value=14;lfo.connect(lg);lg.connect(o.frequency);lfo.start();o.connect(bp);o.start()}}
  BUZZ.g.gain.setTargetAtTime(v*v*.16,ac.currentTime,.15)}
/* ═════ insects everywhere ═════
   A burnt building left for years has them in every room, not only on the bodies: cockroaches and beetles running along the
   skirting and the floor, now and then across a wall, stopping and darting the way they do; flies circling the lamps that
   still work and resting on the walls; a few maggots in the corners where something soft was left. Same photographed,
   retro-reduced insects as the rest. More of them each death. */
function placeAmbientBugs(c,lc){if(!S||!lc||(lc.type!=='room'&&lc.type!=='hall'))return;
  const W=lc.W||3,H=lc.H||2.6,room=lc.type==='room',zA=room?0:lc.z1,zB=room?(lc.D||4):lc.z0,n=Math.round((room?5:7)+(S.deaths||0)*1.5+S.layer*2);
  const crawl=[],flies=[],mk=(k,s)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s*1.5,s),new THREE.MeshBasicMaterial({map:bugTex(k),transparent:true,alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}));m.raycast=()=>{};c.sc.add(m);return m};
  const rz=()=>zA+.15+Math.random()*(zB-zA-.3);
  for(let i=0;i<n;i++){const k=Math.random()<.65?'roach':'beetle',m=mk(k,k==='roach'?.08:.06);/* a little larger than life, or the low resolution swallows them */
    /* where it crawls: mostly the floor, close to the walls; sometimes up a wall */const wall=Math.random()<.3?(Math.random()<.5?-1:1):0;
    crawl.push({m,wall,x:wall?wall*(W/2-.004):(Math.random()<.6?(Math.random()<.5?-1:1)*(W/2-.08-Math.random()*.3):(Math.random()-.5)*W*.8),y:wall?.2+Math.random()*1.4:.004,z:rz(),a:Math.random()*PI*2,run:0,wait:Math.random()*4,sp:.25+Math.random()*.25})}
  /* maggots in a corner or two */
  const mm=new THREE.SpriteMaterial({map:bugTex('maggot'),transparent:true,alphaTest:.5,color:'#cfc8b4'});const mag=[];
  for(let j=0;j<(room?1:2)+(S.deaths>2?1:0);j++){const cx=(Math.random()<.5?-1:1)*(W/2-.15),cz=rz();for(let i=0;i<10;i++){const s=new THREE.Sprite(mm);s.scale.set(.06,.06,1);c.sc.add(s);mag.push({s,cx,cz,a:Math.random()*7,r:Math.random()*.1,ph:Math.random()*7})}}
  /* flies round the lamps that are lit, and a few resting on the walls */
  const fm=new THREE.SpriteMaterial({map:bugTex('fly'),transparent:true,alphaTest:.5});
  const lit=E.lamps.filter(l=>l.lit||l.light).map(l=>l.pos);for(const p of lit.slice(0,4))for(let i=0;i<3;i++){const s=new THREE.Sprite(fm);s.scale.set(.04,.04,1);c.sc.add(s);flies.push({s,p,ph:Math.random()*20,sp:1.5+Math.random()*2,r:.18+Math.random()*.2})}
  for(let i=0;i<3;i++){const m=mk('fly',.035);const sd=Math.random()<.5?-1:1;m.position.set(sd*(W/2-.004),.8+Math.random()*1.2,rz());m.rotation.y=sd*PI/2;m.rotation.z=Math.random()*6}
  c.anim((dt,t)=>{for(const b of crawl){/* stop, then a dash, turning a little; turn back off the walls' edges */
      if(b.wait>0)b.wait-=dt;else{if(b.run<=0){b.run=.3+Math.random()*1.2;b.a+=(Math.random()-.5)*1.6}b.run-=dt;if(b.run<=0)b.wait=.5+Math.random()*3;
        const d=b.sp*dt;if(b.wall){b.y+=Math.sin(b.a)*d;b.z+=Math.cos(b.a)*d;if(b.y<.05||b.y>H-.1)b.a=-b.a}else{b.x+=Math.cos(b.a)*d;b.z+=Math.sin(b.a)*d;if(Math.abs(b.x)>W/2-.05)b.a=PI-b.a}
        if(b.z<zA+.05||b.z>zB-.05)b.a=b.wall?PI-b.a:-b.a;b.x=Math.max(-W/2+.04,Math.min(W/2-.04,b.x));b.z=Math.max(zA+.04,Math.min(zB-.04,b.z))}
      const tw=(b.wait>0?0:Math.sin(t*40+b.z*9)*.15);
      if(b.wall){b.m.position.set(b.x,b.y,b.z);b.m.rotation.set(0,b.wall*PI/2,0);b.m.rotateZ(-b.wall*(b.a)+tw)}else{b.m.position.set(b.x,b.y,b.z);b.m.rotation.set(-PI/2,0,-b.a+tw)}}
    for(const o of mag){o.a+=dt*.2*Math.sin(o.ph+t*.3);o.s.position.set(o.cx+Math.cos(o.a)*o.r,.02,o.cz+Math.sin(o.a)*o.r);o.s.scale.x=.06*(1+.25*Math.sin(t*7+o.ph))}
    for(const f of flies){const k=t*f.sp+f.ph;f.s.position.set(f.p.x+Math.sin(k*1.7)*f.r+Math.sin(k*6)*.03,f.p.y-.12+Math.sin(k*1.1)*.08,f.p.z+Math.cos(k*1.3)*f.r)}
    return true})}
