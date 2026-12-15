'use strict';
const A=require('node:assert/strict'),f=require('./fusion_engine'),sc=require('./spellcraft');
const old=f.list().filter(x=>x.elements);
const save={hero:{cores:[...old.map(x=>x.id),'funke','unknown'],coreXp:{funke:9,gewitter:150}},spells:[{core:'funke',uses:1,runes:['x']}]};
const imported=f.migrate(save);
A.deepEqual(f.migrate(imported),imported);
A.deepEqual(imported.hero,save.hero);A.deepEqual(imported.spells,save.spells);A.ok(!save.spellcraft);
A.equal(imported.spellcraft.progress.coreMastery.funke,2);
A.equal(imported.spellcraft.progress.fusionMastery.gewitter,4);
A.throws(()=>f.migrate({...save,spellcraft:{version:3}}));
A.equal(old.length,10);
function state(){
 const a={...structuredClone(imported.spellcraft),hp:100,maxHp:100,mana:100,actions:3,position:{x:1,y:1},harmony:50};
 return require('./combat_chronicle').start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},
 actors:{hero:a,foe:{...structuredClone(a),position:{x:2,y:1}}},effects:{},receipts:{},outbox:[]},'fusion');
}
function check(p,s,q){
 const prev=structuredClone(s),v=f.cast(s,q);A.ok(v.ok,p.id+' '+v.code);
 A.deepEqual(s,prev);
 if(p.elements)A.ok(v.events.some(e=>e.type==='damage.applied'));
 if(p.effect==='corrosion')A.ok(v.events.some(e=>e.type==='corrosion.applied'));
 if(p.family==='insight')A.ok(!JSON.stringify(v.events).includes('secret'));
 A.equal(v.state.actors.hero.mana,s.actors.hero.mana-f.quote(p.id,50,q.rank));A.equal(v.state.actors.hero.actions,s.actors.hero.actions-1);
 const again=f.cast(JSON.parse(JSON.stringify(v.state)),q);A.ok(again.replayed,p.id+' '+again.code);
 const bad=f.cast(s,{...q,hostCheck:{...q.hostCheck,authorized:false}});A.ok(!bad.ok,p.id);A.equal(bad.state,s);
 A.ok(!f.cast(s,{...q,expectedRevision:9}).ok);
 return v.state;
}
for(const p of old){
 const s=state(),q={id:'cast1',expectedRevision:0,actorId:'hero',targetId:'foe',spellId:p.id,rank:1,
 hostCheck:{authorized:true,inRange:true,lineOfSight:true,targetId:'foe',rolls:Array(p.dice).fill(2),applied:true,duration:2}};
 const x=check(p,s,q);
 A.equal(x.actors.foe.hp,100-p.dice*2);
 if(p.condition)A.ok(x.creatureStatuses.foe[p.condition]);
 console.log('PASS',p.id);
}
const profiles=[...f.list().filter(p=>p.group==='wave6'),...f.forms()],rules=require('./fusion_rules');
A.equal(profiles.length,54);A.equal(new Set(profiles.map(x=>x.origin)).size,54);
const basics=require('./registry.json').cores;
function scenario(p,rank){
 const s=state(),k=p.effect;
 let a=s.actors.hero;
 a.id='hero';a.progress.coreMastery=Object.fromEntries(basics.map(x=>[x.id,5]));a.progress.characterLevel=20;
 if(!p.form){
  for(let i=1;i<=rank;i++){
   const v=f.learn(a,{effectId:p.id,rank:i,expectedRevision:a.revision,hostCheck:{authorized:true,completed:true,actorId:'hero',effectId:p.id,rank:i}});
   A.ok(v.ok,p.id+' '+v.code);s.actors.hero=a=v.actor;
  }
  A.ok(f.choices(...p.cores.slice().reverse(),a).some(x=>x.id===p.id&&x.rank===rank));
 }
 const h={authorized:true,effectId:p.id},q={id:'go',expectedRevision:0,actorId:'hero',spellId:p.id,rank,hostCheck:h};
 s.corpseSiteId='hall';
 if(p.family==='seal'||k==='anchor'){
  Object.assign(h,{objectPresent:true,canInscribe:true,touchConfirmed:true,gameMinute:1,lockMinutes:3});
  if(k==='anchor'){
   const v=f.cast(s,{...q,id:'bind',spellId:'009',position:{x:1,y:2},objectId:'box'});
   A.ok(v.ok,v.code);Object.assign(s,v.state);q.expectedRevision=s.revision;h.objectId='box';h.anchorConfirmed=true;
  }else Object.assign(q,{objectId:'box',position:{x:1,y:2}});
 }
 if(p.family==='blade'||k==='grip'){
  h.placementAllowed=true;h.distanceMeters=[5];
  if(k==='grip'){
   const v=f.cast(s,{...q,id:'hand',spellId:'006',units:[{position:{x:1,y:2}}]});
   A.ok(v.ok,v.code);Object.assign(s,v.state);q.expectedRevision=s.revision;
  }else q.units=[{position:{x:1,y:2},form:'sword'}];
 }
 if(p.family==='boost')Object.assign(q,{attribute:k==='grip'?'STR':k,targetId:'hero'});
 if(p.family==='command'){
  Object.assign(q,{command:'halt',choiceId:'option',targetId:'foe'});
  Object.assign(h,{[k+'Confirmed']:true,pathClear:true,registered:true,eventId:'alarm1',nextRegularTurn:true,resistanceConfirmed:true,
   targetPerceived:true,understands:true,hasWill:true,targetHostile:true,resisted:false,immune:false,hidden:false,
   options:[{id:'option',command:'halt',safe:true,accessAuthorized:true,allowed:true,available:true}]});
 }
 if(p.family==='vitality')q.targetIds=h.eligibleTargetIds=['hero','foe'];
 if(p.family==='insight'){
  h.readerId='hero';h.knownId='foe';h.signatureConfirmed=true;
  const sample={readerId:'hero',subject:'foe',released:true,channel:k,distance:1,lineOfSight:true,finding:'public'};
  h.samples=[{...sample,finding:'secret',released:false},{...sample,finding:'other',readerId:'foe'},sample];
 }
 if(p.family==='structure'){
  Object.assign(h,{lineOfSight:true,visible:true,materialResponse:k,sealConfirmed:true});
  if(k==='corrosion'){
   s.equipment={armor:{ownerId:'foe',maximum:100,durability:100,baseAC:5,equipped:true,visible:true,material:'normal'}};
   q.targetId='foe';q.objectId=h.objectId='armor';h.exposureConfirmed=true;
  }else if(k==='shield'){
   a.elementShield=require('./shield_engine').make('pair:arkanschild:funke',2,'sh');a.elementShield.points=1;h.shieldId='sh';
  }else{
   const repair=['repair','preserve'].includes(k);
   h.rolls=Array(require('./structure_engine').rule(repair?'016':'015',rank).dice).fill(2);
   s.structures={};h.allocations=[];
   for(const [i,id] of (p.form?['box','gate']:['box']).entries()){
    s.structures[id]={id,position:{x:i?0:1,y:i?1:2},maxPoints:30,points:20,material:'organic-glass',blocking:false,protected:false,quest:false,artifact:false,resonant:false,missingMatter:false,sealStructure:true};
    h.allocations.push({id,amount:2,resolved:2});
   }
  }
 }
 return {s,q};
}
for(const p of profiles){
 for(let rank=1;rank<=4;rank++){
  const {s,q}=scenario(p,rank),x=check(p,s,q),k=p.effect;
  if(p.family==='insight')A.deepEqual(x.privateInsights.hero.facts,[{subject:'foe',finding:'public'}]);
  if(p.family==='blade')A.ok(Object.keys(rules.blade(x,'construct-go',{authorized:true})).length);
  if(p.family==='astral')A.ok(Object.keys(rules.projection(x,'astral-go',{authorized:true,actorId:'hero'})).length);
  if(p.family==='seal')A.equal(rules.observeSeal(x,'box',{authorized:true,objectPresent:true}).visible,k!=='veil');
  if(p.family==='command'){A.ok(x.imperatives.foe);A.ok(!f.cast(s,{...q,hostCheck:{...q.hostCheck,[k+'Confirmed']:false}}).ok);}
  if(p.family==='boost')A.equal(x.strengthening.hero.effect,k);
  if(p.family==='vitality')A.equal(x.vitality.hero.effect,k);
  if(k==='corrosion')A.equal(x.equipment.armor.corrosion.remaining,3);
  if(k==='shield')A.equal(x.actors.hero.elementShield.points,1+2*rank);
  if(x.structures){
   const repair=['repair','preserve'].includes(k);
   A.equal(x.structures.box.points,repair?22:k==='delayed'?20:18);
   const bad=structuredClone(s);bad.structures.box.quest=true;A.ok(!f.cast(bad,q).ok);
   if(p.form){const over=structuredClone(q);over.hostCheck.allocations[1].amount=1000;A.ok(!f.cast(s,over).ok);}
  }
  const after=require('./cast_engine').advanceRound(x,{expectedRevision:x.revision,id:'round'});
  A.ok(after.ok,p.id+' '+after.code);
  if(k==='delayed')A.equal(after.state.structures.box.points,18);
 }
 console.log('PASS',p.origin,p.name);
}
const lab={hero:{level:4,cu:1500,cores:['funke','sturmruf'],mats:{splitter:1,ess_feuer:2,ess_wind:2},coreXp:{funke:10,sturmruf:10}},spells:[]};
const input={authorized:true,academy:true,workshop:true,revision:0,roll:4999,effectId:'feuersturm'};
const done=f.research(lab,'feuersturm',input);
A.ok(done.success,done.code);A.equal(done.save.hero.cu,0);A.equal(lab.hero.cu,1500);
A.equal(done.save.spellcraft.progress.fusionMastery.feuersturm,1);
A.ok(!f.research(done.save,'feuersturm',input).ok);
const failed=f.research(lab,'feuersturm',{...input,roll:5000});
A.equal(failed.success,false);A.equal(failed.save.hero.mats.splitter,0);
A.ok(!failed.save.hero.cores.includes('feuersturm'));
for(const p of profiles)A.equal(require('./spell_visual_bridge').profile(p.id).effectId,'spellfx:'+p.id);
for(const p of f.list().filter(p=>p.cores)){
 A.ok(f.recipes(...p.cores).some(v=>v.id===p.id));
 A.deepEqual(f.recipes(...p.cores),f.recipes(...p.cores.slice().reverse()));
}
console.log('PASS academy, visual profiles and lookup parity');
for(const p of f.forms()){
 const {s,q}=scenario(p,5);
 A.ok(f.eligibility(p.id,5,s.actors.hero.progress).eligible);
 A.ok(sc.checkModifiers(p.id,{form:'flaeche',runeSlots:0}).valid);
 check(p,s,q);
}
function applied(effect){
 const p=profiles.find(x=>x.effect===effect),{s,q}=scenario(p,2);
 return f.cast(s,q).state;
}
const share=applied('sharing'),parts=[{targetId:'foe',amount:3},{targetId:'hero',amount:4}];
const event={authorized:true,amount:7,shares:parts,redirected:false};
A.deepEqual(rules.modifiers(share,'hero',event).shares,parts);
A.throws(()=>rules.modifiers(share,'hero',{...event,redirected:true}));
A.throws(()=>rules.modifiers(share,'hero',{...event,amount:8}));
const bastion=applied('bastion');
A.equal(rules.absorb(bastion,'hero',100),27);A.equal(rules.absorb(bastion,'hero',100),0);
A.equal(rules.modifiers(applied('GES'),'hero',{authorized:true}).movement,2);
A.equal(rules.modifiers(applied('light'),'hero',{authorized:true,undeadContact:true}).lightDamage,2);
A.equal(rules.modifiers(applied('steadfast'),'hero',{authorized:true}).pushResistance,2);
A.ok(!JSON.stringify(applied('vitals').receipts).includes('secret'));
const protectedSeal=applied('banWard');
A.ok(!require('./rune_permission').remove(protectedSeal,{id:'dispel',actorId:'foe',expectedRevision:protectedSeal.revision,
 effectId:'rune-go',reason:'dispelled',hostCheck:{authorized:true,dispelSucceeded:true}}).ok);
console.log('PASS forms V, sharing, shields, permissions, observation and modifiers');
