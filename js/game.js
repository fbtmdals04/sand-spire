/* 화면, 조작, 소리. 맵은 level.js, 물리는 world.js 에 있어요 */
import * as T from './three.bundle.js';
import {buildWorld,newState,spawn,step,ray,gravAt,down,groundH,spireR,noise,surface,carve,setFrame} from './world.js';import * as Rank from './rank.js';import {BEAT} from './level.js';
import * as Snd from './sound.js';
import {U,SUN,worldMat,desert,sky,canyon,mantas,rideManta,gusts,textures,pieces} from './look.js';
import {Hero,setMine} from './hero.js';import {convert} from './mine.js';import {CAST,fetchHero} from './cast.js';import {buildWorld2,toFrame} from './world2.js';import {Look2} from './look2.js';import {buildWorld3,RUN3,FAST} from './world3.js';import {Look3} from './look3.js';import {newTrail,rec,whole,pack,unpack,when} from './trail.js';import {Shade} from './shade.js';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('sandspire3d.'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('sandspire3d.'+k,JSON.stringify(v))}catch{}};
const mmss=Rank.mmss;
/* 개발자 버전: 주소 끝에 ?dev 를 붙이면 구역 골라 시작이 나오고 모든 구역이 열린다. 골라 시작한 판은 기록에 남지 않는다 */
const dev=/[?&](dev|zone)\b/.test(location.search);
const hard=true;/* 난이도는 하나: 떨어지면 떨어진 대로. 예전에 순한맛으로 저장한 판만 그 규칙으로 이어진다 */
let best=load('best4',{}),far=Math.max(load('far',0),load('best3',null)?7:0),wzOn=false,zq=far&&save('far',far),muted=load('mute',false),mode='title',touch=matchMedia('(any-pointer:coarse)').matches;
let W,S,ready=false,time=0;
/* 장(챕터): 1 모래승탑, 2 우주승탑, 3 번개승탑. W.ch 가 지금 들어가 있는 장이고 chap 은 첫 화면에서 고른 장 */
let chap=load('chap',1),far2=load('far2',0),bests={1:best,2:load('best5',{}),3:load('best6',{})},W1,W2,W3,L2,L3,G1=null,D1,lp1;const BK={1:'best4',2:'best5',3:'best6'};/* 2장은 1장을, 3장은 2장을 끝까지 깬 사람에게만 열린다 (예전에 깬 기록도 인정, 개발자 버전은 늘 열림) */
let won1=!!(load('won1',0)||best.hard||best.soft||load('sent',{}).hard?.rank<1e5);let won2=!!(load('won2',0)||bests[2].hard||bests[2].soft||load('sent',{}).hard2?.rank<1e5);const open=c=>c===1||dev||won2&&c===3||(won1||won2)&&c===2;if(!open(chap))chap=chap===3&&open(2)?2:1;const RK=c=>'run'+(c>1?c:''),rk=()=>RK(W?.ch||1);

/* ── 렌더러 ── */
let R;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{$('start').textContent='이 기기에서는 3D를 켤 수 없어요';throw 0}
R.debug.checkShaderErrors=dev;/* 오류 기록을 물어보면 그때마다 멈춰 기다린다. 개발자 주소에서만 */R.shadowMap.enabled=true;R.shadowMap.type=T.BasicShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;document.body.prepend(R.domElement);const cv=R.domElement;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.1,2600);
const sun=new T.DirectionalLight('#fff',4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:150});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;sun.shadow.radius=2.5;scene.add(sun,sun.target);
const RMAX=Math.min(devicePixelRatio||1,1.5);let ratio=touch?Math.min(RMAX,1.1):RMAX,qual=load('qual','auto');
const fov0=()=>cam.aspect<.8?66:55;function size(){R.setPixelRatio(ratio);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=fov0();cam.updateProjectionMatrix();U.vg.value.x=1/R.domElement.width;U.vg.value.y=1/R.domElement.height}addEventListener('resize',size);size();

/* ── 높이에 따라 한낮 → 해 질 녘 → 어스름 → 밤 ── */  // [높이, 하늘 위, 지평선, 해 주변(화면색), 햇빛, 세기, 땅 반사, 노출]
const KEY=[[0,'#5f8199','#e9d3ab','#fff3d6','#ffdfb0',4.3,'#c08a55',1.0],[40,'#5b6f8b','#f0bd84','#ffe2b0','#ffbe7c',4.1,'#b87543',1.02],[74,'#323b60','#e58a5c','#ffb077','#ff9152',3.2,'#8a4a35',1.08],[104,'#050d1d','#27495a','#9fd0e0','#a9d2e6',1.5,'#16323f',1.25],[136,'#0b0828','#4d3480','#b79cff','#bfb0ff',2.0,'#2c2152',1.25],[186,'#03040f','#1f3470','#9fb4ff','#cbd6ff',2.6,'#232c52',1.2],[238,'#141c48','#ff9d68','#ffdca6','#ffcf98',3.6,'#6e463c',1.08]].map(r=>[r[0],...r.slice(1,5).map(h=>new T.Color(h)),r[5],new T.Color(r[6]),r[7]]);
const ca=new T.Color(),disp=c=>ca.copyLinearToSRGB(c);let skyO,envs=[],envI=-1;const EP=[0,16,32,48,64,80,96,112,136,160,190,214,238];
function tone2(){U.night.value=.55;U.space.value=1;U.top.value.set('#0b0820');U.low.value.set('#241642');U.sunC.value.set('#ffb27a');U.gnd.value.set('#3a2850');sun.color.set('#ffe0c0');sun.intensity=3;scene.environmentIntensity=1.9;R.toneMappingExposure=1.12;if(envI!==10){envI=10;scene.environment=envs[10]}}
/* 3장: 비 오는 밤. 둘레 빛은 구역마다 찍어 둔 도시 사진(L3.zone)에서 온다 */
function tone3(){U.night.value=.8;U.space.value=0;U.top.value.set('#0a0e1e');U.low.value.set('#1b1634');U.sunC.value.set('#8fa6ff');U.gnd.value.set('#2a1c34');sun.color.set('#a9bcff');sun.intensity=1.5+(L3?.flashK||0)*9;scene.environmentIntensity=3.2;R.toneMappingExposure=1.1;if(envI!==100+S.cp&&L3){envI=100+S.cp;const e=L3.zone(S.cp);if(e)scene.environment=e}}
function tone(h,only){if(W.ch===2)return tone2();if(W.ch===3)return tone3();if(!only)h=h<W.spireTop?h*112/W.spireTop:112+(h-W.spireTop)/(W.top-W.spireTop)*126;let i=0;while(i<KEY.length-2&&h>KEY[i+1][0])i++;const A=KEY[i],B=KEY[i+1],t=T.MathUtils.clamp((h-A[0])/(B[0]-A[0]),0,1),mx=(j,o)=>o.copy(A[j]).lerp(B[j],t),c=new T.Color();
 U.top.value.copy(disp(mx(1,c)));U.low.value.copy(disp(mx(2,c)));U.sunC.value.copy(disp(mx(3,c)));U.gnd.value.copy(disp(mx(6,c)));mx(4,sun.color);sun.intensity=A[5]+(B[5]-A[5])*t;scene.environmentIntensity=.95+1.9*U.night.value;R.toneMappingExposure=A[7]+(B[7]-A[7])*t;U.night.value=T.MathUtils.smoothstep(h,70,104)*(1-.55*T.MathUtils.smoothstep(h,205,236));U.space.value=T.MathUtils.smoothstep(h,114,140)*(1-.7*T.MathUtils.smoothstep(h,210,238));
 if(!only&&envs.length){let e=0;EP.forEach((p,i)=>{if(Math.abs(h-p)<Math.abs(h-EP[e]))e=i});if(envI<0||e!==envI&&Math.abs(h-EP[e])+3<Math.abs(h-EP[envI])){envI=e;scene.environment=envs[e]}}}
function bakeEnv(){const g=new T.PMREMGenerator(R),q=new T.Scene();q.add(skyO.dome.clone());skyO.skyU.env.value=1;for(const p of EP){tone(p,true);envs.push(g.fromScene(q,.02,1,2000).texture)}skyO.skyU.env.value=0;U.vg.value.z=.278;g.dispose()}

/* ── 빛 번짐, 물방울, 등불 ── */
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'rgba(255,255,255,1)');G.addColorStop(.35,'rgba(255,255,255,.35)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const glow=(col,s,o=1,near=0)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));m.scale.setScalar(s);if(near)m.material.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <fog_vertex>','vec4 qq=projectionMatrix*vec4(mvPosition.xy,min(mvPosition.z+1.6,-.2),1.);gl_Position.z=qq.z/qq.w*gl_Position.w;\n#include <fog_vertex>')};return m};
const dropG=(()=>{const p=[];for(let i=0;i<=14;i++){const t=i/14;p.push(new T.Vector2(Math.sin(t*Math.PI)*(1-t*.75)*.42,t*.95-.4))}return new T.LatheGeometry(p,14)})();
const mats={};let launchRing,dropM=[],lampM=[],beam,blob,motes,pf,hero,flock,rayV;

