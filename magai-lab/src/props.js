/* ═════════════════════════ PROPS (furniture & fixtures) ═════════════════════════
   every prop is built facing +z in its own group, origin on the floor            */
const MAT={};
function mats(){const L=S.layer;const k=L;if(MAT.k===k)return MAT;Object.keys(MAT).forEach(x=>delete MAT[x]);MAT.k=k;
  /* even the metal is filthy: soot settles on every frame and handle */
  MAT.steel=M({map:TX(`mst${L}`,()=>paintPanel(128,128,'#8f8d86',{rust:5,scratch:12,soot:.6,sootTop:.85,g:.55})[0])});MAT.dsteel=M({map:TX(`mds${L}`,()=>paintPanel(128,128,'#4a4945',{rust:6,scratch:10,soot:.55,sootTop:.85,g:.55})[0])});
  MAT.dark=M({color:'#1b1a18',roughness:.8});MAT.black=M({color:'#070707',roughness:.9});MAT.frame=M({map:TX(`mfr${L}`,()=>paintPanel(128,256,'#4d4f4a',{rust:10,scratch:16,soot:.75,sootTop:.7,g:.6})[0])});
  MAT.chrome=M({map:TX(`mch${L}`,()=>paintPanel(128,128,'#9a9a95',{scratch:20,soot:.45,sootTop:.9,g:.4})[0])});MAT.glassD=M({color:'#050606',roughness:.08,metalness:.2});
  MAT.paint=M({map:TX(`pp${L}`,()=>paintPanel(256,256,'#878578',{rust:4,scratch:20,soot:.6,sootTop:.5})[0])});
  MAT.cream=M({map:TX(`pc${L}`,()=>paintPanel(256,256,'#bfb6a2',{scratch:16,soot:.55,sootTop:.7,rust:2})[0])});
  MAT.green=M({map:TX(`pg${L}`,()=>paintPanel(256,256,'#5f6c64',{scratch:24,soot:.6,rust:4})[0])});
  MAT.wood=M({map:TX(`pw${L}`,()=>{const[c,x]=paintPanel(256,256,'#6b5038',{soot:.5,g:.5,draw:(x,w,h)=>{for(let i=0;i<50;i++){x.fillStyle=`rgba(40,26,14,${rr(.05,.15).toFixed(2)})`;x.fillRect(0,rnd()*h,w,rr(1,3))}}});return c}),roughness:.7});
  MAT.lam=M({map:TX(`pl${L}`,()=>{const[c,x]=paintPanel(512,256,'#b4a98f',{soot:.35,sootTop:1,g:.4,draw:(x,w,h)=>{for(let i=0;i<40;i++){x.fillStyle=`rgba(90,70,40,${rr(.03,.08).toFixed(2)})`;x.fillRect(0,rnd()*h,w,rr(1,3))}blot(x,w*.3,h*.45,26,26,'rgba(60,40,20,.35)');blot(x,w*.8,h*.65,60,40,'rgba(20,14,8,.5)')}});return c}),roughness:.55});
  MAT.vinyl=M({color:L===1?'#5c6460':'#38443e',roughness:.6});MAT.mattress=M({map:TX(`pm${L}`,()=>paintPanel(256,256,'#8d8778',{soot:.6,g:.6,draw:(x,w,h)=>{blot(x,w*.4,h*.5,90,60,'rgba(40,26,12,.5)');blot(x,w*.7,h*.3,50,40,'rgba(20,14,8,.6)')}})[0])});
  return MAT}
const mk=c=>mats();

/* ---------- doors ---------- */
function doorTex(o={}){const w=270,h=600;const[c,x]=paintPanel(w,h,o.col||'#4e5a70'/* blue-grey steel */,{scratch:40,rust:8,soot:o.soot??.6,sootTop:.55,draw:(x,w,h)=>{
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,w,4);x.fillRect(0,0,4,h);x.fillStyle='rgba(255,255,255,.06)';x.fillRect(w-4,0,4,h);
  /* a pressed panel below the lock rail, the hand-rub of years round the lever, streaks under the window */
  if(GFX()&&!o.text){const bx=w*.14,by=h*.56,bw=w*.72,bh=h*.26;x.fillStyle='rgba(0,0,0,.5)';x.fillRect(bx,by,bw,5);x.fillRect(bx,by,5,bh);x.fillStyle='rgba(235,235,225,.34)';x.fillRect(bx,by+bh-4,bw,4);x.fillRect(bx+bw-4,by,4,bh);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(bx+5,by+5,bw-9,bh-9);
    for(let i=0;i<16;i++){x.fillStyle=`rgba(${rnd()<.5?'214,206,190':'30,24,18'},${rr(.1,.3).toFixed(2)})`;x.fillRect(w*rr(.74,.95),h*rr(.44,.55),rr(3,16),rr(2,5))}
    for(let i=0;i<7;i++){x.fillStyle=`rgba(18,14,10,${rr(.12,.3).toFixed(2)})`;x.fillRect(w*rr(.36,.64),h*.31,rr(2,5),rr(30,130))}}
  if(o.kick){x.fillStyle='#7d7a72';x.fillRect(0,h-70,w,70)}
  if(o.text){x.fillStyle=o.tc||'#e8e4da';x.font=`700 ${o.ts||44}px ${SANS}`;x.textAlign='center';x.fillText(o.text,w/2,o.ty||h*.42)}
  if(o.paint)o.paint(x,w,h)}});return c}
/* what a steel door in a hospital carries: a lever on a long plate with a keyhole under it, three hinges, a kick plate held by
   screws, a glazing bead round the window with wired glass, an arm closer, and a frame that stands proud of the wall */
function doorKit(c,g,leaf,W,H,o){const m=mk(c),r=rng(hash('kit'+(o.label||'')+W+(o.col||''))),F=.0225;const a=(geo,mat,x,y,z,q={})=>c.add(geo,mat,x,y,z,Object.assign({to:leaf},q));
  const hx=W/2-.085,brass=M({color:'#a08a62',metalness:.6}),hole=m.black;
  a(B(.052,.23,.01),m.chrome,hx,1.0,F+.004);a(C(.023,.023,.014,10),m.chrome,hx,1.045,F+.012,{rx:Math.PI/2});
  const droop=r()<.3?-.32:0;/* some have lost their spring */const lv=c.g(hx,1.045,F+.02,0,leaf);lv.rotation.z=-droop;
  c.add(C(.011,.011,.045,8),m.chrome,0,0,.018,{to:lv,rx:Math.PI/2});c.add(C(.0115,.0095,.125,8),m.chrome,-.06,0,.04,{to:lv,rz:Math.PI/2});c.add(C(.0095,.0095,.03,8),m.chrome,-.121,0,.027,{to:lv,rx:Math.PI/2});
  a(C(.0125,.0125,.012,10),brass,hx,.94,F+.008,{rx:Math.PI/2});a(B(.004,.013,.004),hole,hx,.938,F+.014,{cast:false});
  for(const y of[.905,1.105])a(C(.004,.004,.004,6),hole,hx,y,F+.01,{rx:Math.PI/2,cast:false});
  a(B(W-.1,.24,.006),m.chrome,0,.15,F+.002);for(const x of[-W/2+.075,0,W/2-.075])for(const y of[.05,.25])a(C(.005,.005,.004,6),m.dark,x,y,F+.007,{rx:Math.PI/2,cast:false});
  if(o.window!==false){const wx=.24,wy=.32;for(const s of[-1,1]){a(B(.022,wy+.044,.014),m.frame,s*(wx/2+.011),1.55,F+.006);a(B(wx,.022,.014),m.frame,0,1.55+s*(wy/2+.011),F+.006)}
    a(PL(wx,wy),M({map:TX('wired',()=>{const[q,x]=cv(48,64);const gr=x.createLinearGradient(0,0,48,64);gr.addColorStop(0,'#2a3438');gr.addColorStop(.45,'#11181a');gr.addColorStop(1,'#07090a');x.fillStyle=gr;x.fillRect(0,0,48,64);x.strokeStyle='rgba(150,160,158,.42)';x.lineWidth=1;for(let i=-64;i<64;i+=8){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.moveTo(i+64,0);x.lineTo(i,64);x.stroke()}
      x.fillStyle='rgba(190,205,205,.12)';x.beginPath();x.moveTo(4,0);x.lineTo(20,0);x.lineTo(0,34);x.lineTo(0,8);x.fill();blot(x,34,54,22,16,'rgba(8,7,6,.8)');return q},{lowK:1})}),0,1.55,F+.0045,{cast:false})}
  for(const y of[.28,1.02,H-.26]){a(C(.013,.013,.1,8),m.dsteel,-W/2-.004,y,F+.006);for(const s of[-1,1])a(C(.009,.013,.012,8),m.dsteel,-W/2-.004,y+s*.056,F+.006,{cast:false})}
  /* the frame stands out from the wall and from the leaf */
  for(const s of[-1,1])c.add(B(.05,H+.06,.055),m.frame,s*(W/2+.045),(H+.06)/2,.055,{to:g});c.add(B(W+.14,.05,.055),m.frame,0,H+.035,.055,{to:g});
  c.add(B(W,.012,.14),m.chrome,0,.006,.08,{to:g,cast:false});
  if(!o.open&&r()<.6){a(B(.2,.045,.04),m.dsteel,-W/2+.16,H-.07,F+.02);const ar=c.g(-W/2+.2,H-.045,F+.045,-.5,leaf);c.add(B(.22,.012,.016),m.dsteel,.1,0,0,{to:ar});}}
