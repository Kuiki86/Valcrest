'use strict';
const test=require('node:test'),A=require('node:assert/strict'),V=require('./hosted-light-chamber.js');
test('two hundred random chambers for every level can be solved and never start solved',()=>{
 for(let n=1;n<=14;n++){const P=V.plan(n);let taps=0,shapes=new Set();for(let s=1;s<=200;s++){const b=V.create(n,s*7919+n);A.equal(V.check(b).ok,false);A.equal(V.check(b,b.answer).ok,true);const f=V.fewest(b);A.ok(f>=1&&f<Infinity);taps+=f;shapes.add(JSON.stringify(b.mirrors.map(m=>[m.x,m.y])));
   A.equal(b.beams.length,P.beams);A.equal(b.crystals.length,P.crystals);const cells=[...b.mirrors.map(m=>m.x+','+m.y),...b.walls.map(String),...b.crystals.map(String)];A.equal(new Set(cells).size,cells.length,'one thing on each field');for(const c of cells){const [x,y]=c.split(',').map(Number);A.ok(x>=0&&y>=0&&x<b.cols&&y<b.rows)}for(let i=1;i<=P.links;i++)A.equal(b.mirrors.filter(m=>m.link===i).length,2)}
  A.ok(shapes.size>(n<3?110:185),'level '+n+' repeats: '+shapes.size);A.ok(taps/200>=Math.min(3,1+n/4),n+' taps '+taps/200)}
});
test('the same seed gives the same chamber, linked mirrors turn together, taps solve it',()=>{
 A.deepEqual(V.create(6,42),V.create(6,42));const b=V.create(5,9),i=b.mirrors.findIndex(m=>m.link===1),was=b.mirrors.map(m=>m.s);V.tap(b,i);A.equal(b.mirrors.filter((m,k)=>m.s!==was[k]).length,2);V.tap(b,i);A.deepEqual(b.mirrors.map(m=>m.s),was);
 b.mirrors.forEach((m,k)=>{if(m.s!==b.answer[k])V.tap(b,k)});A.equal(V.check(b).ok,true);
});
test('mirrors reflect at a right angle',()=>{const b={cols:3,rows:3,mirrors:[{x:1,y:1,s:0,link:0}],walls:[],crystals:[]};A.deepEqual(V.trace(b,{x:0,y:1,d:0,exit:[1,-1]}).out,[1,-1]);b.mirrors[0].s=1;A.deepEqual(V.trace(b,{x:0,y:1,d:0,exit:[1,3]}).out,[1,3]);b.walls=[[1,2]];A.equal(V.trace(b,{x:0,y:1,d:0,exit:[1,3]}).hit,false)});
