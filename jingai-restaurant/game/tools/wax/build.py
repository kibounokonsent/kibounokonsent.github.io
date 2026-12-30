"""ロウソクの客の絵（SVG）→ 部品の画像と、位置の表（wax.js）。使い方：python3 build.py wax.js [絵の書き出し先]
   表の数字は元の SVG の単位（[名前, x, y, 横, 縦, 画像の x, y, 横, 縦]）。床と壁の影に使う形は、ふだん（shape）と開いた姿（shapeo）の二つ"""
import json,base64,io,sys,math
from playwright.sync_api import sync_playwright
from PIL import Image
exec(open('parts.py').read());H=397.2165;CX=52.0;K=1.975/H   # K＝絵の 1 が何 m か（puppet.js の WAX_RIG と同じ）
svg=open('wax.svg').read();im={};box={}
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':1700});g.set_content('<style>body{margin:0;background:transparent}svg{display:block;position:absolute;left:0;top:0}</style>'+svg)
    # 服（fuku.svg）は、同じ服の襟を整えた版。元の絵の 74〜253 と一本ずつ入れかえる
    g.evaluate("""([f,ox,oy])=>{const V=window.V=document.querySelector('svg'),b=document.createElement('div');b.innerHTML=f.replace(/color-/g,'fk-');document.body.append(b);const F=b.querySelector('svg'),N=[...F.querySelectorAll('path')],O=[...V.querySelectorAll('path')];
      const at=(e,r)=>r.getScreenCTM().inverse().multiply(e.getScreenCTM());N.slice(2).forEach((n,i)=>{const o=O[74+i],m=at(o.parentNode,V).inverse().multiply(V.createSVGMatrix().translate(ox,oy)).multiply(at(n,F)),c=n.cloneNode();c.setAttribute('transform',`matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`);o.replaceWith(c)});
      V.append(...F.querySelectorAll('defs'));b.remove();window.PP=[...V.querySelectorAll('path')]}""",[open('fuku.svg').read(),15.9,63.2])
    def bb(L):
        g.evaluate("PP.forEach(e=>e.style.display='');V.setAttribute('viewBox','0 0 306.19281 397.21645');V.setAttribute('width',3061.9281);V.setAttribute('height',3972.1645)")
        return g.evaluate("L=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const i of L){const r=PP[i].getBoundingClientRect();if(!r.width&&!r.height)continue;a=Math.min(a,r.x);b=Math.min(b,r.y);c=Math.max(c,r.right);d=Math.max(d,r.bottom)}return[a/10,b/10,c/10,d/10]}",L)
    def shot(L,x,y,w,h,s):
        pw,ph=math.ceil(w*s),math.ceil(h*s);g.set_viewport_size({'width':pw,'height':ph});g.evaluate("([x,y,w,h,pw,ph])=>{V.setAttribute('viewBox',[x,y,w,h].join(' '));V.setAttribute('width',pw);V.setAttribute('height',ph)}",[x,y,pw/s,ph/s,pw,ph])
        g.evaluate("L=>{const S=new Set(L);PP.forEach((e,i)=>e.style.display=S.has(i)?'':'none')}",L);return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
    for n,r,s in P:
        L=[i for a,c in r for i in range(a,c+1)];x0,y0,x1,y1=bb(L);m=2/s;x0-=m;y0-=m;i=shot(L,x0,y0,x1-x0+m,y1-y0+m,s);k=i.getchannel('A').point(lambda a:255 if a>3 else 0).getbbox();im[n]=i.crop(k)
        box[n]=(x0+k[0]/s-(SHIFT if L[0]>=274 else 0),y0+k[1]/s,(k[2]-k[0])/s,(k[3]-k[1])/s)
    q=256/1.32*K;W2=256/q;H2=384/q;sh=[shot(range(*r),cx-W2/2,H-H2,W2,H2,q*4).resize((256,384),Image.LANCZOS) for r,cx in(((0,274),CX),((274,550),CX+SHIFT))]
    face=shot(range(0,274),CX-59,9,118,140,2.6);full=[shot(range(*r),x,0,112,H,4) for r,x in(((0,274),-3),((274,550),192))]
    b.close()
pad=4;AW=1536;L=sorted(im,key=lambda n:-im[n].height);sky=[(0,0,AW)];pos={}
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
if len(sys.argv)>2:at.save(sys.argv[2]+'/atlas.png');[f.save(f'{sys.argv[2]}/wax_{k}.png') for k,f in zip('co',full)]
d=enc(at,quality=88,alpha_quality=92);open(sys.argv[1],'w').write('/* ロウソクの客の絵：コンセント。tools/wax の SVG を部品に分けて詰めたもの（build.py で作り直せる） */\nconst WAXART = '+json.dumps({'s':1,'aw':AW,'ah':AH,'parts':R,'atlas':d,'shape':enc(mask(sh[0]),quality=60,alpha_quality=60),'shapeo':enc(mask(sh[1]),quality=60,alpha_quality=60),'face':enc(face,quality=84)},separators=(',',':'))+';\n')
print('atlas',AW,AH,len(d)//1024,'KB')
