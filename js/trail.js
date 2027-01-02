/* 올라간 길 적기: 1초에 12번 자리, 보는 쪽, 자세를 적어 두었다가 글자로 줄인다. 3분이면 2만 글자쯤.
   2장은 세상이 도니까 '별의 좌표'로 적고, 그때의 위쪽(여섯 방향 중 하나)도 함께 적는다 */
import * as T from './three.bundle.js';
export const HZ=12,MAXN=HZ*60*20;/* 20분이 넘는 판은 길을 남기지 않는다 */
const Q=50,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1,0),AX=[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)];
/* 위쪽이 k 일 때 별의 좌표를 똑바로 세우는 회전 */
export const UPQ=AX.map((a,k)=>k===3?new T.Quaternion(1,0,0,0):new T.Quaternion().setFromUnitVectors(a,Y));
const _q=new T.Quaternion(),_v=V(),_u=V();
/* 적는 공책: a 에 한 번에 다섯 칸(x, y, z, 보는 쪽, 자세)씩. c0 은 적기 시작한 때의 시계 */
export const newTrail=(c0=0,a=[])=>({c0,a});
export function rec(R,S){const n=R.a.length/5;if(R.off||S.clock-R.c0<n/HZ-1e-6)return;if(n>=MAXN){R.off=true;R.a=[];return}
 let k=2,f=S.face;_v.copy(S.p);if(S.F){_q.copy(S.F.q).invert();_v.sub(S.F.p).applyQuaternion(_q);_u.copy(Y).applyQuaternion(_q);let m=-2;AX.forEach((a,i)=>{const d=a.dot(_u);if(d>m){m=d;k=i}});_u.set(Math.sin(f),0,Math.cos(f)).applyQuaternion(_q).applyQuaternion(UPQ[k]);f=Math.atan2(_u.x,_u.z)}
 R.a.push(Math.round(_v.x*Q),Math.round(_v.y*Q),Math.round(_v.z*Q),Math.round(f/6.283185*64)&63,(S.rail?S.rh>0?0:6:S.wr?S.wr.w.n.x*Math.cos(S.face)-S.wr.w.n.z*Math.sin(S.face)<0?3:7:(S.g?1:0)|(S.climb?2:0)|(S.wind?4:0))|k<<3)}/* 3장의 자세: 6 레일, 3 왼쪽 벽, 7 오른쪽 벽 */
/* 공책이 시계와 맞는지: 중간이 비어 있으면 못 쓴다 */
export const whole=(R,clock)=>!!R&&!R.off&&Math.abs(R.a.length/5/HZ-(clock-R.c0))<.5;
/* 줄이기: 자리는 '바로 앞의 움직임에서 얼마나 달라졌는지'만 적는다 */
export function pack(a){const o=[];let px=[0,0,0],dx=[0,0,0],fl=-1;const num=v=>{v=v<0?-v*2-1:v*2;while(v>127){o.push(v&127|128);v=Math.floor(v/128)}o.push(v)};
 for(let i=0;i<a.length;i+=5){const c=a[i+4]!==fl;o.push(a[i+3]|(c?64:0));if(c)o.push(fl=a[i+4]);for(let j=0;j<3;j++){const d=a[i+j]-px[j];num(d-dx[j]);dx[j]=d;px[j]=a[i+j]}}
 let s='';for(let i=0;i<o.length;i+=8192)s+=String.fromCharCode(...o.slice(i,i+8192));return btoa(s)}
/* 펴기: 남이 올린 글자이니 이상하면 null */
export function unpack(t){try{if(typeof t!=='string'||t.length>2e5)return null;const s=atob(t),a=[];let i=0,px=[0,0,0],dx=[0,0,0],fl=17;const get=()=>{if(i>=s.length)throw 0;return s.charCodeAt(i++)},num=()=>{let v=0,m=1,b;do{b=get();v+=(b&127)*m;m*=128;if(m>1e10)throw 0}while(b>127);return v%2?-(v+1)/2:v/2};
 while(i<s.length){const b=get();if(b&64){fl=get();if(fl>>3>5)throw 0}const r=a.length;for(let j=0;j<3;j++){dx[j]+=num();px[j]+=dx[j];if(Math.abs(px[j])>1e5)throw 0;a.push(px[j])}a.push(b&63,fl);if(r/5>MAXN)throw 0}return a.length>=10?a:null}catch{return null}}
/* t 초의 모습: p 와 v 는 똑바로 세운 좌표, up 은 위쪽 번호 */
export function at(a,t,o){const n=a.length/5,x=Math.max(0,Math.min(n-1,t*HZ)),i=Math.min(n-2,Math.floor(x)),u=x-i,k=u<.5?i:i+1,K=a[k*5+4]>>3,R=UPQ[K],P=(j,w)=>{j=Math.max(0,Math.min(n-1,j))*5;return w.set(a[j],a[j+1],a[j+2]).divideScalar(Q).applyQuaternion(R)};
 const p0=P(i-1,o.a??=V()),p1=P(i,o.b??=V()),p2=P(i+1,o.c??=V()),p3=P(i+2,o.d??=V()),end=x>=n-1;o.p??=V();o.v??=V();
 if(p1.distanceTo(p2)>6){o.p.copy(u<.5?p1:p2);o.v.set(0,0,0)}/* 등불로 옮겨진 자리 */else{const far=p0.distanceTo(p1)>6||p2.distanceTo(p3)>6;for(const c of'xyz'){const A=p1[c],B=p2[c],m=far?B-A:(B-p0[c])/2,w=far?B-A:(p3[c]-A)/2,d=A-B;o.p[c]=((2*d+m+w)*u-3*d-2*m-w)*u*u+m*u+A;o.v[c]=end?0:((3*(2*d+m+w)*u+2*(-3*d-2*m-w))*u+m)*HZ}}
 const f=a[i*5+3],g=((a[i*5+8]-f+96)&63)-32;o.face=(f+(a[i*5+9]>>3===a[i*5+4]>>3?g*u:u<.5?0:g))/64*6.283185;const s=a[k*5+4];o.s=s&7;o.g=!!(s&1);o.climb=!!(s&2);o.wind=!!(s&4);o.up=K;o.i=i;return o}
/* 그 자리(별의 좌표)를 처음 지나간 때. 중간 등불에서 이어 갈 때 나란히 출발시키려고 쓴다 */
export function when(a,p,r=2.5){for(let i=0;i<a.length;i+=5)if(Math.hypot(a[i]/Q-p.x,a[i+1]/Q-p.y,a[i+2]/Q-p.z)<r)return i/5/HZ;return 0}
