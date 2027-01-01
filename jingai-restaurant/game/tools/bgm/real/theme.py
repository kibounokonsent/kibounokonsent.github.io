"""店のテーマ「忘れもののワルツ」を、録音された楽器で弾く。六つの重ね（b ピアノとオルゴール、v ヴァイオリン、c チェロの答え、p のばす弦と低音、f 弦の合奏・ハープ・ホルン、o 物語のあと）に分けて書き出し、
   夜ごとの混ぜぐあい（MIX）で、第一夜〜第十夜・物語のあとの十一通りにする。録音はすべて CC0（宣伝にも使える）。はじめと終わりだけ、蓄音機のラッパごしの細い音になる。使い方：python3 theme.py 出力先"""
import sys,json;from smp import *
OUT=sys.argv[1];J=json.load(open(OUT+'/pieces.json'));CHD=J['CHD'];rnd=np.random.default_rng(11);Sx=lambda p,**k:Inst(S+p,**k);Zx=lambda p,off=12,**k:Inst(C+'Strings/'+p,off=off,**k);st=dict(kind='stc',early=.01)
K=glob.glob(V+'**/Upright Piano, Knight/Sustains',recursive=True)[0]
I=dict(pn=Inst(K+'/*vl2_rr1_[A-G]*[0-9].wav',off=24,kind='key',rel=.35),pl=Inst(K+'/*vl1_rr1_[A-G]*[0-9].wav',off=24,kind='key',rel=.35),ce=Sx('Celeste/*soft*',pan=-.1,**st),   # チェレスタだけは sso の箱に入っているが、もとは CC0（freesound の stamperadam）,
 # ここから下は VSCO 2 CE（CC0）。この曲は広告にも使えるように、CC0 の録音だけで弾く（Sonatina の CC Sampling Plus の音は入れない）
 sv=Zx('Solo Violin/Arco Vib/*_f.wav',early=.05),v1=Zx('Violin Section/susVib/*_v2*',24,early=.05,pan=-.25),v2=Zx('Violin Section/susVib/*_v1*',24,early=.05,pan=-.02),vs=Zx('Viola Section/susvib/*_v2_*',24,early=.05,pan=.12),cs=Zx('Cello Section/susvib/*_v1_*',24,early=.05,pan=.2),sc=Zx('Cello Section/susvib/*_v3_*',24,early=.05),
 bp=Zx('Solo Contrabass/Pizz/*_v*',24,pan=.1,**st),bs=Zx('Solo Contrabass/SusVib/*_v1_*',24,early=.05,pan=.15),cp=Zx('Cello Section/pizzT/*_v2_*',24,pan=.1,**st),vp=Zx('Violin Section/Pizz/*_v1_*',24,pan=-.15,**st),ha=Zx('Harp/*',pan=-.25,**st),fl=Inst(C+'Woodwinds/Flute/susvib/*',off=24,early=.03,pan=.1),
 hm=Inst([C+'Brass/F Horn/sus/*_v2_1.wav',C+'Brass/F Horn/sus/*4_v1_1.wav'],off=24,early=.05,pan=-.15),wo=Inst(C+'Woodwinds/Clarinet/susLong/*_v2_*',off=24,early=.06,rel=.3,pan=-.1))
class Timp:   # 名前に音の高さがないので、測った高さで並べる
    F={1:40.87,2:34.48,3:37.29,4:39.97,5:42.14}
    def get(s,m):
        k=min(s.F,key=lambda i:abs(s.F[i]-m));d=one(sorted(glob.glob(C+f'Percussion/Timpani/Timpani{k}_Hit_v1_rr*'))[0],.5);r=2**((m-s.F[k])/12);x=np.arange(0,len(d)-1,r);return np.stack([np.interp(x,np.arange(len(d)),d[:,c]) for c in(0,1)],1).astype('float32')*.45
