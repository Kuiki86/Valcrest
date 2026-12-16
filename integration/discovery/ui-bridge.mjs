import {buildInventorum} from './inventorum.mjs';
import {questions,validateDraft} from './discovery.mjs';
import {visibleResearchPlan} from './research-bridge.mjs';
import {playerQuestionOptions} from './questions-bridge.mjs';
import {projectProposalView} from './proposal-view.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const copy=x=>JSON.parse(JSON.stringify(x));
const check=(x,c)=>{if(!x)throw Error(c);};
const revision=x=>Number.isSafeInteger(x)&&x>=0;
const allowed={
 candidate:['classify','revise','answer'],classified:['startResearch','revise','answer','queueProposal','confirmSubmission'],researching:['researchComplete','revise','answer','queueProposal','confirmSubmission'],
 balancing:['balanceComplete','simulationComplete','revise','answer','queueProposal','confirmSubmission'],simulated:['review','revise','answer','queueProposal','confirmSubmission','grantExperiment'],
 review_ready:['queueProposal','confirmSubmission','grantExperiment','revise'],submitted:['grantExperiment','reopenInnovation'],approved:['grantExperiment','finalizeMigration'],rejected:[],integrated:[]
};
// This view is generated inside the authenticated host, not from a raw browser save.
export function buildDiscoveryScreen({context,registry,discoveries,visibleSchools,visibleMentors,permissions=[],officialAssets=[],masteryReserves=[],researchPlans=[],actionGrants=[],questionOptions=[],proposalRows=[],proposalPreviews=[]}){
 check(context?.verified===true&&id(context.ownerId)&&id(context.runId)&&revision(context.saveRevision)&&revision(context.epoch)&&registry?.sourceRevision===context.catalogRevision,'SCREEN_CONTEXT');
 check([discoveries,visibleSchools,visibleMentors,permissions,officialAssets,masteryReserves,researchPlans,actionGrants,questionOptions,proposalRows,proposalPreviews].every(Array.isArray),'SCREEN_INPUT');
 const owner=context.ownerId;
 const stamp=(x,d)=>x?.ownerId===owner&&x.discoveryId===d.id&&x.discoveryRevision===d.revision&&x.catalogRevision===d.catalogRevision&&x.epoch===context.epoch&&x.saveRevision===context.saveRevision;
 const schools=visibleSchools.filter(s=>id(s?.id)&&typeof s.name==='string'&&['magic','combat','craft'].includes(s.kind)&&['resolved','missing-asset'].includes(registry.resolveSchool(s.id,s.kind).status)).map(s=>({id:s.id,name:s.name.slice(0,100),kind:s.kind}));
 const schoolById=new Map(schools.map(s=>[s.id,s]));
 const mentors=new Map(visibleMentors.filter(m=>id(m?.id)&&typeof m.name==='string').map(m=>[m.id,m.name.slice(0,100)]));
 const own=discoveries.filter(d=>d?.ownerId===owner);
 const verifiedPermissions=context.hostReady===true?permissions.filter(p=>p.verified===true&&own.some(d=>stamp(p,d))):[];
 const rows=buildInventorum({actorId:owner,discoveries:own,registry,personalPermissions:verifiedPermissions,officialAssets,masteryReserves});
 const records=rows.map(row=>{
  const d=own.find(x=>x.id===row.id),school=schoolById.get(d.draft.primarySchoolId),known=school&&school.kind===d.draft.schoolKind;
  const schoolRow=known?registry.resolveSchool(school.id,school.kind):null;
  const plan=researchPlans.find(p=>p.verified===true&&stamp(p,d))?.plan;
  const planView=plan?.ownerId===owner&&plan.discoveryId===d.id&&plan.discoveryRevision===d.revision&&plan.catalogRevision===d.catalogRevision?visibleResearchPlan(plan):null;
  const grants=actionGrants.find(g=>g.verified===true&&stamp(g,d));
  const options=questionOptions.find(p=>p.verified===true&&stamp(p,d));
  const choices=options&&d.catalogRevision===context.catalogRevision?playerQuestionOptions(d,registry,options):[];
  const proposal=projectProposalView({context,state:d,rows:proposalRows,preview:proposalPreviews.find(p=>p?.discoveryId===d.id)});
  const actions=context.hostReady===true&&Array.isArray(grants?.actions)?(allowed[d.stage]??[]).filter(a=>grants.actions.includes(a)&&(d.catalogRevision===context.catalogRevision||['revise','reopenInnovation'].includes(a))&&(a!=='answer'||choices.some(c=>c.choices.length))&&(a!=='queueProposal'||proposal?.status==='preview')&&(a!=='confirmSubmission'||proposal?.status==='sent')):[];
  // Never send raw assessment reasons, operation parameters, proof, private
  // issue binding, or an undiscovered mentor's identity to the browser.
  const assessment=d.assessment;
  const quality=row.score!==null&&assessment?.discoveryRevision===d.revision&&assessment.catalogRevision===context.catalogRevision?{
    score:row.score,criteria:(assessment.criteria??[]).map(c=>({key:c.key,weight:c.weight,points:c.points})),checks:(assessment.checks??[]).map(c=>({key:c.key,status:c.status}))
  }:null;
  return {id:row.id,title:row.title,kind:row.kind,stage:row.stage,stageLabel:row.stageLabel,revision:row.revision,stale:row.stale,score:row.score,experimental:row.experimental,official:row.official,masteryReserve:row.masteryReserve,
   intent:d.draft.intent,schoolId:known?school.id:null,schoolName:known?school.name:null,assetId:known?row.assetId:null,mentorNames:[...(schoolRow?.mentorIds??[])].filter(x=>mentors.has(x)).map(x=>mentors.get(x)),
   questions:questions(d.draft,registry).filter(q=>q.owner==='player').map(q=>({field:q.field,reason:q.reason,choices:choices.find(c=>c.field===q.field)?.choices??[]})),research:planView?{...planView,tasks:planView.tasks.map(t=>{const {mentorId,...rest}=t;return {...rest,mentorName:mentors.get(mentorId)??null}})}:null,quality,proposal,actions};
 });
 return copy({runId:context.runId,saveRevision:context.saveRevision,catalogRevision:context.catalogRevision,hostReady:context.hostReady===true,canCreate:context.hostReady===true&&context.canCreate===true,schools,records});
}
export function createDiscoveryReadService({authenticate,loadScreen}){
 check(typeof authenticate==='function'&&typeof loadScreen==='function','SCREEN_PORTS');
 return async session=>{
  const actor=await authenticate(session);check(actor&&id(actor.actorId),'AUTH');
  const input=await loadScreen(actor);
  check(input?.context?.ownerId===actor.actorId,'SCREEN_OWNER');
  return buildDiscoveryScreen(input);
 };
}
export function makePlayerCommand(screen,{type,requestId,discoveryId,draft,answer}){
 check(screen?.hostReady===true&&revision(screen.saveRevision)&&id(requestId)&&id(discoveryId),'COMMAND_UNAVAILABLE');
 if(type==='create')check(screen.canCreate===true&&!screen.records.some(r=>r.id===discoveryId),'CREATE_UNAVAILABLE');
 else check(screen.records.some(r=>r.id===discoveryId&&r.actions.includes(type)),'ACTION_UNAVAILABLE');
 const command={type,requestId,discoveryId,expectedSaveRevision:screen.saveRevision,expectedRunId:screen.runId};
 if(type==='create'||type==='revise')command.draft=validateDraft(draft);
 else check(draft===undefined,'UNEXPECTED_DRAFT');
 if(type==='queueProposal'){
  const p=screen.records.find(r=>r.id===discoveryId)?.proposal;
  check(p?.status==='preview'&&typeof p.publicPreviewDigest==='string'&&/^[a-f0-9]{64}$/.test(p.publicPreviewDigest),'PUBLIC_PREVIEW_UNAVAILABLE');
  command.publicPreviewDigest=p.publicPreviewDigest;
 }
 if(type==='answer'){
  const q=screen.records.find(r=>r.id===discoveryId)?.questions.find(q=>q.field===answer?.field);
  check(q?.choices.some(c=>c.id===answer.choiceId),'CHOICE_UNAVAILABLE');
  command.answer={field:answer.field,choiceId:answer.choiceId};
 }else check(answer===undefined,'UNEXPECTED_ANSWER');
 return command;
}
