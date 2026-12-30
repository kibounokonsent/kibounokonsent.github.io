# 人外舞踏会の広間（城）。手前に長い卓が四つ（遊ぶ席）、まんなかに寄木の踊り場、まわりと側廊に丸い卓。二階に桟敷、奥に天蓋と玉座
import sys
_a=sys.argv;sys.argv=['x','none'];import w3
from w3 import *
sys.argv=_a;_l=w3._l
STO=lambda:mat('hstone','#5a4c48',.75,tile=(.9,.42,.012,.5,'#4a3e3b','#1c1413',(pi/2,0,0)),dirt=.8)
FLR=lambda:mat('hfl','#a08c78',.14,check=(.62,'#120608'))
XN=5.6;XA=9.0;Y0=-4.6;RO=2.15;RZ=8.45;Y1=27.6;ZS=7.0;ZA=12.4;BAY=4.6
WEB=lambda:mat('hweb','#8d7470',.8,col2='#6f5653',nscale=1.4)
RIB=lambda:mat('hrib','#2a2020',.6,col2='#181112',nscale=3)
def vz(x):
    a=abs(x)/XN;c=.85;r=1+c;return ZS+(ZA-ZS)*math.sqrt(max(0,r*r-(a+c)**2))/math.sqrt(r*r-c*c)
def arch(yc,hw,zs,za,n=9):
    """尖った孔の形（足もとから）"""
    p=[(yc-hw,0),(yc-hw,zs)]
    for k in range(1,n+1):
        a=1-k/n;c=.8;r=1+c;p.append((yc-hw*a,zs+(za-zs)*math.sqrt(max(0,r*r-(a+c)**2))/math.sqrt(r*r-c*c)))
    return p+[(2*yc-y,z) for y,z in p[::-1][1:]]
def cut(loops,m,loc,rot):
    me=bpy.data.curves.new('cw','CURVE');me.dimensions='2D';me.fill_mode='FRONT'
    for L in loops:
        q=me.splines.new('POLY');q.points.add(len(L)-1);q.use_cyclic_u=True
        for p,c in zip(q.points,L):p.co=(c[0],c[1],0,1)
    o=bpy.data.objects.new('cw',me);bpy.context.scene.collection.objects.link(o);me.materials.append(m);o.location=loc;o.rotation_euler=rot;return o
def ltable(cx,cy,hw,hd,seed,H=.75):
    r=random.Random(seed);n=200;ph=[r.random()*6.28 for _ in range(4)];rc=.10;per=[]
    P=[(hw-rc,-hd,0,-1),(hw,-hd+rc,1,0),(hw,hd-rc,1,0),(hw-rc,hd,0,1),(-hw+rc,hd,0,1),(-hw,hd-rc,-1,0),(-hw,-hd+rc,-1,0),(-hw+rc,-hd,0,-1)]
    for i in range(8):
        a=P[i];b=P[(i+1)%8];L=math.hypot(b[0]-a[0],b[1]-a[1]);k=max(4,round(L/.045))
        for j in range(k):
            t=j/k;nx=a[2]+(b[2]-a[2])*t;ny=a[3]+(b[3]-a[3])*t;q=math.hypot(nx,ny) or 1;per.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,nx/q,ny/q))
    n=len(per);per.append(per[0]);N=n+1;sl=[0]
    for i in range(n):sl.append(sl[-1]+math.hypot(per[i+1][0]-per[i][0],per[i+1][1]-per[i][1]))
    prof=[(-.03,H),(0,H-.004),(.008,H-.02)]+[(None,H-.02-(H-.05)*t/9) for t in range(1,10)];v=[(0,0,H)];uv=[(0,0)];f=[]
    for o,h in prof:
        for i,(x,y,nx,ny) in enumerate(per):
            if o is None:
                t=(H-h)/H;w=sum(math.sin(2*pi*k*i/n+p)*q for k,p,q in zip((31,47,19,73),ph,(.5,.4,.3,.25)));d=.012+.045*t+.05*w*t**.8
            else:d=o
            v.append((x+nx*d,y+ny*d,h));uv.append((1+sl[i],1+h))
    for i in range(n):f.append((0,1+i,2+i))
    for r_ in range(len(prof)-1):
        for i in range(n):f.append((1+r_*N+i,1+(r_+1)*N+i,2+(r_+1)*N+i,2+r_*N+i))
    o=mesh(v,f,mat('cloth','#1a090d',.8),True);o.location=(cx,cy,0);grid(o,uv,lambda p:p.index>=n+2*n)
    # 上に重ねる白布。端は、短く垂らす
    v=[(0,0,H+.002)];f=[]
    for d,h in((-.03,H+.002),(.010,H+.001),(.028,H-.02),(.050,H-.10),(.072,H-.20)):
        for i in range(n):x,y,nx,ny=per[i];e=d+(H-h)*.03*math.sin(2*pi*31*i/n+ph[0]);v.append((x+nx*e,y+ny*e,h-(.03*abs(math.sin(2*pi*9*i/n)) if h<H-.15 else 0)))
    for i in range(n):
        j=(i+1)%n;f.append((0,1+i,1+j))
        for k in range(4):f.append((1+k*n+i,1+(k+1)*n+i,1+(k+1)*n+j,1+k*n+j))
    mesh(v,f,LINEN(),True).location=(cx,cy,0)
    # 中央に通した赤い布
    m=VELVET();quad((cx-hw+.01,cy-.13,H+.005),(cx+hw-.01,cy-.13,H+.005),(cx+hw-.01,cy+.13,H+.005),(cx-hw+.01,cy+.13,H+.005),m)
def hchair(x,y):
    w=mat('chair','#0b0607',.3);v=mat('seat','#22060a',.8);box((x,y+.0,.46),(.5,.46,.05),w,.01);box((x,y,.5),(.44,.4,.05),v,.02)
    for s in(-1,1):
        box((x+s*.22,y-.19,.22),(.05,.05,.44),w,.006);box((x+s*.23,y+.21,.72),(.055,.055,1.44),w,.008);ball((x+s*.23,y+.21,1.49),.038,BRASS())
    box((x,y+.215,1.02),(.4,.03,.72),v,.01);box((x,y+.21,1.42),(.46,.045,.10),w,.01);box((x,y+.21,.63),(.46,.045,.06),w,.006)
