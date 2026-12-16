import {planDiscoveryResearch,assessDiscoveryResearch} from './research-bridge.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const check=(x,c)=>{if(!x)throw Error(c);};
const copy=x=>JSON.parse(JSON.stringify(x));
export function prepareResearchLaunch({actorId,request,context,state,registry,assignment,catalog,access}){
 check(request&&Object.keys(request).every(k=>['discoveryId','planId','assignmentId','expectedSaveRevision','expectedRunId','requestId'].includes(k))&&[request.discoveryId,request.planId,request.assignmentId,request.expectedRunId,request.requestId].every(id),'LAUNCH_REQUEST');
 check(context?.verified===true&&context.ownerId===actorId&&context.runId===request.expectedRunId&&context.saveRevision===request.expectedSaveRevision&&Number.isSafeInteger(context.saveRevision)&&context.saveRevision>=0&&Number.isSafeInteger(context.epoch)&&context.epoch>=0&&context.mode==='world'&&context.hostReady===true,'LAUNCH_CONTEXT');
 check(state?.ownerId===actorId&&state.id===request.discoveryId&&state.stage==='researching'&&state.catalogRevision===context.catalogRevision,'LAUNCH_STATE');
 const plan=planDiscoveryResearch({state,registry,assignment,catalog,access});
 check(plan.planId===request.planId,'LAUNCH_PLAN');
 const task=plan.tasks.find(t=>t.assignmentId===request.assignmentId);
 check(task?.status==='available'&&task.executable===true,'TASK_UNAVAILABLE');
 return {requestId:request.requestId,actorId,runId:context.runId,expectedSaveRevision:context.saveRevision,epoch:context.epoch,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,planId:plan.planId,researchCatalogRevision:plan.researchCatalogRevision,assignmentId:task.assignmentId,taskId:task.taskId,learningGoal:task.learningGoal,effectId:task.effectId,researchRevision:task.researchRevision};
}
// The existing workshop host owns puzzle selection, seed, resource costs,
// persistence, access recheck and idempotent launch. This never solves a puzzle.
export function createResearchLaunchService({authenticate,load,launchExisting}){
 check([authenticate,load,launchExisting].every(f=>typeof f==='function'),'LAUNCH_PORTS');
 return async(session,input)=>{
  const request=copy(input??null);
  const actor=await authenticate(session);check(id(actor?.actorId),'AUTH');
  const data=await load(actor,request);
  const binding=prepareResearchLaunch({...data,actorId:actor.actorId,request});
  return launchExisting(session,binding);
 };
}
// Read-only evidence composition. A passed assignment is not a cast or a
// quality decision; only actual verified workshop completions enter workflow.
export function composeResearchEvidence({state,registry,assignment,catalog,access,records,verifyCompletion}){
 const plan=planDiscoveryResearch({state,registry,assignment,catalog,access});
 const result=assessDiscoveryResearch({state,plan,records,verifyCompletion});
 return {plan,result,proof:{ownerId:state.ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,researchComplete:result.researchComplete},researchEvidence:result.evidence};
}
