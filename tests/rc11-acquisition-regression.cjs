'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const host=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),source=fs.readFileSync(path.join(__dirname,'../data/rc11-rules.js'),'utf8');
const ids=['IX-A12','IX-B14','IX-B19','IX-A04','IX-B23','IX-C22','IX-C23','IX-A11','IX-A20','IX-B01','IX-B16'];
function load(s){const root={};new Function('window',s)(root);return root.VC_RC11}
const locked=load(source);
// Only isolated copy: no production catalog mutation.
const released=load(source.replace(/"acquisitionEnabled":false/g,'"acquisitionEnabled":true'));
assert.equal(locked.ids.length,108);assert.deepEqual(locked.ids.filter(id=>locked.canAcquire(id)).sort(),['IX-A04','IX-A11','IX-A12','IX-A20','IX-B01','IX-B14','IX-B16','IX-B19','IX-B23','IX-C22','IX-C23']);assert.ok(ids.every(id=>released.canAcquire(id)));
let seed=0x5eed1234;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const routes={ 'IX-A12':{shops:['hextech'],type:'werkzeug',min:2,rank:0,price:4000},'IX-B14':{shops:['ruestung'],type:'ruestung',min:2,rank:0,price:8000},'IX-B19':{shops:['ruestung','arkan'],type:'ruestung',min:3,rank:1,price:23000},'IX-A04':{shops:['hextech'],type:'werkzeug',min:4,rank:2,price:32500},'IX-B23':{shops:['arkan'],type:'ruestung',min:4,rank:2,price:55000},'IX-C22':{shops:['arkan'],type:'werkzeug',min:3,rank:1,price:16000},'IX-C23':{shops:['arkan'],type:'werkzeug',min:3,rank:1,price:13000},'IX-A11':{shops:['hextech'],type:'werkzeug',min:3,rank:1,price:8500},'IX-A20':{shops:['hextech'],type:'werkzeug',min:2,rank:0,price:4000},'IX-B01':{shops:['ruestung'],type:'ruestung',min:2,rank:0,price:6000},'IX-B16':{shops:['ruestung'],type:'ruestung',min:3,rank:1,price:20000}};
const ctxs=[];for(const shop of ['ruestung','arkan','hextech','markt','waffen','schwarz','natur','tempel'])ctxs.push({channel:'shop',shop});
for(const type of ['ruestung','werkzeug','waffe','beliebig'])for(const tier of ['normal','elite','boss'])for(let rarity=0;rarity<5;rarity++)ctxs.push({channel:'loot',type,tier,rarity});
for(const c of ctxs){const ctx={...c,registered:ids};const expected=ids.filter(id=>{const r=routes[id];return c.channel==='shop'?r.shops.includes(c.shop):(r.type===c.type||c.type==='beliebig')&&c.rarity>=r.min&&['normal','elite','boss'].indexOf(c.tier)>=r.rank});
const prod=expected.slice();assert.deepEqual(locked.acquisitionCandidates(ctx).sort(),prod.sort());const pick=locked.acquisitionPick(ctx,prod.length?()=>0:()=>{throw Error('locked must not draw RNG')});assert.ok(prod.length?prod.includes(pick):pick===null);
assert.deepEqual(released.acquisitionCandidates(ctx).sort(),expected.sort());assert.deepEqual(released.acquisitionCandidates({...ctx,registered:[]}),[]);
if(expected.length){const p=c.channel==='shop'?.15:.10;assert.ok(expected.includes(released.acquisitionPick(ctx,()=>0)));assert.equal(released.acquisitionPick(ctx,()=>p),null)}}
console.log('PASS '+ctxs.length+' route contexts, locked and temporarily released');
for(const c of [{channel:'shop',shop:'hextech'},{channel:'shop',shop:'arkan'},{channel:'shop',shop:'ruestung'},{channel:'loot',type:'ruestung',tier:'boss',rarity:4},{channel:'loot',type:'werkzeug',tier:'boss',rarity:4},{channel:'loot',type:'beliebig',tier:'boss',rarity:4}]){
 const n=20000,ctx={...c,registered:ids},counts={};let hits=0;for(let i=0;i<n;i++){const id=released.acquisitionPick(ctx,random);if(id){hits++;counts[id]=(counts[id]||0)+1;assert.ok(released.acquisitionCandidates(ctx).includes(id))}}
 const p=c.channel==='shop'?.15:.10;assert.ok(Math.abs(hits/n-p)<.012);const k=released.acquisitionCandidates(ctx).length;for(const id of Object.keys(counts))assert.ok(Math.abs(counts[id]/hits-1/k)<.05);console.log('PASS distribution '+JSON.stringify({c,n,hits,counts}))}
const line=n=>{const m=host.match(new RegExp('^function '+n+'\\([^\\r\\n]+','m'));assert.ok(m,n);return m[0]};
const IT={};new Function('globalThis','IT',line('rc11RegisterCandidates')+';rc11RegisterCandidates()')({VC_RC11:locked},IT);
const mk=new Function('IT','uid',line('makeItem')+';return makeItem')(IT,()=>1);
const priceLines=['nice','priceOf','rawPrice'].map(n=>{const m=host.match(new RegExp('^const '+n+'=[^\\r\\n]+','m'));assert.ok(m,n);return m[0]}).join('\n');
function price(it,{market=1,haggle=0,trade=0,rep=1,cha=0,profession=0}={}){return new Function('IT','mktF','hag','S','M','repFactor','md','H','profLv','floorPrice',priceLines+';return priceOf') (IT,()=>market,()=>({pct:haggle}),{loc:'x'},()=>({trade}),()=>rep,x=>x,()=>({st:{CHA:cha}}),()=>profession,()=>0)(it)}
for(const id of ids){const d=locked.get(id),it=mk(id,0);assert.equal(it.rar,d.rarityIndex);assert.equal(price(it),routes[id].price);assert.equal(it.bonus.ac,0);assert.equal(it.bonus.dmg,0);
for(let i=0;i<2000;i++){const opts={market:.8+random()*.5,haggle:-10+random()*30,trade:random()*25,rep:.85+random()*.3,cha:Math.floor(random()*5),profession:Math.floor(random()*6)};const p=price(it,opts);assert.ok(Number.isFinite(p)&&p>0);assert.equal(p%50,0)}
console.log('PASS price '+id+' base='+price(it)+' copper; 2000 modifier scenarios')}
console.log('PASS 120000 distribution draws and 22000 price scenarios; no production release');
