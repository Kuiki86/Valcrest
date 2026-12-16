import gamePort from './game.js';
import native from "./native.js";
import lifecycle from './revocation.js';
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
const discoveryPorts={...await load("inventorum"),...await load("mastery"),...await load("integration"),...await load("revocation"),...await load("spellcraft-bridge")};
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
   else if(p.family==='command')fix.action.commandCheck.resisted=true;
   else if(p.form)fix.action.allocations[0].resolved=1;
   else if(fix.binding.profile.target==='structure')fix.action.resolved=4;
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
 A.equal(local.capability('unlisted'),'unregistered'); // decision 59: complete registryA.ok(!local.checkCapabilities(['vitality_engine']).ready);
 A.ok(compareNovelty({...d,coreRoles:[...d.coreRoles].reverse()},c.spellSnapshot()).matches.includes(effect));
 // Decision 59: the catalogue is structurally complete, so an unmatched pair is
 // a definite no-structural-match instead of unknown.
 A.equal(c.spellSnapshot().complete,true);
 A.equal(compareNovelty({...d,coreRoles:['001','002']},c.spellSnapshot()).status,'no-structural-match');
 A.equal(compareNovelty({...d,coreRoles:['001','002']},{...c.spellSnapshot(),complete:false}).status,'unknown');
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
 const api=host.createHost({...services(ctx),discovery:discoveryPorts,authorizeExperimentalUse,simulationPlanner});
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
test('26a / combat adapters with actual Discovery planning and assessment',()=>{
 // Native cores (decision 58) execute through the original cast, not this matrix.
 const rows=c.spellSnapshot().entries.filter(p=>p.draft&&!p.specialist?.previewOnly&&!p.nativeProfile);
 A.equal(rows.length,107);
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
 A.equal(partial.length,15);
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
  ctx.revocation={decisionId:requestId,adapterCoverageVerified:true,provenanceVerified:true,verified:true,actorId:'hero',discoveryId:'trial',epoch:ctx.epoch,profileId:'experiment1',discoveryRevision:3,reason,requestId};
  ctx.revocation.inventory={complete:true,epoch:ctx.epoch,saveRevision:ctx.revision,effects:lifecycle.inventory(ctx.save,{...ctx.revocation,ownerId:'hero'})};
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

function mapped(cap=3,rank=cap,old=0,changed=false){
 const x=hostContext(),a=x.save.spellcraft;
 x.save.combat=null;
 Object.assign(a.experimental.trial,{rank:4,lineageId:'line1',progress:{scaleId:'original',xp:37}});
 if(old){a.learnedFusions.push(effect);a.progress.fusionMastery[effect]=old;}
 const target=c.spellSnapshot().entries.find(p=>p.id===effect);
 const digest=c.hash({...target,maxRank:cap}),catalogRevision=cap===4?c.revision:'previous';
 Object.assign(x.deployment,{digest,maxRank:cap,catalogRevision,runtimeRevision:c.revision});
 Object.assign(x.approval,{officialDigest:digest,catalogRevision,compatible:!changed,masteryMappingDecisionId:'map'+cap});
 x.mapping={...x.approval,decisionId:'map'+cap,lineageId:'line1',kind:changed?'reviewed-change':'same-scale',compatibleRank:rank};
 return x;
}
function prepare(x){
 const approval=x.approval,official=x.deployment;
 const discovery=discoveryPorts.recordApproval({stage:'submitted',id:'trial',ownerId:'hero',revision:3},
  {expectedRevision:3,developerDecision:{...approval,action:'approve',decisionId:'review',experimentalRevision:3},official});
 x.discovery=discovery;
 const experimental={...x.save.spellcraft.experimental.trial,discoveryId:'trial'};
 const context={actorId:'hero',catalogRevision:official.catalogRevision,saveRevision:x.revision,inCombat:false,
  epoch:x.epoch,requestId:'import',reserveMigrationSupported:true};
 return {discovery,...discoveryPorts.prepareMigration({discovery,experimental,official,approval,context,
  mastery:{mapping:x.mapping,currentRank:x.save.spellcraft.progress.fusionMastery[effect]??0}})};
}
const service=(x,override)=>host.createHost({...services(x),discovery:discoveryPorts,...override});
const release={kind:'release',requestId:'extend',discoveryId:'trial',expectedRevision:8,expectedReserveRevision:0};
function upgrade(x){
 const {mapping,approval,deployment}=mapped(4);
 Object.assign(x,{mapping,approval,deployment,epoch:x.epoch+1});
}
test('D05 IV to III and approved IV extension persist across crash and replay',async()=>{
 const x=mapped(),p=prepare(x);
 A.equal(p.status,'ready');
 const r=await service(x).transact('hero',p.request);
 const a=x.save.spellcraft;
 A.deepEqual(a.experimental,{});A.deepEqual(a.learnedFusions,[effect]);
 A.equal(a.progress.fusionMastery[effect],3);A.equal(a.masteryReserves.trial.remainingRanks,1);
 A.deepEqual(a.masteryReserves.trial.sourceProgress,{scaleId:'original',xp:37});
 const recovered=await service(x).transact('hero',p.request);
 A.deepEqual(recovered.receipt.migrationBinding,p.binding);
 A.equal(recovered.replayed,true);A.deepEqual(recovered.receipt,r.receipt);
 A.equal(discoveryPorts.finalizeMigration(p.discovery,p.binding,recovered).status,'integrated');
 r.receipt.masteryReceipt.reserve.sourceProgress.xp++;
 A.throws(()=>discoveryPorts.finalizeMigration(p.discovery,p.binding,r),/mastery/);
 await A.rejects(service(x).transact('hero',release),/no-new-approved-release/);
 upgrade(x);
 const result=await service(x).transact('hero',release);
 A.equal(result.receipt.rank,4);A.equal(x.save.spellcraft.masteryReserves.trial.remainingRanks,0);
 A.equal(x.save.spellcraft.masteryReserves.trial.sourceProgress.xp,37);
 A.equal((await service(x).transact('hero',release)).replayed,true);
 await A.rejects(service(x).transact('hero',{...release,requestId:'again',expectedRevision:9,expectedReserveRevision:1}),/fully-credited/);
 A.deepEqual(x.save.hero,{gold:8,xp:17});
});
for(const old of [0,4])test('D05 reviewed change preserves greater learned rank '+old,async()=>{
 const x=mapped(4,2,old,true);delete x.save.spellcraft.experimental.trial.progress;
 const p=prepare(x),r=await service(x).transact('hero',p.request);
 A.equal(r.receipt.rank,old||2);A.equal(r.receipt.masteryReceipt.reserve.sourceProgress,null);
 A.equal(discoveryPorts.finalizeMigration(p.discovery,p.binding,r).status,'integrated');
 A.deepEqual(x.save.spellcraft.learnedFusions,[effect]);
});
test('D05 zero compatible rank waits and CAS failure cannot consume source',async()=>{
 const x=mapped(4,0,0,true),y=mapped(),before=structuredClone(x.save),original=structuredClone(y.save);
 A.equal(prepare(x).status,'blocked');
 await A.rejects(service(x).transact('hero',prepare(y).request),/no-compatible-rank/);
 await A.rejects(service(y,{commit:async()=>false}).transact('hero',prepare(y).request),/CAS_CONFLICT/);
 A.deepEqual(x.save,before);A.deepEqual(y.save,original);
});
for(const field of ['profileId','ownerId','lineageId','effectId','decisionId'])test('D05 rejects foreign '+field+' on import and release',async()=>{
 const x=mapped(),p=prepare(x),before=structuredClone(x.save),value=x.mapping[field];
 x.mapping[field]='wrong';
 await A.rejects(service(x).transact('hero',p.request));A.deepEqual(x.save,before);
 x.mapping[field]=value;
 await service(x).transact('hero',p.request);upgrade(x);
 await A.rejects(service(x).transact('hero',{...release,expectedReserveRevision:1}),/STALE_RESERVE/);
 x.mapping[field]='wrong';await A.rejects(service(x).transact('hero',release));
 A.equal(x.save.spellcraft.masteryReserves.trial.remainingRanks,1);
});
test('D05 private reserve reaches Inventorum through the persisted workflow binding',async()=>{
 const {createDiscoveryService}=await load('workflow');
 const x=mapped(),p=prepare(x);
 x.discovery.draft={title:'Test',kind:'fusion'};
 await service(x).transact('hero',p.request);
 const receipt=x.save.spellcraft.portReceipts[c.hash(['hero',p.request.requestId])];
 const before=structuredClone(x.save.spellcraft);
 const api=createDiscoveryService({
  authenticate:async actorId=>({actorId}),
  read:async actor=>({principalId:actor.actorId,actorId:x.actorId,epoch:x.epoch,saveRevision:x.revision,
   state:x.discovery,migrationBinding:receipt.migrationBinding,hostMigrationResult:{replayed:true,receipt}}),
  commit:async row=>{
   if(row.epoch!==x.epoch||row.expectedRevision!==x.revision)return false;
   x.revision=row.revision;x.discovery=row.state;return true;
  }
 });
 const done=await api.execute('hero',{type:'finalizeMigration',discoveryId:'trial',requestId:'project',expectedSaveRevision:8});
 A.equal(done.receipt.stage,'integrated');
 x.registry={sourceRevision:x.deployment.catalogRevision};
 const view=await service(x).register('hero','trial');
 A.deepEqual(view.masteryReserve,{sourceRank:4,creditedRank:3,remainingRanks:1,revision:0,hasRecordedProgress:true});
 A.ok(!JSON.stringify(view).includes('sourceProgress'));
 await A.rejects(service(x).register('foe','trial'),/UNAUTHENTICATED/);
 A.deepEqual(x.save.spellcraft,before);
});

test('D05 native save commits Discovery and mastery once, with owner/run/ledger guards',async()=>{
 const x=mapped(),p=prepare(x),runId='run1';
 const discovery={...discoveryPorts,...await load('workflow'),...await load('save-adapter')};
 Object.assign(x.discovery,{schemaVersion:1,catalogRevision:'previous',
  draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:'water',schoolKind:'magic'}});
 x.save.discovery={schemaVersion:1,ownerId:'hero',runId,records:[x.discovery],receipts:[],proposals:[]};
 x.save.persist={run_id:runId,revision:7};
 let commits=0,fail=true;
 const services={discovery,authenticate:async s=>s,load:async()=>({verified:true,ownerId:'hero',runId,
  revision:x.revision,epoch:x.epoch,save:structuredClone(x.save)}),
  resolveEvidence:async()=>({mapping:x.mapping,approval:x.approval,deployment:x.deployment}),
  sealNativeSave:(save,row)=>{save.persist.revision=row.revision;return save;},
  compareAndSwap:async row=>{
   if(fail||row.expectedRevision!==x.revision||row.epoch!==x.epoch||row.runId!==runId)return false;
   commits++;x.save=JSON.parse(JSON.stringify(row.save));x.revision=row.revision;return true;
  }};
 if(process.argv[3]){
  const harness=(await import(pathToFileURL(resolve(process.argv[3],'tests/helpers/host.cjs')))).default;
  const open=()=>{
   const g=harness.load(['newGame','persistInit','persistValid','tx']);
   g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
   g.persistInit();return g;
  };
  const initial=JSON.parse(JSON.stringify(open().S()));
  Object.assign(initial.persist,x.save.persist);
  x.save={...initial,spellcraft:x.save.spellcraft,discovery:x.save.discovery};
  services.sealNativeSave=gamePort.createSealer(()=>{
   const g=open(),s=g.S();
   for(const k of Object.keys(s))delete s[k];
   Object.assign(s,structuredClone(x.save));return g;
  });
 }
 const api=native.createNativeProgression(services),request={...p.request,expectedRunId:runId};
 const before=structuredClone(x.save);
 await A.rejects(api.transact('foe',request),/SAVE_RUN_CHANGED/);
 await A.rejects(api.transact('hero',{...request,expectedRunId:'other'}),/SAVE_RUN_CHANGED/);
 await A.rejects(api.transact('hero',request),/CAS_CONFLICT/);
 await A.rejects(native.createNativeProgression({...services,sealNativeSave:s=>s}).transact('hero',request),/NATIVE_LEDGER_RESULT/);
 A.deepEqual(x.save,before);
 fail=false;
 const first=await api.transact('hero',request);
 A.equal(x.save.discovery.records[0].stage,'integrated');
 A.equal(x.save.spellcraft.masteryReserves.trial.remainingRanks,1);
 A.deepEqual((await api.transact('hero',request)).receipt,first.receipt);
 A.equal(commits,1);upgrade(x);
 const restored=await api.transact('hero',{...release,expectedRunId:runId});
 A.equal(restored.receipt.rank,4);A.equal(commits,2);A.equal(x.save.persist.revision,9);
 A.equal(x.save.spellcraft.masteryReserves.trial.remainingRanks,0);
 A.equal(x.save.discovery.receipts.length,1);
 if(process.argv[3])A.deepEqual(x.save.persist.ledger.slice(-2).map(row=>row.rev),[8,9]);
});

test('Arkanum: real workshop, visible mentor, launch recheck and sealed completion',async()=>{
 const discovery=await load('research-launch');
 const {createWorkshop}=await import('./workshop.js');
 const mentorId=c.snapshot().schools.find(s=>s.id==='hervor').mentorIds[0],taskId='weigh';
 const stamp={ownerId:'hero',discoveryId:'trial',discoveryRevision:3,catalogRevision:c.revision};
 const state={schemaVersion:1,ownerId:'hero',id:'trial',revision:3,catalogRevision:c.revision,stage:'researching',
  draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:'hervor',schoolKind:'magic'}};
 const task={assignmentId:'A1',taskId,mentorId,learningGoal:'lever',effectId:effect,required:true,purpose:'principle',researchRevision:8};
 const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:'R1',complete:true,tasks:[task]};
 const catalog={verified:true,revision:'R1',disciplines:['Electrica'],tasks:[{id:taskId,disciplineId:'Electrica',
  status:'implemented',learningGoals:['lever'],effectIds:[effect]}]};
 const access={...stamp,verified:true,researchCatalogRevision:'R1',visibleMentorIds:[mentorId],reachableMentorIds:[mentorId],
  visibleTaskIds:[taskId],availableTaskIds:[taskId]};
 const context={...stamp,verified:true,runId:'save1',saveRevision:7,epoch:1,mode:'world',hostReady:true};
 const request={requestId:'req1',discoveryId:'trial',planId:'P1',assignmentId:'A1',expectedSaveRevision:7,expectedRunId:'save1'};
 const input={context,state,registry,assignment,catalog,access};
 let attempt,calls=0;
 const shop=createWorkshop({discovery,authenticate:async actorId=>({actorId}),load:async()=>input,
  resolveTrial:async()=>({taskId,verified:true,researchCatalogRevision:'R1',trial:'weigh',stage:0,seed:9}),
  commitLaunch:async x=>{calls++;attempt=x;return {committed:true,attempt:x,attemptId:'T1'};}});
 await A.rejects(shop.launch('foe',request));
 access.reachableMentorIds=[];await A.rejects(shop.launch('hero',request));access.reachableMentorIds=[mentorId];
 const puzzle=await shop.launch('hero',request);
 A.deepEqual(puzzle.prompt,{left:2,arm:2,right:1});A.equal(calls,1);
 const record=hostContext().research,attempts=[{...attempt,completionId:record.completionId,verified:true}];
 const records=[{planId:'P1',verified:true,assignmentId:'A1',taskId,record}];
 const review=()=>shop.evidence({...input,records},attempts).proof;
 const before=structuredClone({context,state,assignment,catalog,access,records,attempts});
 A.equal(review().researchComplete,true);
 A.equal(review().castAllowed,undefined);
 A.deepEqual({context,state,assignment,catalog,access,records,attempts},before);
 A.equal(input.registry,registry);
 // A saved attempt from another run/plan/catalogue must not qualify even
 // when the original solver accepts the numerical answer.
 for(const patch of [{runId:'other'},{planId:'other'},{researchCatalogRevision:'other'},{completionId:'other'}]){
  const original=attempts[0];attempts[0]={...original,...patch};
  A.equal(review().researchComplete,false);attempts[0]=original;
 }
 record.seed++;A.equal(review().researchComplete,false);
 record.seed--;record.answer=3;A.equal(review().researchComplete,false);
});
test('Discovery identifies each specialist by its original operation and roles',()=>{
 const spells=c.spellSnapshot(),entries=spells.entries.filter(e=>e.specialist);
 A.equal(entries.length,85);
 for(const e of entries){
  const d=validateDraft({...draft,...e.draft,kind:e.kind==='fusion'?'fusion':'core'});
  A.ok(compareNovelty(d,spells).matches.includes(e.id),e.id);
 }
});

