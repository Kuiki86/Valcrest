'use strict';
// Reference workshop transport on the original save path, not another solver
// or XP formula. Host supplies actual access/installation and existing
// gameplay impact from an isolated game. No public activation by this port.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const {hash,revision}=require('./catalog');
const {createDesignWorkshop}=require('./workshop');
const {createExistingSaveBoundary}=require('./existing-save');
const {taskHelpLevel,awardResearchXP}=require('./research-progress');
const {createResearchSource}=require('./research-source');
const {dialogue}=require('./research-hints');
const copy=x=>structuredClone(x);
const key=(actor,req)=>hash([actor,req]);
function store(s){const w=s.spellcraft?.workshop;if(w===undefined)return {attempts:{},receipts:{}};ok(w&&w.attempts&&w.receipts&&!Array.isArray(w.attempts)&&!Array.isArray(w.receipts),'WORKSHOP_SAVE_SHAPE');return w;}
const fields=['actorId','runId','epoch','discoveryId','discoveryRevision','catalogRevision','researchCatalogRevision','planId','assignmentId','taskId','learningGoal','effectId','researchRevision'];
function createLocalWorkshop({game,discovery,authenticate,readContext,readInstallation,allocateTrial,stageImpact,readMentorName,readLessonHint,structuredTrials}){
 ok([authenticate,readContext,readInstallation,allocateTrial,stageImpact].every(f=>typeof f==='function'),'LOCAL_WORKSHOP_PORTS');
 const boundary=createExistingSaveBoundary(game),source=createResearchSource({readInstallation,allocateTrial,structuredTrials});
 async function actor(session){const a=await authenticate(session);ok(id(a?.actorId),'WORKSHOP_AUTH');return a;}
 async function read(e,a,q){
  const v=await readContext(copy(e.base),copy(a),copy(q));
  boundary.check(e);
  ok(v?.context?.verified===true&&v.context.ownerId===a.actorId&&v.context.runId===e.base.persist.run_id&&
   v.context.saveRevision===e.base.persist.revision&&v.context.mode==='world'&&v.context.hostReady===true&&
   v.context.catalogRevision===revision&&int(v.context.epoch)&&v.state?.ownerId===a.actorId,'WORKSHOP_CONTEXT');
  return v;
 }
 function prior(e,a,q,kind){
  const r=store(e.base).receipts[key(a.actorId,q.requestId)];
  if(!r)return null;
  ok(r.kind===kind&&r.actorId===a.actorId&&r.runId===e.base.persist.run_id&&same(r.request,q)&&r.revision===q.expectedSaveRevision+1&&r.revision<=e.base.persist.revision,'WORKSHOP_REQUEST_REUSED');
  return copy(r);
 }
 // Host-supplied impact is a verified isolated native projection, never a
 // number/formula supplied by the UI. No generic mutation of other fields.
 function impact(e,order,kind){
  const plan=stageImpact(copy(e.base),copy(order),kind);
  ok(plan?.verified===true&&plan.kind===kind&&plan.runId===order.runId&&plan.requestId===order.requestId&&
   plan.expectedRevision===e.base.persist.revision&&plan.hero&&plan.inv&&typeof plan.costApplied==='boolean'&&typeof plan.rewardApplied==='boolean','WORKSHOP_IMPACT');
  // Explicit no reward outside successful completion, no second mutation.
  ok(kind==='complete-success'||!plan.rewardApplied,'WORKSHOP_IMPACT');
  // With neither cost nor reward a gameplay mutation is not authorized.
  if(!plan.costApplied&&!plan.rewardApplied)ok(same(plan.hero,e.base.hero)&&same(plan.inv,e.base.inv),'WORKSHOP_IMPACT');
  ok(plan.researchReward===undefined||kind==='complete-success','WORKSHOP_IMPACT');
  ok(plan.minutes===undefined||int(plan.minutes,0,1440)&&(!plan.minutes||kind==='launch'),'RESEARCH_TIME_RULE');
  const draft=copy(e.base);draft.hero=copy(plan.hero);draft.inv=copy(plan.inv);return {draft,impact:{costApplied:plan.costApplied,rewardApplied:plan.rewardApplied},researchReward:plan.researchReward,minutes:plan.minutes??0,resourceReservation:plan.resourceReservation};
 }
 function save(e,draft,w,order,kind,minutes=0){
  draft.spellcraft??={revision:0};draft.spellcraft.workshop=w;
  ok(int(draft.spellcraft.revision)&&int(draft.spellcraft.revision+1),'WORKSHOP_SAVE_SHAPE');
  draft.spellcraft.revision++;
  return boundary.commit(e,draft,['spellcraft','hero','inv'],{kind:'workshop-'+kind,actorId:order.actorId,requestId:order.requestId,digest:hash(order),...(minutes?{minutes}: {})});
 }
 // A per-invocation closure keeps trusted context and input out of mutable
 // shared session globals, including overlapping async UI requests.
 function facade(e,a,q){
  const load=()=>read(e,a,q);
  return createDesignWorkshop({discovery,authenticate:async()=>a,load,readInstallation,allocateTrial,structuredTrials,
   commitLaunch:async order=>{
    boundary.check(e);
    ok(order.actorId===a.actorId&&order.runId===q.expectedRunId&&order.expectedSaveRevision===q.expectedSaveRevision&&order.requestId===q.requestId,'WORKSHOP_LAUNCH_BINDING');
    const w=copy(store(e.base)),k=key(a.actorId,q.requestId),attemptId='attempt-'+k.slice(0,40);
    ok(!w.receipts[k]&&!w.attempts[attemptId]&&!Object.values(w.attempts).some(t=>t.actorId===a.actorId&&t.assignmentId===order.assignmentId&&t.discoveryId===order.discoveryId&&
     (t.status==='open'||(t.status==='completed'&&['planId','discoveryRevision','researchRevision'].every(f=>t[f]===order[f])))),'WORKSHOP_ATTEMPT_EXISTS');
    const {draft,impact:proof,minutes,resourceReservation}=impact(e,order,'launch');
    if(resourceReservation){ok(resourceReservation.status==='reserved','RESEARCH_RESERVATION_BINDING');proof.reservationDigest=hash(resourceReservation);}
    if(minutes)proof.minutes=minutes;
    w.attempts[attemptId]={...copy(order),verified:true,attemptId,status:'open',helpLevel:taskHelpLevel(w,order),...(resourceReservation?{resourceReservation:copy(resourceReservation)}:{})};
    w.receipts[k]={kind:'launch',actorId:a.actorId,runId:order.runId,request:copy(q),revision:q.expectedSaveRevision+1,attemptId,impact:proof};
    save(e,draft,w,order,'launch',minutes);
    return {committed:true,attempt:copy(order),attemptId};
   },
   loadAttempt:async(_actor,input)=>{
    const current=await load(),w=store(e.base),attempt=w.attempts[input.attemptId],r=prior(e,a,q,'complete');
    ok(attempt?.actorId===a.actorId&&attempt.runId===q.expectedRunId,'WORKSHOP_ATTEMPT_STALE');
    return {...current,attempt:copy(attempt),priorReceipt:r?.receipt};
   },
   completeExisting:async(_session,order,validate)=>{
    boundary.check(e);
    const w=copy(store(e.base)),t=w.attempts[q.attemptId],k=key(a.actorId,q.requestId);
    ok(t?.status==='open'&&!w.receipts[k]&&order.expectedSaveRevision===e.base.persist.revision&&
     order.attemptId===q.attemptId&&order.requestId===q.requestId&&fields.every(f=>t[f]===order[f])&&
     ['trial','stage','seed','helpLevel'].every(f=>t[f]===order[f])&&same(t.structured,order.structured),'WORKSHOP_ATTEMPT_STALE');
    const record=order.success?{...copy(order),confirmed:true,success:true,completionId:'completion-'+k.slice(0,40),revision:order.researchRevision}:null;
    validate(record);
    const {draft,impact:proof,researchReward,resourceReservation}=impact(e,order,order.success?'complete-success':'complete-incorrect');
    if(resourceReservation){ok(t.resourceReservation&&resourceReservation.status==='settled','RESEARCH_RESERVATION_BINDING');t.resourceReservation=copy(resourceReservation);proof.settlement=copy(resourceReservation.settlement);if(!order.success)t.status='failed';}
    else ok(!t.resourceReservation,'RESEARCH_RESERVATION_MISSING');
    if(researchReward!==undefined){ok(order.success,'RESEARCH_XP_RULE');proof.research=awardResearchXP(w,record,researchReward);}
    const receipt={...copy(order),verified:true,ownerId:a.actorId,saveRevision:order.expectedSaveRevision+1};
    if(order.success){t.status='completed';t.record=copy(record);}
    w.receipts[k]={kind:'complete',actorId:a.actorId,runId:order.runId,request:copy(q),revision:receipt.saveRevision,receipt:copy(receipt),impact:proof};
    save(e,draft,w,order,'complete');
    return {committed:true,receipt,record};
   }});
 }
 function prompt(t){
  if(t.trial==='arcane-structured-v1')return structuredTrials.publicPrompt(t.structured,t);
  const trials=require('../Valcrest_Research_1.5/electrica/trials');
  if(t.trial==='weigh'){const {left,arm,right}=trials.weigh(t.stage,1);return {left,arm,right};}
  if(t.trial==='mirror'){const {target}=trials.mirror(t.stage,1);return {target};}
  ok(t.trial==='nodeRead','TRIAL_UNAVAILABLE');const {all,lamp}=trials.nodeRead(t.stage);return {all,lamp};
 }
 async function launch(session,input){
  const q=copy(input),a=await actor(session);
  ok(q&&Object.keys(q).sort().join(',')==='assignmentId,discoveryId,expectedRunId,expectedSaveRevision,planId,requestId'&&id(q.requestId)&&int(q.expectedSaveRevision),'LAUNCH_REQUEST');
  const e=boundary.open(q.expectedRunId),r=prior(e,a,q,'launch');
  if(r){const t=store(e.base).attempts[r.attemptId];ok(t&&t.actorId===a.actorId&&t.runId===q.expectedRunId,'WORKSHOP_ATTEMPT_STALE');return {attemptId:t.attemptId,trial:t.trial,prompt:prompt(t),helpLevel:t.helpLevel};}
  ok(e.base.persist.revision===q.expectedSaveRevision,'STALE_NATIVE_SAVE');
  // The existing Liber Inventorum's "Aufgabe öffnen" can reopen a persisted
  // unfinished attempt after an incorrect answer, modal close or reload.
  // Never allocate a new seed, charge again or create a new ledger entry.
  const active=Object.values(store(e.base).attempts).filter(t=>t.actorId===a.actorId&&
   t.runId===q.expectedRunId&&t.discoveryId===q.discoveryId&&t.assignmentId===q.assignmentId&&t.status==='open');
  if(active.length){
   ok(active.length===1&&typeof discovery.prepareResearchLaunch==='function','WORKSHOP_ATTEMPT_STALE');
   const t=active[0],current=await read(e,a,q),catalog=await source.catalog(current.context);
   boundary.check(e);
   ok(!current.catalog||current.catalog.revision===catalog.revision,'DESIGN_WORKSHOP_CATALOGUE');
   const binding=discovery.prepareResearchLaunch({...current,catalog,actorId:a.actorId,request:q});
   ok(t.verified===true&&id(t.attemptId)&&int(t.expectedSaveRevision)&&t.expectedSaveRevision<q.expectedSaveRevision&&
    fields.every(f=>t[f]===binding[f])&&(t.trial==='arcane-structured-v1'?t.structured?.seed===t.seed:int(t.stage,0,2))&&int(t.seed,0,4294967295)&&int(t.helpLevel,0,3),'WORKSHOP_ATTEMPT_STALE');
   return {attemptId:t.attemptId,trial:t.trial,prompt:prompt(t),helpLevel:t.helpLevel};
  }
  const result=await facade(e,a,q).launch(session,q);
  return {...result,helpLevel:taskHelpLevel(store(e.base),{actorId:a.actorId,runId:q.expectedRunId,taskId:game.S().spellcraft.workshop.attempts[result.attemptId].taskId})};
 }
 async function complete(session,input){
  const q=copy(input),a=await actor(session),e=boundary.open(q.expectedRunId);
  // Discovery's own completion service validates the full request and replay.
  const result=await facade(e,a,q).complete(session,q);
  const t=game.S().spellcraft?.workshop?.attempts?.[q.attemptId];
  return t?.resourceReservation?{...result,retryAllowed:false}:result;
 }
 async function abort(session,input){
  const q=copy(input),a=await actor(session);
  ok(q&&Object.keys(q).sort().join(',')==='attemptId,expectedRunId,expectedSaveRevision,requestId'&&id(q.attemptId)&&id(q.requestId)&&int(q.expectedSaveRevision),'WORKSHOP_ABORT_REQUEST');
  const e=boundary.open(q.expectedRunId),r=prior(e,a,q,'abort');
  if(r)return {attemptId:q.attemptId,status:'aborted',saveRevision:r.revision,replayed:true};
  ok(e.base.persist.revision===q.expectedSaveRevision,'STALE_NATIVE_SAVE');
  const w=copy(store(e.base)),t=w.attempts[q.attemptId];
  ok(t?.status==='open'&&t.actorId===a.actorId&&t.runId===q.expectedRunId,'WORKSHOP_ATTEMPT_STALE');
  const current=await read(e,a,q);
  ok(current.context.epoch===t.epoch&&current.state.id===t.discoveryId,'WORKSHOP_ATTEMPT_STALE');
  const order={...copy(t),requestId:q.requestId,expectedSaveRevision:q.expectedSaveRevision};
  const {draft,impact:proof,resourceReservation}=impact(e,order,'abort');
  if(resourceReservation){ok(t.resourceReservation&&resourceReservation.status==='settled','RESEARCH_RESERVATION_BINDING');t.resourceReservation=copy(resourceReservation);proof.settlement=copy(resourceReservation.settlement);}
  else ok(!t.resourceReservation,'RESEARCH_RESERVATION_MISSING');
  t.status='aborted';w.receipts[key(a.actorId,q.requestId)]={kind:'abort',actorId:a.actorId,runId:t.runId,request:q,revision:q.expectedSaveRevision+1,impact:proof};
  const committed=save(e,draft,w,order,'abort');
  return {attemptId:q.attemptId,status:'aborted',saveRevision:committed.revision,replayed:false};
 }
 async function help(session,input){
  const q=copy(input),a=await actor(session);
  ok(q&&Object.keys(q).sort().join(',')==='attemptId,expectedRunId,expectedSaveRevision,level,requestId'&&id(q.requestId)&&id(q.attemptId)&&int(q.level,1,3)&&int(q.expectedSaveRevision),'WORKSHOP_HELP_REQUEST');
  const e=boundary.open(q.expectedRunId),w=copy(store(e.base)),t=w.attempts[q.attemptId];
  ok(t?.verified===true&&t.actorId===a.actorId&&t.runId===q.expectedRunId,'WORKSHOP_ATTEMPT_STALE');
  const current=await read(e,a,q);
  ok(current.context.epoch===t.epoch&&current.state.id===t.discoveryId&&typeof readMentorName==='function','WORKSHOP_ATTEMPT_STALE');
  const r=prior(e,a,q,'help');
  if(r)return {...copy(r.receipt),replayed:true};
  ok(t.status==='open'&&e.base.persist.revision===q.expectedSaveRevision,'STALE_NATIVE_SAVE');
  const catalog=await source.catalog(current.context);boundary.check(e);
  const binding=discovery.prepareResearchLaunch({...current,catalog,actorId:a.actorId,request:{requestId:q.requestId,discoveryId:t.discoveryId,assignmentId:t.assignmentId,planId:t.planId,expectedRunId:q.expectedRunId,expectedSaveRevision:q.expectedSaveRevision}});
  ok(fields.every(f=>t[f]===binding[f])&&int(t.helpLevel,0,3),'WORKSHOP_ATTEMPT_STALE');
  ok(q.level<=t.helpLevel+1,'WORKSHOP_HELP_SEQUENCE');
  const mentor=current.assignment.tasks.find(x=>x.assignmentId===t.assignmentId);
  ok(mentor&&current.access.reachableMentorIds.includes(mentor.mentorId),'TASK_UNAVAILABLE');
  const hint=t.trial==='arcane-structured-v1'?{level:q.level,title:['Denkanstoß','Erkenntnis','Lösungsweg'][q.level-1],mentorName:readMentorName(mentor.mentorId),text:null}:dialogue(t.trial,q.level,readMentorName(mentor.mentorId));
  if(t.trial==='arcane-structured-v1')ok(typeof readLessonHint==='function','WORKSHOP_HELP_SOURCE');
  if(readLessonHint!==undefined){
   ok(typeof readLessonHint==='function','WORKSHOP_HELP_SOURCE');
   hint.text=readLessonHint(t.taskId,q.level);
   ok(typeof hint.text==='string'&&hint.text.trim(),'WORKSHOP_HELP_SOURCE');
  }
  // Previously paid-for help can be reread without another transaction.
  if(q.level<=t.helpLevel)return {attemptId:q.attemptId,helpLevel:t.helpLevel,dialogue:hint,saveRevision:e.base.persist.revision,replayed:true};
  t.helpLevel=q.level;
  const receipt={attemptId:q.attemptId,helpLevel:t.helpLevel,dialogue:hint,saveRevision:q.expectedSaveRevision+1};
  w.receipts[key(a.actorId,q.requestId)]={kind:'help',actorId:a.actorId,runId:t.runId,request:q,revision:receipt.saveRevision,receipt:copy(receipt)};
  save(e,copy(e.base),w,{...copy(t),requestId:q.requestId,expectedSaveRevision:q.expectedSaveRevision},'help');
  return {...receipt,replayed:false};
 }
 return Object.freeze({launch,complete,abort,help});
}
module.exports={createLocalWorkshop};
