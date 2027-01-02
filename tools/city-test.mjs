/* 3장 난이도 재기: node tools/city-test.mjs [흔들림] [판 수] [우연 번호] [등불 번호, 처음-끝, 또는 all]
   all 은 등불 사이마다 따로따로(네 개씩 동시에) 재서 빠르다. 예: node tools/city-test.mjs 1 60 1 all
   맵에 적힌 길(W.plan)을 따라 달리는 '사람 흉내 선수'. 브라우저 없이 돈다.
   흔들림: 0 완벽, 1 익숙, 2 서툼. 뛰는 때와 겨냥이 그만큼 빗나간다.
   떨어지면 게임처럼 마지막 등불에서 이어 가고, 등불 사이마다 한 번에 통과한 비율과 걸린 시간을 보여 준다 */
import * as T from '../js/three.bundle.js';import {step,newState} from '../js/world.js';import {buildWorld3,railAt} from '../js/world3.js';
import {execFile} from 'node:child_process';
if(process.argv[5]==='all'){const A=process.argv,out=[],why=[],one=i=>new Promise(ok=>execFile(process.execPath,[A[1],A[2],A[3],A[4],String(i)],{timeout:55000},(e,o)=>{out[i]=o;ok()}));let n=0;await Promise.all([0,1,2,3].map(async()=>{while(n<10)await one(n++)}));let p=1,t=0;for(const o of out){const l=o.split('\n'),m=/한 번에 (\d+)%\s+([\d.]+)초/.exec(o);console.log(l[1]);if(m){p*=m[1]/100;t+=+m[2]}else p=0;why.push(...l.filter(x=>x.startsWith('  ')))}console.log(`흔들림 ${A[2]}: 한 번도 안 떨어지고 끝까지 ${(p*100).toFixed(2)}%, 안 떨어지면 ${t.toFixed(1)}초`);console.log(why.sort((a,b)=>parseInt(b)-parseInt(a)).slice(0,18).join('\n'));process.exit(0)}
const sg=+(process.argv[2]??1),runs=+process.argv[3]||(sg?60:1),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),DT=1/120;let sd=(+process.argv[4]||1)*7919+13;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.2832*rnd());for(let i=0;i<9;i++)rnd();
const W=buildWorld3(),[z0,z1]=process.argv[5]?(([a,b])=>[a,(b??a)+1])(process.argv[5].split('-').map(Number)):[0,W.lamps.length],log=process.env.LOG;
const a=V(),b=V();
/* 한 걸음의 조종. st: 지금 몇 번째 일(k), 그 일의 몇 째 마디(f), 이번 일의 흔들림(e 때, n 겨냥) */
function fresh(st){st.f=0;st.t=0;st.e=gs()*.048*sg;st.nx=gs()*.28*sg;st.nz=gs()*.28*sg;st.from=null}
function aim(S,p,st,I,near=.9){let x=p.x+st.nx-S.p.x-(S.v.x-S.bx)*.1,z=p.z+st.nz-S.p.z-(S.v.z-S.bz)*.1;const l=Math.hypot(x,z);if(l<.15)return;const k=Math.min(1,l/near)/l;I.x=x*k;I.z=z*k}
const along=(S,p,d)=>(S.p.x-p.x)*d.x+(S.p.z-p.z)*d.z;
function drive(S,st){const I={x:0,z:0,j:true,jp:false},N=W.plan[st.k];st.t+=DT;if(!N)return I;const next=()=>{st.k++;fresh(st)};
 /* 공중에서는 내릴 곳을 겨냥한다. 다음이 벽이면 벽을 따라 앞으로 가며 붙는다 */const fly=to=>{const w=W.plan[st.k+1]?.a==='wall'&&W.plan[st.k+1].w;if(w){const e=a.copy(S.p).sub(w.p).dot(w.n),k=along(S,w.p,w.t)<-1.2?Math.max(-1,Math.min(1,(e-.35+st.nx)*1.5)):Math.max(.3,Math.min(1,(e-.3+st.nx*.3)*2)),d=along(S,w.p,w.t)>w.L*.5?0:1;I.x=w.t.x*d-w.n.x*k;I.z=w.t.z*d-w.n.z*k;const l=Math.hypot(I.x,I.z);if(l>1){I.x/=l;I.z/=l}}else if(to)aim(S,to,st,I)};
 if(N.a==='run'){aim(S,N.p,st,I,.3);a.copy(N.p).sub(S.p).setY(0);if(!st.from)st.from=a.clone().normalize();if(a.dot(st.from)<.7||a.length()<1.2)next();return I}
 if(N.a==='jump'){if(st.f===0){a.copy(N.p).sub(S.p).setY(0);if(!st.from)st.from=a.length()<.6?V().copy(N.to).sub(S.p).setY(0).normalize():a.clone().normalize();const sp=Math.hypot(S.v.x,S.v.z),left=a.dot(st.from)+st.e*sp;
   if(N.wait&&!st.go){/* 켜졌다 꺼지는 벽: 지나갈 때 꺼져 있을 때를 기다린다 */const k=N.wait.k,t=((S.t+N.wait.d+st.e*1.5-S.gt.z+k.ph)%k.per+k.per)%k.per;if(left<1.2){if(t>k.on+.12&&t<k.per-.35)st.go=true;else return I}}
   {const f=st.from,q=Math.max(-.7,Math.min(.7,(a.x*-f.z+a.z*f.x)*.8));I.x=f.x-f.z*q;I.z=f.z+f.x*q;const l=Math.hypot(I.x,I.z);I.x/=l;I.z/=l}if(left<=.05&&(S.g||S.coy>0)){I.jp=true;st.f=1;st.t=0;st.gb=S.gp}return I}
  fly(N.to);if(st.t>.12&&(S.g||S.wr||S.rail)){/* 넘지 못하고 제자리에 내렸으면 다시 뛴다 */if(S.g&&S.g===st.gb&&(N.to.y-S.p.y>.7||Math.hypot(N.to.x-S.p.x,N.to.z-S.p.z)>1.9)){const f=st.from;fresh(st);st.from=f;return I}st.go=false;next()}return I}
 if(N.a==='wall'){const R=S.wr;if(st.f===0){if(!R){if(S.g){next();return I}fly(N.w.p.clone().addScaledVector(N.w.t,3).addScaledVector(N.w.n,.3));return I}const s=a.copy(S.p).sub(R.w.p).dot(R.w.t);I.x=R.w.t.x;I.z=R.w.t.z;if(s>=N.s-Math.abs(st.e)*R.v*.9){I.jp=true;st.f=1;st.t=0}return I}fly(N.to);if(st.t>.12&&(S.g||S.wr||S.rail))next();return I}
 if(N.a==='rail'||N.a==='rails'){const r=S.rail;if(r&&N.a==='rail'&&r!==N.r&&W.plan[st.k+1]?.R?.includes(r)){next();return I}if(!r){if(st.f===0){const q=W.plan[st.k-1];if(q?.to)fly(q.to);if(S.g&&st.t>.5)next();return I}const q=W.plan[st.k+1];if(S.g){next();return I}
    if(st.side){const t=st.side;let bd=9,bi=0;for(let i=0;i<=t.n;i++){const d=Math.hypot(S.p.x+S.v.x*.25-t.P[i].x,S.p.z+S.v.z*.25-t.P[i].z);if(d<bd){bd=d;bi=i}}aim(S,t.P[Math.min(t.n,bi+4)],st,I);return I}
    const e=N.to||(st.k+1<W.plan.length&&W.path.find(b=>b.li>=(N.r||N.R[1]).li)?.home);if(e)fly(e);return I}
  if(st.f===0||st.side===r){st.f=1;st.side=null}
  const obs=[...r.zaps.map(k=>[k.u0,k.u1]),...r.blocks.map(([u,t])=>[u-.55,u+.55,t])].filter(o=>o[1]>S.ru).sort((p,q)=>p[0]-q[0])[0];railAt(r,S.ru,a,b);
  if(obs&&S.rh<=0){const lead=obs[2]?7:(.72*S.rv-(obs[1]-obs[0]))/2,d=obs[0]-S.ru+st.e*S.rv;if(d<lead&&!(st.done===obs[0]+r.i*1e3)){st.done=obs[0]+r.i*1e3;I.jp=true;if(obs[2]){/* 높은 것은 옆 레일로 */const c=N.R.filter(q=>q!==r&&Math.abs(q.i-r.i)===1&&!q.blocks.some(([u,t])=>u>S.ru-2&&u<S.ru+14)).concat(N.R.filter(q=>Math.abs(q.i-r.i)===1))[0];st.side=c;const s=Math.sign((c.P[40].x-r.P[40].x)*-b.z+(c.P[40].z-r.P[40].z)*b.x);I.x=b.x*.5-b.z*s;I.z=b.z*.5+b.x*s}st.e=gs()*.048*sg}}
  if(r.L-S.ru<1+Math.abs(st.e)*6&&!r.kick&&S.rh<=0&&st.done!==-r.i-1){st.done=-r.i-1;I.jp=true}return I}
 if(N.a==='train'){/* 열차: 앞쪽 칸 지붕에서 달리며 다가오는 가로대를 넘는다 */const g=S.g,T0=N.o0,f=along(S,T0,N.ff),r=(S.p.x-T0.x)*N.rr.x+(S.p.z-T0.z)*N.rr.z,go=(df,dr)=>{const l=Math.max(1,Math.hypot(df,dr));I.x=(N.ff.x*df+N.rr.x*dr)/l;I.z=(N.ff.z*df+N.rr.z*dr)/l};
  if(g?.path===W.path.findIndex(b=>b.train)){/* 역에서 기다렸다가 둘째 칸이 옆에 오면 뛴다 */const c=N.cars.find(c=>c.track===0&&c.car<2&&Math.abs(c.f+2-f)<5.5&&c.f<30);if(f<15)go(1,0);else if(r<4.6)go(0,1);else if(c&&!st.go){st.go=1;I.jp=true;go(.45,1)}else if(st.go&&S.g)go(.3,1);return I}
  if(!g){const tr=st.to??(r>(N.X0+N.X1)/2?1:0),X=tr===2?N.out[0]+3:tr?N.X1:N.X0;go(tr===2?.6:st.keep??.25,(X+st.nx-r-((S.v.x-S.bx)*N.rr.x+(S.v.z-S.bz)*N.rr.z)*.1)*1.2);return I}
  if(!g.mv){st.k++;fresh(st);return I}
  const tr=g.track,X=tr?N.X1:N.X0,o=N.n.find(o=>o[1]>f-.2),spd=13.2+((S.v.x)*N.ff.x+(S.v.z)*N.ff.z);let lane=X;st.to=tr;
  /* 막힌 터널이 다가오면 옆 열차로 */if(tr===0&&f>103&&f<131){st.to=1;const ok=N.cars.some(c=>c.track===1&&Math.abs(c.f-f)<6.6);if(r<X+.9)go(.1,1);else if(ok){I.jp=true;go(.1,1)}else go(.4,0);return I}
  if(tr===1&&f>N.out[2]-3&&f<N.out[2]+20){st.to=2;if(r<X+.95)go(0,1);else{I.jp=true;go(.2,1)}return I}
  if(o&&o[0]==='l')lane=X+.95;if(o&&o[0]==='r')lane=X-.95;const inCar=f-g.f,edge=7.5-inCar,fwd=f<100||tr===1&&f<205?1:.3;
  go(g.car===0&&edge<3?0:fwd,(lane+st.nx*.5-r)*1.6);if(o&&typeof o[0]==='number'&&o[0]===tr){const d=o[1]-f-.3+st.e*spd;if(d<spd*.36&&d>0){I.jp=true;st.keep=.25;st.e=gs()*.048*sg}}
  if(edge<.5+Math.abs(st.e)*3&&g.car>0){I.jp=true;st.keep=1}return I}
 if(N.a==='lift'){const q=N.b;if(S.g!==q&&!st.on){aim(S,N.H,st,I);if(S.g&&S.g!==q&&a.copy(N.H).sub(S.p).setY(0).length()<4.2&&st.t>.2)I.jp=false;return I}st.on=1;const u=S.p.y-N.H.y;if(u>N.up-.05||S.g&&S.g!==q){st.on=0;next();return I}
  const o=N.B.find(o=>o[0]>u+.02);let tx=0,tz=0;if(o){if(o[1][0]==='x')tx=o[1][1]==='+'?-1.7:1.7;else tz=o[1][1]==='+'?-1.7:1.7}a.copy(N.H).addScaledVector(N.ro,tx).addScaledVector(N.fo,tz).setY(0);const wait=(st.ou!==o?.[0])?(st.ou=o?.[0],st.rt=S.t+.16+Math.abs(st.e)*2,1):0;if(S.t>=(st.rt||0))aim(S,a,st,I,.8);return I}
 return I}
