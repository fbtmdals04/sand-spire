/* 내 캐릭터: 사용자가 고른 GLB 파일을 이 기기 안에서 게임 뼈대에 맞게 바꾼다. 파일은 어디에도 올라가지 않는다 */
import * as T from './three.bundle.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),bad=m=>{const e=new Error(m);e.say=m;throw e};
// 게임 뼈 번호: 골반 허리 가슴 목 머리 / 왼팔 아래팔 손 / 오른팔.. / 왼다리 정강이 발 / 오른다리..
const N=17,side=(l,r)=>(s,k)=>s==='l'?l+k:r+k,arm=side(5,8),leg=side(11,14);
function bone(n){n=n.toLowerCase().replace(/^(mixamorig|cc_base)\d*[:_]?/,'').replace(/_0\d+$/,'');const u=n.replace(/[_\s.]/g,'');
 if(/^(pelvis|hips?|boneroot)$/.test(u))return 0;if(/^(waist|spine|spine0?1|spine0?[23])$/.test(u))return/^spine_01$/.test(n)?0:u==='spine2'||u==='spine02'&&n==='spine02'?2:1;if(/^spine0?[45]$/.test(u))return 2;if(/^(neck|neck0?1|necktwist0?1)$/.test(u))return 3;if(u==='head')return 4;
 let m=/^(upperarm|lowerarm|forearm|hand|thigh|calf|foot)([lr])$/.exec(u)||null,p,s;if(m)[,p,s]=m;else if(m=/^([lr])(upperarm|lowerarm|forearm|hand|thigh|calf|foot)$/.exec(u))[,s,p]=m;else if(m=/^(left|right)(arm|forearm|hand|upleg|leg|foot)$/.exec(u)){s=m[1][0];p={arm:'upperarm',forearm:'forearm',hand:'hand',upleg:'thigh',leg:'calf',foot:'foot'}[m[2]]}else return-1;
 return{upperarm:arm(s,0),lowerarm:arm(s,1),forearm:arm(s,1),hand:arm(s,2),thigh:leg(s,0),calf:leg(s,1),foot:leg(s,2)}[p]}
