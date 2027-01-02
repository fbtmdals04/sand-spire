/* 맵 만들기 + 물리. 화면과 무관해서 테스트 봇도 똑같은 코드로 달려요 */
import * as T from './three.bundle.js';
import {START,LEVEL,DECO,SKY,BEAT,RUN,JUMP,GRAV,REACH} from './level.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),RAD=Math.PI/180,UP=V(0,1,0);
export const PR=.32,PH=1.5; // 주인공 몸통 반지름, 키
const b64=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);

/* 부드러운 난수 지형 */
const hash=(x,y,z=0)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
export function noise(x,y,z=0){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=sm(x-i),v=sm(y-j),w=sm(z-k),f=(a,b,c)=>hash(i+a,j+b,k+c);return lerp(lerp(lerp(f(0,0,0),f(1,0,0),u),lerp(f(0,1,0),f(1,1,0),u),v),lerp(lerp(f(0,0,1),f(1,0,1),u),lerp(f(0,1,1),f(1,1,1),u),v),w)}
/* 사구: 바람을 등진 쪽은 완만하고 반대쪽은 가파른, 날이 선 모래언덕 */
const WX=.83,WZ=.558;
const ridge=(u,k=.74)=>{const t=u-Math.floor(u);return t<k?Math.sin(t/k*1.5708):Math.pow(1-(t-k)/(1-k),1.5)};
export function groundH(x,z){const r=Math.hypot(x,z),k=T.MathUtils.smoothstep(r,27,105),u=x*WX+z*WZ,v=z*WX-x*WZ;let h=0;
 if(k>0){h=ridge(u/96+noise(v*.0125+4,u*.005)*1.7+noise(v*.04,3.3)*.22)*(5+17*noise(x*.0065+9,z*.0065+2));h+=ridge(u/29+noise(v*.05+7,u*.02)*1.3)*2.6*noise(x*.022,z*.022+5)-3.5}
 return k*h+noise(x*.1,z*.1)*.5*(1-k)-.22}
export const TH=130; // 탑 높이 기준
export const spireR=y=>3.6+11.4*Math.pow(Math.max(0,1-Math.max(0,y)/TH),1.04);

/* 고대 천문대: 띠 모양 돌림띠, 벽기둥, 아치 홈이 비바람에 깎인 탑 */
const BAND=15.25;
function towerR(a,h){const ca=Math.cos(a),sa=Math.sin(a),i=Math.floor(h/BAND),f=h/BAND-i,ss=T.MathUtils.smoothstep,big=noise(ca*2.1+3,sa*2.1+3,h*.06),dmg=ss(noise(ca*1.7+9,sa*1.7+4,h*.07+2),.56,.72);let o=0;
 if(h>-2&&h<TH-8){o+=.55*(1-ss(f,.045,.07))+.3*ss(f,.93,.95);const k=((i%3)+3)%3;
  if(k===1)o+=.42*ss(Math.cos(a*20),-.25,.15)*ss(f,.08,.11)*(1-ss(f,.9,.92));
  else if(k===2||i===0){const q=Math.cos(a*14+i),top=.76-.16*(1-ss(q,.1,.95));if(f>.16&&f<top)o-=.95*ss(q,.12,.3)}
  else o+=.28*(ss(Math.sin(h*2.1),.1,.35))}
 return spireR(h)+o*(1-dmg)-dmg*.55+(big-.5)*1.5+(noise(ca*7+1,sa*7,h*.45)-.5)*.35+Math.max(0,7-h)*.24}
const PAL=['#c98f5f','#b9774a','#d6a274','#a9683f','#c48656','#dcb084'].map(h=>new T.Color(h));
function towerGeo(top,A,B){const H=top+6,P=[],C=[],M=[],I=[],c=new T.Color(),d=new T.Color();
 for(let j=0;j<=B;j++)for(let i=0;i<A;i++){const h=j/B*H-6,a=i/A*6.283185,R=towerR(a,h);P.push(Math.cos(a)*R,h,Math.sin(a)*R);
  const s=h/2.6+noise(Math.cos(a)*1.5+5,Math.sin(a)*1.5,h*.1)*1.4,b=Math.floor(s);c.copy(PAL[((b%6)+6)%6]).lerp(PAL[(((b+1)%6)+6)%6],T.MathUtils.smoothstep(s-b,.6,1));const g=noise(Math.cos(a)*3,Math.sin(a)*3,h*.16);c.multiplyScalar(.72+.42*g);c.toArray(C,C.length);
  const e=.7/R*1.6,cav=(towerR(a+e,h)+towerR(a-e,h)+towerR(a,h+.9)+towerR(a,h-.9))/4-R;M.push(0,T.MathUtils.clamp(1-cav*.75,.3,1))}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*A+i,b=j*A+(i+1)%A,e=a+A,f=b+A;I.push(a,e,b,b,e,f)}
 const t=P.length/3;P.push(0,top,0);C.push(.6,.4,.25);M.push(0,1);for(let i=0;i<A;i++)I.push(B*A+i,t,B*A+(i+1)%A);
 return mk(P,C,M,I)}
