'use strict';
// Decision 52: synchronous commit to the existing native tx/ledger/save.
// Async host reads may stage work, but the live run, slot, revision and entire
// baseline must still match immediately before the single native mutation.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const {hash}=require('./catalog');
const copy=x=>structuredClone(x);
function createExistingSaveBoundary(game){
 ok(game&&['S','U','persistValid','tx','save'].every(k=>typeof game[k]==='function'),'LOCAL_NATIVE_PORTS');
 function usable(s,u){
  return game.persistValid(s)&&id(s.persist.run_id)&&int(s.persist.revision)&&!s.persistPending&&
   !s.combat&&!s.suspendedCombat&&u&&!u.busy&&!u.play&&!u.saveConflict;
 }
 function open(runId,revision){
  const live=game.S(),u=game.U();
  ok(usable(live,u)&&live.persist.run_id===runId&&(revision===undefined||live.persist.revision===revision),'LOCAL_NATIVE_CONTEXT');
  return {live,u,slot:u.slot,base:copy(live)};
 }
 function check(e){
  ok(game.S()===e.live&&game.U()===e.u&&e.u.slot===e.slot&&usable(e.live,e.u)&&same(e.live,e.base),'STALE_NATIVE_SAVE');
 }
 function commit(e,draft,fields,event){
  check(e);
  ok(Array.isArray(fields)&&fields.length>0&&new Set(fields).size===fields.length&&
   // Decision 59: only a Discovery rediscovery or its revocation may also
   // add/remove the one ready spell of the rediscovered core.
   fields.every(k=>['spellcraft','discovery','hero','inv'].includes(k)||k==='spells'&&['discovery-rediscover','discovery-revoke'].includes(event?.kind)||k==='flags'&&event?.kind==='nexus-kraft-development'||k==='log'&&event?.kind==='nexus-classic-development')&&id(event?.kind)&&(id(event.requestId)||(event.kind==='discovery-private'&&typeof event.requestId==='string'&&/^dm-turn:[a-f0-9]{64}$/.test(event.requestId))),'LOCAL_NATIVE_MUTATION');
  ok(game.persistValid(draft)&&same(draft.persist,e.base.persist)&&fields.every(k=>Object.hasOwn(draft,k)),'LOCAL_NATIVE_MUTATION');
  const rest=s=>Object.fromEntries(Object.entries(s).filter(([k])=>!fields.includes(k)));
  ok(same(rest(draft),rest(e.base)),'UNRELATED_NATIVE_CHANGE');
  if(event.kind==='nexus-classic-development'){
   ok(fields.includes('spellcraft')&&fields.includes('hero')&&fields.every(k=>['spellcraft','hero','log'].includes(k)),'NEXUS_CLASSIC_NATIVE_FIELDS');
   if(fields.includes('log'))ok(Array.isArray(e.base.log)&&Array.isArray(draft.log)&&draft.log.length===e.base.log.length+1&&same(draft.log.slice(0,e.base.log.length),e.base.log)&&draft.log.slice(e.base.log.length).every(x=>x.who==='sys'&&x.relic===1&&typeof x.text==='string'&&/^Korruption (25|50|75|100):/.test(x.text)),'NEXUS_CLASSIC_NATIVE_LOG');
  }
  const minutes=event.minutes??0;
  const kraft=event.kind==='nexus-kraft-development';
  if(kraft)ok(minutes===120&&fields.length===3&&['spellcraft','hero','flags'].every(k=>fields.includes(k))&&
   draft.flags.kraftL===1&&!e.base.flags.kraftL&&same({...draft.flags,kraftL:e.base.flags.kraftL},{...e.base.flags,kraftL:e.base.flags.kraftL}),'NEXUS_KRAFT_NATIVE_FLAGS');
  ok(int(minutes,0,1440)&&(!minutes||['workshop-launch','nexus-kraft-development'].includes(event.kind)&&typeof game.advanceWorkshopTime==='function'),'RESEARCH_TIME_RULE');
  const key='spellcraft-local-'+hash([e.base.persist.run_id,event.kind,event.requestId,event.actorId]);
  let expected=draft;
  const r=game.tx(key,event,()=>{
   for(const k of fields)e.live[k]=copy(draft[k]);
   if(minutes){
    const clock=s=>s.day*1440+(s.min??420),before=clock(e.live);
    ok(Number.isFinite(before),'RESEARCH_TIME_RULE');
    game.advanceWorkshopTime(minutes);
    ok(clock(e.live)===before+minutes&&same(e.live.persist,e.base.persist)&&same(e.live.spellcraft,draft.spellcraft)&&same(e.live.discovery,draft.discovery)&&!e.live.combat&&!e.live.suspendedCombat,'RESEARCH_TIME_RESULT');
    expected=copy(e.live);
   }
   if(!game.persistValid(e.live))throw Error('INVALID_NATIVE_SAVE');
   return true;
  },{rev:e.base.persist.revision});
  ok(r.status==='ok'&&r.revision===e.base.persist.revision+1&&game.S()===e.live&&
   game.persistValid(e.live)&&fields.every(k=>same(e.live[k],expected[k]))&&e.live.persist.ledger.at(-1)?.rev===r.revision,'NATIVE_LEDGER_REJECTED');
  game.save();
  return {revision:r.revision,persistence:'existing-save-scheduled'};
 }
 return Object.freeze({open,check,commit});
}
module.exports={createExistingSaveBoundary};
