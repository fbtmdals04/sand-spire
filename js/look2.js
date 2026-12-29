/* 2장 화면: 허공에 뜬 대리석 건축과 검은 태양. 그림자맵 없이 가볍게 그린다 */
import * as T from './three.bundle.js';
import {U} from './look.js';import {Hero} from './hero.js';import {DELAY,toFrame} from './world2.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const X={iq:{value:new T.Matrix3()},bh:{value:V(.30,.17,.93).normalize()},fr:{value:0},heat:{value:0}};
const NZ='uniform sampler2D tN;uniform float time,fr,heat;uniform vec3 vg;vec3 vign(vec3 c){vec2 q=(gl_FragCoord.xy*vg.xy-vec2(.5,.54))/vec2(.7071,.7637);return mix(c,vec3(.02,.01,.05),clamp((length(q)-.5)/.5,0.,1.)*.45);}vec3 cool(vec3 c){float g=dot(c,vec3(.3,.55,.15));return mix(c,vec3(g*.72,g*.92,g*1.15),fr*.75);}';
const uni=()=>({tN:U.tN,time:U.time,vg:U.vg,...X});
function mat(on=1,o={}){return new T.ShaderMaterial({uniforms:{...uni(),on:{value:on}},fog:false,...o,vertexShader:`attribute vec4 aH;varying vec3 c,n,N,w;varying vec4 h;void main(){c=position+vec3(0.,aH.y,0.);n=normal;h=aH;vec4 q=vec4(position,1.);vec3 m=normal;
#ifdef USE_INSTANCING
 q=instanceMatrix*q;m=mat3(instanceMatrix)*m;
#endif
 q=modelMatrix*q;N=normalize(mat3(modelMatrix)*m);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,fragmentShader:`varying vec3 c,n,N,w;varying vec4 h;uniform float on;uniform mat3 iq;uniform vec3 bh;${NZ}
void main(){vec3 a=abs(n),q=h.xyz-abs(c);float e=a.y>.5?min(q.x,q.z):a.x>.5?min(q.y,q.z):min(q.x,q.y);vec2 p=a.y>.5?c.xz:a.x>.5?c.zy:c.xy;float k=h.w;vec3 vw=cameraPosition-w;float D=length(vw);vec3 v=vw/D;
 float nz=texture2D(tN,p*.13+h.xz*.37).r,vein=smoothstep(.035,.0,abs(texture2D(tN,p*.07+h.zx*.21).g-.5))*.5+smoothstep(.02,.0,abs(texture2D(tN,p*.19+3.).b-.5))*.25;
 vec3 b=mix(vec3(.90,.86,.80),vec3(.74,.71,.74),nz*.7);b*=1.-vein*.45;vec3 gold=vec3(1.,.72,.30),line=gold;float glow=0.;vec3 em=vec3(0.);
 bool top=a.y>.5&&n.y>0.;
 if(k>3.5&&k<4.5){b=mix(vec3(.20,.17,.24),vec3(.10,.08,.14),nz);float cr=smoothstep(.03,.0,abs(texture2D(tN,p*.16+h.xz).r-.5));em+=vec3(1.,.36,.10)*cr*(.55+.45*sin(time*3.+nz*9.));line=vec3(1.,.42,.16);}
 if(k>7.5&&k<8.5){line=vec3(.35,.95,1.);}
 if(k>.5&&k<1.5){line=vec3(.45,1.,.85);if(top){float z=c.z*1.5-time*1.7+abs(c.x)*1.1,ch=smoothstep(.30,.42,abs(fract(z)-.5)*1.)*smoothstep(.0,.25,e-.12);em+=vec3(.25,1.,.8)*ch*.85;b*=.45;}}
 if(k>1.5&&k<2.5){vec3 r=mix(k>2.2?vec3(1.,.72,.05):vec3(1.,.10,.16),k>2.2?vec3(1.,.98,.75):vec3(1.,.85,.8),pow(max(dot(N,v),0.),1.5));gl_FragColor=vec4(vign(mix(r,r*vec3(.8,.85,1.1),fr*.4)),1.);return;}
 if(k>2.5&&k<3.5){vec3 o=mix(vec3(1.,.55,.15),vec3(.35,1.,.75),on);line=o;b=o*.35;if(top)em+=o*(.35+.5*on)*smoothstep(.45,.4,length(c.xz)*.75);}
 if(k>4.5&&k<5.5){vec3 o=vec3(.35,1.,.85);float s=.5+.5*sin(c.z*5.-time*4.);b=o*.45;em+=o*.22*s;line=o;}
 if(k>5.5&&k<6.5&&top){float r=length(c.xz);em+=gold*(smoothstep(.06,.0,abs(fract(r*.7-time*.25)-.5)-.02)*.6)*smoothstep(4.6,1.,r);}
 if(k>9.5){b=mix(vec3(.17,.13,.27),vec3(.10,.08,.18),nz);line=b;}
 if(k>8.5&&k<9.5){vec3 o=vec3(.45,.92,1.);float r=length(c.xz);gl_FragColor=vec4(o*1.1,(smoothstep(.47,.44,r)*.18+smoothstep(.05,.0,abs(r-.41))*.9)*step(.5,a.y));return;}
 float li=smoothstep(.10,.12,e)*smoothstep(.17,.15,e);b=mix(b,line*.9,li*.85);em+=line*li*(k>9.5?0.:k>.5?.55:.16);b*=.82+.18*smoothstep(0.,.05,e)+.22*smoothstep(.035,.0,e);
 float key=max(dot(N,normalize(vec3(-.45,.78,-.42))),0.);vec3 hemi=mix(vec3(.20,.13,.36),vec3(.40,.38,.52),N.y*.5+.5);vec3 bd=normalize(bh*iq);// 별의 방향을 화면 쪽으로
 float rim=pow(1.-max(dot(N,v),0.),3.);vec3 l=b*(hemi+vec3(1.,.86,.70)*key*.78+vec3(1.,.45,.16)*max(dot(N,bd),0.)*.42)+vec3(1.,.55,.28)*rim*.16+em;
 if(on<.5&&k<3.)l*=.5;l=mix(l,vec3(.055,.035,.11),1.-exp(-pow(D*.0125,1.5)));gl_FragColor=vec4(vign(cool(l)),1.);}`})}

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
  this.M=mat(1);this.Mdoor=mat(1,{});this.Mveil=new T.MeshBasicMaterial({color:'#b9a6d8',transparent:true,opacity:.10,depthWrite:false,fog:false});this.Mghost=new T.MeshBasicMaterial({color:'#59f0d8',transparent:true,opacity:.13,depthWrite:false,fog:false});this.Moff=mat(0);this.Mecho=mat(1,{transparent:true,depthWrite:false});
  for(const b of W.bodies){const m=b.mesh=new T.Mesh(b.p.geo,b.name==='echo'?this.Mecho:b.name==='plate'?this.Moff:this.M);m.matrixAutoUpdate=false;s.add(m);this.fit(b)}
  // 고리
  const rt=new T.TorusGeometry(1,.075,10,56),dg=new T.CircleGeometry(.96,40);this.rm=new T.ShaderMaterial({uniforms:uni(),transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;${NZ}void main(){float r=length(q),a=atan(q.y,q.x);float s=texture2D(tN,vec2(r*.5+time*.12,a*.159*2.+r*.6-time*.05)).r;gl_FragColor=vec4(mix(vec3(.35,.25,1.),vec3(.4,1.,.95),r)*(s*.9+.15)*smoothstep(.15,1.,r),1.);}`});
  const gm=new T.MeshBasicMaterial({color:'#ffd27a',fog:false});for(const r of W.rings){const o=new T.Group();o.add(new T.Mesh(rt,gm),new T.Mesh(dg,this.rm));o.position.copy(r.pos);o.scale.setScalar(r.rad);o.quaternion.setFromUnitVectors(V(0,0,1),r.n);
   const ar=new T.Mesh(new T.ConeGeometry(.16,.5,4),new T.MeshBasicMaterial({color:'#8affea',fog:false}));ar.position.copy(r.up.clone().negate().applyQuaternion(o.quaternion.clone().invert()).multiplyScalar(1.35));ar.quaternion.setFromUnitVectors(V(0,1,0),ar.position.clone().normalize());o.add(ar);s.add(o)}// 화살촉은 새 아래쪽을 가리킨다
  this.dropM=W.drops.map(d=>{const g=new T.Group();g.add(new T.Mesh(dropG,water),glow('#5ff0dc',1.5,.3));g.position.copy(d);s.add(g);return g});
  this.lampM=W.lamps.map(L=>{const g=new T.Group(),m=new T.Mesh(lampGeo,lampMat),b=L.b;m.scale.setScalar(1.05);const e=glow('#5ff0dc',2.5,0,1),f=new T.Mesh(dropG,new T.MeshBasicMaterial({color:'#c9fff7',fog:false,toneMapped:false}));f.scale.setScalar(.42);f.position.y=.46;e.position.y=.7;g.add(m,e,f);g.position.copy(L.pos).addScaledVector(b.rt,b.dim[0]/2-.6).addScaledVector(b.fw,-b.dim[2]/2+.7);g.quaternion.copy(b.q0);g.s=e;g.f=f;s.add(g);return g});
  // 멀리 떠 있는 조각들
  {const bx=(w,t,l)=>{const g=new T.BoxGeometry(w,t,l).translate(0,-t/2,0),H=[];for(let i=0;i<24;i++)H.push(w/2,t/2,l/2,10);g.setAttribute('aH',new T.Float32BufferAttribute(H,4));return g};let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,P=W.path,M4=new T.Matrix4(),q=new T.Quaternion(),h=Math.SQRT1_2,Q=[[0,0,0,1],[h,0,0,h],[0,0,h,h]];
   for(const[g,n]of[[bx(1.2,9,1.2),70],[bx(4,.5,4),60],[bx(2.4,2.4,2.4),45],[bx(.6,.35,7),45]]){const m=new T.InstancedMesh(g,this.M,n);m.frustumCulled=false;let k=0;for(let t=0;k<n&&t<4000;t++){const b=P[rnd()*P.length|0],r=22+rnd()*50,a=rnd()*6.283,z=rnd()*2-1,c=Math.sqrt(1-z*z),p=b.home.clone().add(V(Math.cos(a)*c*r,z*r,Math.sin(a)*c*r)),sc=.7+rnd()*2.6;if(P.some(o=>o.home.distanceTo(p)<13+sc*4.5))continue;q.set(...Q[rnd()*3|0]);m.setMatrixAt(k++,M4.compose(p,q,V(sc,sc,sc)))}m.count=k;s.add(m)}}
  // 뒤에서 삼키는 검은 구
  this.hole=new T.Mesh(new T.SphereGeometry(1,40,28),new T.ShaderMaterial({uniforms:uni(),vertexShader:'varying vec3 N,w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 N,w;${NZ}void main(){float f=1.-max(dot(normalize(N),normalize(cameraPosition-w)),0.);float s=texture2D(tN,N.xy*.9+time*.05).r;gl_FragColor=vec4(vign(vec3(1.,.38,.10)*pow(f,2.6)*(1.1+s)+vec3(1.,.9,.7)*pow(f,9.)),1.);}`}));this.hole.visible=false;s.add(this.hole);
  // 분신
  this.gh=new Hero(G);const gm2=new T.MeshBasicMaterial({color:'#4fc8ff',transparent:true,opacity:.30,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide});this.gh.g.traverse(o=>{if(o.isMesh){o.material=gm2;o.castShadow=o.receiveShadow=false}});this.gh.c.material=gm2;this.gh.c.castShadow=this.gh.c.receiveShadow=false;this.gh.l.visible=false;this.gh.g.traverse(o=>{if(o.isLight)o.visible=false});
  const L=new T.LineBasicMaterial({color:'#59d8ff',transparent:true,opacity:.35,depthWrite:false,fog:false});this.ln=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(61*3),3).setUsage(T.DynamicDrawUsage)),L);this.ln.frustumCulled=false;s.add(this.ln)}
 /* 카메라와 주인공 사이를 막는 발판은 비쳐 보이게 한다. 딛고 선 바닥만 카메라를 막는다 */
 clear(o,dir,far,S){this.ry??=new T.Ray();this.ry.set(o,dir);const h=V(),end=V().copy(o).addScaledVector(dir,far),ft=S.p.clone();ft.y+=.35;const fl=end.distanceTo(ft),r2=new T.Ray(ft,end.sub(ft).normalize()),h2=V();let r=null;for(const b of this.W.bodies){b.veil=false;if(!b.mesh||b.name==='laser'||b.name==='echo'||b.name==='plate')continue;if(b!==S.g&&(b.box.containsPoint(ft)||r2.intersectBox(b.box,h2)&&h2.distanceTo(ft)<fl))b.veil=true;const at=b.box.containsPoint(o)?o:this.ry.intersectBox(b.box,h);if(!at)continue;const d=at.distanceTo(o);if(d>far)continue;if(b===S.g){if(d>.5&&(!r||d<r.d))r={d}}else b.veil=true}return r}
 fit(b){b.mesh.matrix.compose(b.pos,b.q,V(1,1,1));b.mesh.matrixWorldNeedsUpdate=true}
 update(dt,S,cam,time,mode){const W=this.W,F=S.F;this.star.matrix.compose(F.p,F.q,V(1,1,1));this.star.matrixWorldNeedsUpdate=true;X.iq.value.setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(F.q.clone().invert()));this.sky.position.copy(cam);
  X.fr.value+=((S.done?0:1-S.tf)-X.fr.value)*Math.min(1,dt*9);
  for(const b of W.bodies)if(b.kind||b.name==='dark'||b.path>=W.c0){this.fit(b);if(b.o.door)b.mesh.material=b.solid?this.Mdoor:this.Mghost;else if(b.ft>0){b.mesh.visible=b.ft<1.6;if(b.ft<.35)b.mesh.matrix.premultiply(new T.Matrix4().makeTranslation(Math.sin(b.ft*95)*.04,0,Math.cos(b.ft*80)*.04))}else b.mesh.visible=true}
  for(const b of W.bodies)if(b.path!=null&&!b.o.door)b.mesh.material=b.veil?this.Mveil:this.M;
  for(const b of W.plates)b.mesh.material=(W.open[b.pid]||0)>0?this.M:this.Moff;
  const E=S.ec,ok=!!E&&W.echo.up2;W.echo.mesh.visible=ok;this.gh.g.visible=this.gh.c.visible=ok;if(ok){const p=toFrame(S,E.p,V());this.gh.update(dt,{p,v:E.v,face:E.f,g:E.g?W.echo:null,air:E.a,climb:null,done:false,t:0},{night:0,floor:null,step:()=>{}})}
  const Z=W.lamps[S.cp].b.zone===2&&mode==='play';this.ln.visible=Z&&S.tr.length>2;if(this.ln.visible){const P=this.ln.geometry.attributes.position,n=S.tr.length-1;for(let i=0;i<61;i++){const t=S.tr[Math.round(i/60*n)];P.setXYZ(i,t.p.x+t.u.x*.12,t.p.y+t.u.y*.12,t.p.z+t.u.z*.12)}P.needsUpdate=true}
  const f=W.front;this.hole.visible=f>=0;if(f>=0){const i=Math.max(0,Math.min(W.N-1,Math.floor(f-1.3))),a=W.path[i].home,b=W.path[i+1].home;this.hole.position.lerpVectors(a,b,Math.max(0,Math.min(1,f-1.3-i)));this.hole.scale.setScalar(4.2+Math.sin(time*5)*.12)}}
}
