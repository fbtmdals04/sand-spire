"""IShowSpeed: 게임 모델과 그림 그대로, 피부·머리카락·눈·옷감의 질감만 나눈다"""
from lib import *
import time,bmesh
from fix import fix
size=int(sys.argv[1]);sm=int(sys.argv[2]);s=reset(size,sm);d=json.load(open(D+'/h1.json'))['body'];d['uvfix']={str(k):v for k,v in fix(d,D+'/tex.png')[0].items()};H=1.595
o=mesh('speed',d,keep=lambda a:max(d['P'][v*3+1] for v in a)>1.15)
bm=bmesh.new();bm.from_mesh(o.data);bm.faces.ensure_lookup_table();seen=set();isl=[]
for f in bm.faces:
    if f.index in seen:continue
    st=[f];seen.add(f.index);c=[]
    while st:
        g=st.pop();c.append(g.index)
        for e in g.edges:
            for h in e.link_faces:
                if h.index not in seen:seen.add(h.index);st.append(h)
    isl.append((c,sum(v.co.x for i in c for v in bm.faces[i].verts)/sum(len(bm.faces[i].verts) for i in c),min(v.co.z for i in c for v in bm.faces[i].verts),max(v.co.z for i in c for v in bm.faces[i].verts)))
bm.free();img=bpy.data.images.load(D+'/tex.png')
def base(name):
    m,t,b=mat(name);tx=t.nodes.new('ShaderNodeTexImage');tx.image=img;return m,t,b,tx
def bump(t,b,scale,strength,dist=.001):
    n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=4;c=t.nodes.new('ShaderNodeTexCoord');t.links.new(c.outputs['Object'],n.inputs['Vector']);u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=strength;u.inputs['Distance'].default_value=dist;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
# 머리: 피부와 머리카락을 그림의 밝기로 나눈다
m,t,b,tx=base('head');bw=t.nodes.new('ShaderNodeRGBToBW');t.links.new(tx.outputs[0],bw.inputs[0])
mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs['Factor'].default_value=1
def ramp(a,bv,pa,pb,sock):
    r=t.nodes.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=pa;r.inputs['From Max'].default_value=pb;r.inputs['To Min'].default_value=a;r.inputs['To Max'].default_value=bv;t.links.new(bw.outputs[0],r.inputs['Value']);t.links.new(r.outputs[0],b.inputs[sock])
q=t.nodes.new('ShaderNodeMapRange');q.inputs['From Min'].default_value=.015;q.inputs['From Max'].default_value=.05;q.inputs['To Min'].default_value=.35;q.inputs['To Max'].default_value=1;t.links.new(bw.outputs[0],q.inputs['Value']);ci=[i for i in mx.inputs if i.type=='RGBA'];co=[i for i in mx.outputs if i.type=='RGBA'];t.links.new(tx.outputs[0],ci[0]);t.links.new(q.outputs[0],ci[1]);t.links.new(co[0],b.inputs['Base Color'])
ramp(.55,.45,.012,.05,'Roughness');ramp(.12,.34,.012,.05,'Specular IOR Level');ramp(0,.16,.02,.06,'Subsurface Weight');b.inputs['Subsurface Radius'].default_value=(1,.35,.2);b.inputs['Subsurface Scale'].default_value=.012;bump(t,b,900,.10,.0006);o.data.materials.append(m)
m,t,b,tx=base('shirt');t.links.new(tx.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.78;b.inputs['Sheen Weight'].default_value=.08;b.inputs['Specular IOR Level'].default_value=.2;bump(t,b,520,.25,.001);o.data.materials.append(m)
m,t,b,tx=base('eye');t.links.new(tx.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.08;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.03;o.data.materials.append(m)
m,t,b=mat('stud');b.inputs['Base Color'].default_value=(.9,.9,.92,1);b.inputs['Metallic'].default_value=.9;b.inputs['Roughness'].default_value=.12;o.data.materials.append(m)
mo,t,b=mat('mouth');b.inputs['Base Color'].default_value=(.03,.008,.006,1);b.inputs['Roughness'].default_value=.9;o.data.materials.append(mo)
for c,cx,lo,hi in isl:
    n=len(c);k=0
    if 1000<n<5000:k=1
    elif 200<n<1000 and lo>1.58:k=2
    elif 100<n<1000 and abs(cx)<.01:k=4
    elif 60<n<200 and abs(cx)>.06:k=3
    print(n,'x',round(cx,3),round(lo,3),round(hi,3),'->',k)
    for i in c:o.data.polygons[i].material_index=k
# 머릿속을 막아 뒤쪽 빛이 눈가와 입가의 틈으로 새지 않게 한다
P=d['P'];hd=[(P[i],P[i+1],P[i+2]) for i in range(0,len(P),3) if 1.50<P[i+1]<1.66];zf=max(p[2] for p in hd);zb=min(p[2] for p in hd);xw=max(abs(p[0]) for p in hd);print('머리 앞뒤',zf,zb,xw)
mk,t,b=mat('in');b.inputs['Base Color'].default_value=(.02,.006,.004,1);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
for c,rr in(((0,1.605,(zf+zb)/2-.015),(.058,.080,(zf-zb)*.33)),):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=1,location=G(*c));q=bpy.context.object;q.scale=(rr[0],rr[2],rr[1]);q.data.materials.append(mk)
camera((0,-2.6,H+.03),(0,0,H-.005),36*2.6/.40)
area('key',(-1.0,-1.9,H+.85),(0,0,H),.9,46,(1,.95,.88));area('fill',(1.5,-1.5,H+.0),(0,0,H),1.6,15,(.86,.93,1));area('front',(0,-2.8,H+.15),(0,0,H),.5,7);area('rimL',(-.75,1.5,H+.5),(0,0,H+.05),.7,16,(1,.84,.6));area('rimR',(.75,1.5,H+.5),(0,0,H+.05),.7,20,(1,.84,.6));world((1,.94,.86),.16)
T=time.time();render(sys.argv[3] if len(sys.argv)>3 else 'speed0.png');print('걸린 시간',round(time.time()-T,1))
