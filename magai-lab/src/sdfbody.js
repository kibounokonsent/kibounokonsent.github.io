/* ═════════════════ one-piece low-poly bodies ═════════════════
   A body is described as a few rounded shapes (a ball for the chest, tapered tubes for limbs) that are melted together,
   then turned into a coarse grid of flat faces (surface nets). The arms grow out of the shoulders and the legs out of the hips,
   like a hand-made low-poly model, instead of being separate tubes stuck on. */
const SDB={},LEGS=.115;/* how much shorter everyone's legs are than they were first drawn: about half the height, as people's are */
/* tapered tube from a (radius ra) to b (radius rb) */
function sdCone(p,a,b,ra,rb){const bax=b[0]-a[0],bay=b[1]-a[1],baz=b[2]-a[2],pax=p[0]-a[0],pay=p[1]-a[1],paz=p[2]-a[2];const l2=bax*bax+bay*bay+baz*baz;
  let h=(pax*bax+pay*bay+paz*baz)/l2;h=h<0?0:h>1?1:h;const dx=pax-bax*h,dy=pay-bay*h,dz=paz-baz*h;return Math.sqrt(dx*dx+dy*dy+dz*dz)-(ra+(rb-ra)*h)}
/* squashed ball (approximate distance, good enough for melting) */
function sdEll(p,c,r){const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2];const k0=Math.sqrt(x*x+y*y+z*z),k1=Math.sqrt(x*x/(r[0]*r[0])+y*y/(r[1]*r[1])+z*z/(r[2]*r[2]));return k1>0?k0*(k0-1)/k1:-Math.min(r[0],r[1],r[2])}
const smin=(a,b,k)=>{if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
/* prims: [{e:[c,r]} | {c:[a,b,ra,rb]}, k]  — k is how softly this piece melts into what came before */
/* q.sub carves a shape out of what came before (used to keep a face clear of hair) */
function sdBody(prims,p){let d=1e9;for(const q of prims){const v=q.e?sdEll(p,q.e[0],q.e[1]):sdCone(p,q.c[0],q.c[1],q.c[2],q.c[3]);d=q.sub?Math.max(d,-v):smin(d,v,q.k??.03)}return d}
/* surface nets: one vertex per grid cell that the surface passes through, one quad per crossing edge */
function lpBody(prims,o={}){const h=o.h||.029,box=o.box||[[-.588,-.02,-.256],[.6,2.2,.28]],key=o.key;if(key&&SDB[key])return SDB[key];
  const [mn,mx]=box,nx=Math.ceil((mx[0]-mn[0])/h)+1,ny=Math.ceil((mx[1]-mn[1])/h)+1,nz=Math.ceil((mx[2]-mn[2])/h)+1;
  const F=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[I(i,j,k)]=sdBody(prims,[mn[0]+i*h,mn[1]+j*h,mn[2]+k*h]);
  const vid=new Int32Array((nx-1)*(ny-1)*(nz-1)).fill(-1),C=(i,j,k)=>i+(nx-1)*(j+(ny-1)*k),V=[];
  const E=[[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let sx=0,sy=0,sz=0,n=0;
    for(const e of E){const a=F[I(i+e[0],j+e[1],k+e[2])],b=F[I(i+e[3],j+e[4],k+e[5])];if((a<0)!==(b<0)){const t=a/(a-b);sx+=e[0]+(e[3]-e[0])*t;sy+=e[1]+(e[4]-e[1])*t;sz+=e[2]+(e[5]-e[2])*t;n++}}
    if(n){vid[C(i,j,k)]=V.length/3;V.push(mn[0]+(i+sx/n)*h,mn[1]+(j+sy/n)*h,mn[2]+(k+sz/n)*h)}}
  const idx=[];const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;if(flip)idx.push(a,c,b,a,d,c);else idx.push(a,b,c,a,c,d)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=F[I(i,j,k)]<0,b=F[I(i+1,j,k)]<0;if(a===b)continue;quad(vid[C(i,j-1,k-1)],vid[C(i,j,k-1)],vid[C(i,j,k)],vid[C(i,j-1,k)],!a)}
  for(let k=1;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=F[I(i,j,k)]<0,b=F[I(i,j+1,k)]<0;if(a===b)continue;quad(vid[C(i-1,j,k-1)],vid[C(i-1,j,k)],vid[C(i,j,k)],vid[C(i,j,k-1)],!a)}
  for(let k=0;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=F[I(i,j,k)]<0,b=F[I(i,j,k+1)]<0;if(a===b)continue;quad(vid[C(i-1,j-1,k)],vid[C(i,j-1,k)],vid[C(i,j,k)],vid[C(i-1,j,k)],!a)}
  /* the grid's own steps are ironed out, without shrinking anything, so what is left is the shape */
  if(o.smooth!==0){const nv=V.length/3,A3=new Float32Array(nv*3),K3=new Float32Array(nv);for(let it=0;it<(o.smooth||12);it++){const w=it%2?-.53:.5;A3.fill(0);K3.fill(0);for(let t=0;t<idx.length;t+=3)for(let e=0;e<3;e++){const a=idx[t+e],b=idx[t+(e+1)%3];for(let d=0;d<3;d++)A3[a*3+d]+=V[b*3+d];K3[a]++}for(let v=0;v<nv;v++)if(K3[v])for(let d=0;d<3;d++)V[v*3+d]+=(A3[v*3+d]/K3[v]-V[v*3+d])*w}}
  let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(V,3));geo.setIndex(idx);geo=geo.toNonIndexed();geo.computeVertexNormals();
  /* colour each face by what part of the body it belongs to; uv wraps round the body so cloth texture has something to sit on */
  const P=geo.attributes.position,n=P.count,col=new Float32Array(n*3),uv=new Float32Array(n*2),tc=new THREE.Color();
  let topY=-9;for(let i=0;i<n;i++)topY=Math.max(topY,P.getY(i));/* the head keeps the light off the neck: darkest right under the jaw */const under=(x,y,z)=>{if(o.chin===false||Math.abs(x)>.085)return 0;const t=Math.max(0,Math.min(1,(y-topY+.155)/.07));return t*t*(3-2*t)*(z>-.02?.42:.26)};
  for(let f=0;f<n;f+=3){const cx=(P.getX(f)+P.getX(f+1)+P.getX(f+2))/3,cy=(P.getY(f)+P.getY(f+1)+P.getY(f+2))/3,cz=(P.getZ(f)+P.getZ(f+1)+P.getZ(f+2))/3;
    tc.set(o.color?o.color(cx,cy,cz):'#888').convertSRGBToLinear();const jit=1;for(let v=0;v<3;v++){const un=under(P.getX(f+v),P.getY(f+v),P.getZ(f+v));col[(f+v)*3]=tc.r*jit*(1-un*.9);col[(f+v)*3+1]=tc.g*jit*(1-un*1.12);col[(f+v)*3+2]=tc.b*jit*(1-un*1.12);
      const x=P.getX(f+v),y=P.getY(f+v),z=P.getZ(f+v);uv[(f+v)*2]=(Math.atan2(x,z)/Math.PI+1)*2;uv[(f+v)*2+1]=y*3}}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if(key)SDB[key]=geo;return geo}
/* the shared skeleton of an adult, about 1.78 m: chest, waist, hips, shoulders, arms hanging a little away from the body, legs */
function bodyPrims(o={}){const M=o.male===true?1:(+o.male||0),/* 0 to 1: how male the build is (the founders are in between) */W=o.w||1,arm=o.arm||0,leg=o.leg||0,U=o.lift??.443,s=[];const P=(q,k)=>{q.k=k;s.push(q)};
  /* U: how much longer the legs are than the base proportions; everything from the hips up rides up by U */
  const SH=o.sh||1,HP=o.hip||1;/* shoulder and hip width of this person */
  P({e:[[0,.95+U,0],[(.145-M*.012)*W*HP,.115,.1]]},0);/* pelvis (narrower for a man) */
  P({c:[[0,1.0+U,0],[0,1.28+U,.004],(.112+M*.008)*W,(.13+M*.014)*W]},.06);/* a man's waist barely narrows *//* waist to ribs: one straight taper, no bulge in the middle */
  P({e:[[0,1.345+U,.018-M*.008],[(.14+M*.01)*W,.085,.085-M*.012]]},.07);/* chest: broad and flat for a man */P({e:[[0,.94+U,-.022+M*.008],[(.125-M*.015)*W*HP,.09,.072-M*.012]]},.04);/* seat: modest, smaller still for a man */
  const SL=o.slope||0;/* sloping shoulders: lower and narrower at the ends */
  for(const sd of[-1])P({c:[[-(.135-SL*.02)*W*SH,1.408+U-SL*.035,-.005],[(.135-SL*.02)*W*SH,1.408+U-SL*.035,-.005],.05-SL*.006,.05-SL*.006]},.07);/* shoulders */
  if(!o.noNeck)P({c:[[0,1.45+U,-.03],[0,1.6+U-(o.neck||0)*.5,.006],.056,.045]},.045)/* the neck leans: out of the back of the shoulders, forward to under the skull */;else P({c:[[0,1.42+U,0],[0,1.48+U,0],.075,.066]},.05);/* under a collar: just the base of the neck */
  const K=.54+U*.5,AW=Math.max(W,1);/* knee; the arms never come in closer than on a normal build, or they would touch the hips */
  for(const sd of[-1,1]){
    P({c:[[sd*(.17-SL*.018)*W*SH,1.405+U-SL*.035,0],[sd*(.262*AW*Math.max(SH,1)),1.11+U,-.012],.054+arm,.043+arm]},.016);/* upper arm: hanging a little away from the body, melted in only at the shoulder */
    P({c:[[sd*(.262*AW*Math.max(SH,1)),1.11+U,-.012],[sd*(.31*AW*Math.max(SH,1)),.86+U,.03],.045+arm,.029+arm]},.022);/* forearm: full below the elbow, narrowing to the wrist */
    P({e:[[sd*(.312*AW*Math.max(SH,1)),.84+U,.032],[.019,.036,.025]]},.008);/* hand: in proportion to the arm (about as long as the face is tall) */
    P({c:[[sd*.086,.94+U,.004],[sd*.1,K,.022],.1+leg,.062+leg]},.05);/* thigh */
    P({c:[[sd*.1,K,.02],[sd*.097,.1,-.02],.06+leg,.057+leg]},.03);/* shin: keeps its thickness down to the ankle */
    P({e:[[sd*.1,K-.15,-.018],[.061+leg,.14,.068+leg]]},.04);/* calf */
    P({c:[[sd*.097,.1,-.018],[sd*.097,.06,-.022],.05,.046]},.02);/* ankle */
    P({c:[[sd*.097,.056,-.045],[sd*.104,.036,.13],.036,.028]},.02)}/* foot */
  for(const sd of[-1,1])P({e:[[sd*(.178-SL*.02)*W*SH,1.362+U-SL*.035,-.004],[.045+arm,.066,.048+arm]]},.035);
  /* the slope from the neck out to the shoulder */if(!o.noNeck)for(const sd of[-1,1])P({c:[[sd*.022,1.525+U,-.028],[sd*.125*W*SH,1.45+U-SL*.035,-.016],.03,.04]},.045);/* the round of the shoulder, so the arm starts full */
  if(o.coat)P({e:[[0,1.16+U,.004],[(.142+.008*M)*W,.21,.098]]},.06);/* under a coat or jacket the waist does not show: the cloth falls straight from the chest */
  /* the shapes that make it a person rather than pipes: the front of the thigh, the seat, the hollow behind the knee is left by the calf;
     the chest carried a little forward and the shoulder blades behind it, so from the side the back is one long S */
  for(const sd of[-1,1]){P({e:[[sd*.1,K+.24+U*.1,.026],[.078+leg,.19,.078+leg]]},.05);P({e:[[sd*.062,.945+U,-.05],[(.082-M*.006)*HP,.088,.066]]},.045);
    /* cloth gathers where the trousers meet the shoe */P({e:[[sd*.098,.135,-.004],[.066+leg,.05,.07+leg]]},.03)}
  P({e:[[0,1.37+U-SL*.03,-.042],[.13*W*SH,.125,.062]]},.06);P({e:[[0,1.35+U-SL*.03,.034],[.118*W,.1,.07]]},.06);
  if(o.split!==false){const q={c:[[0,.84+U,-.01],[0,.02,-.01],.042,.055],sub:1};q.k=0;s.push(q)}/* a parting between the legs from the crotch down, so walking doesn't pull a web of cloth between them */
  return s}
