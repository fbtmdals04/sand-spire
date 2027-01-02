/* 온라인 순위표: Firestore REST 만 쓴다. 한 사람은 장마다 한 줄(hard, hard2, hard3). soft 는 예전 순한맛 기록, 더 좋은 기록일 때만 바뀐다. */
import {FB} from './config.js';
const E=FB.emu,ID=(E?`http://${E.auth}/identitytoolkit.googleapis.com`:'https://identitytoolkit.googleapis.com')+'/v1/accounts:signUp?key='+FB.key,
 TK=(E?`http://${E.auth}/securetoken.googleapis.com`:'https://securetoken.googleapis.com')+'/v1/token?key='+FB.key,
 ROOT=`projects/${FB.project}/databases/(default)/documents`,DB=(E?`http://${E.db}`:'https://firestore.googleapis.com')+'/v1/'+ROOT;
const $=i=>document.getElementById(i),load=(k,d)=>{try{return JSON.parse(localStorage.getItem('sandspire3d.'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('sandspire3d.'+k,JSON.stringify(v))}catch{}};
export const on=!!(FB.key&&FB.project);
/* 3:11.62 : 순위표에 적을 때와 똑같이 0.01초로 반올림한다 */
export const mmss=t=>{const c=Math.round(t*100);return Math.floor(c/6000)+':'+(c%6000/100).toFixed(2).padStart(5,'0')};
const SPACE=/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g;
export const clean=s=>String(s).replace(SPACE,'').replace(/\s+/g,' ').trim().slice(0,12).trim();
let name=load('name',''),who=load('who',null),tok=null,tokT=0,busy=null,more=false,mode='hard',ch='',back=null,seq=0;
async function call(u,o={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{...o,signal:c.signal}),j=await r.json().catch(()=>null);if(!r.ok){const e=Error('http '+r.status);e.status=r.status;throw e}return j}finally{clearTimeout(t)}}
async function token(){if(tok&&Date.now()<tokT)return tok;let j;if(who?.r)try{j=await call(TK,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(who.r)});j={idToken:j.id_token,refreshToken:j.refresh_token,localId:j.user_id,expiresIn:j.expires_in}}catch(e){if(e.status!==400)throw e}
 j??=await call(ID,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'});who={id:j.localId,r:j.refreshToken};save('who',who);tok=j.idToken;tokT=Date.now()+(+j.expiresIn-120)*1000;return tok}
const val=v=>typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}:Number.isInteger(v)?{integerValue:''+v}:{doubleValue:v},
 un=d=>{const o={id:d.name.split('/').pop()};for(const k in d.fields||{}){const f=d.fields[k];o[k]=f.stringValue??f.booleanValue??(f.integerValue!=null?+f.integerValue:f.doubleValue)}return o};
/* ── 1등 그림자 ── 길은 순위표와 다른 묶음(ghost_맵번호, ghost2_맵번호)에 둔다. 맵이 바뀌면 옛 길은 발판과 안 맞으니 번호를 올려 새로 시작한다.
   기기에는 내가 가장 빨랐던 길만 두고(way), 서버에는 지금 그림자보다 빠를 때만 올린다 */
const ask=q=>call(DB+':runQuery',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({structuredQuery:q})}).then(r=>{const d=r.find(x=>x.document);return d?un(d.document):null});
const first=(col,by,f)=>ask({from:[{collectionId:col}],select:{fields:f.map(fieldPath=>({fieldPath}))},orderBy:[{field:{fieldPath:by}}],limit:1});
export function keepWay(col,time,path,chr){time=Math.round(time*100)/100;const w=load('way',{}),o=w[col];if(o&&o.time<=time)return;for(const k in w)if(k.split('_')[0]===col.split('_')[0])delete w[k];w[col]={time,path,chr,up:1};save('way',w)}
async function send(){for(const[col,g]of Object.entries(load('way',{}))){if(!g.up)continue;try{const t=await first(col,'time',['time']);let late=0;if(!t||t.time>g.time||t.id===who?.id&&t.time===g.time){const k=await token(),put=x=>call(DB+':commit',{method:'POST',headers:{authorization:'Bearer '+k,'content-type':'application/json'},body:JSON.stringify({writes:[{update:{name:`${ROOT}/${col}/${who.id}`,fields:{name:val(name),time:{doubleValue:g.time},path:val(g.path),...x}},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]}]})});
   /* 서버 규칙이 아직 캐릭터 칸을 모르면 빼고 보내고(up 2), 다음에 캐릭터만 다시 시도한다 */
   if(g.chr==null)await put();else await put({chr:val(g.chr)}).catch(e=>{if(e.status!==403||g.up===2)throw e;late=2;return put()})}
  const w=load('way',{});if(w[col]?.time===g.time){w[col].up=late;save('way',w)}}catch{/* 서버 규칙이 아직 그림자를 모르거나 인터넷이 끊겼다: 다음에 다시 */}}}
