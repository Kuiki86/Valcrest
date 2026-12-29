'use strict';
const assert=require('node:assert/strict');
const {families,tier,runtimeReady}=require('./variants.json');
const {variants:portraits}=require('./portrait-manifest.json');
const {plan,reactionBonus}=require('./selection.cjs');
const expected = Array.from({length:10},(_,i)=>'NPC-0'+(19+i));
assert.deepEqual(families.map(f=>f.id),expected);
assert.equal(tier,'normal');
assert.equal(runtimeReady,false);
const ids=new Set();
function weights(rows) {
  for (const r of rows) assert.ok(Number.isInteger(r.weight) && r.weight>0);
  assert.equal(rows.reduce((n,r)=>n+r.weight,0),100);
}
for (const f of families) {
  weights(f.variants);
  if (f.weaponPlan) weights(f.weaponPlan);
  for(const s of f.specialVariants||[]) {
    assert.equal(s.specialEncounterOnly,true);
    assert.ok(!Object.hasOwn(s,'weight'));
    weights(s.weaponPlan);
  }
  for(const v of [...f.variants,...f.specialVariants||[]]) {
    assert.ok(v.id.startsWith(f.id+'-') && !ids.has(v.id));
    ids.add(v.id);
    assert.equal(portraits[v.id].familyId,f.id);
  }
  const distribution=new Map();
  for(let roll=1;roll<=100;roll++) {
    const p=plan(f.id,{variantRoll:roll,weaponRoll:roll,district:'tempel',church:true});
    assert.equal(p.runtimeReady,false);
    distribution.set(p.variantId,(distribution.get(p.variantId)||0)+1);
  }
  assert.deepEqual([...distribution],f.variants.map(v=>[v.id,v.weight]));
}
assert.equal(ids.size,42);
assert.equal(Object.keys(portraits).length,42);
const specialId='NPC-028-INQUISITOR', family='NPC-028';
const options={specialId,specialEncounter:true,weaponRoll:1};
for(const bad of [{specialEncounter:false},{specialEncounter:'true'},{specialId:'NPC-028-UNKNOWN'},{weaponRoll:0},{weaponRoll:101}])
  assert.equal(plan(family,{...options,...bad}),null);
assert.equal(plan('NPC-027',options),null);
const counter='pair:004:ERK-02', redirect='pair:011:umlenkfeld';
const regular=plan(family,{variantRoll:36,weaponRoll:1});
assert.equal(regular.attributes.STR,8);
assert.equal(reactionBonus(regular,redirect,'Lichtmagie'),2);
const iq=plan(family,options);
for(let r=1;r<=100;r++) {
  const p=plan(family,{...options,weaponRoll:r});
  assert.equal(p.weapon.id,'langschwert');
  assert.equal(p.attributes.STR,14);
  assert.equal(p.variantId,specialId);
}
assert.deepEqual(iq.spells,['arkanschild','kraftstoss','pair:004:ERK-01',counter,'segensklinge','heiligeslicht','heiligfeuer']);
for(const school of ['Blutmagie','Nekromantie','Eldritch','Dunkle Künste']) {
  assert.equal(reactionBonus(iq,counter,school),2);
  assert.equal(reactionBonus(iq,redirect,school),0);
}
for(const school of [null,undefined,'Lichtmagie','Hervorrufung','blut','Illusion'])
  assert.equal(reactionBonus(iq,counter,school),0);
for(const v of families.at(-1).variants) {
  assert.ok(!v.spells.some(k=>iq.spells.slice(-3).includes(k)));
}
iq.spells.length=0;
assert.equal(plan(family,options).spells.length,7);
console.log('10 families, 41 regular variants, one special Inquisitor. 1000 regular rolls and 100 special weapon rolls verified.');
