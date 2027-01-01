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
for(const file of ['physical-master','chapter','arsenal','environment','digital','skill-tree','floor-plane','obstacle-art','bio-master','bio-combat','bio-lab','monster-shadow','monster-visual','dungeon','world-clock','ctb','game'])require('../js/'+file+'.js');
const find=(root,pred)=>pred(root)?root:root.children.map(e=>find(e,pred)).find(Boolean);
const click=(parent,name)=>{const b=find(get(parent),e=>e.tag==='button'&&e._text===name);assert.ok(b,name);return b.click();};
const command=n=>click('commands',n);
const cast=n=>{command('魔法');const search=find(get('dialogFields'),e=>e.tag==='input');search.value=n;search.events.input();click('dialogFields',n);};
(async()=>{
 get('testB1').click();
 // Position in front of the iron gate using actual dungeon movement.
 command('左を向く');await command('進む');await command('進む');command('右を向く');await command('進む');await command('進む');
 assert.equal(Dungeon.key(),'3,11');
 let gateDraws=0;const original=ObstacleArt.draw;ObstacleArt.draw=(g,o,s,t)=>{if(s?.id==='P06')gateDraws++;return original(g,o,s,t);};
 cast('腐食');assert.match(get('note').textContent,/劣化 3/);assert.ok(gateDraws>0);
 assert.equal(find(get('commands'),e=>e._text==='時間経過'),undefined);
 // Action commands do not advance world ticks; time flows with no input.
 command('左を向く');command('右を向く');command('調べる');
 assert.match(get('dialogText').textContent,/劣化 3/);
 advance(999);assert.match(get('dialogText').textContent,/劣化 3/);
 advance(1);assert.match(get('dialogText').textContent,/劣化 2/);
 assert.equal(Dungeon.key(),'3,11');assert.match(get('worldTime').textContent,/00:00:01/);
 advance(1000);assert.match(get('dialogText').textContent,/劣化 1/);
 const frames=mainDraws;gateDraws=0;advance(1000);
 assert.equal(Dungeon.key(),'3,11');assert.match(get('dialogText').textContent,/安全な地面.*通行可/);assert.equal(gateDraws,0);assert.ok(mainDraws>frames,'redraw occurs synchronously without RAF');
 click('dialogButtons','再設置（試験）');
 command('調べる');assert.match(get('dialogText').textContent,/金属.*通行不可/);click('dialogButtons','閉じる');
 cast('腐食');advance(1000);assert.match(get('note').textContent,/劣化 2/);
 advance(1000);assert.match(get('note').textContent,/劣化 1/);
 advance(1000);assert.match(get('note').textContent,/安全な地面.*通行可/);
 command('調べる');click('dialogButtons','再設置（試験）');command('試験補給');
 cast('腐食');cast('時間加速');assert.match(get('note').textContent,/安全な地面.*通行可/);assert.equal(Dungeon.key(),'3,11');await command('進む');assert.equal(Dungeon.key(),'3,12');
 // Another run: poison contact plus stationary DOT, no manual waiting.
 get('testB1').click();command('左を向く');await command('進む');await command('進む');command('右を向く');await command('進む');
 assert.equal(Dungeon.key(),'3,10');const hp=()=>parseInt(get('hpValue').textContent);
 assert.equal(hp(),62);advance(1000);assert.equal(hp(),51);
 // Exit the poisonous tile and stay still: DOT is independent of movement.
 await command('下がる');const poisonHp=hp();advance(1000);assert.equal(hp(),poisonHp-3);
 document.hidden=true;listeners.visibilitychange();const paused=hp();advance(60000);assert.equal(hp(),paused);
 document.hidden=false;listeners.visibilitychange();advance(1000);assert.equal(hp(),paused-3);
 // Clock advances when combat awaits input, but the combat turn is unchanged.
 get('start').click();command('野営地を歩く');await command('進む');command('右を向く');command('調べる');
 assert.match(get('objective').textContent,/ターン 1/);
 advance(3000);assert.match(get('worldTime').textContent,/00:00:03/);assert.match(get('objective').textContent,/ターン 1/);
 await command('退く');command('左を向く');for(let i=0;i<4;i++)await command('進む');
 click('dialogButtons','探索へ進む');assert.equal(get('dev').hidden,true);
 const activeFixtures=new Map();const oldTick=Environment.tick;Environment.tick=(s,...args)=>{oldTick(s,...args);if(s.id==='P15'||s.id==='P17')activeFixtures.set(s.id,s.kind);};
 const start=Dungeon.key();advance(20000);assert.equal(activeFixtures.get('P15'),'flame');assert.equal(activeFixtures.get('P17'),'charged');assert.equal(Dungeon.key(),start);assert.equal(find(get('commands'),e=>e._text==='時間経過'),undefined);
 // B3F integrated UI, paired attacks and clock update with the menu open.
 get('testB3').click();assert.equal(Dungeon.key(),'1,9');assert.equal(get('place').textContent,'生体実験区画');
 command('調べる');assert.equal(get('dialogTitle').textContent,'基準個体');
 click('dialogFields','両個体へ作用');
 let fields=get('dialogFields');
 const cards=()=>find(fields,e=>e.className==='bio-compare').children;
 assert.match(cards()[0].textContent,/HP 88/);assert.match(cards()[1].textContent,/HP 88/);
 assert.ok(cards().every(card=>find(card,e=>e.tag==='canvas'&&e.className==='bio-art')));
 click('dialogButtons','閉じる');
 command('左を向く');await command('進む');await command('進む');command('右を向く');
 assert.equal(Dungeon.key(),'3,9');command('魔法');assert.equal(get('dialogTitle').textContent,'自由実験体');
 const select=(label)=>find(fields,e=>e.tag==='label'&&e._text===label).children[0];
 select('種族').value='construct';select('身体の形').value='human';select('構成物質').value='metal';select('エネルギー源').value='mana';
 click('dialogFields','分類を適用');
 click('dialogFields','両個体へ作用');assert.match(cards()[0].textContent,/HP 94/);assert.match(cards()[1].textContent,/HP 88/);
 const operation=find(fields,e=>e.className==='bio-operation');operation.value='corrode';operation.events.change();
 click('dialogFields','両個体へ作用');assert.match(cards()[0].textContent,/腐食/);const before=cards()[0].textContent;advance(1000);assert.notEqual(cards()[0].textContent,before);assert.equal(Dungeon.key(),'3,9');
 click('dialogButtons','再設置');assert.match(cards()[0].textContent,/HP 100/);assert.match(cards()[1].textContent,/HP 100/);assert.equal(select('構成物質').value,'metal');
 click('dialogButtons','閉じる');command('実験区画');click('dialogButtons','身体の形（前半）');assert.equal(Dungeon.key(),'1,15');
 command('調べる');assert.match(get('dialogTitle').textContent,/人型/);click('dialogButtons','閉じる');
 // Normal enemy shadows are present on the original B1 route; defeated keys are omitted.
 let enemyDraws=0;const shadow=MonsterShadow;
 global.MonsterShadow={...shadow,draw(...args){enemyDraws++;return shadow.draw(...args);}};
 // Direct rendering of a compact floor with one visible enemy.
 const defeated=new Set();Dungeon.reset({map:['#####','#.E.#','#.S.#','#####'],enemies:{'2,1':'goblin'}},new Set(),new Set(),new Set(),{x:2,y:2,dir:0},{},{},defeated);
 assert.ok(enemyDraws>0);enemyDraws=0;defeated.add('2,1');Dungeon.refresh();assert.equal(enemyDraws,0);
 // Composite art can be used in an actual battle and switched back without changing its stats.
 get('startDev').click();
 const destination=find(get('dialogFields'),e=>e.tag==='select'&&e.children.some(o=>o.value===4));
 assert.ok(destination);destination.value='4';click('dialogButtons','適用してボス戦を開始');
 assert.equal(get('foeGraphic').hidden,false);assert.equal(get('foeArtToggle').hidden,false);
 const battleName=get('foeName').textContent,battleHp=get('foeHp').style.width;
 get('foeArtToggle').click();assert.equal(get('foeGraphic').hidden,true);assert.equal(get('foeBody').dataset.composite,'false');
 get('foeArtToggle').click();assert.equal(get('foeGraphic').hidden,false);assert.equal(get('foeName').textContent,battleName);assert.equal(get('foeHp').style.width,battleHp);
 // Speed 200 vs 100: same periodic poison at logical t=10,20,30,40.
 get('startDev').click();
 const inputFor=label=>find(get('dialogFields'),e=>e.tag==='label'&&e._text===label).children[0];
 const poisonLabel='試験：主人公の毒（10刻単位）',enemyPoisonLabel='試験：敵の毒（10刻単位）';
 inputFor('主人公速度').value=200;inputFor('敵速度').value=100;
 inputFor(poisonLabel).value=4;inputFor(enemyPoisonLabel).value=4;
 click('dialogButtons','CTB試験戦');
 assert.match(get('ctbOrder').textContent,/速度 自200 敵100/);
 assert.match(get('ctbOrder').textContent,/CTB 5刻/);
 assert.equal(hp(),70);assert.equal(get('foeHp').style.width,'100%');
 const startStatus=get('spellStatus').textContent;
 advance(60000);assert.equal(hp(),70);assert.equal(get('foeHp').style.width,'100%');
 assert.equal(get('spellStatus').textContent,startStatus);
 await command('防御');assert.equal(hp(),67);assert.equal(get('foeHp').style.width,'97%');
 assert.match(get('spellStatus').textContent,/毒 30刻/);
 assert.match(get('objective').textContent,/あなたの手番/);
 await command('防御');assert.ok(hp()<67);assert.equal(get('foeHp').style.width,'97%');
 const p0=hp(),e0=parseFloat(get('foeHp').style.width),status0=get('spellStatus').textContent;
 command('魔法');advance(30000);
 assert.equal(hp(),p0);assert.equal(parseFloat(get('foeHp').style.width),e0);assert.equal(get('spellStatus').textContent,status0);
 click('dialogButtons','閉じる');
 // Advance to logical t40, where exactly four pulses have occurred.
 for(let i=0;i<5;i++)await command('防御');
 assert.match(get('ctbOrder').textContent,/CTB 40刻/);
 assert.equal(get('foeHp').style.width,'88%');assert.doesNotMatch(get('spellStatus').textContent,/毒/);
 const p1=hp();advance(5000);assert.equal(hp(),p1);assert.equal(get('foeHp').style.width,'88%');
 await command('退く');assert.equal(get('ctbOrder').hidden,true);
 // Lethal poison stops the next action at the pulse, not during a menu or animation.
 get('startDev').click();inputFor('主人公速度').value=200;inputFor('生命（空欄で全回復）').value=3;inputFor(poisonLabel).value=3;
 click('dialogButtons','CTB試験戦');command('魔法');advance(60000);
 assert.equal(hp(),3);assert.equal(get('dialogTitle').textContent,'戦闘魔法');
 click('dialogButtons','閉じる');await command('防御');
 assert.equal(hp(),0);assert.equal(get('dialogTitle').textContent,'力尽きた');assert.equal(get('ctbOrder').hidden,true);
 advance(5000);assert.equal(hp(),0);
 // Antidote and poison spell share the logical clock.
 click('dialogButtons','野営地へ');
 get('startDev').click();inputFor('主人公速度').value=200;inputFor(poisonLabel).value=6;
 click('dialogButtons','CTB試験戦');cast('キュアポイズン');
 await new Promise(r=>setTimeout(r,350));
 assert.doesNotMatch(get('spellStatus').textContent,/毒/);advance(1000);assert.equal(hp(),70);
 cast('ポイズン');await new Promise(r=>setTimeout(r,600));
 assert.match(get('spellStatus').textContent,/敵：毒/);
 const initialEnemy=parseFloat(get('foeHp').style.width);advance(5000);
 assert.equal(parseFloat(get('foeHp').style.width),initialEnemy);
 await command('防御');
 assert.equal(parseFloat(get('foeHp').style.width),initialEnemy-3);
 await command('退く');
 // Faster enemy takes the opening action rather than always letting player strike first.
 get('startDev').click();inputFor('主人公速度').value=100;inputFor('敵速度').value=200;
 click('dialogButtons','CTB試験戦');await new Promise(r=>setTimeout(r,500));
 assert.ok(hp()<70);assert.match(get('objective').textContent,/あなたの手番/);assert.match(get('ctbOrder').textContent,/CTB 10刻/);
 await command('退く');
 // Identical commands must yield identical combat state at different input
 // speeds, including artificial wall-clock passage during animations.
 async function compareRun(delayed){
   get('startDev').click();inputFor('主人公速度').value=150;inputFor('敵速度').value=100;
   inputFor(poisonLabel).value=5;inputFor(enemyPoisonLabel).value=5;
   click('dialogButtons','CTB試験戦');
   for(const action of ['防御','斬る','防御','斬る']){
     if(delayed){command('魔法');advance(60000);click('dialogButtons','閉じる');}
     const work=command(action);if(delayed)advance(10000);await work;
   }
   const result={hp:hp(),enemy:get('foeHp').style.width,mp:get('mpValue').textContent,order:get('ctbOrder').textContent,status:get('spellStatus').textContent};
   await command('退く');return result;
 }
 assert.deepEqual(await compareRun(false),await compareRun(true));
 // Real command path: only the sword strike changes the recovery workload.
 for(const [weapon,at,remaining] of [['trialdagger',17,92],['iron',20,88],['trialgreatsword',25,82]]){
   get('startDev').click();inputFor('武器').value=weapon;
   click('dialogButtons','CTB試験戦');
   assert.match(get('ctbOrder').textContent,/CTB 10刻/);
   const strike=find(get('commands'),e=>e._text==='斬る');
   assert.match(strike.textContent,new RegExp('負荷 '+Chapter.gear[weapon].actionLoad));
   await command('斬る');assert.match(get('ctbOrder').textContent,new RegExp('CTB '+at+'刻'));
   assert.equal(parseFloat(get('foeHp').style.width),remaining);
   await command('防御');assert.match(get('ctbOrder').textContent,new RegExp('CTB '+(at+10)+'刻'));
   await command('退く');
 }
 // Haste/slow use CTB status expiry, with heavy weapon but standard spell recovery.
 get('startDev').click();inputFor('武器').value='trialgreatsword';click('dialogButtons','CTB試験戦');
 cast('ヘイスト');await new Promise(r=>setTimeout(r,700));
 assert.match(get('ctbOrder').textContent,/CTB 16.7刻.*速度 自150 敵100/);
 assert.match(get('spellStatus').textContent,/ヘイスト/);
 await command('斬る');assert.match(get('ctbOrder').textContent,/CTB 26.7刻/);
 cast('スロウ');await new Promise(r=>setTimeout(r,700));
 assert.match(get('ctbOrder').textContent,/CTB 33.3刻.*速度 自150 敵50/);
 assert.match(get('spellStatus').textContent,/敵：スロウ/);
 const frozen=get('ctbOrder').textContent;advance(60000);assert.equal(get('ctbOrder').textContent,frozen);
 await command('防御');assert.match(get('ctbOrder').textContent,/速度 自100 敵50/);
 await command('防御');await command('防御');assert.match(get('ctbOrder').textContent,/速度 自100 敵100/);
 await command('退く');
 // Mid-recovery paralysis: greatsword at t10, enemy attack at t10 paralyzes.
 // Initial poison still pulses at 10/20/30; enemy HP 100 - 18 - 9 = 73.
 get('startDev').click();inputFor('武器').value='trialgreatsword';inputFor('試験：敵の初撃').value='paralysis';
 inputFor(enemyPoisonLabel).value=4;click('dialogButtons','CTB試験戦');
 await command('斬る');assert.match(get('ctbOrder').textContent,/CTB 35刻.*速度 自100 敵100/);
 assert.equal(parseFloat(get('foeHp').style.width),73);assert.doesNotMatch(get('spellStatus').textContent,/麻痺/);
 await command('退く');
 // B3 ability test: baseline and generated form use the same CTB engine.
 get('testB3').click();command('調べる');
 assert.match(get('dialogFields').textContent,/戦闘能力（仮値）\s*HP 60 ／ MP 12/);
 const beforeHP=hp(),beforeMP=get('mpValue').textContent,position=Dungeon.key();
 click('dialogButtons','中立基準と戦う');assert.match(get('ctbOrder').textContent,/速度 自100 敵100.*敵HP 60\/60/);
 await command('斬る');assert.match(get('ctbOrder').textContent,/敵HP 51\/60/);
 await command('防御');assert.match(get('ctbOrder').textContent,/敵 MP 8\/12/);
 await command('退く');assert.equal(Dungeon.key(),position);assert.equal(hp(),beforeHP);assert.equal(get('mpValue').textContent,beforeMP);
 command('調べる');assert.match(get('dialogFields').textContent,/前回の戦闘：中断/);click('dialogButtons','閉じる');
 command('左を向く');await command('進む');await command('進む');command('右を向く');command('魔法');
 select('種族').value='dragon';select('身体の形').value='wing';select('構成物質').value='metal';select('エネルギー源').value='mana';
 click('dialogFields','分類を適用');
 const generated=BioCombat.derive({species:'dragon',shape:'wing',material:'metal',energy:'mana'}).stats;
 assert.match(get('dialogFields').textContent,new RegExp('戦闘能力（仮値）\\s*HP '+generated.hp+' ／ MP '+generated.mp));
 const beforeLab=cards()[0].textContent;
 click('dialogButtons','実験体と戦う');await new Promise(r=>setTimeout(r,500));
 assert.match(get('ctbOrder').textContent,new RegExp('速度 自100 敵'+generated.speed));
 assert.match(get('ctbOrder').textContent,new RegExp('敵HP '+generated.hp+'/'+generated.hp));
 assert.match(get('ctbOrder').textContent,new RegExp('敵 MP '+generated.mp+'/'+generated.mp+' ／ 攻撃 '+generated.attack+' 防御 '+generated.defense+' 魔力 '+generated.magic));
 assert.equal(get('foeGraphic').hidden,false);assert.equal(get('foeArtToggle').hidden,true);
 await command('退く');assert.equal(Dungeon.key(),'3,9');assert.equal(hp(),beforeHP);
 command('魔法');assert.match(cards()[0].textContent,/HP 100 \/ 100/);assert.match(cards()[0].textContent,/前回の戦闘：中断/);click('dialogButtons','閉じる');
 // Generated victory and loss are isolated too, not progression events.
 get('dev').click();inputFor('攻撃力（空欄で装備依存）').value=999;click('dialogButtons','その場で適用');
 command('魔法');click('dialogButtons','実験体と戦う');await new Promise(r=>setTimeout(r,500));
 await command('斬る');assert.match(get('note').textContent,/生体戦で勝利/);assert.equal(Dungeon.key(),'3,9');assert.equal(hp(),beforeHP);
 get('dev').click();inputFor('攻撃力（空欄で装備依存）').value=1;click('dialogButtons','その場で適用');
 command('魔法');click('dialogButtons','実験体と戦う');await new Promise(r=>setTimeout(r,500));
 for(let i=0;i<15&&!get('ctbOrder').hidden;i++)await command('斬る');
 assert.match(get('note').textContent,/生体戦で敗北/);assert.equal(hp(),beforeHP);assert.equal(Dungeon.key(),'3,9');
 command('魔法');assert.match(cards()[0].textContent,/前回の戦闘：敗北/);click('dialogButtons','閉じる');
 // v5.6: material/energy reactions use the same BioLab state and CTB pulses.
 async function freshBio(material,energy="neutral"){
   command('魔法');select('種族').value='neutral';select('身体の形').value='neutral';select('構成物質').value=material;select('エネルギー源').value=energy;
   click('dialogFields','分類を適用');click('dialogButtons','実験体と戦う');
   await new Promise(r=>setTimeout(r,400));
 }
 async function castBio(name){cast(name);await new Promise(r=>setTimeout(r,650));}
 await freshBio('metal','mana');
 await castBio('ファイアアロー');assert.match(get('ctbOrder').textContent,/敵HP 60\/60/);
 await castBio('腐食');assert.match(get('spellStatus').textContent,/敵：腐食/);
 const corroded=get('ctbOrder').textContent;advance(60000);assert.equal(get('ctbOrder').textContent,corroded);
 await command('防御');assert.notEqual(get('ctbOrder').textContent,corroded);
 await command('退く');
 await freshBio('information','data');
 await command('斬る');assert.match(get('ctbOrder').textContent,/敵HP 60\/60/);
 await castBio('ヌル');assert.match(get('ctbOrder').textContent,/動力 50%/);
 await castBio('ヌル');assert.match(get('note').textContent,/生体戦で勝利。動力停止/);
 assert.equal(hp(),beforeHP);
 command('魔法');assert.match(cards()[0].textContent,/前回の戦闘：勝利.*動力 0%/s);click('dialogButtons','閉じる');
 await freshBio('water');
 await castBio('アイスニードル');assert.match(get('spellStatus').textContent,/敵：冷却/);
 assert.match(get('ctbOrder').textContent,/敵75/);await command('退く');
 console.log('PASS v5.6 B3 integrated magic reactions, corrosion CTB, information immunity, power-stop victory and liquid freeze');
 console.log('PASS generated creatures: B3 stats, CTB speed, HP/defense/MP, actual enemy spell, immutable bench, restored player and trial records');
 console.log('PASS integrated weapon load 700/1000/1500, guard unchanged, haste/slow, expiry, mid-recovery paralysis with poison');
 console.log('PASS exact same combat result: immediate vs 60s menu wait + 10s simulated animation delay per command');
 console.log('PASS CTB logical pulses, no damage during real-time input wait or magic menu, poison, antidote, lethal pulse and speed ratio');
 console.log('PASS composite battle display, original art toggle, unchanged HP and identity');
 console.log('PASS B3 integrated menu: paired neutral comparison, custom classification, clock effects, reset, navigation and enemy shadow removal');
 console.log('PASS world time: stationary corrosion, live menu, redraw, reset, acceleration, traversal, poison DOT, background pause and combat input wait (mock DOM/canvas)');
})().catch(e=>{console.error(e);process.exitCode=1;});