/* 그림자의 길 내려받기. 받은 길은 기기에 두고(top), 바뀌었을 때만 다시 받는다 */
export const kept=col=>load('top',{})[col]||null;
async function route(col,t){const c=load('top',{});let g=c[col];if(g?.id!==t.id||g.time!==t.time){g=un(await call(`${DB}/${col}/${t.id}`));delete g.at}for(const k in c)if(k.split('_')[0]===col.split('_')[0])delete c[k];g.name=t.name;g.chr=t.chr;c[col]=g;save('top',c);return g}
/* 순위표의 '같이 달리기' 버튼이 부르는 게임 쪽 일. game.js 가 채운다: col(장) 길 묶음 이름, ask(장) 못 하는 까닭, wait(길) 그 캐릭터 모델 받기, go(장, 길, 진짜 1등인지) 시작 */
export const race={col:null,ask:null,wait:null,go:null};
/* ── 시도 횟수 ── 장마다 처음부터 시작한 횟수(기록이 아니라 그 사람이 지금까지 해 본 횟수). 기기에 세어 두고(tries) 순위표에 올린다.
   서버에는 이제 안 쓰는 추락 칸(falls)에 TRY 를 더해 담는다. 그래서 서버 규칙을 바꾸지 않아도 되고, TRY 보다 작으면 횟수를 모르는 예전 기록(그때의 추락 수)이다 */
const TRY=5e5,SX=c=>c>1?''+c:'',key=c=>'hard'+SX(c),count=m=>load('tries',{})[m]|0,setCount=(m,n)=>{const c=load('tries',{});c[m]=n;save('tries',c)},
 least=(m,r)=>r?m==='hard2'?r.falls+1:1:0;/* 그 기록을 세웠으면 적어도 이만큼은 했다. 2장은 죽을 때마다 처음부터 */
let told=0;
export function tried(c){const m=key(c),s=load('sent',{})[m];setCount(m,Math.max(count(m),least(m,s))+1);if(s){const l=load('late',{});l[m]=1;save('late',l)}/* 너무 자주 보내지 않게 1분에 한 번. 나머지는 등불, 완주, 순위표를 열 때 간다 */if(Date.now()-told>6e4){told=Date.now();flush()}}
/* 아직 못 보낸 가장 좋은 기록을 기기에 두었다가 보낸다 */
export function record(hard,r,c){if(!on)return;const m=(hard?'hard':'soft')+SX(c),t=Math.round(r.time*100)/100,h=Math.round(r.height*10)/10,q={rank:r.done?t:1e6-h,time:t,falls:r.falls,drops:r.drops,height:h,done:r.done,dev:r.dev,chr:r.chr},p=load('pend',{}),s=load('sent',{});
 if(hard&&count(m)<least(m,q))setCount(m,least(m,q));
 if(q.rank<Math.min(p[m]?.rank??1e9,s[m]?.rank??1e9)){p[m]=q;save('pend',p)}return flush()}
