"""마네킹: 99 는 직접 넣은 캐릭터, no 는 캐릭터를 모르는 예전 기록"""
from lib import *
import time
from mathutils import noise
size=int(sys.argv[1]);sm=int(sys.argv[2]);s=reset(size,sm)
def nz(*p):return noise.noise(Vector(p))
def fb(x,y,z,o=4):return noise.fractal(Vector((x,y,z)),1,2,o)
def lathe(name,rows,seg=192,f=None,cut=0):
    """rows: (높이, 가로 반지름, 앞뒤 반지름, 앞뒤 중심). f(a,j,x,y,z)->(x,y,z) 로 주름을 준다. 게임 좌표"""
    vs=[];F=[]
    for j,(y,rx,rz,c) in enumerate(rows):
        for i in range(seg):
            a=cut+i/(seg-1 if cut else seg)*(2*math.pi-2*cut);x,z=rx*math.sin(a),c+rz*math.cos(a);p=(x,y,z)
            if f:p=f(a,j/(len(rows)-1),*p)
            vs.append(G(*p))
    for j in range(len(rows)-1):
        for i in range(seg-1 if cut else seg):F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    m=bpy.data.meshes.new(name);m.from_pydata(vs,[],F)
    for p in m.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);return o
def spline(P,n):
    """점들을 매끈하게 잇기(캐트멀롬)"""
    out=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n):
            t=k/n;out.append(tuple(.5*((2*q)+(-p+r)*t+(2*p-5*q+4*r-u)*t*t+(-p+3*q-3*r+u)*t**3) for p,q,r,u in zip(a,b,c,d)))
    return out+[tuple(P[-1])]
def fabric(name,col,rough=.85,weave=0,bs=.3,col2=None,ns=14,sheen=.3,fine=700):
    m,t,b=mat(name);c=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=ns;n.inputs['Detail'].default_value=8;t.links.new(c.outputs['Object'],n.inputs['Vector']);r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.70;r.color_ramp.elements[0].color=(*[x*.62 for x in col],1);r.color_ramp.elements[1].color=(*(col2 or [min(1,x*1.5) for x in col]),1);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=.25;b.inputs['Sheen Weight'].default_value=sheen;b.inputs['Sheen Roughness'].default_value=.5
    h=t.nodes.new('ShaderNodeTexNoise');h.inputs['Scale'].default_value=fine;h.inputs['Detail'].default_value=3;t.links.new(c.outputs['Object'],h.inputs['Vector']);H=h.outputs[0]
    if weave:
        w1=t.nodes.new('ShaderNodeTexWave');w2=t.nodes.new('ShaderNodeTexWave');w2.bands_direction='Z';ad=t.nodes.new('ShaderNodeMath');ad.operation='ADD'
        for w in(w1,w2):w.inputs['Scale'].default_value=weave;w.inputs['Distortion'].default_value=1.2;w.inputs['Detail'].default_value=2;t.links.new(c.outputs['Object'],w.inputs['Vector'])
        t.links.new(w1.outputs[1],ad.inputs[0]);t.links.new(w2.outputs[1],ad.inputs[1]);a2=t.nodes.new('ShaderNodeMath');a2.operation='ADD';t.links.new(ad.outputs[0],a2.inputs[0]);t.links.new(H,a2.inputs[1]);H=a2.outputs[0]
    u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bs;u.inputs['Distance'].default_value=.0012;t.links.new(H,u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);return m
def metal(name,col,rough,metallic=1):
    m,t,b=mat(name);b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metallic;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=90;n.inputs['Detail'].default_value=6;r=t.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=rough*.55;r.inputs['To Max'].default_value=rough*1.6;t.links.new(n.outputs[0],r.inputs['Value']);t.links.new(r.outputs[0],b.inputs['Roughness']);return m
HAT=(.105,.055,.027);TEAL=(.004,.150,.145);WRAP=(.42,.29,.155);COAT=(.20,.120,.055);BELT=(.030,.014,.009)
felt=fabric('felt',HAT,.9,0,.35,ns=9,sheen=.04,fine=420);band=fabric('band',TEAL,.6,260,.25,ns=12,sheen=.03);scarfM=fabric('scarf',TEAL,.85,330,.45,ns=10,sheen=.05);wrapM=fabric('wrap',WRAP,.9,300,.5,ns=11,sheen=.03);coatM=fabric('coat',COAT,.9,240,.4,ns=8,sheen=.03);leather=fabric('leather',BELT,.45,0,.5,ns=30,sheen=0,fine=260)
brass=metal('brass',(.72,.42,.13),.26)
# 마네킹: kind 99 는 직접 넣은 캐릭터(흰 도자기에 별), no 는 모르는 기록(무광)
kind=sys.argv[3]
if kind=='99':
    M,t,b=mat('p');b.inputs['Base Color'].default_value=(.74,.70,.86,1);b.inputs['Roughness'].default_value=.32;b.inputs['Coat Weight'].default_value=.5;b.inputs['Coat Roughness'].default_value=.12;b.inputs['Subsurface Weight'].default_value=.15;b.inputs['Subsurface Scale'].default_value=.02
