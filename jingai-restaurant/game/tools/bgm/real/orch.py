"""舞踏会の二曲と、人物の曲（サタンのほか）を、録音された楽器で弾く。譜面は ../theme.js と ../pieces.js。使い方：python3 orch.py 出力先 曲…（先に ../../tools/bgm/real/score.js で譜面を書き出す）"""
import sys,json;from smp import *
J=json.load(open(sys.argv[1]+'/pieces.json'));CHD=J['CHD'];rnd=np.random.default_rng(5)
Sx=lambda p,**k:Inst(S+p,**k);st=dict(kind='stc',early=.01)
K=glob.glob(V+'**/Upright Piano, Knight/Sustains',recursive=True)[0]
I=dict(bp=Sx('Basses/*piz*',pan=.2,**st),cp=Sx('Celli/*piz*',pan=.15,**st),vp=Inst([S+'1st Violins/*piz*'],pan=-.2,**st),va=Sx('Violas/*stc*',pan=.1,**st),v2=Sx('2nd Violins/*stc*',pan=-.15,**st),
 cs=Sx('Celli/*sus*wav',early=.05,pan=.15),bs=Sx('Basses/*sus*wav',early=.05,pan=.2),vs=Sx('Violas/*sus*',early=.05,pan=.1),v1=Sx('1st Violins/*sus*',early=.05,pan=-.2),vt=Sx('1st Violins/*trm*',early=.03,pan=-.2),
 sv=Sx('Violin/violin-[a-g]*[0-9].wav',early=.05,pan=-.1),sc=Sx('Cello/cello-[a-g]*[0-9].*',early=.05,pan=.1),fl=Sx('Flute/*.wav',off=24,early=.03,pan=-.05),bn=Sx('Bassoon/*.wav',early=.02,pan=.08),
 ha=Sx('Harp/*',pan=-.2,**st),ce=Sx('Celeste/*soft*',pan=-.05,**st),pn=Inst(K+'/*vl2_rr1_[A-G]*[0-9].wav',off=24,kind='key',rel=.12),pl=Inst(K+'/*vl1_rr1_[A-G]*[0-9].wav',off=24,kind='key',rel=.12),
 tb=Sx('Trombones/*-sus-*',early=.05,pan=.12),ts=Sx('Trombones/*-stc-*',pan=.12,**st),hn=Inst([C+'Brass/F Horn/sus/*_v3_1.wav',C+'Brass/F Horn/sus/*4_v1_1.wav'],off=24,early=.05,pan=-.18),hm=Inst([C+'Brass/F Horn/sus/*_v2_1.wav',C+'Brass/F Horn/sus/*4_v1_1.wav'],off=24,early=.05,pan=-.18),hs=Sx('Horns/*-stc-*',pan=-.18,**st),tp=Sx('Trumpets/*-sus-*',early=.04),tu=Sx('Tuba/*-sus-*',early=.05),
 me=Sx('Chorus/*-male-*',early=.1,rel=.35),wo=Sx('Chorus/*female*',early=.1,rel=.35))