function mk(P,C,M,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aM',new T.Float32BufferAttribute(M,2));g.setIndex(I);g.computeVertexNormals();return g}
/* 다른 도형을 깎인 돌이나 황동으로 */
export function carve(g,col,mat=0,amp=.12,fr=.5,flat=true){if(flat&&g.index)g=g.toNonIndexed();const p=g.attributes.position,C=[],M=[],c=new T.Color(col),d=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=(noise(x*fr+3,y*fr+9,z*fr)-.5)*2,m=(noise(x*fr+20,y*fr,z*fr+7)-.5)*2;p.setXYZ(i,x+n*amp,y+m*amp*.5,z+(noise(x*fr,y*fr+30,z*fr+4)-.5)*2*amp);d.copy(c).multiplyScalar(.8+.35*noise(x*.3,y*.3,z*.3+8));C.push(d.r,d.g,d.b);M.push(mat,1)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aM',new T.Float32BufferAttribute(M,2));g.deleteAttribute('uv');g.computeVertexNormals();return g}
/* 눈금이 새겨진 거대한 고리 */
function ringGeo(R,w,t,arc,n,col,mat){const P=[],C=[],M=[],I=[],c=new T.Color(col),pf=[[-w,-t],[w,-t],[w,-t*.35],[w*.8,-t*.25],[w*.8,t*.25],[w,t*.35],[w,t],[-w,t]],K=pf.length;let base=0;
 for(let s=0;s<K;s++){const a=pf[s],b=pf[(s+1)%K];for(let i=0;i<=n;i++){const u=i/n*arc,tick=(i%6===0?.12:0)*w,ca=Math.cos(u),sa=Math.sin(u);for(const q of[a,b]){const rr=R+q[0]+(q[0]>0?tick:0);P.push(ca*rr,q[1],sa*rr);const k=.72+.4*noise(ca*R*.4,q[1]*3+s,sa*R*.4);C.push(c.r*k,c.g*k,c.b*k);M.push(mat,s===2||s===3||s===4?.75:1)}}
  for(let i=0;i<n;i++){const v=base+i*2;I.push(v,v+2,v+1,v+1,v+2,v+3)}base+=(n+1)*2}
 for(const e of[0,n]){const b0=P.length/3,u=e/n*arc;for(const q of pf){P.push(Math.cos(u)*(R+q[0]),q[1],Math.sin(u)*(R+q[0]));C.push(c.r*.5,c.g*.5,c.b*.5);M.push(mat,.9)}for(let k=1;k<K-1;k++)e?I.push(b0,b0+k,b0+k+1):I.push(b0,b0+k+1,b0+k)}
 return mk(P,C,M,I)}
/* 모래가오리 등: 화면에 보이는 모양과 같은 식으로 만든 발판 (앞쪽이 +x) */
export const RAYK=6.2;export function rayShape(ax,t){const lead=.60*Math.sqrt(Math.max(0,1-Math.pow(ax,2.2)))*(1-.25*ax)-.62*Math.pow(ax,2.1),trail=-.40-.02*Math.cos(ax*3)+.22*Math.sin(Math.min(1,ax*1.5)*1.57)-.50*Math.pow(ax,2.6);return[lead+(trail-lead)*t,.13*Math.pow(1-ax,1.6)*Math.sin(Math.PI*Math.pow(t,.7))]}
const plain=(g,col,mat)=>{if(g.index)g=g.toNonIndexed();return carve(g,col,mat,0,1)};
const STONE='#c08a5c',MAKE={
 manta:()=>{const P=[],I=[],nx=16,nz=10,W2=.62;for(const top of[1,0])for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*W2,[z,h]=rayShape(Math.abs(x),j/nz);P.push(z*RAYK,top?h*RAYK:-.12,-x*RAYK)}const w=nx+1,o=w*(nz+1);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*w+i;I.push(a,a+1,a+w,a+1,a+w+1,a+w,o+a,o+a+w,o+a+1,o+a+1,o+a+w,o+a+w+1)}const e=[];for(let i=0;i<nx;i++)e.push([i+1,i],[nz*w+i,nz*w+i+1]);for(let j=0;j<nz;j++)e.push([j*w,(j+1)*w],[(j+1)*w+nx,j*w+nx]);for(const[a,b]of e)I.push(a,b,o+a,b,o+b,o+a);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return plain(g,'#7a4f36',4)},
 roomfloor:()=>{const gs=[];for(let i=0;i<10;i++)gs.push(new T.BoxGeometry(20.6,.5,1.62).translate(0,.25,-7.4+i*1.645));return plain(join(gs),'#8a5a36',2)},
 roomwall:()=>{const s=new T.Shape([[-10.3,0],[10.3,0],[10.3,17.4],[-10.3,17.4]].map(p=>new T.Vector2(...p))),h=new T.Path([[-3.2,5.2],[-3.2,9.6],[3.2,9.6],[3.2,5.2]].map(p=>new T.Vector2(...p)));s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false});g.translate(0,0,-.05);const a=plain(join([g]),'#b7a386',1),b=plain(join([new T.BoxGeometry(7.2,.35,1).translate(0,5.05,.2),new T.BoxGeometry(7.2,.35,.8).translate(0,9.75,.2),new T.BoxGeometry(.35,4.7,.8).translate(-3.4,7.4,.2),new T.BoxGeometry(.35,4.7,.8).translate(3.4,7.4,.2),new T.BoxGeometry(.18,4.5,.2).translate(0,7.4,.2),new T.BoxGeometry(20.6,.5,.9).translate(0,.3,.2),new T.BoxGeometry(20.8,.4,.9).translate(0,17.4,.2)]),'#6b4327',2);const m=new T.BufferGeometry();for(const[k,n]of[['position',3],['color',3],['aM',2]]){const A=[...a.attributes[k].array],B=[...b.attributes[k].array];m.setAttribute(k,new T.Float32BufferAttribute(A.concat(B),n))}m.computeVertexNormals();return m},
 obelisk:()=>carve(new T.CylinderGeometry(.75,1.35,13,4,14).rotateY(.785).translate(0,6.5,0),STONE,0,.16,.45),
 block:()=>carve(new T.BoxGeometry(4,2.2,2.6,8,5,6).translate(0,1.1,0),STONE,0,.2,.6),
 arc:()=>carve(ringGeo(15,1.3,1.1,3.6,90,'#b98357',0).rotateX(Math.PI/2).rotateZ(-.25).translate(0,4,0),STONE,0,.14,.4,false),
 gnomon:()=>{const v=[];const s=new T.Shape([new T.Vector2(-17,0),new T.Vector2(13,0),new T.Vector2(13,25)]);const g=new T.ExtrudeGeometry(s,{depth:4.4,bevelEnabled:false,steps:4});g.translate(0,0,-2.2);const st=[];for(let i=0;i<22;i++){const b=new T.BoxGeometry(1.42,.9,3.2);b.translate(-16.2+i*1.36,(i+.7)*1.136+.35,0);st.push(b)}return carve(join([g,...st]),STONE,0,.1,.5)}};
