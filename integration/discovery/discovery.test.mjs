import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
import {createDiscovery,reviseDiscovery,validateDraft,resolveSchool,questions,fingerprint,compareNovelty} from './discovery.mjs';
import {weights,gates,assessQuality} from './quality.mjs';
function cases({createRegistry,createDiscovery,reviseDiscovery,validateDraft,resolveSchool,questions,fingerprint,compareNovelty,weights,gates,assessQuality},a){
 const registry=createRegistry({version:"0.1",sourceRevision:"r1",complete:true,schools:[{id:"water",kind:"magic",assetId:"water.icon",mentorIds:["m1"]},{id:"air",kind:"magic",assetId:"air.icon",mentorIds:["m2"]},{id:"sword",kind:"combat",assetId:null,mentorIds:[]}],capabilities:[{id:"force",status:"implemented"},{id:"heat",status:"prototype"}]});
 const draft={kind:"fusion",title:"Test",intent:"Eine andere Wirkung",schoolKind:"magic",primarySchoolId:"water",secondarySchoolIds:["air"],coreRoles:["001","002"],profile:{trigger:"cast",target:"enemy",operations:[{capabilityId:"force",operationId:"push"}],contexts:["combat"],counterIds:["block"],limits:{range:4},resourceCosts:{mana:3},scalingId:"rank"}};
 const make=()=>createDiscovery({discoveryId:"D1",ownerId:"P1",catalogRevision:"r1",draft});
 const evidence=(extra)=>({evidenceId:"E1",source:"rule",discoveryRevision:0,catalogRevision:"r1",reason:"Fixture evidence",...extra});
 const scores=()=>Object.fromEntries(Object.keys(weights).map(k=>[k,evidence({rating:4})]));
 const checks=()=>Object.fromEntries(gates.map(k=>[k,evidence({status:"pass"})]));
 const cat=(entries,complete=true)=>({revision:"r1",complete,entries});
 return [
 ["draft created with revision 0",()=>a.equal(make().revision,0)],
 ["original inputs untouched",()=>{const s=make();s.draft.profile.limits.range=2;a.equal(draft.profile.limits.range,4)}],
 ["unauthorized revision rejected",()=>a.throws(()=>reviseDiscovery(make(),{actorId:"P2",expectedRevision:0,draft,catalogRevision:"r1"}))],
 ["stale revision rejected",()=>a.throws(()=>reviseDiscovery(make(),{actorId:"P1",expectedRevision:1,draft,catalogRevision:"r1"}))],
 ["revision invalidates stale evidence",()=>{const s=make();s.assessment={score:99};s.simulation={ok:true};s.researchEvidence=["E1"];const n=reviseDiscovery(s,{actorId:"P1",expectedRevision:0,draft,catalogRevision:"r2"});a.equal(n.revision,1);a.equal(n.assessment,null);a.equal(n.simulation,null);a.equal(n.researchEvidence.length,0);a.equal(s.assessment.score,99)}],
 ["submitted cannot be edited",()=>a.throws(()=>reviseDiscovery({...make(),stage:"submitted"},{actorId:"P1",expectedRevision:0,draft,catalogRevision:"r1"}))],
 ["invalid type",()=>a.throws(()=>validateDraft({...draft,kind:"unknown"}))],
 ["extra fields rejected",()=>a.throws(()=>validateDraft({...draft,approval:true}))],
 ["invalid number rejected",()=>a.throws(()=>validateDraft({...draft,profile:{...draft.profile,resourceCosts:{mana:-1}}}))],
 ["school first",()=>a.equal(questions({kind:"core",title:"X",intent:"Y"},registry)[0].field,"primarySchoolId")],
 ["primary asset retained",()=>a.equal(resolveSchool(draft,registry).assetId,"water.icon")],
 ["both mentors",()=>a.equal(resolveSchool(draft,registry).mentorIds.length,2)],
 ["complete questions",()=>a.equal(questions(draft,registry).length,0)],
 ["unknown school flagged",()=>a.equal(questions({...draft,primarySchoolId:"missing"},registry)[0].owner,"host")],
 ["prototype requirement flagged",()=>a.equal(questions({...draft,profile:{...draft.profile,operations:[{capabilityId:"heat",operationId:"burn"}]}},registry).some(x=>x.field==="capability:heat"),true)],
 ["missing asset no quality question",()=>a.equal(questions({kind:"tactic",title:"X",intent:"Y",schoolKind:"combat",primarySchoolId:"sword",profile:draft.profile},registry).some(x=>x.field==="primarySchoolId"),false)],
 ["same pair reversed same mechanism",()=>a.equal(fingerprint(draft),fingerprint({...draft,coreRoles:["002","001"]}))],
 ["different effect same pair",()=>a.equal(compareNovelty(draft,cat([{id:"X",draft:{...draft,profile:{...draft.profile,operations:[{capabilityId:"force",operationId:"pull"}]}}}])).status,"same-pair-distinct-effect")],
 ["name does not bypass matching",()=>a.equal(compareNovelty({...draft,title:"other"},cat([{id:"X",draft}])).status,"same-mechanism-review")],
 ["changed cost does not bypass matching",()=>a.equal(fingerprint(draft),fingerprint({...draft,profile:{...draft.profile,resourceCosts:{mana:30}}}))],
 ["incomplete catalog not novel",()=>a.equal(compareNovelty(draft,cat([],false)).status,"unknown")],
 ["unmapped catalog not novel",()=>a.equal(compareNovelty(draft,cat([{id:"legacy"}])).status,"unknown")],
 ["missing profile not novel",()=>a.equal(compareNovelty({kind:"core"},cat([])).status,"unknown")],
 ["known untyped pair is returned for review without inventing novelty",()=>{const v=compareNovelty(draft,cat([{id:"pair:001:002",coreRoles:["001","002"],draft:null},{id:"pair:001:002:ALT-001",coreRoles:["002","001"],draft:null},{id:"other",coreRoles:["001","003"]}],false));a.equal(v.status,"unknown");a.deepEqual(v.untypedRelated,["pair:001:002","pair:001:002:ALT-001"]);a.deepEqual(v.matches,[])}],
 ["invalid imported profile stays unmapped",()=>{const v=compareNovelty(draft,cat([{id:"bad",coreRoles:["001","002"],draft:{profile:{trigger:"cast",target:"enemy",operations:"bad",contexts:["combat"]}}}]));a.equal(v.status,"unknown");a.deepEqual(v.untypedRelated,["bad"])}],
 ["duplicate imported effect identity rejected",()=>a.throws(()=>compareNovelty(draft,cat([{id:"X",draft},{id:"X",draft}])) )],
 ["weights total 100",()=>a.equal(Object.values(weights).reduce((x,y)=>x+y,0),100)],
 ["fully rated 100",()=>a.equal(assessQuality(make(),scores(),checks(),"r1").score,100)],
 ["all gates pass",()=>a.equal(assessQuality(make(),scores(),checks(),"r1").readyForReview,true)],
 ["missing evidence blocks",()=>{const s=scores();delete s.balance;a.equal(assessQuality(make(),s,checks(),"r1").score,null)}],
 ["missing gate blocks",()=>{const g=checks();delete g.privacy;a.equal(assessQuality(make(),scores(),g,"r1").readyForReview,false)}],
 ["failed gate blocks perfect score",()=>a.equal(assessQuality(make(),scores(),{...checks(),exploit:evidence({status:"fail"})},"r1").readyForReview,false)],
 ["stale catalog blocks",()=>a.equal(assessQuality(make(),scores(),checks(),"r2").readyForReview,false)],
 ["stale discovery revision blocks",()=>a.equal(assessQuality({...make(),revision:1},scores(),checks(),"r1").score,null)],
 ["untrusted source not evidence",()=>a.equal(assessQuality(make(),{...scores(),balance:evidence({rating:4,source:"dm"})},checks(),"r1").score,null)],
 ["bad rating not evidence",()=>a.equal(assessQuality(make(),{...scores(),balance:evidence({rating:5})},checks(),"r1").score,null)],
 ["75 insufficient for issue",()=>{const s=Object.fromEntries(Object.keys(weights).map(k=>[k,evidence({rating:3})]));const v=assessQuality(make(),s,checks(),"r1");a.equal(v.score,75);a.equal(v.readyForReview,false)}]
 ];
}
for(const [name,fn] of cases({createRegistry,createDiscovery,reviseDiscovery,validateDraft,resolveSchool,questions,fingerprint,compareNovelty,weights,gates,assessQuality},assert)) test(name,fn);
