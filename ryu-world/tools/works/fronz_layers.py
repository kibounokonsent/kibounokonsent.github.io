# 作者の作品の絵から、フロンズの時代の景色を切り出す（1800×1280。横の真ん中・縦 640 が地平線）
import cv2,numpy as np,glob,os,json
R='/home/claude/ref/b/w/';L='/tmp/ly/';O='/home/claude/src/ryu-world/assets/images/works/fronz/';os.makedirs(O,exist_ok=True)
W,H,V=1800,1280,640
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def rd(f):
    a=cv2.imread(f,-1)
    if a.ndim==2:a=cv2.cvtColor(a,cv2.COLOR_GRAY2BGR)
    a=a.astype(np.float32)
    if a.shape[2]==3:a=np.dstack([a,np.full(a.shape[:2],255,np.float32)])
    return a
def place(a,s,vx,vy,x=900,y=640,sy=None):
    sy=sy or s;p=a.copy();p[...,:3]*=p[...,3:]/255
    if s<.7:p=cv2.GaussianBlur(p,(0,0),.42/s)
    q=cv2.warpAffine(p,np.float32([[s,0,x-vx*s],[0,sy,y-vy*sy]]),(W,H),flags=cv2.INTER_CUBIC if s>1 else cv2.INTER_LINEAR)
    al=np.clip(q[...,3],0,255);q[...,:3]=np.clip(q[...,:3]/np.maximum(al,1)[...,None]*255,0,255);q[...,3]=al;return q
def poly(shape,pts,k=1.,soft=1.2):
    m=np.zeros(shape[:2],np.uint8);cv2.fillPoly(m,[np.int32(np.array(pts)*k)],255);return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255
lum=lambda a:(a[...,0]*.114+a[...,1]*.587+a[...,2]*.299)/255
def tone(a,lo,hi,g=1.,keep=None):   # 明るさを、その時代の色（BGRでなくRGBで渡す）へ置き換える
    lo,hi=np.float32(lo[::-1]),np.float32(hi[::-1]);t=np.power(np.clip(lum(a),0,1),g)[...,None];c=lo+(hi-lo)*t
    if keep is not None:c=c*(1-keep[...,None])+a[...,:3]*keep[...,None]
    a=a.copy();a[...,:3]=c;return a
def edge(a,w=170,bot=(40,470)):
    a=a.copy();a[...,3]*=sm(0,w,xx)*sm(0,w,W-1-xx)*(1-sm(V+bot[0],V+bot[1],yy));return a
