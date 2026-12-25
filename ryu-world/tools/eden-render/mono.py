import scenes,comp,math,sys
comp.birds=lambda img,*a,**k:img      # 鳥はページの上で動かす
from scenes import *
def save1(n,x,q=84): 
    v=np.clip(grain(np.clip(x,0,1),3)*255,0,255).astype(np.uint8);cv2.imwrite(f'out/{n}.webp',v,[cv2.IMWRITE_WEBP_QUALITY,q]);cv2.imwrite(f'out/{n}.png',cv2.resize(v,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
def lines(W,H,draw,k=2):
    m=np.zeros((H*k,W*k),np.uint8);draw(m,k);return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
# 第二層：作者の描いた知恵の樹と生命の樹。同じ水の上に立ち、×の形の流れが四方へのびる
EDEN='/home/claude/src/ryu-world/assets/eden/places/'
SPH=dict(life=[(55.54,91.87),(85.12,83.46),(37.39,77.8),(39.59,59.34),(47.1,43.35),(15.51,38.34),(58.82,26.89),(51.81,9.71)],knowledge=[(44.48,91.7),(15.16,83.69),(62.26,77.94),(59.23,59.96),(52.8,43.61),(84.39,38.9),(40.42,27.26),(48.73,9.55)])
def two(name,W,H,fov,cy,th,q,orb,gap,sink):
    hz=int(H*cy);f=.5*W/math.tan(math.radians(fov)/2);X0=W/2;Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    tw=int(th*859/1500);art=np.zeros((H,W),np.float32);al=art.copy();bw=art.copy();bk=art.copy()
    for n,s in(('knowledge',-1),('life',1)):
        t=cv2.resize(cv2.imread(EDEN+f'tree-{n}.webp',-1),(tw,th),interpolation=cv2.INTER_AREA).astype(np.float32)/255
        x0=int(X0-gap/2-tw if s<0 else X0+gap/2);y0=hz-th+sink;t[max(0,hz-y0):]=0;c_=max(0,-y0);t=t[c_:];y0=max(0,y0);TH=t.shape[0];a=t[...,3];g=t[...,:3].mean(2);art[y0:y0+TH,x0:x0+tw]=art[y0:y0+TH,x0:x0+tw]*(1-a)+g*a;al[y0:y0+TH,x0:x0+tw]=np.maximum(al[y0:y0+TH,x0:x0+tw],a)
        for px,py in SPH[n]: cv2.circle(bw if n=='knowledge' else bk,(int(x0+px/100*tw),int(hz-th+sink+py/100*th)),int(tw*.061),1.,-1,cv2.LINE_AA)
    VH=13.;dist=120;gz=np.where(Y>hz,VH*f/np.maximum(Y-hz,.5),1e6);gx=(X-X0)*gz/f;gy=(gz-dist)*1.25;c=.7071
    n=(fbm(W,H,150*q,20*q,6)-.48)*3.2;s=np.hypot(gx,gy);wd=1.7+.010*s
    fl=np.maximum(np.exp(-(((gx+gy)*c+n)/wd)**4),np.exp(-(((gx-gy)*c+n)/wd)**4))*(Y>hz)*np.clip((Y-hz)/(40*q),0,1)**1.5;fl*=.55+.75*fbm(W,H,90*q,7*q,7)
    oy=orb*H;RR=.056*1600*q
    pos=[(i,RR*(.16+.105*i),(.7,2.6,4.4,5.6,1.7,3.5,.1,2.2,4.9)[i],(2.2,3,3.2,2.6,6,5.4,4.2,4,2)[i]) for i in range(9)]
    def orbs(m,k):
        for i,r_,t,z in pos: cv2.ellipse(m,(int(X0*k),int(oy*k)),(int(r_*k),int(r_*.30*k)),-9,0,360,120,max(1,int(q*k*.7)),cv2.LINE_AA)
    def balls(m,k):
        cv2.circle(m,(int(X0*k),int(oy*k)),int(9*q*k),255,-1,cv2.LINE_AA)
        for i,r_,t,z in pos:
            a,b=r_*math.cos(t),r_*.30*math.sin(t);g=math.radians(-9);cv2.circle(m,(int((X0+a*math.cos(g)-b*math.sin(g))*k),int((oy+a*math.sin(g)+b*math.cos(g))*k)),max(2,int(z*q*k*.95)),255,-1,cv2.LINE_AA)
    O=lines(W,H,orbs);Bl=lines(W,H,balls);mk=np.clip(O*.6+Bl,0,1)*0;Bl=Bl*0      # 熾天使の天体も、ページの上で巡らせる
    G=blur(Bl,18*q)*1.6+blur(Bl,60*q)*1.4
    z=np.zeros((H,W),np.float32);keep=comp.run;cyy=hz-int(th*.55)
    try:
        comp.run=lambda *a,**k:(z.copy(),z.copy(),z.copy(),z.copy())
        D=comp.scene('dark',W=W,H=H,cam=(fov,0,-dist,2.6,cy),q=q,cyy=cyy);L=comp.scene('light',W=W,H=H,cam=(fov,0,-dist,2.6,cy),q=q,cyy=cyy)
    finally: comp.run=keep
    n1=fbm(W,H,220*q,9*q,5)-.5;d=np.maximum(Y-hz,0)
    ref=lambda M:np.where((Y>hz)&(hz-d*2.3>4),cv2.remap(M.astype(np.float32),X+n1*46*q*np.minimum(1,d/(60*q)),np.clip(np.abs(hz-d*2.3+n1*20*q*np.minimum(1,d/(60*q))),0,hz-1),cv2.INTER_LINEAR),0)
    gw=blur(bw,26*q)*.9+blur(bw,80*q)*.8;gb=blur(bk,30*q)*.7+blur(bk,90*q)*.6;ga=blur(al*(art**1.5),40*q)*.22+blur(al,110*q)*.10
    bw[hz:]=0;bk[hz:]=0;gw[hz:]=0;gb[hz:]=0
    # 根もとを隠す、ふつうの大きさの森と、低い岸。樹がどれほど大きいかの目安になる
    RR_=np.random.RandomState(17);cen=[X0-gap/2-tw*.725,X0+gap/2+tw*.725]
    def forest(m,k):
        for lay,(hh,dn_,sp) in enumerate(((13,900,.0),(20,700,1.),(30,420,.8))):
            for i in range(dn_):
                c_=cen[i&1]
                if lay==0: x=RR_.rand()*W;dns=1
                else:
                    x=c_+RR_.randn()*tw*(.42 if lay==1 else .30);dns=1
                sc=q*hh*(.55+.65*RR_.rand())*(1+(.55*math.exp(-((x-c_)/(tw*.22))**2) if lay else 0));y=hz+RR_.rand()*(1+lay)*1.4*q
                if RR_.rand()<.62:      # 針葉樹
                    w=sc*.20
                    for u in range(3): cv2.fillPoly(m,[np.array([[(x-w*(1.1-.28*u))*k,(y-sc*(.10+.27*u))*k],[(x+w*(1.1-.28*u))*k,(y-sc*(.10+.27*u))*k],[x*k,(y-sc*(.52+.24*u))*k]],np.int32)],255,cv2.LINE_AA)
                else:                   # 丸い樹
                    cv2.ellipse(m,(int(x*k),int((y-sc*.52)*k)),(int(sc*.30*k),int(sc*.27*k)),0,0,360,255,-1,cv2.LINE_AA)
                    cv2.line(m,(int(x*k),int(y*k)),(int(x*k),int((y-sc*.4)*k)),255,max(1,int(k*q*.7)),cv2.LINE_AA)
    F=lines(W,H,forest,3);bump=sum(np.exp(-((X[0]-c_)/(tw*.55))**2) for c_ in cen)
    bank=np.clip((Y-(hz-(2+9*bump+5*(fbm(W,4,60*q,4,3)[1]-.5))*q))/1.5,0,1)*(Y<=hz+1);F=np.clip(np.maximum(F,bank),0,1)
    near_=np.clip(F,0,1)
    # 霧：根もとに厚く、幹の途中に帯のように
    hN=lambda s_,a_,b_:np.clip(fbm(W,H,a_*q,b_*q,s_)*1.9-.55,0,1)
    fog=np.exp(-np.maximum(hz-Y,0)/(34*q))*(.45+.75*hN(41,300,30))*(Y<=hz)+.95*np.exp(-((Y-(hz-th*.30))/(36*q))**2)*hN(42,420,34)+.80*np.exp(-((Y-(hz-th*.60))/(28*q))**2)*hN(43,360,26)
    fog=np.clip(fog,0,.96)
    air=np.clip(.10+.20*(hz-Y)/th,0,.32)      # 上へ行くほど、空気に霞む
    rip=0
    up=D+gw*.55+ga+G*.5+mk*.9;up=up*(1-al)+((art*.97+.02)*(1-air)+up*air)*al;up=up*(1-fog*.75)+fog*(.20+.55*np.clip(ga*1.6+gw*.5,0,.6));up=up*(1-near_)+near_*(.030+.10*fog);D=np.where(Y>hz,D+ref(up*np.maximum(np.maximum(al,fog*.8),np.clip(gw+G,0,1)))*.60+fl*.62+blur(fl.astype(np.float32),14*q)*.22+rip*.16,up)
    up=L*(1-gb*.35)*(1-mk*.9);up=up*(1-al)+(art*(1-air)+up*air)*al;up=up*(1-fog*.8)+fog*.93*.8;up=up*(1-near_)+near_*(.13+.42*fog);rl=ref(np.maximum(al*(1-fog*.7),near_*.85));L=np.where(Y>hz,L*(1-rl*.80)+ref(np.where(near_>.4,.16,art*al*(1-fog*.7)))*.80-fl*.72-rip*.16,up)
    save1(name+'-dark',np.clip(D,0,1));save1(name+'-light',np.clip(L,0,1))
if __name__=='__main__':
    two('two-wide',2000,1250,58,.735,960,1.25,.17,250,108);two('two-tall',1080,2160,40,.57,800,1.0,.135,96,86)
    r=lambda n,h:(lambda i:cv2.resize(i,(int(i.shape[1]*h/i.shape[0]),h),interpolation=cv2.INTER_AREA))(cv2.imread('out/'+n+'.webp'))
    cv2.imwrite('m.png',np.hstack([r(f'two-{s}-{t}',800) for s in('wide','tall') for t in('dark','light')]))
