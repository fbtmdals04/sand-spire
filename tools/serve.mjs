/* 내 컴퓨터에서만 열리는 시험용 서버: node tools/serve.mjs → http://localhost:8123/?dev
   페이지에서 POST 로 보낸 파일은 tools/out/ 에 저장한다(사진, 모델 묶음). 저장소에는 올라가지 않는다 */
import http from 'http';import fs from 'fs';import path from 'path';
const root=path.resolve(import.meta.dirname,'..'),mt={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',json:'application/json',jpg:'image/jpeg',svg:'image/svg+xml',png:'image/png',mp3:'audio/mpeg',txt:'text/plain'};
http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(f!==root&&!f.startsWith(root+path.sep))return r.writeHead(403).end();
 if(q.method==='POST'){const o=path.join(root,'tools','out',path.basename(f));fs.mkdirSync(path.dirname(o),{recursive:true});q.pipe(fs.createWriteStream(o)).on('finish',()=>r.end('ok'));return}
 let p=f;if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p))return r.writeHead(404).end();
 r.writeHead(200,{'content-type':mt[p.split('.').pop()]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(p).pipe(r)}).listen(8123,'127.0.0.1',()=>console.log('http://localhost:8123/?dev'));
