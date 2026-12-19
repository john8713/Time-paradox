"use strict";
let G;
const seq=(n,a=0)=>Array.from({length:n},(_,i)=>a+i),random=n=>Math.floor(Math.random()*n);
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function remove(a,v){let i=a.indexOf(v); if(i<0)throw Error('missing '+v); a.splice(i,1);return v}
const P=i=>G.ps[i],E=i=>G.es[i],now=()=>P(G.turn),pending=()=>G.queue[0],actor=()=>P(pending()?.who??G.turn),key=i=>D[i]?.key,has=(p,k)=>p.hand.find(c=>key(c)===k),
ename=i=>eraNames[i+8*Number(E(i).alt)],places='의회 요새 시장 농장 연구소 학교 신전 극장 숲 광산'.split(' '),fields='권력 경제 발전 정신 환경'.split(' '),
place=t=>t?places[t.id%5*2+Math.floor(t.id/5)%2]:'중앙',direction=['위','오른쪽 위','오른쪽 아래','아래','왼쪽 아래','왼쪽 위','중앙'],tile=(e,x)=>E(e).tiles[x],loc=(e,x)=>x===6?'중앙':direction[x]+' · '+place(tile(e,x)),adj=(a,b)=>a!==b&&(a===6||b===6||[1,5].includes(Math.abs(a-b))),
list=(p,e)=>E(e).tiles.filter(t=>t.owner===p.id),domains=p=>G.es.filter(e=>e.king===p.id),owned=p=>G.es.flatMap(e=>list(p,e.id)),alive=p=>!p.lost,
blocked=(p,e,x)=>x!==6&&tile(e,x).block!=null&&tile(e,x).block!==p.id,
freeTile=()=>({id:G.pool.pop(),owner:-1,v:0,guard:[]});
function log(s){G.log.unshift([G.round,s]);if(G.log.length>500)G.log.pop()}
const botNames=['AI 아틀라스','AI 셀레네','AI 오리온','AI 이리스'];
function nextBotName(names){return botNames.find(name=>!names.includes(name))}
function fresh(names,solo,aiSeats=null){
 let n=names.length,goals=shuffle(seq(8,132)),lead=random(n);
 G={solo,round:1,serial:0,lead,turn:lead,step:0,log:[],deck:shuffle(seq(120).concat(seq(16,144))),dis:[],changes:shuffle(seq(12,120)),used:[],pool:shuffle(seq(60)),common:140+random(4),legacy:0,first:-1,lostFirst:-1,queue:[],done:false,
 es:seq(8).map(id=>({id,tiles:[],alt:false,seen:[],king:-1})),
 ps:names.map((name,i)=>({id:i,name,ai:aiSeats?!!aiSeats[i]:solo&&i!==0,money:15+(i-lead+n)%n,dirt:0,hand:[],goal:goals.pop(),e:7,x:6,lost:0,next:[],lock:[],shield:false}))};
 for(let p of G.ps) p.hand=[68,110].map(k=>remove(G.deck,G.deck.find(c=>key(c)===k)));
 G.ps.forEach(p=>draw(p,3));openEra(7);reveal();startTurn()
}
function openEra(e){E(e).tiles=seq(6).map(freeTile);log(ename(e)+' 공개')}
function reveal(){let a=G.es.filter(e=>!e.tiles.length);if(a.length)openEra(a[random(a.length)].id)}
function deal(){if(!G.deck.length)G.deck=shuffle(G.dis.splice(0));return G.deck.pop()}
function draw(p,n){for(let i=0;i<n;i++){let c=deal();if(c!=null)p.hand.push(c)}}
function use(p,c){G.dis.push(remove(p.hand,c))}
function decay(t){if(t.v<=0){t.v=0;t.owner=-1;t.guard=[]}}
function dirt(p,n){p.dirt=Math.max(0,p.dirt+n)}
function startTurn(){
 G.serial++;let p=now();G.ap=3;G.bonus=false;p.shield=false;p.lock=p.next;p.next=[];
 for(let e of G.es)for(let t of e.tiles){if(t.block===p.id)delete t.block;if(t.owner===p.id)t.guard=t.guard.filter(k=>k!==56)}
 if(p.lock.includes(13))G.ap--;
 if(p.lost===2){p.lost=1;G.ap=0;log(p.name+' · 시간미아로 한 차례 휴식');return}
 if(p.lost===1){returnPast(p)}
 log((p.name==='나'?'내':p.name+'의')+' 차례 · '+ename(p.e))
}
function returnPast(p){
 let dst=G.es.filter(e=>e.tiles.length&&e.id<p.e).at(-1);p.e=dst?.id??7;p.x=6;p.lost=0;log(p.name+' · '+ename(p.e)+' 중앙으로 복귀')
}
function finish(){
 let n=G.ps.length;
 if(++G.step===2*n){
 if(G.round===8){G.done=true;log('8라운드 종료');return}
 G.step=0;for(let p of G.ps)draw(p,1);
 let order=seq(n).map(i=>P((G.lead+i)%n)).filter(alive);
 G.lead=order.sort((a,b)=>b.e-a.e||a.money-b.money)[0]?.id??G.lead;
 G.round++;reveal()
 }
 G.turn=(G.lead+G.step)%n;startTurn()
}
function check(){
 for(let e of G.es){
 if(!e.tiles.length)continue;
 let king=e.king;if(king>=0&&list(P(king),e.id).length>=3)continue;
 let p=G.ps.find(o=>list(o,e.id).length>=3);
 e.king=p?.id??-1;
 if(king>=0)log(P(king).name+' · '+ename(e.id)+' 지배권 상실');
 if(!p)continue;
 dirt(p,3);log(p.name+' · '+ename(e.id)+' 지배! 오염 +3');
 if(e.id===7||e.seen.includes(e.alt))continue;
 e.seen.push(e.alt);
 let cards=seq(2).map(()=>{if(!G.changes.length)G.changes=shuffle(G.used.splice(0));return G.changes.pop()});
 G.queue.push({kind:'change',who:p.id,from:e.id,cards})
 }
}
function stats(p){
 let counts=G.es.map(e=>list(p,e.id).length),tiles=owned(p),r=tiles.length,d=domains(p).length,col=seq(5).map(i=>tiles.filter(t=>t.id%5===i).length),best=Math.max(...col),colors=col.filter(Boolean).length;
 let goal=[d>=2,domains(p).some(e=>e.id<3),colors===5,counts.filter(Boolean).length>=4,tiles.filter(t=>t.v>=6).length>=2,d>=1&&p.dirt<=2,counts[7]>=2&&r-counts[7]>=3,best>=3][p.goal-132],
 mission=[counts.filter(n=>n>=2).length>=2,r>=3&&p.dirt<=3,colors>=4,domains(p).some(e=>e.id<7)][G.common-140];
 return {p,r,d,best,goal,mission,col}
}
function rank(){
 let a=G.ps.map(stats);
 for(let s of a){
 let badges=[G.first===s.p.id,G.lostFirst===s.p.id,s.r===Math.max(...a.map(t=>t.r)),s.best===Math.max(...a.map(t=>t.best))];
 s.badges=badges;s.total=s.r+s.d*5+8*s.goal+5*s.mission+3*badges.filter(Boolean).length
 }
 return a.sort((a,b)=>b.total-a.total||b.d-a.d||b.r-a.r)
}
function combos(xs,max){let out=[];function walk(a,i){if(a.length)out.push(a);if(a.length<max)for(let j=i;j<xs.length;j++)walk(a.concat(xs[j]),j+1)}walk([],0);return out}
function warps(p,card){
 let k=key(card),a=[],normal=card==null||k>=68||k===31,gate=k===68?card:has(p,68);
 if(p.lock.includes(9)||(p.dirt>=4&&k!==31)||normal&&gate==null)return a;
 for(let e of G.es){
 let to=e.id;if(!e.tiles.length||to===p.e||k===28&&to>=p.e||k===29&&to!==7)continue;
 let cost=Math.max(0,p.e-to);if(k===28)cost=Math.ceil(cost/2);if(k===30)cost=0;
 if(cost>p.money)continue;
 let coords=normal?p.hand.filter(c=>key(c)===94+2*to||key(c)===110):[null];
 if(k>=94)coords=coords.filter(v=>v===card);
 for(let coord of coords.filter((v,i)=>i===coords.findIndex(u=>key(u)===key(v)))){
 a.push({type:'warp',to,cost,card:normal&&k!==31?undefined:card,gate:normal?gate:null,coord,label:ename(to)+' · 토큰 '+cost+'개'+(normal?' / '+D[coord].name:'')})
 }
 }
 return a
}
function bid(p,x,c){
 let t=tile(p.e,x),mine=t?.owner===p.id;
 if(!t||p.dirt>=7||!mine&&t.guard.includes(56))return;
 let mult=key(c)===36?2:1,min=mine?1:Math.floor(t.v/mult)+1,max=Math.min(p.money,mult===2?5:Infinity);
 if(max<min)return;
 return {type:'bid',card:c,x,min,max,n:min,mult,label:loc(p.e,x)+' · '+(mine?'강화':'투자')+' '+min+'개부터'}
}
function moves(p=now()){
 if(!G.ap||p.lost)return [];
 let a=[],x=p.x;
 for(let j=0;j<=6;j++)if(!p.lock.includes(14)&&adj(x,j)&&!blocked(p,p.e,j))a.push({type:'move',x:j,label:loc(p.e,j)});
 let b=bid(p,x);if(b)a.push(b);
 if(!p.lock.includes(15))a.push({type:'money',label:'토큰 +3'});
 if(G.deck.length||G.dis.length)a.push({type:'draw',label:'카드 +2'});
 if(p.dirt)a.push({type:'clean',label:'정화 −2'});
 return a.concat(warps(p))
}
function plays(c){
 let p=now(),e=E(p.e),x=p.x,t=e.tiles[x],k=key(c),a=[],mine=list(p,p.e),isMine=t?.owner===p.id;
 if(!G.ap||p.lost||!p.hand.includes(c)||k>=45&&k<56||p.dirt>=7&&([27,32,33,34,35,36,37,38,57].includes(k)))return [];
 if(k>=68||k>=28&&k<=31)return warps(p,c);
 let add=(label,o={})=>a.push({type:'card',card:c,label,...o});
 let opp=G.ps.filter(q=>q!==p&&alive(q)&&q.e===p.e),targets=seq(6).filter(j=>e.tiles[j].owner>=0&&e.tiles[j].owner!==p.id&&!e.tiles[j].guard.includes(56));
 if(k<=8){
 if(k===3){for(let xs of combos(targets,3))add(xs.map(j=>loc(p.e,j)).join(' / '),{xs});return a}
 for(let j of targets){
 let u=e.tiles[j];
 if(k===4&&x!==j||k===5&&u.owner!==e.king||k>=6&&u.id%5!==8-k)continue;
 add(loc(p.e,j)+' · '+P(u.owner).name+' '+u.v,{xs:[j]})
 }
 }else if(k===10){for(let j of seq(6))if(e.tiles[j].block==null&&!e.tiles[j].guard.includes(56))add(loc(p.e,j),{x:j})}
 else if(k<20){
 for(let q of opp){
 if(k===11&&q.x===6||k===13&&q.robbed===G.round||k===16&&!q.money||k===17&&!q.hand.length||q.next.includes(k))continue;
 if(k===12){for(let j of seq(7))if(adj(q.x,j)&&!blocked(q,p.e,j))add(q.name+' · '+loc(q.e,j),{q:q.id,x:j});continue}
 let max=k===16?Math.min(3,q.money):k===18?Math.min(p.dirt+1,2):1;
 add(q.name,{q:q.id,min:1,max,n:max})
 }
 }else if(k===24||k===56||k===59){
 for(let j of seq(6)){let u=e.tiles[j];if(u.owner===p.id&&!u.guard.includes(k))add(loc(p.e,j)+' · '+u.v,{x:j,...(k===24?{min:1,max:u.v,n:u.v}:{})})}
 }else if(k===26||k===27){
 for(let j of seq(7))if(!p.lock.includes(14)&&x!==j&&!blocked(p,p.e,j)){
 if(k===26)add(loc(p.e,j),{x:j});else{let b=bid(p,j,c);if(b)a.push(b)}}
 }else if(k===36){let b=bid(p,x,c);if(b)a.push(b)}
 else if(k===37){
 for(let i of seq(6))for(let j of seq(6))if(i!==j&&e.tiles[i].owner===p.id&&e.tiles[j].owner===p.id)add(loc(p.e,i)+' → '+loc(p.e,j),{x:i,to:j,n:1,min:1,max:e.tiles[i].v})
 }else if(k===38){
 if(t&&targets.includes(x)&&t.v<=5)a.push({type:'bid',card:c,x,n:0,fixed:t.v+1,label:loc(p.e,x)+' · 영향력 '+(t.v+1)})
 }else{
 if([32,33,57].includes(k)&&!isMine||k===57&&t.guard.includes(k)||k===34&&!mine.length||k===35&&t?.owner!==-1||(k===39||k===40)&&G.bonus||k===40&&p.money<2||k===44&&!G.deck.length||k===58&&p.shield)return a;
 add(D[c].name+' 사용')
 }
 return a
}
function execute(a){
 let p=now(),e=E(p.e),t=e.tiles[p.x],c=a.card,k=key(c),u=e.tiles[a.x],q=P(a.q),name=p.name+' · ';
 if(a.type==='end'){finish();return}
 G.ap--;
 if(c!=null){use(p,c);log(name+D[c].name);dirt(p,D[c].dirt)}
 switch(a.type){
 case 'move':p.x=a.x;log(name+loc(p.e,a.x)+' 이동');break;
 case 'money':p.money+=3;log(name+'토큰 +3');break;
 case 'clean':dirt(p,-2);log(name+'정화 −2');break;
 case 'draw':draw(p,2);log(name+'카드 2장 뽑기');break;
 case 'warp':
 if(a.gate!=null){use(p,a.gate);use(p,a.coord)}
 if(c==null)dirt(p,1);p.money-=a.cost;p.e=a.to;p.x=6;
 log(name+ename(a.to)+' 워프 · 토큰 −'+a.cost);
 if(p.e===7&&G.legacy){p.money+=G.legacy;log(name+'보급 +'+G.legacy);G.legacy=0}break;
 case 'bid':{
 if(k===27)p.x=a.x;
 let v=a.fixed??a.n*a.mult;
 p.money-=a.n;
 log(name+loc(p.e,a.x)+' · 영향력 '+v+' 투자');
 if(u.owner<0||u.owner===p.id){u.owner=p.id;u.v+=v}
 else G.queue.push({kind:'bid',who:u.owner,by:p.id,x:a.x,v,e:p.e});break
 }
 case 'card':
 if(k<=8){
 for(let j of a.xs){let r=e.tiles[j],loss=[r.v,Math.ceil(r.v/2),4,2,6,5,5,5,5][k];
 G.queue.push({kind:'hit',who:r.owner,by:p.id,k,x:j,e:p.e,loss:Math.min(r.v,loss),group:G.serial+'-'+G.log.length})}
 }else if(k===10){
 let id=u.owner>=0&&u.owner!==p.id?u.owner:G.ps.find(o=>o.id!==p.id&&o.e===p.e&&o.x===a.x&&alive(o))?.id;
 if(id==null)u.block=p.id;else G.queue.push({kind:'hit',who:id,by:p.id,k,x:a.x,e:p.e})
 }else if(k<=19){
 G.queue.push({kind:'hit',who:q.id,by:p.id,k,x:a.x,e:p.e,n:a.n});
 if(k===13)q.robbed=G.round
 }else switch(k){
 case 20:p.money+=8;break;
 case 21:p.money+=5;break;
 case 22:p.money+=Math.min(8,owned(p).length);break;
 case 23:p.money+=Math.min(12,4*domains(p).length);break;
 case 24:p.money+=a.n;u.v-=a.n;decay(u);break;
 case 25:G.queue.push({kind:'pick',who:p.id,cards:seq(5).map(deal).filter(v=>v!=null),left:2});break;
 case 26:p.x=a.x;break;
 case 32:case 33:t.v+=k===32?5:8;break;
 case 34:list(p,p.e).forEach(r=>r.v+=2);break;
 case 35:t.owner=p.id;t.v=4;break;
 case 37:u.v-=a.n;decay(u);e.tiles[a.to].v+=a.n;break;
 case 39:case 40:if(k===40)p.money-=2;G.ap+=2;G.bonus=true;break;
 case 41:dirt(p,-4);break;
 case 42:p.dirt=0;break;
 case 43:p.money+=Math.min(10,p.dirt-1);break;
 case 44:G.queue.push({kind:'search',who:p.id});break;
 case 56:case 59:u.guard.push(k);break;
 case 57:t.v+=3;t.guard.push(k);break;
 case 58:p.shield=true;break;
 }
 }
 check();settle()
}
function reaction(t,p){
 let k=t.k,opts=[];
 for(let c of p.hand){
 let b=key(c),max=1;
 if(t.kind==='bid'){
 if(b===47&&p.money&&p.dirt<7)max=Math.min(5,p.money);
 else if(!(b===48&&p.dirt<7||b===55&&tile(t.e,t.x).v<t.v))continue
 }else if(t.kind==='lost'){if(b!==53)continue}
 else if(t.kind==='hit'){
 if(t.used||t.noDefense)continue;
 if(!(b===45||b===46&&k>=9&&k!==10&&!(k===11&&P(t.by).x===6||k===16&&!P(t.by).money||k===17&&!P(t.by).hand.length||k===12&&(!adj(P(t.by).x,t.x)||blocked(P(t.by),t.e,t.x)))||b===49&&k<=8||b===50&&k===16||b===51&&k===17||b===52&&k>=18||b===54&&[9,10,11,12,14].includes(k)))continue
 }else continue;
 opts.push({card:c,min:1,max,n:max,label:D[c].name})
 }
 return opts
}
function changeOptions(t){
 let a=[];
 for(let c of t.cards){
 let k=key(c);
 for(let e of G.es){
 if(e.id<=t.from||k!==130&&e.id===7||k===130&&e.id!==7)continue;
 let open=!!e.tiles.length;
 if((k===120&&open)||(k===122&&!open)||(k===124&&open&&e.alt)||(k===126&&!open)||k===130)
 a.push({card:c,e:e.id,label:ename(e.id)+(open?'':' (미공개)')+([120,122,124].includes(k)?' → '+eraNames[e.id+(e.alt?0:8)]:'')});
 if(k===128&&open)for(let xs of combos(seq(6).filter(x=>e.tiles[x].owner<0),2))a.push({card:c,e:e.id,xs,label:ename(e.id)+' · '+xs.map(x=>loc(e.id,x)).join(', ')})
 }
 }
 return a.length?a:[{pass:true,label:'가능한 대상 없음 · 개변 종료'}]
}
function choices(t=pending()){
 let p=P(t.who);
 if(t.kind==='change')return changeOptions(t);
 if(['pick','search','discard'].includes(t.kind))return (t.cards??(t.kind==='discard'?p.hand:G.deck)).map(c=>({card:c,label:D[c].name}));
 return [...reaction(t,p),{pass:true,label:'방어하지 않기'}]
}
function resolve(t,a){
 let p=P(t.who),c=a.card,b=key(c),k=t.k,s=P(t.by),u=E(t.e)?.tiles[t.x];
 if(t.kind==='discard'){use(p,c);return}
 if(t.kind==='search'){p.hand.push(remove(G.deck,c));shuffle(G.deck);return}
 if(t.kind==='pick'){
 p.hand.push(remove(t.cards,c));if(--t.left&&t.cards.length)G.queue.unshift(t);else G.deck.unshift(...t.cards);return
 }
 if(t.kind==='change'){
 G.used.push(...t.cards);
 if(a.pass){log('개변할 대상 없음');return}
 if(G.first<0)G.first=p.id;
 let e=E(a.e);log(p.name+' · '+D[c].name+' / '+ename(a.e));
 if(b===130)G.legacy+=3;
 else if(b===126)openEra(a.e);
 else if(b===128){for(let j of a.xs){let old=e.tiles[j];e.tiles[j]=freeTile();if(old.block!=null)e.tiles[j].block=old.block;G.pool.unshift(old.id)}shuffle(G.pool)}
 else{
 e.alt=!e.alt;
 if(e.tiles.length){
 for(let r of e.tiles)G.pool.push(r.id);shuffle(G.pool);e.king=-1;openEra(e.id);
 for(let i of seq(G.ps.length)){let o=P((G.turn+i)%G.ps.length);if(o.e===e.id&&alive(o))G.queue.push({kind:'lost',who:o.id,e:e.id})}
 }}
 return
 }
 if(c!=null){use(p,c);dirt(p,D[c].dirt);log(p.name+' · '+D[c].name)}
 if(t.kind==='lost'){
 if(b===53)returnPast(p);else {if(G.lostFirst<0)G.lostFirst=p.id;p.lost=2;log(p.name+' · 시간미아가 됨')}return
 }
 if(t.kind==='bid'){
 if(b===47){p.money-=a.n;u.v+=a.n}
 if(b===48)u.v+=5;
 if(t.v>u.v){
 if(b===55)p.money+=Math.floor(u.v/2);
 u.owner=s.id;u.v=t.v;u.guard=[];log(s.name+' · '+place(u)+' 탈취 성공')
 }else log(p.name+' · '+place(u)+' 방어 성공');
 return
 }
 if(t.group&&c!=null)for(let z of G.queue)if(z.group===t.group&&z.who===t.who)z.used=true;
 if([45,50,51,52,54].includes(b)){if(b===45&&t.group)G.queue=G.queue.filter(z=>z.group!==t.group||z.who!==t.who);return}
 if(b===46){[s,p]=[p,s];if(k>=18&&p.shield)return}
 if(k<=8){let loss=b===49?Math.floor(t.loss/2):t.loss;u.v-=loss;decay(u);log(p.name+' · '+place(u)+' 영향력 −'+loss)}
 else if(k===10)u.block=s.id;
 else if(k===11||k===12)p.x=k===11?6:t.x;
 else if(k===16){let n=Math.min(t.n,p.money);p.money-=n;s.money+=n}
 else if(k===17){if(p.hand.length)use(p,p.hand[random(p.hand.length)])}
 else if(k===18){let n=Math.min(t.n,s.dirt);dirt(p,n);dirt(s,-n)}
 else if(k===19)dirt(p,3);
 else p.next.push(k)
}
function settle(){
 for(;;){
 let t=pending();
 if(!t){let p=G.ps.find(o=>o.hand.length>8);if(p)G.queue.push({kind:'discard',who:p.id});return}
 if(!['bid','hit','lost'].includes(t.kind))return;
 let p=P(t.who),u=E(t.e)?.tiles[t.x];
 if(t.kind==='hit'){
 let g=t.k<=8||t.k===10?u.guard:[];
 let k=g.includes(57)?57:t.k<=8&&g.includes(59)?59:null;
 if(k||g.includes(56)||p.shield&&t.k>=18){if(k)remove(g,k);log(p.name+' · 사전 방어로 무효화');G.queue.shift();continue}
 }
 if(reaction(t,p).length)return;
 resolve(G.queue.shift(),{pass:true});check()
 }
}
function act(a){
 if(G.done)return;
 if(pending()){resolve(G.queue.shift(),a);check();settle()}
 else {execute(a);settle()}
}

