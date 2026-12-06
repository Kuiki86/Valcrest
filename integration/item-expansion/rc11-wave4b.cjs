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

const placed=(id,x,y,cells=[[0,0]],extra={})=>({def:id,uid:id+':'+x+':'+y,placed:true,x,y,cells,...extra});
const square=[[0,0],[1,0],[0,1],[1,1]];
const shadow=(x=2,y=2)=>placed('IX-B21',x,y,square);
test('B21 eight open orthogonal cells',()=>{const p=R.inventorySynergies([shadow()],6,6);assert.equal(p.fx.elPct.schatten,16);assert.equal(p.fx.init,1);assert.equal(p.flags.b21Negate,true)});
test('B21 corner does not count off-board cells',()=>{const p=R.inventorySynergies([shadow(0,0)],6,6);assert.equal(p.fx.elPct.schatten,8);assert.equal(p.fx.init,1);assert.equal(p.flags.b21Negate,false)});
test('B21 occupied adjacent cell removes bonus and negation',()=>{const p=R.inventorySynergies([shadow(),placed('block',1,2)],6,6);assert.equal(p.fx.elPct.schatten,14);assert.equal(p.flags.b21Negate,false)});
test('B21 diagonal neighbor does not occupy orthogonal port',()=>{const p=R.inventorySynergies([shadow(),placed('block',1,1)],6,6);assert.equal(p.fx.elPct.schatten,16);assert.equal(p.flags.b21Negate,true)});
const matrix=placed('IX-B18',2,2,square);
const rune=(x,y,element='feuer')=>placed('runenstein',x,y,[[0,0]],{kind:'runenstein',element});
test('B18 single diagonal rune',()=>{const p=R.inventorySynergies([matrix,rune(1,1)],6,6);assert.equal(p.fx.elPct.feuer,5);assert.equal(p.fx.elRes.feuer,5);assert.equal(p.flags.b18Ports,1)});
test('B18 four diagonal ports grant mana',()=>{const p=R.inventorySynergies([matrix,rune(1,1),rune(4,1),rune(1,4),rune(4,4)],6,6);assert.equal(p.fx.elPct.feuer,20);assert.equal(p.fx.elRes.feuer,20);assert.equal(p.fx.mana,2);assert.equal(p.flags.b18Ports,4)});
test('B18 orthogonal rune does not count',()=>{const p=R.inventorySynergies([matrix,rune(1,2)],6,6);assert.equal(p.flags.b18Ports,0)});
test('B04 shield break once and manual',()=>{assert.equal(R.shieldBreakPlan(4,0,{active:true,manual:true}).mana,2);for(const opts of [{active:false,manual:true},{active:true,manual:false},{active:true,manual:true,used:true}])assert.equal(R.shieldBreakPlan(4,0,opts).mana,0);assert.equal(R.shieldBreakPlan(4,1,{active:true,manual:true}).mana,0)});
test('B04 own shield nova threshold and guards',()=>{const p={before:5,after:0,enemy:true,active:true,targets:1};assert.equal(R.ownShieldNova(p,()=>.29),true);assert.equal(R.ownShieldNova(p,()=>.3),false);for(const q of [{recursive:true},{enemy:false},{targets:0},{after:1},{active:false}])assert.equal(R.ownShieldNova({...p,...q},()=>0),false)});
test('B11 extra movement consumed only when needed',()=>{const p={active:true,base:2,legal:true};assert.equal(R.windMovePlan({...p,distance:2}).consume,false);assert.equal(R.windMovePlan({...p,distance:3}).consume,true);assert.equal(R.windMovePlan({...p,distance:4}).consume,false);assert.equal(R.windMovePlan({...p,distance:3,used:true}).consume,false);assert.equal(R.windMovePlan({...p,distance:3,legal:false}).consume,false)});
console.log(count+' total wave 4B checks');
