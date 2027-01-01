"""腐った実の内側の景色を、立体として計算して描く。python3 inside.py 出力先
   殻の肋（すじ）、実の芯、垂れる繊維、大きな種、入ってきた破れ目。光は破れ目からだけ差す。
   設定：上の世界は、刹那の奈落の根が抱え込む腐った実の中にある。色は赤と黒に、黄土・苔・紫の濁り"""
import sys,math,numpy as np
from numba import njit,prange
from PIL import Image,ImageFilter
OUT=sys.argv[1];SC=float(sys.argv[2]) if len(sys.argv)>2 else 1
W,H=int(2560*SC),int(1060*SC);YA=112;P0,P1=-13,78   # 左右 ±112°、上下 -13〜78°
EY=np.array([0.,4.,10.])
YC=180. if 'back' in sys.argv else 0.   # back＝店の正面がわ（破れ目の反対がわ）の殻。窓の外の絵（outside.py）を撮るときだけ使う
rng=np.random.default_rng(5);PERM=rng.permutation(256);PERM=np.concatenate([PERM,PERM]).astype(np.int64)
@njit(fastmath=True)
def vn(x,y,z,P):
    i=math.floor(x);j=math.floor(y);k=math.floor(z);x-=i;y-=j;z-=k;u=x*x*(3-2*x);v=y*y*(3-2*y);w=z*z*(3-2*z);i=int(i)&255;j=int(j)&255;k=int(k)&255;r=0.
    for a in range(2):
        for b in range(2):
            for c in range(2):
                h=P[(P[(P[(i+a)&255]+j+b)&255]+k+c)&255]/255.;r+=h*(u if a else 1-u)*(v if b else 1-v)*(w if c else 1-w)
    return r*2-1
@njit(fastmath=True)
def fbm(x,y,z,n,P):
    a=.5;s=0.
    for _ in range(n):s+=a*vn(x,y,z,P);x=x*2.03+7.1;y=y*2.03+3.3;z=z*2.03+1.7;a*=.5
    return s
# 芯の繊維の束と、垂れる繊維と、種
CX,CZ=33.,-60.;NC=30
def build():
    S=[]  # 折れ線：点 x,y,z,r
    for i in range(NC):
        a=i/NC*6.283*3+rng.normal(0,.2);t=rng.uniform(1.1,2.4);r0=rng.uniform(.7,2.1);f0=rng.uniform(9,26);f1=rng.uniform(12,42);L=[]
        for k in range(15):
            y=-14+k*6.7;u=k/14;w=3.4+f0*max(0,1-u*3.1)**2.0+f1*max(0,(u-.52)/.48)**1.7;b=a+t*(u-.3)+.25*math.sin(u*9+i)
            L.append((CX+math.cos(b)*w+4*math.sin(u*2.4),y,CZ+math.sin(b)*w,r0*(.75+.35*abs(u-.4)+.15*math.sin(u*17+i*2))))
        S.append(L)
    for i in range(26):   # 天井から芯や地面へ、たるんで渡る細い繊維
        a=rng.uniform(0,6.28);d=rng.uniform(14,62);x=CX+math.cos(a)*d*1.1;z=CZ+math.sin(a)*d*.55;y=rng.uniform(46,72);b=rng.uniform(0,6.28);e=rng.uniform(3,9);x1=CX+math.cos(b)*e;z1=CZ+math.sin(b)*e;y1=rng.uniform(4,44);sg=rng.uniform(3,15);r=rng.uniform(.14,.5)
        S.append([(x+(x1-x)*u,y+(y1-y)*u-sg*4*u*(1-u),z+(z1-z)*u,r*(1+.7*abs(1-2*u))) for u in np.linspace(0,1,15)])
    for i in range(22):   # まっすぐ垂れて、途中で切れている繊維
        a=rng.uniform(-2.6,-.5);d=rng.uniform(40,84);x=math.cos(a)*d;z=math.sin(a)*d;L=rng.uniform(16,46);r=rng.uniform(.16,.7);p=rng.uniform(0,6)
        S.append([(x+math.sin(u*4+p)*1.4,88-(L+24)*u,z+math.cos(u*3+p)*1.2,r*(1.15-.95*u)) for u in np.linspace(0,1,15)])
    D=[]
    for i in range(11):   # 種：芯のまわりに、膜にくるまれて下がる
        a=rng.uniform(0,6.28);d=rng.uniform(6.5,10);D.append((CX+math.cos(a)*d,16+i*3.6,CZ+abs(math.sin(a))*d*.9,rng.uniform(1.5,2.6),rng.uniform(-.35,.35)))
    for x,z,s,q in((-26,-34,4.2,1.1),(-31,-29,3.1,-.7),(52,-20,4.6,.9),(-58,-10,5.2,-1.0),(8,-76,4.4,1.25),(64,-44,3.6,.3)):D.append((x,.9,z,s,q))
    return np.array(S),np.array(D)
