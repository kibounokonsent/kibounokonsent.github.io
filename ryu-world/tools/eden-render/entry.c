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
static F OC=.0004f;static int W,Hh;static F*Zb,*Lum,*Leaf,*Dep;static F f,cz,cy;static v C,R,U,D,LP;
// 影の地図（光から見た奥行きの重なり）
#define SM 512
static F sh[SM][SM][24];
static void shp(v p,int*i,int*j,int*k){*i=cl((p.x+45)/90*SM,0,SM-1);*j=cl((p.z+2)/70*SM,0,SM-1);*k=cl((p.y+36)/72*24,0,23);}
static int proj(v p,F*x,F*y,F*z){v q=su(p,C);*z=dt(q,D);if(*z<.5f)return 0;*x=W*.5f+dt(q,R)*f/ *z;*y=Hh*cy-dt(q,U)*f/ *z;return 1;}
static F shade(v p,v n){v l=nr(su(LP,p));F a=dt(n,l);return .16f+.84f*cl(a*.75f+.25f,0,1);}
static F occ(v p){int i,j,k;shp(p,&i,&j,&k);F s=0;/* 冠の内側ほど暗い：周りの葉の量 */for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){int ii=cl(i+a*9,0,SM-1),jj=cl(j+b*9+8,0,SM-1);for(int kk=k;kk>=0;kk--)s+=sh[jj][ii][kk];}return expf(-s*OC);}
static void seg(v a,v b,F ra,F rb,F id){F x0,y0,z0,x1,y1,z1;if(!proj(a,&x0,&y0,&z0)||!proj(b,&x1,&y1,&z1))return;F pa=ra*f/z0,pb=rb*f/z1;F mr=fmaxf(pa,pb)+1;int X0=cl(fminf(x0,x1)-mr,0,W-1),X1=cl(fmaxf(x0,x1)+mr,0,W-1),Y0=cl(fminf(y0,y1)-mr,0,Hh-1),Y1=cl(fmaxf(y0,y1)+mr,0,Hh-1);
 F dx=x1-x0,dy=y1-y0,L2=dx*dx+dy*dy+1e-6f;v ax=nr(su(b,a));v side=nr(cr(ax,D));v toward=nr(cr(side,ax));if(dt(toward,D)>0)toward=mu(toward,-1);
 F sg=(dt(side,R)*(-dy)*-1+0);(void)sg;F sx=dt(side,R),sy=-dt(side,U);F oc=occ(mu(ad(a,b),.5f));
 for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){F px=x+.5f-x0,py=y+.5f-y0;F t=cl((px*dx+py*dy)/L2,0,1);F qx=px-dx*t,qy=py-dy*t;F r=pa+(pb-pa)*t;F cov=1;if(r<.7f){cov=r/.7f;r=.7f;}F d2=qx*qx+qy*qy;if(d2>r*r)continue;F u=(qx*sx+qy*sy)/r;u=cl(u,-1,1);F h=sqrtf(fmaxf(0,1-u*u));F wr=ra+(rb-ra)*t;F z=z0+(z1-z0)*t-h*wr;int i=y*W+x;if(z>=Zb[i])continue;
  if(cov<1&&hh(x*7+(int)(id*977),y)>cov)continue;
  v n=ad(mu(side,u),mu(toward,h));v p=ad(a,mu(su(b,a),t));F br=1;if(r>3){F len=t*sqrtf(dt(su(b,a),su(b,a)));F g=ns(asinf(u)*5+id*31,(len+id*7)*.9f)*.6f+ns(asinf(u)*13+id*17,(len+id*3)*2.2f)*.4f;br=.55f+.9f*g;n=nr(ad(n,mu(side,(g-.5f)*1.2f)));}
  Zb[i]=z;Dep[i]=z;Lum[i]=shade(p,n)*br*(.12f+.88f*oc);Leaf[i]=0;}}
