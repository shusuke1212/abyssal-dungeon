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
 const legendary=id=>gear[id]?.grade===4;
 const owned=(a,id)=>[...a.items,...a.sold,...(a.lost||[])].find(o=>o.id===id);
 function recover(r,id){
   const a=r.pack,o=owned(a,id);
   if(!o){
     if(id!=="rift")return null;
     const blade=add(a,id);r.loot.add(id);return blade;
   }
   if(a.items.includes(o)){
     if(id==="rift")o.place="quest";
     return o;
   }
   const dest=id==="rift"?"quest":["hand","bag","vault"].find(p=>free(a,p));
   if(!dest)return null;
   const src=a.sold.includes(o)?a.sold:a.lost;
   src.splice(src.indexOf(o),1);o.place=dest;o.locked=true;
   a.items.push(o);r.loot.add(id);return o;
 }
 function add(a,id,place){
  if(!ids.includes(id))throw Error("武器が不明です");
  if(legendary(id)&&owned(a,id))return id==="rift"?a.items.find(o=>o.id===id)||null:null;
  const dest=id==="rift"?"quest":place||["hand","bag"].find(p=>free(a,p));
  if(!dest||!free(a,dest))return null;
  const item={uid:a.next++,id,plus:0,uses:0,locked:legendary(id),name:"",place:dest};
  if(id!=="rift"&&legendary(id)&&Math.random()<.01)item.pending=true;
  a.items.push(item);a.found.add(id);return item;
 }
 function create(r){
  const a={items:[],sold:[],lost:[],stock:{},next:1,found:new Set(),gold:40,spent:0,practice:{},equipped:0};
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
  if(!a.items.includes(o)||o.locked||current(a)===o)return false;
  a.items.splice(a.items.indexOf(o),1);
  if(!a.items.some(t=>t.id===o.id))r.loot.delete(o.id);
  if(sell){
   a.gold+=salePrice(o);o.place="sold";a.sold.unshift(o);
   const normal=a.sold.filter(t=>!legendary(t.id));
   if(normal.length>10)a.sold.splice(a.sold.indexOf(normal.at(-1)),1);
  }else if(legendary(o.id)){o.place="lost";(a.lost??=[]).push(o);}
  if(legendary(o.id))o.traded=true;
  return true;
 }
 const bonusPower=[0,2,4,7,11,16],costs=[1,2,3,5,8];
 const power=o=>gear[o.id].power+bonusPower[o.plus||0];
 const salePrice=o=>legendary(o.id)&&o.traded?0:price(o.id);
 const buyPrice=o=>legendary(o.id)?(o.abnormal?18000:6000):Math.ceil(price(o.id)*1.2);
 function buyBack(r,o){
  const a=r.pack,i=a.sold.indexOf(o);
  const place=o.id==="rift"?"quest":free(a,"hand")?"hand":free(a,"bag")?"bag":null;
  if(i<0||!place||a.gold<buyPrice(o))return false;
  a.gold-=buyPrice(o);a.sold.splice(i,1);o.place=place;
  a.items.push(o);r.loot.add(o.id);return true;
 }
 function salvage(r,o){
  if(legendary(o.id)||!remove(r,o,false))return false;
  const m=gear[o.id].mat,a=r.pack;
  a.stock[m]=(a.stock[m]||0)+gear[o.id].grade+1;
  return true;
 }
 function targets(o){
  const w=gear[o.id];
  const family=({trident:"lance",frostaxe:"hatchet"})[w.family]||w.family;
  return legendary(o.id)?[]:pool.filter(id=>!legendary(id)&&gear[id].family===family&&gear[id].mat!==w.mat);
 }
 function forge(r,o,id=o.id){
  const a=r.pack,upgrade=id===o.id;
  if(!a.items.includes(o)||o.id==="rift"||(!upgrade&&!targets(o).includes(id)))return false;
  const m=gear[id].mat,cost=upgrade?costs[o.plus]:3+gear[id].grade;
  if(!cost||!(a.stock[m]>=cost))return false;
  a.stock[m]-=cost;
  if(upgrade){o.plus++;if(legendary(id)&&!o.abnormal&&Math.random()<.02)o.pending=true;}
  else{
   const old=o.id;o.id=id;
   if(!a.items.some(t=>t.id===old))r.loot.delete(old);
   if(o===current(a))r.weapon=id;
   a.found.add(id);r.loot.add(id);
  }
  return true;
 }
 // Armour instances live separately from the three weapon quick slots.
 const plateStats={
  革:[0,"速度＋8％、通常攻撃の被害＋10％"],骨:[2,"強打の被害−20％、炎に弱い"],
  鉄:[5,"水場での電撃に弱い"],鋼:[9,"速度−8％"],銀:[3,"情報体からの被害−30％"],
  水晶:[4,"魔法の被害−35％、強打に弱い"],黒曜石:[6,"炎の被害−45％、強打に弱い"]
 };
 const stockKey=mat=>mat==="革"?"骨":mat;
 const plateBase={coat:"革",leather:"革",mail:"鉄",pilgrim:"鋼",woven:"銀",tracecoat:"水晶",runeplate:"鋼",voidmail:"黒曜石",rootmail:"銀"};
 const worn=r=>r.pack?.plates?.find(o=>o.uid===r.pack.worn&&o.id===r.armor);
 const defense=o=>Math.max(0,gear[o.id].power+o.plus*2+(o.legend?10:0)+plateStats[o.mat][0]-plateStats[plateBase[o.id]][0]);
 function plate(r,id,place="bag"){
   const a=r.pack,o={uid:a.next++,id,mat:plateBase[id],place,locked:false,plus:0};
   if(!o.mat)return null;
   a.plates.push(o);r.loot.add(id);return o;
 }
 function wear(r,o){
   if(!o||o.place!=="bag"||!r.pack.plates.includes(o))return false;
   r.pack.worn=o.uid;r.armor=o.id;return true;
 }
 function init(r){
   const a=r.pack;
   a.trophies??=0;a.cores??=Array(6).fill(0);a.rareCores??=Array(6).fill(0);
   if(!a.plates){
     a.plates=[];
     for(const id of r.loot)if(plateBase[id]){
       const o=plate(r,id);
       if(id===r.armor)wear(r,o);
     }
   }
 }
 function shape(r,o,mat){
   const a=r.pack;
   if(!a.plates.includes(o)||o.place!=="bag"||o.legend||!Object.hasOwn(plateStats,mat))return false;
   const upgrade=mat===o.mat,cost=upgrade?1+Math.floor(o.plus/2):4,key=stockKey(mat);
   if(upgrade&&o.plus>=10||!(a.stock[key]>=cost))return false;
   a.stock[key]-=cost;
   if(upgrade)o.plus++;else {o.mat=mat;o.reforged=true;}
   return true;
 }
 function ascend(r,o){
   const a=r.pack;
   if(o.plus!==10||o.place!=="bag"||!a.plates.includes(o)||a.plates.some(p=>p.legend)||!(a.stock.水晶>=6&&a.stock.黒曜石>=6))return false;
   a.stock.水晶-=6;a.stock.黒曜石-=6;o.locked=o.legend=true;if(Math.random()<.02)o.pending=true;return true;
 }
 function release(r,o,mode){
   const a=r.pack;
   if(!a.plates.includes(o)||o===worn(r)||o.locked||o.place!=="bag"||!["sell","drop","break"].includes(mode)||mode==="break"&&o.legend)return false;
   if(mode==="sell")a.gold+=o.legend?(o.traded?0:600):20+o.plus*10;
   if(mode==="break"){
     const k=stockKey(o.mat);a.stock[k]=(a.stock[k]||0)+1+o.plus;
   }
   if(o.legend||mode==="sell"){
     o.place=mode==="sell"?"sold":"lost";o.traded=true;
     const sold=a.plates.filter(x=>x.place==="sold"&&!x.legend);
     if(sold.length>10)a.plates.splice(a.plates.indexOf(sold[0]),1);
   }else a.plates.splice(a.plates.indexOf(o),1);
   if(!a.plates.some(t=>t.id===o.id&&["bag","vault"].includes(t.place)))r.loot.delete(o.id);
   return true;
 }
 const platePrice=o=>o.legend?(o.abnormal?18000:6000):24+o.plus*12;
 function reclaimPlate(r,o){
   const a=r.pack,price=platePrice(o);
   if(!a.plates.includes(o)||o.place!=="sold"||a.gold<price)return false;
   a.gold-=price;o.place="bag";r.loot.add(o.id);return true;
 }
 function enhance(r,o,i,rare,rand=Math.random){
   const a=r.pack,cores=rare?a.rareCores:a.cores;
   if(o.pending||![...a.items,...a.plates].includes(o)||!Number.isInteger(i)||i<0||i>5||!cores[i]||!["hand","bag","quest"].includes(o.place))return false;
   cores[i]--;o.mark=i;o.locked=true;
   if((o.legend||legendary(o.id))&&o.id!=="rift"&&!o.abnormal&&rand()<(rare?.1:.05))o.pending=true;
   return true;
 }
 function validate(r){
  const a=r.pack;
  if(a===undefined)return;
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  if(!a||!Array.isArray(a.items)||!(a.found instanceof Set)||!nat(a.gold)||!nat(a.next)||!nat(a.spent)||a.spent>3||
    !a.practice||typeof a.practice!=="object"||Array.isArray(a.practice)||Object.values(a.practice).some(n=>!nat(n))||[...a.found].some(id=>!ids.includes(id)))throw Error("荷物の記録が不正です");
  a.sold??=[];a.stock??={};a.lost??=[];
  if(!Array.isArray(a.sold)||!Array.isArray(a.lost)||a.sold.filter(o=>!legendary(o.id)).length>10||typeof a.stock!=="object"||Array.isArray(a.stock)||
   Object.entries(a.stock).some(([m,n])=>!Object.hasOwn(materials,m)||!nat(n)))throw Error("素材や売却履歴が不正です");
  const seen=new Set();
  if(a.plates){
   if(!Array.isArray(a.plates)||!worn(r)||worn(r).place!=="bag"||a.plates.filter(o=>o.legend).length>1||
     !nat(a.trophies)||a.trophies>63||![a.cores,a.rareCores].every(v=>Array.isArray(v)&&v.length===6&&v.every(nat)))throw Error("防具の記録が不正です");
   for(const o of a.plates){
     if(!nat(o.uid)||!o.uid||o.uid>=a.next||seen.has(o.uid)||!plateBase[o.id]||!Object.hasOwn(plateStats,o.mat)||!nat(o.plus)||o.plus>10||typeof o.locked!=="boolean"||!["bag","vault","sold","lost"].includes(o.place))throw Error("防具が不正です");
     seen.add(o.uid);
   }
   for(const o of [...a.plates,...a.items,...a.sold,...a.lost])if(o.mark!=null&&(!nat(o.mark)||o.mark>5))throw Error("加工記録が不正です");
  }
  for(const o of [...a.items,...a.sold,...a.lost]){
   o.plus??=0;
   const lost=a.lost.includes(o),sold=lost||a.sold.includes(o);
   if(lost&&!legendary(o.id))throw Error("所在不明");
   if(!nat(o.plus)||o.plus>5||sold&&(o.place!==(lost?"lost":"sold")||o.locked))throw Error("鍛冶記録が不正です");
   if(!nat(o.uid)||!o.uid||seen.has(o.uid)||o.uid>=a.next||!nat(o.uses)||typeof o.name!=="string"||o.name.length>32||
    typeof o.locked!=="boolean"||!a.found.has(o.id)||(!sold&&!r.loot.has(o.id))||(!sold&&!Object.hasOwn(capacity,o.place))||
    (!sold&&(o.id==="rift"? !["quest","vault"].includes(o.place):o.place==="quest")))throw Error("武器の記録が不正です");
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
 return {init,plate,plateStats,defense,stockKey,worn,wear,shape,ascend,release,platePrice,reclaimPlate,enhance,salePrice,legendary,owned,recover,power,bonusPower,costs,buyBack,buyPrice,salvage,targets,forge,ids,materials,grades,level,factor,progress,price,capacity,list,current,free,add,create,equip,remove,validate,roll,bonus};
})();