export function flush(){if(!on||!name)return Promise.resolve(false);if(busy){more=true;return busy}/* 보내는 중에 새 기록이 나오면 마치고 한 번 더 */return busy=(async()=>{await null;try{do{more=false;for(const m of['soft','hard','soft2','hard2','hard3']){const pq=load('pend',{})[m],lt=!pq&&load('late',{})[m],q=pq||lt&&load('sent',{})[m];if(!q)continue;const t=await token(),doc=ROOT+'/'+m+'/'+who.id,tr=count(m);
  const put=(o,had)=>call(DB+':commit',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({writes:[{...(had?{currentDocument:{exists:true}}:{}),update:{name:doc,fields:Object.fromEntries(Object.entries({name,...o,...(tr?{falls:TRY+Math.min(tr,TRY-1)}:{})}).filter(e=>e[1]!=null).map(([k,v])=>[k,val(v)]))},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]}]})});
  const late=v=>{const l=load('late',{});if(v)l[m]=1;else delete l[m];save('late',l)},no=e=>{if(e.status!==403)throw e},done=()=>late(count(m)!==tr)/* 보내는 사이에 또 시작했으면 다음에 다시 */;
  /* 서버 규칙이 아직 캐릭터(chr)나 기기 표시(dev)를 모르면 빼고 보낸다. 캐릭터를 뺐으면 적어 두었다가(late) 다음에 그것만 다시 시도한다 */
  if(lt){try{await put(q,true);done()}catch(e){if(e.status===404)late(0);/* 서버에서 지운 기록은 되살리지 않는다 */else no(e)}continue}
  try{let ok=false;if(q.chr!=null)try{await put(q);ok=true;done()}catch(e){no(e)}if(!ok){await put({...q,chr:null}).catch(e=>{no(e);if(!q.dev)throw e;return put({...q,chr:null,dev:null})});late(q.chr!=null)}}catch(e){no(e);if(/[23]$/.test(m))continue}
  const s=load('sent',{});if(q.rank<=(s[m]?.rank??1e9))s[m]=q;save('sent',s);const p=load('pend',{});if(p[m]?.rank===q.rank){delete p[m];save('pend',p)}}await send()}while(more);return true}catch{return false}finally{busy=null}})()}
async function top(m){const o={method:'POST',headers:{'content-type':'application/json'}},r=await call(DB+':runQuery',{...o,body:JSON.stringify({structuredQuery:{from:[{collectionId:m}],orderBy:[{field:{fieldPath:'rank'}}],limit:50}})});return r.filter(x=>x.document).map(x=>un(x.document))}
async function mine(m){if(!who)return null;let d;try{d=un(await call(DB+'/'+m+'/'+who.id))}catch(e){if(e.status===404)return null;throw e}
 const r=await call(DB+':runAggregationQuery',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({structuredAggregationQuery:{aggregations:[{alias:'n',count:{}}],structuredQuery:{from:[{collectionId:m}],where:{fieldFilter:{field:{fieldPath:'rank'},op:'LESS_THAN',value:val(d.rank)}}}}})});d.no=+r[0].result.aggregateFields.n.integerValue+1;return d}
const ICON={m:['폰','<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.6 18h2.8"/>'],c:['컴퓨터','<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M12 16.5V20M8 20.2h8"/>']};
const icon=k=>{const e=document.createElement('span');e.className='dev';e.setAttribute('role','img');e.setAttribute('aria-label',ICON[k][0]);e.innerHTML='<svg viewBox="0 0 24 24">'+ICON[k][1]+'</svg>';return e};
/* 그 기록을 세울 때의 캐릭터 얼굴: tools/faces 로 만든 정면 사진(data/face*.jpg). 99 는 직접 넣은 캐릭터(모델과 그림은 그 기기에만 있다), 모르는 예전 기록은 흐린 사람 모양 */
const FACE={0:'여행자',1:'IShowSpeed',99:'직접 넣은 캐릭터'};
const face=k=>{const i=document.createElement('img');i.className='fc';i.src=`data/face${FACE[k]?k:'no'}.jpg?v=2`;i.alt=FACE[k]||'';i.width=i.height=40;return i};
/* 동그란 재생 버튼. 길이 없는 1등에게는 흐리게 보이고, 누르면 까닭을 그 줄에 적는다 */
const play=(d,t,no1,say)=>{const b=document.createElement('button'),c=+ch||1;b.type='button';b.className='go'+(t?'':' off');b.setAttribute('aria-label',d.name+'의 그림자와 같이 달리기');b.innerHTML='<svg viewBox="0 0 12 12"><path d="M3 1.2v9.6L11 6z"/></svg>';
 b.onclick=async()=>{const no=t?race.ask(c):'저장된 길이 없어요';if(no)return say(no);if(b.hasAttribute('aria-busy'))return;b.setAttribute('aria-busy',true);say('길을 불러오는 중이에요');const k=seq;try{const g=await route(race.col(c),t);if(k!==seq)return;await race.wait(g);if(k!==seq)return;if(!race.go(c,g,no1))throw 0;close()}catch{say('길을 불러오지 못했어요. 인터넷 연결을 확인해 주세요')}finally{b.removeAttribute('aria-busy')}};return b};
