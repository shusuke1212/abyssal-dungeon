const a=require('node:assert/strict');global.window=global;require('../js/environment.js');require('../js/digital.js');require('../js/chapter.js');const E=Environment,D=Digital;let n=0;function test(id,fn){const s=E.create(id),p={};fn(s,p,(m)=>E.cast(s,m,p),()=>E.hazard(s,p,true,true));console.log('PASS '+id);n++;}
test('D01',(s,p,c)=>{c('spoof');a.ok(p.spoof)});
test('D02',(s,p,c,h)=>{a.ok(h().fatal);c('interpolate');a.ok(!h().fatal)});
test('D03',(s,p,c,h)=>{a.equal(h().corruption,4);a.ok(E.slow(s,p));c('normalize');a.equal(h().damage,0)});
test('D04',(s,p,c)=>{a.equal(E.visibility(s,p),'cipher');c('analyze');a.equal(E.visibility(s,p),'');p.analyze=0;c('decrypt');a.equal(E.visibility(s,p),'')});
test('D05',(s,p,c)=>{a.ok(E.blocked(s));c('reveal');a.ok(s.revealed&&E.blocked(s))});
test('D06',(s,p,c)=>{c('coordLock');a.ok(p.coordLock)});
test('D07',(s,p,c)=>{a.equal(D.movement(s,p,1).direction,-1);c('coordLock');a.equal(D.movement(s,p,1).direction,1);c('normalize');a.ok(s.resolved)});
test('D08',(s,p,c)=>{a.ok(D.stopped(s,p));c('overclock');a.ok(!D.stopped(s,p))});
test('D09',(s,p,c,h)=>{h();h();a.ok(h().rewind);c('breakLoop');a.ok(!h().rewind)});
test('D10',(s,p,c,h)=>{h();h();h();a.equal(p.loss,3);c('restore');a.equal(p.loss,0)});
test('D11',(s,p,c,h)=>{h();a.ok(p.changed);c('restore');c('paramLock');h();a.equal(p.changed,0)});
test('D12',(s,p,c,h)=>{h();h();a.equal(s.clones,2);c('nullify');h();a.equal(s.clones,2);c('deleteClone');a.equal(s.clones,0)});
test('D13',(s,p,c)=>{a.ok(D.delayed(s,p));p.pending=1;c('flush');a.equal(p.pending,0);c('overclock');a.ok(!D.delayed(s,p))});
test('D14',(s,p,c)=>{a.ok(D.reversed(s,p));c('priority');a.ok(!D.reversed(s,p));p.priority=0;c('nullify');a.ok(!D.reversed(s,p))});
test('D15',(s,p,c)=>{a.ok(D.disconnected(s,p));c('cache');a.ok(!D.disconnected(s,p));p.cache=0;c('link');a.ok(!D.disconnected(s,p))});
a.equal(Object.values(Chapter.floors[1].obstacles).filter(o=>D.is(E.create(o.id))).length,15);console.log(n+' digital tests passed');
