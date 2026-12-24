"use strict";
// 계정. 아이디와 비밀번호 확인은 Firebase Authentication이, 저장은 Realtime Database가 맡는다.
// 비밀번호는 로그인할 때 보내기만 하고 이 브라우저에 남기지 않는다.
const Account=(()=>{
 const KEY='TimeParadoxKR-account',STASH='TimeParadoxKR-guest',SKIP='TimeParadoxKR-noaccount';
 const cfg=typeof firebaseConfig==='object'&&firebaseConfig||{},ready=!!(cfg.apiKey&&cfg.databaseURL);
 const authURL=cfg.authURL||'https://identitytoolkit.googleapis.com/v1',tokenURL=cfg.tokenURL||'https://securetoken.googleapis.com/v1',dbURL=String(cfg.databaseURL||'').replace(/\/+$/,'');
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
 let me=read(KEY),token='',until=0,busy=null,again=false,wait,last=0,state='';
 if(!me?.uid||!me.id)me=null;
 const empty=()=>({gold:0,owned:[],char:0,wear:{},medals:[],won:{}});
 const snap=()=>({...Wallet.dump(),won:{...Honors.won}});
 const put=s=>{Wallet.load(s);Honors.load(s.won)};
 const blank=s=>!s.gold&&!s.owned.length&&!s.medals.length&&!Object.keys(s.won).length;
 // ── 합치기 ── 마지막으로 맞춘 상태(base)에서 이 기기와 서버가 각각 바꾼 것을 더한다.
 function merge(base,mine,far){
  const add=(a,b)=>[...new Set([...a,...b])].sort((x,y)=>x>y?1:-1),both=(k)=>mine[k].filter(v=>far[k].includes(v)&&!base[k].includes(v));
  let gold=far.gold+mine.gold-base.gold;
  for(const k of both('owned'))gold+=priceOf(k);      // 두 기기에서 같은 옷을 샀으면 한 벌 값은 돌려준다
  for(const i of both('medals'))gold-=MEDALGOLD[i-1]; // 같은 훈장의 골드는 한 번만
  const wear={};for(const c in CHARS){const b=JSON.stringify(base.wear[c]),v=JSON.stringify(mine.wear[c])!==b?mine.wear[c]:far.wear[c];if(v)wear[c]=v}
  const won={...far.won};for(const i in mine.won)if(!won[i]||mine.won[i].at<won[i].at)won[i]=mine.won[i];
  return{gold:Math.max(0,gold),owned:add(mine.owned,far.owned),char:mine.char!==base.char?mine.char:far.char,wear,medals:add(mine.medals,far.medals),won}
 }
 const line=s=>JSON.stringify([s.gold,[...s.owned].sort(),s.char,Object.keys(CHARS).map(c=>s.wear[c]||0),[...s.medals].sort((a,b)=>a-b),Object.keys(s.won).sort().map(i=>[i,s.won[i].at])]);
 // ── 서버 ──
 class Stop extends Error{}
 async function ask(url,o={}){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{const r=await fetch(url,{cache:'no-store',signal:c.signal,...o});return{ok:r.ok,status:r.status,body:await r.json().catch(()=>null)}}
  catch{throw Error('인터넷에 연결되지 않았거나 계정 서버가 응답하지 않습니다.')}finally{clearTimeout(t)}
 }
 const mail=id=>id.toLowerCase()+'@timeparadox.example.com';
 async function enter(kind,id,password){
  const r=await ask(`${authURL}/accounts:${kind}?key=${encodeURIComponent(cfg.apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:mail(id),password,returnSecureToken:true})});
  if(!r.ok){
   const m=String(r.body?.error?.message||'');
   throw Error(/EMAIL_EXISTS/.test(m)?'이미 있는 아이디입니다. 다른 아이디를 쓰거나 로그인하세요.':/INVALID_LOGIN|EMAIL_NOT_FOUND|INVALID_PASSWORD/.test(m)?'아이디나 비밀번호가 맞지 않습니다.':/TOO_MANY/.test(m)?'시도가 너무 많습니다. 잠시 뒤에 다시 해 주세요.':/WEAK_PASSWORD|PASSWORD_DOES_NOT/.test(m)?'비밀번호를 더 길게 정해 주세요.':/USER_DISABLED/.test(m)?'사용이 중지된 아이디입니다.':/OPERATION_NOT_ALLOWED|CONFIGURATION_NOT_FOUND|API.?KEY/i.test(m)?'계정 서버 설정이 끝나지 않았습니다. 게임을 만든 사람에게 알려 주세요.':'계정 서버에서 오류가 났습니다. 잠시 뒤에 다시 해 주세요.')
  }
  token=r.body.idToken;until=Date.now()+(+r.body.expiresIn-120)*1000;return{uid:r.body.localId,rt:r.body.refreshToken}
 }
 async function fresh_(){
  if(token&&Date.now()<until)return token;
  if(!me?.rt)throw new Stop('다시 로그인해 주세요.');
  const r=await ask(`${tokenURL}/token?key=${encodeURIComponent(cfg.apiKey)}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(me.rt)});
  if(!r.ok){if(r.status===400||r.status===403){me.rt='';write(KEY,me);throw new Stop('로그인이 만료되었습니다. 다시 로그인해 주세요.')}throw Error('계정 서버가 응답하지 않습니다.')}
  token=r.body.id_token;until=Date.now()+(+r.body.expires_in-120)*1000;if(r.body.refresh_token){me.rt=r.body.refresh_token;write(KEY,me)}
  return token
 }
 // 다른 기기가 먼저 저장했으면 rev가 맞지 않아 서버가 거절한다. 그때는 다시 읽고 합친다.
 async function pass(){
  const who=me;
  for(let n=0;n<4;n++){
   const url=`${dbURL}/players/${who.uid}.json?auth=${await fresh_()}`,g=await ask(url);
   if(!g.ok){if(g.status===401&&!n){until=0;continue}throw Error(g.status===401?'계정 서버의 규칙 설정을 확인해야 합니다.':'계정 서버가 응답하지 않습니다.')}
   let far=empty();if(g.body?.data)far=Wallet.clean(JSON.parse(g.body.data));
   if(me!==who)return;
   const mine=snap(),all=merge(who.base||empty(),mine,far);
   if(!g.body||line(all)!==line(far)){
    const w=await ask(url,{method:'PUT',body:JSON.stringify({rev:(g.body?.rev||0)+1,data:JSON.stringify(all)})});
    if(!w.ok){if(w.status===401||w.status===400)continue;throw Error('계정 서버에 저장하지 못했습니다.')}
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
  if(!ready)return popup('아이디로 저장',`<p>계정 서버가 아직 연결되지 않아 지금은 골드와 의상이 이 브라우저에만 저장됩니다. README의 ‘계정 서버 연결하기’대로 config.js를 채우면 이 창에서 로그인할 수 있습니다.</p>${btn('게임으로','Account.skip()','primary full')}`);
  if(me?.rt){popup('내 계정',`<div class="acct"><b class="acctId">${esc(me.id)}</b><p>골드, 의상, 훈장이 이 아이디에 저장됩니다. 다른 기기나 브라우저에서도 같은 아이디로 로그인하면 이어집니다.</p><p id="acctState" role="status"></p></div><div class="duo">${btn('로그아웃','Account.leave()')}${btn('지금 저장','Account.sync()','primary')}</div>`);return status()}
  const up=t==='up',mine=!me&&!blank(snap());
  popup(up?'새 계정 만들기':'로그인',`<div class="tabs">${tab('로그인',"Account.dialog('in')",!up)}${tab('새 계정',"Account.dialog('up')",up)}</div>
  <form class="acct" onsubmit="event.preventDefault();Account.submit()">
  <label for="acctName">아이디</label><input id="acctName" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16" value="${esc(me?.id||'')}">
  <label for="acctPw">비밀번호</label><input id="acctPw" type="password" autocomplete="${up?'new-password':'current-password'}" maxlength="64">
  ${up?`<label for="acctPw2">비밀번호 확인</label><input id="acctPw2" type="password" autocomplete="new-password" maxlength="64"><p>아이디는 영문 소문자와 숫자 4~16자, 비밀번호는 8자 이상입니다. 비밀번호를 잊으면 찾을 수 없으니 적어 두세요.</p>`:''}
  ${mine?`<label class="acctKeep"><input id="acctKeep" type="checkbox" checked>이 브라우저에 있는 골드 ${Wallet.gold}개와 의상, 훈장을 이 아이디로 옮기기</label>`:''}
  <p id="acctSay" class="acctSay" role="alert" hidden></p>
  <button class="btn primary full" id="acctGo">${up?'계정 만들기':'로그인'}</button></form>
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
   const s=await enter(up?'signUp':'signInWithPassword',id,pw);
   if(me&&me.uid!==s.uid){put(empty());me=null}         // 만료된 다른 아이디의 기록은 섞지 않는다
   else if(!me&&keep===false){write(STASH,snap());put(empty())}
   me={id,uid:s.uid,rt:s.rt,base:me?.base||null};write(KEY,me);write(SKIP,null);
   if(busy)await busy;const ok=await sync();
   closeModal();if(screen==='home')home();toast(ok?`${id} 아이디로 로그인했습니다.`:state)
  }catch(e){if($('acctGo')){$('acctGo').disabled=false;say(e.message)}else toast(e.message)}
 }
 async function leave(force){
  if(dirty()&&!force&&!await sync()){
   popup('로그아웃',`<p>아직 서버에 저장하지 못한 기록이 있습니다. 지금 로그아웃하면 그 기록은 사라집니다.</p><div class="duo">${btn('그래도 로그아웃','Account.leave(true)')}${btn('취소','closeModal()','primary')}</div>`);return
  }
  me=null;token='';state='';last=0;clearTimeout(wait);write(KEY,null);put(read(STASH)?Wallet.clean(read(STASH)):empty());write(STASH,null);write(SKIP,1);closeModal();home()
 }
 function skip(){if(ready)write(SKIP,1);closeModal()}
 function start(){
  if(me&&ready){if(me.rt)sync();else dialog('in');return}
  if(!read(SKIP)&&!sessionStorage.getItem(SKIP)){if(!ready)sessionStorage.setItem(SKIP,'1');dialog('up')}
 }
 const door=()=>`<button class="shopDoor idDoor" onclick="Account.dialog('in')"><b>${me?esc(me.id):'로그인'}</b></button>`;
 document.addEventListener('visibilitychange',()=>{if(document.hidden?dirty():Date.now()-last>15000)sync()});
 addEventListener('online',()=>sync());
 // 다른 탭에서 바뀐 기록을 따라간다.
 addEventListener('storage',e=>{
  if(e.key===KEY){const n=read(KEY);if(n?.uid!==me?.uid)token='';me=n?.uid?n:null;redraw()}
  else if(e.key===Wallet.KEY||e.key===Honors.KEY){Wallet.load(read(Wallet.KEY)||{},true);Honors.load(read(Honors.KEY)||{},true);redraw()}
 });
 return{start,dialog,submit,leave,skip,sync,touch,door,merge,get id(){return me?.id}}
})();
