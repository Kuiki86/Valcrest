'use strict';
// Trusted host snapshot, not a client request. Normalized original creature stats.
const {ok,int,id}=require('./modular_transaction');
const pct=rank=>{ok(int(rank,1,5),'INVALID_SUMMON_RANK');return 50+10*rank;};
const scale=(value,rank)=>Math.round(value*pct(rank)/100);
function validateOriginal(o){ok(o&&id(o.creatureId)&&id(o.revision)&&int(o.hp,1,1000000)&&int(o.movement,0,1000)&&int(o.ac,0,1000)&&int(o.attack,0,1000)&&int(o.shield,0,1000000)&&Array.isArray(o.dice)&&o.dice.length===2&&int(o.dice[0],1,100)&&int(o.dice[1],1,1000)&&int(o.damageBonus,0,1000)&&Array.isArray(o.statusIds)&&Array.isArray(o.abilityIds)&&[o.statusIds,o.abilityIds].every(a=>a.every(id)&&new Set(a).size===a.length),'INVALID_ORIGINAL_CREATURE');}
const elements=new Set(['phys','feuer','frost','blitz','erde','wind','natur','licht','schatten','blut','leere','arkan']);
function validateResistances(o){ok(o.resistances==null||(typeof o.resistances==='object'&&!Array.isArray(o.resistances)&&Object.entries(o.resistances).every(([k,v])=>elements.has(k)&&int(v,0,100))),'INVALID_ORIGINAL_RESISTANCE');}
function derive(o,rank){validateOriginal(o);validateResistances(o);require('./companion_essence').validateTraits(o);require('./creature_ability').validateProfiles(o);return {hp:Math.max(1,scale(o.hp,rank)),movement:scale(o.movement,rank),ac:scale(o.ac,rank),attack:scale(o.attack,rank),shield:scale(o.shield,rank),damagePercent:pct(rank),statusIds:rank>=3?[...o.statusIds]:[],abilityIds:rank>=4?[...o.abilityIds]:[],...(o.resistances==null?{}:{resistances:Object.fromEntries(Object.entries(o.resistances).map(([k,v])=>[k,scale(v,rank)]))})};}
function originalFor(state,profile){const catalog=state.originalCreatureCatalog;ok(catalog&&Object.hasOwn(catalog,profile),'ORIGINAL_CREATURE_UNAVAILABLE');return snapshot(catalog[profile]);}
function snapshot(o){validateOriginal(o);return structuredClone(Object.fromEntries(["creatureId","revision","hp","movement","ac","attack","shield","dice","damageBonus","statusIds","abilityIds",...(o.resistances==null?[]:["resistances"]),...(o.statusProfiles==null?[]:["statusProfiles"]),...(o.abilityProfiles==null?[]:["abilityProfiles"]),...(o.creatureTraits==null?[]:["creatureTraits"])].map(k=>[k,o[k]])));}
// Scale final original attack damage once, after the original dice + bonus roll, before protection.
function attackDamage(original,rank,raw){validateOriginal(original);ok(int(raw,original.dice[0]+original.damageBonus,original.dice[0]*original.dice[1]+original.damageBonus),'INVALID_ORIGINAL_DAMAGE_ROLL');return scale(raw,rank);}
function allows(original,rank,kind,key){const p=derive(original,rank);return kind==='status'?p.statusIds.includes(key):kind==='special'?p.abilityIds.includes(key):false;}
module.exports={pct,scale,validateOriginal,derive,originalFor,snapshot,attackDamage,allows};
