/* ═════ the facility as it was: furniture and the things people leave about ═════
   The palette of the building, used everywhere: white (walls, cabinets, coats), black (bench tops, skirting, door frames,
   chairs), grey (floors, ceilings, filing), silver (ducts, rails, legs, fittings) and copper (pipes, handles, trims, the name
   plates). After the fire it is the same set, sooted: the white goes grey-brown, the copper dark, the silver black.
   The rest of this file is the clutter of a working place — papers, mugs, binders, bottles, coats on hooks, a whiteboard
   with a half-wiped sum on it — so that a memory looks like somewhere people spent their days. */
const LP={blue:'#2c4a86',blueD:'#1c2c50',white:'#e2e2de',white2:'#d4d5d2',black:'#1c1d20',gray:'#8c8f92',lgray:'#b4b7b9',dgray:'#55585c',silver:'#a6abb0',copper:'#a4613a',copperD:'#6e3e24'};
const KMc={};const KM=(col,o={})=>{const k=col+JSON.stringify(o);return KMc[k]||(KMc[k]=MC(Object.assign({color:col},o)))};
const kitTex=(key,w,h,f)=>ctex('kit:'+key,w,h,f);
/* a lab bench: white drawer cabinets on a black toe-kick, a black top, and — if shelf — a silver-railed reagent shelf over it */
function labBench(c,x0,z0,len,ry=0,o={}){const g=c.g(x0,0,z0,ry),d=o.depth||.75,h=.9;
  const cab=kitTex('cab',32,32,(x)=>{x.fillStyle=LP.white;x.fillRect(0,0,32,32);mottle(x,32,32,.4);x.fillStyle='rgba(0,0,0,.28)';for(const y of[0,11,22])x.fillRect(0,y,32,1);x.fillRect(0,0,1,32);x.fillRect(31,0,1,32);x.fillStyle=LP.copper;for(const y of[4,15,26])x.fillRect(12,y,8,2)});
  const cm=MC({map:cab});for(let i=0;i<Math.round(len/.6);i++){const px=-len/2+.3+i*.6;if(o.knee&&i%3===1)continue;c.add(B(.58,h-.12,d-.04),cm,px,.06+(h-.12)/2,0,{to:g})}
  c.add(B(len,.06,d-.1),KM(LP.black),0,.03,0,{to:g});c.add(B(len+.04,.035,d+.04),KM(LP.black),0,h,0,{to:g});
  if(o.shelf){for(const sx of[-len/2+.05,len/2-.05])c.add(B(.04,.9,.04),KM(LP.silver),sx,h+.45,0,{to:g});
    for(const y of[h+.42,h+.82]){c.add(B(len,.025,.28),KM(LP.lgray),0,y,0,{to:g});c.add(B(len,.012,.012),KM(LP.silver),0,y+.06,.14,{to:g});c.add(B(len,.012,.012),KM(LP.silver),0,y+.06,-.14,{to:g})}
    for(const y of[h+.44,h+.84])bottles(c,g,len,y)}
  if(o.clutter!==false)benchClutter(c,g,len,d,h);return g}
function bottles(c,g,len,y){const cols=['#7a4a22','#d8d8d2','#3a5a8a','#c8a050','#e8e8e4','#3a6a4a','#b03a2a'];for(let x=-len/2+.1;x<len/2-.08;x+=rr(.07,.16)){if(rnd()<.2)continue;const t=rnd();
    if(t<.55){const r=rr(.025,.045),hh=rr(.1,.2);c.add(C(r,r,hh,6),KM(cols[(rnd()*cols.length)|0]),x,y+hh/2,rr(-.08,.08),{to:g});c.add(C(r*.5,r*.5,.03,5),KM(rnd()<.5?LP.black:'#b02a20'),x,y+hh+.015,0,{to:g,cast:false})}
    else if(t<.85){const w=rr(.08,.16),hh=rr(.06,.14);c.add(B(w,hh,rr(.1,.18)),KM(['#e8e4d8','#d06a30','#3a7aa8','#e0c040','#f0f0ec'][(rnd()*5)|0]),x+w/2,y+hh/2,0,{to:g});x+=w}
    else{c.add(B(.12,.18,.2),KM(LP.lgray),x+.06,y+.09,0,{to:g});x+=.12}}}
