import {resolveSchool} from './discovery.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0;
const copy=x=>JSON.parse(JSON.stringify(x));
const check=(x,c)=>{if(!x)throw Error(c);};
const sameStamp=(x,s)=>x?.ownerId===s.ownerId&&x.discoveryId===s.id&&x.discoveryRevision===s.revision&&x.catalogRevision===s.catalogRevision;
// The workshop catalog and goal assignments come from the existing research
// registry/host. Do not invent a school director, mentor, puzzle or learning goal.
export function planDiscoveryResearch({state,registry,assignment,catalog,access}){
 check(state?.schemaVersion===1&&id(state.id)&&id(state.ownerId)&&rev(state.revision)&&id(state.catalogRevision)&&registry?.sourceRevision===state.catalogRevision,'RESEARCH_STATE');
 check(sameStamp(assignment,state)&&assignment.verified===true&&id(assignment.planId)&&typeof assignment.complete==='boolean'&&Array.isArray(assignment.tasks)&&assignment.tasks.length<=64,'RESEARCH_ASSIGNMENT');
 check(catalog?.verified===true&&id(catalog.revision)&&catalog.revision===assignment.researchCatalogRevision&&Array.isArray(catalog.tasks)&&Array.isArray(catalog.disciplines),'RESEARCH_CATALOG');
 check(access?.verified===true&&sameStamp(access,state)&&access.researchCatalogRevision===catalog.revision&&Array.isArray(access.visibleMentorIds)&&Array.isArray(access.reachableMentorIds)&&Array.isArray(access.visibleTaskIds)&&Array.isArray(access.availableTaskIds),'RESEARCH_ACCESS');
 const disciplineSet=new Set(catalog.disciplines),byId=new Map(),seen=new Set(),school=resolveSchool(state.draft,registry);
 for(const t of catalog.tasks){
  check(t&&id(t.id)&&!byId.has(t.id)&&disciplineSet.has(t.disciplineId)&&['implemented','prototype','catalogued','planned'].includes(t.status),'RESEARCH_TASK');
  byId.set(t.id,t);
 }
 const allowedMentors=new Set(school.mentorIds);
 const missing=[],tasks=[];
 for(const a of assignment.tasks){
  check(a&&[a.assignmentId,a.taskId,a.learningGoal].every(id)&&(a.effectId===null||id(a.effectId))&&!seen.has(a.assignmentId)&&typeof a.required==='boolean'&&rev(a.researchRevision)&&['effect','principle'].includes(a.purpose),'TASK_ASSIGNMENT');
  seen.add(a.assignmentId);
  // Effect research binds to an existing effect. Conceptual principle research
  // may use an existing comparator as its host-verified learning target.
  const t=byId.get(a.taskId);
  check(t&&Array.isArray(t.learningGoals)&&t.learningGoals.includes(a.learningGoal)&&Array.isArray(t.effectIds),'TASK_GOAL');
  // Explicit no-effect foundation gate. Only a trusted catalog entry can
  // designate this route; a comparator or actual spell still needs its ID.
  const foundation=t.researchKind==='foundation';
  check(foundation?t.effectIds.length===0&&a.effectId===null&&a.purpose==='principle':id(a.effectId)&&t.effectIds.includes(a.effectId),'TASK_GOAL');
  if(a.mentorId!=null)check(id(a.mentorId)&&allowedMentors.has(a.mentorId),'MENTOR_ASSIGNMENT');
  const mentorVisible=a.mentorId==null||access.visibleMentorIds.includes(a.mentorId);
  const mentorReachable=a.mentorId==null||access.reachableMentorIds.includes(a.mentorId);
  const taskVisible=access.visibleTaskIds.includes(t.id);
  const executable=t.status==='implemented';
  const available=mentorVisible&&taskVisible&&mentorReachable&&access.availableTaskIds.includes(t.id)&&executable;
  const status=available?'available':!mentorVisible?'mentor-undiscovered':!taskVisible?'workshop-undiscovered':!executable?'not-implemented':!mentorReachable?'mentor-unreachable':'workshop-unavailable';
  if(a.required&&!available)missing.push({assignmentId:a.assignmentId,status});
  tasks.push({assignmentId:a.assignmentId,taskId:a.taskId,learningGoal:a.learningGoal,effectId:a.effectId,mentorId:a.mentorId??null,disciplineId:t.disciplineId,required:a.required,purpose:a.purpose,researchRevision:a.researchRevision,executable,status});
 }
 const schoolResolved=['resolved','missing-asset'].includes(school.status)&&school.secondary.every(s=>['resolved','missing-asset'].includes(s.status));
 return {schemaVersion:1,planId:assignment.planId,ownerId:state.ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,researchCatalogRevision:catalog.revision,complete:assignment.complete&&registry.complete===true&&schoolResolved&&tasks.some(t=>t.required),tasks,missing};
}
// Private projection to the player/DM: no undiscovered mentor or workshop IDs,
// exact puzzle solutions, private effect mappings, or completion evidence.
export function visibleResearchPlan(plan){
 check(plan?.schemaVersion===1&&Array.isArray(plan.tasks),'PLAN');
 return {planId:plan.planId,complete:plan.complete,tasks:plan.tasks.map(t=>['mentor-undiscovered','workshop-undiscovered'].includes(t.status)?{assignmentId:t.assignmentId,required:t.required,status:t.status}:{assignmentId:t.assignmentId,taskId:t.taskId,disciplineId:t.disciplineId,mentorId:t.mentorId,required:t.required,status:t.status})};
}
// verifyCompletion is Spellcraft host.researchEvidence or a compatible
// authenticated adapter; the original solver verifies the answer and seed.
// The caller authenticates actual completion records and assignment IDs.
export function assessDiscoveryResearch({state,plan,records,verifyCompletion}){
 check(sameStamp(plan,state)&&plan?.schemaVersion===1&&typeof plan.complete==='boolean'&&Array.isArray(plan.tasks)&&Array.isArray(records)&&records.length<=128&&typeof verifyCompletion==='function','RESEARCH_REVIEW');
 const used=new Set(),matched=new Set(),evidence=[],issues=[];
 const tasks=new Map(plan.tasks.map(t=>[t.assignmentId,t]));
 for(const r of records){
  const t=tasks.get(r?.assignmentId),raw=r?.record;
  if(!t||r.verified!==true||r.planId!==plan.planId||r.taskId!==t.taskId||t.executable!==true||!raw||!id(raw.completionId)||used.has(raw.completionId)||matched.has(t.assignmentId)){issues.push('INVALID_OR_DUPLICATE_COMPLETION');continue;}
  const binding={actorId:state.ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,learningGoal:t.learningGoal,effectId:t.effectId,researchRevision:t.researchRevision};
  let verified;
  try{verified=verifyCompletion(copy(raw),binding);}catch{issues.push('COMPLETION_REJECTED');continue;}
  if(verified?.success!==true||verified.completionId!==raw.completionId||verified.actorId!==binding.actorId||verified.discoveryId!==binding.discoveryId||verified.discoveryRevision!==binding.discoveryRevision||verified.catalogRevision!==binding.catalogRevision||verified.learningGoal!==binding.learningGoal||verified.effectId!==binding.effectId||verified.researchRevision!==binding.researchRevision||!Number.isInteger(verified.helpLevel)||verified.helpLevel<0||verified.helpLevel>3){issues.push('COMPLETION_BINDING');continue;}
  used.add(verified.completionId);matched.add(t.assignmentId);
  evidence.push({ownerId:state.ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,completionId:verified.completionId,assignmentId:t.assignmentId,taskId:t.taskId,purpose:t.purpose,success:true});
 }
 const pending=plan.tasks.filter(t=>t.required&&!matched.has(t.assignmentId)).map(t=>t.assignmentId);
 const researchComplete=plan.complete&&issues.length===0&&pending.length===0;
 // Do not calculate XP, harmony, quality or cast permission. Help level is
 // checked by Spellcraft but does not influence this research completion result.
 return {ownerId:state.ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,researchComplete,evidence,pending,issues};
}

