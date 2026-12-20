// Per-card execution checks. All commands pass through the same legality check as an online game.
(()=>{
volume=false;
let seed=7523542;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let tested=new Set,steps=0;
const {equal:eq,deepEqual:deep}=assert;
function reset(a=[],b=[],count=4){
 fresh(['현우','민지','세영','우진'].slice(0,count),true);
 Object.assign(G,{lead:0,turn:0,step:0,round:1,ap:3,dis:[],queue:[],log:[],events:[],fx:0,bonus:false});
 for(const p of G.ps)Object.assign(p,{money:15,hand:p.id===0?a.slice():p.id===1?b.slice():[],dirt:0,e:7,x:0});
 G.deck=seq(94).filter(c=>!a.includes(c)&&!b.includes(c));
 return [P(0),P(1),P(2)]
}
const setTile=(x,who,v,e=7,id)=>Object.assign(tile(e,x),{v,owner:who,guard:[]},id==null?{}:{id});
function play(a){
 assert(a,'No matching action');
 const choice=checkedAction(a);assert(choice,'Rejected command '+JSON.stringify(a));
 assert.notEqual(act(choice),false);steps++;return choice
}
function fire(c,filter=()=>true,n){
 const p=now(),a=plays(c).find(filter);
 assert(a,'No play for '+D[c].name);
 const ap=G.ap;
 if(n!=null)a.n=n;
 play(a);
 eq(G.ap,ap+([39,40].includes(key(c))?1:-1),D[c].name+' AP');
 assert(!p.hand.includes(c),D[c].name+' not consumed');assert(G.dis.includes(c),D[c].name+' discard');
 tested.add(c)
}
function react(c,n){
 const p=actor(),a=choices().find(a=>a.card===c),old=G.ap,d=p.dirt;
 assert(a,'No response for '+D[c].name);
 if(n!=null)a.n=n;
 play(a);eq(G.ap,old);eq(p.dirt,d+D[c].dirt);assert(!p.hand.includes(c)&&G.dis.includes(c));tested.add(c)
}
function change(k,e,xs){
 const c=D.find(z=>z.key===k).id;
 G.queue.push({kind:'change',who:0,from:0,cards:[c]});const before=G.ap;
 play(choices().find(z=>z.card===c&&(e==null||z.e===e)&&(!xs||String(z.xs)===String(xs))));
 eq(G.ap,before);eq(G.first,0);assert(P(0).changed&&G.used.includes(c));tested.add(c)
}
function assault(n,card){
 const a=card==null?bid(now(),0):plays(card).find(z=>z.x===0);assert(a);
 if(n!=null)a.n=n;
 play(a)
}
for(const c of [0,1,2,3,4,5,6,7,8,60,61,62,63]){
 const k=key(c),[p,q]=reset([c]),t=setTile(0,1,9,7,k>=6?8-k:4);
 if(k===3||k===5){setTile(1,1,3);setTile(2,1,1);E(7).king=1}
 if(k>=6){setTile(3,2,6,7,4);assert(!plays(c).some(a=>a.xs.includes(3)))}
 fire(c,a=>k===3?a.xs.length===3:a.xs[0]===0);
 eq(t.v,[0,4,5,7,3,4,4,4,4][k],D[c].name);eq(t.owner,k===0?-1:1);
 if(k===3){eq(tile(7,1).v,1);eq(tile(7,2).owner,-1);eq(E(7).king,-1)}
 eq(p.dirt,D[c].dirt);assert(!pending())
}
for(let k=9;k<=19;k++){
 const [p,q]=reset([k],[21,68]);openEra(6);
 if(k===18)p.dirt=4;
 if(k===11){p.e=q.e=6;q.x=6}
 fire(k,a=>k===10?a.x===1:a.q===1&&(k!==12||a.x===1));
 eq(p.dirt,k===18?3:D[k].dirt);assert(!pending());
 switch(k){
 case 9:case 13:case 14:case 15:
  assert(q.next.includes(k));G.turn=1;startTurn();
  assert(q.lock.includes(k));
  if(k===9)assert(!warps(q).length);
  if(k===13)eq(G.ap,2);
  if(k===14)assert(!moves().some(a=>a.type==='move'));
  if(k===15)assert(!moves().some(a=>a.type==='money'));
  startTurn();assert(!q.lock.length);eq(G.ap,3);break;
 case 10:assert(blocked(q,7,1));assert(!blocked(p,7,1));startTurn();assert(!blocked(q,7,1));break;
 case 11:eq(q.e,7);eq(q.x,6);break;
 case 12:eq(q.x,1);break;
 case 16:eq(p.money,18);eq(q.money,12);break;
 case 17:eq(q.hand.length,1);break;
 case 18:eq(q.dirt,2);break;
 case 19:eq(q.dirt,3);break;
 }
}
for(const c of [...seq(25,20),64,65,66]){
 const k=key(c),[p,q]=reset(k===31?[c,68,88]:[c]);openEra(6);openEra(4);
 if([22,23].includes(k)){for(let e of [7,6,4]){E(e).king=0;for(let x of [0,1,2])setTile(x,0,3,e)}}
 if([24,32,33,34,37].includes(k))setTile(0,0,6);
 if([34,37].includes(k))setTile(1,0,2);
 if(k===34)setTile(2,1,3);
 if(k===38)setTile(0,1,5);
 if(k===29)p.e=4;
 if(k===31||k===41||k===42)p.dirt=8;
 if(k===43)p.dirt=12;
 const reference=G.deck.slice();
 fire(c,a=>k===26||k===27?a.x===3:[28,30,31].includes(k)?a.to===4:k===37?a.x===0&&a.to===1:true,({24:3,27:4,36:5,37:4})[k]);
 eq(p.dirt,({31:10,41:4,42:0,43:13})[k]??D[c].dirt,D[c].name+' pollution');
 switch(k){
 case 20:case 21:case 22:case 23:case 43:eq(p.money,15+({20:8,21:5,22:8,23:12,43:10})[k]);break;
 case 24:eq(tile(7,0).v,3);eq(p.money,18);break;
 case 25:{
  assert(pending().kind==='pick');const five=reference.slice(-5).reverse();deep(pending().cards,five);
  play(choices()[2]);play(choices()[0]);deep(p.hand,[five[2],five[0]]);deep(G.deck.slice(0,3),[five[1],five[3],five[4]]);assert(!pending());break
 }
 case 26:eq(p.x,3);break;
 case 27:eq(p.x,3);eq(p.money,11);eq(tile(7,3).owner,0);eq(tile(7,3).v,4);break;
 case 28:case 29:case 30:case 31:eq(p.x,6);eq(p.e,k===29?7:4);eq(p.money,15-({28:2,29:0,30:0,31:3})[k]);eq(p.hand.length,0);break;
 case 32:case 33:eq(tile(7,0).v,k===32?11:14);break;
 case 34:deep(E(7).tiles.slice(0,3).map(t=>t.v),[8,4,3]);break;
 case 35:eq(tile(7,0).v,4);eq(tile(7,0).owner,0);eq(p.money,15);break;
 case 36:eq(p.money,10);eq(tile(7,0).v,10);break;
 case 37:deep(E(7).tiles.slice(0,2).map(t=>t.v),[2,6]);eq(p.money,15);break;
 case 38:eq(tile(7,0).v,6);eq(tile(7,0).owner,0);eq(p.money,15);break;
 case 39:case 40:eq(G.ap,4);assert(G.bonus);eq(p.money,k===39?15:13);p.hand.push(k===39?40:39);assert(!plays(p.hand[0]).length);break;
 case 44:eq(pending().kind,'search');play(choices().find(a=>a.card===20));deep(p.hand,[20]);assert(!G.deck.includes(20));eq(G.deck.length,reference.length-1);break
 }
}
for(const c of [45,46,47,48,49,50,51,52,54,55,67]){
 const k=key(c),attack=({45:2,46:19,49:2,50:16,51:17,52:19,54:11})[k];
 const [p,q]=reset(attack==null?[]:[attack],[c,21]);
 const t=setTile(0,1,5);
 if(k===54){openEra(6);p.e=q.e=6}
 if(attack!=null)fire(attack,a=>a.q===1||a.xs?.[0]===0);else assault(8);
 react(c,k===47?3:undefined);
 assert(!pending());
 switch(k){
 case 45:eq(t.v,5);break;
 case 46:eq(p.dirt,5);eq(q.dirt,3);break;
 case 47:eq(t.v,8);eq(t.owner,1);eq(q.money,12);break;
 case 48:eq(t.v,10);eq(t.owner,1);eq(q.money,15);break;
 case 49:eq(t.v,3);break;
 case 50:eq(q.money,15);eq(p.money,15);break;
 case 51:deep(q.hand,[21]);break;
 case 52:eq(q.dirt,0);break;
 case 54:eq(q.e,6);eq(q.x,0);break;
 case 55:eq(t.v,8);eq(t.owner,0);eq(q.money,17);break;
 }
}
{
 const [p,q]=reset([],[53]);openEra(0);openEra(4);openEra(5);q.e=5;
 change(151,5);eq(pending().kind,'lost');react(53);eq(q.lost,0);eq(q.e,4);eq(q.x,6);eq(G.second,-1)
}
for(const k of [56,57,58,59]){
 const [p,q]=reset([k],[2,19,60]);let t=setTile(0,0,5);
 fire(k);eq(p.dirt,D[k].dirt);G.turn=1;startTurn();
 if(k===56){assert(!plays(2).length&&!bid(q,0));G.turn=0;startTurn();G.turn=1;assert(plays(2).length&&bid(q,0))}
 if(k===57||k===59){fire(2);eq(t.v,k===57?8:5);assert(!t.guard.includes(k));fire(60);eq(t.v,k===57?4:1)}
 if(k===58){fire(19,a=>a.q===0);eq(p.dirt,0);G.turn=0;startTurn();assert(!p.shield)}
}
for(let c=68;c<=93;c++){
 const [p]=reset(c<88?[c]:[68,c]);openEra(6);openEra(4);
 if(c<88)assert(!plays(c).some(a=>a.to===4));
 fire(c,a=>a.to===(c<88?6:4));eq(p.hand.length,0);eq(p.dirt,1);eq(p.money,c<88?14:12);eq(p.x,6);eq(p.e,c<88?6:4);
}
assert(seq(94).every(c=>tested.has(c)));console.log('94 general cards OK');

for(const k of [120,122,124,126,128,130,144,145,146,147,148,149,150,151,156]){
 const [p,q,r]=reset([68]);
 for(const e of G.es)if(e.id!==7&&e.tiles.length){G.pool.push(...e.tiles.map(t=>t.id));e.tiles=[]}
 for(const e of [0,3,4,6])openEra(e);
 p.e=0;q.e=r.e=4;r.x=2;
 const e=E(4);
 for(const x of seq(6))setTile(x,x%2+1,[1,5,2,4,7,3][x],4,x);
 e.king=1;e.seen=[false,true];const ids=e.tiles.map(z=>z.id),values=()=>e.tiles.map(z=>z.v),persons=()=>e.tiles.map(z=>z.owner);
 if(k===124){rememberTurn();G.round++;rememberTurn();e.alt=true;e.tiles[0].v=13}
 if(k===144){e.tiles[1].owner=-1;e.tiles[1].v=0}
 if(k===149)for(const f of G.es)for(const r of f.tiles)r.v=5;
 if(k===130)p.e=6;
 const initial=timeline().length;
 change(k,[120,149,150,156].includes(k)?undefined:k===122||k===126?5:k===130?7:4,k===128?[0,2,4]:undefined);
 switch(k){
 case 120:eq(timeline().length,initial+1);eq(timePos(8),timePos(0)+1);deep(E(8).tiles.map(t=>t.id%20),E(0).tiles.map(t=>t.id%20));assert(E(8).tiles.every(t=>!t.v&&t.owner===-1));break;
 case 124:eq(e.alt,false);eq(e.tiles[0].v,1);eq(q.lost,2);eq(r.lost,2);deep(e.seen,[false,true]);break;
 case 122:assert(E(5).protected);assert(!E(5).alt);eq(E(5).tiles.length,0);break;
 case 126:
  eq(E(5).tiles.length,6);eq(pending().kind,'seed');eq(choices().length,15);
  play(choices().find(a=>String(a.xs)==='0,5'));deep(E(5).tiles.map(z=>z.v),[1,0,0,0,0,1]);eq(list(p,5).length,2);break;
 case 128:
  deep(values(),[0,5,0,4,0,3]);deep(persons(),[-1,2,-1,2,-1,2]);eq(r.x,2);eq(r.e,4);eq(e.king,2);break;
 case 130:eq(G.legacy,3);fire(68,a=>a.to===7);eq(p.money,18);eq(G.legacy,0);break;
 case 144:
  deep(values(),[1,0,1,1,1,1]);deep(persons(),[0,-1,0,0,0,0]);eq(e.king,0);eq(r.x,2);eq(r.e,4);assert(String(e.tiles.map(x=>x.id))!==String(ids));break;
 case 145:for(const v of [q,r]){eq(v.e,3);eq(v.x,6);eq(v.lost,0)}eq(p.e,0);break;
 case 146:deep(values(),[1,0,2,4,0,3]);deep(persons(),[1,-1,1,2,-1,2]);break;
 case 147:deep(values(),[1,5,0,4,7,3]);eq(q.hand.length,2);eq(r.hand.length,2);eq(p.hand.length,1);eq(P(3).hand.length,0);break;
 case 148:eq(e.until,2);assert(!bid(q,0));G.round=2;assert(!bid(q,0));G.round=3;assert(bid(q,0));break;
 case 149:for(const f of timeline().filter(x=>x.tiles.length)){eq(f.tiles.filter(x=>x.v===2).length,f.id===0?0:1);eq(f.tiles.filter(x=>x.v===5).length,f.id===0?6:5)}break;
 case 150:assert(G.es.every(e=>e.alt===(e.id!==0&&e.id!==7)));eq(E(5).tiles.length,0);eq(e.tiles.length,6);eq(q.lost,2);eq(r.lost,2);break;
 case 151:assert(e.destroyed&&e.tiles.length===0&&!timeline().includes(e));eq(q.lost,2);eq(distance(3,6),2);openEra(4);eq(e.tiles.length,0);eq(timeline().length,initial-1);break;
 case 156:eq(timeline().length,initial+2);assert(G.es.slice(8).every(e=>e.tiles.length===6&&later(e.id,0)&&later(7,e.id)));break;
 }
}
assert(D.filter(d=>d.type==='미래 개변').every(d=>tested.has(d.id)));
console.log('15 future changes OK');
for(let c=108;c<=123;c++){
 const [p]=reset();for(const e of G.es)openEra(e.id);
 const privateGoal=c<116;if(privateGoal)p.goal=c;else G.common=c;
 const done=()=>privateGoal?stats(p).goal:stats(p).mission;
 const claim=(e,n=1,v=1,id=0)=>{for(let x=0;x<n;x++)setTile(x,0,v,e,id+x);if(n>=3)E(e).king=0};
 const k=key(c);
 let last;
 switch(k){
  case 132:claim(1,3);last=()=>claim(4,3);break;
  case 133:claim(4,3);last=()=>claim(2,3);break;
  case 134:claim(7,4);last=()=>claim(7,5);break;
  case 135:[1,2,3].forEach(e=>claim(e));last=()=>claim(7);break;
  case 136:claim(7,2,5);tile(7,0).v++;last=()=>tile(7,1).v++;break;
  case 137:claim(7,3);p.dirt=3;last=()=>p.dirt--;break;
  case 138:claim(7,2);claim(1,2);last=()=>claim(3);break;
  case 139:claim(1);claim(3);last=()=>claim(7);break;
  case 140:claim(7,2);claim(4);last=()=>claim(4,2);break;
  case 141:claim(7,3);p.dirt=4;last=()=>p.dirt--;break;
  case 142:claim(4,3);last=()=>claim(4,4);break;
  case 143:claim(7,3);last=()=>claim(3,3);break;
  case 152:claim(1);claim(2);claim(3);last=()=>claim(7);break;
  case 153:claim(7,3);p.money=9;last=()=>p.money++;break;
  case 154:G.first=1;last=()=>p.changed=true;break;
  case 155:claim(7,3,5);tile(7,0).v--;last=()=>tile(7,0).v++;break;
  default:throw Error('missing mission')
 }
 G.done=true;assert(!done(),D[c].name+' negative');last();G.done=false;assert(!done(),D[c].name+' early');
 G.done=true;assert(done(),D[c].name+' positive');
 const score=rank().find(s=>s.p===p);
 eq(score.achieved.length*5+score.goal*8-(privateGoal?score.achieved.length*5:score.goal*8),privateGoal?8:5);tested.add(c)
}
eq(D[112].name,'철옹성');eq(D[123].name,'견고한 지배');
for(const [arr,wantA,wantB] of [[[6,6],true,false],[[5,5,5],false,true],[[6,6,5],true,true],[[6,4,5],false,false]]){
 const [p]=reset();G.common=123;p.goal=112;
 arr.forEach((n,x)=>setTile(x,0,n));eq(stats(p).goal,false);eq(stats(p).mission,false);
 G.done=true;const s=rank().find(z=>z.p===p);
 eq(s.goal,wantA);eq(s.mission,wantB);eq(s.total,arr.length+6+8*wantA+5*wantB)
}
eq(tested.size,125);eq(new Set([...tested].map(key)).size,93);eq(D.length,125);
console.log('16 missions, thresholds & no early scoring OK; 125/125 physical cards, 93 distinct keys');
// Cross-card responses, guards, depletion, turn transitions.
{
 const [p,q,r]=reset([3],[49]);r.hand=[45];setTile(0,1,6);setTile(1,2,7);setTile(2,1,4);
 fire(3,a=>a.xs.length===3);eq(pending().hits.length,2);react(49);eq(actor().id,2);react(45);
 deep(E(7).tiles.slice(0,3).map(t=>t.v),[5,7,3]);assert(!pending());
}
for(const how of [45,49,null]){
 reset([3],[45,49]);for(let x of [0,1,2])setTile(x,1,6);E(7).king=1;tile(7,1).guard=[59];
 fire(3,a=>a.xs.length===3);deep(pending().hits.map(h=>h.x),[0,2]);assert(!tile(7,1).guard.length);
 if(how)react(how);else play(choices().find(a=>a.pass));
 const value=how===45?6:how===49?5:4;
 deep(E(7).tiles.slice(0,3).map(t=>t.v),[value,6,value]);assert(!pending())
}
{
 const [p,q]=reset([13],[46]);fire(13,a=>a.q===1);react(46);eq(p.robbed,1);deep(p.next,[13]);assert(!q.next.length);
 startTurn();eq(G.ap,2);G.turn=2;P(2).hand=[13];assert(!plays(13).some(a=>a.q===0));G.round=2;assert(plays(13).some(a=>a.q===0))
}
for(const k of [18,19]){
 const [p,q]=reset([k],[46]);p.shield=true;fire(k,a=>a.q===1);assert(!pending());deep(q.hand,[46]);eq(q.dirt,k===19?3:1)
}
{
 const [p]=reset([44]);G.deck=[];G.dis=[15,20,68];fire(44);eq(choices().length,3);assert(!choices().some(z=>z.card===44));play(choices().find(z=>z.card===20));deep(p.hand,[20]);deep(G.dis,[44])
}
{
 const [p]=reset([25]);G.deck=[4,5];G.dis=[3,6,8,9];fire(25);eq(pending().cards.length,5);assert(!pending().cards.includes(25));play(choices()[0]);play(choices()[0]);deep(p.hand,[5,4]);deep(G.dis,[25]);eq(G.deck.length,4)
}
for(const k of [25,44]){reset([k]);G.dis=[];G.deck=[];assert(!plays(k).length)}
console.log('Multi-target, reflected attacks and discard recycling OK');

// Emergency reinforcement across rule boundaries, including a pawn in a different era.
let boundary=0;
for(const base of [1,2,7])for(let gap=1;gap<=7;gap++)for(const money of [0,1,2,3,4,5,6,17])for(const dirt of [0,6,7])for(const frozen of [false,true]){
 const [p,q]=reset([],[47,48],2);const u=setTile(0,1,base);q.e=timeline().find(e=>e.id!==7&&e.tiles.length).id;
 q.money=money;q.dirt=dirt;
 if(frozen){
  // A saved or already queued defense must still respect stasis.
  E(7).until=2;assert(!bid(p,0));assert(!reaction({kind:'bid',who:1,by:0,e:7,x:0,v:base+gap},q).length);
  boundary++;continue
 }
 assault(base+gap);eq(p.money,15-base-gap);eq(G.ap,2);
 const a=pending()?choices().find(z=>z.card===47):null;
 const possible=dirt<7&&gap<=5&&money>=gap;
 eq(!!a,possible);eq(!!pending(),dirt<7&&gap<=5);
 if(!possible){
  if(pending())play(choices().find(a=>a.pass));
  eq(u.owner,0);eq(u.v,base+gap);eq(q.money,money);deep(q.hand,[47,48]);assert(!G.events.some(e=>e.card===47||e.card===48))
 }else{
  eq(a.min,gap);eq(a.n,gap);eq(a.max,Math.min(5,money));
  for(const n of [gap-1,a.max+1,1.5,NaN,Infinity,'2']){
   const before=JSON.stringify(G);assert(!checkedAction({...a,n}));eq(act({...a,n}),false);eq(JSON.stringify(G),before)
  }
  react(47,gap);eq(q.money,money-gap);eq(q.dirt,dirt);eq(u.owner,1);eq(u.v,base+gap);eq(G.ap,2);eq(G.dis.filter(c=>c===47).length,1);assert(G.events.at(-1).outcome.includes('동률로 방어 성공'))
 }
 boundary++
}
for(const [card,n,rise] of [[27,5,3],[36,3,4],[38,0,1]]){
 const [p,q]=reset([card],[47]);const t=setTile(0,1,2);if(card===27)p.x=6;
 assault(n,card);eq(pending().v,2+rise);eq(choices()[0].min,rise);react(47,rise);
 eq(t.owner,1);eq(t.v,2+rise);eq(q.money,15-rise);eq(p.money,15-n);eq(p.x,0)
}
{
 const [p,q]=reset([],[47]);const t=setTile(0,1,2);
 assault(3);react(47,5);eq(q.money,10);eq(t.v,7);eq(t.owner,1);
 assault(8);eq(t.owner,0);eq(t.v,8);eq(G.ap,1);eq(q.money,10);
 assert(G.log.some(x=>x[1].includes('2 + 5 = 7'))&&G.log.some(x=>x[1].includes('탈취 성공')))
}
console.log('Defense limits and invalid inputs',boundary,'cases + 3 special bids + repeat attack OK');
// Solo interaction via the real game screen and button handlers.
for(const [money,attack,extra] of [[1,3,1],[8,5,3],[8,5,4],[5,7,5]]){
 jobs.clear();clearEffects();closeModal(false);
 const [p,q]=reset([47],[],2);G.turn=G.lead=1;p.money=money;const u=setTile(0,0,2);p.e=timeline().find(e=>e.id!==7&&e.tiles.length).id;
 assault(attack);launch();assert(layer.innerHTML.includes('탈취 방어'));eq(focus,7);
 updatePick(0,'47');assert($('picker').innerHTML.includes('수량 선택'));
 const i=options.findIndex(z=>z.card===47);selectAction(i);
 assert(layer.innerHTML.includes('증원 확정'));assert(layer.innerHTML.includes('보유 토큰 '+money+'개'));
 const qn=$('amount');qn.min=String(attack-2);qn.max=String(Math.min(money,5));qn.value=qn.min;qn.dataset={index:String(i)};
 adjust(1);assert($('reinforcePreview').innerHTML.includes('방어 성공 예상'));adjust(-1);
 qn.value=String(attack-3);confirmN(i);eq(p.money,money);assert(p.hand.includes(47));assert(pending()?.kind==='bid');
 qn.value=String(extra);confirmN(i);eq(u.owner,0);eq(u.v,2+extra);eq(p.money,money-extra);eq(p.hand.length,0);eq(G.ap,2);
 const summary='2 + '+extra+' = '+(extra+2);
 assert($('effectStage').innerHTML.includes(summary));historyView();assert(layer.innerHTML.includes(summary));closeModal(false);
 const saved=stored();eq(saved.es[7].tiles[0].v,2+extra);eq(saved.ps[0].money,money-extra);assert(!saved.ps[0].hand.includes(47));
 for(const m of layer.innerHTML.matchAll(/on(?:click|change|animationend|input)="([^"]+)"/g))new Function('event',m[1]);
}
console.log('Solo decision, quantity, rejection, confirmation, saved state and history OK');
for(const seats of [2,3,4]){
 const ids=seq(seats).map(i=>String(i+1).repeat(40));const room=new TimeRoom('테스트','');
 ids.forEach((id,i)=>room.enter('여행자'+(i+1),id,''));
 const [p,q]=reset([],[47,48],seats);q.money=8;setTile(0,1,2);q.e=timeline().find(e=>e.id!==7&&e.tiles.length).id;
 G.solo=false;G.ps.forEach(p=>{p.ai=false;p.name=room.players[p.id].name});
 room.game=G;
 const send=(seat,a,version=room.version)=>room.command(ids[seat],{kind:'play',action:a,version});
 send(0,{...bid(p,0),n:5});const version=room.version;
 G=room.packet(ids[1]).game;eq(actor().id,1);const a=choices().find(a=>a.card===47);eq(a.min,3);
 assert.throws(()=>send(0,a));assert.throws(()=>send(1,{...a,n:2}));assert.throws(()=>send(1,{...a,n:6}));eq(room.game.ps[1].money,8);
 send(1,a);assert.throws(()=>send(1,a,version));
 for(let i=0;i<seats;i++){
  G=room.packet(ids[i]).game;
  eq(tile(7,0).owner,1);eq(tile(7,0).v,5);eq(P(1).money,5);eq(P(0).money,10);eq(G.ap,2);assert(!G.queue.length);
  eq(G.events.filter(e=>e.card===47).length,1);assert(G.events.at(-1).outcome.includes('동률로 방어 성공'));
  if(i!==1)deep(P(1).hand,[null])
 }
 G=room.game;openEra(timeline()[0].id);const from=timeline()[0].id;const future=timeline()[1].id;openEra(future);P(1).e=future;P(1).hand=[];P(0).e=from;
 G.queue=[{kind:'change',from,who:0,cards:[107]}];send(0,choices().find(z=>z.e===future));
 eq(room.game.first,0);eq(room.game.second,-1);eq(room.game.ps[1].lost,2);
 room.game.queue=[{kind:'change',from,who:1,cards:[124]}];G=room.game;send(1,choices()[0]);
 for(let i=0;i<seats;i++){
  G=room.packet(ids[i]).game;viewer=i;resetMilestones();trackMilestones();
  eq(G.first,0);eq(G.second,1);assert(!G.done);assert(G.log.some(l=>l[1].includes('최초 시간 개변 달성')));assert(G.log.some(l=>l[1].includes('두 번째 시간 개변 달성')));
  for(const out of [firstRows(),goalsContent(),statusContent(),$('awardStage').innerHTML]){
   for(const text of ['최초 시간 개변','두 번째 시간 개변','여행자1','여행자2','+5점','+3점'])assert(out.includes(text),text)
  }
  for(const x of G.ps)if(x.id!==i){assert(!('changed' in x));eq(x.goal,null);assert(x.hand.every(c=>c===null))}
  $('awardStage').innerHTML='';trackMilestones();eq($('awardStage').innerHTML,'')
 }
}
console.log('2/3/4-player authoritative rooms, wrong seat, double submission, both public firsts, private hand/goal OK');
})();
