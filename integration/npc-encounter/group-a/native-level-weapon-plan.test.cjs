'use strict';
const A=require('node:assert/strict'),path=require('node:path');
const {projectLevel,projectWeapon}=require('./native-level-weapon-plan.cjs'),{prepareNativeProfile}=require('./native-profile-gate.cjs');
const {weaponBinding}=require('./native-equipment-gate.cjs'),catalog=require('./variants.json'),h=require(path.resolve(process.argv[2],'tests/helpers/host.cjs'));
const g=h.load(['C','IT','H','md','heldAtk','newGame','startCombat','mkEnemy','makeItem','npcGearHands','npcGearAmmoRule','npcGearInit','npcGearValid','npcProfileInit','npcProfileCombatStats']);h.combat(g);
let n=0;const eq=(a,b)=>{A.deepEqual(a,b);n++};const yes=x=>eq(!!x,true);
const host={definition:id=>g.IT[id],hands:g.npcGearHands,ammoRule:g.npcGearAmmoRule,makeItem:g.makeItem,initGear:g.npcGearInit,ownedIds:()=>g.S().inv.items.map(x=>x.uid),createDetached:(name,level)=>g.mkEnemy({name,level,tier:'normal'}),initProfile:g.npcProfileInit,validGear:g.npcGearValid,mod:g.md,combatStats:g.npcProfileCombatStats};
for(const f of catalog.families){
 const base=projectLevel(f.id,1);yes(base.ok);eq(base.hp,f.hp);eq(base.mana,f.mana);eq(base.attributes,f.attributes);eq(base.runtimeReady,false);
 eq(projectLevel(f.id,5).ok,true);
 const proposed=projectLevel(f.id,5,{simulate:true});yes(proposed.ok);eq(proposed.hp,f.hp+12);eq(proposed.mana,f.mana?f.mana+8:0);eq(proposed.attributes,f.attributes);eq(proposed.status,'approved-scaling');eq(proposed.runtimeReady,false);
 eq(base.encounterEligible,(f.minLevel||1)===1);
}
eq(projectLevel('NPC-006',4,{simulate:true}).encounterEligible,false);
eq(projectLevel('NPC-006',5,{simulate:true}).encounterEligible,true);
eq(projectLevel('NPC-001',0).ok,false);
eq(projectLevel('NPC-001',1.5).ok,false);
eq(projectLevel('unknown',1).ok,false);
function actor(id,w,r=.99){const x=prepareNativeProfile(id,{level:1,rng:()=>r,weaponRoll:w,armorRoll:0},host);yes(x.ok);return x.actor}
const hammer=actor('NPC-001',40),dagger=actor('NPC-001',70),fist=actor('NPC-001',0),bow=prepareNativeProfile('NPC-002',{level:1,rng:()=>.99,weaponRoll:96,armorRoll:0},{...host,ammoUnits:()=>7});
yes(bow.ok);
const old=JSON.stringify(g.S().inv.items);
eq(projectWeapon(hammer,{}).ok,false);
for(const [e,id,stat,mod] of [[hammer,'holzknueppel','STR',2],[dagger,'dolch','fin',2],[fist,null,'STR',2],[bow.actor,'kurzbogen','GES',2]]){
 const before=JSON.stringify(e),r=projectWeapon(e,host,{simulate:true});yes(r.ok);eq(r.itemId,id);eq(r.attribute,stat);eq(r.modifier,mod);eq(r.atk,4);eq(r.db,2+(e.npcGear.items.find(x=>x.uid===e.npcGear.slots.main)?.bonus?.dmg??0));eq(r.dice,id?g.IT[id].dice:[1,4]);eq(g.heldAtk({atk:r.atk}),1);eq(r.runtimeReady,false);eq(JSON.stringify(e),before);
}
const e=JSON.parse(JSON.stringify(fist));e.npcThrowAwaitingWeapon=true;
eq(projectWeapon(e,host,{simulate:true}).reason,'no-legal-attack');
// Every registered path, including synthetic higher-minimum-level reference fixtures.
// Test-native item creation only; no automatic spawn or conditional gear overrides.
let bound=0,blocked=0;
for(const f of catalog.families)for(const v of f.variants)for(const w of v.weapons){
 const binding=weaponBinding(w,host);
 if(!binding.ok){blocked++;continue}
 const candidate=g.mkEnemy({name:f.name,level:1,tier:'normal'}),item=binding.id?g.makeItem(binding.id,0):null;
 yes(g.npcGearInit(candidate,item?[item]:[],{main:item?.uid??null,off:null,armor:null}));
 candidate.npcProfile={schema:1,variantId:v.id,attributes:{...f.attributes}};
 const projected=projectWeapon(candidate,host,{simulate:true});yes(projected.ok);eq(projected.itemId,binding.id);eq(projected.dice,item?g.IT[item.def].dice:[1,4]);eq(projected.runtimeReady,false);bound++;
}
eq(bound,64);eq(blocked,0); // seit 29.12.2026 sind auch improvisierte Waffe und Handarmbrust registriert
eq(JSON.stringify(g.S().inv.items),old);
console.log(JSON.stringify({checks:n,scope:'approved level scaling for all 12 families; actual native weapon projection at baseline, no gameplay activation'}));
