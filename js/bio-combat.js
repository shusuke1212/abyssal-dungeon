"use strict";
// Battle-stat master: independent contributions; does not mutate BioMaster or BioLab.
(function(root){
 const M=root.BioMaster;
 const base={hp:60,mp:12,attack:9,defense:3,magic:11,speed:100};
 // Species is an optional gameplay specialization, never a material or energy override.
 const species={
  neutral:{},human:{mp:2,magic:1},beast:{attack:3},dragon:{hp:12,attack:2},
  plant:{hp:10},spirit:{magic:3},undead:{hp:8,attack:1},construct:{defense:2}
 };
 const shape={neutral:{},human:{},quadruped:{speed:20},snake:{speed:10},wing:{speed:30},amorphous:{speed:-20}};
 const energy={neutral:{},metabolic:{mp:-4},mana:{mp:12,magic:5},electric:{mp:4,magic:2},data:{mp:6,magic:3}};
 function derive(input={}){
  const config=M.config(input),p=M.profile(config.material);
  const hard=p.hardness;
  const material={defense:typeof hard==="number"?Math.round((hard-2.5)*2):-3};
  const contributions={species:{...species[config.species]},shape:{...shape[config.shape]},material,energy:{...energy[config.energy]}};
  const stats={...base};
  for(const row of Object.values(contributions))for(const [key,value] of Object.entries(row))stats[key]+=value;
  for(const key of Object.keys(stats))stats[key]=Math.max(key==="defense"||key==="mp"?0:1,Math.round(stats[key]));
  return {config,stats,properties:p,contributions};
 }
 function damage(power,defense){return Math.max(1,Math.round(power)-Math.round(defense));}
 // Fixed repeatable enemy behaviour for the lab; MP and magic are actually used.
 function chooseAction(actor){
  if(actor.turn%3===1&&actor.mp>=4)return {kind:"magic",power:actor.magic,cost:4,load:1000};
  if(actor.turn%3===1)return {kind:"heavy",power:Math.round(actor.attack*1.5),cost:0,load:1000};
  return {kind:"sword",power:actor.attack,cost:0,load:1000};
 }
 function format(stats){return `HP ${stats.hp} ／ MP ${stats.mp}\n攻撃 ${stats.attack} ／ 防御 ${stats.defense}\n魔力 ${stats.magic} ／ 速度 ${stats.speed}`;}
 function freeze(o){for(const v of Object.values(o))if(v&&typeof v==="object")freeze(v);return Object.freeze(o);}
 root.BioCombat=freeze({version:"0.1-lab",base,species,shape,energy,derive,damage,chooseAction,format});
})(typeof window!=="undefined"?window:globalThis);
