'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),u=require('./summon_engine'),sc=require('./spellcraft'),e=require('./effect_engine'),r=require('./corpse_registry'),d=require('./damage_engine');
let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const BONE=r.SPELL, original={creatureId:'animal',revision:'fixture',hp:20,movement:5,ac:12,attack:5,shield:4,dice:[2,6],damageBonus:2,statusIds:[],abilityIds:[]};
const animation={...original,creatureId:'raised',hp:20,creatureTraits:{kind:'undead',statusImmunities:['poisoned'],attackElement:'phys'}};
function actor(x,y,core=5){let progress={characterLevel:20,coreMastery:{'G-026':core,rattenschwarm:5},fusionMastery:{[BONE]:4}};for(const q of sc.inspect(BONE).cores)if(q!=='G-026')progress.coreMastery[q]=5;return {hp:40,maxHp:40,mana:100,actions:8,position:{x,y},harmony:75,learnedFusions:[BONE],progress};}
function state(core=5){const s={corpseSiteId:'crypt',originalCreatureCatalog:{[BONE]:structuredClone(animation)},revision:0,mode:'combat',arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,3,core),foe:actor(6,3),dead:{...actor(3,3),hp:0}},effects:{},receipts:{},outbox:[]};return j.start(s,'battle');}
function good(fn,s,req){const b=structuredClone(s),x=fn(s,req);A.ok(x.ok,x.code);A.deepEqual(s,b);return x;}
function bad(fn,s,req,code){const b=structuredClone(s),x=fn(s,req);A.equal(x.ok,false);if(code)A.equal(x.code,code);A.equal(x.state,s);A.deepEqual(s,b);A.deepEqual(x.events,[]);}
function regReq(s,extra={}){return {id:'reg',expectedRevision:s.revision,corpseId:'corpse1',entityId:'world-deer',deathId:'death1',actorId:'dead',position:{x:3,y:3},bodyClass:'small-animal',original,animation,flags:{boss:false,elite:false,quest:false,protected:false,approved:true},looted:true,hostCheck:{authorized:true,deathConfirmed:true,realBody:true,notSummoned:true},...extra};}
function registered(s=state(),extra={}){return good(r.register,s,regReq(s,extra)).state;}
function castReq(s,extra={}){return {id:'raise',expectedRevision:s.revision,actorId:'hero',spellId:BONE,rank:1,variant:'V-027',corpseId:'corpse1',position:{x:2,y:3},command:'protect',hostCheck:{authorized:true,visible:true,lineOfSight:true,bodyPresent:true,profileApproved:true},...extra};}
function raised(s=registered(),extra={}){return good(c.cast,s,castReq(s,extra)).state;}
function end(s,kind='release'){return good(e.transition,s,{id:'end',expectedRevision:s.revision,kind,...(kind==='dispel'?{effectId:'raise',succeeded:true}:{ownerId:'hero'})}).state;}
function spent(s,reason){A.equal(s.corpses.corpse1.status,'spent');A.equal(s.corpses.corpse1.binding,null);A.equal(s.corpses.corpse1.endReason,reason);A.deepEqual(s.corpses.corpse1.position,{x:3,y:3,z:0});A.equal(s.summons.raise,undefined);}
test('private confirmed death registration is persistent and emits no public events',()=>{let s=state(),x=good(r.register,s,regReq(s));A.equal(x.state.corpses.corpse1.status,'available');A.equal(x.state.corpses.corpse1.looted,true);A.deepEqual(x.events,[]);A.deepEqual(x.state.chronicle.entries,[]);A.deepEqual(JSON.parse(JSON.stringify(x.state)).corpses,x.state.corpses);});
test('living source rejected atomically',()=>{let s=state();s.actors.dead.hp=1;bad(r.register,s,regReq(s),'CORPSE_SOURCE_NOT_DEAD');});
test('every death confirmation required',()=>{let s=state();for(const k of Object.keys(regReq(s).hostCheck))bad(r.register,s,regReq(s,{hostCheck:{...regReq(s).hostCheck,[k]:false}}),'CORPSE_HOST_REQUIRED');});
test('duplicate corpse, world entity and death identities rejected',()=>{let s=registered();for(const p of [{corpseId:'corpse1',entityId:'other',deathId:'other'},{corpseId:'other',entityId:'world-deer',deathId:'other'},{corpseId:'other',entityId:'other',deathId:'death1'}])bad(r.register,s,regReq(s,{id:'reg2',...p}),'CORPSE_ID_REUSED');});
test('registration replay after save',()=>{let s=state(),req=regReq(s),x=good(r.register,s,req),y=r.register(JSON.parse(JSON.stringify(x.state)),req);A.ok(y.replayed);A.deepEqual(y.events,[]);});
test('summon provenance prevents corpse creation even after dismissal',()=>{let s=state();s=good(c.cast,s,{id:'normal',expectedRevision:s.revision,actorId:'hero',spellId:BONE,rank:1,units:[{profile:BONE,position:{x:2,y:3},command:'protect'}]}).state;s=good(e.transition,s,{id:'dismiss',expectedRevision:s.revision,kind:'release',ownerId:'hero'}).state;bad(r.register,s,regReq(s,{actorId:'normal.1'}),'CORPSE_SOURCE_NOT_DEAD');});
test('approved animation uses shared fusion cost, action, scaling and lifecycle',()=>{let s=registered(state(3)),x=good(c.cast,s,castReq(s));let g=x.state.summons.raise,v=g.units['raise.1'];A.equal(x.receipt.manaSpent,sc.quoteFusion(BONE,75,1));A.equal(x.state.actors.hero.actions,s.actors.hero.actions-1);A.equal(x.state.actors.hero.mana,s.actors.hero.mana-x.receipt.manaSpent);A.equal(g.corpseId,'corpse1');A.equal(g.remaining,4);A.equal(v.hp,16);A.equal(x.state.corpses.corpse1.status,'animated');A.equal(x.state.corpses.corpse1.binding,'raise');A.equal(e.concentration(x.state,'hero').length,1);A.ok(x.state.chronicle.entries.some(e=>e.type==='corpse.animated'&&e.castId==='raise'));A.ok(x.events.some(e=>e.type==='visual'));});
test('normal bone manifestation remains independent of registry',()=>{let s=registered(),x=good(c.cast,s,{id:'normal',expectedRevision:s.revision,actorId:'hero',spellId:BONE,rank:1,units:[{profile:BONE,position:{x:2,y:3},command:'protect'}]});A.equal(x.state.summons.normal.corpseId,undefined);A.equal(x.state.corpses.corpse1.status,'available');});
test('variant requires existing bone fusion, no new core',()=>{let s=registered();s.actors.hero.learnedFusions=[];bad(c.cast,s,castReq(s),'NOT_LEARNED_OR_MASTERED');});
test('class limits and provisional profile ceilings I-IV',()=>{for(const [i,bodyClass] of ['small-animal','medium-animal','ordinary-humanoid','large-ordinary'].entries()){const hp=[20,35,50,70][i];let s=registered(state(),{bodyClass,original:{...original,hp},animation:{...animation,hp}});A.ok(good(c.cast,s,castReq(s,{rank:i+1})).ok);if(i)bad(c.cast,s,castReq(s,{rank:i}),'CORPSE_NOT_ELIGIBLE');let too=registered(state(),{bodyClass,original:{...original,hp:hp+1},animation:{...animation,hp}});bad(c.cast,too,castReq(too,{rank:i+1}),'CORPSE_NOT_ELIGIBLE');}});
test('boss, elite, quest, protected and unapproved corpses cannot be animated',()=>{for(const k of ['boss','elite','quest','protected','approved']){let s=state(),flags={...regReq(s).flags,[k]:k!=='approved'};s=registered(s,{flags});bad(c.cast,s,castReq(s),'CORPSE_NOT_ELIGIBLE');}});
test('unknown body class cannot be animated',()=>{let s=registered(state(),{bodyClass:'other'});bad(c.cast,s,castReq(s,{rank:4}),'CORPSE_NOT_ELIGIBLE');});
test('missing animation profile not usable and invalid profile rejected',()=>{let s=registered(state(),{animation:null});bad(c.cast,s,castReq(s),'CORPSE_NOT_ELIGIBLE');let b=state();for(const p of [{...animation,hp:21},{...animation,creatureTraits:{kind:'ordinary',statusImmunities:[]}}])bad(r.register,b,regReq(b,{animation:p}),'INVALID_CORPSE_ANIMATION');});
test('old abilities and equipment never copied from body',()=>{let s=raised(registered(state(),{original:{...original,abilityIds:['boss-rage'],equipment:['legendary']}}));let v=s.summons.raise.units['raise.1'];A.deepEqual(v.original.abilityIds,[]);A.equal(v.original.equipment,undefined);A.equal(s.corpses.corpse1.original.equipment,undefined);});
test('cast host confirmations required',()=>{let s=registered();for(const k of Object.keys(castReq(s).hostCheck))bad(c.cast,s,castReq(s,{hostCheck:{...castReq(s).hostCheck,[k]:false}}),'CORPSE_HOST_REQUIRED');});
test('protected, blocked, and nullzone body not reachable',()=>{for(const k of ['protected','blocked','nullzone']){let s=registered();s.arena[k]=[{x:3,y:3}];bad(c.cast,s,castReq(s),'CORPSE_PROTECTED_OR_REMOTE');}});
test('site and caster range enforced',()=>{let s=registered();s.corpseSiteId='elsewhere';bad(c.cast,s,castReq(s),'CORPSE_PROTECTED_OR_REMOTE');s=registered();s.actors.hero.position={x:7,y:7};bad(c.cast,s,castReq(s),'INVALID_CORPSE_POSITION');});
test('spawn must be free, adjacent and within range',()=>{let s=registered();for(const p of [{x:3,y:3},{x:1,y:2},{x:5,y:3},{x:2,y:3,z:1}])bad(c.cast,s,castReq(s,{position:p}),'INVALID_CORPSE_POSITION');});
test('mana shortage, occupied concentration, stale revision rollback',()=>{let s=registered();s.actors.hero.mana=0;bad(c.cast,s,castReq(s),'INSUFFICIENT_RESOURCES');s=registered();bad(c.cast,s,castReq(s,{expectedRevision:0}),'STALE_REVISION');s=good(c.cast,s,{id:'normal',expectedRevision:s.revision,actorId:'hero',spellId:BONE,rank:1,units:[{profile:BONE,position:{x:2,y:3},command:'protect'}]}).state;bad(c.cast,s,castReq(s),'CONCENTRATION_OCCUPIED');});
test('same receipt replays, changed variant or body fails',()=>{let s=registered(),req=castReq(s),x=good(c.cast,s,req),v=JSON.parse(JSON.stringify(x.state)),y=c.cast(v,req);A.ok(y.replayed);A.deepEqual(y.events,[]);bad(c.cast,v,{...req,corpseId:'other'},'REQUEST_ID_REUSED');bad(c.cast,v,{...req,id:'raise2',expectedRevision:v.revision},'CORPSE_UNAVAILABLE');});
test('release, dispel and concentration loss permanently spend same corpse',()=>{for(const [k,why] of [['release','released'],['dispel','dispelled'],['break','concentration-lost']]){let s=end(raised(),k);spent(s,why);bad(c.cast,s,castReq(s,{id:'again'}),'CORPSE_UNAVAILABLE');A.equal(s.corpses.corpse1.looted,true);}});
test('duration keeps ticking in nullzone then returns same body',()=>{let s=raised();s.arena.nullzone=[{x:2,y:3}];A.equal(e.concentration(s,'hero')[0].suppression,'full');for(let i=0;i<4;i++)s=good(c.advanceRound,s,{id:'round'+i,expectedRevision:s.revision}).state;spent(s,'duration');});
test('defeated animation never creates second body or reward',()=>{let s=raised(),uid='raise.1';A.equal(u.rewardPolicy(s,uid).rewardForEntity,false);s=good(u.hurt,s,{id:'hurt',expectedRevision:s.revision,unitId:uid,hpLoss:s.summons.raise.units[uid].hp,sourceId:'foe'}).state;spent(s,'defeated');A.equal(s.corpses.corpse1.lastHp,0);A.equal(u.rewardPolicy(s,uid).rewardForEntity,false);A.equal(Object.keys(s.corpses).length,1);});
test('combat end returns body, next encounter keeps spent record',()=>{let s=raised(),x=j.close(s,{combatId:'battle',outcome:'victory',expectedRevision:s.revision});A.ok(x.ok,x.code);spent(x.state,'combat-ended');let next=state();next.corpses=JSON.parse(JSON.stringify(x.state.corpses));bad(c.cast,next,castReq(next),'CORPSE_UNAVAILABLE');bad(r.register,next,regReq(next),'CORPSE_ID_REUSED');});
test('movement does not transport registry body; no original coordinates in return event',()=>{let s=raised();s=good(u.move,s,{id:'move',expectedRevision:s.revision,unitId:'raise.1',path:[{x:2,y:4}],initiativeConfirmed:true}).state;s=end(s);spent(s,'released');const ev=s.chronicle.entries.find(x=>x.type==='corpse.returned');A.equal(ev.position,undefined);A.equal(ev.corpseId,undefined);A.equal(ev.entityId,undefined);});
test('host existing loot flag is monotone and cannot change while animated',()=>{let s=registered(state(),{looted:false});let req={id:'loot',expectedRevision:s.revision,corpseId:'corpse1',hostCheck:{authorized:true,existingLootTaken:true}};let x=good(r.markLooted,s,req);A.equal(x.state.corpses.corpse1.looted,true);bad(r.markLooted,x.state,{...req,id:'loot2',expectedRevision:x.state.revision},'CORPSE_LOOT_UNAVAILABLE');let a=raised(s);bad(r.markLooted,a,{...req,expectedRevision:a.revision},'CORPSE_LOOT_UNAVAILABLE');});
test('registry binding tamper and duplicate identity rejected by state validator',()=>{let s=raised();let v=structuredClone(s);v.corpses.corpse1.binding='missing';A.throws(()=>c.validateState(v),/INVALID_CORPSE_BINDING/);v=structuredClone(s);delete v.summons.raise.corpseId;A.throws(()=>c.validateState(v),/INVALID_CORPSE_BINDING/);v=structuredClone(s);v.corpses.other={...v.corpses.corpse1,id:'other'};A.throws(()=>c.validateState(v),/INVALID_CORPSE/);});
test('no corpse identity/profile/loot data in visible event stream',()=>{let s=raised();let json=JSON.stringify([s.chronicle.entries,s.outbox]);for(const k of ['world-deer','death1','corpse1','looted','statusImmunities'])A.ok(!json.includes(k));});
function hit(s,targetId,damage,extra={}){return good(d.hit,s,{id:'hit',expectedRevision:s.revision,sourceId:'foe',targetId,damage,element:'licht',delivery:'area',magical:false,canContinue:false,counterSucceeded:false,...extra});}
test('canonical damage engine ends raised body exactly once, actual loss logged',()=>{let s=raised(),x=hit(s,'raise.1',100);spent(x.state,'defeated');A.equal(x.receipt.original.hpLoss,20);A.equal(x.events.filter(e=>e.type==='corpse.returned').length,1);A.equal(x.events.filter(e=>e.type==='damage.applied').length,1);A.equal(x.state.corpses.corpse1.lastHp,0);});
test('owner defeat through canonical damage returns corpse and frees concentration',()=>{let s=raised(),x=hit(s,'hero',100);spent(x.state,'owner-defeated');A.equal(e.concentration(x.state,'hero').length,0);});
test('failed concentration check through damage returns same body without healing',()=>{let s=raised(),v=s.summons.raise.units['raise.1'];v.hp=7;let x=hit(s,'hero',5,{concentrationChecks:{hero:false}});spent(x.state,'damage-concentration-lost');A.equal(x.state.corpses.corpse1.lastHp,7);});
test('other caster cannot claim active or spent body',()=>{let s=raised();s.actors.foe.position={x:4,y:3};const extra={actorId:'foe',id:'steal',position:{x:4,y:4}};bad(c.cast,s,castReq(s,extra),'CORPSE_UNAVAILABLE');s=end(s);bad(c.cast,s,castReq(s,extra),'CORPSE_UNAVAILABLE');});
test('host may remove dead actor before registration and spawn on free body cell',()=>{let s=state();delete s.actors.dead;s=registered(s);s=raised(s,{position:{x:3,y:3}});A.deepEqual(s.summons.raise.units['raise.1'].position,{x:3,y:3,z:0});A.equal(s.actors.dead,undefined);});
test('original untoten immunity remains active on raised body',()=>{let s=raised();A.ok(require('./companion_essence').immune(s,'raise.1','poisoned'));A.ok(require('./companion_essence').immune(s,'raise.1','seuchenfluch'));A.equal(require('./companion_essence').immune(s,'raise.1','webbed'),false);});
test('Totenweihe blocks canonical animation before mana, survives save, only successful dispel clears',()=>{let s=registered();s.actors.hero.position={x:2,y:3};const q={id:'seal',expectedRevision:s.revision,corpseId:'corpse1',actorId:'hero',rank:1,actionId:'paid-consecration',hostCheck:{authorized:true,bodyPresent:true,fusionPaidAndResolved:true}};s=good(r.consecrate,s,q).state;s=JSON.parse(JSON.stringify(s));A.equal(r.necromancyAllowed(s,'corpse1'),false);bad(c.cast,s,castReq(s),'CORPSE_CONSECRATED');const d={id:'dispel-seal',expectedRevision:s.revision,corpseId:'corpse1',effectId:'paid-consecration',hostCheck:{authorized:true,dispelSucceeded:false}};bad(r.dispelConsecration,s,d);d.hostCheck.dispelSucceeded=true;s=good(r.dispelConsecration,s,d).state;A.equal(r.necromancyAllowed(s,'corpse1'),true);bad(r.consecrate,s,{...q,id:'seal-repeat',expectedRevision:s.revision},'CONSECRATION_ACTION_USED');});
const holy='pair:009:heiligeslicht';
function ready(){
 const s=registered(),a=s.actors.hero;a.position={x:2,y:3};
 a.learnedFusions.push(holy);a.progress.fusionMastery[holy]=4;
 Object.assign(a.progress.coreMastery,{'009':5,heiligeslicht:5});return s;
}
function seal(s,rank=1){return {id:'holy',expectedRevision:s.revision,spellId:holy,actorId:'hero',corpseId:'corpse1',rank,
 hostCheck:{authorized:true,bodyPresent:true,placementAllowed:true,visible:true,lineOfSight:true}};}