test('W15c/W16b: actual design task identities pass through original Discovery launch and existing workshop',async()=>{
 const discovery=await load('research-launch'),bridge=await load('research-bridge');
 const {createWorkshop}=await import('./workshop.js');
 const {createResearchSource}=await import('./research-source.js');
 const {designSnapshot}=await import('./research-index.js');
 const stamp={ownerId:'hero',discoveryId:'trial',discoveryRevision:3,catalogRevision:c.revision};
 const context={...stamp,verified:true,runId:'save1',saveRevision:7,epoch:1,mode:'world',hostReady:true};
 const installation={...context,designRevision:designSnapshot().revision,installationRevision:'i1',trials:[
  {taskId:'MEC-001',trial:'weigh',verified:true},{taskId:'OPT-001',trial:'mirror',verified:true},{taskId:'ELE-006',trial:'nodeRead',verified:true}]};
 let allocated=0,committed=0;
 const source=createResearchSource({readInstallation:async()=>installation,allocateTrial:async(b,trial)=>{
  allocated++;return {verified:true,taskId:b.taskId,trial,researchCatalogRevision:b.researchCatalogRevision,stage:0,seed:9};
 }});
 const catalog=await source.catalog(context);
 for(const [taskId,effectId,schoolId,expected] of [
  ['MEC-001','006','kraft',{left:2,arm:2,right:1}],
  ['OPT-001','pair:heiligeslicht:umlenkfeld','illu',{target:{x:Math.cos(-Math.PI/2),y:-1}}],
  ['ELE-006','hexblitz','hex',{all:6,lamp:3}]
 ]){
  const mentorId=c.snapshot().schools.find(s=>s.id===schoolId).mentorIds[0];
  const state={schemaVersion:1,ownerId:'hero',id:'trial',revision:3,catalogRevision:c.revision,stage:'researching',
   draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:schoolId,schoolKind:'magic'}};
  const task={assignmentId:'A1',taskId,mentorId,learningGoal:taskId+'-goal',effectId,required:true,purpose:'principle',researchRevision:8};
  const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:catalog.revision,complete:true,tasks:[task]};
  const access={...stamp,verified:true,researchCatalogRevision:catalog.revision,visibleMentorIds:[mentorId],reachableMentorIds:[mentorId],
   visibleTaskIds:[taskId],availableTaskIds:[taskId]};
  const request={requestId:'req1',discoveryId:'trial',planId:'P1',assignmentId:'A1',expectedSaveRevision:7,expectedRunId:'save1'};
  const input={context,state,registry:local,assignment,catalog,access};
  let attempt;
  const shop=createWorkshop({discovery,authenticate:async actorId=>({actorId}),load:async()=>input,resolveTrial:source.resolveTrial,
   commitLaunch:async x=>{committed++;attempt=x;return {committed:true,attempt:x,attemptId:'T1'};}});
  const plan=bridge.planDiscoveryResearch(input);
  A.equal(plan.complete,true);A.equal(plan.tasks[0].status,'available'); // decision 59: real registry complete
  access.reachableMentorIds=[];await A.rejects(shop.launch('hero',request),/TASK_UNAVAILABLE/);access.reachableMentorIds=[mentorId];
  access.visibleMentorIds=[];await A.rejects(shop.launch('hero',request),/TASK_UNAVAILABLE/);access.visibleMentorIds=[mentorId];
  await A.rejects(shop.launch('foe',request));
  const puzzle=await shop.launch('hero',request);
  A.equal(puzzle.attemptId,'T1');A.equal(attempt.taskId,taskId);A.equal(attempt.learningGoal,taskId+'-goal');
  if(taskId==='OPT-001'){A.ok(Math.abs(puzzle.prompt.target.x-expected.target.x)<1e-8);A.equal(puzzle.prompt.target.y,-1);}
  else if(taskId==='ELE-006'){A.ok(Number.isInteger(puzzle.prompt.all));A.ok(puzzle.prompt.all>puzzle.prompt.lamp);}
  else A.deepEqual(puzzle.prompt,expected);
  A.equal(Object.hasOwn(puzzle,'answer'),false);A.equal(Object.hasOwn(puzzle,'seed'),false);
  // Discovery uses qualified fusion IDs. Syntax alone cannot grant access:
  // the exact effect must still be a member of this installed task.
  for(const effectId of ['pair:unknown:unknown','constructor','__proto__','bad id','pair:'+ 'x'.repeat(124),null]){
   await A.rejects(source.resolveTrial({...attempt,effectId}),/DESIGN_TRIAL_BINDING|DESIGN_TRIAL_UNAVAILABLE/);
  }
  const foreignEffect=taskId==='MEC-001'?'pair:heiligeslicht:umlenkfeld':'006';
  if(!catalog.tasks.find(t=>t.id===taskId).effectIds.includes(foreignEffect))
   await A.rejects(source.resolveTrial({...attempt,effectId:foreignEffect}),/DESIGN_TRIAL_UNAVAILABLE/);
 }
 A.equal(allocated,3);A.equal(committed,3);
});

