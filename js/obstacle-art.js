"use strict";
// Obstacle art renderer. Uses authored image assets when available and falls back to local drawing.
window.ObstacleArt=(()=>{
 const cache=new Map();
 const imgCache=new Map();
 const ASSET_PATHS={
  wood:'assets/wood_barricade.webp',
  metal:'assets/iron_bars.webp',
  plant:'assets/plant_barrier.webp',
  icewall:'assets/ice_barrier.webp',
  rock:'assets/rock_boulder.webp',
  rubble:'assets/rubble_collapse.webp',
  barrier:'assets/magic_barrier.webp'
 };
 const ASSET_BOXES={
  wood:{x:-.55,w:1.10,h:1.20*543/637},
  metal:{x:-.50,w:1.00,h:1.16*558/640},
  plant:{x:-.66,w:1.32,h:1.12*486/640},
  icewall:{x:-.69,w:1.38,h:1.18*461/635},
  rock:{x:-.66,w:1.32,h:1.10*503/640},
  rubble:{x:-.71,w:1.42,h:1.16*386/632},
  barrier:{x:-.54,w:1.08,h:1.28*1172/1254}
 };
 function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;}
 function loadAsset(kind){
  if(imgCache.has(kind)) return imgCache.get(kind);
  const src=ASSET_PATHS[kind];
  if(!src) return null;
  const img=new Image();
  img.decoding='async';
  img.src=src+'?v=4.6';
  imgCache.set(kind,img);
  return img;
 }
 function drawAsset(g,kind){
  const img=loadAsset(kind);
  if(!img || !img.complete || !img.naturalWidth) return false;
  const b=ASSET_BOXES[kind]||{x:-0.52,y:-0.52,w:1.04,h:1.10};
  // Assets are cropped to their visible silhouette. Align that silhouette to the common floor plane.
  const h=b.h;
  g.drawImage(img,b.x,FloorPlane.HEIGHT-h,b.w,h);
  return true;
 }
 // Generated scene crops are used as floor textures or feathered anomaly overlays.
 const floorTextures=new Set(['water','poison','lava','mud','ice','solid','gap','bridge','cracks','charged','hotwater','sand','slime']);
 const fieldTextures=new Set(['gas','fog','sandstorm','flame','vapor']);
 function textureImage(key){
  const cacheKey='texture:'+key;
  if(!imgCache.has(cacheKey)){const img=new Image();img.decoding='async';img.src='assets/obstacles/'+key+'.webp';imgCache.set(cacheKey,img);}
  const img=imgCache.get(cacheKey);return img.complete&&img.naturalWidth?img:null;
 }
 function paintFloor(g,key){
  const img=textureImage(key);if(!img)return false;
  // Perspective trapezoid, mapping horizontal strips to the same tile footprint.
  const count=24;
  for(let i=0;i<count;i++){const a=i/count,b=(i+1)/count;const width=.66+.50*b;
   g.drawImage(img,0,img.height*a,img.width,img.height/count,-width/2,.27+.4*a,width,.4/count+.0015);}
  return true;
 }
 function paintField(g,key,alpha=.9){
  const img=textureImage(key);if(!img)return false;
  g.save();g.globalAlpha*=alpha;g.drawImage(img,-.64,-.58,1.28,1.22);g.restore();return true;
 }
 function sprite(kind){
  if(cache.has(kind)) return cache.get(kind);
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const g=c.getContext('2d'),r=rng(349+kind.length*91);
  function poly(p,fill,stroke){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.stroke();}}
  function rock(x,y,w,h,ice=false){
   const p=[[x-w*.5,y],[x-w*.47,y-h*.62],[x-w*.16,y-h],[x+w*.24,y-h*.9],[x+w*.49,y-h*.45],[x+w*.43,y]];
   const grad=g.createLinearGradient(x-w/2,y-h,x+w/2,y);
   grad.addColorStop(0,ice?'#b9eff2':'#998e79');grad.addColorStop(.48,ice?'#50899e':'#615c54');grad.addColorStop(1,ice?'#193e58':'#292825');
   poly(p,grad,ice?'#91d6df':'#766f61');
   poly([p[0],p[1],p[2],[x,y-h*.35]],ice?'#88c8d58a':'#b5a38b35');
   for(let i=0;i<25;i++){let a=x+(r()-.5)*w*.65,b=y-r()*h*.65;g.strokeStyle=ice?'#dcffff45':'#1a17164a';g.beginPath();g.moveTo(a,b);g.lineTo(a+8*r(),b+6*r());g.stroke();}
  }
  if(kind==='rock'){
   rock(125,240,224,219);rock(47,247,79,65);rock(212,248,75,78);
  }else if(kind==='icewall'){
   for(let i=0;i<7;i++)rock(33+i*31,244,55+r()*40,115+r()*122,true);
  }else if(kind==='rubble'){
   for(let i=0;i<15;i++)rock(25+r()*206,153+r()*94,35+r()*75,24+r()*75);
  }else if(kind==='plant'){
   for(let i=0;i<21;i++){
    let x=12+r()*232;g.strokeStyle=['#37492b','#687a39','#263c23'][i%3];g.lineWidth=3+r()*8;g.beginPath();
    g.moveTo(x,250);g.bezierCurveTo(x+70*(r()-.5),160,x+90*(r()-.5),70,x+45*(r()-.5),5+r()*80);g.stroke();
   }
   for(let i=0;i<160;i++){
    const x=12+r()*232,y=12+r()*230;g.save();g.translate(x,y);g.rotate(r()*6.28);
    const grad=g.createLinearGradient(-15,0,15,0);grad.addColorStop(0,'#23341c');grad.addColorStop(.5,['#79914b','#536e36','#a0a75b'][i%3]);grad.addColorStop(1,'#283e22');
    g.fillStyle=grad;g.beginPath();g.ellipse(0,0,8+r()*13,3+r()*5,0,0,7);g.fill();g.restore();
   }
  }else if(kind==='wood'){
   for(let i=0;i<7;i++){
    const x=8+i*35;const gr=g.createLinearGradient(x,0,x+32,0);gr.addColorStop(0,'#3b2416');gr.addColorStop(.3,'#92643a');gr.addColorStop(1,'#4a3020');
    g.fillStyle=gr;g.fillRect(x,12+r()*10,32,236);
    for(let j=0;j<18;j++){g.strokeStyle='#24150e55';g.beginPath();let xx=x+r()*31;g.moveTo(xx,20+r()*100);g.lineTo(xx+3*r(),245);g.stroke();}
   }
   g.fillStyle='#493623';g.fillRect(5,65,246,18);g.fillRect(5,190,246,18);
   for(let i=0;i<7;i++)for(const y of [74,199]){g.fillStyle='#a49b84';g.beginPath();g.arc(24+i*35,y,3,0,7);g.fill();}
  }
  cache.set(kind,c);
  return c;
 }
 function draw(g,o,s,t){
  let k=s?.kind || ({wood:'wood',vines:'plant',crystal:'icewall',rock:'rock',rubble:'rubble',bars:'metal'}[o.style]);
  if(!k && o.id==='P20') k='barrier';
  if(s?.kind==='barrier') k='barrier';
  const id=o.id;
  const r=rng(71+Number(id?.replace(/\D/g,'')||0));
  const line=(p,c,w=.012)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
  const path=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
  const ellipse=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();};
  const floor=[[-.33,.27],[.33,.27],[.58,.67],[-.58,.67]];

  let drewBase=false;
  if(['wood','metal','plant','icewall','rock','rubble','barrier'].includes(k)){
   drewBase=drawAsset(g,k);
  }
  if(!drewBase){
   if(['rock','icewall','rubble','plant','wood'].includes(k)){
    g.drawImage(sprite(k),-.51,FloorPlane.HEIGHT-1.15,1.02,1.15);
   }else if(k==='metal'){
    for(let i=0;i<7;i++){
     let x=-.46+i*.145;let gr=g.createLinearGradient(x,0,x+.045,0);
     gr.addColorStop(0,'#333537');gr.addColorStop(.4,s?.hot?'#ffae65':s?.decay?'#96704c':'#a6a5a0');gr.addColorStop(1,'#34312c');
     g.fillStyle=gr;g.fillRect(x,-.52,.052,1.13);path([[x-.015,-.52],[x+.026,-.62],[x+.068,-.52]],'#777773');
    }
    for(const y of [-.3,.35]){g.fillStyle='#484a48';g.fillRect(-.48,y,.96,.045);}
   } else if(['water','hotwater','ice','lava','mud','solid','sand','slime','gap','structure','charged'].includes(k)){
    g.save();g.beginPath();floor.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
    let colors={water:s?.poison?'#3f651f':'#24546b',hotwater:'#855a40',ice:'#7eafbc',lava:'#a52c10',mud:'#4e3c27',solid:'#414041',sand:'#807052',slime:'#634775',gap:'#030408',structure:'#625849',charged:'#304452'};
    path(floor,colors[k]);
    const textureKey=k==='water'&&s?.poison?'poison':k==='structure'?(s?.material==='wood'?'bridge':'cracks'):k;
    const textured=floorTextures.has(textureKey)&&paintFloor(g,textureKey);
    if(textured)g.globalAlpha*=.28;
    for(let i=0;i<55;i++){
     const x=r()*1.2-.6,y=.27+r()*.4;
     if(k==='gap'){line([[x,.28],[x*.7,.64]],'#34313b44');}
     else if(k==='structure'){line([[x,y],[x+.10,y+.025],[x+.06,y+.07]],s?.material==='wood'?'#34251c':'#272628');}
     else if(['ice','solid'].includes(k)){line([[x,y],[x+.08,y-.035],[x+.13,y+.025]],k==='ice'?'#d2eef080':'#77736d70');}
     else if(k==='lava'){line([[x,y],[x+.03,y-.025],[x+.1,y+.01]],i%2?'#ffc54c':'#f56a20',.017);}
     else{ellipse(x+Math.sin(t/500+i)*.012,y,.025+r()*.065,.003+r()*.008,k==='water'?'#a2d4d34a':k==='slime'?'#b99ec56a':'#d2b07845');}
    }
    if(textured)g.globalAlpha=1;
    if(k==='structure'&&s?.missing)path([[-.15,.27],[.12,.27],[.25,.67],[-.25,.67]],'#050509');
    if(k==='structure'&&s?.roots)for(let i=0;i<8;i++)line([[-.5,.62],[-.18,.36+i*.025],[.5,.58]],'#739245',.02);
    g.restore();line([floor[0],floor[3],floor[2],floor[1]],'#c4ad8250');
   } else if(['gas','fog','vapor','sandstorm','dark','flame','barrier'].includes(k)){
    if(fieldTextures.has(k))paintField(g,k,.92);
    if(k==='dark'){
      const gr=g.createRadialGradient(0,0,.05,0,0,.57);gr.addColorStop(0,'#030309ee');gr.addColorStop(1,'#03030900');g.fillStyle=gr;g.fillRect(-.6,-.6,1.2,1.25);
    }else if(k==='barrier'){
      for(let i=0;i<5;i++){const y=-.45+i*.22;line([[-.48,y],[-.24,y-.09],[0,y],[.24,y-.09],[.48,y]],'#c39afb99',.014);}g.strokeStyle='#e1b5ff';g.lineWidth=.02;g.strokeRect(-.48,-.5,.96,1.08);
    }else if(k!=='flame'){
      for(let i=0;i<24;i++){
        let x=(r()-.5)*.95+Math.sin(t/650+i)*.07,y=r()*.85-.35;let gr=g.createRadialGradient(x,y,0,x,y,.18);
        gr.addColorStop(0,k==='gas'?'#849b4190':k==='sandstorm'?'#b89a6980':'#bfcbd380');gr.addColorStop(1,'#00000000');g.fillStyle=gr;g.fillRect(x-.18,y-.18,.36,.36);
      }
      if(k==='sandstorm') for(let i=0;i<30;i++){let x=(r()+t/600%1)%1-.5,y=r()-.4;line([[x,y],[x+.14,y-.02]],'#ebcb8b99',.008);}
    }
   } else if(k==='digital') {
    const n=Number(id.slice(1));const hasArt=paintField(g,id,.94);g.save();if(hasArt)g.globalAlpha*=.35;const c=['#e8ab55','#7c86ed','#ed607f','#98a8e8','#d7c088','#67d8c5','#e0a36e','#8cc4ff','#c3a0f4','#f57993','#b5d47c','#65dfb5','#75a5db','#f1b36f','#d8a6cf'][n-1];
    if(n===2){path(floor,'#020206');for(let i=0;i<15;i++){let x=r()-.5,y=.29+r()*.35;path([[x,y],[x+.05,y],[x+.05,y+.03],[x,y+.03]],c+'88');}}
    else if(n===5){g.setLineDash([.045,.025]);g.strokeStyle=c;g.lineWidth=.018;g.strokeRect(-.48,-.5,.96,1.1);g.setLineDash([]);}
    else {
      for(let i=0;i<12;i++){
       let a=i*Math.PI/6+t/1800*(n%2?1:-1);
       if(n===6||n===8||n===9){line([[Math.cos(a)*.37,Math.sin(a)*.38],[Math.cos(a+.35)*.37,Math.sin(a+.35)*.38]],c,.023);} 
       else if(n===3||n===10){let x=r()-.5,y=r()-.5;g.fillStyle=c+(i%2?'99':'44');g.fillRect(x,y,.07+r()*.22,.025+r()*.06);} 
       else if(n===12){let x=(i%4-1.5)*.23,y=Math.floor(i/4)*.19-.32;ellipse(x,y,.04,.045,c+'aa');line([[x,y+.04],[x,y+.17]],c,.025);} 
       else if(n===15){let x=(i%4-1.5)*.24,y=Math.floor(i/4)*.30-.35;ellipse(x,y,.027,.027,c);line([[x,y],[x+.07,y]],c,.012);} 
       else if(n===4){g.fillStyle=c+'bb';g.font='.075px monospace';g.fillText((r()*65535|0).toString(16),r()*.75-.45,r()*.9-.4);} 
       else if(n===13){let x=r()*.8-.4,y=r()*.85-.4;line([[x,y],[x+.14,y]],c+'99',.02);} 
       else if(n===11){let x=(i%4-1.5)*.23;line([[x,-.4],[x,.48]],c+'66');ellipse(x,-.35+r()*.75,.06,.025,c);} 
       else if(n===7||n===14){let x=r()*.6-.3,y=r()*.65-.3;let d=n===14&&i%2?-1:1;line([[x-.1*d,y],[x+.1*d,y],[x+.045*d,y-.055],[x+.1*d,y],[x+.045*d,y+.055]],c,.014);} 
       else {g.strokeStyle=c+'99';g.lineWidth=.014;g.strokeRect(-.45+i*.018,-.48+i*.02,.9-i*.036,1.03-i*.04);} 
      }
      if(n===8)line([[0,-.27],[0,0],[.18,0]],c,.025);
      if(n===9)line([[.18,-.2],[-.19,0],[.18,.2]],c,.03);
      if(n===1){g.strokeStyle=c;g.lineWidth=.025;g.strokeRect(-.46,-.5,.92,1.1);g.strokeRect(-.1,-.03,.2,.19);g.beginPath();g.arc(0,-.03,.075,Math.PI,0);g.stroke();}
    }
    g.restore();if(s?.muted){g.save();g.globalAlpha*=.65;line([[-.4,.48],[.4,-.48]],'#eee',.025);g.restore();}
   } else return false;
  }

  // Status overlays and effects
  if((k==='flame')||s?.burn){
   for(let i=0;i<9;i++){
    let x=-.45+i*.11,h=.42+r()*.53+Math.sin(t/100+i)*.08;
    let gr=g.createLinearGradient(0,.62,0,.62-h);gr.addColorStop(0,'#fff0a0');gr.addColorStop(.35,'#f69b30');gr.addColorStop(1,'#db351000');
    path([[x-.11,.62],[x-.07,.62-h*.6],[x+.02,.62-h],[x+.10,.62-h*.4],[x+.12,.62]],gr);
   }
  }
  if((k==='charged')||s?.electric){
   for(let i=0;i<4;i++){
    let x=r()*.8-.4;line([[x,.58],[x+.12,.32],[x-.04,.22],[x+.10,-.05]],'#b9eaff',.012);
   }
  }
  if(s?.hot && k==='metal'){
   g.fillStyle='rgba(255,140,65,0.18)';
   g.fillRect(-.5,-.52,1,.95);
  }
  if(s?.decay && ['wood','plant','metal','rock','rubble'].includes(k)){
   g.fillStyle=s.kind==='metal'?'rgba(154,112,76,0.16)':'rgba(109,143,74,0.16)';
   g.fillRect(-.56,-.54,1.12,1.08);
  }
  return true;
 }
 return {draw};
})();