test('central Totenweihe all ranks, real mana, action, VFX and replay',()=>{
 for(let rank=1;rank<=4;rank++){
  const s=ready(),q=seal(s,rank),v=good(c.cast,s,q);
  A.equal(v.state.actors.hero.mana,100-sc.quoteFusion(holy,75,rank));
  A.equal(v.state.actors.hero.actions,7);A.equal(e.concentration(v.state,'hero').length,0);
  A.ok(v.events.some(t=>t.type==='visual'&&t.spellId===holy&&t.phase==='impact'));
  const next=JSON.parse(JSON.stringify(v.state));A.equal(good(c.cast,next,q).replayed,true);
  A.equal(r.necromancyAllowed(next,'corpse1'),false);
  bad(c.cast,next,castReq(next),'CORPSE_CONSECRATED');
  bad(c.cast,next,{...seal(next),id:'again'});
 }
});
test('seal rejects wrong site, distance, blocked sight, insufficient resources or external payment',()=>{
 for(const edit of [(s)=>s.corpseSiteId='elsewhere',(s)=>s.actors.hero.position.x=0,
  (s,q)=>q.hostCheck.lineOfSight=false,(s)=>s.actors.hero.mana=0,(s,q)=>q.hostCheck.fusionPaidAndResolved=true,
  (s)=>s.actors.hero.learnedFusions.pop(),(s)=>s.actors.hero.actions=0,(s)=>s.arena.nullzone.push({x:3,y:3})]){
  const s=ready(),q=seal(s);edit(s,q);bad(c.cast,s,q);
 }
});
test('seal cannot coexist with animation or reopen after replayed dispel',()=>{
 const s=ready(),v=good(c.cast,s,seal(s)).state;
 const q={id:'dispelHoly',expectedRevision:v.revision,corpseId:'corpse1',effectId:'holy',hostCheck:{authorized:true,dispelSucceeded:true}};
 const next=good(r.dispelConsecration,v,q).state;
 A.ok(r.necromancyAllowed(next,'corpse1'));A.ok(good(r.dispelConsecration,next,q).replayed);
 next.actors.hero.position.x=1;const active=raised(next);active.actors.hero.position={x:2,y:2};
 bad(c.cast,active,{...seal(active),id:'again'});
});
console.log(`RESULT ${n}/${n} corpse registry tests passed`);
