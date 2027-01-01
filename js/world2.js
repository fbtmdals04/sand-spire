/* 2장 "우주승탑": 중력이 도는 세계. 맵은 아래 build 안에서 거북이처럼 걸어가며 짓는다.
   모든 자리는 '별의 좌표'로 적어 두고, 화면과 물리에서는 틀 F 를 곱해 주인공의 발밑이 늘 아래가 되게 한다. */
import * as T from './three.bundle.js';
import {place,setFrame,capsule,PR,PH} from './world.js';import {RUN} from './level.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),sm=t=>t*t*(3-2*t),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export const DELAY=4,TURN=.55; // 분신이 늦게 따라오는 시간, 세상이 도는 데 걸리는 시간(초)
const KIND={ivory:0,pad:1,laser:2,high:2.3,plate:3,dark:4,door:5,goal:6,lamp:7,move:8,echo:9};
const geoOf=(w,t,l,k)=>{const g=new T.BoxGeometry(w,t,l).translate(0,-t/2,0),n=g.attributes.position.count,H=[],M=[];for(let i=0;i<n;i++){H.push(w/2,t/2,l/2,KIND[k]);M.push(1,1)}g.setAttribute('aH',new T.Float32BufferAttribute(H,4));g.setAttribute('aM',new T.Float32BufferAttribute(M,2));g.translate(0,0,0);return g};
const wrap=(g,s)=>{const cg=new T.BufferGeometry();cg.setAttribute('position',g.attributes.position);cg.setIndex(g.index.clone());const bvh=new T.MeshBVH(cg,{maxLeafTris:6});g.computeBoundingBox();return{geo:g,bvh,size:s,box:g.boundingBox.clone()}};