function buildScene(data){
 W=buildWorld(data);W.ch=1;desert(scene);skyO=sky(scene);canyon(scene);flock=mantas(scene);rayV=rideManta(scene);gusts(scene,W.winds);U.towerTop.value=W.spireTop;bakeEnv();
 mats.base=worldMat();mats.move=worldMat({sand:.5});mats.fall=worldMat({sand:.35,tint:new T.Color(1.12,.80,.66)});mats.spire=worldMat({matte:true,tile:.15,sand:.7,bump:1.15});mats.ruin=worldMat({matte:true,tile:.17,sand:.85,bump:1.1});mats.ring=worldMat({sand:.25,bronze:1});mats.lamp=worldMat({sand:.1});
 for(const b of W.bodies){if(b.deco&&b.name==='tower')continue;
  if(b.spire){for(const g of pieces(b.hi(),24,(p,i)=>{const h=Math.max(0,Math.min(7,(p.getY(i)+6)/17|0)),a=Math.atan2(p.getZ(i),p.getX(i))/6.283185+.5;return h*3+Math.min(2,a*3|0)})){const m=new T.Mesh(g,mats.spire);m.castShadow=m.receiveShadow=true;m.renderOrder=1;scene.add(m)}continue}
  const q=/^(ring|gear|hand|swing|gondola|rim|cannon)$/.test(b.name)?mats.ring:/gnomon|obelisk|block|arc|rock|moon/.test(b.name)?mats.ruin:b.kind==='fall'?mats.fall:b.kind?mats.move:mats.base,m=b.mesh=new T.Mesh(b.p.geo,q);if(b.name==='manta')m.visible=false;m.matrixAutoUpdate=false;m.matrix.copy(b.m);m.castShadow=m.receiveShadow=true;scene.add(m);if(b.kind==='flip'){const c=b.o.c?'#35dcc6':'#ff7a48';b.on=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.42,roughness:.35,fog:false});b.off=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.17,depthWrite:false,fog:false});m.receiveShadow=false;m.material=b.on}
  if(b.path!=null&&!b.o.top&&!b.o.goal&&!['manta','ring','roomfloor'].includes(b.name)&&!b.o.on){const s=glow(b.kind==='launch'?'#ffb45c':b.kind==='flip'?b.o.c?'#4fe3d0':'#ff8a5c':'#7fd8cc',Math.min(2.6,Math.max(b.box.max.x-b.box.min.x,b.box.max.z-b.box.min.z)*.7),.28);s.scale.y*=.22;b.glow=s;s.position.copy(b.pos);s.position.y=b.box.min.y-.03;scene.add(s)}}
 launchRing=new T.Mesh(new T.RingGeometry(.82,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffdf9a',transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.AdditiveBlending}));launchRing.visible=false;scene.add(launchRing);
 const water=new T.MeshPhysicalMaterial({color:'#7fe9df',roughness:.04,metalness:0,transmission:0,envMapIntensity:2.2,clearcoat:1,emissive:'#0c8f88',emissiveIntensity:.55,transparent:true,opacity:.86,fog:false});
 for(const d of W.drops){const g=new T.Group();g.add(new T.Mesh(dropG,water),glow('#5ff0dc',1.5,.3));g.position.copy(d);scene.add(g);dropM.push(g)}
 const lp=W.prop('lantern_standing');W.lamps.forEach((L,i)=>{const g=new T.Group(),o=L.pos.clone(),r=V(o.x,0,o.z).normalize();if(L.b){for(const k of[1.45,1.1,.8,.5]){o.copy(L.pos).addScaledVector(L.b.side,k);const h=down(W,o.x,L.h+1.2,o.z,1.6);if(h&&Math.abs(h.y-L.h)<.25){o.y=h.y;break}o.y=L.h}}else o.addScaledVector(r,-.2).addScaledVector(V(-r.z,0,r.x),-1.8);if(L.b){}else o.y=groundH(o.x,o.z);
  const m=new T.Mesh(lp.geo,mats.lamp);m.scale.setScalar(1.05);m.castShadow=true;const s=glow('#5ff0dc',2.5,0,1),f=new T.Mesh(dropG,new T.MeshBasicMaterial({color:'#c9fff7',fog:false,toneMapped:false}));f.scale.setScalar(.42);f.position.y=.46;s.position.y=.7;g.add(m,s,f);g.position.copy(o);g.s=s;g.f=f;scene.add(g);lampM.push(g)});
 beam=new T.Mesh(new T.CylinderGeometry(3.4,1.2,160,32,1,true).translate(0,80,0),new T.ShaderMaterial({uniforms:{a:{value:0},time:U.time,tN:U.tN},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;varying vec3 n,w;void main(){q=uv;n=normalize(normalMatrix*normal);w=normalize(-(modelViewMatrix*vec4(position,1.)).xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;varying vec3 n,w;uniform float a,time;uniform sampler2D tN;void main(){float e=pow(abs(dot(n,w)),1.6);float s=texture2D(tN,vec2(q.x*2.,q.y*3.-time*.12)).r;gl_FragColor=vec4(vec3(.55,.95,.9)*(.6+s),a*e*pow(1.-q.y,1.3)*.75);}'}));beam.position.set(W.goal.home.x,W.top+1.5,W.goal.home.z);scene.add(beam);
 blob=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glowTex,color:'#140a05',transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));blob.renderOrder=2;scene.add(blob);
 {const n=420,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random()*40;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));motes=new T.Points(g,new T.PointsMaterial({map:glowTex,size:.055,color:'#ffe9c4',transparent:true,opacity:.55,depthWrite:false,fog:false}));motes.frustumCulled=false;scene.add(motes)}
 pf=[];for(let i=0;i<46;i++){const m=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,fog:false,rotation:Math.random()*6.28}));m.visible=false;scene.add(m);pf.push({m,l:0,q:1,v:V(),r:0,g:0})}pf.k=0;
 hero=new Hero(scene);wear();W1=W;D1=dropM;lp1=lampM;
 G1=new T.Group();const keep=new Set([sun,sun.target,hero.g,hero.c,blob,motes,...pf.map(d=>d.m)]);for(const o of[...scene.children])if(!keep.has(o))G1.add(o);scene.add(G1);wat=water;stage.rock=stageRock();rail()}
/* ── 첫 화면 앞에 서 있는 캐릭터 ──
   배경을 먼저 그리고, 그 위에 고른 캐릭터와 발밑 바위만 따로 한 번 더 그린다. 배경 카메라 뒤쪽 먼 곳(STG)에 세워 두어서 배경에는 나오지 않는다.
   가로로 넓은 화면에서만 나온다: 메뉴 오른쪽에 전신이 들어갈 자리가 있을 때 */
const STA=.42,STG=V(Math.sin(STA)*190,40,-Math.cos(STA)*190),cam2=new T.PerspectiveCamera(28,1,.5,40),stage={on:false,rock:null,turn:0,rot:0,vel:0,drag:null,q:null,go:false,ask:false,zoom:0,S:{p:STG,v:V(),g:true,climb:null,air:0,done:false,wind:null,face:0},x:0};
function stageRock(){const g=new T.CylinderGeometry(1.02,.78,1.5,26,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.01)continue;const a=Math.atan2(z,x),k=1+(noise(Math.cos(a)*2.2+7,Math.sin(a)*2.2+3,y*1.9)-.5)*.42*Math.min(1,r);p.setXYZ(i,x*k,y>.74?.75:y,z*k)}
 g.translate(0,-.75,0);const m=new T.Mesh(carve(g,'#c98f5e',0,0,.6),mats.ruin);m.position.copy(STG);m.castShadow=m.receiveShadow=true;m.visible=false;scene.add(m);const fm=blob.material.clone();fm.opacity=.85;stage.feet=[13,16].map(()=>{const f=new T.Mesh(blob.geometry,fm);f.renderOrder=2;f.scale.set(.42,1,.42);m.add(f);return f});return m}
/* 설 자리: 메뉴 오른쪽 끝에서 조금 띄운 곳. 자리가 모자라면 세우지 않는다 */
function stageFit(){const w=innerWidth,h=innerHeight,r=$('title').firstElementChild.getBoundingClientRect().right,f=w-r;if(w<=h||f<h*.46)return false;stage.x=Math.min(w-h*.22,Math.max(r+h*.24,r+f*.34));return true}
function stageMove(dt){const G=stage,on=mode==='title'&&stageFit(),front=Math.PI-STA+.22;if(on!==G.on){G.on=on;$('spin').hidden=!on;if(!on){stageStop();G.drag=null;G.rot=G.vel=0}hero.reset()}if(!on)return;hero.show(true);
 {const h=innerHeight,k=G.x+'|'+h;if(k!==G.key){G.key=k;const s=$('spin').style;s.left=G.x-h*.24+'px';s.width=h*.48+'px'}}
 if(!G.drag){G.rot+=G.vel*dt;G.vel*=calm?0:Math.exp(-dt*3.2)}
 G.turn=Math.max(0,G.turn-dt/.9);const q=G.q;
 if(q){/* 등을 돌리고 서서, 목소리가 준비되면 뛴다 */q.t+=dt;const k=q.fresh?1:T.MathUtils.smoothstep(q.t,0,.42);G.S.face=front-Math.PI*k;G.rot=q.rot*(1-k);G.vel=0;if(q.t>.45&&(!q.ask||q.armed&&Snd.hasClip('1goal')||q.t>2.5)){G.q=null;G.go=q.ask&&Snd.isBase('1goal');G.S.done=true}}
 else if(G.S.done){if(hero.siu>(G.go?6.8:3.9)){G.S.done=false;G.S.face=front}}
 else G.S.face=front-(calm?0:G.turn**3*6.283);
 G.zoom+=((q||G.S.done&&(hero.siu||0)<1.25?1:0)-G.zoom)*Math.min(1,dt*(q||G.S.done?5.5:3))}
/* IShowSpeed를 고르면 첫 화면에서도 '시우'. ask: 직접 눌러서 골랐을 때만 소리를 낸다. fresh: 다른 캐릭터에서 막 바뀌었을 때 */
function stageSiu(ask,fresh){stageStop();if(mode!=='title'||!stageFit()||!ask&&calm)return;const q=stage.q={t:0,ask,fresh,armed:false,rot:Math.atan2(Math.sin(stage.rot),Math.cos(stage.rot))};stage.turn=0;if(ask){audio();sndArm().then(()=>q.armed=true)}}
function stageStop(){stage.q=null;stage.S.done=false;Snd.quiet()}
/* 캐릭터를 끌어서 돌리기: 마우스와 손가락 모두. 놓으면 조금 더 돌다가 멈춘다 */
{const el=$('spin'),G=stage;el.addEventListener('pointerdown',e=>{if(G.drag||e.button)return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{}G.drag={id:e.pointerId,x:e.clientX,t:e.timeStamp};G.vel=0});
 el.addEventListener('pointermove',e=>{const d=G.drag;if(d?.id!==e.pointerId)return;const a=(e.clientX-d.x)/(innerHeight*.16),s=Math.max(.004,(e.timeStamp-d.t)/1000);G.rot+=a;G.vel+=(T.MathUtils.clamp(a/s,-14,14)-G.vel)*.5;d.x=e.clientX;d.t=e.timeStamp});
 for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{if(G.drag?.id!==e.pointerId)return;if(e.timeStamp-G.drag.t>90)G.vel=0;G.drag=null})}
function stageDraw(){const w=innerWidth,h=innerHeight,z=stage.zoom,D=4.75+1.7*z,y=STG.y+.49*z;/* 뛸 때는 머리와 손이 잘리지 않게 카메라가 물러난다 */cam2.position.set(STG.x+Math.sin(STA)*D,y+.98,STG.z-Math.cos(STA)*D);cam2.lookAt(STG.x,y+.90,STG.z);cam2.aspect=w/h;cam2.setViewOffset(w,h,w/2-stage.x,0,w,h);
 if(hero.k)hero.pl.intensity=0;/* 등불이 없는 캐릭터에 등불 빛이 비치지 않게 */const m=motes.visible;G1.visible=motes.visible=false;stage.rock.visible=true;stage.feet.forEach((f,i)=>{hero.b[i?16:13].getWorldPosition(o1);const a=hero.g.rotation.y,n=Math.max(.15,1-Math.max(0,o1.y-STG.y-.1)*2);f.scale.set(.42*n,1,.42*n);f.position.set(o1.x-STG.x+Math.sin(a)*.05,.014,o1.z-STG.z+Math.cos(a)*.05)});sun.target.position.copy(STG);sun.position.copy(STG).addScaledVector(SUN,75);R.autoClear=false;R.clearDepth();R.render(scene,cam2);R.autoClear=true;G1.visible=true;motes.visible=m;stage.rock.visible=false}
let wat;const rail=()=>{const rl=$('rail');rl.querySelectorAll('b').forEach(e=>e.remove());for(const h of[...W.lamps.map(L=>L.h/W.top*100),100]){const e=document.createElement('b');e.style.bottom=h+'%';rl.append(e)}hudT=''};
/* 2장 준비: 만들기(build2)와 미리 그려 두기(warm2). 첫 화면에서 2장을 고르거나 1장을 깨면 뒤에서 미리 해 둔다(prep). 그 전에 시작을 누르면 그 자리에서 마저 한다(need) */
let hot2=false,wait2=false;function build2(){if(W2)return;W2=buildWorld2();W2.ch=2;newState(W2,false);if(!W.void)setFrame(null);L2=new Look2(W2,{lampGeo:W1.prop('lantern_standing').geo,lampMat:mats.lamp,glow,dropG,water:wat});L2.g.visible=false;scene.add(L2.g);L2.gh.set(hero.k)}
function warm2(){if(hot2)return;hot2=true;const g=G1.visible;G1.visible=false;L2.g.visible=true;warm(L2.g,[L2.M,L2.Mdoor,L2.Mveil,L2.Mghost,L2.Moff],W2.path[0].mesh.geometry);G1.visible=g;L2.g.visible=W.ch===2}
/* 3장도 같다. 둘레 사진은 한 번에 찍으면 멈칫하니 뒤에서 준비할 때는 한 장씩 나누어 찍는다 */
let hot3=false,wait3=false;function build3(){if(W3)return;W3=buildWorld3();newState(W3,false);if(!W.void)setFrame(null);L3=new Look3(W3,{lampGeo:W1.prop('lantern_standing').geo,lampMat:mats.lamp,glow,dropG,water:wat,R});L3.g.visible=false;scene.add(L3.g)}
function warm3(){if(hot3)return;hot3=true;while(L3.bake());const g=G1.visible;G1.visible=false;L3.g.visible=true;warm(L3.g);G1.visible=g;L3.g.visible=W.ch===3}
const need=c=>{if(c===2){build2();warm2()}if(c===3){build3();warm3()}};
function prep(c){if(!ready)return;Snd.want(c);if(c===2&&!hot2&&!wait2){wait2=true;setTimeout(()=>{build2();if(!hot2)R.compileAsync(L2.g,cam,scene).catch(()=>{}).then(warm2)},120)}
 if(c===3&&!hot3&&!wait3){wait3=true;setTimeout(()=>{build3();if(!hot3)R.compileAsync(L3.g,cam,scene).catch(()=>{}).then(()=>{const one=()=>{if(hot3)return;if(L3.bake())setTimeout(one,40);else warm3()};one()})},120)}}
