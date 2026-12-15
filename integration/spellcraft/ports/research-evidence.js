'use strict';
// One research evidence implementation for Node and the local browser host.
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const catalog=require('./catalog'),{revision,freeze}=catalog;
const trials=require('../Valcrest_Research_1.5/electrica/trials');
const cEffect=k=>catalog.spellSnapshot().entries.some(e=>e.id===k);
function researchEvidence(record,b){
 ok(record?.confirmed===true&&record.success===true&&id(record.completionId)&&id(record.learningGoal)&&id(b.actorId)&&
  id(b.discoveryId)&&int(b.discoveryRevision)&&b.catalogRevision===revision&&
  cEffect(record.effectId)&&
  int(record.seed,0,4294967295)&&int(record.helpLevel,0,3)&&int(record.revision)&&record.revision===b.researchRevision&&
  record.catalogRevision===revision&&record.actorId===b.actorId&&record.effectId===b.effectId&&
  record.discoveryId===b.discoveryId&&record.discoveryRevision===b.discoveryRevision&&record.learningGoal===b.learningGoal,
  'RESEARCH_BINDING');
 const {trial,stage,answer}=record;
 if(trial){
  ok(int(stage,0,2)&&int(answer,1,100),'INVALID_TRIAL');
  const valid=trial==='weigh'?trials.weigh(stage,answer).win:trial==='mirror'?trials.mirror(stage,answer).win:
   trial==='nodeRead'&&trials.nodeRead(stage).other===answer;
  ok(valid,'FAILED_TRIAL');
 }
 const {completionId,actorId,learningGoal,effectId,seed,helpLevel,discoveryId,discoveryRevision}=record;
 return freeze({completionId,actorId,learningGoal,effectId,seed,helpLevel,discoveryId,discoveryRevision,
  catalogRevision:revision,researchRevision:record.revision,success:true});
}
module.exports={researchEvidence};
