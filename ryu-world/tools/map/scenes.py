# 地図の結晶の中にのぞく景色：フロンズとミスセオのページの景色だけを写し取る
import http.server,threading,functools,os,cv2,numpy as np
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q,directory=R));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"))
    for k in('fronz','misseo'):
        g=b.new_page(viewport={"width":1400,"height":800});g.route("**/*google*/**",lambda r:r.abort());g.goto(f"http://127.0.0.1:{s.server_port}/world/{k}/index.html");g.wait_for_timeout(4000)
        if k=='fronz':g.evaluate("scrollTo(0,innerHeight*1.2)");g.wait_for_timeout(2500)
        g.add_style_tag(content="body *{visibility:hidden!important}canvas{visibility:visible!important}body::before,body::after{display:none!important}");g.wait_for_timeout(600);g.screenshot(path=f'/tmp/sc_{k}.png');g.close()
    b.close()
