'use strict';
const assert=require('node:assert/strict');
const {selectPriest,churchDetail}=require('./plan.cjs');
const {families,runtimeReady}=require('./variants.json');
const f=families.find(x=>x.id==='NPC-029');
const manifest=require('./portrait-manifest.json');
assert.equal(runtimeReady,true);
assert.equal(f.stage,'accepted');
assert.equal(f.tier,'normal');
assert.equal(f.runtimeReady,true);
assert.deepEqual(f.variants.map(v=>v.weight),[35,30,20,15]);
assert.equal(new Set(f.variants.map(v=>v.id)).size,4);
const none={weihwasser:31,manatrank:21};
for(const x of [0,101,-1,0.2,undefined,'1']){
  assert.equal(selectPriest(x,none),null);
  assert.equal(selectPriest(1,{...none,weihwasser:x}),null);
}
const counts=new Map();
for(let roll=1;roll<=100;roll++){
  const p=selectPriest(roll,none);
  assert.equal(manifest.variants[p.variantId].familyId,f.id);
  assert.equal(p.items.length,3);
  assert.ok(p.spells.includes('heiligeslicht'));
  counts.set(p.variantId,(counts.get(p.variantId)||0)+1);
}
assert.deepEqual([...counts],f.variants.map(v=>[v.id,v.weight]));
const totals=[0,0,0,0];
for(let w=1;w<=100;w++)for(let m=1;m<=100;m++){
  const {items}=selectPriest(1,{weihwasser:w,manatrank:m});
  totals[Number(items.includes('weihwasser'))+2*Number(items.includes('manatrank'))]++;
}
assert.deepEqual(totals,[5600,2400,1400,600]);
assert.equal(churchDetail(null,[]),null);
assert.equal(churchDetail({plan:()=>null},[none,none,none]),null);
assert.equal(f.variants[1].passive.when,'firstMeleeHitAfterHealingAlly');
assert.equal(f.variants[3].passive.perCombat,1);
console.log('PASS NPC-029: 100 variant rolls, 10000 independent inventory combinations, missing dependency blocked');
const seen=new Set();
for(const variant of f.variants){
  const files=manifest.variants[variant.id].portraits;
  assert.deepEqual(files.map(p=>p.slot),['m1','m2','w1','w2']);
  for(const p of files){
    assert.equal(p.path,'img/npc/029/'+variant.id.slice(8).toLowerCase()+'_'+p.slot+'.webp');
    const buf=require('fs').readFileSync(require('path').resolve(__dirname,'../../..',p.path));
    assert.equal(buf.toString('ascii',8,16),'WEBPVP8 ');
    assert.equal(buf.readUInt16LE(26),384);
    assert.equal(buf.readUInt16LE(28),384);
    assert.equal(require('crypto').createHash('sha256').update(buf).digest('hex'),p.sha256);
    seen.add(p.sha256);
  }
}
assert.equal(seen.size,16);
console.log('PASS NPC-029: 16 unique 384x384 WebP portraits');
