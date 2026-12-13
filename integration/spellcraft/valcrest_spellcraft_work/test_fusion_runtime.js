'use strict';
const A=require('node:assert/strict'),f=require('./fusion_engine'),sc=require('./spellcraft');
const old=f.list().filter(x=>x.elements);
const save={hero:{cores:[...old.map(x=>x.id),'funke','unknown'],coreXp:{funke:9,gewitter:150}},spells:[{core:'funke',uses:1,runes:['x']}]};
const imported=f.migrate(save);
A.deepEqual(f.migrate(imported),imported);
A.deepEqual(imported.hero,save.hero);A.deepEqual(imported.spells,save.spells);A.ok(!save.spellcraft);
A.equal(imported.spellcraft.progress.coreMastery.funke,2);
A.equal(imported.spellcraft.progress.fusionMastery.gewitter,4);
A.throws(()=>f.migrate({...save,spellcraft:{version:3}}));
A.equal(old.length,10);
function state(){
 const a={...structuredClone(imported.spellcraft),hp:100,maxHp:100,mana:100,actions:3,position:{x:1,y:1},harmony:50};
 return require('./combat_chronicle').start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},
 actors:{hero:a,foe:{...structuredClone(a),position:{x:2,y:1}}},effects:{},receipts:{},outbox:[]},'fusion');
}
function check(p,s,q){
 const prev=structuredClone(s),v=f.cast(s,q);A.ok(v.ok,p.id+' '+v.code);
 A.deepEqual(s,prev);A.equal(v.state.actors.hero.mana,100-f.quote(p.id,50,q.rank));A.equal(v.state.actors.hero.actions,2);
 const again=f.cast(JSON.parse(JSON.stringify(v.state)),q);A.ok(again.replayed,p.id+' '+again.code);
 const bad=f.cast(s,{...q,hostCheck:{...q.hostCheck,authorized:false}});A.ok(!bad.ok,p.id);A.equal(bad.state,s);
 A.ok(!f.cast(s,{...q,expectedRevision:9}).ok);
 return v.state;
}
for(const p of old){
 const s=state(),q={id:'cast1',expectedRevision:0,actorId:'hero',targetId:'foe',spellId:p.id,rank:1,
 hostCheck:{authorized:true,inRange:true,lineOfSight:true,targetId:'foe',rolls:Array(p.dice).fill(2),applied:true,duration:2}};
 const x=check(p,s,q);
 A.equal(x.actors.foe.hp,100-p.dice*2);
 if(p.condition)A.ok(x.creatureStatuses.foe[p.condition]);
 console.log('PASS',p.id);
}
