"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const host=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const start=host.indexOf(" const t0=target();if(!t0)return;let dealt=0;const direct=");
const end=host.indexOf("\nfunction tickPersist(",start);
assert.ok(start>=0&&end>start);
const source=host.slice(start,end).trim();
const fn=new Function("c","st","r","co","sp","queued","target","alive","gCombat2Line","eCells","rnd","prof","castMod","form","H","clog","hitEnemy","roll","pw","opt","kind","gCombat2Reaction","U","rc11StaffDiscover","S","globalThis","gPush","gPull","mark",source.slice(0,source.lastIndexOf("}")));
function run({type="two",rules=[],blocked=["b"],penalty=0,queued=false,legacy=false}={}){
const en=[{id:"a",x:1,y:0,hp:100,ac:10,cond:{slowed:1},charging:1},{id:"b",x:2,y:0,hp:100,ac:10,cond:{slowed:1},charging:1}];
const c={g:legacy?{}:{h:[0,0],combat2:{}},en},hits=[],reactions=[],push=[],pull=[],marks=[];
fn(c,{t:type},rules,{k:"dmg",el:"feuer",push:true,pull:true,implode:true},{name:"Test"},queued,()=>en[0],()=>en.filter(e=>e.hp>0),(_,e)=>({blocked:blocked.includes(e.id),attackPenalty:penalty}),e=>[[e.x,e.y]],()=>10,()=>0,()=>0,{},()=>({exh:0}),()=>{},(e,n)=>{hits.push(e.id);e.hp-=n;return n},()=>10,1,{},"dmg",(_,cells)=>reactions.push(...cells),{inProc:false},()=>{}, {inv:{items:[]}}, {},e=>push.push(e.id),e=>pull.push(e.id),(...args)=>marks.push(args));
return {hits,reactions,push,pull,en,marks};
}
for(const [type,rules] of [["two",[]],["one",["kette"]],["one",["spaltung"]]]){
const a=run({type,rules});
assert.ok(a.hits.length>0);
assert.ok(a.hits.every(id=>id==="a"));
assert.deepEqual(a.reactions,[{x:1,y:0}]);
assert.deepEqual(a.push,["a"]);
assert.deepEqual(a.pull,["a"]);
assert.equal(a.en[1].charging,1);
}
for(const queued of [true,false]){
const a=run({type:"one",blocked:["a"],queued});
assert.deepEqual(a.marks,[["blocked",undefined]]);assert.deepEqual(a.hits,[]);assert.deepEqual(a.reactions,[]);assert.deepEqual(a.pull,[]);
}
assert.deepEqual(run({type:"one",blocked:[],penalty:2}).hits,[]);
assert.deepEqual(run({type:"one",blocked:[],penalty:2,queued:true}).hits,["a"]);
assert.deepEqual(run({legacy:true}).hits,["a","b"]);
console.log("Direct spell host regression passed");