def save(n,a,q=80):
    a=np.clip(a,0,255).astype(np.uint8);a[a[...,3]<3]=0;a=cv2.resize(a,(1600,1138),interpolation=cv2.INTER_AREA);cv2.imwrite(O+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,os.path.getsize(O+n+'.webp')//1024,'KB')
cone=lambda x0,x1,xb0,xb1,y0=640,y1=1280,soft=40:cv2.GaussianBlur(poly((H,W),[(x0,y0),(x1,y0),(xb1,y1),(xb0,y1)],soft=1),(0,0),soft)

def opened(a,rx,ry,cy=V,soft=.55):   # 川が地平まで抜けて見えるよう、真ん中の奥を開ける
    a=a.copy();d=np.hypot((xx-900)/rx,(yy-cy)/ry);a[...,3]*=sm(1-soft,1.,d);return a

def door(w,h):   # 廊下の突き当たりを、出口の形に開ける
    return 1-cv2.GaussianBlur(poly((H,W),[(900-w,V+90),(900-w,V-h),(900+w,V-h),(900+w,V+90)]),(0,0),5)

# 二　龍の里：水墨の谷を、月夜の色に
S=R+'ryu-no-sato/img/';y=rd(S+'yoru.webp');lit=np.zeros((1350,2400),np.float32);lit[250:]=np.clip((lum(y)-.72)/.15,0,1)
lampc=np.float32([120,196,255])
for n,dy,lo,hi,c in(('far',20,(48,66,66),(76,98,95),0),('back',-60,(32,47,47),(72,93,90),0),('mid',-85,(16,26,26),(80,102,98),.5),('front',-250,(6,11,11),(58,78,74),.94)):
    a=rd(S+f'sato-{n}.webp');a=tone(a,lo,hi,1.25)
    if n in('mid','front'):
        g=cv2.GaussianBlur(lit,(0,0),9)*.9;a[...,:3]=a[...,:3]*(1-lit[...,None])+lampc*lit[...,None];a[...,:3]+=lampc*g[...,None]*.55
    q=place(a,.75,1240,0,900,dy,.75)
    if c:q[...,3]*=1-cone(870,950,560,1320,V-40 if n=='front' else V-10)*c
    if n in('mid','front'):q=opened(q,*dict(mid=(250,190),front=(230,200))[n],V+20,.5)
    save('sato-'+n,edge(q,170,(10,118) if n=='front' else (30,420)))
# 三　エイコウ：雨の路地を夜へ。灯っている窓はそのまま
def ek(n,lo,hi,g=1.):
    a=rd(L+f'eikou-{n}.png');b,gr,r=[a[...,i] for i in range(3)];warm=np.clip((r-b-34)/50,0,1);q=tone(a,lo,hi,g);k=warm[...,None];q[...,:3]=q[...,:3]*(1-k)+a[...,:3]*np.float32([.72,.86,.98])*k
    gl=cv2.GaussianBlur(warm*a[...,3]/255,(0,0),16)[...,None];q[...,:3]+=gl*np.float32([60,130,190])*.5;return q
q=place(ek('far',(20,24,36),(74,82,108)),1.2,775,620);save('eikou-far',edge(opened(q,200,360),60,(0,60)))
q=place(ek('alley',(6,8,14),(84,92,120),1.15),1.2,775,620);save('eikou-alley',edge(opened(q,95,250),60,(150,480)))
q=place(ek('front',(5,7,12),(56,62,84),1.3),1.2,775,620);save('eikou-front',edge(q,130,(90,470)))
# 三　血と肉：霧の村
a=rd(R+'chi-to-niku/photo/village1.webp');sh=a.shape;l=cv2.GaussianBlur(lum(a),(0,0),.8)
hl=[(0,50),(100,65),(345,118),(420,165),(382,170),(380,275),(430,298),(408,306),(408,452),(378,448),(0,452)]
hr=[(528,320),(560,275),(700,262),(945,258),(952,326),(923,332),(923,442),(830,456),(720,456),(690,440),(548,408),(548,322)]
pl=[(677,0),(696,0),(701,462),(681,462)];pb=[(664,14),(731,14),(731,28),(664,28)];pt=[(651,50),(680,50),(680,98),(651,98)]
mL,mR=poly(sh,hl),poly(sh,hr);mP=np.maximum.reduce([poly(sh,p,1,.8) for p in(pl,pb,pt)])
key=1-sm(.60,.74,l);grd=sm(392,430,np.mgrid[0:sh[0],0:sh[1]][0].astype(np.float32))
night=lambda q,k=.5:np.dstack([q[...,0]*k*1.12,q[...,1]*k*.98,q[...,2]*k*.92,q[...,3]])
f=night(a,.62);f[...,3]=255*np.maximum(key,grd)*(1-np.clip(cv2.erode(mL,np.ones((9,9)))+cv2.erode(mR,np.ones((9,9)))+cv2.erode(mP,np.ones((3,3))),0,1))*(1-grd*.0)
q=place(f,1.8,520,400);q[...,3]*=1-cone(860,980,330,1500,V-6)*.92;save('mura-far',edge(q,170,(70,440)))
for n,m,k in(('left',mL,.5),('right',np.maximum(mR,mP),.44)):
    f=night(a,k);f[...,3]=255*m;save('mura-'+n,edge(place(f,1.8,520,400),130,(200,470)))
# 三　狂乱病院：廊下を、奥・中ほど・手前の三つに
a=rd(glob.glob(R+'kyoran_hospital/assets/images/**/hall-0.webp',recursive=True)[0]);sh=a.shape;K=1.28
fl=poly(sh,[(468,322),(560,322),(775,562),(222,562)],K,3);bed=poly(sh,[(297,334),(446,334),(446,436),(404,446),(404,494),(308,496),(300,400)],K,1.5)
Y,X=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);d=np.maximum(np.abs(X-505*K),np.abs(Y-280*K)*1.02)/K
base=a.copy();base[...,3]=255*(1-np.clip(fl-bed,0,1)*.8)
for n,r,k in(('far',None,.7),('mid',(62,96),.72),('near',(170,250),.6)):
    f=base.copy();f[...,:3]*=np.float32([1.02,1,.86])*k
    if r:f[...,3]*=sm(r[0],r[1],d)
    q=place(f,1.75,505*K,280*K);q[...,3]*=1-cone(862,938,470,1330,V-30,1280,14)*.96;q[...,3]*=door(66,86);save('byoin-'+n,edge(q,90,(230,560)))
