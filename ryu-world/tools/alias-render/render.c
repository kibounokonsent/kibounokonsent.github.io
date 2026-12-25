// エイリアス：光と霧を計算して描く（光線を進めるやりかた）
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef struct{float x,y,z;}v3; typedef float F;
static inline v3 V(F a,F b,F c){v3 r={a,b,c};return r;}
static inline v3 add(v3 a,v3 b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static inline v3 sub(v3 a,v3 b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline v3 mul(v3 a,F k){return V(a.x*k,a.y*k,a.z*k);} static inline v3 had(v3 a,v3 b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline F dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline v3 nrm(v3 a){return mul(a,1/sqrtf(dot(a,a)+1e-20f));}
static inline v3 crs(v3 a,v3 b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline F cl(F v,F a,F b){return v<a?a:v>b?b:v;} static inline F mixf(F a,F b,F t){return a+(b-a)*t;} static inline F ss(F a,F b,F v){F t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline F h1(int x,int y,int z){unsigned n=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)z*2147483647u*3u+(unsigned)z*1274126177u;n=(n^(n>>13))*1274126177u;n^=n>>16;return (n&0xffffff)/16777216.f;}
static F ns(v3 p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);F u=p.x-x,v=p.y-y,w=p.z-z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 F a=mixf(mixf(h1(x,y,z),h1(x+1,y,z),u),mixf(h1(x,y+1,z),h1(x+1,y+1,z),u),v),b=mixf(mixf(h1(x,y,z+1),h1(x+1,y,z+1),u),mixf(h1(x,y+1,z+1),h1(x+1,y+1,z+1),u),v);return mixf(a,b,w);}
static F fbm(v3 p,int o){F s=0,a=.5;for(int i=0;i<o;i++){s+=a*ns(p);p=V(p.x*2.03f+11.3f,p.y*2.01f-7.1f,p.z*2.02f+3.7f);a*=.5f;}return s;}
static F RS=34; static int MODE=1,HERO=-1,ONLYH=0; static F HT(int i){return 27+((i*5)%12-6)*.35f;}
static v3 COL[12];
static v3 hsl(F h,F s,F l){F a=s*fminf(l,1-l);F c[3];int nn[3]={0,8,4};for(int i=0;i<3;i++){F k=fmodf(nn[i]+h*12,12);c[i]=l-a*fmaxf(-1,fminf(fminf(k-3,9-k),1));}return V(powf(c[0],2.2f),powf(c[1],2.2f),powf(c[2],2.2f));}
#define TAU 6.2831853f
static inline F box(v3 p,F a,F b,F c){F x=fabsf(p.x)-a,y=fabsf(p.y)-b,z=fabsf(p.z)-c;F m=fmaxf(x,fmaxf(y,z));x=fmaxf(x,0);y=fmaxf(y,0);z=fmaxf(z,0);return sqrtf(x*x+y*y+z*z)+fminf(m,0);}
typedef struct{F d;int m;int i;F em;}H;
// 杭。q は杭の中の座標（x=外向き）
static F stake(v3 q,int i,F*em){
 F Ht=HT(i),z=q.z; *em=0;
 F w=z<Ht*.93f?mixf(1.12f,.62f,z/(Ht*.93f)):.62f*fmaxf(0,(Ht*1.09f-z)/(Ht*.16f));
 F X=(q.x+q.y)*.70710678f,Y=(q.x-q.y)*.70710678f,ax=fabsf(X),ay=fabsf(Y),b=fmaxf(ax,ay);
 F d0=(b-w)*.98f; if(d0>.35f)return fmaxf(d0-.12f,z-Ht*1.1f>0?(z-Ht*1.1f)*.7f:-1);
 F u=ax>ay?Y:X; int f=(ax>ay?(X>0):(2+(Y>0)))+i*4;
 F un=u/fmaxf(w,.05f);
 // 大きな板の段差、細かい板の継ぎ目
 F rz=z*1.15f; int rr=floorf(rz); F fz=rz-rr; F cu=(un+1)*1.5f+h1(rr,f,3)*.8f; int cc=floorf(cu); F fu=cu-cc;
 F dis=.035f*h1(rr,cc,f+50);
 F e=fminf(fminf(fz,1-fz)/1.15f,fminf(fu,1-fu)*w/1.5f); dis-=.05f*(1-ss(0,.022f,e));
 if(d0<.12f){F rz2=z*7.3f;int r2=floorf(rz2);F f2=rz2-r2;F c2=(un+1)*7+h1(r2,f,9)*3;int k2=floorf(c2);F g2=c2-k2;F e2=fminf(fminf(f2,1-f2)/7.3f,fminf(g2,1-g2)*w/7);dis+=.010f*h1(r2,k2,f+90)-.010f*(1-ss(0,.006f,e2));
  if(h1(r2,k2,f+7)>.93f)dis-=.022f*ss(0,.012f,e2);}
 // 縦に走る溝：使徒の色が漏れる
 F sl=fabsf(un-.0f)*w; F br=ss(.25f,.5f,ns(V(z*.9f,i*7.f,f*3.f)));
 if(z<Ht*.93f){F gr=1-ss(.018f,.034f,sl);dis-=.12f*gr;*em=(1-ss(.012f,.03f,sl))*br*(.35f+.65f*z/Ht);}
 F d=b-w-dis; d*=.75f;
 // 帯
 F bz[2]={Ht*.29f,Ht*.715f};for(int k=0;k<2;k++){F bw=mixf(1.12f,.62f,bz[k]/(Ht*.93f))+.12f;F q1=fmaxf(b-bw,fabsf(z-bz[k])-.36f);F gz=fabsf(fabsf(z-bz[k])-.22f);q1+=.03f*(1-ss(.01f,.03f,gz));d=fminf(d,q1*.9f);}
 return fmaxf(d,-1);
}
static F link(v3 p,F L,F R,F t){p.x=fabsf(p.x)-L;if(p.x<0)p.x=0;F a=sqrtf(p.x*p.x+p.y*p.y)-R;return sqrtf(a*a+p.z*p.z)-t;}
static F chain(v3 p,v3 a,v3 b,F sag,F sz){
 v3 ab=sub(b,a);F hl=sqrtf(ab.x*ab.x+ab.y*ab.y);v3 hd=V(ab.x/hl,ab.y/hl,0);F s=((p.x-a.x)*hd.x+(p.y-a.y)*hd.y)/hl;F sc=cl(s,0,1);
 F lat=(p.x-a.x)*-hd.y+(p.y-a.y)*hd.x;F z=a.z+ab.z*sc-sag*4*sc*(1-sc);F sl=(ab.z-sag*4*(1-2*sc))/hl;F cs=1/sqrtf(1+sl*sl);F up=(p.z-z)*cs;F q=(s-sc)*hl;
 F far=sqrtf(lat*lat+up*up+q*q);if(far>sz*1.6f)return far-sz*1.1f;
 // 弧の長さはおおよそ
 F arc=0;{int n=8;F ds=sc/n;for(int i=0;i<n;i++){F m=(i+.5f)*ds,k=(ab.z-sag*4*(1-2*m))/hl;arc+=sqrtf(1+k*k)*ds*hl;}} arc+=(p.z-z)*sl*cs;
 F pit=sz*1.42f;F d=1e9;int n=floorf(arc/pit);for(int k=n;k<=n+1;k++){F x=arc-(k)*pit;if(k<0)continue;v3 l=k&1?V(x,lat,up):V(x,up,lat);d=fminf(d,link(l,sz*.42f,sz*.42f,sz*.155f));}
 return fmaxf(d,fabsf(q)-sz)*.8f;}
static F gh(F x,F y){F r=sqrtf(x*x+y*y);return .55f*fbm(V(x*.16f,y*.16f,2),4)-.27f+.07f*fbm(V(x*1.3f,y*1.3f,5),3)+.0f*r;}
static F relic(v3 p,int t,F s){ // 沈んだもの
 p=mul(p,1/s);F d;
 switch(t){
 case 0:{F o=box(sub(p,V(0,0,.5f)),.3f,.05f,.55f),i=box(sub(p,V(0,0,.47f)),.23f,.2f,.5f);d=fmaxf(o,-i);v3 q=sub(p,V(-.23f,0,.47f));F c=.8f,sn=.6f;v3 q2=V(q.x*c+q.y*sn,-q.x*sn+q.y*c,q.z);d=fminf(d,box(sub(q2,V(.22f,0,0)),.22f,.02f,.48f));break;}
 case 1:{F r=sqrtf(p.x*p.x+(p.z-.55f)*(p.z-.55f));F ar=fmaxf(fabsf(r-.38f)-.08f,fabsf(p.y)-.12f);if(p.z<.55f)ar=fmaxf(fabsf(fabsf(p.x)-.38f)-.08f,fabsf(p.y)-.12f);if(p.x>.12f)ar=fmaxf(ar,p.z-.3f);d=ar;break;}
 case 2:{F st=floorf((p.x+.5f)*7)/7;d=fmaxf(box(V(p.x,p.y,p.z-.0f),.5f,.18f,1),p.z-st*.9f)*.5f;break;}
 case 3:{F r=fabsf(p.x)+fabsf(p.y);F o=(fabsf(p.x)*1.6f+fabsf(p.y)*1.6f+fabsf(p.z-.5f)*.9f-.5f)*.45f;(void)r;d=fmaxf(o,-(o+.05f));F ed=fminf(fminf(fabsf(p.x),fabsf(p.y)),fabsf(p.z-.5f));d=fmaxf(d,ed-.045f);break;}
 case 4:{F k=p.x*7;F c=k-roundf(k);v3 q=V(c/7,p.y,p.z);F hw=.3f*sqrtf(fmaxf(0,1-p.x*p.x*3.2f));F r=sqrtf(q.y*q.y+(q.z-.34f)*(q.z-.34f));F rb=sqrtf((r-hw)*(r-hw)+q.x*q.x)-.022f;rb=fmaxf(rb,q.z-.4f);rb=fmaxf(rb,fabsf(p.x)-.5f);d=fminf(rb*.7f,box(sub(p,V(0,0,.04f)),.5f,.03f,.03f));d=fminf(d,box(sub(p,V(.05f,0,.5f)),.02f,.02f,.5f));break;}
 default:{v3 q=p;F c=.94f,sn=.34f;q=V(p.x*c+p.z*sn,p.y,-p.x*sn+p.z*c);F o=box(sub(q,V(0,0,.3f)),.42f,.04f,.32f),i=box(sub(q,V(0,0,.3f)),.32f,.2f,.22f);d=fmaxf(o,-i);}}
 return d*s;}
static F relics(v3 p,F cell,F smin,F smax,F prob,int sd){int cx=floorf(p.x/cell),cy=floorf(p.y/cell);F d=1e9;F lim=cell*.35f;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int x=cx+i,y=cy+j;if(h1(x,y,sd)>prob)continue;F s=mixf(smin,smax,powf(h1(x,y,sd+1),2.5f)),px=(x+.2f+.6f*h1(x,y,sd+2))*cell,py=(y+.2f+.6f*h1(x,y,sd+3))*cell;F dx=p.x-px,dy=p.y-py;F q=sqrtf(dx*dx+dy*dy)-s*.75f;if(q>s){d=fminf(d,q);continue;}F a=h1(x,y,sd+4)*TAU,c=cosf(a),sn=sinf(a);F g=gh(px,py)-s*.12f;F ti=(h1(x,y,sd+6)-.5f)*.7f;v3 l=V(dx*c+dy*sn,-dx*sn+dy*c,p.z-g);l=V(l.x*cosf(ti)+l.z*sinf(ti),l.y,-l.x*sinf(ti)+l.z*cosf(ti));d=fminf(d,relic(l,(int)(h1(x,y,sd+5)*6),s));}return fminf(d,lim+cell*.3f);}
static v3 at(int i,F r,F da,F z){F a=i*TAU/12+da;return V(cosf(a)*r,sinf(a)*r,z);}
static __thread F TT=0; static int SKIP=-1;
static H map(v3 p){
 H h={1e9,0,0,0};F a=atan2f(p.y,p.x);int i=((int)roundf(a/TAU*12)%12+12)%12;F r=sqrtf(p.x*p.x+p.y*p.y);
 for(int k=-1;k<=1;k++){int j=(i+k+12)%12;if((ONLYH&&j!=HERO)||j==SKIP)continue;F b=j*TAU/12,c=cosf(b),s=sinf(b);v3 q=V(p.x*c+p.y*s-RS,-p.x*s+p.y*c,p.z);F bd=fmaxf(fabsf(q.x),fabsf(q.y))-1.9f;if(bd>.6f){if(bd<h.d){h.d=bd;h.m=1;h.i=j;h.em=0;}continue;}F e;F d=stake(q,j,&e);if(d<h.d){h.d=d;h.m=1;h.i=j;h.em=e;}}
for(int k=-1;k<=0;k++){int j=(i+k+12)%12,n=(j+1)%12;if(ONLYH&&j!=HERO&&n!=HERO)continue;if(j==SKIP||n==SKIP)continue;F w=.75f/RS;v3 A=at(j,RS,w,HT(j)*.715f),B=at(n,RS,-w,HT(n)*.715f);if(fabsf(p.z-HT(j)*.6f)>8)continue;F d=chain(p,A,B,3.6f,.62f);if(d<h.d){h.d=d;h.m=2;h.i=j;h.em=0;}}
 if(p.z<9)for(int k=-1;k<=1;k++){int j=(i+k+12)%12;if((ONLYH&&j!=HERO)||j==SKIP)continue;for(int s=-1;s<=1;s+=2){v3 A=at(j,RS+s*1.0f,0,HT(j)*.29f),B=at(j,RS+s*(8.5f+(j%3)),.05f*(j&1?1:-1),-.35f);F d=chain(p,A,B,.9f,.5f);if(d<h.d){h.d=d;h.m=2;h.i=j;h.em=0;}}}
 if(ONLYH)return h;
 if(p.z<1.6f){F g=p.z-gh(p.x,p.y);F gd=g*.8f;if(g<.5f&&TT<30){F d=TT<13?relics(p,.17f,.02f,.075f,.8f,10):1e9;d=fminf(d,relics(V(p.x+3.1f,p.y+1.7f,p.z),.9f,.06f,.17f,.5f,40));if(d<gd){if(d<h.d){h.d=d;h.m=4;h.em=0;}}}if(gd<h.d){h.d=gd;h.m=3;h.em=0;}}else h.d=fminf(h.d,p.z-1.1f);
 return h;}
static F DTOP=30,DLEN=1e9;static inline F dk(F z){return expf(-fmaxf(0,DTOP-z)/DLEN);}
static F FD=.012f,CLZ=16.5f,LI=1; static v3 AMB,SKYL;
static int shad(v3 p){ // 柱の光をさえぎる杭（真上から見た形で）
 F r=sqrtf(p.x*p.x+p.y*p.y);if(r<RS+.2f)return 0;F a=atan2f(p.y,p.x);int i=((int)roundf(a/TAU*12)%12+12)%12;F da=a-i*TAU/12;da-=TAU*roundf(da/TAU);if(p.z>HT(i))return 0;F w=mixf(1.12f,.62f,p.z/HT(i))*1.41f;return fabsf(tanf(da))*RS<w;}
static F dens(v3 p){F z=fmaxf(p.z,0);return FD*(.22f+.95f*expf(-z*.075f)+2.2f*expf(-z*.8f));}
static F cloudD(v3 p){F top=CLZ+1.2f*sinf(p.x*.13f)*cosf(p.y*.11f);F e=(top-p.z);if(e<-3.5f)return 0;F n=fbm(V(p.x*.16f,p.y*.16f,p.z*.26f),5);F d=e*.16f+(n-.5f)*2.6f;if(p.z<CLZ-6)d*=ss(CLZ-9.f,CLZ-6.f,p.z);return cl(d*1.4f,0,1.2f);}
static v3 pil(v3 p,F*o){F r=sqrtf(p.x*p.x+p.y*p.y);F k=LI*(3.2f/(r*.22f+.5f))*(.10f+.90f*expf(-r*.045f))+(MODE==4?0:LI*30.f/(r*r+(p.z-1)*(p.z-1)+9));*o=r;return mul(V(.62f,.80f,1.f),k*.5f*dk(p.z));}
static v3 trace(v3 o,v3 d,F tmax,F jit,F*alpha,F*dep){
 F t=.02f;H h={0};int hit=0;for(int i=0;i<420&&t<tmax;i++){v3 p=add(o,mul(d,t));if(p.z>32&&d.z>0)break;TT=t;h=map(p);if(h.d<.0006f*t+.0002f){hit=1;break;}t+=h.d;}
 if(!hit)t=tmax;*dep=t;*alpha=hit;v3 c=V(0,0,0);
 if(hit){v3 p=add(o,mul(d,t));F e=.0012f*t+.0006f;v3 n=nrm(V(map(add(p,V(e,0,0))).d-map(sub(p,V(e,0,0))).d,map(add(p,V(0,e,0))).d-map(sub(p,V(0,e,0))).d,map(add(p,V(0,0,e))).d-map(sub(p,V(0,0,e))).d));
  F ao=1,s=1;for(int k=1;k<=5;k++){F hh=.05f*k*k*(1+t*.02f)*.35f;ao-=s*fmaxf(0,hh-map(add(p,mul(n,hh))).d)/hh*.28f;s*=.75f;}ao=cl(ao,.06f,1);
  F tex=.65f+.7f*fbm(mul(p,3.1f),4);v3 alb=h.m==3?mul(V(.30f,.31f,.34f),tex):h.m==4?mul(V(.40f,.41f,.45f),tex):mul(V(.17f,.175f,.195f),tex);
  F rr;v3 L=pil(p,&rr);v3 ld=nrm(V(-p.x,-p.y,4));F nl=fmaxf(0,dot(n,ld));F sh=1;if(nl>0){F tt=.05f;for(int k=0;k<40&&tt<9;k++){F dd=map(add(p,add(mul(n,.02f),mul(ld,tt)))).d;sh=fminf(sh,8*dd/tt);if(sh<.01f)break;tt+=cl(dd,.03f,.8f);}sh=cl(sh,0,1);if(shad(add(p,mul(n,.1f)))&&h.m!=1)sh*=.12f;}
  v3 r=sub(d,mul(n,2*dot(d,n)));F spec=powf(fmaxf(0,dot(r,ld)),14)*.7f;F fr=powf(1-fmaxf(0,-dot(n,d)),4);
  c=had(alb,add(mul(L,nl*sh*2.6f),mul(AMB,ao*(.65f+.5f*n.z)*(.25f+.75f*dk(p.z)))));c=add(c,mul(L,spec*sh*.35f));c=add(c,mul(AMB,fr*.35f*ao));
  if(MODE==4)c=mul(c,h.m==1?.09f:.07f);
  // 頂の灯り
  for(int k=-1;k<=1;k++){int j=(h.i+k+12)%12;if(h.m!=1&&h.m!=2)break;v3 tp=at(j,RS,0,HT(j)*1.1f);v3 q=sub(tp,p);F l2=dot(q,q);c=add(c,mul(had(alb,COL[j]),(.35f+.65f*fmaxf(0,dot(n,nrm(q))))*42/(l2+6)*ao));}
  if(h.m==1){F u=p.z/HT(h.i);c=add(c,mul(COL[h.i],h.em*2.4f));c=add(c,mul(COL[h.i],ss(.93f,1.07f,u)*2.6f));}
 }
 // 霧と、その中を通る光
 v3 S=V(0,0,0);F T=1;int N=MODE==1?110:72;F tm=fminf(t,MODE==1?150:120);F last=0;
 for(int i=0;i<N;i++){F u=(i+jit)/N;F q=tm*u*u*.7f+tm*u*.3f;F dt=q-last;last=q;v3 p=add(o,mul(d,q));F de=dens(p);F cdn=0;if(CLZ<90){cdn=cloudD(p)*.55f;}F tot=de+cdn;if(tot<1e-5f)continue;F rr;v3 L=pil(p,&rr);F s=shad(p)?.10f:1;
  F up=1;if(cdn>0){F a=cloudD(add(p,V(0,0,1.0f)))+cloudD(add(p,V(-p.x/rr*1.6f,-p.y/rr*1.6f,.5f)));up=expf(-a*.95f);}
  v3 li=add(mul(L,s*(cdn>0?.10f+.9f*up:1)),mul(SKYL,(cdn>0?.25f+1.1f*up:.55f)*dk(p.z)));F ex=expf(-tot*dt);S=add(S,mul(li,T*(1-ex)));T*=ex;if(T<.004f)break;}
 // 頂の灯りのにじみ
 for(int j=0;j<12;j++){v3 tp=at(j,RS,0,HT(j)*1.1f);v3 q=sub(tp,o);F b=dot(q,d);F h2=dot(q,q)-b*b;if(h2<.02f)h2=.02f;F hh=sqrtf(h2);F a=(atanf((t-b)/hh)+atanf(b/hh))/hh;F fz=expf(-fmaxf(0,b)*FD*1.1f);F vis=t>b-1.5f||!hit?1:.25f;if(CLZ<90&&MODE!=1)vis*=.3f;F gw=a*(.05f+.95f/(1+h2*.09f));S=add(S,mul(COL[j],gw*.15f*fz*vis));}
 // 光の柱
 if(MODE!=4){F a=d.x*d.x+d.y*d.y;F b=(o.x*d.x+o.y*d.y)/a;F tc=-b;if(tc>0&&(tc<t||!hit)){v3 p=add(o,mul(d,tc));F rr=sqrtf(p.x*p.x+p.y*p.y);F w=.17f;S=add(S,mul(V(.9f,.95f,1),(5.f*expf(-rr*rr/(w*w))+.9f*expf(-rr*rr/(w*w*9))+.22f*expf(-rr/1.5f)+.05f*expf(-rr/6.f))*expf(-tc*FD*.9f)*powf(dk(p.z),1.35f)*LI));}}
 return add(S,mul(c,T));}
static F aces(F x){x*=.62f;return cl((x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f),0,1);}
int main(int c,char**v){ // r mode W H aa out args
 MODE=atoi(v[1]);int W=atoi(v[2]),Hh=atoi(v[3]),AA=atoi(v[4]);const char*out=v[5];F A[16]={0};for(int i=6;i<c&&i<22;i++)A[i-6]=atof(v[i]);
 for(int i=0;i<12;i++)COL[i]=hsl(i/12.f,.62f,.58f);
 AMB=V(.055f,.064f,.09f);SKYL=V(.014f,.017f,.026f);CLZ=99;
 // A: ang rad z lookang(turn) pitch fov fogdens exposure
 F ang=A[0]*TAU/360,rad=A[1],z=A[2],turn=A[3]*TAU/360,pit=A[4]*TAU/360,fov=A[5]*TAU/360;FD=A[6];F ex=A[7];LI=A[8]>0?A[8]:1;if(MODE==1)CLZ=99;if(A[10]>0)RS=A[10];F span=A[11];if(MODE==2){HERO=(int)A[12];ONLYH=1;}
 v3 o=V(cosf(ang)*rad,sinf(ang)*rad,z);if(MODE==3||MODE==4)o.z+=gh(o.x,o.y);SKIP=(int)A[15]-1;{const char*e=getenv("DL");if(e)DLEN=atof(e);e=getenv("DT");if(e)DTOP=atof(e);}if(A[14]>0)for(int i=0;i<12;i++)COL[i]=mul(COL[i],A[14]);F ya=ang+3.14159265f+turn;v3 fw=V(cosf(ya)*cosf(pit),sinf(ya)*cosf(pit),sinf(pit));v3 rt=V(sinf(ya),-cosf(ya),0);v3 up=crs(rt,fw);
 F f=.5f*Hh/tanf(fov/2);unsigned char*im=malloc((size_t)W*Hh*4);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){v3 s=V(0,0,0);F al=0;for(int k=0;k<AA*AA;k++){F jx=(k%AA+.5f)/AA,jy=(k/AA+.5f)/AA;F X=x+jx-W*.5f,Y=Hh*.5f-(y+jy);v3 oo=o,d;
   if(MODE==4){F q=2.0f*f/Hh;(void)q;F R=sqrtf(X*X+Y*Y)/(Hh*.5f)*A[11],th=2*atanf(R/2),ph=atan2f(Y,X);d=V(cosf(ph)*sinf(th),sinf(ph)*sinf(th),cosf(th));}
   else if(MODE==2){oo.z=z-span*((y+jy)/Hh);d=nrm(add(mul(V(cosf(ya),sinf(ya),0),A[13]),mul(rt,X)));}
   else d=nrm(add(mul(fw,f),add(mul(rt,X),mul(up,Y))));
   F a,dp;v3 q=trace(oo,d,MODE==1?170:140,h1(x,y,k+3),&a,&dp);F L=fmaxf(q.x,fmaxf(q.y,q.z));if(L>8)q=mul(q,8/L);s=add(s,q);al+=a;}
  s=mul(s,ex/(AA*AA));al/=AA*AA;F g=(h1(x,y,99)-.5f)*1.2f;unsigned char*p=im+((size_t)y*W+x)*4;F q[3]={s.x,s.y,s.z};for(int k=0;k<3;k++)p[k]=cl(powf(aces(q[k]),1/2.2f)*255+g+.5f,0,255);p[3]=cl(al*255+.5f,0,255);}
 FILE*fp=fopen(out,"wb");fprintf(fp,"P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",W,Hh);fwrite(im,4,(size_t)W*Hh,fp);fclose(fp);return 0;}
