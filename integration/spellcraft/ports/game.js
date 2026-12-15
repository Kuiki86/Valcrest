'use strict';
// Trusted host adapters. Never accept a client-supplied spell, rank, quote or effect command.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const fusion=require('../valcrest_spellcraft_work/fusion_engine');
const {revision,hash,operation}=require('./catalog');
const {assertCanAdvance}=require('./host');

// Use the game's existing turn, cost and targeting logic exactly once for native classic spells.
// Caller must have validated the active turn, combat target, action token and revision.
function castKnown(game,order){
 const s=game.S(),c=game.C(),u=game.U();
 assertCanAdvance(s);
 ok(c&&s.combat===c&&!u.busy&&!u.play&&order?.verified===true&&order.turnAllowed===true&&
  order.runId===s.persist?.run_id&&order.revision===s.persist.revision&&order.round===c.round&&
  order.targetId===c.target&&c.en.some(e=>e.id===c.target&&e.hp>0),'TURN_REQUIRED');
 const sp=s.spells.find(x=>x.id===order.spellId),row=sp&&operation(sp.core);
 const native=sp&&game.CORES[sp.core];
 ok(row?.elements&&native?.fus&&native.el===row.element&&same(native.dc,[row.dice,row.sides])&&
  (native.cond??null)===row.condition&&native.m===fusion.quote(sp.core,50,1)&&
  s.hero.cores.includes(sp.core)&&fusion.migrate(s).spellcraft.learnedFusions.includes(sp.core),'UNKNOWN_NATIVE_FUSION');
 let acted=false;
 game.heroAct(()=>{
  if(!game.payCost(game.spellStats(sp),sp))return false;
  const charge=c.hourglass?1:0;c.hourglass=false;
  game.cast(sp,charge);acted=true;
  return true;
 });
 return acted;
}

// The game factory must supply an isolated copy of the pre-transaction save, without I/O.
function createSealer(open,{projectRevocation}={}){
 ok(projectRevocation===undefined||typeof projectRevocation==='function','INVALID_NATIVE_PROJECTOR');
 return (draft,{expectedRevision,revision,runId,event})=>{
  ok(int(expectedRevision)&&revision===expectedRevision+1&&int(revision)&&
   draft.persist?.run_id===runId&&draft.persist.revision===expectedRevision&&id(event?.kind),'STALE_NATIVE_SAVE');
  const game=open(),s=game.S();
  ok(game.persistValid(s)&&s!==draft&&same(s.persist,draft.persist),'INVALID_LEDGER_BASE');
  const changed=['spellcraft','discovery'];
  // Only a host-installed projector may authorize native effect changes.
  // It derives the expected result from the isolated original, not the draft.
  if(projectRevocation&&event.kind==='spellcraft-revoke'){
   const projected=projectRevocation(structuredClone(s),structuredClone(event));
   ok(projected&&typeof projected==='object'&&!Array.isArray(projected),'INVALID_NATIVE_PROJECTION');
   for(const k of Object.keys(projected)){
    ok(['combat','suspendedCombat'].includes(k)&&Object.hasOwn(s,k)&&Object.hasOwn(draft,k)&&same(projected[k],draft[k]),'UNVERIFIED_NATIVE_PROJECTION');
    changed.push(k);
   }
  }
  // Missing fields must not silently turn a requested deletion into a no-op.
  for(const k of changed)ok(!Object.hasOwn(s,k)||Object.hasOwn(draft,k),'NATIVE_FIELD_REMOVED');
  const rest=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!changed.includes(k)));
  ok(same(rest(s),rest(draft)),'UNRELATED_NATIVE_CHANGE');
  const transaction=game.tx('spellcraft-'+hash([runId,expectedRevision,event]),event,()=>{
   for(const k of changed)if(Object.hasOwn(draft,k))s[k]=structuredClone(draft[k]);
   return true;
  },{rev:expectedRevision});
  ok(transaction.status==='ok'&&transaction.revision===revision&&game.persistValid(s)&&
   s.persist.ledger.at(-1)?.rev===revision,'LEDGER_REJECTED');
  ok(changed.every(k=>same(s[k],draft[k])),'NATIVE_PROJECTION_MISMATCH');
  // The ledger itself is expected to change; unrelated gameplay state is not.
  const gameplay=x=>Object.fromEntries(Object.entries(rest(x)).filter(([k])=>k!=='persist'));
  ok(same(gameplay(s),gameplay(draft)),'UNRELATED_NATIVE_PROJECTION');
  return structuredClone(s);
 };
}

// The authorized progression record supplies the earned rank. Discovery never awards a rank.
function installer(earned){
 return (save,grant)=>{
  const a=save.spellcraft;
  ok(a&&int(a.revision)&&int(a.revision+1)&&earned?.verified===true&&grant?.kind==='experimental'&&
   grant.schemaVersion===1&&grant.catalogRevision===revision&&Array.isArray(grant.allowedModes)&&grant.allowedModes.length>0&&
   grant.allowedModes.every(m=>m==='combat'||m==='world'&&earned.nativeWorldQualified===true)&&new Set(grant.allowedModes).size===grant.allowedModes.length&&
   id(grant.discoveryId)&&id(grant.ownerId)&&id(grant.profileId)&&id(earned.lineageId)&&
   int(earned.rank,1,4)&&int(grant.discoveryRevision)&&
   ['ownerId','discoveryId','discoveryRevision','profileId','catalogRevision'].every(k=>grant[k]===earned[k])&&
   !Object.hasOwn(a.experimental??{},grant.discoveryId)&&!Object.hasOwn(a.masteryReserves??{},grant.discoveryId),
   'UNVERIFIED_ENTITLEMENT');
  const entry={...structuredClone(grant),rank:earned.rank,lineageId:earned.lineageId};
  if(earned.progress!=null){
   ok(id(earned.progress.scaleId)&&int(earned.progress.xp),'INVALID_RESEARCH_PROGRESS');
   entry.progress={scaleId:earned.progress.scaleId,xp:earned.progress.xp};
  }
  (a.experimental??={})[grant.discoveryId]=entry;
  a.revision++;return save;
 };
}
module.exports={castKnown,createSealer,installer};
