"""世界地図の結晶の中の宇宙を作る（Claude が計算で描く絵）
   python3 tools/map/cosmos.py
   cosmos-fronz / misseo / eden … 遠くの星雲と星（左右上下がつながる）
   galaxy-fronz … 四つの腕の銀河（四つの大河の色）　galaxy-misseo … すれ違い、尾を引く二つの銀河
   cosmos-other … その他の世界の、十二通りの小さな宇宙（4×3。色は十二使徒の色相の順）"""
from rot import *
def far(name,n,seed,cols,base,tint,dust=.8,cnt=5200,glow=1.0):
    im,d=nebula(n,seed,cols,dust,glow);im=im+np.array(base);im=stars(im,cnt,seed+30,tint,16,.25+.75*d);return save('cosmos-'+name,im)
def spiral(n,arms,cols,seed,pitch=.34,bulge=(1,.86,.64),size=.86,turn=0,knots=True,width=.42):
    """円盤を真上から見た銀河：対数らせんの腕、腕の内側の塵、赤い星の生まれる所、青い星の群れ"""
    y,x=np.mgrid[-1:1:n*1j,-1:1:n*1j].astype(np.float32);x/=size;y/=size;r=np.hypot(x,y)+1e-4;th=np.arctan2(y,x);k=n/1024
    n1=noise(n,1.7,seed);n2=noise(n,1.25,seed+1,3);n3=noise(n,.9,seed+2,8)
    ph=(th-np.log(r/.08)/pitch-turn+n1*.22+n2*.06)/(2*np.pi)*arms;fr=ph-np.floor(ph);dist=np.minimum(fr,1-fr);idx=np.floor(ph+.5).astype(int)%arms
    ww=width*(.55+.45*r);arm=.72*np.exp(-(dist/ww*2.1)**2)+.5*np.exp(-(dist/ww*1.05)**2);fall=np.exp(-r*2.5)*sm(r,.04,.2)*(1-sm(r,.8,1));C=np.array(cols,np.float32)[idx%len(cols)]
    tex=np.clip(.62+.34*n2+.2*n3,0,2);im=C*(arm*tex*fall*3.6)[...,None]+np.array([.55,.6,.75])*(fall*.75*np.clip(.8+.3*n2,0,2))[...,None]
    s=np.where(fr<.5,fr,fr-1);lane=np.exp(-((s-.13)/.055)**2)*sm(n2+n1*.4,-1.0,.7)*sm(r,.08,.2);im*=(1-.8*lane)[...,None]
    im+=np.array(bulge)*(1.9*np.exp(-(r/.075)**1.15)+.5*np.exp(-r/.16)*(1-sm(r,.5,.9)))[...,None]
    R=np.random.default_rng(seed+5)
    for _ in range(int((900 if knots else 250)*k)):
        rr=.12+.75*R.random()**.8;a=R.integers(arms);t=np.log(rr/.08)/pitch+turn+(a+R.normal(0,.09))*2*np.pi/arms;px,py=((np.cos(t)*rr*size+1)*n/2,(np.sin(t)*rr*size+1)*n/2);hot=R.random()<.24;c=np.array([1,.42,.5]) if hot else .45*np.array(cols[a%len(cols)])+.55
        s=R.uniform(.7,2.6 if hot else 1.5)*k+.4;q=int(s*4)+1;X,Y=int(px),int(py)
        if min(X,Y)<q or max(X,Y)>=n-q:continue
        yy,xx=np.mgrid[Y-q:Y+q+1,X-q:X+q+1];im[yy,xx]+=(np.exp(-((xx-px)**2+(yy-py)**2)/(2*s*s))*R.uniform(.25,.95)*np.exp(-rr*.9))[...,None]*c
    return im*(1-sm(np.hypot(x,y)*size,.9,1))[...,None]
def place(big,small,cx,cy,sc,rot,sq=1.0):
    n=big.shape[0];m=small.shape[0];A=cv2.getRotationMatrix2D((0,0),0,1).astype(np.float64);a=np.deg2rad(rot);S=sc*n/m;M=np.array([[np.cos(a)*S,-np.sin(a)*S*sq],[np.sin(a)*S,np.cos(a)*S*sq]]);c=np.array([m/2,m/2]);t=np.array([cx*n,cy*n])-M@c;return big+cv2.warpAffine(small.astype(np.float32),np.hstack([M,t[:,None]]),(n,n),flags=cv2.INTER_AREA if S<1 else cv2.INTER_LINEAR)