def wheel(c,R=1.25,n=10,p=8):
    x,y,z=c;i=IRON();b=BRASS()
    for h,r in((0,.022),(.09,.014)):tube([(x+R*math.cos(a*pi/14),y+R*math.sin(a*pi/14),z+h) for a in range(28)],r,i,smooth=False,cyclic=True)
    for a in range(4):t=a*pi/4;cyl((x-R*math.cos(t),y-R*math.sin(t),z),(x+R*math.cos(t),y+R*math.sin(t),z),.012,i)
    lathe([(0,-.18),(.05,-.12),(.11,-.02),(.11,.05),(.04,.12),(.02,.3),(0,.3)],b,c,24)
    for a in range(5):t=a*2*pi/5;cyl((x+R*math.cos(t),y+R*math.sin(t),z+.09),(x,y,z+1.25),.008,i)
    cyl((x,y,z+1.2),(x,y,ZA),.012,i)
    for a in range(n):
        t=2*pi*(a+.5)/n;q=(x+R*math.cos(t),y+R*math.sin(t));lathe([(0,0),(.02,0),(.055,.02),(.06,.03),(.02,.03),(0,.03)],b,(*q,z+.09),16);candle(*q,z+.115,.17,.016,p)
def banner(s,y,seed):
    x=s*(XN-.60);w=.42;v=[];f=[];nx=16;nz=14;r=random.Random(seed);p=r.random()*6
    for j in range(nz+1):
        for i in range(nx+1):
            u=i/nx*2-1;t=j/nz;zb=3.35-.42*(1-abs(u));z=6.6+(zb-6.6)*t
            v.append((x-s*(.02+.035*t*math.sin(u*7+p+t*2)+.04*t),y+u*w,z))
    for j in range(nz):
        for i in range(nx):q=j*(nx+1)+i;f.append((q,q+1,q+nx+2,q+nx+1) if s<0 else(q,q+nx+1,q+nx+2,q+1))
    mesh(v,f,VELVET(),True);g=mat('trim','#8a5e28',.6)
    for e in(-1,1):tube([(x-s*.05,y+e*(w-.05),6.55),(x-s*.075,y+e*(w-.05),5.0),(x-s*.10,y+e*(w-.05),3.42)],.014,g)
    tube([(x-s*.10,y-w,3.35),(x-s*.10,y,2.93),(x-s*.10,y+w,3.35)],.02,g,smooth=False);cyl((x-s*.06,y-w-.12,6.62),(x-s*.06,y+w+.12,6.62),.022,BRASS())
def pier(s,y):
    """束ね柱。太い芯のまわりに、細い柱が八本。内側の三本は天井まで伸びる"""
    m=RIB();st=STO();x=s*XN
    lathe([(0,0),(.62,0),(.62,.35),(.56,.42),(.50,.62),(.40,.74),(.38,.8),(.38,ZS)],st,(x,y,0),16)
    for a in range(8):
        t=a*pi/4+pi/8;px,py=x+.40*math.cos(t),y+.40*math.sin(t);inn=-s*math.cos(t)>.2;top=ZS if inn else 4.9
        lathe([(0,.62),(.13,.62),(.13,.7),(.085,.8),(.08,top-.32),(.10,top-.3),(.085,top-.26),(.15,top-.04),(.16,top),(0,top)],m,(px,py,0),10)
        if inn:lathe([(.08,4.7),(.11,4.74),(.11,4.82),(.08,4.86)],m,(px,py,0),10)
GLD=lambda:mat('trim','#8a5e28',.6)
def flame(x,y,z):
    """動かない灯。遠くの卓と壁の分（数が多いので、炎の絵は置かない）"""
    q=_l([(0,0),(.015,.022),(.010,.055),(0,.085)],mat('hflame','#ffb050',.5,emit=9),(x,y,z),5);q.visible_shadow=False
def blooms(c,r,h,n,seed,sz=.05):
    """花を盛る。小さな玉を、こんもりと"""
    q=random.Random(seed);x,y,z=c;ms=[mat('rose','#8c0c1a',.7),mat('rosew','#6e0a18',.7),mat('rosev','#1a0818',.7),mat('leaf','#1d2a14',.8)];P={0:[],1:[],2:[],3:[]}
    for i in range(n):
        a=i*2.4+q.random()*.5;k=math.sqrt((i+.5)/n);P[3 if i%5==4 else 2 if i%7==3 else 1 if i%4==1 else 0].append((x+r*k*math.cos(a),y+r*k*math.sin(a),z+h*(1-k*k)+q.random()*.02,sz*(.8+.45*q.random())))
    for k,L in P.items():
        v=[];f=[]
        for bx,by,bz,b in L:
            o=len(v);v+= [(bx,by,bz+b)]+[(bx+b*math.cos(t*pi/3),by+b*math.sin(t*pi/3),bz+b*.15) for t in range(6)]+[(bx+b*.6*math.cos(t*pi/3+.5),by+b*.6*math.sin(t*pi/3+.5),bz+b*.72) for t in range(6)]+[(bx,by,bz-b*.6)]
            for t in range(6):
                j=(t+1)%6;f+=[(o,o+7+t,o+7+j),(o+7+t,o+1+t,o+1+j),(o+7+t,o+1+j,o+7+j),(o+13,o+1+j,o+1+t)]
        if v:mesh(v,f,ms[k],True)
