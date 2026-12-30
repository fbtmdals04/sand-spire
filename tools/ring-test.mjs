/* 2장 고리 구간 시험: node tools/ring-test.mjs [우연 번호]   (브라우저 없이 1분쯤, Node 22.7 이상)
   1. 길이 서로 겹치지 않는지  2. 한 번도 안 죽고 끝까지 이어서 깨지는지  3. 사람 흉내 선수로 잰 난이도
   맵 숫자를 바꿨으면 꼭 돌린다. 1과 2가 안 되면 실패(exit 1) */
import * as T from '../js/three.bundle.js';import {buildWorld2,toFrame} from '../js/world2.js';import {step,newState} from '../js/world.js';
const DT=1/120,V=()=>new T.Vector3(),ZONE=3;let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'통과':'실패',n)};
const isF=(S,r)=>Math.abs(r.n.clone().applyQuaternion(S.F.q).z)>.7; // 앞에 서 있는 고리인지, 발밑에 누운 고리인지

/* ── 1. 겹침 ── */
{const W=buildWorld2(),q=new T.Quaternion(),v=V(),near=[];const P=W.path.map(b=>{const o=[];for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)for(const y of[0,1.2,2.2])o.push(V().set((i/4-.5)*b.dim[0],y,(j/4-.5)*b.dim[2]).applyQuaternion(b.q0).add(b.home));return{b,o}});
 for(const A of P)for(const{b}of P){if(Math.abs(A.b.path-b.path)<3)continue;let m=1e9;q.copy(b.q0).invert();for(const x of A.o){v.copy(x).sub(b.home).applyQuaternion(q);m=Math.min(m,Math.hypot(Math.max(0,Math.abs(v.x)-b.dim[0]/2),Math.max(0,v.y,-v.y-b.dim[1]),Math.max(0,Math.abs(v.z)-b.dim[2]/2)))}if(m<2.5)near.push(`${A.b.path}-${b.path} ${m.toFixed(1)}m`)}
 ok('길이 겹치지 않음 '+near.join(' | '),!near.length);
 const a=W.path[W.c0];console.log('  발판',W.path.length,'고리',W.rings.length,'/ 5구역 방향 앞',a.fw.toArray().map(Math.round).join(),'위',a.up.toArray().map(Math.round).join(),'(앞 0,1,0 위 -1,0,0 이어야 검은 태양이 제자리에 보인다)')}

/* ── 2. 이어서 깨기: 발판마다 때를 기다리며 미리 해 보고, 되는 때에 그대로 한다 ── */
{const W=buildWorld2(),v=V(),S=newState(W,false);S.cp=ZONE;W.spawn(W,S);
 const act=(S,i,c)=>{const b=W.path[i],n=W.path[i+1],R=W.rings.filter(r=>r.from===i);let k=0,turned=false,off=0,jumped=false;for(let s=0;s<700;s++){if(S.turn){if(!turned){turned=true;k++;off=0}step(W,S,{x:0,z:0},DT);S.ev.length=0;if(S.falls)return 0;continue}turned=false;const r=R[k];toFrame(S,r?r.pos:n.pos,v);let tx=v.x,tz=v.z,ix,iz,jp=false;
  if(S.g===b&&!k){const lz=toFrame(S,b.pos,V()).z+b.dim[2]/2-S.p.z;ix=Math.max(-1,Math.min(1,(tx-S.p.x)/2));iz=1;if(c.jump&&lz<c.lead)jp=true}
  else{off+=DT;if(c.dodge&&r&&off<c.dodge[2]){tx+=c.dodge[0];tz+=c.dodge[1]}ix=(tx-S.p.x-S.v.x*.14)/.4;iz=r&&isF(S,r)?1:(tz-S.p.z-S.v.z*.14)/.4;if(!r&&!R.length&&S.p.y<toFrame(S,n.pos,V()).y)iz=1;const l=Math.hypot(ix,iz);if(l<.3)ix=iz=0;else if(l>1){ix/=l;iz/=l}}
  step(W,S,{x:ix,z:iz,jp:jp&&!jumped,j:true},DT);if(jp)jumped=true;S.ev.length=0;if(S.falls)return 0;if(S.g?.path===i+1&&!S.turn)return 1}return 0};
 const copy=S=>({...S,p:S.p.clone(),v:S.v.clone(),F:{q:S.F.q.clone(),p:S.F.p.clone()},ev:[],tr:[],drops:[...S.drops]});
 const wait=(i,sec)=>{for(let s=0;s<sec*120&&!S.falls;s++){toFrame(S,W.path[i].pos,v);let x=(v.x-S.p.x-S.v.x*.1)/.4,z=(v.z-S.p.z-S.v.z*.1)/.4;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}if(l<.15)x=z=0;step(W,S,{x,z},DT);S.ev.length=0}};
 const jumps=[.35,.2,.08,0,-.2,.7].map(lead=>({jump:1,lead})),drops=[{},...[0,1,2,3,4,5,6,7].map(a=>({dodge:[2*Math.cos(a*.785),2*Math.sin(a*.785),.8]}))];let i=W.lamps[ZONE].b.path;
 for(;i<W.c0;i++){wait(i,.8);const L=W.tips.find(t=>t.from===i)?.drop?drops:jumps;let done=false;for(let w=0;w<60&&!done&&!S.falls;w++){for(const c of L){const snap=copy(S),q=S.F.q.clone(),p=S.F.p.clone(),mv=W.bodies.filter(b=>b.o.mot).map(b=>[b,b.pos.clone(),b.q.clone()]),good=act(copy(S),i,c);for(const[b,p,q]of mv){b.pos.copy(p);b.q.copy(q)}W.setF(W,S,q,p);Object.assign(S,snap,{F:S.F});if(good){done=!!act(S,i,c);break}}if(!done)wait(i,.25)}if(!done||S.falls)break}
 ok(`한 번도 안 죽고 이어서 깨기 (발판 ${i} / ${W.c0})`,i===W.c0&&!S.falls)}

