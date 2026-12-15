const assert=require('node:assert/strict'),{balance,proves,cases}=require('./balance');
let count=0;
cases.forEach(({coins,total},i)=>{
 for(let l=0;l<=coins;l++)for(let r=0;r<=total;r++){
  const s=balance(i,l,r);
  assert.equal(s.delta,l-r);assert.equal(Math.sign(s.angle),Math.sign(l-r));
  assert.equal(s.balanced,l===r);assert.equal(s.ready,l===coins&&l===r);
  assert.deepEqual([1,2,3,4,5].filter(n=>proves(s,n)),s.ready?[[3,2,4][i]]:[]);count++;
 }
});
for(const a of [[0,0,-1],[0,.5,0],[1,2,0],[3,0,0],[2,0,12]])assert.throws(()=>balance(...a));
assert.equal(count,91);console.log('Runenwaage OK',count,'Zustände und 5 ungültige Eingaben');
