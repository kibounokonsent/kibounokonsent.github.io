# 店の素材。すべて継ぎ目なしの512角。albedo＝色、nr＝(法線x, 法線y, ざらつき)
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
N=512;R=np.random.default_rng(4);yy,xx=np.mgrid[0:N,0:N]/N
def noise(s,seed=0,ax=None):
    a=np.random.default_rng(seed).standard_normal((N,N));a=gf(a,s if ax is None else ax,mode='wrap');return a/a.std()
def fbm(seed,s0=40,o=5):
    t=0
    for i in range(o): t=t+noise(max(.6,s0/2**i),seed+i)*.55**i
    return t/np.std(t)
def nrm(h,k): gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(gx**2+gy**2+1);return -gx/l,gy/l
def hx(c): return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
L=[]
def add(rgb,h,k,rough): nx,ny=nrm(h,k);L.append((np.clip(rgb,0,1)*np.ones((N,N,3)),np.dstack([nx*.5+.5,ny*.5+.5,np.clip(rough*np.ones((N,N)),0,1)])))
def grid(nx,ny,gap,bev,off=0):  # タイルの高さ・番号・目地
    v=yy*ny;r=np.floor(v);u=xx*nx+(r%2)*off;c=np.floor(u)%nx;fu=u-np.floor(u);fv=v-r;d=np.minimum(np.minimum(fu,1-fu)/nx,np.minimum(fv,1-fv)/ny);return sm(gap,gap+bev,d),(r*31+c*17).astype(int),d
def var(id,seed,amp): t=np.random.default_rng(seed).standard_normal(4000)*amp;return t[id%4000]
g3=lambda a:a[...,None]
f=fbm(1)
add(np.ones(3)*.96+g3(f*.012),f*.1+noise(1,3)*.03,1.2,.55+f*.05)                                            #0 塗装
b=noise(1,5,(.6,60))*.6+noise(1,6,(1.2,160))*.5;s=fbm(7,60)
add(np.ones(3)*.80+g3(b*.03+s*.012),b*.25,.8,.30+b*.05+s*.045)                                               #1 ステンレス（横にヘアライン）
h,i,d=grid(4,8,.0035,.007,.5);wv=fbm(11,30);a=hx('#f1efe8')+g3(var(i,2,.018)+wv*.006);gr=hx('#a9a497')+g3(noise(1,8)*.03)
add(gr*(1-g3(h))+a*g3(h),h*1.6+wv*.05+var(i,9,.02),3.2,.78*(1-h)+.10*h+np.abs(wv)*.02)                        #2 サブウェイタイル
h,i,d=grid(4,4,.005,.007);p=fbm(21,16);a=hx('#8d4430')+g3(var(i,4,.035)+p*.028)+g3(noise(.7,24)*.02);gr=hx('#57504a')+g3(noise(1,8)*.03)
add(gr*(1-g3(h))+a*g3(h),h*1.2+p*.05+noise(1,25)*.04,2.6,.85*(1-h)+(.42+p*.06)*h)                             #3 厨房の赤い床タイル
h,i,d=grid(1,1,.0022,.003);a=hx('#d9d2c4')*np.ones((N,N,3));rr=np.random.default_rng(6)
from PIL import ImageDraw
im=Image.fromarray((np.clip(a+g3(fbm(31)*.008),0,1)*255).astype('uint8'));D=ImageDraw.Draw(im);P=['#a59a88','#efe9dc','#7f776b','#b98563','#fbf7ee','#c9bda8','#5f5a52']
for _ in range(1500):
    x,y=rr.uniform(0,N,2);s=rr.gamma(2,1.5)+1;q=rr.integers(4,7);an=np.sort(rr.uniform(0,6.28,q));pt=[(np.cos(t)*s*rr.uniform(.6,1.2),np.sin(t)*s*rr.uniform(.5,1))for t in an];c=P[rr.integers(0,7)]
    for ox in(-N,0,N):
        for oy in(-N,0,N): D.polygon([(x+ox+u,y+oy+v)for u,v in pt],fill=c)
a=np.asarray(im)/255.;add(hx('#8b8477')*(1-g3(h))+a*g3(h),h*.6,2,.7*(1-h)+(.16+np.abs(fbm(33))*.03)*h)         #4 客席のテラゾー
h,i,d=grid(4,4,.005,.008);ck=((np.floor(xx*4)+np.floor(yy*4))%2)[...,None];a=hx('#b3221a')*ck+hx('#f4eee0')*(1-ck)+g3(var(i,5,.015))
add(hx('#b9b2a4')*(1-g3(h))+a*g3(h),h*1.4+fbm(12,30)*.04,3,.8*(1-h)+.12*h)                                     #5 市松タイル
e=np.minimum(np.minimum(xx,1-xx),np.minimum(yy,1-yy));t=sm(.018,.021,e);p=noise(1.1,41);pit=sm(1.35,2.1,p)+sm(1.9,2.6,noise(2.2,42))
a=(hx('#e9e5db')+g3(noise(2,43)*.01)-g3(np.clip(pit,0,1)*.33))*g3(t)+hx('#f4f2ec')*(1-g3(t))*(1-.55*g3(sm(.014,.018,e)))
add(a,-np.clip(pit,0,1)*.7*t+(1-t)*.9,2.2,.9*t+.45*(1-t))                                                       #6 天井の吸音板（枠つき）
v=noise(1,51,(3.2,90))*.7+noise(1,52,(1,40))*.35;rg=np.sin((yy*9+noise(1,53,(20,70))*.35)*6.283);w=v*.5+rg*.35
add(hx('#a06a3c')+g3(w*.055)*np.array([1,.8,.55]),w*.12,1.2,.34+np.abs(v)*.04)                                 #7 木
c=noise(1,61,(70,1.2))*.5+noise(1.5,62)*.4;add(hx('#bd915f')+g3(c*.022),c*.15,1,.85)                             #8 段ボール
c=gf(np.random.default_rng(71).standard_normal((N,N)),2.2,mode='wrap');c/=c.std();c2=np.abs(c);add(np.ones(3)*.93-g3(np.exp(-c2*6)*.12),-np.exp(-c2*5)*.5,1.6,.36+np.exp(-c2*5)*.25) #9 レザー
c=fbm(81,50,7);add(hx('#8d8a84')+g3(c*.03+noise(.7,82)*.045),c*.1+noise(.8,83)*.14,1.5,.85)                     #10 コンクリート
z=np.abs((xx*8)%1-.5)*2;add(np.ones(3)*.72*(.25+.75*g3(sm(.15,.6,z))),z*3,1.4,.32)                                #11 換気扇のフィルター
c=noise(2.4,91)*.5+noise(5,92)*.3;add(np.ones(3)*.95+g3(fbm(93)*.012),c*.14,1.2,.62)                               #12 ローラー塗りの壁
q=np.hypot((xx*10)%1-.5,(yy*10)%1-.5);h=sm(.3,.36,q);add(hx('#1d1d1f')*(.3+.7*g3(h))+g3(noise(.8,95)*.008),h*1.6,2,.72)   #13 ゴムマット
n=len(L);Image.fromarray((np.vstack([a for a,_ in L])*255).astype('uint8')).save('game/art/albedo.webp',quality=86);Image.fromarray((np.vstack([b for _,b in L])*255).astype('uint8')).save('game/art/nr.webp',quality=90)
Image.fromarray((np.hstack([np.vstack([L[k][0]for k in range(j,n,7)][:2])for j in range(7)])*255).astype('uint8')).resize((1792,512)).save('/tmp/tex.png');print(n)
