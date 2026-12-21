'use strict';
// Contract across both actual consumers of the original field math.
// Browser bundle is loaded in an isolated VM without DOM, network or host state.
const test=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const G=require('./combat-reference.cjs').ref('impulse_geometry');// adopted reference values (decision 84)
const box=vm.createContext({structuredClone});
const root=path.resolve(__dirname,'../../..');
vm.runInContext(fs.readFileSync(path.join(root,'data/spellcraft-combat-engines.js'),'utf8'),box);
const B=box.ValcrestSpellcraftCombat.impulse;
const norm=x=>JSON.parse(JSON.stringify(x));
test('original approved ranks, mana and prerequisite are projected into the actual generated browser bundle',()=>{
 A.equal(B.core,'005');A.equal(B.mana,4);A.deepEqual(norm(B.requirements),[['verwirrung',3]]);
 const expected=[[2,5,1,4],[2,6,1,4],[3,7,2,5],[3,8,2,5],[4,9,3,6]];
 for(let rank=1;rank<=5;rank++){const [radius,range,budget,duration]=expected[rank-1];A.deepEqual(G.rules(rank),{radius,range,budget,duration});A.deepEqual(norm(B.rules(rank)),G.rules(rank));}
 for(const rank of [0,6,1.5,null]){A.throws(()=>G.rules(rank),/INVALID_RANK/);A.throws(()=>B.rules(rank),/INVALID_RANK/);}
});
test('pull, push, center stop, boundary and cancellation use the same pure rules in both layers',()=>{
 const center={x:4,y:5},point={x:6,y:5},pull={rank:5,center,mode:'pull'},push={...pull,mode:'push'};
 A.deepEqual(G.net([pull],point),{x:-3,y:0});A.deepEqual(G.net([push],point),{x:3,y:0});
 A.deepEqual(G.net([pull],center),{x:0,y:0});A.deepEqual(G.net([pull],{x:9,y:5}),{x:0,y:0});
 A.deepEqual(G.net([pull,push],point),{x:0,y:0});A.deepEqual(G.net([push,push],point),{x:3,y:0});
 for(const fields of [[],[pull],[push],[pull,push],[push,push]])for(let x=0;x<10;x++)for(let y=0;y<10;y++)A.deepEqual(norm(B.net(fields,{x,y})),G.net(fields,{x,y}));
});
test('mixed ranks and diagonal directions retain per-axis maxima rather than additive stacking',()=>{
 const p={x:4,y:4},fields=[{rank:3,center:{x:3,y:3},mode:'push'},{rank:5,center:{x:2,y:4},mode:'push'},{rank:1,center:{x:5,y:4},mode:'push'}];
 A.deepEqual(G.net(fields,p),{x:2,y:2});A.deepEqual(norm(B.net(fields,p)),G.net(fields,p));
});