/* lay a piece of clothing or hair onto the body: every vertex ends up between lo and hi above the surface,
   pushed out if it is inside or too close, pulled in if it floats too far off. only vertices for which keep(x,y,z) is true move */
function hugBody(prims,geo,lo,hi,keep){const A=geo.attributes.position,e=.004;
  for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i);if(keep&&!keep(x,y,z))continue;const d=sdBody(prims,[x,y,z]);if(d>=lo&&d<=hi)continue;
    const gx=sdBody(prims,[x+e,y,z])-d,gy=sdBody(prims,[x,y+e,z])-d,gz=sdBody(prims,[x,y,z+e])-d,gl=Math.hypot(gx,gy,gz)||1,m=(d<lo?lo:hi)-d;
    A.setXYZ(i,x+gx/gl*m,y+gy/gl*m,z+gz/gl*m)}A.needsUpdate=true;geo.computeVertexNormals();return geo}
/* an anime-style head, modelled the way a modeller works from a reference sheet: horizontal slices taken from a drawn
   side view and front view (a boy's head, front and profile, traced on a grid). For each slice: how far forward the face is,
   how far back the skull goes, and how wide it is. Measured in head-heights (crown 0, chin 1):
     - the skull is a ball whose centre is at .43, reaching from the crown to the jaw, the back of it .88 behind the nose tip
     - the eyes sit at .55, the nose tip at .74, the mouth at .83
     - the forehead is nearly upright; under the eyes the face is a flat plane, set back from the small pointed nose
     - the mouth and chin sit back under the nose; the chin is small and does not jut
     - the jaw is a straight line from the chin up and back to the jaw corner at .8, under the ear
     - from the front: widest at the temples, the cheeks coming in a little, then a V down to a narrow chin
   Origin: eye level, roughly the middle of the skull, facing +z. uv wraps like a sphere, so the face is painted on a sphere map. */
function headGeo(o={}){const key=o.key;if(key&&SDB[key])return SDB[key];const H=o.H||.235,J=o.jaw||1,NT=.443;/* nose tip sits this far in front of the skull centre */
  /* t, half width, front of the face (0 = nose tip, negative = further back), back of the head, where the slice is widest */
  const T=[[0,0,-.443,-.443,-.443],[.04,.17,-.27,-.62,-.44],[.1,.25,-.166,-.72,-.44],[.18,.3,-.09,-.8,-.44],[.27,.325,-.04,-.85,-.43],[.36,.335,-.015,-.872,-.42],
    [.45,.335,-.01,-.875,-.42],[.53,.32,-.03,-.865,-.42],[.6,.31,-.04,-.84,-.42],[.67,.3,-.05,-.8,-.42],[.74,.28,-.06,-.7,-.42],[.8,.25,-.085,-.577,-.42],
    [.86,.2,-.1,-.45,-.36],[.92,.13,-.115,-.33,-.27],[.97,.05,-.13,-.22,-.19]];/* jaw width is applied below, eased in (no step at the jaw corner) */
  /* prof: the outline traced from the front-view reference rough (half width per height, crown t=0 to chin t=1), not a formula.
     Rings are packed closer toward the chin so its point stays clean. */
  const PF=[[.45,.297],[.55,.276],[.65,.268],[.72,.257],[.767,.24],[.8,.228],[.833,.21],[.86,.188],[.887,.163],[.913,.137],[.94,.11],[.967,.08],[.985,.055],[.997,.046]];
  const T0=T.map(r=>r.slice()),lerpT0=t=>{for(let i=0;i<T0.length-1;i++)if(t<=T0[i+1][0]){const a=T0[i],b=T0[i+1],f=(t-a[0])/(b[0]-a[0]);return a.map((v,k)=>v+(b[k]-v)*f)}return T0[T0.length-1].slice()};
  const lerpT=t=>{for(let i=0;i<T.length-1;i++)if(t<=T[i+1][0]){const a=T[i],b=T[i+1],f=(t-a[0])/(b[0]-a[0]);return a.map((v,k)=>v+(b[k]-v)*f)}return T[T.length-1].slice()};
  if(o.prof){const SKW={.04:.165,.1:.235,.18:.28,.27:.3,.36:.305},top=T.filter(r=>r[0]<.45).map(r=>{const q=r.slice();if(SKW[q[0]])q[1]=SKW[q[0]];return q});/* the skull narrows into the cheek with no step (the old .335 temples made a notch at the eye line) */T.length=0;T.push(...top);const PJ=o.pjaw||1,PC=o.pcheek||1;for(const [t,w] of PF){const r=lerpT0(t);r[0]=t;const k=t<.767?PC:PC+(PJ-PC)*Math.min(1,(t-.767)/.15);r[1]=w*k;T.push(r)}}
  const LO=o.lower||1,Y=t=>(.55-t)*H*(t>.55?LO:1);/* lower < 1: a shorter, rounder lower face (younger, cuter) */
  const CK=o.cheek||1;/* cheek: how wide the face is from the eyes down to the jaw */
  const N=o.prof?20:14,rings=T.map(([t,w0,zf,zb,zm])=>{const ss=(a,b,x)=>{const q=Math.min(1,Math.max(0,(x-a)/(b-a)));return q*q*(3-2*q)},CH=o.chin||1,w=o.prof?w0:o.convex&&t>.45?(()=>{const u=(t-.45)/.55,top=.33*CK,wc=.045*CH;return wc+(top-wc)*Math.pow(Math.max(0,1-Math.pow(u,1.45*J)),.8)})():w0*(1+(CK-1)*ss(.3,.75,t))*(1+(J-1)*ss(.6,.85,t))*(1+(CH-1)*ss(.8,.97,t)),/* convex: the cheek line never dips inward on its way to the chin *//* eased in, so the outline has no kink */y=Y(t),r=[];for(let k=0;k<N;k++){const a=k/N*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a);let x,z;
      if(ca>=0){const pf=t>.45?2.8:2.2;/* the face is flatter across than the back of the head */x=w*Math.sign(sa)*Math.pow(Math.abs(sa),2/pf);z=zm+(zf-zm)*Math.pow(ca,2/pf)}
      else{x=w*sa;z=zm+(zm-zb)*ca}
      r.push([x*H,y,(z+NT)*H])}return r});
  const pos=[],tri=(a,b,c)=>pos.push(...a,...b,...c);
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<N;k++){const a=rings[i][k],b=rings[i][(k+1)%N],c=rings[i+1][k],d=rings[i+1][(k+1)%N];if(i===0){tri(a,c,d);continue}tri(a,c,d);tri(a,d,b)}
  {const L=rings[rings.length-1],ch=[0,Y(o.prof?1:1-((o.chin||1)-1)*.025),(-.16+NT)*H];/* chin > 1: a rounder, blunter chin */for(let k=0;k<N;k++)tri(L[k],ch,L[(k+1)%N])}/* the point of the chin */
  /* the nose: a small wedge standing off the face plane, its tip at .74 */
  {const P=(w,t,z)=>[w*H,Y(t),(z+NT)*H],N=o.noseUp||0/* raise the nose toward the eyes */,B=P(0,.6-N*.5,-.038),Tp=P(0,.743-N,0),Lf=P(-.028,.772-N,-.06),Rt=P(.028,.772-N,-.06),Bo=P(0,.776-N,-.045);
    tri(B,Lf,Tp);tri(B,Tp,Rt);tri(Tp,Lf,Bo);tri(Tp,Bo,Rt)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const A=g.attributes.position,uv=new Float32Array(A.count*2);for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),r=Math.hypot(x,y,z)||1;let ph=Math.atan2(z,-x);if(ph<0)ph+=2*Math.PI;uv[i*2]=ph/(2*Math.PI);uv[i*2+1]=1-Math.acos(Math.max(-1,Math.min(1,y/r)))/Math.PI}
  for(let i=0;i<A.count;i+=3){const u=[uv[i*2],uv[i*2+2],uv[i*2+4]];if(Math.max(...u)-Math.min(...u)>.5)for(let k=0;k<3;k++)if(u[k]<.5)uv[(i+k)*2]+=1}
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(key)SDB[key]=g;return g}
/* ═════ a skeleton, so the people can move ═════
   The one-piece body is turned into a skinned mesh: every vertex follows the bone it is nearest to, blended with the next nearest
   near a joint (shoulder, elbow, hip, knee), so the cloth bends instead of tearing. Everything else (head, hair, collar, coat skirt,
   tail) rides on the bone it belongs to. Joint positions come from the same numbers as bodyPrims. */
