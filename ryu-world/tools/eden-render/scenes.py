import sys,subprocess,math
import comp,town
from comp import *
def cr(n,W,H,fov,cam,pit,cy,N,lf,L,mode=0,seed=777):
    subprocess.run(['./e']+[str(x) for x in(W,H,fov,*cam,pit,cy,N,lf,*L)]+[n+'.bin',str(mode),str(seed)],check=True)
    return np.fromfile(n+'.bin',np.float32).reshape(3,H,W)
def world(dep,W,H,fov,cam,pit,cy):
    f=.5*W/math.tan(math.radians(fov)/2);Y,X=np.mgrid[0:H,0:W].astype(np.float32);p=math.radians(pit)
    a=(X-W*.5)*dep/f;b=-(Y-H*cy)*dep/f;return cam[0]+a,cam[1]+dep*math.cos(p)-b*math.sin(p),cam[2]+dep*math.sin(p)+b*math.cos(p)
def sm(x,a,b): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lin(h): return np.array([int(h[i:i+2],16)/255 for i in(4,2,0)],np.float32)**2.2   # BGR
def dn(x,W,H): return cv2.resize(x,(W,H),interpolation=cv2.INTER_AREA)
def out(n,x,q=84,g=2.2):
    x=np.clip(1-np.exp(-x),0,1)**(1/g);x=x*.55+(x*x*(3-2*x))*.45;x=x+(np.random.RandomState(2).rand(*x.shape[:2])[...,None].astype(np.float32)-.5)*.012
    cv2.imwrite(f'out/{n}.webp',np.clip(x*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]);cv2.imwrite(f'out/{n}.png',cv2.resize(np.clip(x*255,0,255).astype(np.uint8),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
def ch(f,x,*a,**k): return np.dstack([f(x[...,i],*a,**k) for i in range(3)])
def bl(x,s): return ch(blur,np.ascontiguousarray(x),s)

def soft(x,s): return cv2.GaussianBlur(x,(0,0),s)
def four(name,W,H,fov,cam,pit,cy,q,towers,nests):
    S=2;d=cr('x',W*S,H*S,fov,cam,pit,cy,52000,60,(0,-24,46));A=(d[2]<1e8).astype(np.float32);D=np.where(A>0,d[2],60).astype(np.float32)
    x,y,z=world(D,W*S,H*S,fov,cam,pit,cy)
    # 色の生まれる層：葉が場所ごとに違う色で灯る。境目はゆっくり混ざる
    pal=[lin(c) for c in('b8546c','c98a45','d8c074','5f9c80','5583ad','7f6aa8')]
    ph=(np.arctan2(x,y+4)/6.283+.5)*6*1.0+.9*np.sin(z*.22+x*.13)+.6*np.sin(x*.31-y*.2)
    col=np.zeros((H*S,W*S,3),np.float32);wt=np.zeros((H*S,W*S,1),np.float32)
    for i,c in enumerate(pal):
        w=np.exp(-((np.mod(ph-i+3,6)-3)/.62)**2)[...,None];col+=w*c;wt+=w
    col/=wt+1e-4
    leaf=dn((col*.86+.05)*(d[1]**3.2)[...,None]*1.75,W,H);lum=dn(d[0],W,H);A=dn(A,W,H)[...,None];dep=dn(D,W,H)
    near=.8*bl(leaf,70*q)+.4*bl(leaf,170*q)
    bark=(lum**1.7)[...,None]*(.030*np.array([1.05,.97,.95],np.float32)+near*1.5)
    f=.5*W/math.tan(math.radians(fov)/2);p=math.radians(pit);hz=int(H*cy+f*math.tan(p));print(name,'hz',hz/H)
    Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    bg=np.ones((H,W,1),np.float32)*np.array([.0062,.0036,.0030],np.float32)*(.4+1.2*fbm(W,H,900*q,300*q,3))[...,None]+near*.10
    img=bg*(1-A)+(leaf+bark)
    img+=.25*bl(leaf,14*q)+.20*bl(leaf,50*q)
    g=np.clip(leaf-.12,0,2);cx=W/2;img+=.55*np.dstack([rays(np.ascontiguousarray(cv2.GaussianBlur(g[...,i],(0,0),4*q)),W*.5-cam[0]*2*q,H*.18,L=.6) for i in range(3)])
    # 住まいの灯り：根もとと水ぎわ、遠い岸に
    r=np.random.RandomState(8);li=np.zeros((H,W,3),np.float32);warm=lin('ffd9a0')*7
    for i in range(60):
        u=r.rand();c0=[.06,.15,.22,.36,.66,.79,.86,.95][r.randint(8)];xx=int(W*(c0+r.randn()*.022));yy=int(hz-(r.rand()**3)*H*.030-2)
        cv2.circle(li,(xx,yy),max(1,int(round((.5+.8*r.rand())*q))),(warm*(.25+r.rand()**2)).tolist(),-1,cv2.LINE_AA)
    far=np.zeros((H,W),np.float32);n=fbm(W,4,260*q,4,31)[1]-.5;n2=fbm(W,4,40*q,4,33)[1]-.5
    top=hz-(H*.030+n*H*.085+n2*H*.016);far=np.clip((Y-top[None])/2,0,1)*(Y<hz)*(1-A[...,0])
    img=img*(1-.8*far[...,None])+far[...,None]*(np.array([.010,.006,.005])+near*.10)
    keep=(1-A)*1.0+A*(sm(Y,hz-H*.10,hz)[...,None]*.35);img+=li*keep*.8+bl(li,5*q)*1.1*keep+bl(li,24*q)*1.0
    # ---- 天使族の住まい
    K=2;(bb,cb),(lb,cl)=town.layers(W*K,H*K);cb.scale(K,K);cl.scale(K,K);R=np.random.RandomState(21);pj=lambda X_,Y_,z_:(W/2+(X_-cam[0])*f/(Y_-cam[1]),H*cy-(z_-cam[2])*f/(Y_-cam[1]),f/(Y_-cam[1]))
    pos=[]
    for X_,Y_,h_,r_ in sorted(towers,key=lambda t:-t[1]):
        x_,y_,k_=pj(X_,Y_,0.);town.islet(cb,x_,y_,r_*k_*2.1);town.tower(cb,cl,x_,y_,h_*k_,r_*k_,R,min(1,.55+14*k_/1000/q*1.4));pos.append((x_,y_,h_*k_,r_*k_,Y_))
    for a_,b_ in zip(sorted(pos),sorted(pos)[1:]):
        if 0<b_[0]-a_[0]-a_[3]-b_[3]<W*.13 and abs(a_[4]-b_[4])<9: town.bridge(cb,cl,a_[0]+a_[3]*.8,a_[1]-a_[2]*.52,b_[0]-b_[3]*.8,b_[1]-b_[2]*.52,q*min(1.2,a_[3]/(20*q)))
    lf=leaf.max(2);tr=[]
    for i in range(17):                      # 幹の窓：らせんに登る
        z_=2.6+i*.78;a_=i*1.15+.3
        if math.cos(a_)<.12: continue
        rad=3.3*(1+.42*math.exp(-z_/3.));x_,y_,k_=pj(math.sin(a_)*rad*.93,-math.cos(a_)*rad,z_);town.window(cb,cl,x_,y_,.50*k_,math.cos(a_),R);tr.append((x_,y_))
    for fx,s_ in nests:                      # 葉のいちばん下から下げる
        xi=int(fx*W);col=np.where(lf[:int(hz-60*q),max(0,xi-3):xi+4].max(1)>.10)[0]
        if len(col)==0: continue
        rope=s_*q*(1.0+.9*R.rand());town.nest(cb,cl,xi,col[-1]+rope+s_*q*.3,s_*q,R,rope+s_*q*.6);pos.append((xi,col[-1]+rope+s_*q,s_*q,s_*q,0))
    (_,_),(wb,cw)=town.layers(W*K,H*K);cw.scale(K,K)      # 出入りする鳥の姿の天使たち
    for (x_,y_,h_,r_,_) in pos:
        for i in range(1+int(R.rand()*3)):
            a_=R.rand()*6.28;d_=(1.8+3.4*R.rand())*max(r_,16*q);s_=q*(5+8*R.rand())*min(1.5,max(.75,r_/(26*q)));yy=y_-h_*(.45+.75*R.rand())+math.sin(a_)*d_*.35
            if yy<hz-6*q: town.bird(cw,x_+math.cos(a_)*d_,yy,s_,R.rand()*1.3-.2,R.randn()*.25,.95)
        if h_>r_*2.2:
            for i in range(2): town.bird(cw,x_+r_*(-.5+1.0*i)*.9,y_-h_-r_*.32,q*4.2*min(1.4,r_/(26*q)),-.65,0,.9)
    g_=lambda b:cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    bb,lb,wb=g_(bb),g_(lb),g_(wb);bb,lb=soft(bb,3.6*q),soft(lb,2.7*q);hz_=np.clip(fbm(W,H,260*q,50*q,77)*1.5-.35,0,1)[...,None];bb=bb*(1-.40*hz_);lb=lb*(1-.32*hz_);ba=bb[...,3:]
    tone=(bb[...,:3]**2.0)*(np.array([.17,.18,.20],np.float32)+near*1.5);img=img*(1-ba)+tone
    la=lb[...,3:];lc=(lb[...,:3]**1.35);img=img*(1-la*.8)+lc*1.8;img+=bl(lc,5*q)*.55+bl(lc,26*q)*.75+bl(lc,90*q)*.55
    img=img*(1-wb[...,3:])+wb[...,:3]*1.25+bl(wb[...,:3],6*q)*.5
    mist=(np.exp(-((Y-hz)/(46*q))**2)*(.25+.95*fbm(W,H,520*q,70*q,9)))[...,None];img+=mist*(near*.55+np.array([.020,.014,.012]))
    img=img.astype(np.float32);img=np.dstack([water(np.ascontiguousarray(img[...,i]),hz,k=.72,q=q) for i in range(3)])
    img=img.astype(np.float32)
    # 鳥の姿の天使たち
    b=np.dstack([birds2(W,H,q,hz)]*3);img=img*(1-b*.9)+b*.7
    vg=np.hypot((X-W/2)/W,(Y-H*.45)/H);img*=(1-.5*sm(vg,.35,.75))[...,None]
    out(name,img*1.5)
LIVE=True      # 鳥の姿の天使たちは、ページの上で動かす（絵には描かない）
if LIVE: town.bird=lambda *a,**k:None
def birds2(W,H,q,hz,seed=5,gs=((.18,.47,30,.06),(.74,.50,24,.05),(.34,.60,18,.05),(.90,.40,12,.03))):
    if LIVE: return np.zeros((H,W),np.float32)
    k=4;m=np.zeros((H*k,W*k),np.uint8);r=np.random.RandomState(seed)
    for gx,gy,n,sp in gs:
        for i in range(n):
            x=(gx+r.randn()*sp)*W*k;y=gy*hz*k*1.15+r.randn()*sp*.5*H*k;z=(2.4+4.6*r.rand()**2)*k*q;f=.2+.65*r.rand()
            if y>hz*k-6*k: continue
            p=np.array([[x-z,y-z*f],[x-z*.45,y-z*f*.75],[x,y],[x+z*.45,y-z*f*.75],[x+z,y-z*f]],np.int32);cv2.polylines(m,[p],False,255,max(1,int(k*.9*q)),cv2.LINE_AA)
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255

HEAV=['c98d4a','b35a70','a5b067','5785b0','d9b95c','8571ad','ece2c0']
def heavens(name,W,H,fov):
    S=2;cam=(0,-190,103);d=cr('x',W*S,H*S,fov,cam,0,.5,210000,46,(0,-60,170),1);A=(d[2]<1e8).astype(np.float32);D=np.where(A>0,d[2],190).astype(np.float32)
    x,y,z=world(D,W*S,H*S,fov,cam,0,.5);h=(z-20)/27
    col=np.zeros((H*S,W*S,3),np.float32);wt=np.full((H*S,W*S,1),1e-4,np.float32)
    for i,c in enumerate(HEAV): w=np.exp(-((h-i)/.33)**2)[...,None];col+=w*lin(c);wt+=w
    col/=wt;leaf=dn((col*.86+.05)*(d[1]**3.2)[...,None]*1.9,W,H);lum=dn(d[0],W,H);A=dn(A,W,H)[...,None];q=W/1500
    near=.9*bl(leaf,60*q)+.6*bl(leaf,190*q);Y,X=np.mgrid[0:H,0:W].astype(np.float32);up=1-Y/H
    bg=np.array([.0060,.0035,.0030],np.float32)*(.5+1.1*fbm(W,H,900*q,420*q,3))[...,None]+near*.13
    sky=np.exp(-((X-W/2)/(W*.30))**2)*(.002+.016*up**2);bg=bg+sky[...,None]
    r=np.random.RandomState(3);st=np.zeros((H,W),np.float32);n=2600;st[r.randint(0,H,n),r.randint(0,W,n)]=r.rand(n)**5*1.4;bg=bg+cv2.GaussianBlur(st,(0,0),.7)[...,None]*2
    bark=(lum**1.7)[...,None]*(.026+near*1.6);img=bg*(1-A)+leaf+bark
    img+=.22*bl(leaf,12*q)+.20*bl(leaf,46*q)
    # 民の灯り
    r=np.random.RandomState(9);li=np.zeros((H,W,3),np.float32);f=.5*W/math.tan(math.radians(fov)/2)
    for i in range(7):
        s=1 if i&1 else -1;zz=20+i*27
        for k in range(14):
            u=r.randn()*.45;xx=W/2+(s*14+u*27)*f/190;yy=H/2-(zz-103+(1-u*u)*3-3+r.randn()*2.2)*f/190
            cv2.circle(li,(int(xx),int(yy)),max(1,int(round((.5+.7*r.rand())*q))),(lin('fff1cf')*(1+7*r.rand()**2)).tolist(),-1,cv2.LINE_AA)
    img+=li*.5+bl(li,5*q)*.8
    # 四つの流れ：上から落ちながら、色に染まる
    for gx,c,ph in((.115,'2e6fe0',0),(.255,'8f55e0',2),(.755,'f0b62c',4),(.888,'2fb27c',1)):
        cx=W*gx+W*.012*np.sin(Y/H*9+ph);w=W*(.0050+.0030*(1-up));k=sm(up,-.02,.25)*(.35+.65*(1-sm(up,.55,1)));v=np.exp(-((X-cx)/w)**2)*sm(fbm(W,H,5*q,420*q,40+ph),.25,.75)*1.3
        cc=(lin(c)*.7+.10)*(1-up[...,None]*.85)+.40*up[...,None];img+=(v[...,None]*cc*.42+np.exp(-((X-cx)/(w*6))**2)[...,None]*cc*.035)*(1-A*.85)
    for i in range(6):   # 天界のあいだの霞
        yy=H/2-(20+i*27+11-103)*f/190;m=np.exp(-((Y-yy)/(60*q))**2)*np.clip(fbm(W,H,700*q,90*q,60+i)*1.6-.55,0,1);img=img*(1-.45*m[...,None])+m[...,None]*(near*.6+.004)
    # ---- それぞれの天に暮らす天使たち
    K=2;(bb,cb),(lb,cl)=town.layers(W*K,H*K);(wb,cw)=town.surf(W*K,H*K);[c.scale(K,K) for c in(cb,cl,cw)];R=np.random.RandomState(44)
    lm=cv2.GaussianBlur(leaf.max(2),(0,0),2.2);cut=np.full((H,W),0,np.uint8);u=f/190
    for i in range(7):
        s=1 if i&1 else -1;zz=20+i*27;t=np.array([int(HEAV[i][k:k+2],16)/255 for k in(0,2,4)]);t=tuple(.55+.45*t/t.max());y0=int(H/2-(zz+15-103)*u);y1=int(H/2-(zz-7-103)*u)
        def ground(xx):
            c=lm[max(0,y0):y1,int(np.clip(xx,4,W-5))-3:int(np.clip(xx,4,W-5))+4].max(1);a=np.where(c>.07)[0];return None if len(a)==0 else max(0,y0)+a[0]
        cx=W/2+s*14*u;spots=[(cx+s*2*u,1.),(cx-s*9.5*u,.72),(cx+s*13*u,.76),(cx+s*21.5*u,.50)]
        big={0:7.2,1:8.4,2:9.6,3:6.4,4:9.4,5:8.2,6:11.}[i];put=[]
        for k in range(30):
            xx=cx+R.randn()*11.5*u
            if abs(xx-W/2)<6.5*u: continue
            g_=ground(xx)
            if g_ is not None: put.append((g_+R.rand()*1.1*u,xx,(1.7+1.3*R.rand())*u,town.house))
        for n,(xx,k) in enumerate(spots):
            g_=ground(xx)
            if g_ is not None: put.append((g_+.9*u,xx,big*k*u,town.STYLE[i] if n<3 or i in(0,2) else town.house))
        for gy_,xx,h_,fn in sorted(put,key=lambda a:a[0]+(a[2]>3.3*u)*.4*u):
            fn(cb,cl,xx,gy_,h_ if fn is not town.house else min(h_,3*u),R,t);w_=int(h_*.9);yy=int(gy_-.55*u);cut[yy:yy+int(2.2*u),max(0,int(xx)-w_):int(xx)+w_]=255
        # 枝の下の巣
        for k in range(3):
            xx=cx+(k-1)*11*u+R.randn()*2*u;c=np.where(lm[int(H/2-(zz+3-103)*u):int(H/2-(zz-9-103)*u),int(np.clip(xx,4,W-5))]>.05)[0]
            if len(c)and abs(xx-W/2)>7.5*u: yb=int(H/2-(zz+3-103)*u)+c[-1];town.nest(cb,cl,xx,yb+2.6*u,1.35*u,R,2.4*u)
        # 出入りする天使たち。歌の天には、輪になって歌う群れ
        m_=26 if i!=4 else 34
        for k in range(m_):
            if i==4 and k<18: a_=k/18*6.283;X_=cx+math.cos(a_)*8*u;Y_=y0-1.0*u+math.sin(a_)*1.5*u;z_=.62
            else: X_=cx+R.randn()*12*u;Y_=H/2-(zz+13+R.randn()*3.6-103)*u;z_=.45+.55*R.rand()
            town.bird(cw,X_,Y_,z_*u,R.rand()*1.3-.2,R.randn()*.2,.96)
    # 天と天をつなぐ、幹をめぐる階段と窓
    for k in range(560):
        z_=6+k*.375;a_=k*.082;rad=6.3*(1-.10*z_/200);ca=math.cos(a_)
        if ca<.02: continue
        x_=W/2+math.sin(a_)*rad*1.02*u*190/(190-ca*rad);y_=H/2-(z_-103)*u*190/(190-ca*rad)
        cb.set_source_rgba(.62*(.4+.6*ca),.56*(.4+.6*ca),.48*(.4+.6*ca),1);cb.rectangle(x_-.34*u*max(.3,ca),y_,.68*u*max(.3,ca),.17*u);cb.fill()
        if k%9==0: cl.set_source_rgba(1,.84,.54,.95);cl.arc(x_,y_-.62*u,.12*u,0,7);cl.fill();cb.rectangle(x_-.03*u,y_-.6*u,.06*u,.62*u);cb.fill()
        if k%23==11: town.window(cb,cl,x_,y_-2.1*u,.95*u,max(.35,ca),R)
    g_=lambda b:cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    bb,lb,wb=g_(bb),g_(lb),g_(wb);bb,lb=soft(bb,4.6*q),soft(lb,3.4*q);hz_=np.clip(fbm(W,H,240*q,60*q,77)*1.5-.35,0,1)[...,None];bb=bb*(1-.42*hz_);lb=lb*(1-.35*hz_);hide=np.clip(lm*5-.35,0,1)*(cv2.GaussianBlur(cut,(0,0),2*q).astype(np.float32)/255);hide=hide[...,None]
    ba=bb[...,3:]*(1-hide*.92);tone=(bb[...,:3]**2.0)*(np.array([.30,.305,.32],np.float32)+near*1.3);img=img*(1-ba)+tone*(1-hide*.92)
    la=lb[...,3:]*(1-hide);lc=(lb[...,:3]**1.35)*(1-hide);img=img*(1-la*.8)+lc*1.7;img+=bl(lc,4*q)*.40+bl(lc,20*q)*.50+bl(lc,70*q)*.35
    img=img*(1-wb[...,3:])+wb[...,:3]*1.15+bl(wb[...,:3],5*q)*.45
    b=birds2(W,H,q*1.1,H,6,tuple(((.2,.8)[i%2]+(.05*(i%3-1)),.93-.065*i*2.0/1.15-.02,16,.05) for i in range(7)))[...,None];img=img*(1-b)+b*.8
    out(name,img.astype(np.float32)*1.6,80)

def door(name,W,H,fov,cam,cy,ts):
    S=2;q=ts;d=cr('x',W*S,H*S,fov,cam,0,cy,1,1,(0,-30,34),2);D=np.where(d[2]<1e8,d[2],200).astype(np.float32);x,y,z=world(D,W*S,H*S,fov,cam,0,cy)
    back=((y>8)&(np.abs(x)<30)).astype(np.float32);lum=dn(d[0],W,H);back=dn(back,W,H)
    # 扉：入口の大樹と同じ形に、光が抜けている。高さを根もとの拱に合わせる
    t=cr('t',W*S,H*S,fov,(cam[0],cam[1]*1.5,cam[2]*1.27),0,cy,52000,44,(0,-24,46));T=dn(((t[2]<1e8)).astype(np.float32),W,H)*sm(back,.3,.8)
    T0=T
    f=.5*W/math.tan(math.radians(fov)/2);Y,X=np.mgrid[0:H,0:W].astype(np.float32);cx=W/2;gy=H*cy+cam[2]*f/-cam[1]
    zz=(H*cy-Y)*-cam[1]/f+cam[2];xx=(X-cx)*-cam[1]/f
    for st,(amt,seam) in dict(shut=(.035,1.),open=(1.5,1.2)).items():
        s=np.exp(-(xx/.13)**2)*sm(zz,-1,3)*(1-sm(zz,30,40))*sm(back+T,.2,.6)
        T=T0*sm(zz,-1.5,.5);L=(T*amt)[...,None]*(lin('fff3d6') if st=='open' else lin('ffd694'))+(s*seam*3)[...,None]*lin('fff0c8')
        G=bl(L.astype(np.float32),16*q)*.35+.35*bl(L.astype(np.float32),80*q)+.45*bl(L.astype(np.float32),240*q)
        rr=np.hypot(xx/1.1,zz-22)
        amb=np.exp(-(rr/42)**2)[...,None]*np.array([.012,.018,.024],np.float32)+np.array([.0016,.0014,.0013],np.float32)
        img=(lum**1.8)[...,None]*(amb*1.6+G*1.3)*(1-.45*back[...,None])+L+G*.55
        g=L[...,0].astype(np.float32);ry=rays(np.ascontiguousarray(cv2.GaussianBlur(g,(0,0),3*q)),cx,H*cy-(20-cam[2])*f/-cam[1],L=.62);img+=ry[...,None]*np.array([.72,.92,1.])*(.5 if st=='open' else .5)
        mist=np.exp(-((zz+1.5)/5.5)**2)*(.3+.9*fbm(W,H,460*q,80*q,4));img=img*(1-.5*mist[...,None])+mist[...,None]*(G*.7+np.array([.004,.005,.006]))
        out(name+'-'+st,img.astype(np.float32)*1.3,82)
    print(name,'scale',f/-cam[1]/W, 'cy',cy,'z',cam[2],'asp',W/H)
if __name__=='__main__':
    a=sys.argv[1:] or ['four','heavens','door']
    if 'four' in a:
        # 塔：[横, 奥, 高さ, 半径]（大樹の高さが 46）
        T=[(-19,6,5.2,1.35),(-14.8,11,4.2,1.15),(-11.2,3,6.4,1.6),(-24,16,4.6,1.2),(-29,9,5.6,1.4),(10.5,1,6.6,1.65),(14.6,7,5.0,1.3),(18.4,3,7.4,1.8),(22.8,10,5.0,1.25),(-8.5,20,4.2,1.1),(8.6,22,4.6,1.2),(27,18,5.0,1.3),(-36,26,4.8,1.3),(32,30,5.,1.3),(-17,30,4.6,1.2),(16,34,4.8,1.2),(40,40,5,1.3),(-46,42,5,1.3)]
        four('four-wide',2000,1250,80,(-7,-36,1.5),0,.80,1.25,T,((.235,30),(.30,24),(.365,34),(.43,22),(.70,26),(.765,34),(.83,24),(.90,30)))
        four('four-tall',1000,2000,50,(-1,-44,1.5),0,.68,1.0,[(x*.62,y,h*1.1,r*1.1) for x,y,h,r in T],((.10,26),(.22,32),(.33,22),(.70,26),(.82,32),(.93,24)))
    if 'heavens' in a: heavens('heavens',1500,4700,25.4)
    if 'door' in a: door('door-wide',2000,1250,58,(0,-88,24),.52,1.25);door('door-tall',1000,2000,32,(0,-88,25),.55,.95)
