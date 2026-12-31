"use strict";
window.Arsenal=(()=>{
 const gear=Chapter.gear;
 const grades=["一般","上質","希少","秘宝","伝説"];
 const materials={
  木:[0,"感電中の敵に＋35%・電力で動く敵の魔法を35%軽減"],骨:[0,"柔らかい部位に＋20%"],鉄:[0,"水場で＋15%"],
  鋼:[1,"硬い部位に＋20%"],銀:[2,"情報体に＋45%"],石:[1,"もろい敵に＋30%"],
  水晶:[3,"冷えた敵に＋40%"],黒曜石:[3,"体勢が崩れた敵に＋50%"],琥珀:[4,"物性術の威力がさらに＋30%"],
  情報:[4,"異常体にも刃が通る"]
 };
 const families=[
  ["剣","iron",1000,2,"木 骨 鋼 石 水晶 黒曜石"],
  ["短剣","knife",720,-3,"木 骨 鉄 鋼 銀 水晶 黒曜石"],
  ["斧","hatchet",1120,4],["槍","lance",980,2],
  ["槌","hammer",1460,8,"木 骨 鉄 鋼 銀 石 水晶"],
  ["杖","staff",1130,1,"木 骨 鉄 鋼 銀 石 水晶 黒曜石 琥珀"],
  ["鶴嘴","pick",1240,5,"鉄 鋼 銀"],["鎌","sickle",1060,3,"骨 鉄 鋼 銀 黒曜石"],
  ["弓","bow",930,1,"木 骨 鋼 銀"],["弩","crossbow",1370,7,"木 骨 鋼 銀"],
  ["拳当て","fist",810,-1,"木 骨 鉄 鋼 銀 水晶"],["鞭","whip",990,1,"木 骨 鉄 鋼 銀 水晶"],
  ["投げ刃","throw",870,0,"木 骨 鉄 鋼 銀 水晶"]
 ];
 const effects={bow:"照準時＋40%",crossbow:"装甲を狙うと＋65%",fist:"もろい敵に＋50%",whip:"攻撃部位を狙うと＋55%",throw:"体勢が崩れた敵に＋70%"};
 const originals=Object.keys(gear).filter(id=>gear[id].type==="weapon"&&!id.startsWith("trial"));
 for(const id of originals){
  const w=gear[id];
  w.family=w.perk?id:"iron";
  w.mat=({rift:"情報",silver:"銀",staff:"水晶",wardblade:"石",lance:"木",longsword:"鋼",seamblade:"黒曜石",bitblade:"鋼",broadsword:"鋼"})[id]||"鉄";
  w.grade=w.lr?4:w.power>=16?3:w.power>=9?2:w.power>0?1:0;
 }
 const pool=[];
 for(const [label,family,actionLoad,base,mats="木 骨 鉄 鋼 銀 石 水晶 黒曜石"] of families){
  for(const [i,mat] of mats.split(" ").entries()){
   const id=family+"_"+i;
   const grade=mat==="黒曜石"&&["iron","lance","hatchet"].includes(family)?4:materials[mat][0];
   const perk=effects[family]||gear[family]?.perk||"";
   gear[id]={name:mat+"の"+label,type:"weapon",family,mat,grade,actionLoad,power:base+grade*4+(mat==="鉄"?2:0),perk};
   pool.push(id);
  }
 }
 const ids=originals.concat(pool);
 const thresholds=[0,5,15,35,70];
 const level=uses=>thresholds.filter(n=>n<=(uses||0)).length;
 const factor=uses=>1+(level(uses)-1)*.05;
 function progress(uses=0){
  const lv=level(uses);
  return "Lv."+lv+"・"+uses+"回"+(lv<5?"（あと"+(thresholds[lv]-uses)+"回）":"（最大）");
 }
 const price=id=>[20,50,120,260,600][gear[id].grade];
 const capacity={hand:3,bag:12,vault:30,quest:1};
 const list=(a,place)=>a.items.filter(o=>o.place===place);
 const current=a=>a.items.find(o=>o.uid===a.equipped);
 const free=(a,p)=>list(a,p).length<capacity[p];
 function add(a,id,place){
  if(!ids.includes(id))throw Error("武器が不明です");
  if(id==="rift"&&list(a,"quest").length)return list(a,"quest")[0];
  const dest=id==="rift"?"quest":place||["hand","bag"].find(p=>free(a,p));
  if(!dest||!free(a,dest))return null;
  const item={uid:a.next++,id,plus:0,uses:0,locked:id==="rift",name:"",place:dest};
  a.items.push(item);a.found.add(id);return item;
 }
 function create(r){
  const a={items:[],sold:[],stock:{},next:1,found:new Set(),gold:40,spent:0,practice:{},equipped:0};
  const order=new Set([r.weapon,"hammer","hatchet",...r.loot]);
  for(const id of order)if(r.loot.has(id)&&ids.includes(id)){
   const item=add(a,id)||add(a,id,"vault");
   if(id===r.weapon)a.equipped=item.uid;
  }
  return a;
 }
 function equip(r,o){
  const a=r.pack;
  if(!a.items.includes(o)||o.place==="vault")return false;
  if(o.place==="bag"){
   if(!free(a,"hand")){
    const old=current(a);
    (old.place==="hand"?old:list(a,"hand")[2]).place="bag";
   }
   o.place="hand";
  }
  a.equipped=o.uid;r.weapon=o.id;return true;
 }
 function remove(r,o,sell){
  const a=r.pack;
  if(!a.items.includes(o)||o.locked||o.place==="quest"||current(a)===o)return false;
  a.items.splice(a.items.indexOf(o),1);
  if(!a.items.some(t=>t.id===o.id))r.loot.delete(o.id);
  if(sell){a.gold+=price(o.id);o.place="sold";a.sold.unshift(o);if(a.sold.length>10)a.sold.pop();}
  return true;
 }
 const bonusPower=[0,2,4,7,11,16],costs=[1,2,3,5,8];
 const power=o=>gear[o.id].power+bonusPower[o.plus||0];
 const buyPrice=o=>Math.ceil(price(o.id)*1.2);
 function buyBack(r,o){
  const a=r.pack,i=a.sold.indexOf(o);
  const place=free(a,"hand")?"hand":free(a,"bag")?"bag":null;
  if(i<0||!place||a.gold<buyPrice(o))return false;
  a.gold-=buyPrice(o);a.sold.splice(i,1);o.place=place;
  a.items.push(o);r.loot.add(o.id);return true;
 }
 function salvage(r,o){
  if(!remove(r,o,false))return false;
  const m=gear[o.id].mat,a=r.pack;
  a.stock[m]=(a.stock[m]||0)+gear[o.id].grade+1;
  return true;
 }
 function targets(o){
  const w=gear[o.id];
  const family=({trident:"lance",frostaxe:"hatchet"})[w.family]||w.family;
  return pool.filter(id=>gear[id].family===family&&gear[id].mat!==w.mat);
 }
 function forge(r,o,id=o.id){
  const a=r.pack,upgrade=id===o.id;
  if(!a.items.includes(o)||o.id==="rift"||(!upgrade&&!targets(o).includes(id)))return false;
  const m=gear[id].mat,cost=upgrade?costs[o.plus]:3+gear[id].grade;
  if(!cost||!(a.stock[m]>=cost))return false;
  a.stock[m]-=cost;
  if(upgrade)o.plus++;
  else{
   const old=o.id;o.id=id;
   if(!a.items.some(t=>t.id===old))r.loot.delete(old);
   if(o===current(a))r.weapon=id;
   a.found.add(id);r.loot.add(id);
  }
  return true;
 }
 function validate(r){
  const a=r.pack;
  if(a===undefined)return;
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  if(!a||!Array.isArray(a.items)||!(a.found instanceof Set)||!nat(a.gold)||!nat(a.next)||!nat(a.spent)||a.spent>3||
    !a.practice||typeof a.practice!=="object"||Array.isArray(a.practice)||Object.values(a.practice).some(n=>!nat(n))||[...a.found].some(id=>!ids.includes(id)))throw Error("荷物の記録が不正です");
  a.sold??=[];a.stock??={};
  if(!Array.isArray(a.sold)||a.sold.length>10||typeof a.stock!=="object"||Array.isArray(a.stock)||
   Object.entries(a.stock).some(([m,n])=>!Object.hasOwn(materials,m)||!nat(n)))throw Error("素材や売却履歴が不正です");
  const seen=new Set();
  for(const o of [...a.items,...a.sold]){
   o.plus??=0;
   const sold=a.sold.includes(o);
   if(!nat(o.plus)||o.plus>5||sold&&(o.place!=="sold"||o.id==="rift"||o.locked))throw Error("鍛冶記録が不正です");
   if(!nat(o.uid)||!o.uid||seen.has(o.uid)||o.uid>=a.next||!nat(o.uses)||typeof o.name!=="string"||o.name.length>32||
    typeof o.locked!=="boolean"||!a.found.has(o.id)||(!sold&&!r.loot.has(o.id))||(!sold&&!Object.hasOwn(capacity,o.place))||
    (o.id==="rift")!==(o.place==="quest"))throw Error("武器の記録が不正です");
   seen.add(o.uid);
  }
  if(current(a)?.id!==r.weapon||!["quest","hand"].includes(current(a).place)||
    Object.keys(capacity).some(p=>list(a,p).length>capacity[p])||
    [...r.loot].some(id=>gear[id].type==="weapon"&&!a.items.some(o=>o.id===id)))throw Error("装備と荷物が一致しません");
 }
 function roll(floor,bonus=0,random=Math.random){
  const n=random()*100;
  const grade=Math.min(4,(n<55?0:n<82?1:n<95?2:n<99?3:4)+bonus);
  const options=pool.filter(id=>gear[id].grade===grade);
  return options[(Math.floor(random()*options.length)+floor)%options.length];
 }
 function bonus(w,m,e){
  const hard=m.hardness;
  const family={bow:e.aim!=null?.4:0,crossbow:e.aim===1?.65:0,fist:e.brittle?.5:0,whip:e.aim===0?.55:0,throw:e.opening?.7:0};
  const mat={木:e.shocked?.35:0,骨:hard!=null&&hard<=2?.2:0,鉄:e.field==="water"?.15:0,鋼:hard>=3?.2:0,銀:m.phase==="information"||e.visualConfig?.material==="information"?.45:0,石:e.brittle?.3:0,水晶:e.chilled?.4:0,黒曜石:e.opening?.5:0};
  return (family[w.family]||0)+(mat[w.mat]||0);
 }
 return {power,bonusPower,costs,buyBack,buyPrice,salvage,targets,forge,ids,materials,grades,level,factor,progress,price,capacity,list,current,free,add,create,equip,remove,validate,roll,bonus};
})();
