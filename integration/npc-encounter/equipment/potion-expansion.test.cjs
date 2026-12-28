'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../..'));
const h=require(path.join(root,'tests/helpers/host.cjs')),g=h.load(['IT','MATS']);
const p=require('./potion-expansion.json'); const ids=new Set(),el=new Set();let checks=0;
function ok(v,msg){assert.ok(v,msg);checks++}function eq(a,b){assert.deepEqual(a,b);checks++}
for(const r of p.newEntries){ok(!ids.has(r.id));ids.add(r.id);ok(!g.IT[r.id],r.id+' unexpectedly registered before the design gate');eq(r.shape,[[0,0]]);eq(r.tags,['Trank']);eq(r.recipe.profession,'Alchemist');ok(r.minCraftLevel>=1&&r.minCraftLevel<=5);ok(r.priceV>0);for(const [id,n] of Object.entries(r.recipe.materials)){ok(g.MATS[id],id);ok(Number.isInteger(n)&&n>0)};ok(r.anchor&&r.rule&&r.art);eq(r.release,{registered:false,shop:false,craft:false,npcLoot:false});if(r.effect.kind==='elementResistance'){ok(!el.has(r.effect.element));el.add(r.effect.element);eq(r.effect.pct,25);eq(r.effect.rounds,3)}}
eq(p.newEntries.length,19);eq([...el].sort(),['arkan','blitz','blut','erde','feuer','frost','leere','licht','natur','schatten','wind']);eq(p.reuse.map(r=>r.id),['krafttrank']);eq(g.IT.manatrank.use.mana,4);ok(g.IT.heiltrank.use.heal);ok(g.IT.grheiltrank.use.heal);
console.log(JSON.stringify({checks,proposedIds:ids.size,resistanceVariants:el.size,scope:'candidate data and actual native registry/materials; no runtime claim'}));
