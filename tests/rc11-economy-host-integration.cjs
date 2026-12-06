'use strict';
// R9.3.8 integration test: executes production shopStock/rollLoot/RC11 selector
// against isolated deterministic dependencies; never unlocks production rules.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const rules=fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8');
const host=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ids=['IX-A04','IX-A11','IX-A12','IX-A20','IX-B01','IX-B14','IX-B16','IX-B19','IX-B23','IX-C22','IX-C23'];
function load(src){const scope={};vm.runInNewContext(src,scope);return scope.VC_RC11}
let unlocked=rules;
for(const id of ids){
 const i=unlocked.indexOf('"id":"'+id+'"'),j=unlocked.indexOf('},{',i);
 assert.ok(i>=0&&j>i);
 const segment=unlocked.slice(i,j);
 assert.ok(/"acquisitionEnabled":(?:false|true)/.test(segment),id);
 unlocked=unlocked.slice(0,i)+segment.replace('"acquisitionEnabled":false','"acquisitionEnabled":true')+unlocked.slice(j);
}
const locked=load(rules),released=load(unlocked);
function extract(a,b){const i=host.indexOf(a),j=host.indexOf(b,i);assert.ok(i>=0&&j>i,a);return host.slice(i,j)}
const functions=extract('function rc11AcquisitionPick(','function grantMat(')+extract('function shopStock(','const nice=');
function rng(seed){let x=seed>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)}
function fixture(R,{shop='hextech',rarity=4,seed=421}={}){
 const random=rng(seed);
 const S={shops:{},inv:{items:[]}};
 const DIST={demo:{shop}};
 const SHOPPOOL={hextech:['normal'],ruestung:['normal'],arkan:['normal'],markt:['normal']};
 const IT=Object.fromEntries(ids.map(id=>[id,{rc11:true}]));
 const allNames=['S','DIST','SHOPPOOL','makeItem','pick','Math','ROBES','MARTIAL','mktOn','MKT_PROF','mktLux','BP2POOL','BATTLEM','isFair','UNTERLOC','bodyG','IT','globalThis','rollRar','pickArmor','POOLS','curseRoll','grantRelic'];
 const allValues=[S,DIST,SHOPPOOL,(def,rar=0)=>({def,rar,uid:'item-'+S.inv.items.length}),xs=>xs[0],{random},
  {1:['normal'],2:['normal']},{0:['normal'],1:['normal']},()=>false,{},()=>{}, {},['normal'],()=>false,{},()=> 'm',IT,{VC_RC11:R},
  ()=>rarity,()=> 'normal',{werkzeug:['normal'],ruestung:['normal']},()=>{},()=>{}];
 const {shopStock,rollLoot}=new Function(...allNames,functions+'return {shopStock,rollLoot}')( ...allValues);
 return {S,shopStock,rollLoot,random};
}
let n=0;function test(name,fn){fn();n++;console.log('PASS '+name)}
test('production stock admits only released explicitly approved items on legal routes',()=>{
 for(const shop of ['hextech','ruestung','arkan']){
  const f=fixture(locked,{shop});
  for(let i=0;i<1000;i++){
   delete f.S.shops.demo;
   assert.ok(f.shopStock('demo').every(it=>!ids.includes(it.def)||(shop==='hextech'?['IX-A04','IX-A11','IX-A12','IX-A20']:shop==='ruestung'?['IX-B01','IX-B14','IX-B16','IX-B19']:['IX-B19','IX-B23','IX-C22','IX-C23']).includes(it.def)));
  }
 }
});
test('shop stock generates at most one RC11 candidate and caches it',()=>{
 for(const shop of ['hextech','ruestung','arkan']){
  const f=fixture(released,{shop});
  for(let i=0;i<1000;i++){
   delete f.S.shops.demo;
   const stock=f.shopStock('demo');
   assert.strictEqual(f.shopStock('demo'),stock,'cached stock');
   assert.ok(stock.filter(it=>ids.includes(it.def)).length<=1,'one per stock');
  }
 }
});
test('qualified shop stock has conditional ~15 percent acquisition rate',()=>{
 for(const shop of ['hextech','ruestung','arkan']){
  const f=fixture(released,{shop,seed:shop.length*1001});
  let hits=0,N=10000;
  for(let i=0;i<N;i++){delete f.S.shops.demo;if(f.shopStock('demo').some(it=>ids.includes(it.def)))hits++}
  const p=hits/N;
  assert.ok(Math.abs(p-.15)<.02,shop+' '+p);
  console.log('SHOP '+shop+' '+hits+'/'+N+' ('+(100*p).toFixed(2)+'%)');
 }
});
test('loot defaults and rarity gates remain effective',()=>{
 for(const [type,rarity,tier,expected] of [
  ['werkzeug',4,'boss',true],['ruestung',4,'boss',true],
  ['werkzeug',0,'normal',false],['ruestung',0,'normal',false]
 ]){
  const f=fixture(released,{rarity,seed:rarity*100+type.length});
  let hits=0,N=10000;
  for(let i=0;i<N;i++)if(ids.includes(f.rollLoot(type,tier).def))hits++;
  if(expected)assert.ok(Math.abs(hits/N-.10)<.02,type+' '+rarity+' '+hits);
  else assert.equal(hits,0,type+' '+rarity);
  console.log('LOOT '+type+' '+rarity+' '+tier+' '+hits+'/'+N);
 }
});
test('production loot route excludes wrong categories',()=>{
 const f=fixture(locked,{rarity:4});
 for(let i=0;i<1000;i++)assert.ok(!['IX-B01','IX-B14','IX-B16','IX-B19','IX-B23'].includes(f.rollLoot('werkzeug','boss').def));
});
console.log(n+' host economy integration tests passed');
