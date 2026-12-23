'use strict';
let net=null, roomForm={}, joinTab='create';
const nodeMode=!!window.TIME_NODE;
const hexBytes=a=>[...a].map(x=>x.toString(16).padStart(2,'0')).join('');
function randomSeat(){return hexBytes(crypto.getRandomValues(new Uint8Array(20)))}
function seatId(title,name,create){
 const key='tp-seat:'+JSON.stringify([title,name]);
 let id=randomSeat();
 try{if(!create)id=localStorage.getItem(key)||id;localStorage.setItem(key,id)}catch{}
 return id
}
function onlineDialog(tab='create',message=''){
 if($('roomname'))roomForm={title:$('roomname').value,name:$('nickname').value,pin:$('roompin').value};
 joinTab=tab;let create=tab==='create';
 popup('온라인 멀티플레이',`<div class="tabs">
 <button class="${create?'active':''}" onclick="onlineDialog('create')">서버 만들기</button>
 <button class="${!create?'active':''}" onclick="onlineDialog('join')">서버 참가</button></div>
 <form onsubmit="event.preventDefault();connectRoom()">
 <label for="roomname">서버명</label><input type="text" required maxlength="24" id="roomname" placeholder="예: 별빛여행" value="${esc(roomForm.title||'')}">
 <label for="nickname">내 닉네임</label><input type="text" required maxlength="12" id="nickname" placeholder="다른 사람과 구분되는 이름" value="${esc(roomForm.name||'')}">
 <label for="roompin">입장 암호 · 선택</label><input type="password" maxlength="24" id="roompin" placeholder="게임 전용 암호" autocomplete="off" value="${esc(roomForm.pin||'')}">
 <div class="notice" id="netmsg">${esc(message||(create?'대기실에서 AI를 추가할 수 있습니다. 방장과 AI를 포함해 총 2~4명으로 시작하세요.':'방장이 정한 서버명과 암호를 똑같이 입력하세요. 다시 참가하려면 처음 참가한 기기에서 같은 닉네임을 입력하세요.'))}</div>
 <button class="btn primary full" id="goOnline">${create?'대기실 열기':'참가하기'}</button></form>
 <p class="help">${nodeMode?'같은 서버 주소로 접속한 기기를 연결합니다.':'PeerJS로 기기를 직접 연결합니다. 방장은 게임 화면을 열어 두세요. 방장이 나가면 방이 종료됩니다. 연결 과정에서 참가자에게 서로의 IP 주소가 공개될 수 있습니다.'}</p>`)
}
function onlineWaiting(n,s){
 screen='lobby';clearTimeout(timer);closeModal();scrollTo(0,0);document.body.className='play';
 root.innerHTML=`<section class="pass"><div class="dialog"><div class="center">${crest}<h2>${esc(n.title)}</h2><p id="connecting">${esc(s)}</p></div>${btn('취소','leaveRoom()','full')}</div></section>`
}
async function connectRoom(){
 if(net)return;
 let title=roomText($('roomname').value,24),name=roomText($('nickname').value,12),pin=$('roompin').value.trim().normalize('NFC'),host=joinTab==='create';
 if(!title||!name){$('netmsg').textContent='서버명과 닉네임을 입력하세요. 꺾쇠는 쓸 수 없습니다.';return}
 roomForm={title,name,pin};
 let n=net={title,name,pin,id:seatId(title,name,host),host,version:-1,conns:new Map(),busy:false,tries:0};
 onlineWaiting(n,host?'서버를 여는 중…':'서버를 찾는 중…');
 if(nodeMode){await postRoom(n,{kind:joinTab,name,pin});return}
 try{
  if(!window.Peer||!window.RTCPeerConnection)throw Error('기기 연결 기능이 지원되지 않습니다. 최신 Chrome이나 Safari에서 열어 주세요.');
  if(!crypto.subtle)throw Error('온라인 연결에는 HTTPS 주소가 필요합니다. GitHub Pages로 접속하세요.');
  let bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(['time-paradox-v3.5.1',title,pin])));
  if(net!==n)return;
  n.address='tp351-'+hexBytes(new Uint8Array(bytes)).slice(0,40);
  openPeer(n)
 }catch(e){roomFail(n,e.message)}
}
function stopNet(n){
 if(!n)return;clearTimeout(n.timer);clearTimeout(n.wake);clearTimeout(n.watch);clearInterval(n.pulse);clearTimeout(n.retry);clearTimeout(n.ack);
 if(net===n)net=null;
 n.peer?.destroy()
}
function roomFail(n,message){
 if(net!==n)return;stopNet(n);home();onlineDialog(n.host?'create':'join',message)
}
function askLeave(){
 if(!net)return home();
 popup(net.host?'서버 종료':'방 나가기',`<p>${net.host?'모든 참가자의 게임이 종료됩니다. 서버를 닫을까요?':net.data?.game&&!net.data.game.done?'지금 나가면 다른 참가자들은 내가 돌아올 때까지 기다려야 합니다. 같은 기기에서 같은 닉네임으로 다시 입장할 수 있습니다.':'시작 화면으로 돌아갈까요?'}</p>${btn(net.host?'서버 종료':'나가기','leaveRoom()','primary full')}${btn('계속하기','closeModal()','full')}`)
}
function leaveRoom(){
 let n=net;if(!n)return home();
 let msg={edition:EDITION,kind:'leave',id:n.id,title:n.title,version:n.version};
 if(nodeMode)fetch('room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(msg),keepalive:true}).catch(()=>{});
 else if(n.host){for(let conn of n.conns.values())sendChannel(conn,{closed:true})}
 else if(n.link)sendChannel(n.link,msg);
 net=null;setTimeout(()=>stopNet(n),240);roomForm={};home()
}
function lobby(){
 let n=net,d=n.data,ready=d.players.length>1&&d.players.every(p=>p.ai||p.online),count=d.players.filter(p=>p.ai).length;
 screen='lobby';document.body.className='play';
 root.innerHTML=`<section class="pass"><div class="dialog onlineLobby"><div class="split"><div class="gold">온라인 대기실</div><small>${d.players.length} / 4명</small></div>
 <h2>${esc(n.title)}</h2>
 <div class="notice">${n.host?'다른 기기에서 ‘서버 참가’를 누른 뒤 이 방의 '+(n.pin?'서버명과 암호를':'서버명을')+' 입력하세요.':'방장이 게임을 시작하면 게임 화면이 자동으로 열립니다.'}</div>
 <div class="split lineupCount" aria-live="polite"><b>참가자</b><small>사람 ${d.players.length-count}명 · AI ${count}명${d.players.length>1?' · 시대 '+(d.players.length*2)+'개':''}</small></div>
 ${d.players.map((p,i)=>`<div class="seat row">${pid({id:i})}<b>${esc(p.name)}${i===d.seat?' (나)':''}</b>${p.ai?(n.host?levelControl(p,i,true):levelBadge(p)):`<small>${!p.online?'연결 끊김':i===0?'방장':'접속 중'}</small>`}${n.host&&i?circle('close',p.ai?'P'+(i+1)+' AI 제거':'P'+(i+1)+' 참가자 내보내기','roomCommand({kind: &quot;remove&quot;,seat:'+i+'})'):''}</div>`).join('')}
 ${n.host&&count?levelHint():''}
 ${n.host?`<div class="roomActions">${btn(icon('bot')+' AI 추가',"roomCommand({kind:'addAI'})",'addBot',d.players.length>=4)}${btn(ready?'게임 시작':d.players.length===1?'참가 대기 중':'재접속 대기 중',"roomCommand({kind:'start'})",'primary',!ready)}</div><small class="capacity">${d.players.length>=4?'정원이 찼습니다. 참가자를 내보내려면 ×를 누르세요.':'빈자리에 AI를 추가하거나 친구를 기다리세요.'}</small>`:'<p>방장이 게임을 시작할 때까지 기다려 주세요.</p>'}
 ${btn(n.host?'서버 종료':'방 나가기','askLeave()','full')}</div></section>`
}
function roomUpdate(n,d){
 if(net!==n||!d)return;
 if(d.closed)return roomFail(n,'서버를 찾을 수 없거나 서버가 종료되었습니다. 방장과 서버명을 확인하세요.');
 if(d.error){n.busy=false;clearTimeout(n.ack);if(!n.data)return roomFail(n,d.error);toast(d.error);return}
 if(d.same||d.version<n.version||d.version===n.version&&!n.recover)return;
 if(!Array.isArray(d.players)||!d.players[d.seat]||d.players.length>4)return;
 if(d.edition!==EDITION||d.game&&(d.game.edition!==EDITION||!decodeMissions(d.game,d.seat)))
  return roomFail(n,'게임 버전이나 미션 정보가 맞지 않습니다. 모두 최신 버전으로 새로고침한 뒤 다시 접속해 주세요.');
 clearTimeout(n.watch);clearTimeout(n.ack);
 const prev=n.data?.game,was=prev&&(prev.queue[0]?.who??prev.turn),first=!prev,fromLobby=first&&!!n.data;
 n.busy=false;n.recover=false;n.tries=0;if(nodeMode)n.host=d.seat===0;n.version=d.version;n.data=d;
 if(!d.game){if(modal)closeModal();lobby();return}
 const reset=first||prev.serial!==d.game.serial||prev.ps[prev.turn].e!==d.game.ps[d.game.turn].e||was!==(d.game.queue[0]?.who??d.game.turn);
 const preserve=modal&&reading&&!first&&!d.game.done;
 if(modal&&!preserve)closeModal(false);screen='play';syncMusic();document.body.className='play';viewer=d.seat;G=d.game;
 if(!E(focus)?.tiles.length||reset&&(!mapPinned||actor().id===viewer)){mapPinned=false;focus=actor().lost?7:actor().e}
 const started=prev?.briefing?.length&&!G.briefing?.length;
 if(!G.briefing?.length&&(first||started||was!==viewer&&actor().id===viewer))sound([330,495,660],.5);
 if(G.done)sound([262,330,392,523,659],.8);
 if(first){clearEffects(fromLobby?0:G.fx);resetMilestones()}
 render();
 if(!preserve&&(first||started||G.done||was!==viewer&&actor().id===viewer))scrollTo(0,0)
}
function onlinePaused(){return net&&(net.recover||net.data?.players.some(p=>!p.ai&&!p.online))}
function canAct(){return !G.briefing?.length&&!G.done&&!actor().ai&&actor().id===viewer&&!onlinePaused()}
function onlineInfo(){
 let n=net;
 popup('온라인 · '+n.title,`<p>내 자리 · P${viewer+1} ${esc(n.name)}</p>${n.data.players.map((p,i)=>`<div class="seat row">${pid({id:i})}${esc(p.name)}<small>${p.ai?'AI · '+levelText(p):p.online?'접속 중':'연결 대기'}</small></div>`).join('')}<p class="help">연결이 끊긴 참가자는 같은 기기에서 같은 닉네임으로 다시 참가할 수 있습니다. ${!nodeMode?'방장은 게임 탭을 닫지 마세요.':''}</p>${btn('계속 플레이','closeModal()','primary full')}${btn('연출 · '+FX.LEVELS[FX.level],'FX.next();onlineInfo()','full')}${btn(n.host?'서버 종료':'방 나가기','askLeave()','full')}`)
}
function roomCommand(msg){
 const n=net;if(!n||n.busy)return;
 if(msg.kind==='play'&&!canAct())return toast('현재 행동할 수 없습니다.');
 msg={...msg,version:n.version};n.busy=true;
 if(nodeMode){postRoom(n,msg);return}
 if(n.host){
  try{n.room.command(n.id,msg);broadcast(n)}catch(e){n.busy=false;toast(e.message)}
 }else{
  if(!sendChannel(n.link,msg))return retryGuest(n);
  n.ack=setTimeout(()=>{if(net===n&&n.busy)retryGuest(n)},8000)
 }
}
async function postRoom(n,msg){
 if(n!==net)return;
 if(msg.kind==="poll"){if(n.polling||n.busy)return;n.polling=true}
 clearTimeout(n.timer);
 try{
  const request=new AbortController(),timeout=setTimeout(()=>request.abort(),6500);
  let resp,d;
  try{
   resp=await fetch('room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...msg,title:n.title,id:n.id,edition:EDITION}),signal:request.signal});
   if(!resp.ok)throw Error();
   d=await resp.json()
  }finally{clearTimeout(timeout)}
  if(n!==net)return;
  if(msg.kind!=='poll')n.busy=false;n.tries=0;
  roomUpdate(n,d)
 }catch{
  if(net!==n)return;
  if(!n.data)return roomFail(n,'서버에 연결하지 못했습니다. 주소와 네트워크를 확인하세요.');
  n.busy=false;n.recover=true;if(++n.tries===1){toast('연결을 복구하고 있습니다.');if(n.data.game&&!n.data.game.done)render()}
 }
 if(msg.kind==="poll")n.polling=false;
 if(net===n){clearTimeout(n.timer);n.timer=setTimeout(()=>postRoom(n,{kind:'poll',version:n.recover?-1:n.version}),n.data?.game?900:1250)}
}
function sendChannel(c,msg){try{if(c?.open){c.send(msg);return true}}catch{}return false}
function broadcast(n){
 if(n!==net)return;
 roomUpdate(n,n.room.packet(n.id));
 for(let [id,c] of n.conns)sendChannel(c,n.room.packet(id));
 n.room.scheduleAI(()=>broadcast(n),()=>net===n&&n.host)
}
function acceptPeer(n,c){
 if(net!==n||!n.host||c.serialization!=='json'){c.close();return}
 let who=null;let idle=setTimeout(()=>{if(!who)c.close()},12000);
 c.on('data',m=>{
  if(net!==n||!m||typeof m!=='object')return;
  try{
   if(!who){
    if(m.kind!=='join')return;
    if(m.edition!==EDITION)throw Error('방장과 같은 버전으로 다시 접속해 주세요.');
    if(n.id===m.id)throw Error('방장과 다른 닉네임을 사용해 주세요.');
    n.room.enter(m.name,m.id,m.pin);
    clearTimeout(idle);who=m.id;let old=n.conns.get(who);n.conns.set(who,c);if(old&&old!==c)old.close();
   }else{
    if(n.conns.get(who)!==c)return;
    if(m.kind==='ping'){sendChannel(c,{pong:true});return}
    n.room.command(who,m);
    if(m.kind==='leave')n.conns.delete(who)
   }
   broadcast(n)
  }catch(e){sendChannel(c,{error:e.message});if(who)sendChannel(c,n.room.packet(who))}
 });
 function drop(){clearTimeout(idle);if(net!==n||!who||n.conns.get(who)!==c)return;n.conns.delete(who);n.room.presence(who,false);broadcast(n)}
 c.on('close',drop);c.on('error',drop)
}
function retryGuest(n){
 if(net!==n||n.host||n.retry)return;
 clearTimeout(n.watch);clearTimeout(n.wake);clearInterval(n.pulse);clearTimeout(n.ack);n.recover=true;n.busy=false;
 if(!n.data||++n.tries>5)return roomFail(n,n.data?'방장과의 연결이 끊겼습니다. 같은 이름으로 다시 참가하세요.':'방을 찾을 수 없습니다. 서버명과 암호를 확인하세요. 직접 연결할 수 없다면 배포 파일에 포함된 전용 서버를 이용하세요.');
 if(n.tries===1){toast('방장과 다시 연결하는 중입니다.');if(n.data.game&&!n.data.game.done)render()}
 n.retry=setTimeout(()=>{n.retry=null;connectGuest(n)},1800)
}
function connectGuest(n){
 if(net!==n)return;
 const old=n.link,c=n.peer.connect(n.address,{reliable:true,serialization:'json'});n.link=c;old?.close();
 n.watch=setTimeout(()=>{if(c===n.link)retryGuest(n)},15000);
 c.on('open',()=>{
  if(net!==n||c!==n.link)return;
  sendChannel(c,{edition:EDITION,kind:'join',name:n.name,pin:n.pin,id:n.id});
  n.last=Date.now();clearInterval(n.pulse);
  n.pulse=setInterval(()=>{if(net===n&&n.link===c){if(Date.now()-n.last>17000||!sendChannel(c,{kind:'ping'}))retryGuest(n)}},5000)
 });
 c.on('data',d=>{if(net!==n||c!==n.link)return;clearTimeout(n.wake);n.last=Date.now();if(!d?.pong)roomUpdate(n,d)});
 const drop=()=>{if(n.link===c)retryGuest(n)};
 c.on('error',drop);c.on('close',drop)
}
function openPeer(n){
 let p=n.peer=new Peer(n.host?n.address:undefined,{debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
 n.watch=setTimeout(()=>roomFail(n,'연결 서버가 응답하지 않습니다. 인터넷 연결을 확인하세요.'),20000);
 p.on('open',()=>{
  if(net!==n||n.data)return;clearTimeout(n.watch);
  if(n.host){n.room=new TimeRoom(n.title,n.pin);n.room.enter(n.name,n.id,n.pin);broadcast(n)}
  else connectGuest(n)
 });
 p.on('connection',c=>acceptPeer(n,c));
 p.on('disconnected',()=>{if(net===n&&!p.destroyed)setTimeout(()=>{if(n===net&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},1500)});
 p.on('error',e=>{
  if(net!==n)return;
  if(e.type==='unavailable-id')return roomFail(n,'이미 사용 중인 서버명입니다. 다른 이름을 선택하세요.');
  if(e.type==='peer-unavailable')return retryGuest(n);
  if(!n.data)return roomFail(n,'기기 연결 실패 · '+e.type+' / 인터넷이나 서버 설정을 확인하세요.');
  if(n.host)toast('일부 기기의 연결이 불안정합니다.');else if(!n.link?.open)retryGuest(n)
 })
}
window.addEventListener('beforeunload',e=>{if(net?.host&&!nodeMode&&net.data&&!net.data.game?.done){e.preventDefault();e.returnValue=''}});

function resumeRoom(){
 const n=net;
 if(!n||document.hidden||!n.data||n.data.game?.done)return;
 if(nodeMode){
  if(!n.busy&&!n.polling)postRoom(n,{kind:'poll',version:-1});
  return
 }
 if(n.peer?.disconnected&&!n.peer.destroyed){try{n.peer.reconnect()}catch{}}
 if(n.host){for(const [id,c] of n.conns)sendChannel(c,n.room.packet(id));return}
 if(n.retry||n.recover)return;
 if(!sendChannel(n.link,{kind:'ping'}))return retryGuest(n);
 // A suspended tab may retain an apparently open but dead data channel.
 clearTimeout(n.wake);
 n.last=Date.now();const wake=n.last;
 n.wake=setTimeout(()=>{if(net===n&&!document.hidden&&!n.recover&&n.last===wake)retryGuest(n)},7000)
}
document.addEventListener('visibilitychange',resumeRoom);
window.addEventListener('pageshow',e=>{if(e.persisted)resumeRoom()});
window.addEventListener('online',resumeRoom);
