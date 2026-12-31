/* 소리: 배경음악(세 겹을 상황에 맞게 섞기)과 재질별 효과음 */
const raw={};let A=null,out,mus,mlp,fx,echo,noise,spr=null,map=null,off=0,stems=null,vm=.7,vs=.9,mute=false,wind,flap,last={},duck=0;
const LOOP=96,LEAD=.25; // 음악 한 바퀴 길이(초), 파일 앞쪽 여유
const SRC={m0:'data/m0.mp3',m1:'data/m1.mp3',m2:'data/m2.mp3',m3:'data/m3.mp3',m4:'data/m4.mp3',sfx:'data/sfx.mp3'};
/* IShowSpeed 캐릭터(1번)의 기본 소리: [파일, 시작(초), 길이(초), 크기]. 직접 넣은 소리가 있으면 그게 먼저예요 */
const BASE={'1jump':['speed_jump',.18,.70,1.4],'1rare':['speed_rare',.34,2.10,.65],'1fall':['speed_fall',.20,3.02,.5],'1goal':['speed_goal',0,5.2,1.1]},base={};for(const k in BASE)SRC[k]=`data/${BASE[k][0]}.mp3`;
/* 게임을 여는 동안 미리 받아 두기 */
export function preload(){fetch('data/sfx.json').then(r=>r.json()).then(j=>map=j).catch(()=>{});for(const k in SRC)raw[k]=fetch(SRC[k]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>null)}
/* 첫 터치 뒤에만 소리를 켤 수 있어요 */
export function start(){if(A){if(A.state!=='running')A.resume?.();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
 const g=v=>{const n=A.createGain();n.gain.value=v;return n},lim=A.createDynamicsCompressor();lim.threshold.value=-7;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.18;out=g(mute?0:1);const clip=A.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++){const x=(i/512-1)*1.6;cv[i]=Math.tanh(x*1.05)*.93}clip.curve=cv;const pre=g(1/1.6);out.connect(lim).connect(pre).connect(clip).connect(A.destination);
 mus=g(vm*1.4);mlp=A.createBiquadFilter();mlp.type='lowpass';mlp.frequency.value=18000;mlp.Q.value=.4;mlp.connect(mus).connect(out);fx=g(vs);fx.connect(out);
 echo=A.createDelay(1);echo.delayTime.value=.31;const fb=g(.33),el=A.createBiquadFilter();el.type='lowpass';el.frequency.value=2600;echo.connect(el).connect(fb).connect(echo);el.connect(fx);
 const n=A.sampleRate*3|0;noise=A.createBuffer(1,n,A.sampleRate);const d=noise.getChannelData(0);let b0=0,b1=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b0=.985*b0+w*.10;b1=.7*b1+w*.22;d[i]=(b0+b1)*.8}
 const air=(f,q)=>{const s=A.createBufferSource();s.buffer=noise;s.loop=true;const b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const v=g(0);s.connect(b).connect(v);s.start(0,Math.random()*2);return{b,v}};
 wind=air(320,.6);wind.v.connect(fx);flap=air(420,.8);const am=g(.5),lfo=A.createOscillator(),lg=g(.5);lfo.type='triangle';lfo.frequency.value=12;lfo.connect(lg).connect(am.gain);lfo.start();flap.v.connect(am).connect(fx);flap.o=lfo;
 const dec=async k=>{const b=await raw[k];raw[k]=null;return b?A.decodeAudioData(b):null};
 for(const k in BASE)dec(k).then(b=>{if(b)base[k]=b}).catch(()=>{});
 dec('sfx').then(b=>{if(!b)return;const x=b.getChannelData(0);let m=0,i0=0;for(let i=0;i<b.sampleRate*.18;i++)if(Math.abs(x[i])>m){m=Math.abs(x[i]);i0=i}off=i0/b.sampleRate-.05;spr=b}).catch(()=>{});
 (async()=>{const bs=[];for(const k of['m0','m1','m2','m3'])bs.push(await dec(k).catch(()=>null));if(!bs[0])return;const t=A.currentTime+.08;stems=bs.map(b=>{const v=g(0);v.connect(mlp);if(!b)return v;const s=A.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=LEAD;s.loopEnd=LEAD+LOOP;s.connect(v);s.start(t,LEAD);return v})})()}
