"""
作者の絵を、動かすための部品に切り分ける（assets/eden/places/rig/）。
  エカマータ … からだ・頭（光輪つき）・左右の翼     リリン … 左右の翼・目玉・瞳
  鳩         … からだ・翼
使い方： python3 cut.py （鳩の元の絵は source/ に置く。作者の「ブレニアック」から）
翼をどけた跡は、まわりの色で少しだけ埋める（回したときに隙間が見えないように）。
"""
import cv2,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));P=os.path.join(H,'../../assets/eden/places/');O=P+'rig/'
def rd(f): return cv2.imread(f,-1)
def save(n,x,W=None):
    if W and x.shape[1]>W: x=cv2.resize(x,(W,round(x.shape[0]*W/x.shape[1])),interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+n+'.webp',x,[cv2.IMWRITE_WEBP_QUALITY,88])
def poly(shape,pts,s=1.):
    m=np.zeros(shape[:2],np.uint8);cv2.fillPoly(m,[np.round(np.array(pts,np.float32)*s).astype(np.int32)],255);return m
def soft(m): return cv2.GaussianBlur(m,(0,0),.8).astype(np.float32)/255
def part(x,m,grow=0,allow=None):
    """m の中だけを残す。grow：切り口から外へ、色を何px か延ばす（allow の中だけ）"""
    y=x.copy()
    if not grow: y[...,3]=(x[...,3]*soft(m)).astype(np.uint8);return y
    solid=((m>0)&(x[...,3]>200)).astype(np.uint8);k=cv2.getStructuringElement(2,(2*grow+1,)*2)
    want=(cv2.dilate(solid,k)>0)&(solid==0)&(allow>0)&(x[...,3]>200)      # もとから絵のあるところだけ
    rgb=cv2.inpaint(x[...,:3],((solid==0)&(cv2.dilate(solid,k)>0)).astype(np.uint8),3,cv2.INPAINT_TELEA)
    y[...,:3]=np.where(want[...,None],rgb,x[...,:3]);y[...,3]=np.maximum(np.where(m>0,x[...,3],0),np.where(want,255,0)).astype(np.uint8);return y

# --- エカマータ --- は、作者の元のベクター絵から ekamata.py で分ける

# --- リリン ---
for n,(cx,cy,r,ix,iy,ir,dx,dy,off) in {1:(268,87,60,281,81,42.5,1,0,-12),2:(176.5,193.5,32.5,181.5,193.5,21.5,1,-1,0),3:(313,99.5,59.5,302,91.5,40,1,0,14)}.items():
    x=rd(P+f'lilin-{n}.webp');h,w=x.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);d=np.hypot(X-cx,Y-cy)
    side=(X-cx-off)*dx+(Y-cy)*dy
    ball=np.clip(r+.5-d,0,1);out=1-np.clip(r-1.5-d,0,1)
    for s,k in(('l',-1),('r',1)):
        y=x.copy();y[...,3]=(x[...,3]*out*(side*k>0)).astype(np.uint8);save(f'li{n}-w{s}',y)
    y=x.copy();e=np.clip(ir+3-np.hypot(X-ix,Y-iy),0,1)[...,None];y[...,:3]=(y[...,:3]*(1-e)+255*e).astype(np.uint8);y[...,3]=(x[...,3]*ball).astype(np.uint8);save(f'li{n}-ball',y)
    y=x.copy();y[...,3]=(x[...,3]*np.clip(ir+1-np.hypot(X-ix,Y-iy),0,1)).astype(np.uint8);save(f'li{n}-iris',y)

# --- 鳩 ---
w=rd(H+'/source/dove-wing.webp');b=rd(H+'/source/dove-body.webp')
k=cv2.morphologyEx((w[...,3]>90).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));k=cv2.dilate(k,np.ones((5,5),np.uint8));w[...,3]=(w[...,3]*k).astype(np.uint8)
B=np.zeros_like(w);B[w.shape[0]-b.shape[0]:,:b.shape[1]]=b[:,:w.shape[1]]
save('dv-wing',w,420);save('dv-body',B,420)
legs=np.zeros(B.shape[:2],np.uint8);legs[int(.852*B.shape[0]):,int(.42*B.shape[1]):]=255
f=B.copy();f[...,3][legs>0]=0;save('dv-fly',f,420)
