/* 실사풍 겉모습: 스캔 재질, 하늘, 사막, 먼지폭풍, 협곡, 모래가오리 */
import * as T from './three.bundle.js';
import {groundH,spireR,noise,carve,RAYK} from './world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
/* 빛 계산 절약: 결과는 같게, 픽셀마다 하는 일만 줄여요
   1) 그림자: 하드웨어 깊이 비교 4번으로 16번 읽던 부드러운 그림자와 같은 값을 얻기
   2) 해를 등졌거나 그늘이거나 등불이 닿지 않는 곳은 그 빛 계산을 건너뛰기
   3) 거친 표면의 반사광은 이미 구한 주변광을 다시 쓰기 */
{const C=T.ShaderChunk,rep=(k,a,b)=>{if(!C[k].includes(a))console.warn('셰이더 패치 실패',k);C[k]=C[k].split(a).join(b)};
 rep('shadowmap_pars_fragment','float getShadow( sampler2D shadowMap,',`#ifdef FASTSH
	uniform highp sampler2DShadow tS;
	float fastShadow(vec2 size,float bias,vec4 c){vec3 p=c.xyz/c.w;p.z+=bias;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
		vec2 st=p.xy*size+.5,f=fract(st),b=floor(st)-.5,g0=2.-f,g1=1.+f;vec4 u=vec4(b-1.+1./g0,b+1.+f/g1)/size.xyxy;
		return(g0.x*g0.y*texture(tS,vec3(u.xy,p.z))+g1.x*g0.y*texture(tS,vec3(u.zy,p.z))+g0.x*g1.y*texture(tS,vec3(u.xw,p.z))+g1.x*g1.y*texture(tS,vec3(u.zw,p.z)))/9.;}
	#endif
	float getShadow( sampler2D shadowMap,`);
 rep('lights_fragment_begin','RE_Direct( directLight,','if(directLight.visible&&dot(geometryNormal,directLight.direction)>0.&&directLight.color.r+directLight.color.g>0.)RE_Direct( directLight,');
 rep('lights_fragment_begin','directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ],',`#ifdef FASTSH
		if(receiveShadow&&dot(geometryNormal,directLight.direction)>0.)directLight.color*=fastShadow(directionalLightShadow.shadowMapSize,directionalLightShadow.shadowBias,vDirectionalShadowCoord[ i ]);
		#else
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ],`);
 rep('lights_fragment_begin','vDirectionalShadowCoord[ i ] ) : 1.0;','vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\t#endif');
 rep('lights_physical_pars_fragment','#define RE_Direct				RE_Direct_Physical',`#ifdef MATTE
void RE_Direct_Matte(const in IncidentLight l,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 c,const in PhysicalMaterial m,inout ReflectedLight r){r.directDiffuse+=saturate(dot(n,l.direction))*l.color*BRDF_Lambert(m.diffuseColor);}
#define RE_Direct RE_Direct_Matte
#else
#define RE_Direct				RE_Direct_Physical
#endif`);
 rep('lights_physical_pars_fragment','#define RE_IndirectSpecular		RE_IndirectSpecular_Physical',`#ifdef MATTE
void RE_IndirectSpecular_Matte(const in vec3 ra,const in vec3 ir,const in vec3 cr,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial m,inout ReflectedLight r){r.indirectDiffuse+=ir*RECIPROCAL_PI*(m.diffuseColor*.97+.03);}
#define RE_IndirectSpecular RE_IndirectSpecular_Matte
#else
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
#endif`);
 rep('lights_fragment_maps','iblIrradiance += getIBLIrradiance( geometryNormal );','vec3 gI=getIBLIrradiance( geometryNormal );iblIrradiance+=gI;');
 rep('lights_fragment_maps','radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );','if(material.roughness>.78)radiance+=gI*RECIPROCAL_PI;else radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );')}
export const SUN=V(-.74,.40,-.54).normalize();
export const U={tA:{value:null},tN:{value:null},sun:{value:SUN},sunC:{value:new T.Color()},top:{value:new T.Color()},low:{value:new T.Color()},gnd:{value:new T.Color()},night:{value:0},time:{value:0},hz:{value:.0021},shade:{value:1},towerTop:{value:112},space:{value:0},tS:{value:null},vg:{value:V(1,1,0)}};

