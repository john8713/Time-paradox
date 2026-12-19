"use strict";
const $=id=>document.getElementById(id),root=$('root'),layer=$('layer');
const symbols={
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
fig=i=>pictures[i],pc=['#ff9079','#66cafa','#f3ce62','#8cddb5'],pid=p=>`<span class="pid" style="--pc:${pc[p.id]}">P${p.id+1}</span>`,nm=p=>esc(p.name),
tab=(s,f,b)=>`<button onclick="${f}" class="${b?'active':''}">${s}</button>`;
let setupSolo=true,screen='home',modal=false,viewer=-1,focus=7,selected=-1,options=[],timer,tt,fast=false,volume=true,ctx,oldFocus,storageOK=true;
const saveKey='TimeParadoxKR-1';
function stored(){try{return JSON.parse(localStorage.getItem(saveKey))}catch{return null}}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(G))}catch{if(storageOK)toast('자동 저장을 사용할 수 없습니다. 게임을 마칠 때까지 이 창을 닫지 마세요.');storageOK=false}}
function toast(s){clearTimeout(tt);$('toast').textContent=s;$('toast').classList.add('show');tt=setTimeout(()=>$('toast').classList.remove('show'),2500)}
function sound(notes=[420],length=.18){
 if(!volume)return;
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();
 notes.forEach((f,i)=>{let t=ctx.currentTime+i*.095,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.connect(g).connect(ctx.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+length);o.start(t);o.stop(t+length+.01)})}catch{}
}
function audioButton(){return circle(volume?'sound':'mute',volume?'효과음 끄기':'효과음 켜기','audioToggle(this)')}
function audioToggle(b){volume=!volume;b.outerHTML=audioButton();sound([440,660])}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('이 브라우저는 전체 화면을 지원하지 않습니다.')}}
function closeModal(){modal=false;root.inert=false;layer.innerHTML='';document.body.style.overflow='';oldFocus?.focus?.({preventScroll:true});if(screen==='play')schedule()}
function popup(title,html,wide=false){
 clearTimeout(timer);if(!modal)oldFocus=document.activeElement;modal=true;root.inert=true;document.body.style.overflow='hidden';
 layer.innerHTML=`<div class="veil" onclick="if(event.target===this)closeModal()"><section role="dialog" aria-modal="true" aria-label="${esc(title)}" class="dialog ${wide?'wide':''}"><header class="split"><h2>${esc(title)}</h2>${circle('close','닫기','closeModal()')}</header>${html}</section></div>`;
 layer.querySelector('button')?.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal)closeModal();if(e.key==='Tab'&&modal){let items=[...layer.querySelectorAll('button:not(:disabled),input,summary,a')];if(e.shiftKey&&document.activeElement===items[0]){items.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){items[0].focus();e.preventDefault()}}});