const M=W.lamps.length,tryN=new Array(M).fill(0),okN=new Array(M).fill(0),tm=new Array(M).fill(0),why={};let full=[],best=1e9;const T0=Date.now();
for(let q=0;q<runs;q++){const S=newState(W,true);S.cp=z0;W.spawn(W,S);S.ev.length=0;const st={k:W.lamps[z0].pl};fresh(st);let cp=z0,t0=0,f0=0,clean=true;tryN[z0]++;
 for(let i=0;i<120*900&&!S.done;i++){const I=drive(S,st);const was=S.p.clone(),pk=st.k;step(W,S,I,DT);if(log==='2'&&i%12===0)console.log(S.clock.toFixed(2),st.k,W.plan[st.k]?.a,S.p.toArray().map(x=>x.toFixed(1)).join(' '),'v',Math.hypot(S.v.x,S.v.z).toFixed(1),S.v.y.toFixed(1),S.g?'g'+(S.g.path??S.g.name):'',S.rail?'rail'+S.rail.i+':'+S.ru.toFixed(0):'',S.wr?'wr'+S.wr.w.i:'',S.climb?'climb':'',(S.prog/W.len*100).toFixed(1)+'%');
  for(const e of S.ev)if(e[0]==='back'){const key=`${cp}: ${e[1]} @할일${pk}(${W.plan[pk]?.a})`;why[key]=(why[key]||0)+1;if(log)console.log(S.clock.toFixed(2),'죽음',key,was.toArray().map(x=>x.toFixed(1)).join(' '));st.k=W.lamps[S.cp].pl;fresh(st);st.on=st.go=st.side=null;st.done=null;clean=false;tryN[cp]++;t0=S.clock}
  S.ev.length=0;if(st.k!==st.pk){st.pk=st.k;st.pt=S.clock}else if(S.clock-st.pt>({train:28,rail:24,rails:24,lift:14}[W.plan[st.k]?.a]||7)&&!S.done){const key=`${cp}: 막힘 @할일${st.k}(${W.plan[st.k]?.a})`;why[key]=(why[key]||0)+1;if(log)console.log('막힘',key,S.p.toArray().map(x=>x.toFixed(1)).join(' '));S.falls++;W.spawn(W,S);S.ev.length=0;st.k=W.lamps[S.cp].pl;st.pk=-1;fresh(st);st.on=st.go=st.side=st.done=null;tryN[cp]++;t0=S.clock;clean=false}
  if(S.cp>cp){okN[cp]++;tm[cp]+=S.clock-t0;if(log)console.log(S.clock.toFixed(2),'등불',S.cp,W.lamps[S.cp].name);cp=S.cp;t0=S.clock;if(cp>=z1)break;tryN[cp]++}if(S.falls-f0>9)break}
 if(S.done){okN[cp]++;tm[cp]+=S.clock-t0;if(clean&&z0===0){full.push(S.clock)}best=Math.min(best,S.clock);if(log)console.log('완주',S.clock.toFixed(2),'추락',S.falls)}}
console.log(`흔들림 ${sg}, ${runs}판, ${((Date.now()-T0)/1000).toFixed(0)}초`);let p=1,tt=0;for(let i=z0;i<Math.min(M,z1);i++){if(!tryN[i])continue;const r=okN[i]/tryN[i];p*=r;const t=tm[i]/okN[i];tt+=t;console.log(`${i} ${W.lamps[i].name.padEnd(9)} 한 번에 ${(r*100).toFixed(0)}%  ${t.toFixed(1)}초  (${okN[i]}/${tryN[i]})`)}
console.log(`한 번도 안 떨어지고 끝까지 ${(p*100).toFixed(1)}%, 안 떨어지면 ${tt.toFixed(1)}초, 길이 ${W.len.toFixed(0)}m`);if(best<1e9)console.log('가장 빠른 판',best.toFixed(2));for(const[k,n]of Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,14))console.log('  ',n,k);