function door(c,x0,z0,ry,o={}){const m=mk(c),g=c.g(x0,0,z0,ry);if(o.open)g.userData.open=1;const W=o.w||.9,H=o.h||2.02;
  c.add(B(W+.16,H+.12,.07),m.frame,0,(H+.12)/2,.0,{to:g});
  if(o.kind==='brick'){c.add(B(W,H,.05),M({map:TX('brick'+c.L,()=>{const[cc,x]=paintPanel(256,512,'#77706a',{soot:.7,draw:(x,w,h)=>{x.fillStyle='rgba(30,26,22,.55)';for(let r=0;r<h/24;r++){x.fillRect(0,r*24,w,3);for(let k=0;k<w/48+1;k++)x.fillRect(k*48+(r%2)*24,r*24,3,24)}}});return cc})}),0,H/2,.02,{to:g})}
  else if(o.kind==='shutter'){c.add(B(W+.1,H,.05),M({map:TX('shut'+c.L,()=>{const[cc,x]=paintPanel(256,512,'#777a76',{rust:12,soot:.6,draw:(x,w,h)=>{for(let r=0;r<h;r+=16){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,r,w,3);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,r+3,w,2)}}});return cc}),metalness:.4,roughness:.5}),0,H/2,.03,{to:g})}
  else if(o.kind==='elev'){const em=M({map:TX('elevd'+c.L,()=>paintPanel(256,512,'#8a8c8a',{scratch:30,soot:.55,g:.35})[0]),metalness:.55,roughness:.35});
    const open=o.open||0;[-1,1].forEach(s=>c.add(B(W/2,H,.04),em,s*(W/4+open*W/2),H/2,.03,{to:g}));if(open)c.add(B(W,H,.02),m.black,0,H/2,-.05,{to:g});
    const ind=c.add(B(.36,.12,.02),M({color:'#111',emissive:new THREE.Color(o.power?'#ff9a3a':'#000'),emissiveIntensity:o.power?.6:0}),0,H+.22,.04,{to:g});
    const pan=c.g(W/2+.2,1.2,.04,0,g);c.add(B(.1,.22,.02),m.dsteel,0,0,0,{to:pan});c.add(C(.018,.018,.01,12),M({color:'#222',emissive:new THREE.Color(o.power?(o.card?'#5f6':'#f33'):'#000'),emissiveIntensity:.9}),0,.04,.012,{rx:Math.PI/2,to:pan});c.add(B(.07,.045,.006),M({color:'#0a0a0a'}),0,-.05,.012,{to:pan})}
  else if(o.kind==='fire'){const fd=M({map:TX('fired'+c.L+(o.col||''),()=>doorTex({col:o.col||'#6c6a62',soot:.55,text:'防火戸',ts:34,tc:'#2b2a26',paint:(x,w,h)=>{x.fillStyle='#e8e4da';x.fillRect(w*.25,h*.36,w*.5,h*.09);x.fillStyle='#2b2a26';x.font=`700 34px ${SANS}`;x.textAlign='center';x.fillText('防火戸',w/2,h*.425)}}))});
    [-1,1].forEach(s=>{const lg=c.g(s*W/2,0,.04,0,g);lg.rotation.y=-s*(o.open||0);c.add(B(W/2-.01,H,.05),[m.steel,m.steel,m.steel,m.steel,fd,m.steel],-s*W/4,H/2,0,{to:lg})});if(o.open)c.add(B(W,H,.02),m.black,0,H/2,-.06,{to:g})}
  else{const tex=TX('door'+c.L+(o.col||'')+(o.text||''),()=>doorTex({col:o.col,kick:o.kick,text:o.text,ts:o.ts,tc:o.tc}));const dm=M({map:tex});
    const piv=c.g(-W/2,0,.04,0,g);piv.rotation.y=(o.open||0);const leaf=c.g(W/2,0,0,0,piv);
    c.add(B(W,H,.045),[m.steel,m.steel,m.steel,m.steel,dm,dm],0,H/2,0,{to:leaf});
    if(o.window!==false)c.add(B(.24,.32,.05),o.wired?M({color:'#20262a',roughness:.15,metalness:.2}):m.glassD,0,1.55,0,{to:leaf,cast:false});
    doorKit(c,g,leaf,W,H,o);
    if(o.open){/* the wall has no hole, so draw the doorway itself: a dark recess with the jamb, a faint floor and the edge of the swung leaf */
      c.add(PL(W,H),new THREE.MeshBasicMaterial({map:TX('doorway',doorwayTex)}),0,H/2,.038,{to:g,cast:false});
      c.add(B(.05,H,.03),dm,-W/2+.03,H/2,.05,{to:g,cast:false})}}
  if(o.label){const pl=TX('pl'+c.L+o.label+(o.lc||''),()=>plate(o.label,{w:320,h:110,fs:o.label.length>4?36:50,bg:o.lc?o.lc[0]:'#2f4a3e',fg:o.lc?o.lc[1]:'#e8e4da'}));c.add(PL(.36,.124),M({map:pl,roughness:.6}),0,H+.26,.04,{to:g,cast:false})}
  if(o.exit){const es=TX('exitsign',exitSignTex);c.add(B(.42,.16,.06),[m.steel,m.steel,m.steel,m.steel,M({map:es,emissiveMap:es,emissive:new THREE.Color('#fff'),emissiveIntensity:.95}),m.steel],0,H+.3,.06,{to:g});
    const gl=new THREE.PointLight('#5fe08a',.45,3,2);gl.position.set(0,H+.1,.5);g.add(gl)}
  return g}
/* wall-mounted flat picture (text, sign, poster) */
function wallPic(c,tex,w,h,x0,y0,z0,ry,o={}){const g=c.g(x0,y0,z0,ry);if(o.frame)c.add(B(w+.04,h+.04,.02),o.frame===true?MAT.dark:o.frame,0,0,.0,{to:g,cast:false});
  c.add(PL(w,h),M({map:tex,roughness:o.r??.85,transparent:!!o.alpha,alphaTest:o.alpha?.05:0,emissive:o.emi?new THREE.Color(o.emi):undefined,emissiveMap:o.emi?tex:undefined,emissiveIntensity:o.ei||1}),0,0,.012,{to:g,cast:false});return g}
function wallText(c,t,x0,y0,z0,ry,size=.4,o={}){const tex=TX('gr'+c.L+t+(o.col||''),()=>graffiti(t,o));const a=tex.image.width/tex.image.height;const g=wallPic(c,tex,size*a,size,x0,y0,z0,ry,{alpha:1,r:.9});g.children.forEach(m=>m.userData.nohit=1);return g}

/* ---------- furniture ---------- */
/* a padded slab: a box with its edges drawn in and its middle swollen */
function padGeo(w,h,d,puff=.35){const g=new THREE.BoxGeometry(w,h,d,4,2,4),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i)/(w/2),y=P.getY(i)/(h/2),z=P.getZ(i)/(d/2),flat=h<d;
    if(flat){const e=Math.max(Math.abs(x),Math.abs(z)),k=1-Math.pow(e,3);P.setY(i,y*h/2*(1-.3*(1-k)+puff*k));if(Math.abs(y)>.9){P.setX(i,x*w/2*.97);P.setZ(i,z*d/2*.97)}}
    else{const e=Math.max(Math.abs(x),Math.abs(y)),k=1-Math.pow(e,3);P.setZ(i,z*d/2*(.7+.3*k+puff*k))}}g.computeVertexNormals();return g}
