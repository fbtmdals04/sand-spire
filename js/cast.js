/* 기본 캐릭터 모델: data/hero_*.bin 하나에 정점과 그림이 함께 들어 있다. 고른 캐릭터만 받아 온다 */
export const CAST=[{id:1,file:'speed',name:'IShowSpeed'},{id:101,file:'spider',name:'스파이더맨'},{id:102,file:'iron',name:'아이언맨'}];
const got={};
/* 파일을 풀어 mine.js 의 open() 이 받는 모양으로 돌려준다 */
async function read(c){const r=await fetch(`data/hero_${c.file}.bin?v=1`);if(!r.ok)throw Error('hero '+r.status);const b=await r.arrayBuffer(),hl=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl))),n=h.n;let o=4+hl;
 const take=(A,k)=>{const a=new A(b,o,k);o+=Math.ceil(a.byteLength/4)*4;return a},idx=take(h.i32?Uint32Array:Uint16Array,h.ni),p=take(Uint16Array,n*3),u=take(Uint16Array,n*2),no=take(Int8Array,n*3),si=take(Uint8Array,n*4),w=take(Uint8Array,n*4),col=take(Uint8Array,n*3),mt=take(Uint8Array,n);
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),sw=new Float32Array(n*4);for(let i=0;i<n*3;i++){const a=i%3;pos[i]=h.lo[a]+p[i]/65535*(h.hi[a]-h.lo[a]);nor[i]=no[i]/127}for(let i=0;i<n*4;i+=4){const s=w[i]+w[i+1]+w[i+2]+w[i+3]||1;for(let k=0;k<4;k++)sw[i+k]=w[i+k]/s}
 return{pos,nor,uv:Float32Array.from(u,x=>x/65535),col,si,sw,idx,mt,B:h.B,tex:new Blob([new Uint8Array(b,o,h.img)],{type:'image/jpeg'})}}
export const fetchHero=(id,use)=>{const c=CAST.find(x=>x.id===id);return got[id]??=read(c).then(d=>use(id,d)).catch(e=>{delete got[id];throw e})};
