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
const b=require('./corpse_burst'),status=require('./creature_ability');
function scene(){
 const s=registered();s.actors.hero.progress.coreMastery[b.SPELL]=5;
 s.actors.foe.position={x:4,y:3};return s;
}
const check=()=>({authorized:true,kind:'living',exposed:true,visible:true,poisoned:'apply',diseased:'apply'});
function request(s,rank=1){
 const targets=Object.fromEntries(b.targets(s,s.corpses.corpse1.position,b.rules(rank).radius,'hero').map(k=>[k,check()]));
 return {id:'burst',expectedRevision:s.revision,spellId:b.SPELL,actorId:'hero',rank,corpseId:'corpse1',
 hostCheck:{authorized:true,eligible:true,bodyPresent:true,visible:true,lineOfSight:true,lootResolved:true,dice:Array(Math.ceil(rank/2)).fill(8),targets}};
}
const run=(s,q=request(s))=>good(c.cast,s,q);
const tick=(s,targetId='foe')=>good(status.targetTurn,s,{targetId,expectedRevision:s.revision,id:'tick'+s.revision,hostCheck:{authorized:true}}).state;
const next=s=>good(c.advanceRound,s,{expectedRevision:s.revision,id:'round'+s.revision}).state;
function finale(s){
 const v=good(j.close,s,{combatId:'battle',expectedRevision:s.revision,outcome:'victory'});
 return require('./narrator_adapter').finale({promptPacket:()=>({})},{},v.state,{canSeeEvent:()=>true}).spellChronicle.chronicle;
}
test('base roll 1d8+1, 3 mana, one action, no concentration, no loot creation',()=>{
 for(let roll=1;roll<=8;roll++){
  const s=scene(),q=request(s);q.hostCheck.dice=[roll];const v=run(s,q),t=v.state;
  A.equal(t.actors.foe.hp,39-roll);A.equal(t.actors.hero.mana,97);A.equal(t.actors.hero.actions,7);
  A.equal(e.concentration(t,'hero').length,0);A.equal(v.receipt.totalHpLoss,roll+1);
  A.equal(t.corpses.corpse1.endReason,b.SPELL);A.ok(t.corpses.corpse1.looted);
  A.ok(v.events.some(x=>x.type==='visual'&&x.phase==='impact'));
 }
});
test('five provisional ranks, same area roll, deterministic self last',()=>{
 for(let rank=1;rank<=5;rank++){
  const s=scene(),q=request(s,rank),t=run(s,q).state;
  const amount=[9,10,19,20,29][rank-1];A.equal(t.actors.foe.hp,40-amount);
  A.equal(t.actors.hero.hp,rank<3?40:40-amount);
  A.deepEqual(t.chronicle.entries.filter(x=>x.type==='damage.applied').map(x=>x.recipientId),rank<3?['foe']:['foe','hero']);
 }
});
test('replay after reload, conflicting replay, second cast and V-027 denied',()=>{
 const s=scene(),q=request(s),t=JSON.parse(JSON.stringify(run(s).state));
 A.equal(run(t,q).replayed,true);bad(c.cast,t,{...request(t),rank:2});
 bad(c.cast,t,{...request(t),id:'again'},'CORPSE_UNAVAILABLE');bad(c.cast,t,castReq(t),'CORPSE_UNAVAILABLE');
});
test('active animation excludes burst',()=>{
 const s=raised(registered());s.actors.hero.progress.coreMastery[b.SPELL]=5;
 bad(c.cast,s,request(s),'CORPSE_UNAVAILABLE');
});
test('central Totenweihe and dispel control both casts',()=>{
 const s=scene(),a=s.actors.hero,k='pair:009:heiligeslicht';a.position.x=2;
 a.learnedFusions.push(k);a.progress.fusionMastery[k]=1;Object.assign(a.progress.coreMastery,{'009':5,heiligeslicht:5});
 const t=good(c.cast,s,{id:'seal',expectedRevision:s.revision,spellId:k,actorId:'hero',corpseId:'corpse1',rank:1,
 hostCheck:{authorized:true,bodyPresent:true,placementAllowed:true,visible:true,lineOfSight:true}}).state;
 bad(c.cast,t,request(t),'CORPSE_CONSECRATED');bad(c.cast,t,castReq(t),'CORPSE_CONSECRATED');
 const w=good(r.dispelConsecration,t,{id:'clear',expectedRevision:t.revision,corpseId:'corpse1',effectId:'seal',hostCheck:{authorized:true,dispelSucceeded:true}}).state;
 A.ok(run(w).ok);
});
test('body classification, site, null zone, protected area and range',()=>{
 for(const patch of [{boss:true},{elite:true},{quest:true},{protected:true},{approved:false},{bodyClass:'other'},{siteId:'elsewhere'}]){
  const s=scene();Object.assign(s.corpses.corpse1,patch);bad(c.cast,s,request(s),'CORPSE_UNAVAILABLE');
 }
 for(const key of ['blocked','protected','nullzone']){const s=scene();s.arena[key].push({x:3,y:3});bad(c.cast,s,request(s));}
 const s=scene();s.actors.hero.position.x=7;s.corpses.corpse1.position.x=2;bad(c.cast,s,request(s),'BURST_RANGE');
});
test('host evidence, mastery, resources and invalid rolls fail without mutation',()=>{
 for(const k of ['authorized','visible','lineOfSight','bodyPresent','eligible','lootResolved']){
  const s=scene(),q=request(s);q.hostCheck[k]=false;bad(c.cast,s,q);
 }
 for(const dice of [[0],[9],[1,1],[],[2.5]]){const s=scene(),q=request(s);q.hostCheck.dice=dice;bad(c.cast,s,q);}
 for(const edit of [a=>a.mana=2,a=>a.actions=0,a=>a.progress.coreMastery.todesgriff=2]){
  const s=scene();edit(s.actors.hero);bad(c.cast,s,request(s));
 }
});
test('complete target set including allies and diagonal cells',()=>{
 const s=scene();s.actors.ally=actor(2,2);const q=request(s);delete q.hostCheck.targets.ally;
 bad(c.cast,s,q,'BURST_TARGET_MISMATCH');A.equal(run(s).state.actors.ally.hp,31);
});
test('protected, suppressed and covered targets',()=>{
 for(const key of ['protected','nullzone']){const s=scene();s.arena[key].push(s.actors.foe.position);A.equal(run(s).receipt.totalHpLoss,0);}
 const s=scene(),q=request(s);q.hostCheck.targets.foe.exposed=false;A.equal(run(s,q).receipt.totalHpLoss,0);
});
test('last invalid status undoes all previous targets, costs and corpse consumption',()=>{
 const s=scene();s.actors.ally=actor(2,2);const q=request(s);delete q.hostCheck.targets.foe.diseased;
 bad(c.cast,s,q,'STATUS_DECISION_REQUIRED');A.ok(r.necromancyAllowed(s,'corpse1'));
});
test('real loss, resistance and overkill reach narrator in order',()=>{
 const s=scene();s.actors.ally=actor(2,2);s.actors.foe.hp=2;s.actors.ally.resistances={schatten:50};
 const v=run(s),rows=finale(v.state),hits=rows.filter(x=>x.type==='damage.applied');
 A.deepEqual(hits.map(x=>x.hpLoss),[5,2]);A.equal(hits[1].overkill,7);A.equal(v.receipt.totalHpLoss,7);
 A.ok(rows.find(x=>x.type==='corpse.consumed').seq<hits[0].seq);
 A.ok(hits[0].seq<rows.find(x=>x.type==='status.applied').seq);
 A.doesNotMatch(JSON.stringify(rows),/corpse1|world-deer|death1/);A.ok(!v.state.creatureStatuses.foe);
});
test('full resistance, no status without loss',()=>{
 const s=scene();s.actors.foe.resistances={schatten:100};const v=run(s);
 A.equal(v.receipt.totalHpLoss,0);A.ok(!v.state.creatureStatuses?.foe);
});
test('separate poison and disease gates including infection immunity',()=>{
 for(const [kind,poison,disease,want] of [['living','apply','resist',['poisoned']],['living','immune','apply',['diseased']],
 ['construct','immune','apply',[]],['undead','apply','apply',['poisoned']],['hextech','immune','apply',[]]]){
  const s=scene(),q=request(s);Object.assign(q.hostCheck.targets.foe,{kind,poisoned:poison,diseased:disease});
  A.deepEqual(Object.keys(run(s,q).state.creatureStatuses?.foe??{}),want);
 }
});
test('scheduled poison and disease expiration, no repeated tick',()=>{
 const t=tick(run(scene()).state);A.equal(t.actors.foe.hp,30);
 bad(status.targetTurn,t,{targetId:'foe',expectedRevision:t.revision,id:'duplicate',hostCheck:{authorized:true}},'CREATURE_STATUS_TURN_USED');
 const w=tick(next(t));A.equal(w.actors.foe.hp,29);A.ok(!w.creatureStatuses.foe);
});
test('hidden targets stay private through periodic damage and expiry',()=>{
 const s=scene(),q=request(s);q.hostCheck.targets.foe.visible=false;
 const v=run(s,q),w=tick(next(tick(v.state)));A.equal(w.actors.foe.hp,29);
 A.doesNotMatch(JSON.stringify(finale(w)),/foe|poisoned|diseased/);
});
test('caster self damage only through authorized burst and scheduled ticks',()=>{
 const s=scene();s.actors.hero.position.x=2;
 const v=tick(run(s).state,'hero');A.equal(v.actors.hero.hp,30);
 bad(d.hit,s,{id:'bypass',expectedRevision:s.revision,spellId:b.SPELL,sourceId:'hero',targetId:'hero',damage:7,
 element:'schatten',delivery:'area',magical:true,canContinue:false,counterSucceeded:false},'INVALID_ATTACK');
});
test('two unique unregistered fusion candidates, formula parity and no casts',()=>{
 const research=require('./burst_research'),s=scene();
 const motifs=new Set();
 for(const k of ['feuerball','giftklinge']){
  for(let rank=1;rank<=4;rank++)for(let h=0;h<=100;h++)for(const master of [false,true]){
   const p=research.preview(k,h,rank,{master});A.equal(p.active,false);
   A.equal(p.mana,sc.fusionMana(3,k==='feuerball'?4:1,h,rank,{master}));
   A.equal(p.key,sc.pairKey(k,b.SPELL));motifs.add(p.motif);
  }
  bad(c.cast,s,{...request(s),spellId:sc.pairKey(k,b.SPELL)});
 }
 A.equal(motifs.size,2);A.throws(()=>research.preview('unknown',50,1));
});
test('read-only corrosion projections use original maximum and restore temporary AC',()=>{
 const preview=require('./burst_research').corrosionPreview;
 const base=Object.freeze({itemId:'armor',baseAC:15,durability:60,maximum:100,level:3,remaining:3,materialAllowed:true,immune:false});
 for(let level=1;level<=5;level++){
  const p=preview({...base,level});A.equal(p.loss,2*level);A.equal(p.projectedAC,15-level);
 }
 const first=preview(base),second=preview({...base,durability:first.after,remaining:first.remaining});
 A.equal(second.projectedAC,12);A.equal(second.after,48);
 for(const patch of [{remaining:0},{immune:true},{materialAllowed:false}]){
  const row=preview({...base,...patch});A.equal(row.loss,0);A.equal(row.projectedAC,15);
 }
 A.equal(preview({...base,durability:1}).after,0);A.ok(preview({...base,durability:1}).needsHostRecalculation);
 A.throws(()=>preview({...base,level:6}));A.equal(base.durability,60);
});
test('status source cannot apply the same poison twice',()=>{
 const s=run(scene()).state;
 bad(require('./status_source_engine').apply,s,{id:'retry',expectedRevision:s.revision,targetId:'foe',statusId:'poisoned',
  source:{sourceKind:'spell',originId:'burst',castId:'burst',ownerId:'hero',sourceId:'hero',spellId:b.SPELL},
  profile:{duration:3,blocksMovement:false},hostCheck:{authorized:true,originConfirmed:true,visible:true,applied:true}},'STATUS_APPLICATION_USED');
});
test('no neighbouring corpse consumption, no new loot claim',()=>{
 let s=scene();s=good(r.register,s,regReq(s,{id:'reg2',corpseId:'other',actorId:'former',entityId:'otherbody',deathId:'death2',position:{x:4,y:4}})).state;
 const t=run(s).state;A.deepEqual(t.corpses.other,s.corpses.other);
 bad(r.markLooted,t,{id:'loot',expectedRevision:t.revision,corpseId:'corpse1',hostCheck:{authorized:true,existingLootTaken:true}},'CORPSE_LOOT_UNAVAILABLE');
});
test('concurrent consecration and explosion commit only first revision after reload',()=>{
 const s=scene(),a=s.actors.hero,k='pair:009:heiligeslicht';a.position.x=2;
 a.learnedFusions.push(k);a.progress.fusionMastery[k]=1;Object.assign(a.progress.coreMastery,{'009':5,heiligeslicht:5});
 const seal={id:'seal',expectedRevision:s.revision,spellId:k,actorId:'hero',corpseId:'corpse1',rank:1,
  hostCheck:{authorized:true,bodyPresent:true,placementAllowed:true,visible:true,lineOfSight:true}};
 const burst=request(s);
 for(const [first,last] of [[seal,burst],[burst,seal]]){
  const t=JSON.parse(JSON.stringify(good(c.cast,s,first).state));
  bad(c.cast,t,last);bad(c.cast,t,{...last,expectedRevision:t.revision});
  A.equal(t.chronicle.entries.filter(e=>e.type==='corpse.consumed').length,first===burst?1:0);
 }
});
test('cleansed explosion poison cannot tick after reload, disease remains',()=>{
 const s=run(scene()).state;
 const q={id:'antidote',expectedRevision:s.revision,targetId:'foe',status:'poisoned',castId:'burst',
 hostCheck:{authorized:true,paid:true,success:true,targetId:'foe',method:'antidote'}};
 const t=good(require('./treatment_engine').cleanse,s,q).state;
 const w=tick(JSON.parse(JSON.stringify(t)));
 A.equal(w.actors.foe.hp,s.actors.foe.hp);A.ok(w.creatureStatuses.foe.diseased);A.ok(!w.creatureStatuses.foe.poisoned);
});
console.log(n+' corpse burst groups passed');
