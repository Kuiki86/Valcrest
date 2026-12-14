'use strict';
// T1b: the native game already owns combat.persist and its turn countdown.
// This port adds provenance to an existing, host-authorized native effect, not
// a second combat engine or storage path. It does NOT authorize personal casts.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const {hash}=require('./catalog');
const slots=['combat','suspendedCombat'];
const scopeKeys=['ownerId','discoveryId','profileId','discoveryRevision'];
const scopeOf=v=>Object.fromEntries(scopeKeys.map(k=>[k,v[k]]));
const matches=(a,b)=>a&&scopeKeys.every(k=>a[k]===b[k]);
const clone=structuredClone;
function validScope(p){
 ok(p&&id(p.ownerId)&&id(p.discoveryId)&&id(p.profileId)&&int(p.discoveryRevision),'NATIVE_ORIGIN_SCOPE');
}
function list(s,slot){
 ok(slots.includes(slot),'NATIVE_EFFECT_SLOT');
 const c=s[slot];
 if(c==null)return [];
 // Never silently treat a modular snapshot or an unknown native shape as empty.
 ok(Array.isArray(c.en)&&!c.actors&&Array.isArray(c.persist),'NATIVE_EFFECT_SHAPE');
 return c.persist;
}
function validateTag(tag,runId){
 validScope(tag);
 ok(tag.runId===runId&&id(tag.requestId)&&tag.instanceId===hash([runId,...scopeKeys.map(k=>tag[k]),tag.requestId]),'NATIVE_EFFECT_PROVENANCE');
}
function all(s){
 const out=[],seen=new Set(),runId=s.persist?.run_id;
 ok(typeof runId==='string'&&runId.length>0,'NATIVE_RUN_REQUIRED');
 for(const slot of slots)for(const e of list(s,slot)){
  if(!Object.hasOwn(e,'spellcraftOrigin'))continue; // existing official native rows
  const p=e.spellcraftOrigin;
  validateTag(p,runId);
  ok(int(e.left,0)&&!seen.has(p.instanceId),'NATIVE_EFFECT_PROVENANCE');
  seen.add(p.instanceId);
  if(e.left>0)out.push({slot,row:e,origin:p});
 }
 return out;
}
// Called by the installed host only, within the originating cast transaction.
// A row must have actually been appended by the existing native cast engine.
// No client may label an old official effect as experimental.
function bindAppended(before,after,scope,requestId){
 validScope(scope);ok(id(requestId),'NATIVE_ORIGIN_REQUEST');
 const runId=before.persist?.run_id;
 ok(runId&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision,'NATIVE_ORIGIN_RUN');
 const entry=before.spellcraft?.experimental?.[scope.discoveryId],afterEntry=after.spellcraft?.experimental?.[scope.discoveryId];
 ok(entry&&!entry.revocation&&matches({...entry,discoveryId:scope.discoveryId},scope)&&afterEntry&&!afterEntry.revocation&&
  matches({...afterEntry,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
 const a=list(before,'combat'),b=list(after,'combat');
 ok(before.combat&&after.combat&&before.combat.round===after.combat.round&&
  b.length===a.length+1&&same(b.slice(0,-1),a),'NATIVE_EFFECT_NOT_APPENDED');
 const e=b.at(-1);
 ok(e&&!Object.hasOwn(e,'spellcraftOrigin')&&int(e.left,1)&&
  ['all','hunt','dragon','target'].includes(e.mode)&&(e.sp||e.raw),'NATIVE_EFFECT_NOT_APPENDED');
 const tag={...scopeOf(scope),runId,requestId,instanceId:hash([runId,...scopeKeys.map(k=>scope[k]),requestId])};
 ok(!all(before).some(x=>x.origin.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
 e.spellcraftOrigin=tag;
 all(after);
 return clone(tag);
}
function inventory(save,scope){
 validScope(scope);
 return all(save).filter(x=>matches(x.origin,scope)).map(x=>({...scopeOf(scope),origin:'experimental',active:true,
  bounded:true,instanceId:x.origin.instanceId,engineId:'nativePersistent',terminationOperationId:'nativePersistent.end'}));
}
// An exact projection of the native rows only. A complete D04 inventory must
// additionally cover other native effects (conditions, queues, shields, etc.).
function project(save,plan){
 validScope(plan);
 ok(plan?.mode==='terminate'&&plan.status==='cleanup-required'&&Array.isArray(plan.actions)&&
  plan.saveRevision===save.persist?.revision&&plan.epoch===save.spellcraft?.revision,'NATIVE_CLEANUP_PLAN');
 const rows=inventory(save,plan);
 const actions=plan.actions;
 ok(actions.length===rows.length&&new Set(actions.map(x=>x.instanceId)).size===actions.length&&
  actions.every(a=>a.action==='terminate'&&a.engineId==='nativePersistent'&&a.operationId==='nativePersistent.end'&&rows.some(r=>r.instanceId===a.instanceId)),
  'NATIVE_CLEANUP_SCOPE');
 const next=clone(save),ids=new Set(actions.map(a=>a.instanceId));
 for(const slot of slots)if(next[slot])next[slot].persist=next[slot].persist.filter(e=>!ids.has(e.spellcraftOrigin?.instanceId));
 ok(inventory(next,plan).length===0,'NATIVE_CLEANUP_INCOMPLETE');
 return {save:next,results:actions.map(a=>({instanceId:a.instanceId,engineId:a.engineId,operationId:a.operationId,status:'terminated'}))};
}
// Host-local D04 for the covered native persistent-effect subset. The installed
// host must verify decision AND complete effect coverage; a client request
// cannot supply either. No CAS/server/extra save key, per decision 52.
// Until other native sources are projected, the real host must not attest
// completeness for a profile that can leave such effects.
function createLocalPersistentRevocation({game,discovery,resolveDecision,readCoverage}){
 ok(game&&['S','U','persistValid','tx','save'].every(k=>typeof game[k]==='function')&&
  discovery&&['prepareSpellcraftRevocation','verifySpellcraftRevocation','checkCleanup'].every(k=>typeof discovery[k]==='function')&&
  typeof resolveDecision==='function'&&typeof readCoverage==='function','NATIVE_REVOCATION_PORTS');
 function requireCoverage(base,binding){
  const coverage=readCoverage(clone(base),clone(binding));
  ok(coverage?.verified===true&&coverage.complete===true&&coverage.nativePersistentOnly===true&&
   same(coverage.binding,binding),'NATIVE_EFFECT_COVERAGE_REQUIRED');
 }
 function transact(request){
  const q=clone(request);
  ok(q&&Object.keys(q).sort().join(',')==='discoveryId,expectedRevision,expectedRunId,kind,requestId'&&
   q.kind==='revoke'&&id(q.discoveryId)&&id(q.requestId)&&int(q.expectedRevision),'INVALID_REQUEST');
  const live=game.S(),u=game.U();
  ok(game.persistValid(live)&&!live.persistPending&&!u.busy&&!u.play&&!u.saveConflict&&live.persist.run_id===q.expectedRunId,'NATIVE_REVOCATION_CONTEXT');
  const base=clone(live),entry=base.spellcraft?.experimental?.[q.discoveryId];
  ok(entry&&int(base.spellcraft.revision)&&int(base.spellcraft.revision+1),'UNKNOWN_DISCOVERY');
  const scope={...scopeOf(entry),discoveryId:q.discoveryId};validScope(scope);
  const binding={...scope,runId:q.expectedRunId,saveRevision:base.persist.revision,requestId:q.requestId};
  // This port is synchronous: neither the active slot nor its turn can change
  // between checked staging and the existing native tx.
  const decision=resolveDecision(clone(base),clone(q),clone(binding));
  ok(decision?.confirmed===true&&matches(decision,scope)&&decision.runId===binding.runId&&
   decision.requestId===q.requestId&&id(decision.decisionId),'INVALID_REVOCATION');
  const digest=hash([binding.runId,scope,q,decision.decisionId,decision.reason]),key=hash([scope.ownerId,q.requestId]);
  const prior=base.spellcraft.portReceipts?.[key];
  if(prior){
   ok(prior.digest===digest&&prior.runId===binding.runId&&prior.kind==='revoke'&&prior.revision===q.expectedRevision+1&&
    prior.revision<=base.persist.revision&&matches(prior.revocationBinding,scope),'REQUEST_REUSED');
   if(prior.revision===base.persist.revision){
    requireCoverage(base,binding);
    const reason={balance:'routine',exploit:'exploit','critical-error':'critical-bug'}[decision.reason];
    ok(reason&&prior.marker?.decisionId===decision.decisionId&&prior.marker.reason===reason&&
     prior.marker.critical===(decision.reason!=='balance')&&prior.critical===prior.marker.critical&&
     prior.marker.paused===false&&prior.marker.epoch===base.spellcraft.revision&&
     same(entry.revocation,prior.marker)&&(!prior.critical||inventory(base,scope).length===0),'NATIVE_REVOCATION_UNCONFIRMED');
   }
   // With a later native revision this is only the historical receipt.
   return {replayed:true,receipt:clone(prior),persistence:'existing-save'};
  }
  ok(base.persist.revision===q.expectedRevision&&int(q.expectedRevision+1),'STALE_REVISION');
  // Local revision of the existing spellcraft section serves as the bridge's
  // staging epoch. It is not a new persisted epoch counter or authentication.
  const epoch=base.spellcraft.revision;
  requireCoverage(base,binding);
  const effects=inventory(base,scope);
  const snapshot={complete:true,saveRevision:q.expectedRevision,epoch,effects};
  const prepared=discovery.prepareSpellcraftRevocation({decision,snapshot,context:{
   actorId:scope.ownerId,requestId:q.requestId,saveRevision:q.expectedRevision,epoch,
   provenanceVerified:true,adapterCoverageVerified:true,profileScopedProvenanceVerified:true}});
  ok(prepared.status==='ready','NATIVE_REVOCATION_REVIEW');
  const critical=prepared.plan.mode==='terminate';
  ok(!entry.revocation||(!entry.revocation.critical&&critical),'ALREADY_REVOKED');
  const staged=prepared.plan.status==='cleanup-required'?project(base,prepared.plan):{save:clone(base),results:[]};
  const marker={critical,epoch:epoch+1,reason:prepared.order.reason,paused:false,decisionId:decision.decisionId};
  const receipt={kind:'revoke',digest,runId:binding.runId,revision:q.expectedRevision+1,critical,paused:false,
   ended:staged.results.length,adjusted:0,status:'confirmed',revocationBinding:scope,marker:clone(marker)};
  const after={...scope,verified:true,complete:true,requestId:q.requestId,saveRevision:receipt.revision,epoch,revoked:true,
   researchPreserved:same(staged.save.discovery,base.discovery),masteryPreserved:same(staged.save.spellcraft.progress,base.spellcraft.progress),
   rewardsGranted:false,effects:inventory(staged.save,scope)};
  ok(discovery.verifySpellcraftRevocation(prepared,{receipt},after).status==='confirmed','NATIVE_REVOCATION_UNCONFIRMED');
  if(staged.results.length){
   const cleanup={...after,decisionId:decision.decisionId,expectedRevision:q.expectedRevision,committedRevision:receipt.revision,
    committed:true,results:staged.results};
   ok(discovery.checkCleanup(prepared.plan,cleanup).status==='confirmed','NATIVE_CLEANUP_RECEIPT');
   // Evidence is staged here, never a claim of durable disk/server commit.
   receipt.cleanupResults=staged.results;
  }
  const next=staged.save;
  next.spellcraft.experimental[q.discoveryId].revocation=clone(marker);
  next.spellcraft.revision++;
  (next.spellcraft.portReceipts??={})[key]=receipt;
  ok(game.S()===live&&same(live,base)&&game.U()===u&&!u.busy&&!u.play&&!u.saveConflict,'STALE_NATIVE_SAVE');
  const result=game.tx('spellcraft-'+key,{kind:'spellcraft-revoke',digest},()=>{
   for(const slot of slots)if(next[slot]&&!same(next[slot].persist,base[slot].persist))live[slot].persist=clone(next[slot].persist);
   live.spellcraft=clone(next.spellcraft);
   return true;
  },{rev:q.expectedRevision});
  ok(result.status==='ok'&&result.revision===receipt.revision&&game.persistValid(game.S())&&
   same(game.S().spellcraft.portReceipts[key],receipt),'NATIVE_LEDGER_REJECTED');
  // The original save() owns scheduling/flush and existing sync behavior.
  // Never claim disk durability from its synchronous return.
  game.save();
  return {replayed:false,receipt:clone(receipt),persistence:'existing-save-scheduled'};
 }
 return Object.freeze({transact});
}
module.exports={bindAppended,inventory,project,createLocalPersistentRevocation};
