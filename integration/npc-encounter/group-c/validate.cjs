'use strict';
const assert=require('node:assert/strict');
const {families,tier,runtimeReady}=require('./variants.json');
const {variants:portraits}=require('./portrait-manifest.json');
const {plan,reactionBonus,choiceRecord,restoreChoice}=require('./selection.cjs');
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
    assert.equal(s.encounterRule.explicitSpecialAllowed,true);
    assert.equal(s.encounterRule.chancePct,20);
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
    const p=plan(f.id,{variantRoll:roll,weaponRoll:roll,district:'hafen',church:false});
    assert.equal(p.runtimeReady,false);
    distribution.set(p.variantId,(distribution.get(p.variantId)||0)+1);
  }
  assert.deepEqual([...distribution],f.variants.map(v=>[v.id,v.weight]));
}
assert.equal(ids.size,42);
assert.equal(Object.keys(portraits).length,42);
const specialId='NPC-028-INQUISITOR', family='NPC-028';
const regularIds=families.at(-1).variants.map(v=>v.id);
const cases=[
  [{district:'tempel'},true],
  [{district:'hafen',churchEncounter:true},true],
  [{faction:'Kirche der Zwölf'},true],
  [{district:'tempel',church:true,churchEncounter:true,faction:'Kirche der Zwölf'},true],
  [{district:'hafen',churchEncounter:'true',faction:'Händlerbund'},false]
];
for(const [context,eligible] of cases){
  const counts=new Map();
  for(let roll=1;roll<=100;roll++){
    const p=plan(family,{...context,variantRoll:roll,weaponRoll:1});
    counts.set(p.variantId,(counts.get(p.variantId)||0)+1);
    assert.equal(p.variantId===specialId,eligible && roll<=20);
    const saved=JSON.parse(JSON.stringify(choiceRecord(p)));
    assert.deepEqual(restoreChoice(saved),p);
    if(p.variantId===specialId){
      assert.equal(p.weapon.id,'langschwert');
      assert.equal(restoreChoice({...saved,weapon:{id:'stab',weight:30}}),null);
    }
    for(const f of families.slice(0,-1)){
      const other=plan(f.id,{...context,variantRoll:roll,weaponRoll:1});
      assert.deepEqual(other,plan(f.id,{variantRoll:roll,weaponRoll:1}));
    }
  }
  assert.deepEqual([specialId,...regularIds].map(k=>counts.get(k)||0),
    eligible?[20,28,24,16,12]:[0,35,30,20,15]);
}
for(const variantRoll of [0,101,-1,20.5,undefined]) {
  assert.equal(plan(family,{district:'tempel',weaponRoll:1,variantRoll}),null);
}
assert.equal(restoreChoice({familyId:family,variantId:'unknown',weapon:null}),null);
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
console.log('500 context rolls and choice roundtrips. 20% in temple or church encounters, 0% outside.');
console.log('10 families, 41 regular variants, one special Inquisitor. 1000 regular rolls and 100 special weapon rolls verified.');
