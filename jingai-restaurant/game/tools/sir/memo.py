"""シリウクスが見せる絵（img/memo_*.webp）。皿の絵を、手帳の紙にインクで描いたような線画にする。python3 memo.py"""
import glob,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates,sobel
R=os.path.dirname(os.path.abspath(__file__))+'/../../img/';W,H=420,280;rng=np.random.default_rng(5)
def noise(s,a=1.):n=gaussian_filter(rng.normal(size=(H,W)),s);return n/np.abs(n).max()*a
def paper():
    y,x=np.mgrid[0:H,0:W];c=np.ones((H,W,3))*np.array([.905,.855,.745]);c*=(1+noise(28,.07)+noise(1.2,.035))[...,None];e=np.minimum.reduce([x,y,W-1-x,H-1-y])+noise(5,3.5);c*=(1-.28*np.exp(-np.maximum(e,0)/16))[...,None];a=np.clip(e-1.5,0,1)
    f=np.exp(-((x-W*.5+noise(20,2))/1.3)**2)*.10;c*=(1-f)[...,None];return c,a
def put(ink,name,col=(.16,.06,.05)):
    c,a=paper();ink=np.clip(ink,0,1)[...,None]*.92;c=c*(1-ink)+np.array(col)*ink;o=np.dstack([np.clip(c,0,1),a]);Image.fromarray((o*255).astype('uint8'),'RGBA').save(R+f'memo_{name}.webp',quality=82,method=6)
def wob(a):y,x=np.mgrid[0:H,0:W];return map_coordinates(a,[y+noise(9,2.4),x+noise(9,2.4)],order=1,mode='nearest')
for f in sorted(glob.glob(R+'dish_*.webp')):
    n=os.path.basename(f)[5:-5]
    if n.startswith('x_'):continue
    i=Image.open(f).convert('RGBA');s=min(W*.86/i.width,H*.86/i.height);i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS);b=Image.new('RGBA',(W,H),(255,255,255,0));b.paste(i,((W-i.width)//2,(H-i.height)//2),i);v=np.asarray(b).astype(float)/255;A=v[...,3];g=(v[...,:3]@[.35,.5,.15])*A+(1-A)
    g1=gaussian_filter(g,1.1);e=np.hypot(sobel(g1,0),sobel(g1,1))+1.4*np.hypot(*(sobel(gaussian_filter(A,1.2),k) for k in(0,1)))
    L=np.clip((e-.14)/.42,0,1)**.8;y,x=np.mgrid[0:H,0:W];gs=gaussian_filter(g,2.2);p=noise(7,3.)
    def hat(an,per,th):d=x*np.sin(an)+y*np.cos(an)+p;return np.clip((th-gs)/.22,0,1)*np.clip(1-np.abs((d/per)%1-.5)*4+.3,0,1)*(A>.5)
    ink=np.maximum.reduce([L*.95,hat(.8,5.2,.50)*.6,hat(-.7,5.8,.30)*.65]);put(wob(ink)*(.82+noise(3,.18)),n)
put(np.zeros((H,W)),'paper')   # 字を書く紙（字はゲームの中で載せる）
