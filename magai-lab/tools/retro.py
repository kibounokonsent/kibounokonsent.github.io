"""Turn a photo cut-out into a retro low-poly-era sprite or texture, the way the reference shots look:
shrink hard (nearest), a small palette per asset, a 4x4 ordered (Bayer) dither so gradients become a fine dot pattern,
a little crushed blacks and lifted mids, alpha kept hard-edged. Usage:
  python3 retro.py in.png out.png --h 96 --colors 24 --grade 1,0.97,0.9 [--tile]"""
import sys,argparse
import numpy as np
from PIL import Image
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.5
def retro(im,h,colors,grade=(1,1,1),dither=.09,tile=False,contrast=1.5,light=None):
    im=im.convert('RGBA');w=max(1,round(im.width*h/im.height))
    small=im.resize((w,h),Image.BOX);a=np.array(small).astype(float)/255
    rgb=a[...,:3];al=a[...,3]
    from scipy import ndimage
    lum=rgb.mean(-1,keepdims=True);blur=ndimage.gaussian_filter(lum,(max(1,h/40),max(1,h/40),0))
    rgb=np.clip(blur+(rgb-blur)*1.8,0,1)  # bring back the creases and knuckles the shrink flattened
    m=rgb.mean();rgb=np.clip(.5+(rgb-.5)*contrast+(.5-m)*.2,0,1)  # an S of contrast, as under a single hard light
    if light is not None:rgb=rgb*light(h,w)[...,None]  # the scene's own light falling across it
    rgb=np.clip(rgb,0,1)**1.1*np.array(grade)
    yy,xx=np.mgrid[0:h,0:w];rgb=np.clip(rgb+B[yy%4,xx%4][...,None]*dither,0,1)
    q=Image.fromarray((rgb*255).astype(np.uint8)).quantize(colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
    out=np.dstack([np.array(q),np.where(al>.5,255,0).astype(np.uint8)])
    return Image.fromarray(out,'RGBA')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('src');p.add_argument('dst');p.add_argument('--h',type=int,default=96);p.add_argument('--colors',type=int,default=24)
    p.add_argument('--grade',default='1,1,1');p.add_argument('--dither',type=float,default=.09);a=p.parse_args()
    retro(Image.open(a.src),a.h,a.colors,tuple(map(float,a.grade.split(','))),a.dither).save(a.dst)
