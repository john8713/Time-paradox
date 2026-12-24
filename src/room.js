// 방 하나를 맡는 Durable Object. 차례 확인과 카드 뽑기, AI가 모두 여기서 돌아간다.
// 방장의 화면이 꺼져도 방은 남는다. 바뀔 때마다 저장하므로 서버가 다시 켜져도 이어진다.
import {DurableObject} from 'cloudflare:workers';
import {TimeRoom,roomText,EDITION} from './rules.js';

const LOOK=25000,QUIET=20000,KEEP=3*3600000;
const FIELDS=['title','pin','players','game','version','closed','botSerial'];

export class GameRoom extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);this.room=null;this.empty=0;
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
  ctx.blockConcurrencyWhile(async()=>{
   const s=await ctx.storage.get('room');
   if(s){this.room=Object.assign(new TimeRoom(s.title,s.pin),s);this.empty=await ctx.storage.get('empty')||0}
  })
 }
 async fetch(request){
  if(this.ctx.getWebSockets().length>=12)return Response.json({error:'접속이 너무 많습니다.'},{status:429});
  const title=roomText(new URL(request.url).searchParams.get('title'),24),[client,server]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(server);server.serializeAttachment({title,at:Date.now()});
  return new Response(null,{status:101,webSocket:client})
 }
 who(ws){return ws.deserializeAttachment()?.id||null}
 send(ws,m){try{ws.send(JSON.stringify(m))}catch{}}
 shut(ws,why){try{ws.close(1000,why)}catch{}}
 seats(){return this.ctx.getWebSockets().filter(w=>w.readyState===1&&this.who(w))}
 async keep(){
  if(!this.room)return;
  const s={};for(const k of FIELDS)s[k]=this.room[k];
  await this.ctx.storage.put('room',s)
 }
 async watch(){
  if(await this.ctx.storage.getAlarm()===null)await this.ctx.storage.setAlarm(Date.now()+LOOK)
 }
 async share(){
  const r=this.room;
  for(const w of this.seats())this.send(w,r.packet(this.who(w)));
  if(r.closed){for(const w of this.ctx.getWebSockets())this.shut(w,'closed');await this.wipe();return}
  await this.keep();
  r.scheduleAI(()=>this.ctx.waitUntil(this.share()),()=>this.room===r)
 }
 async wipe(){clearTimeout(this.room?.aiTimer);this.room=null;this.empty=0;await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll()}
 async webSocketMessage(ws,text){
  if(typeof text!=='string'||text.length>8192)return this.shut(ws,'size');
  let m;try{m=JSON.parse(text)}catch{return}
  if(!m||typeof m!=='object')return;
  const id=this.who(ws);
  try{
   if(id){
    if(!this.room)return this.send(ws,{closed:true});
    this.room.command(id,m);
    if(m.kind==='leave'){ws.serializeAttachment({at:Date.now()});this.shut(ws,'leave')}
    // 내보낸 참가자에게는 packet이 closed를 돌려준다.
   }else await this.enter(ws,m);
   await this.share()
  }catch(e){
   this.send(ws,{error:e.message});
   if(id&&this.room)this.send(ws,this.room.packet(id))
  }
 }
 async enter(ws,m){
  if(m.edition!==EDITION)throw Error('참가자 모두 최신 버전으로 새로고침한 뒤 다시 접속해 주세요.');
  if(typeof m.pin!=='string'||m.pin.length>24)throw Error('입장 암호를 확인하세요.');
  const {title}=ws.deserializeAttachment();
  if(m.kind==='create'){
   const r=this.room;
   if(r&&(this.seats().length||r.game&&!r.game.done))throw Error('같은 이름의 서버가 있습니다. 다른 이름으로 만들어 주세요.');
   if(r)await this.wipe();
   const next=new TimeRoom(title,m.pin);next.enter(m.name,m.id,m.pin,m.look);this.room=next
  }else if(m.kind==='join'){
   if(!this.room)throw Error('서버를 찾을 수 없거나 서버가 종료되었습니다. 방장과 서버명을 확인하세요.');
   this.room.enter(m.name,m.id,m.pin,m.look);
   for(const w of this.seats())if(w!==ws&&this.who(w)===m.id){w.serializeAttachment({title});this.shut(w,'moved')}
  }else throw Error('방에 먼저 참가하세요.');
  ws.serializeAttachment({title,id:m.id,at:Date.now()});this.empty=0;
  await this.watch()
 }
 async drop(ws){
  const id=this.who(ws);if(!id||!this.room)return;
  ws.serializeAttachment({});
  if(this.seats().some(w=>w!==ws&&this.who(w)===id))return;
  const v=this.room.version;this.room.presence(id,false);
  if(this.room.version!==v)await this.share()
 }
 async webSocketClose(ws,code){this.shut(ws,'');await this.drop(ws)}
 async webSocketError(ws){await this.drop(ws)}
 // 휴대전화가 꺼지면 연결이 끊긴 줄 모를 수 있어 가끔 확인한다. 아무도 없는 방은 세 시간 뒤에 지운다.
 async alarm(){
  const now=Date.now();
  for(const w of this.ctx.getWebSockets()){
   const last=Math.max(this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime()||0,w.deserializeAttachment()?.at||0);
   if(now-last>QUIET){await this.drop(w);this.shut(w,'quiet')}
  }
  if(!this.room)return;
  if(this.seats().length){
   this.empty=0;const r=this.room;r.scheduleAI(()=>this.ctx.waitUntil(this.share()),()=>this.room===r);
   return this.ctx.storage.setAlarm(now+LOOK)
  }
  if(!this.empty){this.empty=now;await this.ctx.storage.put('empty',now)}
  if(now-this.empty>=(this.room.game&&!this.room.game.done?KEEP:LOOK*4))return this.wipe();
  await this.ctx.storage.setAlarm(now+(this.room.game?KEEP:LOOK*4)+1000)
 }
}
