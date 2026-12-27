"use strict";
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const d=require('./variants.json');
const {selectPlan}=require('./equipment-plan.cjs');
const root=path.resolve(__dirname,'../../..');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8');
const arrow=fs.readFileSync(path.join(root,'integration/squire/jaegerhandwerk.mjs'),'utf8');
const verified=new Set([...basis.matchAll(/^\s*([a-z][a-z0-9_]*):\{n:'[^']+'[^\n]*?\bk:'(?:waffe|munition|schild|ruestung|trank|werkzeug|fokus)'/gm)].map(x=>x[1]));
let variants=0,rows=0,pending=0,plans=0;
const ids=new Set();
const checkId=id=>{if(id!=null)assert.ok(verified.has(id),'Unknown regular IT ID: '+id)};
assert.equal(d.group,'A');
assert.equal(d.families.length,12);
for(let i=0;i<d.families.length;i++){
 const f=d.families[i];assert.equal(f.id,'NPC-'+String(i+1).padStart(3,'0'));
 assert.equal(f.tier,'normal');assert.equal(Object.keys(f.attributes).length,6);
 assert.equal(f.variants.reduce((a,v)=>a+v.weight,0),100,f.id);
 assert.equal(f.armor.reduce((a,v)=>a+v.weight,0),100,f.id);
 for(const a of f.armor)checkId(a.itemId);
 for(const g of f.conditionalGear){checkId(g.itemId);checkId(g.proposedExistingItemId);assert.ok(g.chancePct===null||g.chancePct>=0&&g.chancePct<=100);}
 let cursor=0;
 for(const v of f.variants){
  variants++;assert.ok(!ids.has(v.id));ids.add(v.id);assert.ok(v.tactics&&v.priority.length);
  assert.equal(v.weapons.reduce((a,w)=>a+w.weight,0),v.weight);
  for(const g of v.extraGear||[])checkId(g.itemId);
  for(const w of v.weapons){
   rows++;assert.ok(w.weight>0);checkId(w.primaryItemId);checkId(w.offhandItemId);checkId(w.proposedExistingItemId);
   if(w.binding==='pending'){pending++;assert.equal(w.primaryItemId,null);assert.ok(w.reason);}
   else if(w.binding==='verified')assert.ok(w.primaryItemId);
   const p=selectPlan(f.id,{rng:()=>.99,weaponRoll:cursor+w.weight/2,armorRoll:99,hasItem:id=>verified.has(id),armorAllowed:()=>true,ammoCompatible:()=>true,shieldCompatible:()=>true});
   assert.equal(p.variantId,v.id);
   assert.equal(p.runtimeReady,false);
   if(w.binding==='pending')assert.equal(p.status,'blocked');
   for(const item of p.items)checkId(item.itemId);
   // All optional rolls forced low, to exercise stock presence and offhand exclusion.
   const q=selectPlan(f.id,{rng:()=>0,weaponRoll:cursor+w.weight/2,armorRoll:0,hasItem:id=>verified.has(id),armorAllowed:()=>true,ammoCompatible:()=>true,shieldCompatible:()=>true,coatSupported:true});
   assert.equal(q.variantId,v.id);assert.ok(q.items.filter(item=>item.slot==='offhand').length<=1);
   for(const item of q.items)checkId(item.itemId);
   cursor+=w.weight;plans+=2;
  }
 }
 assert.equal(cursor,100);
}
assert.equal(variants,46);assert.equal(rows,64);
for(const id of d.policy.specialArrowIds)assert.match(arrow,new RegExp('^ '+id+':F\\(','m'));
for(const a of Object.values(d.families[9].nativeSpellCandidates))if(a.coreId)assert.match(basis,new RegExp('^\\s*'+a.coreId+':\\{n:','m'));
assert.equal(d.families[9].loot.echo.chancePct,3);
assert.match(d.families[0].extraRules.join(' '),/5%;.*50%.*1W4/);
assert.match(d.families[5].extraRules.join(' '),/höchste Aggro/);
assert.match(d.families[6].extraRules.join(' '),/Garantierter Krit/);
assert.match(d.families[10].extraRules.join(' '),/frontal immun/);
assert.match(d.families[11].extraRules.join(' '),/jedem zweiten Angriff.*ohne Aktionskosten/);
console.log(JSON.stringify({families:d.families.length,variants,weaponRows:rows,pendingWeaponRows:pending,planScenarios:plans,verifiedRegularRegistryIds:verified.size,nativeSpecialArrowIds:d.policy.specialArrowIds.length},null,2));
