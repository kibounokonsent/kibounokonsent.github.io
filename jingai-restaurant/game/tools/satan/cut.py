"""サタンのカットイン（目元のアップ）。使い方：python3 cut.py  → ../../img/cut_satan.webp（暗い顔）と cut_satan_eyes.webp（光る目だけ）
   satan.svg の 122〜194, 34.5〜64.5 を、一単位 24 画素で書き出す。二枚は同じ大きさで、ぴったり重なる"""
import io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
X,Y,W,H,S=121.9,34.5,72,30,24
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W*S,'height':H*S});g.set_content('<style>body{margin:0;background:transparent}svg{display:block}</style>'+open('satan.svg').read())
    g.evaluate("([x,y,w,h,s])=>{const v=window.V=document.querySelector('svg');v.setAttribute('viewBox',[x,y,w,h].join(' '));v.setAttribute('width',w*s);v.setAttribute('height',h*s);window.PP=[...v.querySelectorAll('path')]}",[X,Y,W,H,S])
    sh=lambda:Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
    full=sh();g.evaluate("PP.forEach((e,i)=>e.style.display=(i>=600&&i<=603)||(i>=608&&i<=702)||i>=705?'':'none')");eye=sh();b.close()
bg=Image.new('RGBA',full.size,(26,5,7,255));f=Image.alpha_composite(bg,full).convert('RGB')
# 顔は、暗がりのなかで赤い光を受けている色に
r,gg,bb=f.split();f=Image.merge('RGB',(r.point(lambda v:int(v*.60)),gg.point(lambda v:int(v*.36)),bb.point(lambda v:int(v*.42))));f=ImageEnhance.Contrast(f).enhance(1.12)
f.save('../../img/cut_satan.webp',quality=84,method=6)
a=eye.getchannel('A');lit=Image.merge('RGBA',(*[eye.getchannel(c).point(lambda v,k=k:min(255,int(v*1.5+k))) for c,k in(('R',60),('G',26),('B',18))],a))
o=Image.new('RGBA',eye.size,(255,30,16,0))
for rad,k in((60,1.5),(22,1.1),(7,.9)):
    m=a.filter(ImageFilter.GaussianBlur(rad)).point(lambda v:min(255,int(v*k)));l=Image.new('RGBA',eye.size,(255,34,18,0));l.putalpha(m);o=Image.alpha_composite(o,l)
o=Image.alpha_composite(o,lit);o.save('../../img/cut_satan_eyes.webp',quality=86,alpha_quality=80,method=6)
Image.alpha_composite(f.convert('RGBA'),o).save('/tmp/h.png')