static void leaf(v p,F s,F b){F x,y,z;if(!proj(p,&x,&y,&z))return;F r=s*f/z;F a=1;if(r<.6f){a=r*r/.36f;r=.6f;}int X0=x-r,X1=x+r,Y0=y-r,Y1=y+r;if(X1<0||Y1<0||X0>=W||Y0>=Hh)return;if(rn()>a)return;for(int j=Y0<0?0:Y0;j<=Y1&&j<Hh;j++)for(int i=X0<0?0:X0;i<=X1&&i<W;i++){F dx=i+.5f-x,dy=j+.5f-y;if(dx*dx+dy*dy>r*r)continue;int k=j*W+i;if(z>=Zb[k])continue;Zb[k]=z;Dep[k]=z;Lum[k]=0;Leaf[k]=b;}}
typedef struct{v p;}T;static v*tg;
static int cmpax;static int cmp(const void*a,const void*b){const v*p=a,*q=b;F d=cmpax==0?p->x-q->x:cmpax==1?p->y-q->y:p->z-q->z;return d<0?-1:d>0;}
static F WK=.05f;static F wid(int n){return WK*powf(n,.43f);}
static void curve(v a,v da,v b,v db,F ra,F rb,F id){F L=sqrtf(dt(su(b,a),su(b,a)));int n=3+L*1.2f;if(n>14)n=14;v m1=ad(a,mu(da,L*.36f)),m2=su(b,mu(db,L*.36f));v pr=a;F pw=ra;for(int i=1;i<=n;i++){F t=(F)i/n,s=1-t;v p=ad(ad(mu(a,s*s*s),mu(m1,3*s*s*t)),ad(mu(m2,3*s*t*t),mu(b,t*t*t)));F w=ra+(rb-ra)*t;seg(pr,p,pw,w,id);pr=p;pw=w;}}
static int pass=0;static long nl=0;
static void grow(v a,v da,v*t,int n,int dep,F lf,F up){if(n<=0)return;v c=V(0,0,0),lo=t[0],hi=t[0];for(int i=0;i<n;i++){c=ad(c,t[i]);lo=V(fminf(lo.x,t[i].x),fminf(lo.y,t[i].y),fminf(lo.z,t[i].z));hi=V(fmaxf(hi.x,t[i].x),fmaxf(hi.y,t[i].y),fmaxf(hi.z,t[i].z));}c=mu(c,1.f/n);
 if(n==1){v b=t[0];v db=nr(ad(su(b,a),V(0,0,up*.4f)));if(pass)curve(a,da,b,db,wid(1),wid(1)*.5f,rn());else rn();if(lf>0){int m=lf;for(int i=0;i<m;i++){v q=ad(b,V(gs()*.42f,gs()*.42f,gs()*.2f+.05f));if(!pass){int x,y,z;shp(q,&x,&y,&z);sh[y][x][z]+=1;}else{F o=occ(q);v l=nr(su(LP,q));F tp=cl(.5f+gs()*.4f,0,1);leaf(q,.022f+.03f*rn(),(.06f+.94f*o)*(.5f+.6f*tp));}}}return;}
 v e=su(hi,lo);cmpax=e.x>e.y?(e.x>e.z?0:2):(e.y>e.z?1:2);qsort(t,n,sizeof(v),cmp);int k=n*(.32f+.36f*rn());if(k<1)k=1;if(k>n-1)k=n-1;F st=n>1500?.26f:n>60?.32f:.5f;v b=ad(a,mu(su(c,a),st));F L=sqrtf(dt(su(c,a),su(c,a)));b=ad(b,V(gs()*L*.07f,gs()*L*.07f,gs()*L*.04f+up*L*.03f));v db=nr(ad(mu(nr(su(c,b)),1.f),mu(da,.35f)));if(pass)curve(a,da,b,db,wid(n),wid(n)*.93f,rn());else rn();grow(b,db,t,k,dep+1,lf,up);grow(b,db,t+k,n-k,dep+1,lf,up);}
