"use strict";
// Perspective trails and ballistic particles are cosmetic. CTB owns all damage.
window.Stage=(()=>{
  const canvas=document.getElementById("actionLayer"),g=canvas.getContext("2d");
  const quiet=matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  const profiles=["knife","chain","axe","fang","acid","chain","rock","fang","knife","axe","fang","acid","fire","chain","ice","rock","axe","ice"];
  const tint={knife:"#ffdda4",chain:"#ebb674",axe:"#ff8554",fang:"#ff5539",acid:"#9ee764",rock:"#f6b159",ice:"#9dfaff",fire:"#ff702c",curse:"#cf93ff"};
  function stop(){cancelAnimationFrame(frame);g.clearRect(0,0,canvas.width,canvas.height);}
  function play(event,id,arcane=false){
    stop();
    const style=arcane?"curse":profiles[Number(id)]||"knife",color=tint[style];
    const death=event==="death",hit=event==="hit",duration=quiet.matches?130:death?600:hit?310:460;
    const w=canvas.width=720,h=canvas.height=Math.round(w*canvas.clientHeight/Math.max(1,canvas.clientWidth));
    const start=performance.now(),side=Number(id)%2?1:-1;
    const project=(x,y,z)=>[w*.5+x*w/(z+1),h*.48+y*w/(z+1)];
    function stroke(points,size,c){
      g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));
      g.lineWidth=size;g.strokeStyle=c;g.stroke();
    }
    function tick(now){
      const t=Math.min(1,(now-start)/duration);
      g.clearRect(0,0,w,h);g.globalCompositeOperation="lighter";
      g.globalAlpha=Math.sin(t*Math.PI);
      if(quiet.matches){
        g.globalAlpha*=.12;g.fillStyle=color;g.fillRect(0,h*.42,w,h*.12);
      }else if(hit||death||style==="rock"){
        const n=death?165:48;
        for(let i=0;i<n;i++){
          const a=i*2.4,v=.22+(i%11)*.05;
          const p=project(Math.cos(a)*v*(death?.58+t:t),Math.sin(a)*v*(death?.7+t:t)+(death?-t*.7:t*t*.52),1-t*.8);
          g.fillStyle=i%3?color:"#fff4c9";g.fillRect(...p,2+i%6,(death?7:3)+i%5);
        }
      }else if(["ice","fire","acid","curse"].includes(style)){
        for(let j=0;j<24;j++){
          const a=j*Math.PI/6+3*t,r=.2+.14*Math.sin(j*5);
          const p=project(r*Math.cos(a),r*Math.sin(a),3-3.7*t);
          const d=5+t*t*34;
          const glow=g.createRadialGradient(...p,0,...p,d);
          glow.addColorStop(0,"#fffbe5");glow.addColorStop(.3,color);glow.addColorStop(1,color+"00");
          g.fillStyle=glow;g.fillRect(p[0]-d,p[1]-d,2*d,2*d);
        }
      }else{
        for(let j=0;j<(style==="fang"?3:1);j++){
          const trail=[];
          for(let i=0;i<24;i++){
            const u=t*1.45-i*.015,a=(u-.5)*2.6;
            const p=project(side*.67*Math.sin(a)+j*.075,.65*(u-.5)+.15*Math.cos(a)-j*.08,.69-.56*Math.cos(a));
            trail.push(p);
            if(style==="chain"&&i%2===0){
              g.strokeStyle=color;g.lineWidth=5;g.beginPath();g.ellipse(...p,18,9,a+.45,0,Math.PI*2);g.stroke();
            }
          }
          stroke(trail,style==="axe"?45:14,color+"70");stroke(trail,4,"#fff4ce");
        }
      }
      if(t<1)frame=requestAnimationFrame(tick);else stop();
    }
    frame=requestAnimationFrame(tick);
  }
  return {play,stop};
})();
