"use strict";
// 캐릭터, 의상, 골드. 의상은 겉모습만 바꾸며 게임 규칙에는 영향을 주지 않는다.
const CHARS=['비행사','탐정','학자','잠수부','발명가','탐험가','안드로이드'];
// 비행사만 처음부터 쓸 수 있다. hide는 풀기 전까지 조건을 감춘다. AI 대전의 기록만 센다.
const UNLOCK={
 5:{t:'보통 이상 AI 대전 10판 끝내기',n:10,k:'played'},
 4:{t:'보통 이상 AI 대전에서 미래 개변 모두 30번',n:30,k:'revised'},
 1:{t:'어려움 AI만 있는 대전에서 5번 승리',n:5,k:'hardwin'},
 2:{t:'훈장 10개 모으기',n:10,k:'medals'},
 3:{t:'시간미아가 된 판에서 보통 이상 AI를 이기기',n:1,k:'lostwin',hide:1},
 6:{t:'어려움 AI 3명과 겨뤄 22세기를 지배한 채 승리',n:1,k:'droid4',hide:1}
};
const STATS=['played','hardwin','revised','lostwin','droid4'];
const SLOTS=[['hat','모자'],['top','옷'],['pants','바지'],['shoes','신발'],['acc','액세서리']];
const GOODS={
 hat:[['뉴스보이 캡',20],['밀짚모자',28],['선장의 삼각모',35],['톱니 실크해트',42],['시간왕의 왕관',50]],
 top:[['리넨 셔츠',40],['가죽 조끼',60],['해군 제복',80],['진홍 연미복',100],['황금 태엽 갑옷',120]],
 pants:[['면바지',30],['줄무늬 바지',45],['승마 바지',60],['금장 벨벳 바지',80],['태엽 각반',100]],
 shoes:[['캔버스화',30],['가죽 장화',45],['은행가의 구두',60],['날개 신발',80],['시간의 부츠',100]],
 acc:[['들꽃 한 송이',10],['여행자의 등불',45],['별의 지팡이',90],['진홍 망토',140],['황금 태엽 날개',200]]
};
// 상품 그림에서 물건이 있는 자리 [x,y,폭,높이] (560×800 기준)
const WARE={"hat0":[179,131,203,107],"top0":[113,315,304,241],"pants0":[202,449,156,200],"shoes0":[208,634,140,54],"acc0":[79,235,94,204],"hat1":[128,118,304,116],"top1":[113,315,304,248],"pants1":[204,450,152,199],"shoes1":[202,573,156,115],"acc1":[23,245,111,154],"hat2":[127,68,294,162],"top2":[111,307,315,277],"pants2":[193,450,175,199],"shoes2":[208,634,141,55],"acc2":[73,132,102,560],"hat3":[147,61,266,173],"top3":[111,312,315,287],"pants3":[202,450,156,200],"shoes3":[152,560,253,128],"acc3":[70,309,422,359],"hat4":[177,69,206,152],"top4":[111,309,315,263],"pants4":[194,450,172,199],"shoes4":[203,580,154,108],"acc4":[67,148,440,325]};
// 순위 골드: [인원][난이도] = 1등부터. AI 난이도가 섞이면 가장 쉬운 AI를 따른다.
const PRIZE={2:{easy:[10],normal:[25],hard:[35]},3:{easy:[12,5],normal:[32,12],hard:[45,18]},4:{easy:[15,7,3],normal:[45,20,10],hard:[60,30,15]}};
// 훈장 골드. 순서는 훈장 번호와 같다.
const MEDALGOLD=[25,30,30,20,20,20,10,10,30,20,15,15,15,10,30,15,20,25,30,30];
const Wallet=(()=>{
 const KEY='TimeParadoxKR-wallet',int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
 const w={};
 // 저장된 값에서 올바른 것만 골라낸다. 서버에서 받은 기록도 이 과정을 거친다.
 function clean(o){
  const w={gold:0,owned:[],char:0,wear:{},medals:[],stats:Object.fromEntries(STATS.map(k=>[k,0])),scn:0,won:{}};if(!o||typeof o!=='object')return w;
  if(int(o.gold,0,1e7))w.gold=o.gold;if(int(o.char,0,CHARS.length-1))w.char=o.char;
  if(Array.isArray(o.owned))w.owned=[...new Set(o.owned.filter(k=>/^(hat|top|pants|shoes|acc)[0-4]$/.test(k)))];
  if(Array.isArray(o.medals))w.medals=[...new Set(o.medals.filter(i=>int(i,1,20)))];
  for(const c in CHARS)if(Array.isArray(o.wear?.[c]))w.wear[c]=SLOTS.map(([s],i)=>int(o.wear[c][i],0,4)&&w.owned.includes(s+o.wear[c][i])?o.wear[c][i]:-1);
  if(int(o.scn,0,99))w.scn=o.scn;
  for(const k of STATS)if(int(o.stats?.[k],0,1e6))w.stats[k]=o.stats[k];
  for(const i in o.won||{})if(int(+i,1,20)&&o.won[i]&&int(o.won[i].at,0,9e15))w.won[i]={at:o.won[i].at,n:int(o.won[i].n,2,4)?o.won[i].n:2};
  return w
 }
 const fill=o=>{const {won,...v}=clean(o);Object.assign(w,v)};
 try{fill(JSON.parse(localStorage.getItem(KEY)))}catch{fill(null)}
 let ok=true;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(w))}catch{if(ok&&typeof toast==='function')toast('이 브라우저에는 골드를 저장할 수 없습니다.');ok=false}if(typeof Account!=='undefined')Account.touch()};
 const wearOf=c=>(w.wear[c]||[-1,-1,-1,-1,-1]).slice();
 // 훈장마다 한 번만 지급한다. 골드가 생기기 전에 얻은 훈장도 처음 열 때 받는다.
 function medals(won){let n=0;for(const id of Object.keys(won).map(Number))if(int(id,1,20)&&!w.medals.includes(id)){w.medals.push(id);n+=MEDALGOLD[id-1]}if(n){w.gold+=n;save()}return n}
 function place(){const s=rank(),me=s.find(z=>z.p.id===0);return 1+s.filter(z=>z.total>me.total||z.total===me.total&&(z.d>me.d||z.d===me.d&&z.r>me.r)).length}
 // ── 캐릭터 해금 ──
 const count=c=>UNLOCK[c].k==='medals'?w.medals.length:w.stats[UNLOCK[c].k],isOpen=c=>!UNLOCK[c]||count(c)>=UNLOCK[c].n,openNow=()=>Object.keys(CHARS).map(Number).filter(isOpen),cur=()=>isOpen(w.char)?w.char:0;
 let known=openNow();
 const goal=c=>{const u=UNLOCK[c];return isOpen(c)?'':u.hide?'?????':u.t+(u.n>1?` (${Math.min(count(c),u.n)}/${u.n})`:'')};
 // 행동이 끝날 때마다 부른다. 시간미아가 된 적이 있는지 기억한다.
 function watch(){if(G?.solo&&!net&&!G.done&&G.ps[0].lost)G.strayed=1}
 // 새로 풀린 캐릭터를 알린다.
 function reveal(){const l=openNow(),add=l.filter(c=>!known.includes(c));known=l;if(!add.length||!G?.solo||net||G.scn)return;G.newChars=[...G.newChars||[],...add];if(!G.done)toast(`새 캐릭터 ‘${add.map(c=>CHARS[c]).join('’, ‘')}’를 쓸 수 있습니다.`,'coins')}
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
  load(o,quiet){fill(o);known=openNow();if(!quiet)save()},
  get gold(){return w.gold},get char(){return cur()},get scn(){return w.scn},passStage(n){if(n>w.scn){w.scn=n;save()}},isOpen,goal,watch,reveal,owns:k=>w.owned.includes(k),wearOf,medals,settle,
  look:(c=cur())=>[c,...wearOf(c)],
  pick(c){if(int(c,0,CHARS.length-1)&&isOpen(c)){w.char=c;save()}},
  put(c,wear){w.wear[c]=wear.map((v,i)=>int(v,0,4)&&w.owned.includes(SLOTS[i][0]+v)?v:-1);save()},
  buy(keys){const l=[...new Set(keys)].filter(k=>!w.owned.includes(k)),sum=l.reduce((n,k)=>n+priceOf(k),0);if(!l.length||sum>w.gold)return false;w.gold-=sum;w.owned.push(...l);save();return true}
 }
})();
const priceOf=k=>{const m=/^([a-z]+)(\d)$/.exec(k);return GOODS[m[1]][m[2]][1]};
// ── 겹쳐 입히기 ──
const Doll=(()=>{
 const imgs={},made=new Map();
 const layersOf=([c,...v],seat)=>{if(c>7)return[...(seat>=0?['w_base'+seat]:[]),'npc'+c];const [hat,top,pants,shoes,acc]=v,n=[];if(acc>2)n.push('acc'+acc);seat>=0&&n.push('base'+seat);n.push(shoes<0?'shoes_d'+c:'shoes'+shoes,pants<0?'pants_d'+c:'pants'+pants,top<0?'top_d'+c:'top'+top);n.push(acc>=0&&acc<3?'acc'+acc:'prop_d'+c,'head'+c,hat<0?'hat_d'+c:'hat'+hat);return n.map(k=>'w_'+k)};
 const ready=async n=>{while(!pictures[n])await new Promise(r=>setTimeout(r,80));const i=imgs[n]??=Object.assign(new Image(),{src:pictures[n]});await i.decode();return i};
 function draw(look,seat=0,h=560){
  const id=JSON.stringify([look,seat,h]);
  if(!made.has(id))made.set(id,(async()=>{const l=await Promise.all(layersOf(look,seat).map(ready)),c=document.createElement('canvas');c.height=h;c.width=Math.round(h*.7);const x=c.getContext('2d');x.imageSmoothingQuality='high';for(const i of l)x.drawImage(i,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r));return URL.createObjectURL(b)})().catch(e=>{made.delete(id);throw e}));
  return made.get(id)
 }
 // 비동기로 완성되면 채워 넣는 그림
 let seq_=0;
 const html=(look,seat=0,h=560,cls='',alt='')=>{const id='doll'+(++seq_);draw(look,seat,h).then(u=>{const e=document.getElementById(id);if(e)e.src=u}).catch(()=>{});return `<img id="${id}" class="${cls}" src="${BLANK}" alt="${alt}" draggable="false">`};
 // 이번 판의 말 그림을 자리마다 바꿔 끼운다.
 let now_='';
 async function cast(){
  const looks=G.ps.map((p,i)=>G.scn&&p.look?.[0]>=7?p.look:cleanLook(p.look)||[i%7,-1,-1,-1,-1,-1]),id=JSON.stringify(looks);if(id===now_)return;now_=id;
  const urls=await Promise.all(looks.map((l,i)=>draw(l,i))).catch(()=>null);if(!urls||now_!==id)return;
  urls.forEach((u,i)=>{const old=pictures['pawn'+i];if(old===u)return;pictures['pawn'+i]=u;document.querySelectorAll('img').forEach(e=>{const s=e.getAttribute('src');if(s===old||s===BLANK+'#pawn'+i)e.src=u})});FX.forget?.(urls.map((_,i)=>'pawn'+i))
 }
 return{html,draw,cast}
})();
// ── 캐릭터 고르기 ──
function charPicker(){
 return `<div class="charPick" role="radiogroup" aria-label="내 캐릭터">${CHARS.map((n,i)=>{const ok=Wallet.isOpen(i),on=i===Wallet.char;return `<button type="button" role="radio" aria-checked="${on}" class="${on?'on':''} ${ok?'':'shut'}" ${ok?'':'aria-disabled="true"'} data-char="${i}" onclick="pickChar(${i})">${Doll.html(ok?Wallet.look(i):[i,-1,-1,-1,-1,-1],0,400,'',n)}<b>${n}</b>${ok?'':`<small>${Wallet.goal(i)}</small>`}</button>`}).join('')}</div>`
}
function pickChar(i){
 if(!Wallet.isOpen(i)){toast(`${CHARS[i]} 해금 조건 · ${Wallet.goal(i)}`);return false}
 Wallet.pick(i);SFX.play('select');
 document.querySelectorAll('.charPick button').forEach(b=>{const on=+b.dataset.char===i;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});return true
}
const goldTag=n=>`<span class="gold_"><img src="${art('p_coin')}" alt="골드">${n}</span>`;
// ── 내 상점 ──
const Shop=(()=>{
 let c=0,slot=0,trying=[],from=null;
 const key=(s,v)=>SLOTS[s][0]+v,cart=()=>trying.map((v,s)=>v>=0&&!Wallet.owns(key(s,v))?key(s,v):null).filter(Boolean);
 function open(){
  clearTimeout(timer);if(modal)closeModal(false);screen='shop';document.body.className='inShop';c=Wallet.char;trying=Wallet.wearOf(c);
  root.innerHTML=`<section class="shop"><header class="shopBar"><button class="btn" onclick="Shop.leave()">← 시작 화면</button><h1>내 상점</h1><div id="shopGold">${goldTag(Wallet.gold)}</div></header>
  <div class="shopStage"><div class="shopDoll" id="shopDoll"></div><div class="shopName"><b id="shopName"></b><button class="link" onclick="Shop.reset()">입어 본 옷 되돌리기</button></div><div id="shopChars"></div></div>
  <div class="shopGoods panel"><div class="tabs" id="shopTabs"></div><div class="wares" id="wares"></div><footer id="shopCart"></footer></div></section>`;
  $('shopChars').innerHTML=charPicker().replaceAll('pickChar(','Shop.char(');syncMusic();paint(true);scrollTo(0,0)
 }
 let turn_=0;
 function paint(all){
  const look=[c,...trying],t=++turn_;Doll.draw(look,0,800).then(u=>{if(t!==turn_||screen!=='shop')return;const d=$('shopDoll'),old=d.querySelector('img'),i=new Image();i.src=u;i.alt=CHARS[c];i.draggable=false;i.decode().catch(()=>{}).then(()=>{if(t!==turn_)return;d.replaceChildren(i);if(old&&!matchMedia('(prefers-reduced-motion: reduce)').matches)i.animate([{transform:'scale(.965,1.025)'},{transform:'scale(1.02,.985)',offset:.5},{transform:'none'}],{duration:260,easing:'ease-out'})})});
  $('shopName').textContent=CHARS[c];
  $('shopTabs').innerHTML=SLOTS.map(([,n],i)=>tab(n,`Shop.slot(${i})`,i===slot)).join('');
  $('wares').innerHTML=GOODS[SLOTS[slot][0]].map(([n,p],v)=>{
   const k=key(slot,v),own=Wallet.owns(k),on=trying[slot]===v,[x,y,w,h]=WARE[k],m=Math.max(w,h)*1.12,L=(x+w/2-m/2),T=(y+h/2-m/2);
   return `<button class="ware ${on?'on':''} ${own?'own':''}" aria-pressed="${on}" onclick="Shop.wear(${v})"><span class="wareArt"><img src="${art('w_'+k)}" alt="" draggable="false" style="width:${56000/m}%;left:${-L/m*100}%;top:${-T/m*100}%"></span><b>${n}</b><small>${own?(on?'착용 중':'보유'):goldTag(p)}</small></button>`}).join('');
  const l=cart(),sum=l.reduce((a,k)=>a+priceOf(k),0),lack=sum-Wallet.gold,names=l.map(k=>{const m=/^([a-z]+)(\d)$/.exec(k);return GOODS[m[1]][m[2]][0]});
  $('shopCart').innerHTML=l.length?`<div><b>${names.join(', ')}</b><small>${lack>0?`${lack}골드가 모자랍니다`:'사면 바로 입습니다'}</small></div><button class="btn primary" onclick="Shop.buy()" ${lack>0?'disabled':''}>${goldTag(sum)} 구매</button>`:`<div><small>옷을 누르면 바로 입어 볼 수 있습니다. 가진 옷은 다시 누르면 벗습니다.</small></div>`;
  $('shopGold').innerHTML=goldTag(Wallet.gold)
 }
 // 가진 옷은 바로 저장하고, 사지 않은 옷은 이 화면에서만 입어 본다.
 const keep=()=>{const was=Wallet.wearOf(c);Wallet.put(c,trying.map((v,s)=>v<0||Wallet.owns(key(s,v))?v:was[s]));const b=document.querySelector(`#shopChars [data-char="${c}"] img`);if(b)Doll.draw(Wallet.look(c),0,300).then(u=>b.src=u)};
 return{open,
  refresh(){$('shopGold').innerHTML=goldTag(Wallet.gold);paint()},
  leave(){home()},
  slot(i){slot=i;paint()},
  wear(v){const on=trying[slot]!==v;trying[slot]=on?v:-1;SFX.play(on?'select':'close');keep();paint()},
  reset(){trying=Wallet.wearOf(c);SFX.play('close');paint()},
  char(i){if(!pickChar(i))return;c=i;trying=Wallet.wearOf(c);paint()},
  buy(){const l=cart();if(!Wallet.buy(l))return;SFX.play('coins');keep();paint()}
 }
})();
// 결산 화면의 골드
function goldRecap(){
 if(!G.paid)return '';
 const {at,gold,medal}=G.paid,l=[];l.push([`${at}등`,gold]);if(medal)l.push(['훈장',medal]);
 return `<div class="goldRecap"><h3>받은 골드</h3>${l.map(([n,v])=>`<span>${n} ${goldTag(v?'+'+v:'0')}</span>`).join('')}<span>보유 ${goldTag(Wallet.gold)}</span></div>${G.newChars?.length?`<div class="goldRecap newChars"><h3>새 캐릭터</h3>${G.newChars.map(c=>`<figure>${Doll.html([c,-1,-1,-1,-1,-1],0,400,'',CHARS[c])}<figcaption>${CHARS[c]}<small>${UNLOCK[c].t}</small></figcaption></figure>`).join('')}</div>`:''}`
}
