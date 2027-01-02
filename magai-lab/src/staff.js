/* ═════════════════ マガイラボの職員たち（記憶の持ち主） ═════════════════
   One builder for all six, so they share the same body and head as 羽野 and differ where the user described them:
     鳴瀬 brown hair, work clothes          久遠 short black hair, lab coat
     戸叶 big build, lab coat tied round the waist   須藤 mask and glasses, hunched
     桐原 slim, neat, navy hair               八坂 blond, no lab coat
   In the game their faces are covered by static; the preview can show them. */
/* how each one stands when nothing is happening: [x, y, z] bone turns. For the left arm +z brings it in, for the right arm -z;
   -x brings an arm or forearm forward */
/* how each one stands. Following the notes on drawing a standing figure: weight on one leg (that hip up, the shoulders
   tipped the other way, the body over the standing foot), the free knee bent with the foot a little forward and the toe only
   slightly out, and no joint dead straight. a: how much (0 = upright and even). side: the leg taking the weight. */
function stance(side,a,o={}){const R={thighR:[0,0,-.08],shinR:[0,0,0],footR:[0,.14,0],/* the standing leg: straight down to a flat foot, the hip tilt undone at the thigh */thighL:[-.2,.06,-.05],shinL:[.42,0,.02],footL:[-.2,-.22,-.03],
    hips:[0,-.07,.08],spine:[0,.02,-.035],chest:[.02,.04,-.06],head:[.02,-.03,.06*(o.tilt??1)]},out={},m=side==='L';
  for(const [k,v] of Object.entries(R)){const n=m?k.replace(/L$/,'#').replace(/R$/,'L').replace('#','R'):k;out[n]=[v[0]*a,(m?-v[1]:v[1])*a,(m?-v[2]:v[2])*a]}
  if(o.even){for(const [sd,k] of[['L',-1],['R',1]]){out['thigh'+sd][2]+=k*.035;out['thigh'+sd][0]-=.03;out['shin'+sd][0]+=.06;out['foot'+sd][1]+=-k*.12;out['foot'+sd][2]-=k*.035;out['foot'+sd][0]-=.03}}/* both feet down: a little apart, toes slightly out, knees not locked */
  if(o.knees){for(const sd of['L','R']){out['thigh'+sd][0]-=o.knees*.4;out['shin'+sd][0]+=o.knees;out['foot'+sd][0]-=o.knees*.6}}/* both knees soft (a stoop, a wide stance) */
  return{rest:out,pos:{hips:[(m?-.032:.032)*a,-.0072*a-(o.knees||0)*.03,0]}}}/* the hip drops only as much as the tilt lifts the standing hip, so that foot stays on the floor */
/* only a few put their weight on one leg (鳴瀬 with a hand on the hip, slouching 八坂, lively 槙野); the rest stand on both feet,
   just not stiffly: knees soft, feet a little apart with the toes slightly out, a hair of lean so it isn't a mirror image */
const STANCE={naruse:['R',.9],yasaka:['L',1.1],makino:['R',.9,{tilt:1.3}],
  kuon:['L',.08,{tilt:0,even:1}],tokano:['R',.06,{knees:.08,tilt:0,even:1}],sudo:['L',.12,{knees:.12,even:1}],kirihara:['R',.1,{tilt:.3,even:1}],
  arbiter:['R',.06,{tilt:0,even:1}],curator:['R',.12,{tilt:1,even:1}],scrutator:['L',.12,{tilt:4,even:1}],magister:['L',.06,{tilt:0,even:1}],shimizu:['L',.1,{even:1}],hayase:['R',.12,{tilt:4,even:1}]};
