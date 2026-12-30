import glob,os,base64,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto('about:blank');g.add_script_tag(path='/home/claude/new/jingai-3d/three.js')
    g.evaluate("""()=>{const T=window.THREE;const l=new T.GLTFLoader();l.setMeshoptDecoder(T.MeshoptDecoder);window.D=async s=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;const G=await new Promise((o,n)=>l.parse(b,'',o,n));const R=[];G.scene.updateMatrixWorld(true);G.scene.traverse(o=>{if(!o.isMesh)return;const a={};for(const k in o.geometry.attributes){const t=o.geometry.attributes[k],f=new Float32Array(t.count*t.itemSize);for(let i=0;i<t.count;i++)for(let j=0;j<t.itemSize;j++)f[i*t.itemSize+j]=t.getComponent(i,j);const u=new Uint8Array(f.buffer);let q='';for(let i=0;i<u.length;i+=32768)q+=String.fromCharCode(...u.subarray(i,i+32768));a[k]=[t.itemSize,btoa(q)]}
      const ix=new Uint32Array(o.geometry.index.array),u=new Uint8Array(ix.buffer);let q='';for(let i=0;i<u.length;i+=32768)q+=String.fromCharCode(...u.subarray(i,i+32768));const m=o.matrixWorld.elements;R.push({n:o.name||o.parent.name,id:m.every((v,i)=>Math.abs(v-(i%5==0?1:0))<1e-6),a,ix:btoa(q)})});return R}}""")
    A=set();bad=0
    for f in sorted(glob.glob('in/*.glb')):
        r=g.evaluate("s=>D(s)",base64.b64encode(open(f,'rb').read()).decode());json.dump(r,open('geo/'+os.path.basename(f)[:-4]+'.json','w'));bad+=sum(not x['id'] for x in r)
        for x in r:A.add(tuple((k,v[0]) for k,v in x['a'].items()))
    print('変形つき',bad,A)