test('W16b: shared design-bound launch and completion use one receipt transaction, not two',async()=>{
 const discovery={...await load('research-launch'),...await load('research-completion')};
 const {createDesignWorkshop}=await import('./workshop.js');
 const {projectCatalog}=await import('./research-source.js');
 const {designSnapshot}=await import('./research-index.js');
 const stamp={ownerId:'hero',discoveryId:'trial',discoveryRevision:3,catalogRevision:c.revision};
 for(const [taskId,effectId,schoolId,trial,answer,wrong] of [
  ['MEC-001','006','kraft','weigh',4,1],['OPT-001','pair:heiligeslicht:umlenkfeld','illu','mirror',3,1],
  ['ELE-006','hexblitz','hex','nodeRead',3,1]
 ]){
  const context={...stamp,verified:true,runId:'save1',saveRevision:7,epoch:1,mode:'world',hostReady:true};
  const installation={...context,designRevision:designSnapshot().revision,installationRevision:'i1',trials:[{taskId,trial,verified:true}]};
  const catalogue=projectCatalog(installation);
  const state={schemaVersion:1,ownerId:'hero',id:'trial',revision:3,catalogRevision:c.revision,stage:'researching',
   draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:schoolId,schoolKind:'magic'}};
  const mentorId=c.snapshot().schools.find(s=>s.id===schoolId).mentorIds[0],learningGoal=taskId+'-goal';
  const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:catalogue.revision,complete:true,tasks:[
   {assignmentId:'A1',taskId,mentorId,learningGoal,effectId,required:true,purpose:'principle',researchRevision:8}]};
  const access={...stamp,verified:true,researchCatalogRevision:catalogue.revision,visibleMentorIds:[mentorId],reachableMentorIds:[mentorId],visibleTaskIds:[taskId],availableTaskIds:[taskId]};
  const base={context,state,registry:local,assignment,access};
  let attempt,launches=0,commits=0,lose=false,patch={};
  const receipts=new Map();
  const ports={discovery,authenticate:async actorId=>({actorId}),load:async()=>base,readInstallation:async()=>installation,
   allocateTrial:async(b,t)=>({verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,stage:0,seed:9}),
   commitLaunch:async a=>{launches++;attempt={...a,verified:true,status:'open',attemptId:'T1',helpLevel:0};context.saveRevision++;return {committed:true,attempt:a,attemptId:'T1'};},
   loadAttempt:async(actor,q)=>({...base,attempt:{...attempt,...patch},priorReceipt:receipts.get(q.requestId)}),
   completeExisting:async(session,o,validate)=>{
    A.equal(session,'hero');A.equal(o.expectedSaveRevision,context.saveRevision);A.equal(attempt.status,'open');A.ok(!receipts.has(o.requestId));
    const record=o.success?{...o,confirmed:true,success:true,completionId:'C1',revision:o.researchRevision}:null;
    validate(record);
    const receipt={...o,verified:true,ownerId:o.actorId,saveRevision:o.expectedSaveRevision+1};
    receipts.set(o.requestId,structuredClone(receipt));context.saveRevision=receipt.saveRevision;commits++;
    if(o.success)attempt.status='completed';
    if(lose)throw Error('response lost');
    return {committed:true,receipt,record};
   }};
  const shop=createDesignWorkshop(ports);
  await shop.launch('hero',{requestId:'launch1',discoveryId:'trial',planId:'P1',assignmentId:'A1',expectedSaveRevision:7,expectedRunId:'save1'});
  A.equal(launches,1);
  const bad={requestId:'wrong1',attemptId:'T1',expectedRunId:'save1',expectedSaveRevision:8,answer:wrong};
  A.deepEqual(await shop.complete('hero',bad),{attemptId:'T1',success:false,saveRevision:9,replayed:false});
  A.deepEqual(await shop.complete('hero',bad),{attemptId:'T1',success:false,saveRevision:9,replayed:true});
  A.equal(commits,1);
  const q={...bad,requestId:'correct1',expectedSaveRevision:9,answer};
  patch={trial:trial==='weigh'?'mirror':'weigh'};
  await A.rejects(shop.complete('hero',q),/DESIGN_COMPLETION_ATTEMPT/);patch={};
  access.reachableMentorIds=[];await A.rejects(shop.complete('hero',q),/TASK_UNAVAILABLE/);access.reachableMentorIds=[mentorId];
  A.equal(commits,1);lose=true;
  await A.rejects(shop.complete('hero',q),/response lost/);lose=false;
  A.equal(commits,2);A.equal(attempt.status,'completed');
  A.deepEqual(await createDesignWorkshop(ports).complete('hero',q),{attemptId:'T1',success:true,saveRevision:10,replayed:true});
  A.equal(commits,2);
  const receipt=receipts.get(q.requestId);receipt.epoch++;
  await A.rejects(shop.complete('hero',q),/DESIGN_COMPLETION_SCOPE/);receipt.epoch--;
  await A.rejects(shop.complete('foe',q));
  await A.rejects(shop.complete('hero',{...q,answer:wrong}),/ATTEMPT_REQUEST_REUSED/);
  A.equal(commits,2);
 }
});

