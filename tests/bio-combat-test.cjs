const a=require('node:assert/strict');global.window=global;
for(const f of ['physical-master','bio-master','bio-combat','ctb'])require('../js/'+f+'.js');
const C=BioCombat,M=BioMaster;
a.deepEqual(C.derive({}).stats,{hp:60,mp:12,attack:9,defense:3,magic:11,speed:100});
const vals=Object.values(M.axes).map(x=>Object.keys(x.values));let count=0,regular=0;
for(const species of vals[0])for(const shape of vals[1])for(const material of vals[2])for(const energy of vals[3]){
 const config={species,shape,material,energy};const result=C.derive(config),s=result.stats;
 a.deepEqual(result,C.derive(config));
 a.ok(Object.values(s).every(Number.isFinite));a.ok(s.hp>0&&s.speed>0&&s.attack>0&&s.defense>=0&&s.mp>=0&&s.magic>=0);
 const c=CTB.create(),event=CTB.next(c,{player:100,enemy:s.speed});a.ok(event.time>0);
 const actor={...s,turn:1};for(let t=0;t<20;t++){const action=C.chooseAction(actor);a.ok(action.cost<=actor.mp);actor.mp-=action.cost;actor.turn++;a.ok(C.damage(action.power,s.defense)>=1);}
 count++;if(Object.values(config).every(x=>x!=='neutral'))regular++;
}
a.equal(count,2160);a.equal(regular,1120);
const neutral=C.derive().stats,metal=C.derive({material:'metal'}).stats,wing=C.derive({shape:'wing'}).stats,mana=C.derive({energy:'mana'}).stats;
a.ok(metal.defense>neutral.defense);a.equal(metal.speed,neutral.speed);a.ok(wing.speed>neutral.speed);a.equal(wing.defense,neutral.defense);a.ok(mana.mp>neutral.mp&&mana.magic>neutral.magic);
a.equal(C.chooseAction({...mana,turn:1}).kind,'magic');a.equal(C.chooseAction({...mana,mp:0,turn:1}).kind,'heavy');
a.equal(C.damage(12,3),9);a.equal(C.damage(1,100),1);
console.log('PASS all 2160 generated combat profiles, CTB, independent contributions and deterministic enemy action/MP exhaustion');