const crest=`<svg class="crest" viewBox="0 0 120 78" fill="none" stroke="currentColor"><path d="M5 39h22m66 0h22M60 1v10m0 56v10M20 35l-7 4 7 4m80-8 7 4-7 4"/><circle cx="60" cy="39" r="30" stroke-width=".9"/><circle cx="60" cy="39" r="26" stroke-dasharray="1 3"/><path d="M60 1 98 39 60 77 22 39Z" opacity=".75"/><path d="M46 21h28M46 57h28M49 23C49 35 60 35 60 39S49 43 49 55M71 23C71 35 60 35 60 39S71 43 71 55" stroke-width="2"/><path fill="currentColor" d="m54 29 6 6 6-6zm0 23 6-5 6 5z"/><path d="M60 40v5" stroke-dasharray="1 1"/></svg>`;
const mark=`<svg class="wordmark" viewBox="0 0 600 210" role="img" aria-label="TIME PARADOX"><defs><linearGradient id="shine" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff5cb"/><stop offset=".48" stop-color="#f8d38c"/><stop offset="1" stop-color="#bf8434"/></linearGradient></defs><g text-anchor="middle" font-family="Times New Roman,Times,serif"><text x="311" y="93" font-size="123" letter-spacing="22" fill="#fff3d9">TIME</text><text x="303" y="199" font-size="113" textLength="594" lengthAdjust="spacingAndGlyphs" letter-spacing="4" fill="url(#shine)">PARADOX</text></g></svg>`;
function home(){
 if(net){if(G?.done)return leaveRoom();return askLeave()}
 screen='home';clearTimeout(timer);closeModal();document.body.className='';viewer=-1;let state=stored();
 root.innerHTML=`<div class="tools home-tools">${audioButton()}${circle('full','전체 화면','fullscreen()')}</div>
 <div class="dust">${seq(55).map(i=>`<i style="left:${random(100)}%;top:${random(100)}%;animation-delay:-${random(15)}s;animation-duration:${8+random(10)}s"></i>`).join('')}</div>
 <section class="home"><div class="lobby">${crest}${mark}<div class="subtitle"><i></i>타임 패러독스<i></i></div>
 <div class="modes">
 ${state&&!state.done?`<button class="resume" onclick="resume()">${icon('play',16)} 이어하기 · ${state.solo?'AI 대전':'함께 플레이'} · ${state.round}라운드</button>`:''}
 <button class="mode primary" onclick="setup(true)">${icon('bot',34)}<span><b>AI 대전</b><small>혼자서 AI 1~3명과 대결</small></span></button>
 <button class="mode" onclick="multiMenu()">${icon('people',34)}<span><b>함께 플레이</b><small>온라인 서버 · 한 기기 교대</small></span></button>
 </div><button class="watch" onclick="movie()"><span class="playicon">${icon('play',17)}</span>룰 설명 영상 <small>01:52</small></button><div class="links">${link('book','게임 가이드','guide()')}<span></span>${link('cards','카드 도감','library()')}</div></div></section>`;scrollTo(0,0)
}
let seats=[];
function botBadge(){return `<span class="botBadge">${icon('bot',16)}AI</span>`}
function readSeats(){
 layer.querySelectorAll('input[data-seat]').forEach(input=>seats[Number(input.dataset.seat)].name=input.value)
}
function setup(solo,n=2,reset=true){
 if(reset){sound([294,440]);seats=[{ai:false,name:''},{ai:false,name:''}]}
 else readSeats();
 setupSolo=solo;
 if(solo)seats=[seats[0],...seq(n-1).map(i=>({ai:true,name:botNames[i]}))];
 drawSeats()
}
function editSeat(change){
 readSeats();
 if(Number.isInteger(change)){
  if(change<=0||change>=seats.length)return;
  seats.splice(change,1)
 }else{
  if(seats.length>=4)return;
  const ai=change==='ai';
  seats.push({ai,name:ai?nextBotName(seats.map(p=>p.name.trim())):''})
 }
 drawSeats()
}
function drawSeats(){
 const solo=setupSolo,n=seats.length,full=n===4,s=stored(),bots=seats.filter(p=>p.ai).length;
 popup(solo?'AI 대전':'로컬 플레이',`<p>${solo?'AI 상대를 몇 명으로 할지 선택하세요.':'한 기기에서 돌아가며 플레이합니다. 사람과 AI를 합쳐 2~4명으로 구성하세요.'}</p>
 ${solo?`<div class="tabs">${[2,3,4].map(i=>tab('AI '+(i-1)+'명','setup(true,'+i+',false)',n===i)).join('')}</div>`:`<div class="split lineupCount" aria-live="polite"><b>참가자 ${n} / 4명</b><small>사람 ${n-bots}명 · AI ${bots}명</small></div>`}
 <div class="names">${seats.map((p,i)=>`<div class="row localSeat">${pid({id:i})}${p.ai?`<b>${esc(p.name)}</b>${botBadge()}`:`<input data-seat="${i}" aria-label="플레이어 ${i+1} 이름" type="text" value="${esc(p.name)}" maxlength="10" placeholder="${solo?'나':'플레이어 '+(i+1)}">`}${!solo&&i?circle('close','P'+(i+1)+(p.ai?' AI 제거':' 플레이어 제거'),'editSeat('+i+')'):''}</div>`).join('')}</div>
 ${solo?'':`<div class="roomActions">${btn(icon('people')+' 사람 추가',"editSeat('human')",'',full)}${btn(icon('bot')+' AI 추가',"editSeat('ai')",'addBot',full)}</div>${full?'<small class="capacity">정원이 찼습니다. 자리를 비우려면 ×를 누르세요.</small>':''}`}
 <div class="notice">8라운드 · 라운드마다 두 차례 · 차례당 3 AP<br>첫 선공은 무작위로 정합니다.${s&&!s.done?'<br>새 게임을 시작하면 이전에 저장한 게임을 덮어씁니다.':''}</div>${btn(n<2?'참가자를 추가하세요':'게임 시작','begin()','primary full',n<2)}`)
}
function begin(){
 readSeats();
 if(seats.length<2||seats.length>4||seats[0].ai)return;
 const names=seats.map((p,i)=>p.name.trim()||(setupSolo?'나':'플레이어 '+(i+1)));
 if(new Set(names).size!==names.length)return toast('서로 다른 이름을 입력해 주세요.');
 fresh(names,setupSolo,seats.map(p=>p.ai));G.edition=2;launch()
}
function resume(){
 G=stored();if(!G)return home();
 if(!G.edition){
  G.deck=shuffle(G.deck.concat(seq(16,144)));
  if(!now().lost)G.ap++;
  G.edition=2;
 }
 launch()
}
// Shared-device AI turns use a public board with no player's private cards.
const PUBLIC_BOARD=-2;
function localViewer(previous=-1){
 if(G.ps.filter(p=>!p.ai).length===1)return 0;
 if(actor().ai)return PUBLIC_BOARD;
 return previous===actor().id?previous:-1
}
function launch(){closeModal();screen='play';document.body.className='play';viewer=localViewer();focus=actor().lost?7:actor().e;selected=-1;save();sound([220,330,440,660],.8);render()}
function card(c,big=false){
 let d=D[c],color=d.type.includes('방어')?'#81c4ff':d.type==='방해'?'#ff9284':d.type==='특수'?'#7ae4c6':'#e6cb91';
 return `<article class="card ${big?'big':''}" style="--tag:${color}"><div class="name"><span class="type">${d.type} · ${String(c+1).padStart(3,'0')}</span><b>${d.name}</b></div><figure><img alt="${d.name}" src="${fig(d.key)}"></figure><div class="desc">${d.desc}</div><div class="cost">${d.price}</div></article>`
}
function library(i=0){
 let groups=['전체','방해','특수','방어','워프','시간대','미래 개변','개인 목표','공통 미션'],items=D.filter(d=>!i||d.type.includes(groups[i]));
 popup('카드 도감',`<div class="tabs">${groups.map((s,j)=>tab(s,'library('+j+')',i===j)).join('')}</div><p>${items.length}장 · 실물 카드 번호순 · 중복 카드 포함</p><div class="library">${items.map(d=>card(d.id)).join('')}</div>`,true)
}
function guide(){
 let rules=[
 [
  "온라인에서 함께 플레이하기",
  "시작 화면에서 ‘함께 플레이’를 선택하세요. 방장은 서버를 만들고, 다른 참가자는 같은 서버명과 암호를 입력해 입장합니다. 닉네임은 서로 다르게 설정하세요. 게임이 시작되면 각자 자신의 손패를 볼 수 있습니다. 다른 사람의 차례에도 방어 카드를 쓸 기회가 있습니다. 기기끼리 직접 연결한 경우 방장은 게임이 끝날 때까지 탭을 열어 두세요."
 ],
 [
  "승리 조건과 차례",
  "8라운드가 끝났을 때 점수가 가장 높은 사람이 승리합니다. 모두 22세기 중앙에서 시간오염이 0인 상태로 카드 5장을 들고 시작합니다. 첫 선공은 무작위로 정합니다. 선공부터 시계 방향으로 토큰을 각각 15개, 16개, 17개, 18개 받습니다. 매 라운드에 선공부터 시계 방향으로 두 바퀴를 돌며, 한 차례에 3 AP를 쓸 수 있습니다. 2라운드부터는 22세기에 가장 가까운 사람이 선공입니다. 거리가 같으면 미사용 토큰이 적은 사람이, 토큰 수도 같으면 직전 라운드에 먼저 행동한 사람이 선공이 됩니다."
 ],
 [
  "첫 차례에 할 일",
  "중앙에 인접한 지역을 눌러 이동한 뒤 토큰을 투자해 점령하세요. 남은 1 AP로 토큰 3개를 얻어 보세요. 여섯 지역 중 세 곳을 차지하면 그 시대를 지배합니다. 토큰 3개 획득, 카드 2장 뽑기, 정화, 한 칸 이동, 투자, 강화, 워프에는 각각 1 AP가 듭니다. 토큰은 자동으로 지급되지 않습니다. 1~7라운드가 끝날 때마다 카드 1장을 받습니다."
 ],
 [
  "지도와 워프",
  "시간대 카드는 시대별로 4장씩 있으며, ‘자유 좌표’는 10장입니다. 화면 위쪽의 시간선에서 다른 시대를 살펴보세요. 미공개 시대가 남아 있으면 매 라운드에 하나씩 무작위로 공개합니다. ‘타임워프’와 시간대 카드를 함께 내면 해당 시대의 중앙으로 이동합니다. 과거로 갈 때는 한 칸당 토큰 1개를 내고, 미래로 갈 때는 토큰을 내지 않습니다. 22세기는 사라지지 않습니다."
 ],
 [
  "투자와 방어",
  "내 말이 있는 지역에만 직접 투자할 수 있습니다. 상대의 영향력보다 많이 투자해야 지역을 빼앗을 수 있습니다. 방어가 끝난 뒤 양쪽의 영향력이 같으면 기존 소유자가 지역을 지킵니다. 공격에 쓴 토큰은 돌려받지 못합니다. 내 지역에 추가로 투자해 영향력을 높일 수 있습니다. 영향력이 0이 되면 그 지역은 중립이 됩니다. 즉시 방어 카드를 쓸 수 있을 때는 선택 창이 열립니다. 사전 방어 카드는 내 차례에 설치하세요."
 ],
 [
  "시간오염과 미래 개변",
  "워프하면 시간오염이 1 오르고, 시대를 지배하면 3 오릅니다. 카드를 사용할 때는 카드에 표시된 수치만 적용합니다. 시간오염이 4 이상이면 워프할 수 없고, 7 이상이면 영향력도 행사할 수 없습니다. 정화하면 시간오염이 2만큼 줄어듭니다. 두 사람이 지역을 세 곳씩 차지하면 기존 지배자가 지배권을 유지합니다. 보유 지역이 두 곳 이하가 되면 지배권을 잃습니다. 22세기를 제외한 각 시대의 첫 지배자는 개변 카드 2장 중 1장을 고릅니다. 시대를 복원해도 최초 지배 기록은 남습니다."
 ],
 [
  "시간미아",
  "시대가 교체되면 그곳의 영향력이 모두 사라집니다. 그 시대에 말이 있던 사람은 다음 차례를 한 번 쉽니다. 그다음 차례가 시작되면 사라진 시대보다 앞선 시대 중 아직 남아 있는 가장 가까운 시대의 중앙으로 무료로 복귀합니다. 해당하는 시대가 없으면 22세기 중앙으로 돌아갑니다."
 ],
 [
  "점수와 동점 처리",
  "보유한 지역마다 1점, 지배하는 시대마다 5점을 얻습니다. 개인 목표를 달성하면 8점, 공통 미션을 달성하면 5점을 얻습니다. 처음으로 미래를 개변한 사람과 처음으로 시간미아가 된 사람은 각각 3점을 얻습니다. 전체 지역을 가장 많이 보유한 사람과 같은 색의 지역을 가장 많이 보유한 사람에게도 각각 3점을 줍니다. 두 보유 기록에서 공동 1위가 나오면 해당자 모두가 점수를 받습니다. 총점이 같으면 지배하는 시대가 많은 사람이 이깁니다. 시대 수도 같으면 보유한 지역 수를 비교하고, 지역 수도 같으면 함께 승리합니다."
 ],
 [
  "디지털 버전의 적용 기준",
  "설정집의 임시 규칙을 적용합니다. 처음 받는 카드에는 ‘타임워프’와 ‘자유 좌표’가 한 장씩 포함됩니다. 손패는 최대 8장까지 보유할 수 있습니다. 카드가 허용하는 경우 같은 시대의 다른 지역에도 영향을 줄 수 있습니다. 한 번의 공격에 피해자마다 즉시 방어 카드 1장을 사용할 수 있습니다. 기본 시대와 대체 시대의 최초 지배 기록은 따로 관리합니다. ‘차례 종료’를 누르면 남은 AP가 사라집니다. 온라인 대기실에서는 방장이, 로컬 플레이에서는 게임을 준비하는 사람이 AI를 추가하거나 뺄 수 있습니다. 사람과 AI를 합쳐 최대 4명입니다. AI 대전과 한 기기 교대 모드에서는 가장 최근에 진행한 한 판이 브라우저에 자동 저장됩니다. 온라인 게임은 별도로 관리합니다."
 ]
];
 popup('게임 가이드',`<div class="book">${btn(icon('play')+' 룰 설명 영상 · 1분 52초','movie()','primary')}${rules.map(([a,b],i)=>`<details ${i<2?'open':''}><summary>${a}</summary><p>${b}</p></details>`).join('')}<a class="btn" href="book.pdf" target="_blank" rel="noopener" download="TIME_PARADOX.pdf">${icon('book')} 개정 설정집 PDF · 53쪽</a></div>`)
}
home();
const phases={change:'미래 개변',discard:'손패 정리',pick:'평행세계의 지식',search:'금지된 역사',hit:'방해 대응',bid:'탈취 방어',lost:'시간미아 대응'};
function schedule(){
 clearTimeout(timer);
 if(!net&&!modal&&screen==='play'&&!G.done&&actor().ai)
  timer=setTimeout(()=>{if(!net&&!modal&&screen==='play'&&!G.done&&actor().ai)commit(bot())},fast?180:900)
}
function commit(a){
 if(net){if(!a||net.busy)return;roomCommand({kind:'play',action:a});return}
 clearTimeout(timer);let old=G.serial,from=now().e;modal=false;root.inert=false;layer.innerHTML='';document.body.style.overflow='';
 act(a);save();
 if(!actor().ai&&!G.done&&G.serial!==old&&G.solo)sound([330,494],.45);
 else if(G.done)sound([262,330,392,523,659],.9);
 else if(a.type==='warp'||pending()?.kind==='change')sound([220,330,494,658],.55);
 else if(a.type==='bid')sound([330,440],.3);else sound([284],.12);
 viewer=localViewer(viewer);
 if(old!==G.serial||from!==now().e||!E(focus)?.tiles.length||pending())focus=actor().lost?7:actor().e;
 selected=-1;render();
 if(old!==G.serial||viewer===-1||G.done)scrollTo(0,0)
}
function render(){
 clearTimeout(timer);
 if(G.done){results();return}
 if(viewer===-1){handoff();return}
 let p=now(),v=P(viewer),e=E(focus),forced=pending(),auto=actor().ai||!canAct(),actions=auto?[]:moves(),active=!auto&&!forced,sub=G.step<G.ps.length?1:2;
 let tip=onlinePaused()?'연결 복구 대기 중':auto?nm(actor())+' · 행동 중…':forced?phases[forced.kind]:p.lost?'시간미아 · 한 차례 휴식':!G.ap?'행동을 마쳤습니다. 차례를 종료하세요.':focus!==p.e?'다른 시대를 살펴보는 중입니다.':p.dirt>=7?'오염 7 이상 · 먼저 정화하세요.':p.x===6?'테두리가 빛나는 지역을 눌러 이동하세요.':'현재 지역에 투자하거나 인접한 칸으로 이동하세요.';
 let b=actions.find(a=>a.type==='bid');
 let previous=$('hand')?.scrollLeft||0;
 let action=(typ,i,s,extra='')=>`<button class="action" onclick="basic('${typ}')" ${!active||!actions.some(a=>a.type===typ)?'disabled':''}>${icon(i,19)}${s}<small>${extra}</small></button>`;
 root.innerHTML=`<div class="game">
 ${net?`<button class="netbar" onclick="onlineInfo()"><span>${esc(net.title)} · P${viewer+1} ${nm(P(viewer))}</span><b>${onlinePaused()?'재접속 대기 · '+net.data.players.filter(p=>!p.online).map(p=>esc(p.name)).join(', '):actor().id===viewer?(forced?phases[forced.kind]:'내 차례'):nm(actor())+(forced?' · 선택 중':'의 차례')}</b></button>`:''}
 <header class="bar split"><div class="brand row">${crest}<span>TIME PARADOX</span></div><div class="round row"><img class="roundmark" src="${fig('event1')}"><b>${G.round} / 8라운드</b><span>${sub===1?'첫':'두 번째'} 바퀴</span></div>
 <div class="tools">${!net&&G.ps.some(p=>p.ai)?`<button class="speed" onclick="fast=!fast;render()">AI ×${fast?5:1}</button>`:''}${circle('history','진행 기록','historyView()')}${circle('book','가이드','guide()')}${circle('menu','메뉴','menuView()')}</div></header>
 <nav class="timeline">${G.es.map((z,i)=>`<button class="${i===focus?'current':''}" onclick="look(${i})" ${z.tiles.length?'':'disabled'}><small>${i+1} ${z.tiles.length?z.king>=0?'· P'+(z.king+1)+' 지배':z.seen.includes(z.alt)?'· 개변 완료':'':'· 미공개'}</small><b>${ename(i)}</b><div class="pips">${G.ps.filter(o=>alive(o)&&o.e===i).map(o=>`<i style="background:${pc[o.id]}"></i>`).join('')}</div></button>`).join('')}</nav>
 <div class="table">
 <aside class="players panel"><div class="split"><h3>플레이어</h3>${link('target','현황','statusView()')}</div>
 <div class="roster">${seq(G.ps.length).map(i=>P((i+G.lead)%G.ps.length)).map(o=>`<button onclick="playerView(${o.id})" class="player ${p===o?'active':''}"><div class="row">${pid(o)}<b>${nm(o)}</b><small>${o.lost?'미아':ename(o.e)}</small></div><div class="metrics"><span title="미사용 토큰">${icon('coin',16)} ${o.money}</span><span class="${o.dirt>=4?'warn':''}" title="시간오염">${icon('drop',16)} ${o.dirt}</span><span title="손패">${icon('cards',16)} ${o.hand.length}</span><span>지역 ${owned(o).length}</span></div></button>`).join('')}</div>
 ${G.ps.length===2?'<button class="miniLog" onclick="historyView()">'+G.log.filter(([r,s])=>!s.includes(' 차례 · ')).slice(0,3).map(([r,s])=>'<div>'+esc(s)+'</div>').join('')+'</button>':''}<div class="missions">${(v?[G.common,v.goal]:[G.common]).map((c,i)=>`<button onclick="showGoals()"><img src="${fig(i?'b132':'b140')}"><div><small>${i?'개인 목표 +8':'공통 미션 +5'} ${v&&stats(v)[i?'goal':'mission']?'✓':''}</small><b>${D[c].name}</b></div></button>`).join('')}</div></aside>
 <section class="map"><div class="split maplabel"><b>${ename(focus)} ${e.king>=0?'· '+(P(e.king).name==='나'?'내가 지배 중':nm(P(e.king))+' 지배 중'):''}</b><small>${focus===7?'소멸 불가'+(G.legacy?' · 보급 '+G.legacy:''):e.seen.includes(e.alt)?'개변 완료':'최초 지배 시 개변'}</small></div>
 <div class="hexgrid">${seq(7).map(j=>{
 let t=e.tiles[j],spots=G.ps.filter(o=>o.x===j&&o.e===focus&&alive(o)),can=active&&p.e===focus&&actions.some(a=>a.type==='move'&&a.x===j),here=spots.includes(p);
 let deg=(j*60-90)*Math.PI/180,x=j===6?50:50+34.64*Math.cos(deg),y=j===6?50:50+33.32*Math.sin(deg);
 return `<button onclick="cell(${j})" class="hex ${can?'can':''} ${here?'here':''}" style="left:${x}%;top:${y}%;--owner:${t&&t.owner>=0?pc[t.owner]:'#a7b1bc55'}" aria-label="${loc(focus,j)} ${can?'이동':here?'현재 위치':''}"><img src="${fig(t?'t'+t.id:'e'+(focus+8*Number(e.alt)))}"><span class="pawns">${spots.map(pid).join('')}</span>
 ${t&&t.owner>=0?`<b class="owner">P${t.owner+1} · ${t.v}</b>`:''}${t&&(t.block!=null||t.guard.length)?'<span class="buff">'+(t.block!=null?'봉쇄':'방어')+'</span>':''}</button>`
 }).join('')}</div><div class="hint">${focus!==p.e&&!p.lost?btn(auto?'현재 차례의 위치 보기':'내 위치 보기','look('+p.e+')'):tip}</div>
 </section>
 <aside class="controls panel">
 <div class="split"><div class="row">${pid(p)}<h3>${nm(p)}</h3></div><b class="ap">${G.ap} AP</b></div>
 <div class="balance row"><span>${icon('coin',17)} 토큰 ${p.money}</span><span class="${p.dirt>=4?'warn':''}">${icon('drop',17)} 오염 ${p.dirt}</span></div>
 <small class="condition">${p.lost?'시간미아':p.dirt>=7?'워프 · 영향력 금지':p.dirt>=4?'워프 금지':'정상'}${p.lock.length?' · '+p.lock.map(k=>D[k].name).join(' '):''}</small>
 <div class="actions">${action('bid','pin',p.x===6?'지역 투자':tile(p.e,p.x)?.owner===p.id?'지역 강화':'지역 투자',b?b.min+'개부터':'현재 칸')}${action('warp','warp','시간 워프','중앙 도착')}${action('money','coin','토큰 획득','+3')}${action('draw','cards','카드 뽑기','+2')}${action('clean','drop','오염 정화','−2')}${action('move','pin','한 칸 이동','인접 칸')}</div>
 <small class="apnote">기본 행동마다 1 AP</small>
 ${auto?'<div class="thinking">'+(onlinePaused()?'재접속 대기 중':nm(actor())+' · 행동 중…')+'</div>':forced?btn(phases[forced.kind]+' 선택','decision()','primary full'):btn(p.lost?'휴식 마치기':'차례 종료','passTurn()','primary full')}
 <button class="latest" onclick="historyView()">${icon('history',16)} <span>${esc(G.log[0][1].includes(" 차례 · ")&&G.log[1]?G.log[1][1]:G.log[0][1])}</span></button>
 </aside></div>
 <section class="rack panel">${v?`<div class="split"><h3>내 손패 <small>${v.hand.length} / 8</small></h3><small>덱 ${G.deck.length}장 · 버린 카드 ${G.dis.length}장</small>${link('cards','도감','library()')}</div>
 <div class="hand" id="hand">${v.hand.map(c=>`<button class="handcard ${active&&plays(c).length?'ready':''}" onclick="handView(${c})"><img src="${fig(key(c))}"><b>${D[c].name}</b><small>${D[c].type} · ${key(c)>=45&&key(c)<=55?'반응':key(c)>=68?'한 쌍':'1 AP'}</small></button>`).join('')||'<p class="muted">‘카드 뽑기’를 눌러 손패를 채우세요.</p>'}</div>`:`<div class="publicBoard">${icon('bot',26)}<div><b>${nm(actor())} · ${forced?phases[forced.kind]:'행동 중'}</b><small>공용 화면에서는 손패와 개인 목표가 보이지 않습니다.</small></div>${link('history','진행 기록','historyView()')}</div>`}</section></div>`;
 if(v)$('hand').scrollLeft=previous;
 if(forced&&!auto)decision();schedule()
}
function handoff(){
 let p=actor();root.innerHTML=`<section class="pass"><div class="dialog"><div class="row split"><span class="gold">${G.round}라운드 · ${G.step<G.ps.length?'첫':'두 번째'} 바퀴</span>${circle('menu','메뉴','menuView()')}</div><img src="${fig('b0')}"><h2>${pid(p)} ${nm(p)}</h2><p>${pending()?'선택할 항목이 있습니다. ('+phases[pending().kind]+')':'차례가 돌아왔습니다.'}<br>위에 표시된 플레이어에게 기기를 넘겨주세요. 본인만 화면을 열어 보세요.</p>${btn('내 화면 열기','unlock()','primary full')}</div></section>`
}
function unlock(){if(net||actor().ai)return;viewer=actor().id;focus=actor().lost?7:actor().e;render()}
function menuView(){if(net)return onlineInfo();popup('게임 메뉴',`<div class="split"><small>${storageOK?'이 기기에 자동 저장 중':'자동 저장 불가'}</small><div class="row">${audioButton()}${circle('full','전체 화면','fullscreen()')}</div></div>${btn('계속 플레이','closeModal()','primary full')}${btn('룰 설명 영상','movie()','full')}${btn('게임 가이드','guide()','full')}${btn('카드 도감','library()','full')}${btn('시작 화면으로','home()','full')}`)}
function showGoals(){let v=P(viewer);if(!v)return popup('공통 미션',card(G.common,true));popup('목표와 미션',`<div class="duo">${card(v.goal)}${card(G.common)}</div><p>게임이 끝날 때 조건을 충족하면 점수를 얻습니다.</p><div class="notice">현재 개인 목표 ${stats(v).goal?'달성':'미달성'} · 공통 미션 ${stats(v).mission?'달성':'미달성'}</div>`)}
function historyView(){popup('진행 기록',G.log.map(([r,s])=>`<div class="logrow"><small>${r}R</small>${esc(s)}</div>`).join(''))}
function playerView(i){let p=P(i),s=stats(p);popup(p.name,`${personal(p)}<div class="row">${pid(p)} ${p.lost?'시간미아':ename(p.e)+' · '+loc(p.e,p.x)}</div><p>토큰 ${p.money} · 시간오염 ${p.dirt} · 손패 ${p.hand.length}장</p><div class="notice">지역 ${s.r}개 · 시대 ${s.d}개 · 같은 색 최대 ${s.best}개</div><p>${fields.map((v,j)=>v+' '+s.col[j]).join(' / ')}</p><p>${p.shield?'시간 보호막 적용 중':''} ${p.next.length?'다음 차례 · '+p.next.map(k=>D[k].name).join(', '):''}</p>${G.es.filter(e=>list(p,e.id).length).map(e=>btn(ename(e.id)+' · '+list(p,e.id).length+'곳'+(e.king===i?' · 시대 지배 중':''),'closeModal();look('+e.id+')','full')).join('')}`)}
function statusView(){popup('시간선 현황',`<p><img width="27" style="vertical-align:middle" src="${fig('event4')}"> 최초 개변 · ${G.first<0?'없음':nm(P(G.first))}<br><img width="27" style="vertical-align:middle" src="${fig('event5')}"> 최초 시간미아 · ${G.lostFirst<0?'없음':nm(P(G.lostFirst))}</p>${G.ps.map(p=>`<button class="selectable" onclick="playerView(${p.id})">${pid(p)} ${nm(p)}<small>지역 ${owned(p).length} · 시대 ${domains(p).length} · 같은 색 최대 ${stats(p).best}</small></button>`).join('')}<h3>시대별 지역 수</h3>${G.es.filter(e=>e.tiles.length).map(e=>btn(ename(e.id)+' · '+G.ps.map(p=>'P'+(p.id+1)+' '+list(p,e.id).length).join(' / '),'closeModal();look('+e.id+')','full')).join('')}`)}
function look(i){focus=i;render()}
function passTurn(){if(!canAct())return;if(G.ap)popup('차례 종료',`<p>지금 차례를 마치면 남은 ${G.ap} AP가 사라집니다. 차례를 마칠까요?</p>${btn('차례 종료', "commit({type:'end'})",'primary full')}`);else commit({type:'end'})}
function cell(x){
 let e=E(focus),t=e.tiles[x],p=now(),same=p.e===focus&&!p.lost&&!pending()&&!p.ai&&canAct();
 let a=same?moves().find(o=>o.x===x):null;
 let info=(t?fields[t.id%5]+' · '+(t.owner<0?'중립':nm(P(t.owner))+' · 영향력 '+t.v)+(t.block!=null?' · 공간 봉쇄':'')+' '+t.guard.map(k=>D[k].name).join(' '):'시간대 중앙 · 투자 불가');
 let html=`<div class="center"><img class="tileart" src="${fig(t?'t'+t.id:'e'+(focus+8*Number(e.alt)))}"><p>${info}</p></div>`;
 if(a){options=[a];html+=btn(a.type==='move'?'여기로 이동 · 1 AP':t.owner===p.id?'강화하기':'투자하기','selectAction(0)','primary full')}
 else if(canAct()&&focus!==p.e&&now()===actor()&&!now().ai&&!pending()){let w=moves().filter(a=>a.type==='warp'&&a.to===focus);html+=w.length?optionList(w):'<p>이 시대로 워프할 수 없습니다. 필요한 카드와 토큰, 시간오염, 남은 AP를 확인하세요.</p>'}
 else html+='<small>'+(G.ap?(p.x===x?(p.id===viewer?'내 말이 있는 칸입니다. 보유 토큰과 시간오염, 방어 상태를 확인하세요.':nm(p)+'의 말이 있는 칸입니다.'):'현재 칸과 변을 공유하는 타일로만 이동할 수 있습니다.'):'남은 AP가 없습니다.')+'</small>';
 popup(ename(focus)+' · '+loc(focus,x),html)
}
function basic(type){
 if(!canAct()||pending())return;
 let a=moves().filter(z=>z.type===type);
 if(['money','draw','clean'].includes(type))commit(a[0]);
 else if(type==='bid'){options=a;selectAction(0)}
 else popup(type==='move'?'인접 타일 선택':'워프 목적지',`<p>${type==='move'?'이동 비용 1 AP':'1 AP · 오염 +1 · ‘타임워프’와 시간대 카드 각 1장'}</p>`+optionList(a))
}
function reason(c){
 let p=now(),k=key(c);
 if(k>=45&&k<=55)return '즉시 방어 카드입니다. 이 카드로 방어할 수 있을 때 선택 창이 열립니다.';
 if(!canAct()||p.ai||pending())return '내 차례에 사용할 수 있습니다.';
 if(!G.ap)return '남은 AP가 없습니다.';
 if((k>=68||k>=28&&k<=30)&&p.dirt>=4)return '오염을 3 이하로 낮추면 워프할 수 있습니다.';
 if(k>=68||k===31)return '목적지가 공개되었는지, 필요한 카드와 토큰이 있는지, 이동이 봉쇄되었는지 확인하세요.';
 if(p.dirt>=7&&[27,32,33,34,35,36,37,38,57].includes(k))return '오염을 6 이하로 낮춰야 영향력을 행사할 수 있습니다.';
 return '현재 시대에 유효한 대상이 없거나 사용 조건을 충족하지 못했습니다.'
}
function handView(c){
 let a=canAct()&&now()===P(viewer)&&!pending()?plays(c):[];
 popup('손패 확인',card(c,true)+(a.length?'<h3>'+([68,94,96,98,100,102,104,106,108,110,28,29,30,31].includes(key(c))?'목적지 선택':'카드 사용')+'</h3>'+optionList(a):'<div class="notice">'+reason(c)+'</div>'))
}