async function nativeWorldFixture(){
 const h=(await import(pathToFileURL(resolve(process.argv[3],'tests/helpers/host.cjs')))).default;
 const open=()=>{const g=h.load(['newGame','persistInit','persistValid','tx']);g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();return g;};
 const g=open(),initial=JSON.parse(JSON.stringify(g.S())),runId=initial.persist.run_id;
 const x=hostContext();x.save={...initial,spellcraft:x.save.spellcraft,discovery:{schemaVersion:1,ownerId:'hero',runId,records:[{schemaVersion:1,id:'trial',ownerId:'hero',revision:3,catalogRevision:c.revision,stage:'simulated',draft:structuredClone(draft)}],receipts:[],proposals:[]}};
 x.revision=x.save.persist.revision;x.epoch=1;x.commits=0;
 const discovery={...discoveryPorts,...await load('workflow'),...await load('save-adapter')};
 const scope={ownerId:'hero',discoveryId:'trial',profileId:'experiment1',discoveryRevision:3};
 const ports={discovery,authenticate:async s=>({verified:true,principalId:s,ownerId:s}),validateSave:s=>g.persistValid(s),
  load:async()=>({verified:true,ownerId:'hero',runId,revision:x.revision,epoch:x.epoch,save:structuredClone(x.save)}),
  authorizeWrite:async row=>({...row,verified:true,allowed:true}),
  sealNativeSave:gamePort.createSealer(()=>{const n=open(),s=n.S();for(const k of Object.keys(s))delete s[k];Object.assign(s,structuredClone(x.save));return n;}),
  compareAndSwap:async row=>{
   if(row.ownerId!=='hero'||row.principalId!=='hero'||row.runId!==runId||row.expectedRevision!==x.revision||row.epoch!==x.epoch)return false;
   x.commits++;x.save=structuredClone(row.save);x.revision=row.revision;x.epoch=row.nextEpoch;return true;
  },
  readWorldInventory:async e=>({verified:true,complete:true,runId,...scope,epoch:e.epoch,saveRevision:e.revision,effects:[]}),
  resolveEvidence:async(e,q)=>({revocation:{...scope,actorId:'hero',verified:true,epoch:e.epoch,requestId:q.requestId,decisionId:'review1',reason:'routine',provenanceVerified:true,adapterCoverageVerified:true}})};
 return {x,ports,scope,q:{kind:'revoke',discoveryId:'trial',requestId:'stop1',expectedRunId:runId,expectedRevision:x.revision,expectedEpoch:x.epoch}};
}
for(const reason of ['routine','exploit','critical-bug'])test('T1 native zero-effect D04: '+reason,{skip:!process.argv[3]},async()=>{
 const {x,ports,q}=await nativeWorldFixture(),old=structuredClone(x.save),baseEvidence=ports.resolveEvidence;
 ports.resolveEvidence=async(...a)=>{const e=await baseEvidence(...a);e.revocation.reason=reason;return e;};
 const api=native.createVerifiedWorldRevocation(ports);
 await A.rejects(api.transact('foe',q),/NATIVE_SAVE_BINDING/);
 await A.rejects(api.transact('hero',{...q,expectedRunId:'other'}),/NATIVE_SAVE_BINDING/);
 await A.rejects(api.transact('hero',{...q,expectedEpoch:2}),/STALE_NATIVE_SAVE/);
 await A.rejects(native.createVerifiedWorldRevocation({...ports,authorizeWrite:async()=>({verified:true,allowed:false})}).transact('hero',q),/NATIVE_WRITE_DENIED/);
 await A.rejects(native.createVerifiedWorldRevocation({...ports,compareAndSwap:async()=>false}).transact('hero',q),/CAS_CONFLICT/);
 A.deepEqual(x.save,old);A.equal(x.commits,0);
 const result=await api.transact('hero',q);
 A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,0);A.equal(x.epoch,2);A.equal(x.commits,1);
 A.equal(x.save.persist.revision,q.expectedRevision+1);A.equal(x.save.persist.ledger.at(-1).rev,x.revision);
 A.deepEqual(x.save.hero,old.hero);A.deepEqual(x.save.discovery,old.discovery);A.deepEqual(x.save.spellcraft.progress,old.spellcraft.progress);
 A.deepEqual((await native.createVerifiedWorldRevocation(ports).transact('hero',q)).receipt,result.receipt);
 A.equal(x.commits,1);await A.rejects(api.transact('hero',{...q,expectedEpoch:2}),/REQUEST_REUSED/);
 const marker=x.save.spellcraft.experimental.trial.revocation,decision=marker.decisionId;marker.decisionId='wrong';
 await A.rejects(api.transact('hero',q),/NATIVE_REVOCATION_UNCONFIRMED/);marker.decisionId=decision;A.equal(x.commits,1);
});
test('T1 native D04 requires actual scoped complete effect coverage and does not retry unknown commits',{skip:!process.argv[3]},async()=>{
 const {x,ports,q}=await nativeWorldFixture(),old=structuredClone(x.save),read=ports.readWorldInventory;
 for(const patch of [{complete:false},{profileId:'wrong'},{epoch:9},{effects:[{instanceId:'world-effect'}]}]){
  await A.rejects(native.createVerifiedWorldRevocation({...ports,readWorldInventory:async e=>({...await read(e),...patch})}).transact('hero',q),/NATIVE_EFFECT_PROJECTION_REQUIRED/);
 }
 A.equal(x.commits,0);A.deepEqual(x.save,old);
 const cas=ports.compareAndSwap;
 const api=native.createVerifiedWorldRevocation({...ports,compareAndSwap:async row=>{await cas(row);throw Error('response lost');}});
 await A.rejects(api.transact('hero',q),/response lost/);A.equal(x.commits,1);
 A.equal((await native.createVerifiedWorldRevocation(ports).transact('hero',q)).replayed,true);A.equal(x.commits,1);
});
test('T1 verified native progression uses native ledger and shared CAS boundary',{skip:!process.argv[3]},async()=>{
 const {x,ports,q}=await nativeWorldFixture(),m=mapped(),p=prepare(m);
 x.save.spellcraft=structuredClone(m.save.spellcraft);
 Object.assign(m.discovery,{schemaVersion:1,catalogRevision:'previous',draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:'water',schoolKind:'magic'}});
 x.save.discovery.records=[m.discovery];
 const request={...p.request,expectedRevision:x.revision,expectedRunId:q.expectedRunId};
 // prepare() binds the original fixture revision, so rebuild with actual native revision.
 m.revision=x.revision;m.epoch=x.epoch;const next=prepare(m);
 Object.assign(m.discovery,{schemaVersion:1,catalogRevision:'previous',draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:'water',schoolKind:'magic'}});
 x.save.discovery.records=[m.discovery];
 const api=native.createVerifiedNativeProgression({...ports,resolveEvidence:async()=>({mapping:m.mapping,approval:m.approval,deployment:m.deployment})});
 const before=structuredClone(x.save);
 const result=await api.transact('hero',{...next.request,expectedRunId:request.expectedRunId});
 A.equal(result.receipt.rank,3);A.equal(x.commits,1);A.equal(x.epoch,1);
 A.equal(x.save.discovery.records[0].stage,'integrated');A.deepEqual(x.save.hero,before.hero);
 A.equal((await api.transact('hero',{...next.request,expectedRunId:request.expectedRunId})).replayed,true);A.equal(x.commits,1);
});

