"""揺らぎ・星雲と、腐った根・腐った世界の描き方。cosmos.py（世界地図）と tools/abyss/art.py（奈落のページ）が使う"""
import numpy as np, cv2, colorsys, os
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/images/map-')
def noise(n,beta,seed,lo=1.0):
    """つなぎ目の無い、雲のような揺らぎ（-1〜1くらい）"""
    r=np.random.default_rng(seed);f=np.fft.fftfreq(n)*n;k=np.hypot(*np.meshgrid(f,f));k[0,0]=1
    a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*np.where(k<lo,0,k**-beta)).real
    return (a/a.std()).astype(np.float32)
def warp(a,dx,dy,wrap=True):
    n=a.shape[0];y,x=np.mgrid[0:n,0:n].astype(np.float32);return cv2.remap(a,(x+dx)%n if wrap else x+dx,(y+dy)%n if wrap else y+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP if wrap else cv2.BORDER_CONSTANT)
sm=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def stars(im,count,seed,tint,big=0,mask=None,power=2.2):
    n=im.shape[0];r=np.random.default_rng(seed);L=np.zeros_like(im);made=0
    while made<count:
        x,y=r.uniform(0,n,2)
        if mask is not None and r.random()>mask[int(y),int(x)]:continue
        made+=1;b=.09+.91*r.random()**(power*2.4);c=np.array([1,1,1])*(1-.5)+.5*np.array(tint[r.integers(len(tint))]);s=.45+1.0*b;R=4
        X,Y=int(x),int(y);yy,xx=np.mgrid[Y-R:Y+R+1,X-R:X+R+1];g=np.exp(-((xx-x)**2+(yy-y)**2)/(2*s*s))*min(1.3,b*1.5);L[yy%n,xx%n]+=g[...,None]*c
    for _ in range(big):
        x,y=r.uniform(0,n,2);l=r.uniform(12,34)*n/1024*1.4;c=.6+.4*np.array(tint[r.integers(len(tint))]);R=int(l*2.2);X,Y=int(x),int(y);yy,xx=np.mgrid[Y-R:Y+R+1,X-R:X+R+1];dx,dy=np.abs(xx-x),np.abs(yy-y);d=np.hypot(dx,dy)
        g=np.exp(-d*d/5)*1.4+.32*np.exp(-d/(l*.22))+.75*np.exp(-dx/(l*.4)-dy*1.5)+.75*np.exp(-dy/(l*.4)-dx*1.5);L[yy%n,xx%n]+=g[...,None]*c
    return im+L
def save(n,im,q=86):
    im=1-np.exp(-np.clip(im,0,None)*1.25);cv2.imwrite(O+n+'.webp',(np.clip(im,0,1)[...,::-1]*255+np.random.default_rng(1).uniform(0,1,im.shape)).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]);return im
def nebula(n,seed,cols,dust,glow=1.0):
    """幾重にもねじれた星雲。明るい筋、色の移り変わり、手前の暗い塵"""
    W=n*.055;q=[noise(n,1.9,seed+i) for i in range(4)];a=warp(noise(n,1.55,seed+9),q[0]*W,q[1]*W);b=warp(noise(n,1.7,seed+10),q[2]*W,q[3]*W);fine=warp(noise(n,1.15,seed+11,3),q[1]*W,q[2]*W);band=noise(n,2.1,seed+12,2)
    dens=sm(a*.62+band*.62+fine*.16,-1.25,1.7);ridge=np.exp(-(np.abs(b+fine*.12)*3.4))*sm(band+a*.4,-.6,1.2)
    t=sm(b+q[0]*.4,-1.4,1.4)*(len(cols)-1);i=np.minimum(t.astype(int),len(cols)-2);f=(t-i)[...,None];C=np.array(cols,np.float32);col=C[i]*(1-f)+C[i+1]*f
    im=col*(dens**1.5*.95)[...,None]*glow+ (col*.55+.45)*(ridge**1.5*.62)[...,None]*glow
    core=sm(a+band*.9+fine*.2,1.35,3.1);im+=np.array([1,.86,.66])*(core*.85)[...,None]*glow
    dk=sm(warp(noise(n,1.45,seed+20),q[3]*W,q[0]*W)+fine*.18,.35,1.5);return im*(1-dust*dk)[...,None],dens
