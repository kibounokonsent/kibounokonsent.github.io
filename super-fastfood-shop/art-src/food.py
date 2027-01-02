# 食べ物の表面。バンズ上・肉・断面は「中心からの距離と角度」で開いた展開図なので、てっぺんも縁も伸びない
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
S=1024;A=np.ones((S,S,3))*.5;Nn=np.dstack([np.ones((S,S))*.5]*2+[np.ones((S,S))*.5])
def ns(n,s,k,wrap='reflect'): a=gf(np.random.default_rng(k).standard_normal((n,n)),s,mode=wrap);return a/a.std()
def fb(n,s0,k,o=5,w='reflect'): t=sum(ns(n,max(.6,s0/2**i),k+i,w)*.6**i for i in range(o));return t/t.std()
def hx(c): return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def put(x,y,rgb,h,k,ro):
    n=h.shape[0];w=h.shape[1];gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(gx**2+gy**2+1);A[y:y+n,x:x+w]=np.clip(rgb,0,1);Nn[y:y+n,x:x+w]=np.dstack([-gx/l*.5+.5,gy/l*.5+.5,np.clip(ro*np.ones((n,w)),0,1)])
def pol(n): y,x=np.mgrid[0:n,0:n];u=(x+.5)/n*2-1;v=(y+.5)/n*2-1;return u,v,np.hypot(u,v)
g=lambda a:a[...,None]
# バンズ上（卵を塗って焼いた濃い照り。縁へ行くほど明るく、ゴマ）
n=512;u,v,r=pol(n);f=fb(n,60,1);fine=ns(n,1.2,9);t=np.clip(r+f*.035,0,1.1);c=hx('#a9561b')*(1-g(sm(.1,.72,t)))+hx('#c27427')*g(sm(.1,.72,t));c=c*(1-g(sm(.72,.95,t)))+hx('#e2ae62')*g(sm(.72,.95,t));c=c*(1-g(sm(.93,1.02,t)))+hx('#f0d6a0')*g(sm(.93,1.02,t));c=c*(1+g(f*.05+fine*.012));h=f*.35+ns(n,3,12)*.12;ro=.30+f*.03
R=np.random.default_rng(5);P=[]
while len(P)<74:
    a=R.uniform(0,6.28);d=np.sqrt(R.uniform(0,1))*.8;q=(np.cos(a)*d,np.sin(a)*d)
    if all(np.hypot(q[0]-o[0],q[1]-o[1])>.085 for o in P):P.append(q)
for px,py in P:
    a=R.uniform(0,6.28);dx=(u-px)*np.cos(a)+(v-py)*np.sin(a);dy=-(u-px)*np.sin(a)+(v-py)*np.cos(a);w=.021*(1-.55*np.clip(dx/.04,-1,1));e=np.sqrt((dx/.036)**2+(dy/w)**2);sh=np.exp(-np.clip(np.hypot((u-px)/.042,(v-py-.008)/.036),0,9)**2*1.1);c=c*(1-g(sh)*.42);m=sm(1.06,.86,e);c=c*(1-g(m))+(hx('#f6e7bf')*(1-.16*g(np.clip(e,0,1)**2))*R.uniform(.9,1.03))*g(m);h=h+m*3.2*np.sqrt(np.clip(1-e**2*.9,0,1));ro=ro*(1-m)+.45*m
put(0,0,c,h,.9,ro)
# 肉（ひき肉の粒と焼き目。色は後からかけるので、ほぼ無彩色）
gr=ns(n,5,21);cl=np.abs(ns(n,7,22));cr=np.exp(-cl*5);b=fb(n,26,23);ch=sm(.2,1.5,fb(n,16,31));c=np.ones((n,n,3))*(.80+g(b*.07+gr*.055))-g(cr*.38);c=c*(1-g(ch)*.42)*np.array([1,.97,.94]);fat=sm(1.5,2.1,ns(n,3.5,41));c=c*(1-g(fat)*.45)+np.array([1,.93,.8])*g(fat)*.45;c*=1-.25*g(sm(.85,1.,r));put(512,0,c,gr*.8+b*.9-cr*2.2,1.5,.38+cr*.3+ch*.15-fat*.1)
# 断面（きめの細かい穴と、焼いた縁）
n=256;u,v,r=pol(n);p=ns(n,1.3,51);q=ns(n,2.6,52);ho=sm(1.1,2,p)+sm(1.3,2.2,q);c=hx('#f6e6c0')*(1-.24*g(np.clip(ho,0,1)))+g(fb(n,30,53)*.012);to=sm(.35,1,r+fb(n,20,54)*.08);c=c*(1-g(to)*.5)+hx('#d9a055')*g(to)*.5;put(0,512,c,-np.clip(ho,0,1)*1.5,1.2,.9)
# バンズ下の側面（横が一周、上が切り口側）
y=np.mgrid[0:n,0:n][0]/n;f=fb(n,24,61,5,'wrap');t=y+f*.05;c=hx('#eccb8c')*(1-g(sm(.05,.4,t)))+hx('#c98a42')*g(sm(.05,.4,t));c=c*(1-g(sm(.5,.95,t)))+hx('#a9642a')*g(sm(.5,.95,t));put(256,512,c*(1+g(f*.04)),f*.4,1,.5)
# ポテト（揚がった皮の気泡、角は濃い。無彩色ぎみ）
f=ns(n,(3,14),71,'wrap');bl=sm(1.2,2,ns(n,2.2,72,'wrap'));x=np.mgrid[0:n,0:n][1]/n;ed=np.minimum(x%.25,.25-x%.25)/.125;c=np.ones((n,n,3))*(.93+g(f*.03))*np.array([1,.99,.94]);c=c*(1-.28*g(sm(.28,0,ed)))*(1-.14*g(bl));put(512,512,c,f*.35+bl*1.0,1.3,.42)
# チーズ
f=fb(n,50,81);put(768,512,hx('#f6a51d')*(1+g(f*.03+ns(n,1,82)*.006)),f*.3,.8,.28)
# 肉の側面
gr=ns(n,4,91,'wrap');cr=np.exp(-np.abs(ns(n,6,92,'wrap'))*4.5);c=np.ones((n,n,3))*(.78+g(gr*.07))-g(cr*.4);put(0,768,c*np.array([1,.97,.94]),gr*.9-cr*2.2,1.5,.45)
# 紙箱・レタス
x=np.mgrid[0:n,0:n][1]/n;st=(np.floor(x*16)%2==0);c=np.where(g(st),hx('#bf2016'),hx('#f4e8cf'));c=np.where(g((y>.42)&(y<.74)),hx('#bf2016'),c);c=np.where(g((np.abs(y-.42)<.012)|(np.abs(y-.74)<.012)),hx('#f2b21c'),c);put(256,768,c+g(ns(n,1,95)*.008),ns(n,1,96)*.05,1,.6)
f=ns(n,(2,20),97,'wrap');c=hx('#7fb23a')*(1-g(sm(.2,.9,y)))+hx('#d4e39a')*g(sm(.2,.9,y));put(512,768,c*(1+g(f*.08)),f*.6,1.3,.4)
A[768:,768:]=1
Image.fromarray((A*255).astype('uint8')).save('game/art/food.webp',quality=90);Image.fromarray((np.clip(Nn,0,1)*255).astype('uint8')).save('game/art/foodn.webp',quality=92);Image.fromarray((A*255).astype('uint8')).save('/tmp/food.png')
