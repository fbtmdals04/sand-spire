/* 3장 "번개승탑": 비 오는 밤, 불 꺼진 도시의 지붕 위를 달려 꼭대기 피뢰침까지 간다. 멈추지 않고 달리는 장.
   벽 달리기(walls), 빛나는 레일(rails), 가속 발판(boosts), 달리는 열차와 승강기(mv), 번개 맞은 자리(zaps).
   떨어지면 마지막 등불에서 바로 다시 달리고 시계는 멈추지 않는다.
   움직이는 것은 모두 '내가 그 자리에 온 때'부터 움직인다(S.gt). 그래서 기다릴 일이 없고, 몇 번을 해도 똑같이 움직인다 */
import * as T from './three.bundle.js';
import {place,setFrame,PR,PH} from './world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);
export const RUN3=6.8,FAST=13.5; // 그냥 달리기, 가장 빠를 때
const JMP=8.3,G=21,WV=8.8; // 점프, 중력, 벽 달리기 빠르기
const lib={},unit=(w,d,l)=>{const k=[w,d,l].map(x=>x.toFixed(2)).join();if(lib[k])return lib[k];const g=new T.BoxGeometry(w,d,l).translate(0,-d/2,0),cg=new T.BufferGeometry();cg.setAttribute('position',g.attributes.position);cg.setIndex(g.index.clone());const bvh=new T.MeshBVH(cg,{maxLeafTris:6});g.computeBoundingBox();return lib[k]={geo:g,bvh,size:[w,d,l],box:g.boundingBox.clone()}};