const CT={5121:[Uint8Array,255],5123:[Uint16Array,65535],5125:[Uint32Array,1],5126:[Float32Array,1],5120:[Int8Array,127],5122:[Int16Array,32767]},SZ={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
export async function convert(file){
 const buf=await file.arrayBuffer(),dv=new DataView(buf);if(buf.byteLength<20||dv.getUint32(0,true)!==0x46546c67)bad('GLB 형식 파일을 골라 주세요');
 const jl=dv.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),bin=28+jl;
 if(g.extensionsRequired?.some(e=>/draco|meshopt/i.test(e)))bad('압축된 파일이라 열 수 없어요');if(!g.skins?.length)bad('뼈대가 없는 파일이라 움직일 수 없어요');
 const acc=i=>{const a=g.accessors[i],bv=g.bufferViews[a.bufferView],[A,mx]=CT[a.componentType],c=SZ[a.type],st=bv.byteStride||A.BYTES_PER_ELEMENT*c,o=bin+(bv.byteOffset||0)+(a.byteOffset||0),out=new Float64Array(a.count*c);if(o%A.BYTES_PER_ELEMENT||st%A.BYTES_PER_ELEMENT){const u=new Uint8Array(buf);for(let k=0;k<a.count;k++){const t=new A(u.slice(o+k*st,o+k*st+c*A.BYTES_PER_ELEMENT).buffer);for(let j=0;j<c;j++)out[k*c+j]=t[j]}}else{const s=st/A.BYTES_PER_ELEMENT,t=new A(buf,o,(a.count-1)*s+c);for(let k=0;k<a.count;k++)for(let j=0;j<c;j++)out[k*c+j]=t[k*s+j]}if(a.normalized)for(let k=0;k<out.length;k++)out[k]/=mx;return out};
 // 마디의 위치
 const nn=g.nodes,par=nn.map(()=>-1);nn.forEach((n,i)=>n.children?.forEach(c=>par[c]=i));const W=[],world=i=>W[i]??=(()=>{const n=nn[i],m=new T.Matrix4();n.matrix?m.fromArray(n.matrix):m.compose(V(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),V(...(n.scale||[1,1,1])));return par[i]<0?m:world(par[i]).clone().multiply(m)})();
 const own=nn.map((n,i)=>bone(n.name||'')),grp=i=>{while(i>=0){if(own[i]>=0)return own[i];i=par[i]}return 0},J=Array(N).fill(null);
 const depth=i=>{let d=0;while((i=par[i])>=0)d++;return d};nn.map((_,i)=>i).sort((a,b)=>depth(a)-depth(b)).forEach(i=>{const k=own[i];if(k>=0&&!J[k])J[k]=V().setFromMatrixPosition(world(i))});
 {const miss=[0,4,5,6,8,9,11,12,13,14,15,16].filter(k=>!J[k]);if(miss.length)bad('사람 모양 뼈대를 찾지 못했어요')}
 J[1]??=J[0].clone().lerp(J[4],.25);J[2]??=J[0].clone().lerp(J[4],.5);J[3]??=J[2].clone().lerp(J[4],.7);J[7]??=J[6].clone().add(J[6].clone().sub(J[5]).multiplyScalar(.85));J[10]??=J[9].clone().add(J[9].clone().sub(J[8]).multiplyScalar(.85));
 // 팔은 내리고 다리는 모은다: 게임 동작이 시작하는 자세
 const flip=J[5].x<0,O=new T.Matrix4();if(flip){O.makeRotationY(Math.PI);J.forEach(j=>j.applyMatrix4(O))}
 const E=Array.from({length:N},()=>new T.Matrix4()),R=J.map(j=>j.clone()),turn=(a,b,to,kids)=>{const q=new T.Quaternion().setFromUnitVectors(R[b].clone().sub(R[a]).normalize(),to.normalize()),m=new T.Matrix4().makeTranslation(R[a].x,R[a].y,R[a].z).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-R[a].x,-R[a].y,-R[a].z));E[a].premultiply(m);for(const k of kids){E[k].premultiply(m);R[k].applyMatrix4(m)}};
 for(const[a,s]of[[5,1],[8,-1]]){turn(a,a+1,V(s*.13,-1,0),[a+1,a+2]);turn(a+1,a+2,V(s*.03,-1,.05),[a+2])}
 for(const[a,s]of[[11,1],[14,-1]]){turn(a,a+1,V(s*.045,-1,.01),[a+1,a+2]);turn(a+1,a+2,V(s*.02,-1,-.03),[a+2]);const f=a+2;E[f].makeTranslation(R[f].x-J[f].x,R[f].y-J[f].y,R[f].z-J[f].z)}
 // 그림을 한 장으로
 const mats=g.materials||[],tex=mats.map(m=>(m.pbrMetallicRoughness?.baseColorTexture??m.extensions?.KHR_materials_pbrSpecularGlossiness?.diffuseTexture)?.index),src=i=>i==null?-1:g.textures[i].source??g.textures[i].extensions?.EXT_texture_webp?.source??-1;
 const pr=[];nn.forEach((n,i)=>{if(n.mesh==null)return;for(const p of g.meshes[n.mesh].primitives){const m=mats[p.material];if((p.mode??4)!==4||p.attributes.JOINTS_0==null||(m?.alphaMode==='BLEND'&&/occl|tear|cornea|lash|boxer/i.test(m.name||'')))continue;pr.push({p,skin:n.skin,me:!!m?.pbrMetallicRoughness&&!m.pbrMetallicRoughness.metallicRoughnessTexture&&m.pbrMetallicRoughness.metallicFactor>.5,im:src(tex[p.material]),f:m?.pbrMetallicRoughness?.baseColorFactor??[1,1,1,1]})}});if(!pr.length)bad('보여 줄 모양이 없는 파일이에요');
 const ims=[...new Set(pr.map(q=>q.im))],n=Math.ceil(Math.sqrt(ims.length)),S=2048,t=S/n|0,cv=document.createElement('canvas');cv.width=cv.height=S;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,S,S);
 for(let k=0;k<ims.length;k++){if(ims[k]<0)continue;const im=g.images[ims[k]],bv=g.bufferViews[im.bufferView],b=await createImageBitmap(new Blob([new Uint8Array(buf,bin+(bv.byteOffset||0),bv.byteLength)],{type:im.mimeType}));cx.drawImage(b,(k%n)*t,(k/n|0)*t,t,t);b.close()}
 // 점마다 자세를 바꿔 굽는다
 const P=[],No=[],U=[],Co=[],Mt=[],SI=[],SW=[],I=[],m=new T.Matrix4(),v=V(),q=V(),a=V(),b=V(),nm=V();
 for(const{p,skin,im,f,me}of pr){const sk=g.skins[skin],ib=sk.inverseBindMatrices!=null?acc(sk.inverseBindMatrices):null,Mj=sk.joints.map((j,k)=>{const w=world(j).clone();if(ib)w.multiply(new T.Matrix4().fromArray(ib,k*16));return O.clone().multiply(w)}),Gj=sk.joints.map(grp),F=Mj.map((w,k)=>E[Gj[k]].clone().multiply(w));
  const A=p.attributes,ps=acc(A.POSITION),ns=A.NORMAL!=null?acc(A.NORMAL):null,uv=A.TEXCOORD_0!=null?acc(A.TEXCOORD_0):null,js=acc(A.JOINTS_0),ws=acc(A.WEIGHTS_0),st=P.length/3,c=ps.length/3,ti=ims.indexOf(im),ox=(ti%n)*t,oy=(ti/n|0)*t;
  for(let i=0;i<c;i++){v.fromArray(ps,i*3);q.set(0,0,0);nm.set(0,0,0);const w=new Float32Array(N);let sum=0;for(let k=0;k<4;k++)sum+=ws[i*4+k];for(let k=0;k<4;k++){const x=ws[i*4+k]/(sum||1),j=js[i*4+k];if(!x)continue;w[Gj[j]]+=x;q.addScaledVector(a.copy(v).applyMatrix4(F[j]),x);if(ns){m.copy(F[j]);b.fromArray(ns,i*3).transformDirection(m);nm.addScaledVector(b,x)}}
   P.push(q.x,q.y,q.z);nm.normalize();No.push(nm.x,nm.y,nm.z);let x=uv?uv[i*2]:.5,y=uv?uv[i*2+1]:.5;x-=Math.floor(x);y-=Math.floor(y);U.push((ox+1+x*(t-2))/S,(oy+1+y*(t-2))/S);Mt.push(me?1:0);Co.push(f[0]*255,f[1]*255,f[2]*255);
   const top=[...w.keys()].sort((d,e)=>w[e]-w[d]).slice(0,4),s=top.reduce((d,k)=>d+w[k],0)||1;for(const k of top){SI.push(k);SW.push(w[k]/s)}}
  if(p.indices!=null)for(const i of acc(p.indices))I.push(st+i);else for(let i=0;i<c;i++)I.push(st+i)}
 if(P.length/3>120000)bad('모양이 너무 복잡해서 이 게임에는 무거워요');
 let lo=1e9,hi=-1e9;for(let i=1;i<P.length;i+=3){lo=Math.min(lo,P[i]);hi=Math.max(hi,P[i])}const h=1.745/(hi-lo),cx0=R[0].x,cz0=R[0].z;for(let i=0;i<P.length;i+=3){P[i]=(P[i]-cx0)*h;P[i+1]=(P[i+1]-lo)*h;P[i+2]=(P[i+2]-cz0)*h}
 const jpg=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));
 return{v:1,name:String(g.asset?.extras?.title||file.name.replace(/\.[^.]+$/,'')).slice(0,40),mt:new Uint8Array(Mt),pos:new Float32Array(P),nor:new Float32Array(No),uv:new Float32Array(U),col:new Uint8Array(Co),si:new Uint8Array(SI),sw:new Float32Array(SW),idx:new Uint32Array(I),B:R.map(j=>[(j.x-cx0)*h,(j.y-lo)*h,(j.z-cz0)*h]),tex:jpg}}
export async function open(d){const g=new T.BufferGeometry(),n=d.pos.length/3,A=(k,a,s,z)=>g.setAttribute(k,new T.BufferAttribute(a,s,z)),aM=new Float32Array(n*2);for(let i=0;i<n;i++){aM[i*2]=d.mt?.[i]?6.3:6;aM[i*2+1]=1}
 A('position',d.pos,3);A('normal',d.nor,3);A('uv',d.uv,2);A('color',d.col,3,true);A('skinIndex',d.si,4);A('skinWeight',d.sw,4);A('aM',aM,2);g.setIndex(new T.BufferAttribute(d.idx,1));
 const u=URL.createObjectURL(d.tex),im=new Image();im.src=u;try{await im.decode()}finally{URL.revokeObjectURL(u)}const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return{g,t,B:d.B}}
