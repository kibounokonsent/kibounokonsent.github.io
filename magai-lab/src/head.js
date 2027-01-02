/* ═════ the head, second making ═════
   The front outline is still the one traced from the reference rough (half width per height, crown 0 to chin 1), and the face paint still
   lands where it did. What is new is the relief under it: a forehead that rolls back, the dip at the eyes, a bridge and a small
   tip to the nose, cheekbones, lips, a chin that stands forward, and a jaw that runs from under the ear to it. Shaded round. */
headGeo=function(o={}){const key=o.key;if(key&&SDB[key])return SDB[key];const H=o.H||.235,LO=o.lower||1,Y=t=>(.55-t)*H*(t>.55?LO:1);
  const curve=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const p1=L[i],p2=L[i+1],p0=L[i-1]||p1,p3=L[i+2]||p2,h=p2[0]-p1[0],f=Math.max(0,Math.min(1,(t-p1[0])/h)),m1=(p2[1]-p0[1])/((p2[0]-p0[0])||1)*h,m2=(p3[1]-p1[1])/((p3[0]-p1[0])||1)*h,a=f*f,b=a*f;return(2*b-3*a+1)*p1[1]+(b-2*a+f)*m1+(-2*b+3*a)*p2[1]+(b-a)*m2};
  const W=[[0,.02],[.03,.14],[.09,.232],[.18,.288],[.27,.312],[.36,.314],[.45,.302],[.55,.284],[.65,.272],[.72,.26],[.767,.244],[.8,.231],[.833,.212],[.86,.19],[.887,.164],[.913,.137],[.94,.108],[.967,.076],[.988,.046],[1,.02]];
  /* the profile, measured off the side-view sheet: brow .40 in front of the centre, a small raised nose tip, then the mouth and chin falling
     back so that nose tip, lips and chin lie just behind one slanting line */
  const F=[[0,.03],[.03,.15],[.09,.262],[.18,.345],[.27,.386],[.36,.404],[.44,.403],[.5,.393],[.56,.388],[.64,.386],[.72,.381],[.775,.373],[.815,.375],[.848,.355],[.88,.361],[.92,.338],[.965,.336],[1,.28]];
  const Bk=[[0,.03],[.03,.17],[.09,.28],[.18,.36],[.27,.408],[.36,.432],[.45,.434],[.53,.42],[.6,.39],[.67,.335],[.73,.24],[.78,.14],[.83,.02],[.88,-.09],[.93,-.18],[.97,-.25],[1,-.29]];/* how far the back reaches behind the centre; past the jaw corner it comes forward to the chin */
  const M=[[0,0],[.6,0],[.7,.01],[.78,.05],[.86,.13],[.93,.21],[1,.3]];/* where each slice is widest */
  const PJ=(o.prof?o.pjaw||1:.96+.1*((o.jaw||1)-.9)),PC=(o.prof?o.pcheek||1:1.03),NU=o.noseUp||0,TS=[0,.03,.07,.12,.18,.25,.32,.39,.45,.49,.52,.55,.58,.61,.64,.668,.69,.708,.722,.738,.755,.775,.795,.815,.838,.86,.885,.91,.935,.958,.98,1],NF=26,NB=12,N=NF+NB;
  const g2=(x,s)=>Math.exp(-(x*x)/(2*s*s)),pos=[],idx=[];
  for(const t of TS){const jw=t<.74?PC:PC+(PJ-PC)*Math.min(1,(t-.74)/.12),w=curve(W,t)*jw,zf=curve(F,t),zb=-curve(Bk,t),zm=curve(M,t),y=Y(t);
    for(let k=0;k<N;k++){let x,z;if(k<=NF){const u=k/NF*2-1,s=Math.sign(u)*Math.pow(Math.abs(u),1.12),a=s*Math.PI/2,pf=t<.4?2.15:t<.8?2.55:2.25,ca=Math.cos(a),sa=Math.sin(a);x=w*Math.sign(sa)*Math.pow(Math.abs(sa),2/pf);z=zm+(zf-zm)*Math.pow(Math.max(0,ca),2/pf);
          const ax=Math.abs(x);/* sockets, cheekbones, the hollow under them, lips */z-=.017*g2(ax-.15,.06)*g2(t-.555,.035);z+=.012*g2(ax-.2,.05)*g2(t-.645,.04);
          /* the nose: a thin ridge that grows down to the tip, then turns under */const tt=.735-NU,r=t<tt?Math.pow(Math.max(0,(t-.53)/(tt-.53)),1.35):Math.pow(Math.max(0,1-(t-tt)/.06),1.3),nw=t<tt?.017+.013*Math.max(0,(t-.53)/(tt-.53)):.032;z+=.058*r*g2(ax,nw)}
        else{const a=(k-NF)/NB*Math.PI;x=w*Math.cos(a);z=zm+(zb-zm)*Math.sin(a)}
      pos.push(x*H,y,z*H)}}
  const R=TS.length;for(let i=0;i<R-1;i++)for(let k=0;k<N;k++){const a=i*N+k,b=i*N+(k+1)%N,c=a+N,d=b+N;idx.push(a,c,d,a,d,b)}
  const top=pos.length/3;pos.push(0,Y(0)+.002*H,0);const bot=top+1;pos.push(0,Y(1)-.004*H,.3*H);for(let k=0;k<N;k++){idx.push(top,k,(k+1)%N);idx.push(bot,(R-1)*N+(k+1)%N,(R-1)*N+k)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();/* the profile keeps its relief; the light on it is mostly that of a simple rounded form, as faces are painted */{const A=g.attributes.position,Q=g.attributes.normal,v=new THREE.Vector3(),n=new THREE.Vector3();for(let i=0;i<A.count;i++){const y=A.getY(i)/H;v.set(A.getX(i)/H/.42,y*.75+(y<-.2?(y+.2)*1.6:0),A.getZ(i)/H/.42).normalize();n.set(Q.getX(i),Q.getY(i),Q.getZ(i)).multiplyScalar(.17).addScaledVector(v,.83).normalize();Q.setXYZ(i,n.x,n.y,n.z)}}g=g.toNonIndexed();
  const A=g.attributes.position,uv=new Float32Array(A.count*2);for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),r=Math.hypot(x,y,z)||1;let ph=Math.atan2(z,-x);if(ph<0)ph+=2*Math.PI;uv[i*2]=ph/(2*Math.PI);uv[i*2+1]=1-Math.acos(Math.max(-1,Math.min(1,y/r)))/Math.PI}
  for(let i=0;i<A.count;i+=3){const u=[uv[i*2],uv[i*2+2],uv[i*2+4]];if(Math.max(...u)-Math.min(...u)>.5)for(let k=0;k<3;k++)if(u[k]<.5)uv[(i+k)*2]+=1}
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(key)SDB[key]=g;return g};