/* 하늘 구역의 물건들 */
const BR='#b5813f',turnY=(g,a)=>g.rotateY(a);
const rod=(a,b,r)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r,r,d.length(),7).translate(0,d.length()/2,0);return g.applyMatrix4(new T.Matrix4().compose(a,new T.Quaternion().setFromUnitVectors(UP,d.normalize()),V(1,1,1)))};
const paint=(col,mat,parts)=>{const a=parts.map(([g,c])=>plain(join([g]),c||col,mat)),m=new T.BufferGeometry();for(const[k,n]of[['position',3],['color',3],['aM',2]]){const A=[];for(const g of a)for(const v of g.attributes[k].array)A.push(v);m.setAttribute(k,new T.Float32BufferAttribute(A,n))}m.computeVertexNormals();return m};
const SW=9;Object.assign(MAKE,{
 gear:()=>{const s=new T.Shape(),n=14;for(let i=0;i<n;i++)for(const[k,r]of[[0,2.75],[.22,2.8],[.32,3.25],[.68,3.25],[.78,2.8]]){const a=(i+k)/n*6.283185;s[i||k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  return paint(BR,3,[[new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:false}).rotateX(-Math.PI/2)],[new T.CylinderGeometry(2.3,2.3,.05,32).translate(0,.44,0),'#8a5f2c'],[new T.CylinderGeometry(.7,.8,.1,16).translate(0,.48,0),'#d9a95a'],[new T.CylinderGeometry(.35,.18,2.2,10).translate(0,-1.1,0),'#6d4a24']])},
 hand:()=>{const s=new T.Shape([[-4,0],[-3.2,.75],[-1,.6],[0,1],[1,.6],[3.2,.75],[4,0],[3.2,-.75],[1,-.6],[0,-1],[-1,-.6],[-3.2,-.75]].map(p=>new T.Vector2(...p)));return paint('#c99a4e',3,[[new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:false}).rotateX(-Math.PI/2)],[new T.CylinderGeometry(.55,.55,.06,18).translate(0,.36,0),'#7a5226'],[new T.CylinderGeometry(.3,.12,2.6,10).translate(0,-1.3,0),'#6d4a24']])},
 dial:()=>paint('#d8c7a2',1,[[new T.CylinderGeometry(1.35,1.2,.36,24).translate(0,.18,0)],[new T.TorusGeometry(1.34,.09,8,28).rotateX(Math.PI/2).translate(0,.3,0),BR],...Array.from({length:12},(_,i)=>[turnY(new T.BoxGeometry(i%3?.06:.12,.03,i%3?.2:.34).translate(0,.375,1.02),i*.5236),'#4a2f18'])]),
 swing:()=>paint(BR,3,[[new T.CylinderGeometry(1.45,1.3,.36,22).translate(0,.18,0)],[new T.CylinderGeometry(1.2,1.2,.03,22).translate(0,.375,0),'#8a5f2c'],[rod(V(0,.2,1.4),V(0,SW,.05),.05),'#6d4a24'],[rod(V(0,.2,-1.4),V(0,SW,-.05),.05),'#6d4a24'],[new T.SphereGeometry(.3,12,8).translate(0,SW,0),'#d9a95a']]),
 gondola:()=>paint('#a5503a',2,[[new T.BoxGeometry(2.7,.3,2.7).translate(0,.15,0)],[new T.BoxGeometry(2.3,.03,2.3).translate(0,.312,0),'#c98a5a'],[new T.CylinderGeometry(.9,.2,.6,12).translate(0,-.3,0),BR]]),
 rim:()=>{const g=[[ringGeo(7,.22,.18,6.283185,72,BR,3).rotateX(Math.PI/2)]];for(let i=0;i<6;i++){const a=i*1.0472;g.push([rod(V(0,0,0),V(Math.sin(a)*7,-Math.cos(a)*7,0),.08),'#7a5226'])}g.push([new T.SphereGeometry(.7,16,10),'#d9a95a']);return paint(BR,3,g)},
 padA:()=>plain(new T.CylinderGeometry(1.35,1.15,.34,6).translate(0,.17,0),'#ff8a5c',1),
 padB:()=>plain(new T.BoxGeometry(2.2,.34,2.2).translate(0,.17,0),'#4fe3d0',1),
 cannon:()=>paint(BR,3,[[new T.CylinderGeometry(1.7,1.1,.7,22).translate(0,.35,0)],[new T.TorusGeometry(1.62,.12,8,30).rotateX(Math.PI/2).translate(0,.7,0),'#d9a95a'],[new T.CylinderGeometry(1.1,1.1,.04,24).translate(0,.71,0),'#ffdf9a'],[new T.CylinderGeometry(.9,.35,1.5,14).translate(0,-.7,0),'#6d4a24']]),
 rock:()=>{const g=new T.IcosahedronGeometry(1,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.82+.42*noise(x*1.6+5,y*1.6+2,z*1.6)+.12*noise(x*5,y*5+3,z*5);p.setXYZ(i,x*k*2.5,(y>0?y*.38:y*1.15)*k*2.2,z*k*2.3)}g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);return carve(g,'#b3a288',0,.05,1.2)},
 moon:()=>{const g=new T.IcosahedronGeometry(1,20),p=g.attributes.position,cr=Array.from({length:26},(_,i)=>{const y=1-2*(i+.5)/26,a=i*2.4;return[V(Math.cos(a)*Math.sqrt(1-y*y),y,Math.sin(a)*Math.sqrt(1-y*y)),.12+.22*noise(i*3.1,2)]}).filter(c=>c[0].y<.86),v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let k=1+(noise(v.x*3+4,v.y*3,v.z*3)-.5)*.05;for(const[c,r]of cr){const d=v.distanceTo(c)/r;if(d<1.25)k+=d<1?(d*d-1)*r*.16+.012:.012*(1.25-d)*4}if(v.y<-.25)k*=1-.5*Math.min(1,(-.25-v.y)*1.6)*(.6+.8*noise(v.x*2+8,v.z*2,1));v.multiplyScalar(9*k);p.setXYZ(i,v.x,v.y,v.z)}g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);return carve(g,'#d6c8b0',0,0,1,true)}});
function join(gs){const P=[],I=[];for(let g of gs){if(g.index)g=g.toNonIndexed();P.push(...g.attributes.position.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));return g}