def tail(im,pts,col,w0,w1,seed,gain):
    """潮の尾：引きはがされた星の帯"""
    n=im.shape[0];P=np.array(pts,float);T=np.linspace(0,1,420);m=len(P)-1;b=np.array([[__import__('math').comb(m,i)*(1-t)**(m-i)*t**i for i in range(m+1)] for t in T])@P;L=np.zeros((n,n),np.float32)
    for t,(x,y) in zip(T,b):
        w=(w0+(w1-w0)*t)*n;L=np.maximum(L,0);q=int(w*3)+1;X,Y=int(x*n),int(y*n);x0,x1,y0,y1=max(0,X-q),min(n,X+q+1),max(0,Y-q),min(n,Y+q+1)
        if x1<=x0 or y1<=y0:continue
        yy,xx=np.mgrid[y0:y1,x0:x1];L[y0:y1,x0:x1]=np.maximum(L[y0:y1,x0:x1],np.exp(-((xx-x*n)**2+(yy-y*n)**2)/(2*w*w))*(1-t)**.7)
    return im+np.array(col)*(L*np.clip(.6+.38*noise(n,1.2,seed,3)+.2*noise(n,.8,seed+1,8),0,2)*gain)[...,None]
# ---- 遠くの宇宙 ----
far('fronz',1024,101,[(.02,.10,.26),(.02,.34,.40),(.05,.62,.46),(.30,.80,.50),(.08,.36,.62)],(.004,.014,.020),[(.7,1,.9),(1,.9,.7),(.7,.85,1)],glow=.8)
far('misseo',1024,202,[(.10,.06,.36),(.36,.12,.62),(.78,.22,.62),(.30,.20,.76),(.95,.46,.52)],(.012,.005,.024),[(1,.8,.95),(.8,.8,1),(1,.9,.75)],glow=.72)
im,_=nebula(1024,303,[(.05,.05,.055),(.36,.36,.38),(.75,.75,.75),(.2,.2,.21),(.55,.55,.56)],.95,.8);g=im.mean(2,keepdims=True);im=np.repeat(g,3,2);save('cosmos-eden',stars(im+.004,4200,333,[(1,1,1)],14))
# ---- 銀河 ----
RIV=[(.36,.55,1.0),(.25,.95,.72),(1.0,.76,.32),(.72,.46,1.0)]
save('galaxy-fronz',spiral(1024,4,RIV,7,.40,size=.94,width=.36),88)
A=spiral(640,2,[(.62,.50,1.0),(.95,.46,.86)],21,.42,(1,.80,.70),.95,.6);B=spiral(640,2,[(.95,.52,.66),(.52,.60,1.0)],22,.36,(1,.86,.62),.95,2.2)[:,::-1]
G=np.zeros((1024,1024,3),np.float32)
G=tail(G,[(.32,.43),(.16,.22),(.36,.04),(.80,.07),(.93,.22)],(.66,.50,1.0),.030,.012,40,.95);G=tail(G,[(.70,.59),(.90,.74),(.70,.97),(.24,.95),(.06,.80)],(1.0,.50,.72),.028,.011,42,.95);G=tail(G,[(.38,.46),(.5,.42),(.52,.60),(.63,.56)],(.95,.66,.86),.022,.02,44,.55)
G=place(G,A*1.25,.33,.44,.60,-20,.9);G=place(G,B*1.35,.69,.585,.50,35,.85);save('galaxy-misseo',G,88)
# ---- その他の世界：十二通り ----
N=256;hue=lambda g,s=.55,v=1.0:colorsys.hsv_to_rgb((g%12)/12,s,v);atlas=np.zeros((N*3,N*4,3),np.float32)
Y,X=np.mgrid[-1:1:N*1j,-1:1:N*1j].astype(np.float32);RR=np.hypot(X,Y);TH=np.arctan2(Y,X)
def back(g,gl=.55):
    im,d=nebula(N,900+g*31,[tuple(.16*c for c in hue(g,.8)),tuple(.5*c for c in hue(g,.7)),tuple(.8*c for c in hue(g+1,.55)),tuple(.4*c for c in hue(g-1,.7))],.7,gl);return stars(im+.006,300,950+g,[hue(g,.3),(1,1,1)],3)