function rigFigure(g,body,o){const U=o.U??.443,W=o.W||1,AW=Math.max(W,1),SL=o.SL||0,T=o.T||(p=>p),K=.54+U*.5;
  const J={hips:[0,.97+U,0],spine:[0,1.17+U,0],chest:[0,1.34+U,.005],neck:[0,1.5+U,.005],head:[0,1.64+U,.01]},par={spine:'hips',chest:'spine',neck:'chest',head:'neck'};
  for(const [s,sd] of[['L',-1],['R',1]]){const SH=o.SH||1,AS=AW*Math.max(SH,1);J['arm'+s]=[sd*(.17-SL*.018)*W*SH,1.405+U-SL*.035,0];J['fore'+s]=[sd*.262*AS,1.11+U,-.012];J['hand'+s]=[sd*.31*AS,.86+U,.03];
    J['thigh'+s]=[sd*.088,.93+U,0];J['shin'+s]=[sd*.098,K,.014];J['foot'+s]=[sd*.096,.1,-.012];
    Object.assign(par,{['arm'+s]:'chest',['fore'+s]:'arm'+s,['hand'+s]:'fore'+s,['thigh'+s]:'hips',['shin'+s]:'thigh'+s,['foot'+s]:'shin'+s})}
  for(const k in J)J[k]=T(J[k]);
  const tip={hips:J.spine,spine:J.chest,chest:J.neck,neck:J.head,head:[J.head[0],J.head[1]+.25,J.head[2]]};
  for(const s of['L','R']){tip['arm'+s]=J['fore'+s];tip['fore'+s]=J['hand'+s];const h=J['hand'+s];tip['hand'+s]=[h[0]+(h[0]>0?.01:-.01),h[1]-.18,h[2]+.01];
    tip['thigh'+s]=J['shin'+s];tip['shin'+s]=J['foot'+s];const f=J['foot'+s];tip['foot'+s]=[f[0]+(f[0]>0?.008:-.008),.04,.15]}
  const names=Object.keys(J),bones={},list=[];
  for(const n of names){const b=new THREE.Bone();b.name=n;bones[n]=b;list.push(b)}
  for(const n of names){const p=par[n],a=J[n];if(p){const q=J[p];bones[n].position.set(a[0]-q[0],a[1]-q[1],a[2]-q[2]);bones[p].add(bones[n])}else bones[n].position.set(a[0],a[1],a[2])}
  /* how far a point is from a bone, taken as the line from its joint to the next */
  const seg=(p,a,b)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2];let h=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz);h=h<0?0:h>1?1:h;return Math.hypot(px-bx*h,py-by*h,pz-bz*h)};
  const near=p=>names.map((n,i)=>[seg(p,J[n],tip[n]),i]).sort((a,b)=>a[0]-b[0]);
  const geo=body.geometry.clone(),A=geo.attributes.position,wk=body.geometry.uuid+W+JSON.stringify(J),had=(rigFigure.W||(rigFigure.W=new Map())).get(wk),si=had?had[0]:new Uint16Array(A.count*4),sw=had?had[1]:new Float32Array(A.count*4);if(!had)rigFigure.W.set(wk,[si,sw]);
  /* weights: by distance to the SURFACE of each bone's own shapes (the same shapes the body was melted from), not to a centre line,
     so the side of the chest belongs to the chest even where the arm hangs close by */
  const PB=['hips','spine','chest','hips','chest','neck'];for(const s of['L','R'])PB.push('arm'+s,'fore'+s,'hand'+s,'thigh'+s,'shin'+s,'shin'+s,'foot'+s,'foot'+s);PB.push('armL','armR');
  const prims=o.prims,bi=n=>names.indexOf(n);
  if(!had)for(let i=0;i<A.count;i++){const p=[A.getX(i),A.getY(i),A.getZ(i)];let d;
    if(prims){const best={};prims.forEach((q,k)=>{if(q.sub||k>=PB.length)return;const v=q.e?sdEll(p,q.e[0],q.e[1]):sdCone(p,q.c[0],q.c[1],q.c[2],q.c[3]),n=PB[k];if(best[n]===undefined||v<best[n])best[n]=v});d=Object.entries(best).map(([n,v])=>[v,bi(n)]).sort((a,b)=>a[0]-b[0])}
    else d=near(p);
    /* below the crotch nothing belongs to the pelvis, and a leg never takes points from the other leg: otherwise the cloth between
       the thighs is pulled out into a web when they swing apart */
    {const cy=J.thighL[1]-.05;if(p[1]<cy){const bad=new Set([bi('hips'),bi('spine')]);if(Math.abs(p[0])>.02)for(const n of(p[0]<0?['thighR','shinR','footR']:['thighL','shinL','footL']))bad.add(bi(n));const f=d.filter(e=>!bad.has(e[1]));if(f.length>=2)d=f}
      else if(p[1]>J.thighL[1]+.025){/* above the hip joints the pelvis and seat move with the hips, not with whichever thigh is nearest */const bad=new Set(['thighL','thighR','shinL','shinR'].map(bi)),f=d.filter(e=>!bad.has(e[1]));if(f.length>=2)d=f}}
    const m=d[0][0],w0=1/Math.pow(d[0][0]-m+.01,3),w1=1/Math.pow(d[1][0]-m+.01,3),sm=w0+w1;si[i*4]=d[0][1];si[i*4+1]=d[1][1];sw[i*4]=w0/sm;sw[i*4+1]=w1/sm;
    /* round the hip joint the weight passes from pelvis to thigh by height, smoothly, instead of by nearest shape: no panel of
       cloth stays behind with the pelvis while the thigh swings out from under it */
    {const hy=J.thighL[1],lo=hy-.11,hi=hy+.07,legs=['hips','spine','thighL','thighR','shinL','shinR'].map(bi);if(p[1]>lo&&p[1]<hi&&legs.includes(d[0][1])){let f=(p[1]-lo)/(hi-lo);f=f*f*(3-2*f);
      const side=Math.abs(p[0])<.015?null:(p[0]<0?'thighL':'thighR');if(side){si[i*4]=bi('hips');si[i*4+1]=bi(side);sw[i*4]=f;sw[i*4+1]=1-f}else{si[i*4]=bi('hips');si[i*4+1]=bi('thighL');si[i*4+2]=bi('thighR');sw[i*4]=f;sw[i*4+1]=sw[i*4+2]=(1-f)/2}}}}
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
  const mat=body.material.clone();mat.skinning=true;const sm=new THREE.SkinnedMesh(geo,mat);sm.frustumCulled=false;sm.add(bones.hips);
  g.remove(body);g.add(sm);g.updateMatrixWorld(true);sm.bind(new THREE.Skeleton(list));
  /* hang everything else on its bone */
  const forced=new Map();if(g.userData.head)forced.set(g.userData.head,'head');(g.userData.skirt||[]).forEach(m=>forced.set(m,'hips'));if(g.userData.tail)forced.set(g.userData.tail,'hips');(o.onHead||[]).forEach(m=>forced.set(m,'head'));(o.attach||[]).forEach(([m,b])=>forced.set(m,b));
  const kids=g.children.filter(c=>c!==sm);for(const c of kids){let n=forced.get(c);
    if(!n){const bb=new THREE.Box3().setFromObject(c),cc=new THREE.Vector3();bb.getCenter(cc);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();cc.applyMatrix4(inv);n=names[near([cc.x,cc.y,cc.z])[0][1]];if(n.startsWith('foot'))n='shin'+n.slice(4);if(n.startsWith('hand'))n='fore'+n.slice(4)}/* trouser hems go with the shin, not the foot */
    g.updateMatrixWorld(true);bones[n].attach(c)}
  g.userData.bones=bones;g.userData.skin=sm;const rest={};for(const n of names)rest[n]=bones[n].position.clone();
  if(o.shoes)giveShoes(bones,J,o.shoes);
  /* a few movements to check the rig: standing, walking, waving */
  const base=o.rest||{};/* a standing pose of their own (e.g. arms held in under a cape) */
  const bpos=o.restPos||{};/* and where a bone sits, for a weight shifted onto one leg */
  g.userData.pose=(mode,t)=>{const st=mode==='none'||mode==='look';for(const n of names){const b=st||!/thigh|shin|foot|hips|spine|chest/.test(n)?base[n]:null;bones[n].rotation.set(b?b[0]:0,b?b[1]:0,b?b[2]:0);bones[n].position.copy(rest[n]);if(st&&bpos[n])bones[n].position.add(new THREE.Vector3(...bpos[n]))}
    if(mode==='walk'){const w=t*5,s=Math.sin(w);bones.thighL.rotation.x=s*.42;bones.thighR.rotation.x=-s*.42;bones.shinL.rotation.x=Math.max(0,Math.sin(w-1.4))*.8+.05;bones.shinR.rotation.x=Math.max(0,Math.sin(w-1.4+Math.PI))*.8+.05;/* the knee bends while the leg swings forward */
      bones.footL.rotation.x=-bones.thighL.rotation.x*.4;bones.footR.rotation.x=-bones.thighR.rotation.x*.4;
      for(const [sd,k] of[['L',-1],['R',1]]){const fb=base['fore'+sd],held=!base.still&&fb&&(Math.abs(fb[0])>.5||Math.abs(fb[1])>.4);/* an arm held in its own pose (behind the back, in a pocket) swings only a little and keeps its bend */if(held){bones['arm'+sd].rotation.x+=k*s*.06;if(fb[0]<-1.5){bones['arm'+sd].rotation.x-=.22;bones['fore'+sd].rotation.x=fb[0]+.5}/* something held up in front (a file, a loupe) is carried a hand's width off the chest, so the twist of the walk doesn't press it in */}
        else if(!base.still){const a=bones['arm'+sd];a.rotation.x=k*s*.35;a.rotation.z=sd==='L'?Math.min(a.rotation.z,-.07):Math.max(a.rotation.z,.07);/* a swinging arm never crosses in front of the legs */bones['fore'+sd].rotation.x=-.25-Math.max(0,k*s)*.2}}
      bones.hips.position.y=rest.hips.y+Math.abs(Math.cos(w))*.018-.012;bones.spine.rotation.y=s*.07;bones.chest.rotation.y=-s*.06}
    else if(mode==='wave'){bones.armR.rotation.z=2.5;bones.armR.rotation.x=-.2;bones.foreR.rotation.z=.25+Math.sin(t*7)*.45;bones.handR.rotation.z=Math.sin(t*7)*.2;bones.head.rotation.z=-.08;bones.armL.rotation.z=-.05}
    else if(mode==='look'){bones.neck.rotation.y=Math.sin(t*.9)*.5;bones.head.rotation.x=Math.sin(t*.6)*.15;bones.chest.rotation.y=Math.sin(t*.9)*.12;bones.armL.rotation.x=-.1;bones.foreL.rotation.x=-1.2;bones.armR.rotation.x=-.1;bones.foreR.rotation.x=-1.2;bones.foreL.rotation.y=.4;bones.foreR.rotation.y=-.4}};
  g.userData.pose('none',0);
  return sm}
