'use strict';
// R9.3.5: exercise the production preview renderer and saved-state protection.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const host=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function section(start,end){
 const a=host.indexOf(start),b=host.indexOf(end,a);
 assert.ok(a>=0&&b>a,'missing production section '+start);
 return host.slice(a,b);
}
const preview=section('function vcShopPreview(i)','const DISPRICE=');
assert.match(preview,/function vcShopPreview\(i\)/);
const createPreview=new Function('vcTradeOpen','shopModal','shopStock','S','priceOf','H','IT','globalThis','RAR','esc','itemName','KINDN','vcShopPic','itemLines','M','fm',
 preview+';return vcShopPreview');
let checks=0;
function test(name,options,verify){
 const opt={allowed:false,missingRC:false,cu:500,price:120,rc11:true,tradeOpen:true,stock:true, ...options};
 const item={uid:'offer-a',def:opt.rc11?'IX-A04':'normal',rar:0,tags:[]};
 const defs={'IX-A04':{rc11:true,k:'werkzeug',tags:[]},normal:{rc11:false,k:'werkzeug',tags:[]}};
 const view=createPreview(
  ()=>opt.tradeOpen,()=>'<h2>SHOP_FALLBACK</h2>',
  ()=>opt.stock?[item]:[],{loc:'guild'},()=>opt.price,()=>({cu:opt.cu}),
  defs,{VC_RC11:opt.missingRC?undefined:{canAcquire:()=>opt.allowed}},
  [['Normal','#eee']],x=>String(x),()=> 'Item', {werkzeug:'Werkzeug'},
  ()=>'<figure>ICON</figure>',()=>[],()=>({}),x=>String(x));
 const html=view(0);
 verify(html);
 console.log('PASS '+name);checks++;
}
const buyButton=html=>html.match(/<button[^>]*data-a="buy"[^>]*>/)?.[0]||'';
test('RC11 blocked visibly',{},html=>{assert.match(html,/Erwerbsvoraussetzungen nicht erfüllt/);assert.match(buyButton(html),/\bdisabled\b/)});
test('RC11 module missing fails closed',{missingRC:true},html=>assert.match(buyButton(html),/\bdisabled\b/));
test('RC11 explicitly released',{allowed:true},html=>{assert.doesNotMatch(buyButton(html),/\bdisabled\b/);assert.match(html,/Nach Kauf: 380/)});
test('RC11 insufficient funds',{allowed:true,cu:119},html=>{assert.match(html,/Nicht genügend Geld/);assert.match(buyButton(html),/\bdisabled\b/)});
test('regular item independent from RC11',{rc11:false,missingRC:true},html=>assert.doesNotMatch(buyButton(html),/\bdisabled\b/));
test('stale preview no stock',{stock:false},html=>assert.match(html,/SHOP_FALLBACK/));
test('unavailable merchant',{tradeOpen:false},html=>assert.match(html,/SHOP_FALLBACK/));

// Production saveGuard is a last-write protection, not an atomic multi-tab lock.
const guard=section('function saveGuard(key)','function snapshot()');
const createGuard=new Function('localStorage','S','U','toast',guard+';return saveGuard');
function guarded(revision,remoteRevision,runMatch=true){
 const state={persist:{run_id:'session-A',revision}},ui={},messages=[];
 const remote={persist:{run_id:runMatch?'session-A':'session-B',revision:remoteRevision}};
 const fn=createGuard({getItem:()=>JSON.stringify(remote)},state,ui,s=>messages.push(s));
 return {result:fn('save-slot'),messages,ui};
}
assert.equal(guarded(2,3).result,true);
assert.equal(guarded(3,3).result,false);
assert.equal(guarded(4,3).result,false);
assert.equal(guarded(2,9,false).result,false);
console.log('PASS saved-state newer revision blocked');checks++;
console.log('PASS equal revision allowed (not an atomic tab lock)');checks++;
console.log('PASS older revision allowed');checks++;
console.log('PASS different run ID not blocked');checks++;
console.log(checks+' preview and save-guard assertions passed');
