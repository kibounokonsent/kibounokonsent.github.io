"""床（板の間とじゅうたん carpet.svg・窓の前のラグ rug.svg）を作るプログラム：python3 tools/scenery/make_floor.py"""
import math,random,os
from paint import auto
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","")
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def star(x,y,r,k=.55): # 四芒星（床にねているので縦をつぶす）
    a=r;b=r*k; return f"M{f(x)} {f(y-b)}Q{f(x)} {f(y)} {f(x+a)} {f(y)}Q{f(x)} {f(y)} {f(x)} {f(y+b)}Q{f(x)} {f(y)} {f(x-a)} {f(y)}Q{f(x)} {f(y)} {f(x)} {f(y-b)}Z"
def petals(x,y,n,r,w,k,rot=0):
    d=''
    for i in range(n):
        t=2*math.pi*i/n+rot; P=lambda a,b:(x+(math.cos(t)*a-math.sin(t)*b),y+(math.sin(t)*a+math.cos(t)*b)*k)
        p0=P(r*.18,0);p1=P(r*.6,w);p2=P(r,0);p3=P(r*.6,-w)
        d+=f"M{f(p0[0])} {f(p0[1])}Q{f(p1[0])} {f(p1[1])} {f(p2[0])} {f(p2[1])}Q{f(p3[0])} {f(p3[1])} {f(p0[0])} {f(p0[1])}Z"
    return d
def crescent(x,y,r,k):
    a=[];N=22
    for i in range(N+1):
        t=math.radians(-62+(304)*i/N)+math.pi*0; a.append((x+math.cos(t+.1)*r,y+math.sin(t+.1)*r*k))
    cx=x+r*.36
    pts='M'+'L'.join(f"{f(px)} {f(py)}" for px,py in a)
    return pts+f"A{f(r*.8)} {f(r*.8*k)} 0 1 0 {f(a[0][0])} {f(a[0][1])}Z"
T={'main':dict(d='#0f1a42',m='#22336f',e='#0b1232',a='#3b4f9c',g='#d6b062',g2='#f0d79a',w=['#7b5439','#6f4a32','#83593c','#664329'],wd='#3b2519',base='#6c4a33'),
 'east':dict(d='#350d17',m='#641f30',e='#270810',a='#9a4a4c',g='#d6a85a',g2='#f3cf92',w=['#6b382c','#5f3026','#743f30','#56291f'],wd='#2c120e',base='#5a2f26'),
 'west':dict(d='#0b0d33',m='#1d2162',e='#070822',a='#474d9e',g='#b9b8c4',g2='#eceaf6',w=['#474a63','#3e4159','#4f526c','#363950'],wd='#1b1d2e',base='#3a3c52')}
