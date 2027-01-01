"""オープニングの物音（scape.js）を、ブラウザの中で一度だけ鳴らして foley.wav に録る。使い方：python3 foley.py 出力先"""
import sys,os,base64,numpy as np,soundfile as sf
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page();g.goto('about:blank');g.add_script_tag(path=H+'/scape.js')
    r=g.evaluate("""async()=>{let sd=11;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const SR=44100,o=new OfflineAudioContext(2,54*SR,SR),fb=o.createGain(),lim=o.createDynamicsCompressor();fb.gain.value=1.47;lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.002;fb.connect(lim).connect(o.destination);
      const s=ScapeKit.Scape(o,fb);for(const q of ScapeKit.SCORE)s.at(q[1],q[0]+.0,...q.slice(2));
      for(let c=26.5;c<37.8;c+=1/50)if(Math.random()<.1){s.on.talk(c,Math.min(.8,Math.max(.18,(c-26.5)/9)));if(Math.random()<.3)s.on.dish(c+.1,Math.min(.9,Math.max(.2,(c-26.5)/9)),Math.random()-.5)}
      const a=await o.startRendering(),L=a.getChannelData(0),R=a.getChannelData(1),x=new Float32Array(L.length*2);for(let i=0;i<L.length;i++){x[i*2]=L[i];x[i*2+1]=R[i]}let t='';const u=new Uint8Array(x.buffer);for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t)}""");b.close()
d=np.frombuffer(base64.b64decode(r),np.float32).reshape(-1,2);sf.write(sys.argv[1]+'/foley.wav',d,44100,subtype='FLOAT');print('foley peak',abs(d).max())
