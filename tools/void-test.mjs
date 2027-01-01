/* 2장 난이도 재기: node tools/void-test.mjs <구역 0,1,2,4> [판 수] [우연 번호] [흔들림] [발판 번호 또는 처음-끝]
   앞을 내다보고 움직이는 '사람 흉내 선수'가 등불부터 다음 등불까지 달린다. 브라우저 없이 돈다.
   흔들림: 1 익숙, 2 서툼. 때를 읽는 눈, 뛰는 자리, 겨냥이 그만큼 빗나간다.
   죽으면 그 발판을 기록하고 다음 발판에서 이어 가므로, 어느 자리가 어려운지 한 번에 보인다 */
import * as T from '../js/three.bundle.js';import {step,newState,setFrame} from '../js/world.js';
const {buildWorld2,toFrame}=await import(process.env.MAP||'../js/world2.js');
const DT=1/120,PT=1/60,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),zone=+process.argv[2]||0,runs=+process.argv[3]||40,sg=+process.argv[5]||1;
let sd=(+process.argv[4]||1)*7919+13;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.2832*rnd());for(let i=0;i<9;i++)rnd();
const mk=()=>{const W=buildWorld2();W.all=W.bodies.slice();W.all.forEach((b,i)=>b.id=i);W.L=W.lamps.slice();newState(W,false);W.rate=.74;/* 진짜 게임에서 검은 태양이 쫓는 빠르기 */return W},A=mk(),B=mk(),[from,to]=process.argv[6]?(([a,b])=>[a,(b??a)+1])(process.argv[6].split('-').map(Number)):[A.L[zone].b.path,zone<4?A.L[zone+1].b.path:A.N];
/* 가까운 것만 남겨서 빠르게 */
const near=new Map(),crop=i=>{let s=near.get(i);if(!s){const P=[A.path[i],A.path[i+1]||A.path[i]];s=A.all.filter(b=>b.name==='echo'||zone===2&&(b.path!=null?Math.abs(b.path-i)<6:P[0].home.distanceTo(b.home)<26)||b.path!=null&&b.path>=i-2&&b.path<=i+3||b.path==null&&P.some(p=>b.home.distanceTo(p.home)<(p.dim[2]+Math.max(...b.dim))/2+8)).map(b=>b.id);near.set(i,s)}for(const W of[A,B]){W.bodies.length=0;for(const k of s)W.bodies.push(W.all[k]);W.kills.length=0;for(const b of W.bodies)if(b.o.kill)W.kills.push(b)}return s.some(k=>A.all[k].o.kill||A.all[k].o.mot)};
const put=(W,S,i)=>{const b=W.path[i];W.lamps=[{b,pos:b.home.clone().addScaledVector(b.fw,-Math.max(0,b.dim[2]/2-.7)),up:b.up,fw:b.fw,h:0}];S.cp=0;W.spawn(W,S);if(b.o.mot){toFrame(S,b.pos,S.p);S.p.y+=.02}};
const mir=S=>{const k=b=>b?B.all[b.id]:null;B.lamps=A.lamps.map(L=>({...L,b:k(L.b)}));const s={...S,p:S.p.clone(),v:S.v.clone(),F:{q:S.F.q.clone(),p:S.F.p.clone()},g:k(S.g),raft:k(S.raft),climb:S.climb&&{...S.climb,b:k(S.climb.b),from:S.climb.from.clone(),to:S.climb.to.clone()},turn:S.turn&&{...S.turn,q0:S.turn.q0.clone(),p0:S.turn.p0.clone(),C:S.turn.C.clone(),v:S.turn.v.clone()},ev:[],tr:S.tr.slice(),drops:[...S.drops]};Object.assign(B.open,A.open);for(const b of A.bodies){const c=B.all[b.id];c.ft=b.ft;c.solid=b.solid;c.pos.copy(b.pos);c.q.copy(b.q)}B.setF(B,s,s.F.q,s.F.p);return s};
const q=V(),e1=V(),RG=(W,i)=>W.rings.filter(r=>r.from===i);
/* 한 걸음: plan = {seg:[[앞,옆,점프,초]...], lead} 를 따른 뒤에는 다음 발판으로 간다. 공중에서는 내릴 곳을 겨냥한다 */
function drive(W,S,i,pl,st,dt,bias){const b=W.path[i],n=W.path[i+1],R=RG(W,i);if(S.turn){st.tn=true;st.off=0;return{x:0,z:0,j:true}}if(st.tn){st.tn=false;st.k++}st.t+=dt;const I={x:0,z:0,j:true,jp:false},r=R[st.k];
 if(pl.mount){const E=W.echo;if(S.g===b&&!st.jd){I.jp=true;st.jd=true}else if(S.g===E&&S.v.y<=.01&&!st.up){I.jp=true}else if(st.up&&(S.climb||S.p.y>toFrame(S,n.pos,q).y-1.62)){I.z=1}else{toFrame(S,E.pos,q);I.x=Math.max(-1,Math.min(1,(q.x+bias[0]*.4-S.p.x-S.v.x*.15)/.5));I.z=Math.max(-1,Math.min(1,(q.z+bias[1]*.4-S.p.z-S.v.z*.15)/.5))}if(S.g===E)st.up=true;return I}
 if((S.g===b||S.g?.name==='plate')&&!(R.length&&st.k)){st.off=0;let t=st.t,sgm=null;for(const s of pl.seg){if(t<s[3]){sgm=s;break}t-=s[3]}
  if(sgm){I.z=sgm[0];I.x=sgm[1];if(sgm[2]&&!st.hop){I.jp=true;st.hop=true;st.ht=st.t}if(!sgm[2])st.hop=false;
   /* 옆으로 떨어지지 않게 */const c=toFrame(S,b.pos,q),hw=b.dim[0]/2-.35,hl=b.dim[2]/2-.35;if(Math.abs(S.p.x+S.v.x*.08-c.x)>hw&&Math.sign(I.x)===Math.sign(S.p.x-c.x))I.x=0;if(Math.abs(S.p.z+S.v.z*.08-c.z)>hl&&Math.sign(I.z)===Math.sign(S.p.z-c.z))I.z=0;return I}
  if(pl.end==='hold')return I;
  toFrame(S,r?r.pos:n.pos,q);const c=toFrame(S,b.pos,e1),lz=c.z+b.dim[2]/2-S.p.z;I.x=Math.max(-1,Math.min(1,(q.x+bias[0]*.5-S.p.x)/1.4));const hw=b.dim[0]/2-.25;if(Math.abs(S.p.x-c.x)>hw&&Math.sign(I.x)===Math.sign(S.p.x-c.x))I.x=0;I.z=1;if(!pl.walk&&lz<pl.lead&&!st.jd){I.jp=true;st.jd=true}return I}
 if(pl.cut&&st.t-st.ht>.09&&!st.jd)I.j=false;
 st.off+=dt;st.hop=true;const ahead=pl.seg.reduce((a,s)=>a+s[3],0);
 if(S.g&&S.g!==b&&S.g.name!=='plate'){I.z=1;return I}
 if(!st.jd&&st.t<ahead+.9&&st.k===0&&!R.length){/* 발판 위에서 뛴 것: 그대로 앞으로 */let t=st.t,s=null;for(const z of pl.seg){if(t<z[3]){s=z;break}t-=z[3]}I.z=s?s[0]:pl.end==='hold'?0:1;I.x=s?s[1]:0;return I}
 if(r){toFrame(S,r.pos,q);const F=Math.abs(e1.copy(r.n).applyQuaternion(S.F.q).z)>.7;if(!F)for(const d of pl.dodge||[])if(st.off<d[2]){q.x+=d[0];q.z+=d[1];break}I.x=(q.x+bias[0]-S.p.x-S.v.x*.26)/.4;I.z=F?1:(q.z+bias[1]-S.p.z-S.v.z*.26)/.4}
 else{toFrame(S,n.pos,q);if(!R.length)q.z-=Math.max(0,n.dim[2]/2-1);I.x=(q.x+bias[0]-S.p.x-S.v.x*.2)/.4;I.z=(q.z+bias[1]-S.p.z-S.v.z*.2)/.4;if(S.p.y<q.y&&!R.length)I.z=1}
 const l=Math.hypot(I.x,I.z);if(l<.3)I.x=I.z=0;else if(l>1){I.x/=l;I.z/=l}return I}