def rtable(x,y,seed,R=.48,H=.75,near=False):
    """丸い卓。床までの黒い布に、短い白布を重ねる。まんなかに花と灯、杯が三つ"""
    r=random.Random(seed);n=40;ph=[r.random()*6.28 for _ in range(3)];pf=[(R,H),(R+.012,H-.02),(None,.5),(None,.24),(None,.015)];v=[(0,0,H)];uv=[(0,0)];f=[]
    for o,h in pf:
        for a in range(n+1):
            t=2*pi*a/n;d=o if o else R+.02+.07*(H-h)/H+.035*((H-h)/H)**.7*(math.sin(10*t+ph[0])+.5*math.sin(7*t+ph[1]));v.append((d*math.cos(t),d*math.sin(t),h));uv.append((1+a/n*2*pi*R*1.2,1+h))
    N=n+1
    for a in range(n):f.append((0,1+a,2+a))
    for i in range(len(pf)-1):
        for a in range(n):f.append((1+i*N+a,1+(i+1)*N+a,2+(i+1)*N+a,2+i*N+a))
    o=mesh(v,f,mat('cloth','#1a090d',.8),True);o.location=(x,y,0);grid(o,uv,lambda p:p.index>=2*n)
    v=[(0,0,H+.004)];f=[]
    for d,h in((R+.006,H+.004),(R+.030,H-.018),(R+.066,None)):
        for a in range(n):t=2*pi*a/n;e=d+(.010*math.sin(10*t+ph[2]) if h is None else 0);v.append((x*0+e*math.cos(t),e*math.sin(t),h if h else H-.12-.035*abs(math.sin(4*t+ph[2]))))
    for a in range(n):
        j=(a+1)%n;f.append((0,1+a,1+j))
        for i in(0,1):f.append((1+i*n+a,1+(i+1)*n+a,1+(i+1)*n+j,1+i*n+j))
    mesh(v,f,LINEN(),True).location=(x,y,0);b=BRASS();_l([(0,0),(.06,0),(.02,.02),(.014,.16),(.05,.2),(0,.2)],b,(x,y,H),8);blooms((x,y,H+.2),.115,.09,15,seed)
    for a in range(3):
        t=a*2*pi/3+seed;q=(x+.2*math.cos(t),y+.2*math.sin(t));cw=mat('wax','#f1e2bf',.4);_l([(0,0),(.012,0),(.012,.13+.03*a),(0,.13+.03*a)],cw,(*q,H),6);flame(*q,H+.13+.03*a)
        t+=1;_l([(0,0),(.03,0),(.004,.01),(.004,.09),(.034,.12),(.03,.18)],SILVER(),(x+.34*math.cos(t),y+.34*math.sin(t),H),6)
    light((x,y,H+.42),7,'#ffb070',.05)
def gchair(x,y,a):
    """黒塗りの小椅子。暗がりに沈むように"""
    b=mat('chair','#0b0607',.3);c,s=math.cos(a),math.sin(a);T=lambda u,w:(x+u*c-w*s,y+u*s+w*c);B=lambda u,w,z,q,m:box((*T(u,w),z),q,m,0,(0,0,a))
    for u in(-1,1):B(u*.17,-.16,.22,(.025,.025,.44),b);B(u*.17,.17,.47,(.025,.025,.94),b);B(u*.06,.175,.70,(.014,.014,.4),b)
    B(0,0,.45,(.39,.38,.03),b);B(0,-.005,.475,(.35,.34,.035),mat('seat','#22060a',.8));B(0,.175,.92,(.37,.03,.05),b);B(0,.175,.53,(.34,.02,.025),b)
def loge(s,yc,hw,seed):
    """二階の桟敷。張り出した床、鉄の手すり、幕の飾り"""
    x0=XN-.55;z=3.15;P=[(yc-hw+2*hw*k/16,x0-.42*math.sin(pi*k/16)) for k in range(17)];v=[];f=[]
    for y,x in P:v+=[(s*x,y,z),(s*7.0,y,z),(s*x,y,z-.24),(s*7.0,y,z-.24)]
    for k in range(16):a=k*4;f+=[(a,a+4,a+5,a+1),(a+2,a+3,a+7,a+6),(a,a+2,a+6,a+4)]
    mesh(v,f,RIB(),False);g=GLD();ir=IRON()
    for h,r in((0,.035),(-.24,.03),(1.0,.032)):tube([(s*(x-.02),y,z+h) for y,x in P],r,g if h<1 else BRASS(),smooth=False)
    for k in range(33):
        t=k/32;y=yc-hw+2*hw*t;x=x0-.42*math.sin(pi*t);cyl((s*x,y,z),(s*x,y,z+1.0),.011,ir)
        if k%2==0 and k<32:tube([(s*x,y+.06+.05*math.cos(q*pi/4),z+.55+.13*math.sin(q*pi/4)) for q in range(8)],.007,ir,smooth=False,cyclic=True)
    # 幕：手すりから四つ、たるませる。下に金の房
    V=VELVET()
    for j in range(4):
        v=[];f=[];lo=[];nx=12
        for i in range(nx+1):
            u=i/nx;t=(j+u)/4;y=yc-hw+2*hw*t;x=x0-.42*math.sin(pi*t)-.045;d=.16+.40*math.sin(pi*u)
            for q in range(5):w=q/4;v.append((s*(x-.03*math.sin(q*2.2+u*3)-.02*w),y,z+1.0-d*w))
            lo.append((s*(x-.04),y,z+1.0-d))
        for i in range(nx):
            for q in range(4):a=i*5+q;f.append((a,a+1,a+6,a+5))
        mesh(v,f,V,True);tube(lo,.022,g,smooth=False)
    for j in range(5):
        t=j/4;y=yc-hw+2*hw*t;x=x0-.42*math.sin(pi*t)-.07;blooms((s*x,y,z+.93),.10,.07,9,seed+j,.05);_l([(0,0),(.03,.02),(.022,.10),(.008,.12),(.006,.3),(0,.3)],g,(s*x,y,z+.42),6)
    for q in(-1,1):light((s*(x0+.5),yc+q*.9,z+1.9),16,'#ffa860',.1)
def mirror(s,y):
    """壁の大鏡。金の額"""
    L=[(a,b+1.0) for a,b in arch(y,.70,3.0,4.0,8)];x=s*(XA-.05);f=tuple(range(len(L)));mesh([(x,a,b) for a,b in L],[f if s<0 else f[::-1]],mat('mirror','#b9b2ad',.1,1));g=BRASS();tube([(x-s*.04,a,b) for a,b in L],.075,g,smooth=False,cyclic=True)
    tube([(x-s*.06,y+(a-y)*1.13,b+(.10 if b>2 else -.10)) for a,b in L],.03,g,smooth=False,cyclic=True);ball((x-s*.08,y,5.16),.13,g)
