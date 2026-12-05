'use strict';
// UI 2.0 / RC11 compatibility contract. Proves required features survive integration,
// not a full three-way semantic merge or browser end-to-end session.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const host=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let passed=0;
const check=(name,fn)=>{fn();passed++;console.log('PASS '+name)};
const must=(name,fragments)=>check(name,()=>{for(const fragment of fragments)assert.ok(host.includes(fragment),'Missing '+fragment)});
must('UI 2.0 merchant navigation',["function shopModal()","function vcShopPreview(","function vcShopService(","case 'vcShopPreview':","case 'vcShopSort':","case 'vcShopAffordable':"]);
must('UI 2.0 inventory',["vc-inventory-layout","function invView()","function vcOwnedItemModal(","case 'vcItemDetails':"]);
must('UI 2.0 crafting',["function vcCraftProfMilestones(","case 'vcCraftReady':","case 'vcCraftMatMode':"]);
must('UI 2.0 core visual assets',["assets/ui_v2/","vc-shop-grid","vc-shop-preview"]);
must('RC11 merchant and loot',["function rc11RegisterCandidates(","function rc11AcquisitionPick(","function shopStock(","function rollLoot(","VC_RC11?.canAcquire"]);
must('RC11 transaction commit guards',["const purchaseLoc=S.loc","S.loc!==purchaseLoc||!vcTradeOpen()","String(it.uid)!==ds.uid","priceOf(it)!==Number(ds.price)","H().cu<priceOf(it)"]);
must('RC11 images wired to host',["data/rc11-item-assets.js","VC_RC11_ASSETS?.itemPath","itemPic(a.def)","itemPic(it.def)"]);
console.log(passed+' UI 2.0 and RC11 coexistence checks passed');
