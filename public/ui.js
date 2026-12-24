"use strict";
const $=id=>document.getElementById(id),root=$('root'),layer=$('layer');
const symbols={
 music:'<path d="M9 17.4V5l12-2v12.4M9 9l12-2"/><ellipse cx="5.7" cy="17.8" rx="3.3" ry="2.7"/><ellipse cx="17.7" cy="15.8" rx="3.3" ry="2.7"/>',
 people:'<circle cx="9" cy="7.5" r="3.5"/><path d="M2 20v-1.5a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5V20M16 4.4a3.4 3.4 0 0 1 0 6.5m2 3q4 .6 4 6"/>',
 bot:'<rect x="3" y="7" width="18" height="14" rx="4"/><path d="M12 7V4m-4 9v2m8-2v2M1 12v4m22-4v4"/><circle cx="12" cy="3" r="1"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 cards:'<rect x="8" y="3.5" width="13" height="17" rx="2"/><path d="m5 5-3 .8L5 21m9.5-12-2.5 3 2.5 3 2.5-3Z"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="m12 6 5 6-5 6-5-6z"/>',
 drop:'<path d="M12 2Q5 11 5 15a7 7 0 1 0 14 0Q19 11 12 2ZM9 15q0 2 2 3"/>',
 target:'<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 9-9m-3 3V3m0 4h4"/>',
 warp:'<ellipse cx="12" cy="12" rx="7" ry="10" transform="rotate(35 12 12)"/><ellipse cx="12" cy="12" rx="3" ry="6" transform="rotate(35 12 12)"/>',
 pin:'<path d="M12 22C9 18 4 13 4 9a8 8 0 1 1 16 0c0 4-5 9-8 13Z"/><circle cx="12" cy="9" r="3"/>',
 history:'<path d="M3 4v6h6m-6 0a9 9 0 1 1 1 7M12 7v6l4 2"/>',
 play:'<path d="M6 4v16l13-8z"/>',star:'<path d="M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z"/>'
};
const icon=(n,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[n]+'</svg>';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),
btn=(s,fn,cl='',disabled=false)=>`<button class="btn ${cl}" onclick="${fn}" ${disabled?'disabled':''}>${s}</button>`,
circle=(i,n,f)=>`<button class="circle" title="${n}" aria-label="${n}" onclick="${f}">${icon(i)}</button>`,
link=(i,n,f)=>`<button class="link" onclick="${f}">${icon(i)}${n}</button>`,
fig=i=>art(i),pc=SEAT,pawn=p=>`<img class="pawn" src="${fig('pawn'+p.id)}" alt="P${p.id+1} ${nm(p)}" title="P${p.id+1} ${nm(p)}" draggable="false">`,pid=p=>`<span class="pid" style="--pc:${pc[p.id]}">P${p.id+1}</span>`,nm=p=>esc(p.name),
tab=(s,f,b)=>`<button onclick="${f}" class="${b?'active':''}">${s}</button>`;
let screen='home',modal=false,viewer=-1,focus=7,selected=-1,options=[],timer,tt,fast=false,volume=true,ctx,oldFocus,storageOK=true;
const saveKey='TimeParadoxKR-360';
// v3.5 used slot 94 for the retired change and 124 for the split. Preserve
// the actual board, even when a retired change had already resolved.
function upgrade35(g){
 const map=c=>c===124?94:c===94?null:c;
 const clean=ids=>ids.map(map).filter(c=>futureIds.includes(c));
 g.changes=clean(g.changes);g.used=clean(g.used);
 const waiting=g.queue.filter(t=>t.kind==='change');
 for(const t of waiting)t.cards=clean(t.cards);
 const used=new Set([...g.changes,...g.used,...waiting.flatMap(t=>t.cards)]);
 g.changes.unshift(...futureIds.filter(c=>!used.has(c)));
 for(const t of waiting)while(t.cards.length<2&&(g.changes.length||g.used.length)){
  if(!g.changes.length)g.changes=shuffle(g.used.splice(0));
  t.cards.push(g.changes.pop())
 }
 g.events=g.events.filter(ev=>ev.card!==94).map(ev=>({...ev,card:map(ev.card)}));
 g.edition=EDITION;
 return g
}
// 시나리오에서는 지금 배우는 행동만 고를 수 있다
const uMoves=()=>moves().filter(Scn.ok),uPlays=c=>plays(c).filter(Scn.ok);
function stored(){
 try{
  const current=localStorage.getItem(saveKey);
  let g=JSON.parse(current||localStorage.getItem('TimeParadoxKR-351')||localStorage.getItem('TimeParadoxKR-35'));
  if(!g?.solo||g.ps.filter(p=>!p.ai).length!==1)return null;
  if(!current&&g.edition===35)g=upgrade35(g);
  if(!current&&g.edition===351){if(g.done)return null;g.edition=EDITION}
  if(g.edition!==EDITION||!decodeMissions(g))return null;
  if(!current)try{localStorage.setItem(saveKey,JSON.stringify(withMissionCodes(g)))}catch{}
  return g
 }catch{return null}
}
function save(){if(!G?.solo||net)return;if(G.scn)return Scn.save();ensureMissions(G);try{localStorage.setItem(saveKey,JSON.stringify(withMissionCodes(G)))}catch{if(storageOK)toast('자동 저장을 사용할 수 없습니다. 게임을 마칠 때까지 이 창을 닫지 마세요.');storageOK=false}}
function toast(s,snd='deny'){clearTimeout(tt);$('toast').textContent=s;$('toast').classList.add('show');SFX.play(snd);tt=setTimeout(()=>$('toast').classList.remove('show'),2500)}
function audioButton(){return circle(volume?'sound':'mute',volume?'효과음 끄기':'효과음 켜기','audioToggle(this)')}
function audioToggle(b){volume=!volume;b.outerHTML=audioButton();if(volume)SFX.play('turn');else SFX.cut()}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('이 브라우저는 전체 화면을 지원하지 않습니다.')}}

let reading=false,readCardId=null;
function readPopup(title,html,wide=false){popup(title,html,wide,true)}
function updateReading(){
 if(!reading||!modal||screen!=='play'||!G)return;
 const action=$('readerAction'),live=$('goalLive'),status=$('readCardState');
 if(live)live.innerHTML=goalsContent();
 const timelinePanel=$('statusLive'),profile=$('profileLive');
 if(timelinePanel?.dataset?.live==='status')timelinePanel.innerHTML=statusContent();
 if(profile?.dataset?.seat!=null&&P(+profile.dataset.seat))profile.innerHTML=profileContent(+profile.dataset.seat);
 if(status&&readCardId!=null)status.textContent=!P(viewer)?.hand.includes(readCardId)?'현재 손패에 없는 카드입니다.':canAct()&&!pending()?'내 차례입니다. 카드를 사용하려면 손패에서 다시 선택하세요.':'내 차례에 손패에서 선택해 사용할 수 있습니다.';
 if(!action)return;
 const ask=!G.briefing?.length&&!G.done&&canAct();
 const label=pending()?phases[pending().kind]+' · 선택하기':'내 차례 · 게임으로 돌아가기';
 action.hidden=!ask;action.textContent=ask?label:''
}
// The prologue is available from the title, briefing and in-game guide.
const prologue=[
 ['서기 2150년.','인류는 시간여행에 성공했다.','우리는 과거를 관찰하고, 잊혀진 역사를 기록하며, 인류가 저질렀던 실수를 이해하고자 했다.','적어도 처음에는 그랬다.'],
 ['누군가는 전쟁을 막기 위해 과거로 향했다.','누군가는 사랑하는 사람을 되찾기 위해 역사를 바꾸었다.','누군가는 멸망한 제국을 되살렸고, 누군가는 존재하지 않았던 문명을 창조했다.','그리고 누군가는 모든 시대를 지배하고자 했다.'],
 ['수많은 개입이 반복되면서 역사는 뒤틀리기 시작했다. 존재했던 시대가 사라지고, 존재하지 않았던 문명이 탄생했다. 시간여행자들은 자신이 태어난 역사마저 기억할 수 없게 되었다.','그러나 그 누구도 시간여행을 멈추지 않았다.','자신이 원하는 미래를 만들기 위해서는, 다른 누군가가 원하는 미래를 지워야 했으니까.'],
 ['이제 당신에게도 시간을 넘어설 권한이 주어졌다.','당신은 역사를 지킬 것인가.','아니면 새로운 역사를 써 내려갈 것인가.'],
 ['과거는 기록이 아니다.','아직 끝나지 않은 전쟁이다.']
];
function story(){
 readPopup('게임 스토리',`<article class="prologue"><div class="storySky"><img alt="" src="${$('portalBackdrop').src}"><span>TIME PARADOX</span><h3>${prologue[0][0]}</h3><p>${prologue[0][1]}</p></div>
 <div class="storyBody">${prologue.map((part,i)=>`<section>${part.slice(i===0?2:0).map(line=>i===4?`<strong>${line}</strong>`:`<p>${line}</p>`).join('')}</section>`).join('')}</div>
 ${btn('돌아가기','closeModal()','full')}</article>`,true)
}
function humanSeats(){return G.ps.filter(p=>!p.ai)}
function briefingCard(c,common){
 if(!(common?sharedIds:privateIds).includes(c))return '';
 const d=D[c];
 return `<article class="briefCard ${common?'shared':'personalGoal'}">
 <div class="briefArt"><img src="${fig(d.key)}" alt=""><span>${icon(common?'people':'target',16)} ${common?'공통 미션':'개인 미션'}</span><b>+${common?5:8}점</b></div>
 <div class="briefText"><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p></div></article>`
}
function renderBriefing(){
 if(!net)ensureMissions(G);
 const seats=humanSeats(),id=net?viewer:0,p=P(id);
 const exit=net?circle('menu','온라인 메뉴','onlineInfo()'):circle('menu','게임 메뉴','menuView()');
 const waiting=!G.briefing.includes(id);
 const people=net?`<div class="readyList">${seats.map(q=>`<span class="${G.briefing.includes(q.id)?'':'checked'}">${pid(q)} ${nm(q)} · ${!net.data.players[q.id].online?'연결 대기':G.briefing.includes(q.id)?'확인 중':'✓ 준비 완료'}</span>`).join('')}</div>`:'';
 root.innerHTML=`<section class="briefing"><div class="briefBox">
 <div class="split"><div class="row">${pid(p)}<b>${nm(p)}</b></div><div class="row">${link('book','게임 스토리','story()')}${exit}</div></div>
 <h2>이번 게임의 미션</h2><p class="briefNote">게임이 끝날 때 조건을 충족하면 점수를 얻습니다.</p>
 <div class="briefCards">${briefingCard(p.goal,false)}${briefingCard(G.common,true)}</div>
 ${people}<div class="briefBottom"><span>${net?(onlinePaused()?'재접속을 기다리고 있습니다.':waiting?'다른 참가자가 미션을 확인하고 있습니다.':'모두 확인하면 첫 차례가 시작됩니다.'):'게임 중에도 미션을 다시 확인할 수 있습니다.'}</span>
 ${btn(waiting?'✓ 준비 완료':net?'미션 확인 완료':'플레이 시작','acceptBriefing()','primary',waiting||!!net?.busy)}</div></div></section>`
}
function acceptBriefing(){
 if(!G.briefing?.length||modal||!G.briefing.includes(viewer))return;
 if(net)return roomCommand({kind:'ready'});
 if(viewer!==G.briefing[0])return;
 G.briefing.shift();save();
 viewer=0;
 focus=actor().lost?7:actor().e;
 SFX.play('start');render();scrollTo(0,0)
}


