"use strict";
// Original, reusable graphics layers: one mask per form, independent material
// texture, species accent, power FX and temporary state FX. No per-creature art.
(function(root){
 const W=256,H=304,cache=new Map(),masks=new Map();
 const materials={
  neutral:{colors:["#ded6c6","#81796f","#343330"],alpha:1},
  flesh:{colors:["#e7b19a","#8c4c4f","#352328"],alpha:1},
  bone:{colors:["#f4eacb","#a59a7e","#514a3e"],alpha:1},
  plant:{colors:["#afd681","#467a4b","#203a2e"],alpha:1},
  water:{colors:["#c4f5ff","#439bb9","#1a4969"],alpha:.86},
  rock:{colors:["#d4c9ae","#777971","#343d40"],alpha:1},
  metal:{colors:["#e7e8db","#7d98aa","#283b4a"],alpha:1},
  gas:{colors:["#d8e4ea","#74909e","#44525e"],alpha:.54},
  information:{colors:["#d8cbff","#7b70bd","#2e2669"],alpha:.89}
 };
 const forms=root.MonsterShadow.forms;
 const accents={neutral:"",human:"額の印",beast:"獣耳",dragon:"角",plant:"芽",spirit:"光輪",undead:"眼窩",construct:"接合部"};
 const energyColors={neutral:null,metabolic:"#de927c",mana:"#ab8fff",electric:"#9eeaff",data:"#82e9ba"};
 const anchor={human:[128,83],quadruped:[180,153],snake:[154,99],wing:[128,117],amorphous:[128,156],neutral:[128,112]};
 const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const seedFor=s=>[...s].reduce((n,c)=>Math.imul(n,33)+c.charCodeAt(0),5381);
 function canvas(w=W,h=H){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
 function ellipse(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
 function line(g,points,stroke,width=1){g.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?g.lineTo(x,y):g.moveTo(x,y);}g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin="round";g.lineCap="round";g.stroke();}
 function polygon(g,pts,fill){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();}
 function glow(g,x,y,r,color,alpha=.8){g.save();g.globalAlpha*=alpha;const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,color);p.addColorStop(1,color+"00");g.fillStyle=p;ellipse(g,x,y,r,r);g.restore();}
 function mask(form){
  if(masks.has(form))return masks.get(form);
  const c=canvas(),g=c.getContext("2d");
  g.translate(128,198);g.scale(122,122);g.fillStyle="#fff";
  if(form==="neutral")ellipse(g,0,-.20,.43,.56);
  else root.MonsterShadow.silhouette(g,forms.includes(form)?form:"human");
  masks.set(form,c);return c;
 }
 function body(form,material){
  const key=form+"|"+material;if(cache.has(key))return cache.get(key);
  const c=canvas(),g=c.getContext("2d"),m=materials[material]||materials.neutral,random=rnd(seedFor(key)),[light,mid,dark]=m.colors;
  const shade=g.createLinearGradient(45,48,205,254);shade.addColorStop(0,light);shade.addColorStop(.38,mid);shade.addColorStop(1,dark);g.fillStyle=shade;g.fillRect(0,0,W,H);
  // Shared surface relief + material-specific texture. All are clipped by the mask.
  for(let i=0;i<850;i++){
   const x=random()*W,y=random()*H,r=.4+random()*3.2;g.fillStyle=random()>.5?"rgba(255,250,232,.08)":"rgba(6,10,12,.10)";ellipse(g,x,y,r,r*.65);
  }
  if(material==="rock"){
   for(let i=0;i<100;i++){const x=random()*W,y=random()*H,s=9+random()*32;polygon(g,[[x,y],[x+s,y-s*.25],[x+s*.65,y+s*.62],[x-s*.25,y+s*.42]],random()>.5?"#d0c9b12d":"#080e1333");line(g,[[x,y],[x+s*.65,y+s*.62]],"#20282c77",1.7);}
  }else if(material==="metal"){
   for(let i=0;i<34;i++){const y=i*11;line(g,[[0,y+40],[W,y-30]],i%4===0?"#ffffff88":"#e0f2ff22",i%4===0?2:1);}
   const reflect=g.createLinearGradient(50,0,215,0);reflect.addColorStop(0,"#071a2a66");reflect.addColorStop(.42,"#ffffff55");reflect.addColorStop(.64,"#192b4155");reflect.addColorStop(.78,"#d9efff66");reflect.addColorStop(1,"#15222f55");g.fillStyle=reflect;g.fillRect(0,0,W,H);
  }else if(material==="plant"){
   for(let i=0;i<42;i++){const x=random()*W,y=random()*H;line(g,[[x,y],[x+9,y+15],[x-3,y+32]],"#d9e9a777",1.3);g.fillStyle="#c6dd7b45";ellipse(g,x+5,y+9,5,11);}
  }else if(material==="bone"){
   for(let i=0;i<90;i++){const x=random()*W,y=random()*H;line(g,[[x,y],[x+random()*6,y+10]],"#5d514733",1);}
  }else if(material==="water"){
   for(let i=0;i<28;i++){const y=i*11;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(70,y-11,155,y+13,256,y);g.strokeStyle=i%4===0?"#d6fcffb0":"#b3ecfc36";g.lineWidth=i%4===0?2:1;g.stroke();}
  }else if(material==="flesh"){
   for(let i=0;i<45;i++){const x=random()*W,y=random()*H;line(g,[[x,y],[x+9,y+13],[x+6,y+23]],"#4e252d40",1.3);}
  }else if(material==="gas"){
   for(let i=0;i<45;i++)glow(g,random()*W,random()*H,18+random()*35,i%2?"#d5eef4":"#3c6575",.24);
  }else if(material==="information"){
   for(let i=0;i<80;i++){const x=Math.floor(random()*32)*8,y=Math.floor(random()*38)*8;g.fillStyle=i%5===0?"#d5fff99e":"#111a465a";g.fillRect(x,y,8+random()*25,2+random()*6);}
   for(let y=0;y<H;y+=7){g.fillStyle="#b5d6ff22";g.fillRect(0,y,W,1);}
  }
  // Vignette and specular relief, then a shared transparent body mask.
  const rim=g.createRadialGradient(96,109,14,130,162,150);rim.addColorStop(0,"#ffffff20");rim.addColorStop(.55,"#00000000");rim.addColorStop(1,"#08101b85");g.fillStyle=rim;g.fillRect(0,0,W,H);
  g.globalCompositeOperation="destination-in";g.drawImage(mask(form),0,0);g.globalCompositeOperation="source-over";
  cache.set(key,c);return c;
 }
 function species(g,c){
  const [x,y]=anchor[c.shape]||anchor.human;
  if(c.species==="neutral")return;
  const color=(materials[c.material]||materials.neutral).colors[0];
  switch(c.species){
   case "human":line(g,[[x-9,y],[x,y+4],[x+9,y]],color,1.4);break;
   case "beast":polygon(g,[[x-13,y+8],[x-24,y-24],[x-2,y-8]],color);polygon(g,[[x+13,y+8],[x+24,y-24],[x+2,y-8]],color);break;
   case "dragon":line(g,[[x-11,y+6],[x-22,y-13],[x-31,y-19]],color,5);line(g,[[x+11,y+6],[x+22,y-13],[x+31,y-19]],color,5);break;
   case "plant":line(g,[[x,y+7],[x,y-19]],color,3);g.fillStyle="#b3d68a";ellipse(g,x-9,y-14,10,5);ellipse(g,x+10,y-21,11,5);break;
   case "spirit":g.beginPath();g.ellipse(x,y-20,23,7,0,0,Math.PI*2);g.strokeStyle="#c1e3ee";g.lineWidth=2;g.stroke();break;
   case "undead":g.fillStyle="#0e1420";ellipse(g,x-8,y+4,5,6);ellipse(g,x+8,y+4,5,6);break;
   case "construct":for(const dx of [-11,11]){g.fillStyle="#26333b";ellipse(g,x+dx,y+7,6,6);g.fillStyle=color;ellipse(g,x+dx,y+7,3,3);}break;
  }
 }
 function energy(g,c,t,alive){
  const color=energyColors[c.energy];if(!color||!alive)return;
  if(c.energy==="metabolic"){
   const [x,y]=anchor[c.shape]||anchor.human;glow(g,x,y+39,24+Math.sin(t*3)*4,color,.32+.08*Math.sin(t*3));
  }else if(c.energy==="mana"){
   glow(g,128,150,94,color,.12);
   for(let i=0;i<11;i++){const a=t*.8+i*Math.PI*2/11,x=128+Math.cos(a)*(79+12*Math.sin(i)),y=151+Math.sin(a)*(62+16*Math.cos(i));glow(g,x,y,8,color,.8);g.fillStyle="#e0d2ff";ellipse(g,x,y,1.8,1.8);}
  }else if(c.energy==="electric"){
   for(let i=0;i<4;i++){const a=t*2+i*1.58,x=128+Math.cos(a)*72,y=148+Math.sin(a)*74;const pts=[[x,y],[x+7,y-15],[x-7,y-23],[x+9,y-37]];line(g,pts,"#51b8ee65",7);line(g,pts,"#d5faff",1.8);}
  }else if(c.energy==="data"){
   for(let i=0;i<18;i++){const x=38+((i*43+Math.floor(t*12)*13)%180),y=49+((i*29+Math.floor(t*5)*7)%203);g.fillStyle=i%4===0?"#d9ffef":"#58ddb78a";g.fillRect(x,y,4+i%4*4,2+i%3);}
  }
 }
 function stateFX(g,s,t){
  if(!s.status)return;const st=s.status;
  if(st.cold||st.freeze){for(let i=0;i<12;i++){const x=65+i%4*41,y=65+Math.floor(i/4)*69;polygon(g,[[x-4,y+8],[x,y-13],[x+7,y+5]],"#a8e6ffbd");}}
  if(st.burn){for(let i=0;i<8;i++){const x=64+i*18,y=207-Math.sin(i+t*4)*18;glow(g,x,y,22,"#fc7134",.5);polygon(g,[[x-5,y+8],[x+1,y-20-Math.sin(t*4+i)*9],[x+8,y+7]],"#ffac52c2");}}
  if(st.poison){for(let i=0;i<7;i++)glow(g,70+i*20,170+Math.sin(t+i)*31,15,"#82ce50",.5);}
  if(st.corrode||st.rot||st.weather){for(let i=0;i<13;i++){const x=62+i*11,y=92+(i*47)%132;glow(g,x,y,10,st.corrode?"#b66a35":st.rot?"#655535":"#bebcb0",.45);}}
  if(st.electric)for(let i=0;i<3;i++)line(g,[[63+i*61,96],[79+i*61,124],[64+i*61,142],[83+i*61,169]],"#c2f3ff",1.5);
 }
 function render(target,s,time=0){
  if(!target||!s)return;const g=target.getContext("2d");if(!g)return;
  const c=s.config,mat=materials[c.material]||materials.neutral,form=c.shape||"human",t=time/1000,alive=(s.hp??100)>0&&(s.energy??100)>0;
  const w=target.width,h=target.height,scale=Math.min(w/W,h/H);
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.save();g.translate((w-W*scale)/2,(h-H*scale)/2);g.scale(scale,scale);
  const ground=g.createRadialGradient(128,268,4,128,268,83);ground.addColorStop(0,"#00000094");ground.addColorStop(1,"#00000000");g.fillStyle=ground;ellipse(g,128,268,83,16);
  g.save();g.globalAlpha=mat.alpha*(alive?1:.34);
  if(c.material==="gas")glow(g,128,163,89,"#a4c7d2",.35);
  const breathing=alive&&c.energy==="metabolic"?Math.sin(t*2.1)*.012:0;g.translate(128,265);g.scale(1+breathing,1+breathing);g.translate(-128,-265);
  g.drawImage(body(form,c.material),0,0);
  species(g,c);g.restore();
  energy(g,c,t,alive);stateFX(g,s,t);g.restore();
 }
 // Visual-only mappings for the original 18 enemies. No stats or behavior altered.
 const legacy={
  goblin:["beast","human","flesh","metabolic"],guard:["construct","human","metal","mana"],captain:["undead","human","gas","mana"],
  beast:["beast","quadruped","flesh","metabolic"],slime:["spirit","amorphous","water","mana"],watcher:["undead","human","gas","mana"],
  golem:["construct","human","rock","mana"],errbat:["beast","wing","flesh","data"],hollow:["undead","human","metal","mana"],
  nullknight:["construct","human","information","data"],bugling:["beast","wing","information","data"],malware:["construct","human","information","data"],
  dragon:["dragon","wing","flesh","data"],wraith:["undead","wing","gas","data"],whitenull:["construct","human","information","data"],
  blacksignal:["construct","human","information","data"],keeper:["construct","human","metal","data"],root:["spirit","amorphous","information","data"]
 };
 function enemyConfig(id){const v=legacy[id];return v?root.BioMaster.config({species:v[0],shape:v[1],material:v[2],energy:v[3]}):null;}
 root.MonsterVisual=Object.freeze({render,enemyConfig,materials,accents,energyColors});
})(typeof window!=="undefined"?window:globalThis);
