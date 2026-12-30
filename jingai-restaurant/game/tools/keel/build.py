"""キールの絵（SVG）→ 部品の画像と、位置の表（keel.js）。使い方：python3 build.py ../../keel.js"""
import json,base64,io,sys,re
from playwright.sync_api import sync_playwright
from PIL import Image
exec(open('parts.py').read());S=5.0;W=189.94658;H=309.14707;w=round(W*S);h=round(H*S);im={}
svg=open('keel.svg').read();sh=open('keel_shut.svg').read()
pa=[p for p in re.findall(r'<path\b[^>]*/>',sh)][10:12];g5=re.search(r'<radialGradient[^>]*id="color-5".*?</radialGradient>',sh)[0].replace('id="color-5"','id="shut5"')
svg=svg.replace('</defs>',g5+'</defs>',1);i=svg.rindex('</g></g></svg>');svg=svg[:i]+''.join(pa).replace('#color-5','#shut5')+svg[i:]
JS="""s=>{document.body.innerHTML='';const d=document.createElement('div');d.innerHTML=s;const v=d.firstChild;v.setAttribute('width',%d);v.setAttribute('height',%d);v.style.display='block';document.body.append(v);window.PP=[...v.querySelectorAll('path')];return PP.length}"""%(w,h)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':w,'height':h});g.set_content('<style>body{margin:0;background:transparent}</style>');print('線の数',g.evaluate(JS,svg))
    def shot(r):
        g.evaluate("r=>PP.forEach((e,i)=>e.style.display=r.some(([a,b])=>i>=a&&i<=b)?'':'none')",r);return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
    for n,r in P:im[n]=shot(r)
    full=shot([[0,214]]);b.close()
box={n:i.getchannel('A').point(lambda a:255 if a>3 else 0).getbbox() for n,i in im.items()}
pad=5;AW=2048;L=sorted(box,key=lambda n:-(box[n][3]-box[n][1]));sky=[(0,0,AW)];pos={}
def fit(bw,bh):
    best=None
    for i,(x,y,ww) in enumerate(sky):
        if x+bw>AW:continue
        yy=0;j=i;r=bw
        while r>0 and j<len(sky):yy=max(yy,sky[j][1]);r-=sky[j][2];j+=1
        if best is None or yy+bh<best[0]:best=(yy+bh,x,yy)
    return best
def put(x,y,bw,bh):
    global sky;n=[]
    for (a,b,c) in sky:
        e=a+c
        if e<=x or a>=x+bw:n.append((a,b,c));continue
        if a<x:n.append((a,b,x-a))
        if e>x+bw:n.append((x+bw,b,e-x-bw))
    n.append((x,y+bh,bw));sky=sorted(n)
for n in L:
    x0,y0,x1,y1=box[n];bw=x1-x0+2*pad;bh=y1-y0+2*pad;_,x,y=fit(bw,bh);pos[n]=(x+pad,y+pad);put(x,y,bw,bh)
AH=max(b for _,b,_ in sky);AH=(AH+3)//4*4;print('atlas',AW,AH)
at=Image.new('RGBA',(AW,AH));R=[]
for n,_ in P:
    x0,y0,x1,y1=box[n];at.paste(im[n].crop(box[n]),pos[n]);R.append([n,x0,y0,x1-x0,y1-y0,*pos[n]])
o=io.BytesIO();at.save(o,'WEBP',quality=86,alpha_quality=92,method=6);d=o.getvalue()
a=full.getchannel('A').resize((round(384*w/h),384));s=Image.new('RGBA',(256,384));s.paste((255,255,255,255),((256-a.width)//2+0,0),a);q=io.BytesIO();s.save(q,'WEBP',quality=60,alpha_quality=60)
if len(sys.argv)>2:
    full.save(sys.argv[2]+'/keel.webp',quality=88,method=6);c=lambda x:round(x*S);hd=full.crop((c(60),c(0),c(121),c(61)));hd.resize((360,360),Image.LANCZOS).save(sys.argv[2]+'/keel_face.webp',quality=90,method=6)
e=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode()
open(sys.argv[1],'w').write('/* キール・シャルメナの絵：コンセント。tools/keel の SVG を部品に分けて詰めたもの（build.py で作り直せる） */\nconst KEELART = '+json.dumps({'s':S,'w':w,'h':h,'aw':AW,'ah':AH,'parts':R,'atlas':e(d),'shape':e(q.getvalue())},separators=(',',':'))+';\n')
print(len(d)//1024,'KB')