/* ═════ shoes ═════ a leather upper drawn as sections from the heel to the toe, on a sole with a heel block */
function giveShoes(bones,J,hex){const S=[[-.098,.022,.052],[-.092,.038,.082],[-.07,.049,.1],[-.03,.051,.106],[.02,.05,.094],[.06,.053,.076],[.105,.057,.062],[.145,.055,.053],[.175,.043,.044],[.192,.02,.032]],N=9;
  const mk=(f,col)=>{const pos=[],idx=[],cl=[],c=new THREE.Color(col).convertSRGBToLinear();S.forEach(([z,w,h])=>{for(let j=0;j<N;j++){const p=f(z,w,h,j/(N-1));pos.push(...p);const k=.75+.35*Math.min(1,p[1]/.1);cl.push(c.r*k,c.g*k,c.b*k)}});for(let i=0;i<S.length-1;i++)for(let j=0;j<N-1;j++){const a=i*N+j;idx.push(a,a+N,a+1,a+1,a+N,a+N+1)}
    for(const e of[0,S.length-1])for(let j=1;j<N-1;j++)idx.push(...(e?[e*N,e*N+j+1,e*N+j]:[0,j,j+1]));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();return g};
  const up=mk((z,w,h,t)=>{const a=Math.PI*t;return[-Math.cos(a)*w*(1-.12*Math.sin(a)),.014+Math.pow(Math.sin(a),.62)*(h-.014),z]},hex),so=mk((z,w,h,t)=>{const u=t*2-1,W=w+.004;/* sole: out, up its edge, and across */return[W*Math.max(-1,Math.min(1,u*1.6)),Math.abs(u)<.62?.002+(z>-.03&&z<.045?.007:0):.017,z]},'#0b0a09');
  const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});for(const s of['L','R']){const j=J['foot'+s],g=new THREE.Group();g.position.set(-j[0]+(s==='L'?-.099:.099),-j[1],-j[2]-.012);g.rotation.y=(s==='L'?-1:1)*.09;for(const q of[up,so]){const k=new THREE.Mesh(q,m);k.userData.shoe=1;g.add(k)}bones['foot'+s].add(g)}}
/* one normal for every point of a cloth, so light runs over it in long folds instead of breaking on each facet */
function clothLight(geo,tris,pts){let W=geo.userData.cl;if(!W){W=geo.userData.cl=new Float32Array(pts.length*3);geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(tris.length*3),3))}const nr=geo.attributes.normal.array;W.fill(0);
  for(let t=0;t<tris.length;t+=3){const a=pts[tris[t]],b=pts[tris[t+1]],c=pts[tris[t+2]],ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let e=0;e<3;e++){const k=tris[t+e]*3;W[k]+=x;W[k+1]+=y;W[k+2]+=z}}
  for(let i=0;i<tris.length;i++){const k=tris[i]*3,l=1/(Math.hypot(W[k],W[k+1],W[k+2])||1);nr[i*3]=W[k]*l;nr[i*3+1]=W[k+1]*l;nr[i*3+2]=W[k+2]*l}geo.attributes.normal.needsUpdate=true}
function softNormals2(g){g.userData.soft=0;softNormals(g)}
/* the rows of a lab coat, from the narrow of the back to the hem: the first ones lie on the body, the rest are as given */
function coatRows(SK,y0){const k=SK[0],o=[];for(const d of[0,.055,.115])o.push([y0-d,k[1]*.8,k[2]*.75,0,k[4]||0]);return o.concat(SK.filter(q=>q[0]<y0-.15))}
/* a trouser leg where it meets the shoe: laid on the leg above, so there is no ledge, then widening and breaking over the instep */
function trouserHem(BP,sd,leg=0){const N=20,H=[[.205,-.002],[.165,.003],[.125,.005],[.092,.0075],[.07,.009],[.068,.0055]],V=[],nr=[],ix=[],cx=sd*.097;H.forEach(([y,off],i)=>{for(let j=0;j<=N;j++){const t=j/N*2*Math.PI,dx=Math.sin(t),dz=Math.cos(t);let s=.02;const c=[cx,Math.max(y,.1),-.016];for(let k=0;k<40;k++){const d=sdBody(BP,[c[0]+dx*s,c[1],c[2]+dz*s])-off;if(d>-.0004||s>.115)break;s+=Math.max(.001,-d*.8)}s=Math.min(s,.1);
      s+=i>1&&i<5?.0035*Math.cos(t*2+i*2.1)*(dz>0?1:.4):0;/* the break */V.push(c[0]+dx*s,y+(i>2?-.008*Math.max(0,-dz)+.007*Math.max(0,dz):0),c[2]+dz*s+(i>2?.0045*Math.max(0,dz)*(i-2):0));nr.push(i===5?-dx:dx,i===5?0:.12+(i===2?-.25*Math.max(0,dz):0),i===5?-dz:dz)}});
  for(let i=0;i<H.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));g.setIndex(ix);return g.toNonIndexed()}
/* a button: a low dome with a shadow under it */
function buttonGeo(r=.0085){return new THREE.SphereGeometry(r,8,3,0,Math.PI*2,0,Math.PI*.5).rotateX(Math.PI/2).scale(1,1,.45).toNonIndexed()}
/* things sewn on the chest, laid on the body in the wearer's own colours. f(points, colour, height off the cloth) */
/* everything on the front of a garment that used to be only painted: tie, pockets, pens, badge, buttons, zip */
function dressFront(o){const {BP,UP,W=1,paint,mat,S}=o,add=(ge,m,x=0,y=0,z=0)=>o.add(ge,m,x,y,z),T=o.T||(p=>p),out=[],dark=(h,k=.6)=>'#'+new THREE.Color(h).multiplyScalar(k).getHexString();
  const at=([x,y],m)=>{const p=T([x*W,y+UP,0]);return frontAt(BP,p[0],p[1],m)},f=(pts,hex,off,dv=1)=>{const m=add(paint(layFlat(BP,pts.map(q=>at(q,0)),off+.0025,off+.0045,dv),hex),mat);out.push(m);return m},rect=(x0,x1,y0,y1,hex,off,dv)=>f([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],hex,off,dv),
    btn=(x,y,hex,rd=.0075,m=.006)=>{const p=at([x,y],m),b=add(paint(buttonGeo(rd),hex),mat,...p),c=add(paint(buttonGeo(rd*1.22),dark(hex,.35)),mat,p[0],p[1]-.0014,p[2]-.0032);out.push(b,c)};
  const pens=(x,y)=>{rect(x,x+.0075,y+.022,y-.004,'#22305a',.0062);rect(x+.014,x+.0215,y+.017,y-.004,'#8a2a2a',.0062)},badge=(x,y)=>{rect(x-.0025,x+.0645,y+.0025,y-.0405,'#8f8b80',.004);rect(x,x+.062,y,y-.038,'#efece2',.0065);rect(x,x+.062,y,y-.012,'#26304a',.0085);rect(x+.008,x+.044,y-.02,y-.0235,'#77746c',.0085);rect(x+.008,x+.034,y-.029,y-.0325,'#a5a196',.0085)};
  if(o.tie){const d=o.loose?.05:0;f([[-.0125,1.6-d],[.0125,1.6-d],[.0195,1.345-d],[0,1.31-d],[-.0195,1.345-d]],o.tie,.0078,3);f([[.0,1.6-d],[.0125,1.6-d],[.0195,1.345-d],[0,1.31-d]],dark(o.tie,.8),.0088,3)}
  if(o.kind==='open'){chestPocket((p,h,q)=>f(p,h,q),.06,.128,1.476,.078,o.cloth,dark(o.cloth,.66));pens(.076,1.476);badge(-.137,1.468);if(!o.tie&&!o.turtle)for(let i=0;i<5;i++)btn(0,1.52-i*.085,'#d6d2c4',.0062);if(o.vest)for(let i=0;i<5;i++)btn(0,1.44-i*.085,'#c8a860',.0068)}
  if(o.kind==='closed'){rect(-.0205,-.018,1.49,1.2,dark(o.cloth,.66),.0045,2);rect(.018,.0205,1.49,1.2,dark(o.cloth,.66),.0045,2);for(let i=0;i<3;i++)btn(0,1.455-i*.09,'#b4b0a4',.0085,.004);chestPocket((p,h,q)=>f(p,h,q),-.128,-.06,1.476,.078,o.cloth,dark(o.cloth,.66));pens(-.112,1.476);badge(.066,1.468)}
  if(o.kind==='work'){const c=o.cloth,l=dark(c,.5);rect(-.011,.011,1.575,.985,dark(c,.62),.006,3);rect(-.0035,.0035,1.575,.985,'#a7a89e',.0092,3);rect(-.006,.006,1.565,1.535,'#c4c3b6',.0125);for(const q of[-1,1]){const a=q<0?-.118:.044,b=a+.074;chestPocket((p,h,v)=>f(p,h,v),a,b,1.5,.088,c,l);f([[a-.003,1.508],[b+.003,1.508],[b+.003,1.482],[(a+b)/2,1.472],[a-.003,1.482]],l,.0105);f([[a,1.506],[b,1.506],[b,1.4835],[(a+b)/2,1.4745],[a,1.4835]],c,.0128);btn((a+b)/2,1.484,'#8a8c88',.005,.015);f([[q*.075,1.17],[q*.081,1.168],[q*.121,1.05],[q*.115,1.052]],l,.005)}rect(-.113,-.05,1.54,1.514,'#e8e4d8',.0055);rect(-.105,-.062,1.531,1.5265,'#5a5c60',.0075)}
  if(o.kind==='shirt'){const c=o.cloth;rect(-.0165,-.014,1.555,1.0,dark(c,.55),.0045,3);rect(.014,.0165,1.555,1.0,dark(c,.55),.0045,3);for(let i=0;i<6;i++)btn(0,1.53-i*.092,'#a59e90',.006,.004);chestPocket((p,h,q)=>f(p,h,q),.052,.118,1.47,.078,c,dark(c,.6))}
  if(o.kind==='suit'){for(let i=0;i<4;i++)btn(0,1.45-i*.062,'#8a8a94',.0055,.004);rect(.062,.112,1.478,1.468,'#ecebe6',.0055);rect(.06,.114,1.4685,1.465,'#0c0c10',.0065)}
  if(o.belt){const m=add(hugBody(BP,paint(o.loft([[.972+UP,.15*W,.11],[1.006+UP,.148*W,.108]],16,-1,1),o.belt),.004,.01),mat);out.push(m);const p=frontAt(BP,0,.989+UP,.011);out.push(add(paint(new THREE.BoxGeometry(.036,.03,.006).toNonIndexed(),'#b8b4a4'),mat,...p),add(paint(new THREE.BoxGeometry(.022,.017,.008).toNonIndexed(),o.belt),mat,...p))}
  /* sewn together: one piece that rides the chest, one the waist */
  return[1,0].map(up=>{const L=out.filter(m=>{m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;return(m.position.y+(b.max.y+b.min.y)/2>1.2+UP)===!!up});if(!L.length)return null;
    const ge=THREE.BufferGeometryUtils.mergeBufferGeometries(L.map(m=>{m.parent.remove(m);const q=new THREE.BufferGeometry();for(const k of['position','normal','color','uv'])q.setAttribute(k,m.geometry.attributes[k].clone());q.translate(m.position.x,m.position.y,m.position.z);return q})),m=add(ge,mat);return[m,up?'chest':'spine']}).filter(Boolean)}
