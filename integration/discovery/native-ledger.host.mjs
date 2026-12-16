// Run in a full combined checkout, with the actual game host tx implementation.
import test from 'node:test';
import A from 'node:assert/strict';
import h from '../../tests/helpers/host.cjs';
import {createNativeLedgerSealer} from './native-ledger.mjs';
import shared from '../spellcraft/ports/game.js';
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
 return createNativeLedgerSealer({createSharedSealer:shared.createSealer,openScope:()=>{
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
 A.match(out.persist.ledger.at(-1).id,/^spellcraft-/);A.equal(out.persist.ledger.at(-1).r,true);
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
 A.throws(()=>seal({...next,hero:{...next.hero,xp:999}},o),/UNRELATED_NATIVE_CHANGE/);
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
 A.equal(second.persist.ledger.at(-1).r,true);A.notEqual(first.persist.ledger.at(-1).id,second.persist.ledger.at(-1).id);
 A.equal(second.persist.revision,base.persist.revision+2);
});

test('native D05 migration and reserve release share one real ledger transaction per commit',async()=>{
 const {default:fixtures}=await import('../spellcraft/ports/fixtures.cjs');
 const {default:catalog}=await import('../spellcraft/ports/catalog.js');
 const {default:native}=await import('../spellcraft/ports/native.js');
 const discovery=Object.assign({},...await Promise.all(['inventorum','mastery','integration','revocation','spellcraft-bridge','workflow','save-adapter'].map(x=>import('./'+x+'.mjs'))));
 const {effect,hostContext}=fixtures,x=hostContext(),base=baseSave('novize');
 const runId=base.persist.run_id;
 x.revision=base.persist.revision;
 x.save={...base,combat:null,spellcraft:x.save.spellcraft};
 Object.assign(x.save.spellcraft.experimental.trial,{rank:4,lineageId:'line1',progress:{scaleId:'original',xp:37}});
 function map(cap){
  const target=catalog.spellSnapshot().entries.find(p=>p.id===effect);
  const digest=catalog.hash({...target,maxRank:cap}),catalogRevision=cap===4?catalog.revision:'previous';
  Object.assign(x.deployment,{digest,maxRank:cap,catalogRevision,runtimeRevision:catalog.revision});
  Object.assign(x.approval,{officialDigest:digest,catalogRevision,compatible:true,masteryMappingDecisionId:'map'+cap});
  x.mapping={...x.approval,decisionId:'map'+cap,lineageId:'line1',kind:'same-scale',compatibleRank:cap};
 }
 map(3);
 const approved=discovery.recordApproval({stage:'submitted',id:'trial',ownerId:'hero',revision:3},
  {expectedRevision:3,developerDecision:{...x.approval,action:'approve',decisionId:'review',experimentalRevision:3},official:x.deployment});
 Object.assign(approved,{schemaVersion:1,catalogRevision:'previous',draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:'water',schoolKind:'magic'}});
 x.save.discovery={schemaVersion:1,ownerId:'hero',runId,records:[approved],receipts:[],proposals:[]};
 const before=structuredClone(x.save),firstRevision=x.revision;
 let commits=0,fail=true;
 const services={discovery,authenticate:async s=>s,load:async()=>({verified:true,ownerId:'hero',runId,
  revision:x.revision,epoch:x.epoch,save:structuredClone(x.save)}),
  resolveEvidence:async()=>({mapping:x.mapping,approval:x.approval,deployment:x.deployment}),
  sealNativeSave:(save,row)=>sealer(x.save)(save,row),
  compareAndSwap:async row=>{
   if(fail||row.expectedRevision!==x.revision||row.epoch!==x.epoch||row.runId!==runId)return false;
   commits++;x.save=JSON.parse(JSON.stringify(row.save));x.revision=row.revision;return true;
  }};
 const req={kind:'migrate',requestId:'import',discoveryId:'trial',expectedRevision:firstRevision,expectedRunId:runId};
 const api=native.createNativeProgression(services);
 await A.rejects(api.transact('hero',req),/CAS_CONFLICT/);A.deepEqual(x.save,before);
 fail=false;
 const imported=await api.transact('hero',req);
 A.equal(x.save.discovery.records[0].stage,'integrated');
 A.equal(x.save.spellcraft.masteryReserves.trial.remainingRanks,1);
 A.deepEqual(x.save.spellcraft.masteryReserves.trial.sourceProgress,{scaleId:'original',xp:37});
 A.equal(x.save.persist.ledger.at(-1).r,true);
 A.equal(x.save.persist.revision,firstRevision+1);
 const replay=await native.createNativeProgression(services).transact('hero',req);
 A.equal(replay.replayed,true);A.deepEqual(replay.receipt,imported.receipt);A.equal(commits,1);
 map(4);x.epoch++;
 const release={kind:'release',requestId:'extend',discoveryId:'trial',expectedRevision:x.revision,expectedReserveRevision:0,expectedRunId:runId};
 const restored=await native.createNativeProgression(services).transact('hero',release);
 A.equal(restored.receipt.rank,4);A.equal(x.save.spellcraft.masteryReserves.trial.remainingRanks,0);
 A.equal(x.save.persist.ledger.at(-1).r,true);
 A.equal(x.save.persist.revision,firstRevision+2);A.equal(commits,2);
 A.equal(x.save.discovery.receipts.length,1);A.deepEqual(x.save.hero,before.hero);
});