/* 하늘색과 공기 원근: 모든 물체와 하늘이 같은 식을 써서 지평선이 자연스럽게 이어져요 */
const AIR=`uniform vec3 vg;vec3 vign(vec3 c){vec2 q=(gl_FragCoord.xy*vg.xy-vec2(.5,.54))/vec2(.7071,.7637);return mix(c,vec3(.102,.047,.0235),clamp((length(q)-.52)/.48,0.,1.)*vg.z);}
uniform vec3 sun,sunC,top,low;uniform float night,hz,time;
vec3 skyCol(vec3 v){float y=max(v.y,0.);vec3 c=mix(low,top,1.-exp(-y*3.1));float k=max(dot(v,sun),0.);c=mix(c,sunC,(pow(k,5.)*.34+pow(k,40.)*.35)*(1.-night*.8));return c;}
vec3 hazeCol(vec3 d){return skyCol(normalize(vec3(d.x,max(d.y,0.)*.35+.015,d.z)));}
float hazeAmt(vec3 d,float h){float l=length(d);return 1.-exp(-pow(l*hz*exp(-max(0.,h)*.0035),1.3));}`;
const FOG=`{vec3 dd=vWP-cameraPosition;gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeCol(normalize(dd)),hazeAmt(dd,min(vWP.y,cameraPosition.y)));gl_FragColor.rgb=vign(gl_FragColor.rgb);}`;
const uni=(s,l)=>{for(const k of[...l,'tS','vg'])s.uniforms[k]=U[k];s.fragmentShader='#define FASTSH\n'+s.fragmentShader};
/* 먼 배경과 모래: 반사광이 없는 거친 표면이라 확산광만 계산해요 */
const matte=s=>{s.fragmentShader='#define MATTE\n'+s.fragmentShader};

/* 물건·탑·주인공이 함께 쓰는 재질: 세 방향에서 스캔 재질을 입히고, 녹·모래·긁힘을 더해요 */
export function worldMat(o={}){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,envMapIntensity:o.env??1,side:o.side??T.FrontSide,fog:false});
 m.onBeforeCompile=s=>{uni(s,['tA','tN','sun','sunC','top','low','night','hz','time']);if(o.tint)s.uniforms.tint={value:o.tint};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aM;varying vec3 vO,vON,vWP,vWN;flat varying float vMat;varying float vAO;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvMat=aM.x;vAO=aM.y;vO=position*length(modelMatrix[0].xyz);vON=normal;')
   .replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform highp sampler2DArray tA;uniform sampler2D tN;uniform mat3 normalMatrix;${o.tint?'uniform vec3 tint;':''}varying vec3 vO,vON,vWP,vWN;flat varying float vMat;varying float vAO;${AIR}
vec3 dN;float rg,mt,sandy;float lod(vec2 a,vec2 b){float x=dot(a,a),y=dot(b,b);return 10.+.5*log2(max(max(x,y)*.3,min(x,y)));}`).replace('#include <color_fragment>',`#include <color_fragment>
float ly=floor(vMat+.5);float tl=ly<.5?${(o.tile??.19).toFixed(3)}:ly<1.5?.34:ly<2.5?.5:ly<3.5?.45:${(o.cloth??1.1).toFixed(2)};
vec3 aw=pow(abs(normalize(vON)),vec3(7.));aw/=aw.x+aw.y+aw.z;vec3 dx=dFdx(vO)*tl,dy=dFdy(vO)*tl,q=vO*tl;float lu=0.;dN=vec3(0.);
if(aw.x>.07){vec3 t=textureLod(tA,vec3(q.zy,ly),lod(dx.zy,dy.zy)).rgb;lu+=t.r*aw.x;dN+=aw.x*vec3(0.,t.b*2.-1.,t.g*2.-1.);}
if(aw.y>.07){vec3 t=textureLod(tA,vec3(q.xz,ly),lod(dx.xz,dy.xz)).rgb;lu+=t.r*aw.y;dN+=aw.y*vec3(t.g*2.-1.,0.,t.b*2.-1.);}
if(aw.z>.07){vec3 t=textureLod(tA,vec3(q.xy,ly),lod(dx.xy,dy.xy)).rgb;lu+=t.r*aw.z;dN+=aw.z*vec3(t.g*2.-1.,t.b*2.-1.,0.);}
vec3 nz=texture2D(tN,vWP.xz*.017+vWP.y*vec2(.011,.019)).rgb,no=texture2D(tN,vO.xz*.13+vO.y*vec2(.09,.15)).rgb;
vec3 col=diffuseColor.rgb;float g0=dot(col,vec3(.3,.59,.11));
rg=.93;mt=0.;
if(ly>2.5&&ly<3.5){col=mix(vec3(g0),col,.74)*.86;col*=.55+lu*.95;float wear=smoothstep(.6,.74,lu+(no.b-.5)*.35);float rust=smoothstep(.50,.66,no.r*.62+(1.-vAO)*.62+(lu-.5)*.55);
 rg=mix(.46,.62,no.g)+(.5-lu)*.5;col=mix(col,vec3(.42,.40,.37),wear*.55);mt=wear*.75;col=mix(col,mix(vec3(.17,.062,.026),vec3(.36,.15,.055),no.b),rust*.88);rg=mix(rg,.95,rust);mt*=1.-rust;${o.bronze?'col=mix(vec3(.60,.40,.19)*(.5+lu),vec3(.15,.27,.225)*(.5+lu),smoothstep(.40,.62,no.r*.75+(1.-vAO)*.5+(nz.g-.5)*.5));mt=.9*(1.-smoothstep(.38,.6,no.r*.75+(1.-vAO)*.5+(nz.g-.5)*.5));rg=mix(.34,.85,1.-mt/.9);':''}}
else if(ly>3.5){col*=.5+lu;rg=.96;}
else if(ly>1.5){col=mix(col,vec3(g0)*vec3(1.12,1.,.86),.35)*(.28+lu*1.45);rg=.8;}
else{col=mix(col,vec3(g0)*vec3(1.13,1.,.86),ly>.5?.3:0.)*(.18+lu*1.64);rg=.95;}
col*=.8+.42*nz.r;
float upn=normalize(vWN).y;sandy=smoothstep(.45,.95,upn+(nz.g-.5)*.85+(lu-.5)*-.5)*${(o.sand??.82).toFixed(2)};
col=mix(col,vec3(.60,.385,.205)*(.86+.3*lu),sandy);rg=mix(rg,1.,sandy);mt*=1.-sandy;
col*=mix(.42,1.,vAO);${o.tint?'col*=tint;':''}
diffuseColor.rgb=col;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rg,.16,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mt;')
   .replace('#include <normal_fragment_maps>',`{vec3 d=normalMatrix*dN/max(length(normalMatrix[0]),1e-5);normal=normalize(normal+d*(1.-sandy*.75)*${(o.bump??1).toFixed(2)});}`)
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vAO*vAO;reflectedLight.indirectSpecular*=vAO;')
   .replace('#include <fog_fragment>',FOG)};
 if(o.matte){const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);matte(s)}}
 m.customProgramCacheKey=()=>'w'+JSON.stringify({...o,tint:!!o.tint});return m}

