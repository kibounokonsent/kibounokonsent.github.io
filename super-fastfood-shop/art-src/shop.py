# 店の模型。座標はゲームと同じ（x右, y上, z手前）。最後にBlenderの座標へ移す
import bpy,bmesh,numpy as np,math,random,sys
from mathutils import Matrix,Vector,Euler
random.seed(11);rn=random.uniform
def hx(c): return tuple(((int(c[i:i+2],16)/255+.055)/1.055)**2.4 if int(c[i:i+2],16)>10 else int(c[i:i+2],16)/3294.6 for i in(1,3,5))
M={} # 名前:(素材番号, 色, 金属, ざらつき倍率, 1枚の大きさm, 発光)
def mat(n,l,c='#ffffff',me=0,ro=1,s=.6,em=0): M[n]=(l,hx(c),me,ro,s,em)
mat('steel',1,'#f2f4f5',1,1,.7);mat('steelD',1,'#8b9094',1,1.15,.7);mat('chrome',0,'#eef1f3',1,.18,.6);mat('iron',0,'#2b2c2e',.35,.8);mat('blk',0,'#17181a',0,.75);mat('grey',0,'#6c7074',0,.8)
mat('red',0,'#b01d14',0,.42);mat('redM',0,'#a5170f',0,.8);mat('cream',12,'#f1dca9',0,1.05,1.3);mat('white',0,'#f3f1ec',0,.7);mat('paper',0,'#f4efe3',0,1.35);mat('yel',0,'#f2ad1c',0,.5);mat('kraft',8,'#ffffff',0,1,.5);mat('bag',8,'#e9d2a8',0,1,.5)
mat('subway',2,s=.6);mat('quarry',3,s=.6);mat('terr',4,s=.65);mat('check',5,s=.42);mat('ceil',6,s=.65);mat('wood',7,s=.9);mat('leather',9,'#b3190f',0,1,.35);mat('conc',10,s=2.2);mat('filter',11,'#dfe3e5',1,1,.5);mat('rubber',13,s=.6)
mat('lamp',0,'#fff6e6',0,1,1,1);mat('warm',0,'#ffcf8a',0,1,1,.9);mat('scr',0,'#9fe0d0',0,.3,1,.25);mat('ledR',0,'#ff3b22',0,1,1,.8);mat('oil',0,'#c9851a',0,.12);mat('glassy',0,'#5b4a33',0,.15);mat('ketch',0,'#c51d12',0,.35);mat('must',0,'#f0b21a',0,.35);mat('green',0,'#4f8a3a',0,.9);mat('soil',0,'#3a2a1e',0,1.3)
MN=list(M);PARTS=[];PIECE=[0];PCS=[dict(t='shop'),dict(t='city')];DENS=[1.0]
def piece(c,d,th,hover=0): PCS.append(dict(c=[round(v,4)for v in c],d=[round(v,3)for v in d],th=round(th,3),hover=hover));PIECE[0]=len(PCS)-1
def shop(): PIECE[0]=0
def emit(bm,m,M4=None,smooth=True,uvw=None):
    bm.normal_update();s=M[m][4];vs=[tuple(v.co)for v in bm.verts];F=[];U=[];ofs=(rn(0,9),rn(0,9)) if m in('steel','steelD','wood','conc','kraft','bag','leather') else (0,0)
    W=M4 or Matrix();W3=W.to_3x3()
    for f in bm.faces:
        F.append([v.index for v in f.verts]);n=f.normal;wn=W3@n
        for v in f.verts:
            p=v.co if uvw is None else W@v.co;q=n if uvw is None else wn;a=[abs(k)for k in q]
            if uvw: p=p-Vector(uvw)
            if a[1]>=a[0] and a[1]>=a[2]: u,w=p.x,-p.z
            elif a[0]>a[2]: u,w=p.z,p.y
            else: u,w=p.x,p.y
            if M[m][0]==0: u,w=p.x+p.z*.7,p.y+p.z*.3
            U.append((u/s+ofs[0],w/s+ofs[1]))
    vs=[tuple(W@Vector(v))for v in vs];PARTS.append((vs,F,U,MN.index(m),PIECE[0],DENS[0],smooth));bm.free()
def TR(x,y,z,rx=0,ry=0,rz=0): return Matrix.Translation((x,y,z))@Euler((rx,ry,rz),'XYZ').to_matrix().to_4x4()
def box(w,h,d,x,y,z,m,b=.006,seg=1,rx=0,ry=0,rz=0,world=False,par=None):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);[v.co.__setitem__(slice(None),(v.co.x*w,v.co.y*h,v.co.z*d))for v in bm.verts];bm.faces.ensure_lookup_table()
    if b: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(b,min(w,h,d)*.45),segments=seg,profile=.5,affect='EDGES')
    bm.verts.index_update();T=TR(x,y,z,rx,ry,rz);emit(bm,m,(par@T) if par else T,uvw=(0,0,0) if world else None)
def lathe(P,x,y,z,m,n=20,rx=0,rz=0,ry=0,par=None,s=1):
    bm=bmesh.new();R=[]
    for r,h in P: R.append([bm.verts.new((r*s*math.cos(a),h*s,r*s*math.sin(a)))for a in[2*math.pi*i/n for i in range(n)]] if r>1e-5 else [bm.verts.new((0,h*s,0))])
    for a,b in zip(R,R[1:]):
        for i in range(n):
            j=(i+1)%n;q=[a[i%len(a)],b[i%len(b)],b[j%len(b)],a[j%len(a)]];u=[]
            for v in q:
                if v not in u:u.append(v)
            if len(u)>2:
                try: bm.faces.new(u)
                except ValueError: pass
    bm.verts.index_update();T=TR(x,y,z,rx,ry,rz);emit(bm,m,(par@T) if par else T)
