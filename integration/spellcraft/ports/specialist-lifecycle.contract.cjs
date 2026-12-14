'use strict';
// W13c: independent, isolated lifecycle evidence. No personal entitlement.
const A=require('node:assert/strict'),test=require('node:test');
const c=require('./catalog'),runtime=require('./runtime'),scenarios=require('./scenarios'),specialist=require('./specialist');
const engine=name=>require('../valcrest_spellcraft_work/'+name);
const r=engine('reaction_engine'),t=engine('treatment_engine'),sc=engine('spellcraft'),j=engine('combat_chronicle');
const copy=s=>JSON.parse(JSON.stringify(s));
function call(fn,s,q){const before=copy(s),x=fn(s,q);A.deepEqual(s,before);A.ok(x.ok,x.code);A.equal(x.replayed,undefined);return x;}
function deny(fn,s,q,code){const before=copy(s),x=fn(s,q);A.equal(x.ok,false);A.equal(x.code,code);A.deepEqual(x.events,[]);A.deepEqual(s,before);A.equal(x.state,s);}
function replay(fn,x,q){const saved=copy(x.state),y=fn(saved,q);A.ok(y.ok&&y.replayed,y.code);A.deepEqual(y.state,saved);A.deepEqual(y.receipt,x.receipt);A.deepEqual(y.events,[]);}
function actor(){const F=[r.COUNTER,r.REDIRECT,sc.pairKey('011','schwebefeld'),t.HEAL,t.CURSE];const progress={characterLevel:20,coreMastery:{},fusionMastery:{}};for(const k of F){sc.inspect(k).cores.forEach(p=>progress.coreMastery[p]=5);progress.fusionMastery[k]=4;}return {mana:100,actions:3,hp:100,maxHp:100,position:{x:1,y:1},harmony:75,learnedFusions:F,progress,herbs:8,living:true};}
function combat(){const foe=actor();foe.position.x=2;return j.start({revision:0,mode:'combat',arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(),foe},effects:{},receipts:{},outbox:[]},'battle');}
function world(){return {mode:'world',revision:0,minute:100,actors:{hero:actor(),other:actor()},conditions:{wound:{id:'wound',targetId:'hero',kind:'injury',original:4,remaining:4},flu:{id:'flu',targetId:'hero',kind:'disease',original:5,remaining:5}},curses:{hex:{id:'hex',targetId:'sword',active:true,known:true,removable:true,protected:false,quest:false,boss:false,kind:'item',strength:2}},rituals:{},receipts:{},cooldowns:{},events:[]};}
const q=(s,id,fields)=>({id,expectedRevision:s.revision,...fields});
function preview(s,req,fn){const {actorId,rank,id:requestId,spellId:effectId,expectedRevision:revision,...inputs}=req;const entry=c.spellSnapshot().entries.find(e=>e.id===effectId);const proof=specialist.preview(s,{actorId,rank,effectId,catalogRevision:c.revision,profile:entry.draft.profile},{actorId,rank,effectId,requestId,revision,authorized:true,inputs});const x=call(fn,s,req);A.equal(proof.stateDigest,c.hash(x.state));A.equal(proof.receiptDigest,c.hash(x.receipt));replay(fn,x,req);return x;}
for(const spellId of [r.COUNTER,r.REDIRECT])for(let rank=1;rank<=4;rank++)test(`${spellId} rank ${rank}: escrow, reload, cancellation, trigger`,()=>{
 const s=combat(),p=q(s,'prep',{actorId:'hero',spellId,rank}),x=preview(s,p,r.prepare),prepared=copy(x.state),a=prepared.actors.hero,cost=sc.quoteFusion(spellId,75,rank);
 A.equal(a.mana,100-cost);A.equal(a.actions,2);A.equal(a.reaction.reserved,cost);
 for(const reason of ['released','next-own-turn','combat-ended']){const k=q(prepared,'cancel',{actorId:'hero',reason}),v=call(r.cancel,prepared,k);A.equal(v.state.actors.hero.mana,100);A.equal(v.state.actors.hero.actions,2);A.equal(v.state.actors.hero.reaction,undefined);replay(r.cancel,v,k);}
 deny(r.cancel,prepared,q(prepared,'bad',{actorId:'hero',reason:'revoked'}),'NO_REACTION_OR_REASON');
 let active=prepared,fn,fields;const check={actorId:'hero',round:1,perceived:true,lineOfSight:true,roll:20,skillBonus:2,sourceInt:1};
 if(spellId===r.COUNTER){active=call(r.open,active,q(active,'open',{castId:'castFoe',sourceId:'foe',spellId:'funke',mastery:rank,brilliance:false,magical:true,interruptible:true})).state;fn=r.attempt;fields={castId:'castFoe',...check};}
 else{fn=r.redirectHit;fields={attack:q(active,'hit',{sourceId:'foe',targetId:'hero',spellId:'funke',element:'feuer',damage:40,delivery:'projectile',magical:true,canContinue:false,counterSucceeded:false,path:[{x:2,y:1},{x:1,y:1}]}),mastery:rank,brilliance:false,...check};}
 for(const roll of [1,20]){const k=q(active,'trigger',{...fields,roll}),v=call(fn,copy(active),k);A.equal(v.receipt.success,roll===20);A.equal(v.state.actors.hero.mana,100-cost);A.equal(v.state.actors.hero.reaction,undefined);replay(fn,v,k);}
});
const host={authorized:true,touch:true,accessible:true,concentration:true,diagnosed:true};
for(const spellId of [t.HEAL,t.CURSE])for(let rank=1;rank<=4;rank++)test(`${spellId} rank ${rank}: world lifecycle, reload, competing order`,()=>{
 const s=world(),instanceId=spellId===t.HEAL?'wound':'hex',p=q(s,'ritual',{actorId:'hero',spellId,rank,instanceId,hostCheck:host}),x=preview(s,p,t.begin),active=copy(x.state),rule=t.rules(spellId,rank),paid=active.actors.hero;
 A.equal(paid.mana,100-sc.quoteFusion(spellId,75,rank));A.equal(paid.herbs,8-rule.herbs);A.equal(x.receipt.end,100+rule.minutes);A.deepEqual(active.conditions,s.conditions);A.deepEqual(active.curses,s.curses);
 deny(t.begin,active,q(active,'second',{actorId:'other',spellId,rank,instanceId,hostCheck:host}),'TARGET_RITUAL_RUNNING');
 const finish=(state,success)=>q(state,'finish',{ritualId:'ritual',hostCheck:{...host,roll:success?20:1,skillBonus:0,success}});
 deny(t.finish,active,finish(active,true),'RITUAL_NOT_READY');
 const i=q(active,'interrupt',{ritualId:'ritual',hostCheck:{authorized:true}}),aborted=call(t.interrupt,active,i);replay(t.interrupt,aborted,i);A.equal(aborted.state.rituals.ritual.state,'interrupted');A.deepEqual(aborted.state.actors.hero,paid);
 const interrupted=copy(aborted.state);interrupted.minute=x.receipt.end;deny(t.finish,interrupted,finish(interrupted,true),'RITUAL_NOT_READY');
 const ready=copy(active);ready.minute=x.receipt.end;
 for(const success of [false,true]){const k=finish(ready,success),v=call(t.finish,ready,k);A.equal(v.receipt.outcome,success?'success':'failed');A.deepEqual(v.state.actors.hero,paid);replay(t.finish,v,k);A.equal(v.state.conditions.wound.remaining,spellId===t.HEAL&&success?4-rank:4);A.equal(v.state.curses.hex.active,!(spellId===t.CURSE&&success));}
});
const pending=c.spellSnapshot().entries.filter(e=>e.specialist?.previewOnly);
A.equal(pending.length,65);
for(const e of pending)test(`${e.id}: preview cannot authorize a personal cast or simulation`,()=>{
 A.equal(e.live,false);A.throws(()=>runtime.run({}, {effectId:e.id,profile:e.draft.profile},{},()=>1),/UNSUPPORTED_OPERATION/);A.throws(()=>scenarios.requirements(e.id),/UNKNOWN_SCENARIO_REQUIREMENTS/);
});