export function buildWorld(data){
 const lib={},bodies=[],path=[],drops=[],MADE={};
 const prop=n=>{if(lib[n])return lib[n];if(MAKE[n]){const g=MAKE[n]();g.computeBoundingBox();const q=g.boundingBox.getSize(V());lib[n]=wrap(g,q.toArray());if(n==='swing')lib[n].floor=.39;return lib[n]}const d=data[n];if(!d)throw Error('모델 없음: '+n);const q=b64(d.p,Int16Array),P=new Float32Array(q.length),c=b64(d.c,Uint8Array),nn=b64(d.n,Int8Array),C=new Float32Array(c.length),mm=b64(d.m,Uint8Array),ao=b64(d.a,Uint8Array),M=new Float32Array(mm.length*2);
  for(let i=0;i<q.length;i++)P[i]=q[i]/32767*d.r;
  for(let i=0;i<c.length;i++)C[i]=(c[i]/255)**2;for(let i=0;i<mm.length;i++){M[i*2]=mm[i];M[i*2+1]=ao[i]/255}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(nn,3,true));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('aM',new T.BufferAttribute(M,2));g.setIndex(new T.BufferAttribute(b64(d.i,Uint16Array),1));return lib[n]=wrap(g,d.s)};
 const wrap=(g,s)=>{const cg=new T.BufferGeometry();cg.setAttribute('position',g.attributes.position);if(g.index)cg.setIndex(g.index.clone());const bvh=new T.MeshBVH(cg,{maxLeafTris:6});g.computeBoundingBox();return{geo:g,bvh,size:s,box:g.boundingBox.clone()}};
 const topAt=(p,fx,fz)=>{if(p.floor)return p.floor;const r=new T.Ray(V(fx*p.size[0]+.0013,p.size[1]+1,fz*p.size[2]+.0017),V(0,-1,0)),h=p.bvh.raycastFirst(r,T.DoubleSide);return h?h.point.y:p.size[1]};
 function add(name,p,pos,yaw,tilt,s,o={}){const q=new T.Quaternion().setFromAxisAngle(UP,yaw);if(tilt)q.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),tilt*RAD));
  const b={i:bodies.length,name,p,pos:pos.clone(),home:pos.clone(),q,q0:q.clone(),s,o,kind:o.kind||'',m:new T.Matrix4(),inv:new T.Matrix4(),old:new T.Matrix4(),box:new T.Box3(),solid:true,ft:0,ax:V(),s0:s};place(b);bodies.push(b);return b}
