'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),ctx={};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'),ctx);
const R=ctx.VC_RC11,src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const item=id=>({def:'IX-'+id,uid:id,placed:true});
let count=0;function test(name,fn){fn();count++;console.log('PASS '+name)}
test('B02 light and shadow resistance',()=>{const p=R.passiveEffects('IX-B02');assert.equal(p.elRes.licht,10);assert.equal(p.elRes.schatten,10)});
test('B02 fear and stun resistance only',()=>{for(const k of ['stunned','feared'])assert.equal(R.armorConditionResistance([item('B02')],k),10);assert.equal(R.armorConditionResistance([item('B02')],'poisoned'),0);assert.equal(R.armorConditionResistance([{...item('B02'),placed:false}],'feared'),0)});
test('B04 mana bonus',()=>assert.equal(R.passiveEffects('IX-B04').mana,4));
test('B05 stealth and shadow resistance',()=>{const p=R.passiveEffects('IX-B05');assert.equal(p.check.Heimlichkeit,2);assert.equal(p.elRes.schatten,15)});
test('B10 nature resistance and healing',()=>{assert.equal(R.passiveEffects('IX-B10').elRes.natur,20);assert.equal(R.armorHealing([item('B10')],20),23);assert.equal(R.armorHealing([],20),20);assert.equal(R.armorHealing([{...item('B10'),placed:false}],20),20)});
test('B11 wind and initiative',()=>{const p=R.passiveEffects('IX-B11');assert.equal(p.elRes.wind,15);assert.equal(p.init,1)});
const shieldLine=src.split('\n').find(x=>x.startsWith('function rc11ShieldAmount('));assert.ok(shieldLine);
function shield(n,el,active=[],neighbors=[]){const defs=Object.fromEntries(neighbors.map((i,k)=>['n'+k,i]));return new Function('globalThis','S','IT','rc11Neighbors','itemEl',shieldLine+';return rc11ShieldAmount')({VC_RC11:{activeArmor:(_,id)=>active.includes(id)}},{inv:{items:[]}},defs,()=>neighbors.map((_,k)=>({def:'n'+k})),()=>null)(n,el)}
test('B02 shield bonus',()=>assert.equal(shield(20,'licht',['B02']),24));
test('B02 defensive neighbor cap',()=>{for(const n of [0,1,2,4,8])assert.equal(shield(20,'licht',['B02'],Array.from({length:n},()=>({k:'schild'}))),24+Math.min(n,4))});
test('B02 unrelated neighbor excluded',()=>assert.equal(shield(20,'licht',['B02'],[{k:'waffe'}]),24));
test('B04 arcane shield only',()=>{assert.equal(shield(20,'arkan',['B04']),25);assert.equal(shield(20,'licht',['B04']),20)});
test('B02 B04 additive shield bonuses',()=>assert.equal(shield(20,'arkan',['B02','B04']),29));
console.log(count+' checks: pure armor rules and extracted shield host function.');
