/* 2장 화면: 허공에 뜬 대리석 건축과 검은 태양. 그림자맵 없이 가볍게 그린다 */
import * as T from './three.bundle.js';
import {U} from './look.js';import {Hero} from './hero.js';import {DELAY,toFrame} from './world2.js';import {slab,FAR} from './stone2.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ONE=V(1,1,1),_m4=new T.Matrix4(),_q4=new T.Quaternion();
const X={iq:{value:new T.Matrix3()},bh:{value:V(.30,.17,.93).normalize()},fr:{value:0},heat:{value:0}};
const NZ='uniform sampler2D tN;uniform float time,fr,heat;uniform vec3 vg;vec3 vign(vec3 c){vec2 q=(gl_FragCoord.xy*vg.xy-vec2(.5,.54))/vec2(.7071,.7637);return mix(c,vec3(.02,.01,.05),clamp((length(q)-.5)/.5,0.,1.)*.45);}vec3 cool(vec3 c){float g=dot(c,vec3(.3,.55,.15));return mix(c,vec3(g*.72,g*.92,g*1.15),fr*.75);}';
const uni=()=>({tA:U.tA,tN:U.tN,time:U.time,vg:U.vg,...X});
function mat(on=1,o={}){return new T.ShaderMaterial({uniforms:{...uni(),on:{value:on}},fog:false,...o,vertexShader:`attribute vec4 aH;attribute float aZ;varying vec3 c,n,w;varying mat3 Mw;varying vec4 h;varying float zo;void main(){zo=aZ;c=position+vec3(0.,aH.y,0.);n=normal;h=aH;vec4 q=vec4(position,1.);Mw=mat3(1.);
#ifdef USE_INSTANCING
 q=instanceMatrix*q;Mw=mat3(instanceMatrix);
#endif
 q=modelMatrix*q;Mw=mat3(modelMatrix)*Mw;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,fragmentShader:`uniform highp sampler2DArray tA;varying vec3 c,n,w;varying mat3 Mw;varying vec4 h;varying float zo;uniform float on;uniform mat3 iq;uniform vec3 bh;${NZ}
float lod(vec2 a,vec2 b){float x=dot(a,a),y=dot(b,b);return 10.+.5*log2(max(max(x,y)*.3,min(x,y))+1e-9);}
void main(){vec3 nn=normalize(n),a=abs(nn),q=h.xyz-abs(c);float k=h.w;bool top=nn.y>.7&&c.y>h.y-.2;float und=smoothstep(-h.y+.02,-h.y-.06,c.y);if(k>9.5)und=1.;
 float e=top?min(q.x,q.z):a.x>.5?min(q.y,q.z):min(q.x,q.y);vec3 vw=cameraPosition-w;float D=length(vw);vec3 v=vw/D;
 /* 돌 결: 1장과 같은 진짜 돌 사진 무늬 + 요철 */
 float tl=k>9.5?.11:.30;vec3 s=c+h.xzy*1.7,aw=pow(a,vec3(6.));aw/=aw.x+aw.y+aw.z;vec3 dx=dFdx(c)*tl,dy=dFdy(c)*tl,o=s*tl;float lu=0.;vec3 d=vec3(0.);
 if(aw.x>.07){vec3 t=textureLod(tA,vec3(o.zy,0.),lod(dx.zy,dy.zy)).rgb;lu+=t.r*aw.x;d+=aw.x*vec3(0.,t.b*2.-1.,t.g*2.-1.);}
 if(aw.y>.07){vec3 t=textureLod(tA,vec3(o.xz,0.),lod(dx.xz,dy.xz)).rgb;lu+=t.r*aw.y;d+=aw.y*vec3(t.g*2.-1.,0.,t.b*2.-1.);}
 if(aw.z>.07){vec3 t=textureLod(tA,vec3(o.xy,0.),lod(dx.xy,dy.xy)).rgb;lu+=t.r*aw.z;d+=aw.z*vec3(t.g*2.-1.,t.b*2.-1.,0.);}
 vec3 nz=texture2D(tN,s.xz*.07+s.y*.05).rgb,nf=texture2D(tN,s.xz*.31+s.y*vec2(.23,.29)).rgb;
 /* 이음새: 윗면은 깐 돌, 옆면은 쌓은 돌 */
 vec2 p=top?c.xz:a.x>a.z?c.zy:c.xy;vec2 sz=top?vec2(1.15,.92):vec2(.95,.34),g=p/sz;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=(fract(g)-.5)*sz,ed=sz*.5-abs(f);float jd=min(ed.x,ed.y)+(nf.g-.5)*.030,pl=(1.-und)*(k<.5||k>7.5&&k<8.5||k>3.5&&k<4.5||k>5.5&&k<6.5?1.:0.);
 float jo=(1.-smoothstep(.006,.030,jd))*pl,rn=fract(sin(dot(id+floor(h.xz*7.),vec2(12.99,78.23)))*43758.5);
 vec3 tint=zo<.5?vec3(.80,.74,.64):zo<1.5?vec3(.58,.62,.72):zo<2.5?vec3(.56,.68,.64):zo<3.5?vec3(.74,.62,.54):vec3(.62,.54,.50);if(k>9.5)tint=vec3(.40,.35,.48);
 vec3 b=tint*(.34+lu*1.15)*(.80+.36*nz.r);b*=mix(1.,.80+.36*rn,pl);b=mix(b,b*vec3(.62,.56,.60),und*.55);b*=1.-.40*smoothstep(.52,.72,nf.r)*(1.-und);/* 얼룩 */
 vec3 gold=vec3(1.,.70,.30),line=gold,em=vec3(0.);float met=0.;
 if(k>3.5&&k<4.5){b=mix(vec3(.105,.085,.12),vec3(.045,.036,.06),nz.r)*(.5+lu*1.3);float cr=abs(texture2D(tN,s.xz*.16+s.y*.13).r-.5),hot=.55+.45*sin(time*2.4+nz.g*11.);em+=(vec3(1.,.30,.05)*smoothstep(.030,.0,cr)+vec3(1.,.75,.35)*smoothstep(.009,.0,cr))*hot*(top?1.:.7)+vec3(1.,.22,.04)*smoothstep(.11,.0,cr)*.16;line=vec3(1.,.40,.14);}
 if(k>7.5&&k<8.5)line=vec3(.35,.90,1.);
 if(k>.5&&k<1.5){line=vec3(.40,1.,.84);b*=.62;if(top){float z=c.z*1.5-time*1.7+abs(c.x)*1.1,ch=smoothstep(.30,.42,abs(fract(z)-.5)*1.)*smoothstep(.0,.25,e-.12);em+=vec3(.22,.95,.78)*ch*(.55+.55*lu);b*=.55;}}
 if(k>2.5&&k<3.5){vec3 O=mix(vec3(1.,.55,.15),vec3(.35,1.,.75),on);line=O;b*=.5;if(top)em+=O*(.30+.5*on)*smoothstep(.45,.4,length(c.xz)*.75);}
 if(k>4.5&&k<5.5){vec3 O=vec3(.35,1.,.85);float S=.5+.5*sin(c.z*5.-time*4.);b*=O*.6;em+=O*.22*S;line=O;}
 if(k>5.5&&k<6.5&&top){float r=length(c.xz);em+=gold*(smoothstep(.06,.0,abs(fract(r*.7-time*.25)-.5)-.02)*.6)*smoothstep(4.6,1.,r);}
 if(k>8.5&&k<9.5){vec3 O=vec3(.45,.92,1.);float r=length(c.xz);gl_FragColor=vec4(O*1.1,(smoothstep(.47,.44,r)*.18+smoothstep(.05,.0,abs(r-.41))*.9)*step(.5,a.y));return;}
 /* 테두리 상감: 닳아서 군데군데 끊긴 금속 띠 */
 float li=top&&k<9.5?smoothstep(.135,.145,e)*smoothstep(.195,.185,e):0.,wr=smoothstep(.70,.48,nf.b*.7+lu*.35);li*=k<.5?wr:.45+.55*wr;
 float gr=top&&k<9.5?smoothstep(.115,.135,e)*smoothstep(.215,.195,e):0.;b*=1.-gr*.45;b=mix(b,line*(k<.5?.62:.8),li);met=k<.5?li:0.;em+=line*li*(k<.5?.03:.62);em+=line*(k<.5?0.:.10)*(top?exp(-abs(e-.165)*9.):0.);
 b*=1.-jo*.62;float wear=(top||k>9.5?0.:0.)+(1.-smoothstep(.0,.07,e+(nf.r-.5)*.09))*(1.-und);b=mix(b,tint*(.72+.5*lu)*(k>3.5&&k<4.5?.35:1.),wear*.55);
 d*=1.-met*.7;vec3 jn=vec3(0.);if(pl>0.){vec2 z=sign(f)*(1.-smoothstep(vec2(.0),vec2(.05),ed))*.55;jn=top?vec3(z.x,0.,z.y):a.x>a.z?vec3(0.,z.y,z.x):vec3(z.x,z.y,0.);}
 vec3 N=normalize(Mw*normalize(nn+d*(k>9.5?1.4:1.05)+jn*pl));
 /* 빛: 뒤쪽 별빛(주황) + 차가운 하늘빛 + 윗빛. 옆·밑은 깊게 어둡다 */
 vec3 K=normalize(vec3(-.50,.70,-.50)),bd=normalize(bh*iq),H=normalize(K+v);float key=max(dot(N,K),0.),ao=mix(1.,.50,smoothstep(.0,1.,(h.y-c.y)/(2.*h.y+.4))*(1.-step(9.5,k)))*mix(1.,.62,und)*(.70+.45*lu);
 vec3 hemi=mix(vec3(.10,.065,.19),vec3(.36,.36,.52),N.y*.5+.5);float ro=mix(26.,60.,met),sp=pow(max(dot(N,H),0.),ro)*(.10+.30*smoothstep(.55,.9,lu)+met*1.6);
 float rim=pow(1.-max(dot(N,v),0.),3.5);vec3 l=b*(hemi*ao+vec3(1.,.87,.72)*key*1.28+vec3(1.,.42,.14)*max(dot(N,bd)*.8+.2,0.)*.52*ao)+mix(vec3(1.,.9,.78),line,met)*sp*key+vec3(1.,.50,.24)*rim*.17*ao*(k>9.5?.6:1.)+em;
 if(on<.5&&k<3.)l*=.5;vec3 fog=mix(vec3(.045,.030,.10),vec3(.20,.075,.075),pow(max(dot(-v,bd),0.),3.));l=mix(l,fog,1.-exp(-pow(D*.0125,1.45)));gl_FragColor=vec4(vign(cool(l)),1.);}`})}

/* 광선: 하얀 심 + 번지는 빛 */
const BV='varying vec3 N,w;varying float al;void main(){al=uv.y;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}';
const beamGeo=(len,r,z)=>{const g=new T.CylinderGeometry(r,r,len,14,1,true);z?g.rotateX(Math.PI/2):g.rotateZ(Math.PI/2);return g.translate(0,-.07,0)};
const laserMat=(a,b)=>new T.ShaderMaterial({uniforms:uni(),fog:false,vertexShader:BV,fragmentShader:`varying vec3 N,w;${NZ}void main(){float f=max(dot(normalize(N),normalize(cameraPosition-w)),0.);vec3 r=mix(${a},${b},smoothstep(.45,.95,f));gl_FragColor=vec4(vign(mix(r,r*vec3(.8,.85,1.1),fr*.35)),1.);}`});
const haloMat=a=>new T.ShaderMaterial({uniforms:uni(),fog:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:BV,fragmentShader:`varying vec3 N,w;varying float al;${NZ}void main(){float f=max(dot(normalize(N),normalize(cameraPosition-w)),0.);gl_FragColor=vec4(${a}*smoothstep(0.,.14,min(al,1.-al))*(pow(f,4.)*.62+pow(f,1.6)*.10)*(.86+.14*sin(time*23.)),1.);}`});

/* 총알: 하얗게 달군 촉과 뒤로 끌리는 빛 꼬리. 멈춰 있어도 어디로 날아가는지 보이게 */
const IV='varying vec3 N,w;varying float al;void main(){al=uv.y;mat4 M=modelMatrix*instanceMatrix;vec4 q=M*vec4(position,1.);w=q.xyz;N=normalize(mat3(M)*normal);gl_Position=projectionMatrix*viewMatrix*q;}';
const dart=()=>{const p=[[0,-.40],[.05,-.34],[.085,.02],[.07,.26],[0,.42]].map(a=>new T.Vector2(a[0],a[1]));return new T.LatheGeometry(p,10).rotateX(Math.PI/2)};
const trail=()=>new T.CylinderGeometry(.20,.03,2.3,12,1,true).rotateX(Math.PI/2).translate(0,0,-.85);
const dartMat=(a,b)=>new T.ShaderMaterial({uniforms:uni(),fog:false,vertexShader:IV,fragmentShader:`varying vec3 N,w;varying float al;${NZ}void main(){float f=max(dot(normalize(N),normalize(cameraPosition-w)),0.);vec3 r=mix(${a},${b},smoothstep(.25,.85,f));gl_FragColor=vec4(vign(mix(r,r*vec3(.8,.85,1.1),fr*.3)),1.);}`});
const trailMat=a=>new T.ShaderMaterial({uniforms:uni(),fog:false,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:IV,fragmentShader:`varying vec3 N,w;varying float al;${NZ}void main(){float f=abs(dot(normalize(N),normalize(cameraPosition-w)));gl_FragColor=vec4(${a}*al*al*smoothstep(1.,.86,al)*(pow(f,3.)*.75+.12),1.);}`});
/* 깜빡이는 창살: 꺼져 있는 동안 양쪽 기둥에서 희미한 빛이 자라나고, 가운데서 만나는 순간 켜진다 */
const gateGeo=(w,r)=>{const P=[],N=[],I=[];[.34,.94,1.54,2.14].forEach(y=>{const g=new T.CylinderGeometry(r,r,w,10,1,true).rotateZ(Math.PI/2).translate(0,y-2.3,0),o=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(const i of g.index.array)I.push(i+o)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g};
const gateMat=(u,half,halo)=>new T.ShaderMaterial({uniforms:{...uni(),...u},fog:false,transparent:halo,depthWrite:!halo,blending:halo?T.AdditiveBlending:T.NormalBlending,vertexShader:'varying vec3 N,w;varying float x;void main(){x=position.x;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 N,w;varying float x;uniform float lit,live;${NZ}void main(){if(live<.5&&abs(x)<${half.toFixed(2)}*(1.-lit))discard;float f=max(dot(normalize(N),normalize(cameraPosition-w)),0.);${halo?'gl_FragColor=vec4(vec3(1.,.10,.14)*(pow(f,4.)*.6+pow(f,1.6)*.1)*(live>.5?.35+.75*lit:.16),1.);':'vec3 r=mix(vec3(1.,.08,.14),vec3(1.,.80,.74),smoothstep(.45,.95,f)*(.25+.75*lit));gl_FragColor=vec4(vign(live>.5?r:vec3(.34,.05,.08)),1.);'}}`});

/* 검은 태양: 가운데는 빛이 없고, 뒤쪽 원반이 휘어져 위아래로 보인다 */
function sky2(){return new T.Mesh(new T.SphereGeometry(1400,32,20),new T.ShaderMaterial({uniforms:uni(),side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform mat3 iq;uniform vec3 bh;${NZ}
 float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 vec3 stars(vec3 v){vec3 c=vec3(0.);for(int i=0;i<2;i++){float s=i==0?90.:210.;vec3 q=floor(v*s),f=fract(v*s)-.5;float r=hs(q);c+=mix(vec3(1.,.8,.6),vec3(.6,.8,1.),fract(r*77.))*step(i==0?.9955:.994,r)*smoothstep(.36,.0,length(f))*(.4+.6*fract(r*917.));}return c;}
 void main(){vec3 v=normalize(iq*normalize(d));vec3 rx=normalize(cross(vec3(.25,1.,.1),bh)),uy=cross(bh,rx);float z=dot(v,bh);vec2 p=vec2(dot(v,rx),dot(v,uy))/max(z,.001)/.155;float r=length(p);
 vec3 vv=z>0.?normalize(v-bh*.0+normalize(v-bh*z)*(-.05/(r*r+.4))):v;// 빛이 휘어 별이 밀려난다
 float n1=texture2D(tN,vv.xy*.42+vv.z*.23).r,n2=texture2D(tN,vv.zy*.8+vv.x*.31+4.).g;vec3 c=mix(vec3(.030,.018,.075),vec3(.10,.04,.17),n1);c+=vec3(.40,.12,.32)*smoothstep(.50,.9,n1*.6+n2*.5)*.75;c+=vec3(.06,.22,.36)*smoothstep(.55,.9,n2)*.6;c+=stars(vv)*.95;
 if(z>0.){float sw=atan(p.y,p.x);
  float halo=smoothstep(1.02,1.12,r)*exp(-(r-1.1)*2.1),str=.6+.7*texture2D(tN,vec2(r*.55-time*.004,sw*.32+time*.012)).r;c*=smoothstep(.95,1.08,r);
  c+=mix(vec3(1.,.88,.66),vec3(1.,.36,.10),clamp((r-1.05)*.9,0.,1.))*halo*str*1.15;c+=vec3(1.,.9,.75)*smoothstep(.05,.0,abs(r-1.06))*.9;
  vec2 q=vec2(p.x,p.y*8.5+.25);float R=length(q),dk=smoothstep(1.25,1.6,R)*smoothstep(5.2,2.2,R);float fl=texture2D(tN,vec2(R*.33,atan(q.y,q.x)*.32+time*.03/(R*.4+.3))).r;vec3 dc=mix(vec3(1.,.92,.74),vec3(1.,.34,.08),clamp((R-1.4)*.36,0.,1.))*(.45+1.1*fl)*(1.+.45*p.x/(r+.4));
  float front=step(p.y*8.5,.0-.0)>.5||r>1.02?1.:0.;c=mix(c,dc*1.15,dk*front*.92);c+=vec3(1.,.42,.16)*.13/(r*r*.35+.6);}
 gl_FragColor=vec4(vign(cool(c)),1.);}`}))}

export class Look2{
 constructor(W,{lampGeo,lampMat,glow,dropG,water}){this.W=W;const G=this.g=new T.Group(),s=this.star=new T.Group();s.matrixAutoUpdate=false;G.add(s);this.sky=sky2();this.sky.renderOrder=10;G.add(this.sky);
  this.M=mat(1);this.Mfar=mat(1);/* 같은 재질을 한꺼번에 그리는 조각(far)과 함께 쓰면 매 장면 설정을 다시 계산한다 */this.Mdoor=mat(1,{});this.Mveil=new T.MeshBasicMaterial({color:'#b9a6d8',transparent:true,opacity:.10,depthWrite:false,fog:false});this.Mghost=new T.MeshBasicMaterial({color:'#59f0d8',transparent:true,opacity:.13,depthWrite:false,fog:false});this.Moff=mat(0);this.Mhal=['vec3(1.,.10,.14)','vec3(1.,.62,.08)'].map(haloMat);this.Mecho=mat(1,{transparent:true,depthWrite:false});this.Mlas=[laserMat('vec3(1.,.08,.14)','vec3(1.,.80,.74)'),laserMat('vec3(1.,.66,.04)','vec3(1.,.97,.76)')];
  this.shots=W.bodies.filter(b=>b.shot);this.gates=[];for(const b of W.bodies){if(b.shot)continue;if(b.gate){this.gate(b,s);continue}const m=b.mesh=new T.Mesh(this.shape(b),b.name==='laser'?this.Mlas[b.o.hi?1:0]:b.name==='echo'?this.Mecho:b.name==='plate'?this.Moff:this.M);m.matrixAutoUpdate=false;s.add(m);this.fit(b);if(b.name==='laser'){const[w,,l]=b.dim,h=beamGeo(Math.max(w,l),.30,w<l),q=new T.Mesh(h,this.Mhal[b.o.hi?1:0]);m.add(q)}}
  // 총알: 색마다 촉과 꼬리를 한 번에 그린다. 시작하는 곳에는 총구가 떠 있다
  {const Q=new T.Quaternion(),Z1=V(0,0,1),M4=new T.Matrix4(),src=new Map();this.dart=[0,1].map(k=>{const L=this.shots.filter(b=>!!b.o.hi===!!k),c=['vec3(1.,.08,.12)','vec3(1.,.62,.05)'][k],m=[new T.InstancedMesh(dart(),dartMat(c,k?'vec3(1.,.97,.80)':'vec3(1.,.84,.78)'),L.length||1),new T.InstancedMesh(trail(),trailMat(c),L.length||1)];for(const q of m){q.count=L.length;q.frustumCulled=false;q.instanceMatrix.setUsage(T.DynamicDrawUsage);s.add(q)}for(const b of L){const d=b[b.o.mot.ax].clone().multiplyScalar(Math.sign(b.o.mot.a));b.dq=new T.Quaternion().setFromUnitVectors(Z1,d);const p=b.home.clone().addScaledVector(d,-Math.abs(b.o.mot.a)-.15);src.set(p.toArray().map(x=>x.toFixed(1)).join(),[p,b.dq])}return{L,m}});
   /* 도는 빛의 가운데 돌심: 발판 밖에서 돌 때만 */for(const b of W.kills)if(b.o.mot?.spin&&!W.path.some(P=>{const d=b.home.clone().sub(P.home);return Math.abs(d.dot(P.up))<3&&Math.abs(d.dot(P.fw))<P.dim[2]/2&&Math.abs(d.dot(P.rt))<P.dim[0]/2}))src.set(b.home.toArray().join(),[b.home,new T.Quaternion().setFromUnitVectors(Z1,b.up)]);
   const em=new T.InstancedMesh(new T.OctahedronGeometry(.26).scale(1,1,1.5),new T.MeshStandardMaterial({color:'#2a2230',metalness:.7,roughness:.45,emissive:'#7a1512',emissiveIntensity:.9,fog:false}),src.size||1);em.count=src.size;em.frustumCulled=false;[...src.values()].forEach(([p,q],i)=>em.setMatrixAt(i,M4.compose(p,q,V(1,1,1))));s.add(em)}
  // 마주 오는 총알은 어느 줄인지 바닥에 비치는 붉은 빛으로 알려 준다
  {const L=this.shots.filter(b=>b.o.mot.ax==='fw');this.spot=new T.InstancedMesh(new T.PlaneGeometry(1,2.2).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:uni(),fog:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float k=max(0.,1.-dot(q,q));gl_FragColor=vec4(vec3(1.,.10,.10)*k*k*.75,1.);}'}),L.length||1);this.spot.count=L.length;this.spot.L=L;this.spot.frustumCulled=false;this.spot.renderOrder=3;s.add(this.spot)}
  // 걸어야 가는 발판이 다니는 길
  for(const b of W.path)if(b.o.carry){const r=new T.Mesh(new T.BoxGeometry(.05,.05,b.o.mot.a*2),new T.MeshBasicMaterial({color:'#59d8ff',transparent:true,opacity:.35,depthWrite:false,fog:false}));r.position.copy(b.home).addScaledVector(b.up,-.55);r.quaternion.copy(b.q0);s.add(r)}
  // 고리
  const rt=new T.TorusGeometry(1,.06,12,64),dg=new T.CircleGeometry(.96,40);this.rm=new T.ShaderMaterial({uniforms:uni(),transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;${NZ}void main(){float r=length(q),a=atan(q.y,q.x);float s=texture2D(tN,vec2(r*.5+time*.12,a*.159*2.+r*.6-time*.05)).r;gl_FragColor=vec4(mix(vec3(.35,.25,1.),vec3(.4,1.,.95),r)*(s*.9+.15)*smoothstep(.15,1.,r),1.);}`});
  const gm=new T.MeshStandardMaterial({color:'#d9a04e',metalness:.92,roughness:.34,emissive:'#6b3c10',emissiveIntensity:.55,fog:false});for(const r of W.rings){const o=new T.Group();o.add(new T.Mesh(rt,gm),new T.Mesh(dg,this.rm));o.position.copy(r.pos);o.scale.setScalar(r.rad);o.quaternion.setFromUnitVectors(V(0,0,1),r.n);
   const ar=new T.Mesh(new T.ConeGeometry(.16,.5,4),new T.MeshBasicMaterial({color:'#8affea',fog:false}));ar.position.copy(r.up.clone().negate().applyQuaternion(o.quaternion.clone().invert()).multiplyScalar(1.35));ar.quaternion.setFromUnitVectors(V(0,1,0),ar.position.clone().normalize());o.add(ar);s.add(o);r.mesh=o;
   /* 발밑의 고리는 발판에 가려 안 보이므로, 그 발판에 섰을 때만 테두리를 비쳐 보여 준다 */if(r.drop){const m=r.see=new T.Mesh(new T.TorusGeometry(1,r.o.breath?.07:.028,8,48),new T.MeshBasicMaterial({color:'#8affea',fog:false,toneMapped:false,transparent:true,opacity:r.o.breath?.9:.5,depthTest:false,depthWrite:false}));m.renderOrder=20;m.visible=false;o.add(m)}}// 화살촉은 새 아래쪽을 가리킨다
  this.dropM=W.drops.map(d=>{const g=new T.Group();g.add(new T.Mesh(dropG,water),glow('#5ff0dc',1.5,.3));g.position.copy(d);s.add(g);return g});
  this.lampM=W.lamps.map(L=>{const g=new T.Group(),m=new T.Mesh(lampGeo,lampMat),b=L.b;m.scale.setScalar(1.05);const e=glow('#5ff0dc',2.5,0,1),f=new T.Mesh(dropG,new T.MeshBasicMaterial({color:'#c9fff7',fog:false,toneMapped:false}));f.scale.setScalar(.42);f.position.y=.46;e.position.y=.7;g.add(m,e,f);g.position.copy(L.pos).addScaledVector(b.rt,b.dim[0]/2-.6).addScaledVector(b.fw,-b.dim[2]/2+.7);g.quaternion.copy(b.q0);g.s=e;g.f=f;s.add(g);return g});
  // 멀리 떠 있는 조각들
  {let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,P=W.path,M4=new T.Matrix4(),q=new T.Quaternion(),h=Math.SQRT1_2,Q=[[0,0,0,1],[h,0,0,h],[0,0,h,h]];
   for(const[g,n]of[[FAR[0](),40],[FAR[1](),34],[FAR[2](),24],[FAR[3](),22]]){const m=new T.InstancedMesh(g,this.Mfar,n);m.frustumCulled=false;let k=0;for(let t=0;k<n&&t<4000;t++){const b=P[rnd()*P.length|0],r=22+rnd()*50,a=rnd()*6.283,z=rnd()*2-1,c=Math.sqrt(1-z*z),p=b.home.clone().add(V(Math.cos(a)*c*r,z*r,Math.sin(a)*c*r)),sc=.7+rnd()*2.6;if(P.some(o=>o.home.distanceTo(p)<13+sc*7))continue;q.set(...Q[rnd()*3|0]);m.setMatrixAt(k++,M4.compose(p,q,V(sc,sc,sc)))}m.count=k;s.add(m)}}
  // 뒤에서 삼키는 검은 구
  this.hole=new T.Mesh(new T.SphereGeometry(1,40,28),new T.ShaderMaterial({uniforms:uni(),vertexShader:'varying vec3 N,w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 N,w;${NZ}void main(){float f=1.-max(dot(normalize(N),normalize(cameraPosition-w)),0.);float s=texture2D(tN,N.xy*.9+time*.05).r;gl_FragColor=vec4(vign(vec3(1.,.38,.10)*pow(f,2.6)*(1.1+s)+vec3(1.,.9,.7)*pow(f,9.)),1.);}`}));this.hole.visible=false;s.add(this.hole);
  // 분신
  this.gh=new Hero(G);const gm2=new T.MeshBasicMaterial({color:'#4fc8ff',transparent:true,opacity:.30,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide});this.gh.g.traverse(o=>{if(o.isMesh){o.material=gm2;o.castShadow=o.receiveShadow=false}});this.gh.plain=true;this.gh.c.material=gm2;this.gh.c.castShadow=this.gh.c.receiveShadow=false;this.gh.l.visible=false;this.gh.g.traverse(o=>{if(o.isLight)o.visible=false});
  const L=new T.LineBasicMaterial({color:'#59d8ff',transparent:true,opacity:.35,depthWrite:false,fog:false});this.ln=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(61*3),3).setUsage(T.DynamicDrawUsage)),L);this.ln.frustumCulled=false;s.add(this.ln)}
 gate(b,s){const g=new T.Group(),w=b.dim[0],u={lit:{value:1},live:{value:1}},pm=new T.MeshStandardMaterial({color:'#3a3140',metalness:.6,roughness:.5,emissive:'#3a0d10',emissiveIntensity:.6,fog:false});g.add(new T.Mesh(gateGeo(w,.055),gateMat(u,w/2,false)),new T.Mesh(gateGeo(w,.26),gateMat(u,w/2,true)));for(const k of[-1,1]){const p=new T.Mesh(new T.BoxGeometry(.2,2.9,.2),pm);p.position.set(k*(w/2+.06),-1.25,0);g.add(p)}g.position.copy(b.home);g.quaternion.copy(b.q0);s.add(g);b.mesh=g;this.gates.push([b,u])}
 /* 발판 겉모습. 매달린 바위가 다른 길이나 머리 위 공간을 침범하면 달지 않는다 */
 shape(b){const[w,t,l]=b.dim||[],k=b.name;if(k==='laser')return beamGeo(Math.max(w,l),.075,w<l);if(!b.dim||k==='echo'||k==='door'||k==='plate'||b.o.door)return b.p.geo;const id=this.W.bodies.indexOf(b),K=b.p.geo.attributes.aH.getW(0);let deep=k==='pad'?0:Math.min(1.5,Math.min(w,l)*.42);
  if(deep){const p=V(),m=V(),ext=b.o.mot?b.o.mot.a||0:0;for(const o of this.W.bodies){if(o===b||!o.dim||o.name==='echo'||o.shot)continue;const om=o.o.mot&&!o.o.kill?o.o.mot.a||0:0,gg=ext+om+.35;if(b.pos.distanceTo(o.pos)>Math.hypot(w/2,t+1.8,l/2)+Math.hypot(o.dim[0]/2+gg,o.dim[1]+2.3+gg,o.dim[2]/2+gg))continue;/* 닿을 수 없게 먼 것은 자세히 보지 않는다 */let hit=false;for(let i=0;i<=8&&!hit;i++)for(let j=0;j<=8&&!hit;j++)for(let y=0;y<4&&!hit;y++){p.set((i/8-.5)*w,-t-.05-y/3*1.7,(j/8-.5)*l).applyMatrix4(b.m).applyMatrix4(o.inv);const g=ext+om+.35;if(Math.abs(p.x)<o.dim[0]/2+g&&Math.abs(p.z)<o.dim[2]/2+g&&p.y>-o.dim[1]-g&&p.y<2.3+ext+om)hit=true}if(hit){deep=0;break}}}
  b.deep=deep;return slab(w,t,l,K,b.zone,id*1.37+1,deep,Math.min(.10,Math.min(w,l)*.05))}
 /* 카메라와 주인공 사이를 막는 발판은 비쳐 보이게 한다. 딛고 선 바닥만 카메라를 막는다 */
 clear(o,dir,far,S){this.ry??=new T.Ray();this.ry.set(o,dir);const h=V(),end=V().copy(o).addScaledVector(dir,far),ft=S.p.clone();ft.y+=.35;const fl=end.distanceTo(ft),r2=new T.Ray(ft,end.sub(ft).normalize()),h2=V();let r=null;for(const b of this.W.bodies){b.veil=false;if(!b.mesh||b.name==='laser'||b.name==='echo'||b.name==='plate')continue;if(b!==S.g&&(b.box.containsPoint(ft)||r2.intersectBox(b.box,h2)&&h2.distanceTo(ft)<fl))b.veil=true;const at=b.box.containsPoint(o)?o:this.ry.intersectBox(b.box,h);if(!at)continue;const d=at.distanceTo(o);if(d>far)continue;if(b===S.g){if(d>.5&&(!r||d<r.d))r={d}}else b.veil=true}return r}
 fit(b){b.mesh.matrix.compose(b.pos,b.q,ONE);b.mesh.matrixWorldNeedsUpdate=true}
 update(dt,S,cam,time,mode){const W=this.W,F=S.F;this.star.matrix.compose(F.p,F.q,ONE);this.star.matrixWorldNeedsUpdate=true;X.iq.value.setFromMatrix4(_m4.makeRotationFromQuaternion(_q4.copy(F.q).invert()));this.sky.position.copy(cam);
  X.fr.value+=((S.done?0:1-S.tf)-X.fr.value)*Math.min(1,dt*9);
  if(Math.abs(W.lamps[S.cp].b.zone-1)<2){const M4=this.m4??=new T.Matrix4(),sc=this.sc??=V();for(const{L,m}of this.dart){L.forEach((b,i)=>{M4.compose(b.pos,b.dq,sc.setScalar(Math.max(.001,b.e??1)));m[0].setMatrixAt(i,M4);m[1].setMatrixAt(i,M4)});m[0].instanceMatrix.needsUpdate=m[1].instanceMatrix.needsUpdate=true}this.spot.L.forEach((b,i)=>{const o=b.on,x=b.pos.clone().sub(o.home),z=Math.abs(x.dot(o.fw))<o.dim[2]/2-.2&&Math.abs(x.dot(o.rt))<o.dim[0]/2;this.spot.setMatrixAt(i,M4.compose(b.pos.clone().addScaledVector(o.up,.03-x.dot(o.up)),o.q0,sc.setScalar(z?1:.0001)))});this.spot.instanceMatrix.needsUpdate=true;for(const[b,u]of this.gates){u.live.value=b.off?0:1;u.lit.value=b.lit??1}}
  for(const b of W.bodies)if((b.kind||b.name==='dark'||b.path>=W.c0)&&!b.shot&&!b.gate){this.fit(b);if(b.o.door)b.mesh.material=b.solid?this.Mdoor:this.Mghost;else if(b.ft>0){b.mesh.visible=b.ft<1.6;if(b.ft<.35)b.mesh.matrix.premultiply(new T.Matrix4().makeTranslation(Math.sin(b.ft*95)*.04,0,Math.cos(b.ft*80)*.04))}else b.mesh.visible=true}
  for(const b of W.bodies)if(b.path!=null&&!b.o.door)b.mesh.material=b.veil?this.Mveil:this.M;
  for(const b of W.plates)b.mesh.material=(W.open[b.pid]||0)>0?this.M:this.Moff;
  const E=S.ec,ok=!!E&&W.echo.up2;W.echo.mesh.visible=ok;this.gh.g.visible=ok;this.gh.c.visible=ok&&!this.gh.k;if(ok){const p=toFrame(S,E.p,V());this.gh.update(dt,{p,v:E.v,face:E.f,g:E.g?W.echo:null,air:E.a,climb:null,done:false,t:0},{night:0,floor:null,step:()=>{}})}
  for(const r of W.rings)if(r.o.mot||r.o.breath){r.mesh.position.copy(r.pos);r.mesh.scale.setScalar(r.rad);r.mesh.children[1].visible=!r.shut;if(r.see&&r.o.breath)r.see.material.color.set(r.shut?'#ff5a5a':'#8affea')}
  for(const r of W.rings)if(r.see)r.see.visible=mode==='play'&&S.gp===r.from&&!!S.g;
  const Z=W.lamps[S.cp].b.zone===2&&mode==='play';this.ln.visible=Z&&S.tr.length>2;if(this.ln.visible){const P=this.ln.geometry.attributes.position,n=S.tr.length-1;for(let i=0;i<61;i++){const t=S.tr[Math.round(i/60*n)];P.setXYZ(i,t.p.x+t.u.x*.12,t.p.y+t.u.y*.12,t.p.z+t.u.z*.12)}P.needsUpdate=true}
  const f=W.front;this.hole.visible=f>=0;if(f>=0){const i=Math.max(0,Math.min(W.N-1,Math.floor(f-1.3))),a=W.path[i].home,b=W.path[i+1].home;this.hole.position.lerpVectors(a,b,Math.max(0,Math.min(1,f-1.3-i)));this.hole.scale.setScalar(4.2+Math.sin(time*5)*.12)}}
}