/* 처음 보는 물건은 그 순간에 그리기 준비를 하느라 게임이 멈칫한다. 그래서 불러올 때 숨은 것, 화면 밖의 것까지 구석에 작게 한 번 그려 둔다.
   바로 이어서 진짜 화면을 그리므로 눈에 보이지 않는다. extra 는 나중에 바꿔 입히는 재질 */
function warm(root,extra=[],geo=null){const hid=[],cul=[],tmp=new T.Group();root.traverse(o=>{if(o.isLight)return;if(!o.visible){hid.push(o);o.visible=true}if(o.frustumCulled&&o.geometry){cul.push(o);o.frustumCulled=false}});
 for(const m of extra){const q=new T.Mesh(geo,m);q.frustumCulled=false;tmp.add(q)}scene.add(tmp);const vp=R.getViewport(new T.Vector4());R.setViewport(0,0,8,8);R.render(scene,cam);R.setViewport(vp);scene.remove(tmp);for(const o of hid)o.visible=false;for(const o of cul)o.frustumCulled=true}
function use(n){need(n);const w=[,W1,W2,W3][n];if(w===W)return;W=w;document.body.classList.toggle('ch3',n===3);const L=[,null,L2,L3][n];dropM=L?L.dropM:D1;lampM=L?L.lampM:lp1;G1.visible=n===1;motes.visible=n!==3;if(L2)L2.g.visible=n===2;if(L3)L3.g.visible=n===3;if(n!==3&&cam.fov!==fov0()){cam.fov=fov0();cam.updateProjectionMatrix()}envI=-1;squish=null;if(!W.void)setFrame(null);rail()}
/* 모래 먼지: 부드러운 연기 스프라이트 */
const smokeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(let i=0;i<46;i++){const a=i*2.4,r=Math.sqrt(i/46)*36,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,s=12+(i*37%17),G=g.createRadialGradient(x,y,0,x,y,s);G.addColorStop(0,`rgba(255,255,255,${.10+(i%5)*.02})`);G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.fillRect(0,0,128,128)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
function puff(p,n,sp,col,sz=.12,g=1){n=Math.ceil(n*.7);for(let i=0;i<n;i++){const d=pf[pf.k=(pf.k+1)%46],a=Math.random()*6.28;d.q=d.l=.8+Math.random()*.7;d.m.position.set(p.x+Math.cos(a)*.2,p.y+.1,p.z+Math.sin(a)*.2);d.v.set(Math.cos(a)*sp*(.3+Math.random()*.6)+.5,sp*.28*Math.random()+.2,Math.sin(a)*sp*(.3+Math.random()*.6)+.3);d.r=sz*(3+Math.random()*4);d.g=g;d.m.material.color.set(col).multiplyScalar(1-U.night.value*.6);d.m.visible=true}}

/* ── 소리 (자세한 건 sound.js) ── */
const {sfx,beep,whoosh,crowd,horn}=Snd;let volM=load('volM',70),volS=load('volS',90);const vols=()=>Snd.volume(volM/100,volS/100,muted),audio=()=>{Snd.start();vols();sndArm()};Snd.preload();vols();
/* 캐릭터마다 다른 효과음. 넣어 둔 소리가 있으면 그걸, 없으면 스피드만 응원 소리를 낸다 */
const SLOT={jump:'jump',fall:'fall',back:'fall',lamp:'lamp',siu:'goal'};let fellAt=0;
/* 점프: 10% 확률로 '가끔' 소리, 나머지는 기본 점프 소리 */
const jumpClip=w=>w+(Snd.hasClip(w+'rare')&&(Math.random()<.1)?'rare':'jump');
const cheer=(k,v)=>{const s=SLOT[k];if(!s)return;const w=hero?.k||0;if(s==='fall'){const n=performance.now();if(n-fellAt<1500)return;fellAt=n}if(Snd.shout(s==='jump'?jumpClip(w):w+s,.95)||w!==1)return;
 if(s==='jump'){beep(210,430,.13,.17,'square');beep(1500,2300,.07,.035,'sine',.01)}
 else if(s==='fall'){horn(311,.22,.05);horn(294,.22,.05,.24);horn(277,.22,.05,.48);horn(247,.7,.055,.72)}
 else if(s==='lamp'){horn(392,.12,.055);horn(392,.12,.055,.17);horn(523,.5,.06,.34);crowd(1.8,.5,.25)}
 else{[440,330,440,494,587,740].forEach((f,i)=>horn(f,i===5?1.1:.15,.06,i*.18));crowd(4.2,.7,.2)}};
let stepN=0;const foot=v=>{const k=surface(W,S);sfx('s_'+k,.62+.55*v,k==='sand'?.95:1,0,stepN%2?.12:-.12);if(++stepN%2&&v>.6)sfx('belt',.7);return k};

/* ── 게임 이벤트 ── */
let far4=0;const flipZone=()=>W.path.some(b=>b.kind==='flip'&&Math.abs(b.pos.y-S.p.y)<5&&Math.hypot(b.pos.x-S.p.x,b.pos.z-S.p.z)<9);
let tt=0,shake=0,lock=0,squish=null;
/* 완주 세레머니: 뛰는 순간과 내려서는 순간의 소리와 먼지. 완주 소리(goal)는 내려설 때 나온다 */
let siuGo=false; // IShowSpeed 기본 완주 소리("SIUU" 다음 "Let's go")가 나올 때는 동작도 그 소리에 맞춰 길게 한다
const DUST={1:'#e8b87e',2:'#b9a8e8',3:'#9fb8e6'};const siu=k=>{const on=stage.on,q=on?'stone':surface(W,S),p=on?STG:S.p,c=DUST[W.ch];if(k==='up'){sfx('jump',.9);whoosh(400,1700,.7,.3);puff(p,6,2,c,.1);return}sfx('l_'+q,1);sfx('s_'+q,.8);sfx('belt',1.3,1,.03);whoosh(1500,260,.3,.35);beep(110,40,.35,.25,'sine');puff(p,16,4.5,c,.18);if(!on){shake=calm?0:.28;/* 3장: 내려서는 순간 피뢰침에 번개가 떨어지고 도시에 불이 켜진다 */if(W.ch===3){L3.strike(L3.tip,1.5);L3.lit=true;thunder(1.3)}}cheer('siu')};
const thunder=(v,at=0)=>{whoosh(3800,500,.5,.75*v,at);whoosh(900,60,2.6,.9*v,at+.05);beep(95,28,1.5,.30*v,'sine',at+.03);if(v>.8)sfx('crack',.8*v,.7,at)};
function toast(a,b,ms=2600){$('toast').children[0].textContent=a;$('toast').children[1].textContent=b;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),ms)}
const OOPS=['괜찮아요, 모래는 푹신하니까','다시 가면 더 빨라요','중력은 언제나 성실하죠','방금 경치는 좋았잖아요','등반가는 떨어지면서 배워요'];
function events(){for(const e of S.ev){const k=typeof e==='string'?e:e[0],v=e[1];
 cheer(k,v);
 if(k==='jump'){sfx('jump',.9);sfx('s_'+surface(W,S),.55,1.1);whoosh(500,1300,.22,.16);puff(S.p,4,1.6,DUST[W.ch],.08)}
 if(k==='turn'){whoosh(v?300:160,v?1900:900,v?.7:1.0,.8);beep(v?220:110,v?660:220,.55,.13,'sine',0,true);beep(v?330:165,v?990:330,.6,.07,'triangle',.05,true);camT.copy(S.p)}
 if(k==='plate'){sfx('l_stone',.8);beep(440,660,.25,.10,'triangle',0,true)}
 if(k==='chase'){beep(70,38,1.6,.35,'sine');whoosh(90,500,2,.8);toast('무너진다!','뒤돌아보지 말고 달리세요',2200)}
 if(k==='crumble'){sfx('crack',.7);beep(80,40,.3,.12,'sine')}
 if(k==='climb'){sfx('grab',1);sfx('climb',.85,1,.07);sfx('grab',.55,.9,.17)}
 if(k==='up')sfx('s_'+surface(W,S),.75,.95);
 if(k==='land'){const q=surface(W,S),w=Math.min(1,v/11);if(v>4.5)sfx('l_'+q,.30+.75*w,1.08-.14*w);sfx('s_'+q,.5+.35*w);if(v>6)sfx('belt',1.3,1,.03);puff(S.p,Math.min(9,2+v*.5|0),2,W.ch===3?DUST[3]:'#e8b87e',.1);if(v>4)hero.hit(v*(W.ch===3?.6:1))}
 /* 3장 */
 if(k==='grind'){sfx('l_metal',v===1?.5:.9,1.25);beep(1900,2600,.18,.05,'triangle',0,true);if(v!==1)whoosh(700,2600,.35,.35)}
 if(k==='wrun'){sfx('grab',.7,1.2);whoosh(500,1800,.4,.35);beep(330,660,.22,.05,'triangle',0,true)}
 if(k==='boost'){whoosh(300,3200,.8,.7);beep(165,880,.5,.12,'sawtooth');beep(220,1320,.5,.08,'triangle',.03,true);shake=calm?0:Math.max(shake,.16)}
 if(k==='bolt'){L3.strike(v,1);thunder(.75);shake=calm?0:Math.max(shake,.2)}
 if(k==='lift'){sfx('l_metal',1,.7);beep(55,140,1.6,.16,'sawtooth');whoosh(120,900,1.6,.4)}

 if(k==='fall'){lock=1;shake=calm?0:.5;sfx('fall',.9);sfx('l_'+surface(W,S),.7,.85,.01);sfx('belt',1.8,.9,.12);whoosh(900,160,.5,.3);beep(105,38,.45,.25,'sine');Snd.stun(v>12?2.2:1.2);puff(S.p,16,4,DUST[W.ch],.2);hero.fall(v);if(v>12)toast(Math.round(v)+'m 추락',OOPS[Math.random()*OOPS.length|0])}
 if(k==='bounce'){sfx('boing',1);beep(150,470,.30,.20,'sine');beep(293.7,587.3,.22,.05,'triangle',.05);whoosh(400,1500,.35,.25,.05);squish={b:v,t:0};puff(S.p,8,3,'#ffffff',.1)}
 if(k==='pop'){whoosh(500,1400,.25,.25);sfx('climb',.8);puff(S.p,6,1.5,'#e8b87e',.1)}
 if(k==='creak')sfx('creak',1);
 if(k==='ride'){v.name==='manta'?(whoosh(180,700,1.4,.7),whoosh(150,500,1.6,.5,1.1),beep(98,147,1.8,.12,'sine',.1,true),toast('날아오르는 중','떨어지지 않게 등 가운데에 서세요')):(whoosh(300,1200,.7,.35),v.name==='car_stationwagon'&&beep(70,130,1.1,.10,'sawtooth'))}
 if(k==='bump'){lock=.5;shake=calm?0:.35;sfx('l_metal',1.1);sfx('fall',.5,1.2);whoosh(1200,300,.4,.4);puff(S.p,8,3,'#e8d8c0',.12);hero.hit(9);toast('쾅!','차가 오는지 먼저 보세요',1500)}
 if(k==='jump'&&flipZone()){const o=(S.fl&1);beep(o?587:440,o?659:494,.12,.06,'triangle',.01)}
 if(k==='charge'){beep(180,720,.6,.10,'triangle');whoosh(200,900,.6,.25)}
 if(k==='launch'){far4=S.t;sfx('boing',.8,.7);whoosh(300,1800,1.5,.8);whoosh(700,200,2.6,.35,1);beep(110,55,.5,.25,'sine');[587.3,740,880,1174.7].forEach((f,i)=>beep(f,f,.9,.05,'sine',.1+i*.09,true));shake=calm?0:.35;puff(v.pos,14,5,'#ffdf9a',.2)}
 if(k==='gust')whoosh(250,1500,1.1,.6);
 if(k==='crack'){sfx('crack',1);puff(v.pos,10,3,'#a8927a',.18,2)}
 if(k==='drop'){sfx('drop',1);beep(1174.7,1174.7,.5,.07,'sine',0,true);beep(1480,1480,.7,.06,'sine',.09,true);puff(v,10,3,'#5ff0dc',.09)}
 if(k==='lamp'){sfx('lamp',1);const lap=W.ch===3&&!S.prac?split():'';[293.7,440,587.3,880].forEach((f,i)=>beep(f,f,1.1,.09,'triangle',.06+i*.11,true));toast(v.name,lap||v.tip,lap?2400:W.ch===2?5200:W.ch===3?3600:2600);if(W.ch===3);else if(W.ch===2){if(S.cp>far2){far2=S.cp;save('far2',far2)}}else if(S.cp>far){far=S.cp;save('far',far)}store();post(false)}
 /* 고리 앞: 뛰어야 하는지, 뛰지 말아야 하는지 */
 if(k==='tip')toast(...v.say||(v.drop?['뛰지 말고 떨어지세요','발밑의 고리가 앞으로 쏘아 줘요']:['고리로 뛰어드세요','지나가면 손을 떼세요']),3400);
 if(k==='back'){if(v==='laser'){sfx('fall',.6,1.3);beep(1400,200,.35,.14,'sawtooth')}if(v==='zap'){beep(2400,90,.4,.16,'sawtooth');whoosh(4000,800,.3,.5)}$('fade').style.transition='none';$('fade').style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{$('fade').style.transition='';$('fade').style.opacity=0}));yaw=S.face;camT.copy(S.p);dist=3;hero.reset();whoosh(1400,250,.6,.5);Snd.stun(.7);if(W.ch===2){if(!S.cp&&!S.prac)trail=newTrail(S.clock);lineUp()}if(W.ch===2&&S.hard&&!S.prac){Rank.tried(W.ch);toast('처음부터 다시','등불까지 가도 죽으면 맨 처음이에요',2200)}store()}
 if(k==='goal'){if(W.ch<3&&!S.prac&&!(W.ch===1?won1:won2)){if(W.ch===1)won1=true;else won2=true;save('won'+W.ch,1);fresh2=true}sfx('lamp',1.1);[293.7,440,587.3,659.3,880,1174.7].forEach((f,i)=>beep(f,f,1.8,.10,'triangle',i*.16,true));save(rk(),null);siuGo=hero.k===1&&Snd.isBase('1goal');setTimeout(finish,siuGo?6500:3900)}
 }S.ev.length=0}
