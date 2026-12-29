'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../..'));
const h=require(path.join(root,'tests/helpers/host.cjs')),g=h.load(['IT','MATS']);
const p=require('./potion-expansion.json'); const ids=new Set(),el=new Set();let checks=0;
function ok(v,msg){assert.ok(v,msg);checks++}function eq(a,b){assert.deepEqual(a,b);checks++}
for(const r of p.newEntries){ok(!ids.has(r.id));ids.add(r.id);ok(!g.IT[r.id],r.id+' unexpectedly registered before the design gate');eq(r.shape,[[0,0]]);eq(r.tags,['Trank']);eq(r.recipe.profession,'Alchemist');ok(r.minCraftLevel>=1&&r.minCraftLevel<=5);ok(r.priceV>0);for(const [id,n] of Object.entries(r.recipe.materials)){ok(g.MATS[id],id);ok(Number.isInteger(n)&&n>0)};ok(r.anchor&&r.rule&&r.art);eq(r.release,{registered:false,shop:false,craft:false,npcLoot:false});if(r.effect.kind==='elementResistance'){ok(!el.has(r.effect.element));el.add(r.effect.element);eq(r.effect.pct,25);eq(r.effect.rounds,3)}}
eq(p.newEntries.length,19);eq([...el].sort(),['arkan','blitz','blut','erde','feuer','frost','leere','licht','natur','schatten','wind']);eq(p.reuse.map(r=>r.id),['krafttrank']);eq(g.IT.manatrank.use.mana,4);ok(g.IT.heiltrank.use.heal);ok(g.IT.grheiltrank.use.heal);
console.log(JSON.stringify({checks,proposedIds:ids.size,resistanceVariants:el.size,scope:'candidate data and actual native registry/materials; no runtime claim'}));
// Real, identity-pinned WebP assets; distinct content; still no item/loot activation.
const fs=require('node:fs'),crypto=require('node:crypto'),manifest=require('./potion-art-manifest.json');
const shas=new Set();function webpSize(b){assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');let at=12;while(at+8<=b.length){const tag=b.toString('ascii',at,at+4),n=b.readUInt32LE(at+4),o=at+8;if(tag==='VP8 '){assert.deepEqual([...b.subarray(o+3,o+6)],[0x9d,1,0x2a]);return [b.readUInt16LE(o+6)&0x3fff,b.readUInt16LE(o+8)&0x3fff]}if(tag==='VP8X')return [1+b.readUIntLE(o+4,3),1+b.readUIntLE(o+7,3)];if(tag==='VP8L'){assert.equal(b[o],0x2f);const bits=b.readUInt32LE(o+1);return [1+(bits&0x3fff),1+((bits>>>14)&0x3fff)]}at=o+n+(n%2)}throw Error('Missing WebP image chunk')}
eq(manifest.count,20);eq(manifest.assets.length,20);
for(const r of [...p.newEntries,...p.reuse]){const a=r.asset;eq(a.path,'assets/items/npc-equipment/item_'+r.id+'.webp');const b=fs.readFileSync(path.join(root,a.path));eq(webpSize(b),[384,384]);eq(crypto.createHash('sha256').update(b).digest('hex'),a.sha256);ok(!shas.has(a.sha256));shas.add(a.sha256);eq(manifest.assets.find(m=>m.id===r.id),{id:r.id,...a})}
console.log(JSON.stringify({checks,art:shas.size,scope:'candidate data, native material/registry gates, identity-pinned 384x384 WebP assets; no runtime claim'}));
