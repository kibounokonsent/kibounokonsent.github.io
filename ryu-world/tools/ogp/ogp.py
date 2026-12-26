# 共有用の画像（OGP、1200×630）を、いまのページの景色から作り直す。使い方: python3 tools/ogp/ogp.py [名前…]
import http.server,threading,functools,os,sys
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');I=R+'/assets/images/'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q,directory=R));threading.Thread(target=s.serve_forever,daemon=True).start()
top="0";E='悠久の楽園'
# 名前, ページ, 見せる前にすること, 英字, 題, 添える言葉
P=[('../ogp','index.html','RyuGenesis.go(35.5)','','',''),
('world','world/index.html','','THE WORLD OF RYŪ','世界地図','龍の世界に広がる、さまざまな世界'),
('fronz','world/fronz/index.html','','FRONZ WORLD','フロンズワールド','四つの大河をくだる、主な物語の舞台'),
('misseo','world/misseo/index.html','','MISSEO WORLD','ミスセオワールド','もう一つの、大いなる世界'),
('other','world/other/index.html','','OTHER WORLDS','その他の世界','独立した物語の数々'),
('soul','world/soul/index.html','','SOUL REALM','魂界','魂が行き着き、やがて楽園へ還る世界'),
('abyss','world/abyss/index.html','','ABYSS OF THE MOMENT','刹那の奈落','すべての下に口を開ける、深い奈落'),
('alias','world/alias/index.html','','ALIAS WORLD','エイリアスワールド','すべての世界の礎'),
('eden','world/eden/tree/index.html','','ETERNAL EDEN',E,'龍の眠る、色のない楽園'),
('eden-dragon','world/eden/dragon/index.html','scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*.34)',E,'龍の間','楽園の最も奥'),
('eden-angels','world/eden/angels/index.html','',E,'天使たち','龍の傍らを巡り、静かに見守る者たち'),
('eden-knowledge','world/eden/knowledge/index.html','',E,'知恵の樹','梢から根もとへ、白い光が降りていく'),
('eden-life','world/eden/life/index.html','',E,'生命の樹','根もとから梢へ、黒い光が登っていく'),
('hakai','world/hakai/index.html','','HALL OF THE KING OF DESTRUCTION','破壊之王の間','赤い月の下の、終われない王'),
('consents','world/consents/index.html','','CONSENTS','コンセントズ','希望と、空虚と、絶望と'),
('eden-book','world/eden/book/index.html','',E,'龍の書','悠久の地と創造の理')]
HIDE='''a,p,h1,h2,h3,button,nav,dl,ul,ol,cite,blockquote,footer,.ryu-tuning,.line,.verse{visibility:hidden!important}#world-stage{transform:translate(190px,36px) scale(1.16)}body::after,body::before{display:none!important}html.ryu-waiting::after{display:none!important}
#ogp,#ogp *{visibility:visible!important}
#ogp{position:fixed;inset:0;z-index:2147483600;pointer-events:none;color:#fbfaf5;font-family:"Noto Serif CJK JP","Noto Serif JP",serif;display:flex;flex-direction:column;justify-content:flex-end;padding:0 0 52px 66px;background:linear-gradient(12deg,rgba(0,0,0,.86),rgba(0,0,0,.5) 26%,transparent 52%)}
#ogp p{margin:0;letter-spacing:.3em;text-shadow:0 0 6px #000,0 0 18px #000}#ogp .e{font-size:19px;opacity:.86}#ogp .t{font-size:78px;letter-spacing:.14em;line-height:1.3;margin:4px 0 8px -4px;font-weight:500}#ogp .s{font-size:24px;letter-spacing:.16em;opacity:.92}'''
want=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"))
    for n,u,js,e,t,sub in P:
        if want and n.replace('../','') not in want:continue
        g=b.new_page(viewport={"width":1200,"height":630});g.route("**/*google*/**",lambda r:r.abort());g.goto(f"http://127.0.0.1:{s.server_port}/{u}");g.wait_for_timeout(3500)
        if js:g.evaluate(js);g.wait_for_timeout(3000)
        if n=='../ogp':g.add_style_tag(content='#chapter-rail,#genesis-credit,.ryu-tuning,#genesis-skip{display:none!important}#world-enter span{visibility:hidden}*{font-family:"Noto Serif CJK JP","Noto Serif JP",serif!important}.is-entry .say{padding-top:9vh!important}')
        else:
            for f in g.frames[1:]:f.add_style_tag(content=HIDE)   # 楽園の中のページは、枠の中に開く
            g.add_style_tag(content=HIDE+('#ogp{background:linear-gradient(90deg,#000 17%,transparent 42%)!important}' if n=='world' else ''))
            for f in g.frames:f.evaluate("""()=>{const go=()=>document.querySelectorAll('body *').forEach(e=>{if(e.closest('#ogp')||e.tagName=='SCRIPT'||e.tagName=='STYLE')return;if(e.matches('nav,a,button,i,.ryu-tuning')||[...e.childNodes].some(c=>c.nodeType==3&&c.textContent.trim()))e.style.setProperty('opacity','0','important')});go();setTimeout(go,1500)}""")
            g.evaluate("([e,t,s])=>{const d=document.createElement('div');d.id='ogp';for(const[c,x]of[['e',e],['t',t],['s',s]]){const q=document.createElement('p');q.className=c;q.textContent=x;d.append(q)}document.body.append(d)}",[e,t,sub])
        g.wait_for_timeout(5000 if n=='world' else 2200);g.screenshot(path=f'{I}ogp/{n}.jpg',type='jpeg',quality=86);g.close();print(n,flush=True)
    b.close()
