'use strict';
// Design-review gate only. No writes, unlocks, issue creation or runtime grants.
// The caller supplies suggestions, never acceptance or server-side state.
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),R=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json'),P=require('../NEXUS_ASSIGNMENT_POLICY.json');
const {requirements,sufficient}=require('./nexus-themed-alternative-review.cjs'),{allAspects,qualifySpec}=require('./nexus-themed-candidate-audit.cjs'),{generateThemedReview:gen}=require('./nexus-themed-review.cjs');
const seeds=[0,7,23],entries=new Map(R.entries.map(e=>[e.id,e])),aspectById=new Map(C.aspects.map(a=>[a.id,a]));
const plain=x=>x!==null&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const textOk=s=>typeof s==='string'&&s.trim().length>=20&&s.length<=2000;
const unique=a=>new Set(a).size===a.length;
const fields=new Set(['position','spec','lessonIds','learningGoal','limitation','scope']);
const specFields=new Set(['type','tier','aspects','chain','branch','alternate']);
function measures(p){
 const s=N.solve(p),a=s.solutions[0]??{};
 const options=Object.values(p.slots).map(x=>x.allowed.length);
 const validWrong=Object.entries(a).reduce((n,[k,v])=>n+p.slots[k].allowed.filter(x=>x!==v&&N.evaluate(p,{...a,[k]:x}).valid&&!N.evaluate(p,{...a,[k]:x}).ok).length,0);
 return {placements:s.minimum,targets:p.targets.length,required:p.requireSlots.length,optimal:p.optimal===true,advanced:p.advanced===true,
  routeChoice:new Set(s.solutions.map(x=>Object.keys(x).sort().join(';'))).size>1,budget:p.budget,budgetSlack:p.budget-s.minimum,
  slots:Object.keys(p.slots).length,optionCount:options.reduce((a,b)=>a+b,0),validWrong,solutions:s.solutions.length,causal:p.causal===true,cycle:p.cycle===true};
}
function inspectOne(e,proposal){
 const fail=(reason,extra={})=>({position:proposal?.position??null,status:'BLOCKED_REVIEW',reason,...extra});
 if(!plain(proposal)||Object.keys(proposal).some(k=>!fields.has(k))||!Number.isInteger(proposal.position)||proposal.position<1||proposal.position>e.tasks.length)return fail('INVALID_PROPOSAL_OR_POSITION');
 const original=e.tasks[proposal.position-1],s=proposal.spec,oldType=C.types.indexOf(original.type);
 if(!plain(s)||Object.keys(s).some(k=>!specFields.has(k))||!Number.isInteger(s.type)||s.type<0||s.type>=C.types.length||s.tier!==original.tier||s.tier<N.minTiers[s.type])return fail('TYPE_TIER_OR_SPEC_INVALID');
 if(!textOk(proposal.learningGoal)||!textOk(proposal.limitation)||!['NATIVE_EFFECT','FOUNDATION_OR_ANALOGY'].includes(proposal.scope))return fail('SEMANTIC_REVIEW_MISSING');
 if(!Array.isArray(proposal.lessonIds)||!proposal.lessonIds.length||!unique(proposal.lessonIds)||!proposal.lessonIds.every(x=>typeof x==='string'))return fail('LESSON_REFERENCES_INVALID');
 if(proposal.lessonIds.some(id=>!e.lessons.includes(id)))return fail('SEPARATE_LESSON_REVIEW_REQUIRED');
 if(!Array.isArray(s.aspects??s.chain)||(s.aspects??s.chain).length>12)return fail('TOPOLOGY_INVALID');
 const ids=allAspects(s);if(!ids.length||!ids.every(id=>typeof id==='string'&&aspectById.has(id)))return fail('NEW_ASPECT_REVIEW_REQUIRED');
 const disciplines=new Set(proposal.lessonIds.map(x=>x.split('-')[0]));
 if(ids.some(id=>!disciplines.has(aspectById.get(id).discipline)))return fail('SEPARATE_DISCIPLINE_REVIEW_REQUIRED');
 if(!qualifySpec(s))return fail('EXISTING_RELATION_OR_SOLVER_CHECK_FAILED');
 const bound=requirements(oldType,original.tier);
 const metrics=seeds.map(seed=>({seed,baseline:measures(N.generate(oldType,original.tier,seed)),candidate:measures(gen({...s,seed}))}));
 const lowerBoundsPassed=metrics.every(m=>sufficient(m.candidate,bound));
 const difficultyNotes=[];
 if(metrics.some(m=>m.candidate.budgetSlack>m.baseline.budgetSlack))difficultyNotes.push('BUDGET_SLACK_INCREASED_REVIEW');
 if(metrics.some(m=>m.candidate.budgetSlack<m.baseline.budgetSlack))difficultyNotes.push('BUDGET_SLACK_DECREASED_REVIEW');
 if(metrics.some(m=>m.candidate.optionCount<m.baseline.optionCount||m.candidate.validWrong<m.baseline.validWrong))difficultyNotes.push('FEWER_OPTIONS_OR_DISTRACTORS_REVIEW');
 if(metrics.some(m=>m.candidate.optionCount>m.baseline.optionCount||m.candidate.validWrong>m.baseline.validWrong))difficultyNotes.push('MORE_OPTIONS_OR_DISTRACTORS_REVIEW');
 if(metrics.some(m=>m.baseline.causal&&!m.candidate.causal))difficultyNotes.push('CAUSAL_EXERCISE_CHANGED_REVIEW_LEARNING_GOAL');
 if(metrics.some(m=>m.baseline.cycle&&!m.candidate.cycle))difficultyNotes.push('CYCLIC_EXERCISE_CHANGED_REVIEW_LEARNING_GOAL');
 const details={position:proposal.position,original:{...original},proposedType:C.types[s.type],tier:s.tier,scope:proposal.scope,lessonIds:[...proposal.lessonIds],metrics,difficultyNotes,lowerBoundsPassed,requiresIndividualSemanticAndDifficultyApproval:true};
 return lowerBoundsPassed?{...details,status:'TECHNICAL_CANDIDATE_REQUIRES_REVIEW'}:{...details,status:'BLOCKED_REVIEW',reason:'DIFFICULTY_LOWER_BOUND_LOST'};
}
function inspectProfile(effectId,proposals){
 const e=entries.get(effectId);
 if(!e||!P.scope.profileKinds.includes(e.kind))return {status:'BLOCKED_REVIEW',reason:'UNKNOWN_OR_OUT_OF_SCOPE_EFFECT',runtimeEligible:false};
 if(!Array.isArray(proposals)||proposals.length<1||proposals.length>e.tasks.length||!unique(proposals.map(x=>x?.position)))return {status:'BLOCKED_REVIEW',reason:'INVALID_OR_DUPLICATE_POSITIONS',runtimeEligible:false};
 const results=proposals.map(p=>inspectOne(e,p));
 // Check the whole proposed profile against retained tasks, including open
 // original positions; never create a duplicate through independent edits.
 const types=e.tasks.map((t,i)=>results.find(r=>r.position===i+1&&r.status==='TECHNICAL_CANDIDATE_REQUIRES_REVIEW')?.proposedType??t.type);
 if(!unique(types))return {status:'BLOCKED_REVIEW',reason:'DUPLICATE_TASK_TYPES',effectId,results,types,runtimeEligible:false};
 return {status:results.some(r=>r.status==='BLOCKED_REVIEW')?'BLOCKED_REVIEW':'REVIEW_ONLY_NOT_RUNTIME',effectId,taskCount:e.count,results,types,runtimeEligible:false};
}
module.exports=Object.freeze({inspectProfile});
