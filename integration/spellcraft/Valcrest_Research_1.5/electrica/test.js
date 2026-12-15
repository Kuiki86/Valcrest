const a=require('node:assert/strict'),{chapters,measure,choices,books}=require('./lesson'),catalog=require('../catalog.json');
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-8);
let n=0;
for(const [i,c] of chapters.entries()){
 a.ok(catalog.some(x=>x.id===c.id)&&c.sources.every(k=>books[k]));
 const solutions=[];
 for(const r of choices){
  const m=measure(i,r);
  near(m.total,[6/r,12/(r+4),6/4+6/r][i]);near(m.i*r,m.u);
  if(i===1){near(m.u+m.lampU,12);near(m.i,m.lampI);}
  if(i===2){near(m.lampU,6);near(m.u,6);near(m.total,m.i+m.lampI);}
  a.equal(m.limit,m.total>3);if(m.result==='win')solutions.push(r);
  console.log('PASS',c.id,r);n++;
 }
 a.deepEqual(solutions,[[4],[4],[8]][i]);
}
a.throws(()=>measure(0,0));a.throws(()=>measure(-1,4));
console.log(n+' Messfälle bestanden, jede Aufgabe eindeutig lösbar');