/* 큰 덩어리를 조각으로 나눠, 화면 밖 조각은 그리지 않게 해요 (모양은 그대로) */
export function pieces(g,n,key){const I=g.index.array,p=g.attributes.position,L=Array.from({length:n},()=>[]),v=V();for(let i=0;i<I.length;i+=3)L[key(p,I[i])].push(I[i],I[i+1],I[i+2]);
 return L.filter(a=>a.length).map(a=>{const q=new T.BufferGeometry(),b=new T.Box3();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(a);for(const i of a)b.expandByPoint(v.fromBufferAttribute(p,i));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new T.Sphere());return q})}

/* 모래 */
export function desert(scene){const A=300,B=165,P=[],N=[],I=[],n=V();
 for(let j=0;j<=B;j++)for(let i=0;i<A;i++){const r=.01+760*Math.pow(j/B,2.25),a=i/A*6.283185+(j%2)*.0105,x=Math.cos(a)*r,z=Math.sin(a)*r,y=groundH(x,z),e=.35+r*.004;P.push(x,y,z);n.set(groundH(x-e,z)-groundH(x+e,z),2*e,groundH(x,z-e)-groundH(x,z+e)).normalize();N.push(n.x,n.y,n.z)}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*A+i,b=j*A+(i+1)%A,c=a+A,d=b+A;if(j%2){I.push(a,b,d,a,d,c)}else I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);
 const m=new T.MeshStandardMaterial({roughness:1,metalness:0,fog:false});m.onBeforeCompile=s=>{uni(s,['tA','tN','sun','sunC','top','low','night','hz','time','towerTop']);matte(s);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vN0;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=position;vN0=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform highp sampler2DArray tA;uniform sampler2D tN;uniform mat3 normalMatrix;uniform float towerTop;varying vec3 vWP,vN0;${AIR}\nvec3 dN;float shd;const vec2 W=vec2(.83,.558);`)
   .replace('#include <color_fragment>',`vec3 n0=normalize(vN0);vec2 u=vec2(dot(vWP.xz,vec2(-W.y,W.x)),dot(vWP.xz,W));float D=length(vWP-cameraPosition),slip=smoothstep(.10,.34,dot(n0.xz,W));
float f1=exp(-D*.03)*(1.-slip*.85),f2=(1.-exp(-D*.05))*exp(-D*.0035)*(1.-slip*.6);vec3 a1=texture(tA,vec3(u*.36,5.)).rgb,a2=texture(tA,vec3(u*.055+.31,5.)).rgb;vec3 m1=texture2D(tN,vWP.xz*.0061).rgb,m2=texture2D(tN,vWP.xz*.031+.4).rgb;
vec2 t=(a1.gb*2.-1.)*f1*1.15+(a2.gb*2.-1.)*(f2*.9+.12);dN=vec3(W.x*t.y-W.y*t.x,0.,W.y*t.y+W.x*t.x);
vec3 c=mix(vec3(.50,.285,.135),vec3(.72,.48,.265),clamp(m1.r*.9+m2.g*.35-.1,0.,1.));c=mix(c,vec3(.47,.235,.105),smoothstep(.55,.8,m1.g)*.55);c*=.55+a1.r*.62+a2.r*.3;
float blow=smoothstep(.56,.8,texture2D(tN,vec2(u.x*.03,u.y*.012-time*.09)).b)*smoothstep(.35,.7,m2.r);c=mix(c,vec3(.80,.58,.36),blow*.35);
if(D<40.){float gl=fract(sin(dot(floor(vWP.xz*46.),vec2(12.98,78.23)))*43758.5);c+=step(.988,gl)*.22*exp(-D*.12);}
// 탑이 드리우는 긴 그림자
vec2 sh=sun.xz;float ts=dot(-vWP.xz,sh)/dot(sh,sh),hT=vWP.y+ts*sun.y;float dd=length(vWP.xz+ts*sh),Rt=3.6+11.4*max(0.,1.-hT/130.)+.6;shd=ts>0.&&hT<towerTop+3.?smoothstep(Rt-.4-ts*.01,Rt+.5+ts*.018,dd):1.;
float ao=1.-.5*exp(-max(0.,length(vWP.xz)-15.6)*.32);diffuseColor.rgb=c*ao;`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normalMatrix*normalize(n0+dN));')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=shd;reflectedLight.directSpecular*=shd*.4;').replace('#include <fog_fragment>',FOG)};
 for(const q of pieces(g,17,(p,i)=>{const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x)/6.283185+.5;return r<40?0:(r<150?1:9)+Math.min(7,a*8|0)})){const M=new T.Mesh(q,m);M.receiveShadow=true;M.renderOrder=5;scene.add(M)}}

/* 하늘, 고리 행성, 먼지폭풍 */
export function sky(scene){const far=new T.Group();scene.add(far);
 const vs='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const skyU={env:{value:0},...Object.fromEntries(['sun','sunC','top','low','night','hz','time','tN','gnd','vg','space'].map(k=>[k,U[k]]))};
 const sm=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:vs,fragmentShader:`varying vec3 d;uniform sampler2D tN;uniform float env,space;uniform vec3 gnd;${AIR}
 float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 v=normalize(d);vec3 c=skyCol(v);float k=max(dot(v,sun),0.);
 vec2 p=v.xz/(max(v.y,0.)+.16);float a=texture2D(tN,p*.055+time*.0006).r,b=texture2D(tN,mat2(.83,-.558,.558,.83)*p*vec2(.05,.21)+.2+time*.0009).b;float cl=smoothstep(.50,.80,a*.55+b*.5)*smoothstep(.02,.22,v.y);
 vec3 cc=mix(mix(low,vec3(1.),.45),sunC,.35+.5*pow(k,3.))*(1.-night*.72);cl*=1.-space;c=mix(c,cc,cl*.62);
 c+=sunC*(smoothstep(.99935,.9997,k)*2.+pow(k,900.)*.9)*(1.-night);
 vec3 q=floor(v*190.),f=fract(v*190.)-.5;float r=hs(q);c+=vec3(.85,.95,1.)*night*step(.9958,r)*smoothstep(.45,.0,length(f))*(.35+.9*fract(r*917.))*(.75+.25*sin(time*2.+r*900.))*smoothstep(.03,.3,v.y)*(1.-cl);
 c+=vec3(.10,.17,.2)*night*smoothstep(.45,.75,texture2D(tN,v.xz*.35+v.y*.2).g)*smoothstep(.0,.5,v.y)*.7;
 if(space>.01){float e=max(v.y,0.),w1=texture2D(tN,v.xz*.42+vec2(time*.0021,0.)).r,w2=texture2D(tN,v.xz*.9+vec2(4.,-time*.003)).g,rb=smoothstep(.10,.0,abs(w1-.5+(w2-.5)*.25))*smoothstep(.02,.22,e)*smoothstep(.95,.4,e);c+=mix(vec3(.12,.85,.62),vec3(.62,.25,.95),smoothstep(.15,.55,e+w2*.2))*rb*.42*space;float ne=texture2D(tN,vec2(dot(v,vec3(.6,.7,.2)),dot(v,vec3(-.5,.2,.8)))*.55).b;c+=vec3(.30,.12,.38)*smoothstep(.45,.85,ne)*.35*space;}
 if(env>.5){c=v.y<-.02?gnd*(.65+.5*max(0.,dot(normalize(v.xz),-sun.xz))):c;c=pow(max(c,0.),vec3(2.2))*(1.+env*.25);}
 gl_FragColor=vec4(vign(c),1.);}`});
 const dome=new T.Mesh(new T.SphereGeometry(1500,40,24),sm);dome.renderOrder=10;far.add(dome);
 const pv='varying vec3 N,p,w;void main(){N=normalize(mat3(modelMatrix)*normal);p=position;w=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const pu={uniforms:{...Object.fromEntries(['sun','sunC','top','low','night','hz','time','tN','vg','space'].map(k=>[k,U[k]]))},fog:false,transparent:true,depthWrite:false,vertexShader:pv};
 const P=new T.Group();
 const ball=new T.Mesh(new T.SphereGeometry(100,56,40),new T.ShaderMaterial({...pu,fragmentShader:`varying vec3 N,p,w;uniform sampler2D tN;${AIR}void main(){vec3 n=normalize(N);float l=smoothstep(-.12,.75,dot(n,normalize(sun+vec3(.25,.2,.1))));float la=p.y*.011;float t1=texture2D(tN,vec2(atan(p.z,p.x)*.32,la*1.4)).b,t2=texture2D(tN,vec2(la*1.9+t1*.12,.3)).r;vec3 a=mix(vec3(.93,.86,.76),vec3(.66,.52,.42),smoothstep(.35,.68,t2));a=mix(a,vec3(.98,.95,.9),t1*.4);vec3 s=skyCol(normalize(w));float rim=pow(1.-max(dot(n,-normalize(w)),0.),2.5);vec3 c=mix(s,a*mix(vec3(1.),sunC,.4),mix(.66,.9,night));c=mix(s*.93,c,l);c=mix(c,s,rim*.6);gl_FragColor=vec4(vign(c),1.);}`}));
 const rm=new T.Mesh(new T.RingGeometry(132,226,160,1),new T.ShaderMaterial({...pu,side:T.DoubleSide,fragmentShader:`varying vec3 N,p,w;uniform sampler2D tN;${AIR}void main(){float r=length(p.xy)/100.;float g=texture2D(tN,vec2(r*.21,.5)).r*.6+texture2D(tN,vec2(r*.8,.2)).r*.5;float a=smoothstep(1.33,1.4,r)*smoothstep(2.25,2.12,r)*smoothstep(.30,.68,g)*(1.-.9*smoothstep(.035,.0,abs(r-1.82)));gl_FragColor=vec4(vign(mix(skyCol(normalize(w)),vec3(1.,.96,.9),.55)),a*mix(.5,.8,night));}`}));
 rm.rotation.set(1.13,.36,0);P.add(ball,rm);P.position.copy(V(.46,.27,.86).normalize().multiplyScalar(820));P.scale.setScalar(1.25);ball.renderOrder=-9;rm.renderOrder=-8;far.add(P);
 // 지평선을 따라 다가오는 먼지폭풍 벽
 const st=new T.Mesh(new T.CylinderGeometry(980,1000,330,72,1,true,2.05,2.1),new T.ShaderMaterial({...pu,side:T.BackSide,vertexShader:'varying vec2 q;varying vec3 w;void main(){q=uv;w=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;varying vec3 w;uniform sampler2D tN;uniform float space;${AIR}void main(){float t=time*.0035;vec2 p=vec2(q.x*2.6,q.y*.62);float a=texture2D(tN,p+vec2(t,-t*.6)).r,b=texture2D(tN,p*2.7+vec2(t*2.1,-t*1.5)).g,c=texture2D(tN,p*6.3+vec2(t*3.,-t*3.2)).r;float f=a*.55+b*.3+c*.17;float ed=smoothstep(0.,.16,q.x)*smoothstep(1.,.84,q.x);float al=smoothstep(-.02,.40,f*1.35+.10-q.y*1.05)*ed;float li=clamp((f-.40)*2.2+q.y*.75,0.,1.);vec3 base=mix(vec3(.45,.27,.15),vec3(.93,.68,.43),li);base=mix(base,low*.86,.42);base*=mix(1.,.3,night);vec3 s=skyCol(normalize(w));gl_FragColor=vec4(vign(mix(base,s,.34)),al*.93*(1.-smoothstep(0.,.35,space)));}`}));
 st.position.y=120;st.renderOrder=-7;far.add(st);
 return{far,dome,skyU,storm:st}}

