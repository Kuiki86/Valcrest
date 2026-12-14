'use strict';
const A=require('node:assert/strict'),test=require('node:test'),{fixture,ids,origin}=require('./final-lifecycle.contract.cjs'),{hostContext,services:base}=require('./fixtures.cjs'),{createHost}=require('./host'),{stagePersonalLifecycle}=require('./specialist'),rev=require('./revocation');
const discovery={...require('../../discovery/revocation.mjs'),...require('../../discovery/spellcraft-bridge.mjs')};
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ids)test(`${slot}: ${effectId} D04 ${reason} and reload`,async()=>{
 const {s,p,binding,action}=fixture(effectId,3),ctx=hostContext();
 binding.profileId='experiment1';const provenance={...origin,profileId:'experiment1'},x=stagePersonalLifecycle(s,binding,action);
 let state=x.state;
 if(p.engine==='infection_engine'){
  const cast=require('../valcrest_spellcraft_work/cast_engine'),i=require('../valcrest_spellcraft_work/infection_engine');
  const round=cast.advanceRound(state,{id:'round',expectedRevision:state.revision});A.ok(round.ok,round.code);state=round.state;
  const spread=i.spread(state,{id:'spread',expectedRevision:state.revision,carrierId:'foe',hostCheck:{authorized:true,contacts:[{targetId:'ally',targetKind:'living',contactConfirmed:true,resisted:false,roll:1,initialDice:[4,4]}]}});A.ok(spread.ok,spread.code);state=spread.state;
 }
 ctx.save[slot]=JSON.parse(JSON.stringify(state));if(slot==='suspendedCombat')delete ctx.save.combat;
 const before=structuredClone(ctx.save[slot]),rows=rev.inventory(ctx.save,provenance),permanent=p.engine==='corpse_registry';A.ok(rows.length>0);if(p.engine==='infection_engine')A.equal(rows.length,2);
 ctx.revocation={decisionId:'stop',adapterCoverageVerified:true,provenanceVerified:true,verified:true,actorId:'hero',discoveryId:'trial',epoch:ctx.epoch,profileId:'experiment1',discoveryRevision:3,reason,requestId:'stop',inventory:{complete:true,epoch:ctx.epoch,saveRevision:ctx.revision,effects:rows}};
 const q={kind:'revoke',expectedRevision:ctx.revision,requestId:'stop',discoveryId:'trial'},api=createHost({...base(ctx),discovery}),v=await api.transact('hero',q),after=ctx.save[slot];
 A.equal(v.receipt.paused,reason==='routine'&&permanent);A.equal(v.receipt.ended,reason==='exploit'?rows.length:0);A.equal(v.receipt.adjusted,0);A.deepEqual(after.actors,before.actors);A.deepEqual(ctx.save.hero,{gold:8,xp:17});
 if(reason==='exploit'){
  A.equal(rev.inventory(ctx.save,provenance).length,0);A.equal(v.receipt.cleanupReceipt.results.length,rows.length);
  if(p.operation==='raise'){A.equal(after.corpses.body.status,'spent');A.equal(after.corpses.body.looted,true);}
  else if(p.engine==='corpse_registry'){A.equal(after.corpses.body.status,'available');A.equal(after.corpses.body.looted,true);A.deepEqual(after.consecrationActions,before.consecrationActions);}
  else A.deepEqual(after.corpses,before.corpses);
  A.deepEqual(after.imperativeImmunity,before.imperativeImmunity);A.deepEqual(after.infectionSpreadRounds,before.infectionSpreadRounds);A.deepEqual(after.statusApplications,before.statusApplications);
 }else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
