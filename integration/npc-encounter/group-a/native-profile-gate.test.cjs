'use strict';
const A=require('node:assert/strict'),path=require('node:path');
const {prepareNativeProfile}=require('./native-profile-gate.cjs');
const h=require(path.resolve(process.argv[2]||'../host','tests/helpers/host.cjs'));
const g=h.load(['C','IT','H','M','AC','rkRoh','rkGrenze','schutzPunkte','schutzProzent','nachSchutz','defenseRaw','defenseCap','defenseDamage','newGame','startCombat','mkEnemy','npcGearHands','npcGearAmmoRule','npcGearInit','npcGearValid','npcGearApply','makeItem','npcProfileInit','npcProfileDefense','npcProfileRefreshDefense','npcProfilePhysicalDamage','hitEnemy']);h.combat(g);
let n=0;const eq=(a,b)=>{A.deepEqual(a,b);n++};const yes=v=>eq(!!v,true);
const host={definition:id=>g.IT[id],hands:g.npcGearHands,ammoRule:g.npcGearAmmoRule,makeItem:g.makeItem,initGear:g.npcGearInit,ownedIds:()=>[...g.S().inv.items.map(i=>i.uid),...g.C().en.flatMap(e=>(e.npcGear?.items||[]).map(i=>i.uid))],createDetached:(name,level)=>g.mkEnemy({name,level,tier:'normal'}),initProfile:g.npcProfileInit};
const opt=(weaponRoll,rng=.99,armorRoll=0)=>({level:1,rng:()=>rng,weaponRoll,armorRoll});
const oldInv=JSON.stringify(g.S().inv.items),oldEnemies=JSON.stringify(g.C().en);
let a=prepareNativeProfile('NPC-001',opt(40),host);yes(a.ok);eq(a.actor.hp,12);eq(a.actor.max,12);eq(a.actor.ac,0);eq(a.actor.npcProfile.attributes.STR,14);eq(a.runtimeReady,false);eq(g.npcProfileDefense(a.actor).protection,0);eq(g.npcProfilePhysicalDamage(a.actor,10),10);
let b=prepareNativeProfile('NPC-002',opt(10,.1),host);yes(b.ok);eq(b.actor.hp,14);eq(b.actor.npcProfile.attributes.GES,14);eq(g.npcProfileDefense(b.actor),{raw:3,cap:13,ac:3,armorPoints:1,shieldPoints:1,protection:1,percent:10});
eq(g.npcProfilePhysicalDamage(b.actor,10),9);eq(g.npcProfilePhysicalDamage(b.actor,1),1);eq(g.npcProfilePhysicalDamage(b.actor,0),0);
const e=b.actor;
const off=e.npcGear.slots.off;yes(g.npcGearApply(e,{kind:'equip',slot:'off',uid:null,revision:e.npcGear.revision}).ok);eq(e.ac,2);eq(g.npcProfileDefense(e).protection,1);
yes(g.npcGearApply(e,{kind:'equip',slot:'off',uid:off,revision:e.npcGear.revision}).ok);eq(e.ac,3);
const restored=JSON.parse(JSON.stringify(e));eq(g.npcProfileDefense(restored),g.npcProfileDefense(e));eq(restored.npcGear.owner,restored.id);
const c=prepareNativeProfile('NPC-004',opt(10,.99,99),{...host,armorAllowed:()=>true});yes(c.ok);eq(c.actor.hp,16);eq(g.npcProfileDefense(c.actor).armorPoints,5);eq(g.npcProfileDefense(c.actor).ac,1);eq(g.npcProfilePhysicalDamage(c.actor,10),5);
// The same shieldless actor must keep its RK when the armor is removed and restored.
const guard=c.actor,guardArmor=guard.npcGear.slots.armor;
eq(guard.npcGear.slots.off,null);
yes(g.npcGearApply(guard,{kind:'equip',slot:'armor',uid:null,revision:guard.npcGear.revision}).ok);
eq(guard.ac,1);eq(g.npcProfileDefense(guard).protection,0);eq(g.npcProfilePhysicalDamage(guard,10),10);
yes(g.npcGearApply(guard,{kind:'equip',slot:'armor',uid:guardArmor,revision:guard.npcGear.revision}).ok);
eq(guard.ac,1);eq(g.npcProfilePhysicalDamage(guard,10),5);
eq(prepareNativeProfile('NPC-004',opt(10,.99,99),host).ok,false);
eq(prepareNativeProfile('NPC-001',opt(90),host).ok,true); // improvisierte Waffe seit 29.12.2026 registriert
eq(prepareNativeProfile('NPC-001',opt(40,0),host).ok,false);
eq(prepareNativeProfile('NPC-006',opt(10),host).reason,'minimum-encounter-level');
const scaled=prepareNativeProfile('NPC-002',{...opt(10),level:2},host);yes(scaled.ok);eq(scaled.actor.hp,17);eq(scaled.actor.L,2);
eq(JSON.stringify(g.S().inv.items),oldInv);eq(JSON.stringify(g.C().en),oldEnemies);
const legacy=g.C().en[0];eq(legacy.ac,11);eq(g.npcProfileDefense(legacy),null);eq(g.npcProfilePhysicalDamage(legacy,10),10);
eq(g.npcProfileInit(e,{},e.npcGear),false);
// Real combat resolver: manually insert candidate in the TEST host only.
g.C().en.push(e);eq(g.hitEnemy(e,10,'phys'),9);eq(e.hp,5);
e.hp=e.max;eq(g.hitEnemy(e,10,'feuer'),10);eq(e.hp,4);
e.hp=e.max;e.shield=4;eq(g.hitEnemy(e,10,'phys'),5);eq(e.hp,9);eq(e.shield,0);
e.hp=e.max;const armor=e.npcGear.slots.armor;yes(g.npcGearApply(e,{kind:'equip',slot:'armor',uid:null,revision:e.npcGear.revision}).ok);eq(g.hitEnemy(e,10,'phys'),10);eq(e.hp,4);eq(e.ac,3);
// Existing hero functions retain their exact shared contract.
const m=g.M();eq(g.rkGrenze(),g.defenseCap(g.H().level));eq(g.schutzPunkte(m),(m.schutz||0)+Math.max(0,g.rkRoh(m)-g.rkGrenze()));eq(g.schutzProzent(100),70);
eq(g.defenseRaw(10,1,0),0);eq(g.defenseRaw(14,1,1),3);eq(g.defenseDamage(10,7),3);
// Synthetic boundary fixtures, never a new family stat.
const extreme=JSON.parse(JSON.stringify(restored));extreme.npcProfile.attributes.GES=40;
eq(g.npcProfileDefense(extreme),{raw:16,cap:13,ac:13,armorPoints:1,shieldPoints:1,protection:4,percent:40});
extreme.npcProfile.attributes.GES=8;eq(g.npcProfileDefense(extreme).ac,0);
extreme.npcGear.owner='wrong';eq(g.npcProfileDefense(extreme),null);
const two=g.makeItem('zweihaender',0),illegal=JSON.parse(JSON.stringify(restored));illegal.npcGear.items.push(two);
eq(g.npcGearApply(illegal,{kind:'equip',slot:'main',uid:two.uid,revision:illegal.npcGear.revision}).ok,false);
eq(g.npcProfileDefense(illegal).ac,3);

console.log(JSON.stringify({checks:n,scope:'local actual host: detached baseline, real physical damage resolver, gear refresh, legacy regression; no production spawn'}));
