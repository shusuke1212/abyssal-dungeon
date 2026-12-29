const assert=require('node:assert/strict');
global.window=global;
let canvases=0,draws=0;
const noop=()=>{};
global.document={createElement:()=>{canvases++;return {width:256,height:304,getContext:()=>new Proxy({globalAlpha:1},{get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop:noop});if(k==='drawImage')return ()=>{draws++;};return t[k]??noop;}})};}};
for(const file of ['physical-master','chapter','bio-master','bio-lab','monster-shadow','monster-visual'])require('../js/'+file+'.js');
const V=MonsterVisual,M=BioMaster;
assert.deepEqual(Object.keys(V.materials),Object.keys(M.axes.material.values));
assert.deepEqual(Object.keys(V.accents),Object.keys(M.axes.species.values));
assert.deepEqual(Object.keys(V.energyColors),Object.keys(M.axes.energy.values));
for(const id of Object.keys(Chapter.enemies)){
 const c=V.enemyConfig(id);assert.ok(c,id);assert.deepEqual(c,M.config(c));
 if(id!=='root')assert.equal(c.shape,MonsterShadow.formFor(Chapter.enemies[id]),id);
}
const target=document.createElement('canvas'),axes=Object.values(M.axes).map(a=>Object.keys(a.values));
let count=0;
for(const species of axes[0])for(const shape of axes[1])for(const material of axes[2])for(const energy of axes[3]){
 const s=BioLab.create({species,shape,material,energy});
 V.render(target,s,1500);count++;
}
assert.equal(count,2160);assert.ok(draws>=count);assert.equal(canvases,1+6+6*9);
for(const status of ['burn','cold','freeze','poison','corrode','rot','weather','electric'])V.render(target,{config:M.config(),hp:0,energy:0,status:{[status]:1}},2500);
console.log('PASS all 2160 visual combinations, 18 legacy mappings, 6 shape masks + 54 cached material bodies, state overlays');
