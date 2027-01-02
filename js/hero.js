/* 주인공: 실제 사람 비율의 사막 측량사. 몸은 코드로 빚고, 동작은 관절 각도로, 망토는 천 물리로 움직여요 */
import * as T from './three.bundle.js';
import {open} from './mine.js';import {worldMat} from './look.js';import {noise} from './world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),c0=new T.Color();
const BONES=[[0,.93,0,-1],[0,1.06,0,0],[0,1.2,0,1],[0,1.42,0,2],[0,1.5,0,3],[.182,1.365,0,2],[.205,1.09,0,5],[.213,.845,0,6],[-.182,1.365,0,2],[-.205,1.09,0,8],[-.213,.845,0,9],[.092,.9,0,0],[.096,.49,0,11],[.098,.085,0,12],[-.092,.9,0,0],[-.096,.49,0,14],[-.098,.085,0,15]];
const HIP=0,SP=1,CH=2,NK=3,HD=4,AL=5,FL=6,HL=7,AR=8,FR=9,HR=10,TL=11,SL=12,KL=13,TR=14,SR=15,KR=16;
const COL={coat:'#8d7350',under:'#4d4636',pants:'#5b4c38',boot:'#38261a',glove:'#4a3120',scarf:'#1f7f80',wrap:'#b9a27c',brass:'#b08544',hat:'#6b5237',band:'#1f7f80',belt:'#2f2015',glass:'#0c2a2e'};

