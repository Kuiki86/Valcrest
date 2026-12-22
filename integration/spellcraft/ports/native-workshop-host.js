'use strict';
// T1c / decision 52: composition for the existing native game, not a second
// save, solver, identity provider, or Discovery registry. Disabled by default.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const c=require('./catalog');
const {createExistingSaveBoundary}=require('./existing-save');
const {createLocalWorkshop}=require('./local-workshop');
const {createNativeWorkshopImpact}=require('./native-workshop-impact');
const {projectAccess,nativeName}=require('./native-research-access');
const {projectCatalog}=require('./research-source');
const rules=require('./research-rules');
const {planReservation}=require('./research-reservations');
const {createStaleReservationRecovery}=require('./stale-research-reservations');
const {localEpoch}=require('../../../data/spellcraft-native-primitives.js');
const {researchEvidence,structuredEvidence}=require('./research-evidence');
const copy=structuredClone;
const isStudy=x=>typeof x==='string'&&x.startsWith('study.');
function createNativeWorkshopHost({enabled=false,game,discovery,authenticate,authorize,readEpoch=localEpoch,readAssignment,readInstallation,allocateTrial,readRule=rules.readRule,readLessonHint,structuredTrials,openIsolated,readStudyState}={}){
 if(enabled!==true)return Object.freeze({enabled:false});
 ok([authenticate,authorize,readEpoch,readAssignment,readInstallation,allocateTrial,readRule,openIsolated].every(f=>typeof f==='function')&&
  ['createRegistry','readDiscoveryProjection','createResearchLaunchService','createResearchCompletionService'].every(k=>typeof discovery?.[k]==='function'),'WORKSHOP_HOST_PORTS');
 const boundary=createExistingSaveBoundary(game),registry=discovery.createRegistry(c.snapshot());
 async function invoke(session,input,kind){
  const q=copy(input);
  ok(q&&id(q.expectedRunId)&&id(q.requestId)&&int(q.expectedSaveRevision),'WORKSHOP_HOST_REQUEST');
  const a=copy(await authenticate(session));
  ok(id(a?.actorId),'WORKSHOP_AUTH');
  const e=boundary.open(q.expectedRunId),ownerId=a.actorId,runId=e.base.persist.run_id;
  ok([1,2,3].includes(e.slot),'WORKSHOP_HOST_SLOT');
  const authorized=await authorize(copy(e.base),copy(a));
  boundary.check(e);
  ok(authorized?.verified===true&&authorized.ownerId===ownerId&&authorized.runId===runId,'WORKSHOP_HOST_OWNER');
  const epoch=readEpoch(copy(e.base),ownerId);
  ok(int(epoch),'WORKSHOP_HOST_EPOCH');
  function current(){
   boundary.check(e);
   ok(readEpoch(copy(e.base),ownerId)===epoch,'WORKSHOP_HOST_EPOCH');
  }
  const context={verified:true,ownerId,runId,saveRevision:e.base.persist.revision,epoch,mode:'world',hostReady:true,catalogRevision:c.revision};
  const env={verified:true,ownerId,runId,epoch,revision:context.saveRevision,save:copy(e.base)};
  // Only the current native save determines which discovery a completion or
  // abort belongs to; the caller cannot supply a different discovery or state.
  const attempt=kind==='launch'?null:e.base.spellcraft?.workshop?.attempts?.[q.attemptId];
  const discoveryId=kind==='launch'?q.discoveryId:attempt?.discoveryId;
  ok(id(discoveryId)&&(kind==='launch'||attempt?.actorId===ownerId&&attempt.runId===runId),'WORKSHOP_HOST_ATTEMPT');
  // Free study (decision 57): a read-only study record derived from the save,
  // never stored in Discovery and never shown in Liber Inventorum.
  const {state}=typeof readStudyState==='function'&&isStudy(discoveryId)?{state:readStudyState(copy(env),discoveryId)}:discovery.readDiscoveryProjection(env,{principalId:ownerId,discoveryId,requestId:q.requestId});
  ok(state?.ownerId===ownerId&&state.id===discoveryId&&state.catalogRevision===c.revision&&state.stage==='researching','WORKSHOP_HOST_STATE');
  // Freeze one installation/assignment per native baseline. An injected
  // verified=true alone is insufficient: the real scene/mentor access is
  // projected again on every read, and canonical Discovery checks the plan.
  const installation=copy(await readInstallation({actorId:ownerId,runId,epoch}));
  current();
  const catalog=projectCatalog(installation,structuredTrials);
  ok(installation.ownerId===ownerId&&installation.runId===runId&&installation.epoch===epoch,'WORKSHOP_HOST_INSTALLATION');
  const assignment=copy(await readAssignment(copy(env),copy(state),copy(catalog)));
  current();
  ok(assignment?.verified===true&&assignment.ownerId===ownerId&&assignment.discoveryId===state.id&&
   assignment.discoveryRevision===state.revision&&assignment.catalogRevision===c.revision&&
   assignment.researchCatalogRevision===catalog.revision,'WORKSHOP_HOST_ASSIGNMENT');
  function impact(base,order,phase){
   const task=catalog.tasks.find(t=>t.id===order.taskId);
   const rule=copy(task?.executionMode==='practical'?rules.readPracticalRule(copy(base),copy(order),phase,task):readRule(copy(base),copy(order),phase));
   // Decision 19: this workshop awards academic discipline XP only. The
   // generic resource adapter can stage hero XP, but it is not authorized here.
   ok(rule?.xp===0,'WORKSHOP_HERO_XP_NOT_AUTHORIZED');
   ok(phase==='complete-success'?int(rule.researchXP):rule.researchXP===undefined||rule.researchXP===0,'RESEARCH_XP_RULE');
   const reservation=planReservation(base,order,phase,rule);
   ok(rule.releaseMaterials===undefined,'WORKSHOP_NATIVE_RELEASE');
   const stage=createNativeWorkshopImpact({readRule:()=>({...rule,...(reservation?{releaseMaterials:reservation.releaseMaterials}:{})}),openIsolated:checkpoint=>{
    const n=openIsolated(checkpoint);ok(n!==game&&n?.S?.()!==e.live,'WORKSHOP_NATIVE_ISOLATION');return n;
   }});
   const result=stage(base,order,phase);
   ok(rule.minutes===undefined||int(rule.minutes,0,1440)&&(!rule.minutes||phase==='launch'),'RESEARCH_TIME_RULE');
   result.minutes=rule.minutes??0;
   if(reservation)result.resourceReservation=reservation.record;
   if(phase==='complete-success'){
    const task=catalog.tasks.find(t=>t.id===order.taskId);ok(task,'RESEARCH_XP_DISCIPLINE');
    result.researchReward={...rule,disciplineId:task.disciplineId};
   }
   return result;
  }
  const shop=createLocalWorkshop({game,discovery,authenticate:async()=>a,
   readMentorName:key=>nativeName(game,key)[0],readLessonHint,structuredTrials,
   readContext:async(base,actor)=>{
    current();ok(same(base,e.base)&&actor.actorId===ownerId,'WORKSHOP_HOST_CONTEXT');
    const access=projectAccess(game,context,assignment,installation,structuredTrials);
    return {context:copy(context),state:copy(state),registry,assignment:copy(assignment),catalog,access};
   },
   readInstallation:async binding=>{
    current();ok(binding.actorId===ownerId&&binding.runId===runId&&binding.epoch===epoch,'WORKSHOP_HOST_INSTALLATION');
    return copy(installation);
   },
   allocateTrial:async(binding,trial)=>{
    current();const result=await allocateTrial(copy(binding),trial);current();return result;
   },
   stageImpact:(base,order,phase)=>{
    current();ok(same(base,e.base)&&order.actorId===ownerId&&order.runId===runId&&order.epoch===epoch,'WORKSHOP_HOST_CONTEXT');
    return impact(base,order,phase);
   }
  });
  return shop[kind](session,q);
 }
 return Object.freeze({enabled:true,openResearch:(session,q)=>invoke(session,q,'launch'),
  completeResearch:(session,q)=>invoke(session,q,'complete'),abortResearch:(session,q)=>invoke(session,q,'abort'),helpResearch:(session,q)=>invoke(session,q,'help')});
}
// Local single-player authority: no caller-supplied identity, installation,
// assignment, seed or permission. The canonical native save is the authority
// (not a network authentication service). A slot switch requires reinstallation.
// Optional research extension: with the pinned structured trials (original
// #163 models, decision 54/55 practical adapters), their decision-53 rules and
// the pinned lesson rows, the same local authority serves all 123 tasks.
// Without them the three-reference behaviour below is unchanged.
function createNativeReferenceWorkshop({enabled=false,game,discovery,openIsolated,randomSeed,lessonContent,structuredTrials=null,structuredRules=null,lessons=null,study=false,localOwnerId='hero'}={}){
 if(enabled!==true)return Object.freeze({enabled:false});
 ok(typeof randomSeed==='function'&&typeof discovery?.readSavedResearchAssignment==='function','NATIVE_REFERENCE_PORTS');
 ok(structuredTrials===null&&structuredRules===null&&lessons===null||
  ['list','descriptor','check','publicPrompt','promptTaskIds','virtualTaskIds'].every(k=>typeof structuredTrials?.[k]==='function')&&
  typeof structuredRules?.readRule==='function'&&typeof structuredRules.quote==='function'&&typeof lessons==='function','NATIVE_RESEARCH_PORTS');
 const structured=structuredTrials?structuredTrials.list().filter(t=>structuredTrials.promptTaskIds().includes(t.taskId)):[];
 const structuredIds=new Set(structured.map(t=>t.taskId));
 ok(study===false||study===true&&structuredTrials!==null,'NATIVE_STUDY_PORTS');
 const initial=game.S(),slot=game.U()?.slot,runId=initial?.persist?.run_id;
 // A save without Discovery data has the local owner, as in Discovery's own
 // save projection; free study does not need a Discovery record.
 const ownerId=initial?.discovery===undefined&&study?localOwnerId:initial?.discovery?.ownerId;
 const discoveryOk=s=>s.discovery===undefined&&study||s.discovery?.ownerId===ownerId&&s.discovery.runId===runId;
 ok(game.persistValid(initial)&&[1,2,3].includes(slot)&&id(runId)&&id(ownerId)&&discoveryOk(initial),'NATIVE_REFERENCE_CONTEXT');
 const design=require('./research-index').designSnapshot(),trials=require('../Valcrest_Research_1.5/electrica/trials');
 const models=[['MEC-001','weigh'],['OPT-001','mirror'],['ELE-006','nodeRead']];
 ok(models.every(([,name])=>typeof trials[name]==='function'),'NATIVE_REFERENCE_SOLVER');
 // Installation IDs use the existing 60-character identifier contract, not the full catalog digest.
 const content=copy(lessonContent);
 ok(/^[a-f0-9]{40}$/.test(content?.sourceCommit??'')&&Object.keys(content.rows??{}).length===3&&models.every(([task,trial])=>{
  const r=content.rows[task];return r?.teaching?.taskId===task&&r.teaching.trial===trial&&r.teaching.sourceCommit===content.sourceCommit&&Array.isArray(r.hints)&&r.hints.length===3&&r.hints.every(x=>typeof x==='string'&&x.trim());
 }),'NATIVE_REFERENCE_CONTENT');
 const installationRevision=structured.length?'res-'+c.hash(['native-research-v1',c.revision,design.revision,models,content,structured]).slice(0,48):
  'ref-'+c.hash(['native-reference-v2',c.revision,design.revision,models,content]).slice(0,48);
 const structuredTrial=t=>({taskId:t.taskId,trial:'arcane-structured-v1',verified:true,modelRevision:t.modelRevision,sourceCommit:t.sourceCommit,
  ...(t.executionMode==='practical'?{executionMode:'practical',practicalRevision:t.practicalRevision,recipeDecision:54}:{})});
 const token=Object.freeze({});
 function live(){
  const s=game.S(),u=game.U();
  ok(game.persistValid(s)&&u?.slot===slot&&s.persist.run_id===runId&&discoveryOk(s)&&!s.combat&&!s.suspendedCombat&&!s.persistPending&&!u.busy&&!u.play&&!u.saveConflict,'NATIVE_REFERENCE_CONTEXT');
  return s;
 }
 const project=i=>structuredTrials?projectCatalog(i,structuredTrials):projectCatalog(i);
 const lessonHint=(taskId,level)=>{
  ok(int(level,1,3),'WORKSHOP_HELP_LEVEL');
  if(Object.hasOwn(content.rows,taskId))return content.rows[taskId].hints[level-1];
  ok(structuredIds.has(taskId),'WORKSHOP_HELP_LEVEL');const l=lessons(taskId);ok(l?.taskId===taskId&&Array.isArray(l.hints)&&l.hints.length===3,'WORKSHOP_HELP_LEVEL');return l.hints[level-1];
 };
 const readRuleFor=(base,order,phase)=>structuredIds.has(order.taskId)?structuredRules.readRule(base,order,phase):rules.readRule(base,order,phase);
 function installation(){
  const s=live();
  return {verified:true,ownerId,runId,epoch:localEpoch(s,ownerId),catalogRevision:c.revision,designRevision:design.revision,installationRevision,
   trials:[...models.map(([taskId,trial])=>({taskId,trial,verified:true})),...structured.map(structuredTrial)]};
 }
 // Decision 57 (variant B): free study. Each lesson of the original #163
 // curriculum can be studied with its lead or deputy mentor. One read-only
 // study record per mentor and lesson keeps its plan stable; the order is
 // enforced at listing and launch: only the next unsolved lesson of a
 // discipline in curriculum order. Nothing is stored in Discovery.
 const studyRegistry=study?discovery.createRegistry(c.snapshot()):null;
 const studyKeys=study?[...new Set(design.tasks.flatMap(t=>[t.leadMentorId,t.deputyMentorId]))]:[];
 const solved=s=>s.spellcraft?.workshop?.research?.awards??{};
 const nextLesson=(s,disciplineId)=>design.tasks.find(t=>t.disciplineId===disciplineId&&!Object.hasOwn(solved(s),t.id))?.id??null;
 function parseStudy(discoveryId){
  ok(study&&typeof discoveryId==='string','NATIVE_STUDY_RECORD');
  const m=/^study\.(.+)\.([A-Z]{3}-\d{3})$/.exec(discoveryId),t=m&&design.tasks.find(x=>x.id===m[2]);
  ok(m&&t&&studyKeys.includes(m[1])&&[t.leadMentorId,t.deputyMentorId].includes(m[1]),'NATIVE_STUDY_RECORD');
  return {key:m[1],task:t};
 }
 function studyState(discoveryId){
  const {key}=parseStudy(discoveryId);
  const school=c.snapshot().schools.find(x=>x.mentorIds.includes(key)&&['resolved','missing-asset'].includes(studyRegistry.resolveSchool(x.id,x.kind).status));
  ok(school,'NATIVE_STUDY_SCHOOL');
  return {schemaVersion:1,id:discoveryId,ownerId,revision:0,catalogRevision:c.revision,stage:'researching',
   draft:{kind:'core',title:'Studium',intent:'Lektion beim Lehrmeister',primarySchoolId:school.id,schoolKind:school.kind},researchEvidence:[],assessment:null,simulation:null};
 }
 function studyAssignment(discoveryId,catalog){
  const {key,task}=parseStudy(discoveryId),e=catalog.tasks.find(x=>x.id===task.id);
  ok(e,'NATIVE_STUDY_RECORD');const foundation=e.researchKind==='foundation';
  return {verified:true,ownerId,discoveryId,discoveryRevision:0,catalogRevision:c.revision,planId:'study-'+c.hash([key,task.id,catalog.revision]).slice(0,40),
   researchCatalogRevision:catalog.revision,complete:true,tasks:[{assignmentId:'S-'+task.id,taskId:task.id,mentorId:key,learningGoal:e.learningGoals[0],
    effectId:foundation?null:e.effectIds[0],required:true,purpose:foundation?'principle':'effect',researchRevision:1}]};
 }
 const readStudyState=study?(env,discoveryId)=>{
  ok(env?.ownerId===ownerId&&env.runId===runId,'NATIVE_STUDY_RECORD');return studyState(discoveryId);
 }:undefined;
 function readAssignment(env,state,catalog){
  const s=live(),i=installation();
  ok(same(env.save,s)&&env.ownerId===ownerId&&env.runId===runId&&env.epoch===i.epoch&&env.revision===s.persist.revision&&catalog.revision===project(i).revision,'NATIVE_REFERENCE_ASSIGNMENT');
  if(study&&state?.id?.startsWith('study.')){ok(same(state,studyState(state.id)),'NATIVE_REFERENCE_ASSIGNMENT');return studyAssignment(state.id,catalog);}
  const actual=discovery.readDiscoveryProjection(env,{principalId:ownerId,discoveryId:state.id,requestId:'native-reference-read'}).state;
  ok(same(actual,state),'NATIVE_REFERENCE_ASSIGNMENT');
  return discovery.readSavedResearchAssignment({state:actual,catalog,context:{verified:true,ownerId,runId,epoch:i.epoch,saveRevision:s.persist.revision,catalogRevision:c.revision}});
 }
 const api=createNativeWorkshopHost({enabled:true,game,discovery,openIsolated,readStudyState,
  ...(structuredTrials?{structuredTrials,readRule:readRuleFor}:{}),
  readLessonHint:lessonHint,
  authenticate:async session=>{live();return session===token?{actorId:ownerId}:null;},
  authorize:async(base,a)=>({verified:a.actorId===ownerId&&same(base,live()),ownerId,runId}),
  readInstallation:async b=>{const i=installation();ok(b.actorId===ownerId&&b.runId===runId&&b.epoch===i.epoch,'NATIVE_REFERENCE_INSTALLATION');return i;},
  readAssignment,
  allocateTrial:async(b,trial)=>{
   const s=live(),i=installation(),catalog=project(i),env={verified:true,ownerId,runId,epoch:i.epoch,revision:s.persist.revision,save:copy(s)};
   const isStudyRecord=study&&b.discoveryId.startsWith('study.');
   const state=isStudyRecord?studyState(b.discoveryId):discovery.readDiscoveryProjection(env,{principalId:ownerId,discoveryId:b.discoveryId,requestId:'native-reference-allocate'}).state;
   const a=readAssignment(env,state,catalog),t=a.tasks.find(t=>t.assignmentId===b.assignmentId);
   // Study order and one open attempt per lesson across all mentors.
   if(isStudyRecord)ok(nextLesson(s,parseStudy(b.discoveryId).task.disciplineId)===b.taskId&&
    !Object.values(s.spellcraft?.workshop?.attempts??{}).some(x=>x.status==='open'&&x.taskId===b.taskId&&x.discoveryId!==b.discoveryId),'NATIVE_STUDY_ORDER');
   ok(b.actorId===ownerId&&b.runId===runId&&b.epoch===i.epoch&&b.researchCatalogRevision===catalog.revision&&b.planId===a.planId&&b.discoveryRevision===a.discoveryRevision&&t&&
    ['taskId','learningGoal','effectId','researchRevision'].every(k=>t[k]===b[k])&&(models.some(m=>m[0]===b.taskId&&m[1]===trial)||structuredIds.has(b.taskId)&&trial==='arcane-structured-v1'),'NATIVE_REFERENCE_ALLOCATION');
   const seed=randomSeed();ok(int(seed,0,4294967295),'NATIVE_REFERENCE_SEED');
   if(trial==='arcane-structured-v1')return {verified:true,taskId:b.taskId,trial,researchCatalogRevision:catalog.revision,seed};
   return {verified:true,taskId:b.taskId,trial,researchCatalogRevision:catalog.revision,stage:seed%3,seed};
  }
 });
 // Decision 57 part 2: Discovery research assignment from the original
 // curriculum. Lessons of the discovery school's mentors whose registered
 // effects include a related effect; otherwise the next unsolved foundation
 // lesson of those mentors. Lessons already solved (research XP awarded)
 // count: they stay in the plan as not required. Access is the real native
 // projection; launch re-checks everything as for any assignment.
 function discoveryContext(env,state,stage){
  const s=live(),i=installation(),catalog=project(i);
  ok(study&&same(env?.save,s)&&env.ownerId===ownerId&&env.runId===runId&&env.epoch===i.epoch&&env.revision===s.persist.revision,'DISCOVERY_RESEARCH_CONTEXT');
  ok(state?.ownerId===ownerId&&state.stage===stage&&state.catalogRevision===c.revision&&!isStudy(state.id),'DISCOVERY_RESEARCH_STATE');
  return {s,i,catalog,context:{verified:true,ownerId,runId,epoch:i.epoch,saveRevision:s.persist.revision,mode:'world',hostReady:true,catalogRevision:c.revision}};
 }
 function discoveryStartEvidence(env,state,effectIds){
  const {s,i,catalog,context}=discoveryContext(env,state,'classified');
  ok(Array.isArray(effectIds)&&effectIds.every(id),'DISCOVERY_RESEARCH_EFFECTS');
  const school=c.snapshot().schools.find(x=>x.id===state.draft.primarySchoolId&&x.kind===state.draft.schoolKind);
  const mentors=(school?.mentorIds??[]).filter(k=>studyKeys.includes(k));
  ok(mentors.length,'DISCOVERY_RESEARCH_NO_MENTOR');
  const effects=new Set(effectIds),done=solved(s),entry=t=>catalog.tasks.find(x=>x.id===t.id);
  // Decision 59: structured lessons only (their completions verify for the
  // Discovery research completion; the three scalar reference trials do not).
  const taught=design.tasks.filter(t=>entry(t)&&structuredIds.has(t.id)&&!Object.hasOwn(content.rows,t.id)&&(mentors.includes(t.leadMentorId)||mentors.includes(t.deputyMentorId)));
  const mentorOf=t=>mentors.includes(t.leadMentorId)?t.leadMentorId:t.deputyMentorId;
  const picks=taught.filter(t=>entry(t).effectIds.some(e=>effects.has(e))).slice(0,3)
   .map(t=>({t,e:entry(t),effectId:entry(t).effectIds.find(e=>effects.has(e))}));
  if(!picks.some(p=>!Object.hasOwn(done,p.t.id))){
   const next=taught.find(t=>entry(t).researchKind==='foundation'&&!Object.hasOwn(done,t.id));
   if(next)picks.push({t:next,e:entry(next),effectId:null});
  }
  // Decision 92 (author: repeat a solved lesson): when these mentors have nothing new left, one
  // lesson is set again with new values: a related one, else a foundation lesson. Its materials
  // cost as usual; research XP is awarded once per lesson only (research-progress.js).
  let again=null;
  if(!picks.some(p=>!Object.hasOwn(done,p.t.id))){
   const pool=picks.length?picks:taught.filter(t=>entry(t).researchKind==='foundation').map(t=>({t,e:entry(t),effectId:null}));
   again=pool[parseInt(c.hash([state.id,state.revision]).slice(0,8),16)%(pool.length||1)]??null;
   if(again&&!picks.includes(again))picks.push(again);
  }
  ok(again||picks.some(p=>!Object.hasOwn(done,p.t.id)),'DISCOVERY_RESEARCH_NO_TASK');
  const tasks=picks.map((p,k)=>({assignmentId:'A'+(k+1)+'-'+p.t.id,taskId:p.t.id,mentorId:mentorOf(p.t),learningGoal:p.e.learningGoals[0],
   effectId:p.effectId,required:p===again||!Object.hasOwn(done,p.t.id),purpose:p.effectId?'effect':'principle',researchRevision:1}));
  const stamp={ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:c.revision};
  const assignment={...stamp,verified:true,planId:'disc-'+c.hash([state.id,state.revision,catalog.revision,tasks]).slice(0,40),
   researchCatalogRevision:catalog.revision,complete:true,tasks};
  const access=projectAccess(game,context,assignment,i,structuredTrials??undefined);
  return copy({researchAssignment:assignment,researchCatalog:catalog,researchAccess:access});
 }
 // Decision 59: research completion evidence for the local Discovery host.
 // Only completed workshop attempts of this exact record and plan count; each
 // is re-verified by the original solver adapter (no caller-supplied result).
 function discoveryCompletionEvidence(env,state){
  const {s,i,catalog,context}=discoveryContext(env,state,'researching');
  const a=readAssignment(env,state,catalog),access=projectAccess(game,context,a,i,structuredTrials??undefined);
  const records=Object.values(s.spellcraft?.workshop?.attempts??{}).filter(x=>x.status==='completed'&&x.record&&x.actorId===ownerId&&x.runId===runId&&
   x.discoveryId===state.id&&x.discoveryRevision===state.revision&&x.planId===a.planId).map(x=>({verified:true,planId:a.planId,assignmentId:x.assignmentId,taskId:x.taskId,record:copy(x.record)}));
  const r=discovery.composeResearchEvidence({state,registry:discovery.createRegistry(c.snapshot()),assignment:a,catalog,access,records,
   verifyCompletion:(record,b)=>record.trial==='arcane-structured-v1'?structuredEvidence(record,b,structuredTrials):researchEvidence(record,b)});
  return copy({proof:r.proof,researchEvidence:r.researchEvidence,pending:r.result.pending,issues:r.result.issues});
 }
 // Read-only plan for Liber Inventorum (current real access).
 function discoveryPlan(env,state){
  const {catalog,i,context}=discoveryContext(env,state,'researching');
  const a=readAssignment(env,state,catalog),access=projectAccess(game,context,a,i,structuredTrials??undefined);
  return discovery.planDiscoveryResearch({state,registry:discovery.createRegistry(c.snapshot()),assignment:a,catalog,access});
 }
 const recovery=createStaleReservationRecovery({game,discovery,openIsolated,ownerId,runId,slot,readStudyState});
 function listResearch(){
  const s=live(),i=installation(),catalog=project(i),context={verified:true,ownerId,runId,epoch:i.epoch,saveRevision:s.persist.revision,mode:'world',hostReady:true,catalogRevision:c.revision};
  const env={verified:true,ownerId,runId,epoch:i.epoch,revision:s.persist.revision,save:copy(s)},registry=discovery.createRegistry(c.snapshot()),rows=[];
  // Discovery assignments first, then the free-study lessons (next unsolved
  // lesson per discipline; lead mentor before deputy; one row per lesson).
  const studyIds=[];
  if(study)for(const d of [...new Set(design.tasks.map(t=>t.disciplineId))]){
   const next=nextLesson(s,d);if(!next)continue;const t=design.tasks.find(x=>x.id===next);
   const open=Object.values(s.spellcraft?.workshop?.attempts??{}).find(x=>x.status==='open'&&x.taskId===next&&x.discoveryId?.startsWith('study.'));
   for(const key of open?[parseStudy(open.discoveryId).key]:[t.leadMentorId,t.deputyMentorId])studyIds.push('study.'+key+'.'+next);
  }
  const listedStudy=new Set();
  for(const record of [...(s.discovery?.records??[]),...studyIds.map(x=>({id:x,study:true}))]){
   if(!record.study&&(record.stage!=='researching'||!record.researchAssignment||record.catalogRevision!==c.revision||record.researchAssignment.epoch!==i.epoch||record.researchAssignment.assignment?.researchCatalogRevision!==catalog.revision))continue;
   if(record.study&&listedStudy.has(parseStudy(record.id).task.id))continue;
   const state=record.study?studyState(record.id):discovery.readDiscoveryProjection(env,{principalId:ownerId,discoveryId:record.id,requestId:'native-reference-list'}).state;
   const a=readAssignment(env,state,catalog),access=projectAccess(game,context,a,i,structuredTrials??undefined);
   const plan=discovery.planDiscoveryResearch({state,registry,assignment:a,catalog,access});
   for(const t of plan.tasks.filter(t=>t.status==='available'&&t.required!==false&&(Object.hasOwn(content.rows,t.taskId)||structuredIds.has(t.taskId)))){
    const attempts=Object.values(s.spellcraft?.workshop?.attempts??{}).filter(x=>x.actorId===ownerId&&x.runId===runId&&x.epoch===i.epoch&&x.discoveryId===state.id&&x.discoveryRevision===state.revision&&x.planId===plan.planId&&x.assignmentId===t.assignmentId&&x.researchRevision===t.researchRevision);
    if(attempts.some(x=>x.status==='completed'))continue;
    const resume=attempts.some(x=>x.status==='open'),mentorName=nativeName(game,t.mentorId)[0];
    if(Object.hasOwn(content.rows,t.taskId)){
     const teaching=content.rows[t.taskId].teaching,q=rules.quote(t.taskId);
     // Only installed reference rules are quoted here. Design proposals are
     // deliberately not an authoritative price or an invitation to start.
     ok(q.status==='reference-rule'&&q.mana===0&&Object.keys(q.materials).length===0,'RESEARCH_RULE_UNAVAILABLE');
     const policy=rules.resourcePolicy(q.type);
     listedStudy.add(t.taskId);
     rows.push({discoveryId:state.id,planId:plan.planId,assignmentId:t.assignmentId,taskId:t.taskId,name:teaching.name,mentorName,resume,minutes:q.minutes,kind:'reference',study:!!record.study,
      costs:{mana:q.mana,materials:[],failurePercent:policy.failurePercent,abortPercent:policy.abortPercent,baseResearchXP:q.baseXP}});
     continue;
    }
    // Structured attempt: the exact rule the host will charge. Practical
    // variants use the approved decision-54 recipe, virtual models decision 53.
    const entry=catalog.tasks.find(x=>x.id===t.taskId),practical=entry?.executionMode==='practical';
    const q=practical?rules.practicalRequirement(t.taskId):structuredRules.quote(t.taskId);
    ok(practical||q.status==='structured-simulation-rule'&&q.mana===0&&Object.keys(q.materials).length===0,'RESEARCH_RULE_UNAVAILABLE');
    const recipe=practical?q.recipe:{mana:q.mana,materials:q.materials},policy=practical?{failurePercent:q.failurePercent,abortPercent:q.abortPercent}:rules.resourcePolicy(q.type);
    const names=game.MATS??{};
    listedStudy.add(t.taskId);
    rows.push({discoveryId:state.id,planId:plan.planId,assignmentId:t.assignmentId,taskId:t.taskId,name:lessons(t.taskId).name,mentorName,resume,minutes:q.minutes,kind:practical?'practical':'model',study:!!record.study,
     costs:{mana:recipe.mana,materials:Object.entries(recipe.materials).map(([k,n])=>({id:k,name:typeof names[k]==='string'?names[k]:k,amount:n})),
      failurePercent:policy.failurePercent,abortPercent:policy.abortPercent,baseResearchXP:q.baseXP}});
   }
  }
  const stale=recovery.list();ok(stale.saveRevision===s.persist.revision,'WORKSHOP_CONTEXT');
  return c.freeze({runId,saveRevision:s.persist.revision,rows,staleReservations:stale.rows});
 }
 return Object.freeze({enabled:true,installation:()=>copy(installation()),catalog:()=>copy(project(installation())),listResearch,
  ...(study?{discoveryStartEvidence,discoveryPlan,discoveryCompletionEvidence}:{}),abortStaleReservation:q=>{live();return recovery.abort(q);},openResearch:q=>api.openResearch(token,q),completeResearch:q=>api.completeResearch(token,q),abortResearch:q=>api.abortResearch(token,q),helpResearch:q=>api.helpResearch(token,q)});
}
module.exports={createNativeWorkshopHost,createNativeReferenceWorkshop};
