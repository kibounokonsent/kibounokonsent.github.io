"""第四層の、葉の陰の巣（エカマータとリリンの居場所）。 python3 nook.py → out/nook-back.webp, out/nook-front.webp"""
from scenes import *
import sys
Q=float(sys.argv[1]) if len(sys.argv)>1 else 1
W,H=int(1600*Q),int(1280*Q);S=2;q=1.25*Q
FOV,CAM,PIT,CY=40,(0,-31,3.2),-11,.40
d=cr('n',W*S,H*S,FOV,CAM,PIT,CY,10,60,(-9,-13,15),4,41)
A=(d[2]<1e8).astype(np.float32);D=np.where(A>0,d[2],60).astype(np.float32);x,y,z=world(D,W*S,H*S,FOV,CAM,PIT,CY)
down=(d[1]>=2).astype(np.float32);lv=np.where((d[1]<2)&(d[1]>0),d[1],0)
# 葉の色：左は琥珀から若草、右は薔薇から菫と青
pal=[lin(c) for c in('c98a45','d8c074','5f9c80','b8546c','7f6aa8','5583ad')];wt=1e-4;col=0
ph=(x+20)/40*5+.8*np.sin(z*.45+x*.3)+.5*np.sin(x*.8-y*.7)
for i,c in enumerate(pal): w=np.exp(-((ph-i)/.62)**2)[...,None];col=col+w*c;wt=wt+w
col=col/wt
leaf=dn((col*.86+.05)*(lv**2.4)[...,None]*1.15,W,H);dl=cv2.GaussianBlur(np.clip(d[1]-2,0,1)*down,(0,0),2.4*q)/np.maximum(cv2.GaussianBlur(down,(0,0),2.4*q),.05)*down
nest=(d[1]<0).astype(np.float32)
lum=dn(d[0],W,H);N=dn(nest,W,H)[...,None];A1=dn(A,W,H)[...,None]
# うしろ：同じ大樹を、枝の下から見上げたところ。ぼかして遠くに置く
b=cr('b',W,H,62,(-9,-25,20),9,.62,52000,60,(0,-24,46));bx,by,bz=world(np.where(b[2]<1e8,b[2],60).astype(np.float32),W,H,62,(-9,-25,20),9,.62)
pp=(np.arctan2(bx,by+4)/6.283+.5)*6+.9*np.sin(bz*.22+bx*.13);bc=0;bw=1e-4
for i,c in enumerate([lin(c) for c in('b8546c','c98a45','d8c074','5f9c80','5583ad','7f6aa8')]): w=np.exp(-((np.mod(pp-i+3,6)-3)/.62)**2)[...,None];bc=bc+w*c;bw=bw+w
bl0=(bc/bw)*(b[1]**2.6)[...,None]*1.1;bg=bl0+(b[0]**1.7)[...,None]*.035
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
bg=bl(bg.astype(np.float32),7*q)*.30+bl(bg.astype(np.float32),40*q)*.14+np.array([.010,.0075,.0065],np.float32)*(.5+fbm(W,H,700*q,260*q,3))[...,None]
bg=bg*(1-.72*sm(Y/H,.42,.95))[...,None];g=np.clip(bg-.012,0,2);lu=bg.mean(2,keepdims=True);bg=np.maximum(lu+(bg-lu)*1.35,0).astype(np.float32);bg=bg*.62+.95*np.dstack([rays(np.ascontiguousarray(cv2.GaussianBlur(g[...,i].astype(np.float32),(0,0),4*q)),W*.36,-H*.25,L=.8) for i in range(3)])
near=.7*bl(leaf,60*q)+.5*bl(leaf,170*q)
glow=np.exp(-(((X-W*.742)/(W*.15))**2+((Y-H*.54)/(H*.10))**2))[...,None]*lin('ffdf9e')
straw=lin('c9a86a')*1.15+.02;bark=np.array([.10,.115,.135],np.float32)
L=(lum**2.1)[...,None]*1.15
fg=L*((1-N)*(bark*.55+near*.9)+N*(straw*.36+near*.6))+leaf+L*glow*.22
dw=dn(dl,W,H)[...,None];dm=dn(down,W,H)[...,None];fg=fg*(1-dm)+dm*(dw**1.5)*lin('ffeac2')*.42
bm=np.exp(-(((X-W*.40)-(Y+H*.1)*.16)/(W*(.10+.10*Y/H)))**2)*(1-.75*Y/H)*(.55+.9*fbm(W,H,150*q,900*q,17));bg=bg*.8+bm[...,None]*lin('ffdf9e')*.085
img=bg*(1-A1)+fg;vg=np.hypot((X-W/2)/W,(Y-H*.52)/H);img=img*(1-.55*sm(vg,.40,.8))[...,None];img+=.22*bl(leaf,12*q)+.20*bl(leaf,46*q)+glow*.085
mist=np.exp(-((Y-H*.93)/(H*.12))**2)*fbm(W,H,420*q,120*q,9);img=img*(1-.4*mist[...,None])+mist[...,None]*(near*.5+.008)
out('nook-back',img.astype(np.float32)*1.55,84)
# 手前：巣の前の縁だけ（中にいる者を隠す）
f=((nest>0)&(y<.75)&((((x-5.7)/3.5)**2+((y-1)/(.82*3.5))**2)>.78)).astype(np.uint8)
f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));n,lb,st,_=cv2.connectedComponentsWithStats(f)
f=np.isin(lb,[i for i in range(1,n) if st[i,4]>900]).astype(np.float32);fa=np.clip(dn(f,W,H),0,1)
im=cv2.imread('out/nook-back.webp');cv2.imwrite('out/nook-front.webp',np.dstack([im,(fa*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,84])
c=im.copy();c[fa>.5]=c[fa>.5]//2+np.array([90,0,90],np.uint8);cv2.imwrite('out/chk.jpg',np.hstack([im,c]))
