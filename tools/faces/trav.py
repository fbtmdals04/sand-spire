"""여행자: 게임(js/hero.js 의 build)과 같은 치수와 색으로, 더 촘촘하게 만든다"""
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
# 모자: 게임과 같은 단면에 챙의 말림
pf=spline([(.001,1.808),(.05,1.806),(.080,1.794),(.0935,1.768),(.0975,1.730),(.1005,1.690),(.108,1.676),(.135,1.670),(.19,1.664),(.25,1.657),(.290,1.648),(.3005,1.641),(.3000,1.6355),(.290,1.6350),(.24,1.645),(.17,1.655),(.1,1.664),(.06,1.668)],10)
def brim(a,v,x,y,z):
    q=math.hypot(x,z);br=max(0,q-.1)/.2;y+=br*br*(math.cos(2*a)*-.022-.012+.030*nz(math.cos(a)*1.4+9,math.sin(a)*1.4,0));cr=max(0,(y-1.70)/.1)
    if q<.1 and y>1.70:# 윗머리의 눌린 자국
        y-=.016*math.exp(-(x/.022)**2)*min(1,max(0,(y-1.77)/.03));k=1+.035*cr*nz(math.cos(a)*1.3,math.sin(a)*1.3,y*9);x*=k;z*=k
    w=.0012*fb(x*14,y*14,z*14);return x*(1+w*2),y+w,z*(1+w*2)
o=lathe('hat',[(y,r,r,0) for r,y in pf],256,brim);o.data.materials.append(felt)
bd=spline([(.0990,1.682),(.1040,1.684),(.1046,1.700),(.1030,1.722),(.1010,1.727),(.0965,1.727)],8)
o=lathe('band',[(y,r,r,0) for r,y in bd],256,lambda a,v,x,y,z:(x*(1+.008*nz(a*3,y*60,1)),y+.0018*math.sin(a*2+1),z*(1+.008*nz(a*3,y*60,1))));o.data.materials.append(band)
# 얼굴을 감은 천: 비스듬히 겹친 띠
hd=spline([(1.45,.058,.064,0),(1.5,.071,.085,.012),(1.545,.080,.098,.012),(1.6,.084,.1,.004),(1.65,.079,.094,0),(1.69,.056,.067,0),(1.71,.01,.012,0)],26)
def wrapf(a,v,x,y,z):
    t=(y*34+.55*math.sin(a+.6)+.5*nz(math.sin(a)*1.2,y*8,math.cos(a)*1.2));k=t-math.floor(t);e=.0034*(1-k)**.6*(1 if k>.05 else k/.05)+.0011*fb(x*22,y*30,z*22);q=1+e/.085;return x*q,y,z*q
o=lathe('wrap',hd,256,wrapf);o.data.materials.append(wrapM)
# 고글
def ring(name,prof,c,rot,m,seg=96):
    vs=[];F=[];M=Vector(c)
    for r,h in prof:
        for i in range(seg):
            a=i/seg*2*math.pi;p=Vector((r*math.cos(a),r*math.sin(a),h));cs,sn=math.cos(rot),math.sin(rot);p=Vector((p.x*cs+p.z*sn,p.y,-p.x*sn+p.z*cs))+M;vs.append(G(*p))
    n=len(prof)
    for j in range(n-1):
        for i in range(seg):F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],F)
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
gl,t,b=mat('glass');b.inputs['Base Color'].default_value=(.004,.016,.020,1);b.inputs['Roughness'].default_value=.035;b.inputs['Specular IOR Level'].default_value=.9;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.02;b.inputs['Coat Tint'].default_value=(.75,.95,1,1)
for sd in(1,-1):
    c=(sd*.0395,1.578,.100);rt=sd*.28
    ring('pad',spline([(.0385,-.016),(.0405,-.008),(.0395,-.001),(.034,.001)],8),c,rt,leather)
    ring('cup',spline([(.0345,-.004),(.0358,.004),(.0352,.013),(.0362,.0155),(.0362,.0195),(.0345,.0215),(.0312,.0212),(.0300,.0185),(.0296,.013)],8),c,rt,brass)
    ring('lens',[(.0300*math.sin(k/24*math.pi/2)+1e-5,.0135+.0060*math.cos(k/24*math.pi/2)) for k in range(25)],c,rt,gl)
    for q in range(6):# 작은 나사
        a=q/6*2*math.pi+.3;r=.0330;p=Vector((r*math.cos(a),r*math.sin(a),.0215));p=Vector((p.x*math.cos(rt)+p.z*math.sin(rt),p.y,-p.x*math.sin(rt)+p.z*math.cos(rt)))+Vector(c);bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=.0015,location=G(*p));bpy.context.object.data.materials.append(brass)
