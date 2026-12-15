'use strict';
// Research balancing, decision 53 (variant B), 15.12.2026.
// The resource policy is approved; it is not evidence that a specific task,
// recipe, reservation or material-consuming native attempt is installed.
const raw=require('../Valcrest_Research_1.5/catalog.json');
const resourceDesign=require('./research-resource-design.json');
const practicalApproval=require('./approved-practical-recipes.json');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const levels=Object.freeze([null,[30,10],[45,20],[60,30],[90,45],[120,60]]);
// Percentages apply to the exact trusted recipe reserved for the attempt.
// Keep calculation independent from native resource mutation and grants.
const resourcePolicyVersion='research-resource-B-53';
const policies=Object.freeze(Object.fromEntries(Object.entries({
 theory:[0,0],simulation:[0,0],measurement:[0,0],
 alchemy:[100,100],hextech:[100,30],materia:[100,25],
 rune:[100,50],optimization:[100,100],practice:[0,0],planning:[0,0]
}).map(([type,[success,failure]])=>[type,Object.freeze({type,successPercent:success,failurePercent:failure,abortPercent:failure,policyVersion:resourcePolicyVersion})])));
function resourcePolicy(type){
 ok(typeof type==='string'&&Object.hasOwn(policies,type),'RESEARCH_RESOURCE_TYPE');
 return structuredClone(policies[type]);
}
const dangerous=new Set(['__proto__','constructor','prototype']);
function normalizedRecipe(recipe){
 ok(recipe&&Object.getPrototypeOf(recipe)===Object.prototype&&Object.keys(recipe).sort().join(',')==='mana,materials'&&
  int(recipe.mana)&&recipe.materials&&Object.getPrototypeOf(recipe.materials)===Object.prototype&&
  Reflect.ownKeys(recipe.materials).length===Object.keys(recipe.materials).length,'RESEARCH_RESOURCE_RECIPE');
 const entries=Object.entries(recipe.materials);
 ok(entries.every(([key,n])=>id(key)&&!dangerous.has(key)&&int(n,1)),'RESEARCH_RESOURCE_RECIPE');
 return {mana:recipe.mana,materials:Object.fromEntries(entries.sort(([a],[b])=>a<b?-1:a>b?1:0))};
}
// Exact integer flooring, even near Number.MAX_SAFE_INTEGER. Avoid floating
// point roundoff and do not invent a minimum loss for a one-item experiment.
const fraction=(n,p)=>Number(BigInt(n)*BigInt(p)/100n);
function splitResearchResources(type,recipe,outcome){
 const policy=resourcePolicy(type),full=normalizedRecipe(recipe);
 ok(['success','failure','abort'].includes(outcome),'RESEARCH_RESOURCE_OUTCOME');
 const percent=policy[outcome+'Percent'];
 const reserved=policy.successPercent===0?{mana:0,materials:{}}:full;
 const consumed={mana:fraction(reserved.mana,percent),materials:{}},released={mana:reserved.mana-consumed.mana,materials:{}};
 for(const [key,n] of Object.entries(reserved.materials)){
  const used=fraction(n,percent);
  if(used)consumed.materials[key]=used;
  if(n-used)released.materials[key]=n-used;
 }
 return {policyVersion:resourcePolicyVersion,type,outcome,percent,reserved,consumed,released};
}
const requirements=new Map(resourceDesign.rows.map(row=>[row.taskId,row]));
ok(resourceDesign.decision===53&&/^[a-f0-9]{40}$/.test(resourceDesign.sourceCommit)&&requirements.size===123&&
 resourceDesign.rows.length===123&&raw.every(t=>requirements.has(t.id)),'RESEARCH_RESOURCE_MATRIX');
// This view describes the original model and prospective practical work.
// It never changes installed status or substitutes for an actual native quote.
function resourceRequirement(taskId){
 const row=requirements.get(taskId);ok(row&&resourcePolicy(row.modelResourceType).successPercent===0&&row.recipe.mana===0&&Object.keys(row.recipe.materials).length===0,'RESEARCH_RESOURCE_MATRIX');
 return {...structuredClone(row),sourceCommit:resourceDesign.sourceCommit,decision:53,authorizing:false};
}
const practicalRecipes=new Map(practicalApproval.recipes.map(r=>[r.taskId,r]));
ok(practicalApproval.decision===54&&practicalApproval.resourceDecision===53&&practicalApproval.sourceCommit===resourceDesign.sourceCommit&&
 practicalRecipes.size===37&&practicalApproval.recipes.length===37&&resourceDesign.rows.filter(r=>r.practicalProposal).length===37&&
 [...practicalRecipes.values()].every(r=>{
  const p=requirements.get(r.taskId)?.practicalProposal;
  return p&&r.type===p.type&&r.purpose===p.purpose&&JSON.stringify(r.recipe)===JSON.stringify(p.recipe)&&resourcePolicy(r.type).successPercent===100;
 }),'PRACTICAL_RECIPE_APPROVAL');