def rosette(cy,R=3.72):
    """踊り場。黒い木の寄木（ヴェルサイユ張りふうの、斜めの籠目）を、細い金の輪で囲む。まんなかは、サタンの魔法陣のためにあけておく"""
    M=[mat('pqa','#2a1210',.16),mat('pqb','#170a0b',.16),mat('pqc','#070405',.16)];F={0:[],1:[],2:[]};r0=R-.26
    def clip(P):
        """円の中だけ残す。はみ出す角は、円周へ寄せる"""
        if all(math.hypot(*p)>r0 for p in P):return None
        return [(p if math.hypot(*p)<=r0 else (p[0]*r0/math.hypot(*p),p[1]*r0/math.hypot(*p))) for p in P]
    S=.80;w=.05;n=int(R/S)+2;c45=math.sqrt(.5)
    for i in range(-n,n+1):
        for j in range(-n,n+1):
            cx,cy_=i*S,j*S;h=S/2;I=h-w
            def put(k,P):
                Q=clip([(cx+x,cy_+y) for x,y in P])
                if Q:F[k].append([(x*c45-y*c45,cy+x*c45+y*c45,.007) for x,y in Q])
            for P in([(-h,-h),(h,-h),(I,-I),(-I,-I)],[(h,-h),(h,h),(I,I),(I,-I)],[(h,h),(-h,h),(-I,I),(I,I)],[(-h,h),(-h,-h),(-I,-I),(-I,I)]):put(2,P)
            put(0 if (i+j)%2 else 1,[(-I,-I),(I,-I),(I,I),(-I,I)])
    pt=lambda r,t:(r*math.cos(t),cy+r*math.sin(t),.007);g=[];N=96
    for i in range(N):
        a,b=2*pi*i/N,2*pi*(i+1)/N
        for u,v_,L in((r0-.03,r0+.02,g),(r0+.02,R-.05,F[2]),(R-.05,R,g)):L.append([(x,y,.009 if L is g else .008) for x,y,_ in(pt(u,a),pt(v_,a),pt(v_,b),pt(u,b))])
    for m,L in((M[0],F[0]),(M[1],F[1]),(M[2],F[2]),(GLD(),g)):
        v=[];f=[]
        for P in L:o=len(v);v+=P;f.append(tuple(range(o,o+len(P))))
        mesh(v,f,m,False)
def canopy(y):
    """玉座の天蓋。冠から、赤い幕が左右へひらいて落ちる"""
    V=VELVET();g=GLD();b=BRASS();zt=5.75;zb=.45
    for s in(-1,1):
        nx=54;nz=22;v=[];f=[]
        for j in range(nz+1):
            t=j/nz;z=zt+(zb-zt)*t;k=min(1,t/.62);out=.55+1.95*math.sin(k*pi/2)**1.4-(.25*max(0,t-.62)/.38);inn=.02+1.42*k**2.2-(.12*max(0,t-.62)/.38);pin=math.exp(-((t-.62)/.07)**2)
            for i in range(nx+1):u=i/nx;c=(inn+out)/2+(u-.5)*(out-inn)*(1-.45*pin);v.append((s*c,y-.10-.075*math.sin(u*9*2*pi+t*2)*(.4+.6*t)-.30*(1-t)*(1-u*.4),z))
        for j in range(nz):
            for i in range(nx):q=j*(nx+1)+i;f.append((q,q+1,q+nx+2,q+nx+1))
        mesh(v,f,V,True);tube([v[j*(nx+1)] and (v[j*(nx+1)][0],v[j*(nx+1)][1]-.03,v[j*(nx+1)][2]) for j in range(nz+1)],.03,g,smooth=False);z=zt+(zb-zt)*.62
        tube([(s*1.25,y-.2,z+.05),(s*1.8,y-.28,z-.05),(s*2.45,y-.16,z+.10)],.035,g);_l([(0,0),(.07,.03),(.05,.28),(.02,.33),(0,.36)],g,(s*1.8,y-.32,z-.42),8)
    quad((-1.9,y+.12,zb),(1.9,y+.12,zb),(1.2,y+.12,zt),(-1.2,y+.12,zt),mat('carpet','#5c0a12',.95))
    P=[(.95*math.cos(pi+pi*k/14),y+.1+.72*math.sin(pi+pi*k/14)) for k in range(15)]
    for h,r in((0,.05),(.24,.035)):tube([(a,c,zt+h) for a,c in P],r,b,smooth=False)
    v=[];f=[]
    for a,c in P:v+=[(a,c,zt),(a,c,zt+.24)]
    for k in range(14):f.append((2*k,2*k+2,2*k+3,2*k+1))
    mesh(v,f,V,False)
    for k in range(0,15,2):a,c=P[k];h=.5-.02*abs(k-7);_l([(0,0),(.05,.03),(.035,.12),(.06,.2),(0,h)],b,(a,c,zt+.24),6)
    for k in range(14):
        a,c=P[k];e,d=P[k+1];tube([(a,c-.02,zt-.03),((a+e)/2,(c+d)/2-.04,zt-.30),(e,d-.02,zt-.03)],.018,g)
