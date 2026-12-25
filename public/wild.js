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
 };
 const memo={},near_=n=>memo[n]??=(p=>p.map((a,i)=>p.map((_,j)=>j).filter(j=>j!==i&&Math.hypot(p[j][0]-a[0],p[j][1]-a[1])<150)))(W[n].tiles.map(xy));
 function map(n){const p=W[n].tiles.map(xy);return{w:Math.max(...p.map(a=>a[0]))+204,h:Math.max(...p.map(a=>a[1]))+264,tiles:W[n].tiles.map((t,i)=>[...p[i],'cr_'+t[2],t[3]]),near:near_(n),at:0}}
 // 한 칸 움직인 결과. 실패하면 s는 그대로 두지 않으므로 부르는 쪽에서 새로 시작한다
 function move(n,s,i,rnd){s.from=s.at;s.at=i;s.t++;const ev=W[n].next(s,i,rnd);for(const e of ev)if(e==='done')s.step++;return ev}
 const init=n=>({t:0,step:0,...W[n].init()}),can=(n,s)=>[...near_(n)[s.at].filter(i=>!W[n].gone?.(s,i)),...(W[n].wait?[s.at]:[])];
 return{W,map,move,init,can,near:near_,LIST:Object.keys(W).map(Number)}
})();