export function buildWorld2(){
 const bodies=[],path=[],lamps=[],drops=[],rings=[],kills=[],plates=[],doors=[],zones=[];
 let p=V(),f=V(0,0,1),u=V(0,1,0),zone=0,nextLamp=null;
 const right=()=>V().crossVectors(u,f),quat=()=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right(),u,f));
 const at=(a,b,c)=>p.clone().addScaledVector(f,a).addScaledVector(u,b).addScaledVector(right(),c);
 function add(name,w,t,l,pos,o={}){const P=wrap(geoOf(w,t,l,o.hi?'high':name),[w,t,l]),q=quat(),b={name,p:P,s:1,o,pos:pos.clone(),home:pos.clone(),q,q0:q.clone(),m:new T.Matrix4(),inv:new T.Matrix4(),old:new T.Matrix4(),box:new T.Box3(),solid:true,ax:right(),up:u.clone(),fw:f.clone(),rt:right(),stand:V(0,0,0),zone,dim:[w,t,l]};if(o.mot||o.door||o.kill)b.kind='x2';place(b);b.old.copy(b.inv);bodies.push(b);if(o.kill){b.solid=false;kills.push(b)}return b}
 /* 길 위의 발판: l 길이, w 너비, gap 틈, up 높이차, side 옆으로 */
 function S(l,w,o={}){p=at(o.gap||0,o.up||0,o.side||0);const b=add(o.k||(o.mot?'move':'ivory'),w,o.t||.5,l,at(l/2,0,0),o);b.path=path.length;path.push(b);
  if(nextLamp){lamps.push({b,name:nextLamp[0],tip:nextLamp[1],pos:b.home.clone(),up:u.clone(),fw:f.clone(),h:0});nextLamp=null}
  if(o.drop)drops.push(b.home.clone().addScaledVector(u,o.drop[1]).addScaledVector(f,o.drop[0]).addScaledVector(right(),o.drop[2]||0));
  if(o.lasers)for(const L of o.lasers)laser(b,L);if(o.shots)for(const L of o.shots)shots(b,L);if(o.gates)for(const L of o.gates)gate(b,L);p=at(l,0,0);return b}
 /* 빨간 빛: spin 은 가운데서 돌고, sweep 은 앞뒤로 오간다. 시간의 영향을 받는다 */
 function laser(b,L){const c=b.home.clone().addScaledVector(u,L.h||.5).addScaledVector(f,L.z||0).addScaledVector(right(),L.x||0);add('laser',L.spin?.14:L.len,.14,L.spin?L.len:.14,c,{kill:1,hi:L.h>1,mot:L.spin?{spin:L.spin,ph:L.ph||0}:{ax:'fw',a:L.a||0,t:L.t||1,ph:L.ph||0}})}
 /* 총알: 한 줄에 n 발이 같은 간격으로 날아간다. ax 'rt' 는 길을 가로지르고 'fw' 는 길을 따라온다(dir -1 이면 마주 온다).
    a 는 날아가는 거리의 절반, t 는 한 번 지나가는 시간(초), h 는 높이. 시간이 멈추면 공중에 멈춰 선다 */
 function shots(b,L){const ax=L.ax||'rt',len=L.len||.8;for(let k=0;k<L.n;k++){const s=add('laser',ax==='rt'?len:.16,.16,ax==='fw'?len:.16,b.home.clone().addScaledVector(u,L.h||.9).addScaledVector(f,L.z||0).addScaledVector(right(),L.x||0),{kill:1,hi:L.h>1.5,mot:{ax,a:L.a*(L.dir||1),t:L.t,ph:(L.ph||0)+k/L.n,saw:1}});s.shot=1;s.on=b}}
 /* 깜빡이는 창살: t 초마다 한 번 켜지고 그 가운데 on 만큼 켜져 있다. 뛰어넘을 수 없다 */
 function gate(b,L){const g=add('laser',b.dim[0]+.5,2.3,.12,b.home.clone().addScaledVector(u,2.36).addScaledVector(f,L.z),{kill:1,mot:{blink:L.t,on:L.on||.6,ph:L.ph||0}});g.gate=1}
 /* 벽으로: 바닥 끝의 화살표를 밟으면 앞의 벽이 바닥이 된다 */
 function wall(w=2.4,o={}){const b=S(1.7,w,{...o,k:'pad'});b.turn=f.clone().negate();const nu=f.clone().negate();f=u.clone();u=nu;return b}
 /* 천장으로: 발판을 밟으면 위아래가 뒤집힌다. h 위에 천장이 있다 */
 function ceil(h=5,w=2.4,o={}){const b=S(1.8,w,{...o,k:'pad'});b.turn=u.clone().negate();p=at(-2.3,h,0);u=u.clone().negate();return b}
 /* 공중의 고리: 지나가면 속도를 가진 채 중력이 바뀐다. c 는 [앞,위,옆], n 고리가 바라보는 쪽, to 새로운 위 */
 function ring(c,n,to,rad=1.7,o={}){const dir={f:f.clone(),u:u.clone(),r:right(),d:u.clone().negate(),b:f.clone().negate(),l:right().negate()};const pos=at(...c),g={pos,n:dir[n],up:dir[to],fw:f.clone(),rt:right(),vu:u.clone(),home:pos.clone(),rad,r0:rad,o,zone,from:path.length-1};rings.push(g);p=pos.clone();const nu=dir[to],nf=dir[n].clone();f=to==='d'?f:Math.abs(nf.dot(nu))>.5?u.clone():nf;u=nu;g.nf=f.clone();return g}
 /* 떨어지는 통로를 가로막고 도는 빨간 빛: 가운데는 늘 막히므로 빛 옆으로 비켜서 떨어져야 한다 */
 function bar(c,len,spin,ph=0){add('laser',.14,.14,len,at(...c),{kill:1,mot:{spin,ph}})}
 const Z=(name,tip)=>{zone=zones.length;zones.push(name);nextLamp=[name,tip]};

 /* ── 1. 벽을 걷는 정원 ── */
 Z('벽을 걷는 정원','빛나는 화살표를 밟으면 벽이 바닥이 돼요');
 S(6,5);S(3,2.4,{gap:1.8,up:.6});S(1.8,1.8,{gap:3.2,up:.8});wall();
 S(5,3);S(1.9,1.9,{gap:2.7,up:.6,mot:{ax:'rt',a:1.7,t:3.4}});S(1.6,1.6,{gap:3.2,up:1});S(2,2,{gap:2.5,side:2.5});wall(2.2);
 S(4,2.4);S(1.3,1.3,{gap:4.2,up:1,drop:[0,1.6]});S(5.5,.6,{gap:2.8});ceil(5.2,2);
 S(5,3);S(1.7,1.7,{gap:3.3,up:.9,mot:{ax:'up',a:1,t:3.2}});S(1.3,1.3,{gap:1.4,up:2.3});S(1.9,1.9,{gap:3,mot:{ax:'rt',a:1.9,t:3.2}});wall(2);
 S(4,2);S(1.2,1.2,{gap:4.3,up:1});S(6,.5,{gap:2.8,up:.4,drop:[0,1.1]});S(1.2,1.2,{gap:1.6,up:2.6});ceil(6,2,{gap:3});
 S(5,2.6);S(1.3,1.3,{gap:4.3,up:.8});
 /* ── 2. 멈춘 시간 ── */
 Z('멈춘 시간','내가 움직일 때만 시간이 흘러요. 빨간 빛은 뛰어넘고, 노란 빛은 뛰지 말고 밑으로 지나가세요');
 S(5,5,{gap:2.4,up:.5});
 S(8,6,{gap:1.6,lasers:[{len:6.6,spin:3.8}]});
 S(2,2,{gap:2.7,up:.5,mot:{ax:'rt',a:2.3,t:3.2}});S(1.9,1.9,{gap:2,up:.7,mot:{ax:'rt',a:2.3,t:3.2,ph:.5}});
 S(17,5.2,{gap:2,say:['총알 비','멈추면 총알도 공중에 멈춰요. 멈춰 서서 길을 찾고, 한 걸음씩 피하세요'],drop:[0,1.3],shots:[-2.34,-1.56,-.78,0,.78,1.56,2.34].map((x,i)=>({ax:'fw',x,z:1.4,a:6.9,t:4,n:2,dir:-1,ph:[0,.29,.10,.38,.19,.45,.24][i]}))});
 wall(2.4);S(9,6,{lasers:[{len:7,spin:5.6,z:1},{len:7,spin:-7.4,z:1,h:1.95}]});S(2.4,2.4,{gap:2.8,up:.6});
 S(3.2,3.2,{gap:7.4,up:.3,mot:{ax:'fw',a:5.6,t:9},carry:1,say:['걸어야 가는 발판','멈추면 발판도 멈춰요. 발판 위에서 계속 움직이며 빛을 피하세요'],shots:[{z:-3.3,h:.5,a:6.5,t:2.5,n:2},{z:0,h:1.95,a:6.5,t:2.3,n:2,dir:-1},{z:3.3,h:.5,a:6.5,t:2.5,n:2}]});S(3.4,3.4,{gap:7.3});
 S(13,3,{gap:2.6,up:.4,say:['깜빡이는 창살','꺼진 사이에 지나가세요. 멈춰 있으면 창살도 그대로예요'],gates:[0,1,2,3,4].map(i=>({z:-4.4+i*2.3,t:2.3,on:.42,ph:[0,.45,.1,.6,.25][i]}))});
 S(10,2.2,{gap:2.4,lasers:[{len:2.4,z:-2.9,a:1.2,t:3.2},{len:2.4,z:.1,a:1.2,t:3.2,ph:.33},{len:2.4,z:3.1,a:1.2,t:3.2,ph:.66}]});ceil(5.4,2.2);
 S(3,3);
 /* ── 3. 어제의 나 ── */
 Z('어제의 나','4초 전의 내가 따라와요. 그 머리를 밟고 올라가세요');
 S(8,5,{gap:2.6,up:.4});S(3,4,{gap:.05,up:3.7,t:.5});
 S(2,2,{gap:2.9,up:.6,mot:{ax:'rt',a:1.7,t:3.2}});
 /* 오르는 곳의 도는 빛은 4초나 2초마다, 단추 위는 3초마다 지나간다. 분신이 4초 늦으니, 내가 뛰어넘을 때 어제의 나도 같이 뛴다. 오르는 곳의 시간을 바꿀 때는 4를 나누는 수로.
    빛은 느릴수록, 가운데에 가까울수록 한자리에 오래 머물러서 뛰어도 못 피한다. 그래서 가운데를 발판 바깥 옆(x)에 둔다 */
 {const b=S(7,5,{gap:2.8,up:.4,say:['단추와 다리','단추 위에 머문 만큼 다리가 열려요. 빛은 그 자리에서 뛰어넘으세요'],lasers:[{len:13,spin:6,x:4}]});plate(b,'a',-2.2);S(10,1.1,{gap:1.3,k:'door',door:'a',t:.3})}
 S(6,4,{gap:1,drop:[1.8,4.4],lasers:[{len:11,spin:4,x:3.5,z:.6}]});S(2.4,3,{gap:.05,up:3.75});wall(2.4);
 S(4,4);S(1.7,1.7,{gap:3.2,up:.8});S(5.4,4.6,{gap:3,up:.4,say:['두 가지 빛','노란 빛이 지나간 다음에 어제의 나를 밟으세요'],lasers:[{len:12,spin:4,x:3.8},{len:12,spin:8,x:-3.8,h:1.95,ph:.125}]});S(2.4,2.4,{gap:.05,up:3.7});
 {const b=S(7,5,{gap:3,up:.4,lasers:[{len:13,spin:6,x:-4}]});plate(b,'b',-2.2);S(2.6,1.8,{gap:1.9,k:'door',door:'b',t:.3});S(1.8,1.8,{gap:2.7,up:.6,k:'door',door:'b',t:.3});S(1.8,1.8,{gap:2.7,up:.6,k:'door',door:'b',t:.3})}
 S(5,3.6,{gap:2.4,lasers:[{len:10.6,spin:4,x:3.3}]});S(2.4,3,{gap:.05,up:4.1});
 /* ── 4. 중력 고리 ── */
 Z('중력 고리','고리로 뛰어들면 벽이 바닥이 돼요. 지나가면 손을 떼세요');
 S(5,3.4,{gap:2,up:.5});
 ring([2.4,1,0],'f','b',1.8);p=at(0,-10,0);S(5,4.4,{gap:-2.4});     // 앞으로 떨어지기
 S(1.8,1.8,{gap:2.8,up:.8});
 ring([2.5,-6,0],'d','r',1.45,{breath:1.9,say:['숨 쉬는 고리','활짝 열렸을 때만 지나갈 수 있어요']});S(6,3,{gap:5.5,up:-2.2}); // 커졌다 작아졌다
 S(1.4,1.4,{gap:3.1,up:.9});S(3,1.8,{gap:3.2});
 ring([2.6,1,0],'f','r',1.3,{mot:{ax:'rt',a:2.4,t:2.7},say:['움직이는 고리','가까이 올 때 뛰어드세요']});p=at(0,-7,0);S(5,3,{gap:-.6}); // 옆으로 떨어지기
 S(1.6,1.6,{gap:3,up:.9,drop:[0,1.5]});
 ring([2.4,-5,0],'d','d',1.3,{fly:0,mot:{ax:'rt',a:1.2,t:3.4},say:['뒤집는 고리','지나가면 위아래가 뒤집혀요']});S(1.8,1.8,{gap:2.6,up:4,mot:{ax:'rt',a:2.3,t:3.2}}); // 떨어진 속도로 거꾸로 솟아오르기
 S(2.2,2.2,{gap:3,up:.6});
 for(const y of[-2.8,-5.6,-8.4])bar([2.5,y,0],7,6.5); // 세 빛이 나란히 한 줄로 천천히 돈다
 ring([2.5,-11.5,0],'d','r',1.8,{say:['빨간 빛 통로','빛 세 개가 나란히 돌아요. 빛 옆으로 비켜서 떨어지세요']});S(9,4.6,{gap:7.5,up:-2.6}); // 빛을 피하며 떨어지기
 S(1.4,1.4,{gap:3.1,up:.9});S(4,1,{gap:3.2});
 ring([2.4,1,0],'f','r',1.7,{say:['고리 세 개','땅을 밟지 않고 잇달아 지나가세요']});ring([2.4,-6,0],'d','f',1.4);ring([8,-1.6,0],'f','l',1.5);p=at(0,-8,0);S(3.2,3,{gap:5.1,side:-4.1});
 S(1.4,1.4,{gap:3.1,up:.9});S(1.3,1.3,{gap:1.2,up:2.6});S(3,2.4,{gap:3.2});
 /* ── 5. 검은 태양 ── */
 Z('검은 태양','뒤에서 길이 무너져요. 멈추지 말고 달리세요');
 const c0=path.length;S(6,4,{gap:2,up:.4});
 const D=(l,w,o={})=>S(l,w,{k:'dark',...o});
 D(4,2.4,{gap:2.6});D(1.8,1.8,{gap:3.2,up:.6});D(1.8,1.8,{gap:2.8,up:.7,mot:{ax:'rt',a:1.3,t:2.8}});D(7,1.4,{gap:2.6,lasers:[{len:2,z:.4}]});wall(2.2);
 D(6,2.4,{lasers:[{len:3,z:.6,a:1,t:2.4}]});D(1.6,1.6,{gap:3.6,up:.8});D(1.6,1.6,{gap:3,side:1.8});D(6,.7,{gap:2.8});
 ceil(5,2.2);D(5,2.6,{lasers:[{len:3.2,z:1.1,h:1.95}]});D(1.5,1.5,{gap:3.8,up:.6});D(1.4,1.4,{gap:1.4,up:2.5});D(3,1.8,{gap:3.2});
 ring([2.4,1,0],'f','b',2);p=at(0,-9,0);D(8,5,{gap:-3,lasers:[{len:13,spin:3.6,x:4,z:1}]});D(1.8,1.8,{gap:2.8,up:.8,mot:{ax:'rt',a:1.4,t:2.6}});D(1.5,1.5,{gap:3.2,up:.9});D(7,.9,{gap:2.8,drop:[-1.6,1.2],lasers:[{len:1.6,z:.4}]});wall(2.2);D(8,2.4,{lasers:[{len:3,z:-2},{len:3,z:2.6,h:1.95}]});D(1.8,1.8,{gap:3.8,up:.6});
 ring([2.5,-6,0],'d','f',2.1);D(10,3.8,{gap:5,up:-2.2,lasers:[{len:8.6,spin:3.6,x:-2.7}]});D(1.8,1.8,{gap:3.1,up:.8});D(1.6,1.6,{gap:2.9,up:.8,mot:{ax:'rt',a:1.4,t:2.6}});D(1.5,1.5,{gap:1.4,up:2.5});D(6,1.2,{gap:3,lasers:[{len:1.9,z:.6}]});
 const goal=S(9,9,{gap:3,up:.4,k:'goal'});
 function plate(b,id,z){const q=b.home.clone().addScaledVector(b.fw,z),g=add('plate',1.7,.14,1.7,q.clone().addScaledVector(u,.12),{plate:id});g.pid=id;plates.push(g)}
 for(const b of bodies)if(b.o.door)doors.push(b);
 // 분신: 머리 위에 설 수 있는 얇은 판
 const echo=add('echo',.95,.16,.95,V(0,-999,0),{});echo.kind='x2';echo.solid=false;
 path.forEach((b,i)=>b.next=path[i+1]);const N=path.length-1;lamps.forEach(L=>L.h=L.b.path/N*100);
 const W={void:true,bodies,path,drops,lamps,rings,kills,plates,doors,echo,zones,c0,goal,ship:goal,winds:[],grav:null,top:100,N,spawn:spawn2,pre,mid,post,setF,front:0,rate:0,open:{}};
 /* 고리 앞 발판: 뛰어야 하는 고리인지, 발밑에 있어 떨어져야 하는 고리(drop)인지 */
 W.tips=path.filter(b=>b.o.say).map(b=>({from:b.path,drop:false,say:b.o.say}));for(const r of rings){r.drop=r.n.dot(path[r.from].up)<-.7;if(!W.tips.some(t=>t.from===r.from))W.tips.push({from:r.from,drop:r.drop,say:r.o.say})}
 return W}