def cell(g):
    im=back(g);n2=noise(N,1.3,700+g,2);a,b,w=np.array(hue(g)),np.array(hue(g+1,.5)),np.array([1,.94,.85])
    disc=lambda arms,p,sz,sq,rot,wd=.42:place(im,spiral(384,arms,[hue(g,.5),hue(g+1,.45)],60+g,p,size=.95,width=wd),.5,.5,sz,rot,sq)
    if g==0: s=np.exp(-((RR-.42-n2*.035)/.05)**2);fil=np.exp(-np.abs(noise(N,1.2,71,2))*5);im=im+(a*(s*.9)[...,None])+(b*(fil*(RR<.46)*.75*sm(RR,0,.4))[...,None])+w*(np.exp(-(RR/.035)**2)*1.6)[...,None]              # 超新星の殻
    if g==1: im=disc(2,.36,.95,.8,20)                                                                                       # 渦
    if g==2: im=im+w*(np.exp(-(RR/.13)**1.3)*1.7)[...,None]+a*(np.exp(-((RR-.55)/.085)**2)*np.clip(.8+.4*n2,0,2)*1.3)[...,None]      # 輪の銀河
    if g==3:                                                                                                               # 球状星団
        r=np.random.default_rng(73);im=im+a*(np.exp(-RR/.22)*.7)[...,None]
        for _ in range(900):
            d=r.exponential(.2);t=r.uniform(0,6.283);x,y=int((d*np.cos(t)+1)*N/2),int((d*np.sin(t)+1)*N/2)
            if 1<x<N-2 and 1<y<N-2:im[y,x]+=w*r.uniform(.3,1.2)
    if g==4: q=1+.12*np.cos(2*TH);im=im+np.array(hue(6,.6))*(np.exp(-(RR/q/.26)**2)*.8)[...,None]+a*(np.exp(-((RR/q-.40-n2*.012)/.075)**2)*1.15)[...,None]+np.array(hue(1,.6))*(np.exp(-((RR/q-.52)/.06)**2)*np.clip(.7+.5*n2,0,2)*.6)[...,None]+w*(np.exp(-(RR/.028)**2)*2)[...,None]   # 惑星状星雲
    if g==5:                                                                                                               # 真横から見た銀河と塵の帯
        u,v=X*np.cos(.5)+Y*np.sin(.5),-X*np.sin(.5)+Y*np.cos(.5);im=im+w*(np.exp(-(np.hypot(u,v*1.7)/.17)**1.2)*1.6)[...,None]+a*(np.exp(-(np.abs(u)/.55)**2.2-(v/.07)**2)*1.5)[...,None];im=im*(1-.88*np.exp(-((v-.012)/.02)**2-(u/.62)**4))[...,None]
    if g==6: im=place(place(im,spiral(320,2,[hue(6,.4),hue(7,.5)],81,.4),.36,.42,.62,0,.7),spiral(320,2,[hue(5,.5),hue(6,.4)],82,.36)[:,::-1],.68,.62,.46,40,.8)                                       # すれ違う銀河
    if g==7:                                                                                                               # 若い星の群れと青い靄
        r=np.random.default_rng(77)
        for _ in range(8):
            x,y=r.uniform(-.55,.55,2);d=np.hypot(X-x,Y-y);im=im+a*(np.exp(-d/.13)*.75*np.clip(.8+.4*n2,0,2))[...,None]+(np.exp(-(d/.022)**2)*2+.6*np.exp(-np.abs(X-x)/.05-np.abs(Y-y)*70)+.6*np.exp(-np.abs(Y-y)/.05-np.abs(X-x)*70))[...,None]
    if g==8: im=disc(4,.42,.95,.62,-30,.34)
    if g==9: im,_=nebula(N,979,[hue(9,.8,.5),hue(9,.6),hue(10,.5),hue(8,.6)],.1,1.5);im=stars(im,200,99,[(1,1,1)],4);h=sm(X*.8+.25+.5*Y+n2*.11-.5*np.exp(-((X-.08)/.2)**2-((Y+.1)/.3)**2),-.02,.10);im=im*(1-.94*h)[...,None]   # 暗黒星雲
    if g==10:                                                                                                              # 二つの噴流
        u,v=X*np.cos(1.1)+Y*np.sin(1.1),-X*np.sin(1.1)+Y*np.cos(1.1);im=im+w*(np.exp(-(RR/.1)**1.2)*1.9)[...,None]+a*(np.exp(-(v/(.02+.12*np.abs(u)))**2)*np.exp(-np.abs(u)*1.9)*1.2)[...,None]+b*(np.exp(-(np.hypot(np.abs(u)-.66,v)/.17)**2)*np.clip(.6+.5*n2,0,2)*.7)[...,None]
    if g==11: bar=np.exp(-((X*np.cos(.4)+Y*np.sin(.4))/.26)**4-((-X*np.sin(.4)+Y*np.cos(.4))/.045)**2);im=place(im,spiral(384,2,[hue(11,.5),hue(0,.45)],91,.26,size=.95),.5,.5,.95,0,.85)+w*(bar*.9)[...,None]     # 棒渦巻
    return im
