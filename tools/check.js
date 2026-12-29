/* 올리기 전 기본 점검. 저장소 폴더에서: node tools/check.js   (사진은 /tmp/check 에)
   게임 화면 갱신을 멈춰 두고(__hold) __g.tick 으로 한 칸씩 돌려서, 느린 컴퓨터에서도 결과가 같다 */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out='/tmp/check';fs.mkdirSync(out,{recursive:true});
const TY={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',mp3:'audio/mpeg',txt:'text/plain'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TY[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
/* 시험용 브라우저가 남아 CPU를 쓰지 않게: 정해 둔 시간(기본 6분)이 지나면 무조건 끝낸다. 프로그램이 끝나면 Playwright가 자기가 켠 브라우저만 끈다 */
setTimeout(()=>{console.log('실패 시간이 너무 오래 걸려 멈춤');process.exit(1)},(+process.env.CHECK_LIMIT||360)*1000).unref();
for(const e of['unhandledRejection','uncaughtException'])process.on(e,x=>{console.log('실패',String(x?.message||x).slice(0,300));process.exit(1)});
srv.listen(0,async()=>{let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'통과':'실패',n)};
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
 try{const p=await b.newPage({viewport:{width:800,height:450}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/googleapis\.com\/v1|firestore/,r=>r.abort()); // 진짜 순위표에 시험 기록을 남기지 않는다
  await p.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=f=>window.__hold?0:raf(f);window.__hold=true});
  const open=async q=>{await p.goto(`http://localhost:${srv.address().port}/${q}`,{waitUntil:'commit'});await p.waitForFunction(()=>window.__g&&!document.getElementById('start').disabled,null,{timeout:50000,polling:200});await p.evaluate(()=>__g.tick(.04))};
  await open('');ok('처음 온 사람에게 2장이 잠겨 있음',await p.evaluate(()=>!document.getElementById('c2').offsetParent));
  await open('?dev');await p.screenshot({path:out+'/title.png'});
  for(const[c,h]of[[1,0],[1,1],[2,1]]){await p.evaluate(h=>document.getElementById('h'+h).click(),h);await p.waitForFunction(h=>__g.hero().k===h&&!document.getElementById('start').disabled,h,{timeout:20000,polling:100});
   const r=await p.evaluate(([c,h])=>{const $=i=>document.getElementById(i);$('c'+c).click();$('start').click();for(let k=0;k<25;k++)__g.tick(.04);const a=__g.S.p.clone();__g.K.u=1;for(let k=0;k<8;k++)__g.tick(.04);__g.K.u=0;const m=a.distanceTo(__g.S.p),y=__g.S.p.y;__g.K.j=__g.K.jp=1;let top=0;for(let k=0;k<8;k++){__g.tick(.04);top=Math.max(top,Math.abs(__g.S.p.y-y))}__g.K.j=0;return{mode:__g.mode,m,top,k:__g.hero().k}},[c,h]);
   ok(`${c}장 캐릭터${h}: 시작, 걷기, 점프`,r.mode==='play'&&r.m>.4&&r.top>.3&&r.k===h);await p.screenshot({path:`${out}/ch${c}_hero${h}.png`});await p.evaluate(()=>{document.getElementById('pause').click();document.getElementById('home').click()})}
  ok('2장 고리 시범이 모두 통과',await p.evaluate(()=>{const $=i=>document.getElementById(i);$('c2').click();$('start').click();const D=__g.W.demos;$('pause').click();$('home').click();return D.length>0&&D.every(d=>d.ok)}));
  ok('오류 없음 '+errs.join(' | '),!errs.length)
 }catch(e){bad++;console.log('실패',e.message.slice(0,300))}await Promise.race([b.close().catch(()=>{}),new Promise(r=>setTimeout(r,10000))]);srv.close();process.exit(bad?1:0)});
