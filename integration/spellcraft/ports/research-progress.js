'use strict';
// Decisions 19, 22, 23, 52. Discipline XP is NOT hero XP or spell mastery.
// One award per canonical task and run; exact hundredths avoid inventing a
// rounding rule. The trusted host must supply an approved base XP, never UI.
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const c=require('./catalog'),design=require('./research-index');
const multipliers=Object.freeze([120,110,105,100]);
const copy=structuredClone;
function relevant(w,o){return Object.values(w.attempts??{}).filter(t=>t.actorId===o.actorId&&t.runId===o.runId&&t.taskId===o.taskId);}
function taskHelpLevel(w,o){
 const rows=relevant(w,o);
 ok(rows.every(t=>int(t.helpLevel,0,3)),'RESEARCH_HELP_HISTORY');
 return rows.reduce((max,t)=>Math.max(max,t.helpLevel),0);
}
function readProgress(w,ownerId,runId){
 ok(id(ownerId)&&id(runId),'RESEARCH_XP_OWNER');
 const rows=w.research;
 const totals=Object.fromEntries(c.snapshot().disciplines.map(k=>[k,0]));
 if(rows===undefined)return {schemaVersion:1,ownerId,runId,awards:{},totalsHundredths:totals};
 ok(rows?.schemaVersion===1&&rows.ownerId===ownerId&&rows.runId===runId&&rows.awards&&
  Object.getPrototypeOf(rows.awards)===Object.prototype,'RESEARCH_XP_SAVE');
 for(const [key,r] of Object.entries(rows.awards)){
  ok(id(key)&&r?.taskId===key&&Object.hasOwn(totals,r.disciplineId)&&id(r.requestId)&&id(r.completionId)&&
   int(r.baseXP)&&int(r.helpLevel,0,3)&&int(r.xpHundredths)&&r.xpHundredths===r.baseXP*multipliers[r.helpLevel]&&
   int(totals[r.disciplineId]+r.xpHundredths),'RESEARCH_XP_SAVE');
  totals[r.disciplineId]+=r.xpHundredths;
 }
 return {...copy(rows),totalsHundredths:totals};
}
function awardResearchXP(w,record,rule){
 ok(record?.confirmed===true&&record.success===true&&id(record.actorId)&&id(record.runId)&&id(record.taskId)&&
  id(record.requestId)&&id(record.completionId)&&int(record.helpLevel,0,3)&&int(record.expectedSaveRevision)&&
  rule?.verified===true&&rule.kind==='complete-success'&&['actorId','runId','requestId','taskId','expectedSaveRevision'].every(k=>rule[k]===record[k])&&
  int(rule.researchXP),'RESEARCH_XP_RULE');
 const task=design.designSnapshot().tasks.find(t=>t.id===record.taskId);
 ok(task&&task.disciplineId===rule.disciplineId,'RESEARCH_XP_DISCIPLINE');
 const p=readProgress(w,record.actorId,record.runId);
 if(Object.hasOwn(p.awards,record.taskId))return {awarded:false,reason:'already-awarded',taskId:record.taskId,xpHundredths:0};
 // Existing completed attempts without this optional field are not a license
 // to backfill or double reward. A separate reviewed migration would be needed.
 if(relevant(w,record).some(t=>t.status==='completed'))return {awarded:false,reason:'legacy-completed',taskId:record.taskId,xpHundredths:0};
 const helpLevel=Math.max(record.helpLevel,taskHelpLevel(w,record)),xpHundredths=rule.researchXP*multipliers[helpLevel];
 ok(int(xpHundredths)&&int(p.totalsHundredths[task.disciplineId]+xpHundredths),'RESEARCH_XP_RANGE');
 const award={taskId:task.id,disciplineId:task.disciplineId,baseXP:rule.researchXP,helpLevel,xpHundredths,
  requestId:record.requestId,completionId:record.completionId};
 const {totalsHundredths,...persisted}=p;
 persisted.awards[task.id]=award;w.research=persisted;
 return {awarded:true,...copy(award)};
}
module.exports={taskHelpLevel,readProgress,awardResearchXP};
