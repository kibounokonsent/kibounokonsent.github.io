"""ラプラスの絵（lap.svg、コンセントさん作）→ 部品の画像と、位置の表（lap.js）。使い方：python3 build.py lap.js [絵の書き出し先]
   表の数字は元の SVG の単位（[名前, x, y, 横, 縦, 画像の x, y, 横, 縦]）。床と壁の影に使う形（shape）は、翼をたたんだ姿"""
import json,base64,io,sys,math
from playwright.sync_api import sync_playwright
from PIL import Image
exec(open('parts.py').read());W0,H=389.08187,493.80645;CX=194.5;K=2.004/493.8   # K＝絵の 1 が何 m か（puppet.js の LAP_RIG と同じ）
svg=open('lap.svg').read();im={};box={}
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':1700});g.set_content('<style>body{margin:0;background:transparent}svg{display:block;position:absolute;left:0;top:0}</style>'+svg);g.evaluate("window.V=document.querySelector('svg');window.PP=[...V.querySelectorAll('path')];0")
    def bb(L):
        g.evaluate(f"PP.forEach(e=>e.style.display='');V.setAttribute('viewBox','0 0 {W0} {H}');V.setAttribute('width',{W0*8});V.setAttribute('height',{H*8});0")
        return [v/8 for v in g.evaluate("L=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const i of L){const r=PP[i].getBoundingClientRect();if(!r.width&&!r.height)continue;a=Math.min(a,r.x);b=Math.min(b,r.y);c=Math.max(c,r.right);d=Math.max(d,r.bottom)}return[a,b,c,d]}",L)]
    def shot(L,x,y,w,h,s):
        pw,ph=math.ceil(w*s),math.ceil(h*s);g.set_viewport_size({'width':pw,'height':ph});g.evaluate("([x,y,w,h,pw,ph])=>{V.setAttribute('viewBox',[x,y,w,h].join(' '));V.setAttribute('width',pw);V.setAttribute('height',ph)}",[x,y,pw/s,ph/s,pw,ph])
        g.evaluate("L=>{const S=new Set(L);PP.forEach((e,i)=>e.style.display=S.has(i)?'':'none')}",L);return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
    for n,L,s in P:
        x0,y0,x1,y1=bb(L);m=2/s;x0-=m;y0-=m;i=shot(L,x0,y0,x1-x0+m,y1-y0+m,s);k=i.getchannel('A').point(lambda a:255 if a>3 else 0).getbbox();im[n]=i.crop(k);box[n]=(x0+k[0]/s,y0+k[1]/s,(k[2]-k[0])/s,(k[3]-k[1])/s)
    AL=list(range(0,194));face=shot(AL,CX-73,2,130,154,2.4);full=shot(AL,0,0,W0,H,3)
    g.evaluate("PP.forEach((e,i)=>{const L=i>=4&&i<=14,R=i>=19&&i<=29;if(L||R)e.setAttribute('transform',`translate(${(L?216:274)*.55} 0) scale(.45 1)`)})")
    q=256/1.32*K;W2=256/q;H2=384/q;sh=shot(AL,CX-W2/2,H-H2,W2,H2,q*4).resize((256,384),Image.LANCZOS);b.close()
pad=4;AW=2048;L=sorted(im,key=lambda n:-im[n].height);sky=[(0,0,AW)];pos={}
def fit(bw):
    best=None
    for i,(x,y,ww) in enumerate(sky):
        if x+bw>AW:continue
        yy=0;j=i;r=bw
        while r>0 and j<len(sky):yy=max(yy,sky[j][1]);r-=sky[j][2];j+=1
        if best is None or yy<best[1]:best=(x,yy)
    return best
def put(x,y,bw,bh):
    global sky;n=[]
    for a,b,c in sky:
        e=a+c
        if e<=x or a>=x+bw:n.append((a,b,c));continue
        if a<x:n.append((a,b,x-a))
        if e>x+bw:n.append((x+bw,b,e-x-bw))
    n.append((x,y+bh,bw));sky=sorted(n)
for n in L:
    bw,bh=im[n].width+2*pad,im[n].height+2*pad;x,y=fit(bw);pos[n]=(x+pad,y+pad);put(x,y,bw,bh)
AH=(max(b for _,b,_ in sky)+3)//4*4;at=Image.new('RGBA',(AW,AH))
for n in im:at.paste(im[n],pos[n])
R=[[n,*[round(v,3) for v in box[n]],*pos[n],*im[n].size] for n,_,_ in P]
def enc(i,**k):o=io.BytesIO();i.save(o,'WEBP',method=6,**k);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
def mask(i):s=Image.new('RGBA',i.size,(255,255,255,0));s.putalpha(i.getchannel('A'));return s
if len(sys.argv)>2:at.save(sys.argv[2]+'/atlas.png');full.save(sys.argv[2]+'/lap.png');face.save(sys.argv[2]+'/face.png')
d=enc(at,quality=88,alpha_quality=92);open(sys.argv[1],'w').write('/* ラプラスの絵：コンセント。tools/lap の SVG を部品に分けて詰めたもの（build.py で作り直せる） */\nconst LAPART = '+json.dumps({'s':1,'aw':AW,'ah':AH,'parts':R,'atlas':d,'shape':enc(mask(sh),quality=60,alpha_quality=60),'face':enc(face,quality=84)},separators=(',',':'))+';\n')
print('atlas',AW,AH,len(d)//1024,'KB')
