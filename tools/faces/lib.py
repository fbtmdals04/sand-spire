"""인물 사진 공통 도구: 게임 모양 읽기, 사진관 조명, 카메라(블렌더 bpy)"""
import bpy,json,math,sys,os
from mathutils import Vector
D=os.environ['FACES'] # 꺼낸 모양과 만든 사진을 두는 임시 폴더
def reset(size=384,samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True
    try:s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e:print(e)
    s.render.resolution_x=s.render.resolution_y=size;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','4'))
    s.view_settings.view_transform='AgX' if os.environ.get('AGX') else 'Standard';s.cycles.max_bounces=8
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;return s
def world(col,st):
    b=next(n for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND') if bpy.context.scene.world.node_tree.nodes else None
    if not b:
        t=bpy.context.scene.world.node_tree;b=t.nodes.new('ShaderNodeBackground');o=t.nodes.new('ShaderNodeOutputWorld');t.links.new(b.outputs[0],o.inputs[0])
    b.inputs[0].default_value=(*col,1);b.inputs[1].default_value=st
def area(name,loc,target,size,power,col=(1,1,1)):
    l=bpy.data.lights.new(name,'AREA');l.shape='DISK';l.size=size;l.energy=power;l.color=col;o=bpy.data.objects.new(name,l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def camera(loc,target,lens=85):
    c=bpy.data.cameras.new('c');c.lens=lens;c.sensor_width=36;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o
def G(x,y,z):return(x,-z,y)
def mesh(name,d,keep=None):
    """게임 모양을 그대로 가져온다. 같은 자리의 점은 합쳐 매끈하게"""
    P=d['P'];n=len(P)//3;key={};ids=[];vs=[]
    for i in range(n):
        k=(round(P[i*3],4),round(P[i*3+1],4),round(P[i*3+2],4))
        if d.get('grp'):k=(*k,d['grp'][i])
        if k not in key:key[k]=len(vs);vs.append(G(*P[i*3:i*3+3]))
        ids.append(key[k])
    I=d['I'];F=[];src=[];tri=[]
    for t in range(0,len(I),3):
        a=I[t:t+3];f=[ids[x] for x in a]
        if len(set(f))<3 or(keep and not keep(a)):continue
        F.append(f);src.append(a);tri.append(t//3)
    m=bpy.data.meshes.new(name);m.from_pydata(vs,[],F);src2=[src[i] for i in range(len(src))]
    if d.get('U'):
        u=m.uv_layers.new(name='uv')
        X=d.get('uvfix',{})
        for p,a,t in zip(m.polygons,src2,tri):
            for li,v in zip(p.loop_indices,a):q=X.get(str(t)) or d['U'][v*2:v*2+2];u.data[li].uv=(q[0],1-q[1])
    if d.get('C'):
        c=m.color_attributes.new('col','FLOAT_COLOR','CORNER')
        for p,a in zip(m.polygons,src2):
            for li,v in zip(p.loop_indices,a):c.data[li].color=(*d['C'][v*3:v*3+3],1)
    for p in m.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);return o
def mat(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b:
        b=t.nodes.new('ShaderNodeBsdfPrincipled');o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(b.outputs[0],o.inputs[0])
    return m,t,b
def render(f):
    bpy.context.scene.render.filepath=os.path.join(D,f);bpy.ops.render.render(write_still=True)
