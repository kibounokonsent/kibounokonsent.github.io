"""エカマータを、作者の元のベクター絵（source/ekamata.svg）から部品に分ける（assets/eden/places/rig/ek-*.webp）。要 playwright と Chrome。
重なりの順の番号で分けてある：0〜306 体と腕と尾、307〜312 頭、313〜452 瞳、453〜554 右の翼、555〜656 左の翼、657〜 光輪"""
from playwright.sync_api import sync_playwright
import cv2,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'../../assets/eden/places/rig/')
PART={'ek-body':(0,307),'ek-head':(307,313),'ek-iris':(313,453),'ek-wr':(453,555),'ek-wl':(555,657),'ek-halo':(657,9999)}
s=open(H+'/source/ekamata.svg').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1000,'height':663},device_scale_factor=2)
    g.set_content('<style>body{margin:0;background:transparent}svg{width:1000px;height:663px;display:block}</style>'+s.replace('<svg ','<svg preserveAspectRatio="none" ',1))
    for n,(a,z) in PART.items():
        g.evaluate("([a,z])=>document.querySelectorAll('svg path').forEach((e,i)=>e.style.visibility=i>=a&&i<z?'visible':'hidden')",[a,z]);g.screenshot(path='/tmp/_ek.png',omit_background=True)
        i=cv2.imread('/tmp/_ek.png',-1).astype(np.float32);k=i[...,3:]/255;i[...,:3]*=k;i=cv2.resize(i,(1000,663),interpolation=cv2.INTER_AREA);i[...,:3]/=np.maximum(i[...,3:]/255,1e-3);i=np.clip(i,0,255).astype(np.uint8)
        cv2.imwrite(O+n+'.webp',i,[cv2.IMWRITE_WEBP_QUALITY,88]);print(n,os.path.getsize(O+n+'.webp')//1000)
    b.close()
