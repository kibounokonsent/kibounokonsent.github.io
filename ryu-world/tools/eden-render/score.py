# 楽園の曲を録る：主よ、人の望みの喜びよ（バッハ BWV147）と、そこから歓喜の歌（ベートーヴェン）へ移るつなぎの曲
# 楽譜は版権切れ。楽器の音は FluidR3_GM（CC BY 3.0、gleitz/midi-js-soundfonts）
import re,base64,os,subprocess,numpy as np,soundfile as sf
SR=44100;BPM=64.6;B=60/BPM;R=np.random.RandomState(7)
bank={}
def smp(ins,m):
    k=(ins,m)
    if k not in bank:
        n='C Db D Eb E F Gb G Ab A Bb B'.split()[m%12]+str(m//12-1);p=f's/{ins}_{n}'
        if not os.path.exists(p+'.wav'):
            t=open(ins+'.js').read();g=re.search(r'"%s":\s*"data:audio/mp3;base64,([^"]+)"'%n,t);open(p+'.mp3','wb').write(base64.b64decode(g.group(1)))
            subprocess.run(['ffmpeg','-v','error','-y','-i',p+'.mp3','-ac','2','-ar',str(SR),p+'.wav'],check=True)
        x=sf.read(p+'.wav')[0].astype(np.float32);e=np.abs(x).max(1);i=np.argmax(e>e.max()*.02);bank[k]=x[i:]
    return bank[k]
class Mix:
    def __init__(s,beats): s.L=int(round(beats*B*SR));s.dry=np.zeros((s.L+SR*12,2),np.float32);s.wet=s.dry.copy()
    def note(s,ins,m,t,d,v,pan=0,rel=.25,wet=.4,att=0.):
        x=smp(ins,m);n=min(len(x),int((d*B+rel)*SR));x=x[:n].copy();r=min(n,int(rel*SR));x[n-r:]*=(np.cos(np.linspace(0,np.pi,r))*.5+.5)[:,None]
        if att: a=min(n,int(att*SR));x[:a]*=(np.sin(np.linspace(0,np.pi/2,a))**2)[:,None]
        x*=v*np.array([np.sqrt(.5*(1-pan)),np.sqrt(.5*(1+pan))],np.float32)*1.414;i=max(0,int(t*B*SR)+R.randint(0,260));s.dry[i:i+n]+=x;s.wet[i:i+n]+=x*wet
    def done(s,name,peak):
        n=int(3.6*SR);t=np.arange(n)/SR;ir=R.randn(n,2)*np.exp(-t/.62)[:,None]*np.clip(t/.03,0,1)[:,None]
        F=np.fft.rfft(ir,axis=0);f=np.fft.rfftfreq(n,1/SR);ir=np.fft.irfft(F*(1/(1+(f/3200)**2)*np.clip(f/180,0,1))[:,None],n,axis=0);ir/=np.sqrt((ir**2).sum(0))
        N=len(s.wet)+n;w=np.fft.irfft(np.fft.rfft(s.wet,N,axis=0)*np.fft.rfft(ir,N,axis=0),N,axis=0);y=np.zeros((N,2));y[:len(s.dry)]+=s.dry;y+=w*.9
        out=np.zeros((s.L,2))           # 余韻は頭へ折り返して、切れ目なくくり返せるように
        for i in range(0,N,s.L): c=y[i:i+s.L];out[:len(c)]+=c
        out=np.tanh(out/np.abs(out).max()*1.15)*peak;p=int(.25*SR);z=np.concatenate([out[-p:],out,out[:p]]);sf.write(name+'.wav',z,SR)
        subprocess.run(['ffmpeg','-v','error','-y','-i',name+'.wav','-b:a','144k',name+'.mp3'],check=True);print(name,'loop',s.L/SR,'rms',np.sqrt((out**2).mean()))
hum=lambda v:v*(1+.07*R.randn())
P={'C':0,'D':2,'E':4,'F#':6,'G':7,'A':9,'B':11}
nm=lambda s:P[s[:-1]]+12*(int(s[-1])+1)
# --- 主よ、人の望みの喜びよ（ト長調で書き、ニ長調へ移す）
TH='''-  G4 A4 B4 D5 C5 C5 E5 D5
D5 G5 F#5 G5 D5 B4 G4 A4 B4
C5 D5 E5 D5 C5 B4 A4 B4 G4
F#4 G4 A4 D4 F#4 A4 C5 B4 A4
B4 G4 A4 B4 D5 C5 C5 E5 D5
D5 G5 F#5 G5 D5 B4 G4 A4 B4
E5 D5 C5 B4 A4 G4 D4 G4 F#4
G4 B4 D5 G5 D5 B4 G4 - -'''.split()
BASS='G2 G2 C3 B2 E3 D3 C3 B2 E3 D3 F#3 D3 G2 G2 C3 B2 E3 D3 C3 D3 D3 G2 G2 G2'.split()
CH='G G C G Em G C G Em D D D G G C G Em G C G D G G G'.split()
TRI={'G':(7,11,2),'C':(0,4,7),'Em':(4,7,11),'D':(2,6,9),'A':(9,1,4),'Bm':(11,2,6),'E':(4,8,11),'B7':(11,3,6),'D7':(2,6,0)}
CHOR=[('B4',0,2),('C5',2,1),('D5',3,3),('C5',6,2),('B4',8,1),('A4',9,2.8),('B4',12,2),('C5',14,1),('D5',15,3),('C5',18,1),('B4',19,1),('A4',20,1),('G4',21,2.8)]
def pad(M,c,t,d,ins,v,lo=52,wet=.6,tr=0,att=.25):
    for q in TRI[c]:
        m=lo+((q+tr-lo)%12);M.note(ins,m,t,d,hum(v),pan=(m%5-2)*.18,rel=.7,wet=wet,att=att)
def jesu():
    M=Mix(96);T=-5
    for v in range(4):
        o=v*24;full=v in(1,3)
        for i,n in enumerate(TH):
            if n=='-': continue
            m=nm(n)+T;t=o+i/3;acc=1.12 if i%3==0 else .92;br=.88+.14*np.sin(np.pi*((i%36)/36))
            M.note('orchestral_harp',m,t,.9,hum(.50*acc*br),pan=.12,rel=.9,wet=.5)
            if v==0: pass
            elif v==1: M.note('string_ensemble_1',m,t,.36,hum(.20*acc*br),pan=-.25,rel=.18,wet=.5,att=.03)
            elif v==2: M.note('celesta',m+12,t,.6,hum(.15*acc*br),pan=.3,rel=.7,wet=.7);M.note('oboe',m,t,.345,hum(.105*acc*br),pan=-.12,rel=.12,wet=.55,att=.02)
            else: M.note('string_ensemble_1',m,t,.36,hum(.24*acc*br),pan=-.25,rel=.18,wet=.5,att=.03);M.note('orchestral_harp',m+12,t,.8,hum(.15*acc),pan=.35,rel=.8,wet=.6)
        for i,(b,c) in enumerate(zip(BASS,CH)):
            m=nm(b)+T;m+=12 if m<38 else 0
            M.note('cello',m,o+i,.96,hum(.30 if full else .24),pan=.1,rel=.3,wet=.35,att=.05);M.note('pizzicato_strings',m,o+i,.8,hum(.30),pan=.1,rel=.4,wet=.4)
            pad(M,c,o+i,1,'church_organ' if full else 'string_ensemble_1',.055 if full else .075,lo=50,tr=T)
        if full:
            for n,t,d in CHOR:
                m=nm(n)+T;M.note('choir_aahs',m,o+t,d-.06,hum(.40),pan=0,rel=.45,wet=.75,att=.10);M.note('string_ensemble_1',m,o+t,d-.06,hum(.22),pan=-.1,rel=.4,wet=.6,att=.10)
                if v==3: M.note('choir_aahs',m-12,o+t,d-.06,hum(.22),pan=.2,rel=.45,wet=.75,att=.12)
    M.done('jesu',.80)
# --- つなぎ：同じ三連符の流れに、歓喜の歌の旋律が乗る
A1=[(6,1),(6,1),(7,1),(9,1),(9,1),(7,1),(6,1),(4,1),(2,1),(2,1),(4,1),(6,1),(6,1.5),(4,.5),(4,2)]
A2=A1[:12]+[(4,1.5),(2,.5),(2,2)]
BB=[(4,1),(4,1),(6,1),(2,1),(4,1),(6,.5),(7,.5),(6,1),(2,1),(4,1),(6,.5),(7,.5),(6,1),(4,1),(2,1),(4,1),(-3,2)]
HA='D D Em D D G D A Bm D A D D A A A'.split();H2='D D Em D D G D A Bm D A D A A D D'.split();HB='A A D Bm A A D G A A B7 Em D E A A'.split()
def blend():
    M=Mix(64);mel=A1+A2+BB+A2;har=HA+H2+HB+H2;t=0
    for i,(n,d) in enumerate(mel):
        m=60+n;sec=int(t//16)
        M.note('string_ensemble_1',m,t,d-.03,hum(.52 if sec else .44),pan=-.1,rel=.4,wet=.55,att=.06)
        if sec: M.note('choir_aahs',m,t,d-.03,hum(.42+.06*sec),rel=.4,wet=.75,att=.08)
        if sec==3: M.note('string_ensemble_1',m+12,t,d-.03,hum(.15),pan=.25,rel=.4,wet=.65,att=.08)
        t+=d
    for i,c in enumerate(har):
        q=TRI[c];up=sorted(set(m for m in range(62,82) if m%12 in q));k=i%2
        # バッハの曲の、上がって折り返す形を写す
        sh=[1,2,3] if k==0 else [4,3,2]
        for j,s in enumerate(sh):
            m=up[min(s,len(up)-1)];M.note('orchestral_harp',m,i+j/3,.9,hum(.30*(1.1 if j==0 else .92)),pan=.15,rel=.9,wet=.5)
            if i>=32: M.note('celesta',m+12,i+j/3,.5,hum(.06),pan=.35,rel=.6,wet=.7)
        b=38+((q[0]-38)%12);b-=0 if b<48 else 12;M.note('cello',b,i,.96,hum(.30),pan=.1,rel=.3,wet=.35,att=.05);M.note('pizzicato_strings',b,i,.8,hum(.26),pan=.1,rel=.4,wet=.4)
        pad(M,c,i,1,'church_organ',.022+.006*(i//16),lo=50)
    M.done('blend',.82)
jesu();blend()
