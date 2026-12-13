// Run in a full combined checkout, with the actual game host tx implementation.
import test from 'node:test';
import A from 'node:assert/strict';
import h from '../../tests/helpers/host.cjs';
import {createNativeLedgerSealer} from './native-ledger.mjs';
function game(){
 return h.load(['newGame','startCombat','ST','persistInit','persistValid','tx','replaceSave:(s)=>{S=s}'],{seed:23});
}
function baseSave(origin='gosse',combat=false){
 const api=game();
 api.newGame({name:'Test',gender:'m',origin,st:Object.fromEntries(api.ST.map(k=>[k,14])),skills:[],mature:false,look:1});
 api.persistInit();
 if(combat)api.startCombat([{name:'Wache',tier:'normal',level:1}]);
 return structuredClone(api.S());
}
function sealer(base){
 return createNativeLedgerSealer({openScope:()=>{
  const api=game();api.replaceSave(structuredClone(base));
  return {read:api.S,replace:api.replaceSave,tx:api.tx,valid:api.persistValid};
 }});
}
const options=(base,event={kind:'discovery',requestId:'req1',discoveryId:'trial'})=>({runId:base.persist.run_id,expectedRevision:base.persist.revision,revision:base.persist.revision+1,event});
const staged=base=>({...structuredClone(base),discovery:{schemaVersion:1,ownerId:'hero',runId:base.persist.run_id,records:[],receipts:[],proposals:[]}});
for(const origin of ['gosse','novize','knappe'])for(const combat of [false,true])test('native tx on '+origin+' '+(combat?'combat':'world')+' save, without mutating original',()=>{
 const base=baseSave(origin,combat),before=structuredClone(base),next=staged(base),input=structuredClone(next);
 const out=sealer(base)(next,options(base));
 A.equal(out.persist.revision,base.persist.revision+1);
 A.equal(out.persist.ledger.at(-1).id,'discovery-native:'+base.persist.revision);
 A.deepEqual(out.discovery,next.discovery);
 A.deepEqual({...out,persist:next.persist},next);
 A.deepEqual(base,before);A.deepEqual(next,input);
 A.deepEqual(JSON.parse(JSON.stringify(out)),out);
});
test('native tx denies stale, wrong run, changed ledger, unsupported event and no-op',()=>{
 const base=baseSave(),next=staged(base),seal=sealer(base),o=options(base);
 A.throws(()=>seal(next,{...o,runId:'other'}),/NATIVE_LEDGER_CONTEXT/);
 A.throws(()=>seal(next,{...o,revision:o.revision+1}),/NATIVE_LEDGER_CONTEXT/);
 A.throws(()=>seal({...next,persist:{...next.persist,ledger:[{id:'forged'}]}},o),/NATIVE_LEDGER_BASE/);
 A.throws(()=>seal(next,{...o,event:{kind:'grant-xp'}}),/NATIVE_LEDGER_CONTEXT/);
 A.throws(()=>seal(base,o),/NATIVE_TRANSACTION_NOT_COMMITTED/);
 const latest=seal(next,o);
 A.throws(()=>sealer(latest)(next,o),/NATIVE_LEDGER_BASE/);
});
test('existing native tx ledger cap and old receipt preserved without a second ledger',()=>{
 const base=baseSave(),api=game();api.replaceSave(base);
 for(let i=0;i<200;i++){
  const result=api.tx('prior:'+i,{i},()=>{api.S().flags.ledgerFixture=i;return i;});
  A.equal(result.status,'ok');
 }
 const populated=structuredClone(api.S()),next=staged(populated),out=sealer(populated)(next,options(populated));
 A.equal(out.persist.ledger.length,200);
 A.deepEqual(out.persist.ledger.slice(0,-1),populated.persist.ledger.slice(1));
 A.equal(out.persist.ledger.at(-1).rev,out.persist.revision);
});
test('outbox and mastery events use the same native ledger',()=>{
 const base=baseSave();
 const first=sealer(base)(staged(base),options(base,{kind:'discovery-outbox',key:'proposal1',status:'sending',outboxRevision:1}));
 const next={...structuredClone(first),spellcraft:{masteryReserves:{trial:{rank:4}}}};
 const second=sealer(first)(next,options(first,{kind:'mastery-release',requestId:'release1',discoveryId:'trial'}));
 A.deepEqual(second.spellcraft,next.spellcraft);
 A.equal(second.persist.ledger.at(-1).r.kind,'mastery-release');
 A.equal(second.persist.revision,base.persist.revision+2);
});