// 길: 시작점에서 방향을 잡아 가며 이어 붙이기
 let grav=null;const winds=[],named={},sz=(p,s,a)=>(p.size[0]*s*Math.abs(Math.cos(a))+p.size[2]*s*Math.abs(Math.sin(a)))/2; // a: 물건의 x축과 진행 방향 사이 각
 let cx=START[0],cz=START[1],y=groundH(...START),go=[0,0],pv=null,room=null;const yawOf=h=>-h; // h: 진행 방향 각(x축 기준)
 const kids=(b,o)=>{for(const[n,x,h,z,r,s]of o.with||[]){const q=V(x,0,z).applyQuaternion(b.q);add(n,prop(n),V(b.home.x+q.x,b.box.min.y+h*b.s,b.home.z+q.z),(r||0)*RAD+b.f,0,s||1,{deco:1})}};
 LEVEL.forEach(([n,o],i)=>{let s=o.s||1;const yaw=(o.yaw||0)*RAD,at=o.at||[0,0];
  if(o.go)go=typeof o.go[0]==='string'?(()=>{const a=named[o.go[0]],q=V(o.go[1],0,o.go[2]).applyQuaternion(a.q);return[a.home.x+q.x,a.home.z+q.z]})():o.go;
  let b,h=Math.atan2(go[1]-cz,go[0]-cx)+(o.turn||0)*RAD;
  if(o.kind==='wheel'){ // 탑을 도는 기울어진 고리: 가장 낮은 곳으로 들어가 가장 높은 곳으로 나온다
   const hw=.95,az=Math.atan2(cz,cx),rl=Math.hypot(cx,cz)-pv.hr-o.gap-hw,tl=o.tilt*RAD,Rr=rl/Math.cos(tl),lo=y+o.up,p=wrap(ringGeo(Rr,hw,.24,6.283185,220,'#a8793c',3),[1,1,1]);
   const q=new T.Quaternion().setFromAxisAngle(V(Math.sin(az),0,-Math.cos(az)),tl);b=add('ring',p,V(0,lo-.24*Math.cos(tl)+Rr*Math.sin(tl),0),0,0,1,o);b.q.copy(q);b.q0.copy(q);place(b);b.R=Rr;b.az=az;b.f=0;b.stand=V(0,0,0);b.lo=lo;b.path=i;b.ax.set(0,1,0).applyQuaternion(q);
   y=lo+2*Rr*Math.sin(tl);b.top=lo;b.hi=y;cx=-Math.cos(az)*rl;cz=-Math.sin(az)*rl;b.hr=hw;b.exit=V(cx,y,cz);path.push(b);pv=b;return}
  if(o.grav)grav={y:y+.5,k:o.grav};
  const p=prop(n);let x,z,f,base;const tt=topAt(p,...at)*s;
  if(o.on){f=room.f+yaw;const q=V(o.on[0],0,o.on[1]).applyQuaternion(room.q);x=room.home.x+q.x;z=room.home.z+q.z;h=Math.atan2(z-cz,x-cx);base=o.sit?room.top:y+o.up-tt;y=base+tt}
  else if(o.top){x=z=0;f=yawOf(h);y+=o.up;base=y-tt}
  else{f=yawOf(h)+yaw;const d=(pv?pv.kind==='wheel'?pv.hr:sz(pv.p,pv.s,h+pv.f):0)+o.gap+sz(p,s,yaw);x=cx+Math.cos(h)*d-Math.sin(h)*(o.out||0);z=cz+Math.sin(h)*d+Math.cos(h)*(o.out||0);y+=o.up;base=y-tt}
  b=add(n,p,V(x,base,z),f,o.tilt||0,s,o);b.path=i;b.f=f;b.stand=V(at[0]*p.size[0],topAt(p,...at),at[1]*p.size[2]);b.top=y;
  const tan=V(Math.cos(h),0,Math.sin(h)),side=V(-Math.sin(h),0,Math.cos(h));b.tan=tan;b.side=side;b.ax.copy(o.dir==='up'?UP:o.dir==='out'?side:tan);b.hr=Math.max(sz(p,s,0),sz(p,s,1.5708));
  if(o.name){named[o.name]=b;if(o.name==='room')room=b}kids(b,o);
  if(o.drop)drops.push(b.home.clone().setY(b.top).addScaledVector(tan,o.drop[0]).addScaledVector(side,o.drop[2]).add(V(0,o.drop[1]-.75,0)));
  if(o.wind)winds.push({x,z,y0:y-.2,y1:y+o.wind.h,r:o.wind.r});
  if(o.lane){const L=o.lane,cp=prop(L.car),cs=4.5,len=84;for(let k=0;k<L.n;k++){const c=add(L.car,cp,V(x,y,z),yawOf(h)+(L.v>0?0:Math.PI),0,cs,{kind:'lane',v:L.v,len,ph:k/L.n*len+i*7,deco:1});c.ax.copy(side)}}
  if(o.kind==='orbit'){b.C=b.home.clone();b.C.y+=o.r;const rm=add('rim',prop('rim'),b.C.clone().addScaledVector(tan,b.hr+.5),0,0,o.r/7,{kind:'rim',t:o.t,deco:1});rm.solid=false;rm.q0.setFromAxisAngle(UP,Math.atan2(tan.x,tan.z));rm.z=tan.clone();
   for(let k=1;k<o.n;k++){const c=add(n,p,b.home,f,0,s,{...o,ph:k/o.n,drop:0,deco:1});c.C=b.C;c.side=side;c.f=f;c.stand=b.stand}b.lowTop=y;y+=2*o.r;b.top=y}
  if(o.kind==='swing'){b.piv=b.home.clone();b.piv.y+=o.L;b.ax.copy(tan)}
  if(o.kind==='flip'){b.solid=o.c===0}
  if(o.kind==='ride'){const e=o.local?V(o.to[0],0,o.to[2]).applyQuaternion(room.q).add(b.home):V(o.to[0],0,o.to[2]);b.A=b.home.clone();b.B=V(e.x,base+o.to[1],e.z);b.u=0;b.w=0;cx=b.B.x;cz=b.B.z;y+=o.to[1]}
  else{const q=b.stand.clone().applyMatrix4(b.m);cx=o.name==='room'?x:x;cz=z}
  pv=b;path.push(b)});
 const goal=path[path.length-1],ci=path.findIndex(b=>b.o.top),last=path[ci],prev=path[ci-1],th=Math.atan2(prev.home.z,prev.home.x);
 const tw=last.home.y-.4,sp=add('spire',wrap(towerGeo(tw,84,150),[1,1,1]),V(),0,0,1);sp.spire=true;sp.hi=()=>towerGeo(tw,176,300);
 // 탑을 도는 황동 천문 고리와 꼭대기의 문
 [[33,16,1,150],[66,-20,.85,-190]].forEach(([h,t,w,sp2],i)=>{const R=spireR(h)+10;add('ring',wrap(ringGeo(R,.75*w,.32*w,5.35-i*.3,200,'#a8793c',3),[1,1,1]),V(0,h,0),i*2.1,t,1,{kind:'spin',t:sp2,deco:1})});
 {const g=ringGeo(9.2,.8,.45,Math.PI*1.24,120,'#a8793c',3).rotateX(-Math.PI/2).rotateZ(-.12*Math.PI);add('ring',wrap(g,[1,1,1]),V(0,last.top+.6,0),1.5708-th,0,1,{deco:1})}
 for(const[n,x,z,s,r,t,d]of DECO)add(n,prop(n),V(x,groundH(x,z)-d,z),r*RAD,t,s,{deco:1});
 for(const[n,x,h,z,s,r,t]of SKY)add(n,prop(n),V(x,h,z),r*RAD,t,s,{deco:1});
 path.forEach((b,i)=>b.next=path[i+1]);
 // 정상의 구조선(부딪히는 물체)
 const ship=add('lander_B',prop('lander_B'),V(goal.home.x,goal.top,goal.home.z),.6,0,2.4,{deco:1});
 const lamps=[{b:null,name:'난파선 언덕',tip:'잔해를 밟고 매달려 탑까지 가세요',pos:V(START[0],groundH(...START)+.02,START[1]),h:0}];
 path.forEach(b=>{if(b.o.lamp)lamps.push({b,name:b.o.lamp[0],tip:b.o.lamp[1],pos:b.stand.clone().applyMatrix4(b.m).add(V(0,.02,0)),h:b.top})});
 return{lib,prop,bodies,path,drops,lamps,ship,winds,grav,spireTop:last.top,top:goal.top,goal}
}
const _s=V(),_p=V();
/* 2장: 세상을 통째로 돌리는 틀. 주인공은 늘 위가 +y 이고 물건들이 이 틀만큼 돌아가 있다 */
let FR=null;export const setFrame=f=>{FR=f};
export function place(b){if(FR){(b.wq===b.q||!b.wq)&&(b.wq=new T.Quaternion());b.wq.multiplyQuaternions(FR.q,b.q);_p.copy(b.pos).applyQuaternion(FR.q).add(FR.p);b.m.compose(_p,b.wq,_s.setScalar(b.s));b.inv.copy(b.m).invert();b.box.copy(b.p.box).applyMatrix4(b.m);return}
 b.wq=b.q;b.m.compose(b.pos,b.q,_s.setScalar(b.s));b.inv.copy(b.m).invert();b.box.copy(b.p.box).applyMatrix4(b.m)}