SEG,SEED=build()
@njit(fastmath=True)
def gnd(x,z,P):
    r=math.hypot(x*1.,z+2);h=0.
    if r>19:h=.0017*(r-19)**2
    k=min(1.,max(0.,(r-15)/22));d=math.hypot(x-CX,z-CZ);a=math.atan2(z-CZ,x-CX)
    h+=k*(2.4*fbm(x*.045,0.,z*.045,4,P)+1.5*(1-abs(vn(x*.07+4,2.,z*.07,P)))**3)   # くぼみと、しわ
    q=abs(math.sin(a*6.5+2.2*vn(x*.03,5.,z*.03,P)));h+=(1-q)**5*max(0.,5.2-d*.055)*min(1.,max(0.,(r-13)/10))   # 芯から地面へ伸びる太いすじ
    return h
@njit(fastmath=True)
def tear(nx,ny,nz,P):
    """破れ目：0 より小さい所が穴。左奥の、低い所"""
    yaw=math.atan2(nx,-nz);pit=math.asin(max(-1.,min(1.,ny)));u=(yaw+.57)/.37;v=(pit-.47)/.215
    u2=u*.94+v*.34;v2=v*.96-u*.22
    return math.sqrt(u2*u2+v2*v2)-1+.34*fbm(yaw*6,pit*6,3.,4,P)+.16*fbm(yaw*25,pit*25,9.,3,P)
@njit(fastmath=True)
def smin(a,b,k):
    h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25
