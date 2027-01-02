# ゲームのOGP：オープニングの、奈落に建つ店の外観。人物は写さない（登場人物がこれから増えるため。2027-01-02）
from w3u import *
import sys
T=[float(x) for x in sys.argv[2:]] or [39.6];QL=sys.argv[1] if len(sys.argv)>1 else '3'
with sync_playwright() as p:
    g=G(p,1200,630);k=g.g
    g.ev(f"conf.ink=0;World.setQuality({QL},false);store.set('sound',false);World.hold(false);World.dry=true;0");k.wait_for_timeout(800)
    g.ev("Opening.play(()=>{});0")
    for _ in range(200):
        if g.ev("Opening.on"):break
        k.wait_for_timeout(200)
    k.add_style_tag(content="#op .skip,#op .say,#op .b,#op .logo,#op .turn{display:none!important}")
    for i,t in enumerate(T):
        g.ev(f"Opening.seek({t}-.35);0")
        for _ in range(7):g.ev("World.frame(.05);0")
        g.ev("World.dry=false;World.frame(.001);World.dry=true;0");k.wait_for_timeout(900);k.screenshot(path=f'/tmp/op{i}.png');print(t,g.ev("Opening.t"),flush=True)
    print(g.er)
