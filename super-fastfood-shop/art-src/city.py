# 窓の外の街。正面の半周ぶんを円筒に描き、残りは左右反転でつなぐ
import bpy,math,random,sys
from mathutils import Vector
random.seed(7);rn=random.uniform;NIGHT=len(sys.argv)>1
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.use_denoising=True;s.cycles.samples=12 if NIGHT else 20;s.cycles.max_bounces=3
def M(n,c,r=.8,me=0,em=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=me
    if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    return m
walls=[M('w%d'%i,c,.9)for i,c in enumerate([(.55,.47,.38),(.42,.2,.13),(.62,.6,.55),(.3,.33,.36),(.66,.52,.33),(.5,.27,.2),(.38,.4,.38),(.7,.66,.58)])];trim=M('t',(.7,.68,.63));glass=M('g',(.05,.08,.11),.04,.6);lit=[M('l%d'%i,c,.5,0,1.25 if NIGHT else .12)for i,c in enumerate([(1,.72,.38),(1,.83,.55),(.75,.88,1)])];road=M('r',(.07,.07,.075),.8);walk=M('s',(.42,.41,.39),.9);white=M('wh',(.75,.75,.72));dark=M('d',(.03,.03,.035),.4);awn=[M('a%d'%i,c,.7)for i,c in enumerate([(.55,.05,.04),(.04,.25,.16),(.06,.16,.4),(.75,.45,.05),(.5,.47,.42)])];sign=[M('sg%d'%i,c,.5,0,2.2 if NIGHT else .5)for i,c in enumerate([(1,.25,.12),(.2,.8,.6),(1,.75,.2),(.35,.55,1),(1,.9,.75)])];leaf=[M('lf%d'%i,c,.9)for i,c in enumerate([(.07,.17,.035),(.1,.22,.05),(.05,.13,.03)])];bark=M('b',(.1,.06,.035));lampm=M('lp',(1,.8,.5),.5,0,40 if NIGHT else 0.01)
B={}
RL=random.Random(3)
def pick(pr): a,b=RL.random(),RL.randrange(3);return lit[b] if a<pr else glass
def box(x0,x1,y0,y1,z0,z1,m,rot=None): # 街の座標：y=奥行き, z=高さ
    V,F=B.setdefault(m.name,([],[]));o=len(V);P=[(x,y,z)for x in(x0,x1)for y in(y0,y1)for z in(z0,z1)]
    if rot: c,sn=math.cos(rot),math.sin(rot);P=[(x*c-y*sn,x*sn+y*c,z)for x,y,z in P]
    V.extend(P);F.extend([[o+i for i in f]for f in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))])
def bldg(x,w,d,h,y,rot=0):
    m=random.choice(walls);box(x,x+w,y,y+d,0,h,m,rot);box(x-.15,x+w+.15,y-.25,y+d,h,h+.35,trim,rot);fl=3.1;n=max(1,int(w/rn(2,2.8)));a=w/n;ww=rn(.45,.72);g=4.0
    box(x,x+w,y-.18,y,3.6,3.85,trim,rot);k=max(1,int(w/5));b=w/k
    for i in range(k):
        q=x+b*i;box(q+.35,q+b-.35,y-.06,y+.1,.5,3.0,pick(.75),rot);[box(q+.35+(b-.7)*t-.04,q+.35+(b-.7)*t+.04,y-.12,y,.3,3.05,dark,rot)for t in(0,.33,.66,1)]
        if random.random()<.75: aw=random.choice(awn);[box(q+.2+(b-.4)*j/8,q+.2+(b-.4)*(j+1)/8,y-1.1+t*.27,y-1.1+(t+1)*.27,2.75+t*.13,2.85+t*.13,aw if j%2 else white,rot)for j in range(8)for t in range(4)]
        if random.random()<.8: box(q+.6,q+b-.6,y-.25,y-.1,3.12,3.55,random.choice(sign),rot)
    z=g+.5
    while z+2.2<h:
        for i in range(n):
            c=x+a*(i+.5);u=a*ww/2;box(c-u-.1,c+u+.1,y-.08,y,z-.1,z+1.85,trim,rot);box(c-u,c+u,y-.1,y+.05,z,z+1.75,pick(.4 if NIGHT else .07),rot);box(c-.03,c+.03,y-.13,y,z,z+1.75,trim,rot);box(c-u-.14,c+u+.14,y-.24,y,z-.2,z-.1,trim,rot)
        z+=fl
