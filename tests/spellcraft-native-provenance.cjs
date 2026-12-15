'use strict';
// Deliberately no host, Discovery grant, real save or index.html installation.
// Exact projection tests for the reusable, dormant library only.
const A=require('node:assert/strict'),test=require('node:test');
const {isDeepStrictEqual:same}=require('node:util');
const {createHash}=require('node:crypto');
const P=require('../data/spellcraft-native-primitives');
const effects=require('../data/spellcraft-native-effects')({...P,weather:require('../data/combat-weather'),bridge:require('../data/combat-reaction-bridge'),environment:require('../data/combat-environment'),ritual:null});
const cp=structuredClone;
const scope={ownerId:'hero',discoveryId:'trial',profileId:'experiment1',discoveryRevision:3};
const fixture=()=>({persist:{run_id:'native-run',revision:4},spellcraft:{revision:1,experimental:{trial:{...scope,rank:3}},progress:{fusionMastery:{test:2}}},hero:{hc:{},disease:0,inj:[],hp:10},combat:{round:2,en:[{id:'foe',cond:{},hp:20}],persist:[],queue:[],traps:[],shield:0,shieldTr:[]},suspendedCombat:null});
function cleanup(s){return {...scope,mode:'terminate',status:'cleanup-required',saveRevision:s.persist.revision,epoch:s.spellcraft.revision,actions:effects.inventory(s,scope).map(e=>({instanceId:e.instanceId,engineId:e.engineId,operationId:e.terminationOperationId,action:'terminate'}))};}
test('hash parity: UTF-8, block boundaries, native shape',()=>{
 for(const v of [null,0,true,'ä⚔️',{},[1,2],{...scope},...Array.from({length:140},(_,n)=>'x'.repeat(n))])
  A.equal(P.hash(v),createHash('sha256').update(JSON.stringify(v)).digest('hex'));
 A.throws(()=>P.hash(undefined),/NATIVE_HASH_INPUT/);
});
test('native equality preserves undefined, sparse arrays, signed zero, maps and sets',()=>{
 const samples=[{},undefined,null,0,-0,NaN,[],Array(1),[undefined],{v:undefined},new Map([[{id:'a'},2],[{id:'b'},1]]),new Map([[{id:'b'},1],[{id:'a'},2]]),new Set([2,1]),new Set([1,2]),new Date(5),new Date(6)];
 for(const a of samples)for(const b of samples)A.equal(P.same(a,b),same(a,b));
});
test('personal condition MAX preserves unrelated official duration and HP',()=>{
 let s=fixture(),b=cp(s);s.combat.en[0].cond.burning=4;s.combat.en[0].rc11OwnBurn=true;
 const l={store:'condition',targetId:'foe',conditionId:'burning'};
 effects.sharedWrite(b,s,l,{kind:'max',amount:4,burnWrite:true,scope,requestId:'burn'});
 b=cp(s);effects.sharedWrite(b,s,l,{kind:'max',amount:2,burnWrite:true});
 s.combat.en[0].hp=11;const unchanged=cp(s),r=effects.project(s,cleanup(s));
 A.equal(r.save.combat.en[0].cond.burning,2);A.equal(r.save.combat.en[0].rc11OwnBurn,true);A.equal(r.save.combat.en[0].hp,11);
 A.equal(effects.inventory(r.save,scope).length,0);A.deepEqual(s,unchanged);
});
test('hero state equal official replacement and shortening',()=>{
 let s=fixture(),b=cp(s);s.hero.hc.poisoned=3;
 effects.observeHeroCondition(b,s,'poisoned',{kind:'set',amount:3,scope,requestId:'poison'});
 b=cp(s);s.hero.hc.poisoned=2;effects.observeHeroCondition(b,s,'poisoned',{kind:'shorten',amount:1});
 A.equal(effects.inventory(s,scope).length,1);
 b=cp(s);effects.observeHeroCondition(b,s,'poisoned',{kind:'set',amount:2});
 A.equal(s.hero.hc.poisoned,2);A.equal(effects.inventory(s,scope).length,0);
});
test('world disease preserves independent official stack and case',()=>{
 let s=fixture(),b=cp(s);s.hero.disease=1;s.hero.disCase=1;
 effects.observeWorldHealth(b,s,{kind:'disease-add',scope,requestId:'disease',ongoing:true});
 b=cp(s);s.hero.disease=2;effects.observeWorldHealth(b,s,{kind:'disease-add'});
 const r=effects.project(s,cleanup(s));A.equal(r.save.hero.disease,1);A.equal(r.save.hero.disCase,1);A.equal(s.hero.disease,2);
});
test('pooled shield absorption does not invent a source priority',()=>{
 let s=fixture(),b=cp(s),l={store:'shield'};s.combat.shield=5;s.combat.shieldTr=['refl_mag'];
 effects.sharedWrite(b,s,l,{kind:'add',amount:5,traitsWritten:true,scope,requestId:'shield'});
 b=cp(s);s.combat.shield=9;s.combat.shieldTr=['dornen'];effects.sharedWrite(b,s,l,{kind:'add',amount:4,traitsWritten:true});
 const exact=effects.project(s,cleanup(s));A.equal(exact.save.combat.shield,4);A.deepEqual(exact.save.combat.shieldTr,['dornen']);
 b=cp(s);s.combat.shield=8;effects.sharedWrite(b,s,l,{kind:'consume',amount:1});
 const snapshot=cp(s);A.throws(()=>effects.project(s,cleanup(s)),/NATIVE_SHARED_ALLOCATION_REVIEW/);A.deepEqual(s,snapshot);
});
test('allowed deferred children inherit identity; critical marker rejects continuation',()=>{
 let s=fixture(),b=cp(s);s.combat.persist.push({left:2,mode:'all',sp:{core:'funke'}});
 const [parent]=effects.bindCastAppended(b,s,scope,'persistent');
 s.spellcraft.experimental.trial.revocation={critical:false,paused:false};
 b=cp(s);s.combat.persist[0].left--;s.combat.queue.push({sp:{core:'funke'},label:'Echo',mult:.5});
 const tags=effects.observeDeferredContinuation(b,s,parent.instanceId);
 A.equal(tags.length,1);A.equal(tags[0].discoveryId,scope.discoveryId);A.equal(effects.inventory(s,scope).length,2);
 s.spellcraft.experimental.trial.revocation={critical:true,paused:true};
 A.throws(()=>effects.assertDeferredContinuationAllowed(s,tags[0].instanceId),/PERSONAL_ACCESS_REVOKED/);
});
test('treatment provenance fails closed without canonical ritual dependency',()=>{
 const s=fixture();s.spellcraft.treatmentWorld={};
 A.throws(()=>effects.inventory(s,scope),/NATIVE_TREATMENT_HOST_REQUIRED/);
});
