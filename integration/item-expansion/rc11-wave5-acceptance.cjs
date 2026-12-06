'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'),ctx);
const R=ctx.VC_RC11,contracts=require('./rc11-wave5-contracts.json');
let n=0;function test(name,fn){fn();n++;console.log('PASS '+name)}
for(const c of contracts.items)test(c.id+' canonical definition',()=>{const d=R.get('IX-'+c.id);assert.equal(d.name,c.name);assert.equal(d.priceCopper,c.priceCopper);assert.equal(d.rarityIndex,c.rarity);assert.equal(d.effects,c.contract);assert.equal(JSON.stringify(d.rectangularFootprint),JSON.stringify(c.footprint))});
test('A01 capacity and invalid elements',()=>{let q=[];for(const e of ['feuer','invalid','frost','blitz','natur'])q=R.hexCharge(q,e);assert.equal(q.join(','),'feuer,frost,blitz')});
test('A01 charge use and resistance boundary',()=>{const q=['feuer','feuer','frost'];assert.equal(R.dischargePlan(q,{legal:true,resistance:20},undefined,()=>.19).resisted,true);assert.equal(R.dischargePlan(q,{legal:true,resistance:20},undefined,()=>.2).resisted,false);assert.equal(R.dischargePlan(q,{legal:false}),null)});
test('A02 boost price and multiplier',()=>{const p=R.hexCostPlan({cost:2,mana:3,overload:50});assert.equal(p.pay,3);assert.equal(p.mul,1.5);assert.equal(p.useOverload,true)});
test('A02 cannot repeat or boost nonnumeric action',()=>{for(const opts of [{overloadUsed:true},{numeric:false}]){const p=R.hexCostPlan({cost:2,mana:5,overload:75,...opts});assert.equal(p.pay,2);assert.equal(p.mul,1)}});
test('D01 closed third payment and B03 first reduction',()=>{const p=R.hexCostPlan({cost:3,mana:3,linked:true,closed:true,networkPaid:2,b03:true});assert.equal(p.pay,1);assert.equal(p.mul,1.25);assert.equal(p.networkPaid,3);assert.equal(p.useB03,true)});
test('D01 open network does not discount third activation',()=>{const p=R.hexCostPlan({cost:3,mana:3,linked:true,closed:false,networkPaid:2});assert.equal(p.pay,3);assert.equal(p.mul,1.1)});
test('C16 all six dice faces and invalid input',()=>{assert.equal([1,2,3,4,5,6].map(x=>R.artifactDie(x).kind).join(','),'selfDamage,slow,heal,mana,shield,damage');for(const x of [0,7,1.5])assert.equal(R.artifactDie(x),null)});
test('C19 lethal protection chance and guards',()=>{const q={active:true,charged:true,used:false,lethal:true,enemy:true};assert.equal(R.lethalArtifactPlan(q,()=>.149).hp,1);assert.equal(R.lethalArtifactPlan(q,()=>.15),null);for(const [k,v] of [['active',false],['charged',false],['used',true],['lethal',false],['enemy',false]])assert.equal(R.lethalArtifactPlan({...q,[k]:v},()=>0),null)});
test('A24 positive and negative duration transaction',()=>{const p=R.chronometricPlan({active:true,positive:{key:'buff',turns:2},negative:{key:'burning',turns:1}});assert.equal(p.cost,2);assert.equal(p.extend.turns,3);assert.equal(p.shorten.turns,0)});
test('A24 restricted effects and once guard',()=>{assert.equal(R.chronometricPlan({active:true,positive:{key:'haste',turns:1}}),null);assert.equal(R.chronometricPlan({active:true,used:true,positive:{key:'buff',turns:1}}),null)});
console.log(n+' wave 5 acceptance checks');
