"use strict";
require('./helpers/treffer.cjs');
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const host=require('./helpers/game-source.cjs').html();
const {nativeWriters}=require('./helpers/native-writers.cjs');
const start=host.indexOf(" const t0=target();if(!t0)return;let dealt=0;const direct=");
const end=host.indexOf("\nfunction tickPersist(",start);
assert.ok(start>=0&&end>start);
const source=host.slice(start,end).trim();
const fn=new Function("c","st","r","co","sp","queued","target","alive","gCombat2Line","eCells","rnd","prof","castMod","form","H","clog","hitEnemy","roll","pw","opt","kind","gCombat2Reaction","U","rc11StaffDiscover","S","globalThis","gPush","gPull","mark","gSpellCritRange","spellcraftEnemyWrite",source.slice(0,source.lastIndexOf("}")));
function run({type="two",rules=[],blocked=["b"],penalty=0,queued=false,legacy=false,crit=0}={}){
const en=[{id:"a",x:1,y:0,hp:100,ac:10,cond:{slowed:1},charging:1},{id:"b",x:2,y:0,hp:100,ac:10,cond:{slowed:1},charging:1}];
const c={g:legacy?{}:{h:[0,0],combat2:{}},en},hits=[],reactions=[],push=[],pull=[],marks=[];
const writers=nativeWriters(host,{C:()=>c});
fn(c,{t:type},rules,{k:"dmg",el:"feuer",push:true,pull:true,implode:true},{name:"Test"},queued,()=>en[0],()=>en.filter(e=>e.hp>0),(_,e)=>({blocked:blocked.includes(e.id),attackPenalty:penalty}),e=>[[e.x,e.y]],()=>10,()=>0,()=>0,{},()=>({exh:0}),()=>{},(e,n)=>{hits.push(e.id);e.hp-=n;return n},()=>10,1,{},"dmg",(_,cells)=>reactions.push(...cells),{inProc:false},()=>{}, {inv:{items:[]}}, {},e=>push.push(e.id),e=>pull.push(e.id),(...args)=>marks.push(args),()=>crit,writers.deps.spellcraftEnemyWrite);
return {hits,reactions,push,pull,en,marks,writes:writers.calls};
}
for(const [type,rules] of [["two",[]],["one",["kette"]],["one",["spaltung"]]]){
const a=run({type,rules});
assert.ok(a.hits.length>0);
assert.ok(a.hits.every(id=>id==="a"));
assert.deepEqual(a.reactions,[{x:1,y:0}]);
assert.deepEqual(a.push,["a"]);
assert.deepEqual(a.pull,["a"]);
assert.equal(a.en[1].charging,1);
assert.equal(a.en[0].cond.marked,2);assert.equal(a.en[1].cond.marked,undefined);assert.deepEqual(a.writes,[["spellcraftEnemyWrite",a.en[0],"marked","max",2]]);
}
for(const queued of [true,false]){
const a=run({type:"one",blocked:["a"],queued});
assert.deepEqual(a.marks,[["blocked",undefined]]);assert.deepEqual(a.hits,[]);assert.deepEqual(a.reactions,[]);assert.deepEqual(a.pull,[]);assert.deepEqual(a.writes,[]);
}
assert.deepEqual(run({type:"one",blocked:[],penalty:2}).hits,[]);
assert.deepEqual(run({type:"one",blocked:[],penalty:2,queued:true}).hits,["a"]);
assert.deepEqual(run({legacy:true}).hits,["a","b"]);
// Ranged spell from above (+5 %): a natural 20 (rnd -> 19) crits, hits through AC and doubles the primary damage; touch spells never.
{const en=[{id:"a",x:1,y:0,hp:100,ac:99,cond:{},charging:0}],hits=[];const c={g:{h:[0,0],combat2:{}},en};const writers=nativeWriters(host,{C:()=>c});
 const go=(form,crit)=>{hits.length=0;en[0].hp=100;fn(c,{t:"one"},[],{k:"dmg",el:"feuer"},{name:"Test",form},false,()=>en[0],()=>en.filter(e=>e.hp>0),()=>({blocked:false,attackPenalty:0}),e=>[[e.x,e.y]],()=>19,()=>0,()=>0,{},()=>({exh:0}),()=>{},(e,n)=>{hits.push(n);e.hp-=n;return n},()=>10,1,{},"dmg",()=>{},{inProc:false},()=>{},{inv:{items:[]}},{},()=>{},()=>{},()=>{},()=>crit,writers.deps.spellcraftEnemyWrite);return hits.slice()};
 assert.deepEqual(go("geschoss",1),[20],"crit from above: hits and doubles");
 assert.deepEqual(go("geschoss",0),[],"no crit without high ground: AC 99 misses");
 assert.deepEqual(go("beruehrung",1),[],"touch spells get no crit");}
console.log("Direct spell host regression passed");
