'use strict';
const test=require('node:test'),A=require('node:assert/strict'),V=require('./hosted-mana-maze.js');
test('two hundred random mazes for every level: solvable, clean and not solved by chance',()=>{
 for(let n=1;n<=14;n++){const seen=new Set();for(let s=1;s<=200;s++){const b=V.create(n,s*7919+n);A.equal(V.judge(b,b.answer).mode,'gut');A.equal(new Set(b.answer).size,b.sockets.length,'every socket has its own crystal');A.ok(b.stones.length>b.sockets.length);A.equal(V.judge(b,b.sockets.map(()=>null)).mode,'leer');
   A.ok(b.rows<=10);A.ok(Math.abs(b.volt/b.flow-b.target)<1e-6);const at=b.sockets.map(q=>q.x+','+q.y);A.equal(new Set(at).size,at.length);for(const q of b.sockets)A.ok(q.x>=0&&q.x<b.cols&&q.y>0&&q.y<b.rows);
   // the ways are joined: each block starts where the last one ended
   let c=b.start;for(const q of b.blocks){const first=(q.trunk[0]??q.branches[0])[0],last=(q.trunk[1]??q.branches[0]).at(-1);A.deepEqual(first,c);for(const w of q.trunk.length?q.branches:[]){A.deepEqual(w[0],q.trunk[0][1]);A.deepEqual(w.at(-1),q.trunk[1][0])}c=last}A.deepEqual(c,b.heart);seen.add(JSON.stringify([b.blocks,b.stones]))}
  A.ok(seen.size>(n===3?150:190),n+' '+seen.size)}
});
test('series adds, parallel shares, an empty side corridor only closes itself',()=>{
 const b={stones:[3,6,4],volt:12,target:2,blocks:[{branches:[0,0]}],sockets:[{block:0,branch:0},{block:0,branch:1}]};let r=V.resist(b,[0,1]);A.ok(Math.abs(r.total-2)<1e-9);A.ok(Math.abs(r.parts[0].share[0]-2/3)<1e-9);A.equal(r.flow,6);r=V.resist(b,[0,null]);A.equal(r.total,3);A.deepEqual(r.parts[0].share,[1,0]);A.equal(V.judge(b,[0,1]).mode,'gut');A.equal(V.judge(b,[0,null]).mode,'rot');
 const s={stones:[2,4,6],volt:12,target:6,blocks:[{branches:[0]},{branches:[0]}],sockets:[{block:0,branch:0},{block:1,branch:0}]};A.equal(V.resist(s,[0,1]).total,6);A.equal(V.judge(s,[0,1]).mode,'gut');A.equal(V.judge({...s,target:12},[0,1]).mode,'weiss');A.equal(V.judge(s,[0,null]).mode,'leer');
});
