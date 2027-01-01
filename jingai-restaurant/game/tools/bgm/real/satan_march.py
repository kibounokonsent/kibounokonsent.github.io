"""【使っていない前の版】サタンの行進。ニ短調、四拍子の重い行進。録音された楽器で組む。使い方：SMP=素材の場所 python3 satan.py 出力.wav"""
import sys,json;from smp import *
BPM=126;Q=60/BPM;BAR=4*Q
tbn=Inst(S+'Trombones/*-sus-*',early=.05,pan=.12);tbs=Inst(S+'Trombones/*-stc-*',kind='stc',early=.012,pan=.12)
hrn=Inst([C+'Brass/F Horn/sus/*_v3_1.wav',C+'Brass/F Horn/sus/*4_v1_1.wav'],off=24,early=.05,pan=-.18)   # sso の Horns/*sus* は CC BY-SA なので使わない
hrs=Inst(S+'Horns/*-stc-*',kind='stc',early=.012,pan=-.18)
tpt=Inst(S+'Trumpets/*-sus-*',early=.04,pan=.05);tps=Inst(S+'Trumpets/*-stc-*',kind='stc',early=.012,pan=.05)
tub=Inst(S+'Tuba/*-sus-*',early=.05);btb=Inst(S+'Bass Trombone/*.wav',early=.04,pan=.15)
men=Inst(S+'Chorus/*-male-*',early=.10,rel=.35);wom=Inst(S+'Chorus/*female*',early=.10,rel=.35)
cel=Inst(S+'Celli/*stc*',kind='stc',early=.01,pan=.2);bas=Inst(S+'Basses/*stc*',kind='stc',early=.01,pan=.25)
vla=Inst([S+'Violas/*stc*wav'],kind='stc',early=.01,pan=.1);vtr=Inst(S+'1st Violins/*trm*',early=.03,pan=-.25,rel=.12);bsu=Inst(S+'Basses/*sus*wav',early=.05,pan=.2)
O=glob.glob(V+'**/Pipe Organ',recursive=True)[0];org=Inst(O+'/Loud/*.wav',rel=.3);ped=Inst(O+'/Loud Pedal/*.wav',rel=.4)
BL=glob.glob(V+'**/Tubular Bells 1',recursive=True)[0];bell=Inst(BL+'/*_f*_*.wav',kind='stc',rel=1.5)
P=S+'Percussion/';G=glob.glob(V+'**/Gong 1',recursive=True)[0];P1=C+'VSCO 1 Percussion/'
gran=[one(p) for p in glob.glob(P1+'drums/bass/bdrum_fff_*.wav')];giant=[one(p) for p in sorted(glob.glob(P1+'drums/other/ethnic/giant/mallet/*_f*.wav'))]or gran
stick=[one(p) for p in sorted(glob.glob(P1+'drums/other/ethnic/giant/sticks/*_f*.wav'))]
gong=one(G+'/gong_fff.wav',.5,7,3);crash=one(P1+'varMetal/Cymbals/clash/crash_hit_fff_loose.wav',.5,5,2);anv=one(glob.glob(V+'**/Anvil/Anvil_Hit2_v3*',recursive=True)[0],.4,2.,1)
swell=one(glob.glob(V+'**/susCymb2_cresc_4s.wav',recursive=True)[0],.4);timp=Inst(P+'timpani-f-*',kind='stc',off=24);roll=one(P+'timpani-roll-crsc-d#1.wav',.5)
snr=[one(P+f'snare-{h}h-{v}.wav') for h in'lr' for v in('ff','mf')]
F=[4,8,8,8,4,8,8,4];ST=np.cumsum([0]+F);NB=ST[-1];X=Mix(NB*BAR);T=lambda b,q=0:(b*4+q)*Q;tick=[]
def n(bus,I,m,b,q,l,v,**k):X.note(bus,I,m,T(b,q),l*Q,v,**k)
def hit(b,q=0,v=1.,big=1):
    X.put('drum',gran[b%len(gran)],T(b,q)-.01,.9*v);X.put('drum',giant[0],T(b,q),.7*v)
    if big:X.put('metal',gong,T(b,q),.42*v);X.put('metal',crash,T(b,q),.34*v)
