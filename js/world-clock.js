"use strict";
// Session-wide, fixed interval clock. Independent of movement and combat commands.
(function(root){
  const STEP_MS=1000;
  function create(onTick,{now=()=>performance.now(),stepMs=STEP_MS}={}){
    let active=false,last=0,elapsed=0,ticks=0;
    function reset(){active=false;last=now();elapsed=0;ticks=0;}
    function resume(){if(!active){last=now();active=true;}}
    function pause(){active=false;}
    function poll(){
      if(!active)return;
      const t=now(),delta=Math.max(0,t-last);last=t;
      elapsed+=delta;
      while(active&&elapsed>=stepMs){elapsed-=stepMs;onTick(++ticks);}
    }
    return {snapshot:()=>({ticks,elapsed}),restore:s=>{ticks=s.ticks;elapsed=s.elapsed;last=now();},reset,resume,pause,poll,get ticks(){return ticks;},get seconds(){return ticks*stepMs/1000;}};
  }
  function format(seconds){const n=Math.floor(seconds),p=x=>String(x).padStart(2,"0");return [p(Math.floor(n/3600)),p(Math.floor(n/60)%60),p(n%60)].join(":");}
  root.WorldClock={STEP_MS,create,format};
})(typeof window!=="undefined"?window:globalThis);
