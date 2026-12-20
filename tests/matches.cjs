const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=['data','engine','room','online','ui'].map(n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')).join('\n')
const cache={},jobs=new Map(),elements={};let task=0;
function element(id){return elements[id]??={style:{},paused:true,play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true},addEventListener(){},setAttribute(){},scrollLeft:0,innerHTML:'',insertAdjacentHTML(_,a){this.innerHTML+=a},querySelector(){return null},querySelectorAll(){return []},classList:{toggle(){},add(){},remove(){}}}}
let context={assert,console,jobs,document:{getElementById:element,body:element('body'),addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:k=>cache[k]||null,setItem:(k,v)=>cache[k]=v},pictures:new Proxy({},{get:(_,k)=>'image-'+k}),scrollTo(){},setTimeout(fn){jobs.set(++task,fn);return task},clearTimeout:i=>jobs.delete(i)}
vm.runInNewContext(src+'\n'+`
volume=false;
let seed22=373;Math.random=()=>((seed22=Math.imul(seed22,1664525)+1013904223>>>0)/4294967296)
function tick22(){
 assert.equal(jobs.size,1);
 const [id,fn]=[...jobs][0];jobs.delete(id);fn()
}
function checkUI22(){
 for(const markup of [root.innerHTML,layer.innerHTML,$('effectStage').innerHTML])for(const m of markup.matchAll(/on(?:click|change|animationend)="([^"]+)"/g))new Function('event',m[1].replaceAll('&quot;','"'));
}
setup(3);setDifficulty(1,'hard',false);setup(4,false);assert.equal(seats[1].level,'hard');assert(layer.innerHTML.includes('value="hard" selected'));assert.equal((layer.innerHTML.match(/levelPick/g)||[]).length,3);checkUI22();
closeModal();multiMenu();assert(layer.innerHTML.includes('서버 만들기'));assert(!layer.innerHTML.includes('교대'));closeModal()
assert(root.innerHTML.includes('게임 스토리'));story();for(const row of prologue.flat())assert(layer.innerHTML.includes(row));closeModal();
let pub=0,passCount=0,resumed=0,defense=0;
assert.equal(lessons.length,18);assert.equal(cueMids.length,18);assert.equal(cueTimes.length,19)
for(let z=0;z<14;z++){
 setup(2+z%3);setDifficulty(1,'hard',false);begin();assert.equal(G.ps[1].level,'hard');const shared=false;
 assert(G.briefing.length);assert.equal(jobs.size,0);
 assert(root.innerHTML.includes(D[P(0).goal].name));assert(root.innerHTML.includes(D[G.common].name));
 assert.equal(commonCards().length,1);assert.equal(G.briefing.length,1)
  checkUI22();acceptBriefing();assert(!G.briefing.length);
 let i=0,seen=false;
 while(!G.done&&i++<650){
  if(i%31===0)checkUI22();
  if(actor().ai){
    if(!shared&&i%6===1){guide();const frozenDialog=layer.innerHTML,serial=G.serial;tick22();if(!G.done){assert.equal(layer.innerHTML,frozenDialog);assert(reading);closeModal();if(modal)closeModal()}continue}
    if(!seen){seen=true;const last=G.serial;home();resume();assert.equal(G.serial,last);resumed++}
    assert(!canAct());
    if(shared){
     assert.equal(viewer,PUBLIC_BOARD);assert(root.innerHTML.includes('공용 화면'));assert(!root.innerHTML.includes('내 손패'));assert(!root.innerHTML.includes('개인 목표 +8'));assert(!root.innerHTML.includes('내 화면 열기'));pub++;
    }else assert.equal(viewer,0);
    tick22()
  }else{
   if(viewer===-1){assert(root.innerHTML.includes('내 화면 열기'));assert(!root.innerHTML.includes('내 손패'));passCount++;unlock()}
   if(pending())defense++;
   assert.equal(viewer,actor().id);assert(canAct());assert(!jobs.size);assert(root.innerHTML.includes('내 손패'));commit(bot())
  }
 }
 assert(G.done);assert(root.innerHTML.includes('최종 결산'));assert.equal(jobs.size,0);home()
}
console.log({pub,passCount,resumed,defense});
setup(4);begin();acceptBriefing();clearTimeout(timer);
G.turn=0;G.queue=[];G.ap=3;G.lead=0;G.es.forEach(e=>openEra(e.id));G.queue=[{kind:'change',cards:[132,110],who:0,from:0}];render();checkUI22();
assert(layer.innerHTML.includes('분열'));picker.vals=['156'];assert(pickerText().includes('개변 확정'));
commit(choices().find(a=>a.card===132));
assert.equal(timeline().length,10);assert(root.innerHTML.includes('timeline extended'));
for(let e of timeline()){look(e.id);assert(!root.innerHTML.includes('image-undefined'));assert(root.innerHTML.includes(ename(e.id)));checkUI22()}
assert.equal(G.es.filter(e=>e.branch!=null).length,2);
assert.equal(G.es.filter(e=>e.branch!=null&&e.tiles.length===6).length,2);
assert.equal(G.events.at(-1).detail,'새로운 시대 2개');
const allTiles=G.es.flatMap(e=>e.tiles);
allTiles.forEach((t,i)=>Object.assign(t,{owner:i<15?0:-1,v:i<15?2:0,id:i}));
G.ps[0].goal=D.find(d=>d.key===139).id;G.common=D.find(d=>d.key===154).id;P(0).changed=true;
assert.equal(stats(P(0)).goal,false);assert.equal(stats(P(0)).achieved.length,0);
assert.equal(fieldWins(P(0)).length,5);
const exp=aiCounts()[0].base;render();showGoals();
assert(!root.innerHTML.includes('미션 ✓'));assert(!layer.innerHTML.includes('진행 중'));
assert(!layer.innerHTML.includes('미래 개변 완료'));assert(!layer.innerHTML.includes('미션 달성'));
assert(root.innerHTML.includes('같은 색 지역 최다'));assert(root.innerHTML.includes('최다 지역 보유'));
assert(root.innerHTML.includes('정신'));assert(layer.innerHTML.includes('기록보관소'));
assert(layer.innerHTML.includes('20 / 20점'));assert.equal((layer.innerHTML.match(/class="spec won"/g)||[]).length,5);
assert(!$('awardStage').innerHTML.includes('미션'));
checkUI22();closeModal(false);
for(const k of specialties){
 const tile=allTiles[k+10];tile.owner=1;
 assert.equal(fieldCount(P(0),k),2);assert(!fieldWins(P(0)).includes(k));assert.equal(aiCounts()[0].base,exp-5);
 tile.owner=0;tile.id=k+20;assert.equal(fieldCount(P(0),k),2);assert(!fieldWins(P(0)).includes(k));
 tile.id=k+10;assert.equal(fieldCount(P(0),k),3);
 tile.v=0;decay(tile);assert.equal(fieldCount(P(0),k),2);tile.v=2;tile.owner=0;
}
P(0).influenced=[0,5,10,3,8,13];allTiles[13].owner=1;G.done=true;let under=rank().find(s=>s.p.id===0);assert(!under.expert.includes(3));
assert.equal(under.expert.length,4);assert(under.goal&&under.achieved.length===1);
allTiles[13].owner=0;let full=rank().find(s=>s.p.id===0);assert.equal(full.total-under.total,5);
render();assert(root.innerHTML.includes("계열 업적 20점"));assert(root.innerHTML.includes("정신 계열 +4점"));
assert(root.innerHTML.includes("공통 미션 5점"));assert(root.innerHTML.includes("개인 미션 8점"));
G.done=false;allTiles.forEach((t,i)=>Object.assign(t,{id:i,owner:i<5?0:i<10?1:-1,v:i<10?2:0}));
assert(boardRaces().includes('내 지역 5곳'));assert(!boardRaces().includes('P2'));
G.done=true;assert(rank().filter(s=>s.p.id<2).every(s=>s.badges[2]&&s.badges[3]));home();
for(const n of [2,3,4]){
 fresh(seq(n).map(i=>'가'+i),true);
 for(let repeat=0;repeat<8;repeat++){
 const old=timeline().length;splitTimeline(timeline()[0].id);
 assert.equal(timeline().length,old+2);assert.equal(timeline().at(-1).id,7);
 assert(G.es.slice(-2).every(e=>e.tiles.length===6));
 const ids=[...G.pool,...G.es.flatMap(e=>e.tiles.map(t=>t.id))];assert.equal(new Set(ids).size,ids.length)
 }
}
console.log('Final mission gate, spirit & other 4 sets, loss/recovery/duplicates, AI scores, tied leaders, 24 splits OK');
let hostId='1'.repeat(40),guestId='2'.repeat(40),guest,hostSteps=0,aiSteps=0,guestSteps=0;
for(let iter=0;iter<10;iter++){
 let r=new TimeRoom('별빛',''),n=net={room:r,host:true,id:hostId,conns:new Map(),version:-1,title:'별빛',name:'민지',pin:''};
 r.enter(n.name,n.id,'');broadcast(n);assert(root.innerHTML.includes('AI 추가'));checkUI22();
 roomCommand({kind:'addAI'});roomCommand({kind:'remove',seat:1});roomCommand({kind:'addAI'});
 r.enter('은호',guestId,'');n.conns.set(guestId,{open:true,send(d){guest=d}});broadcast(n);
 roomCommand({kind:'addAI'});assert(root.innerHTML.includes('사람 2명 · AI 2명'));checkUI22();
 setDifficulty(1,'hard',true);assert.equal(guest.players[1].level,'hard');assert.equal(guest.players[3].level,'normal');
 const saved=net;net={...n,data:guest,host:false};lobby();assert(!root.innerHTML.includes('levelPick'));assert(root.innerHTML.includes('어려움'));net=saved;
 roomCommand({kind:'start'});assert.equal(G.ps[1].level,'hard');assert.equal(G.ps[3].level,'normal');
 assert(!jobs.size);assert.equal(G.briefing.length,2);assert(root.innerHTML.includes('이번 게임의 미션'));assert.equal(G.ps[2].goal,null);
 const earlyVersion=n.version;acceptBriefing();assert.equal(G.briefing.length,1);assert(!r.aiReady());
 r.command(guestId,{kind:'ready',version:earlyVersion});broadcast(n);assert(!G.briefing.length);
 let j=0;
 while(!G.done&&j++<700){
  const old=n.version;
  assert.equal(old,guest.version);assert.equal(old,r.version);
  if(actor().ai){
   const view=G.ps[viewer];if(view.hand.length)handView(view.hand[0]);else guide();
   const origDialog=layer.innerHTML;assert(reading);broadcast(n);schedule();tick22();aiSteps++;
   if(!G.done){assert.equal(layer.innerHTML,origDialog);assert(reading);closeModal();if(modal)closeModal()}
  }
  else{
   assert.equal(jobs.size,0);let orig=G;G=r.game;const a=bot();G=orig;
   if(actor().id===0){commit(a);hostSteps++}
   else{r.command(guestId,{kind:'play',version:old,action:a});broadcast(n);guestSteps++}
  }
  assert.equal(n.version,old+1);
 }
 assert(G.done);assert(guest.game.done);assert.equal(jobs.size,0);
 net=null;home()
}
console.log({hostSteps,guestSteps,aiSteps});
fresh(['첫째','둘째'],true);
G.ps[0].name='<img onerror=1>';
for(const c of D.filter(d=>d.type==='방해'||d.type==='미래 개변'||d.type.includes('방어'))){
 clearEffects();G.events=[];eventCard(P(0),c.id,'<test>');eventCard(P(1),c.id,'둘째');showEffects();
 let box=$('effectStage');assert(box.innerHTML.includes(c.desc));assert(box.innerHTML.includes('&lt;test&gt;'));assert(!box.innerHTML.includes('<img onerror=1>'));assert(!box.innerHTML.includes('둘째'));checkUI22();const first=fxActive;
 showEffects();assert.equal(fxQueue.length,1);dismissEffect(first);assert(box.innerHTML.includes('둘째'));assert(box.innerHTML.includes(c.desc));dismissEffect(first);assert(box.innerHTML);dismissEffect(fxActive);assert.equal(box.innerHTML,'');
 historyView();assert(layer.innerHTML.includes(c.desc));assert(layer.innerHTML.includes('최근 카드 효과'));closeModal()
}
console.log('Full card text, queue, escaping, history and difficulty settings OK');
`,context)
