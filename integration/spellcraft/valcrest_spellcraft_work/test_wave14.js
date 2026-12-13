'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),e=require('./effect_engine'),x=require('./controlled_constructs');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const actor=(a,b)=>({hp:20,maxHp:20,mana:40,actions:10,position:{x:a,y:b},progress:{coreMastery:{'006':5,'008':5,'010':5,kraftstoss:5,kraftzug:5,jaegermal:5}},learnedFusions:[],harmony:50});
function state(){return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),foe:actor(6,5)},effects:{},receipts:{},outbox:[]},'construct-test');}
function req(s,spellId,rank=5,more={}){return {id:'c'+s.revision,expectedRevision:s.revision,actorId:'hero',spellId,rank,units:[{position:{x:2,y:2},...(spellId==='010'?{form:'sword'}:{})}],hostCheck:{authorized:true,placementAllowed:true,distanceMeters:[5]},...more};}
function good(fn,s,r){const v=fn(s,r);A.ok(v.ok,v.code);return v.state;}
function bad(fn,s,r){const v=fn(s,r);A.equal(v.ok,false);A.equal(v.state,s);}
function cast(spellId,rank=5,more={}){let s=state();return good(c.cast,s,req(s,spellId,rank,more));}
function ctl(s,more={}){return {id:'ctl'+s.revision,expectedRevision:s.revision,actorId:'hero',effectId:'construct-c0',unitId:'construct-c0.1',hostCheck:{authorized:true,pathClear:true,distanceMeters:[10]},...more};}
const gear=require('./equipment_engine'),aura=require('./aura_engine'),cfg=require('./combat_balance.json');
const bridge=require('./spell_visual_bridge'),reload=s=>JSON.parse(JSON.stringify(s));
const pos={x:5,y:5},armor=(extra={})=>({ownerId:'foe',baseAC:6,equipped:true,maximum:101,durability:101,material:'normal',visible:true,...extra});
function arm(form,rank=4,dual=false){
 const units=[{form,position:pos}];if(dual)units.push({form:'dagger',position:{x:5,y:4}});
 const s=cast('010',rank,{units});s.actors.foe.hp=s.actors.foe.maxHp=100;return s;
}
function round(s){return good(c.advanceRound,s,{id:'t'+s.revision,expectedRevision:s.revision});}
function hit(s,targetId='foe',extra={}){
 const e=s.controlledConstructs['construct-c0'],t=s.actors[targetId];
 const path=[pos];let {x,y}=pos;
 while(x!==t.position.x||y!==t.position.y){x+=Math.sign(t.position.x-x);y+=Math.sign(t.position.y-y);path.push({x,y});}
 return {targetId,path,hostCheck:{authorized:true,targetPerceived:true,profileConfirmed:true,weaponRange:8,hitPassed:true,
 dice:e.rank===4?[4,3,3]:[3,3,2,2],specialConfirmed:true,force:{authorized:true,immune:false,resisted:false,protected:false,singleCell:true},...extra}};
}
function special(s,hits=[hit(s)]){
 const form=s.controlledConstructs['construct-c0'].units[0].form;
 return ctl(s,{specialId:x.weapons[form],hits,hostCheck:{authorized:true,geometryConfirmed:true,form}});
}
function run(s,q=special(s)){const v=x.special(s,q);A.ok(v.ok,v.code);return v;}
const motifs=new Set();
for(const [form,p] of Object.entries(cfg.specials))test(form+' normal, special IV/V, balance, mana, reload, cooldown and visual',()=>{
 A.ok(p.power.reduce((a,b)=>a+b,0)+(p.woundedBonus??0)+(p.armoredBonus??0)<=150);
 for(const rank of [4,5]){
  const s=arm(form,rank),q=special(s),normal=good(x.strike,s,ctl(s,hit(s)));
  A.equal(normal.actors.foe.hp,90);
  const v=run(s,q),t=reload(v.state);
  A.equal(t.actors.hero.actions,s.actors.hero.actions-1);A.equal(t.actors.hero.mana,s.actors.hero.mana);
  A.equal(v.receipt.readyRound,rank===4?3:2);A.equal(v.receipt.hits[0].hpLoss,Math.floor(p.power[0]/10));
  A.ok(run(t,q).replayed);bad(x.special,t,special(t));
  const visual=v.events.find(o=>o.type==='visual'&&o.phase==='impact');
  A.ok(visual);A.equal(bridge.project(visual,{isVisible:()=>true}),null);
  const fx=bridge.project({...visual,visible:true},{isVisible:()=>true});A.equal(fx.motif,p.motif);motifs.add(fx.motif);
  const w=round(t);A.equal(x.options(w,ctl(w)).includes(p.id),rank===5);
  if(rank===4){bad(x.special,w,special(w));const y=round(w);A.ok(x.options(y,ctl(y)).includes(p.id));}
 }
});
test('distinct special profiles, no power override or charge on invalid last hit',()=>{
 A.equal(motifs.size,11);const s=arm('sword');s.actors.other=actor(5,6);
 const q=special(s,[hit(s),hit(s,'other',{powerPercent:190})]);bad(x.special,s,q);
 A.equal(s.actors.foe.hp,100);A.ok(!s.specialReady);
});
test('five independent area and line patterns plus second line projectile',()=>{
 for(const form of ['sword','greatsword','scythe','bow','spear','crossbow']){
  const s=arm(form),p=cfg.specials[form],targets=['foe','other','third'].slice(0,p.power.length);
  s.actors.other=p.shape==='line'?actor(7,5):actor(6,6);s.actors.third=actor(6,4);
  const v=run(s,special(s,targets.map(k=>hit(s,k))));
  A.deepEqual(v.receipt.hits.map(h=>h.hpLoss),p.power.map(n=>Math.floor(n/10)));
  A.deepEqual(v.state.chronicle.entries.filter(e=>e.type==='damage.applied').map(e=>e.recipientId),targets);
  if(p.shape==='line')bad(x.special,s,special(s,[hit(s,'other'),hit(s)]));
  if(p.shape!=='ring'){s.actors.other.position={x:4,y:5};bad(x.special,s,special(s,[hit(s),hit(s,'other')]));}
 }
});
test('shared actions, miss pays, split cannot call normal special or bypass confirmation',()=>{
 const s=arm('sword',5,true),v=run(s,special(s,[hit(s,'foe',{hitPassed:false,dice:null})]));
 A.equal(v.receipt.hits[0].outcome,'miss');A.equal(v.state.actors.foe.hp,100);
 const t=v.state;bad(x.strike,t,ctl(t,{...hit(t),unitId:'construct-c0.2',path:[{x:5,y:4},{x:6,y:5}]}));
 const w=cast('010',5,{units:[{form:'sword',position:pos}],hostCheck:{authorized:true,placementAllowed:true,runeSlots:1,runeEquipped:true,splitRank:4}});
 A.deepEqual(x.options(w,ctl(w)),['spaltung']);bad(x.special,w,special(w));
 j.recordHost(s,'external',[{type:'action.resolved',committed:true,actorId:'hero',effectId:'construct-c0',instanceId:'construct-c0.1',abilityId:'rundumschlag',profileId:'sword',outcome:'performed'}]);
 bad(x.confirmAction,s,ctl(s,{action:'rundumschlag',actionSeq:s.chronicle.entries.length}));
});
test('wounded bonus, equipped armor, item breaks and remains present',()=>{
 const s=arm('dagger');s.actors.foe.hp=50;A.equal(run(s).receipt.hits[0].hpLoss,15);
 const t=arm('mace');t.equipment={coat:armor()};A.equal(run(t).receipt.hits[0].hpLoss,14);
 const w=arm('axe');w.equipment={coat:armor({durability:1})};bad(x.special,w,special(w));
 const v=run(w,special(w,[hit(w,'foe',{armorId:'coat'})]));
 A.equal(v.state.equipment.coat.durability,0);A.equal(v.state.chronicle.entries.at(-1).amount,1);
});
test('force, collision, immunity, pull stops before construct',()=>{
 const s=arm('hammer');A.equal(run(s).state.actors.foe.position.x,8);
 s.arena.blocked.push({x:7,y:5});A.equal(run(s).receipt.hits[0].distance,0);
 const t=arm('chain');t.actors.foe.position.x=8;A.equal(run(t).state.actors.foe.position.x,6);
 const q=special(t);q.hits[0].hostCheck.force.immune=true;A.equal(run(t,q).receipt.hits[0].distance,0);
});
function acid(s,source='spell'){
 return {id:'acid'+s.revision,expectedRevision:s.revision,objectId:'coat',targetId:'foe',source,
  hostCheck:{authorized:true,exposureConfirmed:true,objectId:'coat'}};
}
test('four sources, ceiling, max level, refresh, expiry and recovery of AC',()=>{
 let s=state();s.equipment={coat:armor()};
 for(const source of ['alchemy','spell','creature','environment','spell','spell']){
  const q=acid(s,source);s=good(gear.corrode,s,q);A.ok(gear.corrode(s,q).replayed);
 }
 A.equal(gear.stats(s.equipment.coat).ac,1);s=round(reload(s));A.equal(s.equipment.coat.durability,90);
 s=good(gear.corrode,s,acid(s));s=round(round(s));A.equal(gear.stats(s.equipment.coat).ac,1);
 s=round(s);A.deepEqual(gear.stats(s.equipment.coat),{usable:true,ac:6,penalty:0});A.equal(s.equipment.coat.durability,57);
});
test('protection components, capped real loss, hidden item, zero stays broken',()=>{
 for(const [extra,loss] of [[{},3],[{material:'resistant'},2],[{protectionReduction:50,enchantmentReduction:50},0],[{durability:1},1],[{visible:false},3]]){
  const s=state();s.equipment={coat:armor(extra)};const t=round(good(gear.corrode,s,acid(s)));
  A.equal(t.equipment.coat.durability,s.equipment.coat.durability-loss);
  const rows=j.visibleEntries(t,()=>true).filter(e=>e.type==='equipment.changed');
  A.equal(rows[0]?.amount??0,extra.visible===false?0:loss);
  if(extra.durability===1){const w=round(round(t));A.equal(gear.stats(w.equipment.coat).usable,false);bad(gear.corrode,w,acid(w));}
 }
});
test('instant aura fallback, mixed types, corrosion and death',()=>{
 const s=state();s.actors.other=actor(6,6);s.actors.hero.position={x:4,y:5};s.equipment={coat:armor()};
 const a={id:'weak',ownerId:'hero',category:'defense',radius:3,strength:2,remaining:2,filter:'ally',relation:'ally',reachable:true,active:true,suppressed:false,eligible:true};
 const b={...a,id:'strong',ownerId:'other',strength:4,radius:1};
 const q={targetId:'foe',baseAC:10,sources:[a,b,{...a,id:'fear',category:'fear-resistance'}],hostCheck:{authorized:true,snapshotConfirmed:true,round:1}};
 A.equal(aura.defense(s,q).total,20);A.equal(aura.modifiers(s,q)['fear-resistance'],2);
 s.actors.foe.position.x=5;s.actors.other.position.x=7;A.equal(aura.defense(s,q).total,18);
 s.actors.other.position.x=6;b.active=false;A.equal(aura.defense(s,q).total,18);b.active=true;
 const t=good(gear.corrode,s,acid(s));A.equal(aura.defense(t,q).total,19);
 t.actors.other.hp=0;A.equal(aura.defense(t,q).total,17);
});
test('dispel and recast cannot erase the owner cooldown',()=>{
 let s=run(arm('sword')).state;
 s=good(e.transition,s,{id:'dispel',expectedRevision:s.revision,kind:'dispel',effectId:'construct-c0',succeeded:true});
 s=round(reload(s));const q=req(s,'010',4,{units:[{position:pos,form:'dagger'}]});
 s=good(c.cast,s,q);const o={actorId:'hero',effectId:'construct-'+q.id,unitId:'construct-'+q.id+'.1'};
 A.deepEqual(x.options(s,o),['strike']);A.ok(x.options(round(s),o).includes('praezisionsstich'));
});
test('deflected damage never wears armor or pushes and blocked late hit rolls back',()=>{
 for(const form of ['axe','hammer']){
  const s=arm(form);s.actors.foe.resistances={arkan:100};s.equipment={coat:armor()};
  const v=run(s);A.equal(v.state.equipment.coat.durability,101);A.equal(v.state.actors.foe.position.x,6);
 }
 const w=arm('sword');w.actors.other=actor(5,6);
 const q=special(w,[hit(w),hit(w,'other',{dice:[9,9,9]})]);
 const before=reload(w);bad(x.special,w,q);A.deepEqual(w,before);
});
const treatment=require('./treatment_engine'),source=require('./status_source_engine');
function infect(s,statusId){
 return good(source.apply,s,{id:statusId,expectedRevision:s.revision,targetId:'foe',statusId,
  source:{sourceKind:'creature',sourceId:'hero',ownerId:'hero',originId:'contact',castId:'src'+statusId},
  profile:{duration:3,blocksMovement:false},hostCheck:{authorized:true,originConfirmed:true,visible:true,applied:true}});
}
test('each status requires correct method, powerful curse explicit confirmation',()=>{
 for(const [status,method] of Object.entries(treatment.paths)){
  const s=infect(state(),status),q={id:'heal',expectedRevision:s.revision,targetId:'foe',status,castId:'src'+status,
   hostCheck:{authorized:true,paid:true,targetId:'foe',success:true,method}};
  bad(treatment.cleanse,s,{...q,hostCheck:{...q.hostCheck,method:'heal'}});
  if(status==='powerfulCurse'){bad(treatment.cleanse,s,q);q.hostCheck.curseBreakConfirmed=true;}
  A.ok(!good(treatment.cleanse,s,q).creatureStatuses.foe);
 }
});
test('combined profile verifies both instances before removal, pure HP healing preserves statuses',()=>{
 let s=infect(infect(state(),'poisoned'),'diseased');s.actors.foe.hp=10;
 s=good(treatment.heal,s,{id:'hp',expectedRevision:s.revision,actorId:'hero',targetId:'foe',amount:15,hostCheck:{authorized:true,visible:true}});
 A.equal(s.actors.foe.hp,20);A.equal(Object.keys(s.creatureStatuses.foe).length,2);
 const q={id:'combine',expectedRevision:s.revision,targetId:'foe',instances:['poisoned','diseased'].map(status=>({status,castId:'src'+status})),
  hostCheck:{authorized:true,paid:true,success:true,targetId:'foe',method:'combined',methods:['antidote','treat'],profileConfirmed:true,profileId:'fixture'}};
 bad(treatment.cleanse,s,{...q,hostCheck:{...q.hostCheck,methods:['antidote']}});
 const old=reload(q);old.instances[1].castId='wrong';bad(treatment.cleanse,s,old);
 const t=good(treatment.cleanse,s,q);A.ok(!t.creatureStatuses.foe);A.ok(treatment.cleanse(reload(t),q).replayed);
});
test('actual corrosion loss only once in final narrator stream',()=>{
 const s=state();s.equipment={coat:armor({durability:2})};
 const t=round(round(round(good(gear.corrode,s,acid(s)))));
 const v=good(j.close,t,{combatId:t.chronicle.combatId,outcome:'victory',expectedRevision:t.revision});
 const rows=j.finalePacket(v,{canSeeEvent:()=>true}).chronicle;
 A.deepEqual(rows.filter(e=>e.type==='equipment.changed').map(e=>[e.amount,e.remaining]),[[2,0]]);
});
test('minimum roll on last scythe target stays valid',()=>{
 const s=arm('scythe');s.actors.other=actor(6,6);s.actors.third=actor(6,4);
 const v=run(s,special(s,['foe','other','third'].map(k=>hit(s,k,{dice:[1,1,1]}))));
 A.deepEqual(v.receipt.hits.map(v=>v.hpLoss),[2,1,1]);
});
