#!/usr/bin/env python3
"""Assemble index.html: UI / story / audio from the v8 base + the new 3D engine in src/."""
import pathlib, sys
ROOT = pathlib.Path(__file__).parent
base = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else ROOT / 'base.html'
L = base.read_text().split('\n')
seg = lambda a, b: '\n'.join(L[a-1:b])            # 1-based inclusive
src = lambda n: (ROOT / 'src' / n).read_text()

def rep(s, a, b, cnt=1):
    assert s.count(a) >= 1, ('missing', a[:80])
    return s.replace(a, b) if cnt == 0 else s.replace(a, b, cnt)

head = seg(1, 5).replace('family=DotGothic16&', 'family=DotGothic16&family=Klee+One:wght@400;600&family=Yuji+Syuku&family=Yusei+Magic&family=Yomogi&family=Hachi+Maru+Pop&')
css = seg(6, 254) + '\n' + src('style.css') + '\n</style>'
dom = seg(256, 279)
dom = rep(dom, '  <div id="hint" aria-hidden="true"></div>', '  <div id="hint-ctl"></div>\n  <div id="hint" aria-hidden="true"></div>')
dom = rep(dom, '  <div id="ov" hidden></div>', '''  <div id="pad" hidden aria-label="移動">
    <button type="button" data-k="run" aria-label="走る">走</button><button type="button" data-k="f" aria-label="進む">▲</button><span></span>
    <button type="button" data-k="l" aria-label="左を向く">◀</button><button type="button" data-k="b" aria-label="戻る">▼</button><button type="button" data-k="r" aria-label="右を向く">▶</button>
  </div>
  <div id="ov" hidden></div>''')
three = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/BufferGeometryUtils.js"></script>'

core = seg(281, 411)
core = rep(core, "new ResizeObserver(()=>{fxResize();if(BG.spec&&BG.c&&!BG.c.hidden)bgDraw(BG.spec)}).observe(stage);", "new ResizeObserver(()=>fxResize()).observe(stage);")
art = seg(592, 686)
art = rep(art, "const room=()=>R[S.layer][S.room];\n", "")
KEY = lambda c1, c2, c3: f'<svg viewBox="0 0 40 40"><g transform="translate(20 20) rotate(-38) scale(.29)"><path d="M-58,-30 L-38,-54 L38,-54 L58,-30 L58,34 L38,54 L-38,54 L-58,34 Z" fill="{c3}"/><path d="M-52,-27 L-35,-48 L35,-48 L52,-27 L52,31 L35,48 L-35,48 L-52,31 Z" fill="{c1}"/><rect x="-24" y="-40" width="48" height="27" rx="13" fill="#120d0b"/><path d="M-20,58 L16,58 L16,128 L6,146 L-4,146 L-14,136 L-22,130 L-17,120 L-27,108 L-18,96 L-26,84 L-18,72 L-21,62 Z" fill="{c2}"/><rect x="-5" y="66" width="5" height="74" fill="{c3}" opacity=".7"/></g></svg>'
import re
art = re.sub(r"  rkey:`<svg.*?</svg>`,", "  rkey:`" + KEY('#a07a42', '#8a6630', '#4a3216') + "`,", art)
art = re.sub(r"  vkey:`<svg.*?</svg>`,", "  vkey:`" + KEY('#d8b264', '#c49a4c', '#6c4b1e') + "`,", art)
art = rep(art, "'四、本要領は、研究管理部長の承認をもって施行する。']", "'四、本要領は、研究管理部長の承認をもって施行する。','（余白に、角ばった右上がりの字で）<span class=\"hf-0001\">これは管理ではない。</span>']")
art = rep(art, "rabbit:{t:'顔のないうさぎ',d:'ぬいぐるみに触れた瞬間、真上の天井から、白く長いものが落ちてきた。'}", "rabbit:{t:'うさぎの耳',d:'二度目に触れたとき、それは起き上がった。耳だと思っていたものは、耳ではなかった。'}")
art = rep(art, "rkey:{name:'錆びた鍵',desc:'錆びた鍵：隔離室の棚にあった。熱で少し歪んでいる。'}", "rkey:{name:'錆びた鍵',desc:'錆びた鍵：隔離室の棚にあった。真鍮が熱で黒ずみ、少し歪んでいる。'}")