function frontAt(BP,x,y,m=0){let z=.03;for(let i=0;i<110&&sdBody(BP,[x,y,z])<m;i++)z+=.0025;return[x,y,z]}
function chestPocket(f,x0,x1,y,h,cloth,line){const e=.0028;f([[x0-e,y+e*.3],[x1+e,y+e*.3],[x1+e,y-h-e],[(x0+x1)/2,y-h-.008-e],[x0-e,y-h-e]],line,.004);f([[x0,y],[x1,y],[x1,y-h],[(x0+x1)/2,y-h-.008],[x0,y-h]],cloth,.0068);f([[x0,y-.013],[x1,y-.013],[x1,y-.0155],[x0,y-.0155]],line,.0082)}
/* ═════ coat tails that hang as cloth ═════
   The part of a coat below the waist, simulated like アルビテル's: a grid of points joined by fixed lengths, the top ring held
   at the waist (riding the hip bone), the rest falling by its weight and pushed off the thighs, shins and hands, so the legs
   swing inside it instead of passing through. rings: [y, half-width, half-depth, dx, dz] from the waist down; t0..t1: the
   arc it covers (the gap is the opening at the front). Optional lining: a colour for the inside. */
function skirtCloth(g,o){const P=Math.PI,B=g.userData.bones,R=o.rings,COLS=o.cols||19,ROWS=R.length,PIN=o.pin||1,t0=o.t0,t1=o.t1;g.updateMatrixWorld(true);
  const inv=new THREE.Matrix4(),tmp=new THREE.Vector3(),local=b=>{inv.copy(g.matrixWorld).invert();return new THREE.Matrix4().multiplyMatrices(inv,b.matrixWorld)};
  const pts=[],prev=[],I=(r,c)=>r*COLS+c,CT=o.coat;
  for(const [y,w,d,dx=0,dz=0] of R)for(let c=0;c<COLS;c++){const th=t0+(t1-t0)*c/(COLS-1);pts.push(new THREE.Vector3(Math.sin(th)*w+dx,y,Math.cos(th)*d+dz))}
  /* it grows out of the coat above it: the first ring lies just under the surface of the body, the next stands a hair off it, and only then
     does it fall free, so there is no ledge round the waist */
  if(o.prims)for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const q=pts[I(r,c)];if(q.y<(o.hugY??.95))continue;const th=t0+(t1-t0)*c/(COLS-1),dx=Math.sin(th),dz=Math.cos(th),cz=o.T?o.T([0,q.y,0])[2]:0,want=(CT?[-.003,.0035,.009,.015]:[-.004,.006,.014])[r]??.02;let s=.02;for(let i=0;i<40;i++){const d=sdBody(o.prims,[dx*s,q.y,cz+dz*s])-want;if(d>-.0005)break;s+=Math.max(.0015,-d*.8)}
      if(r<(CT?3:2))q.set(dx*s,q.y,cz+dz*s);else{const l=Math.hypot(q.x,q.z-cz);if(l<s)q.set(dx*s,q.y,cz+dz*s)}}
  const hb=B[o.bone||'hips'],ci=new THREE.Matrix4().copy(local(hb)).invert(),pinL=[];for(let i=0;i<PIN*COLS;i++)pinL.push(pts[i].clone().applyMatrix4(ci));
  /* a coat begins at the narrow of the back, where the chest carries it: its first rows ride the spine, the next is shared with the hips */
  const sb=CT?B.spine:hb,si=new THREE.Matrix4().copy(local(sb)).invert(),pinS=pinL.map((_,i)=>pts[i].clone().applyMatrix4(si)),pinW=i=>CT?[1,1,.5][i/COLS|0]??0:0,pinN=[];
  if(CT&&o.prims)for(let i=0;i<2*COLS;i++){const q=pts[i],e=.02,n=new THREE.Vector3(sdBody(o.prims,[q.x+e,q.y,q.z])-sdBody(o.prims,[q.x-e,q.y,q.z]),sdBody(o.prims,[q.x,q.y+e,q.z])-sdBody(o.prims,[q.x,q.y-e,q.z]),sdBody(o.prims,[q.x,q.y,q.z+e])-sdBody(o.prims,[q.x,q.y,q.z-e])).normalize();pinN.push(n.transformDirection(si))}
  /* what the coat covers is taken in a little underneath it, so the seat and hips never show through */
  if(o.prims&&g.userData.skin){const sm=g.userData.skin,A=sm.geometry.attributes.position,SI=sm.geometry.attributes.skinIndex,SW=sm.geometry.attributes.skinWeight,N=sm.geometry.attributes.normal,nm=sm.skeleton.bones.map(b=>/arm|fore|hand/.test(b.name)),top=R[1][0],bot=R[ROWS-1][0]+.06,e=.012;
    for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i);if(y>top-.005||y<bot)continue;if(nm[SI.getX(i)]&&SW.getX(i)>.3||nm[SI.getY(i)]&&SW.getY(i)>.3)continue;let a=Math.atan2(x,z);if(a<0)a+=2*P;if(a<t0+.12||a>t1-.12)continue;
      const k=Math.min(1,(top-y)/.05)*Math.min(1,(y-bot)/.1),q=[sdBody(o.prims,[x+e,y,z])-sdBody(o.prims,[x-e,y,z]),0,sdBody(o.prims,[x,y,z+e])-sdBody(o.prims,[x,y,z-e])],l=Math.hypot(...q)||1;A.setXYZ(i,x-q[0]/l*.024*k,y,z-q[2]/l*.024*k)}A.needsUpdate=true}
  pts.forEach(p=>prev.push(p.clone()));
  const cons=[],L=(a,b)=>cons.push([a,b,pts[a].distanceTo(pts[b])]);
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(c<COLS-1)L(I(r,c),I(r,c+1));if(r<ROWS-1){L(I(r,c),I(r+1,c));if(c<COLS-1){L(I(r,c),I(r+1,c+1));L(I(r,c+1),I(r+1,c))}}}
  if(CT&&CT.closed)for(let r=0;r<ROWS-1;r++)L(I(r,0),I(r,COLS-1));/* buttoned: the two edges stay together almost to the hem */
  const lr=o.legR||1,caps=[['hips','spine',(o.hipR||.13)],['thighL','shinL',.112*lr],['thighR','shinR',.112*lr],['shinL','footL',.08*lr],['shinR','footR',.08*lr],['foreL','handL',.075],['foreR','handR',.075]];
  const jp=n=>new THREE.Vector3().setFromMatrixPosition(local(B[n]));
  const tris=[];for(let r=0;r<ROWS-1;r++)for(let c=0;c<COLS-1;c++){const a=I(r,c),b=I(r,c+1),d=I(r+1,c),e=I(r+1,c+1);tris.push(a,d,e,a,e,b)}
  const pos=new Float32Array(tris.length*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const col=new Float32Array(tris.length*3),uv=new Float32Array(tris.length*2),cc=new THREE.Color(o.color).convertSRGBToLinear();
  for(let i=0;i<tris.length;i++){col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b;const q=pts[tris[i]];uv[i*2]=(Math.atan2(q.x,q.z)/P+1)*2;uv[i*2+1]=q.y*3}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const mk=o.mk||(m=>m),outer=new THREE.Mesh(geo,mk(new THREE.MeshLambertMaterial({vertexColors:true,map:o.map,side:o.lining?THREE.FrontSide:THREE.DoubleSide})));outer.frustumCulled=false;g.add(outer);const meshes=[outer];
  if(o.lining){const inner=new THREE.Mesh(geo,mk(new THREE.MeshLambertMaterial({color:new THREE.Color(o.lining).convertSRGBToLinear(),map:o.map,side:THREE.BackSide})));inner.frustumCulled=false;g.add(inner);meshes.push(inner)}
  /* what is sewn onto it: the turned-in edges down the front and round the hem, pockets, buttons, the half belt. Each is laid on the cloth by row and
     column, so it moves with it */
  const nrmAt=new Float32Array(pts.length*3),sewn=[];
  if(CT){const cl=(hex,k=1)=>{const c=new THREE.Color(hex).convertSRGBToLinear();return[c.r*k,c.g*k,c.b*k]},base=cl(o.color),dk=base.map(v=>v*.5),v=[],c=[],N=COLS-1,add3=(A,B,C,k)=>{v.push(A,B,C);c.push(...k,...k,...k)},quad=(A,B,C,D,k)=>{add3(A,B,C,k);add3(A,C,D,k)};
    const az=a=>(a-t0)/(t1-t0)*N,rw=y=>{for(let i=0;i<ROWS-1;i++)if(R[i+1][0]<=y)return i+(R[i][0]-y)/(R[i][0]-R[i+1][0]);return ROWS-1.001};
    /* a panel between two heights and two angles, with a line of shadow round it */
    const panel=(y0,y1,a0,a1,off,k,nu=2,nv=2)=>{const p=(i,j)=>[rw(y0+(y1-y0)*i/nv),az(a0+(a1-a0)*j/nu),off];for(let i=0;i<nv;i++)for(let j=0;j<nu;j++)quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),k)};
    const pocket=(y0,y1,a0,a1)=>{const e=.0035,ea=.016;panel(y0+e,y1-e,a0-ea,a1+ea,.0035,dk);panel(y0,y1,a0,a1,.0065,base.map(v=>v*1.0));panel(y0-.022,y0-.026,a0,a1,.0072,base.map(v=>v*.72),2,1)};
    const disc=(y,a,rd,k)=>{const cy=rw(y),ca=az(a),ry=(rw(y-.01)-rw(y))/.01,rc=1/((t1-t0)/N*.17);for(const[q,o2,kk]of[[1.25,.006,dk],[1,.009,k]])for(let j=0;j<8;j++){const f=t=>[cy-Math.sin(t)*rd*q*ry,ca+Math.cos(t)*rd*q*rc,o2];add3([cy,ca,o2],f(j*P/4),f((j+1)*P/4),kk)}};
    if(CT.pockets!==0){const y=CT.py||(R[0][0]-.3);for(const sg of[0,1]){const m=a=>sg?2*P-a:a;pocket(y,y-.15,Math.min(m(.66),m(1.26)),Math.max(m(.66),m(1.26)))}}
    if(CT.belt!==0){const y=R[0][0]-.05;panel(y+.0225,y-.0255,P-.72,P+.72,.004,dk,8,1);panel(y+.02,y-.022,P-.7,P+.7,.0085,base.map(v=>v*.97),8,1);for(const a of[-.55,.55])disc(y-.001,P+a,.009,cl('#a8a498'))}
    if(CT.vent!==0){const h=R[ROWS-1][0];panel(h+(R[0][0]-h)*.42,h+.002,P-.012,P+.012,.003,dk,1,5)}
    /* buttons down the edge that laps over, buttonholes opposite */
    const yb=CT.buttons||[R[0][0]-.03,R[0][0]-.15,R[0][0]-.27];for(const y of yb)disc(y,t0+(CT.closed?.05:.1),.0085,cl(CT.btn||'#b4b0a4'));
    sewn.push({v,c})}
  const ED=[];if(CT){const ring=[];for(let r2=2;r2<ROWS;r2++)ring.push(I(r2,0));for(let c2=1;c2<COLS;c2++)ring.push(I(ROWS-1,c2));for(let r2=ROWS-2;r2>1;r2--)ring.push(I(r2,COLS-1));for(let i=0;i<ring.length-1;i++)ED.push([ring[i],ring[i+1]])}
  let sg=null,sp,sn;if(CT){const nV=sewn[0].v.length+ED.length*12;sp=new Float32Array(nV*3);sn=new Float32Array(nV*3);const sc=new Float32Array(nV*3);sc.set(sewn[0].c);const e0=sewn[0].v.length*3,b=new THREE.Color(o.color).convertSRGBToLinear();for(let i=e0;i<sc.length;i+=3){const k=((i-e0)/18|0)%2?(o.lining?.5:.55):.8;sc[i]=b.r*k;sc[i+1]=b.g*k;sc[i+2]=b.b*k}
    sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('normal',new THREE.BufferAttribute(sn,3));sg.setAttribute('color',new THREE.BufferAttribute(sc,3));sg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(nV*2),2));
    const sm3=new THREE.Mesh(sg,mk(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));sm3.frustumCulled=false;g.add(sm3);meshes.push(sm3)}
  const Av=new THREE.Vector3(),Nv=new THREE.Vector3(),VN=i=>Nv.set(nrmAt[i*3],nrmAt[i*3+1],nrmAt[i*3+2]);
  const draw=()=>{for(let i=0;i<tris.length;i++){const q=pts[tris[i]];pos[i*3]=q.x;pos[i*3+1]=q.y;pos[i*3+2]=q.z}geo.attributes.position.needsUpdate=true;
    clothLight(geo,tris,pts);if(!CT)return;
    const W=geo.userData.cl,nr=geo.attributes.normal.array,cn=local(sb);for(let i=0;i<pts.length;i++){Av.set(W[i*3],W[i*3+1],W[i*3+2]).normalize();const k=i<COLS?1:i<2*COLS?.8:0;if(k&&pinN[i])Av.lerp(tmp.copy(pinN[i]).transformDirection(cn),k).normalize();nrmAt[i*3]=Av.x;nrmAt[i*3+1]=Av.y;nrmAt[i*3+2]=Av.z}
    for(let i=0;i<tris.length;i++){const k=tris[i]*3;nr[i*3]=nrmAt[k];nr[i*3+1]=nrmAt[k+1];nr[i*3+2]=nrmAt[k+2]}
    let q=0;const put=(p,n)=>{sp[q]=p.x;sp[q+1]=p.y;sp[q+2]=p.z;sn[q]=n.x;sn[q+1]=n.y;sn[q+2]=n.z;q+=3},p4=new THREE.Vector3(),n4=new THREE.Vector3();
    for(const[ro,co,of]of sewn[0].v){const r0=Math.max(0,Math.min(ROWS-2,ro|0)),c0=Math.max(0,Math.min(COLS-2,co|0)),f=ro-r0,h=co-c0;p4.set(0,0,0);n4.set(0,0,0);for(const[i,w]of[[I(r0,c0),(1-f)*(1-h)],[I(r0,c0+1),(1-f)*h],[I(r0+1,c0),f*(1-h)],[I(r0+1,c0+1),f*h]]){p4.addScaledVector(pts[i],w);n4.addScaledVector(VN(i),w)}n4.normalize();p4.addScaledVector(n4,of);put(p4,n4)}
    /* the edge has a thickness: out a little, round, and back in */
    const o1=new THREE.Vector3(),o2=new THREE.Vector3(),i1=new THREE.Vector3(),i2=new THREE.Vector3(),n1=new THREE.Vector3(),n2=new THREE.Vector3(),m1=new THREE.Vector3(),m2=new THREE.Vector3(),inw=(i,out)=>{const r=i/COLS|0,c=i%COLS,j=c===0?i+1:c===COLS-1?i-1:i-COLS;return out.copy(pts[j]).sub(pts[i]).normalize()};
    for(const[a,b]of ED){n1.copy(VN(a));n2.copy(VN(b));o1.copy(pts[a]).addScaledVector(n1,.0035);o2.copy(pts[b]).addScaledVector(n2,.0035);i1.copy(pts[a]).addScaledVector(n1,-.0045);i2.copy(pts[b]).addScaledVector(n2,-.0045);m1.copy(pts[a]).addScaledVector(inw(a,Av),.016).addScaledVector(n1,.0012);m2.copy(pts[b]).addScaledVector(inw(b,Av),.016).addScaledVector(n2,.0012);
      put(m1,n1);put(o1,n1);put(o2,n2);put(m1,n1);put(o2,n2);put(m2,n2);put(o1,n1);put(i1,n1);put(i2,n2);put(o1,n1);put(i2,n2);put(o2,n2)}
    sg.attributes.position.needsUpdate=true;sg.attributes.normal.needsUpdate=true};
  const step=dt=>{g.updateMatrixWorld(true);const hm=local(hb),sm2=CT?local(sb):hm;for(let i=0;i<pinL.length;i++){const w=pinW(i);pts[i].copy(pinL[i]).applyMatrix4(hm);if(w)pts[i].lerp(tmp.copy(pinS[i]).applyMatrix4(sm2),w)}
    const cp=caps.map(([a,b,r])=>[jp(a),jp(b),r+.012]),gy=-5.5*dt*dt;
    for(let i=pinL.length;i<pts.length;i++){const q=pts[i],pv=prev[i],vx=(q.x-pv.x)*.96,vy=(q.y-pv.y)*.96,vz=(q.z-pv.z)*.96;pv.copy(q);q.x+=vx;q.y+=vy+gy;q.z+=vz}
    for(let it=0;it<5;it++){for(const [a,b,l] of cons){const A=pts[a],Bq=pts[b];tmp.subVectors(Bq,A);const d=tmp.length()||1e-6,diff=(d-l)/d,pa=a<pinL.length,pb=b<pinL.length;if(pa&&pb)continue;
        if(pa)Bq.addScaledVector(tmp,-diff);else if(pb)A.addScaledVector(tmp,diff);else{A.addScaledVector(tmp,diff*.5);Bq.addScaledVector(tmp,-diff*.5)}}
      for(let i=pinL.length;i<pts.length;i++){const q=pts[i];for(const [A,Bc,r] of cp){tmp.subVectors(Bc,A);const l2=tmp.lengthSq();let h=((q.x-A.x)*tmp.x+(q.y-A.y)*tmp.y+(q.z-A.z)*tmp.z)/l2;h=h<0?0:h>1?1:h;const cx=A.x+tmp.x*h,cy=A.y+tmp.y*h,cz=A.z+tmp.z*h,dx=q.x-cx,dy=q.y-cy,dz=q.z-cz,dd=Math.hypot(dx,dy,dz);if(dd<r&&dd>1e-6){const k=(r-dd)/dd;q.x+=dx*k;q.y+=dy*k;q.z+=dz*k}}if(q.y<.015)q.y=.015}}};
  for(let i=0;i<150;i++)step(1/60);draw();
  let last=null;const old=g.userData.tick;g.userData.tick=t=>{old&&old(t);if(last===null)last=t;let dt=Math.min(.1,Math.max(0,t-last));last=t;while(dt>1e-4){const h=Math.min(dt,1/60);step(h);dt-=h}draw()};
  g.userData.skirt=(g.userData.skirt||[]).concat(meshes);return meshes}
