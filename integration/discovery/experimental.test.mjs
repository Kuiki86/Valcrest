import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evaluateExperimental,authorizeExperimentalUse} from './experimental.mjs';
function cases({evaluateExperimental,authorizeExperimentalUse},a){
 const state={id:"D1",ownerId:"P1",revision:2,catalogRevision:"r1",stage:"review_ready",draft:{primarySchoolId:"water",schoolKind:"magic",profile:{contexts:["combat","world"],operations:[{capabilityId:"force"}]}}};
 const registry={complete:true,sourceRevision:"r1",resolveSchool:()=>({status:"resolved",assetId:"water.icon"}),checkCapabilities:()=>({ready:true})};
 const proof={discoveryId:"D1",ownerId:"P1",discoveryRevision:2,catalogRevision:"r1",policyVersion:"p1",researchComplete:true,qualityPassed:true,balancePassed:true,simulationPassed:true,safetyPassed:true,hostExecutionValidated:true,profileId:"exp.D1.2",allowedModes:["combat","world"]};
 const policy={enabled:true,version:"p1",allowedModes:["combat","world"]};
 const evalIt=(s=state,r=registry,p=proof,y=policy)=>evaluateExperimental(s,r,p,y);
 const use=(extra={})=>authorizeExperimentalUse({state,registry,proof,policy,entitlement:evalIt().entitlement,actorId:"P1",mode:"combat",...extra});
 return [
 ["eligible personal",()=>a.equal(evalIt().allowed,true)],
 ["fallback school asset",()=>a.equal(evalIt().entitlement.fallbackAssetId,"water.icon")],
 ["normal combat permission",()=>a.equal(use().allowed,true)],
 ["normal world permission",()=>a.equal(use({mode:"world"}).allowed,true)],
 ["other owner blocked",()=>a.equal(use({actorId:"P2"}).allowed,false)],
 ["revoked blocked",()=>a.equal(use({revoked:true}).allowed,false)],
 ["new capability blocked",()=>a.equal(evalIt(state,{...registry,checkCapabilities:()=>({ready:false})}).allowed,false)],
 ["incomplete catalog blocked",()=>a.equal(evalIt(state,{...registry,complete:false}).allowed,false)],
 ["stale catalog blocked",()=>a.equal(evalIt(state,{...registry,sourceRevision:"r2"}).allowed,false)],
 ["edited discovery blocked",()=>a.equal(use({state:{...state,revision:3}}).allowed,false)],
 ["wrong proof owner",()=>a.equal(evalIt(state,registry,{...proof,ownerId:"P2"}).allowed,false)],
 ["other discovery proof",()=>a.equal(evalIt(state,registry,{...proof,discoveryId:"D2"}).allowed,false)],
 ["missing research",()=>a.equal(evalIt(state,registry,{...proof,researchComplete:false}).allowed,false)],
 ["missing quality",()=>a.equal(evalIt(state,registry,{...proof,qualityPassed:false}).allowed,false)],
 ["missing balance",()=>a.equal(evalIt(state,registry,{...proof,balancePassed:false}).allowed,false)],
 ["missing simulation",()=>a.equal(evalIt(state,registry,{...proof,simulationPassed:false}).allowed,false)],
 ["missing safety",()=>a.equal(evalIt(state,registry,{...proof,safetyPassed:false}).allowed,false)],
 ["missing execution adapter",()=>a.equal(evalIt(state,registry,{...proof,hostExecutionValidated:false}).allowed,false)],
 ["wrong stage",()=>a.equal(evalIt({...state,stage:"researching"}).allowed,false)],
 ["rejected stage",()=>a.equal(evalIt({...state,stage:"rejected"}).allowed,false)],
 ["feature disabled",()=>a.equal(evalIt(state,registry,proof,{...policy,enabled:false}).allowed,false)],
 ["changed policy",()=>a.equal(evalIt(state,registry,proof,{...policy,version:"p2"}).allowed,false)],
 ["mode disallowed",()=>a.equal(use({mode:"trade"}).allowed,false)],
 ["mode not in tested profile",()=>a.equal(evalIt({...state,draft:{...state.draft,profile:{...state.draft.profile,contexts:["combat"]}}}).allowed,false)],
 ["forged profile blocked",()=>a.equal(use({entitlement:{...evalIt().entitlement,profileId:"other"}}).allowed,false)],
 ["missing individual art no block",()=>a.equal(evalIt(state,{...registry,resolveSchool:()=>({status:"missing-asset",assetId:null})}).allowed,true)],
 ["unknown school blocked",()=>a.equal(evalIt(state,{...registry,resolveSchool:()=>({status:"unknown-school",assetId:null})}).allowed,false)]
 ];
}
for(const [name,fn] of cases({evaluateExperimental,authorizeExperimentalUse},assert)) test(name,fn);
