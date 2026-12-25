"use strict";
// 시나리오 모드. 1~4장은 작은 판에서 규칙을 배우고, 5·7·8·12장은 정식 규칙의 대결, 6·9장은 걸어 다니는 장, 16·20·23·27·29장도 정식 규칙의 대결이 있다. 10·11장은 카드와 워프로 푸는 임무다. 13~18장은 백악기 생존, 19~30장은 장마다 다른 퍼즐로, 규칙은 wild.js에 있다.
// 대사는 story.js에 있다. 규칙은 engine.js를 그대로 쓰고, 여기서는 판을 차리고 지금 배울 행동만 열어 준다.
const Scn=(()=>{
 const KEY='TimeParadoxKR-scn',C=CAST,LAST=Object.keys(STORY).length;
 const nameOf=c=>PEOPLE[c][0];
 const cid=k=>D.find(d=>d.key===k).id,me=()=>P(0),bare=c=>[c,-1,-1,-1,-1,-1],hero=()=>Wallet.look(0);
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
 const packs={},pack=f=>packs[f]??=new Promise(ok=>{const e=document.createElement('script');e.src=f+'?v=1';e.onload=e.onerror=()=>ok();document.head.append(e)});
 const plain=()=>{const l=hero();return l[0]===0&&l.slice(1).every(v=>v<0)};
 async function face(c,emo){
  if(c===C.ME&&!plain()){await pack('cast_me.js');return Doll.draw(hero(),-1,1100,emo)}
  await pack(`cast${c<12?c:c<15?12:c<21?15:21}.js`);const n=[`a${c}_${emo}`,`a${c}_calm`].find(k=>pictures[k]);if(!n)return Doll.draw(c===C.ME?hero():bare(c),-1,1100);const i=new Image();i.src=pictures[n];await i.decode().catch(()=>{});return pictures[n]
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
 const stage=()=>{const n=cur_();return!walk&&G?.scn&&fight(n)||STORY[n]},cur_=()=>walk?walk.n:G?.scn?.n||0,now_=()=>steps[G?.scn?.i];
 function quests(){
  if(walk)return walk.quests();
  const n=cur_(),s=stage();if(!n||!s)return [];
  if(s.match){const p=me(),r=rank(),m=r.find(z=>z.p===p),d=domains(p).length;return[...(n>7?[]:[{t:'지역 세 곳 차지하기',how:'모은 지역은 한 곳에 1점입니다.',num:[mine(),3],on:mine()<3,ok:mine()>=3},{t:'시대 하나 지배하기',how:'한 시대에서 지역 세 곳을 모으면 4점입니다.',on:mine()>=3&&!d,ok:d>0}]),...extra(n),{t:s.aim||(s.foes.length>1?'셋 모두 이기기':`${s.foes[0]} 이기기`),how:s.goal,main:1,on:true,ok:G.done&&win_()}]}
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
 const artOf=l=>l.some(c=>c>20)?'puzart.js':l.some(c=>c>14)?'wildart.js':'';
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
 function act_(a){if(!G?.scn||![1,2,3,10,11].includes(G.scn.n)||a.type!=='end')return false;PLAY[G.scn.n].end?.();G.ap=3;G.serial++;log('내 차례 · '+ename(me().e));return true}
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
  if(n===5||n===12){await film(FILMS[n]);if(live!==run)return}complete(n)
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
  if(k==='wild')return Wild.map(walk.n);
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
  G=null;const s=STORY[n];const f=n>18?'puzart.js':'wildart.js';pack(f);await talk(s.open,s.bg);if(live!==run)return;await pack(f);if(live!==run)return;
  walk={n,told:[],fails:0,w:Wild.init(n),get wet(){return[]},quests(){const w=this.w;return Wild.W[n].q(w).map(([t,how,num,ok,on],i)=>({t,how,num,ok:ok==null?i<w.step:!!ok,on:on==null?i===w.step:!!on}))}};enter('wild')
 }
 async function wildStep(i){
  const run=live,n=walk.n,s=STORY[n];if(i!==-1&&!Wild.can(n,walk.w).includes(i))return;walk.cue=null;
  const say=async(id,l)=>{if(id&&walk.told.includes(id))return;if(id)walk.told.push(id);await talk(l,s.bg);if(live!==run)throw 0;busy=true};
  busy=true;const W=Wild.W[n],old=(W.figs?.(walk.w)||[]).map(f=>f.join()),q=walk.quests()[walk.w.step];
  try{
   if(i!==walk.at&&i>=0){SFX.play('move');await slide('.wp.me',i);if(live!==run)return;walk.at=i}
   const ev=Wild.move(n,walk.w,i),day=ev.find(e=>e.startsWith('day')),figs=W.figs?.(walk.w)||[];
   await Promise.all(figs.filter(f=>!old.includes(f.join())).map(f=>slide('.wp.'+f[3],f[1])));if(live!==run)return;
   if(ev.includes('hit')){SFX.play('bomb',{v:.6});root.querySelector('.walkBoard')?.animate([0,-6,5,-3,0].map(x=>({transform:`translate(${x}px,${-x/2}px)`})),{duration:300})}
   if(ev.includes('lit'))SFX.play('draw');if(ev.includes('deny'))SFX.play('deny');
   if(ev.includes('warp')){SFX.play('open');walk.at=walk.w.at;flash_()}
   if(day){for(const e of ev)if(e.startsWith('say:'))await say(e,s.say[e.slice(4)]);walk.at=0;await say('newday',s.newday);busy=false;drawWalk();flash_();const k=day.split(':')[1];if(k!=null)banner({t:'수첩에 적음: '+walk.quests()[+k+1].t,how:'그 시각에 그곳으로 가 보세요.'});return}
   const f=ev.find(e=>e.startsWith('fail'));
   if(f){SFX.play('deny');const k=f.split(':')[1];await say('',k?s.fails[k]:s.fail[Math.min(walk.fails,s.fail.length-1)]);walk.fails++;walk.w=Wild.init(n);walk.at=walk.w.at;busy=false;drawWalk();return}
   if(!ev.includes('win')){drawWalk();if(ev.includes('warp'))flash_()}
   for(const e of ev){if(e.startsWith('say:')&&s.say?.[e.slice(4)])await say(e,s.say[e.slice(4)]);if(e==='done')banner({t:q.t},'ok')}
   if(ev.includes('win')){await sleep(700);if(live!==run)return;await say('',s.close);if(FILMS[n]){await film(FILMS[n]);if(live!==run)return}walk=null;busy=false;complete(n);return}
   if(ev.includes('done')){busy=false;drawWalk();await sleep(1100);if(walk&&live===run&&!busy)banner(active());return}
  }catch(e){if(e)throw e;return}
  busy=false;drawWalk()
 }
 const flash_=()=>root.querySelector('.walkBoard')?.animate([{opacity:0,filter:'brightness(2)'},{opacity:1,filter:'none'}],{duration:380,easing:'ease-out'});
 // 19장부터 걷는 장에도 힌트와 ‘처음부터’가 있다
 function clue(){if(!walk||busy||modal)return;if(walk.pz)return pzClue();const h=Wild.hint(walk.n,walk.w);walk.cue=h;SFX.play('select');drawWalk();root.querySelector('.wt.cue')?.scrollIntoView({inline:'center',block:'nearest'});if(h==null)banner({t:'오늘은 네 사람을 모두 만날 수 없습니다',how:'하루를 넘기고 다시 시작하세요.'})}
 function again(){if(!walk||busy||modal)return;if(walk.pz)return pzAct('reset');walk.w=Wild.init(walk.n);walk.at=walk.w.at;walk.cue=null;SFX.play('open');drawWalk();flash_()}

 // ── 판 위에서 푸는 퍼즐 ── 한 장에 세 판. 규칙과 판 그리기는 wild.js의 Puz에 있다
 async function puzzle(n,run){
  G=null;const s=STORY[n];pack('puzart.js');await talk(s.open,s.bg);if(live!==run)return;await pack('puzart.js');if(live!==run)return;
  walk={n,k:'puz',i:0,told:[],get w(){return null},quests(){return s.q.map((t,i)=>({t,how:Puz.LV[n].how,num:`${i+1} / ${s.q.length}`,ok:i<this.i,on:i===this.i}))}};pzNew();screen='walk';document.body.className='play walking puzzling';syncMusic();viewer=-1;pzDraw();pzOpen()
 }
 const pzK=()=>Puz.K[Puz.LV[walk.n].kind],pzV=()=>Puz.V[Puz.LV[walk.n].kind],pzB=()=>root.querySelector('.pzBoard');
 function pzNew(){const L=Puz.LV[walk.n];walk.pz=pzK().init(L.lv[walk.i])}
 function pzDraw(){
  const L=Puz.LV[walk.n],s=walk.pz;
  root.innerHTML=`<div class="walkBack" style="background-image:url('${STORY[walk.n].bg.includes('.')?STORY[walk.n].bg+'?v=1':'pzoffice.jpg?v=1'}')"></div><div class="walk puz">${bar()}<header class="walkTop"><b>${STORY[walk.n].place}</b><div class="tools">${bgmNow()?musicButton():''}${circle('close','나가기','Scn.quit()')}</div></header>
  <div class="walkBody">${log_()}<div class="pzMain"><div class="pzFit"><div class="pzBoard k-${L.kind}" style="--w:${s.w||1};--h:${s.h||1}">${pzV().html(s)}</div></div><p class="pzNote" role="status"></p><div class="pzCtl"></div></div></div></div>`;
  const b=root.querySelector('.pzMain');b.onclick=e=>{const a=e.target.closest('[data-a]');if(a&&!a.disabled)pzAct(a.dataset.a)};
  Doll.draw(hero(),0,560).then(u=>root.querySelectorAll('.pzMe').forEach(e=>e.src=u));pzPaint()
 }
 function pzPaint(ev,h){
  const s=walk.pz,v=pzV(),b=pzB();if(!b)return;v.paint(b,s);
  root.querySelector('.pzCtl').innerHTML=(v.ctl?.(s)||[]).map(([a,t,c,no])=>`<button type="button" class="btn ${c}" data-a="${a}" ${no?'disabled':''}>${t}</button>`).join('')+'<button type="button" class="btn" onclick="Scn.clue()">힌트</button>';
  root.querySelector('.pzNote').textContent=v.note?.(s,ev,h)||''
 }
 async function pzAct(a){
  if(!walk?.pz||busy||modal)return;const run=live,s=walk.pz,v=pzV(),L=Puz.LV[walk.n];root.querySelectorAll('.cue').forEach(e=>e.classList.remove('cue'));
  if(a==='play')return pzOpen();
  if(a==='reset'){pzNew();SFX.play('open');return pzPaint()}
  const x=v.act?v.act(a,s):+a;if(x==null)return;const ev=pzK().act(s,x)[0];
  if(L.kind==='song'){SFX.play('bell'+x);ring_(x)}else SFX.play({deny:'deny',wrong:'deny',push:'step',weigh:'bid'}[ev.split(':')[0]]||(L.kind==='pipe'||L.kind==='dial'?'turnTube':L.kind==='push'||L.kind==='route'?'move':'select'),{v:.8});
  pzPaint(ev);if(['push','route'].includes(L.kind)&&ev!=='deny'&&hero()[5]===HALO)Spark.follow(pzB().querySelector('.pzMe'),200);
  if(ev==='wrong'){if(L.kind==='song')SFX.play('deny');pzB().animate([0,-7,6,-4,2,0].map(x=>({transform:`translateX(${x}px)`})),{duration:300})}
  if(ev!=='solved')return;
  busy=true;pzB().classList.add('solved');await sleep(L.kind==='song'?700:420);if(live!==run)return;const q=walk.quests()[walk.i];walk.i++;banner({t:q.t},'ok');await sleep(1150);if(live!==run)return;
  const st=STORY[walk.n],n=walk.n;
  if(walk.i>=L.lv.length){if(st.duel?.post){half(n);leave();const go=live={};page=n;return match(n,go)}await talk(st.close,st.bg);if(live!==run)return;if(FILMS[n]){await film(FILMS[n]);if(live!==run)return}walk=null;busy=false;return complete(n)}
  await talk(st.mid[walk.i-1],st.bg);if(live!==run)return;pzNew();busy=false;pzDraw();pzB().animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});pzOpen()
 }
 const ring_=i=>{const e=pzB()?.querySelector(`[data-a="${i}"]`);if(!e)return;e.classList.add('ring');e.firstChild.animate([0,-9,7,-4,2,0].map(d=>({transform:`rotate(${d}deg)`})),{duration:460});setTimeout(()=>e.classList.remove('ring'),380)};
 // 노래 장은 소절을 먼저 들려준다
 async function pzOpen(){
  if(Puz.LV[walk.n].kind!=='song'||busy)return;const run=live,s=walk.pz;s.i=0;pzPaint();busy=true;pzB().classList.add('hear');await sleep(700);
  for(const i of s.seq){if(live!==run||walk?.pz!==s)return;SFX.play('bell'+i);ring_(i);await sleep(620)}
  busy=false;pzB()?.classList.remove('hear')
 }
 function pzClue(){const s=walk.pz,v=pzV(),h=pzK().hint(s);SFX.play('select');pzPaint('',h);root.querySelectorAll('.cue').forEach(e=>e.classList.remove('cue'));root.querySelector('.pzMain').querySelector(v.hint(h,s))?.classList.add('cue')}
 addEventListener('keydown',e=>{if(!walk?.pz||busy||modal||e.ctrlKey||e.metaKey||e.altKey)return;const v=pzV(),k=v.keys?.[e.key];if(k!=null){e.preventDefault();const s=walk.pz;return pzAct(String(s.me+[-s.w,1,s.w,-1][k]))}if((e.key==='z'||e.key==='Backspace')&&v.ctl&&root.querySelector('[data-a=undo]:not(:disabled)')){e.preventDefault();pzAct('undo')}if(Puz.LV[walk.n].kind==='song'&&/^[1-5]$/.test(e.key))pzAct(String(e.key-1))});
 function enter(k){Object.assign(walk,{k,map:maps(k)});walk.at=walk.w?walk.w.at:walk.map.at;walk.g=0;screen='walk';document.body.className='play walking';syncMusic();viewer=-1;drawWalk();setTimeout(()=>{if(walk&&!busy)banner(active())},250)}
 function drawWalk(){
  const m=walk.map,V=walk.w&&Wild.W[walk.n],sw=walk.w,go=V?Wild.can(walk.n,sw):m.near[walk.at]||[],hots=V?.hot?.(sw)||[],hot=walk.k==='sneak'?[ROUTE[walk.g],ROUTE[(walk.g+1)%5]]:walk.k==='isle'?[null,FLOOD[walk.t+1]]:[],wet=i=>walk.wet?.includes(i),gone=i=>V?.gone?.(sw,i),pic=(t,i)=>{const g=gone(i)||V?.pic?.(sw,i);return g?'cr_'+(Array.isArray(g)?g[0]:g):t[2]},isHot=i=>V?hots.includes(i)&&!gone(i):(walk.k==='sneak'||walk.k==='isle')&&i===hot[1]&&!wet(i),was=root.querySelector('.walkMap')?.scrollLeft,quiet=(t,i)=>V&&!V.tag?.(sw,i)&&(gone(i)||/^(들판|바위터|소철숲|절벽|강가|풀밭|언덕)$/.test(t[3])||t[3]==='고사리밭'&&walk.n!==13);
  root.innerHTML=`<div class="walkBack" style="background-image:url('${walk.k==='road'?'tb_out1.jpg':walk.k==='tour'?'tb_lobby.jpg':V?V.bg:walk.k==='isle'?'isle.jpg':'tb_office.jpg'}?v=1')"></div><div class="walk ${walk.k}${walk.n>18?' more':''}">${bar()}<header class="walkTop"><b>${walk.n===22?(sw.past?'육십 년 전의 우편국':'지금의 우편국'):STORY[walk.n].place}</b><div class="tools">${bgmNow()?musicButton():''}${circle('close','나가기','Scn.quit()')}</div></header>
  <div class="walkBody">${log_()}<div class="walkMap"><div class="walkBoard" style="--w:${m.w};--h:${m.h}">${m.tiles.map((t,i)=>t?`<div class="wt ${go.includes(i)&&!busy&&!wet(i)?'can':''} ${isHot(i)?'hot':''} ${wet(i)?'wet':''} ${V&&walk.cue===i?'cue':''}" style="left:${t[0]/m.w*100}%;top:${t[1]/m.h*100}%;z-index:${Math.round(t[1]/48)+1}"><img alt="" src="${art(wet(i)?'is_sea':pic(t,i))}" draggable="false"><button type="button" data-t="${i}" onclick="Scn.step(${i})" aria-label="${t[3]}${go.includes(i)?' · 이동 가능':''}"></button></div>${quiet(t,i)?'':`<span class="wn ${walk.seen?.includes(i)||V?.mark?.(sw,i)?'ok':''}" style="left:${(t[0]+100)/m.w*100}%;top:${(t[1]+(walk.k==='road'||walk.k==='isle'?236:V?206:214))/m.h*100}%">${wet(i)?'잠김':gone(i)?.[1]||t[3]}${V?.tag?.(sw,i)?` <b>${V.tag(sw,i)}</b>`:''}</span>`}`:'').join('')}
  ${(V?.figs?.(sw)||[]).map(([im,at,nm,c])=>figure(at,'dino '+c+' '+im,nm,im==='me'?'':im)).join('')}${figure(walk.at,'me')}${walk.k==='sneak'?figure(ROUTE[walk.g],'guard'):''}</div></div><div class="walkWait">${walk.k==='sneak'||V?.wait?`<button type="button" class="btn" ${V&&!go.includes(walk.at)?'disabled':''} onclick="Scn.step(${walk.at})">${walk.n===25?'한 시간 기다리기':V?'제자리에 있기':'숨죽이고 기다리기'}</button>`:''}${V?.flip?`<button type="button" class="btn primary ${walk.cue===-1?'cue':''}" onclick="Scn.step(-1)">${V.flipName(sw)}</button>`:''}${V?.reset?`<button type="button" class="btn ${walk.cue==='reset'?'cue':''}" onclick="Scn.again()">처음부터</button>`:''}${walk.n>18?'<button type="button" class="btn" onclick="Scn.clue()">힌트</button>':''}</div></div></div>`;
  if(V){const b=root.querySelector('.walkMap');b.scrollLeft=was??0;b.scrollTo({left:(m.tiles[walk.at][0]+100)/m.w*b.scrollWidth-b.clientWidth/2,behavior:was==null?'auto':'smooth'})}
  Doll.draw(hero(),0,560).then(u=>root.querySelectorAll('.wp.me,.wp.echo').forEach(e=>e.src=u));if(walk.k==='sneak')Doll.draw(bare(C.PARK),1,560).then(u=>root.querySelectorAll('.wp.guard').forEach(e=>e.src=u))
 }
 const figure=(i,c,nm,im)=>{const m=walk.map,t=m.tiles[i];return `<img class="wp ${c}" alt="${nm||(c==='me'?'내 위치':'순찰하는 박 과장')}" src="${im?art(im):BLANK}" style="left:${(t[0]+100)/m.w*100}%;top:${(t[1]+170)/m.h*100}%;z-index:${Math.round(t[1]/48)+2}" draggable="false">`};
 async function slide(sel,to){const m=walk.map,t=m.tiles[to],e=root.querySelector(sel);if(!e)return;e.style.transition='left .34s ease-in-out,top .34s ease-in-out';e.style.left=(t[0]+100)/m.w*100+'%';e.style.top=(t[1]+170)/m.h*100+'%';e.style.zIndex=30;if(sel==='.wp.me'){const k=hero()[5];if(k===HALO)Spark.follow(e,340);if(k===BOARD){SFX.play('roll');e.animate([{rotate:'0deg'},{rotate:'-8deg',offset:.35},{rotate:'0deg'}],{duration:350})}}await sleep(350)}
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
 function leave(){live=null;walk=null;const f=talk_;talk_=null;typing_++;for(const id of['talk','talkOut','bark','film','questNote'])document.getElementById(id)?.remove();busy=false;if(f)root.inert=false;steps=[]}

 // ── 장을 옆으로 넘기는 화면 ──
 function pages(at,o={}){
  if(modal)closeModal(false);leave();clearEffects();resetMilestones();clearTimeout(timer);screen='pages';viewer=-1;document.body.className='telling';scrollTo(0,0);
  const top=Math.min(LAST,Wallet.scn+1),g=saved(),shown=Math.min(LAST,top+1);page=Math.min(top,at||page||top);
  const hold=o.slide&&page+1<=top?page+1:0;
  root.innerHTML=`<section class="chaps"><header>${circle('back','시작 화면으로','home()')}<h1>시나리오</h1><nav aria-label="장 고르기">${PARTS.map(([a,b,t])=>`<div data-p="${a}"><b>${t}</b>${seq(b-a+1).map(i=>a+i).map(n=>`<button type="button" data-n="${n}" ${n>top?'disabled':''} onclick="Scn.turn(${n})" aria-label="${n}장">${n}</button>`).join('')}</div>`).join('')}</nav></header>
  <div class="chapRail" id="chapRail">${seq(shown).map(i=>{const n=i+1,s=STORY[n],shut=n>top,done=n<=Wallet.scn,here=g?.scn.n===n;
   return `<article class="chap ${shut?'shut':''} ${n===hold?'fresh':''}" data-n="${n}"><div class="chapBg" style="background-image:url('${url(s.bg)}')"></div><div class="chapCast">${shut||s.bg==='breaker.jpg'?'':s.who.map(c=>bigFace(c,c>C.KWAK&&c<C.PTE?'full':'calm').replace('<img ',`<img data-c="${c}" `)).join('')}</div>
   <div class="chapText"><small>${n}장${shut?'':' · '+s.place}</small><h2>${shut?'잠긴 이야기':s.name}</h2>${shut?`<p>${n-1}장을 마치면 열립니다.</p>`:`<p>${s.about}</p>
   <ul class="chapQ">${(done?s.got.map(t=>[t,1]):(s.match?[[s.goal]]:s.duel?(d=>s.duel.post?[...d,s.duel.foes]:[s.duel.foes,...d])(Object.values(s.q)).map(q=>[Array.isArray(q)?`본게임 4라운드: ${q[0]} 이기기`:q]):Object.values(s.q).map(q=>[q.t||q]))).map(([t,k])=>`<li class="${k?'ok':''}">${k?tick_():''}${t}</li>`).join('')}</ul>
   ${gain(n,done,o.clear&&n===page?o.gold:0)}<div class="row">${here?btn(`이어하기 · ${g.round}라운드`,'Scn.resume()','primary'):''}${!here&&half()===n?btn('이어하기',`Scn.start(${n})`,'primary'):''}${btn(done?'다시 하기':here||half()===n?'처음부터':'시작하기',`Scn.start(${n},1)`,here||half()===n||done&&n<top?'':'primary')}${FILMS[n]&&done?btn('영상 보기',`Scn.film(FILMS[${n}])`):''}</div>`}</div>${done?'<div class="chapStamp">배달 완료</div>':''}</article>`}).join('')}</div>
  <button type="button" class="chapGo prev" onclick="Scn.turn(-1,1)" aria-label="이전 장">${icon('back',30)}</button><button type="button" class="chapGo next" onclick="Scn.turn(1,1)" aria-label="다음 장">${icon('fwd',30)}</button></section>`;
  const rail=$('chapRail');rail.scrollLeft=(page-1)*rail.clientWidth;mark_();rail.addEventListener('scroll',()=>{const n=Math.round(rail.scrollLeft/rail.clientWidth)+1;if(n!==page){page=n;mark_()}},{passive:true});syncMusic();
  if(o.clear){const c=rail.children[page-1],st=c.querySelector('.chapStamp');c.classList.add('just');st?.animate([{opacity:0,scale:2.4,rotate:'-24deg'},{opacity:1,scale:1,rotate:'-10deg'}],{duration:420,delay:350,fill:'backwards',easing:'cubic-bezier(.3,0,.2,1)'});setTimeout(()=>{if(screen==='pages')SFX.play('bid')},640);if(o.gold)setTimeout(()=>{if(screen==='pages')SFX.play('coins')},1000);
   if(hold)setTimeout(()=>{if(screen!=='pages'||page!==hold-1)return;turn(hold);setTimeout(()=>{if(screen==='pages')SFX.play('start')},500)},o.gold?3000:2100)}
 }
 // 이 장을 마치면 받는 것. 방금 마쳤으면 받은 것으로 바뀐다
 const gain=(n,done,got)=>{if(done&&!got)return '';const k=Object.keys(REWARD).find(k=>REWARD[k]===n);let w='';if(k){const[x,y,a,b]=WARE[k],m=Math.max(a,b)*1.12;w=`<span class="gainWare"><i><img alt="" src="${art('w_'+k)}" style="width:${56000/m}%;left:${-(x+a/2-m/2)/m*100}%;top:${-(y+b/2-m/2)/m*100}%"></i>${GOODS[wareOf(k)[0]][wareOf(k)[1]][0]}</span>`}return `<div class="chapGain ${got?'got':''}"><b>${got?'받은 보상':'보상'}</b>${goldTag(got?'+'+got:SCNGOLD[n-1])}${w}</div>`};
 const PARTS=[[1,12,'사라진 산호군도'],[13,18,'백악기의 배달원'],[19,24,'부치지 못한 편지'],[25,30,'내일을 갚는 법']];
 function mark_(){document.querySelectorAll('.chaps nav button').forEach(b=>{b.classList.toggle('on',+b.dataset.n===page);b.classList.toggle('ok',+b.dataset.n<=Wallet.scn)});document.querySelectorAll('.chaps nav div').forEach((d,i)=>d.hidden=!(page>=PARTS[i][0]&&page<=PARTS[i][1]));const n=$('chapRail')?.children.length||0;document.querySelector('.chapGo.prev')?.toggleAttribute('hidden',page<=1);document.querySelector('.chapGo.next')?.toggleAttribute('hidden',page>=n)}
 function turn(n,rel){const r=$('chapRail');if(!r)return;const to=Math.max(1,Math.min(r.children.length,rel?page+n:n));r.scrollTo({left:(to-1)*r.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});SFX.play('open',{v:.7})}
 addEventListener('keydown',e=>{if(screen==='pages'&&!modal&&!busy&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1,1)}});
 addEventListener('resize',()=>{const r=$('chapRail');if(screen==='pages'&&r)r.scrollLeft=(page-1)*r.clientWidth});
 // 지금 눌러야 할 곳을 빛나게 한다
 function mark(){if(!G?.scn||stage().match||busy)return;const s=now_();if(!s?.on||s.done())return;const c=typeof s.cue==='function'?s.cue():s.cue;if(c&&!pending())document.querySelectorAll(c).forEach(e=>e.classList.add('cue'))}
 return{start,pages,turn,resume:resume_,tick,ok,act:act_,bot:bot_,over,endButtons,done:complete,clue,again,save:save_,leave,bar,log:log_,list:list_,mark,step,talk,film,quit(){pages(walk?.n||6)},eraMark,face,bigFace,_round:roundTurn,_win:()=>win_(),headline:()=>team()?win_()?'우리 편 승리':'운송부 승리':null,maps,ROUTE,RING,
  get busy(){return busy},get track(){return live&&!['home','pages','shop'].includes(screen)?page:0},get n(){return G?.scn?.n||0},get lite(){return !!G?.scn&&!fight(G.scn.n)},get title(){return Wallet.scn>=LAST?`모두 완료`:`${Wallet.scn+1}장 ${STORY[Wallet.scn+1].name}`},_steps:()=>steps,_end:()=>talk_?.(),_walk:()=>walk}
})();
