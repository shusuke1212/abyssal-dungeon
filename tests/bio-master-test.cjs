const a=require('node:assert/strict');global.window=global;
for(const f of ['physical-master','chapter','bio-master','bio-lab','monster-shadow'])require('../js/'+f+'.js');
const M=BioMaster,B=BioLab;
a.deepEqual(Object.values(M.axes).map(x=>Object.keys(x.values).length-1),[7,5,8,4]);
const subjects=B.gallery();a.equal(Object.keys(subjects).length,26);a.equal(Object.values(subjects).filter(x=>x.custom).length,1);
for(const [key,axis] of Object.entries(M.axes))for(const v of Object.keys(axis.values).filter(x=>x!=='neutral'))a.ok(Object.values(subjects).some(x=>x.config[key]===v&&Object.keys(M.axes).every(k=>k===key||x.config[k]==='neutral')));
const old=Chapter.floors[2].map.slice();B.installGallery(Chapter);const floor=Chapter.floors[2];
a.deepEqual(floor.map.slice(0,8),old.slice(0,8));a.equal(floor.map[8][1],'.');
for(const key of Object.keys(subjects)){const [x,y]=key.split(',').map(Number);a.equal(floor.map[y][x],'V');a.equal(floor.map[y-1][x],'.');}
const size=floor.map.length;B.installGallery(Chapter);a.equal(floor.map.length,size);
let count=0,operations=0,neutralCount=0;
const vals=Object.values(M.axes).map(a=>Object.keys(a.values));
for(const species of vals[0])for(const shape of vals[1])for(const material of vals[2])for(const energy of vals[3]){
 const c={species,shape,material,energy};
 for(const op of Object.keys(B.operations)){
  const s=B.create(c);B.apply(s,op);B.tick(s,8);
  a.ok(Number.isFinite(s.hp)&&s.hp>=0&&s.hp<=100);a.ok(Number.isFinite(s.energy)&&s.energy>=0&&s.energy<=100);
  a.ok(Object.values(s.status).every(x=>Number.isFinite(x)&&x>=0));operations++;
 }
 if(Object.values(c).every(v=>v!=='neutral'))count++;else neutralCount++;
}
a.equal(count,1120);
const base=B.create(),metal=B.create({material:'metal'}),info=B.create({material:'information'});B.apply(base,'sword');B.apply(metal,'sword');B.apply(info,'sword');a.equal(base.hp,88);a.ok(metal.hp>base.hp);a.equal(info.hp,100);
const poison=B.create({material:'flesh'});B.apply(poison,'poison');let hp=poison.hp;B.tick(poison);a.ok(poison.hp<hp);B.apply(poison,'antidote');hp=poison.hp;B.tick(poison,10);a.equal(poison.hp,hp);
const mana=B.create({energy:'mana'});B.apply(mana,'manaCut');B.apply(mana,'manaCut');a.ok(B.stopped(mana));B.apply(mana,'manaFeed');a.ok(!B.stopped(mana));a.equal(mana.hp,100);
const isolated=B.create({species:'dragon',shape:'wing'});a.deepEqual(isolated.properties,M.profile('neutral'));a.equal(MonsterShadow.forms.length,5);
a.equal(MonsterShadow.formFor(Chapter.enemies.dragon),'wing');a.equal(MonsterShadow.formFor(Chapter.enemies.slime),'amorphous');
console.log('PASS 1120 combinations + '+neutralCount+' neutral combinations, '+operations+' operation trials, 26 reachable units, comparison rules, five shadows');
