'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {taskHelpLevel,readProgress,awardResearchXP}=require('./research-progress');
const base={confirmed:true,success:true,actorId:'hero',runId:'run1',taskId:'MEC-001',requestId:'q1',completionId:'c1',expectedSaveRevision:3,helpLevel:0};
const rule=(o,patch={})=>({...o,verified:true,kind:'complete-success',researchXP:7,disciplineId:'Mechanica',...patch});
const fresh=()=>({attempts:{},receipts:{}});
for(const [help,multiplier] of [120,110,105,100].entries())test('decision 22 exact discipline XP help '+help,()=>{
 const w=fresh(),o={...base,helpLevel:help},r=awardResearchXP(w,o,rule(o));
 A.equal(r.xpHundredths,7*multiplier);A.equal(r.helpLevel,help);
 A.equal(readProgress(w,'hero','run1').totalsHundredths.Mechanica,7*multiplier);
 A.equal(readProgress(w,'hero','run1').totalsHundredths.Optica,0);
});
test('highest help retained through failed and aborted attempts; no second XP across revised assignment or discovery',()=>{
 const w=fresh();w.attempts.previous={...base,helpLevel:2,status:'aborted'};
 A.equal(taskHelpLevel(w,base),2);
 A.equal(awardResearchXP(w,base,rule(base)).xpHundredths,735);
 const before=structuredClone(w),again={...base,requestId:'q2',completionId:'c2',discoveryId:'other',researchRevision:8};
 A.equal(awardResearchXP(w,again,rule(again)).awarded,false);A.deepEqual(w,before);
});
test('historical completion is not an implicit backfill or new XP grant',()=>{
 const w=fresh();w.attempts.old={...base,helpLevel:1,status:'completed'};
 A.equal(awardResearchXP(w,base,rule(base)).reason,'legacy-completed');A.equal(w.research,undefined);
});
test('wrong authority, phase, task, discipline, owner or invalid XP fails before mutation',()=>{
 const w=fresh(),before=structuredClone(w);
 for(const patch of [{verified:false},{actorId:'foe'},{kind:'abort'},{taskId:'OPT-001'},{disciplineId:'Optica'},{researchXP:-1},{researchXP:1.5},{researchXP:Number.MAX_SAFE_INTEGER}]){
  A.throws(()=>awardResearchXP(w,base,rule(base,patch)));A.deepEqual(w,before);
 }
 A.throws(()=>awardResearchXP(w,{...base,success:false},rule(base)),/RESEARCH_XP_RULE/);
 awardResearchXP(w,base,rule(base));A.throws(()=>readProgress(w,'foe','run1'),/RESEARCH_XP_SAVE/);
});
