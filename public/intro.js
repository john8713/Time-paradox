"use strict";
// 게임을 열면 보드게임 상자가 열리고 시작 화면이 나온다. 같은 탭에서 새로고침하면 다시 틀지 않는다.
const Intro=(()=>{
 const KEY='TimeParadoxKR-box',el=document.getElementById('intro');let over,ended=false,wait;
 const done=new Promise(r=>over=r);
 const seen=()=>{try{return sessionStorage.getItem(KEY)}catch{return null}};
 function end(){
  if(ended)return;ended=true;clearTimeout(wait);
  document.body.classList.add('boxOpened');el.classList.add('out');setTimeout(()=>el.remove(),950);setTimeout(over,1500)
 }
 if(seen()||matchMedia('(prefers-reduced-motion: reduce)').matches){ended=true;el.remove();over()}
 else{
  try{sessionStorage.setItem(KEY,'1')}catch{}
  const n='box_'+(innerWidth/innerHeight<.8?'tall':'wide'),v=el.querySelector('video');
  el.style.backgroundImage=`url(${n}.jpg?v=1)`;v.poster=n+'.jpg?v=1';v.src=n+'.mp4?v=1';
  v.addEventListener('playing',()=>{clearTimeout(wait);wait=setTimeout(end,7000);if(typeof SFX!=='undefined')SFX.box?.(v.currentTime)},{once:true});
  v.addEventListener('ended',end);v.addEventListener('error',end);
  wait=setTimeout(end,6000); // 영상을 못 받으면 상자 그림에서 바로 넘어간다
  v.play()?.catch(()=>{clearTimeout(wait);wait=setTimeout(end,1400)});
  el.addEventListener('click',end);addEventListener('keydown',e=>{if(!ended&&['Escape','Enter',' '].includes(e.key)){e.preventDefault();end()}})
 }
 return{done,get on(){return !ended}}
})();
