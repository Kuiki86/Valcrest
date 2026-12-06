'use strict';
// R9.5 main preservation contract. Main-based release candidate must keep
// the newer UI/inventory behaviors AND the backported browser save guard.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
let passed=0;
function check(name,fn){fn();passed++;console.log('PASS '+name)}
function hasAll(name,words){check(name,()=>words.forEach(w=>assert.ok(src.includes(w),'missing '+w)))}
hasAll('new main inventory placement/synergy preview',[
 'function vcSynergyPreview(', 'vc-synergy-target', 'vc-place-blocked',
 'vc-synergy-star', 'vcInvFold', 'data-vc-fold="ground"'
]);
hasAll('latest main navigation and inventory presentation',[
 'VC_ACTION_ICONS', 'vc-nav-icon', 'vc-inv-fold',
 'inventory_slot_empty.webp', 'inventory_slot_synergy.webp'
]);
hasAll('new UI plus RC11 shop/craft capabilities',[
 'function vcShopPreview(', 'function vcRecipeModal(', 'case \'buy\':',
 'VC_RC11?.canAcquire', 'data/rc11-item-assets.js'
]);
hasAll('R9.4 same-origin cross-tab save safety',[
 'function vcSaveFork(', 'function vcSaveBaseline(',
 'navigator.locks.request(', 'vcSaveFork(key)||saveGuard(key)',
 'vcSaveCommitted(key,json)'
]);
hasAll('deliberate save loads rebase conflict tracking',[
 'vcSaveBases.delete(lkey(U.slot||1));migrate();',
 'function migrate(){persistMigrate();geoKnowledgeSync();vcSaveBaseline('
]);
check('all main-only image assets still available',()=>{
 for(const basename of ['inventory_slot_empty.webp','inventory_slot_synergy.webp']){
  const p=path.join(root,'assets','ui_v2',basename);
  const bytes=fs.readFileSync(p);
  assert.equal(bytes.toString('ascii',0,4),'RIFF',basename);
  assert.equal(bytes.toString('ascii',8,12),'WEBP',basename);
 }
});
console.log(passed+' main-preservation release gate checks passed');