const POSES={
  cape:{armL:[0,0,.13],armR:[0,0,-.13],foreL:[-.15,0,.05],foreR:[-.15,0,-.05]},/* arms held in under the coat on the shoulders */
  hip:{armR:[.08,-.1,.62],foreR:[-.25,0,-1.5],handR:[0,.3,-.35],armL:[0,0,.08]},/* 鳴瀬: one hand on the hip, weight on one leg */
  straight:{armL:[0,0,.16],armR:[0,0,-.16],foreL:[-.08,0,0],foreR:[-.08,0,0]},/* 久遠: arms straight down at the sides, upright */
  wide:{thighL:[0,0,-.06],thighR:[0,0,.06],armL:[0,0,-.17],armR:[0,0,.17],foreL:[-.25,0,.06],foreR:[-.25,0,-.06]},/* 戸叶: feet planted wide, arms held off the body */
  hang:{armL:[-.25,0,.1],armR:[-.25,0,-.1],foreL:[-.1,0,0],foreR:[-.1,0,0]},/* 須藤: arms dangling forward from the stoop */
  clasp:{armL:[-.22,0,.28],armR:[-.22,0,-.28],foreL:[-.62,0,.5],foreR:[-.62,0,-.5]},/* 桐原: hands together in front, polite */
  pockets:{armL:[.2,0,.1],armR:[.2,0,-.1],foreL:[-.34,0,.02],foreR:[-.34,0,-.02],handL:[0,0,.1],handR:[0,0,-.1]},/* 八坂: hands in the pockets */
  strap:{armR:[-.45,0,-.2],foreR:[-1.55,0,-.35],armL:[0,0,.1]},/* クラトル: one hand gripping the bag strap at the chest */
  loupe:{armR:[-.08,-.55,-.04],foreR:[-1.7,0,0],armL:[0,0,.04]},/* スクルタトル: fingers at the loupe hanging on the chest, about to lift it (upper arm stays down so the shoulder never folds into the body) */
  wave0:{armR:[-.1,0,-.22],foreR:[-2.5,0,0],handR:[0,0,-.2],armL:[.1,0,.04],foreL:[-.3,0,.12]},/* 槙野: a hand raised beside the shoulder in a cheery hello (upper arm stays down so it never folds into the body), the other in a pocket */
  board:{armL:[-.06,0,.06],foreL:[-1.4,0,.42],armR:[0,0,-.04]},/* 志水: a clipboard held in the left hand at the waist, forearm level, tipped up as if to read it */
  behind:{armL:[.35,0,.18],armR:[.35,0,-.18],foreL:[-.35,0,.55],foreR:[-.35,0,-.55]}/* マギステル: hands behind the back */
};
const STAFF={
  naruse:{shine:1,lift:.44,sh:1.06,head:{jaw:1.14,lower:.92,cheek:1.05},pose:'hip',name:'鳴瀬',eyes:'round',cm:172,w:1,outfit:'work',top:'#5d6670',pants:'#525a64',hair:'messy',hc:'#6e4a30',eye:'#5a3a22',skin:'#e6cdb8'},
  kuon:{lift:.46,sh:.95,head:{jaw:.86,lower:1.05,cheek:.95},pose:'straight',coatLen:.75,name:'久遠',eyes:'sharp',cm:170,w:.97,outfit:'coat',shirt:'#3a3d46',tie:'#5a2a2e',pants:'#26272c',hair:'short',hc:'#17161a',eye:'#2a2422',skin:'#e8d2bf'},
  tokano:{lift:.43,sh:1.18,head:{jaw:1.32,lower:1.06,cheek:1.1,H:.242},pose:'wide',name:'戸叶',eyes:'heavy',cm:185,w:1.2,arm:.01,leg:.012,outfit:'waist',top:'#3b3f3a',pants:'#2c2e30',hair:'buzz',hc:'#231f1c',eye:'#2e2620',skin:'#d9b89c'},
  sudo:{lift:.5,sh:.92,head:{jaw:.88,lower:1.14,cheek:.93},pose:'hang',name:'須藤',eyes:'tired',cm:174,w:.95,hunch:1,outfit:'coat',shirt:'#5a5850',tie:null,pants:'#33322e',hair:'unkempt',hc:'#2a282a',eye:'#2a2a2a',skin:'#e4d0c0',mask:1,glasses:1},
  kirihara:{lift:.49,sh:.95,head:{jaw:.93,lower:1.02,cheek:.97},pose:'clasp',coatLen:1.18,name:'桐原',eyes:'calm',glasses:'thin',cm:178,w:.9,arm:-.004,leg:-.006,outfit:'coat',shirt:'#e8e8ec',tie:'#1f2a4a',pants:'#22242c',hair:'neat',hc:'#22305c',eye:'#2a3050',skin:'#ead6c6'},
  yasaka:{lift:.42,sh:1.08,head:{jaw:1.06,lower:.97},pose:'pockets',name:'八坂',eyes:'sanpaku',cm:175,w:1,outfit:'shirt',top:'#45404e',pants:'#3a3630',hair:'blond',hc:'#d8b45a',eye:'#6a5030',skin:'#e6cbb4'},
  /* the four founders: Latin pseudonyms, no fixed gender — builds halfway between, faces drawn without leaning either way */
  arbiter:{lift:.56,sh:1.02,head:{jaw:.86,lower:1.12,cheek:.94},pose:'cape',name:'アルビテル',founder:1,male:.5,eyes:'cold',monocle:1,cm:190,w:.95,outfit:'suit',top:'#1c1c22',shirt:'#e8e6e2',tie:'#4a1e26',pants:'#1c1c22',hair:'slick',hc:'#c4c4c8',eye:'#7a8088',skin:'#ecdcd0'},
  curator:{lift:.44,sh:.9,hip:.94,head:{jaw:.9,lower:.98,cheek:.94},pose:'strap',name:'クラトル',founder:1,male:.5,eyes:'stern',cm:172,w:.92,outfit:'coatClosed',shirt:'#5a5e66',tie:'#262a34',pants:'#3a3d44',hair:'bob',hc:'#18181c',eye:'#3a3a40',skin:'#e6d4c6',bag:1,keys:1},
  scrutator:{shine:1,lift:.33,sh:.9,head:{jaw:1.04,lower:.86,cheek:1.05,H:.246},pose:'loupe',coatLen:.9,name:'スクルタトル',founder:1,male:.5,eyes:'bright',cm:158,w:.9,outfit:'coat',roll:1,shirt:'#3e4a3e',tie:null,pants:'#2e2c2a',hair:'lowtail',hc:'#7a4e34',eye:'#5a6a3a',skin:'#ead2c0',loupe:1,pin:'#c8a040'},
  magister:{lift:.36,sh:1.04,hip:1.12,head:{jaw:1.26,lower:.94,cheek:1.14},pose:'behind',name:'マギステル',founder:1,male:.5,eyes:'gentle',cm:168,w:1.12,belly:1,outfit:'coat',vest:'#6a4a32',shirt:'#ece8e0',tie:'#2e3a5a',pants:'#3a3430',hair:'soft',hc:'#c8c2b8',eye:'#5a4a3a',skin:'#e8d0bc',hat:'#3a3430'},
  /* the three who live through the fire (0005-0007). They appear alive inside other people's memories */
  makino:{survivor:1,shine:1,smile:1,lift:.45,sh:1.05,head:{jaw:1.02,lower:1.0},pose:'wave0',name:'槙野 透',eyes:'bright',cm:178,w:1.02,outfit:'work',top:'#2c3448',pants:'#262b38',hair:'makino',hc:'#1c2436',eye:'#3a4256',skin:'#e6cfbc',gloves:1},
  shimizu:{survivor:1,lift:.47,sh:.96,head:{jaw:.94,lower:1.02},pose:'board',name:'志水 楓',eyes:'sharp',cm:174,w:.94,outfit:'coat',shirt:'#3a3a40',tie:null,turtle:1,pants:'#2a2a30',hair:'shimizu',hc:'#3a2a22',eye:'#4a3a30',skin:'#ead6c6',glasses:'thin',board:1},
  hayase:{survivor:1,shine:1,lift:.44,sh:1.0,head:{jaw:1.0,lower:.97},pose:'hip',name:'早瀬 律',eyes:'round',cm:174,w:.98,outfit:'coat',roll:1,shirt:'#d8dce4',tie:'#6a3a2a',looseTie:1,pants:'#34363e',hair:'hayase',hc:'#8a5a38',eye:'#6a4a2a',skin:'#e8cdb6',idcard:1}
};
function staffMesh(id,mk=m=>m){const S=STAFF[id],g=new THREE.Group(),P=Math.PI,U=(S.lift??.443)-LEGS,UP=U-.1,Y0=1.0+U;/* lift: this person's leg length; everything above the hips rides on it */
  const can=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.encoding=THREE.sRGBEncoding;return t};
  const rn=(()=>{let s=id.length*31+id.charCodeAt(0);return()=>((s=Math.imul(s^s>>>15,2246822519)+0x6d2b79f5|0)>>>0)/4294967296})();
  const add=(geo,mat,x=0,y=0,z=0,r=[0,0,0])=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(r[0],r[1],r[2]);g.add(m);return m};
  const loft=(R,N,t0=-P,t1=P)=>{const pos=[],idx=[];R.forEach(([y,w,d,dx=0,dz=0])=>{for(let j=0;j<=N;j++){const th=t0+(t1-t0)*j/N;pos.push(Math.sin(th)*w+dx,y,Math.cos(th)*d+dz)}});
    for(let i=0;i<R.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,e=c+1;idx.push(a,b,e,a,e,c)}
    let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo=geo.toNonIndexed();geo.computeVertexNormals();return geo};
  const paint=(geo,hex)=>{const c=new THREE.Color(hex).convertSRGBToLinear(),Q=geo.attributes.position,n=Q.count,col=new Float32Array(n*3),uv=new Float32Array(n*2);
    for(let i=0;i<n;i++){const f=i-i%3,jit=1;col[i*3]=c.r*jit;col[i*3+1]=c.g*jit;col[i*3+2]=c.b*jit;uv[i*2]=(Math.atan2(Q.getX(i),Q.getZ(i))/P+1)*2;uv[i*2+1]=Q.getY(i)*3}
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return geo};
  const weave=can(16,16,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.fillStyle=`rgba(0,0,0,${(.02+rn()*.04).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,2+(rn()*4|0),2+(rn()*3|0))}});
  const bodyM=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave})),bodyM2=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave,side:THREE.DoubleSide}));
  const COAT='#e2e0d8',SKIN=S.skin,closed=S.outfit==='coatClosed',coat=S.outfit==='coat'||closed;
  /* 須藤's stoop: everything above the waist leans forward, more the higher it is (the back rounds, the head juts) */
  const HK=S.hunch?.5:0,T=([x,y,z])=>{if(!HK||y<=Y0)return[x,y,z];const d=y-Y0;return[x,y-d*d*.12*HK*2,z+d*d*.9*HK]};
  const BP0=bodyPrims({coat:S.outfit!=='shirt'&&S.outfit!=='waist',arm:.007+(S.arm||0),leg:S.leg||0,lift:U,w:S.w,neck:.1,male:S.male??1,sh:S.sh,hip:S.hip});if(S.belly)BP0.push({e:[[0,1.13+U,.045],[.15*S.w,.15,.11]],k:.09});/* a soft middle */
  const BP=BP0.map(q=>q.e?{...q,e:[T(q.e[0]),q.e[1]]}:{...q,c:[T(q.c[0]),T(q.c[1]),q.c[2],q.c[3]]});
  /* what each part of the body is wearing */
  const sleeve=S.outfit==='waist'?1.24+U:S.outfit==='shirt'||S.roll?1.06+U:-9;/* rolled up for 八坂 and スクルタトル *//* short sleeves for 戸叶, rolled up for 八坂 */
  const HEM=1.12+UP-.64*(S.coatLen||1)-.02;/* where the lab coat ends: below it the trousers show */
  const dP=(i,p)=>{const q=BP[i];return q.e?sdEll(p,q.e[0],q.e[1]):sdCone(p,q.c[0],q.c[1],q.c[2],q.c[3])};
  const isArm=(x,y,z)=>{const p=[x,y,z],sd=x<0?0:8;return Math.min(dP(6+sd,p),dP(7+sd,p),dP(8+sd,p))<Math.min(dP(0,p),dP(1,p),dP(3,p),dP(9+sd,p),dP(10+sd,p))};/* by which bone is nearest, so a wide body's hips are never taken for an arm */
  const armF=(x,y,z)=>{/* how far down the arm a point is: 0 shoulder, 1 elbow, 2 wrist */const sd=x<0?0:8,a=BP[6+sd].c,b=BP[7+sd].c,proj=(A,B)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];return Math.max(0,Math.min(1,((x-A[0])*d[0]+(y-A[1])*d[1]+(z-A[2])*d[2])/l))};return dP(6+sd,[x,y,z])<dP(7+sd,[x,y,z])?proj(a[0],a[1]):1+proj(b[0],b[1])};
  const SLV=S.outfit==='waist'?.56:(S.outfit==='shirt'||S.roll)?1.2:9;/* where the sleeve ends, as a fraction down the arm (matches the cuff) */
  const RG=(x,y,z)=>{if(y<.075)return'shoe';{const d=HK?y-Y0:0;if(neckSkin(x,y-UP+d*d*.12*HK*2,z-d*d*.9*HK))return'skin'}if(0)return'skin';if(isArm(x,y,z)&&(armF(x,y,z)>SLV||armF(x,y,z)>1.93||dP(8+(x<0?0:8),[x,y,z])<.01))return'skin';/* bare forearm below the sleeve, and the hand */if(S.outfit==='coat'&&y<1.1+UP&&!isArm(x,y,z))return y<.99+UP?'pants':'under';if(y<(S.outfit==='waist'||S.outfit==='shirt'||S.outfit==='work'?.985:.84)+UP&&!isArm(x,y,z))return'pants'/* where a belt or tied coat sits, the trousers start right under it */;return'top'};/* under a lab coat the hips are painted white, so nothing dark shows where the thighs touch the coat */
  const topCol=coat?COAT:S.top;const DRAPE=S.outfit==='suit';
  const FY0=.82+UP,FY1=1.72+UP;
  /* the front, painted flat over the chest so its lines stay clean */
  const front=can(288,384,(x,w,h)=>{x.scale(3,3);w=96;h=128;x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<50;i++){x.fillStyle=`rgba(0,0,0,${(.015+rn()*.03).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,2+(rn()*6|0),2+(rn()*5|0))}
    const X=v=>(v/.5+.5)*w,Yy=y=>(1-(y-FY0)/(FY1-FY0))*h,poly=(c,pts)=>{x.fillStyle=c;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(X(a),Yy(b+UP)):x.moveTo(X(a),Yy(b+UP)));x.closePath();x.fill()},line=(c,pts,lw=1)=>{x.strokeStyle=c;x.lineWidth=lw;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(X(a),Yy(b+UP)):x.moveTo(X(a),Yy(b+UP)));x.stroke()};
    if(coat){/* open lab coat over a shirt, as 羽野 */
      x.fillStyle=COAT;x.fillRect(0,0,w,h);for(let i=0;i<50;i++){x.fillStyle=`rgba(0,0,0,${(.015+rn()*.03).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,2+(rn()*6|0),2+(rn()*5|0))}
      for(const sd of[-1,1])
      if(closed){/* クラトル: buttoned all the way; only a narrow V of shirt and tie at the throat, a row of buttons, a breast pocket with pens */
        poly(S.shirt,[[-.04,1.66],[.04,1.66],[0,1.5]]);poly(S.tie,[[-.009,1.64],[.009,1.64],[.008,1.52],[-.008,1.52]]);line('rgba(120,116,104,.7)',[[-.045,1.665],[0,1.49],[.045,1.665]]);
        
        
        x.fillStyle='#fff';x.fillRect(0,h-3,3,3);return}
      poly(S.shirt,[[-.055,1.64],[.055,1.64],[.05,1.25],[.05,.82],[-.05,.82],[-.05,1.25]]);poly(S.pants,[[-.05,1.0],[.05,1.0],[.05,.82],[-.05,.82]]);
      if(S.vest){poly(S.vest,[[-.052,1.56],[-.012,1.5],[0,1.47],[.012,1.5],[.052,1.56],[.05,1.0],[.025,.97],[-.025,.97],[-.05,1.0]]);}/* マギステル's waistcoat */
      const cc=S.tie?'#ecece8':S.shirt;poly(cc,[[-.058,1.665],[-.004,1.62],[-.03,1.585]]);poly(cc,[[.058,1.665],[.004,1.62],[.03,1.585]]);
      if(S.tie){const dn=S.looseTie?.05:0;if(S.looseTie)poly(SKIN,[[-.02,1.64],[.02,1.64],[0,1.58]]);}/* 早瀬 wears his loose, the collar open */else{poly(SKIN,[[-.018,1.64],[.018,1.64],[0,1.6]]);}
      for(const sd of[-1,1]){line('rgba(84,80,72,.9)',[[sd*.05,1.25],[sd*.05,.82]])}

      x.fillStyle='#e9e6da';x.fillRect(X(-.13),Yy(1.45+UP),10,6);x.fillStyle='#26304a';x.fillRect(X(-.13),Yy(1.45+UP),10,2);x.fillStyle='#777';x.fillRect(X(-.13)+2,Yy(1.45+UP)+3,6,1);/* name badge */
    }else if(S.outfit==='suit'){/* アルビテル: a black three-piece suit: jacket lapels, the waistcoat, a white shirt and a dark red tie */
      x.fillStyle=S.top;x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle=`rgba(255,255,255,${(.01+rn()*.02).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,1,3)}
      poly('#26262e',[[-.09,1.66],[.09,1.66],[.03,1.3],[0,1.27],[-.03,1.3]]);/* waistcoat in the jacket's opening */
      poly(S.shirt,[[-.05,1.66],[.05,1.66],[0,1.5]]);poly(S.tie,[[-.01,1.64],[.01,1.64],[.009,1.5],[-.009,1.5]]);
      

      x.fillStyle='#4a4a52';x.fillRect(X(.02),Yy(1.2+UP),2,2);x.fillRect(X(.02),Yy(1.1+UP),2,2);
    }else if(S.outfit==='work'){/* work jacket, zipped: a zip down the middle, a chest pocket with a flap, a belt */
      x.fillStyle=S.top;x.fillRect(0,0,w,h);



    }else{/* a plain shirt: open at the neck, a row of buttons */
      x.fillStyle=S.top;x.fillRect(0,0,w,h);
      if(S.outfit==='shirt'){poly(SKIN,[[-.026,1.65],[.026,1.65],[0,1.56]]);for(const sd of[-1,1])poly('rgba(0,0,0,.25)',[[sd*.026,1.65],[sd*.075,1.66],[sd*.012,1.57]]);
        poly('#1c1b1c',[[-.2,1.0],[.2,1.0],[.2,.97],[-.2,.97]])}
      else{poly('rgba(0,0,0,.35)',[[-.055,1.655],[.055,1.655],[.045,1.62],[-.045,1.62]]);poly(SKIN,[[-.045,1.66],[.045,1.66],[.035,1.63],[-.035,1.63]])}/* a T-shirt: just the round neck */
    }
    if(S.outfit!=='suit'||1)poly(SKIN,NECKLINE.map(([a,b])=>[a,b-(HK?.034:0)]));
    x.fillStyle='#fff';x.fillRect(0,h-3,3,3)});/* white corner: everything else keeps its own colour */
  const bodyG=lpBody(BP,{key:'staff_'+id,color:(x,y,z)=>({shoe:'#17140f',skin:SKIN,pants:S.pants,top:topCol,under:S.vest||S.shirt})[RG(x,y,z)]}).clone();
  {const Q=bodyG.attributes.position,UVa=bodyG.attributes.uv,N=bodyG.attributes.normal;for(let f=0;f<Q.count;f+=3){const cx=(Q.getX(f)+Q.getX(f+1)+Q.getX(f+2))/3,cy=(Q.getY(f)+Q.getY(f+1)+Q.getY(f+2))/3,cz=(Q.getZ(f)+Q.getZ(f+1)+Q.getZ(f+2))/3;
    const ff=RG(cx,cy,cz)==='top'&&cz>0&&N.getZ(f)>.15&&Math.abs(cx)<.2&&cy>FY0;const CA=bodyG.attributes.color;for(let v=0;v<3;v++){if(ff){UVa.setXY(f+v,Q.getX(f+v)/.5+.5,(Q.getY(f+v)-FY0)/(FY1-FY0));CA.setXYZ(f+v,1,1,1)}else UVa.setXY(f+v,.02,.02)}}UVa.needsUpdate=true;bodyG.attributes.color.needsUpdate=true}/* the front takes its colour from the painting alone */
  const bodyMesh=add(bodyG,mk(new THREE.MeshLambertMaterial({vertexColors:true,map:front})));
  const W=S.w;
  for(const sd of[-1,1])add(paint(trouserHem(BP,sd),S.pants),bodyM2);/* trouser hems */
  const sub=gg=>{const a=gg.attributes.position,o=[];for(let i=0;i<a.count;i+=3){const v=[0,1,2].map(k=>[a.getX(i+k),a.getY(i+k),a.getZ(i+k)]),m=(p,q)=>p.map((c,k)=>(c+q[k])/2),ab=m(v[0],v[1]),bc=m(v[1],v[2]),ca=m(v[2],v[0]);o.push(...v[0],...ab,...ca,...ab,...v[1],...bc,...ca,...bc,...v[2],...ab,...bc,...ca)}const n=new THREE.BufferGeometry();n.setAttribute('position',new THREE.Float32BufferAttribute(o,3));return n};
  const tri=(pts,hex,lo=.007,hi=.013)=>{const pos=[];pts=pts.map(T);for(let i=1;i<pts.length-1;i++)pos.push(...pts[0],...pts[i],...pts[i+1]);let gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg=sub(sub(gg));gg.computeVertexNormals();return add(hugBody(BP,paint(gg,hex),lo,hi),bodyM2)};
  const tube=(a,b,r0,r1,hex,n=6)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B);let gg=new THREE.CylinderGeometry(r1,r0,L,n,1).toNonIndexed();const m=new THREE.Mesh(paint(gg,hex),bodyM2);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());gg.computeVertexNormals();g.add(m);return m};
  const hugLoft=(R,N,t0,t1,hex,lo,hi)=>add(hugBody(BP,paint(loft(R.map(([y,w,d,dx=0,dz=0])=>{const p=T([0,y,dz]);return[p[1],w,d,dx,p[2]]}),N,t0,t1),hex),lo,hi),bodyM2);
  const collar=(k,t0,hex)=>add(shadeCloth(paint(neckCollar(BP,Object.assign({t0},COLLAR[k]),UP,T),hex)),bodyM2);
  const lineM=mk(new THREE.MeshLambertMaterial({vertexColors:true,map:weave,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:12}));/* the line behind a lapel always loses to the lapel */
  const lapels=(hex,line)=>{for(const sd of[-1,1]){const F=(g,k)=>[[.05,1.612,.082],[.116,1.552,.104],[.095,1.514,.116],[.104,1.49,.116],[.05,1.24,.112],[.043,1.45,.118]].map(([x,y,z],i)=>[sd*(x+k*[0,1,.6,1,.3,-1][i])*W,y+UP+k*[1,.4,0,-.6,-1,0][i],z]);add(paint(layFlat(BP,F(0,.0045),.004,.007),line),lineM);add(paint(layFlat(BP,F(0,0),.0095,.013),hex),bodyM2)}};
  if(coat){/* the open lab coat: skirt to the knee, a low collar, lapels */
    const SK=[],CL=.64*(S.coatLen||1);for(let i=0;i<=6;i++){const k=i/6,y=1.12+UP-k*CL;SK.push([y,(.16+k*.105)*W,.13+k*.065,0,-.012])/* wide enough that the thighs never poke through */}g.userData.skirtSpec={rings:SK,t0:closed?.03:.3,t1:2*P-(closed?.03:.3),coat:{closed,buttons:closed?[1.185,1.095,1.005,.915].map(v=>v+UP):undefined}};
    collar('coat',.72,COAT);
    if(!closed)lapels('#f2f0ea','#918d84')}
  else if(DRAPE){/* アルビテル: the lab coat is not worn, only laid over the shoulders like a cape, hanging open to the knee */
    /* the coat sits on the shoulders the way a worn coat does (laid onto the body at the top), then falls straight;
       its empty sleeves hang down at the sides, outside the arms */
    }
  else if(S.outfit==='work'){/* a stand collar all round, and cuffs */
    collar('stand',0,S.top)}

  const smooth=m=>{softNormals2(m.geometry);return m};
  g.userData.sewn=dressFront({BP,UP,W,T,add,paint,mat:bodyM2,S,loft,cloth:topCol,kind:closed?'closed':coat?'open':S.outfit,tie:coat&&!closed&&!S.turtle?S.tie:null,loose:S.looseTie,turtle:S.turtle,vest:S.vest,belt:coat&&!closed?'#1c1a19':null});
  if(DRAPE)lapels('#2b2b34','#5c5c68');
  if(S.outfit==='waist'&&!S.plainTee){/* the lab coat tied round the waist: a band at the hips, the sleeves knotted in front, the rest hanging down behind */
    const FL=[];for(let i=0;i<=8;i++)FL.push([.96+UP+i*.0175,.165*W,.118]);const bd2=hugLoft(FL,40,-P,P,COAT,.02,.03),BA=bd2.geometry.attributes.position;/* a rolled band: folds running round it, drawn towards the knot */
    for(let i=0;i<BA.count;i++){const x=BA.getX(i),y=BA.getY(i),z=BA.getZ(i),a=Math.atan2(x,z),q=Math.max(0,Math.min(1,(y-.96-UP)/.14)),pull=Math.exp(-a*a*3),o=.016*Math.sin(q*P)-.006+.0065*Math.sin(q*19+Math.sin(a*2)*1.4),l=Math.hypot(x,z)||1,yc=1.03+UP;BA.setXYZ(i,x+x/l*o,yc+(y-yc)*(1-.45*pull)-.02*pull,z+z/l*o)}bd2.geometry.computeVertexNormals();smooth(bd2);
    const limb2=(pts,r0,fl)=>{const cu=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),N=10,M=12,q=[],ix=[];for(let i=0;i<=N;i++){const u=i/N,p=cu.getPoint(u),t=cu.getTangent(u),sx=new THREE.Vector3(0,0,1).cross(t).normalize(),nz=t.clone().cross(sx).normalize(),r=r0(u);for(let j=0;j<=M;j++){const a=j/M*2*P,k=1+.1*Math.sin(a*3+u*5);const v=p.clone().addScaledVector(sx,Math.cos(a)*r*k).addScaledVector(nz,Math.sin(a)*r*fl*k);q.push(v.x,v.y,v.z)}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,b,a+1,a+1,b,b+1)}let gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(q,3));gg.setIndex(ix);gg=gg.toNonIndexed();gg.computeVertexNormals();return smooth(add(paint(gg,COAT),bodyM2))};
    for(const sd of[-1,1]){limb2([[sd*.014,1.0+UP,.158],[sd*.045,.975+UP,.17],[sd*.062,.9+UP,.158],[sd*.066+.006,.8+UP,.15]],u=>u<.12?.016+u*.1:.028+.012*u,.5);limb2([[sd*.064+.006,.812+UP,.151],[sd*.067+.006,.785+UP,.149]],()=>.0425,.52)}
    const kn=[.004,1.0+UP,.162];smooth(add(paint(new THREE.SphereGeometry(.03,12,8).scale(1.05,.95,.7).toNonIndexed(),'#dcdad0'),bodyM2,...kn));
    const BK=[];for(let i=0;i<=5;i++){const k=i/5,y=1.02+UP-k*.5;BK.push([y,(.17+k*.04)*W,.13+k*.04,0,-.01-k*.02])}g.userData.skirtSpec={rings:BK,t0:P*.62,t1:P*1.38,cols:11}}/* only behind the legs, clear of the hands */
  if(S.bag){/* クラトル: a small satchel on a strap across the body, for the records */
    const sa=T([.15*W,1.44+U,.02]),sb=T([-.17*W,1.02+U,.03]);tube(sa,[.0,1.3+U,.095],.007,.007,'#3a2a20');tube([.0,1.3+U,.095],sb,.007,.007,'#3a2a20');tube(sa,[.02,1.32+U,-.1],.007,.007,'#3a2a20');tube([.02,1.32+U,-.1],sb,.007,.007,'#3a2a20');
    const bg=new THREE.BoxGeometry(.11,.085,.04).toNonIndexed();const bm=add(paint(bg,'#4a3424'),bodyM,-.19*W,.98+U,.02,[0,.25,.1]);const fl=new THREE.BoxGeometry(.112,.04,.044).toNonIndexed();add(paint(fl,'#3a281a'),bodyM,-.19*W,1.005+U,.024,[0,.25,.1]);g.userData.bagMesh=bm}
  if(S.keys){/* and a ring of keys at the hip */const kr=new THREE.TorusGeometry(.016,.003,3,8).toNonIndexed();add(paint(kr,'#9a9488'),bodyM,.17*W,.96+U,.07,[0,1.2,0]);for(let i=0;i<4;i++){const kb=new THREE.BoxGeometry(.006,.034,.003).toNonIndexed();add(paint(kb,i%2?'#b0a890':'#8a8270'),bodyM,.17*W+(i-1.5)*.007,.935+U,.075,[0,1.2,(i-1.5)*.25])}}
  if(S.loupe){/* スクルタトル: a loupe hanging on a cord at the chest */const la=T([-.04,1.64+UP,.07]),lb=T([.04,1.64+UP,.07]),lc=T([0,1.45+UP,.12]);tube(la,lc,.003,.003,'#2a2420');tube(lb,lc,.003,.003,'#2a2420');
    const lg=new THREE.TorusGeometry(.016,.004,4,10).toNonIndexed();add(paint(lg,'#a08850'),bodyM,lc[0],lc[1]-.018,lc[2]+.006);const gl=new THREE.CircleGeometry(.014,8).toNonIndexed();add(paint(gl,'#c8dce4'),bodyM,lc[0],lc[1]-.018,lc[2]+.007)}
  if(S.board){/* 志水's clipboard, held to the chest */const bd=new THREE.Mesh(paint(new THREE.BoxGeometry(.16,.21,.012).toNonIndexed(),'#8a6a44'),bodyM);bd.position.set(-.04,1.3+U,.155);bd.rotation.set(-.1,.15,.1);g.add(bd);
    const pp=new THREE.Mesh(paint(new THREE.BoxGeometry(.14,.17,.004).toNonIndexed(),'#ecebe4'),bodyM);pp.position.set(-.038,1.295+U,.162);pp.rotation.copy(bd.rotation);g.add(pp);g.userData.boardMesh=bd;g.userData.paperMesh=pp}
  if(S.idcard){/* 早瀬's ID card on a lanyard */const la=[-.043,1.6+UP,.082],lb=[.043,1.6+UP,.082],lc=[0,1.42+UP,.13];tube(la,lc,.003,.003,'#2a4a8a');tube(lb,lc,.003,.003,'#2a4a8a');
    add(paint(new THREE.BoxGeometry(.05,.07,.004).toNonIndexed(),'#ecebe4'),bodyM,lc[0],lc[1]-.04,lc[2]+.004);add(paint(new THREE.BoxGeometry(.018,.022,.005).toNonIndexed(),'#7a8aa0'),bodyM,lc[0]-.01,lc[1]-.03,lc[2]+.006)}
  if(S.gloves){/* 槙野: work gloves tucked in the belt */for(const k of[0,1])add(paint(new THREE.BoxGeometry(.04,.08,.012).toNonIndexed(),k?'#c8b878':'#b8a868'),bodyM,.15+k*.012,.94+UP,.1-k*.01,[0,.6,.15+k*.2])}
  if(S.outfit==='shirt')collar('open',.2,S.top);/* a shirt collar */
  if(S.outfit==='waist')collar('crew',0,S.top);/* a T-shirt's ribbed neck */if(S.turtle)collar('roll',0,S.shirt);else if(coat||DRAPE){const loose=!S.tie||S.looseTie;collar(loose?'open':'shirt',loose?.26:.07,S.tie?'#f0f0ec':S.shirt);if(S.tie)add(paint(tieKnot(BP,(S.looseTie?1.54:1.556)+UP,T),S.tie),bodyM2)}/* 志水's turtleneck */
  /* the head: the same anime head as 羽野, its own face */
  /* the face shape, fitted to the user's front-view reference: a long, narrow V from the cheeks to a low pointed chin.
     Each person varies only a little around it, so they all stay in the user's style */
  const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),hd=S.head||{},HEADP={key:'staffHead_'+id,prof:1,H:hd.H,lower:.88,noseUp:.035,pjaw:cl(hd.jaw||1,.95,1.06),pcheek:cl(hd.cheek||1,.97,1.04),cheek:1};
  /* the face is painted at twice the old resolution (drawn in half pixels) so the eye can be the long, narrow almond of the
     reference rough. Positions are worked out from the head's own UV mapping, so on the model they land where the rough has them:
     eyes on the t=.55 line, inner corners a third of an eye apart, brows just above and slanting, nose tip at .74, mouth at .84 */
  const face=can(256,128,(x,W2,H2)=>{x.scale(2,2);const w=128,h=64;x.fillStyle=SKIN;x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(150,100,80,${(.012+rn()*.025).toFixed(3)})`;x.fillRect(rn()*w|0,rn()*h|0,1,1)}
    const cx=w*.25,px=(a,b,c,d,col)=>{x.fillStyle=col;x.fillRect(a,b,c,d)};if(GFX())browShade(x,cx,/slick|buzz|blond/.test(S.hair)?24:S.hair==='soft'?30:35,id.length%2?1:-1);
    const LASH='#16100e',WH='#e6dfd6',EY=32+((S.eyeY??31)-31),C=new THREE.Color(S.eye),hex=c=>'#'+c.getHexString(),
      irisTop=hex(C.clone().multiplyScalar(.4)),irisMid=hex(C),irisLow=hex(C.clone().lerp(new THREE.Color('#fff'),.3));
    /* proportions from the user's own drawings: a big eye, about two thirds as tall as it is wide, the iris a tall oval that fills
       almost the whole height and nearly half the width, white showing either side; the eyes sit close (less than an eye apart) */
    const ST={round:{open:5.5,out:0,iw:6.5},sharp:{open:4,out:-1,iw:5.5},heavy:{open:4,out:0,iw:5.5,lid:1},tired:{open:4.5,out:1,iw:6,lid:1},calm:{open:4.5,out:1,iw:6.5},
      sanpaku:{open:4.5,out:-1,iw:4.5,high:1},cold:{open:4,out:-1,iw:5.5,lid:1},stern:{open:4,out:0,iw:5},bright:{open:5.5,out:-1,iw:6.5},gentle:{open:4,out:1,iw:6,smile:1}}[S.eyes]||{open:4.5,out:0,iw:6};
    /* a polyline of half-pixel squares */
    const line=(pts,col,th=.5)=>{x.fillStyle=col;for(let i=0;i<pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1],n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2)||1;for(let k=0;k<=n;k++){const X=x0+(x1-x0)*k/n,Y=y0+(y1-y0)*k/n;x.fillRect(Math.round(X*2)/2,Math.round(Y*2)/2,.5,th)}}};
    for(const sd of[-1,1]){const P=(c,r)=>[cx+sd*c,r],IN=3.5,OUT=15.2,MID=8.5,op=ST.open*.9,top=EY-op*.55,bot=EY+op*.45;
      const lid=c=>{const f=(c-IN)/(OUT-IN);return top+(EY-.8-top)*Math.pow(Math.abs(f-.45)/.55,3.4)};/* the upper lid: a high arch, highest just inside the middle */
      const low=c=>{const f=(c-IN)/(OUT-IN);return bot-(bot-EY-.3)*Math.pow(Math.abs(f-.45)/.55,2.4)};/* the lower edge: a shallow curve */
      if(ST.smile){line([P(IN,EY),P(MID,EY-1.2),P(OUT,EY),P(OUT+1,EY+.6)],LASH,1);continue}
      for(let c=IN+.5;c<OUT;c+=.5){const y0=lid(c),y1=low(c);if(y1>y0)px(cx+sd*c-(sd<0?.5:0),y0,.5,y1-y0,WH)}/* white */
      /* iris: a tall oval, dark in its upper half, cut by the lid */
      const iw=ST.iw,ih=op*1.15,ic=EY+.2;/* big enough that the lid always cuts its top: no ring of white over it */for(let c=-iw/2;c<iw/2;c+=.5){const cc=MID+c+.25,e=Math.sqrt(Math.max(0,1-Math.pow((c+.25)/(iw/2),2))),y0=Math.max(lid(cc),ic-ih/2*e),y1=Math.min(low(cc),ic+ih/2*e);if(y1<=y0)continue;const X=cx+sd*cc-.25;
        px(X,y0,.5,y1-y0,irisMid);px(X,y0,.5,(y1-y0)*.55,irisTop);if(y1-y0>2)px(X,y1-1,.5,1,irisLow)}
      if(ST.high)px(cx+sd*MID-1.5,bot-.5,3,.5,WH);
      if(S.pupil==='slit')px(cx+sd*MID-.25,ic-ih*.38,.5,ih*.7,'#0a0606');else px(cx+sd*MID-.5,ic-ih*.22,1,ih*.42,hex(C.clone().multiplyScalar(.2)));/* pupil: an upright oval */
      if(S.shine){px(cx+sd*(MID-1.2)-.25,ic-ih*.3,.5,1,'rgba(255,255,255,.8)');px(cx+sd*(MID+1.2)-.25,ic+ih*.15,.5,.5,'rgba(255,255,255,.35)')}
      /* the lash: thick, running out past the outer corner and flicking */
      const lp=[];for(let c=IN;c<=OUT+.01;c+=1.15)lp.push(P(c,lid(c)-.5));lp.push(P(OUT+1.2,lid(OUT)+(ST.out>0?.9:ST.out<0?-.6:.3)));
      line(lp,LASH,1.5);line(lp.slice(Math.floor(lp.length*.55)).map(([a,b])=>[a,b-.5]),LASH,.5);/* thicker toward the outer end */
      for(const [c,dy,len] of[[OUT-1.6,-1.5,2],[OUT-.2,-1.2,2.9],[OUT+.5,.2,3.1]])line([P(c,lid(Math.min(c,OUT))-.6),P(c+len*.8,lid(Math.min(c,OUT))-.6+dy)],LASH,.5);/* a few lashes standing out at the outer corner */line([P(IN-.5,EY-.2),P(IN,lid(IN))],LASH,.5);
      if(ST.lid)line(lp.slice(0,-1).map(([a,b])=>[a,b+1]),'rgba(30,20,18,.45)',.5);
      line([P(OUT-4.5,low(OUT-4.5)+.3),P(OUT-.3,low(OUT-.3)-.2)],'rgba(40,28,26,.6)',.5);px(cx+sd*(OUT-2.2)-.25,low(OUT-2.2)+.5,.5,.5,'rgba(40,28,26,.45)');/* lower lashes at the outer corner *//* a short lower line at the outer corner only */
      if(S.brow!==false)line([P(IN-.5,top-2.4),P(9,top-3.3),P(14,top-4.6)],'rgba(40,28,24,.55)',.5)}/* brow: close above the eye, rising outward */
    line([[cx+.2,37.4],[cx+1,38.7]],'rgba(92,56,48,.7)',.5);/* nose: closer under the eyes *//* nose: a soft shade down one side, a dot at the tip */
    if(S.smile){line([[cx-2.5,45],[cx-1.5,45.8],[cx+1.5,45.8],[cx+2.5,45]],'rgba(110,60,56,.75)',.5)}
    else{line([[cx-2,45.8],[cx+2,45.8]],'rgba(110,60,56,.65)',.5)}/* mouth: a long thin line, the lower lip only a hint */
    if(S.glasses===1)for(const sd of[-1,1]){const ex=cx+sd*10;x.strokeStyle='#2a2a2e';x.lineWidth=.5;x.strokeRect(ex-6.5,27.5,13,9);line([[cx-3.5,31],[cx+3.5,31]],'#2a2a2e',.5);line([[cx+sd*16.5,31],[cx+sd*19,30.5]],'#2a2a2e',.5)}
    if(S.mask){px(cx-12,37,24,15,'#e6eaec');for(const r of[41,45,49])px(cx-11,r,22,1,'rgba(120,130,140,.35)');px(cx-12,37,24,1,'#c8ced2');px(cx-14,38,2,1,'#d0d4d6');px(cx+12,38,2,1,'#d0d4d6');
      px(cx-20,36,6,1,'#d0d4d6');px(cx+14,36,6,1,'#d0d4d6')}/* a surgical mask: pleats, and the loops going back to the ears */});
  face.wrapS=THREE.RepeatWrapping;
  const hp=T([0,2.07+(U-.443),.022]),head=new THREE.Group();head.scale.setScalar(1.17);/* nearer eight heads tall than nine */head.position.set(hp[0],hp[1]+.02+(HK?-.02:0),hp[2]+(HK?.03:0));if(HK)head.rotation.x=.22;/* the head hangs forward */g.add(head);
  const hm=new THREE.Mesh(headGeo(HEADP),mk(new THREE.MeshLambertMaterial({map:face})));head.add(hm);
  if(S.mask){/* the mask stands a little off the face: a curved plate over nose and mouth */
    const mg=new THREE.SphereGeometry(.104,10,6,P*.3,P*.4,P*.55,P*.33).toNonIndexed();mg.computeVertexNormals();const mm=new THREE.Mesh(paint(mg,'#e8ecee'),bodyM2);mm.scale.set(.86,1,1.06);mm.position.set(0,.004,.0);head.add(mm)}
  if(S.glasses){/* frames in front of the eyes: 須藤's round and heavy, 桐原's narrow and fine */const th=S.glasses==='thin',fm=paint(new THREE.TorusGeometry(.017,th?.0016:.0025,3,th?4:8).toNonIndexed(),th?'#4a4c58':'#2a2a2e');for(const sd of[-1,1]){const r=new THREE.Mesh(fm,bodyM);r.position.set(sd*.04,th?.002:.0,th?.108:.104);if(th){r.rotation.z=P/4;r.scale.set(1.35,.5,1)}else r.scale.set(1.15,.85,1);head.add(r)}
    const br=new THREE.Mesh(paint(new THREE.BoxGeometry(.03,.004,.004).toNonIndexed(),'#2a2a2e'),bodyM);br.position.set(0,.004,.106);head.add(br)}
  if(S.monocle){/* アルビテル: a monocle over one eye, its chain hanging to the lapel */const mr=new THREE.Mesh(paint(new THREE.TorusGeometry(.02,.0028,3,10).toNonIndexed(),'#b8a060'),bodyM);mr.position.set(.042,.001,.106);head.add(mr);
    const ml=new THREE.Mesh(paint(new THREE.CircleGeometry(.018,10).toNonIndexed(),'#dfe8ec'),mk(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.35})));ml.position.set(.042,.001,.107);head.add(ml);
    const cg=new THREE.CylinderGeometry(.0015,.0015,.16,3).toNonIndexed();const ch=new THREE.Mesh(paint(cg,'#b8a060'),bodyM);ch.scale.y=.5;ch.position.set(.054,-.035,.1);ch.rotation.set(.2,0,.25);head.add(ch)}
  if(S.hat){/* マギステル: a soft felt hat with a band */const hg2=new THREE.Group();hg2.position.set(0,.106,-.008);/* sits on top of the hair, not inside it */hg2.rotation.x=-.08;head.add(hg2);
    const cr=new THREE.CylinderGeometry(.088,.104,.075,10).toNonIndexed();const crm=new THREE.Mesh(paint(cr,S.hat),bodyM);crm.position.y=.04;hg2.add(crm);
    const tp=new THREE.SphereGeometry(.088,10,4,0,P*2,0,P*.25).toNonIndexed();const tpm=new THREE.Mesh(paint(tp,S.hat),bodyM);tpm.position.y=.041;tpm.scale.y=.6;hg2.add(tpm);
    const br=new THREE.CylinderGeometry(.15,.15,.008,14).toNonIndexed();const brm=new THREE.Mesh(paint(br,'#332e2a'),bodyM2);brm.position.y=.004;hg2.add(brm);
    const bd=new THREE.CylinderGeometry(.106,.106,.018,10,1,true).toNonIndexed();const bdm=new THREE.Mesh(paint(bd,'#5a2a26'),bodyM2);bdm.position.y=.016;hg2.add(bdm)}
  for(const sd of[-1,1]){const eg=new THREE.SphereGeometry(.024,5,4).toNonIndexed();eg.computeVertexNormals();const e=new THREE.Mesh(paint(eg,SKIN),bodyM);e.position.set(sd*.066,-.02,-.03);e.scale.set(.34,1.3,.78);e.rotation.set(-.22,-sd*.4,0);/* behind the middle of the head, from the eye down to the nose, leaning back */head.add(e)}/* ears, seen where the hair is short */
  /* hair, modelled the way character hair is: a base shell to the hairline, big flat clumps over it following the growth
     direction from the parting or crown, and a few small strands breaking away (hairKit in sdfbody.js) */
  {const HK2=hairMake({style:S.hair,color:S.hc,seed:id.length*13+id.charCodeAt(1),H:(S.head||{}).H,cheek:(S.head||{}).cheek,warm:/8a5a38|7a4e34|6e4a30|d8b45a/.test(S.hc)}),hg=HK2.geo,acc=HK2.acc;hairOffBody(hg,head,BP);
    {const hm2=new THREE.Mesh(hg,mk(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));hm2.userData.hair=1;head.add(hm2)}
    for(const a of acc){if(a[0]==='ring'){const m=new THREE.Mesh(paint(new THREE.TorusGeometry(a[2],.006,4,10).toNonIndexed(),a[3]),bodyM);m.position.set(...a[1]);m.rotation.x=P/2;head.add(m)}
      else if(a[0]==='band')head.add(new THREE.Mesh(HK2.band(.72,.52,.033,'#b8622c'),bodyM2));
      else if(a[0]==='pencil'){const m=new THREE.Mesh(paint(new THREE.CylinderGeometry(.006,.006,.17,6).toNonIndexed(),'#d8b030'),bodyM);m.position.set(...a[1]);m.rotation.set(.3,0,1.1);head.add(m);const t=new THREE.Mesh(paint(new THREE.ConeGeometry(.006,.02,6).toNonIndexed(),'#3a3028'),bodyM);t.position.set(a[1][0]+.083,a[1][1]-.04,a[1][2]+.012);t.rotation.set(.3,0,1.1-P);head.add(t)}}
    if(S.pin){const pn=new THREE.Mesh(paint(new THREE.BoxGeometry(.006,.01,.05).toNonIndexed(),S.pin),bodyM);pn.position.set(.094,.055,.035);pn.rotation.set(.5,0,.2);head.add(pn);const pd=new THREE.Mesh(paint(new THREE.SphereGeometry(.009,5,4).toNonIndexed(),'#a03838'),bodyM);pd.position.set(.096,.062,.06);head.add(pd)}}/* スクルタトル's hair pin, with a small red bead */
  g.scale.setScalar(.795*S.cm/176*2.215/(2.215+(U-.443)));/* same height in cm whatever the leg length */
  /* clean edges: cuffs where each sleeve ends, a belt where a shirt meets the trousers */
  {const cuffAt=S.outfit==='waist'?[.56]:(S.outfit==='shirt'||S.roll)?[1.2]:[1.93],cuffCol=S.outfit==='waist'?S.top:S.outfit==='shirt'?S.top:coat?'#ecebe4':S.outfit==='suit'?'#ecebe6':S.top;
    armCuffs(g,{U,W:S.w,sh:S.sh,T,arm:.007+(S.arm||0),at:cuffAt,color:(S.roll?'#e6e4dc':cuffCol),th:(S.roll||S.outfit==='shirt'||S.outfit==='waist')?.013:.008,paint,mat:bodyM});
    if(S.outfit==='shirt'||S.outfit==='work'){softNormals2(hugLoft([[.968+UP,.16*W,.11],[1.002+UP,.155*W,.108]],32,-P,P,S.outfit==='work'?'#26282a':'#1c1b1c',.004,.012).geometry);const p=frontAt(BP,0,.985+UP,.012);add(paint(new THREE.BoxGeometry(.038,.03,.006).toNonIndexed(),'#b0ac9c'),bodyM2,...p);add(paint(new THREE.BoxGeometry(.024,.017,.008).toNonIndexed(),'#1c1b1c'),bodyM2,...p)}}
  const SD=STANCE[id]||(id.startsWith('bg')?[id.length%2?'L':'R',.08,{even:1,tilt:(id.charCodeAt(id.length-1)%3)*.6}]:null),st=SD?stance(...SD):{rest:{},pos:{}},REST={};for(const src of[st.rest,POSES[S.pose]||{}])for(const [k,v] of Object.entries(src)){const r=REST[k]||[0,0,0];REST[k]=[r[0]+v[0],r[1]+v[1],r[2]+v[2]]}
  for(const sd of['L','R']){const f=REST['fore'+sd]||[0,0,0];if(f[0]>-.12)f[0]=-.12;REST['fore'+sd]=f}/* elbows never locked straight */
  const RPOS=st.pos;
  g.userData.head=head;g.userData.face=hm;g.userData.tick=()=>{};g.userData.name=S.name;g.userData.REST=REST;const sm=rigFigure(g,bodyMesh,{U,W:S.w,T,prims:BP,rest:REST,restPos:RPOS,SH:S.sh,shoes:'#1b1714',attach:[g.userData.drape&&[g.userData.drape,'chest'],...(g.userData.sewn||[]),...(g.userData.sleeves||[]).map(m=>[m,'chest']),g.userData.bagMesh&&[g.userData.bagMesh,'hips']].filter(Boolean)});
  g.userData.grip={strap:{R:'hold'},loupe:{R:'pinch'},wave0:{R:'open'},hip:{R:'flat'}}[S.pose];
  if(S.pose==='clasp'){/* 桐原: the right hand laid over the back of the left, low in front */const y=1.0+U;g.userData.grip={L:'flat',R:'flat'};REST.still=1;aimArm(g,REST,'L',[-.088,y+.02,.168],[.72,-.69,.02],[0,0,-1],[-1,-.2,-.5]);aimArm(g,REST,'R',[.088,y+.035,.216],[-.72,-.69,.0],[0,0,-1],[1,-.2,-.5])}
  if(S.pose==='behind'){/* マギステル: the same behind the back, palms turned out */const y=1.0+U;g.userData.grip={L:'flat',R:'flat'};REST.still=1;aimArm(g,REST,'L',[-.088,y+.03,-.185],[.75,-.66,0],[0,0,-1],[-1,0,-.4]);aimArm(g,REST,'R',[.088,y+.03,-.235],[-.75,-.66,0],[0,0,-1],[1,0,-.4])}
  if(g.userData.boardMesh){/* the clipboard lies on the left hand: palm and fingers flat behind it, the thumb hooked over the edge onto the paper, tilted to be read */
    const B=g.userData.bones,bd=g.userData.boardMesh,pp=g.userData.paperMesh;g.userData.grip={L:'board'};REST.still=1;
    aimArm(g,REST,'L',[-.135,1.2+U,.225],[.84,.02,.54],[.28,.8,-.42],[-1,-.6,-.3]);g.updateMatrixWorld(true);
    const grp=new THREE.Group();for(const m of[bd,pp]){m.parent.remove(m);m.rotation.set(0,0,0);grp.add(m)}bd.position.set(0,0,0);pp.position.set(0,-.005,.008);
    /* board's width along the fingers, its height along the thumb side, the paper away from the palm */grp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0)));grp.position.set(.029,-.137,.03);B.handL.add(grp)}
  if(g.userData.skirtSpec)skirtCloth(g,Object.assign({color:COAT,map:weave,mk,hipR:.13*S.w,legR:1+(S.leg||0)*5,prims:BP,T},g.userData.skirtSpec,g.userData.skirtSpec.coat?{pin:3,cols:21,rings:coatRows(g.userData.skirtSpec.rings,1.27+UP)}:{pin:2,rings:(R=>[[R[0][0]+.07,R[0][1]*.82,R[0][2]*.78,R[0][3]||0,R[0][4]||0],...R])(g.userData.skirtSpec.rings)}));/* coat tails as cloth */
  if(DRAPE)drapeCloth(g,{prims:BP,U,W,COAT,paint,bodyM2,bodyM,mk});
  return g}

/* ═════ a coat laid over the shoulders, as real cloth ═════
   アルビテル's lab coat is not worn but hung on the shoulders. It is simulated: a grid of points joined by fixed lengths,
   the top rows held on the shoulders (they ride the chest bone), the rest pulled down by its own weight and pushed off the
   body and arms, so it drapes, swings when the body moves, and the empty sleeves dangle. */
function drapeCloth(g,o){const {U,W,COAT}=o,P=Math.PI,B=g.userData.bones;g.updateMatrixWorld(true);
  const inv=new THREE.Matrix4(),tmp=new THREE.Vector3(),local=b=>{inv.copy(g.matrixWorld).invert();return new THREE.Matrix4().multiplyMatrices(inv,b.matrixWorld)};
  const COLS=25,ROWS=11,PIN=3,t0=.42,t1=2*P-.42,pts=[],prev=[],pinL=[];
  for(let r=0;r<ROWS;r++){const k=r/(ROWS-1),y=1.53+U-k*(1.53-.5),w=(k<.2?.1+k/.2*.165:.265+(k-.2)*.03)*W,d=k<.2?.08+k/.2*.085:.165+(k-.2)*.02,dz=-.01-k*.025;
    for(let c=0;c<COLS;c++){const th=t0+(t1-t0)*c/(COLS-1);pts.push(new THREE.Vector3(Math.sin(th)*w,y,Math.cos(th)*d+dz))}}
  /* lay the held rows onto the shoulders */
  const BPs=o.prims||bodyPrims({coat:1,lift:U,w:W,neck:.1,male:.5,arm:.007});for(let i=0;i<PIN*COLS;i++){const q=pts[i];for(let it=0;it<6;it++){const p=[q.x,q.y,q.z],dd=sdBody(BPs,p);if(dd>.018&&dd<.03)break;const e=.004,gx=sdBody(BPs,[p[0]+e,p[1],p[2]])-dd,gy=sdBody(BPs,[p[0],p[1]+e,p[2]])-dd,gz=sdBody(BPs,[p[0],p[1],p[2]+e])-dd,gl=Math.hypot(gx,gy,gz)||1,m=.024-dd;q.x+=gx/gl*m;q.y+=gy/gl*m;q.z+=gz/gl*m}}
  /* the shoulders, back and seat are taken in under it, so nothing dark comes through the white */
  if(g.userData.skin){const A=g.userData.skin.geometry.attributes.position,e=.012;for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i);if(y<.7||y>1.5+U)continue;const a=Math.abs(Math.atan2(x,z));if(a<.75)continue;const k=Math.min(1,(a-.75)/.35)*Math.min(1,(1.5+U-y)/.05)*Math.min(1,(y-.7)/.3),q=[0,1,2].map(j=>{const p=[x,y,z],m=[x,y,z];p[j]+=e;m[j]-=e;return sdBody(BPs,p)-sdBody(BPs,m)}),l=Math.hypot(...q)||1;A.setXYZ(i,x-q[0]/l*.024*k,y-q[1]/l*.024*k,z-q[2]/l*.024*k)}A.needsUpdate=true}
  const chest0=local(B.chest),ci=new THREE.Matrix4().copy(chest0).invert();for(let i=0;i<PIN*COLS;i++)pinL.push(pts[i].clone().applyMatrix4(ci));
  pts.forEach(p=>prev.push(p.clone()));
  /* fixed lengths: along each ring, down each column, and across the diagonals so it does not shear flat */
  const cons=[],L=(a,b)=>cons.push([a,b,pts[a].distanceTo(pts[b])]),I=(r,c)=>r*COLS+c;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(c<COLS-1)L(I(r,c),I(r,c+1));if(r<ROWS-1){L(I(r,c),I(r+1,c));if(c<COLS-1){L(I(r,c),I(r+1,c+1));L(I(r,c+1),I(r+1,c))}}}
  /* the empty sleeves: short chains hanging from the shoulder edges */
  const sleeves=[];for(const sd of[-1,1]){let best=0,bd=1e9;for(let c=0;c<COLS;c++){const q=pts[I(PIN-1,c)];const v=Math.abs(Math.atan2(q.x,q.z)-sd*P/2);if(v<bd){bd=v;best=c}}
    const root=I(PIN-1,best),ch=[root];for(let j=1;j<=3;j++){const q=pts[root].clone();q.y-=j*.15;q.x+=sd*.012*j;pts.push(q);prev.push(q.clone());const id=pts.length-1;cons.push([ch[ch.length-1],id,.15]);ch.push(id)}sleeves.push(ch)}
  /* the body it rests on: capsules along the bones, refreshed every step */
  const caps=[['hips','neck',.128],['armL','foreL',.078],['armR','foreR',.078],['foreL','handL',.066],['foreR','handR',.066],['thighL','shinL',.1],['thighR','shinR',.1],['shinL','footL',.08],['shinR','footR',.08],['armL','armR',.075]];
  const jp=n=>new THREE.Vector3().setFromMatrixPosition(local(B[n]));
  /* the mesh: rebuilt from the points each frame, flat faces like everything else */
  const tris=[];for(let r=0;r<ROWS-1;r++)for(let c=0;c<COLS-1;c++){const a=I(r,c),b=I(r,c+1),d=I(r+1,c),e=I(r+1,c+1);tris.push(a,d,e,a,e,b)}
  const pos=new Float32Array(tris.length*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const col=new Float32Array(tris.length*3),uv=new Float32Array(tris.length*2),cc=new THREE.Color(COAT).convertSRGBToLinear();
  for(let i=0;i<tris.length;i++){col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b;const q=pts[tris[i]];uv[i*2]=(Math.atan2(q.x,q.z)/P+1)*2;uv[i*2+1]=q.y*3}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const mesh=new THREE.Mesh(geo,o.bodyM2);mesh.frustumCulled=false;g.add(mesh);
  /* each empty sleeve is one continuous tube along its chain (no gaps between pieces), closed at the cuff */
  const NS=12,FN=10,sleeveGeo=sleeves.map(ch=>{const n=FN,g2=new THREE.BufferGeometry(),pa=new Float32Array((n-1)*NS*6*3+NS*3*3);g2.setAttribute('position',new THREE.BufferAttribute(pa,3));
      const ca=new Float32Array(pa.length),c0=new THREE.Color(COAT).convertSRGBToLinear(),c1=new THREE.Color('#d8d6ce').convertSRGBToLinear();for(let v=0;v<pa.length/3;v++){const cc=v>=(n-2)*NS*6?c1:c0;ca[v*3]=cc.r;ca[v*3+1]=cc.g;ca[v*3+2]=cc.b}
      g2.setAttribute('color',new THREE.BufferAttribute(ca,3));g2.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(pa.length/3*2),2));const m=new THREE.Mesh(g2,o.bodyM2);m.frustumCulled=false;g.add(m);return [ch,g2]});
  const ringAt=(C,k,r)=>{const A=C[Math.max(0,k-1)],B=C[Math.min(C.length-1,k+1)],T=tmp.copy(B).sub(A).normalize().clone(),S=new THREE.Vector3(0,0,1).cross(T).normalize(),N=T.clone().cross(S).normalize(),c=C[k],out=[];
    for(let j=0;j<NS;j++){const a=j/NS*Math.PI*2;out.push(c.clone().addScaledVector(S,Math.cos(a)*r*.55).addScaledVector(N,Math.sin(a)*r))}return out};
  const up=new THREE.Vector3(0,1,0);
  const draw=()=>{for(let i=0;i<tris.length;i++){const q=pts[tris[i]];pos[i*3]=q.x;pos[i*3+1]=q.y;pos[i*3+2]=q.z}geo.attributes.position.needsUpdate=true;clothLight(geo,tris,pts);
    for(const [ch,g2] of sleeveGeo){const pa=g2.attributes.position.array;let q=0;const put=v=>{pa[q++]=v.x;pa[q++]=v.y;pa[q++]=v.z};const C=new THREE.CatmullRomCurve3(ch.map(i=>pts[i])).getPoints(FN-1),R=C.map((_,k)=>ringAt(C,k,k===0?.012:k===1?.036:k===2?.048:.052-.0008*k));/* narrow at the top so it tucks under the coat at the shoulder */
      for(let k=0;k<FN-1;k++)for(let jj=0;jj<NS;jj++){const a=R[k][jj],b=R[k][(jj+1)%NS],c=R[k+1][jj],d=R[k+1][(jj+1)%NS];put(a);put(c);put(d);put(a);put(d);put(b)}
      const L=R[FN-1],cen=C[FN-1];for(let jj=0;jj<NS;jj++){put(L[jj]);put(cen);put(L[(jj+1)%NS])}g2.attributes.position.needsUpdate=true;g2.computeVertexNormals();softNormals2(g2)}};
  const step=dt=>{g.updateMatrixWorld(true);const cm=local(B.chest);for(let i=0;i<pinL.length;i++)pts[i].copy(pinL[i]).applyMatrix4(cm);
    const cp=caps.map(([a,b,r])=>[jp(a),jp(b),r+.016]);const gy=-5.5*dt*dt;
    for(let i=pinL.length;i<pts.length;i++){const q=pts[i],pv=prev[i],vx=(q.x-pv.x)*.97,vy=(q.y-pv.y)*.97,vz=(q.z-pv.z)*.97;pv.copy(q);q.x+=vx;q.y+=vy+gy;q.z+=vz}
    for(let it=0;it<5;it++){for(const [a,b,l] of cons){const A=pts[a],Bq=pts[b];tmp.subVectors(Bq,A);const d=tmp.length()||1e-6,diff=(d-l)/d;const pa=a<pinL.length,pb=b<pinL.length;if(pa&&pb)continue;
        if(pa)Bq.addScaledVector(tmp,-diff);else if(pb)A.addScaledVector(tmp,diff);else{A.addScaledVector(tmp,diff*.5);Bq.addScaledVector(tmp,-diff*.5)}}
      for(let i=pinL.length;i<pts.length;i++){const q=pts[i];for(const [A,Bc,r] of cp){tmp.subVectors(Bc,A);const l2=tmp.lengthSq();let h=((q.x-A.x)*tmp.x+(q.y-A.y)*tmp.y+(q.z-A.z)*tmp.z)/l2;h=h<0?0:h>1?1:h;const cx=A.x+tmp.x*h,cy=A.y+tmp.y*h,cz=A.z+tmp.z*h,dx=q.x-cx,dy=q.y-cy,dz=q.z-cz,dd=Math.hypot(dx,dy,dz);if(dd<r&&dd>1e-6){const k=(r-dd)/dd;q.x+=dx*k;q.y+=dy*k;q.z+=dz*k}}}}};
  for(let i=0;i<180;i++)step(1/60);/* let it settle before it is first seen */draw();
  let last=null;const old=g.userData.tick;g.userData.tick=t=>{old&&old(t);if(last===null)last=t;let dt=Math.min(.1,Math.max(0,t-last));last=t;while(dt>1e-4){const h=Math.min(dt,1/60);step(h);dt-=h}draw()};
  g.userData.cloth=mesh}

/* ═════ the people in the background ═════
   Staff who are only ever seen in passing: each one drawn from a seed, so the same seed gives the same person. They are kept plain on purpose — the same short dark hair,
   white coat or work clothes, arms at the sides — so that no one in the background can be mistaken for a named character;
   only build, height, skin, hair shade and small details vary. Their faces are hidden by the static in the game like everyone else's. */
function bgStaffMesh(seed){let s=(seed*9301+49297)%233280||1;const r=()=>(s=(s*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(r()*a.length)%a.length];
  const id='bg'+seed;if(!STAFF[id]){
    const outfit=pick(['coat','coat','coat','coat','work','shirt']),hc=pick(['#17161a','#1c1a1a','#221d1a','#2a2420','#2e2a2a','#33281f']);/* plain dark hair only */
    STAFF[id]={lift:.42+r()*.07,sh:.92+r()*.14,head:{jaw:.9+r()*.25,lower:.95+r()*.12,cheek:.95+r()*.1},pose:pick(['straight','straight','straight','hang']),name:'職員',eyes:pick(['round','sharp','heavy','tired','calm','stern','gentle']),
      cm:Math.round(160+r()*24),w:.9+r()*.25,outfit,coatLen:.85+r()*.3,shirt:pick(['#e8e8ec','#3a3d46','#5a5850','#d8d6cc','#2e3440']),tie:r()<.4?pick(['#5a2a2e','#1f2a4a','#2e3a2a','#3a3a3a']):null,
      top:pick(['#5d6670','#4a5058','#3b3f3a','#45404e','#5a564c']),pants:pick(['#26272c','#33322e','#2c2e30','#3a3630','#22242c']),hair:'plain',hc,
      eye:pick(['#2a2422','#3a2c22','#2a3050','#2e2620']),skin:pick(['#e8d2bf','#e4d0c0','#d9b89c','#ead6c6','#e6cbb4']),glasses:r()<.15?'thin':0,plain:1}}
  return staffMesh(id)}