const firstLabels=changeNames;
let milestoneCache=new Map(),recentAwards=[],mapPinned=false;
let announcedRound=0;
function orderCards(){
 return `<ol class="orderList" style="--seats:${G.ps.length}">${orderOfRound().map((p,i)=>`<li style="--seat:${pc[p.id]}" class="${i===0?'leader':''}"><span>${i===0?'선공':(i+1)+'번째'}${p.id===viewer?' · 나':''}</span><b>${nm(p)}</b></li>`).join('')}</ol>`
}
function hideRound(){
 const el=$('roundStage');if(el)el.innerHTML=''
}
function announceRound(){
 if(G.done||G.briefing?.length||Scn.lite){hideRound();return}
 if(announcedRound===G.round)return;
 announcedRound=G.round;
 if(FX.on)return;
 $('roundStage').innerHTML=`<section class="roundNotice" onanimationend="if(event.target===this)this.remove()">
 <header>${badgeArt(0)}<b>${G.round}라운드 · 플레이 순서</b><small>두 바퀴</small>${circle('close','순서 안내 닫기','hideRound()')}</header>
 ${orderCards()}</section>`
}
function viewRoundOrder(){
 hideRound();readPopup(G.round+'라운드 · 플레이 순서',`<p>선공부터 아래 순서로 두 바퀴를 진행합니다.</p>${orderCards()}<div class="notice">${G.step<G.ps.length?'첫 번째':'두 번째'} 바퀴 · ${nm(now())} 차례</div>`)
}
function resetMilestones(){
 announcedRound=0;hideRound();
 milestoneCache.clear();recentAwards=[];mapPinned=false;
 const panel=$('awardStage');if(panel)panel.innerHTML=''
}
// Holdings and missions stay tied to this seat. Only the two firsts are shared.
function myHoldings(){
 const v=P(viewer);
 if(!v)return [];
 const {r,best}=stats(v);
 return [
  {title:'최다 지역 보유',caption:'내 지역 '+r+'곳'},
  {title:'같은 색 지역 최다',caption:'같은 색 최대 '+best+'곳'}
 ]
}
function eraArt(e){return e.branch==null?'e'+((e.template??e.id)+8*Number(e.alt)):'branch'+e.branch+'-'+Number(e.alt)}
// ── 그림 이름과 입체 육각판 ──
const placeId=t=>t.id%5*4+Math.floor(t.id/5)%4;
const pairKey=e=>e.branch==null?((e.template??e.id)%8)+'_'+Number(e.alt||(e.template??e.id)>7):(e.branch+8)+'_'+Number(e.alt);
const midKey=e=>G?.scn?.n===7&&e.id===7?'tb_hq':'mid'+pairKey(e),posterKey=e=>'era'+pairKey(e);
const HEXAT=[[138,0],[276,48],[276,144],[138,192],[0,144],[0,48],[138,96]],NAMEAT=[[172,122],[142,204],[100,219],[100,219],[100,219],[58,204]];
const STAND=[[],[50],[31,69],[22,50,78],[17,39,61,83]];
function board(e,o={}){
 const cell=j=>{
  const t=e.tiles[j],[x,y]=HEXAT[j],here=(o.ps||[]).filter(p=>p.x===j&&p.e===e.id&&!p.lost),can=o.can?.(j);
  const marks=!t?'':(t.guard?.includes(56)?'<em>방벽</em>':'')+(t.guard?.includes(57)?'<em>요새</em>':'')+(t.guard?.includes(59)?'<em>보존</em>':'')+(t.block!=null?'<em class="bad">봉쇄</em>':'');
  return `<button type="button" ${o.click?`onclick="cell(${j})"`:'tabindex="-1"'} class="hx ${j===6?'core':''} ${j===1||j===2?'rs':''} ${can?'can':''} ${o.me!=null&&here.some(p=>p.id===o.me)?'here':''}" data-k="${e.id}:${j}" style="left:${x/4.76}%;top:${y/4.46}%;z-index:${y/48+1};--o:${j===6?0:j+1};--owner:${t&&t.owner>=0?pc[t.owner]:'transparent'}" aria-label="${t?place(t)+' · '+(t.owner>=0?'P'+(t.owner+1)+' 영향력 '+t.v:'중립'):eraTitle(e)+' 중앙'}${can?' · 이동 가능':''}${here.length?' · '+here.map(p=>'P'+(p.id+1)).join(', ')+' 위치':''}"><img class="tile" src="${art(t?'reg'+placeId(t):midKey(e))}" alt="" draggable="false">${t&&t.owner>=0?`<img class="own" src="${art('p_flag'+t.owner)}" alt="" draggable="false"><b class="inf">${t.v}</b>`:''}${marks?`<span class="mk">${marks}</span>`:''}${j===6&&e.id===7&&o.legacy?`<img class="gift" src="${art('p_gift')}" alt="보급 토큰" draggable="false">`:''}${here.map((p,n)=>`<img class="hp ${p.id===o.me?'me':''}" src="${art('pawn'+p.id)}" alt="" style="left:${STAND[here.length][n]}%" draggable="false">`).join('')}</button>`
 };
 return `<div class="board ${frozen(e)?'stasis':''}">${[6,0,1,2,3,4,5].filter(j=>j===6||!G?.scn?.tiles||G.scn.tiles.includes(j)).map(cell).join('')}${e.tiles.map((t,j)=>G?.scn?.tiles&&!G.scn.tiles.includes(j)?'':`<span class="nm" style="left:${(HEXAT[j][0]+NAMEAT[j][0])/4.76}%;top:${(HEXAT[j][1]+NAMEAT[j][1])/4.46}%;--f:var(--c${t.id%5})">${place(t)}</span>`).join('')}</div>`
}
const sideName=['권력','경제','발전','정신','환경'];
// 손에 드는 카드 한 장
function playCard(k){
 const d=playCard.map[k]??=D.find(d=>d.key===k);
 return `<span class="pcard t-${({방해:'jam',특수:'spec','즉시 방어':'def','사전 방어':'def',워프:'warp',시간대:'warp','미래 개변':'rev'})[d.type]||'goal'}"><img class="pa" src="${art('c'+k)}" alt="" draggable="false"><i>${d.type}</i><b class="${d.name.replace(/ /g,'').length>6?'long':''}">${d.name}</b><img class="pf" src="${art('u_card')}" alt="" draggable="false"></span>`
}
playCard.map={};
function badgeArt(i,cls=''){return `<img class="badgeArt ${cls}" alt="" src="${fig('medal'+i)}">`}
const fieldMedals=[3,4,5,6,9];
function expertRows(v,detail=false){
 if(!v||v.id!==viewer)return '';
 const bits=fieldMask(v);
 return `<div class="fields33 ${detail?'detailed':''}">${specialties.map((k,i)=>{
  const seen=fieldCount(v,k,bits),ok=seen>=3,names=seq(4).map(n=>`<span class="${hasType(bits,k+5*n)?'hit':''}">${places[k*4+n]}</span>`).join('');
  const inside=`${badgeArt(fieldMedals[i])}<span><b>${fields[k]}</b><small>${detail?(seen+'종 보유'+(ok?(G.done?' · +4점':' · 예상 4점'):'')):seen+' / 3'}</small></span>`;
  return detail?`<div class="spec ${ok?'won':''}">${inside}<div class="areas33">${names}</div></div>`:`<button class="spec ${ok?'won':''}" onclick="showGoals()" title="${fields[k]} 계열 · ${seen}종 보유">${inside}</button>`
 }).join('')}</div>`
}
function firstRows(detail=false){
 return `<div class="firstRows">${[G.first,G.second].map((id,i)=>{
  const winner=P(id),label=winner?'✓ P'+(id+1)+' '+nm(winner)+(viewer===id&&winner.name!=='나'?' (나)':''):'미달성';
  return `<button class="firstRow ${winner?'earned':''}" ${detail?'disabled':'onclick="showGoals()"'}>
   ${badgeArt(1)}<span><b>${firstLabels[i]}</b><small>${label}</small></span><strong>+${bonusValues[i]}점</strong></button>`
 }).join('')}</div>`
}
function raceRows(){
 return `<div class="raceRows">${myHoldings().map(({title,caption})=>
  `<div class="raceRow"><div class="split"><b>${title}</b><strong>+3점</strong></div><small>${caption}</small></div>`
 ).join('')}</div>`
}
function visibleMissions(v){
 return v&&privateIds.includes(v.goal)&&(G.done||v.id===viewer)?[v.goal,...commonCards()]:commonCards()
}
function boardRaces(){
 return `<div class="boardRaces">${myHoldings().map(({title,caption})=>
  `<button class="raceMini" onclick="showGoals()"><span><b>${title}</b><strong>+3점</strong></span><small>${caption}</small></button>`
 ).join('')}</div>`
}
// In-game missions are reference cards. Only the final results show their outcomes.
function missionSummary(v,c){
 const d=D[c];
 return `<button onclick="showGoals()" class="missionLine"><img src="${fig(d.key)}" alt="">
 <span><small>${d.type} · ${c===v?.goal?8:5}점</small><b>${esc(d.name)}</b></span></button>`
}
function boardGoals(){
 const v=P(viewer);
 return `<div class="goalStack"><div class="goalHead"><button class="link" onclick="showGoals()">${badgeArt(7)}미션과 업적</button></div>${firstRows()}${boardRaces()}${expertRows(v)}<div class="missions">${visibleMissions(v).map(c=>missionSummary(v,c)).join('')}</div></div>`
}
function goalsContent(){
 const v=P(viewer);
 return `<div class="goalDetails"><h3>시간 개변 업적 · 전체 공개</h3>${firstRows(true)}
 <h3>최다 보유 업적 · 내 보유 현황</h3>${raceRows()}
 <p class="fine">게임이 끝나면 각 항목의 1위가 3점을 받습니다. 공동 1위는 모두 3점씩 받습니다.</p>
 <h3>계열 업적 · 예상 ${fieldWins(v).length*4} / 20점</h3><p class="fine">게임이 끝날 때 같은 계열의 지역을 세 종류 이상 보유하면 4점을 얻습니다. 같은 이름의 지역은 한 종류로 셉니다.</p>${expertRows(v,true)}
 <h3>이번 게임의 미션 · 최종 결산에서 판정</h3>
 ${visibleMissions(v).map(c=>{
  const d=D[c];
  return `<article class="missionDetail"><img src="${fig(d.key)}" alt=""><div><small>${d.type} · ${c===v?.goal?8:5}점</small><b>${esc(d.name)}</b><p>${esc(d.desc)}</p></div></article>`
 }).join('')}</div>`
}
function showGoals(){readPopup('미션과 업적',`<div id="goalLive">${goalsContent()}</div>`)}
function trackMilestones(){
 const v=P(viewer),el=$('awardStage');
 if(!el)return;
 if(!v){el.innerHTML='';return}
 const rows=[],current=[];
 for(const k of fieldWins(v))current.push(['field-'+k,fields[k]+' 계열 · 예상 +4점',false]);
 for(const [i,id] of [G.first,G.second].entries()){
  if(P(id))current.push(['a'+i,firstLabels[i]+' · P'+(id+1)+' '+P(id).name+' +'+bonusValues[i]+'점',true])
 }
 const slot=viewer,prev=milestoneCache.get(slot)||new Set();
 const next=new Set(current.map(r=>r[0]));
 milestoneCache.set(slot,next);
 for(const row of current)if(!prev.has(row[0]))rows.push(row);
 const stamp=Date.now();
 const lost=[...prev].some(k=>!next.has(k));
 if(!rows.length&&!lost)return;
 recentAwards=recentAwards.filter(r=>r[3]===slot&&r[4]>stamp&&next.has(r[0]));
 for(const row of rows)recentAwards.push([...row,slot,stamp+4000]);
 const visible=recentAwards.slice().sort((a,b)=>Number(b[2])-Number(a[2]));
 el.innerHTML=visible.length?`<div class="awardFlash" onanimationend="if(event.target===this)this.remove()">${badgeArt(7)}<div>${visible.map(r=>'<b>'+esc(r[1])+'</b>').join('')}${visible.some(r=>!r[2])?'<small>게임이 끝날 때까지 계열 조건을 유지하세요.</small>':''}</div></div>`:'';
 if(rows.length&&!FX.busy)SFX.play('award')
}

function closeModal(returnToPlay=true){
 if(modal)SFX.play('close',{v:.8});
 const wasReading=reading;
 reading=false;readCardId=null;stopVoice();syncMusic();modal=false;root.inert=false;
 layer.innerHTML='';document.body.style.overflow='';oldFocus?.focus?.({preventScroll:true});
 if(screen==='play'&&returnToPlay){
  if(wasReading&&pending()&&canAct())decision();
  else schedule()
 }
}
function popup(title,html,wide=false,read=false){
 reading=read;readCardId=null;
 if(narration)stopVoice();
 if(!read)clearTimeout(timer);if(!modal)oldFocus=document.activeElement;SFX.play('open');modal=true;root.inert=true;document.body.style.overflow='hidden';
 layer.innerHTML=`<div class="veil" onclick="if(event.target===this)closeModal()"><section role="dialog" aria-modal="true" aria-label="${esc(title)}" class="dialog ${wide?'wide':''}"><header class="split"><h2>${esc(title)}</h2>${circle('close','닫기','closeModal()')}</header>${read&&screen==='play'?'<button class="readerAction" id="readerAction" hidden onclick="closeModal()"></button>':''}${html}</section></div>`;
 if(read){updateReading();if(aiCanRun())schedule()}
 layer.querySelector('button')?.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal)closeModal();if(e.key==='Tab'&&modal){let items=[...layer.querySelectorAll('button:not(:disabled),input,select,summary,a')];if(e.shiftKey&&document.activeElement===items[0]){items.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){items[0].focus();e.preventDefault()}}});
