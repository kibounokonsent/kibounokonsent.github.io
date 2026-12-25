# 古代文明情報空間の円環を、空と海を抜いて、少しずつ向きを変えながら写す
import sys,json,base64,http.server,threading,functools
from playwright.sync_api import sync_playwright
t=open('/home/claude/ref/kodai/index.html',encoding='utf-8').read()
def rep(a,b):
    global t
    assert t.count(a)>=1,a[:50];t=t.replace(a,b,1)
rep("alpha:false,powerPreference","alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference")
rep(" const sky=()=>{"," const sky=()=>{};const sky0=()=>{")
rep("G.clear(G.DEPTH_BUFFER_BIT);const fade=M.city<.99;","G.clearColor(0,0,0,0);G.clear(G.DEPTH_BUFFER_BIT|G.COLOR_BUFFER_BIT);const fade=false;")
if '<head>' not in t[:3000]: t='<!DOCTYPE html><html lang=ja><meta charset=utf-8>'+t
moods={'night':"MOODS.night",'pale':"Object.assign({},MOODS.night,{lit:[.62,.74,1.02],shd:[.07,.12,.30],sun:[.62,.72,.95],top:[.22,.30,.52],bot:[.12,.19,.40],hor:[.12,.20,.42],lt:.95,glow:1.2})",'dusk':"MOODS.dusk"}
def run(jobs,w=1500,h=1000):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--mute-audio"])
        g=b.new_page(viewport={"width":w,"height":h});g.on("pageerror",lambda e:print("ERR",str(e)[:200]))
        g.route("http://kodai.test/",lambda r:r.fulfill(body=t,content_type="text/html; charset=utf-8"))
        g.goto("http://kodai.test/",wait_until="domcontentloaded");g.wait_for_timeout(9000)
        g.evaluate("()=>{window.frame0=1;window.requestAnimationFrame=()=>0}");g.wait_for_timeout(1500)
        for out,mood,yaw,pitch,dist in jobs:
            d=g.evaluate("([m,y,p,d])=>{Object.assign(M,JSON.parse(JSON.stringify(eval('('+m+')'))));Object.assign(C,{fu:0,ag:1,k:0,yaw:y,pitch:p,dist:d,ty:2.1,off:[0,0]});CT.render(3000,cityCv.width,cityCv.height);return cityCv.toDataURL()}",[moods[mood],yaw,pitch,dist])
            open(out,'wb').write(base64.b64decode(d.split(',')[1]))
        b.close()
if __name__=='__main__':
    run([(f'/tmp/kd-{m}.png',m,.12,.2,40) for m in moods]+[('/tmp/kd-low.png','pale',.5,.1,40)])
