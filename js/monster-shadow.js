"use strict";
// Five original soft silhouettes. Camera-facing shadows share the floor
// anchor with the dungeon's wall art. No species/material is disclosed.
(function(root){
 const forms=["human","quadruped","snake","wing","amorphous"];
 const byArt={beast:"quadruped",slime:"amorphous",bat:"wing",dragon:"wing"};
 const formFor=enemy=>byArt[enemy?.art]||"human";
 function blob(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
 function poly(g,points){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
 function limb(g,x,y,x2,y2,width){g.lineWidth=width;g.lineCap="round";g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();}
 function silhouette(g,form){
  const P=(x,y)=>g.moveTo(x,y),L=(x,y)=>g.lineTo(x,y),C=(...a)=>g.bezierCurveTo(...a),Q=(...a)=>g.quadraticCurveTo(...a);
  g.beginPath();
  switch(form){
   case "human":
    P(-.10,-.7);C(-.33,-.74,-.35,-.46,-.37,-.15);Q(-.35,.00,-.25,-.05);L(-.19,-.37);Q(-.17,-.17,-.17,.04);L(-.24,.45);Q(-.29,.57,-.12,.56);L(-.075,.13);Q(0,.04,.065,.13);L(.13,.54);Q(.30,.58,.24,.46);L(.17,.04);Q(.19,-.18,.19,-.37);L(.25,-.05);Q(.37,.02,.37,-.15);C(.35,-.46,.33,-.72,.10,-.7);L(.1,-.77);C(.29,-.98,.10,-1.12,-.035,-1.08);C(-.24,-1.06,-.26,-.87,-.10,-.77);L(-.10,-.7);break;
   case "quadruped":
    P(-.40,-.16);C(-.51,-.22,-.56,-.37,-.57,-.51);Q(-.64,-.45,-.54,-.16);L(-.43,-.04);Q(-.42,.13,-.37,.27);L(-.39,.52);L(-.27,.54);L(-.24,.21);L(-.15,.07);L(-.10,.26);L(-.13,.52);L(-.02,.54);L(.02,.27);L(.11,.05);Q(.18,.1,.24,.10);L(.23,.54);L(.36,.54);L(.37,.16);L(.43,.03);Q(.51,-.06,.52,-.18);L(.63,-.23);Q(.65,-.31,.54,-.35);L(.45,-.37);L(.39,-.58);L(.27,-.43);L(.18,-.54);L(.17,-.33);C(.04,-.25,-.12,-.40,-.30,-.29);Q(-.40,-.25,-.40,-.16);break;
   case "snake":
    P(-.47,.42);C(-.71,.43,-.52,.56,-.29,.56);C(.52,.57,.67,.19,.38,.01);C(.19,-.12,-.29,-.03,-.23,-.19);C(-.19,-.31,.11,-.24,.21,-.42);Q(.27,-.53,.25,-.64);C(.48,-.72,.47,-.89,.24,-.93);C(.02,-.97,-.08,-.78,.05,-.68);C(.13,-.51,-.02,-.48,-.22,-.40);C(-.57,-.27,-.50,.04,-.13,.11);C(.09,.15,.34,.1,.29,.30);C(.24,.47,-.27,.47,-.47,.42);break;
   case "wing":
    P(-.1,-.58);L(-.19,-.83);L(-.05,-.72);Q(0,-.75,.05,-.72);L(.19,-.83);L(.10,-.58);C(.29,-.56,.46,-.83,.63,-.91);Q(.70,-.61,.66,-.19);C(.52,-.39,.45,-.36,.38,-.15);C(.27,-.25,.17,-.13,.09,.02);Q(.08,.23,.13,.35);Q(-.02,.27,-.07,.03);C(-.17,-.13,-.27,-.25,-.38,-.15);C(-.45,-.36,-.52,-.39,-.66,-.19);Q(-.70,-.61,-.63,-.91);C(-.46,-.83,-.29,-.56,-.1,-.58);break;
   case "amorphous":
    P(-.52,.49);C(-.59,.21,-.36,.16,-.31,-.02);C(-.26,-.20,-.09,-.18,.01,-.38);C(.11,-.40,.16,-.20,.28,-.12);C(.39,-.05,.37,.13,.53,.22);Q(.61,.48,.43,.55);Q(.05,.63,-.52,.49);break;
  }
  g.closePath();g.fill();
 }
 const softCache=new Map();
 function softMask(form){
  if(softCache.has(form))return softCache.get(form);
  const w=144,h=176,base=document.createElement("canvas"),out=document.createElement("canvas");
  base.width=out.width=w;base.height=out.height=h;
  const b=base.getContext("2d"),g=out.getContext("2d");
  b.translate(w/2,104);b.scale(72,72);b.fillStyle="#0d151c";silhouette(b,form);
  // Spread many weak samples across a wide kernel. This softens the actual
  // silhouette, rather than outlining a sharply opaque silhouette with glow.
  for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
   g.globalAlpha=.032*Math.exp(-(x*x+y*y)/9);
   g.drawImage(base,x*3.5,y*3.5);
  }
  g.globalAlpha=1;softCache.set(form,out);return out;
 }
 function draw(g,form,time=0,{stopped=false,neutral=false}={}){
  g.save();
  g.translate(0,root.FloorPlane.HEIGHT-.56);
  const t=time/700,fade=stopped?.32:1;
  const halo=g.createRadialGradient(0,-.2,.13,0,-.2,.83);
  halo.addColorStop(0,"rgba(132,155,166,.38)");halo.addColorStop(.58,"rgba(132,155,166,.18)");halo.addColorStop(1,"rgba(132,155,166,0)");
  g.globalAlpha=fade;g.fillStyle=halo;g.fillRect(-.86,-1.05,1.72,1.72);
  if(neutral){
   const mist=g.createRadialGradient(0,.03,.06,0,.03,.49);
   mist.addColorStop(0,"rgba(12,17,21,.55)");mist.addColorStop(.55,"rgba(35,45,51,.36)");mist.addColorStop(1,"rgba(119,146,154,0)");g.fillStyle=mist;blob(g,0,.03,.48,.51);
  }else{
   const f=forms.includes(form)?form:"human";
   g.globalAlpha=fade*.92;
   g.drawImage(softMask(f),-1,-104/72,2,176/72);
   g.globalAlpha=fade;
  }
  for(let i=0;i<23;i++){
   const x=Math.sin(i*2.4+t*.6)*(.25+i%3*.11),y=.47-(i%7)*.21+Math.sin(t+i)*.06,r=.19+(i%4)*.035;
   const m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,"rgba(142,164,176,.18)");m.addColorStop(1,"rgba(142,164,176,0)");g.fillStyle=m;blob(g,x,y,r,r*.85);
  }
  g.restore();
 }
 root.MonsterShadow=Object.freeze({forms,formFor,silhouette,draw});
})(typeof window!=="undefined"?window:globalThis);
