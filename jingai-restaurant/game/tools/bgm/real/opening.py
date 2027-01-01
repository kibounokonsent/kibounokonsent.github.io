"""オープニングの通しの一曲。「忘れもののワルツ」の旋律を、場面の秒に合わせて弾く。録音はすべて CC0（VSCO 2 CE・VCSL と、CC0 のチェレスタ）
   0〜16.2 奈落：低い弦と、とぎれとぎれのチェレスタ／16.2〜36.2 店へ：三拍子、一分間に108拍、ちょうど12小節／36.2 客席の窓：伴奏だけが引いて、細い和音が残る
   38.6〜 正面：チェロひとり／43.2〜46.6 扉：低い弦と金管がふくらむ／46.6 目が光る／48.6 暗転：響きが自然に消えていく／50.2〜 題名：チェレスタが旋律をしまいまで弾く
   物音は scape.js → foley.py で録って、ここで重ねる
   使い方：python3 opening.py 出力先 → opening.wav。mp3 にして bgm/opening.js に入れるところまでやる"""
import sys,json,base64,subprocess;from smp import *
OUT=sys.argv[1];CUT,STOP,FRONT,DOOR,LOOK,END,LEN=16.2,36.2,38.6,43.2,46.6,48.6,59.;CHOP=[29.533,30.644,31.756]
Zx=lambda p,off=24,**k:Inst(C+'Strings/'+p,off=off,**k);st=dict(kind='stc',early=.01);K=glob.glob(V+'**/Upright Piano, Knight/Sustains',recursive=True)[0]
I=dict(pn=Inst(K+'/*vl2_rr1_[A-G]*[0-9].wav',off=24,kind='key',rel=.35),pl=Inst(K+'/*vl1_rr1_[A-G]*[0-9].wav',off=24,kind='key',rel=.35),ce=Inst(S+'Celeste/*soft*',pan=-.1,**st),
 sv=Inst(C+'Strings/Solo Violin/Arco Vib/*_f.wav',early=.05),v1=Zx('Violin Section/susVib/*_v2*',early=.05,pan=-.25),v2=Zx('Violin Section/susVib/*_v1*',early=.05,pan=-.02),vs=Zx('Viola Section/susvib/*_v2_*',early=.05,pan=.12),cs=Zx('Cello Section/susvib/*_v1_*',early=.05,pan=.2),sc=Zx('Cello Section/susvib/*_v3_*',early=.05),
 bp=Zx('Solo Contrabass/Pizz/*_v*',pan=.1,**st),bs=Zx('Solo Contrabass/SusVib/*_v1_*',early=.05,pan=.15),cp=Zx('Cello Section/pizzT/*_v2_*',pan=.1,**st),vp=Zx('Violin Section/Pizz/*_v1_*',pan=-.15,**st),ha=Zx('Harp/*',12,pan=-.25,**st),
 hm=Inst([C+'Brass/F Horn/sus/*_v2_1.wav',C+'Brass/F Horn/sus/*4_v1_1.wav'],off=24,early=.05,pan=-.15),tb=Inst(C+'Brass/Tenor Trombone/sus/*_v1*',off=24,early=.05,pan=.15),cl=Inst(C+'Woodwinds/Clarinet/susLong/*_v2_*',off=24,early=.06,rel=.3,pan=-.1),fl=Inst(C+'Woodwinds/Flute/susvib/*',off=24,early=.03,pan=.1))
M=Mix(LEN)
def n(i,m,t,l,v,bus='x',atk=0,cr=None):
    """cr=(はじめ,おわり) なら、のばす間に強さを変える"""
    if cr is None:return M.note(bus,I[i],m,t,l,v,atk)
    Q=Mix(LEN);Q.note('x',I[i],m,t,l,1,atk);d=Q.b['x'];a,b=int(max(0,t-.1)*SR),int((t+l)*SR);e=np.ones(len(d),'float32')*cr[1];e[:a]=cr[0];e[a:b]=cr[0]+(cr[1]-cr[0])*np.linspace(0,1,b-a)**1.8;M.bus(bus)[:]+=d*e[:,None]*v