/* 1등 그림자. 순위표에서 재생 버튼을 눌러 시작했을 때만 나온다. trail 은 지금 내가 올라가는 길을 적는 공책(누구든 늘 적는다),
   race 는 같이 달리는 그림자 {c:장, a:길, k:캐릭터, time, tag}, gT0 은 그림자가 출발한 시각.
   MAPV 는 맵 번호: 발판 자리를 바꾸면 그 장의 번호를 올린다. 그래야 옛 맵의 그림자가 허공을 걷지 않는다 */
const MAPV=3,MAPV2=1,MAPV3=1,col=c=>c===3?'ghost3_'+MAPV3:c===2?'ghost2_'+MAPV2:'ghost_'+MAPV;
let trail=null,shade=null,race=null,gOn=true,gT0=0;
const rival=(c,g,no1)=>{const a=g&&unpack(g.path);return a&&{c,a,k:CAST.some(x=>x.id===g.chr)?g.chr:0,time:g.time,no1,tag:(no1?'1등 ':'')+g.name+' '+mmss(g.time)}};
/* 그림자를 나와 나란히 출발시킨다. 1장은 시계 그대로, 2장은 죽으면 처음부터이니 그때마다 다시. 중간 등불에서 이어 가면 그 등불을 지나던 때부터 */
function lineUp(cont){if(race?.c!==W.ch){race=null;shade?.off();return}shade??=new Shade(scene);if(shade.a!==race.a)shade.set(race.a,race.tag,race.c);shade.wear(race.k);if(race.k){const r=race;fetchHero(r.k,setMine).then(()=>{if(race===r)shade.wear(r.k)},()=>{})}gT0=cont&&W.ch!==2?0:S.clock-(S.cp?when(race.a,W.lamps[S.cp].pos):0)}
Object.assign(Rank.race,{col,ask:c=>{audio();return !open(c)?c-1+'장을 먼저 깨면 같이 달릴 수 있어요':!ready||busy?'캐릭터를 불러오는 중이에요. 잠시 뒤에 눌러 주세요':''},wait:g=>CAST.some(x=>x.id===g.chr)?fetchHero(g.chr,setMine).catch(()=>{}):null,go:(c,g,no1)=>{const r=rival(c,g,no1);if(!r||Rank.race.ask(c))return false;race=r;gOn=true;if(chap!==c){chap=c;save('chap',c)}begin(0);return true}});
const store=()=>{if(S&&!S.done&&S.clock>3)save(rk(),{gh:race&&{time:race.time,no1:race.no1},tr:whole(trail,S.clock)?{c0:trail.c0,d:pack(trail.a)}:null,prog:S.prog,v:MAPV,hard:S.hard,cp:S.cp,p:S.p.toArray(),g:!!S.g,clock:S.clock,t:S.t,falls:S.falls,max:S.max,drops:S.drops,fl:S.fl,pt:S.pt,kt:S.kt,prac:!!S.prac,laps:S.laps})};
/* 3장의 구간 기록: 등불에 닿을 때마다, 내 최고 기록 때보다 얼마나 빠른지 느린지 알려 준다 */
function split(){const L=S.laps??=[],b=load('laps3',null);L[S.cp]=Math.round(S.clock*100)/100;const o=b?.[S.cp];if(!o)return'';const d=S.clock-o;return Math.abs(d)<.005?'최고 기록과 똑같아요':`최고 기록보다 ${Math.abs(d).toFixed(2)}초 ${d<0?'빨라요':'느려요'}`}

/* ── 조작 ── */
const K={u:0,d:0,l:0,r:0,j:0,jp:0},MAP={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
let zt=T.MathUtils.clamp(+load('zoom',1)||1,.36,1.9),zm=zt,yaw=0,pitch=.3,look=9,dist=6,stick=null,sx=0,sy=0,drag=null;const jumps=new Set();
addEventListener('keydown',e=>{if(e.repeat)return;if(MAP[e.code])K[MAP[e.code]]=1;else if(e.code==='Space'){if(mode==='play'){K.j=K.jp=1;e.preventDefault()}}else if(e.code==='Escape'||e.code==='KeyP'){if(mode==='play')pause();else if(mode==='pause')resume()}});
addEventListener('keyup',e=>{if(MAP[e.code])K[MAP[e.code]]=0;if(e.code==='Space')K.j=0});
const knob=()=>{$('stick').firstElementChild.style.transform=`translate(${sx*46}px,${sy*46}px)`};
cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}
 if(e.pointerType!=='mouse'&&!stick&&e.clientX<innerWidth*.45){stick={id:e.pointerId,x:e.clientX,y:e.clientY};sx=sy=0;$('stick').hidden=false;$('stick').style.left=e.clientX+'px';$('stick').style.top=e.clientY+'px';knob()}
 else if(!drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(stick?.id===e.pointerId){let x=(e.clientX-stick.x)/58,y=(e.clientY-stick.y)/58;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}sx=x;sy=y;knob()}
 if(drag?.id===e.pointerId){const k=e.pointerType==='mouse'?.0055:.0068;yaw-=(e.clientX-drag.x)*k;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*k*.8,-.75,1.25);drag.x=e.clientX;drag.y=e.clientY;look=0}});
/* 마우스 휠: 위로 굴리면 가까이, 아래로 굴리면 멀리 */
cv.addEventListener('wheel',e=>{if(mode!=='play')return;e.preventDefault();const d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1);zt=T.MathUtils.clamp(zt*Math.exp(T.MathUtils.clamp(d,-240,240)*.0012),.36,1.9);clearTimeout(zSave);zSave=setTimeout(()=>save('zoom',Math.round(zt*100)/100),400)},{passive:false});let zSave=0;
const up=e=>{if(stick?.id===e.pointerId){stick=null;sx=sy=0;rest()}if(drag?.id===e.pointerId)drag=null;if(jumps.delete(e.pointerId)&&!jumps.size)$('jump').classList.remove('on')};
for(const n of['pointerup','pointercancel'])addEventListener(n,up);
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();jumps.add(e.pointerId);K.jp=1;$('jump').classList.add('on')});
const rest=()=>{const s=$('stick');if(mode==='play'&&touch){s.hidden=false;s.style.left='max(104px,11vw)';s.style.top='calc(100% - 112px)';knob()}else s.hidden=true};
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;ui()}},true);addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(mode==='play'&&!e.target.closest?.('#sndp'))e.preventDefault()},{passive:false});
const letGo=()=>{for(const k in K)K[k]=0;jumps.clear();stick=drag=null;sx=sy=0;$('jump').classList.remove('on')};