/* ── 3. 난이도: 반응이 .12초 늦고, 조준과 때가 매번 조금씩 빗나가는 선수. 흔들림 .6 고수, 1 익숙, 2 서툼 ── */
{const W=buildWorld2(),full=W.bodies.slice(),v=V();let sd=+process.argv[2]||12345;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.2832*rnd());
 const run=(i,c,sg)=>{const b=W.path[i],n=W.path[i+1];W.lamps=[{b,pos:b.home,up:b.up,fw:b.fw,h:0}];W.bodies.length=0;for(const x of full)if(x===W.echo||x.zone===ZONE&&(x.path==null||Math.abs(x.path-i)<3)||x===n)W.bodies.push(x);
  const R=W.rings.filter(r=>r.from===i),S=newState(W,false);S.t=c.ph+gs()*.07*sg;S.ring=W.rings[0];S.p.x+=gs()*.12*sg;S.p.z+=gs()*.12*sg;
  const lead=Math.max(.03,c.lead+gs()*.13*sg),dly=Math.round(.12/DT);let k=0,bias=[gs()*.2*sg,gs()*.2*sg],hist=[],off=0,jumped=false,turned=false;
  for(let s=0;s<1100;s++){hist.push([S.p.x,S.p.z,S.v.x,S.v.z]);if(S.turn){if(!turned){turned=true;k++;bias=[gs()*.2*sg,gs()*.2*sg];hist.length=0;off=0}step(W,S,{x:0,z:0},DT);S.ev.length=0;if(S.falls)return 0;continue}turned=false;
   const h=hist[Math.max(0,hist.length-1-dly)],r=R[k];toFrame(S,r?r.pos:n.pos,v);let tx=v.x+bias[0],tz=v.z+bias[1],ix,iz,jp=false;const fwd=r&&isF(S,r);
   if(S.g===b&&!k){const lz=toFrame(S,b.home,V()).z+b.dim[2]/2-S.p.z;ix=Math.max(-1,Math.min(1,(tx-h[0])/2));iz=1;if(c.jump&&lz<lead)jp=true}
   else{off+=DT;if(c.dodge&&r&&!fwd)for(const d of c.dodge)if(off<d[2]){tx=v.x+d[0]+bias[0];tz=v.z+d[1]+bias[1];break}
    ix=(tx-h[0]-h[2]*.26)/.4;iz=fwd?1:(tz-h[1]-h[3]*.26)/.4;if(!r&&!R.length&&S.p.y<toFrame(S,n.pos,V()).y)iz=1;const l=Math.hypot(ix,iz);if(l<.3)ix=iz=0;else if(l>1){ix/=l;iz/=l}}
   step(W,S,{x:ix,z:iz,jp:jp&&!jumped,j:true},DT);if(jp)jumped=true;S.ev.length=0;if(S.falls)return 0;if(S.g&&S.g.path===i+1&&!S.turn)return 1}return 0};
 const rate=(i,c,sg,n)=>{let k=0;for(let q=0;q<n;q++)k+=run(i,c,sg);return k/n},all={e:1,g:1,l:1},pc=x=>(x*100).toFixed(0)+'%';
 for(let i=full.find(b=>b.path!=null&&b.zone===ZONE).path;i<W.c0;i++){const R=W.rings.filter(r=>r.from===i),r=R[0],drop=r?.drop,bars=!!drop&&full.some(b=>b.name==='laser'&&b.zone===ZONE&&b.home.distanceTo(W.path[i].home)<14&&b.home.distanceTo(r.home)<9)&&!r.o.mot&&!r.o.breath,dev=bars||R.some(r=>r.o.mot||r.o.breath);
  /* 먼저 여러 방법을 해 보고(익힌 사람), 가장 잘 되는 방법으로 여러 번 다시 잰다 */
  const C=[];for(let q=0,N=bars?900:dev?260:40;q<N;q++){const c={ph:dev?rnd()*17:0,lead:.1+rnd()*.9,jump:drop?rnd()<.3:true};if(bars&&rnd()<.93){const a=rnd()*6.283,m=.7+rnd()*1.8,t=.35+rnd()*.6,a2=rnd()*6.283,m2=.6+rnd()*1.6,t2=t+.1+rnd()*.35;c.dodge=[[Math.cos(a)*m,Math.sin(a)*m,t]];if(rnd()<.5)c.dodge.push([Math.cos(a2)*m2,Math.sin(a2)*m2,t2])}c.s=rate(i,c,1,5);C.push(c)}
  const any=C.filter(c=>c.s>0).length/C.length,top=C.sort((a,b)=>b.s-a.s).slice(0,14);for(const c of top)c.s=rate(i,c,1,40);const c=top.sort((a,b)=>b.s-a.s)[0],g=rate(i,c,1,250),l=rate(i,c,2,250),e=rate(i,c,.6,120);all.g*=g;all.l*=l;all.e*=e;
  console.log(' ',i,r?(r.o.say?.[0]||'앞 고리'):'점프','| 고수',pc(e),'익숙',pc(g),'서툼',pc(l),dev?'| 때를 안 맞춰도 될 가능성 '+pc(any):'')}
 console.log('한 번에 깰 확률 | 고수',pc(all.e),'익숙',pc(all.g),'서툼',pc(all.l),' (기준: 익숙 평균 95%, 서툼 평균 44%. 우연 번호마다 익숙 93~96%, 서툼 34~55%로 흔들린다)')}
process.exit(bad?1:0);