def tile(c):
    r=random.Random(4);W=720;s=''
    s+=f'<rect width="{W}" height="164" fill="{c["wd"]}"/>'
    # 板張り：手前ほど幅が広い
    for y,h in [(20,8),(28,10),(38,12),(50,15),(65,14),(148,17)]:
        x=-r.uniform(20,120); first=x
        while x<W:
            w=r.uniform(150,240)
            if W-(x+w)<60: w=W-x+(-first)
            col=r.choice(c['w']); s+=f'<rect x="{f(x)}" y="{y+.5}" width="{f(w-1)}" height="{h-1}" fill="{col}"/>'
            gy=y+h*r.uniform(.35,.7); s+=f'<path d="M{f(x+12)} {f(gy)}q{f(w*.3)} {f(-h*.18)} {f(w*.8)} 0" stroke="#000" stroke-opacity=".16" fill="none"/>'
            x+=w
    s+=f'<rect y="20" width="{W}" height="58" fill="url(#sh)"/><path d="M0 51H{W}" stroke="#fff" stroke-opacity=".07"/>'
    # はば木
    s+=f'<rect width="{W}" height="20" fill="{c["base"]}"/><path d="M0 3H{W}" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/><path d="M0 14H{W}M0 19H{W}" stroke="#000" stroke-opacity=".35" stroke-width="2"/>'
    # じゅうたん
    s+=f'<rect y="69" width="{W}" height="86" fill="{c["d"]}"/><rect y="84" width="{W}" height="46" fill="url(#fd)"/>'
    m=''
    for i in range(6):
        x=i*120
        m+=f'<path d="M{x} 107C{x+22} 107 {x+36} 86 {x+60} 86S{x+98} 107 {x+120} 107S{x+84} 128 {x+60} 128S{x+22} 107 {x} 107Z" fill="{c["d"]}" fill-opacity=".45" stroke="{c["a"]}" stroke-width="2"/><path d="M{x+13} 107C{x+30} 105 {x+42} 91 {x+60} 91S{x+92} 105 {x+107} 107S{x+78} 123 {x+60} 123S{x+30} 109 {x+13} 107Z" fill="none" stroke="{c["g"]}" stroke-width=".9" opacity=".6"/>'
        m+=f'<path d="{petals(x+60,107,8,25,5.5,.5)}" fill="{c["a"]}"/>'
        m+=(f'<path d="{crescent(x+59,107,11,.8)}" fill="{c["g2"]}"/>' if i%2==0 else f'<path d="{star(x+60,107,15)}" fill="{c["g2"]}"/>')
        m+=f'<path d="{star(x,107,8)}" fill="{c["g"]}"/>'
        for yy,sg in ((84,1),(130,-1)): m+=f'<path d="M{x-24} {yy}Q{x-10} {yy+sg*3} {x} {yy+sg*13}Q{x+10} {yy+sg*3} {x+24} {yy}Z" fill="{c["a"]}" opacity=".8"/><path d="M{x-9} {yy}Q{x} {yy+sg*2} {x} {yy+sg*8}Q{x} {yy+sg*2} {x+9} {yy}Z" fill="{c["g"]}" opacity=".85"/>'
    s+=f'<g clip-path="url(#cf)">{m}</g>'
    # 奥の縁・手前の縁（手前のほうが幅広く見える）
    L=lambda y,w,o,col=c['g']:f'<path d="M0 {y}H{W}" stroke="{col}" stroke-width="{w}" opacity="{o}"/>'
    s+=L(71.2,1.6,.9)+L(83.4,1.4,.85)+L(130.6,1.8,.9)+L(150.6,2,.9)+L(73.6,.7,.5)+L(133,.8,.5)+L(148.2,.8,.5)
    for i in range(18):
        x=i*40+20; s+=f'<path d="M{x-14} 78.6Q{x-7} 75 {x} 78.6Q{x-7} 81 {x-14} 78.6ZM{x+14} 78.6Q{x+7} 75 {x} 78.6Q{x+7} 81 {x+14} 78.6Z" fill="{c["a"]}"/><circle cx="{x}" cy="78.6" r="1.3" fill="{c["g2"]}"/>'
    s+=f'<path d="M0 140.6'+''.join(f'q15 {-9 if i%2 else 9} 30 0' for i in range(24))+f'" fill="none" stroke="{c["a"]}" stroke-width="1.8"/>'
    for i in range(12):
        x=i*60; sg=1
        s+=f'<path d="M{x+15} 145Q{x+20} 136 {x+31} 137Q{x+26} 144 {x+15} 145ZM{x+45} 136Q{x+40} 145 {x+29} 144.5Q{x+34} 137.5 {x+45} 136Z" fill="{c["a"]}"/>'
        s+=f'<ellipse cx="{x}" cy="140.6" rx="9" ry="5.4" fill="{c["e"]}" stroke="{c["g"]}" stroke-width="1.2"/><path d="{star(x,140.6,6.5,.6)}" fill="{c["g2"]}"/>'
    s+=f'<ellipse cx="720" cy="140.6" rx="9" ry="5.4" fill="{c["e"]}" stroke="{c["g"]}" stroke-width="1.2"/><path d="{star(720,140.6,6.5,.6)}" fill="{c["g2"]}"/>'
    s+=f'<rect y="152" width="{W}" height="3.4" fill="{c["e"]}"/><rect y="155" width="{W}" height="5" fill="#000" opacity=".35"/><rect y="69" width="{W}" height="86" fill="url(#pl)"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="722" height="164.46" viewBox="0 0 722 164.46"><defs><linearGradient id="fd" x2="0" y2="1"><stop offset="0" stop-color="{c["d"]}"/><stop offset=".6" stop-color="{c["m"]}"/><stop offset="1" stop-color="{c["m"]}"/></linearGradient><linearGradient id="sh" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".5" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".05"/></linearGradient><linearGradient id="pl" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset=".55" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient><clipPath id="cf"><rect y="84" width="720" height="46"/></clipPath></defs><g transform="scale(1.00278)">{s}</g></svg>'