/* cuffs: a ring of cloth where a sleeve ends (at the wrist, or rolled up, or a short sleeve), so the line between sleeve and skin
   is a clean band instead of the jagged edge the coloured facets would leave. Placed on the arm bones' lines, before rigging,
   so each ring rides the bone it sits on. at: fractions along shoulder→elbow (0..1) or elbow→wrist (1..2) */
function armCuffs(g,o){const U=o.U??.443,W=o.W||1,SL=o.SL||0,SH=o.sh||1,AS=Math.max(W,1)*Math.max(SH,1),T=o.T||(p=>p),a=o.arm||.007,out=[];
  for(const sd of[-1,1]){const S=new THREE.Vector3(...T([sd*(.17-SL*.018)*W*SH,1.405+U-SL*.035,0])),E=new THREE.Vector3(...T([sd*.262*AS,1.11+U,-.012])),Wr=new THREE.Vector3(...T([sd*.31*AS,.86+U,.03]));
    for(const f of o.at){const A=f<=1?S:E,B=f<=1?E:Wr,k=f<=1?f:f-1,r=f<=1?(.054+(.043-.054)*k+a):(.045+(.029-.045)*k+a);
      /* the end of the sleeve: a short band of the same cloth, flaring a touch, closed underneath in shadow so the wrist comes out of it */
      const hh=(o.th||.009)>.01?.05:.036,geo=new THREE.CylinderGeometry(r+.003,r+.0078,hh,20,3).toNonIndexed();const pg=o.paint(geo,o.color),PA=pg.attributes.position,CA=pg.attributes.color,NA=pg.attributes.normal;for(let i=0;i<PA.count;i++){const q=NA.getY(i)<-.9?.32:PA.getY(i)>hh*.4?.72:PA.getY(i)<-hh*.45?.8:1;/* the seam at the top, the turned edge below */CA.setXYZ(i,CA.getX(i)*q,CA.getY(i)*q,CA.getZ(i)*q)}const m=new THREE.Mesh(pg,o.mat);
      m.position.copy(A).lerp(B,k);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),B.clone().sub(A).normalize());g.add(m);out.push(m)}}
  return out}
/* smooth a surface-nets mesh without shrinking it (Taubin: a step in, a slightly bigger step out). The grid leaves small bumps
   where many locks melt together; this irons them out while keeping the big shapes. Vertices are matched by position. */
