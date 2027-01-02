# 焼き付けた光のざらつきを、明るさの近い画素どうしでならしてから、3枚を縦に並べて保存
import numpy as np,os,sys
from PIL import Image
K=dict(lamp=2.85,day=1.15,open=1.0)
def den(a):
    for r in(1,2):
        n=np.zeros_like(a);w=np.zeros_like(a);b=a if r==1 else a
        med=np.median(np.stack([np.roll(a,(y,x),(0,1))for y in(-1,0,1)for x in(-1,0,1)]),0)
        for y in range(-2,3):
            for x in range(-2,3):
                q=np.roll(a,(y*r,x*r),(0,1));k=np.exp(-((q-med)/(med*.22+.012))**2)*np.exp(-(x*x+y*y)/5)*(q>0);n+=q*k;w+=k
        a=np.where(a>0,n/np.maximum(w,1e-6),0).astype('f4')
    return a
def fill(a): # 島のすき間を全部、近くの明るさで埋める（縮小したときの黒ずみを防ぐ）
    L=[];w=(a>0).astype('f4');v=a*w
    while v.shape[0]>4: L.append((v,w));v,w=[sum(q[y::2,x::2]for y in(0,1)for x in(0,1))/4 for q in(v,w)]
    r=v/np.maximum(w,1e-6)
    for v,w in L[::-1]: r=np.repeat(np.repeat(r,2,0),2,1);c=np.clip(w*1.0,0,1);r=np.where(w>0,v/np.maximum(w,1e-6),r)
    return r
O=[]
for k in K:
    f=f'/tmp/lm_{k}.npy'
    if os.path.exists(f): a=fill(np.maximum(den(np.load(f).astype('f4')),0))[::-1]*K[k]
    else: a=np.zeros((2048,2048))+.4
    O.append((np.sqrt(np.clip(a/4,0,1))*255+.5).astype('uint8'))
Image.fromarray(np.vstack(O)).save('game/art/lm.webp',quality=88);print(os.path.getsize('game/art/lm.webp'))
if os.path.exists('/tmp/env.exr'):
    import bpy;im=bpy.data.images.load('/tmp/env.exr');w,h=im.size;e=np.empty(w*h*4,'f4');im.pixels.foreach_get(e);e=e.reshape(h,w,4)[::-1,:,:3]*2.2;Image.fromarray((np.sqrt(np.clip(e/6,0,1))*255).astype('uint8')).save('game/art/env.webp',quality=88);print('env',e.mean(),w,h)
