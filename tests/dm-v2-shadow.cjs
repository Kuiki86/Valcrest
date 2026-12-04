const assert=require('node:assert/strict');
const fs=require('node:fs');
const {inspect,create}=require('../data/dm-v2-shadow.js');
const base={narration:'Du siehst dich um.',options:[],safe:false};
assert.deepEqual(inspect(base,{}),[]);
assert.deepEqual(inspect(null,{}),['format']);
const cases=[
 [{...base,geld:{kupfer:2}},{kind:'work'},'work_payment_review'],
 [{...base,combat:{}},{kind:'combatEnd'},'post_combat_review'],
 [{...base,szene_abgeschlossen:'a'},{},'scene_completion_review'],
 [{...base,npcs:[{name:'Meister Brann'}]},{npcs:['Brann']},'npc_alias_review'],
 [{...base,npcs:[{name:'Brann'},{name:'brann'}]},{npcs:['Brann']},'npc_duplicate'],
 [{...base,npcs:[{name:'Neue Figur'}]},{npcs:['Brann']},'npc_new_review'],
 [{...base,check:{}},{kind:'free',spellCount:0,mana:0},'zero_magic_check_review'],
 [{...base,loot:[{}]},{},'indirect_effect_review'],
 [{...base,gold:1,time:1},{},'legacy_gold'],
 [{narration:'Du wartest.'},{},'safe_omission']
];
const m=create();
for(const [r,c,flag] of cases){
 const before=JSON.stringify([r,c]);assert(m.observe(r,c).includes(flag));assert.equal(JSON.stringify([r,c]),before);
}
assert.equal(m.summary().count,cases.length);const summary=m.summary();summary.totals.fake=10;assert(!m.summary().totals.fake);
m.reset();assert.equal(m.summary().count,0);
const html=fs.readFileSync('index.html','utf8');
assert.equal(html.split('<script src="data/dm-v2-shadow.js"></script>').length,2);
assert.equal(html.split('let j=res.j;dmV2ShadowObserve(j,a);').length,2);
assert(html.includes("localStorage.getItem('valcrest.dmV2.shadow')!=='1'"));
console.log('Shadow diagnostics unit tests and static wiring assertions passed. No live engine replay or model calls.');
