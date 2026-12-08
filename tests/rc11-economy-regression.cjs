'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8');
const host=fs.readFileSync(path.join(root,'index.html'),'utf8');
const {candidates,routed,questOnly,ids,sortedIds,shopIds,lootIds}=require('./rc11-release-fixtures.cjs');
function load(src){const scope={};vm.runInNewContext(src,scope,{filename:'rc11-rules.js'});return scope.VC_RC11}
const original=load(source);
let count=0;
function test(name,fn){fn();count++;console.log('PASS '+name)}
test('only explicitly approved candidates released in production',()=>{
 assert.equal(original.ids.length,107);
 assert.deepEqual(Array.from(original.ids.filter(id=>original.canAcquire(id))).sort(),sortedIds);
 for(const cfg of candidates){const d=original.get(cfg.id);assert.equal(d.priceCopper,cfg.price);assert.equal(d.rarityIndex,cfg.rarity);assert.equal(d.acquisitionEnabled,true)}
});
test('legendary quest items never reach merchants or random loot',()=>{
 for(const id of questOnly){assert.equal(original.isQuestExclusive(id),true,id);for(const shop of ['markt','waffen','arkan','hextech','ruestung','natur','schwarz'])assert.equal(original.acquisitionCandidates({channel:'shop',shop,registered:[id]}).length,0,id+' '+shop);for(const type of ['waffe','werkzeug','ruestung','beliebig'])assert.equal(original.acquisitionCandidates({channel:'loot',type,rarity:4,tier:'boss',registered:[id]}).length,0,id+' '+type)}
});
test('production routes admit only twenty released items',()=>{
 for(const cfg of routed){
  if(!cfg.shops.length){assert.deepEqual(['markt','waffen','arkan','hextech','ruestung','natur','schwarz'].flatMap(shop=>Array.from(original.acquisitionCandidates({channel:'shop',shop,registered:[cfg.id]}))),[],cfg.id+' loot only');assert.deepEqual(Array.from(original.acquisitionCandidates({channel:'loot',type:cfg.loot,rarity:4,tier:'boss',registered:ids})).sort(),lootIds(cfg.loot));continue;}
  assert.deepEqual(Array.from(original.acquisitionCandidates({channel:'shop',shop:cfg.shops[0],registered:ids})).sort(),shopIds(cfg.shops[0]));
  assert.deepEqual(Array.from(original.acquisitionCandidates({channel:'loot',type:cfg.loot,rarity:4,tier:'boss',registered:ids})).sort(),lootIds(cfg.loot));
  assert.equal(original.acquisitionPick({channel:'shop',shop:cfg.shops[0],registered:ids},()=>0),cfg.shops[0]==='hextech'?'IX-A12':cfg.shops[0]==='ruestung'?'IX-B14':cfg.shops[0]==='natur'?'IX-D04':'IX-B19');
 }
});
// All approved candidates are already enabled; do not mutate source text.
const R=original;
test('catalog contains only twenty configured IDs',()=>{
 for(const id of original.ids)assert.equal(R.canAcquire(id),ids.includes(id),id);
});
test('shop routing enforces merchant type and registration',()=>{
 for(const cfg of routed){
  if(!cfg.shops.length)continue;
  const pool=R.acquisitionCandidates({channel:'shop',shop:cfg.shops[0],registered:[cfg.id]});
  assert.equal(pool.length,1);assert.equal(pool[0],cfg.id);
  assert.equal(R.acquisitionCandidates({channel:'shop',shop:'markt',registered:[cfg.id]}).length,0);
  assert.equal(R.acquisitionCandidates({channel:'shop',shop:cfg.shops[0],registered:[]}).length,0);
 }
});
test('loot rarity and enemy rank restrictions do not leak',()=>{
 for(const cfg of routed){
  const ctx={channel:'loot',type:cfg.loot,rarity:cfg.rarity,tier:cfg.tier,registered:[cfg.id]};
  assert.equal(R.acquisitionCandidates(ctx)[0],cfg.id,cfg.id);
  assert.equal(R.acquisitionCandidates({...ctx,rarity:cfg.rarity-1}).length,0,cfg.id+' rarity');
  assert.equal(R.acquisitionCandidates({...ctx,type:'trank'}).length,0,cfg.id+' type');
  if(cfg.rarity>=3)assert.equal(R.acquisitionCandidates({...ctx,tier:'normal'}).length,0,cfg.id+' rank');
  if(cfg.rarity>=4)assert.equal(R.acquisitionCandidates({...ctx,tier:'elite'}).length,0,cfg.id+' elite');
 }
});
const a=host.indexOf('function rc11RegisterCandidates()');
const b=host.indexOf('const POOLS=',a);
assert.ok(a>=0&&b>a,'registration code missing');
const IT={};
new Function('IT','globalThis',host.slice(a,b))(IT,{VC_RC11:original});
test('runtime definitions inherit canonical rarity and copper prices',()=>{
 for(const cfg of routed){
  const d=IT[cfg.id];
  assert.ok(d&&d.rc11&&d.fixed,cfg.id);
  assert.equal(d.fr,cfg.rarity,cfg.id+' rarity');
  assert.equal(d.v*50*[1,2,4,8,16][d.fr],cfg.price,cfg.id+' baseline');
 }
});
const floorLine=host.match(/^const floorPrice=it=>.*;$/m)?.[0];
const priceLines=host.match(/^const priceOf=it=>.*;\nconst rawPrice=it=>.*;$/m)?.[0];
assert.ok(floorLine&&priceLines,'production price expressions missing');
function pricing({market=1,reputation=1,trade=0,profession=0,cha=10,floorMultiplier=1,discount=0}={}){
 const hero={st:{CHA:cha}};
 const vars=['IT','mktF','hag','S','M','repFactor','md','H','profLv','floorF'];
 const body="const nice=c=>c>=50?Math.max(50,Math.round(c/50)*50):Math.max(1,Math.round(c));\n"+floorLine+'\n'+priceLines+'\nreturn priceOf';
 return new Function(...vars,body)(
 IT,()=>market,()=>({pct:discount}),{loc:'guild'},()=>({trade}),()=>reputation,
 x=>Math.floor((x-10)/2),()=>hero,()=>profession,()=>floorMultiplier);
}
const item=cfg=>({def:cfg.id,rar:cfg.rarity,aff:[],ench:null});
test('production base purchase prices match author copper price',()=>{
 const price=pricing();
 for(const cfg of candidates)assert.equal(price(item(cfg)),cfg.price,cfg.id);
});
test('discounts and reputation never bypass price floor',()=>{
 for(const cfg of routed){
  const it=item(cfg),baseline=pricing()(it),discounted=pricing({market:.5,reputation:.5,trade:80,profession:10,cha:22,discount:-40})(it);
  assert.ok(discounted>=Math.round(cfg.price*.75/50)*50,cfg.id+' floor');
  assert.ok(discounted<=baseline,cfg.id+' discount');
  const inflated=pricing({market:1.5,reputation:1.5,discount:20,floorMultiplier:1.3})(it);
  assert.ok(inflated>=baseline,cfg.id+' surge');
 }
});
test('affixes may raise price but never drop below canonical base',()=>{
 const price=pricing();
 for(const cfg of routed){
  const base=item(cfg);
  assert.ok(price({...base,aff:[{id:'one'}],ench:'rune'})>=price(base),cfg.id);
 }
});
// Production resale formula; prevent buy/sell loops and refund exploits.
const sellLine=host.match(/^const sellOf=it=>.*;$/m)?.[0];
const sellBaseLine=host.match(/^const sellOf0=it=>.*;$/m)?.[0];
assert.ok(sellLine&&sellBaseLine,'production resale expressions missing');
function resale({market=1,trade=0,profession=0,discount=0,creditPrice=pricing()}={}){
 const nice=c=>c>=50?Math.max(50,Math.round(c/50)*50):Math.max(1,Math.round(c));
 const body="const nice="+nice.toString()+";\n"+sellBaseLine+"\n"+sellLine+"\nreturn sellOf";
 return new Function('IT','hag','S','mktF','M','profLv','H','priceOf',body)(
  IT,()=>({pct:discount}),{loc:'guild'},()=>market,()=>({trade}),()=>profession,
  ()=>({bonds:{}}),creditPrice);
}
test('real resale formula never returns more than a current buy price',()=>{
 for(const cfg of routed){
  const it=item(cfg),buy=pricing()(it),sale=resale()(it);
  assert.ok(sale>=0&&sale<buy,cfg.id+' sale '+sale+' buy '+buy);
 }
});
test('paid amount caps resale and prevents immediate money creation',()=>{
 for(const cfg of routed){
  const it={...item(cfg),paid:Math.floor(cfg.price*.3)};
  assert.ok(resale()(it)<=it.paid,cfg.id);
 }
});
test('crafted item pool caps resale to 80 percent of invested copper',()=>{
 for(const cfg of routed){
  const it={...item(cfg),pool:1000};
  assert.ok(resale()(it)<=800,cfg.id);
 }
});
function rng(seed){let x=seed>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)}
const N=40000;
test('shop and loot simulation stays conditional 15% / 10%',()=>{
 for(const cfg of routed){
  const shop={channel:'shop',shop:cfg.shops[0],registered:[cfg.id]};
  const loot={channel:'loot',type:cfg.loot,rarity:cfg.rarity,tier:cfg.tier,registered:[cfg.id]};
  for(const [channel,ctx,target,seed] of (cfg.shops.length?[['shop',shop,.15,113],['loot',loot,.10,907]]:[['loot',loot,.10,907]])){
   const random=rng(seed+cfg.price);let hits=0;
   for(let i=0;i<N;i++)if(R.acquisitionPick(ctx,random))hits++;
   const rate=hits/N;
   assert.ok(Math.abs(rate-target)<.015,cfg.id+' '+channel+': '+rate);
   console.log('RATE '+cfg.id+' '+channel+' '+hits+'/'+N+' ('+(100*rate).toFixed(2)+'%)');
  }
 }
});
test('ineligible item types or ranks stay at zero despite random always passing',()=>{
 for(const cfg of routed){
  const p={channel:'loot',type:cfg.loot,rarity:cfg.rarity-1,tier:'boss',registered:[cfg.id]};
  assert.equal(R.acquisitionPick(p,()=>0),null,cfg.id);
 }
});
console.log(count+' RC11 economy assertions passed; '+(N*candidates.length*2)+' isolated acquisition draws');
