# エイリアスの大地の肌：沈み積もった闇のうねりと、四つの川が地にこぼす光（真上から見た円。向きは world.js の RIVERS に合わせる）
import numpy as np,cv2,os,re
from PIL import Image
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');N=1024;r=np.random.RandomState(4)
def fbm(sx,sy,o=6,seed=0):
    q=np.random.RandomState(seed);a=np.zeros((N,N),np.float32);k=1.
    for i in range(o):
        n=2**i;a+=k*cv2.resize(q.rand(int(sy*n)+3,int(sx*n)+3).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC);k*=.52
    return (a-a.min())/(a.max()-a.min())
y,x=np.mgrid[0:N,0:N].astype(np.float32);X=(x-N/2)/(N/2);Y=(y-N/2)/(N/2);rr=np.hypot(X,Y);th=np.arctan2(Y,X)
# 中心へ巻き込むうねり
w1,w2=fbm(3,3,5,1)-.5,fbm(3,3,5,2)-.5;t=th+1.5*np.log(rr+.12)+w1*1.1;u=(np.cos(t)*rr*.5+.5+w2*.1)*N;v=(np.sin(t)*rr*.5+.5+w1*.1)*N
h=cv2.remap(fbm(5,5,7,3),u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
gx=cv2.Sobel(cv2.GaussianBlur(h,(0,0),1.6),cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(cv2.GaussianBlur(h,(0,0),1.6),cv2.CV_32F,0,1,ksize=3)
lit=np.clip(-(gx*X+gy*Y)/(rr+.05)*9,-.6,1.4)                      # 真ん中の柱の光に照らされる
base=.055+.10*np.clip(h-.35,0,1)
col=np.dstack([base*.78,base*.86,base*1.12])
fall=np.exp(-(rr/.42)**1.5)
col+=(np.clip(lit,0,2)*(.05+.34*fall))[...,None]*np.float32([.80,.88,1.])+(fall**2*.16)[...,None]*np.float32([.9,.95,1.])
js=open(R+'/assets/js/world.js').read();i=js.index('RIVERS = [');blk=js[i:js.index('];',i)]
for a,c in zip(re.findall(r'angle:\s*(-?[\d.]+)',blk),re.findall(r'color:\s*"#([0-9a-fA-F]{6})"',blk)):
    a=np.radians(float(a));c=np.float32([int(c[q:q+2],16)/255 for q in(0,2,4)]);al=X*np.cos(a)+Y*np.sin(a);ac=-X*np.sin(a)+Y*np.cos(a)
    g=(al>0)*np.minimum(1,al*5)*(np.exp(-np.abs(ac)/.05)*.34+np.exp(-np.abs(ac)/.17)*.22);sh=np.clip(-(gx*-np.sin(a)+gy*np.cos(a))*np.sign(ac)*8,-.5,1.5)
    col+=(g*(.55+.9*np.clip(sh+.3*h,0,2)))[...,None]*c
A=np.clip((1-rr)/.035,0,1)*(.92-.25*fall)
o=np.dstack([np.clip(col+(r.rand(N,N)[...,None]-.5)*.006,0,1)*255,A*255]).astype(np.uint8);Image.fromarray(o).save(R+'/assets/images/map-ground.webp',quality=74,alpha_quality=60,method=6);print(os.path.getsize(R+'/assets/images/map-ground.webp'))
for k,cx,cy,W in(('fronz',.5,.60,.82),('misseo',.5,.55,.9)):
    f=f'/tmp/sc_{k}.png'
    if not os.path.exists(f):continue
    m=cv2.imread(f)[...,::-1].astype(np.float32);H0,W0=m.shape[:2];w=int(W0*W);hh=int(w*.56);x0=int(W0*cx-w/2);y0=max(0,min(H0-hh,int(H0*cy-hh/2)));m=cv2.resize(m[y0:y0+hh,x0:x0+w],(640,358),interpolation=cv2.INTER_AREA)
    yy,xx=np.mgrid[0:358,0:640];d=np.hypot((xx-320)/320,(yy-179)/179);a=np.clip((1-d)/.35,0,1);Image.fromarray(np.dstack([np.clip(m*1.12,0,255),a*a*(3-2*a)*255]).astype(np.uint8)).save(R+f'/assets/images/map-{k}.webp',quality=80,method=6)