/* ── 화면 전환 ── */
/* 고른 캐릭터를 다 받기 전에는 시작하지 않는다 */
let busy=0;const startUI=()=>{if(!ready)return;$('start').disabled=$('cont').disabled=!!busy;$('start').textContent=busy?'캐릭터 받는 중':'시작'};
let who=+load('who',0)|0,my=[];const own=()=>my.find(d=>d.id===who),cast=()=>CAST.find(c=>c.id===who),dress=w=>{const n=hero&&hero.k!==w;hero?.set(w);L2?.gh.set(w);if(!n)return;stage.rot=stage.vel=0;if(w===1)stageSiu(stage.ask,true);else{stageStop();stage.turn=1}},wear=()=>{const c=cast(),w=c||own()?who:0;busy=c?c.id:0;startUI();if(c){const b=$('whos').querySelector(`[data-k="${c.id}"]`);b.setAttribute('aria-busy',true);fetchHero(c.id,setMine).then(()=>{if(who===c.id){dress(who);busy=0;startUI()}},()=>{if(who!==c.id)return;toast('캐릭터를 받지 못했어요','인터넷 연결을 확인하고 다시 골라 주세요',4000);who=0;wear()}).finally(()=>b.removeAttribute('aria-busy'))}else dress(w);for(const b of $('whos').children)b.setAttribute('aria-pressed',+b.dataset.k===w);$('myx').hidden=!own()};$('whos').onclick=e=>{const b=e.target.closest('button');if(b){const k=+b.dataset.k,same=hero?.k===k;stage.ask=k===1;if(stage.ask&&hero&&stageFit())audio();/* 소리는 누르는 순간에만 켤 수 있다 */who=k;save('who',who);wear();if(same&&stage.ask)stageSiu(true,false)}};
let uiM='';function ui(){if(uiM!==mode){uiM=mode;if(!$('sndp').hidden)sndOpen(false)}$('title').hidden=mode!=='title';$('stop').hidden=mode!=='pause';$('end').hidden=mode!=='end';const p=mode==='play'||mode==='pause';$('hud').hidden=!p;$('rail').hidden=!p||W?.ch>1;$('orb').hidden=!p||!(W?.ch>1);$('pause').hidden=mode!=='play';$('jump').hidden=mode!=='play'||!touch;rest();
 $('how').textContent=touch?'왼쪽을 밀어 이동, 오른쪽 빈 곳을 끌어 둘러보기. 벽을 향해 점프하면 매달려 올라가요':'WASD 이동, 마우스로 끌어 둘러보기, 휠로 확대와 축소, 스페이스 점프. 벽을 향해 점프하면 매달려 올라가요';
 $('sub').innerHTML=['','탑을 넘어 별까지 올라가 <br>하늘 정거장의 구조선을 찾으세요','벽과 천장을 걸어 <br>별의 심장까지 가세요','비 오는 밤의 도시를 달려 <br>꼭대기 피뢰침까지 가세요'][chap];$('chs').classList.toggle('one',!open(2));for(const c of[1,2,3]){const b=$('c'+c);b.hidden=c>1&&!open(2);b.disabled=!open(c);b.setAttribute('aria-pressed',chap===c)}$('c3s').textContent=open(3)?'비 오는 밤의 질주':'2장을 깨면 열려요';const b=bests[chap].hard;$('best').hidden=!b;if(b)$('best').textContent='내 최고 기록 '+mmss(b);sndUI();const r=load(RK(chap),null);$('cont').hidden=!r||!ready;if(r)$('cont').textContent=`이어서 오르기 (${r.hard?'':'예전 순한맛 '}${chap>1?Math.round(r.max||0)+'%':Math.max(0,Math.round(r.p[1]))+'m'})`;if(S)$('lamp').hidden=S.hard&&!S.prac;$('pick').hidden=!ready||!dev;$('rk').hidden=!Rank.on;$('full').hidden=!document.fullscreenEnabled;$('gh').hidden=!race;$('gh').textContent='그림자: '+(gOn?'켬':'끔');if(ready)fpsUI();if(mode==='title'&&chap>1)prep(chap);else if(mode==='end'&&W&&W.ch<3&&open(W.ch+1))prep(W.ch+1)}
function put(d){S=newState(W,d.hard);if(W.void){const n=W.drops.length;Object.assign(S,{cp:Math.min(d.cp|0,W.lamps.length-1),clock:d.clock,falls:d.falls,max:d.max,prog:d.prog|0,pt:d.pt,kt:d.kt,prac:!!d.prac,laps:d.laps||[],drops:Array.from({length:n},(_,i)=>!!d.drops?.[i])});spawn(W,S);return}let{p,g,v,...o}=d;if(v!==MAPV&&p){let b=null;for(const q of W.path)if(!q.kind&&!q.o.wind&&q.top<=p[1]+.6)b=q;o.cp=0;W.lamps.forEach((L,i)=>{if(L.b&&L.h<=p[1]+.6)o.cp=i});p=b?b.stand.clone().applyMatrix4(b.m).toArray():W.lamps[0].pos.toArray()}Object.assign(S,o,{drops:W.drops.map((_,i)=>!!o.drops?.[i])});if(!S.hard||!g){spawn(W,S)}else{S.p.fromArray(p);S.p.y+=.3;S.g=null;S.peak=S.p.y;S.fl=d.fl|0}}
/* 이어서 오를 때 적던 길도 이어 적는다. 예전 판처럼 적어 둔 길이 없으면 이번 판은 길을 남기지 않는다 */
function reTrail(d){const a=d.tr&&!d.prac&&unpack(d.tr.d);trail=a?newTrail(+d.tr.c0||0,a):null;if(!whole(trail,S.clock))trail=null}
function enter(){letGo();mode='play';yaw=S.face;pitch=.26;camT.copy(S.p);dist=4;look=9;lock=0;hero.reset();hero.down=0;beam.material.uniforms.a.value=0;ui()}
function begin(cp){if(!ready||busy)return;cp=+cp||0;audio();use(chap);S=newState(W,hard);if(cp){S.cp=cp;S.prac=true;spawn(W,S);S.max=W.void?W.lamps[cp].h:S.p.y}zones(false);enter();trail=cp?null:newTrail();if(!cp)Rank.tried(W.ch);lineUp();const L=W.lamps[cp];toast(L.name,L.tip,W.ch===2?5200:3600)}
/* 구역 골라 시작: 한 번이라도 닿은 등불에서 연습 */
function zones(on){wzOn=on;$('zones').hidden=!on;if(!on)return;const two=chap>1;need(chap);const g=$('zlist'),far=99;g.replaceChildren(...[,W1,W2,W3][chap].lamps.map((L,i)=>{const b=document.createElement('button'),s=document.createElement('small');b.className='soft';b.disabled=i>far;b.textContent=i>far?'아직 못 가 본 곳':L.name;s.textContent=Math.round(L.h)+(two?'%':'m');b.append(s);b.onclick=()=>{race=null;begin(i)};return b}))}
function pause(){if(mode!=='play'||S.done)return;store();mode='pause';letGo();ui()}
function resume(){audio();letGo();mode='play';ui()}
function title(){if(S&&mode!=='title')store();use(1);S=newState(W,hard);mode='title';hero.reset();hero.down=0;beam.material.uniforms.a.value=0;ui()}
/* 순위표: 처음부터 오른 기록만 보낸다 */
/* 순위표에 남기는 캐릭터 번호. 직접 넣은 것은 모두 99 */
const chr=()=>hero.k>1?99:hero.k;
const post=done=>{if(!S.prac)return Rank.record(S.hard,{chr:chr(),time:S.clock,falls:S.falls,drops:S.drops.filter(Boolean).length,height:done?W.top:Math.min(W.top,S.max),done,dev:(S.pt||0)===(S.kt||0)?touch?'m':'c':(S.pt||0)>(S.kt||0)?'m':'c'},W.ch)};
let fresh2=false;function finish(){if(!S.done||mode!=='play')return;const c=W.ch,k=S.hard?'hard':'soft',B=bests[c],old=B[k],rec=!S.prac&&(!old||S.clock<old);if(rec){save(BK[c],bests[c]={...B,[k]:S.clock});if(c===3)save('laps3',S.laps||[])}$('eh').textContent=['','구조선에 닿았어요!','별의 심장에 닿았어요!','도시에 불이 켜졌어요!'][c];$('etext').textContent=!S.hard?'예전 순한맛으로 시작해서 기록에는 남지 않아요':S.prac?'중간에서 시작해서 기록에는 남지 않아요':rec?'새로운 최고 기록이에요':'최고 기록은 '+mmss(old);$('et').textContent=mmss(S.clock);$('ef').textContent=S.falls+'번';$('ed').textContent=S.drops.filter(Boolean).length+'/'+W.drops.length;if(fresh2){$('etext').textContent+=`. ${c+1}장이 열렸어요!`;fresh2=false}$('go2').hidden=c>2||!open(c+1);$('go2').textContent=c===1?'2장 우주승탑 시작':'3장 번개승탑 시작';mode='end';if(k==='hard'&&!S.prac&&whole(trail,S.clock)){Rank.keepWay(col(c),S.clock,pack(trail.a),chr())}trail=null;post(true);$('rk2').hidden=!Rank.on||S.prac;ui()}

/* 내 효과음: 캐릭터마다 네 가지. 고른 파일은 이 기기에만 저장된다 */
const SN={jump:'점프할 때',rare:'점프할 때 가끔 (10%)',fall:'높은 곳에서 떨어질 때',lamp:'등불에 닿을 때',goal:'끝까지 깼을 때'};let mySnd={},slot='';
let sndReady=null;const sndLoad=async()=>{try{mySnd=await idb('readonly',o=>o.get('sounds'))||{};for(const k in mySnd)if(k.endsWith('jump2'))delete mySnd[k]}catch{}};
const sndArm=()=>sndReady??=sndLoad().then(async()=>{for(const k in mySnd)await Snd.clip(k,mySnd[k].buf).catch(()=>{})});
const sndKeep=()=>idb('readwrite',o=>o.put(mySnd,'sounds')).catch(()=>toast('이번에만 쓸 수 있어요','저장 공간이 부족해요',4000));
const sndDrop=w=>{for(const k in SN)if(mySnd[w+k]){delete mySnd[w+k];Snd.clip(w+k,null)}sndKeep()};
const sndList=()=>{const w=hero?.k||0;$('fxn').textContent=(CAST.find(c=>c.id===w)?.name||own()?.name||'여행자')+' 효과음';$('fxl').replaceChildren(...Object.entries(SN).map(([k,t])=>{const d=mySnd[w+k],r=document.createElement('div'),s=document.createElement('span'),n=document.createElement('small'),b=(x,f)=>{const e=document.createElement('button');e.className='soft';e.textContent=x;e.setAttribute('aria-label',t+' '+x);e.onclick=f;return e};s.textContent=t;n.textContent=d?d.name:w===1?'기본 소리':'비어 있음';s.append(n);r.append(s);if(d||w===1)r.append(b('듣기',()=>{audio();fellAt=0;if(!Snd.shout(w+k,.95))cheer(k==='goal'?'siu':k)}));if(d)r.append(b('빼기',()=>{delete mySnd[w+k];Snd.clip(w+k,null);sndKeep();sndList()}));else r.append(b('넣기',()=>{slot=w+k;$('fxf').click()}));return r}))};
const fxOpen=async on=>{if(on){audio();await sndArm();sndList();$('fxm').textContent='이 기기에서만 들려요.'}$('fxp').hidden=!on;$(on?'fxback':'fxb').focus({preventScroll:true})};$('fxb').onclick=()=>fxOpen(true);$('fxback').onclick=()=>fxOpen(false);$('fxall').onclick=()=>{slot='';$('fxf').click()};for(const n of['keydown','keyup'])$('fxp').addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape')fxOpen(false)});
const fxSay=(a,b)=>{$('fxm').textContent=a+'. '+b};
$('fxf').onchange=async()=>{const f=$('fxf').files[0];$('fxf').value='';if(!f)return;if(f.size>4e6)return fxSay('파일이 너무 커요','4MB보다 작은 짧은 소리를 골라 주세요',4000);try{const buf=await f.arrayBuffer();if(new Uint8Array(buf)[0]===123){const P=JSON.parse(new TextDecoder().decode(buf)),w=hero?.k||0;let n=0;for(const k in SN){const d=P.sounds?.[k];if(!d)continue;const b=Uint8Array.from(atob(d.data),c=>c.charCodeAt(0)).buffer;await Snd.clip(w+k,b);mySnd[w+k]={name:String(d.name).slice(0,24),buf:b};n++}if(!n)throw 0;sndKeep();sndList();fxSay(n+'개를 넣었어요','이 기기에서만 들려요');return}
 if(!slot)return fxSay('묶음 파일이 아니에요','소리 하나는 아래 넣기 버튼으로 넣어 주세요');const t=await Snd.clip(slot,buf);$('fxm').textContent='넣었어요. 이 기기에서만 들려요.';mySnd[slot]={name:f.name.replace(/\.[^.]+$/,'').slice(0,24),buf};sndKeep();sndList();fellAt=0;Snd.shout(slot,.95);if(t>6)fxSay('앞부분 6초만 나와요','짧은 소리가 더 잘 어울려요',3000)}catch{fxSay('이 파일은 소리로 열 수 없어요','MP3나 WAV 파일을 골라 주세요',4000)}};