export function buildWorld3(){
 const bodies=[],path=[],walls=[],rails=[],kills=[],zaps=[],boosts=[],lamps=[],drops=[],line=[],plan=[],movers=[],props=[];
 let x=0,y=0,z=0,h=0,zone=0,nextLamp=null,len=0;/* 거북이: 자리와 바라보는 쪽. 앞은 (sin h, cos h) */
 const at=(r,u,f)=>V(x-Math.cos(h)*r+Math.sin(h)*f,y+u,z+Math.sin(h)*r+Math.cos(h)*f),adv=f=>{x+=Math.sin(h)*f;z+=Math.cos(h)*f};
 const fw=()=>V(Math.sin(h),0,Math.cos(h)),rt=()=>V(-Math.cos(h),0,Math.sin(h));
 /* 길의 뼈대: 지금까지 온 거리와 얼마나 떨어지면 끝인지를 잰다 */
 const mark=p=>{const a=line.at(-1);if(a)len+=a.p.distanceTo(p);line.push({p:p.clone(),s:len,y:p.y})};
 function box(name,w,d,l,c,o={}){const q=new T.Quaternion().setFromAxisAngle(UP,h+(o.yaw||0)),b={i:bodies.length,name,p:unit(w,d,l),s:1,s0:1,o,pos:c.clone(),home:c.clone(),q,q0:q.clone(),m:new T.Matrix4(),inv:new T.Matrix4(),old:new T.Matrix4(),box:new T.Box3(),solid:true,ft:0,ax:fw(),fw:fw(),rt:rt(),zone,dim:[w,d,l],kind:o.kind||''};
  if(!/^(roof|tower)$/.test(name))b.snd='metal';if(o.mv){b.kind='mv';b.mv=o.mv;movers.push(b)}setFrame(null);place(b);b.old.copy(b.inv);bodies.push(b);return b}
 /* 지붕 하나: w 너비, l 길이, gap 틈, up 높이차, side 오른쪽으로, d 아래로 얼마나 깊은 건물인지 */
 function R(w,l,o={}){if(o.gap)adv(o.gap);y+=o.up||0;const c=at(o.side||0,0,l/2),b=box(o.k||'roof',w,o.d||34,l,c,o);b.path=path.length;path.push(b);b.li=line.length;
  if(nextLamp){lamps.push({b,name:nextLamp[0],tip:nextLamp[1],sub:nextLamp[2],zone,pos:at(o.side||0,.02,o.sp||Math.min(3,l*.3)),h:0,face:h,li:line.length,pl:plan.length});nextLamp=null}
  mark(at(o.side||0,0,Math.min(1,l/2)));
  for(const[f,hw,hh,sd]of o.hur||[]){box('unit',hw||w-.6,hh||.6,.5,at((o.side||0)+(sd||0),hh||.6,f),{});plan.push({a:'jump',p:at((o.side||0)+(sd||0),0,f-1.9),to:at((o.side||0)+(sd||0),0,f+3.2)})}
  for(const[pw,ph,plen,pr,pf]of o.prop||[])box('unit',pw,ph,plen,at((o.side||0)+pr,ph,pf),{});
  if(o.boost){const f=o.boost;boosts.push({c:at(o.side||0,0,f),f:fw(),r:rt(),hw:1.5,hl:2.1,b});plan.push({a:'run',p:at(o.side||0,0,f-2.4)})}
  if(o.zap){const[f,zl]=o.zap;zaps.push({c:at(o.side||0,0,f),f:fw(),r:rt(),hw:w/2-.3,hl:zl/2,b,roof:1});plan.push({a:'jump',p:at(o.side||0,0,f-zl/2-1.1),to:at(o.side||0,0,f+zl/2+2.4)})}
  if(o.drop)drops.push(at((o.side||0)+(o.drop[0]||0),o.drop[1]??.1,o.drop[2]??l/2));
  adv(l);mark(at(o.side||0,0,-Math.min(1,l/2)));b.end=at(o.side||0,0,0);return b}
 /* 지붕 위에서 방향 바꾸기 */
 function turn(deg){const b=path.at(-1),[w,,l]=b.dim;adv(-l/2);h-=deg*Math.PI/180;adv((Math.abs(deg)>45?w:l)/2);b.end=at(0,0,0);return b}
 /* 지난 발판 끝에서 뛰기 */
 const hop=(to,lead=.35,side=0)=>plan.push({a:'jump',p:at(side,0,-lead),to});
 /* 벽 달리기: sd 1 오른쪽 벽, -1 왼쪽 벽. off 가운데에서 벽까지. 벽은 [lo,hi] 높이까지 있다 */
 function Wl(L,sd,off,o={}){const g=o.gap||0,lo=o.lo??-3,hi=o.hi??4.6,p=at(sd*off,0,g),n=rt().multiplyScalar(-sd),t=fw(),w={i:walls.length,p,n,t,L,y0:y+lo,y1:y+hi,sd,zone,li:line.length,zap:null};
  box('panel',.5,hi-lo,L,at(sd*(off+.25),hi,g+L/2),{wall:1}).w=w;walls.push(w);if(o.zap){const[s,zl,per,on,ph]=o.zap;w.zap={s,zl,per,on,ph};kills.push({c:at(sd*(off-.25),(lo+hi)/2,g+s),f:fw(),r:rt(),hx:.3,hy:(hi-lo)/2,hz:zl/2,per,on,ph:ph||0,lit:0,zone,wall:w})}
  mark(at(sd*(off-.35),0,g+.5));adv(g+L);mark(at(sd*(off-.35),0,-.5));return w}
 /* 레일: 거북이 자리에서 본 [오른쪽, 위, 앞] 점들을 부드럽게 잇는다 */
 function Rl(pts,o={}){const c=new T.CatmullRomCurve3((o.abs?pts:pts.map(p=>at(...p))),false,'centripetal'),L=c.getLength(),n=Math.ceil(L/.5),P=[],D=[],bx=new T.Box3();c.arcLengthDivisions=Math.max(200,n*2);c.updateArcLengths();for(let i=0;i<=n;i++){const p=c.getPointAt(i/n);P.push(p);bx.expandByPoint(p)}for(let i=0;i<=n;i++)D.push(P[Math.min(n,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize());
  const r={i:rails.length,P,D,L,n,box:bx.expandByScalar(2.5),v:o.v||12,kick:o.kick||0,zone,zaps:[],blocks:[],li:line.length,main:!o.alt};rails.push(r);
  for(const[u,zl]of o.zap||[])r.zaps.push({u0:u-zl/2,u1:u+zl/2,r});for(const u of o.block||[])r.blocks.push(u);
  if(!o.alt){for(let i=0;i<n;i+=8)mark(P[i]);mark(P[n])}for(const[u,up,sd]of o.drop||[]){const i=Math.round(u/L*n);drops.push(P[i].clone().add(V(0,up,0)).addScaledVector(V(-D[i].z,0,D[i].x),sd||0))}
  return r}
 const end=(r,o={})=>{const p=r.P.at(-1),d=r.D.at(-1);x=p.x;y=p.y;z=p.z;h=Math.atan2(d.x,d.z)+(o.turn||0)*Math.PI/180;if(o.snap)h=Math.round(h/(Math.PI/2))*Math.PI/2};
 const Z=(name,tip)=>{zone=lamps.length?lamps.at(-1).zone+1:0;nextLamp=[name,tip,0]},C=(name,tip)=>{nextLamp=[name,tip,1]};

 /* ── 1. 비 오는 옥상 ── */
 y=40;Z('비 오는 옥상','멈추지 말고 달리세요. 빠를수록 멀리 뛰어요');
 R(13,21,{sp:4,hur:[[14,6,.7]],prop:[[3,1.6,2.4,-4.6,9],[2.2,2.4,2.2,4.9,17],[1.4,1.1,4,5.2,6]]});hop(at(0,-.8,5.4));
 R(11,17,{gap:4.2,up:-.8,hur:[[6,10.4,.55]],boost:12.6,prop:[[2,1.3,2,-4.2,12.5]]});hop(at(0,-1.4,11.5));
 R(12,15,{gap:8.6,up:-1.4,zap:[9.2,3.4],prop:[[2.4,1.8,2.4,4.4,3.4],[1.6,1.2,1.6,-4.8,13]],drop:[-3.2,.1,12.6]});hop(at(0,2.1,3),1.1);
 R(8,8,{up:2.1,d:36});hop(at(0,.2,5));
 R(13,13,{gap:4,up:.2,prop:[[2.6,1.7,2.6,-4.6,9.6],[1.3,.9,3,-5.4,3.4]]});turn(90);
 C('모퉁이 옥상','빛나는 벽에 붙으면 달릴 수 있어요. 점프로 떼어 내세요');
 hop(at(0,0,5.6));R(8,9,{gap:4.3,up:0});hop(at(1.1,1.2,2.6),.35,0);
 {const w=Wl(13,1,1.7,{gap:.8});plan.push({a:'wall',w,s:12.2,to:at(0,-.3,4.5)})}
 R(8,10,{gap:2.6,up:-.3,hur:[[5.5,7.4,.6]]});hop(at(-1.1,1.1,2.6));
 {const w=Wl(13,-1,1.7,{gap:.8});plan.push({a:'wall',w,s:12.2,to:at(0,-1,5)})}drops.push(at(0,.4,1.6));
 R(9,13,{gap:3.2,up:-1,boost:8.2});hop(at(0,-7.5,14));

 /* ── 2. 네온 골목 ── */
 Z('네온 골목','벽에서 벽으로. 앞을 보고 달리다가 벽이 끝나기 전에 뛰세요');
 R(10,15,{gap:10.5,up:-7.5,sp:3,prop:[[2,1.4,2.4,-3.8,10.5]]});turn(-90);R(4.7,7,{gap:0,up:0,d:10});plan.push({a:'run',p:at(-.4,0,-6)});
 const tower=(f,l,sd,w=13,hi=34)=>box('tower',w,90,l,at(sd*(2.92+w/2),hi,f),{soft:1});
 tower(46,104,-1);tower(46,104,1);hop(at(-2,1,3.4),.35,-1.3);
 {const a=Wl(9,-1,2.42,{gap:1.2});const b0=at(2.2,1,5.4);plan.push({a:'wall',w:a,s:8.2,to:b0});const b=Wl(9.5,1,2.42,{gap:1.6});plan.push({a:'wall',w:b,s:8.7,to:at(-2.2,1,5.4)});const c=Wl(9.5,-1,2.42,{gap:1.6});drops.push(at(-1.2,2.6,-5));plan.push({a:'wall',w:c,s:8.7,to:at(0,-.4,5)})}
 R(4.2,4,{gap:2.8,up:-.6,d:.7,k:'sign'});
 let ps=0;for(const[sd,u,f]of[[1.1,1.35,1.9],[-1.1,1.4,1.5],[1.1,1.4,1.5],[-1.1,1.4,1.5]]){hop(at(sd,u,f+1.1),.3,ps*.8);ps=sd;R(2.3,2.3,{gap:f,up:u,side:sd,d:.45,k:'sign',kind:sd>0&&u>1.38?'fall':''})}
 hop(at(0,1.2,4),.3,-.8);C('골목 발코니','빨갛게 켜진 벽에 닿으면 안 돼요. 꺼질 때 맞춰 뛰세요');
 R(4.7,7,{gap:2,up:1.2,d:1.1,k:'sign',sp:2});hop(at(-2,1,3.4),.35,-1.3);
 {const a=Wl(13,-1,2.42,{gap:1.2,zap:[7.4,2.2,1.5,.55,.1]});plan.at(-1).wait={k:kills.at(-1),d:1.05};plan.push({a:'wall',w:a,s:12,to:at(2.2,1,5.4)});const b=Wl(13,1,2.42,{gap:1.8,zap:[7,2.2,1.5,.55,.05]});plan.push({a:'wall',w:b,s:12,to:at(0,-.6,5)})}
 R(4.6,13,{gap:3,up:-.8,d:1.4,k:'sign',boost:9});hop(at(0,-4.5,13));

 /* ── 3. 달리는 열차 ── */
 Z('달리는 열차','열차가 오면 올라타세요. 빨간 가로대는 뛰어넘고, 막힌 터널이 나오면 옆 열차로');
 {const st=R(11,22,{gap:10.2,up:-4.5,sp:5,prop:[[2.4,2.4,5,-4,7]]}),X0=5.5+.55+1.45,X1=X0+3.95,top=-1.5,v=13.2;adv(-22);/* 역 지붕의 뒤쪽 끝이 선로의 0 */
  const o0=at(0,0,0),ff=fw(),rr=rt(),pt=(r,u,f)=>o0.clone().addScaledVector(rr,r).addScaledVector(ff,f).setY(o0.y+u);
  const P=27,cars=[];for(const[tr,off,lag]of[[X0,2,0],[X1,14,0]])for(let k=0;k<3;k++)for(let c=0;c<3;c++){const H=pt(tr,top,0),q=box('car',2.9,3.1,15,H,{mv:(b,S)=>{const t=S.gt.train<0?-1:(S.t-S.gt.train+k*9)%P,f=t<0?-400:-36+off+v*t-c*16.2;b.pos.copy(H).addScaledVector(ff,f);b.f=f}});q.track=tr===X0?0:1;q.car=c;cars.push(q)}
  const bar=(tr,f,w,x0,u,hh,name='bar')=>kills.push({c:pt(tr+x0,top+u,f),f:ff.clone(),r:rr.clone(),hx:w/2,hy:hh/2,hz:.18,lit:1,zone,name,track:tr===X0?0:1});
  bar(X0,66,3.1,0,.5,.34);bar(X0,98,3.1,0,.5,.34);bar(X0,136,3.3,0,1.2,3.4,'tunnel');
  bar(X1,152,1.5,-.85,1.1,2.4,'half');bar(X1,178,1.5,.85,1.1,2.4,'half');bar(X1,203,3.1,0,.5,.34);bar(X1,252,3.3,0,1.2,3.4,'tunnel');
  drops.push(pt(X0-.9,top+1.5,82),pt(X1+.9,top+1.2,165));
  plan.push({a:'train',cars,X0,X1,o0,ff,rr,top,n:[[0,66],[0,98],['t',136],['l',152],['r',178],[1,203]],out:[X1+1.45+.5,top+.9,216,26]});
  W3.track={o0,ff,rr,X0,X1,top,len:262};
  const Xm=(X0+X1)/2;box('bed',8.6,1.3,372,pt(Xm,top-3.35,126),{dead:1,hide:1});box('tunnel',3.7,7.2,124,pt(X0,top+4.1,198.2),{hide:1});box('tunnel',3.7,7.2,60,pt(X1,top+4.1,282.2),{hide:1});for(let f=24;f<=216;f+=12)mark(pt(f<118?X0:X1,top,f));
  x=o0.x+rr.x*(X1+1.45+.55+5)+ff.x*214;z=o0.z+rr.z*(X1+1.45+.55+5)+ff.z*214;y=o0.y+top+.9;st.train=1}

 /* ── 4. 하늘 전선 ── */
 Z('하늘 전선','빛나는 레일에 뛰어 타세요. 점프는 그대로, 옆으로 밀며 점프하면 옆 레일로');
 R(10,26,{sp:15,prop:[[2.2,1.8,3,3.4,7]]});hop(at(0,.4,3),.5);
 {const r=Rl([[0,.1,.6],[0,-.1,8],[3,-3.4,22],[10,-7.6,38],[16,-8.8,54],[16,-7.6,72],[16,-7.2,84]],{v:13,drop:[[40,1.7]]});plan.push({a:'rail',r,u:r.L,to:null});end(r,{snap:1})}
 {const mk=(s,blk,o={})=>Rl([[s,-1.1,6],[s,-1.5,16],[s,-1.9,40],[s,-1.4,64],[s,-1,98]],{v:13,block:blk,alt:s!==0,...o}),a=mk(-3.1,[[34,1],[70,0]]),b=mk(0,[[20,0],[50,1]]),c=mk(3.1,[[34,0],[50,1]],{drop:[[74,1.7]]});
  plan.push({a:'rails',R:[a,b,c]});end(b,{snap:1})}
 C('전선 갈림길','번개가 레일을 때리면 그 자리를 뛰어넘으세요');
 R(11,13,{gap:3,up:-1.2,side:0,prop:[[2.2,1.5,2.2,-4,9.5]]});hop(at(0,.3,3),.5);
 /* 큰 탑을 한 바퀴 감고 오르는 레일 */
 const TR=23,tc=at(-TR,0,44);{const p=[at(0,.1,.6),at(0,.1,12),at(0,.5,28)],a0=Math.atan2(-Math.cos(h)*-1,0);const e=rt(),f=fw(),N=20;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2*.96;p.push(tc.clone().addScaledVector(e,Math.cos(a)*TR).addScaledVector(f,Math.sin(a)*TR).setY(y+1.4+i/N*27))}
  const r=Rl(p,{abs:1,v:14,zap:[[40,5],[74,5.4],[101,5.4],[134,5.4]],drop:[[87,1.7]],kick:5});plan.push({a:'rail',r,u:r.L,to:null});end(r);W3.helix=r}
 W3.tower={c:tc.clone(),r:TR,y:y};{const q=box('mega',26,150,26,tc.clone().setY(y+42),{yaw:Math.PI/4,hide:1});q.dim=[26,150,26]}

 /* ── 5. 번개 첨탑 ── */
 Z('번개 첨탑','승강기에 오르면 바로 움직여요. 내려오는 빛 사이의 빈 쪽으로 피하세요');
 R(8,9,{gap:3.4,up:.2,d:5,k:'deck'});plan.push({a:'run',p:at(0,0,-1)});
 {const H=at(0,0,3.3),up=46,vv=7.3,lift=box('lift',6,.7,6,H,{mv:(b,S)=>{const t=S.gt.lift<0?0:S.t-S.gt.lift-.5,a=t<=0?0:t<1?vv*t*t/2:vv*(t-.5),e=up-a;b.pos.copy(H);b.pos.y+=e<vv*.5?Math.min(up,up-Math.max(0,vv*.5-(t-(up/vv))*vv*.5)*.0-0):a;b.pos.y=H.y+Math.min(up,a);b.lv=t>0&&a<up?vv:0}});lift.path=path.length;path.push(lift);lift.li=line.length;mark(H);
  const ro=rt(),fo=fw(),bm=(u,k)=>{const s=k[0]==='x'?1:0,d=k[1]==='+'?1:-1;kills.push({c:H.clone().addScaledVector(s?ro:fo,d*1.5).setY(H.y+u),f:fo.clone(),r:ro.clone(),hx:s?1.5:3,hy:.12,hz:s?3:1.5,lit:1,zone,name:'beam'})};
  const B=[[12,'x+'],[19.5,'x-'],[26.5,'z+'],[33,'x+'],[39.5,'x-']];for(const[u,k]of B)bm(u,k);plan.push({a:'lift',b:lift,H,ro,fo,B,up});W3.lift={H,up,ro,fo};y+=up;mark(H.clone().setY(y));adv(6.6)}
 drops.push(at(-2.2,-17,-3.3));
 C('꼭대기 공사장','밟으면 무너지는 발판이에요. 멈추지 마세요');
 R(7,8,{up:0,d:1.2,k:'deck',sp:2});
 ps=0;for(const[sd,g,u]of[[0,3.2,.5],[2.2,2.9,.6],[0,3,.6],[-2.2,2.9,.5]]){hop(at(sd,u,g+1.4),.3,ps*.8);ps=sd;R(2.7,2.9,{gap:g,up:u,side:sd,d:.4,k:'scaf',kind:'fall'})}
 hop(at(0,.5,5),.3,-1.7);R(6,12,{gap:3.2,up:.4,d:1.4,k:'deck',boost:8});hop(at(1.2,1.2,9.5),.35,.5);
 {const a=Wl(12,1,1.6,{gap:6.6});plan.push({a:'wall',w:a,s:11.2,to:at(-2,1,5.4)});const b=Wl(11,-1,3.2,{gap:1.7});drops.push(at(-.6,2.4,-5));plan.push({a:'wall',w:b,s:10.2,to:at(0,-.5,5)})}
 C('피뢰침 아래','마지막이에요. 번개보다 빨리 꼭대기까지');
 R(9,12,{gap:3,up:-.4,d:3,k:'deck'});hop(at(0,.3,3),.5);
 {const ar=8.2,ac=at(-ar,0,20),e=rt(),f=fw(),p=[at(0,.1,.6),at(0,.2,9)],N=34,tn=2.08;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2*tn;p.push(ac.clone().addScaledVector(e,Math.cos(a)*ar).addScaledVector(f,Math.sin(a)*ar).setY(y+.9+i/N*27))}for(const[da,rr,u]of[[.55,7,28.8],[1.25,3.4,29.2]]){const a=Math.PI*2*tn+da;p.push(ac.clone().addScaledVector(e,Math.cos(a)*rr).addScaledVector(f,Math.sin(a)*rr).setY(y+u))}
  const r=Rl(p,{abs:1,v:13.5,zap:[[36,4.6],[54,4.6],[70,4.6],[85,4.6],[104,4.6]],kick:0});plan.push({a:'rail',r,u:r.L,to:ac.clone()});W3.pole={c:ac,y0:y,y1:y+28,r:ar};end(r);
  x=ac.x;z=ac.z;y=W3.pole.y1;h=0;adv(-5)}
 const goal=R(10,10,{d:1.2,k:'goal'});
 const W={ch:3,void:true,run:RUN3,bodies,path,walls,rails,kills,zaps,boosts,movers,lamps,drops,line,plan,winds:[],grav:null,tips:[],top:100,len,N:len,goal,ship:null,tower:W3.tower,track:W3.track,lift:W3.lift,pole:W3.pole,spawn:spawn3,mid,post};
 for(const L of lamps)L.h=line[L.li].s/len*100;path.forEach((b,i)=>b.next=path[i+1]);return W}