/* cloth laid over a bed: a grid whose height is the mattress plus whatever is under it, hanging down where it passes the edge */
function drape(w,len,nx,nz,f){const P=[],U=[],I=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/nz;const[x,y,z]=f(u,v);P.push(x,y,z);U.push(i/nx*2,v*2)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,e=a+nx+1,d=e+1;(i+j)%2?I.push(a,e,b,b,e,d):I.push(a,e,d,a,d,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const bedTex=(k,base,paint)=>TX('bed'+S.layer+k,()=>paintPanel(256,256,base,{soot:.45,g:.45,scratch:0,draw:paint})[0],{lowK:.5,rep:[1,1]});
/* a ward bed: head and foot rails bent from one tube, a sprung frame on castors, a striped tick mattress gone hollow in the
   middle, a pillow with the dent of a head in it, and a grey blanket still in the shape of whoever lay there */
function bed(c,x0,z0,ry,o={}){const m=mk(c),g=c.g(x0,0,z0,ry),V=(x,y,z)=>new THREE.Vector3(x,y,z),r=rng(hash('bed'+x0+z0+c.L)),PIh=Math.PI/2;const a=(geo,mat,x,y,z,q={})=>c.add(geo,mat,x,y,z,Object.assign({to:g},q));
  const iron=M({map:TX('bediron'+c.L,()=>paintPanel(128,128,'#b9b7ac',{rust:12,scratch:20,soot:.55,g:.4})[0]),metalness:.4});
  const bow=(z,h)=>{const W=.45,k=.12,pts=[V(-W,.06,z),V(-W,h-k,z),V(-W+k*.3,h-k*.3,z),V(-W+k,h,z),V(W-k,h,z),V(W-k*.3,h-k*.3,z),V(W,h-k,z),V(W,.06,z)];const cp=new THREE.CurvePath();for(let i=0;i<pts.length-1;i++)cp.add(new THREE.LineCurve3(pts[i],pts[i+1]));
    a(new THREE.TubeGeometry(cp,34,.017,6,false),iron,0,0,0);a(C(.011,.011,.9,6),iron,0,h-.17,z,{rz:PIh});for(let i=-2;i<=2;i++)a(C(.007,.007,h-.17-.42,5),iron,i*.15,(h-.17+.42)/2,z);
    for(const s of[-1,1]){a(C(.028,.028,.018,8),m.black,s*W,.03,z,{rz:PIh});a(B(.022,.05,.03),m.dsteel,s*W,.06,z)}};
  bow(-1.0,1.0);bow(1.0,.78);
  for(const s of[-1,1])a(B(.03,.05,1.98),iron,s*.44,.4,0);for(let i=0;i<9;i++)a(B(.88,.008,.03),m.dsteel,0,.415,-.88+i*.22,{cast:false});
  if(o.bare){c.contact(1.3,2.4,0,0,.8,g);return g}
  const by=o.burnt,TH=by?.075:.13,Y0=.425,seed=r()*9;const lump=(x,z)=>Math.sin(x*9+seed)*Math.sin(z*7+seed*2)*.008;
  const tick=M({map:bedTex(by?'tb':'t',by?'#3c342c':'#b3ad9c',(x,w,h)=>{if(!by)for(let i=0;i<w;i+=22){x.fillStyle='rgba(52,68,104,.6)';x.fillRect(i,0,5,h);x.fillStyle='rgba(52,68,104,.35)';x.fillRect(i+8,0,2,h)}blot(x,w*.45,h*.4,80,60,'rgba(74,48,22,.5)');blot(x,w*.6,h*.62,40,34,'rgba(40,24,12,.55)');
    if(by)for(let i=0;i<26;i++){x.fillStyle=`rgba(${rnd()<.6?'4,3,2':'96,60,36'},${rr(.3,.8).toFixed(2)})`;blob(x,rnd()*w,rnd()*h,rr(6,26));x.fill()}})});
  const mg=new THREE.BoxGeometry(.86,TH,1.92,8,2,16),MP=mg.attributes.position;for(let i=0;i<MP.count;i++){const x=MP.getX(i),y=MP.getY(i),z=MP.getZ(i),ex=Math.abs(x)/.43,ez=Math.abs(z)/.96,top=y>.01;
    let yy=y;if(top){yy+=lump(x,z)*2-.03*Math.exp(-(x*x)/.05-(z*z)/.5);if(by)yy-=.05*Math.max(0,Math.sin(x*6+seed)*Math.sin(z*4+seed));if(ex>.98||ez>.98)yy-=.018}const pull=Math.abs(y)>.01?.985:1.012;MP.setXYZ(i,x*pull,yy,z*(Math.abs(y)>.01?.993:1.004))}mg.computeVertexNormals();a(mg,tick,0,Y0+TH/2,0);
  if(by){/* what is left: springs through the burnt cloth */for(let i=0;i<7;i++)a(new THREE.TorusGeometry(.035,.005,4,8),m.dsteel,(r()-.5)*.6,Y0+TH+.012+r()*.02,(r()-.5)*1.5,{rx:PIh+(r()-.5)*.7,cast:false});c.contact(1.3,2.4,0,0,.8,g);return g}
  const top=Y0+TH;
  const sheet=M({map:bedTex('s','#c9c4b6',(x,w,h)=>{blot(x,w*.5,h*.5,90,60,'rgba(120,96,56,.3)');for(let i=0;i<12;i++){x.strokeStyle=`rgba(60,50,36,${rr(.12,.3).toFixed(2)})`;x.lineWidth=2;x.beginPath();let px=rnd()*w,py=rnd()*h;x.moveTo(px,py);x.lineTo(px+rr(-40,40),py+rr(10,60));x.stroke()}}),side:THREE.DoubleSide});
  /* the pillow, with a dent */
  const pg=new THREE.BoxGeometry(.56,.1,.34,8,2,6),PP=pg.attributes.position;for(let i=0;i<PP.count;i++){const x=PP.getX(i)/.28,y=PP.getY(i)/.05,z=PP.getZ(i)/.17,k=(1-Math.pow(Math.abs(x),4))*(1-Math.pow(Math.abs(z),4));PP.setY(i,(y*.05)*(.25+1.0*k)-(y>0?.05*Math.exp(-((x-.05)**2)/.12-(z*z)/.35):0)+Math.sin(x*7+z*5)*.004)}pg.computeVertexNormals();a(pg,sheet,.02,top+.045,-.74,{ry:.09});
  if(o.folded){/* the watchman's cot: blanket folded square at the foot, an alarm clock on it */const bk=blanketMat();for(let i=0;i<4;i++)a(padGeo(.58-i*.012,.042,.42-i*.01,.2),bk,(i%2)*.01,top+.02+i*.036,.62,{ry:(i%2)*.03});
    const ck=c.g(.02,top+.17,.62,.5,g);c.add(C(.055,.055,.035,12),m.chrome,0,.06,0,{to:ck,rx:PIh});c.add(new THREE.CircleGeometry(.047,12),M({map:TX('alarm',()=>{const[q,x]=cv(24,24);x.fillStyle='#d9d4c4';x.fillRect(0,0,24,24);x.fillStyle='#1c1a18';for(let i=0;i<12;i++)x.fillRect(11.5+Math.sin(i*.5236)*9.5,11.5-Math.cos(i*.5236)*9.5,1.4,1.4);x.fillRect(11,5,2,7);x.fillRect(6,11,6,2);return q},{lowK:1})}),0,.06,.019,{to:ck,cast:false});for(const s of[-1,1]){c.add(new THREE.SphereGeometry(.02,7,4,0,7,0,PIh),m.chrome,s*.028,.115,0,{to:ck,rz:-s*.4});c.add(C(.004,.004,.03,5),m.chrome,s*.03,.01,0,{to:ck,rz:s*.4,cast:false})}c.contact(1.3,2.4,0,0,.8,g);return g}
  if(o.blanket){/* thrown back at the top, hollow where the body was, hanging unevenly down the sides */
    const Z0=-.42,Z1=.9,nx=14,nz=16,hw=.43;const f=(u,v)=>{const z=Z0+(Z1-Z0)*v,s=u*.66;let x=s,y=top+.02;const inr=Math.min(1,Math.abs(s)/hw);
        const legs=.075*Math.exp(-((s-.06-.05*v)**2)/.022)*(.35+.65*v)+.05*Math.exp(-((s+.14)**2)/.02)*Math.max(0,v-.15)*(1-.2*v);y+=legs*(1-Math.pow(inr,4));
        y+=.016*Math.sin(z*17+s*9+seed)*(1-inr*.6)+.012*Math.sin(s*24-z*8+seed*2)+(v<.12?.05*(1-v/.12):0);
        if(Math.abs(s)>hw){const over=Math.abs(s)-hw,sg=Math.sign(s);x=sg*(hw+.045+.01*Math.sin(z*15+seed)+over*.12);y=top+.012-over*(1+.12*Math.sin(z*6+seed+sg));}
        return[x,y,z+.02*Math.sin(s*8+seed)*(1-v)]};
    a(drape(1.32,1.3,nx,nz,f),blanketMat(),0,0,0);
    /* the sheet turned back over its edge */
    a(drape(1,.2,12,3,(u,v)=>{const s=u*.6,q=Math.abs(s)>hw?1:0;const[x,y,z]=f(s/.66,.02+v*.1);return[x+(q?Math.sign(s)*.008:0),y+.012+(1-v)*.012,z-.05+v*.0]}),sheet,0,0,0,{cast:false})}
  c.contact(1.3,2.4,0,0,.8,g);return g}
function blanketMat(){return M({map:bedTex('b','#6c6e74',(x,w,h)=>{for(let y=0;y<h;y+=3){x.fillStyle=`rgba(${y%6?'255,255,255':'0,0,0'},.05)`;x.fillRect(0,y,w,1)}for(let i=0;i<w;i+=3){x.fillStyle='rgba(0,0,0,.05)';x.fillRect(i,0,1,h)}
    x.fillStyle='rgba(140,50,40,.55)';x.fillRect(0,h*.06,w,9);x.fillRect(0,h*.13,w,4);x.fillRect(0,h*.86,w,9);/* the two stripes at each end */
    /* scorched through in one place, singed around it */for(let i=0;i<3;i++){const cx=w*.72+rr(-26,26),cy=h*.7+rr(-30,30),q=rr(9,22);x.fillStyle='rgba(58,36,20,.5)';blob(x,cx,cy,q*1.9);x.fill();x.fillStyle='rgba(16,11,8,.8)';blob(x,cx,cy,q*1.2);x.fill();x.fillStyle='#070605';blob(x,cx,cy,q*.6);x.fill()}for(let i=0;i<4;i++)blot(x,rnd()*w,rnd()*h,rr(20,60),rr(16,40),'rgba(24,18,12,.4)');for(let i=0;i<30;i++){x.fillStyle=`rgba(210,206,196,${rr(.1,.3).toFixed(2)})`;x.fillRect(rnd()*w,rnd()*h,2,2)}}),side:THREE.DoubleSide,relief:.006})}
function chair(c,x0,z0,ry,o={}){const m=mk(c),g=c.g(x0,0,z0,ry);
  c.add(padGeo(.42,.05,.42),m.vinyl,0,.455,0,{to:g});c.add(B(.4,.012,.4),m.dark,0,.425,0,{to:g});c.add(padGeo(.4,.24,.04),m.vinyl,0,.82,-.19,{to:g,rx:-.1});for(const s of[-1,1]){c.add(C(.009,.009,.38,6),m.steel,s*.19,.16,0,{to:g,rx:Math.PI/2,cast:false});c.add(C(.009,.009,.38,6),m.steel,0,.2,s*.19,{to:g,rz:Math.PI/2,cast:false})}for(const a of[-.19,.19])for(const b of[-.19,.19])c.add(C(.015,.017,.025,6),m.black,a,.012,b,{to:g,cast:false});
  [[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]].forEach(([a,b])=>c.add(C(.011,.011,.45,8),m.steel,a,.225,b,{to:g}));[-.19,.19].forEach(a=>c.add(C(.011,.011,.5,8),m.steel,a,.7,-.2,{to:g}));
  if(o.fallen){g.rotation.order='YXZ';g.rotation.set(-Math.PI/2+.05,ry,0);g.position.y=.21}else c.contact(.6,.6,0,0,.6,g);return g}
function table(c,x0,z0,ry,o={}){const m=mk(c),g=c.g(x0,0,z0,ry),w=o.w||1.5,d=o.d||.78,h=o.h||.72;
  c.add(B(w,.035,d),o.top||m.lam,0,h,0,{to:g});c.add(B(w-.06,.06,d-.06),m.dark,0,h-.035,0,{to:g});
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>c.add(C(.016,.016,h-.04,10),m.steel,a*(w/2-.07),(h-.04)/2,b*(d/2-.06),{to:g}));for(const s of[-1,1]){c.add(B(w+.006,.022,.008),m.chrome,0,h,s*(d/2+.002),{to:g,cast:false});c.add(B(.008,.022,d+.006),m.chrome,s*(w/2+.002),h,0,{to:g,cast:false})}for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])c.add(C(.02,.022,.03,8),m.black,a*(w/2-.07),.015,b*(d/2-.06),{to:g,cast:false});c.contact(w+.5,d+.4,0,0,.75,g);g.userData.top=h+.018;return g}
function desk(c,x0,z0,ry,o={}){const m=mk(c),g=c.g(x0,0,z0,ry),w=o.w||1.2,d=o.d||.7,h=.72;
  c.add(B(w,.035,d),o.top||m.lam,0,h,0,{to:g});const body=o.mat||m.green;c.add(B(.42,h-.04,d-.04),body,w/2-.23,(h-.04)/2,0,{to:g});
  const dr=TX('drw'+c.L,()=>{const[cc,x]=paintPanel(128,256,'#5f6c64',{soot:.55,draw:(x,w,h)=>{x.fillStyle='rgba(0,0,0,.4)';[0.33,.66].forEach(v=>x.fillRect(0,h*v,w,4));x.fillStyle='#2a2a26';[.15,.48,.8].forEach(v=>x.fillRect(w*.35,h*v,w*.3,8))}});return cc});
  c.add(B(.4,h-.08,.01),M({map:dr}),w/2-.23,(h-.04)/2,d/2-.01,{to:g,cast:false});c.add(B(.03,h-.04,d-.04),body,-w/2+.03,(h-.04)/2,0,{to:g});c.add(B(w-.46,.4,.02),body,-.2,h-.25,-d/2+.03,{to:g});
  for(const[y,hh]of[[.57,.17],[.36,.2],[.135,.21]]){const x=w/2-.23,z=d/2-.004;c.add(B(.375,hh,.014),body,x,y,z,{to:g});c.add(B(.12,.012,.022),m.chrome,x,y+hh*.22,z+.018,{to:g});for(const s of[-1,1])c.add(B(.01,.012,.022),m.chrome,x+s*.055,y+hh*.22,z+.01,{to:g,cast:false});c.add(B(.07,.028,.004),m.cream,x,y+hh*.22-.035,z+.009,{to:g,cast:false})}
  c.add(C(.008,.008,.006,8),m.chrome,w/2-.07,.625,d/2+.006,{to:g,rx:Math.PI/2,cast:false});
  c.contact(w+.4,d+.4,0,0,.75,g);g.userData.top=h+.018;return g}
