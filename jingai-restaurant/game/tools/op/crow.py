import numpy as np
"""からす（コンセントさんの絵 karasu.svg）を、とまる姿・羽を広げた姿と、飛ぶときの部品（体・足・手前の翼・奥の翼）に分ける"""
import io
from PIL import Image,ImageFilter
from playwright.sync_api import sync_playwright
K=3;W,H=176,170
SET={'cwSit':(0,[(0,48)]),'cwOpen':(239,[(49,233)]),'cwBody':(479,[(324,328)]),'cwLeg':(479,[(318,323),(329,334)]),'cwFar':(479,[(234,317)]),'cwNear':(479,[(335,418)])}
def build():
    s=open('karasu.svg').read();O={}
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':700,'height':700})
        for n,(x,R) in SET.items():
            g.set_content('<style>body{margin:0;background:transparent}svg{display:block}</style>'+s)
            g.evaluate("([x,R,W,H,K])=>{const v=document.querySelector('svg');v.setAttribute('viewBox',`${x} -1 ${W} ${H}`);v.setAttribute('width',W*K);v.setAttribute('height',H*K);[...v.querySelectorAll('path')].forEach((e,i)=>{if(!R.some(([a,b])=>i>=a&&i<=b))e.style.display='none'})}",[x,[list(r) for r in R],W,H,K])
            O[n]=Image.open(io.BytesIO(g.screenshot(omit_background=True,clip={'x':0,'y':0,'width':W*K,'height':H*K}))).convert('RGBA')
        b.close()
    return monster(O)
def monster(O):
    """奈落には獣がいないので、ただのからすではなく、からすに似た何かにする（コンセントさんの指定：赤と黒、足が何本も、目が無数）。形は karasu.svg のまま、色を赤と黒に置きかえ、足をふやし、体に目を散らす
       目は二組に分けて別の絵にし（cwEyA・cwEyB）、とまっているあいだ、ばらばらにまばたきさせる"""
    def tone(m):
        a=np.asarray(m).astype(float);l=(a[...,:3]@[.3,.4,.3])/255;k=np.clip((l-.08)/.30,0,1)[...,None]**1.25;c=(1-k)*np.array([13,5,8])+k*np.array([168,20,18]);return Image.fromarray(np.dstack([np.clip(c,0,255),a[...,3]]).astype('uint8'),'RGBA')
    O={n:tone(m) for n,m in O.items()};L=O['cwLeg'];legs=Image.new('RGBA',L.size,(0,0,0,0))
    for dx,s in((-30,.93),(-15,.97),(0,1.)):   # うしろの足ほど小さく
        q=L.resize((round(L.width*s),round(L.height*s)),Image.LANCZOS);legs.alpha_composite(q,(max(0,round(dx*K+128*K*(1-s))),round(168*K*(1-s)))) if dx*K+128*K*(1-s)>=0 else legs.alpha_composite(q.crop((-round(dx*K+128*K*(1-s)),0,q.width,q.height)),(0,round(168*K*(1-s))))
    O['cwLeg']=legs
    for n in('cwSit','cwOpen'):   # 地に着いている足は、もとの足先を写して、うしろへ並べる
        m=O[n];b=Image.new('RGBA',m.size,(0,0,0,0));F=m.crop((94*K,126*K,150*K,170*K))
        for dx in(-34,-17):b.alpha_composite(F,((94+dx)*K,126*K))
        b.alpha_composite(m);O[n]=b
    def eyes(m,n,seed,lo,hi,box,big=()):
        r=np.random.default_rng(seed);A=np.asarray(m.getchannel('A').filter(ImageFilter.MinFilter(9)));P=[(x,y,s) for x,y,s in big];t=0
        while len(P)<n and t<9000:
            t+=1;s=lo+(hi-lo)*r.random()**2.2;x,y=r.uniform(box[0],box[2]),r.uniform(box[1],box[3]);X,Y=int(x*K),int(y*K)
            if not(0<=X<m.width and 0<=Y<m.height) or A[Y,X]<250 or any(np.hypot(x-a,(y-b)*1.5)<(s+c)*1.12 for a,b,c in P):continue
            P.append((x,y,s))
        return [(x,y,s,r.uniform(-28,28),r.uniform(-.28,.28)) for x,y,s in P]
    def draw(E,lid=0):
        o=''
        for x,y,s,a,g in E:
            al=f'M{-s} 0Q0 {-1.25*s} {s} 0Q0 {1.05*s} {-s} 0Z'
            o+=f'<g transform="translate({x:.1f} {y:.1f}) rotate({a:.0f})">'+(f'<path d="M{-s} 0Q0 {.7*s} {s} 0" fill="none" stroke="#e0452f" stroke-width="{max(.35,s*.16):.2f}" opacity=".8"/>' if lid else f'<path d="{al}" fill="#ffd9a8" stroke="#1c0406" stroke-width="{max(.5,s*.30):.2f}"/><clipPath id="c{x:.0f}_{y:.0f}"><path d="{al}"/></clipPath><g clip-path="url(#c{x:.0f}_{y:.0f})"><circle cx="{g*s:.2f}" r="{s*.60:.2f}" fill="#e2140c"/><ellipse cx="{g*s:.2f}" rx="{s*.17:.2f}" ry="{s*.5:.2f}" fill="#120203"/></g>')+'</g>'
        with sync_playwright() as p:
            b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':W*K,'height':H*K});g.set_content(f'<style>body{{margin:0;background:transparent}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*K}" height="{H*K}">{o}</svg>');m=Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA');b.close()
        return m
    E=eyes(O['cwSit'],46,4,1.3,5.2,(40,66,158,146),[(143,77,4.6),(128,104,6.2),(112,118,5)]);B=O['cwSit'];B.alpha_composite(draw(E,1));O['cwEyA']=draw(E[::2]);O['cwEyB']=draw(E[1::2])
    for n,c,sd,bx,bg in(('cwOpen',70,7,(30,12,158,146),[(143,77,4.6),(127,106,6)]),('cwBody',34,4,(40,66,158,146),[(143,77,4.6),(127,104,6)]),('cwNear',30,9,(8,46,116,122),[(70,86,5)]),('cwFar',26,10,(54,2,128,106),[(92,50,4.6)])):O[n].alpha_composite(draw(eyes(O[n],c,sd,1.2,4.4,bx,bg)))
    return O
if __name__=='__main__':
    O=build();q=Image.new('RGB',(W*3*3,H*3*2),(190,110,80))
    for i,(n,m) in enumerate(O.items()):q.paste(m,(i%3*W*3,i//3*H*3),m)
    q.save('/tmp/h1.png')