const fresh=()=>({t:0,off:0,k:0,hop:false,jd:false,tn:false});
/* 미리 해 보기: 살아남고 다음 발판에 닿으면 3, 살아만 있으면 나아간 만큼 */
const gone=(S,i)=>S.g&&S.g.path===i+1&&!S.turn;let roll=0;
function dream(S0,i,pl,st0,et,ep,H){const S=mir(S0),st={...st0};S.t+=et;S.p.x+=ep;if(S.g)S.p.z+=ep*.8;const len=pl.seg.reduce((a,s)=>a+s[3],0),b=B.path[i];roll++;let t=0;for(;t<H+len;t+=PT){const I=drive(B,S,i,pl,st,PT,[0,0]);step(B,S,I,PT);S.ev.length=0;if(S.falls>S0.falls)return t*.1-1;if(gone(S,i)){/* 내린 뒤 잠깐 더 살아 있어야 한다 */for(let u=0;u<.22;u+=PT){step(B,S,{x:0,z:0},PT);if(S.falls>S0.falls)return .2}return 4-t*.25}if(pl.end==='hold'&&t>len+.35&&S.g)break}
 if(!S.g&&!S.turn&&!S.climb)return -.5;const c=toFrame(S,b.pos,V());if(job){const g=toFrame(S,b.pos,q);return 1-Math.hypot(S.p.x-g.x-job.x,S.p.z-g.z-job.z)*.12}const nx=B.path[i+1],rf=b.o.mot?.a>3;return 1+(S.p.z-c.z)/b.dim[2]*(rf?.2:.8)+(rf?Math.min(.6,S.t-S0.t)*.5-b.pos.distanceTo(nx.pos)*.03:0)}
