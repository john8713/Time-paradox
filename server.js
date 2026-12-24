'use strict';
// Optional same-origin room server. Node.js 20+, no dependencies.
const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), os=require('node:os'), vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const logic=vm.runInNewContext(['data.js','engine.js','room.js'].map(read).join('\n')+'\n;({TimeRoom,roomText,EDITION})',{setTimeout});
const rooms=new Map(),port=Number(process.env.PORT||8080);
const types={js:'text/javascript; charset=utf-8',html:'text/html; charset=utf-8',png:'image/png',jpg:'image/jpeg',css:'text/css',pdf:'application/pdf',mp4:'video/mp4',mp3:'audio/mpeg',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
const files=new Set('index.html portal.jpg style.css data.js engine.js ui.js art.js book.pdf room.js online.js peerjs.min.js rules.mp4 title.mp3 skin.css fx.js sfx.js scenes.js honors.js shop.js wear.js config.js account.js font.woff2 PEERJS-LICENSE.txt'.split(' '));
function stale(rec){
 for(let p of rec.room.players)if(!p.ai&&Date.now()-(rec.last.get(p.id)||0)>18000)rec.room.presence(p.id,false)
}
setInterval(()=>{for(let [key,r] of rooms){stale(r);if(Date.now()-r.live>3*3600000||r.room.closed)rooms.delete(key)}},6000).unref();
function api(m){
 if(m.edition!==logic.EDITION)throw Error('참가자 모두 최신 버전으로 새로고침한 뒤 다시 접속해 주세요.');
 const title=logic.roomText(m.title,24);
 if(!title||typeof m.id!=='string'||!(/^[a-f0-9]{40}$/).test(m.id))throw Error('서버명과 연결 정보를 확인하세요.');
 let r=rooms.get(title);
 if(m.kind==='create'){
  if(r&&!r.room.closed)throw Error('같은 이름의 서버가 있습니다. 다른 이름으로 만들어 주세요.');
  if(rooms.size>=200)throw Error('서버가 혼잡합니다.');
  if(typeof m.pin!=='string'||m.pin.length>24)throw Error('입장 암호를 확인하세요.');
  r={room:new logic.TimeRoom(title,m.pin),last:new Map(),live:Date.now()};
  r.room.enter(m.name,m.id,m.pin,m.look);rooms.set(title,r)
 }else{
  if(!r||r.room.closed)return {closed:true};
  if(m.kind==='join')r.room.enter(m.name,m.id,m.pin,m.look);
  else if(!r.room.players.some(p=>!p.ai&&p.id===m.id))return {closed:true};
 }
 r.last.set(m.id,Date.now());r.live=Date.now();stale(r);r.room.presence(m.id,true);
 if(!['join','create','poll'].includes(m.kind))r.room.command(m.id,m);
 r.room.scheduleAI(()=>{},()=>{stale(r);return rooms.get(title)===r});
 if(m.kind==='poll'&&m.version===r.room.version)return {same:true};
 return r.room.packet(m.id)
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');
 const url=req.url.split('?')[0];
 if(url==='/room'&&req.method==='POST'){
  res.setHeader('Content-Type','application/json; charset=utf-8');
  try{
   if(!req.headers['content-type']?.startsWith('application/json')||(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host))throw Error('같은 게임 주소에서 접속하세요.');
   const a=[];let count=0;for await(const chunk of req){count+=chunk.length;if(count>8192)throw Error('요청이 너무 큽니다.');a.push(chunk)}
   res.end(JSON.stringify(api(JSON.parse(Buffer.concat(a).toString()))))
  }catch(e){res.end(JSON.stringify({error:e.message}))}return
 }
 const name=url==='/'?'index.html':url.slice(1);
 if(!files.has(name)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',types[path.extname(name).slice(1)]);
 if(name==='index.html'){res.end(read(name).replace('<head>','<head><script>window.TIME_NODE=true</script>'));return}
 const file=path.join(__dirname,name),size=fs.statSync(file).size;
 res.setHeader('Accept-Ranges','bytes');
 let start=0,end=size-1,parts=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
 if(parts){start=Number(parts[1]);if(parts[2])end=Math.min(end,Number(parts[2]));if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)}
 res.setHeader('Content-Length',end-start+1);
 if(req.method==='HEAD'){res.end();return}fs.createReadStream(file,{start,end}).pipe(res)
});
server.listen(port,process.env.HOST||'0.0.0.0',()=>{
 console.log('TIME PARADOX · http://localhost:'+port);
 if(!process.env.HOST)for(const list of Object.values(os.networkInterfaces()))for(const item of list)if(!item.internal&&item.family==='IPv4')console.log('같은 네트워크에서 접속 · http://'+item.address+':'+port)
});
