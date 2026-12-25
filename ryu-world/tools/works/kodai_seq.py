import sys;sys.path.insert(0,'/home/claude/tools')
import kodai_cap as k,cv2,numpy as np,os
k.moods['pale']=k.moods['pale'].replace('lit:[.62,.74,1.02]','lit:[.56,.66,.90]').replace('sun:[.62,.72,.95]','sun:[.60,.66,.82]')
N=21;k.run([(f'/tmp/ks{i:02d}.png','pale',.12+(i-10)*.034,.115,40) for i in range(N)])
O='/home/claude/src/ryu-world/assets/images/works/fronz/';im=[cv2.imread(f'/tmp/ks{i:02d}.png',-1) for i in range(N)]
al=np.max([i[...,3] for i in im],0);ys=np.where(al.max(1)>20)[0];xs=np.where(al.max(0)>20)[0];print(im[0].shape,xs[[0,-1]],ys[[0,-1]])
cx=im[0].shape[1]//2;h=max(cx-xs[0],xs[-1]-cx)+6;y0,y1=ys[0]-6,ys[-1]+7;tot=0
for i,a in enumerate(im):
    a=a[y0:y1,cx-h:cx+h].astype(np.float32);p=a.copy();p[...,:3]*=p[...,3:]/255;s=1000/p.shape[1];p=cv2.resize(p,(1000,round(p.shape[0]*s)),interpolation=cv2.INTER_AREA);p[...,:3]=p[...,:3]/np.maximum(p[...,3:],1)*255
    f=O+f'enoch-{i:02d}.webp';cv2.imwrite(f,np.clip(p,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,74]);tot+=os.path.getsize(f)
print(p.shape,tot//1024,'KB')