def band(cy,z):
    """楽団の台の上：蓋をあけたグランドピアノ、金の竪琴、譜面台"""
    k=mat('soot2','#0a0506',.12);b=BRASS();g=GLD();S=[(-.72,-.45),(.72,-.45),(.72,.35),(.62,.62),(.38,.72),(.20,.86),(.10,1.12),(-.12,1.34),(-.45,1.38),(-.66,1.22),(-.72,.95)];S=[(-x*.8,y*.8) for x,y in S];ox,oy=-.75,cy-.15
    for h,t in((z+.72,.24),):
        n=len(S);v=[(ox+x,oy+y,h-t/2) for x,y in S]+[(ox+x,oy+y,h+t/2) for x,y in S];mesh(v,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],k)
    tl=math.radians(38);v=[(ox-.576+(x+.576)*math.cos(tl),oy+y,z+.85+(x+.576)*math.sin(tl)) for x,y in S];mesh(v,[tuple(range(n))],k);cyl((ox+.35,oy+.1,z+.85),(ox+.25,oy+.1,z+1.46),.01,b)
    box((ox,oy-.46,z+.66),(1.12,.22,.06),k,0);box((ox,oy-.48,z+.70),(1.02,.13,.025),mat('wax','#f1e2bf',.4),0);box((ox,oy-.95,z+.44),(.6,.3,.08),VELVET(),0)
    for x,y in((-.46,-.3),(.46,-.3),(.1,.85)):cyl((ox+x,oy+y,z),(ox+x,oy+y,z+.62),.035,k)
    hx,hy=1.05,cy+.35;P=[(hx-.38,hy,z+.12),(hx+.10,hy,z+.05),(hx+.36,hy,z+.55),(hx+.42,hy,z+1.25),(hx+.18,hy,z+1.56),(hx-.12,hy,z+1.44),(hx-.38,hy,z+1.68)];tube(P,.045,g);cyl((hx-.38,hy,z),(hx-.38,hy,z+1.72),.04,g);ball((hx-.38,hy,z+1.76),.07,g);box((hx-.05,hy,z+.06),(.75,.34,.1),g,0)
    for i in range(9):q=i/8;cyl((hx-.30+.58*q,hy,z+.16+.35*q),(hx-.30+.58*q,hy,z+1.52-.02*q-.10*math.sin(q*pi)),.004,b)
    for x in(.15,.62):
        cyl((x,cy-1.0,z),(x,cy-1.0,z+1.0),.014,b);box((x,cy-1.0,z+1.12),(.42,.02,.30),b,0,(.35,0,0));box((x,cy-1.02,z+1.13),(.34,.01,.24),mat('wax','#f1e2bf',.4),0,(.35,0,0))
def urn(x,y,z,seed):
    """花を盛った、背の高い器"""
    b=BRASS();lathe([(0,0),(.26,0),(.26,.07),(.18,.1),(.16,.9),(.24,.96),(.24,1.02),(0,1.02)],RIB(),(x,y,z),20);lathe([(0,0),(.12,0),(.05,.08),(.06,.14),(.22,.34),(.25,.48),(.22,.5),(0,.46)],b,(x,y,z+1.02),24);blooms((x,y,z+1.52),.40,.42,60,seed,.082)
def grand(c,R):
    """玉飾りの大きな吊り燭台。二段の輪に火、上の冠から玉の綱が落ちる"""
    x,y,z=c;b=BRASS();cr=mat('hcry','#ffd9a8',.2,emit=.9);lathe([(0,-1.0),(.06,-.96),(.10,-.86),(.05,-.76),(.16,-.62),(.26,-.42),(.16,-.16),(.06,-.05),(.09,.1),(.05,.3),(.12,.55),(.05,.75),(.05,1.5),(.16,1.62),(.12,1.72),(0,1.74)],b,c,24);cyl((x,y,z+1.7),(x,y,ZA),.02,IRON())
    for r,h,n in((R,0,14),(R*.6,.62,8)):
        for d,t in((0,.034),(.10,.016)):tube([(x+r*math.cos(k*pi/18),y+r*math.sin(k*pi/18),z+h-d) for k in range(36)],t,b,smooth=False,cyclic=True)
        for a in range(n):
            t=2*pi*a/n;ca,sa=math.cos(t),math.sin(t);q=(x+r*ca,y+r*sa);t2=t+pi/n
            _l([(0,0),(.03,0),(.085,.05),(.085,.065),(.03,.05),(.03,.1),(0,.1)],b,(*q,z+h+.02),10);candle(*q,z+h+.12,.22,.018,9);tube([(x+.12*ca,y+.12*sa,z+1.6),(x+r*.38*ca,y+r*.38*sa,z+h+.42+.2*(h<.1)),(x+r*ca,y+r*sa,z+h+.04)],.013,cr)
            tube([(x+r*ca,y+r*sa,z+h-.08),(x+r*math.cos(t2),y+r*math.sin(t2),z+h-.30),(x+r*math.cos(t+2*t2-2*t),y+r*math.sin(t+2*t2-2*t),z+h-.08)],.012,cr)
            _l([(0,0),(.025,.05),(.0,.16)],cr,(*q,z+h-.27),6)
            if h==0:tube([(x+r*ca,y+r*sa,z-.06),(x+r*.55*ca,y+r*.55*sa,z-.62),(x+.1*ca,y+.1*sa,z-.86)],.013,cr)
    _l([(0,0),(.07,.09),(.05,.16),(0,.2)],cr,(x,y,z-1.2),8)
