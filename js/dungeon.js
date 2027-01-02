"use strict";

window.Dungeon = (() => {
  let sites={},env={}, obstacles={}, bio={}, defeated=new Set(), layout, fixtures, opened, burned, outdoors, unstable, digital, distortionUntil=0;
  const canvas = document.querySelector("#view");
  const view = canvas.getContext("2d", {alpha:false,willReadFrequently:true});
  const map = document.querySelector("#map").getContext("2d");
  const directions = [[0,-1],[1,0],[0,1],[-1,0]];
  const names = ["N","E","S","W"];
  const depth = new Float32Array(canvas.width/2);
  const obstacleSurface=document.createElement("canvas");
  obstacleSurface.width=obstacleSurface.height=256;
  const obstacleContext=obstacleSurface.getContext("2d");
  // Fixed world-space panels, not camera-facing sprites. Ray intersection gives
  // the depth and texture coordinate for each screen column.
  function fixedObstacle(item,state,art,w,horizon,focal,dx,dy,time){
    const kind=state?.kind;
    const wall=['wood','metal','plant','barrier'].includes(kind)||['D01','D05'].includes(state?.id);
    const mass=['icewall','rock','rubble'].includes(kind);
    if(!wall&&!mass)return false;
    const g=obstacleContext;
    const base=FloorPlane.HEIGHT, panelHeight=1.52, panelTop=base-panelHeight;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,256,256);
    g.setTransform(256/panelHeight,0,0,256/panelHeight,128,-256*panelTop/panelHeight);
    ObstacleArt.draw(g,art,state,time);
    const box=item.state?.axis==="box"&&wall;
    const axes=box?[[1,0,.34],[1,0,-.34],[0,1,.34],[0,1,-.34]]:(mass||item.state?.axis==="cross")?[[1,0],[0,1]]:item.state?.axis==='y'?[[0,1]]:[[1,0]];
    for(let i=0;i<depth.length;i++){
      const lens=(2*(i*2+1)/w-1)*.71,rx=dx-dy*lens,ry=dy+dx*lens;
      const hits=[];
      for(const [ax,ay,offset=0] of axes){
        const den=rx*ay-ry*ax;if(Math.abs(den)<1e-8)continue;
        const ox=item.x+ay*offset-camera.x,oy=item.y+ax*offset-camera.y;
        const z=(ox*ay-oy*ax)/den;
        if(z<=.06||z>=depth[i])continue;
        const u=((camera.x+rx*z-item.x)*ax+(camera.y+ry*z-item.y)*ay)/(box?.68:.98)+.5;
        if(u<0||u>=1)continue;
        hits.push({z,u});
      }
      hits.sort((a,b)=>b.z-a.z);
      for(const {z,u} of hits){const scale=focal/z;view.drawImage(obstacleSurface,Math.floor(u*256),0,1,256,i*2,horizon+panelTop*scale,2,panelHeight*scale);}
    }
    return true;
  }
  const texture = document.createElement("canvas");
  texture.width = texture.height = 128;
  const stone = texture.getContext("2d");
  let seed = 719;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function paintStone() {
    stone.fillStyle = "#241e18";
    stone.fillRect(0,0,128,128);
    for (let row = 0; row < 4; row++) {
      for (let col = -1; col < 4; col++) {
        const x = col*44 + (row%2)*22;
        const y = row*32;
        const tone = 65 + Math.floor(random()*23);
        const gradient = stone.createLinearGradient(x,y,x+10,y+32);
        gradient.addColorStop(0,`rgb(${tone+24},${tone+14},${tone+2})`);
        gradient.addColorStop(.14,`rgb(${tone+7},${tone},${tone-10})`);
        gradient.addColorStop(.87,`rgb(${tone},${tone-8},${tone-18})`);
        gradient.addColorStop(1,"#282018");
        stone.fillStyle = gradient;
        stone.fillRect(x+1,y+1,42,30);
      }
    }
    for (let i = 0; i < 5000; i++) {
      stone.fillStyle = random()>.51 ? "#d0a58116" : "#0002";
      stone.fillRect(random()*128,random()*128,1+random()*3,1+random()*2);
    }
  }
  paintStone();
  const props=Array.from({length:6},(_,i)=>{
    const img=new Image();img.src="assets/relic"+i+".webp";return img;
  });
  const themes=Array.from({length:6},(_,i)=>{
    const img=new Image();img.src="assets/stone"+i+".webp";return img;
  });
  let currentFloor,rested,lights,nav;
  let theme=0,upper=false;
  const campArt=new Image();campArt.src="assets/camp.webp";
  const masonry=[0,1,3].map(i=>{
    const img=new Image();img.src="assets/crypt"+i+".webp";return img;
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let pose, camera, motion, visited, frame, lastDraw;
  const cell = (x,y) => layout[y]?.[x] ?? "#";
  function ahead() {
    const [dx,dy]=directions[pose.dir];
    const x=pose.x+dx, y=pose.y+dy;
    return {tile:cell(x,y),key:`${x},${y}`};
  }
  function reset(floor, explored, openedChests, burnedFixtures, spawn, environment={}, specimens={}, defeatedEnemies=new Set(),prepared={},spent=new Set(),navigation={}) {
    nav=navigation;
    currentFloor=floor;rested=spent;lights=[];
    sites=prepared;
    env=environment;bio=specimens;defeated=defeatedEnemies;
    layout = floor.map;
    upper=floor.tier!==undefined;
    theme=floor.tier??Math.max(0,Math.floor((window.Chapter?.floors?.indexOf(floor)??0)/5));
    obstacles=floor.obstacles??{};
    outdoors=!!floor.outdoors;
    unstable=!!floor.unstable;
    digital=floor.digital??0;
    distortionUntil=0;
    opened = openedChests;
    burned = burnedFixtures;
    fixtures = [];
    layout.forEach((row, y) => [...row].forEach((tile, x) => {
      if (tile === "S") pose = {x,y,dir:0};
      if(tile==="S"&&nav.up)fixtures.push({x:x+.03,y:y+.5,type:"up"});
      if(tile==="T")lights.push([x+.5,y+.5]);
      const type = {V:"bio",Q:"obstacle", H:"campfire", L:"library", Y:"target", C:"chest", R:"rest", X:"gate", O:"portal",Z:"sealed",G:"fault"}[tile];
      if (type) fixtures.push({x:x+.5,y:y+.5,type,key:`${x},${y}`,state:tile==="Y"?floor.practiceTarget:tile==="Q"?obstacles[`${x},${y}`]:null});
    }));
    for(const [key,id] of Object.entries(floor.enemies||{})){
      const [x,y]=key.split(",").map(Number);fixtures.push({x:x+.5,y:y+.5,type:"enemy",key,state:MonsterShadow.formFor(Chapter.enemies[id])});
    }
    if(spawn) pose={...spawn};
    camera = {x:pose.x+.5,y:pose.y+.5,angle:-Math.PI/2+pose.dir*Math.PI/2};
    motion = null;
    visited = explored;
    visited.add(key());
    lastDraw = 0;
    draw(0,0);
    drawMap();
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function key() {
    return `${pose.x},${pose.y}`;
  }
  function tick(time) {
    let bob = 0;
    if (motion) {
      const amount = Math.min(1,(time-motion.start)/motion.duration);
      const eased = amount*amount*(3-2*amount);
      for (const key of ["x","y","angle"]) {
        camera[key] = motion.from[key] + (motion.to[key]-motion.from[key])*eased;
      }
      bob = motion.walk ? Math.sin(amount*Math.PI)*5 : 0;
      if (amount === 1) motion = null;
      draw(time,bob);
    } else if (!reduced.matches && time-lastDraw > 100) {
      draw(time,0);
    }
    frame = requestAnimationFrame(tick);
  }
  function update(walk,angleDelta=0) {
    const to = {x:pose.x+.5,y:pose.y+.5,angle:camera.angle+angleDelta};
    if (reduced.matches) {camera = to;draw(performance.now(),0);}
    else motion = {from:{...camera},to,start:performance.now(),duration:walk?220:245,walk};
    drawMap();
  }
  function turn(step) {
    if (motion) return false;
    pose.dir = (pose.dir+step+4)%4;
    update(false,step*Math.PI/2);
    return true;
  }
  function step(direction) {
    if (motion) return null;
    const [dx,dy] = directions[pose.dir];
    const x = pose.x+dx*direction, y = pose.y+dy*direction;
    const tile = cell(x,y);
    if (tile === "#") return "#";
    if (tile === "Y") return "target";
    if (tile === "V") {visited.add(`${x},${y}`);drawMap();return "bio";}
    if (tile === "L") return "library";
    if ("XOZ".includes(tile)||tile==="G"&&!opened.has(SidePaths.gateKey(currentFloor,x+","+y))) {
      visited.add(`${x},${y}`);
      drawMap();
      return tile;
    }
    if(tile==="Q"&&!burned.has(`${x},${y}`)&&(!env[`${x},${y}`]||Environment.blocked(env[`${x},${y}`]))){visited.add(`${x},${y}`);drawMap();return "obstacle";}
    pose.x=x;
    pose.y=y;
    visited.add(`${x},${y}`);
    update(true);
    return tile==="G"?".":tile;
  }
  function drawOutdoors(w,h,horizon,time) {
    const sky=view.createLinearGradient(0,0,0,horizon);
    sky.addColorStop(0,"#101629");
    sky.addColorStop(1,"#434760");
    view.fillStyle=sky;
    view.fillRect(0,0,w,horizon);
    const ground=view.createLinearGradient(0,horizon,0,h);
    ground.addColorStop(0,"#1b211c");
    ground.addColorStop(1,"#383222");
    view.fillStyle=ground;
    view.fillRect(0,horizon,w,h-horizon);
    const dx=Math.cos(camera.angle), dy=Math.sin(camera.angle);
    const focal=w/1.42;
    const ruins=campArt;
    if(ruins.naturalWidth){
      const width=ruins.naturalWidth*.53;
      const pan=(ruins.naturalWidth-width)*(.5+.49*dx);
      const bottom=horizon+h*.19;
      view.drawImage(ruins,pan,0,width,ruins.naturalHeight,0,0,w,bottom);
      const ground=view.createLinearGradient(0,bottom-50,0,h);
      ground.addColorStop(0,"#35282800");ground.addColorStop(.34,"#332529");ground.addColorStop(1,"#0d0e15");
      view.fillStyle=ground;view.fillRect(0,bottom-50,w,h-bottom+50);
      const light=view.createRadialGradient(w*.5,h*.78,1,w*.5,h*.78,w*.48);
      light.addColorStop(0,"#f08b3744");light.addColorStop(1,"#b7531300");
      view.fillStyle=light;view.fillRect(0,horizon,w,h);
    }
    for(const tuft of ruins.naturalWidth?[]:grass){
      const rx=tuft.x-camera.x, ry=tuft.y-camera.y;
      const distance=rx*dx+ry*dy;
      if(distance<.36) continue;
      const x=w/2+focal*(ry*dx-rx*dy)/distance;
      const y=horizon+focal*.62/distance;
      const size=focal*.045/distance;
      view.fillStyle=tuft.color;
      view.fillRect(x,y-size,2*size,size);
    }
    depth.fill(Infinity);
    drawFixtures(w,horizon,focal,dx,dy,time);
  }
  const grass=Array.from({length:160},()=>{
    const x=random()*9, y=random()*9;
    return {x,y,color:random()<.5?"#4b4630":"#2a2f24"};
  });
  function particles(sealed,time){
    const t=reduced.matches?0:time/1000;
    const state=sealed?2:nav.first?0:opened.has("portal")?3:nav.seen?.has("analyzed")?2:1;
    const count=[20,24,30,40][state],rgb=sealed?"255,175,79":state?"88,237,226":"220,232,249";
    function glow(x,y,r,alpha){
      const g=view.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,"rgba("+rgb+","+alpha+")");g.addColorStop(1,"rgba("+rgb+",0)");
      view.fillStyle=g;view.fillRect(x-r,y-r,r*2,r*2);
    }
    view.globalCompositeOperation="lighter";
    view.save();view.translate(0,.62);view.scale(1,.19);glow(0,0,.31,.08+state*.06);view.restore();
    for(let j=0;j<count;j++){
      const seed=(j*.618034)%1;
      const u=1-((seed+t*(.066+state*.015+(j%3)*.002))%1);
      const angle=(sealed?-1:1)*(u*8.4+(j%2)*Math.PI+t*(.45+.11*state))+(state<2?Math.sin(j*36+t)*.62:0);
      const x=state ? .265*u*Math.cos(angle):.235*Math.sin(31*j+t*.37);
      const y=state ? .045+.46*u*Math.sin(angle):.5*Math.cos(17*j+t*.34);
      const r=.005+.009*((j*7)%13)/12+.002*Math.sin(t*2+j);
      view.globalAlpha=Math.min(1,u*6,(1-u)*9)*(.7+.26*Math.sin(t*1.8+j));
      glow(x,y,r*5,.34);glow(x,y,r*2,.8);
      view.fillStyle="#fffce8";view.beginPath();view.arc(x,y,r*.61,0,Math.PI*2);view.fill();
    }
  }
  function stairDoor(){
    // Inset the stairwell inside the existing carved stone arch.
    view.scale(.51,.51);view.translate(-.5,-.5);
    view.drawImage(props[2],0,0,1,1);
    view.beginPath();view.moveTo(.38,.91);view.lineTo(.38,.23);
    view.quadraticCurveTo(.5,.06,.64,.23);view.lineTo(.64,.91);view.clip();
    const light=view.createRadialGradient(.5,.31,.04,.5,.31,.46);
    light.addColorStop(0,"#fff9cf");light.addColorStop(.42,"#cbb78b");light.addColorStop(1,"#352a24");
    view.fillStyle=light;view.fillRect(0,0,1,1);
    for(let i=0;i<10;i++){
      const y=.41+i*.027+i*i*.003,r=.046+i*.016;
      view.fillStyle="hsl(34,17%,"+(68-6*i)+"%)";view.fillRect(.5-r,y,r*2,.09);
      view.fillStyle="hsl(40,35%,"+(90-5*i)+"%)";view.fillRect(.5-r,y,r*2,.009+i*.001);
    }
    const shade=view.createLinearGradient(.38,0,.64,0);
    for(const [at,color] of [[0,"#080604ed"],[.36,"#45270a11"],[.65,"#45270a00"],[1,"#0e0804eb"]])shade.addColorStop(at,color);
    view.fillStyle=shade;view.fillRect(.38,.17,.26,.75);
    if(themes[0].naturalWidth){
      view.save();view.globalCompositeOperation="multiply";view.globalAlpha=.48;
      view.drawImage(themes[0],.38,.41,.26,.52);view.restore();
    }
    view.fillStyle="#211710";view.beginPath();view.moveTo(.38,.15);view.lineTo(.43,.24);view.lineTo(.43,.82);view.lineTo(.38,.92);view.fill();
    view.fillStyle="#b99965";view.fillRect(.427,.24,.004,.58);
  }
  function draw(time,bob) {
    lastDraw = time;
    const {width:w,height:h} = canvas;
    const horizon = h*.51+bob;
    if(outdoors){drawOutdoors(w,h,horizon,time);return;}
    const voidZone=digital>=4;
    const lamp = reduced.matches ? 1 : .96+Math.sin(time/173)*.022+Math.sin(time/63)*.019;
    view.fillStyle="#1a1510";
    view.fillRect(0,0,w,h);
    const ceiling=view.createLinearGradient(0,0,0,horizon);
    ceiling.addColorStop(0,voidZone?"#1c2426":"#31281e");
    ceiling.addColorStop(1,voidZone?"#090b0c":"#120f0c");
    view.fillStyle=ceiling;
    view.fillRect(0,0,w,horizon);
    const ground=view.createLinearGradient(0,horizon,0,h);
    ground.addColorStop(0,voidZone?"#07090a":"#17120f");
    ground.addColorStop(.5,voidZone?"#1c282a":"#393027");
    ground.addColorStop(1,voidZone?"#293236":"#4b3b2a");
    view.fillStyle=ground;
    view.fillRect(0,horizon,w,h);
    if(upper){
      const sky=view.createLinearGradient(0,0,0,horizon);
      sky.addColorStop(0,"#06081c");sky.addColorStop(.7,"#394377");sky.addColorStop(1,"#cf9660");
      view.fillStyle=sky;view.fillRect(0,0,w,horizon);
      for(let i=0;i<270;i++){
        const x=((i*172.37-camera.angle*w/1.57)%(w*4)+w*4)%(w*4);
        const y=(i*93.43)%horizon;
        view.fillStyle=i%5?"#e5efffac":"#fff5c2";view.fillRect(x,y,1+i%2,1+i%2);
      }
    }
    const forwardX=Math.cos(camera.angle), forwardY=Math.sin(camera.angle);
    const plane=.71;
    const focal=w/(2*plane);
    FloorPlane.draw(view,w,h,horizon,focal,camera,forwardX,forwardY,env,burned,digital,time,upper?layout:null,lights);
    // Mirror the paving projection at the ceiling height, before drawing walls.
    if(!upper&&masonry[0].naturalWidth){
      view.save();
      view.translate(0,horizon);view.scale(1,-1.222);
      view.globalAlpha=.5;
      view.drawImage(canvas,0,Math.ceil(horizon)+1,w,h-Math.ceil(horizon)-1,0,0,w,h-Math.ceil(horizon)-1);
      view.restore();
    }
    for (let column=0;column<w;column+=2) {
      const lens=(2*column/w-1)*plane;
      const dx=forwardX-forwardY*lens, dy=forwardY+forwardX*lens;
      const hit=trace(dx,dy);
      depth[column/2]=hit.distance;
      const wallHeight=focal*(upper?.894:1.43)/Math.max(.08,hit.distance);
      const top=horizon-wallHeight*(upper?.28:.55);
      const texX=Math.floor(hit.texture*128)%128;
      const stone=themes[theme]?.naturalWidth?themes[theme]:masonry[digital?1:0];
      if(stone.naturalWidth){
        const u=Math.floor(hit.texture*(stone.naturalWidth-2));
        view.drawImage(stone,u,0,2,stone.naturalHeight,column,top,2,wallHeight);
      }else if(voidZone){
        const fragment=(texX+Math.floor(hit.distance*3))%23;
        view.fillStyle=digital===6?(fragment<3?"#a9c6bd":"#162527"):fragment<3?"#829b9f":fragment<13?"#3b494d":"#253237";
        const offset=(digital>=5&&fragment<5)?wallHeight*.12:0;
        view.fillRect(column,top+offset,2,wallHeight-offset);
      }else view.drawImage(texture,texX,0,1,128,column,top,2,wallHeight);
      if(!stone.naturalWidth&&digital&&hit.distance>.62&&(digital>=2||texX%31<4)){
        const section=(texX+Math.floor(hit.distance*3))%16;
        view.fillStyle=voidZone?"#c3e8e98a":digital>=2?"#63aab494":"#63aab477";
        if(section<2) view.fillRect(column,top,2,wallHeight);
        for(let i=1;i<=4;i++) view.fillRect(column,top+wallHeight*i/5,2,1);
      }
      // Sample light in world space so it stays on the masonry during turns.
      let bounce=0;
      for(const [lx,ly] of lights){
        const d=(camera.x+dx*hit.distance-lx)**2+(camera.y+dy*hit.distance-ly)**2;
        bounce+=Math.max(0,1-d/4)**2;
      }
      const light=Math.max(.12,Math.min(.96,(1.18/(1+hit.distance*.49))*lamp+.23*bounce-(hit.side?.12:0)-Math.abs(lens)*.18));
      view.fillStyle=`rgba(12,10,9,${1-light})`;
      view.fillRect(column,top,2,wallHeight);
      if(bounce>0){
        view.fillStyle=digital?"#66dbea":"#ffb458";
        view.globalAlpha=Math.min(.12,bounce*.16/(1+hit.distance*.4));
        view.fillRect(column,top,2,wallHeight);view.globalAlpha=1;
      }
    }
    const veil=view.createLinearGradient(0,0,0,h);
    veil.addColorStop(0,"#05040966");
    veil.addColorStop(.54,["#59765b1a","#eb914322","#b47bff26","#33b4db23","#ff481f38","#e7dcaa32"][theme]);
    veil.addColorStop(1,"#09081122");
    view.fillStyle=veil;view.fillRect(0,0,w,h);
    drawFixtures(w,horizon,focal,forwardX,forwardY,time);
    if(unstable) {
      view.fillStyle="#8ec5b31a";
      view.fillRect(0,Math.floor(horizon-35),w,1);
    }
    if(time<distortionUntil){
      view.fillStyle="#a8e9d528";
      for(let y=8;y<h;y+=29) view.fillRect(0,y,w,2);
    }
    if(digital>=2){
      view.fillStyle=digital===3?"#80d7ce3a":"#80d7ce24";
      const line=Math.floor(horizon+31);
      for(let x=0;x<w;x+=46) view.fillRect(x,line,27,1);
    }
    const vignette=view.createRadialGradient(w/2,h*.46,w*.09,w/2,h*.53,w*.73);
    vignette.addColorStop(0,"#eab67712");
    vignette.addColorStop(.46,"#0000");
    vignette.addColorStop(1,"#060403c9");
    view.fillStyle=vignette;
    view.fillRect(0,0,w,h);
  }
  function drawFixtures(w,horizon,focal,dx,dy,time) {
    const visible=fixtures.map(item=>{
      const rx=item.x-camera.x, ry=item.y-camera.y;
      return {...item, z:rx*dx+ry*dy, side:ry*dx-rx*dy};
    }).filter(item=>item.z>.06).sort((a,b)=>b.z-a.z);
    for(const item of visible){
      if(item.type==="fault"&&opened.has(SidePaths.gateKey(currentFloor,item.key)))continue;
      if(item.type==="enemy"&&defeated.has(item.key))continue;
      const x=w/2+focal*item.side/item.z;
      const unit=focal/item.z;
      if(item.type==="obstacle"&&env[item.key]?.id==="D05"&&!env[item.key].revealed) continue;
      if(item.type==="obstacle"&&env[item.key]?.resolved) continue;
      if(item.type==="obstacle"&&(burned.has(item.key)||env[item.key]?.kind==="ground"&&!env[item.key]?.hot)) continue;
      if(!outdoors&&item.type==="obstacle"&&FloorPlane.material(env[item.key])!=="normal") continue;
      if(item.type==="obstacle"){
        const state=env[item.key],art=state?Environment.visual(state,item.state):item.state;
        if(fixedObstacle(item,state,art,w,horizon,focal,dx,dy,reduced.matches?0:time))continue;
      }
      const half=["bio","enemy","obstacle"].includes(item.type)?.82:item.type==="rest"?.32:item.type==="gate"?.47:.32;
      const left=Math.max(0,Math.floor((x-unit*half)/2));
      const right=Math.min(depth.length,Math.ceil((x+unit*half)/2));
      if(left>=right) continue;
      view.save();
      view.beginPath();
      for(let i=left;i<right;i++){
        if(item.z<depth[i]+.035) view.rect(i*2,0,2,canvas.height);
      }
      view.clip();
      view.translate(x,horizon);
      view.scale(unit,unit);
      if(item.type==="up"){
        if(dx<-.7&&props[2].naturalWidth)stairDoor();
        view.restore();continue;
      }
      if(item.type==="portal"||item.type==="sealed"){
        particles(item.type==="sealed",time);view.restore();continue;
      }
      const index={chest:opened.has(item.key)?1:0,gate:2,library:3,target:4,campfire:5}[item.type];
      const sprite=props[index];
      if(sprite?.naturalWidth){
        const scale=Math.min((half*2-.01)/sprite.naturalWidth,1.33/sprite.naturalHeight);
        const sw=sprite.naturalWidth*scale,sh=sprite.naturalHeight*scale;
        view.fillStyle="#07050bbd";view.beginPath();view.ellipse(0,.62,sw*.49,.055,0,0,Math.PI*2);view.fill();
        if(item.type==="campfire"){
          const glow=view.createRadialGradient(0,.41,.04,0,.41,.31);
          glow.addColorStop(0,"#ffa24799");glow.addColorStop(1,"#fd680000");view.fillStyle=glow;
          view.fillRect(-.54,-.13,1.08,1.08);
        }
        view.drawImage(sprite,-sw/2,.64-sh,sw,sh);
        view.restore();continue;
      }
      if(item.type==="obstacle"){
        const state=env[item.key];
        const art=state?Environment.visual(state,item.state):item.state;
        if(!ObstacleArt.draw(view,art,state,reduced.matches?0:time)) drawObstacle(art,time);
      }else if(item.type==="enemy"||item.type==="bio"){
        const sample=bio[item.key]?.subject;
        MonsterShadow.draw(view,sample?.config.shape||item.state,reduced.matches?0:time,{neutral:sample?.config.shape==="neutral",stopped:sample?BioLab.stopped(sample):false});
      }else if(item.type==="rest"||item.type==="campfire"){
        // Charred logs sit on the paving. Only an unused rest spot glows.
        const warm=!rested.has(item.key);
        view.translate(0,FloorPlane.HEIGHT-.025);
        view.fillStyle="#100d0bd9";view.beginPath();view.ellipse(0,0,.28,.065,0,0,Math.PI*2);view.fill();
        for(let k=0;k<12;k++){
          const a=k* Math.PI/6;
          view.fillStyle=k%2?"#52473c":"#706355";view.beginPath();
          view.ellipse(.215*Math.cos(a),.055*Math.sin(a)-.018,.045,.027,a*.1,0,Math.PI*2);view.fill();
        }
        for(let k=0;k<3;k++){
          view.save();view.rotate((k-1)*.38);view.fillStyle="#241912";view.fillRect(-.14,-.055,.28,.045);
          view.fillStyle=warm?"#ff9b49":"#564d43";view.fillRect(-.105,-.055,.19,.01);view.restore();
        }
        if(warm){
          const glow=view.createRadialGradient(0,-.055,0,0,-.055,.23);
          glow.addColorStop(0,"#ffae55bd");glow.addColorStop(1,"#ff591000");
          view.fillStyle=glow;view.fillRect(-.24,-.29,.48,.48);
        }
      }else if(item.type==="library"){
        view.fillStyle="#4a3025";
        view.fillRect(-.31,-.62,.62,1.24);
        const covers=["#748671","#86524a","#9b855c","#656779"];
        for(const shelf of [-.29,.12,.52]){
          view.fillStyle="#b19165";
          view.fillRect(-.32,shelf,.64,.05);
          for(let book=0;book<6;book++){
            const height=.19+(book%3)*.04;
            view.fillStyle=covers[(book+Math.round(shelf*10)+4)%covers.length];
            view.fillRect(-.25+book*.084,shelf-height,.064,height);
          }
        }
      }else if(item.type==="target"){
        view.fillStyle="#634935";
        if(item.state.durability===0){
          view.fillRect(-.25,.55,.5,.065);
          view.fillRect(-.14,.49,.31,.05);
        }else{
          view.fillRect(-.06,-.05,.12,.67);
          view.fillRect(-.24,.56,.48,.065);
          for(const [radius,color] of [[.28,"#b68a55"],[.21,"#e3c59a"],[.14,"#9d4837"],[.063,"#ead6a6"]]){
            view.beginPath();
            view.arc(0,-.12,radius,0,Math.PI*2);
            view.fillStyle=color;
            view.fill();
          }
        }
      }else if(item.type==="fault"){
        const t=reduced.matches?0:time*.001;
        const code=currentFloor.faults[item.key];
        const hue=228+(code*17)%86;
        view.translate(0,.06);view.scale(.302,.54);
        const halo=view.createRadialGradient(0,0,.05,0,0,1.05);
        halo.addColorStop(0,"#040311");halo.addColorStop(.58,"#12102c");
        halo.addColorStop(.84,"hsla("+hue+",90%,45%,.61)");halo.addColorStop(.93,"hsla("+hue+",92%,76%,.65)");halo.addColorStop(1,"transparent");
        view.fillStyle=halo;view.fillRect(-1.05,-1.05,2.1,2.1);
        for(let ring=0;ring<7;ring++){
          view.beginPath();
          for(let j=0;j<=96;j++){
            const a=j*Math.PI/48,r=.95-ring*.09+.025*Math.sin(a*6+ring+t*2)+.024*Math.cos(a*3-t);
            view.lineTo(Math.cos(a)*r,Math.sin(a)*r);
          }
          view.strokeStyle="hsla("+(hue+ring*5)+",90%,79%,"+(.95-ring*.13)+")";
          view.lineWidth=ring===0?.018:.007;view.stroke();
        }
        for(let j=1;j<53;j++){
          const a=j*27+t*.45,r=.2+.76*((j*13%53)/53);
          view.fillStyle="hsla("+hue+",90%,85%,.8)";
          view.fillRect(Math.cos(a)*r,Math.sin(a)*r,j%6?.018:.13,.009);
        }
        {
          view.strokeStyle="#e1d5ff";view.lineWidth=.024;
          view.beginPath();view.moveTo(0,-.36);view.lineTo(.36,0);view.lineTo(0,.36);view.lineTo(-.36,0);view.closePath();view.stroke();
          view.fillStyle=view.strokeStyle;
          for(let j=0;j<4;j++){
            const size=(code&(1<<j)) ? .26 : .06;
            view.fillRect((j-1.5)*.105-.024,-size/2,.048,size);
          }
        }
      }else if(item.type==="chest"){
        view.fillStyle="#23190f";
        view.fillRect(-.26,.36,.52,.24);
        view.fillStyle="#634429";
        view.fillRect(-.27,opened.has(item.key)?.26:.32,.54,.07);
        view.fillStyle="#aa8654";
        for(const band of [-.19,.15]) view.fillRect(band,.32,.035,.28);
        view.fillRect(-.028,.40,.056,.06);
      }else if(outdoors){
        view.fillStyle="#776a59";
        view.beginPath();
        view.moveTo(-.45,.62);
        view.lineTo(-.45,-.08);
        view.bezierCurveTo(-.45,-.72,.45,-.72,.45,-.08);
        view.lineTo(.45,.62);
        view.fill();
        view.fillStyle="#181b21";
        view.beginPath();
        view.moveTo(-.28,.62);
        view.lineTo(-.28,-.06);
        view.bezierCurveTo(-.28,-.49,.28,-.49,.28,-.06);
        view.lineTo(.28,.62);
        view.fill();
        view.fillStyle="#9b8b71";
        view.fillRect(-.45,.16,.17,.025);
        view.fillRect(.28,.16,.17,.025);
      }else{
        view.fillStyle="#22170f";
        view.fillRect(-.41,-.49,.82,1.09);
        view.strokeStyle="#8b6746";
        view.lineWidth=.033;
        view.strokeRect(-.41,-.49,.82,1.09);
        for(let plank=-.31;plank<.4;plank+=.12){
          view.fillStyle="#36261b";
          view.fillRect(plank,-.46,.095,1.02);
        }
        view.fillStyle="#74614d";
        view.fillRect(-.31,.07,.62,.035);
        view.fillRect(-.028,.1,.056,.065);
      }
      view.restore();
    }
  }
  function drawObstacle(o,time){
    const {style,color,id}=o;
    view.fillStyle=color; view.strokeStyle=color; view.lineWidth=.035;
    const line=(points)=>{view.beginPath();points.forEach(([x,y],i)=>i?view.lineTo(x,y):view.moveTo(x,y));view.stroke();};
    if(style==="water"||style==="hole"||style==="cracks"||style==="bridge"){
      view.fillRect(-.47,.27,.94,.34);
      view.strokeStyle=style==="hole"?"#65616a":"#ffffff80";
      for(let i=0;i<5;i++) line([[-.43,.30+i*.065],[-.12,.33+i*.065],[.15,.29+i*.065],[.43,.32+i*.065]]);
      if(style==="bridge"){view.fillStyle="#2a211b";view.fillRect(-.13,.27,.26,.34);}
      if(style==="cracks")line([[-.3,.28],[.05,.43],[-.1,.52],[.28,.6]]);
    }else if(style==="wood"||style==="bars"||style==="vines"){
      for(let x=-.43;x<.44;x+=.14)view.fillRect(x,-.48,style==="wood"?.12:.055,1.08);
      view.fillRect(-.46,-.22,.92,.055);view.fillRect(-.46,.36,.92,.055);
      if(style==="vines"){view.strokeStyle="#85bd54";for(let i=0;i<4;i++)line([[-.4+i*.2,-.5],[-.2+i*.14,-.2],[-.35+i*.2,.1],[-.1+i*.13,.6]]);}
    }else if(style==="crystal"||style==="rock"||style==="rubble"){
      for(let i=0;i<(style==="rubble"?5:3);i++){const x=-.35+i*(style==="rubble"?.16:.28),top=style==="rubble"?.16-i%2*.18:-.5+i%2*.22;view.beginPath();view.moveTo(x-.12,.6);view.lineTo(x-.14,top+.2);view.lineTo(x,top);view.lineTo(x+.17,top+.2);view.lineTo(x+.19,.6);view.closePath();view.fill();view.strokeStyle="#ffffff55";view.stroke();}
    }else if(style==="mist"||style==="wind"||style==="flame"||style==="electric"){
      for(let i=0;i<7;i++){const x=-.42+i*.13;view.globalAlpha=.45+.3*Math.sin(time/300+i);if(style==="mist"){view.beginPath();view.ellipse(x,.05+i%3*.12,.19,.28,0,0,Math.PI*2);view.fill();}else if(style==="flame"){view.beginPath();view.moveTo(x-.1,.6);view.lineTo(x,-.3+i%3*.12);view.lineTo(x+.13,.6);view.fill();}else line([[x,-.5],[x+.1,-.12],[x-.05,.1],[x+.12,.5]]);}
      view.globalAlpha=1;
    }else{
      if(id!=="D05") {view.globalAlpha=.22;view.fillRect(-.43,-.5,.86,1.1);view.globalAlpha=1;view.strokeRect(-.43,-.5,.86,1.1);for(let i=0;i<6;i++)line([[-.4,-.45+i*.18],[.4,-.45+i*.18]]);}
    }
    view.fillStyle="#111c";view.fillRect(-.28,-.74,.56,.19);view.fillStyle="#fff";view.font="bold .13px sans-serif";view.textAlign="center";view.fillText(id,0,-.60);
  }
  function trace(dx,dy) {
    let x=Math.floor(camera.x), y=Math.floor(camera.y);
    const stepX=dx<0?-1:1, stepY=dy<0?-1:1;
    const deltaX=Math.abs(1/(dx || 1e-9)), deltaY=Math.abs(1/(dy || 1e-9));
    let nextX=(dx<0?camera.x-x:x+1-camera.x)*deltaX;
    let nextY=(dy<0?camera.y-y:y+1-camera.y)*deltaY;
    let side=0, distance=0;
    do {
      if (nextX<nextY) {
        distance=nextX;
        nextX+=deltaX;
        x+=stepX;
        side=0;
      } else {
        distance=nextY;
        nextY+=deltaY;
        y+=stepY;
        side=1;
      }
    } while (cell(x,y)!=="#");
    const crossing=side?camera.x+distance*dx:camera.y+distance*dy;
    return {distance,side,texture:crossing-Math.floor(crossing)};
  }
  function drawMap() {
    map.setTransform(1,0,0,1,0,0);
    map.clearRect(0,0,108,108);
    const scale=9/Math.max(9,layout.length,layout[0].length);
    map.setTransform(scale,0,0,scale,0,0);
    for (const key of visited) {
      const [x,y]=key.split(",").map(Number);
      if(cell(x,y)==="W") continue;
      map.fillStyle=cell(x,y)==="Q"&&!burned.has(key)&&!(env[key]?.id==="D05"&&!env[key].revealed)?(env[key]?Environment.visual(env[key],obstacles[key]).color:obstacles[key].color):({O:"#61ffec",Z:"#eda260",G:opened.has(SidePaths.gateKey(currentFloor,key))?"#8d7357":"#b980ff",S:"#c2ae86",C:"#bc9251",R:"#b16a4d",H:"#c68148",L:"#ab8869",Y:"#a96a52",X:"#d6b26e"})[cell(x,y)] ?? "#8d7357";
      map.fillRect(x*12+1,y*12+1,10,10);
      const up=nav.up&&cell(x,y)==="S";
      if(up||cell(x,y)==="X"){
        map.fillStyle="#201812";map.beginPath();
        map.moveTo(x*12+6,y*12+(up?2:10));
        map.lineTo(x*12+1,y*12+(up?10:2));map.lineTo(x*12+11,y*12+(up?10:2));map.fill();
      }
    }
    for(const key of visited) {
      const [x,y]=key.split(",").map(Number);
      for(const [dx,dy] of directions) {
        const gx=x+dx, gy=y+dy;
        if(cell(gx,gy)!=="W") continue;
        map.fillStyle="#403328";
        map.fillRect(gx*12+1,gy*12+1,10,10);
        map.fillStyle="#746353";
        map.fillRect(gx*12+2,gy*12+5,8,2);
      }
    }
    for(const [key,site] of Object.entries(sites)){
      if(defeated.has(key))continue;
      const [x,y]=key.split(",").map(Number);
      if(site.field){
        map.fillStyle=({water:"#428dc3",ice:"#bcecff",wood:"#999c53"})[site.field]||"#887465";
        map.fillRect(x*12+1,y*12+1,10,10);
      }
      if(site.trap){
        map.fillStyle="#ffb342";
        map.fillRect(x*12+2,y*12+5,8,2);
        map.fillRect(x*12+5,y*12+2,2,8);
      }
      if(site.mutant){map.fillStyle="#cd76ff";map.fillRect(x*12+3,y*12+3,6,6);}
    }
    if(upper)layout.forEach((row,y)=>[...row].forEach((tile,x)=>{
      const color=({"0":"#ffb64a","1":"#aac9ff","2":"#35f9d8",X:"#ffd06a"})[tile];
      if(color){map.fillStyle=color;map.fillRect(x*12+3,y*12+3,6,6);}
    }));
    const [dx,dy]=directions[pose.dir];
    map.save();
    map.translate(pose.x*12+6,pose.y*12+6);
    map.fillStyle="#e9d5a1";
    map.beginPath();
    map.moveTo(dx*5,dy*5);
    map.lineTo(-dx*3+dy*3,-dy*3-dx*3);
    map.lineTo(-dx*3-dy*3,-dy*3+dx*3);
    map.fill();
    map.restore();
    for(const [key,o] of Object.entries(obstacles)){if(env[key]?.resolved||env[key]?.kind==="ground"&&!env[key].hot||env[key]?.id==="D05"&&!env[key].revealed||burned.has(key))continue;const [x,y]=key.split(",").map(Number);map.fillStyle=burned.has(key)?"#8d7357":env[key]?Environment.visual(env[key],o).color:o.color;map.fillRect(x*12+3,y*12+3,6,6);}
    for(const [key,unit] of Object.entries(bio)){
      const [x,y]=key.split(",").map(Number);map.fillStyle=BioLab.stopped(unit.subject)?"#706d65":"#a5bac2";map.fillRect(x*12+3,y*12+3,6,6);
    }
    document.querySelector("#compass").textContent=names[pose.dir];
  }
  function refresh(){draw(performance.now(),0);drawMap();}
  function relocate(k){const [x,y]=k.split(",").map(Number);pose.x=x;pose.y=y;motion=null;camera.x=x+.5;camera.y=y+.5;visited.add(k);drawMap();}
  function retreat(direction) {
    const [dx,dy]=directions[pose.dir];
    pose.x-=dx*direction;
    pose.y-=dy*direction;
    motion=null;
    camera.x=pose.x+.5;
    camera.y=pose.y+.5;
    draw(performance.now(),0);
    drawMap();
  }
  return {position:()=>({...pose}),reset, turn, step, relocate, ahead, behind:()=>{const [dx,dy]=directions[pose.dir];return {key:`${pose.x-dx},${pose.y-dy}`};}, drawMap, refresh, retreat, key, distort:()=>{distortionUntil=performance.now()+350;}, ready:()=>!motion, current:()=>cell(pose.x,pose.y)};
})();