def rotten(i,N,husk=False,wide=1.0):
    """腐りかけの実のような世界。husk は破れ目を抜いた皮だけ（中に景色を入れる）"""
    k0=N/288;y,x=np.mgrid[-1:1:N*1j,-1:1:N*1j].astype(np.float32)
    n1,n2,n3,n4=[noise(N,b,1800+i*13+j,l) for j,(b,l) in enumerate([(2,1),(1.5,3),(1.1,6),(1.8,2)])];th=np.arctan2(y-.10,x);r=np.hypot(x,y-.10)
    # しずく形に垂れた実。上はすぼまって根につながり、皮はゆがんでいる
    lump=.06*np.sin(3*th+i)+.045*np.sin(5*th+i*2.1);R0=(.60+.10*np.sin(th))*(1-.26*np.exp(-((th+np.pi/2)/.5)**2))+lump+n1*.018
    neck=np.exp(-(x-.03*np.sin(y*9+i))**2/(2*(.055+.05*sm(-y,.35,.9))**2))*(y<-.2);sd=np.maximum((R0-r)/.05,(neck-.55)*6);A=np.clip(sd+.5,0,1);rho=np.clip(r/R0,0,1);H=np.sqrt(1-rho**2*.97)+n2*.05+n3*.03
    gx,gy=(v*k0 for v in np.gradient(cv2.GaussianBlur(H.astype(np.float32),(0,0),1.6*k0))[::-1]);L=np.clip(.42-gx*13-gy*11,0,1.6);wet=np.clip(-gx*20-gy*24-.95,0,1)**2
    mold=sm(n4+n2*.5,.1,1.5);bru=sm(-n4+n1*.5,.4,1.8);skin=np.array([.170,.066,.056])*(1-mold)[...,None]+np.array([.205,.185,.085])*mold[...,None];skin=skin*(1-bru)[...,None]+np.array([.125,.040,.085])*bru[...,None]
    im=skin*(L*(1+.35*n3))[...,None].clip(0,4)+np.array([.75,.66,.48])*(wet*.38)[...,None]
    vein=np.exp(-np.abs(warp(noise(N,1.5,1890+i,3),n1*14*k0,n2*14*k0))*16);im+=np.array([.30,.09,.05])*(vein*.45*(rho<1))[...,None]
    # 皮の破れ目：中に、濁った宇宙と、住む者たちの灯
    q=np.exp(-(((x-.10*np.cos(i*2.4))/(.40*wide))**2+((y-.16-.07*np.sin(i*1.7))/(.37*wide))**2)**1.5)+n2*(.07 if husk else .17)+n1*.07;hole=sm(q,.44,.54)*(rho<.93);lip=np.exp(-((q-.43)/.05)**2)*(rho<.97)
    murk=[((.10,.08,.02),(.42,.30,.07),(.62,.50,.16)),((.05,.08,.03),(.24,.32,.08),(.50,.55,.20)),((.10,.03,.02),(.46,.14,.05),(.72,.34,.12)),((.07,.04,.08),(.30,.13,.22),(.55,.32,.26))][i%4]
    ins,_=nebula(N,1900+i*17,murk,.75,1.15);ins=stars(ins+np.array(murk[0])*.25,130,1950+i,[(1,.75,.4),(.9,.9,.6)],0,None,2.6);RG=np.random.default_rng(1970+i)
    for _ in range(26):                                                                                                     # 棲み処の灯
        px,py=RG.normal(.10*np.cos(i*2.4),.17),RG.normal(.30,.07);ins+=np.array([1,.55,.18])*(np.exp(-((x-px)**2+(y-py)**2)/(2*RG.uniform(.006,.013)**2))*RG.uniform(.5,1.3))[...,None]
    ins*=(.35+.9*sm(q,.45,.8))[...,None];im=im*(1-hole)[...,None]+(0 if husk else 1)*ins*hole[...,None]+np.array([.46,.27,.17])*(lip*.5*L)[...,None]
    if husk:A=A*(1-hole)
    myc=np.exp(-np.abs(warp(noise(N,1.35,1990+i,4),n1*10*k0,n4*10*k0))*22)*sm(n1-y*1.4,.0,1.5);im+=np.array([.62,.60,.50])*(myc*.34*(1-hole))[...,None]                       # 白い菌糸
    for k in range(3):                                                                                                      # 垂れる膿
        px=.3*np.cos(i+k*2.1);l=.10+.12*((i*3+k*5)%4)/3;y0=.10+.60+.06*k-.10*abs(px)*2;dr=np.exp(-((x-px)/(.012+.012*sm(y,y0,y0+l)))**2)*(y>y0-.14)*(1-sm(y,y0+l*.8,y0+l))*(1 if k0==1 else sm(y,y0-.14,y0+.02));A=np.maximum(A,dr*.85);im=im*(1-dr)[...,None]+np.array([.34,.27,.08])*dr[...,None]
    return np.dstack([1-np.exp(-np.clip(im,0,None)*1.5),A*(1-sm(np.maximum(abs(x),abs(y)),.95,1))])
