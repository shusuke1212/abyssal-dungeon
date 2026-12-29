const a=require('node:assert/strict');require('../js/ctb.js');
const C=CTB;
let s=C.create();let list=C.forecast(s,{player:100,enemy:100},6);
a.deepEqual(list.map(x=>x.actor),['player','enemy','player','enemy','player','enemy']);
a.deepEqual(list.map(x=>x.time),[10,10,20,20,30,30]);a.equal(s.time,0);
for(const [p,e] of [[200,100],[100,200],[50,100],[100,50],[150,100]]){
 s=C.create();while(s.time<1000-1e-6)C.next(s,{player:p,enemy:e});
 // consume a tied event at the endpoint
 if(C.forecast(s,{player:p,enemy:e},1)[0].time<=1000+1e-6)C.next(s,{player:p,enemy:e});
 a.equal(s.counts.player,p);a.equal(s.counts.enemy,e);
}
a.equal(C.effective(100,{paralysis:3}),50);a.equal(C.effective(100,{sticky:2}),75);a.equal(C.effective(100,{cold:true}),75);
a.equal(C.effective(100,{poison:5}),100);
s=C.create();C.next(s,{player:200,enemy:100});a.equal(s.work.enemy,500);a.equal(C.next(s,{player:200,enemy:50}).actor,'player');a.equal(s.work.enemy,250);
for(const speed of [50,100,150,200]){
 s=C.create();let poison={poison:4},damage=0;
 for(let t=0;t<5;t++){for(let n=0;n<speed/50;n++)C.next(s,{player:speed,enemy:100});damage+=C.poisonTick(poison);}
 a.equal(damage,12);a.equal(poison.poison,0);
}
const resistant={poison:3,resistPoison:8};a.equal(C.poisonTick(resistant),0);a.equal(resistant.poison,2);resistant.poison=0;a.equal(C.poisonTick(resistant),0);
console.log('PASS CTB order, ties, ratio, unchanged work under speed change, paralysis/sticky/cold and poison independent of action count');
// One pulse per 10 logical ticks, independent of actor count and tie order.
for(const p of [25,50,100,150,200]){
 const s=C.create(),poison={poison:5};let damage=0,ticks=[];
 const tick=t=>{ticks.push(t);damage+=C.poisonTick(poison);};
 while(ticks.length<5)C.next(s,{player:p,enemy:100},tick);
 a.deepEqual(ticks,[10,20,30,40,50]);a.equal(damage,15);a.equal(poison.poison,0);
}
// Speed returns to normal precisely when paralysis expires between actions.
s=C.create();const status={paralysis:1};let pulseTimes=[];
const event=C.next(s,()=>({player:C.effective(100,status),enemy:25}),t=>{pulseTimes.push(t);status.paralysis--;});
a.equal(event.actor,'player');a.equal(event.time,15);a.deepEqual(pulseTimes,[10]);
// Stop before either same-time action if a tick kills the subject.
s=C.create();a.equal(C.next(s,{player:100,enemy:100},()=>false),null);
a.equal(s.time,10);a.equal(s.counts.player,0);a.equal(s.counts.enemy,0);
// Carry a partial interval across fights, preventing repeated short fights from resetting it.
s=C.create();C.next(s,{player:200,enemy:100});
a.equal(C.carry(s),5);a.equal(C.remaining(s,4),35);
const resumed=C.create(C.carry(s));let resumedTicks=[];
C.next(resumed,{player:200,enemy:100},t=>resumedTicks.push(t));
a.deepEqual(resumedTicks,[5]);a.equal(C.carry(resumed),0);
console.log('PASS CTB logical 10-tick pulses, expiry recalculates readiness, lethal interruption and carry-over');
// Each weapon charges a different recovery, never a different opening turn.
for(const load of [700,1000,1500]){
 s=C.create();const first=C.next(s,{player:100,enemy:100});a.equal(first.time,10);a.equal(first.actor,'player');
 C.setRecovery(s,'player',load);a.equal(s.work.player,load);
 const predicted=C.forecast(s,{player:100,enemy:100},5).find(x=>x.actor==='player');
 let actual;do{actual=C.next(s,{player:100,enemy:100});}while(actual.actor!=='player');
 a.equal(actual.time,10+load/100);a.deepEqual(predicted,actual);
 a.equal(s.work.player,C.WORK); // nonweapon action uses baseline
}
a.equal(C.effective(100,{haste:3}),150);a.equal(C.effective(100,{slow:3}),50);
a.equal(C.effective(100,{haste:2,paralysis:2}),75);
a.equal(C.effective(100,{slow:2,cold:2}),37.5);
// Greatsword, followed by the enemy's same-time paralysis: recovery spans expiry.
s=C.create();C.next(s,{player:100,enemy:100});C.setRecovery(s,'player',1500);
const foe=C.next(s,{player:100,enemy:100});a.equal(foe.actor,'enemy');a.equal(foe.time,10);
const slowed={paralysis:2};let events=[];
do{events.push(C.next(s,()=>({player:C.effective(100,slowed),enemy:100}),()=>{if(slowed.paralysis>0)slowed.paralysis--;}));}while(events.at(-1).actor!=='player');
a.equal(events.at(-1).time,35);
a.throws(()=>C.setRecovery(s,'enemy',1000));a.throws(()=>C.setRecovery(s,'player',0));
console.log('PASS weapon-specific recovery 7/10/15 ticks, baseline nonweapon recovery, stacking speed effects, paralysis during recovery');