/* 2장 음악: 처음 들어갈 때 풀고, 멈춘 시간에서는 음악도 같이 느려져요 */
let two=null,twoB=null,twoOn=false;function chap2(on,tf){if(on&&!twoB){twoB=1;(async()=>{const b=raw.m4&&await raw.m4;raw.m4=null;if(!b)return;const d=await A.decodeAudioData(b),v=A.createGain(),s=A.createBufferSource();v.gain.value=0;s.buffer=d;s.loop=true;s.loopStart=LEAD;s.loopEnd=LEAD+48;s.connect(v).connect(mlp);s.start(0,LEAD);two={v,s}})().catch(()=>{})}
 if(two){two.s.playbackRate.setTargetAtTime(.25+.75*tf,A.currentTime,.12);return true}return on}
export const suspend=()=>A?.suspend?.(),resume=()=>A?.resume?.(),ready=()=>({ctx:A?.state,sfx:!!spr,music:!!stems,off});
export function volume(m,s,q){vm=m;vs=s;mute=q;if(!A)return;const t=A.currentTime;mus.gain.setTargetAtTime(vm*1.4,t,.05);fx.gain.setTargetAtTime(vs,t,.05);out.gain.setTargetAtTime(mute?0:1,t,.03)}
/* 녹음 효과음 하나 재생. 같은 소리가 연달아 나오지 않게 골라요 */
export function sfx(k,v=1,rate=1,at=0,pan=0){const L=map?.[k];if(!A||!spr||!L)return;let i=Math.random()*L.length|0;if(L.length>1&&i===last[k])i=(i+1)%L.length;last[k]=i;const s=A.createBufferSource(),g=A.createGain();s.buffer=spr;s.playbackRate.value=rate*(.94+Math.random()*.12);g.gain.value=v*(.88+Math.random()*.24);s.connect(g);if(pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=pan;g.connect(p).connect(fx)}else g.connect(fx);const[o,d]=L[i];s.start(A.currentTime+at,Math.max(0,o+off-.002),d+.02)}
export function beep(f,to,t,v,type='triangle',at=0,wet=false){if(!A)return;const o=A.createOscillator(),a=A.createGain(),n=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);a.gain.setValueAtTime(.0001,n);a.gain.exponentialRampToValueAtTime(v,n+(wet?.05:.008));a.gain.exponentialRampToValueAtTime(.0006,n+t);o.connect(a).connect(fx);if(wet)a.connect(echo);o.start(n);o.stop(n+t+.02)}
export function whoosh(f0,f1,t,v,at=0){if(!A)return;const s=A.createBufferSource(),b=A.createBiquadFilter(),a=A.createGain(),n=A.currentTime+at;s.buffer=noise;b.type='bandpass';b.Q.value=.9;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+t);a.gain.setValueAtTime(.0001,n);a.gain.linearRampToValueAtTime(v,n+t*.35);a.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(b).connect(a).connect(fx);s.start(n,Math.random()*2);s.stop(n+t+.02)}
export const stun=t=>{duck=Math.max(duck,t)}; // 크게 떨어지면 음악이 잠시 먹먹해져요
/* 매 프레임: 높이, 떨어지는 속도, 화면에 따라 음악과 바람을 조절 */
let gate=0,own=null,ownU='',ownG=null;
/* 내 음악 파일로 바꿔 틀기 (null이면 원래 음악) */
export function custom(f){if(own){own.pause();URL.revokeObjectURL(ownU);own=null;ownG?.disconnect();ownG=null}if(!f)return;ownU=URL.createObjectURL(f);own=new Audio(ownU);own.loop=true;hook()}
function hook(){if(!own||!A||ownG)return;try{const s=A.createMediaElementSource(own);ownG=A.createGain();ownG.gain.value=0;s.connect(ownG).connect(mlp);own.play().catch(()=>{})}catch{}}
const DARK=[0,0,1,1,0,0,1,1,0,1,0]; // 구역마다 어떤 곡을 틀지: 0 우드 곡, 1 허밍 곡
export function update(dt,{mode,k=0,vy=0,sp=0,air=false,done=false,gust=false,zone=0,ch2=false,tf=1}){if(!A||A.state!=='running')return;duck=Math.max(0,duck-dt);if((gate-=dt)>0)return;gate=.05;const t=A.currentTime,play=mode==='play',fall=play&&air?Math.max(0,Math.min(1,(-vy-8)/15)):0,s=k*k*(3-2*k);
 if(own){hook();if(own.paused)own.play().catch(()=>{});ownG?.gain.setTargetAtTime((mode==='pause'?.4:.8)*(1-.5*fall)*(duck>0?.45:1),t,fall||duck?.12:.6)}
 chap2(ch2,tf);if(two)two.v.gain.setTargetAtTime(ch2&&!own&&!done&&mode!=='title'?(mode==='pause'?.5:1.05)*(duck>0?.45:1):0,t,.5);
 if(stems){const d=mode==='title'||mode==='end'||done?0:DARK[zone]||0,G=own||ch2&&two&&!done?[0,0,0,0]:mode==='title'?[.95,.62,0,0]:mode==='end'||done?[1,1,.55,0]:d?[0,0,0,1.25]:[.92,.80,.35+.57*s,0],p=mode==='pause'?.5:1;stems.forEach((g,i)=>g.gain.setTargetAtTime(G[i]*p*(1-.5*fall)*(duck>0?.45:1),t,fall||duck?.12:1.3))}
 mlp.frequency.setTargetAtTime(mode==='pause'?700:fall>.05?Math.max(320,9000*Math.pow(1-fall,3)):duck>0?420:18000,t,fall||duck?.10:.55);
 wind.v.gain.setTargetAtTime(play||mode==='title'?.09+.16*k+fall*.70+(gust?.34:0)+(air?.05:0):.03,t,fall?.09:.4);wind.b.frequency.setTargetAtTime(300+260*k+fall*1000+(gust?420:0)+70*Math.sin(t*.7),t,.2);
 flap.v.gain.setTargetAtTime(play?fall*.65+(gust?.30:0)+(sp>4&&!air?.05:0)+(air?.07:0):0,t,.08);flap.o.frequency.setTargetAtTime(9+fall*8,t,.1)}