int main(int c,char**A){W=atoi(A[1]);Hh=atoi(A[2]);F fov=atof(A[3])*3.14159f/180;C=V(atof(A[4]),atof(A[5]),atof(A[6]));F pit=atof(A[7])*3.14159f/180;cy=atof(A[8]);int N=atoi(A[9]);F lf=atof(A[10]);LP=V(atof(A[11]),atof(A[12]),atof(A[13]));
 D=nr(V(-C.x*.0f,cosf(pit),sinf(pit)));R=V(1,0,0);U=cr(R,D);f=.5f*W/tanf(fov/2);
 Zb=malloc(4*W*Hh);Lum=calloc(W*Hh,4);Leaf=calloc(W*Hh,4);Dep=malloc(4*W*Hh);for(int i=0;i<W*Hh;i++){Zb[i]=1e9;Dep[i]=1e9;}
 tg=malloc(sizeof(v)*(N+9000));
 for(pass=0;pass<2;pass++){S=777;
  // 冠：四枚の翅（上の二枚が大きい）に見える雲のかたち
  static v cc[400];int nc=0;while(nc<230){int s=rn()<.5f?-1:1;v p;F u=rn()*2-1,w=rn()*2-1,q=rn()*2-1;F rr=u*u+w*w+q*q;if(rr>1||rr<.25f&&rn()<.7f)continue;F K0=rn();
    if(K0<.42f){F X=u*17,Z=w*8.5f,ro=-.10f;p=V(s*(14.5f+X*cosf(ro)-Z*sinf(ro)),q*10,34.5f+X*sinf(ro)+Z*cosf(ro));}
    else if(K0<.62f){F X=u*12,Z=w*3.6f,ro=-.14f;p=V(s*(16+X*cosf(ro)-Z*sinf(ro)),q*8,19.5f+X*sinf(ro)+Z*cosf(ro));}
    else {p=V(u*15,q*13,38+w*10.5f);}
    if(p.z>48.5f-.028f*p.x*p.x-.02f*p.y*p.y)continue;if(nc<7){static const F tx[7][3]={{0,0,48.3f},{-3.6f,1,46.9f},{3.7f,1,46.8f},{0,-4,46.2f},{-7.2f,0,44.9f},{7.3f,0,45.f},{0,4,46}};p=V(tx[nc][0],tx[nc][1],tx[nc][2]);cc[nc++]=p;continue;}int ok=1;for(int i=0;i<nc;i++){v e=su(cc[i],p);e.z*=1.9f;if(dt(e,e)<5.5f)ok=0;}if(!ok&&rn()<.96f)continue;cc[nc++]=p;}
  int n=0;while(n<N){int c0=rn()*nc;F sz=.75f+.9f*hh(c0,11);F a=rn()*6.2832f,r=sqrtf(rn())*2.5f*sz,zz=(1-r*r/(6.6f*sz*sz))*.95f*sz*rn();tg[n++]=ad(cc[c0],V(cosf(a)*r,sinf(a)*r,zz-.3f));}
  // 幹：何本もの茎がねじれ合って一つになる
  int K=26;for(int i=0;i<K;i++){F a=i*2.39996f,r=2.5f*sqrtf((i+.5f)/K);F tw=1.5f;v pr=V(0,0,0);F pw=0;for(int j=0;j<=44;j++){F t=j/44.f,z=t*20.f;F fl=1+2.4f*powf(1-t,5)+.35f*powf(t,3);F an=a+tw*t+.25f*sinf(t*6+i);v p=V(cosf(an)*r*fl,sinf(an)*r*fl*.86f,z);F w=(.95f-.25f*t)*(1+.5f*powf(1-t,4))*(.7f+.6f*hh(i,3));if(j&&pass)seg(pr,p,pw,w,hh(i,7));pr=p;pw=w;}}
  // 枝：方角ごとに太い枝を出し、上へ向かうものは幹の芯から
  F wk=WK;{static int nb[16];static v*bk[16];int M=11;for(int i=0;i<M;i++)nb[i]=0;if(!bk[0])for(int i=0;i<M;i++)bk[i]=malloc(sizeof(v)*(N+1));
   for(int i=0;i<n;i++){v p=tg[i];F hr=sqrtf(p.x*p.x+p.y*p.y);int b;if(hr<11&&p.z>27)b=10;else b=(int)floorf((atan2f(p.y,p.x)+3.1416f)/6.2832f*10)%10;bk[b][nb[b]++]=p;}
   WK=.030f;for(int b=0;b<M;b++){if(!nb[b])continue;F a=(b+.5f)/10*6.2832f-3.1416f;v o,d;if(b==10){o=V(0,0,17);d=V(.05f,0,1);}else{o=V(cosf(a)*1.5f,sinf(a)*1.3f,12.5f+4.f*hh(b,5));d=nr(V(cosf(a)*.75f,sinf(a)*.6f,1));}grow(o,d,bk[b],nb[b],0,lf,1);}}
  // 根：板のように張り、水へ入る
  WK=.075f;static v rt[9000];int nr2=0;for(int i=0;i<2600;i++){F a=rn()*6.2832f,r=7+19*powf(rn(),1.3f);rt[nr2++]=V(cosf(a)*r,sinf(a)*r,-.5f+.25f*gs());}
  for(int q=0;q<14;q++){F a0=q/14.f*6.2832f;static v tt[9000];int k=0;for(int i=0;i<nr2;i++){F a=atan2f(rt[i].y,rt[i].x)-a0;a-=6.2832f*roundf(a/6.2832f);if(fabsf(a)<3.1416f/14)tt[k++]=rt[i];}grow(V(cosf(a0)*3.4f,sinf(a0)*3.f,3.4f),nr(V(cosf(a0),sinf(a0),-.9f)),tt,k,0,0,-.3f);}
  WK=wk;}
 FILE*o=fopen(A[14],"wb");fwrite(Lum,4,W*Hh,o);fwrite(Leaf,4,W*Hh,o);fwrite(Dep,4,W*Hh,o);fclose(o);return 0;}