/* 바람에 깎인 협곡과 바위산 (멀리) */
export function canyon(scene){const mat=worldMat({matte:true,tile:.034,sand:.6,bump:.9,env:.8}),rd=(a,h)=>{const n=noise(a*9+3,h*.018),r=Math.abs(noise(a*26,h*.012+7)-.5)*2;return n*34+(1-r)*(1-r)*17+noise(a*70,h*.06)*5};
 const PAL=['#c08050','#a8673e','#cf9a68','#97562f','#b87446','#d8ab7c'].map(h=>new T.Color(h));
 const wall=(R,a0,a1,H,closed)=>{const n=closed?90:230,m=34,P=[],C=[],M=[],I=[],c=new T.Color();const cx=closed?Math.cos(a0)*R:0,cz=closed?Math.sin(a0)*R:0;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=i/n,an=closed?u*6.283185:a0+(a1-a0)*u,a=closed?Math.abs(an-Math.PI)*1.3+R:an,ed=closed?1:Math.min(1,Math.min(u,1-u)*7),top=H*(.72+.5*noise(a*4+R,3))*Math.pow(ed,.6),t=j/m,y=t*top,ter=Math.floor(t*6+noise(a*5,t*3)*.8)*4.2,ta=Math.max(0,.24-t)*105;
   let x,z;if(closed){const r=closed*(.75+.4*noise(Math.cos(an)*1.6+R,Math.sin(an)*1.6))-rd(a*.6,y)*Math.min(.35,closed*.006)-ter*.5+ta*.55;x=cx+Math.cos(an)*r;z=cz+Math.sin(an)*r}else{const r=R+rd(a,y)+ter-ta;x=Math.cos(a)*r;z=Math.sin(a)*r}
   P.push(x,groundH(x,z)*(1-t)*.6-6+y,z);const s=y/9+noise(a*6,y*.03)*1.6;c.copy(PAL[((s|0)+R|0)%6]).multiplyScalar(.75+.4*noise(a*30,y*.05));C.push(c.r,c.g,c.b);const r2=Math.abs(noise(a*26,y*.012+7)-.5)*2;M.push(0,closed?.9:T.MathUtils.clamp(.45+r2*.9,.4,1))}
  // 윗면
  const w=n+1;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*w+i,b=a+1,d=a+w,e=d+1;closed?I.push(a,d,b,b,d,e):I.push(a,b,d,b,e,d)}
  const base=P.length/3;for(let i=0;i<=n;i++){const k=(m*w+i)*3;if(closed){P.push(cx,P[k+1]+2,cz)}else{P.push(P[k]*1.32,P[k+1]+3,P[k+2]*1.32)}C.push(.6,.38,.2);M.push(0,1)}for(let i=0;i<n;i++){const a=m*w+i,b=a+1,d=base+i,e=d+1;closed?I.push(a,d,b,b,d,e):I.push(a,b,d,b,e,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aM',new T.Float32BufferAttribute(M,2));g.setIndex(I);g.computeVertexNormals();const k=new T.Mesh(g,mat);k.renderOrder=6;scene.add(k)};
 wall(430,-.55,.5,120);wall(500,2.35,3.55,150);wall(390,4.35,5.15,95);
 [[300,.95,44,120],[360,1.45,30,150],[270,2.0,34,82],[330,3.95,38,130],[250,5.45,26,96],[410,1.18,52,105]].forEach(([R,a,r,h])=>wall(R,a,0,h,r))}

/* 하늘을 나는 모래가오리 떼 */
export function mantas(scene){const nx=36,nz=14,P=[],A=[],C=[],I=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=i/nx*2-1,ax=Math.abs(x),lead=.60*Math.sqrt(Math.max(0,1-Math.pow(ax,2.2)))*(1-.25*ax)-.62*Math.pow(ax,2.1)+(ax<.13&&ax>.05?.05:0),trail=-.40-.02*Math.cos(ax*3)+.22*Math.sin(Math.min(1,ax*1.5)*1.57)-.50*Math.pow(ax,2.6),z=lead+(trail-lead)*j/nz,t=j/nz,th=.13*Math.pow(1-ax,1.6)*Math.sin(Math.PI*Math.pow(t,.7));P.push(x,th,z);A.push(ax)}
 const w=nx+1;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*w+i;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}const b=P.length/3;for(let k=0;k<=14;k++){const t=k/14;for(const s of[-1,1]){P.push(s*.028*(1-t*.8),.02,-.38-t*1.5);A.push(0)}}for(let k=0;k<14;k++){const a=b+k*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({color:'#7a4f36',roughness:.6,side:T.DoubleSide,fog:false});m.onBeforeCompile=s=>{uni(s,['sun','sunC','top','low','night','hz','time','tN']);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float time;varying vec3 vWP;varying vec2 vQ;').replace('#include <begin_vertex>','vec3 transformed=position;float ph=float(gl_InstanceID)*1.7,ax=abs(position.x);transformed.y+=sin(time*1.15+ph-ax*1.5)*.42*ax*ax-ax*ax*.06;transformed.y+=sin(time*1.4+ph+position.z*2.2)*.05*max(0.,-position.z-.4);transformed.x+=sin(time*.9+ph+position.z*1.6)*.12*max(0.,-position.z-.4);vQ=position.xz;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform sampler2D tN;varying vec3 vWP;varying vec2 vQ;${AIR}`).replace('#include <color_fragment>','float mm=texture2D(tN,vQ*.7).r;diffuseColor.rgb*=.45+mm*1.1;diffuseColor.rgb*=.75+.5*smoothstep(.0,.5,abs(vQ.x));if(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.47,.33),.7);').replace('#include <fog_fragment>',FOG)};
 const n=11,M=new T.InstancedMesh(g,m,n);M.frustumCulled=false;scene.add(M);const D=Array.from({length:n},(_,i)=>({r:92+noise(i,3)*60,h:14+i*10.5+noise(i,8)*10,a:i*2.4,s:(.035+noise(i,5)*.03)*(i%4===3?-1:1),k:2.6+noise(i,1)*5.2}));const d=new T.Object3D();d.rotation.order='YXZ';
 return t=>{D.forEach((o,i)=>{const a=o.a+t*o.s,g2=Math.sign(o.s),r=o.r+Math.sin(t*.05+i)*8;d.position.set(Math.cos(a)*r,o.h+Math.sin(t*.13+i*2)*4,Math.sin(a)*r);d.rotation.set(-.05*Math.cos(t*.13+i*2),-a+(g2>0?0:Math.PI),.22*g2);d.scale.setScalar(o.k);d.updateMatrix();M.setMatrixAt(i,d.matrix)});M.instanceMatrix.needsUpdate=true}}

/* 등에 타는 큰 모래가오리: 발 디디는 가운데는 가만히, 날개 끝만 크게 젓는다 */
export function rideManta(scene){const nx=48,nz=18,P=[],I=[];const sh=(ax,t)=>{const lead=.60*Math.sqrt(Math.max(0,1-Math.pow(ax,2.2)))*(1-.25*ax)-.62*Math.pow(ax,2.1),trail=-.40-.02*Math.cos(ax*3)+.22*Math.sin(Math.min(1,ax*1.5)*1.57)-.50*Math.pow(ax,2.6);return[lead+(trail-lead)*t,.13*Math.pow(1-ax,1.6)*Math.sin(Math.PI*Math.pow(t,.7))]};
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=i/nx*2-1,[z,h]=sh(Math.abs(x),j/nz);P.push(x,h,z)}const w=nx+1,o=P.length/3;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=i/nx*2-1,[z,h]=sh(Math.abs(x),j/nz);P.push(x,-h*.75-.004,z)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*w+i;I.push(a,a+1,a+w,a+1,a+w+1,a+w,o+a,o+a+w,o+a+1,o+a+1,o+a+w,o+a+w+1)}
 const b=P.length/3;for(let k=0;k<=18;k++){const t=k/18;for(const s of[-1,1])P.push(s*.03*(1-t*.85),.01,-.38-t*.95)}for(let k=0;k<18;k++){const a=b+k*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({color:'#8a5b3d',roughness:.62,side:T.DoubleSide,fog:false});m.onBeforeCompile=s=>{uni(s,['tA','sun','sunC','top','low','night','hz','time','tN']);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float time;varying vec3 vWP;varying vec3 vQ;').replace('#include <begin_vertex>','vec3 transformed=position;float ax=max(0.,abs(position.x)-.30);transformed.y+=sin(time*1.9-ax*2.6)*1.05*ax*ax*1.4+ax*ax*.1;float tl=max(0.,-position.z-.42);transformed.y+=sin(time*1.7+position.z*2.4)*.10*tl;transformed.x+=sin(time*1.1+position.z*1.8)*.16*tl;vQ=position;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform highp sampler2DArray tA;uniform sampler2D tN;varying vec3 vWP;varying vec3 vQ;${AIR}`).replace('#include <color_fragment>',`vec3 sk=texture(tA,vec3(vQ.xz*2.6,1.)).rgb;float mm=texture2D(tN,vQ.xz*.8).r,sp=smoothstep(.50,.86,texture2D(tN,vQ.xz*1.3+.3).g)*smoothstep(.05,.5,abs(vQ.x));vec3 c=diffuseColor.rgb*(.30+sk.r*.95)*(.55+mm*.9);c=mix(c,vec3(.78,.60,.40)*(.5+sk.r),sp*.42);c=mix(c,vec3(.62,.44,.26)*(.6+sk.r*.7),smoothstep(.05,.0,abs(vQ.x))*.35);if(vQ.y<0.)c=mix(c,vec3(.70,.56,.42)*(.55+sk.r*.6),.75);float dt2=smoothstep(.018,.010,length(vec2(fract(abs(vQ.x)*9.)-.5,fract(vQ.z*9.)-.5)*.11))*smoothstep(.62,.4,abs(vQ.x));diffuseColor.rgb=c;`)
   .replace('#include <normal_fragment_maps>','{vec3 t=texture(tA,vec3(vQ.xz*2.6,1.)).rgb*2.-1.;normal=normalize(normal+mat3(viewMatrix)*vec3(t.g,0.,t.b)*.45);}').replace('#include <fog_fragment>',FOG)};
 const M=new T.Mesh(g,m);M.matrixAutoUpdate=false;M.frustumCulled=false;M.castShadow=M.receiveShadow=true;scene.add(M);const q=new T.Matrix4().makeRotationY(Math.PI/2).multiply(new T.Matrix4().makeScale(RAYK,RAYK,RAYK));return b2=>M.matrix.copy(b2.m).multiply(q)}