@njit(fastmath=True)
def sdf(x,y,z,mode,P,S,D):
    """戻り：距離, 種類（0 殻 1 地面 2 芯・繊維 3 種）"""
    best=1e9;kind=0
    if mode!=2:
        X=x/116.;Y=(y+10)/88.;Z=(z+4)/116.;r=math.sqrt(X*X+Y*Y+Z*Z)+1e-9;n0=X/r;n1=Y/r;n2=Z/r
        a=math.atan2(n2,n0);e=math.acos(max(-1.,min(1.,n1)))
        w=.5*fbm(n0*2.2,n1*2.2,n2*2.2,3,P);q=abs(math.sin(a*8.5+w*2.6));rib=(1-q)**3.2*math.sin(min(1.57,e*1.6))
        v=1-abs(fbm(n0*5+w,n1*2.6,n2*5,4,P))*2.6;v=max(0.,v)**5      # 網の目の脈
        pit=max(0.,fbm(n0*7+3,n1*7,n2*7,4,P)-.10)
        d=(1-r)*88.-(rib*13+v*3.2-pit*16+1.6*fbm(n0*15,n1*15,n2*15,4,P)+2.)
        t=tear(n0,n1,n2,P)
        if t<.34:d-= (1-max(0.,t)/.34)**2*5.0*(1 if t>0 else 0)           # 破れた縁は、めくれて厚い
        if t<0:d=max(d,-t*16+.4)
        best=d*.62
        g=(y-gnd(x,z,P))*.62
        if r>.985:g=max(g,(r-.985)*60)   # 地面は実の中だけ
        if g<best:best=g;kind=1
    if mode!=1:
        m=1e9
        for i in range(S.shape[0]):
            # 遠い束は、おおまかに飛ばす
            c=0.;mn=1e9
            for k in range(0,15,2):
                e=math.sqrt((x-S[i,k,0])**2+(y-S[i,k,1])**2+(z-S[i,k,2])**2)-S[i,k,3]
                if e<mn:mn=e
            if mn>16+ (m if m<8 else 8):
                m=min(m,mn-9);continue
            b=1e9
            for k in range(14):
                ax,ay,az,ar=S[i,k,0],S[i,k,1],S[i,k,2],S[i,k,3];bx=S[i,k+1,0]-ax;by=S[i,k+1,1]-ay;bz=S[i,k+1,2]-az;u=((x-ax)*bx+(y-ay)*by+(z-az)*bz)/(bx*bx+by*by+bz*bz)
                u=0. if u<0 else 1. if u>1 else u;e=math.sqrt((x-ax-bx*u)**2+(y-ay-by*u)**2+(z-az-bz*u)**2)-(ar+(S[i,k+1,3]-ar)*u)
                if e<b:b=e
            m=smin(m,b,1.5) if i<30 else smin(m,b,.7)
        if m<3:
            a=math.atan2(z-CZ,x-CX);m-=.55*(1-abs(math.sin(a*11+y*.28+3*vn(x*.1,y*.05,z*.1,P))))**2+.5*fbm(x*.35,y*.12,z*.35,4,P)
        m*=.7
        if m<best:best=m;kind=2
        for i in range(D.shape[0]):
            if mode==2 and i>=11:break
            X=x-D[i,0];Y=y-D[i,1];Z=z-D[i,2];s=D[i,3];c=math.cos(D[i,4]);n=math.sin(D[i,4]);X,Y=X*c-Y*n,X*n+Y*c
            f=1.+.45*max(-1.,min(1.,Y/(s*1.7)));e=(math.sqrt((X*f/s)**2+(Y/(s*1.7))**2+(Z*f/(s*.62))**2)-1)*s*.55
            if e<best:best=e-.06*abs(vn(X*1.5,Y*.4,Z*1.5,P));kind=3
    return best,kind