const crest=`<svg class="crest" viewBox="0 0 120 78" fill="none" stroke="currentColor"><path d="M5 39h22m66 0h22M60 1v10m0 56v10M20 35l-7 4 7 4m80-8 7 4-7 4"/><circle cx="60" cy="39" r="30" stroke-width=".9"/><circle cx="60" cy="39" r="26" stroke-dasharray="1 3"/><path d="M60 1 98 39 60 77 22 39Z" opacity=".75"/><path d="M46 21h28M46 57h28M49 23C49 35 60 35 60 39S49 43 49 55M71 23C71 35 60 35 60 39S71 43 71 55" stroke-width="2"/><path fill="currentColor" d="m54 29 6 6 6-6zm0 23 6-5 6 5z"/><path d="M60 40v5" stroke-dasharray="1 1"/></svg>`;
const mark=`<svg class="wordmark" viewBox="0 0 600 210" role="img" aria-label="TIME PARADOX"><defs><linearGradient id="shine" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff5cb"/><stop offset=".48" stop-color="#f8d38c"/><stop offset="1" stop-color="#bf8434"/></linearGradient></defs><g text-anchor="middle" font-family="Times New Roman,Times,serif"><text x="311" y="93" font-size="123" letter-spacing="22" fill="#fff3d9">TIME</text><text x="303" y="199" font-size="113" textLength="594" lengthAdjust="spacingAndGlyphs" letter-spacing="4" fill="url(#shine)">PARADOX</text></g></svg>`;
function home(){
 if(net){if(G?.done)return leaveRoom();return askLeave()}
 Scn.leave();clearEffects();resetMilestones();screen='home';clearTimeout(timer);closeModal();document.body.className='';viewer=-1;let state=stored();
 const row=(n,f,title,sub,cl='')=>`<button class="mode ${cl}" onclick="${f}"><em>${n}</em><span><b>${title}</b><small>${sub}</small></span><i aria-hidden="true">→</i></button>`;
 root.innerHTML=`<div class="tools home-tools">${Account.door()}<button class="shopDoor" onclick="Shop.open()">${goldTag(Wallet.gold)}<b>내 상점</b></button>${musicButton()}${audioButton()}${circle('full','전체 화면','fullscreen()')}</div>
 <section class="home"><div class="lobby cover">
 <div class="coverHead"><span>ARCHIVE <i>/</i> 22C</span><span>PRINT &amp; PLAY <i>/</i> v3.6</span></div>
 <h1 class="coverTitle" aria-label="TIME PARADOX">TIME<br>PARADOX</h1>
 <p class="coverSub">타임 패러독스 <i>/</i> 시간 개변 기록</p>
 <p class="coverLine">과거는 기록이 아니다. 아직 끝나지 않은 전쟁이다.</p>
 <div class="modes">
 ${state&&!state.done?`<button class="resume" onclick="resume()"><span>이어하기</span><small>AI 대전 · ${state.round}라운드</small><i aria-hidden="true">→</i></button>`:''}
 ${row('01','Scn.pages()','시나리오 모드',Scn.title,'primary')}
 ${row('02','setup()','AI 대전','혼자서 AI 1~3명과 대결')}
 ${row('03','multiMenu()','온라인 멀티플레이','서버 만들기 · 참가하기')}
 ${row('04','movie()','룰 설명 영상','한국어 해설 · 3분 44초')}
 </div><div class="links">${link('clock','게임 스토리','story()')}${link('book','게임 가이드','guide()')}${link('cards','카드 도감','library()')}${link('star','훈장 보관함 '+Honors.count+'/'+honorList.length,'Honors.cabinet()')}</div>
 <div class="coverFoot"><span>2~4인</span><span>8라운드</span><span>차례당 3 AP</span></div></div></section>`;scrollTo(0,0)
}
let seats=[];
function levelText(p){return p.level==='easy'?'쉬움':p.level==='hard'?'어려움':'보통'}
function levelBadge(p){return `<span class="botBadge">${icon('bot',16)}${levelText(p)}</span>`}
function levelControl(p,i,online=false){
 return `<select class="levelPick" aria-label="${esc(p.name)} 난이도" onchange="setDifficulty(${i},this.value,${online})"><option value="easy" ${p.level==='easy'?'selected':''}>쉬움</option><option value="normal" ${p.level!=='hard'&&p.level!=='easy'?'selected':''}>보통</option><option value="hard" ${p.level==='hard'?'selected':''}>어려움</option></select>`
}
function setDifficulty(i,value,online){
 if(!['easy','normal','hard'].includes(value))return;
 if(online){
  if(!net?.host||net.busy){if(net?.data&&!net.data.game)lobby();return}
  return roomCommand({kind:'level',seat:i,level:value})
 }
 if(seats[i]?.ai)seats[i].level=value
}
function readSeats(){
 layer.querySelectorAll('input[data-seat]').forEach(input=>seats[Number(input.dataset.seat)].name=input.value)
}
function setup(n=2,reset=true){
 if(reset){seats=[{ai:false,name:''}]}else readSeats();
 seats=[seats[0],...seq(n-1).map(i=>({ai:true,name:botNames[i],level:seats[i+1]?.level||'normal'}))];
 const saved=stored();
 popup('AI 대전',` <div class="tabs">${[2,3,4].map(i=>tab('AI '+(i-1)+'명','setup('+i+',false)',n===i)).join('')}</div>
 <div class="names">${seats.map((p,i)=>`<div class="row aiSeat">${pid({id:i})}${p.ai?`<b>${esc(p.name)}</b>${levelControl(p,i)}`:`<input data-seat="0" aria-label="내 이름" type="text" value="${esc(p.name)}" maxlength="10" placeholder="나">`}</div>`).join('')}</div>
 <div class="pickHead"><b>내 캐릭터</b><button type="button" class="link" onclick="Shop.open()">옷 갈아입기</button></div>${charPicker()}
 <div class="notice">기본 시대 ${n*2}개 · 8라운드 · 차례당 3 AP · 첫 선공은 무작위${saved&&!saved.done?'<br>새 게임을 시작하면 이전에 저장한 게임을 덮어씁니다.':''}</div>${btn('게임 시작','begin()','primary full stay')}`,true)
}
function begin(){
 readSeats();
 if(seats.length<2||seats.length>4||seats[0].ai)return;
 const names=seats.map((p,i)=>p.name.trim()||'나');
 if(new Set(names).size!==names.length)return toast('서로 다른 이름을 입력해 주세요.');
 fresh(names,true,seats.map(p=>p.ai),seats.map(p=>p.level));G.run=Honors.start();seatLooks([Wallet.look()]);beginBriefing();launch()
}
function resume(){
 G=stored();if(!G)return home();
 if(!G.solo||G.edition!==EDITION)return home();
 // Older saves included permanent awards in the public action log.
 if(!G.done)G.log=G.log.filter(([,line])=>!line.endsWith(' 계열 업적 달성 +4점'));
 if(['hit','bid','lost','taint'].includes(pending()?.kind)){settle();check()}
 launch()
}
function launch(){Doll.cast();clearEffects(G.fx);resetMilestones();screen='play';closeModal(false);scrollTo(0,0);document.body.className='play';viewer=0;focus=actor().lost?7:actor().e;selected=-1;save();SFX.play('start');render()}
function card(c,big=false){
 let d=D[c],color=d.type.includes('방어')?'#81c4ff':d.type==='방해'?'#ff9284':d.type==='특수'?'#7ae4c6':'#e6cb91';
 return `<article class="card ${d.key===156?'splitCard':''} ${big?'big':''}" style="--tag:${color}"><div class="name"><span class="type">${d.type}</span><b>${d.name}</b></div><figure><img alt="${d.name}" src="${fig(d.key)}"></figure><div class="desc">${d.desc}</div><div class="cost">${d.price}</div></article>`
}
function library(i=0){
 let groups=['전체','방해','특수','방어','워프','시간대','미래 개변','개인 미션','공통 미션'],items=D.filter(d=>!i||d.type.includes(groups[i]));
 readPopup('카드 도감',`<div class="tabs">${groups.map((s,j)=>tab(s,'library('+j+')',i===j)).join('')}</div><p>${items.length}장 · 중복 카드 포함</p><div class="library">${items.map(d=>card(d.id)).join('')}</div>`,true)
}
function guide(){
 let rules=[
 [
  "온라인에서 함께 플레이하기",
  "시작 화면에서 ‘온라인 멀티플레이’를 선택하세요. 방장은 서버를 만들고, 다른 참가자는 같은 서버명과 암호를 입력해 입장합니다. 닉네임은 서로 다르게 설정하세요. 게임이 시작되면 각자 자신의 손패를 볼 수 있습니다. 다른 사람의 차례에도 방어 카드를 쓸 기회가 있습니다. 기기끼리 직접 연결한 경우 방장은 게임이 끝날 때까지 탭을 열어 두세요."
 ],
 [
  "승리 조건과 차례",
  "8라운드가 끝났을 때 점수가 가장 높은 사람이 승리합니다. 모두 22세기 중앙에서 시간오염이 0인 상태로 카드 5장을 들고 시작합니다. 첫 라운드의 선공은 무작위로 정합니다. 매 라운드 시작 시 참가자 전원의 순서가 표시됩니다. 화면 상단의 라운드를 누르면 다시 볼 수 있습니다. 3명이나 4명이면 선공은 토큰 15개를 받고, 나머지 사람은 시계 방향으로 앞사람보다 1개씩 더 받습니다. 2명이면 선공은 18개, 후공은 15개를 받습니다. 매 라운드에 선공부터 시계 방향으로 두 바퀴를 돌며, 한 차례에 3 AP를 쓸 수 있습니다. 1라운드 첫 바퀴에는 아무도 워프할 수 없습니다. 2라운드부터는 22세기에 가장 가까운 사람이 선공입니다. 거리가 같으면 미사용 토큰이 적은 사람이, 토큰 수도 같으면 직전 라운드에 먼저 행동한 사람이 선공이 됩니다."
 ],
 [
  "첫 차례에 할 일",
  "중앙에 인접한 지역을 눌러 이동한 뒤 토큰을 투자해 점령하세요. 남은 1 AP로 토큰 3개를 얻어 보세요. 여섯 지역 중 세 곳을 차지하면 그 시대를 지배합니다. 토큰 3개 획득, 카드 2장 뽑기, 정화, 한 칸 이동, 투자, 강화, 워프에는 각각 1 AP가 듭니다. 토큰은 자동으로 지급되지 않습니다. 1~7라운드가 끝날 때마다 카드 2장을 받습니다."
 ],
 [
  "지도와 워프",
  "참가자가 2명이면 시대 4개, 3명이면 6개, 4명이면 8개로 시작합니다. 개변으로 시대가 추가되면 이 수를 넘어설 수 있습니다. AI도 인원에 포함됩니다. 22세기는 반드시 포함합니다. 나머지 시대는 무작위로 골라 시간순으로 배치합니다. 매 라운드에 미공개 시대가 남아 있으면 하나를 공개합니다. 1라운드 첫 바퀴에는 워프할 수 없습니다. 타임워프 한 장으로 바로 옆의 공개 시대로 이동합니다. 자유 좌표를 함께 내면 공개된 다른 시대 어디로든 갈 수 있습니다. 타임워프는 총 20장, 자유 좌표는 총 6장입니다. 자유 좌표만으로는 워프할 수 없습니다. 도착지는 중앙입니다. 과거로는 한 칸에 토큰 1개를 내고, 미래로는 무료로 이동합니다. 미공개 시대는 거리에 포함하고 파괴된 시대는 제외합니다." 
 ],
 [
  "투자와 방어",
  "내 말이 있는 지역에만 직접 투자할 수 있습니다. 상대의 영향력보다 많이 투자해야 지역을 빼앗을 수 있습니다. 방어가 끝난 뒤 양쪽의 영향력이 같으면 기존 소유자가 지역을 지킵니다. 공격에 쓴 토큰은 돌려받지 못합니다. 내 지역에 추가로 투자해 영향력을 높일 수 있습니다. 영향력이 0이 되면 그 지역은 중립이 됩니다. 즉시 방어 카드를 쓸 수 있을 때는 선택 창이 열립니다. ‘긴급 증원’은 방어에 필요한 최소 수량부터 보유 토큰 범위에서 최대 5개까지 투자합니다. 동률을 만들 수 없으면 카드와 토큰을 쓰지 않습니다. 한 번 막은 뒤에도 상대가 다시 투자할 수 있습니다. 각 공격의 결과는 진행 기록에서 확인하세요. 사전 방어 카드는 내 차례에 설치하세요."
 ],
 [
  "시간오염과 미래 개변",
  "워프하면 시간오염이 1 오르고, 시대를 최초로 지배하면 3 오릅니다. 다른 사람이 먼저 지배했던 시대를 차지하거나 잃었던 지배권을 되찾을 때는 오르지 않습니다. 특수 카드의 사용 비용은 시간오염 0 또는 +1입니다. 오염 전이와 시간 가속은 추가 오염이 없습니다. ‘0 AP’라고 적힌 카드는 행동력을 쓰지 않으므로 AP가 남아 있지 않아도 내 차례에 쓸 수 있습니다. 카드를 사용해 시대를 최초로 지배하면 그에 따른 오염은 별도로 오릅니다. 시간오염이 4 이상이면 워프할 수 없고, 7 이상이면 영향력도 행사할 수 없습니다. 정화하면 시간오염이 2만큼 줄어듭니다. 두 사람이 지역을 세 곳씩 차지하면 기존 지배자가 지배권을 유지합니다. 보유 지역이 두 곳 이하가 되면 지배권을 잃습니다. 22세기를 제외한 각 시대의 첫 지배자는 개변 카드 2장 중 1장을 고릅니다. 시대를 복원해도 최초 지배 기록은 남습니다."
 ],
 [
  "개변 카드와 대상 선택",
  "미래 개변 카드는 총 14종이며, 종류별로 한 장씩 있습니다. 개변을 일으킨 시대보다 뒤에 오는 시대가 대상입니다. 두 카드 중 사용하려는 카드의 그림을 누르고, 대상이 필요하면 목록에서 고른 뒤 확정하세요. 확정 전에는 다른 그림을 눌러 바꿀 수 있습니다. 도시 재편은 이미 점령된 곳도 포함해 최대 세 곳을 중립 타일로 바꿉니다. 역사 가속은 시대를 공개한 다음 두 지역을 골라 각각 영향력을 1씩 행사합니다. ‘분열’은 개변을 일으킨 시대와 22세기 사이에 무작위로 시대 2개를 추가합니다. 각 시대에 지역 6개를 배치하고 즉시 공개합니다. 새 시대도 거리와 선공, 지배, 점수 판정에 포함됩니다. 개변 카드는 두 장 모두 버리고 더미가 비면 다시 섞습니다."
 ],
 [
  "강제 추방과 오염 전이",
  "강제 추방은 같은 시대에 있는 상대의 말을 중앙에 있더라도 선택할 수 있습니다. 무작위로 고른 공개된 미래 시대의 중앙으로 보내며 워프 비용은 없습니다. 미래에 공개된 시대가 없으면 사용할 수 없습니다. 오염 전이는 내 시간오염 1~2를 같은 시대에 있는 상대에게 옮깁니다. 사용 비용으로 오염이 오르지 않으며, 내 오염이 0이면 사용할 수 없습니다."
 ],
 [
  "예정된 분기와 역사의 복원",
  "예정된 분기는 미공개 시대를 포함해 지정한 미래 시대를 게임 종료까지 다른 미래 개변으로부터 보호합니다. 평소의 공개, 이동, 투자, 방해는 가능합니다. 역사의 복원은 지난 라운드 같은 순번의 차례 시작 시점으로 해당 시대의 공개 여부, 타일, 소유권, 영향력, 지배와 설치 효과를 되돌립니다. 최초 개변 기록, 손패, 보유 토큰, 오염과 말의 위치는 유지합니다. 시대 자체가 바뀌거나 미공개로 돌아가면 그곳의 말은 시간미아가 됩니다. 첫 라운드와 지난 기록이 없는 시대에는 쓸 수 없습니다."
 ],
 [
  "문명의 대전환",
  "공개된 미래 시대 하나에서 상대 지역을 최대 두 곳까지 고릅니다. 고른 지역은 내 지역이 되고 영향력은 각각 1이 됩니다. 그 지역에 설치된 방어 효과는 사라집니다. 타일과 말은 그대로 둡니다. 이어서 지배권과 후속 개변을 판정합니다."
 ],
 [
  "교체와 영구 파괴",
  "대격변은 22세기와 보호된 시대를 제외한 모든 미래 시대를 기본 시대에서 대체 시대로 또는 그 반대로 바꿉니다. 아직 공개되지 않은 시대는 미공개 상태를 유지합니다. 파괴된 시대는 복원하거나 다시 공개할 수 없습니다. 22세기는 교체하거나 파괴할 수 없지만, 22세기의 지역에는 카드 효과가 적용됩니다. 잊혀진 권력으로 제거할 지역의 영향력이 같으면 무작위로 정합니다."
 ],
 [
  "시간미아",
  "시대가 교체되면 그곳의 영향력이 모두 사라집니다. 그 시대에 말이 있던 사람은 다음 차례를 한 번 쉽니다. 그다음 차례가 시작되면 사라진 시대보다 앞선 시대 중 아직 남아 있는 가장 가까운 시대의 중앙으로 무료로 복귀합니다. 해당하는 시대가 없으면 22세기 중앙으로 돌아갑니다."
 ],
 [
  "점수와 동점 처리",
  "보유한 지역마다 1점, 지배하는 시대마다 4점을 얻습니다. 개인 미션은 8점, 공통 미션은 5점입니다. 게임이 끝날 때 서로 다른 지역을 세 종류 이상 보유한 계열마다 4점을 얻습니다. 게임 전체에서 첫 번째와 두 번째로 시간 개변을 일으키면 각각 3점을 얻습니다. 시간미아가 되어도 점수는 없습니다. 지역을 가장 많이 보유한 사람과 같은 색의 지역을 가장 많이 보유한 사람에게도 각각 3점을 줍니다. 각 항목에서 공동 1위가 나오면 해당하는 사람 모두가 3점씩 받습니다. 총점이 같으면 지배하는 시대가 많은 사람이 이깁니다. 시대 수도 같으면 보유한 지역 수를 비교하고, 지역 수도 같으면 함께 승리합니다."
 ],
 [
  "미션 확인과 업적",
  "게임을 시작할 때 개인 미션 1개와 공통 미션 1개를 확인하세요. 온라인에서는 모두 준비를 마치면 첫 차례가 시작됩니다. 시간 개변 업적은 실제로 개변을 실행한 순서에 따라 첫 번째와 두 번째에 각각 3점을 줍니다. 같은 사람이 두 번 모두 달성할 수 있습니다. 두 장 모두 사용할 수 없어 넘긴 경우는 세지 않습니다. 달성자와 점수는 모든 참가자에게 표시됩니다. 다른 업적의 실시간 현황과 개인 미션은 본인만 확인할 수 있습니다. 개인 미션과 공통 미션은 최종 결산에서만 달성 여부와 점수를 표시합니다. ‘역사의 설계자’는 게임 중 미래를 두 번 이상 개변했는지 최종 결산에서 확인합니다. 다른 사람의 차례에도 내 손패와 가이드를 볼 수 있습니다."
 ],
 [
  "계열 업적 · 각 4점",
  "게임이 끝날 때 권력·환경·발전·경제·정신 중 서로 다른 지역을 세 종류 이상 보유한 계열마다 4점을 얻습니다. 다섯 계열을 모두 달성하면 총 20점입니다. 의회, 요새, 사법시설을 보유하면 권력 계열에서 4점을 얻습니다. 사법시설을 잃고 의회와 요새만 남으면 0점입니다. 여러 시대에 같은 이름의 지역을 보유해도 한 종류로 셉니다. 게임 중에는 현재 보유한 지역을 기준으로 예상 점수를 표시합니다."
 ],
 [
  "AI 난이도와 카드 효과",
  "게임을 시작하기 전에 AI마다 쉬움, 보통, 어려움 중 하나를 선택하세요. 온라인에서는 방장만 난이도를 바꿀 수 있습니다. 상단의 배속 버튼은 AI의 행동을 보여 주는 속도만 바꿉니다. 방해, 방어, 미래 개변 카드를 쓰면 카드의 효과가 표시됩니다. ‘진행 기록’에서 ‘최근 카드 효과’를 열면 설명을 다시 읽을 수 있습니다."
 ],
 [
  "디지털 버전의 적용 기준",
  "설정집의 임시 규칙을 적용합니다. 처음 받는 카드에는 ‘타임워프’와 ‘자유 좌표’가 한 장씩 포함됩니다. 손패는 최대 8장까지 보유할 수 있습니다. 카드가 허용하는 경우 같은 시대의 다른 지역에도 영향을 줄 수 있습니다. 한 번의 공격에 대해 공격받은 플레이어는 각자 즉시 방어 카드를 1장씩 사용할 수 있습니다. ‘연쇄 붕괴’에 ‘역사 보존’을 쓰면 내가 공격받은 모든 지역에서 피해가 절반으로 줄어듭니다. 기본 시대와 대체 시대의 최초 지배 기록은 따로 관리합니다. ‘차례 종료’를 누르면 남은 AP가 사라집니다. 온라인 대기실에서는 방장이 AI를 추가하거나 뺄 수 있습니다. 사람과 AI를 합쳐 최대 4명입니다. AI 대전에서는 가장 최근에 진행한 한 판이 브라우저에 자동 저장됩니다. 온라인 게임은 별도로 관리합니다."
 ],
 [
  "골드, 캐릭터와 내 상점",
  "AI 대전을 끝내면 순위와 AI 난이도에 따라 골드를 받습니다. 2인은 1등, 3인은 2등, 4인은 3등까지 받습니다. AI마다 난이도가 다르면 가장 쉬운 AI가 기준입니다. 훈장을 얻으면 10~30골드를 더 받습니다. 온라인 대전에서는 골드를 주지 않습니다. 시작 화면의 ‘내 상점’에서 의상을 입어 보고 살 수 있습니다. 산 의상은 모든 캐릭터가 입을 수 있습니다. 의상은 겉모습만 바꿉니다. 캐릭터는 비행사로 시작하고, AI 대전에서 조건을 채우면 나머지를 쓸 수 있습니다. 조건은 캐릭터 선택창에 나옵니다. 로그인하면 골드, 의상, 훈장이 아이디에 저장되어 다른 기기에서도 이어집니다."
 ]
];
 readPopup('게임 가이드',`<div class="book">${btn(icon('clock')+' 게임 스토리','story()','full')}${btn(icon('play')+' 룰 설명 영상 · 3분 44초','movie()','primary')}${rules.map(([a,b],i)=>`<details ${i<2?'open':''}><summary>${a}</summary><p>${b}</p></details>`).join('')}<a class="btn" href="book.pdf?v=360" target="_blank" rel="noopener" download="TIME_PARADOX.pdf">${icon('book')} 개정 설정집 PDF · 50쪽</a></div>`)
}
const phases={seed:'역사 가속 · 두 지역 선택',change:'미래 개변',discard:'손패 정리',pick:'평행세계의 지식',search:'금지된 역사',hit:'방해 대응',bid:'탈취 방어',lost:'시간미아 대응',taint:'시간오염 대응'};
function aiCanRun(){
 return !net&&!FX.busy&&(!modal||reading)&&screen==='play'&&!G.briefing?.length&&!G.done&&actor().ai&&!Scn.busy
}
function schedule(){
 clearTimeout(timer);
 if(aiCanRun())timer=setTimeout(()=>{if(aiCanRun())commit(Scn.bot()||bot())},fast?180:900)
}
function commit(a){
 if(G.done||G.briefing?.length)return;
 if(!a)return;
 if(net){if(net.busy)return;roomCommand({kind:'play',action:a});return}
 if(pending()&&!actor().ai&&!checkedAction(a)){toast('현재 선택할 수 없는 행동입니다. 다시 선택해 주세요.');decision();return}
 if(!actor().ai&&!Scn.ok(a)){toast('지금은 위에 적힌 일을 먼저 해 보세요.');return}
 clearTimeout(timer);let old=G.serial,from=now().e,was=actor().id,keep=reading&&modal&&actor().ai;
 if(!keep){modal=reading=false;root.inert=false;layer.innerHTML='';document.body.style.overflow=''}
 const medals=Honors.before(a);Scn.act(a)||act(a);medals?.();Wallet.watch();Wallet.settle();Honors.pay();Wallet.reveal();save();
 viewer=0;
 if(!E(focus)?.tiles.length||(!mapPinned||!actor().ai)&&(old!==G.serial||from!==now().e||pending()||actor().id!==was)){
  focus=actor().lost?7:actor().e;mapPinned=false
 }
 if(G.done&&keep)closeModal(false);
 selected=-1;render();
 if(!keep&&(viewer===-1||G.done||old!==G.serial&&!actor().ai))scrollTo(0,0)
}
function positionEras(oldOffset=null){
 const nav=$('eraStrip');
 if(!nav||!nav.clientWidth||nav.scrollWidth<=nav.clientWidth)return;
 const el=nav.querySelector('.current');
 if(!el)return;
 if(oldOffset!=null){nav.scrollLeft=oldOffset;return}
 const offset=el.getBoundingClientRect().left-nav.getBoundingClientRect().left;
 nav.scrollLeft+=offset+(el.offsetWidth-nav.clientWidth)/2
}
function fitAfterRotation(){
 if(screen!=='play'||G?.briefing?.length||G?.done)return;
 requestAnimationFrame(()=>{
  if(screen!=='play')return;
  if(!modal)scrollTo(0,0);
  positionEras();
  const hand=$('hand');if(hand){hand.scrollTop=0;hand.scrollLeft=0}
 })
}
const screenAxis=window.matchMedia?.('(orientation: landscape)');
if(screenAxis?.addEventListener)screenAxis.addEventListener('change',fitAfterRotation);
else screenAxis?.addListener?.(fitAfterRotation);
function render(){
 clearTimeout(timer);
 if(G.briefing?.length){renderBriefing();updateReading();return}
 announceRound();showEffects();FX.watch();Honors.show();
 if(G.done){$('awardStage').innerHTML='';FX.after(()=>{if(G?.done&&screen==='play')G.scn?Scn.over():results()});return}

 trackMilestones();updateReading();
 if(!E(focus)?.tiles.length)focus=7;
 if(['seed','bid'].includes(pending()?.kind)&&pending().who===viewer&&!modal)focus=pending().e;
 showBlockedBid();

 let p=now(),v=P(viewer),e=E(focus),forced=pending(),auto=actor().ai||!canAct(),actions=auto?[]:uMoves(),active=!auto&&!forced,sub=G.step<G.ps.length?1:2;
 let tip=onlinePaused()?'연결 복구 대기 중':auto?nm(actor())+' · 행동 중…':forced?phases[forced.kind]:p.lost?'시간미아 · 한 차례 휴식':!G.ap?'행동을 마쳤습니다. 차례를 종료하세요.':focus!==p.e?'다른 시대를 살펴보는 중입니다.':frozen(e)?'역사의 정체 · 이 시대에서는 투자하거나 강화할 수 없습니다.':p.dirt>=7?'오염 7 이상 · 먼저 정화하세요.':p.x===6?'테두리가 빛나는 지역을 눌러 이동하세요.':'현재 지역에 투자하거나 인접한 칸으로 이동하세요.';
 if(Scn.lite&&focus===p.e)tip='';
 let b=actions.find(a=>a.type==='bid');
 let prevTimes=$("eraStrip"), oldEra=prevTimes?.dataset?.focus, oldOffset=prevTimes?.scrollLeft||0;
 let previous=$('hand')?.scrollLeft||0,previousTop=$('hand')?.scrollTop||0;
 let action=(typ,i,s,extra='')=>`<button class="action a-${typ}" onclick="basic('${typ}')" ${!active||!actions.some(a=>a.type===typ)?'disabled':''}>${icon(i,19)}${s}<small>${extra}</small></button>`;
 root.innerHTML=`<div class="game${net||Scn.n?' online':''}${Scn.lite?' scn s'+Scn.n:Scn.n?' duel':''}">
 ${Scn.n?Scn.bar():''}
 ${net?`<button class="netbar" onclick="onlineInfo()"><span>${esc(net.title)} · P${viewer+1} ${nm(P(viewer))}</span><b>${onlinePaused()?'재접속 대기 · '+net.data.players.filter(p=>!p.online).map(p=>esc(p.name)).join(', '):actor().id===viewer?(forced?phases[forced.kind]:'내 차례'):nm(actor())+(forced?' · 선택 중':' · 차례 진행 중')}</b></button>`:''}
 <header class="bar split"><div class="brand row">${crest}<span>TIME PARADOX</span></div><div class="round row" role="button" tabindex="0" aria-label="이번 라운드 순서 보기" onclick="viewRoundOrder()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();viewRoundOrder()}">${badgeArt(0,"roundmark")}<b>${G.round} / ${lastRound()}라운드</b><span>${sub===1?'첫':'두 번째'} 바퀴</span></div>
 <div class="tools">${!net&&G.ps.some(p=>p.ai)?`<button class="speed" title="AI 행동 재생 속도" aria-label="AI 행동 재생 속도 ${fast?5:1}배" onclick="fast=!fast;render()">AI ×${fast?5:1}</button>`:''}<span class="phoneOnly">${circle('star','미션과 업적','showGoals()')}${circle('people','현황','statusView()')}</span>${circle('history','진행 기록','historyView()')}${circle('book','가이드','guide()')}${circle('menu','메뉴','menuView()')}</div></header>
 <nav id="eraStrip" data-focus="${focus}" class="timeline ${timeline().length>8?`extended`:``}" aria-label="과거부터 미래까지 시간순으로 정렬된 시대" style="--eras:${timeline().length};--short:${Math.min(4,timeline().length)}">${timeline().map(z=>`<button class="${z.id===focus?'current':''} ${frozen(z)?'frozen':''} ${z.tiles.length?'':'hid'}" onclick="look(${z.id})" ${z.tiles.length?'':'disabled'}><img class="tart" src="${art(posterKey(z))}" alt="" draggable="false">${z.king>=0?`<img class="tking" src="${art('p_flag'+z.king)}" alt="">`:''}<small>${z.protected?'보호 · ':''}${!z.tiles.length?'미공개':frozen(z)?'정체':z.king>=0?'P'+(z.king+1)+' 지배':z.seen.includes(z.alt)?'개변 완료':z.id===7?'현재':'공개'}</small><b>${ename(z.id)}</b><div class="pips">${peopleAt(z.id).map(o=>`<img src="${art('pawn'+o.id)}" alt="P${o.id+1}" draggable="false">`).join('')}</div></button>`).join('')}</nav>
 <div class="table">${Scn.lite?Scn.log():''}
 <aside class="players panel"><div class="split"><h3>플레이어</h3>${link('target','현황','statusView()')}</div>
 <div class="roster">${seq(G.ps.length).map(i=>P((i+G.lead)%G.ps.length)).map(o=>`<button style="--pc:${pc[o.id]}" onclick="playerView(${o.id})" class="player ${p===o?'active':''}"><img class="face" src="${art('pawn'+o.id)}" alt="" draggable="false"><div class="row">${pid(o)}<b>${nm(o)}</b><small>${o.lost?'미아':ename(o.e)}</small></div><div class="metrics"><span title="미사용 토큰">${icon('coin',16)} ${o.money}</span><span class="${o.dirt>=4?'warn':''}" title="시간오염">${icon('drop',16)} ${o.dirt}</span><span title="손패">${icon('cards',16)} ${o.hand.length}</span><span>지역 ${owned(o).length}</span></div></button>`).join('')}</div>
 ${G.ps.length===2?'<button class="miniLog" onclick="historyView()">'+G.log.filter(([r,s])=>!s.includes(' 차례 · ')).slice(0,3).map(([r,s])=>'<div>'+esc(s)+'</div>').join('')+'</button>':''}${boardGoals()}</aside>
 <section class="map"><div class="split maplabel"><b>${ename(focus)}${e.protected?' · 개변 보호':''} ${e.king>=0?'· '+(P(e.king).name==='나'?'내가 지배 중':nm(P(e.king))+' 지배 중'):''}</b><small>${frozen(e)?'정체 · '+Math.min(lastRound(),e.until)+'R 종료까지':focus===7?'소멸 불가'+(G.legacy?' · 보급 '+G.legacy:''):e.seen.includes(e.alt)?'개변 완료':'최초 지배 시 개변'}</small></div>
 <img class="mapsky" src="${art(posterKey(e))}" alt="" draggable="false"><div class="hexgrid">${board(e,{ps:G.ps,me:p.id,legacy:G.legacy,click:1,can:j=>active&&p.e===focus&&actions.some(a=>a.type==='move'&&a.x===j)})}</div><div class="hint">${focus!==p.e&&!p.lost?btn(auto?'현재 차례의 위치 보기':'내 위치 보기','look('+p.e+')'):tip}</div>
 </section>
 <aside class="controls panel" id="actionPanel">
 <div class="split"><div class="row">${pawn(p)}${pid(p)}<h3>${nm(p)}</h3></div><b class="ap">${G.ap} AP</b></div>
 <div class="balance row"><span>${icon('coin',17)} 토큰 ${p.money}</span><span class="${p.dirt>=4?'warn':''}">${icon('drop',17)} 오염 ${p.dirt}</span></div>
 <small class="condition">${p.lost?'시간미아':frozen(E(p.e))?'역사의 정체 · 투자 금지':p.dirt>=7?'워프 · 영향력 금지':p.dirt>=4?'워프 금지':'정상'}${p.lock.length?' · '+p.lock.map(k=>D[k].name).join(' '):''}</small>
 <div class="actions">${action('bid','pin',p.x===6?'지역 투자':tile(p.e,p.x)?.owner===p.id?'지역 강화':'지역 투자',b?b.min+'개부터':'현재 칸')}${action('warp','warp','타임워프',firstLap()?'2바퀴부터':'중앙 도착')}${action('money','coin','토큰 획득','+3')}${action('draw','cards','카드 뽑기','+2')}${action('clean','drop','오염 정화','−2')}${action('move','pin','한 칸 이동','인접 칸')}</div>
 <small class="apnote">기본 행동당 1 AP</small>
 ${auto?'<div class="thinking">'+(onlinePaused()?'재접속 대기 중':nm(actor())+' · 행동 중…')+'</div>':forced?btn(phases[forced.kind]+' 선택','decision()','primary full'):btn(p.lost?'휴식 마치기':'차례 종료','passTurn()','primary full endTurn',!Scn.ok({type:'end'}))}
 <button class="latest" onclick="historyView()">${icon('history',16)} <span>${esc(G.log[0][1].includes(" 차례 · ")&&G.log[1]?G.log[1][1]:G.log[0][1])}</span></button>
 </aside></div>
 <section class="rack panel"><div class="split"><h3>내 손패 <small>${v.hand.length} / 8</small></h3><small>덱 ${G.deck.length}장 · 버린 카드 ${G.dis.length}장</small>${link('cards','도감','library()')}</div>
 <div class="hold" style="--n:${v.hand.length}"><img class="palm" src="${art('hand'+v.id+'b')}" alt="" draggable="false"><div class="hand" id="hand">${v.hand.map((c,n,h)=>{const m=(h.length-1)/2;return `<button class="handcard slot ${active&&uPlays(c).length?'ready':''}" style="--o:${m?((n-m)/m).toFixed(3):0};z-index:${n+1}" data-card="${c}" onclick="handView(${c})" aria-label="${esc(D[c].name)} · ${D[c].type}">${playCard(key(c))}</button>`}).join('')||'<p class="muted">‘카드 뽑기’를 눌러 손패를 채우세요.</p>'}</div><img class="thumb" src="${art('hand'+v.id+'f')}" alt="" draggable="false"></div></section>
 <nav class="phoneDock" aria-label="게임 바로가기">
 <button onclick="scrollTo(0,0)">${icon('warp')}지도</button>
 <button class="jumpActions" onclick="$('actionPanel').scrollIntoView({block:'center'})">행동</button>
 <button onclick="document.querySelector('.rack').scrollIntoView({block:'center'})">${icon('cards')}손패 ${v.hand.length}</button>
 <button onclick="showGoals()">${badgeArt(7)}미션·업적</button>
 <button onclick="statusView()">${icon('people')}현황</button>
 </nav></div>`;
 if(v){$('hand').scrollLeft=previous;$('hand').scrollTop=previousTop}
 if(cardTip.card!=null){const el=document.querySelector(`.handcard[data-card="${cardTip.card}"]`);el&&v.hand.includes(cardTip.card)&&!modal?cardTip.show(el,cardTip.pin):cardTip.hide()}
 positionEras(oldEra===String(focus)?oldOffset:null);
 Scn.mark();
 FX.after(()=>{if(screen!=='play'||!G||G.done||G.briefing?.length)return;if(Scn.tick())return;const f=pending();if(f&&canAct()&&!actor().ai&&!modal)decision();schedule()})
}
function menuView(){if(net)return onlineInfo();popup('게임 메뉴',`<div class="split"><small>${Scn.lite?'나가면 이 장은 처음부터 다시 합니다':storageOK?'이 기기에 자동 저장 중':'자동 저장 불가'}</small><div class="row">${audioButton()}${circle('full','전체 화면','fullscreen()')}</div></div>${btn(G.briefing?.length?'미션 확인으로 돌아가기':'계속 플레이','closeModal()','primary full')}${btn('연출 · '+FX.LEVELS[FX.level],'FX.next();menuView()','full')}${btn('룰 설명 영상','movie()','full')}${btn('게임 가이드','guide()','full')}${btn('카드 도감','library()','full')}${btn('훈장 보관함','Honors.cabinet()','full')}${btn('시작 화면으로','home()','full')}`)}
function historyView(){
 const recent=(G.events||[]).slice().reverse();
 const cards=recent.length?`<details class="recentFx"><summary>최근 카드 효과 · ${recent.length}장</summary>${recent.map(ev=>{
  const d=D[ev.card];
  return `<article><img src="${fig(d.key)}" alt=""><div><small>${nm(P(ev.by))}${ev.detail?' · '+esc(ev.detail):''}</small><b>${esc(d.name)}</b><p>${esc(d.desc)}</p>${outcomeText(ev)}</div></article>`
 }).join('')}</details>`:'';
 readPopup('진행 기록',cards+G.log.map(([r,s])=>`<div class="logrow"><small>${r}R</small>${esc(s)}</div>`).join(''))}
