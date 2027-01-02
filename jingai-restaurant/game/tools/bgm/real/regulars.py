"""常連の曲：ラプラス（lap）、シリウクス（sir）、カラミキス（kara）、ベルゼブブ（beel）。録音はすべて CC0（VSCO 2 CE・VCSL と、CC0 のチェレスタ）
   旋律は [音, 拍, 音, 拍, …]、0 は休み。使い方：python3 regulars.py 出力先 [曲…] → sh pack_reg.sh 出力先 で bgm/*.js へ"""
import sys,json;from smp import *
Z=lambda p,off=24,**k:Inst(C+p,off=off,**k);st=dict(kind='stc',early=.01);K=glob.glob(V+'**/Upright Piano, Knight/Sustains',recursive=True)[0];H=glob.glob(V+'**/Harpsichord, English/Sustains/Normal',recursive=True)[0]
I=dict(cl=Z('Woodwinds/Clarinet/susLong/*_v2_*',early=.05,rel=.22,pan=-.08),cs=Z('Woodwinds/Clarinet/susLong/*_v1_*',early=.06,rel=.3,pan=-.08),fl=Z('Woodwinds/Flute/susvib/*',early=.03,pan=.12),
 sv=Z('Strings/Solo Violin/Arco Vib/*_f.wav',early=.05,pan=-.1),v1=Z('Strings/Violin Section/susVib/*_v1*',early=.05,pan=-.2),vs=Z('Strings/Viola Section/susvib/*_v2_*',early=.05,pan=.12),vc=Z('Strings/Cello Section/susvib/*_v1_*',early=.05,pan=.18),sc=Z('Strings/Cello Section/susvib/*_v3_*',early=.05,pan=.08),
 bp=Z('Strings/Solo Contrabass/Pizz/*_v*',pan=.08,**st),bs=Z('Strings/Solo Contrabass/SusVib/*_v1_*',early=.05,pan=.12),bt=Z('Strings/Solo Contrabass/Trem/*_v1_*',early=.04,pan=.12),cp=Z('Strings/Cello Section/pizzT/*_v2_*',pan=.14,**st),vp=Z('Strings/Violin Section/Pizz/*_v1_*',pan=-.18,**st),ha=Z('Strings/Harp/*',12,pan=-.25,**st),
 ce=Inst(S+'Celeste/*soft*',pan=-.05,**st),pn=Inst(K+'/*vl2_rr1_[A-G]*[0-9].wav',off=24,kind='key',rel=.15),pl=Inst(K+'/*vl1_rr1_[A-G]*[0-9].wav',off=24,kind='key',rel=.2),hc=Inst(H+'/*.wav',off=24,kind='key',rel=.08,pan=.15),
 hm=Inst([C+'Brass/F Horn/sus/*_v2_1.wav',C+'Brass/F Horn/sus/*4_v1_1.wav'],off=24,early=.05,pan=-.18))
