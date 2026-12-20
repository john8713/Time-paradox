// Deal, both types of game, private snapshots, save upgrade and pollution limits.
(()=>{
 const eq=assert.equal,deep=assert.deepEqual;
 volume=false;let seed=9981;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pair=new Set();
 function checkView(p){
  renderBriefing();
  const markup=root.innerHTML;
  eq((markup.match(/class="briefCard personalGoal"/g)||[]).length,1);
  eq((markup.match(/class="briefCard shared"/g)||[]).length,1);
  for(const t of ['개인 미션','공통 미션','+8점','+5점'])eq(markup.split(t).length,2);
  for(const c of [p.goal,G.common])assert(markup.includes('<h3>'+D[c].name+'</h3>'));
  assert(!markup.includes('미래 개변</span>'));
  for(const c of futureIds)assert(!markup.includes('<h3>'+D[c].name+'</h3>'));
  deep(visibleMissions(p),[p.goal,G.common]);
  pair.add(p.goal+'/'+G.common)
 }
 eq(futureIds.length,14);assert(!D.some(d=>d.key===120));
 for(const c of futureIds){eq(briefingCard(c,false),'');eq(briefingCard(c,true),'')}
 let views=0,rounds=0;
 for(const n of [2,3,4]){
  for(let z=0;z<500;z++){
   const solo=z%2===0;
   fresh(seq(n).map(i=>'여행자'+i),solo,solo?null:seq(n).map(()=>false),[],!solo);
   beginBriefing();const base=G,shared=G.common;rounds++;
   assert(sharedIds.includes(shared));eq(new Set(G.ps.map(p=>p.goal)).size,n);
   for(const p of G.ps)assert(privateIds.includes(p.goal));
   if(solo){
    net=null;viewer=0;checkView(P(0));views++;
    save();const saved=stored();eq(saved.common,shared);deep(saved.ps.map(p=>p.goal),G.ps.map(p=>p.goal))
   }else for(const seat of seq(n)){
    const packet=personalState(base,seat);
    for(const p of packet.ps)if(p.id!==seat){eq(p.goal,null);eq(packet.missionCodes.personal[p.id],null)}
    // A stale array position alone must never turn a mission into an event.
    packet.common=futureIds[z%futureIds.length];packet.ps[seat].goal=0;
    assert(decodeMissions(packet,seat));eq(packet.common,shared);
    eq(packet.ps[seat].goal,base.ps[seat].goal);
    G=packet;viewer=seat;net={data:{players:G.ps.map(()=>({online:true}))}};checkView(P(seat));views++
   }
   net=null;G=base
  }
 }
 eq(pair.size,64);
 console.log(rounds,'deals,',views,'briefings, all 64 combinations, save and masked network codes OK');
 // A bad reference in an authoritative game is repaired once for everyone.
 fresh(['보라','가람','푸름'],false,null,[],true);beginBriefing();
 for(const wrong of [...futureIds,0,108,124,null,999]){
  G.common=wrong;G.ps[1].goal=94;G.ps[2].goal=G.ps[0].goal;
  const first=personalState(G,2);assert(sharedIds.includes(first.common));
  eq(new Set(G.ps.map(p=>p.goal)).size,3);
  for(const seat of seq(3)){
   const packet=personalState(G,seat);eq(packet.common,first.common);
   packet.missionCodes.shared=156;assert(!decodeMissions(packet,seat))
  }
 }
 // Version 3.5 with a retired change still awaiting selection.
 fresh(['보라','여울'],true);viewer=0;net=null;
 const old=JSON.parse(JSON.stringify(G));old.edition=35;old.queue=[{who:0,kind:'change',from:1,cards:[94,124]}];
 old.changes=seq(13,95);old.used=[];old.events=[{id:1,card:94},{id:2,card:124}];old.common=124;
 localStorage.setItem(saveKey,'');localStorage.setItem('TimeParadoxKR-35',JSON.stringify(old));
 const converted=stored();assert(converted);G=converted;eq(G.edition,EDITION);
 eq(G.queue[0].cards.length,2);assert(G.queue[0].cards.includes(94));eq(G.events.length,1);eq(key(G.events[0].card),156);
 const all=[...G.changes,...G.used,...G.queue[0].cards];
 eq(all.length,14);eq(new Set(all).size,14);assert(all.every(c=>futureIds.includes(c)));
 assert(sharedIds.includes(G.common));eq(stored().common,G.common);eq(G.ps[0].goal,old.ps[0].goal);
 eq(JSON.parse(localStorage.getItem('TimeParadoxKR-35')).edition,35);
 // New save with incorrect indexes and intact mission codes.
 const backup=JSON.parse(localStorage.getItem(saveKey));backup.common=94;backup.ps[0].goal=106;
 localStorage.setItem(saveKey,JSON.stringify(backup));const fixed=stored();eq(fixed.common,G.common);eq(fixed.ps[0].goal,G.ps[0].goal);
 console.log('Invalid mission repair, code recovery and v3.5 change/save migration OK');
 for(const d of D.filter(o=>o.type==='특수'||o.key===18)){
  assert([0,1].includes(d.dirt));eq(d.price,'1 AP / 오염 '+(d.dirt?'+1':'0'));
  if([18,39].includes(d.key))eq(d.dirt,0)
 }
 for(let amount=0;amount<=9;amount++)for(const n of [1,2]){
  fresh(['가','나'],true);G.turn=0;G.ap=3;
  const p=P(0),q=P(1);p.hand=[18,39];p.dirt=amount;q.hand=[];q.dirt=2;
  const a=plays(18)[0];
  if(!amount){assert(!a);assert(reason(18).includes('옮길'));assert(!checkedAction({type:'card',card:18,n,q:1}));continue}
  eq(a.max,Math.min(2,amount));if(n>amount){assert(!checkedAction({...a,n}));continue}
  act(checkedAction({...a,n}));eq(p.dirt,amount-n);eq(q.dirt,2+n);
  act(checkedAction(plays(39)[0]));eq(p.dirt,amount-n);eq(G.ap,3);
 }
 for(const guard of [45,52,46]){
  fresh(['가','나'],true);G.turn=0;G.ap=3;const p=P(0),q=P(1);p.hand=[18];q.hand=[guard];p.dirt=2;q.dirt=1;
  act(plays(18)[0]);act(choices().find(a=>a.card===guard));
  eq(p.dirt,guard===46?4:2);eq(q.dirt,guard===46?D[guard].dirt-1:1+D[guard].dirt)
 }
 console.log('Pollution 0–9, actual transfer limits, blocks/reflection, time acceleration & every special cost OK')
})();
