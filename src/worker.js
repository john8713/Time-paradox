// 요청을 나눠 보내는 입구. 방은 GameRoom, 계정은 PlayerRecord가 맡는다.
import {roomText,MEDIA} from './rules.js';
export {GameRoom} from './room.js';
export {PlayerRecord} from './player.js';

const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
// 게임을 GitHub Pages(*.github.io)에서 열어도 이 서버를 쓸 수 있다. 쿠키를 쓰지 않으므로 다른 사이트가 남의 계정에 접근할 수는 없다.
const sameSite=(request,url)=>{const o=request.headers.get('Origin');try{return !o||new URL(o).host===url.host||/^https:\/\/[a-z0-9-]+\.github\.io$/.test(o)}catch{return false}};
const open=(request,response)=>{const o=request.headers.get('Origin');if(o){response.headers.set('Access-Control-Allow-Origin',o);response.headers.set('Vary','Origin')}return response};

export default{
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/room')return room(request,env,url);
  if(url.pathname==='/api/account'){
   if(!sameSite(request,url))return json({error:'게임 화면에서 접속하세요.'},403);
   if(request.method==='OPTIONS')return open(request,new Response(null,{status:204,headers:{'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}}));
   return open(request,await account(request,env,url))
  }
  if(url.pathname.startsWith('/api/'))return json({error:'없는 주소입니다.'},404);
  return media(request,env)
 }
};
function room(request,env,url){
 if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return json({error:'게임 화면에서 접속하세요.'},426);
 if(!sameSite(request,url))return json({error:'같은 게임 주소에서 접속하세요.'},403);
 const title=roomText(url.searchParams.get('title'),24);
 if(!title)return json({error:'서버명을 확인하세요.'},400);
 return env.ROOMS.get(env.ROOMS.idFromName(title)).fetch(request)
}
async function account(request,env,url){
 if(request.method!=='POST'||!sameSite(request,url)||!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'게임 화면에서 접속하세요.'},403);
 const text=await request.text();
 if(text.length>40000)return json({error:'저장할 내용이 너무 큽니다.'},413);
 let m;try{m=JSON.parse(text)}catch{return json({error:'잘못된 요청입니다.'},400)}
 if(!m||typeof m.id!=='string'||!/^[a-z0-9]{4,16}$/.test(m.id))return json({error:'아이디를 확인하세요.'},400);
 const {status,...body}=await env.PLAYERS.get(env.PLAYERS.idFromName(m.id)).run(m);
 return json(body,status)
}
// Cloudflare의 정적 파일은 범위 요청(Range)에 답하지 않는다. Safari가 영상과 음악을 재생하려면 필요하다.
async function media(request,env){
 const range=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range')||''),headers=new Headers(request.headers);
 headers.delete('Range');headers.delete('If-Range');
 if(range){headers.delete('If-None-Match');headers.delete('If-Modified-Since')}
 const file=await env.ASSETS.fetch(new Request(request.url,{method:request.method,headers}));
 const out=new Headers(file.headers);out.set('Accept-Ranges','bytes');
 const size=MEDIA[new URL(request.url).pathname];
 if(!range||file.status!==200||!size||!file.body||range[1]===''&&range[2]==='')return new Response(file.body,{status:file.status,headers:out});
 let from,to=size-1;
 if(range[1]==='')from=Math.max(0,size-Number(range[2]));
 else{from=Number(range[1]);if(range[2]!=='')to=Math.min(to,Number(range[2]))}
 if(from>to){await file.body.cancel();return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}})}
 out.set('Content-Range',`bytes ${from}-${to}/${size}`);out.set('Content-Length',String(to-from+1));
 return new Response(cut(file.body,from,to,size),{status:206,headers:out})
}
function cut(body,from,to,size){
 const pipe=new FixedLengthStream(to-from+1);
 (async()=>{
  const reader=body.getReader({mode:'byob'}),step=1<<20;
  let buffer=new ArrayBuffer(step),skip=from;
  while(skip>0){
   const {value,done}=await reader.readAtLeast(Math.min(step,skip),new Uint8Array(buffer,0,Math.min(step,skip)));
   if(done&&!value?.byteLength)return pipe.writable.abort();
   skip-=value.byteLength;buffer=value.buffer
  }
  if(to===size-1){reader.releaseLock();return body.pipeTo(pipe.writable)}
  const writer=pipe.writable.getWriter();let left=to-from+1;
  while(left>0){
   const {value}=await reader.readAtLeast(Math.min(step,left),new Uint8Array(new ArrayBuffer(Math.min(step,left))));
   if(!value?.byteLength)break;
   left-=value.byteLength;await writer.write(value)
  }
  await writer.close();await reader.cancel()
 })().catch(()=>{});
 return pipe.readable
}
