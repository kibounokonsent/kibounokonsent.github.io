"""店のデータを小分けにして packs/ と packs.js を作る。
   python3 pack.py 作業場所   作業場所には mesh/ meshl/（enc.mjs の出力）と in/（webp）、node_modules（fflate esbuild）が要る。
   キールとスヴァカの絵は tools/keel/keel.js、tools/suvaka/suvaka.js、サタンは tools/satan/satan.js、ロウソクの客は tools/wax/wax.js、ラプラスは tools/lap/lap.js、シリウクスは tools/sir/sir.js、カラミキスは tools/kara/kara.js（それぞれの build.py の出力）から取る"""
import sys,os,re,json,gzip,base64,hashlib,io,glob,shutil,subprocess
from PIL import Image
W=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));R=os.path.abspath(H+'/../..');OUT=R+'/packs';shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
rd=lambda f:open(f,'rb').read()
def small(b,k,q=68):
    i=Image.open(io.BytesIO(b));i=i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS);o=io.BytesIO();i.save(o,'WEBP',quality=q,alpha_quality=80,method=6);return o.getvalue()
def art(n):
    f=f'{R}/tools/{n}/{n}.js';j=json.loads(re.search(r'= (\{.*\});',open(f).read(),re.S)[1]);w={k:base64.b64decode(j.pop(k).split(',')[1]) for k in('atlas','shape','shapeo','face') if k in j};return j,w
size={}
def groups(items,lim=170000):
    G=[];cur=[];n=0
    def flush():
        nonlocal cur,n
        if not cur:return
        z=gzip.compress(b''.join(b for _,b in cur),9,mtime=0);c=max(1,-(-len(z)//lim));s=-(-len(z)//c);P=[]
        for i in range(c):
            u=z[i*s:(i+1)*s];h=hashlib.sha1(u).hexdigest()[:10];size[h]=len(u);open(f'{OUT}/{h}.js','w').write(f'PACKED("{h}","{base64.b64encode(u).decode()}")');P.append(h)
        G.append({'p':P,'n':[[k,len(b)] for k,b in cur]});cur=[];n=0
    for k,b in items:
        z=len(gzip.compress(b,6))
        if n and n+z>lim*1.1:flush()
        cur.append((k,b));n+=z
    flush();return G
M={}
for v in('full','lite'):
    L=v=='lite';D='/meshl/' if L else '/mesh/';img=lambda n:(small(rd(f'{W}/in/{n}.webp'),.5) if L and n.endswith('_lm') else rd(f'{W}/in/{n}.webp'))
    room=lambda r:[(r+'.m',rd(W+D+r+'.m')),(r+'_lm.webp',img(r+'_lm')),(r+'_env.webp',img(r+'_env'))]
    tiles=[(os.path.basename(f),rd(f)) for f in sorted(glob.glob(W+'/in/t_*.webp')) if '/t_h' not in f];HT=[(os.path.basename(f),rd(f)) for f in sorted(glob.glob(W+'/in/t_h*.webp'))];A=[]
    for n in('keel','suvaka','satan','wax','lap','sir','kara'):
        j,w=art(n);A.append((n+'.json',json.dumps(j,separators=(',',':')).encode()))
        for k,b in w.items():A.append((f'{n}.{k}',small(b,.55,74) if L and k=='atlas' else b))
    kit=[(os.path.basename(f),rd(f)) for f in sorted(glob.glob(W+D+'a_*.m'))]
    M[v]={'title':groups(tiles)+groups(room('dining')),'rooms':groups(room('reception')+room('kitchen')+room('butchery')),'art':groups(A),'kit':groups(kit),'big':groups(room('dining2')),'hall':groups(room('hall')+HT)}
    print(v,{k:(sum(size[h] for g in G for h in g['p'])//1024,sum(len(g['p']) for g in G)) for k,G in M[v].items()})
M['size']=size
js=subprocess.run([W+'/node_modules/.bin/esbuild',H+'/loader.js','--bundle','--minify','--format=iife','--target=es2020'],capture_output=True,text=True,env={**os.environ,'NODE_PATH':W+'/node_modules'});assert js.returncode==0,js.stderr
open(R+'/packs.js','w').write('/* tools/pack で作ったもの。受けとりのしくみは tools/pack/loader.js。展開に fflate（MIT License）を使用 */\nwindow.PACKS='+json.dumps(M,separators=(',',':'))+';\n'+js.stdout);print(len(os.listdir(OUT)),'個',os.path.getsize(R+'/packs.js'))
