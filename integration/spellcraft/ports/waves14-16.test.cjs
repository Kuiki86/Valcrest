'use strict';
const A=require('node:assert/strict'),test=require('node:test'),c=require('./catalog'),native=require('./native-standard'),research=require('./research-index'),{createSubmission}=require('./workshop');
const rows=c.spellSnapshot().entries;
test('all 207 catalog entries typed; 35 native cores typed from game data, still never a personal grant',()=>{
 const natives=rows.filter(e=>e.nativeProfile);A.equal(natives.length,35);A.equal(rows.filter(e=>e.draft).length,207);
 for(const row of natives){
  const p=row.nativeProfile;A.equal(p.previewOnly,true);A.equal(p.personalRankMapping,'native-mastery-min-1');A.equal(p.nativeMaxRank,20);A.equal(row.live,false);
  // Decision 58: typed profile derived only from the native game data.
  const op=row.draft.profile.operations[0];A.equal(op.capabilityId,'native_standard');A.equal(op.operationId,row.native.kind);A.equal(op.elementId??null,row.native.element??null);
  A.equal(row.draft.profile.operations.length,row.native.condition?2:1);A.deepEqual(row.draft.profile.contexts,['combat']);A.equal(row.draft.profile.trigger,'cast');
  A.equal(c.operation(row.id).family,'native-standard');A.ok(p.forms.length);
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

test('W16: lost response recovers the exact stored receipt after reload, without a second commit',async()=>{
 const x=submission('weigh',0),current=structuredClone(x.current);
 let stored=structuredClone(current),commits=0,loads=0,loseResponse=true;
 const ports={authenticate:async s=>({actorId:s}),loadAttempt:async(actor,q)=>{loads++;return structuredClone(stored);},
  commitSubmission:async command=>{
   if(command.expectedRevision!==stored.saveRevision||stored.status!=='active')return {committed:false};
   commits++;
   const r={...command,verified:true,committed:true,revision:stored.saveRevision+1,retryAllowed:!command.success};
   stored={...stored,saveRevision:r.revision,status:command.success?'completed':'active',priorReceipt:r};
   if(loseResponse){loseResponse=false;throw Error('response lost');}
   return structuredClone(r);
  }};
 const q={attemptId:'a1',requestId:'q1',answer:4};
 await A.rejects(createSubmission(ports)('hero',q),/response lost/);
 A.equal(commits,1);A.equal(stored.status,'completed');
 const expected={attemptId:'a1',status:'completed',retryAllowed:false};
 A.deepEqual(await createSubmission(ports)('hero',q),expected);
 A.equal(commits,1);A.equal(loads,2);
 for(const [actor,request] of [['other',q],['hero',{...q,answer:3}],['hero',{...q,attemptId:'other'}],['hero',{...q,requestId:'other'}]])
  await A.rejects(createSubmission(ports)(actor,request),/WORKSHOP_REQUEST_REUSED/);
 for(const mutate of [s=>s.epoch++,s=>s.runId='other',s=>s.discoveryRevision++,s=>s.researchCatalogRevision='other',s=>s.attempt.catalogRevision='stale',s=>s.priorReceipt.verified=false,s=>s.priorReceipt.committed=false,s=>s.priorReceipt.revision++,s=>s.priorReceipt.catalogRevision='stale',s=>s.saveRevision--]){
  const original=structuredClone(stored);mutate(stored);
  await A.rejects(createSubmission(ports)('hero',q),/WORKSHOP_REQUEST_REUSED/);
  stored=original;
 }
 A.equal(commits,1);
});
test('W16: incorrect answer replays without consuming another attempt; a new request can complete',async()=>{
 const x=submission('weigh',0);
 let saved=structuredClone(x.current),commits=0;
 const receipts=new Map();
 const ports={authenticate:async s=>({actorId:s}),loadAttempt:async(actor,q)=>({...structuredClone(saved),priorReceipt:receipts.has(q.requestId)?structuredClone(receipts.get(q.requestId)):null}),
  commitSubmission:async command=>{
   A.equal(command.expectedRevision,saved.saveRevision);
   A.ok(!receipts.has(command.requestId));
   commits++;
   const r={...command,verified:true,committed:true,revision:saved.saveRevision+1,retryAllowed:!command.success};
   receipts.set(command.requestId,structuredClone(r));
   saved={...saved,saveRevision:r.revision,status:command.success?'completed':'active'};
   return r;
  }};
 const q={attemptId:'a1',requestId:'q1',answer:3};
 const incorrect={attemptId:'a1',status:'incorrect',retryAllowed:true};
 A.deepEqual(await createSubmission(ports)('hero',q),incorrect);
 A.deepEqual(await createSubmission(ports)('hero',q),incorrect);
 A.equal(commits,1);
 A.deepEqual(await createSubmission(ports)('hero',{...q,requestId:'q2',answer:4}),{attemptId:'a1',status:'completed',retryAllowed:false});
 A.deepEqual(await createSubmission(ports)('hero',q),incorrect);
 A.equal(commits,2);
});
test('W16: concurrent workshop answers share one host CAS and the winning receipt is recoverable',async()=>{
 const x=submission('weigh',0);let saved=structuredClone(x.current),commits=0,arrivals=0,release;
 const barrier=new Promise(r=>release=r);
 const receipts=new Map();
 const ports={authenticate:async s=>({actorId:s}),loadAttempt:async(actor,q)=>{
   const copy={...structuredClone(saved),priorReceipt:receipts.has(q.requestId)?structuredClone(receipts.get(q.requestId)):null};
   if(++arrivals===2)release();await barrier;return copy;
  },commitSubmission:async command=>{
   if(saved.saveRevision!==command.expectedRevision||saved.status!=='active')return {committed:false};
   commits++;const r={...command,verified:true,committed:true,revision:saved.saveRevision+1,retryAllowed:!command.success};
   receipts.set(command.requestId,structuredClone(r));saved={...saved,saveRevision:r.revision,status:command.success?'completed':'active'};return r;
  }};
 const q={attemptId:'a1',requestId:'q1',answer:4};
 const results=await Promise.allSettled([createSubmission(ports)('hero',q),createSubmission(ports)('hero',q)]);
 A.equal(results.filter(r=>r.status==='fulfilled').length,1);A.equal(commits,1);
 A.deepEqual(await createSubmission(ports)('hero',q),{attemptId:'a1',status:'completed',retryAllowed:false});A.equal(commits,1);
 await A.rejects(createSubmission(ports)('hero',{...q,requestId:'q2'}),/WORKSHOP_ATTEMPT_STALE/);
});
test('W16: a receipt for a different answer or catalogue cannot confirm completion',async()=>{
 const x=submission('weigh',0),q={attemptId:'a1',requestId:'q1',answer:4};
 for(const patch of [{answer:3},{catalogRevision:'other'},{requestId:'other'}]){
  const api=createSubmission({authenticate:async()=>({actorId:'hero'}),loadAttempt:async()=>x.current,commitSubmission:async c=>({...c,committed:true,revision:8,retryAllowed:false,...patch})});
  await A.rejects(api('hero',q),/WORKSHOP_SUBMISSION_CONFLICT/);
 }
});

test('W15: review backlog covers all schools and tasks without authorizing proposals',()=>{
 const b=research.reviewBacklog(),r=research.reviewSnapshot();
 A.deepEqual(b.summary,{schools:19,schoolsWithoutMentor:5,sourceBoundEffects:72,proposedEffects:135,taskCount:123,taskProposals:19,taskUnassigned:104,verifiedAssignments:0});
 A.equal(b.complete,false);A.equal(b.verified,false);A.equal(b.reviewRevision,r.revision);A.equal(b.catalogRevision,c.revision);
 A.deepEqual(b,research.reviewBacklog());A.equal(new Set(b.tasks.map(t=>t.taskId)).size,123);
 A.deepEqual(b.schools.filter(s=>s.mentorReview==='missing-candidate').map(s=>s.schoolId).sort(),['bann','beschw','dunkel','erk','voodoo']);
 A.equal(b.schools.flatMap(s=>s.sourceBoundEffects).length,72);A.equal(b.schools.flatMap(s=>s.proposedEffects).length,135);
 A.deepEqual(b.tasks.find(t=>t.taskId==='MEC-013').candidateEffectIds,['pair:schwerefeld:umlenkfeld']);
 A.deepEqual(b.tasks.find(t=>t.taskId==='MAT-009').candidateEffectIds,['016']);
 A.ok(b.tasks.every(t=>!t.assignmentVerified&&!t.accessVerified&&t.candidateEffectIds.every(id=>rows.some(row=>row.id===id))));
 A.ok(r.tasks.every(t=>!t.accessVerified&&t.learningGoals.length===0&&t.effectIds.length===0));
 A.ok(b.tasks.filter(t=>t.reviewStatus==='unassigned').every(t=>!t.candidateEffectIds.length&&t.reason===null));
 A.throws(()=>b.tasks.find(t=>t.taskId==='MAT-009').candidateEffectIds.push('fake'));
});

test('W15b decision 46: complete design coverage with no runtime authorization',()=>{
 const d=research.designSnapshot(),r=research.reviewSnapshot();
 A.equal(d.decision,46);A.equal(d.designComplete,true);A.equal(d.complete,false);A.equal(d.verified,false);
 A.equal(d.summary.schools,19);A.equal(d.summary.schoolAssignments,19);A.equal(d.summary.newMentorResponsibilities,5);
 A.equal(d.summary.disciplines,8);A.equal(d.summary.effects,207);A.equal(d.summary.sourceBoundEffects,72);A.equal(d.summary.delegatedEffectAssignments,135);
 A.equal(d.summary.tasks,123);A.equal(d.summary.unassigned,0);A.equal(d.summary.verifiedRuntimeAssignments,0);
 A.equal(d.summary.spellApplications+d.summary.foundationsOrProjects,123);
 A.deepEqual(d,research.designSnapshot());A.equal(d.catalogRevision,c.revision);
 A.equal(new Set(d.effects.map(e=>e.effectId)).size,207);A.equal(new Set(d.tasks.map(t=>t.id)).size,123);
 A.ok(d.effects.every(e=>e.designFinal&&!e.accessVerified&&!e.mentorAssignmentVerified&&e.leadMentorId&&e.assetId));
 A.ok(d.tasks.every(t=>t.designFinal&&!t.assignmentVerified&&!t.accessVerified&&t.designLearningGoal&&t.leadMentorId&&t.deputyMentorId&&t.relatedEffectIds.every(id=>rows.some(row=>row.id===id))));
 A.ok(d.tasks.every(t=>t.learningGoals.length===0&&t.effectIds.length===0));
 for(const e of r.entries.filter(e=>e.schoolId))A.equal(d.effects.find(x=>x.effectId===e.effectId).primarySchoolId,e.schoolId);
 A.equal(d.effects.find(e=>e.effectId==='V-027').primarySchoolId,'nekro');
 A.equal(d.tasks.find(t=>t.id==='MEC-001').assignmentKind,'foundations-or-project');
 A.equal(d.tasks.find(t=>t.id==='MAT-009').relatedEffectIds[0],'016');
 A.ok(d.schools.every(s=>s.designFinal&&s.leadMentorId&&!s.accessVerified));
 A.throws(()=>d.tasks[0].relatedEffectIds.push('fake'));
});

test('W15c: design projection is complete but only verified installed trials are executable',()=>{
 const {projectCatalog}=require('./research-source'),d=research.designSnapshot();
 const base={verified:true,catalogRevision:c.revision,designRevision:d.revision,installationRevision:'i1',trials:[]};
 const empty=projectCatalog(base);
 A.equal(empty.tasks.length,123);A.equal(empty.complete,false);A.equal(empty.verified,true);
 A.equal(empty.tasks.filter(t=>t.status==='implemented').length,0);
 A.equal(empty.tasks.filter(t=>t.status==='prototype').length,3);
 const trials=[{taskId:'MEC-001',trial:'weigh',verified:true},{taskId:'OPT-001',trial:'mirror',verified:true},{taskId:'ELE-006',trial:'nodeRead',verified:true}];
 const installed=projectCatalog({...base,trials});
 A.equal(installed.tasks.filter(t=>t.status==='implemented').length,3);
 A.equal(installed.tasks.filter(t=>t.status==='catalogued').length,120);
 A.notEqual(empty.revision,installed.revision);A.deepEqual(installed,projectCatalog({...base,trials:[...trials].reverse()}));
 for(const [id,effect] of [['MEC-001','006'],['OPT-001','pair:heiligeslicht:umlenkfeld'],['ELE-006','hexblitz']]){
  const t=installed.tasks.find(t=>t.id===id);A.ok(t.effectIds.includes(effect));A.deepEqual(t.learningGoals,[id+'-goal']);
 }
 A.deepEqual(installed.tasks.find(t=>t.id==='ALC-001').effectIds,[]);
 for(const bad of [{verified:false},{catalogRevision:'stale'},{designRevision:'stale'},{trials:[{taskId:'ALC-001',trial:'weigh',verified:true}]},{trials:[{...trials[0],trial:'mirror'}]},{trials:[trials[0],trials[0]]},{trials:[{...trials[0],verified:false}]}])
  A.throws(()=>projectCatalog({...base,...bad}),/RESEARCH_(INSTALLATION|TRIAL_INSTALLATION)/);
 A.throws(()=>installed.tasks[0].effectIds.push('fake'));
});
test('W16b: host-bound research trial allocation rejects stale or substituted assignments',async()=>{
 const {createResearchSource}=require('./research-source'),d=research.designSnapshot();
 const context={verified:true,ownerId:'hero',runId:'save1',epoch:1,catalogRevision:c.revision};
 const installation={...context,designRevision:d.revision,installationRevision:'i1',trials:[{taskId:'MEC-001',trial:'weigh',verified:true}]};
 let calls=0,patch={};
 const source=createResearchSource({readInstallation:async()=>installation,allocateTrial:async(b,trial)=>{
  calls++;return {verified:true,taskId:b.taskId,trial,researchCatalogRevision:b.researchCatalogRevision,stage:0,seed:9,...patch};
 }});
 const cat=await source.catalog(context),b={actorId:'hero',runId:'save1',epoch:1,catalogRevision:c.revision,researchCatalogRevision:cat.revision,taskId:'MEC-001',learningGoal:'MEC-001-goal',effectId:'006'};
 A.deepEqual(await source.resolveTrial(b),{verified:true,taskId:'MEC-001',trial:'weigh',researchCatalogRevision:cat.revision,stage:0,seed:9});
 A.equal(calls,1);
 for(const bad of [{actorId:'foe'},{runId:'other'},{epoch:2},{catalogRevision:'stale'},{researchCatalogRevision:'stale'},{taskId:'OPT-001'},{learningGoal:'other'},{effectId:'015'}])
  await A.rejects(source.resolveTrial({...b,...bad}),/RESEARCH_(SOURCE|INSTALLATION)_CONTEXT|DESIGN_TRIAL_UNAVAILABLE/);
 A.equal(calls,1);
 for(const invalid of [{verified:false},{trial:'mirror'},{taskId:'other'},{researchCatalogRevision:'other'},{stage:3},{seed:-1}]){
  patch=invalid;await A.rejects(source.resolveTrial(b),/DESIGN_TRIAL_ALLOCATION/);
 }
 installation.trials=[];await A.rejects(source.resolveTrial(b),/DESIGN_TRIAL_UNAVAILABLE/);
});
