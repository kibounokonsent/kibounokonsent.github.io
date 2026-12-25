# 作者の作品の絵から、押すと開く世界の景色を、奥から手前への層に切り分ける（1600×1000）
exec(open('/home/claude/tools/fronz_layers.py').read().split('# 二　龍の里')[0])
O='/home/claude/src/ryu-world/assets/images/works/stage/';os.makedirs(O,exist_ok=True);P='/tmp/pl/'
W,H=1600,1000;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);rng=np.random.default_rng(7)
def out(n,a,q=82):
    a=np.clip(a,0,255).astype(np.uint8)
    if a.shape[2]==4:a[a[...,3]<2]=0
    cv2.imwrite(O+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,os.path.getsize(O+n+'.webp')//1024,'KB')
blank=lambda:np.zeros((H,W,4),np.float32)
def over(b,s,x,y,op=1.):
    x,y=int(round(x)),int(round(y));h,w=s.shape[:2];X0,Y0,X1,Y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if X1<=X0 or Y1<=Y0:return
    q=s[Y0-y:Y1-y,X0-x:X1-x];d=b[Y0:Y1,X0:X1];a=q[...,3:]/255*op;da=d[...,3:]/255;na=a+da*(1-a)
    d[...,:3]=(q[...,:3]*a+d[...,:3]*da*(1-a))/np.maximum(na,1e-4);d[...,3:]=na*255
def shrink(a,k):
    p=a.copy();p[...,:3]*=p[...,3:]/255;p=cv2.resize(p,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);p[...,:3]=p[...,:3]/np.maximum(p[...,3:],1)*255;return np.clip(p,0,255)
def ramp(st):   # 縦の色の移り変わり（RGB）
    ys=[s[0]*H for s in st];return np.dstack([np.interp(yy,ys,[s[1][i] for s in st]) for i in(2,1,0)]).astype(np.float32)
mul=lambda a,c:np.dstack([a[...,:3]*np.float32(c[::-1]),a[...,3]])
def noise(s,seed=1):
    n=np.random.default_rng(seed).normal(0,1,(H//8,W//8)).astype(np.float32);n=cv2.resize(cv2.GaussianBlur(n,(0,0),s/8),(W,H),interpolation=cv2.INTER_CUBIC);return (n-n.min())/(n.max()-n.min())

# ── 魔天楼：天の光から奈落の闇まで、一本の塔が貫く
GY=600;b=ramp([(0,(255,250,232)),(.14,(236,218,192)),(.34,(142,124,140)),(.52,(58,48,68)),(.6,(34,24,36)),(.62,(24,10,14)),(.8,(20,6,9)),(1,(7,2,4))])
ang=np.arctan2(xx-800,yy+60);ray=np.zeros_like(xx)
for i in range(22):c=rng.uniform(-1.15,1.15);ray+=np.exp(-((ang-c)/rng.uniform(.012,.04))**2)*rng.uniform(.3,1)
b+=(ray*np.exp(-np.hypot(xx-800,yy)/330)*46)[...,None]*np.float32([.72,.9,1]);b+=(np.exp(-(np.hypot(xx-800,(yy-30)*1.2)/330)**2)*80)[...,None]
b+=(np.exp(-(((xx-800)/420)**2+((yy-820)/230)**2))*44)[...,None]*np.float32([.16,.24,1]);out('tower-sky',b,86)
K=.29;t0,t1,t2=[cv2.imread(P+f'tower{i}.png',-1).astype(np.float32) for i in range(3)]
al=t1[...,3];bot=np.where(al.max(1)>200)[0].max()+1;t1=t1[bot-800:bot];t2=t2[:1140];t0=t0[202:];t0[:300]=0;t0[:700,:225]=0;t0[:700,-225:]=0
t0,t1,t2=[shrink(a,K) for a in(t0,t1,t2)];w=t1.shape[1];y1=GY-len(t1);side=int(80*K*2)
tw=t1.copy();sd=side+4;tw[:,:sd]=0;tw[:,-sd:]=0
L=blank();over(L,t2,800-w/2,GY-6);y0=y1-len(t0)+14;over(L,t0,800-w/2,y0);over(L,tw,800-w/2,y1)
sh=sm(60,600,yy)*(yy<GY)*.42;L[...,:3]*=(1-sh)[...,None];L[...,:3]*=np.where((yy>=GY)[...,None],1-.35*sm(GY,GY+330,yy)[...,None],1);out('tower-tower',L)
S0,S1=t1[:,:side],t1[:,-side:]
def town(k,tone_,gap,base,seed):
    L=blank();r=random.Random(seed);x=-30
    while x<W+30:
        s=shrink(r.choice((S0,S1,S0[:,::-1],S1[:,::-1])),k);s=s[int(len(s)*.52):].copy()
        if abs(x+s.shape[1]/2-800)>gap:over(L,s,x,base-len(s))
        x+=s.shape[1]-1
    b_,g_,r_=[L[...,i] for i in range(3)];warm=np.clip((r_-b_-50)/60,0,1)[...,None];L[...,:3]=L[...,:3]*np.float32(tone_[::-1])*(1-warm)+L[...,:3]*warm*.95;return L
import random
out('tower-far',mul(town(.72,(.95,.86,1.0),70,GY+2,2),(.62,.55,.68)))
L=town(1.15,(.5,.42,.5),150,GY+16,5)
for x in range(W):   # 街の下は、崖になって奈落へ落ちる
    pass
cl=np.zeros((H,W),np.float32);n=noise(26,3);edge_=GY+10+60*sm(70,560,np.abs(xx-800))+n*70*sm(90,300,np.abs(xx-800));cl=sm(4,-4,(yy-edge_))*(yy>GY+10)*sm(118,150,np.abs(xx-800)+n*20)
rk=blank();rk[...,:3]=np.float32([22,15,20])+n[...,None]*np.float32([14,12,22]);rk[...,3]=cl*255;over(rk,L,0,0);out('tower-near',rk)
c=shrink(cv2.imread(R+'matenrou/assets/img/cloud.webp',-1).astype(np.float32),750*K*2/cv2.imread(R+'matenrou/assets/img/cloud.webp').shape[1])
L=blank();cy=y0-84*K*2;over(L,shrink(c,.8),180,96,.5);over(L,shrink(c,.7),1130,60,.5);over(L,shrink(c,.55),420,190,.32);over(L,shrink(c,.5),980,200,.3);out('tower-cloud0',mul(L,(1,.95,.93)))
L=blank();over(L,c,800-w/2-185*K*2,cy);over(L,shrink(c,1.7),-260,-40,.75);over(L,shrink(c,1.7),1150,-70,.75);out('tower-cloud1',mul(L,(1,.97,.95)))

# ── トルサ図書館：星空 → 月の窓 → 書架 → 宙に浮く本と灯
for n in('sky','back','mid','midTop'):
    a=rd(L_+f'torsa-{n}.png') if 0 else rd('/tmp/ly/torsa-'+n+'.png');v=1-.5*sm(.55,1.15,np.hypot((xx-800)/800,(yy-470)/560));a[...,:3]*=v[...,None]
    out('torsa-'+n,a)

# ── 人外レストラン：作者の3Dの店内を、奥行きで三枚に
for i in range(3):
    a=rd(f'/tmp/ly/rest-s{i}.png')
    if i==2:a[:450]=0
    if i==1:
        z=rd('/tmp/ly/rest-s2.png');z[450:]=0;q=blank();over(q,a,0,0);over(q,z,0,0);a=q;a[:12]=0
    if i==0:   # 手前の床が空いたところは、暗い床で埋める
        f=ramp([(0,(5,1,2)),(1,(10,3,4))]);f=np.dstack([f,np.full((H,W),255,np.float32)]);m=a[...,3:]/255;a=np.dstack([a[...,:3]*m+f[...,:3]*(1-m),f[...,3]])
        cv2.imwrite('/tmp/r0.png',a[...,:3])
    out(f'restaurant-{i}',a[...,:3] if i==0 else a)

# ── 伽藍堂：闇に置かれた、焦げた古紙。絵は作者が描くので、文字だけ
a=rd(P+'garando.png');l=lum(a);m=(cv2.GaussianBlur(l,(0,0),2)>.16).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((61,61)));k,lb,st,_=cv2.connectedComponentsWithStats(m);i=1+np.argmax(st[1:,4]);m=(lb==i).astype(np.float32);print('paper',st[i])
x,y,w_,h_=st[i][:4];ps=np.hypot(xx-800,yy-520)
bg=ramp([(0,(9,6,8)),(1,(14,9,12))]);n=noise(60,9);bg+=((n-.4)*np.exp(-(ps/620)**2)*62).clip(0)[...,None]*np.float32([1,.42,.72]);out('garando-0',bg,86)
box=(slice(225,775),slice(700,905));ink=np.zeros((H,W),np.float32);loc=cv2.GaussianBlur(cv2.dilate(l.astype(np.float32),np.ones((41,41))),(0,0),12);ink[box]=(1-sm(.42,.82,l/np.maximum(loc,.05)))[box]
clean=cv2.inpaint(a[...,:3].astype(np.uint8),(cv2.dilate((ink>.08).astype(np.uint8),np.ones((5,5)))),6,cv2.INPAINT_TELEA).astype(np.float32)
clean=np.where(cv2.dilate((ink>.05).astype(np.float32),np.ones((9,9)))[...,None]>0,cv2.GaussianBlur(clean,(0,0),5),clean)
v=(1-.55*sm(.45,1.05,np.hypot((xx-800)/430,(yy-470)/560)))[...,None];q=np.dstack([clean*v*np.float32([.94,.9,.95]),cv2.GaussianBlur(m,(0,0),1.2)*255])
q[...,3]*=1-sm(900,1000,yy);sd_=blank();sd_[...,3]=cv2.GaussianBlur(np.roll(m,(16,14),(0,1)),(0,0),26)*200;over(sd_,q,0,0);out('garando-1',sd_)
t=blank();t[...,:3]=np.float32([22,26,34]);t[...,3]=ink*250;out('garando-2',t)

# ── 二次創作シリーズ：左の闇にペスト医師の時計、右の黒い森に終末鳥の門。どちらもゲームの中の絵。人物は出さない
PD='/tmp/pdx/';Z=lambda a,k,near=False:cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_NEAREST if near else cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
CX,CY,CK=515,500,.78;GX=1040
dark=np.zeros((H,W,3),np.float32);dark[:]=(4,4,5);dark+=(np.exp(-(((xx-GX)/280)**2+((yy-600)/360)**2))*62)[...,None]*np.float32([.05,.18,.75])
dark+=(np.exp(-(np.hypot(xx-CX,yy-CY)/330)**2)*34)[...,None]*np.float32([1,.97,.98]);dark+=((noise(80,5)-.5)*9*np.exp(-(np.hypot(xx-CX,yy-CY)/420)**2))[...,None]
# 左の空は、ゲームの白い空をその白さのまま。右の森へは、闇がにじむように移る
wk=1.46;wb=rd(PD+'pd_158.jpeg')[6:714,6:954];wb=Z(wb,wk);w_=blank();over(w_,wb,CX-wb.shape[1]/2,-14)
side=np.clip(sm(735,905,xx+(noise(46,9)-.5)*90),0,1)[...,None];sky=np.where(w_[...,3:]>0,w_[...,:3],np.float32([236,236,236]))
out('forest-0',sky*(1-side)+dark*side,90)
t=rd(P+'ab_197.png');t=cv2.resize(t,(1330,1000),interpolation=cv2.INTER_LINEAR);f=blank();over(f,t,760,0);tl=lum(f);out('forest-1',np.dstack([f[...,:3]*np.float32([.62,.56,.58]),sm(.12,.4,tl)*215*sm(800,1000,xx)]),80)
# 時計：ゲームと同じく、真ん中は黒い円。針は十二時の少し手前
c=Z(rd(PD+'pd_030.png'),CK);h=rd(PD+'hand.png');L=blank();dk=np.hypot(xx-CX,yy-CY)<128*CK;L[dk]=(0,0,0,255);over(L,c,CX-255*CK,CY-256*CK)
M=cv2.getRotationMatrix2D((17,125),7,CK);M[:,2]+=[CX-17,CY-125];p=h.copy();p[...,:3]*=p[...,3:]/255;p=cv2.warpAffine(p,M,(W,H),flags=cv2.INTER_CUBIC);p=np.clip(p,0,255);p[...,:3]=p[...,:3]/np.maximum(p[...,3:],1)*255;over(L,p,0,0)
g_=blank();g_[...,:3]=np.float32([26,24,28]);g_[...,3]=np.maximum(cv2.GaussianBlur(L[...,3],(0,0),20)*.42,cv2.dilate(L[...,3],np.ones((5,5)))*.9*0);over(g_,L,0,0);out('forest-clock',g_,88)
gt=rd(P+'ab_196.png');gt=Z(gt,.54,True);L=blank();over(L,gt,GX-gt.shape[1]/2,452);out('forest-gate',L,88)
import random;r=random.Random(3);nr=blank();fl=blank();v=sm(840,1000,yy);fl[...,:3]=np.float32([6,5,5]);fl[...,3]=v*230*sm(700,900,xx);over(nr,fl,0,0)
th=Z(rd(PD+'pd_161.png'),wk);l=lum(th);th[...,3]*=1-sm(.35,.75,l);th[...,:3]*=.55;over(nr,th[:,:int(330*wk)],CX-th.shape[1]/2,1000-th.shape[0]+30)   # 茨
for x in(1300,1440,1560):
    w0=r.randint(70,120);j=0
    for yq in range(0,H,10):
        if r.random()<.16:j=r.randint(-1,1)*10
        nr[yq:yq+10,max(0,x+j):max(0,x+w0+j)]=(6,8,9,255)
        if r.random()<.2:u=max(0,x+r.randint(1,max(2,w0//10-2))*10);nr[yq:yq+10,u:u+10]=(8,74,96,255)
out('forest-2',nr)

# ── 死を生きる：何もかもが叶う、白い世界。都市は、その外の白さの中に立っている
b=ramp([(0,(236,237,240)),(.4,(252,252,253)),(.62,(255,255,255)),(.66,(244,245,247)),(1,(222,224,230))]);b+=((noise(70,5)-.5)*12)[...,None];HL=640;out('shi-0',b,90)
o=cv2.imread(R+'shi-wo-ikiru/ogp.jpg')[62:206,440:760].astype(np.float32);k=cv2.resize(o,None,fx=1.05,fy=1.05,interpolation=cv2.INTER_CUBIC);A=np.clip((246-k.mean(2))/235,0,1);z=np.dstack([np.full(A.shape,20.)]*3+[A*255]).astype(np.float32);L=blank();over(L,z,800-z.shape[1]/2,215);out('shi-mark',L,90)
hs=[38,72,54,90,44,64,30,80,50]
def bars(k,bw,gap,col,seed,op,only=None,base=HL):
    L=blank();r=random.Random(seed);x=-r.uniform(0,40);i=r.randint(0,8);f=np.zeros((H,W),np.float32)
    while x<W:
        h=hs[i%9]*k*r.uniform(.8,1.25)
        if only is None or only(x+bw/2):
            X0,X1=int(max(0,x)),int(min(W,x+bw));L[int(base-h):base,X0:X1]=(*col,255*op);rf=int(h*.75);L[base+2:base+2+rf,X0:X1,:3]=col;L[base+2:base+2+rf,X0:X1,3]=np.linspace(.34,0,rf)[:len(L[base+2:base+2+rf]),None]*255*op
        x+=bw+gap;i+=1
    return L
out('shi-1',bars(.62,8,4,(214,209,207),2,.75,lambda x:abs(x-800)<620),88)
L=bars(1.15,13,6,(64,60,60),6,.95,lambda x:abs(x-800)<118);out('shi-2',L,90)
L=bars(3.4,46,24,(24,22,22),1,1,lambda x:x<230 or x>1370,HL+34);L[...,3]*=np.clip((np.abs(xx-800)-520)/180,0,1);out('shi-3',L,90)

# ── 黄泉に懺悔を：白街道の街に立つ鳥居。くぐった先だけが、赤い黄泉のソナタ。手前に彼岸花（すべて作者のサイトの版画）
Y='/home/claude/ref/yomi/art/'
def joinpost(a,posts,k=.047):   # 柱の上に空いているすき間を、笠木の下の線まで伸ばして埋める（左右とも）
    a=a.copy();w=a.shape[1]
    for x0,x1,top,y0 in posts:   # 左の柱の左端・右端、いまの上端、笠木の中の高さ
        for side in(0,1):
            b=a[:,::-1] if side else a
            for x in range(x0-3,x1+4):
                y=y0
                while y<top and b[y,x,:3].max()>62:y+=1
                while y<top and b[y,x,:3].max()<=62:y+=1
                for Y in range(y,top+8):
                    s=int(round(x-k*(top+8-Y)*(1)));b[Y,x]=b[top+8,min(max(s,x0-6),x1+6)]
    return a
GS=.84;PX,PY=int(W*(1-GS)/2),int(H*(1-GS))
out0=out
def out(n,a,q=82):   # 引いたぶんの左と右と空は、絵を折り返して広げる
    if n in('yomi-1','yomi-2'):
        k=cv2.resize(a.astype(np.float32),(W-2*PX,H-PY),interpolation=cv2.INTER_AREA);e=n=='yomi-1';a=cv2.copyMakeBorder(cv2.copyMakeBorder(k,PY-50,50,0,0,cv2.BORDER_REPLICATE if e else cv2.BORDER_CONSTANT),0,0,PX,PX,cv2.BORDER_REFLECT_101 if e else cv2.BORDER_CONSTANT)
        if n=='yomi-1':a[...,:3]*=(1-.4*sm(420,980,np.hypot(xx-800,(yy-560)*1.1)))[...,None]
    out0(n,a,q)
g=cv2.resize(joinpost(rd(Y+'gate.webp'),[(800,875,461,412)]),(W,H),interpolation=cv2.INTER_AREA);hole=(g[...,3]<128).astype(np.uint8);b_,gr,r_=[g[...,i] for i in range(3)]
red=((r_-b_>50)&(g[...,3]>128)).astype(np.uint8);black=((lum(g)<.17)&(g[...,3]>128)).astype(np.uint8)
zone=np.zeros((H,W),np.uint8);cv2.fillPoly(zone,[np.int32([(375,165),(1225,165),(1220,300),(1170,440),(1080,450),(1120,945),(1010,945),(1000,425),(600,425),(590,945),(475,945),(520,450),(425,440),(380,300)])],1)
to=cv2.morphologyEx((red|black)&zone,cv2.MORPH_CLOSE,np.ones((7,7)));k,lb,st,_=cv2.connectedComponentsWithStats(to);to=(lb==1+np.argmax(st[1:,4])).astype(np.uint8);print('torii',st[1+np.argmax(st[1:,4])])
city=cv2.inpaint(g[...,:3].astype(np.uint8),cv2.dilate(to,np.ones((9,9)))|cv2.dilate(hole,np.ones((3,3))),5,cv2.INPAINT_TELEA).astype(np.float32)
hw=cv2.dilate(hole,np.ones((13,45)));hw[:430]&=hole[:430];ca=cv2.GaussianBlur((1-hw).astype(np.float32),(0,0),1.2)*255
v=(1-.42*sm(420,980,np.hypot(xx-800,(yy-560)*1.1)))[...,None]
y=joinpost(rd(Y+'yomi.jpg'),[(763,845,659,612),(891,949,687,664)]);y=shrink(y,.40);L=blank();L[:]=(20,12,22,255);over(L,y,800-y.shape[1]/2,350);out('yomi-0',L[...,:3],88)
out('yomi-1',np.dstack([city*.86,ca]),84)
T=np.dstack([g[...,:3],cv2.GaussianBlur(to.astype(np.float32),(0,0),.8)*255]);out('yomi-2',T,88)
h=rd(Y+'higan.jpg');w=rd(Y+'higan_w.jpg');m=sm(.30,.40,lum(w)).astype(np.float32);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)));m[1085:]=0
f=np.dstack([h[...,:3],m*255]);bot=f[1060:1084].copy();f=np.vstack([f[:1084],np.repeat(bot[-1:],160,0)])
nr=blank()
for s,x,yq,fl,kk in((.34,330,690,1,.62),(.44,90,590,0,1.),(.34,900,700,0,.62),(.46,1020,580,1,1.)):
    q=shrink(f[:,::-1].copy() if fl else f,s);q[...,:3]*=kk;over(nr,q,x,yq)
out('yomi-3',nr,86)