const made=on=>{$('made').hidden=!on;$(on?'mback':'madeb').focus({preventScroll:true})};$('madeb').onclick=()=>made(true);$('mback').onclick=()=>made(false);for(const n of['keydown','keyup'])$('made').addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape')made(false)});$('rk').onclick=()=>Rank.open(chap);$('rk2').onclick=()=>Rank.open(W.ch);$('go2').onclick=()=>{if(!open(W.ch+1))return;chap=Math.min(3,W.ch+1);save('chap',chap);race=null;begin(0)};for(const n of[1,2,3])$('c'+n).onclick=()=>{if(!open(n))return;chap=n;save('chap',n);ui()};
$('start').onclick=()=>{race=null;begin(0)};$('re').onclick=$('again').onclick=()=>begin(0);$('pick').onclick=()=>zones(true);$('zback').onclick=()=>zones(false);$('cont').onclick=()=>{const d=load(RK(chap),null);if(!d)return;audio();use(chap);if(!d.hard)d.prac=true;put(d);const g=d.gh&&Rank.kept(col(chap));race=g&&g.time===d.gh.time?rival(chap,g,d.gh.no1):null;gOn=true;enter();reTrail(d);lineUp(true)};$('pause').onclick=pause;$('resume').onclick=resume;$('gh').onclick=()=>{gOn=!gOn;ui()};$('home').onclick=$('home2').onclick=title;
const sndOpen=on=>{if(!on&&$('sndp').contains(document.activeElement))document.activeElement.blur();$('sndp').hidden=!on;sndUI()};
function sndUI(){for(const i of['vm','qm'])$(i).value=volM;for(const i of['vs','qs'])$(i).value=volS;$('qmo').textContent=volM;$('qso').textContent=volS;const q=muted||!volM&&!volS;$('wv').style.opacity=q?0:1;$('wx').style.opacity=q?1:0;$('off').textContent=muted?'소리 켜기':'소리 끄기'}
$('lamp').onclick=()=>{spawn(W,S);yaw=S.face;hero.reset();resume()};for(const i of['vm','qm','vs','qs']){const e=$(i),m=i[1]==='m';e.oninput=()=>{if(m)save('volM',volM=+e.value);else save('volS',volS=+e.value);if(muted)save('mute',muted=false);vols();sndUI()};e.onchange=()=>{if(!m)sfx('s_wood',1);e.blur()}}addEventListener('click',e=>{if(e.target.closest?.('button'))sfx('tap',1)},true);
/* 내 음악: 기기에 있는 파일을 이 기기 안에서만 재생 */
const idb=(m,f)=>new Promise((ok,no)=>{const q=indexedDB.open('sandspire',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>no();q.onsuccess=()=>{const t=q.result.transaction('f',m),x=f(t.objectStore('f'));t.oncomplete=()=>ok(x.result);t.onerror=()=>no()}});let mine=null;
const mineUI=()=>{$('mine').textContent=mine?'내 음악 끄기: '+mine.name.replace(/\.[^.]+$/,'').slice(0,16):'내 음악 넣기'};idb('readonly',o=>o.get('music')).then(f=>{if(f){mine=f;Snd.custom(f);mineUI()}}).catch(()=>{});
$('mine').onclick=()=>{if(mine){mine=null;Snd.custom(null);mineUI();idb('readwrite',o=>o.delete('music')).catch(()=>{})}else $('file').click()};
$('file').onchange=()=>{const f=$('file').files[0];$('file').value='';if(!f)return;if(!/^(audio|video)\//.test(f.type)&&!/\.(mp3|m4a|ogg|wav|flac|aac)$/i.test(f.name)){toast('음악 파일이 아니에요','mp3, m4a, wav 파일을 골라 주세요');return}mine=f;Snd.custom(f);mineUI();idb('readwrite',o=>o.put(f,'music')).catch(()=>{})};
/* 내 캐릭터: 고른 3D 파일은 이 기기 안에만 저장된다 */
const MAX=6,cards=()=>{$('whos').querySelectorAll('.my').forEach(b=>b.remove());for(const d of my){const b=document.createElement('button'),m=document.createElement('img'),t=document.createElement('span');b.className='my';b.dataset.k=d.id;m.width=m.height=52;m.alt='';if(d.pic)m.src=d.pic;t.textContent=d.name;b.append(m,t);$('whos').append(b)}const n=$('whos').children.length;$('whos').classList.toggle('three',n>2);$('whos').classList.toggle('four',n>6);$('whos').parentNode.classList.toggle('wide',n>6);wear()};
const keepAll=()=>idb('readwrite',o=>o.put(my,'heroes'));
(async()=>{let l=await idb('readonly',o=>o.get('heroes'));if(!l){const a=await idb('readonly',o=>o.get('hero'));if(!a)return;l=[{...a,id:2,name:'내 캐릭터'}];await idb('readwrite',o=>{o.delete('hero');return o.put(l,'heroes')})}for(const d of l)try{await setMine(d.id,d);my.push(d)}catch{}cards()})().catch(()=>{});
$('myx').onclick=()=>{const d=own();if(!d||!confirm(`'${d.name}' 캐릭터를 이 기기에서 지울까요?`))return;my=my.filter(x=>x!==d);who=0;save('who',0);cards();setMine(d.id,null);sndDrop(d.id);keepAll().catch(()=>{})};
$('myb').onclick=()=>{if(my.length>=MAX)toast('더 넣을 수 없어요',`내 캐릭터는 ${MAX}명까지예요. 하나를 빼고 넣어 주세요`,4000);else $('myf').click()};
$('myf').onchange=async()=>{const fs=[...$('myf').files];$('myf').value='';if(!fs.length||!ready)return;$('myb').textContent='넣는 중이에요…';$('myb').disabled=true;
 for(const f of fs){if(my.length>=MAX)break;await new Promise(r=>setTimeout(r,60));try{const d=await convert(f);d.id=2;while(my.some(x=>x.id===d.id))d.id++;const n=prompt('캐릭터 이름을 정해 주세요',d.name.slice(0,10));d.name=(n||'').trim().slice(0,10)||'내 캐릭터';await setMine(d.id,d);my.push(d);who=d.id;save('who',who);wear();try{d.pic=face()}catch{}cards();await keepAll().catch(()=>toast('이번에만 쓸 수 있어요','저장 공간이 부족해서 다음에 다시 넣어야 해요',4000))}
 catch(e){console.warn('내 캐릭터',e);toast('이 파일은 넣지 못했어요',e?.say||'다른 GLB 파일로 해 보세요',4500)}}$('myb').textContent='내 캐릭터 넣기';$('myb').disabled=false};
/* 고르기 버튼에 넣을 얼굴 사진 */
function face(){if(stage.on){/* 첫 화면 앞자리가 아니라 출발 발판에서 찍는다 */hero.update(.016,S,{calm:true});sun.target.position.set(14,8,-8);sun.position.copy(sun.target.position).addScaledVector(SUN,75)}const c=new T.PerspectiveCamera(30,innerWidth/innerHeight,.05,2600),h=hero.b[4].getWorldPosition(V()),a=hero.g.rotation.y+.4,v=hero.g.visible;hero.g.visible=true;h.y+=.085;c.position.set(h.x+Math.sin(a)*1.4,h.y+.02,h.z+Math.cos(a)*1.4);c.lookAt(h);c.updateMatrixWorld();R.render(scene,c);hero.g.visible=v;const o=document.createElement('canvas');o.width=o.height=156;const W0=cv.width,H0=cv.height,s=Math.min(W0,H0*.8);o.getContext('2d').drawImage(cv,(W0-s)/2,(H0-s)/2,s,s,0,0,156,156);return o.toDataURL('image/jpeg',.88)}
$('qual').onclick=()=>{qual={auto:'high',high:'low',low:'auto'}[qual];save('qual',qual);save('auto',null);save('autoH',null);quality()};
/* 스피커 단추: 놀이 중에도 멈추지 않고 소리를 맞춘다 */
const hush=()=>{audio();muted=!muted;save('mute',muted);vols();sndUI()};
/* 누르면 켜고 끄기. 컴퓨터는 마우스를 올리면 막대 창이 열리고, 폰은 누르면 창이 열려 그 안에서 끈다. 쉬는 화면에는 막대가 이미 있다 */
let sndT=0,tap=false;const later=()=>{clearTimeout(sndT);sndT=setTimeout(()=>sndOpen(false),350)},sb=$('mute');
sb.onclick=e=>{const t=tap&&e.detail;tap=false;if(t&&mode!=='pause'){audio();$('off').hidden=false;return sndOpen($('sndp').hidden)}hush()};$('off').onclick=hush;
for(const e of[sb,$('sndp')]){e.addEventListener('pointerenter',v=>{if(v.pointerType!=='mouse')return;clearTimeout(sndT);if(mode!=='pause'&&$('sndp').hidden){$('off').hidden=true;sndOpen(true)}});e.addEventListener('pointerleave',v=>{if(v.pointerType==='mouse'&&!v.buttons)later()})}
addEventListener('pointerup',v=>{if(v.pointerType==='mouse'&&!$('sndp').hidden&&!v.target.closest?.('#sndp,#mute'))later()});
sb.addEventListener('pointerdown',v=>{tap=v.pointerType!=='mouse'});
/* 위쪽 단추를 마우스나 손가락으로 누른 뒤에는 선택 표시(파란 테두리)를 남기지 않는다 */
for(const i of['tools','sndp'])$(i).addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))document.activeElement?.blur?.()});
addEventListener('pointerdown',e=>{if(!$('sndp').hidden&&!e.target.closest?.('#sndp,#mute'))sndOpen(false)},true);
for(const n of['keydown','keyup'])$('sndp').addEventListener(n,e=>{if(n==='keydown'&&e.key==='Escape'){sndOpen(false);$('mute').focus()}if(n==='keydown')e.stopPropagation()});
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen({navigationUI:'hide'})}}catch{}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();Snd.suspend()}else Snd.resume()});addEventListener('blur',letGo);addEventListener('pagehide',()=>{if(mode==='play')store()});

/* ── 매 프레임 ── */
/* 2장 진행 고리: 길을 따라 지금 어디쯤인지(at2)를 재서 다섯 칸짜리 고리에 그린다 */
let at2=0,atk=0,atS=null,atF=0,orbO='',orbA=null;const oA=V(),oB=V(),oP=V();
/* 3장은 길이가 미터로 재어져 있다 */
function where(){if(W.ch===3)return S.done?W.N:S.prog;const P=W.path;if(S.g?.path!=null)atk=S.g.path;else if(S!==atS||S.falls!==atF)atk=W.lamps[S.cp].b.path;atS=S;atF=S.falls;if(S.done)return W.N;toFrame(S,S.p,oP);let bd=1e9,r=atk;for(let i=Math.max(0,atk-1);i<=Math.min(P.length-2,atk);i++){oA.copy(P[i].home);oB.copy(P[i+1].home).sub(oA);const t=T.MathUtils.clamp(oP.clone().sub(oA).dot(oB)/oB.lengthSq(),0,1),d=oA.addScaledVector(oB,t).distanceTo(oP);if(d<bd-1e-4){bd=d;r=i+t}}return Math.min(W.N-.6,Math.max(r,atk-(S.g?.45:1)))}
const arc=(a,b)=>{const p=t=>{const q=t*6.28318-1.5708;return(Math.cos(q)*39).toFixed(2)+' '+(Math.sin(q)*39).toFixed(2)};return b-a<.002?'':`M${p(a)}A39 39 0 ${b-a>.5?1:0} 1 ${p(b)}`};
let orbW=null,spd=0;const orbL={};function orb(dt){const c3=W.ch===3,w=where(),far=c3?60:6;at2=Math.abs(w-at2)>far?w:at2+(w-at2)*Math.min(1,dt*9);const L=orbL[W.ch]??=c3?W.lamps.filter(l=>!l.sub).map(l=>W.line[l.li].s):W.lamps.map(l=>l.b.path),G=.011;
 if(c3){atk=at2+.01;const v=S.rail?S.rv:Math.hypot(S.v.x,S.v.z);spd+=(v-spd)*Math.min(1,dt*8)}
 if(orbW!==W){orbW=W;orbO='';$('ozn').nextElementSibling.textContent=c3?'km/h':'/ 5';$('oseg').innerHTML=L.map((_,i)=>`<path class="t"/><path class="h"/><path class="f"/>`).join('');orbA=[...$('oseg').children];L.forEach((a,i)=>orbA[i*3].setAttribute('d',arc(a/W.N+G,(L[i+1]??W.N)/W.N-G)))}
 const hi=Math.max(at2,S.max/100*W.N),z=Math.max(0,L.findLastIndex(a=>atk>=a)),km=c3?Math.round(spd*3.6):0,k=Math.round(at2*(c3?1:8))+'|'+Math.round(hi*(c3?1:4))+'|'+z+'|'+km;if(k===orbO)return;orbO=k;
 L.forEach((a,i)=>{const s=a/W.N+G,e=(L[i+1]??W.N)/W.N-G;orbA[i*3+1].setAttribute('d',arc(s,Math.min(e,hi/W.N)));orbA[i*3+2].setAttribute('d',arc(s,Math.min(e,at2/W.N)))});
 $('ome').setAttribute('transform',`rotate(${(at2/W.N*360).toFixed(1)})`);$('ozn').textContent=c3?km:z+1;$('onm').textContent=(c3?W.lamps.find(l=>l.zone===z):W.lamps[z]).name}