function locker(c,x0,z0,ry,o={}){const m=mk(c),g=c.g(x0,0,z0,ry);const face=M({map:TX('lk'+c.L+(o.card||'_')+(o.v||0),()=>lockerFace(o.card?nameCard(o.card):null)),roughness:.6,metalness:.3});
  const lkKit=(to,x)=>{c.add(B(.03,.12,.012),m.dsteel,x+.145,.98,.006,{to});c.add(B(.014,.075,.02),m.chrome,x+.145,.985,.018,{to});c.add(C(.007,.007,.006,8),m.chrome,x+.145,.9,.008,{to,rx:Math.PI/2,cast:false});for(const y of[.3,.95,1.6])c.add(C(.007,.007,.07,6),m.dsteel,x-.218,y,.006,{to})};
  if(!o.ajar){c.add(B(.45,1.76,.5),[m.paint,m.paint,m.paint,m.paint,face,m.paint],0,.92,0,{to:g});c.add(B(.44,.05,.46),m.black,0,.025,0,{to:g});c.add(B(.47,.025,.52),m.paint,0,1.805,0,{to:g});const f=c.g(0,0,.25,0,g);lkKit(f,0);lockerKit(c,g,.45,1.8,.2525,o);return g}
  const t=.012;c.add(B(.45,t,.5),m.paint,0,1.8-t/2,0,{to:g,cast:false});c.add(B(.45,t,.5),m.paint,0,.02,0,{to:g,cast:false});
  c.add(B(.45,1.8,t),m.paint,0,.9,-.24,{to:g,cast:false});c.add(B(t,1.8,.5),m.paint,-.225,.9,0,{to:g,cast:false});c.add(B(t,1.8,.5),m.paint,.225,.9,0,{to:g,cast:false});
  c.add(B(.42,t,.46),m.paint,0,1.52,0,{to:g,cast:false});
  const dp=c.g(.225,0,.25,0,g);dp.rotation.y=o.ajar;c.add(B(.45,1.78,.014),[m.paint,m.paint,m.paint,m.paint,face,m.paint],-.225,.9,0,{to:dp,cast:false});{const f=c.g(0,0,.007,0,dp);lkKit(f,-.225);const f2=c.g(-.225,0,0,0,dp);lockerKit(c,f2,.45,1.8,.0095,o)}g.userData.inner=1;return g}
function lockerFace(card){const w=180,h=720;const[c,x]=paintPanel(w,h,'#878578',{scratch:30,rust:5,soot:.65,sootTop:.5,draw:(x,w,h)=>{
  const slots=y0=>{for(let i=0;i<6;i++){x.fillStyle='rgba(12,11,10,.85)';x.fillRect(40,y0+i*14,100,6);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(40,y0+i*14+6,100,1)}};slots(40);slots(h-130);
  x.fillStyle='rgba(20,18,15,.7)';x.fillRect(48,170,84,40);if(card)x.drawImage(card,52,174,76,32);x.fillStyle='#2a2825';x.fillRect(138,330,22,70);x.fillStyle='#5a5852';x.fillRect(141,334,16,62)}});return c}