/* 움직이는 물건 */
const _q=new T.Quaternion();
const tick=(b,S)=>{const u=S.t/BEAT,n=Math.floor(u);return n+sm(Math.min(1,(u-n)*4.5))};
function moveBodies(W,S,dt){for(const b of W.bodies){const k=b.kind;if(!k||k==='bounce'||k==='launch')continue;if(k==='flip'){b.old.copy(b.inv);b.solid=((S.fl|0)&1)===b.o.c;continue}b.old.copy(b.inv);
  if(k==='move'){b.pos.copy(b.home).addScaledVector(b.ax,Math.sin(S.t*6.2832/b.o.t)*b.o.a);place(b)}
  else if(k==='spin'){b.q.copy(b.q0).premultiply(_q.setFromAxisAngle(UP,S.t*6.2832/b.o.t));place(b)}
  else if(k==='tick'){const u=tick(b,S);if(b.o.rot)b.q.copy(b.q0).premultiply(_q.setFromAxisAngle(UP,-u*b.o.rot*RAD));else{const n=Math.floor(u),f=u-n;b.pos.copy(b.home).addScaledVector(b.side,((n+(b.o.ph||0))%2?1-f:f)*b.o.a-b.o.a/2)}place(b)}
  else if(k==='swing'){_q.setFromAxisAngle(b.ax,Math.sin((S.t/b.o.t+(b.o.ph||0))*6.2832)*b.o.a);b.q.copy(b.q0).premultiply(_q);b.pos.set(0,-b.o.L,0).applyQuaternion(_q).add(b.piv);place(b)}
  else if(k==='orbit'){const a=(S.t/b.o.t+(b.o.ph||0))*6.2832;b.pos.copy(b.C).addScaledVector(b.side,Math.sin(a)*b.o.r);b.pos.y-=Math.cos(a)*b.o.r;place(b)}
  else if(k==='rim'){b.q.copy(b.q0).premultiply(_q.setFromAxisAngle(b.z,-S.t*6.2832/b.o.t));place(b)}
  else if(k==='wheel'){b.q.copy(b.q0).multiply(_q.setFromAxisAngle(UP,S.t*6.2832/b.o.t));place(b)}
  else if(k==='lane'){const u=(((S.t*Math.abs(b.o.v)+b.o.ph)%b.o.len)+b.o.len)%b.o.len,e=Math.min(1,u/9,(b.o.len-u)/9);b.s=b.s0*Math.max(.02,e);b.solid=e>.6;b.pos.copy(b.home).addScaledVector(b.ax,(u-b.o.len/2)*Math.sign(b.o.v));place(b)}
  else if(k==='ride'){const on=S.g===b||S.climb&&S.climb.b===b;if(on){if(b.u===0)S.ev.push(['ride',b]);b.u=Math.min(1,b.u+dt/b.o.t);b.w=2.5}else if(b.u>0&&(b.w-=dt)<0)b.u=Math.max(0,b.u-dt/(b.o.t*.6));const e=sm(b.u);b.pos.lerpVectors(b.A,b.B,e);b.pos.y+=Math.sin(Math.PI*e)*(b.o.arc||0);place(b)}
  else if(k==='fall'&&b.ft>0){b.ft+=dt;const f=b.ft-.75;b.pos.copy(b.home);if(f>0){if(f<.03)S.ev.push(['crack',b]);b.pos.y-=9*f*f;b.solid=f<.35}if(b.ft>3.8){b.ft=0;b.solid=true;b.pos.copy(b.home)}place(b)}}}

/* 충돌 */
const seg=new T.Line3(),sb=new T.Box3(),tp=V(),cp=V(),dv=V(),iq=new T.Quaternion(),cb=new T.Box3();
/* 물건 하나와 주인공(알약 모양)이 겹치는 삼각형마다 cbk 를 부른다. 겹쳐 부르지 않으므로 쓰는 것들을 한 벌만 둔다 */
let kB=null,kR=0,kF=null;const fit=()=>{sb.makeEmpty();sb.expandByPoint(seg.start);sb.expandByPoint(seg.end);sb.min.addScalar(-kR);sb.max.addScalar(kR)};
const query={intersectsBounds:x=>x.intersectsBox(sb),intersectsTriangle:t=>{const b=kB,d=t.closestPointToSegment(seg,tp,cp);if(d>=kR)return false;dv.subVectors(cp,tp);if(dv.lengthSq()<1e-9){t.getNormal(dv)}dv.normalize().applyQuaternion(b.wq);const mv=kF(dv,(kR-d)*b.s,b);if(mv){mv.applyQuaternion(iq).multiplyScalar(1/b.s);seg.start.add(mv);seg.end.add(mv);fit()}return false}};
export function capsule(b,P,cbk){seg.start.set(P.x,P.y+PR,P.z).applyMatrix4(b.inv);seg.end.set(P.x,P.y+PH-PR,P.z).applyMatrix4(b.inv);kB=b;kR=PR/b.s;kF=cbk;iq.copy(b.wq).invert();fit();b.p.bvh.shapecast(query)}
const mv=V();
function near(b,P,e=0){return b.solid&&b.box.min.x<P.x+PR+e&&b.box.max.x>P.x-PR-e&&b.box.min.z<P.z+PR+e&&b.box.max.z>P.z-PR-e&&b.box.min.y<P.y+PH&&b.box.max.y>P.y-.05}
let hS=null,hG=null,hW=false;/* 3장은 벽에 바짝 붙어 서서 뛰어도 매달린다 */const hitBody=(n,d,b)=>{const S=hS,P=S.p,v=S.v;if(n.y>.5){const l=Math.min(d/n.y,.3);mv.set(0,l,0);P.y+=l;if(v.y<=.5)hG=b;return mv}
 if(n.y<-.5){mv.copy(n).multiplyScalar(d);P.add(mv);if(v.y>0)v.y=0;return mv}
 if(b.kind==='lane')S.bump=b;const h=Math.hypot(n.x,n.z)||1;mv.set(n.x/h*d,0,n.z/h*d);P.add(mv);const into=v.x*n.x/h+v.z*n.z/h;if(into<0){v.x-=into*n.x/h;v.z-=into*n.z/h}if(into<(hW?-.05:-.2)){S.wall=true}return mv};
function collide(W,S){const P=S.p,v=S.v;S.wall=false;hS=S;hG=null;hW=!!W.run;
 for(let pass=0;pass<2;pass++)for(const b of W.bodies)if(near(b,P))capsule(b,P,hitBody);
 let g=hG;
 if(W.void)return g;const gh=groundH(P.x,P.z);if(P.y<=gh){P.y=gh;if(v.y<=0)g='sand'}
 return g}
function free(W,P){let ok=true;for(const b of W.bodies)if(ok&&near(b,P))capsule(b,P,(n,d)=>{if(d>.07&&n.y<.5)ok=false;return null});return ok}
const ry=new T.Ray(),lr=new T.Ray(),inv3=V();
export function ray(W,o,d,len,skip){let best=null,D=len;ry.origin.copy(o);ry.direction.copy(d);
 for(const b of W.bodies){if(!b.solid||skip&&(b.kind==='lane'||b.name==='manta'))continue;const h=ry.intersectBox(b.box,inv3);if(!h&&!b.box.containsPoint(o))continue;if(h&&h.distanceTo(o)>D&&!b.box.containsPoint(o))continue;lr.copy(ry).applyMatrix4(b.inv);const k=lr.direction.length();lr.direction.divideScalar(k);const r=b.p.bvh.raycastFirst(lr,T.DoubleSide);if(r&&r.distance*b.s<D){D=r.distance*b.s;best={d:D,b,vi:r.face.a,ny:dv.copy(r.face.normal).applyQuaternion(b.wq).y}}}
 if(d.y<-.99&&!W.void){const g=o.y-groundH(o.x,o.z);if(g>=0&&g<D)best={d:g,b:'sand',ny:1}}
 if(best)best.y=o.y+d.y*best.d;return best}