function optionList(a,detail=false){
 options=a;
 return '<div class="options">'+a.map((z,i)=>{
 let d=D[z.card];
 return `<button class="selectable" onclick="selectAction(${i})">${detail&&d?'<img src="'+fig(d.key)+'">':''}<div><b>${esc(z.label)}</b>${detail&&d?'<br><small>'+d.desc+' · '+d.price+'</small>':''}</div></button>`
 }).join('')+'</div>'
}
function selectAction(i){
 let a=options[i];if(!a)return;
 if(a.max!=null&&(a.max>1||a.type==='bid')){
 let k=key(a.card),t=tile(now().e,a.x);
 popup(a.type==='bid'?'영향력 투자':D[a.card].name,`<p>${esc(a.label)}<br>선택 범위 ${a.min}~${a.max}개</p><div class="number">${btn('−','adjust(-1)')}<input id="amount" aria-label="토큰 수" type="number" inputmode="numeric" value="${a.n}" min="${a.min}" max="${a.max}">${btn('+','adjust(1)')}${btn('최대','adjust(Infinity)')}</div>
 <div class="notice">${a.type==='bid'?'현재 영향력 '+t.v+' · 보유 토큰 '+now().money+'개'+(a.mult===2?' · 투자량의 2배 적용':'')+'<br>상대가 방어에 성공해도 투자한 토큰은 돌려받지 못합니다.':D[a.card].desc}</div>${btn('확정','confirmN('+i+')','primary full')}`)
 }else commit(a)
}
function adjust(n){let q=$('amount');q.value=Math.min(+q.max,Math.max(+q.min,+q.value+n))}
function confirmN(i){let a=options[i],n=Number($('amount').value);if(!Number.isInteger(n)||n<a.min||n>a.max)return toast('범위 안의 정수를 입력해 주세요.');commit({...a,n})}
function decision(){
 let t=pending(),a=choices(),body='';
 if(t.kind==='change'){
 body='<p><img width="27" style="vertical-align:middle" src="'+fig('b120')+'"> '+ename(t.from)+' 최초 지배 · 사용할 카드와 대상을 선택하세요.</p><div class="duo">'+t.cards.map(c=>card(c)).join('')+'</div>';
 for(let z of a)if(!z.pass)z.label=D[z.card].name+' · '+z.label;
 body+='<h3>가능한 개변</h3>'+optionList(a)
 }else{
 let text=t.kind==='discard'?'손패가 8장이 될 때까지 버릴 카드를 고르세요.':t.kind==='search'?'덱에서 가져올 카드 1장을 선택하세요.':t.kind==='pick'?(t.left===1?'가져갈 카드 1장을 더 선택하세요.':'가져갈 카드 '+t.left+'장을 한 장씩 선택하세요.'):t.kind==='bid'?'공격자 '+nm(P(t.by))+' · 투자량 '+t.v+' / 내 영향력 '+tile(t.e,t.x).v+' · '+loc(t.e,t.x):t.kind==='lost'?'내 말이 있던 시대가 사라졌습니다. ‘시간의 닻’을 사용해 탈출할 수 있습니다.':nm(P(t.by))+' · '+D[t.k].name+'<br>'+D[t.k].desc+(t.loss?' ('+loc(t.e,t.x)+' −'+t.loss+')':'');
 if(t.kind==='search')a.sort((u,v)=>u.label.localeCompare(v.label,'ko'));
 body='<div class="notice">'+text+'</div>'+optionList(a,true)
 }
 popup(phases[t.kind],body)
}
function results(){
 let a=rank(),best=a[0],wins=a.filter(s=>s.total===best.total&&s.d===best.d&&s.r===best.r);
 root.innerHTML=`<section class="endgame"><div class="dialog wide"><div class="center">${crest}<p>8라운드 종료 · 최종 결산</p><h2>${wins.map(s=>nm(s.p)).join(' · ')} ${wins.length>1?'공동 ':''}승리</h2><p class="gold">${best.total}점</p></div>
 ${a.map(s=>`<div class="score"><div class="split"><div class="row">${pid(s.p)}<b>${nm(s.p)}</b></div><h2>${s.total}점</h2></div><p>지역 ${s.r}점 · 시대 ${s.d*5}점 · 개인 목표 ${8*s.goal}점 · 공통 미션 ${5*s.mission}점 · 업적 ${s.badges.filter(Boolean).length*3}점</p><small>${D[s.p.goal].name} ${s.goal?'달성':'미달성'} · ${['첫 개변','첫 시간미아','최다 지역','같은 색 지역 최다'].filter((v,i)=>s.badges[i]).join(' / ')||'업적 없음'}</small></div>`).join('')}
 <p>공통 미션 · ${D[G.common].name} / ${D[G.common].desc}</p>
 <div class="duo">${btn('진행 기록','historyView()')}${btn('시작 화면으로','home()','primary')}</div></div></section>`
}


