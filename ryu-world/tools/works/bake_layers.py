# 前に描いた二つの景色（黄泉に懺悔を、コンセントズ）と、破壊之王の間の絵を、奥から手前への層に分ける
import base64,http.server,threading,functools,os,sys,cv2,numpy as np
from playwright.sync_api import sync_playwright
SRC=sys.argv[1] if len(sys.argv)>1 else '/tmp/js-bak/other-crystals.js'
ROOT='/home/claude/src/ryu-world/';O=ROOT+'assets/images/works/stage/';W,H=1600,1000
s=open(SRC,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert a in s,a[:60];s=s.replace(a,b,n)
rep("                // 両側の黒い山なみ\n","                if (window.__L === 0) return; g.clearRect(0, 0, PW, PH);\n")
rep("things.sort((a, b) => b[0] - a[0]).forEach(([z, kind, x, h, n]) => {","if (window.__L > 1) g.clearRect(0, 0, PW, PH);\nthings.sort((a, b) => b[0] - a[0]).filter((q) => (q[0] >= 6.4 ? 1 : q[0] >= 3.8 ? 2 : 3) === window.__L).forEach(([z, kind, x, h, n]) => {")
rep("                for (let i = 0; i < 30; i++) haze(g, X +","                if (window.__L > 1) return;\n                for (let i = 0; i < 30; i++) haze(g, X +")
rep("                // 花びらと、青白い灯\n","                return;\n")
rep("            // 印：後ろを少し沈めてから","            haze(g, 800, FL + 70, 560, 90, [255, 232, 90], 0.34); if (window.__L === 0) return; g.clearRect(0, 0, PW, PH);\n            // 印：後ろを少し沈めてから")
rep("            panel(ku,","            if (window.__L === 1) panel(ku,");rep("            panel(ze,","            if (window.__L === 1) panel(ze,")
rep("            panel(ki, 800, 420, 470, 0, () => mark(mki, 0, -2, 268, [255, 244, 120], 0.8, [40, 34, 0]));","            if (window.__L === 2) panel(ki, 800, 420, 470, 0, () => {});\n            if (window.__L === 3) mark(mki, 800, 418, 268, [255, 244, 120], 0.8, [40, 34, 0]);\n            return;")
rep("    // 画像を使う景色：","    window.__S = SCENES; window.__P = pictures;\n    // 画像を使う景色：")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
L={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome");g=b.new_page(viewport={"width":1280,"height":800});g.on("pageerror",lambda e:print("ERR",e))
    g.route('**/other-crystals.js',lambda r:r.fulfill(body=s,content_type='text/javascript; charset=utf-8'))
    g.goto(f"http://127.0.0.1:{srv.server_port}/world/other/index.html",wait_until="domcontentloaded");g.wait_for_timeout(5000)
    for n in('consents',):   # 黄泉に懺悔をは、作者のサイトの版画に差し替えた（stage_layers.py）
        for i in range(4):
            d=g.evaluate("async([n,i])=>{window.__L=i;let o=__S[n]();for(let k=0;k<200&&o.im&&!o.ready;k++)await new Promise(r=>setTimeout(r,30));return (o.im||o).toDataURL()}",[n,i])
            L[n,i]=cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),-1)
    b.close()
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def out(n,a,q=84):
    a=np.clip(a,0,255).astype(np.uint8)
    if a.shape[2]==4:a[a[...,3]<2]=0
    a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA) if a.shape[:2]!=(H,W) else a;cv2.imwrite(O+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,a.shape,os.path.getsize(O+n+'.webp')//1024,'KB')
for (n,i),a in L.items():
    a=cv2.resize(a,(W,H)).astype(np.float32);d=np.hypot((xx-800),(yy-(520 if n=='yomi' else 500)));v=1-.72*np.clip((d-420)/600,0,1);a[...,:3]*=v[...,None]
    out(f'{n}-{i}',a[...,:3] if i==0 else a)
# 破壊之王の間：月と、手前の城
a=cv2.imread(ROOT+'assets/images/other/hakai.webp');h,w=a.shape[:2];k=max(W/w,H/h);a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);h,w=a.shape[:2];a=a[(h-H)//2:(h-H)//2+H,(w-W)//2:(w-W)//2+W]
B0,B1=140,1460   # もとの絵の左右の黒い帯
m=((np.maximum(a[...,0],a[...,1])<20)&(a[...,2]<128)&(xx>800)&(xx<B1)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((2,2)));c,lb,st,_=cv2.connectedComponentsWithStats(m);m=(lb==1+np.argmax(st[1:,4])).astype(np.uint8)
c,lb,st,_=cv2.connectedComponentsWithStats(1-m)
for i in range(1,c):
    if st[i,4]<9000:m[lb==i]=1
m[(yy>700)&(xx<900)&(a[...,2]>30)&(np.maximum(a[...,0],a[...,1])<20)&(xx<818)]=0
# 城は左右対称なので、絵の切れた右側は左から写して補う
AX=1260;im=a.copy();m0=m.copy()
for x in range(AX,W):
    q=2*AX-x
    if q>0:im[:,x]=a[:,q];m[:,x]=m[:,q] if q>=900 else 0
al=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)*255
bot=np.clip((yy-725)/12,0,1)*(xx>820);rest=np.where(xx>=900,al,0);rest=np.maximum(rest,np.where((xx<900)&(xx>850)&(yy>728),255,0))
im=im.astype(np.float32);R_=np.dstack([np.where((xx<900)[...,None],np.float32([0,0,0]),im),rest]);fr=np.dstack([im,np.where(xx<900,al,0)])
# 月も左右でほぼ同じなので、城に隠れたところは左半分から写す
sk=a.astype(np.float32);edge=cv2.GaussianBlur(sk[:,B0+4:B0+24].mean(1,keepdims=True),(1,81),0).reshape(H,1,3);t=np.clip((xx-(B0+4))/60,0,1)[...,None];sk=sk*t+edge*(1-t)
CX=905;CY=393;mm=np.maximum(m,m0)
ft=cv2.dilate(mm*(xx<=CX+2).astype(np.uint8),np.ones((17,17)));ft=np.clip(cv2.GaussianBlur(ft.astype(np.float32),(0,0),4)*1.5,0,1)[...,None]
up=cv2.remap(sk,xx,np.clip(2*CY-yy,0,H-1),cv2.INTER_LINEAR);lf=cv2.remap(sk,xx-(118+(xx-800)*.3),yy,cv2.INTER_LINEAR);ins=np.clip((396-np.hypot(xx-CX,yy-CY))/4,0,1)[...,None]
ins=ins*np.clip((372-np.abs(yy-CY))/14,0,1)[...,None];sk=sk*(1-ft)+(up*ins+lf*(1-ins))*ft;m=mm
mx=np.clip(2*CX-xx,0,W-1);ref=cv2.remap(sk,mx,yy,cv2.INTER_LINEAR)
mm=cv2.GaussianBlur(np.maximum(cv2.dilate(m,np.ones((15,15))),(xx>B1-10).astype(np.uint8)).astype(np.float32),(0,0),5);mm=np.clip(np.maximum(mm*1.6,cv2.dilate(m,np.ones((11,11)))),0,1)[...,None]
mm=mm*(xx>CX)[...,None]
sk=sk*(1-mm)+ref*mm
out('hakai-0',sk);out('hakai-1',R_);out('hakai-2',fr)
