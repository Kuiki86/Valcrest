'use strict';
const c=require('./cast_engine'),d=require('./damage_engine'),j=require('./combat_chronicle');const B=c.BARRIER;
let s=j.start({revision:0,mode:'combat',arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:{hp:100,maxHp:100,mana:30,actions:3,position:{x:1,y:3},harmony:75,learnedFusions:[B],progress:{coreMastery:{arkanschild:5,runenwall:5},fusionMastery:{[B]:4}}},foe:{hp:100,maxHp:100,mana:0,actions:1,position:{x:6,y:3},harmony:0,learnedFusions:[],progress:{}}},effects:{},receipts:{},outbox:[]},'example-battle');
function step(r){if(!r.ok)throw Error(r.code);s=r.state;}
step(c.cast(s,{id:'wall',actorId:'hero',spellId:B,rank:3,expectedRevision:s.revision,cells:[{x:3,y:2},{x:3,y:3},{x:3,y:4}]}));
step(d.hit(s,{id:'attack1',expectedRevision:s.revision,sourceId:'foe',targetId:'hero',damage:40,element:'feuer',delivery:'projectile',magical:true,spellId:'funke',canContinue:true,counterSucceeded:false,path:[6,5,4,3,2,1].map(x=>({x,y:3}))}));
step(c.advanceRound(s,{id:'round1',expectedRevision:s.revision}));
step(d.hit(s,{id:'attack2',expectedRevision:s.revision,sourceId:'hero',targetId:'foe',damage:100,element:'phys',delivery:'direct',magical:false,canContinue:false,counterSucceeded:false}));
step(j.close(s,{combatId:'example-battle',outcome:'victory',expectedRevision:s.revision}));
console.log(JSON.stringify(j.finalePacket(s,{canSeeEvent:()=>true}),null,2));