def rug(c,kind):
    # 奥がせまい台形（床にねかせた1枚のラグ）。両はしに房
    X=lambda u,v:470+(u*(372+48*v)); Y=lambda v:8+88*v
    quad=lambda a,b0,b1:f"M{f(X(-a,b0))} {f(Y(b0))}L{f(X(a,b0))} {f(Y(b0))}L{f(X(a,b1))} {f(Y(b1))}L{f(X(-a,b1))} {f(Y(b1))}Z"
    s='<path d="'+quad(1.02,.02,1.08)+'" fill="#000" opacity=".35"/>'
    fr=''
    for i in range(27):
        v=(i+.5)/27
        for sg in(-1,1): fr+=f'M{f(X(sg,v))} {f(Y(v))}q{f(sg*11)} {f(1.5)} {f(sg*(20+3*v+(i%3)))} {f(3+(i%2))}'
    s+=f'<path d="{fr}" stroke="{c["g2"]}" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="{fr}" stroke="#000" stroke-opacity=".22" stroke-width=".6" fill="none"/>'
    s+=f'<path d="{quad(1,0,1)}" fill="{c["e"]}"/><path d="{quad(.985,.03,.965)}" fill="none" stroke="{c["g"]}" stroke-width="2"/><path d="{quad(.965,.07,.93)}" fill="{c["m"]}"/>'
    # 縁の葉と小花
    for v,k,n in((.125,.8,26),(.87,1.1,22)):
        for i in range(n):
            u=-.93+1.86*(i+.5)/n;x,y=X(u,v),Y(v);w=11*k
            s+=f'<path d="M{f(x-w)} {f(y)}Q{f(x-w*.5)} {f(y-3.4*k)} {f(x)} {f(y)}Q{f(x-w*.5)} {f(y+3.4*k)} {f(x-w)} {f(y)}ZM{f(x+w)} {f(y)}Q{f(x+w*.5)} {f(y-3.4*k)} {f(x)} {f(y)}Q{f(x+w*.5)} {f(y+3.4*k)} {f(x+w)} {f(y)}Z" fill="{c["a"]}"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(1.7*k)}" fill="{c["g2"]}"/>'
    for i in range(5):
        v=.26+.12*i
        for sg in(-1,1): s+=f'<path d="{star(X(sg*.935,v),Y(v),7,.5)}" fill="{c["g"]}"/>'
    s+=f'<path d="{quad(.905,.19,.8)}" fill="{c["d"]}" stroke="{c["g"]}" stroke-width="1.8"/><path d="{quad(.89,.225,.765)}" fill="none" stroke="{c["g"]}" stroke-width=".8" opacity=".6"/>'
    cx,cy,k=470,Y(.5),.2
    # 四すみの飾りと、ちりばめた星
    for sg in(-1,1):
        for v0,sv in((.235,1),(.755,-1)):
            a=X(sg*(.875 if sv>0 else .845),v0);y=Y(v0); s+=f'<path d="M{f(a)} {f(y)}h{f(-sg*86)}q{f(sg*14)} {f(sv*9)} {f(sg*44)} {f(sv*9)}q{f(sg*30)} 0 {f(sg*42)} {f(sv*13)}Z" fill="{c["a"]}" opacity=".85"/>'
        for du,v,r in((.42,.5,15),(.6,.36,8),(.6,.64,8),(.72,.5,11),(.5,.3,5),(.5,.7,5)): s+=f'<path d="{star(X(sg*du,v),Y(v),r,.42)}" fill="{c["g2"] if r>9 else c["g"]}"/>'
    # まんなかの円い模様
    s+=f'<path d="{petals(cx,cy,16,150,10,k)}" fill="{c["a"]}"/><path d="{petals(cx,cy,16,138,5,k,math.pi/16)}" fill="{c["g"]}" opacity=".9"/><ellipse cx="{cx}" cy="{f(cy)}" rx="104" ry="{f(104*k)}" fill="{c["m"]}" stroke="{c["g"]}" stroke-width="2"/><ellipse cx="{cx}" cy="{f(cy)}" rx="96" ry="{f(96*k)}" fill="none" stroke="{c["g"]}" stroke-width=".8" opacity=".7"/>'
    if kind=='main': s+=f'<path d="{crescent(cx-6,cy,68,k)}" fill="{c["g2"]}"/><path d="{star(cx+36,cy-1,20,.3)}" fill="{c["g2"]}"/>'
    elif kind=='east': s+=f'<path d="{petals(cx,cy,12,84,6,k)}" fill="{c["g"]}"/><ellipse cx="{cx}" cy="{f(cy)}" rx="36" ry="{f(36*k)}" fill="{c["g2"]}"/><ellipse cx="{cx}" cy="{f(cy)}" rx="78" ry="{f(78*k*.55)}" fill="none" stroke="{c["g2"]}" stroke-width="2.4" transform="rotate(-4 {cx} {f(cy)})"/><circle cx="{cx+72}" cy="{f(cy-9)}" r="4" fill="{c["g2"]}"/>'
    else: s+=f'<path d="{star(cx,cy,88,.24)}" fill="{c["g2"]}"/><path d="{petals(cx,cy,4,60,9,k,math.pi/4)}" fill="{c["g"]}"/><ellipse cx="{cx}" cy="{f(cy)}" rx="11" ry="2.8" fill="{c["m"]}"/>'
    s+=f'<path d="{quad(1,0,1)}" fill="url(#rl)"/><path d="M{f(X(-1,1))} {f(Y(1))}H{f(X(1,1))}v3H{f(X(-1,1))}Z" fill="{c["e"]}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="940" height="106" viewBox="0 0 940 106"><defs><linearGradient id="rl" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>{s}</svg>'
for k,c in T.items():
    d='assets/parts/' if k=='main' else f'assets/themes/{k}/'
    open(R+d+'carpet.svg','w').write(auto(tile(c),.16,.3,'cf_')); open(R+d+'rug.svg','w').write(auto(rug(c,k),.18,.3,'rg_'))
