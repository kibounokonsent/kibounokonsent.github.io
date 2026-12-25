# 第四層の住まい：巣穴の並ぶ塔（鳩の塔）、枝から下がる共同の巣、幹の窓
import cairocffi as C,numpy as np,math,cv2
def surf(W,H):
    b=np.zeros((H,W,4),np.uint8);return b,C.Context(C.ImageSurface(C.FORMAT_ARGB32,W,H,b,W*4))
def layers(W,H): return surf(W,H),surf(W,H)      # 形、灯り
def tower(cb,cl,x,y,h,r,R,shade=1.):
    """x,y 足もと / h 高さ / r 足もとの半径（いずれも画素）"""
    top=r*.66;ry=.20
    cl.save();cl.set_operator(C.OPERATOR_DEST_OUT);cl.set_source_rgba(0,0,0,1)      # 後ろの塔の灯りを隠す
    cl.move_to(x-r,y+r*.2);cl.curve_to(x-r*.86,y-h*.35,x-top,y-h*.7,x-top,y-h);cl.curve_to(x-top,y-h-top*1.05,x+top,y-h-top*1.05,x+top,y-h);cl.curve_to(x+top,y-h*.7,x+r*.86,y-h*.35,x+r,y+r*.2);cl.fill();cl.restore()
    g=C.LinearGradient(x-r,0,x+r,0)
    for t,v in((0,.30),(.22,.62),(.45,.80),(.75,.42),(1,.16)): v*=shade;g.add_color_stop_rgba(t,v,v*.90,v*.80,1)
    cb.set_source(g)
    cb.move_to(x-r,y);cb.curve_to(x-r*.86,y-h*.35,x-top,y-h*.7,x-top,y-h);cb.line_to(x+top,y-h);cb.curve_to(x+top,y-h*.7,x+r*.86,y-h*.35,x+r,y);cb.save();cb.translate(x,y);cb.scale(1,ry);cb.arc(0,0,r,0,math.pi);cb.restore();cb.close_path();cb.fill()
    # 縁の輪と、丸い屋根、その上の小さな塔
    cb.rectangle(x-top*1.16,y-h-r*.12,top*2.32,r*.16);cb.fill();cb.rectangle(x-r*.92,y-h*.52,r*1.84,r*.09);cb.fill()
    cb.move_to(x-top,y-h-r*.10);cb.curve_to(x-top,y-h-top*1.05,x+top,y-h-top*1.05,x+top,y-h-r*.10);cb.fill()
    q=top*.34;ty=y-h-top*.72;cb.rectangle(x-q,ty-q*1.9,2*q,q*2);cb.fill();cb.move_to(x-q*1.3,ty-q*1.8);cb.curve_to(x-q,ty-q*3.6,x+q,ty-q*3.6,x+q*1.3,ty-q*1.8);cb.fill()
    for a in(-.55,.1,.7): cl.rectangle(x+q*a-q*.16,ty-q*1.45,q*.32,q*.95);cl.set_source_rgba(1,.80,.48,.95);cl.fill()
    # 巣穴：市松に
    s=max(2.6,r*.155);rows=int(h*.84/(s*1.62))
    for j in range(rows):
        yy=y-h*.95+j*s*1.62;t=(y-yy)/h;rr=top+(r-top)*(1-t)**1.8;n=9
        if abs((y-yy)-h*.50)<s: continue
        for i in range(n):
            a=((i+(j%2)*.5)/n-.5)*math.pi*1.02
            if abs(a)>1.42: continue
            xx=x+math.sin(a)*rr*.97;w=s*.50*math.cos(a)
            if w<.5: continue
            lit=R.rand();v=.95 if lit<.40 else .20
            cl.set_source_rgba(1,.78-.10*R.rand(),.42,v*(.55+.45*math.cos(a)));cl.move_to(xx-w,yy+s*.55);cl.line_to(xx-w,yy);cl.curve_to(xx-w,yy-s*.62,xx+w,yy-s*.62,xx+w,yy);cl.line_to(xx+w,yy+s*.55);cl.close_path();cl.fill()
            if lit<.34 and s>4: cb.set_source_rgba(.62*shade,.55*shade,.47*shade,1);cb.rectangle(xx-w*1.7,yy+s*.62,w*3.4,max(1,s*.13));cb.fill()
    d=r*.26;cl.set_source_rgba(1,.82,.5,1);cl.move_to(x-d,y+r*.17);cl.line_to(x-d,y-d*1.6);cl.curve_to(x-d,y-d*3.1,x+d,y-d*3.1,x+d,y-d*1.6);cl.line_to(x+d,y+r*.17);cl.fill()