def tutti(R,b,q,l,v,minor=1):
    """R＝いちばん低い音。オクターブと五度を金管・オルガン・低い弦で"""
    for I,x in((tub,0),(btb,0),(btb,12),(tbn,12),(tbn,19),(tbn,24),(hrn,24),(hrn,24+(3 if minor else 4)),(hrn,31)):
        n('brass',I,R+x if R+x>=28 else R+x+12,b,q,l,.62*v)
    for I,x in((tbs,12),(tbs,24),(hrs,24),(hrs,31)):n('brass',I,R+x,b,q,l,1.0*v)
    n('org',ped,R if R>=24 else R+12,b,q,l,.9*v)
    for x in(12,24,24+(3 if minor else 4),31,36):n('org',org,R+x,b,q,l,.34*v)
# 旋律（八小節）。[拍, 長さ, 音]。同じ音を二度ふみ、五度とび、悪魔の音程（ラ♭）へ落ちる
TH=[(0,1.5,62),(1.5,.5,62),(2,2,69),(4,1.5,70),(5.5,.5,69),(6,2,68),(8,1.5,65),(9.5,.5,64),(10,1,62),(11,1,65),(12,3,63),(15,1,61),
    (16,1.5,62),(17.5,.5,62),(18,2,69),(20,1.5,70),(21.5,.5,72),(22,2,74),(24,1.5,73),(25.5,.5,70),(26,1,67),(27,1,70),(28,4,69)]
# 和音 [低音, 三つの声]。二拍ごと
CH=[(38,(57,62,65))]*2+[(34,(58,61,65))]*2+[(41,(57,60,65)),(38,(57,62,65))]+[(39,(58,63,67)),(33,(57,61,64))]+[(38,(57,62,65))]*2+[(43,(58,62,67)),(34,(58,62,65))]+[(40,(58,61,67)),(40,(58,61,67))]+[(33,(57,61,64))]*2
def ost(b0,nb,tr,v,hi=0,chords=CH):
    """低い弦のきざみ。十六分を混ぜて、半音上へかみつく"""
    for i in range(nb*2):
        R=chords[i%len(chords)][0]+tr;b=b0+i//2;q=(i%2)*2
        pat=[(0,0,1.25),(.5,0,.7),(.75,0,.75),(1,12,1.),(1.5,0,.75),(1.75,1 if i%2 else 0,.85)]
        for d,x,a in pat:
            n('str',cel,R+x+(12 if R<36 else 0),b,q+d,.3,1.15*a*v);n('str',bas,R+x-(12 if R>=36 else 0),b,q+d,.3,1.25*a*v)
            if hi:n('str',vla,R+x+24 if R<40 else R+x+12,b,q+d,.3,.7*a*v)
def theme(b0,tr,L,rep=TH):
    for q,l,m in rep:
        a=1.15 if q%4==0 else 1.
        for bus,I,x,v in L:
            n(bus,I,m+tr+x,b0,q,l*.97 if I.kind=='sus' else l,v*a)
def choir(b0,tr,v,w=1,chords=CH):
    i=0
    while i<len(chords):
        j=i+1
        while j<len(chords) and chords[j]==chords[i] and j-i<2:j+=1
        c=chords[i];l=(j-i)*2
        for k,x in enumerate(c[1]):
            n('choir',men,x+tr-(12 if x+tr>64 else 0),b0,i*2,l,.8*v)
            if w:n('choir',wom,x+tr+12,b0,i*2,l,.62*v)
        i=j
def organ(b0,tr,v,chords=CH):
    for i,c in enumerate(chords):
        if i and chords[i-1]==c and i%2:continue
        l=4 if i+1<len(chords) and chords[i+1]==c and i%2==0 else 2
        n('org',ped,c[0]+tr,b0,i*2,l,.9*v);n('org',org,c[0]+tr,b0,i*2,l,.4*v)
        for x in c[1]:n('org',org,x+tr,b0,i*2,l,.3*v);n('org',org,x+tr+12,b0,i*2,l,.2*v)
