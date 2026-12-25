/* 온라인 순위표: Firestore REST 만 쓴다. 한 사람은 순한맛/매운맛마다 한 줄, 더 좋은 기록일 때만 바뀐다. */
import {FB} from './config.js';
const E=FB.emu,ID=(E?`http://${E.auth}/identitytoolkit.googleapis.com`:'https://identitytoolkit.googleapis.com')+'/v1/accounts:signUp?key='+FB.key,
 TK=(E?`http://${E.auth}/securetoken.googleapis.com`:'https://securetoken.googleapis.com')+'/v1/token?key='+FB.key,
 ROOT=`projects/${FB.project}/databases/(default)/documents`,DB=(E?`http://${E.db}`:'https://firestore.googleapis.com')+'/v1/'+ROOT;
const $=i=>document.getElementById(i),load=(k,d)=>{try{return JSON.parse(localStorage.getItem('sandspire3d.'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('sandspire3d.'+k,JSON.stringify(v))}catch{}};
export const on=!!(FB.key&&FB.project);
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),SPACE=/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g;
export const clean=s=>String(s).replace(SPACE,'').replace(/\s+/g,' ').trim().slice(0,12).trim();
let name=load('name',''),who=load('who',null),tok=null,tokT=0,busy=null,mode='soft',back=null,seq=0;
async function call(u,o={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{...o,signal:c.signal}),j=await r.json().catch(()=>null);if(!r.ok){const e=Error('http '+r.status);e.status=r.status;throw e}return j}finally{clearTimeout(t)}}
async function token(){if(tok&&Date.now()<tokT)return tok;let j;if(who?.r)try{j=await call(TK,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(who.r)});j={idToken:j.id_token,refreshToken:j.refresh_token,localId:j.user_id,expiresIn:j.expires_in}}catch(e){if(e.status!==400)throw e}
 j??=await call(ID,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'});who={id:j.localId,r:j.refreshToken};save('who',who);tok=j.idToken;tokT=Date.now()+(+j.expiresIn-120)*1000;return tok}
const val=v=>typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}:Number.isInteger(v)?{integerValue:''+v}:{doubleValue:v},
 un=d=>{const o={id:d.name.split('/').pop()};for(const k in d.fields||{}){const f=d.fields[k];o[k]=f.stringValue??f.booleanValue??(f.integerValue!=null?+f.integerValue:f.doubleValue)}return o};
/* 아직 못 보낸 가장 좋은 기록을 기기에 두었다가 보낸다 */
export function record(hard,r){if(!on)return;const m=hard?'hard':'soft',t=Math.round(r.time*100)/100,h=Math.round(r.height*10)/10,q={rank:r.done?t:1e6-h,time:t,falls:r.falls,drops:r.drops,height:h,done:r.done},p=load('pend',{}),s=load('sent',{});
 if(q.rank<Math.min(p[m]?.rank??1e9,s[m]?.rank??1e9)){p[m]=q;save('pend',p)}return flush()}
export function flush(){if(!on||!name)return Promise.resolve(false);return busy??=(async()=>{await null;try{for(const m of['soft','hard']){const q=load('pend',{})[m];if(!q)continue;const t=await token(),doc=ROOT+'/'+m+'/'+who.id;
  try{await call(DB+':commit',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({writes:[{update:{name:doc,fields:Object.fromEntries(Object.entries({name,...q}).map(([k,v])=>[k,val(v)]))},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]}]})})}catch(e){if(e.status!==403)throw e}
  const s=load('sent',{});if(q.rank<=(s[m]?.rank??1e9))s[m]=q;save('sent',s);const p=load('pend',{});if(p[m]?.rank===q.rank){delete p[m];save('pend',p)}}return true}catch{return false}finally{busy=null}})()}
async function top(m){const o={method:'POST',headers:{'content-type':'application/json'}},r=await call(DB+':runQuery',{...o,body:JSON.stringify({structuredQuery:{from:[{collectionId:m}],orderBy:[{field:{fieldPath:'rank'}}],limit:50}})});return r.filter(x=>x.document).map(x=>un(x.document))}
async function mine(m){if(!who)return null;let d;try{d=un(await call(DB+'/'+m+'/'+who.id))}catch(e){if(e.status===404)return null;throw e}
 const r=await call(DB+':runAggregationQuery',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({structuredAggregationQuery:{aggregations:[{alias:'n',count:{}}],structuredQuery:{from:[{collectionId:m}],where:{fieldFilter:{field:{fieldPath:'rank'},op:'LESS_THAN',value:val(d.rank)}}}}})});d.no=+r[0].result.aggregateFields.n.integerValue+1;return d}
const row=(d,n)=>{const l=document.createElement('li'),a=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};if(d.id===who?.id)l.className='me';const c=a('span','','who');c.append(a('b',d.name),a('small',`추락 ${d.falls}번, 물방울 ${d.drops}개`));l.append(a('i',n),c,a('strong',d.done?mmss(d.time):Math.round(d.height)+'m'));return l};
async function show(m=mode){mode=m;const k=++seq,L=$('rlist'),M=$('rmsg');for(const x of['soft','hard'])$('r'+x).setAttribute('aria-pressed',x===m);L.replaceChildren();M.hidden=false;M.textContent='순위를 불러오는 중이에요';$('rname').hidden=!!name;$('rchg').hidden=!name;$('rchg').textContent='닉네임: '+name;
 if(name)await flush();try{const[t,me]=await Promise.all([top(m),mine(m)]);if(k!==seq)return;L.replaceChildren(...t.map((d,i)=>row(d,i+1)));if(me&&!t.some(d=>d.id===me.id))L.append(row(me,me.no));M.hidden=!!t.length;M.textContent='아직 기록이 없어요. 첫 번째로 이름을 올려 보세요!';L.querySelector('.me')?.scrollIntoView({block:'nearest'})}catch{if(k===seq)M.textContent='순위를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'}}
export function open(hard){back=document.activeElement;$('rank').hidden=false;$('rin').value=name;show(hard?'hard':'soft')}
export const close=()=>{seq++;$('rank').hidden=true;back?.focus?.()};
if(on){for(const m of['soft','hard'])$('r'+m).onclick=()=>show(m);$('rback').onclick=close;$('rchg').onclick=()=>{$('rname').hidden=false;$('rchg').hidden=true;$('rin').focus()};
 $('rname').onsubmit=e=>{e.preventDefault();const n=clean($('rin').value);if(!n){$('rin').focus();return}if(n!==name){name=n;save('name',n);const s=load('sent',{}),p=load('pend',{});save('pend',{...s,...p})}$('rin').blur();show()};for(const n of['keydown','keyup'])$('rank').addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape')close()});addEventListener('online',flush);flush()}
