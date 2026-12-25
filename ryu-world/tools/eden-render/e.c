// 楽園の大樹：枝を枝分かれの束として作り、奥行きつきで描く。出力は 色なしの部品（木肌の明るさ・葉の光・奥行き）
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float F; typedef struct{F x,y,z;}v; 
static v V(F a,F b,F c){v r={a,b,c};return r;} static v ad(v a,v b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static v su(v a,v b){return V(a.x-b.x,a.y-b.y,a.z-b.z);} static v mu(v a,F k){return V(a.x*k,a.y*k,a.z*k);} static F dt(v a,v b){return a.x*b.x+a.y*b.y+a.z*b.z;} static v nr(v a){F l=sqrtf(dt(a,a))+1e-9f;return mu(a,1/l);} static v cr(v a,v b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static unsigned S=12345; static F rn(){S=S*1664525u+1013904223u;return (S>>8)/16777216.f;} static F gs(){return (rn()+rn()+rn()+rn()-2)*1.0f;}
static F cl(F x,F a,F b){return x<a?a:x>b?b:x;}
static F hh(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return ((n^(n>>16))&0xffffff)/16777216.f;}
static F ns(F x,F y){int i=floorf(x),j=floorf(y);F u=x-i,w=y-j;u=u*u*(3-2*u);w=w*w*(3-2*w);return (hh(i,j)*(1-u)+hh(i+1,j)*u)*(1-w)+(hh(i,j+1)*(1-u)+hh(i+1,j+1)*u)*w;}
static F LS=1,MAT=0;static F OC=.0004f,ZT=70;static int MODE=0,SEED=777;static int W,Hh;static F*Zb,*Lum,*Leaf,*Dep;static F f,cz,cy;static v C,R,U,D,LP;
// 影の地図（光から見た奥行きの重なり）
#define SM 512
static F sh[SM][SM][24];
static void shp(v p,int*i,int*j,int*k){*i=cl((p.x+45)/90*SM,0,SM-1);*j=cl((p.z+2)/ZT*SM,0,SM-1);*k=cl((p.y+36)/72*24,0,23);}
static int proj(v p,F*x,F*y,F*z){v q=su(p,C);*z=dt(q,D);if(*z<.5f)return 0;*x=W*.5f+dt(q,R)*f/ *z;*y=Hh*cy-dt(q,U)*f/ *z;return 1;}
static F shade(v p,v n){v l=nr(su(LP,p));F a=dt(n,l);return .16f+.84f*cl(a*.75f+.25f,0,1);}
static F occ(v p){int i,j,k;shp(p,&i,&j,&k);F s=0;/* 冠の内側ほど暗い：周りの葉の量 */for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){int ii=cl(i+a*9,0,SM-1),jj=cl(j+b*9+8,0,SM-1);for(int kk=k;kk>=0;kk--)s+=sh[jj][ii][kk];}return expf(-s*OC);}
static F LN=0;static int BACK=0;static void seg(v a,v b,F ra,F rb,F id){F sl=sqrtf(dt(su(b,a),su(b,a)));F L0=LN;LN+=sl;F x0,y0,z0,x1,y1,z1;if(!proj(a,&x0,&y0,&z0)||!proj(b,&x1,&y1,&z1))return;F pa=ra*f/z0,pb=rb*f/z1;F mr=fmaxf(pa,pb)+1;int X0=cl(fminf(x0,x1)-mr,0,W-1),X1=cl(fmaxf(x0,x1)+mr,0,W-1),Y0=cl(fminf(y0,y1)-mr,0,Hh-1),Y1=cl(fmaxf(y0,y1)+mr,0,Hh-1);
 F dx=x1-x0,dy=y1-y0,L2=dx*dx+dy*dy+1e-6f;v ax=nr(su(b,a));v side=nr(cr(ax,D));v toward=nr(cr(side,ax));if(dt(toward,D)>0)toward=mu(toward,-1);
 F sg=(dt(side,R)*(-dy)*-1+0);(void)sg;F sx=dt(side,R),sy=-dt(side,U);F oA=occ(a),oB=occ(b);
 for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){F px=x+.5f-x0,py=y+.5f-y0;F t=cl((px*dx+py*dy)/L2,0,1);F qx=px-dx*t,qy=py-dy*t;F r=pa+(pb-pa)*t;F cov=1;if(r<.7f){cov=r/.7f;r=.7f;}F d2=qx*qx+qy*qy;if(d2>r*r)continue;F u=(qx*sx+qy*sy)/r;u=cl(u,-1,1);F h=sqrtf(fmaxf(0,1-u*u));F wr=ra+(rb-ra)*t;F z=z0+(z1-z0)*t-h*wr;int i=y*W+x;if(z>=Zb[i])continue;
  if(cov<1&&hh(x*7+(int)(id*977),y)>cov)continue;
  v n=ad(mu(side,u),mu(toward,h));v p=ad(a,mu(su(b,a),t));F br=1;if(r>3){F len=L0+t*sl;F g=ns(asinf(u)*5+id*31,(len+id*70)*.35f)*.6f+ns(asinf(u)*13+id*17,(len+id*30)*.8f)*.4f;br=.55f+.9f*g;n=nr(ad(n,mu(side,(g-.5f)*1.2f)));}
  Zb[i]=z;Dep[i]=z;Lum[i]=shade(p,n)*br*(.12f+.88f*(oA+(oB-oA)*t));Leaf[i]=MAT;}}