/* the top of a bench being worked at: papers, a notebook, a tube rack, a beaker, someone's mug */
function benchClutter(c,g,len,d,h){const y=h+.02,paper=KM('#f0eee6'),n=Math.max(2,Math.round(len*1.5));
  for(let i=0;i<n;i++){const x=rr(-len/2+.15,len/2-.15),z=rr(-d/2+.12,d/2-.12),t=rnd();
    if(t<.3)c.add(B(.21,.003,.29),paper,x,y,z,{to:g,ry:rr(-.6,.6),cast:false});
    else if(t<.45){c.add(B(.18,.02,.25),KM(['#2a3a5a','#5a2a2a','#2a4a3a'][(rnd()*3)|0]),x,y+.01,z,{to:g,ry:rr(-.4,.4)})}
    else if(t<.6){const r=c.g(x,y,z,rr(0,3),g);c.add(B(.2,.05,.07),KM(LP.white2),0,.025,0,{to:r});for(let k=0;k<5;k++)c.add(C(.008,.008,.11,4),KM(['#f0f0ec','#d8e8f0','#f0d8c0'][k%3]),-.08+k*.04,.07,0,{to:r,cast:false})}
    else if(t<.75){c.add(C(.035,.03,.09,7,1,true),KM('#cfe0e4',{transparent:true,opacity:.6}),x,y+.045,z,{to:g,cast:false})}
    else if(t<.88){labMug(c,g,x,y,z)}
    else{c.add(B(.3,.07,.22),KM(LP.lgray),x,y+.035,z,{to:g,ry:rr(-.3,.3)});c.add(B(.08,.005,.06),KM('#2a2a2a'),x-.06,y+.072,z,{to:g,cast:false})}}}
function labMug(c,to,x,y,z,col){c.add(C(.035,.032,.085,7),KM(col||['#f0ece0','#2a3a5a','#a4613a','#e8e4d8','#3a3a3a'][(rnd()*5)|0]),x,y+.043,z,{to});c.add(new THREE.TorusGeometry(.022,.007,3,6),KM(LP.white2),x+.04,y+.045,z,{to,cast:false});c.add(C(.03,.03,.004,7),KM('#2a1a0e'),x,y+.08,z,{to,cast:false})}
/* chairs: a black lab stool with a silver ring and five feet, or an office chair */
function stool(c,x0,z0){const g=c.g(x0,0,z0,rr(0,6));c.add(C(.17,.17,.06,8),KM(LP.black),0,.62,0,{to:g});c.add(C(.02,.02,.58,5),KM(LP.silver),0,.31,0,{to:g});c.add(new THREE.TorusGeometry(.15,.01,3,8),KM(LP.silver),0,.28,0,{to:g,rx:PI/2,cast:false});
  for(let k=0;k<5;k++){const a=k/5*PI*2;c.add(B(.03,.02,.24),KM(LP.dgray),Math.sin(a)*.12,.03,Math.cos(a)*.12,{to:g,ry:a})}return g}

/* the ceiling of a working lab: silver ducts, copper pipes along it, strip lights hung on wires, white coiled cord reels */
function labCeiling(c,W,D,H,o={}){const z0=-D/2;
  for(const [x,r] of[[-W*.28,.18],[W*.22,.13]])c.add(C(r,r,D,8,1,true),KM(LP.silver,{side:THREE.DoubleSide}),x,H-r-.08,z0,{rx:PI/2,cast:false});
  for(let i=0;i<3;i++)c.add(C(.025,.025,D,5),KM(i===1?LP.copper:LP.lgray),-W*.05+i*.09,H-.12,z0,{rx:PI/2,cast:false});
  for(let z=-.8;z>-D+.4;z-=1.6)c.add(B(W,.03,.06),KM(LP.dgray),0,H-.35,z,{cast:false});/* unistrut across the room */
  for(const [x,z] of(o.reels||[])){const n=9;for(let k=0;k<n;k++)c.add(new THREE.TorusGeometry(.045,.012,3,8),KM('#f0f0ec'),x,H-.6-k*.035,z,{rx:PI/2,cast:false});c.add(C(.005,.005,.5,3),KM('#e0e0dc'),x,H-.3,z,{cast:false});c.add(C(.03,.02,.08,6),KM('#f0f0ec'),x,H-.95,z,{cast:false})}}
/* walls: a whiteboard with a half-wiped working, a clock, coats on hooks, a pinboard, a door */
function labBoard(c,x0,y0,z0,ry,lines){const t=kitTex('wb'+(lines||0),64,40,(x)=>{x.fillStyle='#f4f4f0';x.fillRect(0,0,64,40);x.fillStyle='rgba(120,130,140,.18)';x.fillRect(20,6,30,14);/* the smear of something wiped */
    x.fillStyle='#1a2a5a';for(let i=0;i<5;i++){let px=4;const py=5+i*7;while(px<58){const w=rr(2,7)|0;if(rnd()<.8)x.fillRect(px,py,w,1);if(rnd()<.3)x.fillRect(px,py-1,1,3);px+=w+rr(1,3)}}x.fillStyle='#8a2020';x.fillRect(40,28,16,1);x.fillRect(40,31,12,1);x.fillStyle='#1a2a5a';x.strokeStyle='#1a2a5a';x.beginPath();x.arc(14,30,5,0,6.3);x.stroke()});
  const g=c.g(x0,y0,z0,ry);c.add(B(1.5,.95,.03),KM(LP.silver),0,0,0,{to:g});c.add(PL(1.44,.89),MC({map:t}),0,0,.017,{to:g,cast:false});c.add(B(1.4,.03,.06),KM(LP.lgray),0,-.48,.03,{to:g});
  for(let i=0;i<3;i++)c.add(C(.008,.008,.1,4),KM(['#1a2a5a','#8a2020','#2a2a2a'][i]),-.4+i*.06,-.46,.04,{to:g,rz:PI/2,cast:false});return g}