const GEO={};const shape=k=>GEO[k]??=build(k);
/* 파일로 받은 캐릭터: 기본 캐릭터와 이 기기에 넣어 둔 내 캐릭터 */
const MY={};export async function setMine(id,d){if(d)MY[id]=await open(d);else if(MY[id]){MY[id].g.dispose();MY[id].t.dispose();delete MY[id]}}
function build(){const P=[],C=[],M=[],SI=[],SW=[],I=[];
 const push=(x,y,z,col,mat,ao,b,w)=>{P.push(x,y,z);c0.set(col);C.push(c0.r,c0.g,c0.b);M.push(mat,ao);SI.push(b[0],b[1]??b[0],0,0);SW.push(1-w,w,0,0);return P.length/3-1};
 // 단면을 이어 붙여 몸을 만드는 도구
 const loft=(R,{seg=18,f=0,fs=9,n=2,axis='y'}={})=>{const st=P.length/3,k0=I.length;R.forEach((r,j)=>{for(let i=0;i<seg;i++){const a=i/seg*6.283185,ca=Math.cos(a),sa=Math.sin(a),e=2/(r.n??n),sx=Math.sign(ca)*Math.abs(ca)**e,sz=Math.sign(sa)*Math.abs(sa)**e,w=1+(r.f??f)*(noise(ca*1.7+j*.13+3,sa*1.7+7,(r.c[1]+r.c[0])*fs)-.5)*2;
   const x=r.c[0]+sx*r.rx*w,u=sz*r.rz*w;axis==='y'?push(x,r.c[1],r.c[2]+u,r.col,r.mat??4,r.ao??1,r.b,r.w??0):push(x,r.c[1]+u,r.c[2],r.col,r.mat??4,r.ao??1,r.b,r.w??0)}});
  for(let j=0;j<R.length-1;j++)for(let i=0;i<seg;i++){const a=st+j*seg+i,b=st+j*seg+(i+1)%seg,c=a+seg,d=b+seg;I.push(a,c,b,b,c,d)}
  // 바깥을 보도록 뒤집기
  let s=0;const v=V(),p=[V(),V(),V()];for(let k=k0;k<I.length;k+=9){for(let q=0;q<3;q++)p[q].fromArray(P,I[k+q]*3);v.copy(p[1]).sub(p[0]).cross(p[2].clone().sub(p[0]));const j=((I[k]-st)/seg)|0,c=R[Math.min(j,R.length-1)].c;s+=v.dot(p[0].clone().sub(V(...c)))}if(s<0)for(let k=k0;k<I.length;k+=3){const t=I[k];I[k]=I[k+1];I[k+1]=t}};
 const geo=(g,col,mat,b,ao=1)=>{if(g.index)g=g.toNonIndexed();const p=g.attributes.position;for(let i=0;i<p.count;i++)I.push(push(p.getX(i),p.getY(i),p.getZ(i),col,mat,ao,[b],0))};
 const r=(c,rx,rz,col,b,w=0,o={})=>({c,rx,rz,col,b,w,...o});
 {
 // 몸통: 무릎 위까지 오는 측량사 코트
 const K=COL.coat;loft([r([0,.70,-.01],.182,.15,K,[HIP],0,{ao:.55}),r([0,.72,-.01],.186,.153,K,[HIP]),r([0,.80,-.005],.178,.14,K,[HIP]),r([0,.88,0],.170,.128,K,[HIP]),r([0,.96,0],.156,.114,K,[HIP,SP],.3),r([0,1.03,0],.146,.103,K,[HIP,SP],.7,{ao:.8}),r([0,1.1,.002],.152,.107,K,[SP,CH],.3),r([0,1.18,.004],.166,.116,K,[SP,CH],.7),r([0,1.26,.004],.180,.122,K,[CH]),r([0,1.33,0],.187,.117,K,[CH]),r([0,1.385,-.004],.158,.098,K,[CH]),r([0,1.425,-.004],.088,.076,K,[CH,NK],.4,{ao:.7}),r([0,1.46,0],.06,.062,COL.under,[NK])],{seg:26,f:.055,fs:7,n:2.25});
 // 다리와 장화
 for(const[s,t,h,k]of[[1,TL,SL,KL],[-1,TR,SR,KR]]){const p=COL.pants,b=COL.boot,x=v=>v*s;
  loft([r([x(.084),.95,0],.09,.1,p,[HIP,t],.4,{ao:.5}),r([x(.09),.86,0],.1,.108,p,[t],0,{ao:.7}),r([x(.092),.74,.004],.09,.1,p,[t]),r([x(.094),.62,.006],.078,.086,p,[t]),r([x(.095),.55,.006],.072,.079,p,[t,h],.25),r([x(.096),.49,.006],.07,.077,p,[t,h],.5),r([x(.096),.43,.002],.071,.078,p,[t,h],.8),r([x(.097),.37,-.004],.074,.082,p,[h]),r([x(.097),.31,-.006],.066,.074,p,[h],0,{ao:.6})],{seg:14,f:.10,fs:13});
  loft([r([x(.097),.36,-.006],.076,.084,b,[h],0,{mat:1}),r([x(.097),.345,-.006],.079,.087,b,[h],0,{mat:1}),r([x(.097),.31,-.007],.072,.08,b,[h],0,{mat:1}),r([x(.097),.22,-.008],.06,.068,b,[h],0,{mat:1}),r([x(.098),.14,-.006],.05,.057,b,[h,k],.3,{mat:1}),r([x(.098),.09,-.004],.05,.056,b,[h,k],.8,{mat:1}),r([x(.098),.05,-.004],.05,.054,b,[k],0,{mat:1})],{seg:14,f:.05,fs:20});
  loft([r([x(.098),.045,-.072],.022,.03,b,[k],0,{mat:1}),r([x(.098),.05,-.05],.042,.05,b,[k],0,{mat:1}),r([x(.099),.058,.0],.047,.06,b,[k],0,{mat:1}),r([x(.1),.047,.06],.049,.047,b,[k],0,{mat:1}),r([x(.101),.036,.12],.047,.036,b,[k],0,{mat:1}),r([x(.1),.03,.165],.032,.028,b,[k],0,{mat:1}),r([x(.1),.028,.183],.008,.01,b,[k],0,{mat:1})],{seg:14,axis:'z',n:2.4})}
 // 팔과 장갑
 for(const[s,a,f,h]of[[1,AL,FL,HL],[-1,AR,FR,HR]]){const x=v=>v*s,g=COL.glove;
  loft([r([x(.145),1.402,-.004],.03,.05,K,[CH,a],.2),r([x(.168),1.385,-.004],.058,.066,K,[CH,a],.5),r([x(.184),1.34,-.002],.063,.068,K,[a]),r([x(.19),1.27,0],.057,.061,K,[a]),r([x(.196),1.18,0],.051,.055,K,[a]),r([x(.201),1.12,.002],.049,.053,K,[a,f],.25),r([x(.204),1.085,.002],.049,.053,K,[a,f],.5),r([x(.206),1.04,.002],.049,.052,K,[a,f],.8),r([x(.209),.98,.002],.047,.05,K,[f]),r([x(.211),.925,.002],.044,.046,K,[f],0,{ao:.6})],{seg:13,f:.09,fs:14});
  loft([r([x(.21),.955,.002],.051,.055,g,[f],0,{mat:1}),r([x(.21),.94,.002],.053,.057,g,[f],0,{mat:1}),r([x(.212),.88,.002],.038,.042,g,[f],0,{mat:1}),r([x(.213),.845,.003],.030,.036,g,[f,h],.6,{mat:1}),r([x(.213),.80,.006],.026,.044,g,[h],0,{mat:1}),r([x(.21),.755,.01],.025,.043,g,[h],0,{mat:1}),r([x(.203),.715,.014],.022,.037,g,[h],0,{mat:1}),r([x(.194),.685,.016],.012,.022,g,[h],0,{mat:1})],{seg:12});
  loft([r([x(.208),.825,.036],.013,.014,g,[h],0,{mat:1}),r([x(.204),.795,.054],.013,.014,g,[h],0,{mat:1}),r([x(.2),.762,.064],.011,.012,g,[h],0,{mat:1}),r([x(.197),.742,.066],.005,.006,g,[h],0,{mat:1})],{seg:8})}
 // 머리: 바람막이 천을 감고 유리 고글
 loft([r([0,1.45,.0],.058,.064,COL.wrap,[NK,HD],.5,{ao:.5}),r([0,1.5,.012],.071,.085,COL.wrap,[HD]),r([0,1.545,.012],.079,.098,COL.wrap,[HD]),r([0,1.6,.004],.083,.1,COL.wrap,[HD]),r([0,1.65,0],.078,.093,COL.wrap,[HD]),r([0,1.69,0],.055,.066,COL.wrap,[HD]),r([0,1.71,0],.01,.012,COL.wrap,[HD])],{seg:18,f:.05,fs:26});
 for(const s of[1,-1]){geo(new T.CylinderGeometry(.031,.034,.03,16).rotateX(Math.PI/2).rotateY(s*.28).translate(s*.037,1.578,.1),COL.brass,3,HD);geo(new T.SphereGeometry(.027,14,8).scale(1,1,.4).rotateY(s*.28).translate(s*.041,1.578,.114),COL.glass,3,HD)}
 geo(new T.TorusGeometry(.09,.008,6,24).scale(.96,1.13,1).rotateX(Math.PI/2).translate(0,1.578,.004),COL.belt,1,HD);
 // 목도리
 loft([r([0,1.385,.012],.092,.088,COL.scarf,[CH,NK],.3,{ao:.6}),r([0,1.405,.012],.122,.114,COL.scarf,[CH,NK],.3),r([0,1.44,.014],.128,.12,COL.scarf,[CH,NK],.5),r([0,1.475,.016],.112,.108,COL.scarf,[NK]),r([0,1.505,.014],.09,.096,COL.scarf,[NK,HD],.6),r([0,1.51,.01],.07,.08,COL.scarf,[NK,HD],.6,{ao:.4})],{seg:22,f:.16,fs:24});
 // 챙 넓은 모자
 {const pf=[[.001,1.805],[.05,1.803],[.082,1.785],[.096,1.745],[.1,1.7],[.102,1.682],[.13,1.671],[.19,1.664],[.25,1.657],[.292,1.645],[.300,1.638],[.292,1.634],[.24,1.645],[.17,1.654],[.1,1.664],[.06,1.668]],sg=40,st=P.length/3;pf.forEach(([q,y],j)=>{for(let i=0;i<sg;i++){const a=i/sg*6.283185,br=Math.max(0,q-.1)/.2,w=1+.07*br*(noise(Math.cos(a)*1.4+5,Math.sin(a)*1.4)-.5)*2,yy=y+br*br*(Math.cos(2*a)*.022-.012+(noise(Math.cos(a)*2,Math.sin(a)*2+4)-.5)*.03);const band=y>1.682&&y<1.72;push(Math.cos(a)*q*w,yy-(q<.06&&y>1.79?.018*(1-q/.06):0),Math.sin(a)*q*w*1.03,band?COL.band:COL.hat,4,j>10?.55:1,[HD],0)}});for(let j=0;j<pf.length-1;j++)for(let i=0;i<sg;i++){const a=st+j*sg+i,b=st+j*sg+(i+1)%sg,c=a+sg,d=b+sg;I.push(a,b,c,b,d,c)}}
 // 허리띠, 주머니, 황동 망원경
 loft([r([0,.975,0],.156,.115,COL.belt,[HIP,SP],.4,{mat:1,ao:.7}),r([0,.98,0],.165,.123,COL.belt,[HIP,SP],.4,{mat:1}),r([0,1.02,0],.160,.118,COL.belt,[HIP,SP],.5,{mat:1}),r([0,1.024,0],.15,.108,COL.belt,[HIP,SP],.5,{mat:1,ao:.7})],{seg:24,n:2.25});
 geo(new T.BoxGeometry(.055,.045,.016).translate(0,1,.124),COL.brass,3,HIP);for(const[x,z,a]of[[-.12,.1,-.6],[.11,.105,.6]])geo(new T.BoxGeometry(.075,.085,.045,2,2,2).rotateY(a).translate(x,.955,z),COL.belt,1,HIP);
 for(const[rr,l,y,c,m]of[[.024,.2,.0,COL.belt,1],[.029,.03,.1,COL.brass,3],[.029,.03,-.1,COL.brass,3],[.02,.1,.15,COL.brass,3]])geo(new T.CylinderGeometry(rr,rr,l,14).translate(0,y,0).rotateX(.35).rotateZ(-.18).translate(-.205,.9,-.02),c,m,HIP);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aM',new T.Float32BufferAttribute(M,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));g.setIndex(I);g.computeVertexNormals();return g}

const CX=17,CY=17; // 망토 천의 점 개수
const h1=1/60,ca=V(),BALL=[[CH,.05,.03,-.0,.158],[CH,-.05,.03,-.0,.158],[CH,.06,.12,-.01,.148],[CH,-.06,.12,-.01,.148],[SP,.03,-.01,0,.145],[SP,-.03,-.01,0,.145],[HIP,.05,-.03,-.01,.165],[HIP,-.05,-.03,-.01,.165],[HIP,.05,-.13,-.02,.17],[HIP,-.05,-.13,-.02,.17],[HIP,.04,-.22,-.02,.172],[HIP,-.04,-.22,-.02,.172],[TL,0,-.17,0,.112],[TR,0,-.17,0,.112],[SL,0,0,0,.092],[SR,0,0,0,.092],[SL,0,-.2,-.01,.088],[SR,0,-.2,-.01,.088],[AL,.0,-.08,0,.075],[AR,0,-.08,0,.075],[HD,0,.07,-.01,.19],[HD,0,.17,-.02,.25]]; // 망토가 몸을 뚫지 않게 막는 공들: 뼈, 자리, 크기
const SIU={up:.36,air:.78,h:.74}; // 완주 세레머니: 앉았다 뛰기까지, 공중에 있는 시간(초), 뛰는 높이(m)
/* 망토 계산에서 가장 많이 도는 부분. 작은 함수로 떼어 두어야 브라우저가 빠르게 바꿔 준다.
   pull: 이웃한 점 사이 길이 지키기, push: 몸과 바닥 밖으로 밀어내기, face: 면의 방향(three.js 의 computeVertexNormals 와 같은 계산) */
function pull(P,I,L,s){for(let l=0,e=0;l<I.length;l+=2,e+=4){const A=I[l],C=I[l+1],dx=P[C]-P[A],dy=P[C+1]-P[A+1],dz=P[C+2]-P[A+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,R=L[e]*s,w=L[e+1];if(w<.5&&d<R&&w>.3)continue;const f=(d-R)/d*w,wa=L[e+2],wb=L[e+3];P[A]+=dx*f*wa;P[A+1]+=dy*f*wa;P[A+2]+=dz*f*wa;P[C]-=dx*f*wb;P[C+1]-=dy*f*wb;P[C+2]-=dz*f*wb}}
function push(P,B,gy){for(let i=CX*3;i<P.length;i+=3){for(let b=0;b<B.length;b+=4){const dx=P[i]-B[b],dy=P[i+1]-B[b+1],dz=P[i+2]-B[b+2],d2=dx*dx+dy*dy+dz*dz,r=B[b+3];if(d2<r*r){const d=Math.sqrt(d2)||1e-5,f=r/d;P[i]=B[b]+dx*f;P[i+1]=B[b+1]+dy*f;P[i+2]=B[b+2]+dz*f}}if(P[i+1]<gy)P[i+1]=gy}}
function face(P,N,X){N.fill(0);for(let t=0;t<X.length;t+=3){const A=X[t]*3,b=X[t+1]*3,C=X[t+2]*3,cx=P[C]-P[b],cy=P[C+1]-P[b+1],cz=P[C+2]-P[b+2],ax=P[A]-P[b],ay=P[A+1]-P[b+1],az=P[A+2]-P[b+2],nx=cy*az-cz*ay,ny=cz*ax-cx*az,nz=cx*ay-cy*ax;N[A]+=nx;N[A+1]+=ny;N[A+2]+=nz;N[b]+=nx;N[b+1]+=ny;N[b+2]+=nz;N[C]+=nx;N[C+1]+=ny;N[C+2]+=nz}
 for(let i=0;i<N.length;i+=3){const q=1/(Math.sqrt(N[i]*N[i]+N[i+1]*N[i+1]+N[i+2]*N[i+2])||1);N[i]*=q;N[i+1]*=q;N[i+2]*=q}}
export class Hero{
 constructor(scene){this.g=new T.Group();scene.add(this.g);const bs=BONES.map((b,i)=>{const o=new T.Bone(),p=b[3]<0?[0,0,0]:BONES[b[3]];o.position.set(b[0]-p[0],b[1]-p[1],b[2]-p[2]);return o});BONES.forEach((b,i)=>b[3]>=0&&bs[b[3]].add(bs[i]));this.b=bs;
  this.k=0;const skin=mat=>{/* 맨살·머리카락(5번 재질): 천 무늬 없이 매끈하게 */const ob=mat.onBeforeCompile;mat.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('else if(ly>3.5){','else if(ly>4.5){float po=texture2D(tN,vO.xy*7.+vO.z*5.).r;col*=.92+.20*po;rg=vMat>6.2?.36:ly>5.5?.70:vMat>5.2?.88:.50+.20*po;dN*=.12;if(vMat>6.2)mt=.55;}\nelse if(ly>3.5){').replace('col*=.8+.42*nz.r;','col*=ly>4.5?1.:.8+.42*nz.r;').replace('col=mix(col,vec3(.60,.385,.205)','if(ly>4.5||kd>.5)sandy=0.;col=mix(col,vec3(.60,.385,.205)')};const ob2=mat.onBeforeCompile;mat.userData.kd={value:0};mat.onBeforeCompile=s=>{ob2(s);s.uniforms.kd=mat.userData.kd;s.fragmentShader='uniform float kd;\n'+s.fragmentShader};mat.customProgramCacheKey=()=>'hero'+!!mat.map;return mat};this.skin=()=>skin(worldMat({cloth:3.2,sand:.25,bump:.8,side:T.DoubleSide}));this.hb=.93;this.mat=skin(worldMat({cloth:3.2,sand:.25,bump:.8}));this.m=new T.SkinnedMesh(shape(0),this.mat);this.m.add(bs[0]);this.m.bind(new T.Skeleton(bs));this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;this.sc=.96;this.g.scale.setScalar(this.sc);this.g.add(this.m);
  this.cur=BONES.map(()=>[0,0,0]);this.hy=0;this.hz=0;this.rx=0;this.ph=0;this.t=0;this.down=0;this.land=0;this.roll=0;this.lf=0;this.steps=0;
  // 망토
  const n=CX*CY,P=new Float32Array(n*3),C=new Float32Array(n*3),M=new Float32Array(n*2),I=[];this.cp=P;this.cq=new Float32Array(n*3);
  const a=new T.Color('#1b4f52'),b=new T.Color('#7d6a4a'),k=new T.Color();for(let j=0;j<CY;j++)for(let i=0;i<CX;i++){const t=j/(CY-1),o=(j*CX+i);k.copy(a).lerp(b,Math.pow(t,3.2)*.75*(.6+.8*noise(i*.6,j*.4)));if(j<1)k.multiplyScalar(.7);C.set([k.r,k.g,k.b],o*3);M.set([4,j<2?.75:1],o*2)}
  for(let j=0;j<CY-1;j++)for(let i=0;i<CX-1;i++){const o=j*CX+i;I.push(o,o+1,o+CX,o+1,o+CX+1,o+CX)}
  const g=this.cg=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('aM',new T.BufferAttribute(M,2));g.setIndex(I);
  this.capeMat=worldMat({cloth:1.6,sand:.12,side:T.DoubleSide,bump:.55});// 천이 움직여도 무늬가 고정되도록 원래 위치를 따로 저장
  const rest=new Float32Array(n*3);for(let j=0;j<CY;j++)for(let i=0;i<CX;i++)rest.set([i*.055,-j*.066,0],(j*CX+i)*3);g.setAttribute('rest',new T.BufferAttribute(rest,3));const ob=this.capeMat.onBeforeCompile;this.capeMat.onBeforeCompile=s=>{ob(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rest;').replace('vO=position*length(modelMatrix[0].xyz);vON=normal;','vO=rest;vON=vec3(0.,0.,1.);').replace('#include <project_vertex>','transformed+=normal*.014;\n#include <project_vertex>');s.fragmentShader=s.fragmentShader.replace('{vec3 d=normalMatrix*dN/max(length(normalMatrix[0]),1e-5);','{vec3 d=(cross(normal,vec3(0.,1.,0.))*dN.x+vec3(0.,1.,0.)*dN.y);')};this.capeMat.customProgramCacheKey=()=>'cape';
  this.c=new T.Mesh(g,this.capeMat);this.c.frustumCulled=false;this.c.castShadow=this.c.receiveShadow=true;scene.add(this.c);const lk=[],L=(p,q,d,s=1)=>lk.push([p,q,d,s]);
  for(let j=0;j<CY;j++){const w=(.037+.034*j/(CY-1));for(let i=0;i<CX;i++){const o=j*CX+i;if(i<CX-1)L(o,o+1,w);if(j<CY-1)L(o,o+CX,.0655);if(i<CX-1&&j<CY-1){L(o,o+CX+1,Math.hypot(w,.0655),.4);L(o+1,o+CX,Math.hypot(w,.0655),.4)}if(j<CY-2)L(o,o+2*CX,.131,.25);if(i<CX-2)L(o,o+2,w*2,.2)}}
  /* 매 장면 새 물건을 만들면 브라우저가 자주 청소하느라 멈칫한다. 숫자만 담는 긴 칸에 미리 펴 둔다 */this.li=new Uint16Array(lk.flatMap(l=>[l[0]*3,l[1]*3]));this.ll=new Float64Array(lk.flatMap(l=>[l[2],l[3],l[0]<CX?0:l[1]<CX?1:.5,l[1]<CX?0:l[0]<CX?1:.5]));this.bl=new Float64Array(BALL.length*4);this.an=new Float64Array(CX*3);this.ix=new Uint16Array(I);this.ca=h1;
  this.anch=Array.from({length:CX},(_,i)=>{const t=(i/(CX-1)*2-1)*2.0;return V(Math.sin(t)*.196,1.405-Math.abs(Math.sin(t))*.022-1.2,-Math.cos(t)*.128-.004)});this.cacc=0;
  // 허리에 매단 유리 등불
  const l=this.l=new T.Group();const br=worldMat({sand:0,bump:.6}),add=(ge,col,mat)=>{ge=ge.index?ge.toNonIndexed():ge;const nn=ge.attributes.position.count,cc=new Float32Array(nn*3),mm=new Float32Array(nn*2);c0.set(col);for(let i=0;i<nn;i++){cc.set([c0.r,c0.g,c0.b],i*3);mm.set([3,1],i*2)}ge.setAttribute('color',new T.BufferAttribute(cc,3));ge.setAttribute('aM',new T.BufferAttribute(mm,2));ge.computeVertexNormals();const q=new T.Mesh(ge,br);q.castShadow=true;l.add(q)};
  const B=COL.brass;add(new T.CylinderGeometry(.045,.05,.022,12).translate(0,-.255,0),B);add(new T.CylinderGeometry(.02,.05,.035,12).translate(0,-.118,0),B);add(new T.TorusGeometry(.018,.004,6,14).translate(0,-.085,0),B);for(let i=0;i<4;i++)add(new T.CylinderGeometry(.0035,.0035,.12,5).translate(Math.cos(i*1.571+.78)*.042,-.19,Math.sin(i*1.571+.78)*.042),B);add(new T.CylinderGeometry(.003,.003,.07,5).translate(0,-.035,0),B);
  this.fl=new T.Mesh(new T.SphereGeometry(.02,10,8).scale(1,1.7,1).translate(0,-.2,0),new T.MeshBasicMaterial({color:'#ffd79a',fog:false,toneMapped:false}));l.add(this.fl);const gl=new T.Mesh(new T.CylinderGeometry(.037,.037,.115,14,1,true).translate(0,-.19,0),new T.MeshStandardMaterial({color:'#ffcf8a',emissive:'#ff9a3c',emissiveIntensity:.55,transparent:true,opacity:.35,roughness:.1,fog:false}));l.add(gl);
  l.position.set(.2,.05,.03);bs[HIP].add(l);this.pl=new T.PointLight('#ffb468',2,9,1.8);this.pl.position.set(0,-.2,.08);l.add(this.pl);this.sw=V();this.sv=V();this.pv=V()}
 /* 캐릭터 바꾸기: 0 여행자, 1 아이쇼스피드, 101부터 기본 캐릭터(cast.js), 2~100 내 캐릭터. 겉모습만 다르고 움직임과 판정은 같다 */
 set(k){const my=k?MY[k]:null;if(k&&!my)k=0;const gg=my?my.g:shape(k);if(this.m.geometry===gg)return;this.k=k;this.tex=my?my.t:null;this.m.geometry=gg;const B=my?my.B:BONES,I=this.m.skeleton.boneInverses;BONES.forEach((b,i)=>{const p=b[3]<0?[0,0,0]:B[b[3]],q=B[i];this.b[i].position.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);I[i].makeTranslation(-q[0],-q[1],-q[2])});this.hb=B[HIP][1];
  if(!this.plain){if(my){if(!this.mat2)this.mat2=this.skin();this.mat2.map=my.t;this.mat2.needsUpdate=true}this.m.material=my?this.mat2:this.mat;this.mat.userData.kd.value=k}this.sc=k?1.011:.96;this.g.scale.setScalar(this.sc);for(const o of this.l.children)if(!o.isLight)o.visible=!k;this.c.visible=!k;this.need=true}
 fall(d){this.down=1.25}
 hit(v){this.land=Math.min(1,v/9)}
 reset(p){this.need=true;this.down=0;this.land=0;this.siu=null;this.out=0}
 update(dt,S,o={}){dt=Math.min(dt,.05);this.t+=dt;if(!S.done&&this.siu!=null){this.siu=null;this.out=.5}/* 세레머니를 마치고 평소 자세로 돌아가는 동안에도 발을 땅에 붙여 둔다 */const t=this.t,sp=Math.hypot(S.v.x,S.v.z),q=BONES.map(()=>[0,0,0]);let hy=0,hz=0,rx=0,rate=14;const run=Math.min(1,sp/5.4),air=!S.g&&!S.climb&&S.air>.07&&!o.calm,wn=S.wr?.w?.n,side=S.wr?S.wr.s||-Math.sign(wn.x*Math.cos(S.face)-wn.z*Math.sin(S.face)):0;/* 벽이 왼쪽이면 1 */
  this.down=Math.max(0,this.down-dt);this.land=Math.max(0,this.land-dt*3.4);
  if(this.down>0){const k=this.down>.55?1:this.down/.55,e=k*k*(3-2*k);rx=1.45*e;hy=-.78*e;hz=0;q[TL][0]=-.5*(1-e);q[SL][0]=1.5*(1-e)+.15*e;q[TR][0]=-1.35*(1-e)+.1*e;q[SR][0]=1.6*(1-e);q[AL]=[-2.3*e-.5*(1-e),0,.5*e];q[AR]=[-2.0*e-.5*(1-e),0,-.5*e];q[FL][0]=-.9;q[FR][0]=-.9;q[NK][0]=-.35*e;q[SP][0]=.3*(1-e);rate=this.down>1?22:12}
  else if(S.done)rate=this.siuuu(dt,S,o,q);
  else if(S.climb){const c=Math.min(1,S.climb.t),u=1-c;q[AL]=[-2.7*u-.4*c,0,.2];q[AR]=[-2.55*u-.6*c,0,-.2];q[FL][0]=-.35-1.1*c;q[FR][0]=-.5-1.*c;q[TL][0]=-1.5*Math.sin(c*3.1);q[SL][0]=1.9*Math.sin(c*3.1);q[TR][0]=-.35-.5*c;q[SR][0]=.9;q[SP][0]=.35*c;q[NK][0]=-.4*u;rate=20}
  else if(S.rail&&!air){/* 레일 타기: 옆으로 비스듬히 서서 무릎을 굽히고 두 팔로 중심을 잡는다 */const w=Math.sin(t*5.3)*.10+Math.sin(t*3.1)*.06;q[HIP][1]=.62;q[TL]=[-.80,0,.06];q[SL][0]=.86;q[TR]=[.46,0,-.06];q[SR][0]=.30;q[KL][0]=-.05;q[KR][0]=-.35;q[SP]=[.20,-.16,0];q[CH]=[.10,-.20,w*.5];q[NK]=[-.06,-.14,0];q[HD]=[-.12,-.14,0];q[AL]=[-.30,0,1.18+w];q[AR]=[.18,0,-1.28+w];q[FL][0]=-.45;q[FR][0]=-.55;hy=-.125;rate=13}
  else if(S.wind){const w=Math.sin(t*2.6);q[AL]=[-.35+w*.10,0,1.25+w*.08];q[AR]=[-.35-w*.10,0,-1.25-w*.08];q[FL][0]=q[FR][0]=-.35;q[TL]=[-.30+w*.08,0,.16];q[SL][0]=.75;q[TR]=[.05-w*.08,0,-.14];q[SR][0]=.95;q[CH][0]=-.12;q[HD][0]=-.22;q[KL][0]=q[KR][0]=.5;rate=6}
  else if(air){const up=Math.max(-1,Math.min(1,S.v.y/7)),w=Math.sin(t*11);if(up>-.25){const u=up*.5+.5;q[TL]=[-1.25*u-.2,0,0];q[SL][0]=1.35*u+.4;q[TR]=[.30-.2*(1-u),0,0];q[SR][0]=.55;q[AL]=[-1.15*u,0,.45];q[AR]=[.75*u-.3,0,-.5];q[FL][0]=q[FR][0]=-.85;q[SP][0]=.12;q[KL][0]=.35;q[KR][0]=.5}
   else{const f=Math.min(1,(-S.v.y-1.7)/9);q[TL]=[-.55+w*.16*f,0,.08];q[SL][0]=.85;q[TR]=[-.12-w*.16*f,0,-.08];q[SR][0]=.6;q[AL]=[-.4+w*.5*f,0,.95+.5*f];q[AR]=[-.4-w*.5*f,0,-.95-.5*f];q[FL][0]=q[FR][0]=-.55;q[SP][0]=.15+.15*f;q[NK][0]=.25;q[KL][0]=q[KR][0]=.4}rate=13}
  else if(sp>.3){const L=1.25+run*1.15;this.ph+=sp*dt*6.283185/L;const p=this.ph,A=.42+.42*run,kn=.75+.75*run;rate=30;for(const[th,sh,ft,ar,fa,d,s]of[[TL,SL,KL,AR,FR,0,1],[TR,SR,KR,AL,FL,Math.PI,-1]]){const a=p+d,sw=Math.max(0,Math.cos(a+.45));q[th][0]=-(Math.sin(a)*A+.10+.14*run);q[sh][0]=.10+.12*run+kn*Math.pow(sw,1.35);q[ft][0]=-.12*Math.sin(a)+.30*Math.max(0,-Math.sin(a+.5))*run;q[ar][0]=-(Math.sin(a)*(.32+.48*run))+.12*run;q[ar][2]=-s*(.10+.08*run);q[fa][0]=-(.28+1.05*run)-.18*Math.sin(a)}
   q[HIP][1]=Math.sin(p)*.10*run;q[SP][1]=-Math.sin(p)*.12*run;q[CH][1]=-Math.sin(p)*.12*run;q[SP][0]=.05+.12*run;q[CH][0]=.05*run;q[NK][0]=-.10*run;hy=-.015-.035*run+Math.abs(Math.cos(p))*.055*run;const st=Math.floor(p/Math.PI);if(st!==this.steps){this.steps=st;o.step?.(run)}
   if(side){/* 벽 달리기: 벽 쪽 손으로 벽을 짚고 바깥 팔은 벌린다 */const L=side>0;q[L?AL:AR]=[-.75-.10*Math.sin(p),0,side*.95];q[L?FL:FR][0]=-.35;q[L?AR:AL][2]-=side*.75}}
  else{const b=Math.sin(t*1.7);q[CH][0]=.02+b*.018;q[SP][0]=.02;q[AL]=[.05+b*.02,0,.10];q[AR]=[.02-b*.02,0,-.11];q[FL][0]=-.22;q[FR][0]=-.28;q[TL]=[-.05,0,.045];q[SL][0]=.09;q[TR]=[.05,0,-.05];q[SR][0]=.05;q[HD][1]=Math.sin(t*.33)*.45*Math.max(0,Math.sin(t*.19));hy=-.006+b*.003;rate=8}
  if(this.land>0&&!air&&this.down<=0){const e=this.land*this.land*(3-2*this.land)*(1-run*.55);hy-=.26*e;q[TL][0]-=.95*e;q[TR][0]-=.8*e;q[SL][0]+=1.65*e;q[SR][0]+=1.5*e;q[KL][0]-=.55*e;q[KR][0]-=.55*e;q[SP][0]+=.42*e;q[NK][0]-=.25*e;q[AL][2]+=.35*e;q[AR][2]-=.35*e}
  /* 벽을 달릴 때 몸을 벽 바깥으로 눕힌다 */this.lean=(this.lean||0)+(side*.40-(this.lean||0))*Math.min(1,dt*11);const k=1-Math.exp(-dt*rate);this.cur.forEach((c,i)=>{for(let j=0;j<3;j++)c[j]+=(q[i][j]-c[j])*k;this.b[i].rotation.set(c[0],c[1],c[2])});this.hy+=(hy-this.hy)*k;this.rx+=(rx-this.rx)*k;this.b[HIP].position.y=this.hb+this.hy;this.b[HIP].rotation.x+=this.rx;
  let tr=S.face-this.lf;tr=Math.atan2(Math.sin(tr),Math.cos(tr));this.lf=S.face;this.roll+=(T.MathUtils.clamp(-tr/Math.max(dt,.004)*.035*run,-.22,.22)-this.roll)*Math.min(1,dt*7);
  this.rot=o.rot||0;const face=(this.siu==null?S.face:this.sf)+this.rot;this.g.position.copy(S.p);this.g.rotation.set(0,face,Math.abs(this.lean)>.002?this.lean:0);if(side){const n=.17*side;this.g.position.x+=Math.cos(face)*n;this.g.position.z-=Math.sin(face)*n}this.b[HIP].rotation.z+=this.roll;this.g.updateMatrixWorld(true);if(this.siu!=null)this.plant(dt,S);else if(this.out>0){this.out-=dt;this.flat=false;this.jy=0;this.sf=S.face;this.plant(dt,S)}
  // 등불 흔들림
  const lv=this.l.getWorldPosition(V()),ac=lv.clone().sub(this.pv).divideScalar(Math.max(dt,.004));this.pv.copy(lv);if(ac.length()>40)ac.set(0,0,0);ac.applyAxisAngle(V(0,1,0),-face);this.sv.x+=((-ac.z*.10-this.sw.x)*60-this.sv.x*5)*dt;this.sv.z+=((ac.x*.10-this.sw.z)*60-this.sv.z*5)*dt;this.sw.x=T.MathUtils.clamp(this.sw.x+this.sv.x*dt,-1,1);this.sw.z=T.MathUtils.clamp(this.sw.z+this.sv.z*dt,-1,1);this.l.rotation.set(-this.b[HIP].rotation.x-this.sw.x,0,-this.b[HIP].rotation.z-this.sw.z);
  const fk=.86+.1*Math.sin(t*13)+.06*Math.sin(t*29);this.pl.intensity=(1.1+(o.night||0)*4.5)*fk;this.fl.scale.setScalar(.9+fk*.12);
  if(!this.k)this.cloth(dt,S,o)}
 cloth(dt,S,o){const P=this.cp,Q=this.cq,M=this.b[CH].matrixWorld,s=this.sc,n=CX*CY,a=ca;
  if(this.need||!this.init){this.init=true;this.need=false;for(let j=0;j<CY;j++)for(let i=0;i<CX;i++){a.copy(this.anch[i]);a.x*=1+j*.035;a.z*=1+j*.045;a.y-=j*.063;a.applyMatrix4(M);const k=(j*CX+i)*3;P[k]=Q[k]=a.x;P[k+1]=Q[k+1]=a.y;P[k+2]=Q[k+2]=a.z}}
  const B=this.bl,nb=B.length,an=this.an,I=this.li,L=this.ll;
  for(let i=0;i<nb;i+=4){const b=BALL[i>>2];a.set(b[1],b[2],b[3]).applyMatrix4(this.b[b[0]].matrixWorld);B[i]=a.x;B[i+1]=a.y;B[i+2]=a.z;B[i+3]=b[4]*s}
  for(let i=0;i<CX;i++){a.copy(this.anch[i]).applyMatrix4(M);an[i*3]=a.x;an[i*3+1]=a.y;an[i*3+2]=a.z}
  const h=h1,gy=(o.floor??-1e3)+.02,wy=S.wind?8:.25,wk=S.wind?2.7:1.35;
  /* 한 장면에 몇 번 계산할지: 60번 화면에서 0번, 1번, 2번이 섞이지 않고 늘 한 번씩 */
  this.cacc=Math.min(this.cacc+dt,.05);this.ca+=(dt-this.ca)*.1;const m=Math.round(this.ca/h);let go=Math.abs(this.cacc-m*h)<.75*h?m:Math.max(0,Math.round(this.cacc/h));
  for(;go>0;go--){this.cacc-=h;const gu=.6+.8*noise(this.t*.9,3)+.5*Math.sin(this.t*2.3),wx=2.9*gu,wz=1.7*gu;
   for(let k=CX;k<n;k++){const i=k*3,vx=(P[i]-Q[i])/h,vy=(P[i+1]-Q[i+1])/h,vz=(P[i+2]-Q[i+2])/h,fl=noise(k*.21,this.t*2.2)*2.2-1.1,dr=1.2;Q[i]=P[i];Q[i+1]=P[i+1];Q[i+2]=P[i+2];
    P[i]+=Math.max(-.22,Math.min(.22,vx*h*.992+(Math.max(-6,Math.min(6,wx+fl-vx))*dr)*h*h));P[i+1]+=Math.max(-.4,Math.min(.3,vy*h*.992+(-17+Math.max(-6,Math.min(6,wy-vy))*wk)*h*h));P[i+2]+=Math.max(-.22,Math.min(.22,vz*h*.992+(Math.max(-6,Math.min(6,wz+fl*.6-vz))*dr)*h*h))}
   for(let it=0;it<7;it++){P.set(an);pull(P,I,L,s);if(it%2===0)push(P,B,gy)}}
  // 천이 고무줄처럼 늘어나지 않게 어깨에서의 최대 거리를 제한
  for(let k=CX;k<n;k++){const i=k*3,q=k%CX*3,R=((k/CX)|0)*.0655*1.05*s,dx=P[i]-an[q],dy=P[i+1]-an[q+1],dz=P[i+2]-an[q+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>R){const f=R/d;P[i]=an[q]+dx*f;P[i+1]=an[q+1]+dy*f;P[i+2]=an[q+2]+dz*f}}
  face(P,this.cg.attributes.normal.array,this.ix);
  this.cg.attributes.position.needsUpdate=this.cg.attributes.normal.needsUpdate=true}
 /* 완주 세레머니 '시우': 앉았다가 뛰어올라 반 바퀴 돌며 두 팔을 머리 위로 모으고, 다리를 벌려 내려서며 팔을 아래로 뿌린 채 멈춘다.
    내려섰을 때 화면을 보도록 도는 방향을 카메라(o.yaw)에 맞춘다. o.siu 는 뛰는 순간('up')과 내려서는 순간('land')에 불린다 */
 siuuu(dt,S,o,q){const{up:U,air:A,h}=SIU,L=U+A,sm=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));if(this.siu==null){this.siu=0;this.f0=S.face;this.go=!!o.go;const d=o.stay?0:(o.yaw??S.face)+(this.go?.12*(L+2.6):.35*(L+1))-S.face;this.f1=S.face+Math.atan2(Math.sin(d),Math.cos(d));this.ff=0}
  const a=this.siu,t=this.siu+=dt,u=(t-U)/A,v=t-L;if(a<U&&t>=U)o.siu?.('up');if(a<L&&t>=L)o.siu?.('land');
  this.sf=t<U?this.f0+(this.f1-this.f0)*sm(t/U):this.f1+Math.PI*sm(u/.94)+(this.go?.8*(sm((v-3.92)/.26)-sm((v-5.2)/.4)):0);this.jy=u>0&&u<1?4*h*u*(1-u):this.go?.09*Math.sin(Math.PI*Math.max(0,Math.min(1,(v-3.92)/.26))):0;this.flat=t<U*.6||v>-.03;
  const arms=(x,z,e)=>{q[AL]=[x,0,z];q[AR]=[x,0,-z];q[FL][0]=q[FR][0]=e},legs=(x,y,z,k)=>{q[TL]=[x,y,z];q[TR]=[x,-y,-z];q[SL][0]=q[SR][0]=k};
  if(this.go&&u<.26){/* 두 팔을 배 앞에서 엇갈렸다가 함께 위로 휘두르며, 한쪽 무릎을 든다 */if(t<U*.6){legs(-.75,.1,.10,1.3);arms(-.45,-.30,-.75);q[SP][0]=.34;q[NK][0]=-.15;return 18}
   q[TL]=[.12,0,.04];q[SL][0]=.12;q[TR]=[-1.3,0,-.08];q[SR][0]=1.5;arms(-1.9,-.12,-.6);q[FL][2]=-.4;q[FR][2]=.4;q[KL][0]=.5;q[KR][0]=.3;return 20}
  if(t<U*.6){legs(-.8,.1,.10,1.4);arms(.65,.22,-.45);q[SP][0]=.38;q[NK][0]=-.2;return 20}
  if(u<.26){/* 한쪽 무릎을 차올린다 */q[TL]=[.12,0,.04];q[SL][0]=.12;q[TR]=[-1.45,0,-.05];q[SR][0]=1.55;q[AL]=[-2.1,0,.15];q[FL][0]=-1.3;q[AR]=[-.3,0,-.45];q[FR][0]=-1.1;q[KL][0]=.5;q[KR][0]=.3;q[CH][0]=-.08;return 20}
  if(u<.74){/* 팔은 머리 위로, 다리는 곧게 */q[TL]=[.20,0,.05];q[SL][0]=.42;q[TR]=[.06,0,-.05];q[SR][0]=.25;q[KL][0]=q[KR][0]=.55;arms(-2.9,.16,-.30);q[FL][2]=-.85;q[FR][2]=.85;q[SP][0]=-.05;q[CH][0]=-.14;q[NK][0]=.12;return 15}
  if(v<0){legs(-.35,.25,.36,.45);arms(-2.2,.06,-.9);q[FL][2]=-.4;q[FR][2]=.4;q[SP][0]=.22;q[NK][0]=.1;return 18}
  if(v<.17){/* 내려서는 순간 */legs(-.92,.38,.44,1.18);arms(.78,.42,-.10);q[SP][0]=.40;q[CH][0]=.10;q[NK][0]=.05;return 26}
  const b=Math.sin(this.t*2.4)*.018;legs(-.46,.40,.48,.60);arms(.50+b,.52,-.05);q[SP][0]=-.04;q[CH][0]=-.17+b;q[NK][0]=-.06;q[HD][0]=-.18;if(!this.go||v<1.72||v>5.2)return 8;
  /* 소리에 맞춘 뒷부분: 고개를 젖히고 길게 외치기 → 앞을 보기 → "Let's" 팔을 뒤로 감기 → "go" 주먹을 앞으로 뻗기 */
  if(v<3.02){const w=Math.sin(this.t*34)*.014;legs(-.36,.38,.45,.44);arms(.40,.34,-.08);q[SP][0]=-.10;q[CH][0]=-.30+w;q[NK][0]=-.24;q[HD][0]=-.44+w;return 9}
  if(v<3.62){arms(.12,.30,-.30);q[SP][0]=.10;q[CH][0]=.02;q[NK][0]=.06;q[HD][0]=.04;return 9}
  if(v<4.0){q[AR]=[.55,0,-1.45];q[FR][0]=-1.45;q[AL]=[-.45,0,.30];q[FL][0]=-1.0;q[SP]=[.10,-.24,.08];q[CH]=[.02,-.28,.10];q[NK]=[0,.22,0];q[HD]=[-.10,.24,.05];return 16}
  const p=Math.sin((v-4)*15)*Math.exp(-(v-4)*2.2)*.16;legs(-.62,.40,.48,.86);q[AR]=[-1.45+p,0,-.05];q[FR][0]=-.95+p*2;q[AL]=[.75,0,.35];q[FL][0]=-1.3;q[SP]=[.30+p*.5,.16,0];q[CH]=[.12,.20,0];q[NK]=[-.16,-.30,0];q[HD]=[-.22,-.42,0];return 17}
 /* 발바닥을 땅에 붙인다: 다리 길이가 캐릭터마다 달라서, 자세를 잡은 뒤 낮은 쪽 발목에 맞춰 몸을 내린다 */
 plant(dt,S){this.ff+=((this.flat?1:0)-this.ff)*Math.min(1,dt*18);const Q=new T.Quaternion(),q=new T.Quaternion(),e=new T.Euler(),b=this.b;for(const[k,sh,y]of[[KL,SL,.38],[KR,SR,-.38]]){b[sh].getWorldQuaternion(Q);q.setFromEuler(e.set(0,this.sf+this.rot+y*Math.min(1,this.cur[k===KL?TL:TR][2]/(y>0?.43:-.43)),0));b[k].quaternion.slerp(Q.invert().multiply(q),this.ff)}
  const rest=(this.hb+b[TL].position.y+b[SL].position.y+b[KL].position.y)*this.sc,low=Math.min(b[KL].getWorldPosition(V()).y,b[KR].getWorldPosition(V()).y);this.g.position.y+=S.p.y+this.jy+rest-low;this.g.updateMatrixWorld(true)}
 show(v){this.g.visible=v;this.c.visible=v&&!this.k}
}
