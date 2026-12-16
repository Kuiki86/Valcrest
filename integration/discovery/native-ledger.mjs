// Server-side Discovery validation wrapper around Spellcraft 1.7.23 game.createSealer.
// Never invoke against live browser S. Outer native CAS remains sole persistence.
import {isDeepStrictEqual as same} from 'node:util';
const copy=x=>structuredClone(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER;
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const check=(condition,code)=>{if(!condition)throw Error(code);};
const allowed=new Set(['discovery','discovery-outbox','discovery-outbox-resolution','mastery-release']);
function eventValid(event){
 if(!event||!allowed.has(event.kind))return false;
 if(event.kind.startsWith('discovery-outbox'))return id(event.key)&&rev(event.outboxRevision)&&['queued','sending','reconcile','sent','failed','cancelled'].includes(event.status);
 return id(event.requestId)&&id(event.discoveryId);
}
export function createNativeLedgerSealer({openScope,createSharedSealer}){
 check(typeof openScope==='function'&&typeof createSharedSealer==='function','NATIVE_SCOPE_REQUIRED');
 return function sealNativeSave(staged,{expectedRevision,revision,runId,event}){
  check(id(runId)&&rev(expectedRevision)&&rev(revision)&&revision===expectedRevision+1&&eventValid(event)&&
   staged?.persist?.run_id===runId&&staged.persist.revision===expectedRevision,'NATIVE_LEDGER_CONTEXT');
  const next=copy(staged),binding=copy(event),scope=openScope({runId,expectedRevision});
  check(scope&&['read','tx','valid'].every(k=>typeof scope[k]==='function'),'NATIVE_SCOPE_REQUIRED');
  const base=copy(scope.read());
  check(scope.valid(base)===true&&scope.valid(next)===true&&base.persist.run_id===runId&&
   base.persist.revision===expectedRevision&&same(base.persist,next.persist)&&!base.persistPending&&!next.persistPending,'NATIVE_LEDGER_BASE');
  check(!same(base,next),'NATIVE_TRANSACTION_NOT_COMMITTED');
  const rest=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!['discovery','spellcraft'].includes(k)));
  check(same(rest(base),rest(next)),'UNRELATED_NATIVE_CHANGE');
  // One shared implementation owns tx, ledger key and revision. No second tx path.
  const seal=createSharedSealer(()=>({S:scope.read,persistValid:scope.valid,tx:scope.tx}));
  const sealed=seal(next,{expectedRevision,revision,runId,event:binding}),row=sealed?.persist?.ledger?.at(-1);
  check(scope.valid(sealed)===true&&sealed.persist.run_id===runId&&sealed.persist.revision===revision&&
   typeof row?.id==='string'&&row.rev===revision&&typeof row.d==='string'&&row.d.length>0&&row.r===true,'NATIVE_LEDGER_RESULT');
  check(same({...sealed,persist:next.persist},next),'NATIVE_STAGED_SAVE_CHANGED');
  return sealed;
 };
}