function smoothGeo(geo,it=3,lam=.5,mu=-.53){const A=geo.attributes.position,n=A.count,key=new Map(),idx=new Int32Array(n),P=[];
  for(let i=0;i<n;i++){const k=Math.round(A.getX(i)*1e4)+','+Math.round(A.getY(i)*1e4)+','+Math.round(A.getZ(i)*1e4);let j=key.get(k);if(j===undefined){j=P.length/3;key.set(k,j);P.push(A.getX(i),A.getY(i),A.getZ(i))}idx[i]=j}
  const m=P.length/3,nb=Array.from({length:m},()=>new Set());for(let f=0;f<n;f+=3){const a=idx[f],b=idx[f+1],c=idx[f+2];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
  let X=Float32Array.from(P);const pass=w=>{const Y=Float32Array.from(X);for(let v=0;v<m;v++){const s=nb[v];if(!s.size)continue;let x=0,y=0,z=0;for(const u of s){x+=X[u*3];y+=X[u*3+1];z+=X[u*3+2]}x/=s.size;y/=s.size;z/=s.size;Y[v*3]+=w*(x-X[v*3]);Y[v*3+1]+=w*(y-X[v*3+1]);Y[v*3+2]+=w*(z-X[v*3+2])}X=Y};
  for(let k=0;k<it;k++){pass(lam);pass(mu)}
  for(let i=0;i<n;i++){const j=idx[i];A.setXYZ(i,X[j*3],X[j*3+1],X[j*3+2])}A.needsUpdate=true;geo.computeVertexNormals();return geo}
/* ═════ hair, built the way character hair is modelled ═════
   1. a base shell just over the scalp, bounded by the hairline, so no skull shows through;
   2. large flat clumps laid over it, each with a lens-shaped cross-section (wide and thin, curved to wrap the head),
      tapering to a point, rooted at the parting or crown and following the growth direction;
   3. a few small strands that break away from the clumps for the silhouette.
   Coordinates are the head's own (headGeo): skull centre about (0,.025,0), radii x .078, y .104, z .102; az 0 = straight ahead
   (+z), +π/2 = +x; el π/2 = crown, 0 = level with the widest part, negative = lower. */
function hairKit(o={}){const VOL=o.vol||1.2,HS=(o.H||.235)/.235,C=new THREE.Vector3(0,.025,0).multiplyScalar(HS),R=new THREE.Vector3(.083*(o.cheek>1?Math.min(1.06,o.cheek):1),.107,.106).multiplyScalar(HS),P=Math.PI,pos=[],col=[],base=new THREE.Color(o.color||'#333').convertSRGBToLinear();
  let seed=o.seed||7;const rnd=()=>((seed=Math.imul(seed^seed>>>15,2246822519)+0x6d2b79f5|0)>>>0)/4294967296;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const sk=(az,el,off=0)=>{const d=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)),p=V(C.x+R.x*d.x,C.y+R.y*d.y,C.z+R.z*d.z);return p.addScaledVector(nrm(p),off)};
  const nrm=p=>V((p.x-C.x)/(R.x*R.x),(p.y-C.y)/(R.y*R.y),(p.z-C.z)/(R.z*R.z)).normalize();
  /* keep a point outside the skull and the face by at least m */
  const FC=V(0,-.03,.025),FR=V(.064,.085,.082);
  const guard=(p,m)=>{for(const [c,r] of[[C,R],[FC,FR]]){const q=V((p.x-c.x)/(r.x+m),(p.y-c.y)/(r.y+m),(p.z-c.z)/(r.z+m)),l=q.length();if(l<1){q.divideScalar(l);p.set(c.x+q.x*(r.x+m),c.y+q.y*(r.y+m),c.z+q.z*(r.z+m))}}return p};
  const shade=(u,k,j)=>{const s=(.84+.16*Math.min(1,u*1.3))*(k===3?.86:1)*j;/* gentle: dark only at roots and undersides */return[base.r*s,base.g*s,base.b*s]};
  const tri=(a,b,c,ca,cb,cc)=>{pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);col.push(...ca,...cb,...cc)};
  /* smooth a few control points into an even path (Catmull-Rom) */
  const spline=(pts,n)=>{const out=[];for(let i=0;i<=n;i++){const t=i/n*(pts.length-1),k=Math.min(pts.length-2,Math.floor(t)),f=t-k,p0=pts[Math.max(0,k-1)],p1=pts[k],p2=pts[k+1],p3=pts[Math.min(pts.length-1,k+2)];
    const f2=f*f,f3=f2*f;out.push(V(0,0,0).addScaledVector(p0,-.5*f3+f2-.5*f).addScaledVector(p1,1.5*f3-2.5*f2+1).addScaledVector(p2,-1.5*f3+2*f2+.5*f).addScaledVector(p3,.5*f3-.5*f2))}return out};
  /* one clump along control points. w: half width at the root, t: thickness, arc: how much the edges curl down round the head,
     taper: 'point' (default) | 'blunt' (cut straight, for a hime cut or a trimmed fringe) */
  const clump=(ctrl,w,t,op={})=>{const seg=op.seg||7,pts=spline(ctrl,seg),arc=op.arc??.35,j=.94+rnd()*.1,rings=[];
    for(let i=0;i<=seg;i++){const u=i/seg,p=pts[i],T=pts[Math.min(seg,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
      let N=(op.out?op.out(p):nrm(p));if(Math.abs(N.dot(T))>.95)N=V(0,0,1);const S=V(0,0,0).crossVectors(T,N).normalize(),N2=V(0,0,0).crossVectors(S,T).normalize();
      const wi=op.taper==='blunt'?w*(u<.85?1:1-(u-.85)*2):w*Math.pow(1-u,.75)*(u<.12?.75+u*2:1),ti=t*(1-u*.7);
      if(op.taper!=='blunt'&&i===seg){rings.push([p,p,p,p]);break}
      rings.push([p.clone().addScaledVector(S,-wi).addScaledVector(N2,-wi*arc),p.clone().addScaledVector(N2,ti),p.clone().addScaledVector(S,wi).addScaledVector(N2,-wi*arc),p.clone().addScaledVector(N2,-ti*.3)])}
    for(let i=0;i<rings.length-1;i++){const a=rings[i],b=rings[i+1],ua=i/seg,ub=(i+1)/seg;for(let k=0;k<4;k++){const k2=(k+1)%4;tri(a[k],b[k],b[k2],shade(ua,k,j),shade(ub,k,j),shade(ub,k2,j));tri(a[k],b[k2],a[k2],shade(ua,k,j),shade(ub,k2,j),shade(ua,k2,j))}}
    const e=rings[rings.length-1];if(e[0]!==e[1]){tri(e[0],e[1],e[2],shade(1,0,j),shade(1,1,j),shade(1,2,j));tri(e[0],e[2],e[3],shade(1,0,j),shade(1,2,j),shade(1,3,j))}};
  /* a lock: rooted on the scalp at (az0,el0), laid over the head to (az1,el1), then hanging `hang` further down, leaning out by `lean`
     and sideways by `side`; kink makes it zig-zag (frizzy hair) */
  const lock=(az0,el0,az1,el1,w,t,op={})=>{w*=VOL;t*=VOL*1.25;let da=az1-az0;da=Math.atan2(Math.sin(da),Math.cos(da));az1=az0+da;const off=op.off??.016,ctrl=[];for(let k=0;k<=3;k++){const f=k/3;ctrl.push(sk(az0+(az1-az0)*f,el0+(el1-el0)*f,off*(.5+f*.5)+(op.lift||0)*Math.sin(f*P)))}
    const hang=op.hang||0;if(hang>0){const last=ctrl[ctrl.length-1],n=nrm(last);n.y=0;n.normalize();const st=Math.max(2,Math.round(hang/.04));
      for(let k=1;k<=st;k++){const f=k/st,p=last.clone();p.y-=hang*f;p.addScaledVector(n,(op.lean||0)*f);p.x+=(op.side||0)*f;if(op.kink){const sd=k%2?1:-1;p.addScaledVector(V(-n.z,0,n.x),sd*op.kink);p.addScaledVector(n,sd*op.kink*.5)}guard(p,off+.004);ctrl.push(p)}}
    if(op.tip)ctrl.push(ctrl[ctrl.length-1].clone().add(V(...op.tip)));
    if(op.kink&&!hang)for(let k=1;k<ctrl.length;k++){const sd=k%2?1:-1;ctrl[k].addScaledVector(nrm(ctrl[k]),sd*op.kink)}
    clump(ctrl,w,t,{seg:op.seg||(hang?9:6),arc:op.arc,taper:op.taper})};
  /* free path: a clump through absolute points (spikes, a topknot, a tail) */
  const path=(pts,w,t,op={})=>clump(pts.map(a=>a.isVector3?a:V(...a)),w,t,op);
  /* a braid: short lens beads along a path, turned alternately left and right */
  const braid=(pts,r0,r1)=>{const sp=spline(pts.map(a=>V(...a)),Math.max(4,Math.round(pts.length*3)));for(let i=0;i<sp.length-1;i++){const a=sp[i],b=sp[i+1],u=i/(sp.length-1),r=r0+(r1-r0)*u,T=b.clone().sub(a),sd=i%2?1:-1,S=V(-T.z,0,T.x).normalize().multiplyScalar(sd*r*.45);
      clump([a.clone().add(S),a.clone().lerp(b,.5).add(S.clone().multiplyScalar(.4)),b.clone().addScaledVector(T,.35).add(S.clone().multiplyScalar(-.3))],r,r*.8,{seg:3,arc:.25,taper:'blunt'})}};
  /* the base shell, to the hairline: front (el where the forehead begins), temple, ear and nape heights */
  const shell=(hl={})=>{const F=hl.front??.55,Tm=hl.temple??.2,E=hl.ear??-.12,N=hl.nape??-.5,off=hl.off??.01,A=24,D=7;
    const bottom=az=>{const a=Math.abs(az);return a<.55?F:a<.95?F+(Tm-F)*(a-.55)/.4:a<1.6?Tm+(E-Tm)*(a-.95)/.65:E+(N-E)*Math.min(1,(a-1.6)/1.1)};
    const lift=hl.lift??.014,G=[];for(let i=0;i<=A;i++){const az=-P+2*P*i/A,b=bottom(az),row=[];for(let jj=0;jj<=D;jj++){const el=P/2-(P/2-b)*jj/D;row.push(sk(az,el,off+lift*Math.max(0,Math.sin(el))**1.5))}G.push(row)}/* the hair stands off the skull most at the crown */
    const c=(jj)=>shade(.15+jj/D*.2,0,1);for(let i=0;i<A;i++)for(let jj=0;jj<D;jj++){const a=G[i][jj],b=G[i+1][jj],d=G[i][jj+1],e=G[i+1][jj+1];tri(a,d,e,c(jj),c(jj+1),c(jj+1));tri(a,e,b,c(jj),c(jj+1),c(jj))}};
  const build=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.computeVertexNormals();return g};
  return {sk,nrm,lock,path,braid,shell,clump,build,rnd,V,P}}

/* ═════ collars ═════
   A collar is seated where the neck leaves the shoulders (low in front, high at the sides and back), stands up a little, and its leaf is
   then let fall like cloth: point by point downwards, pushed off the body wherever it touches, so it always lies on the shoulders.
   yf/yb: seat height in front / at the sides and back (without UP); h: how high it stands [front, back]; leaf: how long the fold is
   [front, back]; tip: extra length at the points; t0: where it begins, from the middle of the front; off: distance off the body;
   r: a fixed radius instead of the body's own neck. The free edge is drawn with a darker line, as in the drawings */
