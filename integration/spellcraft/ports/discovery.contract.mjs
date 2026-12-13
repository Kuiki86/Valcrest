// Optional integration test. Imports only from an explicitly provided sibling checkout.
import test from 'node:test';
import A from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import c from './catalog.js';
import runtime from './runtime.js';
import host from './host.js';
import scenarioPort from './scenarios.js';
import fixtures from './fixtures.cjs';
const {fixture,services,hostContext,plan,effect}=fixtures;
const dir=process.argv[2];if(!dir)throw Error('Provide integration/discovery checkout');
const load=name=>import(pathToFileURL(resolve(dir,name+'.mjs')));
const {createRegistry}=await load('registry');
const {resolveSchool,compareNovelty,validateDraft}=await load('discovery');
const {authorizeExperimentalUse,evaluateExperimental}=await load('experimental');
const validation=await load('validation');
const {planSimulation,assessSimulation,evaluateBalance}=validation;
const simulationPlanner=scenarioPort.createPlanner(validation);
function samples(key){
 const output={};
 for(const scenario of scenarioPort.requirements(key).requiredScenarios){
  const fix=fixture(key,scenario==='high-rank'?4:1);
  if(scenario==='high-rank')fix.binding.mastery=4;
  if(scenario==='resistance'){
   const p=c.operation(key);
   if(p.effect==='corrosion')fix.state.equipment.mail.material='resistant';
   else fix.state.actors.foe.resistances[p.element]=50;
  }
  output[scenario]=fix;
 }
 return output;
}
const snapshot=c.snapshot(),local=createRegistry(snapshot);
const entry=c.spellSnapshot().entries.find(p=>p.id===effect);
const draft={...entry.draft,kind:'fusion',title:'Test',intent:'Test',primarySchoolId:'bann',schoolKind:'magic',secondarySchoolIds:['illu']};
test('real registry and novelty APIs preserve missing information',()=>{
 const d=validateDraft(draft),school=resolveSchool(d,local);
 A.equal(school.assetId,'fx_arkan');A.ok(school.mentorIds.includes('npc_meisterin-liora-vane'));
 A.equal(local.capability('unlisted'),'unknown');A.ok(!local.checkCapabilities(['vitality_engine']).ready);
 A.ok(compareNovelty({...d,coreRoles:[...d.coreRoles].reverse()},c.spellSnapshot()).matches.includes(effect));
 A.equal(compareNovelty({...d,coreRoles:['001','002']},c.spellSnapshot()).status,'unknown');
});
// Simulated authoritative registry for positive contract tests only.
const registry=createRegistry({...snapshot,complete:true,capabilities:snapshot.capabilities.map(x=>({...x,status:'implemented'}))});
function experiment(){
 const ctx=hostContext();
 const state={id:'trial',ownerId:'hero',stage:'simulated',revision:3,catalogRevision:c.revision,draft:structuredClone(draft)};
 const proof={...plan,ownerId:'hero',policyVersion:'test1',profileId:'experiment1',allowedModes:['combat'],
  researchComplete:true,qualityPassed:true,balancePassed:true,simulationPassed:true,safetyPassed:true,hostExecutionValidated:true};
 const policy={enabled:true,version:'test1',allowedModes:['combat']};
 const {entitlement}=evaluateExperimental(state,registry,proof,policy);A.ok(entitlement);
 ctx.authorization={state,registry,proof,policy,entitlement,revoked:false};
 const seeds=[71],result=simulationPlanner.execute(ctx.binding,seeds,samples(effect));
 proof.simulationPlanId=result.report.planId;
 ctx.simulation={verified:true,seeds,receipts:structuredClone(result.receipts)};
 const api=host.createHost({...services(ctx),authorizeExperimentalUse,simulationPlanner});
 return {ctx,api};
}
const request={kind:'cast',requestId:'cast1',expectedRevision:7,discoveryId:'trial'};
test('authorized single cast, replay, no permanent unlock, revocation on next use',async()=>{
 const {api,ctx}=experiment(),before=structuredClone(ctx.save);
 const result=await api.transact('hero',request);
 A.ok(result.receipt.manaSpent>0);
 const actor=ctx.save.combat.actors.hero;
 A.equal(actor.mana,100-result.receipt.manaSpent);A.equal(actor.actions,3);
 A.deepEqual(actor.progress,before.combat.actors.hero.progress);
 A.deepEqual(actor.learnedFusions,before.combat.actors.hero.learnedFusions);
 A.equal(ctx.save.combat.vitality.hero.spellId,effect);
 A.ok(ctx.save.combat.outbox.length>0);
 const after=structuredClone(ctx.save);
 A.ok((await api.transact('hero',request)).replayed);
 ctx.authorization.revoked=true;
 await A.rejects(api.transact('hero',{...request,requestId:'cast2',expectedRevision:8}),/INVALID_AUTHORITY/);
 A.deepEqual(ctx.save,after);
});
for(const [label,change] of Object.entries({
 'prototype registry':x=>x.authorization.registry=local,
 'changed policy':x=>x.authorization.policy.version='test2',
 'identity':x=>x.authorization.state.ownerId='foe',
 'profile swap':x=>x.binding.profile.target='foe',
 'forged draft':x=>x.authorization.state.draft.profile.operations[0].operationId='unknown',
 'discovery revision':x=>x.authorization.state.revision++,
 'catalog revision':x=>x.authorization.state.catalogRevision='old',
 'research':x=>x.research.effectId='other',
 'quality':x=>x.authorization.proof.qualityPassed=false,
 'safety':x=>x.securityVerified=false,
 'simulation':x=>x.authorization.proof.simulationPassed=false,
 'rejected':x=>x.authorization.state.stage='rejected',
 'unimplemented':x=>x.binding.effectId='novel',
 'range':x=>x.action.range=0,
 'cooldown':x=>x.action.cooldownReady=false,
 'resources':x=>x.save.combat.actors.hero.mana=0,
 'mastery':x=>x.save.combat.actors.hero.progress.coreMastery['019']=0,
 'actions':x=>x.save.combat.actors.hero.actions=0,
 'missing repeat evidence':x=>x.simulation.receipts=x.simulation.receipts.filter(r=>r.scenario!=='repeat-cast'),
 'unverified simulation':x=>x.simulation.verified=false,
 'policy substitution':x=>x.authorization.proof.simulationPlanId='old',
 'scenario changed':x=>x.simulation.receipts[0].scenario='boss',
 'revoked':x=>x.authorization.revoked=true
})){
 test('transaction rollback / '+label,async()=>{
  const {ctx,api}=experiment();change(ctx);const before=structuredClone(ctx.save);
  await A.rejects(api.transact('hero',request));A.deepEqual(ctx.save,before);A.equal(ctx.revision,7);
 });
}
test('concurrent calls at same revision yield a single committed outbox',async()=>{
 const {ctx,api}=experiment();
 const results=await Promise.allSettled([api.transact('hero',request),api.transact('hero',request)]);
 A.equal(results.filter(x=>x.status==='fulfilled').length,1);A.equal(ctx.revision,8);
});
test('real W7 plan and receipts remain incomplete for unsupported cases',()=>{
 const matrix=planSimulation({...plan,seeds:[1,42]});
 const inputs=Object.fromEntries(matrix.runs.map(x=>[x.scenario,fixture('feuersturm',x.scenario==='high-rank'?4:1)]));
 const receipts=runtime.simulate(matrix,inputs);
 A.equal(assessSimulation(matrix,receipts).status,'incomplete');
 A.equal(assessSimulation(matrix,[]).status,'incomplete');
 A.deepEqual(receipts,runtime.simulate(matrix,inputs));
 const subset=planSimulation({...plan,seeds:[42],requiredScenarios:['single-target','low-rank','high-rank','resistance','repeat-cast','save-reload']});
 A.equal(assessSimulation(subset,runtime.simulate(subset,inputs)).status,'passed');
});
test('test policy uses measured references, unverified catalog blocked',()=>{
 const matrix=planSimulation({...plan,seeds:[1],requiredScenarios:['single-target']});
 const sample=key=>runtime.simulate(matrix,{'single-target':fixture(key)})[0];
 const args={sample:sample('feuersturm'),references:[sample('gewitter')],registry,approvedVersion:'test',
  policy:{id:'fixture',version:'test',requiredMetrics:['resourceCost'],ranges:{resourceCost:{minRatio:1,maxRatio:1}}},evaluateBalance};
 A.equal(runtime.balanceCompare(args).status,'within-configured-bounds');
 A.throws(()=>runtime.balanceCompare({...args,registry:local}));
 A.throws(()=>runtime.balanceCompare({...args,approvedVersion:'stale'}));
});
test('26a / full typed catalog with actual Discovery planning and assessment',()=>{
 const rows=c.spellSnapshot().entries.filter(p=>p.draft);
 const partial=[];
 for(const p of rows){
  const binding=fixture(p.id).binding;
  const {rules,plan}=simulationPlanner.build(binding,[7,9]);
  A.equal(rules.checks.length,11);A.ok(rules.checks.every(r=>typeof r.required==='boolean'&&r.reason));
  A.equal(plan.runs.length,rules.requiredScenarios.length*2);
  for(const key of ['save-reload','repeat-cast'])A.ok(rules.requiredScenarios.includes(key));
  const result=simulationPlanner.execute(binding,[7,9],samples(p.id));
  const blocked=rules.requiredScenarios.some(key=>['environment','boss'].includes(key));
  if(blocked)partial.push(p.id);
  A.equal(result.report.status,blocked?'incomplete':'passed',p.id+' '+JSON.stringify(result.receipts.filter(x=>x.status==='fail')));
  A.ok(result.receipts.every(x=>x.status!=='fail'));
 }
 A.equal(partial.length,9);
});
test('26a / no automatic exemptions for unknown operations or new Discovery scenarios',()=>{
 A.throws(()=>scenarioPort.requirements('unknown'));
 A.throws(()=>scenarioPort.requirements('pair:012:018:ALT-029'));
 A.throws(()=>scenarioPort.createPlanner({...validation,scenarios:[...validation.scenarios,'new-case']}).build(fixture().binding,[7]));
});
test('26a / weather, control, material protection and self targets',()=>{
 const req=k=>scenarioPort.requirements(k).requiredScenarios;
 A.ok(req('gewitter').includes('environment')&&req('gewitter').includes('boss'));
 A.ok(req('blutdornen').includes('environment'));
 A.ok(req('leerenblitz').includes('boss')&&!req('leerenblitz').includes('environment'));
 A.deepEqual(req('pair:arkanschild:funke'),['single-target','low-rank','high-rank','repeat-cast','save-reload']);
 A.ok(req('pair:015:giftklinge').includes('equipment'));
 const v=simulationPlanner.execute(fixture('pair:015:giftklinge').binding,[7],samples('pair:015:giftklinge'));
 A.equal(v.receipts.find(x=>x.scenario==='resistance').durabilityLoss,1);
});
test('26a / unsupported, tampered, stale and selectively deleted receipts cannot pass',()=>{
 const b=fixture().binding;
 const result=simulationPlanner.execute(b,[7],samples('feuersturm'));
 const subset=result.receipts.filter(x=>x.status==='pass');
 A.equal(simulationPlanner.assess(b,[7],subset).status,'incomplete');
 A.throws(()=>simulationPlanner.assess({...b,actorId:'other'},[7],subset));
 A.throws(()=>simulationPlanner.assess(b,[8],subset));
 A.throws(()=>simulationPlanner.assess(b,[7],[{...subset[0],effectId:'gewitter'}]));
 A.equal(simulationPlanner.assess(b,[7],[{...subset[0],status:'fail'}]).status,'failed');
});
test('D04 / a verified host order blocks casts and cleans up only when critical',async()=>{
 const {ctx,api}=experiment();
 await api.transact('hero',request);
 const paid=ctx.save.combat.actors.hero.mana;
 async function revoke(reason,requestId){
  ctx.epoch++;
  ctx.revocation={verified:true,actorId:'hero',discoveryId:'trial',epoch:ctx.epoch,profileId:'experiment1',discoveryRevision:3,reason,requestId};
  return api.transact('hero',{...request,kind:'revoke',requestId,expectedRevision:ctx.revision});
 }
 await revoke('routine','hold');
 A.ok(ctx.save.combat.vitality.hero);
 await A.rejects(api.transact('hero',{...request,requestId:'next',expectedRevision:ctx.revision}),/PERSONAL_ACCESS_REVOKED/);
 await revoke('exploit','end');
 A.deepEqual(ctx.save.combat.vitality,{});
 A.equal(ctx.save.combat.actors.hero.mana,paid);
});
test('Discovery W11 approval, deployed digest, one migration and receipt projection',async()=>{
 const {recordApproval,prepareMigration,finalizeMigration}=await load('integration');
 const ctx=hostContext();ctx.save.combat=null;
 const official=ctx.deployment,approval=ctx.approval;
 const experimental={...ctx.save.spellcraft.experimental.trial,discoveryId:'trial'};
 const decision={...approval,action:'approve',decisionId:'review',experimentalRevision:3};
 const discovery=recordApproval({stage:'submitted',id:'trial',ownerId:'hero',revision:3},
  {expectedRevision:3,developerDecision:decision,official});
 const context={actorId:'hero',catalogRevision:c.revision,saveRevision:7,inCombat:false,requestId:'migration1'};
 const input={discovery,experimental,official,approval,context};
 A.equal(prepareMigration({...input,official:{...official,status:'prototype'}}).status,'blocked');
 const prepared=prepareMigration(input);A.equal(prepared.status,'ready');
 const api=host.createHost(services(ctx)),result=await api.transact('hero',prepared.request);
 const done=finalizeMigration(discovery,prepared.binding,result);
 A.equal(done.status,'integrated');A.equal(done.discovery.integrationReceipt.rank,3);
 A.equal(finalizeMigration(done.discovery,prepared.binding,await api.transact('hero',prepared.request)).status,'replayed');
 A.deepEqual(ctx.save.spellcraft.learnedFusions,[effect]);
});
