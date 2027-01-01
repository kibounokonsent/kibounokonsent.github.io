"""刹那の奈落の奥の壁。乾いて黒ずんだ血の色（新しい血の赤ではなく、茶と黒へ寄った色）を土台に、
   膜のひだ、すじ、ひだの影、膿とあざの色むらを重ねる。python3 naraku.py → naraku.webp"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates as MC, zoom
W,H=1400,868;R=np.random.default_rng(11);yy,xx=np.mgrid[0:H,0:W].astype(float)
def noise(cx,cy,o=5,rid=False):
    s=np.zeros((H,W));a=1;t=0
    for k in range(o):
        n=(int(H/cy*2**k)+3,int(W/cx*2**k)+3)
        if n[0]>H or n[1]>W:break
        q=zoom(R.random(n),(H/(n[0]-2),W/(n[1]-2)),order=3)[:H,:W];q=(1-np.abs(q*2-1))**2 if rid else q;s+=q*a;t+=a;a*=.52
    s/=t;return (s-s.min())/(s.max()-s.min())
wx=(noise(420,360,3)-.5)*210;wy=(noise(300,300,3)-.5)*130
warp=lambda a,k=1:MC(a,[np.clip(yy+wy*k,0,H-1),np.clip(xx+wx*k,0,W-1)],order=1)
fold=warp(noise(150,620,4,True));fib=warp(noise(46,900,3,True));cell=warp(noise(190,170,4,True),.6);big=noise(520,420,3)
# ひだの凹凸。腸や筋膜のように、太いひだの上に細いすじと小さなこぶが乗る。上のほうから弱い光をあてて、しわの影を出す
fold2=warp(noise(92,300,4,True),1.5);lump=warp(noise(58,50,3),.8);hgt=G(.9*fold+.75*fold2+.35*cell+.22*fib+.16*lump,1.1);gy,gx=np.gradient(hgt);sh=np.clip(.5-9*gy-5*gx,0,1.25);wet=np.clip((sh-.86)/.3,0,1)**2;pit=np.clip((.55-G(hgt,9))*1.5+(G(hgt,14)-hgt)*2.2,0,1)
d=np.hypot((xx-W*.5)/(W*.5),(yy-H*.49)/(H*.62));glow=np.exp(-(d/.34)**1.5)*.62+np.exp(-(d/.10)**2)*.45
v=.13+.34*fold*(.45+.55*fib)+.20*cell*big+glow*(.22+.95*fold*cell+.25*big);v=v*(.30+1.15*sh)+.22*wet*(.3+glow);v*=1-.85*pit;v*=1-.55*np.clip((d-.35)/1.0,0,1)
# たれた血のかたまり：上からのびて、先がふくらむ
for i in range(60):
    x=R.random()*W;l=H*(.15+R.random()**1.6*.8);w=3+R.random()*13;k=np.clip(yy/l,0,1.2);p=x+np.sin(yy*.011+i)*14+np.sin(yy*.031+i*2)*4;q=w*(.45+.35*np.sin(yy*.02+i)**2+.9*np.exp(-((k-.96)/.05)**2))*np.clip((1.06-k)/.06,0,1)**.5;v*=1-.72*np.exp(-np.abs((xx-p)/np.maximum(q,.01))**3)*(q>.02)
v=np.clip(v*.96,0,1)
P=np.array([[5,1,3],[20,4,6],[44,9,9],[70,13,12],[92,20,16],[116,38,27]])/255.;u=np.clip(v*1.35,0,.999)*5;i0=u.astype(int);f=(u-i0)[...,None];C=P[i0]*(1-f)+P[np.minimum(i0+1,5)]*f
m=lambda a,lo,hi:(lambda q:q*q*(3-2*q))(np.clip((a-lo)/(hi-lo),0,1))[...,None];lum=C.mean(2,keepdims=True)
C=C*(1-.62*m(noise(260,300,4),.56,.78))+lum*np.array([1.25,1.12,.42])*.62*m(noise(260,300,4),.60,.80)   # 膿
b=.6*m(noise(330,260,4),.55,.78);C=C*(1-b)+lum*np.array([1.15,.55,1.05])*b                              # あざ
Image.fromarray((np.clip(C,0,1)*255).astype('uint8')).save('naraku.webp',quality=86,method=6)
# 店のある世界のうしろ：うすくなった膜に、膿んだ明かりが透けている。丸くせず、裂けたようにゆがめ、血管を走らせる
S=slice(0,768);n1,n2,n3=(a[S,S] for a in(noise(210,210,3),warp(noise(120,210,4,True)),warp(noise(64,80,3,True),.8)));py,px=np.mgrid[0:768,0:768];X=(px-384)/384;Y=(py-384)/384;th=np.arctan2(Y,X)
r=np.hypot(X*1.12,Y*.86)*(1+.16*np.sin(th*3+1)+.09*np.sin(th*7+2))+(n1-.5)*.62+(n3-.5)*.10;r=np.minimum(r,np.hypot(X,Y)*.95+(n1-.5)*.16+(n3-.5)*.08);k=np.clip((.66-r)/.44,0,1);k=k*k*(3-2*k);edge=np.clip(1-np.hypot(X,Y),0,1);edge=np.clip(edge/.25,0,1)
vein=np.clip((n2-.60)/.25,0,1);tone=np.clip(k*(.62+.5*n3)-.95*vein*(.35+.65*k),0,1);Q=np.array([[24,5,7],[70,22,14],[126,70,32],[164,112,54],[186,150,84]])/255.;u=tone*3.999;i0=u.astype(int);f=(u-i0)[...,None];C=Q[i0]*(1-f)+Q[i0+1]*f
Image.fromarray((np.clip(np.concatenate([C,(np.clip(k*1.5,0,1)*edge)[...,None]],2),0,1)*255).astype('uint8'),'RGBA').save('membrane.webp',quality=84,method=6)
