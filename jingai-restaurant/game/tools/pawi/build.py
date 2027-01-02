"""パウィの絵（pawi.svg、コンセントさん作）→ 部品の画像と位置の表（pawi_art.js）。使い方：cd tools/pawi && python3 build.py ../../pawi_art.js [絵の書き出し先]
   使うのは、まんなかの立ち絵（お盆を抱えた姿）、右の立ち絵（給仕の服を着ていない姿）の胴と腕、目を閉じた顔の耳（目で隠れない形に整えてある）、左の三つの顔の目、開いた口。数字は SVG の一番上の並びの番号
   翼としっぽの位置は、あとから見せてもらった直しの絵に寄せてある（WL・WR・TL のずらし）。直した SVG をもらったら、置きかえてずらしを 0 にする"""
import base64,io,json,math,sys
from playwright.sync_api import sync_playwright
from PIL import Image
OX,OY,W0,H=170,60,145,218.6;K=1.57/194;CX=72.5
WL,WR,TL=(-4,-2),(1,-2),(7,11);D=170.833;B=-165
r=lambda a,b:[(i,None) for i in range(a,b+1)]
# 名前, [(番号, 子の番号か None, dx, dy)], 元の絵の 1 に対して何画素
P=[('tl',[(3,None,*TL)],4.5),('wL',[(2,None,*WL)],4.5),('wR',[(1,None,*WR)],4.5),('lR',[(5,None)],4.5),('lL',[(4,None)],4.5),('bd',r(6,11),5),('cf',[(12,None)],6),
# 右の立ち絵（給仕の服を着ていない姿）の胴と腕と首の毛。B だけずらして、まんなかの絵に重ねる
('bn',[(9,None)]+[(i,None,B,0) for i in (32,37,38,39)],5),('aD',[(41,None,B,0)],6.5),('rf',[(i,None,B,0) for i in range(43,49)],6),
('hd',[(13,None),(14,None),(15,0),(16,0)],8),('eL',[(81,1,D,-124),(81,2,D,-124)],7),('eR',[(82,1,D,-124),(82,2,D,-124)],7),('ck',r(17,20),8),('ns',[(25,None)],12),
('oL',[(22,None)],13),('iL',[(78,None,D,-40)],13),('zL',[(93,None,D,-124)],13),('oR',[(23,None)],13),('iR',[(73,None,D,-40)],13),('zR',[(92,None,D,-124)],13),
('bg',[(24,None)],8),('tu',[(21,None),(30,None)],8),('mo',[(27,None)],20),('mv',[(94,None,D,-181.72)],20),('pt',[(26,None)],6),('aR',[(28,None)],6.5),('aL',[(29,None)],6.5),('aC',[(62,None,B,0)],6.5)]
HID={'bn','aD','rf','aC','iL','zL','iR','zR','mv'}
s=open('pawi.svg').read();s=s[s.index('<svg'):];im={};box={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page();g.set_content('<style>body{margin:0;background:transparent}svg{display:block;position:absolute;left:0;top:0}</style>'+s)
    g.evaluate("window.V=document.querySelector('svg');window.L=document.querySelector('[data-paper-data*=isPainting]');0")
    def pick(a):
        g.evaluate("a=>{[...L.children].forEach(e=>{e.style.display='none';e.removeAttribute('transform');[...e.children].forEach(c=>c.style.display='')});const K={};a.forEach(([i,c,x,y])=>{const e=L.children[i];e.style.display='';if(x!=null)e.setAttribute('transform',`translate(${x},${y})`);if(c!=null)(K[i]||=[]).push(c)});for(const i in K)[...L.children[i].children].forEach((c,k)=>c.style.display=K[i].includes(k)?'':'none')}",[list(t)+[None]*(4-len(t)) for t in a])
    def shot(a,x,y,w,h,q):
        pw,ph=math.ceil(w*q),math.ceil(h*q);g.set_viewport_size({'width':pw,'height':ph});pick(a)
        g.evaluate("([x,y,w,h,pw,ph])=>{V.setAttribute('viewBox',[x,y,w,h].join(' '));V.setAttribute('width',pw);V.setAttribute('height',ph)}",[x+OX-15.36204,y+OY-13.21411,pw/q,ph/q,pw,ph]);return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
    for n,a,q in P:
        m=3;i=shot(a,-m,-m,W0+2*m,H+2*m,q);k=i.getchannel('A').point(lambda v:255 if v>3 else 0).getbbox();im[n]=i.crop(k);box[n]=(k[0]/q-m,k[1]/q-m,(k[2]-k[0])/q,(k[3]-k[1])/q)
    AL=sum([a for n,a,_ in P if n not in HID],[])
    # 重なりの順に一枚にする
    def whole(x,y,w,h,q):
        o=None
        for n,a,_ in P:
            if n in HID:continue
            i=shot(a,x,y,w,h,q);o=i if o is None else Image.alpha_composite(o,i)
        return o
    full=whole(0,0,W0,H,4);q=256/1.32*K;sh=whole(CX-128/q,H-384/q,256/q,384/q,q*4).resize((256,384),Image.LANCZOS);face=whole(CX-58,0,116,90,3);b.close()
pad=4;AW=2048;sky=[(0,0,AW)];pos={}
def fit(bw):
    best=None
    for i,(x,y,ww) in enumerate(sky):
        if x+bw>AW:continue
        yy=0;j=i;z=bw
        while z>0 and j<len(sky):yy=max(yy,sky[j][1]);z-=sky[j][2];j+=1
        if best is None or yy<best[1]:best=(x,yy)
    return best
def put(x,y,bw,bh):
    global sky;n=[]
    for a,b_,c in sky:
        e=a+c
        if e<=x or a>=x+bw:n.append((a,b_,c));continue
        if a<x:n.append((a,b_,x-a))
        if e>x+bw:n.append((x+bw,b_,e-x-bw))
    n.append((x,y+bh,bw));sky=sorted(n)
for n in sorted(im,key=lambda n:-im[n].height):
    bw,bh=im[n].width+2*pad,im[n].height+2*pad;x,y=fit(bw);pos[n]=(x+pad,y+pad);put(x,y,bw,bh)
AH=(max(b for _,b,_ in sky)+3)//4*4;at=Image.new('RGBA',(AW,AH))
for n in im:at.paste(im[n],pos[n])
R=[[n,*[round(v,3) for v in box[n]],*pos[n],*im[n].size] for n,_,_ in P]
def enc(i,**k):o=io.BytesIO();i.save(o,'WEBP',method=6,**k);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
def mask(i):s=Image.new('RGBA',i.size,(255,255,255,0));s.putalpha(i.getchannel('A'));return s
if len(sys.argv)>2:full.save(sys.argv[2]+'/pawi.png');at.save(sys.argv[2]+'/pawi_at.png')
d=enc(at,quality=88,alpha_quality=92);open(sys.argv[1],'w').write('/* 主人公パウィの絵：コンセント。tools/pawi の SVG を部品に分けて詰めたもの（build.py で作り直せる） */\nvar PAWIART = '+json.dumps({'s':1,'aw':AW,'ah':AH,'parts':R,'atlas':d,'shape':enc(mask(sh),quality=60,alpha_quality=60),'face':enc(face,quality=84)},separators=(',',':'))+';\n')
print('atlas',AW,AH,len(d)//1024,'KB',[(x[0],x[1:5]) for x in R])
