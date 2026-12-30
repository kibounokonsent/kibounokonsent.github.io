"""サタンの絵（SVG）→ 部品の画像と、位置の表（satan.js）。使い方：python3 build.py satan.js [絵の書き出し先]
   部品ごとに細かさが違うので、表の数字は元の SVG の単位で持つ（[名前, x, y, 横, 縦, 画像の x, y, 横, 縦, 左右反転]）"""
import json,base64,io,sys,re,math
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageStat
exec(open('parts.py').read());W,H=317.0,384.5241
svg=open('satan.svg').read();im={};box={}
OUTER=[608,611,620,621,622,623,625,626]+list(range(668,699));INNER=[n for n in range(608,699) if n not in OUTER];C=(164.035,49.457);CR=1.36
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':1700});g.set_content('<style>body{margin:0;background:transparent}svg{display:block;position:absolute;left:0;top:0}</style>'+svg)
    g.evaluate("window.V=document.querySelector('svg');window.PP=[...V.querySelectorAll('path')];0")
    def bb(L):
        g.evaluate("PP.forEach(e=>e.style.display='');V.setAttribute('viewBox','0 0 483.49466 384.5241');V.setAttribute('width',4834.9466);V.setAttribute('height',3845.241)")
        return g.evaluate("L=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const i of L){const r=PP[i].getBoundingClientRect();if(!r.width&&!r.height)continue;a=Math.min(a,r.x);b=Math.min(b,r.y);c=Math.max(c,r.right);d=Math.max(d,r.bottom)}return[a/10,b/10,c/10,d/10]}",L)
    def shot(L,x,y,w,h,s):
        pw,ph=math.ceil(w*s),math.ceil(h*s);g.set_viewport_size({'width':pw,'height':ph});g.evaluate("([x,y,w,h,pw,ph])=>{V.setAttribute('viewBox',[x,y,w,h].join(' '));V.setAttribute('width',pw);V.setAttribute('height',ph)}",[x,y,pw/s,ph/s,pw,ph])
        g.evaluate("L=>{const S=new Set(L);PP.forEach((e,i)=>e.style.display=S.has(i)?'':'none')}",L);return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
    for n,r,s in P:
        L=[i for a,c in r for i in range(a,c+1)];x0,y0,x1,y1=bb(L);m=2/s;x0-=m;y0-=m;i=shot(L,x0,y0,x1-x0+m,y1-y0+m,s)
        if n in SHADE:
            d=shot([SHADE[n]],x0,y0,x1-x0+m,y1-y0+m,s);o=Image.alpha_composite(i,d);o.putalpha(i.getchannel('A'));i=o
        k=i.getchannel('A').point(lambda a:255 if a>3 else 0).getbbox();im[n]=i.crop(k);box[n]=(x0+k[0]/s,y0+k[1]/s,(k[2]-k[0])/s,(k[3]-k[1])/s)
    g.evaluate("PP.slice(608,699).forEach(e=>{if(e.getAttribute('stroke')||e.closest('[stroke]'))e.style.strokeWidth='0.026'})")
    for n,L in(('c_out',OUTER),('c_in',INNER)):im[n]=shot(L,C[0]-CR,C[1]-CR,CR*2,CR*2,300/(CR*2))
    A=[i for i in range(796) if i not in(42,127)];full=shot([i for i in A if i not in range(608,699) and i not in range(705,796)],0,0,W,H,5)
    b.close()
R=[];mir={}
for a,c in(('wUL','wUR'),('wLL','wLR')):
    x=im[a].transpose(Image.FLIP_LEFT_RIGHT);y=im[c].resize(x.size);df=ImageStat.Stat(ImageChops.difference(x,y)).mean;print(a,c,im[a].size,im[c].size,[round(v,1) for v in df])
    if max(df)<4:mir[c]=a
for n in mir:del im[n]
pad=4;AW=2048;L=sorted(im,key=lambda n:-im[n].height);sky=[(0,0,AW)];pos={}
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
    bw,bh=im[n].width+2*pad,im[n].height+2*pad;_,x,y=fit(bw,bh);pos[n]=(x+pad,y+pad);put(x,y,bw,bh)
AH=(max(b for _,b,_ in sky)+3)//4*4;at=Image.new('RGBA',(AW,AH))
for n in im:at.paste(im[n],pos[n])
r2=lambda v:round(v,3)
for n,_,_ in P:
    q=mir.get(n,n);R.append([n,*map(r2,box[n]),*pos[q],*im[q].size,1 if n in mir else 0])
o=io.BytesIO();at.save(o,'WEBP',quality=86,alpha_quality=92,method=6);d=o.getvalue();at.save('/tmp/sat/atlas.png')
k=248/W;a=full.getchannel('A').resize((248,round(H*k)),Image.LANCZOS);s=Image.new('RGBA',(256,384));s.paste((255,255,255,255),((256-248)//2+0,384-a.height),a);q=io.BytesIO();s.save(q,'WEBP',quality=60,alpha_quality=60)
cir={n:[pos[n][0]/AW,1-pos[n][1]/AH,im[n].width/AW,im[n].height/AH] for n in('c_out','c_in')}
if len(sys.argv)>2:full.save(sys.argv[2]+'/satan_full.png')
e=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode()
open(sys.argv[1],'w').write('/* サタンの絵：コンセント。tools/satan の SVG を部品に分けて詰めたもの（build.py で作り直せる） */\nconst SATANART = '+json.dumps({'s':1,'aw':AW,'ah':AH,'cr':CR,'cir':cir,'parts':R,'atlas':e(d),'shape':e(q.getvalue())},separators=(',',':'))+';\n')
print('atlas',AW,AH,len(d)//1024,'KB',mir)
for r in R:print(r)
