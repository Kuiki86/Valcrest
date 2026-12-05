// Deterministic armor rules and host wiring checks; not full combat acceptance.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../../data/rc11-rules.js'),'utf8'),ctx);
const rc=ctx.VC_RC11,src=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8');
const item=id=>({uid:id,def:'IX-'+id,placed:true});let count=0;
function test(name,fn){fn();count++;console.log('PASS '+name)}
test('B01 canonical AC and resistance',()=>{assert.equal(rc.lamellar.ac,4);assert.equal(rc.passiveEffects('IX-B01').elRes.phys,5)});
test('B01 initiative only without other heavy armor',()=>{assert.equal(rc.armorContext([item('B01')],{otherHeavyArmor:false}).init,1);assert.equal(rc.armorContext([item('B01')],{otherHeavyArmor:true}).init,0);assert.equal(rc.armorContext([item('B01')],{}).init,0)});
test('B07 passive modifiers',()=>{const r=rc.passiveEffects('IX-B07');assert.equal(r.elRes.frost,25);assert.equal(r.init,-1)});
test('B07 frost damage only against chilled target',()=>{assert.equal(rc.armorDamageFactor([item('B07')],{element:'frost',conditions:{chilled:1}}),1.15);assert.equal(rc.armorDamageFactor([item('B07')],{element:'feuer',conditions:{chilled:1}}),1);assert.equal(rc.armorDamageFactor([item('B07')],{element:'frost'}),1)});
test('B13 blood resistance',()=>assert.equal(rc.passiveEffects('IX-B13').elRes.blut,20));
test('B13 exact half and below half thresholds',()=>{const base={element:'blut',spell:true,maxHp:20};assert.equal(rc.armorDamageFactor([item('B13')],{...base,hp:10}),1.15);assert.equal(rc.armorDamageFactor([item('B13')],{...base,hp:9}),1.25);assert.equal(rc.armorDamageFactor([item('B13')],{...base,hp:9,spell:false}),1)});
test('B16 passive resistance and initiative',()=>{const r=rc.passiveEffects('IX-B16');assert.equal(r.elRes.phys,10);assert.equal(r.elRes.arkan,10);assert.equal(r.init,-2)});
test('B16 surrounding enemies capped at three',()=>{for(const n of [0,1,2,3,4,8])assert.equal(rc.armorContext([item('B16')],{adjacentEnemies:n}).ac,Math.min(n,3))});
test('B16 strict quarter threshold',()=>{assert.equal(rc.armorContext([item('B16')],{hp:5,maxHp:20}).elRes.phys,undefined);assert.equal(rc.armorContext([item('B16')],{hp:4,maxHp:20}).elRes.phys,10)});
test('Unplaced armor grants no context effects',()=>assert.equal(rc.armorContext([{...item('B16'),placed:false}],{adjacentEnemies:3}).ac,0));
test('B07 and B13 retaliation hooks present',()=>{assert.ok(src.includes("activeArmor(items,'B07')&&Math.random()<.15"));assert.ok(src.includes("activeArmor(items,'B13')&&Math.random()<.2"))});
test('Host AC and resistance contexts wired',()=>{assert.ok(src.includes('armorContext(S.inv.items,ctx).ac'));assert.ok(src.includes('armorContext(S.inv.items,{hp:h.hp,maxHp:maxHp()}).elRes'))});
console.log(count+' checks; retaliation source checks only.');
