/* ═════ the specimen room, the watch room, and what the fire left in the third layer ═════ */
/* ground glass: clear when you look straight through it, bright where it turns away, one streak of lamp down the side */
const jarGlass=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);y=position.y;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 n,v;varying float y;void main(){float f=1.-abs(dot(n,v));float e=pow(f,2.6);float s=smoothstep(.06,.0,abs(n.x+.52))*.34+smoothstep(.03,.0,abs(n.x-.66))*.2;vec3 c=mix(vec3(.34,.4,.37),vec3(.72,.78,.73),e);gl_FragColor=vec4(c*(.5+.5*e)+s*.6,clamp(.05+.72*e+s,0.,.86));}'});
/* old spirit: tea at the bottom where it has settled, thinner above, with a lit skin on top */
const jarFluid=(col,top)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:new THREE.Color(col)},t:{value:top}},vertexShader:'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);y=position.y;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 k;uniform float t;varying vec3 n,v;varying float y;void main(){float d=abs(dot(n,v));float h=clamp(y/t,0.,1.);float skin=smoothstep(.012,.0,t-y);gl_FragColor=vec4(k*(.42+.5*h+.5*skin),mix(.62,.34,h)*(.55+.45*d)+skin*.3);}'});
const turn=(p,n=22)=>new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),n);
/* the label: number and floor filled in, the line for a name scored through until the paper tore */
const jarLabel=(i,big)=>signT('jl'+i+(big?'b':''),160,64,(x,w,h)=>{const[p]=paper(w,h,'#d8cba8');x.drawImage(p,0,0);x.strokeStyle='#6a2a20';x.lineWidth=3;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#241c14';x.font=`600 21px ${HAND}`;x.fillText('第 '+['十二','十三','十七','二十','二一','三','五','六','八'][i%9]+' 号',14,29);
  x.fillStyle='#4a3e30';x.font=`13px ${SANS}`;x.fillText('名',14,52);x.fillStyle='#1a120c';for(let k=0;k<7;k++)x.fillRect(34+rnd()*8,40+k*2,100+rnd()*14,1.6);x.fillStyle='#8a7a5a';x.fillRect(70,44,18,7);burnEdge(x,w,h,.35)},{lowK:.8});
