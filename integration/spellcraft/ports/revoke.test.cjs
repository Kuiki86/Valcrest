'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {hostContext,services:baseServices,fixture,effect}=require('./fixtures.cjs');
const {createHost}=require('./host'),{run}=require('./runtime');
const cast=require('../valcrest_spellcraft_work/cast_engine'),equipment=require('../valcrest_spellcraft_work/equipment_engine');
const services=x=>({...baseServices(x),discovery:{...require('../../discovery/revocation.mjs'),...require('../../discovery/spellcraft-bridge.mjs')}});
function active(key,rank=1){
 const ctx=hostContext(),{state,binding,action}=fixture(key,rank);
 const result=run(state,binding,action,()=>2);
 ctx.save.combat=JSON.parse(JSON.stringify(result.state));
 return ctx;
}
function revoke(ctx,reason,requestId='stop'){
 ctx.revocation={decisionId:requestId,adapterCoverageVerified:true,provenanceVerified:true,verified:true,actorId:'hero',discoveryId:'trial',epoch:ctx.epoch,profileId:'experiment1',discoveryRevision:3,reason,requestId};
 ctx.revocation.inventory={complete:true,epoch:ctx.epoch,saveRevision:ctx.revision,effects:require('./revocation').inventory(ctx.save,{...ctx.revocation,ownerId:'hero'})};
 return {kind:'revoke',expectedRevision:ctx.revision,requestId,discoveryId:'trial'};
}
function round(ctx){
 const x=cast.advanceRound(ctx.save.combat,{id:'t'+ctx.save.combat.revision,expectedRevision:ctx.save.combat.revision});
 A.ok(x.ok,x.code);ctx.save.combat=x.state;
}
const shield='pair:arkanschild:funke',acid='pair:015:giftklinge';
for(const reason of ['routine','stale'])test(reason+' blocks new uses and preserves natural expiry',async()=>{
 const x=active(shield),api=createHost(services(x)),before=structuredClone(x.save.combat);
 const q=revoke(x,reason);
 A.equal((await api.transact('hero',q)).receipt.ended,0);
 A.deepEqual(x.save.combat,before);
 await A.rejects(api.transact('hero',{...q,expectedRevision:8,kind:'cast',requestId:'another'}),/PERSONAL_ACCESS_REVOKED/);
 round(x);A.equal(x.save.combat.actors.hero.elementShield.remaining,1);
 round(x);A.ok(!x.save.combat.actors.hero.elementShield);
});
for(const [key,reason,expected] of [[shield,'exploit',1],[effect,'security',2],['feuersturm','critical-bug',1],[acid,'exploit',1]]){
 test(reason+' terminates '+key+' once without refund',async()=>{
  const x=active(key),api=createHost(services(x)),q=revoke(x,reason);
  const old=x.save.combat;
  const receipt=(await api.transact('hero',q)).receipt;
  A.equal(receipt.ended,expected);
  const after=x.save.combat;
  A.equal(after.actors.hero.mana,old.actors.hero.mana);A.equal(after.actors.hero.actions,old.actors.hero.actions);
  A.deepEqual(x.save.hero,{xp:17,gold:8});A.equal(x.save.worldTime,12);
  A.equal(x.save.spellcraft.experimental.trial.rank,3);
  A.ok(!after.actors.hero.elementShield&&!after.vitality?.hero&&!after.vitality?.foe&&!after.creatureStatuses?.foe&&!after.equipment.mail.corrosion);
  if(key===effect)A.equal(after.actors.hero.maxHp,150);
  if(key==='feuersturm')A.equal(after.actors.foe.hp,old.actors.foe.hp);
  const saved=structuredClone(x.save);
  A.ok((await api.transact('hero',q)).replayed);A.deepEqual(x.save,saved);
  A.ok(!JSON.stringify(after.outbox).includes('originKey'));
  round(x);
 });
}
test('ordinary revocation can escalate before expiry',async()=>{
 const x=active(effect),api=createHost(services(x));
 await api.transact('hero',revoke(x,'routine'));
 A.ok(x.save.combat.vitality.hero);x.epoch++;
 const res=await api.transact('hero',revoke(x,'security','urgent'));
 A.equal(res.receipt.ended,2);
});
test('unrelated refresh and hero from a different discovery survive',async()=>{
 const x=active(effect,3),y=fixture(effect);
 y.binding.discoveryId='independent';y.action.requestId='fresh';y.action.revision=x.save.combat.revision;
 x.save.combat=run(x.save.combat,y.binding,y.action,()=>1).state;
 const out=await createHost(services(x)).transact('hero',revoke(x,'security'));
 A.equal(out.receipt.adjusted,2);
 A.equal(x.save.combat.vitality.hero.rank,1);
 A.equal(x.save.combat.actors.hero.maxHp,155);
 A.equal(x.save.combat.vitality.hero.pool,38);
});
test('independent shield on same caster remains intact',async()=>{
 const x=active(shield),y=fixture(shield);
 y.binding.discoveryId='second';y.action.requestId='new';y.action.revision=x.save.combat.revision;
 x.save.combat=run(x.save.combat,y.binding,y.action,()=>1).state;
 const out=await createHost(services(x)).transact('hero',revoke(x,'critical-bug'));
 A.equal(out.receipt.ended,0);A.equal(x.save.combat.actors.hero.elementShield.id,'new');
});
test('alchemy layer and durability loss survive critical revocation',async()=>{
 const x=active(acid);round(x);
 const v=equipment.corrode(x.save.combat,{id:'other',expectedRevision:x.save.combat.revision,objectId:'mail',targetId:'foe',source:'alchemy',
  hostCheck:{authorized:true,exposureConfirmed:true,objectId:'mail'}});
 A.ok(v.ok,v.code);x.save.combat=v.state;
 const result=await createHost(services(x)).transact('hero',revoke(x,'security'));
 A.equal(result.receipt.adjusted,1);
 const item=x.save.combat.equipment.mail;
 A.equal(item.durability,98);A.equal(item.corrosion.source,'alchemy');A.equal(item.corrosion.level,1);
});
test('no client severity, stale order, foreign actor or partial commit',async()=>{
 for(const bad of [{verified:false},{actorId:'other'},{reason:'other'},{epoch:0},{profileId:'other'},{discoveryRevision:4}]){
  const x=active(shield),before=structuredClone(x.save),api=createHost(services(x)),q=revoke(x,'routine');
  Object.assign(x.revocation,bad);await A.rejects(api.transact('hero',q));
  A.deepEqual(x.save,before);
 }
 const x=active(shield),before=structuredClone(x.save),api=createHost({...services(x),commit:async()=>false}),q=revoke(x,'security');
 await A.rejects(api.transact('hero',{...q,reason:'security'}),/INVALID_REQUEST/);
 await A.rejects(api.transact('hero',q),/CAS_CONFLICT/);A.deepEqual(x.save,before);
});
test('critical cleanup also retracts timer refresh at the corrosion cap',async()=>{
 const x=hostContext(),y=fixture(acid);
 y.state.equipment.mail.corrosion={level:5,remaining:1,source:'alchemy'};
 x.save.combat=run(y.state,y.binding,y.action,()=>1).state;
 A.equal(x.save.combat.equipment.mail.corrosion.remaining,3);
 await createHost(services(x)).transact('hero',revoke(x,'critical-bug'));
 const c=x.save.combat.equipment.mail.corrosion;
 A.equal(c.remaining,1);A.equal(c.level,5);A.equal(c.source,'alchemy');
 round(x);A.ok(!x.save.combat.equipment.mail.corrosion);
});
test('revocation works without an active combat',async()=>{
 const x=hostContext();x.save.combat=null;
 const result=await createHost(services(x)).transact('hero',revoke(x,'exploit'));
 A.equal(result.receipt.ended,0);A.equal(x.save.combat,null);
 A.equal(x.save.spellcraft.experimental.trial.revocation.critical,true);
});
test('incomplete inventory blocks resume, persists across reload and permits a verified retry',async()=>{
 const x=active(shield),q=revoke(x,'critical-error');
 x.revocation.inventory.effects=[];
 const r=await createHost(services(x)).transact('hero',q);
 A.equal(r.receipt.paused,true);A.equal(x.epoch,2);
 A.throws(()=>require('./host').assertCanAdvance(x.save),/REVOCATION_PENDING/);
 A.ok(x.save.combat.actors.hero.elementShield);
 const done=await createHost(services(x)).transact('hero',revoke(x,'critical-error','retry'));
 A.equal(done.receipt.status,'confirmed');A.equal(x.epoch,3);
 require('./host').assertCanAdvance(x.save);
});
test('unbounded external effect requires review and stale snapshot cannot confirm cleanup',async()=>{
 for(const reason of ['balance','exploit']){
  const x=active(shield),q=revoke(x,reason),inv=x.revocation.inventory;
  if(reason==='balance')inv.effects.push({...inv.effects[0],instanceId:'external',bounded:false});
  else inv.saveRevision--;
  const r=await createHost(services(x)).transact('hero',q);
  A.equal(r.receipt.paused,true);A.ok(x.save.combat.actors.hero.elementShield);
 }
});
test('summon, aura and dependent blindness end after mode change, official aura survives',async()=>{
 const x=hostContext(),light='pair:G-026:heiligeslicht';
 const aura=require('../valcrest_spellcraft_work/elemental_companion'),summon=require('../valcrest_spellcraft_work/summon_engine');
 const ability=require('../valcrest_spellcraft_work/creature_ability');
 let s=x.save.combat;
 s.originalCreatureCatalog={[light]:{creatureId:'fixture',revision:'test',hp:40,movement:5,ac:12,attack:5,shield:4,
  dice:[2,6],damageBonus:2,statusIds:['blinded'],abilityIds:[],statusProfiles:{blinded:{duration:2,blocksMovement:false}}}};
 for(const [actorId,id,y] of [['hero','sum',2],['foe','official',3]]){
  const a=s.actors[actorId];a.progress.coreMastery['G-026']=5;a.progress.coreMastery.rattenschwarm=5;
  a.progress.fusionMastery[light]=4;a.learnedFusions.push(light);
  const result=cast.cast(s,{id,actorId,expectedRevision:s.revision,spellId:light,rank:2,
   units:[{profile:light,position:{x:2,y,z:0},command:'attack'}]});
  A.ok(result.ok,result.code);s=result.state;
 }
 s.summons.sum.originKey=require('./revocation').originKey({...x.save.spellcraft.experimental.trial,discoveryId:'trial'});
 s=ability.targetTurn(s,{id:'turn',expectedRevision:s.revision,targetId:'foe',hostCheck:{authorized:true}}).state;
 const turn=summon.auraTurn(s,{id:'aura',expectedRevision:s.revision,targetId:'foe',hostCheck:{authorized:true,
  turnConfirmed:true,visible:true,completeReachability:true,reachableSources:aura.auraSources(s).map(v=>v.unitId),
  visibleHostileSources:['sum.1'],roll:1,resisted:false}});
 A.ok(turn.ok,turn.code);A.ok(turn.state.creatureStatuses.foe.blinded);
 x.save.suspendedCombat=JSON.parse(JSON.stringify(turn.state));x.save.combat=null;
 const q=revoke(x,'exploit'),api=createHost(services(x)),r=await api.transact('hero',q);
 A.equal(r.receipt.cleanupReceipt.results.length,2);
 A.deepEqual(aura.auraSources(x.save.suspendedCombat).map(v=>v.unitId),['official.1']);
 A.ok(!x.save.suspendedCombat.creatureStatuses.foe);
 A.equal((await api.transact('hero',q)).replayed,true);
 A.equal(x.save.suspendedCombat.outbox.filter(e=>e.type==='summon.ended').length,1);
});
test('legacy provenance requires review before any further use',async()=>{
 const x=active(shield),q=revoke(x,'exploit');
 x.save.combat.actors.hero.elementShield.originKey=require('./catalog').hash(['hero','trial']);
 const r=await createHost(services(x)).transact('hero',q);
 A.ok(r.receipt.paused);A.ok(x.save.combat.actors.hero.elementShield);
 A.throws(()=>require('./host').assertCanAdvance(x.save),/REVOCATION_PENDING/);
});
test('D04 persisted receipt and epoch after reload',async()=>{
 for(const [reason,canonical] of [['routine','balance'],['exploit','exploit']]){
  const x=active(shield),q=revoke(x,reason),d=services(x).discovery;
  const decision={confirmed:true,decisionId:q.requestId,ownerId:'hero',discoveryId:'trial',profileId:'experiment1',discoveryRevision:3,reason:canonical};
  const prepared=d.prepareSpellcraftRevocation({decision,snapshot:x.revocation.inventory,context:{actorId:'hero',requestId:q.requestId,saveRevision:x.revision,epoch:x.epoch,provenanceVerified:true,adapterCoverageVerified:true}});
  await createHost(services(x)).transact('hero',q);
  const loaded=JSON.parse(JSON.stringify(x.save));
  const result={receipt:loaded.spellcraft.portReceipts[require('./catalog').hash(['hero',q.requestId])]};
  const after={...decision,verified:true,committed:true,complete:true,requestId:q.requestId,saveRevision:x.revision,epoch:x.epoch,revoked:true,researchPreserved:true,masteryPreserved:true,rewardsGranted:false,revocation:loaded.spellcraft.experimental.trial.revocation,effects:require('./revocation').inventory(loaded,decision)};
  A.equal(d.verifyCommittedSpellcraftRevocation(prepared,result,after).status,'confirmed');
  A.equal(d.verifyCommittedSpellcraftRevocation(prepared,result,{...after,epoch:x.epoch-1}).status,'unconfirmed');
 }
});
test('D04 boost cleanup covers suspended combats and respects unrelated attributes',async()=>{
 for(const slot of ['combat','suspendedCombat']){
  const x=active('pair:012:natur_heilung'),s=x.save.combat;
  const other={...s.strengthening.foe,id:'official',targetId:'hero'};
  delete other.originKey;s.strengthening.hero=other;
  if(slot==='suspendedCombat'){x.save.suspendedCombat=s;delete x.save.combat;}
  const q=revoke(x,'exploit'),api=createHost(services(x));
  A.equal(x.revocation.inventory.effects.length,1);
  const result=await api.transact('hero',q);
  A.equal(result.receipt.ended,1);
  A.deepEqual(x.save[slot].strengthening,{hero:other});
  A.equal((await api.transact('hero',q)).replayed,true);
 }
});
test('ordinary boost revocation preserves natural duration',async()=>{
 const x=active('pair:012:steinhaut');
 await createHost(services(x)).transact('hero',revoke(x,'routine'));
 round(x);A.equal(x.save.combat.strengthening.foe.remaining,1);
 round(x);A.ok(!x.save.combat.strengthening.foe);
});
for(const [key,store] of [
 ['pair:002:009','sealRunes'],['pair:001:010','controlledConstructs'],['pair:009:011','astral'],
 ['pair:018:hast','imperatives'],['pair:006:012','strengthening'],
 ['pair:009:015','decayRune'],['pair:016:zeitschleife','preservation']
])test('critical withdrawal after reload only ends '+store,async()=>{
 const x=active(key),api=createHost(services(x)),s=x.save.combat;
 const before=structuredClone(s),q=revoke(x,'exploit');
 A.equal(x.revocation.inventory.effects.length,1);
 const result=await api.transact('hero',q);
 A.equal(result.receipt.ended,1);
 const after=x.save.combat;
 A.equal(after.actors.hero.mana,before.actors.hero.mana);
 A.equal(after.actors.hero.actions,before.actors.hero.actions);
 if(s.structures){
  A.ok(!after.structures.box[store]);A.equal(after.structures.box.points,before.structures.box.points);
  round(x);A.equal(x.save.combat.structures.box.points,before.structures.box.points);
 }else A.equal(Object.keys(after[store]).length,0);
 if(store==='astral')A.deepEqual(after.sealRunes,before.sealRunes);
 if(store==='strengthening')A.deepEqual(after.controlledConstructs,before.controlledConstructs);
 if(store==='imperatives')A.deepEqual(after.imperativeImmunity,before.imperativeImmunity);
 A.ok((await api.transact('hero',q)).replayed);
});
test('routine withdrawal of a permanent seal needs review',async()=>{
 const x=active('pair:009:zeitriss'),q=revoke(x,'routine');
 A.equal(x.revocation.inventory.effects[0].bounded,false);
 const y=await createHost(services(x)).transact('hero',q);
 A.equal(y.receipt.status,'review-required');
 A.equal(y.receipt.paused,true);
 A.ok(x.save.combat.sealRunes['rune-cast1']);
});
test('original constructs also use the existing termination path',async()=>{
 for(const id of ['006','008','010','pair:008:trugbild','pair:010:funke']){
  const x=active(id),q=revoke(x,'security');
  const r=await createHost(services(x)).transact('hero',q);
  A.equal(r.receipt.ended,1);
  A.deepEqual(x.save.combat.controlledConstructs,{});
 }
});
test('revoke all 15 summon and 5 transformation profiles after reload',async()=>{
 const entries=require('./catalog').spellSnapshot().entries.filter(e=>e.specialist&&!e.specialist.previewOnly);
 A.equal(entries.length,20);
 for(const e of entries){
  const x=active(e.id),q=revoke(x,'security');
  const r=await createHost(services(x)).transact('hero',q);
  A.equal(r.receipt.ended,1,e.id);
  A.deepEqual(x.save.combat[e.specialist.target==='placement'?'summons':'transformations'],{},e.id);
 }
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])test(`${slot}: prepared reaction D04 ${reason} and reload`,async()=>{
 const reaction=require('../valcrest_spellcraft_work/reaction_engine'),sc=require('../valcrest_spellcraft_work/spellcraft'),{stagePersonalLifecycle}=require('./specialist');
 const x=hostContext(),{state,binding,action}=fixture(reaction.COUNTER,2);
 const a=state.actors.hero;a.progress.characterLevel=20;binding.mastery=3;
 const staged=stagePersonalLifecycle(state,binding,{...action,inputs:{}});
 const foe=staged.state.actors.foe;foe.progress.coreMastery={'004':5,'ERK-02':5};foe.progress.fusionMastery[reaction.COUNTER]=4;foe.learnedFusions.push(reaction.COUNTER);foe.progress.characterLevel=20;
 const other=reaction.prepare(staged.state,{id:'official',expectedRevision:staged.state.revision,actorId:'foe',spellId:reaction.COUNTER,rank:2});
 A.ok(other.ok,other.code);x.save[slot]=JSON.parse(JSON.stringify(other.state));if(slot==='suspendedCombat')delete x.save.combat;
 const before=structuredClone(x.save[slot]),q=revoke(x,reason),api=createHost(services(x));
 A.equal(x.revocation.inventory.effects.length,1);
 const result=await api.transact('hero',q);A.equal(result.receipt.paused,false);
 A.equal(result.receipt.ended,reason==='exploit'?1:0);
 const after=x.save[slot];A.equal(after.actors.hero.mana,before.actors.hero.mana);A.equal(after.actors.hero.actions,before.actors.hero.actions);A.deepEqual(after.actors.foe,before.actors.foe);
 if(reason==='exploit'){A.equal(after.actors.hero.reaction,undefined);A.equal(result.receipt.status,'confirmed');A.equal(result.receipt.cleanupReceipt.results[0].engineId,'reaction');}
 else {A.deepEqual(after,before);const cancel=reaction.cancel(after,{id:'expiry',expectedRevision:after.revision,actorId:'hero',reason:'next-own-turn'});A.ok(cancel.ok,cancel.code);A.equal(cancel.state.actors.hero.mana,100);}
 A.ok((await api.transact('hero',q)).replayed);
});
for(const effectId of ['pair:004:heiligeslicht','pair:heiligeslicht:natur_heilung'])test(`${effectId}: world ritual D04 projection, no storage or refund`,()=>{
 const t=require('../valcrest_spellcraft_work/treatment_engine'),c=require('./catalog'),rev=require('./revocation'),discovery=require('../../discovery/revocation.mjs');
 const isHeal=effectId===t.HEAL,actor=()=>({mana:100,herbs:8,living:true,learnedFusions:[],progress:{coreMastery:{'004':5,heiligeslicht:5,natur_heilung:5},fusionMastery:{},characterLevel:20},harmony:50});
 const w={mode:'world',revision:0,minute:100,actors:{hero:actor(),other:actor()},conditions:{wound:{id:'wound',targetId:'hero',kind:'injury',original:4,remaining:4}},curses:{hex:{id:'hex',targetId:'sword',active:true,known:true,removable:true,protected:false,quest:false,boss:false,kind:'item',strength:2}},rituals:{},receipts:{},cooldowns:{},events:[]};
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),binding={actorId:'hero',effectId,rank:2,mastery:2,catalogRevision:c.revision,profile:entry.draft.profile,discoveryId:'trial',profileId:'experiment',discoveryRevision:3};
 const action={actorId:'hero',effectId,rank:2,requestId:'ritual',revision:0,authorized:true,inputs:{instanceId:isHeal?'wound':'hex',hostCheck:{authorized:true,touch:true,accessible:true,concentration:true,diagnosed:true}}};
 const result=require('./specialist').stagePersonalLifecycle(w,binding,action),world=JSON.parse(JSON.stringify(result.state)),before=structuredClone(world);
 const decision={confirmed:true,decisionId:'stop',ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3,reason:'exploit'};
 const inventory=rev.ritualInventory(world,decision),snapshot={complete:true,saveRevision:7,epoch:1,effects:inventory};
 A.equal(inventory.length,1);A.equal(rev.ritualInventory(world,{...decision,discoveryRevision:4}).length,0);
 const plan=discovery.planRevocation(decision,snapshot),routine=discovery.planRevocation({...decision,reason:'balance'},snapshot);
 A.equal(routine.actions[0].action,'expire');A.throws(()=>rev.stageRitualTermination(world,routine,routine.actions[0],'end',world.revision),/INVALID_RITUAL_CLEANUP/);
 A.throws(()=>rev.stageRitualTermination(world,plan,plan.actions[0],'end',world.revision+1),/INVALID_RITUAL_CLEANUP/);
 A.throws(()=>rev.stageRitualTermination(world,plan,{...plan.actions[0],instanceId:'foreign'},'end',world.revision),/RITUAL_CLEANUP_SCOPE/);
 const x=rev.stageRitualTermination(world,plan,plan.actions[0],'end',world.revision);
 A.deepEqual(world,before);A.deepEqual(x.state.actors,world.actors);A.deepEqual(x.state.conditions,world.conditions);A.deepEqual(x.state.curses,world.curses);A.deepEqual(x.state.cooldowns,world.cooldowns);
 A.equal(x.state.rituals.ritual.state,'interrupted');A.equal(rev.ritualInventory(x.state,decision).length,0);
 A.throws(()=>rev.stageRitualTermination(x.state,plan,plan.actions[0],'end',x.state.revision),/RITUAL_CLEANUP_SCOPE/);
});
for(const slot of ['combat','suspendedCombat'])for(const kind of ['SILENCE','BOOM'])for(const reason of ['routine','exploit'])test(`${slot}: acoustic ${kind} D04 ${reason} and reload`,async()=>{
 const acoustic=require('../valcrest_spellcraft_work/acoustic_engine'),{stagePersonalLifecycle}=require('./specialist'),rev=require('./revocation');
 const x=hostContext(),{state,binding,action}=fixture(acoustic[kind],3);state.actors.hero.progress.characterLevel=20;
 const inputs=kind==='SILENCE'?{anchor:{x:1,y:2},hostCheck:{authorized:true,medium:true,lineOfSight:true}}:{direction:{x:1,y:0},hostCheck:{authorized:true,medium:true,rolls:[3,3,3,3],targets:{foe:{authorized:true,visible:true,constitutionPassed:false,force:{authorized:true,resisted:false,immune:false,protected:false,singleCell:true}}}}};
 const staged=stagePersonalLifecycle(state,binding,{...action,inputs});x.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete x.save.combat;
 // A separate, official field or status must remain unchanged.
 if(kind==='SILENCE'){x.save[slot].silenceFields.official={id:'official',ownerId:'foe',rank:1,remaining:2,anchor:{x:2,y:2,z:0}};}
 else{x.save[slot].acousticStatuses.hero={castId:'official',sourceId:'foe',remaining:2};}
 const before=structuredClone(x.save[slot]),q=revoke(x,reason),api=createHost(services(x));A.equal(x.revocation.inventory.effects.length,1);
 const result=await api.transact('hero',q),after=x.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,reason==='exploit'?1:0);A.deepEqual(after.actors,before.actors);
 if(kind==='SILENCE')A.deepEqual(after.silenceFields.official,before.silenceFields.official);else A.deepEqual(after.acousticStatuses.hero,before.acousticStatuses.hero);
 if(reason==='exploit')A.equal(rev.inventory(x.save,{...binding,ownerId:'hero'}).length,0);else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ['tiersprache',...require('../valcrest_spellcraft_work/signal_fusion_engine').spells])test(`${slot}: ${effectId} D04 ${reason} and reload`,async()=>{
 const f=require('../valcrest_spellcraft_work/signal_fusion_engine'),p=require('../valcrest_spellcraft_work/perception_engine'),rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist');
 const x=hostContext(),{state,binding,action}=fixture(effectId,3);let s=state;
 s.actors.hero.progress.characterLevel=20;s.actors.hero.progress.coreMastery.tiergeist=2;s.actors.hero.progress.coreMastery['ERK-01']=5;
 if(effectId!=='tiersprache'){
  for(const [anchorId,kind] of [['sig','mark'],['itemSig','object']]){const v=p.learnAnchor(s,{id:'learn-'+anchorId,expectedRevision:s.revision,actorId:'hero',anchorId,kind,hostCheck:{authorized:true,actuallyAcquired:true}});A.ok(v.ok,v.code);s=v.state;}
  const v=cast.cast(s,{id:'analysis',expectedRevision:s.revision,actorId:'hero',spellId:p.ANALYSIS,rank:1,targetId:'ring',hostCheck:{authorized:true,targetAccessible:true,safeResolution:true,fields:{material:{value:'iron',revision:'r1'}}}});A.ok(v.ok,v.code);s=v.state;
 }
 const inputs=effectId==='tiersprache'?{minute:100,hostCheck:{authorized:true,clockConfirmed:true}}:{stations:effectId===f.EARLY||effectId===f.EYE?[{x:1,y:2}]:effectId===f.NET?[{x:1,y:2},{x:2,y:2}]:[],anchorId:effectId===f.EARLY?null:effectId===f.ARTIFACT?'itemSig':'sig',hostCheck:{authorized:true,placementAllowed:true,targetAccessible:true,resisted:false,eyeAuthorized:true,crossPlaneAuthorized:true,materialAnchorConfirmed:true,itemId:'ring',materialRevision:'r1'}};
 const staged=stagePersonalLifecycle(s,binding,{...action,revision:s.revision,inputs});x.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete x.save.combat;
 const before=structuredClone(x.save[slot]),q=revoke(x,reason),api=createHost(services(x));A.equal(x.revocation.inventory.effects.length,1);
 const result=await api.transact('hero',q),after=x.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,reason==='exploit'?1:0);
 A.equal(after.actors.hero.mana,before.actors.hero.mana);A.equal(after.actors.hero.actions,before.actors.hero.actions);A.deepEqual(after.actors.foe,before.actors.foe);A.deepEqual(after.perceptionKnowledge,before.perceptionKnowledge);
 if(reason==='exploit'){A.equal(rev.inventory(x.save,{...binding,ownerId:'hero'}).length,0);A.equal(result.receipt.cleanupReceipt.results[0].engineId,effectId==='tiersprache'?'animalSpeech':'signalFusion');}else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ['001','007','V-024'])test(`${slot}: illusion ${effectId} D04 ${reason} and independent scene`,async()=>{
 const f=require('../valcrest_spellcraft_work/illusion_engine'),rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist');
 const x=hostContext(),{state,binding,action}=fixture(effectId,3);state.actors.hero.position={x:3,y:3};state.actors.hero.progress.coreMastery.trugbild=4;
 if(effectId===f.VEIL)state.actors.hero.progress.coreMastery[f.DOUBLE]=3;
 const inputs={hostCheck:{authorized:true,decoyPlacement:true},...(effectId===f.DOUBLE?{decoys:[{x:3,y:4}]}:effectId===f.SCENE?{center:{x:4,y:4}}:{})};
 const staged=stagePersonalLifecycle(state,binding,{...action,inputs});x.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete x.save.combat;
 x.save[slot].illusions['illusion-official']={id:'illusion-official',spellId:f.SCENE,ownerId:'hero',rank:1,remaining:2,decoys:[],center:{x:5,y:5,z:0}};
 const before=structuredClone(x.save[slot]),q=revoke(x,reason),api=createHost(services(x));A.equal(x.revocation.inventory.effects.length,1);
 const result=await api.transact('hero',q),after=x.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,reason==='exploit'?1:0);A.deepEqual(after.actors,before.actors);A.deepEqual(after.illusions['illusion-official'],before.illusions['illusion-official']);
 if(reason==='exploit'){A.equal(rev.inventory(x.save,{...binding,ownerId:'hero'}).length,0);A.equal(result.receipt.cleanupReceipt.results[0].engineId,'illusion');}else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ['002','009'])test(`${slot}: permanent rune ${effectId} ${reason}, scope and native access`,async()=>{
 const f=require('../valcrest_spellcraft_work/rune_permission'),rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist');
 const x=hostContext(),{state,binding,action}=fixture(effectId,3);state.actors.hero.progress.coreMastery.runenwall=2;
 const ward=effectId==='002',inputs={objectId:'door',position:{x:1,y:2},hostCheck:{authorized:true,objectPresent:true,canInscribe:true,touchConfirmed:true,gameMinute:100,reusable:true},...(ward?{filter:'hostile'}:{grants:[{kind:'person',subject:'foe'}]})};
 const staged=stagePersonalLifecycle(state,binding,{...action,inputs});x.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete x.save.combat;
 const store=ward?'wardRunes':'sealRunes',independent={...structuredClone(x.save[slot][store]['rune-cast1']),id:'official',objectId:'other'};delete independent.originKey;x.save[slot][store].official=independent;
 const before=structuredClone(x.save[slot]),q=revoke(x,reason),api=createHost(services(x));A.equal(x.revocation.inventory.effects.length,1);A.equal(x.revocation.inventory.effects[0].bounded,false);
 const result=await api.transact('hero',q),after=x.save[slot];A.equal(result.receipt.paused,reason==='routine');A.equal(result.receipt.ended,reason==='exploit'?1:0);A.deepEqual(after.actors,before.actors);A.deepEqual(after[store].official,independent);
 if(reason==='exploit'){A.equal(rev.inventory(x.save,{...binding,ownerId:'hero'}).length,0);A.equal(result.receipt.cleanupReceipt.results[0].engineId,ward?'ward':'seal');A.equal(after.runeRetirements['rune-cast1'].reason,'released');if(!ward)A.equal(f.structureMax(after,'door',100),100);}else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of require('./catalog').spellSnapshot().entries.filter(e=>e.specialist?.target==='aura').map(e=>e.id))test(`${slot}: aura ${effectId} ${reason}, independent source and spent tick`,async()=>{
 const rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist'),aura=require('../valcrest_spellcraft_work/aura_engine'),effects=require('../valcrest_spellcraft_work/fusion_effects');
 const x=hostContext(),{state,binding,action}=fixture(effectId,3);state.actors.hero.progress.characterLevel=20;
 const staged=stagePersonalLifecycle(state,binding,{...action,inputs:{hostCheck:{authorized:true,effectId}}});x.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete x.save.combat;
 const s=x.save[slot],key='aura-cast1',category=effects.route(effectId);s.fusionAuras.official={id:'official',spellId:effectId,rank:1,ownerId:'hero',remaining:3};s.auraMembership={foe:[key]};s.auraUsed={[`1:foe:${category}`]:true};
 const before=structuredClone(s),q=revoke(x,reason),api=createHost(services(x));A.equal(x.revocation.inventory.effects.length,1);A.equal(x.revocation.inventory.effects[0].bounded,true);
 const result=await api.transact('hero',q),after=x.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,reason==='exploit'?1:0);A.deepEqual(after.actors,before.actors);A.deepEqual(after.fusionAuras.official,before.fusionAuras.official);A.deepEqual(after.auraUsed,before.auraUsed);
 if(reason==='exploit'){A.equal(rev.inventory(x.save,{...binding,ownerId:'hero'}).length,0);A.equal(result.receipt.cleanupReceipt.results[0].engineId,'fusionAura');A.deepEqual(after.auraMembership.foe,[]);A.equal(aura.modifiers(after,{targetId:'foe',sources:[],hostCheck:{authorized:true,snapshotConfirmed:true,round:1,auraChecks:{official:{targetId:'foe',confirmed:true,eligible:true,relation:'ally',reachable:true}}}})[category],1);}else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ['011','pair:011:schwebefeld'])test(`${slot}: spatial ${effectId} ${reason}, no movement rollback`,async()=>{
 const spatial=require('../valcrest_spellcraft_work/spatial_engine'),rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist');
 const x=hostContext(),{state,binding,action}=fixture(effectId,3);state.actors.hero.progress.characterLevel=20;state.actors.hero.progress.coreMastery.leerenblick=5;state.actors.hero.position={x:1,y:3};
 const isJump=effectId===spatial.JUMP,h={authorized:true,visible:true,lineOfSight:true,localTransition:true,sameMap:true,explored:true,supported:true,movementAllowed:true,singleCell:true};
 const inputs=isJump?{destination:{x:4,y:3},hostCheck:h,resolution:{authorized:true,interrupted:false,postCheck:h}}:{hostCheck:{authorized:true}};
 const staged=stagePersonalLifecycle(state,binding,{...action,inputs});x.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete x.save.combat;
 const s=x.save[slot];(s.astral??={})['astral-official']={id:'astral-official',ownerId:'foe',rank:1,remaining:3,stability:15,origin:{x:2,y:1,z:0},position:{x:2,y:2,z:0}};
 const before=structuredClone(s),q=revoke(x,reason),api=createHost(services(x));A.equal(x.revocation.inventory.effects.length,isJump?0:1);
 const result=await api.transact('hero',q),after=x.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,!isJump&&reason==='exploit'?1:0);A.deepEqual(after.actors,before.actors);A.deepEqual(after.astral['astral-official'],before.astral['astral-official']);
 if(!isJump&&reason==='exploit'){A.equal(rev.inventory(x.save,{...binding,ownerId:'hero'}).length,0);A.equal(result.receipt.cleanupReceipt.results[0].engineId,'astral');A.equal(spatial.policy(after,'hero').physicalAction,true);}else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ['pair:zeitriss:zeitschleife','pair:schwerefeld:umlenkfeld','pair:hexblitz:kraftzug'])test(`${slot}: ${effectId} D04 ${reason} and retained consequences`,async()=>{
 const t=require('../valcrest_spellcraft_work/temporal_engine'),g=require('../valcrest_spellcraft_work/gravity_engine'),m=require('../valcrest_spellcraft_work/magnetism_engine'),rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist');
 const x=hostContext(),{state,binding,action}=fixture(effectId,3);state.actors.hero.position={x:1,y:1};state.actors.foe.position={x:2,y:2};state.actors.hero.progress.characterLevel=20;
 const inputs=effectId===t.STASIS?{targetId:'foe',hostCheck:{lineOfSight:true,protected:false,immune:false,resisted:false}}:effectId===g.SPELL?{origin:{x:2,y:2},direction:'east',hostCheck:{authorized:true,lineOfSight:true}}:{anchor:{x:2,y:2},hostCheck:{authorized:true,lineOfSight:true}};
 state.magneticObjects={iron:{uid:'iron',massGrams:3000,location:'loose',position:{x:4,y:3},protected:false,quest:false,material:{kind:'iron',ferromagnetic:true,conductive:true,pole:'none'}}};
 let staged=stagePersonalLifecycle(state,binding,{...action,inputs});
 if(effectId===g.SPELL)staged=g.resolve(staged.state,{id:'move',expectedRevision:staged.state.revision,targetId:'foe',fields:[],hostCheck:{authorized:true,resisted:false,immune:false,protected:false,singleCell:true}});
 if(effectId===m.SPELL)staged=m.resolve(staged.state,{id:'move',expectedRevision:staged.state.revision,fieldId:'cast1',objectId:'iron',mode:'attract',hostCheck:{authorized:true,identified:true,visible:true}});
 A.ok(staged.ok,staged.code);x.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete x.save.combat;
 const s=x.save[slot];const independent={id:'official',ownerId:'foe',rank:1,remaining:2,origin:{x:6,y:6,z:0},direction:'west'};(s.gravityFields??={}).official=independent;
 const before=structuredClone(s),q=revoke(x,reason),api=createHost(services(x));A.equal(x.revocation.inventory.effects.length,1);
 const result=await api.transact('hero',q),after=x.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,reason==='exploit'?1:0);A.deepEqual(after.actors,before.actors);A.deepEqual(after.magneticObjects,before.magneticObjects);A.deepEqual(after.gravityTicks,before.gravityTicks);A.deepEqual(after.temporal?.used,before.temporal?.used);A.deepEqual(after.gravityFields.official,independent);
 if(reason==='exploit'){A.equal(rev.inventory(x.save,{...binding,ownerId:'hero'}).length,0);A.equal(result.receipt.cleanupReceipt.results[0].engineId,effectId===t.STASIS?'stasis':effectId===g.SPELL?'gravityField':'magneticField');}else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ['pair:heiligeslicht:umlenkfeld','015','016','pair:004:ERK-01:ALT-071'])test(`${slot}: optics or settled structure ${effectId} D04 ${reason}`,async()=>{
 const rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist'),u=require('../valcrest_spellcraft_work/structure_engine'),optic=require('../valcrest_spellcraft_work/optical_cast'),f=require('../valcrest_spellcraft_work/fusion_effects');
 const ctx=hostContext(),{state,binding,action}=fixture(effectId,3);
 state.actors.hero.position={x:1,y:3};state.actors.foe.position={x:6,y:6};state.actors.hero.progress.characterLevel=20;
 Object.assign(state.actors.hero.progress.coreMastery,Object.fromEntries(require('../valcrest_spellcraft_work/registry.json').cores.map(e=>[e.id,5])));
 const p=(x,y)=>({x,y,z:0}),light=effectId===optic.SPELL,curse=effectId==='pair:004:ERK-01:ALT-071';
 const source={id:'lamp',position:p(1,3),direction:{x:1,y:0},energy:100};
 const oh={authorized:true,sourceConfirmed:true,nodesConfirmed:true,accessibleCells:Array.from({length:state.arena.width*state.arena.height},(_,i)=>p(i%state.arena.width,Math.floor(i/state.arena.width)))};
 const inputs=light?{source,nodes:[{id:'mirror',position:p(3,3),kind:'reflect',magical:true,normal:{x:-1,y:0},transmission:1}],hostCheck:oh}:{objectId:'gate',hostCheck:{authorized:true,effectId,accessible:true,objectId:'gate',visible:true,lineOfSight:true,rolls:Array(u.rule(effectId==='015'?'015':'016',3).dice).fill(2),resolvedDamage:28,professionBonus:0,safeInspection:true,revision:'rev'}};
 if(!light)state.structures={gate:{id:'gate',position:p(2,3),points:20,maxPoints:100,material:'organic-glass',blocking:false,protected:false,quest:false,artifact:false,resonant:true,missingMatter:false}};
 if(curse)state.curses={gate:{active:true,hidden:true,revision:'rev',trigger:'secret-trigger',effect:'weakness',countermeasure:'break'}};
 const staged=stagePersonalLifecycle(state,binding,{...action,inputs});ctx.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete ctx.save.combat;
 const s=ctx.save[slot],before=structuredClone(s),q=revoke(ctx,reason),api=createHost(services(ctx));
 A.equal(ctx.revocation.inventory.effects.length,light?1:0);
 const result=await api.transact('hero',q),after=ctx.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,light&&reason==='exploit'?1:0);
 A.deepEqual(after.actors,before.actors);A.deepEqual(after.structures,before.structures);A.deepEqual(after.curses,before.curses);
 if(light&&reason==='exploit'){A.equal(rev.inventory(ctx.save,{...binding,ownerId:'hero'}).length,0);A.equal(result.receipt.cleanupReceipt.results[0].engineId,'opticalField');}else A.deepEqual(after,before);
 if(curse)A.equal(f.readCurse(after,'hero','gate').trigger,'secret-trigger');
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ['012','019'])test(`${slot}: ${effectId} D04 ${reason}, preserve independent buffs and defeated targets`,async()=>{
 const rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist'),v=require('../valcrest_spellcraft_work/vitality_engine'),b=require('../valcrest_spellcraft_work/strengthening_engine');
 const ctx=hostContext(),{state,binding,action}=fixture(effectId,3),vital=effectId==='019';
 const inputs=vital?{targetIds:['hero','foe'],hostCheck:{authorized:true,eligibleTargetIds:['hero','foe']}}:{targetId:'foe',attribute:'STR',hostCheck:{authorized:true,touchConfirmed:true,targetConsents:true}};
 const staged=stagePersonalLifecycle(state,binding,{...action,inputs});ctx.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete ctx.save.combat;
 const s=ctx.save[slot];
 if(vital){s.actors.foe.hp=0;s.strengthening={hero:{id:'strength-official',ownerId:'hero',targetId:'hero',rank:1,attribute:'INT',remaining:2}};}
 else{s.strengthening.hero={id:'strength-official',ownerId:'hero',targetId:'hero',rank:1,attribute:'INT',remaining:2};}
 const before=structuredClone(s),q=revoke(ctx,reason),api=createHost(services(ctx));
 A.equal(ctx.revocation.inventory.effects.length,vital?2:1);
 const result=await api.transact('hero',q),after=ctx.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,reason==='exploit'?(vital?2:1):0);
 A.deepEqual(after.strengthening.hero,before.strengthening.hero);A.equal(after.actors.hero.mana,before.actors.hero.mana);A.equal(after.actors.hero.actions,before.actors.hero.actions);
 if(reason==='exploit'){A.equal(rev.inventory(ctx.save,{...binding,ownerId:'hero'}).length,0);if(vital){A.equal(after.actors.hero.maxHp,150);A.equal(after.actors.hero.hp,150);A.equal(after.actors.foe.maxHp,150);A.equal(after.actors.foe.hp,0);}else{A.deepEqual(after.actors,before.actors);A.equal(b.modifier(after,'foe'),null);}}
 else A.deepEqual(after,before);
 A.ok((await api.transact('hero',q)).replayed);
});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['routine','exploit'])for(const effectId of ['004','005','pair:004:ERK-01','pair:arkanschild:runenwall'])test(`${slot}: control ${effectId} D04 ${reason} without rollback`,async()=>{
 const rev=require('./revocation'),{stagePersonalLifecycle}=require('./specialist'),impulse=require('../valcrest_spellcraft_work/impulse_field'),control=require('../valcrest_spellcraft_work/control_engine');
 const ctx=hostContext(),{state,binding,action}=fixture(effectId,3);
 state.actors.hero.position={x:2,y:2};state.actors.foe.position={x:5,y:3};state.actors.hero.progress.characterLevel=20;
 Object.assign(state.actors.hero.progress.coreMastery,{arkanschild:5,runenwall:5,verwirrung:5,'004':5,'ERK-01':5});
 const ban=effectId===control.BAN;
 if(ban)state.effects.target={id:'target',kind:'barrier',spellId:cast.BARRIER,ownerId:'foe',cells:[{x:3,y:2,z:0}],stability:12,remaining:2,concentration:true};
 state.effects.independent={id:'independent',kind:'barrier',spellId:cast.BARRIER,ownerId:'foe',cells:[{x:8,y:8,z:0}],stability:12,remaining:2,concentration:true};
 const inputs=effectId==='004'?{stationary:true}:ban?{effectId:'target',hostCheck:{identified:true,lineOfSight:true,bannable:true,protected:false,resisted:false}}:effectId===cast.BARRIER?{cells:[{x:3,y:2},{x:4,y:2},{x:5,y:2}]}:{center:{x:4,y:3},mode:'pull',hostCheck:{authorized:true,lineOfSight:true}};
 let staged=stagePersonalLifecycle(state,binding,{...action,inputs});
 if(effectId==='005'){staged=impulse.resolve(staged.state,{id:'pull',expectedRevision:staged.state.revision,targetId:'foe',hostCheck:{authorized:true,singleCell:true,resisted:false,immune:false,protected:false}});A.ok(staged.ok,staged.code);}
 ctx.save[slot]=JSON.parse(JSON.stringify(staged.state));if(slot==='suspendedCombat')delete ctx.save.combat;
 const before=structuredClone(ctx.save[slot]),q=revoke(ctx,reason),api=createHost(services(ctx));
 A.equal(ctx.revocation.inventory.effects.length,ban?0:1);
 const result=await api.transact('hero',q),after=ctx.save[slot];A.equal(result.receipt.paused,false);A.equal(result.receipt.ended,!ban&&reason==='exploit'?1:0);
 A.deepEqual(after.actors,before.actors);A.deepEqual(after.effects.independent,before.effects.independent);A.deepEqual(after.impulseTicks,before.impulseTicks);
 if(!ban&&reason==='exploit'){A.equal(rev.inventory(ctx.save,{...binding,ownerId:'hero'}).length,0);A.equal(result.receipt.cleanupReceipt.results[0].engineId,effectId==='004'?'nullzone':effectId==='005'?'impulseField':'barrier');}else A.deepEqual(after,before);
 if(ban)A.equal(after.effects.target,undefined);
 A.ok((await api.transact('hero',q)).replayed);
});
