"""サタン「玉座に伏す獣」：ニ短調。壮大にしない。暗がりで低くうなる獣。ただし濁らせない：うなりは曲の音（レ）に合わせて要所だけ、旋律はチェロ、足どりはハバネラの低音。使い方：python3 satan.py 出力.wav"""
import sys,json;from smp import *
BPM=84;Q=60/BPM;BAR=4*Q
cb=Inst(C+'Strings/Solo Contrabass/SusNV/*_v3_*',off=24,early=.06,rel=.3);cbt=Inst(C+'Strings/Solo Contrabass/Trem/*',off=24,early=.04,rel=.25,pan=.08);cbp=Inst(C+'Strings/Solo Contrabass/Pizz/*_v*',off=24,kind='stc',early=.01)
btr=Inst(S+'Basses/*trm*',early=.04,rel=.3,pan=.15);ctr=Inst(S+'Celli/*trm*',early=.04,rel=.3,pan=-.12);bas=Inst(S+'Basses/*stc*',kind='stc',early=.01,pan=.15);cel=Inst(S+'Celli/*stc*',kind='stc',early=.01,pan=-.15);col=Inst(S+'Basses/*col*',kind='stc',early=.01,pan=-.2)
cbn=Inst(S+'Contrabassoon/*',early=.03,rel=.2,pan=.06);bcl=Inst(S+'Bass Clarinet/*',early=.03,rel=.25,pan=-.06);btb=Inst(S+'Bass Trombone/*',early=.04,rel=.25);tbs=Inst(S+'Trombones/*-stc-*',kind='stc',early=.012);men=Inst(S+'Chorus/*-male-*',early=.1,rel=.6)
P1=C+'VSCO 1 Percussion/';D=glob.glob(V+'**/Didgeridoo',recursive=True)[0]+'/'
heart=one(sorted(glob.glob(P1+'drums/bass/bdrum_p_*.wav'))[0]);big=one(sorted(glob.glob(P1+'drums/bass/bdrum_ff_*.wav'))[0]);scr=[one(p,.4) for p in sorted(glob.glob(P1+'varMetal/Cymbals/susp/susp_FX_scrape_[123].wav'))]
NB=40;X=Mix(NB*BAR);T=lambda b,q=0:(b*4+q)*Q
def n(bus,I,m,b,q,l,v,**k):X.note(bus,I,m,T(b,q),l*Q,v,**k)
# うなり声：ディジュリドゥの低い声を、獣の大きさまで下げる（半分の速さ）。のどの震えで、ざらざらと強さが揺れる
SUS=[load(D+f'Didgeridoo1_{k}_Main.wav') for k in('Sus8','Phrase8','Sus2')];SUS=[d/np.sqrt((d**2).mean())*.1 for d in SUS];BARK=load(D+'Didgeridoo1_BarkDown2_Main.wav');BARK=BARK/np.abs(BARK).max()*.5
def bend(d,f0_,f1,n_,off,fall=0.):
    r=f1/f0_*2**(fall*np.linspace(0,1,n_)**2/12);x=off*SR+np.cumsum(r);x=np.minimum(x,len(d)-2);return np.stack([np.interp(x,np.arange(len(d)),d[:,c]) for c in(0,1)],1)
def growl(b,q,l,v,rise=.45,semi=0,fall=-1.,rough=1.,bite=0.):
    """b 小節 q 拍目から l 拍。rise＝ふくらむ所（0〜1）。のどの震えは毎秒25〜32回"""
    N=int(l*Q*SR);t=np.arange(N)/SR;u=t/t[-1];f=73.42*2**(semi/12);k=int(rng.integers(3))
    lo=bend(SUS[0],71.1,f/2,N,.8+rng.random(),fall);hi=bend(SUS[0],71.1,f,N,.5+rng.random()*3,fall)   # Phrase8 は音程がふらつくので使わない
    vib=26+4*np.sin(2*np.pi*.7*t+k)+2.5*u;ph=2*np.pi*np.cumsum(vib)/SR;jit=np.interp(t,np.arange(0,t[-1]+.1,.03),rng.normal(1,.16,len(np.arange(0,t[-1]+.1,.03))))
    am=1-.62*rough*(.5+.5*np.sin(ph))**1.6*jit;e=np.where(u<rise,(u/rise)**1.7,np.maximum(0,1-(u-rise)/(1-rise))**1.25)
    d=(lo*1.25+hi*.8)*(am*e)[:,None];d=np.tanh(d*(9+7*e[:,None]))*.12;d=filt(shelf(filt(d,'high',32),500,1+6*bite),'low',1500+2500*bite,1);X.put('growl',d,T(b,q),v)
