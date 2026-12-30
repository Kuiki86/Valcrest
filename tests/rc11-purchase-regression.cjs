'use strict';
/* R9.3.4: executable buyer contract regression against the REAL embedded host code.
 * Runs without browser, external dependencies or live transactions.
 * node tests/rc11-purchase-regression.cjs
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const host=require('./helpers/game-source.cjs').html();
const rules=fs.readFileSync(path.join(__dirname,'..','data','rc11-rules.js'),'utf8');
const rcRoot={};
new Function('window',rules)(rcRoot);
const realRC=rcRoot.VC_RC11;
assert.ok(realRC && typeof realRC.canAcquire==='function');
const buyLine=host.match(/^\s*case 'buy':\{[^\r\n]+/m)?.[0];
assert.ok(buyLine,'Host buy action missing');
const buyCoreLine=host.match(/^\s*case 'buyCore':/m)?.[0];
assert.ok(buyCoreLine,'Host buyCore action missing');
const previewLine=host.match(/^function vcShopPreview\(i\)\{[^\r\n]+/m)?.[0];
assert.ok(previewLine,'Host shop preview missing');
let count=0;
function test(label,fn){fn();count++;console.log('PASS '+label)}
function setup({rc11=true,allowed=true,open=true,money=500,price=100,quoted=100,uid='u1',requestedUid='u1',index='0',validItem=true,deferred=false}={}){
 const item={uid,def:rc11?'IX-A04':'plain',rar:0,aff:[],tags:[],paid:0};
 const stock=validItem?[item]:[];
 const hero={cu:money};
 const S={loc:'market',inv:{items:[]}};
 const IT={'IX-A04':{rc11:true,k:'werkzeug',tags:[]},plain:{k:'werkzeug',tags:[]}};
 const events={saved:0,rendered:0,transaction:0,notices:[],modal:[],offerBought:[]};
 const ds={i:index,uid:requestedUid,price:String(quoted)};
 const globalThis={VC_RC11:{canAcquire(id){assert.equal(id,'IX-A04');return allowed}}};
 let available=open; const shopStock=()=>stock,priceOf=()=>price,H=()=>hero,vcTradeOpen=()=>available;
 const txUI=(name,payload,callback)=>{events.transaction++;assert.equal(name,'buy');if(deferred)events.pending=callback;else callback()};
 const toast=t=>events.notices.push(t),modal=m=>events.modal.push(m),shopModal=()=>'<shop/>';
 const save=()=>events.saved++,render=()=>events.rendered++,itemName=()=> 'Testgegenstand';
 const vcBagBonus=new Function('return '+host.match(/const vcBagBonus=(.*?);/)[1])();
 const slots=[];const vcBagSlots=()=>slots,vcBagEquip=it=>{slots.push(it);return true},autoPlace=it=>vcBagBonus(it)?vcBagEquip(it):(it.placed=true);const rc39OfferBought=it=>events.offerBought.push(it);
 const deps={ds,globalThis,S,IT,shopStock,priceOf,H,vcTradeOpen,txUI,toast,modal,shopModal,save,render,itemName,vcBagBonus,vcBagSlots,vcBagEquip,autoPlace,rc39OfferBought};
 const names=Object.keys(deps);
 const buy=new Function(...names,'switch("buy"){'+buyLine+'}');
 const invoke=()=>buy(...Object.values(deps));
 return {invoke,hero,S,stock,item,events,globalThis,IT,priceOf,H,vcTradeOpen,shopStock,close:()=>{available=false}};
}
test('Real catalog matches independent release allowlist',()=>{const {sortedIds}=require('./rc11-release-fixtures.cjs');assert.deepEqual(realRC.ids.filter(id=>realRC.canAcquire(id)).sort(),sortedIds);for(const id of realRC.ids.filter(id=>!sortedIds.includes(id)))assert.equal(realRC.canAcquire(id),false)});
test('Allowed RC11 purchase performs exactly one transfer',()=>{
 const x=setup();x.invoke();assert.equal(x.hero.cu,400);assert.equal(x.S.inv.items[0],x.item);assert.equal(x.stock.length,0);assert.equal(x.events.saved,1);assert.equal(x.events.rendered,1);assert.deepEqual(x.events.offerBought,[],'ohne gespeichertes Angebot keine Nachprüfung');
});
test('Stored RC39 offer is followed up with exactly the bought item',()=>{
 const x=setup();x.S.rc11Narrative={offers:[{uid:x.item.uid}]};x.invoke();assert.equal(x.hero.cu,400);assert.deepEqual(x.events.offerBought,[x.item]);
});
test('Disallowed RC11 purchase blocked by host despite direct forged action',()=>{
 const x=setup({allowed:false});x.invoke();assert.equal(x.hero.cu,500);assert.equal(x.stock.length,1);assert.equal(x.S.inv.items.length,0);assert.equal(x.events.saved,0);assert.deepEqual(x.events.offerBought,[],'kein Zweitangebot ohne Kauf');
});
test('Absent RC11 resolver fails closed',()=>{
 const x=setup();delete x.globalThis.VC_RC11;x.invoke();assert.equal(x.hero.cu,500);assert.equal(x.S.inv.items.length,0);
});
test('Insufficient funds blocks purchase',()=>{
 const x=setup({money:99});x.invoke();assert.equal(x.hero.cu,99);assert.equal(x.S.inv.items.length,0);
});
test('Price changes block stale offers',()=>{
 const x=setup({quoted:99});x.invoke();assert.equal(x.hero.cu,500);assert.equal(x.S.inv.items.length,0);
});
test('UID changes block stale offers',()=>{
 const x=setup({requestedUid:'old'});x.invoke();assert.equal(x.hero.cu,500);assert.equal(x.S.inv.items.length,0);
});
test('Removed offer cannot be purchased',()=>{
 const x=setup({validItem:false});x.invoke();assert.equal(x.hero.cu,500);assert.equal(x.S.inv.items.length,0);
});
test('Closed dealer does not begin a transaction',()=>{
 const x=setup({open:false});x.invoke();assert.equal(x.events.transaction,0);assert.equal(x.S.inv.items.length,0);
});
test('Legacy non-RC11 purchase independent of resolver',()=>{
 const x=setup({rc11:false,allowed:false});delete x.globalThis.VC_RC11;x.invoke();assert.equal(x.hero.cu,400);assert.equal(x.S.inv.items.length,1);
});
test('Repeated old action is rejected and does not double debit',()=>{
 const x=setup();x.invoke();x.invoke();assert.equal(x.hero.cu,400);assert.equal(x.S.inv.items.length,1);assert.equal(x.events.saved,1);x.S.rc11Narrative={offers:[{uid:'x'}]};x.invoke();assert.equal(x.events.offerBought.length,0,'wiederholte alte Aktion löst keine Nachprüfung aus');
});
test('Location changes before commit reject the pending transaction',()=>{const x=setup({deferred:true});x.invoke();x.S.loc='elsewhere';x.events.pending();assert.equal(x.hero.cu,500);assert.equal(x.stock.length,1);assert.equal(x.S.inv.items.length,0);assert.equal(x.events.saved,0);});
test('Dealer closes before commit reject the pending transaction',()=>{const x=setup({deferred:true});x.invoke();x.close();x.events.pending();assert.equal(x.hero.cu,500);assert.equal(x.stock.length,1);assert.equal(x.events.saved,0);});
test('Permission revoked before commit rejects purchase',()=>{const x=setup({deferred:true});x.invoke();x.globalThis.VC_RC11.canAcquire=()=>false;x.events.pending();assert.equal(x.hero.cu,500);assert.equal(x.stock.length,1);assert.equal(x.events.saved,0);});
function preview({allowed=true,money=500,open=true}={}){
 const x=setup({allowed,money,open});
 const deps={globalThis:x.globalThis,S:x.S,IT:x.IT,shopStock:x.shopStock,vcTradeOpen:x.vcTradeOpen,priceOf:x.priceOf,H:x.H,
  shopModal:()=>'<shop/>',RAR:[['Gewöhnlich','#fff']],KINDN:{werkzeug:'Werkzeug'},esc:String,fm:String,
  itemName:()=> 'Testgegenstand',itemLines:()=>[],M:()=>({}),vcShopPic:()=>'<pic/>'};
 const names=Object.keys(deps);
 const fn=new Function(...names,previewLine+';return vcShopPreview');
 return fn(...Object.values(deps))(0);
}
test('Preview disallows RC11 without displaying executable buy button',()=>{
 const s=preview({allowed:false});assert.match(s,/Erwerbsvoraussetzungen nicht erfüllt/);assert.match(s,/data-a="buy"[^>]*disabled/);
});
test('Preview disallows insufficient funds',()=>assert.match(preview({money:0}),/data-a="buy"[^>]*disabled/));
test('Preview allows valid transaction',()=>assert.doesNotMatch(preview(),/data-a="buy"[^>]*disabled/));
test('Preview returns to shop if dealer closed',()=>assert.equal(preview({open:false}),'<shop/>'));
console.log(count+' RC11 purchase regression tests passed');
