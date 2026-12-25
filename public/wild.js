"use strict";
// 시나리오 13~18장의 규칙. 백악기에서 살아남는 장은 카드 대신 지도 위를 걸으며 푼다. 이야기는 story.js, 화면은 scenario.js에 있다.
// 상태 s는 {at:내 위치, t:움직인 횟수, step:퀘스트 차례, ...}. next(s,i)가 한 칸 움직인 결과를 s에 적고 일어난 일을 돌려준다.
// 돌려주는 말: 'say:이름' 대사, 'fail:이름' 처음부터 다시, 'done' 퀘스트 하나 끝, 'win' 장 끝
const Wild=(()=>{
 const xy=([c,r])=>[c*138+4,r*96+(c%2?48:0)+40];
 // tiles: [열, 행, 그림, 이름]
 const W={
 // 해가 지기 전에 물, 장작, 먹을 것을 모아 동굴로 간다
 13:{bg:'crday.jpg',tiles:[[0,1,'wreck','불시착한 곳'],[1,0,'fern','고사리밭'],[1,1,'plain','들판'],[2,0,'log','쓰러진 나무'],[2,1,'rock','바위터'],[2,2,'pond','연못'],[3,0,'plain','들판'],[3,1,'tree','소철숲'],[4,0,'cliff','절벽'],[4,1,'cave','동굴'],[1,2,'tree','소철숲']],
  init:()=>({at:0,left:9,got:[]}),
  q:s=>[['해 지기 전에 모으기','고사리밭에서 먹을 것, 쓰러진 나무에서 장작, 연못에서 물을 구하세요.',[s.got.length,3]],['밤을 보낼 곳','오른쪽 끝의 동굴로 들어가세요.',[s.left,null,'해 질 때까지']]],
  next(s,i){const k={1:'food',3:'wood',5:'water'}[i],ev=[];s.left--;if(k&&!s.got.includes(k)){s.got.push(k);ev.push('say:'+k);if(s.got.length===3)ev.push('done')}if(i===9&&s.step===1)return[...ev,'done','win'];if(i===9&&s.step===0)ev.push('say:early');if(s.left<=0)return[...ev,'fail'];return ev},
  mark:(s,i)=>({1:'food',3:'wood',5:'water'}[i]&&s.got.includes({1:'food',3:'wood',5:'water'}[i])?'ok':'')},
 // 도장이 한 칸 뒤에서 따라온다. 랩터 둘이 정해진 길을 돈다
 14:{bg:'crday.jpg',tiles:[[0,1,'cave','동굴'],[1,0,'plain','들판'],[1,1,'fern','고사리밭'],[2,0,'rock','바위터'],[2,1,'plain','들판'],[2,2,'pond','연못'],[3,0,'fern','고사리밭'],[3,1,'plain','들판'],[4,0,'plain','들판'],[4,1,'tree','소철숲'],[4,2,'plain','들판'],[5,0,'beach','강가'],[5,1,'plain','들판'],[6,1,'hill','무리의 언덕']],
  runs:[[4,3,6,7],[9,8,11,12]],
  init:()=>({at:0,baby:0,r:[0,0],drunk:0}),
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
  q:s=>{const w=W[25],h=w.hour(s);const now=`${h>12?'오후 '+(h-12):h===12?'낮 12':'오전 '+h}시`;return[[`${['첫','두','세','네','다섯'][s.day-1]??s.day} 번째 오늘, ${now}`,'한 칸 움직이거나 기다리면 한 시간이 갑니다. 하루 안에 네 사람을 돕고 오후 5시에 은행 앞으로 가세요.',`${now} · 도운 사람 ${s.help.length}/4`,0,1],...w.EV.map(([t,,p],i)=>[s.know.includes(i)?`${t>12?'오후 '+(t-12):t===12?'낮 12':'오전 '+t}시 · ${p}`:'아직 모르는 일','','',s.help.includes(i)?1:0,0])]},
  next(s,i){const w=W[25],h=w.hour(s),ev=[],k=w.EV.findIndex(e=>e[0]===h&&e[1]===i);
   if(k>=0){s.help.push(k);if(!s.know.includes(k))s.know.push(k);ev.push('lit','say:e'+k)}
   if(h>=17){if(i===5&&s.help.length===4)return[...ev,'win'];const no=w.EV.findIndex((_,x)=>!s.know.includes(x));if(no>=0)s.know.push(no);Object.assign(s,{t:0,at:0,help:[],day:s.day+1});ev.push('day'+(no>=0?':'+no:''))}
   return ev},
  tag:(s,i)=>{const l=W[25].EV.map((e,k)=>[...e,k]).filter(e=>e[1]===i&&s.know.includes(e[3])).map(e=>`${e[0]>12?e[0]-12:e[0]}시`);return i===5?'5시':l.join(', ')},wait:1} };
 const memo={},near_=n=>memo[n]??=(p=>p.map((a,i)=>p.map((_,j)=>j).filter(j=>j!==i&&Math.hypot(p[j][0]-a[0],p[j][1]-a[1])<150)))(W[n].tiles.map(xy));
 function map(n){const p=W[n].tiles.map(xy);return{w:Math.max(...p.map(a=>a[0]))+204,h:Math.max(...p.map(a=>a[1]))+264,tiles:W[n].tiles.map((t,i)=>[...p[i],'cr_'+t[2],t[3]]),near:near_(n),at:0}}
 // 한 칸 움직인 결과. 실패하면 s는 그대로 두지 않으므로 부르는 쪽에서 새로 시작한다
 // i가 -1이면 ‘시간 바꾸기’나 ‘되감기’
 function move(n,s,i,rnd){if(i===-1){const ev=W[n].flip(s);return ev}s.from=s.at;s.at=i;s.t++;const ev=W[n].next(s,i,rnd);for(const e of ev)if(e==='done')s.step++;return ev}
 const init=n=>({t:0,step:0,...W[n].init()}),can=(n,s)=>{const l=[...near_(n)[s.at].filter(i=>!W[n].gone?.(s,i)),...(W[n].wait?[s.at]:[])];return W[n].can?W[n].can(s,l):l};
 // 다음 한 수: 칸 번호, -1은 ‘시간 바꾸기·되감기’, 'reset'은 처음부터, null은 오늘은 늦음
 function hint(n,s){
  if(n===24)return echoHint(s);
  const q=[[s,null]],seen=new Set();
  for(let h=0;h<q.length&&h<60000;h++){const[a,f]=q[h];for(const i of[...can(n,a),...(W[n].flip?[-1]:[])]){const z=JSON.parse(JSON.stringify(a)),ev=move(n,z,i),g=f??i;if(ev.includes('win'))return g;if(ev[0]==='deny'||ev.some(e=>e.startsWith('day')))continue;const k=JSON.stringify({...z,from:0,t:n===25?z.t:0});if(!seen.has(k)){seen.add(k);q.push([z,g])}}}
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
 return{W,map,move,init,can,hint,near:near_,LIST:Object.keys(W).map(Number)}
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
    say:{[c_.HEOM]:'나한테 오는 편지엔 늘 빵가루가 묻는데, 이번 건 아니래. 우표는 두 장이었어.',[c_.BAL]:'기름때요? 그건 제 거 아니에요! 우표는 한 장이었고요.',[c_.OH]:'제 편지는 티끌 하나 없이 깨끗할 겁니다.',[c_.SEO]:'저는 남는 거 주세요. 배달하는 사람이 먼저 고르면 안 되죠.'}},
   {who:[c_.LARK,c_.DIV,c_.TAN,c_.KIM],env:{r:['봉투가 두껍다','바닷물 자국'],b:['봉투가 얇다','바닷물 자국'],g:['봉투가 두껍다','한쪽이 구겨졌다'],y:['봉투가 얇다','한쪽이 구겨졌다']},ans:{[c_.LARK]:'b',[c_.DIV]:'g',[c_.TAN]:'r',[c_.KIM]:'y'},
    say:{[c_.LARK]:'바닷물이 묻은 것이 내 편지다.',[c_.DIV]:'내 건 두툼해! 할 말이 많은 친구거든!',[c_.TAN]:'구겨진 건 내 편지가 아니야. 내 서류는 늘 반듯하다.',[c_.KIM]:'제 거랑 라크 씨 거랑 두께가 똑같대요.'}},
   {who:[c_.ROB,c_.KANG,c_.PARK,c_.KWAK],lie:1,env:{r:['우표 세 장','바닷물 자국'],b:['우표 한 장','바닷물 자국'],g:['우표 세 장','빵가루가 묻었다'],y:['우표 한 장','빵가루가 묻었다']},ans:{[c_.ROB]:'g',[c_.KANG]:'y',[c_.PARK]:'b',[c_.KWAK]:'r'},
    say:{[c_.ROB]:'제 편지에는 우표가 세 장 붙어 있습니다.',[c_.KANG]:'제 건 빵가루가 묻어 있었습니다. 점심때 받았거든요.',[c_.PARK]:'파란 인장이었던 것 같아요. 졸면서 봤지만요.',[c_.KWAK]:'내 거엔 강 차장 거랑 같은 게 묻었어. 그거, 뭐더라.'}}]},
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
   note:(s,ev)=>ev==='wrong'?`네 통 가운데 ${s.last}통만 주인이 맞습니다.`:ev==='deny'?(Object.keys(s.to).length<4&&s.sel==null?'먼저 봉투를 고르세요.':''):s.lie&&!s.tries&&!Object.keys(s.to).length?'네 사람 가운데 한 명은 잘못 기억하고 있습니다.':'',ctl:()=>[['go','편지 건네기','primary']]},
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
 return{K,LV,V,rng}
})();