# 五　フロスタン：雪の谷の奥でボイラーが燃え、そのまわりに集落が寄り集まる。作者の八つの場面から切り出して、一つの谷に組み直す
def fro(n,warm=1.):   # a＝冷えた絵、b＝火の明かり。冷えた絵だけを夜の青へ沈め、明かりはそのまま重ねる
    a=rd(R+f'frostan/img/{n}_a.webp');b=rd(R+f'frostan/img/{n}_b.webp')[...,:3]
    n_=a[...,:3]*np.float32([.66,.52,.44]);c=a.copy();c[...,:3]=255-(255-n_)*(255-b*warm*np.float32([.72,.84,.95]))/255;return c
yv,xv=np.mgrid[0:1080,0:1920].astype(np.float32);KF=1920/860;pf=lambda sh,p,s=1.6:poly(sh,p,KF,s)
def snow(sh,p,d=16):   # 足もとの雪を少し付けて、地面へなじませる
    m=pf(sh,p);k=np.ones((1,41));low=cv2.dilate(np.roll(m,int(d*KF*.55),0),k);y0=max(y for _,y in p)*KF;low*=np.clip((yv-(y0-60*KF))/(40*KF),0,1);return np.maximum(m,cv2.GaussianBlur(low,(0,0),13)*.85)
def keyed(n,x0,x1,y1,th=(.20,.29)):   # 空を抜いて、稜線から下を残す
    g=rd(R+f'frostan/img/{n}_a.webp');l=cv2.GaussianBlur(lum(g),(0,0),1.6);k=(1-sm(*th,l))*(yv>60);k=np.maximum.accumulate(k,0);return k*sm(x0*KF,(x0+30)*KF,xv)*sm(x1*KF,(x1-30)*KF,xv)*(1-sm((y1-26)*KF,y1*KF,yv))
f=fro('gate',.0);f[...,3]=255*keyed('gate',88,810,205);L1=place(f,.72,450*KF,205*KF,560,650);f=f[:,::-1].copy();L2=place(f,.62,410*KF,205*KF,1330,652)
def ov(a,b):
    A,B=a[...,3:]/255,b[...,3:]/255;n=B+A*(1-B);return np.dstack([(b[...,:3]*B+a[...,:3]*A*(1-B))/np.maximum(n,1e-4),n*255])
