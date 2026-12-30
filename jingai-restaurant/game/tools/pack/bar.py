"""酒の台（樽つき）と、古い血の瓶を作る。python3 bar.py 作業場所 → 作業場所/geo/a_bar.json, a_wbottle.json"""
import sys,json,base64,math,random
import numpy as np
W=sys.argv[1];R=random.Random(7);M={}
def add(mat,P,N,C,I):
    m=M.setdefault(mat,[[],[],[],[]]);b=len(m[0]);m[0]+=P;m[1]+=N;m[2]+=C;m[3]+=[i+b for i in I]
def box(mat,cx,cy,cz,sx,sy,sz,col,bev=.004,var=.12):
    c0=np.array(col)*(1+R.uniform(-var,var));h=np.array([sx,sy,sz])/2
    for a in range(3):
        for s in(-1,1):
            u,v=(a+1)%3,(a+2)%3;P=[];C=[]
            for i,j in((-1,-1),(1,-1),(1,1),(-1,1)):
                p=np.zeros(3);p[a]=s*h[a];p[u]=i*(h[u]-bev);p[v]=j*(h[v]-bev);P.append((p+[cx,cy,cz]).tolist());C.append((c0*(1 if a==1 and s>0 else .8 if j>0 or a==1 else .62)).tolist())
            n=[0,0,0];n[a]=s;add(mat,P,[n]*4,C,[0,1,2,0,2,3] if s>0 else [0,2,1,0,3,2])
def lathe(mat,prof,o,axis,col,seg=28,stripe=None,cap=0):
    """prof=[(軸の位置,半径)]。axis: 'y' か 'z'"""
    P=[];N=[];C=[];I=[]
    for k,(t,r) in enumerate(prof):
        a=prof[max(0,k-1)];b=prof[min(len(prof)-1,k+1)];dt,dr=b[0]-a[0],b[1]-a[1];L=math.hypot(dt,dr) or 1
        for i in range(seg+1):
            th=i/seg*2*math.pi;c,s=math.cos(th),math.sin(th);nr,nt=dt/L,-dr/L
            p=(r*c,t,r*s) if axis=='y' else (r*c,r*s,t);n=(nr*c,nt,nr*s) if axis=='y' else (nr*c,nr*s,nt)
            P.append([p[q]+o[q] for q in range(3)]);N.append(list(n));q=stripe(i,k,th) if stripe else 1;C.append([x*q for x in col(k) ] if callable(col) else [x*q for x in col])
    w=seg+1
    for k in range(len(prof)-1):
        for i in range(seg):
            a=k*w+i;b=a+1;c=a+w;d=c+1;I+=[a,c,b,b,c,d] if axis=='y' else [a,b,c,b,d,c]
    add(mat,P,N,C,I)
WD=(.20,.072,.030);DK=(.095,.034,.016);IR=(.022,.020,.022)
# 台
box('base|barwood',0,.055,0,1.40,.11,.42,DK);box('base|barwood',0,.50,0,1.46,.80,.46,WD);box('base|barwood',0,.918,.0,1.58,.044,.56,(.25,.095,.040));box('base|barwood',0,.885,.0,1.52,.022,.51,DK)
for x in(-.485,0,.485):
    box('base|barwood',x,.50,.232,.43,.66,.012,DK);box('base|barwood',x,.50,.242,.34,.56,.016,(.235,.086,.036));lathe('base|brass',[(0,.0),(.004,.013),(.016,.014),(.024,.0)],(x+.13,.56,.25),'z',(1,1,1),14)