test('T1 simultaneous native D04 requests share one CAS, no duplicate ledger or epoch',{skip:!process.argv[3]},async()=>{
 const {x,ports,q}=await nativeWorldFixture(),cas=ports.compareAndSwap;
 let arrivals=0,release;
 const barrier=new Promise(r=>release=r);
 const api=native.createVerifiedWorldRevocation({...ports,compareAndSwap:async row=>{
  if(++arrivals===2)release();await barrier;return cas(row);
 }});
 const outcomes=await Promise.allSettled([api.transact('hero',q),api.transact('hero',q)]);
 A.equal(outcomes.filter(v=>v.status==='fulfilled').length,1);A.equal(x.commits,1);A.equal(x.epoch,2);
 A.equal(x.save.persist.revision,q.expectedRevision+1);
 A.equal((await api.transact('hero',q)).replayed,true);A.equal(x.commits,1);
});

test('T1a local slot port: actual native D04 ledger, no second store, reload and replay',{skip:!process.argv[3]},async()=>{
 const {x,ports,q}=await nativeWorldFixture();
 const {createLocalSavePorts,localEpoch}=await import('./local-save.mjs');
 const key='valcrest-save-2',data=new Map([[key,JSON.stringify(x.save)],['valcrest-save','untouched']]);
 let ready=true,slot=2,deny=false,writes=0,adoptions=0,lose=false,failWrite=false,locked=false;
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{A.equal(locked,true);if(failWrite)throw Error('quota');writes++;data.set(k,v);}};
 const locks={request:async(k,o,fn)=>{A.equal(k,'valcrest-save:'+key);A.equal(o.mode,'exclusive');A.equal(locked,false);locked=true;try{return await fn();}finally{locked=false;}}};
 const config={storage,locks,active:()=>({slot,ownerId:'hero',ready,save:x.save}),validateSave:ports.validateSave,
  authorizeMutation:()=>!deny,adopt:({slot:s,key:k,save})=>{A.equal(s,2);A.equal(k,key);if(lose)throw Error('adopt lost');x.save=save;adoptions++;}};
 let local=createLocalSavePorts(config);
 const api=()=>native.createVerifiedWorldRevocation({...ports,...local});
 const request={...q,expectedEpoch:0},initial=structuredClone(x.save);
 A.equal(localEpoch(x.save,'hero'),0);
 await A.rejects(api().transact({},request),/NATIVE_AUTH/);
 deny=true;await A.rejects(api().transact(local.session,request),/NATIVE_WRITE_DENIED/);deny=false;
 ready=false;await A.rejects(api().transact(local.session,request),/LOCAL_SAVE_CONTEXT/);ready=true;
 slot=1;await A.rejects(api().transact(local.session,request),/LOCAL_CHECKPOINT_STALE/);slot=2;
 failWrite=true;await A.rejects(api().transact(local.session,request),/CAS_CONFLICT/);failWrite=false;
 A.equal(writes,0);A.equal(adoptions,0);A.deepEqual(x.save,initial);
 lose=true;await A.rejects(api().transact(local.session,request),/LOCAL_COMMIT_UNCONFIRMED/);lose=false;
 A.equal(writes,1);A.equal(adoptions,0);A.deepEqual(x.save,initial);
 // Simulate native reload from the same existing slot, with a fresh host-local
 // binding. A lost response must not debit or write a second transaction.
 x.save=JSON.parse(data.get(key));local=createLocalSavePorts(config);
 const replay=await api().transact(local.session,request);
 A.equal(replay.replayed,true);A.equal(writes,1);A.equal(localEpoch(x.save,'hero'),1);
 A.equal(x.save.persist.revision,request.expectedRevision+1);
 A.equal(x.save.persist.ledger.at(-1).rev,x.save.persist.revision);
 A.deepEqual(x.save.hero,initial.hero);A.deepEqual(x.save.discovery,initial.discovery);
 A.equal(data.get('valcrest-save'),'untouched');A.equal(data.size,2);
 const corrupt=structuredClone(x.save);corrupt.spellcraft.experimental.trial.revocation.epoch=2;
 A.throws(()=>localEpoch(corrupt,'hero'),/LOCAL_EPOCH_MARKER/);
 const lost=structuredClone(x.save);lost.spellcraft.portReceipts={};
 A.throws(()=>localEpoch(lost,'hero'),/LOCAL_EPOCH_MARKER/);
});