/* 캐릭터 효과음: 사용자가 고른 소리(이 기기에만 저장)나 여기서 직접 합성한 소리 */
const clips={};let say=null;
export async function clip(k,buf){if(!buf){delete clips[k];return 0}start();if(!A)throw 0;const b=await A.decodeAudioData(buf.slice(0));clips[k]=b;return b.duration}
export const hasClip=k=>!!(clips[k]||base[k]),isBase=k=>!clips[k]&&!!base[k];
export function shout(k,v=1){const b=clips[k]||base[k],[,o0,len,vol]=clips[k]||!base[k]?[0,0,6,1]:BASE[k];if(!A||!b)return false;v*=vol;if(say){const o=say;say=null;o.g.gain.setTargetAtTime(0,A.currentTime,.02);o.s.stop(A.currentTime+.12)}const s=A.createBufferSource(),g=A.createGain(),n=A.currentTime,t=Math.min(len,b.duration-o0);s.buffer=b;g.gain.setValueAtTime(v,n);if(b.duration>6&&len===6){g.gain.setValueAtTime(v,n+5.6);g.gain.linearRampToValueAtTime(0,n+6)}s.connect(g).connect(fx);s.start(n,o0,t);const me={s,g};say=me;s.onended=()=>{if(say===me)say=null};return true}
/* 나오고 있는 캐릭터 소리를 멈춘다 */
export function quiet(){if(!say)return;const o=say;say=null;o.g.gain.cancelScheduledValues(A.currentTime);o.g.gain.setTargetAtTime(0,A.currentTime,.05);o.s.stop(A.currentTime+.3)}
/* 관중 함성: 여러 높이의 바람 소리를 겹쳐 부풀린다 */
export function crowd(t,v,at=0){if(!A)return;const n=A.currentTime+at,m=A.createGain();m.gain.setValueAtTime(.0001,n);m.gain.linearRampToValueAtTime(v,n+t*.28);m.gain.setTargetAtTime(.0001,n+t*.45,t*.17);m.connect(fx);m.connect(echo);for(const[f,q,a]of[[520,1.6,1],[900,2.2,.9],[1500,2.4,.55],[2600,1.4,.25]]){const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();s.buffer=noise;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f*.85,n);b.frequency.linearRampToValueAtTime(f*1.12,n+t*.35);g.gain.value=a;l.frequency.value=5+Math.random()*6;lg.gain.value=a*.3;l.connect(lg).connect(g.gain);s.connect(b).connect(g).connect(m);s.start(n,Math.random()*2);l.start(n);s.stop(n+t*1.5);l.stop(n+t*1.5)}
 for(let i=0;i<t*14;i++)whoosh(1500+Math.random()*900,1100,.035,v*.5*Math.random(),at+.15+Math.random()*t*.8)}
/* 응원 나팔 */
export function horn(f,t,v,at=0){for(const[m,a]of[[1,1],[1.006,.8],[1.5,.45]])beep(f*m,f*m*.985,t,v*a*2,'sawtooth',at)}