bpy.ops.mesh.primitive_cylinder_add(radius=.0042,depth=.018,location=G(0,1.580,.1185),rotation=(0,math.pi/2,0));bpy.context.object.data.materials.append(brass)
st=spline([(1.564,.0905,.104,.004),(1.5655,.0935,.107,.004),(1.578,.0945,.108,.004),(1.5905,.0935,.107,.004),(1.592,.0905,.104,.004)],6)
o=lathe('strap',st,192);o.data.materials.append(leather)
# 목도리: 깊은 주름이 비스듬히 도는 세 겹
def scarf(ph,amp,fr):
    def f(a,v,x,y,z):
        u=y*fr+.9*math.sin(a+ph)+.35*math.sin(2*a+ph*2)+.8*nz(math.cos(a)*1.1+ph,y*10,math.sin(a)*1.1);r=1-abs(2*(u-math.floor(u))-1);e=amp*(r**.8-.45)+.0022*fb(x*16+ph,y*20,z*16);q=1+e*math.sin(math.pi*min(1,max(0,v)))**.5/.11;return x*q,y+.004*math.sin(a*1+ph)*1.5+.003*nz(math.cos(a)*2+ph,math.sin(a)*2,3),z*q
    return f
o=lathe('sc1',spline([(1.375,.088,.084,.012),(1.395,.128,.118,.012),(1.425,.139,.131,.013),(1.455,.132,.125,.014),(1.470,.116,.110,.014),(1.468,.095,.092,.014)],20),288,scarf(.3,.014,24));o.data.materials.append(scarfM)
o=lathe('sc2',spline([(1.435,.100,.098,.014),(1.447,.126,.121,.015),(1.470,.127,.122,.016),(1.492,.115,.113,.016),(1.503,.101,.102,.016),(1.498,.084,.088,.014)],20),288,scarf(2.1,.012,27));o.data.materials.append(scarfM)
o=lathe('sc3',spline([(1.478,.090,.094,.014),(1.486,.107,.108,.016),(1.503,.106,.108,.017),(1.518,.096,.101,.016),(1.524,.086,.093,.014),(1.518,.074,.083,.012)],18),288,scarf(4.0,.009,30));o.data.materials.append(scarfM)
# 코트와 망토: 게임 모양 그대로(똑바로 선 높이로 올림)
J=json.load(open(D+'/h0.json'));d=J['body'];near=lambda v,c:sum(abs(d['C'][v*3+k]-c[k]) for k in range(3))<.03
for i in range(len(d['P'])//3):d['P'][i*3+1]+=.065
o=mesh('coat',d,keep=lambda a:all(near(v,(.27,.17,.08)) for v in a) and max(d['P'][v*3+1] for v in a)>1.15 and max(abs(d['P'][v*3]) for v in a)<.20);m=o.modifiers.new('s','SUBSURF');m.render_levels=2;o.data.materials.append(coatM)
c=J['cape']
for i in range(len(c['P'])//3):c['P'][i*3+1]+=.065
o=mesh('cape',c);m=o.modifiers.new('s','SUBSURF');m.render_levels=2;o.data.materials.append(fabric('cape',(.010,.060,.062),.9,240,.3,sheen=.03))
# 어깨를 덮는 망토 깃: 앞은 열려 있다
def mantle(a,v,x,y,z):
    f=.5+.5*math.sin(a*9+1.5*nz(math.cos(a)*2,math.sin(a)*2,5));e=.010*v*f+.003*fb(x*12,y*12,z*12);q=1+e/.2;return x*q,y-.010*v*f,z*q
o=lathe('mantle',spline([(1.452,.100,.095,.0),(1.447,.135,.122,-.004),(1.428,.172,.140,-.010),(1.395,.212,.152,-.018),(1.34,.238,.165,-.026),(1.26,.250,.178,-.034),(1.15,.262,.19,-.04)],16),288,mantle,cut=math.radians(40))
k=o.modifiers.new('t','SOLIDIFY');k.thickness=.007;o.data.materials.append(bpy.data.materials['cape'])
H=1.600;camera((0,-2.6,H-.02),(0,0,H+.008),36*2.6/.505)
area('key',(-1.0,-1.9,H+.45),(0,0,H-.03),.9,46,(1,.95,.86));area('fill',(1.5,-1.5,H-.2),(0,0,H),1.6,18,(.86,.93,1));area('front',(0,-2.4,H-.5),(0,0,H-.05),.7,11,(1,.9,.78));area('rimL',(-.9,.9,H+.4),(0,0,H),.7,13,(1,.82,.56));area('rimR',(.9,.9,H+.4),(0,0,H),.7,16,(1,.82,.56));world((1,.90,.78),.22)
T=time.time();render(sys.argv[3] if len(sys.argv)>3 else 'trav0.png');print('걸린 시간',round(time.time()-T,1))
