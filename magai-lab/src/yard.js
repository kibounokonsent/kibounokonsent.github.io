/* ═════ outside ═════
   What is through the front door: the wet drive, the gate standing half open, the dormitory on the right, the furnace chimney behind the burnt wing
   — the same grounds that are seen through the glass the night 所長 left. Years have passed: weeds in the cracks, a truck nobody came back for.
   The same place is used three times: 'him' (his light over it), 'dawn' (only the morning), 'fake' (too clean, under a sky with seams). */
const YARD_SKY={};
function yardSky(mode){if(YARD_SKY[mode])return YARD_SKY[mode];const W=1024,H=512,[c,x]=cv(W,H),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;
  const hz=H-62;/* where the land begins */
  if(mode==='fake'){const g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#2f7fdc');g.addColorStop(1,'#cfeaff');x.fillStyle=g;x.fillRect(0,0,W,H);
    /* one cloud, used over and over */
    const cloud=(a,b,s)=>{for(const[dx,dy,r]of[[-34,4,15],[-16,-4,21],[6,-9,25],[27,-2,19],[43,5,13]]){const q=x.createRadialGradient(a+dx*s,b+dy*s,0,a+dx*s,b+dy*s,r*s);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.65,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(a-80*s,b-50*s,160*s,100*s)}};
    for(let j=0;j<4;j++)for(let i=0;i<6;i++)cloud(85+i*171+(j%2?85:0),90+j*92,.95);
    /* the panels it is painted on; one of them has slipped */
    x.fillStyle='rgba(20,50,90,.34)';for(let i=1;i<9;i++)x.fillRect(i*W/9|0,0,1.6,H);for(let j=1;j<5;j++)x.fillRect(0,j*100,W,1.6);
    const px=5*W/9|0,pw=W/9|0;x.drawImage(c,px,200,pw,100,px+2,207,pw,100);x.fillStyle='#0a0c12';x.fillRect(px,200,pw,7);x.fillRect(px,200,2.4,107);
    for(const[a,b,r]of[[470,232,4.5],[486,236,3],[735,150,4]]){x.fillStyle='#f4f4f0';x.beginPath();x.arc(a,b,r*1.7,0,7);x.fill();x.fillStyle='#05060a';x.beginPath();x.arc(a,b,r,0,7);x.fill()}
  }else{const g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#0c1230');g.addColorStop(.45,'#1f2b5a');g.addColorStop(1,'#4a4a78');x.fillStyle=g;x.fillRect(0,0,W,H);tseed=5;
    for(let i=0;i<150;i++){x.fillStyle=`rgba(226,232,250,${rr(.12,.6).toFixed(2)})`;x.fillRect(rr(0,W)|0,rr(0,hz*.42)|0,1.3,1.3)}
    const put=()=>{/* the photograph in its own proportions, let into the painted sky at its upper edge */const[k,y]=cv(W,342);y.imageSmoothingEnabled=true;y.imageSmoothingQuality='high';y.drawImage(SKYT.image,4,0,280,96,0,0,W,342);y.globalCompositeOperation='destination-out';const m=y.createLinearGradient(0,0,0,170);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=m;y.fillRect(0,0,W,170);x.drawImage(k,0,hz-318);
      x.globalCompositeOperation='screen';const sx=W*.37,s=x.createRadialGradient(sx,hz,4,sx,hz,300);s.addColorStop(0,'rgba(255,176,110,.85)');s.addColorStop(.25,'rgba(240,128,92,.42)');s.addColorStop(1,'rgba(160,70,90,0)');x.save();x.translate(0,hz*.62);x.scale(1,.38);x.fillStyle=s;x.fillRect(0,-H*3,W,H*8);x.restore();x.globalCompositeOperation='source-over';t.needsUpdate=true;E.dirty=true};
    const im=SKYT.image;if(im.complete&&im.naturalWidth)put();else im.addEventListener('load',put,{once:true})}
  return YARD_SKY[mode]=t}