/* ── 틀 ── */
const _q=new T.Quaternion(),_v=V(),_w=V(),_m=V(),_n=V();
const F=S=>S.F;
function setF(W,S,q,p){S.F.q.copy(q).normalize();S.F.p.copy(p);setFrame(S.F);for(const b of W.bodies){place(b);b.old.copy(b.inv)}W.rev=(W.rev|0)+1}
const loc=(S,P,o)=>o.copy(P).sub(S.F.p).applyQuaternion(_q.copy(S.F.q).invert());
export const toFrame=(S,l,o)=>o.copy(l).applyQuaternion(S.F.q).add(S.F.p);
function spawn2(W,S){S.F??={q:new T.Quaternion(),p:V()};const L=W.lamps[S.cp];_q.setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(L.up,L.fw),L.up,L.fw)).invert();
 const q=_q.clone(),p=V();S.turn=null;S.tr=[];S.et=0;S.chase=0;S.fr=0;S.lp=0;W.gap=9;S.tf=1;S.trig=null;for(const b of W.bodies){if(b.name==='dark'||b.path>=W.c0){b.ft=0;b.solid=true;b.pos.copy(b.home)}if(b.o.door)b.solid=false}W.echo.solid=false;W.echo.pos.set(0,-999,0);for(const k in W.open)W.open[k]=0;
 setF(W,S,q,p);motion(W,S);toFrame(S,L.pos,S.p);S.p.y+=.02;S.v.set(0,0,0);S.g=L.b;S.climb=null;S.peak=S.p.y;S.base=S.p.y;S.air=0;S.fly=0;S.lt=0;S.fl=0;S.face=0;S.side0=null;S.prog??=0;S.gp=L.b.path;S.ring=null;S.raft=null}
