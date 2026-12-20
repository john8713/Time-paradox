volume=false;
function privacyRun(n){
 fresh(seq(n).map(i=>'여행자'+(i+1)),true);
 const board=G;
 timeline().forEach(e=>openEra(e.id));
 const all=G.es.flatMap(e=>e.tiles);
 const groups=[[0,5,10],[1,6,11,16],[2,7],[3]];
 let m=0;
 board.first=0;board.lostFirst=1;
 for(let i=0;i<n;i++){
  board.ps[i].goal=116+i;board.ps[i].changed=i%2===0;
  for(const id of groups[i])Object.assign(all[m++],{owner:i,id,v:4})
 }
 // Simulate the view of each individual seat, both solo (full local state) and online.
 for(let seat=0;seat<n;seat++){
  viewer=seat;
  const own=board.ps[seat],other=board.ps[(seat+1)%n];
  board.turn=other.id;
  const packet=personalState(board,seat);
  assert.equal(packet.first,0);assert.equal(packet.lostFirst,1);
  assert.equal(packet.ps[seat].goal,own.goal);assert.equal(packet.ps[seat].changed,own.changed);
  for(const p of packet.ps.filter(p=>p.id!==seat)){
   assert.equal(p.goal,null);assert(!('changed' in p));assert(p.hand.every(c=>c===null))
  }
  for(const state of [board,packet]){
   G=state;screen='play';resetMilestones();
   const ownGoals=goalsContent(),hud=boardGoals(),status=statusContent();
   const yours=D[own.goal].name,common=D[board.common].name;
   const count=groups[seat].length;
   for(const html of [hud,ownGoals]){
    assert(html.includes(yours)&&html.includes(common));
    assert(html.includes('내 지역 '+count+'곳'));assert(html.includes('같은 색 최대 '+count+'곳'));
    assert(!/공동 선두|선두|현재 순위|미션 ✓|미션 달성|다른 사람이 달성/.test(html));
    assert(html.includes('✓ P1 여행자1')&&html.includes('✓ P2 여행자2'));
    for(const o of board.ps.filter(p=>p.id!==seat)){
     assert.equal(html.includes(o.name),o.id<2);assert(!html.includes(D[o.goal].name))
    }
   }
   assert(status.includes('내 지역 '+count+'곳'));assert.equal((status.match(/내 계열 업적 예상/g)||[]).length,1);
   assert(profileContent(seat).includes('내 계열 업적'));
   for(const o of board.ps.filter(p=>p.id!==seat)){
    assert(!/업적|미션|같은 색 최대|예상|class="areas33/.test(profileContent(o.id)));
    assert.equal(expertRows(P(o.id),true),'');
    assert.equal(visibleMissions(P(o.id)).length,1);
   }
   trackMilestones();const notice=$('awardStage').innerHTML;
   assert(notice.includes('여행자1')&&notice.includes('여행자2'));assert(!notice.includes('미션'));
   assert.equal(notice.includes('최초 미래 개변'),true);
   assert.equal(notice.includes('최초 시간미아'),true);
   assert.equal(notice.includes('권력 계열'),seat===0);assert.equal(notice.includes('경제 계열'),seat===1);
   const stableGoal=goalsContent(),stableHud=boardGoals();
   const competitor=P(other.id),before=JSON.stringify(G);
   assert.equal(G.first,0);assert.equal(G.lostFirst,1);
   competitor.changed=!competitor.changed;
   G.es.flatMap(e=>e.tiles).filter(t=>t.owner<0).slice(0,9).forEach((t,i)=>Object.assign(t,{owner:other.id,id:3+5*i,v:5}));
   assert.equal(goalsContent(),stableGoal);assert.equal(boardGoals(),stableHud);
   $('awardStage').innerHTML='';trackMilestones();assert.equal($('awardStage').innerHTML,'');
   Object.assign(G,JSON.parse(before));
   // Live updates for the viewer continue while a different seat acts.
   const clone=JSON.parse(before);G=clone;
   $('statusLive').dataset={live:'status'};$('profileLive').dataset={seat:String(other.id)};
   modal=reading=true;updateReading();assert($('goalLive').innerHTML.includes('내 지역 '+count+'곳'));
   const lost=owned(P(seat))[0];lost.owner=other.id;
   updateReading();assert($('goalLive').innerHTML.includes('내 지역 '+(count-1)+'곳'));
   assert($('statusLive').innerHTML.includes('내 지역 '+(count-1)+'곳'));
   assert(!$('profileLive').innerHTML.includes('계열 업적'));
   modal=reading=false;
  }
  G=board;
 }
 board.done=true;
 const expected=JSON.stringify(rank().map(s=>[s.p.id,s.total,s.badges,s.expert,s.achieved]));
 for(let id=0;id<n;id++){
  viewer=id;G=personalState(board,id);assert.equal(G.first,0);assert.equal(G.lostFirst,1);
  assert.equal(JSON.stringify(rank().map(s=>[s.p.id,s.total,s.badges,s.expert,s.achieved])),expected);
  results();
  for(const p of board.ps)assert(root.innerHTML.includes(D[p.goal].name));
  assert(root.innerHTML.includes('권력 계열 +4점'));assert(root.innerHTML.includes('경제 계열 +4점'));
  assert(root.innerHTML.includes('최초 미래 개변 +3점'));assert(root.innerHTML.includes('최초 시간미아 +3점'));
 }
 console.log(n+' players: per-seat HUD, dialogs, public firsts, other progress private, live changes and full final scoring OK')
}
for(const n of [2,3,4])privacyRun(n);