E_=V+'Aerophones/Edge-blown Aerophones/';J=V+'Idiophones/Struck Idiophones/'
I.update(oc=Inst([E_+'Ocarina, Typical/Sustains/Sus/*',E_+'Ocarina, Small/Sustain/*'],off=24,early=.03,rel=.07,width=.6),rc=Inst(E_+'Baroque Soprano Recorder/Sustain/*',off=24,early=.03,rel=.07,pan=.2,width=.6),xy=Inst(J+'Xylophone/Soft Mallets/*pp*',off=24,pan=-.22,**st),gl=Inst(J+'Glockenspiel/glock_soft*',off=24,pan=.25,**st))
claps=[one(p,.5,.4,.1) for p in sorted(glob.glob(J+'Claps/SoloClap*'))];wood=[one(p,.5,.4,.1) for p in sorted(glob.glob(J+'Woodblock/wood_click_[mp]*'))[:3]]
P1=C+'VSCO 1 Percussion/';scrape=[one(p,.4,1.3,.6) for p in sorted(glob.glob(P1+'varMetal/Cymbals/susp/susp_FX_scrape_*.wav'))[:3]]
soft=one(sorted(glob.glob(P1+'drums/bass/bdrum_pp_*.wav'))[0]);brush=one(glob.glob(P1+'drums/other/ethnic/giant/hand/*brush_1.wav')[0],.4,1.,.4);roll_=one(sorted(glob.glob(V+'**/Timpani 1/Roll/*_v3_rr1_Sum.wav',recursive=True))[0],.5)
class Song:
    """拍で書いて、秒に直す。bar(拍数, 速さ) をならべていく"""
    def __init__(s,L):s.B=[0.];s.t=[0.];[s.add(n,b) for n,b in L];s.X=Mix(s.t[-1]);s.N=[];s.sec=[]
    def add(s,n,b):
        for i in range(n):s.B.append(s.B[-1]+1);s.t.append(s.t[-1]+60/b)
    def at(s,x):i=min(len(s.t)-2,int(x));return s.t[i]+(s.t[i+1]-s.t[i])*(x-i)
    def n(s,bus,i,m,x,l,v,atk=0,len_=.97):
        if m:a=s.at(x);s.X.note(bus,I[i],m,a,max(.06,(s.at(min(s.B[-1],x+l))-a)*len_),v,atk)
    def sing(s,bus,i,L,x,v,main=0,oct=0,len_=.97,acc=3):
        for m,l in zip(L[::2],L[1::2]):
            if m:
                s.n(bus,i,m+oct,x,l,v*(1.07 if abs(x%acc)<.01 else 1),len_=len_)
                if main:s.N.append([round(s.at(x),2),round(s.at(x+l)-s.at(x),2),m+oct,1])
            x+=l
        return x
    def mark(s,x):s.sec.append(round(s.at(x),2))
    def hit(s,bus,d,x,v):s.X.put(bus,d,s.at(x),v)
    def done(s,k,out,**a):
        s.X.n=int(s.t[-1]*SR)
        for b in list(s.X.b):s.X.b[b]=s.X.b[b][:s.X.n+SR*12]
        finish(s.X,f'{out}/{k}.wav',**a);json.dump(dict(k=k,d=round(s.X.n/SR,2),s=s.sec,n=s.N),open(f'{out}/{k}.json','w'))

