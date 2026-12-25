# 龍の間の空気：淡い霧の宇宙と、手前を流れる霞
from comp import *
def sv(n,x,q=80): cv2.imwrite(f'out/{n}.webp',np.clip(x*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
W,H=1800,1200;Y,X=np.mgrid[0:H,0:W].astype(np.float32);r=np.hypot((X-W/2)/W,(Y-H*.5)/H)
c=.62*fbm(W,H,620,300,5,6)+.38*fbm(W,H,190,90,8,5);x=.93-.30*np.clip((r-.16)/.55,0,1)**1.25+(c-.5)*.26
R=np.random.RandomState(4);st=np.zeros((H,W),np.float32)
for i in range(900): cv2.circle(st,(R.randint(W),R.randint(H)),1 if R.rand()<.9 else 2,float(R.rand()**3),-1,cv2.LINE_AA)
x=x-cv2.GaussianBlur(st,(0,0),.7)*.22+(R.rand(H,W).astype(np.float32)-.5)*.012
sv('void',x,84)
W,H=1400,700;Y,X=np.mgrid[0:H,0:W].astype(np.float32);a=np.clip((.6*fbm(W,H,420,120,21,6)+.4*fbm(W,H,120,46,22,5))*2.1-.72,0,1);a*=np.clip(1-np.hypot((X-W/2)/(W*.5),(Y-H/2)/(H*.5)),0,1)**.8
cv2.imwrite('out/haze.webp',np.dstack([np.full((H,W),250,np.uint8)]*3+[(np.clip(a*1.15,0,1)*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,70])