function playerView(i){
 const p=P(i);
 readPopup(p.name+(p.ai?" · "+levelText(p):""),`<div id="profileLive" data-seat="${i}">${profileContent(i)}</div>`)
}
function profileContent(i){
 const p=P(i),mine=i===viewer;
 const s=mine?stats(p):null;
 const ownDetails=mine?`<h3>내 계열 업적 · 예상 ${s.expert.length*4}점</h3>${expertRows(p,true)}
  <p>${fields.map((v,j)=>v+' '+s.col[j]).join(' / ')}</p>`:'';
 return `${personal(p)}
 <div class="row">${pid(p)} ${p.lost?'시간미아':ename(p.e)+' · '+loc(p.e,p.x)}</div>
 <p>토큰 ${p.money} · 시간오염 ${p.dirt} · 손패 ${p.hand.length}장</p>
 <div class="notice">지역 ${owned(p).length}곳 · 지배 시대 ${domains(p).length}개${mine?' · 같은 색 최대 '+s.best+'곳':''}</div>
 ${ownDetails}
 <p>${p.shield?'시간 보호막 적용 중':''} ${p.next.length?'다음 차례 · '+p.next.map(k=>D[k].name).join(', '):''}</p>
 ${timeline().filter(e=>list(p,e.id).length).map(e=>btn(ename(e.id)+' · '+list(p,e.id).length+'곳'+(e.king===i?' · 시대 지배 중':''),'closeModal();look('+e.id+')','full')).join('')}`
}
function statusView(){readPopup('시간선 현황',`<div id="statusLive" data-live="status">${statusContent()}</div>`)}
function statusContent(){
 return `<div class="goalDetails"><h3>시간 개변 업적 · 전체 공개</h3>${firstRows(true)}<h3>내 보유 현황</h3><div class="myRaceStatus">${raceRows()}</div></div>
 <h3>플레이어 현황</h3>${G.ps.map(p=>`<button class="selectable" onclick="playerView(${p.id})">${pid(p)} ${nm(p)}<small>지역 ${owned(p).length}곳 · 지배 시대 ${domains(p).length}개${p.id===viewer?' · 내 계열 업적 예상 '+fieldWins(p).length*4+'점':''}</small></button>`).join('')}
 <h3>시대별 지역 수</h3>${timeline().filter(e=>e.tiles.length).map(e=>btn(ename(e.id)+' · '+G.ps.map(p=>'P'+(p.id+1)+' '+list(p,e.id).length).join(' / '),'closeModal();look('+e.id+')','full')).join('')}`
}
function look(i){if(!E(i)?.tiles.length)return;mapPinned=!canAct();focus=i;render()}
function passTurn(){if(!canAct())return;if(G.ap)popup('차례 종료',`<p>지금 차례를 마치면 남은 ${G.ap} AP가 사라집니다. 차례를 마칠까요?</p>${btn('차례 종료', "commit({type:'end'})",'primary full')}`);else commit({type:'end'})}
function cell(x){
 if(G.scn?.tiles&&x<6&&!G.scn.tiles.includes(x))return;
 let e=E(focus),t=e.tiles[x],p=now(),same=p.e===focus&&!p.lost&&!pending()&&!p.ai&&canAct();
 let a=same?uMoves().find(o=>o.x===x):null;
 let info=(t?fields[t.id%5]+' · '+(t.owner<0?'중립':nm(P(t.owner))+' · 영향력 '+t.v)+(t.block!=null?' · 공간 봉쇄':'')+' '+t.guard.map(k=>D[k].name).join(' '):'시간대 중앙 · 투자 불가');
 let html=`<div class="center"><img class="tileart" src="${fig(t?'t'+(t.id%60):eraArt(e))}"><p>${info}</p></div>`;
 if(a){options=[a];html+=btn(a.type==='move'?'여기로 이동 · 1 AP':t.owner===p.id?'강화하기':'투자하기','selectAction(0)','primary full')}
 else if(canAct()&&focus!==p.e&&now()===actor()&&!now().ai&&!pending()){let w=uMoves().filter(a=>a.type==='warp'&&a.to===focus);html+=w.length?optionList(w):firstLap()?'<p>1라운드 첫 바퀴에는 워프할 수 없습니다. 두 번째 바퀴부터 가능합니다.</p>':'<p>이 시대로 워프할 수 없습니다. 필요한 카드와 토큰, 시간오염, 남은 AP를 확인하세요.</p>'}
 else html+='<small>'+(G.ap?(p.x===x?(p.id===viewer?'내 말이 있는 칸입니다. 보유 토큰과 시간오염, 방어 상태를 확인하세요.':(p.name==='나'?'내':nm(p)+'의')+' 말이 있는 칸입니다.'):'현재 위치와 맞닿은 타일로만 이동할 수 있습니다.'):'남은 AP가 없습니다.')+'</small>';
 ;(canAct()?popup:readPopup)(ename(focus)+' · '+loc(focus,x),html)
}
function basic(type){
 if(!canAct()||pending())return;
 let a=uMoves().filter(z=>z.type===type);
 if(['money','draw','clean'].includes(type))commit(a[0]);
 else if(type==='bid'){options=a;selectAction(0)}
 else popup(type==='move'?'인접 타일 선택':'워프 목적지',`<p>${type==='move'?'이동 비용 1 AP':'1 AP · 오염 +1 · 인접한 시대로 갈 때는 타임워프 한 장이면 됩니다. 더 먼 시대로 가려면 자유 좌표도 필요합니다.'}</p>`+optionList(a))
}
function reason(c){
 let p=now(),k=key(c);
 if(k===47)return '상대가 내 지역을 빼앗으려 할 때 사용합니다. 동률까지 필요한 토큰이 5개를 넘거나 보유량이 부족하면 카드를 쓰지 않습니다. 시간오염이 7 이상이거나 역사의 정체가 적용 중이면 증원할 수 없습니다.';
 if(k===18&&!p.dirt)return '옮길 시간오염이 없습니다. 내 시간오염이 1 이상이어야 합니다.';
 if(k===11&&!exileOptions(p).length)return '현재 시대보다 뒤에 공개된 시대가 없습니다.';
 if(k>=45&&k<=55)return '즉시 방어 카드입니다. 이 카드로 방어할 수 있을 때 선택 창이 열립니다.';
 if(!canAct()||p.ai||pending())return '내 차례에 사용할 수 있습니다.';
 if((k>=68||k>=28&&k<=31)&&firstLap())return '1라운드 첫 바퀴에는 워프할 수 없습니다. 두 번째 바퀴부터 가능합니다.';
 if(!G.ap&&!costFree(c))return '남은 AP가 없습니다.';
 if((k>=68||k>=28&&k<=30)&&p.dirt>=4)return '워프하려면 시간오염을 3 이하로 낮추세요.';
 if((k>=68||k===31)&&has(p,68)==null)return '타임워프 카드가 필요합니다.';
 if((k===25||k===44)&&!G.deck.length&&!G.dis.length)return '일반 덱과 버린 카드 더미에 카드가 없습니다.';
 if(k===28)return '인접한 과거 시대가 아직 공개되지 않았거나 없습니다.';
 if(k>=68||k===31)return '인접한 공개 시대가 없으면 자유 좌표도 필요합니다. 이동 비용과 봉쇄 상태를 확인하세요.';
 if(frozen(E(p.e))&&[27,32,33,34,35,36,37,38].includes(k))return '역사의 정체가 적용되어 투자하거나 강화할 수 없습니다.';
 if(p.dirt>=7&&[27,32,33,34,35,36,37,38].includes(k))return '오염을 6 이하로 낮춰야 영향력을 행사할 수 있습니다.';
 return '현재 시대에 유효한 대상이 없거나 사용 조건을 충족하지 못했습니다.'
}
function handView(c){
 let a=canAct()&&now()===P(viewer)&&!pending()?uPlays(c):[];
 if(!canAct()||pending()||now()!==P(viewer)){
  if(!P(viewer)?.hand.includes(c))return;
  readPopup('손패 확인',card(c,true)+'<div class="notice" id="readCardState"></div>');
  readCardId=c;updateReading();return
 }
 popup('손패 확인',card(c,true)+(a.length?'<h3>'+([68,110,28,29,30,31].includes(key(c))?'목적지 선택':'카드 사용')+'</h3>'+optionList(a):'<div class="notice">'+reason(c)+'</div>'))
}

