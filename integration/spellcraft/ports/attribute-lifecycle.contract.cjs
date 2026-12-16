'use strict';
const A=require('node:assert/strict'),test=require('node:test'),c=require('./catalog'),spec=require('./specialist'),rev=require('./revocation');
const E=n=>require('../valcrest_spellcraft_work/'+n),j=E('combat_chronicle'),v=E('vitality_engine'),b=E('strengthening_engine'),life=E('effect_engine'),cast=E('cast_engine');
const origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},clone=structuredClone,q=(s,id,fields)=>({id,expectedRevision:s.revision,...fields});
function state(){const actor=x=>({mana:100,actions:3,hp:30,maxHp:40,position:{x,y:1},harmony:75,learnedFusions:[],progress:{characterLevel:20,coreMastery:{},fusionMastery:{}}});return j.start({mode:'combat',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1),ally:actor(2),foe:actor(5)},effects:{},receipts:{},outbox:[]},'battle');}
function setup(effectId,rank,inputs){const s=state(),entry=c.spellSnapshot().entries.find(e=>e.id===effectId);return {s,binding:{...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile},action:{actorId:'hero',effectId,rank,requestId:'trial',revision:s.revision,authorized:true,inputs}};}
function call(fn,s,r){const before=clone(s),x=fn(s,r);A.ok(x.ok,x.code);A.deepEqual(s,before);return x.state;}
function expire(s,n){for(let i=0;i<n;i++)s=call(cast.advanceRound,s,q(s,'round'+i,{}));return s;}
for(let rank=1;rank<=4;rank++)test('vitality rank '+rank+' multi-target, expiry and provenance',()=>{
 const {s,binding,action}=setup(v.CORE,rank,{targetIds:['hero','ally'],hostCheck:{authorized:true,eligibleTargetIds:['hero','ally']}}),before=clone(s),x=spec.stagePersonalLifecycle(s,binding,action),saved=JSON.parse(JSON.stringify(x.state)),rule=v.rules(rank);
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,s.actors.hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,[]);A.equal(saved.actors.hero.mana,96);A.equal(saved.actors.hero.actions,2);
 for(const id of ['hero','ally']){A.equal(saved.actors[id].maxHp,40+rule.bonus);A.equal(saved.actors[id].hp,30+rule.bonus);A.equal(saved.vitality[id].contributions[0].key,rev.originKey(origin));}
 A.deepEqual(saved.actors.foe,s.actors.foe);A.equal(rev.inventory({combat:saved},origin).length,2);A.equal(rev.inventory({suspendedCombat:saved},origin).length,2);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 const end=expire(saved,rule.duration);A.equal(rev.inventory({combat:end},origin).length,0);A.equal(end.actors.hero.hp,30);A.equal(end.actors.ally.maxHp,40);
 const z=call(life.transition,saved,q(saved,'zone',{kind:'nullzone',cells:[{x:2,y:1}]}));A.equal(z.actors.ally.maxHp,40);A.equal(z.vitality.ally.suppressed,true);
 const broken=clone(saved);broken.actors.ally.hp=0;life.end(broken,life.list(broken).find(e=>e.targetId==='ally'&&e.kind==='vitality'),'revoked',()=>{});A.equal(broken.actors.ally.hp,0);A.equal(broken.actors.ally.maxHp,40);A.equal(rev.inventory({combat:broken},origin).length,1);
 A.throws(()=>spec.stagePersonalLifecycle(saved,binding,{...action,requestId:'second',revision:saved.revision}),/PERSONAL_VITALITY_OVERLAP/);
 A.throws(()=>spec.stagePersonalLifecycle(s,binding,{...action,inputs:{...action.inputs,hostCheck:{...action.inputs.hostCheck,originKey:'forged'}}}),/PERSONAL_ORIGIN_OVERRIDE/);
 A.throws(()=>spec.stagePersonalLifecycle(s,binding,{...action,inputs:{...action.inputs,hostCheck:{authorized:true,eligibleTargetIds:['hero']}}}),/VITALITY_HOST_CHECK_REQUIRED/);
 A.equal(JSON.stringify(x.events).includes(rev.originKey(origin)),false);
});
for(const attribute of b.variants)for(let rank=1;rank<=4;rank++)test('strengthening '+attribute+' rank '+rank+' consent, suppression and expiry',()=>{
 const {s,binding,action}=setup(b.SPELL,rank,{targetId:'ally',attribute,hostCheck:{authorized:true,touchConfirmed:true,targetConsents:true}}),before=clone(s),x=spec.stagePersonalLifecycle(s,binding,action),saved=JSON.parse(JSON.stringify(x.state)),rule=b.rules(rank),base={STR:10,GES:10,KON:10,INT:10,WEI:10,CHA:10};
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,s.actors.hero.progress);A.equal(saved.actors.hero.mana,97);A.equal(saved.actors.hero.actions,2);A.deepEqual(saved.actors.ally,s.actors.ally);A.equal(b.attributes(saved,'ally',base)[attribute],10+rule.bonus);A.equal(rev.inventory({combat:saved},origin).length,1);A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 const z=call(life.transition,saved,q(saved,'zone',{kind:'nullzone',cells:[{x:2,y:1}]}));A.deepEqual(b.attributes(z,'ally',base),base);
 const end=expire(saved,rule.rounds);A.deepEqual(b.attributes(end,'ally',base),base);A.equal(rev.inventory({combat:end},origin).length,0);
 const ended=clone(saved);life.end(ended,life.list(ended).find(e=>e.kind==='strengthening'),'revoked',()=>{});A.deepEqual(ended.actors,saved.actors);A.equal(rev.inventory({combat:ended},origin).length,0);
 A.throws(()=>spec.stagePersonalLifecycle(saved,binding,{...action,requestId:'second',revision:saved.revision}),/PERSONAL_STRENGTHENING_OVERLAP/);
 A.throws(()=>spec.stagePersonalLifecycle(s,binding,{...action,inputs:{...action.inputs,hostCheck:{...action.inputs.hostCheck,targetConsents:false}}}),/STRENGTHENING_TARGET_UNAVAILABLE/);
 A.equal(JSON.stringify(x.events).includes(rev.originKey(origin)),false);
});