notes = seg(993, 995)
ovl = seg(1079, 1137)
ovl = rep(ovl, "if(isNew){hud();", "if(isNew){onRecord();hud();")
i = ovl.index('function jarPlay('); j = ovl.index('function termOv(')
ovl = ovl[:i] + ovl[j:]
i = ovl.index('function mapOv(){'); j = ovl.index("離れる</button></div>`)}", i) + len("離れる</button></div>`)}")
ovl = ovl[:i] + ovl[j:]   # the old static map from the Scratch version: every map now comes from the floor plan (nav.js)
endg = seg(1157, 1243)
endg = rep(endg, "S.items=S.items.filter(i=>i==='tag');", "S.items=S.items.filter(i=>i==='tag'||i==='light');")
endg = rep(endg, "drawBackdrop(L,START[L]);", "S.room=START[L];E.gaze.x=E.gaze.y=E.gaze.tx=E.gaze.ty=0;if(L>0||true){const en=LOC[L][START[L]];buildLoc(en)}")
endg = rep(endg, "function resume(){S=JSON.parse(JSON.stringify(SAVE.run));S.dead=false;const f=S.flags;f.chasing=0;f.passed=0;",
           "function resume(){S=JSON.parse(JSON.stringify(SAVE.run));S.dead=false;const f=S.flags;f.chasing=0;f.passed=0;if(S.pos)Object.assign(E.P,S.pos,{v:0,s:0,w:0,pitch:0});")
endg = rep(endg, "art:()=>{uid=0;return R[0].cell.bg(PAL[0],{})+R[0].cell.hs.map(h=>h.svg(PAL[0],{})).join('')+OVER(PAL[0])}}", "art:()=>''}")
endg = rep(endg, "id==='loop'&&pendingBG?bgDraw(pendingBG):bgHide();", "id==='loop'?showLoopCell():bgHide();")
endg = rep(endg, "{k:'how1',h:'プレイ方法',b:`<p>主にマウスのみを使います。<br>調べたいものにカーソルを合わせてクリックすると、調べることができます。</p>",
           "{k:'how1',h:'プレイ方法',b:`<p>主にマウスを使います。カーソルを動かすと、その方へ視線が向きます。<br>調べたいものにカーソルを合わせてクリックすると、調べることができます。</p>")
endg = rep(endg, "<p>奥・右・左の部屋へは、扉をクリックすると移動できます。<br>手前の部屋に戻るときは、画面の右下に出る矢印をクリックします。<br>矢印が出ていないときは、戻ることはできません。</p>",
           "<p>廊下では、矢印キー（W・S）で歩き、←→で向きを変えます。カーソルを画面の端に寄せても振り向けます。<br>扉はクリックで開けます。部屋から出るときは、右下の「戻る」を押します。</p>")