// Decision 52: persist the host-approved assignment in the existing Discovery
// record, within startResearch's original native transaction. The plan is
// not regenerated from a draft title or from a player's request on reload.
export function bindResearchAssignment({state,registry,assignment,catalog,access,context}){
 check(state?.stage==='classified'&&context?.ownerId===state.ownerId&&id(context.runId)&&rev(context.epoch)&&rev(context.saveRevision)&&rev(context.saveRevision+1),'SAVED_RESEARCH_CONTEXT');
 const plan=planDiscoveryResearch({state,registry,assignment,catalog,access});
 check(plan.tasks.length>0&&plan.tasks.some(t=>t.required)&&plan.tasks.every(t=>id(t.mentorId)),'SAVED_RESEARCH_PLAN');
 const normalized={verified:true,ownerId:state.ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,
  planId:plan.planId,researchCatalogRevision:plan.researchCatalogRevision,complete:assignment.complete,tasks:plan.tasks.map(t=>Object.fromEntries(['assignmentId','taskId','learningGoal','effectId','mentorId','required','purpose','researchRevision'].map(k=>[k,t[k]])))};
 return copy({schemaVersion:1,runId:context.runId,epoch:context.epoch,assignedAtSaveRevision:context.saveRevision+1,assignment:normalized});
}
export function readSavedResearchAssignment({state,context,catalog}){
 const x=state?.researchAssignment,a=x?.assignment;
 check(state?.stage==='researching'&&context?.verified===true&&context.ownerId===state.ownerId&&x?.schemaVersion===1&&id(context.runId)&&x.runId===context.runId&&
  rev(context.epoch)&&x.epoch===context.epoch&&rev(context.saveRevision)&&rev(x.assignedAtSaveRevision)&&x.assignedAtSaveRevision>0&&x.assignedAtSaveRevision<=context.saveRevision&&
  context.catalogRevision===state.catalogRevision&&a?.verified===true&&sameStamp(a,state)&&catalog?.verified===true&&a.researchCatalogRevision===catalog.revision&&id(a.planId)&&
  typeof a.complete==='boolean'&&Array.isArray(a.tasks)&&a.tasks.length>0&&a.tasks.length<=64,'SAVED_RESEARCH_ASSIGNMENT');
 // No access is persisted: current mentor/room/slot and original plan
 // validation are mandatory again at launch, help, complete and resume.
 return copy(a);
}
