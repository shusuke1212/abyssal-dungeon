"use strict";
// Turn readiness and condition pulses share a deterministic logical time axis.
(function(root){
 const WORK=1000, STEP=10, EPS=1e-7;
 const speed=v=>Math.max(1,Math.min(400,Number.isFinite(+v)?+v:100));
 function effective(base,status={}){
  return speed(speed(base)*((status.paralysis||status.electric) ? .5 : 1)*(status.sticky ? .75 : 1)*(status.cold ? .75 : 1)*(status.haste ? 1.5 : 1)*(status.slow ? .5 : 1));
 }
 function create(carry=0){
  carry=((Number(carry)||0)%STEP+STEP)%STEP;
  if(carry<EPS||STEP-carry<EPS)carry=0;
  return {time:0,nextTick:STEP-carry,work:{player:WORK,enemy:WORK},counts:{player:0,enemy:0},last:null};
 }
 // A command replaces the default recovery of the actor who just became ready.
 function setRecovery(s,actor,load=WORK){
  if(s.last!==actor)throw Error("行動者が一致しない");
  if(!Number.isFinite(load)||load<=0)throw Error("行動負荷が不正");
  s.work[actor]=load;
 }
 function carry(s){
  const r=STEP-(s.nextTick-s.time);
  return r<EPS||STEP-r<EPS?0:r;
 }
 function remaining(s,steps){
  return steps>0?Math.max(0,s.nextTick-s.time)+(steps-1)*STEP:0;
 }
 // Stop at each pulse before selecting an action, so a status that expires
 // partway through a wait changes the remaining readiness at the right time.
 // A false return from onTick cancels further actions (e.g. status death).
 function next(s,speeds,onTick){
  const get=typeof speeds==="function"?speeds:()=>speeds;
  for(;;){
   const v=get(),p=speed(v.player),e=speed(v.enemy);
   const a=s.work.player/p,b=s.work.enemy/e;
   const event=Math.min(a,b),untilTick=Math.max(0,s.nextTick-s.time);
   const pulse=untilTick<=event+EPS,dt=pulse?untilTick:event;
   s.time+=dt;
   s.work.player=Math.max(0,s.work.player-dt*p);
   s.work.enemy=Math.max(0,s.work.enemy-dt*e);
   if(pulse){
    s.time=s.nextTick;s.nextTick+=STEP;
    if(onTick&&onTick(s.time)===false)return null;
    continue;
   }
   const actor=a<=b+EPS?"player":"enemy";
   s.work[actor]=WORK;s.counts[actor]++;s.last=actor;
   return {actor,time:s.time};
  }
 }
 function forecast(s,speeds,n=6,onTick){
  const copy={...s,work:{...s.work},counts:{...s.counts}};
  const result=[];for(let i=0;i<n;i++){const event=next(copy,speeds,onTick);if(!event)break;result.push(event);}return result;
 }
 function poisonTick(s,damage=3){if(!s.poison)return 0;const hit=s.resistPoison?0:damage;s.poison--;return hit;}
 root.CTB=Object.freeze({create,next,forecast,setRecovery,effective,poisonTick,carry,remaining,WORK,STEP});
})(typeof window!=="undefined"?window:globalThis);
