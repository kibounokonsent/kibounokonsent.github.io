"""戸口の奥と、最後の寄りでサタンの後ろに置く絵。ゲームの客席をそのまま撮ったもの（戸口から見た店内と、ドレの『失楽園』の絵が掛かった奥の壁）に、灯りと魔法陣の光輪を足す
   使い方：python3 backdrop.py 店内の画像 奥の壁の画像 → hallA.webp backA.webp"""
import sys,io,re,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from playwright.sync_api import sync_playwright
L=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(float)/255
lin=lambda a:a**2.2;out=lambda a:Image.fromarray((np.clip(a/(1+a*.35)*1.35,0,1)**(1/2.2)*255).astype('uint8'))
def blur(a,r):return gaussian_filter(a,(r,r,0))
def glow(a,cx,cy,r,c,k):
    h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];d=((x-cx)**2+(y-cy)**2)/r**2;return a+np.exp(-d*1.6)[...,None]*np.array(c)*k
# 戸口の奥：灯りのついた客席。逆光になるよう、まんなかを明るく
a=lin(L(sys.argv[1]));h,w=a.shape[:2];s=int(h*3.3/3.2);a=a[:,(w-s)//2:(w+s)//2];a=a*3.0;a=a+blur(np.clip(a-.35,0,2),14)*1.1;h,w=a.shape[:2];a=glow(a,w*.5,h*.46,w*.27,(1.0,.42,.14),.42);out(a).resize((960,931),Image.LANCZOS).save('hallA.webp',quality=82,method=6)
# 奥の壁
b=lin(L(sys.argv[2]));h,w=b.shape[:2];b=b*2.7;b=b+blur(np.clip(b-.30,0,3),16)*1.3
g=open('../../img/logo-ring.svg').read();R=int(h*.66)
with sync_playwright() as p:
    q=p.chromium.launch(args=['--no-sandbox']);e=q.new_page(viewport={'width':R,'height':R});e.set_content(f'<style>body{{margin:0;background:transparent}}svg{{display:block;width:{R}px;height:{R}px}}</style>'+g);S=Image.open(io.BytesIO(e.screenshot(omit_background=True))).getchannel('A');q.close()
m=np.zeros((h,w),'float32');cx,cy=w//2,int(h*.475);m[cy-R//2:cy-R//2+R,cx-R//2:cx-R//2+R]=np.asarray(S).astype('float32')/255
B=lambda r:gaussian_filter(m,r)[...,None]
b=blur(b,1.2);b=glow(b,cx,cy,h*.26,(1.0,.36,.12),.5);b=b+B(.7)*np.array([1.6,.62,.20])+B(5)*np.array([1.3,.26,.06])+B(18)*np.array([1.2,.16,.04])
y,x=np.mgrid[0:h,0:w];v=1-.55*np.clip((np.hypot((x-cx)/w*1.5,(y-cy)/h*1.15)-.38)/.5,0,1);b*=v[...,None]
P=int(h*.15);b=np.concatenate([b[P:0:-1]*np.linspace(.25,1,P)[:,None,None],b,b[-2:-2*P-2:-1]*np.linspace(1,.1,2*P)[:,None,None]]);o=out(b);o.resize((1800,round(1800*o.height/o.width)),Image.LANCZOS).save('backA.webp',quality=80,method=6);print(o.size)
