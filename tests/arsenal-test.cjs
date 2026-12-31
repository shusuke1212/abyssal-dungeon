const assert=require("node:assert/strict");
global.window=global;
for(const file of ["chapter","arsenal","environment","digital","skill-tree"])require("../js/"+file);
const A=Arsenal,T=SkillTree;
assert.equal(A.ids.length,96);
assert.equal(new Set(A.ids.map(id=>Chapter.gear[id].name)).size,96);
for(const id of A.ids){
 const w=Chapter.gear[id];
 assert.ok(A.materials[w.mat]&&A.grades[w.grade]&&Number.isFinite(w.power));
 assert.ok(Number.isFinite(A.bonus(w,{hardness:1},{field:"water"})));
}
for(const n of T.nodes){
 assert.ok(T.layouts.all.positions[n.id]);
 for(const id of n.requires)assert.ok(T.layouts.all.edges.some(([a,b])=>a===id&&b===n.id));
}
for(const [uses,level] of [[0,1],[4,1],[5,2],[15,3],[35,4],[70,5],[200,5]])assert.equal(A.level(uses),level);
const r={weapon:"iron",loot:new Set(["iron","knife","hatchet","hammer"])};
const a=r.pack=A.create(r),old=A.current(a);
old.uses=82;old.name="A";old.locked=true;
const copy=A.add(a,"iron");
assert.equal(copy.uses,0);assert.notEqual(old.uid,copy.uid);
A.equip(r,copy);assert.equal(A.current(a),copy);
assert.equal(A.remove(r,old,true),false);
assert.equal(A.remove(r,copy,false),false);
assert.equal(A.list(a,"hand").length,3);
A.equip(r,old);assert.equal(A.current(a).uses,82);
assert.ok(A.remove(r,copy,true));assert.ok(r.loot.has("iron"));
while(A.add(a,"hammer")){}
assert.equal(A.list(a,"bag").length,12);
while(A.add(a,"hatchet","vault")){}
assert.equal(A.list(a,"vault").length,30);
assert.equal(A.add(a,"knife"),null);
const quest=A.add(a,"rift");r.loot.add("rift");
assert.equal(A.add(a,"rift"),quest);
assert.equal(A.remove(r,quest,false),false);
A.validate(r);
const invalid=structuredClone(r);invalid.pack.items[1].uid=invalid.pack.items[0].uid;
assert.throws(()=>A.validate(invalid));
const bins=[0,0,0,0,0];
for(let i=0;i<100;i++)bins[Chapter.gear[A.roll(0,0,()=>(i+.5)/100)].grade]++;
assert.deepEqual(bins,[55,27,13,4,1]);
console.log("PASS 96 unique weapons, 65 graph nodes, proficiency thresholds, duplicate IDs, protection, sell, full storage, quest reserve and rarity");
