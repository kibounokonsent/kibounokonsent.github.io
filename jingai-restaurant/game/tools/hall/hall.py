# 人外舞踏会の広間（城）。奥に壇と玉座、三つの尖り窓。両脇の長い卓に二人ずつ、二列
import sys
_a=sys.argv;sys.argv=['x','none'];import w3
from w3 import *
sys.argv=_a
STO=lambda:mat('hstone','#5a4c48',.75,tile=(.9,.42,.012,.5,'#4a3e3b','#1c1413',(pi/2,0,0)),dirt=.8)
FLR=lambda:mat('hfl','#cdb79a',.14,check=(.62,'#3a0c0e'))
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
    o=mesh(v,f,LINEN(),True);o.location=(cx,cy,0);grid(o,uv,lambda p:p.index>=n+2*n)
    # 中央に通した赤い布
    m=VELVET();quad((cx-hw-.03,cy-.13,H+.004),(cx+hw+.03,cy-.13,H+.004),(cx+hw+.03,cy+.13,H+.004),(cx-hw-.03,cy+.13,H+.004),m)
def hchair(x,y):
    w=W_();v=VELVET();box((x,y+.0,.46),(.5,.46,.05),w,.01);box((x,y,.5),(.44,.4,.05),v,.02)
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
            if i in(1,2,3,4):banner(s,ys[i]+.0,i*3+(s>0))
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
        wing(s,ty+1.4,z+1.5,ob)
        guard(s*2.75,22.75,.42,ob,bn)
    # 天井の背骨
    k=0;yy=Y0+.3
    while yy<Y1-.2:
        lathe([(0,-.17),(.10,-.15),(.13,-.06),(.11,0),(.13,.06),(.10,.15),(0,.17)],bn,(0,yy,ZA-.22),10,(pi/2,0,0))
        for s in(-1,1):taper([(s*.08,yy,ZA-.24),(s*.24,yy+.03,ZA-.26),(s*.40,yy+.10,ZA-.38)],.055,bn,6)
        taper([(0,yy,ZA-.3),(0,yy+.05,ZA-.44),(0,yy+.16,ZA-.56)],.05,bn,6);yy+=.46
    # 敷物
    for x0,x1,z,mm in((-1.05,1.05,.008,mat('carpet','#5c0a12',.95)),(-.97,-.93,.011,mat('trim','#8a5e28',.6)),(.93,.97,.011,mat('trim','#8a5e28',.6))):quad((x0,Y0,z),(x1,Y0,z),(x1,10.4,z),(x0,10.4,z),mm)
    for x0,x1,z,mm in((-.9,.9,.425,mat('carpet','#5c0a12',.95)),):quad((x0,22.2,z),(x1,22.2,z),(x1,23.6,z),(x0,23.6,z),mm)
    # 卓
    for i,(x,y,hw) in enumerate(((-2.9,5.4,1.62),(2.9,5.4,1.62),(-3.5,9.0,1.85),(3.5,9.0,1.85))):
        ltable(x,y,hw,.47,i+3);candelabra((x,y+.05,.754),5,1.0)
        for q in(-1,1):
            sx=[1.95,3.85][0 if q*x<0 else 1] if y<7 else [2.4,4.6][0 if q*x<0 else 1];sx=math.copysign(sx,x);hchair(sx,y+.98);fork((sx-.24,y-.2,.756),0);knife((sx+.24,y-.2,.756),0)
    # 灯り：真鍮の吊り燭台。柱の足もとから、赤と紫で天井を照らす
    for y,z,R in((6.4,4.9,1.0),(13.8,5.0,1.0)):big_ch((0,y,z),R)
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
    area((0,1.0,5.5),(0,9,1.2),120,'#ffb08a',3);area((0,14,6.5),(0,14,0),340,'#ff7a5a',4)
    area((0,Y1-.4,7.5),(0,14,.0),900,'#ff3420',3.4)
    for s in(-1,1):spot((s*1.6,22.4,1.2),(s*2.2,26,4.4),6500,'#8a26ff',84);spot((s*4.4,21.0,.4),(s*3.0,22.8,2.6),700,'#ff5a30',56)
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
def feather(o,ang,L,w,m,s,y,bend=.12):
    """根もと o から、角度 ang へ伸びる羽。まんなかに軸の稜線"""
    v=[];f=[];N=9;ca,sa=math.cos(ang),math.sin(ang)
    for i in range(N+1):
        t=i/N;q=w*(.55+.45*math.sin(pi*min(1,t*1.15)))*(1 if t<.72 else max(.0,1-((t-.72)/.28)**1.8));cx=L*t;cz=-bend*L*t*t
        for e,yy in((-1,.0),(0,-.035),(1,.015)):x=cx;z=cz+e*q;v.append((s*(o[0]+x*ca-z*sa),y+yy,o[1]+x*sa+z*ca))
    for i in range(N):
        for k in(0,1):a=i*3+k;f.append((a,a+1,a+4,a+3))
    return mesh(v,f,m,True)
def wing(s,y,z,m):
    """片方の翼。肩から手首へ持ちあがり、そこから風切り羽が扇にひらく"""
    A=[(.30,z+.5),(.70,z+1.8),(1.25,z+3.1),(1.95,z+3.9),(2.75,z+3.95),(3.4,z+3.4)]
    def at(t):
        u=t*(len(A)-1);i=min(len(A)-2,int(u));u-=i;return(A[i][0]+(A[i+1][0]-A[i][0])*u,A[i][1]+(A[i+1][1]-A[i][1])*u)
    taper([(s*p[0],y-.05,p[1]) for p in [at(k/14) for k in range(15)]],.17,m,8)
    for row,(n,L0,L1,w,dy,t0) in enumerate(((14,2.3,3.9,.18,.14,.22),(12,1.25,1.9,.16,.07,.12),(12,.62,.95,.14,-.0,.05))):
        for i in range(n):
            t=t0+(1-t0)*i/(n-1);px,pz=at(t);g=t**1.3;ang=math.radians(-98+g*92 if row==0 else -100+g*82);L=L0+(L1-L0)*math.sin(pi*min(1,.25+.6*t));feather((px,pz),ang,L,w,m,s,y+dy+.004*(i%3),.10)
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
SKIPLM|={'hornst','trim','wax','soot'};ROOMS['hall']=hall;PANO['hall']=(0,5.5,1.7)
if __name__=='__main__':
    if sys.argv[1]=='view':
        reset();FL.clear();LQ[0]=.5;hall();s=bpy.context.scene;print(len(FL),'火')
        for n,(p,t,f) in dict(a=((0,.5,1.75),(0,7,2.35),60),b=((0,12.5,1.9),(0,24,4.8),62)).items():
            if len(sys.argv)>2 and n not in sys.argv[2]:continue
            c=cam(p,t,20,0,0);c.data.sensor_fit='VERTICAL';c.data.angle=math.radians(f);s.render.resolution_x=800;s.render.resolution_y=470;s.cycles.samples=int(sys.argv[3]) if len(sys.argv)>3 else 16;s.view_settings.exposure=.9;s.render.image_settings.file_format='PNG';s.render.filepath=f'/tmp/hall_{n}.png';bpy.ops.render.render(write_still=True)
    else:run('hall',int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[2])==0)
