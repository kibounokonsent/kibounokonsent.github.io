"""オープニングの絵を一つの op_art.js に詰める。python3 pack.py 龍の世界のフォルダ
   根・実・殻の絵は「龍の世界」の刹那の奈落のページと同じもの（map-roots、map-rotten、abyss/husk）"""
import sys,io,base64
from PIL import Image
R=sys.argv[1]+'/assets/images/';G='../../img/'
def enc(i,q=82,w=None):
    i=i.convert('RGBA')
    if w and i.width>w:i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    o=io.BytesIO();i.save(o,'WEBP',quality=q,alpha_quality=88,method=6);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
# 戸口に立つサタンの影。satan.svg を暗くし、うしろの灯りで縁だけ光らせる。目は別の絵。K＝細かさ（最後の寄りは、顔のまわりだけ三倍で描く）
from playwright.sync_api import sync_playwright
from PIL import ImageFilter,ImageChops
def satan(K,lift):
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':840,'height':1020},device_scale_factor=K);g.set_content('<style>body{margin:0;background:transparent}svg{display:block}</style>'+open('../satan/satan.svg').read())
        g.evaluate("()=>{const v=document.querySelector('svg');v.setAttribute('viewBox','0 0 316.5 385');v.setAttribute('width',838);v.setAttribute('height',1020);window.PP=[...v.querySelectorAll('path')]}")
        sh=lambda:Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
        f=sh();g.evaluate("PP.forEach((e,i)=>e.style.display=(i>=600&&i<=603)||(i>=608&&i<=702)||i>=705?'':'none')");eye=sh();b.close()
    B=ImageFilter.GaussianBlur;a=f.getchannel('A').point(lambda v:255 if v>150 else 0).filter(B(.8));r,gg,bb,_=f.split();dk=Image.merge('RGB',(r.point(lambda v:int(v*.15*lift+12)),gg.point(lambda v:int(v*.09*lift+3)),bb.point(lambda v:int(v*.10*lift+4))))
    rim=ImageChops.subtract(a,a.filter(B(5*K*(.6 if K>1 else 1))).point(lambda v:max(0,int((v-150)*2.45))));dk=Image.composite(Image.new('RGB',dk.size,(255,140,66)),dk,rim.point(lambda v:int(v*.75)));dk.putalpha(a)
    ea=eye.getchannel('A');ey=Image.new('RGBA',eye.size,(255,40,20,0))
    for rad,k in((12,1.6),(4,1.3),(1,1)) if K==1 else ((9*K,.9),(2.2*K,1.),(.3*K,1)):
        l=Image.new('RGBA',eye.size,(255,70 if rad>K else 190,40 if rad>K else 150,0));l.putalpha(ea.filter(B(rad)).point(lambda v:min(255,int(v*k))));ey=Image.alpha_composite(ey,l)
    return dk,ey
dk,ey=satan(1,1);fdk,fey=(i.crop((0,0,838*3,700*3)).resize((1885,1575),Image.LANCZOS) for i in satan(3,1.9))
svg='data:image/svg+xml;base64,'+base64.b64encode(open(G+'logo-dark.svg','rb').read()).decode()
import guests
GU=guests.build()
for k in('keelB','keelA'):GU[k]=GU[k].crop((0,0,560,900))
GU['lap']=GU['lap'].crop((0,0,714,900));GU['wax']=GU['wax'].crop((0,0,0,0)) if 0 else GU['wax'].crop((0,0,260,900))
A={'roots':enc(Image.open(R+'map-roots.webp')),'fruit':enc(Image.open(R+'map-rotten.webp')),'husk':enc(Image.open(R+'abyss/husk.webp'),84,1024),'satan':enc(dk,86),'eyes':enc(ey,86),'satF':enc(fdk,86),'eyeF':enc(fey,84),'logo':svg}
A.update({k:enc(v,80) for k,v in GU.items()})
import crow
A.update({k:enc(v,84) for k,v in crow.build().items()})
for k in('wall','core','hallA','backA','naraku','membrane'):A[k]='data:image/webp;base64,'+base64.b64encode(open(k+'.webp','rb').read()).decode()   # inside.py で描いた、実の内側
A.pop('husk2',None)
open('../../op_art.js','w').write('/* オープニングの絵。tools/op/pack.py で作る */\nconst OPART = {'+','.join(f'{k}:"{v}"' for k,v in A.items())+'};\n');print({k:len(v)//1024 for k,v in A.items()})