def cyl(r,h,x,y,z,m,n=16,b=.004,**k): b=min(b,r*.4,h*.4);lathe([(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(0,h/2)],x,y,z,m,n,**k)
def tube(P,r,m,n=8,par=None):
    bm=bmesh.new();P=[Vector(p)for p in P];R=[];up=None
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized()
        if up is None: up=t.orthogonal().normalized()
        up=(up-t*up.dot(t)).normalized();s=t.cross(up);R.append([bm.verts.new(p+(up*math.cos(a)+s*math.sin(a))*r)for a in[2*math.pi*k/n for k in range(n)]])
    for a,b in zip(R,R[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bm.faces.new(R[0][::-1]);bm.faces.new(R[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.verts.index_update();emit(bm,m,par)
def bend(P,r=.05,k=5): # 角を丸めた折れ線
    P=[Vector(p)for p in P];O=[P[0]]
    for a,b,c in zip(P,P[1:],P[2:]):
        u=(a-b).normalized()*r;v=(c-b).normalized()*r
        for i in range(k+1): t=i/k;O.append((b+u)*(1-t)**2+b*2*t*(1-t)+(b+v)*t*t)
    return O+[P[-1]]
def quad(p,m,uvw=(0,0,0)):
    bm=bmesh.new();bm.faces.new([bm.verts.new(q)for q in p]);bm.verts.index_update();emit(bm,m,None,uvw=uvw)

X0,X1,Z0,Z1,H=-6.5,6.5,-5,8,3.4
# ======== 床・壁・天井 ========
shop();DENS[0]=.8;box(13,.06,5.4,0,-.03,-2.3,'quarry',0,world=True);DENS[0]=.7
box(13,H,.1,0,H/2,Z0-.05,'subway',0,world=True)
for s in(-1,1): box(.1,H,5.4,s*(X1+.05),H/2,-2.3,'subway',0,world=True);box(.035,.1,5.3,s*(X1-.018),.05,-2.35,'quarry',.008)
box(13,.1,.035,0,.05,Z0+.018,'quarry',.008);DENS[0]=1
for z in(-1.02,): box(6.6,.016,1.05,0,.008,z,'rubber',.006,world=True)
# 客席の床：はがれる端と、残る中央
DENS[0]=.8
for i in range(10):
    for j in range(6):
        x=X0+1.3*(i+.5);z=.4+7.6/6*(j+.5)
        if abs(x)>3.6: piece((x,-.06,z),(math.copysign(.5,x),.1,.4),rn(2.9,3.7))
        else: shop()
        box(1.3,.12,7.6/6,x,-.06,z,'terr',0,world=True)
pz=7.6/6;DENS[0]=.55
for s in(-1,1):
    for i in range(6):
        z=.4+pz*(i+.5)
        for j,(y0,y1) in enumerate([(1.0,2.2),(2.2,H)]): piece((s*(X1+.05),(y0+y1)/2,z),(s,.2,0),rn(.75,1.5)+(1-j)*.6);box(.1,y1-y0,pz,s*(X1+.05),(y0+y1)/2,z,'cream',0,world=True);(j==1) and (box(.045,.12,pz,s*(X1-.02),3.28,z,'red',.01),box(.03,.05,pz,s*(X1-.014),3.19,z,'steel',.006))
        piece((s*(X1-.02),.5,z),(s,0,0),rn(1.9,2.7));box(.1,1.0,pz,s*(X1+.045),.5,z,'check',0,world=True);box(.07,.06,pz,s*(X1-.02),1.02,z,'wood',.014,2);box(.03,.11,pz,s*(X1-.012),.055,z,'steelD',.006)
# 天井：吸音板と埋め込みの照明
LIT={(2,1),(7,1),(1,5),(4,5),(8,5),(1,8),(5,8),(8,8),(4,2)};VENT={(3,3),(6,7),(0,3),(9,6)}
for i in range(10):
    for j in range(10):
        x=X0+1.3*(i+.5);z=Z0+1.3*(j+.5);DENS[0]=.35;piece((x,H+.05,z),(0,1,.1),rn(1.6,2.4)+(9-j)*.07)
        if (i,j) in LIT:
            box(1.3,.08,.65,x,H+.04,z+.325,'ceil',0,world=True);zz=z-.325
            for a in(-1,1): box(1.3,.05,.04,x,H+.012,zz+a*.305,'white',.006);box(.04,.05,.65,x+a*.63,H+.012,zz,'white',.006)
            quad([(x-.61,H+.02,zz-.285),(x+.61,H+.02,zz-.285),(x+.61,H+.02,zz+.285),(x-.61,H+.02,zz+.285)],'lamp');box(1.22,.02,.012,x,H+.008,zz,'white',0)
        else:
            box(1.3,.08,1.3,x,H+.04,z,'ceil',0,world=True)
            if (i,j) in VENT:
                box(.6,.02,.6,x+.325,H-.006,z+.325,'white',.006)
                for q in(.24,.17,.1):
                    for a in(-1,1): box(q*2,.03,.014,x+.325,H-.02,z+.325+a*q,'white',.003,rx=a*.6);box(.014,.03,q*2,x+.325+a*q,H-.02,z+.325,'white',.003,rz=-a*.6)
            elif (i+j*3)%7==2: lathe([(0,0),(.055,0),(.06,.012),(.045,.03),(0,.034)],x+.325,H-.032,z-.325,'white',14)
            elif (i*2+j)%9==4: cyl(.03,.012,x-.325,H-.006,z+.325,'chrome',12);lathe([(0,0),(.022,.002),(.008,.01),(.008,.045),(0,.045)],x-.325,H-.055,z+.325,'chrome',10)
DENS[0]=.8
# 空調の丸ダクト（左の天井ぎわ）
for k in range(6):
    z=.95+k*1.22;piece((-5.55,3.02,z),(-.3,1,.1),1.25+k*.12)
    for q in range(8): lathe([(.19,-.076),(.197,-.07),(.197,-.062),(.19,-.056),(.19,.076)],-5.55,3.02,z-.53+q*.153,'steel',18,rx=math.pi/2)
    box(.02,.2,.03,-5.55,3.3,z,'steelD',.004)
    if k%2: box(.07,.13,.5,-5.37,2.96,z,'steelD',.01,rz=-.3);[box(.012,.008,.46,-5.33,2.92+a*.03,z,'iron',0,rz=-.3)for a in range(4)]
# ======== 厨房の奥の列 ========
shop();DENS[0]=1.5;by=-4.65
def cab(w,x,doors=1,top=True):
    box(w-.006,.66,.56,x,.49,by,'steel',.006);box(w-.04,.14,.5,x,.09,by-.02,'blk',0);dw=w/doors
    for i in range(doors):
        cx=x-w/2+dw*(i+.5);box(dw-.02,.60,.02,cx,.48,by+.29,'steel',.008,2);tube(bend([(cx-dw*.28,.70,by+.3),(cx-dw*.28,.70,by+.345),(cx+dw*.28,.70,by+.345),(cx+dw*.28,.70,by+.3)],.018,3),.0085,'chrome',7)
    if top: box(w,.04,.64,x,.84,by,'steel',.012,2)
    for a in(-1,1): cyl(.02,.06,x+a*(w/2-.07),.03,by+.24,'chrome',10)
box(7.9,1.1,.02,.35,1.43,Z0+.012,'steel',.004)
for x in(-2.9,-1.6,-.3,1.0,2.3,3.6): box(.012,1.1,.006,x,1.43,Z0+.024,'steelD',0)
# 冷蔵庫
box(.9,1.95,.78,-5.45,1.03,-4.56,'steel',.016,2);box(.86,.1,.7,-5.45,.05,-4.56,'blk',0)
for y,h in((.56,.86),(1.43,.82)): box(.86,h,.04,-5.45,y,-4.15,'steel',.014,2);tube(bend([(-5.1,y-.2,-4.13),(-5.1,y-.2,-4.07),(-5.1,y+.2,-4.07),(-5.1,y+.2,-4.13)],.03,4),.012,'chrome',8)
box(.86,.13,.03,-5.45,1.93,-4.155,'steelD',.006);box(.12,.045,.01,-5.45,1.93,-4.137,'blk',.003);box(.07,.022,.004,-5.45,1.93,-4.131,'ledR',0);[box(.5,.006,.006,-5.45,.03+k*.016,-4.2,'grey',0)for k in range(4)]
# 鉄板（グリドル）
gx=1.35;cab(1.24,gx,2);box(1.22,.1,.6,gx,.91,by+.0,'steel',.012,2);box(1.1,.03,.5,gx,.965,by-.01,'iron',.006);box(1.22,.24,.02,gx,1.06,by-.3,'steel',.006)
for s in(-1,1): box(.02,.16,.56,gx+s*.6,1.02,by-.01,'steel',.006)
for i in range(4): x=gx-.42+i*.28;lathe([(.034,0),(.034,.006),(.026,.01),(.024,.03),(.02,.034),(0,.034)],x,.905,by+.3,'blk',16,rx=math.pi/2);box(.006,.03,.006,x,.916,by+.335,'white',0)
box(.3,.05,.14,gx+.42,.98,by+.24,'steelD',.01)
# フライヤー2槽
for fx in(-2.36,-1.9):
    box(.44,.74,.58,fx,.47,by,'steel',.012,2);box(.4,.1,.5,fx,.06,by,'blk',0);box(.44,.06,.62,fx,.87,by,'steel',.01);box(.35,.02,.42,fx,.895,by-.03,'oil',0);box(.44,.32,.06,fx,1.05,by-.29,'steel',.012,2);box(.4,.42,.015,fx,.42,by+.297,'steel',.008,2);tube(bend([(fx-.12,.6,by+.3),(fx-.12,.6,by+.335),(fx+.12,.6,by+.335),(fx+.12,.6,by+.3)],.015,3),.008,'chrome',6)
    cyl(.022,.03,fx-.1,.76,by+.305,'blk',14,rx=math.pi/2);box(.05,.02,.006,fx+.1,.765,by+.296,'ledR',0)
    for a in(-.09,.09):
        for y in(.93,1.0): tube([(fx+a-.07,y,by-.2),(fx+a+.07,y,by-.2),(fx+a+.07,y,by+.14),(fx+a-.07,y,by+.14),(fx+a-.07,y,by-.2)],.004,'chrome',5)
        for k in range(5): z=by-.2+k*.085;tube([(fx+a-.07,1.0,z),(fx+a-.065,.92,z),(fx+a+.065,.92,z),(fx+a+.07,1.0,z)],.0026,'chrome',4)
        for k in range(4): xx=fx+a-.06+k*.04;tube([(xx,1.0,by+.14),(xx,.92,by+.13),(xx,.92,by-.19),(xx,1.0,by-.2)],.0026,'chrome',4)
        tube(bend([(fx+a,1.0,by+.14),(fx+a,1.05,by+.2),(fx+a,1.06,by+.36)],.03,4),.007,'chrome',6);cyl(.013,.11,fx+a,1.06,by+.36,'blk',10,rx=math.pi/2)
# ポテトの受け台：保温ランプつき
cab(1.2,-.95,2);box(1.06,.02,.5,-.95,.87,by,'steelD',0)
for s in(-1,1): box(1.1,.08,.016,-.95,.9,by+s*.27,'steel',.005);box(.016,.08,.54,-.95+s*.54,.9,by,'steel',.005);tube(bend([(-.95+s*.5,.86,by-.24),(-.95+s*.5,1.5,by-.24),(-.95+s*.5,1.5,by+.05)],.08,5),.014,'chrome',8)
box(1.1,.07,.24,-.95,1.5,by,'steel',.016,2);box(.96,.01,.1,-.95,1.462,by,'warm',0)
for k in range(5): lathe([(0,0),(.036,0),(.05,.1),(.053,.1),(.038,-.004),(0,-.004)],-.55-.0+k*.085-.0,.885,by+.18,'red',12)
# 流し
cab(1.5,3.4,2);box(.62,.02,.44,3.2,.868,by,'steelD',0)
for s in(-1,1): box(.66,.02,.02,3.2,.868,by+s*.22,'steel',.006);box(.02,.02,.44,3.2+s*.32,.868,by,'steel',.006)
tube(bend([(3.2,.86,by-.25),(3.2,1.3,by-.25),(3.2,1.3,by-.02),(3.2,1.2,by-.02)],.1,8),.014,'chrome',10)
for s in(-1,1): cyl(.02,.05,3.2+s*.1,.885,by-.25,'chrome',10);box(.07,.01,.014,3.2+s*.13,.915,by-.25,'chrome',.004)
for k,c in enumerate(('white','yel','green')): lathe([(0,0),(.032,0),(.034,.01),(.034,.12),(.014,.15),(.014,.17),(0,.17)],3.75+k*.085,.862,by-.15,c,14)
# 換気フード：傾いた前面、フィルター、中の明かり
def hood(x0,x1):
    c=(x0+x1)/2;w=x1-x0;bm=bmesh.new();V=[bm.verts.new(p)for p in[(x0,2.06,-4.98),(x1,2.06,-4.98),(x1,2.06,-3.98),(x0,2.06,-3.98),(x0,2.16,-3.98),(x1,2.16,-3.98),(x0+.1,2.5,-4.5),(x1-.1,2.5,-4.5),(x0+.1,2.5,-4.98),(x1-.1,2.5,-4.98)]]
    for f in((3,2,5,4),(4,5,7,6),(6,7,9,8),(0,3,4),(0,4,6,8),(2,1,5),(5,1,9,7)): bm.faces.new([V[i]for i in f])
    bm.verts.index_update();emit(bm,'steel');box(w,.04,.03,c,2.07,-3.985,'chrome',.01,2);n=int(w/.5)
    for k in range(n): box(w/n-.03,.02,.62,x0+w/n*(k+.5),2.22,-4.5,'filter',.004,rx=.5)
    for k in range(2): box(.5,.03,.1,x0+w*(.28+.44*k),2.1,-4.12,'warm',.01)
    box(.5,1.0,.4,c,2.95,-4.76,'steel',.01);[box(.52,.02,.42,c,y,-4.76,'steelD',.004)for y in(2.62,3.1)]
hood(-2.75,-.25);hood(.55,2.15)
# 棚：段ボール、缶、袋、計量カップ
for x in(-3.9,5.85):
    for dx in(-.54,.54):
        for z in(-4.9,-4.48): cyl(.014,2.05,x+dx,1.03,z,'chrome',8);cyl(.02,.03,x+dx,.02,z,'blk',8)
    for y in(.25,.95,1.65):
        for k in range(8): box(1.08,.006,.006,x,y,-4.9+k*.06,'chrome',0)
        for s in(-1,1): box(1.1,.022,.01,x,y-.006,-4.69+s*.21,'chrome',.003)
        t=x-.48
        while t<x+.36:
            w=rn(.24,.38);h=rn(.2,.4);k=random.random()
            if k<.66: box(w,h,.36,t+w/2,y+.005+h/2,-4.69,'kraft',.008);box(w+.002,.002,.05,t+w/2,y+h+.006,-4.69,'bag',0);box(w*.5,h*.34,.002,t+w/2,y+h*.5,-4.508,'paper',0);box(w*.34,h*.08,.003,t+w/2,y+h*.56,-4.507,'redM',0)
            elif k<.85: [cyl(.07,.16,t+.08+a*.15,y+.085+b*.165,-4.62,'steel' if a else 'redM',16)for a in range(2)for b in range(2)];w=.3
            else: [box(.3,.05,.3,t+.15,y+.03+b*.056,-4.68,'bag',.02,2,ry=rn(-.1,.1))for b in range(5)];w=.3
            t+=w+.03
# 調理台：下段に食材の箱、上に深いバット
tz=-2.75;box(4.24,.045,.82,0,.85,tz,'steel',.014,2);box(4.1,.02,.7,0,.28,tz,'steel',.006);box(4.16,.06,.02,0,.8,tz+.38,'steel',.004);box(4.16,.06,.02,0,.8,tz-.38,'steel',.004)
for x in(-2,2):
    for z in(-.34,.34): cyl(.02,.82,x,.42,tz+z,'chrome',10);cyl(.028,.04,x,.03,tz+z,'blk',10)
for k in range(7):
    x=-1.75+k*.58;h=rn(.24,.38)
    if k%3==1: lathe([(0,0),(.15,0),(.165,.02),(.17,.32),(.178,.325),(.178,.34),(0,.34)],x,.29,tz,'white',20)
    else: box(.46,h,.5,x,.295+h/2,tz,'kraft',.008);box(.462,.003,.05,x,.297+h,tz,'bag',0);box(.2,.1,.002,x,.3+h*.55,tz+.252,'paper',0)
for x in(-1.4,0,1.4):
    z=tz-.02
    for s in(-1,1): box(.56,.09,.014,x,.915,z+s*.27,'steel',.004);box(.014,.09,.54,x+s*.28,.915,z,'steel',.004);box(.6,.01,.03,x,.962,z+s*.28,'steel',.004);box(.03,.01,.58,x+s*.29,.962,z,'steel',.004)
    box(.55,.012,.53,x,.88,z,'steelD',0)
box(.36,.022,.26,.72,.885,tz+.2,'white',.008,2);box(.2,.003,.035,.74,.899,tz+.2,'chrome',.001);cyl(.011,.1,.6,.902,tz+.2,'blk',8,rz=math.pi/2)
# ドリンクの機械
box(.95,.78,.52,-5.45,.43,-3.5,'steel',.012,2);box(.9,.07,.46,-5.45,.035,-3.5,'blk',0);[box(.45,.66,.014,-5.45+s*.235,.43,-3.235,'steel',.008,2)for s in(-1,1)];box(.96,.04,.56,-5.45,.84,-3.5,'steel',.012,2)
box(.86,.66,.4,-5.45,1.2,-3.57,'redM',.03,3);box(.8,.2,.02,-5.45,1.42,-3.365,'lamp',.006);box(.8,.03,.26,-5.45,.876,-3.33,'blk',.006);[box(.76,.006,.008,-5.45,.894,-3.43+k*.024,'chrome',0)for k in range(9)]
for i,c in enumerate(('redM','yel','green','must','white')): x=-5.77+i*.16;box(.12,.14,.05,x,1.2,-3.35,c,.014,2);lathe([(0,0),(.012,0),(.016,.05),(.016,.07),(0,.07)],x,1.05,-3.33,'blk',10);box(.022,.05,.012,x,1.05,-3.3,'blk',.004)
for k in range(2): lathe([(0,0),(.037,0),(.05,.15),(.054,.152),(.054,.158),(0,.158)],-5.62+k*.34,.898,-3.3,'red',18);tube([(-5.61+k*.34,1.05,-3.3),(-5.59+k*.34,1.16,-3.29)],.005,'white',6)
box(1.5,.05,.03,2.45,1.76,-4.96,'steel',.008);[box(.11,.2+(i%3)*.05,.003,2.0+i*.15,1.63-(i%3)*.025,-4.945,'paper',0,rz=rn(-.04,.04))for i in range(6)]
box(.3,.42,.03,-3.05,1.55,-4.965,'white',.006);[box(.22,.008,.003,-3.05,1.68-k*.045,-4.948,'grey',0)for k in range(6)];cyl(.15,.04,-3.05,2.15,-4.97,'redM',28,rx=math.pi/2);cyl(.132,.042,-3.05,2.15,-4.968,'white',28,rx=math.pi/2);box(.008,.09,.004,-3.05,2.19,-4.944,'blk',0);box(.006,.07,.004,-3.02,2.15,-4.944,'blk',0,rz=-1.2)
# 消火器・モップ・ゴミ箱
lathe([(0,0),(.07,0),(.075,.02),(.075,.38),(.05,.44),(.025,.46),(.025,.5),(0,.5)],6.25,.12,-3.6,'redM',18);box(.05,.05,.1,6.25,.64,-3.58,'blk',.01);box(.5,.72,.42,6.15,.37,-1.6,'grey',.04,3);box(.54,.06,.46,6.15,.75,-1.6,'blk',.02,2)
# ======== カウンター ========
cz=.4;DENS[0]=2.0;box(7.56,.045,.74,0,.975,cz,'steel',.018,3);box(7.4,.06,.02,0,.925,cz+.33,'steel',.006);box(7.44,.05,.02,0,.93,cz-.33,'steel',.006)
# 客側：溝のある赤い板、ステンレスの帯
box(7.4,.80,.03,0,.52,cz+.3,'redM',.004);[box(.018,.74,.014,-3.6+k*.15,.52,cz+.318,'red',.006)for k in range(49)]
box(7.44,.05,.03,0,.885,cz+.325,'chrome',.01,2);box(7.44,.11,.04,0,.07,cz+.31,'steel',.008);box(7.44,.03,.02,0,.16,cz+.325,'yel',.004)
for s in(-1,1): box(.03,.92,.62,s*3.71,.49,cz,'redM',.006);box(.04,.95,.03,s*3.71,.5,cz+.3,'chrome',.01)
# 店員側：開いた棚。紙コップ、袋、箱、ソース、トレー
bx=[-3.69,-2.46,-1.23,0,1.23,2.46,3.69]
for x in bx: box(.03,.9,.58,x,.48,cz-.02,'steel',.006)
box(7.38,.02,.56,0,.13,cz-.02,'steel',.004);box(7.38,.1,.02,0,.07,cz-.25,'steelD',.004);box(7.38,.02,.56,0,.53,cz-.02,'steel',.004);box(7.38,.035,.016,0,.535,cz-.3,'steel',.005);box(7.38,.035,.016,0,.135,cz-.3,'steel',.005)
def cups(x,y,z,n,c,r=.045): # 重ねた紙コップ
    for k in range(n): lathe([(r*.72,0),(r,.02+r*2),(r*1.07,.022+r*2),(r*1.07,.03+r*2),(r*.98,.03+r*2)],x,y+k*.017,z,c,14)
    lathe([(0,0),(r*.72,0)],x,y,z,c,14)
def cupdn(x,y,z,n,c,r=.045):
    for k in range(n): lathe([(r*1.0,0),(r*1.07,0),(r*1.07,.008),(r,.01),(r*.9,.016+ (r*2 if k==n-1 else 0))]+([(0,.016+r*2)] if k==n-1 else []),x,y+k*.017,z,c,14)
z=cz-.1
for k in range(6): cupdn(-3.55+k*.19,.54,z-.03,9+k%3,('red','white','yel')[k%3],.05);cupdn(-3.55+k*.19,.54,z+.12,11,'white',.05)
for k in range(3): box(.34,.3,.42,-3.48+k*.4,.295,cz-.03,'kraft',.008);box(.2,.1,.002,-3.48+k*.4,.3,cz-.242,'paper',0);box(.12,.03,.003,-3.48+k*.4,.32,cz-.243,'redM',0)
for k in range(4): [box(.24,.007,.3,-2.3+k*.29,.545+q*.0085,z+.05,'bag',.002,ry=rn(-.05,.05))for q in range(14+k*3)]
for k in range(2): lathe([(0,0),(.17,0),(.18,.02),(.2,.34),(.215,.345),(.215,.36),(.19,.36),(.17,.05),(0,.05)],-2.12+k*.55,.145,cz-.05,('grey','white')[k],22)
for k in range(3):
    for q in range(4): box(.2,.07,.2,-1.05+k*.3,.58+q*.076,z+.04,('yel','red','white')[k],.012,2,ry=rn(-.06,.06));box(.202,.004,.202,-1.05+k*.3,.586+q*.076,z+.04,'paper',0)
box(.5,.26,.4,-.9,.275,cz-.04,'redM',.02,2);box(.44,.01,.34,-.9,.4,cz-.04,'blk',0);[lathe([(0,0),(.035,0),(.037,.01),(.037,.14),(.012,.19),(.008,.23),(0,.23)],-1.05+(k%4)*.1,.3,cz-.12+(k//4)*.13,('ketch','must')[k%2],12)for k in range(8)];box(.36,.34,.44,-.32,.315,cz-.03,'kraft',.008);box(.2,.12,.002,-.32,.32,cz-.252,'paper',0)
for k in range(2): [box(.44,.011,.32,.33+k*.5,.546+q*.0125,z+.07,('yel','redM')[k],.005,ry=rn(-.03,.03))for q in range(20)]
box(.98,.36,.02,.61,.33,cz-.28,'steel',.008,2);tube(bend([(.4,.42,cz-.29),(.4,.42,cz-.33),(.82,.42,cz-.33),(.82,.42,cz-.29)],.02,3),.009,'chrome',7)
for k in range(5): box(.17,.2,.2,1.4+k*.21,.645,z+.05,'white',.01);box(.172,.06,.202,1.4+k*.21,.66,z+.05,('red','yel')[k%2],.01);box(.09,.012,.16,1.4+k*.21,.75,z+.05,'paper',.003)
for k in range(3): box(.34,.3,.42,1.44+k*.39,.295,cz-.03,'kraft',.008);box(.22,.1,.002,1.44+k*.39,.29,cz-.242,'paper',0)
for k in range(7): cupdn(2.6+k*.155,.54,z-.02,8+(k*5)%4,('white','red')[k%2],.042)
box(.52,.36,.44,2.82,.325,cz-.02,'blk',.02,2);box(.4,.24,.01,2.82,.35,cz-.243,'steelD',.006);[box(.34,.004,.006,2.82,.27+q*.02,cz-.25,'iron',0)for q in range(8)];box(.4,.3,.42,3.4,.295,cz-.03,'kraft',.008)
# 配線
for x in(-1.95,1.95): tube(bend([(x+.1,.99,cz-.2),(x+.14,.99,cz-.365),(x+.14,.72,cz-.35),(x+.3,.6,cz-.325),(x+.3,.56,cz-.31)],.05,5),.006,'blk',6)
# レジ：傾いた画面、現金引き出し、レシート、カード端末
for x in(-1.95,1.95):
    box(.4,.085,.38,x,1.043,cz-.05,'blk',.01,2);box(.38,.055,.01,x,1.04,cz-.243,'grey',.004);cyl(.007,.01,x+.14,1.04,cz-.25,'chrome',8,rx=math.pi/2);cyl(.05,.02,x,1.095,cz-.02,'iron',18);box(.05,.12,.03,x,1.15,cz+.01,'iron',.01)
    T=TR(x,1.255,cz-.01,.3);box(.36,.25,.028,0,0,0,'blk',.012,3,par=T);box(.325,.215,.004,0,0,-.0145,'scr',0,par=T)
    for a in range(4):
        for b in range(3): box(.058,.045,.003,-.12+a*.066,.06-b*.056,-.0172,('red','yel','white','must','grey')[(a+b*2)%5],.002,par=T)
    box(.05,.16,.003,.135,-.01,-.0172,'white',.002,par=T);box(.13,.11,.15,x+.33,1.05,cz-.06,'blk',.014,2);box(.08,.07,.002,x+.33,1.13,cz-.07,'paper',0,rx=-.35);box(.08,.02,.15,x-.3,1.01,cz+.12,'blk',.008,2);box(.06,.012,.05,x-.3,1.021,cz+.09,'scr',.002)
# トレーの山、ソース、紙ナプキン、ストロー立て、呼び鈴、つまようじ
for s in(-1,1):
    for i in range(8): box(.42,.013,.31,s*2.66+rn(-.006,.006),1.004+i*.0155,cz+.13,'yel' if s>0 else 'redM',.006,2,ry=rn(-.015,.015))
    for dx,m in((0,'ketch'),(.09,'must')): lathe([(0,0),(.031,0),(.034,.008),(.034,.125),(.028,.14),(.028,.15),(.016,.16),(.006,.205),(0,.205)],s*2.28+dx,.998,cz+.2,m,16)
    box(.15,.13,.12,s*1.5,1.063,cz+.2,'chrome',.012,2);box(.1,.05,.006,s*1.5,1.08,cz+.262,'paper',.002);box(.1,.03,.05,s*1.5,1.1,cz+.285,'paper',.004,rx=.5)
    lathe([(0,0),(.045,0),(.047,.01),(.047,.12),(.042,.12),(.04,.02),(0,.02)],s*1.25,.998,cz+.2,'steel',16);[tube([(s*1.25+rn(-.02,.02),1.02,cz+.2+rn(-.02,.02)),(s*1.25+rn(-.05,.05),1.24,cz+.2+rn(-.05,.05))],.0035,('white','red')[k%2],5)for k in range(9)]
lathe([(0,0),(.045,0),(.047,.008),(.04,.012)],.62,.998,cz+.22,'blk',18);lathe([(.042,.012),(.038,.035),(.02,.05),(.006,.053),(.006,.062),(0,.062)],.62,.998,cz+.22,'chrome',18)
# 両端の鉄板とフライヤー
g,f=-3.32,3.32;box(.8,.15,.62,g,1.07,cz,'steel',.014,2);box(.72,.02,.48,g,1.155,cz,'iron',.005);box(.8,.16,.016,g,1.2,cz+.3,'steel',.005)
for s in(-1,1): box(.016,.1,.58,g+s*.392,1.18,cz,'steel',.004)
for i in range(3): lathe([(.03,0),(.03,.006),(.023,.01),(.021,.028),(0,.03)],g-.24+i*.24,1.07,cz-.31,'blk',16,rx=-math.pi/2);box(.005,.024,.005,g-.24+i*.24,1.08,cz-.342,'white',0)
T=TR(g+.3,1.172,cz-.14,0,.25);box(.1,.004,.12,0,0,0,'chrome',.001,par=T);tube([(0,.004,-.06),(0,.035,-.12),(0,.04,-.24)],.006,'chrome',6,par=T);cyl(.013,.12,0,.041,-.27,'blk',10,rx=math.pi/2,par=T)
box(.8,.2,.62,f,1.09,cz,'steel',.014,2);box(.8,.2,.03,f,1.3,cz+.28,'steel',.01,2)
for d in(-.19,.19):
    box(.33,.012,.46,f+d,1.19,cz-.02,'oil',0);[box(.35,.02,.014,f+d,1.198,cz-.02+s*.24,'steel',.004)for s in(-1,1)]
    for y in(1.21,1.31): tube([(f+d-.13,y,cz-.17),(f+d+.13,y,cz-.17),(f+d+.13,y,cz+.13),(f+d-.13,y,cz+.13),(f+d-.13,y,cz-.17)],.0045,'chrome',5)
    for k in range(7): a=f+d-.13+k*.0433;tube([(a,1.31,cz-.17),(a,1.205,cz-.17),(a,1.205,cz+.13),(a,1.31,cz+.13)],.0025,'chrome',4)
    for k in range(7): a=cz-.17+k*.05;tube([(f+d-.13,1.31,a),(f+d-.13,1.205,a),(f+d+.13,1.205,a),(f+d+.13,1.31,a)],.0025,'chrome',4)
    tube(bend([(f+d,1.31,cz-.17),(f+d,1.36,cz-.22),(f+d,1.37,cz-.36)],.03,4),.007,'chrome',6);cyl(.014,.12,f+d,1.37,cz-.38,'blk',10,rx=math.pi/2)
# ======== 客席 ========
DENS[0]=1.0
for sx in(-1,1):
    for n,z in enumerate((3.8,6.5)):
        x=sx*5
        def grp(dx,dz,o=0): piece((x+dx,.5,z+dz),(sx*.5,0,.2),(2.75 if n else 3.05)+o,1)
        grp(0,0);lathe([(0,0),(.43,0),(.445,.008),(.445,.03),(.435,.038),(0,.038)],x,.715,z,'wood',36);lathe([(.446,0),(.452,.004),(.452,.026),(.446,.03)],x,.718,z,'chrome',36)
        lathe([(0,0),(.27,0),(.275,.01),(.25,.024),(.06,.045),(.036,.08),(.034,.62),(.05,.68),(.16,.712),(0,.713)],x,.003,z,'iron',22)
        box(.44,.014,.32,x,.762,z,'redM',.006,2);box(.4,.002,.28,x,.7702,z,'paper',0);lathe([(0,0),(.032,0),(.044,.13),(.047,.132),(.047,.138),(0,.14)],x+.14,.77,z+.08,'red',18);tube([(x+.145,.9,z+.08),(x+.165,1.0,z+.085)],.004,'white',6)
        box(.1,.06,.07,x-.1,.8,z-.06,'paper',.02,2,ry=.4);box(.09,.05,.05,x+.04,.795,z-.09,'red',.006);[box(.008,.07,.008,x+.01+k*.011,.835+rn(-.01,.015),z-.09+rn(-.015,.015),'must',.002,rz=rn(-.2,.2))for k in range(7)];box(.07,.001,.07,x-.02,.7715,z+.08,'bag',0,ry=.5)
        box(.09,.1,.07,x-.26,.805-.0,z+.22,'chrome',.01,2);lathe([(0,0),(.02,0),(.022,.07),(.016,.085),(0,.088)],x-.16,.755,z+.27,'white',12);lathe([(0,0),(.02,0),(.022,.07),(.016,.085),(0,.088)],x-.1,.755,z+.3,'iron',12)
        for s in(-1,1): # パイプ椅子：曲げた鉄管に赤い座面
            grp(0,s*.74,.05);T=TR(x+rn(-.05,.05),0,z+s*.74,0,(0 if s>0 else math.pi)+rn(-.22,.22))
            for a in(-1,1):
                tube(bend([(a*.18,.01,-.2),(a*.17,.44,-.18),(a*.17,.45,.16),(a*.18,.01,.2)],.05,5),.0115,'chrome',8,par=T);tube(bend([(a*.17,.44,.14),(a*.175,.62,.19),(a*.165,.86,.235)],.1,5),.0115,'chrome',8,par=T);cyl(.016,.014,a*.18,.008,-.2,'blk',8,par=T);cyl(.016,.014,a*.18,.008,.2,'blk',8,par=T)
            tube([(-.165,.86,.235),(.165,.86,.235)],.0115,'chrome',8,par=T);tube([(-.17,.2,-.19),(.17,.2,-.19)],.008,'chrome',6,par=T);box(.4,.06,.39,0,.475,-.01,'leather',.026,3,par=T);box(.405,.012,.395,0,.452,-.01,'white',.005,par=T);box(.36,.24,.045,0,.74,.212,'leather',.02,3,rx=.14,par=T);box(.33,.018,.05,0,.74,.212,'white',.006,rx=.14,par=T)
# 壁ぎわの鉢植え、ゴミ箱、壁の照明
for sx in(-1,1):
    piece((sx*6.0,.6,1.55),(sx*.5,0,.2),2.95,1)
    if sx>0:
        box(.5,1.05,.5,6.1,.53,1.5,'redM',.02,2);box(.54,.05,.54,6.1,1.08,1.5,'wood',.016,2);box(.01,.18,.32,5.845,.82,1.5,'blk',.01);box(.012,.03,.2,5.842,.96,1.5,'white',.004);[box(.42,.013,.31,6.1,1.115+i*.0155,1.5,'yel',.006,2,ry=rn(-.05,.05)+1.57)for i in range(5)]
    else:
        lathe([(0,0),(.15,0),(.2,.36),(.215,.37),(.215,.4),(.19,.4),(.18,.36),(0,.36)],-6.05,.003,1.55,'white',22);lathe([(0,0),(.18,0)],-6.05,.37,1.55,'soil',16)
        for k in range(26):
            a=k*2.4;L=rn(.45,.85);t=rn(.25,.85);bm=bmesh.new();P=[]
            for q in range(6): u=q/5;r=.02+math.sin(t)*L*u;y=.38+math.cos(t*(.5+.8*u))*L*u;w=.045*math.sin(3.14*min(1,u*.92+.08));c=Vector((-6.05+math.cos(a)*r,y,1.55+math.sin(a)*r));n=Vector((-math.sin(a),0,math.cos(a)))*w;P.append((bm.verts.new(c-n),bm.verts.new(c+Vector((0,-.012,0))),bm.verts.new(c+n)))
            for p,q in zip(P,P[1:]): bm.faces.new((p[0],q[0],q[1],p[1]));bm.faces.new((p[1],q[1],q[2],p[2]))
            bm.verts.index_update();emit(bm,'green')
    for z in(1.15,3.75,6.45):
        piece((sx*6.4,2.35,z),(-sx*.3,.2,0),1.0+z*.04);cyl(.045,.02,sx*(X1-.01),2.3,z,'chrome',16,rz=math.pi/2);tube(bend([(sx*(X1-.02),2.3,z),(sx*(X1-.14),2.3,z),(sx*(X1-.14),2.4,z)],.05,5),.009,'chrome',8);lathe([(.03,0),(.075,-.1),(.08,-.13),(.076,-.13),(.028,-.004)],sx*(X1-.14),2.44,z,'redM',20);lathe([(0,-.045),(.02,-.04),(.028,-.02),(.02,0),(0,0)],sx*(X1-.14),2.4,z,'warm',12)
# つり下げの照明
for x in(-4.9,4.9,-1.9,1.9):
    for z in((3.8,6.5) if abs(x)>3 else (4.9,)):
        piece((x,2.95,z),(0,1,.2),1.5+rn(0,.2)+(0 if abs(x)>3 else .8));y=2.42 if abs(x)>3 else 2.72;tube([(x,3.4,z),(x,y+.2,z)],.005,'blk',6);cyl(.045,.03,x,3.385,z,'chrome',14);lathe([(.0,.2),(.02,.2),(.028,.14),(.06,.12),(.15,.05),(.19,0),(.186,0),(.145,.045),(.055,.112),(0,.118)],x,y,z,'red',28);lathe([(0,0),(.03,.01),(.042,.045),(.03,.085),(0,.095)],x,y+.01,z,'warm',14)
# ======== 正面 ========
fz=Z1+.05;pw=(X1-1.1)/3;DENS[0]=.8
for s in(-1,1):
    for i in range(3):
        xa=1.1+pw*i;xb=xa+pw;c=s*(xa+xb)/2;piece((c,1.3,fz),(s*.2,.1,1),2.6+abs(c)*.06);box(pw,.5,.16,c,.25,fz,'redM',.006);box(pw,.04,.24,c,.52,fz-.03,'steel',.01,2)
        for x in(xa+.03,xb-.03): box(.06,2.1,.09,s*x,1.57,fz,'iron',.008)
        box(pw,.06,.09,c,2.6,fz,'iron',.008);box(pw,.035,.07,c,1.95,fz,'iron',.006)
    piece((s*1.07,1.28,Z1+.55),(s*.2,.2,1),2.66)
    T=TR(s*1.07,1.28,Z1+.55,0,math.pi/2)
    for w,h,x,y in((1.0,.28,0,-1.1),(1.0,.1,0,1.2),(.08,2.46,-.47,0),(.08,2.46,.47,0)): box(w,h,.05,x,y,0,'iron',.008,par=T)
    tube(bend([(-s*.38,-.3,0),(-s*.38,-.3,.07),(-s*.38,.35,.07),(-s*.38,.35,0)],.03,4),.014,'chrome',8,par=T)
for i in range(10): x=X0+1.3*(i+.5);piece((x,3.0,Z1+.05),(0,.2,1),rn(2.4,3.2));box(1.3,.8,.2,x,3.0,Z1+.05,'redM',0);box(1.3,.04,.03,x,2.63,Z1-.06,'yel',.006);box(1.3,.04,.03,x,3.37,Z1-.06,'yel',.006)
# 外の歩道と車道
PIECE[0]=1;DENS[0]=.12;box(60,.1,4.2,0,-.08,10.3,'conc',0,world=True);box(60,.14,.2,0,-.1,12.45,'conc',.02);box(60,.1,14,0,-.2,19.5,'conc',0,world=True)
print('parts',len(PARTS),'tris',sum(len(f)-2 for p in PARTS for f in p[1]),'pieces',len(PCS))
