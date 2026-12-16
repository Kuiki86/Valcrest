'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const c=require('./catalog'),r=require('./runtime'),{researchEvidence,createHost}=require('./host');
const f=require('../valcrest_spellcraft_work/fusion_engine');
const {fixture,hostContext,services,effect,plan}=require('./fixtures.cjs');
const q={kind:'migrate',requestId:'req',expectedRevision:7,discoveryId:'trial'};
test('current immutable 207-entry catalog, distinct roles and assets',()=>{
 const s=c.spellSnapshot();
 A.equal(s.entries.length,207);A.equal(s.entries.filter(x=>x.draft).length,207);
 A.equal(s.complete,false);A.throws(()=>s.entries.pop());
 A.equal(c.snapshot().schools.length,25);A.equal(c.snapshot().disciplines.length,8);
 A.equal(c.combatSnapshot().specials.length,11);
 A.equal(c.resolveEffect('hervor','feuersturm').assetId,'fx_feuer');
 A.equal(c.resolveEffect('bann',effect).profile.effectId,'spellfx:'+effect);
 A.throws(()=>c.resolveEffect('fiction',effect));
 A.deepEqual(f.recipes('012','018'),f.recipes('018','012'));
 const rows=s.entries.filter(x=>x.id.startsWith('pair:012:018:'));
 A.equal(rows.length,2);
 for(const p of rows)A.deepEqual(p.coreRoles,['012','018']);
 for(const p of f.list().filter(p=>p.cores)){
  const row=s.entries.find(x=>x.id===p.id);
  A.deepEqual(row.coreRoles,p.cores);
  A.equal(f.quote(p.id,75,2),require('../valcrest_spellcraft_work/spellcraft').fusionMana(...row.costs.manaRoles,75,2));
 }
});
test('Nexus verification, no XP and no acceptance of stale/foreign attempts',()=>{
 const x=hostContext(),before=structuredClone(x);
 for(let helpLevel=0;helpLevel<=3;helpLevel++)A.equal(researchEvidence({...x.research,helpLevel},x.binding).helpLevel,helpLevel);
 for(const override of [{answer:3},{seed:-1},{actorId:'other'},{learningGoal:'bad'},{revision:4},{confirmed:false},{helpLevel:5}])
  A.throws(()=>researchEvidence({...x.research,...override},x.binding));
 A.deepEqual(x,before);
});
function run(scenario,fix,seed=12){
 return r.simulate({...plan,runs:[{scenario,seed,runId:scenario+':'+seed}]},{[scenario]:fix})[0];
}
for(const [scenario,key,level] of [['single-target'],['group',effect],['low-rank'],['high-rank','feuersturm',4],
 ['resistance'],['equipment','pair:015:giftklinge'],['repeat-cast'],['save-reload'],['mode-transition','sternenfall']]){
 test('isolated '+scenario,()=>{
  const fix=fixture(key,level),prev=structuredClone(fix),v=run(scenario,fix);
  A.equal(v.status,'pass',v.error);A.deepEqual(run(scenario,fix),v);A.deepEqual(fix,prev);
  A.ok(!v.liveMutation&&!v.rewardGranted);
  if(scenario==='equipment')A.equal(v.durabilityLoss,2);
  if(scenario==='repeat-cast')A.equal(v.metrics.actions,2);
  if(scenario==='single-target'){
   A.equal(v.metrics.damagePerAction,v.events[0].hpLoss);
   A.equal(v.events[1].status,'burning');
  }
 });
}
test('missing scenarios, fabricated operation and insufficient resources fail closed',()=>{
 for(const key of ['environment','boss'])A.equal(run(key,fixture()).status,'unsupported');
 const x=fixture();x.binding.profile.operations[0].operationId='invented';A.equal(run('single-target',x).status,'fail');
 const y=fixture();y.state.actors.hero.mana=0;A.equal(run('single-target',y).status,'fail');
 const z=fixture();z.binding.effectId='unknown';A.equal(run('single-target',z).status,'unsupported');
});
test('D03 preserves compatible rank III or higher, official visuals, no rewards and no duplicate on reload',async()=>{
 for(const old of [0,4]){
  const ctx=hostContext(),a=ctx.save.spellcraft;ctx.save.combat=null;
  if(old){a.learnedFusions.push(effect);a.progress.fusionMastery[effect]=old;}
  const api=createHost(services(ctx)),first=await api.transact('hero',q);
  A.equal(first.receipt.rank,Math.max(old,3));A.deepEqual(ctx.save.spellcraft.experimental,{});
  A.deepEqual(ctx.save.spellcraft.learnedFusions,[effect]);A.deepEqual(ctx.save.hero,{gold:8,xp:17});
  A.equal(ctx.save.worldTime,12);A.ok(!JSON.stringify(ctx.save).includes('fx_licht'));
  const saved=structuredClone(ctx.save);
  A.ok((await api.transact('hero',q)).replayed);
  await A.rejects(api.transact('hero',{...q,requestId:'again',expectedRevision:8}));
  A.deepEqual(ctx.save,saved);
 }
});
test('incompatible, excessive, active, stale, unauthenticated and CAS conflicts roll back',async()=>{
 for(const change of [x=>delete x.deployment,x=>x.deployment.status='prototype',x=>x.deployment.verified=false,
  x=>x.deployment.digest='different',x=>x.deployment.catalogRevision='old',x=>x.approval.compatible=false,x=>x.approval.activeEffects=true,x=>x.save.spellcraft.experimental.trial.rank=5,
  x=>x.approval.officialDigest='changed',x=>x.revision++,x=>x.approval.ownerId='other']){
  const ctx=hostContext();ctx.save.combat=null;change(ctx);const before=structuredClone(ctx.save);
  await A.rejects(createHost(services(ctx)).transact('hero',q));A.deepEqual(ctx.save,before);
 }
 const ctx=hostContext();ctx.save.combat=null;const before=structuredClone(ctx.save),api=createHost({...services(ctx),commit:async()=>false});
 await A.rejects(api.transact('hero',q),/CAS_CONFLICT/);await A.rejects(api.transact('foe',q));
 A.deepEqual(ctx.save,before);
});
test('default deny, journal projection has no private evidence or transport IDs',()=>{
 const state=fixture().state,j=require('../valcrest_spellcraft_work/combat_chronicle');
 j.recordHost(state,'transaction1',[{type:'heal.applied',recipientId:'hero',hpAfter:10,committed:true,healing:2},{type:'heal.applied',recipientId:'hero',hpAfter:10,committed:true,hidden:true,healing:7}]);
 A.deepEqual(r.chronicle(state),[]);
 A.deepEqual(r.chronicle(state,()=>true),[{type:'heal.applied',recipientId:'hero',round:1,healing:2}]);
});
test('no cross-profile simulation report or migration in active combat',async()=>{
 const runs=['single-target','group'].map(scenario=>({scenario,seed:1,runId:scenario+':1'}));
 A.throws(()=>r.simulate({...plan,runs},{'single-target':fixture(),group:fixture(effect)}),/MIXED_PROFILES/);
 await A.rejects(createHost(services(hostContext())).transact('hero',q),/MIGRATION_OUTSIDE_COMBAT_REQUIRED/);
});
test('every combat adapter runs through the same casting entry and retains its exact ID',()=>{
 // Native cores (decision 58) have their own executor: the original game cast
 // via native-standard.js, proven by the native adapter host tests.
 const rows=c.spellSnapshot().entries.filter(p=>p.draft&&!p.specialist?.previewOnly&&!p.nativeProfile);
 A.equal(rows.length,107);
 for(const p of rows){
  const scenario=['allies','subjects','structures'].includes(p.draft.profile.target)?'group':'single-target';
  const input=fixture(p.id),v=run(scenario,input);
  A.equal(v.status,'pass',p.id+' '+v.error);
  A.equal(v.effectId,p.id);A.equal(v.metrics.resourceCost,p.kind==='core'?p.costs.baseMana:f.quote(p.id,50,1));
  if(p.draft.profile.target==='self'&&!p.specialist){
   A.equal(v.events[0].type,'shield.created');A.equal(v.events[0].element,p.draft.profile.operations[0].elementId);
   input.action.targets=['foe'];A.equal(run(scenario,input).status,'fail');
  }
 }
});
test('a different character never receives a personal unlock',async()=>{
 const x=hostContext();x.actorId='foe';x.save.combat=null;
 const before=structuredClone(x.save);
 await A.rejects(createHost(services(x)).transact('foe',q));
 A.deepEqual(x.save,before);
});
test('school proposals preserve ordered roles and never promote unverified entries',()=>{
 const rows=c.spellSnapshot().entries,byId=new Map(rows.map(row=>[row.id,row]));
 const schools=new Set(c.snapshot().schools.filter(s=>s.kind==='magic').map(s=>s.id));
 for(const row of rows){
  A.equal(row.live,false);
  if(row.schoolId){
   A.ok(schools.has(row.schoolId));A.equal(row.schoolProposal,null);
   for(const core of row.coreRoles)A.equal(byId.get(core).schoolId,row.schoolId);
  }else{
   const {primarySchoolId,secondarySchoolIds}=row.schoolProposal;
   const ids=[primarySchoolId,...secondarySchoolIds];
   A.ok(ids.every(id=>schools.has(id)));A.equal(new Set(ids).size,ids.length);
   A.ok(Object.isFrozen(secondarySchoolIds));
  }
 }
 A.equal(byId.get('019').schoolId,'licht');
 A.equal(byId.get('V-024').schoolId,byId.get('001').schoolId);
 A.deepEqual(byId.get('V-027').schoolProposal,{primarySchoolId:'beschw',secondarySchoolIds:['nekro']});
 A.deepEqual(byId.get('pair:arkanschild:funke').schoolProposal,{primarySchoolId:'bann',secondarySchoolIds:['hervor']});
});
test('private observations stay reader-bound and never enter public measurements',()=>{
 for(const p of f.list().filter(p=>p.family==='insight')){
  const x=fixture(p.id),{action:a,state:s,binding:b}=x;
  const sample=a.samples[0];
  a.samples.unshift(...[{readerId:'foe'},{released:false},{subject:'absent'},{channel:'other'}]
   .map(change=>({...sample,finding:'forbidden',...change})));
  sample.secret='forbidden';
  const before=structuredClone(x);
  const out=r.run(s,b,a,()=>1);
  A.deepEqual(x,before);A.ok(!JSON.stringify(out).includes('forbidden'));
  A.deepEqual(out.state.privateInsights.hero.facts,a.targets.map(subject=>({subject,finding:'privateFact'})));
  A.ok(!out.state.privateInsights.foe);
  A.ok(!JSON.stringify([out.events,out.state.chronicle,out.state.outbox,r.chronicle(out.state,()=>true)]).includes('privateFact'));
  const scenario=a.targets.length>1?'group':'single-target',receipt=run(scenario,x);
  A.equal(receipt.metrics.affectedTargets,a.targets.length);
  A.ok(!JSON.stringify(receipt).includes('privateFact'));
  a.samples=[];A.equal(run(scenario,x).status,'fail');
  if(p.effect==='knownLife'){
   a.signatureConfirmed=false;A.throws(()=>r.run(s,b,a,()=>1),/KNOWN_SIGNATURE_REQUIRED/);
  }
 }
});
test('insight uses measured distance and rejects extra subjects',()=>{
 const x=fixture('pair:ERK-01:heiligeslicht');
 x.state.actors.foe.position={x:4,y:1};x.action.samples[0].distance=0;
 const result=r.run(x.state,x.binding,x.action,()=>1);
 A.deepEqual(result.state.privateInsights.hero.facts,[]);
 A.ok(!JSON.stringify(result.state.receipts).includes('privateFact'));
 x.action.targets.push('hero');A.throws(()=>r.run(x.state,x.binding,x.action,()=>1),/INSIGHT_TARGETS/);
});
test('boost needs confirmed touch and consent on others and preserves stronger effects',()=>{
 for(const p of f.list().filter(p=>p.family==='boost'&&p.effect!=='grip'&&c.operation(p.id))){
  const {state:s,binding:b,action:a}=fixture(p.id);
  for(const field of ['consent','touchConfirmed'])A.throws(()=>r.run(s,b,{...a,[field]:false},()=>1),/CONSENT_REQUIRED/);
  const self=r.run(s,b,{...a,targets:['hero'],consent:false,touchConfirmed:false},()=>1);
  A.equal(self.state.strengthening.hero.attribute,p.effect);
  const stronger=r.run(s,{...b,rank:3,profileId:'older'},{...a,rank:3},()=>1);
  const next=r.run(stronger.state,b,{...a,revision:stronger.state.revision,requestId:'weak'},()=>1);
  A.deepEqual(next.state.strengthening,stronger.state.strengthening);
 }
});
test('structure casts bind one object, enforce material checks and measure actual loss',()=>{
 for(const row of c.spellSnapshot().entries.filter(p=>!p.specialist?.previewOnly&&p.draft?.profile.target==='structure'&&!['delayed','preserve'].includes(c.operation(p.id).effect))){
  const x=fixture(row.id),{state:s,action:a,binding:b}=x;
  const before=structuredClone(x);
  for(const flag of ['protected','quest','artifact']){
   const y=structuredClone(x);y.state.structures.box[flag]=true;
   A.equal(run('single-target',y).status,'fail');
  }
  for(const change of [{objectId:'other'},{visible:false},{resistanceConfirmed:false},{resolved:9},
   {amount:1000},{targets:['foe']},c.operation(row.id).effect==='sealBreak'?{sealConfirmed:false}:{materialResponse:'other'}]){
   A.throws(()=>r.run(s,b,{...a,...change},()=>1));
  }
  A.deepEqual(x,before);
  A.equal(run('resistance',x).status,'unsupported');
  a.resolved=3;
  const result=run('resistance',x);
  A.equal(result.structuralDamage,3);
  A.equal(result.metrics.damagePerAction,3);
  A.equal(result.metrics.affectedTargets,1);
  A.equal(run('repeat-cast',x).structuralDamage,6);
  const out=r.run(s,b,a,()=>1);
  A.equal(out.state.structures.box.points,37);
  A.equal(out.state.actors.foe.hp,s.actors.foe.hp);
 }
});
test('seal, construct and projection are still functional after reload',()=>{
 const rules=require('../valcrest_spellcraft_work/fusion_rules');
 for(const p of f.list().filter(p=>['seal','blade','astral'].includes(p.family))){
  const {state,binding,action}=fixture(p.id);
  const x=r.run(state,binding,action,()=>2);
  const s=JSON.parse(JSON.stringify(x.state));
  const h={authorized:true,actorId:'hero',objectPresent:true};
  if(p.family==='seal'){
   A.equal(rules.observeSeal(s,'box',h).visible,p.effect!=='veil');
   const bad={...action,canInscribe:false};
   A.throws(()=>r.run(state,binding,bad,()=>2),/RUNE_HOST_REQUIRED/);
  }else if(p.family==='blade'){
   A.ok(Object.keys(rules.blade(s,'construct-cast1',h)).length);
   A.throws(()=>r.run(state,binding,{...action,placementAllowed:false},()=>2));
  }else{
   A.ok(Object.keys(rules.projection(s,'astral-cast1',h)).length);
   A.throws(()=>rules.projection(s,'astral-cast1',{...h,actorId:'foe'}));
   if(p.effect==='anchor'){
    A.equal(rules.projection(s,'astral-cast1',{...h,anchorConfirmed:true}).canReturn,true);
    A.throws(()=>r.run(state,binding,{...action,anchorConfirmed:false},()=>2));
   }
  }
  A.ok(run('repeat-cast',fixture(p.id)).repeatBlocked);
 }
});
test('imperatives honor host immunity, channel, scope and permitted choices',()=>{
 for(const p of f.list().filter(p=>p.family==='command')){
  const {state,binding,action}=fixture(p.id);
  const cast=change=>r.run(state,binding,{...action,commandCheck:{...action.commandCheck,...change}},()=>1);
  for(const deny of [{immune:true},{resisted:true}]){
   const out=cast(deny);A.equal(out.receipt.applied,false);A.ok(!out.state.imperatives?.foe);
  }
  for(const bad of [{targetId:'hero'},{[p.effect+'Confirmed']:false},{options:[]},{resistanceConfirmed:false}])
   A.throws(()=>cast(bad));
  A.ok(run('repeat-cast',fixture(p.id)).repeatBlocked);
 }
});
test('grip and shield repair need their actual source',()=>{
 for(const [key,field] of [['pair:006:012','controlledConstructs'],['pair:016:arkanschild','elementShield']]){
  const x=fixture(key);
  if(field==='elementShield')delete x.state.actors.hero[field];else delete x.state[field];
  A.equal(run('single-target',x).status,'fail');
 }
});
test('area forms share one budget, enforce mastery and roll back all changes',()=>{
 for(const p of f.forms()){
  const x=fixture(p.id),{state,binding,action}=x,before=structuredClone(state);
  A.equal(run('group',x).metrics.affectedTargets,2);
  A.throws(()=>r.run(state,{...binding,mastery:0},action,()=>1),/MISSING_PERSONAL_MASTERY/);
  action.allocations[1].amount=1000;
  A.throws(()=>r.run(state,binding,action,()=>1),/SHARED_BUDGET_EXCEEDED/);
  A.deepEqual(state,before);
  action.allocations[1].amount=1;state.structures.gate.quest=true;
  A.throws(()=>r.run(state,binding,action,()=>2),/STRUCTURE_PROTECTED/);
 }
});
test('delayed rune rechecks protection at the actual tick',()=>{
 const {state,binding,action}=fixture('pair:009:015');
 const s=r.run(state,binding,action,()=>2).state;
 const points=s.structures.box.points;
 s.structures.box.quest=true;
 const tick=require('../valcrest_spellcraft_work/cast_engine').advanceRound(s,{expectedRevision:s.revision,id:'wait'});
 A.ok(tick.ok);A.equal(tick.state.structures.box.points,points);A.ok(!tick.state.structures.box.decayRune);
});
test('13 original constructs use real progression and preserve the spellbook',()=>{
 const rows=c.spellSnapshot().entries.filter(e=>e.draft&&require('./extended').construct(c.operation(e.id)));
 A.equal(rows.length,13);
 for(const row of rows){
  const {state,binding,action}=fixture(row.id);
  const x=r.run(state,binding,action,()=>2);
  const group=x.state.controlledConstructs['construct-cast1'];
  A.equal(group.spellId,row.id);
  A.equal(group.units.length,1);
  A.deepEqual(x.state.actors.hero.progress,state.actors.hero.progress);
  A.deepEqual(x.state.actors.hero.learnedFusions,state.actors.hero.learnedFusions);
  A.throws(()=>r.run(state,binding,{...action,placementAllowed:false},()=>1));
  A.throws(()=>r.run(state,binding,{...action,form:'unregistered'},()=>1));
  if(row.kind==='core'){
   delete state.actors.hero.progress.coreMastery[row.id];
   A.throws(()=>r.run(state,binding,action,()=>1),/NOT_LEARNED_OR_MASTERED/);
  }
 }
});
test('specialist previews reject stale profiles, forged inputs and unauthorized actors',()=>{
 const {preview}=require('./specialist'),entries=c.spellSnapshot().entries.filter(e=>e.specialist);
 A.equal(entries.length,85);
 A.deepEqual(['cast','prepare','begin'].map(t=>entries.filter(e=>e.specialist.trigger===t).length),[81,2,2]);
 A.equal(entries.filter(e=>e.specialist.previewOnly).length,65);
 for(const e of entries){
  const s={mode:e.specialist.mode,actors:{hero:{}},revision:0};
  const b={effectId:e.id,actorId:'hero',rank:1,catalogRevision:c.revision,profile:e.draft.profile};
  const a={actorId:'hero',effectId:e.id,rank:1,revision:0,requestId:'bad',authorized:true,inputs:{spellId:'other'}};
  A.throws(()=>preview(s,b,a),/INVALID_SPECIALIST_FIELDS/);
  A.throws(()=>preview(s,{...b,profile:{}},a),/STALE_SPECIALIST/);
  for(const change of [{actorId:'other'},{authorized:false},{revision:1},{rank:2}]){
   A.throws(()=>preview(s,b,{...a,...change}),/INVALID_SPECIALIST_CONTEXT/);
  }
  if(e.specialist.previewOnly){
   A.throws(()=>r.run(s,b,a),/UNSUPPORTED_OPERATION/);
   A.throws(()=>require('./scenarios').requirements(e.id),/UNKNOWN_SCENARIO_REQUIREMENTS/);
  }
 }
});
test('summons require placement and transformations require space',()=>{
 for(const e of c.spellSnapshot().entries.filter(p=>p.specialist&&!p.specialist.previewOnly)){
  const {state,binding,action}=fixture(e.id,1),before=c.hash(state);
  A.throws(()=>r.run(state,binding,{...action,placementAllowed:false,formFits:false},()=>2),e.id);
  A.equal(c.hash(state),before);
 }
});