/* ── 움직이는 것들: 별의 좌표에서 자리를 정한다 ── */
/* 고리도 움직인다: mot 은 좌우로, breath 는 한 번 열리고 닫히는 시간(초). 닫혀 있으면(shut) 지나가도 소용없다 */
function rings(W,S){for(const r of W.rings){const m=r.o.mot,b=r.o.breath;if(m)r.pos.copy(r.home).addScaledVector(r[m.ax==='up'?'vu':m.ax],Math.sin((S.t/m.t+(m.ph||0))*6.2832)*m.a);if(b){const k=Math.sin(S.t/b*6.2832);r.rad=r.r0*Math.max(.12,k);r.shut=k<.3}}}
function motion(W,S){rings(W,S);for(const b of W.bodies){const m=b.o.mot;if(!m)continue;if(m.blink){const k=S.t/m.blink+m.ph,e=k-Math.floor(k);b.off=e>=m.on;b.lit=b.off?(e-m.on)/(1-m.on):1-(e/m.on)**3*.8;continue}if(m.saw){const k=S.t/m.t+m.ph,e=(k-Math.floor(k))*2-1;b.e=Math.min(1,(1-Math.abs(e))*Math.abs(m.a)/.9);b.pos.copy(b.home).addScaledVector(b[m.ax],e*m.a);if(!b.shot)place(b);continue}if(m.spin)b.q.copy(b.q0).premultiply(_q.setFromAxisAngle(b.up,(S.t/m.spin+m.ph)*6.2832));else b.pos.copy(b.home).addScaledVector(b[m.ax==='up'?'up':m.ax==='fw'?'fw':'rt'],Math.sin((S.t/m.t+(m.ph||0))*6.2832)*m.a);place(b)}}
function pre(W,S,dt){ // 멈춘 시간: 내가 빠를수록 시간이 빨리 흐른다
 const sp=S.climb?1:S.g?Math.hypot(S.v.x,S.v.z)/RUN:Math.max(Math.hypot(S.v.x,S.v.z)/RUN,Math.min(1,Math.abs(S.v.y)/5)),on=W.lamps[S.cp].b.zone===1&&!S.done,t=on?cl(sp,.02,1):1;S.tf=t;S.t+=dt*(t-1)}