LX,LY,LZ=-54.,36.,-84.   # 破れ目（光の出る所）
@njit(parallel=True,fastmath=True)
def render(W,H,mode,P,S,D,EY):
    O=np.zeros((H,W,4),np.float32);Zb=np.zeros((H,W),np.float32)
    for j in prange(H):
        pit=math.radians(P1+(P0-P1)*(j+.5)/H)
        for i in range(W):
            yaw=math.radians(YC-YA+2*YA*(i+.5)/W);dx=math.sin(yaw)*math.cos(pit);dy=math.sin(pit);dz=-math.cos(yaw)*math.cos(pit);t=6.;hit=False;kd=0
            for _ in range(190):
                x=EY[0]+dx*t;y=EY[1]+dy*t;z=EY[2]+dz*t;d,kd=sdf(x,y,z,mode,P,S,D)
                if d<.0016*t:hit=True;break
                t+=max(d,.02)
                if t>210:break
                if mode==2 and (y+dy*d<gnd(x,z,P)-.2 or (x/116.)**2+((y+10)/88.)**2+((z+4)/116.)**2>.93):break
            if not hit:
                if mode!=2:O[j,i,3]=0
                continue
            e=.0022*t+.03;g=np.zeros(3)
            g[0]=sdf(x+e,y,z,mode,P,S,D)[0]-sdf(x-e,y,z,mode,P,S,D)[0];g[1]=sdf(x,y+e,z,mode,P,S,D)[0]-sdf(x,y-e,z,mode,P,S,D)[0];g[2]=sdf(x,y,z+e,mode,P,S,D)[0]-sdf(x,y,z-e,mode,P,S,D)[0];g/=math.sqrt((g*g).sum())+1e-9
            lx=LX-x;ly=LY-y;lz=LZ-z;ld=math.sqrt(lx*lx+ly*ly+lz*lz);lx/=ld;ly/=ld;lz/=ld
            nl=g[0]*lx+g[1]*ly+g[2]*lz
            sh=1.
            if nl>-.1 :
                s=1.2
                for _ in range(38):
                    q=sdf(x+g[0]*.5+lx*s,y+g[1]*.5+ly*s,z+g[2]*.5+lz*s,0,P,S,D)[0]
                    if q<sh*s/9:sh=max(0.,9*q/s)
                    s+=max(.5,q*1.25)
                    if s>ld-9 or sh<.01:break
            ao=0.
            for k in range(1,6):q=k*k*.55;ao+=max(0.,q-sdf(x+g[0]*q,y+g[1]*q,z+g[2]*q,mode,P,S,D)[0]*1.4)/q/5
            ao=max(0.,1-1.05*ao)
            # 店の灯りが、まわりの地面へすこし
            sx=0-x;sy=2.5-y;sz=2-z;sd=math.sqrt(sx*sx+sy*sy+sz*sz);sl=max(0.,(g[0]*sx+g[1]*sy+g[2]*sz)/sd)*math.exp(-sd/20)*1.1
            k0=fbm(x*.03+5,y*.03,z*.03,4,P);k1=fbm(x*.05,y*.05+9,z*.05,4,P);k2=fbm(x*.5,y*.5,z*.5,3,P)
            a0,a1,a2=.34,.125,.10                                  # 赤黒
            m=min(1.,max(0.,k0*2.6-.15))*.7;a0+=(.50-a0)*m;a1+=(.33-a1)*m;a2+=(.15-a2)*m      # 黄土
            m=min(1.,max(0.,k1*3.0-.25))*.65;a0+=(.20-a0)*m;a1+=(.23-a1)*m;a2+=(.11-a2)*m  # 苔
            m=min(1.,max(0.,-k1*3.0-.3))*.5;a0+=(.25-a0)*m;a1+=(.11-a1)*m;a2+=(.24-a2)*m  # 紫
            if kd==3:a0,a1,a2=.52,.34,.20
            f=.82+.5*k2;a0*=f;a1*=f;a2*=f
            di=max(0.,nl)*sh*(5200./(ld*ld+900))*1.0;rim=max(0.,1-abs(g[0]*dx+g[1]*dy+g[2]*dz))**3*sh*(3000./(ld*ld+900))
            am=(.075+.085*max(0.,g[1]*.5+.5))*ao
            c0=a0*(di*2.55+am*.95+sl*1.5)+rim*.34;c1=a1*(di*1.72+am*.62+sl*.72)+rim*.17;c2=a2*(di*1.25+am*.95+sl*.3)+rim*.09
            # 光の差す空気
            fg=1-math.exp(-t/150.);ca=max(0.,(dx*(LX-EY[0])+dy*(LY-EY[1])+dz*(LZ-EY[2]))/math.sqrt((LX-EY[0])**2+(LY-EY[1])**2+(LZ-EY[2])**2));h=.02+.42*ca**9+.5*ca**60
            c0+=(h*.62-c0*.35)*fg;c1+=(h*.235-c1*.35)*fg;c2+=(h*.16-c2*.35)*fg
            O[j,i,0]=c0;O[j,i,1]=c1;O[j,i,2]=c2;O[j,i,3]=1;Zb[j,i]=t
    return O,Zb