O=glob.glob(V+'**/Pipe Organ',recursive=True)[0];I['og']=Inst(O+'/Loud/*.wav',rel=.3);I['pd']=Inst(O+'/Loud Pedal/*.wav',rel=.35)
P=S+'Percussion/';P1=C+'VSCO 1 Percussion/';T_=Inst(P+'timpani-f-*',kind='stc',off=24);Tp=Inst(P+'timpani-p-*',kind='stc',off=24)
gran=one(sorted(glob.glob(P1+'drums/bass/bdrum_fff_*.wav'))[0]);soft=one(sorted(glob.glob(P1+'drums/bass/bdrum_pp_*.wav'))[0]);crash=one(P1+'varMetal/Cymbals/clash/crash_hit_ff_loose.wav',.5,4,2);gong=one(glob.glob(V+'**/Gong 1/gong_f.wav',recursive=True)[0],.5,5,2)
roll=one(P+'timpani-roll-crsc-a1.wav');swell=one(glob.glob(V+'**/susCymb2_cresc_2.5s2.wav',recursive=True)[0],.4);blade=one(glob.glob(V+'**/susCymb2_scrape_2.wav',recursive=True)[0],.4,.9,.4);tri=one(P+'triangle-mtd-rr1.wav',.3);rat=one(glob.glob(V+'**/Ratchet1_Fast_rr1_Mid.wav',recursive=True)[0],.4,.5,.1)
def play(name,out):
    PC=J['PIECES'][name];big=name in('ball','last');mx=lambda a,u:a[0]+(a[1]-a[0])*u if a else 0
    T=0;secs=[];sect=[];X=Mix(200);NT=[]
    N=lambda bus,i,m,t,l,v:X.note(bus,I[i],m,t,l,v)
    for z in PC['s']:
        n=len(z['c']);tr=z.get('tr',0);Bb=[T]
        for b in range(n):Bb.append(Bb[b]+180/mx(z['bpm'],(b+.5)/n)*(1.015 if b%8==7 else 1))
        sect.append(round(T,2))
        def at(x):b=min(n-1,int(x//3));return Bb[b]+(Bb[b+1]-Bb[b])*(x-b*3)/3
        gz=lambda b:mx(z['g'],(b+.5)/n)*(.91+.09*np.sin(np.pi*(b%8+.6)/8))
        for b in range(n):
            u=(b+.5)/n;G=gz(b);W=lambda k:mx(z['acc'].get(k),u);c=CHD[z['c'][b]];bar=Bb[b+1]-Bb[b];t0=Bb[b];q=lambda x:at(b*3+x)
            lo=c[0]+tr;lo=lo+12 if lo<36 else lo-12 if lo>47 and tr>0 else lo;L=lo-12 if lo>=40 else lo
            vo=sorted(x+tr-12 if x+tr>68 else x+tr+12 if x+tr<54 else x+tr for x in c[1])
            v=W('wal')
            if v>.02:
                N('pluck','bp',L,t0,1,1.5*v*G);N('pluck','cp',lo,t0,1,1.0*v*G)
                for k,a in((1,.62),(2,.50)):
                    for x in vo:N('str','va',x,q(k)-(bar*.022 if k==1 else 0),.2,a*v*G);N('str','v2',x+(0 if x>=55 else 12),q(k)-(bar*.022 if k==1 else 0),.2,.55*a*v*G)
            v=W('harp')
            if v>.02:
                A=vo+[x+12 for x in vo];A=A[::-1] if b%2 else A
                for i,x in enumerate(A):N('pluck','ha',x,q(i/2),1,.55*v*G)
            v=W('run')
            if v>.02:
                for i,k in enumerate((0,1,2,1,2,1)):N('str','v2',vo[k]+12,q(i/2),.2,.55*v*G)
            v=W('org')
            if v>.02:
                N('org','pd',lo if name=='wax' else L,t0,bar,.8*v*G)
                for x in vo:N('org','og',x,t0,bar,.26*v*G)
            v=W('pad')
            if v>.02:
                for x in vo:N('str2','vs',x,t0,bar,(.2 if name=='wax' else .34)*v*G)
                N('str2','cs',lo,t0,bar,(.24 if name=='wax' else .4)*v*G)
            v=W('tim')
            if v>.02 and(b%4==0 or b==n-1):
                X.put('drum',T_.get(L),t0,1.5*v*G);X.put('drum',gran,t0,.35*v*G)
                if b%8==0:X.put('metal',crash,t0,.22*v*G)
                if b==n-1:
                    for i,k in enumerate((1,1.5,2,2.5)):X.put('drum',T_.get(L),q(k),(.6+i*.25)*v*G)
            v=W('rum')
            if v>.02:
                for i in range(6):X.put('drum',Tp.get(L),q(i/2),(.35 if i else .6)*v*G)
            v=W('trem')
            if v>.02:
                for x in vo[1:]:N('trem','vt',x+12,t0,bar,.5*v*G)
            v=W('cho')
            if v>.02:
                for x in vo:N('choir','me',min(66,x),t0,bar,.55*v*G);N('choir','wo',x+12 if x+12>66 else x+24,t0,bar,.38*v*G)
            v=W('hemi')
            if v>.02:
                for k in((1,) if b%2 else(0,2)):
                    for x in vo:N('brass','ts',x-12 if x-12>=40 else x,q(k),.3,.6*v*G);N('brass','hs',x,q(k),.3,.45*v*G)
                    X.put('drum',T_.get(L),q(k),.8*v*G)
            v=W('hop')
            if v>.02:
                N('key','pn',L,t0,.35,1.0*v*G);N('pluck','bp',L,t0,1,1.2*v*G)
                for k in(1,2):
                    for x in vo:N('key','pn',x,q(k),.13,.42*v*G)
                    N('pluck','cp',vo[0]-12 if vo[0]-12>=36 else vo[0],q(k),1,.35*v*G)
            v=W('blade')
            if v>.02 and b%4==3:X.put('metal',blade,q(2 if b%8==7 else 0)-.05,.5*v*G);b%8==7 and X.put('metal',rat,q(1),.20*v*G)
            v=W('box')
            if v>.02:N('pluck','cp',lo,t0,1,1.1*v*G);N('pluck','ha',vo[1],q(1),1,.42*v*G);N('pluck','ha',vo[2],q(2),1,.36*v*G)
            v=W('drip')
            if v>.02 and b%8 in(3,7):
                for i in range(5):N('key2','ce',96-i,q(1+i*.42),1,(.34-i*.05)*v*G)
            v=W('six')
            if v>.02:
                x0=vo[0] if vo[0]-12<48 else vo[0]-12;Fv=[x0,vo[1],vo[2],vo[0]+12,vo[1]+12,vo[2]+12];O6=(5,3,4,2,3,1) if b%2 else(0,2,1,3,2,4);arm=min(6,b+1) if z.get('arms') else 6
                for i,k in enumerate(O6):   # 腕ごとに、ちがう弦をはじく
                    if i<arm:N('pluck',('ha','vp','cp')[i%3] if Fv[k]<=72 or i%3!=2 else 'ha',Fv[k],q(i/2)+rnd.random()*.005,1,(.62 if i%3 else .9)*v*G)
                N('pluck','bp',L,t0,1,1.3*v*G)
                if b%2==0:N('str2','bs',L,t0,bar*1.6,.4*v*G)
            if b in(z.get('hit') or[]):
                h=z.get('hv',1);X.put('drum',gran,t0,1.*h);X.put('drum',T_.get(L),t0,1.5*h);X.put('metal',gong,t0,.4*h);X.put('metal',crash,t0,.3*h)
                for x in(lo,lo+12,vo[1]):N('brass','ts',x if x>=40 else x+12,t0,.4,.8*h);N('brass','hs',x+12,t0,.4,.5*h)
                N('brass','tu',L,t0,.7,.7*h)
            if z.get('roll') and b==n-1:X.put('drum',roll,Bb[b+1]-len(roll)/SR*.92,.9*z['roll']);X.put('metal',swell,Bb[b+1]-2.5,.4*z['roll'])
        def sing(L_,by,vol,main):
            x=0
            for i in range(0,len(L_),2):
                m,l=L_[i],L_[i+1]
                if m:
                    b=min(n-1,int(x//3));y=m+tr;t=at(x)+rnd.random()*.008;D=at(min(n*3,x+l))-at(x);v=vol*gz(b)*(1.06 if x%3==0 else 1)
                    if main:NT.append([round(t,2),round(D,2),y,1])
                    for k in(by[b] if isinstance(by,list) else by):
                        if k=='v':
                            if big:N('solo','v1',y,t,D*.98,1.0*v);N('solo','sv',y,t,D*.98,.45*v)
                            else:N('solo','sv',y,t,D*.98,.95*v)
                        if k=='V':N('solo','v1',y,t,D*.98,1.1*v);N('solo','sv',y,t,D*.98,.5*v);N('solo','vs',y-12,t,D*.98,.75*v)
                        if k=='f':N('wood','fl',y if y>83 else y+12 if y<=72 else y,t,D*.96,.62*v)
                        if k=='h':N('brass','hn' if big else 'hm',y-12 if y>74 else y,t,D*.98,.85*v)
                        if k=='c':N('solo','sc',y,t,D*.99,.95*v);big and N('solo','cs',y,t,D*.98,.6*v)
                        if k=='o':N('org','og',y,t,D,.6*v)
                        if k=='t':N('key2','ce',y+12 if y+12<=96 else y,t,1,.85*v)
                        if k=='k':N('key','pn',y,t,min(.9,D*1.1),.95*v);X.note('key',I['pl'],y,t+.012,min(.9,D*1.1),.35*v)
                        if k=='z':N('pluck','vp' if y>=55 else 'cp',y,t,1,.85*v)
                        if k=='n':N('wood','bn',y-12 if y>66 else y,t,D*.72,1.0*v)
                        if k=='a':N('choir','me',y-12 if y>66 else y,t,D,.8*v);N('choir','wo',y if y>66 else y+12,t,D,.5*v)
                        if k in'bB':
                            w=y-12 if k=='b' and y>76 else y;N('brass','tp' if w>=62 else 'tb',w,t,D*.96,.75*v);N('brass','hn',w-12 if w>76 else w,t,D*.96,.55*v);N('brass','ts',w-12 if w>76 else w,t,.3,.4*v)
                            if k=='B':N('brass','tb',max(40,w-12),t,D*.96,.7*v)
                x+=l
        fl=lambda L_:[y for x in L_ for y in(x or[0,3])]
        sing(z.get('mm') or fl(z['m']),z['by'],1,1)
        if z.get('k'):sing(fl(z['k']),z.get('kk','c'),z.get('kv',1)*.72,0)
        T=Bb[n]
    X.n=int(T*SR)
    for k in list(X.b):X.b[k]=X.b[k][:X.n+SR*12]
    finish(X,f'{out}/{name}.wav',air=dict(ball=3.5,last=3.5).get(name,2),room=dict(ball=1.25,last=1.1,keel=.75,wax=1.1,suva=1.).get(name,1),T=2.8 if big else 2.2)
    json.dump(dict(k=name,d=round(X.n/SR,2),s=sect,n=NT),open(f'{out}/{name}.json','w'))
for k in sys.argv[2:]:print(k);play(k,sys.argv[1])