let job=null;/* 어제의 나: 지금 가 있어야 할 자리. 있으면 다음 발판으로 가지 않고 그 자리를 지킨다 */
const LE=[.12,.3,.5,.75,1.1];
function plan(S,i,hot,old,st){const et=gs()*.045*sg,ep=gs()*.07*sg,E=zone===1||job?[[0,0],[.1*sg,.13*sg],[-.1*sg,-.13*sg],[.05,-.1],[-.05,.1]]:[[0,0],[.05,.08],[-.05,-.08]],H=2.6,chase=zone===4;const rate=(pl,z=fresh())=>{let m=9;for(const[a,c]of E){const s=dream(S,i,pl,z,et+a,ep+c,H);m=Math.min(m,s);if(m<0)break}return m};
 const walk=!!A.path[i].turn||i+1<=A.N&&A.path[i+1].name==='pad'&&A.path[i+1].home.distanceTo(A.path[i].home)<(A.path[i].dim[2]+A.path[i+1].dim[2])/2+.3;
 let best=null,bs=-9;const t=(pl)=>{const s=rate(pl);if(s>bs){bs=s;best=pl}return s};
 if(old){const s=rate(old,st);if(s>=3)return old}
 if(job){if(job.mount&&S.ec&&S.ec.g&&Math.hypot(S.ec.v.x,S.ec.v.z)<1)t({seg:[],mount:true});if(bs>=3)return best;t({seg:[[0,0,0,.12]],end:'hold'});t({seg:[[0,0,1,.8]],end:'hold'});const g=toFrame(S,A.path[i].pos,V()),dx=g.x+job.x-S.p.x,dz=g.z+job.z-S.p.z,d=Math.hypot(dx,dz);if(d>.15){const z=[dz/Math.max(d,.5),dx/Math.max(d,.5)];for(const s of[.1,.25,.5,.9]){t({seg:[[z[0],z[1],0,s]],end:'hold'});t({seg:[[z[0],z[1],1,.8]],end:'hold'})}}
  for(let k=0;k<24&&bs<.6;k++)t({seg:[[rnd()*2-1,rnd()*2-1,rnd()<.5?1:0,.1+rnd()*.7]],end:'hold'});return best}
 if(walk)t({seg:[],walk:true});for(const l of LE)t({seg:[],lead:l});if(bs>=3||!hot)return best;
 /* 눈앞의 빛을 뛰어넘으며 그대로 가기 */for(const d of[0,.15,.3,.45,.6])for(const l of[.3,.9])if(bs<3)t({seg:d?[[1,0,0,d],[1,0,1,.55]]:[[1,0,1,.55]],lead:l,walk});if(bs>=3)return best;
 t({seg:[[0,0,0,.15]],end:'hold'});
 /* 멈춘 시간에서는 서서 오래 생각할 수 있다. 좋은 방법이 보이면 조금씩 고쳐 본다 */const n=chase?40:zone===1?220:90;for(let k=0;k<n&&bs<3;k++){const seg=[],old=best&&best.seg.length&&bs>0&&rnd()<.4,N=1+(rnd()*(zone===1?5:3)|0);if(old)for(const s of best.seg)if(rnd()<.85)seg.push([s[0],s[1],s[2],Math.max(.05,s[3]+(rnd()-.5)*.2)]);if(!old||rnd()<.6)for(let j=0;j<(old?1:N);j++){const a=rnd();seg.push(a<.45?[1,(rnd()*3|0)-1,0,.1+rnd()*.5]:a<.62?[1,0,1,.5+rnd()*.35]:a<.72?[0,0,1,.75]:a<.9?[0,rnd()<.5?1:-1,0,.1+rnd()*.5]:[-1,0,0,.1+rnd()*.3])}t({seg,lead:LE[rnd()*5|0],walk,cut:rnd()<.3,end:rnd()<.45?'hold':0})}
 return best}