def step(b,q,m,v):   # 爪先の一歩。はじく低音と、小さな太鼓
    n('pluck',cbp,m,b,q,1,1.0*v);n('pluck',cbp,m-12 if m-12>=28 else m,b,q,1,.8*v);X.put('drum',heart,T(b,q),.28*v)
def beat(b,v):X.put('drum',heart,T(b,0),.75*v);X.put('drum',heart,T(b,.62),.45*v)
sc=Inst(S+'Cello/cello-[a-g]*[0-9].*',early=.05,pan=-.05);vs=Inst(S+'Violas/*sus*',early=.05,pan=.12);cs=Inst(S+'Celli/*sus*wav',early=.05,pan=-.1);bs=Inst(S+'Basses/*sus*wav',early=.05,pan=.1);tbn=Inst(S+'Trombones/*-sus-*',early=.05,pan=.1);hrn=Inst([C+'Brass/F Horn/sus/*_v2_1.wav'],off=24,early=.05,pan=-.12);ha=Inst(S+'Harp/*',kind='stc',early=.01,pan=-.2)
# 八小節の旋律 [拍, 長さ, 音] と、小節ごとの和音 [低音, 声…]。強い拍は、かならず和音の音
A_=[(0,1.5,50),(1.5,.5,50),(2,2,57),(4,1.5,58),(5.5,.5,57),(6,2,56),(8,1.5,55),(9.5,.5,53),(10,1,52),(11,1,50),(12,3,49),(15,1,52),
    (16,1.5,50),(17.5,.5,50),(18,2,57),(20,1.5,58),(21.5,.5,60),(22,2,62),(24,1,61),(25,.5,58),(25.5,.5,57),(26,1,55),(27,1,52),(28,3.5,50)]
CA=[(38,57,62,65),(34,58,62,65),(43,58,62,67),(33,57,61,64),(38,57,62,65),(43,58,62,67),(33,55,61,64),(38,57,62,65)]
B_=[(0,3,57),(3,1,58),(4,3,60),(7,1,57),(8,3,58),(11,1,53),(12,2,52),(14,2,55),(16,3,53),(19,1,57),(20,2,58),(22,2,62),(24,1.5,61),(25.5,.5,62),(26,2,64),(28,2,61),(30,2,57)]
CB=[(38,57,62,65),(36,57,60,65),(34,58,62,65),(33,57,61,64),(38,57,62,65),(43,58,62,67),(33,57,61,64),(33,55,61,64)]
def tango(b,c,v,arco=0,h=0):   # ハバネラの足どり：一・二の裏・三・四
    R=c[0];f=R+7 if R<41 else R-5
    for q,m,a in((0,R,1.15),(1.5,R,.75),(2,f,.95),(3,R,.8)):
        n('pluck',cbp,m,b,q,1,.95*a*v)
        if arco:n('str',cel,m if m>=36 else m+12,b,q,.3,.62*a*v*arco);n('str',bas,m,b,q,.3,.62*a*v*arco)
    if h:
        for i,q in enumerate((.5,1,2.5,3.5)):n('harp',ha,c[1+i%3],b,q,1,.42*v*h)
def pad_(b,c,v,l=4):
    for m in c[1:]:n('str2',vs,m,b,0,l,.36*v)
    n('str2',cs,c[0] if c[0]>=36 else c[0]+12,b,0,l,.34*v);n('low',bs,c[0],b,0,l,.42*v)
def sing(b,P_,L,v=1.):
    for q,l,m in P_:
        for bus,I,x,a in L:n(bus,I,m+x,b,q,l*.99,a*v*(1.1 if q%4==0 else 1))