F={1:40.87,2:34.48,3:37.29,4:39.97,5:42.14}
def timp(m,t,v,h=1):
    k=min(F,key=lambda i:abs(F[i]-m));P=sorted(glob.glob(C+f'Percussion/Timpani/Timpani{k}_Hit_v{h}_rr*')) or sorted(glob.glob(C+f'Percussion/Timpani/Timpani{k}_Hit_v1_rr*'));d=one(P[int(t*7)%len(P)],.5);x=np.arange(0,len(d)-1,2**((m-F[k])/12));M.put('dr',np.stack([np.interp(x,np.arange(len(d)),d[:,c]) for c in(0,1)],1).astype('float32')*.45,t,v)
def roll(m,a,b,v0,v1):
    t=a
    while t<b:u=(t-a)/(b-a);timp(m,t,v0+(v1-v0)*u**2);t+=.105
# ---- 奈落。一小節 3.24 秒（あとの三拍子の、ほぼ半分の速さ）
B=CUT/5;q=B/3
n('bs',33,.25,B*2.1,1.0,atk=1.6);n('cs',45,.5,B*1.9,.5,atk=2);n('bs',29,B*2,B*1.02,1.0,atk=.5);n('cs',41,B*2,B,.55,atk=.5);n('bs',28,B*3,B*2,1.0,atk=.4,cr=(.8,1.5));timp(33,.3,.8);timp(33,B*2,.55);timp(40,B*3,.5)
far=lambda m,t,v:(n('ce',m+12,t,1,v,'far'),n('pl',m,t,2.6,v*.55,'far'))
for m,a in((69,1),(77,2)):far(m,B*.66+q*a,1.0)
for i,m in enumerate((76,75,74)):far(m,B*2+q*i*1.0,.95-.08*i)
far(71,B*3+q*.0,.8)          # 三つめの音でとぎれる
for m,t,l in((60,B*1+q*1.7,q*2.2),(57,B*2+q*1.6,q*1.5),(56,B*3+q*.4,q*2.5)):n('sc',m-0,t,l,.95,'solo',.25)
for i,(m,ins) in enumerate(((52,'cs'),(56,'vs'),(59,'vs'),(62,'v2'),(65,'v2'),(68,'v1'),(71,'v1'))):n(ins,m,B*3.6+i*.36,CUT-(B*3.6+i*.36),.62,atk=.6,cr=(.35,1.5))
roll(40,CUT-2.6,CUT-.05,.06,.75)
# ---- 店へ。12 小節
P=(STOP-CUT)/12;b=P/3
CH=dict(Am=(45,(57,60,64)),Am_C=(48,(57,60,64)),Dm=(38,(57,62,65)),E7=(40,(56,59,62)),F=(41,(57,60,65)),A7=(49,(55,61,64)),Bb=(46,(58,62,65)));SEQ='Am Dm E7 Am Am_C Dm F E7 Am A7 Dm Bb'.split()
MEL=[[69,1,77,2],[76,1,75,1,74,1],[71,1,80,2],[81,2,76,1],[69,1,77,2],[76,1,75,1,74,1],[72,1,81,2],[80,2,0,1],[69,1,77,2],[76,1,75,1,73,1],[74,1,82,2],[81,1,80,1,79,1]]
KO=[60,57,56,57,60,57,60,59,57,61,62,62]
G=[1.0,.92,.86,.84,.86,.9,.96,1.0,.86,.92,1.0,1.1]
timp(33,CUT,1.15);n('bs',33,CUT,P*2,1.1)
for m,i in((45,'hm'),(52,'hm'),(57,'hm')):n(i,m,CUT,P*1.9,.50,cr=(1.1,.35))
for i,m in enumerate((45,52,57,60,64,69,72,76,81,84)):n('ha',m,CUT-.02+i*.055,1,.55)
for k,(c,mel) in enumerate(zip(SEQ,MEL)):
    lo,vo=CH[c];t=CUT+P*k;g=G[k];kit=k in(8,9)
    n('bp',lo if lo<48 else lo-12,t,1,.95*g);n('pn',lo,t,b*1.5,.62*g);n('cp',lo,t,1,.5*g)
    if k>=6:n('pl',lo-12 if lo>=40 else lo,t,b*1.4,.5*g)
    for j,a in((1,.5),(2,.42)):   # 二拍め・三拍め
        if kit and j:a*=.75
        for i,x in enumerate(vo):n('pl',x,t+b*j-(.02 if j==1 else 0)+i*.005,b*.55,a*g*(.55+.45*min(1,k/3)))
        if k>=2:
            for x in vo[1:]:n('vp',x if x>=55 else x+12,t+b*j,1,.34*g)
    for x in vo:n('vs',x,t,P*1.01,(.40 if k<2 else .26 if k<10 else .46)*g)
    n('cs',lo if lo>=41 else lo+12,t,P*1.01,(.45 if k<10 else .6)*g);n('bs',lo-12 if lo>=40 else lo,t,P*1.01,(.34 if k<10 else .6)*g)
    if not kit:n('sc',KO[k],t,P*.99,(.55 if k<4 else .8)*g,'solo')
    Q=0
    for x,l in zip(mel[::2],mel[1::2]):
        if x:
            y=t+Q*b;D=l*b
            if k<4:n('sv',x,y,D*.99,.95*g,'solo');n('cl',x-12,y,D*.98,.34*g)
            elif k<8:n('sv',x,y,D*.99,1.0*g,'solo');n('pn',x,y,D*1.2,.62*g);n('v1',x,y,D*.98,.40*g);n('fl',x if x>72 else x+12,y,D*.97,.24*g)
            elif kit:n('cl',x-12,y,D*.98,.72*g,'solo');n('pn',x-12,y,D*.9,.66*g);n('ce',x+12,y,1,.5*g)   # 厨房：旋律は下へもぐり、包丁に場所をゆずる
            else:n('sv',x,y,D*.99,1.05*g,'solo');n('v1',x,y,D*.99,.9*g);n('v2',x-12,y,D*.99,.7*g);n('hm',x-12 if x<=86 else x-24,y,D*.98,.4*g);n('ce',x+12 if x<85 else x,y,1,.5*g);n('fl',x,y,D*.98,.34*g)
        Q+=l