let picker={};
function optionList(a,detail=false){
 options=a;picker={detail,vals:[]};
 if(!a.length)return '<p>지금 선택할 수 있는 대상이 없습니다.</p>';
 return '<div class="chooser" id="picker">'+pickerText()+'</div>'
}
function chooseChange(k){
 if(pending()?.kind!=='change'||!canAct()||!options.some(a=>key(a.card)===k))return;
 updatePick(0,String(k))
}
function changeTiles(records){
 const choice=picker.vals[0],t=pending();
 return `<div class="changeTiles" role="group" aria-label="미래 개변 카드 선택">${t.cards.map(c=>{
  const d=D[c],enabled=records.some(r=>r.a.card===c),selected=enabled&&choice===String(d.key);
  const note=!enabled?(d.key===124&&G.round===1?'첫 라운드에는 복원 불가':'선택 가능한 대상 없음'):selected?'✓ 선택됨':'그림을 눌러 선택';
  return `<button type="button" class="changeTile" data-change="${d.key}" aria-pressed="${selected}" aria-label="${esc(d.name)} · ${note}" onclick="chooseChange(${d.key})" ${enabled?'':'disabled'}>
   <span class="changeTitle">${esc(d.name)}</span><img src="${fig(d.key)}" alt="${esc(d.name)}">
   <span class="changeRule">${esc(d.desc)}</span><span class="changeState">${note}</span></button>`
 }).join('')}</div>`
}
function updatePick(level,value){
 picker.vals=picker.vals.slice(0,level);picker.vals[level]=value;
 $('picker').innerHTML=pickerText();
 const changing=pending()?.kind==='change';
 const next=$('picker').querySelector('select:enabled:not([data-filled]),button.primary:enabled');
 next?.focus({preventScroll:true});
 if(changing&&next)next.scrollIntoView?.({block:'nearest'})
}
function pickerText(){
 let records=options.map((a,i)=>({a,i})),out='',level=0;
 const stage=pending()?.kind;
 function menu(title,entries,hint='선택하세요',optional=false){
  const n=level++,value=picker.vals[n]??(!optional&&entries.length===1?String(entries[0][0]):'');
  out+=`<label class="pickLabel" for="pick${n}">${title}</label><div class="pickerSelect"><select id="pick${n}" onchange="updatePick(${n},this.value)" ${value!==''?'data-filled':''}>${entries.length===1&&!optional?'':`<option value="">${hint}</option>`}${entries.map(([v,text])=>`<option value="${v}" ${String(v)===value?'selected':''}>${esc(text)}</option>`).join('')}</select></div>`;
  return value
 }
 const submit=i=>{
  const a=options[i],d=D[a?.card];
  let title=a?.pass?a.label:wantsAmount(a)?'수량 선택':stage==='discard'?'선택한 카드 버리기':stage==='seed'?'두 지역 점령':stage==='search'||stage==='pick'?'선택한 카드 가져오기':stage==='change'?'개변 확정':a?.type==='warp'?'워프 확정':a?.type==='move'?'이동 확정':'효과 사용';
  if(a&&picker.detail&&d&&stage!=='change')out+=`<div class="choicePreview"><img alt="" src="${fig(d.key)}"><div><b>${d.name}</b><p>${d.desc}</p><small>${d.price}</small></div></div>`;
  if(a&&stage==='bid'&&d){
   const t=pending(),{base,need}=defenseInfo(t,actor());
   const info=d.key===47?'토큰 '+need+'개부터 방어할 수 있습니다.':d.key===48?'방어 후 영향력 '+(base+5)+' · 토큰 소모 없음':'지역을 넘기고 토큰 '+Math.floor(base/2)+'개를 돌려받습니다.';
   out+='<div class="choiceSummary">'+info+'</div>'
  }
  if(a&&!a.pass&&stage==='change')out+=`<div class="choiceSummary">${d.name} · ${esc(a.label)}</div>`;
  if(a?.type==='warp')out+=`<div class="choiceSummary">${esc(a.label)} · 1 AP</div>`;
  return out+btn(i==null?'선택을 완료하세요':title,i==null?'':'selectAction('+i+')','primary full',i==null)
 };
 if(stage==='change'){
  out+=changeTiles(records);
  if(records[0]?.a.pass)return submit(records[0].i);
  const selected=picker.vals[0];level=1;
  if(!selected)return out+'<p class="pickHint">사용할 카드의 그림을 눌러 주세요.</p>';
  records=records.filter(({a})=>String(key(a.card))===selected);
  if(!records.length)return out;
 }else if(picker.detail&&stage!=='seed'){
  const cards=new Map();
  for(const {a} of records){const d=D[a.card],key=d?.key??-1;if(!cards.has(key))cards.set(key,d?d.name:a.label)}
  const pick=menu(stage==='discard'?'버릴 카드':stage==='pick'||stage==='search'?'가져올 카드':'대응 방법',[...cards],'카드를 선택하세요');
  if(!pick)return submit(null);
  records=records.filter(({a})=>(D[a.card]?.key??-1)===Number(pick));
  if(records[0].a.pass)return submit(records[0].i);
  return submit(records[0].i)
 }
 const k=key(records[0].a.card);
 if(stage==='change'&&[128,144].includes(k)){
  const ids=[...new Set(records.map(({a})=>a.e))];
  const dest=menu('미래 시대',ids.map(id=>[id,ename(id)]),'시대를 선택하세요');
  if(!dest)return submit(null);
  records=records.filter(({a})=>a.e===+dest)
 }
 if(stage==='seed'||k===128||k===144||k===3){
  const e=stage==='seed'?pending().e:k===128||k===144?records[0].a.e:now().e,selected=[];
  const xs=[...new Set(records.flatMap(({a})=>a.xs))].sort((a,b)=>a-b);
  for(let j=0;j<Math.min(xs.length,stage==='seed'||k===144?2:3);j++){
   const optional=j>0&&stage!=='seed',label=['첫 번째','두 번째','세 번째'][j]+' 지역'+(optional?' · 선택 사항':'');
   const v=menu(label,xs.filter(x=>!selected.includes(x)).map(x=>{
    const t=tile(e,x);
    return [x,loc(e,x)+' · '+fields[t.id%5]+' · '+(t.owner<0?'중립':P(t.owner).name+' '+t.v)]
   }),optional?'추가하지 않음':'지역을 선택하세요',optional);
   if(!v)break;
   selected.push(Number(v))
  }
  const sorted=selected.sort((a,b)=>a-b).join(',');
  return submit(records.find(({a})=>a.xs.join(',')===sorted)?.i)
 }
 if(stage==='change'&&[149,150,156].includes(k))return submit(records[0].i);
 const target=menu(stage==='change'?'미래 시대':records[0].a.type==='warp'?'워프 목적지':records[0].a.type==='move'?'이동할 칸':'효과 대상',records.map(({a,i})=>[i,a.label]),'대상을 선택하세요');
 return submit(target===''?null:Number(target))
}

