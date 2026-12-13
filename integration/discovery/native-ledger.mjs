// Server-side integration only. Never invoke against a live browser-global S.
// openScope must synchronously open an isolated copy of the authoritative BASE
// save for this run/revision and expose the existing host tx/persistValid.
// The outer native CAS remains the only persistent write.
import {isDeepStrictEqual as same} from 'node:util';
const copy=x=>structuredClone(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER;
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const check=(condition,code)=>{if(!condition)throw Error(code);};
const allowed=new Set(['discovery','discovery-outbox','discovery-outbox-resolution','mastery-release','spellcraft-cast','spellcraft-revoke']);
function eventValid(event){
 if(!event||!allowed.has(event.kind))return false;
 if(event.kind.startsWith('discovery-outbox'))return id(event.key)&&rev(event.outboxRevision)&&['queued','sending','reconcile','sent','failed','cancelled'].includes(event.status);
 return id(event.requestId)&&id(event.discoveryId);
}
export function createNativeLedgerSealer({openScope}){
 check(typeof openScope==='function','NATIVE_SCOPE_REQUIRED');
 return function sealNativeSave(staged,{expectedRevision,revision,runId,event}){
  check(id(runId)&&rev(expectedRevision)&&rev(revision)&&revision===expectedRevision+1&&eventValid(event)&&
   staged?.persist?.run_id===runId&&staged.persist.revision===expectedRevision,'NATIVE_LEDGER_CONTEXT');
  const next=copy(staged),binding=copy(event);
  const scope=openScope({runId,expectedRevision});
  check(scope&&['read','replace','tx','valid'].every(k=>typeof scope[k]==='function'),'NATIVE_SCOPE_REQUIRED');
  const base=copy(scope.read());
  check(scope.valid(base)===true&&scope.valid(next)===true&&base.persist.run_id===runId&&
   base.persist.revision===expectedRevision&&same(base.persist,next.persist)&&!base.persistPending&&!next.persistPending,'NATIVE_LEDGER_BASE');
  // One ledger operation per outer save revision. Replays are resolved by the
  // existing private Discovery/Spellcraft receipts, not by manufacturing a tx.
  const key='discovery-native:'+expectedRevision;
  const result=scope.tx(key,{kind:binding.kind,event:binding,runId,expectedRevision},()=>{
   scope.replace(copy(next));
   return {kind:binding.kind};
  },{rev:expectedRevision});
  check(result?.status==='ok'&&result.revision===revision,'NATIVE_TRANSACTION_NOT_COMMITTED');
  const sealed=copy(scope.read()),ledger=sealed?.persist?.ledger,row=ledger?.at(-1);
  check(scope.valid(sealed)===true&&sealed.persist.run_id===runId&&sealed.persist.revision===revision&&
   row?.id===key&&row.rev===revision&&typeof row.d==='string'&&row.d.length>0&&same(row.r,{kind:binding.kind}),
   'NATIVE_LEDGER_RESULT');
  // Validate that tx changed only the existing native persistence metadata
  // and did not lose any staged world, combat, research or Spellcraft state.
  check(same({...sealed,persist:next.persist},next),'NATIVE_STAGED_SAVE_CHANGED');
  return sealed;
 };
}