/* 물건 속에 들어가 있는지: 여섯 방향으로 쏴서 대부분 안쪽 면이 보이면 속이에요 */
const AX=[V(1,.013,.021),V(-1,.017,-.011),V(.012,1,.019),V(-.014,-1,.016),V(.018,-.012,1),V(-.011,.019,-1)].map(v=>v.normalize()),ic=V(),ir=new T.Ray();
export function inside(W,P){for(const b of W.bodies){if(!b.solid)continue;ic.set(P.x,P.y+PH*.5,P.z);if(!b.box.containsPoint(ic))continue;ic.applyMatrix4(b.inv);let n=0;for(const a of AX){ir.origin.copy(ic);ir.direction.copy(a);const h=b.p.bvh.raycastFirst(ir,T.DoubleSide);if(h&&h.face.normal.dot(a)>0)n++}if(n>=5)return b}return null}
/* 속에 끼면 그 물건 위로 꺼내 주기 */
const ep=V();
function eject(W,S){const b=inside(W,S.p);if(!b)return;const P=S.p;let ok=false;const spots=[[P.x,P.z]];if(b.stand){ep.copy(b.stand).applyMatrix4(b.m);spots.push([(P.x+ep.x)/2,(P.z+ep.z)/2],[ep.x,ep.z])}
 if(!b.spire)for(const[x,z]of spots){const h=down(W,x,b.box.max.y+.6,z,b.box.max.y-b.box.min.y+1);if(h&&h.b===b&&h.ny>.55){ep.set(x,h.y+.03,z);if(free(W,ep)&&!inside(W,ep)){P.copy(ep);ok=true;break}}}
 if(!ok){const r=Math.hypot(P.x,P.z)||1;if(b.spire){const R=spireR(P.y)+2.6;P.x*=R/r;P.z*=R/r}else P.y=b.box.max.y+.05}
 S.v.set(0,0,0);S.climb=null;S.g=null;S.peak=P.y;S.ev.push(['pop',b])}
const DOWN=V(0,-1,0),ro=V();
export const down=(W,x,y,z,len)=>ray(W,ro.set(x,y,z),DOWN,len);

/* 발밑 재질: 모래, 돌, 나무, 금속, 천 */
export function surface(W,S){if(S.g==='sand')return'sand';const h=down(W,S.p.x,S.p.y+.4,S.p.z,1);if(!h)return'stone';if(h.b==='sand')return'sand';if(h.b.snd)return h.b.snd;const m=h.b.p.geo.attributes.aM;return m?['stone','stone','wood','metal','cloth'][Math.round(m.getX(h.vi))]:'stone'}

export function newState(W,hard){const s={hard,p:V(),v:V(),g:null,t:0,clock:0,cp:0,face:0,coy:0,buf:0,cut:false,peak:0,max:0,falls:0,climb:null,wall:false,wt:0,air:0,done:false,ev:[],drops:W.drops.map(()=>false)};spawn(W,s);return s}
/* 하늘 구역에서는 중력이 약해요 */
export const gravAt=(W,y)=>W.grav&&y>W.grav.y?GRAV*W.grav.k:GRAV;
export function spawn(W,S){if(W.void)return W.spawn(W,S);setFrame(null);S.fl=0;S.fly=0;S.lt=0;const L=W.lamps[S.cp];S.p.copy(L.pos);S.v.set(0,0,0);S.g=L.b||'sand';S.climb=null;S.peak=S.p.y;S.air=0;const nx=L.b?W.path[L.b.path+1]:W.path[0];S.face=Math.atan2(nx.home.x-S.p.x,nx.home.z-S.p.z);for(const b of W.bodies)if(b.kind==='fall'){b.ft=0;b.solid=true;b.pos.copy(b.home);place(b)}else if(b.kind==='ride'&&S.g!==b){b.u=0;b.pos.copy(b.A);place(b)}}

