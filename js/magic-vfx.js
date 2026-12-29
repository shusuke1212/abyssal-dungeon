"use strict";

window.MagicVFX = (() => {
  const canvas=document.getElementById("magicVfx");
  const ctx=canvas.getContext("2d");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const palettes={
    fire:["#fff7d1","#ffc264","#fa662b"],
    ice:["#f3ffff","#95e7ff","#4485db"],
    thunder:["#ffffff","#fff1a1","#b598ff"],
    heal:["#edffe9","#98edba","#3a9c87"],
    might:["#fff0ca","#f7bd66","#d75e3f"],
    weaken:["#f0d1ff","#b182e3","#644bb0"],
    barrier:["#e3f4ff","#a6caff","#6585e1"],
    return:["#f1edff","#c8bbfa","#8d8ee0"],
    frozen:["#eafff7","#92f1d4","#5aacae"]
  };
  let active=null, frame=0;
  const clamp=value=>Math.max(0,Math.min(1,value));
  const ease=value=>1-Math.pow(1-clamp(value),3);
  // Fixed pseudo-random samples keep effects stable between frames.
  const noise=index=>{
    const value=Math.sin(index*127.1+311.7)*43758.5453;
    return value-Math.floor(value);
  };

  function resize() {
    const box=canvas.getBoundingClientRect();
    const ratio=Math.min(window.devicePixelRatio||1,2);
    const width=Math.max(1,Math.round(box.width*ratio));
    const height=Math.max(1,Math.round(box.height*ratio));
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;
      canvas.height=height;
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    return {w:box.width,h:box.height};
  }
  function glow(x,y,r,color,alpha=1) {
    ctx.save();
    ctx.globalAlpha=clamp(alpha);
    const gradient=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r));
    gradient.addColorStop(0,color);
    gradient.addColorStop(.22,color+"c0");
    gradient.addColorStop(1,color+"00");
    ctx.fillStyle=gradient;
    ctx.fillRect(x-r,y-r,r*2,r*2);
    ctx.restore();
  }
  function stroke(points,color,width,alpha=1) {
    ctx.save();
    ctx.globalAlpha=clamp(alpha);
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.lineCap="round";
    ctx.lineJoin="round";
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.stroke();
    ctx.restore();
  }
  function render(kind,elapsed,w,h) {
    const colors=palettes[kind]||palettes.frozen;
    const self=["heal","might","barrier","return"].includes(kind);
    const x=w*.5,y=h*(self?.65:.47);
    const scale=Math.min(w,h)*.28;
    ctx.clearRect(0,0,w,h);
    if(reduced.matches){
      glow(x,y,scale,colors[1],.22*(1-clamp(elapsed/180)));
      return;
    }
    const charge=clamp(elapsed/280);
    const after=clamp((elapsed-280)/570);
    const decay=1-after;
    const contracting=kind==="ice"||kind==="weaken"||kind==="frozen";
    const supporting=self;
    const ambient=elapsed<280?charge*.25:decay*.28;
    // A soft exposure change makes the light feel present in the scene.
    const shade=ctx.createRadialGradient(x,y,scale*.12,x,y,Math.max(w,h)*.8);
    shade.addColorStop(0,"#02040b00");
    shade.addColorStop(1,"#02040b");
    ctx.globalAlpha=ambient;
    ctx.fillStyle=shade;
    ctx.fillRect(0,0,w,h);
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation="lighter";

    const cloud=elapsed<280?charge*.3:decay*.55;
    glow(x,y,scale*(elapsed<280?1.3:1.8),colors[2],cloud);
    // Separate depth planes, velocities and particle sizes avoid a flat outline.
    const count=kind==="thunder"?100:88;
    for(let i=0;i<count;i++){
      const angle=noise(i+9)*Math.PI*2;
      const depth=.35+noise(i+63)*1.1;
      const direction=angle+(contracting?-after:after)*.15;
      let distance,opacity,radius;
      if(elapsed<280){
        distance=scale*(1.7-depth*.3)*(1-charge)*(.5+noise(i+130));
        opacity=charge*(.25+noise(i+190)*.65);
        radius=.6+noise(i+250)*1.5;
      }else{
        const velocity=.35+noise(i+130)*1.7;
        const progress=1-Math.pow(1-after,2.4);
        distance=scale*velocity*progress;
        if(contracting&&after<.13) distance*=after/.13;
        opacity=Math.pow(decay,1.4)*(.3+noise(i+190)*.65);
        radius=(.6+noise(i+250)*1.9)*(1-after*.65);
      }
      const drift=kind==="fire"?-scale*after*after*.9:supporting?-scale*after*.7:scale*after*after*.25;
      const px=x+Math.cos(direction)*distance;
      const py=y+Math.sin(direction)*distance*(kind==="barrier"?.8:.7)+drift;
      const tail=elapsed<280?charge*.025:.016+after*.025;
      const previousDistance=elapsed<280?distance+scale*tail:Math.max(0,distance-scale*tail*depth);
      const tx=x+Math.cos(direction)*previousDistance;
      const ty=y+Math.sin(direction)*previousDistance*(kind==="barrier"?.8:.7)+drift;
      stroke([[tx,ty],[px,py]],colors[i%3],radius,opacity);
      if(i%3===0) glow(px,py,radius*(3+depth*2),colors[1],opacity*.5);
      ctx.globalAlpha=clamp(opacity);
      ctx.fillStyle=colors[i%3];
      ctx.beginPath();
      ctx.arc(px,py,radius,0,Math.PI*2);
      ctx.fill();
      ctx.globalAlpha=1;
    }

    if(elapsed<280){
      const core=contracting?(.55-.45*charge):(.04+.12*charge);
      glow(x,y,Math.max(3,scale*core),colors[1],charge*.9);
      glow(x,y,Math.max(2,scale*.065*charge),colors[0],charge);
      if(!contracting&&!supporting){
        const p=ease(elapsed/280);
        for(let i=0;i<18;i++){
          const q=Math.max(0,p-i*.018);
          glow(w*.35+(x-w*.35)*q,h*.93+(y-h*.93)*q,3+(18-i)*.55,colors[i%3],(1-i/20)*.7);
        }
      }
    }else{
      const peak=Math.exp(-after*(supporting?5:8));
      const coreSize=scale*(supporting?.9:1.5);
      glow(x,y,coreSize,colors[1],peak*.85);
      glow(x,y,coreSize*.45,colors[0],peak);
      // The pressure front is a blurred band with no hard circle or symbol.
      const pressure=ctx.createRadialGradient(x,y,0,x,y,scale*2.6);
      const edge=clamp(.05+after*.85);
      pressure.addColorStop(0,colors[2]+"00");
      pressure.addColorStop(Math.max(0,edge-.09),colors[2]+"00");
      pressure.addColorStop(edge,colors[1]+"90");
      pressure.addColorStop(Math.min(1,edge+.045),colors[0]+"40");
      pressure.addColorStop(Math.min(1,edge+.12),colors[2]+"00");
      pressure.addColorStop(1,colors[2]+"00");
      ctx.save();
      ctx.globalAlpha=decay*.45;
      ctx.fillStyle=pressure;
      ctx.fillRect(x-scale*2.6,y-scale*2.6,scale*5.2,scale*5.2);
      ctx.restore();
      if(kind==="thunder"){
        // Two uneven pulses and dense pinpoint sparks replace a drawn bolt.
        const pulse=Math.exp(-Math.pow((after-.02)/.045,2))*.7+
          Math.exp(-Math.pow((after-.25)/.065,2))*.5;
        glow(x,y,scale*2.5,colors[1],pulse*.65);
        glow(x,y,scale*.28,colors[0],pulse);
      }
      if(kind==="frozen"){
        const second=Math.exp(-Math.pow((after-.48)/.12,2));
        glow(x,y,scale*(.5+second*.3),colors[1],second*.45);
      }
      if(supporting){
        for(let i=0;i<30;i++){
          const px=x+(noise(i+400)-.5)*scale*2;
          const py=y+scale*.7-scale*after*2*(.5+noise(i+450));
          glow(px,py,2+noise(i+500)*3,colors[1],Math.sin(after*Math.PI)*.7);
        }
      }
    }
    ctx.globalCompositeOperation="source-over";
    ctx.globalAlpha=1;
  }

  function clear() {
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    if(active){
      active.resolveImpact();
      active.resolveDone();
    }
    active=null;
    const {w,h}=resize();
    ctx.clearRect(0,0,w,h);
  }
  function sigil(id,t,w,h){
    if(reduced.matches)return;
    const rune=[...id].reduce((v,c)=>v*31+c.charCodeAt(0)>>>0,0);
    const count=3+rune%6, reverse=["replace","slow","weaken","manaCut"].includes(id);
    const color=({fire:"#ff7835",ice:"#91eaff",heal:"#9bffac",poison:"#a8f04a",thunder:"#fff076",inject:"#ff4b74",replace:"#66edff"})[id]||"hsl("+(rune%360)+" 90% 75%)";
    ctx.save();ctx.translate(w*.5,h*.47);ctx.globalCompositeOperation="lighter";
    ctx.globalAlpha=.78*Math.sin(t*Math.PI);ctx.strokeStyle=color;ctx.lineWidth=1.6;
    ctx.rotate((reverse?-1:1)*t*1.7);
    const r=Math.min(w,h)*(.18+.21*(reverse?1-t:t));
    for(let j=0;j<2;j++){
      ctx.beginPath();ctx.arc(0,0,r*(1+j*.09),0,Math.PI*2);ctx.stroke();
    }
    for(let i=0;i<count;i++){
      ctx.rotate(2*Math.PI/count);ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(.21*r,-.52*r);
      ctx.lineTo(0,-.36*r);ctx.lineTo(-.21*r,-.52*r);ctx.closePath();ctx.stroke();
      ctx.fillStyle=color;ctx.fillRect(-2,-r*1.13,4,r*.17);
    }
    ctx.restore();
  }
  function play(kind,id=kind) {
    clear();
    let resolveImpact,resolveDone;
    const impact=new Promise(resolve=>{resolveImpact=resolve;});
    const done=new Promise(resolve=>{resolveDone=resolve;});
    const duration=reduced.matches?180:850;
    const hitAt=reduced.matches?60:280;
    active={kind,resolveImpact,resolveDone,done,start:performance.now(),hit:false};
    function tick(now) {
      if(!active) return;
      const elapsed=now-active.start;
      const {w,h}=resize();
      render(kind,elapsed,w,h);sigil(id,Math.min(1,elapsed/duration),w,h);
      if(elapsed>=hitAt&&!active.hit){
        active.hit=true;
        active.resolveImpact();
      }
      if(elapsed>=duration){
        active.resolveImpact();
        active.resolveDone();
        active=null;
        frame=0;
        ctx.clearRect(0,0,w,h);
      }else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return impact;
  }
  return {play,clear,finish:()=>active?.done??Promise.resolve()};
})();