static void leaf(v p,F s,F b){F x,y,z;if(!proj(p,&x,&y,&z))return;F r=s*f/z;F a=1;if(r<.6f){a=r*r/.36f;r=.6f;}int X0=x-r,X1=x+r,Y0=y-r,Y1=y+r;if(X1<0||Y1<0||X0>=W||Y0>=Hh)return;if(rn()>a)return;for(int j=Y0<0?0:Y0;j<=Y1&&j<Hh;j++)for(int i=X0<0?0:X0;i<=X1&&i<W;i++){F dx=i+.5f-x,dy=j+.5f-y;if(dx*dx+dy*dy>r*r)continue;int k=j*W+i;if(z>=Zb[k])continue;Zb[k]=z;Dep[k]=z;Lum[k]=0;Leaf[k]=b;}}
typedef struct{v p;}T;static v*tg;
static int cmpax;static int cmp(const void*a,const void*b){const v*p=a,*q=b;F d=cmpax==0?p->x-q->x:cmpax==1?p->y-q->y:p->z-q->z;return d<0?-1:d>0;}
static F WK=.05f;static F wid(int n){return WK*powf(n,.43f);}
static void curve(v a,v da,v b,v db,F ra,F rb,F id){LN=0;F L=sqrtf(dt(su(b,a),su(b,a)));int n=3+L*1.2f*(ra>.25f?3:1);if(n>14&&ra<=.25f)n=14;if(n>50)n=50;v m1=ad(a,mu(da,L*.36f)),m2=su(b,mu(db,L*.36f));v pr=a;F pw=ra;for(int i=1;i<=n;i++){F t=(F)i/n,s=1-t;v p=ad(ad(mu(a,s*s*s),mu(m1,3*s*s*t)),ad(mu(m2,3*s*t*t),mu(b,t*t*t)));F w=ra+(rb-ra)*t;seg(pr,p,pw,w,id);pr=p;pw=w;}}
static int pass=0;static long nl=0;
static void grow(v a,v da,v*t,int n,int dep,F lf,F up){if(n<=0)return;v c=V(0,0,0),lo=t[0],hi=t[0];for(int i=0;i<n;i++){c=ad(c,t[i]);lo=V(fminf(lo.x,t[i].x),fminf(lo.y,t[i].y),fminf(lo.z,t[i].z));hi=V(fmaxf(hi.x,t[i].x),fmaxf(hi.y,t[i].y),fmaxf(hi.z,t[i].z));}c=mu(c,1.f/n);
 if(n==1){v b=t[0];v db=nr(ad(su(b,a),V(0,0,up*.4f)));if(pass)curve(a,da,b,db,wid(1),wid(1)*.5f,rn());else rn();if(lf>0){int m=lf;for(int i=0;i<m;i++){v q=ad(b,V(gs()*.42f,gs()*.42f,gs()*.2f+.05f));if(!pass){int x,y,z;shp(q,&x,&y,&z);sh[y][x][z]+=1;}else{F o=occ(q);v l=nr(su(LP,q));F tp=cl(.5f+gs()*.4f,0,1);leaf(q,(.022f+.03f*rn())*LS,(.06f+.94f*o)*(.5f+.6f*tp));}}}return;}
 v e=su(hi,lo);cmpax=e.x>e.y?(e.x>e.z?0:2):(e.y>e.z?1:2);qsort(t,n,sizeof(v),cmp);int k=n*(.32f+.36f*rn());if(k<1)k=1;if(k>n-1)k=n-1;F st=n>1500?.26f:n>60?.32f:.5f;v b=ad(a,mu(su(c,a),st));F L=sqrtf(dt(su(c,a),su(c,a)));b=ad(b,V(gs()*L*.07f,gs()*L*.07f,gs()*L*.04f+up*L*.03f));v db=nr(ad(mu(nr(su(c,b)),1.f),mu(da,.35f)));if(pass)curve(a,da,b,db,wid(n),wid(n)*.93f,rn());else rn();grow(b,db,t,k,dep+1,lf,up);grow(b,db,t+k,n-k,dep+1,lf,up);}