/* asphalt: patched, cracked, tyre-worn */
function yardTar(clean){return ctexR('ytar'+clean,128,128,[16,24],x=>{x.fillStyle=clean?'#8c8f94':'#5c5f68';x.fillRect(0,0,128,128);mottle(x,128,128,clean?.5:1.6);for(let i=0;i<1100;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'220,224,235'},${rr(.05,.17).toFixed(2)})`;x.fillRect(rnd()*128|0,rnd()*128|0,1,1)}
  if(!clean){x.strokeStyle='rgba(10,10,14,.75)';x.lineWidth=1;for(let k=0;k<4;k++){let a=rnd()*128,b=rnd()*128,d=rnd()*7;x.beginPath();x.moveTo(a,b);for(let i=0;i<12;i++){d+=rr(-.7,.7);a+=Math.cos(d)*6;b+=Math.sin(d)*6;x.lineTo(a,b)}x.stroke()}}})}
/* a concrete front of n × 3 windows. Burnt: the glass is gone and soot has climbed the wall from every opening */
function yardFront(key,n,o){return ctex('yf'+key,n*24,108,(x,w,h)=>{x.fillStyle=o.base;x.fillRect(0,0,w,h);if(!o.clean)mottle(x,w,h,1.5);x.fillStyle='rgba(0,0,0,.14)';for(let j=1;j<3;j++)x.fillRect(0,j*36,w,2);for(let i=1;i<n;i+=2)x.fillRect(i*24-1,0,1,h);
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){const X=i*24+4,Y=j*36+10,W=16,H=16;if(o.burnt){const k=rr(.5,1);for(let q=0;q<26;q++){const u=q/26;x.fillStyle=`rgba(10,8,9,${(k*.26*(1-u)).toFixed(3)})`;x.fillRect(X-2-u*3+rr(-1,1),Y-q*1.1,W+4+u*6,2)}}
    x.fillStyle=o.clean?'#9cc4ea':o.burnt?'#050506':rnd()<.3?'#0c1018':'#2c3650';x.fillRect(X,Y,W,H);
    if(o.clean){x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.moveTo(X+2,Y+H);x.lineTo(X+8,Y);x.lineTo(X+12,Y);x.lineTo(X+6,Y+H);x.fill()}
    else if(!o.burnt&&rnd()<.4){x.fillStyle='rgba(150,144,136,.5)';x.fillRect(X,Y,rr(4,9)|0,H)}
    x.fillStyle=o.clean?'#f6f6f2':o.burnt?'#2a2624':'#868a92';if(o.burnt?rnd()<.55:true){x.fillRect(X+7,Y,1,H)}x.fillRect(X-1,Y+H,W+2,2);if(!o.burnt){x.fillRect(X-1,Y-1,W+2,1);x.fillRect(X-1,Y,1,H);x.fillRect(X+W,Y,1,H)}}
  if(!o.clean){for(let i=0;i<n*5;i++){const a=rnd()*w|0,b=rnd()*h|0;x.fillStyle=`rgba(${o.burnt?'10,9,10':'30,34,30'},${rr(.06,.2).toFixed(2)})`;x.fillRect(a,b,1,rr(6,30))}const g=x.createLinearGradient(0,h-26,0,h);g.addColorStop(0,'rgba(26,34,24,0)');g.addColorStop(1,'rgba(22,30,22,.7)');x.fillStyle=g;x.fillRect(0,h-26,w,26)}})}
function yardGrass(clean){return ctex('ygr'+clean,48,32,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<46;i++){const a=rr(4,w-4),l=rr(8,h-2),b=rr(-7,7),k=rr(.5,1);x.strokeStyle=clean?`rgb(${70*k|0},${170*k|0},${66*k|0})`:`rgb(${168*k|0},${160*k|0},${112*k|0})`;x.lineWidth=1.3;x.beginPath();x.moveTo(a,h);x.quadraticCurveTo(a,h-l*.6,a+b,h-l);x.stroke()}})}
function yardScene(c,mode){const F=mode==='fake',him=mode==='him',add=(g,m,x,y,z,o)=>c.add(g,m,x,y,z,{cast:false,...o}),L=(col,o)=>KM(col,o),fogC=F?'#cfe6f8':'#3c426a';tseed=1997;
  c.sc.background=new THREE.Color(fogC);c.sc.fog=new THREE.Fog(fogC,F?60:26,F?420:210);
  c.sc.add(new THREE.HemisphereLight(F?'#ffffff':'#9aa4cc',F?'#8a9a7a':'#3a3638',F?.5:.72));
  const sun=new THREE.DirectionalLight(F?'#fff6e0':'#ff9c6a',F?.35:.6);sun.position.set(F?30:-34,F?50:9,-60);c.sc.add(sun);
  const front=new THREE.DirectionalLight(F?'#ffffff':'#7c88b8',F?.22:.3);front.position.set(-6,8,20);c.sc.add(front);
  const sky=new THREE.Mesh(new THREE.CylinderGeometry(300,300,380,40,1,true,PI*.6,PI*.8),new THREE.MeshBasicMaterial({map:yardSky(F?'fake':'dawn'),side:THREE.BackSide,fog:false}));sky.scale.x=-1;sky.position.y=144;c.sc.add(sky);
  const top=new THREE.Mesh(new THREE.CircleGeometry(330,24),new THREE.MeshBasicMaterial({color:F?'#2f7fdc':'#0c1230',side:THREE.DoubleSide,fog:false}));top.rotation.x=PI/2;top.position.y=333;c.sc.add(top);
  /* far hills, in layers of haze */
  if(!F)for(const[z,h,col,s]of[[-250,30,'#454a74',3],[-190,20,'#2c3156',9],[-140,11,'#1c2040',17]]){const sh=new THREE.Shape();sh.moveTo(-260,-4);for(let i=0;i<=60;i++){const a=-260+i*8.7;sh.lineTo(a,h*(.5+.3*Math.sin(i*.23+s)+.14*Math.sin(i*.61+s*2)+.07*Math.sin(i*1.7+s)))}sh.lineTo(262,-4);add(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:col,fog:false}),0,0,z)}
  else add(new THREE.PlaneGeometry(700,9),new THREE.MeshBasicMaterial({color:'#8fc07c',fog:false}),0,2,-280);
  /* the ground: field, drive, kerbs, the road past the gate */
  add(new THREE.PlaneGeometry(600,400),L(F?'#74b45c':'#121418'),0,-.03,-150,{rx:-PI/2});add(new THREE.PlaneGeometry(80,40),L(F?'#6cb054':'#121310'),0,-.015,-9,{rx:-PI/2});
  add(new THREE.PlaneGeometry(9.6,40),MC({map:yardTar(F?1:0)}),0,0,-7,{rx:-PI/2});add(new THREE.PlaneGeometry(120,6.5),MC({map:yardTar(F?1:0)}),0,.01,-30,{rx:-PI/2});
  for(let i=0;i<16;i++){if(!F&&rnd()<.15)continue;for(const s of[-1,1])add(B(.2,.16,1.94),L(F?'#eceae2':'#4a4c52'),s*4.9,.06,9-i*2,{rz:F?0:rr(-.06,.06)})}
  {const ln=L(F?'#ffffff':'#8b8c90');for(let i=0;i<7;i++)if(F||rnd()<.8)add(new THREE.PlaneGeometry(.14,1.9),ln,0,.012,1-i*4,{rx:-PI/2});for(const s of[-1,1])add(new THREE.PlaneGeometry(120,.12),ln,0,.02,-30+s*2.9,{rx:-PI/2})}
  /* rain lies in the hollows, and holds the sky */
  if(!F){const wet=new THREE.MeshBasicMaterial({color:him?'#7480b8':'#5a5474',transparent:true,opacity:.34,depthWrite:false});c._wet=wet;for(const[x,z,a,b]of[[-1.6,-1.6,1.5,.6],[1.9,-5.2,1.2,.9],[-2.7,-9,1.7,1.3],[.7,-13.5,2,1.5],[2.9,-17,1.2,2],[-1.3,-19,1.6,1.8]]){const s=new THREE.Shape();for(let i=0;i<=14;i++){const t=i/14*PI*2,r=1+.22*Math.sin(t*3+x)+.12*Math.sin(t*5+z);s[i?'lineTo':'moveTo'](Math.cos(t)*a*r,Math.sin(t)*b*r)}add(new THREE.ShapeGeometry(s),wet,x,.016,z,{rx:-PI/2})}}
  /* the wing that burnt, along the left: three floors, the far end fallen in */
  {const W=30,H=10.8,x0=-9.6,g=c.g(x0,0,-4,PI/2),tx=yardFront(F?'c':'b',10,F?{base:'#f2f1ea',clean:1}:{base:'#98928e',burnt:1});
    const s=new THREE.Shape();s.moveTo(-W/2,0);if(F){s.lineTo(W/2,0);s.lineTo(W/2,H);s.lineTo(-W/2,H)}else{s.lineTo(W/2,0);for(const[a,b]of[[W/2,4.2],[W/2-.8,4.9],[W/2-1.2,4.4],[W/2-2.3,6.6],[W/2-3.4,6.3],[W/2-3.9,8.1],[W/2-5,8.6],[W/2-5.3,10],[W/2-6.3,10.3],[W/2-6.9,H]])s.lineTo(a,b);s.lineTo(-W/2,H)}
    const ge=new THREE.ShapeGeometry(s),p=ge.attributes.position,uv=ge.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+W/2)/W,p.getY(i)/H);add(ge,MC({map:tx}),0,0,0,{to:g});
    add(B(W-(F?0:7),.35,.5),L(F?'#ffffff':'#4c4a4c'),F?0:-3.5,H+.1,-.1,{to:g});/* parapet */
    const end=add(B(9,H*(F?1:.38),.3),L(F?'#e9e8e0':'#3c3a3c'),W/2,H*(F?.5:.19),-4.5,{to:g,ry:PI/2});add(new THREE.PlaneGeometry(9,H),L(F?'#e9e8e0':'#2a292c'),-W/2,H/2,-4.5,{to:g,ry:-PI/2});
    if(!F){add(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({color:'#060608'}),-4,H/2-1,-1.2,{to:g});
      for(let j=1;j<3;j++)add(B(5,.28,6),L('#3a383a'),W/2-3.4+j*-.9,j*3.55,-3.4,{to:g,rz:-.05*j});/* floors left hanging, and their reinforcing bars */
      for(let i=0;i<13;i++)add(C(.022,.022,rr(.6,1.7),5),L('#4a2c20'),W/2-rr(.2,6.4),rr(4.6,9.6),.02,{to:g,rz:rr(-1,1),rx:rr(-.5,.5)});
      for(let i=0;i<30;i++){const k=rr(.2,1.05);add(B(k*1.3,k*.7,k),L(['#2c2a2c','#201f22','#383638'][i%3]),W/2-rr(-1.5,6.5),k*.25,rr(.2,3)*(1-k*.25),{to:g,rx:rr(-.5,.5),ry:rnd()*3,rz:rr(-.5,.5)})}}
    /* the awning over the way in */const aw=c.g(-7.4,0,2.6,0);add(B(4.6,.28,5),L(F?'#ffffff':'#57555a'),0,3.05,0,{to:aw,rz:F?0:-.045});for(const z of[-2,2])add(B(.3,3,.3),L(F?'#ffffff':'#64626a'),2,1.5,z,{to:aw});add(new THREE.PlaneGeometry(3.4,2.7),new THREE.MeshBasicMaterial({color:F?'#86b0d8':'#040405'}),-2.18,1.35,0,{to:aw,ry:PI/2})}
  /* the furnace chimney */
  {const g=c.g(-15.5,0,-33,0),H=F?19:17;add(C(.85,1.3,H,12),L(F?'#f0efe8':'#4a4244'),0,H/2,0,{to:g});for(const y of[H-1,H-3.2,H-5.4])add(C(.98,1.0,.7,12),L(F?'#d85a4a':'#6a2e2a'),0,y,0,{to:g});for(let i=0;i<26;i++)add(B(.5,.04,.04),L('#2c2c30'),.0,2+i*.55,1.28-i*.016,{to:g})}
  /* the dormitory */
  {const g=c.g(15.5,0,-10.5,-PI/2+.35),W=15,H=9;add(B(W,H,7),L(F?'#eceae2':'#4c5060'),0,H/2,-3.55,{to:g});add(new THREE.PlaneGeometry(W,H),MC({map:yardFront(F?'d':'e',6,F?{base:'#f4f3ec',clean:1}:{base:'#7a7e8c'})}),0,H/2,0,{to:g});
    for(let j=0;j<3;j++){add(B(W,.14,1.1),L(F?'#ffffff':'#636876'),0,j*3+.05,.5,{to:g});if(j)for(let i=0;i<31;i++)if(F||rnd()<.9)add(B(.04,.9,.04),L(F?'#c8ccd0':'#3c4250'),-W/2+i*.5,j*3+.5,1,{to:g});if(j)add(B(W,.06,.06),L(F?'#c8ccd0':'#3c4250'),0,j*3+.96,1,{to:g})}
    add(B(W+.5,.3,8),L(F?'#ffffff':'#565a68'),0,H+.1,-3.3,{to:g});add(C(.9,.9,1.5,10),L(F?'#ffffff':'#5c6070'),3.5,H+1.4,-3,{to:g})}
  /* the wall round the grounds, and the gate: pushed open on its rail, and left so */
  {const wl=L(F?'#f0efe8':'#464852'),cp=L(F?'#ffffff':'#383a42'),z=-22.5;for(const s of[-1,1]){add(B(34,1.7,.22),wl,s*(4.3+17),.85,z);add(B(34,.12,.34),cp,s*(4.3+17),1.74,z);if(!F)for(let i=0;i<9;i++)add(B(.14,rr(.3,1),.01),L('#3a3c40'),s*(5+i*3.6),rr(.5,1.1),z+.115);add(B(.75,2.35,.75),L(F?'#ffffff':'#5a5d68'),s*4,1.17,z);add(B(.9,.14,.9),cp,s*4,2.4,z);
      for(let i=0;i<12;i++)add(B(.05,.75,.05),L('#3a3e48'),s*(5+i*2.8),2.1,z);add(B(34,.025,.025),L('#3a3e48'),s*21.3,2.42,z);add(B(34,.025,.025),L('#3a3e48'),s*21.3,2.15,z)}
    add(B(.5,1.1,.05),L(F?'#c8a860':'#3a2c26'),4,1.45,z+.39);if(!F)add(B(.34,.42,.012),L('#1a1614'),3.98,1.6,z+.42);/* the name plate: the name has burnt off */
    const gt=c.g(F?0:-2.55,0,z+.5,0),w=F?7.2:4.6,ir=L(F?'#f4f4f4':'#20242e');if(!F)gt.rotation.z=.018;for(const y of[.18,.95,1.6])add(B(w,.07,.06),ir,0,y,0,{to:gt});for(let i=0;i<=(w/.3|0);i++)if(F||i!==9&&i!==10)add(B(.04,1.45,.04),ir,-w/2+i*.3,.9,0,{to:gt});for(const s of[-1,1])add(C(.1,.1,.06,10),L('#26282e'),s*(w/2-.4),.1,0,{to:gt,rx:PI/2});add(B(9,.03,.08),L('#3c3e44'),0,.015,z+.5)}
  /* lamps along the drive */
  for(const[x,z,t]of[[5.6,-4,F?0:.03],[5.6,-14,F?0:-.13],[-5.6,-18,0]]){const g=c.g(x,0,z,0),m=L(F?'#f4f4f4':'#4a4e5a');g.rotation.z=t;add(C(.05,.08,4.6,8),m,0,2.3,0,{to:g});add(B(1.1,.07,.08),m,-Math.sign(x)*.5,4.6,0,{to:g});add(B(.55,.1,.2),L(F?'#ffffff':'#2e313a'),-Math.sign(x)*.95,4.54,0,{to:g})}
  /* poles and wires along the road */
  if(!F){const m=L('#34363f'),P=[-46,-20,6,32,58].map(x=>[x,-34.5]);for(const[x,z]of P){add(C(.13,.19,9.4,8),m,x,4.7,z);add(B(2.1,.12,.12),m,x,8.8,z);add(B(1.5,.1,.1),m,x,8.05,z);for(const d of[-.9,-.3,.9])add(C(.05,.06,.18,6),L('#7c8092'),x+d,8.95,z)}add(C(.3,.3,.85,10),L('#4c505c'),6.38,7.2,-34.4);
    const V=[];for(let i=0;i<P.length-1;i++)for(const[d,y,s]of[[-.9,9,1.1],[-.3,9,1.2],[.9,9,1],[0,8,1.5]]){let q=null;for(let k=0;k<=14;k++){const t=k/14,a=[P[i][0]+(P[i+1][0]-P[i][0])*t+d,y-s*4*t*(1-t),-34.5];if(q)V.push(...q,...a);q=a}}const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(V,3));c.sc.add(new THREE.LineSegments(ge,new THREE.LineBasicMaterial({color:'#14161e',fog:true})))}
  /* cedars over the road; in the other sky, the same round tree again and again */
  if(F)for(let i=0;i<13;i++){const x=-42+i*7;add(C(.25,.3,2.2,7),L('#9a7a58'),x,1.1,-46);add(new THREE.SphereGeometry(2.3,10,8),L('#5cb04a'),x,3.9,-46)}
  else for(let i=0;i<46;i++){const x=-68+i*3.05+rr(-1,1),z=rr(-62,-48),h=rr(6,12.5)*(Math.abs(x)<13?.62:1),col=['#0a0d12','#0d1116','#10141a'][i%3],g=c.g(x,0,z,rnd()*3);for(let k=0;k<4;k++){const r=h*.21*(1-k*.2);add(C(.03,r,h*.38,7),L(col),0,h*(.28+k*.2),0,{to:g,rz:rr(-.03,.03)})}add(C(.1,.16,h*.25,5),L('#1c1816'),0,h*.1,0,{to:g})}
  /* weeds */
  {const gm=new THREE.MeshBasicMaterial({map:yardGrass(F?1:0),alphaTest:.4,color:F?'#ffffff':'#6c6a78',side:THREE.DoubleSide}),T=[];for(let i=0;i<(F?60:150);i++){const s=rnd()<.5?-1:1,k=rnd(),x=F?s*rr(5.3,9):k<.62?s*rr(4.9,8.6):k<.8?rr(-4.6,4.6):s*rr(5,16),z=k<.8?rr(-21.5,4):rr(-22,-19),q=(k>=.62&&k<.8?rr(.16,.34):rr(.35,.95))*(F?.6:1);T.push([x,z,q,rnd()*3])}
    const ge=new THREE.BufferGeometry(),P=[],U=[],N=[],I=[];for(const[x,z,q,a]of T)for(const b of[a,a+PI/2]){const o=P.length/3,dx=Math.cos(b)*q*.75,dz=Math.sin(b)*q*.75;P.push(x-dx,0,z-dz,x+dx,0,z+dz,x+dx,q,z+dz,x-dx,q,z-dz);U.push(0,0,1,0,1,1,0,1);for(let n=0;n<4;n++)N.push(0,1,0);I.push(o,o+1,o+2,o,o+2,o+3)}
    ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));ge.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));ge.setIndex(I);add(ge,gm,0,0,0)}
  /* the little truck that was never fetched */
  if(!F){const g=c.g(3.1,0,-12.5,.25),b=L('#5a5e68'),r=L('#4a2418'),d=L('#15161a');g.rotation.z=-.025;add(B(1.4,.5,3.1),b,0,.6,0,{to:g});add(B(1.36,.72,.95),b,0,1.2,-.95,{to:g});add(B(1.2,.46,.03),d,0,1.28,-1.44,{to:g,rx:.12});add(B(1.15,.42,.03),d,0,1.28,-.465,{to:g});for(const s of[-1,1]){add(B(.02,.4,.6),d,s*.69,1.27,-.95,{to:g});add(B(.05,.3,2),b,s*.69,.98,.55,{to:g});for(const z of[-1,1])add(C(.27,.27,.17,12),d,s*.62,.22,z,{to:g,rz:PI/2});add(B(.02,.22,.7),r,s*.712,.5,-.2+s*.5,{to:g})}add(B(1.4,.3,.05),b,0,.98,1.53,{to:g});add(B(1.2,.12,.02),r,0,.62,1.56,{to:g});for(const s of[-1,1])add(B(.2,.1,.02),L('#5a1c18'),s*.5,.78,1.56,{to:g});add(B(.34,.17,.012),L('#a8a894'),0,.5,1.57,{to:g})}
  return{sun,front}}
/* mode 'him': from the ground, slowly up to him. The others stand and look, breathing */
outsideLoc=function(mode='him'){let t0=null;const him=mode==='him',F=mode==='fake';return{type:'view',name:'外',fov:him?58:52,far:700,exp:F?.62:.84,grade:F?['#5a7aa0','#ffffff',.08]:['#141a34','#f0dcd4',.2],
  place(cam){const t=E.t-(t0??(t0=E.t)),b=Math.sin(t*.9)*.012;if(!him){cam.position.set(Math.sin(t*.16)*.1,1.6+b,F?8.6:4.4);cam.lookAt(F?0:-.6+Math.sin(t*.11)*.5,F?4.2:3.1,-34);return}
    const k=Math.min(1,Math.max(0,(t-3.4)/9)),e=k*k*(3-2*k),w=Math.min(1,t/6);cam.position.set(Math.sin(t*.2)*.05,1.6+b,4.6-w*1.2-e*.5);cam.lookAt(-.4*(1-e),2.6+e*17,-34-e*26)},
  build(c){c._wet=null;const Y=yardScene(c,mode);
    if(F){/* still inside the lift: its doors have drawn back to either side */const m=KM('#26282c');for(const s of[-1,1]){c.add(B(1.6,5,.3),m,s*2.45,1.5,5.6,{cast:false});c.add(B(.06,5,.34),KM('#7c8086'),s*1.66,1.5,5.6,{cast:false})}c.add(B(6,1.5,.3),m,0,3.55,5.6,{cast:false});c.add(B(4,.05,1.6),KM('#54585e'),0,.0,6.2,{cast:false});return}
    if(!him)return;
    /* 羽野: in the sky, enormous, and the yard lit by him more and more */
    const G=seraphMesh();G.scale.setScalar(18);G.position.set(0,-2,-112);c.sc.add(G);this._g=G;const l=new THREE.DirectionalLight('#eef2ff',0);l.position.set(0,30,-40);c.sc.add(l);const g0=E.t;
    c.anim((dt,t)=>{G.userData.tick(t);const k=Math.min(1,(t-g0)/11);l.intensity=.15+k*.6;if(c._wet)c._wet.opacity=.34+k*.26;return true})}}};
/* the two endings that open on the grounds are seen from them, in place of the old flat pictures */
{const _e=ending,V={happy:'fake',true:'dawn'};ending=function(id){const r=_e(id);if(!V[id]||!renderer||!glOK||S&&S.oneLife&&id!=='happy')return r;try{E.grade=null;buildLoc(outsideLoc(V[id]));scene.innerHTML='';renderer.domElement.hidden=false}catch(x){console.warn('yard',x)}return r}}