def drums(b0,nb,v,full=1):
    for b in range(b0,b0+nb):
        X.put('drum',giant[b%len(giant)],T(b),.85*v);X.put('drum',giant[(b+1)%len(giant)],T(b,1.5),.45*v);X.put('drum',giant[b%len(giant)],T(b,2),.6*v)
        X.put('drum',gran[0],T(b),.5*v)
        if full:
            for q,a in((1,.55),(3,.65),(3.5,.3),(3.75,.4)):X.put('drum',stick[int(q)%len(stick)],T(b,q),.55*a*v)
            for i in range(16):X.put('snr',snr[(i%2)*2+(0 if i%4==0 else 1)],T(b,i/4),(.20 if i%8==4 else .055+.03*(i%4==0))*v)
        if b%2==1:X.put('metal',anv,T(b,2),.10*v)
def rise(b,v=1,l=2):   # つぎの節の頭へ、たたみかける
    X.put('metal',swell,T(b)-3.9,.55*v);X.put('drum',roll,T(b)-min(3.,len(roll)/SR*.92),.7*v)
# 0 名のり：一撃。間。低い金管だけの動機。もう一撃
b=0;hit(0,v=1.15);tutti(26,0,0,2.6,1.1);n('bell',bell,50,0,0,8,1.0);n('choir',men,50,0,0,3.4,.9);n('choir',men,51,0,2,1.6,.5)
for q,l,m in((4,1.5,50),(5.5,.5,50),(6,2,57)):
    for I,x,v in((tbn,0,1.),(btb,-12,.9),(tub,-12,.8),(tbs,0,.9),(hrn,0,.7)):n('brass',I,m+x,0,q,l,v)
hit(2,v=.95,big=0);X.put('metal',gong,T(2),.3);tutti(27,2,0,2.,1.0,0);n('bell',bell,51 if 51 in bell.L else 50,2,0,6,.7)
for q,l,m in((11,.5,53),(11.5,.5,52)):n('brass',tbn,m,0,q,l,.8);n('brass',btb,m-12,0,q,l,.8)
ost(3,1,0,.8,chords=CH[:2]);rise(4,1)
# 1 歩み：低い金管の動機と、きざみ
b=ST[1];hit(b,v=.9);ost(b,8,0,1.);drums(b,8,.62,0);theme(b,0,[('brass',tbn,-12,.95),('brass',hrn,-12,.8),('brass',tbs,-12,.8),('brass',btb,-24,.6)])
for i in(0,4):n('org',ped,38,b+i,0,8,.6);n('bell',bell,50,b+i,0,8,.6)
rise(ST[2],.8)
# 2 玉座：合唱とオルガン、旋律は一オクターブ上へ
b=ST[2];hit(b,v=1.05);hit(b+4,v=.8,big=0);ost(b,8,0,1.,1);drums(b,8,.9);choir(b,0,.95);organ(b,0,.8)
theme(b,0,[('brass',hrn,0,.9),('brass',tpt,0,.72),('brass',tps,0,.7),('brass',tbn,-12,.9),('brass',tbs,-12,.7)]);rise(ST[3],.9)
# 3 裁き：短い和音だけで、三つ・三つ・二つと打ちながら、暗い和音のまま上へ
b=ST[3];SC=[(38,1),(41,1),(44,1),(47,1),(38,1),(41,1),(44,1),(45,0)]
for i,(R,mn) in enumerate(SC):
    u=i/8;v=.85+.3*u;up=12 if i>=4 else 0
    for q,l in((0,.9),(1.5,.9),(3,.9)) if i%4!=3 else((0,.45),(.75,.45),(1.5,.45),(2,.45),(2.75,.45),(3.5,.45)):
        for x in(0,12,15 if mn else 16,19,24):
            r=R+x-(12 if R+x>52+up else 0);n('brass',tbs,r,b+i,q,.6,.95*v);n('brass',hrs,r+12,b+i,q,.6,.6*v)
            if up:n('brass',tps,r+12 if r+12>=52 else r+24,b+i,q,.6,.75*v)
        n('brass',tub,R-12 if R-12>=28 else R,b+i,q,l*.6,.8*v);X.put('drum',giant[i%len(giant)],T(b+i,q),.75*v);X.put('drum',gran[0],T(b+i,q),.55*v)
        for x in(0,7):n('org',ped,R-12+x if R-12+x>=24 else R+x,b+i,q,.5,.55*v)
    ch=[(R,(R+19-(12 if R>44 else 0),R+24-(12 if R>44 else 0),R+27-(12 if R>44 else 0)-(0 if mn else -1)))]*2
    ost(b+i,1,0,.85*v,1,ch)
    for x in ch[0][1]:n('choir',men,min(66,x),b+i,0,3.6,.8*v);up and n('choir',wom,x+12 if x+12>=67 else x+24,b+i,0,3.6,.6*v);n('trem',vtr,x+24 if x<62 else x+12,b+i,0,4,.55*v)