static void stems(int K,F R0,F H,F tws,F base){for(int i=0;i<K;i++){F a=i*2.39996f,r=R0*sqrtf((i+.5f)/K);v pr=V(0,0,0);F pw=0;LN=0;int M=H*2.5f;for(int j=0;j<=M;j++){F t=(F)j/M,z=t*H-45;F fl=1+base*powf(1-t,9)-.30f*t;F an=a+tws*t+.25f*sinf(t*H*.11f+i);v p=V(cosf(an)*r*fl,sinf(an)*r*fl*.86f,z);F w=(.95f-.35f*t)*(.7f+.6f*hh(i,3))*R0/2.5f*.8f;if(j&&pass)seg(pr,p,pw,w,hh(i,7));pr=p;pw=w;}}}
// 第三層：一本の幹に、七つの天界が枝の島になって重なる
static void heavens(int N,F lf){WK=.030f;stems(40,6.2f,310,9.f,.5f);
 for(int h=0;h<7;h++){F z0=20+h*27.f;int s=h&1?1:-1;static v cc[400];int nc=0;while(nc<120){F u=rn()*2-1,w=rn()*2-1,q=rn()*2-1;if(u*u+w*w+q*q>1)continue;v p=V(s*(13.f+3*hh(h,8))+u*(27+5*hh(h,9)),q*14,z0+w*6.f+(1-u*u)*4.5f);if(p.x*p.x+(p.y+3)*(p.y+3)<60)continue;int ok=1;for(int i=0;i<nc;i++){v e=su(cc[i],p);e.z*=1.9f;if(dt(e,e)<6)ok=0;}if(!ok&&rn()<.95f)continue;cc[nc++]=p;}
  int n=0,M=N/7;while(n<M){int c0=rn()*nc;F sz=.75f+.9f*hh(c0,11+h);F a=rn()*6.2832f,r=sqrtf(rn())*2.5f*sz,zz=(1-r*r/(6.6f*sz*sz))*.95f*sz*rn();tg[n++]=ad(cc[c0],V(cosf(a)*r,sinf(a)*r,zz-.3f));}
  static v*bk[6];static int nb[6];if(!bk[0])for(int i=0;i<6;i++)bk[i]=malloc(sizeof(v)*(M+1));for(int i=0;i<6;i++)nb[i]=0;
  for(int i=0;i<n;i++){v p=tg[i];int b=(int)floorf((atan2f(p.y,p.x*s)+3.1416f)/6.2832f*6)%6;bk[b][nb[b]++]=p;}
  for(int b=0;b<6;b++){if(!nb[b])continue;F a=(b+.5f)/6*6.2832f-3.1416f;v d=V(cosf(a)*s,sinf(a)*.8f,.55f);grow(V(d.x*2.6f,d.y*2.6f,z0-13.5f-3*hh(b,h)),nr(d),bk[b],nb[b],0,lf,1);}}
 }
