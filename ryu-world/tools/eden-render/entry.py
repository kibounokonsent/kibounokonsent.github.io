
from comp2 import *
import os,comp2
comp2.birds=lambda img,*a,**k:img
os.makedirs('pv',exist_ok=True)
def out(n,W,H,**k):
    r=[]
    for a in('dark','light'):
        x=scene(a,W=W,H=H,**k);r.append(np.clip(grain(np.clip(x,0,1),3)*255,0,255).astype(np.uint8));cv2.imwrite('pv/%s-%s.webp'%(n,a),r[-1],[cv2.IMWRITE_WEBP_QUALITY,84])
    return r
w=out('wide',2240,1400,q=1.4,cam=(58,0,-101,2.6,.745))
import math
W,H,q=1080,2160,1.2;f=1300*q/ (900/900);fov=2*math.degrees(math.atan(W/2/(1290*1.2)))
t=out('tall',W,H,q=1.1,cyy=H*.70-355,cam=(fov,0,-101,2.6,.70))
cv2.imwrite('chk.png',np.hstack([cv2.resize(i,(int(i.shape[1]*800/i.shape[0]),800),interpolation=cv2.INTER_AREA) for i in w+t]))
