"""絵を軽くする道具（ふだんは不要）。絵を差し替えたあとに一度だけ使う。
  python3 light.py trim   … 作品の景色の絵（assets/images/works/）の、透明な余白を切り落とす。切り落とした分は assets/js/art-trim.js に書く
  python3 light.py alpha  … Scratch 作品の絵（assets/eden/、assets/hakai/）の、透明部分の圧縮を強める。images.js も作り直す"""
import sys,os,glob,io,json,re,base64
from PIL import Image
import numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../');J=R+'assets/js/art-trim.js'
if sys.argv[1]=='trim':
    T=json.loads(re.search(r'\{[^{}]*\}',open(J).read(),re.S).group(0)) if os.path.exists(J) else {}
    for f in sorted(glob.glob(R+'assets/images/works/*/*.webp')):
        n=os.path.basename(f)[:-5];i=Image.open(f)
        if n in T or i.mode!='RGBA' or n.startswith(('enoch','gear','eclipse')): continue
        a=np.asarray(i)[...,3]>2;y,x=np.where(a);w,h=i.size;b=[max(0,int(x.min())-2)//2*2,max(0,int(y.min())-2)//2*2,min(w,int(x.max())+3),min(h,int(y.max())+3)]
        if (b[2]-b[0])*(b[3]-b[1])>.93*w*h: continue
        before=os.path.getsize(f);i.crop(b).save(f,'WEBP',quality=82,alpha_quality=100 if 'larliafrus' in n else 80,method=6);T[n]=[b[0],b[1],b[2]-b[0],b[3]-b[1],w,h];print(n,T[n],before//1000,'→',os.path.getsize(f)//1000)
    open(J,'w').write('/* 作品の景色の絵の、余白を切り落とした位置（tools/light/light.py が書く）。名: [左, 上, 幅, 高さ, 元の幅, 元の高さ]\n   RyuTrim(絵, 名, 横, 縦, 幅, 高さ, 描く) … 元の大きさのつもりで渡すと、切り落としたあとの位置と大きさで描く */\nwindow.ART_TRIM = '+json.dumps(T,separators=(',',':')).replace('],','],\n').replace('{','{\n',1)+';\nwindow.RyuTrim = (g, im, name, x, y, w, h) => { const t = ART_TRIM[name]; if (!t) g.drawImage(im, x, y, w, h); else g.drawImage(im, x + w * t[0] / t[4], y + h * t[1] / t[5], w * t[2] / t[4], h * t[3] / t[5]); };\n')
if sys.argv[1]=='alpha':
    for d,v in(('eden','EDEN_IMAGES'),('hakai','EDEN_IMAGES')):
        t0=t1=0
        for f in glob.glob(R+f'assets/{d}/*.webp'):
            k=os.path.getsize(f);t0+=k;i=Image.open(f).convert('RGBA');b=io.BytesIO();i.save(b,'WEBP',quality=82,alpha_quality=70,method=6);b=b.getvalue()
            if len(b)<k*.85: open(f,'wb').write(b)
            t1+=os.path.getsize(f)
        p=R+f'assets/{d}/images.js';s=open(p).read();s=re.sub(r'"(\w+\.webp)": "data:image/webp;base64,[^"]*"',lambda m:f'"{m[1]}": "data:image/webp;base64,{base64.b64encode(open(R+"assets/"+d+"/"+m[1],"rb").read()).decode()}"',s);open(p,'w').write(s);print(d,t0//1000,'→',t1//1000,'images.js',os.path.getsize(p)//1000)