/* 3장 카메라: 빠를수록 넓게 보이고, 벽을 달릴 때는 살짝 기운다 */
let rollK=0,fovK=0;function lean(dt){const v=S.rail?S.rv:Math.hypot(S.v.x,S.v.z),q=S.wr,a=q?Math.sign(Math.cos(S.face)*q.w.n.x-Math.sin(S.face)*q.w.n.z)*.11:S.rail?Math.atan2(Math.sin(S.face-railF),Math.cos(S.face-railF))/Math.max(dt,.004)*.06:0;railF=S.face;
 fovK+=((mode==='play'&&!S.done?T.MathUtils.clamp((v-RUN3)/(FAST-RUN3),0,1):0)-fovK)*Math.min(1,dt*2.6);rollK+=((calm?0:T.MathUtils.clamp(a,-.13,.13))-rollK)*Math.min(1,dt*6);if(Math.abs(rollK)>1e-4)cam.rotateZ(rollK);const f=fov0()*(1+(calm?.08:.24)*fovK);if(Math.abs(f-cam.fov)>.01){cam.fov=f;cam.updateProjectionMatrix()}}let railF=0;
let wide=1,danK=0,heart=0;const DT=1/120,camT=V(),dir=V(),o1=V(),o2=V(),M4=new T.Matrix4(),Q0=new T.Quaternion(),pp=V();let acc=0,dtA=1/60,railH='',railB='',clkN=0,last=0,beatN=0,trailT=0,hudT='',clkT='',saveT=0,slow=0,fast=0;
/* 떠다니는 먼지. 큰 함수 안에 두면 브라우저가 빠르게 바꿔 주지 못해서 따로 뺐다 */
function drift(P,dt,t){const A=P.array;for(let i=0,k=0;k<A.length;i++,k+=3){A[k]=((A[k]+dt*2.6)%40+40)%40;A[k+1]=((A[k+1]+dt*Math.sin(t+i)*.3)%40+40)%40;A[k+2]=((A[k+2]+dt*1.1)%40+40)%40}P.needsUpdate=true}
/* 90번, 144번 화면이나 장면이 빠지는 기기에서는 걸음 수가 고를 수 없다. 그래서 그리는 동안만 지나온 두 자리(pa, pb) 사이의, 시간에 꼭 맞는 자리로 옮겨 매끄럽게 한다.
   판정과 기록은 그대로고, 그린 뒤 되돌린다. 걸음이 고른 60번, 120번 화면에서는 저절로 꺼진다(smK 0). 돌려주는 값은 옮긴 시간(초) */
const seen=V(),pa=V(),pb=V();let smK=0;
function glide(){const p=S.p;seen.copy(p);if(smK<=0||mode!=='play'&&mode!=='pause'||p.distanceToSquared(pb)>.25||pb.distanceToSquared(pa)>.25)return 0;
 const u=Math.min(1.5,Math.max(0,.75-acc/DT))*smK;if(u<=1)p.lerp(pb,u);else p.lerpVectors(pb,pa,u-1);return u*DT}
function tick(dt){time+=dt;U.time.value=time;lock=Math.max(0,lock-dt*.85);
 if(mode==='play'){acc+=dt;let ix=(K.r-K.l)+sx,iy=(K.u-K.d)-sy;const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}if(l>=.12)S[stick?'pt':'kt']=(S[stick?'pt':'kt']||0)+dt;/* 손가락으로 움직인 시간, 키보드로 움직인 시간 */if(l<.12||S.done||lock>.25)ix=iy=0;const c=Math.cos(yaw),s=Math.sin(yaw),I={x:s*iy-c*ix,z:c*iy+s*ix,j:!!K.j||jumps.size>0,jp:!!K.jp&&!S.done&&lock<=.25};
  /* 한 장면에 몇 걸음 계산할지. 60번 화면은 늘 두 걸음씩: 그냥 나누면 시계 오차로 한 걸음, 두 걸음, 세 걸음이 섞여서 울컥거린다. 시간은 한 걸음(0.008초) 안에서 늘 맞는다 */
  dtA+=(dt-dtA)*.1;const m=Math.round(dtA/DT);let go=Math.abs(acc-m*DT)<.75*DT?m:Math.max(0,Math.round(acc/DT));
  for(;go>0;go--){pa.copy(pb);pb.copy(S.p);const rev=W.rev;step(W,S,I,DT);if(W.rev!==rev){pa.copy(S.p);pb.copy(S.p)}if(trail&&!S.done)rec(trail,S);I.jp=false;K.jp=0;acc-=DT}events();look+=dt;
  smK+=T.MathUtils.clamp((Math.abs(dtA/DT-m)>.06?1:0)-smK,-.04,.04);
  const on3=W.ch===3&&(S.rail||S.wr);if(look>(on3?.5:.9)&&(Math.hypot(ix,iy)>.3||on3)&&!S.climb){const d=Math.atan2(Math.sin(S.face-yaw),Math.cos(S.face-yaw));if(Math.abs(d)<2.5)yaw+=d*Math.min(1,dt*(on3?4.2:W.ch===3?1.7:1.25));if(look>2.5)pitch+=(.3-pitch)*Math.min(1,dt*.7)}
  /* 고리가 발밑에 있는 발판에서는 아래가 보이게 내려다본다 */
  if(W.void&&S.g&&look>.9&&W.tips.some(d=>d.drop&&d.from===S.g.path))pitch+=(.98-pitch)*Math.min(1,dt*2.4);
  if((saveT+=dt)>6){saveT=0;if(S.hard)store()}}
 else if(mode==='title')step(W,S,{x:0,z:0,j:false,jp:false},Math.min(dt,.02)),S.ev.length=0;
 else if(mode==='end')S.t+=dt;
 const lag=glide();
 // 물건들
 if(W.ch===1)for(const b of W.bodies)if(b.kind){b.mesh.matrix.copy(b.m);if(b.kind==='fall'&&b.ft>0&&b.ft<.75&&!calm)b.mesh.matrix.premultiply(M4.makeTranslation(Math.sin(b.ft*95)*.035,-b.ft*.06,Math.cos(b.ft*80)*.035));if(b.name==='manta')rayV(b);else b.mesh.visible=!(b.kind==='fall'&&b.ft>1.9&&b.ft<3.4)&&b.s>.15;if(b.glow){b.glow.position.set(b.pos.x,b.box.min.y-.03,b.pos.z);b.glow.visible=b.mesh.visible}if(b.on){const m=b.solid?b.on:b.off;if(b.mesh.material!==m){b.mesh.material=m;b.mesh.castShadow=b.solid}b.glow.material.opacity=b.solid?.4:.08}}
 if(S.lt>0&&S.g?.kind==='launch'){const k=S.lt/.6;launchRing.visible=true;launchRing.position.set(S.g.pos.x,S.g.box.max.y+.06,S.g.pos.z);launchRing.scale.setScalar(2.4-1.6*k);launchRing.material.opacity=k}else launchRing.visible=false;
 if(mode==='play'&&S.cp===7&&W.ch===1){const n=Math.floor(S.t/BEAT);if(n!==beatN){beatN=n;beep(n%2?1500:1150,n%2?1400:1050,.05,.06,'square');beep(180,120,.06,.08,'sine')}}
 if(S.fly>0&&mode==='play'&&(trailT-=dt)<0){trailT=.05;puff(S.p,2,.5,'#ffd98a',.07,0)}
 if(squish){squish.t+=dt;const k=1-.35*Math.exp(-squish.t*6)*Math.cos(squish.t*22);squish.b.mesh.matrix.copy(squish.b.m).multiply(M4.makeScale(1,k,1));if(squish.t>1)squish=null}
 dropM.forEach((g,i)=>{g.visible=!S.drops[i];g.rotation.y=time*1.6;g.position.y=W.drops[i].y+Math.sin(time*2+i)*.1});
 lampM.forEach((g,i)=>{const on=i<=S.cp;g.s.material.opacity=on?.5+(calm?0:.06*Math.sin(time*8+i)):0;g.f.visible=on;g.f.scale.setScalar(.5+(calm?0:.05*Math.sin(time*11+i)))});
 {/* 검은 태양: 가까울수록 흔들리고 심장이 빨리 뛴다 */const on=W.ch===2&&W.front>0&&mode==='play'&&!S.done,k=on?T.MathUtils.clamp((4-W.gap)/3.2,0,1):0;danK+=(k-danK)*Math.min(1,dt*5);
  if(on){if(!calm)shake=Math.max(shake,.05+k*.17);if((heart-=dt)<=0){heart=.95-.55*k;beep(62,40,.16,.10+.22*k,'sine');beep(56,36,.16,.07+.16*k,'sine',.15);whoosh(60,220,.5,.10+.28*k)}}else heart=0}
 if(S.done)beam.material.uniforms.a.value=Math.min(.42,beam.material.uniforms.a.value+dt*.25);flock(time);
 // 주인공
 const h=down(W,S.p.x,S.p.y+.35,S.p.z,40);if(h&&h.ny>.4){const a=S.p.y-h.y;blob.visible=true;blob.position.set(S.p.x,h.y+.03,S.p.z);blob.scale.setScalar(1.25+Math.min(1,a*.12));blob.material.opacity=S.g?.32:.8}else blob.visible=false;
 stageMove(dt);if(stage.on){blob.visible=true;blob.position.set(STG.x,STG.y+.012,STG.z);blob.scale.setScalar(1.15);blob.material.opacity=.42}
 hero.update(dt,stage.on?stage.S:S,{night:U.night.value,floor:stage.on?STG.y:h?h.y:null,calm:mode==='title',yaw,siu,go:stage.on?stage.go:siuGo,stay:stage.on,rot:stage.on?stage.rot:0,step:v=>{if(mode!=='play')return;if(foot(v)==='sand'&&v>.5)puff(S.p,2,.7,'#d9ae78',.05)}});
 // 먼지
 drift(motes.geometry.attributes.position,dt,time);
 for(const d of pf)if(d.l>0){d.l-=dt;d.v.y-=d.g*.25*dt;d.v.multiplyScalar(1-dt*1.9);d.m.position.addScaledVector(d.v,dt);const k=1-d.l/d.q;d.m.scale.setScalar(d.r*(.45+k*1.5));d.m.material.opacity=.62*Math.min(1,d.l*2.2)*Math.min(1,k*9+.2);d.m.material.rotation+=dt*.3;if(d.l<=0)d.m.visible=false}
 // 카메라
 if(mode==='title'){const a=.42+Math.sin(time*.05)*.16,wd=cam.aspect>1,D=wd?50:62;o1.set(Math.sin(a)*D,0,-Math.cos(a)*D);cam.position.copy(o1);cam.position.y=groundH(o1.x,o1.z)+(wd?3.2:3.6);cam.lookAt(0,wd?26:24,0);if(wd)cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.17,0,innerWidth,innerHeight);tone(8)}
 else{if(cam.view?.enabled)cam.clearViewOffset();camT.x+=(S.p.x-camT.x)*Math.min(1,dt*16);camT.z+=(S.p.z-camT.z)*Math.min(1,dt*16);camT.y+=(S.p.y-camT.y)*Math.min(1,dt*(S.v.y<-12?16:8));
  if(S.done){yaw+=dt*(siuGo&&mode==='play'?.12:.35);pitch+=(.13-pitch)*Math.min(1,dt*2.2)}const z0=zm;zm+=(zt-zm)*Math.min(1,dt*10);const lowG=gravAt(W,S.p.y)<20;wide+=((S.fly>0?1.9:lowG?1.3:1)-wide)*Math.min(1,dt*2);const near=siuGo&&S.done?T.MathUtils.smoothstep(hero.siu||0,2.8,4.3)*.3:0,far0=(1-near)*(S.done?cam.aspect<.8?5.8:4.7:cam.aspect<.8?6.6:5.4)*zm*wide,cp=Math.cos(pitch);dir.set(-Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp);o1.copy(camT);o1.y+=1.42;const r=W.ch===2?L2.clear(o1,dir,far0+.4,S):ray(W,o1,dir,far0+.4,true),want=Math.max(1.1,r?r.d-.35:far0);if(zm!==z0)dist=Math.max(Math.min(dist,want),Math.min(dist*zm/z0,want));dist+=(want-dist)*Math.min(1,dt*(want<dist?22:3.5));
  cam.position.copy(o1).addScaledVector(dir,dist);const gy=W.void?-1e9:groundH(cam.position.x,cam.position.z)+.35;if(cam.position.y<gy)cam.position.y=gy;if(shake>0){shake=Math.max(0,shake-dt*1.6);cam.position.x+=(Math.random()-.5)*shake*.5;cam.position.y+=(Math.random()-.5)*shake*.5}
  cam.lookAt(o1.x,o1.y+.12,o1.z);if(W.ch===3)lean(dt);hero.show(dist>1.15);tone(camT.y)}
 if(W.ch===2)L2.update(dt,S,cam.position,time,mode);else if(W.ch===3){L3.update(mode==='pause'?0:dt,S,cam.position,time,mode);if(L3.rumble){L3.rumble=false;/* 먼 천둥: 번쩍인 뒤 조금 있다가 낮게 */const at=.8+Math.random()*1.6;whoosh(420,60,3.2,.5,at);beep(62,30,2.2,.10,'sine',at+.1)}}
 if(shade){if(mode==='title'||!gOn||!race)shade.G.visible=false;else shade.show(mode==='pause'?0:dt,Math.max(0,S.clock-gT0-lag),S.F,S.p,cam.position)}
 skyO.far.position.copy(cam.position);skyO.storm.position.y=125-cam.position.y;motes.position.set(cam.position.x-20,cam.position.y-20,cam.position.z-20);
 const f=mode==='title'?o2.set(14,8,-8):o2.copy(S.p);sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUN,75);
 R.render(scene,cam);if(stage.on)stageDraw();
 if(mode!=='title'){if(W.void)orb(dt);const m=Math.max(0,Math.round(W.void?at2/W.N*100:S.p.y)),n=S.drops.filter(Boolean).length,s=m+'|'+n+'|'+S.cp+(W.void?'|'+Math.max(m,Math.round(S.max)):'')+W.ch+S.done,c=mmss(S.clock);if(c!==clkT&&(clkN^=1))$('tm').textContent=clkT=c;if(s!==hudT){hudT=s;$('hi').textContent=W.void?'최고 '+Math.max(m,Math.round(S.max))+'%':'';$('m').firstChild.data=m;$('m').lastChild.textContent=W.void?'%':'m';$('dr').textContent=n+'/'+W.drops.length;$('rail').querySelectorAll('b').forEach((e,i)=>e.classList.toggle('on',i<W.lamps.length?i<=S.cp:S.done))}
  const rh=Math.min(100,S.max/W.top*100).toFixed(1)+'%',rb=T.MathUtils.clamp(S.p.y/W.top*100,0,100).toFixed(1)+'%';if(rh!==railH)$('rail').children[0].style.height=railH=rh;if(rb!==railB)$('rail').children[1].style.bottom=railB=rb}
 S.p.copy(seen);
 Snd.update(dt,{ch:mode==='title'?1:W.ch,rail:S.rail&&S.rh<=0?S.rv:0,wr:!!S.wr,tf:S.tf??1,mode,k:W.ch===3?.6:W.void?.35:Math.min(1,Math.max(0,S.p.y/W.top)),vy:S.v.y,sp:Math.hypot(S.v.x,S.v.z),air:!S.g&&!S.climb&&!S.wind,gust:!!S.wind||S.g?.name==='manta'&&S.g.u>0&&S.g.u<1,zone:S.cp,done:S.done})}