for i,t in enumerate(CHOP):   # 包丁：三拍子の上に、二拍ごとの打ち込みをかぶせる
    timp(33 if i<2 else 40,t,.8+.2*i)
    for m in(33,45):n('bp',m,t,1,.7)
    for m in(56,57):n('vs',m,t,.22,.7,cr=(1,.3))
roll(34,STOP-P*1.1,STOP-.02,.05,.42)
# ---- 拍は消えるが、音は残る。解決しない和音が細くなりながら、チェロへ渡す
W2=DOOR-STOP
n('bp',28,STOP,1,.9);n('bs',28,STOP,3.6,.75,cr=(1.1,.5));n('cs',40,STOP,4.1,.6,cr=(1.2,.35))
for i,m in(('vs',56),('vs',62),('v2',65)):n(i,m,STOP,3.9,.5,cr=(1.15,.15))
n('sv',77,STOP,1.7,.6,'solo',cr=(1.1,.7));n('sv',76,STOP+1.65,2.2,.55,'solo',cr=(.9,.1));n('v1',77,STOP,1.7,.35,cr=(1,.6));n('v1',76,STOP+1.65,2.0,.3,cr=(.8,.1))
for i,x in enumerate((56,62,65)):n('pl',x,STOP+b*1+i*.006,b,.3);n('pl',x,STOP+b*2.15+i*.006,b,.2)
n('ce',89,STOP+.95,1,.34,'far');n('ce',88,STOP+1.75,1,.26,'far')
# ---- 正面：チェロひとり
for m,t,l in((60,FRONT+.25,1.35),(57,FRONT+1.6,1.25),(56,FRONT+2.85,DOOR-FRONT-2.7)):n('sc',m,t,l,1.0,'solo',.12)
n('bs',33,FRONT+1.5,DOOR-FRONT-1.5,.45,atk=1.2);n('ce',81,FRONT+1.3,1,.32,'far');n('ce',80,FRONT+2.85,1,.28,'far')
# ---- 扉：半音でぶつかる低い和音がふくらむ
L=LOOK-DOOR;n('bs',28,DOOR,L,1.2,cr=(.5,1.5));n('bs',33,DOOR,L,1.0,cr=(.25,1.4));n('cs',40,DOOR,L,.9,cr=(.4,1.4));n('cs',41,DOOR+.8,L-.8,.8,cr=(.2,1.4));n('tb',40,DOOR+.9,L-.9,.8,atk=.5,cr=(.15,1.5));n('tb',46,DOOR+1.6,L-1.6,.7,atk=.5,cr=(.1,1.4));n('hm',52,DOOR+1.2,L-1.2,.6,atk=.5,cr=(.1,1.3))
for i,m in enumerate((56,62,65,68)):n('v2' if m>60 else 'vs',m,DOOR+1.4+i*.35,LOOK-(DOOR+1.4+i*.35),.5,atk=.4,cr=(.1,1.5))
roll(40,DOOR+1.2,LOOK-.08,.05,.85)
# ---- 目が光る
timp(33,LOOK,1.9);timp(40,LOOK+.01,1.2)
for i,m,v in(('bs',33,1.5),('tb',33+12,1.25),('tb',46,.9),('hm',52,.8),('cs',45,1.1),('cs',46,.8),('pn',33,1.5),('pn',34,.9),('vs',57,.6),('v1',81,.35),('v1',82,.3)):n(i,m,LOOK,END-LOOK+1.5,v,cr=(1.25,.02) if i!='pn' else None)
# ---- 題名：店の時計のように、チェレスタが旋律の終わりを弾く。最後の音にだけ、弦がそっと付く
t=50.25;e=.46
for m,l in((77,1),(76,1),(72,1),(71,1),(74,1),(68,1.5),(69,3)):n('ce',m+12,t,1,1.0,'box');n('ha',m,t,1,.4,'box');t+=e*l;e*=1.035
t0=t-3*e;f=t0-.02
for i,m in(('bp',33),('ha',45),('ha',52),('ha',60),('pl',45)):n(i,m,f,1,.55)
for i,m in(('cs',45),('vs',57),('vs',60),('v2',64)):n(i,m,f,3.4,.34,atk=.5,cr=(1,.25))
print('last note',round(f,2))
# ---- まぜる
L=int(LEN*SR);IR=hall(2.9,.02);cut=lambda d:d
W=dict(x=.26,solo=.34,far=.95,dr=.2,box=.5);LV=dict(x=.8,solo=.86,far=.62,dr=1.5,box=.95);o=np.zeros((L,2))
env=np.ones(L)
TT=np.arange(L)/SR
for k,d in M.b.items():
    d=filt(d.astype('float64'),'high',30)
    if k=='x':d=shelf(d,2600,2.5);d=d+.6*filt(d,'low',130)
    if k=='solo':d=shelf(d,2400,2)
    if k=='dr':d=shelf(d,2500,6);d=d+.7*filt(d,'low',75)
    if k=='far':d=filt(filt(d,'high',290),'low',2600)
    for a,z in((0,LEN),):
        i,j=int(a*SR),int(z*SR);s=np.zeros((L,2));s[i:j]=d[i:j];wet=np.stack([fftconvolve(filt(s,'high',130)[:,c],IR[:,c])[:L] for c in(0,1)],1);m=s*(1 if k!='far' else .7)+wet*W[k];o+=m*LV[k]
