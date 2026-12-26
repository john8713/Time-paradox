"use strict";
// Both direct rooms and the optional Node server run the same authoritative rules.
function roomText(value,limit) {
 if(typeof value!=='string')return '';
 const s=value.normalize('NFC').trim();
 return s.length<=limit&&!/[\u0000-\u001f\u007f<>]/u.test(s)?s:'';
}
// 부위마다 있는 옷의 수: 모자, 옷, 바지, 신발. 액세서리는 자리마다 달 수 있는 번호. shop.js의 GOODS, PART, CHARS와 같아야 한다.
const WEARS=[11,10,10,10],ACCS=[[0,1,2,5,7,8,12,13,14],[3,4,9,15,16,17],[6,18,19,20],[10,21,22,23],[11,24,25,26]],CHARN=10;
// 겉모습: [캐릭터, 모자, 옷, 바지, 신발, 손, 등, 어깨, 몸 둘레, 발밑]. -1은 캐릭터의 기본 옷.
function cleanLook(v){
 return Array.isArray(v)&&v.length===10&&v.every((n,i)=>Number.isInteger(n)&&(!i?n>=0&&n<CHARN:n===-1||(i<5?n>=0&&n<WEARS[i-1]:ACCS[i-5].includes(n))))?v.slice():null
}
// 사람이 고른 캐릭터를 자리에 앉히고, AI에게는 남은 캐릭터를 무작위로 준다.
function seatLooks(looks){
 const used=new Set(looks.map(cleanLook).filter(Boolean).map(l=>l[0]));
 G.ps.forEach((p,i)=>{
  let l=p.ai?null:cleanLook(looks[i]);
  if(!l){const free=seq(7).filter(c=>!used.has(c)),c=free[Math.floor(Math.random()*free.length)];used.add(c);l=[c,...Array(9).fill(-1)]}
  p.look=l
 })
}
function ruleKey(a){
 return JSON.stringify(['type','card','pass','e','to','x','xs','q','gate','coord'].map(k=>a[k]??null))
}
function checkedAction(input){
 if(!input||typeof input!=='object')return null;
 const all=pending()?choices():[...moves(),...now().hand.flatMap(plays),{type:'end'}];
 const match=all.find(x=>ruleKey(x)===ruleKey(input));
 if(!match)return null;
 if(match.max!=null){
  if(!Number.isSafeInteger(input.n)||input.n<match.min||input.n>match.max)return null;
  match.n=input.n
 }
 return match
}
function personalState(game,seat){
 ensureMissions(game);
 const g=JSON.parse(JSON.stringify(game));
 for(const p of g.ps)if(p.id!==seat){
  p.hand=p.hand.map(()=>null);
  if(!g.done){p.goal=null;delete p.changed;delete p.influenced}
 }
 // Both successful change bonuses are public. Individual mission
 // state and private hands remain filtered above, even for the winners.
 // Only the current chooser needs the public board from one round earlier.
 delete g.slots;
 let t=g.queue[0];
 if(t?.kind!=='change'||t.who!==seat)delete g.rewind;
 g.queue=t?[t.who===seat?t:{who:t.who,kind:t.kind}]:[];
 g.log=g.log.slice(0,50);
 g.deck=t?.who===seat&&t.kind==='search'?g.deck.sort((a,b)=>a-b):g.deck.map(()=>null);
 g.dis=g.dis.map(()=>null);g.branchBag=[];g.pool=[];g.changes=[];g.used=[];
 return withMissionCodes(g)
}
class TimeRoom{
 constructor(title,pin){
  this.title=title;this.pin=pin;this.players=[];this.game=null;this.version=0;this.closed=false;this.aiTimer=null;this.botSerial=0
 }
 enter(name,id,pin,look){
  name=roomText(name,12);
  if(this.closed)throw Error('종료된 방입니다.');
  if(!name||typeof id!=='string'||!(/^[a-f0-9]{40}$/).test(id))throw Error('닉네임을 확인해 주세요.');
  if(this.pin!==pin)throw Error('입장 암호가 맞지 않습니다.');
  let i=this.players.findIndex(p=>!p.ai&&p.id===id);
  if(i>=0){if(this.players[i].name!==name)throw Error('기존 닉네임으로 재접속하세요.');this.presence(id,true);return i}
  if(this.game)throw Error('진행 중인 방입니다. 처음 사용한 기기로 다시 접속하세요.');
  if(this.players.length>=4)throw Error('정원이 가득 찼습니다.');
  if(this.players.some(p=>p.name===name))throw Error('이미 사용 중인 닉네임입니다.');
  this.players.push({name,id,online:true,ai:false,look:cleanLook(look)});this.version++;return this.players.length-1
 }
 presence(id,on){
  let o=this.players.find(p=>!p.ai&&p.id===id);
  if(o&&o.online!==on){o.online=on;this.version++}
 }
 packet(id){
  const seat=this.players.findIndex(p=>!p.ai&&p.id===id);
  if(seat<0||this.closed)return {closed:true};
  return {edition:EDITION,seat,title:this.title,version:this.version,players:this.players.map(({name,online,ai,level})=>({name,online,ai,level:ai?level:null})),game:this.game?personalState(this.game,seat):null}
 }
 command(id,msg){
  const seat=this.players.findIndex(p=>!p.ai&&p.id===id);
  if(seat<0||this.closed)throw Error('대기실과의 연결이 끊겼습니다.');
  if(msg.kind==='leave'){
   if(seat===0){this.closed=true;this.version++}
   else if(!this.game){this.players.splice(seat,1);this.version++}
   else this.presence(id,false);
   return
  }
  // Readiness is seat-specific and commutative. Simultaneous confirmations
  // may have the same version. They never change the turn or spend AP.
  if(msg.kind==='ready'){
   if(!this.game?.briefing?.includes(seat))throw Error('미션 확인이 이미 끝났습니다.');
   this.game.briefing=this.game.briefing.filter(i=>i!==seat);this.version++;return
  }
  if(msg.version!==this.version)throw Error('상태가 바뀌었습니다. 현재 화면에서 다시 선택하세요.');
  if(msg.kind==='addAI'){
   if(seat!==0||this.game)throw Error('게임 시작 전에 방장만 AI를 추가할 수 있습니다.');
   if(this.players.length>=4)throw Error('정원이 가득 찼습니다.');
   const name=nextBotName(this.players.map(p=>p.name));
   this.players.push({id:'bot-'+(++this.botSerial),name,online:true,ai:true,level:"normal"});
   this.version++;return
  }
  if(msg.kind==='level'){
   if(seat!==0||this.game)throw Error('게임을 시작하기 전에 방장만 AI 난이도를 바꿀 수 있습니다.');
   if(!Number.isInteger(msg.seat)||!this.players[msg.seat]?.ai||!['easy','normal','hard'].includes(msg.level))
    throw Error('AI와 난이도를 다시 선택하세요.');
   this.players[msg.seat].level=msg.level;this.version++;return
  }
  if(msg.kind==='remove'&&!this.game&&seat===0&&Number.isInteger(msg.seat)&&msg.seat>0&&msg.seat<this.players.length){this.players.splice(msg.seat,1);this.version++;return}
  if(this.players.some(p=>!p.ai&&!p.online))throw Error('다른 플레이어가 다시 연결될 때까지 기다려 주세요.');
  const before=G;
  try{
   if(msg.kind==='start'&&seat===0&&!this.game&&this.players.length>=2){
    fresh(this.players.map(p=>p.name),false,this.players.map(p=>p.ai),this.players.map(p=>p.level),true);seatLooks(this.players.map(p=>p.look));beginBriefing()
   }else if(msg.kind==='play'&&this.game&&!this.game.done){
    if(this.game.briefing?.length)throw Error('모든 참가자가 미션을 확인한 뒤 시작합니다.');
    G=JSON.parse(JSON.stringify(this.game));
    if(actor().id!==seat)throw Error('지금은 내 차례가 아닙니다.');
    let a=checkedAction(msg.action);
    if(!a)throw Error('현재 선택할 수 없는 행동입니다.');
    act(a)
   }else throw Error('대기실에서는 방장만 게임을 시작할 수 있습니다.');
   this.game=G;this.version++
  }finally{G=before}
 }
 // Only the authoritative room can advance a computer-controlled seat.
 aiReady(){
  const g=this.game;
  return !this.closed&&!!g&&!g.done&&!g.briefing?.length&&g.ps[g.queue[0]?.who??g.turn].ai&&
   this.players.every(p=>p.ai||p.online)
 }
 advanceAI(){
  if(!this.aiReady())return false;
  const before=G;
  try{
   G=JSON.parse(JSON.stringify(this.game));
   const a=checkedAction(bot());
   if(!a)throw Error('AI가 선택한 행동을 처리할 수 없습니다.');
   act(a);this.game=G;this.version++;return true
  }finally{G=before}
 }
 scheduleAI(notify,active){
  // Polls and broadcasts may overlap. Keep a single timer for each room.
  if(this.aiTimer!==null||!this.aiReady())return;
  this.aiTimer=setTimeout(()=>{
   this.aiTimer=null;
   if(!active()||!this.advanceAI())return;
   notify();
   this.scheduleAI(notify,active)
  },900)
 }
}