/* 1/120초 한 걸음. I={x,z: 세계 기준 방향(길이 0~1), j: 점프 누름, jp: 방금 누름} */
const to=V();
export function step(W,S,I,dt){
 S.t+=dt;if(!S.done)S.clock+=dt;if(W.pre)W.pre(W,S,dt);moveBodies(W,S,dt);if(W.mid&&W.mid(W,S,I,dt))return;const P=S.p,v=S.v,len=Math.min(1,Math.hypot(I.x,I.z));
 if(S.g&&S.g!=='sand'&&S.g.kind&&S.g.kind!=='bounce'&&S.g.kind!=='launch')P.applyMatrix4(S.g.old).applyMatrix4(S.g.m);
 if(len>.1){const a=Math.atan2(I.x,I.z),d=Math.atan2(Math.sin(a-S.face),Math.cos(a-S.face));S.face+=d*Math.min(1,dt*14)}
 S.buf=I.jp?.14:S.buf-dt;
 if(S.climb){const c=S.climb;c.t+=dt/c.dur;to.copy(c.to).applyMatrix4(c.b.m);const a=sm(Math.min(1,c.t*1.6)),b=sm(Math.max(0,Math.min(1,(c.t-.4)/.6)));P.set(lerp(c.from.x,to.x,b),lerp(c.from.y,to.y+.02,a),lerp(c.from.z,to.z,b));v.set(0,0,0);
  if(c.t>=1){S.climb=null;S.g=c.b;S.coy=.1;S.peak=P.y;S.air=0;S.ev.push(['up',c.b]);land(W,S,c.b,0)}after(W,S);return}
 const G=gravAt(W,P.y);
 if(S.g&&S.g.kind==='launch'&&S.g.next){if(!S.lt)S.ev.push(['charge',S.g]);S.lt+=dt;if(S.lt>.6){const b=S.g,n=b.next,t=b.o.t;S.lt=0;to.copy(n.stand).applyMatrix4(n.m);v.set((to.x-P.x)/t,(to.y+.1-P.y+.5*G*t*t)/t,(to.z-P.z)/t);S.g=null;S.coy=0;S.cut=false;S.fly=t+.3;S.face=Math.atan2(v.x,v.z);S.ev.push(['launch',b])}}else S.lt=0;
 if(S.fly>0){S.fly-=dt;S.peak=P.y;if(S.g||S.wall)S.fly=0}
 /* 3장(W.run)은 달리는 빠르기가 그때그때 다르고(mom), 달리는 열차에서 뛰면 그 빠르기를 이어 간다(bx, bz) */
 const gr=!!S.g,cy=!!W.run,ac=S.fly>0?0:(gr?52:20)*(cy&&S.wj>0?.1:1)*dt,rs=cy?S.mom:RUN,tx=I.x*rs+(cy&&!gr?S.bx:0),tz=I.z*rs+(cy&&!gr?S.bz:0),dx=tx-v.x,dz=tz-v.z,dl=Math.hypot(dx,dz);if(dl>ac){v.x+=dx/dl*ac;v.z+=dz/dl*ac}else if(!(S.fly>0)){v.x=tx;v.z=tz}
 S.coy=gr?.11:S.coy-dt;let jumped=false;
 if(S.buf>0&&S.coy>0){v.y=JUMP;S.g=null;S.coy=S.buf=0;S.cut=true;jumped=true;S.fl=(S.fl|0)+1;for(const b of W.bodies)if(b.kind==='flip')b.solid=(S.fl&1)===b.o.c;S.ev.push('jump')}
 if(S.cut&&v.y>0&&!I.j){v.y*=.55;S.cut=false}
 v.y=Math.max(-28,v.y-G*dt);
 S.wind=false;for(const w of W.winds)if(P.y>w.y0-.4&&P.y<w.y1+2.5&&Math.hypot(P.x-w.x,P.z-w.z)<w.r){S.wind=true;const t=Math.max(-2.5,Math.min(8.8,(w.y1-P.y)*2.4));if(S.g)v.y=Math.max(v.y,2.2);v.y+=G*dt+(t-v.y)*Math.min(1,dt*5);S.peak=P.y;S.cut=false;if(!S.wt2){S.ev.push('gust')}S.wt2=.5;S.g=null}if(!S.wind&&S.wt2)S.wt2=Math.max(0,S.wt2-dt);
 const vy=v.y;P.addScaledVector(v,dt);
 let g=collide(W,S);S.bt=Math.max(0,(S.bt||0)-dt);if(S.bump){const c=S.bump;S.bump=null;if(!S.bt){S.bt=.7;v.copy(c.ax).multiplyScalar(c.o.v*.95);v.y=5.2;S.g=null;g=null;S.cut=false;S.ev.push(['bump',c])}}S.wt=S.wall?.12:S.wt-dt;
 if(len>.2){const ux=I.x/len,uz=I.z/len;
  if(gr&&S.wall&&!jumped){const h=down(W,P.x+ux*(PR+.14),P.y+.56,P.z+uz*(PR+.14),.55);if(h&&h.ny>.7&&h.y-P.y>.03){P.y=h.y+.01;P.x+=ux*.07;P.z+=uz*.07;g=h.b;v.y=0}} // 낮은 턱은 걸어서
  else if(!g&&S.wt>0&&v.y<3.6){const h=down(W,P.x+ux*(PR+.3),P.y+REACH,P.z+uz*(PR+.3),REACH-.3);if(h&&h.b!=='sand'&&h.ny>.72&&h.b.kind!=='fall'|(h&&h.b.kind==='fall'&&h.b.ft===0)){to.set(P.x+ux*(PR+.3),h.y+.03,P.z+uz*(PR+.3));if(free(W,to)&&!inside(W,to)){S.climb={t:0,dur:.24+.17*(h.y-P.y),from:P.clone(),to:to.clone().applyMatrix4(h.b.inv),b:h.b};S.ev.push('climb');after(W,S);return}}}}
 if(gr&&!g&&!jumped&&v.y<=0){const h=down(W,P.x,P.y+.4,P.z,.75);if(h&&h.ny>.6){P.y=h.y;g=h.b}} // 내리막에서 붙어 있기
 if(g){if(!gr)land(W,S,g,-vy);if(v.y<0||g!==S.g)v.y=S.bounce?v.y:0;S.bounce=false;if(v.y<=0){S.g=g;S.air=0;S.peak=P.y}else S.g=null}else{S.g=null;S.air+=dt;S.peak=Math.max(S.peak,P.y)}
 after(W,S)}
function land(W,S,b,hit){const drop=S.peak-S.p.y;
 if(b.kind==='bounce'&&hit>1.5){S.v.y=b.o.b;S.bounce=true;S.cut=false;S.ev.push(['bounce',b]);S.peak=S.p.y;return}
 if(!W.void&&drop>7*GRAV/gravAt(W,S.p.y)){S.falls++;S.ev.push(['fall',drop])}else if(hit>2)S.ev.push(['land',hit,b]);
 if(b.kind==='fall'&&!b.ft){b.ft=1e-6;S.ev.push(['creak',b])}
 for(let i=S.cp+1;i<W.lamps.length;i++)if(W.lamps[i].b===b){S.cp=i;S.ev.push(['lamp',W.lamps[i]])}
 if((b===W.goal||b===W.ship)&&!S.done){S.done=true;S.ev.push(['goal'])}}
function after(W,S){const P=S.p;if((S.ck=(S.ck|0)+1)%8===0&&!S.climb)eject(W,S);if(W.post)return W.post(W,S);S.max=Math.max(S.max,P.y);W.drops.forEach((d,i)=>{if(!S.drops[i]&&Math.hypot(d.x-P.x,d.z-P.z)<.85&&Math.abs(d.y-P.y-.75)<1.1){S.drops[i]=true;S.ev.push(['drop',d])}});
 const r=Math.hypot(P.x,P.z);if(r>200){P.x*=200/r;P.z*=200/r}
 if(!S.hard&&!S.done&&S.cp&&P.y<W.lamps[S.cp].h-9){S.falls++;spawn(W,S);S.ev.push(['back'])}}
