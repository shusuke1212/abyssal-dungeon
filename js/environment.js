"use strict";
window.Environment=(()=>{
 const spells={cool:['冷却',4],heat:['加熱',4],fire:['ファイアアロー',3],rot:['腐朽',4],corrode:['腐食',4],dry:['乾燥',3],purify:['浄化',4],resistPoison:['ポイズンガード',3],antidote:['キュアポイズン',3],resistHeat:['耐熱',3],heal:['ヒール',5],resistCold:['耐寒',3],sublime:['昇華',6],weather:['風化',4],water:['水流',4],time:['時間加速',5],poison:['ポイズン',3],electric:['雷撃',6],harden:['硬化',4],sword:['剣で切る',0]};
 const names={P01:'池・水没した通路',P02:'毒の沼',P03:'溶岩の池',P04:'底なし沼',P05:'木製の壁',P06:'鉄格子',P07:'密生した植物',P08:'巨大な氷塊',P09:'巨大な岩石',P10:'崩落した通路'};
 const initial={P01:'water',P02:'water',P03:'lava',P04:'mud',P05:'wood',P06:'metal',P07:'plant',P08:'icewall',P09:'rock',P10:'rubble'};
 const labels={water:'水',lava:'溶岩',mud:'泥沼',wood:'木材',metal:'金属',plant:'植物',icewall:'氷塊',rock:'岩石',rubble:'瓦礫',ice:'凍結した足場',solid:'凝固した溶岩',sand:'砂・小石',ground:'安全な地面',hotwater:'熱湯'};
 const body=['resistPoison','antidote','resistHeat','heal','resistCold'];
 const effects={water:['cool','heat','poison','purify','electric'],hotwater:['cool','poison','purify','electric'],ice:['heat','time','purify'],lava:['cool'],mud:['cool','dry'],wood:['fire','rot','time','sword'],plant:['fire','rot','dry','time'],metal:['corrode','heat','electric','time'],icewall:['heat','sublime','cool','time'],rock:['weather','water','time'],rubble:['weather','water','rot','corrode','harden','time'],sand:['water'],solid:[],ground:[]};
 function create(id){return {id,kind:initial[id],poison:id==='P02',shallow:id==='P02',electric:0,hot:0,burn:0,decay:0,growth:0,thaw:0,wood: id==='P10',metal:id==='P10',stone:id==='P10',fixed:false,integrity:2};}
 function blocked(s){return ['wood','plant','metal','icewall','rock','rubble'].includes(s.kind)||(s.kind==='water'||s.kind==='hotwater')&&!s.shallow;}
 function opaque(s){return blocked(s)&&!['metal','water','hotwater'].includes(s.kind);}
 function allowed(s){return [...new Set([...(effects[s.kind]||[]),...body])];}
 function clear(s){s.kind='ground';s.burn=s.decay=s.hot=s.electric=s.thaw=0;}
 function crumble(s){if(!s.wood&&!s.metal&&!s.stone)s.kind='sand';}
 function tick(s,n=1){for(let i=0;i<n;i++){if(s.electric>0)s.electric--;if(s.hot>0)s.hot--;if(s.burn>0&&!--s.burn)clear(s);if(s.decay>0&&!--s.decay){if(s.kind==='rock')s.kind='sand';else if(s.kind==='rubble'){s.stone=false;crumble(s);}else clear(s);}if(s.thaw>0&&!--s.thaw){s.kind=s.kind==='icewall'?'water':s.origin||'water';}}}
 function cast(s,id,p){let msg='';if(!allowed(s).includes(id))return 'この対象には作用しない。';switch(id){
 case 'resistPoison':p.resistPoison=8;break;case 'resistHeat':p.resistHeat=8;break;case 'resistCold':p.resistCold=8;break;case 'antidote':p.poison=0;break;case 'heal':p.burn=0;p.heal=true;break;
 case 'cool':if(s.kind==='lava')s.kind='solid';else if(s.kind==='icewall'){s.integrity++;s.thaw=0;}else if(s.kind==='hotwater')s.kind='water';else{s.origin=s.kind;s.kind='ice';s.thaw=8;}s.hot=0;s.electric=0;break;
 case 'heat':if(s.kind==='ice'){s.kind=s.origin||'water';s.thaw=0;}else if(s.kind==='icewall'){s.kind='water';s.shallow=false;s.thaw=0;}else if(s.kind==='metal'){s.hot=4;s.integrity--;if(s.integrity<=0){s.kind='ground';}}else{s.kind='hotwater';s.hot=5;}break;
 case 'poison':s.poison=true;break;case 'purify':s.poison=false;break;case 'electric':s.electric=5;break;
 case 'fire':s.burn=3;break;case 'rot':if(s.kind==='rubble'){if(s.wood&&!s.fixed)p.collapse=8;s.wood=false;crumble(s);}else s.decay=3;break;
 case 'corrode':if(s.kind==='rubble'){if(s.metal&&!s.fixed)p.collapse=8;s.metal=false;crumble(s);}else s.decay=3;break;
 case 'dry':if(s.kind==='mud')clear(s);else s.decay=2;break;case 'sublime':clear(s);break;
 case 'weather':if(s.kind==='rubble'){s.stone=false;crumble(s);}else s.decay=3;break;
 case 'water':if(s.kind==='sand')clear(s);else if(s.kind==='rock'){s.integrity--;if(s.integrity<=0)s.kind='sand';}else if(s.kind==='rubble'){s.stone=false;crumble(s);}break;
 case 'time':if(s.kind==='plant'&&!s.decay&&!s.burn){s.growth++;s.integrity++;}tick(s,4);break;case 'harden':s.fixed=true;break;case 'sword':if(--s.integrity<=0)clear(s);break;
 }return `${spells[id][0]}：${describe(s)}`;}
 function hazard(s,p,contact,periodic=true){let damage=0,notes=[];const add=(n,t)=>{damage+=n;notes.push(t+' −'+n);};const heat=n=>p.resistHeat?Math.ceil(n/4):n;
 if(s&&contact){if(s.kind==='lava'){add(heat(24),'溶岩');if(!p.resistHeat)p.burn=4;}if(s.kind==='mud')add(7,'沈下');if(['water','hotwater'].includes(s.kind)&&s.poison&&!p.resistPoison){add(8,'毒接触');p.poison=5;}if(s.kind==='hotwater'||s.hot||s.burn)add(heat(8),'熱接触');if(s.electric)add(10,'感電');}
 if(periodic&&p.poison&&!p.resistPoison){add(3,'毒');}if(periodic&&p.burn&&!p.resistHeat)add(4,'火傷');if(p.collapse){add(p.collapse,'崩落');p.collapse=0;}return {damage,notes};}
 function describe(s){return [labels[s.kind],blocked(s)?'通行不可':'通行可',opaque(s)?'視界遮断':'',s.poison?'毒性あり':'',s.electric?'帯電 '+s.electric:'',s.hot?'高温 '+s.hot:'',s.burn?'燃焼 '+s.burn:'',s.decay?'劣化 '+s.decay:'',s.thaw?'融解まで '+s.thaw:'',s.kind==='rubble'?`石材:${+s.stone} 木材:${+s.wood} 金属:${+s.metal} ${s.fixed?'固定済':'不安定'}`:'',s.growth?'繁茂 '+s.growth:''].filter(Boolean).join(' ／ ');}
 function visual(s,o){const colors={water:s.poison?'#6ca13b':'#397dba',ice:'#a6dff5',lava:'#ee632b',solid:'#55545b',mud:'#615345',hotwater:'#e68e62',sand:'#ad9975',ground:'#716754'};return {...o,style:s.burn?'flame':s.electric?'electric':colors[s.kind]?'water':s.kind==='plant'?'vines':o.style,color:s.burn?'#ff8230':s.electric?'#a5d9ff':colors[s.kind]||o.color};}
 // Phase II: shared structural, atmospheric and mana states.
 Object.assign(spells,{genWater:['水生成',5],genLava:['溶岩生成',8],genMud:['土砂生成',5],genPlant:['植物生成',5],repair:['修復',5],air:['気流',4],light:['発光',3],night:['暗視',3],genFog:['霧生成',4],shade:['遮光',4],resistElectric:['耐電',3],discharge:['放電',4],detect:['探知',2],genSlime:['粘液生成',4],manaCut:['魔力遮断',5],manaDrain:['魔力吸収',4],manaDisrupt:['魔力干渉',4],barrier:['バリア',6],manaFeed:['魔力供給',4]});
 Object.assign(names,{P11:'断崖・深い溝',P12:'壊れた橋',P13:'有毒ガス',P14:'濃霧',P14B:'暗闇',P15:'炎の壁',P16:'砂嵐',P17:'放電地帯',P18:'脆い床',P19:'粘着物質',P20:'魔法障壁'});
 Object.assign(initial,{P11:'gap',P12:'structure',P13:'gas',P14:'fog',P14B:'dark',P15:'flame',P16:'sandstorm',P17:'charged',P18:'structure',P19:'slime',P20:'barrier'});
 Object.assign(labels,{gap:'深い溝',structure:'足場',gas:'有毒ガス',fog:'濃霧',dark:'暗闇',flame:'炎',sandstorm:'砂嵐',charged:'放電地帯',slime:'粘液',barrier:'魔法障壁',vapor:'水蒸気'});
 Object.assign(effects,{gap:['genWater','genLava','genMud'],structure:['repair','harden','genPlant','detect','weather','rot','corrode','time','fire'],gas:['purify','air'],fog:['air','dry','poison'],dark:['light','night'],flame:['cool','genWater','water','air','fire','time'],sandstorm:['air','water'],charged:['discharge','dry','genWater','electric'],slime:['cool','dry','water','heat','poison'],barrier:['manaCut','manaDrain','manaDisrupt','manaFeed','time'],vapor:['air','dry']});
 body.push('resistElectric','night','detect');
 const oldCreate=create,oldBlocked=blocked,oldOpaque=opaque,oldAllowed=allowed,oldCast=cast,oldTick=tick,oldHazard=hazard,oldDescribe=describe,oldVisual=visual;
 create=function(id){const s=oldCreate(id);return Object.assign(s,{missing:id==='P12',strength:id==='P12'?45: id==='P18'?35:100,material:id==='P12'?'wood':'stone',roots:0,rooting:false,detected:false, fuel:id==='P15'?12:0,charge:id==='P17'?8:0,wet:id==='P17',mana:id==='P20'?18:0,supply:id==='P20'?2:0,fieldStrength:3,spread:0,light:0});};
 blocked=function(s){return oldBlocked(s)||s.kind==='gap'||s.kind==='barrier'||s.kind==='structure'&&s.missing&&s.strength>=100;};
 opaque=function(s){return oldOpaque(s)&&!['gap','structure','barrier'].includes(s.kind);};
 allowed=function(s){return [...new Set([...oldAllowed(s),...(['ground','sand','solid'].includes(s.kind)?['genFog','shade','genSlime','barrier','genWater','genLava','genMud','genPlant']:[]),...(['water','hotwater','metal'].includes(s.kind)?['electric']:[])])];};
 function safe(s){clear(s);s.poison=false;s.charge=0;s.mana=0;s.spread=0;}
 tick=function(s,n=1){for(let i=0;i<n;i++){oldTick(s);if(s.light>0)s.light--;if(s.kind==='structure'&&s.rooting){s.roots++;if(s.roots>=4){s.missing=false;s.strength=100;s.rooting=false;}}if(s.kind==='flame'&&!s.testSource&&s.fuel>0&&!--s.fuel)safe(s);if(s.kind==='charged'&&!s.testSource&&s.charge>0&&!--s.charge)safe(s);if(s.kind==='barrier'){s.mana=Math.max(0,s.mana+s.supply-2);if(!s.mana||s.fieldStrength<=0)safe(s);}if(s.kind==='vapor'&&s.fuel>0&&!--s.fuel)safe(s);}};
 cast=function(s,id,p){if(!allowed(s).includes(id))return 'この対象には作用しない。';const k=s.kind;let handled=true;
 // Same material gate as the creature laboratory. Compound fixtures keep
 // their explicit component rules; unknown entries retain the tested rules.
 if(window.PhysicalMaster&&["wood","metal","rock"].includes(k)&&["fire","corrode","rot","weather"].includes(id)){
  const r=window.PhysicalMaster.reaction(window.PhysicalMaster.environment(s).values,id);
  if(!r.factor)return r.reason;
 }
 if(window.PhysicalMaster&&["gas","fog","vapor"].includes(k)&&id==="air"){
  const r=window.PhysicalMaster.reaction(window.PhysicalMaster.environment(s).values,id,"gas");
  if(!r.factor)return r.reason;
 }
 if(window.PhysicalMaster&&["water","hotwater"].includes(k)&&["cool","heat"].includes(id)){
  const r=window.PhysicalMaster.reaction(window.PhysicalMaster.environment(s).values,id,"liquid");
  if(!r.factor)return r.reason;
 }
 switch(id){
 case 'genWater':if(k==='flame'){s.kind='vapor';s.fuel=4;}else if(k==='charged'){s.wet=true;s.charge+=4;s.spread++;}else{s.kind='water';s.shallow=false;}break;
 case 'genLava':s.kind='lava';break;case 'genMud':s.kind='mud';break;
 case 'genPlant':if(k==='structure'){s.rooting=true;s.roots=0;}else{s.kind='plant';s.integrity=2;}break;
 case 'repair':s.missing=false;s.strength=100;break;
 case 'harden':if(k==='structure')s.strength=100;else handled=false;break;
 case 'detect':s.detected=true;break;
 case 'air':if(k==='flame'){s.fuel+=4;s.spread++;}else safe(s);break;
 case 'light':s.light=8;break;case 'night':p.night=8;break;
 case 'genFog':s.kind='fog';break;case 'shade':s.kind='dark';s.light=0;break;
 case 'resistElectric':p.resistElectric=8;break;case 'discharge':safe(s);break;
 case 'genSlime':s.kind='slime';break;
 case 'barrier':s.kind='barrier';s.mana=18;s.supply=2;s.fieldStrength=3;break;
 case 'manaCut':s.supply=0;break;case 'manaDrain':s.mana=Math.max(0,s.mana-8);if(!s.mana)safe(s);break;
 case 'manaDisrupt':if(--s.fieldStrength<=0)safe(s);break;case 'manaFeed':s.mana+=8;break;
 case 'time':if(['structure','flame','barrier'].includes(k)){if(k==='barrier')s.mana=Math.max(0,s.mana-4);tick(s,4);}else handled=false;break;
 case 'weather':case 'rot':case 'corrode':if(k==='structure'){if(({weather:'stone',rot:'wood',corrode:'metal'})[id]!==s.material)return '材質が異なるため作用しない。';s.strength=Math.max(0,s.strength-30);}else handled=false;break;
 case 'cool':if(k==='flame')safe(s);else if(k==='slime'){s.kind='ice';s.origin='slime';s.thaw=8;}else handled=false;break;
 case 'dry':if(['fog','vapor','slime'].includes(k))safe(s);else if(k==='charged'){if(s.wet){s.wet=false;s.spread=0;s.charge=Math.max(1,s.charge-3);}}else handled=false;break;
 case 'water':if(['sandstorm','slime','flame'].includes(k)){safe(s);if(k==='slime')p.sticky=0;}else handled=false;break;
 case 'heat':if(k==='slime'){s.kind='ground';s.spread=1;}else handled=false;break;
 case 'purify':if(k==='gas'){s.kind='fog';s.poison=false;}else handled=false;break;
 case 'poison':if(k==='fog'){s.kind='gas';s.poison=true;}else handled=false;break;
 case 'electric':if(k==='charged'){s.charge+=5;}else handled=false;break;
 case 'fire':if(k==='structure'&&s.material==='wood'){s.strength=Math.max(0,s.strength-40);}else if(k==='flame'){s.fuel+=3;s.spread++;}else handled=false;break;
 default:handled=false;
 }return handled?`${spells[id][0]}：${describe(s)}`:oldCast(s,id,p);};
 hazard=function(s,p,contact,entering=false,rng=Math.random,periodic=true){const r=oldHazard(s,p,contact,periodic);r.fatal=false;r.mp=0;const add=(n,t)=>{r.damage+=n;r.notes.push(t+' −'+n);};if(s&&contact){switch(s.kind){case 'gap':if(entering){r.fatal=true;r.notes.push('落下即死');}break;case 'structure':if(entering&&rng()<(100-s.strength)/100){s.kind='gap';r.fatal=true;r.notes.push('崩落・落下即死');}break;case 'gas':if(!p.resistPoison){add(8,'毒ガス');p.poison=5;}break;case 'flame':add(p.resistHeat?6:24,'炎');if(!p.resistHeat)p.burn=4;break;case 'sandstorm':add(5,'砂嵐');break;case 'charged':add(p.resistElectric?3:12,'感電');if(!p.resistElectric)p.paralysis=3;break;case 'slime':p.sticky=5;if(s.poison&&!p.resistPoison){add(8,'毒粘液');p.poison=5;}break;case 'barrier':r.mp=5;r.notes.push('魔力吸収 MP−5');break;}}if(s?.electric&&p.resistElectric){r.damage=Math.max(0,r.damage-7);r.notes.push('耐電軽減 7');}return r;};
 function slow(s,p){return !!(p.sticky||p.paralysis||['mud','sandstorm','slime'].includes(s?.kind));}
 function visibility(s,p){return s?.kind==='dark'&&!s.light&&!p.night? 'dark':['fog','gas','flame','sandstorm','vapor'].includes(s?.kind)?'mist':'';}
 describe=function(s){return [oldDescribe(s),s.kind==='structure'?(s.detected?`強度 ${s.strength}%`:'強度不明（探知可能）')+(s.missing?' ／ 欠損あり':'')+(s.rooting?` ／ 根の成長 ${s.roots}/4`:''):'',s.kind==='gap'?'落下即死（通常移動では進入阻止）':'',s.kind==='barrier'?`魔力 ${s.mana} ／ 供給 ${s.supply} ／ 強度 ${s.fieldStrength}`:'',s.kind==='flame'?`燃料 ${s.fuel}`:'',s.kind==='charged'?`電荷 ${s.charge}`:'',s.light?'照明 '+s.light:''].filter(Boolean).join(' ／ ');};
 visual=function(s,o){const v=oldVisual(s,o);const styles={gap:['hole','#15151c'],structure:['bridge',s.strength===100?'#ad9d78':'#987452'],gas:['mist','#9ba74b'],fog:['mist','#939bab'],dark:['field','#252331'],flame:['flame','#fa8130'],sandstorm:['wind','#c3a777'],charged:['electric','#b4d9ff'],slime:['water','#a87cbb'],barrier:['field','#c48de9'],vapor:['mist','#d5d9df']};if(styles[s.kind]){[v.style,v.color]=styles[s.kind];}return v;};
 return {spells,names,create,blocked,opaque,allowed,cast,tick,hazard,describe,visual,body,slow,visibility};
})();