# 丸い卓：踊り場のまわりと、両脇の側廊。遊ぶ席（長い卓）と酒の台はよける
RT=[(4.4,11.45),(4.5,12.7),(4.5,14.95),(4.45,16.2),(4.3,17.45),(3.1,18.15),(4.35,18.75),(3.15,19.5),(4.45,20.1)]
RA=[(6.8 if i%2 else 8.05,1.9+1.22*i) for i in range(16)]
def rib(pts,r,m):tube(pts,r,m,smooth=False)
def hall():
    m=STO();w=W_();b=BRASS();n=20;ys=[Y0+BAY*i for i in range(8)];wb=WEB();rm=RIB()
    quad((-XA,Y0,0),(XA,Y0,0),(XA,Y1,0),(-XA,Y1,0),FLR(),4,6)
    for s in(-1,1):
        # 身廊の壁（尖り拱の並び）と、奥の暗い側廊
        H=[arch((ys[i]+ys[i+1])/2,BAY/2-.42,4.9,6.75) for i in range(7)];P=[(Y0,0)]
        for h in H:P+=h
        P+=[(Y1,0),(Y1,ZS+.05),(Y0,ZS+.05)]
        cut([P],m,(s*XN,0,0),(pi/2,0,pi/2))
        for h in H:
            tube([(s*(XN-.04),y,z) for y,z in h],.10,rm,smooth=False);tube([(s*(XN-.13),h[0][0]-.0+(y-h[0][0])*1.0,z+.0) for y,z in h if z>4.5],.05,rm,smooth=False)
        a,c=((s*XA,Y0),(s*XA,Y1)) if s<0 else((s*XA,Y1),(s*XA,Y0));wall(*a,*c,7.4,m)
        for y in ys[1:-1]:pier(s,y)
        # 側廊の天井と、尖り窓（紫の光）
        v=[];f=[]
        for y in(Y0,Y1):
            for k in range(9):t=k/8;v.append((s*(XN+(XA-XN)*t),y,6.75+.9*math.sin(pi*t)))
        for k in range(8):f.append((k,k+1,k+10,k+9) if s<0 else(k,k+9,k+10,k+1))
        mesh(v,f,wb,True)
        tube([(s*(XN-.02),Y0,ZS),(s*(XN-.02),Y1,ZS)],.09,rm,smooth=False)
        for i in range(1,6):
            yc=(ys[i]+ys[i+1])/2;L=[(y,z+1.6) for y,z in arch(yc,.62,2.0,3.3,6)];vf=[(s*(XA-.03),y,z) for y,z in L];mesh(vf,[tuple(range(len(vf))) if s>0 else tuple(range(len(vf)))[::-1]],mat('hglass','#7a2cff',.4,emit=2.2));tube([(s*(XA-.05),y,z) for y,z in L],.06,rm,smooth=False,cyclic=True);cyl((s*(XA-.06),yc,1.6),(s*(XA-.06),yc,4.9),.03,IRON())
            for z in(2.2,2.8,3.4,4.0):cyl((s*(XA-.06),yc-.62,z),(s*(XA-.06),yc+.62,z),.012,IRON())
            if i in(1,2):banner(s,ys[i]+.0,i*3+(s>0))
            if i in(3,4):loge(s,yc,1.86,i*9+(s>0))
            mirror(s,ys[i])
    # 星形の丸天井
    v=[];f=[];ny=14
    for j in range(ny+1):
        for i in range(n+1):x=-XN+2*XN*i/n;v.append((x,Y0+(Y1-Y0)*j/ny,vz(x)))
    for j in range(ny):
        for i in range(n):q=j*(n+1)+i;f.append((q,q+n+1,q+n+2,q+1))
    mesh(v,f,wb,True)
    xs=[-XN+.05+(2*XN-.1)*i/18 for i in range(19)]
    for y in ys[1:-1]:rib([(x,y,vz(x)-.06) for x in xs],.15,rm);rib([(x*.985,y,vz(x)-.20) for x in xs],.07,rm)
    for i in range(0,len(ys)-1):
        a,c=ys[i],ys[i+1];yc=(a+c)/2
        for q in(0,1):rib([(x,(a+(c-a)*k/18) if q else(c+(a-c)*k/18),vz(x)-.04) for k,x in enumerate(xs)],.075,rm)
        # 星の枝
        for s in(-1,1):
            for e in(-1,1):
                X=lambda t:s*XN*(1-.62*t);rib([(X(k/8),yc+e*(BAY/2)*(1-k/8*.62)+0*k,vz(X(k/8))-.04) for k in range(9)],.05,rm)
                rib([(s*XN*.38*(1-k/6),yc+e*BAY/2*(.38+.62*k/6),vz(s*XN*.38*(1-k/6))-.04) for k in range(7)],.05,rm)
        lathe([(0,-.16),(.16,-.12),(.22,-.02),(.2,.05),(0,.06)],BRASS(),(0,yc,ZA-.06),16)
    rib([(0,Y0,ZA-.05),(0,Y1,ZA-.05)],.075,rm)
    # 奥の壁：三つの尖り窓
    W=[[(y,z+2.2) for y,z in arch(cx,.72,3.2,4.9,7)] for cx in(-4.1,4.1)]+[[(RO*math.cos(2*pi*k/48),RZ+RO*math.sin(2*pi*k/48)) for k in range(48)]]
    out=[(-XN,0),(XN,0)]+[(XN-2*XN*i/24,vz(XN-2*XN*i/24)) for i in range(25)]
    cut([out]+W,m,(0,Y1,0),(pi/2,0,0))
    for s in(-1,1):quad((s*XN if s>0 else -XA,Y1,0),(XA if s>0 else -XN,Y1,0),(XA if s>0 else -XN,Y1,7.6),(s*XN if s>0 else -XA,Y1,7.6),m)
    fr=mat('frost','#ff3a2a',.4,emit=2.4)
    for L in W:
        x0=min(p[0] for p in L);x1=max(p[0] for p in L);zt=max(p[1] for p in L);cx=(x0+x1)/2
        quad((x0-.05,Y1+.16,2.1),(x1+.05,Y1+.16,2.1),(x1+.05,Y1+.16,zt+.05),(x0-.05,Y1+.16,zt+.05),fr)
        tube([(p[0],Y1-.05,p[1]) for p in L],.10,rm,smooth=False,cyclic=True)
        if L is W[2]:
            for r_,t_ in((RO+.16,.12),(RO-.16,.05)):tube([(r_*math.cos(2*pi*k/48),Y1-.04,RZ+r_*math.sin(2*pi*k/48)) for k in range(48)],t_,rm,smooth=False,cyclic=True)
            continue
        ir=IRON()
        for i in(1,2):x=x0+(x1-x0)*i/3;cyl((x,Y1+.06,2.2),(x,Y1+.06,zt-.6),.03,ir)
        z=2.75
        while z<zt-.5:cyl((x0,Y1+.07,z),(x1,Y1+.07,z),.014,ir);z+=.6
    # 壇と玉座
    for i,(hw,y) in enumerate(((4.6,21.4),(4.2,21.8),(3.8,22.2))):box((0,(y+Y1)/2,.07+.14*i),(2*hw,Y1-y,.14),m,.015)
    z=.42;ty=24.0;v=VELVET();box((0,ty,z+.42),(1.05,.8,.10),w,.02);box((0,ty,z+.50),(.88,.68,.09),v,.03);box((0,ty,z+.2),(.98,.72,.36),w,.02)
    box((0,ty+.40,z+1.35),(1.0,.10,1.9),w,.02);box((0,ty+.34,z+1.30),(.76,.04,1.5),v,.03)
    for s in(-1,1):
        box((s*.52,ty,z+.80),(.10,.80,.07),w,.02);box((s*.52,ty-.36,z+.6),(.09,.09,.42),w,.01);box((s*.52,ty+.40,z+1.45),(.12,.14,2.2),w,.02);lathe([(0,0),(.07,.0),(.085,.06),(.05,.13),(.02,.2),(.006,.36),(0,.37)],b,(s*.52,ty+.40,z+2.55),16)
        candelabra((s*1.7,23.3,z),7,2.6)
    ob=mat('wingst','#17121a',.32,col2='#0b080d',nscale=5);bn=mat('hornst','#6a5646',.38,col2='#2a1d18',nscale=8)
    box((0,ty+.40,z+2.35),(1.16,.14,.16),w,.03)
    for s in(-1,1):
        # 角：玉座の背から、外へ巻きあがる
        taper([(s*(.40+.62*math.sin(t*1.9)),ty+.40-.12*math.sin(t*3),z+2.35+1.25*t+.25*math.sin(t*3.2)) for t in [k/16 for k in range(17)]],.15,bn,ridge=1)
        guard(s*2.75,22.75,.42,ob,bn)
    canopy(Y1-.75)
    for s in(-1,1):urn(s*4.95,21.0,0,31+s);urn(s*4.72,13.8,0,41+s);urn(s*4.75,.9,0,51+s)
    # 天井の背骨
    k=0;yy=Y0+.3
    while yy<Y1-.2:
        lathe([(0,-.17),(.10,-.15),(.13,-.06),(.11,0),(.13,.06),(.10,.15),(0,.17)],bn,(0,yy,ZA-.22),10,(pi/2,0,0))
        for s in(-1,1):taper([(s*.08,yy,ZA-.24),(s*.24,yy+.03,ZA-.26),(s*.40,yy+.10,ZA-.38)],.055,bn,6)
        taper([(0,yy,ZA-.3),(0,yy+.05,ZA-.44),(0,yy+.16,ZA-.56)],.05,bn,6);yy+=.46
    # 踊り場と、楽団の台
    rosette(14.4);lathe([(0,0),(1.95,0),(1.95,.13),(1.9,.15),(0,.15)],W_(),(0,19.75,0),72);tube([(1.95*math.cos(k*pi/30),19.75+1.95*math.sin(k*pi/30),.13) for k in range(60)],.022,GLD(),smooth=False,cyclic=True);band(19.75,.15)
    # 敷物
    for x0,x1,z,mm in((-1.05,1.05,.008,mat('carpet','#5c0a12',.95)),(-.97,-.93,.011,mat('trim','#8a5e28',.6)),(.93,.97,.011,mat('trim','#8a5e28',.6))):quad((x0,Y0,z),(x1,Y0,z),(x1,10.4,z),(x0,10.4,z),mm)
    for x0,x1,z,mm in((-.9,.9,.425,mat('carpet','#5c0a12',.95)),):quad((x0,22.2,z),(x1,22.2,z),(x1,23.6,z),(x0,23.6,z),mm)
    # 卓
    for i,(x,y,hw) in enumerate(((-2.9,5.4,1.62),(2.9,5.4,1.62),(-3.5,9.0,1.85),(3.5,9.0,1.85))):
        ltable(x,y,hw,.47,i+3);candelabra((x,y+.05,.754),5,1.0)
        for q in(-1,1):
            sx=[1.95,3.85][0 if q*x<0 else 1] if y<7 else [2.4,4.6][0 if q*x<0 else 1];sx=math.copysign(sx,x);hchair(sx,y+.98);fork((sx-.24,y-.2,.756),0);knife((sx+.24,y-.2,.756),0)
    q=random.Random(5);i=0
    for s in(-1,1):
        for x,y in RT+RA:
            i+=1;x*=s;rtable(x,y,i,.47)
            for k in range(3 if abs(x)>5 or abs(x)<4 else 2):
                t=(q.random()*.3+k*2.1+.6) if abs(x)>5 or abs(x)<4 else (pi/2 if k else -pi/2)+q.uniform(-.15,.15);gchair(x+.70*math.cos(t),y+.70*math.sin(t),t-pi/2)
    # 灯り：真鍮の吊り燭台。柱の足もとから、赤と紫で天井を照らす
    big_ch((0,5.6,5.0),.95);grand((0,14.4,5.7),1.75)
    for s in(-1,1):
        for y in ys[1:4]:
            before=set(bpy.data.objects);k=len(FL);sconce(0,0,0,20);T=Matrix.Translation((s*(XN-.52),y,2.35))@Matrix.Rotation(-s*pi/2,4,'Z');bpy.context.view_layer.update()
            for o in set(bpy.data.objects)-before:o.matrix_world=T@o.matrix_world
            FL[k:]=[tuple(T@Vector(q)) for q in FL[k:]]
        for i,y in enumerate(ys[1:-1]):
            pu=i%2==1;spot((s*(XN-.75),y,.5),(s*(XN-1.7),y,10.5),620 if not pu else 900,'#ff1a10' if not pu else '#6a18ff',46)
        for i in range(1,6):area((s*(XA-.5),(ys[i]+ys[i+1])/2,3.4),(s*5.4,(ys[i]+ys[i+1])/2,1.2),130,'#7a2cff',1.2)
    area((0,20,7.5),(0,25.5,2.2),700,'#ff8a5a',2.6)
    for s in(-1,1):area((s*3.6,11.5,6.2),(s*9,13,2.0),260,'#ff4a34',2.2);area((s*3.6,3.5,6.2),(s*9,3.5,2.0),200,'#ff5a40',2.2)
    for y in(9.2,18.4):area((0,y,6.4),(0,y,11),150,'#ff2a1c' if y<10 else '#8a26ff',4.0)
    for y in(2.5,7.5):area((0,y,6.6),(0,y,0),300,'#ffb488',4.2)
    area((0,1.0,5.5),(0,9,1.2),120,'#ffb08a',3);area((0,14.4,7.6),(0,14.4,0),620,'#ffb070',4)
    for y in(4.5,11,17.5):
        for s in(-1,1):area((s*7.3,y,5.6),(s*7.3,y,0),110,'#ff9a60',2.6)
    area((0,Y1-.4,7.5),(0,14,.0),900,'#ff3420',3.4)
    for s in(-1,1):spot((s*4.9,22.0,.8),(s*3.6,27.4,5.6),2600,'#8a26ff',70);spot((s*1.2,21.8,2.6),(s*1.1,26.8,3.6),900,'#ffb080',70);spot((s*4.4,21.0,.4),(s*3.0,22.8,2.6),700,'#ff5a30',56)
