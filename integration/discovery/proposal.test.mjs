import {test} from 'node:test';
import assert from 'node:assert/strict';
import {conceptGates,routeProposal,preparePublicProposal} from './proposal.mjs';
function cases({conceptGates,routeProposal,preparePublicProposal},a){
 const state={id:"D1",ownerId:"P1",revision:1,catalogRevision:"r1",stage:"review_ready",draft:{primarySchoolId:"water",schoolKind:"magic",profile:{operations:[{capabilityId:"force"}]}}};
 const registry={complete:true,sourceRevision:"r1",resolveSchool:()=>({status:"resolved"}),checkCapabilities:()=>({ready:true,results:[{id:"force",status:"implemented"}]})};
 const future={...registry,checkCapabilities:()=>({ready:false,results:[{id:"force",status:"planned"}]})};
 const stamp={discoveryRevision:1,catalogRevision:"r1"};
 const proof={...stamp,discoveryId:"D1",ownerId:"P1",researchComplete:true,duplicateReviewPassed:true};
 const base={state,registry,proof,assessment:{...stamp,readyForReview:true,score:92},balance:{...stamp,status:"within-configured-bounds"},simulation:{...stamp,status:"passed"},conceptChecks:{...stamp,gates:Object.fromEntries(conceptGates.map(k=>[k,"pass"]))}};
 const route=(extra={})=>routeProposal({...base,...extra});
 const content={title:"Hydroklinge",summary:"Neue Spielmechanik",school:"Wasser",mechanics:["Wirkung"],requirements:["Adapter"],openQuestions:["Grenzen"],acceptanceCriteria:["Test"],visualRequirements:[]};
 const policy={enabled:true,repository:"Kuiki86/Valcrest"};
 const pub=(r=route())=>({route:r,publicId:"DISC-01",publicContent:content,policy});
 function approved(r=route()){
  const x=pub(r),concept=r.category==="innovation-proposal";
  const payload={schemaVersion:1,publicId:x.publicId,category:r.category,playability:concept?"not-playable":"existing-engines-validated",simulation:concept?"not-fully-simulatable":"passed",balance:concept?"not-finalized":"validated",score:concept?null:r.score,missingCapabilities:[...r.missingCapabilities].sort(),content};
  return {...x,review:{publicPayload:JSON.stringify(payload),consent:true,privacyPassed:true,deduplicated:true,rateLimitPassed:true,dedupeKey:"public-mechanism-1"}};
 }
 return [
 ["implementation routing",()=>a.equal(route().category,"implementation-proposal")],
 ["innovation routing",()=>a.equal(route({registry:future}).category,"innovation-proposal")],
 ["innovation not playable",()=>a.equal(route({registry:future}).playable,false)],
 ["innovation no fictional score",()=>a.equal(route({registry:future}).score,null)],
 ["innovation missing capability listed",()=>a.equal(route({registry:future}).missingCapabilities[0],"force")],
 ["missing simulation does not pass implementation",()=>a.equal(route({simulation:null}).status,"blocked")],
 ["low score blocked",()=>a.equal(route({assessment:{...base.assessment,score:84}}).status,"blocked")],
 ["missing balance blocked",()=>a.equal(route({balance:null}).status,"blocked")],
 ["stale assessment blocked",()=>a.equal(route({assessment:{...base.assessment,discoveryRevision:0}}).status,"blocked")],
 ["incomplete catalog blocked",()=>a.equal(route({registry:{...registry,complete:false}}).status,"blocked")],
 ["duplicate review required",()=>a.equal(route({proof:{...proof,duplicateReviewPassed:false}}).status,"blocked")],
 ["wrong owner blocked",()=>a.equal(route({proof:{...proof,ownerId:"P2"}}).status,"blocked")],
 ["research required",()=>a.equal(route({proof:{...proof,researchComplete:false}}).status,"blocked")],
 ["concept review required",()=>a.equal(route({registry:future,conceptChecks:null}).status,"blocked")],
 ["failed concept gate blocked",()=>a.equal(route({registry:future,conceptChecks:{...base.conceptChecks,gates:{...base.conceptChecks.gates,plausibility:"fail"}}}).status,"blocked")],
 ["unknown capability blocked",()=>a.equal(route({registry:{...future,checkCapabilities:()=>({ready:false,results:[{id:"force",status:"unknown"}]})}}).status,"blocked")],
 ["public proposal exact review",()=>a.equal(preparePublicProposal(approved()).payload.category,"implementation-proposal")],
 ["public innovation explicit status",()=>a.equal(preparePublicProposal(approved(route({registry:future}))).payload.simulation,"not-fully-simulatable")],
 ["no owner id exported",()=>a.equal(JSON.stringify(preparePublicProposal(approved())).includes("P1"),false)],
 ["raw extra field rejected",()=>a.throws(()=>preparePublicProposal({...approved(),publicContent:{...content,rawChat:"private"}}))],
 ["consent required",()=>{const x=approved();a.throws(()=>preparePublicProposal({...x,review:{...x.review,consent:false}}))}],
 ["changed payload re-review required",()=>a.throws(()=>preparePublicProposal({...approved(),publicContent:{...content,title:"Changed"}}))],
 ["repository fixed",()=>a.throws(()=>preparePublicProposal({...approved(),policy:{...policy,repository:"other/repo"}}))],
 ["feature switch",()=>a.throws(()=>preparePublicProposal({...approved(),policy:{...policy,enabled:false}}))],
 ["dedup review required",()=>{const x=approved();a.throws(()=>preparePublicProposal({...x,review:{...x.review,deduplicated:false}}))}],
 ["rate limit required",()=>{const x=approved();a.throws(()=>preparePublicProposal({...x,review:{...x.review,rateLimitPassed:false}}))}]
 ];
}
for(const [name,fn] of cases({conceptGates,routeProposal,preparePublicProposal},assert)) test(name,fn);