def tree(x,y):
    box(x-.11,x+.11,y-.11,y+.11,0,2.6,bark)
    for _ in range(60):
        r=rn(.22,.55);a=rn(0,6.3);q=rn(0,1)**.5*1.35;hh=rn(-1,1);p=(x+math.cos(a)*q*(1-hh*hh*.5),y+math.sin(a)*q*(1-hh*hh*.5),4.0+hh*1.45);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=r,location=p);o=bpy.context.object;o.data.materials.append(random.choice(leaf));o.rotation_euler=(rn(0,3),rn(0,3),0)
        for v in o.data.vertices: v.co*=rn(.8,1.16)
def car(x,y,c):
    box(x-2.1,x+2.1,y-.85,y+.85,.32,.85,c);box(x-1.2,x+1.3,y-.76,y+.76,.85,1.4,dark);box(x-1.05,x+1.15,y-.78,y+.78,1.36,1.44,c);[box(x+q-.3,x+q+.3,y-.9,y+.9,0,.6,dark)for q in(-1.35,1.35)];box(x+2.05,x+2.13,y-.7,y+.7,.55,.7,lit[1])
x=-62
while x<62: w=rn(8,15);bldg(x,w,10,rn(9,24),25.5);x+=w+rn(0,.5)
x=-90
while x<90: w=rn(14,26);bldg(x,w,14,rn(24,46),46);x+=w+rn(1,6)
for sd in(-1,1):
    for k in range(3): bldg(-26+k*14-(0),13,10,rn(9,18),40,rot=sd*1.25)
box(-120,120,7.6,12.4,-.3,0,walk);box(-120,120,12.4,21.5,-.4,-.14,road);box(-120,120,21.5,70,-.3,0,walk);[box(i*4-60,i*4-58,16.9,17.05,-.139,-.13,white)for i in range(30)];[box(-3+i*.95,-2.5+i*.95,12.6,21.3,-.139,-.13,white)for i in range(7)]
for X in(-31,-21,-11.5,11.5,21,31): tree(X,23.2)
for X in(-26,-7,8.5,26): box(X-.05,X+.05,22.4,22.5,0,5.2,dark);box(X-.05,X+.05,21.6,22.5,5.1,5.2,dark);box(X-.15,X+.15,21.5,21.9,5.0,5.12,lampm)
for X,Y,c in((-17,20.3,awn[0]),(-9.5,20.3,white),(15,20.3,awn[2]),(24,20.3,awn[3]),(9,14.4,awn[4])): car(X,Y,c)
for n,(V,F) in B.items(): me=bpy.data.meshes.new(n);me.from_pydata(V,[],F);me.materials.append(bpy.data.materials[n]);o=bpy.data.objects.new(n,me);s.collection.objects.link(o)
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;N=w.node_tree.nodes;bg=N['Background']
if NIGHT: bg.inputs[0].default_value=(.01,.016,.05,1);bg.inputs[1].default_value=1
else:
    tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L=w.node_tree.links;L.new(tc.outputs['Generated'],sp.inputs[0]);ra=N.new('ShaderNodeValToRGB');L.new(sp.outputs[2],ra.inputs[0]);e=ra.color_ramp.elements;e[0].position=0;e[0].color=(.78,.87,.95,1);e[1].position=.5;e[1].color=(.16,.38,.75,1);nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=3.2;nz.inputs['Detail'].default_value=7;mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,3.2);L.new(tc.outputs['Generated'],mp.inputs[0]);L.new(mp.outputs[0],nz.inputs[0]);cr=N.new('ShaderNodeValToRGB');L.new(nz.outputs[0],cr.inputs[0]);cr.color_ramp.elements[0].position=.5;cr.color_ramp.elements[1].position=.68;mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(cr.outputs[0],mx.inputs[0]);L.new(ra.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(1,1,1,1);L.new(mx.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=1.0
    sn=bpy.data.lights.new('s','SUN');sn.energy=3.6;sn.color=(1,.93,.82);sn.angle=.02;o=bpy.data.objects.new('s',sn);s.collection.objects.link(o);o.rotation_euler=Vector((-5,-9,9)).to_track_quat('Z','Y').to_euler()
c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=(0,3,1.7);o.rotation_euler=(math.pi/2,0,0);c.type='PANO';c.panorama_type='CENTRAL_CYLINDRICAL';c.central_cylindrical_range_u_min=-math.pi/2;c.central_cylindrical_range_u_max=math.pi/2;c.central_cylindrical_range_v_min=(-.5-1.7)/32;c.central_cylindrical_range_v_max=(14.5-1.7)/32;c.central_cylindrical_radius=1;c.clip_end=500;s.camera=o;s.view_settings.view_transform='Standard'
s.render.resolution_x=2048 if NIGHT else 4096;s.render.resolution_y=306 if NIGHT else 612;s.render.filepath='/tmp/city%s.png'%('n' if NIGHT else '');bpy.ops.render.render(write_still=True);print('city ok')
