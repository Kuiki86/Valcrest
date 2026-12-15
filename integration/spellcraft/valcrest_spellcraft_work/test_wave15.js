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
const reg=require('./registry.json'),fusion=require('./fusion_effects'),aura=require('./aura_engine');
const wave=reg.pairs.filter(p=>p.group==='wave15'),key=k=>wave.find(x=>x.origin===k).id;
const reload=s=>JSON.parse(JSON.stringify(s));
function ready(){
 const s=scene(),a=s.actors.hero;
 a.progress.coreMastery=Object.fromEntries(reg.cores.map(x=>[x.id,5]));
 for(const p of wave){a.learnedFusions.push(p.id);a.progress.fusionMastery[p.id]=4;}
 a.position.x=2;
 return s;
}
function make(s,k,rank=1){
 const spellId=key(k);
 return {id:'q'+s.revision,expectedRevision:s.revision,spellId,actorId:'hero',rank,hostCheck:{authorized:true,effectId:spellId}};
}
function item(s,k,rank=1){
 const q=make(s,k,rank);q.objectId='gate';
 Object.assign(q.hostCheck,{accessible:true,objectId:'gate',lineOfSight:true,partId:'pin',partConfirmed:true,allies:['foe'],alliesConfirmed:true,metal:true,professionBonus:0,
  rolls:Array(require('./structure_engine').rule('016',rank).dice).fill(3)});
 return q;
}
function gate(material='alloy'){
 const s=ready();s.structures={gate:{id:'gate',material,position:{x:2,y:4},points:20,maxPoints:50,
  protected:false,quest:false,artifact:false,missingMatter:false,blocking:false,resonant:false,
  weakPoint:'pin',parts:{pin:{points:3,difficulty:2,protected:false},frame:{points:17}}}};
 return s;
}
test('legacy pair ID retained, symmetric selection and independent research, training and reload',()=>{
 for(const [x,y] of [['ALT-029','ALT-051'],['ALT-036','ALT-066'],['ALT-043','ALT-047'],['ALT-071',null]]){
  const first=key(x),p=sc.inspect(first),second=y?key(y):'pair:004:ERK-01';
  let a=ready().actors.hero;a.id='hero';a.revision=0;a.learnedFusions=[];a.progress.fusionMastery={};
  if(!y){a.learnedFusions.push(second);a.progress.fusionMastery[second]=3;}
  function learn(k,rank){
   const q={effectId:k,rank,expectedRevision:a.revision,hostCheck:{authorized:true,completed:true,actorId:a.id,effectId:k,rank}};
   const v=fusion.learn(a,q);A.ok(v.ok,v.code);a=reload(v.actor);A.equal(fusion.learn(a,q).ok,false);
  }
  learn(first,1);if(y){A.equal(sc.choices(...p.cores,a).length,1);learn(second,1);}
  learn(first,2);const rows=sc.choices(...p.cores,a);
  A.equal(rows.length,2);A.deepEqual(rows,sc.choices(...p.cores.slice().reverse(),a));
  A.equal(rows.find(v=>v.id===second).rank,y?1:3);
  A.equal(sc.inspect(second).name,y?sc.inspect(key(y)).name:'Gezielter Bann');
 }
});
for(const k of ['ALT-029','ALT-061','ALT-062','KPJ-05','KPJ-06'])test(k+' aura uses authoritative position, aura selection, turn and expiry',()=>{
 let s=ready();s.actors.foe.hp=22;
 const v=good(c.cast,s,make(s,k,2)),name=v.receipt.effectId;s=v.state;
 const h={authorized:true,snapshotConfirmed:true,round:1,turnOwner:'foe',auraChecks:{[name]:{targetId:'foe',confirmed:true,eligible:true,relation:'ally',reachable:true}}};
 const q={id:'aura',expectedRevision:s.revision,sources:[],trigger:'target-turn',targetId:'foe',hostCheck:h};
 A.equal(aura.modifiers(s,q)[fusion.route(key(k))],2);
 if(k==='ALT-029'){A.equal(aura.socialBonus(s,q,'hero','persuasion'),2);A.equal(aura.socialBonus(s,q,'hero','attack'),0);}
 s=good(aura.resolve,s,q).state;A.equal(s.actors.foe.hp,k==='ALT-061'?24:22);
 for(let i=0;i<4;i++)s=next(s);A.deepEqual(s.fusionAuras,{});
});
test('spoken command consumes no target action and respects resistance',()=>{
 for(const resisted of [false,true]){
  const s=ready(),q={...make(s,'ALT-051'),targetId:'foe',command:'halt',choiceId:'option'};
  Object.assign(q.hostCheck,{targetPerceived:true,understands:true,hasWill:true,targetHostile:true,resisted,immune:false,hidden:false,
   spoken:true,audible:true,resistanceConfirmed:true,commandBonus:1,options:[{id:'option',command:'halt',safe:true,accessAuthorized:true,allowed:true,available:true}]});
  bad(c.cast,s,{...q,hostCheck:{...q.hostCheck,audible:false}});
  const t=good(c.cast,s,q).state;A.deepEqual(t.actors.foe,s.actors.foe);A.equal(!!t.imperatives?.foe,!resisted);
 }
});
test('analysis does not damage and precision preserves adjacent parts',()=>{
 const s=gate(),q=item(s,'ALT-066');const t=good(c.cast,s,q).state;
 A.deepEqual(t.structures,s.structures);A.equal(t.actors.foe.structureStudies.gate.damage,30);
 bad(c.cast,s,item(s,'ALT-036',1));
 const v=good(c.cast,s,item(s,'ALT-036',2)).state;A.equal(v.structures.gate.points,17);
 A.equal(v.structures.gate.parts.frame.points,17);A.equal(v.structures.gate.parts.pin.points,0);
});
for(const [k,material] of [['ALT-043','alloy'],['ALT-047','hextech']])test(k+' repair, matter receipt, no enchantment restoration',()=>{
 const s=gate(material),q=item(s,k);s.structures.gate.missingMatter=true;
 bad(c.cast,s,q);Object.assign(q.hostCheck,{replacementConsumed:true,materialReceipt:'paid'});
 const v=good(c.cast,s,q);A.equal(v.state.structures.gate.points,26);A.equal(v.state.structures.gate.enchanted,undefined);
 const other=gate(material==='alloy'?'hextech':'alloy');bad(c.cast,other,q);
});
test('private curse inspection requires analysis V, no reroll, no activation, no knowledge leak',()=>{
 const s=ready(),q=item(s,'ALT-071');Object.assign(q.hostCheck,{safeInspection:true,revision:'rev'});
 s.curses={gate:{active:true,hidden:true,revision:'rev',trigger:'secret',effect:'weakness',countermeasure:'break'}};
 s.actors.hero.progress.coreMastery['ERK-01']=4;bad(c.cast,s,q);
 s.actors.hero.progress.coreMastery['ERK-01']=5;
 const t=good(c.cast,s,q).state;A.deepEqual(t.curses,s.curses);
 A.equal(fusion.readCurse(t,'hero','gate').trigger,'secret');A.equal(fusion.readCurse(t,'foe','gate'),null);
 A.doesNotMatch(JSON.stringify(final(t)),/secret|ALT-071/);
 t.curses.gate.revision='other';A.equal(fusion.readCurse(t,'hero','gate'),null);
});
function final(s){return j.visibleEntries(s,()=>true);}
for(const p of wave.filter(x=>x.route==='weapon'))test(p.name+' shared construct and damage, element and visual',()=>{
 const s=ready(),q={...make(s,p.origin,4),units:[{position:{x:4,y:4},form:'sword'}]};
 q.hostCheck.placementAllowed=true;
 const t=good(c.cast,s,q).state;
 const attack={id:'hit',expectedRevision:t.revision,actorId:'hero',effectId:'construct-q1',unitId:'construct-q1.1',targetId:'foe',
  path:[{x:4,y:4},{x:4,y:3}],hostCheck:{authorized:true,profileConfirmed:true,weaponRange:1,targetPerceived:true,hitPassed:true,dice:[3,3,3,3]}};
 const v=good(require('./controlled_constructs').strike,t,attack);
 A.equal(v.state.chronicle.entries.find(x=>x.type==='damage.applied').element,p.element);
 const fx=c.projectVisual(v.events,{canSeeEvent:()=>true,isVisible:()=>true});A.ok(fx.some(x=>x.effectId.includes('sword')));
});
function seal(s){
 const q=make(s,'BAN-01');q.corpseId='corpse1';Object.assign(q.hostCheck,{bodyPresent:true,placementAllowed:true,visible:true,lineOfSight:true});
 return good(c.cast,s,q).state;
}
test('claim blocks foreign reanimation and consumption after reload, resisted break and release',()=>{
 const s=reload(seal(ready()));s.actors.foe=structuredClone(s.actors.hero);s.actors.foe.position={x:4,y:3};
 A.ok(!r.necromancyAllowed(s,'corpse1','foe'));bad(c.cast,s,{...request(s),actorId:'foe'});
 bad(c.cast,s,{...castReq(s),actorId:'foe'});
 A.ok(run(s).state.corpses.corpse1.status==='spent');
 const q={id:'undo',expectedRevision:s.revision,actorId:'foe',effectId:'q1',corpseId:'corpse1',
 hostCheck:{authorized:true,bodyPresent:true,breakConfirmed:true,costPaid:true,succeeded:false}};
 const t=good(r.unbind,s,q).state;A.ok(t.corpses.corpse1.claim);
 for(const actorId of ['foe','hero']){
  const v=good(r.unbind,t,{...q,id:'second',expectedRevision:t.revision,actorId,hostCheck:{...q.hostCheck,succeeded:true}});
  A.ok(r.necromancyAllowed(v.state,'corpse1','foe'));
 }
});
const roll=n=>({confirmed:true,baseBP:4000,roll:n,immune:false});
function burst(s,k,rank=1){
 const q={...request(s,rank),spellId:key(k)};q.hostCheck.noEnvironment=true;
 for(const v of Object.values(q.hostCheck.targets))Object.assign(v,{poisoned:roll(4000),diseased:roll(4001),burning:roll(100),
 force:{authorized:true,singleCell:true,protected:false,immune:false,resisted:false}});
 return q;
}
test('exact halving including odd basis points',()=>{
 for(const baseBP of [0,1,3333,4000,9999,10000]){
  let count=0;for(let i=1;i<=20000;i++)if(b.exposure({...roll(i),baseBP},2)==='apply')count++;
  A.equal(count,baseBP);
 }
});
for(const k of ['BURST-F','BURST-N'])test(k+' protected body, confirmed losses, full duration, replay and owner restriction',()=>{
 const s=seal(ready()),q=burst(s,k);s.actors.foe.progress=structuredClone(s.actors.hero.progress);s.actors.foe.learnedFusions=s.actors.hero.learnedFusions;
 bad(c.cast,s,{...q,actorId:'foe'});
 const holy=reload(s);holy.corpses.corpse1.consecration={id:'holy',ownerId:'hero',rank:4};bad(c.cast,holy,q,'CORPSE_CONSECRATED');
 if(k==='BURST-N'){
  s.equipment={coat:{ownerId:'foe',baseAC:5,durability:100,maximum:100,visible:true,material:'normal',equipped:true}};
  q.hostCheck.targets.foe.itemId='coat';
 }
 const v=run(s,q),t=v.state;A.equal(t.corpses.corpse1.status,'spent');A.ok(!t.corpses.corpse1.claim);
 A.equal(t.actors.foe.hp,29);A.equal(t.creatureStatuses.foe.poisoned.remaining,2);A.ok(!t.creatureStatuses.foe.diseased);
 A.ok(run(reload(t),q).replayed);bad(c.cast,t,{...q,id:'again',expectedRevision:t.revision});
 A.deepEqual(final(t).filter(x=>x.type==='damage.applied').map(v=>v.hpLoss),[9,2,9,2]);
 if(k==='BURST-N')A.equal(next(t).equipment.coat.durability,98);
 else {A.equal(t.actors.foe.position.x,5);A.equal(tick(t).actors.foe.hp,27);}
});
test('methane uses confirmed environment mutation and rolls back invalid later response',()=>{
 const s=ready(),q=burst(s,'BURST-F'),p={x:3,y:4,z:0};
 s.environmentArena={tiles:[p],objects:[{...p,objectId:'crate',instanceId:'box',hp:5,state:'intact'}],zones:[]};
 const host={isPublic:()=>true,elements:{apply(a,r){A.equal(r.element,'fire');a.objects[0].state='burning';return {state:a,events:[]};}}};
 const v=c.cast(s,q,host);A.ok(v.ok,v.code);A.equal(v.state.environmentArena.objects[0].state,'burning');
 q.hostCheck.targets.foe.poisoned.roll=0;const bad=c.cast(s,q,host);A.ok(!bad.ok);A.equal(bad.state,s);A.equal(s.environmentArena.objects[0].state,'intact');
});
for(const [k,material,flag] of [['ALT-041','alloy','seamConfirmed'],['ALT-042','stone-ceramic','crystalConfirmed'],
 ['ALT-044','organic-glass','deadOrganicConfirmed'],['ALT-045','steel-forcefield','mechanismConfirmed'],
 ['ALT-046','stone-ceramic','runeCarrierConfirmed']])test(k+' restricted material repair',()=>{
 const s=gate(material),q=item(s,k);bad(c.cast,s,q,'WRONG_REPAIR_MATERIAL');
 q.hostCheck[flag]=true;const v=good(c.cast,s,q);A.equal(v.state.structures.gate.points,26);
 A.deepEqual(s.structures.gate.parts,v.state.structures.gate.parts);
});
test('galvanic armor repairs same item once and keeps corrosion and enchantment state',()=>{
 const s=ready(),q=item(s,'ALT-043');s.equipment={gate:{ownerId:'hero',equipped:true,maximum:30,durability:27,baseAC:4,visible:true,material:'normal',
  corrosion:{remaining:2,source:'spell',level:2}}};
 Object.assign(q.hostCheck,{ownerAuthorized:true,inReach:true,materialConfirmed:true,missingMatter:false});
 const v=good(c.cast,s,q);A.equal(v.receipt.repaired,3);A.equal(v.state.equipment.gate.durability,30);
 A.equal(v.state.equipment.gate.corrosion.level,2);A.ok(c.cast(v.state,q).replayed);
});
test('all released IDs require their own mastery and research, no old pair fallback',()=>{
 for(const p of wave){
  const s=ready(),a=s.actors.hero;
  A.equal(sc.inspect(p.origin).id,p.id);
  a.learnedFusions=a.learnedFusions.filter(v=>v!==p.id);
  A.ok(!sc.choices(...p.cores,a).some(r=>r.id===p.id));
  const q={...make(s,p.origin),objectId:'missing'};
  A.ok(!c.cast(s,q).ok);
 }
 const s=gate();s.actors.hero.learnedFusions=s.actors.hero.learnedFusions.filter(k=>k!==key('ALT-047'));
 s.structures.gate.material='hextech';bad(c.cast,s,item(s,'ALT-047'),'NOT_LEARNED_OR_MASTERED');
});