function personal(p){
 let n=p.money,notes=[];
 for(let i of [3,2,1,0]){let d=[1,5,10,20][i],num=Math.floor(n/d);n%=d;if(num)notes.push('<span><img width="28" src="'+fig('chip'+i)+'"> × '+num+'</span>')}
 return `<div class="personal"><img src="${fig('player'+p.id)}" alt="P${p.id+1} 개인 보드"><img class="meter" style="left:${(11+14.3*Math.min(p.dirt,11))/1.8}%" src="${fig('marker'+p.id)}"><div class="coins">${notes.join(' ')||'0'}</div>${p.lost?'<strong style="left:'+(p.lost===2?49:81)+'%">시대 '+(p.e+1)+'</strong>':''}${p.dirt>11?'<b>'+p.dirt+'</b>':''}</div>`
}

const lessons=[["승리 조건", "시간을 바꾸는 여행자", "22세기에서 출발해 여러 시대의 지역을 차지하세요.", "8라운드가 끝났을 때 점수가 가장 높은 사람이 승리합니다."], ["시작 준비", "출발 지점은 22세기 중앙입니다", "첫 선공은 무작위로 정합니다. 차례에 따라 토큰을 15~18개씩 받습니다.", "모두 카드 5장과 개인 목표 카드 1장을 받습니다."], ["라운드", "한 라운드에 내 차례가 두 번 돌아옵니다", "선공부터 시계 방향으로 두 바퀴를 돕니다. 한 차례에 3 AP를 쓸 수 있습니다.", "매 라운드에 아직 공개되지 않은 시대가 남아 있으면 무작위로 하나를 공개합니다."], ["이동", "첫 번째 행동  ·  지역으로 이동", "중앙을 둘러싼 여섯 지역에 토큰을 투자할 수 있습니다.", "현재 위치와 변을 공유하는 칸을 누르고 1 AP를 써서 이동하세요."], ["투자", "두 번째 행동  ·  요새 점령", "‘지역 투자’를 누르고 토큰 2개를 선택한 뒤 ‘확정’을 누르세요.", "요새에 토큰 2개를 투자하면 1 AP가 남습니다. 토큰 3개를 더 받아 보세요."], ["탈취와 방어", "상대의 영향력보다 많이 투자해야 지역을 빼앗습니다", "상대가 토큰 3개를 투자했습니다. ‘긴급 증원’으로 1개를 더 내면 3 대 3입니다.", "동점이면 원래 주인이 지역을 지킵니다. 공격에 쓴 토큰은 돌려받지 못합니다."], ["자원 보충", "남은 1 AP로 자원 보충", "1 AP로 토큰 3개를 얻거나 카드 2장을 뽑을 수 있습니다.", "토큰은 자동으로 지급되지 않습니다. 1~7라운드가 끝날 때마다 카드 1장을 받습니다."], ["워프", "워프에는 카드 두 장이 필요합니다", "‘타임워프’와 시간대 카드를 한 장씩 내고 1 AP를 씁니다.", "시간대 카드는 시대마다 4장씩 있습니다. 목적지 중앙에 도착하면 시간오염이 1 오릅니다."], ["이동 비용", "과거로 세 칸, 토큰 세 개", "8번 시대에서 5번 시대로 갈 때는 미공개 시대도 포함해 토큰 3개를 냅니다.", "미래로 이동할 때는 토큰을 내지 않습니다."], ["시대 지배", "여섯 지역 중 세 곳을 차지하세요", "세 번째 지역을 얻으면 그 시대를 지배하고 시간오염이 3 오릅니다.", "3 대 3이면 기존 지배자가 지배권을 유지합니다. 두 곳 이하만 남으면 지배권을 잃습니다."], ["시간오염", "시간오염을 낮추고 다시 행동하세요", "시간오염이 4 이상이면 워프할 수 없고, 7 이상이면 투자도 할 수 없습니다.", "1 AP로 시간오염을 2만큼 낮출 수 있습니다. 7에서 두 번 정화하면 3이 됩니다."], ["카드 활용", "방해, 특수, 방어 카드를 구분하세요", "손패에서 카드를 눌러 대상과 비용을 확인하세요. 방해와 특수 카드는 보통 1 AP가 듭니다.", "즉시 방어 카드는 대응 창에서 0 AP로 사용합니다. 사전 방어 카드는 내 차례에 설치하세요."], ["미래 개변", "시대를 처음 지배하면 미래를 바꿀 수 있습니다", "22세기를 제외한 각 시대의 첫 지배자는 개변 카드 2장 중 1장을 고릅니다.", "시대가 교체되면 그곳의 영향력이 모두 사라집니다. 22세기는 사라지지 않습니다."], ["시간미아", "사라진 시대에서 돌아오는 법", "내 말이 있던 시대가 사라지면 다음 차례를 한 번 쉽니다.", "그다음 차례에 가장 가까운 과거 시대로 무료로 복귀합니다. 과거 시대가 없으면 22세기로 갑니다."], ["최종 점수", "보유 지역, 지배 시대와 목표 점수", "보유한 지역마다 1점, 지배하는 시대마다 5점을 얻습니다.", "개인 목표를 달성하면 8점, 공통 미션을 달성하면 5점을 얻습니다. 둘 다 달성할 수 있습니다."], ["업적과 승리", "업적 하나당 3점 추가", "첫 개변, 첫 시간미아, 최다 지역 보유, 같은 색 지역 최다 보유에 각각 3점이 걸려 있습니다.", "공동 1위도 모두 보너스를 받습니다. 총점이 같으면 지배 시대 수, 보유 지역 수 순으로 비교합니다."]];
function multiMenu(){
 sound([294,440]);
 popup('함께 플레이',`<p>각자 기기를 사용하거나 한 기기에서 돌아가며 플레이하세요. 두 모드 모두 빈자리에 AI를 추가할 수 있습니다.</p>
 <div class="notice">온라인 멀티플레이 · 2~4인</div>
 ${btn(icon('people')+' 서버 만들기',"onlineDialog('create')",'primary full')}
 ${btn(icon('warp')+' 서버 참가',"onlineDialog('join')",'full')}
 <h3>로컬 플레이</h3>${btn(icon('people')+' 한 기기에서 교대하기','setup(false)','full')}`)
}
function movie(){
 popup('룰 설명 영상',`<div class="tutorial"><video id="lesson" width="1280" height="720" controls autoplay muted playsinline preload="auto" poster="portal.png" src="rules.mp4" aria-label="한국어 자막 규칙 영상"></video>
 <div class="split lessonmeta"><b id="nowlesson">승리 조건</b><small>한국어 자막 · 무음 · 1분 52초</small></div>
 <div class="chapterlist">${lessons.map(([title],i)=>`<button onclick="seekLesson(${i})"><small>${Math.floor(i*7/60)}:${String(i*7%60).padStart(2,'0')}</small>${title}</button>`).join('')}</div>
 <details><summary>자막 전체 보기</summary>${lessons.map(([a,b,c,d])=>`<h3>${b}</h3><p>${c} ${d}</p>`).join('')}</details></div>`,true);
 let v=$('lesson');v.ontimeupdate=()=>{
  let i=Math.min(15,Math.floor(v.currentTime/7));if(!$('nowlesson'))return;
  $('nowlesson').textContent=lessons[i][1];
  layer.querySelectorAll('.chapterlist button').forEach((b,j)=>b.classList.toggle('playing',i===j))
 };
 v.onerror=()=>{if($('nowlesson'))$('nowlesson').innerHTML='영상을 열 수 없습니다. <a href="rules.mp4" download>MP4 저장</a>'};
 v.play().catch(()=>{})
}
function seekLesson(i){const v=$('lesson');v.currentTime=i*7;v.play().catch(()=>{})}