else:
    M,t,b=mat('p');b.inputs['Base Color'].default_value=(.20,.135,.11,1);b.inputs['Roughness'].default_value=.7;b.inputs['Specular IOR Level'].default_value=.3
def face(a,v,x,y,z):
    """정면에 코, 눈두덩, 입술, 턱의 부드러운 굴곡"""
    if abs(a if a<math.pi else a-2*math.pi)<1.25 and z>0:
        g=lambda cx,cy,sx,sy:math.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2);ny=max(0,min(1,(1.622-y)/.055));e=.020*math.exp(-(x/(.0075+.006*ny))**2)*(ny**1.3 if y>1.567 else math.exp(-((y-1.567)/.007)**2));e+=.004*g(0,1.640,.045,.010)-.009*(g(.030,1.617,.017,.012)+g(-.030,1.617,.017,.012))+.0045*(g(.030,1.614,.012,.007)+g(-.030,1.614,.012,.007));e+=.0055*g(0,1.5445,.017,.0042)+.0060*g(0,1.5345,.0150,.0048)-.0032*g(0,1.5395,.020,.0018)-.003*g(0,1.525,.016,.005)+.005*g(0,1.508,.017,.012)+.004*(g(.042,1.580,.018,.018)+g(-.042,1.580,.018,.018));return x,y,z+e
    return x,y,z
o=lathe('head',spline([(1.492,.004,.004,.040),(1.494,.022,.022,.040),(1.502,.038,.046,.028),(1.522,.053,.070,.014),(1.555,.064,.086,.004),(1.595,.071,.095,-.002),(1.628,.0765,.101,-.005),(1.660,.0755,.099,-.007),(1.690,.063,.085,-.009),(1.710,.041,.057,-.010),(1.7185,.016,.022,-.010),(1.7193,.001,.001,-.010)],20),320,face);o.data.materials.append(M)
o=lathe('neck',spline([(1.30,.235,.100,-.022),(1.372,.212,.098,-.022),(1.408,.165,.088,-.022),(1.430,.105,.074,-.020),(1.450,.064,.060,-.016),(1.475,.052,.055,-.010),(1.500,.053,.056,-.006),(1.540,.050,.050,-.004)],20),256);o.data.materials.append(M)
for sd in(1,-1):
    vs=[];F=[];n=40;k=18
    for i in range(n):
        u=i/n*2*math.pi;rx=.012*(1-.18*math.sin(u));ry=.021+.003*math.sin(u)
        for j in range(k):
            w=j/k*2*math.pi;rr=.0046;cz=math.cos(u)*rx;cy=math.sin(u)*ry;vs.append(G(sd*(.0715+.005*math.cos(u+2.6)+rr*math.sin(w)),1.592+cy*(1+rr/ry*math.cos(w)),-.012+cz*(1+rr/rx*math.cos(w))))
    for i in range(n):
        for j in range(k):F.append((i*k+j,i*k+(j+1)%k,((i+1)%n)*k+(j+1)%k,((i+1)%n)*k+j))
    me=bpy.data.meshes.new('ear');me.from_pydata(vs,[],F);[setattr(p,'use_smooth',True) for p in me.polygons];e=bpy.data.objects.new('ear',me);bpy.context.collection.objects.link(e);e.data.materials.append(M)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=1,location=G(sd*.0705,1.592,-.012));q=bpy.context.object;q.scale=(.0055,.011,.019);q.data.materials.append(M);[setattr(p,'use_smooth',True) for p in q.data.polygons]
if kind=='99':
    vs=[G(0,0,.006)]+[G((.030 if i%2==0 else .0125)*math.sin(i*math.pi/5),(.030 if i%2==0 else .0125)*math.cos(i*math.pi/5),0) for i in range(10)];me=bpy.data.meshes.new('star');me.from_pydata(vs,[],[(0,1+(i+1)%10,1+i) for i in range(10)]);e=bpy.data.objects.new('star',me);bpy.context.collection.objects.link(e);e.location=G(0,1.428,.066);e.rotation_euler=(math.radians(-28),0,0);e.scale=(1.05,1.6,1.05);e.data.materials.append(metal('gold',(.95,.60,.12),.2))
H=1.575;camera((0,-2.6,H+.03),(0,0,H-.005),36*2.6/.385);p=1 if kind=='99' else .75
area('key',(-1.1,-1.8,H+.8),(0,0,H),.8,44*p,(1,.96,.92));area('fill',(1.5,-1.5,H),(0,0,H),1.6,9*p,(.86,.90,1));area('rimL',(-.9,.9,H+.35),(0,0,H),.6,20*p,(.8,.75,1) if kind=='99' else (1,.85,.7));area('rimR',(.9,.9,H+.35),(0,0,H),.6,26*p,(.8,.75,1) if kind=='99' else (1,.85,.7));world((.9,.88,1),.14*p)
T=time.time();render(f'man{kind}.png');print('걸린 시간',round(time.time()-T,1))