def lap(out):
    """一拍あまるカノン（ニ短調、四拍子）。おそるおそる始めて、やめて、始めなおす。四小節の低音の上で、同じ旋律を一声ずつ追いかける。計算が合ったところで空がひらけて、しめくくりの小節だけ一拍あまる"""
    s=Song([(8,84),(16,96),(16,98),(16,100),(16,102),(16,102),(16,104),(16,100),(8,96),(5,88)]);n,sing=s.n,s.sing;G=[(38,(62,65,69)),(46,(62,65,70)),(43,(62,67,70)),(45,(61,64,67))]
    a=[[69,1,74,1,77,1.5,76,.5],[74,1.5,72,.5,70,2],[70,1,74,1,79,1.5,77,.5],[76,1.5,74,.5,73,2]];A=sum(a,[])
    b=[[0,.5]+[y for x in q for y in(x,.5)] for q in((62,65,69,74,69,65,69),(62,65,70,74,70,65,70),(62,67,70,74,70,67,70),(61,64,67,73,67,64,67))];Bq=sum(b,[])
    c=sum([[0,2,89,.5,86,.5,81,1],[0,2,86,.5,82,.5,77,1],[0,2,91,.5,86,.5,82,1],[0,2,88,.5,85,.5,79,1]],[]);d=[65,2,64,2,62,4,62,2,58,2,57,2,61,2]
    def ground(x,v,bow=0):
        for i,(lo,vo) in enumerate(G):
            y=x+i*4;n('pluck','bp',lo-12 if lo>=43 else lo,y,1,1.25*v);n('pluck','cp',lo,y+2,1,.7*v)
            if bow:n('str2','bs',lo-12 if lo>=43 else lo,y,4,.34*v);[n('str2','vs',q,y,4,.2*bow) for q in vo[:2]]
    s.mark(0);sing('solo','cl',[69,1,74,1],0,.72,1);sing('solo','cl',[69,1,74,1,0,1],5,.8,1);n('key2','ce',86,3,1,.3)
    s.mark(8);ground(8,.75);sing('solo','cl',A,8,.9,1,acc=4)
    ground(24,.85);sing('solo','cl',Bq,24,.5,len_=.8,acc=4);sing('key','hc',A,24,.62,1,acc=4)
    s.mark(40);ground(40,.95,.7);sing('key','hc',Bq,40,.42,acc=4);sing('solo','sc',A,40,.92,1,-12,acc=4);sing('key2','ce',c,40,.62,acc=4)
    ground(56,1,1);sing('solo','sv',A,56,.85,1,acc=4);sing('key','hc',Bq,56,.44,acc=4);sing('solo','cl',d,56,.5,oct=0,acc=4);sing('key2','ce',c,56,.6,acc=4)
    s.mark(72);X=72;W=[(46,(62,65,70)),(48,(64,67,72)),(41,(60,65,69)),(45,(61,64,67)),(46,(62,65,70)),(48,(64,67,72)),(38,(62,65,69)),(45,(61,64,67))]
    M=[74,1,77,1,82,2,81,.5,79,.5,76,1,79,2,81,1.5,84,.5,84,1,81,1,79,1,76,1,73,2,86,2,82,1,77,1,84,2,79,1,76,1,81,1.5,79,.5,77,1,74,1,76,2,73,1,0,1]
    for i,(lo,vo) in enumerate(W):
        y=X+i*4;L=lo-12 if lo>=43 else lo;n('pluck','bp',L,y,1,1.3);n('str2','bs',L,y,4,.42);n('str2','vc',lo,y,4,.36)
        for q in vo:n('str2','vs',q,y,4,.30);n('str2','v1',q+12,y,4,.16)
        A2=list(vo)+[q+12 for q in vo];A2=A2+A2[4:2:-1]
        for j,q in enumerate(A2):n('pluck','ha',q,y+j*.5,1,.5)
        for j,q in enumerate((vo[2]+24,vo[1]+24,vo[0]+24)):n('key2','ce',q,y+2.5+j*.5,1,.34)
    sing('solo','sv',M,X,1.3,1,acc=4);sing('solo','v1',M,X,.5,acc=4);sing('wood','fl',M,X,.6,acc=4);sing('solo','sc',[58,4,60,4,57,4,57,4,58,4,60,4,53,4,57,4],X,.5)
    s.mark(104);ground(104,.8,.5);sing('solo','cl',A,104,.82,1,acc=4);sing('key','hc',Bq,104,.36,acc=4);sing('key2','ce',c,104,.5,acc=4)
    s.mark(120);n('pluck','bp',38,120,1,1);n('str2','vs',62,120,7,.24);n('str2','vc',50,120,7,.26);sing('solo','cl',[74,1,77,1,81,2],120,.72,1);sing('key2','ce',[86,1,89,1,93,2],124,.5)
    sing('solo','cl',[69,1,65,1,62,2],128,.6,1);n('pluck','vp',74,132,1,.7)   # あまった一拍
    s.done('lap',out,air=3,room=1.,T=2.4)