const W3={};

/* ── 규칙 ── */
const q0=V(),q1=V(),q2=V();
function spawn3(W,S){const L=W.lamps[S.cp];setFrame(null);S.p.copy(L.pos);S.v.set(0,0,0);S.g=L.b;S.gp=L.b;S.climb=null;S.peak=S.p.y;S.air=0;S.face=L.face;S.fl=0;S.fly=0;S.lt=0;S.mom=W.run;S.bx=S.bz=0;S.vx=S.vy=S.vz=0;S.wj=0;S.rc=0;S.rl=null;S.lw=null;S.lwT=-9;S.rail=null;S.ru=S.rv=S.rh=S.rvy=0;S.wr=null;S.bo=0;S.pi=L.li;S.prog=W.line[L.li].s;S.coy=S.buf=0;S.gt={train:-1,lift:-1,z:S.t};S.wt=0;S.wall=false;
 for(const b of W.bodies)if(b.kind==='fall'){b.ft=0;b.solid=true;b.pos.copy(b.home);place(b)}for(const z of W.zaps)z.on=0;for(const r of W.rails)for(const k of r.zaps)k.on=0;if(L.b.train)S.gt.train=S.t;move(W,S)}
function die(W,S,why){S.falls++;spawn3(W,S);S.ev.push(['back',why])}
function move(W,S){for(const b of W.movers){b.old.copy(b.inv);b.mv(b,S);place(b)}}
const velAt=(b,P,dt,o)=>o.copy(P).applyMatrix4(b.old).applyMatrix4(b.m).sub(P).divideScalar(dt);
/* 레일 위 u 미터 자리 */
export function railAt(r,u,p,d){const f=cl(u/r.L,0,1)*r.n,i=Math.min(r.n-1,f|0),t=f-i;p.lerpVectors(r.P[i],r.P[i+1],t);if(d)d.lerpVectors(r.D[i],r.D[i+1],t).normalize();return p}
const flat=S=>Math.hypot(S.v.x,S.v.z);

