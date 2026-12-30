'use strict';
// R9.3.3 — execute the actual merchant action extracted from index.html, not a copied implementation.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const html=require('./helpers/game-source.cjs').html();
const rules=fs.readFileSync(path.join(__dirname,'..','data','rc11-rules.js'),'utf8');
const scope={};new Function('window',rules)(scope);
const R=scope.VC_RC11;
assert.ok(R&&typeof R.canAcquire==='function','RC11 rules must be loaded');
// Keep the production action between its two adjacent switch labels.
const start=html.indexOf("case 'buy':{");
const stop=html.indexOf("case 'buyCore':",start);
assert.ok(start>0&&stop>start,'production merchant buy action not found');
const action=html.slice(start,stop);
const preview=html.slice(html.indexOf('function vcShopPreview('),html.indexOf('const DISPRICE=',html.indexOf('function vcShopPreview(')));
assert.match(preview,/VC_RC11\?\.canAcquire\(it\.def\)/,'preview RC11 gate');
assert.match(preview,/!allowed\|\|h\.cu<p\?'disabled'/,'preview must disable blocked purchases');
assert.match(action,/VC_RC11\?\.canAcquire\(it\.def\)/,'host RC11 gate');
assert.match(action,/String\(it\.uid\)!==ds\.uid/,'identity gate');
assert.match(action,/priceOf\(it\)!==Number\(ds\.price\)/,'stale price gate');
assert.match(action,/H\(\)\.cu<priceOf\(it\)/,'funds gate');
assert.match(action,/S\.loc!==purchaseLoc\|\|!vcTradeOpen\(\)/,'revalidate location and merchant inside tx');

const run=new Function('ds','state','globalThis','vcTradeOpen','txUI','shopStock','S','IT','priceOf','H','toast','modal','shopModal','save','render','itemName','vcBagBonus','vcBagSlots','vcBagEquip','autoPlace','rc39OfferBought',
 "switch('buy'){"+action+"}");
// No mocked purchase implementation: run executes the actual production switch case.
let count=0;
function test(name,options,expected){
 const stock=[{uid:'offer-1',def:'IX-A04',price:120}],items=[],hero={cu:500};
 let saves=0,renders=0,transactions=0,notifications=[],modalCount=0;
 const opt={allowed:false,tradeOpen:true,uid:'offer-1',price:120,cu:500,delay:false,moveLocation:false,closeDuringTx:false,...options};
 hero.cu=opt.cu;
 const it={...stock[0],def:opt.def||stock[0].def};
 stock[0]=it;
 const S={loc:'market',inv:{items},...(opt.offers?{rc11Narrative:{offers:[{uid:'offer-1'}]}}:{})};
 const IT={'IX-A04':{rc11:true},ordinary:{rc11:false}};
 const ds={i:'0',uid:opt.uid,price:String(opt.price)};
 const globals={VC_RC11:opt.missingRC?undefined:{canAcquire:()=>opt.allowed}};
 const bagBonus=new Function('return '+html.match(/const vcBagBonus=(.*?);/)[1])();
 const slots=Array.from({length:opt.slots||0},()=>({def:'rucksack'}));
 let pending=null,open=opt.tradeOpen;const offerBought=[];
 const txUI=(key,identity,cb)=>{transactions++;if(opt.delay)pending=cb;else cb()};
 run(ds,{},globals,()=>open,txUI,()=>stock,S,IT,x=>x.price,()=>hero,
  x=>notifications.push(x),()=>{modalCount++},()=>'',()=>{saves++},()=>{renders++},x=>x.def,bagBonus,()=>slots,x=>{slots.push(x);return true},x=>{if(bagBonus(x))slots.push(x);else x.placed=true;return true},x=>offerBought.push(x));
 if(pending){if(opt.moveLocation)S.loc='different-market';if(opt.closeDuringTx)open=false;pending()}
 const bought=items.length===1;
 assert.equal(bought,expected,name+' acquisition result');
 assert.equal(slots.length,(opt.slots||0)+(expected&&bagBonus(it)?1:0),name+' bag slot count');
 assert.equal(hero.cu,expected?opt.cu-120:opt.cu,name+' money unchanged on rejected sale');
 assert.equal(stock.length,expected?0:1,name+' stock unchanged on rejected sale');
 assert.equal(saves,expected?1:0,name+' save count');
 assert.equal(renders,expected?1:0,name+' render count');
 assert.equal(transactions,opt.tradeOpen?1:0,name+' transaction wrapper');
 // RC39-Zweitangebot wird nur nach tatsächlichem Kauf und genau mit dem gekauften Exemplar fortgeschrieben.
 assert.deepEqual(offerBought,expected&&opt.offers?[it]:[],name+' offer follow-up only after purchase with stored offer');
 count++;console.log('PASS '+name);
}
test('RC11 forbidden acquisition',{allowed:false},false);
test('RC11 missing rules fail closed',{missingRC:true},false);
test('RC11 allowed acquisition',{allowed:true},true);
test('RC39 stored offer follows purchase',{allowed:true,offers:true},true);
test('RC39 stored offer untouched by rejected sale',{allowed:false,offers:true},false);
test('stale offer identity',{allowed:true,uid:'stale'},false);
test('stale price',{allowed:true,price:119},false);
test('insufficient funds',{allowed:true,cu:119},false);
test('merchant unavailable',{allowed:true,tradeOpen:false},false);
test('ordinary item unaffected',{def:'ordinary',missingRC:true},true);
test('merchant closes while transaction pending',{allowed:true,delay:true,closeDuringTx:true},false);
test('player changes location while transaction pending',{allowed:true,delay:true,moveLocation:true},false);
test('bag auto equips',{def:'rucksack',slots:2},true);
test('fourth bag rejected',{def:'guerteltasche',slots:3},false);
// Verify the independent release allowlist and all remaining locked items.
const {sortedIds}=require('./rc11-release-fixtures.cjs');
assert.deepEqual(R.ids.filter(id=>R.canAcquire(id)).sort(),sortedIds);
for(const id of ['IX-A04','IX-B23','IX-B04'])assert.equal(R.canAcquire(id),true);
assert.equal(R.canAcquire('IX-B05'),false);
console.log(count+' merchant action regressions passed');