def sir(out):
    """足音のないタンゴ（ホ短調）。弓をほとんど使わず、つまびく弦だけで歩く。低いクラリネットが探し、刃がひとつ鳴る。つかまえそうになったところで、全部やむ"""
    bpm=94;s=Song([(8,bpm),(32,bpm),(32,bpm+1),(28,bpm+4),(4,bpm),(8,bpm-4)]);n,sing=s.n,s.sing
    def walk(x,lo,vo,v,tr=0,off=1):
        L=lo
        for p,a,m in((0,1.,L),(1.5,.62,{41:36,42:36,43:35,44:40,45:40,47:42,40:35,36:43}[L]),(2,.72,L),(3,.66,L+12 if L<36 else L)):n('pluck','bp',m,x+p,1,1.25*a*v)
        for p,a in((.5,.0),(1.5,.5),(2.5,.42),(3.5,.0)):
            if a*off:
                for q in vo:n('pluck','vp' if q>=57 else 'cp',q,x+p,1,a*.62*v)
        if tr:n('low','bt',L,x,4,tr)
    Ch=dict(Em=(40,(59,64,67)),F=(41,(57,60,65)),Am=(45,(57,60,64)),EmG=(43,(59,64,67)),Fs=(42,(57,60,64)),B7=(47,(57,63,66)),C=(36,(60,64,67)),E7=(44,(59,62,64)))
    m1=[0,1,59,.5,64,.5,67,2, 66,.5,67,.5,66,.5,63,.5,64,2, 0,1,60,.5,65,.5,69,2, 71,.5,69,.5,67,.5,66,.5,64,2, 0,.5,64,.5,69,.5,72,.5,71,1.5,69,.5, 67,1.5,66,.5,64,2, 66,.5,64,.5,60,.5,57,.5,60,1.5,59,.5, 63,3,0,1]
    sq='Em Em F Em Am EmG Fs B7'.split()
    s.mark(0)
    for b in(0,4):
        for p,a in((0,1),(1.5,.6),(2,.7)):n('pluck','bp',40 if p!=1.5 else 35,b+p,1,1.1*a)
    s.hit('metal',scrape[0],6.6,.22)
    s.mark(8)
    for i,c in enumerate(sq):walk(8+i*4,*Ch[c],.85)
    sing('solo','cs',m1,8,.95,1,acc=4)
    s.mark(40)
    for i,c in enumerate(sq):walk(40+i*4,*Ch[c],1.,.0 if i<4 else .22);[n('str2','vs',q,40+i*4,4,.13) for q in Ch[c][1][:2]]
    sing('solo','sv',m1,40,.9,1,acc=4);sing('solo','cs',m1,40,.5,acc=4);sing('solo','sc',[52,4,51,2,52,2,53,4,55,2,52,2,52,2,57,2,55,4,54,2,57,2,59,3,0,1],40,.6,acc=4)
    s.hit('metal',scrape[1],40+15.5,.25);s.hit('metal',scrape[2],40+30.6,.3)
    s.mark(72);m2=[76,1.5,74,.5,72,1,67,1, 71,1.5,69,.5,66,1,63,1, 64,.5,67,.5,71,.5,76,.5,79,2, 78,.5,76,.5,74,.5,71,.5,68,2, 69,.5,72,.5,76,.5,81,.5,79,1,77,1, 77,1.5,76,.5,72,1,69,1, 75,.5,76,.5,75,.5,71,.5,69,.5,66,.5,63,1]
    for i,c in enumerate('C B7 Em E7 Am F B7'.split()):
        x=72+i*4;walk(x,*Ch[c],1.1,.3+i*.07);[n('str2','vs',q,x,4,.18+i*.02) for q in Ch[c][1]];n('str2','vc',Ch[c][0]+(12 if Ch[c][0]<42 else 0),x,4,.24);s.hit('drum',soft,x,.35)
    sing('solo','sv',m2,72,1.2,1,acc=4);sing('solo','v1',m2,72,.6,acc=4);sing('solo','cl',m2,72,.28,oct=-12,acc=4)
    s.hit('metal',scrape[0],99.6,.55)   # 刃。四拍、なにも鳴らない
    s.mark(104);n('pluck','bp',40,104,1,1.1);n('pluck','cp',52,104,1,.7);sing('solo','cs',[59,.5,64,.5,67,1.5,66,.5,64,2],105,.75,1);n('pluck','bp',35,109.5,1,.6);n('pluck','bp',40,110,1,.85)
    s.done('sir',out,air=2.5,comp=.16,room=.8,T=2.0)