/* 레일이나 벽을 타는 동안은 여기서 움직인다(보통 걸음은 건너뛴다) */
function mid(W,S,I,dt){W.dt=dt;move(W,S);S.wj=Math.max(0,S.wj-dt);S.rc=Math.max(0,S.rc-dt);S.bo=Math.max(0,S.bo-dt);
 for(const k of W.kills)if(k.per){const t=((S.t-S.gt.z+k.ph)%k.per+k.per)%k.per;k.lit=t<k.on?1:0;k.pre=k.lit?0:cl(1-(k.per-t)/.4,0,1)}
 const P=S.p,v=S.v;
 if(S.rail){S.buf=I.jp?.16:S.buf-dt;const r=S.rail;S.rv+=(r.v-S.rv)*Math.min(1,dt*1.6);S.ru+=S.rv*dt;railAt(r,S.ru,q0,q1);const hl=Math.hypot(q1.x,q1.z)||1,rx=-q1.z/hl,rz=q1.x/hl,lat=I.x*rx+I.z*rz;
  let out=false;if(S.buf>0&&S.rh<=0){S.buf=0;S.rvy=JMP;S.rh=.001;S.cut=true;S.ev.push('jump');S.ht=0}
  if(S.rh>0){S.ht+=dt;if(S.cut&&S.rvy>0&&!I.j){S.rvy*=.6;S.cut=false}S.rvy-=G*dt;S.rh+=S.rvy*dt;if(Math.abs(lat)>.5&&S.ht<.5)out=true;if(S.rh<=0){S.rh=0;S.rvy=0;S.ev.push(['grind',1])}}
  P.copy(q0);P.y+=.07+S.rh;v.copy(q1).multiplyScalar(S.rv);S.face=Math.atan2(q1.x,q1.z);S.g=null;S.gp=null;S.air=S.rh>0?S.air+dt:0;S.peak=P.y;S.mom=Math.max(W.run,Math.min(FAST,S.rv));S.bx=S.bz=0;
  if(out){const s=Math.sign(lat);v.y=Math.max(0,v.y)*.4+S.rvy;v.x+=rx*s*6.4;v.z+=rz*s*6.4;leave(S,r);S.wj=.28}
  else if(S.ru>=r.L){const j=S.rvy;v.y=Math.max(v.y,r.kick)+Math.max(0,j)*.6;const k=S.rh>0;leave(S,r);if(!k)S.coy=.14}
  post(W,S);return true}
 if(S.wr){S.buf=I.jp?.16:S.buf-dt;const R=S.wr,w=R.w,d=R.dir;R.t+=dt;R.v+=(Math.max(WV,Math.min(R.v,11))-R.v)*Math.min(1,dt*3);v.y-=(R.t<.5?4:8.5)*dt;v.x=w.t.x*d*R.v;v.z=w.t.z*d*R.v;P.addScaledVector(v,dt);
  const s=q0.copy(P).sub(w.p).dot(w.t),e=q0.dot(w.n);P.addScaledVector(w.n,PR+.03-e);S.face=Math.atan2(v.x,v.z);S.g=null;S.gp=null;S.air=0;S.peak=P.y;S.mom=Math.max(W.run,Math.min(FAST,R.v));S.bx=S.bz=0;const pull=I.x*w.n.x+I.z*w.n.z;R.pull=pull>.75?(R.pull||0)+dt:0;
  if(S.buf>0){S.buf=0;v.y=7.9;v.x+=w.n.x*6.1;v.z+=w.n.z*6.1;S.wj=.5;S.cut=true;off(S,w);S.ev.push('jump')}
  else if(d>0?s>w.L+.3:s<-.3){v.y=Math.max(v.y,1);off(S,w);S.coy=.13}
  else if(R.t>1.75||P.y<w.y0-.4||v.y<-7.5||R.pull>.22){v.x+=w.n.x*1.6;v.z+=w.n.z*1.6;off(S,w)}
  post(W,S);return true}
 return false}
