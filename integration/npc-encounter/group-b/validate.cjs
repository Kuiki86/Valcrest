'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const d=require('./variants.json'),{selectPlan}=require('./equipment-plan.cjs');
const root=path.resolve(__dirname,'../../..');
const src=p=>fs.readFileSync(path.join(root,p),'utf8');
const basis=src('data/app/01-basis.js'),arrow=src('integration/squire/jaegerhandwerk.mjs'),pet=src('integration/squire/tierbegleiter.mjs'),trap=src('integration/squire/wild-hunting.mjs');
const ids=new Set([...basis.matchAll(/^\s*([a-z][a-z0-9_]*):\{n:'[^']+'[^\n]*?\bk:'(?:waffe|munition|schild|ruestung|trank|werkzeug|fokus)'/gm)].map(x=>x[1]));
const check=id=>{if(id!=null)assert.ok(ids.has(id),'Unknown regular ID '+id)};
const sum=rows=>rows.reduce((n,x)=>n+x.weight,0);
let cases=0,variants=0,paths=0,blockedPaths=0;const variantIds=new Set(),usedIds=new Set();
assert.equal(d.families.length,6);
for(const [i,f] of d.families.entries()){
 assert.equal(f.id,'NPC-'+String(i+13).padStart(3,'0'));assert.equal(f.stats.length,6);assert.equal(f.rk,Math.floor((f.stats[1]-10)/2));assert.equal(sum(f.armor),100);assert.equal(sum(f.reserve),100);assert.equal(sum(f.variants),100);
 for(const r of [...f.armor,...f.reserve,...f.gear]){check(r.id);if(r.id)usedIds.add(r.id);if(r.chance!==undefined)assert.ok(r.chance>=0&&r.chance<=100)}
 if(f.ammo?.ordinary)check(f.ammo.ordinary);
 if(f.traps)assert.equal(sum(f.traps.types),100);
 let cursor=0;
 for(const v of f.variants){variants++;assert.ok(!variantIds.has(f.id+v.id));variantIds.add(f.id+v.id);assert.equal(sum(v.primary),v.weight);assert.ok(v.priority.every(x=>f.abilities.some(a=>a.name===x)));
 for(const p of v.primary){paths++;check(p.id);check(p.alternate);if(p.id)usedIds.add(p.id);if(p.pending)blockedPaths++;
 let armorCursor=0;for(const armor of f.armor){let reserveCursor=0;for(const reserve of f.reserve){for(const rng of [()=>0,()=>.999]){
 const result=selectPlan(f.id,{rng,hasItem:id=>ids.has(id),allowed:()=>true,primaryRoll:cursor+p.weight/2,armorRoll:armorCursor+armor.weight/2,reserveRoll:reserveCursor+reserve.weight/2});
 assert.equal(result.variantId,v.id);assert.equal(result.runtimeReady,false);
 if(p.pending||reserve.pending)assert.equal(result.status,'blocked');
 if(reserve.id)assert.ok(result.items.some(x=>x.slot==='reserve'&&x.id===reserve.id));else assert.ok(!result.items.some(x=>x.slot==='reserve'));
 for(const item of result.items){check(item.id);usedIds.add(item.id);assert.ok(item.quantity>0)}
 assert.ok(result.items.filter(x=>x.slot==='reserve').length<=1);
 cases++;}reserveCursor+=reserve.weight;}armorCursor+=armor.weight;}cursor+=p.weight;}
 }
 assert.equal(cursor,100);
}
assert.equal(variants,24);assert.equal(paths,29);
for(const id of d.policy.specialArrowIds)assert.match(arrow,new RegExp('^ '+id+':F\\(','m'));
for(const id of ['wolf','falke'])assert.match(pet,new RegExp('^ '+id+':F\\(','m'));
assert.match(trap,/nativeTrapConfirmed/);
assert.deepEqual(d.families[1].bleed,{trigger:'successful physical crossbow hit with positive damage',duration:2,unarmored:30,cloth:30,leather:20,otherNonmetal:20,chain:0,plate:0});
assert.equal(d.families[2].variants.reduce((a,v)=>a+v.weight*v.companionChance/100,0),25);
assert.equal(d.families[3].echoChance,3);assert.equal(sum(d.families[3].ammo.types),100);
assert.deepEqual(d.families[3].heat.thresholds,[{from:50,to:74,hit:-1},{from:75,to:99,hit:-2},{from:100,to:100,blocked:true}]);
assert.deepEqual(d.families[5].reserve,[{id:'dolch',weight:30},{id:null,weight:60,pending:'Schlagring',alternate:null},{id:null,weight:10}]);
assert.equal(d.families[5].throwing.openingChance,25);
assert.throws(()=>selectPlan('NPC-018',{rng:()=>1,hasItem:()=>true}),RangeError);
const unknown=selectPlan('NPC-013',{rng:()=>.99,hasItem:()=>false,allowed:()=>true});assert.equal(unknown.status,'blocked');assert.equal(unknown.items.length,0);
console.log(JSON.stringify({families:6,variants,paths,blockedPaths,cases,regularIDsReferenced:usedIds.size,specialArrows:4},null,2));