def kara(out):
    """ろうそくかぞえうた（ト長調、よなぬき音階）。オカリナと木琴と手拍子だけの、小さな部屋の歌。ひとつ、ふたつと数えて、よそ見をして走りだす。
       糸を渡る足音がしたら、息をとめて、そうっとのぞいて、また数えだす。最初の版は弦の合奏が壮大すぎたのでやめた（2027-01-02）"""
    bpm=134;s=Song([(8,bpm),(32,bpm),(32,bpm+4),(16,bpm),(32,bpm+6),(8,bpm),(4,bpm-24)]);n,sing=s.n,s.sing;W=2/3
    def sw(x):b=int(x+1e-6);f=x-b;return b+(W if abs(f-.5)<.01 else f)   # はねる八分音符
    def tune(bus,i,L,x,v,main=0,oct=0,cut=.72,late=0):
        for m,l in zip(L[::2],L[1::2]):
            if m:
                a=sw(x);e=sw(x+l);n(bus,i,m+oct,a+late,(e-a),v*(1.1 if abs(x%2)<.01 else .95),len_=cut if l<=1 else .9)
                if main:s.N.append([round(s.at(a),2),round((s.at(e)-s.at(a))*.8,2),m+oct,1])
            x+=l
    G=dict(G=(55,(67,71,74)),C=(60,(67,72,76)),D=(50,(66,69,74)),Em=(52,(67,71,76)),Am=(57,(69,72,76)))
    def toy(x,c,v,clap=0,pz=1):
        lo,vo=G[c]
        for k in(0,2):n('key','pl',lo if k==0 or c=='D' else lo-5 if lo>55 else lo+7,x+k,.45,.62*v)
        for k in(1,3):
            for q in vo[:2]:n('pluck','xy',q,x+k,1,.27*v)
        if pz:n('pluck','vp',lo+12,x,1,.24*v);n('pluck','vp',vo[1],x+2,1,.18*v)
        if clap:
            for k in(1,3):s.hit('drum',claps[int(x+k)%len(claps)],x+k,.055*clap)
    A=[79,1,79,1,76,1,0,1, 79,1,79,1,81,1,0,1, 83,.5,81,.5,79,.5,81,.5,83,1,86,1, 81,2,0,2, 79,1,79,1,76,1,0,1, 79,1,79,1,81,1,0,1, 83,.5,86,.5,83,.5,81,.5,79,1,76,1, 79,1,0,1,79,1,0,1]
    cA='G G G D Em Am C G'.split()
    s.mark(0)
    for k,q in enumerate((0,1,2)):s.hit('drum',wood[0],q,.16);n('key2','gl',91,q,.5,.22)   # ひとつ、ふたつ、みっつ
    for k,m in enumerate((79,83,86,91)):n('pluck','xy',m,sw(4+k*.5) if k<2 else 4+k-1,1,.45)
    s.mark(8);[toy(8+i*4,c,.8) for i,c in enumerate(cA)];tune('wood','oc',A,8,.85,1)
    for b in(3,11,23):n('key2','gl',98,8+b,.5,.16)
    s.mark(40);cB='G C G D G C D G'.split();[toy(40+i*4,c,.85) for i,c in enumerate(cB)]
    tune('wood','oc',[86,.5,83,.5,86,1,0,2, 88,.5,86,.5,84,1,0,2, 83,.5,84,.5,86,.5,88,.5,86,1,83,1, 81,1,0,3, 86,.5,83,.5,86,1,0,2, 88,.5,86,.5,84,1,0,2, 81,.5,83,.5,81,.5,78,.5,81,1,86,1, 79,1,0,3],40,.8,1)
    tune('solo','rc',[0,2,83,.5,79,.5,83,1, 0,2,84,.5,79,.5,76,1, 0,16, 0,2,83,.5,79,.5,83,1, 0,2,84,.5,79,.5,76,1, 0,8],40,.34,late=.03)
    for k,m in enumerate((91,88,86,83,86,91)):n('pluck','xy',m,sw(40+13+k*.5),1,.42)   # くすくす笑う
    for k,m in enumerate((91,86,83)):n('pluck','xy',m,sw(40+29+k*.5),1,.40)
    s.mark(72)   # 糸の上の足音。みんな、かくれる
    for k,m in enumerate((74,77,81,86,89,93)):n('pluck','vp',m,72+k*.5,1,.42)
    for k,m in enumerate((93,91,88)):n('pluck','vp',m,75.5+k*.5,1,.28-.05*k)
    n('wood','oc',79,80,.5,.34,len_=.5);n('wood','oc',79,82.5,.5,.42,len_=.5);n('wood','oc',81,83.2,.8,.45,len_=.7);s.N+=[[round(s.at(a),2),.2,m,1] for a,m in((80,79),(82.5,79),(83.2,81))]
    for q in(85,86,87):s.hit('drum',wood[0],q,.15);n('key2','gl',91,q,.5,.2)
    s.mark(88);[toy(88+i*4,c,.95,1) for i,c in enumerate(cA)];tune('wood','oc',A,88,.85,1);tune('pluck','xy',A,88,.34)
    tune('solo','rc',[74,1,74,1,71,1,0,1, 74,1,74,1,76,1,0,1, 79,1,79,1,79,1,79,1, 78,2,0,2, 76,1,76,1,71,1,0,1, 76,1,76,1,76,1,0,1, 79,1,79,1,76,1,72,1, 74,1,0,1,74,1,0,1],88,.26,late=.025)
    s.mark(120);tune('pluck','xy',[79,.5,83,.5,86,1,91,1,0,1],120,.5);n('key','pl',55,120,.5,.5)
    tune('wood','oc',[79,1,79,1,76,1,0,1],124,.55,1);n('key2','gl',91,128,.5,.22);tune('wood','oc',[79,1],129,.4,1);n('pluck','xy',67,130,1,.4)
    [s.X.b.__setitem__(b,s.X.b[b]*v) for b,v in(('drum',2.2),('key2',1.7))];s.done('kara',out,air=3.5,comp=.08,room=.42,T=1.1,drive=.66)