/* 느린 기기에서는 해상도 → 그림자 순서로 자동 절약 */
let shLow=false;function shadow(low){const n=low?1024:touch?1536:2048;shLow=low;if(sun.shadow.map?.width===n)return;const old=sun.shadow.map,d=new T.DepthTexture(n,n,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;
 sun.shadow.mapSize.setScalar(n);sun.shadow.map=new T.WebGLRenderTarget(n,n,{format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false,depthTexture:d});sun.shadow.camera.updateProjectionMatrix();U.tS.value=d;if(old){old.depthTexture?.dispose();old.dispose()}}
/* 1초마다 속도를 보고 해상도를 조금씩 맞춰요. 높음은 선명함을 지키는 선까지만 내려가요 */
let tN=0,tT=0,good=0,wait=8,prev=null,useless=0;const range=()=>qual==='high'?[Math.min(1,RMAX),RMAX]:[.58,RMAX],key=()=>qual==='high'?'autoH':'auto',keep=()=>save(key(),{r:ratio,s:shLow});
function quality(){tN=tT=good=useless=0;wait=8;prev=null;if(qual==='low'){ratio=Math.min(RMAX,.7);shadow(true)}else{const a=load(key(),null);ratio=a?Math.min(RMAX,a.r):qual==='high'?RMAX:touch?Math.min(RMAX,1.1):RMAX;shadow(!!a?.s)}size();$('qual').textContent='화질: '+{auto:'자동',high:'높음',low:'가볍게'}[qual]}
function tune1(raw){if(mode!=='play'||raw>.2||raw<=0||qual==='low')return;tN++;tT+=raw;if(tT<1)return;const f=tN/tT,[lo,hi]=range();tN=tT=0;
 if(prev){if(f<prev.f*1.05){if(++useless>=2){ratio=prev.r0;useless=-1e9;size();keep()}}else useless=0;prev=useless>0?{f:prev.f,r0:prev.r0}:null} // 해상도를 낮춰도 안 빨라지면(기기가 화면 속도를 제한할 때) 되돌리기
 if(f<50){good=0;if(useless<0)return;if(ratio>lo+.01){prev={f,r0:prev?.r0??ratio};ratio=Math.max(lo,ratio*Math.max(.82,Math.sqrt(f/58)));size();keep()}else if(!shLow&&f<42&&qual==='auto'){shadow(true);keep()}wait=Math.min(60,wait*2)}
 else if(f>57&&ratio<hi-.01){if(++good>=wait){good=0;ratio=Math.min(hi,ratio+.1);size();keep()}}else good=0}
/* 속도 표시: 지금 속도와 구역별 평균. 실제 기기에서 어디가 느린지 볼 때 써요 */
let fpsOn=load('fps',false),fN=0,fT=0,fW=0;const zoneT={};
function meter(raw){if(mode!=='play'||raw<=0||raw>.5)return;const z=zoneT[S.cp+(W.ch-1)*100]??={n:0,t:0,w:0};z.n++;z.t+=raw;z.w=Math.max(z.w,raw);fN++;fT+=raw;fW=Math.max(fW,raw);if(fT>=1){if(fpsOn)$('fps').textContent=`${Math.round(fN/fT)}fps  최저 ${Math.round(1/fW)}  해상도 ${Math.round(R.domElement.width)}×${Math.round(R.domElement.height)}  그림자 ${shLow?'가볍게':'높음'}`;fN=fT=fW=0}}
function fpsUI(){$('fps').hidden=!fpsOn||mode==='title'||mode==='end';$('fpsb').textContent='속도 표시: '+(fpsOn?'켬':'끔');const L=Object.entries(zoneT).filter(([,z])=>z.t>2);$('fpsz').hidden=!fpsOn||!L.length;$('fpsz').textContent='구역별 평균 속도: '+L.map(([i,z])=>[W1,W2,W3][i/100|0].lamps[i%100].name+' '+Math.round(z.n/z.t)).join(', ')}
$('fpsb').onclick=()=>{fpsOn=!fpsOn;save('fps',fpsOn);fpsUI()};
let run=true;function frame(now){const raw=(now-last)/1000||0;last=now;tune1(raw);meter(raw);if(run)tick(Math.min(.05,raw));requestAnimationFrame(frame)}

/* ── 불러오기 ── */
const TOTAL=3.4e6;let got=0;async function blobOf(u){const r=await fetch(u);if(!r.ok)throw Error(u);const rd=r.body.getReader(),ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;$('start').textContent='불러오는 중 '+Math.min(99,got/TOTAL*100|0)+'%'}return new Blob(ch,{type:/jpg$/.test(u)?'image/jpeg':'application/json'})}
const hot=window.claude?.hot;hot?.snapshot?.(()=>W?.ch===1&&(mode==='play'||mode==='pause')?{v:MAPV,hard:S.hard,cp:S.cp,p:S.p.toArray(),g:!!S.g,clock:S.clock,t:S.t,falls:S.falls,max:S.max,drops:S.drops,fl:S.fl,prac:!!S.prac}:{});
async function boot(d){ui();try{const[data]=await Promise.all([blobOf('data/props.json').then(async b=>JSON.parse(await b.text())),textures(blobOf)]);$('start').textContent='사막을 만드는 중';await new Promise(r=>setTimeout(r,30));buildScene(data);quality();tone(8);/* 하늘빛이 정해진 뒤에 그려야 게임 중에 쓰는 것과 똑같이 준비된다 */{const f=W1.bodies.find(b=>b.off);warm(scene,f?[f.on,f.off]:[],f?.mesh.geometry)}ready=true;startUI();S=newState(W,hard);ui();if(d?.clock>0){put(d);enter();mode='pause';ui()}requestAnimationFrame(frame)}catch(e){console.error(e);$('start').textContent='불러오지 못했어요. 새로고침해 주세요'}}
window.__g={get trail(){return trail},get shade(){return shade},get race(){return race},rival:(...a)=>{race=rival(...a);lineUp()},lineUp,stage,cam2,set zm(v){zm=zt=v;dist=v*5.4},hero:()=>hero,cam3:cam,get S(){return S},get W(){return W},get L3(){return L3},get yaw(){return yaw},K,tick,R,set run(v){run=v},cam:(y,p)=>{yaw=y;pitch=p;look=0},get mode(){return mode},put,enter,V};
hot?.ready?hot.ready(boot):boot(hot?.data);
