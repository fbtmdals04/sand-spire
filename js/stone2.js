/* 2장 돌 모양: 눈에 보이는 겉모습만 만든다. 부딪히는 판정은 world2.js 의 상자 그대로 */
import * as T from './three.bundle.js';
const fr=x=>x-Math.floor(x),hs=(a,b,c)=>fr(Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453);
const ns=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-X),v=s(y-Y),w=s(z-Z),L=(a,b,t)=>a+(b-a)*t,g=(i,j,k)=>hs(X+i,Y+j,Z+k);return L(L(L(g(0,0,0),g(1,0,0),u),L(g(0,1,0),g(1,1,0),u),v),L(L(g(0,0,1),g(1,0,1),u),L(g(0,1,1),g(1,1,1),u),v),w)};
/* 이웃한 면의 각이 완만하면 부드럽게, 급하면 모서리로 남긴다 */
function crease(g,cos){g=g.toNonIndexed();const P=g.attributes.position,n=P.count,F=[],m=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),N=new Float32Array(n*3);
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1).sub(a);c.fromBufferAttribute(P,i+2).sub(a);const f=new T.Vector3().crossVectors(b,c);F.push(f);for(let k=0;k<3;k++){const q=`${Math.round(P.getX(i+k)*500)},${Math.round(P.getY(i+k)*500)},${Math.round(P.getZ(i+k)*500)}`;(m.get(q)||m.set(q,[]).get(q)).push(i+k)}}
 const U=F.map(f=>f.clone().normalize());for(const L of m.values())for(const i of L){const u=U[i/3|0];a.set(0,0,0);for(const j of L)if(U[j/3|0].dot(u)>cos)a.add(F[j/3|0]);a.normalize();if(!a.lengthSq())a.set(0,1,0);N.set([a.x,a.y,a.z],i*3)}
 g.setAttribute('normal',new T.BufferAttribute(N,3));return g}
function tag(g,w,t,l,k,z){const n=g.attributes.position.count,H=new Float32Array(n*4),Z=new Float32Array(n).fill(z);for(let i=0;i<n;i++)H.set([w/2,t/2,l/2,k],i*4);g.setAttribute('aH',new T.BufferAttribute(H,4));g.setAttribute('aZ',new T.BufferAttribute(Z,1));return g}
/* 깨진 모서리의 돌판 + 아래에 매달린 바위(deep) */
export function slab(w,t,l,k,zone,seed,deep,chip=.09){const sx=Math.max(2,Math.min(14,Math.round(w/.5))),sz=Math.max(2,Math.min(18,Math.round(l/.5))),E=[];
 for(let i=0;i<sx;i++)E.push([-w/2+w*i/sx,-l/2,0,-1]);for(let i=0;i<sz;i++)E.push([w/2,-l/2+l*i/sz,1,0]);for(let i=0;i<sx;i++)E.push([w/2-w*i/sx,l/2,0,1]);for(let i=0;i<sz;i++)E.push([-w/2,l/2-l*i/sz,-1,0]);
 const n=E.length,P=[],I=[],ring=f=>{for(const e of E)P.push(...f(e))},mn=Math.min(w,l);
 const cut=e=>{const c=ns(e[0]*1.7+seed,seed*3.1,e[1]*1.7);return .025+chip*Math.pow(Math.max(0,c-.35)/.65,1.6)*1.9};
 ring(e=>{const c=cut(e),x=Math.sign(e[0])*Math.max(0,Math.abs(e[0])-c),z=Math.sign(e[1])*Math.max(0,Math.abs(e[1])-c);return[x,0,z]});
 ring(e=>[e[0],-Math.min(t*.45,cut(e)*1.15),e[1]]);ring(e=>[e[0],-t*.98,e[1]]);
 if(deep>0){const S=[[.93,.10],[.80,.42],[.55,.74],[.24,.95]];S.forEach(([s,d],j)=>ring(e=>{const r=ns(e[0]*1.1+seed,j*1.7,e[1]*1.1+seed),q=s*(.82+.34*r);return[e[0]*q,-t-deep*d*(.45+1.0*r),e[1]*q]}))}
 const R=P.length/3/n;for(let j=0;j<R-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c)}
 const top=P.length/3;P.push(0,0,0);const bot=top+1;P.push(0,deep>0?-t-deep*(.8+.3*hs(seed,1,2)):-t,0);for(let i=0;i<n;i++){const j=(i+1)%n;I.push(top,j,i,bot,(R-1)*n+i,(R-1)*n+j)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return tag(crease(g,.80),w,t,l,k,zone)}
const join=L=>{const g=new T.BufferGeometry();for(const[n,s]of[['position',3],['normal',3],['aH',4],['aZ',1]]){const A=new Float32Array(L.reduce((q,o)=>q+o.attributes[n].array.length,0));let k=0;for(const o of L){A.set(o.attributes[n].array,k);k+=o.attributes[n].array.length}g.setAttribute(n,new T.BufferAttribute(A,s))}return g};
/* 부러진 기둥 (홈 파인 몸통 + 받침) */
function column(r,h,seed){const n=28,m=6,P=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const a=i/n*6.28318,f=1-.07*(i%2),y=j===m?h*(.80+.32*ns(Math.cos(a)*1.3+seed,seed,Math.sin(a)*1.3)):h*.8*j/m,q=r*f*(1-.12*j/m);P.push(Math.cos(a)*q,y,Math.sin(a)*q)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}P.push(0,h*.9,0);for(let i=0;i<n;i++)I.push(m*n+(i+1)%n,m*n+i,(m+1)*n);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const s=tag(crease(g,.75),90,90,90,10,0),b=slab(r*2.7,r*.6,r*2.7,10,0,seed,0,.05).translate(0,r*.6,0);return[s,b]}
export const FAR=[
 ()=>slab(3.4,1.1,2.8,10,0,3,4.4,.5),()=>slab(2,.8,2.6,10,0,8,2.2,.4),
 ()=>join([slab(6.4,.7,5,10,0,5,4.6,.35),...column(.42,4.6,1).map(g=>g.translate(-2,0,-1.3)),...column(.42,2.4,4).map(g=>g.translate(-2,0,1.3)),...column(.42,3.6,7).map(g=>g.translate(1.9,0,-1.3)),...column(.42,1.1,9).map(g=>g.translate(1.9,0,1.3)),slab(4.9,.5,1.1,10,0,11,0,.2).rotateZ(.0).translate(0,4.55,-1.3).translate(-.1,0,0)]),
 ()=>join(column(.7,8.5,2).map(g=>g.translate(0,-4,0)))];