if(process.argv[3])test('T1c local workshop: three reference trials, actual native ledger, reload, abort, no duplicate impact',async()=>{
 const {createNativeWorkshopHost}=await import('./native-workshop-host.js');
 const {nativeName}=await import('./native-research-access.js');
 const {readProgress}=await import('./research-progress.js');
 const {readRule:canonicalRule,quote}=await import('./research-rules.js');
 const {projectCatalog}=await import('./research-source.js');
 const {designSnapshot}=await import('./research-index.js');
 const d={...await load('research-launch'),...await load('research-completion'),...await load('save-adapter'),...await load('registry')};
 A.deepEqual(createNativeWorkshopHost(),{enabled:false});
 A.throws(()=>createNativeWorkshopHost({enabled:true}),/WORKSHOP_HOST_PORTS/);
 const harness=(await import(pathToFileURL(resolve(process.argv[3],'tests/helpers/host.cjs')))).default;
 const copy=x=>structuredClone(x);
 const names=['newGame','persistInit','persistValid','tx','gainXP','payCost','hasMats','addMat','MATS','SUBJ','KRAFTSCHULE','vcWorkshopHere','chronoOpen','kraftOpen','canKraft','spellcraftNativeWorkshopPorts','saveOriginal:save','flush','loadSave','vcSaveBaseline','lkey'];
 function open(storage){
  const g=harness.load(names,{storage});
  g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
  g.persistInit();return g;
 }
 function adopt(g,s){const to=g.S();for(const k of Object.keys(to))delete to[k];Object.assign(to,copy(s));return g;}
 for(const [taskId,effectId,schoolId,trial,answer,wrong] of [
  ['MEC-001','006','kraft','weigh',4,1],['OPT-001','pair:heiligeslicht:umlenkfeld','illu','mirror',3,1],
  ['ELE-006','hexblitz','hex','nodeRead',3,1]
 ]){
  const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
  let g=open(storage),s=g.S();s.combat=null;s.spellcraft={revision:0};s.hero.mana=20;s.hero.mats.staub=3;
  const runId=s.persist.run_id,stamp={ownerId:'hero',discoveryId:'trial',discoveryRevision:3,catalogRevision:c.revision};
  const context={...stamp,verified:true,runId,saveRevision:s.persist.revision,epoch:1,mode:'world',hostReady:true};
  const installation={...context,designRevision:designSnapshot().revision,installationRevision:'i1',trials:[{taskId,trial,verified:true}]};
  const catalogue=projectCatalog(installation);
  const state={schemaVersion:1,ownerId:'hero',id:'trial',revision:3,catalogRevision:c.revision,stage:'researching',
   draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:schoolId,schoolKind:'magic'}};
  s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
  const mentorId=c.snapshot().schools.find(s=>s.id===schoolId).mentorIds[0],learningGoal=taskId+'-goal';
  const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:catalogue.revision,complete:true,tasks:[
   {assignmentId:'A1',taskId,mentorId,learningGoal,effectId,required:true,purpose:'principle',researchRevision:8}]};
  // Native scene and tutor gates, not a pre-authorized list of reachable IDs.
  // Fixtures place the mentor; no new NPC schedule or story rule is created.
  s.loc=schoolId==='kraft'?'gosse':'arkanum';
  s.scene={loc:s.loc,ort:'Zauberwerkstatt'};
  if(schoolId==='kraft'){s.rep.Schattenhand=40;s.min=1200;}
  const tutorName=nativeName(g,mentorId)[0];A.ok(tutorName);
  s.present=[tutorName];
  let impacts=0,stale=false,fail=false,ruleMode='valid',epoch=1,installationMode='valid',assignmentMode='valid';
  const readRule=(_base,o,kind)=>{
    if(fail)throw Error('host resources unavailable');
    // Explicit fixture-only policy. Native game writers apply it, not test arithmetic.
    return {verified:ruleMode!=='missing',kind,actorId:o.actorId,runId:o.runId,requestId:o.requestId,
     taskId:o.taskId,expectedSaveRevision:o.expectedSaveRevision,
     mana:kind==='launch'?(ruleMode==='insufficient'?200:2):0,
     materials:kind==='launch'?{[ruleMode==='unknown-material'?'unknown-material':'staub']:1}:{},
     xp:ruleMode==='illegal-xp'?3:0,researchXP:kind==='complete-success'?10:undefined,
     minutes:kind==='launch'?quote(taskId).minutes:0};
   };
  const mk=()=>{
   const ports=g.spellcraftNativeWorkshopPorts();
   const api=createNativeWorkshopHost({enabled:true,game:{...ports.game,save:g.saveOriginal,tx:(...args)=>{
    const result=g.tx(...args);if(result.status==='ok')impacts++;return result;
   }},discovery:d,authenticate:async actorId=>({actorId}),
   authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),
   readEpoch:()=>epoch,
   readAssignment:async(env,current,cat)=>{
    A.equal(current.id,state.id);A.equal(env.revision,g.S().persist.revision);A.equal(cat.revision,catalogue.revision);
    return {...assignment,ownerId:assignmentMode==='foreign'?'foe':'hero'};
   },
   readInstallation:async()=>({...installation,runId:installationMode==='foreign'?'wrong-run':runId}),
   allocateTrial:async(b,t)=>{if(stale)g.U().slot=2;return {verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,stage:0,seed:9};},
   readRule,openIsolated:ports.openIsolated});
   return {launch:api.openResearch,complete:api.completeResearch,abort:api.abortResearch,help:api.helpResearch};
  };
  g.U().slot=1;storage.setItem(g.lkey(1),JSON.stringify(s));g.vcSaveBaseline(g.lkey(1),true);
  const launch={requestId:'launch1',discoveryId:'trial',planId:'P1',assignmentId:'A1',expectedSaveRevision:s.persist.revision,expectedRunId:runId};
  const beforeHost=copy(s);
  await A.rejects(mk().launch('foe',launch),/WORKSHOP_HOST_OWNER/);
  installationMode='foreign';await A.rejects(mk().launch('hero',launch),/WORKSHOP_HOST_INSTALLATION/);installationMode='valid';
  assignmentMode='foreign';await A.rejects(mk().launch('hero',launch),/WORKSHOP_HOST_ASSIGNMENT/);assignmentMode='valid';
  A.deepEqual(s,beforeHost);
  const oldPlace=s.scene.ort;s.scene.ort='geschlossene Zauberwerkstatt';
  await A.rejects(mk().launch('hero',launch),/TASK_UNAVAILABLE/);s.scene.ort=oldPlace;
  if(schoolId==='kraft'){
   s.min=720;await A.rejects(mk().launch('hero',launch),/TASK_UNAVAILABLE/);s.min=1200;
  }
  stale=true;await A.rejects(mk().launch('hero',launch),/STALE_NATIVE_SAVE/);stale=false;g.U().slot=1;
  A.equal(impacts,0);
  fail=true;await A.rejects(mk().launch('hero',launch),/host resources unavailable/);fail=false;
  A.equal(s.hero.mana,20);A.equal(s.persist.revision,launch.expectedSaveRevision);
  for(const [mode,error] of [['missing',/WORKSHOP_NATIVE_RULE/],['insufficient',/WORKSHOP_NATIVE_RESOURCES/],['unknown-material',/WORKSHOP_NATIVE_MATERIAL/],['illegal-xp',/WORKSHOP_HERO_XP_NOT_AUTHORIZED/]]){
   const before=copy(s);ruleMode=mode;await A.rejects(mk().launch('hero',launch),error);A.deepEqual(s,before);A.equal(impacts,0);
  }
  ruleMode='valid';
  const nativeMinute=s.day*1440+s.min;
  const first=await mk().launch('hero',launch);
  A.equal(s.day*1440+s.min,nativeMinute+quote(taskId).minutes);
  A.ok(s.hero.mana>=18);A.equal(s.hero.mats.staub,2);A.equal(impacts,1);
  A.deepEqual(await mk().launch('hero',launch),first);A.equal(impacts,1);A.equal(s.hero.mats.staub,2);
  A.equal(s.day*1440+s.min,nativeMinute+quote(taskId).minutes);
  const bad={requestId:'wrong1',attemptId:first.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer:wrong};
  const xp=s.hero.xp;
  A.equal((await mk().complete('hero',bad)).success,false);A.equal(s.hero.xp,xp);
  A.equal((await mk().complete('hero',bad)).replayed,true);A.equal(impacts,2);
  const resume={...launch,requestId:'resume1',expectedSaveRevision:s.persist.revision};
  const beforeResume=copy(s);
  A.deepEqual(await mk().launch('hero',resume),first);A.deepEqual(s,beforeResume);A.equal(impacts,2);
  s.present=[];await A.rejects(mk().launch('hero',resume),/TASK_UNAVAILABLE/);s.present=[tutorName];
  await A.rejects(mk().launch('foe',resume),/WORKSHOP_HOST_OWNER/);
  // A real reload of the open attempt, before the correct answer.
  await g.flush();const openSaved=JSON.parse(await g.loadSave(1));g=adopt(open(storage),openSaved);s=g.S();
  g.U().slot=1;g.vcSaveBaseline(g.lkey(1),true);
  A.deepEqual(await mk().launch('hero',{...resume,requestId:'resumeAfterReload'}),first);
  A.equal(s.hero.mats.staub,2);A.equal(s.persist.ledger.length,2);A.equal(impacts,2);
  A.equal(s.day*1440+s.min,nativeMinute+quote(taskId).minutes);
  const hint={requestId:'hint1',attemptId:first.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,level:1};
  const beforeHint=copy(s);
  await A.rejects(mk().help('hero',{...hint,level:3}),/WORKSHOP_HELP_SEQUENCE/);
  await A.rejects(mk().help('hero',{...hint,level:4}),/WORKSHOP_HELP_REQUEST/);
  await A.rejects(mk().help('foe',hint),/WORKSHOP_HOST_OWNER/);
  A.deepEqual(s,beforeHint);
  const h1=await mk().help('hero',hint);
  A.equal(h1.helpLevel,1);A.equal(h1.dialogue.mentorName,tutorName);A.equal(h1.dialogue.title,'Denkanstoß');
  A.deepEqual(await mk().help('hero',hint),{...h1,replayed:true});
  await A.rejects(mk().help('hero',{...hint,level:2}),/WORKSHOP_REQUEST_REUSED/);
  const h2=await mk().help('hero',{...hint,requestId:'hint2',level:2,expectedSaveRevision:s.persist.revision});
  A.equal(h2.helpLevel,2);A.equal(h2.dialogue.title,'Erkenntnis');
  const again=await mk().help('hero',{...hint,requestId:'reread',expectedSaveRevision:s.persist.revision});
  A.equal(again.helpLevel,2);A.equal(again.replayed,true);
  A.equal(impacts,4);A.equal(s.day*1440+s.min,nativeMinute+quote(taskId).minutes);
  await g.flush();g=adopt(open(storage),JSON.parse(await g.loadSave(1)));s=g.S();g.U().slot=1;g.vcSaveBaseline(g.lkey(1),true);
  A.equal(s.spellcraft.workshop.attempts[first.attemptId].helpLevel,2);
  const good={...bad,requestId:'good1',answer,expectedSaveRevision:s.persist.revision};
  s.present=[];await A.rejects(mk().complete('hero',good),/TASK_UNAVAILABLE/);s.present=[tutorName];
  const passed=await mk().complete('hero',good);A.equal(passed.success,true);A.equal(s.hero.xp,xp);A.equal(impacts,5);
  const discipline=catalogue.tasks.find(t=>t.id===taskId).disciplineId;
  A.equal(readProgress(s.spellcraft.workshop,'hero',runId).totalsHundredths[discipline],1050);
  await g.flush();
  const persisted=JSON.parse(await g.loadSave(1));A.equal(persisted.hero.xp,xp);
  A.equal(readProgress(persisted.spellcraft.workshop,'hero',runId).awards[taskId].xpHundredths,1050);
  A.equal(persisted.spellcraft.workshop.attempts[first.attemptId].status,'completed');A.equal(persisted.hero.mats.staub,2);
  g=adopt(open(storage),persisted);s=g.S();g.U().slot=1;g.vcSaveBaseline(g.lkey(1),true);
  A.deepEqual(await mk().complete('hero',good),{...passed,replayed:true});
  await A.rejects(mk().complete('hero',{...good,answer:wrong}),/WORKSHOP_REQUEST_REUSED/);
  await A.rejects(mk().complete('foe',good));
  await A.rejects(mk().launch('hero',{...launch,requestId:'again',expectedSaveRevision:s.persist.revision}),/WORKSHOP_ATTEMPT_EXISTS/);
  A.equal(impacts,5);A.equal(s.persist.ledger.length,5);
  // New reviewed assignment version may be opened; explicit abort uses its
  // own ledger entry and never grants completion/XP.
  assignment.tasks[0].researchRevision++;
  const second=await mk().launch('hero',{...launch,requestId:'launch2',expectedSaveRevision:s.persist.revision});
  const abort={requestId:'abort',attemptId:second.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision};
  const r=await mk().abort('hero',abort);A.equal(r.status,'aborted');A.equal(s.hero.xp,xp);
  A.equal((await mk().abort('hero',abort)).replayed,true);
  await A.rejects(mk().complete('hero',{...good,attemptId:second.attemptId,requestId:'afterAbort',expectedSaveRevision:s.persist.revision}),/ATTEMPT_BINDING/);
  A.equal(impacts,7);A.equal(s.persist.ledger.length,7);A.equal(s.hero.mats.staub,1);
  A.equal(s.spellcraft.workshop.attempts[second.attemptId].helpLevel,2);
  A.equal(readProgress(s.spellcraft.workshop,'hero',runId).totalsHundredths[discipline],1050);
 }
});

