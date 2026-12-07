// Host extraction tests; execute actual functions from index.html in isolated VM.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8');
const fn=name=>{const line=src.split('\n').find(s=>s.startsWith('function '+name+'('));assert.ok(line&&line.endsWith('}'),name);return line;};
let c,h,active,paid,legal,logs,ctx;function reset(){c={g:{h:[1,1]}};h={hc:{}};active=new Set();paid=0;legal=true;logs=[];ctx={rc11CreatureBonus:()=>({conditionResistance:0,damagePct:0}),C:()=>c,H:()=>h,S:{inv:{items:[]}},U:{},M:()=>({condRes:0}),inG:()=>legal,gFree:()=>legal,clog:x=>logs.push(x),COND:{poisoned:'Gift'},e2:()=>{},Math:Object.create(Math),VC_RC11:{movementResistance:()=>0,activeArmor:(_,id)=>active.has(id),armorConditionResistance:()=>0},rc11Special:(id,cost)=>{if(!active.has(id)||h.mana<cost)return false;h.mana-=cost;paid+=cost;return true;}};ctx.Math.random=()=>.99;vm.createContext(ctx);vm.runInContext(fn('rc11ForcedHeroMove')+'\n'+fn('heroCond'),ctx);h.mana=3;}
let n=0;function test(label,cb){reset();cb();n++;console.log('PASS '+label)}
test('A11 absent moves normally',()=>{assert.equal(ctx.rc11ForcedHeroMove(2,1),true);assert.equal(c.g.h[0],2);assert.equal(paid,0)});
test('A11 prevents one legal displacement',()=>{active.add('A11');assert.equal(ctx.rc11ForcedHeroMove(2,1),false);assert.equal(c.g.h[0],1);assert.equal(paid,1);assert.equal(ctx.rc11ForcedHeroMove(2,1),true);assert.equal(paid,1)});
test('A11 insufficient mana does not consume',()=>{active.add('A11');h.mana=0;assert.equal(ctx.rc11ForcedHeroMove(2,1),true);assert.equal(c.rc11A11,undefined)});
test('A11 invalid destination does not consume',()=>{active.add('A11');legal=false;assert.equal(ctx.rc11ForcedHeroMove(2,1),false);assert.equal(paid,0)});
test('A20 shortens first poison only',()=>{active.add('A20');assert.equal(ctx.heroCond('poisoned',3),true);assert.equal(h.hc.poisoned,2);ctx.heroCond('poisoned',3);assert.equal(h.hc.poisoned,3)});
test('A20 one-turn poison prevented',()=>{active.add('A20');assert.equal(ctx.heroCond('poisoned',1),false);assert.equal(h.hc.poisoned,undefined)});
test('A20 other conditions do not consume',()=>{active.add('A20');ctx.heroCond('bleeding',2);assert.equal(c.rc11A20,undefined);assert.equal(h.hc.bleeding,2)});
test('A20 absent no reduction',()=>{ctx.heroCond('poisoned',3);assert.equal(h.hc.poisoned,3)});
test('A15 host guards and source tracking present',()=>{assert.match(src,/k==='burning'&&e\.rc11OwnBurn&&!c\.rc11A15/);assert.match(src,/c\.rc11A15=true;n\+=2/);assert.match(src,/delete e\.rc11OwnBurn/)});
test('A17 host guards manual adjacent potion',()=>{assert.match(src,/S\.combat&&!U\.hexUse&&!C\(\)\.rc11A17&&rc11Neighbors\('A17'\)\.some\(i=>i\.uid===it\.uid\)/);assert.match(src,/C\(\)\.rc11A17=true;heroCleanse\('bleeding'/)});
console.log(n+' checks; A15/A17 source assertions only; no full browser acceptance.');