def spot(loc,tgt,p,col,deg):
    l=bpy.data.lights.new('s','SPOT');l.energy=p;l.color=lin(col)[:3];l.spot_size=math.radians(deg);l.spot_blend=.8;l.shadow_soft_size=.12;o=bpy.data.objects.new('s',l);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o)
def taper(P,r,m,seg=10,ridge=0):
    v=[];f=[];n=len(P);P=[Vector(p) for p in P]
    for i,p in enumerate(P):
        d=(P[min(n-1,i+1)]-P[max(0,i-1)]).normalized();u=d.cross(Vector((0,1,0)));u=u.normalized() if u.length>.05 else Vector((1,0,0));w=d.cross(u).normalized();q=r*(1-(i/(n-1))**1.35)+.006
        if ridge:q*=1+.10*(i%2)
        for k in range(seg):a=2*pi*k/seg;v.append(tuple(p+u*q*math.cos(a)+w*q*math.sin(a)))
    for i in range(n-1):
        for k in range(seg):j=(k+1)%seg;f.append((i*seg+k,i*seg+j,(i+1)*seg+j,(i+1)*seg+k))
    return mesh(v,f,m,True)
def guard(x,y,z,m,bn):
    """角のある番人の像。頭巾の中は、からっぽ（顔はない）"""
    box((x,y,z+.35),(.95,.95,.7),RIB(),.03);box((x,y,z+.74),(1.05,1.05,.09),RIB(),.02);z+=.78;v=[];f=[];n=40;R=[(0,.40,.34),(.5,.36,.30),(1.2,.31,.25),(1.75,.40,.25),(2.0,.36,.22),(2.12,.20,.18),(2.2,.19,.19),(2.4,.21,.22),(2.58,.15,.17),(2.68,.03,.04)]
    for h,a,b in R:
        for k in range(n):t=2*pi*k/n;fo=1+(.07 if h<1.8 else .02)*math.sin(t*9+h)*(1.4-h*.5 if h<1.8 else 1);v.append((x+a*fo*math.cos(t),y+b*fo*math.sin(t),z+h))
    for i in range(len(R)-1):
        for k in range(n):j=(k+1)%n;f.append((i*n+k,i*n+j,(i+1)*n+j,(i+1)*n+k))
    mesh(v,f,m,True);lathe([(0,0),(.11,.0),(.15,.02),(.16,.035)],mat('soot','#040203',.95),(x,y-.215,z+2.38),18,(pi/2,0,0))
    for s in(-1,1):taper([(x+s*(.12+.34*math.sin(t*2.2)),y-.02,z+2.52+.75*t) for t in [k/10 for k in range(11)]],.06,bn,8,1);taper([(x+s*.36,y-.05,z+1.8),(x+s*.40,y-.28,z+1.45),(x+s*.05,y-.42,z+1.30)],.10,m,8)
    cyl((x,y-.44,z+.02),(x,y-.44,z+1.55),.03,IRON());box((x,y-.44,z+1.28),(.34,.05,.05),BRASS(),.01);box((x,y-.44,z+.62),(.07,.02,1.2),SILVER(),.005)