def beel(out):
    """おかわりの多いメヌエット（嬰ヘ短調、三拍子）。ハープの翅がふるえて、笛が品よく注文する。フレーズの終わりにチェレスタがふたつ鳴って、もう一皿。皿がふえるたびに、楽器がひとつずつ席につく。
       はじめはチューバのポルカで、蝿の羽音とげっぷまで入れていた。ベルゼブブは美しい虫だと作者に教わって、全部やめた（2027-01-02）"""
    s=Song([(12,112),(24,120),(24,122),(48,118),(48,124),(15,120),(3,84),(6,66)]);n,sing=s.n,s.sing
    H=dict(Fs=(42,(61,66,69)),D=(38,(62,66,69)),Bm=(47,(62,66,71)),C7=(37,(59,65,68)),G=(43,(62,67,71)),A=(45,(61,64,69)),E7=(40,(62,64,68)),Dm=(38,(62,65,69)))
    def wing(x,l,a,b,v):   # 翅：となりあう二音を、ハープで細かくふるわせる。ふくらんで消える
        N=int(l*4)
        for k in range(N):n('pluck','ha',(a,b)[k%2],x+k/4,.5,v*np.sin(np.pi*(k+.7)/(N+.4)))
    def step(x,c,v,pad=0,fil=0):
        lo,vo=H[c];n('pluck','cp',lo if lo>=36 else lo+12,x,1,.85*v);n('pluck','bp',lo if lo<43 else lo-12,x,1,.55*v)
        for k in(1,2):
            for q in vo:n('pluck','ha',q,x+k,1,.44*v)
        if pad:
            for q in vo[:2]:n('str2','vs',q,x,3,.15*pad)
            n('str2','vc',lo if lo>=40 else lo+12,x,3,.16*pad)
        if fil:
            for k,q in enumerate((vo[0]+12,vo[1]+12,vo[2]+12,vo[1]+24,vo[2]+12,vo[1]+12)):n('key2','ce',q,x+k*.5,.6,.30*fil)
    def more(x,v=.5):n('key2','ce',85,x,.5,v);n('key2','ce',90,x+.5,1,v)   # もう一皿
    A=[73,1,78,1.5,77,.5, 78,.5,76,.5,74,1,69,1, 71,.5,74,.5,78,1.5,76,.5, 77,1,80,1,73,1, 73,1,78,1.5,80,.5, 79,.5,81,.5,83,1,79,1, 80,.5,78,.5,77,1,71,1, 69,2,0,1]
    E=A[:-4]+[78,2,0,1];cA='Fs D Bm C7 Fs G C7 Fs'.split()
    s.mark(0);wing(0,5,78,81,.42);wing(4,4,80,83,.38);[n('pluck','ha',m,8+k*.5,2,.5) for k,m in enumerate((54,61,66,69,73))];more(10.5)
    s.mark(12);[step(12+i*3,c,.85) for i,c in enumerate(cA)];sing('wood','fl',A,12,.95,1);more(35)
    s.mark(36);[step(36+i*3,c,.95,.8) for i,c in enumerate(cA)];sing('solo','sv',E,36,1.05,1);sing('solo','v1',E,36,.42);sing('wood','fl',[0,3,0,1,86,.5,85,.5,81,1, 0,3,0,1,85,.5,83,.5,80,1, 0,3,0,1,86,.5,83,.5,79,1, 0,3,0,3],36,.42);more(59)
    s.mark(60);cB='A Fs Bm E7 A D E7 A A C7 Fs D Dm A C7 C7'.split()
    for i,c in enumerate(cB):step(60+i*3,c,.9,1.05,.0 if i<8 else .8)
    B=[76,2,73,1, 78,2,73,1, 74,1,78,1,83,1, 80,2,76,1, 81,1.5,80,.5,76,1, 78,1.5,76,.5,74,1, 71,1,74,1,80,1, 73,3, 76,2,81,1, 80,2,77,1, 78,1.5,80,.5,81,1, 78,2,74,1, 77,1.5,76,.5,74,1, 76,1,73,1,69,1, 80,1,78,1,77,1, 73,3]
    sing('solo','sv',B,60,1.15,1);sing('solo','v1',B,60,.5);sing('solo','sc',[57,3,54,2,57,1,59,3,56,3,57,2,61,1,62,3,59,2,56,1,57,3, 61,3,59,3,57,2,54,1,54,3,53,3,52,3,53,2,56,1,59,3],60,.52)
    wing(81,3,81,85,.30);wing(104,4,80,83,.42)
    s.mark(108)
    for r in(0,24):[step(108+r+i*3,c,1.,1.,.9 if r else .55) for i,c in enumerate(cA)]
    sing('wood','fl',A,108,.9,1);sing('solo','sv',A,108,.34,0,-12);more(131,.55)
    sing('solo','sv',E,132,1.2,1);sing('solo','v1',E,132,.5);sing('wood','fl',E,132,.55,0,12);sing('solo','sc',[54,3,50,3,47,3,49,3,54,3,55,3,53,3,54,3],132,.5)
    s.mark(156);more(156,.5);step(159,'Bm',.8,.6);step(162,'G',.8,.6);step(165,'C7',.8,.6);sing('wood','fl',[0,3,78,1.5,76,.5,74,1,83,1,81,1,79,1,77,2,71,1],156,.7,1)
    more(168,.42);n('pluck','cp',42,171,2,.7);[n('pluck','ha',m,171+k*.5,3,.48) for k,m in enumerate((54,61,66,69,73,78))];sing('wood','fl',[69,3],171,.42,1);wing(174,2.5,90,93,.25)
    s.done('beel',out,air=3,comp=.12,room=.85,T=2.1)
if __name__=='__main__':
    for k in sys.argv[2:] or('lap','sir','kara','beel'):print(k);globals()[k](sys.argv[1])