function neckCollar(BP,o,UP,T=p=>p){const N=36,t0=o.t0,off=o.off||.004,G=[],SH=[],lp=(q,s)=>q[0]+(q[1]-q[0])*s,e=.004;
  const push=(p,m)=>{for(let i=0;i<6;i++){const d=sdBody(BP,p)-m;if(d>-.0005)break;const g=[sdBody(BP,[p[0]+e,p[1],p[2]])-sdBody(BP,[p[0]-e,p[1],p[2]]),sdBody(BP,[p[0],p[1]+e,p[2]])-sdBody(BP,[p[0],p[1]-e,p[2]]),sdBody(BP,[p[0],p[1],p[2]+e])-sdBody(BP,[p[0],p[1],p[2]-e])],l=Math.hypot(...g)||1;p=p.map((v,k)=>v-g[k]/l*d)}return p};
  for(let j=0;j<=N;j++){const t=t0+(2*Math.PI-2*t0)*j/N,q=Math.min(t,2*Math.PI-t),s0=Math.max(0,Math.min(1,q/1.45)),s=s0*s0*(3-2*s0),y=o.yf+(o.yb-o.yf)*s+UP,dx=Math.sin(t),dz=Math.cos(t),ring=(yy,m)=>{const a=T([0,yy,o.r?-.004:-.008-.012*s]);let r=o.r?o.r*(1+(m-off)/o.r):.03;if(!o.r)for(let i=0;i<30;i++){const d=sdBody(BP,[a[0]+dx*r,a[1],a[2]+dz*r])-m;if(d>-.0006||r>.088)break;r+=Math.max(.0012,-d*.7)}return[a[0]+dx*r,a[1],a[2]+dz*r]};
    const col=[],sh=[],h=lp(o.h,s);col.push(ring(y,off));sh.push(.8);const top=ring(y+h,off+(o.flare||.001));col.push(top);sh.push(.95);
    const th=o.th||.004;let p=[top[0]+dx*th,top[1]-.001,top[2]+dz*th];col.push(p.slice());sh.push(1.05);
    const L=lp(o.leaf||[h,h],s)+(o.tip?o.tip*Math.exp(-Math.pow((q-t0-.1)/.2,2)):0),K=5,side=t<Math.PI?1:-1,sp=o.tip?Math.exp(-Math.pow((q-t0)/.35,2))*(o.spread??.45):0;
    for(let k=1;k<=K+1;k++){const l=k<=K?(L-.0045)/K:.0045;let v=[dx*(o.out||.22)+side*sp,-1,dz*(o.out||.22)];const n=Math.hypot(...v);p=push([p[0]+v[0]/n*l,p[1]+v[1]/n*l,p[2]+v[2]/n*l],off+.004);col.push(p.slice());sh.push(k<=K?1:.42)}
    G.push(col);SH.push(sh)}
  const pos=[],shd=[],R=G[0].length;for(let j=0;j<N;j++)for(let i=0;i<R-1;i++){const last=i===R-2,f=(jj,ii)=>{pos.push(...G[jj][ii]);shd.push(last?.42:Math.min(1.05,SH[jj][ii===R-1?ii-1:ii]))};f(j,i);f(j+1,i);f(j+1,i+1);f(j,i);f(j+1,i+1);f(j,i+1)}
  /* the two front ends are drawn with a line too */for(let i=2;i<R-1;i++)for(const j of[0,N-1]){const b=(j*(R-1)+i)*6;for(let v=0;v<6;v++)if(t0>.15||o.tip)shd[b+v]*=(j===0?[1,0,0,1,0,1][v]:[0,1,1,0,1,0][v])?.6:1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();g.userData.shade=shd;return g}
/* bare neck: above the line where the collar is seated */
function neckSkin(x,y,z){if(Math.hypot(x,z+.012)>.08)return false;const f=Math.max(0,Math.min(1,Math.atan2(Math.abs(x),z+.012)/1.45));return y>1.568+.075*f*f*(3-2*f)}
const NECKLINE=[[-.075,1.8],[.075,1.8],[.075,1.65],[.056,1.625],[.042,1.594],[.022,1.572],[0,1.567],[-.022,1.572],[-.042,1.594],[-.056,1.625],[-.075,1.65]];
/* after painting: darken by the shading the piece was made with */
function shadeCloth(g){const c=g.attributes.color,s=g.userData.shade;if(c&&s)for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*s[i],c.getY(i)*s[i],c.getZ(i)*s[i]);return g}
const COLLAR={shirt:{yf:1.553,yb:1.632,h:[.024,.032],leaf:[.03,.036],tip:.026,off:.003},open:{yf:1.55,yb:1.63,h:[.02,.032],leaf:[.036,.042],tip:.028,off:.004},coat:{yf:1.535,yb:1.622,h:[.024,.03],leaf:[.045,.052],off:.012},stand:{yf:1.548,yb:1.626,h:[.03,.034],off:.005,flare:.004,th:.004},
  roll:{yf:1.556,yb:1.63,h:[.045,.038],leaf:[.026,.028],off:.003,flare:.002,th:.006},crew:{yf:1.557,yb:1.624,h:[.017,.016],leaf:[.016,.018],off:.003,th:.003}};
/* the knot of a tie, sitting in the front of the collar */
function tieKnot(BP,y,T=p=>p){const a=T([0,y,0]);let z=.03;for(let i=0;i<40&&sdBody(BP,[a[0],a[1],a[2]+z])<.006;i++)z+=.003;const w=[[-.0125,.013],[.0125,.013],[.0075,-.015],[-.0075,-.015]],f=w.map(([x,v],i)=>[a[0]+x,a[1]+v,a[2]+z+(i<2?.007:.012)]),k=w.map(([x,v],i)=>[a[0]+x*1.25,a[1]+v,a[2]+z-.012]),q=[],F=(A,B,C,D)=>q.push(...A,...B,...C,...A,...C,...D);F(f[0],f[3],f[2],f[1]);F(f[0],f[1],k[1],k[0]);F(f[1],f[2],k[2],k[1]);F(f[2],f[3],k[3],k[2]);F(f[3],f[0],k[0],k[3]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();return g}
/* put a hand exactly somewhere: the wrist at `at`, the fingers pointing along `dir`, the palm facing `palm`, the elbow leaning towards
   `pole`. Works out the arm, forearm and hand turns and writes them into the standing pose; the turn of the hand is shared with the forearm */
function aimArm(g,rest,s,at,dir,palm,pole){const B=g.userData.bones,V=a=>new THREE.Vector3(...a),Qn=()=>new THREE.Quaternion(),sd=s==='L'?-1:1,A=B['arm'+s],F=B['fore'+s],H=B['hand'+s];g.userData.pose('none',0);g.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),S=new THREE.Vector3().setFromMatrixPosition(A.matrixWorld).applyMatrix4(inv),ua=F.position.clone(),fa=H.position.clone(),a=ua.length(),b=fa.length(),W=V(at),SW=W.clone().sub(S);let L=SW.length();if(L>(a+b)*.995){W.copy(S).addScaledVector(SW,(a+b)*.995/L);L=(a+b)*.995}
  const n=W.clone().sub(S).normalize(),p=V(pole);p.addScaledVector(n,-p.dot(n)).normalize();const c=(a*a+L*L-b*b)/(2*L),h=Math.sqrt(Math.max(0,a*a-c*c)),E=S.clone().addScaledVector(n,c).addScaledVector(p,h);
  const qA=Qn().setFromUnitVectors(ua.clone().normalize(),E.clone().sub(S).normalize()),qF=Qn().setFromUnitVectors(fa.clone().normalize(),W.clone().sub(E).normalize());
  const d=V(dir).normalize(),pm=V(palm);pm.addScaledVector(d,-pm.dot(d)).normalize();const X=pm.multiplyScalar(-sd),Y=d.multiplyScalar(-1),Z=new THREE.Vector3().crossVectors(X,Y),qH=Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));
  {const r=qF.clone().invert().multiply(qH),ax=fa.clone().normalize(),k=r.x*ax.x+r.y*ax.y+r.z*ax.z,t=new THREE.Quaternion(ax.x*k,ax.y*k,ax.z*k,r.w).normalize();if(t.w<0)t.set(-t.x,-t.y,-t.z,-t.w);qF.multiply(Qn().slerp(t,.55))}
  const pq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(inv.clone().multiply(A.parent.matrixWorld))),e=q=>{const r=new THREE.Euler().setFromQuaternion(q);return[r.x,r.y,r.z]};
  rest['arm'+s]=e(pq.clone().invert().multiply(qA));rest['fore'+s]=e(qA.clone().invert().multiply(qF));rest['hand'+s]=e(qF.clone().invert().multiply(qH));g.userData.pose('none',0)}
/* a flat piece of cloth laid on the body */
function layFlat(BP,pts,lo,hi,dv=3){const mid=(p,q)=>p.map((c,k)=>(c+q[k])/2);let T=[];for(let i=1;i<pts.length-1;i++)T.push([pts[0],pts[i],pts[i+1]]);for(let r=0;r<dv;r++)T=T.flatMap(([a,b,c])=>{const x=mid(a,b),y=mid(b,c),z=mid(c,a);return[[a,x,z],[x,b,y],[z,y,c],[x,y,z]]});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T.flat(2),3));const h=hugBody(BP,g,lo,hi)||g,A=h.attributes.position,nr=new Float32Array(A.count*3),e=.012,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  /* lit as the smooth body under it is, not facet by facet */for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),q=[sdBody(BP,[x+e,y,z])-sdBody(BP,[x-e,y,z]),sdBody(BP,[x,y+e,z])-sdBody(BP,[x,y-e,z]),sdBody(BP,[x,y,z+e])-sdBody(BP,[x,y,z-e])],l=Math.hypot(...q)||1;for(let k=0;k<3;k++)nr[i*3+k]=q[k]/l}
  for(let i=0;i<A.count;i+=3){a.fromBufferAttribute(A,i);b.fromBufferAttribute(A,i+1);c.fromBufferAttribute(A,i+2);const B=b.clone();b.sub(a);c.sub(a);b.cross(c);if(b.x*nr[i*3]+b.y*nr[i*3+1]+b.z*nr[i*3+2]<0){const x=A.getX(i+2),y=A.getY(i+2),z=A.getZ(i+2);A.setXYZ(i+2,B.x,B.y,B.z);A.setXYZ(i+1,x,y,z);for(let k=0;k<3;k++){const t=nr[i*3+3+k];nr[i*3+3+k]=nr[i*3+6+k];nr[i*3+6+k]=t}}}
  h.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));return h}