function wantsAmount(a){
 return a?.max!=null&&(a.max>1||a.type==='bid'||pending()?.kind==='bid'&&key(a.card)===47)
}
function defensePrompt(t){
 const p=P(t.who),{base,need,blockedBy,canAdd}=defenseInfo(t,p);
 const unavailable=blockedBy||(!canAdd&&has(p,47)!=null?'긴급 증원에 쓸 토큰이 부족합니다.':'');
 return `<b>${ename(t.e)} · ${loc(t.e,t.x)}</b><br>${nm(P(t.by))}의 공격 ${t.v} · 내 영향력 ${base}<br>방어에 필요한 영향력 +${need} · 보유 토큰 ${p.money}개${unavailable?'<br>'+esc(unavailable):''}`
}
function hitPrompt(t){
 const loss=t.loss?(t.hits||[t]).map(h=>loc(t.e,h.x)+' −'+h.loss).join('<br>'):'';
 return nm(P(t.by))+' · '+D[t.k].name+'<br>'+D[t.k].desc+(loss?'<br>'+loss:'')
}
function reinforcementText(a,n){
 const t=pending(),p=actor(),base=tile(t.e,t.x).v;
 if(!Number.isSafeInteger(n)||n<a.min||n>a.max)return '증원 토큰을 '+a.min+'~'+a.max+'개 사이로 선택하세요.';
 return '내 영향력 '+base+' + '+n+' = '+(base+n)+' · 상대 '+t.v+'<br><strong>'+(base+n===t.v?'동률로 ':'')+'방어 성공 예상</strong> · 남는 토큰 '+(p.money-n)+'개'
}
function previewAmount(i){
 const box=$('reinforcePreview'),a=options[i];
 if(box&&pending()?.kind==='bid'&&key(a?.card)===47)box.innerHTML=reinforcementText(a,Number($('amount').value))
}
function selectAction(i){
 let a=options[i];if(!a)return;
 if(wantsAmount(a)){
 const k=key(a.card),t=tile(now().e,a.x);
 if(k===47&&pending()?.kind==='bid'){
  popup('긴급 증원',`<div class="notice">${defensePrompt(pending())}</div>
  <label class="pickLabel" for="amount">추가로 투자할 토큰 · ${a.min===a.max?a.min:a.min+'~'+a.max}개</label>
  <div class="number">${btn('−','adjust(-1)')}<input id="amount" data-index="${i}" type="number" inputmode="numeric" step="1" value="${a.n}" min="${a.min}" max="${a.max}" oninput="previewAmount(${i})">${btn('+','adjust(1)')}${btn('최대','adjust(Infinity)')}</div>
  <div class="notice reinforcePreview" id="reinforcePreview" aria-live="polite">${reinforcementText(a,a.n)}</div>
  ${btn('증원 확정','confirmN('+i+')','primary full')}${btn('다른 대응 선택','decision()','full')}`);
  return
 }
 popup(a.type==='bid'?'영향력 투자':D[a.card].name,`<p>${esc(a.label)}<br>선택 범위 ${a.min}~${a.max}개</p><div class="number">${btn('−','adjust(-1)')}<input id="amount" aria-label="토큰 수" type="number" inputmode="numeric" value="${a.n}" min="${a.min}" max="${a.max}">${btn('+','adjust(1)')}${btn('최대','adjust(Infinity)')}</div>
 <div class="notice">${a.type==='bid'?'현재 영향력 '+t.v+' · 보유 토큰 '+now().money+'개'+(a.mult===2?' · 투자량의 2배 적용':'')+'<br>상대가 방어에 성공해도 투자한 토큰은 돌려받지 못합니다.':D[a.card].desc}</div>${btn('확정','confirmN('+i+')','primary full')}`)
 }else commit(a)
}
function adjust(n){let q=$('amount');q.value=Math.min(+q.max,Math.max(+q.min,+q.value+n));if(q.dataset?.index!=null)previewAmount(+q.dataset.index)}
function confirmN(i){let a=options[i],n=Number($('amount').value);if(!Number.isInteger(n)||n<a.min||n>a.max)return toast('범위 안의 정수를 입력해 주세요.');commit({...a,n})}
function decision(){
 let t=pending(),a=choices().filter(Scn.ok),body='';
 if(t.kind==='change'){
 body='<p class="changeIntro">'+ename(t.from)+' 최초 지배 · 카드 2장 중 1장 선택</p>'+optionList(a)
 }else if(t.kind==='seed'){
 body='<div class="notice">'+ename(t.e)+' 공개 · 영향력을 1씩 행사할 지역 두 곳을 선택하세요.</div><div class="seedTiles">'+E(t.e).tiles.map((z,i)=>`<div><img src="${fig('t'+(z.id%60))}" alt="${place(z)}"><small>${direction[i]}</small></div>`).join('')+'</div>'+optionList(a)
 }else{
 let text=t.kind==='discard'?'손패가 8장이 되도록 버릴 카드를 고르세요.':t.kind==='search'?'덱에서 가져올 카드 1장을 선택하세요.':t.kind==='pick'?(t.left===1?'가져갈 카드 1장을 더 선택하세요.':'가져갈 카드 '+t.left+'장을 한 장씩 선택하세요.'):t.kind==='bid'?defensePrompt(t):t.kind==='taint'?ename(t.e)+' 최초 지배로 시간오염이 3 오릅니다. ‘오염 차단’을 사용해 막을 수 있습니다.':t.kind==='lost'?'내 말이 있던 시대가 사라졌습니다. ‘시간의 닻’을 사용해 탈출할 수 있습니다.':hitPrompt(t);
 if(t.kind==='search')a.sort((u,v)=>u.label.localeCompare(v.label,'ko'));
 body='<div class="notice">'+text+'</div>'+optionList(a,true)
 }
 popup(phases[t.kind],body)
}
function results(){
 let a=rank(),best=a[0],wins=a.filter(s=>s.total===best.total&&s.d===best.d&&s.r===best.r);
 root.innerHTML=`<section class="endgame"><div class="dialog wide"><div class="center">${crest}<p>${lastRound()}라운드 종료 · 최종 결산</p><h2>${wins.map(s=>nm(s.p)).join(' · ')} ${wins.length>1?'공동 ':''}승리</h2><p class="gold">${best.total}점</p></div>
 ${a.map(s=>`<div class="score"><div class="split"><div class="row">${pid(s.p)}<b>${nm(s.p)}</b></div><h2>${s.total}점</h2></div><p>지역 ${s.r}점 · 시대 ${s.d*DOMAIN}점 · ${s.p.goal!=null?'개인 미션 '+8*s.goal+'점 · ':''}공통 미션 ${5*s.achieved.length}점 · 개변·최다 ${scoreBonuses(s.badges)}점 · 계열 업적 ${s.expert.length*4}점</p><div class="finalHonors">${visibleMissions(s.p).map(c=>{
  const won=c===s.p.goal?s.goal:s.achieved.includes(c);
  return `<span class="${won?'earned':''}">${won?'✓ ':''}${D[c].type} · ${D[c].name} ${won?(c===s.p.goal?'+8점':'+5점'):'미달성'}</span>`
 }).join('')}${s.expert.map(k=>`<span class="goldMedal">${badgeArt(fieldMedals[specialties.indexOf(k)])} ${fields[k]} 계열 +4점</span>`).join('')}${[...firstLabels,'최다 지역 보유','같은 색 지역 최다'].map((v,i)=>s.badges[i]?'<span class="goldMedal">'+badgeArt(i<2?1:7)+' '+v+' +'+bonusValues[i]+'점</span>':'').join('')}</div></div>`).join('')}
 ${commonCards().map(c=>`<p>공통 미션 · ${D[c].name} / ${D[c].desc}</p>`).join('')}
 ${goldRecap()}${Honors.recap()}${G.scn?Scn.endButtons():`<div class="duo">${btn('진행 기록','historyView()')}${btn('시작 화면으로','home()','primary')}</div>`}</div></section>`
}