i = endg.index('function title(){'); j = endg.index('function gallery(){')
endg = endg[:i] + endg[j:]
endg = endg  # deaths text lives in art segment
art = rep(art, "const trapForm=()=>pick(['n1','n3','n4','n5','n12','n14'],'trap');", "const trapForm=()=>pick(['n3','n4','n5','n14','n6','n15'],'trap');")
art = rep(art, "r4:{t:'前の私へ',hand:true,", "r4:{t:'前の私へ',hand:true,hf:'subj',")
ovl = rep(ovl, "<h3>${d.t}</h3>${d.b.map(l=>`<p>${l}</p>`).join('')}", "<h3>${d.t}</h3><div class=\"${d.hf?'hf-'+d.hf:''}\">${d.b.map(l=>`<p>${l}</p>`).join('')}</div>")
init = src('init.js')
import base64
SERAPH = "const SERAPH_PNG='data:image/webp;base64," + base64.b64encode((ROOT/'assets'/'seraph.webp').read_bytes()).decode() + "';const FEATHER_PNG='data:image/webp;base64," + base64.b64encode((ROOT/'assets'/'feather.webp').read_bytes()).decode() + "';" + "const GRIME_PNG={" + ",".join(k+":'data:image/png;base64," + base64.b64encode((ROOT/'assets'/'photo'/f'grime_{k}.png').read_bytes()).decode() + "'" for k in ['wall','wall2','floor','ceil','rust']) + "};" + "const BUG_PNG={" + ",".join(k+":'data:image/png;base64," + base64.b64encode((ROOT/'assets'/'photo'/f'bug_{k}.png').read_bytes()).decode() + "'" for k in ['roach','fly','beetle','maggot']) + "};" + "const SKY_PNG='data:image/png;base64," + base64.b64encode((ROOT/'assets'/'photo'/'sky.png').read_bytes()).decode() + "';const CHAR_PNG='data:image/png;base64," + base64.b64encode((ROOT/'assets'/'photo'/'char.png').read_bytes()).decode() + "';const STAIN_PNG='data:image/png;base64," + base64.b64encode((ROOT/'assets'/'photo'/'stain.png').read_bytes()).decode() + "';" + "const HAND_PNG=[" + ",".join("'data:image/png;base64," + base64.b64encode((ROOT/'assets'/'photo'/f'hand_0{i}.png').read_bytes()).decode() + "'" for i in range(4)) + "];"

js = '\n'.join([core, SERAPH, art, src('engine.js'), src('nkdef.js'), src('nk3d.js'), src('props.js'), src('world0.js'), src('world1.js'), src('nav.js'), notes, ovl, endg, src('story.js'), src('opening.js'), src('menu.js'), src('sdfbody.js'), src('head.js'), src('hair.js'), src('cain.js'), src('hano.js'), src('raoul.js'), src('staff.js'), src('seraph.js'), src('pod.js'), src('cast.js'), src('memkit.js'), src('remains.js'), src('details.js'), src('wards.js'), src('loop.js'), src('finale.js'), src('yard.js'), src('journal.js'), src('daily.js'), src('glimpse.js'), src('why.js'), src('paper.js'), src('peril.js'), src('omen.js'), src('sound.js'), src('perf.js'), src('ahead.js'), src('debug.js'), init, '})();', '</script>'])
js = js.replace("AU.m.gain.value=AU.on?.9:0", "AU.m.gain.value=AU.on?.9*CFG.vol/100:0")
out = '\n'.join([head, css, '', dom, '', three, js])
# --min: a smaller file for the web (needs esbuild: npm i -g esbuild). Without it index.html is the readable one
if '--min' in sys.argv:
    import subprocess
    i = out.rindex('<script>') + 8; j = out.rindex('</script>')
    r = subprocess.run(['esbuild', '--minify', '--target=es2020', '--charset=utf8', '--log-level=error'], input=out[i:j].encode(), capture_output=True)
    if r.returncode: raise SystemExit(r.stderr.decode())
    out = out[:i] + r.stdout.decode().replace('</script', '<\\/script') + out[j:]
(ROOT / 'index.html').write_text(out)
print('wrote', len(out), 'bytes')
# the recordings, in a file of their own beside the page
snd = {p.stem: base64.b64encode(p.read_bytes()).decode() for p in sorted((ROOT/'assets'/'snd').glob('*.mp3')) if p.stem not in ('hvac', 'clock', 'groan')}
(ROOT / 'sounds.js').write_text('/* "Oculus Audio Pack 01" by Oculus VR, LLC, CC BY 4.0, modified. See assets/snd/CREDIT.txt */\nwindow.MAGAI_SOUNDS={\n' + ',\n'.join(f'{k}:"{v}"' for k, v in snd.items()) + '};\n')
print('wrote sounds.js', (ROOT / 'sounds.js').stat().st_size, 'bytes')
