const assert=require('node:assert/strict');
global.window=global;
const noop=()=>{};
let mainDraws=0,now=0,poll;
global.performance={now:()=>now};global.setInterval=(fn)=>{poll=fn;return 1;};
const advance=(ms)=>{now+=ms;poll();};
const listeners={};
const ctx=new Proxy({}, {get(t,k){if(k==='createImageData')return (w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)});if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop:noop});return t[k]??noop;}});
class Element{
 constructor(tag='div'){this.tag=tag;this.dataset={};this.children=[];this.style={};this.classList={toggle:noop,add:noop,remove:noop};this.hidden=true;this.events={};this.width=108;this.height=108;this._text='';this.value='';}
 set textContent(t){this._text=t;this.children=[];}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 append(...x){this.children.push(...x);}
 replaceChildren(...x){this.children=x;this._text='';this.value='';}
 addEventListener(k,fn){this.events[k]=fn;}
 click(){assert.ok(!this.disabled);return this.events.click?.();}
 focus(){}
 setAttribute(){}
 getContext(){return ctx;}
}
const nodes=new Map();
function get(id){if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);}
get('view').width=480;get('view').height=460;get('view').getContext=()=>new Proxy(ctx,{get(t,k){if(k==='putImageData')return ()=>{mainDraws++;};return t[k];}});
global.document={getElementById:get,querySelector:s=>get(s.replace(/^#/,'')),createElement:t=>new Element(t),addEventListener:(k,fn)=>{listeners[k]=fn;}};
global.matchMedia=()=>({matches:true});global.requestAnimationFrame=()=>1;
global.Image=class{constructor(){this.complete=true;this.naturalWidth=640;}};
global.localStorage={getItem:()=>null};
global.DungeonSound={play:noop,wake:noop};global.MagicVFX={clear:noop,play:async()=>{},finish:async()=>{}};
for(const file of ['physical-master','chapter','arsenal','environment','digital','skill-tree','floor-plane','obstacle-art','bio-master','bio-combat','bio-lab','monster-shadow','monster-visual','world-clock','ctb'])require('../js/'+file+'.js');
const find=(root,pred)=>pred(root)?root:root.children.map(e=>find(e,pred)).find(Boolean);
const click=(parent,name)=>{const b=find(get(parent),e=>e.tag==='button'&&e._text===name);assert.ok(b,name);return b.click();};
const command=n=>click('commands',n);
const cast=n=>{command('魔法');const search=find(get('dialogFields'),e=>e.tag==='input');search.value=n;search.events.input();click('dialogFields',n);};
const fs=require("node:fs");
eval(fs.readFileSync(require.resolve('../js/dungeon.js'),'utf8').replace('function draw(time,bob) {','function draw(time,bob) {return;'));
const storage=new Map();
global.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
global.setTimeout=(fn,t)=>{now+=t;fn()};
const code=fs.readFileSync(require.resolve('../js/game.js'),'utf8');
eval(code.replace('function drawFoeGraphic(){','function drawFoeGraphic(){return;').replace('  title();\n  setInterval','  window.test={get run(){return run},get foe(){return enemy},act,heavyTurn,enemyAction,takeShard,waitLabel,attackPower,applyOutput,outputAllowed,scaledCost,reactionDamage,collect,receive,tickets,treeAllows,researchLeft,returnCost,damageFor,fields,signature,plan,balconies,patterns,beginBattle,move,enter,inspect,encode,decode,resumeGame,saveGame,finish,clock};title();\n  setInterval'));
const G=global.test,D=Dungeon;
const first=()=>get('dialogButtons').children[0].click();
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
function path(target){
 const m=Chapter.floors[G.run.floor].map;
 const seen=new Set(),q=[[D.position().x,D.position().y,[]]];
 for(const [x,y,steps] of q){
  if(x+','+y===target)return steps;
  if(seen.has(x+','+y))continue;
  seen.add(x+','+y);
  dirs.forEach(([a,b],i)=>{
   const k=(x+a)+','+(y+b);
   if(k===target||!'#QXFG'.includes(m[y+b]?.[x+a]||'#'))q.push([x+a,y+b,steps.concat(i)]);
  });
 }
}
async function walk(k){
 const steps=path(k);assert.ok(steps,k);
 for(const d of steps){
  while(D.position().dir!==d)D.turn(1);
  await G.move(1);
  for(let i=0;G.foe;i++){
   const e=G.foe,r=G.run;
   assert.ok(i<45&&r.hp>0&&get('modal').hidden,[e.name,r.hp,r.corruption,get('dialogTitle').textContent].join('/'));
   let action='sword';
   if(e.art==='root')action=i<3?'cut':'guard';
   else if(e.art==='dragon'&&e.unbound&&r.corruption<100)action='cut';
   else if(e.art==='keeper'&&r.hp>Math.ceil((70+8*(r.level-1))*.08))action='cut';
   else if(r.floor>=20&&r.hp<65&&r.shards)action='shard';
   else if(e.art==='keeper'&&r.hp>Math.floor((70+8*(r.level-1))/2))action='guard';
   else if(e.glitch)action=r.learnedSpells.has('replace')?'replace':e.opening||r.weapon==='rift'?'sword':'guard';
   else if(r.learnedSpells.has("weather")&&r.floor===2&&e.field==="rock"){await G.act("terrain","weather");continue;}
   else if(r.learnedSpells.has("fire")&&e.boss&&r.mp>=4&&r.floor<20)action='magic';
   else if(r.floor>=20&&r.hp>25)action='cut';
   else if(r.hp<40&&r.tonics&&r.floor<20)action='tonic';
   else if(r.learnedSpells.has('heal')&&r.hp<44&&r.mp>=5&&r.floor<20)action='heal';
   if(process.env.SWORD_ONLY){
    assert.equal(r.learnedSpells.size,0);
    if(e.boss&&r.floor===14&&G.heavyTurn()&&!e.opening)action="guard";
    if(e.art==="golem"&&e.turn%3!==2&&!e.opening&&action==="sword")action="guard";
    if(action==="sword"&&e.limit&&!e.opening&&r.weapon!=="rift"&&e.hp>G.damageFor("sword")){await G.act("sword","split");continue;}
   }
   assert.equal(get("commands").children.length,9);
   if(action==="cut"&&r.weapon==="rift"){
     command("武器技");await click("dialogButtons","欠刻");
   }else await G.act(action);
  }
 }
}
(async()=>{
 get('start').click();
 assert.equal(SkillTree.nodes.length,65);
 for(const {id} of SkillTree.nodes)assert.equal(G.treeAllows(id),false,id);
 assert.ok(!G.treeAllows("ice")&&G.treeAllows("return"));
 SkillTree.learnAll(G.run.learnedSpells);
 for(const {id,category} of SkillTree.nodes)assert.equal(G.treeAllows(id),category!=="digital",id);
 G.run.cycle=2;
 for(const {id} of SkillTree.nodes)assert.equal(G.treeAllows(id),true,id);
 G.run.learnedSpells.clear();
 console.log("PASS research required for all 65 nodes");
 for(let i=1;i<20;i++){
   G.enter(i,"",{x:1,y:7,dir:3});
   const prev=G.run.progress[i-1];
   prev.opened.add("2,9");prev.sites??={};prev.sites["1,2"]={field:"water"};
   G.inspect();click("dialogButtons","階段を上る");
   assert.equal(G.run.floor,i-1);assert.equal(D.ahead().tile,"X");
   assert.ok(G.run.progress[i-1].opened.has("2,9"));
   assert.equal(G.run.progress[i-1].sites["1,2"].field,"water");
   G.resumeGame(G.encode());assert.equal(D.ahead().tile,"X");
 }
 G.enter(19,"",{x:6,y:5,dir:1});
 assert.equal(D.current(),"R");
 G.run.hp=30;G.run.mp=3;
 G.inspect();
 assert.deepEqual([G.run.hp,G.run.mp,G.run.progress[19].rested.size],[30,3,0]);
 assert.equal(get("commands").children.length,9);
 console.log("PASS B20 former rest spot grants no recovery and keeps nine controls");
 console.log("PASS 19 upstairs landings, progress and save/load");
 get("start").click();
 const a=G.run.pack;
 assert.equal(G.tickets(),0);
 for(const n of [4,9,14])G.run.progress[n].defeated.add("7,2");
 assert.equal(G.tickets(),3);
 for(const n of [4,9,14])G.run.progress[n].defeated.clear();
 get("start").click();
 G.enter(0,"");
 const pack=G.run.pack;
 while(Arsenal.free(pack,"bag"))G.receive("iron");
 const extra=G.receive("sickle");assert.equal(extra,null);
 const protectedItem=pack.items[1];protectedItem.locked=true;
 const spare=pack.items[2];
 G.collect();
 assert.ok(!get("dialogButtons").textContent.includes("#"+protectedItem.uid+"Lv."));
 const choose=()=>click("dialogButtons",Chapter.gear[spare.id].name+" #"+spare.uid);
 choose();click("dialogButtons","やめる");
 assert.ok(pack.items.includes(spare));
 choose();click("dialogButtons","交換する");
 assert.ok(pack.items.includes(protectedItem)&&!pack.items.includes(spare));
 assert.ok(pack.items.some(o=>o.id==="sickle"&&o.place==="hand"));
 assert.equal(G.run.progress[0].left.length,0);
 G.decode(G.encode());
 console.log("PASS full bag, cancel swap, protected spare retained, new weapon equipped in spare slot");
 get("start").click();
 const pool=Environment.create("P01");
 const wet=Environment.create("P01");
 G.run.learnedSpells.add("cool");
 for(const [uses,available] of [[0,[2]],[5,[1,2]],[15,[1,2,3]],[35,[0,1,2,3]],[70,[0,1,2,3,4]]]){
   G.run.pack.practice.cool=uses;
   assert.deepEqual([0,1,2,3,4].filter(k=>!!G.outputAllowed("cool",k)),available);
 }
 G.applyOutput(pool,"cool",{},1);assert.equal(pool.kind,"water");
 G.applyOutput(pool,"cool",{},1);assert.equal(pool.kind,"ice");
 G.applyOutput(wet,"heat",{},4);assert.equal(wet.kind,"vapor");
 assert.deepEqual([0,1,2,3,4].map(k=>G.scaledCost(4,k)),[2,3,4,6,9]);
 G.enter(0,"");await G.beginBattle("beast",1);
 const hit=G.reactionDamage("cool",4), prior=G.foe.hp;
 await G.act("cool","sword",4);assert.equal(G.foe.hp,prior-hit);assert.equal(G.run.mp,7);
 assert.equal(G.run.pack.practice.cool,71);
 console.log("PASS output tiers, partial freeze, evaporation, MP rounding, battle forecast and one practice per cast");
 get("start").click();
 for(const [idx,f] of Chapter.floors.entries()){
   for(const [y,row] of f.map.entries()){
     assert.ok(!row.includes("F"));
     for(const [x,tile] of [...row].entries())if(tile==="Q"){
       const key=x+","+y;
       assert.ok(f.obstacles[key]&&G.run.progress[idx].environment[key],"B"+(idx+1)+"F "+key);
     }
   }
 }
 for(const n of [23,28]){
   get("start").click();G.enter(n,"",{x:2,y:3,dir:1});
   const wall=()=>G.run.progress[n].environment["3,3"];
   assert.equal(wall().id,"P05");assert.ok(Environment.blocked(wall()));
   assert.equal(G.treeAllows("fire"),false);
   assert.ok(Arsenal.equip(G.run,G.run.pack.items.find(o=>o.id==="hatchet")));
   G.run.mp=0;G.inspect();click("dialogButtons","樵の手斧で突破");
   assert.equal(G.run.mp,0);assert.ok(!Environment.blocked(wall()));
   await G.move(1);assert.equal(D.key(),"3,3");
   const state=G.run.progress[n];delete state.environment["3,3"];state.burned.add("3,3");
   G.resumeGame(G.encode());assert.equal(D.key(),"3,3");assert.equal(wall().kind,"ground");
   assert.ok(!G.run.progress[n].burned.has("3,3"));
   G.resumeGame(G.encode());assert.equal(wall().kind,"ground");
   G.enter(n,"");assert.equal(Environment.blocked(wall()),n===28);
 }
 console.log("PASS all 30 floors use environment obstacles, B24/B29 zero MP, old cleared tiles, B29 re-entry");
 get("start").click();
 // RC4-shaped save with neither armory fixtures nor starter weapons.
 delete G.run.pack;
 for(const id of ["knife","hatchet","hammer"])G.run.loot.delete(id);
 for(const progress of G.run.progress){
   delete progress.environment["1,8"];delete progress.environment["7,8"];
 }
 G.resumeGame(G.encode());assert.ok(G.run.loot.has("hammer"));
 for(let i=0;i<30;i+=5){
   G.enter(i,"",{x:7,y:7,dir:2});
   const f=Chapter.floors[i],env=G.run.progress[i].environment;
   assert.ok(Environment.blocked(env["1,8"]));
   const west=env["1,8"];
   Environment.cast(west,west.kind==="metal"?"corrode":"weather",{});
   Environment.tick(west,60);
   assert.ok(!Environment.blocked(west),west.id);
   G.run.weapon=env["7,8"].kind==="icewall"?"hammer":"hatchet";
   G.run.mp=0;
   G.inspect();first();
   assert.ok(!Environment.blocked(env["7,8"]));
   await G.move(1);await G.move(1);D.turn(1);
   for(let n=0;n<5;n++)await G.move(1);
   assert.equal(D.key(),"2,9");
   G.inspect();first();
   assert.equal(G.run.weapon,f.treasure["2,9"]);
   G.resumeGame(G.encode());
   assert.equal(D.key(),"2,9");
   assert.equal(G.run.weapon,f.treasure["2,9"]);
 }
 get("start").click();G.enter(0,"");
 G.run.weapon="hammer";
 await G.beginBattle("goblin",1);
 const base=G.damageFor("sword");
 const beforeLock=[G.foe.hp,G.run.mp,G.foe.turn];
 for(const id of ["corrode","magic","poison","barrier"])await G.act(id);
 assert.deepEqual([G.foe.hp,G.run.mp,G.foe.turn],beforeLock);
 assert.ok(!G.foe.brittle);
 for(const id of ["heat","water","corrode"])assert.ok(SkillTree.learn(id,G.run.learnedSpells));
 await G.act("corrode");
 assert.ok(G.foe.brittle&&G.damageFor("sword")>base*1.7);
 await G.act("sword","swift");assert.ok(!G.foe?.brittle);
 console.log("PASS corrosion and hammer");
 const begin=async()=>{
   get("start").click();G.enter(0,"");await G.beginBattle("beast",1);
 };
 for(const [field,rows] of Object.entries(G.fields)){
   for(const [id,next] of rows){
     await begin();G.foe.field=field;
     if(SkillTree.byId[id]){
       await G.act("terrain",id);assert.equal(G.foe.field,field);assert.equal(G.run.mp,16);
       G.run.learnedSpells.add(id);
     }
     await G.act("terrain",id);
     assert.equal(G.foe.field,next,field+"/"+id);
     assert.equal(G.run.mp,16-(id==="sword"?0:Environment.spells[id][1]));
   }
 }
 await begin();G.foe.field="water";G.run.learnedSpells=new Set(["heat","cool"]);
 await G.act("terrain","cool");assert.ok(G.foe.chilled);
 const preHeat=G.foe.hp;
 await G.act("terrain","heat");
 assert.equal(preHeat-G.foe.hp,18);assert.ok(!G.foe.chilled);
 for(const [id,counter] of [["bugling","unweave"],["wraith","scatter"]]){
   get("startFourth").click();await G.beginBattle(id,1);
   const mp=G.run.mp,hp=G.foe.hp;
   G.run.learnedSpells.add(counter);for(const key of ["fire","ice","thunder"])G.run.learnedSpells.add(key);
   for(const kind of ["magic","ice","thunder"])await G.act(kind);
   assert.deepEqual(G.run.pack.practice,{});assert.equal(G.run.mp,mp);assert.equal(G.foe.hp,hp);assert.equal(G.foe.turn,0);
   const dmg=G.attackPower(counter);await G.act(counter);
   assert.equal(G.foe.hp,hp-dmg);assert.ok(dmg>0);
 }
 get("start").click();G.enter(0,"");await G.beginBattle("goblin",1);
 const lightning=G.attackPower("thunder");
 G.run.learnedSpells.add("discharge");assert.equal(G.attackPower("thunder"),Math.ceil(lightning*1.25));
 G.run.learnedSpells.clear();
 const forecast=G.attackPower("fire");assert.equal(forecast,9);
 assert.equal(G.researchLeft(),3);G.run.learnedSpells.add("heat");G.run.learnedSpells.add("fire");assert.equal(G.researchLeft(),1);
 await G.act("magic");assert.equal(G.foe.hp,30-Math.ceil(forecast*1.25));
 assert.equal(G.run.pack.practice.fire,1);
 G.run.pack.practice.fire=70;
 assert.equal(G.attackPower("fire"),Math.ceil(forecast*1.25*1.2));
 assert.equal(G.returnCost(),4);G.run.progress[0].returns=4;assert.equal(G.returnCost(),10);
 console.log("PASS immunity costs no MP or turn, counter-spells, forecast, research and return cost");
 for(let n=3;n<30;n+=5){
   get("start").click();G.enter(n,"",{x:9,y:1,dir:2});
   const f=Chapter.floors[n],depth=3+Math.floor(n/10);
   assert.ok(f.enemies["10,1"]);
   for(let j=1;j<depth;j++)await G.move(1);
   D.turn(-1);const key="10,"+depth;
   const wall=G.run.progress[n].environment[key];
   assert.ok(Environment.blocked(wall));
   if(wall.kind==="metal"||wall.kind==="rock"){
     Environment.cast(wall,wall.kind==="metal"?"corrode":"weather",{});Environment.tick(wall,60);
   }else{
     G.run.weapon=wall.kind==="icewall"?"hammer":"hatchet";G.inspect();first();
   }
   assert.ok(!Environment.blocked(wall));await G.move(1);assert.equal(D.key(),key);
   for(let j=10;j<f.map[1].indexOf("X");j++)await G.move(1);
   D.turn(-1);for(let j=depth;j>1;j--)await G.move(1);
   assert.equal(get("modal").hidden,false);first();assert.equal(G.run.floor,n+1);
 }
 console.log("PASS six alternate routes to stairs");
 assert.equal(G.waitLabel(1000),"待ち時間は標準");
 assert.equal(G.waitLabel(500),"待ち時間は標準の半分");
 assert.equal(G.waitLabel(1460),"待ち時間は標準の146％");
 get("start").click();G.enter(20,"");
 G.run.shards=1;G.run.hp=67;G.run.mp=15;G.run.corruption=997;
 assert.equal(G.takeShard(),"グリッチ片を使った。生命が3、魔力が1回復し、汚染が2増えた。");
 assert.deepEqual([G.run.hp,G.run.mp,G.run.corruption,G.run.shards],[70,16,999,0]);
 await begin();G.foe.guarding=true;G.foe.turn=1;G.foe.balance=2;
 const previousHP=G.run.hp;
 await G.enemyAction();
 assert.ok(G.foe.opening);
 assert.ok(get("note").textContent.includes(G.foe.name+"の強打を防いで敵の体勢を崩した。あなたは"+(previousHP-G.run.hp)+"ダメージを受けた。"));
 await begin();G.foe.turn=0;G.run.hp=2;
 await G.enemyAction();
 assert.equal(G.run.hp,0);
 assert.ok(get("note").textContent.includes(G.foe.name+"の攻撃で、あなたの生命が2減った。"));
 console.log("PASS wait labels, capped recovery, guard break and remaining HP limit");
 const names=new Set();
 for(const [id,item] of Object.entries(Chapter.gear)){
   if(!item.perk)continue;
   await begin();G.run.weapon=id;G.foe.aim=1;
   names.add(G.signature().name);
   await G.act("sword","special");
   assert.equal(G.foe.parts[1].hp,["pick","crossbow"].includes(item.family)?0:2,id);
 }
 assert.equal(names.size,9);
 console.log("PASS all terrain transitions, thermal shock, nine signature strikes and boss armor");
 console.log("PASS six armories, zero MP tool routes, loot and reload");
 get("start").click();G.enter(0,"",{x:1,y:5,dir:1});
 G.run.learnedSpells=new Set(["water","cool","genWater"]);
 assert.match(get("commands").textContent,/罠を仕込む/);command("調べる");first();
 click("dialogButtons","水生成 → 水たまり");click("dialogButtons","準備を終える");
 G.resumeGame(G.encode());
 assert.ok(G.treeAllows("genWater")&&!G.treeAllows("fire"));
 assert.deepEqual(G.run.progress[0].sites["2,5"],{trap:"snare",field:"water"});
 assert.equal(G.run.kit.snare,0);
 await G.move(1);
 assert.equal(G.foe.field,"water");
 assert.equal(G.run.progress[0].sites["2,5"].trap,undefined);
 await G.act("terrain","cool");await G.act("flee");
 G.resumeGame(G.encode());await G.move(1);
 assert.equal(G.foe.field,"ice");assert.ok(!G.foe.skip);
 assert.equal(G.run.pack.practice.genWater,1);
 assert.equal(G.run.pack.practice.cool,1);
 console.log("PASS save and resume before trap, consume once, refreeze and retreat");
 get('start').click();
 command("決定");command("決定");
 for(let n=0;n<30;n++){
  const r=G.run,f=Chapter.floors[n];
  if(!process.env.SWORD_ONLY)for(const id of "heat fire weather purify heal replace inject resistPoison antidote dry harden detect repair".split(" ")){if(!G.researchLeft())break;if(!r.learnedSpells.has(id))assert.ok(SkillTree.learn(id,r.learnedSpells),id);}
  console.log(n+1,r.level,r.hp,r.weapon,r.armor);
  assert.equal(r.floor,n);
  advance(1250);G.saveGame();const raw=storage.get("abyss.campaign.1");assert.ok(raw);
  const state=G.decode(raw);assert.equal(state.run.floor,n);
  assert.throws(()=>G.decode(raw.slice(0,-2)));
  if(n===0||n===1||n===18){
   G.resumeGame(raw);assert.equal(G.run.floor,n);
   assert.deepEqual(G.clock.snapshot(),state.time);
   assert.deepEqual(D.position(),state.pose);
   assert.deepEqual(G.run.progress[n].environment,state.run.progress[n].environment);
  }
  for(const k of Object.keys(f.treasure||{})){
   if(!path(k))continue;
   await walk(k);G.inspect();
   if(!get('modal').hidden)first();
  }
  const y=f.map.findIndex(row=>row.includes('X'));
  await walk(f.map[y].indexOf('X')+','+y);
  assert.ok(!get('modal').hidden,get('note').textContent);
  first();
  if(n===19&&r.ending==="first"){
   assert.ok(r.loot.has("rift"));assert.equal(r.floor,0);
   command("決定");command("決定");assert.equal(r.floor,19);
   await walk("7,1");first();
  }
 }
 assert.equal(get('dialogTitle').textContent,'最後の門守');
 first();assert.equal(G.run.deepest,0);
 G.resumeGame(storage.get("abyss.campaign.1"));
 assert.equal(G.run.floor,29);await walk("7,1");
 click("dialogButtons","門を壊す");
 assert.equal(get('dialogTitle').textContent,'三人目の足音');
 first();assert.equal(G.run.deepest,0);
 if(process.env.SWORD_ONLY)console.log("PASS no research points spent during all 30 floors and both endings");
 console.log("PASS final floor reload, second ending, new cycle");
 // Replay side routes with real movement, combat, menus and saves.
 assert.equal(G.run.cycle,2);assert.ok(G.researchLeft()>=2);
 get("start").click();
 const east={x:12,y:4,dir:1};
 G.enter(2,"",east);G.inspect();assert.equal(G.run.side,null);assert.equal(G.run.mp,16);
 assert.ok(G.run.progress[2].seen.has("portal"));assert.ok(!G.run.progress[2].opened.has("portal"));
 G.run.cycle=2;G.run.level=60;G.run.hp=542;
 G.run.earned=56;
 const unlock=id=>{if(G.run.learnedSpells.has(id))return; for(const parent of SkillTree.byId[id].requires)unlock(parent);assert.ok(G.researchLeft()>0);assert.ok(SkillTree.learn(id,G.run.learnedSpells));};
 for(const id of [...SidePaths.spells.flat(),"replace","unweave","scatter"])unlock(id);
 // Validate final layouts rather than the source templates.
 let branchLocks=0,flat=0,boxes=0,locks=0,chests=0,accessible=0,total=0;
 for(const [i,f] of [...Chapter.floors,...SidePaths.maps].entries()){
   for(const [key,o] of Object.entries(f.obstacles||{})){
     const [x,y]=key.split(",").map(Number);
     const edge=o.axis==="x"?[1,0]:o.axis==="y"?[0,1]:null;
     if(edge){
       flat++;
       for(const sign of [-1,1])assert.equal(f.map[y+sign*edge[1]][x+sign*edge[0]],"#",i+" "+key);
     }else if(o.axis==="box"){boxes++;assert.equal(o.id,"P05");}
     else assert.ok(!["P05","P06","P07","D01"].includes(o.id));
   }
   const sites=Object.keys(f.faults||{});
   assert.equal(sites.length,f.map.join("").split("G").length-1);
   if(i>=30){branchLocks+=sites.length;assert.ok(sites.length===2||sites.length===3);continue;}
   if(i<10)continue;
   const y=f.map.findIndex(row=>row.includes("S")),x=f.map[y].indexOf("S");
   const reachable=blocked=>{
     const q=[[x,y]],seen=new Set();
     for(const [a,b] of q){
       const k=a+","+b;
       if(seen.has(k)||blocked.includes(f.map[b]?.[a]||"#"))continue;
       seen.add(k);for(const [dx,dy] of dirs)q.push([a+dx,b+dy]);
     }
     return seen;
   };
   const firstLap=reachable("#GOZ"),all=reachable("#OZ");
   if(i>=19){accessible+=firstLap.size;total+=all.size;}
   for(const [key,id] of Object.entries(f.treasure)){
     if(+key.split(",")[1]<=f.wing)continue;
     chests++;assert.ok(all.has(key)&&!firstLap.has(key));
   }
   for(const key of sites){
     assert.ok(all.has(key));locks++;
     const [a,b]=key.split(",").map(Number);
     const dir=dirs.findIndex(([dx,dy])=>".ST".includes(f.map[b-dy]?.[a-dx]));
     assert.ok(dir>=0);const [dx,dy]=dirs[dir];
     const pose={x:a-dx,y:b-dy,dir};
     G.run.cycle=1;G.enter(i,"",pose,true);
     const before=G.run.mp;await G.move(1);
     assert.equal(G.run.mp,before);assert.deepEqual(D.position(),pose);assert.match(get("note").textContent,/今の魔法/);
     G.run.cycle=2;G.run.mp=16;G.run.earned=56;
     const spells=SidePaths.spells[f.faults[key]];
     for(const id of spells)unlock(id);
     G.inspect();if(get("dialogTitle").textContent==="行き先を選ぶ")click("dialogButtons","空間を調べる");
     for(const [j,id] of spells.entries()){
       click("dialogButtons",SkillTree.name(id));
       if(j+1<spells.length){G.resumeGame(G.encode());G.inspect();if(get("dialogTitle").textContent==="行き先を選ぶ")click("dialogButtons","空間を調べる");}
     }
     G.resumeGame(G.encode());assert.ok(G.run.progress[i].opened.has(SidePaths.gateKey(f,key)));
     await G.move(1);assert.equal(D.key(),key);
   }
 }
 assert.deepEqual([flat,boxes,locks,chests,branchLocks],[19,3,31,31,71]);
 console.log("PASS orientation, 71 branch locks, 31 first-lap locks, independent saves and 31 treasure sites; B20-30 geometry",accessible,total);
 get("start").click();G.run.cycle=2;G.run.level=60;G.run.hp=542;G.run.earned=56;
 for(const id of [...SidePaths.spells.flat(),"replace","unweave","scatter"])unlock(id);
 let checked=0,sealed=0;
 for(const [route,[host,opening,levels]] of SidePaths.routes.entries()){
   G.enter(host,"",east);
   G.run.mp=140;G.inspect();click("dialogButtons","解析");
   if(opening!=="analyze")click("dialogButtons",SkillTree.name(opening));
   click("dialogButtons","分岐 1階へ");
   for(let n=0;n<levels.length;n++){
     const f=SidePaths.maps[G.run.side];
     assert.equal(f.route,route);assert.equal(f.n,n);
     G.resumeGame(G.encode());assert.equal(D.current(),"S");
     const todo=[[1,f.map.length-2,[]]],visited=new Set();
     let steps;
     for(const [x,y,way] of todo){
       if(visited.has([x,y].join()))continue;visited.add([x,y].join());
       if(f.map[y][x]==="X"){steps=way;break;}
       dirs.forEach(([dx,dy],d)=>{if(!"#Z".includes(f.map[y+dy][x+dx]))todo.push([x+dx,y+dy,way.concat(d)]);});
     }
     assert.ok(steps);
     for(const d of steps){
       while(D.position().dir!==d)D.turn(1);
       const t=D.ahead();
       if(t.tile==="G"){
         G.inspect();
         for(const id of SidePaths.spells[f.faults[t.key]])click("dialogButtons",SkillTree.name(id));
         assert.ok(G.run.rooms[G.run.side].opened.has(SidePaths.gateKey(f,t.key)));
       }
       if(t.tile==="Q"){
         Arsenal.equip(G.run,G.run.pack.items.find(o=>o.id===(G.run.rooms[G.run.side].environment[t.key].kind==="wood"?"hatchet":"hammer")));
         G.inspect();first();
       }
       await G.move(1);
       for(let i=0;G.foe;i++){
         assert.ok(i<15&&G.run.hp>0,[f.name,G.foe.hp,G.foe.glitch,G.run.corruption,G.run.mp,G.run.hp,get("dialogTitle").textContent].join());
         await G.act(G.foe.glitch?"replace":({gas:"scatter",information:"unweave"})[G.foe.visualConfig.material]||"sword");
       }
       if(t.tile!=="X")assert.equal(D.key(),t.key,f.name);
     }
     assert.ok(G.run.rooms[G.run.side].opened.has("gate"));
     for(const k of Object.keys(f.faults))assert.ok(G.run.rooms[G.run.side].opened.has(SidePaths.gateKey(f,k)));
     if(f.map.join("").includes("Z")){
       sealed++; const pos=D.position();const y=f.map.findIndex(a=>a.includes("Z")),x=f.map[y].indexOf("Z");
       const dir=dirs.findIndex(([a,b])=>f.map[y-b]?.[x-a]===".");assert.ok(dir>=0);
       const near={x:x-dirs[dir][0],y:y-dirs[dir][1],dir};
       get("modal").hidden=true;G.enter(host,"",near,true);const mp=G.run.mp;G.inspect();await G.move(1);
       assert.deepEqual(D.position(),near);assert.equal(G.run.mp,mp);assert.match(get("note").textContent,/先に進めない/);
       const mask=G.run.pack.trophies;
       G.run.pack.trophies=63;G.inspect();assert.match(get("note").textContent,/巨大な建物/);
       await G.move(1);assert.deepEqual(D.position(),near);assert.equal(G.run.mp,mp);
       G.run.pack.trophies=mask;
       G.enter(host,"",pos,true);await G.move(1);
     }
     checked++;
     if(n===levels.length-1){
       const skip=G.encode();
       click("dialogButtons","奥の記録を読む");click("dialogButtons","入口へ戻る");
       assert.deepEqual(D.position(),east);
       G.resumeGame(skip);
       G.run.level=110;G.run.hp=942;G.run.mp=100;G.run.corruption=0;
       const lr=G.run.pack.items.find(o=>o.id==="rift")||G.receive("rift");
       Arsenal.equip(G.run,lr);
       await G.move(1);click("dialogButtons","奥の気配を調べる");await click("dialogButtons","奥へ進む");
       assert.equal(G.foe.hunt,route);
       if(route===0)await G.act("analyze");
       await G.act(["decrypt","coordLock","deleteClone","overclock","nullify","paramLock"][route]);
       assert.ok(G.foe.countered,"counter "+route);
       for(let turns=0;G.foe;turns++){
         assert.ok(turns<20&&G.run.hp>0,route+":"+G.run.hp+" / "+G.foe.hp);
         await G.act("sword");
       }
       assert.equal(G.run.pack.cores[route],1);
       assert.ok(G.run.rooms[G.run.side].hunted);
       G.resumeGame(G.encode());assert.ok(G.run.pack.trophies&(1<<route));G.resumeGame(skip);await G.move(1);
       click("dialogButtons","奥の記録を読む");click("dialogButtons","入口へ戻る");
       assert.deepEqual(D.position(),east);
     }else click("dialogButtons","次の階へ");
   }
 }
 console.log("PASS six optional challenges, bypass, counters, rewards and reload");
 assert.equal(checked,30);assert.equal(sealed,2);assert.equal(G.run.memories.length,6);
 G.run.pack.trophies=63;G.enter(29,"");G.finish();click("dialogButtons","三人で門を支える");first();
 assert.equal(G.run.pack.trophies,63);
 assert.equal(G.run.cycle,3);assert.equal(G.run.memories.length,6);assert.equal(Object.keys(G.run.rooms).length,0);
 console.log("PASS 30 branch floors, 6 portals, digital barriers, save/load, third ending, cycle 3");
 get("start").click();G.run.level=100;G.run.hp=862;
 G.receive("rift");G.enter(19,"",{x:7,y:2,dir:0});
 await G.beginBattle("dragon",1);
 assert.equal(G.foe.level,80);
 for(let i=0;i<4;i++){await G.act("cut");assert.ok(G.foe?.hp>0);}
 await G.act("cut");assert.equal(G.run.corruption,100);
 while(G.foe&&G.run.hp>0)await G.act("sword");
 assert.equal(G.run.ending,"rift");
 await G.move(1);click("dialogButtons","引き返す");
 assert.equal(G.run.floor,19);G.inspect();click("dialogButtons","存在しない階段を降りる");
 assert.equal(G.run.floor,20);
 console.log("PASS level 100 dragon survives four cuts and opens B21");
 get("start").click();G.run.cycle=2;G.run.level=35;G.run.hp=342;
 G.enter(0,"",{x:1,y:5,dir:1});
 G.run.learnedSpells=new Set(["analyze","priority","overclock","nullify","deleteClone"]);
 G.run.mp=64;await G.move(1);await G.act("analyze");assert.ok(G.foe.brittle);
 await G.act("overclock");assert.ok(G.run.environmentBody.haste>0);
 G.foe.rapid=2;await G.act("nullify");assert.ok(G.foe.suppressed>0);
 G.foe.split=true;await G.act("deleteClone");assert.ok(!G.foe.split);
 await G.act("priority");assert.ok(G.run.pack.practice.priority);
 console.log("PASS five digital battle actions");
 const originalRandom=Math.random;Math.random=()=>.1;
 get("startThird").click();G.enter(0);await G.beginBattle("goblin",1);assert.ok(!G.foe.glitch);G.run.learnedSpells.add("inject");G.run.bugs=1;await G.act("inject");assert.ok(G.foe.mutated);assert.equal(G.run.bugs,0);console.log("PASS implant on revisiting B1");
 get("startThird").click();await G.beginBattle("errbat",1);assert.ok(G.foe.glitch);await G.act("replace");assert.ok(G.foe.glitch);G.run.learnedSpells.add("replace");G.run.learnedSpells.add("inject");await G.act("replace");assert.equal(G.run.bugs,1);assert.equal(G.foe.glitch,false);await G.act("inject");assert.ok(G.foe.mutated);assert.equal(G.run.bugs,0);await G.act("replace");for(let i=0;i<12&&G.foe;i++)await G.act("sword");assert.equal(G.run.shards,2);console.log("PASS extract, implant, mutation drop");
 Math.random=originalRandom;
 // Fight a real map encounter; use fixed rolls so both extremes are repeatable.
 const revisit=()=>G.enter(0,"",{x:1,y:5,dir:1});
 const site=()=>G.run.progress[0].sites["2,5"];
 get("startThird").click();revisit();
 G.run.learnedSpells=new Set(["inject","replace"]);G.run.bugs=2;
 Math.random=()=>.5;
 await G.move(1);G.foe.hp=3;G.foe.parts[1].hp=0;
 await G.act("inject");
 assert.equal(G.foe.hp,Math.ceil(G.foe.max/10));
 const maxBefore=G.foe.max;
 await G.act("inject");
 assert.equal(G.foe.stacks,2);assert.ok(G.foe.max>maxBefore);
 assert.equal(G.foe.hp,Math.ceil(G.foe.max*Math.ceil(maxBefore/10)/maxBefore/2));
 await G.act("replace");assert.equal(G.foe.glitch,false);
 const stats=[G.foe.hp,G.foe.max,G.foe.attack];
 await G.act("flee");assert.equal(site().mutant.stacks,2);
 G.enter(1,"");revisit();G.resumeGame(G.encode());await G.move(1);
 assert.deepEqual([G.foe.hp,G.foe.max,G.foe.attack],stats);
 assert.equal(G.foe.parts[1].hp,0);assert.equal(G.foe.glitch,false);
 await G.act("sword");assert.ok(!G.foe);assert.ok(!site()?.mutant);
 assert.equal(G.run.shards,2);
 get("startThird").click();revisit();G.run.learnedSpells.add("inject");G.run.bugs=1;
 await G.move(1);Math.random=()=>.999;
 await G.act("inject");assert.equal(G.run.hp,0);assert.equal(site().mutant.tier,4);
 first();G.resumeGame(G.encode());command("手帳");click("dialogButtons","変異した敵");
 assert.match(get("dialogText").textContent,/B1F/);first();click("dialogButtons","閉じる");
 revisit();Math.random=()=>.1; // Force a successful rare drop after the trap kill.
 for(let i=0;i<7;i++){
   assert.match(get("commands").textContent,/罠を仕込む/);command("調べる");click("dialogButtons","落石を仕込む");click("dialogButtons","準備を終える");
   await G.move(1);
   if(!G.foe)break;
   assert.equal(G.foe.tier,4);assert.ok(G.foe.pinned);await G.act("flee");
 }
 assert.ok(!G.foe);assert.ok(!site()?.mutant);
 assert.ok(G.run.progress[0].defeated.has("2,5"));
 Math.random=originalRandom;
 assert.equal(Chapter.gear[G.run.progress[0].left[0]].grade,4);
 console.log("PASS mutation ratio, stacking, extraction, flee, reload, death, camp list, trap kills, legendary reward");
 get("startDeep").click();await G.beginBattle("beast",1);await G.act("sword","split");assert.equal(G.foe.balance,3);await G.act("sword","split");assert.ok(G.foe.opening);const before=G.foe.hp;await G.act("sword");assert.equal(before-G.foe.hp,Math.ceil(23*1.6));assert.equal(G.foe.opening,false);console.log("PASS stagger and follow-up");
 get("startThird").click();await G.beginBattle("errbat",1);
 assert.equal(G.plan().kind,"dive");
 G.foe.turn++;G.foe.balance=1;
 assert.equal(G.plan().kind,"brace");
 G.foe.balance=4;assert.equal(G.plan().kind,"brace");
 G.foe.turn++;G.foe.hp=1;assert.equal(G.plan().kind,"heavy");
 console.log("PASS wing dive, locked intent, brace and desperation");
 for(let c=0;c<6;c++){
   get('start').click();G.enter(c*5,'');
   command('調べる');click('dialogButtons','星見の回廊');first();
   const map=G.balconies[c],order=G.patterns[c];
   const visited=new Set(),q=[[4,7,0,[]]];
   let route;
   for(const [x,y,count,steps] of q){
     if(visited.has([x,y,count].join()))continue;
     visited.add([x,y,count].join());
     if(map[y][x]==='X'){route=steps;break;}
     dirs.forEach(([dx,dy],d)=>{
       const ch=map[y+dy][x+dx];
       if(ch==='#'||ch==='X'&&count!==3)return;
       const next=count===3||!'012'.includes(ch)?count:order[count]===ch?count+1:Number(ch===order[0]);
       q.push([x+dx,y+dy,next,steps.concat(d)]);
     });
   }
   assert.ok(route,"tower "+c);
   let restored=false;
   for(const d of route){
     while(D.position().dir!==d)D.turn(1);
     await G.move(1);
     if(!restored&&G.run.progress[c*5].loft.step===1){
       const pose=D.position();G.saveGame();G.resumeGame(storage.get('abyss.campaign.1'));
       assert.deepEqual(D.position(),pose);assert.equal(G.run.progress[c*5].loft.step,1);restored=true;
     }
   }
   assert.ok(restored);assert.equal(D.current(),'C');assert.equal(G.run.progress[c*5].loft.step,3);
   console.log('PASS gallery',c+1,route.join(''));
 }
 get('start').click();await G.beginBattle('goblin',1);
 command("仲間に指示");click("dialogButtons","かばう");
 assert.ok(G.foe.allies.cover);assert.ok(G.foe.allies.ordered);
 const hp=G.run.hp;await G.act("guard");
 assert.equal(G.run.hp,hp);assert.ok(G.foe.allies.shield<16);
 command("仲間に指示");click("dialogButtons","盾打ち");
 assert.equal(G.foe.balance,2);
 await G.act('guard');
 G.run.hp=30;G.run.mp=3;
 command("仲間に指示");click("dialogButtons","祈り");
 assert.equal(G.run.hp,48);assert.equal(G.foe.allies.mana,4);
 await G.act('guard');
 const mp=G.run.mp;
 command("仲間に指示");click("dialogButtons","灯火の補給");
 assert.equal(G.run.mp,mp+5);assert.equal(G.foe.allies.mana,0);
 const encounter=D.key();await G.act('flee');
 D.relocate(encounter);await G.beginBattle("goblin",1);
 assert.equal(G.foe.allies.mana,0);
 console.log('PASS cover, order limit, bash, healing, resupply, retreat persistence');
 console.log('PASS 30 floors, saves, repair ending, new cycle');
})().catch(e=>{console.error(e);process.exitCode=1});