/* 솟는 바람 기둥 */
export function gusts(scene,list){for(const w of list){const H=w.y1-w.y0+2,m=new T.ShaderMaterial({uniforms:{time:U.time,tN:U.tN,sunC:U.sunC},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 q;varying vec3 n,v;void main(){q=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 q;varying vec3 n,v;uniform float time;uniform sampler2D tN;uniform vec3 sunC;void main(){float a=texture2D(tN,vec2(q.x*2.+q.y*.9,q.y*.55-time*.55)).b,b=texture2D(tN,vec2(q.x*4.-q.y*1.3,q.y*.9-time*.95)).r;float s=smoothstep(.52,.80,a*.6+b*.5);float e=pow(abs(dot(n,v)),.7);gl_FragColor=vec4(mix(vec3(.95,.86,.70),sunC,.4),(s*.62+.05)*e*smoothstep(0.,.05,q.y)*smoothstep(1.,.72,q.y));}'});
 for(const k of[1,.62]){const c=new T.Mesh(new T.CylinderGeometry(w.r*k*1.12,w.r*k*.9,H,28,1,true),m);c.position.set(w.x,w.y0+H/2,w.z);c.renderOrder=3;scene.add(c)}}}

/* 재질 불러오기 */
export async function textures(get){const N=1024,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d',{willReadFrequently:true}),out=new Uint8Array(N*N*4*6);const im=async u=>createImageBitmap(await get(u),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 const L=await Promise.all([0,1,2,3,4,5].map(i=>im(`data/t${i}.jpg`)));L.forEach((b,i)=>{g.drawImage(b,0,0,N,N);out.set(g.getImageData(0,0,N,N).data,N*N*4*i);b.close?.()});
 const t=new T.DataArrayTexture(out,N,N,6);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};U.tA.value=t;
 const nb=await im('data/noise.jpg');cv.width=cv.height=512;g.drawImage(nb,0,0);const n=new T.DataTexture(new Uint8Array(g.getImageData(0,0,512,512).data),512,512);n.wrapS=n.wrapT=T.RepeatWrapping;n.minFilter=T.LinearMipmapLinearFilter;n.magFilter=T.LinearFilter;n.generateMipmaps=true;n.needsUpdate=true;U.tN.value=n}
