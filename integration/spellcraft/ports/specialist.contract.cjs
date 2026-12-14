'use strict';
// Regression observer. Only loaded inside verify.sh's disposable copy. Re-use
// original synthetic cases rather than copying combat saves into the repository.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const catalog=require('./catalog'),{preview}=require('./specialist');
const entries=catalog.spellSnapshot().entries.filter(e=>e.specialist);
const index=new Map(entries.map(e=>[e.id,e]));
const output=process.env.SPECIALIST_TRACE;
const rejected=new Set();
if(require.main===module){
 const evidence=fs.readFileSync(output,'utf8').trim().split('\n').map(line=>JSON.parse(line));
 assert.equal(entries.length,85);
 assert.deepEqual([...new Set(evidence.map(x=>x.key))].sort(),[...index.keys()].sort());
 for(const e of entries)assert.deepEqual([...new Set(evidence.filter(x=>x.key===e.id).map(x=>x.rank))].sort(),
  [...require('../valcrest_spellcraft_work/EXECUTION_AUDIT_1.7.15.json').entries.find(x=>x.id===e.id).observedRanks].sort(),e.id);
 console.log('PASS 85 specialist routes,',evidence.length,'successful calls compared');
}else{
 for(const [mod,method] of [['cast_engine','cast'],['magnetism_engine','cast'],['reaction_engine','prepare'],['treatment_engine','begin']]){
  const engine=require(path.resolve(mod+'.js')),original=engine[method];
  engine[method]=function(state,q,...rest){
   const result=original.call(this,state,q,...rest);
   const key=q?.variant??q?.spellId,e=index.get(key);
   if(!e||!result.ok||result.replayed)return result;
   const {id:requestId,actorId,rank,spellId,variant,expectedRevision:revision,...inputs}=q;
   assert.equal(e.specialist.trigger,method,key);
   assert.equal(e.specialist.parent,spellId,key);
   const binding={actorId,rank,catalogRevision:catalog.revision,effectId:key,profile:e.draft.profile};
   const action={actorId,rank,effectId:key,revision,requestId,authorized:true,inputs};
   const before=catalog.hash(state);
   const run=()=>preview(state,binding,action,rest[0]);
   const report=run();
   if(!rejected.has(key)){
    const reject=(b,a,code)=>{
     assert.throws(()=>preview(state,b,a,rest[0]),new RegExp(code),key);
     assert.equal(catalog.hash(state),before,key);
    };
    reject({...binding,catalogRevision:'stale'},action,'STALE_SPECIALIST');
    reject({...binding,profile:{}},action,'STALE_SPECIALIST');
    reject(binding,{...action,authorized:false},'INVALID_SPECIALIST_CONTEXT');
    reject(binding,{...action,revision:revision+1},'INVALID_SPECIALIST_CONTEXT');
    reject(binding,{...action,actorId:'foreign'},'INVALID_SPECIALIST_CONTEXT');
    reject(binding,{...action,rank:rank+1},'INVALID_SPECIALIST_CONTEXT');
    reject(binding,{...action,inputs:{...inputs,unregisteredField:true}},'INVALID_SPECIALIST_FIELDS');
    assert.deepEqual(Object.keys(report).sort(),['effectId','catalogRevision','rank','mode','trigger','manaSpent','manaReserved','revision','stateDigest','eventDigest','receiptDigest'].sort());
    rejected.add(key);
   }
   const restored=JSON.parse(JSON.stringify(result.state));
   if(e.specialist.mode==='world')require('../valcrest_spellcraft_work/treatment_engine').validateWorld(restored);
   else require('../valcrest_spellcraft_work/cast_engine').validateState(restored);
   const replay=original.call(this,restored,q,...rest);
   assert.ok(replay.ok&&replay.replayed,key+' '+replay.code);
   assert.deepEqual(replay.state,restored);
   assert.deepEqual(replay.events,[]);
   assert.equal(report.stateDigest,catalog.hash(result.state),key);
   assert.equal(report.eventDigest,catalog.hash(result.events),key);
   assert.equal(report.receiptDigest,catalog.hash(result.receipt),key);
   assert.equal(report.revision,result.state.revision,key);
   assert.equal(report.manaSpent+report.manaReserved,state.actors[actorId].mana-result.state.actors[actorId].mana,key);
   assert.equal(catalog.hash(state),before,key);
   fs.appendFileSync(output,JSON.stringify({key,rank})+'\n');
   return result;
  };
 }
}