if(process.argv[3])test('T3 existing-save D05 migration and reserve release with real native tx, save and reload',async()=>{
 const {createLocalProgression}=await import('./local-progression.js');
 const x=mapped(),p=prepare(x),runId='run1';
 const discovery={...discoveryPorts,...await load('workflow'),...await load('save-adapter')};
 Object.assign(x.discovery,{schemaVersion:1,catalogRevision:'previous',draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:'water',schoolKind:'magic'}});
 const h=(await import(pathToFileURL(resolve(process.argv[3],'tests/helpers/host.cjs')))).default;
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const names=['newGame','persistInit','persistValid','tx','coreXP','coreLv','coreRank','saveOriginal:save','flush','loadSave','vcSaveBaseline','lkey'];
 function open(store){
  const g=h.load(names,{storage:store});
  g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();return g;
 }
 function adopt(g,s){const to=g.S();for(const k of Object.keys(to))delete to[k];Object.assign(to,structuredClone(s));return g;}
 let g=open(storage),s=g.S();
 s.persist.run_id=runId;s.persist.revision=7;
 s.spellcraft=structuredClone(x.save.spellcraft);
 s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[x.discovery],receipts:[],proposals:[]};
 g.U().slot=2;storage.setItem(g.lkey(2),JSON.stringify(s));g.vcSaveBaseline(g.lkey(2),true);
 const original=structuredClone(s),q={...p.request,expectedRunId:runId};
 let covered=false,stale=false;
 const api=()=>createLocalProgression({game:{...g,save:g.saveOriginal},discovery,authenticate:async s=>s,readEpoch:()=>x.epoch,
  openIsolated:base=>adopt(open(),base),readCoverage:async(base,binding)=>({verified:true,complete:covered,binding}),
  resolveEvidence:async()=>{if(stale)g.U().slot=3;return {mapping:x.mapping,approval:x.approval,deployment:x.deployment};}});
 await A.rejects(api().transact('hero',q),/MIGRATION_ACTIVE_EFFECTS/);A.deepEqual(s,original);
 covered=true;await A.rejects(api().transact('foe',q));
 stale=true;await A.rejects(api().transact('hero',q),/STALE_NATIVE_SAVE/);stale=false;g.U().slot=2;A.deepEqual(s,original);
 const r=await api().transact('hero',q);
 A.equal(r.receipt.rank,3);A.equal(s.persist.revision,8);A.equal(s.persist.ledger.length,1);
 A.deepEqual(s.hero,original.hero);A.deepEqual(s.spells,original.spells);
 A.equal(s.discovery.records[0].stage,'integrated');
 A.equal(s.spellcraft.masteryReserves.trial.remainingRanks,1);A.equal(s.spellcraft.masteryReserves.trial.sourceProgress.xp,37);
 await g.flush();
 const restored=JSON.parse(await g.loadSave(2));g=adopt(open(storage),restored);s=g.S();g.U().slot=2;g.vcSaveBaseline(g.lkey(2),true);
 A.equal((await api().transact('hero',q)).replayed,true);A.equal(s.persist.ledger.length,1);
 await A.rejects(api().transact('hero',{...release,expectedRunId:runId}),/no-new-approved-release/);
 upgrade(x);
 const rr=await api().transact('hero',{...release,expectedRunId:runId});
 A.equal(rr.receipt.rank,4);A.equal(s.persist.revision,9);A.equal(s.persist.ledger.length,2);
 A.equal(s.spellcraft.masteryReserves.trial.remainingRanks,0);
 A.equal(s.spellcraft.masteryReserves.trial.sourceProgress.xp,37);
 A.equal((await api().transact('hero',{...release,expectedRunId:runId})).replayed,true);
 A.deepEqual(s.hero,original.hero);A.deepEqual(s.spells,original.spells);A.equal(s.discovery.receipts.length,1);
 await g.flush();A.equal(JSON.parse(await g.loadSave(2)).persist.revision,9);
});