hit(b,v=.9);hit(b+4,v=1.);X.put('metal',swell,T(ST[4])-3.9,.7)
# 4 沈黙：急に、ぜんぶ消える。鐘と、いちばん低い声と、心臓のような太鼓だけ
b=ST[4];hit(b,v=1.1);tutti(26,b,0,.8,1.1)
for i in range(4):
    n('bell',bell,50,b+i,0,8,.85-.1*(i%2));n('org',ped,26,b+i,0,4,.55)
    if i:X.put('drum',gran[0],T(b+i),.42);X.put('drum',gran[0],T(b+i,.5),.25)
n('choir',men,45,b,4,12,.75);n('choir',men,46,b,8,8,.6);n('choir',men,50,b,8,8,.5);n('choir',men,51,b,12,4,.6);n('str2',bsu,26,b,2,14,.6)
for i in range(4):n('trem',vtr,62+i*3 if 0 else (69,70,73,74)[i],b+2+i//2,(i%2)*2,2,.3+.12*i)
rise(ST[5],1.25);[X.put('snr',snr[(i%2)*2],T(b+3,2+i/8),.03+.012*i) for i in range(16)]
# 5・6 降臨：ぜんぶ。二度目は半音あがる。高い弦と女声が、上から半音ずつ降りてくる
DS=[86,85,84,82,81,82,79,81]
for s,tr,g in((5,0,1.),(6,1,1.06)):
    b=ST[s];hit(b,v=1.25);hit(b+4,v=1.);ost(b,8,tr,1.05*g,1);drums(b,8,1.05*g);choir(b,tr,1.1*g);organ(b,tr,1.*g)
    theme(b,tr,[('brass',tpt,0,.95*g),('brass',tpt,12,.42*g),('brass',tps,0,.9*g),('brass',hrn,0,.95*g),('brass',hrs,0,.6*g),('brass',tbn,-12,1.*g),('brass',tbs,-12,.9*g),('brass',btb,-24,.75*g),('brass',tub,-24,.6*g)])
    for i,m in enumerate(DS):
        for q in(0,1,2,3):n('trem',vtr,m+tr,b+i,q,1,.75*g)
        n('trem',vtr,m+tr-12,b+i,0,4,.5*g);s==6 and n('choir',wom,min(84,m+tr-(12 if m+tr>84 else 0)),b+i,0,4,.7)
    n('bell',bell,50+tr if 50+tr in bell.L else 50 if not tr else 52,b,0,8,.0 if tr else .7)
    rise(ST[s+1],1.)
# 7 断つ：半音上から、四つの打撃でニ短調へ落とし、間をおいて頭へ
b=ST[7]
for i,(q,R,l) in enumerate(((0,34,1.4),(1.5,33,1.4),(3,32,.9),(4,26,3.4))):
    hit(b,q,1.0+.1*i,big=i in(0,3));tutti(R,b,q,l,1.05+.05*i,1)
    for x in(0,3,7):n('choir',men,(46,45,44,50)[i]+x,b,q,l,1.)
    n('choir',wom,(82,81,80,74)[i],b,q,l,.8)
n('bell',bell,50,b+1,0,8,1.);n('org',ped,26,b+1,0,7,.8);X.put('drum',gran[0],T(b+3),.35);rise(NB,.55)
finish(X,sys.argv[1])
json.dump(dict(k='satan',d=round(X.n/SR,2),s=[round(float(x*BAR),2) for x in ST[:-1]],n=[[round(T(ST[s]+0,q),2),round(l*Q,2),mm+tr,1] for s,tr in((1,-12),(2,0),(5,0),(6,1)) for q,l,mm in TH]),open(sys.argv[1][:-4]+'.json','w'))
