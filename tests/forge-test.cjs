const assert=require("node:assert/strict");
global.window=global;
require("../js/chapter");require("../js/arsenal");
const A=Arsenal,r={weapon:"iron",loot:new Set(["iron","hammer","hatchet","knife"])};
const a=r.pack=A.create(r),s=A.current(a);
delete a.sold;delete a.stock;
for(const o of a.items)delete o.plus;
A.validate(r);assert.equal(s.plus,0);
assert.equal(A.forge(r,s),false);
Object.assign(a.stock,{鉄:19,鋼:4});s.name="A";s.uses=95;s.locked=true;
for(const p of [2,4,7,11,16]){assert.ok(A.forge(r,s));assert.equal(A.power(s),p);}
assert.equal(a.stock.鉄,0);assert.equal(A.forge(r,s),false);
const steel=A.targets(s).find(id=>Chapter.gear[id].mat==="鋼");
assert.ok(A.forge(r,s,steel));
assert.equal(r.weapon,steel);assert.equal(A.current(a),s);assert.ok(s.locked&&s.plus===5&&s.uses===95&&s.name==="A");
assert.ok(!A.salvage(r,s));assert.ok(A.equip(r,a.items[1]));assert.ok(!A.salvage(r,s));s.locked=false;
assert.ok(A.remove(r,s,true));A.validate(r);
const paid=a.gold;assert.ok(A.buyBack(r,s));assert.equal(a.gold,paid-60);assert.ok(!A.buyBack(r,s));assert.equal(s.uses,95);
assert.ok(A.salvage(r,s));assert.equal(a.stock.鋼,2);assert.equal(a.sold.length,0);
for(let i=0;i<11;i++){const x=A.add(a,"knife");assert.ok(A.remove(r,x,true));}
assert.equal(a.sold.length,10);assert.equal(a.sold.at(-1).uid,a.next-10);
A.validate(r);
const corrupt=structuredClone(r);corrupt.pack.sold[0].uid=a.items[0].uid;assert.throws(()=>A.validate(corrupt));
a.gold=0;assert.equal(A.buyBack(r,a.sold[0]),false);
console.log("PASS old pack migration, all forge levels, same identity, protected salvage, buyback, oldest eviction, duplicate rejection");