for g in range(12): atlas[g//4*N:g//4*N+N,g%4*N:g%4*N+N]=cell(g)
save('cosmos-other',atlas,88)
def clear(name,im,q):                                      # 光だけを残して、黒は透明に（重ねても後ろの空を隠さない）
    if name=='deep':im=cv2.resize(im.astype(np.float32),(960,320),interpolation=cv2.INTER_AREA)                        # ぼけた光なので小さくてよい
    v=1-np.exp(-np.clip(im,0,None)*1.7);a=v.max(2,keepdims=True);v=v/np.maximum(a,1/255)
    cv2.imwrite(O+name+'.webp',(np.dstack([v[...,::-1],a]).clip(0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
# ---- 魂界：宇宙ではなく、水に溶けた光のような魂の内側 ----
S=256;y,x=np.mgrid[-1:1:S*1j,-1:1:S*1j].astype(np.float32);rr=np.hypot(x,y);th=np.arctan2(y,x);soul=np.zeros((S,S*3,3),np.float32)
for i in range(3):
    a,b,c=noise(S,1.9,1500+i*9),noise(S,1.9,1501+i*9),noise(S,1.8,1502+i*9);k=warp(noise(S,2.4,1503+i*9,2),a*20+np.sin(th+rr*5)*16,b*20-np.cos(th+rr*5)*16);edge=1-sm(rr+c*.07,.34,.93)
    veil=np.exp(-np.abs(k)*4.2)*.8+np.exp(-np.abs(k-.9)*6)*.45;im=np.array([.16,.50,.52])*(edge*.55)[...,None]+np.array([.50,.95,.90])*(veil*edge*.85)[...,None]+np.array([.95,1,.97])*(np.exp(-(rr/.15)**2)*.34+veil**5*edge*.55)[...,None]
    R=np.random.default_rng(1510+i)
    for _ in range(46):
        t,d=R.uniform(0,6.283),.72*R.random()**.7;px,py=(1+np.cos(t)*d)*S/2,(1+np.sin(t)*d)*S/2;q=np.exp(-((x*S/2+S/2-px)**2+(y*S/2+S/2-py)**2)/(2*R.uniform(.8,2.1)**2));im+=np.array([1,.97,.84])*(q*R.uniform(.4,1.2)*(1-d*.7))[...,None]
    soul[:,i*S:i*S+S]=im*(1-sm(rr,.86,1))[...,None]
clear('souls',soul,88)
# ---- 龍の世界の外：暗い無限。銀河の連なる網と、ごく遠い銀河 ----
D=640;y,x=np.mgrid[-1:1:D*1j,-1:1:D*1j].astype(np.float32);rr=np.hypot(x,y);deep=np.zeros((D,D*3,3),np.float32)
for i,(c1,c2) in enumerate([((.16,.20,.42),(.50,.46,.60)),((.10,.24,.30),(.42,.52,.56)),((.28,.15,.28),(.62,.48,.46))]):
    a,b=noise(D,2,1600+i*9),noise(D,2,1601+i*9);w1=warp(noise(D,2.7,1602+i*9,2),a*34,b*34);w2=warp(noise(D,2.6,1603+i*9,3),b*26,a*26);fine=noise(D,1.1,1604+i*9,6);big=sm(noise(D,2.2,1605+i*9),-1.2,1.4)
    web=np.exp(-(w1*2.6)**2)*.62+np.exp(-(w2*3.2)**2)*.34;node=np.exp(-(w1*3)**2-(w2*3)**2);im=np.array(c1)*((web*.85+.26*big)*np.clip(.7+.35*fine,0,2)*(.35+big))[...,None]+np.array(c2)*(node**2*1.0)[...,None]
    deep[:,i*D:i*D+D]=im*(1-sm(rr,.45,.98))[...,None]
clear('deep',deep,84)
F=96;gal=np.zeros((F,F*8,3),np.float32)
for i in range(8):
    z=np.zeros((F,F,3),np.float32);h1,h2=[((.8,.86,1),(.6,.72,1)),((1,.82,.62),(.9,.7,.6)),((.75,.95,1),(.6,.8,.95)),((1,.78,.86),(.8,.7,1))][i%4]
    gal[:,i*F:i*F+F]=place(z,spiral(256,[2,2,3,2,4,2,2,3][i],[h1,h2],1700+i,[.34,.45,.4,.28,.42,.5,.36,.3][i],size=.95,knots=False,width=.5),.5,.5,.98,i*47,[1,.35,.7,.16,.85,.5,.25,.6][i])*1.2
clear('galaxies',gal,90)
# ---- 刹那の奈落：腐った世界と、根の肌（描き方は rot.py） ----
png(O+'rotten.webp',np.vstack([np.hstack([rotten(r*4+c,288) for c in range(4)]) for r in range(2)]),86)
png(O+'roots.webp',np.vstack([bark(i,1536,128) for i in range(3)]),84)
