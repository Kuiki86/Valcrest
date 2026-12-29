'use strict';
const A=require('node:assert/strict'),path=require('node:path');
const h=require(path.resolve(process.argv[2],'tests/helpers/host.cjs')),{prepareNativeProfile}=require('./native-profile-gate.cjs');
const g=h.load(['C','IT','H','newGame','startCombat','mkEnemy','makeItem','npcGearHands','npcGearAmmoRule','npcGearInit','npcGearValid','npcGearApply','npcProfileInit','npcProfileCombatStats','npcProfileDefense','enemyTurn','gOpp','heldAtk']);h.combat(g);
let n=0;const eq=(a,b)=>{A.deepEqual(a,b);n++};const yes=x=>eq(!!x,true);
const host={definition:id=>g.IT[id],hands:g.npcGearHands,ammoRule:g.npcGearAmmoRule,makeItem:g.makeItem,initGear:g.npcGearInit,ownedIds:()=>g.S().inv.items.map(x=>x.uid),createDetached:(name,level)=>g.mkEnemy({name,level,tier:'normal'}),initProfile:g.npcProfileInit};
const oldRnd=g.math.random,roll=x=>{g.math.random=()=>(x-1+.01)/20};
function candidate(id,level,weaponRoll,armorRoll=0){g.math.random=oldRnd;const a=prepareNativeProfile(id,{level,rng:()=>.99,weaponRoll,armorRoll},{...host,armorAllowed:()=>true});yes(a.ok);return a.actor}
// Hier zählt der einfache Angriff; Fähigkeiten (npcZ.cd) prüft tests/npc-gegner-browser.cjs.
function setup(e){e.npcZ={cd:new Proxy({},{get:()=>99,set:()=>true}),r:1,einmal:{}};const c=g.C();c.en=[e];c.target=e.id;e.x=1;e.y=1;e.cond={};c.g.h=[0,1];c.g.cp=null;c.g.t={};c.g.z=null;c.g.combat2.objects=[];c.shield=0;g.S().inv.items=[];g.H().hp=100;return c}
let e=candidate('NPC-001',1,40);
eq(e.dmg,[1,6]);eq(e.atk,4);eq(e.db,2);eq(g.heldAtk(e),1);
setup(e);roll(20);g.enemyTurn();eq(g.H().hp,86);
setup(e);roll(20);g.gOpp(e);eq(g.H().hp,92); // opportunity uses one weapon die, per legacy rule
// Weaponless non-fist selection never produces phantom damage.
yes(g.npcGearApply(e,{kind:'equip',slot:'main',uid:null,revision:e.npcGear.revision}).ok);eq(g.npcProfileCombatStats(e),null);
setup(e);roll(20);g.enemyTurn();eq(g.H().hp,100);
setup(e);roll(20);g.gOpp(e);eq(g.H().hp,100);
g.math.random=oldRnd;const reserve=g.makeItem('dolch',0);e.npcGear.items.push(reserve);
yes(g.npcGearApply(e,{kind:'equip',slot:'main',uid:reserve.uid,revision:e.npcGear.revision}).ok);eq(e.dmg,[1,4]);eq(e.db,2+reserve.bonus.dmg);
setup(e);roll(20);g.enemyTurn();eq(g.H().hp,100-(8+e.db));
g.math.random=oldRnd;const ranged=prepareNativeProfile('NPC-002',{level:1,rng:()=>.99,weaponRoll:96,armorRoll:0},{...host,ammoUnits:()=>7});yes(ranged.ok);
const bow=ranged.actor;eq(bow.ranged,true);eq(bow.dmg,[1,6]);const c=setup(bow);bow.x=3;roll(20);g.enemyTurn();eq(bow.npcGear.items.find(x=>x.def==='pfeile').units,6);yes(g.H().hp<100);
g.H().level=4;
e=candidate('NPC-006',5,0);
eq(e.hp,34);eq(e.L,5);eq(e.npcProfile.mana,0);eq(g.npcProfileCombatStats(e).proficiency,3);eq(g.npcProfileDefense(e).cap,14);
e=candidate('NPC-010',5,0);eq(e.hp,32);eq(e.npcProfile.mana,20);eq(e.npcProfile.move,2);
g.math.random=oldRnd;
console.log(JSON.stringify({checks:n,scope:'actual native enemyTurn and opportunity attack, no phantom damage, native level 5 knight and paladin'}));
