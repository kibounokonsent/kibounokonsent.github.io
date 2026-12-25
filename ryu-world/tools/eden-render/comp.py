import numpy as np,cv2,subprocess,sys
def run(W,H,ss,cam,N,lf,L,OC=None):
    subprocess.run(['./t2',str(W*ss),str(H*ss),str(cam[0]),str(cam[1]),str(cam[2]),str(cam[3]),'0',str(cam[4]),str(N),str(lf)]+[str(x) for x in L]+['a.bin'],check=True)
    d=np.fromfile('a.bin',np.float32).reshape(3,H*ss,W*ss)
    a=(d[2]<1e8).astype(np.float32);dep=np.where(a>0,d[2],0)
    r=lambda x:cv2.resize(x,(W,H),interpolation=cv2.INTER_AREA)
    A=r(a);return r(d[0]),r(d[1]),A,r(dep)/np.maximum(A,1e-3)
def blur(x,s): 
    k=max(1,int(s//6)); y=cv2.resize(x,(x.shape[1]//k,x.shape[0]//k),interpolation=cv2.INTER_AREA);y=cv2.GaussianBlur(y,(0,0),s/k);return cv2.resize(y,(x.shape[1],x.shape[0]),interpolation=cv2.INTER_CUBIC)
def rays(m,cx,cy,n=90,L=.62):
    h,w=m.shape;q=cv2.resize(m,(w//2,h//2),interpolation=cv2.INTER_AREA);o=np.zeros_like(q);Wt=0
    for i in range(n):
        s=1/(1-L*i/n);M=np.float32([[s,0,cx/2*(1-s)],[0,s,cy/2*(1-s)]]);g=.975**i;o+=g*cv2.warpAffine(q,M,(w//2,h//2),flags=cv2.INTER_LINEAR);Wt+=g
    return cv2.resize(o/Wt,(w,h))
def fbm(W,H,sx,sy,seed,o=5):
    r=np.random.RandomState(seed);t=np.zeros((H,W),np.float32);a=.5
    for i in range(o): t+=a*cv2.resize(r.rand(max(2,int(H/sy*2**i))+2,max(2,int(W/sx*2**i))+2).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);a*=.5
    return t
def water(img,hz,amp=1.0,k=.8,q=1):
    H,W=img.shape;yy=np.arange(hz,H);out=img.copy();n=fbm(W,H,260*q,9*q,5)-.5;n2=fbm(W,H,60*q,4*q,8)-.5
    Y,X=np.mgrid[hz:H,0:W].astype(np.float32);d=(Y-hz)
    sy=hz-d*2.3-1+ q*(n[hz:]*26+n2[hz:]*10)*np.minimum(1,d/40/q)*amp; sx=X+q*(n2[hz:]*14)*np.minimum(1,d/60/q)*amp
    ref=cv2.remap(img,sx,np.clip(np.abs(sy),0,hz-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    out[hz:]=ref*k;return out
def grain(x,seed=1): return x+(np.random.RandomState(seed).rand(*x.shape).astype(np.float32)-.5)*.012
def save(n,x): cv2.imwrite(n,np.clip(grain(np.clip(x,0,1))*255,0,255).astype(np.uint8))
def birds(img,W,H,c,q=1):
    # 大きさの目安：樹のまわりを群れて飛ぶ、鳥の姿の天使たち
    k=4;m=np.zeros((H*k,W*k),np.uint8);r=np.random.RandomState(21)
    for gx,gy,n,sp in((.27,.60,26,.055),(.70,.655,20,.05),(.50,.10,14,.05),(.12,.30,12,.03),(.88,.40,14,.04)):
        for i in range(n):
            x=(gx+r.randn()*sp)*W*k;y=(gy+r.randn()*sp*.35)*H*k;z=(2.2+3.2*r.rand())*k*q;f=.25+.6*r.rand()
            p=np.array([[x-z,y-z*f],[x-z*.45,y-z*f*.75],[x,y],[x+z*.45,y-z*f*.75],[x+z,y-z*f]],np.int32);cv2.polylines(m,[p],False,255,max(1,int(k*.8*q)),cv2.LINE_AA)
    a=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255;return img*(1-a)+c*a
def scene(kind,W=1600,H=1000,ss=2,cam=(58,0,-98,2.6,.745),N=52000,lf=44,q=1.,cyy=None):
    hz=int(H*cam[4]);cx=W/2;cyy=cyy or H*.42;Y,X=np.mgrid[0:H,0:W].astype(np.float32);rr=np.hypot((X-cx),(Y-cyy))/1600/q
    if kind=='dark':
        lum,leaf,A,dep=run(W,H,ss,cam,N,lf,(0,-24,46));fogd=np.exp(-np.maximum(0,dep-88)/70)
        bg=.012+.10*np.exp(-(rr/.30)**2)+.035*fbm(W,H,700*q,240*q,3)*np.exp(-(rr/.45)**2)
        r=np.random.RandomState(4);st=np.zeros((H,W),np.float32);ys=r.randint(0,hz,900);xs=r.randint(0,W,900);st[ys,xs]=r.rand(900)**5*.9;st=cv2.GaussianBlur(st,(0,0),.6*q)*1.8 if q>1.1 else st;bg+=st
        t=leaf*leaf*1.75*(.5+.5*np.clip(1-(Y-cyy+320*q)/(600*q),0,1))+lum*.30
        img=bg*(1-A)+(t*fogd+bg*(1-fogd)*.6)*1.0*np.where(A>0,1,0)
        gl=leaf;img=img+.42*blur(gl,16*q)+.36*blur(gl,60*q)+.22*blur(gl,170*q)
        img+=.5*rays(np.clip(blur(gl,5*q)-.25,0,1),cx,cyy-120*q,L=.55)
        mist=np.exp(-((Y-hz)/26/q)**2)*(.35+.9*fbm(W,H,420*q,60*q,9))*np.exp(-((X-cx)/(576*q))**2);img+=.20*mist
        img=water(img,hz,k=.62,q=q);img=1-np.exp(-img*1.25)
        img*=1-.55*np.clip((rr-.34)/.4,0,1);return birds(img,W,H,.95,q)
    if kind=='light':
        lum,leaf,A,dep=run(W,H,ss,cam,N,lf,(0,60,34));
        bg=.90+.16*np.exp(-(rr/.26)**2)-.17*np.clip(rr/.6,0,1)+.10*(fbm(W,H,800*q,200*q,3)-.5)
        fg=np.clip(1-np.exp(-np.maximum(0,dep-84)/50),0,1)
        t=.035+.10*lum+.10*leaf; t=t*(1-fg)+bg*fg*.86
        img=bg*(1-A)+t*A
        ry=rays(np.clip(blur((1-A)*bg,3*q),0,1),cx,cyy-60*q,L=.6);img=img*.80+.24*ry
        img+=.10*blur((1-A)*bg,60*q)*A
        mist=np.exp(-((Y-hz)/60/q)**2)*(.35+.8*fbm(W,H,420*q,70*q,9));img=img*(1-.62*mist)+.93*.62*mist
        img=water(img,hz,k=.96,q=q);return np.clip(birds(img*1.06,W,H,0.10,q),0,1)**1.15