if(process.argv[3])test('T5 private Discovery uses real local ledger; DM hints read only and confirmed turn creates once',async()=>{
 const {createLocalDiscovery}=await import('./local-discovery.js');
 const d={...await load('workflow'),...await load('save-adapter'),...await load('registry'),...await load('committed-turn'),...await load('dm-intake')};
 const h=(await import(pathToFileURL(resolve(process.argv[3],'tests/helpers/host.cjs')))).default;
 const copy=x=>structuredClone(x),names=['newGame','persistInit','persistValid','tx','saveOriginal:save','flush','loadSave','vcSaveBaseline','lkey'];
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 function open(store){
  const g=h.load(names,{storage:store});
  g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();return g;
 }
 function adopt(g,s){const to=g.S();for(const k of Object.keys(to))delete to[k];Object.assign(to,copy(s));return g;}
 let g=open(storage),s=g.S(),runId=s.persist.run_id,epoch=1,stale=false,seenPrompt=null,hint,confirmation;
 const school=c.snapshot().schools.find(x=>x.id==='hervor'),visibleSchools=[{id:school.id,name:school.name,kind:school.kind}];
 const context=base=>({verified:true,ownerId:'hero',runId,saveRevision:base.persist.revision,epoch,catalogRevision:c.revision,mode:'world'});
 const api=()=>createLocalDiscovery({game:{...g,save:g.saveOriginal},discovery:d,authenticate:async actorId=>({actorId}),
  authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readEpoch:()=>epoch,
  openIsolated:base=>adopt(open(),base),resolveEvidence:async()=>{if(stale)g.U().slot=2;return {actorId:'forged',saveRevision:999,registry:local};},
  loadCommittedTurn:async(base,a,q)=>({verified:true,turn:{...context(base),turnId:q.turnId,committed:true,playerInitiated:true,actionKind:'free'},
   current:context(base),ledger:{verified:true,id:q.turnId,rev:q.saveRevision},visibleSchools,playerText:'Ich möchte eine neue Flamme erforschen.'}),
  classify:async prompt=>{seenPrompt=copy(prompt);return {type:'discovery-hint',kind:'core',title:'Flamme',intent:'Neue Flamme',primarySchoolId:school.id};},
  loadConfirmation:async(base,a,id)=>({hint,confirmation,current:context(base),visibleSchools})});
 g.U().slot=1;storage.setItem(g.lkey(1),JSON.stringify(s));g.vcSaveBaseline(g.lkey(1),true);
 const original=copy(s),q={type:'create',requestId:'create1',discoveryId:'trial',expectedSaveRevision:s.persist.revision,expectedRunId:runId,
  draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:school.id,schoolKind:school.kind}};
 await A.rejects(api().execute('foe',q),/DISCOVERY_OWNER/);
 stale=true;await A.rejects(api().execute('hero',q),/STALE_NATIVE_SAVE/);stale=false;g.U().slot=1;A.deepEqual(s,original);
 for(const type of ['queueProposal','developerDecision','grantExperiment','finalizeMigration','confirmSubmission','reopenInnovation'])
  await A.rejects(api().execute('hero',{...q,type}),/LOCAL_DISCOVERY_ACTION_DISABLED/);
 const first=await api().execute('hero',q);A.equal(first.receipt.stage,'candidate');
 A.equal((await api().execute('hero',q)).replayed,true);A.equal(s.persist.ledger.length,1);
 for(const type of ['classify','startResearch']){
  const r=await api().execute('hero',{type,requestId:type,discoveryId:'trial',expectedSaveRevision:s.persist.revision,expectedRunId:runId});
  A.equal(r.receipt.stage,type==='classify'?'classified':'researching');
 }
 const before=copy(s);await A.rejects(api().execute('hero',{type:'researchComplete',requestId:'fake',discoveryId:'trial',expectedSaveRevision:s.persist.revision,expectedRunId:runId}),/RESEARCH/);A.deepEqual(s,before);
 await A.rejects(api().observe('hero',{runId,turnId:'dm:missing',saveRevision:s.persist.revision}),/TURN_NOT_AUTHORITATIVE/);
 const dm=g.tx('dm:turn1',{kind:'free'},()=>{s.log.push({who:'sys',text:'Turn'});return true;},{rev:s.persist.revision});
 A.equal(dm.status,'ok');const turn={runId,turnId:'dm:turn1',saveRevision:s.persist.revision};
 const dmBefore=copy(s);hint=await api().observe('hero',turn);
 A.deepEqual(s,dmBefore);A.deepEqual(seenPrompt.data.schools,visibleSchools);A.ok(!JSON.stringify(seenPrompt).includes('npcs'));
 confirmation={...hint.binding,verified:true,source:'player-confirmation',confirmed:false,confirmationId:'ok',requestId:'hint1',discoveryId:'hinted',draft:hint.draft};
 await A.rejects(api().confirm('hero','ok',runId),/PLAYER_CONFIRMATION_REQUIRED/);A.deepEqual(s,dmBefore);
 confirmation.confirmed=true;
 const r=await api().confirm('hero','ok',runId);A.equal(r.receipt.stage,'candidate');
 A.equal(s.discovery.records.length,2);A.equal(s.discovery.proposals.length,0);
 A.deepEqual(s.hero,original.hero);A.ok(!s.spellcraft);
 await g.flush();const saved=JSON.parse(await g.loadSave(1));g=adopt(open(storage),saved);s=g.S();g.U().slot=1;g.vcSaveBaseline(g.lkey(1),true);
 A.equal((await api().execute('hero',q)).replayed,true);A.equal(s.persist.ledger.length,5);
 await A.rejects(api().confirm('hero','ok',runId),/STALE_OR_FOREIGN_HINT/);
});