def bark(i,RW,RH):
    """腐った根の肌（横に長い帯。左が付け根、右が先。上下の端は毛羽立って透ける）"""
    k0=RH/128
    f=lambda b,j,l=1:cv2.resize(noise(512,b,2100+i*20+j,l),(RW,512),interpolation=3)[180:180+RH]     # 根の向きに沿って伸びた筋
    g=lambda b,j,l=1:np.tile(noise(512,b,2110+i*20+j,l),(1,RW//512+1))[60:60+RH,:RW]
    y=np.linspace(-1,1,RH,dtype=np.float32)[:,None]*np.ones((1,RW),np.float32);a,b,c,d=f(1.5,0,2),f(1.1,1,5),g(1.7,2,2),g(1.2,3,5)
    e=.66+.07*f(1.6,4,3)[RH//2][None,:]+.05*c;body=np.clip((e-abs(y))/.035+.5,0,1);h=np.sqrt(np.clip(1-(y/e)**2,0,1))
    fib=np.exp(-np.abs(f(1.5,5,4)+.4*c)*5);lum=np.clip(.22+.75*h*(.55-.45*y)+.22*b-.32*fib+.12*d,.03,1.3)
    im=np.array([.118,.044,.038])*lum[...,None]
    peel=sm(f(1.9,6,2)+.35*b,.75,1.05)*(abs(y)<e*.9);edge=np.exp(-((f(1.9,6,2)+.35*b-.75)/.10)**2);core=np.array([.36,.125,.092])*(.35+.55*h+.2*b)[...,None]          # 皮がむけて、芯がのぞく
    im=im*(1-peel*.75)[...,None]+core*(peel*.75)[...,None];im*=(1-.65*edge)[...,None]
    mo=sm(g(2,7,2)+.3*d,.7,1.6);im=im*(1-mo*.7)[...,None]+np.array([.135,.125,.058])*(lum*mo*.9)[...,None]
    bl=sm(g(2,8,2)+.3*d,.6,1.4);im=im*(1-bl*.75)[...,None]+np.array([.030,.012,.018])*(bl*.75)[...,None]
    wet=np.exp(-((y+.30+.10*a)/.07)**2)*sm(c+.4*b,.2,1.5);im+=np.array([.60,.40,.34])*(wet*.62)[...,None]
    A=body.copy();R=np.random.default_rng(2150+i);H=np.zeros((RH,RW),np.float32)
    for _ in range(int(150*RW*128/1536/RH)):                                                                                                  # ひげ根
        x0=R.uniform(0,RW);s=R.choice([-1,1]);px,py=x0,RH/2+s*RH*.29;v=R.uniform(.3,1.4)
        for k in range(R.integers(5,16)):
            nx,ny=px+(v*2.4+R.normal(0,.8))*k0,py+s*R.uniform(.6,2.4)*k0;cv2.line(H,(int(px*8),int(py*8)),(int(nx*8),int(ny*8)),float(R.uniform(.5,1)),max(1,int(k0)),cv2.LINE_AA,3);px,py=nx,ny
    hh=H*(1-body);im=im*body[...,None]+np.array([.13,.06,.05])*hh[...,None];A=np.maximum(A,hh*.85)
    return np.dstack([1-np.exp(-np.clip(im/np.maximum(A,.02)[...,None],0,None)*1.7),A])
def png(path,a,q):cv2.imwrite(path,(np.clip(a,0,1)[...,[2,1,0,3]]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