jarMesh=function(c,x0,y0,z0,key,o={}){const m=mk(c),g=c.g(x0,y0,z0,0),h=o.h||.5,r=o.r||.14,lv=(o.level??.85)*h,i=o.i??0;
  /* foot, straight wall, shoulder, ground neck; a knobbed stopper sealed on with pitch that has run */
  const gl=c.add(turn([[0,.004],[r*.94,.004],[r*1.02,.012],[r*1.02,.026],[r,.036],[r,h*.9],[r*.95,h*.955],[r*.84,h*.985],[r*.84,h+.012],[r*.92,h+.018]],26),jarGlass(),0,0,0,{to:g,cast:false});gl.renderOrder=3;
  const lid=c.add(turn([[r*.92,h+.02],[r*.94,h+.034],[r*.86,h+.046],[r*.3,h+.056],[r*.16,h+.066],[r*.2,h+.082],[r*.24,h+.096],[r*.12,h+.11],[0,h+.112]],20),M({map:TX('jlid'+c.L,()=>paintPanel(96,96,'#8d958a',{soot:.35,g:.5,scratch:10})[0]),roughness:.4}),0,0,0,{to:g,cast:false});lid.renderOrder=3;
  c.add(ring(r*.99,.008,5,24),M({color:'#7f8b80',roughness:.3}),0,.012,0,{to:g,rx:H2,cast:false});c.add(ring(r*.89,.009,5,22),m.black,0,h+.016,0,{to:g,rx:H2,cast:false});parts(c,g,m.black,[0,1,2,3].map(k=>{const a=k*1.7+i*2;return[B(.012,.03+.02*((k+i)%3),.006),Math.sin(a)*r*.9,h-.002,Math.cos(a)*r*.9,0,a]}),{cast:false});
  const fl=c.add(turn([[0,.02],[r*.955,.02],[r*.955,lv],[0,lv]],24),jarFluid(o.liquid||['#8a7a42','#a07a34','#7f8a4c','#94602c','#6e4a22'][i%5],lv),0,0,0,{to:g,cast:false});fl.renderOrder=1;
  /* where the spirit used to stand, and what has settled out of it */
  if(h*.9-lv>.05){const n=3;for(let k=0;k<n;k++){const y=lv+(h*.86-lv)*(k+1)/(n+.3);const q=c.add(C(r*.985,r*.985,.006,24,1,true),new THREE.MeshLambertMaterial({color:'#5a4626',transparent:true,opacity:.5-k*.12,depthWrite:false,side:THREE.DoubleSide}),0,y,0,{to:g,cast:false});q.renderOrder=2}}
  c.add(turn([[0,.034],[r*.5,.03],[r*.93,.021]],14),M({color:'#54482c'}),0,0,0,{to:g,cast:false});
  c.add(new THREE.CylinderGeometry(r*1.012,r*1.012,.074,10,1,true,-.62,1.24),M({map:jarLabel(i),side:THREE.DoubleSide}),0,h*.8,0,{to:g,cast:false});
  if(key){const one=(mh,x,y,z)=>{const b=c.billboard('mini',0,0,0,mh,{glow:'#3a3a32'});g.add(b);b.position.set(x,y,z);return b},mh=i===2?Math.min(.29,lv*.86):Math.min(.24,lv*.62),b=one(mh,0,0,0),y=Math.max(.04,lv*.5-mh*.55);b.position.y=y;g.userData.mini=b;b.userData.y0=y;b.userData.ph=hash(key)%10;
    /* no two jars hold the same thing: a pair that cannot be told apart, one that has outgrown its jar, a brood, one left behind */
    const more=i===1?[[mh*.8,.055,y-.02,-.035]]:i===3?[[.075,-.07,.05,.03],[.06,.075,.09,-.02],[.066,.05,.035,.06],[.055,-.055,.13,-.05],[.05,.02,.16,.05]]:[];
    if(i===3){b.scale.setScalar(1)}
    const ks=more.map(([s,x,yy,z],k)=>({b:one(s,x,yy,z),x,y:yy,z,k}));if(ks.length)c.anim((dt,t)=>{for(const q of ks){const a=t*(.5+q.k*.13)+q.k*2;q.b.position.set(q.x+Math.sin(a)*.012,q.y+Math.sin(a*1.4)*.014,q.z);q.b.rotation.z=Math.sin(a*.8)*.25}return false});
    /* what fell in with the big one, and lies under it */
    if(i===2)parts(c,g,m.dsteel,[[B(.022,.022,.15),.02,.045,.05,0,1.1],[B(.08,.024,.028),.085,.047,.083,0,1.1]],{cast:false})}
  return g};
/* a wall shelf of the older, smaller jars. Nothing in these moves */
function oldJars(c,x0,y0,z0,list){const m=mk(c),g=c.g(x0,y0,z0,0),n=list.length,W=n*.2;c.add(B(W+.08,.022,.17),m.wood,0,-.011,.085,{to:g});parts(c,g,m.dsteel,[-1,1].flatMap(s=>[[B(.018,.13,.018),s*W*.38,-.085,.012],[B(.018,.018,.13),s*W*.38,-.03,.07]]));
  const gl=[],fl=[],lid=[],pale=[],dark=[];list.forEach((k,i)=>{const x=-W/2+.1+i*.2,r=.052+.008*(i%3),h=.13+.03*((i*2)%3),z=.085,lv=h*(.55+.12*(i%3));gl.push([turn([[0,.002],[r,.004],[r,h*.88],[r*.8,h],[r*.84,h+.006]],14),x,0,z]);lid.push([C(r*.88,r*.84,.014,12),x,h+.01,z]);
    if(k!=='dry')fl.push([turn([[0,.006],[r*.94,.006],[r*.94,lv],[0,lv]],12),x,0,z]);
    if(k==='worm'){const p=[];for(let q=0;q<34;q++){const a=q*.75;p.push([Math.cos(a)*r*(.35+.4*Math.abs(Math.sin(q*.41))),.016+q*lv*.024,Math.sin(a)*r*(.35+.4*Math.abs(Math.cos(q*.3)))])}pale.push([tubeOf(p,.0055,70,4),x,0,z])}
    if(k==='hand'){pale.push([padGeo(.045,.05,.018,.3),x,.04,z,.1]);for(let q=0;q<5;q++)pale.push([C(.0045,.0062,q?.052:.034,5),x+(q?(q-2.5)*.0115:-.03),q?.088:.05,z,0,0,q?(2.5-q)*.09:.85])}
    if(k==='teeth')for(let q=0;q<13;q++)pale.push([B(.009,.014,.009),x+Math.cos(q*2.4)*r*.62*(q%4)/3,.014+(q%3)*.006,z+Math.sin(q*2.4)*r*.62*(q%4)/3,q,q*2,q*.7]);
    if(k==='eye')for(const s of[-1,1]){pale.push([new THREE.SphereGeometry(.016,9,7),x+s*.018,.034+s*.012,z+.01]);dark.push([new THREE.SphereGeometry(.0085,7,5),x+s*.02,.035+s*.012,z+.0205])}
    if(k==='hair'){for(let q=0;q<7;q++)dark.push([tubeOf([[0,lv*.95,0],[Math.cos(q)*r*.5,lv*.6,Math.sin(q)*r*.5],[Math.cos(q*1.7)*r*.7,.02,Math.sin(q*1.7)*r*.7]],.0035,8,3),x,0,z])}
    if(k==='dry')dark.push([padGeo(.05,.02,.04,.5),x,.014,z,0,i]);
    c.add(PL(r*1.1,.032),M({map:jarLabel(5+i%4)}),x,h*.5-(k==='hand'?.03:0),z+r+.002,{to:g,cast:false})});
  parts(c,g,m.black,lid,{cast:false});if(pale.length)parts(c,g,M({color:'#b9a988'}),pale,{cast:false});if(dark.length)parts(c,g,M({color:'#17110d'}),dark,{cast:false});
  const f=parts(c,g,jarFluid('#8a6c34',.16),fl,{cast:false});f.renderOrder=1;const q=parts(c,g,jarGlass(),gl,{cast:false});q.renderOrder=3;return g}

