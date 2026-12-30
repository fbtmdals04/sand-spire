/* 1단계: 뼈대가 있는 GLB 를 가볍게 줄인다(삼각형과 그림 크기).
   준비: npm install @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
   쓰기: node tools/model/prep.mjs 원본.glb 줄인것.glb [남길 비율 .7] [허용 오차 .002] */
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,textureCompress,prune} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
const[,,src,out,ratio=.7,error=.002]=process.argv;if(!out){console.log('쓰기: node tools/model/prep.mjs 원본.glb 줄인것.glb [비율] [오차]');process.exit(1)}
await MeshoptSimplifier.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read(src),prims=()=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()),tris=()=>prims().reduce((n,p)=>n+p.getIndices().getCount()/3,0);
for(const m of d.getRoot().listMaterials())m.setNormalTexture(null).setOcclusionTexture(null).setEmissiveTexture(null).setMetallicFactor(0);
for(const p of prims())for(const s of['TANGENT','TEXCOORD_1','TEXCOORD_2'])p.getAttribute(s)&&p.setAttribute(s,null);
await d.transform(prune({keepLeaves:true}),weld(),...(+ratio<1?[simplify({simplifier:MeshoptSimplifier,ratio:+ratio,error:+error})]:[]),textureCompress({encoder:sharp,targetFormat:'png',resize:[2048,2048]}));
await io.write(out,d);console.log('삼각형',tris());
