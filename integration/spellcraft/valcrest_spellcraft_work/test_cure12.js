'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),a=require('./creature_ability'),i=require('./infection_engine');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const actor=(x,y)=>({hp:40,maxHp:40,mana:40,actions:10,position:{x,y},progress:{coreMastery:{'003':5,todesgriff:5}},learnedFusions:[],harmony:50});
function state(){return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),foe:actor(2,1),ally:actor(3,2),far:actor(8,8)},effects:{},receipts:{},outbox:[]},'infection-test');}
function req(s,rank=1,more={}){return {id:'c'+s.revision,expectedRevision:s.revision,actorId:'hero',spellId:'003',rank,targetId:'foe',hostCheck:{authorized:true,touchConfirmed:true,resisted:false,targetKind:'living',initialDice:Array(i.rules(rank).initial[0]).fill(4)},...more};}
function good(fn,s,r){const v=fn(s,r);A.ok(v.ok,v.code);return v.state;}
function bad(fn,s,r){const v=fn(s,r);A.equal(v.ok,false);A.equal(v.state,s);}
function cast(rank=1,more={}){let s=state();return good(c.cast,s,req(s,rank,more));}
function round(s){return good(c.advanceRound,s,{id:'t'+s.revision,expectedRevision:s.revision});}
test('treatment instance and status schedule',()=>{
 const s=cast(),clean=require('./treatment_engine').cleanse;
 const q={id:'heal',expectedRevision:s.revision,targetId:'foe',status:'seuchenfluch',castId:'c0',hostCheck:{authorized:true,paid:true,targetId:'foe',success:true,method:'dispel'}};
 bad(clean,s,{...q,castId:'old'});bad(clean,s,{...q,hostCheck:{...q.hostCheck,method:'antidote'}});
 const t=good(clean,s,q);A.ok(clean(t,q).replayed);A.ok(!round(t).creatureStatuses?.foe?.seuchenfluch);
});