save('yuki-far',edge(ov(L1,L2),170,(0,20)))
rg=[(-5,6),(40,2),(150,2),(178,8),(196,30),(207,62),(222,80),(240,90),(300,160),(330,186),(375,222),(396,246),(404,300),(404,345),(-5,345)]
f=fro('ridge',.35);f[...,3]=255*pf(f.shape,rg,3)*(1-sm(360*KF,404*KF,xv)*sm(200*KF,250*KF,yv));L1=place(f,.86,430*KF,305*KF,640,668);L2=place(f[:,::-1].copy(),.86,1920-430*KF,305*KF,1200,668)
save('yuki-tani',edge(ov(L1,L2),150,(20,90)))
bo=[(384,165),(497,108),(553,76),(553,10),(584,8),(584,72),(598,71),(776,195),(772,385),(700,398),(692,422),(470,418),(468,398),(380,396)]
f=fro('boiler');f[...,3]=255*snow(f.shape,bo,10);L1=place(f,.40,580*KF,400*KF,1165,668)
ge=[(45,175),(195,129),(240,144),(243,118),(254,118),(256,150),(320,196),(320,202),(306,206),(300,283),(182,283),(172,300),(52,302)]
f=fro('yard');f[...,3]=255*snow(f.shape,ge);L2=place(f,.52,180*KF,300*KF,430,672);save('yuki-boiler',edge(ov(L2,L1),120,(40,70)))
ro=[(118,220),(160,174),(180,170),(342,200),(342,181),(350,181),(350,203),(430,222),(447,258),(436,262),(437,318),(225,336),(120,320)]
f=fro('street');f[...,3]=255*snow(f.shape,ro);L1=place(f,.62,280*KF,325*KF,1420,706);f=fro('boiler');sh=f.shape;f[...,3]=255*snow(sh,[(0,230),(28,236),(28,198),(48,198),(48,238),(110,252),(222,330),(196,340),(196,428),(0,452)]);L2=place(f,.66,100*KF,440*KF,250,730)
save('yuki-ie',edge(ov(L1,L2),110,(80,120)))
lo=[(178,286),(385,282),(402,297),(442,372),(430,392),(132,427),(120,402),(142,350),(172,300)]
co=[(424,352),(480,310),(518,292),(518,205),(558,205),(558,226),(530,226),(530,280),(560,262),(620,246),(642,250),(745,310),(812,345),(808,362),(622,365),(620,410),(533,416),(528,366),(440,364)]
f=fro('yard');sh=f.shape;q=f.copy();q[...,3]=255*snow(sh,lo);L1=place(q,.78,280*KF,415*KF,250,850);q=f.copy();q[...,3]=255*snow(sh,co);L2=place(q,.78,610*KF,410*KF,1560,860)
save('yuki-near',edge(ov(L1,L2),100,(230,260)))
# 六　ROSTER：工房の窓の外の街
a=rd(R+'roster/assets/shop-wide.jpg');m=cv2.imread(R+'roster/assets/wide-mask.png',-1)[...,3];print('shop',a.shape,m.shape)
D=json.loads(open(R+'roster/workshop.js').read().split('var DATA = ')[1].split(';\n')[0])['wide'];(wx0,wy0),(wx1,wy1)=D['win'];sw,shh=2200,1050
x0,y0,x1,y1=(wx0-.01)*sw,(wy0-.01)*shh,(wx1+.01)*sw,(wy1+.01)*shh;c=a[int(y0):int(y1),int(x0):int(x1)].copy();m=cv2.resize(m,(c.shape[1],c.shape[0]))
bar=(m<200).astype(np.uint8);arch=np.zeros_like(bar);cv2.fillPoly(arch,[cv2.convexHull(np.argwhere(m>200)[:,::-1].astype(np.int32))],1);bar=cv2.dilate(bar,np.ones((5,5)))*arch
c8=cv2.inpaint(c[...,:3].astype(np.uint8),bar,5,cv2.INPAINT_TELEA);cv2.imwrite('/tmp/win.png',np.hstack([c[...,:3].astype(np.uint8),c8]))
# 七　MOON CORE：ヒューバートの塔
h=lambda n:rd(L+f'hub-{n}.png')
dk=lambda a,k:np.dstack([a[...,:3]*k,a[...,3]])
save('tsuki-far',edge(dk(place(h('far'),2/3,1350,366*3+12),.8),120,(0,12)))
q=place(h('mid'),2.5/3,1350,382*3,900,646);save('tsuki-mid',edge(q,120,(6,30)))
q=place(h('tw1'),1.42/3,302*3,486*3,520,660);p=place(h('tw2'),1.7/3,452*3,472*3,1240,656)
al=np.maximum(q[...,3],p[...,3]);c=np.where((q[...,3]>p[...,3])[...,None],q[...,:3],p[...,:3]);save('tsuki-tower',edge(np.dstack([c,al]),40,(10,40)))
t=h('terr');tl=t.copy();tl[:,1350:,3]=0;tr=t.copy();tr[:,:1350,3]=0
q=place(tl,2.3/3,0,400*3,40,760);p=place(tr,2.1/3,2700,400*3,1760,820);save('tsuki-near',edge(dk(q+p,.72),150,(20,300)))
# 六　工房の窓から見える街を、窓の外へ広げて描き起こす（三列の街・煙突・起重機・とんがり屋根の塔）
import cairosvg,random
def city(seed,base,h0,h1,fill,dark,win,step,extra='',hole=60):
    r=random.Random(seed);s='';x=-20
    while x<W+20:
        w=r.uniform(*step);h=r.uniform(h0,h1);t=base-h;k=r.random();cx=x+w/2
        gap=False
        if x<900+hole and x+w>900-hole:x+=w*.5;continue   # 川の抜ける真ん中には建てない
        if k<.3:p=f'M{x} {base}V{t}L{cx} {t-w*.28}L{x+w} {t}V{base}Z'
        elif k<.5:
            n=max(3,int(w/26));q=w/n;p=f'M{x} {base}V{t}'+''.join(f'L{x+i*q} {t-20}L{x+(i+1)*q} {t}' for i in range(n))+f'V{base}Z'
        else:p=f'M{x} {base}V{t}H{x+w}V{base}Z'
        s+=f'<path d="{p}" fill="{fill}" stroke="{dark}" stroke-width="2.4"/>'
        if r.random()<.62 and not gap:
            c=x+w*r.uniform(.2,.8);g=r.uniform(h*.5,h*1.05);b=r.uniform(8,13);y=t+14-g
            s+=f'<path d="M{c-b} {t+22}L{c-b*.62} {y}H{c+b*.62}L{c+b} {t+22}Z" fill="{dark}"/><path d="M{c-b*.86} {y-5}h{b*1.72}v11h-{b*1.72}Z" fill="{dark}"/>'
        if win:
            for _ in range(int(w*h/2300)):
                wx,wy=x+r.uniform(10,w-14),r.uniform(t+16,base-16);s+=f'<rect x="{wx:.0f}" y="{wy:.0f}" width="6" height="9" rx="2" fill="#f2dca4" opacity="{r.uniform(.55,1):.2f}"/>'
        x+=w*r.uniform(.86,1.02)
    return s+extra
