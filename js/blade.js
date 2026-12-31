"use strict";
// Camera-space sword. All points rotate around the wrist before projection.
window.Blade=(()=>{
  const canvas=document.getElementById("blade"),g=canvas.getContext("2d");
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let selected="",current="",raf=0,pose="idle";
  const metals={
    iron:["#aabac2","#997347"],broadsword:["#c9bfa7","#b8864a"],longsword:["#d4dee4","#d9aa5d"],
    silver:["#e9ffff","#93bcd4"],wardblade:["#fbdf9e","#d8b254"],rift:["#d1a2ff","#8b54ce"],
    seamblade:["#9e8bac","#bd9151"],bitblade:["#7cecff","#3a9eeb"]
  };
  function draw(t=0){
    const w=canvas.width,h=canvas.height;
    g.clearRect(0,0,w,h);
    if(!current)return;
    const colors={木:"#b87c45",骨:"#ede0bf",鉄:"#9ab1bf",鋼:"#ccd9eb",銀:"#f3fdff",石:"#99958e",水晶:"#7bdbfc",黒曜石:"#9b80cb",琥珀:"#efa832"};
    const [metalColor,gold]=metals[current]||metals.iron;
    const steel=selected.includes("_")?colors[Chapter.gear[selected].mat]||metalColor:metalColor;
    const guard=pose==="guard",cast=pose==="cast",heavy=pose==="split",fast=pose==="swift";
    const phase=Math.sin(t*Math.PI),swing=cast?0:guard?.54*phase:Math.sin(Math.PI*t)**2;
    const angle=.036+swing*(guard?1.8:heavy?1.68:fast?1.06:1.28);
    const pitch=.46+phase*(fast?.87:.25);
    const c=Math.cos(angle),s=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const X=.34-swing*.38+cast*phase*.23,Y=.43-swing*.25+cast*phase*.32;
    const lens=Math.min(w,h);
    function point(x,y,z){
      const v=y*cp-z*sp,depth=1+y*sp+z*cp;
      return [w/2+lens*(X+x*c-v*s)/depth,h/2+lens*(Y-x*s-v*c)/depth];
    }
    function face(color,...points){
      g.fillStyle=color;g.beginPath();
      points.forEach((p,i)=>i?g.lineTo(...point(...p)):g.moveTo(...point(...p)));
      g.closePath();g.fill();
    }
    const gradient=(a,b)=>{
      const l=g.createLinearGradient(...point(0,0,0),...point(0,1,0));
      l.addColorStop(0,b);l.addColorStop(.26,a);l.addColorStop(.49,b);l.addColorStop(.74,a);l.addColorStop(1,"#f8fcff");return l;
    };
    const data=window.Chapter?.gear[selected];
    const variant=Math.max(0,window.Arsenal?.ids.indexOf(selected)??0)%7;
    const width=current==="broadsword"?.068:.039+variant*.003,length=current==="knife"?.72:current==="longsword"?1.26:1.07+variant*.016;
    const tip=[0,length,0],ridge=[0,.13,-.025];
    const pole=["hammer","hatchet","lance","staff","pick","trident","frostaxe","sickle"].includes(current);
    const edge=gradient(steel,"#252231");
    function strip(points,r,paint){
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[u,v]=points[i],scale=r/(Math.hypot(u-x,v-y)||1);
        const a=(y-v)*scale,b=(u-x)*scale;
        face(paint,[x+a,y+b,0],[u+a,v+b,0],[u-a,v-b,0],[x-a,y-b,0]);
      }
    }
    if(current==="bow"||current==="crossbow"){
      const cross=current==="crossbow";
      const arc=cross?[[-.39,.63],[-.24,.78],[0,.83],[.24,.78],[.39,.63]]:[[.09,-.45],[-.09,-.29],[-.15,.12],[-.11,.61],[.03,.98],[.14,1.12]];
      strip(arc,.024,edge);strip(arc,.006,gold);
      strip([arc[0],[cross?0:.14,.11],arc.at(-1)],.002,"#faefd0");
      if(cross){strip([[0,-.2],[0,.83]],.052,"#71412d");strip([[0,0],[0,.81]],.019,edge);}
      else strip([[-.15,.11],[0,.11]],.025,gold);
      strip([[0,.12],[0,.94]],.009,"#c5945d");
      face(steel,[-.04,.88,0],[0,1.09,0],[.04,.88,0],[0,.92,0]);
    }else if(current==="whip"){
      const arc=Array.from({length:42},(_,i)=>[.135*Math.sin(i*.18),.13+i*.023]);
      strip(arc,.016,"#45281c");strip(arc,.009,edge);
      for(let i=1;i<41;i+=4)strip(arc.slice(i,i+2),.019,gold);
    }else if(current==="fist"){
      for(let i=-2;i<2;i++){
        const x=i*.082;
        face(edge,[x,.05,0],[x,.33,0],[x+.04,.39,0],[x+.079,.31,0],[x+.079,.05,0]);
        strip([[x,.29],[x+.076,.29]],.009,gold);
      }
      strip([[-.17,.16],[.17,.16]],.03,edge);
    }else if(current==="throw"){
      for(const x of [-.12,0,.12]){
        face(edge,[0,.08,0],[x-.038,.34,0],[x*1.4,.63,0],[x+.038,.34,0]);
        strip([[0,.08],[x*1.4,.63]],.003,"#ffeecf");
      }
    }else if(pole){
      const bright=selected.includes("_")?steel:({staff:"#57ceff",trident:"#ffcc62",sickle:"#bb7aff",frostaxe:"#68d9ff"})[current]||steel;
      const metal=g.createLinearGradient(...point(0,.72,0),...point(0,1.04,0));
      ["#141622","#403948","#232431",bright,"#50505a","#171522","#bba986"].forEach((c,i)=>metal.addColorStop(i/6,c));
      const plate=(paint,...points)=>face(paint,...points.map(([x,y])=>[x*.77+y*.128,y*.82,-.016]));
      const band=(paint,x,y,a,b)=>plate(paint,[x,y],[a,y],[a,b],[x,b]);
      band("#37211c",-.025,0,.025,.96);
      band("#986748",-.018,0,-.008,.96);
      for(let i=0;i<13;i++)band("#211819",-.024,.04*i,.024,.04*i+.006);
      for(const y of [.23,.26,.69,.73,.86])band(gold,-.037,y,.037,y+.016);
      if(current==="hammer"){
        band(metal,-.186,.78,.186,.98);
        band("#52351f",-.055,.75,.055,1.01);
        band(gold,-.045,.76,.045,1);
        band("#32222a",-.036,.77,.036,.99);
        for(const k of [-1,1]){
          band(metal,k*.15,.75,k*.22,1.01);
          band("#191621",k*.14,.77,k*.159,.99);
          band(gold,k*.133,.78,k*.14,.98);
          for(const y of [.815,.95])band("#dbb574",k*.081,y,k*.097,y+.013);
          plate("#dec592",[k*.15,1.01],[k*.22,1.01],[k*.20,.994],[k*.16,.994]);
          plate("#17141e",[k*.15,.75],[k*.22,.75],[k*.20,.78],[k*.16,.78]);
        }
      }else if(["lance","staff","trident"].includes(current)){
        const wide=current==="staff"?.11:.058;
        for(const k of [-1,1]){
          plate(k<0?metal:bright,[0,.79],[k*wide,.97],[0,1.24]);
          if(current==="trident")plate(metal,[0,.76],[k*.125,.87],[k*.14,1.15],[k*.08,1.02],[k*.092,.9],[0,.82]);
        }
      }else{
        for(const k of current==="sickle"?[-1]:[-1,1]){
          const edge=current==="pick"||current==="sickle"||current==="hatchet"&&k>0;
          const tip=current==="sickle"?.44:.69;
          plate(metal,[0,.98],[k*.13,1.01],[k*.24,edge?.9:1.09],[k*.28,edge?tip:.66],[k*.115,.81],[0,.84]);
          plate(bright,[k*.24,edge?.9:1.09],[k*.28,edge?tip:.66],[k*.215,.88]);
        }
      }
      plate(bright,[0,.81],[.045,.885],[0,.96],[-.045,.885]);
    }else for(const k of [-1,1]){
      const x=k*width;
      face(gradient(k<0?steel:"#8193a0","#202332"),ridge,[x,.13,0],[x*.7,length-.18,0],tip);
      face(k<0?"#10182c88":"#ffe0a533",ridge,[x*.45,.18,-.015],[x*.32,length-.23,-.015],tip);
      face("#0e1b30aa",[0,.21,-.027],[k*.009,.24,-.027],[k*.006,length-.22,-.027],[0,length-.16,-.027]);
      for(let j=0;j<9;j++){
        const y=.26+j*(length-.51)/9;
        face(j%2?"#f2dfb746":"#17132568",[x*.88,y,0],[x*.48,y+.02,-.012],[x*.85,y+.005,0]);
      }
      face("#f7ffff",[x,.13,0],[x*.7,length-.18,0],tip,[x*.63,length-.18,-.004]);
      face(gradient(gold,"#392719"),[0,.06,-.03],[k*.17,.10,0],[k*.19,.16,0],[k*.07,.135,-.02],[0,.175,-.03]);
      face("#f8d194",[k*.19,.16,0],[k*.07,.135,-.02],[0,.175,-.03],[k*.07,.146,-.03]);
    }
    if(data?.grade===4){
      g.shadowColor=steel;g.shadowBlur=14;
      for(const sign of [-1,1]){
        const y=pole?.68:.13,x=sign*(pole?.17:.12);
        face(gradient(steel,"#2a1828"),[0,y,0],[x,y+.12,0],[x*1.35,y+.39,0],[x*.45,y+.21,0]);
        face("#ffe3a1",[0,y,-.03],[x,y+.12,-.03],[x*1.35,y+.39,-.03],[x*.88,y+.13,-.03]);
      }
      g.shadowBlur=0;
    }
    if(["rift","bitblade","wardblade"].includes(current)){
      g.shadowColor=gold;g.shadowBlur=17;
      for(let i=0;i<6;i++){
        const y=.24+i*.098;
        face(steel,[0,y,-.03],[.011,y+.04,-.03],[0,y+.086,-.03],[-.011,y+.04,-.03]);
      }
      g.shadowBlur=0;
    }
    face("#3c231b",[-.028,.09,0],[.028,.09,0],[.028,-.23,0],[-.028,-.23,0]);
    face(gold,[0,.19,-.04],[.048,.118,-.04],[0,.056,-.04],[-.048,.118,-.04]);
    face("#222035",[0,.163,-.05],[.027,.118,-.05],[0,.079,-.05],[-.027,.118,-.05]);
    face(gradient("#56616a","#17151a"),[.03,.03,-.03],[.13,-.08,-.03],[.2,-.34,-.07],[-.02,-.21,-.07]);
    for(let i=0;i<4;i++){
      const y=.05-i*.043;
      face("#131217",[-.061,y,-.04],[.047,y+.007,-.05],[.083,y-.035,-.04],[-.05,y-.05,-.04]);
      face(gradient("#667078","#262326"),[-.057,y,-.047],[.045,y,-.055],[.062,y-.029,-.06],[-.044,y-.038,-.055]);
      face("#be9b6d",[-.055,y,-.048],[.044,y,-.056],[.047,y-.004,-.056]);
    }
  }
  function equip(id){
    if(selected===id)return;
    selected=id;current=id.includes("_")?Chapter.gear[id].family:id;canvas.hidden=!id;cancelAnimationFrame(raf);pose="idle";draw();
  }
  function play(kind){
    if(!current||reduce.matches)return;
    pose=kind;cancelAnimationFrame(raf);
    const start=performance.now(),duration=({swift:245,split:525,guard:590,cast:670})[kind]||390;
    function tick(now){
      const t=Math.min(1,(now-start)/duration);draw(t);
      if(t<1)raf=requestAnimationFrame(tick);else pose="idle";
    }
    raf=requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{
    canvas.width=Math.max(1,canvas.clientWidth*2);canvas.height=Math.max(1,canvas.clientHeight*2);draw();
  }).observe(canvas);
  return {equip,play};
})();
