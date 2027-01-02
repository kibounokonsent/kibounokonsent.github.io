import sys;sys.path.insert(0,'/home/claude/sffs/art')
from bl import *
import time
from scipy.ndimage import gaussian_filter as gf
SZ=int(sys.argv[1]) if len(sys.argv)>1 else 2048;SPP=int(sys.argv[2]) if len(sys.argv)>2 else 40
s=scene();ob=build(PARTS);me=ob.data
# --- 光の焼き付け用の展開図 ---
import xatlas
t=time.time();nl=len(me.loops);nf=len(me.polygons);assert nl==nf*3;ls=np.arange(nf)*3;lt=np.full(nf,3)
dens=np.empty(nf,'f');me.attributes['dens'].data.foreach_get('value',dens);kind=np.empty(nf,'i4');me.attributes['kind'].data.foreach_get('value',kind);pc=np.empty(nf,'i4');me.attributes['piece'].data.foreach_get('value',pc)
vi=np.empty(nl,'i4');me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);uv=np.zeros((nl,2),'f4');at=xatlas.Atlas();cls=[]
for d in np.unique(dens):
    f=np.where(dens==d)[0];c=vi.reshape(-1,3)[f];q,iv=np.unique(c.ravel(),return_inverse=True);at.add_mesh((co[q]*d).astype('f4'),iv.reshape(-1,3).astype('u4'));cls.append(f)
co_=xatlas.ChartOptions();co_.max_iterations=1;co_.normal_deviation_weight=4;po=xatlas.PackOptions();po.resolution=SZ;po.padding=2;po.bilinear=True;at.generate(co_,po);print('atlas',at.width,at.height,at.atlas_count,at.chart_count,at.utilization,flush=True)
for k,f in enumerate(cls): vm,ix,u=at[k];uv.reshape(-1,3,2)[f]=u[ix].reshape(-1,3,2)
u1=me.uv_layers.new(name='uv1');me.uv_layers.active=u1;u1.data.foreach_set('uv',uv.ravel())
E_=uv.reshape(-1,3,2);W_=co[vi].reshape(-1,3,3);a3=np.linalg.norm(np.cross(W_[:,1]-W_[:,0],W_[:,2]-W_[:,0]),axis=1)/2;l1=np.linalg.norm(W_[:,1]-W_[:,0],axis=1)/(np.linalg.norm(E_[:,1]-E_[:,0],axis=1)+1e-9);l2=np.linalg.norm(W_[:,2]-W_[:,1],axis=1)/(np.linalg.norm(E_[:,2]-E_[:,1],axis=1)+1e-9);print('stretch',np.percentile(np.log2(l1/l2)[a3>.3],[1,50,99]),uv.min(),uv.max(),time.time()-t,flush=True)
# --- 書き出し ---
me.calc_loop_triangles();nt=len(me.loop_triangles);tl=np.empty(nt*3,'i4');me.loop_triangles.foreach_get('loops',tl);tp=np.empty(nt,'i4');me.loop_triangles.foreach_get('polygon_index',tp);N=np.empty(nl*3,'f');me.corner_normals.foreach_get('vector',N);N=N.reshape(-1,3);u0=np.empty(nl*2,'f');me.uv_layers['uv0'].data.foreach_get('uv',u0);u0=u0.reshape(-1,2)
lf=np.repeat(np.arange(nf),lt);P=co[vi][:,[0,2,1]]*[1,1,-1];N=N[:,[0,2,1]]*[1,1,-1]
A=np.zeros(nl,dtype=[('p','<i2',4),('n','i1',4),('a','<f2',2),('b','<u2',2),('k','u1',4)]);A['p'][:,:3]=np.round(P*990);A['n'][:,:3]=np.round(N*127);A['a']=np.where(np.abs(u0)>200,u0%8,u0);A['b']=np.round(np.clip(uv,0,1)*65535);A['k'][:,0]=kind[lf];A['k'][:,1]=pc[lf]
q,inv=np.unique(A.view('V24').ravel(),return_inverse=True);ix=inv[tl].astype('<u4');open('/home/claude/sffs/game/art/shop.bin','wb').write(np.array([len(q),len(ix)],'<u4').tobytes()+q.tobytes()+ix.tobytes());import base64;json.dump({'b':base64.b64encode(np.array([len(q),len(ix)],'<u4').tobytes()+q.tobytes()+ix.tobytes()).decode()},open('/home/claude/sffs/game/art/shape.json','w'));print('verts',len(q),'tris',nt,flush=True)
json.dump(dict(mats=[[M[n][0],[round(c,4)for c in M[n][1]],M[n][2],M[n][3],M[n][5]]for n in MN],pieces=PCS),open('/home/claude/sffs/game/art/shop.json','w'),separators=(',',':'))
# --- 焼き付け ---
img=bpy.data.images.new('lm',SZ,SZ,float_buffer=True);img.colorspace_settings.name='Non-Color'
OPEN=[]
for m in me.materials:
    T=m.node_tree;Nn=T.nodes;b=[n for n in Nn if n.type=='BSDF_PRINCIPLED'][0];b.inputs['Metallic'].default_value=0
    for l in list(b.inputs['Roughness'].links): T.links.remove(l)
    b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
    i=Nn.new('ShaderNodeTexImage');i.image=img;uvn=Nn.new('ShaderNodeUVMap');uvn.uv_map='uv1';T.links.new(uvn.outputs[0],i.inputs[0]);Nn.active=i;i.select=True
    at=Nn.new('ShaderNodeAttribute');at.attribute_name='gone';mu=Nn.new('ShaderNodeMath');mu.operation='MULTIPLY';T.links.new(at.outputs['Fac'],mu.inputs[0]);mu.inputs[1].default_value=0;OPEN.append(mu);tr=Nn.new('ShaderNodeBsdfTransparent');mix=Nn.new('ShaderNodeMixShader');T.links.new(mu.outputs[0],mix.inputs[0]);T.links.new(b.outputs[0],mix.inputs[1]);T.links.new(tr.outputs[0],mix.inputs[2]);o=[n for n in Nn if n.type=='OUTPUT_MATERIAL'][0];T.links.new(mix.outputs[0],o.inputs[0])