function practicalRequirement(taskId){
 const r=practicalRecipes.get(taskId);ok(r,'PRACTICAL_RECIPE_UNKNOWN');
 const q=quote(taskId),policy=resourcePolicy(r.type);
 return {...structuredClone(r),decision:54,sourceCommit:practicalApproval.sourceCommit,minutes:q.minutes,baseXP:q.baseXP,
  failurePercent:policy.failurePercent,abortPercent:policy.abortPercent,authorizing:false};
}
// A cost policy alone does not install a trial. Only an explicit native
// practical catalogue entry, checked again by the host, can use this rule.
function readPracticalRule(base,order,phase,entry){
 const r=practicalRequirement(order.taskId);
 ok(entry?.id===order.taskId&&entry.status==='implemented'&&entry.executionMode==='practical'&&entry.sourceCommit===r.sourceCommit&&
  entry.recipeDecision===54&&entry.practicalRevision===order.structured?.practicalRevision&&entry.practicalRevision===require('./practical-research-policy').practicalStamp(order.taskId),'PRACTICAL_RULE_UNAVAILABLE');
 const q=ruleFor({...quote(order.taskId),...r.recipe,status:'structured-simulation-rule'},base,order,phase);
 return {...q,...(phase==='launch'?{reservationType:r.type}:{})};
}
const references=Object.freeze({'MEC-001':'measurement','OPT-001':'simulation','ELE-006':'simulation'});
const records=Object.freeze(Object.fromEntries(raw.map(t=>{
 const [minutes,baseXP]=levels[t.level]??[];
 ok(id(t.id)&&int(minutes,1)&&int(baseXP,1),'RESEARCH_RULE_CATALOGUE');
 const type=references[t.id]??null;
 return [t.id,Object.freeze({taskId:t.id,level:t.level,type,minutes,baseXP,
  mana:type?0:null,materials:type?Object.freeze({}):null,
  status:type?'reference-rule':'planned-unimplemented'})];
})));
function quote(taskId){ok(Object.hasOwn(records,taskId),'RESEARCH_RULE_TASK');return structuredClone(records[taskId]);}
function readRule(base,order,phase){
 return ruleFor(quote(order.taskId),base,order,phase);
}
function ruleFor(r,base,order,phase){
 ok(['reference-rule','structured-simulation-rule'].includes(r.status)&&['launch','complete-success','complete-incorrect','abort'].includes(phase)&&
  order.runId===base.persist?.run_id&&order.expectedSaveRevision===base.persist.revision,'RESEARCH_RULE_UNAVAILABLE');
 // Full planned time is incurred at explicit launch, not on reload or
 // multiple submissions of the same already-started trial. No refund.
 return {verified:true,kind:phase,actorId:order.actorId,runId:order.runId,requestId:order.requestId,taskId:order.taskId,
  expectedSaveRevision:order.expectedSaveRevision,mana:phase==='launch'?r.mana:0,
  materials:phase==='launch'?r.materials:{},xp:0,minutes:phase==='launch'?r.minutes:0,
  researchXP:phase==='complete-success'?r.baseXP:0};
}
// Decision 20: this is an explicitly simulated Lehrwelle, not a spell
// optimization or a material experiment. Reuse the already recorded
// level-1 time/XP defaults. All other resource profiles stay blocked until
// their actual approved recipes or non-consuming type are established.
// Decision 53 B: the original virtual teaching models (theory, measurement,
// simulation) cost research time only, never mana or materials. Callers may
// widen the permitted set only to tasks whose resource matrix row is such a
// zero-consumption model and which are not practical variants (54/55).
function createStructuredSimulationRules(ids=['ARC-004']){
 ok(Array.isArray(ids)&&ids.every(t=>typeof t==='string'&&requirements.has(t)&&!practicalRecipes.has(t)&&!Object.hasOwn(references,t)),'STRUCTURED_SIMULATION_SET');
 const permitted=new Set(ids);
 function simulationQuote(taskId){
  const r=quote(taskId);
  if(!permitted.has(taskId))return r;
  const requirement=resourceRequirement(taskId);
  return {...r,type:requirement.modelResourceType,...requirement.recipe,status:'structured-simulation-rule'};
 }
 return Object.freeze({quote:simulationQuote,readRule:(base,order,phase)=>ruleFor(simulationQuote(order.taskId),base,order,phase)});
}
module.exports={quote,readRule,createStructuredSimulationRules,resourceRequirement,practicalRequirement,readPracticalRule,resourcePolicy,splitResearchResources,listResourcePolicies:()=>Object.keys(policies).map(resourcePolicy),list:()=>Object.keys(records).map(quote)};
