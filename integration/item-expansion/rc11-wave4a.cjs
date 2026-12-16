'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=require('../../tests/helpers/game-source.cjs').html();
const {nativeWriters}=require('../../tests/helpers/native-writers.cjs');
const line=name=>{const s=src.split('\n').find(x=>x.startsWith('function '+name+'('));assert.ok(s,name);return s};
let count=0;function test(name,fn){fn();count++;console.log('PASS '+name)}
function fixture({hp=10,mana=3,active=true,combat=true,used=false,mul=1,korr=0,flags={},guard=false,armor=1}={}){
 const h={hp,mana,korr},c={shield:0,rc11A09:used},calls=[];
 const deps={H:()=>h,C:()=>combat?c:null,M:()=>({rc11Flags:flags}),S:{inv:{items:[]}},globalThis:{VC_RC11:{armorHealing:(_,n)=>Math.round(n*armor)}},VC_RC11:{armorHealing:(_,n)=>Math.round(n*armor)},maxHp:()=>20,rc11Special:(id,cost,opts)=>{calls.push(id);if(!active||guard||!opts.legal||h.mana<cost)return null;h.mana-=cost;return {mul}},clog:()=>{}};
 const writers=nativeWriters(src,{C:()=>combat?c:null,H:()=>h});Object.assign(deps,writers.deps);
 const heal=new Function(...Object.keys(deps),line('healHero')+';return healHero')(...Object.values(deps));return {h,c,heal,calls,writes:writers.calls};
}
for(const [name,opts,n,hp,shield,mana] of [
 ['ordinary heal',{},5,15,0,3],['exact maximum',{},10,20,0,3],['one overheal',{},11,20,0,3],['two overheal',{},12,20,1,2],['odd overheal',{},15,20,2,2],['cap',{},40,20,6,2],['no mana',{mana:0},20,20,0,0],['inactive',{active:false},20,20,0,3],['outside combat',{combat:false},20,20,0,3],['already used',{used:true},20,20,0,3],['recursive',{guard:true},20,20,0,3],['boost still capped',{mul:2},40,20,6,2],['corruption before overheal',{korr:50},15,20,1,2],['armor healing before overheal',{armor:1.2},15,20,4,2]
])test('A09 '+name,()=>{const f=fixture(opts);f.heal(n);assert.deepEqual([f.h.hp,f.c.shield,f.h.mana],[hp,shield,mana]);assert.deepEqual(f.writes,shield?[['spellcraftShieldAdd',f.c,shield]]:[])});
test('A09 once per combat',()=>{const f=fixture();f.heal(20);f.heal(30);assert.equal(f.c.shield,5);assert.equal(f.h.mana,2);assert.deepEqual(f.writes,[['spellcraftShieldAdd',f.c,5]])});
test('A09 failed payment permits later activation',()=>{const f=fixture({mana:0});f.heal(20);f.h.mana=1;f.heal(4);assert.equal(f.c.shield,2);assert.equal(f.h.mana,0);assert.deepEqual(f.writes,[['spellcraftShieldAdd',f.c,2]])});
test('A10 direct enemy ranged guard',()=>assert.ok(src.includes("src?.ranged&&direct&&c.en.includes(src)&&!U.e2in&&!U.hexOn&&(!el||el==='phys')&&n>0")));
test('A10 direct enemy shield guard',()=>assert.ok(src.includes("c.en.includes(src)&&direct&&!U.e2in&&!U.hexOn&&h.hp>0&&_hb-h.hp>0&&(!el||el==='phys')&&!c.rc11A10")));
console.log(count+' checks: 16 executed healing scenarios, 2 A10 source assertions.');

test('A18 exactly one poison activation path',()=>{assert.equal((src.match(/rc11Special\('A18',1\)/g)||[]).length,1);assert.ok(src.includes("!pre.poisoned&&e.cond.poisoned&&SR.kind==='spell'&&el==='natur'&&!c.rc11A18"))});
test('A08 spread excludes hextech chains',()=>assert.ok(src.includes("SR?.manual&&!U.hexOn&&SR.kind==='weapon'&&SR.ammoEl===el")));
const contracts=require('./rc11-wave4-contracts.json'),scope={};
require('node:vm').runInNewContext(fs.readFileSync(path.resolve(__dirname,'../../data/rc11-rules.js'),'utf8'),scope);
for(const c of contracts.items)test(c.id+' canonical definition',()=>{const d=scope.VC_RC11.get('IX-'+c.id);assert.equal(d.name,c.name);assert.equal(d.priceCopper,c.priceCopper);assert.equal(d.rarityIndex,c.rarity);assert.equal(d.effects,c.contract);assert.equal(JSON.stringify(d.rectangularFootprint),JSON.stringify(c.footprint))});
console.log(count+' total wave 4A checks');