/* ---------- 監視室: a desk somebody sat at every night ---------- */
function watchDesk(c,o={}){const m=mk(c),T=.7375,g=c.g(0,T,.5,0),dk=M({color:'#1d1f20',roughness:.6}),pl=M({map:TX('vtr'+c.L,()=>paintPanel(128,64,'#3a3b3a',{soot:.4,scratch:12,g:.4})[0])});
  /* two time-lapse recorders, the middle screens standing on them */
  for(const s of[-1,1]){const v=c.g(s*.3,0,-.05,0,g);c.add(B(.46,.1,.36),pl,0,.056,0,{to:v});parts(c,v,m.black,[[B(.17,.026,.006),-.11,.074,.181],[B(.1,.024,.006),.13,.076,.181]],{cast:false});parts(c,v,m.chrome,[0,1,2,3,4].map(k=>[B(.026,.012,.01),-.17+k*.036,.03,.183]),{cast:false});
    c.add(PL(.09,.018),new THREE.MeshBasicMaterial({color:o.power?'#3fb48a':'#0c1412'}),.13,.076,.1845,{to:v,cast:false});if(s>0)c.add(B(.185,.022,.09),dk,-.11,.074,.2,{to:v})}
  crt(c,-.85,T+.004,.4,.3,{on:o.on});crt(c,-.3,T+.108,.42,.06,{on:o.on});crt(c,.3,T+.108,.42,-.05,{on:o.on});const last=crt(c,.86,T+.004,.42,-.42,{on:null});
  /* the fourth has a star in its glass */{const n=5;const l=[];for(let i=0;i<9;i++){const a=i*.7+.2,q=.03+.035*(i%3);l.push([B(q,.0022,.001),Math.cos(a)*q*.55,Math.sin(a)*q*.55,0,0,0,a])}const s=c.add(fz(l),new THREE.MeshBasicMaterial({color:'#7d8482'}),.03,.215,.206,{to:last,cast:false})}
  /* the switcher: a sloped box, four camera keys, one held down with tape */
  const sw=c.g(-.04,0,.235,.05,g);c.add(new THREE.CylinderGeometry(.075,.075,.36,3,1),pl,0,.028,0,{to:sw,rz:H2,rx:.0});const top=c.g(0,.058,.038,0,sw);top.rotation.x=.52;parts(c,top,m.cream,[0,1,2].map(k=>[B(.044,.016,.034),-.115+k*.062,.012,0]));c.add(B(.044,.008,.034),M({color:'#7a2a1c'}),.071,.008,0,{to:top});c.add(B(.03,.003,.09),M({color:'#a99a72'}),.071,.014,0,{to:top,ry:.2,cast:false});c.add(C(.016,.018,.022,10),m.black,.135,.014,0,{to:top});
  /* a telephone off its hook */
  const ph=c.g(-.62,0,.2,.35,g);c.add(padGeo(.2,.07,.19,.5),dk,0,.036,0,{to:ph});parts(c,ph,m.cream,[...Array(12).keys()].map(k=>[B(.016,.006,.013),-.024+(k%3)*.024,.078,-.018+(k/3|0)*.02]),{cast:false});parts(c,ph,dk,[[B(.045,.03,.03),-.07,.082,-.06],[B(.045,.03,.03),.07,.082,-.06]]);
  const hs=c.g(.17,.02,.09,.9,ph);parts(c,hs,dk,[[C(.012,.012,.15,7),0,.018,0,0,0,H2],[C(.027,.024,.026,10),-.08,.006,0],[C(.027,.024,.026,10),.08,.006,0]]);{const p=[];for(let k=0;k<26;k++){const a=k*1.3;p.push([-.1+k*.0085,.012+Math.cos(a)*.007,.12+Math.sin(a)*.009])}c.add(tubeOf(p,.0032,60,3),dk,0,0,0,{to:ph,cast:false})}
  /* tea gone to a brown ring, the ring it left beside, cigarette ends, tomorrow's roster never filled in */
  const cup=M({map:TX('yunomi',()=>{const[cc,x]=paintPanel(96,48,'#8f9c94',{soot:.3,g:.3});x.fillStyle='#2f4660';for(let i=0;i<8;i++)x.fillRect(4+i*12,8,3,32);x.fillRect(0,42,96,3);return cc}),side:THREE.DoubleSide});
  c.add(turn([[.024,0],[.03,.004],[.036,.05],[.037,.082]],14),cup,.27,0,.24,{to:g});c.add(C(.034,.034,.002,14),M({color:'#2a1608',roughness:.2}),.27,.03,.24,{to:g,cast:false});c.add(ring(.031,.0022,3,18),M({color:'#5a3a1c'}),.36,.0025,.29,{to:g,rx:H2,cast:false});
  const at=c.g(-.33,0,.27,0,g);c.add(turn([[0,.006],[.045,.006],[.056,.026],[.062,.026],[.052,0]],14),M({color:'#54606a',roughness:.3,side:THREE.DoubleSide}),0,0,0,{to:at});parts(c,at,m.cream,[0,1,2,3,4,5].map(k=>[C(.0038,.0038,.034,5),Math.cos(k*1.9)*.024,.014+k*.0022,Math.sin(k*1.9)*.024,H2-.3,k*1.2]),{cast:false});
  const log=c.g(.55,0,.21,-.22,g),pg=signT('wlog',192,128,(x,w,h)=>{const[p]=paper(w,h,'#d9cfb6');x.drawImage(p,0,0);x.fillStyle='rgba(20,14,8,.4)';x.fillRect(w/2-3,0,6,h);x.fillStyle='rgba(60,50,40,.35)';for(let i=0;i<9;i++)x.fillRect(8,18+i*12,w-16,1);x.fillStyle='#22304e';x.font=`11px ${HF.mochi}`;['21:00 異常なし','22:00 異常なし','23:00 異常なし','0:00 異常なし','1:00 四番、映らず','2:00 '].forEach((t,i)=>x.fillText(t,10,27+i*12));burnEdge(x,w,h,.5)});
  c.add(B(.31,.014,.2),m.black,0,.008,0,{to:log});c.add(PL(.3,.19),M({map:pg}),0,.0165,0,{to:log,rx:-H2,cast:false});c.add(C(.0036,.0036,.13,6),M({color:'#1a2a5a'}),.05,.022,.03,{to:log,rz:H2,ry:.5,cast:false});
  /* the cables, all gathered and gone down through the back */
  for(let k=0;k<5;k++)c.add(tubeOf([[-.8+k*.4,.12,-.24],[-.5+k*.25,.03,-.33],[-.1+k*.06,-.02,-.37],[k*.02,-.6,-.36]],.007,14,4),m.black,0,0,0,{to:g,cast:false});return g}