o*=env[:,None];n0=int(1.6*SR);o[-n0:]*=np.linspace(1,0,n0)[:,None]
o=o/np.percentile(np.abs(o).max(1),99.6)*.74;o=np.where(np.abs(o)>.6,np.sign(o)*(.6+.36*np.tanh((np.abs(o)-.6)/.36)),o)
# 物音（foley.py）を重ねて、一本にする。本番で鳴らす音はこれだけ
subprocess.run([sys.executable,os.path.dirname(os.path.abspath(__file__))+'/foley.py',OUT],check=True);fx,_=sf.read(OUT+'/foley.wav');m=o*.54;n=min(len(m),len(fx));m[:n]+=fx[:n];o=m/np.percentile(np.abs(m).max(1),99.9)*.8;o=np.where(np.abs(o)>.62,np.sign(o)*(.62+.34*np.tanh((np.abs(o)-.62)/.34)),o)
sf.write(OUT+'/opening.wav',o.astype('float32'),SR,subtype='PCM_16')
for i in range(0,59):x=o[i*SR:(i+1)*SR];print(i,round(20*np.log10(np.sqrt((x**2).mean())+1e-6)),end='  ')
subprocess.run(['ffmpeg','-v','error','-y','-i',OUT+'/opening.wav','-c:a','libmp3lame','-b:a','128k',OUT+'/opening.mp3'],check=True)
open(os.path.dirname(os.path.abspath(__file__))+'/../../../bgm/opening.js','w').write('(window.BGM||={}).opening={b:"'+base64.b64encode(open(OUT+'/opening.mp3','rb').read()).decode()+'"};\n')