me.uv_layers.active=me.uv_layers['uv1'];s.cycles.samples=SPP;s.cycles.max_bounces=5;s.cycles.diffuse_bounces=3;s.render.bake.margin=3;s.render.bake.use_pass_color=False;s.render.bake.use_pass_direct=s.render.bake.use_pass_indirect=True
bg=s.world.node_tree.nodes['Background'];sun=bpy.data.lights.new('sun','SUN');so=bpy.data.objects.new('sun',sun);s.collection.objects.link(so);so.rotation_euler=Vector((5.5,-13,7.5)).to_track_quat('Z','Y').to_euler();sun.angle=.03
def em(k):
    for m in me.materials:
        b=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];e=b.inputs['Emission Strength'];m['e']=m.get('e',e.default_value);e.default_value=m['e']*k
out=[]
for nm,lamp,sky,sunk,op in(('lamp',1,0,0,0),('day',0,1.0,4.0,0),('open',0,1.0,0,1)):
    t=time.time();em(lamp);bg.inputs[0].default_value=(1,1,1,1);bg.inputs[1].default_value=sky;sun.energy=sunk
    for q in OPEN:q.inputs[1].default_value=op
    bpy.ops.object.bake(type='DIFFUSE');a=np.empty(SZ*SZ*4,'f');img.pixels.foreach_get(a);a=a.reshape(SZ,SZ,4);g=a[...,:3]@[.3,.5,.2];out.append(g);np.save(f'/tmp/lm_{nm}.npy',g);print(nm,g.mean(),np.percentile(g,[50,90,99]),time.time()-t,flush=True)
# --- 映り込み用の全景 ---
em(1);bg.inputs[0].default_value=(.75,.87,1,1);bg.inputs[1].default_value=1.2;sun.energy=3
for q in OPEN:q.inputs[1].default_value=0
c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=(0,.2,1.75);o.rotation_euler=(math.pi/2,0,0);c.type='PANO';c.panorama_type='EQUIRECTANGULAR';s.camera=o;s.render.resolution_x=1024;s.render.resolution_y=512;s.cycles.samples=40;s.render.image_settings.file_format='OPEN_EXR';s.render.filepath='/tmp/env.exr';bpy.ops.render.render(write_still=True);print('done',flush=True)
