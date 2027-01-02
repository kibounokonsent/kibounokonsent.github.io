# 部品の一覧からBlenderのメッシュと材質を作る
import bpy,numpy as np,json
from shop import *
def build(PARTS):
    V=[];F=[];U=[];K=[];P=[];D=[];o=0
    for vs,fs,us,m,p,d,s in PARTS:
        V+=[(x,-z,y)for x,y,z in vs];F+=[[i+o for i in f]for f in fs];U+=us;K+=[m]*len(fs);P+=[p]*len(fs);D+=[d]*len(fs);o+=len(vs)
    me=bpy.data.meshes.new('shop');me.from_pydata(V,[],F);uv=me.uv_layers.new(name='uv0');uv.data.foreach_set('uv',np.array(U,dtype='f').ravel())
    for n,a in(('kind',K),('piece',P)): q=me.attributes.new(n,'INT','FACE');q.data.foreach_set('value',np.array(a,dtype='i4'))
    q=me.attributes.new('dens','FLOAT','FACE');q.data.foreach_set('value',np.array(D,dtype='f'));q=me.attributes.new('gone','FLOAT','FACE');q.data.foreach_set('value',np.array([1. if PCS[p].get('th') is not None and (PCS[p]['c'][1]>1.2) else 0. for p in P],dtype='f'))
    me.polygons.foreach_set('material_index',np.array(K,dtype='i4'));me.polygons.foreach_set('use_smooth',np.ones(len(F),dtype=bool));me.set_sharp_from_angle(angle=.86);ob=bpy.data.objects.new('shop',me);bpy.context.scene.collection.objects.link(ob)
    im=bpy.data.images.load('/home/claude/sffs/game/art/albedo.webp');nr=bpy.data.images.load('/home/claude/sffs/game/art/nr.webp');nr.colorspace_settings.name='Non-Color';nl=14
    for n in MN:
        l,c,metal,ro,s,em=M[n];m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;N.clear();out=N.new('ShaderNodeOutputMaterial');b=N.new('ShaderNodeBsdfPrincipled')
        uvn=N.new('ShaderNodeUVMap');uvn.uv_map='uv0';sep=N.new('ShaderNodeSeparateXYZ');L.new(uvn.outputs[0],sep.inputs[0]);fr=N.new('ShaderNodeMath');fr.operation='FRACT';L.new(sep.outputs[1],fr.inputs[0]);ma=N.new('ShaderNodeMath');ma.operation='MULTIPLY_ADD';L.new(fr.outputs[0],ma.inputs[0]);ma.inputs[1].default_value=.996/nl;ma.inputs[2].default_value=(nl-1-l+.002)/nl;co=N.new('ShaderNodeCombineXYZ');L.new(sep.outputs[0],co.inputs[0]);L.new(ma.outputs[0],co.inputs[1])
        t=N.new('ShaderNodeTexImage');t.image=im;L.new(co.outputs[0],t.inputs[0]);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L.new(t.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*c,1);L.new(mx.outputs[2],b.inputs['Base Color'])
        r=N.new('ShaderNodeTexImage');r.image=nr;L.new(co.outputs[0],r.inputs[0]);rs=N.new('ShaderNodeSeparateColor');L.new(r.outputs[0],rs.inputs[0]);rm=N.new('ShaderNodeMath');rm.operation='MULTIPLY';rm.use_clamp=True;L.new(rs.outputs[2],rm.inputs[0]);rm.inputs[1].default_value=ro;L.new(rm.outputs[0],b.inputs['Roughness'])
        b.inputs['Metallic'].default_value=metal;b.inputs['Metallic'].name
        if em: e=b.inputs['Emission Strength'];b.inputs['Emission Color'].default_value=(*c,1);e.default_value=em*13 if n=='lamp' else em*(16 if n=='warm' else 2)
        L.new(b.outputs[0],out.inputs[0]);me.materials.append(m)
    md=ob.modifiers.new('tr','TRIANGULATE');md.keep_custom_normals=False;bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.modifier_apply(modifier='tr')
    md=ob.modifiers.new('wn','WEIGHTED_NORMAL');md.keep_sharp=True;md.mode='FACE_AREA_WITH_ANGLE';bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.modifier_apply(modifier='wn');return ob
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.render.threads_mode='AUTO';s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.max_bounces=6;s.cycles.diffuse_bounces=4;s.cycles.sample_clamp_indirect=6;s.view_settings.view_transform='AgX'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.75,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.1;return s
def cam(s,p,t,fov=60,w=960,h=540,spp=40,out='/tmp/r.png'):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);s.collection.objects.link(o);p=Vector((p[0],-p[2],p[1]));t=Vector((t[0],-t[2],t[1]));o.location=p;o.rotation_euler=(t-p).to_track_quat('-Z','Y').to_euler();c.sensor_fit='VERTICAL';c.angle=math.radians(fov);s.camera=o;s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.samples=spp;s.render.filepath=out;bpy.ops.render.render(write_still=True)