const leave=(S,r)=>{S.rail=null;S.rl=r;S.rc=.42;S.rh=0;S.air=.05;S.cut=false},off=(S,w)=>{S.wr=null;S.lw=w;S.lwT=S.t;S.air=.05};

/* 걸음이 끝난 뒤: 발판 빠르기 물려받기, 벽과 레일에 올라타기, 위험한 것, 길 어디쯤인지 */
function post(W,S){const P=S.p,v=S.v,dt=W.dt||1/120,g=S.g;
 if(g!==S.gp){if(S.gp?.mv&&!g){v.x+=S.vx;v.z+=S.vz;if(v.y>0)v.y+=Math.max(0,S.vy);S.bx=S.vx;S.bz=S.vz}
  if(g){if(g.mv){velAt(g,P,dt,q0);v.x-=q0.x;v.z-=q0.z;const s=flat(S);if(s>S.mom){v.x*=S.mom/s;v.z*=S.mom/s}}else S.mom=Math.max(S.mom,Math.min(FAST,flat(S)));S.bx=S.bz=0}
  if(g?.path!=null&&g.train&&S.gt.train<0)S.gt.train=S.t;S.gp=g}
 if(g?.mv){velAt(g,P,dt,q0);S.vx=q0.x;S.vy=q0.y;S.vz=q0.z;if(g.name==='lift'&&S.gt.lift<0&&Math.hypot(P.x-g.pos.x,P.z-g.pos.z)<2.4){S.gt.lift=S.t;S.ev.push(['lift',g])}}
 if(!S.rail&&!S.wr){const s=Math.hypot(v.x-S.bx,v.z-S.bz);if(g)S.mom-=dt*1.8;S.mom=cl(Math.min(S.mom,s+1.6),W.run,FAST)}
 if(S.done)return;if(g?.o?.dead)return die(W,S,'fall');
 if(g)for(const b of W.boosts){if(g!==b.b)continue;q0.copy(P).sub(b.c);if(Math.abs(q0.dot(b.f))<b.hl&&Math.abs(q0.dot(b.r))<b.hw){v.x=b.f.x*FAST;v.z=b.f.z*FAST;S.mom=FAST;if(!S.bo)S.ev.push(['boost',b]);S.bo=.5}}
 if(!g&&!S.climb&&!S.wr&&!S.rail){
  if(v.y<3.4)for(const r of W.rails){if(r===S.rl&&S.rc>0||!r.box.containsPoint(P))continue;let bi=-1,bd=.72;for(let i=0;i<=r.n;i++){const p=r.P[i],dy=P.y-p.y;if(dy<-.5||dy>.42)continue;const d=Math.hypot(P.x-p.x,P.z-p.z);if(d<bd){bd=d;bi=i}}
   if(bi>=0&&bi<r.n-1&&(v.y<1||P.y<r.P[bi].y)){S.rail=r;S.ru=bi/r.n*r.L;S.rv=Math.max(8,v.x*r.D[bi].x+v.z*r.D[bi].z);S.rh=S.rvy=0;S.wj=0;S.ev.push(['grind',r]);break}}
  if(!S.rail&&S.air>.05)for(const w of W.walls){const s=q0.copy(P).sub(w.p).dot(w.t);if(s<-.8||s>w.L+.8||P.y<w.y0-.3||P.y+.9>w.y1)continue;const e=q0.dot(w.n),t=v.x*w.t.x+v.z*w.t.z;/* 벽 모서리에 부딪힐 듯하면 벽면으로 미끄러지게 해 준다 */const in0=t>0?s:w.L-s;if(in0>w.L||e>PR+.24||e<(in0<.5?-.5:.05)||v.x*w.n.x+v.z*w.n.z>1.2||S.lw===w&&S.t-S.lwT<.4)continue;if(Math.abs(t)<2.6)continue;S.wr={w,dir:Math.sign(t),t:0,v:Math.max(7.6,Math.abs(t))};v.y=cl(v.y*.5+1.7,1.2,3.6);S.wj=0;S.ev.push(['wrun',w]);break}}
 /* 번개: 내가 다가오면 떨어지고, 지나갈 때까지 그 자리에 전기가 흐른다 */
 for(const z of W.zaps){q0.copy(P).sub(z.c);const f=q0.dot(z.f);if(!z.on){if(f>-15&&f<0&&Math.abs(q0.y)<4&&Math.abs(q0.dot(z.r))<z.hw+2){z.on=1;S.ev.push(['bolt',z.c])}}else if(g&&Math.abs(f)<z.hl&&Math.abs(q0.dot(z.r))<z.hw&&Math.abs(q0.y)<.4)return die(W,S,'zap')}
 if(S.rail){const r=S.rail;for(const k of r.zaps){if(!k.on&&S.ru>k.u0-17&&S.ru<k.u1){k.on=1;S.ev.push(['bolt',railAt(r,(k.u0+k.u1)/2,V())])}if(k.on&&S.ru>k.u0&&S.ru<k.u1&&S.rh<.3)return die(W,S,'zap')}for(const[u,tall]of r.blocks)if(Math.abs(S.ru-u)<.55&&(tall||S.rh<.95))return die(W,S,'laser')}
 else for(const r of W.rails)if(r.blocks.length&&r.box.containsPoint(P))for(const[u,tall]of r.blocks){railAt(r,u,q0);if(Math.hypot(P.x-q0.x,P.z-q0.z)<.6&&P.y-q0.y<(tall?2.6:.95)&&P.y>q0.y-1.4)return die(W,S,'laser')}
 for(const k of W.kills){if(!k.lit||Math.abs(k.c.x-P.x)+Math.abs(k.c.z-P.z)>12)continue;q0.copy(P).sub(k.c);if(P.y+.06>k.c.y+k.hy||P.y+PH-.12<k.c.y-k.hy)continue;const a=Math.max(0,Math.abs(q0.dot(k.r))-k.hx),b=Math.max(0,Math.abs(q0.dot(k.f))-k.hz);if(a*a+b*b<.0576)return die(W,S,'laser')}
 for(let i=0;i<W.drops.length;i++){const d=W.drops[i];if(!S.drops[i]&&Math.hypot(d.x-P.x,d.z-P.z)<.95&&Math.abs(d.y-P.y-.75)<1.2){S.drops[i]=true;S.ev.push(['drop',d])}}
 /* 길 어디쯤인지: 지금 자리 가까이의 뼈대만 본다 */
 const L=W.line;let bd=1e9,bi=S.pi,bs=S.prog;for(let i=Math.max(0,S.pi-2);i<Math.min(L.length-1,S.pi+5);i++){const a=L[i],b=L[i+1];q1.copy(b.p).sub(a.p);const t=cl(q2.copy(P).sub(a.p).dot(q1)/(q1.lengthSq()||1),0,1),d=q2.addScaledVector(q1,-t).lengthSq();if(d<bd-1e-4){bd=d;bi=i;bs=a.s+(b.s-a.s)*t}}S.pi=bi;S.prog=bs;S.max=Math.max(S.max,bs/W.len*100);
 let lo=1e9;for(let i=Math.max(0,bi-1);i<=Math.min(L.length-1,bi+3);i++)lo=Math.min(lo,L[i].y);if(P.y<lo-9)return die(W,S,'fall')}
