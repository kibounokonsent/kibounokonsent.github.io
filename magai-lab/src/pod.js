/* ═════ the culture pod ═════
   A tall glass cylinder of green fluid on a metal base, a cap of pipes above, and inside it a dark human shape floating
   curled — no face, no features, only the outline — tethered at the back by cables, turning very slowly while bubbles rise
   past it. Lit from below, from inside the fluid. */
function podMesh(o={}){const g=new THREE.Group(),P=Math.PI,ph=o.phase||0;/* o.figScale: how far the body inside has grown; o.lamp:false leaves out the light (when there are many); o.off: the power is down; o.RA/o.top: a slimmer or lower tank */
  const LM=(k,q={})=>new THREE.MeshLambertMaterial(Object.assign({color:k},q)),metal=o.metal||LM('#565d5f'),dark=o.dark||LM('#1e2224'),steel=o.steel||LM('#8d9496');
  const RA=o.RA||.56,H0=o.H0||.36,H1=o.top||2.55,add=(geo,m,x=0,y=0,z=0,r=[0,0,0])=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.rotation.set(...r);g.add(q);return q},CY=(a,b,h,n=24)=>new THREE.CylinderGeometry(a,b,h,n);const on=!o.off;
  /* the foot: a kick ring, a drum with a row of cooling slots, a wide flange bolted down over the glass, a rubber seal */
  add(CY(RA+.1,RA+.12,.05),dark,0,.025);add(CY(RA+.045,RA+.07,H0-.13),metal,0,.05+(H0-.13)/2);add(CY(RA+.1,RA+.1,.05),steel,0,H0-.055);add(CY(RA+.035,RA+.05,.035),dark,0,H0-.012);
  const sl=[],bo=[],bt=[];for(let i=0;i<20;i++){const a=i/20*P*2;if(Math.abs(a-P)>.5&&Math.min(a,P*2-a)>.42)sl.push([new THREE.BoxGeometry(.018*RA/.56,(H0-.13)*.52,.02),Math.sin(a)*(RA+.055),.05+(H0-.13)*.48,Math.cos(a)*(RA+.055),0,a,0])}add(fz(sl),dark);
  for(let i=0;i<12;i++){const a=(i+.5)/12*P*2;bo.push([CY(.016,.016,.018,6),Math.sin(a)*(RA+.075),H0-.024,Math.cos(a)*(RA+.075)]);bt.push([CY(.016,.016,.018,6),Math.sin(a)*(RA+.075),H1+.006,Math.cos(a)*(RA+.075)])}add(fz(bo.concat(bt)),dark);
  /* the head: the matching flange, a domed cap, ribbed hoses that bend away out of it */
  add(CY(RA+.05,RA+.035,.035),dark,0,H1+.0);add(CY(RA+.1,RA+.1,.05),steel,0,H1+.04);add(CY(RA+.02,RA+.06,.14),metal,0,H1+.135);add(CY(RA*.55,RA+.02,.08),metal,0,H1+.245);add(CY(RA*.32,RA*.36,.07),steel,0,H1+.315);
  const up=o.up||.55,hs=[];for(let i=0;i<3;i++){const a=i*2.1+.6,x=Math.sin(a)*RA*.62,z=Math.cos(a)*RA*.62,q=[];for(let k=0;k<=8;k++){const u=k/8;q.push(new THREE.Vector3(x*(1+u*.35),H1+.24+up*u,z*(1+u*.35)))}const cu=new THREE.CatmullRomCurve3(q);hs.push([new THREE.TubeGeometry(cu,10,.028,7)]);for(let k=0;k<Math.round(up/.045);k++){const p=cu.getPoint(k/Math.round(up/.045));hs.push([new THREE.TorusGeometry(.03,.007,4,8),p.x,p.y,p.z,P/2])}}add(fz(hs),dark);add(CY(.045,.045,up,10),steel,0,H1+.33+up/2);
  /* three rods hold the head to the foot, outside the glass */const rd=[];for(let i=0;i<3;i++){const a=i*P*2/3+P/3+(o.rod||0);rd.push([CY(.013,.013,H1-H0+.03,8),Math.sin(a)*(RA+.06),(H0+H1)/2,Math.cos(a)*(RA+.06)])}add(fz(rd),steel);
  /* in front: a small panel with its dial, two lamps and a number; a drain cock */
  const pn=new THREE.Group();pn.position.set(0,.05+(H0-.13)*.5,RA+.075);g.add(pn);const pa=(geo,m,x=0,y=0,z=0,r=[0,0,0])=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.rotation.set(...r);pn.add(q);return q},ph2=(H0-.13)*.86;pa(new THREE.BoxGeometry(.3*RA/.56+.06,ph2,.05),dark);
  pa(CY(.036,.036,.012,14),steel,-.085*RA/.56-.02,.01,.028,[P/2,0,0]);pa(new THREE.CircleGeometry(.029,14),new THREE.MeshBasicMaterial({color:on?'#b8c4b0':'#3a3e3a'}),-.085*RA/.56-.02,.01,.035);pa(new THREE.BoxGeometry(.004,.026,.002),dark,-.085*RA/.56-.026,.018,.037,[0,0,.7]);
  const l1=pa(CY(.009,.009,.01,8),new THREE.MeshBasicMaterial({color:on?'#58f0a0':'#142018'}),.0,.03,.028,[P/2,0,0]);pa(CY(.009,.009,.01,8),new THREE.MeshBasicMaterial({color:on?'#30180c':'#200c08'}),.0,-.0,.028,[P/2,0,0]);
  if(o.no)pa(new THREE.PlaneGeometry(.11,.045),new THREE.MeshBasicMaterial({map:TX('podno'+o.no+(on?1:0),()=>{const[q,x]=cv(44,18);x.fillStyle=on?'#c8c4b0':'#5a584c';x.fillRect(0,0,44,18);x.fillStyle='#1c1c1a';x.font=`700 11px ${MONO}`;x.textAlign='center';x.fillText('B-3-'+o.no,22,13);return q},{lowK:1}),color:'#a8a8a0'}),.075*RA/.56+.01,.012,.027);
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[RA*.7,.1,RA*.72],[RA*.95,.1,RA*.98],[RA*1.12,.03,RA*1.12],[RA*1.5,.02,RA*1.0]].map(q=>new THREE.Vector3(...q))),14,.02,6),dark);
  /* the fluid: brightest over the lit floor of the tank, murky above, clouds in it; and the glass, which shows itself only by its edges and by
     what it reflects — thick at the sides, a bright line down one shoulder, a fainter one on the other */
  const hh=H1-H0;const fT=TX('podfl'+(on?1:0),()=>{const[q,x]=cv(48,96);const G=x.createLinearGradient(0,96,0,0);(on?[[0,'#c4ffe6'],[.07,'#7fe0bc'],[.28,'#3f9c7e'],[.62,'#22604f'],[1,'#123a32']]:[[0,'#1c2622'],[1,'#0b0f0e']]).forEach(([k,c])=>G.addColorStop(k,c));x.fillStyle=G;x.fillRect(0,0,48,96);for(let i=0;i<10;i++)blot(x,rnd()*48,rnd()*80,rr(8,20),rr(5,14),on?(rnd()<.5?'rgba(150,240,205,.13)':'rgba(6,30,26,.24)'):'rgba(4,8,7,.4)');return q},{lowK:1});
  const fgeo=new THREE.CylinderGeometry(RA-.02,RA-.02,hh-.03,24,1,true);const fluid=add(fgeo,new THREE.MeshBasicMaterial({map:fT,transparent:true,opacity:on?(o.solid?1:.86):.95,depthWrite:false,side:THREE.BackSide,fog:!o.solid}),0,(H0+H1)/2);fluid.renderOrder=-1;
  const veil=add(fgeo,new THREE.MeshBasicMaterial({color:on?'#2c7c64':'#0c1210',transparent:true,opacity:.13,depthWrite:false,side:THREE.FrontSide}),0,(H0+H1)/2);veil.renderOrder=2;
  const gl=add(new THREE.CylinderGeometry(RA,RA,hh,28,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{on:{value:on?1:.35}},vertexShader:'varying vec3 n,v;varying vec2 q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);q=uv;gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float on;varying vec3 n,v;varying vec2 q;void main(){vec3 N=normalize(n);float f=1.-clamp(abs(dot(N,normalize(v))),0.,1.),e=smoothstep(.62,1.,f);float s=smoothstep(.075,.0,abs(N.x+.56))*.5+smoothstep(.03,.0,abs(N.x-.7))*.3+smoothstep(.02,.0,abs(N.x+.42))*.22;s*=.55+.45*step(.12,fract(q.y*1.0+.06));float a=clamp(e*.5+s,0.,.8);vec3 c=mix(vec3(.26,.44,.40),vec3(.80,.92,.88),clamp(s*2.,0.,1.));gl_FragColor=vec4(c*on,a);}'}),0,(H0+H1)/2);gl.renderOrder=3;
  const top=add(new THREE.CircleGeometry(RA-.02,24),new THREE.MeshBasicMaterial({color:on?'#7fcfb0':'#040706',transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}),0,H1-.1,0,[-P/2,0,0]);
  const lamp=o.lamp===false||!on?{intensity:0}:new THREE.PointLight('#5affc8',1.1,2.6,2);if(lamp.isLight){lamp.position.y=H0+.15;g.add(lamp)}
  add(new THREE.CircleGeometry(RA-.04,24),new THREE.MeshBasicMaterial({color:on?'#a8ffe0':'#020403',transparent:true,opacity:on?.75:1,depthWrite:false}),0,H0+.008,0,[-P/2,0,0]);add(new THREE.RingGeometry(RA*.3,RA*.36,20),new THREE.MeshBasicMaterial({color:'#1c4a3c',side:THREE.DoubleSide}),0,H0+.012,0,[-P/2,0,0]);
  /* the figure: a body made the same way as everyone's, all one dark colour, posed floating */
  const U=.44,BP=bodyPrims({lift:U,w:.92,male:.6,neck:.1}),F=new THREE.Group();
  const bodyMat=new THREE.MeshBasicMaterial({color:'#050707'})/* a shape cut out of the light: no shading at all */;
  const body=new THREE.Mesh(lpBody(BP,{key:'podBody',h:.042}/* only ever a black outline: it can be coarse */),bodyMat);F.add(body);
  const head=new THREE.Group();const hm=new THREE.Mesh(headGeo({key:'podHead',prof:1,lower:.88}),bodyMat);head.add(hm);head.position.set(0,2.07+(U-.443),.022);/* the same place as on everyone else, so the neck meets it */F.add(head);F.userData.head=head;F.userData.face=hm;
  /* curled up as before being born: back rounded, chin down, knees drawn up, forearms folded in front of the chest */
  rigFigure(F,body,{U,W:.92,prims:BP,rest:{hips:[0,0,0],spine:[.42,0,.03],chest:[.44,0,-.02],neck:[.42,0,0],head:[.45,.12,.06],
    armL:[-.62,.1,.1],foreL:[-2.0,.35,.25],handL:[-.25,0,.35],armR:[-.8,-.1,-.05],foreR:[-1.75,-.45,-.2],handR:[-.35,0,-.3],
    thighL:[o.loose?-1.92:-2.2,0,.1],shinL:[o.loose?1.95:2.45,0,0],footL:[.55,0,0],thighR:[o.loose?-1.6:-1.98,0,-.06],shinR:[o.loose?2.05:2.5,0,0],footR:[.6,0,0]}});
  giveHands(F);
  const FS=o.figScale||.72,Q=new THREE.Group();F.scale.setScalar(FS);F.position.set(0,-1.72*FS,-.13*FS);Q.add(F);const FY=o.figY||(H0+(H1-H0)*.5);Q.position.set(0,FY,0);Q.rotation.x=.12;g.add(Q);/* turns about its own middle */
  /* cables from the back of the neck and the spine up to the cap */
  const cableM=new THREE.MeshLambertMaterial({color:'#1a1c1c'}),cables=[];
  for(const [bone,dx] of[['neck',.0],['chest',-.06],['spine',.06]]){const tube=new THREE.Mesh(new THREE.BufferGeometry(),cableM);g.add(tube);cables.push({bone,dx,tube})}
  const wp=new THREE.Vector3();const cableUpdate=t=>{g.updateMatrixWorld(true);for(const c of cables){F.userData.bones[c.bone].getWorldPosition(wp);g.worldToLocal(wp);
      const end=new THREE.Vector3(c.dx*2*RA/.56,H1-.02,-.3*RA),mid=new THREE.Vector3((wp.x+end.x)/2+Math.sin(t*.4+c.dx*30)*.05,(wp.y+end.y)/2,(wp.z+end.z)/2-.1*RA/.56);
      c.tube.geometry.dispose();c.tube.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([wp.clone(),mid,end]),14,.011*Math.max(.6,RA/.56),5,false)}};
  /* bubbles */
  const bubM=new THREE.MeshBasicMaterial({color:'#bff5e4',transparent:true,opacity:.55,depthWrite:false}),bubs=[];
  for(let i=0;i<(on?(o.bub||28):0);i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.006+Math.random()*.012,5,4),bubM);g.add(b);bubs.push({b,a:Math.random()*P*2,r:Math.random()*(RA-.08),y:H0+Math.random()*(H1-H0),v:.15+Math.random()*.25})}
  let last=0;g.userData.tick=t=>{const dt=Math.min(.1,Math.max(0,t-last));last=t;
    if(!on&&g.userData.set)return;g.userData.set=1;Q.position.y=FY+Math.sin(t*.35+ph)*.045;Q.rotation.y=(o.face||0)+Math.sin(t*.07+ph)*(o.swing||.6);Q.rotation.z=Math.sin(t*.23+ph)*.07;Q.rotation.x=.12+Math.sin(t*.19+ph)*.06;/* drifting, turning very slowly */
    for(const o of bubs){o.y+=o.v*dt;o.a+=dt*.3;if(o.y>H1-.1){o.y=H0+.05;o.r=Math.random()*(RA-.08)}o.b.position.set(Math.sin(o.a)*o.r,o.y,Math.cos(o.a)*o.r)}
    if(lamp.isLight)lamp.intensity=1+Math.sin(t*1.7)*.12;if((g.userData.n=(g.userData.n??-1)+1)%6===0||g.userData.n<2)cableUpdate(t);if(g.userData.n===1)g.userData.n+=(hash('pod'+ph)%5)/* not all of them in the same frame */};
  g.userData.pose=()=>{};g.userData.tick(0);return g}