def tone(c):c=np.maximum(0,c)*1.25;return np.clip(c/(1+c*.42),0,1)**(1/1.28)   # 暗い所は、しっかり暗く
def save(O,f,q=86):
    from scipy.ndimage import binary_dilation
    a=O[...,3:];im=np.concatenate([tone(O[...,:3])*255,a*255],2).astype(np.uint8);i=Image.fromarray(im,'RGBA');i=i.resize((int(2560*SC/2)*2//2,H//2),Image.LANCZOS) if False else i;i.save(f);return i
def outside(im,R):
    """破れ目の向こう：ほかの腐った実と、垂れる根。龍の世界の刹那の奈落の絵（map-roots、map-rotten）"""
    w,h=im.size;px=lambda yaw,pit:(int((yaw+YA)/(2*YA)*w),int((P1-pit)/(P1-P0)*h));g=np.zeros((h,w,3),np.float32);yy,xx=np.mgrid[0:h,0:w];cx,cy=px(-31,19);d=np.hypot((xx-cx)/(w*.11),(yy-cy)/(h*.16));k=np.exp(-d**2*1.1)[...,None];g=np.array([96,26,18])+(np.array([255,178,112])-np.array([96,26,18]))*k
    b=Image.fromarray(g.astype(np.uint8)).convert('RGBA');q=np.random.default_rng(11);rt=Image.open(R+'map-roots.webp').convert('RGBA');ft=Image.open(R+'map-rotten.webp').convert('RGBA');rw,rh=rt.size;fw,fh=ft.width//4,ft.height//2
    def tint(i,a,c=(190,92,58)):
        m=np.asarray(i).astype(np.float32);m[...,:3]=m[...,:3]*(1-a)+np.array(c)*a;return Image.fromarray(m.astype(np.uint8),'RGBA')
    def hang(x0,w0,a,len_):   # くねりながら先の細る根
        o=rt.crop((int(q.uniform(0,.5)*rw),int(q.integers(3))*rh//3+rh//18,rw,0)) if False else None
        k=int(q.integers(3));u=int(q.uniform(0,.45)*rw);o=np.asarray(rt.crop((u,k*rh//3,u+rw//2,(k+1)*rh//3)).rotate(90,expand=True).resize((64,h),Image.LANCZOS));L=int(h*len_);O=np.zeros((h,w,4),np.uint8);p=q.uniform(0,6,2)
        for y in range(L):
            t=y/h;c=x0+w*.0035*math.sin(t*11+p[0])+w*.0016*math.sin(t*29+p[1]);ww=max(1.5,w0*(1-.75*(y/L)**2)*(1+.18*math.sin(t*40+p[1])));l=int(c-ww/2);n=max(2,int(ww));X=np.linspace(6,57,n).astype(int);l=max(0,min(w-n-1,l));O[y,l:l+n]=o[y,X]
        b.alpha_composite(tint(Image.fromarray(O,'RGBA').filter(ImageFilter.GaussianBlur(.6)),a),(0,0))
    for far in(2,1,0):
        for i in range((16,11,6)[2-far] if True else 0):hang(px(q.uniform(-60,-4),0)[0],w*(q.uniform(.001,.0022),q.uniform(.002,.0042),q.uniform(.004,.0085))[2-far],(.72,.5,.16)[2-far],q.uniform(.72,.97) if i%3 else 1)
        for i in range((9,6,4)[2-far]):
            s_=int(w*(q.uniform(.008,.014),q.uniform(.014,.024),q.uniform(.032,.048))[2-far]);n=int(q.integers(8));o=ft.crop(((n%4)*fw,(n//4)*fh,(n%4+1)*fw,(n//4+1)*fh)).resize((s_,s_),Image.LANCZOS);x,y=px(q.uniform(-52,-13),q.uniform(8,23));b.alpha_composite(tint(o,(.62,.42,.08)[2-far]),(x,y))
    b.alpha_composite(im);return b
if __name__=='__main__':
    import time;R=sys.argv[3] if len(sys.argv)>3 else '/tmp/rw2/ryu-world/assets/images/'
    if YC:O,Z=render(W,H,1,PERM,SEG,SEED,EY);i=save(O,f'{OUT}/wallB.png').convert('RGBA');b=Image.new('RGBA',i.size,(58,18,16,255));b.alpha_composite(i);b.convert('RGB').save(f'{OUT}/wallB.png');sys.exit()
    for n,m in(('wall',1),('core',2)):
        t=time.time();O,Z=render(W,H,m,PERM,SEG,SEED,EY);i=save(O,f'{OUT}/{n}.png');m==1 and outside(i,R).convert('RGB').save(f'{OUT}/{n}.png');print(n,round(time.time()-t,1),O[...,3].mean())