function bot(){
 let p=actor(),t=pending(),pick=arr=>arr.sort((a,b)=>b.score-a.score)[0],best=(arr,fn)=>pick(arr.map(a=>({...a,score:fn(a)+Math.random()*.2})));
 function value(c){let k=key(c);if(k>=94)return k===110?6:2;if(k===68)return 5;
 return [0,20,25,27,30,33,35,38,39,41,42,44,45,48,56].includes(k)?9:[10,14,15,24,37,50,51].includes(k)?1:4}
 if(t){
 let a=choices();
 if(t.kind==='change')return best(a,z=>{if(z.pass)return 0;let e=E(z.e);
 if([120,124].includes(key(z.card)))return 5+e.tiles.filter(u=>u.owner>=0).length-list(p,z.e).length*5+G.ps.filter(q=>alive(q)&&q.e===z.e).length*2;
 return key(z.card)===130?2:1});
 if(['pick','search','discard'].includes(t.kind))return best(a,z=>value(z.card)*(t.kind==='discard'?-1:1));
 return best(a,z=>{let k=key(z.card);if(z.pass)return 0;
 if(t.kind==='bid'){let n=t.v-tile(t.e,t.x).v;if(k===47){z.n=Math.min(n,z.max);return n<=z.max?9:-1}return k===55?4:n<=5?8:1}
 return k===46&&p.dirt<3?11:k===45?8:k===49?3:9})
 }
 if(!G.ap)return {type:'end'};
 let e=E(p.e),here=list(p,p.e).length;
 function tileScore(j){let u=e.tiles[j];if(!u)return 0;
 if(u.owner===p.id)return 2;
 if(u.guard.includes(56))return -3;
 let n=10+(u.owner<0?0:4)+(here===2?6:0)+(e.king===u.owner&&u.owner>=0?3:0)-u.v*.55;
 if(p.goal===134&&!owned(p).some(t=>t.id%5===u.id%5))n+=4;
 if(p.goal===139)n+=owned(p).filter(t=>t.id%5===u.id%5).length*1.5;
 return n}
 return best(moves().concat(p.hand.flatMap(plays)),a=>{
 let k=key(a.card),u=e.tiles[a.x],need=p.money<3;
 if(a.type==='bid'){
 if(a.min){a.n=Math.min(a.max,a.min+(a.min===1&&p.money>6&&u.owner!==p.id?1:0))}
 if(u.owner===p.id)return u.v<6&&p.goal===136&&a.max+u.v>=6?(a.n=6-u.v,15):u.v<3&&p.money>=4?4:0;
 return tileScore(a.x)+5+(k===38?4:0)
 }
 if(a.type==='money')return !p.money?17:need?10:3;
 if(a.type==='clean')return p.dirt>=7?24:p.dirt>=4&&here>=3?12:p.dirt>=3?5:0;
 if(a.type==='draw')return p.hand.length<=2?5:1;
 if(a.type==='move'||k===26)return a.x===6?1:tileScore(a.x)-(need&&u.v>=p.money?7:0);
 if(a.type==='warp'){
 let dst=list(p,a.to).length,opp=G.ps.filter(q=>q.e===a.to&&alive(q)).length;
 return (here>=3||!e.tiles.some(u=>u.owner!==p.id&&u.v<p.money)?14:here===2?-2:3)+dst*2-(dst>=3?20:0)-opp-a.cost*.45+(p.goal===133&&a.to<3?5:0)+(p.goal===135&&!dst?3:0)-(a.cost>=p.money?6:0)
 }
 if(k<=8)return Math.min(19,a.xs.reduce((s,j)=>s+Math.min(e.tiles[j].v,[50,3,4,2,6,5,5,5,5][k])+3+(e.tiles[j].owner===e.king?3:0),0));
 if(k<20)return [13,16,18,19].includes(k)?8:3;
 if(k<=23)return (need?11:3)+[8,5,Math.min(8,owned(p).length),domains(p).length*4][k-20];
 if(k===24||k===37)return -5;
 if(k===25||k===44)return 7;
 if(k===32||k===33||k===57)return e.tiles[p.x].v<5?9:1;
 if(k===34)return here*3;
 if(k===35)return 18;
 if(k===39||k===40)return 23;
 if(k===41||k===42)return p.dirt>=4?26:0;
 if(k===43)return p.dirt*1.6;
 if(k===56||k===59)return here>=3?6:2;
 return 1
 })
}

