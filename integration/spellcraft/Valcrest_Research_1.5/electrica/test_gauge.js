const a=require('node:assert/strict'),{measure,choices}=require('./lesson'),{gaugeModel}=require('./gauge');
for(let i=0;i<3;i++){
 let prior=91;
 for(const r of choices){
  const g=gaugeModel(i,r,measure(i,r));
  a.ok(Math.abs(g.value-(i===1?4/(4+r):24/r))<1e-8);
  a.ok(Math.abs(g.goal-[6,.5,3][i])<1e-8);
  a.ok(g.angle<prior);
  a.equal(g.angle===0,r===[4,4,8][i]);
  prior=g.angle;
 }
}
a.throws(()=>gaugeModel(0,4,{i:1.5,result:'low'}));
console.log('PASS 12 Stärken, Zielwerte, Reihenfolge und Widerspruchsschutz');