function nameCard(t){const[c,x]=paper(120,44,'#e8e2d2');x.fillStyle='#2b2722';x.font=`600 ${t.length>3?18:24}px ${HAND}`;x.textAlign='center';x.fillText(t,60,32);return c}
/* ── shelf contents: cardboard boxes, binders, paper bundles, tins ── */
const BOXLBL=['検体 No.31〜48','記録 ’91〜’92','予備 手袋 M','培地　取扱注意','返却不要','第二収容 備品','廃棄予定','実験器具（ガラス）','保管 —5年','B1 倉庫へ'];
function edgeDark(x,w,h,k=.5,e=.12){const m=Math.min(w,h)*e;[[0,0,w,m,0,0,0,m],[0,h-m,w,m,0,h,0,h-m],[0,0,m,h,0,0,m,0],[w-m,0,m,h,w,0,w-m,0]].forEach(([a,b,cw,ch,x0,y0,x1,y1])=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(28,18,8,${k})`);g.addColorStop(1,'rgba(28,18,8,0)');x.fillStyle=g;x.fillRect(a,b,cw,ch)})}
function tape(x,x0,y0,w,h,old){x.fillStyle=old?'rgba(170,140,90,.78)':'rgba(196,170,120,.82)';x.fillRect(x0,y0,w,h);x.fillStyle='rgba(255,240,210,.18)';x.fillRect(x0,y0,w,Math.max(1,h*.08));
  for(let i=0;i<8;i++){x.fillStyle=`rgba(60,40,20,${rr(.05,.18).toFixed(2)})`;x.fillRect(x0+rr(0,w),y0+rr(0,h),rr(2,8),rr(1,3))}x.strokeStyle='rgba(80,60,30,.35)';x.lineWidth=1;x.strokeRect(x0+.5,y0+.5,w-1,h-1)}
function cardTex(v,face){return TX('card'+S.layer+':'+v+':'+face,()=>{const W=256,H=face==='top'?256:200;const[c]=paintPanel(W,H,['#94744a','#8a6c44','#9c8058','#7d6240'][v%4],{soot:.4,sootTop:.3,g:.55,draw:(x,w,h)=>{
    for(let y=0;y<h;y+=4){x.fillStyle=`rgba(60,40,18,${(.03+((y/4)%2)*.03).toFixed(3)})`;x.fillRect(0,y,w,2)}/* flutes */
    for(let i=0;i<3;i++)blot(x,rr(0,w),rr(h*.4,h),rr(20,60),rr(12,40),`rgba(70,48,22,${rr(.15,.35).toFixed(2)})`);/* water stains */
    x.strokeStyle='rgba(70,45,20,.35)';x.lineWidth=2;x.beginPath();const sy=rr(h*.5,h*.9);x.moveTo(0,sy);for(let k=0;k<6;k++)x.lineTo(w*k/5,sy+rr(-6,6));x.stroke();
    if(face==='top'){x.fillStyle='rgba(40,25,10,.55)';x.fillRect(0,h/2-1,w,2);tape(x,0,h/2-22,w,44,v%2)}
    else{tape(x,w/2-22,0,44,h*.28,v%2);
      if(v%3===0){x.save();x.translate(w*.5,h*.62);x.rotate(rr(-.06,.06));x.fillStyle='rgba(236,230,214,.95)';x.fillRect(-70,-26,140,52);x.strokeStyle='rgba(0,0,0,.2)';x.strokeRect(-70,-26,140,52);
        x.fillStyle='#1d1a16';x.font=`600 20px ${HAND}`;x.textAlign='center';x.textBaseline='middle';x.fillText(BOXLBL[(v*3+1)%BOXLBL.length],0,2);x.restore()}
      else if(v%3===1){x.fillStyle='rgba(20,18,16,.78)';x.font=`700 30px ${HAND}`;x.textAlign='center';x.fillText(BOXLBL[(v*7)%BOXLBL.length],w/2,h*.66)}
      else{x.strokeStyle='rgba(150,30,25,.6)';x.lineWidth=3;x.strokeRect(w*.18,h*.45,w*.64,h*.32);x.fillStyle='rgba(150,30,25,.65)';x.font=`700 26px ${SANS}`;x.textAlign='center';x.fillText('取扱注意',w/2,h*.67)}}
    edgeDark(x,w,h,.55,.1)}});return c})}
function cardBox(c,g,x0,y0,z0,w,h,d,v,o={}){const side=M({map:cardTex(v,'side'),roughness:.95}),top=M({map:cardTex(v,'top'),roughness:.95}),plain=M({map:cardTex(v+1,'plain'),roughness:.95});
  const b=c.add(B(w,h,d),[plain,plain,top,plain,side,plain],x0,y0+h/2,z0,{to:g,ry:o.ry||0});
  if(o.open){const fl=M({map:cardTex(v+2,'plain'),roughness:.95,side:THREE.DoubleSide});[1,-1].forEach((sg,k)=>{const pv=new THREE.Group();pv.position.set(0,h/2,sg*d/2);b.add(pv);const f=new THREE.Mesh(PL(w*.98,d/2),fl);f.rotation.x=-Math.PI/2;f.position.z=-sg*d/4;pv.add(f);pv.rotation.x=sg*(k?-2.1:-2.5)*-1})}
  return b}
const SPINE=['経過記録 1991','観察記録 No.12','移送関連','事故報告書','職員名簿','検体台帳','月報 ’93','給与・勤怠','研究費 収支','保守点検'];
function spineTex(v){return TX('spine'+S.layer+':'+v,()=>{const col=['#2d3a52','#3a4a34','#5a2a26','#55534c','#1f2a3a','#6a5a3a'][v%6];const[c]=paintPanel(64,256,col,{soot:.4,scratch:6,draw:(x,w,h)=>{
    x.fillStyle='rgba(255,255,255,.07)';x.fillRect(0,0,4,h);x.fillRect(w-4,0,4,h);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,10,w,3);x.fillRect(0,h-13,w,3);
    x.fillStyle='rgba(225,218,200,.95)';x.fillRect(12,28,40,130);x.strokeStyle='rgba(0,0,0,.35)';x.strokeRect(12,28,40,130);
    x.fillStyle='#1d1a16';x.font=`600 15px ${HAND}`;x.textAlign='center';[...SPINE[v%SPINE.length]].slice(0,8).forEach((ch,i)=>x.fillText(ch,32,48+i*15));
    x.fillStyle='#0c0b0a';x.beginPath();x.arc(32,200,9,0,7);x.fill();x.strokeStyle='rgba(180,180,170,.5)';x.lineWidth=2;x.stroke();edgeDark(x,w,h,.35,.08)}});return c})}
function binder(c,g,x0,y0,z0,v,lean=0){const cov=M({color:['#2d3a52','#3a4a34','#5a2a26','#55534c','#1f2a3a','#6a5a3a'][v%6],roughness:.7}),pg=M({color:'#d8d0bc',roughness:.9});
  const h=.3,t=.05,d=.24;const b=c.add(B(t,h,d),[cov,cov,pg,pg,M({map:spineTex(v),roughness:.7}),cov],x0,y0+h/2,z0,{to:g,rz:lean});if(lean)b.position.x+=Math.sin(lean)*h/2*-1;return b}
function paperTex(k){return TX('pstack'+S.layer+k,()=>{const[c]=paintPanel(128,64,'#d9d1bd',{soot:.35,clean:false,draw:(x,w,h)=>{for(let y=0;y<h;y+=2){x.fillStyle=`rgba(${rnd()<.2?'150,120,80':'90,80,60'},${rr(.1,.4).toFixed(2)})`;x.fillRect(rr(-3,3),y,w,1)}edgeDark(x,w,h,.3,.1)}});return c})}
function paperBundle(c,g,x0,y0,z0,k){const hh=rr(.05,.12),pw=.3,pd=.22;const side=M({map:paperTex('s'),roughness:.95}),top=M({map:TX('ptop'+S.layer+k,()=>{const[c]=paper(128,96,'#ddd4c0');const x=c.getContext('2d');x.fillStyle='#2a2622';x.font=`14px ${HAND}`;for(let i=0;i<5;i++)x.fillRect(14,20+i*12,rr(50,100),1);x.strokeStyle='rgba(120,90,50,.8)';x.lineWidth=3;x.beginPath();x.moveTo(64,0);x.lineTo(64,96);x.moveTo(0,48);x.lineTo(128,48);x.stroke();return c}),roughness:.9});
  return c.add(B(pw,hh,pd),[side,side,top,side,side,side],x0,y0+hh/2,z0,{to:g,ry:rr(-.15,.15)})}
function tinTex(){return TX('tin'+S.layer,()=>{const[c]=paintPanel(256,64,'#7c7e78',{soot:.4,rust:6,scratch:12,draw:(x,w,h)=>{x.fillStyle='rgba(225,220,205,.9)';x.fillRect(40,16,90,32);x.fillStyle='#222';x.font=`600 14px ${HAND}`;x.fillText('スライド標本',46,37)}});return c})}
function shelfUnit(c,x0,z0,ry,o={}){const m=mk(c),g=c.g(x0,0,z0,ry),w=o.w||.9,h=o.h||1.8,d=o.d||.4;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>c.add(B(.03,h,.03),m.dsteel,a*(w/2-.015),h/2,b*(d/2-.015),{to:g}));
  const lv=o.levels||[.08,.5,.92,1.34,1.76];lv.forEach(y=>c.add(B(w,.02,d),m.dsteel,0,y,0,{to:g}));
  if(o.fill!==false){const tin=M({map:tinTex(),metalness:.4,roughness:.5});
    lv.slice(0,-1).forEach((y,i)=>{const room=(lv[i+1]||y+.42)-y-.04;let xx=-w/2+.05;let k=0;while(xx<w/2-.1){const t=hash(S.room+c.L+':'+x0+':'+i+':'+xx.toFixed(2))%7,v=hash(S.room+x0+':'+z0+':'+i+':'+(k++))%40;const y0=y+.01;
      if(t<2){const bw=rr(.2,.32),bh=Math.min(room,rr(.16,.32));if(xx+bw>w/2-.03)break;cardBox(c,g,xx+bw/2,y0,rr(-.02,.03),bw,bh,d*rr(.72,.85),v,{ry:rr(-.08,.08),open:v%5===0});xx+=bw+.02}
      else if(t<4){const n=2+(v%5);for(let q=0;q<n&&xx<w/2-.06;q++){binder(c,g,xx+.025,y0,.0,v+q,q===n-1&&v%2?-.18:rr(-.02,.02));xx+=.052}xx+=.05}
      else if(t<5){const n=1+(v%3);for(let q=0;q<n;q++)paperBundle(c,g,xx+.15,y0+q*.11,0,q);xx+=.34}
      else if(t<6){for(let q=0;q<1+(v%2);q++)c.add(C(.06,.06,.11,16),[tin,M({color:'#6e706a',metalness:.5,roughness:.45}),M({color:'#5e605a'})],xx+.07+q*.13,y0+.055,rr(-.05,.05),{to:g});xx+=.3}
      else xx+=rr(.08,.2)}})}
  c.contact(w+.3,d+.3,0,0,.8,g);return g}
/* a stack of boxes standing on the floor */
function boxStack(c,x0,z0,ry,o={}){const g=c.g(x0,0,z0,ry);let y=0;const n=o.n||2;for(let i=0;i<n;i++){const w=rr(.45,.6),h=rr(.3,.42),d=rr(.38,.48);cardBox(c,g,rr(-.03,.03),y,rr(-.03,.03),w,h,d,(hash(x0+':'+z0+':'+i)%40),{ry:rr(-.12,.12),open:i===n-1&&o.open});y+=h}c.contact(1,.9,0,0,.85,g);return g}
function cabinet(c,x0,z0,ry,o={}){const m=mk(c),g=c.g(x0,0,z0,ry),h=o.h||1.3,n=o.n||4;
  const tex=TX('cab'+c.L+n,()=>{const[cc,x]=paintPanel(128,128*n/1.2,'#8a8a80',{soot:.6,scratch:10,draw:(x,w,h)=>{for(let i=0;i<n;i++){const y=i*h/n;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,y,w,3);x.fillStyle='#2a2a26';x.fillRect(w*.38,y+h/n*.25,w*.24,7);x.fillStyle='#ddd';x.fillRect(w*.4,y+h/n*.12,w*.2,10)}}});return cc});
  c.add(B(.46,h,.6),[m.paint,m.paint,m.paint,m.paint,M({map:tex,metalness:.3,roughness:.6}),m.paint],0,h/2,0,{to:g});cabinetKit(c,g,h,n);if(o.open)c.add(B(.42,.24,.5),m.paint,0,h*.62,.42,{to:g});c.contact(.8,.9,0,0,.8,g);return g}
function crtFront(){return TX('crtF'+S.layer,()=>{const[c]=paintPanel(256,224,'#bdb6a2',{soot:.45,scratch:8,g:.4,draw:(x,w,h)=>{
    const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(0,0,0,.12)');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.fillStyle='rgba(40,36,30,.55)';x.beginPath();x.roundRect?x.roundRect(22,18,212,168,18):x.rect(22,18,212,168);x.fill();/* bezel recess */
    x.fillStyle='rgba(255,255,255,.12)';x.fillRect(22,186,212,2);
    x.fillStyle='#2a2722';x.font=`700 13px ${SANS}`;x.fillText('TC-1402',26,207);x.fillStyle='#3a3630';x.beginPath();x.arc(214,204,7,0,7);x.fill();x.fillStyle='#1a1a1a';x.beginPath();x.arc(196,204,2.4,0,7);x.fill();
    for(let i=0;i<6;i++){x.fillStyle='rgba(20,18,15,.45)';x.fillRect(110+i*12,198,6,12)}edgeDark(x,w,h,.35,.05)}});return c})}
function crtVent(){return TX('crtV'+S.layer,()=>{const[c]=paintPanel(128,128,'#b2ab97',{soot:.55,g:.4,draw:(x,w,h)=>{for(let j=0;j<8;j++)for(let i=0;i<5;i++){x.fillStyle='rgba(18,16,13,.75)';x.fillRect(14+i*22,20+j*11,16,4)}edgeDark(x,w,h,.4,.08)}});return c})}
function crt(c,x0,y0,z0,ry,o={}){const m=mk(c),g=c.g(x0,y0,z0,ry);const pl=M({map:TX('crtP'+S.layer,()=>paintPanel(128,128,'#b6af9b',{soot:.5,g:.4,scratch:5})[0]),roughness:.55}),vent=M({map:crtVent(),roughness:.6});
  c.add(B(.44,.38,.06),[pl,pl,pl,pl,M({map:crtFront(),roughness:.5}),pl],0,.19,.17,{to:g});/* front shell with bezel */
  c.add(B(.42,.36,.2),[pl,pl,vent,pl,pl,pl],0,.18,.04,{to:g});
  c.add(B(.3,.26,.16),[pl,pl,vent,pl,pl,M({map:crtVent(),roughness:.6})],0,.16,-.13,{to:g});/* tapering back */
  c.add(B(.3,.02,.3),m.dark,0,.006,0,{to:g});
  const scr=o.on?M({color:'#000',emissive:new THREE.Color(o.on),emissiveIntensity:.5,roughness:.2,map:TX('static',staticTex),emissiveMap:TX('static',staticTex)}):M({color:'#0e100f',roughness:.12,metalness:.25});
  const sg=new THREE.SphereGeometry(1.2,16,12,Math.PI/2-.15,.3,Math.PI/2-.11,.22);/* a gently bulged screen */const sm=new THREE.Mesh(sg,scr);sm.position.set(0,.205,.2-1.2*Math.cos(.15)+.003);
  {const pos=sg.attributes.position,uv=sg.attributes.uv;sg.computeBoundingBox();const bb=sg.boundingBox;for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-bb.min.x)/(bb.max.x-bb.min.x),(pos.getY(i)-bb.min.y)/(bb.max.y-bb.min.y))}
  g.add(sm);c.add(B(.03,.012,.2),m.dark,.12,.003,-.25,{to:g});return g}
function sootPlume(c,x0,y0,z0,ry,w=1.2,h=1.6){/* nothing: soot is painted into the walls */}
function rubble(c,x0,z0,o={}){const m=mk(c),g=c.g(x0,0,z0,0);const n=o.n||14,r=o.r||.8;const conc=M({map:TX('conc'+c.L,()=>paintPanel(128,128,'#6c6862',{soot:.55,g:.8})[0]),roughness:.95});
  for(let i=0;i<n;i++){const s=rr(.12,.42)*(o.s||1);const a=rnd()*7,d=rnd()*r;c.add(B(s*rr(.8,1.6),s*rr(.4,.9),s*rr(.7,1.3)),rnd()<.75?conc:m.dark,Math.cos(a)*d,s*.3+(r-d)*.25*(o.hgt||1),Math.sin(a)*d*.7,{to:g,rx:rr(-.4,.4),ry:rr(0,3),rz:rr(-.4,.4)})}
  if(o.rebar)for(let i=0;i<3;i++)c.add(C(.01,.01,rr(.8,1.4),5),m.dsteel,rr(-r,r)*.5,.5,rr(-.2,.2),{to:g,rz:rr(-1,1),rx:rr(-.5,.5)});
  c.contact(r*2.6,r*2,0,0,.9,g);return g}
function debris(c,x0,x1,z0,z1,n=12){const m=mk(c);const geo=B(1,1,1);const mats=[M({color:'#8f8b82'}),m.dark];
  mats.forEach((mt,j)=>{const k=Math.ceil(n/2);const im=new THREE.InstancedMesh(geo,mt,k);const o=new THREE.Object3D();
    for(let i=0;i<k;i++){o.position.set(rr(x0,x1),.012,rr(z0,z1));o.rotation.set(0,rr(0,3),0);o.scale.set(rr(.03,.14),rr(.01,.04),rr(.03,.12));o.updateMatrix();im.setMatrixAt(i,o.matrix)}
    im.receiveShadow=true;im.userData.nohit=1;c.sc.add(im)})}
function hangSign(c,t,sub,x0,y0,z0,w=.9){const m=mk(c),g=c.g(x0,y0,z0,0);g.rotation.z=.03;const tx=TX('hs'+c.L+t,()=>plate(t,{w:512,h:120,fs:t.length>8?36:46,bg:'#e6e1d4',fg:'#2b2a26',sub,subfs:16,soot:.55}));
  c.add(B(w,.21,.02),[m.steel,m.steel,m.steel,m.steel,M({map:tx}),M({map:tx})],0,0,0,{to:g});[-w*.42,w*.42].forEach(a=>c.add(C(.004,.004,.3,4),m.dark,a,.25,0,{to:g,cast:false}));return g}
function jarMesh(c,x0,y0,z0,key,o={}){mats();const g=c.g(x0,y0,z0,0);const h=o.h||.5,r=o.r||.14;
  c.add(C(r,r,h,24,1,true),new THREE.MeshStandardMaterial({color:'#9bb3aa',transparent:true,opacity:.28,roughness:.08,metalness:.1,depthWrite:false,side:THREE.DoubleSide}),0,h/2,0,{to:g,cast:false});
  const lv=o.level??.85;c.add(C(r*.96,r*.96,h*lv,24),new THREE.MeshStandardMaterial({color:o.liquid||'#6f7d52',transparent:true,opacity:.42,roughness:.2,depthWrite:false}),0,h*lv/2,0,{to:g,cast:false});
  c.add(C(r*1.05,r*1.05,.04,24),MAT.dsteel,0,h+.02,0,{to:g});c.add(C(r*1.08,r*1.08,.03,24),MAT.dsteel,0,.015,0,{to:g});
  /* inside: one small one, drifting in the liquid. It turns its mouth to you like the big ones do */
  if(key){const mh=Math.min(.24,h*lv*.62),b=c.billboard('mini',0,0,0,mh,{glow:'#3a3a32'});g.add(b);const y0=Math.max(.04,h*lv*.5-mh*.55);b.position.set(0,y0,0);g.userData.mini=b;b.userData.y0=y0;b.userData.ph=hash(key)%10}return g}

/* ---------- printed matter ---------- */
function noticeBoard(){const w=720,h=510;const[c,x]=cv(w,h);
  x.fillStyle='#4a3b2a';x.fillRect(0,0,w,h);x.fillStyle='#8a6a45';x.fillRect(14,14,w-28,h-28);grain(x,w,h,30,4,.7);speck(x,w,h,.3);
  const pin=(px,py,col)=>{blot(x,px+2,py+3,7,7,'rgba(0,0,0,.5)');x.fillStyle=col;x.beginPath();x.arc(px,py,5,0,7);x.fill()};
  let[p,q]=paper(300,250,'#e8e2d2');q.fillStyle='#2b2722';q.font=`700 22px ${SANS}`;q.fillText('当直表　4月',20,38);q.font=`14px ${SANS}`;q.fillStyle='#3a352e';
  ['7','8','9','10','11','12','13','14'].forEach((d,i)=>{q.fillRect(20,56+i*23,260,1);q.fillText(`4/${d}`,24,74+i*23)});q.fillRect(80,52,1,190);
  q.font=`19px ${HF.mochi}`;q.fillStyle='#1f2a4a';['桐原','望月','　—','桐原','須藤','0231','',''].forEach((n,i)=>q.fillText(n,96,74+i*23));q.fillStyle='rgba(180,40,30,.75)';q.font=`600 15px ${HAND}`;q.fillText('交代 → ？',170,189);q.fillText('（未記入）',170,212);
  burnEdge(q,300,250,.55);x.save();x.translate(40,40);x.rotate(-.025);x.drawImage(p,0,0);x.restore();pin(190,46,'#b22');
  [p,q]=paper(250,170,'#ece6d6');q.fillStyle='#2b2722';q.font=`700 19px ${SANS}`;q.fillText('定期健康診断のお知らせ',14,34);lines(q,['日時　4月18日（金）','場所　管理棟 2F 会議室','対象　全職員（収容区画担当は','　　　　午前中に受診のこと）'],16,64,22,`13px ${SANS}`,'#4a443b');
  burnEdge(q,250,170,.4);x.save();x.translate(380,36);x.rotate(.02);x.drawImage(p,0,0);x.restore();pin(505,44,'#2a5');
  [p,q]=paper(230,150,'#efe9da');q.fillStyle='#2b2722';q.font=`700 17px ${SANS}`;q.fillText('給湯室の使い方',14,30);lines(q,['・使ったカップは各自で洗うこと','・ポットの湯は最後の人が足す','・喫煙はこの部屋の換気扇の下で'],14,58,24,`13px ${SANS}`,'#4a443b');
  x.save();x.translate(400,236);x.rotate(-.03);x.drawImage(p,0,0);x.restore();pin(515,242,'#dd3');
  [p,q]=paper(220,150,'#f2eca0');lines(q,['冷蔵庫の羊羹','食べた人','名乗り出てください','　　　　　　—望月'],14,34,31,`21px ${HF.mochi}`,'#2b2a3a');x.save();x.translate(72,318);x.rotate(.05);x.drawImage(p,0,0);x.restore();pin(180,322,'#b22');
  [p,q]=paper(150,80,'#fff9c8');lines(q,['すみません','　　　　戸叶'],14,32,30,`18px ${HF.s0005}`,'#2b2a3a');x.save();x.translate(250,410);x.rotate(-.08);x.drawImage(p,0,0);x.restore();
  sootLayer(x,w,h,.55,.7,[],170);return c}
function calendarTex(mark){const w=360,h=520;const[c,x]=paper(w,h,'#ece7da');x.fillStyle='#4a6f8a';x.fillRect(0,0,w,150);grain(x,w,150,10,3,.3);
  x.fillStyle='#e9eef2';x.font=`700 54px ${SANS}`;x.fillText('4',28,96);x.font=`600 18px ${SANS}`;x.fillText('APRIL 1997',92,90);x.font=`13px ${SANS}`;x.fillText('平成9年',94,62);
  const dw=(w-30)/7;x.font=`700 13px ${SANS}`;['日','月','火','水','木','金','土'].forEach((d,i)=>{x.fillStyle=i==0?'#b33':'#444';x.fillText(d,15+i*dw+dw/2-6,180)});
  x.font=`20px ${SANS}`;for(let d=1;d<=30;d++){const k=d+1,col=k%7,row=k/7|0,X=15+col*dw,Y=212+row*58;x.fillStyle=col==0?'#b33':'#3a352e';x.fillText(String(d),X+6,Y);
    if(d<(mark==='lab'?13:12)){x.strokeStyle='rgba(60,60,60,.55)';x.lineWidth=2;x.beginPath();x.moveTo(X+4,Y+10);x.lineTo(X+dw-8,Y-18);x.stroke()}
    if(mark==='lab'&&d===13){x.strokeStyle='rgba(170,30,20,.85)';x.lineWidth=3;x.beginPath();x.arc(X+16,Y-6,19,0,7);x.stroke();x.fillStyle='rgba(30,50,110,.9)';x.font=`600 12px ${HAND}`;x.fillText('朝 研究室',X-2,Y+22);x.font=`20px ${SANS}`}}
  if(mark!=='lab'){x.fillStyle='rgba(30,50,110,.85)';x.font=`600 13px ${HAND}`;x.fillText('健診',15+5*dw+2,212+2*58+20);x.fillText('定例',15+6*dw+2,212+1*58+20)}
  sootLayer(x,w,h,.5,.45,[],h/3);burnEdge(x,w,h,.5);return c}
function clockFace(hh=10,mm=47){const s=256;const[c,x]=cv(s,s);x.fillStyle='#ddd8cc';x.fillRect(0,0,s,s);grain(x,s,s,6,3,.3);x.translate(s/2,s/2);x.fillStyle='#2a2826';x.font=`700 22px ${SANS}`;x.textAlign='center';x.textBaseline='middle';
  for(let i=1;i<=12;i++){const a=i/12*Math.PI*2;x.fillText(i,Math.sin(a)*96,-Math.cos(a)*96)}
  const hand=(a,l,wd)=>{x.save();x.rotate(a);x.fillRect(-wd/2,-l,wd,l+14);x.restore()};hand((hh+mm/60)/12*Math.PI*2,58,8);hand(mm/60*Math.PI*2,88,5);
  x.setTransform(1,0,0,1,0,0);const g=x.createLinearGradient(0,0,0,s);g.addColorStop(0,'rgba(12,10,8,.85)');g.addColorStop(.7,'rgba(12,10,8,.45)');g.addColorStop(1,'rgba(12,10,8,.3)');x.fillStyle=g;x.fillRect(0,0,s,s);return c}
function clock(c,x0,y0,z0,ry,hh,mm){const g=c.g(x0,y0,z0,ry);c.add(C(.16,.16,.04,32),[M({color:'#3a3734'}),M({map:TX('clk'+hh+mm,()=>clockFace(hh,mm)),roughness:.3}),M({color:'#3a3734'})],0,0,.02,{rx:Math.PI/2,to:g});return g}
function newspaper(){const w=420,h=300;const[c,x]=paper(w,h,'#d6cfbd');x.fillStyle='#2a2622';x.font=`700 30px ${SANS}`;x.fillText('朝　刊',16,40);x.font=`12px ${SANS}`;x.fillText('1997年（平成9年）4月12日　土曜日',150,32);
  x.fillStyle='#3a352e';x.fillRect(14,50,w-28,2);for(let col=0;col<6;col++)for(let l=0;l<15;l++){x.fillStyle=`rgba(50,45,40,${rr(.35,.6).toFixed(2)})`;x.fillRect(w-28-col*66,64+l*15,rr(40,60),6)}
  x.fillStyle='#2a2622';x.font=`700 22px ${SANS}`;x.fillText('桜前線、東北へ',16,90);burnEdge(x,w,h,.55);return c}
/* an old snapshot: June 1993, two people at the gate of the new building. It is rendered as a small 3D scene and
   then spoiled the way a cheap camera and thirty years would: out of focus, faded, grainy. Nobody's face can be read. */
let PHOTO=null;
function photoTex(){if(PHOTO)return PHOTO;const W=900,H=620;tseed=hash('photo93')|1;
  const sc=new THREE.Scene();
  const sky=(()=>{const[c,x]=cv(64,256);const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#b9bdbd');g.addColorStop(.55,'#dcdcd6');g.addColorStop(1,'#e9e7e0');x.fillStyle=g;x.fillRect(0,0,64,256);return new THREE.CanvasTexture(c)})();sky.encoding=THREE.sRGBEncoding;sc.background=sky;
  sc.fog=new THREE.Fog('#d9d8d2',45,160);
  sc.add(new THREE.HemisphereLight('#f4f2ea','#5c5850',1.05));const sun=new THREE.DirectionalLight('#fff1dc',.8);sun.position.set(-8,14,6);sc.add(sun);
  const L=o=>new THREE.MeshLambertMaterial(o),tx=(w,h,f)=>{const[c,x]=cv(w,h);f(x,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
  /* ground */
  const asph=tx(256,256,(x,w,h)=>{x.fillStyle='#77746d';x.fillRect(0,0,w,h);x.globalAlpha=.35;x.drawImage(noise(w,h),0,0);x.globalAlpha=.2;x.drawImage(noise(w/8,h/8),0,0,w,h);x.globalAlpha=1});asph.wrapS=asph.wrapT=THREE.RepeatWrapping;asph.repeat.set(40,40);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(200,200),L({map:asph}));gr.rotation.x=-Math.PI/2;sc.add(gr);
  const kerb=new THREE.Mesh(new THREE.BoxGeometry(60,.15,.4),L({color:'#a9a69c'}));kerb.position.set(0,.07,-9);sc.add(kerb);
  const lawn=new THREE.Mesh(new THREE.PlaneGeometry(60,8),L({color:'#5d6a45'}));lawn.rotation.x=-Math.PI/2;lawn.position.set(0,.01,-13.2);sc.add(lawn);
  /* the building: long, four floors of window bands, new concrete */
  const fac=tx(1024,256,(x,w,h)=>{x.fillStyle='#cfc9bb';x.fillRect(0,0,w,h);x.globalAlpha=.12;x.drawImage(noise(w/4,h/4),0,0,w,h);x.globalAlpha=1;
    for(let r=0;r<4;r++)for(let k=0;k<24;k++){const x0=14+k*42,y0=26+r*56;const g=x.createLinearGradient(0,y0,0,y0+32);g.addColorStop(0,'#7c8588');g.addColorStop(.4,'#4a5256');g.addColorStop(1,'#353b3e');x.fillStyle=g;x.fillRect(x0,y0,34,32);
      x.fillStyle='rgba(235,238,236,'+(.1+rnd()*.25).toFixed(2)+')';x.fillRect(x0,y0,34,6);x.fillStyle='#bdb7a9';x.fillRect(x0+16,y0,2,32);if(rnd()<.2){x.fillStyle='rgba(220,215,200,.55)';x.fillRect(x0+2,y0+4,14,26)}}
    x.fillStyle='rgba(90,84,74,.25)';for(let r=0;r<5;r++)x.fillRect(0,18+r*56,w,3);x.fillStyle='rgba(60,54,46,.18)';for(let k=0;k<30;k++)x.fillRect(rnd()*w,rnd()*h*.6+h*.3,rr(1,3),rr(10,40))});
  const bld=new THREE.Mesh(new THREE.BoxGeometry(52,12,12),[L({color:'#bab4a6'}),L({color:'#bab4a6'}),L({color:'#a8a295'}),L({color:'#bab4a6'}),L({map:fac}),L({color:'#bab4a6'})]);bld.position.set(8,6,-34);bld.rotation.y=-.32;sc.add(bld);
  const ent=new THREE.Mesh(new THREE.BoxGeometry(6,3.2,.3),L({color:'#2e3234'}));ent.position.set(0,1.6,-27.6);ent.rotation.y=-.32;sc.add(ent);
  /* trees, left */
  for(let i=0;i<46;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(rr(1.1,2.4),1),L({color:new THREE.Color().setHSL(rr(.22,.3),rr(.18,.3),rr(.16,.3))}));m.position.set(rr(-24,-8),rr(2.5,8),rr(-26,-12));m.scale.y=rr(.8,1.2);sc.add(m)}
  for(let i=0;i<6;i++){const t=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,4,8),L({color:'#3a3128'}));t.position.set(rr(-20,-10),2,rr(-20,-12));sc.add(t)}
  /* the gate post and its name plate (vertical) */
  const post=new THREE.Mesh(new THREE.BoxGeometry(.7,2.5,.7),L({color:'#a19b8e'}));post.position.set(2.3,1.25,-5.6);post.rotation.y=-.25;sc.add(post);
  const pl=tx(128,512,(x,w,h)=>{x.fillStyle='#ece7d8';x.fillRect(0,0,w,h);x.strokeStyle='#8b8577';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#120f0c';x.font=`700 84px "Noto Serif JP","Noto Sans JP",serif`;x.textAlign='center';[...'羽野研究所'].forEach((ch,k)=>x.fillText(ch,w/2,90+k*92))});
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(.4,1.85),L({map:pl}));plate.position.set(2.3,1.3,-5.6);plate.rotation.y=-.25;plate.translateZ(.352);sc.add(plate);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(.85,.12,.85),L({color:'#8c867a'}));cap.position.set(2.3,2.56,-5.6);cap.rotation.y=-.25;sc.add(cap);
  /* two people. Rough figures; at this distance and this blur that is all a face would be */
  const person=(px,pz,ry,coat,trousers,hair,ht)=>{const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=ry;sc.add(g);const sk=L({color:'#c2a088'}),cm=L({color:coat}),tm=L({color:trousers});
    const add=(geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);g.add(o);return o};const s=ht/1.72;
    add(new THREE.CylinderGeometry(.065*s,.055*s,.82*s,10),tm,-.1*s,.41*s,0);add(new THREE.CylinderGeometry(.065*s,.055*s,.82*s,10),tm,.1*s,.41*s,.02);
    add(new THREE.BoxGeometry(.12*s,.07*s,.26*s),L({color:'#1d1b19'}),-.1*s,.035*s,.05*s);add(new THREE.BoxGeometry(.12*s,.07*s,.26*s),L({color:'#1d1b19'}),.1*s,.035*s,.07*s);
    add(new THREE.CylinderGeometry(.2*s,.25*s,.72*s,16),cm,0,1.12*s,0);/* torso */add(new THREE.CylinderGeometry(.24*s,.29*s,.42*s,16,1,true),cm,0,.66*s,0);/* coat skirt */
    add(new THREE.SphereGeometry(.21*s,16,10),cm,0,1.46*s,0).scale.set(1.15,.45,.7);/* shoulders */
    add(new THREE.CylinderGeometry(.055*s,.05*s,.66*s,8),cm,-.27*s,1.15*s,0,0,.08);add(new THREE.CylinderGeometry(.055*s,.05*s,.66*s,8),cm,.27*s,1.15*s,.03,-.1,-.06);
    add(new THREE.SphereGeometry(.05*s,8,6),sk,-.3*s,.8*s,0);add(new THREE.SphereGeometry(.05*s,8,6),sk,.3*s,.8*s,.05*s);
    add(new THREE.CylinderGeometry(.05*s,.055*s,.1*s,8),sk,0,1.56*s,0);const hd=add(new THREE.SphereGeometry(.11*s,16,12),sk,0,1.68*s,.005);hd.scale.set(.9,1.12,1);
    const hr=add(new THREE.SphereGeometry(.118*s,16,12,0,Math.PI*2,0,Math.PI*.55),L({color:hair}),0,1.7*s,-.012*s);hr.scale.set(.95,1.1,1.02);
    const sh=new THREE.Mesh(new THREE.CircleGeometry(.5,20),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.22,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(px+.12,.012,pz-.08);sh.scale.set(1,.55,1);sc.add(sh)};
  person(-.55,-4.3,.25,'#e9e7df','#3a3936','#1c1916',1.74);/* lab coat */
  person(.45,-4.5,-.18,'#353331','#2c2b29','#211d1a',1.8);/* dark jacket */
  /* render to an image */
  const cam=new THREE.PerspectiveCamera(46,W/H,.1,200);cam.position.set(-.4,1.5,2.6);cam.lookAt(.4,2.9,-8);cam.rotation.z+=.025;
  const rt=new THREE.WebGLRenderTarget(W,H);rt.texture.encoding=THREE.sRGBEncoding;const pr=renderer.getPixelRatio();
  renderer.setRenderTarget(rt);renderer.clear();const te=renderer.toneMappingExposure;renderer.toneMappingExposure=1.0;renderer.render(sc,cam);renderer.toneMappingExposure=te;
  const px=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,px);renderer.setRenderTarget(null);rt.dispose();
  sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});sky.dispose();
  const[a,y]=cv(W,H);const id=y.createImageData(W,H);for(let r=0;r<H;r++)id.data.set(px.subarray((H-1-r)*W*4,(H-r)*W*4),r*W*4);y.putImageData(id,0,0);
  /* the camera missed focus and shook a little; the print has faded warm */
  const[c,x]=cv(W,H);x.filter='blur(1.7px) contrast(.92) saturate(.88) sepia(.18) brightness(1.12)';x.drawImage(a,0,0);x.globalAlpha=.35;x.drawImage(a,5,1);x.globalAlpha=1;x.filter='none';
  x.save();x.globalCompositeOperation='soft-light';x.fillStyle='rgba(255,165,120,.4)';x.fillRect(0,0,W,H);x.restore();
  x.save();x.globalCompositeOperation='lighten';x.fillStyle='rgba(40,32,30,1)';x.fillRect(0,0,W,H);x.restore();/* lifted blacks */
  x.save();x.globalCompositeOperation='screen';let g=x.createLinearGradient(0,0,200,0);g.addColorStop(0,'rgba(255,110,40,.5)');g.addColorStop(1,'rgba(255,110,40,0)');x.fillStyle=g;x.fillRect(0,0,200,H);x.restore();
  x.save();x.globalCompositeOperation='overlay';x.globalAlpha=.07;x.drawImage(noise(W/2,H/2),0,0,W,H);x.globalAlpha=.2;x.drawImage(noise(W,H),0,0);x.restore();
  g=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(40,24,12,.4)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.font=`700 30px "DotGothic16",monospace`;x.fillStyle='rgba(255,140,40,.88)';x.shadowColor='rgba(255,100,20,.9)';x.shadowBlur=9;x.fillText("'93  6  12",W-215,H-36);x.restore();
  for(let k=0;k<110;k++){x.fillStyle=`rgba(255,255,250,${rr(.15,.6).toFixed(2)})`;x.fillRect(rr(0,W),rr(0,H),rr(1,3),rr(1,3))}
  x.strokeStyle='rgba(250,248,240,.3)';x.lineWidth=1;for(let k=0;k<8;k++){x.beginPath();const sx=rr(0,W),sy=rr(0,H);x.moveTo(sx,sy);x.lineTo(sx+rr(-160,160),sy+rr(-30,30));x.stroke()}
  x.strokeStyle='rgba(255,252,245,.4)';x.lineWidth=2.5;x.beginPath();x.moveTo(W*.7,0);x.quadraticCurveTo(W*.68,H*.5,W*.73,H);x.stroke();
  burnEdge(x,W,H,.65);blot(x,W,0,250,200,'rgba(20,12,6,.95)');blot(x,W-30,20,130,110,'rgba(8,5,2,.98)');
  x.globalCompositeOperation='destination-in';x.fillStyle='#000';x.beginPath();x.roundRect?x.roundRect(0,0,W,H,14):x.rect(0,0,W,H);x.fill();x.globalCompositeOperation='source-over';
  PHOTO=c;return c}
function memoTex(arr,o={}){const w=o.w||300,h=o.h||(60+arr.length*(o.lh||34));const[c,x]=paper(w,h,o.tone||'#f2eca0');lines(x,arr,o.x||18,o.y||40,o.lh||34,`600 ${o.fs||21}px ${o.font||HAND}`,o.col||'#2b2a3a');if(o.cross)o.cross(x,w,h);if(o.burn!==false)burnEdge(x,w,h,o.burn||.4);return c}
function docTex(title,arr,o={}){const w=o.w||420,h=o.h||560;const[c,x]=paper(w,h,o.tone||'#e8e2d2');x.fillStyle='#2b2722';x.font=`700 ${o.tfs||22}px ${SANS}`;x.fillText(title,26,48);x.fillRect(26,60,w-52,2);
  lines(x,arr,26,94,o.lh||26,`${o.fs||15}px ${o.font||SANS}`,'#3a352e');if(o.extra)o.extra(x,w,h);burnEdge(x,w,h,o.burn??.55);return c}
function whiteboard(t){const w=640,h=420;const[c,x]=cv(w,h);x.fillStyle='#d9d8d2';x.fillRect(0,0,w,h);grain(x,w,h,8,3,.25);
  x.fillStyle='rgba(60,70,120,.15)';for(let i=0;i<14;i++)x.fillRect(rr(20,w-200),rr(20,h-40),rr(60,200),rr(4,10));
  x.fillStyle='rgba(30,40,90,.9)';x.font=`50px ${HF.s0000}`;x.fillText(t,70,h*.52);x.font=`24px ${HF.s0000}`;x.fillStyle='rgba(30,40,90,.5)';x.fillText('4/12',w-130,60);
  sootLayer(x,w,h,.55,.6,[],h/2);return c}
function brassKeyTex(rust){/* the vector key from the facility draft, painted for the 3D scene */const w=256,h=256;const[c,x]=cv(w,h);x.translate(128,96);x.rotate(-.6);
  const g=x.createLinearGradient(-50,-50,50,50);g.addColorStop(0,rust?'#b58f55':'#e3c27a');g.addColorStop(.5,rust?'#8a6630':'#c49a4c');g.addColorStop(1,rust?'#4a3216':'#8a6428');
  x.fillStyle=rust?'#4a3418':'#6c4b1e';const head=(s)=>{x.beginPath();x.moveTo(-58*s,-30*s);x.lineTo(-38*s,-54*s);x.lineTo(38*s,-54*s);x.lineTo(58*s,-30*s);x.lineTo(58*s,34*s);x.lineTo(38*s,54*s);x.lineTo(-38*s,54*s);x.lineTo(-58*s,34*s);x.closePath()};
  head(.6);x.fill();x.fillStyle=g;head(.55);x.fill();x.fillStyle='#000';x.beginPath();x.roundRect?x.roundRect(-13,-24,26,16,8):x.rect(-13,-24,26,16);x.fill();
  x.fillStyle=g;x.beginPath();x.moveTo(-12,32);x.lineTo(10,32);x.lineTo(10,140);x.lineTo(4,152);x.lineTo(-3,152);x.lineTo(-13,140);x.lineTo(-16,128);x.lineTo(-11,120);x.lineTo(-17,108);x.lineTo(-11,98);x.lineTo(-16,86);x.lineTo(-11,76);x.lineTo(-14,60);x.closePath();x.fill();
  x.fillStyle='rgba(60,40,15,.6)';x.fillRect(-3,44,3,104);if(rust){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';for(let i=0;i<14;i++)blot(x,rr(40,220),rr(30,220),rr(6,18),rr(5,14),'rgba(110,50,20,.6)')}return c}

function staticTex(){const[cc,x]=cv(128,96);x.drawImage(noise(128,96),0,0);return cc}
function coatTex(){const[cc,x]=cv(200,420);const gg=x.createLinearGradient(0,0,200,0);gg.addColorStop(0,'#bdb7a8');gg.addColorStop(.5,'#e3ddcf');gg.addColorStop(1,'#a9a394');x.fillStyle=gg;x.beginPath();x.moveTo(100,8);x.lineTo(150,30);x.quadraticCurveTo(190,60,185,410);x.lineTo(15,410);x.quadraticCurveTo(10,60,50,30);x.closePath();x.fill();sootLayer(x,200,420,.5,.9,[],100);return cc}
function floorPaperTex(){const[p,x]=paper(128,180,'#dcd3bf');x.fillStyle='rgba(60,50,40,.55)';for(let i=0;i<9;i++)x.fillRect(16,26+i*15,rr(60,96),4);burnEdge(x,128,180,.5);return p}
function doorwayTex(){const w=128,h=256;const[c,x]=cv(w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#020202');g.addColorStop(.75,'#070606');g.addColorStop(1,'#141210');x.fillStyle=g;x.fillRect(0,0,w,h);
  const f=x.createLinearGradient(0,h*.82,0,h);f.addColorStop(0,'rgba(40,36,32,0)');f.addColorStop(1,'rgba(52,48,42,.9)');x.fillStyle=f;x.beginPath();x.moveTo(0,h);x.lineTo(w,h);x.lineTo(w*.78,h*.82);x.lineTo(w*.22,h*.82);x.closePath();x.fill();
  const s=x.createLinearGradient(0,0,w*.2,0);s.addColorStop(0,'rgba(0,0,0,.9)');s.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=s;x.fillRect(0,0,w*.2,h);return c}

/* the founders' board in the office, and the cornerstone in the lobby */
/* the people who ran the place. Under 羽野 it was 羽野研究所; afterwards the four below ran it under these assumed names, with one more whose name was cut off the board, and ラオル, who came later */
const FOUNDERS=[['所長','羽野　藍良'],['調停','アルビテル'],['管理','クラトル'],['研究','スクルタトル'],['指導','マギステル'],['','ラオル'],['','']];
function foundersTex(){const[c]=paintPanel(360,520,'#3a2a20',{soot:.5,scratch:6,draw:(x,w,h)=>{x.strokeStyle='rgba(200,160,90,.45)';x.lineWidth=3;x.strokeRect(10,10,w-20,h-20);
    x.fillStyle='#d8c08a';x.font=`700 26px ${SANS}`;x.textAlign='center';x.fillText('運　営',w/2,54);
    FOUNDERS.forEach(([n,nm],i)=>{const y=86+i*58;const g=x.createLinearGradient(0,y,0,y+38);const nw=nm==='ラオル';g.addColorStop(0,nw?'#d8bb78':'#a88a4e');g.addColorStop(1,nw?'#9a7a40':'#6e5530');x.fillStyle=g;x.fillRect(34,y,w-68,32);
      x.fillStyle='#2a1e10';x.font=`600 15px ${SANS}`;x.textAlign='left';x.fillText(n,46,y+22);x.font=`600 18px ${SANS}`;
      if(nm)x.fillText(nm,120,y+23);else{x.strokeStyle='rgba(40,28,14,.85)';x.lineWidth=1.5;for(let k=0;k<26;k++){x.beginPath();const sx=146+Math.random()*130;x.moveTo(sx,y+5+Math.random()*6);x.lineTo(sx+rr(-14,14),y+20+Math.random()*8);x.stroke()}}
      if(i===0){blot(x,190,y+16,140,26,'rgba(20,12,6,.85)')}})}});return c}
function cornerTex(){const[c]=paintPanel(300,420,'#4a4844',{soot:.45,g:.7,draw:(x,w,h)=>{x.fillStyle='rgba(20,18,16,.55)';x.font=`700 54px ${SANS}`;x.textAlign='center';
    ['定','礎'].forEach((t,i)=>x.fillText(t,w/2,90+i*66));x.font=`500 22px ${SANS}`;x.fillText('一九九二年三月',w/2,250);
    x.font=`600 30px ${SANS}`;x.fillText('羽野研究所',w/2,330);
    /* the newer brass plate screwed over the old name; one screw is gone and it hangs a little */
    x.save();x.translate(w/2,322);x.rotate(.06);const g=x.createLinearGradient(0,-26,0,26);g.addColorStop(0,'#b0925a');g.addColorStop(1,'#73592f');x.fillStyle=g;x.fillRect(-104,-26,196,46);
    x.fillStyle='#2a1e10';x.font=`700 26px ${SANS}`;x.fillText('マガイラボ',-6,8);x.fillStyle='#3a3026';[[-96,-18],[84,-18],[-96,12]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,3.5,0,7);x.fill()});x.restore();
    x.fillStyle='rgba(20,18,16,.55)';x.font=`600 30px ${SANS}`;x.save();x.beginPath();x.rect(w/2+92,300,40,40);x.clip();x.fillText('羽野研究所',w/2,330);x.restore()}});return c}
