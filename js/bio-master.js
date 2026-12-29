"use strict";
// Independent classification axes. Species and form intentionally have no
// damage multipliers in this first laboratory; only material and energy do.
(function(root){
 const P=root.PhysicalMaster;
 const axes={
  species:{label:"種族",values:{neutral:"ニュートラル",human:"人族",beast:"獣族",dragon:"竜族",plant:"植物族",spirit:"精霊族",undead:"不死族",construct:"人造族"}},
  shape:{label:"身体の形",values:{neutral:"ニュートラル",human:"人型",quadruped:"四足型",snake:"蛇型",wing:"翼型",amorphous:"不定形"}},
  material:{label:"構成物質",values:{neutral:"ニュートラル",flesh:"肉",bone:"骨",plant:"植物",water:"水",rock:"岩石",metal:"金属",gas:"気体",information:"情報"}},
  energy:{label:"エネルギー源",values:{neutral:"ニュートラル",metabolic:"代謝",mana:"魔力",electric:"電力",data:"情報"}}
 };
 const base={species:"neutral",shape:"neutral",material:"neutral",energy:"neutral"};
 const attrs={flesh:"A01",bone:"A04",plant:"A02",water:"A09",rock:"A06",metal:"A05",gas:"A11"};
 // Local provisional values only, not changes to the shared physical master.
 const draft={
  bone:{physicality:5,hardness:3,heatResistance:3,coldResistance:3,flammability:1,conductivity:1,electricalResistance:4,poisonResistance:null,corrosionResistance:2,rotResistance:3,weatherResistance:2,regeneration:0,repairability:3},
  plant:{physicality:5,hardness:1,heatResistance:1,coldResistance:1,flammability:3,conductivity:2,electricalResistance:2,poisonResistance:2,corrosionResistance:2,rotResistance:1,weatherResistance:2,regeneration:3,repairability:2},
  gas:{physicality:5,hardness:null,heatResistance:null,coldResistance:null,flammability:null,conductivity:null,electricalResistance:null,poisonResistance:null,corrosionResistance:null,rotResistance:null,weatherResistance:null,regeneration:0,repairability:null},
  information:{physicality:0,hardness:null,heatResistance:null,coldResistance:null,flammability:null,conductivity:null,electricalResistance:null,poisonResistance:null,corrosionResistance:null,rotResistance:null,weatherResistance:null,regeneration:null,repairability:null}
 };
 const neutral={physicality:5,hardness:2.5,heatResistance:2.5,coldResistance:2.5,flammability:2.5,conductivity:2.5,electricalResistance:2.5,poisonResistance:2.5,corrosionResistance:2.5,rotResistance:2.5,weatherResistance:2.5,regeneration:2.5,repairability:2.5};
 function config(input={}){
  const result={...base,...input};
  for(const k of Object.keys(axes))if(!Object.hasOwn(axes[k].values,result[k]))throw Error("未定義の分類: "+k);
  return Object.fromEntries(Object.keys(axes).map(k=>[k,result[k]]));
 }
 function profile(material){
  if(material==="neutral")return {...neutral};
  const values=attrs[material]?P.resolve({attributes:[attrs[material]],overrides:{}}).values:{};
  return {...values,...draft[material],phase:material==="water"?"liquid":material==="gas"?"gas":material==="information"?"information":"solid"};
 }
 function describe(c){return Object.entries(axes).map(([k,a])=>a.label+"："+a.values[c[k]]).join(" ／ ");}
 function freeze(o){if(o&&typeof o==="object"){Object.values(o).forEach(freeze);Object.freeze(o);}return o;}
 root.BioMaster=freeze({version:"0.1-lab",axes,base,config,profile,describe,source:m=>m==="neutral"?"中立基準":draft[m]?"生体実験用仮値"+(attrs[m]?"（物性マスター補足）":""):"物性マスター "+attrs[m]});
})(typeof window!=="undefined"?window:globalThis);
