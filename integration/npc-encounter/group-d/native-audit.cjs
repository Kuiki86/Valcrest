'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const f=require('./variants.json').families.find(x=>x.id==='NPC-029');
const {churchDetail}=require('./plan.cjs');
const host=require(path.resolve(process.argv[2],'tests/helpers/host.cjs'));
const groupC=require(path.resolve(process.argv[3],'integration/npc-encounter/group-c/selection.cjs'));
const g=host.load(['H','C','newGame','startCombat','mkEnemy','CORES','ECHO','IT','npcGearInit','npcGearValid','makeItem','npcGearHands','rkVon','md','rc11EnemySpells']);
host.combat(g);
const snapshot=JSON.stringify([g.S().inv,g.C().en]);
assert.equal(g.md(f.attributes.GES),0);
assert.equal(g.IT[f.armor].fx.heal+g.IT[f.focus].fx.heal,3);
assert.equal(g.ECHO[f.loot.echo.id][0],'Heilende Hand');
assert.equal(g.IT.weihwasser.use.throw.holy,1);
assert.equal(g.rc11EnemySpells({role:f.role})[0].id,'role-heal');
function equip(name,ids){
  const actor=g.mkEnemy({name,level:1,tier:f.tier});
  const items=ids.map(id=>g.makeItem(id,0));
  const [weapon,armor]=items;
  assert.ok(g.npcGearHands(weapon.def));
  assert.equal(g.IT[armor.def].k,'ruestung');
  assert.ok(g.npcGearInit(actor,items,{main:weapon.uid,armor:armor.uid,off:null}));
  const gear=JSON.parse(JSON.stringify(actor.npcGear));
  assert.ok(g.npcGearValid(gear));
  assert.equal(gear.owner,actor.id);
  return gear;
}
for(const v of f.variants){
  for(const key of v.spells)assert.ok(g.CORES[key]);
  const gear=equip(v.name,[v.weapon,f.armor,f.focus,...Object.keys(f.independentItemPct)]);
  assert.equal(g.rkVon(gear.items.find(i=>i.def===f.armor)),2);
}
const rolls=[{weihwasser:1,manatrank:1},{weihwasser:100,manatrank:100},{weihwasser:100,manatrank:1}];
const squad=churchDetail(groupC,rolls);
assert.equal(churchDetail(groupC,rolls.slice(0,2)),null);
assert.deepEqual(squad.map(x=>x.variantId),['NPC-028-INQUISITOR','NPC-029-TEMPELHUETER','NPC-029-TEMPELHUETER','NPC-029-HOSPITALPRIESTER']);
assert.equal(squad[0].attributes.STR,14);
assert.ok(squad[0].spells.includes('segensklinge'));
assert.deepEqual(squad.slice(1).map(p=>p.items.length),[5,3,4]);
const leader=groupC.plan('NPC-028',{specialId:squad[0].variantId,specialEncounter:true,weaponRoll:100});
const family=require(path.resolve(process.argv[3],'integration/npc-encounter/group-c/variants.json')).families.find(x=>x.id===leader.familyId);
const gear=[equip(leader.variantId,[leader.weapon.id,family.armorPlan[0].id]),...squad.slice(1).map(p=>equip(p.variantId,p.items))];
assert.equal(new Set(gear.map(s=>s.owner)).size,4);
const ids=gear.flatMap(s=>s.items.map(i=>i.uid));
assert.equal(new Set(ids).size,ids.length);
assert.equal(JSON.stringify([g.S().inv,g.C().en]),snapshot);
console.log('PASS four priest loadouts and fixed group C/D roster, independent ownership and gear JSON roundtrip');