function personal(p){
 return `<div class="personal"><img class="pface" src="${art('pawn'+p.id)}" alt="P${p.id+1} 말"><div><div class="ptok"><img src="${art('p_coins')}" alt=""><b>${p.money}</b><small>토큰</small></div>
 <div class="pgauge" role="img" aria-label="시간오염 ${p.dirt}">${seq(12).map(i=>`<i class="${i===Math.min(p.dirt,11)?'on':''} z${i>=7?2:i>=4?1:0}">${i===11&&p.dirt>11?p.dirt:i}</i>`).join('')}</div><small>시간오염 · 4부터 워프 금지, 7부터 영향력 금지</small>${p.lost?`<strong>시간미아 · ${ename(p.e)}</strong>`:''}</div></div>`
}

const lessons=[["승리 조건", "시간을 바꾸는 여행자", "시간 여행의 출발점은 바로 22세기예요.", "여덟 라운드 동안 여러 시대를 오가며 가장 높은 점수를 얻어 보세요."], ["시작 준비", "인원별 기본 시대 수와 시작 준비", "두 명은 네 시대, 세 명은 여섯 시대, 네 명은 여덟 시대를 사용해요.", "먼저 카드 다섯 장과 개인 미션 한 장을 받고, 22세기 중앙에 말을 놓으세요."], ["라운드", "한 라운드에 내 차례가 두 번 돌아옵니다", "라운드가 시작되면 화면에 순서가 나와요. 이 순서로 두 바퀴를 돕니다.", "미공개 시대가 남아 있다면 하나를 공개해요. 차례마다 행동력은 세 개씩입니다."], ["이동", "첫 번째 행동  ·  지역으로 이동", "이제 중앙에서 출발해 볼까요?", "말이 있는 칸과 이웃한 지역을 누르세요. 한 칸 움직일 때마다 행동력 하나를 씁니다."], ["투자", "두 번째 행동  ·  요새 점령", "요새에 도착했네요. 지역 투자를 누르고 토큰 두 개를 넣어 보세요.", "이제 이 요새는 내 땅이에요. 남은 행동력 하나로 뭘 해 볼까요?"], ["탈취와 방어", "상대보다 많이 투자해야 지역을 빼앗습니다", "상대가 토큰 세 개로 공격해 왔어요. 이때 긴급 증원 카드를 내고, 토큰 하나를 더 내세요.", "이제 양쪽 모두 세 개죠? 동점이면 원래 주인이 요새를 지킵니다."], ["자원 보충", "행동으로 자원을 보충하세요", "행동력 하나로 토큰 세 개를 받거나 카드 두 장을 뽑을 수 있어요.", "마지막 라운드를 빼고, 매 라운드가 끝날 때도 카드 두 장씩을 받습니다."], ["워프", "이웃 시대로 갈 때는 타임워프 한 장", "바로 옆에 공개된 시대로 갈 때는 타임워프 한 장이면 충분해요.", "멀리 가려면 자유 좌표 카드도 필요해요. 워프하면 시간오염이 한 단계 올라요."], ["이동 비용", "과거로 세 칸, 토큰 세 개", "과거로 세 칸을 가려면 토큰 세 개가 필요해요. 미래로 갈 때는 무료예요.", "아직 공개되지 않은 시대도 한 칸으로 세지만, 파괴된 시대는 건너뛰세요."], ["시대 지배", "세 곳을 차지하면 지배 · 오염 +3은 최초 지배만", "한 시대에서 지역 세 곳을 차지하면 그 시대를 지배하고, 시간오염이 세 단계 올라요.", "나중에 상대가 나머지 세 곳을 차지해도, 먼저 얻은 지배권은 유지됩니다."], ["시간오염", "시간오염을 낮추고 다시 행동하세요", "시간오염이 4 이상이면 워프할 수 없고, 7 이상이면 투자도 막혀요.", "이럴 땐 정화를 눌러 보세요. 행동력 하나로 오염을 두 단계 낮출 수 있습니다."], ["카드 활용", "카드를 고르고 대상을 확인하세요", "카드를 누르고 목록을 펼쳐, 효과를 적용할 대상을 고르세요.", "즉시 방어는 공격받을 때 쓰고, 사전 방어는 자기 차례에 미리 설치하세요."], ["미래 개변", "최초 지배자가 미래를 바꿉니다", "22세기 이외의 시대를 처음 지배하면, 개변 카드 두 장 중 하나를 고를 수 있어요.", "쓸 카드의 그림을 누르세요. 대상을 확인하고 개변을 확정하면 됩니다."], ["분열", "하나의 미래가 갈라질 때", "분열 카드를 쓰면 무작위로 뽑은 새 시대 두 개가 바로 열려요.", "네 명이 여덟 시대로 시작했다면, 시대가 모두 열 개로 늘어납니다."], ["시간미아", "사라진 시대에서 돌아오는 법", "내 말이 있던 시대가 사라졌다면, 다음 차례는 한 번 쉬어 가세요.", "그다음엔 가장 가까운 과거의 공개 시대로 복귀해요. 갈 곳이 없다면 22세기로 가세요."], ["계열 업적", "게임이 끝날 때 보유한 지역을 세세요", "게임이 끝날 때 같은 계열의 지역을 세 종류 이상 보유하면 4점을 받아요.", "도중에 세 종류를 모아도, 마지막에 두 종류만 남으면 점수를 받을 수 없어요."], ["최종 점수", "보유 지역, 지배 시대와 미션 점수", "이제 점수를 세어 볼까요? 지역 한 곳에 1점, 지배한 시대 하나에 4점을 받아요.", "개인 미션을 달성하면 8점, 공통 미션을 달성하면 5점을 더 받습니다."], ["업적과 승리", "개변 순서와 최다 보너스", "첫 번째 개변은 3점, 두 번째는 3점이에요. 지역 수와 같은 색 지역 수가 가장 많은 사람은 각각 3점을 받아요.", "동점이면 지배한 시대 수를 먼저 보고, 그래도 같으면 보유한 지역 수를 비교하세요."]];
function multiMenu(){
 popup('온라인 멀티플레이',`<p>각자 기기에서 같은 서버명으로 접속하세요. 방장은 빈자리에 AI를 추가할 수 있습니다.</p>
 <div class="notice">온라인 멀티플레이 · 2~4인</div>
 ${btn(icon('people')+' 서버 만들기',"onlineDialog('create')",'primary full')}
 ${btn(icon('warp')+' 서버 참가',"onlineDialog('join')",'full')}`)
}
let seenEffect=0,fxQueue=[],fxActive=null;
let seenBlockedBid=0;
function outcomeText(ev){return ev.outcome?'<strong class="defenseResult">'+esc(ev.outcome)+'</strong>':''}
function showBlockedBid(){
 const r=G.lastBid;
 if(!r||r.id<=seenBlockedBid)return;
 seenBlockedBid=r.id;
 if(r.who!==viewer||!P(viewer)?.hand.some(c=>key(c)===47||r.blocked&&key(c)===48))return;
 // The reason is public. Only the affected player sees the hand-specific explanation.
 document.body.querySelector('.bidMissed')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<div class="bidMissed" role="status" onanimationend="this.remove()"><b>${esc(r.site)} · 증원 불가</b>${esc(r.reason)} 방어 카드는 그대로 남습니다.</div>`)
}
function clearEffects(id=0){
 FX.reset();
 seenBlockedBid=G?.lastBid?.id||0;
 seenEffect=id;fxQueue=[];fxActive=null;
 const stage=$('effectStage');if(stage)stage.innerHTML=''
}
function dismissEffect(id){
 if(fxActive!==id)return;
 fxActive=null;const stage=$('effectStage');if(stage)stage.innerHTML='';
 nextEffect()
}
function nextEffect(){
 const stage=$('effectStage');if(!stage||fxActive!=null||!fxQueue.length)return;
 const ev=fxQueue.shift(),d=D[ev.card],cls=d.type==='방해'?'strike':d.type==='미래 개변'?'shift':'shield';
 fxActive=ev.id;
 const name=nm(P(ev.by)),who=ev.detail?' · '+esc(ev.detail):'';
 const duration=Math.max(ev.outcome?5100:3350,Math.min(6500,1500+(d.desc.length+(ev.outcome?.length||0))*84));
 stage.innerHTML=`<div class="effect ${cls}" style="--delay:0ms;--hold:${duration}ms" onanimationend="if(event.target===this&&!event.pseudoElement)dismissEffect(${ev.id})"><div class="effectRibbon"><img src="${fig(d.key)}" alt=""><div><small>${esc(d.type)} · ${name}${who}</small><b>${esc(d.name)}</b><p class="effectDesc">${esc(d.desc)}</p>${outcomeText(ev)}</div><button class="fxDismiss" aria-label="카드 효과 닫기" onclick="dismissEffect(${ev.id})">${icon('close',19)}</button></div></div>`
}
function showEffects(){
 if(!$('effectStage')||!G.events)return;
 if(FX.on){seenEffect=Math.max(seenEffect,...G.events.map(e=>e.id),0);return}
 for(const ev of G.events){
  if(ev.id<=seenEffect||!D[ev.card]||!Number.isSafeInteger(ev.id))continue;
  seenEffect=ev.id;fxQueue.push(ev)
 }
 nextEffect()
}

const cueTimes=[0.0, 9.6667, 23.8, 36.0, 46.2667, 57.5333, 71.1333, 82.9333, 94.8667, 106.8, 120.3333, 132.6, 144.5333, 157.3333, 168.1333, 181.0, 193.3333, 207.1333, 224.1333],cueMids=[3.7888, 15.9854, 29.331, 38.6936, 51.969, 65.2798, 76.4024, 88.3432, 100.7224, 113.6168, 126.1041, 137.7169, 151.4019, 162.2003, 173.4059, 187.0282, 200.2146, 217.0862];
const theme=$('themeTrack');
let narration=null,bgmEnabled=true;
try{bgmEnabled=localStorage.getItem('tp-title-music')!=='off'}catch{}
theme.volume=.32;
function musicButton(){
 const on=bgmEnabled&&!theme.paused;
 return `<button id="bgButton" class="circle musicSwitch ${on?'musicOn':''}" aria-label="${on?'배경음악 끄기':'배경음악 재생'}" title="The Void Between Stars · ${on?'배경음악 끄기':'배경음악 재생'}" aria-pressed="${on}" onclick="toggleMusic()">${icon('music')}</button>`
}
function reflectMusic(){
 const el=$('bgButton');if(!el)return;
 const on=bgmEnabled&&!theme.paused,label=on?'배경음악 끄기':'배경음악 재생';
 el.classList.toggle('musicOn',on);
 el.setAttribute('aria-pressed',String(on));el.setAttribute('aria-label',label);el.title='The Void Between Stars · '+label
}
function syncMusic(){
 const play=bgmEnabled&&['home','shop','pages','scene'].includes(screen)&&!narration&&!document.hidden&&!net;
 if(!play){theme.pause();reflectMusic();return}
 if(theme.paused)theme.play().then(reflectMusic).catch(reflectMusic)
}
function toggleMusic(){
 bgmEnabled=theme.paused||!bgmEnabled;
 try{localStorage.setItem('tp-title-music',bgmEnabled?'on':'off')}catch{}
 syncMusic()
}
theme.addEventListener('playing',reflectMusic);
theme.addEventListener('pause',reflectMusic);
document.addEventListener('visibilitychange',syncMusic);
window.addEventListener('pagehide',()=>theme.pause());
window.addEventListener('pageshow',syncMusic);
function unlockTitleMusic(e){
 if(screen==='home'&&bgmEnabled&&theme.paused&&!narration&&!e.target.closest?.('#bgButton,button[onclick="movie()"],button[onclick="begin()"]'))syncMusic()
}
document.addEventListener('click',unlockTitleMusic,true);
document.addEventListener('keydown',unlockTitleMusic,true);
function stopVoice(){if(narration){const v=narration;narration=null;v.pause()}}
function toggleVoice(){
 if(!narration)return;
 narration.muted=!narration.muted;
 if(!narration.muted&&narration.volume===0)narration.volume=1
}
function movie(){
 stopVoice();theme.pause();
 readPopup('룰 설명 영상',`<div class="tutorial"><video id="lesson" width="1920" height="1080" controls playsinline preload="auto" poster="${$('portalBackdrop').src}" src="rules.mp4?v=360" aria-label="한국어 해설과 자막으로 배우는 게임 규칙"></video>
 <div class="split lessonmeta"><b id="nowlesson">승리 조건</b><button id="voiceToggle" type="button" class="btn" aria-pressed="true" onclick="toggleVoice()">해설 끄기</button></div>
 <div class="readAlong" id="readAlong"></div>
 <div class="voiceInfo"><span id="voiceState">한국어 음성 해설</span><small>Full HD · 18개 장면 · 3분 44초</small></div>
 <div class="chapterlist">${lessons.map(([title],i)=>`<button onclick="seekLesson(${i})"><small>${Math.floor(cueTimes[i]/60)}:${String(Math.floor(cueTimes[i])%60).padStart(2,'0')}</small>${title}</button>`).join('')}</div>
 <details><summary>자막 전체 보기</summary>${lessons.map(([a,b,c,d])=>`<h3>${b}</h3><p>${c} ${d}</p>`).join('')}</details></div>`,true);
 const v=narration=$('lesson');let last=-1,lastLine=-1;
 v.onvolumechange=()=>{
  if(narration!==v)return;
  const audible=!v.muted&&v.volume>0,b=$('voiceToggle');
  b.textContent=audible?'해설 끄기':'해설 켜기';b.setAttribute('aria-pressed',String(audible));
  $('voiceState').textContent=audible?'한국어 음성 해설':'해설 꺼짐'
 };
 v.ontimeupdate=v.onseeked=()=>{
  if(narration!==v)return;
  let i=0;while(i<lessons.length-1&&v.currentTime>=cueTimes[i+1])i++;
  if(i!==last){
   $('nowlesson').textContent=lessons[i][1];
   layer.querySelectorAll('.chapterlist button').forEach((b,j)=>b.classList.toggle('playing',i===j));last=i
  }
  const line=Number(v.currentTime>=cueMids[i]);
  if(lastLine!==2*i+line){$('readAlong').textContent=lessons[i][2+line];lastLine=2*i+line}
 };
 v.ontimeupdate();
 v.onerror=()=>{if(narration===v)$('nowlesson').textContent='영상을 열 수 없습니다. 파일을 확인해 주세요.'};
 v.play().catch(()=>{if(narration===v)$('voiceState').textContent='재생 버튼을 누르면 해설이 시작됩니다.'})
}
function seekLesson(i){const v=$('lesson');if(v){v.currentTime=cueTimes[i]+.01;v.play().catch(()=>{})}}
// ── 손패와 지도 터치 ──
// 카드: 눌렀다 떼면(길이는 상관없다) 사용 창이 열린다. 오래 대고 있거나 옆으로 밀면 설명이 뜨고, 뗀 뒤에도 '사용하기' 단추와 함께 남는다.
// 지도: 손가락 자리에 실제로 보이는 타일을 그림의 투명도로 가려낸다.
const cardTip={card:null,
 show(el,pin=false){
  const c=Number(el.dataset.card),d=D[c],v=P(viewer);if(!d||!v?.hand.includes(c)||modal||FX.busy)return this.hide();
  document.querySelectorAll('.handcard.peek').forEach(e=>e!==el&&e.classList.remove('peek'));el.classList.add('peek');
  let t=$('cardTip');if(!t){t=document.createElement('div');t.id='cardTip';t.setAttribute('role','tooltip');document.body.append(t)}
  const mine=canAct()&&now()===v&&!pending(),n=mine?uPlays(c).length:0,fresh=this.card!==c||!t.classList.contains('on')||this.pin!==pin;
  if(fresh){if(this.card!==c)SFX.play('peek');t.innerHTML=`<img src="${fig(d.key)}" alt=""><div><small>${esc(d.type)} · ${esc(d.price)}</small><b>${esc(d.name)}</b><p>${esc(d.desc)}</p><em class="${n?'ok':''}">${n?'지금 쓸 수 있습니다':esc(reason(c))}</em>${pin?`<div class="tipBtns">${n?btn('사용하기','cardTip.use()','primary'):''}${btn('닫기','cardTip.hide()')}</div>`:''}</div>`}
  this.card=c;this.pin=pin;t.classList.add('on');t.classList.toggle('pin',pin);
  const r=el.getBoundingClientRect(),h=$('hand').getBoundingClientRect(),w=t.offsetWidth,x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2));
  t.style.left=x+'px';t.style.top=Math.max(8,Math.min(r.top,h.top+20)-t.offsetHeight-34)+'px'
 },
 hide(){this.card=null;this.pin=false;$('cardTip')?.classList.remove('on','pin');document.querySelectorAll('.handcard.peek').forEach(e=>e.classList.remove('peek'))},
 use(){const c=this.card;this.hide();if(c!=null&&P(viewer)?.hand.includes(c))handView(c)},
 at(x,y){return document.elementFromPoint(x,y)?.closest?.('.handcard[data-card]')}
};
// 타일 그림의 투명도 표(50×62칸)
const tileMask={},maskOf=img=>{const k=img.src;if(tileMask[k])return tileMask[k];if(!img.complete||!img.naturalWidth||k.startsWith('data:'))return null;try{const c=document.createElement('canvas');c.width=50;c.height=62;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,50,62);const d=g.getImageData(0,0,50,62).data,m=new Uint8Array(3100);for(let i=0;i<3100;i++)m[i]=d[i*4+3]>90?1:0;return tileMask[k]=m}catch{return null}};
function tileAt(x,y,tol=1){
 const b=document.querySelector('.hexgrid .board');if(!b)return-1;const r=b.getBoundingClientRect(),k=476/r.width,px=(x-r.left)*k,py=(y-r.top)*k;
 const cells=[...b.querySelectorAll('.hx')].map(e=>({j:+e.dataset.k.split(':')[1],can:e.classList.contains('can'),img:e.querySelector('.tile'),z:+e.style.zIndex}));
 // 1) 판의 윗면: 여섯 모서리 안인지, 중심에서 얼마나 떨어졌는지
 let face=null,near=null;
 for(const c of cells){const[a,d]=HEXAT[c.j],dx=Math.abs(px-(a+100)),dy=Math.abs(py-(d+165))/.6025;c.q=Math.max(dx/92+0*dy,(dx*.5+dy*.866)/79.7,dy/79.7*.9999);const s=Math.max(dy/79.7,(dx*.866+dy*.5)/79.7);c.s=s;if(s<=1&&(!face||s<face.s))face=c;if(!near||s<near.s)near=c}
 // 2) 눈에 보이는 것: 앞쪽 타일부터 그림이 있는 자리인지
 let seen=null;
 for(const c of cells.slice().sort((a,b)=>b.z-a.z)){const[a,d]=HEXAT[c.j],u=(px-a)/200,v=(py-d)/250;if(u<0||u>=1||v<0||v>=1)continue;const m=maskOf(c.img);if(m&&m[(v*62|0)*50+(u*50|0)]){seen=c;break}}
 if(face&&seen&&face!==seen)return(face.s<.42?face:face.can&&!seen.can?face:seen.can&&!face.can?seen:face.s<.55?face:seen).j;
 return(seen||face||(near&&near.s<1+.45*tol?near:null))?.j??-1
}
const touch={kind:null};let quiet=0,qx=0,qy=0;
const hush=e=>{quiet=performance.now()+450;qx=e.clientX;qy=e.clientY};
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||cardTip.pin)return;const el=e.target.closest?.('.handcard[data-card]');if(el)cardTip.show(el);else if(cardTip.card!=null)cardTip.hide()});
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'||!e.isPrimary)return;touch.kind=null;if(e.target.closest?.('#cardTip'))return;
 const el=e.target.closest?.('.handcard[data-card]');clearTimeout(touch.wait);
 if(el&&!modal){Object.assign(touch,{kind:'card',x:e.clientX,y:e.clientY,card:Number(el.dataset.card),peek:false});cardTip.hide();el.classList.add('peek');touch.wait=setTimeout(()=>{if(touch.kind==='card'){touch.peek=true;const q=document.querySelector(`.handcard[data-card="${touch.card}"]`);q&&cardTip.show(q)}},380);return}
 cardTip.hide();
 if(e.target.closest?.('.hexgrid')&&!modal){const j=tileAt(e.clientX,e.clientY);Object.assign(touch,{kind:'tile',x:e.clientX,y:e.clientY,j,era:focus});document.querySelector(`.hexgrid .hx[data-k$=":${j}"]`)?.classList.add('press')}
});
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'){if(!modal&&e.target.closest?.('.hexgrid')){const j=tileAt(e.clientX,e.clientY,.2);document.querySelectorAll('.hexgrid .hx').forEach(h=>h.classList.toggle('hot',h.dataset.k.endsWith(':'+j)));document.querySelector('.hexgrid').style.cursor=j<0?'':'pointer'}else if(document.querySelector('.hexgrid .hot'))document.querySelectorAll('.hexgrid .hot').forEach(h=>h.classList.remove('hot'));return}
 if(!e.isPrimary)return;
 if(touch.kind==='card'){const el=cardTip.at(e.clientX,e.clientY);if(Math.abs(e.clientX-touch.x)>22&&el&&Number(el.dataset.card)!==touch.card){clearTimeout(touch.wait);touch.peek=true;touch.card=Number(el.dataset.card)}if(touch.peek&&el&&Number(el.dataset.card)===touch.card&&cardTip.card!==touch.card)cardTip.show(el)}
 else if(touch.kind==='tile'&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>18){touch.kind=null;document.querySelectorAll('.hx.press').forEach(h=>h.classList.remove('press'))}
});
document.addEventListener('pointerup',e=>{
 if(e.pointerType==='mouse'||!e.isPrimary)return;const k=touch.kind;touch.kind=null;clearTimeout(touch.wait);document.querySelectorAll('.hx.press').forEach(h=>h.classList.remove('press'));
 if(!k||modal||FX.busy){if(k==='card')cardTip.hide();return}
 hush(e);
 if(k==='card'){if(touch.peek){const el=document.querySelector(`.handcard[data-card="${touch.card}"]`);el?cardTip.show(el,true):cardTip.hide()}else{cardTip.hide();if(P(viewer)?.hand.includes(touch.card))handView(touch.card)}}
 else if(k==='tile'&&touch.era===focus&&touch.j>=0)cell(touch.j)
});
document.addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')return;touch.kind=null;clearTimeout(touch.wait);if(!cardTip.pin)cardTip.hide();document.querySelectorAll('.hx.press').forEach(h=>h.classList.remove('press'))});
// 터치 뒤에 브라우저가 덧붙이는 클릭은 한 번 버린다. 마우스는 여기서 타일을 가려낸다
document.addEventListener('click',e=>{
 if(quiet>performance.now()&&e.detail&&Math.hypot(e.clientX-qx,e.clientY-qy)<40){quiet=0;e.preventDefault();e.stopImmediatePropagation();return}
 if(e.target.closest?.('.handcard'))cardTip.hide();
 if(e.detail&&!modal&&e.target.closest?.('.hexgrid')){e.preventDefault();e.stopImmediatePropagation();const j=tileAt(e.clientX,e.clientY);if(j>=0)cell(j)}
},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('.handcard,.hexgrid'))e.preventDefault()});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('.handcard[data-card]');if(el&&el.matches(':focus-visible')&&!touch.kind)cardTip.show(el)});
addEventListener('scroll',()=>{if(!cardTip.pin||touch.kind)cardTip.hide()},{passive:true});
home();
Intro.done.then(()=>Account.start());