def islet(cb,x,y,r):
    cb.set_source_rgba(.10,.095,.085,1);cb.save();cb.translate(x,y);cb.scale(1,.16);cb.arc(0,0,r,0,7);cb.restore();cb.fill()
def bridge(cb,cl,x0,y0,x1,y1,q):
    n=max(3,int(abs(x1-x0)/(15*q)));cb.set_line_width(1.7*q);cb.set_source_rgba(.42,.37,.31,1);sag=abs(x1-x0)*.10
    P=[(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n+sag*4*(i/n)*(1-i/n)) for i in range(n+1)]
    for off in(0,-7*q):
        cb.set_line_width((1.8 if off==0 else .7)*q);cb.move_to(P[0][0],P[0][1]+off)
        for p in P[1:]: cb.line_to(p[0],p[1]+off)
        cb.stroke()
    for i,p in enumerate(P):
        cb.set_line_width(.7*q);cb.move_to(p[0],p[1]);cb.line_to(p[0],p[1]-7*q);cb.stroke()
        if i%3==1: cl.set_source_rgba(1,.83,.52,.95);cl.arc(p[0],p[1]-8*q,1.5*q,0,7);cl.fill()
def nest(cb,cl,x,y,s,R,rope):
    """枝から下がる共同の巣。わら屋根の下に、たくさんの入口"""
    cb.set_line_width(max(1,s*.05));cb.set_source_rgba(.30,.26,.20,1)
    for dx in(-.35,0,.35): cb.move_to(x+dx*s*.6,y-rope);cb.line_to(x+dx*s,y-s*.35);cb.stroke()
    g=C.LinearGradient(x-s,0,x+s,0)
    for t,v in((0,.34),(.35,.72),(1,.20)): g.add_color_stop_rgba(t,v,v*.84,v*.60,1)
    cb.set_source(g);cb.move_to(x-s,y+s*.10);cb.curve_to(x-s*.9,y-s*.75,x+s*.9,y-s*.75,x+s,y+s*.10);cb.curve_to(x+s*.8,y+s*.62,x-s*.8,y+s*.62,x-s,y+s*.10);cb.fill()
    for i in range(int(70)):
        a=R.rand()*2-1;yy=y+s*(.06-.55*(1-a*a)*R.rand());v=.25+.6*R.rand();cb.set_source_rgba(v,v*.85,v*.6,.8);cb.set_line_width(max(.6,s*.022));cb.move_to(x+a*s*.95,yy);cb.line_to(x+a*s*1.08+R.randn()*s*.03,yy+s*(.12+.14*R.rand()));cb.stroke()
    for j,(n,yy,w) in enumerate(((6,.17,.74),(5,.34,.56))):
        for i in range(n):
            a=(i/(n-1)*2-1);cl.set_source_rgba(1,.78,.44,.95 if R.rand()<.8 else .35);cl.save();cl.translate(x+a*s*w,y+s*(yy-.05*a*a));cl.scale(1,1.15);cl.arc(0,0,s*.074,0,7);cl.restore();cl.fill()
def window(cb,cl,x,y,s,sq,R):
    cb.set_source_rgba(.34,.30,.25,1);cb.rectangle(x-s*.62*sq,y+s*.62,s*1.24*sq,s*.16);cb.fill()
    cl.set_source_rgba(1,.80,.47,.95);cl.move_to(x-s*.38*sq,y+s*.6);cl.line_to(x-s*.38*sq,y);cl.curve_to(x-s*.38*sq,y-s*.62,x+s*.38*sq,y-s*.62,x+s*.38*sq,y);cl.line_to(x+s*.38*sq,y+s*.6);cl.fill()
def bird(cl,x,y,s,flap,tilt,v=1.):
    """翼を広げた鳥（光をまとう）"""
    cl.save();cl.translate(x,y);cl.rotate(tilt);cl.scale(s,s);cl.set_source_rgba(1,.985,.95,v)
    for m in(-1,1):
        cl.move_to(0,-.05);cl.curve_to(m*.30,-.18-.55*flap,m*.62,-.30-.62*flap,m*1.0,-.10-.72*flap);cl.curve_to(m*.72,-.02-.44*flap,m*.50,.10-.22*flap,m*.12,.16);cl.close_path();cl.fill()
    cl.save();cl.scale(.13,.30);cl.arc(0,.1,1,0,7);cl.restore();cl.fill();cl.move_to(-.05,.28);cl.line_to(-.15,.56);cl.line_to(.15,.56);cl.line_to(.05,.28);cl.fill();cl.restore()

