'use strict';
// Maintainer-only design review. This module is NOT a spell registry, cast route,
// save migration or player-facing unlock. It reconciles the plan with the
// existing installed registry instead of permitting a duplicate canon.
const {strict:A}=require('node:assert');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const registry=require('./valcrest_spellcraft_work/registry.json');
const {install}=require('./valcrest_spellcraft_work/fusion_profiles.js');
const plan=require('./NATIVE_COMPLETION_RANK_V_REVIEW.json');
function verify({verifySourcePins=true}={}){
 const source=structuredClone(registry);install(source);
 const expected=new Map();
 for(const [kind,list] of Object.entries({core:source.cores,classic:source.legacyElementFusions,fusion:source.pairs}))
  for(const s of list){A.ok(!expected.has(s.id));expected.set(s.id,{kind,s});}
 A.equal(expected.size,203);
 A.equal(plan.policy,'REVIEW_ONLY_NOT_RUNTIME');A.equal(plan.researchTierVAllowed,true);A.equal(plan.spellRankVAllowed,false);
 A.equal(plan.rankVProgression.requiredLevel,25);A.equal(plan.rankVProgression.requiresCoreSpecificMasterExam,true);A.equal(plan.rankVProgression.rankVRuntimeEnabled,false);
 const seen=new Set(),counts={profiles:0,missingNative:0,missingCores:0,missingFusionRoutes:0,rankVReview:0};
 for(const p of plan.profiles){
  const original=expected.get(p.id);A.ok(original&&!seen.has(p.id),p.id);seen.add(p.id);
  const {kind,s}=original;A.equal(p.kind,kind,p.id);A.equal(p.name,s.name,p.id);
  A.deepEqual(new Set(p.roles),new Set(kind==='fusion'?s.cores:kind==='classic'?s.elements:[]),p.id);
  if(kind==='core'){A.equal(p.mana,s.mana??null,p.id);A.deepEqual(p.requirements,s.requirements??[],p.id);A.equal(p.minCharacterLevel,s.minCharacterLevel??null,p.id);}
  A.equal(p.rankV.runtimeEnabled,false,p.id);A.equal(p.rankV.status,'OWNER_REVIEW_REQUIRED',p.id);
  counts.profiles++;counts.rankVReview++;
  if(p.nativeState==='NATIVE_BINDING_OR_ROLE_MISSING'){
   A.ok(p.blockers.length>0,p.id);counts.missingNative++;
   if(kind==='core'){counts.missingCores++;A.equal(p.design.status,'OWNER_MECHANIC_APPROVED_RANK_V_PENDING');A.ok(p.design.approval,p.id);A.ok(p.design.nativePlan&&p.design.rankVOriginal&&p.design.sources.every(f=>Object.hasOwn(plan.sourceOriginalBlobs,f)),p.id);}
   else{A.equal(kind,'fusion');counts.missingFusionRoutes++;}
  }else A.equal(p.blockers.length,0,p.id);
 }
 A.equal(seen.size,expected.size);A.deepEqual(counts,plan.counts);
 if(verifySourcePins)for(const [file,sha] of Object.entries(plan.sourceOriginalBlobs)){
  const bytes=fs.readFileSync(path.join(__dirname,'valcrest_spellcraft_work',file));
  const actual=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  A.equal(actual,sha,file+' original source changed; re-audit instead of silently adopting new mechanics');
 }
 return counts;
}
if(require.main===module)console.log(JSON.stringify(verify()));
module.exports={verify};
