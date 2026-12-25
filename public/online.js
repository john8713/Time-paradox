'use strict';
let net=null, roomForm={}, joinTab='create';
const served=/^https?:$/.test(location.protocol);
const hexBytes=a=>[...a].map(x=>x.toString(16).padStart(2,'0')).join('');
function randomSeat(){return hexBytes(crypto.getRandomValues(new Uint8Array(20)))}
function seatId(title,name,create){
 const key='tp-seat:'+JSON.stringify([title,name]);
 let id=randomSeat();
 try{if(!create)id=localStorage.getItem(key)||id;localStorage.setItem(key,id)}catch{}
 return id
}
function onlineDialog(which='create',message=''){
 if($('roomname'))roomForm={title:$('roomname').value,name:$('nickname').value,pin:$('roompin').value};
 joinTab=which;const create=which==='create';
 popup('온라인 대전',`<div class="tabs">${tab('방 만들기',"onlineDialog('create')",create)}${tab('참가하기',"onlineDialog('join')",!create)}</div>
 <form onsubmit="event.preventDefault();connectRoom()">
 <div class="pair"><div><label for="roomname">서버명</label><input type="text" required maxlength="24" id="roomname" placeholder="예: 별빛여행" value="${esc(roomForm.title||'')}"></div>
 <div><label for="nickname">내 닉네임</label><input type="text" required maxlength="12" id="nickname"  value="${esc(roomForm.name||'')}"></div></div>
 <label>내 캐릭터</label>${charPicker()}
 <label for="roompin">암호 (선택)</label><input type="password" maxlength="24" id="roompin" autocomplete="off" value="${esc(roomForm.pin||'')}">
 <div class="notice" id="netmsg">${esc(message||(create?'':'다시 들어올 때는 처음 쓴 기기와 닉네임을 쓰세요.'))}</div>
 <button class="btn primary big" id="goOnline">${create?'방 열기':'참가하기'}</button></form>`)
}
function onlineWaiting(n,s){
 screen='lobby';clearTimeout(timer);closeModal();scrollTo(0,0);document.body.className='';
 root.innerHTML=`<section class="pass"><div class="lobbyBox"><h1>${esc(n.title)}</h1><p id="connecting">${esc(s)}</p><button class="link" onclick="leaveRoom()">취소</button></div></section>`
}
async function connectRoom(){
 if(net)return;
 let title=roomText($('roomname').value,24),name=roomText($('nickname').value,12),pin=$('roompin').value.trim().normalize('NFC'),host=joinTab==='create';
 if(!title||!name){$('netmsg').textContent='서버명과 닉네임을 입력하세요. 꺾쇠는 쓸 수 없습니다.';return}
 roomForm={title,name,pin};
 let n=net={title,name,pin,id:seatId(title,name,host),host,version:-1,busy:false,tries:0};
 onlineWaiting(n,host?'서버를 여는 중…':'서버를 찾는 중…');
 if(!served)return roomFail(n,'온라인 대전은 인터넷 주소로 접속했을 때 할 수 있습니다.');
 openLink(n,joinTab)
}
function stopNet(n){
 if(!n)return;clearTimeout(n.timer);clearTimeout(n.wake);clearTimeout(n.watch);clearInterval(n.pulse);clearTimeout(n.retry);clearTimeout(n.ack);
 if(net===n)net=null;
 const l=n.link;n.link=null;l?.close()
}
function roomFail(n,message){
 if(net!==n)return;stopNet(n);home();onlineDialog(n.host?'create':'join',message)
}
function askLeave(){
 if(!net)return home();
 popup(net.host?'서버 종료':'방 나가기',`<p>${net.host?'모든 참가자의 게임이 종료됩니다. 서버를 닫을까요?':net.data?.game&&!net.data.game.done?'지금 나가면 다른 참가자들은 내가 돌아올 때까지 기다려야 합니다. 같은 기기에서 같은 닉네임으로 다시 입장할 수 있습니다.':'시작 화면으로 돌아갈까요?'}</p>${btn(net.host?'서버 종료':'나가기','leaveRoom()','primary big')}${btn('계속하기','closeModal()','big')}`)
}
function leaveRoom(){
 let n=net;if(!n)return home();
 let msg={edition:EDITION,kind:'leave',id:n.id,title:n.title,version:n.version};
 sendLink(n,msg);
 net=null;setTimeout(()=>stopNet(n),240);roomForm={};home()
}
function lobby(){
 const n=net,d=n.data,ready=d.players.length>1&&d.players.every(p=>p.ai||p.online);
 screen='lobby';document.body.className='';
 root.innerHTML=`<section class="pass"><div class="lobbyBox"><h1>${esc(n.title)}</h1><p class="fine">${n.host?`친구에게 이 서버명${n.pin?'과 암호':''}을 알려 주세요.`:'방장이 시작하면 게임이 열립니다.'}</p>
 <div class="seats" aria-live="polite">${seq(4).map(i=>{const p=d.players[i];return p?`<div class="seat" style="--pc:${pc[i]}"><b>${esc(p.name)}${i===d.seat?' <small>나</small>':''}</b>${p.ai?(n.host?levelControl(p,i,true):levelBadge(p)):`<small>${!p.online?'연결 끊김':i===0?'방장':''}</small>`}${n.host&&i?circle('close',esc(p.name)+' 내보내기','roomCommand({kind: &quot;remove&quot;,seat:'+i+'})'):''}</div>`:`<div class="seat none"><b>빈자리</b>${n.host&&i===d.players.length?btn('AI 추가',"roomCommand({kind:'addAI'})"):''}</div>`}).join('')}</div>
 ${n.host?btn(ready?'게임 시작':d.players.length===1?'두 명부터 시작할 수 있습니다':'재접속 대기 중',"roomCommand({kind:'start'})",'primary big',!ready):''}<button class="link" onclick="askLeave()">${n.host?'방 닫기':'방 나가기'}</button></div></section>`
}
function roomUpdate(n,d){
 if(net!==n||!d)return;
 if(d.closed)return roomFail(n,n.data&&!n.recover?'방장이 서버를 닫았거나 나를 내보냈습니다.':'서버를 찾을 수 없거나 서버가 종료되었습니다. 방장과 서버명을 확인하세요.');
 if(d.error){n.busy=false;clearTimeout(n.ack);if(!n.data||n.recover)return roomFail(n,d.error);toast(d.error);return}
 if(d.same||d.version<n.version||d.version===n.version&&!n.recover)return;
 if(!Array.isArray(d.players)||!d.players[d.seat]||d.players.length>4)return;
 if(d.edition!==EDITION||d.game&&(d.game.edition!==EDITION||!decodeMissions(d.game,d.seat)))
  return roomFail(n,'게임 버전이나 미션 정보가 맞지 않습니다. 모두 최신 버전으로 새로고침한 뒤 다시 접속해 주세요.');
 clearTimeout(n.watch);clearTimeout(n.ack);
 const prev=n.data?.game,was=prev&&(prev.queue[0]?.who??prev.turn),first=!prev,fromLobby=first&&!!n.data;
 n.busy=false;n.recover=false;n.tries=0;n.host=d.seat===0;n.version=d.version;n.data=d;
 if(!d.game){if(modal)closeModal();lobby();return}
 const reset=first||prev.serial!==d.game.serial||prev.ps[prev.turn].e!==d.game.ps[d.game.turn].e||was!==(d.game.queue[0]?.who??d.game.turn);
 const preserve=modal&&reading&&!first&&!d.game.done;
 if(modal&&!preserve)closeModal(false);screen='play';syncMusic();document.body.className='play';viewer=d.seat;G=d.game;Doll.cast();
 if(!E(focus)?.tiles.length||reset&&(!mapPinned||actor().id===viewer)){mapPinned=false;focus=actor().lost?7:actor().e}
 const started=prev?.briefing?.length&&!G.briefing?.length;
 if(first||started)SFX.play('start');
 if(first){clearEffects(fromLobby?0:G.fx);resetMilestones()}
 render();
 if(!preserve&&(first||started||G.done||was!==viewer&&actor().id===viewer))scrollTo(0,0)
}
function onlinePaused(){return net&&(net.recover||net.data?.players.some(p=>!p.ai&&!p.online))}
function canAct(){return !G.briefing?.length&&!G.done&&!actor().ai&&actor().id===viewer&&!onlinePaused()}
function onlineInfo(){
 let n=net;
 popup('온라인 · '+n.title,`<p>내 자리 · P${viewer+1} ${esc(n.name)}</p>${n.data.players.map((p,i)=>`<div class="seat row">${pid({id:i})}${esc(p.name)}<small>${p.ai?'AI · '+levelText(p):p.online?'접속 중':'연결 대기'}</small></div>`).join('')}<p class="help">연결이 끊긴 참가자는 같은 기기에서 같은 닉네임으로 다시 참가할 수 있습니다. </p>${btn('계속 플레이','closeModal()','primary big')}${btn('연출 · '+FX.LEVELS[FX.level],'FX.next();onlineInfo()','big')}${bgmNow()?btn('배경음악 · '+(bgmEnabled?'켜짐':'꺼짐'),'toggleMusic();onlineInfo()','big'):''}${btn(n.host?'서버 종료':'방 나가기','askLeave()','big')}`)
}
function roomCommand(msg){
 const n=net;if(!n||n.busy)return;
 if(msg.kind==='play'&&!canAct())return toast('현재 행동할 수 없습니다.');
 msg={...msg,version:n.version};n.busy=true;
 if(!sendLink(n,msg))return retryLink(n);
 n.ack=setTimeout(()=>{if(net===n&&n.busy)retryLink(n)},8000)
}
function sendLink(n,msg){try{if(n.link?.readyState===1){n.link.send(typeof msg==='string'?msg:JSON.stringify(msg));return true}}catch{}return false}
// 방마다 WebSocket 하나를 쓴다. 끊기면 같은 자리로 다시 들어간다.
function openLink(n,kind){
 if(net!==n)return;
 const old=n.link,u=serverURL('api/room');u.protocol=u.protocol==='http:'?'ws:':'wss:';u.search='?title='+encodeURIComponent(n.title);
 const c=n.link=new WebSocket(u);old?.close();clearTimeout(n.watch);
 n.watch=setTimeout(()=>{if(c===n.link)retryLink(n)},12000);
 c.onopen=()=>{
  if(net!==n||c!==n.link)return c.close();
  sendLink(n,{kind,edition:EDITION,name:n.name,pin:n.pin,id:n.id,look:Wallet.look()});
  n.last=Date.now();clearInterval(n.pulse);
  n.pulse=setInterval(()=>{if(net===n&&n.link===c&&(Date.now()-n.last>17000||!sendLink(n,'ping')))retryLink(n)},6000)
 };
 c.onmessage=e=>{
  if(net!==n||c!==n.link)return;
  clearTimeout(n.wake);n.last=Date.now();
  if(e.data!=='pong'){let d;try{d=JSON.parse(e.data)}catch{return}roomUpdate(n,d)}
 };
 c.onclose=()=>{if(n.link===c)retryLink(n)}
}
function retryLink(n){
 if(net!==n||n.retry)return;
 clearTimeout(n.watch);clearTimeout(n.wake);clearInterval(n.pulse);clearTimeout(n.ack);n.busy=false;
 if(!n.data)return roomFail(n,'서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 해 주세요.');
 n.recover=true;
 if(++n.tries>20)return roomFail(n,'서버와의 연결이 끊겼습니다. 같은 이름으로 다시 참가하세요.');
 if(n.tries===1){toast('연결을 복구하고 있습니다.');if(n.data.game&&!n.data.game.done)render()}
 n.retry=setTimeout(()=>{n.retry=null;openLink(n,'join')},Math.min(5000,600+n.tries*500))
}
function resumeRoom(){
 const n=net;
 if(!n||document.hidden||!n.data||n.data.game?.done)return;
 if(n.retry){clearTimeout(n.retry);n.retry=null;return openLink(n,'join')}
 if(n.recover)return;
 // 잠들었던 탭은 연결이 살아 있는 것처럼 보일 수 있어 한 번 확인한다.
 if(!sendLink(n,'ping'))return retryLink(n);
 clearTimeout(n.wake);n.last=Date.now();
 n.wake=setTimeout(()=>{if(net===n&&!document.hidden&&!n.recover)retryLink(n)},5000)
}
document.addEventListener('visibilitychange',resumeRoom);
window.addEventListener('pageshow',e=>{if(e.persisted)resumeRoom()});
window.addEventListener('online',resumeRoom);