# ================= 七つの天界の住まい（形は、それぞれの天の名の言い伝えから） =================
# どれも (cb 形, cl 灯り, x 真ん中, y 足もと, h 高さ, R 乱数, tint 天の色)
LAMP=(1,.80,.47)
def _occ(cl,path):
    cl.save();cl.set_operator(C.OPERATOR_DEST_OUT);cl.set_source_rgba(0,0,0,1);path(cl);cl.fill();cl.restore()
def _solid(cb,cl,path,x0,x1,k=1.,c=(1,.93,.84)):
    g=C.LinearGradient(x0,0,x1,0)
    for t,v in((0,.36),(.28,.86),(.55,.94),(1,.26)): g.add_color_stop_rgba(t,v*k*c[0],v*k*c[1],v*k*c[2],1)
    _occ(cl,path);cb.set_source(g);path(cb);cb.fill()
def _box(x,y,w,h): return lambda c:c.rectangle(x-w/2,y-h,w,h)
def _arch(cl,x,y,w,h,v=.95,c=LAMP):
    cl.set_source_rgba(*c,v);cl.move_to(x-w/2,y);cl.line_to(x-w/2,y-h*.55);cl.curve_to(x-w/2,y-h*1.1,x+w/2,y-h*1.1,x+w/2,y-h*.55);cl.line_to(x+w/2,y);cl.fill()
def _dome(x,y,r,k=1.): 
    def p(c): c.move_to(x-r,y);c.curve_to(x-r,y-r*1.32*k,x+r,y-r*1.32*k,x+r,y);c.close_path()
    return p
def _wins(cl,x,y,w,h,n,m,R,s=.5,p=.7):
    for j in range(m):
        for i in range(n):
            if R.rand()<p: _arch(cl,x-w/2+(i+.5)*w/n,y-h+(j+.85)*h/m,w/n*s,h/m*.62,.6+.35*R.rand())
def _finial(cb,x,y,s): cb.set_source_rgba(.95,.9,.8,1);cb.rectangle(x-s*.06,y-s,s*.12,s);cb.fill();cb.arc(x,y-s,s*.17,0,7);cb.fill()
def tent(cb,cl,x,y,h,R,t):           # ヴィロン＝幕：垂れ幕の張られた天幕
    w=h*1.25
    def p(c): c.move_to(x,y-h);c.curve_to(x-w*.12,y-h*.62,x-w*.42,y-h*.50,x-w*.5,y-h*.42);c.line_to(x-w*.46,y);c.line_to(x+w*.46,y);c.line_to(x+w*.5,y-h*.42);c.curve_to(x+w*.42,y-h*.50,x+w*.12,y-h*.62,x,y-h);c.close_path()
    _solid(cb,cl,p,x-w/2,x+w/2,1.,t);cb.set_line_width(max(.7,h*.012))
    for i in range(-4,5):
        cb.set_source_rgba(.22,.17,.12,.55);cb.move_to(x+i*w*.018,y-h*.88);cb.curve_to(x+i*w*.05,y-h*.6,x+i*w*.105,y-h*.5,x+i*w*.108,y);cb.stroke()
    cl.set_source_rgba(*LAMP,.95);cl.move_to(x,y-h*.40);cl.curve_to(x-w*.03,y-h*.2,x-w*.09,y-h*.1,x-w*.12,y);cl.line_to(x+w*.12,y);cl.curve_to(x+w*.09,y-h*.1,x+w*.03,y-h*.2,x,y-h*.40);cl.fill();_finial(cb,x,y-h*.97,h*.16)
    for i in range(-5,6): cl.set_source_rgba(*LAMP,.9);cl.arc(x+i*w*.094,y-h*.40-abs(i)*0,h*.016,0,7);cl.fill()
def observatory(cb,cl,x,y,h,R,t):    # ラキア＝日月星：丸屋根と、星の輪
    w=h*.52;_solid(cb,cl,_box(x,y,w,h*.50),x-w/2,x+w/2,1.,t);_solid(cb,cl,_box(x,y-h*.48,w*1.14,h*.045),x-w*.57,x+w*.57,1.05,t);_solid(cb,cl,_dome(x,y-h*.52,w*.52),x-w/2,x+w/2,.95,t)
    _wins(cl,x,y-h*.03,w*.9,h*.42,5,3,R);cl.set_source_rgba(1,.93,.72,1);cl.move_to(x-w*.05,y-h*.53);cl.line_to(x+w*.02,y-h*.53);cl.line_to(x+w*.11,y-h*.83);cl.line_to(x+w*.05,y-h*.85);cl.fill()
    cy=y-h*1.06
    for a,b,r in((1,.32,-.4),(.36,1,.3),(1,.98,0)):
        cl.save();cl.translate(x,cy);cl.rotate(r);cl.scale(h*.17*a,h*.17*b);cl.arc(0,0,1,0,7);cl.restore();cl.set_line_width(max(.8,h*.010));cl.set_source_rgba(1,.88,.6,.85);cl.stroke()
    cl.arc(x,cy,h*.04,0,7);cl.set_source_rgba(1,.96,.8,1);cl.fill();_finial(cb,x,y-h*.82,h*.08)