function begin(W,S,up,fw,o={}){const F=S.F,a=V().copy(up).applyQuaternion(F.q);if(a.y>.99)return;const R=new T.Quaternion();if(a.y<-.99){const x=V().copy(fw).applyQuaternion(F.q);R.setFromAxisAngle(x.setY(0).normalize(),Math.PI)}else R.setFromUnitVectors(a,UP);
 if(o.nf){/* 고리를 지나도 가던 쪽이 화면의 앞이 되게 */const x=V().copy(fw).applyQuaternion(F.q),y=V().copy(o.nf).applyQuaternion(F.q).applyQuaternion(R);R.premultiply(new T.Quaternion().setFromAxisAngle(UP,Math.atan2(x.x,x.z)-Math.atan2(y.x,y.z)))}
 const C=S.p.clone();C.y+=PH/2;S.turn={t:0,q0:F.q.clone(),p0:F.p.clone(),R,C,v:o.keep?S.v.clone().applyQuaternion(R):V(S.v.x*.6,-1,S.v.z*.6),keep:o.keep,fly:o.fly||0};S.v.set(0,0,0);S.climb=null;S.g=null;S.raft=null;S.ev.push(['turn',!!o.keep])}
const _R=new T.Quaternion(),ID=new T.Quaternion();
function mid(W,S,I,dt){
 if(S.turn){const k=S.turn;k.t+=dt/(k.keep?.32:TURN);motion(W,S);const e=sm(Math.min(1,k.t));_R.copy(ID).slerp(k.R,e);const q=_R.clone().multiply(k.q0),p=k.p0.clone().sub(k.C).applyQuaternion(_R).add(k.C);setF(W,S,q,p);S.air+=dt;S.peak=S.p.y;
  if(k.t>=1){S.turn=null;S.v.copy(k.v);S.base=S.p.y;S.coy=0;S.buf=0;S.cut=false;S.fly=k.fly;S.side0=null;S.trig=null}return true}
 motion(W,S);/* 걸어야 가는 발판: 뛰어올라도 발판과 같이 간다 */if(S.g)S.raft=S.g.o?.carry?S.g:null;else if(S.raft&&!S.climb)S.p.applyMatrix4(S.raft.old).applyMatrix4(S.raft.m);const Z=W.lamps[S.cp].b.zone;
 // 빨간 빛
 let hit=false;for(const b of W.kills){if(b.shot){/* 총알은 많으니 가까이 온 것만 자세히 본다 */_w.copy(b.pos).applyQuaternion(S.F.q).add(S.F.p);if(Math.abs(_w.x-S.p.x)>1.2||Math.abs(_w.z-S.p.z)>1.2||_w.y<S.p.y-1||_w.y>S.p.y+PH+1)continue;place(b)}if(b.off||b.box.min.x>S.p.x+PR||b.box.max.x<S.p.x-PR||b.box.min.z>S.p.z+PR||b.box.max.z<S.p.z-PR||b.box.min.y>S.p.y+PH||b.box.max.y<S.p.y)continue;capsule(b,S.p,()=>{hit=true;return null});if(hit)break}
 if(hit&&!S.done){die(W,S,'laser');return true}
 // 화살표 발판
 const g=S.g;if(g&&g.turn){begin(W,S,g.turn,g.fw);if(S.turn)return true}
 // 고리
 for(const r of W.rings){toFrame(S,r.pos,_v);_n.copy(r.n).applyQuaternion(S.F.q);_w.copy(S.p);_w.y+=PH/2;_w.sub(_v);const d=_w.dot(_n),pd=r.d??d;r.d=d;if(r.rv!==W.rev){r.rv=W.rev;continue}if(pd<0&&d>=0&&!r.shut&&_w.addScaledVector(_n,-d).length()<r.rad){begin(W,S,r.up,r.fw,{keep:1,nf:r.nf,fly:r.o.fly??(_n.y<-.7?.55:0)});if(S.turn){S.ring=r;return true}}}
 // 4초 전의 나
 S.et+=dt;if(S.et>=1/60){S.et-=1/60;const l=loc(S,S.p,V()),up=V(0,1,0).applyQuaternion(_q.copy(S.F.q).invert());S.tr.push({p:l,u:up,f:S.face,v:S.v.clone(),g:!!S.g,a:S.air,c:!!S.climb});if(S.tr.length>DELAY*60+1)S.tr.shift()}
 const E=W.echo,old=S.tr.length>DELAY*60?S.tr[0]:null;S.ec=Z===2?old:null;
 if(S.ec){E.pos.copy(old.p).addScaledVector(old.u,1.4);E.q.copy(E.q0).premultiply(_q.setFromUnitVectors(E.up,old.u));place(E);const top=toFrame(S,E.pos,_v).y;E.up2=_w.copy(old.u).applyQuaternion(S.F.q).y>.9;E.solid=E.up2&&S.p.y>top-.10&&S.v.y<=.5}else E.solid=false;
 // 단추와 다리
 for(const b of W.plates){let on=S.g===b;if(S.ec&&S.ec.p.distanceTo(b.home)<1.05)on=true;const w=W.open[b.pid]||0;W.open[b.pid]=on?.55:/* 빛을 뛰어넘는 동안에는 닫히지 않게 */Math.max(0,w-dt);if(on&&!w)S.ev.push(['plate',b])}
 for(const b of W.doors)b.solid=(W.open[b.o.door]||0)>0;
 // 무너지는 길
 if(Z===4&&!S.done){const c=W.lamps[S.cp].b.path;if(S.g&&S.g.path>=c)S.lp=S.g.path;if(!S.chase){if(S.g&&S.g.path>c){S.chase=1e-6;S.fr=c-1;S.ev.push(['chase'])}}else{S.chase+=dt;/* 내가 앞서갈수록 빨라져서 늘 바로 뒤에 붙는다. 느린 사람에게는 기본 속도 */const gap=S.lp-S.fr;S.fr+=dt*Math.min(2.2,(W.rate||(S.hard?.74:.6))+.5*Math.max(0,gap-1.6))}W.front=S.chase?S.fr:-1;W.gap=S.chase?S.lp-S.fr:9;for(let i=c;i<W.N;i++){const b=W.path[i];if(!b.ft&&W.front>=i){b.ft=1e-6;S.ev.push(['crumble',b])}if(b.ft>0){b.ft+=dt;const k=b.ft-.35;if(k>0){b.solid=k<.12;b.pos.copy(b.home).addScaledVector(b.up,-7*k*k)}place(b)}}}else W.front=-1,W.gap=9;
 return false}
function die(W,S,why){S.falls++;if(S.hard&&!S.prac){S.cp=0;S.prog=0}/* 죽으면 맨 처음부터. 개발자 버전의 골라 시작한 판만 마지막 등불에서 */spawn2(W,S);S.ev.push(['back',why])}
function post(W,S){if(S.g){S.base=S.p.y;if(S.g.path!=null){if(S.g.path!==S.gp){S.gp=S.g.path;const t=W.tips.find(t=>t.from===S.gp);if(t&&!W.lamps.some(L=>L.b===S.g))S.ev.push(['tip',t])}S.prog=Math.max(S.prog,S.g.path);S.max=Math.max(S.max,S.prog/W.N*100)}}else S.base=Math.max(S.base,S.climb?S.p.y:-1e9);
 loc(S,S.p,_v);_v.addScaledVector(_w.set(0,.75,0).applyQuaternion(_q.copy(S.F.q).invert()),1);W.drops.forEach((d,i)=>{if(!S.drops[i]&&d.distanceTo(_v)<1.15){S.drops[i]=true;S.ev.push(['drop',S.p.clone().setY(S.p.y+.8)])}});
 if(!S.done&&S.p.y<S.base-(S.ring?17:13))die(W,S,'fall')}