function wallClock(c,x0,y0,z0,ry){const t=kitTex('clk',32,32,(x)=>{x.fillStyle='#f6f6f2';x.beginPath();x.arc(16,16,15,0,7);x.fill();x.fillStyle='#222';for(let i=0;i<12;i++){const a=i/12*PI*2;x.fillRect(16+Math.sin(a)*12|0,16-Math.cos(a)*12|0,1,2)}x.fillRect(15,7,1,9);x.fillRect(16,15,6,1)});
  const g=c.g(x0,y0,z0,ry);c.add(C(.17,.17,.04,14),KM(LP.black),0,0,0,{to:g,rx:PI/2});c.add(new THREE.CircleGeometry(.15,14),MC({map:t}),0,0,.022,{to:g,cast:false});return g}
function coatHooks(c,x0,z0,ry,n=3){const g=c.g(x0,0,z0,ry);c.add(B(.9,.05,.04),KM(LP.copperD),0,1.7,0,{to:g});
  for(let i=0;i<n;i++){const x=-.3+i*.3;c.add(C(.008,.008,.06,4),KM(LP.copper),x,1.7,.04,{to:g,rx:PI/2,cast:false});if(rnd()<.75){const cg=c.g(x,1.68,.06,rr(-.1,.1),g);c.add(C(.08,.17,.85,6),KM(LP.white),0,-.45,0,{to:cg});c.add(B(.2,.08,.06),KM(LP.white2),0,-.04,.02,{to:cg})}}return g}
function pinboard(c,x0,y0,z0,ry){const g=c.g(x0,y0,z0,ry);c.add(B(1.1,.75,.03),KM('#8a6a48'),0,0,0,{to:g});for(let i=0;i<9;i++){const px=rr(-.45,.45),py=rr(-.28,.28);c.add(PL(rr(.12,.22),rr(.15,.26)),KM(['#f0eee6','#f4e8a0','#e8f0f4','#f0d8d0'][(rnd()*4)|0],{side:THREE.DoubleSide}),px,py,.018+i*.001,{to:g,rz:rr(-.15,.15),cast:false});c.add(C(.008,.008,.01,4),KM(['#b02a20','#2a5ab0','#e0c020'][i%3]),px,py+.08,.025,{to:g,rx:PI/2,cast:false})}return g}



function bin(c,x0,z0){c.add(C(.14,.12,.36,8,1,true),KM(LP.dgray,{side:THREE.DoubleSide}),x0,.18,z0);for(let i=0;i<3;i++)c.add(new THREE.IcosahedronGeometry(.05,0),KM('#f0eee6'),x0+rr(-.05,.05),.33+i*.02,z0+rr(-.05,.05))}
function cardboard(c,x0,z0,s=1){c.add(B(.45*s,.32*s,.35*s),KM('#a88458'),x0,.16*s,z0,{ry:rr(-.3,.3)})}
function fumeHood(c,x0,z0,ry){const g=c.g(x0,0,z0,ry);c.add(B(1.3,.9,.75),KM(LP.white),0,.45,0,{to:g});c.add(B(1.32,.04,.78),KM(LP.black),0,.92,0,{to:g});
  c.add(B(1.3,1.2,.7),KM(LP.white2),0,1.55,-.05,{to:g});c.add(PL(1.1,.75),KM('#9ab0b8',{transparent:true,opacity:.45}),0,1.45,.31,{to:g,cast:false});c.add(B(1.3,.18,.72),KM(LP.white),0,2.25,-.04,{to:g});c.add(B(1.2,.04,.02),KM(LP.copper),0,2.2,.33,{to:g,cast:false});
  c.add(C(.12,.12,.7,8),KM(LP.silver),0,2.7,-.15,{to:g});return g}
/* a background person at work: a plain staff member bent over a bench, or walking past */
function worker(c,seed,x0,z0,ry,o={}){return cast(c,'bg'+seed,x0,z0,ry,{pose:o.walk?'walk':'none',sit:o.sit,after:o.walk?null:(b,t)=>{b.neck.rotation.x+=.35;b.head.rotation.x+=.15;b.armL.rotation.x-=.5;b.armR.rotation.x-=.45;b.foreL.rotation.x-=.9;b.foreR.rotation.x-=1+.1*Math.sin(t*1.3+seed);b.chest.rotation.x+=.12}})}