def mill(cb,cl,x,y,h,R,t):           # シェハキム＝天の粉ひき：風車
    w=h*.34
    def p(c): c.move_to(x-w*.62,y);c.line_to(x-w*.36,y-h*.62);c.line_to(x+w*.36,y-h*.62);c.line_to(x+w*.62,y);c.close_path()
    _solid(cb,cl,p,x-w*.6,x+w*.6,1.,t);_solid(cb,cl,_dome(x,y-h*.61,w*.42,1.1),x-w*.4,x+w*.4,.8,t);_wins(cl,x,y-h*.02,w*.66,h*.52,2,4,R,.42,.85);_arch(cl,x,y,w*.26,h*.13)
    a0=R.rand()*1.5;cx,cy=x,y-h*.66
    for k in range(4):
        cb.save();cb.translate(cx,cy);cb.rotate(a0+k*math.pi/2);cb.set_source_rgba(.62*t[0],.60*t[1],.56*t[2],.92);cb.rectangle(h*.05,h*.012,h*.42,h*.095);cb.fill();cb.set_source_rgba(.25,.20,.15,1);cb.set_line_width(max(.8,h*.014));cb.move_to(0,0);cb.line_to(h*.49,0);cb.stroke();cb.set_line_width(max(.5,h*.006))
        for i in range(8): cb.move_to(h*(.05+i*.06),0);cb.line_to(h*(.05+i*.06),h*.107);cb.stroke()
        cb.restore()
    cl.arc(cx,cy,h*.022,0,7);cl.set_source_rgba(*LAMP,1);cl.fill()
def temple(cb,cl,x,y,h,R,t):         # ゼブル＝天のエルサレム：柱の神殿と、灯のともる祭壇
    w=h*1.9
    for i in range(3): _solid(cb,cl,_box(x,y-i*h*.045,w*(1.12-.05*i),h*.05),x-w*.56,x+w*.56,.8+.06*i,t)
    b=y-h*.135;_solid(cb,cl,_box(x,b,w*.93,h*.44),x-w*.47,x+w*.47,.42,t);cl.set_source_rgba(*LAMP,.75);cl.rectangle(x-w*.43,b-h*.40,w*.86,h*.40);cl.fill()
    for i in range(10): xx=x-w*.44+i*w*.88/9;_solid(cb,cl,_box(xx,b,w*.042,h*.44),xx-w*.021,xx+w*.021,1.05,t)
    _solid(cb,cl,_box(x,b-h*.43,w*1.0,h*.075),x-w/2,x+w/2,1.,t);_solid(cb,cl,_box(x,b-h*.50,w*.42,h*.16),x-w*.2,x+w*.2,.95,t);_wins(cl,x,b-h*.52,w*.38,h*.12,7,1,R,.5,1.);_solid(cb,cl,_dome(x,b-h*.655,w*.17),x-w*.17,x+w*.17,1.05,t);_finial(cb,x,b-h*.86,h*.12)
    for s in(-1,1): X=x+s*w*.62;_solid(cb,cl,_box(X,y,w*.05,h*.20),X-w*.03,X+w*.03,.9,t);cl.set_source_rgba(1,.86,.55,1);cl.move_to(X-w*.035,y-h*.20);cl.curve_to(X-w*.045,y-h*.30,X,y-h*.32,X+w*.005,y-h*.40);cl.curve_to(X+w*.02,y-h*.30,X+w*.045,y-h*.28,X+w*.035,y-h*.20);cl.fill()
