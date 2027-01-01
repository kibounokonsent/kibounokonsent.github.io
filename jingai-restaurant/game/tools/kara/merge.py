"""体の絵（kara.svg）の目を、顔の絵（kao.svg：左から、開けた目・半目・閉じた目）の目と入れかえて、kara_all.svg を作る。どちらもコンセントさん作"""
import re
from playwright.sync_api import sync_playwright
A=open('kara.svg').read();B=re.sub(r'color-(\d+)',r'kao-\1',open('kao.svg').read())
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':900,'height':400});g.set_content(f'<body style="margin:0"><div id=a style="position:absolute;left:0;top:0">{A}</div><div id=b style="position:absolute;left:0;top:0">{B}</div>')
    out=g.evaluate("""()=>{const a=document.querySelector('#a svg'),b=document.querySelector('#b svg'),PA=[...a.querySelectorAll('path')],PB=[...b.querySelectorAll('path')],R=e=>e.getBoundingClientRect();
      /* 三つの顔の、左のツノ（輪かく）で位置を合わせる */ const horn=R(PA[125]),off=i=>[horn.x-R(PB[i]).x,horn.y-R(PB[i]).y],T=s=>{const m=s.querySelector('g').getCTM();return[m.e,m.f]},Ta=T(a),Tb=T(b);
      const mk=(L,h)=>{const o=off(h),G=document.createElementNS('http://www.w3.org/2000/svg','g');G.setAttribute('transform',`translate(${Tb[0]+o[0]-Ta[0]},${Tb[1]+o[1]-Ta[1]})`);L.forEach(i=>G.append(PB[i].cloneNode(true)));return[G,o.map(v=>v.toFixed(2)),R(PB[h]).width.toFixed(2)]};
      const open=105,half=22+1-1,shut=64,log=[horn.width.toFixed(2)];
      const SET={r:[mk([103,104],105),mk([21,22],23),mk([63],64)],l:[mk([121,122],105),mk([40,41],23),mk([81],64)]};for(const k in SET)for(const s of SET[k])log.push(s[1],s[2]);
      const root=a.querySelector('g'),put=(i,S)=>{const e=PA[i],w=document.createElementNS('http://www.w3.org/2000/svg','g');/* 元の入れ子に変形はないので、そのまま差しこむ */e.parentNode.insertBefore(w,e);S.forEach(s=>w.append(s[0]))};put(122,SET.r);put(141,SET.l);[122,123,124,141,142,143].forEach(i=>PA[i].remove());
      a.querySelector('defs').insertAdjacentHTML('beforeend',b.querySelector('defs').innerHTML);return[a.outerHTML,JSON.stringify(log),a.querySelectorAll('path').length]}""");b.close()
open('kara_all.svg','w').write(out[0]);print(out[1:])
