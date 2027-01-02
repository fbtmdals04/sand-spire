/* 1등 그림자: 적어 둔 길(trail.js)을 따라 움직이는 금빛 모습과 머리 위 이름. 부딪히지 않는다.
   2장의 '4초 전의 나'(파란 그림자)와 헷갈리지 않게 금빛으로 한다 */
import * as T from './three.bundle.js';import {Hero} from './hero.js';import {at,UPQ} from './trail.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ONE=V(1,1,1),WL={s:1},WR={s:-1};
export class Shade{
 constructor(scene){const G=this.G=new T.Group();G.matrixAutoUpdate=false;G.visible=false;scene.add(G);const H=this.h=new Hero(G);
  /* 그때 쓴 캐릭터의 색을 어둡게 비치고 가장자리만 금빛: 낮의 사막에서도 밤의 우주에서도 보인다. 먼저 앞뒤 거리만 적어(pre) 팔다리가 겹쳐 비치지 않게 한다 */
  const m=this.m=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.6,fog:false,toneMapped:false,side:T.DoubleSide});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);outgoingLight=mix(vec3(.10,.035,.015)+diffuseColor.rgb*.62,vec3(1.,.72,.16),smoothstep(.12,.62,rim));diffuseColor.a*=.62+.6*rim;\n#include <opaque_fragment>').replace('#include <common>','#include <common>\n#ifndef FLAT_SHADED\nvarying vec3 vNormal;\n#endif').replace('#include <normal_pars_fragment>','')};
  const pre=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});H.plain=true;H.l.visible=false;H.pl.visible=false;
  const both=(q,add)=>{q.castShadow=q.receiveShadow=false;q.material=m;q.renderOrder=6;add(q)};
  both(H.m,q=>{const c=new T.SkinnedMesh(q.geometry,pre);c.bind(q.skeleton,q.bindMatrix);c.frustumCulled=false;c.renderOrder=5;q.parent.add(c);this.m2=c});both(H.c,q=>{const c=new T.Mesh(q.geometry,pre);c.frustumCulled=false;c.renderOrder=5;this.c2=c;G.add(c)});
  const c=this.cv=document.createElement('canvas');c.width=512;c.height=128;this.tx=new T.CanvasTexture(c);this.tx.colorSpace=T.SRGBColorSpace;this.tag=new T.Sprite(new T.SpriteMaterial({map:this.tx,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));/* 이름은 벽 너머에서도 보여서 어디쯤 갔는지 알 수 있다 */this.tag.renderOrder=7;G.add(this.tag);this.o={};this.S={p:V(),v:V(),climb:null};this.off()}
 off(){this.a=null;this.G.visible=false}
 /* 캐릭터 바꾸기. 모델을 아직 못 받았으면 여행자 모습 */
 wear(k){const H=this.h;H.set(k);if(this.m2.geometry===H.m.geometry)return;this.m2.geometry=H.m.geometry;this.m.map=H.tex;this.m.needsUpdate=true}
 /* 길과 이름 바꾸기 */
 set(a,name,ch=1){this.a=a;this.ch=ch;this.last=-9;const g=this.cv.getContext('2d');g.clearRect(0,0,512,128);g.font='800 54px Hahmlet,"Noto Serif KR",serif';g.textAlign='center';g.textBaseline='middle';const w=Math.min(500,g.measureText(name).width+56);g.fillStyle='#34150fc8';g.beginPath();g.roundRect?g.roundRect(256-w/2,20,w,88,28):g.rect(256-w/2,20,w,88);g.fill();g.fillStyle='#ffd66b';g.fillText(name,256,66,460);this.tx.needsUpdate=true}
 /* t 초의 모습을 보인다. F 는 2장의 세상 기울기, me 는 내 자리, eye 는 카메라 */
 show(dt,t,F,me,eye){if(!this.a){this.G.visible=false;return}const o=at(this.a,t,this.o),S=this.S,H=this.h,G=this.G;
  const jump=Math.abs(t-this.last)>.6||this.up!==o.up||S.p.distanceTo(o.p)>3;this.last=t;this.up=o.up;S.p.copy(o.p);S.v.copy(o.v);S.face=o.face;S.g=o.g||null;S.wind=o.wind;S.air=o.g||o.climb?0:(S.air||0)+dt;if(this.ch===3&&(o.s===3||o.s>5)){S.rail=o.s===6;S.wr=S.rail?null:o.s===3?WL:WR;S.g=null;S.wind=o.climb=false}else S.rail=S.wr=null;S.climb=o.climb?{t:Math.min(1,(S.climb?.t||0)+dt/.45)}:null;if(jump)H.reset();
  /* 망토는 세상 좌표로 흔들리니, 똑바로 선 채로 계산한 다음에 통째로 기울인다 */
  G.visible=true;G.matrix.identity();G.updateMatrixWorld(true);H.update(dt,S,{night:0,floor:null});
  if(F)G.matrix.compose(F.p,new T.Quaternion().copy(F.q).multiply(UPQ[o.up].clone().invert()),ONE);G.updateMatrixWorld(true);
  const P=S.p.clone().applyMatrix4(G.matrix),d=P.distanceTo(eye),n=P.distanceTo(me);/* 나와 겹쳐 있으면 흐려진다 */const k=T.MathUtils.smoothstep(n,.5,2.2)*T.MathUtils.smoothstep(d,1,2.5);this.m.opacity=.9*k;H.show(k>.02);this.c2.visible=H.c.visible;H.l.visible=false;
  const s=T.MathUtils.clamp(d*.09,.7,9);this.tag.position.copy(S.p);this.tag.position.y+=2.0+s*.2;this.tag.scale.set(s*2.2,s*.55,1);this.tag.material.opacity=k;this.tag.visible=k>.02}
}