const row=(d,n,t,no1)=>{const l=document.createElement('li'),a=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};if(d.id===who?.id)l.className='me';const c=a('span','','who');const nm=a('div','','nm');nm.append(a('b',d.name));if(d.dev==='m'||d.dev==='c')nm.append(icon(d.dev));const sm=a('small',(d.falls>TRY?`시도 ${d.falls-TRY}번, `:'')+`물방울 ${d.drops}개`);sm.setAttribute('role','status');if(t!==undefined)nm.append(play(d,t,no1,x=>{sm.textContent=x}));c.append(nm,sm);l.append(a('i',n),face(d.chr),c,a('strong',d.done?mmss(d.time):Math.round(d.height)+(ch?'%':'m')));return l};
async function show(m=mode,c=ch){mode=m;ch=c;for(const k of[1,2,3])$('rc'+k).setAttribute('aria-pressed',(+ch||1)===k);const k=++seq,L=$('rlist'),M=$('rmsg');L.replaceChildren();M.hidden=false;M.textContent='순위를 불러오는 중이에요';$('rname').hidden=!!name;$('rchg').hidden=!name;$('rchg').textContent='닉네임: '+name;
 if(name)await flush();try{const[t,me,g]=await Promise.all([top(m+c),mine(m+c),first(race.col(+c||1),'time',['name','time','chr']).catch(()=>undefined)]);if(k!==seq)return;
  /* 버튼은 길이 남은 가장 빠른 한 사람에게만. 1등의 길이 없으면 1등에게는 흐린 버튼 */
  L.replaceChildren(...t.map((d,i)=>row(d,i+1,g===undefined||!d.done?undefined:g?.id===d.id?g:i?undefined:null,!i&&g?.time<=d.time+.006)));if(me&&!t.some(d=>d.id===me.id))L.append(row(me,me.no));M.hidden=!!t.length;M.textContent='아직 기록이 없어요. 첫 번째로 이름을 올려 보세요!';L.querySelector('.me')?.scrollIntoView({block:'nearest'})}catch(e){if(k===seq)M.textContent=c&&e.status===403?c+'장 순위표는 곧 열려요. 기록은 이 기기에 간직했다가 열리면 올릴게요.':'순위를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'}}
export function open(c){back=document.activeElement;$('rank').hidden=false;$('rin').value=name;show('hard',SX(c))}
export const close=()=>{seq++;$('rank').hidden=true;back?.focus?.()};
if(on){$('rc1').onclick=()=>show(mode,'');$('rc2').onclick=()=>show(mode,'2');$('rc3').onclick=()=>show(mode,'3');$('rback').onclick=close;$('rchg').onclick=()=>{$('rname').hidden=false;$('rchg').hidden=true;$('rin').focus()};
 $('rname').onsubmit=e=>{e.preventDefault();const n=clean($('rin').value);if(!n){$('rin').focus();return}if(n!==name){name=n;save('name',n);const s=load('sent',{}),p=load('pend',{});save('pend',{...s,...p});const w=load('way',{});for(const k in w)w[k].up=1;save('way',w)}$('rin').blur();show()};for(const n of['keydown','keyup'])$('rank').addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape')close()});addEventListener('online',flush);flush()}
