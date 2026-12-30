"use strict";
// Fixed HP and common trial formulas for isolated tests, no combat AI.
// Damage comes from material, power interruption from energy; no race checks.
(function(root){
 const M=root.BioMaster, P=root.PhysicalMaster, clamp=x=>Math.max(0,Math.min(100,x));
 const operations={
  sword:{name:"斬撃",mp:0},heat:{name:"加熱",mp:4},cool:{name:"冷却",mp:4},
  fire:{name:"ファイアアロー",mp:3},electric:{name:"雷撃",mp:6},poison:{name:"ポイズン",mp:3},antidote:{name:"キュアポイズン",mp:3},
  corrode:{name:"腐食",mp:4},rot:{name:"腐朽",mp:4},weather:{name:"風化",mp:4},
  heal:{name:"ヒール",mp:5},repair:{name:"修復",mp:5},manaCut:{name:"魔力遮断",mp:5},manaFeed:{name:"魔力供給",mp:4},
  air:{name:"気流",mp:4},discharge:{name:"放電",mp:4},nullify:{name:"ヌル",mp:4},restore:{name:"リストア",mp:4},time:{name:"時間加速",mp:5}
 };
 const stateNames={burn:"燃焼",poison:"毒",cold:"冷却",electric:"麻痺",corrode:"腐食",rot:"腐朽",weather:"風化"};
 const timed={
  burn:{damage:3},poison:{damage:2},cold:{damage:0},electric:{damage:0},corrode:{damage:2},rot:{damage:2},weather:{damage:1}
 };
 const initial=()=>Object.fromEntries(Object.keys(timed).map(k=>[k,0]));
 function create(c={},name="実験体",maxHp=100){
  c=M.config(c);return {name,config:c,properties:M.profile(c.material),hp:maxHp,maxHp,energy:100,status:initial(),age:0,log:[]};
 }
 const stopped=s=>s.hp<=0||s.energy<=0;
 const state=s=>({hp:s.hp,energy:s.energy,status:{...s.status},age:s.age,stopped:stopped(s)});
 const text=s=>Object.entries(s.status).filter(([,v])=>v>0).map(([k,v])=>stateNames[k]+" "+v+"秒").join(" ／ ")||"なし";
 const round=n=>Math.round(n*10)/10;
 function log(s,action,before,reason=""){
  const after=state(s),r={action,before,after,reason};s.log.unshift(r);if(s.log.length>30)s.log.length=30;return r;
 }
 function hurt(s,n){s.hp=Math.max(0,Math.min(s.maxHp, s.maxHp===100?round(s.hp-n):Math.round(s.hp-n)));}
 function gain(s,n){s.energy=round(clamp(s.energy+n));}
 function affect(s,k,duration){s.status[k]=Math.max(s.status[k],duration);}
 function tick(s,n=1){
  const before=state(s);
  for(let i=0;i<n;i++){
   s.age++;
   for(const [k,rule] of Object.entries(timed))if(s.status[k]>0){hurt(s,rule.damage);s.status[k]--;}
  }
  if(s.hp!==before.hp||Object.keys(s.status).some(k=>s.status[k]!==before.status[k]))log(s,"時間経過 "+n+"秒",before);
  return s;
 }
 function apply(s,id,options={}){
  if(!operations[id])throw Error("未実装の操作 "+id);
  const before=state(s), p=s.properties;let reason="";
  const reaction=()=>P.reaction(p,id);
  const hit=(power,condition,seconds=4)=>{
   const r=reaction();reason=r.reason;
   if(!r.factor)return;
   hurt(s,(options.power??power)*r.factor);
   if(condition)affect(s,condition,Math.ceil(seconds*r.factor));
  };
  switch(id){
   case "sword":{
    const r=reaction();reason=r.reason;
    if(r.factor)hurt(s,options.swordDamage??12*r.factor);
    break;}
   case "heat":hit(14);if(p.phase==="liquid"&&s.status.cold)s.status.cold=0;break;
   case "cool":hit(10,"cold");break;
   case "fire":hit(4,"burn");break;
   case "electric":hit(12,"electric");if(s.config.energy==="electric"){gain(s,25);reason=[reason,"電力を供給"].filter(Boolean).join("／");}break;
   case "poison":hit(6,"poison");break;
   case "antidote":s.status.poison=0;break;
   case "corrode":hit(6,"corrode");break;
   case "rot":hit(6,"rot");break;
   case "weather":hit(6,"weather");break;
   case "air":hit(15);break;
   case "heal":
    if(typeof p.regeneration!=="number"||p.regeneration===0){reason="ヒール対象外";break;}
    if(!s.hp){reason="HP 0：試験再設置が必要";break;}
    hurt(s,-20*p.regeneration/2.5);s.status.burn=0;break;
   case "repair":
    if(typeof p.repairability!=="number"||p.repairability===0){reason="修復対象外";break;}
    hurt(s,-20*p.repairability/2.5);s.status.corrode=s.status.rot=s.status.weather=0;break;
   case "manaCut":case "manaFeed":
    if(s.config.energy!=="mana"){reason="魔力動力ではない";break;}gain(s,id==="manaCut"?-50:50);break;
   case "discharge":s.status.electric=0;if(s.config.energy==="electric")gain(s,-50);else reason="電力動力ではない（麻痺解除のみ）";break;
   case "nullify":case "restore":
    if(s.config.energy==="data")gain(s,id==="nullify"?-50:50);
    if(s.config.material==="information"){hurt(s,id==="nullify"?20:-20);reason="情報構造への作用";}
    else if(s.config.energy!=="data")reason="情報動力・情報構造ではない";
    break;
   case "time":tick(s,4);break;
  }
  return log(s,operations[id].name,before,reason);
 }
 function result(r){return [r.action+"：HP "+r.before.hp+" → "+r.after.hp,"動力 "+r.before.energy+" → "+r.after.energy,r.reason].filter(Boolean).join(" ／ ");}
 function comparison(s,id){const control=create({}, "中立基準"),test=create(s.config,"比較対象");return {control:apply(control,id),test:apply(test,id)};}
 // 1 reference, 24 isolated classifications, 1 freely configurable specimen.
 function gallery(){
  const units={};
  function place(x,y,name,c,custom=false){units[x+","+y]={name,config:M.config(c),custom};}
  place(1,10,"基準個体",{});place(3,10,"自由実験体",{},true);
  const starts={species:12,shape:16,material:20,energy:24};
  for(const [key,axis] of Object.entries(M.axes)){
   Object.entries(axis.values).filter(([k])=>k!=="neutral").forEach(([id,label],i)=>place(1+i%4*2,starts[key]+Math.floor(i/4)*2,axis.label+"・"+label,{[key]:id}));
  }
  return units;
 }
 function installGallery(chapter){
  const floor=chapter.floors[2];if(floor.bio)return;
  const rows=floor.map.map(r=>r.split(""));
  rows[8][1]=".";
  for(let y=9;y<=25;y++)rows.push("#.......#".split(""));
  const units=gallery();
  for(const key of Object.keys(units)){const [x,y]=key.split(",").map(Number);rows[y][x]="V";}
  rows.push("#########".split(""));
  floor.map=rows.map(r=>r.join(""));floor.bio=units;
 }
 root.BioLab=Object.freeze({installGallery,create,operations,state,text,stopped,tick,apply,result,comparison,gallery});
})(typeof window!=="undefined"?window:globalThis);
