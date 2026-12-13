'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const registry=require('../data/locations/registry.json'),api=require('../data/locations/dm-context.js');
const ids=registry.locations.map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
const p=(district,text='',mature=false)=>api.prompt({district,text,mature});
assert(!p('gildenring','Die Goldene Ratte',true).includes('GIL-053'));
assert(!p('gildenring','Die Goldene Ratte').includes('GIL-053'));
assert(api.select({district:'gildenring',mature:true,state:api.syncState({}, {casinoKnown:true}),text:'GIL-053'}).some(x=>x.id==='GIL-053'));
assert(!p('arkanum','See der sieben Siegel',true).includes('Katakomben'));
assert(p('arkanum','See der sieben Siegel').includes('30 Meter'));
assert(!p('hafen','Zur Roten Laterne').includes('HAF-001'));
assert(p('hafen','Zur Roten Laterne',true).includes('HAF-001'));
assert(!p('gildenring','Midnight Obscura',true).includes('GIL-042'));
assert(api.prompt({district:'gildenring',text:'Midnight Obscura',activeEvents:['GIL-042']}).includes('GIL-042'));
for(const d of registry.districts){const selected=api.select({district:d.id,mature:true});assert(selected.length<=12);for(const x of selected){const row=registry.locations.find(y=>y.id===x.id);assert.equal(row.district,d.id);assert.equal(row.visibility,'public');}}
assert.equal(p('invalid'),'');
const html=require('./helpers/game-source.cjs').html();
assert(html.includes('src="data/locations/dm-context.js"'));
const buildPrompt=html.match(/function buildPrompt\(a\)\{[^\n]*/)?.[0] || '';
assert(buildPrompt.includes('+vioDM(a)+geoLocationDM(a)+gCombat2NarrativeDM(a)'));
assert.equal(buildPrompt.split('geoLocationDM(a)').length-1,1,'Ortskontext genau einmal pro Prompt');
assert(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').includes('data/locations/dm-context.js'));
console.log('Location context tests passed');

for(const x of registry.locations.filter(x=>x.access?.house)){assert(api.select({district:x.district,house:x.access.house}).some(y=>y.id===x.id));assert(!api.select({district:x.district,text:x.id}).some(y=>y.id===x.id));}
assert(api.select({district:'arkanum',state:{discovered:['ARK-042']}}).some(x=>x.id==='ARK-042'));
assert(!api.select({district:'arkanum',text:'ARK-042'}).some(x=>x.id==='ARK-042'));
assert(api.select({district:'arkanum',state:{granted:['ARK-009']}}).some(x=>x.id==='ARK-009'));
assert(!api.select({district:'arkanum',state:{granted:['ARK-042']}}).some(x=>x.id==='ARK-042'));
assert(api.select({district:'arkanum',state:{blocked:['ARK-001']},text:'ARK-001'}).find(x=>x.id==='ARK-001').blocked);
assert(!api.select({district:'tempel',state:{discovered:['KIR-002']}}).some(x=>x.id==='KIR-002'));

const synced=api.syncState({}, {war:true,bowlOpened:true});
assert(synced.blocked.includes('GOS-043'));assert(synced.blocked.includes('TIE-027'));assert(synced.discovered.includes('TIE-027'));
assert.deepEqual(api.syncState(synced,{war:true,bowlOpened:true}),synced);
assert(!api.syncState({}, {bowlOpened:'true'}).discovered.length);
assert(!api.syncState({}, {war:true}).discovered.length);
assert(api.select({district:'tiefe',state:synced,text:'TIE-027'}).find(x=>x.id==='TIE-027').blocked);
assert(html.includes('function save(){geoKnowledgeSync();'));assert(html.includes('function migrate(){persistMigrate();geoKnowledgeSync();'));

{
const reveal=require('../data/locations/map-reveal.js');
const adult={district:'hafen',mature:true};
assert.equal(reveal.recordVisit({},'HAF-001',adult)['HAF-001'],'visited');
assert.equal(reveal.recordVisit({},'HAF-001',{district:'hafen'})['HAF-001'],undefined);
assert.equal(reveal.recordVisit({},'TIE-027',{district:'tiefe',mature:true})['TIE-027'],undefined);
assert.equal(reveal.districtSummary({'HAF-001':'rumored'},adult).hafen.rumored,1);
}

assert(!registry.locations.some(x=>/^GIL-0(4[3-9]|5[0-2])$/.test(x.id)));
assert(!api.syncState({}, {casinoKnown:'true'}).discovered.includes('GIL-053'));
assert(!api.select({district:'gildenring',state:api.syncState({}, {casinoKnown:true})}).some(x=>x.id==='GIL-053'));

{
 const base={district:'arkanum',kind:'free',mapDiscovery:{'ARK-013':'visited'}};
 const select=(text,extra={})=>api.selectDemand({...base,text,...extra});
 assert.deepEqual(select('Ich trinke einen Heiltrank'),[]);
 assert.deepEqual(select('Ich schlafe'),[]);
 assert.deepEqual(select('Ich greife an',{kind:'combat'}),[]);
 const libraries=select('Ich suche eine Bibliothek');
 assert(libraries.length>0&&libraries.length<=4);
 assert.equal(libraries.find(x=>x.id==='ARK-013').k,1);
 assert(libraries.some(x=>x.k===0));
 assert(!select('ARK-042').length);
 assert(!select('ARK-042',{mapDiscovery:{'ARK-042':'visited'}}).length);
 assert.equal(select('ARK-042',{state:{discovered:['ARK-042']},mapDiscovery:{'ARK-042':'discovered'}})[0].k,1);
 assert.equal(select('ARK-013',{state:{blocked:['ARK-013']}})[0].b,1);
 assert.equal(api.promptDemand({...base,text:'Ich schlafe'}),'');
 assert(html.includes('api.promptDemand({district:S.loc,kind:a?.kind'));
}

{
 const s=(text,extra={})=>api.selectDemand({district:'arkanum',kind:'free',text,...extra});
 for(const q of ['Ich lese Bücher','Ich repariere meine Werkstatt','Ich kaufe einen Heiltrank','Ich schlafe']) assert.equal(s(q).length,0);
 assert.equal(s('Ich erkunde die Stadt').length,4);
 for(const l of registry.locations){const ctx={district:l.district,kind:'free',text:l.id,mature:true,mapDiscovery:{[l.id]:'visited'}};const found=api.selectDemand(ctx).some(x=>x.id===l.id&&x.k===1);assert.equal(found,l.visibility==='public'&&l.revealMode!=='event',l.id);}
}

require('./map-projection.cjs');
