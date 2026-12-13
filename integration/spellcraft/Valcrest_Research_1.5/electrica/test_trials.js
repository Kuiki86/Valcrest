const A=require('node:assert/strict'),t=require('./trials');
for(const i of [0,1,2]){
 A.deepEqual([1,2,3,4].filter(k=>t.weigh(i,k).win),[[4,3,2][i]]);
 A.deepEqual([1,2,3,4,5].filter(k=>t.mirror(i,k).win),[[3,5,2][i]]);
 const v=t.nodeRead(i);A.equal(v.all-v.lamp,v.other);A.equal(v.other,[3,2,6][i]);
 for(let k=1;k<=5;k++){const {out,n}=t.mirror(i,k);A.ok(Math.abs(out.x*n.x+out.y*n.y+n.x)<1e-8);}
}
for(const f of [t.weigh,t.mirror,t.nodeRead])A.throws(()=>f(3,1));
console.log('PASS 9 stages, 15 reflections, balance and Kirchhoff');
