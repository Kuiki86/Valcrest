'use strict';
// Incremental review compiler; browser runtime never imports this file or its
// generated checkpoint. Only explicit approved revisions reach the host.
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{createHash}=require('node:crypto');
const {project}=require('./nexus-profile-index.cjs'),C=require('../nexus2/catalog'),M=require('../nexus2/model'),P=require('../nexus2/placement');
const Approved=require('./nexus-approved-catalog.cjs'),{instantiate}=require('./nexus-profile-puzzle.cjs');
const {fit}=require('./nexus-themed-candidate-audit.cjs'),{proposals,matched}=require('./nexus-family-themes.cjs');
const {requirements,sufficient}=require('./nexus-themed-alternative-review.cjs');
const prior=require('../NEXUS_SEMANTIC_REVIEW_BATCH_01.json'),replacements=require('../NEXUS_REPLACEMENT_CASES_01.json');
const seeds=Object.freeze([0,7,23]),hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex'),file=path.resolve(__dirname,'../NEXUS_PROFILE_PROGRESS.json');
const byPrior=new Map(prior.entries.map(e=>[e.id,e])),byReplacement=new Map(replacements.entries.map(e=>[e.effectId+':'+e.position,e]));
const approved=new Map(Approved.profiles.map(p=>[p.id,p]));
const engineFiles=['../nexus2/catalog.js','../nexus2/model.js','../nexus2/placement.js','nexus-profile-puzzle.cjs','nexus-themed-review.cjs','nexus-themed-causal-review.cjs','nexus-themed-path-review.cjs','nexus-themed-topology-review.cjs','nexus-themed-advanced-review.cjs','nexus-themed-candidate-audit.cjs','nexus-themed-alternative-review.cjs','nexus-profile-progress.cjs'];
const engine=hash(engineFiles.map(f=>fs.readFileSync(path.resolve(__dirname,f),'utf8')));
const measure=p=>{const s=M.solve(p),a=s.solutions[0]??{},validWrong=Object.entries(a).reduce((n,[k,v])=>n+p.slots[k].allowed.filter(x=>x!==v&&M.evaluate(p,{...a,[k]:x}).valid&&!M.evaluate(p,{...a,[k]:x}).ok).length,0);return {placements:s.minimum,targets:p.targets.length,required:p.requireSlots.length,optimal:!!p.optimal,advanced:!!p.advanced,routeChoice:new Set(s.solutions.map(x=>Object.keys(x).sort().join(';'))).size>1,budgetSlack:p.budget-s.minimum,options:Object.values(p.slots).reduce((n,x)=>n+x.allowed.length,0),validWrong,solutions:s.solutions.length,causal:!!p.causal,cycle:!!p.cycle};};
// Exercise actual placement planner and JSON roundtrip. These are not native
// save/ledger evidence. Native tests run separately only for approved routes.
function exercise(p){
 const solution=M.solve(p).solutions[0];A.ok(solution&&M.evaluate(p,solution).ok,'solver');
 A.ok(!M.evaluate(p,p.initial).ok,'initial board already solved');
 A.ok(measure(p).validWrong>0,'no valid wrong alternative');
 let state={answer:structuredClone(p.initial),history:[],extraPaid:false},mats={staub:100,ess_bindung:10,tinte:10,arkankristall:10};
 const steps=Object.entries(solution).filter(([k,v])=>state.answer[k]!==v);A.ok(steps.length,'no paid placement');
 const [key,aspect]=steps[0],change={kind:'place',key,aspect};
 const no=P.plan(p,state,{...mats,staub:0},change);A.equal(no.status,'insufficient');A.deepEqual(state.answer,p.initial);
 let result=P.plan(p,state,mats,change);A.equal(result.status,'ok');A.deepEqual(result.cost,P.quote(p.tier,false));
 let paid=result.materials;A.equal(paid.staub,mats.staub-1);for(const [k,n] of Object.entries(result.cost))A.equal(paid[k],mats[k]-n);
 state=JSON.parse(JSON.stringify(result.state));mats=JSON.parse(JSON.stringify(paid));
 A.equal(P.plan(p,state,mats,change).status,'unchanged');
 const undone=P.plan(p,state,mats,{kind:'undo'});A.deepEqual(undone.materials,mats);A.equal(undone.state.extraPaid,true);
 const reset=P.plan(p,state,mats,{kind:'reset'});A.deepEqual(reset.materials,mats);A.equal(reset.state.extraPaid,true);
 state=reset.state;for(const [k,v] of steps){result=P.plan(p,state,mats,{kind:'place',key:k,aspect:v});A.equal(result.status,'ok');A.deepEqual(result.cost,{staub:1});state=result.state;mats=result.materials;}
 A.ok(M.evaluate(p,state.answer).ok);return measure(p);
}
const baseCache=new Map(),reqCache=new Map(),specCache=new Map();
function baseline(type,tier,seed){const key=[type,tier,seed].join(':');if(!baseCache.has(key))baseCache.set(key,exercise(M.generate(type,tier,seed)));return baseCache.get(key);}
function assess(spec,oldType,oldTier){const key=hash([spec,oldType,oldTier]);if(specCache.has(key))return specCache.get(key);
 let result;try{
  A.equal(spec.tier,oldTier,'changed tier');
  const k=oldType+':'+oldTier;if(!reqCache.has(k))reqCache.set(k,requirements(oldType,oldTier)); const bound=reqCache.get(k);
  const samples=seeds.map(seed=>{const b=baseline(oldType,oldTier,seed),c=exercise(instantiate(spec,seed));const notes=[];
   if(oldTier===4&&(c.placements<5||!c.routeChoice||!c.advanced))notes.push('TIER_IV_FLOOR');if(!sufficient(c,bound))notes.push('LOWER_BOUND');if(c.budgetSlack>b.budgetSlack)notes.push('BUDGET_SLACK');if(c.options<b.options||c.validWrong<b.validWrong)notes.push('FEWER_OPTIONS_OR_DISTRACTORS');
   if(b.causal&&!c.causal)notes.push('CHANGED_CAUSAL_GOAL');if(b.cycle&&!c.cycle)notes.push('CHANGED_CYCLE_GOAL');return {seed,notes};});
  result={status:samples.some(x=>x.notes.some(n=>['TIER_IV_FLOOR','LOWER_BOUND','BUDGET_SLACK','FEWER_OPTIONS_OR_DISTRACTORS'].includes(n)))?'DIFFICULTY_REVIEW':'MODEL_AND_PLANNER_PASS',samples};
 }catch(e){result={status:'MODEL_BLOCKED',error:String(e.message).slice(0,200)};}
 specCache.set(key,result);return result;
}
function priorProposal(row,position){
 // The prior Electrica gap was precisely the absent storage/discharge
 // relations approved on 20 Dec. Requalify that family, not unrelated rows.
 if(matched(row)?.id==='electrica-field-discharge')return null;
 // A family can explicitly address a documented semantic gap at a specific
 // position. Leave every already-qualified individual proof untouched.
 if(matched(row)?.replacesPriorPositions?.includes(position))return null;
 const avoid=byReplacement.get(row.id+':'+position),task=byPrior.get(row.id)?.tasks.find(t=>t.position===position);
 if(avoid?.proposal)return {...avoid.proposal,source:'PREVIOUS_REPLACEMENT_REVIEW'};
 if(avoid?.status==='BLOCKED_NO_CANONICAL_MECHANISM_OR_RELATION')return {gap:avoid.reviewNeed,source:'PREVIOUS_EXPLICIT_GAP'};
 if(task?.spec)return {position,spec:task.spec,lessonIds:[task.lesson],learningGoal:task.reason,limitation:task.limit,scope:'FOUNDATION_OR_ANALOGY',source:'PREVIOUS_SEMANTIC_REVIEW'};
 if(task?.status==='FACHLICHE_LUECKE')return {gap:task.reason,source:'PREVIOUS_EXPLICIT_GAP'};
 return null;
}
// The same relationships in another board type are still the same content; a later task prefers something new.
const content=s=>s.networks?s.networks.map(n=>n.chain.join()).sort().join('|'):(s.chain??[...s.aspects].sort()).join()+(s.branch?'|'+s.branch:'');
function inspect(row){
 const seen=new Set();
 const a=approved.get(row.id),lessonIds=[...row.directLessons,...row.proposedLessons].map(x=>x.id),disciplines=[...new Set(lessonIds.map(x=>x.split('-')[0]))].sort();
 if(a){A.equal(a.specs.length,row.tieredTasks.length);A.ok(row.directLessons.every(l=>a.lessons.includes(l.id)));A.ok(a.lessons.every(id=>lessonIds.includes(id)));}
 const tasks=row.tieredTasks.map((task,i)=>{
  const position=i+1,type=C.types.indexOf(task.type);for(const seed of seeds)baseline(type,task.tier,seed);
  const evidence=a?.qualification?.reviewTasks?.[i];
  let proposal=a?{...structuredClone(evidence??{}),spec:a.specs[i],lessonIds:evidence?.lessonIds??a.lessons,...(evidence?.source?{reviewSource:evidence.source}:{}),source:'EXPLICIT_APPROVAL',revision:a.revision}:priorProposal(row,position),result=null;
  if(!proposal){const all=proposals(row,task,position),late=all[0]?.source.startsWith('FAMILY:late-binding-'),choices=late?[...all.filter(c=>!seen.has(content(c.spec))),...all.filter(c=>seen.has(content(c.spec)))]:all;for(const choice of choices){const report=assess(choice.spec,type,task.tier);if(!result||report.status==='MODEL_AND_PLANNER_PASS'){proposal=choice;result=report;}if(report.status==='MODEL_AND_PLANNER_PASS')break;}if(late&&proposal)seen.add(content(proposal.spec));}
  if(proposal?.spec){result??=assess(proposal.spec,type,task.tier);return {position,type:task.type,tier:task.tier,baseline:'PASS_0_7_23',proposal,qualification:result};}
  // Structural compatibility is useful for work scheduling but never a
  // semantic replacement for a documented gap or a family learning goal.
  const structural=fit(type,task.tier,disciplines);const diagnostic=structural.qualified?{spec:structural.qualified,qualification:assess(structural.qualified,type,task.tier)}:null;
  return {position,type:task.type,tier:task.tier,baseline:'PASS_0_7_23',status:proposal?.gap?'SEMANTIC_GAP':'SEMANTIC_REVIEW_REQUIRED',...(proposal?{gap:proposal.gap,source:proposal.source}:{}),structuralStatus:structural.status,...(diagnostic?{diagnostic}:{})};
 });
 const typed=tasks.map(t=>t.proposal?.spec?.type??C.types.indexOf(t.type));A.equal(new Set(typed).size,typed.length,'duplicate profile puzzle type '+row.id);
 const all=tasks.every(t=>t.proposal&&t.qualification?.status==='MODEL_AND_PLANNER_PASS'),requiresTierV=tasks.some(t=>t.tier===5),tierVLocked=tasks.some(t=>t.tier>Approved.maxPlayableTier);
 return {id:row.id,kind:row.kind,family:row.family,theme:matched(row)?.id??null,taskCount:tasks.length,requiresTierV,tierVLocked,lessons:a?.lessons??lessonIds,directLessons:row.directLessons.map(x=>x.id),nativeStatus:row.nativeStatus,semantic:a?'USER_APPROVED':all?(tierVLocked?'TIER_V_LOCKED':'FAMILY_PROPOSALS_READY_FOR_REVIEW'):'OPEN',native:a?'NATIVE_TEST_REQUIRED_ON_CURRENT_ENGINE':row.blockers.includes('MISSING_NATIVE_EVIDENCE')?'BLOCKED_MISSING_NATIVE_BINDING':'NOT_TESTED_NO_APPROVAL',drawAllowed:false,approvedPoolMember:!!a,allTasksQualified:all,tasks};
}
function load(){return fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null;}
// Family source changes invalidate only rows whose actual proposal output
// changes, including changed lesson/goal/limitation metadata. The shared
// model, generator and validator still invalidate all dependent rows.
function familySignature(row){
 const rule=matched(row);
 return [rule?.id??null,...(approved.has(row.id)?[]:row.tieredTasks.map((task,i)=>priorProposal(row,i+1)?null:proposals(row,task,i+1)))];
}
function fingerprint(row){return hash([engine,row,approved.get(row.id)??null,byPrior.get(row.id)??null,replacements.entries.filter(e=>e.effectId===row.id),familySignature(row)]);}
function build({previous=load(),onlyFamily=null,onlyId=null,force=false}={}){
 const index=project(),prev=new Map((previous?.profiles??[]).map(r=>[r.id,r])),profiles=[];let reused=0,processed=0;
 for(const row of index.rows.filter(r=>!['form','variant'].includes(r.kind))){const f=fingerprint(row),old=prev.get(row.id);
  const selected=(!onlyFamily||row.family===onlyFamily)&&(!onlyId||row.id===onlyId);
  if(old?.fingerprint===f&&!old.stale&&old.semantic!=='PENDING'&&(!force||!selected)){profiles.push(old);reused++;continue;}
  if(!selected){if(old)profiles.push({...old,stale:true,drawAllowed:false});else profiles.push({id:row.id,kind:row.kind,family:row.family,fingerprint:f,semantic:'PENDING',native:'NOT_TESTED',drawAllowed:false,taskCount:row.tieredTasks.length,tasks:[],stale:true});continue;}
  profiles.push({...inspect(row),fingerprint:f});processed++;
 }
 if((onlyId||onlyFamily)&&!index.rows.some(r=>!['form','variant'].includes(r.kind)&&(!onlyId||r.id===onlyId)&&(!onlyFamily||r.family===onlyFamily)))throw Error('NEXUS_PROFILE_NOT_FOUND');
 const current=profiles.filter(r=>!r.stale);
 const counts={profiles:profiles.length,stale:profiles.length-current.length,taskPositions:profiles.reduce((n,r)=>n+r.taskCount,0),baselinePassed:current.flatMap(r=>r.tasks).filter(t=>t.baseline==='PASS_0_7_23').length,tierVRequired:current.filter(r=>r.requiresTierV).length,tierVLocked:current.filter(r=>r.tierVLocked).length,tierIVQualified:current.flatMap(r=>r.tasks).filter(t=>t.tier===4&&t.qualification?.status==='MODEL_AND_PLANNER_PASS').length,semanticApproved:current.filter(r=>r.semantic==='USER_APPROVED').length,fullReviewCandidates:current.filter(r=>r.semantic==='FAMILY_PROPOSALS_READY_FOR_REVIEW').length,semanticProposals:current.flatMap(r=>r.tasks).filter(t=>t.proposal).length,modelPlannerPassed:current.flatMap(r=>r.tasks).filter(t=>t.qualification?.status==='MODEL_AND_PLANNER_PASS').length,structuralOnly:current.flatMap(r=>r.tasks).filter(t=>t.diagnostic).length,missingNative:current.filter(r=>r.native==='BLOCKED_MISSING_NATIVE_BINDING').length,unapproved:profiles.length-approved.size};
 return {schemaVersion:1,status:'REVIEW_CHECKPOINT_NOT_RUNTIME',seeds:[...seeds],engine,counts,profiles,run:{processed,reused}};
}
// Checkpoint itself contains no native grant proof; CI/native result is a separate
// artifact bound to the exact commit. No automatic transfer to approval JSON.
function write(result){const {run,profiles,...header}=result;
 // One profile per line: follow-up reads can fetch a precise line range.
 const h=JSON.stringify(header).slice(0,-1);fs.writeFileSync(file,h+',"profiles":[\n'+profiles.map(x=>JSON.stringify(x)).join(',\n')+'\n]}\n');}

if(require.main===module){const args=process.argv.slice(2),get=k=>args[args.indexOf(k)+1];const onlyFamily=args.includes('--family')?get('--family'):null,onlyId=args.includes('--id')?get('--id'):null;
 if(args.includes('--show')){const p=load(),row=p?.profiles.find(x=>x.id===onlyId);if(!row)throw Error('NEXUS_PROFILE_NOT_FOUND');console.log(JSON.stringify(row));}
 else if(args.includes('--open')){const p=load();if(!p)throw Error('NEXUS_GENERATE_FIRST');const rows=p.profiles.filter(r=>(r.stale||r.semantic!=='USER_APPROVED')&&(!onlyFamily||r.family===onlyFamily)&&(!onlyId||r.id===onlyId));const groups={};for(const r of rows)(groups[r.family]??=[]).push(r.id);console.log(JSON.stringify({open:rows.length,groups}));}
 else {const r=build({onlyFamily,onlyId,force:args.includes('--force')});if(args.includes('--write'))write(r);console.log(JSON.stringify({...r.counts,...r.run}));}}
module.exports=Object.freeze({build,write,inspect,assess,exercise,seeds,load,fingerprint,familySignature});