def big_ch(c,R):
    """球のついた真鍮の吊り燭台。腕は二段"""
    x,y,z=c;b=BRASS();lathe([(0,-.62),(.03,-.6),(.05,-.55),(.03,-.5),(.12,-.44),(.20,-.32),(.205,-.24),(.13,-.12),(.05,-.06),(.07,.0),(.05,.08),(.10,.16),(.06,.24),(.035,.4),(.075,.5),(.04,.6),(.05,.8),(0,.86)],b,c,28);cyl((x,y,z+.8),(x,y,ZA),.012,IRON())
    for n,r,h,o in((8,R,-.18,0),(5,R*.62,.34,.3)):
        for a in range(n):
            t=2*pi*a/n+o;ca,sa=math.cos(t),math.sin(t);P=lambda q,k:(x+q*ca,y+q*sa,z+k)
            tube([P(.08,h),P(r*.35,h+.10),P(r*.62,h-.22),P(r*.95,h-.16),P(r,h+.05)],.015,b);lathe([(0,0),(.02,0),(.065,.02),(.07,.03),(.02,.03),(.022,.07),(0,.07)],b,P(r,h+.05),14);candle(*P(r,h+.11),.19,.014,7)
SKIPLM|={'hornst','trim','wax','soot','rose','rosew','rosev','leaf','soot2'};EMIT|={'hflame','hcry'};ROOMS['hall']=hall;PANO['hall']=(0,5.5,1.7)
if __name__=='__main__':
    if sys.argv[1]=='view':
        reset();FL.clear();LQ[0]=.5;hall();s=bpy.context.scene;print(len(FL),'火')
        for n,(p,t,f) in dict(a=((0,.1,1.5),(0,7,2.15),60),b=((0,10.5,1.9),(0,24,4.4),62),c=((-4.6,20.4,2.6),(3,8,1.8),66)).items():
            if len(sys.argv)>2 and n not in sys.argv[2]:continue
            c=cam(p,t,20,0,0);c.data.sensor_fit='VERTICAL';c.data.angle=math.radians(f);s.render.resolution_x=800;s.render.resolution_y=470;s.cycles.samples=int(sys.argv[3]) if len(sys.argv)>3 else 16;s.view_settings.exposure=.9;s.render.image_settings.file_format='PNG';s.render.filepath=f'/tmp/hall_{n}.png';bpy.ops.render.render(write_still=True)
    else:run('hall',int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[2])==0)
