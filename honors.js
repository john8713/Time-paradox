"use strict";
// 훈장 20종. 모든 상대가 ‘보통’ 이상인 AI 대전에서만 기록하고, 온라인 대전에서는 기록하지 않는다.
const HONORS=[
 ['정복',[
  ['두 세계의 주인','한 판에서 두 시대의 지역 6곳을 각각 모두 차지한다'],
  ['네 개의 왕관','네 시대를 동시에 지배한다'],
  ['모든 시대의 발자국','3~4인전에서 공개된 모든 시대에 내 지역을 동시에 둔다'],
  ['폭풍 점령','한 차례에 상대 지역 3곳을 빼앗는다']]],
 ['개변과 카드',[
  ['역사의 작가','한 판에서 미래를 4번 개변한다'],
  ['종말의 설계자','한 판에서 ‘대격변’과 ‘파괴’를 모두 실행한다'],
  ['삼중 방해','한 차례에 방해 카드를 3장 쓴다'],
  ['난공불락','한 판에서 즉시 방어 카드를 4장 쓴다'],
  ['멈춘 시계','한 차례에 행동을 7번 한다. 카드를 쓰는 것도 행동에 든다']]],
 ['점수',[
  ['60점의 벽','최종 점수 60점 이상을 얻는다'],
  ['세 분야의 거장','한 판에서 계열 업적 점수를 3개 받는다'],
  ['완벽한 시간선','개인 미션, 공통 미션, 개변·최다 업적 4종을 모두 얻는다']]],
 ['불리함을 안고 승리',[
  ['마지막 종의 기적','3~4인전에서 7라운드가 끝났을 때 공개 점수가 꼴찌였다가 이긴다'],
  ['미아의 귀환','시간미아가 된 판에서 이긴다'],
  ['왕관 없는 왕','지배하는 시대 없이 게임을 끝내고 이긴다'],
  ['임무 불이행','개인 미션과 공통 미션을 모두 놓치고 이긴다'],
  ['맨손의 여행자','타임워프와 자유 좌표를 뺀 카드를 2장 이하로 쓰고 이긴다'],
  ['순백의 시간','시간오염이 한 번도 4를 넘지 않고 이긴다'],
  ['처음부터 끝까지','3~4인전에서 1~7라운드가 끝날 때마다 공개 점수 단독 1위이고, 이긴다'],
  ['집이 최고야','22세기를 한 번도 떠나지 않고 이긴다']]]
];
const honorList=HONORS.flatMap(([,l])=>l).map(([name,desc],i)=>({id:i+1,name,desc}));
const Honors=(()=>{
 const KEY='TimeParadoxKR-honors',ME=0,CATACLYSM=D.find(d=>d.name==='대격변').key,RUIN=D.find(d=>d.name==='파괴').key;
 let won={},fresh_=[],timer;
 try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object'&&!Array.isArray(o))won=o}catch{}
 const open=()=>!net&&!!G?.solo&&!!G.run&&G.ps.length>1&&!G.ps[ME].ai&&G.ps.slice(1).every(p=>p.ai&&(p.level==='normal'||p.level==='hard'));
 // 게임을 시작할 때 한 번 부른다. 기록은 저장한 게임에 함께 남아 이어하기에도 유지된다.
 const start=()=>({full:[],end:0,def:0,cards:0,lost:0,home:1,dirt:0,lead:0,last:0,turn:-1,acts:0,jam:0,take:0,got:[]});
 const board=()=>G.es.map(e=>e.tiles.map(t=>t.owner));
 function give(id){
  if(G.run.got.includes(id))return;
  G.run.got.push(id);
  if(won[id])return;
  won[id]={at:Date.now(),n:G.ps.length};fresh_.push(id);
  try{localStorage.setItem(KEY,JSON.stringify(won))}catch{}
 }
 // act(a) 직전에 부르고, 돌려받은 함수를 직후에 부른다.
 function before(a){
  if(!open()||G.done)return null;
  const r=G.run,t=pending(),mine=actor().id===ME,myTurn=now().id===ME,own=board(),round=G.round,serial=G.serial,k=a.card!=null?D[a.card].key:null,type=k==null?'':D[a.card].type;
  if(r.turn!==serial){r.turn=serial;r.acts=r.jam=r.take=0}
  return()=>{
   const p=G.ps[ME],big=G.ps.length>2;
   if(mine){
    if(t){
     if(['bid','hit','lost','taint'].includes(t.kind)&&k!=null){r.def++;r.cards++}
     if(t.kind==='change'){if(k===CATACLYSM)r.end|=1;if(k===RUIN)r.end|=2}
    }else if(a.type!=='end'){
     r.acts++;
     if(k!=null&&k<60){r.cards++;if(type==='방해')r.jam++}
    }
   }
   if(p.lost)r.lost=1;
   if(p.e!==7||p.lost)r.home=0;
   r.dirt=Math.max(r.dirt,p.dirt);
   const live=G.es.filter(e=>e.inPlay&&!e.destroyed&&e.tiles.length);
   for(const e of live)if(e.tiles.every(t=>t.owner===ME)&&!r.full.includes(e.id))r.full.push(e.id);
   if(myTurn)G.es.forEach((e,i)=>e.tiles.forEach((t,x)=>{const o=own[i]?.[x];if(t.owner===ME&&o!=null&&o>=0&&o!==ME)r.take++}));
   if(r.full.length>1)give(1);
   if(live.filter(e=>e.king===ME).length>3)give(2);
   if(big&&live.length>1&&live.every(e=>e.tiles.some(t=>t.owner===ME)))give(3);
   if(r.take>2)give(4);
   if((p.changed|0)>3)give(5);
   if(r.end===3)give(6);
   if(r.jam>2)give(7);
   if(r.def>3)give(8);
   if(r.acts>6)give(9);
   if(G.round!==round&&!G.done){
    const s=rank(),me=s.find(z=>z.p.id===ME).total,rest=s.filter(z=>z.p.id!==ME).map(z=>z.total);
    if(rest.every(v=>v<me))r.lead++;
    if(G.round===8)r.last=rest.every(v=>v>=me)&&rest.some(v=>v>me)?1:0
   }
   if(G.done)finish(r,big)
  }
 }
 function finish(r,big){
  const s=rank(),top=s[0],me=s.find(z=>z.p.id===ME),win=me.total===top.total&&me.d===top.d&&me.r===top.r;
  if(me.total>=60)give(10);
  if(me.expert.length>2)give(11);
  if(me.goal&&me.achieved.length&&me.badges.every(Boolean))give(12);
  if(!win)return;
  if(big&&r.last)give(13);
  if(r.lost)give(14);
  if(!me.d)give(15);
  if(!me.goal&&!me.achieved.length)give(16);
  if(r.cards<3)give(17);
  if(r.dirt<5)give(18);
  if(big&&r.lead===7)give(19);
  if(r.home)give(20)
 }
 // 새 훈장의 골드를 지급하고, 끝난 판이면 결산에 더한다.
 function pay(){const n=Wallet.medals(won);if(n&&G?.run&&!net)G.run.gold=(G.run.gold||0)+n;if(G?.paid)G.paid.medal=G.run?.gold||0;return n}
 // 새로 얻은 훈장을 보여 준다. 연출을 껐거나 글을 읽는 중이면 화면 위쪽 알림으로 대신한다.
 function show(){
  if(!fresh_.length)return;
  const l=fresh_.splice(0).map(id=>honorList[id-1]);
  if(FX.on&&!(modal&&reading)){FX.push(l.map(h=>({t:'honor',i:ME,id:h.id,name:h.name,desc:h.desc+' · +'+MEDALGOLD[h.id-1]+'골드'})));return}
  if(G?.done){SFX.play('honor');return} // 결산 화면에 목록이 있다
  let el=$('honorNote');if(!el){el=document.createElement('div');el.id='honorNote';el.setAttribute('role','status');document.body.appendChild(el)}
  el.innerHTML=l.map(h=>`<div><img src="${art('honor'+h.id)}" alt=""><span><small>훈장 획득 · +${MEDALGOLD[h.id-1]}골드</small><b>${h.name}</b></span></div>`).join('');
  SFX.play('honor');clearTimeout(timer);timer=setTimeout(()=>el.remove(),5200)
 }
 function cabinet(){
  const n=Object.keys(won).filter(k=>honorList[k-1]).length,day=t=>{const d=new Date(t);return `${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`};
  let id=0;
  readPopup('훈장 보관함',`<div class="honorHead"><b>${n}<i> / ${honorList.length}</i></b><div class="honorBar"><span style="width:${n/honorList.length*100}%"></span></div><p>AI가 모두 보통 이상인 AI 대전에서 얻습니다. 온라인 대전에서는 얻을 수 없습니다.</p></div>
  ${HONORS.map(([g,l])=>`<h3 class="honorGroup">${g}</h3><div class="honors">${l.map(([name,desc])=>{const w=won[++id],g=MEDALGOLD[id-1];return `<article class="honor ${w?'got':''}"><img src="${art('honor'+id)}" alt="" draggable="false"><div><b>${name}</b><p>${desc}</p><small>${goldTag(g)} ${w?day(w.at)+' · '+w.n+'인전':'미획득'}</small></div></article>`}).join('')}</div>`).join('')}`,true)
 }
 // 결산 화면에 이번 판에서 조건을 채운 훈장을 적는다.
 const recap=()=>open()&&G.run.got.length?`<div class="honorRecap"><h3>이번 판의 훈장</h3>${G.run.got.map(id=>`<span><img src="${art('honor'+id)}" alt="">${honorList[id-1].name}</span>`).join('')}</div>`:'';
 pay();
 return{KEY,load(o,quiet){won={...o};if(!quiet){try{localStorage.setItem(KEY,JSON.stringify(won))}catch{}}},start,before,pay,show,cabinet,recap,get count(){return Object.keys(won).filter(k=>honorList[k-1]).length},get won(){return won}}
})();