/* 시작하자마자 빛에 닿지 않는 때를 골라 내려놓는다 */
const drop=(S,i)=>{for(let k=0;k<40;k++){put(A,S,i);const f=S.falls,z=zone===1?1:0,I={seg:[[0,0,0,.45]],end:'hold'};let ok=dream(S,i,I,fresh(),0,0,1)>0;if(z)for(const d of[.3,.7])ok=ok&&dream(S,i,I,fresh(),d,0,1)>0;setFrame(S.F);S.falls=f;if(ok)break;S.t+=.31}S.ev.length=0};
const at=new Array(A.N+2).fill(0),fl=at.slice(),tm=at.slice(),why={};let full=0,T0=Date.now(),sec=0;
for(let q0=0;q0<runs;q0++){const S=newState(Object.assign(A,{bodies:A.all.slice(),lamps:A.L,kills:A.all.filter(b=>b.o.kill)}),false);let i=from,hot=crop(i),clean=true;S.t=rnd()*40;drop(S,i);if(zone===4)S.cp=0;let jt=0,jp=0,pl=null,st=fresh(),next=0,bias=[0,0],t0=0,t=0,nl=0;at[i]++;
 const enter=()=>{jt=jp=0;job=null;hot=crop(i)||zone===2;setFrame(S.F);A.setF(A,S,S.F.q,S.F.p);pl=null;st=fresh();next=t+.02;bias=[gs()*.2*sg,gs()*.2*sg];nl=gs()*.13*sg;t0=t};
 enter();while(i<to){t+=DT;if(t-t0>40){/* 길을 못 찾은 것은 어려워서가 아니라 선수 탓이라 실패로 세지 않는다 */clean=false;(why[i]??={}).stuck=(why[i].stuck||0)+1;i++;at[i]++;if(i>=to)break;crop(i);drop(S,i);enter();continue}
  if(zone===2){/* 오르는 곳: 벽 앞에서 기다렸다가 밟는다. 단추: 머물렀다가 다리 앞으로 가서, 열리면 건넌다 */const b=A.path[i],n=A.path[i+1],pt=A.plates.find(p=>p.home.distanceTo(b.home)<b.dim[2]/2);if(n&&n.home.clone().sub(b.home).dot(b.up)>3)job={x:0,z:b.dim[2]/2-.5,mount:true};
   else if(pt){const pz=pt.home.clone().sub(b.home).dot(b.fw),doors=A.path.filter(d=>d.o.door===pt.pid&&d.path>i).length,need=doors>1?3.9:2.9;if(jp===0){job={x:0,z:pz};if(S.g===pt||S.ec===undefined&&false)jt+=DT;if(jt>need)jp=1}else if(jp===1){job={x:0,z:b.dim[2]/2-.5};if((A.open[pt.pid]||0)>0&&S.ec&&S.ec.p.distanceTo(pt.home)<1.05)jp=2;else if(jt>0&&S.g===pt&&false)jp=0}else{job=null;if(!(A.open[pt.pid]>0)&&S.g===b){jp=0;jt=0}}}else job=null}
  if(t>=next&&!S.turn&&S.g&&(S.g.path===i||zone===2&&S.g.name==='plate')&&!st.jd){const o=pl,r=plan(S,i,hot,pl,st);setFrame(S.F);if(r!==o){pl={...r,lead:Math.max(.03,(r.lead||.3)+nl),seg:r.seg.map(s=>[s[0],s[1],s[2],Math.max(.03,s[3]+gs()*.035*sg)])};st=fresh()}next=t+.16+(pl.seg.length?0:.1)}
  if(!pl){step(A,S,{x:0,z:0},DT);S.ev.length=0}else{const I=drive(A,S,i,pl,st,DT,bias);step(A,S,I,DT)}
  if(process.env.TR&&Math.round(t/DT)%24===0){const c=toFrame(S,A.path[i].pos,V()),n=toFrame(S,A.path[i+1].pos,V());console.log(t.toFixed(1),'시계',S.t.toFixed(2),'tf',S.tf.toFixed(2),'발판에서',(S.p.x-c.x).toFixed(1),(S.p.z-c.z).toFixed(1),'높이',(S.p.y-c.y).toFixed(1),'다음까지',(n.z-c.z).toFixed(1),S.g?'땅':'공중',JSON.stringify(pl?.seg.map(x=>x.map(y=>+y.toFixed(2)))),pl?.end||'',pl?.lead?.toFixed(2))}
  if(pl?.mount&&st.jd&&st.t>.3&&(S.g===A.path[i]||S.g?.name==='plate')){next=0;pl=null;st=fresh()}/* 못 밟고 내려왔다: 다시 */
  if(pl&&pl.end==='hold'&&st.t>pl.seg.reduce((a,s)=>a+s[3],0)+.2){next=0;pl=null;st=fresh()}
  let w=null;for(const e of S.ev)if(e[0]==='back')w=e[1];S.ev.length=0;
  if(w){if(process.env.TR)console.log('죽음',w,t.toFixed(1));fl[i]++;clean=false;(why[i]??={})[w]=(why[i][w]||0)+1;if(zone===4)break;i++;while(i<to&&A.path[i].o.door)i++;/* 닫힌 다리에서 다시 시작하지 않게 */at[i]++;if(i>=to)break;crop(i);drop(S,i);enter();continue}
  if(S.g&&S.g.path>i&&!S.turn){tm[i]+=t-t0;i=S.g.path;at[i]++;if(i<to)enter()}
  else if(S.g&&S.g.path!=null&&S.g.path<i&&!S.turn){i=S.g.path;enter()}
 }if(clean)full++;sec+=t}
let pr=1;for(let i=from;i<to;i++){const p=fl[i]/Math.max(1,at[i]);pr*=1-p;const b=A.path[i],n=A.path[i+1];console.log(String(i).padStart(4),`${b.name} ${b.dim[2]}x${b.dim[0]} -> ${n.name} ${n.dim[2]}x${n.dim[0]}`.padEnd(38),'실패',(p*100).toFixed(1).padStart(5)+'%',' ',(tm[i]/Math.max(1,at[i]-fl[i])).toFixed(1)+'초',why[i]?JSON.stringify(why[i]):'')}
console.log(`구역 ${zone} 흔들림 ${sg}: 한 번에 깰 확률 ${((zone===4?full/runs:pr)*100).toFixed(1)}%  (완주 ${full}/${runs}, 한 판 ${(sec/runs).toFixed(0)}초, 미리 해 보기 ${roll}번, ${((Date.now()-T0)/1000).toFixed(0)}초 걸림)`);
