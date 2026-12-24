// 아이디 하나를 맡는 Durable Object. 골드, 의상, 훈장, 시나리오 기록을 저장한다.
// 비밀번호는 브라우저에서 PBKDF2로 바꾼 값만 받고, 그 값도 소금을 섞어 해시로만 보관한다.
import {DurableObject} from 'cloudflare:workers';

const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const some=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const same=(a,b)=>{const e=new TextEncoder(),x=e.encode(a),y=e.encode(b);return x.length===y.length&&crypto.subtle.timingSafeEqual(x,y)};
const TRIES=8,REST=5*60000,DEVICES=10;
const no=(status,error)=>({status,error});

export class PlayerRecord extends DurableObject{
 // 요청을 하나씩 차례로 처리해야 두 기기가 같은 순간에 저장해도 덮어쓰지 않는다.
 run(m){return this.ctx.blockConcurrencyWhile(()=>this.work(m).catch(e=>{console.error(e);return no(500,'계정 서버에서 오류가 났습니다. 잠시 뒤에 다시 해 주세요.')}))}
 async work(m){
  const db=this.ctx.storage;let user=await db.get('user');
  if(m.kind==='up'||m.kind==='in'){
   if(typeof m.key!=='string'||!/^[a-f0-9]{64}$/.test(m.key))return no(400,'비밀번호를 확인하세요.');
   if(m.kind==='up'){
    if(user)return no(409,'이미 있는 아이디입니다. 다른 아이디를 쓰거나 로그인하세요.');
    const salt=some(16);user={salt,hash:await sha(salt+m.key),made:Date.now(),tokens:[]}
   }else{
    const bad=await db.get('bad')||{n:0,at:0};
    if(bad.n>=TRIES&&Date.now()-bad.at<REST)return no(429,'시도가 너무 많습니다. 5분 뒤에 다시 해 주세요.');
    if(!user)return no(401,'아이디나 비밀번호가 맞지 않습니다.');
    if(!same(await sha(user.salt+m.key),user.hash)){
     await db.put('bad',{n:Date.now()-bad.at<REST?bad.n+1:1,at:Date.now()});
     return no(401,'아이디나 비밀번호가 맞지 않습니다.')
    }
    if(bad.n)await db.delete('bad')
   }
   const token=some(32);user.tokens=[...user.tokens,await sha(token)].slice(-DEVICES);
   await db.put('user',user);return{status:200,token}
  }
  const mark=typeof m.token==='string'&&m.token.length===64?await sha(m.token):'';
  if(!user||!mark||!user.tokens.includes(mark))return no(401,'로그인이 만료되었습니다. 다시 로그인해 주세요.');
  if(m.kind==='out'){user.tokens=user.tokens.filter(t=>t!==mark);await db.put('user',user);return{status:200}}
  const save=await db.get('save')||{rev:0,data:null};
  if(m.kind==='load')return{status:200,...save};
  if(m.kind==='save'){
   if(typeof m.data!=='string'||m.data.length>16000)return no(400,'저장할 수 없는 기록입니다.');
   try{const d=JSON.parse(m.data);if(!d||typeof d!=='object'||Array.isArray(d))throw 0}catch{return no(400,'저장할 수 없는 기록입니다.')}
   if(m.rev!==save.rev)return{status:409,...save};
   await db.put('save',{rev:save.rev+1,data:m.data});return{status:200,rev:save.rev+1}
  }
  return no(400,'잘못된 요청입니다.')
 }
}