G_=dict(semi=0,fall=0.,rough=.55)
# 0〜3 いる：床が一度鳴って、うなり。足どりがはじまる
X.put('drum',big,T(0),.9);n('low',bs,38,0,0,7.8,.6);n('brass',tbs,38,0,0,.5,.45);growl(0,.1,6.5,.85,.12,**G_)
for b in(2,3):tango(b,CA[0],.8+.1*(b-2));X.put('drum',heart,T(b),.6)
# 4〜11 歩く：チェロ一本の旋律
for i,c in enumerate(CA):tango(4+i,c,.95);pad_(4+i,c,.42);X.put('drum',heart,T(4+i),.55)
sing(4,A_,[('solo',sc,0,1.05)])
# 12〜19 近づく：バスクラリネットが重なり、低い弦が弓で歩く
for i,c in enumerate(CA):tango(12+i,c,1.,.6,.7);pad_(12+i,c,.75);X.put('drum',heart,T(12+i),.65);i%2 and X.put('drum',heart,T(12+i,3),.4)
sing(12,A_,[('solo',sc,0,1.05),('wood',bcl,0,.55),('solo',cs,0,.35)]);growl(19,1.5,3.6,.5,.6,**G_)
# 20〜27 見下ろす：低音がレ・ド・シ♭・ラと一段ずつ降りていく上で、長い旋律
for i,c in enumerate(CB):
    tango(20+i,c,.95,.5,.9);pad_(20+i,c,1.);X.put('drum',heart,T(20+i),.6)
    for m in c[1:]:n('brass',hrn,m-12 if m>60 else m,20+i,0,4,.13+.02*i)
sing(20,B_,[('solo',sc,0,1.0),('solo',cs,0,.55),('solo',vs,12,.38)])
# 28〜29 とまる：心臓だけ。のどの奥で、うなりがふくらむ
X.put('drum',big,T(28),.6);n('low',bs,38,28,0,7.6,.4);beat(28,.8);beat(29,.9);growl(28,1.,7.,1.05,.9,semi=0,fall=0.,rough=.7,bite=.35)
# 30〜37 目の前：同じ旋律を、弱く吹いたトロンボーンとチェロ・コントラバスで。大声は出さない
for i,c in enumerate(CA):
    tango(30+i,c,1.1,1.,.8);pad_(30+i,c,1.);X.put('drum',heart,T(30+i),.8);X.put('drum',heart,T(30+i,1.5),.35);X.put('drum',heart,T(30+i,3),.45)
    for q in(.5,1,2.5,3.5):n('str',cel,c[2]-12,30+i,q,.25,.30)
for b in(30,34):X.put('drum',big,T(b),.55)
sing(30,A_,[('solo',sc,0,.95),('solo',cs,0,.6),('brass',tbn,0,.50),('wood',bcl,0,.4),('wood',cbn,-12,.5)],1.05);growl(37,1.,3.,.55,.7,**G_)
# 38〜39 のどの奥：足どりが二つだけ残って、はじめへ
X.put('drum',big,T(38),.6);n('low',bs,38,38,0,7.8,.5);growl(38,.2,6.6,.7,.15,**G_);n('pluck',cbp,38,38,0,1,1.);n('pluck',cbp,38,39,0,1,.8);n('pluck',cbp,38,39,2,1,.6)
for P_,K_ in((A_,CA),(B_,CB)):
    for q,l,m in P_:
        c=K_[int(q//4)]
        if l>=1 and min((m-x)%12 for x in c)!=0:print('和音の外',q,l,m,c)
finish(X,sys.argv[1],air=2,comp=.16,room=.6,T=1.7,clean=1)
SEC=(0,4,12,20,28,30,38);json.dump(dict(k='satan',d=round(X.n/SR,2),s=[round(x*BAR,2) for x in SEC],n=[[round(T(b,q),2),round(l*Q,2),m,1] for b,P_ in((4,A_),(12,A_),(20,B_),(30,A_)) for q,l,m in P_]),open(sys.argv[1][:-4]+'.json','w'))