def choir(cb,cl,x,y,h,R,t):          # マオン＝天使たちが夜に歌う：鐘楼の並ぶ聖堂
    w=h*.95
    for dx,ww,hh in((0,.30,1.),(-.30,.22,.74),(.30,.22,.74),(-.54,.17,.54),(.54,.17,.54)):
        X=x+dx*w;W_=ww*w;H_=hh*h*.72;_solid(cb,cl,_box(X,y,W_,H_),X-W_/2,X+W_/2,1.,t)
        def p(c,X=X,W_=W_,H_=H_): c.move_to(X-W_*.6,y-H_);c.line_to(X,y-H_-W_*1.25);c.line_to(X+W_*.6,y-H_);c.close_path()
        _solid(cb,cl,p,X-W_/2,X+W_/2,.72,t);_arch(cl,X,y-H_*.70,W_*.52,H_*.22);cb.set_source_rgba(.28,.2,.1,1);cb.arc(X,y-H_*.76,W_*.13,math.pi,0);cb.line_to(X+W_*.17,y-H_*.715);cb.line_to(X-W_*.17,y-H_*.715);cb.fill();_wins(cl,X,y-H_*.06,W_*.86,H_*.52,2,3,R,.4,.85);_finial(cb,X,y-H_-W_*1.2,W_*.34)
    cl.arc(x,y-h*.62,h*.045,0,7);cl.set_source_rgba(1,.88,.6,.95);cl.fill()
def granary(cb,cl,x,y,h,R,t):        # マコン＝雪と霰の蔵：高床の丸い蔵に、雪の屋根
    for dx,s in((-.62,.80),(.60,.86),(0,1.)):
        X=x+dx*h*.9;hh=h*s;w=hh*.46;f=y-hh*.13
        for i in(-1,-.33,.33,1): cb.set_source_rgba(.30,.27,.26,1);cb.rectangle(X+i*w*.42-w*.03,f,w*.06,hh*.13);cb.fill()
        _solid(cb,cl,_box(X,f,w*1.12,hh*.03),X-w*.56,X+w*.56,.8,t);_solid(cb,cl,_box(X,f-hh*.02,w,hh*.48),X-w/2,X+w/2,.95,t);_wins(cl,X,f-hh*.05,w*.86,hh*.42,4,3,R,.45,.6)
        def p(c,X=X,w=w,f=f,hh=hh): c.move_to(X-w*.70,f-hh*.47);c.curve_to(X-w*.55,f-hh*.70,X-w*.12,f-hh*.80,X,f-hh*.90);c.curve_to(X+w*.12,f-hh*.80,X+w*.55,f-hh*.70,X+w*.70,f-hh*.47);c.curve_to(X+w*.4,f-hh*.43,X-w*.4,f-hh*.43,X-w*.70,f-hh*.47)
        _occ(cl,p);g=C.LinearGradient(X-w*.7,0,X+w*.7,0);g.add_color_stop_rgba(0,.55,.58,.68,1);g.add_color_stop_rgba(.4,1,1,1,1);g.add_color_stop_rgba(1,.42,.44,.56,1);cb.set_source(g);p(cb);cb.fill()
def throne(cb,cl,x,y,h,R,t):         # アラボト＝いちばん高い天：白い門と、天へのびる塔
    w=h*.62
    for dx,ww,hh in((-.62,.15,.62),(.62,.15,.62),(-.36,.18,.84),(.36,.18,.84)):
        X=x+dx*w;W_=ww*w;H_=hh*h;_solid(cb,cl,_box(X,y,W_,H_),X-W_/2,X+W_/2,1.1,t);_wins(cl,X,y-H_*.04,W_*.8,H_*.9,1,8,R,.42,.9);_solid(cb,cl,_dome(X,y-H_,W_*.62,1.5),X-W_/2,X+W_/2,1.1,t);_finial(cb,X,y-H_-W_*.9,W_*.5)
    _solid(cb,cl,_box(x,y,w*.50,h*.80),x-w*.25,x+w*.25,1.12,t);_solid(cb,cl,_dome(x,y-h*.79,w*.27,1.6),x-w*.27,x+w*.27,1.12,t);_finial(cb,x,y-h*1.05,h*.13);_arch(cl,x,y,w*.28,h*.56,1.,(1,.95,.82));_wins(cl,x,y-h*.58,w*.42,h*.18,5,2,R,.45,1.)
def house(cb,cl,x,y,h,R,t):          # どの天にもある、小さな家
    w=h*(.8+.3*R.rand());_solid(cb,cl,_box(x,y,w,h*.58),x-w/2,x+w/2,.85,t);_solid(cb,cl,_dome(x,y-h*.57,w*.54,.95),x-w/2,x+w/2,.75,t);_wins(cl,x,y-h*.06,w*.8,h*.44,3,2,R,.42,.7)
STYLE=[tent,observatory,mill,temple,choir,granary,throne]
