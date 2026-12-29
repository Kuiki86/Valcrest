'use strict';
const A=require('node:assert/strict'),path=require('node:path');
const d=require('./variants.json'),G=require('./native-equipment-gate.cjs');
const empty={definition:()=>null,hands:()=>null};
let n=0;const eq=(a,b)=>{A.deepEqual(a,b);n++};const yes=x=>eq(!!x,true);
const closed=G.auditWeaponPaths(empty);eq(closed.length,12);eq(closed.flatMap(q=>q.rows).length,64);
for(const q of closed)eq(q.boundWeight+q.blockedWeight,100);
for(const f of d.families)for(const v of f.variants)for(const w of v.weapons)if(w.binding==='pending'){yes(G.EXACT[w.label]);eq(G.weaponBinding(w,empty).ok,false);}
const opt=(weaponRoll,rng=.99,armorRoll=0)=>({rng:()=>rng,weaponRoll,armorRoll});
eq(G.planNativeEquipment('NPC-001',opt(40),empty).status,'blocked');
eq(G.prepareNativeGear({id:'bad',tier:'boss'},'NPC-001',opt(0),empty).ok,false);
const root=process.argv[2];if(!root){console.log(JSON.stringify({checks:n,scope:'standalone fail-closed data and mapping; native host must be tested with #454'},null,2));process.exit(0);}
const h=require(path.resolve(root,'tests/helpers/host.cjs'));
const g=h.load(['C','IT','H','newGame','startCombat','npcGearHands','npcGearAmmoRule','npcGearInit','npcGearValid','makeItem']);h.combat(g);
const host={definition:id=>g.IT[id],hands:g.npcGearHands,ammoRule:g.npcGearAmmoRule,makeItem:g.makeItem,initGear:g.npcGearInit,ownedIds:()=>g.S().inv.items.map(i=>i.uid)};
const audit=G.auditWeaponPaths(host);for(const q of audit)eq(q.boundWeight+q.blockedWeight,100);
const rows=audit.flatMap(q=>q.rows);eq(rows.length,64);eq(rows.filter(q=>q.ok).length,64);
eq(rows.filter(q=>!q.ok).map(q=>q.id),[]); // seit 29.12.2026 vollständig registriert
const orig=JSON.stringify(g.S().inv.items),actor={id:'candidate-a',tier:'normal'};
let p=G.prepareNativeGear(actor,'NPC-001',opt(40),host);yes(p.ok);eq(p.plan.variantId,'NPC-001-KNUEPPEL');eq(p.npcGear.items.map(i=>i.def),['holzknueppel']);yes(g.npcGearValid(p.npcGear));eq(actor.npcGear,undefined);eq(JSON.stringify(g.S().inv.items),orig);
p=G.prepareNativeGear(actor,'NPC-002',opt(10),host);yes(p.ok);eq(p.npcGear.items.map(i=>i.def),['kurzschwert','lederwams']);yes(g.npcGearValid(JSON.parse(JSON.stringify(p.npcGear))));
p=G.prepareNativeGear(actor,'NPC-001',opt(40,0),host);eq(p.ok,false);yes(p.plan.problems.some(x=>x.includes('Flasche')));
p=G.prepareNativeGear(actor,'NPC-001',opt(90),host);eq(p.ok,true);eq(p.plan.variantId,'NPC-001-IMPRO');
p=G.prepareNativeGear(actor,'NPC-002',opt(96),host);eq(p.ok,false);yes(p.plan.problems.some(x=>x.includes('ammunition amount')));
p=G.prepareNativeGear(actor,'NPC-002',opt(96),{...host,ammoUnits:()=>7});yes(p.ok);eq(p.npcGear.items.find(x=>x.def==='pfeile').units,7);
p=G.prepareNativeGear(actor,'NPC-004',opt(10,.99,99),host);eq(p.ok,false);yes(p.plan.problems.some(x=>x.includes('armor gate')));
p=G.prepareNativeGear(actor,'NPC-007',opt(90),host);eq(p.ok,false);yes(p.plan.problems.some(x=>x.includes('proposed armor')));
p=G.prepareNativeGear(actor,'NPC-001',opt(40),{...host,ownedIds:()=>['collision'],makeItem:id=>({...g.makeItem(id),uid:'collision'})});eq(p.ok,false);eq(p.reason,'instance');
eq(JSON.stringify(g.S().inv.items),orig);eq(actor.npcGear,undefined);
console.log(JSON.stringify({checks:n,scope:'actual #454 native host gear state (detached, no spawn or live changes)',rows:rows.length,boundRows:rows.filter(q=>q.ok).length,blockedRows:rows.filter(q=>!q.ok).length,byFamily:audit.map(q=>[q.familyId,q.boundWeight,q.blockedWeight])},null,2));
