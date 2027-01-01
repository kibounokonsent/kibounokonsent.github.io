# 店内の窓と扉から見える「外」の絵を、オープニングの3Dの景色から撮る。全周を、たてに細く撮ってつなぐ（横＝方位、縦＝tan仰角）。
# 使い方: python3 outside.py <wallB.png のあるフォルダ> <出力.webp>   （/home/claude/tools の w3u.py を使う）
import sys,os,shutil,base64,io
WB,OUT=sys.argv[1:3];os.chdir('/home/claude/tools');sys.path.insert(0,'.')
shutil.rmtree('/tmp/cap',ignore_errors=True);shutil.copytree('/home/claude/new/jingai-3d','/tmp/cap',ignore=shutil.ignore_patterns('tools'))
s=open('/tmp/cap/opening.js').read()
b='data:image/webp;base64,'
from PIL import Image
import numpy as np
q=io.BytesIO();a=np.asarray(Image.open(WB+'/wallB.png').convert('RGB')).astype(float)/255;h=a.shape[0];y=np.linspace(0,1,h)[:,None,None]   # 破れ目の光を正面から受ける側なので、明るくおこす。下のほうは霞む
a=np.clip((a-.018)*[3.6,4.6,4.2],0,None)**.86;f=np.exp(-((y-.80)/.24)**2)*.62;a=a*(1-f)+np.array([.60,.20,.13])*f;w=a.shape[1];X=np.minimum(np.arange(w),w-1-np.arange(w))/w;al=np.repeat(np.clip((X-.02)/.17,0,1)[None,:,None],h,0);al=al*al*(3-2*al);Image.fromarray((np.clip(np.concatenate([a*.8,al],2),0,1)*255).astype('uint8'),'RGBA').save(q,'WEBP',quality=92);b+=base64.b64encode(q.getvalue()).decode()
a='wrap("wall", 118, -9);';assert s.count(a)==1
s=s.replace(a,a+'{const im=new Image;im.src="'+b+'";I.wallB=im;window.CG=g;wrap("wallB",117,-8.5);const m=g.children[g.children.length-1],p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,-p.getX(i),p.getY(i),20-p.getZ(i));window.CB=m;im.onload=()=>{m.material.map.needsUpdate=true}}')
open('/tmp/cap/opening.js','w').write(s)
src=open('w3u.py').read().replace('/home/claude/new/jingai-3d','/tmp/cap');open('/tmp/w3cap.py','w').write(src);exec(src)
W,H=2048,720;LO,HI=-.55,1.05   # tan仰角の下と上
with sync_playwright() as p:
    g=G(p,1280,720);g.ev("World.setQuality(2,false);World.dry=true;uncast();store.set('sound',false);Opening.play(()=>{}).then(()=>{window.PL=1});0")
    for _ in range(200):
        if g.ev("window.PL||0"):break
        g.g.wait_for_timeout(300)
    g.g.wait_for_timeout(1500)
    g.ev("Opening.seek(39.6);for(let i=0;i<3;i++)World.frame(.05);0")
    g.ev(f"""(()=>{{const T=THREE,W={W},H={H},S=4,cv=document.createElement('canvas'),r=new R0({{canvas:cv,antialias:true,preserveDrawingBuffer:true}});r.setPixelRatio(1);r.setSize(S*4,H*2,false);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
      const sc=World.scene(),out=document.createElement('canvas');out.width=W;out.height=H;const x=out.getContext('2d'),c=new T.PerspectiveCamera();sc.fog&&(sc.fog.far*=1.3);window.CG.traverse(m=>{{if(m.isPointLight)m.intensity*=.25}});const hl=new T.HemisphereLight(0xffb090,0x7a3020,1.5);window.CG.add(hl);sc.updateMatrixWorld(true);window.HIDN=[];
      const sh=new T.Box3(new T.Vector3(291.5,-.5,-7.5),new T.Vector3(308.5,9.5,3)),hid=[];window.CG.traverse(m=>{{if(!m.isMesh&&!m.isSprite&&!m.isPoints)return;const b=new T.Box3().setFromObject(m);if(sh.containsBox(b)||(m.material.transparent&&b.min.z>1&&b.max.z<4.5&&b.max.y<.5)){{hid.push(m);m.visible=false}}}});HIDN.push(hid.length);
      for(let i=0;i<W;i+=S){{const a=Math.PI-(i+S/2)/W*Math.PI*2,front=Math.abs(a)<Math.PI/2,n=.1,hw=Math.tan(Math.PI*S/W)*n;c.position.set(300,1.55,front?2.6:-6.9);c.up.set(0,1,0);c.lookAt(300+Math.sin(a),1.55,c.position.z+Math.cos(a));c.updateMatrixWorld(true);c.matrixWorldInverse.copy(c.matrixWorld).invert();c.near=n;c.far=400;c.projectionMatrix.makePerspective(-hw,hw,{HI}*n,{LO}*n,n,400);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();r.render(sc,c);x.drawImage(cv,i,0,S,H)}}
      window.OUTP=out.toDataURL('image/png')}})();0""")
    d=g.ev("window.OUTP");print(g.ev("HIDN"),g.er);g.b.close()
i=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB');z=np.asarray(i).astype(float)/255;z=1-(1-z)**1.45;z=np.clip(z+np.array([.030,.008,.008]),0,1);i=Image.fromarray((z*255).astype('uint8'));i.save('/tmp/out_raw.png');i.save(OUT,'WEBP',quality=84,method=6);print(i.size,os.path.getsize(OUT))
