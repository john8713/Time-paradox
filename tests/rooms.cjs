const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../server.js','utf8').split('const server=http.createServer')[0];
const jobs=[],clock={now:()=>now};
let now=50000;
const roomAPI=vm.runInNewContext(src+'\n;({api,rooms})',{__dirname:__dirname+'/..',Buffer,process,require,Date:clock,setTimeout(fn,ms){jobs.push({fn,ms});return jobs.length},setInterval(){return {unref(){}}}})
const id='1'.repeat(40),guest='2'.repeat(40);
const send=(title,kind,who,extra={})=>roomAPI.api({edition:351,kind,title,id:who,pin:'',...extra})
assert.throws(()=>roomAPI.api({edition:35,kind:'create',title:'구버전',name:'민지',id,pin:''}),/최신 버전/);
let games=0,actions=0;
for(const title of ['과거','현재','미래','오늘']){
 let host=send(title,'create',id,{name:'여름'});
 host=send(title,'addAI',id,{version:host.version})
 let other=send(title,'join',guest,{name:'태양'})
 assert.throws(()=>send(title,'addAI',guest,{version:other.version}))
 host=send(title,'addAI',id,{version:other.version})
 assert.equal(host.players.length,4)
 host=send(title,'level',id,{seat:3,level:'hard',version:host.version})
 assert.equal(host.players[3].level,'hard')
 assert.equal(host.players[1].level,'normal')
 host=send(title,'start',id,{version:host.version})
 assert.equal(jobs.length,0);const st=host.version;host=send(title,'ready',id,{version:st});assert.equal(jobs.length,0);
 send(title,'ready',guest,{version:st});host=send(title,'poll',id);assert.equal(host.game.briefing.length,0);
 const room=roomAPI.rooms.get(title).room;
 let count=0,paused=false;
 while(!host.game.done&&count++<450){
  const old=host.version;
  other=send(title,'poll',guest);
  assert.equal(other.version,old)
  assert.equal(other.seat,2)
  const who=host.game.queue[0]?.who??host.game.turn;
  if(host.players[who].ai){
   for(let i=0;i<3;i++)send(title,'poll',id);
   assert.equal(jobs.length,1);
   let timer=jobs.shift();assert.equal(timer.ms,900)
   if(!paused){
    paused=true;now+=21000;
    send(title,'poll',id);timer.fn();assert.equal(jobs.length,0);
    const waiting=send(title,'poll',id);assert.equal(waiting.players[2].online,false);assert(waiting.players[1].online&&waiting.players[3].online)
    send(title,'join',guest,{name:'태양'});assert.equal(jobs.length,1);timer=jobs.shift()
   }
   now+=timer.ms;const before=room.version;timer.fn();host=send(title,'poll',id);assert.equal(host.version,before+1);actions++
  }else{
   const p=(who===0?host:other).game.queue[0];
   const a=p?(p.kind==='discard'?{card:(who===0?host:other).game.ps[who].hand[0]}:{pass:true}):{type:'end'};
   send(title,'play',who===0?id:guest,{version:old,action:a});host=send(title,'poll',id);
  }
 }
 assert(host.game.done);assert.equal(host.game.round,8);assert.equal(jobs.length,0);games++;
 send(title,'leave',id);assert(send(title,'poll',guest).closed)
}
console.log({games,actions})
