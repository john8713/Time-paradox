// Tests for the v3.5 turn snapshots, order display, shared awards and image picker.
(()=>{
volume=false;const eq=assert.equal,deep=assert.deepEqual;
let seed=241;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const id=k=>D.find(d=>d.key===k).id;
function start(n=4){
 jobs.clear();net=null;screen='play';viewer=0;reading=modal=false;resetMilestones();clearEffects();
 fresh(['여울','솔','별','봄'].slice(0,n),true,Array(n).fill(false));
 G.lead=G.turn=G.step=0;G.round=1;G.slots=[];G.queue=[];G.ps.forEach(p=>{p.hand=[];p.dirt=0;p.money=15;p.x=6;p.e=7});
 timeline().forEach(e=>openEra(e.id));G.log=[];startTurn()
}
function ask(keys,who=0,from=0){
 G.queue=[{kind:'change',who,from,cards:keys.map(id)}];return choices()
}
function select(k,e,who=0,from=0){
 const opts=ask([k],who,from);
 const chosen=opts.find(a=>a.card===id(k)&&(e==null||a.e===e));
 assert(chosen,D[id(k)].name+' target '+e);
 const move=checkedAction(chosen);assert(move);assert.notEqual(act(move),false)
}
function supply(){
 const all=[...G.pool,...G.es.flatMap(e=>e.tiles.map(t=>t.id))];eq(all.length,G.stock);
 eq(new Set(all).size,G.stock);assert(all.every(x=>x>=0&&x<G.stock))
}
for(const n of [2,3,4]){
 for(let i=0;i<20;i++){
  fresh(seq(n).map(j=>'시간'+j),true);
  const all=G.deck.concat(G.ps.flatMap(p=>p.hand));
  eq(all.length,94);eq(new Set(all).size,94);eq(all.filter(c=>key(c)===68).length,20);eq(all.filter(c=>key(c)===110).length,6);
  eq(G.changes.length,15);eq(new Set(G.changes).size,15);
  assert(G.ps.every(p=>p.hand.length===5&&has(p,68)!=null&&has(p,110)!=null&&D[p.goal].type==='개인 미션'));eq(D[G.common].type,'공통 미션')
 }
 start(n);G.briefing=[0];render();eq($('roundStage').innerHTML,'');G.briefing=[];
 for(let r=1;r<=8;r++){
  eq(G.round,r);eq(G.step,0);
  const expected=seq(n).map(j=>(G.lead+j)%n);
  for(const seat of seq(n)){
   const base=G;G=personalState(base,seat);viewer=seat;resetMilestones();announceRound();
   const notice=$('roundStage').innerHTML;assert(notice.includes(r+'라운드 · 플레이 순서'));
   let last=-1;for(const who of expected){const ix=notice.indexOf('<b>'+P(who).name+'</b>');assert(ix>last);last=ix}
   hideRound();announceRound();eq($('roundStage').innerHTML,'');viewRoundOrder();assert(layer.innerHTML.includes(r+'라운드'));closeModal(false);G=base
  }
  for(let i=0;i<2*n;i++){
   eq(G.turn,expected[i%n]);G.ps.forEach(p=>{p.money=p.id===r%n?2:10;p.hand=[]});act({type:'end'})
  }
  if(r<8)eq(G.lead,r%n)
 }
 assert(G.done);eq(G.log.filter(l=>l[1].includes('라운드 순서')).length,8)
}
console.log('60 dealt decks and starting order in all 8 rounds for 2–4 players OK');
start();const before=JSON.stringify(G);
ask([120,122]);decision();
assert(layer.innerHTML.includes('onclick="chooseChange(120)"'));assert(layer.innerHTML.includes('onclick="chooseChange(122)"'));
assert(!layer.innerHTML.includes('id="pick0"'));eq((layer.innerHTML.match(/class="changeTile"/g)||[]).length,2);
const prior=JSON.stringify(G);chooseChange(120);assert($('picker').innerHTML.includes('개변 확정'));
eq(JSON.stringify(G),prior);chooseChange(122);assert($('picker').innerHTML.includes('미래 시대'));
assert(!$('picker').innerHTML.includes('onclick="selectAction('));eq(JSON.stringify(G),prior);
const ix=options.findIndex(a=>a.e===4&&a.card===id(122));updatePick(1,String(ix));assert($('picker').innerHTML.includes('selectAction('+ix+')'));
selectAction(ix);assert(E(4).protected);eq(G.first,0);eq(G.second,-1);eq(G.used.length,2);
assert([120,122].every(k=>G.used.includes(id(k))));assert(!pending());
const skip=ask([124,126]);decision();eq(skip.length,1);assert(skip[0].pass);assert(layer.innerHTML.includes('첫 라운드에는 복원 불가'));selectAction(0);eq(G.second,-1);
select(120,null,0);eq(G.second,0);eq(airating(),8);
function airating(){const q=aiCounts()[0];return q.base-q.r-5*q.d-5*q.achieved.length-4*fieldWins(q.p,q.fieldBits).length}
select(156,null,1);eq(G.first,0);eq(G.second,0);assert(P(1).changed);
const won=rank().find(x=>x.p.id===0);eq(scoreBonuses(won.badges.slice(0,2)),8);eq(won.total,14);eq(rank().find(x=>x.p.id===1).total,6);
results();assert(root.innerHTML.includes('최초 시간 개변 +5점')&&root.innerHTML.includes('두 번째 시간 개변 +3점'));
assert(!root.innerHTML.includes('시간미아'));supply();
console.log('Card taps, change of mind, commit, disabled pair, first and second bonuses OK');
start();P(0).e=0;P(1).e=3;const protectedEra=E(3);
Object.assign(tile(3,0),{owner:1,v:9});select(122,3);
const snap=JSON.stringify(protectedEra);
for(const k of [122,124,126,128,144,145,146,147,148,151]){
 const opts=ask([k]);assert(!opts.some(a=>a.e===3));
 assert(!checkedAction({card:id(k),e:3}));eq(act({card:id(k),e:3}),false);
}
select(149);select(150);eq(JSON.stringify(E(3)),snap);assert(!P(1).lost);assert(E(4).alt);
replaceEra(E(3),true);eq(JSON.stringify(E(3)),snap);
P(1).x=0;assert(bid(P(1),0));supply();
start();G.pool.push(...E(4).tiles.map(t=>t.id));E(4).tiles=[];select(122,4);openEra(4);eq(E(4).tiles.length,6);assert(E(4).protected);supply();
start();E(0).alt=true;Object.assign(tile(0,2),{v:9,owner:0,guard:[59]});P(0).e=0;
select(120);const clone=E(8);eq(G.path[1],8);eq(eraArt(clone),eraArt(E(0)));eq(clone.alt,true);
assert(clone.tiles.every((t,x)=>t.id!==tile(0,x).id&&place(t)===place(tile(0,x))&&t.owner<0&&!t.v&&!t.guard.length));
eq(P(0).e,0);eq(distance(0,1),2);eq(peopleAt(8).length,0);assert(ename(8).includes('평행'));
select(120,null,1,8);eq(timePos(9),timePos(8)+1);eq(eraArt(E(9)),eraArt(E(0)));supply();
select(156,null,0,0);select(120,null,0,10);eq(eraArt(E(12)),eraArt(E(10)));supply();
console.log('Protection, direct & area effects, hidden eras, branches and unique parallel tiles OK');
start();
for(let i=0;i<3;i++)Object.assign(tile(5,i),{owner:1,v:i+3,guard:i===0?[59]:[]});
E(5).king=1;E(5).seen=[false];E(5).until=2;tile(5,3).block=2;
P(2).e=5;P(2).x=3;G.step=2;G.turn=2;rememberTurn();
const old=G.slots[2],oldKinds=E(5).tiles.map(t=>t.id%20);
renewTiles(E(5),seq(6));E(5).king=-1;E(5).until=0;E(5).seen.push(true);
const fromHistory=old.eras[5].tiles[0].id,other=tile(6,4);G.pool.push(other.id);other.id=remove(G.pool,fromHistory);
G.round=2;G.step=1;rememberTurn();assert(!pastState(5));G.step=2;rememberTurn();assert(pastState(5));
P(1).money=3;P(1).dirt=4;P(1).hand=[33];P(2).x=4;G.legacy=6;
const order=G.path.slice();select(124,5,2);
deep(G.path,order);deep(E(5).tiles.map(t=>t.id%20),oldKinds);deep(E(5).tiles.map(t=>t.v),[3,4,5,0,0,0]);eq(E(5).king,1);eq(tile(5,3).block,2);
deep(tile(5,0).guard,[59]);eq(tile(6,4).id,fromHistory);eq(E(5).until,3);eq(P(1).money,3);eq(P(1).dirt,4);deep(P(1).hand,[33]);eq(P(2).x,4);eq(P(2).lost,0);eq(G.legacy,6);
deep(E(5).seen,[false,true]);assert(!pending());supply();
const saved=JSON.stringify(old);tile(5,0).guard=[];tile(5,1).v=1;eq(JSON.stringify(old),saved);
select(120,null,0);assert(!ask([124]).some(a=>a.e===8));select(151,5);assert(!ask([124]).some(a=>a.e===5));
start();G.pool.push(...E(6).tiles.map(t=>t.id));E(6).tiles=[];rememberTurn();openEra(6);P(1).e=6;G.round=2;rememberTurn();select(124,6);eq(E(6).tiles.length,0);eq(P(1).lost,2);eq(G.second,-1);supply();
start();P(1).e=4;P(1).x=3;
for(const [x,owner] of [[0,1],[2,2],[3,0],[5,3]])Object.assign(tile(4,x),{owner,v:4+x,guard:[57]});
const original=E(4).tiles.map(t=>t.id);select(144,4);
assert(E(4).tiles.every(t=>!original.includes(t.id)&&!t.guard.length));
deep(E(4).tiles.map(t=>t.owner),[0,-1,0,0,-1,0]);deep(E(4).tiles.map(t=>t.v),[1,0,1,1,0,1]);
eq(E(4).king,0);eq(P(0).dirt,3);eq(P(1).x,3);eq(P(1).e,4);eq(pending().kind,'change');eq(pending().from,4);eq(G.second,-1);supply();
console.log('Turn-aligned rollback, no hand or currency rewind, protected records, takeover and chained control OK');
const ends=new Set();
for(let trial=0;trial<72;trial++){
 start();P(0).hand=[11];assert(!plays(11).length);P(0).e=P(1).e=3;
 E(4).destroyed=true;E(6).tiles=[];G.legacy=3;
 assert(plays(11).some(x=>x.q===1));act(plays(11).find(x=>x.q===1));
 assert([5,7].includes(P(1).e));eq(P(1).x,6);eq(P(1).money,15);eq(P(1).dirt,0);eq(G.legacy,3);ends.add(P(1).e)
}
eq(ends.size,2);
start();P(0).hand=[11];P(1).hand=[46];P(0).e=P(1).e=6;act(plays(11)[0]);act(choices().find(x=>x.card===46));eq(P(0).e,7);eq(P(1).e,6);
console.log('Random exile, exclusions, defense and reflection OK');
for(const n of [2,3,4]){
 start(n);const room=new TimeRoom('미래',''),ids=seq(n).map(i=>String(i+1).repeat(40));ids.forEach((x,i)=>room.enter(P(i).name,x,''));
 const [from,to]=timeline().map(e=>e.id);
 Object.assign(tile(to,0),{owner:0,v:7});rememberTurn();tile(to,0).v=2;G.round=2;rememberTurn();
 ask([124,120],1,from);G.solo=false;room.game=G;
 const seat0=room.packet(ids[0]);assert(!seat0.game.rewind&&!seat0.game.slots&&!seat0.game.queue[0].cards);
 const packet=room.packet(ids[1]);viewer=1;G=packet.game;assert(G.rewind&&!G.slots);decision();chooseChange(124);
 const chosen=options.find(a=>a.card===id(124)&&a.e===to);
 assert(chosen);room.command(ids[1],{kind:'play',version:packet.version,action:chosen});
 assert.throws(()=>room.command(ids[1],{kind:'play',version:packet.version,action:chosen}));
 for(const seat of ids){
  const g=room.packet(seat).game;eq(g.es[to].tiles[0].v,7);eq(g.first,1);eq(g.second,-1);assert(!g.slots&&!g.rewind);
 }
}
console.log('Online chooser-only snapshots, validated restore and broadcast for 2/3/4 seats OK')
})();