/* ---------- 第三層 ---------- */
/* a bulkhead lamp: cast body, ribbed glass, a wire cage. The only things down here built to outlast a fire */
function bulkhead(c,x0,y0,z0,ry,o={}){const m=mk(c),g=c.g(x0,y0,z0,ry),col=o.col||'#ff9a5c';parts(c,g,m.dsteel,[[C(.1,.11,.04,14),0,0,.02,H2],[C(.082,.09,.03,14),0,0,.05,H2],[rod(.012,.5,6),0,.34,.03]]);
  const b=new THREE.MeshStandardMaterial({color:'#2a1208',emissive:new THREE.Color(col),emissiveIntensity:1.1});c.add(new THREE.SphereGeometry(.07,12,7,0,Math.PI*2,0,H2),b,0,0,.06,{to:g,rx:H2,cast:false});
  parts(c,g,m.black,[...[0,1,2].map(k=>{const a=new THREE.TorusGeometry(.083,.0045,4,12,PI);return[a,0,0,.058,H2,0,k*PI/3]}),[ring(.084,.005,4,16),0,0,.066],[ring(.055,.004,4,14),0,0,.122]].map(q=>q),{cast:false});
  const n=new THREE.Vector3(Math.sin(ry),0,Math.cos(ry));E.lamps.push({pos:new THREE.Vector3(x0,y0,z0).addScaledVector(n,.42),color:new THREE.Color(col),base:o.i||1.25,light:null,tube:b,shaft:null,flick:o.flick??.05,f:1,lit:true});return g}