for x in(-.735,.735):box('base|barwood',x,.50,.225,.05,.80,.03,(.24,.088,.038))
# 樽：板の筋、鉄の輪、鏡板
cx,cy=-.46,1.335;Ln=.42;pr=[(-Ln/2+Ln*k/12,.135+.042*math.sin(math.pi*k/12)) for k in range(13)];sv=[R.uniform(.72,1.2) for _ in range(20)]
lathe('base|barwood',pr,(cx,cy,-.02),'z',(.36,.165,.072),60,lambda i,k,t:sv[i//3%20]*(.55 if i%3==0 else 1))
for t in(-.185,-.10,.10,.185):
    r=.135+.042*math.sin(math.pi*(t+Ln/2)/Ln);lathe('base|iron',[(t-.012,r+.001),(t-.011,r+.005),(t+.011,r+.005),(t+.012,r+.001)],(cx,cy,-.02),'z',IR,40)
lathe('base|barwood',[(Ln/2-.018,.128),(Ln/2-.018,.0001)],(cx,cy,-.02),'z',(.30,.135,.058),40,lambda i,k,t:.8+.25*math.sin(math.cos(t)*18))
for z in(-.14,.10):box('base|barwood',cx,1.055,z,.36,.23,.05,DK);box('base|barwood',cx-.13,1.19,z,.09,.09,.05,DK);box('base|barwood',cx+.13,1.19,z,.09,.09,.05,DK)
lathe('base|brass',[(0,.016),(.10,.013),(.11,.017),(.125,.017),(.13,.0)],(cx,1.255,.165),'z',(1,1,1),16);lathe('base|brass',[(-.055,.009),(0,.012),(.018,.012),(.022,.006),(.06,.005),(.062,.014),(.07,.014),(.072,.0)],(cx,1.255,.262),'y',(1,1,1),14)
# 奥の古い瓶（立てたもの）
def bottle(o,mat='base|darkglass',dust=1.,sc=1.,seal=True):
    pf=[(.0,.0),(.002,.036),(.01,.038),(.18,.038),(.205,.031),(.225,.018),(.24,.0145),(.285,.0135),(.287,.016),(.297,.016),(.299,.0)]
    lathe(mat,[(a*sc,b*sc) for a,b in pf],o,'y',lambda k:(.016*dust,.020*dust,.011*dust),24,lambda i,k,t:1+.35*math.sin(t*3+k))
    if seal:lathe('base|wax',[(.262*sc,.0152*sc),(.287*sc,.0172*sc),(.300*sc,.0165*sc),(.302*sc,.0)],o,'y',(.22,.008,.014),18,lambda i,k,t:1+.15*math.sin(t*5))
    P=[];N=[];C=[];I=[];n=10
    for j in range(2):
        for i in range(n+1):
            th=math.pi/2-.95+1.9*i/n;r=.0386*sc;P.append([o[0]+r*math.cos(th),o[1]+(.055+.085*j)*sc,o[2]+r*math.sin(th)]);N.append([math.cos(th),0,math.sin(th)]);C.append([.42*(1-.25*(1-j)),.33*(1-.25*(1-j)),.20*(1-.25*(1-j))])
    for i in range(n):I+=[i,i+n+1,i+1,i+1,i+n+1,i+n+2]
    add('base|label',P,N,C,I)
for x,z in((-.09,-.17),(.0,-.18),(.09,-.17),(.18,-.18)):bottle((x,.94,z),dust=R.uniform(.8,1.7))
# 氷の桶
lathe('base|brass',[(0,.0),(.0,.075),(.015,.08),(.15,.105),(.165,.112),(.172,.108),(.165,.098),(.10,.09)],(.52,.94,-.08),'y',(1,1,1),30)
for k in range(16):
    a=R.random()*6.28;d=R.random()*.07;box('base|ice',.52+math.cos(a)*d,1.075+R.random()*.02,-.08+math.sin(a)*d,.03,.03,.03,(.42,.50,.56),.006,.3)
def save(n):
    o=[]
    for k,(P,N,C,I) in M.items():
        f=lambda a:base64.b64encode(np.array(a,dtype='<f4').tobytes()).decode();C4=[c+[1] for c in C];o.append({'n':k,'id':True,'a':{'position':[3,f(P)],'normal':[3,f(N)],'color':[4,f(np.clip(C4,0,1))]},'ix':base64.b64encode(np.array(I,dtype='<u4').tobytes()).decode()})
    json.dump(o,open(f'{W}/geo/{n}.json','w'));print(n,sum(len(m[3])//3 for m in M.values()),'三角');M.clear()
save('a_bar');bottle((0,0,0),dust=1.5,seal=False);save('a_wbottle')
