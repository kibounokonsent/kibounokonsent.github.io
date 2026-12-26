# はじまりのページの絵：大樹（楽園の入口の絵から、まわりの黒を抜いたもの）と、龍の羽根
# 羽根のつくりは実物に合わせる：軸（羽軸）から斜めに枝が並び、先は閉じた面、根もとは綿毛、下は枝のない管
import cairocffi as C, numpy as np, cv2, math, random, os
from PIL import Image
R=os.path.dirname(os.path.abspath(__file__))+'/../../assets/images/'
a=cv2.imread(R+'eden/entry-wide-dark.webp').astype(np.float32);h,w=a.shape[:2]
y,x=np.mgrid[0:h,0:w].astype(np.float32);l=a.mean(2)
d=np.hypot((x-w/2)/(w*.5),(y-h*.5)/(h*.52));f=np.clip((1-d)/.38,0,1);f=f*f*(3-2*f)
rs=np.random.RandomState(1);al=np.clip((l-5)/250,0,1)*f;al=np.where(al>0,al+(rs.rand(h,w)-.5)*.006,0);o=np.dstack([np.full_like(l,246),np.full_like(l,246),np.full_like(l,244),np.clip(al*255*1.04,0,255)]).astype(np.uint8)
Image.fromarray(cv2.resize(o,(1360,850),interpolation=cv2.INTER_AREA)).save(R+'genesis/tree.webp',quality=30,alpha_quality=80,method=6)
W,H=560,1500;s=C.ImageSurface(C.FORMAT_ARGB32,W,H);c=C.Context(s);r=random.Random(8)
ax=lambda t:(W*.47+58*math.sin(t*1.7-.2)-14, 40+t*1400)            # 羽軸：先(0)から根もと(1)へ、ゆるく反る
def tan(t):
    p,q=ax(t-.004),ax(t+.004);return math.atan2(q[1]-p[1],q[0]-p[0])
gaps={-1:[(.30,.017),(.55,.024)],1:[(.21,.013),(.46,.022),(.63,.018)]}     # 面が裂けているところ
for side,wd in((-1,118),(1,186)):
    n=1150
    for i in range(n):
        t=.004+.80*(i/n);j=0
        for g,ww in gaps[side]:
            if 0<t-g<ww:j=(1-(t-g)/ww)
        prof=math.sin(min(1,(t+.02)/.30)*math.pi/2)**.8*(1-max(0,(t-.60)/.42)**1.6*.5)
        down=max(0,(t-.60)/.2);L=wd*prof*(1-.12*r.random()*(1+down*2))
        x0,y0=ax(t);b=tan(t);ang=b+math.pi-side*math.radians(34+16*t+down*r.uniform(-26,34)-j*13)*(1)
        # 枝は先へ向かって反る
        e=(x0+math.cos(ang)*L,y0+math.sin(ang)*L);cv=ang-side*(.24+.3*down*r.uniform(-1,1.4))
        m=(x0+math.cos(ang+side*.20)*L*.55,y0+math.sin(ang+side*.20)*L*.55)
        c.move_to(x0,y0);c.curve_to(m[0],m[1],m[0],m[1],e[0]+math.cos(cv)*L*.05,e[1]+math.sin(cv)*L*.05)
        sh=.60+.24*math.sin(i*.043+side)+.16*r.random();k=(.36 if down<=0 else .26*(1-.45*min(1,down)))
        c.set_line_width(1.7 if down<=0 else 1.0);c.set_source_rgba(sh,sh,sh*.985,k);c.stroke()
        if down>0 and r.random()<.7:                               # 綿毛の細かい毛
            for q in range(5):
                u=r.uniform(.35,1);px,py=x0+(e[0]-x0)*u,y0+(e[1]-y0)*u;z=r.uniform(0,6.28);c.move_to(px,py);c.line_to(px+math.cos(z)*13,py+math.sin(z)*13);c.set_line_width(.6);c.set_source_rgba(1,1,1,.13);c.stroke()
for i in range(400):
    t=i/400;p,q=ax(t),ax(t+.0026);c.move_to(*p);c.line_to(*q);c.set_line_width(1.2+6.2*t**.8);v=.98 if t>.06 else .9;c.set_source_rgba(v,v,v*.98,.92);c.set_line_cap(1);c.stroke()
for i in range(400):
    t=i/400;p,q=ax(t),ax(t+.0026);z=1+2*t;c.move_to(p[0]+z,p[1]);c.line_to(q[0]+z,q[1]);c.set_line_width(.5+1.5*t);c.set_source_rgba(.45,.45,.47,.5);c.stroke()
b=np.frombuffer(s.get_data(),np.uint8).reshape(H,W,4).astype(np.float32);A=b[...,3:];rgb=np.clip(b[...,2::-1]/np.maximum(A,1)*255,0,255)
Image.fromarray(np.dstack([rgb,A]).astype(np.uint8)).resize((299,800),Image.LANCZOS).save(R+'genesis/feather.webp',quality=82,method=6)
