const a=require('node:assert/strict'),d=require('./diagnosis');
let count=0;
for(let fault=0;fault<4;fault++){
 a.equal(d.network(fault).sourceCurrent,0);
 for(const key of d.probes){
  const v=d.read(fault,key);
  a.ok(Math.abs(v-(key.includes('ABCD'[fault])?12:0))<1e-8);
  count++;
 }
 for(const one of d.probes)for(const two of d.probes)if(one!==two){
  const e=d.experiment(fault);
  a.equal(e.repair('ABCD'[fault],'gap'),'evidence');
  e.measure(one);a.throws(()=>e.measure(one));e.measure(two);a.throws(()=>e.measure('CD'));
  const remaining=[0,1,2,3].filter(i=>[one,two].every(k=>k.includes('ABCD'[i])===k.includes('ABCD'[fault])));
  a.deepEqual(e.candidates(),remaining);
  if(one==='AB'&&two==='BC')a.equal(remaining.length,1);
  if(remaining.length===1){
   a.equal(e.repair('ABCD'[(fault+1)%4],'gap'),'location');
   a.equal(e.repair('ABCD'[fault],'current'),'physics');
   a.ok(Math.abs(e.repair('ABCD'[fault],'gap')-1.5)<1e-8);
   a.equal(e.repair('ABCD'[fault],'gap'),'evidence');
  }else a.equal(e.repair('ABCD'[fault],'gap'),'evidence');
 }
}
console.log('PASS',count,'Messwerte, 168 geordnete Messpaare, 4 Fehlerorte');