// 大樹の扉：より合わさった茎の壁。真ん中の扉をよけて、両側へたわむ
static void wall(void){for(int i=0;i<900;i++){F x0=(hh(i,1)*2-1);F lay=hh(i,2);F X=x0*66;int bk=i>620;F sg=X<0?-1:1;v pr=V(0,0,0);F pw=0;LN=0;F ph=hh(i,4)*6.28f,am=.5f+1.4f*hh(i,5),wd=.35f+1.5f*powf(hh(i,6),3);for(int j=0;j<=290;j++){F z=-4+j*.42f;F ar=17.5f*sqrtf(fmaxf(0,1-powf(cl((z-4)/47,-1,1),2)));if(z<4)ar=17.5f;F ax=fabsf(X);F bx=ar+(ax)*(66-ar)/66;if(bk)bx=ax;F x=sg*bx+am*sinf(z*.13f+ph)+.5f*sinf(z*.31f+ph*3);F y=lay*7+(bk?13:0)+1.2f*sinf(z*.17f+ph*2)-3.5f*expf(-powf((bx-ar)/5,2));v p=V(x,y,z);F w=wd*(1+.5f*expf(-z*.12f));if(j&&pass)seg(pr,p,pw,w,hh(i,7));pr=p;pw=w;}}}
// 第四層の葉の陰の、大きな巣（エカマータとリリンの居場所）。草の茎を椀の形に編み、枝の股に載せる
static F NX=5.7f,NY=1.0f,NZ=-4.9f,NR=3.5f,ND=2.5f;
static v bowl(F a,F t,F o){F s=1-t;F r=NR*powf(fmaxf(0,1-powf(s,2.4f)),.5f)*(1-.05f*powf(t,6))+o;return V(NX+cosf(a)*r,NY+sinf(a)*r*.82f,NZ-ND*s+.18f*sinf(a*3+1)*t);}
static void tube(v*p,int n,F r0,F r1,F id){LN=0;for(int i=1;i<n;i++){F t=(F)(i-1)/(n-1),u=(F)i/(n-1);seg(p[i-1],p[i],r0+(r1-r0)*t,r0+(r1-r0)*u,id);}}
static void limb(v a,v b,v c,v d,F R0,F R1,int K){for(int i=0;i<K;i++){F an=i*2.39996f,rr=sqrtf((i+.5f)/K);v p[261];for(int j=0;j<=260;j++){F t=j/260.f,s=1-t;v q=ad(ad(mu(a,s*s*s),mu(b,3*s*s*t)),ad(mu(c,3*s*t*t),mu(d,t*t*t)));F r=(R0+(R1-R0)*t)*rr,A=an+t*4.2f+.3f*sinf(t*9+i);p[j]=ad(q,V(.25f*cosf(A)*r,cosf(A)*r,sinf(A)*r));}tube(p,261,R0*.42f*(.7f+.6f*hh(i,3)),R1*.42f*(.7f+.6f*hh(i,3)),hh(i,7));}}
static void nook(F lf){v p[24];
 limb(V(20,1.5f,-10.6f),V(8,.6f,-8.7f),V(-2,.4f,-9.3f),V(-19,1.5f,-8.6f),2.5f,2.0f,30);limb(V(-8,1.4f,-8.6f),V(-12,2,-7.2f),V(-13.5f,3,-2),V(-15,4,7),1.2f,.7f,14);limb(V(9,2.2f,-8.8f),V(12.4f,3,-5.5f),V(12.6f,4,1),V(16,5,10),.95f,.5f,12);limb(V(-3,-.6f,-10.2f),V(-8,-1.6f,-11.4f),V(-13,-2,-10.8f),V(-20,-2,-11.4f),.8f,.4f,9);
 MAT=-1;for(int i=0;i<3600;i++){F t=powf(rn(),.72f),a=rn()*6.2832f,da=(.35f+1.1f*rn())*(rn()<.5f?-1:1),dt_=(rn()-.5f)*.34f,o=(rn()-.35f)*.42f,w=.022f+.036f*rn(),id=rn(),k=rn()*6.28f;int n=18;for(int j=0;j<n;j++){F u=(F)j/(n-1);p[j]=bowl(a+da*u,cl(t+dt_*u+.03f*sinf(u*7+k),.02f,1),o+.10f*sinf(u*5+k));}tube(p,n,w,w*.6f,id);}
 for(int i=0;i<650;i++){F a=rn()*6.2832f,da=.8f+1.5f*rn(),b=rn()*6.2832f,q=.25f*sqrtf(rn()),w=.025f+.04f*rn(),id=rn();int n=20;for(int j=0;j<n;j++){F u=(F)j/(n-1),B=b+u*5;v c=bowl(a+da*u,1,0);p[j]=ad(c,V(cosf(a+da*u)*cosf(B)*q,sinf(a+da*u)*cosf(B)*q,sinf(B)*q));}tube(p,n,w,w*.7f,id);}
 for(int i=0;i<230;i++){F a=rn()*6.2832f,L=.3f+.75f*rn();v c=bowl(a,.75f+.25f*rn(),.2f),d=nr(V(cosf(a+.9f*gs()),sinf(a+.9f*gs()),.35f*gs()+.1f));int n=8;for(int j=0;j<n;j++){F u=(F)j/(n-1);p[j]=ad(c,ad(mu(d,u*L),V(0,0,-.35f*u*u*L)));}tube(p,n,.028f,.012f,rn());}
 MAT=0;if(pass)for(int i=0;i<70000;i++){F a=rn()*6.2832f,t=rn()*.80f;v q=ad(bowl(a,t,-.30f-.25f*rn()),V(gs()*.10f,gs()*.12f,gs()*.12f));leaf(q,.018f+.03f*rn(),2.f+.35f+.65f*rn());}
 static v tt[60000];static const F cl_[9][5]={{-8.6f,3,1.5f,3.9f,0},{-3.6f,7,4.6f,3.5f,0},{9.4f,4,1.9f,3.7f,1},{3.8f,8,4.9f,3.3f,1},{-11.4f,1,-2.4f,2.2f,0},{11.2f,3,-2.0f,1.9f,1},{-9.6f,-2,-7.6f,1.7f,2},{9.2f,-1.6f,-8.6f,1.7f,3},{-13,1,-5.5f,2.f,2}};
 for(int q=0;q<9;q++){int n=0,M=cl_[q][3]*cl_[q][3]*70;for(int i=0;i<M;i++){F u,w,z;do{u=rn()*2-1;w=rn()*2-1;z=rn()*2-1;}while(u*u+w*w+z*z>1);tt[n++]=V(cl_[q][0]+u*cl_[q][3]*1.25f,cl_[q][1]+w*cl_[q][3]*.7f,cl_[q][2]+z*cl_[q][3]*.62f+(1-u*u)*.7f);}
  static const F og[4][3]={{-15.8f,3.4f,2},{14.2f,4.4f,4.5f},{-12,1,-8.2f},{10,2.4f,-8.4f}};int g=cl_[q][4];WK=.028f;grow(V(og[g][0],og[g][1],og[g][2]),nr(V(g==0?.3f:g==1?-.3f:g==2?-1:1,0,g<2?1:.1f)),tt,n,0,lf,1);}
}
int main(int c,char**A){W=atoi(A[1]);Hh=atoi(A[2]);F fov=atof(A[3])*3.14159f/180;C=V(atof(A[4]),atof(A[5]),atof(A[6]));F pit=atof(A[7])*3.14159f/180;cy=atof(A[8]);int N=atoi(A[9]);F lf=atof(A[10]);LP=V(atof(A[11]),atof(A[12]),atof(A[13]));if(c>15)MODE=atoi(A[15]);if(c>16)SEED=atoi(A[16]);if(MODE==1)ZT=235;
 D=nr(V(-C.x*.0f,cosf(pit),sinf(pit)));R=V(1,0,0);U=cr(R,D);f=.5f*W/tanf(fov/2);
 Zb=malloc(4*W*Hh);Lum=calloc(W*Hh,4);Leaf=calloc(W*Hh,4);Dep=malloc(4*W*Hh);for(int i=0;i<W*Hh;i++){Zb[i]=1e9;Dep[i]=1e9;}
 tg=malloc(sizeof(v)*(N+9000));
 for(pass=0;pass<2;pass++){S=SEED;if(MODE==1){heavens(N,lf);continue;}if(MODE==2){wall();continue;}if(MODE==4){LS=1.35f;nook(lf);continue;}
  // 冠：四枚の翅（上の二枚が大きい）に見える雲のかたち
  static v cc[400];int nc=0;while(nc<230){int s=rn()<.5f?-1:1;v p;F u=rn()*2-1,w=rn()*2-1,q=rn()*2-1;F rr=u*u+w*w+q*q;if(rr>1||rr<.25f&&rn()<.7f)continue;F K0=rn();if(MODE==3){u*=.8f;w*=.9f;}
    if(K0<.42f){F X=u*17,Z=w*8.5f,ro=-.10f;p=V(s*(14.5f+X*cosf(ro)-Z*sinf(ro)),q*10,34.5f+X*sinf(ro)+Z*cosf(ro));}
    else if(K0<.62f){F X=u*12,Z=w*3.6f,ro=-.14f;p=V(s*(16+X*cosf(ro)-Z*sinf(ro)),q*8,19.5f+X*sinf(ro)+Z*cosf(ro));}
    else {p=V(u*15,q*13,38+w*10.5f);}
    if(p.z>48.5f-.028f*p.x*p.x-.02f*p.y*p.y)continue;if(nc<7){static const F tx[7][3]={{0,0,48.3f},{-3.6f,1,46.9f},{3.7f,1,46.8f},{0,-4,46.2f},{-7.2f,0,44.9f},{7.3f,0,45.f},{0,4,46}};p=V(tx[nc][0],tx[nc][1],tx[nc][2]);cc[nc++]=p;continue;}int ok=1;for(int i=0;i<nc;i++){v e=su(cc[i],p);e.z*=1.9f;if(dt(e,e)<5.5f)ok=0;}if(!ok&&rn()<.96f)continue;cc[nc++]=p;}
  int n=0;while(n<N){int c0=rn()*nc;F sz=.75f+.9f*hh(c0,11);F a=rn()*6.2832f,r=sqrtf(rn())*2.5f*sz,zz=(1-r*r/(6.6f*sz*sz))*.95f*sz*rn();tg[n++]=ad(cc[c0],V(cosf(a)*r,sinf(a)*r,zz-.3f));}
  // 幹：何本もの茎がねじれ合って一つになる
  int K=26;for(int i=0;i<K;i++){F a=i*2.39996f,r=2.5f*sqrtf((i+.5f)/K);F tw=1.5f;v pr=V(0,0,0);F pw=0;LN=0;for(int j=0;j<=130;j++){F t=j/130.f,z=t*20.f;F fl=1+2.4f*powf(1-t,5)+.35f*powf(t,3);F an=a+tw*t+.25f*sinf(t*6+i);v p=V(cosf(an)*r*fl,sinf(an)*r*fl*.86f,z);F w=(.95f-.25f*t)*(1+.5f*powf(1-t,4))*(.7f+.6f*hh(i,3));if(j&&pass)seg(pr,p,pw,w,hh(i,7));pr=p;pw=w;}}
  // 枝：方角ごとに太い枝を出し、上へ向かうものは幹の芯から
  F wk=WK;{static int nb[16];static v*bk[16];int M=11;for(int i=0;i<M;i++)nb[i]=0;if(!bk[0])for(int i=0;i<M;i++)bk[i]=malloc(sizeof(v)*(N+1));
   for(int i=0;i<n;i++){v p=tg[i];F hr=sqrtf(p.x*p.x+p.y*p.y);int b;if(hr<11&&p.z>27)b=10;else b=(int)floorf((atan2f(p.y,p.x)+3.1416f)/6.2832f*10)%10;bk[b][nb[b]++]=p;}
   WK=.030f;for(int b=0;b<M;b++){if(!nb[b])continue;F a=(b+.5f)/10*6.2832f-3.1416f;v o,d;if(b==10){o=V(0,0,17);d=V(.05f,0,1);}else{o=V(cosf(a)*1.5f,sinf(a)*1.3f,12.5f+4.f*hh(b,5));d=nr(V(cosf(a)*.75f,sinf(a)*.6f,1));}grow(o,d,bk[b],nb[b],0,lf,1);}}
  // 根：板のように張り、水へ入る
  WK=.075f;static v rt[9000];int nr2=0;for(int i=0;i<2600;i++){F a=rn()*6.2832f,r=7+19*powf(rn(),1.3f);rt[nr2++]=V(cosf(a)*r,sinf(a)*r,-.5f+.25f*gs());}
  for(int q=0;q<14;q++){F a0=q/14.f*6.2832f;static v tt[9000];int k=0;for(int i=0;i<nr2;i++){F a=atan2f(rt[i].y,rt[i].x)-a0;a-=6.2832f*roundf(a/6.2832f);if(fabsf(a)<3.1416f/14)tt[k++]=rt[i];}grow(V(cosf(a0)*3.4f,sinf(a0)*3.f,3.4f),nr(V(cosf(a0),sinf(a0),-.9f)),tt,k,0,0,-.3f);}
  WK=wk;}
 FILE*o=fopen(A[14],"wb");fwrite(Lum,4,W*Hh,o);fwrite(Leaf,4,W*Hh,o);fwrite(Dep,4,W*Hh,o);fclose(o);return 0;}