Tp=Timp()
STEM='bvcpfo';M={k:Mix(215) for k in STEM};N=lambda s,i,m,t,l,v:M[s].note('x',I[i],m,t,l,v)
mx=lambda a,u:a[0]+(a[1]-a[0])*u if a else 0
T=0;sect=[];NT=[];hot=[]
for zi,z in enumerate(J['SCORE']):
    n=len(z['c']);tr=z.get('tr',0);sect.append(round(T,2))
    for b in range(n):
        u=(b+.5)/n;G=mx(z['g'],u);last=b==n-1;W=lambda k:mx(z['acc'].get(k),u);by=z['by'][b] if isinstance(z['by'],list) else z['by'];sp=60/mx(z['bpm'],u);ru=z['rit'] if last and z.get('rit') else 1.02 if b%4==3 else 1
        at=lambda q:sp*3*(q/3*(1+(ru-1)*q/3));sw=G*(.90+.10*np.sin(np.pi*(b%8+.6)/8));c=CHD.get(z['c'][b])
        if c:
            lo=c[0]+tr;vo=[x+tr for x in c[1]];Pa,A,Sg,Q,H=(W(k) for k in('pah','arp','str','run','thin'));low=min(1,Pa+A+H*.85)
            N('b','pn',lo,T,at(3)*.95 if A>.3 else at(1.2),1.0*G*low);lo>=40 and N('b','pl',lo-12,T,at(3)*.9 if A>.3 else at(1.1),.5*G*low)
            N('p','bp',lo if lo<48 else lo-12,T,1,.80*G*max(Pa,H*.6));N('p','cp',lo,T,1,.55*G*Pa)
            if Pa>.02:
                for q,a in((1,.50),(2,.40)):
                    for i,x in enumerate(vo):N('b','pl',x,T+at(q)-(.022 if q==1 else 0)+i*.006,at(.55),a*G*Pa)
                    for x in vo[1:]:N('f','vp',x if x>=55 else x+12,T+at(q),1,.36*G*Pa)
            if A>.02:
                S5=[vo[0],vo[1],vo[2],vo[1]+(12 if b%2 else 0),vo[0]+(12 if b%2 else 0)]
                for i,x in enumerate(S5):N('b','pl',x,T+at((i+1)/2)+rnd.random()*.01,at(1.4),(.50 if i%2 else .42)*A*G)
                for i,x in enumerate([vo[0],vo[1],vo[2],vo[0]+12,vo[1]+12,vo[2]+12]):N('f','ha',x,T+at(i/2),1,.42*A*G)
            if Sg>.02:
                for x in vo:N('p','vs',x,T,at(3),.36*Sg*G)
                N('p','cs',lo if lo>=41 else lo+12,T,at(3),.40*Sg*G);N('p','bs',lo-12 if lo>=40 else lo,T,at(3),.34*Sg*G)
                if zi in(8,9,10,11,12):N('p','v2',vo[2]+(12 if vo[2]<60 else 0),T,at(3),.30*Sg*G)
            if Q>.02:
                for i,x in enumerate([vo[0]+12,vo[1]+12,vo[2]+12,vo[1]+12,vo[0]+12,vo[2]]):N('b','pl',x,T+at(i/2),at(.6),.34*G*Q);N('f','ha',x,T+at(i/2),1,.40*G*Q)
                if b%2==0:M['f'].put('x',Tp.get(lo if lo<48 else lo-12),T,.9*G*Q)
            if H>.02:N('b','pl',vo[1],T+at(1),at(.8),.40*G*H);N('b','pl',vo[2],T+at(2),at(.8),.32*G*H)
        def run(m,by,vol,main):
            q=0
            for i in range(0,len(m),2):
                x,l=m[i],m[i+1]
                if x:
                    y=x+tr;t=T+at(q)+rnd.random()*.008;D=at(q+l)-at(q);v=vol*sw*(1.06 if q==0 else 1);top='V' in by;vi='v' in by or top
                    if main:
                        NT.append([round(t,2),round(D,2),y,2 if 'arp' in z['acc'] and zi in(6,7,8,9) else 0 if zi in(0,13,14) else 1])
                        if 'p' in by or vi:N('b','pn',y,t,min(2.6,D*1.25),(1.05 if not vi else .74)*v);top and N('b','pl',y-12,t,min(2.2,D*1.2),.42*v)
                        if 't' in by:N('b','ce',y+12 if y+12<=96 else y,t,1,(.92 if by=='t' else .5)*v)
                        if vi:N('v','sv',y,t,D*.99,1.0*v)
                        if top:N('f','v1',y,t,D*.98,.85*v);N('f','v2',y-12,t,D*.98,.6*v);N('f','vs',y-12,t,D*.98,.45*v);N('f','ce',y+12 if y+12<=96 else y,t,1,.28*v)
                        elif vi and zi in(3,4,7,8,9,10):N('f','v1',y,t,D*.98,.42*v);N('f','vs',y-12,t,D*.98,.30*v)
                        if zi in(8,9,11,12):N('f','hm',y-12 if y-12<=74 else y-24,t,D*.98,.30*v)
                        if zi in(1,2) or zi in(6,7) :N('o','ce',y+12 if y+12<=96 else y,t,1,.55*v)
                        if zi in(8,9,11,12):N('o','wo',y if 67<=y<=84 else y-12 if y>84 else y+12,t,D,.40*v);N('o','fl',y+12 if y<=80 else y,t,D*.97,.28*v)
                    else:N('c','sc',y,t,D*.99,1.0*v);z.get('kv') and N('f','cs',y,t,D*.98,.5*v);z.get('kv') and N('f','hm',y,t,D*.98,.34*v)
                q+=l
        run(z['m'][b],by,1,1)
        if z.get('k') and z['k'][b]:run(z['k'][b],'c',z.get('kv',1)*.9,0)
        T+=at(3)
