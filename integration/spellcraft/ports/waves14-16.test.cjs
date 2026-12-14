'use strict';
const A=require('node:assert/strict'),test=require('node:test'),c=require('./catalog'),native=require('./native-standard'),research=require('./research-index'),{createSubmission}=require('./workshop');
const rows=c.spellSnapshot().entries;
test('all 207 catalog entries classified; 35 native previews never grant Discovery execution',()=>{
 const natives=rows.filter(e=>e.nativeProfile);A.equal(natives.length,35);A.equal(rows.filter(e=>e.draft||e.nativeProfile).length,207);A.equal(rows.filter(e=>e.draft).length,172);
 for(const row of natives){
  const p=row.nativeProfile;A.equal(p.previewOnly,true);A.equal(p.personalRankMapping,null);A.equal(p.nativeMaxRank,20);A.equal(row.live,false);A.equal(row.draft,null);A.ok(p.forms.length);
  for(const form of p.forms)A.equal(native.modifiers(row.id,{form,runeSlots:0}).valid,true);
  A.equal(native.modifiers(row.id,{form:'unknown',runeSlots:0}).valid,false);
  A.equal(native.modifiers(row.id,{form:p.forms[0],runeSlots:0}).executionReady,false);
  A.throws(()=>require('./runtime').run({}, {effectId:row.id,profile:{}},{},()=>1),/UNSUPPORTED_OPERATION/);
  A.throws(()=>require('./scenarios').requirements(row.id),/UNKNOWN_SCENARIO_REQUIREMENTS/);
 }
});
// Fake port here tests calls, gates and failure isolation only. Real native
// spell behavior is separately tested by native-spells.contract.cjs on the host.
function nativeFixture(row,mana=5){
 const hero={mana,hp:20,cores:[row.id]},combat={round:1,target:'enemy',en:[{id:'enemy',hp:30}]},s={hero,combat,spells:[{id:'spell1',core:row.id}],persist:{run_id:'run1',revision:7}},calls=[];
 const game={S:()=>s,C:()=>combat,H:()=>hero,persistValid:()=>true,CORES:{[row.id]:{k:row.native.kind,el:row.native.element,m:row.costs.baseMana,dc:row.native.dice,cond:row.native.condition}},spellStats:()=>{calls.push('quote');return {mana:5,hpCost:0};},payCost:()=>{calls.push('pay');if(hero.mana<5)return false;hero.mana-=5;return true;},cast:()=>calls.push('cast')};
 return {s,calls,game,binding:{effectId:row.id,spellId:'spell1',runId:'run1',saveRevision:7,round:1,targetId:'enemy',catalogRevision:c.revision,verified:true,turnAllowed:true}};
}
for(const row of rows.filter(e=>e.nativeProfile))test(`${row.id}: native adapter delegates quote/payment/cast once`,()=>{
 const x=nativeFixture(row),y=native.preview(()=>x.game,x.binding);A.equal(y.status,'preview');A.equal(y.manaSpent,5);A.deepEqual(x.calls,['quote','pay','cast']);A.deepEqual(Object.keys(y).sort(),['effectId','status','catalogRevision','quotedMana','quotedHp','manaSpent','hpSpent','stateDigest'].sort());
 const denied=nativeFixture(row,4),before=structuredClone(denied.s);A.equal(native.preview(()=>denied.game,denied.binding).status,'insufficient-resources');A.deepEqual(denied.calls,['quote','pay']);A.deepEqual(denied.s,before);
 for(const fields of [{verified:false},{turnAllowed:false},{catalogRevision:'stale'},{saveRevision:8},{spellId:'other'},{round:2}]){const v=nativeFixture(row);A.throws(()=>native.preview(()=>v.game,{...v.binding,...fields}));A.deepEqual(v.calls,[]);}
});
test('135 school reviews, 8 disciplines, 123 existing research tasks; all proposals remain non-authorizing',()=>{
 const r=research.reviewSnapshot();A.equal(r.entries.length,207);A.equal(r.entries.filter(e=>e.reviewStatus==='proposed').length,135);A.equal(r.disciplines.length,8);A.equal(r.tasks.length,123);A.equal(r.directorId,null);A.equal(r.verified,false);A.equal(r.complete,false);A.deepEqual(research.reviewSnapshot(),r);
 A.equal(r.entries.find(e=>e.effectId==='V-027').primarySchoolId,'nekro');A.equal(r.entries.find(e=>e.effectId==='V-027').schoolId,null);
 A.ok(r.entries.every(e=>e.mentorAssignmentVerified===false));A.ok(r.disciplines.every(e=>!e.assignmentVerified));A.ok(r.tasks.every(e=>!e.accessVerified&&e.status==='catalogued'&&!e.learningGoals.length&&!e.effectIds.length));A.equal(r.tasks.filter(e=>e.trialHint).length,3);A.throws(()=>r.tasks.pop());
});
function submission(trial,stage,overrides={}){
 const attempt={actorId:'hero',runId:'run1',epoch:2,discoveryId:'trial',discoveryRevision:3,catalogRevision:c.revision,researchCatalogRevision:'research1',researchRevision:8,learningGoal:'principle',effectId:'funke',trial,stage,seed:42};
 const current={verified:true,accessVerified:true,status:'active',attemptId:'a1',attempt,runId:'run1',epoch:2,discoveryRevision:3,researchCatalogRevision:'research1',saveRevision:7,completionId:'c1',helpLevel:0,...overrides},commits=[];
 const api=createSubmission({authenticate:async s=>({actorId:s}),loadAttempt:async()=>current,commitSubmission:async command=>{commits.push(command);return {...command,committed:true,revision:8,retryAllowed:!command.success};}});
 return {api,current,commits};
}
for(const [trial,answers] of [['weigh',[4,3,2]],['mirror',[3,5,2]],['nodeRead',[3,2,6]]])for(const [stage,answer] of answers.entries())test(`${trial} stage ${stage}: server verifies with existing solver, commits one result`,async()=>{
 const q={attemptId:'a1',requestId:'q1',answer},x=submission(trial,stage);
 A.deepEqual(await x.api('hero',q),{attemptId:'a1',status:'completed',retryAllowed:false});A.equal(x.commits.length,1);A.equal(x.commits[0].record.completionId,'c1');A.equal(x.commits[0].expectedRevision,7);
 const y=submission(trial,stage);A.deepEqual(await y.api('hero',{...q,answer:answer===1?2:1}),{attemptId:'a1',status:'incorrect',retryAllowed:true});A.equal(y.commits[0].record,null);
 const z=submission(trial,stage);await A.rejects(z.api('other',q),/WORKSHOP_ATTEMPT_STALE/);await A.rejects(z.api('hero',{...q,seed:123}),/WORKSHOP_ANSWER/);A.equal(z.commits.length,0);
 for(const fields of [{accessVerified:false},{epoch:3},{status:'completed'},{discoveryRevision:4},{researchCatalogRevision:'stale'}]){const n=submission(trial,stage,fields);await A.rejects(n.api('hero',q),/WORKSHOP_ATTEMPT_STALE/);A.equal(n.commits.length,0);}
});
test('unconfirmed CAS cannot show completed',async()=>{
 const x=submission('weigh',0),api=createSubmission({authenticate:async()=>({actorId:'hero'}),loadAttempt:async()=>x.current,commitSubmission:async()=>({committed:false})});await A.rejects(api('hero',{attemptId:'a1',requestId:'q1',answer:4}),/WORKSHOP_SUBMISSION_CONFLICT/);
});