/* a run of duct that has come down at one end */
function fallenDuct(c,x0,z0,H,len=1.9){const m=mk(c),g=c.g(x0,H-.2,z0,0);g.rotation.x=.42;c.add(B(.3,.2,len),m.dsteel,0,0,-len/2,{to:g});parts(c,g,m.chrome,[0,.5,1].map(k=>[B(.325,.225,.03),0,0,-.03-k*(len-.06)]));c.add(B(.26,.16,.01),m.black,0,0,-len-.004,{to:g,cast:false});return g}
/* the third cell: the same room again, after its ceiling came in */
function cellRuin(c,W,D,H){const m=mk(c),conc=M({color:'#6e665e'}),r=rng(77);
  /* the hole, its broken lip, the bars left hanging from it */
  const hx=-.75,hz=1.35;c.add(PL(1.5,1.3),m.black,hx,H-.004,hz,{rx:H2,cast:false});const lip=[];for(let i=0;i<16;i++){const a=i/16*PI*2;lip.push([B(.16+r()*.22,.05+r()*.07,.12+r()*.16),hx+Math.cos(a)*(.74+r()*.12),H-.03,hz+Math.sin(a)*(.64+r()*.1),r()*.4,a,r()*.4])}parts(c,c.sc,conc,lip,{cast:false});
  for(let i=0;i<7;i++){const x=hx-.6+i*.2,z=hz-.5+r()*.9,l=.35+r()*.6;c.add(tubeOf([[x,H,z],[x+.02,H-l*.5,z+.03],[x+(r()-.5)*.35,H-l,z+(r()-.5)*.35]],.0075,8,4),m.dsteel,0,0,0,{cast:false})}
  sagCable(c,new THREE.Vector3(hx+.5,H-.05,hz),new THREE.Vector3(1.2,H-.3,.3),.35);
  /* the slab it dropped: one edge on the floor, the other still against the wall */
  const s=c.g(-1.28,.52,.98,.3);s.rotation.set(.12,.25,.86);c.add(B(1.25,.13,.95),conc,0,0,0,{to:s});parts(c,s,m.dsteel,[-.3,0,.3].map((z,i)=>[rod(.008,.3+i*.08,5),.72,0,z,0,0,H2+.2*(i-1)]));const s2=c.g(-.72,.13,.62,.7);s2.rotation.set(.2,.7,-.12);c.add(B(.6,.12,.48),conc,0,0,0,{to:s2});
  rubble(c,-1.15,.7,{r:.55,n:12,s:.8});c.block(-1.8,.3,-.75,1.35);
  /* the door, off its hinges, against the wall beside its own frame */
  const d=c.g(.02,.93,.16,0);d.rotation.set(-.12,0,.16);c.add(B(.78,1.9,.045),M({map:TX('dfall'+c.L,()=>doorTex({soot:1}))}),0,0,0,{to:d});parts(c,d,m.dsteel,[[B(.05,.2,.012),.3,-.05,.03],[C(.01,.01,.12,6),.26,.0,.055,0,0,H2],[B(.03,.12,.03),-.4,.7,0],[B(.03,.12,.03),-.4,-.7,0]])}
