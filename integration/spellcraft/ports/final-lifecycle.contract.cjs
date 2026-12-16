'use strict';
const A=require('node:assert/strict'),test=require('node:test'),c=require('./catalog'),spec=require('./specialist'),rev=require('./revocation');
const E=n=>require('../valcrest_spellcraft_work/'+n),j=E('combat_chronicle'),cast=E('cast_engine'),i=E('imperative_engine'),infection=E('infection_engine'),b=E('corpse_burst'),r=E('corpse_registry'),life=E('effect_engine'),sc=E('spellcraft'),status=E('creature_ability'),eq=E('equipment_engine');
const origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},key=rev.originKey(origin),clone=structuredClone,q=(s,id,fields)=>({id,expectedRevision:s.revision,...fields});
const ids=['018','pair:012:018:ALT-051','003','V-027','pair:009:heiligeslicht','pair:009:todesgriff','leichenexplosion','pair:feuerball:leichenexplosion','pair:giftklinge:leichenexplosion'];
const original={creatureId:'animal',revision:'fixture',hp:20,movement:5,ac:12,attack:5,shield:4,dice:[2,6],damageBonus:2,statusIds:[],abilityIds:[]},animation={...original,creatureId:'raised',creatureTraits:{kind:'undead',statusImmunities:['poisoned'],attackElement:'phys'}};
function call(fn,s,req){const before=clone(s),x=fn(s,req);A.ok(x.ok,x.code);A.deepEqual(s,before);return x.state;}
function state(){const actor=(x,y)=>({hp:80,maxHp:80,mana:100,actions:8,position:{x,y},harmony:75,learnedFusions:[r.SPELL],progress:{characterLevel:20,coreMastery:{'G-026':5,rattenschwarm:5,todesgriff:5,verwirrung:5,'018':5,'012':5,'009':5,heiligeslicht:5,runenwall:5,feuerball:5,giftklinge:5,leichenexplosion:5},fusionMastery:{[r.SPELL]:4}}});return j.start({corpseSiteId:'crypt',originalCreatureCatalog:{[r.SPELL]:clone(animation)},revision:0,mode:'combat',arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(2,3),foe:actor(4,3),ally:actor(5,3),dead:{...actor(3,3),hp:0}},effects:{},receipts:{},outbox:[]},'battle');}
const roll=n=>({confirmed:true,baseBP:4000,roll:n,immune:false});
function fixture(effectId,rank){let s=state(),entry=c.spellSnapshot().entries.find(e=>e.id===effectId);A.ok(entry?.specialist?.previewOnly,effectId);const p=spec.describe(effectId);if(entry.kind==='core')delete s.actors.hero.progress.coreMastery[effectId];let inputs;
 if(p.engine==='imperative_engine'){const command=i.rules(rank).commands.at(-1);inputs={targetId:'foe',command,choiceId:'option',hostCheck:{authorized:true,targetPerceived:true,understands:true,hasWill:true,targetHostile:true,resisted:false,immune:false,hidden:true,options:[{id:'option',command,safe:true,accessAuthorized:true,allowed:true,available:true}],...(p.operation==='voice'?{spoken:true,audible:true,resistanceConfirmed:true,commandBonus:rank}:{})}};}
 else if(p.engine==='infection_engine'){s.actors.hero.position={x:3,y:2};s.actors.foe.position={x:4,y:2};s.actors.ally.position={x:5,y:2};inputs={targetId:'foe',hostCheck:{authorized:true,touchConfirmed:true,resisted:false,targetKind:'living',initialDice:Array(infection.rules(rank).initial[0]).fill(4)}};}
 else{
  s=call(r.register,s,q(s,'register',{corpseId:'body',entityId:'world-deer',deathId:'death',actorId:'dead',position:{x:3,y:3},bodyClass:'small-animal',original,animation,flags:{boss:false,elite:false,quest:false,protected:false,approved:true},looted:true,hostCheck:{authorized:true,deathConfirmed:true,realBody:true,notSummoned:true}}));
  if(p.operation==='raise')inputs={corpseId:'body',position:{x:3,y:4},command:'protect',hostCheck:{authorized:true,visible:true,lineOfSight:true,bodyPresent:true,profileApproved:true}};
  else if(p.engine==='corpse_registry')inputs={corpseId:'body',hostCheck:{authorized:true,visible:true,lineOfSight:true,bodyPresent:true,placementAllowed:true}};
  else{
   const targets=Object.fromEntries(b.targets(s,s.corpses.body.position,b.rules(rank).radius,'hero').map(t=>[t,{authorized:true,kind:'living',exposed:true,visible:true,poisoned:p.operation==='burst'?'apply':roll(4000),diseased:p.operation==='burst'?'apply':roll(4001),...(p.operation==='methane'?{burning:roll(100),force:{authorized:true,singleCell:true,protected:false,immune:false,resisted:false}}:{})}]));
   if(p.operation==='corrosive'){s.equipment={coat:{ownerId:'foe',baseAC:5,durability:100,maximum:100,visible:true,material:'normal',equipped:true}};targets.foe.itemId='coat';}
   inputs={corpseId:'body',hostCheck:{authorized:true,eligible:true,bodyPresent:true,visible:true,lineOfSight:true,lootResolved:true,noEnvironment:true,dice:Array(b.rules(rank).count).fill(4),targets}};
  }
 }
 const binding={...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};return {s,p,binding,action:{actorId:'hero',effectId,rank,requestId:'trial-cast',revision:s.revision,authorized:true,inputs}};
}
if(require.main===module)for(const effectId of ids)for(let rank=1;rank<=4;rank++)test(effectId+' rank '+rank,()=>{
 const {s,p,binding,action}=fixture(effectId,rank),before=clone(s),x=spec.stagePersonalLifecycle(s,binding,action),saved=JSON.parse(JSON.stringify(x.state)),rows=rev.inventory({combat:saved},origin);
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,s.actors.hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,s.actors.hero.learnedFusions);A.equal(saved.actors.hero.actions,s.actors.hero.actions-1);A.equal(s.actors.hero.mana-saved.actors.hero.mana,x.receipt.manaSpent);A.equal(rev.inventory({suspendedCombat:saved},origin).length,rows.length);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);A.equal(JSON.stringify(x.events).includes(key),false);
 if(p.engine==='imperative_engine'){
  A.equal(rows.length,1);A.equal(rows[0].engineId,'imperative');const e=saved.imperatives.foe;A.equal(e.originKey,key);A.deepEqual(saved.actors.foe,s.actors.foe);
  const active=call(i.beginTurn,saved,q(saved,'begin',{targetId:'foe',effectId:e.id,hostCheck:{authorized:true,nextRegularTurn:true,actorId:'foe',turnId:'turn1'}}));A.equal(i.policy(active,'foe').restricted,true);
  const ended=call(i.finishTurn,active,q(active,'finish',{targetId:'foe',effectId:e.id,hostCheck:{authorized:true,turnId:'turn1',targetTurnEnded:true}}));A.equal(rev.inventory({combat:ended},origin).length,0);A.deepEqual(ended.imperativeImmunity,saved.imperativeImmunity);
  const refused=spec.stagePersonalLifecycle(s,binding,{...action,inputs:{...action.inputs,hostCheck:{...action.inputs.hostCheck,resisted:true}}});A.equal(rev.inventory({combat:refused.state},origin).length,0);
 }else if(p.engine==='infection_engine'){
  A.equal(rows.length,1);A.equal(saved.creatureStatuses.foe.seuchenfluch.originKey,key);
  let t=call(cast.advanceRound,saved,q(saved,'round',{}));t=call(infection.spread,t,q(t,'spread',{carrierId:'foe',hostCheck:{authorized:true,contacts:[{targetId:'ally',targetKind:'living',contactConfirmed:true,resisted:false,roll:1,initialDice:Array(infection.rules(rank).initial[0]).fill(4)}]}}));A.equal(t.creatureStatuses.ally.seuchenfluch.originKey,key);A.equal(rev.inventory({combat:t},origin).length,2);
  const ended=clone(t);status.remove(ended,'foe','seuchenfluch','revoked',()=>{});status.remove(ended,'ally','seuchenfluch','revoked',()=>{});A.equal(rev.inventory({combat:ended},origin).length,0);A.deepEqual(ended.actors,t.actors);A.deepEqual(ended.infectionSpreadRounds,t.infectionSpreadRounds);
  const refused=spec.stagePersonalLifecycle(s,binding,{...action,inputs:{...action.inputs,hostCheck:{authorized:true,touchConfirmed:true,resisted:true,targetKind:'living'}}});A.equal(rev.inventory({combat:refused.state},origin).length,0);
 }else if(p.operation==='raise'){
  A.equal(rows.length,1);A.equal(saved.corpses.body.status,'animated');const ended=clone(saved);life.end(ended,life.list(ended).find(e=>e.instanceId==='trial-cast'),'revoked',()=>{});A.equal(ended.corpses.body.status,'spent');A.equal(ended.corpses.body.looted,true);A.equal(rev.inventory({combat:ended},origin).length,0);
  const noParent=clone(s);noParent.actors.hero.learnedFusions=[];A.throws(()=>spec.stagePersonalLifecycle(noParent,binding,action),/RAISE_PARENT_MASTERY_REQUIRED/);
 }else if(p.engine==='corpse_registry'){
  A.equal(rows.length,1);A.equal(rows[0].bounded,false);const ended=clone(saved);A.equal(r.withdrawExperimental(ended,key,()=>{}),1);A.equal(ended.corpses.body.status,'available');A.equal(ended.corpses.body.looted,true);A.deepEqual(ended.consecrationActions,saved.consecrationActions);A.equal(rev.inventory({combat:ended},origin).length,0);
 }else{
  A.equal(saved.corpses.body.status,'spent');A.equal(saved.corpses.body.looted,true);A.ok(x.receipt.totalHpLoss>0);A.ok(rows.length>0);A.equal(saved.creatureStatuses.foe.poisoned.originKey,key);const ended=clone(saved);
  for(const [target,ss] of Object.entries(ended.creatureStatuses))for(const e of Object.values(ss))if(e.originKey===key)status.remove(ended,target,e.statusId,'revoked',()=>{});
  if(p.operation==='corrosive'){A.ok(saved.equipment.coat.corrosion.layers.some(l=>l.key===key));eq.withdrawCorrosion(ended.equipment.coat,'coat',key,()=>{});}
  A.equal(rev.inventory({combat:ended},origin).length,0);A.deepEqual(ended.actors,saved.actors);A.deepEqual(ended.corpses,saved.corpses);A.deepEqual(ended.statusApplications,saved.statusApplications);
 }
});

module.exports={fixture,ids,origin};
