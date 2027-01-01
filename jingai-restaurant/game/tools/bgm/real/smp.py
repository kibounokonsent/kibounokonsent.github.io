"""録音された楽器の音を並べて、曲を wav にする道具。素材の置き場は SMP（中に sso・vcsl・vsco）。出どころは README と LICENSES.txt"""
import os,re,glob,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly
SR=44100;ROOT=os.environ.get('SMP','/home/claude/smp');rng=np.random.default_rng(7)
S=ROOT+'/sso/Sonatina Symphonic Orchestra/Samples/';V=ROOT+'/vcsl/';C=ROOT+'/vsco/'
N={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def name2m(s,off=12):
    m=re.search(r'[-_]([a-gA-G])(#?)(-?\d)(?=[-_.])',s);return N[m[1].lower()]+(1 if m[2] else 0)+12*int(m[3])+off
def load(p):
    d,r=sf.read(p,dtype='float32',always_2d=True)
    if d.shape[1]==1:d=np.repeat(d,2,1)
    d=d[:,:2]
    if r!=SR:
        from math import gcd;g=gcd(r,SR);d=resample_poly(d,SR//g,r//g,axis=0).astype('float32')
    e=np.abs(d).max(1);k=int(np.argmax(e>.06*e.max()));return d[max(0,k-180):]
def f0(d,lo,hi):
    x=d.mean(1);a=int(.25*SR) if len(x)>SR else 0;x=x[a:a+int(.5*SR)];x=x-x.mean();F=np.fft.rfft(x*np.hanning(len(x)),2**17);ac=np.fft.irfft(np.abs(F)**2)
    a,b=int(SR/hi),int(SR/lo);return SR/(a+int(np.argmax(ac[a:b])))
class Inst:
    """pat の素材を、名前の音の高さで並べる。kind: sus（のばす）/ stc（短い）"""
    def __init__(s,pat,off=12,kind='sus',early=0.,width=1.,pan=0.,rel=.18):
        s.L={};s.rel=rel;s.early=early;s.kind=kind;s.pan=pan;s.width=width
        for p in sorted(sum([glob.glob(q) for q in ([pat] if isinstance(pat,str) else pat)],[])):s.L.setdefault(name2m(os.path.basename(p),off),[]).append(p)
        assert s.L,pat;s.c={};s.rr=0
    def get(s,m):
        k=min(s.L,key=lambda q:(abs(q-m),q));P=s.L[k];s.rr+=1;p=P[s.rr%len(P)]
        if (p,m) in s.c:return s.c[p,m]
        d=load(p);d=d[:int((16 if s.kind=='sus' else 6)*SR)];n=min(len(d),int((1.6 if s.kind=='sus' else .25)*SR));d=d/(np.sqrt((d[:n]**2).mean())+1e-9)*.1
        r=2**((m-k)/12)
        if abs(r-1)>1e-6:x=np.arange(0,len(d)-1,r);d=np.stack([np.interp(x,np.arange(len(d)),d[:,c]) for c in(0,1)],1)
        mid=d.mean(1,keepdims=True);d=mid+(d-mid)*s.width;g=(1-max(0,s.pan),1+min(0,s.pan));d=d*np.array([g[0],g[1]]);s.c[p,m]=d.astype('float32');return s.c[p,m]
class Mix:
    def __init__(s,T):s.n=int(T*SR);s.b={}
    def bus(s,k):return s.b.setdefault(k,np.zeros((s.n+SR*12,2),'float32'))
    def put(s,bus,d,t,v):
        i=int(t*SR);b=s.bus(bus)
        if i<0:i+=s.n
        e=min(len(b),i+len(d));b[i:e]+=d[:e-i]*v
    def note(s,bus,I,m,t,dur,v,atk=0.):
        d=I.get(m);n=int(dur*SR);r=int(I.rel*SR);t+=rng.normal(0,.004)-I.early
        if I.kind=='sus':
            n+=int(I.early*SR)
            if len(d)<n+r:   # 足りないときは、のびている所をなめらかにつないでくり返す
                a,b=int(len(d)*.45),int(len(d)*.8);x=int(.12*SR);w=np.linspace(0,1,x)[:,None];o=d[:b].copy()
                while len(o)<n+r:o=np.concatenate([o[:-x],o[-x:]*np.sqrt(1-w)+d[a:a+x]*np.sqrt(w),d[a+x:b]])
                d=o
            d=d[:n+r].copy();d[n:]*=np.linspace(1,0,r)[:,None]**1.6
            if atk:k=int(atk*SR);d[:k]*=np.linspace(0,1,k)[:,None]
        elif I.kind=='key' and len(d)>n+r:d=d[:n+r].copy();d[n:]*=np.linspace(1,0,r)[:,None]**2   # ピアノ：離したら止まる
        s.put(bus,d,t,v*(1+rng.normal(0,.04)))
def one(p,pk=.5,length=None,fade=.3):
    d=load(p);d=d/np.abs(d).max()*pk
    if length:n=int(length*SR);d=d[:n].copy();f=int(fade*SR);d[-f:]*=np.linspace(1,0,f)[:,None]
    return d
def filt(d,kind,f,order=2):return sosfilt(butter(order,f,kind,fs=SR,output='sos'),d,axis=0)
def shelf(d,f,db):return d+filt(d,'high',f,1)*(10**(db/20)-1)
def hall(T=2.8,pre=.022,seed=3):
    """石の広間の響き（作りもの）。高い音ほど早く消える"""
    g=np.random.default_rng(seed);n=int(T*1.3*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for lo,hi,k in((40,250,1.15),(250,1200,1.),(1200,4000,.72),(4000,12000,.42)):
        x=g.normal(size=(n,2));o+=filt(x,'band',(lo,hi))*np.exp(-6.9*t/(T*k))[:,None]
    o=np.concatenate([np.zeros((int(pre*SR),2)),o])
    for i in range(14):q=int((.008+g.random()*.075)*SR);o[q,g.integers(2)]+=g.choice([-1,1])*9*(1-q/SR/.1)
    return o/np.sqrt((o**2).sum()/2)
def loopwrap(d,n):
    o=d[:n].copy();r=d[n:]
    for i in range(0,len(r),n):q=r[i:i+n];o[:len(q)]+=q
    return o
MIXV=dict(brass=.66,str=.60,org=.50,choir=.62,drum=1.75,snr=2.6,metal=1.5,bell=1.9,trem=.75,str2=1.2,wood=.8,solo=.95,pluck=.9,key=.8,key2=.8,harp=.8,growl=1.55,low=.75)
WET=dict(brass=.30,str=.16,org=.30,choir=.42,drum=.20,snr=.25,metal=.25,bell=.45,trem=.35,str2=.3,wood=.32,solo=.34,pluck=.28,key=.3,key2=.42,harp=.3,growl=.22,low=.2)
def finish(X,out,air=4,comp=.28,drive=.72,room=1.,T=2.8,clean=0):
    """まぜて、響きをつけ、くり返しのつなぎ目が切れないように丸くつないで、書き出す"""
    B=X.b;L=X.n
    for k in B:
        d=B[k].astype('float64')
        if k=='brass':d=filt(d,'high',45);p=np.sqrt((d**2).mean())*5+1e-9;d=.55*d+.45*np.tanh(d/p*1.7)*p*.8;d=shelf(d,1800,6.5)
        if k in('low','growl') or clean and k=='solo':d=shelf(filt(d,'high',30),700,5)   # 小さなスピーカーでも聞こえるよう、うなりの倍音を立てる
        if k=='str':d=shelf(filt(d,'high',38),1600,5)
        if k=='choir':d=shelf(filt(d,'high',90),2200,4)
        if k=='org':d=shelf(filt(d,'high',28),1500,2)
        if k=='trem':d=shelf(filt(d,'high',250),3000,2)
        if k in('solo','str2','wood'):d=shelf(d,2500,2.5)
        if k=='drum':d=shelf(d,2500,7);d=d+.8*filt(d,'low',75)
        B[k]=d*MIXV[k]
    dry=sum(B.values());IR=hall(T);send=sum(B[k]*WET[k]*room for k in B);wet=np.stack([fftconvolve(filt(send,'high',110)[:,c],IR[:,c]) for c in(0,1)],1)
    m=np.zeros((max(len(dry),len(wet)),2));m[:len(dry)]+=dry;m[:len(wet)]+=wet;m=loopwrap(m,L);r=np.sqrt((m**2).mean())
    print({k:round(float(20*np.log10(np.sqrt((B[k]**2).sum()/L/2)/r+1e-9)),1) for k in B})
    m=np.concatenate([m,m,m[:SR]])   # 三周ぶん通して、まんなかだけ使う
    e=np.sqrt(np.maximum(1e-12,filt((m**2).mean(1),'low',3,1)));ref=np.percentile(e,80);g=np.minimum(1.6,(ref/np.maximum(e,ref*.2))**comp);m=m*g[:,None]
    m=shelf(m,3200,air);m=m/np.percentile(np.abs(m),99.7)*drive;m=np.where(np.abs(m)>.6,np.sign(m)*(.6+.36*np.tanh((np.abs(m)-.6)/.36)),m)
    P=int(.15*SR);sf.write(out[:-4]+'_pad.wav',m[L-P:2*L+P].astype('float32'),SR,subtype='PCM_16');sf.write(out,m[L:2*L].astype('float32'),SR,subtype='PCM_16')
