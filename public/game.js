"use strict";
// ═══ online.js ═══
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
 <form novalidate onsubmit="event.preventDefault();connectRoom()">
 <div class="pair"><div><label for="roomname">서버명</label><input type="text" maxlength="24" id="roomname" placeholder="예: 별빛여행" value="${esc(roomForm.title||'')}"></div>
 <div><label for="nickname">내 닉네임</label><input type="text" maxlength="12" id="nickname"  value="${esc(roomForm.name||'')}"></div></div>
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
 if(prev&&!prev.done&&G.done)Wallet.netSettle();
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
// ═══ sfx.js ═══
// 효과음 — 음원 파일 없이 브라우저에서 바로 합성한다. SFX.play(이름), 연출은 SFX.scene(사건, 배속)
const SFX=(()=>{
 let ac=null,out,rev,dry,bus,noiseBuf,mode='ui',last={},lastAny=0;
 const R=Math.random;
 function init(c){
  ac=c||new(window.AudioContext||window.webkitAudioContext)();
  const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.003;cp.release.value=.18;out=ac.createGain();out.gain.value=.85;out.connect(cp).connect(ac.destination);
  const n=ac.sampleRate*2.2|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,3.2)*(i<400?i/400:1)}
  const cv=ac.createConvolver();cv.buffer=b;rev=ac.createGain();rev.gain.value=.5;rev.connect(cv).connect(out);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;newBus()
 }
 function newBus(){bus=ac.createGain();bus.connect(out);const s=ac.createGain();s.gain.value=1;bus.connect(s).connect(rev)}
 // ── 소리 재료 ──
 const env=(t,a,d,v)=>{const g=ac.createGain();g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(bus);return g};
 const osc=(t,f,d,v,o={})=>{const s=ac.createOscillator();s.type=o.type||'sine';s.frequency.value=f;s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.glide||d));if(o.det)s.detune.value=o.det;const g=env(t,o.a||.004,d,v);if(o.lp){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;l.frequency.setValueAtTime(o.lp,t);if(o.lp2)l.frequency.exponentialRampToValueAtTime(o.lp2,t+(o.a||.004)+d*.6);l.Q.value=o.q||.8;s.connect(l).connect(g)}else s.connect(g);s.start(t);s.stop(t+(o.a||.004)+d+.03)};
 const noi=(t,d,v,type,f,o={})=>{const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;const l=ac.createBiquadFilter();l.type=type;l.frequency.value=f;l.frequency.setValueAtTime(f,t);if(o.to)l.frequency.exponentialRampToValueAtTime(o.to,t+(o.a||.004)+d);l.Q.value=o.q||1;const g=env(t,o.a||.004,d,v);s.connect(l).connect(g);s.start(t,R()*1.5);s.stop(t+(o.a||.004)+d+.03)};
 const bell=(t,f,v=.16,d=1.4,p=[[1,1],[2.01,.55],[2.76,.4],[5.4,.22],[8.93,.1]])=>p.forEach(([m,g])=>f*m<16000&&osc(t,f*m,d/Math.sqrt(m),v*g));
 const coin=(t,v=.1,p=1)=>{const f=(2500+R()*900)*p;bell(t,f,v,.32,[[1,1],[1.48,.7],[2.31,.35]]);noi(t,.02,v*.7,'highpass',6000)};
 const thud=(t,v=.5,f=130)=>{osc(t,f,.28,v,{to:f*.32,glide:.16});noi(t,.05,v*.35,'lowpass',900)};
 const wood=(t,v=.3,f=520)=>{osc(t,f,.07,v,{type:'triangle',to:f*.7});noi(t,.03,v*.5,'bandpass',1900,{q:2})};
 const stone=(t,v=.35)=>{noi(t,.09,v,'bandpass',700+R()*500,{q:1.6});osc(t,190+R()*50,.08,v*.6,{to:90});noi(t+.012,.03,v*.4,'highpass',3500)};
 const paper=(t,v=.16)=>{noi(t,.09,v,'bandpass',3800,{to:1900,q:.8,a:.012});noi(t+.05,.03,v*.6,'highpass',5000)};
 const whoosh=(t,d,v,f1=300,f2=2400)=>{noi(t,d*.45,v,'bandpass',f1,{to:f2,q:1.1,a:d*.55})};
 const tick=(t,v=.16,hi=1)=>{noi(t,.012,v,'bandpass',hi?4200:2900,{q:5});osc(t,hi?2100:1500,.02,v*.5,{type:'square'})};
 const brass=(t,f,d,v=.12)=>{for(const x of[-7,6])osc(t,f,d,v,{type:'sawtooth',det:x,a:.03,lp:500,lp2:2600,q:1});osc(t,f/2,d,v*.6,{a:.03})};
 const pad=(t,fs,d,v=.05)=>fs.forEach(f=>{for(const x of[-8,7])osc(t,f,d*.65,v,{type:'sawtooth',det:x,a:d*.35,lp:900,lp2:2200})});
 const metal=(t,v=.3,f=310)=>{bell(t,f,v,.7,[[1,.7],[1.51,.8],[2.37,.7],[3.17,.5],[4.6,.35],[6.1,.2]]);noi(t,.04,v*.8,'bandpass',3200,{q:1.5})};
 const link=(t,v=.14)=>{bell(t,1300+R()*900,v,.09,[[1,1],[1.7,.7],[2.9,.5]]);noi(t,.02,v,'highpass',4500)};
 const zap=(t,d=.3,v=.3)=>{for(let i=0;i<7;i++)noi(t+i*d/7*(.7+R()*.5),.03,v*(1-i/9),'bandpass',1500+R()*4500,{q:2});osc(t,1800,d,v*.35,{type:'sawtooth',to:90,lp:5000});noi(t,d*1.6,v*.8,'lowpass',2200,{to:120})};
 const boom=(t,v=.7)=>{osc(t,95,1.1,v,{to:26,glide:.7});noi(t,.9,v*.8,'lowpass',1400,{to:70});noi(t,.12,v*.5,'highpass',2500)};
 const bub=(t,v=.12,f=500)=>osc(t,f,.07,v,{to:f*2.3,glide:.07});
 const ice=(t,v=.12)=>{bell(t,3200+R()*2600,v,.35,[[1,1],[1.34,.6],[2.1,.3]]);noi(t,.03,v,'highpass',7000)};
 const glass=(t,v=.2)=>{noi(t,.18,v*1.2,'highpass',3800);for(let i=0;i<11;i++)bell(t+R()*.4,2200+R()*5200,v*.35*(1-i/14),.22,[[1,1],[1.57,.5]])};
 const run=(t,fs,gap,f)=>fs.forEach((x,i)=>f(t+i*gap,x,i));
 const N={C3:130.8,D3:146.8,E3:164.8,G3:196,A3:220,C4:261.6,D4:293.7,E4:329.6,F4:349.2,G4:392,A4:440,B4:493.9,C5:523.3,D5:587.3,E5:659.3,F5:698.5,G5:784,A5:880,B5:987.8,C6:1046.5,E6:1318.5,G6:1568};
 // ── 상황별 효과음. t는 시작 시각, k는 배속에 맞춘 시간 배율, e는 사건 ──
 const S={
  twinkle:t=>{run(t,[N.E6,N.G6,N.C6*2,N.E6*2],.07,(x,f)=>bell(x,f,.035,.7))},roll:t=>{noi(t,.42,.12,'bandpass',420,{to:260,a:.06,q:.9});for(let i=0;i<5;i++)noi(t+i*.075,.02,.08,'highpass',2600)},
  turnTube:t=>{metal(t,.13,560);tick(t+.05,.08)},step:t=>{stone(t,.3);wood(t+.05,.14,260)},
  ...Object.fromEntries(['C5','D5','E5','G5','A5'].map((n,i)=>['bell'+i,t=>bell(t,N[n],.2,1.6)])),
  // 화면 조작
  tap:t=>{wood(t,.11,900)},
  open:t=>{paper(t,.12);osc(t+.03,N.E5,.12,.035,{type:'triangle'})},
  close:t=>{paper(t,.09);osc(t,N.C5,.1,.025,{type:'triangle',to:N.G4})},
  peek:t=>{paper(t,.07)},
  roar:t=>{osc(t,150,1.0,.34,{type:'sawtooth',to:52,glide:.85,a:.07,lp:620});osc(t+.02,97,1.1,.3,{type:'square',to:38,glide:.9,a:.09,lp:420});noi(t,1.0,.3,'bandpass',520,{to:170,q:1.2,a:.08})},
  deny:t=>{osc(t,185,.11,.13,{type:'square',lp:900});osc(t+.13,147,.17,.13,{type:'square',lp:800})},
  select:t=>{tick(t,.09);osc(t,N.A5,.09,.05,{type:'triangle'})},
  // 내 차례와 알림
  start:t=>{run(t,[N.C4,N.G4,N.C5,N.E5],.12,(x,f)=>bell(x,f,.09,1.1));tick(t,.12);tick(t+.24,.12,0)},
  turn:t=>{bell(t,N.G5,.1,1);bell(t+.13,N.C6,.12,1.4)},
  alert:t=>{for(const x of[0,.17,.34])brass(t+x,N.D4,.09,.09);thud(t,.3,110)},
  award:t=>{run(t,[N.E5,N.G5,N.B5],.08,(x,f)=>bell(x,f,.08,.8))},
  // 기본 행동
  move:t=>{wood(t,.3,430);wood(t+.17,.24,380)},
  coins:t=>{coin(t,.11);coin(t+.08,.1);coin(t+.17,.12);noi(t,.25,.03,'highpass',6500)},
  draw:t=>{paper(t,.2);paper(t+.14,.2)},
  clean:t=>{for(let i=0;i<6;i++)bub(t+i*.05,.09,420+R()*500);whoosh(t,.5,.05,900,5000);bell(t+.3,N.E6,.05,.9)},
  bid:t=>{coin(t,.09,.8);stone(t+.1,.42);thud(t+.1,.35,150)},
  end:t=>{tick(t,.2);tick(t+.2,.2,0);osc(t+.2,N.G4,.3,.05,{type:'triangle',to:N.D4})},
  // 연출: 카드
  cast:(t,k,e)=>{whoosh(t,.5*k,.13,500,2600);paper(t+.38*k,.2);const y=e?.ty;if(y==='방해'){brass(t+.45*k,N.D3,.5,.09);osc(t+.45*k,N.D3*1.414,.5,.06,{type:'sawtooth',lp:700})}else if(y?.includes('방어')){metal(t+.45*k,.1,420)}else run(t+.45*k,[N.C5,N.E5,N.A5],.07,(x,f)=>bell(x,f,.07,.9))},
  round:(t,k,e)=>{for(let i=0;i<4;i++)tick(t+i*.16*k,.13,i%2);bell(t+.1,N.C4,.15,2.4);if(e?.e!=null)S.open_(t+.62*k,k);else bell(t+.6*k,N.G4,.12,2)},
  open_:(t,k)=>{for(let i=0;i<9;i++)link(t+i*.055*k,.09);noi(t,.55*k,.16,'lowpass',500,{a:.05});thud(t+.58*k,.35,100);run(t+.6*k,[N.G4,N.C5,N.E5],.06,(x,f)=>bell(x,f,.07,1.2))},
  hit:(t,k)=>{whoosh(t+.36*k,.3*k,.12,400,3000);zap(t+.66*k,.26,.34);stone(t+.82*k,.5);thud(t+.8*k,.6,120);for(let i=0;i<5;i++)stone(t+(.95+i*.07)*k,.16)},
  lock:(t,k)=>{for(let j=0;j<2;j++)for(let i=0;i<8;i++)link(t+(.32+j*.17+i*.025)*k,.13);metal(t+.88*k,.38,230);thud(t+.88*k,.45,110)},
  jail:(t,k)=>{noi(t+.36*k,.26*k,.12,'bandpass',900,{to:300,a:.03});metal(t+.64*k,.46,170);boom(t+.64*k,.34);for(const x of[.75,.85])metal(t+x*k,.09,430)},
  freeze:(t,k)=>{whoosh(t+.3*k,.6*k,.09,6000,1500);for(let i=0;i<13;i++)ice(t+(.36+i*.05+R()*.03)*k,.09);noi(t+.4*k,.5,.09,'highpass',5500);osc(t+.5*k,1400,.8,.04,{to:350})},
  rob:(t,k)=>{for(let i=0;i<8;i++)tick(t+(.35+i*.07-i*i*.002)*k,.17,i%2);whoosh(t+.6*k,.6*k,.2,2600,300);osc(t+.95*k,N.A4,.4,.1,{type:'triangle',to:N.A3})},
  plunder:(t,k)=>{for(let i=0;i<5;i++){coin(t+(.58+i*.11)*k,.12,1-i*.05)}whoosh(t+.6*k,.7*k,.12,1800,500);osc(t+1.1*k,N.E4,.3,.07,{type:'square',lp:900,to:N.C4})},
  forget:(t,k)=>{paper(t+.32*k,.16);noi(t+.7*k,.9*k,.17,'bandpass',900,{q:.6,a:.12});for(let i=0;i<16;i++)noi(t+(.74+R()*.8)*k,.012,.18*R()+.05,'highpass',2600)},
  trans:(t,k)=>{for(let i=0;i<14;i++)bub(t+(.4+i*.07)*k,.13,150+R()*260);osc(t+.4*k,110,1.1,.12,{type:'sawtooth',lp:380,to:70});noi(t+.4*k,1,.07,'lowpass',600,{a:.2})},
  bomb:(t,k)=>{noi(t,.5*k,.13,'highpass',4000);for(let i=0;i<5;i++)tick(t+i*.1*k,.16,1);boom(t+.58*k,.8);for(let i=0;i<8;i++)stone(t+(.75+R()*.7)*k,.14)},
  push:(t,k)=>{whoosh(t+.3*k,.35*k,.2,300,1500);thud(t+.68*k,.6,140);wood(t+.85*k,.3,330);wood(t+.98*k,.22,300)},
  block:(t,k)=>{for(let i=0;i<14;i++)link(t+(.26+i*.024)*k,.12);metal(t+.8*k,.4,260);stone(t+.8*k,.3)},
  guard:(t,k)=>{whoosh(t+.4*k,.28*k,.12,500,2200);metal(t+.67*k,.42,392);bell(t+.68*k,N.G4,.13,2);bell(t+.68*k,N.D5,.09,1.8)},
  fort:(t,k)=>{for(let i=0;i<4;i++)stone(t+(.3+i*.11)*k,.34);thud(t+.72*k,.5,120);metal(t+.74*k,.2,330);bell(t+.76*k,N.C5,.09,1.3)},
  seize:(t,k,e)=>{const a=e?.v>=0?1.11:.69;whoosh(t+(a-.38)*k,.38*k,.2,700,2600);thud(t+a*k,.65,115);stone(t+a*k,.35);for(let i=0;i<4;i++)noi(t+(a+.1+i*.08)*k,.05,.08,'bandpass',1200,{q:.7});brass(t+(a+.1)*k,N.G4,.12,.1);brass(t+(a+.26)*k,N.C5,.4,.12)},
  // 연출: 시간
  warp:(t,k)=>{osc(t+.2*k,70,1.3*k,.22,{to:300,a:.3});whoosh(t+.25*k,1.25*k,.26,180,4200);for(let i=0;i<22;i++)tick(t+(1.5+1.9*Math.pow(i/22,.62))*k,.10+.06*i/22,i%2);noi(t+1.45*k,1.95*k,.13,'bandpass',500,{to:2800,a:.5*k,q:.7});pad(t+1.5*k,[N.D3,N.A3,N.E4],2*k,.022);osc(t+1.5*k,220,1.9*k,.05,{to:880,a:.8*k,type:'triangle'});noi(t+3.45*k,.3,.24,'highpass',2000,{to:500});thud(t+4.85*k,.6,120);wood(t+4.86*k,.3,300);run(t+4.95*k,[N.A4,N.D5,N.A5],.08,(x,f)=>bell(x,f,.09,1.5))},
  exile:(t,k)=>{brass(t,N.D3,.3,.13);S.warp(t+.05,k);osc(t+.2*k,900,1,.09,{type:'sawtooth',to:120,lp:1600})},
  rule:(t,k)=>{thud(t+.3*k,.3,140);whoosh(t+.35*k,.3*k,.16,600,2000);thud(t+.64*k,.65,100);run(t+.95*k,[N.C4,N.G4,N.C5],.12,(x,f)=>brass(x,f,.14,.12));for(const f of[N.C5,N.E5,N.G5])brass(t+1.34*k,f,.75,.075);for(let i=0;i<9;i++)bell(t+(1.1+R()*.8)*k,1800+R()*2600,.035,.6);bell(t+1.34*k,N.C6,.1,2)},
  revise:(t,k)=>{pad(t,[N.C3,N.G3,N.D4],3.6*k,.026);thud(t+.75*k,.45,110);for(let i=0;i<9;i++){bell(t+(.8+i*.19)*k,[N.D4,N.E4,N.G4,N.A4,N.C5,N.D5,N.E5,N.G5,N.A5][i],.075,1.1);noi(t+(.8+i*.19)*k,.16,.06,'bandpass',1200+i*420,{q:2,a:.05})}for(let i=0;i<10;i++)tick(t+(.8+i*.17)*k,.08,i%2)},
  protect:(t,k)=>{S.guard(t,k);run(t+.7*k,[N.C5,N.G5,N.C6],.1,(x,f)=>bell(x,f,.08,1.8))},
  stasis:(t,k)=>{S.freeze(t,k);for(let i=0;i<8;i++)tick(t+(.2+i*.1+i*i*.022)*k,.18-.015*i,i%2)},
  restore:(t,k)=>{for(let i=0;i<20;i++)tick(t+(1.35-1.3*Math.pow(i/20,.6))*k,.12,i%2);whoosh(t,1.4*k,.2,3200,500);run(t+.1*k,[N.A5,N.E5,N.C5,N.A4,N.E4],.2*k,(x,f)=>osc(x,f,.18,.08,{a:.14,type:'triangle'}));bell(t+1.45*k,N.A4,.14,1.8)},
  retile:(t,k,e)=>{const n=e?.ks?.length||6;for(let i=0;i<n;i++){whoosh(t+(.2+i*.09)*k,.16,.07,900,2200);stone(t+(.56+i*.09)*k,.42)}bell(t+(.7+n*.09)*k,N.E5,.08,1)},
  neutral:(t,k,e)=>{const n=Math.max(1,e?.ks?.length||1);for(let i=0;i<n;i++){osc(t+(.3+i*.3)*k,N.G4,.42,.13,{type:'sawtooth',to:N.G3*.7,lp:1100});noi(t+(.3+i*.3)*k,.3,.1,'lowpass',1600,{to:200});stone(t+(.36+i*.3)*k,.24)}},
  butterfly:(t,k)=>{for(let i=0;i<20;i++)noi(t+i*.075*k,.03,.06+.04*(i%2),'bandpass',1500,{q:.8,a:.012});run(t+.2*k,[N.E6,N.C6,N.G5,N.B5,N.E6,N.G6],.21*k,(x,f)=>bell(x,f,.05,.9))},
  gift:(t,k)=>{osc(t,900,.42*k,.05,{to:260});thud(t+.48*k,.42,150);run(t+.55*k,[N.C5,N.E5,N.G5,N.C6,N.E6],.075,(x,f)=>bell(x,f,.085,1.1));for(let i=0;i<4;i++)coin(t+(.7+i*.08)*k,.06)},
  flow:(t,k)=>{noi(t+.3*k,1.1*k,.3,'lowpass',400,{to:1800,a:.5*k});noi(t+.7*k,.9*k,.16,'bandpass',2600,{to:700,a:.2});for(let i=0;i<10;i++)bub(t+(.6+R()*1.1)*k,.09,260+R()*500);osc(t+.4*k,330,1.2*k,.06,{to:110,type:'triangle'})},
  split:(t,k)=>{zap(t+.24*k,.2,.24);glass(t+.27*k,.15);boom(t+.27*k,.35);run(t+.35*k,[N.C5,N.E5,N.G5],.1,(x,f)=>bell(x,f,.09,1.6));run(t+.4*k,[N.D4+8,N.F5-6,N.A5],.1,(x,f)=>bell(x,f*1.003,.06,1.6))},
  cataclysm:(t,k)=>{noi(t,2*k,.3,'lowpass',140,{a:.4*k});osc(t,48,2*k,.32,{a:.3,to:36});boom(t+.62*k,.55);for(let i=0;i<5;i++){thud(t+(.75+i*.2)*k,.4,90+i*14);stone(t+(.78+i*.2)*k,.32);whoosh(t+(.62+i*.2)*k,.16,.08,700,1900)}brass(t+1.75*k,N.D3,.9,.12);brass(t+1.75*k,N.D3*1.2,.9,.08)},
  collapse:(t,k)=>{noi(t,1.6*k,.16,'lowpass',170,{a:.5});for(const[i,x]of[.88,1.22,1.56].entries()){noi(t+x*k,.06,.35+.1*i,'highpass',1800);for(let j=0;j<5;j++)noi(t+(x+.03+R()*.14)*k,.014,.2,'bandpass',2200+R()*2500,{q:3});stone(t+x*k,.3)}glass(t+1.92*k,.34);boom(t+1.92*k,.7);noi(t+2.4*k,1*k,.2,'bandpass',3000,{to:120,a:.12,q:1.2});osc(t+2.4*k,520,1*k,.11,{to:38});thud(t+3.45*k,.6,70)},
  boost:(t,k)=>{for(let i=0;i<14;i++)tick(t+Math.pow(i/14,.65)*.75*k,.14,i%2);osc(t+.05,N.C4,.7*k,.07,{to:N.C6,type:'triangle',a:.1});bell(t+.72*k,N.C6,.12,1);bell(t+.82*k,N.E6,.1,1)},
  pure:(t,k)=>{for(let i=0;i<15;i++)bub(t+(.2+i*.055)*k,.08,380+R()*800);noi(t+.2*k,.9*k,.07,'bandpass',1800,{to:5200,a:.3,q:.7});run(t+.5*k,[N.G5,N.C6,N.E6,N.G6],.11,(x,f)=>bell(x,f,.06,1.4))},
  gain:(t,k,e)=>{const n=Math.min(12,e?.n||5);for(let i=0;i<n;i++)coin(t+(.42+i*.07)*k,.12);noi(t+.4*k,.5,.04,'highpass',6500);bell(t+(.5+n*.07)*k,N.G5,.08,.8)},
  lost:(t,k)=>{osc(t,420,1.9*k,.16,{to:46,type:'triangle'});pad(t,[N.D3*.5,N.A3*.5,N.D3*1.06],2.4*k,.045);noi(t,1.9*k,.12,'bandpass',900,{to:160,a:.3,q:.8});for(const x of[.5,1,1.5])bell(t+x*k,N.D4*.94,.05,1.4)},
  rest:(t,k)=>{for(let i=0;i<4;i++)tick(t+i*.35*k,.13,i%2);pad(t,[N.D3,N.A3*.94],1.5*k,.024)},
  return:(t,k)=>{whoosh(t,.9*k,.22,250,3600);osc(t+.1*k,180,.8*k,.09,{to:720,type:'triangle',a:.3});thud(t+1.35*k,.55,125);run(t+1.4*k,[N.C5,N.G5,N.C6],.09,(x,f)=>bell(x,f,.1,1.6))},
  // 연출: 업적과 마무리
  feat:(t,k)=>{whoosh(t+.2*k,.36*k,.12,500,1800);metal(t+.56*k,.2,520);run(t+.62*k,[N.G4,N.C5,N.E5],.13,(x,f)=>brass(x,f,.15,.12));for(const f of[N.C5,N.E5,N.G5])brass(t+1.05*k,f,1,.08);for(let i=0;i<12;i++)bell(t+(1+R()*1.2)*k,1700+R()*3000,.03,.7)},
  mission:(t,k)=>{metal(t+.56*k,.16,470);run(t+.6*k,[N.F4,N.A4,N.C5,N.F5],.12,(x,f)=>brass(x,f,.16,.11));bell(t+1.08*k,N.F5,.13,2.4);bell(t+1.08*k,N.C6,.09,2.2)},
  family:(t,k)=>{run(t+.5*k,[N.C5,N.D5,N.E5,N.G5,N.A5,N.C6],.09,(x,f)=>bell(x,f,.1,1.5));pad(t+.5*k,[N.C4,N.E4,N.G4],1.5*k,.03)},
  goal:(t,k)=>{paper(t+.1*k,.2);stone(t+.98*k,.32);paper(t+1.1*k,.24);run(t+1.3*k,[N.C5,N.E5,N.G5,N.C6],.11,(x,f)=>bell(x,f,.11,1.8));for(const f of[N.C4,N.G4,N.E5])brass(t+1.75*k,f,1,.075)},
  honor:(t,k)=>{whoosh(t+.2*k,.36*k,.14,420,2200);metal(t+.56*k,.24,430);thud(t+.56*k,.3,110);run(t+.66*k,[N.C4,N.G4,N.C5,N.E5,N.G5],.12,(x,f)=>brass(x,f,.18,.11));for(const f of[N.C4,N.E4,N.G4,N.C5])brass(t+1.34*k,f,1.3,.07);for(let i=0;i<18;i++)bell(t+(1.3+R()*1.4)*k,1500+R()*3400,.03,.8)},
  // 상자 뚜껑이 미끄러져 열리고 빛이 새어 나온다
  box:(t,k)=>{noi(t+.72,.62,.2,'bandpass',900,{to:2100,q:.7,a:.12});noi(t+.75,.5,.1,'highpass',3200,{a:.1});thud(t+1.36,.24,150);whoosh(t+1.3,1.2,.2,260,1800);run(t+1.55,[N.C5,N.E5,N.G5,N.C6,N.E6,N.G6],.24,(x,f)=>bell(x,f,.07,1.8));pad(t+1.5,[N.C4,N.E4,N.G4,N.C5],2.2,.035);whoosh(t+2.9,.9,.26,300,3600);bell(t+3.55,N.C4,.2,2.6)},
  finale:(t,k)=>{bell(t,N.C3*.75,.3,3.4,[[1,1],[1.49,.7],[2.01,.6],[2.7,.45],[3.9,.3],[5.2,.2]]);boom(t,.35);bell(t+1.1*k,N.C3*.75,.24,3,[[1,1],[1.49,.7],[2.01,.6],[2.7,.45],[3.9,.3]]);for(let i=0;i<6;i++)tick(t+(.5+i*.25)*k,.1,i%2)}
 };
 const ready=()=>{if(!volume||document.hidden)return false;try{if(!ac)init();if(ac.state==='suspended'){ac.resume()}return ac.state!=='closed'}catch{return false}};
 function play(n,o={}){
  if(!S[n]||!ready())return;const now=performance.now();if(now-(last[n]||0)<70)return;last[n]=now;if(n!=='tap')lastAny=now;
  const b=bus,vol=(o.v??1)*(LOUD[n]||1);if(vol!==1){const g=ac.createGain();g.gain.value=vol;g.connect(b);bus=g}
  try{S[n](ac.currentTime+.012+(o.delay||0),1/(o.speed||1),o.e)}catch(e){console.error(e)}bus=b
 }
 const LOUD={jail:.55,lock:.65,guard:.6,protect:.6,block:.62,bomb:.8,collapse:.8,tap:2.6,open:2.2,close:2,peek:2.2,select:3.2,deny:1.5,roar:1.2,start:1.7,turn:1.7,alert:1.9,award:1.5,move:1.7,coins:1.7,draw:2,clean:2.2,bid:1.4,end:2.2,cast:1.5,rob:1.7,trans:1.6,freeze:1.4,stasis:1.4,butterfly:2,flow:2,lost:1.7,rest:2,neutral:1.6,restore:1.4,pure:1.5,plunder:1.3,forget:1.6,gain:1.4,boost:1.5};
 const nameOf=e=>e.t==='curse'?e.kind:e.t==='open'?'open_':e.t==='guard'&&e.set?'fort':e.t==='ward'?'guard':e.t;
 return{
  play,scene:(e,speed=1,o={})=>play(nameOf(e),{...o,speed,e:e.t==='cast'?{...e,ty:D.find(d=>d.key===e.c)?.type}:e}),
  // 장면을 건너뛰면 남은 소리도 바로 줄인다
  cut(){if(!ac)return;const b=bus;b.gain.cancelScheduledValues(ac.currentTime);b.gain.setTargetAtTime(0,ac.currentTime,.035);setTimeout(()=>b.disconnect(),400);newBus()},
  tap(){setTimeout(()=>{if(performance.now()-lastAny>60)play('tap')},25)},
  // 브라우저가 소리를 허용할 때만 낸다. 막혀 있으면 나중에 뒤늦게 나지 않도록 넘어간다
  box(at=0){try{if(!volume)return;if(!ac)init();ac.resume();setTimeout(()=>{if(ac.state==='running'&&Intro.on)play('box',{delay:Math.max(-.01,-at)})},50)}catch{}},
  unlock(){if(volume)try{if(!ac)init();if(ac.state==='suspended')ac.resume()}catch{}},
  names:()=>Object.keys(S),_test:(c,n,e)=>{const keep=[ac,out,rev,bus,noiseBuf];init(c);{const g=ac.createGain();g.gain.value=LOUD[n]||1;g.connect(bus);bus=g}S[n](.02,1,e);[ac,out,rev,bus,noiseBuf]=keep}
 }
})();
for(const t of['pointerdown','touchend','keydown'])document.addEventListener(t,()=>SFX.unlock(),{capture:true,passive:true});
document.addEventListener('click',e=>{const b=e.target.closest?.('button,summary,a');if(b&&!b.disabled)SFX.tap()},true);
document.addEventListener('change',e=>{if(e.target.matches?.('select,input[type=number]'))SFX.play('select')},true);
// ═══ fx.js ═══
// ── 그림 창고: art.js와 scenes.js가 내려받아지는 대로 채워진다 ──
const SEAT=['#35b8aa','#f0a040','#a681e6','#ec5f77'];
const pictures={},BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function art(n){
 n=String(n);let m;
 if(/^\d+$/.test(n))n='c'+n;
 else if(m=/^t(\d+)$/.exec(n))n='reg'+(m[1]%5*4+Math.floor(m[1]/5)%4);
 else if(m=/^e(\d+)$/.exec(n))n='mid'+m[1]%8+'_'+Number(m[1]>7);
 else if(m=/^branch(\d+)-(\d)$/.exec(n))n='mid'+(+m[1]+8)+'_'+m[2];
 return pictures[n]||BLANK+'#'+n
}
function artPack(pack){
 for(const n in pack){
  const b=atob(pack[n]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
  pictures[n]=URL.createObjectURL(new Blob([a],{type:'image/webp'}));
  if(n.startsWith('u_')||n==='room')document.documentElement.style.setProperty('--'+n,`url("${pictures[n]}")`)
 }
 document.querySelectorAll('img[src^="data:image/gif"]').forEach(i=>{const n=i.getAttribute('src').split('#')[1];if(n&&pictures[n])i.src=pictures[n]})
}
// 연출 — 사건 하나당 장면 하나. FX.play(사건목록)으로 재생한다.
const FX = (() => {
  const INK = '#0a1220', CREAM = '#f6e7c8'
  const yearText = y => y < 0 ? '기원전 ' + -Math.round(y) : '서기 ' + Math.round(y)
  const imgs = {}
  const img = n => imgs[n] || (imgs[n] = Object.assign(new Image(), { src: art(n) }))
  const LITE_ = matchMedia('(pointer: coarse)').matches
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  let speed = 1, root, stage, cv, g, dpr, W, H, tok, loop = null, last = 0
  const SKIP = {}
  const q = (s, e = stage) => e.querySelector(s)
  const el = (cls, html = '', st = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = st; return d }
  const put = (cls, html, st, to = stage) => to.appendChild(el(cls, html, st))
  const pic = (n, cls = '', st = '') => `<img class="${cls}" src="${art(n)}" alt="" style="${st}" draggable="false">`
  // 받침에 맞춘 조사: 일·삼은 받침이 있고 이·사는 없다
  
  let cur, prev
  const E = u => cur.es[u]
  const pos_ = u => cur.path.indexOf(u)
  const eraName = e => eraTitle(e), poster = e => posterKey(e)
  const YEAR = [-2500, 100, 750, 1300, 1650, 1850, 2000, 2150]
  const eraYear = e => { if (e.branch == null) return YEAR[e.id]; const i = pos_(e.id); let a = i, b = i; while (a > 0 && cur.path[a] > 7) a--; while (b < cur.path.length - 1 && cur.path[b] > 7) b++; const ya = YEAR[cur.path[a]] ?? -2500, yb = YEAR[cur.path[b]] ?? 2150; return ya + (yb - ya) * (i - a) / Math.max(1, b - a) }
  const isPast = (b, a) => pos_(b.id) < pos_(a.id)
  const now22 = () => E(7), alive = () => cur.path.map(E).filter(e => e.inPlay && !e.destroyed)
  const unK = k => { const [e, x] = k.split(':').map(Number); return { e: E(e), pos: x } }
  const card = c => { const d = CARD[c]; return { id: c, name: d.name, text: d.desc, type: TYPE[d.type] || 'spec' } }
  const CARD = {}; D.forEach(d => { CARD[d.key] ??= d })
  const TYPE = { 방해: 'jam', 특수: 'spec', '즉시 방어': 'inst', '사전 방어': 'set', 워프: 'warp', 시간대: 'warp', '미래 개변': 'rev' }
  const who = i => cur.ps[i].name === '나' ? '나' : cur.ps[i].name
  const COL = SEAT, LITE = ['#a8f0e6', '#ffdba8', '#dcc4ff', '#ffb8c0']
  // 한 시대를 화면 가득
  const scene = e => `<div class="scene">${pic(poster(e))}</div>`
  const pawn = (i, cls = '', st = '') => pic('pawn' + i, 'pawn ' + cls, st)

  // 시간 제어: 건너뛰면 모든 대기가 즉시 끊긴다
  const wait = ms => new Promise((ok, no) => { const t = tok; if (t.dead) return no(SKIP); const id = setTimeout(ok, ms / speed); t.kill.push(() => { clearTimeout(id); no(SKIP) }) })
  const go = (e, kf, ms, o = {}) => { const a = e.animate(kf, { duration: ms / speed, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both', ...o, delay: (o.delay || 0) / speed }); return a }
  const shake = (amt = 10, ms = 380) => { if (!calm) go(stage, Array.from({ length: 9 }, (_, i) => ({ transform: i === 8 ? 'none' : `translate(${(Math.random() - .5) * amt * 2 * (1 - i / 8)}px,${(Math.random() - .5) * amt * 2 * (1 - i / 8)}px)` })), ms, { easing: 'linear', fill: 'none' }) }
  const draw = f => { const t0 = performance.now(), t = tok; cancelAnimationFrame(loop); last = t0; const step = n => { if (t.dead) return; const dt = Math.min(50, n - last) / 1000 * speed; last = n; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); if (f((n - t0) / 1000 * speed, dt) !== false) loop = requestAnimationFrame(step) }; loop = requestAnimationFrame(step) }
  const still = () => { cancelAnimationFrame(loop); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height) }
  const size = () => { dpr = Math.min(LITE_ ? 1.25 : 2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr }
  const u = () => Math.min(innerWidth / 1280, innerHeight / 720) // 장면 기준 배율
  // 하단 표제: 인쇄된 표처럼
  const title = (big, small = '', c = '#ff7a5c') => { const o = q('.fx-title'); if (o) o.remove(); const t = put('fx-title', `<b style="--c:${c}">${big}</b>${small ? `<i>${small}</i>` : ''}`); go(t, [{ transform: 'translate(-50%,140%)' }, { transform: 'translate(-50%,0)' }], 420); return t }
  const stamp = (txt, c, st) => { const s = put('fx-stamp', txt, `--c:${c};${st}`); go(s, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(3) rotate(4deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-9deg)' }], 260, { easing: 'cubic-bezier(.6,0,1,1)' }); return s }

  // 종잇조각·톱니 입자
  function burst(n, x, y, cols, o = {}) {
    const list = Array.from({ length: calm ? n / 4 | 0 : n }, () => { const a = o.dir === undefined ? Math.random() * 6.283 : o.dir + (Math.random() - .5) * (o.arc || 1), v = (o.v || 420) * (.3 + Math.random()); return { x: x + (Math.random() - .5) * (o.w || 0), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), r: Math.random() * 6, w: (Math.random() - .5) * 12, s: (o.s || 9) * (.5 + Math.random()), c: cols[Math.random() * cols.length | 0], k: Math.random() < .25, life: (o.life || 1.6) * (.6 + Math.random() * .6) } })
    return dt => { g.save(); g.lineCap = 'round'; for (const p of list) { p.life -= dt; if (p.life <= 0) continue; p.vy += (o.g ?? 700) * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; const al = Math.min(1, p.life * 2.4); g.globalCompositeOperation = 'lighter'; const v = Math.min(.09, 44 / (Math.hypot(p.vx, p.vy) + 1)); g.globalAlpha = al * .22; g.strokeStyle = p.c; g.lineWidth = p.s * .7; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * v, p.y - p.vy * v); g.stroke(); g.globalAlpha = al; g.lineWidth = p.s * .2; g.stroke(); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(p.x, p.y, p.s * .2, 0, 7); g.fill() } g.restore() }
  }
  const BRASS = ['#f3cf7a', '#c8923a', CREAM, '#ff7a5c']


  const drop = (el, ms = 300) => go(el, [{ transform: 'translate(-50%,-50%) scale(3.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], ms, { easing: 'cubic-bezier(.7,0,1,1)' })
  const rise = (el, ms = 420) => go(el, [{ transform: 'translate(-50%,-50%) scale(.8)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], ms)
  const side = (i, s) => { const e = put('fx-side ' + s, pawn(i)); go(e, [{ transform: `translateX(${s === 'l' ? -60 : 60}vw)` }, { transform: 'none' }], 380); return e }
  const spark = (n, x, y, c, o) => { const b = burst(n, x, y, c, o); draw((t, dt) => b(dt)) }
  const chains = async (as, st = '') => { for (const [k, a] of as.entries()) { const c = put('fx-chain', pic('p_chain') + pic('p_chain') + pic('p_chain') + pic('p_chain'), `transform:translate(-50%,-50%) rotate(${a}deg);${st}`); go(c, [{ clipPath: k % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 220, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(130); shake(5, 140) } }
  const TC = { jam: '#ff7a5c', spec: '#5fe0cc', inst: '#7fb4ff', set: '#a9c0e0', warp: '#6fd6ff', rev: '#e39af0' }
  const cardFace = c => `<div><div class="cback">${pic('medal0')}</div><div class="face">${playCard(c)}</div></div>`
  // 카드를 들어 보인다
  async function show(c, i, small) {
    const d = card(c), r = put('fx-rays', '', `--c:${TC[d.type] || '#c8923a'}`); go(r, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(30deg)' }], 1500)
    const f = put('fx-show', cardFace(c)); go(f, [{ transform: 'translate(-50%,-50%) translateY(80vh) rotate(14deg)' }, { transform: 'translate(-50%,-50%) rotate(-2deg)' }], 460); go(f.firstChild, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg)' }], 520, { delay: 120 })
    if (i !== undefined) side(i, 'l'); await wait(420); title(d.name, d.text, TC[d.type]); await wait(small ? 750 : 1050); return [f, r]
  }
  // 번개: a에서 b로
  function lightning(ax, ay, bx, by, parts) {
    let bolt = null, seed = -1
    draw((t, dt) => {
      const k = t * 9 | 0
      if (t < .55) {
        if (k !== seed) { seed = k; bolt = Array.from({ length: 9 }, (_, n) => { const f = n / 8, z = n && n < 8 ? (n % 2 ? 1 : -1) * (26 + Math.random() * 34) * u() * 1.3 : 0, d = Math.hypot(bx - ax, by - ay); return [ax + (bx - ax) * f - (by - ay) / d * z, ay + (by - ay) * f + (bx - ax) / d * z] }) }
        const tip = Math.min(1, t * 7), pts = bolt.slice(0, Math.max(2, Math.ceil(bolt.length * tip))), w = 15 * u() + 5
        for (const [c, e] of [['rgba(255,120,40,.35)', 16], ['#ff9a3c', 0], ['#fff2c8', -w * .4]]) { g.beginPath(); pts.forEach(([x, y], n) => g.lineTo(x - (w + e) * .5 * (1 - n / 11), y - (w + e) * (1 - n / 11))); [...pts].reverse().forEach(([x, y], n) => { const j = pts.length - 1 - n; g.lineTo(x + (w + e) * .5 * (1 - j / 11), y + (w + e) * (1 - j / 11)) }); g.closePath(); g.fillStyle = c; g.fill() }
      }
      if (t > .14) parts(dt)
    })
  }
  const tileBig = (k, n) => { const { e, pos } = unK(k); const p = put('fx-tile', pic(pos < 6 ? 'reg' + placeId(e.tiles[pos]) : midKey(e)) + (n === undefined ? '' : `<b class="big">${n}</b>`)); rise(p); return p }
  const placeOf = k => { const { e, pos } = unK(k); return eraName(e) + ' ' + (pos > 5 ? '중앙' : place(e.tiles[pos])) }
  const smoke = (x, y, dir = -1) => { const l = Array.from({ length: calm ? 10 : 34 }, () => ({ x: x + (Math.random() - .5) * 160, y: y + (Math.random() - .5) * 60, r: 14 + Math.random() * 40, v: 40 + Math.random() * 120, c: ['#c08af0', '#54246e', '#a878c8', '#33125a'][Math.random() * 4 | 0], d: Math.random() * .4 })); draw((t, dt) => l.forEach(p => { if (t < p.d) return; p.y += p.v * dir * dt; const a = Math.max(0, 1 - (t - p.d) / 1.4); if (!a) return; const X = p.x + Math.sin(t * 3 + p.r) * 12, R = p.r * 1.9 * (.6 + (1 - a) * .9), q = g.createRadialGradient(X, p.y, 0, X, p.y, R); q.addColorStop(0, p.c); q.addColorStop(1, p.c + '00'); g.globalAlpha = a * .8; g.fillStyle = q; g.beginPath(); g.arc(X, p.y, R, 0, 7); g.fill(); g.globalAlpha = 1 })) }
  const pan = (l, cls = '') => put('fx-pan ' + cls, l.map(e => `<div class="${e.tiles.length ? '' : 'hid'}">${pic(poster(e), 'old')}${pic(poster(e), 'new')}<span>${eraName(e)}</span></div>`).join(''), `--n:${l.length};--m:${Math.ceil(l.length / 2)}`)
  const boardBig = e => { const f = put('fx-full dim', scene(e)); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); return put('fx-hex', board(e, { ps: cur.ps }), '', f) }

  const SC = {
    // 라운드 시작과 시대 공개: 닫힌 셔터가 열린다
    async round({ r, e, order }) {
      if (e) { const x = E(e), f = put('fx-poster', pic(poster(x)) + '<i class="sh a"></i><i class="sh b"></i>'); rise(f); title(`${r}라운드`, '시간선이 열립니다', '#ffd890'); await wait(620); shake(5, 200); go(q('.a', f), [{ transform: 'none' }, { transform: 'translateX(-101%)' }], 620, { easing: 'cubic-bezier(.7,0,.3,1)' }); go(q('.b', f), [{ transform: 'none' }, { transform: 'translateX(101%)' }], 620, { easing: 'cubic-bezier(.7,0,.3,1)' }); await wait(420); title(eraName(x) + ' 공개', `차례 ${order.map(who).join(' → ')}`, '#6fd6e8'); await wait(1150) }
      else { const b = put('fx-who mid', order.map(i => pawn(i)).join('')); go(b, [{ transform: 'translate(-50%,70vh)' }, { transform: 'translate(-50%,0)' }], 480); title(`${r}라운드`, `차례 ${order.map(who).join(' → ')}`, '#ffd890'); await wait(1300) }
    },
    async open({ e }) { const x = E(e), f = put('fx-poster', pic(poster(x)) + '<i class="sh a"></i><i class="sh b"></i>'); rise(f); await wait(500); go(q('.a', f), [{ transform: 'none' }, { transform: 'translateX(-101%)' }], 560); go(q('.b', f), [{ transform: 'none' }, { transform: 'translateX(101%)' }], 560); title(eraName(x) + ' 공개', '역사가 앞당겨집니다', '#e39af0'); await wait(1300) },
    async cast({ i, c }) { await show(c, i) },

    // 방해: 영향력 공격
    async hit({ i, k, was, now, c }) {
      const p = tileBig(k, was); side(i, 'l'); await wait(420); const b = p.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * .55, l = q('.fx-side.l').getBoundingClientRect()
      go(q('.fx-side.l .pawn'), [{ transform: 'none' }, { transform: 'translateX(-8%) rotate(-9deg)', offset: .5 }, { transform: 'translateX(16%) rotate(12deg)' }], 380); await wait(240)
      lightning(l.left + l.width * .8, l.top + l.height * .4, x, y, burst(50, x, y, [CREAM, '#ffd24a', '#ff7a5c', '#8a5a3a'], { v: 520 })); await wait(140); shake(14, 420)
      go(q('img', p), [{ transform: 'none' }, { transform: 'translate(-4%,3%) rotate(-5deg)', offset: .3 }, { transform: 'translate(3%,-2%) rotate(3deg)', offset: .6 }, { transform: 'none' }], 460); const n = q('.big', p); go(n, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) skewX(28deg) scale(1.3)', offset: .4 }, { transform: 'translate(-50%,-50%) rotate(-5deg)' }], 440, { easing: 'steps(6)' }); await wait(230)
      n.textContent = now; n.classList.add('hurt'); if (was > now) stamp('−' + (was - now), '#ff7a5c', 'left:69%;top:24%'); if (!now) go(q('img', p), [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.7)' }], 300); title(card(c).name, now ? `${placeOf(k)} 영향력 ${was} → ${now}` : `${placeOf(k)} 중립이 됩니다`); await wait(1100)
    },
    // 방해: 사람에게 거는 효과
    async curse({ i, v, c, kind, n, lost }) {
      const t = put('fx-mid', pawn(v)); rise(t, 340); await wait(320); const b = t.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * .5, d = card(c)
      let msg = `${who(v)} · ` + { lock: '다음 차례에 시대를 넘을 수 없습니다', jail: '다음 차례에 타일을 옮길 수 없습니다', freeze: '다음 차례에 토큰을 얻을 수 없습니다', rob: '다음 차례 행동력 −1', plunder: `토큰 ${n}개를 빼앗김`, forget: '카드 1장을 잃음', trans: `시간오염 +${n}`, bomb: '시간오염 +3' }[kind]
      if (kind === 'lock') { await chains([32, -32]); const s = put('fx-ic low', pic('p_lock')); drop(s); await wait(280); shake(14); spark(34, x, y, BRASS) }
      if (kind === 'jail') { const s = put('fx-ic xl', pic('p_cage')); go(s, [{ transform: 'translate(-50%,-170%)' }, { transform: 'translate(-50%,-50%)' }], 320, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(320); shake(18); spark(30, x, b.bottom, ['#8a96b4', CREAM, '#4a5578'], { up: 200 }) }
      if (kind === 'freeze') { const s = put('fx-ic xl', pic('p_ice')); go(s, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], 520); go(q('.pawn', t), [{ filter: 'none' }, { filter: 'hue-rotate(20deg) saturate(.4) brightness(1.1)' }], 500); spark(40, x, y, ['#d8f4ff', '#8fc8e8', '#fff'], { g: 200 }); await wait(420) }
      if (kind === 'rob') { const s = put('fx-ic', pic('p_hourglass')); go(s, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) rotate(180deg) scale(1.2)', offset: .5 }, { transform: 'translate(-90vw,-50%) rotate(540deg) scale(.4)' }], 900, { easing: 'ease-in' }); await wait(640); stamp('−1 AP', '#ff7a5c', 'left:62%;top:26%') }
      if (kind === 'plunder') { side(i, 'l'); await wait(260); const l = q('.fx-side.l').getBoundingClientRect(); for (let m = 0; m < Math.max(1, n); m++) { const s = put('fx-coinfly', pic('p_coin'), `left:${x}px;top:${y}px`); go(s, [{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(${(l.left + l.width / 2 - x) / 2}px,-30vh) rotate(200deg)`, offset: .5 }, { transform: `translate(${l.left + l.width / 2 - x}px,${l.top + l.height * .5 - y}px) scale(.6) rotate(420deg)` }], 620, { delay: m * 130, easing: 'ease-in-out' }) } go(q('.pawn', t), [{ transform: 'none' }, { transform: 'rotate(8deg)', offset: .3 }, { transform: 'rotate(-6deg)', offset: .6 }, { transform: 'none' }], 600); await wait(700) }
      if (kind === 'forget') { const s = put('fx-ic', pic('p_cards3')); rise(s, 260); await wait(420); go(s, [{ clipPath: 'inset(0)', filter: 'none' }, { clipPath: 'inset(0)', filter: 'sepia(1) brightness(.6)', offset: .4 }, { clipPath: 'inset(0 0 100% 0)', filter: 'brightness(.2)' }], 800, { easing: 'linear' }); spark(46, x, y, ['#ffb43a', '#e8522f', '#4a2a2a'], { up: 260, g: 100 }); await wait(560) }
      if (kind === 'trans' || kind === 'bomb') { if (kind === 'bomb') { const s = put('fx-ic', pic('p_bomb')); drop(s, 260); await wait(260); s.remove(); shake(20, 420) } else { side(i, 'l'); await wait(200) } smoke(x, b.bottom - 30); go(q('.pawn', t), [{ filter: 'none' }, { filter: 'hue-rotate(60deg) saturate(1.5) brightness(.8)', offset: .5 }, { filter: 'none' }], 1300); await wait(240); stamp('+' + n || 3, '#c08af0', 'left:64%;top:26%'); if (kind === 'bomb') q('.fx-stamp').textContent = '+3' }
      title(d.name, msg); await wait(1150)
    },
    async block({ i, k }) { const p = tileBig(k); await wait(260); await chains([18, -18], 'top:46%'); const s = put('fx-ic', pic('p_lock')); drop(s); await wait(290); shake(14); const b = p.getBoundingClientRect(); spark(34, b.left + b.width / 2, b.top + b.height / 2, BRASS); title('공간 봉쇄', `${placeOf(k)}에 ${who(i)} 말고는 들어올 수 없습니다`, '#ff7a5c'); await wait(1200) },

    // 방어
    async guard({ i, c, k, n, set }) {
      const d = card(c), f = put('fx-show l', cardFace(c)); f.firstChild.style.transform = 'rotateY(180deg)'; go(f, [{ transform: 'translate(-50%,-50%) translateX(-70vw) rotate(-20deg)' }, { transform: 'translate(-50%,-50%) rotate(-4deg)' }], 380)
      if (k) { const t = tileBig(k); t.classList.add('rt') } else { const t = put('fx-mid rt', pawn(i)); rise(t, 300) } await wait(380)
      const s = put('fx-shield rt', pic('p_shield')); drop(s); await wait(290); shake(14); const b = s.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, p = burst(44, x, y, BRASS)
      draw((t, dt) => { p(dt); if (t < .5) { g.strokeStyle = '#8fe0cf'; g.lineWidth = 16 * (1 - t * 2); g.beginPath(); g.arc(x, y, 60 + t * W * .7, 0, 7); g.stroke() } })
      const m = { fort: set ? '이 지역은 방해 카드에 당하지 않습니다' : '요새가 방해 카드를 막았습니다', keeper: set ? '다음 영향력 감소를 한 번 막습니다' : '보존 장치가 영향력을 지켰습니다', veil: set ? '다음 차례까지 시간오염이 오르지 않습니다' : '보호막이 오염을 막았습니다', reinforce: `토큰 ${n}개를 더 투자`, resist: '기존 영향력 +5', retract: `토큰 ${n}개를 돌려받음` }[c] || d.text
      title(d.name, `${who(i)} · ${m}`, '#7fb4ff'); await wait(1150)
    },

    // 타임워프
    async tunnel(i, from, x, back) {
      const a0 = E(from), b0 = E(x), cx = W / 2, cy = H * .46, dir = isPast(b0, a0) ? -1 : 1, v = img('void'), ring = img('portal'), big = Math.hypot(W, H)
      const L = alive(), fly = Array.from({ length: LITE_ ? 6 : 9 }, (_, k) => ({ z: .3 + k * .34, a: k * 2.4, n: poster(L[k % L.length]), s: Math.random() - .5 })), st = Array.from({ length: calm ? 30 : LITE_ ? 60 : 130 }, () => ({ a: Math.random() * 6.283, z: Math.random(), w: Math.random() }))
      draw(t => {
        const T = t * (.55 + t * .22); g.fillStyle = '#050b18'; g.fillRect(0, 0, W, H); if (v.naturalWidth) { g.save(); g.globalAlpha = .55; g.translate(cx, cy); g.rotate(T * .7 * dir); g.drawImage(v, -big * .72, -big * .72, big * 1.44, big * 1.44); g.restore() } const f = ((T * dir) % 1 + 1) % 1
        for (let k = 0; k < 4; k++) { const e = k + f, sc = big * .32 * Math.pow(2, e), al = Math.min(1, e * .9) * Math.min(1, Math.max(0, 4 - e)); g.save(); g.globalAlpha = al * .5; g.globalCompositeOperation = k === 1 || k === 2 ? 'lighter' : 'source-over'; g.translate(cx, cy); g.rotate(T * 1.1 * dir + k * 1.3); if (ring.naturalWidth) g.drawImage(ring, -sc / 2, -sc / 2, sc, sc); g.restore() }
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
        for (const p of st) { const z = ((p.z - T * .8 * dir) % 1 + 1) % 1, r = big * .06 / (z + .05), r2 = big * .06 / (z + .05 + .02 + t * .012); g.strokeStyle = p.w > .6 ? '#ffd890' : '#9fdcff'; g.globalAlpha = (1 - z) * .8; g.lineWidth = 1 + (1 - z) * 2.4; g.beginPath(); g.moveTo(cx + Math.cos(p.a + T) * r, cy + Math.sin(p.a + T) * r); g.lineTo(cx + Math.cos(p.a + T - .02) * r2, cy + Math.sin(p.a + T - .02) * r2); g.stroke() }
        g.restore()
        fly.map(f => ({ f, z: (((f.z - T * .9 * dir) % 3.1) + 3.1) % 3.1 })).sort((a, b) => b.z - a.z).forEach(({ f, z }) => {
          if (z < .1 || z > 2.9) return; const p = .3 / z, a = f.a + T * .8, d = big * .36 * p + 30, im = img(f.n); if (!im.complete || !im.naturalWidth) return
          const w = Math.min(W, 1000) * .4 * p, h = w * im.naturalHeight / im.naturalWidth
          g.save(); g.globalAlpha = Math.min(1, (2.9 - z) * 1.6) * Math.min(1, (z - .1) * 7); g.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8); g.rotate(f.s * 1.4 + T * f.s * 2); if (!LITE_) { g.shadowColor = '#ffb347'; g.shadowBlur = 24 * p } g.fillStyle = '#c98f3c'; g.fillRect(-w / 2 - w * .025, -h / 2 - w * .025, w * 1.05, h + w * .05); g.shadowBlur = 0; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore()
        })
        const gl = g.createRadialGradient(cx, cy, 0, cx, cy, big * .3); gl.addColorStop(0, 'rgba(255,230,180,.62)'); gl.addColorStop(.12, 'rgba(255,190,100,.26)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H)
      })
      const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-50%) scale(.2) rotate(-200deg)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(-20deg)', offset: .25 }, { transform: 'translate(-54%,-46%) scale(.9) rotate(24deg)', offset: .5 }, { transform: 'translate(-46%,-54%) scale(1) rotate(-14deg)', offset: .75 }, { transform: 'translate(-50%,-50%) scale(.95) rotate(10deg)' }], 2100, { easing: 'ease-in-out' })
      const y = put('fx-year', '<b></b>'), yb = q('b', y), Y0 = eraYear(a0), Y1 = eraYear(b0), ms = back ? 1300 : 1900, t0 = performance.now(), t = tok
      const tick = () => { if (t.dead || !y.isConnected) return; const f = Math.min(1, (performance.now() - t0) * speed / ms), e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; yb.textContent = yearText(Y0 + (Y1 - Y0) * (back ? e * .8 : e)); if (f < 1) requestAnimationFrame(tick) }; tick()
      await wait(ms + 60); return p
    },
    async depart(i, e, forced) {
      const f = put('fx-full', scene(e) + pawn(i)); go(f, [{ opacity: 0 }, { opacity: 1 }], 200); title(forced ? '강제 추방' : '타임워프', `${who(i)} · ${eraName(e)} 출발`, forced ? '#ff7a5c' : '#6fd6e8'); await wait(260)
      const o = put('fx-portal', pic('portal'), '', f); f.insertBefore(o, q('.pawn', f)); go(o, [{ transform: 'translate(-50%,-50%) scale(0) rotate(0)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(-240deg)' }], 520); go(q('img', o), [{ transform: 'rotate(0)' }, { transform: 'rotate(-720deg)' }], 2000, { easing: 'linear' })
      await wait(440); go(q('.pawn', f), [{ transform: 'translateX(-50%)' }, { transform: 'translate(-50%,-26%) rotate(-30deg) scale(1.08)', offset: .35 }, { transform: 'translate(-50%,-30%) rotate(-540deg) scale(0)' }], 620, { easing: 'ease-in' })
      await wait(480); go(o, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(9)' }], 380, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(330); f.remove()
    },
    async warp({ i, from, to, cont, forced }) {
      await SC.depart(i, E(from), forced); const p = await SC.tunnel(i, from, to), e = E(to)
      const f = put('fx-full', scene(e)); go(f, [{ clipPath: 'circle(0% at 50% 46%)' }, { clipPath: 'circle(120% at 50% 46%)' }], 500, { easing: 'cubic-bezier(.6,0,.4,1)' }); stage.append(q('.fx-year')); go(p, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }], 280); await wait(420); still(); p.remove()
      const l = SC.enter(f, e, i); await wait(560); l.style.visibility = ''; go(l, [{ transform: 'translate(-50%,-110vh) rotate(-24deg)' }, { transform: 'translate(-50%,0)', offset: .55, easing: 'ease-out' }, { transform: 'translate(-50%,0) scale(1.16,.82)', offset: .66 }, { transform: 'translate(-50%,-5%) scale(.95,1.06)', offset: .82 }, { transform: 'translate(-50%,0)' }], 700, { easing: 'cubic-bezier(.5,0,1,1)' })
      await wait(400); shake(9, 240); const b = l.getBoundingClientRect(); spark(28, b.left + b.width / 2, b.bottom, ['#ecd3a0', '#c79a62', CREAM], { v: 300, up: 120, w: 90, life: .9 }); title(eraName(e), forced ? `${who(i)} 추방됨` : `${who(i)} 도착 · 시간오염 ${cont}`, '#6fd6e8'); await wait(1000)
    },
    // 시대 안으로: 육각타일이 한 장씩 맞춰지고 말은 중앙에 내려선다
    enter(f, e, i) {
      go(q('.scene', f), [{ filter: 'none' }, { filter: 'brightness(.5) saturate(.75)' }], 400); const y = q('.fx-year'); if (y) go(y, [{ opacity: 1 }, { opacity: 0 }], 240, { delay: 260 })
      const h = put('fx-hex', board(e, { ps: cur.ps }), '', f); h.querySelectorAll('.hx').forEach(t => go(t, [{ transform: 'translateY(60vh) scale(.6)', opacity: 0 }, { transform: 'translateY(-9%)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], 420, { delay: +t.style.getPropertyValue('--o') * 55 }))
      const p = q(`.hp[src*="pawn${i}."]`, h) || q('.core', h).appendChild(el('', pawn(i, 'hp', 'left:50%;bottom:29%'))).firstChild; p.style.visibility = 'hidden'; return p
    },
    async exile(ev) { await SC.warp({ ...ev, forced: true }) },

    // 시대 지배
    async rule({ i, e, first, plus, cont }) {
      const x = E(e), f = put('fx-full', scene(x)); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); const l = put('fx-land', pawn(i), '', f); go(l, [{ transform: 'translate(-50%,60vh)' }, { transform: 'translate(-50%,0)' }], 460); const fl = put('fx-flag2', pic('p_flag' + i), '', f); go(fl, [{ transform: 'translateY(-120vh)' }, { transform: 'none' }], 420, { delay: 260, easing: 'cubic-bezier(.6,0,1,1)' }); await wait(640); shake(10, 240)
      const k = put('fx-crown', pic('p_crown'), '', f); go(k, [{ transform: 'translate(-50%,-90vh) rotate(-40deg)' }, { transform: 'translate(-50%,0)', offset: .7 }, { transform: 'translate(-50%,-14%)', offset: .84 }, { transform: 'translate(-50%,0)' }], 620, { easing: 'ease-in' }); await wait(430); const b = k.getBoundingClientRect(); spark(70, b.left + b.width / 2, b.top + b.height / 2, [COL[i], LITE[i], ...BRASS], { v: 560, up: 160, life: 2.2 })
      title('시대 지배', `${who(i)} · ${eraName(x)}${first ? ` · 최초 지배! · 시간오염 +${plus} (${cont})` : ''}`, COL[i]); await wait(1500)
    },

    // 시간 개변: 색의 물결이 지배한 시대에서 미래로 번진다
    async revise({ i, c, e }) {
      const l = alive(), p = pan(l), cells = [...p.children], s = l.findIndex(x => x.id === e); go(p, [{ transform: 'translate(-50%,-50%) scale(1.14)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], 380)
      cells.forEach((x, k) => { if (k < s) x.classList.add('idle'); else q('.new', x).style.clipPath = 'inset(0 100% 0 0)' }); title('시간 개변', `${who(i)} · ${eraName(l[Math.max(0, s)])}에서 미래를 고쳐 씁니다`, COL[i]); await wait(420)
      const pw = put('fx-plant', pawn(i), '', cells[s]); go(pw, [{ transform: 'translate(-50%,-160%)' }, { transform: 'translate(-50%,0)' }], 320, { easing: 'cubic-bezier(.5,0,1,1)' }); await wait(330); shake(9, 220); const wave = []
      draw((t, dt) => { for (const w of wave) { w.t += dt * 2.6; if (w.t > 1.15) continue; const X = w.r.left + w.r.width * Math.min(1, w.t); g.globalAlpha = Math.min(1, (1.15 - w.t) * 4); for (const [o, c, wd] of [[-10, COL[i], 30], [4, LITE[i], 16], [12, CREAM, 6]]) { g.fillStyle = c; g.beginPath(); for (let k = 0; k <= 12; k++) g.lineTo(X + o + Math.sin(k * 1.7 + w.t * 14) * 9 + (k % 2 ? 6 : -3), w.r.top + w.r.height * k / 12); for (let k = 12; k >= 0; k--) g.lineTo(X + o - wd * u() * 1.2 - Math.sin(k * 2.1 + w.t * 9) * 8, w.r.top + w.r.height * k / 12); g.fill() } g.globalAlpha = 1 } })
      for (let k = s; k < l.length; k++) { wave.push({ t: 0, r: cells[k].getBoundingClientRect() }); go(q('.new', cells[k]), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 380, { easing: 'linear' }); go(cells[k], [{ transform: 'none' }, { transform: 'translateY(-4%) scale(1.05)', offset: .5 }, { transform: 'none' }], 440); await wait(190) }
      await wait(260); go(p, [{ filter: 'none' }, { filter: 'brightness(.35)' }], 300); await show(c, undefined, true); await wait(350)
    },
    async norev({ i, two }) { two.forEach((c, k) => { const f = put('fx-ic', pic('c' + c), `left:${k ? 64 : 36}%`); go(f, [{ transform: 'translate(-50%,-50%) rotateY(90deg)' }, { transform: 'translate(-50%,-50%)' }], 340); go(f, [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.6)' }], 400, { delay: 700 }) }); title('개변 불발', `${who(i)} · 적용할 수 있는 미래가 없습니다`, '#b99ae8'); await wait(1700) },
    async split({ add }) { add.forEach((a, k) => { const x = E(a), f = put('fx-poster half', pic(poster(x)) + `<span>${eraName(x)}</span>`, `left:${add.length > 1 ? (k ? 72 : 28) : 50}%`); go(f, [{ transform: `translate(-50%,-50%) translateX(${add.length > 1 ? (k ? -22 : 22) : 0}vw) scaleX(.02)` }, { transform: 'translate(-50%,-50%)' }], 760, { delay: 200 }) }); await wait(260); shake(12, 400); const b = burst(60, W / 2, H * .44, ['#e8a0d0', '#e39af0', ...BRASS], { v: 620 }); draw((t, dt) => { b(dt); if (t < .5) { g.fillStyle = CREAM; const w = 10 * (1 - t * 2); g.beginPath(); for (let k = 0; k <= 10; k++) g.lineTo(W / 2 + (k % 2 ? 22 : -18) - w, H * k / 10); for (let k = 10; k >= 0; k--) g.lineTo(W / 2 + (k % 2 ? 22 : -18) + w, H * k / 10); g.fill() } }); title('분열', add.map(a => eraName(E(a))).join(' · ') + ' 시간선에 추가', '#e39af0'); await wait(1900) },
    async protect({ e }) { const f = put('fx-poster', pic(poster(E(e)))); rise(f); await wait(380); const s = put('fx-shield', pic('p_shield')); drop(s); await wait(290); shake(10); spark(40, W / 2, H * .46, BRASS); title('예정된 분기', `${eraName(E(e))} · 게임 끝까지 보호`, '#6fe0cc'); await wait(1300) },
    async stasis({ e }) { const f = put('fx-poster', pic(poster(E(e)))); rise(f); await wait(380); go(f, [{ filter: 'none' }, { filter: 'saturate(.3) brightness(1.1) hue-rotate(160deg)' }], 700); const s = put('fx-ic xl', pic('p_ice')); go(s, [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: .95 }], 620); spark(50, W / 2, H * .44, ['#d8f4ff', '#8fc8e8', '#fff'], { g: 160 }); title('역사의 정체', `${eraName(E(e))} · 다음 라운드 끝까지 멈춤`, '#7fb4ff'); await wait(1600) },
    async restore({ e }) { const x = E(e), f = put('fx-poster', pic(poster(x))); rise(f); go(q('img', f), [{ filter: 'sepia(1) brightness(.7)', transform: 'scale(1.3)' }, { filter: 'none', transform: 'none' }], 1500); const y = put('fx-ic', pic('p_clock')); go(y, [{ transform: 'translate(-50%,-50%) rotate(0)' }, { transform: 'translate(-50%,-50%) rotate(-1080deg)', offset: .8 }, { transform: 'translate(-50%,-50%) rotate(-1080deg) scale(0)' }], 1500, { easing: 'ease-in-out' }); title('역사의 복원', `${eraName(x)} · 한 라운드 전으로`, '#e39af0'); await wait(1900) },
    async retile({ e, ks, own }) { const h = boardBig(E(e)); await wait(260); ks.forEach((k, n) => { const t = q(`[data-k="${k}"]`, h); if (t) go(t, [{ transform: 'rotateX(0) translateY(0)' }, { transform: 'rotateX(90deg) translateY(-30%)', offset: .5 }, { transform: 'none' }], 620, { delay: n * 90 }) }); await wait(ks.length * 90 + 300); shake(8, 240); title(eraName(E(e)), own != null ? `지역 ${ks.length}곳이 ${who(own)}의 지역이 되었습니다` : `지역 ${ks.length}곳이 바뀌었습니다`, '#e39af0'); await wait(1200) },
    async neutral({ e, ks }) { const h = boardBig(E(e)); await wait(300); for (const k of ks) { const t = q(`[data-k="${k}"]`, h); if (!t) continue; const b = t.getBoundingClientRect(); go(t, [{ filter: 'none' }, { filter: 'brightness(2) grayscale(1)', offset: .3 }, { filter: 'grayscale(.8)' }], 700); spark(26, b.left + b.width / 2, b.top + b.height * .6, ['#5a2f6a', '#c8a8ea', CREAM], { up: 160 }); shake(6, 160); await wait(300) } title(eraName(E(e)), ks.length ? `지역 ${ks.length}곳이 중립이 되었습니다` : '청색 지역이 없습니다', '#e39af0'); await wait(1200) },
    async butterfly({ ks }) { const f = put('fx-ic', pic('p_butterfly')); go(f, [{ transform: 'translate(-90vw,-20%) rotate(-20deg) scale(.6)' }, { transform: 'translate(-50%,-50%) rotate(6deg)', offset: .5 }, { transform: 'translate(70vw,-90%) rotate(20deg) scale(.5)' }], 1700, { easing: 'ease-in-out' }); for (const k of ks) { await wait(1500 / ks.length); const c = k; void c; spark(26, W * Math.random(), H * (.2 + Math.random() * .4), ['#e8842f', '#7b57ab', '#ffe08a'], { g: 80 }) } title('나비효과', ks.map(placeOf).slice(0, 4).join(', ') + ' 흔들림', '#e39af0'); await wait(1300) },
    async gift() { const f = put('fx-full', scene(now22())); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); const s = put('fx-ic', pic('p_gift')); go(s, [{ transform: 'translate(-50%,-120vh) rotate(-20deg)' }, { transform: 'translate(-50%,-50%)', offset: .6 }, { transform: 'translate(-50%,-50%) scale(1.15,.84)', offset: .75 }, { transform: 'translate(-50%,-50%)' }], 760, { easing: 'ease-in' }); await wait(480); shake(8, 220); spark(50, W / 2, H * .5, BRASS, { up: 200 }); title('내일의 유산', '22세기에 가장 먼저 워프하면 토큰 3개', '#ffc46a'); await wait(1300) },
    async flow({ who: who_, from, to }) { const f = put('fx-full', scene(E(from))); go(f, [{ opacity: 0 }, { opacity: 1 }], 200); const w = put('fx-who', who_.map(i => pawn(i)).join(''), '', f); await wait(420); go(w, [{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,-10%) rotate(-10deg)', offset: .3 }, { transform: 'translate(-160vw,-20%) rotate(-60deg)' }], 1000, { easing: 'ease-in' }); draw(t => { g.save(); g.globalCompositeOperation = 'lighter'; const x0 = W * 1.15 - t * W * 1.7; for (let k = 0; k < 46; k++) { const y = H * (.18 + k * .0165), h = (k * 37 % 11) / 11; g.strokeStyle = ['#2f8fd8', '#5fd8ff', '#bfefff', '#ffcf80'][k % 7 === 0 ? 3 : k % 3]; g.globalAlpha = .28 + h * .4; g.lineWidth = 1.5 + h * 9; g.beginPath(); const xs = x0 + h * W * .35; for (let n = 0; n <= 26; n++) { const x = xs + (W * 1.2) * n / 26; g.lineTo(x, y + Math.sin(n * .5 + t * 7 + k * .35) * 26 * (1 - n / 40)) } g.stroke() } g.restore() }); await wait(900); still(); const n = put('fx-full', scene(E(to))); go(n, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], 420); title('시간의 역류', `${who_.map(who).join(', ')} → ${eraName(E(to))}`, '#7fb4ff'); await wait(1200) },
    // 대격변: 시대가 카드처럼 뒤집혀 분기 문명으로 바뀐다
    async cataclysm({ was }) {
      const p = put('fx-pan', was.map(x => { const e = E(x.id); return `<div class="flipc"><div>${pic(poster(x))}${pic(poster(e), 'bk')}</div><span>${eraName(x)}</span></div>` }).join(''), `--n:${Math.max(3, was.length)};--m:${Math.max(2, Math.ceil(was.length / 2))}`); rise(p); title('대격변', '미래가 다른 문명으로 뒤집힙니다', '#e39af0'); await wait(620); const a = burst(90, W / 2, H * .45, ['#e8a0d0', '#e39af0', CREAM, '#ffd24a'], { v: 700, life: 2.2 }); draw((t, dt) => a(dt)); shake(20, 900)
      for (const [k, c] of [...p.children].entries()) { go(c.firstChild, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg) scale(1.16)', offset: .5 }, { transform: 'rotateY(180deg)' }], 640); setTimeout(() => { const s = c.querySelector('span'); if (s) s.textContent = eraName(E(was[k].id)) }, 320 / speed); await wait(200) } await wait(1500)
    },
    async collapse({ e }) {
      const X = E(e), vo = put('fx-poster tall', pic('void')), f = put('fx-poster tall', pic(poster(X))); go(f, [{ opacity: 0 }, { opacity: 1 }], 260)
      title('파괴', `${eraName(X)}의 시간이 무너집니다`); const im = img(poster(X)); await (im.decode ? im.decode().catch(() => { }) : 0); await wait(620)
      const b = f.getBoundingClientRect(), ox = b.left + b.width * .55, oy = b.top + b.height * .42, cr = Array.from({ length: 13 }, (_, k) => { let a = k * .4833 + Math.random() * .25, p = [[ox, oy]], r = 0; while (r < b.height) { r += 22 + Math.random() * 44; a += (Math.random() - .5) * .42; p.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]) } return p })
      draw(t => { g.save(); g.beginPath(); g.rect(b.left, b.top, b.width, b.height); g.clip(); const st = t < .35 ? .22 : t < .7 ? .5 : 1; for (const [c, w] of [[INK, 7], ['#ffcf80', 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; for (const p of cr) { g.beginPath(); p.slice(0, Math.max(2, p.length * st | 0)).forEach(q => g.lineTo(...q)); g.stroke() } } g.restore() })
      for (const a of [5, 9, 16]) { shake(a, 240); await wait(340) }
      const nx = 6, ny = 10, pt = []; for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) pt.push([(k + (k && k < nx ? (Math.random() - .5) * .7 : 0)) / nx, (j + (j && j < ny ? (Math.random() - .5) * .7 : 0)) / ny])
      const sh = []; for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = j * (nx + 1) + k, c = a + nx + 1; for (const t of [[a, a + 1, c], [a + 1, c + 1, c]]) { const v = t.map(n => pt[n]), mx = (v[0][0] + v[1][0] + v[2][0]) / 3, my = (v[0][1] + v[1][1] + v[2][1]) / 3, dx = (mx - .55) * b.width, dy = (my - .42) * b.height, d = Math.hypot(dx, dy) + 20; sh.push({ v, mx, my, x: b.left + mx * b.width, y: b.top + my * b.height, vx: dx / d * (260 + Math.random() * 420), vy: dy / d * (260 + Math.random() * 420), r: 0, w: (Math.random() - .5) * 9, d }) } }
      f.style.visibility = 'hidden'; q('.fx-title').remove(); shake(22, 520); const cx = b.left + b.width / 2, cy = b.top + b.height * .46
      draw((t, dt) => { let live = 0; for (const s of sh) { const pull = Math.max(0, t - .45); s.vx += (cx - s.x) * pull * 9 * dt; s.vy += (cy - s.y) * pull * 9 * dt; s.vx *= 1 - 1.5 * dt; s.vy *= 1 - 1.5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.w * dt; const k = Math.max(0, 1 - Math.max(0, t - .55) / 1.15); if (!k) continue; live = 1; g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.scale(k, k); g.beginPath(); s.v.forEach(p => g.lineTo((p[0] - s.mx) * b.width, (p[1] - s.my) * b.height)); g.closePath(); g.strokeStyle = CREAM; g.lineWidth = 2.5; g.stroke(); g.clip(); g.drawImage(im, -s.mx * b.width, -s.my * b.height, b.width, b.height); g.restore() } })
      go(q('img', vo), [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 1800); await wait(1300); stamp('소멸', '#ff7a5c', 'left:50%;top:46%'); shake(8, 200)
      title(eraName(X) + ' 소멸', '시간선에서 영구히 사라졌습니다'); await wait(1650)
    },

    async destroy({ e }) { await SC.collapse({ e }) },
    async shove() { }, async boost({ i }) { const t = put('fx-mid', pawn(i)); rise(t, 260); const s = put('fx-ic', pic('p_clock')); go(s, [{ transform: 'translate(-50%,-50%) scale(.3) rotate(0)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1.5) rotate(1440deg)', opacity: 0 }], 1000); await wait(260); stamp('+2 AP', '#5fe0cc', 'left:64%;top:26%'); title('행동력 증가', `${who(i)} · 이번 차례 행동력 +2`, '#5fe0cc'); await wait(1000) },
    async pure({ i }) { const t = put('fx-mid', pawn(i)); rise(t, 260); await wait(200); const b = t.getBoundingClientRect(); const l = Array.from({ length: 36 }, () => ({ x: b.left + Math.random() * b.width, y: b.bottom, r: 5 + Math.random() * 20, v: 160 + Math.random() * 260, d: Math.random() * .5 })); draw((t, dt) => l.forEach(p => { if (t < p.d) return; p.y -= p.v * dt; g.globalAlpha = Math.max(0, 1 - (t - p.d) / 1.2); g.fillStyle = '#bff0e0'; g.beginPath(); g.arc(p.x + Math.sin(t * 4 + p.r) * 10, p.y, p.r, 0, 7); g.fill(); g.strokeStyle = '#2f9a8a'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1 })); go(q('.pawn', t), [{ filter: 'hue-rotate(60deg) brightness(.7)' }, { filter: 'none' }], 800); title('정화', `${who(i)} · 시간오염 ${cur.ps[i].dirt}`, '#6fe0a8'); await wait(1250) },
    async gain({ i, n }) { const t = put('fx-mid', pawn(i)); rise(t, 260); const b = t.getBoundingClientRect(); for (let k = 0; k < Math.min(n, 12); k++) { const s = put('fx-coinfly', pic('p_coin'), `left:${W / 2}px;top:${H * .5}px`), x = (Math.random() - .5) * W * .5; go(s, [{ transform: `translate(${x}px,-80vh) rotate(0)` }, { transform: `translate(${x * .3}px,${H * .08}px) rotate(500deg) scale(.7)` }], 520, { delay: k * 70, easing: 'cubic-bezier(.5,0,1,1)' }) } await wait(420 + Math.min(n, 12) * 50); stamp('+' + n, '#ffc46a', 'left:64%;top:26%'); spark(26, W / 2, H * .6, BRASS, { up: 200 }); title('토큰 획득', `${who(i)} · 토큰 ${n}개`, '#ffc46a'); await wait(950); void b },

    async lost({ i }) { put('fx-full', pic('void')); go(q('.fx-full img'), [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.5) rotate(9deg)' }], 2800, { easing: 'linear' }); const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-90vh) rotate(-60deg) scale(1.5)' }, { transform: 'translate(-50%,-50%) rotate(160deg) scale(1)', offset: .45 }, { transform: 'translate(-20%,-70%) rotate(330deg) scale(.42)' }], 2600, { easing: 'ease-out' }); title('시간미아', `${who(i)} · 다음 차례를 쉽니다`, '#b99ae8'); await wait(2000) },
    async rest({ i }) { put('fx-full', pic('void')); const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-50%) rotate(0) scale(.8)' }, { transform: 'translate(-50%,-50%) rotate(360deg) scale(.7)' }], 5000, { easing: 'linear' }); title('시간미아', `${who(i)} · 이번 차례를 쉽니다`, '#b99ae8'); await wait(1500) },
    async return({ i, e }) { const f = put('fx-full', scene(E(e))); go(f, [{ clipPath: 'circle(0% at 50% 30%)' }, { clipPath: 'circle(120% at 50% 30%)' }], 460); await wait(240); const l = SC.enter(f, E(e), i); await wait(520); l.style.visibility = ''; go(l, [{ transform: 'translate(-50%,-110vh) rotate(-260deg)' }, { transform: 'translate(-50%,0)', offset: .7 }, { transform: 'translate(-50%,0) scale(1.14,.84)', offset: .8 }, { transform: 'translate(-50%,0)' }], 820, { easing: 'ease-in' }); await wait(590); shake(8, 220); title('귀환', `${who(i)} · ${eraName(E(e))}`, '#ffc46a'); await wait(1100) },

    // 업적·미션
    async medal(who_, big, small, face) {
      const m = put('fx-medal' + (face ? ' honorFace' : ''), pic(face || 'p_medal')); stage.insertBefore(put('fx-rays', '', '--c:#c8923a'), m); go(m, [{ transform: 'translate(-50%,-130vh) rotate(-16deg)' }, { transform: 'translate(-50%,-50%) rotate(9deg)', offset: .45 }, { transform: 'translate(-50%,-50%) rotate(-6deg)', offset: .68 }, { transform: 'translate(-50%,-50%) rotate(3deg)', offset: .86 }, { transform: 'translate(-50%,-50%)' }], 1200, { easing: 'ease-in-out' }); go(q('.fx-rays'), [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(40deg)' }], 2800, { delay: 450 })
      await wait(560); shake(6, 200); spark(90, W / 2, H * .42, [...BRASS, ...who_.map(i => COL[i])], { v: 700, up: 200, life: 2.6, g: 520 }); const w = put('fx-who', who_.map(i => pawn(i)).join('')); go(w, [{ transform: 'translate(-50%,70vh)' }, { transform: 'translate(-50%,0)' }], 480); await wait(240); title(big, small, '#ffc46a'); await wait(1900)
    },
    async honor({ id, name, desc }) { await SC.medal([], '훈장 · ' + name, desc, 'honor' + id) },
    async feat({ i, n }) { await SC.medal([i], n === 1 ? '최초의 시간 개변' : '두 번째 시간 개변', `${who(i)} · 업적 달성 +${bonusValues[n - 1]}점`) },
    async mission({ who: who_, name, desc }) { await SC.medal(who_, '공통 미션 달성 · ' + name, `${who_.map(who).join(', ')} · ${desc}`) },
    async family({ who: who_, list }) { await SC.medal([who_], '계열 업적', `${who(who_)} · ${list.join(', ')} · +${list.length * RULE.field}점`) },
    async goal({ i, name, desc, final }) {
      const e = put('fx-letter', `<div class="paper"><small>개인 미션 달성</small><strong>${name}</strong><span>${desc}</span><em>+${RULE.goal}점</em></div>${pic('p_letter')}<div class="wax">${pic('p_wax')}</div>`)
      go(e, [{ transform: 'translate(-50%,-50%) translateY(80vh) rotate(-20deg)' }, { transform: 'translate(-50%,-50%) rotate(-3deg)' }], 560); if (final) { put('fx-side l small', pawn(i)); go(q('.fx-side'), [{ transform: 'translateX(-60vw)' }, { transform: 'none' }], 480) } await wait(760)
      const x = q('.wax'); go(x, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) scale(1.3)', offset: .5 }, { transform: 'translate(-50%,-50%) scale(.2) rotate(50deg)', opacity: 0 }], 420); await wait(230); shake(6, 180)
      const b = e.getBoundingClientRect(), p = burst(44, b.left + b.width / 2, b.top + b.height * .56, ['#ff7a5c', '#8f2f2a', '#f2a08a', '#f3cf7a'], { v: 460 }), c = burst(70, W / 2, H * .3, [...BRASS, COL[i], LITE[i]], { v: 620, up: 220, life: 2.6, g: 460 }); draw((t, dt) => { p(dt); if (t > .4) c(dt) })
      go(q('.paper'), [{ transform: 'translate(-50%,0) scale(.9)' }, { transform: 'translate(-50%,-54%) scale(1)' }], 700, { delay: 120 }); await wait(500); q('.paper').style.zIndex = 3; title('개인 미션 달성', final ? `${who(i)} · +8점` : '이 화면은 당신에게만 보입니다', COL[i]); await wait(2300)
    }
  }
  Object.assign(SC, {
    // 지역 탈취: 깃발이 바뀐다
    async seize({ i, k, v, was, now }) {
      const p = tileBig(k, was); if (v >= 0) { const o = put('fx-flag3', pic('p_flag' + v)); await wait(420); go(o, [{ transform: 'none' }, { transform: 'translateY(60vh) rotate(70deg)' }], 520, { easing: 'cubic-bezier(.6,0,1,1)' }) }
      side(i, 'l'); await wait(320); const f = put('fx-flag3', pic('p_flag' + i)); go(f, [{ transform: 'translateY(-100vh)' }, { transform: 'none' }], 380, { easing: 'cubic-bezier(.6,0,1,1)' }); await wait(370); shake(13, 340)
      const b = p.getBoundingClientRect(); spark(54, b.left + b.width / 2, b.top + b.height * .6, [COL[i], LITE[i], ...BRASS], { v: 520, up: 160 }); q('.big', p).textContent = now; title('지역 탈취', `${who(i)} · ${placeOf(k)} 영향력 ${now}`, COL[i]); await wait(1200)
    },
    async push({ i, v }) { const t = put('fx-mid', pawn(v)); rise(t, 260); side(i, 'l'); await wait(420); go(t, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-20%,-58%) rotate(24deg)', offset: .5 }, { transform: 'translate(10%,-50%)' }], 520); shake(12, 300); spark(30, W / 2, H * .5, BRASS); title('역행 충격', `${who(v)} · 옆 칸으로 밀려남`, '#ff7a5c'); await wait(1200) },
    async ward({ i, c }) { await SC.guard({ i, c }) },
    async finale() { const f = put('fx-full', `<div class="scene">${pic('void')}</div>`); go(q('.scene img', f), [{ transform: 'scale(1.6) rotate(0)' }, { transform: 'scale(1.2) rotate(24deg)' }], 3200, { easing: 'linear' }); const c = put('fx-ic xl', pic('p_clock')); rise(c, 500); await wait(500); title(lastRound() + '라운드 종료', '모든 기록을 펼쳐 최종 점수를 계산합니다', '#ffd890'); await wait(1500) }
  })

  /* ── 게임 상태의 변화를 읽어 장면으로 바꾼다. 공개된 기록과 판 위의 상태만 쓰므로
        AI 대전과 온라인에서 똑같이 동작하고, 남의 손패나 미션은 드러나지 않는다. ── */
  const LEVELS = ['전부', '중요한 장면만', '끄기']
  let level = 0; try { level = +(localStorage.getItem('tp-fx') || 0) || 0 } catch { }
  let queue = [], playing = false, later_ = null, jam = null, seenEv = 0, stopAll = () => { }
  const BIG = new Set(['warp', 'rule', 'revise', 'feat', 'collapse', 'cataclysm', 'split', 'lost', 'return', 'goal', 'mission', 'family', 'honor', 'finale', 'curse', 'seize'])
  const snap = () => ({ es: structuredClone(G.es), ps: G.ps.map(({ hand, goal, ...p }) => structuredClone({ ...p, hand: hand.length })), path: G.path.slice(), queue: G.queue.map(t => ({ kind: t.kind, who: t.who })), log: G.log.slice(0, 60), turn: G.turn, done: !!G.done, legacy: G.legacy, round: G.round, step: G.step, lead: G.lead })
  const keyOf = {}; D.forEach(d => { keyOf[d.name] ??= d.key })
  const FROZEN = [9, 13, 14, 15, 16, 17, 18, 19], KIND = { 9: 'lock', 14: 'jail', 15: 'freeze', 13: 'rob', 16: 'plunder', 17: 'forget', 18: 'trans', 19: 'bomb' }
  function fresh_(log, old) { // 지난번 이후 새로 쌓인 기록만
    if (!old?.length) return []
    const s = r => r.join('|')
    for (let n = 0; n < log.length; n++) { let ok = true; for (let k = 0; k < Math.min(6, old.length, log.length - n); k++)if (s(log[n + k]) !== s(old[k])) { ok = false; break } if (ok) return log.slice(0, n).reverse() }
    return []
  }
  function derive() {
    const out = [], P0 = prev.ps, P1 = cur.ps, at = P0.map(p => p.e), names = P1.map(p => p.name), late = []
    const eraBy = n => { const t = s => s.es.find(e => e.inPlay && eraTitle(e) === n); return (t(cur) || t(prev))?.id }
    const locId = (e, name) => { for (let x = 0; x < 7; x++)if (cur.es[e]?.tiles.length && loc(e, x) === name) return x; return -1 }
    const evs = G.events.filter(e => e.id > seenEv); seenEv = Math.max(seenEv, ...G.events.map(e => e.id), 0)
    const takeEv = (i, k) => { const n = evs.findIndex(e => e.by === i && D[e.card].key === k); return n < 0 ? null : evs.splice(n, 1)[0] }
    const endJam = () => {
      if (!jam) return; const { i, k, v, def } = jam; jam = null
      if (def != null) { out.push({ t: 'guard', i: v, c: def }); if (def !== 46) return; if (KIND[k]) out.push({ t: 'curse', i: v, v: i, c: k, kind: KIND[k], n: k === 18 ? '' : 3 }); return }
      if (v == null || v < 0) return
      if (KIND[k]) { const n = k === 16 ? Math.max(0, P0[v].money - P1[v].money) : k === 18 ? Math.max(1, P1[v].dirt - P0[v].dirt) : 3; out.push({ t: 'curse', i, v, c: k, kind: KIND[k], n }) }
      if (k === 12) out.push({ t: 'push', i, v })
    }
    for (const [, L] of fresh_(cur.log, prev.log)) {
      let m
      if (/라운드 순서/.test(L)) { const e = out.at(-1)?.t === 'open' ? out.pop().e : undefined; out.push({ t: 'round', r: cur.round, e, order: P1.map((_, n) => (cur.lead + n) % P1.length) }); continue }
      if (m = /^(.+) 공개$/.exec(L)) { const e = eraBy(m[1]); if (e != null && !prev.es[e]?.tiles.length && !out.some(o => o.t === 'split' || o.t === 'cataclysm')) out.push({ t: 'open', e }); continue }
      const i = names.findIndex(n => L.startsWith(n + ' · ')); if (i < 0) continue
      const r = L.slice(names[i].length + 3)
      if (/시간 개변 달성/.test(r)) { late.push({ t: 'feat', i, n: r.startsWith('최초') ? 1 : 2 }); continue }
      if (m = /^(.+) 지배!(?: 오염 \+(\d))?/.exec(r)) { const e = eraBy(m[1]); if (e != null) out.push({ t: 'rule', i, e, first: m[2] != null, plus: +(m[2] || 0), cont: P1[i].dirt + (cur.queue.some(t => t.kind === 'taint' && t.who === i) ? 3 : 0) }); continue }
      if (m = /^(.+) 워프 · 토큰/.exec(r)) { endJam(); const to = eraBy(m[1]); if (to != null) { out.push({ t: 'warp', i, from: at[i], to, cont: P1[i].dirt }); at[i] = to } continue }
      if (m = /^(.+) 중앙으로 추방$/.exec(r)) { const to = eraBy(m[1]); jam = null; if (to != null) { out.push({ t: 'exile', i, from: at[i], to }); at[i] = to } continue }
      if (m = /^(.+) 중앙으로 복귀$/.exec(r)) { const e = eraBy(m[1]); if (e != null) { out.push({ t: 'return', i, e }); at[i] = e } continue }
      if (/^시간미아가 됨/.test(r)) { out.push({ t: 'lost', i }); continue }
      if (/한 차례 휴식/.test(r)) { out.push({ t: 'rest', i }); continue }
      if (m = /^(.+?) · (.+) 탈취 성공 · 공격 (\d+) · 방어 (\d+)/.exec(r)) { const e = eraBy(m[1]), x = locId(e, m[2]); if (x >= 0) out.push({ t: 'seize', i, k: e + ':' + x, v: prev.es[e]?.tiles[x]?.owner ?? -1, was: +m[4], now: +m[3] }); continue }
      if (/방어 성공/.test(r)) { const p = r.split(' · '), c = keyOf[p.find(s => keyOf[s] != null)], e = eraBy(p[0]), x = e == null ? -1 : [0, 1, 2, 3, 4, 5].find(x => r.includes(' · ' + loc(e, x) + ' · ')) ?? -1; out.push({ t: 'guard', i, c: c ?? 47, k: x >= 0 ? e + ':' + x : undefined, n: Math.max(0, P0[i].money - P1[i].money) }); continue }
      if (/효과로 무효화/.test(r)) { const c = [59, 57, 56, 58].find(k => r.includes(CARD[k].name)); if (jam) jam = { ...jam, v: null }; out.push({ t: 'guard', i, c }); continue }
      if (m = /^(.+) 영향력 −(\d+) · 남은 영향력 (−?-?\d+)/.exec(r)) { const e = jam?.e ?? at[i], x = locId(e, m[1]); if (x >= 0) out.push({ t: 'hit', i: jam?.i ?? i, k: e + ':' + x, was: prev.es[e]?.tiles[x]?.v ?? +m[3] + +m[2], now: Math.max(0, +m[3]), c: jam?.k ?? 2 }); continue }
      if (m = /^보급 \+(\d+)/.exec(r)) { out.push({ t: 'gain', i, n: +m[1] }); continue }
      if (m = /^(.+) \/ /.exec(r)) {
        const c = keyOf[m[1]]; if (c == null || CARD[c].type !== '미래 개변') continue
        const target = r.slice(m[0].length), e = eraBy(target), open = cur.path.map(E).filter(z => z.tiles.length && !z.destroyed), from = [...cur.path].reverse().find(id => cur.es[id].king === i && id !== 7) ?? cur.path[0]; takeEv(i, c); out.push({ t: 'revise', i, c, e: from })
        const diff = f => prev.es[e]?.tiles.map((t, x) => f(t, cur.es[e].tiles[x]) ? e + ':' + x : null).filter(Boolean) || []
        if (c === 122) out.push({ t: 'protect', e }); if (c === 124) out.push({ t: 'restore', e }); if (c === 130) out.push({ t: 'gift' }); if (c === 148) out.push({ t: 'stasis', e }); if (c === 151) out.push({ t: 'collapse', e })
        if (c === 128) out.push({ t: 'retile', e, ks: diff((a, b) => a.id !== b?.id) }); if (c === 144) out.push({ t: 'retile', e, ks: diff((a, b) => a.owner !== b?.owner), own: i }); if (c === 146 || c === 147) out.push({ t: 'neutral', e, ks: diff((a, b) => a.owner >= 0 && b?.owner < 0) })
        if (c === 145) { const mv = P0.filter(p => p.e === e && !p.lost).map(p => p.id), to = P1[mv[0]]?.e; if (mv.length && to != null) out.push({ t: 'flow', who: mv, from: e, to }) }
        if (c === 149) out.push({ t: 'butterfly', ks: open.flatMap(z => z.tiles.map((t, x) => prev.es[z.id]?.tiles[x] && prev.es[z.id].tiles[x].v > t.v ? z.id + ':' + x : null).filter(Boolean)) })
        if (c === 150) { const was = prev.es.filter(z => cur.es[z.id] && z.inPlay && z.alt !== cur.es[z.id].alt); if (was.length) out.push({ t: 'cataclysm', was }) }
        if (c === 156) out.push({ t: 'split', add: cur.es.filter(z => !prev.es[z.id]).map(z => z.id) })
        continue
      }
      const c = keyOf[r]; if (c == null) continue // 카드 한 장을 냈다
      const ev = takeEv(i, c), ty = CARD[c].type
      if (ty === '방해') { endJam(); const v = names.indexOf(ev?.detail ?? ''); jam = { i, k: c, v: v < 0 ? null : v, e: at[i] }; out.push({ t: 'cast', i, c }); if (c === 10) { const e = at[i], x = cur.es[e].tiles.findIndex((t, x) => t.block === i && prev.es[e].tiles[x]?.block !== i); if (x >= 0) { jam = null; out.push({ t: 'block', i, k: e + ':' + x }) } } }
      else if (ty === '즉시 방어') { if ([47, 48].includes(c)) continue; if (jam && c !== 53 && c !== 55 && c !== 49) jam.def = c, jam.v = i; else out.push({ t: 'guard', i, c, n: c === 55 ? Math.max(0, P1[i].money - P0[i].money) : 0 }) }
      else if (ty === '사전 방어') { let k; for (const z of cur.es) z.tiles.forEach((t, x) => { if (t.guard.includes(c) && !prev.es[z.id]?.tiles[x]?.guard.includes(c)) k = z.id + ':' + x }); out.push({ t: 'guard', i, c, k, set: 1 }) }
      else if (ty === '특수' && ![28, 29, 30, 31].includes(c)) { out.push({ t: 'cast', i, c }); if ([20, 21, 22, 23, 24, 43].includes(c)) { const n = P1[i].money - P0[i].money; if (n > 0) out.push({ t: 'gain', i, n }) } if ([39, 40].includes(c)) out.push({ t: 'boost', i }); if ([41, 42].includes(c)) out.push({ t: 'pure', i }) }
    }
    if (cur.queue[0]?.kind !== 'hit') endJam()
    out.push(...late)
    if (cur.done && !prev.done) {
      out.push({ t: 'finale' }); const s = G.ps.map(stats)
      for (const c of commonCards()) { const w = s.filter(x => x.achieved.includes(c)).map(x => x.p.id); if (w.length) out.push({ t: 'mission', who: w, name: D[c].name, desc: `+${RULE.common}점` }) }
      for (const x of s) { if (x.expert.length) out.push({ t: 'family', who: x.p.id, list: x.expert.map(k => fields[k]) }); if (x.goal && x.p.goal != null) out.push({ t: 'goal', i: x.p.id, name: D[x.p.goal].name, desc: D[x.p.goal].desc, final: true }) }
    }
    return out
  }
  // 화면을 그릴 때마다 불린다. 장면은 줄을 서서 차례로 나오고, 그동안 AI는 기다린다.
  let tip = null
  function watch() {
    const old = tip, keep = [cur, prev]; tip = snap(); cur = tip; prev = old
    if (!old) {
      seenEv = Math.max(0, ...G.events.map(e => e.id)); jam = null
      if (level === 0 && cur.round === 1 && cur.step === 0 && !cur.done && cur.log.length < 12) { const e = cur.path.map(E).find(z => z.tiles.length && z.id !== 7)?.id; add([{ t: 'round', r: 1, e, order: cur.ps.map((_, n) => (cur.lead + n) % cur.ps.length) }]) }
      else if (!playing) [cur, prev] = keep
      return
    }
    let l = []; if (tip.ps.length === old.ps.length) try { l = derive() } catch (e) { console.error(e) }
    const hid = level === 2 || modal && reading && !tip.done, seen = e => !hid && (level === 0 || BIG.has(e.t))
    noises(fresh_(tip.log, old.log), l.filter(e => !seen(e)), old); add(l.filter(seen))
    if (playing && keep[0]) [cur, prev] = keep
  }
  // 장면이 없는 행동과, 연출을 꺼서 보이지 않는 사건에도 소리는 난다
  function noises(lines, off, old) {
    if (api.trace) return
    const mine = i => i === viewer, q = []
    for (const [, L] of lines) {
      const i = tip.ps.findIndex(p => L.startsWith(p.name + ' · ')); if (i < 0) continue; const r = L.slice(tip.ps[i].name.length + 3), v = mine(i) ? 1 : .55
      const n = / 이동$/.test(r) && !/강제/.test(r) ? 'move' : r === '토큰 +3' ? 'coins' : r === '카드 2장 뽑기' ? 'draw' : /^정화 /.test(r) ? 'clean' : /영향력 \d+ 행사$/.test(r) ? 'bid' : null
      if (n) q.push(() => SFX.play(n, { v, delay: .05 }))
    }
    off.slice(0, 3).forEach((e, k) => q.push(() => SFX.scene(e, 1.6, { v: mine(e.i) ? .8 : .5, delay: k * .5 })))
    q.slice(-4).forEach(f => f())
    const was = old.queue[0]?.who ?? old.turn, now_ = G.queue[0]?.who ?? G.turn
    if (tip.done || now_ !== viewer) { if (was === viewer && now_ !== viewer && !q.length && !tip.done) SFX.play('end', { v: .8 }); return }
    if (was !== viewer || G.queue[0]?.who === viewer && old.queue[0]?.who !== viewer) { const k = G.queue[0]?.kind; api.cue = k === 'bid' || k === 'hit' || k === 'lost' || k === 'taint' ? 'alert' : k ? 'select' : 'turn' }
  }
  function add(l) {
    if (!l.length) return; if (api.trace) { l.forEach(e => api.trace(e, tip, prev)); return } const st = tip, pv = prev; queue.push(...l.map(ev => ({ ev, st, pv })))
    if (queue.length > 14) queue = queue.filter((q, n) => n >= queue.length - 6 || BIG.has(q.ev.t)).slice(-14) // 온라인에서 밀리면 굵직한 장면만
    if (!playing) run()
  }
  const names_ = ev => { const n = new Set(['void', 'portal', 'p_shield', 'p_chain', 'p_lock']); for (const u of [ev.e, ev.from, ev.to, ...(ev.add || [])]) if (E(u)) n.add(poster(E(u))); if (ev.c != null) n.add('c' + ev.c); return [...n] }
  async function run() {
    playing = true; root = document.getElementById('fx'); root.hidden = false; root.innerHTML = '<div class="fx-stage"></div><canvas></canvas><div class="fx-bars"></div><button class="fx-skip" type="button">모두 건너뛰기</button><p class="fx-hint">화면을 누르면 다음 장면</p>'
    stage = root.firstChild; cv = q('canvas', root); g = cv.getContext('2d'); size(); addEventListener('resize', size)
    let all = false; const live = { on: true }, kill = () => { if (tok && !tok.dead) { SFX.cut(); tok.dead = true; tok.kill.splice(0).forEach(f => f()) } }
    root.onclick = e => { if (e.target.closest('.fx-skip')) all = true; kill() }; stopAll = () => { all = true; live.on = false; queue = []; kill() }
    const key = e => { if (e.key === 'Escape') { all = true; kill() } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); kill() } }; addEventListener('keydown', key)
    go(root, [{ opacity: 0 }, { opacity: 1 }], 200)
    while (queue.length) {
      if (all) { queue = []; break }
      const { ev, st, pv } = queue.shift(); cur = st; prev = pv; tok = { dead: false, kill: [] }; speed = (cur.ps[ev.i ?? 0]?.ai ? 1.25 : 1) * (fast ? 1.7 : 1)
      root.dataset.scene = ev.t === 'exile' ? 'warp' : ev.t; preload(names_(ev)); SFX.scene(ev, speed)
      try { await SC[ev.t](ev) } catch (e) { if (e !== SKIP) console.error(e) }
      const t = tok; tok = { dead: false, kill: [] }; t.dead = true; still(); stage.getAnimations().forEach(a => a.cancel()); stage.innerHTML = ''
    }
    removeEventListener('keydown', key); removeEventListener('resize', size); root.onclick = null; root.hidden = true; root.innerHTML = ''; playing = false
    const f = later_; later_ = null; if (live.on) f?.()
  }
  const need = new Set(), preload = l => l.forEach(n => { if (!need.has(n)) { need.add(n); img(n) } })
  const api = {
    watch,
    after(f) { const g_ = () => { const c = api.cue; api.cue = null; if (c) SFX.play(c, { delay: .1 }); f() }; if (playing) later_ = g_; else g_() },
    reset() { stopAll(); queue = []; later_ = null; tip = null; jam = null },
    forget(l) { for (const n of l) delete imgs[n] },
    push(l) { if (!tip) tip = snap(); add(l) },
    test(ev) { tip = snap(); prev = tip; add([ev]) }, stop() { stopAll() },
    get busy() { return playing }, get on() { return level < 2 }, get level() { return level }, LEVELS,
    next() { level = (level + 1) % 3; try { localStorage.setItem('tp-fx', level) } catch { } return level }, preload
  }
  return api
})()
// ═══ shop.js ═══
// 캐릭터, 의상, 골드. 의상은 겉모습만 바꾸며 게임 규칙에는 영향을 주지 않는다.
const CHARS=['비행사','탐정','학자','잠수부','발명가','탐험가','안드로이드','라크','결투가','태엽 인형'];
// 비행사만 처음부터 쓸 수 있다. hide는 풀기 전까지 조건을 감춘다. AI 대전의 기록만 센다.
const UNLOCK={
 5:{t:'보통 이상 AI 대전 10판 끝내기',n:10,k:'played'},
 4:{t:'보통 이상 AI 대전에서 미래 개변 모두 30번',n:30,k:'revised'},
 1:{t:'어려움 AI만 있는 대전에서 5번 승리',n:5,k:'hardwin'},
 2:{t:'훈장 10개 모으기',n:10,k:'medals'},
 3:{t:'시간미아가 된 판에서 보통 이상 AI를 이기기',n:1,k:'lostwin',hide:1},
 6:{t:'어려움 AI 3명과 겨뤄 22세기를 지배한 채 승리',n:1,k:'droid4',hide:1},
 7:{t:'시나리오 챕터1 마치기',n:30,k:'scn'},
 8:{t:'다른 사람과 한 온라인 대전에서 1등 3번',n:3,k:'netwin'},
 9:{t:'미니게임 60단계 깨기',n:60,k:'mini'}
};
const STATS=['played','hardwin','revised','lostwin','droid4','netwin'];
// 미니게임: [단계 수, 열리는 장]. 그 장을 마치면 할 수 있고, 1단계부터 차례로 깬다
const MINI={sneak:[10,6],tide:[10,9],gather:[10,13],herd:[10,14],fire:[8,15],rex:[10,16],lava:[10,17],star:[8,18],pipe:[20,19],letter:[20,20],light:[20,21],past:[3,22],song:[20,23],echo:[3,24],day:[10,25],scale:[20,26],dial:[20,27],push:[20,28],route:[20,30]};
const SLOTS=[['hat','모자'],['top','옷'],['pants','바지'],['shoes','신발'],['acc','손'],['acc','등'],['acc','어깨'],['acc','몸 둘레'],['acc','발밑']];
// 액세서리마다 다는 자리. 자리가 다르면 함께 달 수 있다
const PART=[4,4,4,5,5,4,6,4,4,5,7,8,4,4,4,5,5,5,6,6,6,7,7,7,8,8,8],bareLook=c=>[c,...SLOTS.map(()=>-1)],hasAcc=(l,v)=>l?.[PART[v]+1]===v&&l.length>9;
const GOODS={
 hat:[['뉴스보이 캡',20],['밀짚모자',28],['선장의 삼각모',35],['톱니 실크해트',42],['시간왕의 왕관',50],['자주색 베레모',24],['털 방한모',32],['선원 모자',38],['우편국 제모',45],['붉은 깃 투구',65],['라크의 두건',0]],
 top:[['리넨 셔츠',40],['가죽 조끼',60],['해군 제복',80],['진홍 연미복',100],['황금 태엽 갑옷',120],['줄무늬 선원 셔츠',45],['꽈배기 스웨터',55],['트렌치코트',75],['우편국 제복',90],['우주복 상의',130]],
 pants:[['면바지',30],['줄무늬 바지',45],['승마 바지',60],['금장 벨벳 바지',80],['태엽 각반',100],['반바지',30],['체크 바지',45],['가죽 덧댄 바지',60],['우편국 제복 바지',75],['우주복 하의',110]],
 shoes:[['캔버스화',30],['가죽 장화',45],['은행가의 구두',60],['날개 신발',80],['시간의 부츠',100],['가죽 샌들',35],['털 방한화',50],['롤러스케이트',70],['우편국 제화',75],['우주 부츠',110]],
 acc:[['들꽃 한 송이',10],['여행자의 등불',45],['별의 지팡이',90],['진홍 망토',140],['황금 태엽 날개',200],['붉은 양산',35],['우편 가방',50],['풍선 세 개',60],['태엽 새',120],['시간 엔진 배낭',220],['은하수 고리',1000],['스케이트보드',300],['놋쇠 망원경',40],['막대사탕',15],['시간 지도',55],['나비 날개',160],['여행 배낭',70],['종이비행기 날개',130],['앵무새',95],['꼬마 용',180],['가죽 물통',30],['비눗방울',60],['도는 나뭇잎',75],['떠다니는 책',150],['뭉게구름',200],['하늘 양탄자',250],['나무 썰매',120]]
};
// 팔지 않고 시나리오를 마치면 받는 옷 {상품: 장}
const REWARD={hat10:5};
// 시나리오를 처음 마쳤을 때 받는 골드. 1장부터 순서대로
const SCNGOLD=[10,10,15,15,30,20,30,30,20,25,25,50,20,25,25,30,30,60,30,30,30,35,30,60,35,35,35,35,50,80,30,30,30,45,30,30,35,45,30,35,30,50,30,30,35,50,35,35,40,55,35,40,40,60,100];
// 상품 이름을 [부위, 번호]로 나눈다. 없는 상품이면 null
const wareOf=k=>{const m=/^(hat|top|pants|shoes|acc)(\d{1,2})$/.exec(k);return m&&GOODS[m[1]][+m[2]]&&String(+m[2])===m[2]?[m[1],+m[2]]:null};
// 상품 그림에서 물건이 있는 자리 [x,y,폭,높이] (560×800 기준)
const WARE={"hat0":[179,131,203,107],"top0":[113,315,304,241],"pants0":[202,502,156,147],"shoes0":[208,634,140,54],"acc0":[79,235,94,204],"hat1":[128,118,304,116],"top1":[113,315,304,248],"pants1":[204,502,152,147],"shoes1":[202,573,156,115],"acc1":[23,245,111,154],"hat2":[127,68,294,162],"top2":[111,307,315,277],"pants2":[193,502,175,147],"shoes2":[208,634,141,55],"acc2":[73,132,102,200],"hat3":[147,61,266,173],"top3":[111,312,315,287],"pants3":[202,502,156,148],"shoes3":[152,560,253,128],"acc3":[70,309,422,359],"hat4":[177,69,206,152],"top4":[111,309,315,263],"pants4":[194,502,172,147],"shoes4":[203,580,154,108],"acc4":[67,148,440,325],"hat5":[185,108,230,115],"top5":[111,310,315,246],"pants5":[200,502,160,146],"acc5":[29,102,194,200],"hat6":[173,106,215,258],"top6":[111,299,315,268],"pants6":[202,502,156,147],"acc6":[88,334,341,287],"hat7":[160,111,242,115],"top7":[111,297,315,323],"pants7":[201,502,158,149],"acc7":[38,36,170,342],"hat8":[191,111,178,113],"top8":[111,310,315,266],"pants8":[202,502,156,147],"acc8":[12,250,230,118],"hat9":[181,31,199,276],"top9":[109,306,317,259],"pants9":[198,502,164,151],"acc9":[90,192,392,443],"hat10":[155,42,252,313],"shoes5":[205,611,148,81],"shoes6":[196,576,168,114],"shoes7":[202,564,156,134],"shoes8":[202,579,156,110],"shoes9":[195,578,170,114],"acc12":[0,277,188,143],"acc13":[75,168,104,293],"acc14":[51,265,151,129],"acc15":[55,186,464,334],"acc16":[111,263,358,271],"acc17":[28,227,516,236],"acc18":[353,176,90,235],"acc19":[298,183,206,248],"acc20":[203,333,225,289],"acc21":[76,311,411,282],"acc22":[59,328,441,284],"acc23":[78,311,416,262],"acc24":[50,637,462,124],"acc25":[8,630,540,85],"acc26":[4,597,478,126],"acc10":[58,331,441,258],"acc11":[34,575,489,131]};
// 순위 골드: [인원][난이도] = 1등부터. AI 난이도가 섞이면 가장 쉬운 AI를 따른다.
const PRIZE={2:{easy:[10],normal:[25],hard:[35]},3:{easy:[12,5],normal:[32,12],hard:[45,18]},4:{easy:[15,7,3],normal:[45,20,10],hard:[60,30,15]}};
// 훈장 골드. 순서는 훈장 번호와 같다.
const MEDALGOLD=[25,30,30,20,20,20,10,10,30,20,15,15,15,10,30,15,20,25,30,30];
const Wallet=(()=>{
 const KEY='TimeParadoxKR-wallet',int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
 const w={},fits=(i,v)=>int(v,0,99)&&(i<4||PART[v]===i);
 // 저장된 값에서 올바른 것만 골라낸다. 서버에서 받은 기록도 이 과정을 거친다.
 function clean(o){
  const w={gold:0,owned:[],char:0,wear:{},medals:[],stats:Object.fromEntries(STATS.map(k=>[k,0])),scn:0,paid:0,won:{},mini:{}};if(!o||typeof o!=='object')return w;
  if(int(o.gold,0,1e7))w.gold=o.gold;if(int(o.char,0,CHARS.length-1))w.char=o.char;
  if(Array.isArray(o.owned))w.owned=[...new Set(o.owned.filter(k=>typeof k==='string'&&wareOf(k)))];
  if(Array.isArray(o.medals))w.medals=[...new Set(o.medals.filter(i=>int(i,1,20)))];
  // 예전에는 액세서리를 하나만 달아서 다섯 칸이었다
  for(const c in CHARS)if(Array.isArray(o.wear?.[c])){const v=o.wear[c].slice();if(v.length===5){const a=v[4];v[4]=-1;if(PART[a])v[PART[a]]=a}w.wear[c]=SLOTS.map(([s],i)=>fits(i,v[i])&&w.owned.includes(s+v[i])?v[i]:-1)}
  for(const k in MINI)if(int(o.mini?.[k],1,MINI[k][0]))w.mini[k]=o.mini[k];
  if(int(o.scn,0,99))w.scn=o.scn;if(int(o.paid,0,99))w.paid=Math.min(o.paid,w.scn);
  for(const k of STATS)if(int(o.stats?.[k],0,1e6))w.stats[k]=o.stats[k];
  for(const i in o.won||{})if(int(+i,1,20)&&o.won[i]&&int(o.won[i].at,0,9e15))w.won[i]={at:o.won[i].at,n:int(o.won[i].n,2,4)?o.won[i].n:2};
  return w
 }
 const fill=o=>{const {won,...v}=clean(o);Object.assign(w,v)};
 try{fill(JSON.parse(localStorage.getItem(KEY)))}catch{fill(null)}
 let ok=true;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(w))}catch{if(ok&&typeof toast==='function')toast('이 브라우저에는 골드를 저장할 수 없습니다.');ok=false}if(typeof Account!=='undefined')Account.touch()};
 // 마친 장의 골드와 의상을 준다. paid는 어디까지 받았는지다. 골드가 생기기 전에 마친 장도 처음 열 때 받는다.
 function reward(){let n=0;while(w.paid<w.scn)n+=SCNGOLD[w.paid++]||0;w.gold+=n;let add=0;for(const k in REWARD)if(w.scn>=REWARD[k]&&!w.owned.includes(k)){w.owned.push(k);add=1}return n||add?(n||0):null}
 if(reward()!=null)save();
 const wearOf=c=>(w.wear[c]||SLOTS.map(()=>-1)).slice();
 // 훈장마다 한 번만 지급한다. 골드가 생기기 전에 얻은 훈장도 처음 열 때 받는다.
 function medals(won){let n=0;for(const id of Object.keys(won).map(Number))if(int(id,1,20)&&!w.medals.includes(id)){w.medals.push(id);n+=MEDALGOLD[id-1]}if(n){w.gold+=n;save()}return n}
 function place(){const s=rank(),me=s.find(z=>z.p.id===0);return 1+s.filter(z=>z.total>me.total||z.total===me.total&&(z.d>me.d||z.d===me.d&&z.r>me.r)).length}
 // ── 캐릭터 해금 ──
 const steps=()=>Object.values(w.mini).reduce((a,b)=>a+b,0),count=c=>({medals:w.medals.length,scn:w.scn,mini:steps()})[UNLOCK[c].k]??w.stats[UNLOCK[c].k],isOpen=c=>!UNLOCK[c]||count(c)>=UNLOCK[c].n,openNow=()=>Object.keys(CHARS).map(Number).filter(isOpen),cur=()=>isOpen(w.char)?w.char:0;
 let known=openNow();
 const goal=c=>{const u=UNLOCK[c];return isOpen(c)?'':u.hide?'?????':u.t+(u.n>1?` (${Math.min(count(c),u.n)}/${u.n})`:'')};
 // 행동이 끝날 때마다 부른다. 시간미아가 된 적이 있는지 기억한다.
 function watch(){if(G?.solo&&!net&&!G.done&&G.ps[0].lost)G.strayed=1}
 // 새로 풀린 캐릭터를 알린다.
 function reveal(){const l=openNow(),add=l.filter(c=>!known.includes(c));known=l;if(!add.length)return;const say=()=>toast(`새 캐릭터 ‘${add.map(c=>CHARS[c]).join('’, ‘')}’를 쓸 수 있습니다.`,'coins');if(!G?.solo||net||G.scn)return void setTimeout(say,600);G.newChars=[...G.newChars||[],...add];if(!G.done)say()}
 // 온라인 대전이 끝나면 한 번만 센다. 사람이 둘 이상 있던 판에서 혼자 1등을 했을 때다
 function netSettle(){
  if(!net||!G?.done||viewer<0||G.ps.filter(p=>!p.ai).length<2)return;const s=rank();
  if(s[0].p.id===viewer&&!(s[1].total===s[0].total&&s[1].d===s[0].d&&s[1].r===s[0].r))w.stats.netwin++;save();reveal()
 }
 // 미니게임의 단계를 깼다. 처음 깬 단계면 true
 function mini(k,n){if((w.mini[k]||0)>=n||n>MINI[k][0])return false;w.mini[k]=n;save();return true}
 // 게임이 끝나는 순간 한 번만 부른다. 결과는 저장한 게임에 남겨 다시 주지 않는다.
 function settle(){
  if(!G?.done||G.paid||net||!G.solo||G.scn)return;
  const ai=G.ps.filter(p=>p.ai).map(p=>p.level),lv=ai.includes('easy')?'easy':ai.includes('normal')?'normal':'hard',at=place(),gold=PRIZE[G.ps.length]?.[lv]?.[at-1]||0;
  G.paid={at,gold,medal:0};w.gold+=gold;
const t=w.stats,me=G.ps[0],win=at===1;
  if(lv!=='easy'){t.played++;t.revised+=me.changed|0;if(win&&(G.strayed||me.lost))t.lostwin++}
  if(win&&lv==='hard'){t.hardwin++;if(G.ps.length===4&&E(7).king===0)t.droid4++}
  save()
 }
 return{KEY,clean,
  dump:()=>JSON.parse(JSON.stringify(w)),
  load(o,quiet){fill(o);const r=reward();known=openNow();if(!quiet||r!=null)save()},
  get gold(){return w.gold},get char(){return cur()},get scn(){return w.scn},passStage(n){if(n<=w.scn)return 0;w.scn=n;const g=reward()||0;save();return g},isOpen,goal,watch,reveal,owns:k=>w.owned.includes(k),wearOf,medals,settle,netSettle,mini,get minis(){return w.mini},get steps(){return steps()},
  look:(c=cur())=>[c,...wearOf(c)],
  pick(c){if(int(c,0,CHARS.length-1)&&isOpen(c)){w.char=c;save()}},
  put(c,wear){w.wear[c]=wear.map((v,i)=>fits(i,v)&&w.owned.includes(SLOTS[i][0]+v)?v:-1);save()},
  buy(keys){const l=[...new Set(keys)].filter(k=>wareOf(k)&&!REWARD[k]&&!w.owned.includes(k)),sum=l.reduce((n,k)=>n+priceOf(k),0);if(!l.length||sum>w.gold)return false;w.gold-=sum;w.owned.push(...l);save();return true}
 }
})();
const priceOf=k=>{const m=wareOf(k);return m?GOODS[m[0]][m[1]][1]:0};
// 은하수 고리(10)와 스케이트보드(11)는 움직일 때 효과가 있다. 목이 있는 신발은 바지 위에 그린다
const HALO=10,BOARD=11,ride=l=>l?.length>9&&l[9]>=0,HIGH=[1,4,6,7,8,9],NOTE={acc10:'움직일 때마다 별빛이 반짝입니다',acc11:'움직일 때 보드를 타고 미끄러집니다',acc24:'움직일 때 구름을 타고 미끄러집니다',acc25:'움직일 때 양탄자를 타고 날아갑니다',acc26:'움직일 때 썰매를 타고 미끄러집니다'};
// ── 겹쳐 입히기 ──
const Doll=(()=>{
 const imgs={},made=new Map();
 // 100부터는 시나리오 인물이다. 어깨에 멘 우편 가방(6)은 손에 다른 것을 들면 편지를 빼고 그린다
 const layersOf=([c,...v],seat)=>{if(c>99&&c<108)c-=100;if(c>=CHARS.length)return[...(seat>=0?['w_base'+seat]:[]),'npc'+(c>99?c-100:c)];const [hat,top,pants,shoes,hand=-1,back=-1,side=-1,ring=-1,foot=-1]=v,n=[];if(back>=0)n.push('acc'+back);seat>=0&&n.push('base'+seat);if(foot>=0)n.push('acc'+foot);const s_=shoes<0?'shoes_d'+c:'shoes'+shoes,p_=pants<0?'pants_d'+c:'pants'+pants;n.push(...HIGH.includes(shoes)?[p_,s_]:[s_,p_],top<0?'top_d'+c:'top'+top);if(side===6||side===20)n.push('acc'+side+(side===6&&hand>=0?'!':''));if(hand>=0||side!==6)n.push(hand>=0?'acc'+hand:'prop_d'+c);n.push('head'+c,hat<0?'hat_d'+c:'hat'+hat);if(side>6&&side<20)n.push('acc'+side);if(ring>=0)n.push('acc'+ring);return n.map(k=>'w_'+k)};
 const ready=async n=>{while(!pictures[n])await new Promise(r=>setTimeout(r,80));const i=imgs[n]??=Object.assign(new Image(),{src:pictures[n]});await i.decode();return i};
 function draw(look,seat=0,h=560,emo=''){
  const id=JSON.stringify([look,seat,h,emo]);
  if(!made.has(id))made.set(id,(async()=>{const names=layersOf(look,seat),half=names.map(n=>n.endsWith('!')),lift=look[9]>=0&&look.length>9?i=>(/^w_base/.test(names[i])||names[i]==='w_acc'+look[9])?0:-c.height*.05:()=>0,l=await Promise.all(names.map(n=>n.replace('!','')).map(n=>emo&&/^w_head/.test(n)&&pictures['f'+n.slice(6)+'_'+emo]?'f'+n.slice(6)+'_'+emo:n).map(ready)),c=document.createElement('canvas');c.height=h;c.width=Math.round(h*.7);const x=c.getContext('2d');x.imageSmoothingQuality='high';if(emo){c.width=c.height=0;c.height=h*.72;c.width=Math.round(h*.63);const z=h*1.18;const W=z*.7,L=(c.width-W)/2;l.forEach((i,k)=>half[k]?x.drawImage(i,i.width*.35,0,i.width*.65,i.height,L+W*.35,-h*.02,W*.65,z):x.drawImage(i,L,-h*.02,W,z))}else l.forEach((i,k)=>half[k]?x.drawImage(i,i.width*.35,0,i.width*.65,i.height,c.width*.35,lift(k),c.width*.65,c.height):x.drawImage(i,0,lift(k),c.width,c.height));const b=await new Promise(r=>c.toBlob(r));return URL.createObjectURL(b)})().catch(e=>{made.delete(id);throw e}));
  return made.get(id)
 }
 // 비동기로 완성되면 채워 넣는 그림
 let seq_=0;
 const html=(look,seat=0,h=560,cls='',alt='')=>{const id='doll'+(++seq_);draw(look,seat,h).then(u=>{const e=document.getElementById(id);if(e)e.src=u}).catch(()=>{});return `<img id="${id}" class="${cls}" src="${BLANK}" alt="${alt}" draggable="false">`};
 // 이번 판의 말 그림을 자리마다 바꿔 끼운다.
 let now_='';
 async function cast(){
  const looks=G.ps.map((p,i)=>G.scn&&p.look?.[0]>99?p.look:cleanLook(p.look)||bareLook(i%7)),id=JSON.stringify(looks);if(id===now_)return;now_=id;
  const urls=await Promise.all(looks.map((l,i)=>draw(l,i))).catch(()=>null);if(!urls||now_!==id)return;
  urls.forEach((u,i)=>{const old=pictures['pawn'+i];if(old===u)return;pictures['pawn'+i]=u;document.querySelectorAll('img').forEach(e=>{const s=e.getAttribute('src');if(s===old||s===BLANK+'#pawn'+i)e.src=u})});FX.forget?.(urls.map((_,i)=>'pawn'+i))
 }
 return{html,draw,cast}
})();
// ── 캐릭터 고르기 ──
function charPicker(){
 return `<div class="charPick" role="radiogroup" aria-label="내 캐릭터">${CHARS.map((n,i)=>{const ok=Wallet.isOpen(i),on=i===Wallet.char;return `<button type="button" role="radio" aria-checked="${on}" class="${on?'on':''} ${ok?'':'shut'}" ${ok?'':'aria-disabled="true"'} data-char="${i}" onclick="pickChar(${i})">${Doll.html(ok?Wallet.look(i):bareLook(i),0,400,'',n)}<b>${n}</b>${ok?'':`<small>${Wallet.goal(i)}</small>`}</button>`}).join('')}</div>`
}
function pickChar(i){
 if(!Wallet.isOpen(i)){toast(`${CHARS[i]} 해금 조건 · ${Wallet.goal(i)}`);return false}
 Wallet.pick(i);SFX.play('select');const big=document.querySelector('.pickBig img');if(big)Doll.draw(Wallet.look(i),0,900).then(u=>{big.src=u;big.animate([{transform:'translateY(6px)',opacity:.4},{transform:'none',opacity:1}],{duration:160,easing:'ease-out'})});
 document.querySelectorAll('.charPick button').forEach(b=>{const on=+b.dataset.char===i;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});return true
}
const goldTag=n=>`<span class="gold_"><img src="${art('p_coin')}" alt="골드">${n}</span>`;
// ── 상점 ──
const Shop=(()=>{
 let c=0,slot=0,trying=[],from=null;
 const at=v=>slot<4?slot:PART[v],key=(s,v)=>SLOTS[s][0]+v,cart=()=>trying.map((v,s)=>v>=0&&!Wallet.owns(key(s,v))&&!REWARD[key(s,v)]?key(s,v):null).filter(Boolean);
 function open(){
  clearTimeout(timer);if(modal)closeModal(false);screen='shop';document.body.className='inShop';c=Wallet.char;trying=Wallet.wearOf(c);
  root.innerHTML=`<section class="shop"><header class="shopBar">${circle('back','시작 화면으로','Shop.leave()')}<h1>상점</h1><div id="shopGold">${goldTag(Wallet.gold)}</div></header>
  <div class="shopStage"><div class="shopDoll" id="shopDoll"></div><div class="shopName"><b id="shopName"></b><button class="link" onclick="Shop.reset()">되돌리기</button></div><div id="shopChars"></div></div>
  <div class="shopGoods"><div id="shopTabs"></div><div class="wares" id="wares"></div><footer id="shopCart"></footer></div></section>`;
  $('shopChars').innerHTML=charPicker().replaceAll('pickChar(','Shop.char(');syncMusic();paint(true);scrollTo(0,0)
 }
 let turn_=0;
 function paint(all){
  const look=[c,...trying],t=++turn_;Doll.draw(look,0,800).then(u=>{if(t!==turn_||screen!=='shop')return;const d=$('shopDoll'),old=d.querySelector('img'),i=new Image();i.src=u;i.alt=CHARS[c];i.draggable=false;i.decode().catch(()=>{}).then(()=>{if(t!==turn_)return;d.replaceChildren(i);if(old&&!matchMedia('(prefers-reduced-motion: reduce)').matches)i.animate([{transform:'scale(.965,1.025)'},{transform:'scale(1.02,.985)',offset:.5},{transform:'none'}],{duration:260,easing:'ease-out'})})});
  $('shopName').textContent=CHARS[c];
  $('shopTabs').innerHTML=[['의상',0,4],['액세서리',4,9]].map(([t,a,b])=>`<span><i>${t}</i>${SLOTS.slice(a,b).map(([,n],i)=>tab(n,`Shop.slot(${a+i})`,a+i===slot)).join('')}</span>`).join('');
  $('wares').innerHTML=GOODS[SLOTS[slot][0]].map(([n,p],v)=>{
   if(slot>3&&PART[v]!==slot)return'';const k=key(slot,v),own=Wallet.owns(k),on=trying[at(v)]===v,[x,y,w,h]=WARE[k],m=Math.max(w,h)*1.12,L=(x+w/2-m/2),T=(y+h/2-m/2);
   return `<button class="ware ${on?'on':''} ${own?'own':''}" aria-pressed="${on}" onclick="Shop.wear(${v})"><span class="wareArt"><img src="${art('w_'+k)}" alt="" draggable="false" style="width:${56000/m}%;left:${-L/m*100}%;top:${-T/m*100}%"></span><b>${n}</b><small>${own?(on?'착용 중':'보유'):REWARD[k]?`시나리오 ${REWARD[k]}장 보상`:goldTag(p)}</small></button>`}).join('');
  const l=cart(),sum=l.reduce((a,k)=>a+priceOf(k),0),lack=sum-Wallet.gold,names=l.map(k=>{const m=wareOf(k);return GOODS[m[0]][m[1]][0]});
  $('shopCart').innerHTML=l.length?`<div><b>${names.join(', ')}</b><small>${lack>0?`${lack}골드가 모자랍니다`:l.map(k=>NOTE[k]).find(Boolean)||'사면 바로 입습니다'}</small></div><button class="btn primary" onclick="Shop.buy()" ${lack>0?'disabled':''}>${goldTag(sum)} 구매</button>`:'';
  $('shopGold').innerHTML=goldTag(Wallet.gold)
 }
 // 가진 옷은 바로 저장하고, 사지 않은 옷은 이 화면에서만 입어 본다.
 const keep=()=>{const was=Wallet.wearOf(c);Wallet.put(c,trying.map((v,s)=>v<0||Wallet.owns(key(s,v))?v:was[s]));const b=document.querySelector(`#shopChars [data-char="${c}"] img`);if(b)Doll.draw(Wallet.look(c),0,300).then(u=>b.src=u)};
 return{open,
  refresh(){$('shopGold').innerHTML=goldTag(Wallet.gold);paint()},
  leave(){home()},
  slot(i){slot=i;paint();$('shopTabs').querySelectorAll('button')[i]?.scrollIntoView({inline:'center',block:'nearest'})},
  wear(v){const i=at(v),on=trying[i]!==v;trying[i]=on?v:-1;SFX.play(on?'select':'close');keep();paint();if(on&&slot>3&&(v===HALO||PART[v]===8))setTimeout(()=>{const d=$('shopDoll')?.querySelector('img');if(!d||trying[i]!==v)return;if(v===HALO)Spark.burst(d,34);else if(PART[v]===8){SFX.play(v===BOARD?'roll':'open');d.animate([{translate:'-46% 0',rotate:'7deg'},{translate:'4% 0',rotate:'-4deg',offset:.8},{translate:'0 0',rotate:'0deg'}],{duration:640,easing:'cubic-bezier(.2,.7,.3,1)'})}},260)},
  reset(){trying=Wallet.wearOf(c);SFX.play('close');paint()},
  char(i){if(!pickChar(i))return;c=i;trying=Wallet.wearOf(c);paint()},
  buy(){const l=cart();if(!Wallet.buy(l))return;SFX.play('coins');keep();paint()}
 }
})();
// 결산 화면의 골드
function goldRecap(){
 if(!G.paid)return '';
 const {at,gold,medal}=G.paid,l=[];l.push([`${at}등`,gold]);if(medal)l.push(['훈장',medal]);
 return `<div class="goldRecap"><h3>받은 골드</h3>${l.map(([n,v])=>`<span>${n} ${goldTag(v?'+'+v:'0')}</span>`).join('')}<span>보유 ${goldTag(Wallet.gold)}</span></div>${G.newChars?.length?`<div class="goldRecap newChars"><h3>새 캐릭터</h3>${G.newChars.map(c=>`<figure>${Doll.html(bareLook(c),0,400,'',CHARS[c])}<figcaption>${CHARS[c]}<small>${UNLOCK[c].t}</small></figcaption></figure>`).join('')}</div>`:''}`
}
// ═══ honors.js ═══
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
  ['42점의 벽','최종 점수 42점 이상을 얻는다'],
  ['세 분야의 거장','한 판에서 계열 업적 점수를 3개 받는다'],
  ['완벽한 시간선','개인 미션, 공통 미션, 첫 번째와 두 번째 시간 개변을 모두 얻는다']]],
 ['불리함을 안고 승리',[
  ['마지막 종의 기적','3~4인전에서 7라운드가 끝났을 때 공개 점수가 꼴찌였다가 이긴다'],
  ['미아의 귀환','시간미아가 된 판에서 이긴다'],
  ['왕관 없는 왕','지배하는 시대 없이 게임을 끝내고 이긴다'],
  ['임무 불이행','개인 미션과 공통 미션을 모두 놓치고 이긴다'],
  ['맨손의 여행자','타임워프와 자유 좌표를 뺀 카드를 4장 이하로 쓰고 이긴다'],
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
  if(me.total>=42)give(10);
  if(me.expert.length>2)give(11);
  if(me.goal&&me.achieved.length&&me.badges.every(Boolean))give(12);
  if(!win)return;
  if(big&&r.last)give(13);
  if(r.lost)give(14);
  if(!me.d)give(15);
  if(!me.goal&&!me.achieved.length)give(16);
  if(r.cards<5)give(17);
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
  readPopup('훈장 보관함',`<div class="honorHead"><b>${n}<i> / ${honorList.length}</i></b><div class="honorBar"><span style="width:${n/honorList.length*100}%"></span></div><p>AI가 모두 보통 이상인 AI 대전에서 얻습니다.</p></div>
  ${HONORS.map(([g,l])=>`<h3 class="honorGroup">${g}</h3><div class="honors">${l.map(([name,desc])=>{const w=won[++id],g=MEDALGOLD[id-1];return `<article class="honor ${w?'got':''}"><img src="${art('honor'+id)}" alt="" draggable="false"><div><b>${name}</b><p>${desc}</p><small>${goldTag(g)} ${w?day(w.at)+' · '+w.n+'인전':'미획득'}</small></div></article>`}).join('')}</div>`).join('')}`,true)
 }
 // 결산 화면에 이번 판에서 조건을 채운 훈장을 적는다.
 const recap=()=>open()&&G.run.got.length?`<div class="honorRecap"><h3>이번 판의 훈장</h3>${G.run.got.map(id=>`<span><img src="${art('honor'+id)}" alt="">${honorList[id-1].name}</span>`).join('')}</div>`:'';
 pay();
 return{KEY,load(o,quiet){won={...o};if(!quiet){try{localStorage.setItem(KEY,JSON.stringify(won))}catch{}}},start,before,pay,show,cabinet,recap,get count(){return Object.keys(won).filter(k=>honorList[k-1]).length},get won(){return won}}
})();
// ═══ account.js ═══
// 계정. 저장은 Cloudflare의 src/player.js가 맡는다. 비밀번호는 이 브라우저에도 서버에도 남지 않는다.
const Account=(()=>{
 const KEY='TimeParadoxKR-account',STASH='TimeParadoxKR-guest',SKIP='TimeParadoxKR-noaccount';
 const ready=/^https?:$/.test(location.protocol)&&!!crypto.subtle;
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
 let me=read(KEY),busy=null,again=false,wait,last=0,state='';
 if(!me?.id||me.uid)me=null;
 const empty=()=>({gold:0,owned:[],char:0,wear:{},medals:[],stats:{},scn:0,paid:0,won:{},mini:{}});
 const snap=()=>({...Wallet.dump(),won:{...Honors.won}});
 const put=s=>{Wallet.load(s);Honors.load(s.won)};
 const blank=s=>!s.gold&&!s.owned.length&&!s.medals.length&&!s.stats.played&&!s.scn&&!Object.keys(s.mini||{}).length&&!Object.keys(s.won).length;
 // ── 합치기 ── 마지막으로 맞춘 상태(base)에서 이 기기와 서버가 각각 바꾼 것을 더한다.
 function merge(base,mine,far){
  const add=(a,b)=>[...new Set([...a,...b])].sort((x,y)=>x>y?1:-1),both=(k)=>mine[k].filter(v=>far[k].includes(v)&&!base[k].includes(v));
  let gold=far.gold+mine.gold-base.gold;
  for(const k of both('owned'))gold+=priceOf(k);      // 두 기기에서 같은 옷을 샀으면 한 벌 값은 돌려준다
  for(const i of both('medals'))gold-=MEDALGOLD[i-1]; // 같은 훈장의 골드는 한 번만
  for(let n=base.paid|0;n<Math.min(far.paid|0,mine.paid|0);n++)gold-=SCNGOLD[n]||0; // 같은 장의 골드도 한 번만
  const wear={};for(const c in CHARS){const b=JSON.stringify(base.wear[c]),v=JSON.stringify(mine.wear[c])!==b?mine.wear[c]:far.wear[c];if(v)wear[c]=v}
  const won={...far.won};for(const i in mine.won)if(!won[i]||mine.won[i].at<won[i].at)won[i]=mine.won[i];
  const stats={};for(const k of STATS)stats[k]=Math.max(0,(far.stats?.[k]|0)+(mine.stats?.[k]|0)-(base.stats?.[k]|0));
  const mini={};for(const k in MINI){const n=Math.max(far.mini?.[k]|0,mine.mini?.[k]|0);if(n)mini[k]=n}
  return{mini,stats,scn:Math.max(far.scn|0,mine.scn|0),paid:Math.max(far.paid|0,mine.paid|0),gold:Math.max(0,gold),owned:add(mine.owned,far.owned),char:mine.char!==base.char?mine.char:far.char,wear,medals:add(mine.medals,far.medals),won}
 }
 const line=s=>JSON.stringify([s.gold,[...s.owned].sort(),s.char,Object.keys(CHARS).map(c=>s.wear[c]||0),[...s.medals].sort((a,b)=>a-b),STATS.map(k=>s.stats?.[k]|0),s.scn|0,s.paid|0,Object.keys(MINI).map(k=>s.mini?.[k]||0),Object.keys(s.won).sort().map(i=>[i,s.won[i].at])]);
 // ── 서버 ──
 class Stop extends Error{}
 async function ask(m){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let r,b;
  try{r=await fetch(serverURL('api/account'),{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},signal:c.signal,body:JSON.stringify(m)});b=await r.json()}
  catch{throw Error('인터넷에 연결되지 않았거나 계정 서버가 응답하지 않습니다.')}finally{clearTimeout(t)}
  return{ok:r.ok,status:r.status,body:b||{}}
 }
 // 비밀번호는 보내지 않는다. 여기서 31만 번 섞은 값만 서버로 간다.
 async function stretch(id,password){
  const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(password.normalize('NFC')),'PBKDF2',false,['deriveBits']);
  return hexBytes(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('time-paradox:'+id),iterations:310000},k,256)))
 }
 async function enter(kind,id,password){
  const r=await ask({kind,id,key:await stretch(id,password)});
  if(!r.ok)throw Error(r.body.error||'계정 서버에서 오류가 났습니다. 잠시 뒤에 다시 해 주세요.');
  return r.body.token
 }
 function broken(who,r){
  if(r.status===401){if(me===who){me.rt='';write(KEY,me)}throw new Stop('로그인이 만료되었습니다. 다시 로그인해 주세요.')}
  throw Error(r.status===429||r.status>=500?'계정 서버가 응답하지 않습니다.':r.body.error||'계정 서버에 저장하지 못했습니다.')
 }
 // 다른 기기가 먼저 저장했으면 rev가 맞지 않아 서버가 거절하고 최신 기록을 준다. 그때는 다시 합친다.
 async function pass(){
  const who=me,with_={id:who.id,token:who.rt};if(!who.rt)throw new Stop('다시 로그인해 주세요.');
  let g=await ask({kind:'load',...with_});if(!g.ok)broken(who,g);
  for(let n=0;n<6;n++){
   const far=g.body.data?Wallet.clean(JSON.parse(g.body.data)):empty();
   if(me!==who)return;
   const mine=snap(),all=merge(who.base||empty(),mine,far);
   if(!g.body.data||line(all)!==line(far)){
    const w=await ask({kind:'save',...with_,rev:g.body.rev,data:JSON.stringify(all)});
    if(w.status===409){g=w;continue}
    if(!w.ok)broken(who,w)
   }
   if(me!==who)return;
   const now=snap(),next=line(now)===line(mine)?all:merge(mine,now,all);
   who.base=all;write(KEY,who);
   if(line(next)!==line(now)){put(next);redraw()}
   if(line(next)!==line(all))again=true;
   return
  }
  throw Error('계정 서버에 저장하지 못했습니다.')
 }
 function sync(){
  if(!me||!ready)return Promise.resolve(false);
  clearTimeout(wait);if(busy){again=true;return busy}
  state='저장하는 중';status();
  return busy=(async()=>{let ok=false;try{do{again=false;await pass()}while(again);ok=true;last=Date.now();state=''}catch(e){state=e.message;if(e instanceof Stop)redraw()}busy=null;status();return ok})()
 }
 const dirty=()=>!!me&&line(snap())!==line(me.base||empty());
 function touch(){if(me&&ready){clearTimeout(wait);wait=setTimeout(sync,700)}}
 function redraw(){if(screen==='home'&&!modal)home();else if(screen==='shop')Shop.refresh()}
 // ── 화면 ──
 let tab_='in';
 const say=m=>{const e=$('acctSay');if(e){e.textContent=m;e.hidden=!m}};
 function status(){const e=$('acctState');if(e)e.textContent=state||(last?`${new Date(last).toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'})}에 저장했습니다.`:'')}
 function dialog(t=tab_){
  tab_=t;
  if(!ready)return popup('아이디로 저장',`<p>파일을 바로 연 상태라 골드와 의상이 이 브라우저에만 저장됩니다. 인터넷 주소로 접속하면 이 창에서 로그인할 수 있습니다.</p>${btn('게임으로','Account.skip()','primary big')}`);
  if(me?.rt){popup('내 계정',`<div class="acct"><b class="acctId">${esc(me.id)}</b><p>골드, 의상, 훈장, 캐릭터가 이 아이디에 저장됩니다. 다른 기기나 브라우저에서도 같은 아이디로 로그인하면 이어집니다.</p><p id="acctState" role="status"></p></div><div class="duo">${btn('로그아웃','Account.leave()')}${btn('지금 저장','Account.sync()','primary')}</div>`);return status()}
  const up=t==='up',mine=!me&&!blank(snap());
  popup(up?'새 계정':'로그인',`<div class="tabs">${tab('로그인',"Account.dialog('in')",!up)}${tab('새 계정',"Account.dialog('up')",up)}</div>
  <form novalidate class="acct" onsubmit="event.preventDefault();Account.submit()">
  <label for="acctName">아이디</label><input id="acctName" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16" value="${esc(me?.id||'')}">
  <label for="acctPw">비밀번호</label><input id="acctPw" type="password" autocomplete="${up?'new-password':'current-password'}" maxlength="64">
  ${up?`<label for="acctPw2">비밀번호 확인</label><input id="acctPw2" type="password" autocomplete="new-password" maxlength="64"><p>아이디는 영문 소문자와 숫자 4~16자, 비밀번호는 8자 이상입니다. 비밀번호를 잊으면 찾을 수 없으니 적어 두세요.</p>`:''}
  ${mine?`<label class="acctKeep"><input id="acctKeep" type="checkbox" checked>이 브라우저에 있는 골드 ${Wallet.gold}개와 의상, 훈장, 캐릭터, 시나리오를 이 아이디로 옮기기</label>`:''}
  <p id="acctSay" class="acctSay" role="alert" hidden></p>
  <button class="btn primary big" id="acctGo">${up?'계정 만들기':'로그인'}</button></form>
  <button type="button" class="link acctSkip" onclick="Account.skip()">로그인하지 않고 시작</button>`);
  if(matchMedia('(hover:hover)').matches)$(me?'acctPw':'acctName').focus()
 }
 async function submit(){
  const up=tab_==='up',id=$('acctName').value.trim().toLowerCase(),pw=$('acctPw').value,keep=$('acctKeep')?.checked;
  if(!/^[a-z0-9]{4,16}$/.test(id))return say('아이디는 영문 소문자와 숫자 4~16자로 적어 주세요.');
  if(up&&pw.length<8)return say('비밀번호는 8자 이상으로 정해 주세요.');
  if(!pw)return say('비밀번호를 적어 주세요.');
  if(up&&pw!==$('acctPw2').value)return say('두 비밀번호가 서로 다릅니다.');
  const go=$('acctGo');go.disabled=true;say('');
  try{
   const rt=await enter(up?'up':'in',id,pw);
   if(me&&me.id!==id){put(empty());me=null}         // 만료된 다른 아이디의 기록은 섞지 않는다
   else if(!me&&keep===false){write(STASH,snap());put(empty())}
   me={id,rt,base:me?.base||null};write(KEY,me);write(SKIP,null);
   if(busy)await busy;const ok=await sync();
   closeModal();if(screen==='home')home();toast(ok?`${id} 아이디로 로그인했습니다.`:state)
  }catch(e){if($('acctGo')){$('acctGo').disabled=false;say(e.message)}else toast(e.message)}
 }
 async function leave(force){
  if(dirty()&&!force&&!await sync()){
   popup('로그아웃',`<p>아직 서버에 저장하지 못한 기록이 있습니다. 지금 로그아웃하면 그 기록은 사라집니다.</p><div class="duo">${btn('그래도 로그아웃','Account.leave(true)')}${btn('취소','closeModal()','primary')}</div>`);return
  }
  if(me?.rt)ask({kind:'out',id:me.id,token:me.rt}).catch(()=>{});
  me=null;state='';last=0;clearTimeout(wait);write(KEY,null);put(read(STASH)?Wallet.clean(read(STASH)):empty());write(STASH,null);write(SKIP,1);closeModal();home()
 }
 function skip(){if(ready)write(SKIP,1);closeModal()}
 function start(){
  if(me&&ready){if(me.rt)sync();else dialog('in');return}
  if(!read(SKIP)&&!sessionStorage.getItem(SKIP)){if(!ready)sessionStorage.setItem(SKIP,'1');dialog('up')}
 }
 const door=()=>`<button class="idDoor" onclick="Account.dialog('in')">${icon('user',18)}<b>${me?esc(me.id):'로그인'}</b></button>`;
 document.addEventListener('visibilitychange',()=>{if(document.hidden?dirty():Date.now()-last>15000)sync()});
 addEventListener('online',()=>sync());
 // 다른 탭에서 바뀐 기록을 따라간다.
 addEventListener('storage',e=>{
  if(e.key===KEY){const n=read(KEY);me=n?.id&&!n.uid?n:null;redraw()}
  else if(e.key===Wallet.KEY||e.key===Honors.KEY){Wallet.load(read(Wallet.KEY)||{},true);Honors.load(read(Honors.KEY)||{},true);redraw()}
 });
 return{start,dialog,submit,leave,skip,sync,touch,door,merge,get id(){return me?.id}}
})();
// ═══ story.js ═══
// 시나리오의 이야기. 규칙과 화면은 scenario.js에 있다.
// 대사: [인물, 말, {emo:표정, bg:장면, cam:'in'|'wide', far:'무전', think:1, as:[이름,소속,직책], fx:'shake'|'flash', sfx:소리}]. 인물이 null이면 지문.
// 표정: calm smile stern worry shock down. 고르기: {ask:[[내 대답, ...뒤따르는 대사], ...]}
//
// 말투 메모. 멋진 말로 끝내지 않는다. 되묻고, 얼버무리고, 앞말을 받아서 평소 하는 말로 쓴다.
//  나          이십 대 신입. 존댓말. “아, 네”, “잠깐만요”, “근데”. 일단 해 보는 편.
//  학자(국장)  일흔쯤 된 사장님. 편한 반말. 곤란하면 말을 돌린다. ‘쉿’은 어릴 때부터 버릇.
//  탐험가      친한 언니 같은 반말. 늘 배가 고프다. / 발명가 빠른 존댓말. 말하다가 고쳐 말한다.
//  탐정        형사 반말. 모르는 사람에게는 존댓말. / 라크 말이 짧다. 무뚝뚝한 아저씨 반말.
//  아서 웰스   점잖은 사장님 존댓말. 상대 말을 부드럽게 넘긴다.
//  김 대리     피곤한 회사원. / 박 과장 늘 뭘 잃어버린다. / 오 부장 숨이 차고 눈치를 본다.
//  서 주임     바쁜 택배 기사 존댓말. / 강 차장 ‘~습니다’로 할 말만 한다.
//  렌          열 살. 애가 하는 말투. / 곽 선배 반말. 단어가 안 나오면 ‘그거’라고 한다.
//  잠수부      큰소리치는 아저씨. / 안드로이드 ‘~습니다’. 농담을 안 하는데 가끔 웃기다.
//  모란        시원시원한 반말. ‘밥은?’이 말버릇. / 꼬마 말이 짧은 아이.
//  이자        은행 상담원 존댓말. 뒤로 갈수록 자기 말을 한다. / 원금 손님에게 반쯤 말을 놓는 은행장.
const CAST={ME:0,TAN:1,HAK:2,DIV:3,BAL:4,HEOM:5,ROB:6,LARK:7,ART:8,KIM:9,PARK:10,OH:11,REN:12,SEO:13,KANG:14,KWAK:15,TRI:16,MOM:17,RAP:18,REX:19,PTE:20,MORAN:21,KID:22,IJA:23,WON:24};
const PEOPLE=[['나','시간 우편국','신입 배달원'],['탐정','시간범죄 수사국','수사관'],['학자','시간 우편국','국장'],['잠수부','소속 없음','심해 인양사'],['발명가','시간 우편국','정비 담당'],['탐험가','시간 우편국','현장 조사원'],['안드로이드','인공지능령','기록 보관원'],['라크','산호군도','등대지기'],['아서 웰스','타임브릿지','회장'],['김 대리','타임브릿지','시간관리부 대리'],['박 과장','타임브릿지','시간관리부 과장'],['오 부장','타임브릿지','시간관리부 부장'],['렌','산호군도','등대지기의 딸'],['서 주임','타임브릿지','운송부 주임'],['강 차장','타임브릿지','운송부 차장'],['곽 선배','시간 우편국','열세 번째 배달원'],['도장','트리케라톱스','태어난 지 석 달'],['도장 엄마','트리케라톱스',''],['민원','랩터','세 마리'],['국장','티라노사우루스','골짜기 주인'],['항공우편','익룡',''],['모란','시간 우편국','초대 국장'],['꼬마','시간 우편국','꼬리표를 단 아이'],['이자','시간은행','수금원'],['원금','시간은행','은행장']];
const FACTION={'시간 우편국':'#3fae9f','시간범죄 수사국':'#d89a3a','타임브릿지':'#8fb8cc','산호군도':'#e0785c','인공지능령':'#50c8e0','시간은행':'#c9a24a'};
const STORY=(()=>{
 const {ME,TAN,HAK,DIV,BAL,HEOM,ROB,LARK,ART,KIM,PARK,OH,REN,SEO,KANG,KWAK,TRI,MOM,RAP,REX,PTE,MORAN,KID,IJA,WON}=CAST,WHO=['???','',''],DOOR=['낯선 목소리','',''],R={far:'무전'};
 return{
 1:{name:'배달 첫날',place:'22세기 시간 우편국',bg:'era7_0',who:[HAK],
  about:'출근 첫날부터 소포를 하나 맡았다. 안에는 회중시계가 들었는데, 받는 주소가 지도에 없다.',
  got:['한 차례에 행동력 3을 씁니다.','옆 칸으로 이동하고, 도착한 지역에 토큰을 투자해 차지합니다.','내 지역에 다시 투자하면 영향력이 커집니다.','토큰은 행동력 1로 3개씩 받습니다.'],
  open:[[null,'2150년, 시간 우편국. 아침 아홉 시.'],[ME,'안녕하세요! 오늘부터 출근하기로 한…',{emo:'smile'}],[HAK,'쉿.'],[ME,'아, 네. 죄송합니다.',{emo:'shock'}],
   [HAK,'아니야, 아니야. 내 버릇이야. 신경 쓰지 말고 들어와.'],[HAK,'차 마시지? 거기 아무 데나 앉아.',{emo:'smile'}],[ME,'네, 감사합니다. 저 뭐부터 하면 될까요?'],[HAK,'안 그래도 하나 있긴 한데. 이거. 안에 회중시계 들었어.',{sfx:'draw'}],
   [ME,'받는 분이 라크 씨고, 주소가… 산호군도? 여기가 어디예요?'],[HAK,'벽에 지도 있으니까 한번 찾아봐.'],[ME,'…안 보이는데요? 제가 못 찾는 건가.',{emo:'worry'}],[HAK,'없어, 거기엔.'],
   [ME,'네? 그럼 주소가 잘못된 거 아니에요?'],[HAK,'아니, 주소는 맞아. 그건 확실해.',{emo:'down'}],
   {ask:[['없는 데를 어떻게 가요?',[HAK,'그러게 말이다. 전에 있던 애들도 다 그 소리 하더라.'],[ME,'그래서 그분들은 어떻게 하셨는데요?'],[HAK,'그만뒀지, 뭐. 열세 명 다.',{emo:'down'}]],
    ['이거 언제 들어온 거예요?',[HAK,'보자… 올해로 딱 삼십 년 됐네.'],[ME,'삼십 년이요? 그동안 왜 안 보내셨어요?',{emo:'shock'}],[HAK,'안 보낸 게 아니라 못 보낸 거지. 첫날부터 이런 걸 줘서 미안하다.',{emo:'down'}]]]},
   [ME,'근데 끈을 엄청 꽉 묶어 놨네요. 매듭이 세 개나 돼요.'],[HAK,'가다가 풀릴까 봐 그랬겠지.'],[ME,'음… 알겠습니다. 일단 가 볼게요. 가다 보면 뭐라도 나오겠죠.'],[HAK,'아이고, 바로 가려고? 돌아다니는 법은 배우고 가야지. 마당으로 나와 봐.',{emo:'smile'}]],
  q:{
   move:{t:'첫 걸음',say:[[HAK,'저기 가운데 서 있는 게 너야.'],[ME,'어, 목도리도 똑같네요? 이거 국장님이 만드신 거예요?',{emo:'smile'}],[HAK,'어제 심심해서 하나 깎았어. 자, 옆 칸으로 움직여 봐.',{emo:'smile'}]]},
   flag:{t:'깃발 꽂기',say:[[HAK,'갔으면 거기다 토큰을 놔. 그래야 우리 자리가 되는 거야.'],[ME,'토큰은… 제 돈으로 사요?',{emo:'worry'}],[HAK,'에이, 무슨. 우편국 돈이야. 그냥 써.'],[ME,'아, 다행이다.',{emo:'smile'}]]},
   coin:{t:'주머니 채우기',say:[[ME,'됐다. 이렇게 하는 거 맞죠?'],[HAK,'응, 잘했어. 근데 토큰 거의 다 썼지?'],[HAK,'행동력 남았을 때 좀 받아 놔. 없으면 다음에 아무것도 못 해.']]},
   end:{t:'차례 마치기',say:[[HAK,'행동력 다 썼으면 차례 끝내면 돼. 그럼 다시 채워져.'],[ME,'아, 매번 다 쓰고 넘기면 되는 거네요.'],[HAK,'그렇지. 남겨 봐야 이월 안 돼.']]},
   more:{t:'한 곳 더',say:[[HAK,'한 군데만 더 해 봐. 나는 그냥 보고만 있을게.'],[ME,'틀리면 말씀해 주셔야 돼요?'],[HAK,'알았어, 알았어.',{emo:'smile'}]]},
   strong:{t:'지키는 연습',say:[[HAK,'이제 하나만 더. 자리를 잡아 놔도 남이 와서 뺏어 갈 수 있거든.'],[HAK,'그러니까 한 군데 골라서 토큰을 더 얹어 놔. 숫자가 높으면 잘 못 건드려.']]}},
  close:[[HAK,'됐어, 이 정도면 충분해. 생각보다 빨리 배우네.',{emo:'smile'}],[ME,'감사합니다. 그럼 이제 어디부터…',{emo:'smile'}],[null,'째깍.',{sfx:'alert'}],[ME,'어? 지금 이거 소리 나지 않았어요?',{emo:'shock'}],
   [HAK,'그럴 리가. 그거 고장 난 지 삼십 년 됐는데.'],[ME,'아니, 진짜 가고 있어요. 어, 근데 이거 거꾸로 가는데요?'],[HAK,'잠깐, 뜯지는 말고.',{emo:'stern',cam:'in'}],[ME,'안 뜯어요. 밖에서도 소리가 들려서요.'],
   [HEOM,'국장님, 저예요! 여기 신전 기둥이 하나 없어졌는데, 이거 어떻게 해요? 아, 그리고 먹을 것도 다 떨어졌어요.',{...R,sfx:'open'}],[HAK,'고대문명에 나가 있는 우리 직원이야. 마침 시곗바늘도 그쪽을 가리키네.'],[HAK,'네가 한번 가 봐라. 가는 길에 빵도 좀 사다 주고.']]},

 2:{name:'열한 번째 기둥',place:'고대문명',bg:'era0_0',who:[HEOM],
  about:'신전 기둥이 하나 없어졌다. 그런데 동네 사람들은 원래 열한 개였다고 한다.',
  got:['한 시대에서 지역 세 곳을 가지면 그 시대를 지배합니다. 지배는 4점입니다.','어떤 시대를 처음 지배하면 시간오염이 3 오릅니다.','오염이 4 이상이면 워프할 수 없고, 7 이상이면 투자할 수 없습니다.','정화하면 오염이 2 줄어듭니다.'],
  open:[[HEOM,'어, 왔어? 국장님이 보내셨지? 빵은?',{emo:'smile'}],[ME,'아, 그게… 빵집이 문을 닫았더라고요. 죄송해요.',{emo:'worry'}],[HEOM,'아… 그래. 어쩔 수 없지, 뭐.',{emo:'down'}],[ME,'기둥이 없어졌다면서요?'],
   [HEOM,'응. 저기 신전 보이지? 기둥 몇 개야?'],[ME,'하나, 둘, 셋… 열한 개요.'],[HEOM,'그치? 어제는 열두 개였어. 내가 저기 끝에 있는 기둥에 기대서 점심 먹었거든. 근데 오늘 와 보니까 없는 거야.',{emo:'stern'}],[ME,'여기 사람들은 뭐래요?'],
   [HEOM,'원래 열한 개였대. 다 그래. 저거 만든 할아버지한테도 물어봤는데 그분도 열한 개래.',{emo:'worry'}],
   {ask:[['혹시 다른 데랑 헷갈리신 거 아니에요?',[HEOM,'나도 처음엔 그런 줄 알았지. 근데 봐, 여기 등에 돌가루 묻은 거. 어제 기대고 있다가 묻은 거야.',{emo:'down'}],[ME,'어, 진짜네요. 그럼 있었던 거 맞네.'],[HEOM,'맞지? 아, 다행이다. 나 진짜 내가 이상해진 줄 알았어.',{emo:'smile'}]],
    ['점심은 뭐 드셨어요?',[HEOM,'대추야자. 어, 여기 씨 있다. 이거 봐, 내가 어제 뱉은 거.'],[ME,'아… 그럼 여기 계셨던 건 확실하네요.'],[HEOM,'그렇다니까. 그러니까 기둥도 있었다고.',{emo:'worry'}]]]},
   [HEOM,'요즘 자꾸 이래. 뭐가 없어지는데 나만 알아.',{emo:'down',cam:'in'}],[ME,'그래도 이제 저도 알잖아요. 열두 개였던 거.'],[HEOM,'…어, 그러네.',{emo:'shock'}],[HEOM,'야, 고맙다. 일단 남은 기둥부터 어떻게 좀 해 보자. 아까부터 옆에 있는 것도 흔들려.',{emo:'smile'}]],
  q:{
   rule:{t:'신전 붙잡기',say:[[HEOM,'여기서 세 군데만 차지하면 돼. 주인이 있으면 잘 안 없어지더라고.'],[ME,'제가 주인이 되는 거예요?'],[HEOM,'뭐, 그런 셈이지. 할 만해, 어렵지 않아.',{emo:'smile'}]]},
   clean:{t:'손 씻기',say:[[null,'땅이 한 번 크게 흔들리더니 조용해진다.',{fx:'shake',sfx:'alert'}],[HEOM,'오, 멈췄다! 이제 안 흔들리지?',{emo:'smile'}],[ME,'네. 근데 저 아까부터 손이 좀 저린데요. 이거 왜 이래요?',{emo:'worry'}],[HEOM,'아, 맞다. 그거 시간오염이야. 시대를 처음 차지하면 묻어. 얼른 정화해. 심하면 문이 안 열려.'],
   [ME,'그걸 왜 이제 말씀하세요!',{emo:'shock'}],[HEOM,'미안, 깜빡했어.']]}},
  close:[[ME,'여기 바닥에 긁힌 자국이 있는데요. 이거 톱니바퀴 자국 같지 않아요?'],[HEOM,'어디? …그러네. 이런 건 처음 보는데.'],[null,'신전 안쪽에서 발소리가 난다. 그러다 뚝 멈춘다.',{bg:'void',sfx:'deny'}],[LARK,'열한 개도 많아.',{as:WHO,emo:'stern',fx:'shake'}],
   [HEOM,'뭐야, 누구야?',{emo:'shock'}],[null,'뛰어가 보니 아무도 없다. 바닥에 금빛 가루만 조금 떨어져 있다.',{bg:'era0_0'}],[ME,'보셨어요? 누구였어요?'],[HEOM,'보긴 봤는데… 얼굴이 없었어. 얼굴 자리에 시계가 있었어.',{emo:'worry'}],
   [ME,'시계요?'],[HEOM,'아니, 진짜로. 나 배고파서 헛것 본 거 아니야.'],[null,'소포 속 시계가 빠르게 돌다가 한쪽을 가리키고 멈춘다.',{sfx:'alert'}],[ME,'어, 바늘이 또 움직였어요. 이번에는 중세후기 쪽인데요.'],
   [HEOM,'거긴 멀어서 문 타고 가야 돼. 발명가한테 가 봐, 걔가 문 담당이야. 아, 그리고 다음에 올 때….'],[ME,'빵이요?'],[HEOM,'응, 빵. 꼭.',{emo:'smile'}]]},

 3:{name:'소금기 묻은 자국',place:'발명가의 작업실',bg:'void',who:[BAL],
  about:'시계가 중세후기의 산속 마을을 가리킨다. 시간의 문을 타려면 발명가를 찾아가야 한다.',
  got:['‘타임워프’ 카드 한 장으로 옆 시대에 갑니다. 먼 시대에는 ‘자유 좌표’도 필요합니다.','워프하면 오염이 1 오르고, 과거로는 한 칸마다 토큰 1개가 듭니다.','과거 시대를 처음 지배하면 미래 개변 카드 두 장 중 하나로 미래를 바꿉니다.'],
  open:[[BAL,'잠깐만요! 거기 서요! 밟지 마요!',{emo:'shock'}],[ME,'네? 왜요, 뭐 터져요?',{emo:'shock'}],[BAL,'아뇨, 어제 바닥 칠했는데 아직 안 말랐어요. 저쪽으로 돌아오세요.'],[ME,'아… 네. 저 우편국에서 왔는데요, 탐험가님이 이거 보여 드리래요. 신전 바닥에 있던 자국이에요.'],
   [BAL,'어디 봐요. 음… 이거 부서진 게 아닌데요? 누가 갈아 낸 거예요. 한 번에 한 것도 아니고 조금씩 여러 번.',{emo:'worry'}],[ME,'일부러요? 왜요?'],[BAL,'모르죠. 근데 엄청 공들여서 했어요. 지우개로 박박 지운 것처럼.'],[ME,'그리고 이 시계가 중세후기를 가리키거든요. 저 거기로 좀 보내 주실 수 있어요?'],
   [BAL,'그럼요! 이번 달엔 두 번밖에 안 터졌으니까 괜찮을 거예요.',{emo:'smile'}],
   {ask:[['잠깐만요, 오늘 며칠이에요?',[BAL,'오늘이요? 2일이요.'],[ME,'그럼 매일 터진 거잖아요!',{emo:'shock'}],[BAL,'어… 그러네요? 근데 오늘은 아침에 점검했어요. 진짜로.',{emo:'worry'}]],
    ['저 그냥 비행기 타고 가면 안 돼요?',[BAL,'비행기로는 못 가요. 거기 활주로도 없고요.'],[ME,'그냥 들판 같은 데 내리면….'],[BAL,'그 비행기도 제가 고친 건데 괜찮으시겠어요?'],[ME,'…문으로 갈게요.',{emo:'down'}]]]}],
  q:{
   look:{t:'행선지 보기',say:[[BAL,'위에 쭉 있는 게 시간선이에요. 왼쪽이 옛날이고요. 누르면 그 시대 안을 볼 수 있어요.']]},
   warp:{t:'문 통과하기',say:[[ME,'어? 여기 벌써 우리 깃발이 있네요? 두 개나.'],[BAL,'아, 탐험가님이 꽂아 두신 거예요. 거기 치즈 맛있다고 맨날 가시거든요.'],[ME,'치즈 사러 거기까지 가요?'],[BAL,'진짜 맛있긴 해요. 자, 갑니다. 어지러우면 눈 감으세요!',{emo:'smile'}]]},
   rule:{t:'마을 사람들 돕기',say:[[null,'멀리서 종소리가 들린다. 비탈을 따라 돌집이 다닥다닥 붙어 있다.',{bg:'era3_0'}],[ME,'도착했어요! 와, 진짜 되네.',{emo:'smile'}],[BAL,'거봐요, 된다니까요. 아, 근데 올 때는… 아니에요. 괜찮을 거예요.',R],[ME,'왜요? 올 때 왜요?',{emo:'worry'}],
   [BAL,'아니에요, 아니에요. 일단 한 군데만 더 차지해 주세요. 그래야 마을을 제대로 조사할 수 있어요.',R]]},
   change:{t:'한 장 고르기',say:[[null,'발밑이 찌르르 울린다. 뭔가 당겨지는 느낌이 든다.',{fx:'shake',sfx:'alert'}],[BAL,'어, 시작됐다. 놀라지 마세요. 과거에 주인이 바뀌어서 미래도 바뀌려는 거예요. 카드 두 장 보이죠? 그중에 하나 고르면 돼요.',R],[ME,'제가요? 제가 막 골라도 돼요?',{emo:'shock'}],[BAL,'네, 거기 계신 분이 골라야 돼요. 천천히 읽어 보고 하세요.',R]]},
   clean:{t:'문이 안 열린다',say:[[ME,'와… 진짜 바뀌었어요.',{emo:'worry'}],[BAL,'처음엔 다 놀라요. 괜찮아요?',R],[ME,'네. 근데 원래 거기 살던 사람들은 어떻게 되는 거예요?',{emo:'down'}],[BAL,'음… 그건 저도 잘 모르겠어요. 일단 정화부터 하세요. 오염 쌓이면 문이 안 열려요.',R]]},
   back:{t:'돌아가기',say:[[ME,'잠깐만요. 여기 담에도 그 톱니 자국이 있어요. 가루 좀 담아 갈게요.'],[BAL,'오, 좋아요. 올 때는 토큰 안 들어요. 그냥 오시면 돼요.',R]]}},
  close:[[BAL,'가루 가져왔죠? 줘 봐요. …짜네?',{bg:'void'}],[ME,'아니, 그걸 왜 드세요!',{emo:'shock'}],[BAL,'소금이에요, 이거. 바닷물 마르면 생기는 거.'],[ME,'거기 산속인데요? 바다까지 열흘은 걸린다던데.'],
   [BAL,'그러니까 이상하죠. 바다에서 온 사람이거나….'],[BAL,'아니면 울면서 했거나.',{emo:'down',cam:'in'}],[null,'소포 포장지 한쪽이 찢어져 있다. 그 사이로 시계 뚜껑 안쪽에 쓴 연필 글씨가 보인다.'],[ME,'어, 이거 찢어졌네. 보려고 한 건 아닌데….',{emo:'worry'}],
   [ME,'“아빠, 늦지 마.”',{emo:'down'}],[BAL,'…….',{emo:'down'}],[BAL,'문은 제가 다시 제대로 봐 놓을게요. 그거 꼭 갖다줘요.'],[TAN,'그 시계 내려놓으시고.',{as:DOOR,emo:'stern',fx:'shake',sfx:'deny'}],
   [ME,'네? 누구세요?',{emo:'shock'}],[TAN,'수사국에서 나왔습니다. 기둥 없어진 데도 가셨고, 담 긁힌 데도 가셨네. 맞죠?'],[ME,'아니, 저는 배달 간 건데요?'],[TAN,'네, 그건 가서 얘기합시다.',{emo:'stern'}]]},

 4:{name:'용의자는 배달부',place:'산업혁명의 뒷골목',bg:'era5_0',who:[TAN],
  about:'탐정에게 붙잡혔다. 범인이 아니라는 걸 보여 주려면 대결에서 버텨야 한다.',
  got:['손패의 카드를 눌러 사용합니다. 방해 카드는 상대의 영향력을 깎습니다.','상대보다 높은 영향력을 투자하면 지역을 빼앗습니다. 같으면 지킨 쪽이 이깁니다.','한 차례에 처음 쓰는 카드 한 장은 행동력이 들지 않습니다.','즉시 방어 카드는 공격받는 순간에 쓸 수 있습니다.','게임이 끝나면 지역, 지배, 미션, 업적 점수를 모두 더합니다.'],
  open:[[TAN,'이름.'],[ME,'시간 우편국 배달원인데요.'],[TAN,'아니, 이름.'],[ME,'아, 죄송해요. 제가 지금 좀 긴장해서.',{emo:'worry'}],
   [TAN,'거기 언제부터 다녔어?'],[ME,'그저께요.'],[TAN,'그저께? 기둥 없어진 게 그저께인데.',{emo:'stern'}],
   {ask:[['배달증 있어요. 여기요, 보세요.',[TAN,'회중시계 하나. 받는 사람이….'],[TAN,'라크?',{emo:'shock',cam:'in'}]],
    ['범인 얼굴이 시계래요. 저 아니에요.',[TAN,'누가 그래.'],[ME,'탐험가님이요. 직접 보셨대요.'],[TAN,'…잠깐. 너 그 소포 받는 사람이 누구야.',{emo:'shock'}],[ME,'라크 씨요.']]]},
   [ME,'아는 분이세요?'],[TAN,'내가 삼십 년째 쫓는 놈이야. 저기 저 서랍 보이지? 저게 다 그놈 거야.',{emo:'down'}],[TAN,'네가 한패인지 아닌지는 붙어 보면 알아. 나랑 한 판 하자.',{emo:'stern'}],[ME,'네? 그럼 못하면 저 그냥 가도 돼요?'],
   [TAN,'못하면 못 가지. 그 실력으로 라크 만나면 너 큰일 나.']],
  q:{
   fund:{t:'밑천 챙기기',say:[[TAN,'밑에 있는 게 네 카드야. 일단 토큰부터 챙겨.'],[ME,'어? 저 카드 없었는데.'],[TAN,'내가 넣어 놨어. 빈손으로 어떻게 해.']]},
   jam:{t:'빈틈 만들기',say:[[TAN,'위쪽은 내 자리야. 영향력 6이지. 그냥 덤비면 토큰이 엄청 들어.'],[ME,'그럼 어떡해요?'],[TAN,'카드로 먼저 깎아. 대신 쓰면 오염이 좀 묻어. 그건 감안하고.']]},
   take:{t:'뺏기',say:[[TAN,'봐, 1 남았지? 이제 네가 먹으면 돼.'],[TAN,'참고로 한번 건 토큰은 못 돌려받아. 계산해 보고 걸어.']]},
   guard:{t:'버티기',say:[[TAN,'뺏었다고 끝이 아니야. 이제 내가 다시 가져갈 거거든.',{emo:'stern'}],[ME,'아, 잠깐만요. 저 아직 준비가….',{emo:'shock'}],[TAN,'이 카드 써. 내가 공격할 때 내는 거야. 영향력이 같기만 해도 막은 쪽이 이겨.']]}},
  close:[[TAN,'…막았네?',{emo:'shock'}],[ME,'와, 저 지금 손 떨리는 거 봐요.',{emo:'worry'}],[TAN,'아니야, 잘했어. 생각보다 훨씬 낫네.'],[ME,'그럼 저 이제 가도 되는 거죠?',{emo:'smile'}],
   [TAN,'가긴 어딜 가. 나랑 같이 가야지.'],[TAN,'삼십 년 전에 시대 하나가 통째로 없어졌어. 하룻밤 만에. 산호군도라고.',{bg:'era13_0'}],[TAN,'남은 사람이 딱 한 명인데, 그날 밤에 배 타고 나가 있던 등대지기야.'],[ME,'그분이 라크 씨예요?'],
   [TAN,'응.'],[ME,'그럼 이 시계는 누가 보낸 거예요?'],[TAN,'소인 찍힌 거 봐 봐. 그날 날짜지. 딸이 부친 거야.',{emo:'down',cam:'in'}],[null,'한동안 둘 다 말이 없다.'],
   [TAN,'그 뒤로 시대를 지우고 다녀. 다들 시간파괴자라고 부르고. 나도 보고서에 그렇게 썼어.',{bg:'era5_0'}],[TAN,'만나면 난 일단 체포해야 되는데.'],[ME,'아, 그럼 그 전에 배달부터 좀 하면 안 돼요? 금방 끝나요.'],[TAN,'…그래. 그건 기다려 줄게.',{emo:'smile'}]]},

 5:{name:'시간파괴자 라크',place:'무너지는 시대',bg:'breaker.jpg',who:[LARK],match:1,foes:['라크'],looks:[LARK],levels:['normal'],
  about:'라크를 찾았다. 소포를 전해 주려는데 라크가 시대 하나를 무너뜨린다.',
  got:['라크에게 삼십 년 늦은 소포를 전해 주었습니다.','산호군도를 없앤 사람은 라크가 아니었습니다.'],
  goal:'8라운드가 끝났을 때 라크보다 점수가 높으면 이깁니다.',
  before:n=>[[HAK,`야, ${n} 쪽에서 오던 편지가 갑자기 뚝 끊겼다.`,{...R,sfx:'open'}],[TAN,'거기 있네. 가자, 빨리!',{emo:'stern'}],[null,`${n}. 하늘에 금이 가 있다.`,{fx:'shake'}],[ME,'저기요! 라크 씨! 잠깐만요!',{emo:'shock'}],
   [ME,'시간 우편국에서 나왔는데요! 소포 왔어요!']],
  meet:n=>[[LARK,'…내 이름은 어떻게 알아.'],[ME,'여기 적혀 있어서요. 삼십 년 전에 온 건데, 저희가 너무 늦게 가져왔어요. 정말 죄송합니다.',{emo:'worry'}],[LARK,'나한테 그런 거 보낼 사람 없어. 다 없어졌는데.'],[ME,'그래도 일단 받으시고 서명만 좀….'],
   [LARK,`${n}. 여기도 사람들이 꽤 오래 살았다더라.`,{emo:'stern'}],[LARK,'없애는 건 금방이야. 봐.',{emo:'stern',fx:'shake',sfx:'deny',cam:'in'}]],
  after:[[ME,'지금 뭐 하시는 거예요! 왜 그러세요!',{emo:'shock'}],[LARK,'그날 아침에 배 몰고 집에 갔거든. 근데 섬이 없는 거야. 아무리 가도 바다밖에 없어.'],[LARK,'지나가는 배마다 잡고 물어봤어. 여기 있던 섬 못 봤냐고. 다들 그런 섬이 있었냐고 하더라.',{emo:'down'}],[TAN,'그래서 남의 집까지 없애고 다닌 거야?',{emo:'stern'}],
   [LARK,'다 없어지면 나도 그만 찾겠지.'],[TAN,'방금 거기도 사람 살던 데야. 저녁 먹고 있던 집도 있었을 거라고.'],[LARK,'…….',{emo:'down'}],[ME,'시계 안에 뭐라고 적혀 있어요. 제가 읽어 드릴 순 없고, 직접 보셔야 돼요.',{emo:'stern'}],
   [LARK,'…나 이기면 받을게.',{emo:'stern'}],[HAK,'여덟 라운드야. 급하게 하지 말고 천천히 해라.',R]],
  barks:{my:'깃발 꽂아 봐야 소용없어. 어차피 없어질 건데.',his:'여기도 금방 물에 잠겨.',chg:'손 떨리지. 처음엔 다 그래.',lost:'길 잃었으면 불빛 있는 데로 가. 안 보이면 그냥 가만히 있고.',mid:['그만하지. 시간 낭비야.','소포 하나 때문에 이렇게까지 해?'],last:['이제 끝났어. 돌아가.','그 시계 소리, 여기까지 들려.']},
  win:[[LARK,'…졌네.',{emo:'down'}],[ME,'여기요. 직접 열어 보세요.'],[null,'라크가 끈을 푼다. 손이 떨려서 매듭이 잘 안 풀린다.'],[LARK,'“아빠, 늦지 마. 등대 불 켜 놓을게.”',{emo:'down',cam:'in'}],
   [LARK,'…우리 애 글씨 맞아. 얘가 연필을 엄청 꾹꾹 눌러써. 맨날 심 부러뜨리고.',{emo:'worry'}],[null,'째깍. 거꾸로 돌던 바늘이 앞으로 가기 시작한다.',{sfx:'award'}],[TAN,'하나만 물어보자. 산호군도도 당신이 그랬어?'],[LARK,'내 딸이 거기 있는데 내가 왜.',{emo:'stern'}],
   [TAN,'다른 데는 다 톱니 자국이 있었잖아.'],[LARK,'그건 내가 한 거고. 섬 있던 자리는 달랐어. 칼로 자른 것처럼 깨끗했어.'],[TAN,'…뭐?',{emo:'shock'}],[TAN,'그럼 내가 삼십 년 동안 엉뚱한 사람을 쫓은 거네.',{emo:'down'}],
   [LARK,'야, 배달부.'],[ME,'네.'],[LARK,'진짜 늦었다.',{emo:'down'}],[ME,'…네. 죄송합니다.',{emo:'down'}],
   [LARK,'아니야. 고맙다.'],[null,'라크는 시계를 안주머니에 넣고 그대로 걸어간다.']],
  lose:[[LARK,'도로 가져가. 어차피 멈춘 시계잖아.'],[ME,'안 돼요. 받으실 때까지 못 가요, 저.',{emo:'stern'}],[LARK,'…고집 세네.'],[ME,'한 판만 더 해요. 네?'],
   [LARK,'…알았어. 한 판만이야.',{emo:'down'}]]},

 6:{name:'타임브릿지 견학',place:'타임브릿지 본사',bg:'tb_out.jpg',who:[ART,KIM],
  about:'산호군도가 사라진 다음 날 문을 연 회사가 있다. 견학을 신청해서 안으로 들어간다.',
  got:['산호군도는 병에 담겨 있습니다.','타임브릿지는 시대를 잘라서 팔고 있습니다.','아서 웰스는 ‘마지막 자정’에 남은 시대를 모두 담으려고 합니다.'],
  open:[[TAN,'산호군도 없어지고 바로 다음 날 문 연 회사가 있어. 타임브릿지라고.',{bg:'era7_0'}],[ME,'아, 거기 광고 많이 하는 데잖아요. “어제와 내일을 잇습니다.”'],[TAN,'응. 근데 내가 가니까 안 들여보내 주더라고. 영장 가져오래. 견학은 받아 준다길래 네 이름으로 신청해 놨어.'],[TAN,'아, 그리고 어린이 단체로 했다.'],
   [ME,'네? 저 혼자인데요? 어린이도 아니고.',{emo:'shock'}],[TAN,'그것밖에 자리가 없었어. 가서 잘 말해 봐.'],[BAL,'이거 가져가세요. 녹음 시계예요. 버튼만 누르면 녹음돼요. 소리도 안 나고.'],[ME,'테스트는 해 보셨죠?'],
   [BAL,'네. 아… 녹음되는 것까지는 해 봤어요.',{emo:'worry'}]],
  q:{go:'회사까지 걷기',tour:'견학하기',sneak:'회장실로 숨어들기',hear:'엿듣기'},
  road1:[[ME,'“잊고 싶은 날, 저희가 보관해 드립니다.”',{bg:'tb_out.jpg'}],[ME,'없애 주는 게 아니라 보관을 한다고? 좀 이상한데.',{think:1,emo:'worry'}]],
  road2:[[KIM,'막차 왜 안 오지….',{as:['졸고 있는 회사원','',''],emo:'down',bg:'tb_out.jpg'}],[ME,'저기, 지금 낮 두 신데요.'],[KIM,'네? 아… 아직 어젯밤인 줄 알았어요.',{as:['졸고 있는 회사원','','']}],[ME,'괜찮으세요?',{emo:'worry'}],
   [KIM,'네, 괜찮아요. 잠을 좀 못 자서요.',{as:['졸고 있는 회사원','','']}],[KIM,'혹시 견학 오신 분이에요? 제가 오늘 안내 담당인데. 같이 들어가시죠.']],
  arrive:[[KIM,'시간관리부 김 대리라고 합니다. 근데 어린이 서른 분이라고 들었는데요….',{bg:'tb_lobby.jpg'}],[ME,'아, 나머지 스물아홉 명은 좀 늦는대요.'],[KIM,'아, 네. 그럼 그냥 다 오신 걸로 적을게요.'],[ME,'그래도 돼요?',{emo:'shock'}],
   [KIM,'숫자만 맞으면 돼요. 회장실만 빼고 편하게 보시면 됩니다.']],
  show:[[KIM,'여기는 저희가 관리하는 시대들이고요. 이건 모형이에요.',{bg:'tb_lobby.jpg'}],[ME,'와, 콜로세움이네. 불도 들어와요? 어, 방금 누가 커튼 쳤는데요?'],[KIM,'…모형이에요.'],[ME,'저한테 손 흔드는데요?'],
   [KIM,'…네. 요즘 모형이 잘 나와서요.',{emo:'down'}]],
  jar:[[KIM,'여기는 보관실이에요. 고객님들이 맡기신 시대를 병에 담아서 보관하고 있어요.',{bg:'tb_jars.jpg'}],[ME,'이걸 다 맡긴 거예요? 자기가 원해서요?'],[KIM,'저는 이름표만 붙여서 잘 몰라요. 하루에 사백 장씩 붙이거든요.',{emo:'down'}],[null,'맨 아래 칸. 먼지 쌓인 병 안에서 작은 불빛이 깜빡인다.',{bg:'tb_jarcu.jpg',sfx:'alert'}],
   [ME,'저거… 등대 아니에요?',{emo:'shock'}],[ME,'산호군도다. 없어진 게 아니라 여기 있었던 거야?',{think:1,emo:'worry'}],[KIM,'아, 저거요. 저건 안 팔려요. 밤에 자꾸 불이 켜져서 사 가셨다가도 다 반품하세요.'],[ME,'불이요? 언제부터요?'],
   [KIM,'저 입사하기 전부터 그랬대요. 삼십 년 됐나. 고장인가 봐요.'],[ME,'…고장 아닐 거예요.',{emo:'down'}]],
  desk:[[KIM,'여기가 저희 사무실이에요. 퇴근은 여섯 시고요.',{bg:'tb_office.jpg'}],[ME,'오, 여섯 시면 괜찮네요.',{emo:'smile'}],[KIM,'근데 지금이 여섯 시예요. 어제도 여섯 시였고.'],[ME,'네? 저 시계 멈춘 거 아니에요?'],
   [KIM,'그런 것 같은데 아무도 말을 안 해요. 여섯 시가 지나야 퇴근인데 안 지나가잖아요.',{emo:'down'}],[ME,'저기 저분은 주무시면서 도장 찍으시는데요?'],[KIM,'박 과장님이요. 깨우지 마세요. 어제도 못 주무셨어요. 아니, 오늘인가.']],
  slip:[[KIM,'견학은 여기까지고요…. 저 잠깐만 눈 좀 붙일게요. 나가시는 문은 저쪽이에요….',{emo:'down'}],[ME,'회장실이 복도 끝이라고 했지.',{think:1,emo:'stern'}],[ME,'근데 누가 돌아다니네. 안 들키게 가야겠다.',{think:1}]],
  caughtSoft:['화장실은 저쪽이에요…. 하암.','어, 아까도 오지 않으셨어요? 제가 꿈꿨나….','길 잃으셨죠? 저도 처음에 맨날 헤맸어요.'],
  hear:[[null,'문이 조금 열려 있다. 녹음 시계 버튼을 누른다.',{bg:'tb_ceo.jpg'}],[ART,'이번 분기에 두 개요? 이게 다예요?',{as:WHO,bg:'tb_ceo0.jpg'}],[OH,'죄송합니다. 직원들이 사흘째 잠을 못 자서요. 자르다가 자꾸 실수를 합니다.',{emo:'worry'}],[ART,'부장님, 시간이 없다는 말씀은 하지 마세요. 아래층에 이천 병이나 있잖아요.',{emo:'smile'}],
   [ME,'저 사람이 회장이네. 아서 웰스.',{think:1,emo:'stern'}],[ART,'사람들은 옛날이 좋았다고 하고, 앞날은 불안하다고 하죠. 그럼 둘 다 팔 수 있는 겁니다.'],[ART,'남은 시대까지 다 담으면 움직이는 시계는 제 것 하나예요. 그게 ‘마지막 자정’이고요. 일정 맞추세요.',{emo:'stern',cam:'in'}],[OH,'저… 그럼 22세기도 담는 겁니까? 저희 집도 거기 있는데요.',{emo:'shock'}],
   [ART,'부장님 댁은 따로 빼서 예쁜 병에 담아 드릴게요.',{emo:'smile'}],[ME,'이거 라크 씨한테 말해야 돼. 빨리 나가자.',{think:1,emo:'stern'}],[null,'“녹음이! 완료되었습니다!”',{fx:'shake',sfx:'honor'}],[ME,'아, 발명가님 진짜…!',{emo:'shock'}],
   [ART,'누구죠? 아, 오늘 견학 오신다던 분.'],[ART,'부장님, 손님 좀 보내 드리세요. 되도록 멀리요.',{emo:'smile'}],[KIM,'저기요, 뛰지 마세요…. 저희도 뛰어야 되잖아요….',{emo:'worry',bg:'tb_office.jpg'}],[PARK,'아, 서류 다 쏟았네. 이거 순서대로 놔야 되는데….',{emo:'worry'}],
   [ME,'안 따라오시면 되잖아요!',{emo:'shock'}]]},

 7:{name:'야근 3인조',place:'타임브릿지 업무층',bg:'tb_office.jpg',who:[PARK,KIM,OH],match:1,foes:['김 대리','박 과장','오 부장'],looks:[KIM,PARK,OH],levels:['easy','easy','normal'],last:6,
  about:'도망치다가 직원 세 명에게 붙잡혔다. 규정대로 대결해야 하는데, 세 사람 다 이기고 싶지 않은 눈치다.',
  got:['회사 시계가 십일 년 만에 여섯 시를 넘겼습니다.','보관실 열쇠를 받았지만, 병은 이미 다른 곳으로 옮겨졌습니다.','라크가 함께 가기로 했습니다.'],
  goal:'6라운드가 끝났을 때 셋 모두보다 점수가 높으면 이깁니다.',
  before:()=>[[OH,'거기 서세요! 사내 규정 88조, 침입자는, 헉, 시간선 대결로….',{emo:'stern'}],[OH,'아이고, 잠깐만요. 숨 좀 쉬고요.',{emo:'down'}],[ME,'괜찮으세요? 물 좀 드릴까요?',{emo:'worry'}],[PARK,'규정집이 어디 있더라…. 어, 이거 제 사직서네. 왜 여기 있지.',{emo:'worry'}],
   [KIM,'부장님, 저희 이기면 보고서 써야 돼요?'],[OH,'써야지. 서른 장.'],[KIM,'지면요?'],[OH,'…한 장.',{emo:'down'}],
   [null,'세 사람이 서로 눈치를 본다.'],
   {ask:[['그럼 그냥 져 주시면 안 돼요?',[OH,'저기 카메라 보이시죠? 회장님이 다 보세요. 대충 하면 바로 티 나요.',{emo:'worry'}]],
    ['저랑 같이 나가실래요?',[PARK,'저는 대출이 있어서요.',{emo:'down'}],[KIM,'저도요.'],[OH,'…저도 있습니다. 세 개.',{emo:'down'}]]]},
   [OH,'그럼 여섯 라운드만 합시다. 여섯 시 전에는 끝내야죠.'],[KIM,'부장님, 여기 계속 여섯 시잖아요.'],[OH,'아, 그냥 하는 말이지.'],[ME,'제가 이기면 다 같이 퇴근하시는 거예요. 아셨죠?']],
  barks:{my:[OH,'여기 서명 좀… 아, 죄송합니다. 습관이 돼서.'],his:[KIM,'어? 제가 이겼어요? 이러면 일 늘어나는데….'],chg:[PARK,'아, 미래 바뀌었네. 보고서 다시 써야 되잖아요….'],lost:[KIM,'시간미아요? 와… 그럼 출근 안 해도 되겠네요.'],mid:[[OH,'벌써 반 지났습니까? 저 잠깐 졸았는데.'],[PARK,'파이팅하세요. 아, 이런 말 하면 안 되지.']],last:[[OH,'이러다 진짜 이기겠는데. 큰일 났네.'],[KIM,'부장님, 살살 하세요. 살살.']]},
  win:[[OH,'네, 졌습니다. 아이고, 졌네요.',{emo:'smile'}],[KIM,'부장님, 저기 시계 좀 보세요.',{emo:'shock'}],[null,'째깍. 시계가 여섯 시 일 분을 가리킨다.',{sfx:'award',fx:'flash'}],[PARK,'어? 갔어요. 지금 갔어요, 저거!',{emo:'shock'}],
   [ME,'아까 지나가다가 건전지 갈아 봤는데, 되네요?'],[OH,'그럼… 우리 가도 되는 거야? 진짜로?',{emo:'worry'}],[KIM,'여섯 시 넘었잖아요, 부장님.'],[null,'밖으로 나오니 해가 지고 있다. 세 사람은 가방을 든 채 그냥 서 있다.',{bg:'tb_out.jpg'}],
   [KIM,'와… 저 해 지는 거 진짜 오랜만에 봐요.',{emo:'down'}],[PARK,'저기, 이거 보관실 열쇠인데요. 가져가세요. 저는 잃어버렸다고 하면 돼요. 원래 잘 잃어버려서 다들 믿을 거예요.'],[ME,'정말요? 감사합니다. 쓰고 꼭 돌려드릴게요.'],[PARK,'아뇨, 안 돌려주셔도 돼요.'],
   [ART,'다들 벌써 퇴근하시는 건가요? 좀 실망이네요.',{far:'천장 스피커',bg:'tb_ceo0.jpg',fx:'shake'}],[ART,'열쇠는 그냥 가지세요. 찾으시는 병은 방금 다른 데로 보냈거든요.',{far:'천장 스피커'}],[ME,'어디로요? 어디로 보냈는데요!',{emo:'shock'}],[ART,'그걸 제가 왜 알려 드리겠어요.',{far:'천장 스피커'}],
   [null,'우편국으로 돌아가는 길. 가로등 밑에 누가 서 있다.',{bg:'era7_0'}],[LARK,'등대에 불 켜져 있었다며.'],[ME,'네. 삼십 년 동안 계속 켜져 있었대요.'],[LARK,'…….',{emo:'worry'}],
   [LARK,'나도 갈게. 같이 가자.']],
  lose:[[OH,'이겼네요…. 보고서 서른 장.',{emo:'down'}],[KIM,'부장님, 왜 이기셨어요….',{emo:'worry'}],[PARK,'규정상 가둬야 되는데 창고 열쇠가 없네요. 찾으려면 며칠 걸릴 것 같은데.'],[ME,'그럼 그동안 한 판 더 하실래요?'],
   [OH,'좋습니다. 이번에는 꼭 지겠습니다.']]},

 8:{name:'적과의 동행',place:'시간선 위, 운송부의 길',bg:'tb_out.jpg',who:[LARK,SEO],match:1,team:[0,2],foes:['서 주임','라크','강 차장'],looks:[SEO,LARK,KANG],levels:['normal','normal','normal'],last:6,
  about:'산호군도가 든 병을 트럭이 싣고 다닌다. 라크와 한편이 되어 쫓아간다.',
  got:['병을 되찾았지만 밖에서는 열 수 없습니다.','병 안에 라크의 딸이 있습니다.'],
  aim:'운송부 따라잡기',goal:'6라운드가 끝났을 때 나와 라크의 점수를 더해 운송부보다 높으면 이깁니다.',
  before:()=>[[null,'새벽. 라크가 비행기 뒷자리에 탄다.',{bg:'era7_0'}],[ME,'안전띠 매셨어요?'],[LARK,'배에는 그런 거 없어.'],[ME,'이건 비행기잖아요. 매셔야 돼요. 저 출발 못 해요.'],
   [LARK,'…맸어.',{emo:'down'}],[TAN,'트럭 찾았다. 시대마다 한 군데씩 들르고 있어. 서류에는 ‘유리 제품’이라고 돼 있네.',R],[LARK,'유리 제품?',{emo:'stern'}],[ME,'라크 씨, 오늘은 화나셔도 시대 지우시면 안 돼요. 아시죠?',{emo:'worry'}],
   [LARK,'알아.'],[ME,'진짜요?'],[LARK,'안다고.'],[null,'갈림길에 하얀 트럭이 서 있다.',{bg:'tb_out.jpg'}],
   [SEO,'타임브릿지 운송부 서 주임입니다. 이거 반송 안 되는 물건이라서요. 죄송한데 좀 비켜 주시겠어요?'],[SEO,'저 배송 늦으면 안 되거든요. 지금까지 한 번도 늦은 적 없어요.',{emo:'stern'}],[ME,'저는 얼마 전에 삼십 년 늦었는데요.'],[SEO,'네? 삼십 년이요?',{emo:'shock'}],
   [KANG,'주임님, 가시죠. 늦겠습니다.'],[LARK,'안에 뭐 들었는지는 알아?'],[SEO,'안 봤어요. 보면 못 실을 것 같아서.',{emo:'down'}],[LARK,'내 딸이 있어. 거기.',{emo:'stern'}],
   [SEO,'…저희도 시키는 대로 하는 거라서요. 죄송합니다.',{emo:'worry'}]],
  barks:{my:[LARK,'거기 맡아. 앞은 내가 볼게.'],his:[SEO,'하차 끝났어요. 다음 데로 갈게요.'],chg:[LARK,'잘 보고 골라. 거기도 사람 사는 데야.'],lost:[LARK,'야, 배달부! 어디 갔어!'],mid:[[SEO,'지금 비켜 주시면 신고는 안 할게요.'],[KANG,'주임님, 저희 지금 밀리는 것 같습니다.']],last:[[SEO,'여기가 마지막이에요. 빨리요.'],[SEO,'아, 늦겠다. 진짜 늦겠다!']]},
  win:[[KANG,'주임님, 타이어 터졌는데요.'],[SEO,'…네. 저도 봤어요.',{emo:'down'}],[SEO,'아, 어떡하지. 저 배송 늦은 거 처음이에요.',{emo:'worry'}],[ME,'저도 해 봤는데 생각보다 괜찮아요. 가서 죄송하다고 하면 돼요.'],
   [KANG,'이거 가져가십시오. 찾으시던 거 맞죠?'],[SEO,'차장님!',{emo:'shock'}],[KANG,'밤에 운전하다 보면 안에서 불이 켜져요. 사람이 있는 거잖아요, 이거.',{emo:'down'}],[null,'먼지를 닦으니 작은 섬이 보인다. 등대에 불이 켜져 있다.',{bg:'tb_jarcu.jpg'}],
   [LARK,'…….',{emo:'shock',cam:'in'}],[LARK,'저기 등대 계단 세 번째 칸이 부러졌거든. 고쳐 준다고 해 놓고 계속 미뤘어.',{emo:'down'}],[ME,'제가 열어 볼게요.'],[null,'아무리 돌려도 뚜껑이 꿈쩍도 안 한다.',{sfx:'deny'}],
   [SEO,'밖에서는 안 열려요. 회장님만 여실 수 있어요.'],[ME,'안에서는요?'],[SEO,'안에서요? 모르겠는데요. 들어가 본 사람이 없어서.'],[ME,'그럼 제가 들어가 볼게요.'],
   [LARK,'나도 가.',{emo:'stern'}],[BAL,'라크 씨는 안 돼요! 원래 거기 살던 분이 들어가면 시간이 엉켜서 병이 깨져요. 몇 번이나 계산해 봤는데 똑같아요.',R],[LARK,'…….',{emo:'worry'}],[LARK,'야. 문은 세 번 두드려. 두 번 말고 세 번. 그래야 나인 줄 알고 열어.',{emo:'down',cam:'in'}]],
  lose:[[SEO,'제시간에 도착했습니다. 수고하셨습니다.'],[LARK,'…놓쳤네.',{emo:'down'}],[ME,'기름 넣고 다시 쫓아가요. 다음에 어디로 가는지 알잖아요.',{emo:'stern'}],[LARK,'빨리 타. 안전띠 맸어.']]},

 9:{name:'병 속의 섬',place:'병 속, 산호군도',bg:'isle.jpg',who:[REN],
  about:'병 속으로 들어왔다. 자정이 되면 바닷물이 밀려드니 그 전에 렌을 만나고 나와야 한다.',
  got:['렌은 무사합니다. 등대 불을 지키고 있습니다.','아서 웰스의 시계를 멈추면 병이 열립니다.','렌이 등대 열쇠를 맡겼습니다.'],
  open:[[null,'파도가 솟은 채로 멈춰 있다. 갈매기도 하늘에 그대로 떠 있다.'],[ME,'와… 진짜 조용하다.',{think:1,emo:'worry'}],[BAL,'들려요? 거기는 한 걸음 걸을 때마다 시간이 가요. 자정까지 열 걸음쯤 남았어요.',R],[ME,'자정 되면 어떻게 되는데요?'],
   [BAL,'바닷물이 들어와요. 삼십 년 치가 한꺼번에요.',R],[ME,'네?',{emo:'shock'}],[LARK,'집은 섬 가운데야. 야자나무 두 그루 있는 집.',R],[ME,'네, 찾아볼게요. 문은 세 번 맞죠?'],
   [LARK,'응. 세 번.',R]],
  q:{home:'렌의 집 찾기',bell:'종 울리기',light:'등대로 가기',out:'부두로 돌아가기'},
  early:[[null,'종탑이다. 종을 치려고 했는데 줄이 너무 높아서 손이 안 닿는다.'],[ME,'안 닿네…. 라크 씨 집에 뭐 쓸 만한 거 있으려나.',{think:1}]],
  home:[[null,'똑, 똑, 똑. 대답이 없다.'],[ME,'계세요? 우편국에서 왔는데요.'],[null,'식탁에 그릇이 두 개 놓여 있다. 하나에는 식지 말라고 뚜껑을 덮어 놨다. 벽에는 삐뚤삐뚤한 글씨로 쓴 종이가 붙어 있다.'],[ME,'“등대 당번. 월요일 아빠, 화요일 렌, 수요일 아빠, 목요일 렌, 금요일은 같이.”'],
   [ME,'오늘이… 금요일이네.',{emo:'down',cam:'in'}],[null,'문 뒤에 긴 갈고리가 걸려 있다. 종 줄을 당길 때 쓰는 것 같다.',{sfx:'draw'}]],
  bell:[[null,'뎅.',{sfx:'honor',fx:'flash'}],[null,'멈춰 있던 파도가 무너지고, 갈매기가 놀라서 날아간다.'],[ME,'어, 움직인다!',{emo:'shock'}],[BAL,'시간이 다시 가기 시작했어요! 물도 금방 들어올 거예요. 빨리 등대로 가세요!',R]],
  light:[[null,'똑, 똑, 똑.'],[REN,'아빠?',{emo:'shock'}],[ME,'아… 미안. 아빠 아니고 우편국에서 왔어.',{emo:'worry'}],[REN,'우편국이요? 저 아까 거기서 시계 부쳤는데.'],
   [ME,'응, 그거. 아빠한테 잘 갖다드렸어.'],[REN,'벌써요? 우와, 엄청 빠르다.',{emo:'smile'}],[ME,'…….',{emo:'down'}],[REN,'아빠는요? 오늘도 늦는대요?'],
   [ME,'응, 조금 늦으신대. 근데 지금 오고 계셔.',{emo:'worry'}],[REN,'맨날 그래요. 괜찮아요. 저 불 켜 놓고 기다리면 돼요.'],
   {ask:[['여기 물 들어온대. 나랑 같이 나가자.',[REN,'안 돼요. 그럼 불은 누가 봐요?'],[REN,'불 꺼지면 아빠가 집을 못 찾아온단 말이에요.',{emo:'stern'}]],
    ['혼자 있는데 안 무서워?',[REN,'조금요.',{emo:'worry'}],[REN,'근데 불 켜면 밖이 보이거든요. 엄청 큰 사람들이 가끔 들여다봐요. 다들 되게 졸려 보여요.'],[ME,'맞아. 그 사람들 잠을 잘 못 자.',{emo:'smile'}]]]},
   [REN,'그리고 여기는 물 안 들어와요. 아빠가 높게 지었거든요. 아저씨나 빨리 가세요.'],[ME,'나 아저씨 아닌데….',{emo:'shock'}],[REN,'아, 맞다. 이거 아빠 좀 갖다주세요. 등대 열쇠요. 맨날 두고 나가요.',{cam:'in'}],[ME,'알았어. 꼭 갖다드릴게.',{emo:'stern'}],
   [REN,'계단에서 뛰지 말라고도 해 주세요. 부러진 데 있잖아요, 세 번째 칸.']],
  out:[[null,'뒤에서 들리던 물소리가 뚝 끊긴다.',{sfx:'warp'}],[LARK,'…혼자네.',{emo:'down',bg:'tb_jarcu.jpg'}],[ME,'같이 가자고 했는데 안 나온대요. 불 꺼지면 아빠가 집을 못 찾는다고요.',{emo:'worry'}],[LARK,'…….',{emo:'worry'}],
   [ME,'그리고 이거요. 맨날 두고 나가신다면서요.'],[LARK,'걔가 그래?',{emo:'shock'}],[ME,'네. 계단에서 뛰지 말라는 말도 전해 달래요. 세 번째 칸 부러졌다고요.',{emo:'smile'}],[LARK,'…가서 고쳐야겠다.',{cam:'in'}],
   [SEO,'저, 회장님 시계를 멈추면 병이 열릴지도 몰라요. 병이 전부 그 시계에 맞춰져 있거든요.'],[ME,'어? 주임님이 왜 여기 계세요?',{emo:'shock'}],[SEO,'그냥… 어차피 늦었잖아요. 신경 쓰여서 왔어요.',{emo:'down'}],[TAN,'그 시계를 바다에서 건진 잠수부가 있어. 그 사람은 멈추는 법을 알 거야.',R],
   [TAN,'근데 십 년째 행방불명이야. 시간미아가 됐어.',R]],
  fail:[[null,'발목까지 오던 물이 순식간에 허리까지 올라온다.',{fx:'shake'}],[BAL,'위험해요! 지금 끌어낼게요, 숨 참아요!',R],[ME,'푸하! …한 번만 더 갈게요. 이제 길 알겠어요.',{emo:'stern'}]]},

 10:{name:'가라앉은 시간',place:'물에 잠긴 해양연맹',bg:'era1_1',who:[DIV],
  about:'웰스의 시계를 건진 잠수부가 십 년째 바닷속에 갇혀 있다. 공기는 여섯 차례분뿐이다.',
  got:['잠수부를 구했습니다.','웰스의 시계는 태엽을 거꾸로 감으면 멈춥니다.','거꾸로 감으려면 ‘내일’이 있어야 합니다.'],
  open:[[HAK,'그 잠수부, 내가 아는 사람이야. 여기 와서 차도 몇 번 마셨어. 돈은 안 내고 갔지만.',{bg:'era7_0'}],[ME,'외상이요? 십 년 됐으면 못 받겠네요.'],[HAK,'받아야지. 데려오면 받을 수 있잖아.',{emo:'smile'}],[BAL,'이거 잠수 헬멧이에요. 공기는 다섯 차례, 아니다, 여섯 차례분이요. 여섯 맞아요.'],
   [ME,'확실한 거죠?',{emo:'worry'}],[BAL,'네, 여섯. 방금 다시 셌어요.'],[HEOM,'야, 가기 전에 이거 먹고 가.'],[ME,'어, 빵이네요? 웬일로요?'],
   [HEOM,'맨날 사다 달라고만 해서 좀 그렇잖아. 이번엔 내가 샀어.',{emo:'smile'}],[HEOM,'조심해서 다녀와. 너까지 없어지면 나 진짜 곤란해.',{emo:'down',cam:'in'}]],
  q:{
   dive:{t:'내려가기',say:[[TAN,'마지막 신호 잡힌 데가 해양연맹이야. 지금은 물에 잠겼어.',R],[ME,'네, 내려가 볼게요. 근데 헬멧 안에서 빵 냄새가 엄청 나네요.']]},
   find:{t:'잠수부 찾기',say:[[null,'물속은 어둡다. 돌기둥 사이로 물고기 떼가 지나간다.',{bg:'era1_1'}],[DIV,'어이! 거기 불빛! 여기야, 여기!',{...R,emo:'smile'}],[ME,'찾았다! 괜찮으세요? 어디 다치신 데는요?'],[DIV,'말짱해! 상어도 왔다 갔는데 내가 다 쫓아냈어!',R]]},
   hold:{t:'바닥 떠받치기',say:[[DIV,'그 헬멧 발명가가 만든 거지? 야, 그거 안 터졌네?',{emo:'smile'}],[ME,'네, 아직은요. 손 주세요, 올라가요.'],[DIV,'아… 근데 그게 말이야.'],[DIV,'다리가 끼었어. 저기 바위틈에.',{emo:'down',cam:'in'}],
   [ME,'네? 언제부터요?',{emo:'shock'}],[DIV,'좀 됐어. 바닥이 자꾸 내려앉아서 점점 더 꽉 끼어. 너 먼저 올라가라. 나 지금 장난하는 거 아니야.',{emo:'stern'}],[ME,'아니, 여기까지 왔는데 어떻게 그냥 가요. 바닥만 안 내려앉으면 되는 거죠?',{emo:'stern'}]]},
   pull:{t:'손 잡기',say:[[null,'기울어 가던 기둥이 멈춘다.',{sfx:'award'}],[DIV,'어? 어, 빠진다! 다리 빠졌어!',{emo:'shock'}],[ME,'거기 가만히 계세요! 제가 갈게요!']]},
   rise:{t:'떠오르기',say:[[DIV,'야, 너 손 떤다.'],[ME,'추워서 그래요. 물이 차갑잖아요.',{emo:'worry'}],[DIV,'그래, 그래. 좀 춥긴 하지.',{emo:'smile'}],[ME,'꽉 잡으세요. 이제 올라가요!',{emo:'stern'}]]}},
  fail:[[BAL,'공기 다 떨어졌어요! 지금 끌어 올릴게요!',{...R,fx:'shake'}],[ME,'하아…. 한 번만 더 갈게요. 거의 다 갔었어요.',{emo:'stern'}]],
  close:[[DIV,'푸하! 아이고, 살았다! 하늘이 이런 색이었나?',{emo:'smile',bg:'era7_0'}],[HAK,'어, 왔어? 고생했네. 일단 앉아.'],[DIV,'아이고, 국장님! 그대로시네!',{emo:'smile'}],[HAK,'그대로는 무슨. 너 차값 안 내고 간 거 기억하지?',{emo:'smile'}],
   [LARK,'웰스 시계, 당신이 건졌다며.'],[DIV,'…아. 그 얘기.',{emo:'down'}],[DIV,'산호군도 앞바다에 시계가 하나 가라앉아 있었어요. 웰스가 세 배로 쳐준다길래 건져다 줬고. 근데 그날 밤에 섬이 없어진 거야.',{emo:'down',cam:'in'}],[LARK,'…….',{emo:'stern'}],
   [DIV,'미안합니다. 알았으면 안 했어요. 때리고 싶으면 때려도 돼요.'],[LARK,'…….',{emo:'down'}],[LARK,'됐고. 그거 어떻게 멈춰.'],[DIV,'태엽을 거꾸로 감으면 멈춰요. 근데 그냥은 안 감겨. 아직 안 온 시간이 있어야 돼. 뭐라 그래야 되나, 내일 같은 거.'],
   [ME,'내일을 어디서 구해요?',{emo:'worry'}],[ROB,'저희 집에 있었습니다.',{sfx:'open'}],[ME,'아, 깜짝이야! 누구세요?',{emo:'shock'}],[ROB,'인공지능령에서 온 기록 보관원입니다. 지금은 없습니다. 어제 집이 팔렸습니다.']]},

 11:{name:'지워진 내일',place:'시간선의 갈림길',bg:'era6_1',who:[ROB],
  about:'안드로이드의 집이 팔렸다. 과거로 가서 미래를 다시 바꿔야 한다.',
  got:['안드로이드의 집이 돌아왔습니다.','안드로이드에게 내일 하루치를 받았습니다.','마지막 자정은 오늘 밤입니다.'],
  open:[[ROB,'영수증입니다. ‘인공지능령 1점, 포장 상태 양호’라고 적혀 있습니다.',{bg:'era7_0'}],[ME,'…괜찮으세요?',{emo:'worry'}],[ROB,'잘 모르겠습니다.'],[ROB,'어젯밤에 충전하러 집에 갔는데 아무것도 없었습니다. 길을 잘못 든 줄 알고 세 번을 다시 갔습니다. 이럴 때는 보통 뭐라고 합니까?',{emo:'down'}],
   {ask:[['슬프다고 하죠, 보통은.',[ROB,'슬프다.',{emo:'worry'}],[ROB,'아, 이게 그거군요. 많이 들어는 봤습니다.',{emo:'down'}]],
    ['저도 뭐라고 해야 할지 모르겠어요.',[ROB,'그렇습니까. 저만 모르는 줄 알았습니다.'],[ME,'아뇨, 저라도 그랬을 것 같아요.',{emo:'worry'}]]]},
   [LARK,'그 자리에 지금 뭐 있는데.'],[ROB,'정보화시대가 들어와 있습니다. 거기 사시는 분들은 원래부터 거기 살았다고 알고 계십니다.'],[LARK,'…그렇다고 지우면 안 돼.',{emo:'stern'}],[ME,'안 지워요. 그분들도 원래 있던 데로 보내 드려야죠.'],
   [LARK,'그게 돼?'],[ME,'모르죠. 일단 가서 해 봐야죠.']],
  q:{
   back:{t:'옛날로 가기',say:[[ROB,'저희 집은 산업혁명 때 갈라져 나온 미래입니다. 그 시대로 가서 바꾸면 뒤쪽도 바뀝니다.'],[ME,'그럼 문 타고 가면 되겠네요. 이제 좀 익숙해졌어요.'],[BAL,'이번 달엔 아직 한 번도 안 터졌어요!',R],[ME,'오늘 1일이잖아요.',{emo:'down'}]]},
   rule:{t:'갈림길 붙잡기',say:[[null,'굴뚝마다 연기가 난다. 골목에서 누가 휘파람을 분다.',{bg:'era5_0'}],[TAN,'야, 거기 내 구역인데.',R],[ME,'세 군데만 잠깐 쓸게요. 죄송해요!'],[TAN,'…다 쓰면 말해.',R]]},
   pick:{t:'미래 고르기',say:[[null,'시간선이 팽팽하게 당겨진다.',{fx:'shake',sfx:'alert'}],[ROB,'미래를 전부 뒤집는 카드를 고르셔야 합니다. 새로운 미래를 만드는 카드 말고요. 그걸로는 저희 집이 안 돌아옵니다.'],[ME,'뒤집는 거요. 네, 알겠어요.']]},
   again:{t:'다시 고르기',say:[[ROB,'여기는… 저희 집이 아닙니다.',{emo:'down'}],[ME,'아, 제가 잘못 골랐나 봐요. 어떡해요, 죄송해요.',{emo:'worry'}],[ROB,'괜찮습니다. 한 시대 더 앞으로 가서 다시 하면 됩니다.'],[ME,'진짜요? 다시 할 수 있어요?'],
   [ROB,'네. 저도 틀리면 다시 합니다.']]},
   home:{t:'집까지 바래다주기',say:[[null,'멀리서 파란 불빛이 하나씩 켜진다.',{bg:'era6_1',sfx:'honor'}],[ROB,'있습니다. 저기, 저희 집입니다.',{emo:'shock'}],[ME,'어디요? 저기요?'],[ROB,'네. 충전하던 자리도 그대로 있습니다.',{emo:'smile',cam:'in'}],
   [ME,'와, 다행이다. 가요. 깃발도 꽂아 놔야 또 안 팔리죠.',{emo:'smile'}]]}},
  close:[[ROB,'없어졌던 걸 다시 찾았을 때는 뭐라고 합니까?'],[ME,'음… 그냥 다행이다, 이러지 않아요?',{emo:'smile'}],[ROB,'다행입니다.',{emo:'smile'}],[ROB,'이거 받으십시오. 저희가 저장해 둔 내일입니다. 하루치밖에 안 됩니다.',{sfx:'draw'}],
   [ME,'이걸 저 주시면 내일은 어떻게 하시려고요?',{emo:'worry'}],[ROB,'저희는 내일 일을 미리 봐 두고 삽니다. 하루쯤 안 봐도 괜찮을 것 같습니다.'],[null,'하늘의 별이 줄줄이 꺼진다. 어디선가 시계가 열한 번 울린다.',{bg:'era7_0',fx:'shake',sfx:'alert'}],[KIM,'여보세요? 저 김 대리인데요. 아, 이제 대리 아니지. 아무튼 회장님이 일정을 당기셨어요. 마지막 자정이 오늘 밤이래요!',R],
   [HAK,'다들 왔지?'],[HEOM,'네, 왔어요!'],[BAL,'저도요!',{emo:'stern'}],[TAN,'다 있습니다.'],
   [LARK,'…….',{emo:'stern'}],[HAK,'그럼 가자. 이거 오늘은 끝내야지.',{emo:'stern',cam:'in'}],[ME,'저, 국장님. 잠깐만요.'],[ME,'소포에 접수 글씨 있잖아요. 그거 국장님 글씨 맞죠?',{emo:'worry'}],
   [HAK,'…….',{emo:'down'}],[HAK,'응. 내가 받았어. 쪼그만 애가 줄을 두 번이나 섰어. 끈이 풀릴 것 같다고 다시 묶어 와서는. 마지막 매듭은 내가 묶어 줬고.',{emo:'down'}]]},

 12:{name:'마지막 자정',place:'타임브릿지 최상층',bg:'mid.jpg',who:[ART],match:1,foes:['아서 웰스'],looks:[ART],levels:['hard'],last:7,
  about:'라운드가 끝날 때마다 시대가 하나씩 병에 담긴다. 그 전에 아서 웰스를 이겨야 한다.',
  got:['병이 모두 열렸습니다.','라크가 집에 돌아갔습니다.','삼십 년 만에 배달을 마쳤습니다.'],
  aim:'아서 웰스 이기기',goal:'7라운드가 끝났을 때 아서 웰스보다 점수가 높으면 이깁니다.',
  before:()=>[[null,'밤 11시 52분. 커다란 시계판에 숫자마다 병이 하나씩 놓여 있다.'],[ART,'오셨네요. 시간 딱 맞춰 오셨습니다.',{emo:'smile'}],[ME,'병 돌려주세요.',{emo:'stern'}],[ART,'왜요? 이거 다 사람들이 필요 없다고 한 시간인데요.'],
   [ART,'지루하다, 빨리 좀 지나갔으면 좋겠다. 다들 그러잖아요. 저는 그걸 주워 온 것뿐이에요.'],
   {ask:[['저도 그런 말 한 적 있어요.',[ART,'그렇죠? 다 그래요.',{emo:'smile'}],[ME,'근데 그게 진짜로 갖다 버리라는 뜻은 아니잖아요.'],[ART,'…….',{emo:'stern'}]],
    ['저 안에 사람이 있어요. 애가 아빠 기다리고 있다고요.',[ART,'아, 그 불 켜지는 병이요. 알죠. 삼십 년째 안 나가서 골치예요.'],[LARK,'골치?',{emo:'stern',fx:'shake'}]]]},
   [LARK,'웰스.',{emo:'stern'}],[ART,'등대지기 선생님이시네요. 선생님 건 제가 제일 좋은 자리에 뒀어요. 저기 열두 시요.'],[LARK,'내 딸이야.',{emo:'stern',cam:'in'}],[ART,'자정만 지나면 괜찮아지실 거예요. 아무것도 안 움직이면 힘들 일도 없거든요.',{emo:'smile'}],
   [ROB,'내일 하루치, 준비됐습니다.',R],[DIV,'거꾸로 감아야 돼! 거꾸로! 잊어버리면 안 돼!',R],[ME,'네, 거꾸로. 라운드 일곱 번 안에 끝낼게요.',{emo:'stern'}],[ART,'그러세요. 저는 라운드 끝날 때마다 하나씩 담겠습니다.',{emo:'smile'}]],
  barks:{my:[HEOM,'됐다, 우리 거야! 거긴 못 가져가!'],his:[ART,'자리 좋네요. 비싸게 나가겠어요.'],chg:[ROB,'계산에 없던 미래입니다. 나쁘지 않습니다.'],lost:[TAN,'야, 정신 차려! 이쪽이야!'],mid:[[ART,'지금 그만두시면 섭섭하지 않게 챙겨 드릴게요.'],[KIM,'저희 다 보고 있어요! 힘내세요!']],last:[[ART,'11시 59분이네요.'],[HAK,'조금만 더 해. 끝나고 뭐 좀 먹자.']]},
  win:[[ART,'…이상하네. 이럴 리가 없는데.',{emo:'worry'}],[ME,'라크 씨, 지금이요!',{emo:'stern'}],[null,'라크가 웰스의 시계를 집어 든다. 내일 하루치를 끼우고 태엽을 거꾸로 감는다. 한 바퀴, 두 바퀴, 세 바퀴.'],[null,'툭.',{sfx:'award',fx:'flash'}],
   [null,'열두 시가 됐는데 종이 울리지 않는다. 병뚜껑이 하나씩 열리고 바람 냄새, 빵 굽는 냄새가 퍼진다.',{sfx:'honor'}],[ART,'잠깐만, 안 돼. 이거 다 어떻게 모은 건데….',{emo:'shock'}],[OH,'회장님. 여섯 시 넘었습니다. 이제 퇴근하시죠.'],[ART,'…….',{emo:'down'}],
   [OH,'저녁 안 드셨죠? 저희 집 앞에 국밥집 있는데 거기 늦게까지 해요. 가시죠.'],[ART,'…거기 얼마예요?',{emo:'down'}],[OH,'에이, 제가 살게요. 가세요.',{emo:'smile'}],[null,'산호군도. 금요일 저녁.',{bg:'isle.jpg'}],
   [LARK,'이 계단….',{emo:'worry'}],[ME,'세 번째 칸 조심하세요.'],[LARK,'알아.',{emo:'down'}],[null,'똑, 똑, 똑.'],
   [REN,'잠깐만! 아빠, 또 열쇠 두고 갔지?'],[LARK,'오늘은 가져왔어.',{emo:'worry'}],[REN,'…아빠?',{emo:'shock'}],[LARK,'미안. 아빠가 너무 늦었지.',{emo:'down',cam:'in'}],
   [REN,'응. 진짜 늦었어.',{emo:'worry'}],[REN,'국 다 식었단 말이야.',{emo:'down'}],[LARK,'괜찮아. 아빠 식은 거 좋아해.'],[REN,'거짓말. 데워 줄게, 앉아 있어.'],
   [null,'문이 닫힌다. 창문에 그림자 두 개가 비친다.'],[ME,'아, 서명 안 받았다.',{think:1,emo:'shock'}],[TAN,'야, 다음에 받아. 다음에.'],[ME,'…네. 그래야겠죠?',{emo:'smile'}]],
  lose:[[null,'시계가 종을 친다. 열한 번을 치고 마지막 한 번을 남겨 둔 채 멈춘다.',{sfx:'deny'}],[ART,'아깝네요. 거의 다 하셨는데.',{emo:'smile'}],[LARK,'아직 안 끝났어.',{emo:'stern',fx:'shake'}],[null,'라크가 두 손으로 시곗바늘을 붙잡고 있다.'],
   [LARK,'야, 빨리 해! 오래 못 버텨!',{emo:'worry'}],[ME,'네! 금방 끝낼게요!',{emo:'stern'}]]},

 // ── 백악기 ── 13~18장
 13:{name:'반송',place:'백악기',bg:'crday.jpg',who:[TRI],
  about:'나에게 소포가 왔다. 열어 보니 전에 일하던 배달원의 배달증이고, 보낸 곳은 백악기다.',
  got:['전에 일하던 곽 선배가 살아 있습니다.','돌아갈 문의 부품 세 개가 흩어졌습니다.'],
  q:['해 지기 전에 모으기','밤을 보낼 곳'],
  open:[[null,'일주일 뒤. 시간 우편국, 아침 아홉 시.',{bg:'era7_0'}],[HAK,'야, 너한테 소포 왔다.'],[ME,'저한테요? 누가 보낸 건데요?',{emo:'shock'}],[HAK,'이름은 안 적혀 있네. “다음 배달부에게”래. 그럼 너잖아.'],
   [ME,'이거 포장지가 종이가 아닌데요? 가죽 같은데.'],[HEOM,'어디 봐. …으, 냄새. 이거 어느 시대 거지? 처음 맡아 보는데.'],[null,'매듭이 네 개다. 풀어 보니 낡은 배달증이 한 장 나온다.',{sfx:'draw'}],[ME,'“시간 우편국, 곽….” 뒤에는 긁혀서 안 보여요.'],
   [HAK,'…곽 군이네.',{emo:'shock',cam:'in'}],[ME,'아는 분이세요?'],[HAK,'네 바로 전에 있던 애야. 열세 번째.',{emo:'down'}],[ME,'그분도 그만두셨다면서요.'],
   [HAK,'배달 나갔다가 안 왔어. 그걸 뭐라고 적어야 될지 몰라서 그냥 그만뒀다고 해 놨지.',{emo:'down'}],[ME,'쪽지도 있어요. “배달증 반납합니다. 찾지 마세요.”',{emo:'worry'}],[HAK,'보낸 데가… 백악기? 육천육백만 년 전이잖아, 여긴.'],
   {ask:[['거기까지는 왜 가셨을까요?',[HAK,'산호군도가 지도에 없으니까 지도 없던 시대까지 찾아본 거지, 뭐.'],[HAK,'걔가 좀 고지식했어. 내가 말렸어야 됐는데.',{emo:'down'}]],
    ['거기 공룡 있는 데 아니에요?',[HAK,'있지.'],[ME,'…큰 것도 있어요?',{emo:'worry'}],[HAK,'큰 것도 있고, 더 큰 것도 있고. 가기 싫으면 안 가도 돼. 억지로 보내는 거 아니야.']]]},
   [ME,'아니에요. 갔다 올게요. 이거 반송해야죠.'],[HAK,'반송?'],[ME,'그만두는 걸 소포로 하는 게 어딨어요. 직접 오셔서 말씀하셔야죠.'],[HAK,'…그건 그래. 맞는 말이다.',{emo:'smile'}],
   [BAL,'저기, 거기는 너무 멀어서 문이 안 닿거든요. 그래서 제가 비행기에 문을 달아 놨어요!'],[ME,'비행기에 문을요?',{emo:'shock'}],[BAL,'네. 근데 고리랑 렌즈랑 태엽, 이 세 개는 빠지면 안 돼요. 그럼 못 돌아와요. 꽉 조여 놨으니까 아마 괜찮을 거예요.',{emo:'worry'}],[null,'구름을 뚫고 나오니 화산 연기가 보인다. 엔진이 몇 번 쿨럭거리다가 꺼진다.',{bg:'crday.jpg',fx:'shake',sfx:'alert'}],
   [ME,'어, 어? 빠졌어요! 세 개 다 빠졌어요!',{emo:'shock'}],[null,'쿵.',{fx:'shake',sfx:'bomb'}],[ME,'아야…. 무전도 안 되네. 일단 해 지기 전에 물이랑 장작부터 구하자.',{think:1,emo:'worry'}]],
  say:{
   water:[[null,'물을 뜨는데 작은 공룡이 옆에 와서 같이 물을 마신다.'],[TRI,'뿌.'],[ME,'…어, 안녕?',{emo:'shock'}],[TRI,'뿌우.',{emo:'smile'}],
   [ME,'잠깐만. 너 그 가방 어디서 났어?'],[null,'공룡 목에 낡은 우편국 가방이 걸려 있다. 끈을 여러 번 꿰맨 자국이 있다.',{sfx:'alert'}]],
   wood:[[null,'물웅덩이인 줄 알고 뛰어넘었는데, 돌아보니 발가락이 세 개다.',{fx:'shake'}],[ME,'이거… 발자국이야?',{emo:'shock'}],[ME,'장작 굵은 걸로 많이 가져가자. 많이.',{think:1,emo:'worry'}]],
   food:[[ME,'빨간 열매네. 이거 먹어도 되나?'],[null,'풀숲에서 작은 공룡이 고개를 쑥 내민다.'],[TRI,'뿌!',{emo:'stern'}],[ME,'어? 먹지 말라고?'],
   [null,'공룡이 옆에 있는 갈색 열매를 코로 밀어 준다.'],[ME,'이건 돼? 고마워. 너 똑똑하다.',{emo:'smile'}],[TRI,'뿌우.',{emo:'smile'}]],
   early:[[ME,'동굴이네. 근데 지금 들어가도 불도 못 피우잖아. 필요한 것부터 챙겨 오자.',{think:1}]]},
  fail:[[[null,'해가 진다. 풀숲에서 노란 눈 여섯 개가 번쩍인다.',{sfx:'deny'}],[ME,'헉, 비행기! 비행기로!',{emo:'shock'}],[null,'조종석에 들어가 문을 잠그고 밤을 새운다. 겨우 아침이 됐다.']]],
  close:[[null,'동굴 벽에 나뭇잎이 줄지어 붙어 있다. 누가 우표처럼 반듯하게 붙여 놨다.',{bg:'crnight.jpg'}],[KWAK,'거기 서. 움직이지 마.',{as:DOOR,emo:'stern',fx:'shake'}],[KWAK,'너… 그거야? 그거, 아 뭐지. …사람?',{emo:'worry'}],[ME,'네, 네! 사람이에요. 시간 우편국에서 왔어요.',{emo:'shock'}],
   [KWAK,'우편국?',{emo:'shock'}],[KWAK,'진짜로? 그럼 국장님이 맨날 하는 말이 뭔데.',{emo:'stern'}],[ME,'쉿?'],[KWAK,'…….',{emo:'shock'}],
   [KWAK,'맞네. 와, 진짜네.',{emo:'smile'}],[ME,'곽 선배님이시죠? 보내신 거 반송하러 왔어요.'],[KWAK,'반송?'],[ME,'이거요, 배달증. 그만두시는 건 직접 오셔서 하셔야 된대요.'],
   [KWAK,'내가 찾지 말라고 적었는데.',{emo:'down'}],[ME,'네, 봤어요. 그래서 찾으러 온 건 아니고 반송하러 온 거예요.'],[KWAK,'…그게 그거 아니야?'],[null,'밖에서 낮은 울음소리가 길게 난다. 물통 속 물이 떨린다.',{fx:'shake',sfx:'roar'}],
   [KWAK,'야, 불 줄여. 국장님 깨.',{emo:'stern'}],[ME,'네? 국장님이 여기 왜….',{emo:'shock'}],[KWAK,'아, 그 국장님 말고. 여기서 제일 큰 놈인데 시끄러우면 화내거든. 그래서 내가 그렇게 불러.']]},

 14:{name:'도장의 엄마',place:'강가 들판',bg:'crday.jpg',who:[TRI,MOM],
  about:'새끼 트리케라톱스 ‘도장’이 엄마를 잃어버렸다. 강 건너 언덕까지 데려다주기로 했다.',
  got:['도장이 엄마를 만났습니다.','문의 고리를 찾았습니다.'],
  q:['물 먹이기','무리 찾아 주기'],
  open:[[KWAK,'아까 걔는 도장이야. 이름이.'],[ME,'도장이요?'],[KWAK,'발자국 봐 봐. 도장 찍은 것 같잖아.',{emo:'smile'}],[TRI,'뿌.',{emo:'smile'}],
   [KWAK,'열흘 전에 엄마를 잃어버렸어. 내가 데려다줘야 되는데 다리가 좀… 아, 그거 뭐라 그러지.',{emo:'worry'}],[ME,'부러지셨어요?'],[KWAK,'어, 부러졌어. 미안, 말을 하도 안 해서 단어가 잘 생각이 안 나.',{emo:'down'}],
   {ask:[['공룡마다 이름을 다 붙이신 거예요?',[KWAK,'처음엔 그냥 번호였어. 1번, 2번 이렇게.'],[KWAK,'근데 어느 날 4번이 안 왔거든. 그게 좀 그렇더라고. 그래서 그 뒤로는 이름으로 불러.',{emo:'down'}]],
    ['저 창 좀 빌려주시면 안 돼요?',[KWAK,'이거? 이거 과일 딸 때 쓰는 건데.'],[ME,'어제 저한테 겨누셨잖아요.'],[KWAK,'어두워서 뭔지 몰랐지. 미안.']]]},
   [ME,'제가 데려다줄게요. 엄마 어디 있어요?'],[KWAK,'강 건너 언덕 쪽. 가다가 물 먼저 먹여. 목마르면 안 움직여, 걔. 그리고 풀밭에 민원 돌아다니니까 조심하고.'],[ME,'민원이요?'],[KWAK,'랩터. 맨날 떼로 몰려와서 소리 지르거든.',{emo:'stern'}],
   [ME,'아… 네. 뭔지 알 것 같아요.',{emo:'down'}]],
  say:{drink:[[null,'도장이 물을 꿀꺽꿀꺽 마신다.'],[ME,'다 마셨어? 가도 돼?'],[TRI,'뿌.'],[ME,'아직이야? 알았어, 천천히 마셔.'],
   [TRI,'뿌우.',{emo:'smile'}],[ME,'이제 됐지? 가자. 내 뒤에 꼭 붙어서 와.',{emo:'smile'}]]},
  fail:[[[RAP,'키이익!',{emo:'stern',fx:'shake',sfx:'roar'}],[ME,'도장아, 뛰어! 빨리!',{emo:'shock'}],[null,'도장이 나보다 먼저 동굴로 뛰어 들어간다. 생각보다 훨씬 빠르다.']],
   [[RAP,'키익!',{emo:'stern',sfx:'roar'}],[null,'또 들켰다. 동굴까지 정신없이 뛰어온다.'],[KWAK,'쟤네 다니는 길로만 다녀. 어디로 도는지 잘 보고 움직여.']]],
  close:[[null,'언덕 너머에서 땅이 울린다. 커다란 뿔 두 개가 올라온다.',{fx:'shake'}],[MOM,'뿌우우우.'],[TRI,'뿌?',{emo:'shock'}],[ME,'엄마다! 빨리 가, 엄마 왔어.',{emo:'smile'}],
   [null,'도장이 몇 걸음 가다가 이쪽을 돌아본다.'],[ME,'괜찮아, 가. 나는 여기까지만.',{emo:'down'}],[null,'엄마가 코로 도장의 등을 살살 민다.'],[TRI,'뿌우!',{emo:'smile'}],
   [null,'엄마가 고개를 숙인다. 왼쪽 뿔에 쇠고리가 걸려 있다.'],[ME,'어? 저거 우리 비행기 문고리인데?',{emo:'shock',cam:'in'}],[null,'까치발을 들고 고리를 빼낸다. 도장 엄마는 가만히 기다려 준다.',{sfx:'award'}],[KWAK,'갔어? 잘 갔어?',{bg:'crnight.jpg'}],
   [ME,'네. 엄마가 데리러 왔어요.'],[KWAK,'그래. 다행이네. …되게 조용하다.',{emo:'down'}],[KWAK,'풀 이만큼 뜯어 놨는데. 누가 다 먹냐, 이걸.',{emo:'down'}],[ME,'선배님, 이제 배달증 받으셔야죠.'],
   [KWAK,'그건 안 받아.'],[KWAK,'그리고 지금 그게 문제가 아니야. 쟤네가 네 냄새 맡았어.',{emo:'stern'}],[ME,'민원이요?',{emo:'worry'}],[KWAK,'응. 밤에 올 거야.']]},

 15:{name:'민원은 밤에 온다',place:'동굴 앞',bg:'crnight.jpg',who:[RAP],
  about:'랩터들이 냄새를 맡고 온다. 아침까지 모닥불 세 개를 꺼뜨리지 않아야 한다.',
  got:['아침까지 불을 지켰습니다.','다리를 저는 랩터가 렌즈를 돌려주었습니다.'],
  q:['새벽까지 불 지키기'],
  open:[[KWAK,'모닥불이 세 개거든. 하나라도 꺼지면 그쪽으로 들어와.',{emo:'stern'}],[ME,'선배님은요?'],[KWAK,'나는 장작 팰게. 네가 갖다 넣어. 나 못 뛰잖아.'],[ME,'이걸 십이 년 동안 혼자 하셨어요?',{emo:'worry'}],
   [KWAK,'첫해에는 나무 위에서 잤어. 불을 못 피웠거든. 그거 하는 데 일 년 걸렸다.'],
   {ask:[['집에 가고 싶지 않으셨어요?',[KWAK,'처음엔 매일 생각했지. 한 삼 년?'],[ME,'그다음에는요?'],[KWAK,'그다음엔 그냥… 안 기다렸어. 기다리니까 하루가 너무 길더라.',{emo:'down'}]],
    ['국장님이 걱정 많이 하셨어요.',[KWAK,'국장님이? 뭐라 그러시는데?'],[ME,'별말씀은 안 하셨는데, 선배님 배달증 보시고 한참 가만히 계셨어요.'],[KWAK,'…그래.',{emo:'down'}]]]},
   [null,'풀숲이 여기저기서 흔들린다. 하나, 둘, 셋.',{sfx:'alert'}],[KWAK,'왔다. 불 봐, 불!',{emo:'stern'}]],
  say:{half:[[RAP,'키이….'],[KWAK,'봐, 저기 하나가 소리 지르잖아. 저거 보고 있으면 나머지 둘이 뒤로 와.',{emo:'stern'}],[ME,'아, 진짜 민원 같네요.',{emo:'worry'}],[KWAK,'그렇다니까. 뒤에 불 봐!']]},
  fail:[[[null,'불 하나가 꺼진다. 어둠 속에서 발소리가 다가온다.',{sfx:'deny'}],[RAP,'키이익!',{emo:'stern',fx:'shake',sfx:'roar'}],[KWAK,'들어와! 빨리, 입구 막아!',{emo:'shock'}],[KWAK,'…괜찮아, 괜찮아. 나도 처음엔 맨날 이랬어. 다시 하면 돼.']],
   [[KWAK,'들어와! 빨리!',{emo:'shock',sfx:'roar'}],[KWAK,'바람 부는 쪽부터 챙겨. 거기가 두 배로 빨리 타.']]],
  close:[[null,'산등성이가 밝아진다. 풀숲이 하나씩 조용해진다.',{bg:'crday.jpg'}],[KWAK,'갔다. 해 뜨면 바로 가, 쟤네는.'],[ME,'어, 근데 맨 뒤에 쟤는 다리를 저는데요?'],[KWAK,'응. 재작년에 다쳐서 내가 나무 대 줬어.'],
   [ME,'랩터한테요?',{emo:'shock'}],[KWAK,'아파하길래. 물릴 뻔했지, 뭐.'],[null,'다리를 저는 랩터가 멈춰 서더니 물고 있던 걸 내려놓고 간다. 뭔가 반짝인다.',{sfx:'draw'}],[ME,'어? 이거 렌즈예요! 비행기 문에 있던 거!',{emo:'shock'}],
   [KWAK,'쟤 반짝이는 거 좋아해. 주워서 갖고 놀았나 보네.'],[ME,'그래도 돌려준 거잖아요.'],[KWAK,'…그러네. 기특하네.',{emo:'smile'}],[ME,'이제 태엽만 찾으면 되는데.'],
   [KWAK,'태엽? 째깍째깍하는 거? 나 그거 어디 있는지 알아.',{emo:'worry'}],[ME,'어디요?'],[KWAK,'국장님 둥지.',{emo:'down'}]]},

 16:{name:'쉿',place:'폭군의 골짜기',
  duel:{foes:['곽 선배'],looks:[KWAK],levels:['normal'],last:4,aim:'곽 선배 이기기',goal:'4라운드가 끝났을 때 곽 선배보다 점수가 높으면 이깁니다.',
   before:()=>[[null,'밤. 티라노사우루스가 잠들 때까지 기다려야 한다.',{bg:'crnight.jpg'}],[KWAK,'지금 가면 안 돼. 배고플 시간이야. 한두 시간 있다가 가자.'],[ME,'그동안 뭐 하죠?'],[KWAK,'…너 시간선 둘 줄 알지?'],
   [null,'곽 선배가 넓적한 돌판을 하나 끌고 온다. 칸이 삐뚤삐뚤하게 그려져 있다.',{sfx:'draw'}],[ME,'이거 직접 만드신 거예요?'],[KWAK,'응. 둘 사람이 없어서 혼자 뒀어. 왼손이랑 오른손이랑.'],[ME,'누가 이겼는데요?'],
   [KWAK,'오른손.'],[TRI,'뿌.',{emo:'smile'}],[ME,'어, 도장이? 엄마한테 갔잖아.',{emo:'shock'}],[KWAK,'밤마다 놀러 와. 근데 쟤가 라운드 끝날 때마다 판을 한 번씩 밟거든. 말려도 안 들어. 그건 감안하고 해.']],
   barks:{my:'야, 잘하는데? 어디서 배웠어.',his:'거긴 내 자리야. 십이 년 됐어.',chg:'어, 미래도 바꿔? 나 그거 할 때마다 판을 다시 그렸는데.',lost:'어디 갔어? 판 밖으로 나간 거야?',mid:['봐, 혼자 둬도 는다니까.','잠깐만. 나 이거 막는 카드 있었는데. 그거, 그거.'],last:['마지막이다. 안 봐준다.','어? 나 지금 지고 있어?']},
   win:[[KWAK,'와, 졌네. 사람이랑 두니까 다르다.'],[ME,'오른손보다 잘하죠?',{emo:'smile'}],[KWAK,'응, 훨씬. 아, 재밌다. 이거 진짜 오랜만이네.'],[null,'골짜기가 조용해졌다.'],
   [KWAK,'잠들었나 보다. 이제 가자.',{emo:'stern'}]],
   lose:[[KWAK,'이겼다! 아, 미안. 너무 좋아했나.',{emo:'smile'}],[ME,'한 판만 더 해요. 아직 시간 있죠?'],[KWAK,'있지, 있지. 앉아.']]},bg:'crday.jpg',who:[REX],
  about:'태엽이 티라노사우루스 둥지에 있다. 수풀에 숨어 가면서 몰래 가져와야 한다.',
  got:['둥지에서 태엽을 가져왔습니다.','대신 녹음 시계를 두고 왔습니다.'],
  q:['둥지에서 태엽 가져오기','들키지 말고 돌아가기'],
  open:[[KWAK,'너 혹시 티라노는 가만히 있으면 못 본다, 이런 말 들어 봤어?'],[ME,'네! 그래서 저 그거 하려고 했는데.',{emo:'smile'}],[KWAK,'하지 마. 엄청 잘 봐.',{emo:'stern'}],[ME,'…….',{emo:'shock'}],
   [KWAK,'대신 몸이 커서 깊은 수풀에는 못 들어와. 거기 숨어 있으면 좀 화내다가 돌아가.'],
   {ask:[['둥지 비는 때는 없어요?',[KWAK,'있지. 뭐 쫓아갈 때.'],[ME,'뭘 쫓아가는데요?'],[KWAK,'너. 네가 불러내야지.']],
    ['근데 왜 이름이 국장님이에요?',[KWAK,'첫날 밤에 저 소리 듣고 무서워서 엄청 울었거든.',{emo:'down'}],[KWAK,'아는 사람 이름을 붙이니까 좀 낫더라고. 별거 아닌데.']]]},
   [REX,'크르르르.',{fx:'shake',sfx:'roar'}],[KWAK,'지금이야. 조용히, 빨리.',{emo:'stern'}]],
  say:{gear:[[null,'둥지 한가운데에서 태엽이 째깍거린다. 옆에 커다란 알이 두 개 있다. 밑에는 짚이 푹신하게 깔려 있다.'],[ME,'이거… 알한테 들려주려고 둔 건가.',{think:1,emo:'worry'}],[ME,'미안해. 근데 나도 이거 없으면 집에 못 가.',{emo:'down'}],[null,'가방에서 발명가가 준 녹음 시계를 꺼낸다.',{sfx:'draw'}],
   [ME,'대신 이거 두고 갈게. 소리가 좀 큰데… 괜찮겠지?']]},
  fail:[[[null,'머리 위로 커다란 그림자가 진다.'],[REX,'크아아앙!',{emo:'shock',fx:'shake',sfx:'roar'}],[KWAK,'여기! 야, 여기 봐, 여기!',{emo:'shock'}],[null,'곽 선배가 창으로 바위를 두드린다. 폭군이 고개를 돌린 사이에 도망친다.'],
   [ME,'선배님, 죄송해요!',{emo:'worry'}],[KWAK,'나중에! 뛰어, 일단!']],
   [[REX,'크아아앙!',{emo:'shock',fx:'shake',sfx:'roar'}],[null,'이번에도 곽 선배가 바위를 두드려 준다.'],[KWAK,'바로 둥지로 가지 말고 멀리 데려간 다음에 빙 돌아서 가.',{emo:'stern'}]]],
  close:[[ME,'태엽 찾았어요!',{emo:'smile'}],[KWAK,'야, 근데 너 둥지에 뭐 두고 왔어?'],[ME,'시계요. 태엽 가져온 게 미안해서요.'],[null,'골짜기에 큰 소리가 울린다. “녹음이! 완료되었습니다!”',{fx:'shake',sfx:'honor'}],
   [KWAK,'아, 깜짝이야. 저거야?',{emo:'shock'}],[ME,'네…. 저희 발명가님이 만드신 거예요.',{emo:'down'}],[REX,'크르…?',{emo:'shock'}],[null,'한참 있다가 골짜기가 조용해진다.'],
   [KWAK,'어? 자네. 자나 봐.'],[KWAK,'저 시끄러운 걸 안고 자.',{emo:'smile'}],[ME,'이제 부품 다 모았어요. 선배님도 같이 가시는 거죠?'],[KWAK,'…….',{emo:'down'}],
   [null,'땅이 흔들린다. 산꼭대기에서 용암이 흘러내린다.',{bg:'crfire.jpg',fx:'shake',sfx:'collapse'}],[KWAK,'야, 저 밑에 둥지 있어! 도장이네 거!',{emo:'shock'}],[ME,'빨리 가요!',{emo:'stern'}]]},

 17:{name:'뜨거운 강',place:'화산 아래 들판',bg:'crfire.jpg',who:[MOM],
  about:'화산이 터졌다. 용암이 닿기 전에 알 세 개를 언덕 위로 옮겨야 한다.',
  got:['알 세 개를 모두 옮겼습니다.','소포를 가져온 것은 익룡 ‘항공우편’이었습니다.','큰 운석이 떨어지기까지 1,204년 남았습니다.'],
  q:['알 세 개 옮기기'],
  open:[[null,'다른 공룡들은 벌써 언덕 위로 올라갔다. 그런데 도장 엄마가 자꾸 아래로 내려가려고 한다.'],[MOM,'뿌우!',{emo:'stern'}],[KWAK,'알이 세 개 남았어, 밑에.',{emo:'worry'}],[ME,'엄청 크네요. 한 번에 다는 못 들겠는데요.'],
   [KWAK,'하나씩 하자. 용암이 느려 보여도 금방 와.',{emo:'stern'}],
   {ask:[['먼 데 있는 것부터 가져올까요?',[KWAK,'응, 그게 낫겠다. 가까운 건 나중에 해도 되니까.']],
    ['선배님은 위에 계세요. 다리도 안 좋으신데.',[KWAK,'알았어. 그럼 내가 위에서 받을게. 떨어뜨리지 말고!']]]},
   [TRI,'뿌!',{emo:'stern'}],[KWAK,'너도 받게? 그래, 이리 와.',{emo:'smile'}]],
  say:{egg:[[null,'알이 따뜻하다. 안에서 뭔가 톡톡 건드린다.'],[ME,'어, 움직인다. 조심조심.',{think:1}]],put1:[[KWAK,'됐어, 받았어! 다음 거!'],[TRI,'뿌!',{emo:'smile'}]],put2:[[KWAK,'두 개! 야, 너 신발에서 연기 나는데?',{emo:'worry'}],[ME,'알아요! 아, 뜨거!',{emo:'shock'}]]},
  fail:0,
  fails:{lava:[[null,'발밑이 벌겋게 달아오른다. 도장 엄마가 뿔로 나를 들어 올려 언덕 위에 내려놓는다.',{fx:'shake',sfx:'deny'}],[ME,'으악!',{emo:'shock'}],[KWAK,'야, 괜찮아? 좀 쉬었다가 다시 하자.',{emo:'worry'}]],egg:[[null,'용암이 둥지 바로 앞까지 왔다. 도장 엄마가 뛰어 내려가서 겨우 알을 구해 온다.',{fx:'shake',sfx:'deny'}],[MOM,'뿌우우!',{emo:'stern'}],[KWAK,'큰일 날 뻔했다. 뭐부터 가져올지 다시 생각해 보자.']]},
  close:[[KWAK,'세 개! 다 됐다!',{emo:'smile'}],[MOM,'뿌우우우.'],[null,'도장 엄마가 알을 하나씩 코로 만져 본다. 그러더니 내 이마에도 코를 댄다.'],[ME,'어… 하하. 네, 저도 반가워요.',{emo:'smile'}],
   [null,'하늘에서 익룡 한 마리가 내려온다. 부리에 안테나를 물고 있다.',{bg:'crday.jpg',sfx:'draw'}],[PTE,'깍.'],[ME,'어, 우리 안테나다!',{emo:'shock'}],[KWAK,'얘가 항공우편이야. 네가 받은 소포, 얘 다리에 묶어서 보낸 거야.'],
   [ME,'얘가 22세기까지 왔다고요?',{emo:'shock'}],[KWAK,'하늘에 시간 구멍 같은 게 있나 봐. 가끔 이상한 거 물고 오더라고.'],[BAL,'여보세요? 들려요? 이거 되나?',{...R,sfx:'open'}],[ME,'들려요! 발명가님, 저예요!',{emo:'smile'}],
   [BAL,'와, 살아 있었네! 다행이다! 비행기는요? 비행기 괜찮아요?',R],[ME,'…저는 괜찮아요.',{emo:'down'}],[ROB,'그쪽 하늘을 확인해 봤습니다. 큰 운석이 오고 있습니다. 충돌까지 1,204년 남았습니다.',R],[ME,'아, 천 년이요. 그럼 뭐 한참 남았네요.'],
   [ROB,'다만 작은 조각들은 오늘 밤부터 떨어집니다.',R],[ME,'네? 오늘 밤이요?',{emo:'shock'}],[KWAK,'천이백 년이라…. 그럼 도장이는 괜찮겠네.'],[ME,'선배님, 오늘 밤에 문 열 거예요. 같이 가요.'],
   [KWAK,'나는 여기 있을게.',{emo:'down',cam:'in'}],[ME,'왜요?',{emo:'worry'}],[KWAK,'내가 가면 쟤네는 누가 봐. 이름 아는 사람도 나밖에 없는데.',{emo:'down'}]]},

 18:{name:'별이 떨어지는 밤',place:'시간의 문',bg:'crstar.jpg',who:[KWAK],
  about:'별 조각이 떨어지기 시작했다. 문을 고치고, 열릴 때까지 피해 다녀야 한다.',
  got:['곽 선배와 함께 돌아왔습니다.','배달증을 새로 발급했습니다.'],
  q:['문 고치기','문이 열릴 때까지'],
  open:[[null,'첫 번째 조각이 강에 떨어진다. 물기둥이 나무보다 높이 솟는다.',{fx:'shake',sfx:'bomb'}],[KWAK,'고리는 동굴에 있고, 태엽은 비행기에, 렌즈는 둥지에 뒀어.'],[ME,'왜 다 따로 두셨어요!',{emo:'shock'}],[KWAK,'한군데 두면 도장이가 먹어. 저번에 단추도 먹었어.',{emo:'down'}],
   [TRI,'뿌….',{emo:'down'}],[ROB,'떨어질 자리는 제가 미리 말씀드리겠습니다. 한자리에 오래 계시지 마십시오.',R],[ME,'선배님은요?',{emo:'worry'}],[KWAK,'나는 여기서 문 잡고 있을게. 여는 건 도와줄게.'],
   [KWAK,'빨리 뛰어!',{emo:'stern'}]],
  say:{put1:[[KWAK,'됐다, 하나 끼웠어!'],[KWAK,'야, 위에! 위에 봐!',{emo:'shock'}]],put2:[[KWAK,'하나 남았어!'],[BAL,'문에 불 들어왔어요! 여기서도 보여요!',R]],put3:[[null,'문이 웅 하고 울리면서 파란빛이 차오른다.',{sfx:'start'}],[BAL,'조금만 버텨요! 거리가 멀어서 천천히 열려요!',R],[ME,'조금이 얼만데요!',{emo:'shock'}],[BAL,'네 번만요! 네 번만 더 피해요!',R]]},
  fail:[[[null,'눈앞이 하얘진다. 도장이 옷자락을 물고 세게 잡아당긴다.',{fx:'flash',sfx:'bomb'}],[TRI,'뿌!',{emo:'shock'}],[ME,'하아, 고마워. 죽는 줄 알았네.',{emo:'worry'}],[KWAK,'땅 빨개지면 바로 비켜. 네가 서 있는 자리에 꼭 하나씩 떨어져.',{emo:'stern'}]],
   [[null,'사방에서 흙이 쏟아진다.',{fx:'shake',sfx:'bomb'}],[KWAK,'괜찮아? 일어나, 다시 가자!',{emo:'shock'}]]],
  close:[[null,'문이 활짝 열린다. 문 너머에서 물 끓는 소리가 들린다.',{sfx:'honor'}],[KWAK,'가. 배달증은 거기 두고.',{emo:'down'}],
   {ask:[['애들 이름은 제가 기억할게요.',[ME,'도장이, 도장이 엄마, 국장님, 항공우편. 그리고 민원 셋.'],[KWAK,'민원은 셋이 다 달라.',{emo:'down'}],[ME,'소리 지르는 애랑, 뒤로 오는 애랑, 다리 저는 애요.'],[KWAK,'…맞아. 어떻게 알았어.',{emo:'worry'}]],
    ['국장님, 뭐라고 좀 해 주세요!',[HAK,'곽 군. 나다.',R],[KWAK,'…국장님?',{emo:'shock'}],[HAK,'이제 그만하고 와라. 밥 먹자.',R],[KWAK,'…….',{emo:'down'}]]]},
   [null,'도장이 걸어와서 코로 곽 선배의 등을 민다. 한 번, 또 한 번.',{cam:'in'}],[KWAK,'왜, 너까지 왜 그래.',{emo:'worry'}],[TRI,'뿌.',{emo:'smile'}],[KWAK,'나 가면 너 또 아무거나 주워 먹을 거잖아.',{emo:'down'}],
   [null,'도장이 고개를 젓는다. 그러고는 앞발로 땅을 꾹 밟는다. 발자국이 또렷하게 남는다.',{sfx:'bid'}],[ME,'엄마도 있고, 이제 괜찮대요.'],[KWAK,'…그래. 잘 커라, 너.',{emo:'down'}],[KWAK,'가자. 근데 뛰지는 마. 나 다리가 좀 그거해서.'],
   [ME,'부러지셨잖아요. 저한테 기대세요.'],[null,'시간 우편국. 아침 아홉 시.',{bg:'era7_0',fx:'flash'}],[KWAK,'…다녀왔습니다.',{emo:'worry'}],[HAK,'왜 이렇게 늦었어.',{emo:'down'}],
   [KWAK,'죄송합니다.',{emo:'down'}],[HAK,'죄송은 무슨. 앉아, 앉아. 밥은 먹었어?',{cam:'in'}],[HEOM,'안녕하세요, 선배님! 거기 공룡 이름 다 붙이셨다면서요? 저도 좀 알려 주세요. 적어 놓게요.',{emo:'smile'}],[ME,'선배님, 여기 배달증에 서명 좀 해 주세요.'],
   [KWAK,'아, 이거 하면 이제 진짜 그만두는 거야?'],[ME,'아뇨, 재발급이요. 내일부터 나오셔야 돼요.',{emo:'smile'}],[KWAK,'…내일부터?',{emo:'shock'}],[null,'창턱에 참새 한 마리가 앉는다. 짹.'],
   [ROB,'새도 공룡 친척이라고 합니다.'],[KWAK,'그래? 이름 하나 지어 줘야겠네.',{emo:'smile'}]]},
 // 19~30장 시작
 19:{name:'불 꺼진 지하실',place:'우편국 지하 보관실',bg:'pzarch.jpg',who:[HAK],
  about:'빈 선반에서 지하실 열쇠가 나왔다. 그날부터 편지 글씨가 하나씩 지워진다.',
  got:['육십 년 만에 지하 보관실을 열었습니다.','보관실은 처음 국장이었던 모란이 만들었습니다.'],
  q:['안내실의 관 잇기','복도의 관 잇기','보관실 문 열기'],
  open:[[null,'시간 우편국, 저녁. 선반이 텅 비었다.',{bg:'era7_0'}],[ME,'와, 진짜 다 보냈네요. 선반이 이렇게 컸구나.',{emo:'smile'}],[KWAK,'그러게. 좀 이상하다. 맨날 꽉 차 있었는데.'],[null,'땡그랑. 빈 선반 위에서 낡은 열쇠가 하나 떨어진다.',{sfx:'deny'}],
   [ME,'어, 뭐 떨어졌는데요. 국장님, 이거 어디 열쇠예요?'],[HAK,'…….',{emo:'shock'}],[HAK,'아, 그거. 거기 있었네.',{emo:'down'}],
   {ask:[['어디 거예요? 아시는 거죠?',[HAK,'지하실.',{emo:'down'}],[ME,'저희 지하실도 있어요?',{emo:'shock'}],[HAK,'있어. 안 내려간 지 한 육십 년 됐지.']],
    ['국장님, 괜찮으세요? 안색이 안 좋으신데.',[HAK,'괜찮아. 오랜만에 봐서 그래.'],[HAK,'지하실 열쇠야. 한 육십 년 안 썼나.',{emo:'down'}]]]},
   [BAL,'저기요, 저기요! 이거 좀 보세요! 지금 글씨가 없어지고 있어요!',{emo:'shock'}],[ME,'네? 무슨 글씨요?'],[BAL,'내일 나갈 편지요! 정리하는데 하나씩 막 지워져요!',{emo:'worry'}],[null,'발명가가 편지를 펼친다. ‘보고 싶은’이라고 쓴 글씨가 눈앞에서 스르르 지워진다.',{cam:'in'}],
   [ME,'헐. 지금 지워졌어요.',{emo:'shock'}],[HEOM,'나도 봤어. ‘보고 싶은 할머니께’였는데. 적어 놔야겠다.',{emo:'worry'}],[ROB,'잉크가 아래로 내려가고 있습니다. 이 건물 지하입니다.'],[ME,'지하면… 방금 그 지하실이요?'],
   [HAK,'…같이 가자. 내가 길을 알아.',{emo:'down'}],[null,'계단 끝에 낡은 문이 있다. 문패에 ‘부치지 못한 편지 보관실’이라고 적혀 있다.',{bg:'pzarch.jpg'}],[BAL,'어, 이거 기송관이다! 옛날에 바람으로 편지 쏘던 거요. 저 실물은 처음 봐요.'],[BAL,'근데 관이 다 틀어져 있네. 우편함마다 불이 들어오게 이으면 열릴 것 같아요. 돌려 보세요!']],
  mid:[[[BAL,'오, 들어온다! 됐다, 됐다. 다음 거요!',{emo:'smile'}],[ME,'이거 돌리다가 터지는 건 아니죠?'],[BAL,'바람만 나와요. 아마도요.']],
   [[KWAK,'이거 나 신입 때는 됐었는데. 위층에 샌드위치 보내다가 혼났잖아.'],[HAK,'그거 너였어? 나한테 왔었는데.'],[KWAK,'어? 그럼 국장님이 드셨어요?',{emo:'shock'}],[HAK,'왔으니까 먹었지.']]],
  close:[[null,'우편함에 차례로 불이 들어온다. 문이 천천히 열린다.',{sfx:'honor'}],[ME,'우와….',{emo:'shock'}],[null,'천장까지 닿는 선반에 편지가 꽉 차 있다. 우표가 붙은 건 하나도 없다.',{cam:'in'}],[ME,'이게 다 못 보낸 편지예요?'],
   [HAK,'응. 써 놓고 안 부친 것들. 버리기는 좀 그렇잖아. 그래서 맡아 주기로 한 거야.'],[ME,'누가요? 국장님이요?'],[HAK,'아니, 나 말고. 처음 국장님이 계셨어. 모란이라고.',{emo:'down'}],[ME,'어떤 분이셨어요?'],
   [HAK,'…….',{emo:'down'}],[HAK,'어휴, 여기 먼지가 많네. 나 먼저 올라가 있을게.'],[null,'국장이 계단을 올라간다. 평소보다 걸음이 느리다.'],[ROB,'국장님 심박수가 평소보다 높습니다. 편찮으신 겁니까?'],
   [HEOM,'아니, 그런 건 아닌 것 같아. 지금은 그냥 두자.',{emo:'down'}],[null,'선반 맨 위에서 편지 한 장이 저절로 펼쳐진다. 글씨가 하나씩 사라진다.',{bg:'pzarch.jpg',sfx:'alert'}]]},

 20:{name:'백지 편지',place:'시간 우편국 창구',
  duel:{post:1,foes:['서 주임'],looks:[SEO],levels:['normal'],last:4,aim:'서 주임 이기기',goal:'4라운드가 끝났을 때 서 주임보다 점수가 높으면 이깁니다.',
   before:()=>[[SEO,'저기요, 편지는 됐고요. 저희 트럭에 있는 물건은 어떡해요? 송장이 다 지워졌는데.'],[ME,'저희가 같이 찾아드릴까요? 반씩 나눠서요.'],[SEO,'구역은요? 먼 데는 누가 가고요.'],[KANG,'주임님, 그거 하시죠. 지는 쪽이 먼 데 가는 거.'],
   [SEO,'아, 그럴까요? 네 라운드만 해요. 저 바빠요.'],[ME,'네, 좋아요.'],[BAL,'어, 근데 조심하세요. 지금도 글씨가 계속 지워지고 있어서, 라운드 끝날 때마다 시대 하나가 흐려져요. 거기 있는 깃발은 영향력이 1씩 깎일 거예요.',{emo:'worry'}]],
   barks:{my:'어, 거기 저희 구역인데.',his:'여긴 저희가 맡을게요. 제일 가까워서.',chg:'아, 노선 바뀌면 다시 외워야 되는데.',lost:'괜찮으세요? 길 잃은 거예요?',mid:[[KANG,'주임님, 이대로만 하시면 됩니다.'],'잠깐만요, 저 지금 지고 있어요?'],last:['마지막 라운드예요. 빨리 끝내고 가요.',[KANG,'주임님, 먼 데 가방 챙겨 놓겠습니다.']]},
   win:[[SEO,'아, 졌다. 네, 저희가 먼 데 갈게요.',{emo:'down'}],[KANG,'기름 넣어 놓겠습니다.'],[SEO,'가까운 데라고 대충 하지 마세요. 주소 꼭 두 번씩 보시고요.'],[ME,'네, 조심히 다녀오세요!',{emo:'smile'}]],
   lose:[[SEO,'그럼 먼 데는 그쪽이 가시는 거예요.',{emo:'smile'}],[ME,'잠깐만요, 한 판만 더 해요! 저 아까 카드 잘못 냈어요.',{emo:'worry'}],[SEO,'다들 그렇게 말하던데. 알았어요, 딱 한 판만이에요.']]},bg:'era7_0',who:[TAN],
  about:'편지가 전부 백지가 됐다. 봉투에 묻은 것과 사람들 말을 맞춰서 누구 편지인지 찾아야 한다.',
  got:['편지 열두 통의 주인을 모두 찾았습니다.','없어진 말은 ‘미안’,‘기다려’,‘밥은’,‘금방’,‘보고 싶은’입니다.'],
  q:['동네로 온 편지','먼 데서 온 편지','한 명은 틀렸다'],
  open:[[null,'다음 날 아침. 우편국 앞에 줄이 길게 늘어섰다.',{bg:'era7_0'}],[OH,'저기요, 편지가 백지로 왔는데요. 이거 제가 뭘 잘못한 겁니까?',{emo:'worry'}],[KIM,'저도 백지예요. 누가 보낸 건지도 모르겠어요.'],[SEO,'저희는 송장까지 다 지워졌어요. 지금 트럭에 물건이 삼백 개인데 어디로 갈지를 몰라요.',{emo:'stern'}],
   [TAN,'잠깐, 다들 봉투 만지지 말고 그대로 두세요. 증거니까.'],[BAL,'어… 저 벌써 다 만졌는데요.'],[TAN,'…그럼 됐어.',{emo:'down'}],
   {ask:[['봉투에 뭐 묻은 게 많던데요?',[TAN,'어디. 소금기, 빵가루, 기름때…. 어, 그러네.'],[ME,'이걸로 누구 건지 알 수 있지 않을까요?']],
    ['받는 분들한테 직접 물어볼까요?',[TAN,'물어는 봐야지. 근데 다들 기억이 정확하진 않을걸.'],[ME,'그럼 봉투랑 같이 맞춰 보면 되겠네요.']]]},
   [HEOM,'내 거는 알 것 같은데. 우리 언니는 맨날 뭐 먹으면서 편지 쓰거든.'],[TAN,'좋아. 한 명씩 얘기해 보세요. 봉투랑 맞춰 볼 테니까.']],
  mid:[[[HEOM,'어, 이거 맞아! 바다 냄새 나. 언니 바다 갔나 보다.',{emo:'smile'}],[SEO,'기름때 묻은 거 저 맞아요. 트럭에서 읽던 거네.'],[TAN,'다음. 이번에는 좀 먼 데서 온 거야.']],
   [[LARK,'이거네. 얇아. 렌은 길게 안 써.'],[DIV,'야, 내 거는 엄청 두꺼운데? 뭐지? …아, 고지서네.',{emo:'smile'}],[TAN,'마지막 거는 좀 헷갈려. 넷 중에 한 명이 잘못 기억하고 있어.',{emo:'stern'}],[ME,'거짓말하는 거예요?'],
   [TAN,'아니, 그냥 착각한 거지. 그런 경우 많아.']]],
  close:[[null,'오후가 되니 편지도 물건도 다 주인을 찾아갔다.',{sfx:'award'}],[PARK,'어? 제 말이 맞았네요? 저 졸면서 봐서 자신 없었는데.',{emo:'smile'}],[KANG,'곽 선배님, 빵가루는 제 거였습니다.'],[KWAK,'아, 그래? 미안. 그거 묻은 거 본 것 같았는데.',{emo:'down'}],
   [ME,'근데 글씨는 다 어디로 간 걸까요? 봉투는 찾았는데.'],[TAN,'없어진 말들을 내가 좀 적어 봤거든. 들어 봐.'],[TAN,'‘미안’, ‘기다려’, ‘밥은’, ‘금방’, ‘보고 싶은’.'],[HEOM,'뭐야, 꼭 누가 편지 쓰는 것 같잖아.',{emo:'worry'}],
   [ME,'이걸 가져다가요? 누가 왜….'],[TAN,'그건 모르지. 어제 그 지하실, 다시 내려가 봐야겠다.'],[HAK,'…….',{emo:'down'}],[HAK,'(밥은…. 설마.)',{think:1}]]},

 21:{name:'등대 렌즈',place:'보관실 안쪽 복도',bg:'pzarch.jpg',who:[REN],
  about:'지하실 안쪽 복도는 손전등을 비춰도 깜깜하다. 라크와 렌이 등대 렌즈를 들고 왔다.',
  got:['복도 끝에서 ‘0시의 방’을 찾았습니다.','모란은 육십 년 전에 안에서 문을 잠갔습니다.'],
  q:['첫 번째 복도 밝히기','두 번째 복도 밝히기','마지막 복도 밝히기'],
  open:[[null,'지하 보관실. 제일 안쪽 복도는 불을 비춰도 깜깜하다.',{bg:'pzarch.jpg'}],[ME,'손전등이 고장 난 건 아닌데…. 바로 앞도 안 보여요.',{emo:'worry'}],[LARK,'작은 불로는 안 돼. 이런 건.'],[ME,'어? 라크 씨! 언제 오셨어요?'],
   [LARK,'편지가 왔는데 백지더라고. 이상해서 와 봤어.'],[REN,'그거 제가 보낸 거예요. ‘아빠 심심해’라고 썼는데 다 지워졌대요.'],[LARK,'봐도 알아. 맨날 그 얘긴데, 뭐.'],[REN,'그래서 등대 렌즈 가져왔어요. 엄청 무거워요, 이거.'],
   {ask:[['그거 떼어 와도 돼요?',[LARK,'남는 거야. 집에 있는 건 안 뗐어.'],[REN,'그거 떼면 큰일 나요. 불 꺼지잖아요.',{emo:'stern'}]],
    ['렌, 여기 안 무서워?',[REN,'네. 저 어두운 거 잘해요. 섬에서도 맨날 밤이었는데요.'],[LARK,'…….',{emo:'down'}],[REN,'아빠 또 그 얼굴 한다. 나 진짜 괜찮다니까.']]]},
   [BAL,'거울 있으니까 빛을 이렇게 꺾어서 보내면 될 것 같은데요. 한번 돌려 봐요!']],
  mid:[[[null,'빛이 닿은 벽에 글씨가 보인다. ‘금방 다녀올게.’'],[REN,'어, 글씨다! 빛 비추니까 보여요!']],
   [[null,'또 한 줄이 보인다. ‘차 끓여 놓고 기다려.’'],[ME,'차요? …어, 잠깐만요.',{emo:'worry'}],[LARK,'왜.'],[ME,'국장님이요. 매일 차 끓이시잖아요.'],
   [LARK,'…그 양반한테 물어봐야겠네.']]],
  close:[[null,'빛이 복도 끝까지 닿는다. 깜깜하던 자리에 문이 하나 보인다.',{sfx:'honor',fx:'flash'}],[REN,'시계가 그려져 있어요. 근데 바늘이 하나밖에 없어요.'],[BAL,'아, 겹친 거예요. 두 개 다 12에 있어서. 0시네.'],[null,'벽에 있던 글자들이 하나씩 떨어져서 문틈으로 빨려 들어간다.',{cam:'in'}],
   [ME,'글씨가 다 저기로 들어가요!',{emo:'shock'}],[HAK,'…거기까지 갔어?',R],[ME,'국장님, 이 안에 누구 있는 거죠?'],[HAK,'0시의 방이라고 해. 못 보낸 말이 너무 많이 쌓이면 거기로 모이는데, 육십 년 전에 한 번 큰일 날 뻔했거든.',{...R,emo:'down'}],
   [HAK,'그때 모란 국장님이 들어가셨어. 누가 안에서 문을 잠가야 된다고.',{...R,emo:'down'}],[LARK,'안에서 잠그면 어떻게 나와.'],[HAK,'…금방 온다고 하셨어.',R],[ME,'…….',{emo:'down'}],
   [REN,'우리 아빠도 맨날 그 말 했는데.']]},

 22:{name:'육십 년 전의 창구',place:'지금과 육십 년 전의 우편국',bg:'pzoffice.jpg',who:[KID],
  about:'방 열쇠가 어디 있는지는 육십 년 전에 여기 있던 꼬마가 안다. 꼬마의 장난감 기차를 고쳐 줘야 한다.',
  got:['0시의 방 열쇠를 받았습니다.','그 꼬마가 지금의 국장입니다.','창밖에 큰 나무가 생겼습니다.'],
  q:['창밖에 나무 키우기','잃어버린 태엽 찾기','아이에게 열쇠 받기','0시의 방 열기'],
  open:[[null,'0시의 방에는 자물쇠가 따로 달려 있다. 아까 그 열쇠는 맞지 않는다.',{bg:'pzoffice.jpg'}],[HAK,'그거 아니야. 방 열쇠는 따로 있어. 근데 어디다 뒀는지 기억이 안 나.'],[ME,'아는 사람 없을까요?'],[HAK,'육십 년 전에 창구에 앉아 있던 애. 걔는 알 거야.',{emo:'down'}],
   [ME,'애요? 누군데요?'],[HAK,'가 보면 알아. 말을 잘 안 하는 애니까 좀 천천히 물어봐.'],[BAL,'마침 잘됐다! 이거 누르면요, 이 건물만 육십 년 전으로 가요. 한 번 더 누르면 돌아오고요. 아직 이름은 못 지었어요.'],
   {ask:[['옛날 물건 가져와도 돼요?',[BAL,'네, 근데 한 번에 하나만요. 두 개는 안 해 봤어요. 무서워서.']],
    ['옛날에서 뭘 바꾸면 여기도 바뀌어요?',[BAL,'네. 거기서 나무 심으면 여기선 벌써 다 커 있고, 그런 거죠.']]]},
   [HEOM,'아, 그리고 다락에 뭐가 있는 것 같던데, 사다리가 썩어서 못 올라가. 창밖에 나무라도 있으면 타고 갈 텐데.'],[ME,'나무요? …잠깐만요, 그거 될 것 같은데.']],
  say:{seed:[[null,'국장실 화분 옆에 씨앗 봉투가 있다. 겉에 ‘나중에 심을 것’이라고 적혀 있다.'],[ME,'이거면 되겠다. 국장님, 이것 좀 쓸게요!']],
   past:[[null,'벽지가 새것으로 바뀐다. 페인트 냄새가 난다.',{sfx:'open',fx:'flash'}],[KID,'…….'],[ME,'어, 안녕? 나 배달원인데. 너 여기서 뭐 해?',{emo:'smile'}],[KID,'쉿.'],
   [ME,'응?',{emo:'shock'}],[KID,'편지 자. 떠들면 깨.'],[ME,'(…쉿?)',{think:1}],[KID,'열쇠 찾으러 왔지? 내 기차 고쳐 주면 줄게. 태엽이 없어졌어.',{emo:'down'}]],
   plant:[[ME,'됐다. 물도 줘야겠지? 우물이 있었는데.']],
   tree:[[null,'물을 주자 작은 싹이 올라온다.',{sfx:'open'}],[ME,'오, 나온다. 이제 저쪽에 가 보면 다 커 있겠네.',{emo:'smile'}]],
   spring:[[null,'다락 구석에 뭔가 있다. 먼지를 닦아 보니 장난감 기차의 태엽이다.'],[ME,'찾았다. 이게 여기까지 올라와 있었네.',{emo:'smile'}]],
   key:[[null,'태엽을 끼우고 감자 기차가 창구 위를 달린다.'],[KID,'…간다! 어, 진짜 간다!',{emo:'smile'}],[ME,'잘 가네. 너 이름이 뭐야?',{emo:'smile'}],[KID,'없어. 나 올 때 꼬리표가 붙어 있었는데 ‘취급 주의’라고만 적혀 있었대.'],
   [KID,'국장님이 여기서 나 받았어. 받는 사람 안 적힌 건 우편국 거래.'],[ME,'…그랬구나.',{emo:'down'}],[KID,'여기, 열쇠. 국장님 금방 온다고 했어. 나 차 끓이는 것도 배웠어. 오면 주려고.'],[ME,'언제 온다고 하셨는데?',{emo:'worry'}],
   [KID,'몰라. 식으면 또 끓이면 돼.']],
   locked:[[ME,'잠겼네. 열쇠부터 받아 와야겠다.']],
   noflip:[[BAL,'아, 잠깐만요! 지금 거기서 누르면 벽에 끼어요! 다른 데로 가서 누르세요!',R]]},
  close:[[null,'다시 지금의 우편국. 창밖에 커다란 나무가 서 있다.',{bg:'pzoffice.jpg'}],[HAK,'어? 저 나무… 저기 있었나?',{emo:'shock'}],[ME,'제가 심었어요. 육십 년 전에.'],[HAK,'아…. 맞다. 어느 날 싹이 하나 났어. 내가 물 줬는데.',{emo:'down'}],
   {ask:[['그 꼬마, 국장님이죠?',[HAK,'…티 나?',{emo:'down'}],[ME,'‘쉿’ 하던데요.'],[HAK,'그랬어? 내가 어릴 때도 그랬나.',{emo:'smile'}]],
    ['기차 고쳐 줬어요. 잘 가던데요.',[HAK,'…그게 너였어?',{emo:'shock'}],[HAK,'고맙다는 말도 못 했는데. 그때 진짜 좋았거든, 나.',{emo:'down'}]]]},
   [HAK,'나 여기 맡겨진 애야. 누가 창구에 두고 갔대. 국장님이 그냥 키우셨어. 글씨도, 매듭 묶는 것도 다 그분한테 배웠고.'],[ME,'왜 말씀 안 하셨어요?',{emo:'worry'}],[HAK,'말하면 진짜 안 오실 것 같아서. 좀 그렇잖아.',{emo:'down'}],[ME,'열쇠 받아 왔어요. 같이 가요, 국장님.']]},

 23:{name:'자장가 자물쇠',place:'0시의 방 앞',
  duel:{foes:['국장'],looks:[HAK],levels:['normal'],last:4,aim:'국장 이기기',goal:'4라운드가 끝났을 때 국장보다 점수가 높으면 이깁니다.',
   before:()=>[[null,'0시의 방 앞. 열쇠 구멍 위에 시간선 판이 새겨져 있다. 말이 양쪽에 하나씩 놓여 있다.',{bg:'pzarch.jpg'}],[ME,'어, 이거 저희가 하는 그거잖아요.'],[HAK,'맞아. 국장님이 만드신 자물쇠야. 둘이서 한 판을 끝까지 둬야 열쇠가 돌아가.'],[ME,'둘이서요?'],
   [HAK,'맨날 나랑 두셨거든. 내가 열 살인데 한 번을 안 봐주셨어.',{emo:'down'}],[HAK,'저쪽 자리에는 내가 앉을게. 국장님이 두시던 대로 해 볼 테니까, 네가 이겨 봐.'],[ME,'네. 저도 안 봐드려요.'],[HAK,'그래. 아, 라운드 끝나면 지고 있는 사람한테 차 한 잔씩 주는 거다. 그것도 국장님 규칙이야.',{emo:'smile'}]],
   barks:{my:'오, 거기를 먹네. 국장님도 거기 좋아하셨어.',his:'여긴 국장님이 꼭 잡으시던 데야.',chg:'그걸 바꿨어? 나는 무서워서 못 바꿨는데.',lost:'어디 갔어. 천천히 돌아와, 기다릴게.',mid:['너 지금 급하다. 천천히 해.','어, 나 밀리네.'],last:['마지막이다. 차 마저 마시고.','아이고, 이거 지겠는데.']},
   win:[[HAK,'허, 졌네. 너 잘 둔다.'],[null,'판에서 딸깍 소리가 난다.',{sfx:'open'}],[ME,'국장님도 이기신 적 있어요? 모란 국장님한테요.'],[HAK,'딱 한 번. 근데 지금 생각해 보니까 그거 봐주신 거 같아.']],
   lose:[[HAK,'국장님이 꼭 여기서 이렇게 두셨어. 나도 맨날 여기서 졌고.'],[ME,'한 판 더 해요. 이제 좀 알 것 같아요.'],[HAK,'그래, 다시 놓자.']]},bg:'pzarch.jpg',who:[DIV],
  about:'자물쇠 안에 오르골이 들어 있다. 들리는 노래를 똑같이 쳐야 열린다.',
  got:['0시의 방이 열렸습니다.','모란은 누구에게 편지를 쓰는지 잊어버렸습니다.'],
  q:['첫 소절','둘째 소절','거꾸로 치는 소절'],
  open:[[null,'열쇠는 돌아가는데 문이 안 열린다. 안에서 작은 소리가 난다.',{bg:'pzarch.jpg',sfx:'open'}],[BAL,'어, 이거 안에 오르골이 들어 있어요. 노래를 똑같이 쳐야 열리는 거네. 와, 이거 누가 만들었지?'],[HAK,'국장님이. 비밀번호를 하도 까먹으셔서. 노래는 안 까먹으신다고.',{emo:'down'}],[DIV,'노래? 그럼 내가 할게. 나 노래 좀 하거든.'],
   [ROB,'지난번에 부르셨을 때 민원이 들어왔습니다.'],[DIV,'…누가 넣었어, 그거.',{emo:'down'}],
   {ask:[['국장님은 이 노래 아세요?',[HAK,'알지. 잠 안 올 때 맨날 불러 주셨는데.',{emo:'down'}],[ME,'그럼 국장님이 치시는 게 낫지 않아요?'],[HAK,'나는 손이 떨려서 안 돼. 네가 좀 해 줘.']],
    ['저 음치인데 괜찮을까요?',[HAK,'종만 치면 되는 건데, 뭐. 순서만 맞으면 돼.']]]},
   [KWAK,'들은 대로만 쳐. 안 되면 다시 들려 달라고 하고.']],
  mid:[[[HAK,'맞아, 이거야. 여기까지 부르시고 꼭 하품하셨는데.',{emo:'down'}]],
   [[BAL,'어? 마지막은 거꾸로 쳐야 되나 본데요? 안에서 들으면 반대로 들리나 봐요.',{emo:'worry'}],[ME,'안에 계신 분한테 맞추라는 거네요. 알겠어요.']]],
  close:[[null,'마지막 종소리가 퍼진다. 문 안쪽에서 누가 그 노래를 이어서 흥얼거린다.',{sfx:'honor'}],[HAK,'…….',{emo:'shock'}],[MORAN,'어? 누구 있어요? 그 노래 어떻게 알아요?',{...R,as:WHO}],[HAK,'국장님!',{emo:'worry'}],
   [MORAN,'잠깐만요, 미안한데 조금만 기다려 줄래요? 편지 하나만 마저 쓰고요.',{...R,as:WHO}],[MORAN,'근데 이상하네. 누구한테 쓰는 건지 생각이 안 나.',{...R,as:WHO}],[HAK,'…….',{emo:'down'}],[ME,'국장님, 들어가세요. 문 열렸어요.',{emo:'worry'}],
   [HAK,'안 돼. 국장님이 아는 나는 열 살이야. 이렇게 늙어서 들어가면 못 알아보셔.',{emo:'down'}],[HEOM,'그럼 말씀드리면 되죠. 저예요, 하고.',{emo:'stern'}],[HAK,'…….',{emo:'down'}],[ME,'그럼 제가 먼저 가 볼게요. 국장님은 차 끓여서 오세요. 천천히요.']]},

 24:{name:'0시의 방',place:'멈춘 자정',bg:'pzzero.jpg',who:[MORAN],
  about:'발판을 밟고 있어야 문이 열리는데 혼자다. 되감기로 아까의 나를 불러야 한다.',
  got:['모란이 돌아왔습니다.','편지 글씨도 모두 돌아왔습니다.'],
  q:['책상까지 가기'],
  open:[[null,'0시의 방. 시곗바늘이 멈춰 있다. 글자들이 눈처럼 천천히 떠다닌다.',{bg:'pzzero.jpg'}],[BAL,'들려요? 거기 시간이 고여 있어요. 되감기 누르면요, 아까 움직인 게 그대로 한 번 더 나와요. 똑같이 걸어 다니는 거요.',R],[ME,'제가 한 명 더 생기는 거예요?'],[BAL,'네, 두 명까지요. 그 이상은 안 해 봤어요.',R],
   [MORAN,'어머, 손님이네. 거기 문은 발판 밟고 있어야 열려. 원래 둘이서 하는 건데.'],
   {ask:[['누구랑 하셨어요?',[MORAN,'그게… 키가 요만했던 것 같은데. 왜 생각이 안 나지.',{emo:'down'}]],
    ['지금 몇 시인지 아세요?',[MORAN,'0시잖아. 나 들어온 지 한 시간도 안 됐는데?'],[ME,'…….',{emo:'down'}]]]},
   [MORAN,'나 저기 책상에 있을게. 천천히 와.']],
  say:{rewind:[[null,'아까의 내가 처음 자리에서 다시 걷기 시작한다.'],[ME,'우와, 나 뒤에서 보면 저렇구나.',{emo:'shock'}],[BAL,'저 사람이 발판 밟고 있을 때 문으로 가면 돼요!',R]],
   limit:[[BAL,'열 걸음 다 썼어요! 되감거나 처음부터 다시 하세요!',{...R,emo:'worry'}]],
   full:[[BAL,'두 명 다 썼어요! 안 되면 ‘처음부터’를 누르세요!',R]]},
  close:[[null,'책상 위에 편지가 한 장 있다. 여기저기서 가져온 글씨라 크기도 모양도 다 다르다.',{sfx:'honor'}],[MORAN,'이름만 쓰면 되거든. 근데 그 이름이 생각이 안 나. 다른 말도 자꾸 까먹어서 밖에 있는 걸 좀 가져다 썼어. 미안해, 다 돌려줄게.',{emo:'down'}],[ME,'이 편지 제가 갖다드릴게요. 저 그분 알아요.'],[MORAN,'안다고? 어디 사는데?',{emo:'shock'}],
   [ME,'위층이요. 바로 위.',{emo:'smile'}],[null,'문가에서 찻잔 부딪치는 소리가 난다.',{sfx:'open'}],[HAK,'…차 가져왔습니다.',{emo:'worry'}],[MORAN,'아, 고마워요. 근데 누구….'],
   [HAK,'좀 늦었죠. 자꾸 식어서 다시 끓이느라요.',{emo:'down'}],[MORAN,'…….'],[null,'모란이 국장의 소매를 본다. 끈이 매듭 세 개로 묶여 있다.',{cam:'in'}],[MORAN,'그거… 내가 가르쳐 준 건데.',{emo:'worry'}],
   [HAK,'네.',{emo:'down'}],[MORAN,'너야?',{emo:'shock'}],[HAK,'네, 저예요.',{emo:'down'}],[MORAN,'아니, 왜 이렇게…. 나 금방 온 건데. 진짜 금방 온 건데.',{emo:'worry'}],
   [HAK,'알아요. 괜찮아요.'],[MORAN,'밥은? 밥은 먹고 다녔어?',{emo:'worry'}],[HAK,'네. 잘 먹었어요. 매일 먹었어요.',{emo:'worry'}],[null,'문밖에서 누가 코를 훌쩍인다. 여러 명이다.'],
   [DIV,'아니, 나는 안 울었어. 감기야, 감기.',R],[MORAN,'밖에 누구야? 시끄럽네.',{emo:'smile'}],[HAK,'저희 직원들이요. 쉿, 할까요?'],[MORAN,'아니야, 뭐 어때. 들어오라 그래.',{emo:'smile',cam:'in'}],
   [null,'시간 우편국. 아침 아홉 시.',{bg:'era7_0',fx:'flash'}],[BAL,'돌아왔다! 글씨 다 돌아왔어요!',{emo:'smile'}],[KIM,'아… 이거 독촉장이었네요.',{emo:'down'}],[MORAN,'배달원, 고마워. 네가 안 왔으면 나 아직도 저기 앉아 있었을 거야.'],
   [ME,'아니에요. 편지는요? 그냥 바로 드릴까요?',{emo:'smile'}],[MORAN,'아니, 부칠래. 우표 한 장만 줘 봐.'],[null,'모란이 우표를 붙여서 창구에 낸다. 옆자리에 앉은 국장이 받는다.']]},

 25:{name:'어제 같은 오늘',place:'되풀이되는 하루',bg:'pzdawn.jpg',who:[HEOM],
  about:'며칠째 똑같은 하루가 계속된다. 은행에 들어가려면 하루 안에 네 사람을 도와야 한다.',
  got:['시간은행에 들어갔습니다.','12장에서 쓴 ‘내일 하루치’는 대출이었습니다.'],
  q:['하루 안에 네 사람 돕기','오후 5시에 은행 앞에 서기'],
  open:[[null,'시간 우편국. 아침 아홉 시.',{bg:'era7_0'}],[HAK,'오늘 날씨 좋네. 차 마실래?'],[ME,'네, 좋아요. 오늘은 배달도 별로 없네요. 네 건.',{emo:'smile'}],[HEOM,'야, 잠깐만. 나 이상한 거 하나만 물어볼게.',{emo:'worry',cam:'in'}],
   [HEOM,'국장님 방금 하신 말 있잖아. 어제도 똑같이 하셨거든. 그저께도.',{emo:'worry'}],[ME,'날씨 좋으면 그러실 수도 있죠, 뭐.'],[HEOM,'아니야. 봐 봐. 이제 빵 트럭 지나가고, 라디오에서 아나운서가 재채기해.',{emo:'stern'}],[null,'빵 트럭이 지나간다. 라디오에서 재채기 소리가 난다.',{sfx:'alert'}],
   [ME,'…어? 어떻게 아셨어요?',{emo:'shock'}],[HEOM,'그러니까! 나도 모르겠어. 며칠째 계속 똑같은 날이야. 근데 나만 기억해. 나 원래 맨날 까먹는 사람인데.',{emo:'down'}],
   {ask:[['저는 믿어요. 수첩에 적어 둘까요?',[HEOM,'진짜? 안 이상해?',{emo:'shock'}],[ME,'기둥 때도 맞았잖아요. 적어 놓으면 내일도… 아니, 다음 오늘도 볼 수 있을지 모르니까.'],[HEOM,'야, 너밖에 없다.',{emo:'smile'}]],
    ['그럼 오늘 저녁에 뭐 드시는지도 아세요?',[HEOM,'만두. 다섯 시에 은행 앞에서 사 먹었어.'],[ME,'은행이요? 이 동네에 은행이 있었어요?'],[HEOM,'어? …그러네. 원래 없었는데?',{emo:'shock'}]]]},
   [HEOM,'아, 그 은행이 이상해. 오후 다섯 시에만 문을 열어. 근데 내가 들어가려니까 ‘남는 시간이 있는 분만 들어오실 수 있습니다’ 이러는 거야.'],[ME,'남는 시간이요? 그건 어떻게 만들어요?'],[HEOM,'글쎄. 어제 넘어진 할머니 도와드렸더니 문이 조금 열리더라고. 그러다 말았는데.'],[ME,'그럼 사람들을 좀 도와주면 되는 거 아니에요?'],
   [HEOM,'그런가? 오늘 곤란한 사람이 네 명 있거든. 정확히 어디였는지는 가물가물한데, 놓치면 다음에 또 하면 돼.',{emo:'smile'}]],
  say:{e0:[[null,'오전 열 시, 시장. 비탈길에서 사과 수레가 굴러 내려온다.'],[KIM,'어, 어! 저기요! 피하세요! 아니, 잡아 주세요!',{emo:'shock'}],[ME,'잡았어요!',{emo:'stern'}],[KIM,'와, 감사합니다…. 저 연차 처음 쓴 날인데 사과에 깔릴 뻔했네요.',{emo:'smile'}],
   [null,'손바닥에 따뜻한 동전이 하나 생긴다. 1분이다.',{sfx:'coins'}]],
   e1:[[null,'낮 열두 시, 시계탑. 발명가가 분침에 매달려 있다.'],[BAL,'여기요! 여기 위에요! 사다리가 넘어갔어요! 제가 찬 것 같아요!',{emo:'shock'}],[ME,'잠깐만요, 사다리 세울게요! 손 놓지 마세요!'],[BAL,'아, 살았다. 팔 빠지는 줄 알았어요. 고마워요!',{emo:'smile'}],
   [null,'또 1분이 생겼다.',{sfx:'coins'}]],
   e2:[[null,'오후 한 시, 다리. 트럭이 다리 한가운데에 서 있다.'],[KANG,'바퀴가 빠졌습니다. 제가 들고 있을 테니까 좀 끼워 주시겠습니까.',{emo:'worry'}],[ME,'트럭을 든다고요?',{emo:'shock'}],[KANG,'오래는 못 듭니다. 지금 해 주십시오.'],
   [SEO,'됐다! 감사해요. 이러면 안 늦겠다. 이거 받으세요, 진짜로.',{emo:'smile'}],[null,'1분이 하나 더 생겼다.',{sfx:'coins'}]],
   e3:[[null,'오후 세 시, 공원. 렌이 나무 위를 보고 있다.'],[REN,'연이 걸렸어요. 저 우는 거 아니에요. 눈에 뭐 들어갔어요.'],[ME,'그래, 알았어. 저거 내려 주면 되지? 잠깐만.'],[REN,'…감사합니다. 근데 아빠한테는 말하지 마세요.'],
   [null,'손에 1분이 쥐어진다.',{sfx:'coins'}]]},
  newday:[[null,'시계가 한 바퀴 돈다. 시간 우편국, 아침 아홉 시.',{bg:'era7_0',fx:'flash',sfx:'alert'}],[HAK,'오늘 날씨 좋네. 차 마실래?'],[HEOM,'봐, 또 이러지? 그래도 수첩은 그대로다. 다시 가 보자.',{emo:'down'}]],
  close:[[null,'오후 다섯 시. 은행 문이 열린다.',{bg:'pzbank.jpg',sfx:'honor'}],[IJA,'어서 오세요, 고객님. 남는 시간 4분 확인되셨습니다. 저는 이자라고 합니다.',{emo:'smile'}],[ME,'이자요? 저 대출 같은 거 안 받았는데요.',{emo:'worry'}],[IJA,'아, 제 이름이요. 이 씨예요. 이자.'],
   [ME,'아… 죄송해요.'],[IJA,'괜찮습니다, 다들 그러세요. 그런데 고객님, 대출은 있으세요.'],[ME,'네? 제가요?',{emo:'shock'}],[IJA,'작년에 ‘내일’ 하루치 쓰셨죠? 마지막 자정 때요. 그게 저희 은행에서 나간 거라서요.'],
   [ROB,'저희 집에 저장돼 있던 것 말입니까? 그게 대출이었습니까?',{...R,emo:'shock'}],[IJA,'네. 상환이 안 되면 다음 날로 못 넘어가세요. 그래서 지금 계속 오늘이신 거고요.'],[HEOM,'아니, 그걸 왜 얘가 갚아요? 그걸로 다 같이 산 건데!',{emo:'stern'}],[IJA,'죄송합니다. 저도 규정대로 안내해 드리는 거라서요.',{emo:'down'}]]},

 26:{name:'가짜 시간',place:'시간은행 창구',bg:'pzbank.jpg',who:[IJA],
  about:'장부를 보려면 이자 씨 일을 먼저 끝내야 한다. 저울로 가짜 동전을 찾는 일이다.',
  got:['가짜 동전을 모두 찾았습니다.','시간은행에는 직원이 이자 한 사람밖에 없습니다.'],
  q:['동전 세 개, 저울 한 번','동전 아홉 개, 저울 두 번','무거운지 가벼운지 모르는 가짜'],
  open:[[null,'시간은행. 창구가 열두 개인데 직원은 한 명뿐이다.',{bg:'pzbank.jpg'}],[IJA,'원금은 하루시고요. 이자가 붙어서 지금 삼백육십오 일이세요.'],[ME,'네? 하루가 어떻게 일 년이 돼요?',{emo:'shock'}],[IJA,'하루에 하루씩 붙으세요. 계약서에 적혀 있습니다.'],
   [SEO,'저기요, 그 계약서 좀 봅시다. 내역도 안 보여 주고 돈부터 내라는 게 어딨어요?',{emo:'stern'}],[IJA,'장부는 금고에 있어서요. 제가 같이 가야 볼 수 있는데 지금은 자리를 못 비워요.'],
   {ask:[['왜요? 바쁘세요?',[IJA,'네, 이거 오늘까지라서요. 그 오늘이 안 끝나긴 하는데요.',{emo:'down'}]],
    ['저희가 좀 도와드릴까요?',[IJA,'네? 고객님이요?',{emo:'shock'}],[ME,'얼른 끝내고 같이 가시면 되잖아요.']]]},
   [null,'책상 위에 동전이 쌓여 있다. 1분짜리, 한 시간짜리. 전부 시간으로 만든 동전이다.'],[IJA,'여기 가짜가 섞여 있거든요. 남한테 뺏은 시간으로 만든 거요. 똑같이 생겼는데 좀 더 무거워요.'],[ME,'저울로 달아 보면 되지 않아요?'],[IJA,'한 번 쓸 때마다 1분씩 들어요. 그래서 많이는 못 써요.'],
   [ME,'알겠어요. 제가 해 볼게요. 대신 끝나면 장부 보여 주세요.']],
  mid:[[[IJA,'어, 한 번에 찾으셨네요? 저 여태 하나씩 달고 있었어요.',{emo:'shock'}],[SEO,'에이, 그럼 하루 종일 걸리죠.']],
   [[IJA,'마지막 거는 좀 어려워요. 가짜가 무거운지 가벼운지 모르거든요.',{emo:'worry'}],[ME,'가벼운 것도 있어요?'],[IJA,'네. 억지로 내준 시간은 가볍더라고요. 왜 그런지는 모르겠어요.']]],
  close:[[null,'가짜 동전이 부서진다. 안에서 작은 이름표가 나온다. ‘타임브릿지’.',{sfx:'award'}],[SEO,'어, 이거… 저희 회사 건데요. 예전 회장님 때 거네.',{emo:'worry'}],[ART,'아, 그거요. 제가 판 거 맞습니다. 거기가 제일 큰 거래처였어요.',R],[ME,'웰스 씨? 듣고 계셨어요?',{emo:'shock'}],
   [ART,'요즘 할 일이 없어서요. 화분에 물 주고 있습니다. 그 은행장 조심하세요. 저보다 계산이 빨라요.',R],[IJA,'그럼 약속드린 대로 금고로 안내해 드릴게요.'],[ME,'근데 이자 씨, 직원이 한 분밖에 없어요?'],[IJA,'원래는 많았어요. 다들 빚 갚고 나가셔서요. 저만 남았네요.',{emo:'down'}]]},

 27:{name:'맞물린 금고',place:'시간은행 금고',
  duel:{foes:['이자'],looks:[IJA],levels:['normal'],last:4,aim:'이자 이기기',goal:'4라운드가 끝났을 때 이자보다 점수가 높으면 이깁니다.',
   before:()=>[[null,'금고로 가는 복도. 이자가 작은 탁자 앞에 멈춰 선다.',{bg:'pzbank.jpg'}],[IJA,'저, 금고 열기 전에 심사가 하나 있어요. 규정이라서요.'],[ME,'심사요?'],[IJA,'네. 담당 직원이랑 시간선 한 판 두시는 거예요. 고객님이 시간 관리를 잘하시는지 보는 거거든요.'],
   [SEO,'무슨 은행이 그런 걸 해요?'],[IJA,'저도 입사할 때 했어요. 졌는데 그냥 붙었어요. 사람이 없었나 봐요.'],[IJA,'네 라운드고요, 라운드 끝날 때 토큰이 다섯 개 넘게 있으시면 넘는 만큼은 은행이 보관합니다. 저도 똑같고요.'],[ME,'보관하면 나중에 돌려주시는 거죠?'],
   [IJA,'…아니요.',{emo:'down'}],[ME,'아, 네. 그럼 남기지 말고 써야겠네요.']],
   barks:{my:'네, 확인했습니다. 고객님 지역이세요.',his:'어, 저 이겼… 아니에요, 계속하세요.',chg:'그건 심사 기준에 없는데요. 음… 괜찮은 것 같아요.',lost:'고객님? 고객님, 들리세요?',mid:['지금은 조금 부족하세요.','지금까지는 아주 좋으세요.'],last:['마지막 라운드입니다.','이대로면 통과하실 것 같아요.']},
   win:[[IJA,'네, 심사 통과하셨습니다.'],[ME,'이자 씨, 되게 잘하시네요. 저 질 뻔했어요.'],[IJA,'정말요? 저 누구랑 같이 둬 본 거 진짜 오랜만이에요.',{emo:'smile'}],[IJA,'아, 이쪽이에요. 금고로 가시죠.']],
   lose:[[IJA,'죄송해요, 불합격이세요. 다시 신청하시겠어요?',{emo:'down'}],[ME,'네, 지금 바로요.'],[IJA,'네, 접수됐습니다. 앉으세요.',{emo:'smile'}]]},bg:'pzbank.jpg',who:[DIV],
  about:'금고에 시계가 여러 개 달려 있다. 하나를 돌리면 옆의 시계도 같이 돈다.',
  got:['장부에서 내 서명을 찾았습니다.','이자는 하루를 빌리고 사십 년째 갚고 있습니다.'],
  q:['첫 번째 문','두 번째 문','마지막 문'],
  open:[[null,'금고 앞. 시계 여러 개가 띠로 이어져서 문에 박혀 있다.',{bg:'pzbank.jpg'}],[IJA,'시계를 전부 12시로 맞추시면 열려요. 근데 하나 돌리면 옆에 이어진 것도 같이 돌아가요.'],[DIV,'금고는 내가 또 잘 알지. 바다에서 열어 본 것만 서른 개가 넘어.',{emo:'smile'}],[ME,'뭐 들어 있었어요?'],
   [DIV,'물.',{emo:'down'}],
   {ask:[['이자 씨는 여기 얼마나 다니셨어요?',[IJA,'사십 년이요. 오늘이 계속돼서 정확히는 모르겠어요.']],
    ['이자 씨도 빚이 있으신 거예요?',[IJA,'…네. 하루요.',{emo:'down'}],[ME,'하루인데 아직도 여기 계신 거예요?',{emo:'worry'}],[IJA,'이자가 붙으니까요. 갚아도 갚아도 그대로예요.']]]},
   [BAL,'제가 해 볼까요? 아, 아니다. 이거 잘못 건드리면 경보 울릴 것 같은데. 직접 하세요.']],
  mid:[[[IJA,'첫 번째 문 열렸네요. 저는 여기까지밖에 안 들어와 봤어요.']],
   [[DIV,'봐, 되잖아. 내 말대로 하니까 되지?'],[ROB,'방금은 아무 말씀도 안 하셨습니다.'],[DIV,'야, 옆에서 응원했잖아.']]],
  close:[[null,'마지막 문이 열린다. 두꺼운 장부가 한 권 놓여 있다.',{sfx:'honor'}],[SEO,'찾았어요. 대출 번호 1212. 빌린 사람이… 시간 우편국 배달원.'],[ME,'저 은행은 오늘 처음 왔는데요?',{emo:'shock'}],[SEO,'여기 서명 있어요. 이거 소포 받을 때 하는 서명 아니에요?',{emo:'worry'}],
   [ME,'아, 안드로이드 씨가 내일 주셨을 때! 그때 서명했는데. 밑에 뭐가 적혀 있었어요?',{emo:'shock'}],[IJA,'네, 작은 글씨로요. 저희가 좀 작게 써요.',{emo:'down'}],[null,'장부 맨 앞장에 오래된 이름이 하나 있다. ‘이자. 하루. 어머니 병실에서 사용.’',{cam:'in'}],[ME,'이자 씨, 이거….',{emo:'worry'}],
   [IJA,'아… 네. 엄마가 많이 아프셨거든요. 하루만 더 같이 있고 싶어서 빌렸어요.',{emo:'down'}],[IJA,'그건 후회 안 해요. 근데 그거 갚느라 바빠서 엄마 생각을 거의 못 했어요. 그게 좀….',{emo:'down'}],[HEOM,'…….',{emo:'worry'}],[HEOM,'아니, 이게 말이 돼요? 하루 빌렸으면 하루만 갚으면 되잖아요!',{emo:'stern'}],
   [WON,'그건 그쪽 생각이고.',{...R,as:WHO}],[IJA,'은행장님!',{emo:'shock'}],[WON,'창고로 좀 오라고 해요. 얼굴 보고 얘기하지.',{...R,as:WHO}]]},

 28:{name:'맡겨진 내일',place:'시간은행 지하 창고',bg:'pzbank.jpg',who:[KWAK],
  about:'창고에 사람들의 내일이 담보로 잡혀 있다. 상자를 발판까지 밀어서 우편국으로 보낸다.',
  got:['창고에 있던 내일을 모두 주인에게 돌려보냈습니다.','이자의 상자는 비어 있었습니다.'],
  q:['첫 번째 창고','두 번째 창고','세 번째 창고'],
  open:[[null,'은행 지하 창고. 상자마다 이름표가 붙어 있다. ‘아무개의 내일’.',{bg:'pzbank.jpg'}],[WON,'내가 여기 은행장이에요. 원금이라고 합니다. 이거 다 담보예요. 못 갚은 사람들 거.'],[ME,'이게 다 사람들 내일이에요?',{emo:'worry'}],[WON,'그렇지. 갚으면 돌려줘요. 못 갚으면 그냥 오늘만 사는 거고. 뭐, 다들 금방 익숙해져.'],
   [KWAK,'익숙해지긴 뭐가 익숙해져요. 나 그렇게 십이 년 살아 봤는데.',{emo:'stern'}],[HAK,'야, 들리냐? 거기 바닥에 발판 있지? 그거 우리 지하 기송관이랑 이어져 있어.',R],[MORAN,'상자를 거기 올려놓으면 이쪽으로 와. 내가 받을게, 다 보내!',R],
   {ask:[['은행장님, 이거 좀 옮겨도 돼요?',[WON,'옮겨 봐요, 옮길 수 있으면. 백 년 동안 아무도 못 옮겼어.']],
    ['강 차장님이 계셨으면 좋았을 텐데요.',[KANG,'저 지금 우편국에 있습니다. 받는 쪽에서 들겠습니다.',R]]]},
   [IJA,'저기, 그거 당기는 손잡이가 없어요. 미는 것만 돼요. 구석으로 가면 못 빼니까 조심하세요.',{emo:'down'}]],
  mid:[[[null,'상자가 관을 타고 날아간다.',{sfx:'bid'}],[MORAN,'왔어, 왔어! 이거 빵집 아저씨 거네. 바로 보낼게!',{...R,emo:'smile'}]],
   [[WON,'…허, 진짜 옮기네.',{emo:'stern'}],[KWAK,'하나만 더 하면 돼. 벽에 붙이지 마. 못 떼.']]],
  close:[[null,'마지막 상자가 발판 위에서 사라진다. 빈 창고에 상자가 하나 남아 있다.',{sfx:'honor'}],[ME,'이거 이자 씨 건데… 비어 있어요.'],[IJA,'네. 저는 벌써 다 썼어요. 사십 년 동안 조금씩요.',{emo:'down'}],[ME,'…….',{emo:'worry'}],
   [WON,'남의 담보를 다 빼돌려 놓고, 이제 어떡할 거예요?',{emo:'stern'}],[ME,'빼돌린 거 아니에요. 원래 그분들 거잖아요.',{emo:'stern'}],[WON,'그럼 나랑 한 판 합시다. 내가 이기면 여기서 일해요. 빚 다 갚을 때까지.'],[ME,'제가 이기면요?'],
   [WON,'그럼 이자는 안 받지. 하루만 갚아요.'],[IJA,'은행장님, 정말요?',{emo:'shock'}],[WON,'내가 져 본 적이 없어서 그래. 약속하지, 뭐.']]},

 29:{name:'원금과 이자',place:'시간은행 한가운데',bg:'pzbank.jpg',who:[WON],match:1,foes:['원금'],looks:[WON],levels:['normal'],last:7,
  about:'은행장 원금과 대결한다. 라운드가 끝날 때마다 땅이 많은 쪽이 이자를 받는다.',
  got:['이제 이자를 내지 않아도 됩니다.','이자의 빚도 없어졌습니다.','빌린 하루는 1,440분입니다.'],
  aim:'원금 이기기',goal:'7라운드가 끝났을 때 원금보다 점수가 높으면 이깁니다.',
  before:()=>[[null,'은행 한가운데에 커다란 판이 펼쳐진다.',{bg:'pzbank.jpg'}],[WON,'룰은 간단해요. 라운드 끝날 때마다 땅 많은 쪽이 이자를 받는 거야. 토큰 두 개씩.'],[ME,'그럼 앞서는 쪽이 계속 유리하잖아요.',{emo:'worry'}],[WON,'원래 그런 거예요, 이자가.',{emo:'smile'}],
   [HEOM,'야, 초반이 중요하겠다. 작은 거라도 빨리 많이 먹어.'],[IJA,'저기… 저도 여기서 봐도 될까요?',{emo:'down'}],[ME,'그럼요. 앉으세요.'],[WON,'이자 씨, 지금 근무 시간이잖아.',{emo:'stern'}],
   [IJA,'저 오늘 연차 쓸게요. 한 번도 안 썼더라고요.'],[ME,'자, 그럼 시작할게요!']],
  barks:{my:[HEOM,'좋아, 우리가 더 많다! 이번엔 우리가 이자 받겠네!'],his:'이런 땅은 사 놓으면 무조건 올라요.',chg:[IJA,'어, 이건 장부에 없던 건데요. 괜찮은 것 같아요.'],lost:[HEOM,'괜찮아? 어디까지 갔다 온 거야!'],mid:[[WON,'지금 그만하면 하루 치만 더 받을게.'],[SEO,'토큰 다 쓰지 마세요. 이자 낼 거 좀 남겨 놔야 돼요.']],last:[[WON,'자, 마지막 정산이에요.'],[IJA,'배달원님, 조금만 더요!']]},
  win:[[WON,'…어? 내가 졌네?',{emo:'shock'}],[ME,'네. 제가 이겼어요.',{emo:'smile'}],[WON,'허, 참. 알았어요, 약속은 약속이니까. 이자는 안 받을게. 이자 씨, 장부에서 이자 다 지워요.',{emo:'down'}],[IJA,'네. 저… 은행장님, 그럼 제 이자도요?'],
   [WON,'자네 거? 자네 거 얼마나 남았는데.'],[IJA,'이자 빼면… 없는데요. 원금은 첫해에 다 갚았어요.'],[WON,'…그래? 그걸 왜 이제 말해.',{emo:'shock'}],[IJA,'…….',{emo:'worry'}],
   [IJA,'그럼 저 이제 안 나와도 되는 거예요?',{emo:'down'}],
   {ask:[['우편국으로 오실래요? 저희 사람 없어요.',[IJA,'저요? 저 돈 받는 것밖에 안 해 봤는데요.',{emo:'shock'}],[ME,'편지 받는 것도 비슷해요. 금방 배우실 거예요.',{emo:'smile'}]],
    ['일단 집에 가서 푹 쉬세요.',[IJA,'…그래도 돼요?',{emo:'down'}],[ME,'네. 사십 년 다니셨잖아요.']]]},
   [WON,'자, 그건 그거고. 빌린 하루는 갚아야지. 오늘 자정까지예요. 안 그러면 내일 안 와요.'],[ME,'하루를 어떻게 하루 만에 갚아요? 제 거 드리면 저는….',{emo:'worry'}],[HEOM,'잠깐만. 하루가 몇 분이지?'],[ROB,'1,440분입니다.'],
   [HEOM,'그럼 1,440명한테 1분씩만 달라고 하면 되잖아!',{emo:'smile'}]],
  lose:[[WON,'자, 이자 붙었습니다. 오늘 하루 더 하시고요.',{emo:'smile'}],[HEOM,'괜찮아, 괜찮아. 다시 해. 처음에 땅부터 넓히자.',{emo:'stern'}]]},

 30:{name:'내일을 갚는 법',place:'자정 세 시간 전',bg:'pzdawn.jpg',who:[IJA],
  about:'자정까지 1,440명에게 1분씩 받아야 한다. 갔던 길을 또 갈 시간은 없다.',
  got:['1,440분을 모두 갚았습니다.','마지막 1분은 아서 웰스가 냈습니다.','내일이 왔습니다.'],
  q:['첫 번째 동네','두 번째 동네','마지막 동네'],
  open:[[null,'자정까지 세 시간. 모아야 하는 시간은 1,440분.',{bg:'pzdawn.jpg'}],[TAN,'구역은 내가 나눴어. 갔던 길 또 가면 시간 모자라니까, 한 번씩만 지나가.'],[SEO,'동선은 제가 봐 드릴게요. 이건 제가 제일 잘해요.'],[HAK,'가서 1분만 빌려 달라고 해. 어디에 쓰는지도 꼭 말씀드리고.'],
   [IJA,'근데 돌려받지도 못하는 건데… 다들 주실까요?'],[MORAN,'모르지. 물어봐야 알지.'],
   {ask:[['저부터 1분 낼게요.',[HEOM,'어, 나도! 두 명 됐다.',{emo:'smile'}]],
    ['다들 바쁘실 텐데 될까요?',[TAN,'안 되면 내가 두 번 낼게.'],[ROB,'한 사람당 한 번만 됩니다.'],[TAN,'…알았어.']]]},
   [KANG,'트럭 시동 걸어 놨습니다.'],[ME,'네, 갈게요. 빨리 가요!',{emo:'stern'}]],
  mid:[[[null,'첫 번째 동네에서 412분이 모인다.',{sfx:'coins'}],[KIM,'1분이요? 드릴게요. 저 요즘 여섯 시에 퇴근해서 시간 많아요.'],[OH,'저도 내겠습니다. 이거 어디에 서명하면 됩니까?'],[PARK,'안 하셔도 돼요, 부장님. 그냥 주시면 돼요.']],
   [[null,'두 번째 동네까지 하니 1,021분이 됐다.',{sfx:'coins'}],[REN,'저는 두 개 낼래요. 많아요, 저.'],[LARK,'한 사람에 하나래. 나머지는 너 써.'],[SEO,'마지막 동네는 일방통행이 있어요. 화살표 잘 보세요!',{emo:'worry'}]]],
  close:[[null,'밤 11시 58분. 은행 앞에 사람들이 모여 있다. 이자가 동전을 센다.',{sfx:'alert'}],[IJA,'1,437, 1,438, 1,439….'],[ME,'어? 하나 모자라요?',{emo:'worry'}],[IJA,'네. 다시 세어 봐도 1,439예요. 저는 드릴 게 없는데….',{emo:'down'}],
   [HEOM,'안 낸 사람 없어? 누구 없어요?',{emo:'worry'}],[null,'뒤에서 누가 사람들 사이로 걸어온다.'],[ART,'저 아직 안 냈습니다. 받아 주시나요?'],[ME,'웰스 씨!',{emo:'shock'}],
   [ART,'여기요. 제 거 맞습니다. 누구한테 뺏은 거 아니에요.'],[null,'1,440.',{cam:'in',sfx:'coins'}],[WON,'…….'],[WON,'허, 진짜 모아 왔네. 1분씩 갚는 사람은 처음 봐요.',{emo:'down'}],
   [ME,'그럼 이제 다 갚은 거죠?'],[WON,'네. 끝났어요. 완납.'],[null,'댕. 열두 번째 종이 울린다. 시곗바늘이 한 칸 움직인다.',{sfx:'honor',fx:'flash'}],[HEOM,'0시 1분이야! 넘어갔어, 내일이야!',{emo:'shock'}],
   [IJA,'…진짜네요.',{emo:'worry'}],[null,'시간 우편국. 아침 아홉 시.',{bg:'era7_0'}],[HAK,'비 오네. 차 마실래?'],[HEOM,'야, 들었어? 비 온대! 어제랑 달라!',{emo:'smile'}],
   [null,'문이 열리고 은행장이 우산을 털면서 들어온다.',{sfx:'open'}],[WON,'이자 씨 여기 있어요? 은행에 이자가 없으니까 일이 안 돌아가.'],[IJA,'은행장님, 저 여기 취직했어요. 오늘부터요.',{emo:'smile'}],[WON,'아니, 하루 만에? …거참.'],
   [MORAN,'편지 부치실 거면 줄 서세요. 봉투는 저기 있고요.'],[WON,'…편지는 무슨. 아, 근데 우리 누이동생한테 하나 쓸까. 안 본 지 오래돼서. 뭐라고 써야 되나.',{emo:'down'}],[HAK,'밥 먹었냐고 쓰세요. 다들 그렇게 시작해요.'],[ME,'국장님, 저 다녀올게요!',{emo:'smile'}],
   [HAK,'쉿.'],[ME,'네? 왜요?'],[HAK,'아니야. 버릇이야. 다녀와.',{emo:'smile',cam:'in'}]]}
 // 19~30장 끝
 }
})();
// 장면마다 카메라 움직임이 다르다(cls). ms는 머무는 시간. 5·12·18·24·30장을 마친 뒤에 나온다.
const FILMS={5:[
 {bg:'era13_0',cls:'pan',ms:5600,t:'삼십 년 전까지 산호군도라는 곳이 있었다.'},
 {cut:'era13_0',cls:'cut',ms:6400,t:'어느 날 밤, 누가 그곳을 통째로 잘라 갔다.',sfx:'deny'},
 {tower:1,cls:'tower',ms:7200,t:'다음 날 아침, 22세기에 회사가 하나 생겼다.',big:'타임브릿지',sub:'어제와 내일을 잇습니다',sfx:'start'},
 {bg:'tb_jars.jpg',cls:'dolly',ms:6600,t:'시대를 병에 담아서 파는 회사다.'},
 {bg:'tb_office.jpg',cls:'pan2',ms:5600,t:'사무실 시계는 언제 봐도 여섯 시다.'},
 {bg:'tb_ceo.jpg',cls:'slow',ms:5600,t:'맨 위층에는 회장이 있다.'},
 {face:8,emo:'smile',bg:'tb_ceo0.jpg',cls:'face',ms:6600,who:'아서 웰스',t:'“다들 시간 아까운 줄을 모르시더라고요.”',sfx:'alert'}
],12:[
 {bg:'isle.jpg',cls:'slow',ms:6200,t:'등대는 이제 둘이서 번갈아 본다. 계단도 고쳤다.'},
 {bg:'tb_office.jpg',cls:'pan2',ms:5800,t:'회사 시계는 잘 간다. 다들 여섯 시에 퇴근한다.'},
 {bg:'era0_0',cls:'pan',ms:5800,t:'신전 기둥은 다시 열두 개다. 동네 사람들은 원래 그랬다고 한다.'},
 {bg:'era6_1',cls:'pan',ms:5600,t:'안드로이드는 내일 날씨를 모르고 나갔다가 비를 맞았다.'},
 {bg:'era7_0',cls:'slow',ms:6400,t:'그리고 며칠 뒤, 우편국에 소포가 하나 왔다.',sfx:'award'}
],18:[
 {bg:'crday.jpg',cls:'pan',ms:6000,t:'도장은 오래 살았다. 손주도 열하나나 봤다.'},
 {bg:'crnight.jpg',cls:'slow',ms:6200,t:'골짜기에서는 밤마다 녹음 시계가 울렸다. 둥지의 알도 다 깨어났다.'},
 {bg:'crstar.jpg',cls:'pan2',ms:6200,t:'거대한 운석은 천이백 년 뒤에 떨어졌다.'},
 {bg:'era7_0',cls:'pan',ms:6200,t:'강가에 찍힌 발자국은 아직도 남아 있다.'},
 {bg:'tb_out.jpg',cls:'slow',ms:6600,t:'우편국에 밀린 소포는 이제 없다. 선반에 열쇠가 하나 남아 있을 뿐이다.',sfx:'award'}
],24:[
 {bg:'pzoffice.jpg',cls:'pan',ms:6000,t:'모란은 다시 창구에 앉는다. 차는 둘이 번갈아 끓인다.'},
 {bg:'pzarch.jpg',cls:'dolly',ms:6200,t:'지하실에 있던 편지도 하나씩 부치고 있다. 우푯값은 우편국이 낸다.'},
 {bg:'pzzero.jpg',cls:'slow',ms:6000,t:'0시의 방 시계도 다시 간다.'},
 {bg:'pzdawn.jpg',cls:'pan2',ms:6600,t:'그런데 언제부턴가, 아침이 어제랑 똑같았다.',sfx:'alert'}
],30:[
 {bg:'pzbank.jpg',cls:'slow',ms:6200,t:'시간은행은 이제 이자를 안 받는다. 은행장이 며칠 동안 잠을 못 잤다고 한다.'},
 {bg:'isle.jpg',cls:'pan',ms:6000,t:'라크와 렌은 섬에서 연을 날렸다. 거기는 나무가 두 그루밖에 없다.'},
 {bg:'crday.jpg',cls:'pan2',ms:6000,t:'곽 선배는 백악기로 편지를 보냈다. 발자국이 찍혀서 돌아왔다.'},
 {bg:'pzoffice.jpg',cls:'slow',ms:6200,t:'이자는 우편국 창구에서 일한다. 가끔 엄마 이야기를 한다.'},
 {bg:'pzdawn.jpg',cls:'pan',ms:7000,t:'내일은 쉬는 날이다.',big:'끝',sub:'TIME PARADOX',sfx:'award'}
]};
// ═══ wild.js ═══
// 시나리오 13~18장의 규칙. 백악기에서 살아남는 장은 카드 대신 지도 위를 걸으며 푼다. 이야기는 story.js, 화면은 scenario.js에 있다.
// 상태 s는 {at:내 위치, t:움직인 횟수, step:퀘스트 차례, ...}. next(s,i)가 한 칸 움직인 결과를 s에 적고 일어난 일을 돌려준다.
// 돌려주는 말: 'say:이름' 대사, 'fail:이름' 처음부터 다시, 'done' 퀘스트 하나 끝, 'win' 장 끝
const Wild=(()=>{
 const xy=([c,r])=>[c*138+4,r*96+(c%2?48:0)+40];
 // tiles: [열, 행, 그림, 이름]
 const W={
 // 해가 지기 전에 물, 장작, 먹을 것을 모아 동굴로 간다
 13:{bg:'crday.jpg',tiles:[[0,1,'wreck','불시착한 곳'],[1,0,'fern','고사리밭'],[1,1,'plain','들판'],[2,0,'log','쓰러진 나무'],[2,1,'rock','바위터'],[2,2,'pond','연못'],[3,0,'plain','들판'],[3,1,'tree','소철숲'],[4,0,'cliff','절벽'],[4,1,'cave','동굴'],[1,2,'tree','소철숲']],
  ITEM:{1:'food',3:'wood',5:'water'},LEFT:9,
  init:()=>({at:0,left:W[13].LEFT,got:[]}),
  q:s=>[['해 지기 전에 모으기','고사리밭에서 먹을 것, 쓰러진 나무에서 장작, 연못에서 물을 구하세요.',[s.got.length,3]],['밤을 보낼 곳','오른쪽 끝의 동굴로 들어가세요.',[s.left,null,'해 질 때까지']]],
  next(s,i){const k=W[13].ITEM[i],ev=[];s.left--;if(k&&!s.got.includes(k)){s.got.push(k);ev.push('say:'+k);if(s.got.length===3)ev.push('done')}if(i===9&&s.step===1)return[...ev,'done','win'];if(i===9&&s.step===0)ev.push('say:early');if(s.left<=0)return[...ev,'fail'];return ev},
  mark:(s,i)=>s.got.includes(W[13].ITEM[i])?'ok':''},
 // 도장이 한 칸 뒤에서 따라온다. 랩터 둘이 정해진 길을 돈다
 14:{bg:'crday.jpg',tiles:[[0,1,'cave','동굴'],[1,0,'plain','들판'],[1,1,'fern','고사리밭'],[2,0,'rock','바위터'],[2,1,'plain','들판'],[2,2,'pond','연못'],[3,0,'fern','고사리밭'],[3,1,'plain','들판'],[4,0,'plain','들판'],[4,1,'tree','소철숲'],[4,2,'plain','들판'],[5,0,'beach','강가'],[5,1,'plain','들판'],[6,1,'hill','무리의 언덕']],
  runs:[[4,3,6,7],[9,8,11,12]],
  init:()=>({at:0,baby:0,r:W[14].runs.map(()=>0),drunk:0}),
  q:s=>[['물 먹이기','도장은 한 칸 뒤에서 따라옵니다. 도장을 연못까지 데려가세요. 붉은 칸은 랩터가 다음에 갈 곳입니다.'],['무리 찾아 주기','도장과 함께 무리의 언덕까지 가세요. 랩터가 나나 도장이 있는 칸에 오면 다시 시작합니다.']],
  next(s,i){const w=W[14],pre=w.foes(s);if(i!==s.from)s.baby=s.from;s.r=s.r.map((v,k)=>(v+1)%w.runs[k].length);const f=w.foes(s),hit=f.some((x,k)=>x===i||x===s.baby||pre[k]===i&&x===s.from);if(hit)return['fail'];
   if(s.step===0&&s.baby===5){s.drunk=1;return['say:drink','done']}if(s.step===1&&i===13)return['done','win'];return[]},
  foes:s=>s.r.map((v,k)=>W[14].runs[k][v]),hot:s=>s.r.map((v,k)=>W[14].runs[k][(v+1)%4]),
  figs:s=>[...(s.baby===s.at?[]:[['npc16',s.baby,'도장','baby']]),...W[14].foes(s).map((i,k)=>['npc18',i,'랩터','rap'+k])],wait:1},
 // 불 세 개를 새벽까지 지킨다. 바람이 부는 쪽 불은 두 배로 빨리 준다
 15:{bg:'crnight.jpg',tiles:[[1,0,'fire','북쪽 불'],[2,1,'plain','풀밭'],[2,2,'fire','동쪽 불'],[1,2,'rock','바위터'],[0,2,'fire','서쪽 불'],[0,1,'plain','풀밭'],[1,1,'log','장작더미']],
  WIND:[4,4,4,0,0,0,2,2,2,0,0,4,4,2,2,2],
  init:()=>({at:6,fire:{0:8,2:7,4:9},wood:2,left:15}),
  q:s=>[['새벽까지 불 지키기','불이 있는 칸에 가면 장작 하나를 넣어 9까지 키웁니다. 장작은 가운데에서 두 개씩 챙깁니다. 붉은 칸은 바람이 불어 2씩 줄어듭니다.',[s.left,null,`장작 ${s.wood}개 · 새벽까지`]]],
  next(s,i){const w=W[15].WIND[s.t-1];s.left--;for(const k in s.fire)s.fire[k]-=+k===w?2:1;if(i===6)s.wood=2;const ev=[];if(s.fire[i]!=null&&s.fire[i]>0&&s.wood){s.wood--;s.fire[i]=9;ev.push('lit')}if(Object.values(s.fire).some(v=>v<=0))return['fail'];if(s.left<=0)return['done','win'];if(s.left===8)ev.push('say:half');return ev},
  hot:s=>[W[15].WIND[s.t]],pic:(s,i)=>s.fire[i]<=0?'ash':'',tag:(s,i)=>s.fire[i]!=null?`불 ${Math.max(0,s.fire[i])}`:'',wait:1},
 // 폭군은 보이면 한 칸씩 쫓아온다. 수풀에 숨으면 둥지로 돌아간다. 몸이 커서 수풀, 동굴에는 못 들어온다
 16:{bg:'crday.jpg',tiles:[[0,1,'cave','동굴'],[1,0,'plain','들판'],[1,1,'plain','들판'],[2,0,'bush','깊은 수풀'],[2,1,'plain','들판'],[2,2,'plain','들판'],[3,0,'plain','들판'],[3,1,'bush','깊은 수풀'],[4,0,'plain','들판'],[4,1,'rock','바위터'],[4,2,'plain','들판'],[5,0,'bush','깊은 수풀'],[5,1,'nest','폭군의 둥지'],[3,2,'rock','바위터']],
  SAFE:[0,3,7,11],
  init:()=>({at:0,rex:12,gear:0}),
  q:s=>[['둥지에서 태엽 가져오기','폭군은 나를 보면 한 칸씩 다가옵니다. 깊은 수풀에 숨으면 둥지로 돌아갑니다. 멀리 끌어낸 다음 둥지로 가세요.'],['들키지 말고 돌아가기','태엽을 가지고 동굴로 돌아가세요. 폭군은 수풀과 동굴에 들어오지 못합니다.']],
  path(from,to,ban){const near=near_(16),d={[to]:0},q=[to];while(q.length){const a=q.shift();for(const b of near[a])if(d[b]==null&&!ban.includes(b)){d[b]=d[a]+1;q.push(b)}}return near[from].filter(b=>d[b]!=null&&!ban.includes(b)).sort((a,b)=>d[a]-d[b]||a-b)[0]??from},
  next(s,i){const w=W[16];if(i===s.rex)return['fail'];const hid=w.SAFE.includes(i),to=hid?12:i;if(s.rex!==to)s.rex=w.path(s.rex,to,w.SAFE);if(s.rex===i)return['fail'];if(i===12&&!s.gear){s.gear=1;return['say:gear','done']}if(i===0&&s.gear)return['done','win'];return[]},
  hot:s=>near_(16)[s.rex].filter(i=>!W[16].SAFE.includes(i)),figs:s=>[['npc19',s.rex,'폭군','rex']],wait:1},
 // 용암이 정해진 순서로 번진다. 알은 한 번에 하나만 들 수 있다
 17:{bg:'crfire.jpg',tiles:[[0,1,'hill','높은 언덕'],[1,0,'plain','들판'],[1,1,'fern','고사리밭'],[2,0,'nest','둥지'],[2,1,'plain','들판'],[2,2,'nest','둥지'],[3,0,'tree','소철숲'],[3,1,'rock','바위터'],[4,1,'nest','둥지'],[4,0,'plain','들판'],[4,2,'fern','고사리밭'],[5,0,'plain','들판'],[5,1,'plain','들판']],
  FLOW:{2:12,4:11,6:10,8:8,10:9,11:7,13:6,15:5,17:4,19:3,20:2,21:1},
  init:()=>({at:0,eggs:[3,5,8],hold:0,saved:0,lava:[]}),
  q:s=>[['알 세 개 옮기기',(s.hold?'알을 들고 있습니다. 언덕에 내려놓으세요.':'둥지에서 알을 들고 언덕으로 옮기세요. 한 번에 하나만 들 수 있습니다.')+' 붉은 칸은 다음에 용암이 덮칩니다.',[s.saved,3]]],
  next(s,i){const w=W[17],ev=[];const f=w.FLOW[s.t];if(f!=null)s.lava.push(f);if(s.lava.includes(i))return['fail:lava'];if(!s.hold&&s.eggs.includes(i)){s.hold=1;s.eggs=s.eggs.filter(e=>e!==i);ev.push('lit');if(s.eggs.length===2)ev.push('say:egg')}else if(s.hold&&i===0){s.hold=0;s.saved++;ev.push('say:put'+s.saved);if(s.saved===3)return[...ev,'done','win']}if(s.eggs.some(e=>s.lava.includes(e)))return['fail:egg'];return ev},
  gone:(s,i)=>s.lava.includes(i)&&['lava','용암'],hot:s=>[W[17].FLOW[s.t+1]],pic:(s,i)=>W[17].tiles[i][2]==='nest'&&!s.eggs.includes(i)?'nest0':'',tag:(s,i)=>i===0?`알 ${s.saved}/3`:'',figs:s=>[['npc17',0,'도장 엄마','mom']]},
 // 별 조각이 떨어질 자리가 한 차례 먼저 보인다. 하나는 언제나 내가 서 있는 곳이다
 18:{bg:'crstar.jpg',tiles:[[2,0,'cliff','절벽'],[1,0,'rock','바위터'],[3,0,'plain','들판'],[0,1,'cave','동굴'],[2,1,'door','시간의 문'],[4,1,'wreck','비행기'],[1,1,'plain','들판'],[3,1,'fern','고사리밭'],[2,2,'plain','들판'],[1,2,'nest','둥지'],[3,2,'plain','들판'],[0,2,'tree','소철숲'],[4,2,'hill','언덕']],
  PART:{3:'고리',5:'태엽',9:'렌즈'},
  init:()=>({at:4,parts:[],hold:0,put:0,aim:[],hole:[],open:0,left:24}),
  q:s=>[['문 고치기',(s.hold?`${s.hold}을 들고 있습니다. 문으로 가져가세요.`.replace('고리을','고리를').replace('렌즈을','렌즈를'):'동굴의 고리, 비행기의 태엽, 둥지의 렌즈를 하나씩 문으로 옮기세요.')+' 붉은 칸에는 별 조각이 떨어집니다. 바로 비키세요.',[s.put,3]],['문이 열릴 때까지','문이 다 열릴 때까지 별을 피하다가, 열리면 문으로 들어가세요.',[Math.max(0,s.open),null,'문이 열릴 때까지']]],
  next(s,i,rnd=Math.random){const w=W[18],near=near_(18),ev=[];if(s.hole.some(h=>h[0]===i)||s.aim.includes(i))return['fail'];
   s.hole=[...s.hole.filter(h=>--h[1]>0),...s.aim.filter(a=>a!==4).map(a=>[a,2])];if(s.aim.length)ev.push('hit');
   if(s.step===0){if(w.PART[i]&&!s.parts.includes(i)&&!s.hold){s.parts.push(i);s.hold=w.PART[i];ev.push('lit')}else if(i===4&&s.hold){s.hold=0;s.put++;ev.push('say:put'+s.put);if(s.put===3){s.open=4;ev.push('done')}}}
   else{s.open--;if(s.open<=0&&i===4)return[...ev,'done','win']}
   // 도망칠 칸이 하나는 남게 고른다. 문에는 떨어지지 않는다
   const shut=x=>s.hole.some(h=>h[0]===x),l=w.tiles.map((_,x)=>x).filter(x=>x!==4&&x!==i&&!shut(x)),a=i===4?[]:[i];
   for(let k=0;k<30&&a.length<2+s.step;k++){const x=l[Math.floor(rnd()*l.length)];if(x==null||a.includes(x))continue;if(near[i].filter(y=>!shut(y)&&!a.includes(y)&&y!==x).length>=2)a.push(x)}
   s.aim=a;return ev},
  gone:(s,i)=>s.hole.some(h=>h[0]===i)&&['crater','구덩이'],hot:s=>s.aim,tag:(s,i)=>W[18].PART[i]&&!s.parts.includes(i)?W[18].PART[i]:i===4&&s.put<3?`부품 ${s.put}/3`:'',wait:1}
,
 // ── 19~30장 ──
 // 지금과 육십 년 전을 오간다. 옛날에 한 일이 지금의 길을 만든다. 한 번에 하나만 들 수 있다
 22:{bg:'pzoffice.jpg',tiles:[[0,1,'o_yard','앞마당'],[1,1,'o_desk','창구'],[1,0,'o_gard','화단'],[0,2,'o_dry','우물'],[2,1,'o_rub','서고'],[2,0,'o_attic','다락'],[3,1,'o_chief','국장실'],[2,2,'o_hall','복도'],[3,0,'o_down','지하 문']],
  init:()=>({at:0,past:0,hold:'',got:[],plant:0,tree:0}),
  q:s=>{const h=s.hold?`들고 있는 것: ${s.hold}`:'빈손';return[['창밖에 나무 키우기',s.plant?'씨앗을 심었습니다. 옛날 우물에서 물을 길어 화단에 주세요.':'지금의 국장실에서 씨앗을 찾아, 육십 년 전의 화단에 심고 물을 주세요.',h],['잃어버린 태엽 찾기','나무가 자랐습니다. 지금의 화단에서 나무를 타고 다락으로 올라가세요.',h],['아이에게 열쇠 받기','육십 년 전의 창구에 있는 아이에게 태엽을 돌려주세요.',h],['0시의 방 열기','지금으로 돌아와 국장실을 지나 지하 문으로 가세요.',h]]},
  // 옛날에는 국장실이 잠겨 있고 다락에 올라갈 수 없다. 지금은 서고가 무너져 있다
  shut:(s,i,past=s.past)=>past?i===6||i===5:i===4,
  can:(s,l)=>l.filter(i=>!W[22].shut(s,i)&&!(s.at===5&&i!==2)&&!(i===5&&(s.at!==2||!s.tree))),
  flip(s){if(W[22].shut(s,s.at,1-s.past)||s.at===5)return['deny','say:noflip'];s.past=1-s.past;return['warp',...(s.past?['say:past']:[])]},
  flipName:s=>s.past?'지금으로 돌아가기':'육십 년 전으로 가기',
  next(s,i){
   if(!s.past&&i===6&&!s.hold&&!s.got.includes('씨앗')){s.hold='씨앗';s.got.push('씨앗');return['lit','say:seed']}
   if(s.past&&i===2&&s.hold==='씨앗'){s.hold='';s.plant=1;return['lit','say:plant']}
   if(s.past&&i===3&&!s.hold&&s.plant&&!s.tree){s.hold='물 한 통';return['lit']}
   if(s.past&&i===2&&s.hold==='물 한 통'){s.hold='';s.tree=1;return['lit','say:tree','done']}
   if(!s.past&&i===5&&s.step===1){s.hold='기차 태엽';return['lit','say:spring','done']}
   if(s.past&&i===1&&s.hold==='기차 태엽'){s.hold='지하 열쇠';return['lit','say:key','done']}
   if(!s.past&&i===8){if(s.hold==='지하 열쇠')return['done','win'];return['say:locked']}
   return[]},
  pic:(s,i)=>s.past?{2:s.tree||s.plant?'o_seed':'o_gard',3:'o_well',4:'o_lib'}[i]:{2:s.tree?'o_tree':'o_gard',8:s.hold==='지하 열쇠'&&s.at===8?'o_open':''}[i],
  tag:(s,i)=>s.past&&i===6?'잠김':!s.past&&i===4?'무너짐':'',figs:s=>s.past?[['npc22',1,'꼬마','kid']]:[]},
 // 되감으면 조금 전의 내가 같은 걸음을 다시 걷는다. 발판을 밟고 있는 동안만 같은 글자의 문이 열린다
 24:{bg:'pzzero.jpg',MAX:10,GATE:{4:2,8:7,9:11},tiles:[[0,2,'z_start','시작하는 곳'],[1,1,'z_floor',''],[2,1,'z_plate','발판 가'],[1,2,'z_floor',''],[2,3,'z_gate','문 가'],[3,3,'z_floor',''],[3,2,'z_floor',''],[4,2,'z_plate','발판 나'],[4,4,'z_gate','문 나'],[5,3,'z_gate','문 다'],[6,3,'z_desk','책상'],[3,0,'z_plate','발판 다']],
  init:()=>({at:0,past:[],run:[0]}),
  q:s=>[['책상까지 가기','발판을 밟고 ‘되감기’를 누르면, 조금 전의 내가 같은 걸음을 다시 걷습니다. 분신은 둘까지 남길 수 있습니다.',`분신 ${s.past.length}/2 · 남은 걸음 ${W[24].MAX-s.run.length+1}`]],
  echo:(s,d=0)=>s.past.map(p=>p[Math.min(s.run.length-1+d,p.length-1)]),
  open(s,g){const w=W[24],k=w.GATE[g];return w.echo(s).includes(k)||w.echo(s,1).includes(k)},
  can:(s,l)=>s.run.length>W[24].MAX?[]:l.filter(i=>W[24].GATE[i]==null||W[24].open(s,i)),
  flip(s){if(s.past.length>=2)return['deny','say:full'];if(s.run.length<2)return['deny'];s.past.push(s.run);s.run=[0];s.at=0;return['warp','say:rewind']},
  flipName:s=>s.past.length>=2?'분신을 다 썼습니다':'되감기',reset:1,
  next(s,i){s.run.push(i);if(i===10)return['done','win'];if(s.run.length>W[24].MAX)return['say:limit'];return[]},
  pic(s,i){const w=W[24],on=[...w.echo(s),s.at];return w.GATE[i]!=null?(on.includes(w.GATE[i])||w.open(s,i)?'z_open':''):[2,7,11].includes(i)&&on.includes(i)?'z_on':''},
  figs:s=>W[24].echo(s).map((i,k)=>['me',i,'조금 전의 나','echo'+k]),wait:1},
 // 같은 하루가 되풀이된다. 언제 어디서 무슨 일이 생기는지는 수첩에 남는다
 25:{bg:'pzdawn.jpg',EV:[[10,1,'시장'],[12,3,'시계탑'],[13,4,'다리'],[15,2,'공원']],tiles:[[1,1,'n_post','우편국'],[0,1,'n_market','시장'],[1,0,'n_park','공원'],[2,1,'n_clock','시계탑'],[2,2,'n_bridge','다리'],[3,1,'n_bank','은행']],
  init:()=>({at:0,day:1,help:[],know:[]}),hour:s=>9+s.t,
  q(s){const w=this,h=w.hour(s);const now=`${h>12?'오후 '+(h-12):h===12?'낮 12':'오전 '+h}시`;return[[`${['첫','두','세','네','다섯'][s.day-1]??s.day} 번째 오늘, ${now}`,'한 칸 움직이거나 기다리면 한 시간이 갑니다. 하루 안에 네 사람을 돕고 오후 5시에 은행 앞으로 가세요.',`${now} · 도운 사람 ${s.help.length}/4`,0,1],...w.EV.map(([t,,p],i)=>[s.know.includes(i)?`${t>12?'오후 '+(t-12):t===12?'낮 12':'오전 '+t}시 · ${p}`:'아직 모르는 일','','',s.help.includes(i)?1:0,0])]},
  next(s,i){const w=this,h=w.hour(s),ev=[],k=w.EV.findIndex(e=>e[0]===h&&e[1]===i);
   if(k>=0){s.help.push(k);if(!s.know.includes(k))s.know.push(k);ev.push('lit','say:e'+k)}
   if(h>=17){if(i===5&&s.help.length===4)return[...ev,'win'];const no=w.EV.findIndex((_,x)=>!s.know.includes(x));if(no>=0)s.know.push(no);Object.assign(s,{t:0,at:0,help:[],day:s.day+1});ev.push('day'+(no>=0?':'+no:''))}
   return ev},
  tag(s,i){const l=this.EV.map((e,k)=>[...e,k]).filter(e=>e[1]===i&&s.know.includes(e[3])).map(e=>`${e[0]>12?e[0]-12:e[0]}시`);return i===5?'5시':l.join(', ')},wait:1} };

 // ── 미니게임에만 있는 판 ── 6m 순찰 피하기, 9m 밀물, 15m·18m 오래 버티기, 25m 날마다 다른 약속
 W['6m']={bg:'tb_office.jpg',tiles:[[0,1,'tb_lobby','계단'],[1,0,'tb_hall','복도'],[1,1,'tb_hall2','복도'],[2,0,'tb_hall2','복도'],[2,1,'tb_desk','업무층'],[2,2,'tb_hall','복도'],[3,0,'tb_hall','복도'],[3,1,'tb_hall2','복도'],[4,0,'tb_hall2','복도'],[4,1,'tb_hall','복도'],[4,2,'tb_jar','열쇠 보관실'],[5,0,'tb_door','회장실'],[5,1,'tb_hall2','복도'],[0,2,'tb_hall','복도'],[1,2,'tb_hall2','복도']],
  runs:[[3,6,7,4],[12,9,10,9]],init:()=>({at:0,g:W['6m'].runs.map(()=>0),key:0}),
  q:s=>[['열쇠 찾기','한 칸 움직일 때마다 순찰도 한 칸 걷습니다. 순찰이 있는 칸과 붉은 칸을 피해 열쇠 보관실까지 가세요.'],['회장실 열기','열쇠를 들고 회장실로 가세요.'],['빠져나오기','들키지 않고 계단으로 돌아가세요.']],
  foes:s=>s.g.map((v,k)=>W['6m'].runs[k][v]),hot:s=>s.g.map((v,k)=>W['6m'].runs[k][(v+1)%4]),
  next(s,i){const w=W['6m'],pre=w.foes(s);s.g=s.g.map(v=>(v+1)%4);const f=w.foes(s);if(f.some((x,k)=>x===i||pre[k]===i&&x===s.from))return['fail'];if(i===10&&!s.key){s.key=1;return['lit','done']}if(i===11&&s.key===1){s.key=2;return['lit','done']}if(i===0&&s.key===2)return['done','win'];return[]},
  can:(s,l)=>s.key?l:l.filter(i=>i!==11),tag:(s,i)=>i===11&&!s.key?'잠김':'',figs:s=>W['6m'].foes(s).map((i,k)=>['guard',i,'순찰','guard g'+k]),wait:1};
 W['9m']={bg:'isle.jpg',FLOOD:{3:5,5:3,6:7,7:2,9:1},GOAL:[4,6,8,0],MAX:10,tiles:[[0,1,'is_dock','부두'],[1,0,'is_shore','모래톱'],[1,1,'is_shore','모래톱'],[2,0,'is_palm','야자숲'],[2,1,'is_home','렌의 집'],[2,2,'is_palm','야자숲'],[3,0,'is_bell','종탑'],[3,1,'is_shore','모래톱'],[4,1,'is_light','등대']],
  init:()=>({at:0,sea:[]}),q:s=>['렌의 집','종탑','등대','부두'].map((n,i)=>[n+(i===3?'로 돌아오기':' 들르기'),'렌의 집, 종탑, 등대를 차례로 들렀다가 부두로 돌아오세요. 붉은 칸은 다음에 물에 잠깁니다.',[W['9m'].MAX-s.t,null,'남은 이동']]),
  next(s,i){const w=W['9m'],f=w.FLOOD[s.t];if(f!=null)s.sea.push(f);if(s.sea.includes(i))return['fail'];if(i===w.GOAL[s.step])return s.step===3?['done','win']:['lit','done'];return s.t>=w.MAX?['fail']:[]},
  gone:(s,i)=>s.sea.includes(i)&&['is_sea','잠김'],hot:s=>[W['9m'].FLOOD[s.t+1]]};
 // 바람은 두 차례 앞까지 정해 두고, 오래 버틸수록 더 자주 바뀐다
 W['15m']={...W[15],init:()=>({at:6,fire:{0:8,2:7,4:9},wood:2,wind:[-1,4]}),
  q:s=>[['오래 버티기','불이 있는 칸에 가면 장작 하나를 넣어 9까지 키웁니다. 장작은 가운데에서 두 개씩 챙깁니다. 붉은 칸은 바람이 불어 2씩 줄어듭니다.',`장작 ${s.wood}개 · 버틴 차례 ${s.t}`]],
  next(s,i,rnd=Math.random){const w=s.wind.shift();while(s.wind.length<2){const o=s.wind.at(-1)??w;s.wind.push(rnd()<Math.max(.05,.62-s.t*.013)?-1:rnd()<.5&&o>=0?o:[0,2,4][Math.floor(rnd()*3)])}for(const k in s.fire)s.fire[k]-=(+k===w?2:1)+(s.t>40&&s.t%4===0?1:0);if(i===6)s.wood=2;const ev=[];if(s.fire[i]>0&&s.wood){s.wood--;s.fire[i]=9;ev.push('lit')}return Object.values(s.fire).some(v=>v<=0)?['fail']:ev},hot:s=>s.wind.slice(0,1)};
 W['18m']={...W[18],init:()=>({at:4,aim:[],hole:[],put:3,parts:['고리','태엽','렌즈']}),tag:()=>'',
  q:s=>[['오래 버티기','붉은 칸에는 다음 차례에 별 조각이 떨어집니다. 떨어진 자리는 한동안 구덩이가 됩니다.',`버틴 차례 ${s.t}`]],
  next(s,i,rnd=Math.random){const w=W[18],near=near_(18),ev=[];if(s.hole.some(h=>h[0]===i)||s.aim.includes(i))return['fail'];s.hole=[...s.hole.filter(h=>--h[1]>0),...s.aim.map(a=>[a,2+(s.t>30)])];if(s.aim.length)ev.push('hit');
   const shut=x=>s.hole.some(h=>h[0]===x),l=w.tiles.map((_,x)=>x).filter(x=>x!==i&&!shut(x)),a=[i],n=2+Math.min(5,Math.floor(s.t/9));for(let k=0;k<60&&a.length<n;k++){const x=l[Math.floor(rnd()*l.length)];if(x==null||a.includes(x))continue;if(near[i].filter(y=>!shut(y)&&!a.includes(y)&&y!==x).length>=1)a.push(x)}s.aim=a;return ev},gone:(s,i)=>s.hole.some(h=>h[0]===i)&&['crater','구덩이'],hot:s=>s.aim};
 // 네 사람을 만나는 시각과 곳이 판마다 바뀐다. 이어서 갈 수 있는 순서로만 정한다
 W['25m']={...W[25],seed:1,init(){const o=W['25m'],near=near_(25);let z=o.seed*7919+13;const rnd=()=>(z=(z*48271)%2147483647)/2147483647,at=[1,2,3,4].sort(()=>rnd()-.5),d=(a,b)=>{const q=[[a,0]],s=new Set([a]);for(const[x,n]of q){if(x===b)return n;for(const y of near[x])if(!s.has(y)){s.add(y);q.push([y,n+1])}}};let ev;do{let h=9,p=0;ev=at.map(x=>{h+=Math.max(1,d(p,x))+(rnd()<.4?1:0);p=x;return[h,x,W[25].tiles[x][3]]});if(h+d(p,5)<=17&&ev[3][0]<17)break;at.sort(()=>rnd()-.5)}while(1);o.EV=ev;return{at:0,day:1,help:[],know:[]}}};
 // 미니게임의 단계마다 자리와 순서를 바꿔 끼운다. 두 번째 값이 없으면 이야기의 판으로 돌린다
 const ORIG={...W},use=(n,p)=>{const o=ORIG[n]??=W[n],q={...o,...p};if(p?.pics)q.tiles=o.tiles.map((t,i)=>p.pics[i]?[t[0],t[1],...p.pics[i]]:t);W[n]=q};
 // 걷는 미니게임의 단계. 모두 끝까지 갈 수 있는지 확인한 판이다. lim은 걸음 제한, goal은 버틸 차례
 const STG={"gather":[{"pics":{"1":["pond","연못"],"2":["fern","고사리밭"],"3":["plain","들판"],"4":["log","쓰러진 나무"],"5":["plain","들판"]},"ITEM":{"1":"water","2":"food","4":"wood"},"LEFT":11},{"pics":{"1":["log","쓰러진 나무"],"2":["fern","고사리밭"],"3":["plain","들판"],"5":["rock","바위터"],"7":["pond","연못"]},"ITEM":{"1":"wood","2":"food","7":"water"},"LEFT":10},{"pics":{"1":["fern","고사리밭"],"3":["log","쓰러진 나무"],"5":["rock","바위터"],"7":["pond","연못"]},"ITEM":{"1":"food","3":"wood","7":"water"},"LEFT":9},{"pics":{"1":["fern","고사리밭"],"3":["rock","바위터"],"4":["log","쓰러진 나무"],"5":["rock","바위터"],"8":["pond","연못"]},"ITEM":{"1":"food","4":"wood","8":"water"},"LEFT":9},{"pics":{"1":["log","쓰러진 나무"],"3":["fern","고사리밭"],"5":["plain","들판"],"8":["pond","연못"]},"ITEM":{"1":"wood","3":"food","8":"water"},"LEFT":8},{"pics":{"1":["plain","들판"],"3":["pond","연못"],"5":["log","쓰러진 나무"],"7":["fern","고사리밭"]},"ITEM":{"3":"water","5":"wood","7":"food"},"LEFT":9},{"pics":{"1":["plain","들판"],"3":["log","쓰러진 나무"],"5":["fern","고사리밭"],"6":["pond","연못"]},"ITEM":{"3":"wood","5":"food","6":"water"},"LEFT":8},{"pics":{"1":["log","쓰러진 나무"],"3":["fern","고사리밭"],"5":["rock","바위터"],"10":["pond","연못"]},"ITEM":{"1":"wood","3":"food","10":"water"},"LEFT":9},{"pics":{"1":["rock","바위터"],"3":["fern","고사리밭"],"5":["pond","연못"],"10":["log","쓰러진 나무"]},"ITEM":{"3":"food","5":"water","10":"wood"},"LEFT":8},{"pics":{"1":["pond","연못"],"3":["rock","바위터"],"5":["plain","들판"],"8":["fern","고사리밭"],"10":["log","쓰러진 나무"]},"ITEM":{"1":"water","8":"food","10":"wood"},"LEFT":8}],"herd":[{"runs":[[3,4,7,4],[5,4,3,4]],"lim":18},{"runs":[[3,4,6,4],[6,8,6,9]],"lim":16},{"runs":[[12,11,12,9],[9,10,12,10]],"lim":15},{"runs":[[12,10,7,10],[7,5,4,6]],"lim":15},{"runs":[[11,12,11,9],[6,7,6,4],[11,12,11,8]],"lim":13},{"runs":[[9,10,12,11],[11,12,11,8]],"lim":14},{"runs":[[12,10,9,11],[9,12,10,7],[9,12,11,12]],"lim":13},{"runs":[[9,10,12,10],[7,6,7,5]],"lim":13},{"runs":[[11,12,9,8],[4,7,6,7]],"lim":12},{"runs":[[10,12,9,7],[5,4,3,4]],"lim":11}],"rex":[{"pics":{"3":["plain","들판"],"7":["bush","깊은 수풀"],"10":["bush","깊은 수풀"],"11":["plain","들판"]},"SAFE":[0,7,10],"lim":22},{"pics":{"3":["bush","깊은 수풀"],"7":["bush","깊은 수풀"],"8":["bush","깊은 수풀"],"11":["plain","들판"]},"SAFE":[0,7,8,3],"lim":20},{"pics":{"2":["bush","깊은 수풀"],"3":["rock","바위터"],"7":["plain","들판"],"9":["bush","깊은 수풀"],"11":["rock","바위터"],"13":["bush","깊은 수풀"]},"SAFE":[0,13,9,2],"lim":19},{"pics":{"3":["plain","들판"],"4":["bush","깊은 수풀"],"7":["bush","깊은 수풀"],"11":["rock","바위터"]},"SAFE":[0,7,4],"lim":19},{"pics":{"2":["bush","깊은 수풀"],"3":["bush","깊은 수풀"],"7":["rock","바위터"],"9":["bush","깊은 수풀"],"11":["rock","바위터"]},"SAFE":[0,3,2,9],"lim":17},{"pics":{"1":["bush","깊은 수풀"],"3":["bush","깊은 수풀"],"7":["plain","들판"],"10":["bush","깊은 수풀"],"11":["rock","바위터"]},"SAFE":[0,10,1,3],"lim":17},{"pics":{"3":["rock","바위터"],"5":["bush","깊은 수풀"],"7":["plain","들판"],"9":["bush","깊은 수풀"],"11":["plain","들판"]},"SAFE":[0,9,5],"lim":16},{"pics":{"3":["rock","바위터"],"5":["bush","깊은 수풀"],"7":["rock","바위터"],"10":["bush","깊은 수풀"],"11":["plain","들판"]},"SAFE":[0,5,10],"lim":17},{"pics":{"3":["rock","바위터"],"4":["bush","깊은 수풀"],"6":["bush","깊은 수풀"],"7":["bush","깊은 수풀"],"11":["plain","들판"]},"SAFE":[0,4,7,6],"lim":15},{"pics":{"3":["rock","바위터"],"4":["bush","깊은 수풀"],"6":["bush","깊은 수풀"],"7":["rock","바위터"],"8":["bush","깊은 수풀"],"11":["rock","바위터"]},"SAFE":[0,6,8,4],"lim":14}],"lava":[{"FLOW":{"3":12,"4":4,"5":7,"7":9,"9":11,"11":6,"13":10,"14":1,"16":2},"lim":28},{"FLOW":{"3":12,"4":10,"6":11,"8":6,"10":4,"11":1,"13":7,"15":9,"16":2},"lim":26},{"FLOW":{"2":12,"3":4,"5":10,"7":7,"9":9,"11":2,"13":11,"14":6,"16":1},"lim":24},{"FLOW":{"3":12,"5":2,"6":10,"7":11,"9":9,"10":7,"12":6,"14":4,"16":1},"lim":24},{"FLOW":{"2":12,"4":7,"6":10,"7":1,"9":9,"11":11,"13":6,"15":4,"16":2},"lim":22},{"FLOW":{"2":12,"4":11,"6":4,"8":1,"9":10,"11":7,"13":6,"15":9,"17":2},"lim":22},{"FLOW":{"3":12,"5":2,"7":11,"8":6,"10":10,"12":7,"14":4,"16":9,"17":1},"lim":20},{"FLOW":{"3":12,"5":9,"7":4,"8":7,"9":11,"10":10,"12":1,"14":6,"16":2},"lim":20},{"FLOW":{"2":12,"4":11,"5":9,"7":10,"9":7,"10":6,"12":2,"14":4,"16":1},"lim":18},{"FLOW":{"3":12,"4":9,"6":7,"8":6,"10":1,"12":10,"14":11,"16":4,"18":2},"lim":17}],"sneak":[{"runs":[[13,14,13,14],[13,14,5,14],[2,4,5,4]],"lim":23},{"runs":[[8,6,7,6],[2,13,14,13],[4,7,4,5]],"lim":21},{"runs":[[12,9,12,10],[5,2,13,14],[8,9,7,6]],"lim":19},{"runs":[[7,9,8,9],[9,6,7,6]],"lim":19},{"runs":[[6,4,7,4],[2,13,2,14],[3,4,2,4]],"lim":18},{"runs":[[14,2,5,2],[13,2,4,2],[7,4,7,4]],"lim":18},{"runs":[[3,4,5,4],[13,2,4,2]],"lim":16},{"runs":[[3,4,2,4],[6,4,6,9],[4,7,9,6]],"lim":16},{"runs":[[6,7,4,3],[7,9,10,9],[3,6,8,6]],"lim":15},{"runs":[[9,12,9,10],[10,9,6,9],[9,12,10,12]],"lim":14}],"tide":[{"FLOOD":{"2":1,"4":3,"6":5,"8":2,"9":7},"MAX":11},{"FLOOD":{"2":5,"3":7,"5":3,"7":1,"9":2},"MAX":11},{"FLOOD":{"1":1,"3":7,"5":5,"6":3,"8":2},"MAX":11},{"FLOOD":{"2":3,"4":5,"6":7,"8":2,"9":1},"MAX":11},{"FLOOD":{"2":3,"4":2,"6":5,"8":1,"9":7},"MAX":11},{"FLOOD":{"1":7,"3":3,"5":2,"7":5,"8":1},"MAX":11},{"FLOOD":{"2":1,"4":7,"6":3,"8":5,"10":2},"MAX":10},{"FLOOD":{"2":3,"3":1,"4":5,"6":7,"8":2},"MAX":10},{"FLOOD":{"1":1,"3":3,"5":5,"6":7,"8":2},"MAX":9},{"FLOOD":{"2":7,"4":2,"6":3,"7":5,"9":1},"MAX":8}]};
 STG.past=[40,28,22].map(lim=>({lim}));STG.echo=[34,24,17].map(lim=>({lim}));STG.day=Array.from({length:10},(_,i)=>({seed:i+3}));STG.fire=[6,8,10,12,14,16,19,22].map(goal=>({goal}));STG.star=[8,11,14,17,20,23,26,30].map(goal=>({goal}));
 const px=t=>/^(is|tb)_/.test(t)?t:'cr_'+t;
 const memo={},near_=n=>memo[n]??=(p=>p.map((a,i)=>p.map((_,j)=>j).filter(j=>j!==i&&Math.hypot(p[j][0]-a[0],p[j][1]-a[1])<150)))(W[n].tiles.map(xy));
 function map(n){const p=W[n].tiles.map(xy);return{w:Math.max(...p.map(a=>a[0]))+204,h:Math.max(...p.map(a=>a[1]))+264,tiles:W[n].tiles.map((t,i)=>[...p[i],px(t[2]),t[3]]),near:near_(n),at:0}}
 // 한 칸 움직인 결과. 실패하면 s는 그대로 두지 않으므로 부르는 쪽에서 새로 시작한다
 // i가 -1이면 ‘시간 바꾸기’나 ‘되감기’
 function move(n,s,i,rnd){if(i===-1){const ev=W[n].flip(s);return ev}s.from=s.at;s.at=i;s.t++;const ev=W[n].next(s,i,rnd);for(const e of ev)if(e==='done')s.step++;return ev}
 const init=n=>({t:0,step:0,...W[n].init()}),can=(n,s)=>{const l=[...near_(n)[s.at].filter(i=>!W[n].gone?.(s,i)),...(W[n].wait?[s.at]:[])];return W[n].can?W[n].can(s,l):l};
 // 다음 한 수: 칸 번호, -1은 ‘시간 바꾸기·되감기’, 'reset'은 처음부터, null은 오늘은 늦음
 function hint(n,s){
  if(n===24)return echoHint(s);
  const q=[[s,null]],seen=new Set();
  for(let h=0;h<q.length&&h<60000;h++){const[a,f]=q[h];for(const i of[...can(n,a),...(W[n].flip?[-1]:[])]){const z=JSON.parse(JSON.stringify(a)),ev=move(n,z,i),g=f??i;if(ev.includes('win'))return g;if(ev[0]==='deny'||ev.some(e=>/^(day|fail)/.test(e)))continue;const k=JSON.stringify({...z,from:0,t:[13,15,17,25,35,47,'9m','25m'].includes(n)?z.t:0});if(!seen.has(k)){seen.add(k);q.push([z,g])}}}
  return null
 }
 function echoHint(s){
  const w=W[24],PL=Object.values(w.GATE);
  // 지금 자리에서 어느 칸까지 가는 가장 빠른 걸음
  const go=(past,run,to)=>{let l=new Map([[run.at(-1),run]]);if(l.has(to))return run;for(let t=run.length;t<=w.MAX;t++){const nx=new Map();for(const[at,r]of l)for(const i of can(24,{at,past,run:r}))if(!nx.has(i))nx.set(i,[...r,i]);if(nx.has(to))return nx.get(to);l=nx}return null};
  const next=(r,run)=>r.length>run.length?r[run.length]:-1,end=past=>go(past,[0],10),a=go(s.past,s.run,10);if(a)return next(a,s.run);
  if(s.past.length>=2)return'reset';
  let best=null;for(const p of PL){const r=go(s.past,s.run,p);if(!r)continue;const past=[...s.past,r];if(s.past.length===1){if(end(past)&&(!best||r.length<best.length))best=r}else if(PL.some(x=>{const z=go(past,[0],x);return z&&end([...past,z])})&&(!best||r.length<best.length))best=r}
  return best?next(best,s.run):'reset'
 }
 return{W,STG,map,px,use,move,init,can,hint,near:near_,LIST:Object.keys(W).map(Number)}
})();

// ── 판 위에서 푸는 퍼즐 ── 19, 20, 21, 23, 26, 27, 28, 30장. 화면 없이 규칙만 있어서 따로 검사할 수 있다.
// init(단계)로 판을 만들고, act(판, 행동)이 일어난 일을 돌려준다: 'solved' 풀림, 'wrong' 틀림, 'deny' 안 됨. hint(판)은 다음 한 수
const Puz=(()=>{
 const seq_=n=>[...Array(n).keys()],rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const D=[[0,-1],[1,0],[0,1],[-1,0]],turn=m=>(m<<1|m>>3)&15;
 const K={
  // 관 잇기: 칸을 누르면 관이 오른쪽으로 90도 돈다. 가운데에서 나온 빛이 모든 관에 닿으면 풀린다
  pipe:{
   init({w,h,seed}){const r=rng(seed),n=w*h,sol=Array(n).fill(0),src=(h>>1)*w+(w>>1),on=[src],seen=new Set(on);
    while(seen.size<n){const c=on[Math.floor(r()*on.length*.999)],o=D.map(([x,y],d)=>[c%w+x,(c/w|0)+y,d]).filter(([x,y])=>x>=0&&y>=0&&x<w&&y<h&&!seen.has(y*w+x));if(!o.length||sol[c].toString(2).replaceAll('0','').length>2){if(!o.length)on.splice(on.indexOf(c),1);if(!o.length||r()<.8)continue}const[x,y,d]=o[Math.floor(r()*o.length)],t=y*w+x;sol[c]|=1<<d;sol[t]|=1<<(d+2)%4;seen.add(t);on.push(t)}
    const m=sol.map(v=>{let k=Math.floor(r()*4);while(k--)v=turn(v);return v});return{w,h,src,sol,m,rot:Array(n).fill(0)}},
   lit(s){const o=new Set([s.src]),q=[s.src];while(q.length){const c=q.pop();D.forEach(([x,y],d)=>{const X=c%s.w+x,Y=(c/s.w|0)+y,t=Y*s.w+X;if(s.m[c]>>d&1&&X>=0&&Y>=0&&X<s.w&&Y<s.h&&!o.has(t)&&s.m[t]>>(d+2)%4&1){o.add(t);q.push(t)}})}return o},
   act(s,c){s.m[c]=turn(s.m[c]);s.rot[c]++;return K.pipe.lit(s).size===s.m.length?['solved']:['ok']},
   hint:s=>s.m.findIndex((v,i)=>v!==s.sol[i])},
  // 주인 찾기: 봉투의 흔적과 사람들의 말로 누구 것인지 가린다
  letter:{
   init:l=>({who:l.who,env:l.env,say:l.say,lie:l.lie||0,ans:l.ans,to:{},sel:null,tries:0}),
   act(s,a){if(a==='go'){if(Object.keys(s.to).length<s.who.length)return['deny'];const n=s.who.filter(c=>s.to[c]===s.ans[c]).length;s.last=n;if(n===s.who.length)return['solved'];s.tries++;return['wrong']}
    if(a.e!=null){s.sel=s.sel===a.e?null:a.e;return['ok']}
    if(s.sel==null){if(s.to[a.c]!=null){delete s.to[a.c];return['ok']}return['deny']}
    for(const c in s.to)if(s.to[c]===s.sel)delete s.to[c];s.to[a.c]=s.sel;s.sel=null;s.last=null;return['ok']},
   hint(s){const c=s.who.find(c=>s.to[c]!==s.ans[c]);return c==null?'go':{c,set:s.ans[c]}}},
  // 빛 보내기: 거울을 누르면 기울기가 바뀐다. 빛이 모든 수정에 닿으면 풀린다
  light:{
   init(l){const g=l.map.map(r=>[...r]),m={};let a=0;g.forEach((r,y)=>r.forEach((c,x)=>{if(c==='/'||c==='\\'){m[y*r.length+x]=l.flip[a]==='1'?(c==='/'?'\\':'/'):c;a++}}));const sol={};a=0;g.forEach((r,y)=>r.forEach((c,x)=>{if(c==='/'||c==='\\')sol[y*r.length+x]=c}));return{w:g[0].length,h:g.length,g,m,sol}},
   trace(s){const pts=[],hit=new Set();let c=s.g.flat().indexOf('>'),x=c%s.w,y=c/s.w|0,d=1;pts.push([x,y]);for(let k=0;k<200;k++){x+=D[d][0];y+=D[d][1];if(x<0||y<0||x>=s.w||y>=s.h){pts.push([x-D[d][0]*.5,y-D[d][1]*.5]);break}const t=y*s.w+x,q=s.g[y][x];if(q==='#'||q==='>'){pts.push([x-D[d][0]*.5,y-D[d][1]*.5]);break}if(q==='*')hit.add(t);if(s.m[t]){pts.push([x,y]);d=s.m[t]==='/'?[1,0,3,2][d]:[3,2,1,0][d]}}return{pts,hit}},
   act(s,c){if(!s.m[c])return['deny'];s.m[c]=s.m[c]==='/'?'\\':'/';return K.light.trace(s).hit.size===s.g.flat().filter(q=>q==='*').length?['solved']:['ok']},
   hint:s=>+(Object.keys(s.m).find(c=>s.m[c]!==s.sol[c])??-1)},
  // 노래 주고받기: 들은 대로, 마지막 소절은 거꾸로 친다
  song:{init:l=>({n:5,seq:l.seq,rev:!!l.rev,i:0,miss:0}),want:s=>s.rev?s.seq[s.seq.length-1-s.i]:s.seq[s.i],
   act(s,b){if(b!==K.song.want(s)){s.i=0;s.miss++;return['wrong']}s.i++;return s.i===s.seq.length?['solved']:['ok']},hint:s=>K.song.want(s)},
  // 가짜 찾기: 양쪽에 동전을 올려 기울기를 보고, 무게가 다른 하나를 고른다
  scale:{
   init(l,rnd=Math.random){return{...l,odd:Math.floor(rnd()*l.n),sign:l.heavy||rnd()<.5?1:-1,side:Array(l.n).fill(0),left:l.tries,tilt:0,log:[],pick:false}},
   act(s,a,rnd=Math.random){
    if(a==='pick'){s.pick=!s.pick;return['ok']}
    if(a==='clear'){s.side.fill(0);s.tilt=0;return['ok']}
    if(a==='weigh'){const L=s.side.filter(v=>v===-1).length,Q=s.side.filter(v=>v===1).length;if(!s.left)return['deny:left'];if(!L||L!==Q)return['deny:even'];s.left--;s.tilt=s.side[s.odd]*s.sign;s.log.push([[...s.side],s.tilt]);if(!s.left)s.pick=true;return['weigh']}
    if(s.pick){if(a===s.odd)return['solved'];Object.assign(s,K.scale.init({n:s.n,tries:s.tries,heavy:s.heavy},rnd));return['wrong']}
    s.side[a]=s.side[a]===0?-1:s.side[a]===-1?1:0;s.tilt=0;return['ok']},
   // 지금까지의 결과와 맞는 [동전, 무거움 여부]
   cand:s=>seq_(s.n).flatMap(c=>(s.heavy?[1]:[1,-1]).map(g=>[c,g])).filter(([c,g])=>s.log.every(([d,t])=>d[c]*g===t)),
   plan(s){let best=null,bv=1e9;const c=K.scale.cand(s);for(let k=1;k<=s.n>>1;k++)for(let r=0;r<160;r++){const o=seq_(s.n).sort(()=>Math.random()-.5),d=Array(s.n).fill(0);o.slice(0,k).forEach(i=>d[i]=-1);o.slice(k,2*k).forEach(i=>d[i]=1);const n=[0,0,0];for(const[i,g]of c)n[d[i]*g+1]++;const v=Math.max(...n)*100+k;if(v<bv){bv=v;best=d}}return best},
   hint(s){const c=[...new Set(K.scale.cand(s).map(x=>x[0]))];return c.length===1||!s.left?{pick:c[0]}:{side:K.scale.plan(s)}}},
  // 맞물린 시계: 하나를 돌리면 띠로 이어진 시계도 세 시간씩 돈다. 모두 열두 시면 풀린다
  dial:{
   init:l=>{const s={n:l.at.length,at:l.at,belt:l.belt,v:Array(l.at.length).fill(0),spin:Array(l.at.length).fill(0),moves:0};l.mix.forEach(i=>K.dial.push(s,i));s.spin=[...s.v];return s},
   near:(s,i)=>[i,...s.belt.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[])],push(s,i){for(const j of K.dial.near(s,i)){s.v[j]=(s.v[j]+1)%4;s.spin[j]++}},
   act(s,i){K.dial.push(s,i);s.moves++;return s.v.every(v=>!v)?['solved']:['ok']},
   hint(s){let best=null;for(let k=1;k<4**s.n;k++){let q=k,sum=0;const p=seq_(s.n).map(()=>{const v=q%4;q=q/4|0;sum+=v;return v});if(best&&sum>=best.sum)continue;const v=[...s.v];p.forEach((c,i)=>K.dial.near(s,i).forEach(j=>v[j]+=c));if(v.every(x=>x%4===0))best={sum,p}}return best?best.p.findIndex(x=>x):-1}},
  // 상자 밀기: 상자는 밀 수만 있다
  push:{
   init(l){const g=l.map.map(r=>[...r]),w=Math.max(...g.map(r=>r.length)),s={w,h:g.length,wall:[],goal:[],box:[],me:0,back:[],face:2,void:[]};g.forEach((r,y)=>{for(let x=0;x<w;x++){const c=r[x]??' ',i=y*w+x;if(c==='#')s.wall.push(i);if(c===' ')s.void.push(i);if('.*+'.includes(c))s.goal.push(i);if('$*'.includes(c))s.box.push(i);if('@+'.includes(c))s.me=i}});return s},
   go(s,d){const st=[-s.w,1,s.w,-1][d],t=s.me+st;if(s.wall.includes(t))return null;const b=s.box.indexOf(t);if(b<0)return{me:t,box:s.box};if(s.wall.includes(t+st)||s.box.includes(t+st))return null;return{me:t,box:s.box.map((x,i)=>i===b?x+st:x),push:1}},
   act(s,d){if(d==='undo'){const o=s.back.pop();if(!o)return['deny'];s.me=o[0];s.box=o[1];return['ok']}const r=K.push.go(s,d);s.face=d;if(!r)return['deny'];s.back.push([s.me,s.box]);s.me=r.me;s.box=r.box;return s.box.every(b=>s.goal.includes(b))?['solved']:[r.push?'push':'ok']},
   solve(s,max=200000){const id=(m,b)=>m+':'+[...b].sort((a,c)=>a-c),q=[{me:s.me,box:s.box,p:null}],seen=new Set([id(s.me,s.box)]);for(let h=0;h<q.length&&h<max;h++){const n=q[h];for(let d=0;d<4;d++){const r=K.push.go({...s,me:n.me,box:n.box},d);if(!r)continue;const k=id(r.me,r.box);if(seen.has(k))continue;const z={...r,p:n,d};if(r.box.every(b=>s.goal.includes(b))){const o=[];for(let e=z;e.p;e=e.p)o.unshift(e.d);return o}
     // 구석에 박힌 상자는 버린다
     if(r.push&&r.box.some(b=>!s.goal.includes(b)&&(s.wall.includes(b-s.w)||s.wall.includes(b+s.w))&&(s.wall.includes(b-1)||s.wall.includes(b+1))))continue;seen.add(k);q.push(z)}}return null},
   hint(s){const p=K.push.solve(s);return p?p[0]:'undo'}},
  // 한붓 배달: 모든 길을 한 번씩만 지난다. 화살표가 있는 길은 한 방향으로만 간다
  route:{
   init:l=>({at:l.at,road:l.road,start:l.start??null,cur:l.start??null,used:[],back:[]}),
   via:(s,t)=>s.road.findIndex(([a,b,one],i)=>!s.used.includes(i)&&(a===s.cur&&b===t||!one&&b===s.cur&&a===t)),
   act(s,t){if(t==='undo'){const o=s.back.pop();if(!o)return['deny'];s.cur=o[0];s.used=o[1];return['ok']}if(s.cur==null){s.back.push([null,[]]);s.cur=t;return['ok']}const e=K.route.via(s,t);if(e<0)return['deny'];s.back.push([s.cur,s.used]);s.used=[...s.used,e];s.cur=t;return s.used.length===s.road.length?['solved']:['ok']},
   solve(s){const go=z=>{if(z.used.length===z.road.length)return[];for(const t of new Set(z.road.flatMap(([a,b])=>[a,b]))){const e=K.route.via(z,t);if(e<0)continue;const r=go({...z,cur:t,used:[...z.used,e]});if(r)return[t,...r]}return null};if(s.cur!=null)return go(s);for(const t of seq_(s.at.length)){const r=go({...s,cur:t});if(r)return[t,...r]}return null},
   hint(s){const r=K.route.solve(s);return r?r[0]:'undo'}}
 };
 const c_=CAST;
 // 장마다 세 단계. 문제를 바꾸려면 여기만 고치면 된다
 const LV={
  19:{kind:'pipe',how:'관을 누르면 돌아갑니다. 가운데에서 나온 빛이 모든 우편함에 닿게 이으세요.',lv:[{w:3,h:3,seed:11},{w:4,h:4,seed:5},{w:5,h:5,seed:23}]},
  20:{kind:'letter',how:'봉투를 고른 다음 주인을 누르세요. 봉투의 흔적과 사람들의 말을 맞춰 보면 답은 하나입니다.',lv:[
   {who:[c_.HEOM,c_.BAL,c_.OH,c_.SEO],env:{r:['소금기가 묻었다','우표 두 장'],b:['빵가루가 묻었다','우표 한 장'],g:['기름때가 묻었다','우표 한 장'],y:['아주 깨끗하다','우표 두 장']},ans:{[c_.HEOM]:'r',[c_.BAL]:'b',[c_.OH]:'y',[c_.SEO]:'g'},
    say:{[c_.HEOM]:'우표가 두 장 붙어 있었어. 빵가루? 그건 안 묻었던데.',[c_.BAL]:'기름때요? 에이, 그건 제 거 아니에요. 우표는 한 장이었고요.',[c_.OH]:'제 거는 깨끗했습니다. 뭐 묻은 거 하나도 없었어요.',[c_.SEO]:'저는 잘 못 봤어요. 남는 게 제 거겠죠, 뭐.'}},
   {who:[c_.LARK,c_.DIV,c_.TAN,c_.KIM],env:{r:['봉투가 두껍다','바닷물 자국'],b:['봉투가 얇다','바닷물 자국'],g:['봉투가 두껍다','한쪽이 구겨졌다'],y:['봉투가 얇다','한쪽이 구겨졌다']},ans:{[c_.LARK]:'b',[c_.DIV]:'g',[c_.TAN]:'r',[c_.KIM]:'y'},
    say:{[c_.LARK]:'바닷물 자국 있는 거. 섬에서 온 거니까.',[c_.DIV]:'내 거는 두꺼웠어. 들어 보니까 묵직하더라고.',[c_.TAN]:'구겨진 건 내 거 아니야. 그건 확실해.',[c_.KIM]:'제 거요? 라크 씨 거랑 두께가 똑같았어요.'}},
   {who:[c_.ROB,c_.KANG,c_.PARK,c_.KWAK],lie:1,env:{r:['우표 세 장','바닷물 자국'],b:['우표 한 장','바닷물 자국'],g:['우표 세 장','빵가루가 묻었다'],y:['우표 한 장','빵가루가 묻었다']},ans:{[c_.ROB]:'g',[c_.KANG]:'y',[c_.PARK]:'b',[c_.KWAK]:'r'},
    say:{[c_.ROB]:'우표가 세 장 붙어 있었습니다.',[c_.KANG]:'빵가루가 묻어 있었습니다. 점심 먹다가 받았거든요.',[c_.PARK]:'파란 인장이었던 것 같은데요…. 졸면서 봐서 자신은 없어요.',[c_.KWAK]:'강 차장 거랑 똑같은 게 묻어 있었어. 그거, 뭐지. 아무튼 그거.'}}]},
  21:{kind:'light',how:'거울을 누르면 방향이 바뀝니다. 등불의 빛을 모든 수정에 보내세요.',lv:[{map:["...##","..*..","..\\\\.",">../#"],flip:'111'},{map:["../*\\*",".#\\../","./#..#",">.../.",".....#"],flip:'111100'},{map:["..#*/*\\",".#.\\/.*","..#\\...","...\\...",">....\\.","##...\\/"],flip:'111110100'}]},
  23:{kind:'song',how:'오르골 소리를 듣고 같은 순서로 종을 치세요.',lv:[{seq:[0,2,4,2]},{seq:[2,4,3,1,2,0]},{seq:[0,2,1,3,4],rev:1}]},
  26:{kind:'scale',how:'동전을 누르면 왼쪽, 오른쪽, 내려놓기로 바뀝니다. 양쪽에 같은 수를 올려 달아 보세요.',lv:[{n:3,tries:1,heavy:1},{n:9,tries:2,heavy:1},{n:6,tries:3}]},
  27:{kind:'dial',how:'시계를 누르면 세 시간이 가고, 띠로 이어진 시계도 함께 갑니다. 모두 12시로 맞추세요.',lv:[{at:[[18,50],[50,50],[82,50]],belt:[[0,1],[1,2]],mix:[0,2,2]},{at:[[25,26],[75,26],[75,74],[25,74]],belt:[[0,1],[1,2],[2,3]],mix:[0,1,1,3]},{at:[[50,50],[20,22],[80,22],[80,78],[20,78]],belt:[[0,1],[0,2],[0,3],[0,4],[1,2]],mix:[0,1,3,3,4]}]},
  28:{kind:'push',how:'이웃한 칸을 누르거나 방향키로 움직여 상자를 모두 발판 위로 미세요. 상자는 당길 수 없습니다.',lv:[{map:["######","#---##","#----#","##$--#","##-@.#","######"]},{map:["#######","#--#@-#","#-$-$-#","#--#--#","#.-.-##","#######"]},{map:["#######","#-##.-#","#--$-$#","#-@$-.#","###---#","#----.#","#######"]}]},
  30:{kind:'route',how:'우편함을 차례로 눌러 모든 길을 한 번씩만 지나가세요. 화살표가 있는 길은 그 방향으로만 갈 수 있습니다.',lv:[
   {at:[[20,86],[80,86],[80,46],[20,46],[50,12]],road:[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3],[2,4],[3,4]]},
   {at:[[50,9],[14,33],[86,33],[50,52],[14,78],[86,78],[50,92]],road:[[0,1],[0,2],[1,3],[2,3],[1,4],[2,5],[3,4],[3,5],[4,6],[5,6],[1,2]]},
   {at:[[50,92],[16,76],[84,76],[9,40],[50,50],[91,40],[27,10],[73,10]],road:[[0,1],[0,2],[1,2],[1,3],[2,5],[1,4],[2,4],[3,6,1],[7,5,1],[4,6],[4,7],[0,4]],start:0}]}
 };
 // ── 미니게임용 문제 만들기 ── GEN[종류](난이도 0~2, 난수)는 init에 넣을 판을 돌려준다. 풀 수 있는 판만 만든다
 const pick=(a,r)=>a[Math.floor(r()*a.length)],mix=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
 // 사람마다 말투가 다르다. 0 반말, 1 존댓말, 2 ‘~습니다’
 const TONE={[c_.TAN]:0,[c_.HAK]:0,[c_.DIV]:0,[c_.BAL]:1,[c_.HEOM]:0,[c_.ROB]:2,[c_.LARK]:0,[c_.KIM]:1,[c_.PARK]:1,[c_.OH]:2,[c_.SEO]:1,[c_.KANG]:2,[c_.KWAK]:0,[c_.MORAN]:0,[c_.IJA]:1};
 const MARK=[['소금기가 묻었다','소금기'],['빵가루가 묻었다','빵가루'],['기름때가 묻었다','기름때'],['흙이 묻었다','흙'],['꽃잎이 붙었다','꽃잎']],STAMP=[['우표 한 장','한 장'],['우표 두 장','두 장'],['우표 세 장','세 장']];
 const ya=w=>(w.charCodeAt(w.length-1)-0xac00)%28?'이':'가';
 const TALK={
  both:(w,v)=>[[`${w} 묻어 있고, 우표 ${v}. 그거야.`],[`${w}${ya(w)} 묻어 있었고요, 우표는 ${v}이었어요.`],[`${w}${ya(w)} 묻어 있었고 우표는 ${v}이었습니다.`]],
  mark:w=>[[`${w} 묻어 있던 거. 그건 똑똑히 기억나.`,`${w} 묻은 거야. 받자마자 털었거든.`],[`${w}${ya(w)} 묻어 있었어요. 그건 확실해요.`,`받았을 때 ${w}${ya(w)} 묻어 있던데요. 털어 내긴 했는데.`],[`${w}${ya(w)} 묻어 있었습니다.`,`제 봉투에 ${w}${ya(w)} 묻어 있었습니다. 틀림없습니다.`]],
  nomark:w=>[[`${w}? 그런 건 안 묻었는데.`,`${w} 묻은 건 내 거 아니야.`],[`${w}요? 아니요, 제 거엔 없었어요.`,`${w} 묻은 건 제 거 아니에요.`],[`${w} 묻은 것은 제 것이 아닙니다.`,`${w}${ya(w)} 묻어 있지는 않았습니다.`]],
  stamp:w=>[[`우표가 ${w} 붙어 있었어.`,`우표 ${w}. 붙일 때 세어 봤거든.`],[`우표가 ${w} 붙어 있었어요.`,`우표는 ${w}이었고요. 다른 건 잘….`],[`우표가 ${w} 붙어 있었습니다.`,`우표는 ${w}이었습니다.`]],
  seal:w=>[[`${w} 인장이었어.`,`인장이 ${w}색이던데.`],[`${w} 인장이었던 것 같아요.`,`인장 색이 ${w}색이었어요.`],[`${w} 인장이었습니다.`,`인장은 ${w}색으로 기록되어 있습니다.`]],
  noseal:w=>[[`${w} 인장은 아니야. 그 색은 아니었어.`,`${w}색? 아니, 그거 말고.`],[`${w} 인장은 아니었어요.`,`${w}색은 아니에요. 그건 확실해요.`],[`${w} 인장은 아니었습니다.`,`${w}색은 아닙니다.`]],
  same:(n,w)=>{const f=/ (대리|과장|부장|차장|주임|선배)$/.test(n)||/^(탐정|잠수부|발명가|탐험가)$/.test(n)?n+'님':n==='학자'?'국장님':n+' 씨',m=n==='학자'?'국장님':n;return[[`${m} 거랑 ${w} 똑같았어.`,`${m} 거 봤는데, ${w} 내 거하고 같더라.`],[`${f} 거랑 ${w} 같았어요.`,`옆에 ${f} 거도 있었는데 ${w} 똑같던데요.`],[`${f} 봉투와 ${w} 같습니다.`,`${w} ${f} 것과 같았습니다.`]]}
 };
 const letterGen=(lv,r)=>{
  const sealName={r:'빨간',b:'파란',g:'초록',y:'노란'},say=(c,l)=>pick(l[TONE[c]],r);
  for(let guard=0;guard<4000;guard++){
   const who=mix(Object.keys(TONE).map(Number),r).slice(0,4),A=mix(MARK,r).slice(0,2),B=mix(STAMP,r).slice(0,2),keys=mix(['r','b','g','y'],r),env={},tr={};
   keys.forEach((k,i)=>{tr[k]=[i&1,i>>1];env[k]=[A[i&1][0],B[i>>1][0]]});const own=mix(keys,r),ans={};who.forEach((c,i)=>ans[c]=own[i]);
   // 말 하나: [참인지 보는 함수, 문장]
   const line=(c,i,truth)=>{const L=[],k=ans[c];for(const v of[0,1]){L.push([p=>tr[p[i]][0]===v,()=>say(c,TALK.mark(A[v][1]))],[p=>tr[p[i]][0]!==v,()=>say(c,TALK.nomark(A[v][1]))],[p=>tr[p[i]][1]===v,()=>say(c,TALK.stamp(B[v][1]))])}
     for(const s of keys)L.push([p=>p[i]!==s,()=>say(c,TALK.noseal(sealName[s]))]);if(lv!==1)for(const s of keys)L.push([p=>p[i]===s,()=>say(c,TALK.seal(sealName[s]))]);if(lv>1)for(const s of keys)L.push([p=>p[i]===s,()=>say(c,TALK.both(A[tr[s][0]][1],B[tr[s][1]][1]))]);
     if(lv)who.forEach((d,j)=>{if(j!==i)for(const t of[0,1])for(let q=0;q<2;q++)L.push([p=>tr[p[i]][t]===tr[p[j]][t],()=>say(c,TALK.same(PEOPLE[d][0],t?'우표 수가':'묻어 있던 게'))])});
     const ok=L.filter(([f])=>f(own)===truth);return pick(ok,r)},
    lie=lv>1?Math.floor(r()*4):-1,lines=who.map((c,i)=>line(c,i,i!==lie));
   if(lines.some(x=>!x))continue;const fits=perms(keys).filter(p=>lines.filter(([f])=>!f(p)).length===(lie>=0?1:0));if(fits.length!==1)continue;
   if(new Set(lines.map(l=>l[0].toString())).size<2)continue;
   return{who,env,ans,lie:lie>=0?1:0,say:Object.fromEntries(who.map((c,i)=>[c,lines[i][1]()]))}
  }
 };
 const lightGen=(lv,r)=>{
  const[w,h,m]=[[5,4,3],[6,5,5],[7,6,8]][lv];
  for(let guard=0;guard<4000;guard++){
   const g=Array.from({length:h},()=>Array(w).fill('.')),path=new Set(),sy=Math.floor(r()*h);g[sy][0]='>';let x=0,y=sy,d=1,left=1+Math.floor(r()*3),n=0,gem=0,run=[];path.add(sy*w);
   for(let k=0;k<80;k++){const X=x+D[d][0],Y=y+D[d][1];if(X<0||Y<0||X>=w||Y>=h||g[Y][X]==='>')break;x=X;y=Y;const i=y*w+x;
    if('/\\'.includes(g[y][x])){d=g[y][x]==='/'?[1,0,3,2][d]:[3,2,1,0][d];continue}
    if(--left<=0&&n<m&&!path.has(i)&&g[y][x]==='.'){const c=r()<.5?'/':'\\';g[y][x]=c;d=c==='/'?[1,0,3,2][d]:[3,2,1,0][d];n++;left=1+Math.floor(r()*3);run=[]}
    else if(g[y][x]==='.'&&!path.has(i))run.push(i);
    path.add(i);if(run.length&&r()<.4&&gem<2+lv+(lv>1)){const t=pick(run,r);g[t/w|0][t%w]='*';gem++;run=[]}}
   if(n<m||gem<2+lv)continue;
   const free=g.flatMap((q,Y)=>q.map((c,X)=>c==='.'&&!path.has(Y*w+X)?[X,Y]:null)).filter(Boolean);for(const[X,Y]of mix(free,r).slice(0,Math.floor(free.length*.45)))g[Y][X]=lv>1&&r()<.25?pick(['/','\\'],r):'#';
   const map=g.map(q=>q.join('')),all=map.join('').replace(/[^\/\\]/g,'').length,flip=[...Array(all)].map(()=>r()<.55?'1':'0').join(''),s=K.light.init({map,flip});
   if((flip.match(/1/g)||[]).length<2||K.light.trace(s).hit.size>gem-2+(lv<1))continue;return{map,flip}
  }
 };
 const routeGen=(lv,r)=>{
  const[n,L]=[[5,7],[7,11],[8,14]][lv];
  for(let guard=0;guard<6000;guard++){
   const at=[];for(let k=0;k<400&&at.length<n;k++){const p=[12+Math.floor(r()*76),14+Math.floor(r()*74)];if(at.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>27))at.push(p)}if(at.length<n)continue;
   const E=[];for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const[x,y]=at[a],[u,v]=at[b],l=Math.hypot(u-x,v-y);if(l>62)continue;if(at.some((q,i)=>{if(i===a||i===b)return false;const t=Math.max(0,Math.min(1,((q[0]-x)*(u-x)+(q[1]-y)*(v-y))/l/l));return Math.hypot(q[0]-x-t*(u-x),q[1]-y-t*(v-y))<12}))continue;
    // 같은 우편함에서 나가는 두 길이 너무 붙으면 헷갈린다
    const ang=(o,t)=>Math.atan2(at[t][1]-at[o][1],at[t][0]-at[o][0]);if(E.some(([c,d])=>[[a,b],[b,a]].some(([o,t])=>{const z=c===o?d:d===o?c:null;if(z==null)return false;const g=Math.abs(ang(o,t)-ang(o,z));return Math.min(g,2*Math.PI-g)<.45})))continue;E.push([a,b])}
   let c=Math.floor(r()*n);const start=c,used=new Set(),road=[];while(road.length<L){const o=E.map((e,i)=>i).filter(i=>!used.has(i)&&E[i].includes(c));if(!o.length)break;const i=pick(o,r);used.add(i);const t=E[i][0]===c?E[i][1]:E[i][0];road.push([c,t]);c=t}
   if(road.length<L||new Set(road.flat()).size<n)continue;
   if(lv>1)for(const e of mix(road,r).slice(0,3))e.push(1);
   return{at,road:mix(road,r).map(e=>e[2]||r()<.5?e:[e[1],e[0]]),...(lv>1?{start}:{})}
  }
 };
 const dialGen=(lv,r)=>{
  const[at,belts,k]=pick([[[[[18,50],[50,50],[82,50]],[[[0,1],[1,2]]],3],[[[50,24],[24,72],[76,72]],[[[0,1],[0,2]],[[0,1],[1,2]]],3]],[[[[25,26],[75,26],[75,74],[25,74]],[[[0,1],[1,2],[2,3]],[[0,1],[1,2],[1,3]]],5],[[[50,20],[20,60],[50,80],[80,60]],[[[0,1],[0,3],[1,2]],[[0,2],[1,2],[2,3]]],5]],[[[[50,50],[20,22],[80,22],[80,78],[20,78]],[[[0,1],[0,2],[0,3],[0,4],[1,2]],[[0,1],[0,2],[2,3],[3,4]],[[1,2],[2,3],[3,4],[4,0]]],7]]][lv],r);
  for(;;){const l={at,belt:pick(belts,r),mix:Array.from({length:k},()=>Math.floor(r()*at.length))};if(K.dial.init(l).v.filter(Boolean).length>1)return l}
 };
 const songGen=(lv,r)=>{const n=[4,6,5][lv]+Math.floor(r()*2),seq=[];while(seq.length<n){const v=Math.floor(r()*5);if(v===seq.at(-1)&&v===seq.at(-2))continue;seq.push(v)}return{seq,...(lv>1?{rev:1}:{})}};
 const GEN={
  pipe:(lv,r)=>{const[w,h]=[[4,3],[5,5],[7,7]][lv];return{w,h,seed:Math.floor(r()*1e9)}},letter:letterGen,light:lightGen,song:songGen,dial:dialGen,route:routeGen,
  scale:(lv,r)=>pick([[{n:3,tries:1,heavy:1},{n:4,tries:2,heavy:1},{n:6,tries:2,heavy:1}],[{n:8,tries:2,heavy:1},{n:9,tries:2,heavy:1},{n:12,tries:3,heavy:1}],[{n:5,tries:3},{n:6,tries:3},{n:7,tries:3},{n:8,tries:3}]][lv],r),
  push:(lv,r,not)=>{const l=PUSH[lv];let m;do m=pick(l,r);while(m===not&&l.length>1);return{map:m.split('/'),raw:m}}
 };
 // 상자 밀기 판. 풀리는지 미리 확인한 것만 모아 두었다. ‘/’가 줄바꿈
 const PUSH=[["#######/#-@-#-#/#-##-.#/#-$---#/##----#/#######","#######/##----#/#@-#$##/#-----#/##.---#/#######","######/#.---#/#-$-##/#$--##/#@.--#/######","#######/#-.---#/#-@#--#/#--#$-#/##----#/#######","#######/#--@#-#/#-#--.#/#-$---#/##----#/#######","#######/#-#--##/#---$##/#---@-#/#.----#/#######","#######/##--.-#/#-----#/#-$-#-#/#---@##/#######","######/#.-$.#/#----#/#-#$-#/##@-##/######","#######/#-----#/#--$--#/##$-.-#/#-+#--#/#######","#######/#---###/#@--.-#/#-$---#/#.--$-#/#######","#######/#.-#--#/#--$-##/#.--$@#/##-####/#######","#######/##-#--#/#-.-#-#/#---$-#/#-$-@.#/#######","#######/#----@#/##$-.-#/#-----#/#-----#/#######","#######/#---.##/#----##/#---$-#/#--##@#/#######","#######/#-.---#/#-@-$##/#-----#/##----#/#######","######/#---.#/#$--@#/#.$--#/##---#/######","#######/#@----#/#.-$--#/#-#$--#/#-#--.#/#######","#######/#-----#/##---##/#.-$#-#/#-.-$@#/#######","######/#--@##/#---##/##$--#/#--.-#/######","######/##---#/#.$-.#/#$---#/#---@#/######","#######/#----##/#.$$-##/#--#--#/#--+-##/#######","#######/#-----#/#----.#/#--$-##/#-@#--#/#######","######/#--.-#/#@.###/#-$$-#/#----#/######","#######/#--#--#/#.----#/#-$--##/##.-$@#/#######"],["#######/#-#-..#/#-----#/#-$-@-#/#-$---#/##----#/#######","#######/#-.---#/#---#-#/#--#--#/##--$-#/#@$--.#/#######","#######/#-@---#/#.----#/#----.#/#-$$--#/#-#---#/#######","#######/#---.-#/##@-$-#/#.--#-#/##-$#-#/##----#/#######","#######/##----#/#-$-#-#/#-$--.#/#@###.#/#######","#######/##----#/##---##/#--$#@#/#-.-$.#/#######","#######/#+--###/#-#$-.#/#-----#/#-$---#/#-#---#/#######","#######/##@#.-#/##$---#/#---$-#/#---#-#/#--.-##/#######","#######/#@##--#/#-##$-#/#----.#/#-$--##/#----.#/#######","#######/#---$+#/#--$-##/#-#-.-#/#-#---#/#######","#######/#-----#/#---$-#/#--##-#/#---.$#/#-###+#/#######","#######/#-----#/##-$$-#/#---#-#/#+--.-#/#######","#######/#--#--#/#-$##-#/#---$-#/#--.#-#/#.---@#/#######","#######/##----#/#@$---#/##$-###/#-.-.-#/#######","#######/#@---##/#-$#--#/#-$-.##/###---#/##-.--#/#######","#######/###--##/###-$##/#..---#/#--#$-#/##@#--#/#######","#######/#-----#/##--$-#/#--@-##/#.--$##/#--.--#/#######","#######/#-#.--#/#----##/#---+-#/#-$-$-#/#--##-#/#######","#######/#---.-#/#---.-#/#-$---#/##$@#-#/#----##/#######","#######/#-#-@.#/#-.-#-#/#--$$-#/#-----#/#######","#######/#---#-#/#@$#--#/#--.--#/##$---#/#--.#-#/#######","#######/#--#--#/##-@--#/#-.-#-#/#--$$-#/#.--#-#/#######","#######/##-#-.#/#-$--$#/#-----#/#.---@#/#-----#/#######","#######/#-----#/#--#$-#/#--@$-#/#-.-#-#/#---.-#/#######"],["########/###-#--#/#-#@$--#/#--#-$-#/#-$#.--#/#.----.#/########","########/#-#.#--#/#-----$#/##$--#-#/#---#@-#/#--.-$.#/########","########/#-.----#/#--$-$-#/##---#-#/#@$###-#/#-.-.#-#/########","########/#+#---.#/#---#$-#/#----$-#/#---.#$#/###----#/########","########/#----$.#/#----$@#/#-----##/#-#--$-#/#.#.--##/########","########/#.---$-#/#---#@-#/##$.#--#/#--.$--#/##-#---#/########","########/#------#/#$-----#/#-##-#.#/#.-$-@-#/#-.-$-##/########","########/#-----.#/###$#@-#/#-#----#/#-$-$..#/#----#-#/########","########/##----##/#-$-#--#/#-$---.#/#-$#--.#/#-@##.-#/########","#######/##----#/#.-#$##/#----.#/#-#--$#/#-.-$@#/#######","########/#--#.--#/#-###--#/#-$-$--#/#-@-.$-#/#.----##/########","########/###--.-#/#-##.--#/#--@---#/#-$$-$-#/#-.#-#-#/########","#######/#-#---#/#-@#$-#/##$$-.#/#-..--#/#-----#/#######","########/#------#/#-$#-#.#/#-$--.-#/##$-@.-#/#------#/########","########/##--.$@#/##---$##/#---.$-#/#--###-#/#----.-#/########","########/#-.--#@#/#.---$-#/#--.-#-#/##-$$#-#/#--#---#/########","########/#---#--#/#-.--$-#/#.--#--#/#-#-$$-#/#+#----#/########","#######/#---#-#/#-$$$-#/#-#--.#/#---.##/#---@.#/#######","########/#--#--.#/#--$$#-#/#--.-.-#/#-#$---#/#-#@#--#/########","########/#------#/##$----#/#@$--#-#/#-$#.--#/##--.-.#/########","########/#--##-##/#--$-$-#/#-$---.#/##-.-#-#/##--@-.#/########","########/##@.---#/####-#-#/#---$$.#/#--#-#$#/#.-----#/########","########/#-$--.-#/#--#-$-#/#--#-#.#/##--$--#/#-.#--@#/########","#######/##@#-##/#-$---#/##--#.#/#--$-.#/#--$-.#/#######"]];
 // ── 퍼즐 화면 ── html은 판을 한 번 그리고, paint는 바뀐 것만 고친다(움직임이 이어지게). 누르는 곳은 data-a, 힌트가 가리킬 곳은 data-h
 const im=(n,c='')=>`<img class="${c}" alt="" src="${art('q_'+n)}" draggable="false">`,cell=(s,i)=>`left:${i%s.w*100/s.w}%;top:${(i/s.w|0)*100/s.h}%;width:${100/s.w}%;height:${100/s.h}%`;
 const BASE=[['e',4],['i',5],['l',12],['t',14],['x',15]],kindOf=m=>{for(const[t,b]of BASE){let v=b;for(let r=0;r<4;r++){if(v===m)return[t,r];v=turn(v)}}};
 const SEAL={r:'빨간 인장',b:'파란 인장',g:'초록 인장',y:'노란 인장'},$a=(b,a)=>b.querySelector(`[data-a="${a}"]`),each=(b,q,f)=>b.querySelectorAll(q).forEach(f);
 const V={
  pipe:{html:s=>s.m.map((m,i)=>{const[t]=kindOf(m);return`<button type="button" class="pzCell" data-a="${i}" style="${cell(s,i)}" aria-label="${i%s.w+1}열 ${(i/s.w|0)+1}행 관"><span>${im('p_'+t+'0')}${im('p_'+t+'1','on')}</span>${i===s.src?im('p_s','src'):''}</button>`}).join(''),
   paint(b,s){const l=K.pipe.lit(s);s.r0??=s.m.map(m=>kindOf(m)[1]);s.m.forEach((_,i)=>{const e=$a(b,i);e.classList.toggle('lit',l.has(i));e.firstChild.style.transform=`rotate(${(s.r0[i]+s.rot[i])*90}deg)`})},hint:h=>`[data-a="${h}"]`},
  letter:{html:s=>`<div class="pzEnv">${Object.keys(s.env).map(e=>`<button type="button" data-a="e${e}" aria-label="${SEAL[e]}, ${s.env[e].join(', ')}">${im('env_'+e)}<span>${s.env[e].map(t=>`<i>${t}</i>`).join('')}</span></button>`).join('')}</div><div class="pzWho">${s.who.map(c=>`<button type="button" data-a="c${c}"><span class="ph">${Scn.bigFace(c)}</span><span class="tx"><b>${PEOPLE[c][0]}</b><q>${s.say[c]}</q></span><span class="slot"></span></button>`).join('')}</div>`,
   paint(b,s){const used=Object.values(s.to);for(const e in s.env){const x=$a(b,'e'+e);x.classList.toggle('on',s.sel===e);x.classList.toggle('used',used.includes(e))}s.who.forEach(c=>{const x=$a(b,'c'+c),v=s.to[c];x.classList.toggle('has',v!=null);x.lastChild.innerHTML=v?im('env_'+v):''})},
   act:a=>a==='go'?a:a[0]==='e'?{e:a[1]}:{c:+a.slice(1)},hint:(h,s)=>h==='go'?'[data-a=go]':s.sel===h.set?`[data-a=c${h.c}]`:`[data-a=e${h.set}]`,
   note:(s,ev)=>ev==='wrong'?`네 사람 가운데 ${s.last}명만 맞았습니다.`:ev==='deny'?(Object.keys(s.to).length<4&&s.sel==null?'먼저 건넬 것을 고르세요.':''):s.lie&&!s.tries&&!Object.keys(s.to).length?'네 사람 가운데 한 명은 잘못 기억하고 있습니다.':'',ctl:()=>[['go','건네기','primary']]},
  light:{html:s=>s.g.flatMap((r,y)=>r.map((c,x)=>{const i=y*s.w+x;return c==='#'?`<span class="pzCell pile" style="${cell(s,i)}">${im('pile')}</span>`:`<span class="pzCell fl" style="${cell(s,i)}"></span>`})).join('')+`<svg viewBox="0 0 ${s.w} ${s.h}" aria-hidden="true"><polyline class="g"/><polyline/></svg>`+s.g.flatMap((r,y)=>r.map((c,x)=>{const i=y*s.w+x;return s.m[i]?`<button type="button" class="pzCell mir" data-a="${i}" style="${cell(s,i)}" aria-label="${x+1}열 ${y+1}행 거울">${im('mirror')}</button>`:c==='>'?`<span class="pzCell" style="${cell(s,i)}">${im('lamp')}</span>`:c==='*'?`<span class="pzCell gem" data-g="${i}" style="${cell(s,i)}">${im('gem0')}${im('gem1','on')}</span>`:''})).join(''),
   paint(b,s){const t=K.light.trace(s),p=t.pts.map(([x,y])=>`${x+.5},${y+.5}`).join(' ');each(b,'polyline',e=>e.setAttribute('points',p));each(b,'[data-g]',e=>e.classList.toggle('lit',t.hit.has(+e.dataset.g)));for(const i in s.m)$a(b,i).firstChild.style.transform=`rotate(${s.m[i]==='/'?0:90}deg)`},hint:h=>`[data-a="${h}"]`},
  song:{html:s=>`<div class="pzBells">${seq_(5).map(i=>`<button type="button" data-a="${i}" style="--s:${1-i*.1}" aria-label="${i+1}번 종">${im('bell')}<b>${i+1}</b></button>`).join('')}</div><ol class="pzDots">${s.seq.map(()=>'<li></li>').join('')}</ol>`,
   paint(b,s){each(b,'.pzDots li',(e,i)=>e.classList.toggle('on',i<s.i))},hint:h=>`[data-a="${h}"]`,note:(s,ev)=>ev==='wrong'?'순서가 달랐습니다. 처음부터 다시 쳐 보세요.':s.rev?'이번에는 들은 순서의 반대로 치세요.':'',ctl:()=>[['play','다시 듣기','']]},
  scale:{html:s=>`<div class="pzScale"><div class="post">${im('post')}</div><div class="arm">${im('beam')}</div><div class="pan l">${im('pan')}<div></div></div><div class="pan r">${im('pan')}<div></div></div></div><div class="pzCoins">${seq_(s.n).map(i=>`<button type="button" data-a="${i}" aria-label="${i+1}번 동전">${im('coin')}<b>${i+1}</b></button>`).join('')}</div><ol class="pzLog"></ol>`,
   paint(b,s){const g=s.tilt*9;b.querySelector('.arm').style.transform=`rotate(${g}deg)`;each(b,'.pan',(e,k)=>{const d=k?1:-1;e.style.transform=`translateY(${d*g*1.05}%)`;e.lastChild.innerHTML=s.side.map((v,i)=>v===d?`<span>${im('coin')}<b>${i+1}</b></span>`:'').join('')});s.side.forEach((v,i)=>{const e=$a(b,i);e.classList.toggle('up',!!v&&!s.pick);e.classList.toggle('pick',s.pick)});
    b.querySelector('.pzLog').innerHTML=s.log.map(([d,t])=>{const q=k=>d.flatMap((v,i)=>v===k?[i+1]:[]).join(' ');return`<li><span>${q(-1)}</span><b>${t<0?'무거움':t?'가벼움':'같음'}</b><span>${q(1)}</span></li>`}).join('')},
   act:a=>isNaN(a)?a:+a,hint(h,s,b){if(h.pick!=null)return s.pick?`[data-a="${h.pick}"]`:'[data-a=pick]';const i=s.want?.log===s.log.length?s.want.side.findIndex((v,k)=>v!==s.side[k]):-1;if(s.want?.log!==s.log.length){s.want={log:s.log.length,side:h.side};return V.scale.hint(h,s,b)}return i<0?'[data-a=weigh]':`[data-a="${i}"]`},
   note:(s,ev)=>ev==='wrong'?'진짜 동전이었습니다. 동전을 섞어 다시 시작합니다.':ev==='deny:even'?'양쪽에 같은 수의 동전을 올려야 합니다.':s.pick?'가짜라고 생각하는 동전을 누르세요.':s.heavy?'가짜는 진짜보다 무겁습니다.':'가짜가 무거운지 가벼운지 모릅니다.',
   ctl:s=>[['weigh',`달아 보기 <em>${s.left}번</em>`,s.pick?'':'primary',!s.left||s.pick],['clear','모두 내리기','',s.pick],['pick',s.pick&&s.left?'다시 달기':'가짜 고르기',s.pick?'primary':'',s.pick&&!s.left]]},
  dial:{html:s=>`<svg viewBox="0 0 100 100" aria-hidden="true">${s.belt.map(([a,b])=>`<line x1="${s.at[a][0]}" y1="${s.at[a][1]}" x2="${s.at[b][0]}" y2="${s.at[b][1]}"/>`).join('')}</svg>`+s.at.map(([x,y],i)=>`<button type="button" class="pzDial" data-a="${i}" style="left:${x}%;top:${y}%" aria-label="${i+1}번 시계">${im('dial')}<i></i></button>`).join(''),
   paint(b,s){s.v.forEach((v,i)=>{const e=$a(b,i);e.classList.toggle('ok',!v);e.querySelector('i').style.transform=`rotate(${s.spin[i]*90}deg)`;e.setAttribute('aria-label',`${i+1}번 시계, ${v*3||12}시`)})},hint:h=>`[data-a="${h}"]`,ctl:()=>[['reset','처음부터','']]},
  push:{html:s=>seq_(s.w*s.h).map(i=>`<button type="button" class="pzCell ${s.wall.includes(i)?'wall':'fl'}" data-a="${i}" ${s.wall.includes(i)?'disabled':''} style="${cell(s,i)}" aria-label="${i%s.w+1}열 ${(i/s.w|0)+1}행">${s.goal.includes(i)?im('goal'):''}</button>`).join('')+s.box.map(()=>`<span class="pzBox" style="width:${100/s.w}%;height:${100/s.h}%">${im('crate0')}${im('crate1','on')}</span>`).join('')+`<img class="pzMe" alt="나" style="width:${100/s.w}%">`,
   paint(b,s){each(b,'.pzBox',(e,k)=>{const i=s.box[k];e.style.left=i%s.w*100/s.w+'%';e.style.top=(i/s.w|0)*100/s.h+'%';e.classList.toggle('lit',s.goal.includes(i))});const m=b.querySelector('.pzMe');m.style.left=s.me%s.w*100/s.w+'%';m.style.top=((s.me/s.w|0)+.92)*100/s.h+'%'},
   // 같은 줄이면 그쪽으로 한 칸
   act(a,s){if(a==='undo')return a;const x=a%s.w-s.me%s.w,y=(a/s.w|0)-(s.me/s.w|0);return!x===!y?null:y<0?0:x>0?1:y>0?2:3},keys:{ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3},
   hint:(h,s)=>h==='undo'?'[data-a=undo]':`[data-a="${s.me+[-s.w,1,s.w,-1][h]}"]`,note:(s,ev,h)=>h==='undo'?'상자가 막혔습니다. 되돌려 보세요.':'',ctl:s=>[['undo','되돌리기','',!s.back.length],['reset','처음부터','',!s.back.length]]},
  route:{html:s=>`<svg viewBox="0 0 100 100" aria-hidden="true">${s.road.map(([a,b,one],i)=>{const[x,y]=s.at[a],[u,v]=s.at[b],mx=(x+u)/2,my=(y+v)/2,r=Math.atan2(v-y,u-x)*180/Math.PI;return`<g data-r="${i}"><line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>${one?`<path d="M-2.6-3.2 3.4 0-2.6 3.2z" transform="translate(${mx} ${my}) rotate(${r})"/>`:''}</g>`}).join('')}</svg>`+s.at.map(([x,y],i)=>`<button type="button" class="pzStop" data-a="${i}" style="left:${x}%;top:${y}%" aria-label="${i+1}번 우편함">${im('box0')}${im('box1','on')}</button>`).join('')+'<img class="pzMe" alt="나">',
   paint(b,s){each(b,'[data-r]',(e,i)=>e.classList.toggle('on',s.used.includes(i)));s.at.forEach((_,i)=>{const e=$a(b,i);e.classList.toggle('can',s.cur==null||K.route.via(s,i)>=0);e.classList.toggle('lit',s.cur===i||s.used.some(r=>s.road[r].includes(i)))});const m=b.querySelector('.pzMe');m.hidden=s.cur==null;if(s.cur!=null){m.style.left=s.at[s.cur][0]+'%';m.style.top=s.at[s.cur][1]+'%'}},
   hint:h=>h==='undo'?'[data-a=undo]':`[data-a="${h}"]`,note:(s,ev,h)=>h==='undo'?'이 길로는 남은 길을 다 지날 수 없습니다. 되돌려 보세요.':s.cur==null?'출발할 우편함을 누르세요.':`남은 길 ${s.road.length-s.used.length}개`,ctl:s=>[['undo','되돌리기','',!s.back.length],['reset','처음부터','',!s.back.length]]}
 };
 return{K,LV,V,rng,GEN,PUSH}
})();
// ═══ ch2.js ═══
// 챕터2 ‘일 분 늦은 사람’(31~55장)의 이야기와 퍼즐. 화면 진행은 scenario.js가 맡는다.
// 앞의 STORY는 dlg/conv4.py가 만든다. 말투 메모는 story.js 맨 위에 있다. 새 인물은 다음과 같다.
//  재하   서른. 조용한 존댓말. 연우에게는 반말. 슬플 때 딴소리를 한다. / 연우 농담으로 넘긴다. 나이가 들수록 말이 짧아지고 편해진다.
//  내일   어릴 때는 퉁명스러운 반말, 커서는 연우를 닮은 존댓말. / 백 반장 쉰 넘은 현장 아저씨. / 문 조사관 ‘~습니다’. 감정을 규정 뒤에 숨긴다.
Object.assign(CAST,{JAEHA:25,YEON:26,YEON34:27,YEON47:28,YEON61:29,NAE:30,NAE2:31,BAN:32,JOSA:33});
PEOPLE.push(['재하','부두 뒤 시계방','시계 수리공'],['연우','시간 연락선','새벽호 통신사'],['연우','증기문명','서른네 살'],['연우','증기문명','마흔일곱 살'],['연우','증기문명','예순한 살'],['내일','증기문명','문 앞에서 자던 아이'],['내일','증기문명','연우의 딸'],['백 반장','시간 연락선','선착장 반장'],['문 조사관','시간범죄 수사국','감찰과']);
Object.assign(FACTION,{'부두 뒤 시계방':'#c9a24a','시간 연락선':'#5f9fc0','증기문명':'#d8864a'});
(()=>{
 const {ME,TAN,HAK,BAL,HEOM,LARK,KIM,OH,REN,SEO,KANG,KWAK,MORAN,IJA,WON,JAEHA,YEON,YEON34,YEON47,YEON61,NAE,NAE2,BAN,JOSA}=CAST,R={far:'무전'};
Object.assign(STORY,{
 31:{name:'반송된 편지',place:'부두 뒤 시계방',bg:'c2shop.jpg',who:[JAEHA],
  about:'돌아온 편지를 들고 시계 수리공이 찾아왔다. 하룻밤 사이에 결혼할 사람이 사라졌다고 한다.',
  got:['연우의 시계는 아직 가고 있습니다.','그런데 바늘이 너무 빨리 돕니다.'],
  q:['바깥 톱니 맞추기','물린 톱니 맞추기','짝시계 살리기'],
  open:[[null,'시간 우편국, 아침. 국장이 커피를 쏟았다.',{bg:'era7_0'}],[HAK,'이거 봐라. 어제도 쏟고 오늘도 쏟고.'],[IJA,'손님 오셨어요. 저기, 아까부터 서 계시던데요.'],[null,'문 앞에 한 남자가 서 있다. 손에 편지를 한 통 들었다.',{sfx:'open'}],
   [JAEHA,'저… 이거 보낸 건데 돌아와서요. 주소는 맞거든요.'],[ME,'한번 볼게요. ‘새벽호 통신실, 서연우’. 어, 반송 도장이 찍혔네요. ‘받는 사람 없음’.'],[JAEHA,'없을 리가 없는데. 어제 배 탔어요. 제가 봤어요.',{emo:'worry'}],[ME,'혹시 배에 직접 물어보셨어요?'],
   [JAEHA,'물어봤죠. 그런 사람 없대요. 제가 연우 배 타는 걸 삼 년을 봤는데.'],[JAEHA,'…아, 제가 말을 너무 빨리했죠. 잠을 못 자서.',{emo:'down'}],
   {ask:[['일단 앉으세요. 차 드릴까요?',[JAEHA,'아니요, 괜찮아요. 가게를 열어 놓고 왔어요.']],
    ['연우 씨랑은 어떤 사이세요?',[JAEHA,'결혼할 사람이요. 다음 달에. 아, 이제 삼 주 남았네.']]]},
   [ME,'저희가 한번 찾아볼게요. 가게가 어디세요?'],[JAEHA,'부두 뒤에 시계방이요. 간판이 작아서 잘 안 보여요.'],[null,'시계방. 벽마다 시계가 걸려 있다. 그런데 전부 멈춰 있다.',{bg:'c2shop.jpg'}],[ME,'와, 많다. 근데 다 섰네요?',{emo:'shock'}],
   [JAEHA,'네. 어젯밤 열두 시에 한꺼번에 섰어요. 저도 이런 건 처음 봐요.'],[ME,'이건 뭐예요? 여기 두 개만 케이스가 똑같은데.'],[JAEHA,'아, 그거 제가 만든 거예요. 연우 하나, 저 하나. 둘이 같이 가요. 하나를 돌리면 다른 하나도 돌아요.',{emo:'smile'}],[JAEHA,'연우가 맨날 늦거든요. 자기 시계가 느려서 그렇대요. 그래서 만들어 줬는데.'],
   [ME,'그래서 이제 안 늦으세요?'],[JAEHA,'아니요. 그래도 늦어요. 저는 십 분 먼저 나가 있고요.',{emo:'smile'}],[ME,'그럼 매번 기다리시는 거네요.'],[JAEHA,'에이, 나도 방금 왔다고 하면 돼요. 연우도 거짓말인 거 다 알아요.'],
   [JAEHA,'…근데 어제는 제가 늦었어요. 딱 일 분.',{emo:'down'}],[ME,'일 분이요?'],[JAEHA,'네. 저 약속에 늦은 적이 없거든요. 진짜로 한 번도. 어제 처음이었어요.'],[JAEHA,'이 시계만 가면 연우 시계가 몇 시인지 알 수 있어요. 톱니를 맞춰야 되는데 손이 떨려서 안 되네요.'],
   [ME,'제가 돌려 볼게요. 옆에서 알려 주세요.']],
  mid:[[[JAEHA,'네, 거기요. 홈이 위로 한 줄이 되게. 어, 잘하시네요.'],[ME,'저 원래 이런 거 못하는데요.',{emo:'smile'}],[JAEHA,'안쪽 거 하나 더 있어요. 그건 바깥 거랑 같이 돌아요.']],
   [[null,'시계 속에서 작은 소리가 난다.',{sfx:'draw'}],[JAEHA,'잠깐만요. 지금 간 거 같은데. 하나만 더요.',{emo:'shock'}]]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'째깍. 초침이 움직인다. 온 가게에서 그 시계 하나만 간다.',{sfx:'honor'}],[ME,'간다! 가요!',{emo:'smile'}],[JAEHA,'네. 가네요. …어.'],[ME,'왜요?'],
   [JAEHA,'바늘이 너무 빨라요.',{emo:'shock'}],[null,'분침이 눈에 보이게 돈다. 시침도 따라 돈다. 한 바퀴, 두 바퀴.',{cam:'in'}],[JAEHA,'이거 연우 시계가 가는 거예요. 지금 연우 있는 데가 이렇게 가고 있는 거예요.',{emo:'worry'}],[ME,'그럼 살아 계신 거네요?'],
   [JAEHA,'그렇죠. 차고 있으니까 가는 거죠. 태엽을 누가 감아 주니까.'],[JAEHA,'…근데 벌써 하루가 지났는데. 거기는 하룻밤에 하루가 더 간 거예요. 아니, 며칠이.',{emo:'down'}],[ME,'선착장부터 가 봐요. 타신 게 맞으면 기록이 있을 거예요.'],[JAEHA,'저도 갈게요. 아, 근데 문을….'],
   [ME,'문은 제가 닫을게요. 먼저 나가 계세요.'],[JAEHA,'…네. 그건 제가 잘해요.',{emo:'smile'}]]},
 32:{name:'마흔두 번째 사람',place:'시간 연락선 선착장',bg:'c2pier.jpg',who:[BAN],
  about:'승객 명단에 연우의 이름이 없다. 물에 젖은 승선표를 주인에게 맞춰 봐야 한다.',
  got:['새벽호에는 마흔두 명이 탔습니다.','연우는 마지막까지 통신실에 남아 있었습니다.'],
  q:['먼저 내린 사람들','구명정에 탄 사람들'],
  open:[[null,'시간 연락선 선착장. 새벽호가 옆구리가 찌그러진 채로 묶여 있다.',{bg:'c2pier.jpg'}],[ME,'배가 왜 저래요? 어제 사고 났어요?',{emo:'shock'}],[BAN,'사고 아닙니다. 물결이 좀 있었어요. 다들 무사하니까 돌아가세요.',{emo:'stern'}],[JAEHA,'반장님, 저예요. 연우 여기 있죠? 어제 근무였잖아요.'],
   [BAN,'…재하 씨. 그 얘기는 어제도 했잖아.'],[BAN,'명단에 없어요. 어제 탄 사람은 마흔한 명이고, 마흔한 명 다 내렸어. 연우 씨는 없어.'],[JAEHA,'제가 봤다니까요. 배가 막 떨어지는데 난간에 서 있었어요. 노란 목도리 하고.'],[ME,'저기, 그 명단 저희가 봐도 돼요?'],
   [BAN,'안 되죠, 그거를.'],[ME,'우편국에서 왔는데요. 수신인 확인이에요.'],[BAN,'…그거는 되죠.'],[null,'반장이 물에 젖은 승선표를 한 뭉치 꺼낸다. 이름이 다 번졌다.',{sfx:'draw'}],
   [HEOM,'아이고, 다 젖었네. 이거 누구 건지 맞춰야 되겠다. 타신 분들한테 물어보자. 아직 안 가신 분들 있어.'],[ME,'표에 묻은 걸 보면 알 수 있을 것 같아요. 한 분씩 여쭤볼게요.']],
  mid:[[[OH,'저는 그 배에서 구명정을 탔습니다. 방송이 나와서요. ‘왼쪽 말고 오른쪽 줄 서세요’ 하고.'],[ME,'방송이요? 누가 하셨어요?'],[OH,'글쎄요. 여자분이었습니다. 목소리가 차분했어요. 농담도 하시고.'],[JAEHA,'농담이요? 뭐라고 했는데요?',{emo:'shock'}],
   [OH,'‘뛰지 마세요, 저도 안 뛰고 있어요’라고 했습니다.'],[JAEHA,'…연우예요. 걔 맨날 그래요.',{emo:'down'}]]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'표를 다 맞췄다. 마흔한 장에 마흔한 명. 그런데 맨 밑에 한 장이 남는다.'],[ME,'어, 이거 하나 남는데요. ‘승무원’. 이름 있는 데가 찢어졌어요.'],[JAEHA,'주세요. …이거 연우 글씨예요. ‘ㅇ’을 이렇게 써요. 끝이 삐쳐요.'],[HEOM,'반장님. 마흔두 명 탔네요.',{emo:'stern'}],
   [BAN,'…….',{emo:'down'}],[BAN,'위에서 명단에서 빼라고 했어요. 한 명이라도 없어지면 회사 문 닫는다고. 나도 식구가 있고….'],[JAEHA,'연우 어디 있어요.'],[BAN,'몰라요. 진짜 몰라. 자정에 갑자기 큰 물결이 와서 배가 확 기울었어. 연우 씨가 방송으로 사람들 다 내려보냈어요. 자기는 통신실에 있는다고.'],
   [BAN,'마지막 구명정이 떨어지고 나서 보니까… 통신실이 통째로 없더라고. 뜯겨 나갔어.',{emo:'down'}],[null,'재하가 아무 말도 안 한다. 난간을 잡은 손이 하얗다.',{cam:'in'}],[JAEHA,'거기 제 자리도 있었어요. 어제 같이 타기로 했거든요.',{emo:'down'}],[JAEHA,'제가 늦어서 못 탄 거예요.']]},
 33:{name:'끊긴 주파수',place:'새벽호 갑판',bg:'c2pier.jpg',who:[BAL],
  about:'통신실이 뜯겨 나간 자리에서 신호가 잡힌다. 손잡이 세 개로 물결을 포개야 들린다.',
  got:['연우의 목소리를 찾았습니다.','저쪽에서는 벌써 일 년이 지났습니다.'],
  q:['잡음 걷어 내기','놓친 신호 다시 잡기','마지막 방송 듣기'],
  open:[[null,'밤. 새벽호 갑판. 통신실이 있던 자리에 전선만 삐져나와 있다.',{bg:'c2pier.jpg'}],[BAL,'수신기는 살아 있어요. 어, 이거 좋은 건데. 아, 죄송해요. 지금 그런 말 할 때가 아니죠.'],[JAEHA,'괜찮아요. 연우도 좋은 거라고 자랑했어요.'],[BAL,'통신실이 떨어져 나가면서 다른 시대로 밀려간 것 같아요. 저쪽에서 뭘 보내고 있으면 여기서 들릴 거예요. 주파수만 맞추면요.'],
   [ME,'뭘 돌리면 돼요?'],[BAL,'손잡이가 세 개예요. 물결 높이, 촘촘한 정도, 밀린 정도. 화면에 흐린 선이 저쪽 신호거든요. 거기에 포개세요.'],[JAEHA,'…연우가 하는 거 많이 봤는데. 이걸 이렇게 하는구나.']],
  mid:[[[null,'지지직. 잡음 사이로 소리가 하나 섞인다.',{sfx:'select'}],[YEON,'…호, 새벽호 통신실입니다. 들리면 아무나 대답해 주세요….',R],[JAEHA,'연우야! 연우야, 나야! 들려?',{emo:'shock'}],[BAL,'이쪽 말은 안 가요. 받기만 돼요. 아, 끊긴다. 다시 맞춰 주세요, 빨리요!',{emo:'worry'}]],
   [[YEON,'…여기 어디인지 모르겠어요. 굴뚝이 많아요. 추워요. 목도리 하고 있어서 다행이다….',R],[YEON,'재하야, 이거 듣고 있으면… 아니다. 이거 녹음되는 거지. 업무용인데.',R],[JAEHA,'…….',{emo:'down'}],[ME,'한 번만 더 맞추면 될 것 같아요. 조금만요.']]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[YEON,'…오늘로 삼백육십오 일째입니다. 배터리가 거의 다 됐어요.',R],[ME,'삼백육십오 일이요? 어젯밤인데?',{emo:'shock'}],[YEON,'일 년 동안 매일 했는데 대답이 없네요. 하긴, 나라도 이렇게 오래된 채널은 안 듣겠다.',R],[YEON,'재하야. 그날 네가 일 분만 늦어서 다행이야. 나 그거 매일 생각해.',R],
   [null,'재하가 수신기에 귀를 댄다.',{cam:'in'}],[YEON,'밥 먹고 다녀. 끊을게.',R],[null,'뚝. 그 뒤로는 아무 소리도 안 난다.',{sfx:'deny'}],[BAL,'…전지가 나간 것 같아요.',{emo:'down'}],
   [JAEHA,'다행이라니. 뭐가 다행이야.'],[JAEHA,'배달원님. 굴뚝이 많고 추운 데가 어디예요? 저 거기로 가야 돼요.',{emo:'worry'}],[ME,'증기문명일 거예요. 근데 재하 씨는 못 가요. 워프는 면허가 있어야 돼서.'],[JAEHA,'그럼 편지는요. 편지는 되죠?'],
   [ME,'네. 그건 돼요. 제가 갖다드릴게요.',{emo:'stern'}]]},
 34:{name:'이겨 줬으면 해서',place:'선착장 철문 앞',bg:'c2pier.jpg',who:[BAN],
  about:'회사가 뱃길을 막았다. 문지기는 백 반장이다. 져 주지는 못한다고 한다.',
  got:['증기문명으로 가는 뱃길이 열렸습니다.','연우의 도시락통을 맡았습니다.'],
  match:1,foes:['백 반장'],looks:[32],levels:['normal'],last:5,aim:'백 반장 이기기',goal:'5라운드가 끝났을 때 백 반장보다 점수가 높으면 이깁니다.',rule:'안개 낀 시대에서는 그 라운드 동안 투자할 수 없습니다.',
  barks:{my:[HEOM, '좋아, 하나 잡았다! 계속 밀어!'],his:'거기는 옛날부터 내 자리예요.',chg:[HEOM, '오, 바뀌었다. 안개도 걷히나?'],lost:[HEOM, '괜찮아? 안개에서 길 잃었어?'],mid:[[BAN, '살살 해요. 아니, 살살 하지 마요.'],[HEOM, '밀리고 있어. 안개 없는 데로 가자.']],last:[[BAN, '마지막이네. 문 열 준비 할까.'],[HEOM, '한 라운드 남았어! 아직 돼!']]},
  before:()=>[[null,'선착장 문이 닫혀 있다. 백 반장이 의자를 하나 놓고 앉아 있다.',{bg:'c2pier.jpg'}],[BAN,'미안한데 못 지나가요. 증기문명 가는 뱃길, 어제부터 막았어.'],[ME,'저희 편지만 전해 드리고 올 건데요.'],[BAN,'그게 문제지. 그쪽에 사람이 있는 걸 알면 찾으러 가야 되잖아. 찾으러 가면 사고가 난 게 되고.'],
   [ME,'사고 났잖아요.',{emo:'stern'}],[BAN,'…났지.',{emo:'down'}],[BAN,'나는 그날 마지막 구명정에 탔어요. 연우 씨가 나보고 먼저 가라고 했어. 반장님 무릎 안 좋으시잖아요, 하면서.'],[BAN,'그래서 내가 여기 앉아 있는 거야. 누가 와서 나 좀 이겨 줬으면 해서.'],
   [ME,'네?'],[BAN,'규정이 그래. 시간선 판에서 지면 문 열어 줘야 돼. 봐주지는 못해요. 위에서 기록을 봐.'],[HEOM,'안개 조심해. 라운드마다 시대 하나가 안개에 덮이는데, 거기는 그동안 투자가 안 돼.']],
  win:[[BAN,'졌네. 허, 제대로 졌어.'],[BAN,'고마워요. 문 열게.',{emo:'smile'}],[null,'철문이 올라간다. 그 뒤로 뱃길에 불이 하나씩 들어온다.',{sfx:'open'}],[BAN,'저기, 이것 좀 같이 갖다줘요. 연우 씨 도시락통이야. 그날 두고 갔더라고. 씻어 놨어.'],
   [ME,'네. 꼭 드릴게요.'],[BAN,'그리고… 미안하다고. 아니다, 그건 내가 나중에 직접 할게.',{emo:'down'}]],
  lose:[[BAN,'안 되겠네. 한 판 더 합시다.'],[ME,'또 해도 돼요?'],[BAN,'되지. 나 오늘 야근이야. 이길 때까지 해요.']]},
 35:{name:'굴뚝 많은 데',place:'증기문명의 골목',bg:'c2steam.jpg',who:[YEON],
  about:'주소는 ‘굴뚝 많은 데, 노란 목도리’가 전부다. 골목마다 뜨거운 김이 솟는다.',
  got:['연우에게 첫 편지를 전했습니다.','목도리는 재하가 떠 준 것입니다.'],
  q:['과일 파는 사람 찾기','굴뚝 두 개 있는 집 찾기'],
  open:[[null,'증기문명. 골목마다 하수구에서 뜨거운 김이 솟는다. 편지에 적힌 주소는 ‘굴뚝 많은 데, 노란 목도리’가 전부다.',{bg:'c2steam.jpg'}],[ME,'와, 앞이 하나도 안 보여. 이걸 어떻게 찾아.'],[KWAK,'주소가 이래도 가긴 가야지. 나 신입 때는 ‘바다 옆’이라고만 적힌 것도 배달했어.'],[ME,'찾으셨어요?'],
   [KWAK,'아니. 바다가 너무 많더라고.'],[KWAK,'김 올라오는 거 잘 봐. 한 번 쉬고 한 번 뿜어. 뿜을 때 밟으면 홀랑 익는다.']],
  say:{mail:[[null,'시장에서 과일 파는 사람이 있다. 노란 목도리를 물어보니 골목 끝을 가리킨다.',{sfx:'draw'}],[ME,'사과를 매주 하나씩 사 가신대요. 두 개는 비싸다고.'],[KWAK,'저기 굴뚝 두 개 있는 집이래. 얼른 가자.']]},
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'문을 두드린다. 한참 있다가 문이 조금 열린다.',{sfx:'open'}],[YEON,'누구세요? 방세는 금요일에 드린다고 했는데.'],[ME,'우편국에서 왔어요. 서연우 님 맞으세요?'],[YEON,'…네? 어디요?',{emo:'shock'}],
   [ME,'시간 우편국이요. 편지 왔어요. 한재하 님이 보내셨어요.'],[null,'연우가 편지를 받는다. 봉투를 뒤집어 보고, 다시 앞으로 돌려 본다.',{cam:'in'}],[YEON,'이거… 이거 재하 글씨 맞는데.'],[YEON,'잠깐만요. 저 이거 그냥 여기서 봐도 돼요?',{emo:'worry'}],
   [null,'편지는 한 장이다. 연우가 읽다가 웃는다. 그러다가 다시 처음부터 읽는다.'],[YEON,'‘어제는 미안. 내가 늦었어’래요. 어제래, 어제.',{emo:'smile'}],[YEON,'저 여기서 일 년 있었는데.',{emo:'down'}],[ME,'거기는 하루 지났어요. 두 군데 시간이 다르게 가요.'],
   [YEON,'아… 그럼 얘는 아직 하루밖에 안 기다렸구나. 다행이다.'],[YEON,'저 답장 써도 돼요? 금방 쓸게요. 아, 근데 뭐부터 쓰지. 일 년 치를 어떻게 써.'],[ME,'천천히 쓰세요. 기다릴게요.',{emo:'smile'}],[YEON,'안 돼요, 저 천천히 하면 진짜 늦어요. 재하한테 물어보세요.',{emo:'smile'}],
   [null,'연우가 눈을 비비고 연필을 깎는다. 목도리 한쪽 끝이 삐뚤삐뚤하다.'],[YEON,'이거요? 재하가 떠 준 거예요. 코를 빼먹어서 이 모양이에요. 풀어서 다시 뜬다는 걸 제가 못 풀게 했어요.']]},
 36:{name:'스물세 통',place:'시계방과 연우의 방',bg:'c2shop.jpg',who:[IJA],
  about:'한꺼번에 주면 안 되는 편지들이 있다. 어떤 순서로 읽어야 할지 정해야 한다.',
  got:['편지 스물세 통을 전했습니다.','연우는 하룻밤 사이에 다섯 살을 더 먹었습니다.'],
  q:['앞의 여섯 통','뒤의 여섯 통'],
  open:[[null,'시계방. 재하가 답장을 세 번째 읽는다.',{bg:'c2shop.jpg'}],[JAEHA,'연우가 저보고 삼촌 같대요. 편지를 이렇게 쓰는 사람이 어디 있냐고.',{emo:'smile'}],[ME,'뭐라고 쓰셨는데요?'],[JAEHA,'‘안녕하십니까’로 시작했는데요.'],
   [ME,'아….'],[JAEHA,'이번엔 좀 다르게 썼어요. 제 것도 있고, 연우 어머니 거랑, 배 사람들 거랑. 소식 듣고 다들 써 왔어요.'],[IJA,'스물세 통이요. 근데 이걸 한꺼번에 드리면 안 될 것 같아서요. 순서가 있어야 돼요.'],[ME,'순서요?'],
   [IJA,'네. 어머님 편찮으신 얘기가 있는데 그걸 맨 먼저 읽으시면 좀…. 저 은행에서도 나쁜 소식은 가운데 넣었어요. 처음이랑 끝에 두면 사람이 못 일어나요.'],[ME,'이자 씨, 그런 거 잘 아시네요.'],[IJA,'사십 년 했으니까요.',{emo:'down'}]],
  mid:[[[JAEHA,'어머니 거에 답장 온 거 봤어요? ‘엄마, 나 밥 잘 먹어. 여기 사과가 맛있어’래요.'],[ME,'사과는 일주일에 한 개 드신다던데요. 비싸서.'],[JAEHA,'…그건 안 썼네.'],[JAEHA,'그런 건 안 쓰는구나. 저도 안 썼는데. 요즘 가게 안 여는 거.',{emo:'down'}]]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'편지를 순서대로 건넨다. 연우는 침대에 앉아서 스물세 통을 다 읽는다.',{bg:'c2steam.jpg'}],[YEON34,'이거 누구 아이디어예요? 순서 이거. 중간에 울고 나니까 끝에는 웃기는 거 있네.'],[ME,'저희 직원분이요. 어… 근데.'],[ME,'머리가 언제 이렇게 기셨어요?',{emo:'shock'}],
   [YEON34,'저 이제 서른넷이에요.',{emo:'smile'}],[ME,'네? 저 어제 왔는데요. 어제 스물아홉이셨잖아요.'],[YEON34,'그러니까요. 어제 다녀가시고 오 년 지났어요.'],[YEON34,'저번에 답장 드리고 나서, 다음 주에 오실 줄 알고 매주 사과를 두 개씩 샀거든요. 하나는 드리려고. 한 이 년 하다가 관뒀어요.',{emo:'down'}],
   [ME,'죄송해요. 저 진짜 어젯밤에 바로 온 건데….',{emo:'worry'}],[YEON34,'알아요. 배달원님 신발에 어제 그 흙이 그대로 묻어 있는데, 뭐.'],[YEON34,'점점 빨라지나 봐요. 그럼 다음에 오시면 저 마흔 넘겠다.',{emo:'smile'}],[YEON34,'재하한테는… 그냥 잘 있다고만 해 주세요. 몇 살인지는 말하지 말고.']]},
 37:{name:'이어진 시계',place:'시계방과 연우의 방',bg:'c2shop.jpg',who:[YEON34],
  about:'짝시계 속은 서로 이어져 있다. 작은 물건은 시계를 지나 저쪽으로 간다.',
  got:['연우의 창문을 고쳤습니다.','두 사람이 사과를 반씩 나눠 먹었습니다.'],
  q:['연우의 방 살펴보기','경첩과 나사 보내기','사과 보내기'],
  open:[[null,'시계방. 짝시계의 바늘이 어제보다 더 빨리 돈다.',{bg:'c2shop.jpg'}],[JAEHA,'오늘 편지에 이상한 말이 있어요. ‘창문이 안 닫혀서 겨울마다 추웠는데 올해는 고쳤어’.'],[JAEHA,'겨울마다래요. 겨울이 몇 번 지난 거예요?'],[ME,'…….',{emo:'worry'}],
   [JAEHA,'말 안 하셔도 돼요. 시계 보고 셌어요. 여섯 번이죠.'],[JAEHA,'저 여기서 하룻밤 잤는데.',{emo:'down'}],[BAL,'저기, 두 분 시계요. 이거 안쪽이 이어져 있잖아요. 그럼 여기서 뭘 넣으면 저쪽에서 나올 수도 있어요. 작은 거면요.'],[JAEHA,'진짜요?',{emo:'shock'}],
   [BAL,'이론은요! 아, 근데 저쪽 연우 씨 방에 이 시계가 어디 있는지 알아야 돼요. 배달원님이 양쪽을 왔다 갔다 해 주시면 될 것 같은데.'],[ME,'뭘 넣으실 건데요?'],[JAEHA,'…창문 경첩이요. 그거 고쳤다고 했지만 연우는 못 고쳐요. 종이 끼워 놨을 거예요.']],
  say:{paper:[[ME,'진짜 종이 끼워 놓으셨네.'],[YEON34,'어떻게 알았지? 고쳤다고 썼는데.',{emo:'smile'}]],
   hinge:[[null,'경첩이 시계 속으로 쏙 들어간다. 저쪽 방에서 땡그랑 소리가 난다.',{sfx:'lit'}]],
   fix:[[YEON34,'이거 어디서 났어요? 우리 가게 거잖아요. 여기 재하가 줄 그어 놓은 거 있네.',{emo:'shock'}],[ME,'방금 저쪽에서 넣으신 거예요. 바로 지금이요.',{emo:'smile'}],[YEON34,'…지금? 재하가 지금 거기 있어요? 시계 앞에?']],
   apple:[[null,'연우가 사과를 하나 시계 옆에 놓는다. 반으로 갈라야 들어간다.'],[YEON34,'이거 보내 주세요. 먹을 거 제대로 안 먹고 있을 거예요, 걔.']]},
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'재하가 작업대 앞에 앉아 있다. 시계 뚜껑이 열리고 사과 반쪽이 굴러 나온다.',{bg:'c2shop.jpg'}],[JAEHA,'…어.',{emo:'shock'}],[ME,'연우 씨가 보내셨어요. 제대로 안 먹고 있을 거라고.'],[null,'재하가 사과를 한참 들고 있다가 한 입 먹는다.',{cam:'in'}],
   [JAEHA,'시네요.'],[ME,'맛있다고 하시던데.',{emo:'smile'}],[JAEHA,'아니에요, 이거 시어요. 되게 셔.'],[null,'재하가 소매로 얼굴을 닦는다. 그러고는 남은 사과를 다 먹는다. 씨까지.'],
   [JAEHA,'이거 반쪽은 연우가 먹었겠죠?',{emo:'down'}],[ME,'네. 드시는 거 보고 왔어요.'],[JAEHA,'그럼 같이 먹은 거네요.',{emo:'smile'}]]},
 38:{name:'경고장 한 장',place:'시간 우편국 앞',bg:'era7_0',who:[TAN],
  about:'시대를 넘어 물건을 옮긴 것이 들켰다. 지면 일주일 동안 배달을 못 한다.',
  got:['경고장을 한 장 받았습니다.','연우의 집에 꼬마가 하나 생겼습니다.'],
  match:1,foes:['탐정'],looks:[1],levels:['normal'],last:5,aim:'탐정 이기기',goal:'5라운드가 끝났을 때 탐정보다 점수가 높으면 이깁니다.',rule:'라운드가 끝날 때 시간오염이 4 이상이면 벌금으로 토큰 2개를 냅니다.',
  barks:{my:[HEOM, '하나 먹었어. 탐정 표정 봐.'],his:'여기는 수사 구역이야.',chg:[TAN, '이것도 보고서에 써야 되잖아, 인마.'],lost:[TAN, '어디 가. 아직 안 끝났어.'],mid:[[TAN, '…잘하네. 더 해 봐.'],[TAN, '야, 정신 차려. 이러면 진짜 정지야.']],last:[[TAN, '마지막이다. 볼펜 꺼내 놓는다.'],[TAN, '이길 생각이 있긴 한 거야?']]},
  before:()=>[[null,'시간 우편국 앞. 탐정이 수첩을 들고 기다리고 있다.',{bg:'era7_0'}],[TAN,'야, 신입. 너 요새 증기문명을 하루에 몇 번씩 드나들더라.',{emo:'stern'}],[ME,'배달이요. 진짜 배달이에요.'],[TAN,'경첩도 배달이냐? 사과도? 시대 넘어서 물건 옮기는 거 그거 규정 위반이야. 편지만 돼.'],
   [ME,'…창문이 안 닫힌대서요.',{emo:'down'}],[TAN,'나도 알아. 다 읽었어, 보고서. 네가 안 써서 내가 썼다.'],[TAN,'근데 위에서 감찰과가 내려온대. 문 조사관이라고, 봐주는 거 없는 양반이야. 그 사람 오기 전에 내 선에서 끝내야 돼.',{emo:'down'}],[ME,'끝내면 어떻게 되는데요?'],
   [TAN,'나한테 지면 배달 정지 일주일. 이기면 경고장 한 장.'],[ME,'일주일이면 저쪽은 몇십 년이잖아요!',{emo:'shock'}],[TAN,'그러니까 이기라고, 인마. 나 봐주면 바로 걸려. 진짜로 둘 거야.',{emo:'stern'}],[TAN,'아, 라운드 끝날 때 오염이 4 넘으면 벌금이다. 토큰 두 개. 그건 너나 나나 똑같아.']],
  win:[[TAN,'…됐다. 경고장. 여기 서명해.'],[ME,'감사합니다!'],[TAN,'감사는 무슨. 나 졌어, 진짜로. 기분 나쁘게.'],[TAN,'이거 봐. 내가 어제 가서 창문 봤거든. 확인차.'],
   [ME,'네? 연우 씨 댁에요?'],[TAN,'잘 닫히더라. 경첩 잘 달았어. …그 집에 웬 꼬마가 하나 있던데.',{emo:'down'}]],
  lose:[[TAN,'정지 일주일. …이라고 해야 되는데 볼펜이 안 나오네.'],[ME,'네?'],[TAN,'볼펜 사 올 테니까 그동안 연습해. 한 판 더 한다.',{emo:'stern'}]]},
 39:{name:'내일 알려 줄게',place:'증기문명의 눈길',bg:'c2snow.jpg',who:[NAE],
  about:'눈 오는 저녁, 연우 대신 가로등을 켜러 간다. 내일이는 한 칸 뒤에서 따라온다.',
  got:['가로등 다섯 개를 모두 켰습니다.','목도리는 내일이에게만 빌려줍니다.'],
  q:['가로등 다섯 개 켜기','집으로 돌아가기'],
  open:[[null,'증기문명의 겨울. 이번에는 눈이 온다. 연우의 집 앞에 작은 발자국이 있다.',{bg:'c2snow.jpg'}],[YEON34,'배달원님! 이번엔 빨리 오셨네. 삼 년밖에 안 됐어요.',{emo:'smile'}],[ME,'삼 년이 빠른 거예요…?'],[NAE,'이 아저씨 누구야?'],
   [YEON34,'아저씨 아니고 배달원님. 인사해야지.'],[NAE,'안녕하세요. 근데 왜 옷이 저번 거랑 똑같다고 했어?'],[YEON34,'그런 게 있어. …굴뚝 청소하는 집에서 도망 나온 애예요. 재작년에 여기 문 앞에서 자고 있더라고요.',{emo:'down'}],[ME,'이름이 뭐야?'],
   [NAE,'내일이.'],[ME,'내일이? 이름이 내일이야?'],[YEON34,'이름을 물어봤더니 ‘내일 알려 줄게’ 그러는 거예요. 다음 날 또 물어보니까 또 내일 알려 준대. 그래서 그냥 내일이라고 부르다가.',{emo:'smile'}],[NAE,'나 진짜 이름 있어. 까먹은 거야.'],
   [YEON34,'저 지금 가로등 켜러 가야 되거든요. 이 동네 등지기 일 해요. 근데 다리를 좀 삐어서…. 얘가 자꾸 혼자 간다고 하네.'],[NAE,'나 할 수 있어. 다섯 개만 켜면 돼.',{emo:'stern'}],[ME,'제가 같이 갈게요. 손 잡고 가자.'],[NAE,'손은 됐어. 뒤에서 따라갈게.']],
  say:{lamp:[[NAE,'켜졌다. 엄마가 그러는데, 불 켜 놓으면 멀리서도 보인대.',{emo:'smile'}],[ME,'누가 봐?'],[NAE,'몰라. 올 사람 있대.']],
   slip:[[NAE,'으악. 여기 얼음이야.',{emo:'worry'}],[ME,'손 줄까?'],[NAE,'…잠깐만 잡을게. 잠깐만이야.']]},
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'등이 모두 켜졌다. 눈 위가 노랗다.',{bg:'c2snow.jpg'}],[NAE,'야, 배달원. 우리 엄마 있잖아.'],[ME,'응.'],[NAE,'밤에 가끔 시계 보고 말해. 시계는 대답 안 하는데.'],
   [ME,'…….',{emo:'down'}],[NAE,'그거 이상한 거야?'],
   {ask:[['아니. 저쪽에 듣는 사람이 있어.',[NAE,'진짜? 누군데?'],[ME,'시계 고치는 사람. 좋은 사람이야.']],
    ['나도 가끔 그래.',[NAE,'너도 이상하네, 그럼.'],[ME,'그러게.',{emo:'smile'}]]]},
   [NAE,'그 사람은 왜 안 와?'],[ME,'오고 싶은데 못 와. 길이 막혀서.'],[NAE,'그럼 우리가 가면 되잖아.'],[null,'내일이가 연우의 목도리를 고쳐 맨다. 어른 것이라 두 번을 감아도 끝이 땅에 끌린다.',{cam:'in'}],
   [ME,'그 목도리, 엄마가 줬어?'],[NAE,'빌려준 거야. 엄마는 이거 아무도 안 빌려줘. 나만.',{emo:'smile'}]]},
 40:{name:'작은 침대',place:'백 반장의 배',bg:'c2pier.jpg',who:[JAEHA],
  about:'연우를 데려올 배가 생겼다. 돌아올 사람 자리를 비우고 짐을 실어야 한다.',
  got:['이불과 작은 침대를 두고 왔습니다.','연우는 배에 타지 않았습니다.'],
  q:['앞 칸에 싣기','뒤 칸에 싣기'],
  open:[[null,'선착장. 백 반장이 작은 배를 하나 끌고 온다.',{bg:'c2pier.jpg'}],[BAN,'이거 내 배예요. 회사 거 아니고. 사람 세 명은 타.'],[JAEHA,'반장님….',{emo:'shock'}],[BAN,'오늘 밤 열한 시에 뱃길이 한 시간 열려. 내가 가서 데려올게. 연우 씨랑, 그 꼬마도 있다며.'],
   [JAEHA,'저도 갈게요.'],[BAN,'안 돼, 재하 씨는. 면허 없는 사람이 시대를 넘으면 시간미아 돼. 여기서 기다려요.'],[JAEHA,'…네. 저 기다리는 건 잘해요.'],[JAEHA,'저 방 치웠어요. 내일이 침대도 샀고요. 작은 거. 이층 거 살까 하다가.',{emo:'smile'}],
   [ME,'이층 거 좋아했을 텐데.',{emo:'smile'}],[JAEHA,'그쵸? 바꿀까? 아니다, 지금 문 닫았겠다.',{emo:'worry'}],[BAN,'짐부터 실읍시다. 저쪽에서 가져올 것도 있으니까 자리를 비워 둬야 돼. 빈틈없이 넣어 봐요.']],
  mid:[[[JAEHA,'이거는요? 이불인데. 연우가 추위를 많이 타서.'],[BAN,'넣어요, 넣어. 눌러서.'],[JAEHA,'이것도요. 사과 상자요.'],[BAN,'…재하 씨, 저쪽에도 사과는 있어.'],
   [JAEHA,'이건 안 신 거예요.']]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'증기문명의 부두. 배가 왔는데 연우는 가방을 안 들었다.',{bg:'c2steam.jpg'}],[BAN,'연우 씨! 나야, 나 백 반장!'],[YEON34,'반장님! 하나도 안 늙으셨네. 무릎은요?',{emo:'smile'}],[BAN,'무릎은 뭐…. 미안해요. 내가 그날.',{emo:'down'}],
   [YEON34,'에이, 제가 가시라고 한 건데 뭘요. 도시락통 잘 쓰고 있어요.'],[ME,'연우 씨, 짐은요? 한 시간밖에 없어요.'],[YEON34,'…저 안 갈래요.',{emo:'down'}],[ME,'네?',{emo:'shock'}],
   [YEON34,'내일이가 못 가요. 여기 태어난 애라서, 저쪽으로 넘어가면 없던 사람이 된대요. 어제 탐정님이 와서 알려 주셨어요. 말 안 해 주려고 하시는 걸 제가 캐물었어요.'],[YEON34,'애를 어떻게 두고 가요. 저 없으면 단추도 못 잠그는데.'],[BAN,'그럼 재하 씨는….'],[YEON34,'그러니까요. 걔 지금 기다리고 있죠? 십 분 먼저 나와 가지고.',{emo:'worry'}],
   [null,'배에 실린 이불과 작은 침대를 연우가 본다. 한참 본다.',{cam:'in'}],[YEON34,'침대를 샀네. 애 거를.',{emo:'down'}],[YEON34,'이거 가져가도 돼요? 내일이가 맨날 바닥에서 자서.'],[null,'이불과 침대만 내린다. 뱃길이 닫힌다. 빈 배가 돌아간다.'],
   [null,'재하가 부두 끝에 서 있다. 배가 보이자 손을 흔든다. 배가 가까워지고, 흔들던 손이 조금씩 내려간다.',{bg:'c2pier.jpg'}],[JAEHA,'…….'],[JAEHA,'침대는 내렸네요?',{emo:'smile'}],[ME,'네. 내일이가 바닥에서 잔대요.',{emo:'down'}],
   [JAEHA,'잘됐다. 크기 맞아야 되는데.']]},
 41:{name:'어디서 샜을까',place:'시계방',bg:'c2shop.jpg',who:[JAEHA],
  about:'십 분 먼저 나가는 사람이 왜 일 분을 늦었을까. 그날 저녁을 순서대로 놓아 본다.',
  got:['그날 23시 52분에 누가 재하를 붙잡았습니다.','1분만 빌려 달라고 했습니다.'],
  q:['가게를 닫고 나서','부두로 가는 길'],
  open:[[null,'시계방. 재하가 달력을 펴 놓고 뭘 적고 있다.',{bg:'c2shop.jpg'}],[JAEHA,'저 그날 왜 늦었는지 아무리 생각해도 모르겠어요. 십 분 먼저 나가는 사람이 어떻게 일 분을 늦어요.'],[ME,'그날 일을 순서대로 적어 보면 어때요? 뭐 하셨는지.'],[JAEHA,'그게 잘 안 돼요. 일곱 시에 가게 닫은 건 기억나는데 그다음이 다 섞여서.'],
   [ME,'카드에 적어서 놓아 볼까요? 저도 배달 밀리면 그렇게 해요.'],[JAEHA,'…해 볼게요. 어디서 십일 분이 샜는지 알고 싶어요.']],
  mid:[[[JAEHA,'아, 맞다. 꽃을 샀구나. 그래서 빵집 앞으로 돌아갔고.'],[ME,'그래도 시간은 남는데요? 여기까지면 열한 시 오십 분에 도착이에요.'],[JAEHA,'그러니까요. 이상하죠.'],[JAEHA,'부두 가는 길에 누가 말을 걸었던 것 같은데….']]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'카드가 한 줄로 놓였다. 23시 51분과 23시 53분 사이가 비어 있다.'],[JAEHA,'여기요. 여기서 누구를 만났어요. 젊은 사람이었는데. 숨을 막 헐떡이면서.'],[ME,'…네?'],[JAEHA,'‘일 분만 빌려주시면 안 돼요?’ 그랬어요. 되게 급해 보여서 그러라고 했죠. 일 분 정도야, 하고.'],
   [null,'손에 힘이 풀린다. 카드 한 장이 바닥에 떨어진다.',{cam:'in'}],[JAEHA,'얼굴은 기억이 안 나요. 어두워서. 왜요?'],[ME,'…아니에요. 아니, 그냥. 카드 떨어뜨려서요.',{emo:'down'}],[JAEHA,'괜찮아요? 얼굴이 하얘요.'],
   [ME,'(1,440명이었다. 한 사람 한 사람 얼굴은 나도 기억이 안 난다.)',{think:1,emo:'down'}]]},
 42:{name:'이백열한 번',place:'마당에 나무가 있는 집',bg:'c2home.jpg',who:[YEON47],
  about:'나흘 만에 만난 연우는 마흔일곱 살이다. 재하와 두던 시간선 판을 꺼내 온다.',
  got:['연우의 수를 하나 배웠습니다.','처음 삼 년은 매일 부두에 나갔다고 합니다.'],
  match:1,foes:['연우'],looks:[28],levels:['normal'],last:5,aim:'연우 이기기',goal:'5라운드가 끝났을 때 연우보다 점수가 높으면 이깁니다.',rule:'라운드가 끝날 때 점수가 뒤지는 쪽이 카드 1장을 뽑습니다.',
  barks:{my:[YEON47, '어머, 거기 내 자린데.'],his:'이 수는 재하도 몰라.',chg:[YEON47, '그렇게 바꾸면 재밌지.'],lost:[YEON47, '괜찮아? 물 줄까?'],mid:[[YEON47, '잠깐, 나 지고 있는 거야?'],[YEON47, '너무 서두르지 마. 재하도 그러다가 졌어.']],last:[[YEON47, '마지막이네. 아쉽다.'],[YEON47, '봐줄까? 농담이야.']]},
  before:()=>[[null,'증기문명. 이번에는 마당에 나무가 자라 있다. 문을 연 사람을 한 번에 못 알아봤다.',{bg:'c2home.jpg'}],[YEON47,'왔어요? 들어와요. 신발은 그냥 신고.',{emo:'smile'}],[ME,'연우 씨… 세요?',{emo:'shock'}],[YEON47,'마흔일곱이에요. 이제 말 놓을까? 배달원이 나보다 스무 살은 어리겠네.'],
   [ME,'네, 놓으세요.'],[YEON47,'내일이는 시집보냈어. 요 앞에 살아. 맨날 와. 귀찮아 죽겠어.'],[YEON47,'그쪽은 며칠 됐어?'],[ME,'…나흘이요.',{emo:'down'}],
   [YEON47,'나흘. 허, 나흘이래. 재하는 아직 서른이겠네.'],[null,'연우가 찬장에서 낡은 판을 꺼낸다. 시간선 판이다. 말 하나는 단추로 바꿔 놓았다.',{sfx:'draw'}],[YEON47,'이거 재하랑 매일 뒀어. 이백십오 판 해서 내가 이백열한 번 이겼어. 여기 적어 놨지.'],[ME,'네 번은 지셨네요?'],
   [YEON47,'걔 생일에 두 번. 한 번은 걔가 감기 걸려서. 한 번은… 진짜로 졌고. 그건 분해서 표시해 놨어.',{emo:'smile'}],[YEON47,'내일이는 이거 싫어해. 둘 사람이 없더라고. 한 판 할래? 뒤지는 사람한테는 라운드마다 카드 한 장 주는 게 우리 룰이야.']],
  win:[[YEON47,'어머. 나 졌어? 와, 진짜 졌네.',{emo:'shock'}],[ME,'저 이거 하느라 밤새 연습했어요.',{emo:'smile'}],[YEON47,'재하도 그랬는데. 나 이기려고 책까지 사서 봤어, 그 바보가. 숨겨 놓은 거 내가 다 봤는데 모른 척했지.'],[YEON47,'…오랜만에 진짜 재밌었다. 이거 재하한테 가르쳐 줘. 지금 이 수. 걔 이거 맨날 당했거든.',{emo:'down'}],
   [ME,'네. 전해 드릴게요.'],[YEON47,'처음 삼 년은 기다렸어. 부두에 매일 나갔어, 나. 근데 그다음부터는 안 나갔어.'],[YEON47,'내일이 학교도 보내야 되고, 등도 켜야 되고. 바쁘더라고. 안 기다린 날이 더 많아. 그거 좀 미안해.'],[ME,'그건 미안해하실 일이….',{emo:'worry'}],
   [YEON47,'그치? 근데 미안하더라.',{emo:'smile'}]],
  lose:[[YEON47,'이겼다. 이백열두 번째. 아, 이건 재하 판이 아니니까 따로 적어야겠네.',{emo:'smile'}],[ME,'한 판만 더 해요.'],[YEON47,'좋지. 차 식기 전에 놔. 여기 해 금방 져.']]},
 43:{name:'23시 52분',place:'우편국 지하 보관실',bg:'pzarch.jpg',who:[IJA],
  about:'‘내일’을 갚던 날 써 준 영수증이 천사백사십 장 있다. 그중 한 장이 찢어져 있다.',
  got:['재하를 붙잡은 사람은 나였습니다.','자정의 물결은 돌아온 ‘내일’ 때문이었습니다.'],
  q:['찢어진 윗부분','찢어진 영수증 전체'],
  open:[[null,'시간 우편국 지하. 새벽 두 시. 상자에 영수증이 천사백사십 장 들어 있다.',{bg:'pzarch.jpg'}],[null,'‘내일’을 갚던 날, 1분씩 빌리고 써 준 영수증이다.'],[IJA,'안 주무셨어요? 불이 켜져 있어서요.'],[ME,'이자 씨. 이거 이름순으로 되어 있어요?'],
   [IJA,'시간순이요. 근데 몇 장은 비에 젖어서 찢어졌어요. 누구 거 찾으시는데요?'],[ME,'…23시 52분 거요.',{emo:'down'}],[null,'이자가 상자를 열고 한 뭉치를 꺼낸다. 맨 밑에 찢어진 조각이 한 줌 있다.'],[IJA,'이게 그 시간인데. 다 찢어졌네요. 붙이면 읽을 수 있을 거예요.'],
   [IJA,'배달원님, 손을 떠시는데. 제가 할까요?',{emo:'worry'}],[ME,'아니요. 제가 할게요. 제가 해야 돼요.']],
  mid:[[[IJA,'시각은 맞네요. 23시 52분. 밑에 이름도 있어요.'],[ME,'네. 하나 더 맞추면 돼요.'],[IJA,'…안 맞추셔도 되는데.',{emo:'down'}]]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'‘빌린 시간 1분. 빌려준 사람 한재하. 빌린 사람’. 그 옆에 내 글씨가 있다.',{sfx:'deny'}],[ME,'…….',{emo:'down'}],[IJA,'…배달원님.',{emo:'down'}],[ME,'제가 붙잡았어요. 부두 가시는 분을. 1분만 달라고.'],
   [ME,'웃으면서 주셨어요. 꽃 들고 계셨는데. 저 그것도 이제 기억나요.'],[IJA,'배달원님은 모르셨잖아요. 그날은 다들 그랬어요. 저도 옆에서 세고 있었고요.'],[ME,'이자 씨. 자정에 내일이 돌아왔잖아요, 그때. 한꺼번에.'],[IJA,'…네.'],
   [ME,'배가 뒤집힌 게 자정이래요. 갑자기 큰 물결이 왔대요.'],[null,'이자가 대답을 안 한다. 장부를 덮고, 옆에 앉는다.',{cam:'in'}],[IJA,'하루가 통째로 밀려 들어왔으니까요. 물결이 났을 거예요. 은행에서는 그걸 ‘파도’라고 불러요.',{emo:'down'}],[IJA,'저 그거 알고 있었어요. 말씀드렸어야 했는데. 다들 너무 좋아하셔서.',{emo:'down'}],
   [ME,'…저도 좋아했어요. 0시 1분 됐다고 막 뛰었잖아요.'],[null,'둘이 한참 앉아 있는다. 위층에서 시계가 세 번 친다.']]},
 44:{name:'길면 핑계가 돼',place:'시계방 앞',bg:'c2shop.jpg',who:[MORAN],
  about:'재하에게 말해야 한다. 말이 안 나와서 편지로 쓴다.',
  got:['재하에게 사실대로 말했습니다.'],
  q:['편지 쓰기'],
  open:[[null,'시계방 앞. 불이 켜져 있다. 문손잡이를 잡았다가 놓는다.',{bg:'c2shop.jpg'}],[MORAN,'안 들어가고 뭐 해.'],[ME,'모란 씨. 여기는 왜….',{emo:'shock'}],[MORAN,'이자가 얘기하더라. 너 새벽에 나갔다고. 밥도 안 먹고.'],
   [ME,'뭐라고 말해야 될지 모르겠어요. 죄송하다고 하면 되나. 그게 말이 되나.',{emo:'down'}],[MORAN,'말로 못 하겠으면 써. 나도 육십 년 못 한 말 결국 써서 했잖아.'],[MORAN,'길게 쓰지 마. 길면 핑계가 돼.'],[null,'가방에서 종이를 한 장 꺼낸다. 가로등 밑에서 쓴다.',{sfx:'draw'}]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'편지를 재하에게 직접 건넨다. 재하가 작업등 밑에서 읽는다. 짧은 편지인데 오래 걸린다.',{sfx:'open'}],[JAEHA,'…….'],[JAEHA,'그게 배달원님이었구나.'],[ME,'네.',{emo:'down'}],
   [JAEHA,'숨을 너무 헐떡여서, 저는 무슨 일 난 줄 알았어요. 그래서 드린 건데.'],[ME,'죄송해요. 제가 그때 다른 분한테 갔으면….',{emo:'down'}],[JAEHA,'그럼 그 사람이 늦었겠죠.'],[null,'재하가 편지를 접는다. 접은 데를 손톱으로 두 번 누른다.'],
   [JAEHA,'1분이면 돼요? 하고 제가 물어봤거든요. 배달원님이 ‘네, 1분이면 돼요’ 그랬어요. 진짜 고마워하면서.'],[JAEHA,'…저 오늘은 그만 가 주시면 안 돼요?',{emo:'stern'}],[ME,'네. …네. 갈게요.'],[JAEHA,'화난 거 아니에요. 아니, 났나. 모르겠어요. 났으면 좋겠는데 누구한테 나야 되는지 모르겠어요.'],
   [null,'문을 닫는데 안에서 시계 하나만 째깍거린다.',{cam:'in'}]]},
 45:{name:'젖은 발자국',place:'그날 밤의 부두',bg:'c2pier.jpg',who:[JAEHA],
  about:'재하가 혼자 그날 밤으로 떠났다. 발자국이 마르기 전에 따라가야 한다.',
  got:['안개 속에서 재하를 찾았습니다.','새벽호는 아직 떠나지 않았습니다.'],
  q:['발자국 따라가기'],
  open:[[null,'다음 날 아침. 시계방 문이 열려 있다. 짝시계가 없다.',{bg:'c2shop.jpg'}],[HEOM,'야, 큰일 났어. 재하 씨가 없어. 반장님 배도 없고.',{emo:'shock'}],[BAN,'내가 열쇠를 배에 꽂아 놨어. 내가 미쳤지.',{emo:'down'}],[ME,'혼자 간 거예요? 면허도 없이?'],
   [HEOM,'메모가 있어. ‘막으러 갑니다. 그날로 가면 되잖아요.’'],[KWAK,'그날 밤 부두면 안개가 심할 텐데. 거기서 길 잃으면 진짜 미아 돼.',{emo:'stern'}],[KWAK,'발자국을 따라가. 젖은 바닥이라 금방 마른다. 마르기 전에 가야 돼.'],[ME,'저 혼자 갈게요. 제가 가야 돼요.'],
   [HEOM,'…조심해. 십 분마다 무전해.',{emo:'worry'}]],
  say:{flower:[[null,'꽃잎이 떨어져 있다. 노란 꽃이다. 그날 재하가 들고 있던 것과 같다.',{sfx:'draw'}]],
   watch:[[null,'안개 속에서 째깍 소리가 난다. 재하의 짝시계다. 가까이 있다.',{sfx:'select'}]]},
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'안개 끝에 재하가 서 있다. 바로 앞에 불 켜진 새벽호가 있다. 아직 떠나지 않은 새벽호다.',{bg:'c2pier.jpg'}],[ME,'재하 씨!'],[JAEHA,'왔네요. 빨리 왔다.'],[JAEHA,'저기 좀 보세요. 저 난간이요.'],
   [null,'노란 목도리를 한 사람이 난간에 기대서 손목시계를 본다. 그러다 부두 쪽을 본다. 또 시계를 본다.',{cam:'in'}],[JAEHA,'저를 찾고 있어요. 두리번거리잖아요. 저 늦는 거 처음 보니까.',{emo:'down'}],[JAEHA,'삼 년을 매일 봤는데, 기다리는 얼굴은 처음 봐요. 내가 항상 기다렸으니까.'],[ME,'…재하 씨. 같이 돌아가요.'],
   [JAEHA,'못 돌아가요. 지금 저기 가서 내리라고만 하면 돼요. 열 걸음이에요.',{emo:'stern'}]]},
 46:{name:'비키세요',place:'떠나기 전의 새벽호 앞',bg:'c2pier.jpg',who:[JAEHA],
  about:'재하가 길을 막는다. 지는 사람이 하자는 대로 하기로 한다.',
  got:['딱 한 번만 바꿔 보기로 했습니다.'],
  match:1,foes:['재하'],looks:[25],levels:['normal'],last:5,aim:'재하 이기기',goal:'5라운드가 끝났을 때 재하보다 점수가 높으면 이깁니다.',rule:'재하는 라운드가 끝날 때마다 토큰 2개를 받고 시간오염이 1 오릅니다.',
  barks:{my:[JAEHA, '…거긴 연우가 자주 두던 데예요.'],his:'비켜 달라고 했잖아요.',chg:[JAEHA, '봐요, 바꾸니까 되잖아요.'],lost:[JAEHA, '거봐요. 배달원님도 길 잃잖아요.'],mid:[[JAEHA, '왜 이렇게까지 해요.'],[JAEHA, '제발요. 그냥 져 주세요.']],last:[[JAEHA, '기적 울렸어요. 이제 시간 없어요.'],[JAEHA, '열 걸음이면 돼요. 열 걸음.']]},
  before:()=>[[null,'새벽호의 기적이 운다. 재하가 길을 막고 선다.',{bg:'c2pier.jpg'}],[JAEHA,'비키세요, 배달원님.',{emo:'stern'}],[ME,'그냥 바꾸면 안 돼요. 저도 그러고 싶은데, 바꾸면 어디가 어떻게 되는지 모르잖아요.'],[JAEHA,'연우가 거기서 혼자 몇 년을 살았는데요. 스무 살 위가 됐어요. 저 때문에.'],
   [ME,'저 때문이에요.',{emo:'down'}],[JAEHA,'그러니까요! 그러니까 도와줘야죠, 저를!'],[null,'둘 다 숨을 고른다. 부두에 낡은 시간선 판이 놓여 있다. 선원들이 심심할 때 두던 것이다.'],[JAEHA,'연우랑 저랑 싸우면 이걸로 정했어요. 지는 사람이 그날은 하자는 대로 하기.'],
   [JAEHA,'제가 이기면 비켜 주세요. 지면… 배달원님이 하자는 대로 할게요.'],[ME,'이겨도 같이 갈게요. 어느 쪽이든 혼자는 안 보내요.']],
  win:[[JAEHA,'…졌네.',{emo:'down'}],[JAEHA,'방금 그 수 뭐예요? 저 그거 맨날 당했는데.'],[ME,'연우 씨가 가르쳐 주셨어요. 재하 씨한테 전해 달라고.'],[JAEHA,'아. 이거였구나. 삼 년을 당했는데.'],
   [null,'재하가 웃다가 얼굴을 가린다. 어깨가 한참 들썩인다.',{cam:'in'}],[JAEHA,'배달원님. 한 번만요. 딱 한 번만 바꿔 보면 안 돼요? 안 되면 진짜 포기할게요.',{emo:'down'}],[ME,'…네. 저도 해 보고 싶어요. 제 1분부터 돌려드릴게요.']],
  lose:[[JAEHA,'제가 이겼네요.'],[ME,'한 판만 더요. 부탁이에요.'],[JAEHA,'…배 뜨려면 아직 시간 있어요. 빨리 놓으세요.',{emo:'down'}]]},
 47:{name:'1분을 돌려주면',place:'그날 밤, 23시 50분',bg:'c2pier.jpg',who:[YEON],
  about:'자정까지 십 분. 재하가 늦지 않게 세 가지를 해 줘야 한다. 안 되면 처음부터 다시다.',
  got:['재하가 늦지 않게 배에 탔습니다.','이번에는 재하가 돌아오지 못했습니다.'],
  q:['23시 59분까지 세 가지 하기'],
  open:[[null,'그날 밤, 23시 50분. 이번에는 재하가 늦지 않게 해야 한다.',{bg:'c2pier.jpg'}],[ME,'1분을 안 빌리면 돼요. 그날의 제가 빵집 골목에서 나오거든요. 그 전에 제가 먼저 가서 붙잡으면….'],[JAEHA,'그거 하나로 될까요?'],[ME,'그날 재하 씨 길을 막은 게 하나 더 있었어요. 꽃도 한 번 떨어뜨리셨고, 부두 문도 반쯤 닫혀 있었고.'],
   [ME,'자정까지 십 분이에요. 안 되면 처음부터 다시 하면 돼요. 될 때까지 할게요.']],
  say:{e0:[[null,'골목에서 뛰어나오려던 그날의 나를 붙잡았다. ‘저쪽 길로 가. 저쪽 사람들이 더 많아.’',{sfx:'lit'}]],
   e1:[[null,'떨어진 꽃을 주워 재하에게 건넨다. ‘아, 감사합니다. 큰일 날 뻔했네.’',{sfx:'lit'}]],
   e2:[[null,'닫히던 부두 문을 어깨로 밀어 연다. 재하가 뛰어서 들어온다.',{sfx:'lit'}]]},
  newday:[[null,'배가 떠난다. 눈을 감았다 뜨면 다시 23시 50분이다.',{sfx:'alert'}],[ME,'…아직이에요. 수첩에 적었으니까 다시 해요.']],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'23시 59분. 재하가 배에 탄다. 난간에서 연우가 손을 흔든다.'],[YEON,'어? 너 늦을 뻔했다! 웬일이야!',{emo:'shock'}],[JAEHA,'나도 방금 왔어.',{emo:'smile'}],[YEON,'진짜 방금 왔네, 오늘은.',{emo:'smile'}],
   [null,'배가 떠난다. 둘이 나란히 서 있다. 됐다. 정말로 됐다.',{sfx:'honor'}],[null,'자정. 하루가 한꺼번에 밀려온다. 배가 옆으로 눕는다.',{sfx:'alert',fx:'shake'}],[YEON,'왼쪽 말고 오른쪽 줄 서세요. 뛰지 마세요, 저도 안 뛰고 있어요.',R],[JAEHA,'연우야, 나와! 통신실 뜯어져!',R],
   [YEON,'아직 여섯 명 남았어! 이거 놓으면 방송이 끊겨!',R],[JAEHA,'그럼 내가 할게. 내가 누르고 있을게. 이거 누르고만 있으면 되는 거잖아. 너 먼저 가.',R],[null,'통신실이 뜯겨 나간다. 이번에는 구명정에 노란 목도리가 있다.',{cam:'in'}],[null,'아침. 연우가 젖은 채로 부두에 앉아 있다. 스물여덟 살이다.',{bg:'c2pier.jpg'}],
   [YEON,'저기요. 우편국 분이죠? 사람 좀 찾아 주세요. 한재하요. 시계 고치는 사람이에요.'],[ME,'…….',{emo:'down'}],[YEON,'방금 왔다고 했어요. 진짜 방금 왔거든요. 근데 가래요. 나보고 먼저 가래요.',{emo:'down'}]]},
 48:{name:'모르는 사람',place:'꺼져 있던 등대',bg:'c2pier.jpg',who:[LARK],
  about:'배가 아예 없었다면 어땠을까. 등대 불을 켜서 삼 년 전의 뱃길을 닫는다.',
  got:['뱃길이 처음부터 없던 일이 됐습니다.','두 사람은 서로를 모릅니다.'],
  q:['첫 번째 거울들','두 번째 거울들','마지막 거울들'],
  open:[[null,'다시 그날 밤. 이번에는 배 자체를 막기로 했다. 등대에 라크와 렌이 와 있다.',{bg:'c2pier.jpg'}],[LARK,'여기 등대는 안 쓴 지 오래됐네. 거울이 다 제멋대로다.'],[REN,'아빠, 배를 어떻게 막아?'],[LARK,'빛으로. 빨간 등을 길게 비추면 오지 말라는 뜻이야. 뱃사람은 다 알아.'],
   [JAEHA,'그럼 배가 안 뜨는 거죠? 연우도 안 타고요.'],[LARK,'그래. 그날 하루가 아니라 이 뱃길을 통째로 닫을 거야. 그래야 물결이 와도 아무도 없지.'],[JAEHA,'…통째로요? 언제부터요?'],[LARK,'삼 년 전부터. 그때 이 등대가 꺼져서 새 뱃길이 생긴 거니까. 켜 놓으면 안 생겨.',{emo:'stern'}],
   [null,'재하가 뭔가 말하려다가 만다.'],[JAEHA,'네. 켜 주세요.']],
  mid:[[[REN,'아저씨, 왜 울어요?'],[JAEHA,'안 울어. 바람이 불어서 그래.'],[REN,'바람 안 부는데.']],
   [[ME,'재하 씨. 두 분 어디서 처음 만나셨어요?'],[JAEHA,'…배에서요. 새벽호 통신실 시계가 고장 나서, 고치러 갔다가.'],[ME,'그럼 뱃길이 없으면….',{emo:'shock'}],[JAEHA,'괜찮아요. 하나 남았죠? 마저 돌리세요.',{emo:'smile'}]]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'붉은 빛이 바다 위로 길게 뻗는다. 부두가 조용해진다. 배도, 매표소도, 처음부터 없었던 것처럼 사라진다.',{sfx:'honor'}],[null,'22세기의 아침. 사람들이 길을 건넌다. 재하가 시계 상자를 들고 신호를 기다린다.',{bg:'era7_0'}],[null,'맞은편에 연우가 서 있다. 전화를 하면서 웃고 있다. 목도리는 하지 않았다.',{cam:'in'}],[JAEHA,'…….'],
   [null,'신호가 바뀐다. 둘이 스쳐 지나간다. 어깨가 살짝 부딪친다.'],[YEON,'아, 죄송합니다.'],[JAEHA,'아니에요. 제가 죄송해요.'],[YEON,'저기, 이거 떨어뜨리셨어요. 나사요.'],
   [JAEHA,'네. …감사합니다.'],[YEON,'네, 안녕히 가세요.',{emo:'smile'}],[null,'연우가 간다. 한 번도 돌아보지 않는다. 돌아볼 이유가 없다.'],[JAEHA,'잘 지내네요.',{emo:'smile'}],
   [ME,'재하 씨….',{emo:'down'}],[JAEHA,'아, 이거는 좀. 이거는 못 하겠다. 살아 있는데, 되게 좋은 건데. 왜 이러지.',{emo:'down'}],[JAEHA,'…연우는 어떻대요? 저쪽 연우요. 내일이랑 있던.']]},
 49:{name:'사진 속 사람들',place:'연우의 집',bg:'c2home.jpg',who:[YEON47],
  about:'그날을 고친 탓에 사진 속 사람들이 흐려진다. 누가 어디 있었는지 기억해야 한다.',
  got:['사진 속 사람들을 모두 지켰습니다.','연우는 이제 그만하라고 했습니다.'],
  q:['마당에서 찍은 사진','내일이 결혼식','등지기들의 저녁'],
  open:[[null,'증기문명, 연우의 집. 벽에 걸린 사진에서 사람이 하나씩 흐려지고 있다.',{bg:'c2home.jpg'}],[YEON47,'배달원, 이거 왜 이래? 아침부터 이래. 내일이 얼굴이 자꾸 안 보여.',{emo:'worry'}],[ME,'저희가 그날을 바꿔서…. 연우 씨가 여기 안 온 걸로 되고 있는 거예요.',{emo:'shock'}],[YEON47,'내가 안 왔으면, 얘는?'],
   [ME,'…….',{emo:'down'}],[YEON47,'얘 그때 눈 오는 날 우리 집 앞에서 자고 있었어. 나 없었으면 얼어 죽었어.',{emo:'stern'}],[YEON47,'그리고 이 사람, 등 안 켰으면 다리에서 떨어졌을 사람이고. 얘는 내가 글 가르쳤고.'],[ME,'사진 속 사람들을 기억해 주시면 돼요. 누가 어디 있었는지요. 되돌릴 때까지만요.'],
   [YEON47,'기억하지. 이걸 어떻게 잊어.']],
  mid:[[[YEON47,'맞아, 거기. 그날 비 왔어. 다들 눈 감아서 세 번 찍었어.'],[NAE2,'엄마, 나 손이 좀 이상해. 찻잔이 안 잡혀.',{emo:'worry'}],[YEON47,'이리 와. 엄마 옆에 있어. 배달원, 빨리.',{emo:'worry'}]],
   [[NAE2,'엄마. 내 이름 뭐였지?'],[YEON47,'내일이지. 네가 내일 알려 준다고 했잖아.'],[NAE2,'아, 맞다. 나 아직 안 알려 줬다.',{emo:'smile'}]]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'사진 속 얼굴이 모두 돌아왔다. 뱃길도, 그날 밤도 원래대로 돌아왔다.',{sfx:'honor'}],[YEON47,'…됐다. 여기 있네. 다 있네.',{emo:'down'}],[null,'연우가 딸의 손을 놓지 않는다. 내일이가 아프다고 해도 안 놓는다.',{cam:'in'}],[YEON47,'재하한테 전해 줘. 그만하라고.'],
   [ME,'연우 씨.'],[YEON47,'나 거기서 다시 스물여덟 돼도 이제 못 가. 얘가 있는데 어떻게 가.'],[YEON47,'재하가 싫어서가 아니야. 그건 꼭 말해 줘. 매일 생각났다고. 어떤 날은 좀 덜 생각났고, 그런 날은 미안했고.',{emo:'down'}],[YEON47,'근데 나 잘 살았어. 배달원도 봤지? 나 되게 잘 살았어.',{emo:'smile'}]]},
 50:{name:'봉하는 편이 낫습니다',place:'줄 쳐진 부두',bg:'c2pier.jpg',who:[JOSA],
  about:'조사관이 그날 밤을 통째로 봉하려고 한다. 그러면 편지도 못 간다.',
  got:['그날 23시 59분을 딱 한 번 열 수 있습니다.','아무것도 바꾸면 안 됩니다.'],
  match:1,foes:['문 조사관'],looks:[33],levels:['normal'],last:5,aim:'문 조사관 이기기',goal:'5라운드가 끝났을 때 문 조사관보다 점수가 높으면 이깁니다.',rule:'라운드가 끝날 때마다 가장 오래된 시대부터 하나씩 닫힙니다. 닫힌 시대에는 투자할 수 없습니다.',
  barks:{my:[TAN, '잘한다. 그 양반 원래 거기 약해.'],his:'절차대로 하고 있습니다.',chg:[JOSA, '…지금 그걸 제 앞에서 합니까.'],lost:[TAN, '일어나. 아직 남았어.'],mid:[[JOSA, '생각보다 잘 두시는군요.'],[JAEHA, '배달원님, 괜찮아요. 천천히요.']],last:[[JOSA, '마지막입니다.'],[JAEHA, '아직 한 라운드 있어요!']]},
  before:()=>[[null,'부두에 노란 줄이 쳐졌다. 회색 외투를 입은 사람이 도장을 닦고 있다.',{bg:'c2pier.jpg'}],[JOSA,'감찰과 문입니다. 그날 밤을 두 번 고치셨더군요.'],[ME,'되돌려 놨어요. 이제 안 바꿀 거예요.'],[JOSA,'그 말을 제가 어떻게 믿습니까. 그래서 막으려고요. 그날 밤을 통째로 봉합니다. 아무도 못 들어가고, 아무것도 못 나갑니다.'],
   [JAEHA,'그럼 편지는요?',{emo:'shock'}],[JOSA,'편지도 못 갑니다. 그 밤을 지나야 저쪽으로 가니까요.'],[TAN,'조사관님. 저쪽에 사람이 삽니다. 제가 가서 봤어요.',{emo:'stern'}],[JOSA,'저도 압니다.'],
   [JOSA,'…저도 하나 있었거든요, 그런 밤이. 봉하고 나니까 살 만해졌습니다. 그래서 하는 말입니다. 봉하는 게 낫습니다.',{emo:'down'}],[ME,'살 만해지셨는데, 아직 그날 말씀을 하시네요.'],[JOSA,'…….'],[JOSA,'규정대로 합시다. 시간선 한 판. 지시면 오늘 자정에 봉합니다. 라운드가 끝날 때마다 가장 오래된 시대부터 하나씩 닫겠습니다.',{emo:'stern'}]],
  win:[[JOSA,'졌습니다. 규정은 규정이죠.'],[null,'조사관이 도장을 가방에 넣는다. 지퍼를 잠그다가 멈춘다.'],[JOSA,'봉하지 않겠습니다. 대신 한 번만입니다. 그날 23시 59분을 양쪽에서 여는 것. 1분입니다.'],[ME,'열어도 돼요? 진짜요?',{emo:'shock'}],
   [JOSA,'바꾸지 마세요. 아무것도요. 그냥… 만나기만 하세요.'],[JOSA,'저는 봉하기 전에 그걸 못 했습니다. 인사를요.',{emo:'down'}]],
  lose:[[JOSA,'그럼 자정에 봉하겠습니다.'],[JAEHA,'잠깐만요. 자정까지 두 시간 남았잖아요. 한 판만 더 두세요. 부탁드려요.',{emo:'worry'}],[JOSA,'…앉으시죠.']]},
 51:{name:'육십 초',place:'시간 우편국',bg:'era7_0',who:[IJA],
  about:'문을 1분 열려면 정확히 60초가 있어야 한다. 사람들이 몇 초씩 들고 온다.',
  got:['유리병에 60초를 모았습니다.'],
  q:['첫 줄','둘째 줄','마지막 줄'],
  open:[[null,'시간 우편국. 이자가 저울과 유리병을 꺼내 놓았다.',{bg:'era7_0'}],[IJA,'문을 1분 열려면 1분이 있어야 돼요. 딱 60초요. 모자라면 안 열리고, 남으면 또 물결이 생겨요.'],[ME,'제가 낼게요. 전부 다.'],[IJA,'한 사람이 다 못 내요. 여러 명 거를 섞어야 두 시대가 같이 열려요.'],
   [null,'문이 열리고 사람들이 들어온다. 새벽호에 탔던 사람들이다.',{sfx:'open'}],[OH,'저, 그 배에서 내린 사람인데요. 방송하신 분한테 인사를 못 드렸습니다.'],[KIM,'저도 몇 초 낼게요. 저 그날 구명정에서 신발 잃어버렸는데, 방송으로 찾아 주셨어요. 그 와중에.'],[BAN,'나는 많이 낼 거야. 내가 제일 많이 빚졌어.'],
   [IJA,'한 분당 낼 수 있는 만큼만 적어 주세요. 제가 셀게요. 저 이거 잘해요.',{emo:'smile'}]],
  mid:[[[SEO,'저는 9초요. 신호 하나 기다리는 시간이래요. 근데 진짜 바쁠 때는 이거 되게 아까워요.'],[KANG,'저도 내겠습니다. 저는 그날 거기 없었는데, 내도 됩니까?'],[IJA,'네. 그럼요.']],
   [[WON,'여기 줄 서면 되나? 나도 좀 내려고.'],[ME,'은행장님이요?',{emo:'shock'}],[WON,'그날 그 물결, 우리 은행 하루에서 나온 거잖아. 내 이름으로 하지 말고 그냥 넣어 줘요.',{emo:'down'}]]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'유리병에 60초가 찼다. 모래처럼 반짝인다.',{sfx:'honor'}],[IJA,'정확히 60초예요. 한 톨도 안 남아요.'],[JAEHA,'이걸… 다들 그냥 주신 거예요?'],[BAN,'그냥은 무슨. 우리가 받은 게 더 많지.'],
   [null,'재하가 병을 두 손으로 받는다. 들었다가, 무거운지 다시 탁자에 놓는다.',{cam:'in'}],[JAEHA,'1분이 이렇게 무겁구나.',{emo:'down'}],[ME,'…재하 씨. 저 안 보고 싶으시면, 이번 배달은 다른 분이 하셔도 돼요.'],[JAEHA,'아니요. 배달원님이 해 주세요.'],
   [JAEHA,'연우 편지에 배달원님 얘기 되게 많아요. 신발에 흙 묻은 거, 사과 못 받은 거. 저보다 많이 만났잖아요. 연우를.'],[JAEHA,'그러니까 배달원님이 해 줘요.']]},
 52:{name:'서른세 통',place:'마당에 나무가 있는 집',bg:'c2home.jpg',who:[YEON61],
  about:'연우는 예순하나가 됐다. 매년 쓰고 부치지 못한 편지가 상자에 섞여 있다.',
  got:['편지 서른세 통을 순서대로 놓았습니다.','연우가 목도리를 다시 둘렀습니다.'],
  q:['처음 십 년','내일이가 크는 동안','요즘 편지'],
  open:[[null,'증기문명. 마당의 나무가 지붕보다 높다. 문을 연 사람은 내일이다.',{bg:'c2home.jpg'}],[NAE2,'아, 배달원님. 진짜 하나도 안 변하셨네요. 엄마가 말한 그대로예요.'],[ME,'연우 씨는요?'],[NAE2,'안에 계세요. 겨울부터 잘 못 걸으세요. 오늘은 좀 괜찮으세요.',{emo:'down'}],
   [YEON61,'왔어? 거기 앉아. 신발은….',{emo:'smile'}],[ME,'그냥 신고요.',{emo:'smile'}],[YEON61,'그래, 그거. 이번엔 얼마나 됐어? 거기는.'],[ME,'엿새요. 재하 씨 만난 지 엿새.',{emo:'down'}],
   [YEON61,'엿새. 나는 삼십삼 년인데. 허허.'],[ME,'연우 씨. 문을 열 수 있게 됐어요. 딱 1분이요. 재하 씨 만나러 가요.'],[YEON61,'…….',{emo:'worry'}],[YEON61,'안 갈래. 나 이 얼굴로 어떻게 가. 걔 아직 서른이잖아.',{emo:'down'}],
   [NAE2,'엄마.'],[YEON61,'저기 상자에 편지 있어. 그거나 갖다줘. 매년 그날 한 통씩 썼는데 부치질 못했어. 나이가 다 보여서.'],[null,'상자 안에 편지가 서른세 통 있다. 끈이 풀려서 순서가 다 섞였다.',{sfx:'draw'}],[ME,'순서대로 놓아 드릴게요. 그러려면 읽어야 되는데, 괜찮으세요?'],
   [YEON61,'읽어. 어차피 네가 먼저 다 알잖아.',{emo:'smile'}]],
  mid:[[[YEON61,'그건 내일이 처음 온 해. 걔가 그날 내 저녁을 다 먹었어. 나는 물 마시고 잤지.'],[NAE2,'엄마가 다이어트한다고 했잖아.'],[YEON61,'그 말을 믿었어?']],
   [[YEON61,'아, 그건 읽지 마. 그해는 좀… 많이 울면서 써서. 글씨가 엉망이야.'],[ME,'잘 보여요. ‘오늘 네 얼굴이 기억이 안 나서 놀랐어. 귀는 기억나.’'],[YEON61,'귀는 진짜 기억나. 추우면 빨개지거든.',{emo:'smile'}]]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'편지 서른세 통을 순서대로 놓았다. 마지막 봉투는 비어 있다.'],[ME,'이건 비어 있는데요.'],[YEON61,'올해 거야. 쓸 말이 없더라고. 아니다, 할 말이 너무 없는 게 아니라… 이제 그냥 얼굴 보고 싶어서.'],[null,'방이 조용하다. 내일이가 옷장에서 목도리를 꺼내 온다. 색이 다 빠지고 코가 여러 군데 풀렸다.',{cam:'in'}],
   [NAE2,'이거 하고 가. 이거 하면 멀리서도 엄마인 줄 알아.'],[YEON61,'…얘는. 나이 육십 넘어서 이게 뭐야.'],[NAE2,'가요, 엄마. 나 어릴 때 엄마가 등 켜면서 맨날 그랬잖아. 올 사람 있다고.',{emo:'down'}],[NAE2,'그 사람 왔대. 이제 가야지.'],
   [null,'연우가 거울을 본다. 머리를 한 번 만지고, 또 만진다.'],[YEON61,'배달원. 나 그렇게 늙었어?'],
   {ask:[['하나도 안 늙으셨어요.',[YEON61,'거짓말을 재하만큼 못하네.',{emo:'smile'}]],
    ['네. 근데 알아보실 거예요.',[YEON61,'그치? 귀 빨개져 가지고 서 있을 거야, 걔.',{emo:'smile'}]]]},
   [YEON61,'내일아. 그 빨간 거 있지, 입술 바르는 거. 그것 좀 갖다줘.']]},
 53:{name:'양쪽에서 동시에',place:'맞닿은 두 부두',bg:'c2gate.jpg',who:[NAE2],
  about:'두 부두는 거울처럼 뒤집혀 있다. 두 사람이 같은 순간에 손잡이를 잡아야 한다.',
  got:['두 사람이 문 앞에 섰습니다.'],
  q:['부두 입구','좁은 다리','시계 앞'],
  open:[[null,'그날 밤의 부두. 지금의 부두와 옛 부두가 큰 시계를 사이에 두고 맞닿아 있다.',{bg:'c2gate.jpg'}],[BAL,'양쪽에서 동시에 손잡이를 잡아야 돼요. 한쪽이 먼저 잡으면 안 열려요.'],[HEOM,'근데 두 부두가 거울처럼 뒤집혀 있어. 재하 씨가 오른쪽으로 가면 연우 씨는 왼쪽으로 가.'],[NAE2,'엄마는 제가 밀고 갈게요. 바퀴 의자라 계단은 못 가요.'],
   [JAEHA,'저쪽에 연우가 있어요?'],[ME,'네. 저 시계 바로 뒤에요.'],[JAEHA,'머리 이상하지 않아요? 어젯밤에 한숨도 못 자서.',{emo:'worry'}],[ME,'귀가 빨간데요.',{emo:'smile'}],
   [JAEHA,'아, 추워서 그래요.']],
  mid:[[[YEON61,'배달원, 저쪽에 진짜 재하 있어?',R],[ME,'네, 있어요. 벌써 와 있었어요. 십 분 전부터.'],[YEON61,'…십 분은 무슨. 삼십 분은 됐을걸.',R]],
   [[JAEHA,'지금 연우 몇 걸음 남았어요?'],[ME,'조금이요. 거의 다 왔어요.'],[JAEHA,'저 이렇게 떨린 거 처음이에요. 매일 보던 사람인데.']]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'두 사람이 동시에 손잡이에 손을 얹는다. 시계 뒤에서 태엽이 감기는 소리가 난다.',{sfx:'honor'}],[BAL,'됐어요. 이제 60초만 넣으면 열려요. 근데 문이 무거워서 누가 계속 붙잡고 있어야 돼요. 놓으면 닫혀요.'],[ME,'제가 잡을게요. 끝까지.',{emo:'stern'}],[YEON61,'잠깐만. 잠깐만, 배달원.',R],
   [YEON61,'나 한 판만 두고 가면 안 돼? 손이 떨려서. 이러고는 못 만나겠어.',R]]},
 54:{name:'다섯 번째 승리',place:'시계 앞',bg:'c2gate.jpg',who:[YEON61],
  about:'손이 떨려서 못 만나겠다고 한다. 연우와 마지막으로 한 판을 둔다.',
  got:['연우는 이미 다 알고 있었습니다.','전적은 연우 211승, 재하 5승입니다.'],
  match:1,foes:['연우'],looks:[29],levels:['normal'],last:5,aim:'연우 이기기',goal:'5라운드가 끝났을 때 연우보다 점수가 높으면 이깁니다.',rule:'라운드가 끝날 때 점수가 뒤지는 쪽이 토큰 2개를 받습니다.',
  barks:{my:[YEON61, '오, 많이 늘었네.'],his:'나 이거 삼십삼 년 연습했어.',chg:[YEON61, '그래, 바꿀 수 있는 건 바꿔야지.'],lost:[YEON61, '천천히 와. 안 도망가.'],mid:[[YEON61, '손 떨리는 거 좀 나아졌다.'],[YEON61, '울지 말고 판을 봐.']],last:[[YEON61, '마지막 라운드네.'],[YEON61, '…조금만 더 두고 싶다.']]},
  before:()=>[[null,'옛 부두. 연우가 무릎 위에 판을 펴 놓았다. 말 하나는 아직도 단추다.',{bg:'c2gate.jpg'}],[YEON61,'긴장되면 이거 하는 버릇이 있어. 배에서도 그랬고. 재하는 싫어했지. 질까 봐.'],[ME,'저도 떨려요.'],[YEON61,'네가 왜 떨어.',{emo:'smile'}],
   [ME,'…연우 씨. 저 말씀 안 드린 거 있어요. 재하 씨 그날 늦은 거, 저 때문이에요.',{emo:'down'}],[YEON61,'알아.'],[ME,'네?',{emo:'shock'}],[YEON61,'재하가 편지에 썼어. 한참 전에. 아니지, 거기는 며칠 전이겠네.'],
   [YEON61,'‘배달원님이 많이 힘들어하니까 연우 네가 모른 척해 줘’ 그러더라. 걔는 그런 것까지 써.'],[ME,'…….',{emo:'down'}],[YEON61,'있잖아. 재하가 안 늦었으면 재하가 죽었어. 네가 봤잖아, 그거.'],[YEON61,'내가 그날 무전에 뭐라고 했는지 알아? 다행이라고 했어. 그건 진짜였어. 지금도 그래.'],
   [YEON61,'네가 1분 빌려서 걔가 살았어. 나는 그렇게 셌어, 삼십삼 년을. 그러니까 너도 그렇게 세.',{emo:'smile'}],[null,'눈앞이 흐려져서 판이 안 보인다. 연우가 소매로 내 얼굴을 닦아 준다.',{cam:'in'}],[YEON61,'자, 울면서 두면 반칙이야. 선 네가 해.']],
  win:[[YEON61,'…졌네.'],[YEON61,'이거 적어 놔야지. 연필 있어?',{emo:'smile'}],[null,'연우가 공책을 편다. ‘연우 211승, 재하 4승’. 4를 지우고 5라고 쓴다.'],[ME,'어, 제가 이긴 건데요.'],
   [YEON61,'알아. 근데 이건 재하 줄래. 마지막 판은 걔가 이긴 걸로 하자.'],[YEON61,'걔 이거 보면 되게 좋아할 거야. 말은 안 하고 귀만 빨개지겠지.'],[YEON61,'됐다. 이제 안 떨린다. 가자.',{emo:'stern'}]],
  lose:[[YEON61,'이겼다. 봐, 아직 안 죽었지.',{emo:'smile'}],[ME,'한 판만 더 해요. 저 앞이 안 보여서 잘못 뒀어요.'],[YEON61,'그래. 천천히 해. 나 시간 많아.']]},
 55:{name:'일 분',place:'그날 밤, 23시 59분',bg:'c2gate.jpg',who:[JAEHA],
  about:'문은 60초 동안 열린다. 놓으면 닫히니 끝까지 붙잡고 있어야 한다.',
  got:['두 사람이 1분 동안 만났습니다.','시계방 시계 하나는 1분 느립니다.'],
  q:['문 붙잡기'],
  open:[[null,'23시 58분. 유리병의 모래를 시계 위에 붓는다.',{bg:'c2gate.jpg'}],[IJA,'한번 열면 못 늘려요. 60초예요. 그 시계로 재세요.',R],[JOSA,'바꾸지 마십시오. 아무것도요.'],[ME,'네. 문만 잡고 있을게요.'],
   [JAEHA,'배달원님.'],[ME,'네?'],[JAEHA,'…아니에요. 이따 말할게요.'],[null,'시계 한가운데에 금이 간다. 빛이 새어 나온다. 두 손으로 문을 잡는다.',{cam:'in'}]],
  fail:[[[ME,'…다시 해 보자.']]],
  close:[[null,'댕.',{sfx:'deny'}],[null,'문이 닫혔다. 시계 뒤에는 아무것도 없다. 바닷소리만 난다.'],[JAEHA,'…….'],[ME,'재하 씨.',{emo:'down'}],
   [JAEHA,'손 괜찮아요? 문 무거웠을 텐데.'],[null,'내려다보니 손바닥이 다 까졌다. 하나도 몰랐다.',{cam:'in'}],[JAEHA,'아까 하려던 말이요. 고마워요. 1분.'],[null,'봄. 부두 뒤 시계방.',{bg:'c2shop.jpg'}],
   [null,'가방에 편지가 한 통 있다. 봉투의 글씨가 연우의 것이 아니다.',{sfx:'open'}],[JAEHA,'어서 오세요. 아, 배달원님.'],[ME,'편지 왔어요. 증기문명에서요. 내일이 씨가 보내셨어요.'],[JAEHA,'…내일이가요?'],
   [null,'재하가 의자에 앉아서 봉투를 뜯는다. 안에 편지가 한 장, 그리고 낡은 공책이 한 권 있다.'],[NAE2,'‘어머니는 지난주에 편하게 가셨어요. 주무시다가요. 목도리는 같이 보내 드렸어요. 그건 아무도 안 빌려주셨거든요, 저 말고는.’',{as:['내일의 편지','','']}],[NAE2,'‘그날 다녀오시고 석 달을 매일 웃으셨어요. 귀가 진짜 빨갛더라고, 하시면서요. 이건 어머니가 아저씨 드리라고 하신 거예요.’',{as:['내일의 편지','','']}],[null,'재하가 공책을 편다. 맨 뒷장에 ‘연우 211승, 재하 5승’이라고 적혀 있다.'],
   [JAEHA,'…5승이네.'],[JAEHA,'나 4승인데. 연우야, 나 4승이야.'],[null,'재하가 공책에 이마를 댄다. 한참을 그러고 있는다. 귀가 빨갛다.',{cam:'in'}],[null,'벽에 걸린 시계들이 다 간다. 모두 같은 시각인데 하나만 다르다.'],
   [ME,'저… 재하 씨. 이 시계 1분 느린데요.'],[JAEHA,'알아요.'],[JAEHA,'그건 안 고칠 거예요.',{emo:'smile'}],[null,'밖에서 누가 문을 두드린다. 손님이다.',{sfx:'open'}],
   [JAEHA,'네, 들어오세요. 오래 기다리셨어요?'],[null,'“아니요, 저도 방금 왔어요.”'],[JAEHA,'…….'],[JAEHA,'네. 앉으세요. 봐 드릴게요.',{emo:'smile'}]]}
})})();

// ── 챕터2의 퍼즐 ── 규칙은 Puz.K, 문제는 Puz.LV, 화면은 Puz.V에 더한다. 형식은 wild.js와 같다
(()=>{
 const {K,LV,V,rng}=Puz,seq_=n=>[...Array(n).keys()],mixed=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},$a=(b,a)=>b.querySelector(`[data-a="${a}"]`),each=(b,q,f)=>b.querySelectorAll(q).forEach(f),im=(n,c='')=>`<img class="${c}" alt="" src="${art(n)}" draggable="false">`;
 // 톱니 맞추기: 누른 톱니가 45도 돌고, 물린 톱니도 함께 돈다. 홈이 모두 위로 오면 풀린다
 K.ring={
  init:l=>({n:l.at.length,link:l.link,v:[...l.at],spin:[...l.at]}),
  push(s,k){for(const[j,d]of[[k,1],...s.link.filter(e=>e[0]===k).map(e=>[e[1],e[2]])]){s.v[j]=(s.v[j]+d+8)%8;s.spin[j]+=d}},
  act(s,k){K.ring.push(s,k);return s.v.every(v=>!v)?['solved']:['ok']},
  hint(s){const q=[[s.v,null]],seen=new Set([s.v.join()]);for(const[v,f]of q){for(let k=0;k<s.n;k++){const z={v:[...v],spin:[...v],link:s.link};K.ring.push(z,k);const g=f??k;if(z.v.every(x=>!x))return g;const id=z.v.join();if(!seen.has(id)){seen.add(id);q.push([z.v,g])}}}return 0}};
 V.ring={html(s){const R=[[96,70],[68,44],[42,18]].slice(3-s.n),gear=(r,n)=>{let d='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2,w=Math.PI/n;for(const[k,q]of[[-.5,r],[-.3,r+5],[.3,r+5],[.5,r]]){const t=a+w*k*2*.5;d+=(d?'L':'M')+(100+q*Math.sin(t)).toFixed(2)+' '+(100-q*Math.cos(t)).toFixed(2)}}return d+'Z'},hole=r=>`M${100-r} 100a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
   return `<svg viewBox="-8 -8 216 216"><path class="mark" d="M100-6l7 -2h-14z"/>${R.map(([o,i],k)=>`<g data-a="${k}" role="button" tabindex="0" aria-label="${k+1}번 톱니 돌리기" class="r${k+3-s.n}"><path fill-rule="evenodd" d="${gear(o-5,[36,26,16][k+3-s.n])}${hole(i)}"/><path class="notch" d="M96 ${100-o+7}h8v${o-i-12}h-8z"/>${[90,180,270].map(a=>`<circle cx="${100+(o+i)/2*Math.sin(a*Math.PI/180)}" cy="${100-(o+i)/2*Math.cos(a*Math.PI/180)}" r="2.6"/>`).join('')}</g>`).join('')}<circle class="hub" cx="100" cy="100" r="13"/><path class="line" d="M100 2V84"/></svg>`},
  paint(b,s){s.spin.forEach((v,k)=>{const g=$a(b,k);g.style.transform=`rotate(${v*45}deg)`;g.classList.toggle('ok',!s.v[k])})},hint:h=>`[data-a="${h}"]`,note:s=>s.link.length?'물린 톱니는 함께 돕니다.':'',ctl:()=>[['reset','처음부터','']]};
 LV[31]={kind:'ring',how:'톱니를 누르면 조금씩 돌아갑니다. 홈이 모두 위쪽 바늘 밑에 한 줄로 오게 맞추세요.',lv:[{at:[5,3],link:[]},{at:[3,6,5],link:[[0,1,-1]]},{at:[3,6,2],link:[[0,1,1],[1,2,-1],[0,2,1]]}]};
 const c_=CAST;
 LV[32]={kind:'letter',how:'승선표를 고른 다음 주인을 누르세요. 표에 묻은 것과 사람들의 말을 맞춰 보면 답은 하나입니다.',lv:[
  {who:[c_.OH,c_.KIM,c_.SEO,c_.PARK],env:{r:['기름때가 묻었다','도장 두 개'],b:['바닷물 자국','도장 두 개'],g:['기름때가 묻었다','도장 하나'],y:['바닷물 자국','도장 하나']},ans:{[c_.OH]:'y',[c_.KIM]:'b',[c_.SEO]:'g',[c_.PARK]:'r'},
   say:{[c_.OH]:'도장은 하나만 받았습니다. 기름때요? 그런 건 안 묻었을 겁니다.',[c_.KIM]:'바닷물이요. 구명정에서 다 젖었거든요. 도장은 두 번 찍혔고요.',[c_.SEO]:'기관실 옆에 앉아 있었어요. 손이 새까매졌으니까 표도 그럴걸요.',[c_.PARK]:'서 주임님 거랑 같은 게 묻어 있었어요. 도장 수는 달랐고요.'}},
  {who:[c_.KANG,c_.MORAN,c_.BAN,c_.IJA],env:{r:['접힌 자국','바닷물 자국'],b:['접힌 자국','기름때가 묻었다'],g:['반듯하다','바닷물 자국'],y:['반듯하다','기름때가 묻었다']},ans:{[c_.KANG]:'y',[c_.MORAN]:'r',[c_.BAN]:'b',[c_.IJA]:'g'},
   say:{[c_.KANG]:'저는 표를 접지 않습니다. 그리고 바닷물은 안 닿았습니다.',[c_.MORAN]:'주머니에 접어 넣었지. 옷까지 다 젖어서 엉망이었어.',[c_.BAN]:'모란 씨하고 똑같이 접었는데, 나는 기관실에 있었어요.',[c_.IJA]:'저는 반듯하게 들고 있었어요. 습관이라서요.'}}]};
 // 주파수: 손잡이 셋으로 흐린 물결에 포갠다
 K.radio={init:l=>({to:l.to,v:[...l.from],max:[5,6,7]}),act(s,a){const k='abc'.indexOf(a[0]),d=a[1]==='+'?1:-1,v=s.v[k]+d;if(k<2&&(v<1||v>s.max[k]))return['deny'];s.v[k]=k===2?(v+8)%8:v;return s.v.every((x,i)=>x===s.to[i])?['solved']:['ok']},hint(s){const k=s.v.findIndex((x,i)=>x!==s.to[i]);const up=k===2?(s.to[2]-s.v[2]+8)%8<=4:s.to[k]>s.v[k];return'abc'[k]+(up?'+':'-')}};
 const wave=([a,f,p])=>seq_(121).map(i=>`${i*2.5},${(60-a*9.5*Math.sin(i/120*Math.PI*2*f+p*Math.PI/4)).toFixed(1)}`).join(' ');
 V.radio={html:s=>`<div class="rdScreen"><svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">${seq_(9).map(i=>`<path d="M${(i+1)*30} 0V120"/>`).join('')}<path d="M0 60H300"/><polyline class="to" points="${wave(s.to)}"/><polyline class="me"/></svg></div><div class="rdKnobs">${['높이','촘촘함','밀림'].map((t,k)=>`<div><b>${t}</b><span><button type="button" data-a="${'abc'[k]}-" aria-label="${t} 줄이기">−</button><i></i><button type="button" data-a="${'abc'[k]}+" aria-label="${t} 늘리기">+</button></span></div>`).join('')}</div>`,
  paint(b,s){b.querySelector('.me').setAttribute('points',wave(s.v));each(b,'.rdKnobs i',(e,k)=>e.style.transform=`rotate(${k===2?s.v[2]*45:-120+(s.v[k]-1)/(s.max[k]-1)*240}deg)`)},act:a=>a,hint:h=>`[data-a="${h}"]`};
 LV[33]={kind:'radio',how:'손잡이 셋을 돌려 밝은 물결을 흐린 물결에 꼭 맞게 포개세요.',lv:[{to:[4,2,0],from:[2,4,0]},{to:[3,5,3],from:[5,2,7]},{to:[2,3,6],from:[4,6,1]}]};
 // 순서 놓기: 두 장을 차례로 누르면 자리가 바뀐다
 K.order={init(l){const r=rng(l.card.length*7+l.card[0][1].length);let o;do o=mixed(seq_(l.card.length),r);while(o.filter((v,i)=>v===i).length>1);return{card:l.card,rule:l.rule||[],o,sel:null,last:null}},
  act(s,a){if(a==='go'){s.last=s.o.filter((v,i)=>v===i).length;return s.last===s.o.length?['solved']:['wrong']}if(s.sel==null)s.sel=a;else if(s.sel===a)s.sel=null;else{const i=s.o.indexOf(s.sel),j=s.o.indexOf(a);[s.o[i],s.o[j]]=[s.o[j],s.o[i]];s.sel=null;s.last=null}return['ok']},hint(s){const i=s.o.findIndex((v,k)=>v!==k);return i<0?'go':s.sel===i?s.o[i]:s.sel==null?i:s.sel}};
 V.order={html:s=>`${s.rule.length?`<ul class="orRule">${s.rule.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}<div class="orList" style="--n:${s.o.length}">${s.card.map(([t,x],i)=>`<button type="button" data-a="${i}"><i></i><span>${t?`<b>${t}</b>`:''}${x}</span></button>`).join('')}</div>`,
  paint(b,s){const L=b.querySelector('.orList');s.o.forEach((v,i)=>{const e=$a(b,v);e.style.order=i;e.firstChild.textContent=i+1;e.classList.toggle('on',s.sel===v)})},act:a=>a==='go'?a:+a,hint:h=>`[data-a="${h}"]`,note:(s,ev)=>ev==='wrong'?`${s.o.length}장 가운데 ${s.last}장이 제자리에 있습니다.`:'',ctl:()=>[['go','이 순서로 하기','primary']]};
 LV[36]={kind:'order',how:'편지 두 통을 차례로 누르면 자리가 바뀝니다. 이자의 말대로 읽을 순서를 정하세요.',lv:[
  {rule:['맨 처음은 재하의 인사입니다.','수술 이야기는 네 번째입니다.','어머니 편지 바로 뒤에 언니 편지를 둡니다.','배 사람들 편지는 어머니 편지보다 먼저입니다.','친구의 농담은 맨 끝입니다.'],card:[['재하','안녕하십니까. 아니, 안녕. 이번엔 삼촌 같지 않게 써 볼게.'],['배 사람들','방송 덕분에 다 내렸습니다. 마흔한 명 올림.'],['어머니','밥은 먹니. 반찬 보낼 데가 없어서 사진만 찍었다.'],['언니','엄마 무릎 수술 날짜 잡혔어. 큰 수술은 아니래. 진짜로.'],['재하 추신','네 화분 안 죽었어. 두 개 중에 하나는.'],['친구','너 내 책 언제 줘? 연체료 하루에 백 원씩 붙는다.']]},
  {rule:['식장 이야기는 세 번째입니다.','식장 이야기 바로 앞에는 아버지 편지를 둡니다.','고양이 이야기는 식장 이야기 바로 뒤입니다.','생일 편지는 선배 편지보다 먼저입니다.','조카의 그림은 맨 끝입니다.'],card:[['재하','어제 네 생일이더라. 케이크 샀는데 내가 다 먹었어. 초는 껐어.'],['아버지','아빠다. 아빠 글씨 못 알아본다고 엄마가 대신 쓴다. 보고 싶대. 내 말이 아니라 아빠 말이다.'],['재하','식장에서 전화 왔어. 미뤘어. 취소한 거 아니고 미룬 거야.'],['재하','가게에 고양이가 들어와서 안 나가. 이름은 너 오면 지으려고.'],['선배','네 자리 안 치웠다. 의자는 내가 쓴다. 네 거가 더 편해.'],['조카','(이모를 그렸다. 팔이 세 개다.)']]}]};
 LV[41]={kind:'order',how:'카드 두 장을 차례로 누르면 자리가 바뀝니다. 그날 저녁에 있었던 일을 차례대로 놓으세요.',lv:[
  {card:[['','가게 문을 닫았다. 벽시계들이 일곱 번 울렸다.'],['','세탁소에 들러서 맡겨 둔 양복을 찾았다.'],['','국수를 먹었다. 양복에 튈까 봐 의자에 따로 걸어 놨다.'],['','집에 와서 양복으로 갈아입었다. 넥타이를 네 번 다시 맸다.'],['','꽃집이 닫혀 있어서 문을 두드렸다. 양복 입은 걸 보더니 열어 주셨다.'],['','노란 꽃을 들고 빵집 앞을 지나갔다.']]},
  {card:[['','빵집 앞에서 신발 끈이 풀렸다. 꽃을 입에 물고 묶었다.'],['','끈을 다 묶고 시계를 봤다. 23시 40분. 넉넉했다.'],['','부두 불빛이 보였다. 23시 51분. 오늘도 십 분 먼저다.'],['','누가 불러 세웠다. 숨을 헐떡이고 있었다.'],['','다시 걸었다. 23시 53분이 됐다.'],['','기적이 울려서 뛰었다. 꽃잎이 떨어지는 줄도 몰랐다.'],['','배가 부두에서 한 뼘 떨어져 있었다. 자정이었다.']]}]};
 LV[52]={kind:'order',how:'편지 두 통을 차례로 누르면 자리가 바뀝니다. 오래된 편지부터 차례대로 놓으세요.',lv:[
  {card:[['','여기 온 지 딱 일 년 됐어. 오늘도 부두에 나갔다가 왔어.'],['','세 번째 겨울이야. 이제 부두에는 안 나가. 발이 시려서. 핑계야.'],['','부두에 안 나가니까 저녁이 비더라. 그래서 일을 구했어. 가로등 켜는 일이야. 사다리가 무서워.'],['','등 켜고 오는데 문 앞에 웬 애가 자고 있었어. 눈이 와서 일단 안으로 들였어.'],['','애가 아직도 이름을 안 알려 줘. 매일 내일 알려 준대. 그냥 내일이라고 부를래.'],['','내일이가 오늘 처음으로 나보고 엄마라고 했어. 못 들은 척했다가 혼났어.']]},
  {card:[['','내일이가 학교에 갔어. 가방이 애보다 커.'],['','내일이가 글씨를 배워서 제일 먼저 네 이름을 썼어. 내가 하도 말해서.'],['','내일이 키가 내 어깨까지 와. 침대에서 발이 나오는데도 안 바꾼대.'],['','내일이가 이제 나보다 커. 오늘 네 얼굴이 기억이 안 나서 놀랐어. 귀는 기억나.'],['','내일이가 남자를 데려왔어. 시계 고치는 사람이래. 웃기지.'],['','내일이 결혼했어. 목도리 빌려 달라길래 오늘만 빌려줬어.']]},
  {card:[['','집이 조용해. 내일이 쓰던 방에 네 시계를 걸어 놨어.'],['','나 할머니 됐어. 손녀 이름은 어제야. 내일이가 지었어. 웃기려고 그랬대.'],['','어제가 걷기 시작했어. 등 켜러 가면 뒤에서 따라와.'],['','사다리는 이제 못 올라가. 등은 어제가 켜고 나는 밑에서 잔소리만 해.'],['','겨울부터 다리가 말을 안 들어. 창가에 앉아 있으면 경첩이 보여. 아직도 멀쩡해.'],['','(봉투가 비어 있다.)']]}]};
 // 짐 싣기: 조각을 골라 칸에 놓는다. 고른 조각을 다시 누르면 돌아간다
 const turnP=p=>{const m=Math.max(...p.map(c=>c[1]));return norm(p.map(([x,y])=>[m-y,x]))},norm=p=>{const a=Math.min(...p.map(c=>c[0])),b=Math.min(...p.map(c=>c[1]));return p.map(([x,y])=>[x-a,y-b]).sort((u,v)=>u[1]-v[1]||u[0]-v[0])};
 K.pack={init(l){const r=rng(l.seed),w=l.w,h=l.h;for(;;){const own=Array(w*h).fill(-1);(l.hole||[]).forEach(i=>own[i]=-2);const P=[];let ok=1;while(own.includes(-1)&&ok){const st=own.indexOf(-1),c=[st],n=l.size[P.length%l.size.length];own[st]=P.length;while(c.length<n){const o=[...new Set(c.flatMap(i=>[i%w?i-1:-1,i%w<w-1?i+1:-1,i-w,i+w]))].filter(i=>own[i]===-1);if(!o.length)break;const t=o[Math.floor(r()*o.length)];own[t]=P.length;c.push(t)}if(c.length<3)ok=0;P.push(c)}if(!ok||P.length>l.name.length)continue;
    return{w,h,hole:l.hole||[],p:P.map((c,k)=>{const at=norm(c.map(i=>[i%w,i/w|0])),first=c.slice().sort((a,b)=>a-b)[0];let s=at;for(let t=Math.floor(r()*4);t--;)s=turnP(s);return{name:l.name[k],sol:at,to:first,s,at:null}}),sel:null}}},
  cells(s,k,at,sh){const p=s.p[k].s,[ax,ay]=sh||p[0],X=at%s.w,Y=at/s.w|0;return p.map(([x,y])=>[X+x-ax,Y+y-ay])},
  act(s,a){if(a[0]==='p'){const k=+a.slice(1),p=s.p[k];if(p.at!=null){p.at=null;s.sel=k;return['ok']}if(s.sel===k){p.s=turnP(p.s);return['ok']}s.sel=k;return['ok']}
    if(a==='turn'){if(s.sel==null)return['deny'];s.p[s.sel].s=turnP(s.p[s.sel].s);return['ok']}
    const i=+a.slice(1),on=s.p.findIndex((p,k)=>p.at!=null&&K.pack.cells(s,k,p.at).some(([x,y])=>y*s.w+x===i));if(on>=0){s.p[on].at=null;s.sel=on;return['ok']}if(s.sel==null)return['deny'];
    const used=new Set([...s.hole,...s.p.flatMap((p,k)=>p.at==null||k===s.sel?[]:K.pack.cells(s,k,p.at).map(([x,y])=>y*s.w+x))]),fit=sh=>K.pack.cells(s,s.sel,i,sh).every(([x,y])=>x>=0&&y>=0&&x<s.w&&y<s.h&&!used.has(y*s.w+x));
    // 누른 칸에 조각의 어느 칸을 맞춰도 들어가면 놓는다
    const sh=s.p[s.sel].s.find(fit);if(!sh)return['deny'];const[x,y]=s.p[s.sel].s[0];s.p[s.sel].at=i+(x-sh[0])+(y-sh[1])*s.w;s.sel=null;return s.p.every(p=>p.at!=null)?['solved']:['push']},
  hint(s){const same=p=>JSON.stringify(p.s)===JSON.stringify(p.sol),bad=s.p.findIndex(p=>p.at!=null&&(!same(p)||p.at!==p.to));if(bad>=0)return'p'+bad;const k=s.sel??s.p.findIndex(p=>p.at==null);if(s.sel==null)return'p'+k;return same(s.p[k])?'c'+s.p[k].to:'turn'}};
 const HUE=['#8a6a48','#4f7484','#8c4a3c','#6a7a4a','#7a5a7a','#a07a34','#4a5a78','#7a7468'];
 V.pack={html:s=>`<div class="pkGrid" style="--w:${s.w};--h:${s.h}">${seq_(s.w*s.h).map(i=>s.hole.includes(i)?'<span class="hole"></span>':`<button type="button" data-a="c${i}" aria-label="${i%s.w+1}열 ${(i/s.w|0)+1}행"></button>`).join('')}</div><div class="pkTray">${s.p.map((p,k)=>`<button type="button" data-a="p${k}" aria-label="${p.name}"><span></span><b>${p.name}</b></button>`).join('')}</div>`,
  paint(b,s){const own={},top={};s.p.forEach((p,k)=>{if(p.at==null)return;const c=K.pack.cells(s,k,p.at);c.forEach(([x,y])=>own[y*s.w+x]=k);top[c[0][1]*s.w+c[0][0]]=k});each(b,'.pkGrid button',e=>{const i=+e.dataset.a.slice(1),k=own[i];e.style.background=k==null?'':HUE[k];const n=(d,ok)=>ok&&own[i+d]===k;e.style.boxShadow=k==null?'':[[-1,i%s.w>0,'3px 0'],[1,i%s.w<s.w-1,'-3px 0'],[-s.w,true,'0 3px'],[s.w,true,'0 -3px']].filter(([d,ok])=>!n(d,ok)).map(([,,o])=>`inset ${o} 0 #0006`).join(',');e.textContent=top[i]!=null?s.p[top[i]].name:''});
   s.p.forEach((p,k)=>{const e=$a(b,'p'+k);e.classList.toggle('used',p.at!=null);e.classList.toggle('on',s.sel===k);const W=Math.max(...p.s.map(c=>c[0]))+1,H=Math.max(...p.s.map(c=>c[1]))+1;e.firstChild.style.cssText=`--w:${W};--h:${H}`;e.firstChild.innerHTML=p.s.map(([x,y])=>`<i style="grid-area:${y+1}/${x+1};background:${HUE[k]}"></i>`).join('')})},act:a=>a,hint:h=>`[data-a="${h}"]`,note:(s,ev)=>ev==='deny'&&s.sel!=null?'거기에는 안 들어갑니다. 돌려 보세요.':s.sel!=null?`${s.p[s.sel].name}: 놓을 칸을 누르세요.`:'실을 짐을 고르세요.',ctl:s=>[['turn','돌리기','',s.sel==null],['reset','처음부터','']]};
 LV[40]={kind:'pack',how:'짐을 고르고 칸을 눌러 싣습니다. 빈칸이 남지 않게 모두 실으세요. 실은 짐을 누르면 다시 꺼냅니다.',lv:[{w:5,h:4,seed:12,size:[4,4,4,4,4],name:['이불','난로','사과 상자','주전자','책'],hole:[]},{w:6,h:5,seed:31,size:[5,4,4,5,4,4],name:['작은 침대','외투','장난감','사과 상자','담요','등잔','모자'],hole:[0,29]}]};
 // 찢어진 영수증: 두 조각을 차례로 누르면 자리가 바뀌고, 같은 조각을 두 번 누르면 뒤집힌다
 K.tear={init(l){const r=rng(l.seed),n=l.w*l.h;let o;do o=mixed(seq_(n),r);while(o.some((v,i)=>v===i));return{w:l.w,h:l.h,top:l.top,all:l.all,o,flip:seq_(n).map(()=>r()<.45?1:0),sel:null}},
  act(s,a){if(s.sel==null)s.sel=a;else if(s.sel===a){s.flip[a]^=1;s.sel=null}else{const i=s.o.indexOf(s.sel),j=s.o.indexOf(a);[s.o[i],s.o[j]]=[s.o[j],s.o[i]];s.sel=null}return s.o.every((v,i)=>v===i)&&s.flip.every(f=>!f)?['solved']:['ok']},hint(s){if(s.sel!=null){if(s.flip[s.sel])return s.sel;const i=s.sel;return s.o[i]===i?s.o.find((v,k)=>v!==k)??i:s.o[i]}const f=s.flip.findIndex(v=>v);return f>=0?f:s.o.findIndex((v,k)=>v!==k)}};
 const receipt=`<div class="rcpt"><h4>시간 우편국</h4><p>영수증</p><dl><dt>빌린 시각</dt><dd>23시 52분</dd><dt>빌린 시간</dt><dd>1분</dd><dt>빌려준 사람</dt><dd>한재하</dd><dt>빌린 사람</dt><dd class="hand">신입 배달원</dd></dl><p class="hand">꼭 갚겠습니다. 고맙습니다!</p></div>`;
 V.tear={html:s=>`<div class="trBoard" style="--w:${s.w};--h:${s.h};--all:${s.all}">${seq_(s.w*s.h).map(i=>`<button type="button" data-a="${i}" aria-label="영수증 조각"><span><span style="left:${-(i%s.w)*100}%;top:${-(i/s.w|0)*100}%">${receipt}</span></span></button>`).join('')}</div>`,
  paint(b,s){s.o.forEach((v,i)=>{const e=$a(b,v);e.style.left=i%s.w*100/s.w+'%';e.style.top=(i/s.w|0)*100/s.h+'%';e.firstChild.style.transform=s.flip[v]?'rotate(180deg)':'';e.classList.toggle('on',s.sel===v)})},hint:h=>`[data-a="${h}"]`,note:s=>s.sel!=null?'바꿀 조각을 누르세요. 같은 조각을 한 번 더 누르면 뒤집힙니다.':''};
 LV[43]={kind:'tear',how:'조각 두 개를 차례로 누르면 자리가 바뀝니다. 같은 조각을 두 번 누르면 위아래가 뒤집힙니다.',lv:[{w:3,h:2,all:4,seed:4},{w:3,h:4,all:4,seed:9}]};
 // 편지 쓰기: 정답이 없다. 고른 문장이 그대로 편지가 된다
 K.write={init:l=>({line:l.line,pick:[]}),act(s,a){if(a==='undo'){if(!s.pick.length)return['deny'];s.pick.pop();return['ok']}if(a==='go')return s.pick.length===s.line.length?['solved']:['deny'];if(s.pick.length>=s.line.length)return['deny'];s.pick.push(a);return['ok']},hint:s=>s.pick.length<s.line.length?0:'go'};
 V.write={html:()=>'<div class="wrPaper"></div><div class="wrPick"></div>',paint(b,s){b.querySelector('.wrPaper').innerHTML=s.pick.map((k,i)=>`<p>${s.line[i][k]}</p>`).join('')+(s.pick.length<s.line.length?'<p class="now"></p>':'<p class="by">배달원 드림</p>');b.querySelector('.wrPick').innerHTML=s.pick.length<s.line.length?s.line[s.pick.length].map((t,k)=>`<button type="button" data-a="${k}">${t}</button>`).join(''):''},act:a=>isNaN(a)?a:+a,hint:h=>`[data-a="${h}"]`,ctl:s=>[['undo','한 줄 지우기','',!s.pick.length],['go','봉투에 넣기','primary',s.pick.length<s.line.length]]};
 LV[44]={kind:'write',how:'쓸 말을 골라 편지를 쓰세요. 고른 문장이 그대로 편지가 됩니다.',lv:[{line:[['재하 씨, 저 배달원이에요.','재하 씨. 말로 하려고 했는데 안 나와서 써요.','재하 씨, 이거 지금 읽어 주세요.'],['그날 23시 52분에 재하 씨를 붙잡은 사람, 저예요.','1분만 빌려 달라고 한 게 저였어요.','재하 씨가 늦은 거, 저 때문이에요.'],['꽃 들고 계셨잖아요. 웃으면서 그러라고 하셨고요.','급하신 줄 몰랐어요. 물어보지도 않았어요.','고맙다고 인사도 제대로 못 하고 뛰어갔어요.'],['용서해 달라는 말은 아니에요. 아셔야 될 것 같아서요.','연우 씨 편지는 제가 끝까지 배달할게요.','미안해요. 이 말밖에 못 쓰겠어요.']]}]};
 LV[48]={kind:'light',how:'거울을 누르면 방향이 바뀝니다. 등대의 빛을 모든 신호등에 보내세요.',lv:[[1,3],[1,4],[2,6]].map(([v,n],i)=>{for(let k=0;;k++){const l=Puz.GEN.light(v,rng(480+i*70+k));if((l.flip.match(/1/g)||[]).length>=n)return l}})};
 // 사진: 잠깐 보여 준 얼굴을 제자리에 놓는다
 K.photo={init:l=>({who:l.who,row:l.row,at:{},sel:null,show:true,last:null}),act(s,a){if(a==='hide'){s.show=false;return['ok']}if(a==='look'){s.show=true;return['ok']}if(s.show)return['deny'];if(a==='go'){if(Object.keys(s.at).length<s.who.length)return['deny'];s.last=s.who.filter((_,i)=>s.at[i]===i).length;return s.last===s.who.length?['solved']:['wrong']}
   if(a[0]==='w'){const k=+a.slice(1);s.sel=s.sel===k?null:k;return['ok']}const i=+a.slice(1);if(s.sel==null){if(s.at[i]!=null){delete s.at[i];return['ok']}return['deny']}for(const j in s.at)if(s.at[j]===s.sel)delete s.at[j];s.at[i]=s.sel;s.sel=null;s.last=null;return['ok']},
  hint(s){if(s.show)return'hide';const i=s.who.findIndex((_,k)=>s.at[k]!==k);return i<0?'go':s.sel===i?'s'+i:'w'+i}};
 const who=(w,c='')=>{const id='ph'+(who.n=(who.n||0)+1);(typeof w==='number'?Doll.draw([w+100,...Array(9).fill(-1)],-1,560):Doll.draw(w,-1,560)).then(u=>document.querySelectorAll('.'+id).forEach(e=>e.src=u));return `<img class="${id} ${c}" alt="" src="${BLANK}" draggable="false">`};
 V.photo={html(s){const f=s.who.map(([w])=>who(w));s.pic=f;return `<div class="phFrame" style="--n:${s.row}">${s.who.map((_,i)=>`<button type="button" data-a="s${i}" aria-label="사진의 ${i+1}번 자리"></button>`).join('')}</div><div class="phTray">${mixed(seq_(s.who.length),rng(s.who.length*3)).map(k=>`<button type="button" data-a="w${k}">${f[k]}<b>${s.who[k][1]}</b></button>`).join('')}</div>`},
  paint(b,s){b.classList.toggle('show',s.show);s.who.forEach((w,i)=>{const e=$a(b,'s'+i),k=s.show?i:s.at[i];if(e.dataset.k!==String(k)){e.dataset.k=k;const im_=k==null?null:$a(b,'w'+k).firstChild.src;e.innerHTML=k==null?'':`<img alt="" class="${s.pic[k].match(/class="(\w+)/)[1]}" src="${im_}"><b>${s.who[k][1]}</b>`}e.classList.toggle('has',k!=null)});s.who.forEach((_,k)=>{const e=$a(b,'w'+k);e.classList.toggle('on',s.sel===k);e.classList.toggle('used',!s.show&&Object.values(s.at).includes(k))})},act:a=>a,hint:h=>`[data-a="${h}"]`,note:(s,ev)=>ev==='wrong'?`${s.who.length}명 가운데 ${s.last}명이 제자리에 있습니다.`:s.show?'누가 어디 있는지 기억해 두세요.':s.sel!=null?'서 있던 자리를 누르세요.':'사람을 고르세요.',ctl:s=>s.show?[['hide','기억했어요','primary']]:[['look','다시 보기',''],['go','다 놓았어요','primary',Object.keys(s.at).length<s.who.length]]};
 const D_=(c,...w)=>[c,...w,...Array(9-w.length).fill(-1)];
 LV[49]={kind:'photo',how:'사진을 잘 보고 누가 어디 있었는지 기억하세요. 사람을 고르고 서 있던 자리를 누르면 됩니다.',lv:[
  {row:4,who:[[D_(4,1,0,0,0),'과일 가게 주인'],[c_.YEON47,'연우'],[c_.NAE,'어릴 때 내일이'],[D_(1,5,5,1,2),'옆집 할아버지']]},
  {row:5,who:[[D_(5,-1,1,1,1),'선생님'],[D_(0,6,6,6,1),'신랑'],[c_.NAE2,'신부 내일이'],[c_.YEON47,'연우'],[D_(4,0,2,3,2),'주례']]},
  {row:3,who:[[D_(1,6,6,7,6),'다리지기'],[D_(5,7,5,5,0),'선원'],[c_.NAE2,'내일이'],[D_(4,1,1,2,1),'과일 가게 주인'],[c_.YEON47,'연우'],[D_(0,0,7,1,1),'등지기 신입']]}]};
 // 육십 초: 정해진 사람 수로 정확한 초를 모은다
 K.sum={init:l=>({...l,on:l.who.map(()=>0)}),got:s=>s.who.reduce((a,w,i)=>a+w[1]*s.on[i],0),act(s,a){s.on[a]^=1;const n=s.on.filter(Boolean).length;return K.sum.got(s)===s.to&&n===s.n?['solved']:['ok']},hint(s){const N=s.who.length;for(let m=0;m<1<<N;m++){const o=seq_(N).map(i=>m>>i&1);if(o.filter(Boolean).length===s.n&&s.who.reduce((a,w,i)=>a+w[1]*o[i],0)===s.to){const i=o.findIndex((v,k)=>v!==s.on[k]);return i}}return 0}};
 V.sum={html:s=>`<div class="smJar"><i></i><b></b></div><div class="smList">${s.who.map(([n,v,t],i)=>`<button type="button" data-a="${i}"><em>${v}초</em><span><b>${n}</b>${t}</span></button>`).join('')}</div>`,paint(b,s){const g=K.sum.got(s),n=s.on.filter(Boolean).length;b.querySelector('.smJar i').style.height=Math.min(100,(s.base+g)/60*100)+'%';b.querySelector('.smJar').classList.toggle('over',g>s.to);b.querySelector('.smJar b').innerHTML=`${s.base+g}초<small>${n} / ${s.n}명</small>`;s.on.forEach((v,i)=>$a(b,i).classList.toggle('on',!!v))},hint:h=>`[data-a="${h}"]`,note:s=>{const g=K.sum.got(s);return g>s.to?`${g-s.to}초 넘칩니다.`:`이번 줄에서 ${s.n}명에게 모두 ${s.to}초를 받아야 합니다.`}};
 LV[51]={kind:'sum',how:'시간을 받을 사람을 고르세요. 정해진 사람 수로 초가 정확히 맞아야 합니다.',lv:[
  {to:15,n:3,base:0,who:[['오 부장',4,'엘리베이터 문 잡아 주는 시간'],['김 대리',6,'신발 끈 묶는 시간'],['박 과장',7,'안경 찾는 시간'],['1호차 손님',2,'재채기 한 번'],['기관사',3,'기적 한 번 울리는 시간']]},
  {to:21,n:3,base:15,who:[['서 주임',9,'신호 하나 기다리는 시간'],['강 차장',4,'인사하는 시간'],['주방장',5,'달걀 깨는 시간'],['발명가',10,'잠깐 딴생각하는 시간'],['탐험가',8,'과자 한 봉지 뜯는 시간'],['쌍둥이 손님',3,'둘이 합쳐서 하품 한 번']]},
  {to:24,n:4,base:36,who:[['백 반장',11,'그날 뒤돌아본 시간'],['원금',7,'동전 세는 시간. 이름은 빼 달라고 했다'],['이자',5,'엄마 얼굴 떠올리는 시간'],['아이',1,'눈 깜빡'],['라크',6,'등대 불 붙이는 시간'],['학자',8,'차 한 모금 식히는 시간'],['문 조사관',3,'모자 벗는 시간']]}]};
 // 거울 부두: 한 번 움직이면 두 사람이 좌우가 뒤집힌 채 함께 움직인다. 벽에 막히면 제자리에 선다
 const MV=[[0,-1],[1,0],[0,1],[-1,0]];
 K.twin={step(s,z,d){const g=(p,W,[x,y])=>{const X=p%s.w+x,Y=(p/s.w|0)+y,t=Y*s.w+X;return X<0||Y<0||X>=s.w||Y>=s.h||W.includes(t)?p:t},m=MV[d];return[g(z[0],s.wa,m),g(z[1],s.wb,[-m[0],m[1]])]},
  path(s,from){const q=[[from,[]]],seen=new Set([from.join()]);for(const[z,p]of q){if(z[0]===s.ga&&z[1]===s.gb)return p;for(let d=0;d<4;d++){const n=K.twin.step(s,z,d),k=n.join();if(!seen.has(k)){seen.add(k);q.push([n,[...p,d]])}}}return null},
  init(l){const r=rng(l.seed),w=l.w,h=l.h,ri=n=>Math.floor(r()*n);for(;;){const mk=()=>mixed(seq_(w*h),r).slice(0,l.wall),s={w,h,wa:mk(),wb:mk(),ga:w-1,gb:0};const z=[(h-1)*w+ri(2),(h-1)*w+w-1-ri(2)];if(s.wa.includes(s.ga)||s.wb.includes(s.gb)||s.wa.includes(z[0])||s.wb.includes(z[1]))continue;const p=K.twin.path(s,z);if(!p||p.length<l.len||p.length>l.len+3)continue;return{...s,z,back:[]}}},
  act(s,d){if(d==='undo'){const z=s.back.pop();if(!z)return['deny'];s.z=z;return['ok']}const n=K.twin.step(s,s.z,d);if(n[0]===s.z[0]&&n[1]===s.z[1])return['deny'];s.back.push(s.z);s.z=n;return n[0]===s.ga&&n[1]===s.gb?['solved']:['ok']},hint(s){const p=K.twin.path(s,s.z);return p?p[0]:'undo'}};
 const half=(s,k,W,g,n)=>`<div class="twHalf h${k}"><p>${['지금의 부두','옛 부두'][k]}</p><div class="twGrid" style="--w:${s.w};--h:${s.h}">${seq_(s.w*s.h).map(i=>W.includes(i)?`<span class="wall">${im('q_crate0')}</span>`:`<span class="${i===g?'goal':''}">${i===g?im('q_goal'):''}</span>`).join('')}<img class="twMe" alt="${n}" src="${art('npc'+[25,29][k])}"></div></div>`;
 V.twin={html:s=>half(s,0,s.wa,s.ga,'재하')+half(s,1,s.wb,s.gb,'연우'),paint(b,s){each(b,'.twMe',(e,k)=>{const p=s.z[k];e.style.left=p%s.w*100/s.w+'%';e.style.top=((p/s.w|0)+1)*100/s.h+'%'})},act:a=>a==='undo'?a:+a,hint:h=>`.pzCtl [data-a="${h}"]`,dirs:{ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3},note:()=>'',ctl:s=>[[3,'←','dir'],[0,'↑','dir'],[2,'↓','dir'],[1,'→','dir'],['undo','되돌리기','',!s.back.length],['reset','처음부터','',!s.back.length]]};
 LV[53]={kind:'twin',how:'방향을 고르면 재하가 그쪽으로 한 칸 갑니다. 연우는 좌우가 반대로 움직입니다. 두 사람을 동시에 손잡이 앞에 세우세요.',lv:[{w:4,h:4,wall:3,len:7,seed:3},{w:5,h:4,wall:6,len:9,seed:8},{w:5,h:5,wall:8,len:12,seed:21}]};
 // 일 분: 문을 붙잡고 있는 동안만 시간이 간다. 짧게 한 번 누르면 손을 떼도 계속 붙잡는다
 const LINES=[[2,'JAEHA','…왔어?'],[4.6,'YEON61','응. 많이 기다렸지.'],[8,'JAEHA','아니야. 나도 방금 왔어.'],[11.5,'YEON61','거짓말. 귀 빨간 거 봐.'],[14.6,'JAEHA','저번엔 미안. 일 분 늦어서.'],[18,'YEON61','괜찮아. 나는 삼십삼 년 늦었는데, 뭐.'],[22,'JAEHA','목도리 아직 하고 있네. 코 다 빠졌는데.'],[25.6,'YEON61','네가 떠서 그래. …나 많이 늙었지.'],[29.2,'JAEHA','응. 예쁘다.'],[32.4,'YEON61','…나 딸 있어. 내일이. 저기 밖에 있어.'],[36,'JAEHA','알아. 침대 작지 않았어?'],[39,'YEON61','열두 살까지 잤어. 발이 다 나오는데도.'],[42.4,'JAEHA','잘했네. 잘 살았네, 연우야.'],[45.6,'YEON61','응. 나 잘 살았어. 너도 그래야 돼.'],[49.2,'JAEHA','…십 초 남았다.'],[51.4,'YEON61','재하야. 나 먼저 가 있을게.'],[54.6,'YEON61','천천히 와. 이번엔 늦어도 돼.'],[57.6,'JAEHA','…응. 천천히 갈게.']];
 K.hold={init:()=>({t:0,on:false}),act:()=>['ok'],hint:()=>'hold'};
 V.hold={html:()=>`<div class="hdDoor"><i class="gap"></i>${im('npc25','ja')}${im('npc29','ye')}<i class="leaf l"></i><i class="leaf r"></i></div><p class="hdSay" aria-live="polite"><b></b><span></span></p>`,paint(){},hint:()=>'[data-a=hold]',act:()=>null,ctl:()=>[['hold','문 붙잡기','primary grip']],
  // 화면이 붙은 뒤 한 번 불린다. done을 부르면 풀린 것으로 본다
  start(b,s,done,alive){const main=b.closest('.pzMain'),btn=()=>main.querySelector('[data-a=hold]'),door=b.querySelector('.hdDoor'),say=b.querySelector('.hdSay');let last=performance.now(),open=0,line=-1,sec=-1,down=0,lock=false,first=true;
   const grab=()=>{if(s.on&&lock){lock=false;return}down=performance.now();s.on=true;lock=false;if(first){first=false;SFX.play('open');Scn.tune=21;syncMusic()}},drop=()=>{if(!down)return;if(performance.now()-down<260)lock=true;else{s.on=false}down=0};
   main.addEventListener('pointerdown',e=>{if(e.target.closest('[data-a=hold]')){e.preventDefault();grab()}});const up=()=>drop(),kd=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();grab()}},ku=e=>{if(e.key===' '||e.key==='Enter')drop()};
   addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('keydown',kd,true);addEventListener('keyup',ku);const off=()=>{removeEventListener('pointerup',up);removeEventListener('pointercancel',up);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku)};
   const loop=now=>{if(!alive()||!b.isConnected){off();return}const dt=Math.min(.1,(now-last)/1000);last=now;const paused=document.hidden||document.querySelector('.sheet');if(s.on&&!paused)s.t+=dt;open+=((s.on?1:0)-open)*Math.min(1,dt*(s.on?2.2:1.1));const end=s.t>57.5?Math.max(0,1-(s.t-57.5)/2.5):1;door.style.setProperty('--o',(open*end).toFixed(3));door.style.setProperty('--n',Math.min(1,s.t/26).toFixed(3));
    const k=LINES.findLastIndex(l=>l[0]<=s.t);if(k!==line){line=k;const[,w,t]=LINES[k];say.firstChild.textContent=PEOPLE[CAST[w]][0];say.lastChild.textContent=t;say.dataset.w=w;say.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260})}
    const left=Math.max(0,60-Math.floor(s.t));if(left!==sec){sec=left;const e=btn();if(e)e.innerHTML=first?'문 붙잡기':s.on?`붙잡는 중 <em>${left}</em>`:`문이 닫힙니다 <em>${left}</em>`;if(!first&&s.on&&s.t<7||left<=5&&left)SFX.play('turnTube',{v:.35})}btn()?.classList.toggle('held',s.on);
    if(s.t>=60){off();s.on=false;Scn.tune=0;return done()}requestAnimationFrame(loop)};requestAnimationFrame(loop)}};
 LV[55]={kind:'hold',how:'단추를 누르고 있으면 문이 열려 있습니다. 한 번 짧게 눌러도 계속 붙잡습니다.',lv:[{}]};
})();

// ── 챕터2의 걷는 장 ──
(()=>{
 const W=Wild.W;
 // 김은 세 번에 두 번 쉬고 한 번 뿜는다. 묶음마다 뿜는 때가 다르다
 W[35]={bg:'c2steam.jpg',tiles:[[0,1,'u_gate','골목 입구'],[1,0,'u_alley','골목'],[1,1,'u_vent0',''],[2,0,'u_vent0',''],[2,1,'u_street',''],[2,2,'u_vent0',''],[3,0,'n_market','과일 가게'],[3,1,'u_vent0',''],[4,1,'u_vent0',''],[4,2,'u_alley',''],[5,0,'u_vent0',''],[5,1,'u_vent0',''],[6,1,'u_house','굴뚝 두 개 있는 집']],
  G:{2:0,3:1,5:2,7:0,8:1,10:2,11:0},on:(i,t)=>W[35].G[i]!=null&&(t+W[35].G[i])%3===2,init:()=>({at:0,ask:0}),
  q:s=>[['과일 파는 사람 찾기','하수구는 두 번 쉬고 한 번 김을 뿜습니다. 붉은 칸은 다음에 김이 솟는 곳입니다. 과일 가게까지 가세요.'],['굴뚝 두 개 있는 집 찾기','김을 피해 골목 끝의 집까지 가세요.']],
  next(s,i){if(W[35].on(i,s.t))return['fail'];if(i===6&&!s.ask){s.ask=1;return['say:mail','done']}if(i===12&&s.ask)return['done','win'];return[]},hot:s=>Object.keys(W[35].G).map(Number).filter(i=>W[35].on(i,s.t+1)),pic:(s,i)=>W[35].on(i,s.t)?'u_vent1':'',wait:1};
 // 짝시계를 사이에 두고 두 방을 오간다. 물건은 하나씩만 시계를 지난다
 W[37]={bg:'c2shop.jpg',tiles:[[1,1,'u_clock','짝시계'],[0,1,'u_bench','작업대'],[1,0,'u_clocks','벽시계'],[2,1,'u_mail','서랍장'],[2,2,'u_door','가게 문'],[0,2,'u_window','창가']],
  NAME:['짝시계','탁자','창문','서랍장','현관','침대'],PIC:['u_clock','u_mail','u_window','u_bench','u_door','u_bed'],init:()=>({at:0,past:0,hold:'',box:'',seen:0,took:[],put:0,apple:0}),
  q:s=>{const h=s.hold?`들고 있는 것: ${s.hold}`:s.box?`시계 속: ${s.box}`:'빈손';return[['연우의 방 살펴보기','짝시계 앞에서 ‘저쪽으로 넘어가기’를 눌러 연우의 방으로 가세요. 창문을 살펴보세요.',h],['경첩과 나사 보내기',s.put?'나사도 필요합니다. 시계방 서랍장에 있습니다.':'시계방 작업대에서 경첩을 찾아 짝시계에 넣고, 저쪽에서 꺼내 창문에 다세요. 하나씩만 들 수 있습니다.',h],['사과 보내기','연우의 탁자에서 사과를 받아 짝시계에 넣고, 시계방에서 꺼내세요.',h]]},
  flip(s){if(s.at)return['deny'];if(s.hold)return['deny','say:clock'];s.past=1-s.past;s.hold=s.box;s.box='';return['warp']},flipName:s=>s.at?'짝시계 앞에서만 넘어갑니다':s.past?'시계방으로 넘어가기':'저쪽으로 넘어가기',
  next(s,i){if(i===0&&s.hold&&!(s.past&&s.hold!=='사과')){if(!s.past&&s.hold==='사과')return[];s.box=s.hold;s.hold='';return['lit',...(s.box==='경첩'?['say:hinge']:[])]}
   if(s.past&&i===2&&!s.seen){s.seen=1;return['say:paper','done']}
   if(!s.past&&s.seen&&!s.hold&&!s.box){if(i===1&&!s.took.includes('경첩')){s.took.push('경첩');s.hold='경첩';return['lit']}if(i===3&&s.took.includes('경첩')&&!s.took.includes('나사')&&s.put){s.took.push('나사');s.hold='나사';return['lit']}}
   if(s.past&&i===2&&s.hold==='경첩'){s.hold='';s.put=1;return['lit']}if(s.past&&i===2&&s.hold==='나사'&&s.put){s.hold='';s.put=2;return['lit','say:fix','done']}
   if(s.past&&i===1&&s.put===2&&!s.apple){s.apple=1;s.hold='사과';return['lit','say:apple']}if(!s.past&&i===1&&s.hold==='사과')return['done','win'];return[]},
  pic:(s,i)=>s.past?W[37].PIC[i]:'',tag:(s,i)=>s.past&&i===2&&s.seen&&s.put<2?(s.put?'나사 없음':'종이 끼움'):!i&&s.box?s.box:'',name:(s,i)=>s.past?W[37].NAME[i]:''};
 // 내일이는 한 칸 뒤에서 따라온다. 내일이가 가로등에 닿아야 불이 켜진다. 얼음 위에서는 멈출 수 없다
 W[39]={bg:'c2snow.jpg',LAMP:[2,5,7,10,12],LEFT:14,tiles:[[0,1,'u_homew','연우의 집'],[1,0,'u_snow',''],[1,1,'u_lampo','가로등'],[2,0,'u_ice','얼음'],[2,1,'u_snow',''],[2,2,'u_lampo','가로등'],[3,0,'u_pine','솔숲'],[3,1,'u_lampo','가로등'],[4,1,'u_ice','얼음'],[4,2,'u_snow',''],[5,0,'u_lampo','가로등'],[5,1,'u_snow',''],[4,0,'u_lampo','가로등'],[3,2,'u_ice','얼음']],
  init:()=>({at:0,baby:0,lit:[],left:W[39].LEFT}),q:s=>[['가로등 다섯 개 켜기','내일이가 한 칸 뒤에서 따라옵니다. 내일이가 가로등에 닿으면 불이 켜집니다. 해가 지기 전에 다 켜세요.',[s.lit.length,5]],['집으로 돌아가기','내일이와 함께 집으로 돌아가세요.',[Math.max(0,s.left),null,'해 질 때까지']]],
  next(s,i){s.left--;if(i!==s.from)s.baby=s.from;const ev=[],b=s.baby;if(W[39].LAMP.includes(b)&&!s.lit.includes(b)){s.lit.push(b);ev.push('lit');if(s.lit.length===1)ev.push('say:lamp');if(s.lit.length===5)ev.push('done')}if([3,8,13].includes(b))ev.push('say:slip');if(s.lit.length===5&&i===0)return[...ev,'done','win'];return s.left<=0?[...ev,'fail']:ev},
  pic:(s,i)=>s.lit.includes(i)?'u_lampw':'',figs:s=>s.baby===s.at?[]:[['npc30',s.baby,'내일이','baby']],tag:(s,i)=>i===0&&s.lit.length<5?`남은 걸음 ${s.left}`:''};
 // 안개: 둘레만 보인다. 재하의 발자국에는 꽃잎이 섞여 있다. 다른 발자국은 다른 사람의 것이다
 W[45]={bg:'c2pier.jpg',LEFT:11,WAY:[0,2,4,6,8,10,13],ODD:[1,5,9,11],tiles:[[0,1,'u_post','부두 입구'],[1,0,'u_pier',''],[1,1,'u_pier',''],[2,0,'u_street',''],[2,1,'u_pier',''],[2,2,'u_pier',''],[3,1,'u_ticket','매표소'],[3,0,'u_street',''],[4,1,'u_pier',''],[4,0,'u_street',''],[5,1,'u_post',''],[4,2,'u_pier',''],[5,0,'u_beacon','등대'],[6,1,'u_ship','새벽호']],
  init:()=>({at:0,seen:[0,1,2],left:W[45].LEFT,told:0}),q:s=>[['발자국 따라가기','안개 때문에 바로 옆 칸만 보입니다. 재하의 발자국 옆에는 노란 꽃잎이 떨어져 있습니다. 마르기 전에 따라가세요.',[s.left,null,'마를 때까지']]],
  next(s,i){s.left--;for(const j of Wild.near(45)[i])if(!s.seen.includes(j))s.seen.push(j);if(i===13)return['done','win'];if(s.left<=0)return['fail'];return i===4?['say:flower']:i===8?['say:watch']:[]},
  pic:(s,i)=>s.seen.includes(i)?'':'u_fog',tag:(s,i)=>!s.seen.includes(i)||i===s.at?'':W[45].WAY.includes(i)&&i!==13?'꽃잎 묻은 발자국':W[45].ODD.includes(i)?'큰 발자국':'',name:(s,i)=>s.seen.includes(i)?'':'안개'};
 // 같은 십 분이 되풀이된다. 언제 어디로 가야 하는지는 수첩에 남는다
 W[47]={bg:'c2pier.jpg',EV:[[52,1,'빵집 골목'],[54,4,'등대 앞길'],[57,3,'부두 문']],tiles:[[1,1,'u_clock','시계방'],[0,1,'u_alley','빵집 골목'],[1,0,'u_street','큰길'],[2,1,'u_gate','부두 문'],[2,2,'u_beacon','등대 앞길'],[3,1,'u_ship','새벽호']],
  init:()=>({at:0,day:1,help:[],know:[]}),q:s=>{const w=W[47],m=50+s.t;return[[`${['첫','두','세','네','다섯'][s.day-1]??s.day} 번째 밤, 23시 ${m}분`,'한 칸 움직이거나 기다리면 1분이 갑니다. 세 가지를 모두 하고 23시 59분에 새벽호 앞에 서세요.',`23시 ${m}분 · 한 일 ${s.help.length}/3`,false,true],...w.EV.map((e,k)=>[s.know.includes(k)?`23시 ${e[0]}분, ${e[2]}`:'아직 모르는 일','',null,s.help.includes(k),false])]},
  next(s,i){const w=W[47],m=50+s.t,ev=[],k=w.EV.findIndex(e=>e[0]===m&&e[1]===i);if(k>=0){s.help.push(k);if(!s.know.includes(k))s.know.push(k);ev.push('lit','say:e'+k)}
   if(m>=59){if(i===5&&s.help.length===3)return[...ev,'win'];const no=w.EV.findIndex((_,x)=>!s.know.includes(x));if(no>=0)s.know.push(no);Object.assign(s,{t:0,at:0,help:[],day:s.day+1});ev.push('day'+(no>=0?':'+no:''))}return ev},
  tag:(s,i)=>{const l=W[47].EV.map((e,k)=>[...e,k]).filter(e=>e[1]===i&&s.know.includes(e[3])).map(e=>`${e[0]}분`);return i===5?'59분':l.join(', ')},wait:1};
})();

// ── 챕터2의 영상 ──
Object.assign(FILMS,{47:[
 {bg:'c2pier.jpg',cls:'slow',ms:6200,t:'명단은 다시 마흔한 명이 됐다. 이번에 빠진 이름은 한재하다.'},
 {bg:'c2shop.jpg',cls:'dolly',ms:6200,t:'시계방 문은 열리지 않았다. 간판이 작아서 아무도 몰랐다.'},
 {bg:'c2pier.jpg',cls:'pan2',ms:6600,t:'연우는 매일 저녁 부두에 나왔다. 약속보다 십 분 먼저.',sfx:'alert'}
],55:[
 {bg:'c2snow.jpg',cls:'pan',ms:6400,t:'증기문명에서는 지금도 저녁마다 등이 켜진다. 어제가 켜고, 내일이가 밑에서 잔소리를 한다.'},
 {bg:'c2home.jpg',cls:'slow',ms:6200,t:'연우의 집 벽에 사진이 한 장 늘었다. 두 사람이 서 있다. 찍은 사람은 없다.'},
 {bg:'c2pier.jpg',cls:'pan2',ms:6200,t:'백 반장은 배 이름을 다시 칠했다. ‘연우호’. 글씨가 조금 삐뚤다.'},
 {bg:'c2shop.jpg',cls:'dolly',ms:6400,t:'고양이는 아직 가게에 산다. 이름은 ‘방금’이다.'},
 {bg:'era7_0',cls:'slow',ms:6400,t:'우편국에는 오늘도 편지가 온다.',big:'챕터2 끝',sub:'일 분 늦은 사람',sfx:'award'}
]});
// ═══ scenario.js ═══
// 시나리오 모드. 1~4장은 작은 판에서 규칙을 배우고, 5·7·8·12장은 정식 규칙의 대결, 6·9장은 걸어 다니는 장, 16·20·23·27·29장도 정식 규칙의 대결이 있다. 10·11장은 카드와 워프로 푸는 임무다. 13~18장은 백악기 생존, 19~30장은 장마다 다른 퍼즐로, 규칙은 wild.js에 있다.
// 대사는 story.js에 있다. 규칙은 engine.js를 그대로 쓰고, 여기서는 판을 차리고 지금 배울 행동만 열어 준다.
const Scn=(()=>{
 const KEY='TimeParadoxKR-scn',C=CAST,LAST=Object.keys(STORY).length;
 const nameOf=c=>PEOPLE[c][0];
 const cid=k=>D.find(d=>d.key===k).id,me=()=>P(0),bare=c=>[c+100,...Array(9).fill(-1)],hero=()=>Wallet.look(0);
 const is=(...types)=>a=>types.includes(a.type),mine=()=>owned(me()).length,url=b=>/\./.test(b)?b+'?v=1':art(b),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 let steps=[],busy=false,talk_=null,live=null,page=0;

 // ── 판 차리기 ──
 function board_(n,eras,foe){
  fresh(foe?['나',foe]:['나'],true,foe?[false,true]:[false]);
  G.es.forEach(e=>Object.assign(e,{inPlay:e.id in eras,destroyed:false,tiles:[],alt:false,seen:[],ruled:[],king:-1,until:0}));
  for(const id in eras)E(+id).tiles=eras[id].map((t,x)=>({id:t[0],owner:t[1]??-1,v:t[2]??0,guard:[]}));
  Object.assign(G,{round:2,serial:20,lead:0,turn:0,step:0,ap:3,queue:[],log:[[2,'시나리오 시작']],events:[],slots:[],rewind:null,lastBid:null});
  for(const p of G.ps)Object.assign(p,{e:7,x:6,money:0,dirt:0,hand:[],lock:[],next:[],lost:0});
  G.scn={n,i:0};me().look=hero()
 }
 const free=ids=>ids.map(i=>[i]),card_=k=>{const c=has(me(),k);return c==null?'.none':`.handcard[data-card="${c}"]`};
 // ── 1~4장: 할 일과 허용하는 행동 ──
 const PLAY={
  1:{set(){board_(1,{7:free([0,1,2,3,4,5])});G.scn.tiles=[0,1,2];me().money=5},steps:()=>[
   {q:'move',do:'위쪽 지역을 누르고 ‘이동’을 누르세요.',cue:'[data-k="7:0"]',allow:a=>a.type==='move'&&a.x===0,done:()=>me().x===0},
   {q:'flag',ap:0,do:'‘투자’를 눌러 토큰을 투자하세요.',cue:'.a-bid',allow:a=>a.type==='bid',done:()=>mine()>0},
   {q:'coin',ap:0,do:'‘토큰’을 눌러 토큰 3개를 받으세요.',cue:'.a-money',allow:is('money'),done:()=>!G.ap},
   {q:'end',ap:0,do:'‘차례 종료’를 누르세요.',cue:'.endTurn',allow:is('end'),done:()=>G.ap===3},
   {q:'more',do:'다른 지역으로 이동해 토큰을 투자하세요. 모두 두 곳을 차지하면 됩니다.',num:()=>[mine(),2],allow:is('move','bid','money','end'),done:()=>mine()>1},
   {q:'strong',do:'내 지역에 토큰을 더 투자해 한 곳의 영향력을 5로 만드세요.',num:()=>[Math.max(0,...owned(me()).map(t=>t.v)),5],allow:is('move','bid','money','end'),done:()=>owned(me()).some(t=>t.v>=5)}]},
  2:{set(){board_(2,{0:free([10,6,2,8,14,5])});const p=me();p.e=0;p.money=9;E(0).seen=[false]},steps:()=>[
   {q:'rule',do:'이웃 칸으로 옮겨 다니며 지역 세 곳에 투자하세요.',num:()=>[mine(),3],allow:is('move','bid','money','end'),done:()=>E(0).king===0},
   {q:'clean',do:'‘정화’로 시간오염을 1 이하로 낮추세요.',num:()=>[me().dirt,1,'오염'],cue:'.a-clean',allow:is('clean','end'),done:()=>me().dirt<=1}]},
  3:{set(){board_(3,{3:[[1,0,2],[7,0,2],[3],[9],[15],[12]],7:free([0,1,2,3,4,5])});const p=me();p.money=8;p.hand=[cid(68),D.filter(d=>d.key===68)[1].id,cid(110)];G.changes=[...futureIds.filter(c=>![130,156].includes(key(c))),cid(156),cid(130)]},steps:()=>[
   {q:'look',do:'시간선에서 ‘중세후기’ 그림을 누르세요.',cue:'#eraStrip button:first-child',allow:()=>false,done:()=>focus===3},
   {q:'warp',do:'‘워프’를 눌러 중세후기로 떠나세요.',cue:'.a-warp',allow:a=>a.type==='warp'&&a.to===3,done:()=>me().e===3},
   {q:'rule',do:'지역을 한 곳 더 차지해 중세후기를 지배하세요.',num:()=>[list(me(),3).length,3],allow:is('move','bid','money','end'),done:()=>E(3).king===0},
   {q:'change',ap:0,do:'카드 두 장 중 하나를 골라 확정하세요.',allow:()=>!!pending(),done:()=>!pending()&&me().changed>0},
   {q:'clean',do:'‘정화’로 시간오염을 3 이하로 낮추세요.',num:()=>[me().dirt,3,'오염'],cue:'.a-clean',allow:is('clean','end'),done:()=>me().dirt<=3},
   {q:'back',do:'‘워프’로 22세기에 돌아오세요.',cue:'.a-warp',allow:a=>a.type==='warp'&&a.to===7,done:()=>me().e===7}]},
  4:{set(){board_(4,{5:[[1,1,6],[6],[2,1,3],[8],[3,0,3],[5]]},'탐정');G.ps[1].look=bare(C.TAN);for(const p of G.ps)p.e=5;G.ps[1].x=2;G.ps[1].money=12;const p=me();p.money=3;p.hand=[cid(21),cid(2)];E(5).seen=[false]},steps:()=>[
   {q:'fund',do:'손패에서 ‘비밀 자금’을 눌러 사용하세요.',cue:()=>card_(21),allow:a=>key(a.card)===21,done:()=>has(me(),21)==null},
   {q:'jam',ap:0,do:'‘반란 선동’으로 위쪽 지역의 영향력을 낮추세요.',cue:()=>card_(2),allow:a=>key(a.card)===2&&a.xs?.[0]===0,done:()=>has(me(),2)==null},
   {q:'take',do:'위쪽 지역으로 이동해 토큰 2개 이상을 투자하세요.',cue:'[data-k="5:0"]',allow:a=>(a.type==='move'||a.type==='bid')&&a.x===0,done:()=>tile(5,0).owner===0,before(){if(me().money<6)me().money=6}},
   {q:'guard',do:()=>pending()?.who===0?'‘긴급 증원’을 골라 지역을 지키세요.':'차례를 마치고, 탐정이 공격하면 ‘긴급 증원’으로 막으세요.',cue:'.endTurn',
    before(){const p=me(),q=G.ps[1];p.hand.push(cid(47));if(p.money<5)p.money=5;q.x=0;q.money=tile(5,0).v+4},allow:a=>pending()?key(a.card)===47:a.type==='end',done:()=>has(me(),47)==null&&!pending()}]},
  // 10장: 차례가 끝날 때마다 물이 차서 내 지역의 영향력이 1씩 준다. 공기는 여섯 차례 분량이다.
  10:{set(){board_(10,{1:free([9,6,2,8,14,5]),7:free([0,1,2,3,4,5])},'잠수부');E(1).alt=true;E(1).seen=[true];G.ps[1].look=bare(C.DIV);Object.assign(G.ps[1],{e:1,x:3});const p=me();p.money=13;p.hand=[cid(68),D.filter(d=>d.key===68)[1].id];G.scn.air=6},
   end(){const e=E(1);if(me().e!==1)return;G.scn.air--;let n=0;for(const t of e.tiles)if(t.owner===0){t.v--;n++;decay(t)}if(n)log('물이 차올라 내 지역의 영향력이 1씩 줄었습니다.');check()},over:()=>G.scn.air<=0&&me().e===1,
   steps:()=>[
   {q:'dive',do:'‘워프’로 물에 잠긴 해양연맹에 내려가세요.',cue:'.a-warp',allow:a=>a.type==='warp'&&a.to===1,done:()=>me().e===1},
   {q:'find',ap:0,do:'잠수부가 있는 아래쪽 칸으로 가세요.',num:()=>[G.scn.air,0,'공기'],cue:'[data-k="1:3"]',allow:is('move','money','end'),done:()=>me().x===3},
   {q:'hold',do:'지역 세 곳을 차지해 바닥을 버티게 하세요. 차례가 끝날 때마다 영향력이 1씩 깎입니다.',num:()=>[list(me(),1).length,3],allow:is('move','bid','money','end'),done:()=>E(1).king===0},
   {q:'pull',do:'잠수부가 있는 아래쪽 칸으로 돌아가세요.',num:()=>[G.scn.air,0,'공기'],cue:'[data-k="1:3"]',allow:is('move','bid','money','clean','end'),done:()=>me().x===3},
   {q:'rise',do:'시간오염을 3 이하로 낮추고 ‘워프’로 22세기에 돌아가세요.',num:()=>[G.scn.air,0,'공기'],cue:()=>me().dirt>3?'.a-clean':'.a-warp',before(){if(has(me(),68)==null)me().hand.push(cid(68))},allow:a=>a.type==='warp'&&a.to===7||is('move','bid','money','clean','end')(a),done:()=>me().e===7,after(){Object.assign(G.ps[1],{e:7,x:6})}}]},
  // 11장: 팔린 미래(정보화시대로 바뀐 인공지능령)를 대격변으로 되돌린다.
  11:{set(){board_(11,{4:free([10,6,2,8,14,5]),5:free([1,7,13,9,5,3]),6:free([12,17,4,8,2,11]),7:free([0,1,2,3,4,5])},'안드로이드');G.ps[1].look=bare(C.ROB);const p=me();p.money=16;p.hand=[cid(68),D.filter(d=>d.key===68)[1].id,D.filter(d=>d.key===68)[2].id,cid(110),D.filter(d=>d.key===110)[1].id];deck11([150,156])},
   steps:()=>[
   {q:'back',do:'‘워프’로 산업혁명에 가세요. 두 시대 떨어져 있어 자유 좌표도 함께 씁니다.',cue:'.a-warp',allow:a=>a.type==='warp'&&a.to===5,done:()=>me().e===5},
   {q:'rule',do:'지역 세 곳을 차지해 산업혁명을 지배하세요.',num:()=>[list(me(),5).length,3],allow:is('move','bid','money','clean','end'),done:()=>E(5).king===0},
   {q:'pick',ap:0,do:'정보화시대를 원래 모습으로 뒤집을 카드를 고르세요.',allow:()=>!!pending(),done:()=>!pending()&&me().changed>0},
   {q:'again',do:'근세시대로 가서 지역 세 곳을 차지하고 다시 고르세요.',num:()=>[list(me(),4).length,3],skip:()=>E(6).alt,before(){deck11([150,130]);const p=me();if(has(p,68)==null)p.hand.push(cid(68));p.money=Math.max(p.money,12)},allow:a=>pending()?key(a.card)===150:a.type==='warp'?a.to===4:is('move','bid','money','clean','end')(a),done:()=>E(6).alt&&!pending()},
   {q:'home',do:'되돌아온 인공지능령으로 워프해 지역 한 곳을 차지하세요.',num:()=>[list(me(),6).length,1],before(){const p=me();if(has(p,68)==null)p.hand.push(cid(68));if(has(p,110)==null)p.hand.push(cid(110));p.money=Math.max(p.money,3)},cue:()=>me().e===6?'':me().dirt>3?'.a-clean':'.a-warp',allow:a=>a.type==='warp'?a.to===6:is('move','bid','money','clean','end')(a),done:()=>list(me(),6).length>0}]}
 };
 const deck11=ks=>{const top=ks.map(cid);G.used=[];G.changes=[...futureIds.filter(c=>!top.includes(c)),...top]};

 // ── 대화 ── 아래 띠에서 읽고, 위 장면에서 인물의 표정과 시선, 조명, 카메라가 바뀐다
 // 표정: calm smile stern worry shock down. 그림은 인물마다 묶어 두고 필요할 때 받는다.
 const packs={},pack=f=>packs[f]??=new Promise(ok=>{const e=document.createElement('script');e.src=f+'?v=3';e.onload=e.onerror=()=>ok();document.head.append(e)});
 const plain=()=>{const l=hero();return l[0]===0&&l.slice(1).every(v=>v<0)};
 async function face(c,emo){
  if(c===C.ME&&!plain()){await pack('cast_me.js');return Doll.draw(hero(),-1,1100,emo)}
  await pack(`cast${c<12?c-c%4:c<15?12:c<21?15:c<25?21:25}.js`);const n=[`a${c}_${emo}`,`a${c}_calm`].find(k=>pictures[k]);if(!n)return Doll.draw(c===C.ME?hero():bare(c),-1,1100);const i=new Image();i.src=pictures[n];await i.decode().catch(()=>{});return pictures[n]
 }
 const bigFace=(c,emo='calm')=>{const id='act'+(++typing_);face(c,emo).then(u=>{const e=document.getElementById(id);if(e)e.src=u});return `<img id="${id}" alt="" src="${BLANK}" draggable="false">`};
 // 배경마다 빛의 색과 방향이 다르다. [색, 세기, 빛이 오는 쪽]
 const LIGHT=b=>/pzzero/.test(b)?['#7f9fd8',.34,'l']:/pzarch/.test(b)?['#d8a860',.26,'r']:/pzbank/.test(b)?['#d8b070',.24,'l']:/pzoffice/.test(b)?['#ffc98a',.2,'r']:/pzdawn/.test(b)?['#ffb98a',.24,'l']:/crnight/.test(b)?['#ff9248',.34,'l']:/crstar|crfire/.test(b)?['#ff7a3c',.4,'r']:/crday/.test(b)?['#ffd89a',.2,'l']:/ceo/.test(b)?['#ff9a48',.34,'r']:/office/.test(b)?['#6f9fc0',.36,'l']:/jars|jarcu/.test(b)?['#4fa8c8',.36,'r']:/lobby/.test(b)?['#ffe9cf',.14,'l']:/breaker/.test(b)?['#d8301c',.46,'r']:/tb_out/.test(b)?['#ff9e62',.3,'l']:/isle/.test(b)?['#5f8fb8',.4,'l']:/mid\.jpg/.test(b)?['#ffab58',.38,'l']:/^era1_|^era13_1/.test(b)?['#2f8f9f',.46,'l']:/void/.test(b)?['#5868c8',.34,'r']:/era5|era3/.test(b)?['#ff9448',.3,'r']:['#ffc98a',.2,'r'];
 let hist=[],auto_=false;
 function talk(lines,bg){
  lines=lines.slice();
  return new Promise(ok=>{
   let i=-1,typing=0,asking=false,left=null,right=null,back=null,done=false,wait=0,last='',logging=false;busy=true;clearTimeout(timer);
   const el=document.createElement('div');el.id='talk';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','이야기');
   el.innerHTML=`<div class="stage"><div class="talkBgs"></div><div class="talkWho l"><img alt="" src="${BLANK}"><i></i></div><div class="talkWho r"><img alt="" src="${BLANK}"><i></i></div></div>
   <div class="band"><div class="plate"><b></b><span class="org"></span><span class="job"></span></div><div class="say"><p aria-live="polite"></p><div class="talkAsk" role="group" aria-label="대답" hidden></div></div><i class="nextMark" aria-hidden="true"></i>
   <div class="talkCtl"><button type="button" class="circle" data-c="auto" data-tip="자동 진행" aria-label="자동 진행" aria-pressed="${auto_}">${icon('auto',19)}</button><button type="button" class="circle" data-c="log" data-tip="대화 기록" aria-label="대화 기록">${icon('history',19)}</button><button type="button" class="circle" data-c="skip" data-tip="건너뛰기" aria-label="이 대화 건너뛰기">${icon('skip',19)}</button></div></div><div class="fadeCut"></div>`;
   document.body.append(el);root.inert=true;talk_=end;if(live)syncMusic();
   const $q=s=>el.querySelector(s),plate=$q('.plate'),text=$q('.say p'),L=$q('.l'),R=$q('.r'),ask=$q('.talkAsk'),bgs=$q('.talkBgs'),stage=$q('.stage'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
   el.classList.toggle('auto',auto_);$q('[data-c=auto]').classList.toggle('on',auto_);
   // 장면 바꾸기: 같은 곳이면 그대로, 다른 곳이면 짧게 어두워졌다가 새 장면이 천천히 다가온다
   function scene(b,cam){
    if(b&&b!==back){
     const first=!back;back=b;const d=document.createElement('div');d.className='talkBg';d.style.backgroundImage=`url('${url(b)}')`;
     const swap=()=>{bgs.replaceChildren(d);left=right=null;L.className='talkWho l';R.className='talkWho r';const [c,k,side]=LIGHT(b);stage.style.setProperty('--lit',c);stage.style.setProperty('--litk',k);stage.dataset.lit=side;el.classList.toggle('splash',b==='breaker.jpg')};
     swap();if(!calm){$q('.fadeCut').animate([{opacity:1},{opacity:0}],{duration:first?620:760,easing:'ease-out'});d.animate([{transform:'scale(1.0)'},{transform:'scale(1.07)'}],{duration:16000,fill:'forwards',easing:'linear'})}
    }
    if(cam!==undefined)stage.dataset.cam=cam||''
   }
   const seat=async(box,c,emo)=>{const im=box.querySelector('img'),id=c+emo;if(im.dataset.id===id&&box.classList.contains('in'))return;im.dataset.id=id;const u=await face(c,emo).catch(()=>null);if(!u||im.dataset.id!==id)return;const was=box.classList.contains('in');im.src=u;box.style.setProperty('--im',`url("${u}")`);box.classList.add('in');box.dataset.c=c;if(!was&&!calm)box.animate([{opacity:0,translate:box===L?'-3% 0':'3% 0'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'});else if(!calm)im.animate([{opacity:.55},{opacity:1}],{duration:140})};
   scene(bg,'');
   const full=t=>{typing=0;text.textContent=t;el.classList.add('ready');clearTimeout(wait);if(auto_&&!logging)wait=setTimeout(()=>{if(auto_&&!asking&&!done&&!logging)next()},900+t.length*62)};let cur='';
   function type(t){cur=t;el.classList.remove('ready');const me_=++typing_;let k=0;typing=1;text.textContent='';const go=()=>{if(me_!==typing_||!typing)return;k+=1;text.textContent=t.slice(0,k);if(k<t.length)setTimeout(go,/[.…!?]/.test(t[k-1])&&!/[.…!?”’]/.test(t[k])?170:/,/.test(t[k-1])?90:24);else full(t)};go()}
   function next(){
    if(asking||logging)return;clearTimeout(wait);if(typing){typing_++;full(cur);return}
    if(++i>=lines.length)return end();
    const ln=lines[i];
    if(ln.ask){asking=true;ask.hidden=false;el.classList.add('asking');ask.innerHTML='';left=1;seat(L,C.ME,'calm');L.classList.add('on');R.classList.remove('on');stage.dataset.side='l';plate.hidden=false;PEOPLE[C.ME].forEach((t,k)=>plate.children[k].textContent=t);plate.style.setProperty('--fc',FACTION[PEOPLE[C.ME][1]]);
     ln.ask.forEach(([t,...then],n)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<em>${n+1}</em>${esc(t)}`;b.onclick=e=>{e.stopPropagation();asking=false;ask.hidden=true;el.classList.remove('asking');lines.splice(i+1,0,[C.ME,t],...then);SFX.play('select');next()};ask.append(b)});ask.firstChild.focus({preventScroll:true});return}
    const [c,t,o={}]=ln;scene(o.bg,o.cam);
    const self=c===C.ME,box=self?L:R,who=c==null?null:o.as||PEOPLE[c],voice=o.far;
    if(c!=null&&!voice){if(self){left=1;seat(L,c,o.emo||'calm')}else{right=c;seat(R,c,o.emo||'calm')}}
    L.classList.toggle('on',self&&!voice);R.classList.toggle('on',c!=null&&!self&&!voice);stage.dataset.side=c==null||voice?'':self?'l':'r';
    el.classList.toggle('tell',c==null);el.classList.toggle('think',!!o.think);
    plate.hidden=c==null;if(who){plate.children[0].textContent=who[0];plate.children[1].textContent=o.think?'':voice||who[1]||'';plate.children[2].textContent=o.think?'속마음':voice?'':who[2]||'';plate.style.setProperty('--fc',FACTION[who[1]]||'#6f7d81')}
    if(o.fx==='shake'&&!calm)stage.animate([0,-9,7,-5,3,0].map(x=>({transform:`translateX(${x}px)`})),{duration:320});
    if(o.fx==='flash'&&!calm)bgs.animate([{filter:'brightness(2.4)'},{filter:'none'}],{duration:600});
    if(o.sfx)SFX.play(o.sfx);hist.push([who?.[0]||'',t]);if(hist.length>200)hist.shift();last=t;type(t)
   }
   function book(){
    if(logging){logging=false;el.querySelector('.talkLog').remove();if(!typing&&!asking)full(cur);return}
    logging=true;clearTimeout(wait);const d=document.createElement('div');d.className='talkLog';d.innerHTML=`<header><h2>대화 기록</h2><button type="button" class="circle" data-c="log" aria-label="닫기">${icon('close')}</button></header><div>${hist.map(([n,t])=>`<p class="${n?'':'tell'}">${n?`<b>${esc(n)}</b>`:''}<span>${esc(t)}</span></p>`).join('')}</div>`;el.append(d);d.lastChild.scrollTop=1e6;d.querySelector('button').focus()
   }
   function ctl(k){if(k==='skip')return end();if(k==='log')return book();auto_=!auto_;const b=$q('[data-c=auto]');b.classList.toggle('on',auto_);b.setAttribute('aria-pressed',auto_);el.classList.toggle('auto',auto_);if(auto_&&!typing&&!asking)full(cur);else clearTimeout(wait)}
   function key_(e){const go=()=>{e.preventDefault();e.stopImmediatePropagation()};if(e.key==='Escape'){go();logging?book():end()}else if(e.key==='l'||e.key==='L'){go();book()}else if(e.key==='a'||e.key==='A'){go();ctl('auto')}else if(asking&&/^[1-9]$/.test(e.key)&&ask.children[e.key-1]){go();ask.children[e.key-1].click()}else if(asking&&/^Arrow(Up|Down)$/.test(e.key)){go();const l=[...ask.children],n=l.indexOf(document.activeElement)+(e.key==='ArrowUp'?-1:1);l[(n+l.length)%l.length].focus()}else if(!asking&&!logging&&['Enter',' ','ArrowRight'].includes(e.key)&&!e.target.closest?.('[data-c]')){go();next()}}
   function end(){if(done||talk_!==end)return;done=true;talk_=null;typing_++;clearTimeout(wait);removeEventListener('keydown',key_,true);root.inert=modal;busy=false;if(calm)el.remove();else{el.style.pointerEvents='none';el.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).onfinish=()=>el.remove();el.id='talkOut'}if(live)syncMusic();ok()}
   el.onclick=e=>{const b=e.target.closest('[data-c]');if(b)return ctl(b.dataset.c);if(e.target.closest('.talkLog'))return;next()};addEventListener('keydown',key_,true);
   const need=[...new Set(lines.flatMap(l=>l.ask?[]:[l[0]]).filter(c=>c!=null))];need.forEach(c=>face(c,'calm').catch(()=>{}));next()
  })
 }
 let typing_=0;

 // ── 퀘스트 ── 목록과 새 퀘스트 알림
 // 본게임으로 겨루는 부분. match가 있는 장은 장 전체가, duel이 있는 장은 앞(또는 뒤)의 네 라운드가 대결이다
 const fights={},fight=n=>STORY[n]?.match?STORY[n]:STORY[n]?.duel?fights[n]??={...STORY[n],...STORY[n].duel,match:1}:null;
 // duel이 있는 장을 반쯤 마쳤는지 적어 둔다
 const HALF='TimeParadoxKR-scn-half',half=v=>{try{if(v===undefined)return +localStorage.getItem(HALF)||0;v?localStorage.setItem(HALF,v):localStorage.removeItem(HALF)}catch{return 0}};
 const wk=()=>walk.key??walk.n,mg=()=>walk?.mini?GAMES[walk.mini]:null;
 const stage=()=>{const n=cur_(),g=mg();if(g)return{name:g.t,place:g.t,bg:STORY[g.n].bg};return!walk&&G?.scn&&fight(n)||STORY[n]},cur_=()=>walk?walk.n:G?.scn?.n||0,now_=()=>steps[G?.scn?.i];
 function quests(){
  if(walk)return walk.quests();
  const n=cur_(),s=stage();if(!n||!s)return [];
  if(s.match){const p=me(),r=rank(),m=r.find(z=>z.p===p),d=domains(p).length;return[...(n>7?[]:[{t:'지역 세 곳 차지하기',how:'모은 지역은 한 곳에 1점입니다.',num:[mine(),3],on:mine()<3,ok:mine()>=3},{t:'시대 하나 지배하기',how:'한 시대에서 지역 세 곳을 모으면 4점입니다.',on:mine()>=3&&!d,ok:d>0}]),...(s.rule?[{t:TWIST[n].t2?.(G.scn)||'이번 판의 규칙',how:s.rule,on:true}]:extra(n)),{t:s.aim||(s.foes.length>1?'셋 모두 이기기':`${s.foes[0]} 이기기`),how:s.goal,main:1,on:true,ok:G.done&&win_()}]}
  return steps.map((q,i)=>({t:s.q[q.q].t,how:typeof q.do==='function'?q.do():q.do,num:q.num?.(),ok:i<G.scn.i,on:i===G.scn.i}))
 }
 const extra=n=>n===8&&G.scn.jar!=null?[{t:`병을 실은 트럭: ${ename(G.scn.jar)}`,how:'라운드마다 다른 시대로 옮겨 갑니다. 게임이 끝날 때 병이 있는 시대를 지배한 편이 6점을 더 받습니다.',on:true}]:n===12&&G.scn.cut!=null?[{t:`${ename(G.scn.cut)}, 이번 라운드 뒤 병에 담김`,how:'라운드가 끝날 때 내가 지배하고 있으면 막을 수 있습니다.',on:true}]:n===29?[{t:'라운드마다 이자 주고받기',how:'라운드가 끝날 때 지역이 많은 쪽이 상대에게서 토큰 2개를 받습니다.',num:`지역 ${owned(G.ps[0]).length} : ${owned(G.ps[1]).length}`,on:true}]:TWIST[n]?[{t:typeof TWIST[n].t==='function'?TWIST[n].t(G.scn):TWIST[n].t,how:TWIST[n].how,num:TWIST[n].num?.(),on:true}]:[];
 const numText=q=>typeof q.num==='string'?q.num:q.num?(q.num[2]?q.num[1]==null?`${q.num[2]} ${q.num[0]}칸`:['공기','남은 이동'].includes(q.num[2])?`${q.num[2]} ${q.num[0]}`:`${q.num[2]} ${q.num[0]} → ${q.num[1]}`:`${Math.min(q.num[0],q.num[1])} / ${q.num[1]}`):'';
 const active=()=>{const l=quests();return l.filter(q=>q.main).at(-1)||l.find(q=>q.on)||l.at(-1)};
 function log_(){const l=quests(),s=stage();return `<section class="questLog" aria-label="퀘스트"><h3>${s.name}</h3><ol>${l.map(q=>`<li class="${q.ok?'ok':q.on?'on':''}"><b>${q.ok?tick_():''}${q.t}</b>${q.on&&!q.ok?`<p>${q.main?q.how+scores():q.how}</p>${numText(q)?`<em>${numText(q)}</em>`:''}`:''}</li>`).join('')}</ol></section>`}
 function bar(){const l=quests(),x=l.find(q=>q.on&&!q.main&&stage().match&&cur_()>7),q=x||active();return `<button type="button" class="scnBar" onclick="Scn.list()" aria-label="퀘스트 목록 보기"><b>${esc(q?q.main?q.t:x?q.t:q.how:'')}</b><em>${q?q.main?scoreShort():x?scoreShort():numText(q):''}</em></button>`}
 const pts=p=>owned(p).length+domains(p).length*DOMAIN,team=()=>stage().team,side=k=>G.ps.filter(p=>team().includes(p.id)===k).reduce((a,p)=>a+pts(p),0);
 const scoreShort=()=>team()?`우리 ${side(true)} : ${side(false)} 운송부`:G.ps.map(p=>`${esc(p.name)} ${pts(p)}`).join(' · ');
 const scores=()=>`<br><small>지금 지역과 지배 점수: ${scoreShort()}</small>`;
 function list_(){if(busy)return;readPopup('퀘스트',`<div class="questPop">${log_()}</div>`)}
 function banner(q,cls=''){
  document.getElementById('questNote')?.remove();const el=document.createElement('div');el.id='questNote';el.className=cls;el.setAttribute('role','status');
  el.innerHTML=cls?`${tick_()}<b>${q.t}</b>`:`<b>${q.t}</b><p>${q.how}</p>`;document.body.append(el);setTimeout(()=>el.remove(),cls?1100:3200);SFX.play(cls?'award':'open')
 }

 // ── 진행 ──
 async function start(n,again){
  if(n>Wallet.scn+1||!STORY[n])return;
  if(modal)closeModal(false);leave();clearEffects();clearTimeout(timer);screen='scene';document.body.className='telling';root.innerHTML='';scrollTo(0,0);page=n;
  const run=live={},s=STORY[n];hist=[];syncMusic();
  if(again)half(0);if(s.match||s.duel&&!!s.duel.post===(half()===n))return match(n,run);rest(n,run)
 }
 // 대결이 아닌 부분
 async function rest(n,run){
  const s=STORY[n];if(Puz.LV[n])return puzzle(n,run);if(n>12)return wild(n,run);if(n===6)return tour(run);if(n===9)return isle(run);
  await talk(s.open,s.bg);if(live!==run)return;PLAY[n].set();steps=PLAY[n].steps();launch()
 }
 // 5장과 7장: 정식 규칙의 대결
 const artOf=l=>l.some(c=>c>24)?'c2art.js':l.some(c=>c>20)?'puzart.js':l.some(c=>c>14)?'wildart.js':'';
 async function match(n,run){
  const s=fight(n),names=['나',...s.foes],far=artOf(s.looks);if(far){await pack(far);if(live!==run)return}
  do fresh(names,true,names.map((_,i)=>i>0),[undefined,...s.levels]);while(G.lead!==0);
  G.scn={n,i:0,said:[]};if(s.last)G.last=s.last;steps=[];G.ps[0].look=hero();s.looks.forEach((c,i)=>G.ps[i+1].look=bare(c));await Doll.cast();
  if(n===5){
   const victim=G.es.find(e=>!e.inPlay);victim.inPlay=true;openEra(victim.id);const name=ename(victim.id);
   await talk(s.before(name),posterKey(victim));if(live!==run)return;await talk(s.meet(name),s.bg);if(live!==run)return;
   FX.reset();FX.push([{t:'collapse',e:victim.id}]);await new Promise(ok=>FX.after(ok));if(live!==run)return;
   replaceEra(victim,true);G.queue=[];G.log=G.log.filter(([,l])=>!l.includes(name));log(name+' · 라크가 영구 파괴');await talk(s.after,s.bg)
  }else await talk(s.before(),s.bg);
  if(live!==run)return;
  if(n===8)G.scn.jr=0;
  if(n===12){for(const e of shuffle(G.es.filter(e=>!e.inPlay&&!e.destroyed)).slice(0,3))e.inPlay=true;reveal();reveal();G.scn.cr=G.round}
  roundTurn();beginBriefing();launch()
 }
  // ── 8장과 12장의 라운드 규칙 ──
 // 8장: 산호군도 병을 실은 트럭이 라운드마다 공개된 다른 시대로 옮겨 간다.
 // 12장: 아서 웰스가 예고한 시대를 라운드가 끝날 때 병에 담는다. 내가 지배하고 있으면 못 담는다.
 function roundTurn(){
  const s=G?.scn;if(!s||G.done)return false;
  if(s.n===8&&s.jr!==G.round){s.jr=G.round;const l=timeline().filter(e=>e.tiles.length&&e.id!==7&&e.id!==s.jar);if(l.length){s.jar=l[random(l.length)].id;log('산호군도 병이 '+josa(ename(s.jar),'으로','로')+' 옮겨졌습니다.')}return true}
  if(s.n===12&&(s.cr!==G.round||s.cut==null&&G.round===1)){
   const old=s.cut==null?null:E(s.cut);if(s.cr!==G.round&&old&&!old.destroyed)slice_(old);s.cr=G.round;s.cut=null;
   const open=timeline().filter(e=>e.tiles.length&&e.id!==7&&e.king!==1),mine_=open.filter(e=>list(me(),e.id).length&&e.king!==0),from=mine_.length?mine_:open.filter(e=>e.king!==0).length?open.filter(e=>e.king!==0):open;
   if(G.round<lastRound()&&from.length>0&&timeline().filter(e=>e.tiles.length).length>2)s.cut=from[random(from.length)].id;return true}
  // 29장: 라운드가 끝날 때마다 지역이 많은 쪽이 적은 쪽에게서 토큰 2개를 받는다
  if(s.n===29&&s.cr!==G.round){if(s.cr!=null){const a=owned(G.ps[0]).length,b=owned(G.ps[1]).length;if(a!==b){const w=G.ps[a>b?0:1],l=G.ps[a>b?1:0],k=Math.min(2,l.money);l.money-=k;w.money+=k;log(k?`이자 · ${josa(w.name,'이','가')} 토큰 ${k}개를 받음`:'이자 · 낼 토큰이 없음')}else log('이자 · 지역 수가 같아 주고받지 않음')}s.cr=G.round;return true}
  // 16·20·23·27장: 네 라운드 대결의 규칙. 라운드가 끝날 때마다 한 번씩 일어난다
  if(TWIST[s.n]&&s.cr!==G.round){if(s.cr!=null)TWIST[s.n].turn(s);s.cr=G.round;TWIST[s.n].next?.(s);return true}
  return false
 }
 const spots=()=>G.es.filter(e=>!e.destroyed).flatMap(e=>e.tiles.map((t,j)=>[e,t,j])).filter(([,t])=>t.owner>=0);
 const TWIST={
  16:{t:'라운드마다 도장이가 밟고 감',how:'라운드가 끝날 때 누군가의 지역 하나가 중립이 됩니다.',turn(){const l=spots();if(!l.length)return;const[e,t,j]=l[random(l.length)],w=G.ps[t.owner].name;t.v=0;decay(t);check();log('도장이 '+loc(e.id,j)+' 밟음 · '+w+'의 지역이 중립이 됨');say_('tri'+G.round,C.TRI,'뿌!')}},
  20:{t:s=>s.blank==null?'':`${ename(s.blank)}, 이번 라운드 뒤 흐려짐`,how:'라운드가 끝날 때 그 시대에 있는 모든 지역의 영향력이 1씩 줄어듭니다.',turn(s){const e=s.blank==null?null:E(s.blank);if(!e||e.destroyed)return;for(const t of e.tiles)if(t.owner>=0){t.v--;decay(t)}check();log(ename(e.id)+' 글씨가 흐려짐 · 모든 지역의 영향력 −1')},next(s){const l=timeline().filter(e=>e.tiles.length&&!e.destroyed),k=l.filter(e=>e.tiles.some(t=>t.owner>=0)),x=k.length?k:l;s.blank=x[random(x.length)].id}},
  23:{t:'라운드마다 차 한 잔',how:'라운드가 끝날 때 점수가 뒤지는 쪽이 토큰 3개를 받습니다.',turn(){const[a,b]=G.ps.map(pts);if(a===b)return log('차 한 잔 · 점수가 같아 아무도 받지 않음');const p=G.ps[a<b?0:1];p.money+=3;log(`차 한 잔 · ${josa(p.name,'이','가')} 토큰 3개를 받음`)}},
  34:{t2:s=>s.fog==null?'':`${ename(s.fog)}, 이번 라운드 안개`,turn(){},next(s){const l=timeline().filter(e=>e.tiles.length&&e.id!==s.fog);if(!l.length)return;const e=l[random(l.length)];s.fog=e.id;e.until=Math.max(e.until,G.round);log(ename(e.id)+'에 안개가 낌 · 이번 라운드 동안 투자할 수 없음')}},
  38:{turn(){for(const p of G.ps)if(p.dirt>=4){const k=Math.min(2,p.money);p.money-=k;log(`벌금 · ${josa(p.name,'이','가')} 토큰 ${k}개를 냄`)}}},
  42:{turn(){const[a,b]=G.ps.map(pts);if(a===b)return;const p=G.ps[a<b?0:1];draw(p,1);log(`연우의 규칙 · ${josa(p.name,'이','가')} 카드 1장을 뽑음`)}},
  46:{turn(){const p=G.ps[1];p.money+=2;dirt(p,1);log('재하가 서두름 · 토큰 2개, 시간오염 +1')}},
  50:{t2:s=>s.shut?.length?`닫힌 시대: ${s.shut.map(ename).join(', ')}`:'',turn(s){const e=timeline().find(e=>e.tiles.length&&e.id!==7&&!s.shut?.includes(e.id));if(!e)return;(s.shut??=[]).push(e.id);e.until=99;log(ename(e.id)+' 봉함 · 더는 투자할 수 없음')}},
  54:{turn(){const[a,b]=G.ps.map(pts);if(a===b)return;const p=G.ps[a<b?0:1];p.money+=2;log(`한 수 봐주기 · ${josa(p.name,'이','가')} 토큰 2개를 받음`)}},
  27:{t:'토큰은 5개까지만',how:'라운드가 끝날 때 5개를 넘는 토큰은 은행이 가져갑니다.',num:()=>[me().money,5,'내 토큰'],turn(){for(const p of G.ps){const k=p.money-5;if(k>0){p.money=5;log(`보관료 · ${p.name}의 토큰 ${k}개를 은행이 가져감`)}}}}
 };
 function slice_(e){
  const n=ename(e.id),s=G.scn;
  if(e.king===0){log(n+' · 지배자가 있어 병에 담기지 않음');say_('kept',C.ART,'어, 여기는 주인이 있네요. 다음에 다시 오겠습니다.');return}
  if(!s.light&&G.round>4){s.light=1;log(n+' · 라크가 등대 불로 지켜 냄');say_('light',C.LARK,`불 켰어! ${n} 보인다. 이제 못 잘라 가.`);return}
  for(const p of G.ps)if(p.e===e.id){p.e=7;p.x=6}
  replaceEra(e,true);G.queue=G.queue.filter(t=>t.e!==e.id&&t.from!==e.id);log(n+' · 병에 담김');say_('cut'+G.round,C.ART,[`${n}, 담았습니다.`,'하나 더 담았어요. 자리 좀 만들어야겠네요.','이제 얼마 안 남았는데, 괜찮으세요?'][s.cuts=(s.cuts|0)%3]);s.cuts++
 }
 const say_=(id,c,t)=>{const s=G.scn;if(s.said.includes(id))return;s.said.push(id);setTimeout(()=>{if(G?.scn===s||G?.scn?.n===s.n)bubble(c,t)},FX.busy?1200:500)};
 const eraMark=id=>G?.scn?.jar===id?'jar':G?.scn?.cut===id?'cut':'';
 // 편이 있는 판에서 우리 편에게 해가 되는 행동인지 미리 해 본다
 function harms(a,mate){
  const real=G,sum=g=>{const p=g.ps[mate];return[g.es.flatMap(e=>e.tiles).reduce((n,t)=>n+(t.owner===mate?t.v+3:0),0),-p.dirt,p.hand.length,p.money,p.lost?-1:0,-p.next.length,g.es.flatMap(e=>e.tiles).filter(t=>t.block!=null).length?0:0]};
  try{G=JSON.parse(JSON.stringify(real));const b=sum(G),q=G.queue.length,n=a.max!=null&&a.n==null?{...a,n:a.min}:a;act(n);if(G.queue.some(t=>t.who===mate&&['hit','bid'].includes(t.kind)))return true;const c=sum(G);return c.some((v,i)=>v<b[i]&&i<6)}catch{return false}finally{G=real}
 }
 const mateOf=id=>{const t=stage()?.team;if(!t)return null;return G.ps.find(p=>p.id!==id&&t.includes(p.id)===t.includes(id))?.id??null};
 // 판을 다시 그린 뒤마다 불린다. true면 이야기가 끼어들었으니 나머지는 기다린다.
 function tick(){
  if(!G?.scn||busy)return !!busy;
  if(stage().match){if(!G.briefing?.length&&!pending()&&roundTurn()){save();render();return true}if(!G.scn.hi&&!G.briefing?.length){G.scn.hi=1;if(innerWidth>900&&innerHeight>500)setTimeout(()=>{if(G?.scn&&screen==='play')banner(active())},300)}bark();return false}
  if(PLAY[G.scn.n].over?.()){drown();return true}
  const s=now_();if(!s)return true;
  if(!s.on){begin(s);return true}
  if(s.done()){finish_(s);return true}
  if(!pending()&&!G.ap&&now().id===0&&!s.allow({type:'end'})){G.ap=3;render();return true}
  return false
 }
 async function finish_(s){
  const run=live;busy=true;const q=quests()[G.scn.i];banner({t:q.t},'ok');await sleep(950);if(live!==run||!G?.scn)return;
  s.after?.();G.scn.i++;while(now_()?.skip?.())G.scn.i++;const t=now_();t?begin(t):clear()
 }
 async function begin(s){
  const run=live;busy=true;s.on=true;s.before?.();if(s.ap!==0)G.ap=Math.max(G.ap,3);
  if(!s.told)await talk(stage().q[s.q].say,stage().bg);busy=false;if(live!==run||!G?.scn)return;FX.reset();FX.watch();render();if(!pending())banner(quests()[G.scn.i])
 }
 // 공기가 다 떨어지면 이야기를 건너뛰고 판만 다시 차린다
 async function drown(){const run=live,s=stage();busy=true;await talk(s.fail,s.bg);if(live!==run)return;PLAY[10].set();steps=PLAY[10].steps();steps.forEach(q=>q.told=1);launch()}
 async function clear(){
  const run=live,n=G.scn.n,s=STORY[n];busy=true;await talk(s.close,s.bg);if(live!==run)return;complete(n)
 }
 function complete(n){if(half()===n)half(0);const gold=Wallet.passStage(n)||G?.scn?.n===n&&G.scn.gold||0;live=null;leave();SFX.play('award');pages(n,{clear:1,slide:n<LAST,gold})}
 // ── 행동 제한 ──
 const ok=a=>{if(!G?.scn)return true;if(stage().match){if(!stage().team||a.type==='end'||pending()||!['bid','card','warp'].includes(a.type))return true;const id=G.serial+JSON.stringify(a);return okMemo[id]??=!harms(a,mateOf(0))}const s=now_();return !!s&&!busy&&(a.x==null||a.x===6||!G.scn.tiles||G.scn.tiles.includes(a.x))&&!!s.allow(a)};
 const okMemo={};
 // 상대가 없는 장은 차례를 마치면 곧바로 새 차례가 온다
 function act_(a){if(!G?.scn||![1,2,3,10,11].includes(G.scn.n)||a.type!=='end')return false;PLAY[G.scn.n].end?.();G.ap=3;G.free=RULE.free;G.serial++;log('내 차례 · '+ename(me().e));return true}
 // 4장의 탐정은 정해진 대로만 움직인다
 function bot_(){
  if(stage()?.team)return mateBot();if(G?.scn?.n!==4)return null;if(pending())return choices().find(a=>a.pass)||choices()[0];
  const t=tile(5,0),a=moves().find(z=>z.type==='bid'&&z.x===0);
  if(now_()&&G.scn.i===3&&a&&t.owner===0&&!G.scn.hit){G.scn.hit=1;return{...a,n:Math.min(a.max,t.v+2)}}
  return{type:'end'}
 }
 function mateBot(){
  const a=bot(),id=actor().id,m=mateOf(id);if(m==null||a.type==='end'||!harms(a,m))return a;
  if(pending()){const l=choices();return l.find(b=>!harms(b,m))||l.find(b=>b.pass)||a}
  const l=moves().filter(b=>!harms(b,m)),bids=l.filter(b=>b.type==='bid'),p=now();
  if(bids.length&&tile(p.e,p.x)?.owner!==id)return{...bids[0],n:Math.min(bids[0].max,Math.max(bids[0].min,3))};
  if(p.dirt>=4)return l.find(b=>b.type==='clean')||l[0];if(p.money<4)return l.find(b=>b.type==='money')||l[0];
  return l.find(b=>b.type==='move'&&b.x!==6&&tile(p.e,b.x).owner<0)||l.find(b=>b.type==='money')||l.find(b=>b.type==='draw')||{type:'end'}
 }
 // ── 대결 중에 상대가 말을 건다. 게임은 멈추지 않는다 ──
 function bark(){
  const s=G.scn,B=stage().barks;if(G.done||G.briefing?.length||!B)return;
  const say=(id,t)=>{if(!t||s.said.includes(id))return false;s.said.push(id);const [w,l]=Array.isArray(t)?t:[stage().looks[0],t];bubble(w,l);save();return true};
  const lead=rank()[0].p.id===0?1:0,last=G.last||8;
  if(domains(me()).length&&say('my',B.my))return;if(G.ps.some(p=>p.id&&domains(p).length)&&say('his',B.his))return;
  if(me().changed&&say('chg',B.chg))return;if(me().lost&&say('lost',B.lost))return;
  if(G.round===Math.ceil(last/2)&&say('mid',B.mid[lead]))return;if(G.round===last)say('last',B.last[lead])
 }
 function bubble(c,t){
  document.getElementById('bark')?.remove();const el=document.createElement('div');el.id='bark';el.setAttribute('role','status');el.innerHTML=`<span></span><p><b>${nameOf(c)}</b>${esc(t)}</p>`;document.body.append(el);face(c,'calm').then(u=>{const e=el.querySelector('span');e.style.backgroundImage=`url("${u}")`}).catch(()=>{});setTimeout(()=>el.remove(),5200)
 }
 const teamScore=()=>{const r=rank(),k=G.scn.jar==null?-1:E(G.scn.jar).king,s=x=>r.filter(z=>team().includes(z.p.id)===x).reduce((a,z)=>a+z.total,0)+(k>=0&&team().includes(k)===x?6:0);return{us:s(true),them:s(false),jar:k<0?0:team().includes(k)?1:-1}};
 const win_=()=>{if(stage().team){const t=teamScore();return t.us>t.them}const s=rank(),a=s[0],m=s.find(z=>z.p.id===0);return m.total===a.total&&m.d===a.d&&m.r===a.r};
 async function over(){
  if(busy)return;document.getElementById('bark')?.remove();clearEffects(G.fx);results();if(G.scn.told)return;G.scn.told=1;try{localStorage.removeItem(KEY)}catch{}
  const run=live=live||{},n=G.scn.n,s=fight(n),duel=!STORY[n].match,win=win_();if(win){if(!duel||s.post)G.scn.gold=Wallet.passStage(n);else half(n)}
  await sleep(1600);if(live!==run||screen!=='play')return;await talk(win?s.win:s.lose,s.bg);if(live!==run||!win)return;
  if(duel&&!s.post){leave();const go=live={};G=null;page=n;return rest(n,go)}if(duel){await talk(s.close,s.bg);if(live!==run)return}
  if(FILMS[n]){await film(FILMS[n]);if(live!==run)return}complete(n)
 }
 const endButtons=()=>`${stage().team?(t=>`<p class="teamLine">우리 편 <b>${t.us}</b> : <b>${t.them}</b> 운송부 <small>${t.jar?`병이 있는 ${ename(G.scn.jar)} 지배 +6 (${t.jar>0?'우리':'운송부'})`:'병이 있는 시대는 아무도 지배하지 못했습니다'}</small></p>`)(teamScore()):''}<div class="duo">${btn('장 목록',`Scn.pages(${G.scn.n})`)}${win_()?btn('다음으로',STORY[G.scn.n].duel&&!stage().post?`Scn.start(${G.scn.n})`:`Scn.done(${G.scn.n})`,'primary'):btn('다시 도전',`Scn.start(${G.scn.n})`,'primary')}</div>`;

 // ── 5장 뒤의 영상 ──
 function film(FILM=FILMS[5]){
  return new Promise(ok=>{
   busy=true;let i=-1,t,over_=false;const el=document.createElement('div');el.id='film';el.setAttribute('role','dialog');el.setAttribute('aria-label','이야기 영상');
   el.innerHTML=`<div class="filmShots"></div><div class="filmBar top"></div><div class="filmBar"></div><div class="filmText" aria-live="polite"><b></b><p></p></div><button type="button" class="circle talkSkip" data-tip="건너뛰기" aria-label="영상 건너뛰기">${icon('skip')}</button>`;document.body.append(el);root.inert=true;talk_=end;if(live)syncMusic();
   const shots=el.firstChild,cap=el.querySelector('.filmText p'),who=el.querySelector('.filmText b');['tb_out1.jpg','tb_out2.webp','tb_out3.webp','tb_jars.jpg','tb_jarcu.jpg','tb_office.jpg','tb_ceo.jpg','tb_ceo0.jpg','isle.jpg','mid.jpg',...FILM.map(x=>x.bg).filter(b=>/\./.test(b||''))].forEach(f=>{new Image().src=f+'?v=1'});
   const pic=b=>`<div class="fl" style="background-image:url('${url(b)}')"></div>`;
   function next(){
    clearTimeout(t);if(++i>=FILM.length)return end();const s=FILM[i],d=document.createElement('div');d.className='shot '+s.cls;d.style.setProperty('--ms',s.ms+900+'ms');
    d.innerHTML=s.cut?`<div class="fl jarBg" style="background-image:url('tb_jarcu.jpg?v=1')"></div><div class="fl slice a" style="background-image:url('${url(s.cut)}')"></div><i class="blade"></i>`
     :s.tower?`<div class="fl t1" style="background-image:url('tb_out1.jpg?v=1')"></div><div class="fl t2" style="background-image:url('tb_out2.webp?v=1')"></div><div class="fl t3" style="background-image:url('tb_out3.webp?v=1')"></div>`:pic(s.bg)+(s.face?`<img class="filmFace" alt="" src="${BLANK}">`:'')+(s.cls==='dolly'||s.cls==='slow'?`<div class="motes">${seq(16).map(()=>`<i style="left:${random(100)}%;top:${30+random(70)}%;animation-delay:-${random(60)/10}s"></i>`).join('')}</div>`:'');
    if(s.big)d.innerHTML+=`<div class="filmBig"><strong>${s.big}</strong><span>${s.sub}</span></div>`;
    if(s.face)face(s.face,s.emo||'calm').then(u=>{const im=d.querySelector('.filmFace');if(im)im.src=u});
    shots.append(d);const old=[...shots.children].slice(0,-1);d.animate([{opacity:0},{opacity:1}],{duration:800}).onfinish=()=>old.forEach(o=>o.remove());
    cap.textContent=s.t;who.textContent=s.who||'';who.hidden=!s.who;cap.parentNode.animate([{opacity:0},{opacity:1}],{duration:900,delay:350,fill:'both'});if(s.sfx)SFX.play(s.sfx);t=setTimeout(next,s.ms)
   }
   const key_=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end()}else if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();next()}};
   function end(){if(over_)return;over_=true;clearTimeout(t);talk_=null;removeEventListener('keydown',key_,true);root.inert=modal;busy=false;el.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}).onfinish=()=>el.remove();ok()}
   el.onclick=e=>e.target.closest('.talkSkip')?end():next();addEventListener('keydown',key_,true);next()
  })
 }

 // ── 6장: 걸어 다니는 지도 ── 가로로 놓인 길, 회사 안, 순찰을 피하는 복도
 let walk=null;
 const HEX=[[138,0],[276,48],[276,144],[138,192],[0,144],[0,48],[138,96]],RING={0:[1,5,6],1:[0,2,6],2:[1,3,6],3:[2,4,6],4:[3,5,6],5:[4,0,6],6:[0,1,2,3,4,5]};
 function maps(k){
  if(k==='road')return{w:760,h:260,tiles:[[4,0,'mid7_0','22세기'],[190,0,'tb_road1','광고판 길'],[376,0,'tb_road2','정류장 길'],[562,0,'tb_hq','타임브릿지']],near:{0:[1],1:[0,2],2:[1,3],3:[2]},at:0};
  if(k==='tour')return{w:476,h:446,tiles:HEX.map(([x,y],i)=>({0:[x,y,'tb_show','전시관'],2:[x,y,'tb_jar','시대 보관실'],4:[x,y,'tb_desk','업무층'],6:[x,y,'tb_lobby','로비']})[i]),near:{6:[0,2,4],0:[6],2:[6],4:[6]},at:6};
  if(k==='wild')return Wild.map(wk());
  if(k==='isle'){const xy=ISLE.map(isleXY),near={};xy.forEach((a,i)=>near[i]=xy.map((b,j)=>j).filter(j=>j!==i&&Math.hypot(xy[j][0]-a[0],xy[j][1]-a[1])<150));return{w:760,h:500,tiles:ISLE.map((t,i)=>[...xy[i],t[2],t[3]]),near,at:0}}
  return{w:476,h:446,tiles:HEX.map(([x,y],i)=>[x,y,i===0?'tb_door':i===6||i===2||i===5?'tb_hall':'tb_hall2',i===0?'회장실':i===3?'계단':'복도']),near:RING,at:3}
 }
 // 9장: 병 속의 섬. 자리는 [열, 행], 물이 드는 순서는 정해져 있고 다음에 잠길 칸을 미리 보여 준다
 const ISLE=[[0,1,'is_dock','부두'],[1,0,'is_shore','모래톱'],[1,1,'is_shore','모래톱'],[2,0,'is_palm','야자숲'],[2,1,'is_home','렌의 집'],[2,2,'is_palm','야자숲'],[3,0,'is_bell','종탑'],[3,1,'is_shore','모래톱'],[4,1,'is_light','등대']],FLOOD={3:5,5:3,6:7,7:2,9:1};
 const isleXY=([c,r])=>[c*138+4,r*96+(c%2?48:0)+40];
 const ROUTE=[1,6,4,5,0];// 순찰은 이 순서로 돈다
 async function tour(run){
  G=null;
  const s=STORY[6];await talk(s.open,s.bg);if(live!==run)return;
  walk={n:6,step:0,seen:[],fails:0,quests(){const v=this.seen.length;return[{t:s.q.go,how:'빛나는 길을 차례로 눌러 타임브릿지까지 걸어가세요.',num:[Math.min(this.step?3:this.at,3),3]},{t:s.q.tour,how:'전시관, 시대 보관실, 업무층을 눌러 둘러보세요. 순서는 상관없습니다.',num:[v,3]},{t:s.q.sneak,how:'한 칸 움직일 때마다 순찰도 한 칸 걷습니다. 순찰이 있는 칸과 붉은 칸을 피해 회장실까지 가세요.'},{t:s.q.hear,how:'회장실 문 앞에서 귀를 기울이세요.'}].map((q,i)=>({...q,ok:i<this.step,on:i===this.step}))}};
  enter('road')
 }
 async function isle(run){
  G=null;const s=STORY[9];await talk(s.open,s.bg);if(live!==run)return;
  walk={n:9,step:0,seen:[],told:[],t:0,wet:[],quests(){const left=ISLEN-this.t;return[['home','렌의 집을 살펴보세요. 한 칸 움직일 때마다 한 번으로 셉니다.'],['bell','종탑에서 종을 울려 멈춘 시간을 깨우세요.'],['light','등대에 있는 아이를 만나세요.'],['out','물에 잠기기 전에 부두로 돌아가세요. 붉은 칸이 다음에 잠깁니다.']].map(([k,how],i)=>({t:s.q[k],how,num:[left,0,'남은 이동'],ok:i<this.step,on:i===this.step}))}};enter('isle')
 }
 const ISLEN=10;
 // 13~18장: 백악기. 지도와 규칙은 Wild가, 이야기는 STORY가 맡는다
 async function wild(n,run){
  G=null;Wild.use(n,null);const s=STORY[n];const f=()=>Promise.all((n>30?['puzart.js','c2art.js']:n>18?['puzart.js']:['wildart.js']).map(pack));f();await talk(s.open,s.bg);if(live!==run)return;await f();if(live!==run)return;
  walk={n,told:[],fails:0,w:Wild.init(n),get wet(){return[]},quests(){const w=this.w;return Wild.W[n].q(w).map(([t,how,num,ok,on],i)=>({t,how,num,ok:ok==null?i<w.step:!!ok,on:on==null?i===w.step:!!on}))}};enter('wild')
 }
 async function wildStep(i){
  const run=live,n=walk.n,K=wk(),M=walk.mini,s=STORY[n];if(i!==-1&&!Wild.can(K,walk.w).includes(i))return;walk.cue=null;
  const say=async(id,l)=>{if(M)return;if(id&&walk.told.includes(id))return;if(id)walk.told.push(id);await talk(l,s.bg);if(live!==run)throw 0;busy=true};
  busy=true;const W=Wild.W[K],old=(W.figs?.(walk.w)||[]).map(f=>f.join()),q=walk.quests()[walk.w.step];
  try{
   if(i!==walk.at&&i>=0){SFX.play('move');await slide('.wp.me',i);if(live!==run)return;walk.at=i}
   walk.cnt=(walk.cnt|0)+1;const ev=Wild.move(K,walk.w,i);if(M&&walk.goal&&walk.cnt>=walk.goal&&!ev.some(e=>e.startsWith('fail')))ev.push('win');if(M&&walk.lim&&walk.cnt>=walk.lim&&!ev.includes('win')&&!ev.some(e=>e.startsWith('fail')))ev.push('fail');const _=0,day=ev.find(e=>e.startsWith('day')),figs=W.figs?.(walk.w)||[];
   await Promise.all(figs.filter(f=>!old.includes(f.join())).map(f=>slide('.wp.'+f[3],f[1])));if(live!==run)return;
   if(ev.includes('hit')){SFX.play('bomb',{v:.6});root.querySelector('.walkBoard')?.animate([0,-6,5,-3,0].map(x=>({transform:`translate(${x}px,${-x/2}px)`})),{duration:300})}
   if(ev.includes('lit'))SFX.play('draw');if(ev.includes('deny'))SFX.play('deny');
   if(ev.includes('warp')){SFX.play('open');walk.at=walk.w.at;flash_()}
   if(day){for(const e of ev)if(e.startsWith('say:'))await say(e,s.say[e.slice(4)]);walk.at=0;await say('newday',s.newday);busy=false;drawWalk();flash_();const k=day.split(':')[1];if(k!=null)banner({t:'수첩에 적음: '+walk.quests()[+k+1].t,how:'그 시각에 그곳으로 가 보세요.'});return}
   const f=ev.find(e=>e.startsWith('fail'));
   if(f&&M){SFX.play('deny');drawWalk();busy=true;await sleep(520);if(live!==run)return;return miniLost()}
   if(f){SFX.play('deny');const k=f.split(':')[1];await say('',k?s.fails[k]:s.fail[Math.min(walk.fails,s.fail.length-1)]);walk.fails++;walk.w=Wild.init(K);walk.at=walk.w.at;busy=false;drawWalk();return}
   if(!ev.includes('win')){drawWalk();if(ev.includes('warp'))flash_()}
   for(const e of ev){if(e.startsWith('say:')&&s.say?.[e.slice(4)])await say(e,s.say[e.slice(4)]);if(e==='done')banner({t:q.t},'ok')}
   if(ev.includes('win')){await sleep(700);if(live!==run)return;if(M)return miniWon();await say('',s.close);if(FILMS[n]){await film(FILMS[n]);if(live!==run)return}walk=null;busy=false;complete(n);return}
   if(ev.includes('done')){busy=false;drawWalk();await sleep(1100);if(walk&&live===run&&!busy)banner(active());return}
  }catch(e){if(e)throw e;return}
  busy=false;drawWalk()
 }
 const flash_=()=>root.querySelector('.walkBoard')?.animate([{opacity:0,filter:'brightness(2)'},{opacity:1,filter:'none'}],{duration:380,easing:'ease-out'});
 // 19장부터 걷는 장에도 힌트와 ‘처음부터’가 있다
 function clue(){if(!walk||busy||modal)return;if(walk.mini){if(!walk.clues)return toast('이 단계의 힌트를 다 썼습니다.');walk.clues--}if(walk.pz)return pzClue();const h=Wild.hint(wk(),walk.w);walk.cue=h;SFX.play('select');drawWalk();root.querySelector('.wt.cue')?.scrollIntoView({inline:'center',block:'nearest'});if(h==null)banner({t:'오늘은 네 사람을 모두 만날 수 없습니다',how:'하루를 넘기고 다시 시작하세요.'})}
 function again(){if(!walk||busy||modal)return;if(walk.pz)return pzAct('reset');walk.w=Wild.init(wk());walk.cnt=0;walk.at=walk.w.at;walk.cue=null;SFX.play('open');drawWalk();flash_()}

 // ── 판 위에서 푸는 퍼즐 ── 한 장에 세 판. 규칙과 판 그리기는 wild.js의 Puz에 있다
 async function puzzle(n,run){
  G=null;const s=STORY[n],f=()=>Promise.all(['puzart.js',...(n>30?['c2art.js']:[])].map(pack));f();await talk(s.open,s.bg);if(live!==run)return;await f();if(live!==run)return;
  walk={n,k:'puz',i:0,told:[],get w(){return null},quests(){return s.q.map((t,i)=>({t,how:Puz.LV[n].how,num:`${i+1} / ${s.q.length}`,ok:i<this.i,on:i===this.i}))}};pzNew();screen='walk';document.body.className='play walking puzzling';syncMusic();viewer=-1;pzDraw();pzOpen()
 }
 const pzL=()=>walk.gen||Puz.LV[walk.n],pzK=()=>Puz.K[pzL().kind],pzV=()=>Puz.V[pzL().kind],pzB=()=>root.querySelector('.pzBoard');
 function pzNew(){const L=pzL();walk.pz=pzK().init(L.lv[walk.i])}
 function pzDraw(){
  const L=pzL(),s=walk.pz;
  root.innerHTML=`<div class="walkBack" style="background-image:url('${STORY[walk.n].bg.includes('.')?STORY[walk.n].bg+'?v=1':'pzoffice.jpg?v=1'}')"></div><div class="walk puz">${bar()}<header class="walkTop"><b>${stage().place}</b><div class="tools">${bgmNow()?musicButton():''}${circle('close','나가기','Scn.quit()')}</div></header>
  <div class="walkBody">${log_()}<div class="pzMain"><div class="pzFit"><div class="pzBoard k-${L.kind}" style="--w:${s.w||1};--h:${s.h||1}">${pzV().html(s)}</div></div><p class="pzNote" role="status"></p><div class="pzCtl"></div></div></div></div>`;
  const b=root.querySelector('.pzMain');b.onclick=e=>{const a=e.target.closest('[data-a]');if(a&&!a.disabled)pzAct(a.dataset.a)};b.onkeydown=e=>{const a=e.target.closest('g[data-a]');if(a&&['Enter',' '].includes(e.key)){e.preventDefault();pzAct(a.dataset.a)}};
  Doll.draw(hero(),0,560).then(u=>root.querySelectorAll('.pzMe').forEach(e=>e.src=u));pzPaint();const run=live;pzV().start?.(pzB(),s,()=>{if(live===run&&walk?.pz===s)pzWin('')},()=>live===run&&walk?.pz===s)
 }
 function pzPaint(ev,h){
  const s=walk.pz,v=pzV(),b=pzB();if(!b)return;v.paint(b,s);
  root.querySelector('.pzCtl').innerHTML=(v.ctl?.(s)||[]).map(([a,t,c,no])=>`<button type="button" class="btn ${c}" data-a="${a}" ${no?'disabled':''}>${t}</button>`).join('')+(['hold','write'].includes(pzL().kind)?'':'<button type="button" class="btn" onclick="Scn.clue()">힌트'+(walk.mini?` <em>${walk.clues}</em>`:'')+'</button>');
  root.querySelector('.pzNote').textContent=v.note?.(s,ev,h)||''
 }
 async function pzAct(a){
  if(!walk?.pz||busy||modal)return;const run=live,s=walk.pz,v=pzV(),L=pzL();root.querySelectorAll('.cue').forEach(e=>e.classList.remove('cue'));
  if(a==='play')return pzOpen();
  if(a==='reset'){pzNew();SFX.play('open');return pzPaint()}
  const x=v.act?v.act(a,s):+a;if(x==null)return;const ev=pzK().act(s,x)[0];
  if(L.kind==='song'){SFX.play('bell'+x);ring_(x)}else SFX.play({deny:'deny',wrong:'deny',push:'step',weigh:'bid'}[ev.split(':')[0]]||(L.kind==='pipe'||L.kind==='dial'?'turnTube':L.kind==='push'||L.kind==='route'?'move':'select'),{v:.8});
  pzPaint(ev);if(['push','route'].includes(L.kind)&&ev!=='deny'&&hasAcc(hero(),HALO))Spark.follow(pzB().querySelector('.pzMe'),200);
  if(ev==='wrong'){if(L.kind==='song')SFX.play('deny');pzB().animate([0,-7,6,-4,2,0].map(x=>({transform:`translateX(${x}px)`})),{duration:300})}
  if(ev==='solved')return pzWin(L.kind)
 }
 async function pzWin(kind){
  const run=live,L=pzL();busy=true;pzB().classList.add('solved');await sleep(kind==='song'||kind==='tear'?800:kind===''?1600:420);if(live!==run)return;if(walk.mini)return miniWon();const q=walk.quests()[walk.i];walk.i++;banner({t:q.t},'ok');await sleep(1150);if(live!==run)return;
  const st=STORY[walk.n],n=walk.n;
  if(walk.i>=L.lv.length){if(st.duel?.post){half(n);leave();const go=live={};page=n;return match(n,go)}await talk(st.close,st.bg);if(live!==run)return;if(FILMS[n]){await film(FILMS[n]);if(live!==run)return}walk=null;busy=false;return complete(n)}
  await talk(st.mid[walk.i-1],st.bg);if(live!==run)return;pzNew();busy=false;pzDraw();pzB().animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});pzOpen()
 }
 const ring_=i=>{const e=pzB()?.querySelector(`[data-a="${i}"]`);if(!e)return;e.classList.add('ring');e.firstChild.animate([0,-9,7,-4,2,0].map(d=>({transform:`rotate(${d}deg)`})),{duration:460});setTimeout(()=>e.classList.remove('ring'),380)};
 // 노래 장은 소절을 먼저 들려준다
 async function pzOpen(){
  if(pzL().kind!=='song'||busy)return;const run=live,s=walk.pz;s.i=0;pzPaint();busy=true;pzB().classList.add('hear');await sleep(700);
  for(const i of s.seq){if(live!==run||walk?.pz!==s)return;SFX.play('bell'+i);ring_(i);await sleep(620)}
  busy=false;pzB()?.classList.remove('hear')
 }
 function pzClue(){const s=walk.pz,v=pzV(),h=pzK().hint(s);SFX.play('select');pzPaint('',h);root.querySelectorAll('.cue').forEach(e=>e.classList.remove('cue'));root.querySelector('.pzMain').querySelector(v.hint(h,s))?.classList.add('cue')}
 addEventListener('keydown',e=>{if(!walk?.pz||busy||modal||e.ctrlKey||e.metaKey||e.altKey)return;const v=pzV(),k=v.keys?.[e.key],q=v.dirs?.[e.key];if(q!=null){e.preventDefault();return pzAct(String(q))}if(k!=null){e.preventDefault();const s=walk.pz;return pzAct(String(s.me+[-s.w,1,s.w,-1][k]))}if((e.key==='z'||e.key==='Backspace')&&v.ctl&&root.querySelector('[data-a=undo]:not(:disabled)')){e.preventDefault();pzAct('undo')}if(pzL().kind==='song'&&/^[1-5]$/.test(e.key))pzAct(String(e.key-1))});
 function enter(k){Object.assign(walk,{k,map:maps(k)});walk.at=walk.w?walk.w.at:walk.map.at;walk.g=0;screen='walk';document.body.className='play walking';syncMusic();viewer=-1;drawWalk();setTimeout(()=>{if(walk&&!busy)banner(active())},250)}
 function drawWalk(){
  const m=walk.map,V=walk.w&&Wild.W[wk()],sw=walk.w,go=V?Wild.can(wk(),sw):m.near[walk.at]||[],hots=V?.hot?.(sw)||[],hot=walk.k==='sneak'?[ROUTE[walk.g],ROUTE[(walk.g+1)%5]]:walk.k==='isle'?[null,FLOOD[walk.t+1]]:[],wet=i=>walk.wet?.includes(i),gone=i=>V?.gone?.(sw,i),pic=(t,i)=>{const g=gone(i)||V?.pic?.(sw,i);return g?Wild.px(Array.isArray(g)?g[0]:g):t[2]},isHot=i=>V?hots.includes(i)&&!gone(i):(walk.k==='sneak'||walk.k==='isle')&&i===hot[1]&&!wet(i),was=root.querySelector('.walkMap')?.scrollLeft,quiet=(t,i)=>V&&!V.tag?.(sw,i)&&(gone(i)||!t[3]&&!V.name?.(sw,i)||walk.n===45&&!sw.seen.includes(i)||/^(들판|복도|바위터|소철숲|절벽|강가|풀밭|언덕)$/.test(t[3])||t[3]==='고사리밭'&&walk.n!==13);
  root.innerHTML=`<div class="walkBack" style="background-image:url('${walk.k==='road'?'tb_out1.jpg':walk.k==='tour'?'tb_lobby.jpg':V?V.bg:walk.k==='isle'?'isle.jpg':'tb_office.jpg'}?v=1')"></div><div class="walk ${walk.k}${walk.n>18||walk.mini?' more':''}">${bar()}<header class="walkTop"><b>${walk.n===22?(sw.past?'육십 년 전의 우편국':'지금의 우편국'):walk.n===37?(sw.past?'연우의 방':'시계방'):stage().place}</b><div class="tools">${bgmNow()?musicButton():''}${circle('close','나가기','Scn.quit()')}</div></header>
  <div class="walkBody">${log_()}<div class="walkMap"><div class="walkBoard" style="--w:${m.w};--h:${m.h}">${m.tiles.map((t,i)=>t?`<div class="wt ${go.includes(i)&&!busy&&!wet(i)?'can':''} ${isHot(i)?'hot':''} ${wet(i)?'wet':''} ${V&&walk.cue===i?'cue':''}" style="left:${t[0]/m.w*100}%;top:${t[1]/m.h*100}%;z-index:${Math.round(t[1]/48)+1}"><img alt="" src="${art(wet(i)?'is_sea':pic(t,i))}" draggable="false"><button type="button" data-t="${i}" onclick="Scn.step(${i})" aria-label="${t[3]}${go.includes(i)?' · 이동 가능':''}"></button></div>${quiet(t,i)?'':`<span class="wn ${walk.seen?.includes(i)||V?.mark?.(sw,i)?'ok':''}" style="left:${(t[0]+100)/m.w*100}%;top:${(t[1]+(walk.k==='road'||walk.k==='isle'?236:V?206:214))/m.h*100}%">${wet(i)?'잠김':gone(i)?.[1]||V?.name?.(sw,i)||t[3]}${V?.tag?.(sw,i)?` <b>${V.tag(sw,i)}</b>`:''}</span>`}`:'').join('')}
  ${(V?.figs?.(sw)||[]).map(([im,at,nm,c])=>figure(at,'dino '+c+' '+im,nm,im==='me'||im==='guard'?'':im)).join('')}${figure(walk.at,'me')}${walk.k==='sneak'?figure(ROUTE[walk.g],'guard'):''}</div></div><div class="walkWait">${walk.k==='sneak'||V?.wait?`<button type="button" class="btn" ${V&&!go.includes(walk.at)?'disabled':''} onclick="Scn.step(${walk.at})">${walk.n===25?'한 시간 기다리기':V?'제자리에 있기':'숨죽이고 기다리기'}</button>`:''}${V?.flip?`<button type="button" class="btn primary ${walk.cue===-1?'cue':''}" onclick="Scn.step(-1)">${V.flipName(sw)}</button>`:''}${V?.reset||walk.mini?`<button type="button" class="btn ${walk.cue==='reset'?'cue':''}" onclick="Scn.again()">처음부터</button>`:''}${(walk.mini?!mg().s:walk.n>18)?'<button type="button" class="btn" onclick="Scn.clue()">힌트'+(walk.mini?` <em>${walk.clues}</em>`:'')+'</button>':''}</div></div></div>`;
  if(V){const b=root.querySelector('.walkMap');b.scrollLeft=was??0;b.scrollTo({left:(m.tiles[walk.at][0]+100)/m.w*b.scrollWidth-b.clientWidth/2,behavior:was==null?'auto':'smooth'})}
  Doll.draw(hero(),0,560).then(u=>root.querySelectorAll('.wp.me,.wp.echo').forEach(e=>e.src=u));if(walk.k==='sneak'||walk.key==='6m')Doll.draw(bare(C.PARK),1,560).then(u=>root.querySelectorAll('.wp.guard').forEach(e=>e.src=u))
 }
 const figure=(i,c,nm,im)=>{const m=walk.map,t=m.tiles[i];return `<img class="wp ${c}" alt="${nm||(c==='me'?'내 위치':'순찰하는 박 과장')}" src="${im?art(im):BLANK}" style="left:${(t[0]+100)/m.w*100}%;top:${(t[1]+170)/m.h*100}%;z-index:${Math.round(t[1]/48)+2}" draggable="false">`};
 async function slide(sel,to){const m=walk.map,t=m.tiles[to],e=root.querySelector(sel);if(!e)return;e.style.transition='left .34s ease-in-out,top .34s ease-in-out';e.style.left=(t[0]+100)/m.w*100+'%';e.style.top=(t[1]+170)/m.h*100+'%';e.style.zIndex=30;if(sel==='.wp.me'){const k=hero();if(hasAcc(k,HALO))Spark.follow(e,340);if(ride(k)){if(hasAcc(k,BOARD))SFX.play('roll');e.animate([{rotate:'0deg'},{rotate:'-8deg',offset:.35},{rotate:'0deg'}],{duration:350})}}await sleep(350)}
 async function step(i){
  if(!walk||busy||modal)return;if(walk.k==='wild')return wildStep(i);const run=live,wait=walk.k==='sneak'&&i===walk.at;if(!wait&&!(walk.map.near[walk.at]||[]).includes(i)||walk.wet?.includes(i))return;
  busy=true;if(!wait){SFX.play('move');await slide('.wp.me',i);if(live!==run)return;walk.at=i}
  if(walk.k==='isle')return isleStep(i,run);const s=STORY[6],say=async(l,b)=>{await talk(l,b);if(live!==run)throw 0;busy=true};
  try{
   if(walk.k==='road'){walk.far??=0;if(i>walk.far){walk.far=i;if(i<3)await say(s['road'+i]);else{done_();await say(s.arrive);busy=false;return enter('tour')}}}
   else if(walk.k==='tour'){const k={0:'show',2:'jar',4:'desk'}[i];if(k&&!walk.seen.includes(i)){await say(s[k]);walk.seen.push(i);if(walk.seen.length===3){done_();await say(s.slip,'tb_office.jpg');busy=false;return enter('sneak')}}}
   else{
    // 내가 움직인 다음 순찰이 한 칸 걷는다. 순찰이 있는 칸이나 바로 앞 칸이면 들킨다
    const g=(walk.g+1)%5;await slide('.wp.guard',ROUTE[g]);if(live!==run)return;walk.g=g;
    if([ROUTE[g],ROUTE[(g+1)%5]].includes(walk.at)){SFX.play('deny');const l=s.caughtSoft[walk.fails++%3];await say([[C.PARK,l],...(walk.fails===1?[[C.ME,'(휴, 졸고 있어서 다행이다. 계단으로 돌아가자.)',{as:'나 (속마음)'}]]:[])]);walk.at=3}
    else if(walk.at===0){done_();await say(s.hear);walk=null;busy=false;complete(6);return}
   }
  }catch(e){if(e)throw e;return}
  busy=false;drawWalk()
 }
 async function isleStep(i,run){
  const s=STORY[9],w=walk,say=async(k,l)=>{if(w.told.includes(k))return;w.told.push(k);await talk(l,s.bg);if(live!==run)throw 0;busy=true};
  try{
   w.t++;const f=FLOOD[w.t];if(f!=null&&!w.wet.includes(f)){w.wet.push(f);SFX.play('move')}
   if(w.wet.includes(i)||w.t>=ISLEN&&!(w.step===3&&i===0)){await say('f'+Math.random(),s.fail);Object.assign(w,{step:0,seen:[],t:0,wet:[],at:0});busy=false;drawWalk();return}
   const goal=[4,6,8,0][w.step];
   if(i===goal){const k=['home','bell','light','out'][w.step];done_();w.seen.push(i);await say(k,s[k]);if(w.step===4){walk=null;busy=false;complete(9);return}}
   else if(i===6&&w.step===0)await say('early',s.early)
  }catch(e){if(e)throw e;return}
  busy=false;drawWalk();if(walk&&[4,6,8].includes(i)&&walk.seen.at(-1)===i)banner(active())
 }
 function done_(){const q=walk.quests()[walk.step];banner({t:q.t},'ok');walk.step++}
 // ── 저장 ── 대결하는 장만 이어할 수 있다. 다른 장은 몇 분이면 끝나므로 처음부터 한다
 function save_(){if(!stage().match||G.done)return;try{localStorage.setItem(KEY,JSON.stringify(withMissionCodes(G)))}catch{}}
 function saved(){try{const g=JSON.parse(localStorage.getItem(KEY));return g?.scn&&fight(g.scn.n)&&!g.done&&g.edition===EDITION&&g.ps.length===fight(g.scn.n).foes.length+1&&decodeMissions(g)?g:null}catch{return null}}
 function resume_(){const g=saved();if(!g)return;const l=fight(g.scn.n).looks,f=artOf(l);if(f&&!pictures['npc'+l[0]])return void pack(f).then(()=>pictures['npc'+l[0]]&&screen==='pages'&&resume_());leave();live={};page=g.scn.n;steps=[];G=g;if(['hit','bid','lost','taint'].includes(pending()?.kind)){settle();check()}launch()}
 function leave(){Scn.tune=0;live=null;walk=null;const f=talk_;talk_=null;typing_++;for(const id of['talk','talkOut','bark','film','questNote'])document.getElementById(id)?.remove();busy=false;if(f)root.inert=false;steps=[]}

 // ── 미니게임 ── 시나리오에 나온 퍼즐을 1단계부터 차례로 깬다. 그 장을 마쳐야 열린다. 어디까지 깼는지는 Wallet이 맡는다
 // t 이름, n 그 퍼즐이 나온 장, k 판에서 푸는 퍼즐의 종류, w 걷는 퍼즐의 지도, s 오래 버티기
 const GAMES={
  sneak:{t:'순찰 피하기',n:6,w:'6m'},tide:{t:'밀물이 오기 전에',n:9,w:'9m'},gather:{t:'해 지기 전에',n:13,w:13},herd:{t:'새끼 데려다주기',n:14,w:14},fire:{t:'불 지키기',n:15,w:'15m',s:1},rex:{t:'폭군 따돌리기',n:16,w:16},lava:{t:'용암보다 먼저',n:17,w:17},star:{t:'별 조각 피하기',n:18,w:'18m',s:1},
  pipe:{t:'기송관 잇기',n:19,k:'pipe',how:'관을 누르면 돌아갑니다. 가운데에서 나온 빛이 모든 관에 닿게 이으세요.'},letter:{t:'편지 주인 찾기',n:20,k:'letter'},light:{t:'거울과 빛',n:21,k:'light'},past:{t:'육십 년 전으로',n:22,w:22},song:{t:'오르골 따라 치기',n:23,k:'song'},echo:{t:'조금 전의 나',n:24,w:24},day:{t:'똑같은 하루',n:25,w:'25m'},scale:{t:'가짜 동전 찾기',n:26,k:'scale'},dial:{t:'맞물린 시계',n:27,k:'dial'},push:{t:'상자 밀기',n:28,k:'push'},route:{t:'한 번씩만 배달',n:30,k:'route'}
 },SPR='pipe letter light song scale dial push route sneak tide gather herd rex lava past echo day fire star'.split(' ');
 const mgAll=Object.values(MINI).reduce((a,m)=>a+m[0],0),mgDone=id=>Wallet.minis[id]||0,mgOpen=id=>Wallet.scn>=MINI[id][1],mgPic=id=>{const i=SPR.indexOf(id);return `<span class="mgPic" style="background-position:${i%5*25}% ${(i/5|0)*100/3}%"></span>`};
 // 단계가 오를수록 어려운 판이 나온다. 같은 단계는 언제나 같은 문제다
 const mgBoard=(id,st)=>{const n=MINI[id][0],lv=st<=n*.3?0:st<=n*.65?1:2,r=Puz.rng(SPR.indexOf(id)*1000+st*37+5);if(id==='push'){const l=Puz.PUSH[lv],from=[0,6,13][lv],to=[6,13,20][lv];return{map:l[Math.min(l.length-1,Math.round((st-1-from)/(to-from-1)*(l.length-1)))].split('/')}}return Puz.GEN[id](lv,r)};
 let mgTop=0;
 function minis(){
  if(modal)closeModal(false);leave();clearEffects();clearTimeout(timer);G=null;screen='minis';viewer=-1;document.body.className='telling';scrollTo(0,0);
  const ids=Object.keys(GAMES).sort((a,b)=>GAMES[a].n-GAMES[b].n);
  root.innerHTML=`<section class="minis"><header>${circle('back','시작 화면으로','home()')}<h1>미니게임</h1><span>${Wallet.steps} / ${mgAll} 단계</span></header><div class="mgBody"><div class="mgGrid">${ids.map(id=>{const n=mgDone(id),all=MINI[id][0],on=mgOpen(id);return `<button type="button" class="${on?'':'shut'}" onclick="Scn.miniAsk('${id}')">${mgPic(id)}<b>${on?GAMES[id].t:'잠김'}</b><small>${on?`${n} / ${all} 단계`:`시나리오 ${MINI[id][1]}장을 마치면 열립니다`}</small>${n>=all?'<i class="mgStamp" aria-label="모두 깸"></i>':''}</button>`}).join('')}</div></div></section>`;syncMusic();root.querySelector('.mgBody').scrollTop=mgTop
 }
 const mgHow=id=>{const g=GAMES[id];return g.how||(g.k?Puz.LV[g.n].how:Wild.W[g.w].q(Wild.init(g.w))[0][1])},mgRule=(id,st)=>{const o=GAMES[id].w&&Wild.STG[id][st-1];return!o?'':o.lim?`${o.lim}걸음 안에 마치기`:o.goal?`${o.goal}차례 버티기`:''};
 function miniAsk(id){
  if(!mgOpen(id))return toast(`시나리오 ${MINI[id][1]}장을 마치면 열립니다.`);
  const g=GAMES[id],n=mgDone(id),all=MINI[id][0];mgTop=root.querySelector('.mgBody')?.scrollTop||0;
  popup(g.t,`<div class="mgAsk">${mgPic(id)}<p>${mgHow(id)}</p><div class="mgSteps" role="group" aria-label="단계">${seq(all).map(i=>`<button type="button" class="${i<n?'ok':i===n?'now':''}" ${i>n?'disabled':''} aria-label="${i+1}단계${i<n?', 깸':i>n?', 잠김':''}" onclick="Scn.mini('${id}',${i+1})">${i+1}</button>`).join('')}</div>${btn(n>=all?'처음부터 다시':`${n+1}단계 ${n?'이어서 하기':'시작하기'}`,`Scn.mini('${id}',${n>=all?1:n+1})`,'primary')}</div>`)
 }
 async function mini(id,st){
  const g=GAMES[id];if(!g||!mgOpen(id)||st>mgDone(id)+1||st>MINI[id][0])return;if(modal)closeModal(false);leave();clearTimeout(timer);G=null;const run=live={};page=g.n;screen='scene';document.body.className='telling';root.innerHTML='';
  if(g.k||g.n>18)await pack('puzart.js');else if(g.n>12)await pack('wildart.js');if(live!==run)return;
  walk={n:g.n,key:g.w,mini:id,st,i:0,told:[],fails:0,cnt:0,clues:3};const o=g.w&&Wild.STG[id][st-1],rule=mgRule(id,st),name=`${st}단계`;walk.lim=o?.lim;walk.goal=o?.goal;
  if(g.k){walk.k='puz';Object.defineProperty(walk,'w',{get:()=>null});walk.quests=()=>[{t:name,how:mgHow(id),num:'',on:true}];walk.gen={kind:g.k,lv:[mgBoard(id,st)]};screen='walk';document.body.className='play walking puzzling';viewer=-1;pzNew();busy=false;pzDraw();syncMusic();pzB()?.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});pzOpen()}
  else{if(!g.s){const{lim,goal,...patch}=o;Wild.use(g.w,patch)}walk.w=Wild.init(g.w);walk.wet=[];walk.quests=()=>[...Wild.W[g.w].q(walk.w).map(([t,how,num],i)=>({t:i?t:`${name} · ${t}`,how,num:g.s?`${walk.cnt} / ${walk.goal} 차례`:walk.lim?`남은 걸음 ${walk.lim-walk.cnt}`:num,ok:i<walk.w.step,on:i===walk.w.step}))];enter('wild')}
 }
 // 깼을 때와 못 깼을 때
 async function miniWon(){
  const run=live,id=walk.mini,st=walk.st,all=MINI[id][0],first=Wallet.mini(id,st);busy=true;SFX.play('award');banner({t:st+'단계를 깼습니다'},'ok');await sleep(1150);if(live!==run)return;
  if(first&&st===all){const e=document.createElement('i');e.className='mgStamp big';e.setAttribute('role','status');e.setAttribute('aria-label','모든 단계를 깼습니다');document.body.append(e);SFX.play('bid');await sleep(1500);e.remove();if(live!==run)return}
  if(first)Wallet.reveal();busy=false;if(st<all)return mini(id,st+1);minis();miniAsk(id)
 }
 function miniLost(){walk.fails++;walk.w=Wild.init(walk.key);walk.cnt=0;walk.at=walk.w.at;busy=false;drawWalk();flash_();banner({t:'다시 해 보세요',how:mgRule(walk.mini,walk.st)})}

 // ── 장을 옆으로 넘기는 화면 ──
 function pages(at,o={}){
  if(modal)closeModal(false);leave();clearEffects();resetMilestones();clearTimeout(timer);screen='pages';viewer=-1;document.body.className='telling';scrollTo(0,0);
  const top=Math.min(LAST,Wallet.scn+1),g=saved(),shown=Math.min(LAST,top+1);page=Math.min(top,at||page||top);
  const hold=o.slide&&page+1<=top?page+1:0;
  root.innerHTML=`<section class="chaps"><header>${circle('back','시작 화면으로','home()')}<h1>시나리오</h1><div class="chapBook" role="group" aria-label="챕터">${[1,31].map((a,i)=>`<button type="button" data-b="${i}" ${a>top?'disabled':''} onclick="Scn.book(${a})">챕터${i+1}</button>`).join('')}</div><nav aria-label="장 고르기">${PARTS.map(([a,b,t])=>`<div data-p="${a}"><b>${t}</b>${seq(b-a+1).map(i=>a+i).map(n=>`<button type="button" data-n="${n}" ${n>top?'disabled':''} onclick="Scn.turn(${n})" aria-label="${chIn(n)}">${chNo(n)}</button>`).join('')}</div>`).join('')}</nav></header>
  <div class="chapRail" id="chapRail">${seq(shown).map(i=>{const n=i+1,s=STORY[n],shut=n>top,done=n<=Wallet.scn,here=g?.scn.n===n;
   return `<article class="chap ${shut?'shut':''} ${n===hold?'fresh':''}" data-n="${n}"><div class="chapBg" style="background-image:url('${url(s.bg)}')"></div><div class="chapCast">${shut||s.bg==='breaker.jpg'?'':s.who.map(c=>bigFace(c,c>C.KWAK&&c<C.PTE?'full':'calm').replace('<img ',`<img data-c="${c}" `)).join('')}</div>
   <div class="chapText"><small>${chIn(n)}${shut?'':' · '+s.place}</small><h2>${shut?'잠긴 이야기':s.name}</h2>${shut?`<p>${chIn(n-1)}을 마치면 열립니다.</p>`:`<p>${s.about}</p>
   <ul class="chapQ">${(done?s.got.map(t=>[t,1]):(s.match?[[s.goal]]:s.duel?(d=>s.duel.post?[...d,s.duel.foes]:[s.duel.foes,...d])(Object.values(s.q)).map(q=>[Array.isArray(q)?`본게임 4라운드: ${q[0]} 이기기`:q]):Object.values(s.q).map(q=>[q.t||q]))).map(([t,k])=>`<li class="${k?'ok':''}">${k?tick_():''}${t}</li>`).join('')}</ul>
   ${gain(n,done,o.clear&&n===page?o.gold:0)}<div class="row">${here?btn(`이어하기 · ${g.round}라운드`,'Scn.resume()','primary'):''}${!here&&half()===n?btn('이어하기',`Scn.start(${n})`,'primary'):''}${btn(done?'다시 하기':here||half()===n?'처음부터':'시작하기',`Scn.start(${n},1)`,here||half()===n||done&&n<top?'':'primary')}${FILMS[n]&&done?btn('영상 보기',`Scn.film(FILMS[${n}])`):''}</div>`}</div>${done?'<div class="chapStamp">배달 완료</div>':''}</article>`}).join('')}</div>
  <button type="button" class="chapGo prev" onclick="Scn.turn(-1,1)" aria-label="이전 장">${icon('back',30)}</button><button type="button" class="chapGo next" onclick="Scn.turn(1,1)" aria-label="다음 장">${icon('fwd',30)}</button></section>`;
  const rail=$('chapRail');rail.scrollLeft=(page-1)*rail.clientWidth;mark_();rail.addEventListener('scroll',()=>{const n=Math.round(rail.scrollLeft/rail.clientWidth)+1;if(n!==page){page=n;mark_()}},{passive:true});syncMusic();
  if(o.clear){const c=rail.children[page-1],st=c.querySelector('.chapStamp');c.classList.add('just');st?.animate([{opacity:0,scale:2.4,rotate:'-24deg'},{opacity:1,scale:1,rotate:'-10deg'}],{duration:420,delay:350,fill:'backwards',easing:'cubic-bezier(.3,0,.2,1)'});setTimeout(()=>{if(screen==='pages')SFX.play('bid')},640);if(o.gold)setTimeout(()=>{if(screen==='pages')SFX.play('coins')},1000);
   if(hold)setTimeout(()=>{if(screen!=='pages'||page!==hold-1)return;turn(hold);setTimeout(()=>{if(screen==='pages')SFX.play('start')},500)},o.gold?3000:2100)}
 }
 // 이 장을 마치면 받는 것. 방금 마쳤으면 받은 것으로 바뀐다
 const gain=(n,done,got)=>{if(done&&!got)return '';const k=Object.keys(REWARD).find(k=>REWARD[k]===n);let w='';if(k){const[x,y,a,b]=WARE[k],m=Math.max(a,b)*1.12;w=`<span class="gainWare"><i><img alt="" src="${art('w_'+k)}" style="width:${56000/m}%;left:${-(x+a/2-m/2)/m*100}%;top:${-(y+b/2-m/2)/m*100}%"></i>${GOODS[wareOf(k)[0]][wareOf(k)[1]][0]}</span>`}return `<div class="chapGain ${got?'got':''}"><b>${got?'받은 보상':'보상'}</b>${goldTag(got?'+'+got:SCNGOLD[n-1])}${w}</div>`};
 const PARTS=[[1,12,'사라진 산호군도'],[13,18,'백악기의 배달원'],[19,24,'부치지 못한 편지'],[25,30,'내일을 갚는 법'],[31,35,'놓친 배'],[36,40,'오가는 편지'],[41,45,'그 1분'],[46,50,'고쳐 쓰는 밤'],[51,55,'일 분']];
 // 이야기 번호 31부터는 챕터2의 1장이다
 const chNo=n=>n>30?n-30:n,chIn=n=>`챕터${n>30?2:1} ${chNo(n)}장`;
 function mark_(){document.querySelectorAll('.chaps nav button').forEach(b=>{b.classList.toggle('on',+b.dataset.n===page);b.classList.toggle('ok',+b.dataset.n<=Wallet.scn)});document.querySelectorAll('.chapBook button').forEach(b=>b.classList.toggle('on',(page>30)===(b.dataset.b==='1')));document.querySelectorAll('.chaps nav div').forEach((d,i)=>d.hidden=!(page>=PARTS[i][0]&&page<=PARTS[i][1]));const n=$('chapRail')?.children.length||0;document.querySelector('.chapGo.prev')?.toggleAttribute('hidden',page<=1);document.querySelector('.chapGo.next')?.toggleAttribute('hidden',page>=n)}
 function turn(n,rel){const r=$('chapRail');if(!r)return;const to=Math.max(1,Math.min(r.children.length,rel?page+n:n));r.scrollTo({left:(to-1)*r.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});SFX.play('open',{v:.7})}
 addEventListener('keydown',e=>{if(screen==='pages'&&!modal&&!busy&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1,1)}});
 addEventListener('resize',()=>{const r=$('chapRail');if(screen==='pages'&&r)r.scrollLeft=(page-1)*r.clientWidth});
 // 지금 눌러야 할 곳을 빛나게 한다
 function mark(){if(!G?.scn||stage().match||busy)return;const s=now_();if(!s?.on||s.done())return;const c=typeof s.cue==='function'?s.cue():s.cue;if(c&&!pending())document.querySelectorAll(c).forEach(e=>e.classList.add('cue'))}
 return{start,pages,turn,book(a){turn(page>30===a>30?page:a>30?Math.max(31,Math.min(LAST,Wallet.scn+1)):Math.min(30,Wallet.scn+1))},tune:0,resume:resume_,tick,ok,act:act_,bot:bot_,over,endButtons,done:complete,clue,again,save:save_,leave,bar,log:log_,list:list_,mark,step,talk,film,quit(){walk?.mini?minis():pages(walk?.n||6)},minis,miniAsk,mini,get steps(){return Wallet.steps+' / '+mgAll},eraMark,face,bigFace,_round:roundTurn,_win:()=>win_(),headline:()=>team()?win_()?'우리 편 승리':'운송부 승리':null,maps,ROUTE,RING,
  get busy(){return busy},get track(){return live&&!['home','pages','shop','minis'].includes(screen)?page:0},get n(){return G?.scn?.n||0},get lite(){return !!G?.scn&&!fight(G.scn.n)},get title(){return Wallet.scn>=LAST?`모두 완료`:`${chIn(Wallet.scn+1)} ${STORY[Wallet.scn+1].name}`},_steps:()=>steps,_end:()=>talk_?.(),_walk:()=>walk}
})();
// ═══ ui.js ═══
const $=id=>document.getElementById(id),root=$('root'),layer=$('layer');
const symbols={pause:'<path d="M8 5v14M16 5v14"/>',
 music:'<path d="M9 18V5l11-2v13M9 9l11-2"/><path d="M3 18a3 2.5 0 1 0 6 0 3 2.5 0 1 0-6 0M14 16a3 2.5 0 1 0 6 0 3 2.5 0 1 0-6 0"/>',
 people:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-3l4-3h6l4 3v3M16 4.5a4 4 0 0 1 0 7M18 15l4 3v3"/>',
 bot:'<path d="M4 8h16v12H4zM12 8V3M8 13v3M16 13v3M1 12v4M23 12v4"/>',
 book:'<path d="M12 5 3 3v16l9 2 9-2V3zM12 5v16"/>',
 cards:'<path d="M8 3h13v17H8zM5 5 2 6l3 15M14.5 8.5 12 11.5l2.5 3 2.5-3z"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12"/>',mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6M16 15l6-6"/>',
 full:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="m12 7 4 5-4 5-4-5z"/>',
 drop:'<path d="M12 3 6 12a7 7 0 1 0 12 0z"/>',target:'<circle cx="12" cy="12" r="8"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/>',
 warp:'<path d="M4 3v18M20 3v18M8 12h8M13 8l4 4-4 4"/>',pin:'<path d="M5 21h14M12 21V3M12 4h8l-2 3 2 3h-8"/>',step:'<path d="M12 20V5M6 11l6-6 6 6"/>',
 history:'<path d="M5 4h14M5 9h14M5 14h9M5 19h9"/>',play:'<path d="M6 4v16l13-8z"/>',star:'<path d="M12 3l9 4-9 14L3 7zM3 7h18M12 3v18"/>',
 check:'<path d="M4 12l5 6L20 5"/>',back:'<path d="M14 5l-7 7 7 7"/>',fwd:'<path d="M10 5l7 7-7 7"/>',lock:'<path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/>',skip:'<path d="M4 5v14l8-7zM12 5v14l8-7zM21 5v14"/>',auto:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',user:'<circle cx="12" cy="8" r="4.5"/><path d="M3 21v-2l5-4h8l5 4v2"/>'
};
const icon=(n,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">'+symbols[n]+'</svg>';
const josa=(w,a,b)=>{const c=(w.charCodeAt(w.length-1)-0xAC00)%28;return w+(c>0&&!(c===8&&a==='으로')?a:b)};
const tick_=n=>`<i class="tk" aria-hidden="true">${icon(n||'check',14)}</i>`,LV=n=>`<span class="ap3" role="img" aria-label="남은 행동력 ${n}">${seq(Math.max(3,n)).map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),
btn=(s,fn,cl='',disabled=false)=>`<button class="btn ${cl}" onclick="${fn}" ${disabled?'disabled':''}>${s}</button>`,
circle=(i,n,f)=>`<button class="circle" data-tip="${n}" aria-label="${n}" onclick="${f}">${icon(i)}</button>`,
link=(i,n,f)=>`<button class="link" onclick="${f}">${icon(i)}${n}</button>`,
fig=i=>art(i),pc=SEAT,pawn=p=>`<img class="pawn" src="${fig('pawn'+p.id)}" alt="P${p.id+1} ${nm(p)}" data-tip="P${p.id+1} ${nm(p)}" draggable="false">`,pid=p=>`<span class="pid" style="--pc:${pc[p.id]}">P${p.id+1}</span>`,nm=p=>esc(p.name),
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
  if(g.edition===360){if(g.done||g.scn)return null;g.edition=EDITION}
  if(g.edition!==EDITION||!decodeMissions(g))return null;
  if(!current)try{localStorage.setItem(saveKey,JSON.stringify(withMissionCodes(g)))}catch{}
  return g
 }catch{return null}
}
function save(){if(!G?.solo||net)return;if(G.scn)return Scn.save();ensureMissions(G);try{localStorage.setItem(saveKey,JSON.stringify(withMissionCodes(G)))}catch{if(storageOK)toast('자동 저장을 사용할 수 없습니다. 게임을 마칠 때까지 이 창을 닫지 마세요.');storageOK=false}}
// 접었다 펴는 글
const fold=(t,body,open=false)=>`<section class="fold ${open?'open':''}"><button type="button" aria-expanded="${open}" onclick="const p=this.parentNode;this.setAttribute('aria-expanded',p.classList.toggle('open'));SFX.play('select')">${t}</button><div>${body}</div></section>`;
// ── 별빛 ── ‘은하수 고리’를 찬 사람이 움직일 때 지나간 자리에 남는다
const still=matchMedia('(prefers-reduced-motion: reduce)');
const Spark={
 dot(x,y,s,late=0){
  let l=$('sparks');if(!l){l=document.createElement('div');l.id='sparks';l.setAttribute('aria-hidden','true');document.body.append(l)}
  const e=document.createElement('i'),z=s*(.5+Math.random()*.9),a=Math.random()*90,dx=(Math.random()-.5)*s*2.2,dy=s*(.4+Math.random()*1.6);
  e.style.cssText=`left:${x-z/2}px;top:${y-z/2}px;width:${z}px;height:${z}px;background:${['#fff3cf','#fff3cf','#f4c262','#cfe8ee','#e6a93c'][Math.random()*5|0]}`;l.append(e);
  e.animate([{scale:0,rotate:a+'deg',translate:'0 0'},{scale:1,rotate:a+50+'deg',offset:.25},{scale:.35,offset:.45},{scale:.9,offset:.6},{scale:0,rotate:a+140+'deg',translate:`${dx}px ${dy}px`}],{duration:800+Math.random()*700,delay:late,fill:'backwards',easing:'ease-out'}).onfinish=()=>e.remove()
 },
 burst(el,n=20){if(still.matches||!el?.isConnected)return;const r=el.getBoundingClientRect();for(let i=0;i<n;i++){const a=Math.random()*6.283;this.dot(r.left+r.width*(.5+.44*Math.cos(a)),r.top+r.height*(.56+.2*Math.sin(a)),r.height*.055+3,Math.random()*320)}SFX.play('twinkle')},
 // 움직이는 동안 따라다니며 뿌린다
 follow(el,ms){if(still.matches)return;const end=performance.now()+ms;SFX.play('twinkle');const go=()=>{if(!el.isConnected)return;const r=el.getBoundingClientRect();if(!r.width)return;for(let i=0;i<3;i++)this.dot(r.left+r.width*(Math.random()*1.1-.05),r.top+r.height*(.25+Math.random()*.7),r.height*.08+5);if(performance.now()<end)setTimeout(go,24)};go()}
};
// ── 말의 움직임 ── 화면을 새로 그려도 말이 있던 자리에서 새 자리로 미끄러져 간다
const Motion={
 at:{},run:{},
 spots(){const b=document.querySelector('.hexgrid .board'),o={};if(!b)return o;const q=b.getBoundingClientRect();b.querySelectorAll('.hp').forEach(e=>{const k=e.closest('.hx').dataset.k.split(':'),x=e.offsetParent,r=x.getBoundingClientRect();o[e.dataset.p]={e:k[0],x:k[1],l:(r.left-q.left+parseFloat(e.style.left)/100*r.width)/q.width,t:(r.top-q.top)/q.width,el:e}});return o},
 keep(){if(screen==='play'&&document.querySelector('.hexgrid .board'))this.at=this.spots()},
 play(){
  if(still.matches||FX.busy&&FX.level===0)return;const now=performance.now(),w=document.querySelector('.hexgrid .board')?.clientWidth;if(!w)return;
  const go=this.spots();for(const id in go){
   const a=this.at[id],b=go[id],look=G.ps[id]?.look,halo=hasAcc(look,HALO),board=ride(look);
   if(a&&a.e===b.e&&a.x!==b.x)this.run[id]={to:b.e+b.x,dx:a.l-b.l,dy:a.t-b.t,t:now,fresh:1};
   else if(!a&&halo&&this.era?.[id]!=null&&this.era[id]!==b.e)FX.after(()=>Spark.burst(document.querySelector(`.hp[data-p="${id}"]`)));
   (this.era??={})[id]=b.e;const m=this.run[id];if(!m)continue;const ms=board?460:360,t=now-m.t;if(m.to!==b.e+b.x||t>=ms){delete this.run[id];continue}
   const x=m.dx*w,y=m.dy*w,p=v=>`${x*v}px ${y*v}px`,h=b.el.closest('.hx');h.style.zIndex=30;
   const an=b.el.animate(board?[{translate:p(1),rotate:'0deg'},{translate:p(.6),rotate:(x>0?-8:8)+'deg',offset:.3},{translate:'0 0',rotate:'0deg'}]:[{translate:p(1)},{translate:`${x*.5}px ${y*.5-w*.022}px`,offset:.5},{translate:'0 0'}],{duration:ms,easing:'cubic-bezier(.35,.1,.25,1)'});an.currentTime=t;an.onfinish=()=>h.style.zIndex='';
   if(m.fresh){m.fresh=0;if(halo)Spark.follow(b.el,ms);if(board&&hasAcc(look,BOARD))SFX.play('roll')}
  }
 }
};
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
 readPopup('프롤로그',`<article class="prologue"><div class="storySky"><img alt="" src="${$('portalBackdrop').src}"><span>TIME PARADOX</span><h3>${prologue[0][0]}</h3><p>${prologue[0][1]}</p></div>
 <div class="storyBody">${prologue.map((part,i)=>`<section>${part.slice(i===0?2:0).map(line=>i===4?`<strong>${line}</strong>`:`<p>${line}</p>`).join('')}</section>`).join('')}</div>
</article>`,true)
}
function humanSeats(){return G.ps.filter(p=>!p.ai)}
function briefingCard(c,common){
 if(!(common?sharedIds:privateIds).includes(c))return '';
 const d=D[c];
 return `<article class="orderSheet ${common?'shared':''}"><img src="${fig(d.key)}" alt=""><div><small>${common?'공통 미션 · 모두에게 공개':'개인 미션 · 나만 확인'}</small><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p></div><b>+${common?5:8}</b></article>`
}
function renderBriefing(){
 if(!net)ensureMissions(G);
 const seats=humanSeats(),id=net?viewer:0,p=P(id);
 const exit=net?circle('menu','온라인 메뉴','onlineInfo()'):circle('menu','게임 메뉴','menuView()');
 const waiting=!G.briefing.includes(id);
 const people=net?`<div class="readyList">${seats.map(q=>`<span class="${G.briefing.includes(q.id)?'':'checked'}">${pid(q)} ${nm(q)} · ${!net.data.players[q.id].online?'연결 대기':G.briefing.includes(q.id)?'확인 중':'준비 완료'}</span>`).join('')}</div>`:'';
 root.innerHTML=`<section class="briefing"><header><h1>임무 확인</h1><div class="tools">${circle('book','게임 스토리','story()')}${exit}</div></header>
 <div class="orders">${briefingCard(p.goal,false)}${briefingCard(G.common,true)}</div>
 <footer>${orderCards()}${people}<p>${net?(onlinePaused()?'재접속을 기다리고 있습니다.':waiting?'다른 참가자가 미션을 확인하고 있습니다.':'모두 확인하면 첫 차례가 시작됩니다.'):''}</p>${btn(waiting?'준비 완료':'확인했습니다','acceptBriefing()','primary big',waiting||!!net?.busy)}</footer></section>`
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
 return `<ol class="orderList">${orderOfRound().map((p,i)=>`<li style="--pc:${pc[p.id]}" class="${now()===p&&!G.briefing?.length?'now':''}"><em>${i+1}</em><img src="${art('pawn'+p.id)}" alt=""><b>${nm(p)}</b></li>`).join('')}</ol>`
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
 <b>${G.round}라운드</b>${orderCards()}</section>`
}
function viewRoundOrder(){
 hideRound();readPopup(`${G.round}라운드 순서`,`${orderCards()}<p class="fine">이 순서로 두 바퀴를 돕니다. 지금은 ${G.step<G.ps.length?'첫':'두 번째'} 바퀴입니다.</p>`)
}
function resetMilestones(){
 announcedRound=0;hideRound();
 milestoneCache.clear();recentAwards=[];mapPinned=false;
 const panel=$('awardStage');if(panel)panel.innerHTML=''
}
// Holdings and missions stay tied to this seat. Only the two firsts are shared.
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
  return `<button type="button" ${o.click?`onclick="cell(${j})"`:'tabindex="-1"'} class="hx ${j===6?'core':''} ${here.length?'occ':''} ${j===1||j===2?'rs':''} ${can?'can':''} ${o.me!=null&&here.some(p=>p.id===o.me)?'here':''}" data-k="${e.id}:${j}" style="left:${x/4.76}%;top:${y/4.46}%;--z:${y/48+1};--o:${j===6?0:j+1};--owner:${t&&t.owner>=0?pc[t.owner]:'transparent'}" aria-label="${t?place(t)+' · '+(t.owner>=0?'P'+(t.owner+1)+' 영향력 '+t.v:'중립'):eraTitle(e)+' 중앙'}${can?' · 이동 가능':''}${here.length?' · '+here.map(p=>'P'+(p.id+1)).join(', ')+' 위치':''}"><img class="slab" src="${art('slab'+(t?t.id%5:pairKey(e).endsWith('_0')?5:6))}" alt="" draggable="false"><img class="tile" src="${art(t?'reg'+placeId(t):midKey(e))}" alt="" draggable="false">${t&&t.owner>=0?`<img class="own" src="${art('p_flag'+t.owner)}" alt="" draggable="false"><b class="inf">${t.v}</b>`:''}${marks?`<span class="mk">${marks}</span>`:''}${j===6&&e.id===7&&o.legacy?`<img class="gift" src="${art('p_gift')}" alt="보급 토큰" draggable="false">`:''}${here.map((p,n)=>`<img class="hp ${p.id===o.me?'me':''}" data-p="${p.id}" src="${art('pawn'+p.id)}" alt="" style="left:${STAND[here.length][n]}%" draggable="false">`).join('')}</button>`
 };
 return `<div class="board ${frozen(e)?'stasis':''}">${[6,0,1,2,3,4,5].filter(j=>j===6||!G?.scn?.tiles||G.scn.tiles.includes(j)).map(cell).join('')}${e.tiles.map((t,j)=>G?.scn?.tiles&&!G.scn.tiles.includes(j)?'':`<span class="nm" style="left:${(HEXAT[j][0]+NAMEAT[j][0])/4.76}%;top:${(HEXAT[j][1]+NAMEAT[j][1])/4.46}%;--f:var(--c${t.id%5})">${place(t)}</span>`).join('')}</div>`
}
const sideName=['권력','경제','발전','정신','환경'];
// 손에 드는 카드 한 장
function playCard(k){
 const d=playCard.map[k]??=D.find(d=>d.key===k),ap=/(\d) AP/.exec(d.price),pol=/오염 [^+−\d]*([+−]?\d)/.exec(d.price);
 return `<span class="pcard t-${cardTone(d.type)}"><img class="pa" src="${art('c'+k)}" alt="" draggable="false"><span class="pc">${ap?`<u>${ap[1]}<small>AP</small></u>`:''}${pol&&pol[1]!=='0'?`<u class="d">${icon('drop',11)}${pol[1]}</u>`:''}</span><span class="pt"><b class="${d.name.replace(/ /g,'').length>6?'long':''}">${d.name}</b><i>${d.type}</i></span></span>`
}
const cardTone=t=>({방해:'jam',특수:'spec','즉시 방어':'def','사전 방어':'def',워프:'warp',시간대:'warp','미래 개변':'rev'})[t]||'goal';
playCard.map={};
function badgeArt(i,cls=''){return `<img class="badgeArt ${cls}" alt="" src="${fig('medal'+i)}">`}
const fieldMedals=[3,4,5,6,9];
function expertRows(v,detail=false){
 if(!v||v.id!==viewer)return '';
 const bits=fieldMask(v);
 return `<div class="fields ${detail?'detailed':''}">${specialties.map((k,i)=>{
  const seen=fieldCount(v,k,bits),ok=seen>=3;
  if(!detail)return `<span class="${ok?'won':''}" style="--f:var(--c${k})" data-tip="${fields[k]} 계열 ${seen}종"><b>${fields[k]}</b><i>${seq(3).map(n=>`<u class="${n<seen?'on':''}"></u>`).join('')}</i></span>`;
  return `<div class="fieldRow ${ok?'won':''}" style="--f:var(--c${k})"><b>${fields[k]}</b><p>${seq(4).map(n=>`<span class="${hasType(bits,k+5*n)?'hit':''}">${places[k*4+n]}</span>`).join('')}</p><em>${ok?'+'+RULE.field:seen+' / 3'}</em></div>`
 }).join('')}</div>`
}
function firstRows(){
 return [G.first,G.second].map((id,i)=>{const w=P(id);return `<div class="goalRow ${w?'won':''}"><b>${firstLabels[i]}</b><small>${w?nm(w):'아직 없음'}</small><em>+${bonusValues[i]}</em></div>`}).join('')
}
function visibleMissions(v){
 return v&&privateIds.includes(v.goal)&&(G.done||v.id===viewer)?[v.goal,...commonCards()]:commonCards()
}

// In-game missions are reference cards. Only the final results show their outcomes.
function missionSummary(v,c){const d=D[c];return `<div class="goalRow mission"><b>${esc(d.name)}</b><small>${esc(d.desc.replace(/^게임이 끝날 때 /,'').replace(/은 모두 \d점을 얻는다\.$| \d점을 얻는다\.$/,''))}</small><em>+${c===v?.goal?RULE.goal:RULE.common}</em></div>`}
function boardGoals(){
 const v=P(viewer);
 return `<button type="button" class="goals" onclick="showGoals()" aria-label="미션과 업적 자세히 보기"><h3>목표</h3>${visibleMissions(v).map(c=>missionSummary(v,c)).join('')}${firstRows()}${expertRows(v)}</button>`
}
function goalsContent(){
 const v=P(viewer);
 return `<h3>미션</h3>${visibleMissions(v).map(c=>{const d=D[c];return `<article class="missionDetail"><img src="${fig(d.key)}" alt=""><div><small>${d.type}</small><b>${esc(d.name)}</b><p>${esc(d.desc)}</p></div></article>`}).join('')}
 <h3>시간 개변</h3>${firstRows()}
 <h3>계열 <small>예상 ${fieldWins(v).length*RULE.field}점</small></h3>${expertRows(v,true)}<p class="fine">게임이 끝날 때 같은 계열의 지역을 세 종류 이상 가지고 있으면 ${RULE.field}점입니다. 이름이 같은 지역은 한 종류로 셉니다.</p>`
}
function showGoals(){readPopup('미션과 업적',`<div id="goalLive">${goalsContent()}</div>`)}
function trackMilestones(){
 const v=P(viewer),el=$('awardStage');
 if(!el)return;
 if(!v){el.innerHTML='';return}
 const rows=[],current=[];
 for(const k of fieldWins(v))current.push(['field-'+k,fields[k]+' 계열 · 예상 +'+RULE.field+'점',false]);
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
 el.innerHTML=visible.length?`<div class="awardFlash" onanimationend="if(event.target===this)this.remove()">${tick_()}<div>${visible.map(r=>'<b>'+esc(r[1])+'</b>').join('')}</div></div>`:'';
 if(rows.length&&!FX.busy)SFX.play('award')
}

function closeModal(returnToPlay=true){
 if(modal)SFX.play('close',{v:.8});
 const wasReading=reading;
 reading=false;readCardId=null;dockTile=null;markTile(null);stopVoice();syncMusic();modal=false;root.inert=false;
 layer.innerHTML='';document.body.style.overflow='';document.body.classList.remove('docked','slabbed');oldFocus?.focus?.({preventScroll:true});
 if(screen==='play'&&returnToPlay){
  if(wasReading&&pending()&&canAct())decision();
  else schedule()
 }
}
let dockTile=null;
function popup(title,html,wide=false,read=false){
 reading=read;readCardId=null;dockTile=null;
 if(narration)stopVoice();
 const again=modal;
 if(!read)clearTimeout(timer);if(!modal)oldFocus=document.activeElement;SFX.play('open');modal=true;root.inert=true;document.body.style.overflow='hidden';
 const kind=wide?'full':['home','lobby'].includes(screen)?'slab':'dock',forced=kind==='dock'&&!read&&!!(G&&pending())&&canAct();
 layer.innerHTML=`<div class="veil ${kind} ${again?'swap':''}" onclick="if(event.target===this)veilTap(event)"><section role="dialog" aria-modal="true" aria-label="${esc(title)}" class="sheet ${read?'read':''}"><header><h2>${esc(title)}</h2>${circle('close','닫기','closeModal()')}</header>${read&&screen==='play'?'<button class="readerAction" id="readerAction" hidden onclick="closeModal()"></button>':''}<div class="body">${html}</div></section></div>`;
 document.body.classList.toggle('docked',kind==='dock');document.body.classList.toggle('slabbed',kind==='slab');
 if(read){updateReading();if(aiCanRun())schedule()}
 (layer.querySelector('.body button.primary:not(:disabled),.body input,.body button')||layer.querySelector('button'))?.focus({preventScroll:true})
}
// 창이 열려 있어도 지도는 보인다. 고른 칸을 한 번 더 누르면 확정, 다른 칸을 누르면 그 칸으로 바꾼다.
function veilTap(e){
 const j=screen==='play'&&!reading&&document.querySelector('.hexgrid')?tileAt(e.clientX,e.clientY,.2):-1,was=dockTile;
 if(was!=null&&j===was&&options.length&&layer.querySelector('.body .primary'))return selectAction(0);
 closeModal(!(j>=0&&was!=null));if(j>=0&&was!=null)cell(j)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal)closeModal();if(e.key==='Tab'&&modal){let items=[...layer.querySelectorAll('button:not(:disabled),input,select,summary,a')];if(e.shiftKey&&document.activeElement===items[0]){items.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){items[0].focus();e.preventDefault()}}});
// 시간이 어긋나 반으로 갈라진 제호
const mark=`<h1 class="mark" aria-label="TIME PARADOX"><span aria-hidden="true">TIME<br>PARADOX</span><span aria-hidden="true">TIME<br>PARADOX</span></h1>`;
function home(){
 if(net){if(G?.done)return leaveRoom();return askLeave()}
 Scn.leave();clearEffects();resetMilestones();screen='home';clearTimeout(timer);closeModal();document.body.className='';viewer=-1;let state=stored();
 const row=(f,title,sub='',cl='')=>`<button class="${cl}" onclick="${f}"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</button>`;
 root.innerHTML=`<section class="home">${mark}
 <nav class="mainMenu" aria-label="메뉴">${state&&!state.done?row('resume()','이어하기',`AI 대전 ${state.round}라운드`,'go'):''}${row('Scn.pages()','시나리오',Scn.title)}${row('setup()','AI 대전')}${row("onlineDialog('create')",'온라인 대전')}${row('Scn.minis()','미니게임',Scn.steps+' 단계')}${row('Shop.open()','상점',goldTag(Wallet.gold))}${row('Honors.cabinet()','훈장',Honors.count+' / '+honorList.length)}</nav>
 <nav class="subMenu" aria-label="자료">${row('movie()','룰 영상')}${row('guide()','게임 가이드')}${row('library()','카드 도감')}${row('story()','프롤로그')}</nav></section>
 <div class="tools homeTools">${Account.door()}${musicButton()}${audioButton()}${circle('full','전체 화면','fullscreen()')}</div>`;scrollTo(0,0)
}
let seats=[];
function levelText(p){return p.level==='easy'?'쉬움':p.level==='hard'?'어려움':'보통'}
function levelBadge(p){return `<span class="botBadge">${levelText(p)}</span>`}
function levelControl(p,i,online=false){
 return `<span class="seg" role="radiogroup" aria-label="${esc(p.name)} 난이도">${[['easy','쉬움'],['normal','보통'],['hard','어려움']].map(([v,t])=>`<button type="button" role="radio" aria-checked="${(p.level||'normal')===v}" onclick="setDifficulty(${i},'${v}',${online},this)">${t}</button>`).join('')}</span>`
}
function setDifficulty(i,value,online,el){
 if(el&&!online)[...el.parentNode.children].forEach(b=>b.setAttribute('aria-checked',b===el));if(el)SFX.play('select');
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
 popup('AI 대전',`<div class="setup"><div class="setupWho"><h3>내 캐릭터</h3><div class="pickBig">${Doll.html(Wallet.look(),0,900)}</div>${charPicker()}<button type="button" class="link" onclick="Shop.open()">상점에서 옷 갈아입기</button></div>
 <div class="setupSide"><h3>인원</h3><span class="seg wide" role="radiogroup" aria-label="인원">${[2,3,4].map(i=>`<button type="button" role="radio" aria-checked="${n===i}" onclick="setup(${i},false)">${i}인</button>`).join('')}</span>
 <h3>참가자</h3><div class="names">${seats.map((p,i)=>`<div class="aiSeat" style="--pc:${pc[i]}">${p.ai?`<b>${esc(p.name)}</b>${levelControl(p,i)}`:`<input data-seat="0" aria-label="내 이름" type="text" value="${esc(p.name)}" maxlength="10" placeholder="내 이름">`}</div>`).join('')}</div>
 ${saved&&!saved.done?`<p class="fine">저장해 둔 ${saved.round}라운드 게임은 지워집니다.</p>`:''}${btn('게임 시작','begin()','primary big')}</div></div>`,true)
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
 const d=D[c];
 return `<article class="card t-${cardTone(d.type)} ${big?'big':''}"><figure><img alt="" src="${fig(d.key)}"></figure><div class="ct"><small>${d.type}</small><b>${d.name}</b><p>${d.desc}</p><em>${d.price}</em></div></article>`
}
function library(i=0){
 const groups=['전체','방해','특수','방어','워프','시간대','미래 개변','개인 미션','공통 미션'],all=D.filter(d=>!i||d.type.includes(groups[i])),seen=new Map();
 for(const d of all)seen.has(d.key)?seen.get(d.key).n++:seen.set(d.key,{d,n:1});
 readPopup('카드 도감',`<div class="split2"><div class="tabs side">${groups.map((s,j)=>tab(s,'library('+j+')',i===j)).join('')}</div><div class="library">${[...seen.values()].map(({d,n})=>card(d.id).replace('</small>',`${n>1?` · ${n}장`:''}</small>`)).join('')}</div></div>`,true)
}
function guide(){
 let rules=[
 [
  "온라인에서 함께 플레이하기",
  "시작 화면에서 ‘온라인 멀티플레이’를 선택하세요. 방장은 서버를 만들고, 다른 참가자는 같은 서버명과 암호를 입력해 입장합니다. 닉네임은 서로 다르게 설정하세요. 게임이 시작되면 각자 자신의 손패를 볼 수 있습니다. 다른 사람의 차례에도 방어 카드를 쓸 기회가 있습니다. 방은 서버에 있으므로 방장의 화면이 꺼져도 사라지지 않습니다."
 ],
 [
  "승리 조건과 차례",
  "8라운드가 끝났을 때 점수가 가장 높은 사람이 승리합니다. 모두 22세기 중앙에서 시간오염이 0인 상태로 카드 5장을 들고 시작합니다. 첫 라운드의 선공은 무작위로 정합니다. 매 라운드 시작 시 참가자 전원의 순서가 표시됩니다. 화면 상단의 라운드를 누르면 다시 볼 수 있습니다. 3명이나 4명이면 선공은 토큰 15개를 받고, 나머지 사람은 시계 방향으로 앞사람보다 1개씩 더 받습니다. 2명이면 선공은 18개, 후공은 15개를 받습니다. 매 라운드에 선공부터 시계 방향으로 두 바퀴를 돌며, 한 차례에 3 AP를 쓸 수 있습니다. 라운드가 끝났을 때 지역이 가장 적고 1위보다 두 곳 이상 모자라면, 다음 라운드의 첫 차례에 행동력을 2 더 받습니다. 1라운드 첫 바퀴에는 아무도 워프할 수 없습니다. 2라운드부터는 22세기에 가장 가까운 사람이 선공입니다. 거리가 같으면 미사용 토큰이 적은 사람이, 토큰 수도 같으면 직전 라운드에 먼저 행동한 사람이 선공이 됩니다."
 ],
 [
  "첫 차례에 할 일",
  "중앙에 인접한 지역을 눌러 이동한 뒤 토큰을 투자해 점령하세요. 남은 1 AP로 토큰 3개를 얻어 보세요. 여섯 지역 중 세 곳을 차지하면 그 시대를 지배합니다. 토큰 3개 획득, 카드 2장 뽑기, 정화, 한 칸 이동, 투자, 강화, 워프에는 각각 1 AP가 듭니다. 차례마다 처음 쓰는 카드 한 장은 1 AP라고 적혀 있어도 행동력이 들지 않습니다. 타임워프와 자유 좌표는 여기에 들지 않습니다. 토큰은 자동으로 지급되지 않습니다. 1~7라운드가 끝날 때마다 카드 2장을 받습니다."
 ],
 [
  "지도와 워프",
  "참가자가 2명이면 시대 4개, 3명이면 6개, 4명이면 8개로 시작합니다. 개변으로 시대가 추가되면 이 수를 넘어설 수 있습니다. AI도 인원에 포함됩니다. 22세기는 반드시 포함합니다. 나머지 시대는 무작위로 골라 시간순으로 배치합니다. 매 라운드에 미공개 시대가 남아 있으면 하나를 공개합니다. 1라운드 첫 바퀴에는 워프할 수 없습니다. 타임워프 한 장으로 바로 옆의 공개 시대로 이동합니다. 자유 좌표를 함께 내면 공개된 다른 시대 어디로든 갈 수 있습니다. 타임워프는 총 20장, 자유 좌표는 총 6장입니다. 자유 좌표만으로는 워프할 수 없습니다. 도착지는 중앙입니다. 과거로는 한 칸에 토큰 1개를 내고, 미래로는 무료로 이동합니다. 미공개 시대는 거리에 포함하고 파괴된 시대는 제외합니다." 
 ],
 [
  "투자와 방어",
  "내 말이 있는 지역에만 직접 투자할 수 있습니다. 상대의 영향력보다 많이 투자해야 지역을 빼앗을 수 있습니다. 방어가 끝난 뒤 양쪽의 영향력이 같으면 기존 소유자가 지역을 지킵니다. 공격에 쓴 토큰은 돌려받지 못합니다. 내 지역에 추가로 투자해 영향력을 높일 수 있습니다. 영향력이 0이 되면 그 지역은 중립이 됩니다. 즉시 방어 카드를 쓸 수 있을 때는 선택 창이 열립니다. ‘긴급 증원’은 방어에 필요한 최소 수량부터 보유 토큰 범위에서 최대 5개까지 투자합니다. 동률을 만들 수 없으면 카드와 토큰을 쓰지 않습니다. 다른 즉시 방어 카드도 지역을 공격받을 때 버리면 그 지역의 영향력이 3 오릅니다. 그렇게 해서 공격과 같아지거나 넘어서야 버릴 수 있습니다. ‘최후의 저항’과 ‘역사적 철회’는 카드에 적힌 효과로만 씁니다. 한 번 막은 뒤에도 상대가 다시 투자할 수 있습니다. 각 공격의 결과는 진행 기록에서 확인하세요. 사전 방어 카드는 내 차례에 설치하세요."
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
  "보유한 지역마다 1점, 지배하는 시대마다 4점을 얻습니다. 개인 미션은 5점, 공통 미션은 3점입니다. 게임이 끝날 때 서로 다른 지역을 세 종류 이상 보유한 계열마다 2점을 얻습니다. 게임 전체에서 첫 번째와 두 번째로 시간 개변을 일으키면 각각 2점을 얻습니다. 시간미아가 되어도 점수는 없습니다. 총점이 같으면 지배하는 시대가 많은 사람이 이깁니다. 시대 수도 같으면 보유한 지역 수를 비교하고, 지역 수도 같으면 함께 승리합니다."
 ],
 [
  "미션 확인과 업적",
  "게임을 시작할 때 개인 미션 1개와 공통 미션 1개를 확인하세요. 온라인에서는 모두 준비를 마치면 첫 차례가 시작됩니다. 시간 개변 업적은 실제로 개변을 실행한 순서에 따라 첫 번째와 두 번째에 각각 2점을 줍니다. 같은 사람이 두 번 모두 달성할 수 있습니다. 두 장 모두 사용할 수 없어 넘긴 경우는 세지 않습니다. 달성자와 점수는 모든 참가자에게 표시됩니다. 다른 업적의 실시간 현황과 개인 미션은 본인만 확인할 수 있습니다. 개인 미션과 공통 미션은 최종 결산에서만 달성 여부와 점수를 표시합니다. ‘역사의 설계자’는 게임 중 미래를 두 번 이상 개변했는지 최종 결산에서 확인합니다. 다른 사람의 차례에도 내 손패와 가이드를 볼 수 있습니다."
 ],
 [
  "계열 업적 · 각 2점",
  "게임이 끝날 때 권력·환경·발전·경제·정신 중 서로 다른 지역을 세 종류 이상 보유한 계열마다 2점을 얻습니다. 다섯 계열을 모두 달성하면 총 10점입니다. 의회, 요새, 사법시설을 보유하면 권력 계열에서 2점을 얻습니다. 사법시설을 잃고 의회와 요새만 남으면 0점입니다. 여러 시대에 같은 이름의 지역을 보유해도 한 종류로 셉니다. 게임 중에는 현재 보유한 지역을 기준으로 예상 점수를 표시합니다."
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
  "골드, 캐릭터와 상점",
  "AI 대전을 끝내면 순위와 AI 난이도에 따라 골드를 받습니다. 2인은 1등, 3인은 2등, 4인은 3등까지 받습니다. AI마다 난이도가 다르면 가장 쉬운 AI가 기준입니다. 훈장을 얻으면 10~30골드를, 시나리오의 장을 처음 마치면 10~100골드를 더 받습니다. 온라인 대전에서는 골드를 주지 않습니다. 시작 화면의 ‘상점’에서 의상을 입어 보고 살 수 있습니다. 산 의상은 모든 캐릭터가 입을 수 있습니다. 의상은 겉모습만 바꿉니다. 액세서리는 손, 등, 어깨, 몸 둘레, 발밑으로 나뉘고 자리가 다르면 함께 달 수 있습니다. 캐릭터는 비행사로 시작하고, AI 대전과 시나리오, 온라인 대전, 미니게임에서 조건을 채우면 나머지를 쓸 수 있습니다. 조건은 캐릭터 선택창에 나옵니다. 로그인하면 골드, 의상, 훈장, 미니게임 단계가 아이디에 저장되어 다른 기기에서도 이어집니다."
 ]
];
 readPopup('게임 가이드',`<div class="book">${rules.map(([a,b],i)=>fold(a,`<p>${b}</p>`,i===2)).join('')}${btn('설정집 PDF 받기','getBook()')}</div>`,true)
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
 if(!actor().ai&&!Scn.ok(a)){toast(Scn.headline?.()?'그러면 라크가 손해를 봅니다.':'지금은 퀘스트에 적힌 일을 먼저 해 보세요.');return}
 clearTimeout(timer);let old=G.serial,from=now().e,was=actor().id,keep=reading&&modal&&actor().ai;
 if(!keep){modal=reading=false;root.inert=false;layer.innerHTML='';document.body.style.overflow='';document.body.classList.remove('docked','slabbed')}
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
 let tip=onlinePaused()?'연결 복구 대기 중':auto?'':forced?phases[forced.kind]:p.lost?'시간미아 · 한 차례 휴식':!G.ap?'행동력을 다 썼습니다.':frozen(e)?'정체된 시대입니다. 투자할 수 없습니다.':p.dirt>=7?'오염을 먼저 정화하세요.':p.x===6?'밝은 칸으로 이동할 수 있습니다.':'여기에 투자하거나 옆 칸으로 이동하세요.';
 if(Scn.lite&&focus===p.e)tip='';
 let b=actions.find(a=>a.type==='bid');
 let prevTimes=$("eraStrip"), oldEra=prevTimes?.dataset?.focus, oldOffset=prevTimes?.scrollLeft||0;
 let previous=$('hand')?.scrollLeft||0,previousTop=$('hand')?.scrollTop||0;
 const act_=(typ,i,s,extra='')=>`<button class="key a-${typ}" onclick="basic('${typ}')" ${!active||!actions.some(a=>a.type===typ)?'disabled':''}>${icon(i,20)}<b>${s}</b><small>${extra}</small></button>`,mine_=tile(p.e,p.x)?.owner===p.id&&p.x!==6;
 const spare=active&&G.free&&p.hand.some(c=>freeCard(c)&&uPlays(c).length);const idle=active&&!actions.some(a=>a.type!=='end')||active&&!G.ap&&!spare,note=[p.lost?'시간미아':'',frozen(E(p.e))?'투자 금지':p.dirt>=7?'워프·투자 금지':p.dirt>=4?'워프 금지':'',...p.lock.map(k=>D[k].name)].filter(Boolean).join(' · ');
Motion.keep();
 root.innerHTML=`<div class="game${net||Scn.n?' online':''}${Scn.lite?' scn s'+Scn.n:Scn.n?' duel s'+Scn.n:''}">
 <img class="sky" src="${art(posterKey(e))}" alt="" draggable="false">
 <header class="rail"><button class="rnd" onclick="viewRoundOrder()" aria-label="${G.round}라운드, ${sub===1?'첫':'두 번째'} 바퀴. 순서 보기"><b>${G.round}</b><span>/ ${lastRound()} 라운드</span><i class="${sub===1?'':'two'}"><u></u><u></u></i></button>
 <nav id="eraStrip" data-focus="${focus}" class="timeline" aria-label="과거부터 미래까지 시간순으로 정렬된 시대" style="--eras:${timeline().length}">${timeline().map(z=>`<button class="${z.id===focus?'current':''} ${z.id===p.e&&!p.lost?'at':''} ${frozen(z)?'frozen':''} ${z.tiles.length?'':'hid'} ${Scn.eraMark?.(z.id)||''}" ${z.king>=0?`style="--king:${pc[z.king]}"`:''} onclick="look(${z.id})" ${z.tiles.length?'':'disabled'}><img class="tart" src="${art(posterKey(z))}" alt="" draggable="false"><span class="pips">${peopleAt(z.id).map(o=>`<img src="${art('pawn'+o.id)}" alt="${nm(o)}" draggable="false">`).join('')}</span><b>${ename(z.id)}</b><small>${[z.protected?'보호':'',!z.tiles.length?'미공개':frozen(z)?'정체':z.king>=0?nm(P(z.king))+' 지배':z.seen.includes(z.alt)&&!Scn.lite?'개변 완료':''].filter(Boolean).join(' · ')||'&nbsp;'}</small></button>`).join('')}</nav>
 <div class="tools">${!net&&G.ps.some(p=>p.ai)?`<button class="circle speed ${fast?'on':''}" data-tip="AI 속도" aria-label="AI 속도 ${fast?5:1}배" onclick="fast=!fast;render()">×${fast?5:1}</button>`:''}<span class="phoneOnly">${circle('star','미션과 업적','showGoals()')}</span>${circle('history','진행 기록','historyView()')}${circle('menu','메뉴','menuView()')}</div></header>
 ${Scn.n?Scn.bar():net?`<button class="strip" onclick="onlineInfo()"><b>${onlinePaused()?net.data.players.filter(p=>!p.online).map(p=>esc(p.name)).join(', ')+' 재접속 대기':actor().id===viewer?(forced?phases[forced.kind]:'내 차례'):nm(actor())+(forced?' 선택 중':' 차례')}</b><span>${esc(net.title)}</span></button>`:''}
 <aside class="crew">${Scn.lite?Scn.log():`<div class="roster">${orderOfRound().map(o=>`<button style="--pc:${pc[o.id]}" onclick="playerView(${o.id})" class="player ${p===o?'active':''} ${o.id===viewer?'mine':''}"><img class="face" src="${art('pawn'+o.id)}" alt="" draggable="false"><b>${nm(o)}</b><small>${o.lost?'시간미아':ename(o.e)}</small><span class="metrics"><i data-tip="토큰">${icon('coin',13)}${o.money}</i><i class="${o.dirt>=7?'bad':o.dirt>=4?'warn':''}" data-tip="시간오염">${icon('drop',13)}${o.dirt}</i><i data-tip="지역">${icon('pin',13)}${owned(o).length}</i><i data-tip="손패">${icon('cards',13)}${o.hand.length}</i></span></button>`).join('')}</div>${Scn.n?Scn.log():boardGoals()}`}</aside>
 <section class="map"><div class="where"><b>${ename(focus)}</b><small>${[e.king>=0?(P(e.king).name==='나'?'내가':josa(nm(P(e.king)),'이','가'))+' 지배':'',e.protected?'개변 보호':'',frozen(e)?Math.min(lastRound(),e.until)+'라운드까지 정체':focus===7&&G.legacy?'보급 토큰 '+G.legacy:''].filter(Boolean).join(' · ')}</small></div>
 <div class="hexgrid">${board(e,{ps:G.ps,me:p.id,legacy:G.legacy,click:1,can:j=>active&&p.e===focus&&actions.some(a=>a.type==='move'&&a.x===j)})}</div>${focus!==p.e&&!p.lost?`<button class="btn backTo" onclick="look(${p.e})">${auto?nm(p)+' 위치로':'내 위치로'}</button>`:''}</section>
 <aside class="console" id="actionPanel" style="--pc:${pc[p.id]}">
 <div class="turn"><b>${p.id===viewer&&!p.ai?'내 차례':nm(p)}</b>${LV(G.ap)}</div>${active&&spare?'<p class="freeOne"><span>첫 카드는 행동력이 들지 않습니다</span><em>첫 카드 0 AP</em></p>':''}
 <p class="hint">${focus!==p.e&&!p.lost?'다른 시대를 보고 있습니다.':tip}</p>
 <div class="stock"><span>${icon('coin',18)}<b>${p.money}</b><small>토큰</small></span><span class="${p.dirt>=7?'bad':p.dirt>=4?'warn':''}">${icon('drop',18)}<b>${p.dirt}</b><small>${note||'시간오염'}</small></span></div>
 <div class="dose" aria-hidden="true">${seq(12).map(i=>`<i class="${i<p.dirt?'on':''} ${i>=7?'z2':i>=4?'z1':''}"></i>`).join('')}</div>
 <div class="keys">${act_('bid','pin',mine_?'강화':'투자',b?b.min+'개부터':'')}${act_('move','step','이동','1칸')}${act_('money','coin','토큰','+3')}${act_('draw','cards','카드','+2')}${act_('clean','drop','정화','−2')}${act_('warp','warp','워프',firstLap()?'2바퀴부터':'')}</div>
 ${auto?`<div class="thinking">${onlinePaused()?'재접속 대기 중':nm(actor())+' 행동 중'}</div>`:forced?btn(phases[forced.kind],'decision()','primary big'):btn(p.lost?'휴식 마치기':'차례 종료','passTurn()',(idle||p.lost?'primary ':'')+'big endTurn',!Scn.ok({type:'end'}))}
 <button class="latest" onclick="historyView()">${esc(G.log[0][1].includes(" 차례 · ")&&G.log[1]?G.log[1][1]:G.log[0][1])}</button>
 </aside>
 <section class="rack"><span class="count" data-tip="손패는 8장까지 가질 수 있습니다">손패 ${v.hand.length} / 8</span>
 <div class="hold" style="--n:${v.hand.length}"><img class="palm" src="${art('hand'+v.id+'b')}" alt="" draggable="false"><div class="hand" id="hand">${v.hand.map((c,n,h)=>{const m=(h.length-1)/2;return `<button class="handcard slot ${active&&uPlays(c).length?'ready':''}" style="--o:${m?((n-m)/m).toFixed(3):0};z-index:${n+1}" data-card="${c}" onclick="handView(${c})" aria-label="${esc(D[c].name)} · ${D[c].type}">${playCard(key(c))}</button>`}).join('')}</div><img class="thumb" src="${art('hand'+v.id+'f')}" alt="" draggable="false"></div></section></div>`;
 if(v){$('hand').scrollLeft=previous;$('hand').scrollTop=previousTop}
 if(cardTip.card!=null){const el=document.querySelector(`.handcard[data-card="${cardTip.card}"]`);el&&v.hand.includes(cardTip.card)&&!modal?cardTip.show(el,cardTip.pin):cardTip.hide()}
 positionEras(oldEra===String(focus)?oldOffset:null);Motion.play();
 Scn.mark();
 FX.after(()=>{if(screen!=='play'||!G||G.done||G.briefing?.length)return;if(Scn.tick())return;const f=pending();if(f&&canAct()&&!actor().ai&&!modal)decision();schedule()})
}
const musicRow=()=>bgmNow()?`<button class="listRow" id="menuMusic" onclick="toggleMusic();menuView()"><b>배경음악</b><small>${bgmEnabled?'켜짐':'꺼짐'}</small></button>`:'';
function menuView(){
 if(net)return onlineInfo();
 const r=(t,f,c='')=>`<button class="listRow ${c}" onclick="${f}"><b>${t}</b></button>`;
 popup('일시 정지',`<div class="rows">${r(G.briefing?.length?'임무 확인으로':'계속하기','closeModal()','go')}${r('게임 가이드','guide()')}${r('카드 도감','library()')}${r('룰 영상','movie()')}${r('훈장','Honors.cabinet()')}<button class="listRow" onclick="FX.next();menuView()"><b>연출</b><small>${FX.LEVELS[FX.level]}</small></button>${musicRow()}${r('시작 화면으로','home()')}</div><div class="tools">${audioButton()}${circle('full','전체 화면','fullscreen()')}</div><p class="fine">${Scn.lite?'지금 나가면 이 장은 처음부터 다시 합니다.':storageOK?'진행 상황은 자동으로 저장됩니다.':'이 브라우저에는 저장할 수 없습니다.'}</p>`)
}
function historyView(){
 const recent=(G.events||[]).slice().reverse().slice(0,6);let r0=0;
 readPopup('진행 기록',`${recent.length?`<h3>최근 카드</h3>${recent.map(ev=>{const d=D[ev.card];return `<article class="missionDetail"><img src="${fig(d.key)}" alt=""><div><small>${nm(P(ev.by))}${ev.detail?' · '+esc(ev.detail):''}</small><b>${esc(d.name)}</b><p>${esc(d.desc)}</p>${outcomeText(ev)}</div></article>`}).join('')}`:''}${G.log.map(([r,t])=>`${r!==r0?(r0=r,`<h3>${r}라운드</h3>`):''}<p class="logrow">${esc(t)}</p>`).join('')}`)
}
function playerView(i){const p=P(i);readPopup(p.name+(p.ai?' · '+levelText(p):''),`<div id="profileLive" data-seat="${i}">${profileContent(i)}</div>`)}
function profileContent(i){
 const p=P(i),mine=i===viewer,s=mine?stats(p):null;
 return `<div class="profile"><img src="${art('pawn'+i)}" alt=""><dl><dt>위치</dt><dd>${p.lost?'시간미아':ename(p.e)+' · '+loc(p.e,p.x)}</dd><dt>토큰</dt><dd>${p.money}</dd><dt>시간오염</dt><dd class="${p.dirt>=7?'bad':p.dirt>=4?'warn':''}">${p.dirt}${p.dirt>=7?' · 워프·투자 금지':p.dirt>=4?' · 워프 금지':''}</dd><dt>손패</dt><dd>${p.hand.length}장</dd><dt>지역</dt><dd>${owned(p).length}곳${mine?` · 같은 색 ${s.best}곳`:''}</dd>${p.shield||p.next.length?`<dt>상태</dt><dd>${[p.shield?'시간 보호막':'',...p.next.map(k=>D[k].name+' (다음 차례)')].filter(Boolean).join(', ')}</dd>`:''}</dl></div>
 <h3>시대별 지역</h3><div class="rows">${timeline().filter(e=>list(p,e.id).length).map(e=>`<button class="listRow" onclick="closeModal();look(${e.id})"><b>${ename(e.id)}</b><small>${e.king===i?'지배 · ':''}${list(p,e.id).length}곳</small></button>`).join('')||'<p class="fine">아직 지역이 없습니다.</p>'}</div>${mine?`<h3>계열</h3>${expertRows(p,true)}`:''}`
}
function statusView(){readPopup('시간선 현황',`<div id="statusLive" data-live="status">${statusContent()}</div>`)}
function statusContent(){
 return `<table class="grid"><thead><tr><th></th>${G.ps.map(p=>`<th style="--pc:${pc[p.id]}">${nm(p)}</th>`).join('')}</tr></thead><tbody>${timeline().filter(e=>e.tiles.length).map(e=>`<tr><th><button class="link" onclick="closeModal();look(${e.id})">${ename(e.id)}</button></th>${G.ps.map(p=>`<td class="${e.king===p.id?'king':''}" style="--pc:${pc[p.id]}">${list(p,e.id).length||'·'}</td>`).join('')}</tr>`).join('')}<tr class="sum"><th>지역 합계</th>${G.ps.map(p=>`<td>${owned(p).length}</td>`).join('')}</tr></tbody></table><h3>시간 개변</h3>${firstRows()}`
}
function look(i){if(!E(i)?.tiles.length)return;mapPinned=!canAct();focus=i;render()}
function passTurn(){if(!canAct())return;if(G.ap&&uMoves().some(a=>a.type!=='end'))popup('차례 종료',`<p>행동력이 ${G.ap} 남아 있습니다. 쓰지 않은 행동력은 사라집니다.</p>${btn('차례 종료',"commit({type:'end'})",'primary big')}${btn('계속 행동하기','closeModal()','big')}`);else commit({type:'end'})}
function cell(x){
 if(G.scn?.tiles&&x<6&&!G.scn.tiles.includes(x))return;
 let e=E(focus),t=e.tiles[x],p=now(),same=p.e===focus&&!p.lost&&!pending()&&!p.ai&&canAct();
 let a=same?uMoves().find(o=>o.x===x):null;
 const st=!t?'중앙에는 투자할 수 없습니다.':[t.owner<0?'중립':nm(P(t.owner))+' 소유',t.block!=null?'공간 봉쇄':'',...t.guard.map(k=>D[k].name)].filter(Boolean).join(' · ');
 let html=`<div class="tileInfo" ${t?`style="--f:var(--c${t.id%5})${t.owner>=0?';--pc:'+pc[t.owner]:''}"`:''}><img src="${art(t?'reg'+placeId(t):midKey(e))}" alt=""><div>${t?`<small>${fields[t.id%5]} 계열</small>`:''}<p>${st}</p>${t&&t.owner>=0?`<b class="big">${t.v}</b><small>영향력</small>`:''}</div></div>`;
 if(a){options=[a];html+=btn(a.type==='move'?'이동 <small>1 AP</small>':t.owner===p.id?'강화':'투자','selectAction(0)','primary big')}
 else if(canAct()&&focus!==p.e&&now()===actor()&&!now().ai&&!pending()){let w=uMoves().filter(a=>a.type==='warp'&&a.to===focus);html+=w.length?optionList(w):`<p class="fine">${firstLap()?'첫 바퀴에는 워프할 수 없습니다.':'지금은 이 시대로 워프할 수 없습니다. 카드, 토큰, 시간오염을 확인하세요.'}</p>`}
 else html+=`<p class="fine">${G.ap?(p.x===x&&p.e===focus?(p.id===viewer?'내가 서 있는 칸입니다.':nm(p)+'의 말이 있습니다.'):'바로 옆 칸으로만 이동할 수 있습니다.'):'행동력이 없습니다.'}</p>`;
 ;(canAct()?popup:readPopup)(t?place(t):ename(focus),html);dockTile=x;markTile(x)
}
const markTile=x=>document.querySelectorAll('.hexgrid .hx').forEach(h=>h.classList.toggle('sel',x!=null&&h.dataset.k.endsWith(':'+x)));
function basic(type){
 if(!canAct()||pending())return;
 let a=uMoves().filter(z=>z.type===type);
 if(['money','draw','clean'].includes(type))commit(a[0]);
 else if(type==='bid'){options=a;selectAction(0)}
 else popup(type==='move'?'어디로 이동할까요':'어느 시대로 갈까요',optionList(a)+(type==='warp'?'<p class="fine">1 AP를 쓰고 시간오염이 1 오릅니다.</p>':''))
}
function reason(c){
 let p=now(),k=key(c);
 if(k===47)return '상대가 내 지역을 빼앗으려 할 때 사용합니다. 동률까지 필요한 토큰이 5개를 넘거나 보유량이 부족하면 카드를 쓰지 않습니다. 시간오염이 7 이상이거나 역사의 정체가 적용 중이면 증원할 수 없습니다.';
 if(k===18&&!p.dirt)return '옮길 시간오염이 없습니다. 내 시간오염이 1 이상이어야 합니다.';
 if(k===11&&!exileOptions(p).length)return '현재 시대보다 뒤에 공개된 시대가 없습니다.';
 if(k>=45&&k<=55)return '즉시 방어 카드입니다. 이 카드로 방어할 수 있을 때 선택 창이 열립니다.';
 if(!canAct()||p.ai||pending())return '내 차례에 사용할 수 있습니다.';
 if((k>=68||k>=28&&k<=31)&&firstLap())return '1라운드 첫 바퀴에는 워프할 수 없습니다. 두 번째 바퀴부터 가능합니다.';
 if(!G.ap&&!costFree(c)&&!freeCard(c))return '남은 AP가 없습니다.';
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
  readPopup(D[c].type,card(c,true)+'<p class="fine" id="readCardState"></p>');
  readCardId=c;updateReading();return
 }
 popup(D[c].type,card(c,true)+(a.length?optionList(a):'<p class="fine">'+reason(c)+'</p>'))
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
  const note=!enabled?(d.key===124&&G.round===1?'첫 라운드에는 복원 불가':'선택 가능한 대상 없음'):selected?'선택함':'&nbsp;';
  return `<button type="button" class="changeTile" data-change="${d.key}" aria-pressed="${selected}" aria-label="${esc(d.name)} · ${note}" onclick="chooseChange(${d.key})" ${enabled?'':'disabled'}>
   <span class="changeTitle">${esc(d.name)}</span><img src="${fig(d.key)}" alt="${esc(d.name)}">
   <span class="changeRule">${esc(d.desc)}</span><span class="changeState">${note}</span></button>`
 }).join('')}</div>`
}
function updatePick(level,value){
 picker.vals=picker.vals.slice(0,level);picker.vals[level]=value;
 $('picker').innerHTML=pickerText();
 const changing=pending()?.kind==='change';
 const next=$('picker').querySelector('button.primary:enabled');
 next?.focus({preventScroll:true});
 if(changing&&next)next.scrollIntoView?.({block:'nearest'})
}
function pickerText(){
 let records=options.map((a,i)=>({a,i})),out='',level=0;
 const stage=pending()?.kind;
 function menu(title,entries,hint='선택하세요',optional=false){
  const n=level++,value=picker.vals[n]??(!optional&&entries.length===1?String(entries[0][0]):'');
  if(entries.length===1&&!optional)return value;
  const all=optional?[['','추가하지 않음'],...entries]:entries;
  out+=`<h3>${title}</h3><div class="rows pick" role="radiogroup" aria-label="${title}">${all.map(([v,text])=>`<button type="button" class="listRow" role="radio" aria-checked="${String(v)===value}" onclick="updatePick(${n},'${v}')"><b>${esc(text)}</b></button>`).join('')}</div>`;
  return value
 }
 const submit=i=>{
  const a=options[i],d=D[a?.card];
  let title=a?.pass?a.label:wantsAmount(a)?'수량 선택':stage==='discard'?'선택한 카드 버리기':stage==='seed'?'두 지역 점령':stage==='search'||stage==='pick'?'선택한 카드 가져오기':stage==='change'?'개변 확정':a?.type==='warp'?'워프 확정':a?.type==='move'?'이동 확정':'효과 사용';
  if(a&&picker.detail&&d&&stage!=='change')out+=`<div class="choicePreview"><img alt="" src="${fig(d.key)}"><div><b>${d.name}</b><p>${d.desc}</p><small>${d.price}</small></div></div>`;
  if(a&&stage==='bid'&&d){
   const t=pending(),{base,need}=defenseInfo(t,actor());
   const info=!a.max&&d.key!==48&&d.key!==55?'카드를 버려 방어 후 영향력 '+(base+RULE.guard)+'이 됩니다.':d.key===47?'토큰 '+need+'개부터 방어할 수 있습니다.':d.key===48?'방어 후 영향력 '+(base+5)+' · 토큰 소모 없음':'지역을 넘기고 토큰 '+Math.floor(base/2)+'개를 돌려받습니다.';
   out+='<div class="choiceSummary">'+info+'</div>'
  }
  if(a&&!a.pass&&stage==='change')out+=`<div class="choiceSummary">${d.name} · ${esc(a.label)}</div>`;
  if(a?.type==='warp')out+=`<div class="choiceSummary">${esc(a.label)} · 1 AP</div>`;
  return out+btn(i==null?'먼저 고르세요':title,i==null?'':'selectAction('+i+')','primary big',i==null)
 };
 if(stage==='change'){
  out+=changeTiles(records);
  if(records[0]?.a.pass)return submit(records[0].i);
  const selected=picker.vals[0];level=1;
  if(!selected)return out+btn('카드를 고르세요','','primary big',true);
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
 return a?.max!=null&&(a.max>1||a.type==='bid'||pending()?.kind==='bid'&&key(a.card)===47&&a.max>0)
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
  <div class="number">${btn('−','adjust(-1)')}<input id="amount" data-index="${i}" type="text" inputmode="numeric" autocomplete="off" value="${a.n}" min="${a.min}" max="${a.max}" oninput="previewAmount(${i})">${btn('+','adjust(1)')}${btn('최대','adjust(Infinity)')}</div>
  <div class="notice reinforcePreview" id="reinforcePreview" aria-live="polite">${reinforcementText(a,a.n)}</div>
  ${btn('증원 확정','confirmN('+i+')','primary big')}${btn('다른 대응 선택','decision()','big')}`);
  return
 }
 popup(a.type==='bid'?'영향력 투자':D[a.card].name,`<p>${esc(a.label)}<br>선택 범위 ${a.min}~${a.max}개</p><div class="number">${btn('−','adjust(-1)')}<input id="amount" aria-label="토큰 수" type="text" inputmode="numeric" autocomplete="off" value="${a.n}" min="${a.min}" max="${a.max}">${btn('+','adjust(1)')}${btn('최대','adjust(Infinity)')}</div>
 <div class="notice">${a.type==='bid'?'현재 영향력 '+t.v+' · 보유 토큰 '+now().money+'개'+(a.mult===2?' · 투자량의 2배 적용':'')+'<br>상대가 방어에 성공해도 투자한 토큰은 돌려받지 못합니다.':D[a.card].desc}</div>${btn('확정','confirmN('+i+')','primary big')}`)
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
 fxQueue=[];fxActive=null;$('effectStage').innerHTML='';hideRound();
 let a=rank(),best=a[0],wins=a.filter(s=>s.total===best.total&&s.d===best.d&&s.r===best.r);
 const line=(t,v,on=true)=>`<tr class="${on?'':'off'}"><th>${t}</th>${v}</tr>`,row=(t,f)=>line(t,a.map(s=>{const n=f(s);return `<td>${n||'·'}</td>`}).join(''));
 root.innerHTML=`<section class="endgame"><header><small>${lastRound()}라운드 종료</small><h1>${G.scn&&Scn.headline()?Scn.headline():wins.length>1?'공동 승리':wins[0].p.name==='나'?'승리했습니다':nm(wins[0].p)+' 승리'}</h1></header>
 <div class="podium">${a.map((s,i)=>`<figure style="--pc:${pc[s.p.id]};--h:${best.total?Math.max(.12,s.total/best.total):.2}" class="${wins.includes(s)?'win':''}"><img src="${art('pawn'+s.p.id)}" alt=""><figcaption><b>${s.total}</b><span>${nm(s.p)}</span></figcaption></figure>`).join('')}</div>
 <div class="ledger"><table class="grid"><thead><tr><th></th>${a.map(s=>`<th style="--pc:${pc[s.p.id]}">${nm(s.p)}</th>`).join('')}</tr></thead><tbody>${row('지역',s=>s.r)}${row('지배한 시대',s=>s.d*DOMAIN)}${row('개인 미션',s=>s.p.goal!=null&&s.goal?RULE.goal:0)}${commonCards().map(c=>row(D[c].name,s=>s.achieved.includes(c)?RULE.common:0)).join('')}${firstLabels.map((t,i)=>row(t,s=>s.badges[i]?bonusValues[i]:0)).join('')}${row('계열',s=>s.expert.length*RULE.field)}</tbody></table>
 <p class="fine">${a.filter(s=>s.p.goal!=null).map(s=>`${nm(s.p)}의 개인 미션: ${D[s.p.goal].name}`).join(' · ')}</p></div>
 <div class="spoils">${goldRecap()}${Honors.recap()}</div><footer>${G.scn?Scn.endButtons():btn('진행 기록','historyView()')+btn('시작 화면으로','home()','primary')}</footer></section>`
}




const lessons=[["승리 조건", "시간을 바꾸는 여행자", "시간 여행의 출발점은 바로 22세기예요.", "여덟 라운드 동안 여러 시대를 오가며 가장 높은 점수를 얻어 보세요."], ["시작 준비", "인원별 기본 시대 수와 시작 준비", "두 명은 네 시대, 세 명은 여섯 시대, 네 명은 여덟 시대를 사용해요.", "먼저 카드 다섯 장과 개인 미션 한 장을 받고, 22세기 중앙에 말을 놓으세요."], ["라운드", "한 라운드에 내 차례가 두 번 돌아옵니다", "라운드가 시작되면 화면에 순서가 나와요. 이 순서로 두 바퀴를 돕니다.", "미공개 시대가 남아 있다면 하나를 공개해요. 차례마다 행동력은 세 개씩입니다."], ["이동", "첫 번째 행동  ·  지역으로 이동", "이제 중앙에서 출발해 볼까요?", "말이 있는 칸과 이웃한 지역을 누르세요. 한 칸 움직일 때마다 행동력 하나를 씁니다."], ["투자", "두 번째 행동  ·  요새 점령", "요새에 도착했네요. 지역 투자를 누르고 토큰 두 개를 넣어 보세요.", "이제 이 요새는 내 땅이에요. 남은 행동력 하나로 뭘 해 볼까요?"], ["탈취와 방어", "상대보다 많이 투자해야 지역을 빼앗습니다", "상대가 토큰 세 개로 공격해 왔어요. 이때 긴급 증원 카드를 내고, 토큰 하나를 더 내세요.", "이제 양쪽 모두 세 개죠? 동점이면 원래 주인이 요새를 지킵니다."], ["자원 보충", "행동으로 자원을 보충하세요", "행동력 하나로 토큰 세 개를 받거나 카드 두 장을 뽑을 수 있어요.", "마지막 라운드를 빼고, 매 라운드가 끝날 때도 카드 두 장씩을 받습니다."], ["워프", "이웃 시대로 갈 때는 타임워프 한 장", "바로 옆에 공개된 시대로 갈 때는 타임워프 한 장이면 충분해요.", "멀리 가려면 자유 좌표 카드도 필요해요. 워프하면 시간오염이 한 단계 올라요."], ["이동 비용", "과거로 세 칸, 토큰 세 개", "과거로 세 칸을 가려면 토큰 세 개가 필요해요. 미래로 갈 때는 무료예요.", "아직 공개되지 않은 시대도 한 칸으로 세지만, 파괴된 시대는 건너뛰세요."], ["시대 지배", "세 곳을 차지하면 지배 · 오염 +3은 최초 지배만", "한 시대에서 지역 세 곳을 차지하면 그 시대를 지배하고, 시간오염이 세 단계 올라요.", "나중에 상대가 나머지 세 곳을 차지해도, 먼저 얻은 지배권은 유지됩니다."], ["시간오염", "시간오염을 낮추고 다시 행동하세요", "시간오염이 4 이상이면 워프할 수 없고, 7 이상이면 투자도 막혀요.", "이럴 땐 정화를 눌러 보세요. 행동력 하나로 오염을 두 단계 낮출 수 있습니다."], ["카드 활용", "카드를 고르고 대상을 확인하세요", "카드를 누르고 목록을 펼쳐, 효과를 적용할 대상을 고르세요.", "즉시 방어는 공격받을 때 쓰고, 사전 방어는 자기 차례에 미리 설치하세요."], ["미래 개변", "최초 지배자가 미래를 바꿉니다", "22세기 이외의 시대를 처음 지배하면, 개변 카드 두 장 중 하나를 고를 수 있어요.", "쓸 카드의 그림을 누르세요. 대상을 확인하고 개변을 확정하면 됩니다."], ["분열", "하나의 미래가 갈라질 때", "분열 카드를 쓰면 무작위로 뽑은 새 시대 두 개가 바로 열려요.", "네 명이 여덟 시대로 시작했다면, 시대가 모두 열 개로 늘어납니다."], ["시간미아", "사라진 시대에서 돌아오는 법", "내 말이 있던 시대가 사라졌다면, 다음 차례는 한 번 쉬어 가세요.", "그다음엔 가장 가까운 과거의 공개 시대로 복귀해요. 갈 곳이 없다면 22세기로 가세요."], ["계열 업적", "게임이 끝날 때 보유한 지역을 세세요", "게임이 끝날 때 같은 계열의 지역을 세 종류 이상 보유하면 2점을 받아요.", "도중에 세 종류를 모아도, 마지막에 두 종류만 남으면 점수를 받을 수 없어요."], ["최종 점수", "보유 지역, 지배 시대와 미션 점수", "이제 점수를 세어 볼까요? 지역 한 곳에 1점, 지배한 시대 하나에 4점을 받아요.", "개인 미션을 달성하면 5점, 공통 미션을 달성하면 3점을 더 받습니다."], ["업적과 승리", "개변 순서와 동점 판정", "첫 번째 개변은 2점, 두 번째는 2점이에요.", "동점이면 지배한 시대 수를 먼저 보고, 그래도 같으면 보유한 지역 수를 비교하세요."]];
function multiMenu(){onlineDialog('create')}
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
 stage.innerHTML=`<div class="effect ${cls}" onclick="dismissEffect(${ev.id})" style="--delay:0ms;--hold:${duration}ms" onanimationend="if(event.target===this&&!event.pseudoElement)dismissEffect(${ev.id})"><div class="effectRibbon"><img src="${fig(d.key)}" alt=""><div><small>${esc(d.type)} · ${name}${who}</small><b>${esc(d.name)}</b><p class="effectDesc">${esc(d.desc)}</p>${outcomeText(ev)}</div></div></div>`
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

const cueTimes=[0.0, 9.6667, 23.8, 36.0, 46.2667, 57.5333, 71.1333, 82.9333, 94.8667, 106.8, 120.3333, 132.6, 144.5333, 157.3333, 168.1333, 181.0, 193.3333, 207.1333, 218.9333],cueMids=[3.7888, 15.9854, 29.331, 38.6936, 51.969, 65.2798, 76.4024, 88.3432, 100.7224, 113.6168, 126.1041, 137.7169, 151.4019, 162.2003, 173.4059, 187.0282, 200.2146, 212.0];
const theme=$('themeTrack');
let narration=null,bgmEnabled=true;
try{bgmEnabled=localStorage.getItem('tp-title-music')!=='off'}catch{}
// 시나리오 장마다 트는 곡. 6·7장, 8~11장, 13~16장, 17·18장은 같은 곡을 쓴다.
// 새 곡은 bgm번호.mp3로 넣고 BGM_READY에 번호를 더하면 된다.
const BGM_OF=[0,1,2,3,4,5,6,6,7,7,7,7,8,9,9,9,9,10,10,...Array(6).fill(14),...Array(6).fill(15),...Array(5).fill(16),...Array(5).fill(17),...Array(5).fill(18),...Array(5).fill(19),...Array(5).fill(20)],BGM_READY=Array.from({length:21},(_,i)=>i+1);
// AI 대전과 온라인 대전에서 차례로 도는 곡. 판마다 다른 곡으로 시작한다
const BGM_LIST=[11,12,13];let listAt=Math.floor(Math.random()*BGM_LIST.length),listGame=false;
const bgmNow=()=>{const n=Scn.track,t=n&&Scn.tune?Scn.tune:n?BGM_OF[n]:screen==='play'?BGM_LIST[listAt]:0;return BGM_READY.includes(t)?t:0};
let bgmOn=0,bgmFade=null,bgmNext=-1,titleAt=0;
theme.volume=.32;
function musicButton(){
 const on=bgmEnabled&&!theme.paused;
 return `<button id="bgButton" class="circle musicSwitch ${on?'musicOn':''}" aria-label="${on?'배경음악 끄기':'배경음악 재생'}" data-tip="${on?'배경음악 끄기':'배경음악 재생'}" aria-pressed="${on}" onclick="toggleMusic()">${icon('music')}</button>`
}
function reflectMusic(){
 const el=$('bgButton');if(!el)return;
 const on=bgmEnabled&&!theme.paused,label=on?'배경음악 끄기':'배경음악 재생';
 el.classList.toggle('musicOn',on);
 el.setAttribute('aria-pressed',String(on));el.setAttribute('aria-label',label);el.dataset.tip=label
}
// 소리 크기를 천천히 바꾼다. iPhone은 크기를 바꿀 수 없어 바로 넘어간다
function fadeMusic(to,ms,then){
 clearInterval(bgmFade);bgmFade=null;bgmNext=-1;if(!then&&Math.abs(theme.volume-to)<.005){theme.volume=to;return}const from=theme.volume,t0=performance.now();
 bgmFade=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);theme.volume=from+(to-from)*k;if(k>=1){clearInterval(bgmFade);bgmFade=null;then?.()}},40)
}
const bgmLevel=()=>!bgmOn?.32:['play','walk'].includes(screen)&&!document.getElementById('talk')&&!document.getElementById('film')?.3:.42;
function syncMusic(){
 if(!Scn.track&&screen!=='play'&&listGame){listGame=false;listAt=(listAt+1)%BGM_LIST.length}else if(screen==='play'&&!Scn.track)listGame=true;
 const want=bgmNow(),play=bgmEnabled&&(want||['home','shop','pages','minis','scene'].includes(screen))&&!narration&&!document.hidden&&(want||!net);
 if(!play){clearInterval(bgmFade);bgmFade=null;bgmNext=-1;theme.pause();reflectMusic();return}
 const start=()=>{if(theme.paused)theme.play().then(reflectMusic).catch(reflectMusic);fadeMusic(bgmLevel(),700)};
 if(want===bgmOn){start();return}
 if(bgmNext===want&&!theme.paused)return; // 이미 이 곡으로 바꾸는 중
 const change=()=>{if(!bgmOn)titleAt=theme.currentTime;bgmOn=want;theme.loop=!BGM_LIST.includes(want);theme.src=want?`bgm${want}.mp3?v=1`:'title.mp3';theme.volume=0;if(!want&&titleAt)theme.currentTime=titleAt;start()};
 if(theme.paused)change();else{fadeMusic(0,450,()=>{bgmNext=-1;if(bgmNow()===want&&bgmEnabled&&!theme.paused)change();else syncMusic()});bgmNext=want}
}
function toggleMusic(){
 bgmEnabled=theme.paused||!bgmEnabled;
 try{localStorage.setItem('tp-title-music',bgmEnabled?'on':'off')}catch{}
 syncMusic()
}
theme.addEventListener('ended',()=>{if(BGM_LIST.includes(bgmOn)){listAt=(listAt+1)%BGM_LIST.length;syncMusic()}});
theme.addEventListener('playing',reflectMusic);
theme.addEventListener('pause',reflectMusic);
document.addEventListener('visibilitychange',syncMusic);
window.addEventListener('pagehide',()=>theme.pause());
window.addEventListener('pageshow',syncMusic);
function unlockTitleMusic(e){
 if((screen==='home'||bgmNow())&&bgmEnabled&&theme.paused&&!narration&&!e.target.closest?.('#bgButton,#menuMusic,button[onclick="movie()"],button[onclick="begin()"]'))syncMusic()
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
 readPopup('룰 영상',`<div class="tutorial"><video id="lesson" width="1920" height="1080" playsinline disablepictureinpicture preload="auto" onclick="Player.toggle()" poster="${$('portalBackdrop').src}" src="rules.mp4?v=370" aria-label="한국어 해설과 자막으로 배우는 게임 규칙"></video>
 ${Player.html()}<div class="split lessonmeta"><b id="nowlesson">승리 조건</b><button id="voiceToggle" type="button" class="btn" aria-pressed="true" onclick="toggleVoice()">해설 끄기</button></div>
 <div class="readAlong" id="readAlong"></div>
 <span id="voiceState" hidden></span>
 <div class="chapterlist">${lessons.map(([title],i)=>`<button onclick="seekLesson(${i})"><small>${Math.floor(cueTimes[i]/60)}:${String(Math.floor(cueTimes[i])%60).padStart(2,'0')}</small>${title}</button>`).join('')}</div>
 ${fold('자막 전체 보기',lessons.map(([a,b,c,d])=>`<h3>${b}</h3><p>${c} ${d}</p>`).join(''))}</div>`,true);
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
 v.ontimeupdate();Player.wire(v);
 v.onerror=()=>{if(narration===v)$('nowlesson').textContent='영상을 열 수 없습니다. 파일을 확인해 주세요.'};
 v.play().catch(()=>{if(narration===v)$('voiceState').textContent='재생 버튼을 누르면 해설이 시작됩니다.'})
}
// 영상 조작부. 브라우저가 그려 주는 조작부 대신 쓴다
const Player={
 html:()=>`<div class="vplay"><button type="button" class="circle" id="plPlay" aria-label="재생" onclick="Player.toggle()"></button><div class="plBar" id="plBar" role="slider" tabindex="0" aria-label="영상 위치" aria-valuemin="0"><i></i></div><span id="plTime">0:00</span></div>`,
 time:t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`,
 toggle(){const v=$('lesson');if(v)v.paused?v.play().catch(()=>{}):v.pause()},
 wire(v){
  const bar=$('plBar'),b=$('plPlay'),show=()=>{if(!bar.isConnected)return;const d=v.duration||0;bar.firstChild.style.width=(d?v.currentTime/d*100:0)+'%';bar.setAttribute('aria-valuemax',Math.round(d));bar.setAttribute('aria-valuenow',Math.round(v.currentTime));bar.setAttribute('aria-valuetext',this.time(v.currentTime));$('plTime').textContent=this.time(v.currentTime)+' / '+this.time(d)},state=()=>{if(!b.isConnected)return;b.innerHTML=icon(v.paused?'play':'pause');b.setAttribute('aria-label',v.paused?'재생':'멈추기')};
  for(const e of['timeupdate','durationchange','seeked'])v.addEventListener(e,show);for(const e of['play','pause','ended'])v.addEventListener(e,state);
  const at=e=>{const r=bar.getBoundingClientRect();if(v.duration)v.currentTime=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*v.duration};
  bar.onpointerdown=e=>{bar.setPointerCapture(e.pointerId);at(e);bar.onpointermove=at};bar.onpointerup=bar.onpointercancel=()=>{bar.onpointermove=null};
  bar.onkeydown=e=>{const d={ArrowLeft:-5,ArrowRight:5}[e.key];if(d){e.preventDefault();v.currentTime=Math.max(0,Math.min(v.duration||0,v.currentTime+d))}else if(e.key===' '||e.key==='Enter'){e.preventDefault();this.toggle()}};
  show();state()
 }
};
function getBook(){const a=document.createElement('a');a.href='book.pdf?v=360';a.download='TIME_PARADOX.pdf';a.click()}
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
  if(fresh){if(this.card!==c)SFX.play('peek');t.innerHTML=`<div><small>${esc(d.type)} · ${esc(d.price)}</small><b>${esc(d.name)}</b><p>${esc(d.desc)}</p><em class="${n?'ok':''}">${n?'지금 쓸 수 있습니다':esc(reason(c))}</em>${pin?`<div class="tipBtns">${n?btn('사용하기','cardTip.use()','primary'):''}${btn('닫기','cardTip.hide()')}</div>`:''}</div>`}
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
 const cells=[...b.querySelectorAll('.hx')].map(e=>({j:+e.dataset.k.split(':')[1],can:e.classList.contains('can'),img:e.querySelector('.tile'),z:+e.style.getPropertyValue('--z')}));
 // 1) 판의 윗면: 여섯 모서리 안인지, 중심에서 얼마나 떨어졌는지
 let face=null,near=null;
 for(const c of cells){const[a,d]=HEXAT[c.j],dx=Math.abs(px-(a+100)),dy=Math.abs(py-(d+165))/.6025;c.q=Math.max(dx/92+0*dy,(dx*.5+dy*.866)/79.7,dy/79.7*.9999);const s=Math.max(dy/79.7,(dx*.866+dy*.5)/79.7);c.s=s;if(s<=1&&(!face||s<face.s))face=c;if(!near||s<near.s)near=c}
 // 2) 눈에 보이는 것: 앞쪽 타일부터 그림이 있는 자리인지
 let seen=null;
 for(const c of cells.slice().sort((a,b)=>b.z-a.z)){const[a,d]=HEXAT[c.j],u=(px-a)/200,v=(py-d)/250;if(u<0||u>=1||v<0||v>=1)continue;const m=maskOf(c.img);if(m&&m[(v*62|0)*50+(u*50|0)]){seen=c;break}}
 // 건물이 비치므로 바닥 색이 보이는 칸이 먼저다
 return(face||seen||(near&&near.s<1+.45*tol?near:null))?.j??-1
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
// 웹 페이지처럼 보이는 동작을 막는다: 그림 끌기, 오른쪽 메뉴, 길게 눌러 저장. 글을 쓰는 칸은 그대로 둔다
document.addEventListener('contextmenu',e=>{if(!e.target.closest?.('input,textarea'))e.preventDefault()});
document.addEventListener('dragstart',e=>e.preventDefault());
// 마우스를 올리면 나오는 이름표
const nameTag=()=>{let t=$('nameTag');if(!t){t=document.createElement('div');t.id='nameTag';t.setAttribute('aria-hidden','true');document.body.append(t)}return t};
document.addEventListener('pointerover',e=>{const o=e.pointerType==='mouse'&&e.target.closest?.('[data-tip]');if(!o){$('nameTag')?.classList.remove('on');return}const t=nameTag(),r=o.getBoundingClientRect();t.textContent=o.dataset.tip;t.classList.add('on');const w=t.offsetWidth,h=t.offsetHeight,y=r.bottom+8+h>innerHeight?r.top-h-8:r.bottom+8;t.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';t.style.top=y+'px'});
document.addEventListener('pointerdown',()=>$('nameTag')?.classList.remove('on'),true);
document.addEventListener('focusin',e=>{const el=e.target.closest?.('.handcard[data-card]');if(el&&el.matches(':focus-visible')&&!touch.kind)cardTip.show(el)});
addEventListener('scroll',()=>{if(!cardTip.pin||touch.kind)cardTip.hide()},{passive:true});
home();
Intro.done.then(()=>Account.start());
