import {createDiscovery,reviseDiscovery,questions,resolveSchool,compareNovelty} from './discovery.mjs';
import {assessQuality} from './quality.mjs';
import {routeProposal,preparePublicProposal} from './proposal.mjs';
import {recordSubmission,reopenInnovation,recordInnovationDecision,recordApproval,finalizeMigration} from './integration.mjs';
import {evaluateExperimental} from './experimental.mjs';
import {enqueue} from './outbox.mjs';
import {answerPlayerQuestion} from './questions-bridge.mjs';
import {bindResearchAssignment} from './research-bridge.mjs';

const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const copy=x=>JSON.parse(JSON.stringify(x));
const stamp=(x,s)=>x&&x.discoveryId===s.id&&x.ownerId===s.ownerId&&x.discoveryRevision===s.revision&&x.catalogRevision===s.catalogRevision;
const require=(ok,code)=>{if(!ok)throw Error(code);};
const commands=new Set(['create','revise','answer','classify','startResearch','researchComplete','balanceComplete','simulationComplete','review','queueProposal','confirmSubmission','developerDecision','finalizeMigration','reopenInnovation','grantExperiment']);
// Trusted host composition only. Proofs, registries, policies and receipts must be
// obtained from server adapters, not request payloads. Stage changes use save CAS.
export function advanceDiscovery(state,action,ctx){
 require(state?.schemaVersion===1&&id(state.id)&&id(state.ownerId)&&ctx?.actorId===state.ownerId&&action?.expectedRevision===state.revision,'IDENTITY_OR_REVISION');
 require(ctx.registry?.sourceRevision===state.catalogRevision,'CATALOG_CHANGED');
 const next=copy(state),proof=ctx.proof,steps={
  classify:['candidate'], startResearch:['classified'], researchComplete:['researching'],
  balanceComplete:['balancing'], simulationComplete:['balancing'], review:['simulated']
 };
 require(steps[action.type]?.includes(state.stage),'INVALID_STAGE');
 if(action.type==='classify'){
  const school=resolveSchool(state.draft,ctx.registry);
  require(['resolved','missing-asset'].includes(school.status)&&school.secondary.every(s=>['resolved','missing-asset'].includes(s.status)),'SCHOOL');
  next.stage='classified';
 }else if(action.type==='startResearch'){
  // Backward-compatible legacy workflow can remain uninstalled; the native
  // workshop only accepts a plan explicitly provided by trusted host evidence.
  if(ctx.researchAssignment!==undefined||ctx.researchCatalog!==undefined||ctx.researchAccess!==undefined){
   next.researchAssignment=bindResearchAssignment({state,registry:ctx.registry,assignment:ctx.researchAssignment,catalog:ctx.researchCatalog,access:ctx.researchAccess,
    context:{ownerId:ctx.actorId,runId:ctx.runId,epoch:ctx.epoch,saveRevision:ctx.saveRevision}});
  }else delete next.researchAssignment;
  next.stage='researching';
 }else if(action.type==='researchComplete'){
  require(stamp(proof,state)&&proof.researchComplete===true&&Array.isArray(ctx.researchEvidence)&&ctx.researchEvidence.length>0&&ctx.researchEvidence.every(e=>stamp(e,state)&&id(e.completionId)&&e.success===true),'RESEARCH');
  require(new Set(ctx.researchEvidence.map(e=>e.completionId)).size===ctx.researchEvidence.length,'DUPLICATE_RESEARCH');
  next.researchEvidence=ctx.researchEvidence.map(e=>({completionId:e.completionId,discoveryRevision:e.discoveryRevision,catalogRevision:e.catalogRevision}));
  next.stage='balancing';
 }else if(action.type==='balanceComplete'){
  require(stamp(proof,state)&&proof.researchComplete===true&&ctx.balance?.discoveryRevision===state.revision&&ctx.balance.catalogRevision===state.catalogRevision&&ctx.balance.status==='within-configured-bounds','BALANCE');
  next.balance=copy(ctx.balance);
 }else if(action.type==='simulationComplete'){
  require(stamp(proof,state)&&proof.researchComplete===true&&proof.hostExecutionValidated===true&&ctx.balance?.discoveryRevision===state.revision&&ctx.balance.catalogRevision===state.catalogRevision&&ctx.balance.status==='within-configured-bounds','BALANCE');
  require(ctx.simulation?.discoveryRevision===state.revision&&ctx.simulation.catalogRevision===state.catalogRevision&&ctx.simulation.status==='passed'&&proof.simulationPassed===true,'SIMULATION');
  require(questions(state.draft,ctx.registry).length===0,'OPEN_QUESTIONS');
  next.balance=copy(ctx.balance);next.simulation=copy(ctx.simulation);next.stage='simulated';
 }else if(action.type==='review'){
  require(stamp(proof,state)&&proof.researchComplete===true&&proof.duplicateReviewPassed===true&&proof.hostExecutionValidated===true&&proof.safetyPassed===true,'REVIEW_PROOF');
  require(questions(state.draft,ctx.registry).length===0,'OPEN_QUESTIONS');
  const assessment=assessQuality(state,ctx.evidence,ctx.gateEvidence,ctx.registry.sourceRevision);
  require(assessment.readyForReview===true,'QUALITY');
  const candidate={...next,stage:'review_ready',assessment};
  const route=routeProposal({state:candidate,registry:ctx.registry,proof,assessment,balance:ctx.balance,simulation:ctx.simulation});
  require(route.status==='eligible'&&route.category==='implementation-proposal','IMPLEMENTATION_REVIEW');
  next.stage='review_ready';next.assessment=assessment;
 }
 return next;
}
export function inspectDiscovery(state,ctx){
 const novelty=ctx.spellCatalog?compareNovelty(state.draft,ctx.spellCatalog):{status:'unknown',matches:[]};
 const assessment=ctx.evidence&&ctx.gateEvidence?assessQuality(state,ctx.evidence,ctx.gateEvidence,ctx.registry.sourceRevision):null;
 const route=ctx.proof?routeProposal({state,registry:ctx.registry,proof:ctx.proof,assessment,balance:ctx.balance,simulation:ctx.simulation,conceptChecks:ctx.conceptChecks}):{status:'blocked',reason:'missing-proof'};
 return {school:resolveSchool(state.draft,ctx.registry),questions:questions(state.draft,ctx.registry),novelty,assessment,route};
}
// Commands contain only player-editable draft or action selector. Server owns
// all evidence and admin authority. Host writes the existing save atomically.
export function createDiscoveryService({authenticate,read,commit,verifyPublicPreview}){
 require([authenticate,read,commit].every(f=>typeof f==='function'),'HOST_PORTS');
 async function execute(session,input){
  // Capture the validated command before awaiting external ports.
  const command=copy(input??null);
  require(command&&commands.has(command.type)&&id(command.requestId)&&id(command.discoveryId)&&Number.isSafeInteger(command.expectedSaveRevision)&&command.expectedSaveRevision>=0,'COMMAND');
  const fields=['requestId','discoveryId','expectedSaveRevision','expectedRunId','type','draft','answer','publicPreviewDigest'];
  require(Object.keys(command).every(k=>fields.includes(k))&&(['create','revise'].includes(command.type)?!!command.draft:!Object.hasOwn(command,'draft'))&&(command.type==='answer'?command.answer&&Object.keys(command.answer).length===2&&Object.keys(command.answer).every(k=>['field','choiceId'].includes(k))&&id(command.answer.field)&&id(command.answer.choiceId):!Object.hasOwn(command,'answer')),'COMMAND_FIELDS');
  require(command.type==='queueProposal'?(!Object.hasOwn(command,'publicPreviewDigest')&&typeof verifyPublicPreview!=='function'||typeof command.publicPreviewDigest==='string'&&/^[a-f0-9]{64}$/.test(command.publicPreviewDigest)):!Object.hasOwn(command,'publicPreviewDigest'),'PUBLIC_PREVIEW_COMMAND');
  require(!Object.hasOwn(command,'expectedRunId')||id(command.expectedRunId),'RUN_ID');
  const actor=await authenticate(session);
  require(actor&&id(actor.actorId),'AUTH');
  const ctx=await read(actor,command.discoveryId,command.requestId);
  const admin=command.type==='developerDecision';
  require(ctx?.principalId===actor.actorId&&id(ctx.actorId)&&(!admin?ctx.actorId===actor.actorId:actor.roles?.includes('discovery-admin')&&ctx.adminAuthorized===true)&&Number.isSafeInteger(ctx.saveRevision)&&ctx.saveRevision>=0&&Number.isSafeInteger(ctx.epoch)&&ctx.epoch>=0,'HOST_CONTEXT');
  require((ctx.requireRunBinding!==true&&!Object.hasOwn(command,'expectedRunId'))||command.expectedRunId===ctx.runId,'SAVE_RUN_CHANGED');
  const signature=JSON.stringify([command.type,command.discoveryId,command.expectedSaveRevision,command.draft??null,...(command.type==='answer'?[command.answer]:[]),...(Object.hasOwn(command,'expectedRunId')?[command.expectedRunId]:[]),...(Object.hasOwn(command,'publicPreviewDigest')?[command.publicPreviewDigest]:[])]);
  if(ctx.priorReceipt){require(ctx.priorReceipt.signature===signature&&ctx.priorReceipt.principalId===actor.actorId&&ctx.priorReceipt.ownerId===ctx.actorId&&ctx.priorReceipt.discoveryId===command.discoveryId&&ctx.priorReceipt.requestId===command.requestId&&ctx.priorReceipt.runId===(ctx.runId??null),'REQUEST_REUSED');return {replayed:true,receipt:copy(ctx.priorReceipt)};}
  require(ctx.saveRevision===command.expectedSaveRevision,'STALE_SAVE');
  let state=ctx.state,extra={};
  if(command.type==='create'){
   require(!state,'EXISTING_DISCOVERY');
   state=createDiscovery({discoveryId:command.discoveryId,ownerId:actor.actorId,draft:command.draft,catalogRevision:ctx.registry.sourceRevision});
  }else{
   require(state?.id===command.discoveryId&&state.ownerId===ctx.actorId,'OWNER');
   if(command.type==='revise'){
    require(!ctx.pendingProposal,'PROPOSAL_ALREADY_PENDING');
    require(ctx.entitlementExists!==true,'EXPERIMENT_REVOCATION_REQUIRED');
    state=reviseDiscovery(state,{actorId:actor.actorId,expectedRevision:state.revision,draft:command.draft,catalogRevision:ctx.registry.sourceRevision});
    delete state.balance;
   }else if(command.type==='answer'){
    require(!ctx.pendingProposal,'PROPOSAL_ALREADY_PENDING');
    require(ctx.entitlementExists!==true,'EXPERIMENT_REVOCATION_REQUIRED');
    require(ctx.questionOptions?.saveRevision===ctx.saveRevision&&ctx.questionOptions?.epoch===ctx.epoch,'STALE_QUESTION_OPTIONS');
    state=answerPlayerQuestion(state,{actorId:actor.actorId,expectedRevision:state.revision,field:command.answer.field,choiceId:command.answer.choiceId},ctx.registry,ctx.questionOptions);
   }else if(command.type==='queueProposal'){
    require(!ctx.pendingProposal,'PROPOSAL_ALREADY_PENDING');
    const view=inspectDiscovery(state,ctx);
    require(view.route.status==='eligible','PROPOSAL_INELIGIBLE');
    const proposal=preparePublicProposal({route:view.route,publicId:ctx.publicId,publicContent:ctx.publicContent,review:ctx.publicReview,policy:ctx.gatewayPolicy});
    if(typeof verifyPublicPreview==='function')require(verifyPublicPreview(command.publicPreviewDigest,proposal.payload)===true,'PUBLIC_PREVIEW_CHANGED');
    extra.outbox=enqueue(proposal);
    extra.privateBinding={discoveryId:state.id,ownerId:state.ownerId,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,publicId:proposal.payload.publicId,category:proposal.category,idempotencyKey:proposal.idempotencyKey};
   }else if(command.type==='confirmSubmission'){
    state=recordSubmission(state,{expectedRevision:state.revision,privateBinding:ctx.privateBinding,outbox:ctx.outbox}).discovery;
   }else if(command.type==='developerDecision'){
    require(actor.roles?.includes('discovery-admin')&&ctx.developerDecision?.confirmed===true,'ADMIN_REQUIRED');
    state=state.submission?.category==='innovation-proposal'?recordInnovationDecision(state,{expectedRevision:state.revision,developerDecision:ctx.developerDecision}):recordApproval(state,{expectedRevision:state.revision,developerDecision:ctx.developerDecision,official:ctx.official});
   }else if(command.type==='finalizeMigration'){
    require(ctx.migrationBinding&&ctx.hostMigrationResult,'MIGRATION_RECEIPT_REQUIRED');
    state=finalizeMigration(state,ctx.migrationBinding,ctx.hostMigrationResult).discovery;
   }else if(command.type==='reopenInnovation'){
    state=reopenInnovation(state,{expectedRevision:state.revision,registry:ctx.registry,authorization:ctx.innovationDeployment});
   }else if(command.type==='grantExperiment'){
    const grant=evaluateExperimental(state,ctx.registry,ctx.proof,ctx.experimentalPolicy);
    require(grant.allowed&&ctx.entitlementExists!==true,'EXPERIMENT_BLOCKED');
    extra.entitlement=grant.entitlement;
   }else{
    state=advanceDiscovery(state,{type:command.type,expectedRevision:state.revision},ctx);
   }
  }
  const receipt={signature,principalId:actor.actorId,ownerId:ctx.actorId,runId:ctx.runId??null,requestId:command.requestId,discoveryId:state.id,stage:state.stage,discoveryRevision:state.revision,saveRevision:ctx.saveRevision+1};
  require(Number.isSafeInteger(receipt.saveRevision),'REVISION_OVERFLOW');
  require(await commit({actorId:ctx.actorId,principalId:actor.actorId,runId:ctx.runId??null,epoch:ctx.epoch,expectedRevision:ctx.saveRevision,revision:receipt.saveRevision,state,receipt,...extra})===true,'CAS_CONFLICT');
  return {replayed:false,receipt:copy(receipt)};
 }
 return Object.freeze({execute});
}