def rst(n,body,w=150,b=(0,14)):
    cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{body}</svg>'.encode(),write_to='/tmp/_r.png');a=rd('/tmp/_r.png')
    gr=cv2.resize(cv2.GaussianBlur(np.random.default_rng(4).normal(0,1,(H//2,W//2)).astype(np.float32),(0,0),1.2),(W,H));a[...,:3]*=1+gr[...,None]*.09;save(n,edge(a,w,b))
crane='<g stroke="#5b3f33" fill="none" stroke-width="3"><path d="M330 650V270M352 650V270M210 300L340 262L640 296M210 300H640M330 640l22 -30l-22 -30l22 -30l-22 -30l22 -30l-22 -30l22 -30l-22 -30l22 -30l-22 -30l22 -30l-22 -30"/><path d="M600 300v46" stroke-width="2"/></g>'
rst('haguruma-far',city(3,640,120,250,'#6e4b39','#543729',False,(90,170),crane))
spire='<g fill="#2b1a17"><path d="M1262 646L1272 250H1330L1340 646Z"/><path d="M1258 252H1344L1301 186Z"/><path d="M1258 252h86v10h-86Z"/><circle cx="1301" cy="308" r="17" fill="#f0d8a0" opacity=".9"/><path d="M1301 308V296M1301 308L1309 313" stroke="#2b1a17" stroke-width="2.6"/></g>'
rst('haguruma-mid',city(8,646,90,190,'#4a2f28','#341f1b',True,(110,190),spire,95))
rst('haguruma-near',city(14,664,70,130,'#241614','#160d0c',True,(130,230),'',150),150,(10,26))
for n in('gear','steel','small'):
    a=rd(R+f'roster/assets/prop-{n}.webp');al=a[...,3]*sm(.10,.16,lum(a)+(a[...,3]>250)*.0+.02);a[...,3]=np.where(a[...,3]>248,255,0)
    m=(a[...,3]>0).astype(np.uint8);k,lb,st,_=cv2.connectedComponentsWithStats(m);i=1+np.argmax(st[1:,4]);bx,by,bw,bh=st[i][:4];a[...,3]=cv2.GaussianBlur((lb==i).astype(np.float32)*255,(0,0),.7);a=a[by:by+bh,bx:bx+bw];s=max(bw,bh);q=np.zeros((s,s,4),np.float32);q[(s-bh)//2:(s-bh)//2+bh,(s-bw)//2:(s-bw)//2+bw]=a;q[...,:3]*=np.float32([.5,.6,.68])
    cv2.imwrite(O+f'gear-{n}.webp',np.clip(q,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82]);print(n,q.shape)

# 四　エクリプスラボ：盾の印
cairosvg.svg2png(url=R+'eclipse-lab/images/logo.svg',write_to='/tmp/_s.png',output_width=300);l=rd('/tmp/_s.png');b=np.zeros((360,360,4),np.float32);h,w=l.shape[:2];b[(360-h)//2:(360-h)//2+h,30:330]=l
g=cv2.GaussianBlur(b[...,3],(0,0),14)*.55;A=np.maximum(b[...,3]*.95,g);b[...,:3]=np.float32([244,226,226]);b[...,3]=A;cv2.imwrite(O+'eclipse-mark.webp',np.clip(b,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])

# 三　マガイラボ：第二層の廊下（ゲームの画面を、文字を消して撮ったもの）
a=rd(L+'magai.png');n=a.shape;a=a[24:926,24:1476];sh=a.shape;vx,vy=758-24,532-24
Y,X=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);d=np.maximum(np.abs(X-vx)*.92,np.abs(Y-vy)*1.02)
fl=poly(sh,[(vx-40,vy+36),(vx+34,vy+36),(vx+345,sh[0]),(vx-330,sh[0])],1,6)
for n,r,k in(('far',None,.92),('mid',(110,180),.9),('near',(270,400),.72)):
    f=a.copy();f[...,:3]=np.power(f[...,:3]/255,.86)*255*k*np.float32([1.05,1,.94]);f[...,3]=255*(1-fl*.97)
    if r:f[...,3]*=sm(r[0],r[1],d)
    q=place(f,1.34,vx,vy);q[...,3]*=sm(0,50,yy-(V-vy*1.34));q[...,3]*=door(50,74);save('magai-'+n,edge(q,90,(300,590)),76)

# 七　MOON CORE：川が抜けていく国々（作者のサイトの、部屋の窓から見える国ごとの夜景）
KN=2.4
def nat(k,vx,vy,s,road,rings,sky=None,k0=.86):
    a=rd(L+f'nat-{k}.png');sh=a.shape;vx,vy=vx*KN,vy*KN
    if road:a[...,3]*=1-poly(sh,road,KN,7)
    if sky:sky(a)
    Y,X=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);d=np.maximum(np.abs(X-vx),np.abs(Y-vy)*.9)/KN
    for j,r in enumerate(rings):
        f=a.copy()
        f[...,:3]*=k0-.1*j
        if r:f[...,3]*=sm(r[0],r[1],d)
        q=place(f,s/KN,vx,vy);t=V-vy/KN*s;q[...,3]*=sm(0,70,yy-t) if t>0 else 1
        save(f"kuni-{k.split('-')[0]}-{j}",edge(q,60,(250,560)),76)
nat('niporan',387,241,2.7,[(352,243),(415,243),(432,330),(505,560),(175,560),(330,330)],(None,(92,150)))
nat('sanrudo',360,308,2.55,[(346,306),(374,306),(505,560),(222,560)],(None,(92,150)))
nat('maimok',423,263,2.6,[(400,250),(446,250),(560,560),(300,560)],(None,(110,170)))
nat('wonhead',360,280,2.5,[(338,278),(382,278),(470,400),(515,560),(225,560),(255,400)],(None,(110,170)))
# タスメニオ：水の上の家並み。もとの水は抜いて、川の水面に立たせる
def cut(k,ps,soft=3,blue=None):
    a=rd(L+f'nat-{k}.png');m=np.maximum.reduce([poly(a.shape,p,KN,soft) for p in ps])
    if blue:m*=1-sm(blue[0],blue[1],a[...,0]-a[...,2])*(np.mgrid[0:a.shape[0],0:a.shape[1]][0]>blue[2]*KN)
    a[...,3]*=m;return a
a=cut('tasumenio',[[(0,205),(900,205),(900,232),(0,232)],[(275,225),(425,250),(425,272),(330,300),(275,330)],[(440,250),(600,225),(600,330),(520,300),(440,272)]],3,(24,60,232));q=place(a,2.1/KN,432*KN,263*KN);save('kuni-tasumenio-0',edge(opened(q,40,20,V+6),60,(200,400)),78)
a=cut('tasumenio',[[(60,212),(300,212),(300,330),(262,402),(60,402)],[(585,212),(830,212),(830,405),(620,405),(585,320)]],2,(24,60,236));a[...,:3]*=.9;save('kuni-tasumenio-1',edge(place(a,2.1/KN,432*KN,263*KN),60,(250,560)),78)
# ラリアフルス：白く光る樹。川をふさがないよう、右の岸へ
a=cut('larliafrus',[[(190,0),(820,0),(820,255),(620,262),(600,300),(722,322),(722,337),(300,337),(300,322),(430,300),(420,262),(190,262)]],3);a[...,3]*=sm(.40,.62,lum(a)*a[...,3]/255);f=place(a,1.52/KN,510*KN,331*KN,1330,650)
g=cv2.GaussianBlur(f[...,3],(0,0),46)*.62;g=np.clip(g-7,0,255)*sm(0,150,yy);m=f[...,3:]/255;f[...,:3]=f[...,:3]*m+np.float32([235,205,190])*(1-m);f[...,3]=np.maximum(f[...,3],g);save('kuni-larliafrus-0',edge(f,60,(20,60)),80)
post=lambda x,y0,y1:[(x-3,y0),(x+3,y0),(x+3,y1),(x-3,y1)]
A=cut('larliafrus',[[(215,312),(255,330),(325,385),(325,396),(279,400),(279,452),(296,466),(150,466),(157,454),(157,400),(126,392),(133,375),(180,335)]]+[post(x,464,500) for x in(160,217,272)],1.2);B=cut('larliafrus',[[(725,374),(760,392),(838,448),(836,458),(790,462),(790,480),(828,488),(622,488),(662,478),(664,462),(612,458),(614,446),(690,392)]]+[post(x,486,522) for x in(664,725,787)],1.2)
f=place(A,1.6/KN,217*KN,498*KN,380,770)+place(B,1.7/KN,725*KN,520*KN,1560,880);f[...,:3]*=1.25;save('kuni-larliafrus-1',edge(f,40,(240,300)),78)
