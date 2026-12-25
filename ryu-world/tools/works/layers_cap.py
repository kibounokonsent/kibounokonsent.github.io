s=open('/home/claude/tools/plates.py').read();head=s[:s.index("only=sys.argv[1:]")]
body='''
import base64
want=sys.argv[1:]
def png(g,js,f):
    d=g.evaluate(js);open(f,'wb').write(base64.b64decode(d.split(',')[1]))
SVG2="""async (svg,w,h)=>{const i=new Image();i.src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);return c.toDataURL()}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--mute-audio"])
    if 'eikou' in want:
        g=b.new_page(viewport={"width":1600,"height":1000});g.goto(B+W+'eikou/index.html',wait_until="domcontentloaded");g.wait_for_timeout(1500);g.get_by_text('ネタバレなし').first.click(force=True);g.wait_for_timeout(4000)
        print(g.evaluate("(()=>{const v=document.querySelector('.alley.gatev svg');const t=(e,d)=>d>3?'':[...e.children].filter(c=>c.tagName=='g').map(c=>'  '.repeat(d)+(c.getAttribute('class')||c.id||'-')+' '+c.childElementCount+' op'+getComputedStyle(c).opacity+' '+getComputedStyle(c).display+(()=>{const b=c.getBBox();return ` [${b.x|0},${b.y|0},${b.width|0},${b.height|0}]`})()+'\\\\n'+t(c,d+1)).join('');return v.getAttribute('viewBox')+'\\\\n'+t(v,0)})()"))
        g.evaluate(hide('body>header','.op-logo','.op-t','.op-b','#seam','#intro')+";"+css("main#app{margin:0!important}.op-in,.op-s,.alley.gatev{height:1000px!important;top:0!important}.alley.gatev svg{position:fixed!important;inset:0!important;width:1600px!important;height:1093px!important;z-index:99999}"))
        g.evaluate(css("*{animation:none!important;transition:none!important}.kt1,.sky,.crk,.ppl,.boy,.refl,.pud,.hum,.drgn,.pool,.gr{display:none!important}body *{visibility:hidden}.alley.gatev svg,.alley.gatev svg *{visibility:visible}html,body,body *{background:transparent!important}"))
        g.wait_for_timeout(500)
        R=g.evaluate("(()=>{const r=document.querySelector('.alley.gatev svg').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()");print(R)
        g.evaluate("([x,y,w,h])=>{const v=document.querySelector('.alley.gatev svg');v.style.transformOrigin='0 0';v.style.transform='none';window.K=[...v.children].filter(e=>e.tagName!='defs');console.log(K.map(e=>e.tagName+'.'+e.getAttribute('class')).join())}",R)
        print(g.evaluate("(()=>{const r=document.querySelector('.alley.gatev svg').getBoundingClientRect();return [r.x,r.y,r.width,r.height,K.map(e=>e.tagName+'.'+e.getAttribute('class')).join(),K[0].children.length,[...K[0].children].map(e=>e.getAttribute('class')||e.tagName).join()]})()"))
        g.add_style_tag(content='.xoff{display:none!important}')
        for n,js in {'far':"K.forEach((e,i)=>e.classList.toggle('xoff',i>0));[...K[0].children].forEach(e=>e.classList.toggle('xoff',!e.classList.contains('far')))",'alley':"[...K[0].children].forEach(e=>e.classList.toggle('xoff',e.classList.contains('far')))",'front':"K.forEach((e,i)=>e.classList.toggle('xoff',i!=1))",'all':"K.forEach(e=>e.classList.remove('xoff'))"}.items():
            g.evaluate(js);g.wait_for_timeout(500);g.screenshot(path=f'/tmp/ly/eikou-{n}.png',omit_background=True)
        g.close()
    if 'hub' in want:
        g=b.new_page(viewport={"width":1000,"height":700});g.goto(B+'a/mon/index.html',wait_until="domcontentloaded");g.wait_for_timeout(2500);g.get_by_text("部屋").first.click(force=True);g.wait_for_timeout(9000)
        r=g.evaluate("""()=>{const o=tdLS;let V;window.tdLS=(...a)=>{V=o(...a);return V};const src=TD_VIEWS.hubert.toString();const m=/tdLS\\\\(/.test(src);let h;try{h=tdScene.length}catch(e){}
          // 関数宣言なので上書きが効かないときのため、作り直して呼ぶ
          const fn=eval('('+src.replace('tdLS(','window.tdLS(')+')');const wx={};let L=.0;fn(900,560,L,{light:0,h:21,top:'#071530',bottom:'#24507e'},{kind:'clear',code:0,cloud:0,rain:0,snow:0});window.V0=V;return {N:V.N,n:V.out.length,h:V.out.map(s=>s.length+':'+s.replace(/<g[^>]*>/g,'').slice(0,60)),defs:V.done().match(/^<defs>.*?<\\\\/defs>/)[0].length}}""")
        print(r['N'],r['n'],r['defs']);
        for i,x in enumerate(r['h']): print(i,x) if i<4 or 25<i<75 or i>r['n']-20 or 'M' not in x else None
        json=__import__('json');sl=json.loads(open('/tmp/hub.json').read()) if __import__('os').path.exists('/tmp/hub.json') else {}
        d=g.evaluate("()=>{const d=V0.done().match(/^<defs>.*?<\\/defs>/)[0];return [d,V0.out]}")
        css2=g.evaluate("()=>''");open('/tmp/hub_out.json','w').write(json.dumps(d));g.close()
    if 'rest' in want:
        c=b.new_context(viewport={"width":1600,"height":1000});g=c.new_page()
        def fix(r):
            t=open('/home/claude/ref/b/w/jingai-restaurant/game/world.js').read().replace('antialias: !mobile','alpha: true, preserveDrawingBuffer: true, antialias: true').replace('setClearColor(0x030102)','setClearColor(0x000000, 0)');r.fulfill(body=t,content_type='text/javascript; charset=utf-8')
        g.route('**/game/world.js',fix);g.goto(B+W+'jingai-restaurant/game/index.html',wait_until="domcontentloaded")
        g.wait_for_function("document.querySelector('#over')?.classList.contains('on')",timeout=240000);g.wait_for_timeout(9000)
        g.evaluate("World.hold(true)")
        print(g.evaluate("(()=>{const o=[];World.scene().traverse(m=>{if(m.material?.uniforms?.uMix||m.renderOrder===3){m.visible=false;m.scale?.set?.(0.0001,0.0001,0.0001)}});const D=World.rooms.dining.g;return D.children.map(e=>(e.userData.n||e.name||e.type)+(e.visible?'':'-')).join()})()"))
        print(g.evaluate("(()=>{const c=World.cam();return [c.position.toArray(),c.rotation.toArray(),c.fov]})()"))
        for n,(a,z) in {'all':(.04,40),'s0':(4.6,40),'s1':(2.9,4.7),'s2':(.04,2.98)}.items():
            png(g,"(()=>{const c=World.cam();c.near=%f;c.far=%f;c.updateProjectionMatrix();World.frame(0);const v=document.querySelector('canvas');return v.toDataURL()})()"%(a,z),f'/tmp/ly/rest-{n}.png')
        c.close()
    if 'torsa' in want:
        g=b.new_page(viewport={"width":1600,"height":1000});g.goto(B+W+'torsa-library/index.html',wait_until="domcontentloaded");g.wait_for_timeout(1500);g.get_by_text('入館する').first.click(force=True);g.wait_for_timeout(9000)
        print(g.evaluate("[...document.querySelectorAll('.layer')].map(e=>e.id+' '+e.parentElement.id+' '+JSON.stringify(e.getBoundingClientRect()))"))
        g.evaluate(css("body>*:not(#hall):not(script):not(style){display:none!important}#hall>*:not(#sceneWrap){display:none!important}#torsa,[id*=torsa i],[class*=torsa i],canvas#fx,canvas#skyfx{display:none!important}html,body,#hall,#sceneWrap{background:transparent!important}"))
        print(g.evaluate("[...document.querySelectorAll('#sceneWrap,#sceneWrap>*,#hall,#hall>*,body,html')].map(e=>e.id+'.'+e.className+' '+getComputedStyle(e).backgroundImage.slice(0,40)+' B:'+getComputedStyle(e,'::before').backgroundImage.slice(0,30)+' A:'+getComputedStyle(e,'::after').backgroundImage.slice(0,30))"))
        g.evaluate(css('*::before,*::after{background:none!important}html,html body,#hall,#hall>*,#sceneWrap{background:none!important;background-image:none!important}#sceneWrap>*:not(.layer){display:none!important}'))
        for n in('sky','back','backTop','mid','midTop','front'):
            g.evaluate("(n)=>document.querySelectorAll('.layer').forEach(e=>e.style.setProperty('display',e.id===n?'block':'none','important'))",n);g.wait_for_timeout(700);g.screenshot(path=f'/tmp/ly/torsa-{n}.png',omit_background=True,timeout=90000)
        g.close()
    b.close()
'''
exec(compile(head+body,'cap','exec'))