L=int(T*SR);END=T
# 蓄音機のラッパごし（1）から、店いっぱいの音（0）へ。終わりでまた細くなる
t=np.arange(L)/SR;a0,a1=sect[1]-1.,sect[1]+5.5;z0,z1=sect[13]+4,sect[14]+1.5
w=np.clip(1-(t-a0)/(a1-a0),0,1);w=np.maximum(w,np.clip((t-z0)/(z1-z0),0,1));w=(w*w*(3-2*w))[:,None]
IR=hall(2.2,.018);IR[:,1]*=1;WETS=dict(b=.24,v=.32,c=.26,p=.24,f=.32,o=.42);LV=dict(b=1.,v=.86,c=.80,p=.98,f=.76,o=.75);o={}
for k in STEM:
    d=M[k].b['x'][:L+SR*12].astype('float64')
    if k=='b':d=shelf(shelf(d,2200,3),200,-1)
    if k=='v':d=shelf(d,3000,-1.5)
    if k=='c':d=shelf(d,2300,3.5)
    if k in'pf':d=shelf(filt(d,'high',34),2600,.5 if k=='f' else 3)
    if k=='p':d=d+1.1*filt(d,'low',130)   # 低音の厚み
    if k=='b':d=d+.5*filt(d,'low',150)
    s_=filt(d,'high',140);wet=np.stack([fftconvolve(s_[:,c],IR[:,c]) for c in(0,1)],1);m=np.zeros((max(len(d),len(wet)),2));m[:len(d)]+=d;m[:len(wet)]+=wet*WETS[k];m=loopwrap(m,L)
    q=np.concatenate([m,m]);g=filt(filt(q,'high',290),'low',2700);g=g.mean(1,keepdims=True)*2.5;g=np.repeat(g,2,1)[L:];o[k]=(m*(1-w)+g*w)*LV[k]
#          第一 二   三   四   五   六   七   八   九   十   物語のあと
MIX=dict(b=[1.15,1.05,1.,.95,.92,.9,.88,.86,.85,.85,.85],v=[0,.85,.95,1,1,1,1,1,1,1,1],c=[0,0,.75,.85,.95,1,1,1,1,1,1],p=[0,0,0,.45,.7,.9,1,1,1,1,1],f=[0,0,0,0,0,.25,.45,.65,.82,1,1],o=[0]*10+[1])
rows=[]
for i in range(11):
    y=sum(o[k]*MIX[k][i] for k in STEM);g=.72/np.percentile(np.abs(y),99.7);r=np.sqrt((y**2).mean())*g;rows.append({k:round(MIX[k][i]*g,4) for k in STEM if MIX[k][i]});print(i,round(20*np.log10(r),1))
    y=y*g;y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.36*np.tanh((np.abs(y)-.6)/.36)),y);sf.write(f'{OUT}/theme{i}.wav',y.astype('float32'),SR,subtype='PCM_16')
pk=max(np.abs(o[k]).max() for k in STEM);PP=int(.15*SR)
for k in STEM:e=.9/np.abs(o[k]).max();q=np.concatenate([o[k][-PP:],o[k],o[k][:PP]])*e;sf.write(f'{OUT}/theme_{k}_pad.wav',q.astype('float32'),SR,subtype='PCM_16');[r.__setitem__(k,round(r[k]/e,4)) for r in rows if k in r]
json.dump(dict(d=L/SR,g=rows),open(OUT+'/theme_mix.json','w'));json.dump(dict(k='theme',d=round(L/SR,2),s=[sect[i] for i in(0,1,3,6,8,10,11,13)],n=NT),open(OUT+'/theme.json','w'))
