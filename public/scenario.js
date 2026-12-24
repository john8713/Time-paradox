"use strict";
// 시나리오 모드. 1~4장은 작은 판에서 규칙을 하나씩 배우고, 5장과 7장은 정식 규칙의 대결, 6장은 걸어 다니는 장이다.
// 대사는 story.js에 있다. 규칙은 engine.js를 그대로 쓰고, 여기서는 판을 차리고 지금 배울 행동만 열어 준다.
const Scn=(()=>{
 const KEY='TimeParadoxKR-scn',C=CAST,LAST=Object.keys(STORY).length;
 const WHO={[C.ME]:'나',[C.TAN]:'탐정',[C.HAK]:'학자',[C.BAL]:'발명가',[C.HEOM]:'탐험가',[C.LARK]:'라크',[C.ART]:'아서 웰스',[C.KIM]:'김 대리',[C.PARK]:'박 과장',[C.OH]:'오 부장'};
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
   {q:'move',do:'위쪽 지역을 누르고 ‘여기로 이동’을 고르세요.',cue:'[data-k="7:0"]',allow:a=>a.type==='move'&&a.x===0,done:()=>me().x===0},
   {q:'flag',ap:0,do:'‘지역 투자’를 눌러 토큰을 투자하세요.',cue:'.a-bid',allow:a=>a.type==='bid',done:()=>mine()>0},
   {q:'coin',ap:0,do:'‘토큰 획득’으로 토큰 3개를 받으세요.',cue:'.a-money',allow:is('money'),done:()=>!G.ap},
   {q:'end',ap:0,do:'‘차례 종료’를 누르세요.',cue:'.endTurn',allow:is('end'),done:()=>G.ap===3},
   {q:'more',do:'다른 지역으로 이동해 토큰을 투자하세요. 모두 두 곳을 차지하면 됩니다.',num:()=>[mine(),2],allow:is('move','bid','money','end'),done:()=>mine()>1},
   {q:'strong',do:'내 지역에 토큰을 더 투자해 한 곳의 영향력을 5로 만드세요.',num:()=>[Math.max(0,...owned(me()).map(t=>t.v)),5],allow:is('move','bid','money','end'),done:()=>owned(me()).some(t=>t.v>=5)}]},
  2:{set(){board_(2,{0:free([10,6,2,8,14,5])});const p=me();p.e=0;p.money=9;E(0).seen=[false]},steps:()=>[
   {q:'rule',do:'이웃 칸으로 옮겨 다니며 지역 세 곳에 투자하세요.',num:()=>[mine(),3],allow:is('move','bid','money','end'),done:()=>E(0).king===0},
   {q:'clean',do:'‘오염 정화’로 시간오염을 1 이하로 낮추세요.',num:()=>[me().dirt,1,'오염'],cue:'.a-clean',allow:is('clean','end'),done:()=>me().dirt<=1}]},
  3:{set(){board_(3,{3:[[1,0,2],[7,0,2],[3],[9],[15],[12]],7:free([0,1,2,3,4,5])});const p=me();p.money=8;p.hand=[cid(68),D.filter(d=>d.key===68)[1].id,cid(110)];G.changes=[...futureIds.filter(c=>![130,156].includes(key(c))),cid(156),cid(130)]},steps:()=>[
   {q:'look',do:'시간선에서 ‘중세후기’ 그림을 누르세요.',cue:'#eraStrip button:first-child',allow:()=>false,done:()=>focus===3},
   {q:'warp',do:'‘타임워프’를 눌러 중세후기로 떠나세요.',cue:'.a-warp',allow:a=>a.type==='warp'&&a.to===3,done:()=>me().e===3},
   {q:'rule',do:'지역을 한 곳 더 차지해 중세후기를 지배하세요.',num:()=>[list(me(),3).length,3],allow:is('move','bid','money','end'),done:()=>E(3).king===0},
   {q:'change',ap:0,do:'카드 두 장 중 하나를 골라 확정하세요.',allow:()=>!!pending(),done:()=>!pending()&&me().changed>0},
   {q:'clean',do:'‘오염 정화’로 시간오염을 3 이하로 낮추세요.',num:()=>[me().dirt,3,'오염'],cue:'.a-clean',allow:is('clean','end'),done:()=>me().dirt<=3},
   {q:'back',do:'‘타임워프’로 22세기에 돌아오세요.',cue:'.a-warp',allow:a=>a.type==='warp'&&a.to===7,done:()=>me().e===7}]},
  4:{set(){board_(4,{5:[[1,1,6],[6],[2,1,3],[8],[3,0,3],[5]]},'탐정');G.ps[1].look=bare(C.TAN);for(const p of G.ps)p.e=5;G.ps[1].x=2;G.ps[1].money=12;const p=me();p.money=3;p.hand=[cid(21),cid(2)];E(5).seen=[false]},steps:()=>[
   {q:'fund',do:'손패에서 ‘비밀 자금’을 눌러 사용하세요.',cue:()=>card_(21),allow:a=>key(a.card)===21,done:()=>has(me(),21)==null},
   {q:'jam',ap:0,do:'‘반란 선동’으로 위쪽 지역의 영향력을 낮추세요.',cue:()=>card_(2),allow:a=>key(a.card)===2&&a.xs?.[0]===0,done:()=>has(me(),2)==null},
   {q:'take',do:'위쪽 지역으로 이동해 토큰 2개 이상을 투자하세요.',cue:'[data-k="5:0"]',allow:a=>(a.type==='move'||a.type==='bid')&&a.x===0,done:()=>tile(5,0).owner===0,before(){if(me().money<6)me().money=6}},
   {q:'guard',do:()=>pending()?.who===0?'‘긴급 증원’을 골라 지역을 지키세요.':'차례를 마치고, 탐정이 공격하면 ‘긴급 증원’으로 막으세요.',cue:'.endTurn',
    before(){const p=me(),q=G.ps[1];p.hand.push(cid(47));if(p.money<5)p.money=5;q.x=0;q.money=tile(5,0).v+4},allow:a=>pending()?key(a.card)===47:a.type==='end',done:()=>has(me(),47)==null&&!pending()}]}
 };

 // ── 대화 ── 말하는 사람은 밝게, 듣는 사람은 어둡게. 한 번 누르면 글이 다 나오고, 다시 누르면 다음 말로 간다
 function talk(lines,bg){
  lines=lines.slice();
  return new Promise(ok=>{
   let i=-1,typing=0,asking=false,left=null,right=null,back=null,done=false;busy=true;clearTimeout(timer);
   const el=document.createElement('div');el.id='talk';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','이야기');
   el.innerHTML=`<div class="talkBgs"></div><div class="talkCast"><div class="talkWho l"><img alt="" src="${BLANK}"><em></em></div><div class="talkWho r"><img alt="" src="${BLANK}"><em></em></div></div><div class="talkBox"><b></b><p aria-live="polite"></p><i aria-hidden="true"></i></div><div class="talkAsk" hidden></div><button type="button" class="talkSkip">이야기 건너뛰기</button>`;
   document.body.append(el);root.inert=true;talk_=end;
   const $q=s=>el.querySelector(s),name=$q('.talkBox b'),text=$q('.talkBox p'),L=$q('.l'),R=$q('.r'),ask=$q('.talkAsk');
   const scene=b=>{if(!b||b===back)return;back=b;const d=document.createElement('div');d.className='talkBg';d.style.backgroundImage=`url('${url(b)}')`;$q('.talkBgs').append(d);d.animate([{opacity:0},{opacity:1}],{duration:back===bg?1:420}).onfinish=()=>{while($q('.talkBgs').children.length>1&&$q('.talkBgs').lastChild!==$q('.talkBgs').firstChild&&d===$q('.talkBgs').lastChild)$q('.talkBgs').firstChild.remove()};el.classList.toggle('splash',b==='breaker.jpg')};
   const seat=(box,look)=>{const im=box.querySelector('img'),id=JSON.stringify(look);if(im.dataset.id===id)return;im.dataset.id=id;Doll.draw(look,-1,900).then(u=>{if(im.dataset.id!==id)return;im.src=u;box.classList.add('in');box.animate([{opacity:0,translate:box===L?'-6% 0':'6% 0'},{opacity:1,translate:'0 0'}],{duration:300,easing:'ease-out'})}).catch(()=>{})};
   scene(bg);const full=s=>{typing=0;text.textContent=s;el.classList.add('ready')};let cur='';
   function type(s){cur=s;el.classList.remove('ready');const me_=++typing_;let k=0;typing=1;text.textContent='';const go=()=>{if(me_!==typing_||!typing)return;k+=1;text.textContent=s.slice(0,k);if(k<s.length)setTimeout(go,/[.,…!?]/.test(s[k-1])?70:19);else full(s)};go()}
   function next(){
    if(asking)return;if(typing){full(cur);return}
    if(++i>=lines.length)return end();
    const ln=lines[i];
    if(ln.ask){asking=true;ask.hidden=false;ask.innerHTML='';el.classList.add('asking');ln.ask.forEach(([t,...then])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=e=>{e.stopPropagation();asking=false;ask.hidden=true;el.classList.remove('asking');lines.splice(i+1,0,[C.ME,t],...then);SFX.play('select');next()};ask.append(b)});ask.firstChild.focus({preventScroll:true});return}
    const [c,t,o={}]=ln;scene(o.bg);
    const self=c===C.ME,box=self?L:R;el.classList.toggle('tell',c==null);el.classList.toggle('dark',c===C.LARK);
    if(c!=null){if(self){left=1;seat(L,hero())}else if(right!==c){right=c;seat(R,bare(c))}}
    L.classList.toggle('on',self);R.classList.toggle('on',c!=null&&!self);el.classList.toggle('self',self);
    name.textContent=c==null?'':o.as||WHO[c];name.hidden=c==null;
    el.querySelectorAll('.talkWho em').forEach(e=>e.textContent='');if(o.emo&&c!=null){const e=box.querySelector('em');e.textContent=o.emo;e.animate([{scale:0},{scale:1.25,offset:.6},{scale:1}],{duration:260})}
    if(o.fx==='shake')el.animate([0,-9,8,-6,5,-2,0].map(x=>({transform:`translateX(${x}px)`})),{duration:380});
    if(o.fx==='hop')box.querySelector('img').animate([{translate:'0 0'},{translate:'0 -5%'},{translate:'0 0'},{translate:'0 -2.5%'},{translate:'0 0'}],{duration:460,easing:'ease-out'});
    if(o.fx==='flash')$q('.talkBgs').animate([{filter:'brightness(3)'},{filter:'none'}],{duration:700});
    if(o.sfx)SFX.play(o.sfx);else SFX.play('tap',{v:.6});type(t)
   }
   function key_(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end()}else if(!asking&&['Enter',' ','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();next()}}
   function end(){if(done||talk_!==end)return;done=true;talk_=null;typing_++;removeEventListener('keydown',key_,true);el.remove();root.inert=modal;busy=false;ok()}
   el.onclick=e=>e.target.closest('.talkSkip')?end():next();addEventListener('keydown',key_,true);next()
  })
 }
 let typing_=0;

 // ── 퀘스트 ── 목록과 새 퀘스트 알림
 const stage=()=>STORY[cur_()],cur_=()=>walk?walk.n:G?.scn?.n||0,now_=()=>steps[G?.scn?.i];
 function quests(){
  if(walk)return walk.quests();
  const n=cur_(),s=STORY[n];if(!n)return [];
  if(s.match){const p=me(),r=rank(),m=r.find(z=>z.p===p),d=domains(p).length;return[{t:'지역 세 곳 차지하기',how:'모은 지역은 한 곳에 1점입니다.',num:[mine(),3],on:mine()<3,ok:mine()>=3},{t:'시대 하나 지배하기',how:'한 시대에서 지역 세 곳을 모으면 4점입니다.',on:mine()>=3&&!d,ok:d>0},{t:s.foes.length>1?'셋 모두 이기기':`${s.foes[0]} 이기기`,how:s.goal,main:1,on:true,ok:G.done&&win_()}]}
  return steps.map((q,i)=>({t:s.q[q.q].t,how:typeof q.do==='function'?q.do():q.do,num:q.num?.(),ok:i<G.scn.i,on:i===G.scn.i}))
 }
 const numText=q=>q.num?(q.num[2]?`${q.num[2]} ${q.num[0]} → ${q.num[1]}`:`${Math.min(q.num[0],q.num[1])} / ${q.num[1]}`):'';
 const active=()=>{const l=quests();return l.filter(q=>q.main).at(-1)||l.find(q=>q.on)||l.at(-1)};
 function log_(){const l=quests(),s=stage();return `<aside class="questLog panel" aria-label="퀘스트"><small>${cur_()}장</small><h3>${s.name}</h3><ol>${l.map(q=>`<li class="${q.ok?'ok':q.on?'on':''}"><b>${q.t}</b>${q.on&&!q.ok?`<p>${q.how}</p>${numText(q)?`<em>${numText(q)}</em>`:''}`:''}</li>`).join('')}</ol></aside>`}
 function bar(){const q=active();return `<button type="button" class="netbar scnBar" onclick="Scn.list()" aria-label="퀘스트 목록 보기"><span>퀘스트</span><b>${esc(q?q.main?scoreLine(q):q.how:'')}</b>${q&&!q.main&&numText(q)?`<em>${numText(q)}</em>`:''}</button>`}
 const scoreLine=q=>{const pts=p=>owned(p).length+domains(p).length*DOMAIN;return `${q.t} · 지금 지역과 지배 점수 ${G.ps.map(p=>`${p.name} ${pts(p)}`).join(', ')}`};
 function list_(){if(busy)return;readPopup('퀘스트',`<div class="questPop">${log_()}</div>`)}
 function banner(q,cls=''){
  document.getElementById('questNote')?.remove();const el=document.createElement('div');el.id='questNote';el.className=cls;el.setAttribute('role','status');
  el.innerHTML=`<small>${cls?'퀘스트 완료':'새 퀘스트'}</small><b>${q.t}</b>${cls?'':`<p>${q.how}</p>`}`;document.body.append(el);setTimeout(()=>el.remove(),cls?1100:3400);SFX.play(cls?'award':'open')
 }

 // ── 진행 ──
 async function start(n){
  if(n>Wallet.scn+1||!STORY[n])return;
  if(modal)closeModal(false);leave();clearEffects();clearTimeout(timer);screen='scene';document.body.className='telling';root.innerHTML='';scrollTo(0,0);syncMusic();page=n;
  const run=live={},s=STORY[n];
  if(s.match)return match(n,run);if(n===6)return tour(run);
  await talk(s.open,s.bg);if(live!==run)return;PLAY[n].set();steps=PLAY[n].steps();launch()
 }
 // 5장과 7장: 정식 규칙의 대결
 async function match(n,run){
  const s=STORY[n],names=['나',...s.foes];
  do fresh(names,true,names.map((_,i)=>i>0),[undefined,...s.levels]);while(G.lead!==0);
  G.scn={n,i:0,said:[]};if(s.last)G.last=s.last;steps=[];G.ps[0].look=hero();s.looks.forEach((c,i)=>G.ps[i+1].look=bare(c));await Doll.cast();
  if(n===5){
   const victim=G.es.find(e=>!e.inPlay);victim.inPlay=true;openEra(victim.id);const name=ename(victim.id);
   await talk(s.before(name),posterKey(victim));if(live!==run)return;await talk(s.meet(name),s.bg);if(live!==run)return;
   FX.reset();FX.push([{t:'collapse',e:victim.id}]);await new Promise(ok=>FX.after(ok));if(live!==run)return;
   replaceEra(victim,true);G.queue=[];G.log=G.log.filter(([,l])=>!l.includes(name));log(name+' · 라크가 영구 파괴');await talk(s.after,s.bg)
  }else await talk(s.before(),s.bg);
  if(live!==run)return;beginBriefing();launch()
 }
 // 판을 다시 그린 뒤마다 불린다. true면 이야기가 끼어들었으니 나머지는 기다린다.
 function tick(){
  if(!G?.scn||busy)return !!busy;
  if(stage().match){if(!G.scn.hi&&!G.briefing?.length){G.scn.hi=1;if(innerWidth>900&&innerHeight>500)setTimeout(()=>{if(G?.scn&&screen==='play')banner(active())},300)}bark();return false}
  const s=now_();if(!s)return true;
  if(!s.on){begin(s);return true}
  if(s.done()){finish_(s);return true}
  if(!pending()&&!G.ap&&now().id===0&&!s.allow({type:'end'})){G.ap=3;render();return true}
  return false
 }
 async function finish_(){
  const run=live;busy=true;const q=quests()[G.scn.i];banner({t:q.t},'ok');await sleep(950);if(live!==run||!G?.scn)return;
  G.scn.i++;const t=now_();t?begin(t):clear()
 }
 async function begin(s){
  const run=live;busy=true;s.on=true;s.before?.();if(s.ap!==0)G.ap=Math.max(G.ap,3);
  await talk(stage().q[s.q].say);if(live!==run||!G?.scn)return;FX.reset();FX.watch();render();if(!pending())banner(quests()[G.scn.i])
 }
 async function clear(){
  const run=live,n=G.scn.n,s=STORY[n];busy=true;await talk(s.close,s.bg);if(live!==run)return;complete(n)
 }
 function complete(n){const first=Wallet.scn<n;Wallet.passStage(n);live=null;leave();SFX.play('award');pages(n,{clear:1,slide:n<LAST,first})}
 // ── 행동 제한 ──
 const ok=a=>{if(!G?.scn||stage().match)return true;const s=now_();return !!s&&!busy&&(a.x==null||a.x===6||!G.scn.tiles||G.scn.tiles.includes(a.x))&&!!s.allow(a)};
 // 1~3장은 상대가 없으므로 차례를 마치면 곧바로 새 차례가 온다
 function act_(a){if(!G?.scn||G.scn.n>3||a.type!=='end')return false;G.ap=3;G.serial++;log('내 차례 · '+ename(me().e));return true}
 // 4장의 탐정은 정해진 대로만 움직인다
 function bot_(){
  if(G?.scn?.n!==4)return null;if(pending())return choices().find(a=>a.pass)||choices()[0];
  const t=tile(5,0),a=moves().find(z=>z.type==='bid'&&z.x===0);
  if(now_()&&G.scn.i===3&&a&&t.owner===0&&!G.scn.hit){G.scn.hit=1;return{...a,n:Math.min(a.max,t.v+2)}}
  return{type:'end'}
 }
 // ── 대결 중에 상대가 말을 건다. 게임은 멈추지 않는다 ──
 function bark(){
  const s=G.scn,B=stage().barks;if(G.done||G.briefing?.length||!B)return;
  const say=(id,t)=>{if(!t||s.said.includes(id))return false;s.said.push(id);const [w,l]=Array.isArray(t)?t:[stage().foes[0],t];bubble(w,l);save();return true};
  const lead=rank()[0].p.id===0?1:0,last=G.last||8;
  if(domains(me()).length&&say('my',B.my))return;if(G.ps.some(p=>p.id&&domains(p).length)&&say('his',B.his))return;
  if(me().changed&&say('chg',B.chg))return;if(me().lost&&say('lost',B.lost))return;
  if(G.round===Math.ceil(last/2)&&say('mid',B.mid[lead]))return;if(G.round===last)say('last',B.last[lead])
 }
 function bubble(w,t){
  document.getElementById('bark')?.remove();const el=document.createElement('div'),i=Math.max(1,G.ps.findIndex(p=>p.name===w));el.id='bark';el.className=stage().looks[0]===C.LARK?'dark':'';el.setAttribute('role','status');el.innerHTML=`<img alt="" src="${art('pawn'+i)}"><p><b>${w}</b>${esc(t)}</p>`;document.body.append(el);setTimeout(()=>el.remove(),5400)
 }
 const win_=()=>{const s=rank(),a=s[0],m=s.find(z=>z.p.id===0);return m.total===a.total&&m.d===a.d&&m.r===a.r};
 async function over(){
  if(busy)return;document.getElementById('bark')?.remove();clearEffects(G.fx);results();if(G.scn.told)return;G.scn.told=1;try{localStorage.removeItem(KEY)}catch{}
  const run=live=live||{},n=G.scn.n,s=STORY[n],win=win_();if(win)Wallet.passStage(n);
  await sleep(1600);if(live!==run||screen!=='play')return;await talk(win?s.win:s.lose,s.bg);if(live!==run||!win)return;
  if(n===5){await film();if(live!==run)return}complete(n)
 }
 const endButtons=()=>`<div class="duo">${btn('시나리오 목록',`Scn.pages(${G.scn.n})`)}${win_()?btn('다음으로',`Scn.done(${G.scn.n})`,'primary'):btn('다시 도전',`Scn.start(${G.scn.n})`,'primary')}</div>`;

 // ── 5장 뒤의 영상 ──
 function film(){
  return new Promise(ok=>{
   busy=true;let i=-1,t,over_=false;const el=document.createElement('div');el.id='film';el.setAttribute('role','dialog');el.setAttribute('aria-label','이야기 영상');
   el.innerHTML='<div class="filmShots"></div><div class="filmBar top"></div><div class="filmBar"></div><div class="filmText" aria-live="polite"><b></b><p></p></div><button type="button" class="talkSkip">영상 건너뛰기</button>';document.body.append(el);root.inert=true;talk_=end;
   const shots=el.firstChild,cap=el.querySelector('.filmText p'),who=el.querySelector('.filmText b');['tb_out1.jpg','tb_out2.webp','tb_out3.webp','tb_jars.jpg','tb_jarcu.jpg','tb_office.jpg','tb_ceo.jpg','tb_ceo0.jpg'].forEach(f=>{new Image().src=f+'?v=1'});
   const pic=b=>`<div class="fl" style="background-image:url('${url(b)}')"></div>`;
   function next(){
    clearTimeout(t);if(++i>=FILM.length)return end();const s=FILM[i],d=document.createElement('div');d.className='shot '+s.cls;d.style.setProperty('--ms',s.ms+900+'ms');
    d.innerHTML=s.cut?`<div class="fl jarBg" style="background-image:url('tb_jarcu.jpg?v=1')"></div><div class="fl slice a" style="background-image:url('${url(s.cut)}')"></div><i class="blade"></i>`
     :s.tower?`<div class="fl t1" style="background-image:url('tb_out1.jpg?v=1')"></div><div class="fl t2" style="background-image:url('tb_out2.webp?v=1')"></div><div class="fl t3" style="background-image:url('tb_out3.webp?v=1')"></div>`:pic(s.bg)+(s.face?`<img class="filmFace" alt="" src="${BLANK}">`:'')+(s.cls==='dolly'||s.cls==='slow'?`<div class="motes">${seq(16).map(()=>`<i style="left:${random(100)}%;top:${30+random(70)}%;animation-delay:-${random(60)/10}s"></i>`).join('')}</div>`:'');
    if(s.big)d.innerHTML+=`<div class="filmBig"><strong>${s.big}</strong><span>${s.sub}</span></div>`;
    if(s.face)Doll.draw(bare(s.face),-1,1200).then(u=>{const im=d.querySelector('.filmFace');if(im)im.src=u});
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
  return{w:476,h:446,tiles:HEX.map(([x,y],i)=>[x,y,i===0?'tb_door':i===6||i===2||i===5?'tb_hall':'tb_hall2',i===0?'회장실':i===3?'계단':'복도']),near:RING,at:3}
 }
 const ROUTE=[1,6,4,5,0];// 순찰은 이 순서로 돈다
 async function tour(run){
  G=null;
  const s=STORY[6];await talk(s.open,s.bg);if(live!==run)return;
  walk={n:6,step:0,seen:[],fails:0,quests(){const v=this.seen.length;return[{t:s.q.go,how:'빛나는 길을 차례로 눌러 타임브릿지까지 걸어가세요.',num:[Math.min(this.step?3:this.at,3),3]},{t:s.q.tour,how:'전시관, 시대 보관실, 업무층을 눌러 둘러보세요. 순서는 상관없습니다.',num:[v,3]},{t:s.q.sneak,how:'한 칸 움직일 때마다 순찰도 한 칸 걷습니다. 순찰이 있는 칸과 붉은 칸을 피해 회장실까지 가세요.'},{t:s.q.hear,how:'회장실 문 앞에서 귀를 기울이세요.'}].map((q,i)=>({...q,ok:i<this.step,on:i===this.step}))}};
  enter('road')
 }
 function enter(k){Object.assign(walk,{k,map:maps(k)});walk.at=walk.map.at;walk.g=0;screen='walk';document.body.className='play walking';viewer=-1;drawWalk();setTimeout(()=>{if(walk&&!busy)banner(active())},250)}
 function drawWalk(){
  const m=walk.map,go=m.near[walk.at]||[],hot=walk.k==='sneak'?[ROUTE[walk.g],ROUTE[(walk.g+1)%5]]:[];
  root.innerHTML=`<div class="walkBack" style="background-image:url('${walk.k==='road'?'tb_out1.jpg':walk.k==='tour'?'tb_lobby.jpg':'tb_office.jpg'}?v=1')"></div><div class="walk ${walk.k}">${bar()}<header class="walkTop"><b>${STORY[6].place}</b><div class="tools">${circle('close','나가기','Scn.quit()')}</div></header>
  <div class="walkBody">${log_()}<div class="walkMap"><div class="walkBoard" style="--w:${m.w};--h:${m.h}">${m.tiles.map((t,i)=>t?`<button type="button" class="wt ${go.includes(i)&&!busy?'can':''} ${walk.k==='sneak'&&i===hot[1]?'hot':''}" data-t="${i}" onclick="Scn.step(${i})" style="left:${t[0]/m.w*100}%;top:${t[1]/m.h*100}%;z-index:${Math.round(t[1]/48)+1}" aria-label="${t[3]}${go.includes(i)?' · 이동 가능':''}"><img alt="" src="${art(t[2])}" draggable="false"></button><span class="wn ${walk.k==='tour'&&walk.seen.includes(i)?'ok':''}" style="left:${(t[0]+100)/m.w*100}%;top:${(t[1]+(walk.k==='road'?236:214))/m.h*100}%">${t[3]}</span>`:'').join('')}
  ${figure(walk.at,'me')}${walk.k==='sneak'?figure(ROUTE[walk.g],'guard'):''}</div>${walk.k==='sneak'?`<button type="button" class="btn walkWait" onclick="Scn.step(${walk.at})">숨죽이고 기다리기</button>`:''}</div></div></div>`;
  Doll.draw(hero(),0,560).then(u=>root.querySelectorAll('.wp.me').forEach(e=>e.src=u));if(walk.k==='sneak')Doll.draw(bare(C.PARK),1,560).then(u=>root.querySelectorAll('.wp.guard').forEach(e=>e.src=u))
 }
 const figure=(i,c)=>{const m=walk.map,t=m.tiles[i];return `<img class="wp ${c}" alt="${c==='me'?'내 위치':'순찰하는 박 과장'}" src="${BLANK}" style="left:${(t[0]+100)/m.w*100}%;top:${(t[1]+170)/m.h*100}%;z-index:${Math.round(t[1]/48)+2}" draggable="false">`};
 async function slide(sel,to){const m=walk.map,t=m.tiles[to],e=root.querySelector(sel);if(!e)return;e.style.transition='left .34s ease-in-out,top .34s ease-in-out';e.style.left=(t[0]+100)/m.w*100+'%';e.style.top=(t[1]+170)/m.h*100+'%';e.style.zIndex=30;await sleep(350)}
 async function step(i){
  if(!walk||busy||modal)return;const run=live,wait=walk.k==='sneak'&&i===walk.at;if(!wait&&!(walk.map.near[walk.at]||[]).includes(i))return;
  busy=true;if(!wait){SFX.play('move');await slide('.wp.me',i);if(live!==run)return;walk.at=i}
  const s=STORY[6],say=async(l,b)=>{await talk(l,b);if(live!==run)throw 0;busy=true};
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
 function done_(){const q=walk.quests()[walk.step];banner({t:q.t},'ok');walk.step++}
 // ── 저장 ── 대결하는 장만 이어할 수 있다. 다른 장은 몇 분이면 끝나므로 처음부터 한다
 function save_(){if(!stage().match||G.done)return;try{localStorage.setItem(KEY,JSON.stringify(withMissionCodes(G)))}catch{}}
 function saved(){try{const g=JSON.parse(localStorage.getItem(KEY));return g?.scn&&STORY[g.scn.n]?.match&&!g.done&&g.edition===EDITION&&g.ps.length===STORY[g.scn.n].foes.length+1&&decodeMissions(g)?g:null}catch{return null}}
 function resume_(){const g=saved();if(!g)return;leave();live={};steps=[];G=g;if(['hit','bid','lost','taint'].includes(pending()?.kind)){settle();check()}launch()}
 function leave(){live=null;walk=null;const f=talk_;talk_=null;typing_++;for(const id of['talk','bark','film','questNote'])document.getElementById(id)?.remove();busy=false;if(f)root.inert=false;steps=[]}

 // ── 장을 옆으로 넘기는 화면 ──
 function pages(at,o={}){
  if(modal)closeModal(false);leave();clearEffects();resetMilestones();clearTimeout(timer);screen='pages';viewer=-1;document.body.className='telling';scrollTo(0,0);
  const top=Math.min(LAST,Wallet.scn+1),g=saved(),shown=Math.min(LAST,top+1);page=Math.min(top,at||page||top);
  const hold=o.slide&&page+1<=top?page+1:0;
  root.innerHTML=`<section class="chaps"><header><button type="button" class="btn" onclick="home()">← 시작 화면</button><h1>시나리오</h1><nav aria-label="장 고르기">${seq(LAST).map(i=>`<button type="button" ${i+1>top?'disabled':''} onclick="Scn.turn(${i+1})" aria-label="${i+1}장">${i+1}</button>`).join('')}</nav></header>
  <div class="chapRail" id="chapRail">${seq(shown).map(i=>{const n=i+1,s=STORY[n],shut=n>top,done=n<=Wallet.scn,here=g?.scn.n===n;
   return `<article class="chap ${shut?'shut':''} ${n===hold?'fresh':''}" data-n="${n}"><div class="chapBg" style="background-image:url('${url(s.bg)}')"></div><div class="chapCast">${shut||s.bg==='breaker.jpg'?'':s.who.map(c=>Doll.html(bare(c),-1,900,'','')).join('')}</div>
   <div class="chapText"><small>${n}장 · ${shut?'잠김':s.place}</small><h2>${shut?'다음 이야기':s.name}</h2>${shut?`<p>${n-1}장을 마치면 열립니다.</p>`:`<p>${s.about}</p>
   <ul class="chapQ">${(done?s.got.map(t=>[t,1]):(s.match?[['지역 세 곳 차지하기'],['시대 하나 지배하기'],[s.goal]]:Object.values(s.q).map(q=>[q.t||q]))).map(([t,k])=>`<li class="${k?'ok':''}">${t}</li>`).join('')}</ul>
   <div class="row">${here?btn(`이어하기 · ${g.round}라운드`,'Scn.resume()','primary'):''}${btn(done?'다시 하기':here?'처음부터':'시작하기',`Scn.start(${n})`,here||done&&n<top?'':'primary')}${n===5&&done?btn('영상 다시 보기','Scn.film()'):''}</div>`}</div>${done?'<div class="chapStamp">배달 완료</div>':''}</article>`}).join('')}</div>
  <button type="button" class="chapGo prev" onclick="Scn.turn(-1,1)" aria-label="이전 장">‹</button><button type="button" class="chapGo next" onclick="Scn.turn(1,1)" aria-label="다음 장">›</button></section>`;
  const rail=$('chapRail');rail.scrollLeft=(page-1)*rail.clientWidth;mark_();rail.addEventListener('scroll',()=>{const n=Math.round(rail.scrollLeft/rail.clientWidth)+1;if(n!==page){page=n;mark_()}},{passive:true});syncMusic();
  if(o.clear){const c=rail.children[page-1],st=c.querySelector('.chapStamp');c.classList.add('just');st?.animate([{opacity:0,scale:2.4,rotate:'-24deg'},{opacity:1,scale:1,rotate:'-10deg'}],{duration:420,delay:350,fill:'backwards',easing:'cubic-bezier(.3,0,.2,1)'});setTimeout(()=>{if(screen==='pages')SFX.play('bid')},640);
   if(hold)setTimeout(()=>{if(screen!=='pages'||page!==hold-1)return;turn(hold);setTimeout(()=>{if(screen==='pages')SFX.play('start')},500)},2100)}
 }
 function mark_(){document.querySelectorAll('.chaps nav button').forEach((b,i)=>{b.classList.toggle('on',i+1===page);b.classList.toggle('ok',i+1<=Wallet.scn)});const n=$('chapRail')?.children.length||0;document.querySelector('.chapGo.prev')?.toggleAttribute('hidden',page<=1);document.querySelector('.chapGo.next')?.toggleAttribute('hidden',page>=n)}
 function turn(n,rel){const r=$('chapRail');if(!r)return;const to=Math.max(1,Math.min(r.children.length,rel?page+n:n));r.scrollTo({left:(to-1)*r.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});SFX.play('open',{v:.7})}
 addEventListener('keydown',e=>{if(screen==='pages'&&!modal&&!busy&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1,1)}});
 addEventListener('resize',()=>{const r=$('chapRail');if(screen==='pages'&&r)r.scrollLeft=(page-1)*r.clientWidth});
 // 지금 눌러야 할 곳을 빛나게 한다
 function mark(){if(!G?.scn||stage().match||busy)return;const s=now_();if(!s?.on||s.done())return;const c=typeof s.cue==='function'?s.cue():s.cue;if(c&&!pending())document.querySelectorAll(c).forEach(e=>e.classList.add('cue'))}
 return{start,pages,turn,resume:resume_,tick,ok,act:act_,bot:bot_,over,endButtons,done:complete,save:save_,leave,bar,log:log_,list:list_,mark,step,talk,film,quit(){pages(6)},maps,ROUTE,RING,
  get busy(){return busy},get n(){return G?.scn?.n||0},get lite(){return !!G?.scn&&!STORY[G.scn.n].match},get title(){return Wallet.scn>=LAST?`1~${LAST}장 완료`:`${Wallet.scn+1}장 · ${STORY[Wallet.scn+1].name}`},_steps:()=>steps,_end:()=>talk_?.(),_walk:()=>walk}
})();
