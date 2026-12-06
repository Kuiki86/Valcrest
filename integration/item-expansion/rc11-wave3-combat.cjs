'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8');
const start=src.indexOf('if(c&&src&&direct&&c.en.includes(src)&&EL11.includes(el)&&rc11BeforeShield>');
const end=src.indexOf("if(c&&src&&direct&&c.en.includes(src)&&(!el||el==='phys')",start);
assert.ok(start>=0&&end>start,'C05 host block');
const run=new Function('c','src','direct','EL11','el','rc11BeforeShield','n','U','globalThis','S','h','maxMana','Math','clog',src.slice(start,end));
function simulate(o={}){const enemy={},other={},h={mana:o.mana??3},c={en:[enemy],shield:o.shield??0};let rolls=0;run(c,o.enemy===false?other:enemy,o.direct!==false,['feuer','frost','arkan'],o.el??'feuer',o.before??5,o.damage??0,{e2in:!!o.recursive,hexOn:!!o.hex},{VC_RC11:{activeArmor:()=>o.active!==false}},{inv:{items:[]}},h,()=>4,{min:Math.min,random:()=>{rolls++;return o.roll??.09}},()=>{});return [h.mana,rolls]}
const cases=[['eligible success',{},[4,1]],['exact probability boundary',{roll:.1},[3,1]],['partial block',{damage:1},[3,0]],['no shield spent',{shield:5},[3,0]],['physical',{el:'phys'},[3,0]],['nonenemy',{enemy:false},[3,0]],['indirect',{direct:false},[3,0]],['recursive',{recursive:true},[3,0]],['hex recursion',{hex:true},[3,0]],['inactive',{active:false},[3,0]],['full mana',{mana:4},[4,0]]];
for(const [name,input,expected] of cases){assert.deepEqual(simulate(input),expected,name);console.log('PASS C05 '+name)}
assert.match(src,/if\(cost!=null&&cheb\(ox,oy,x,y\)>=2\)/);
assert.match(src,/!o\.noDouble&&!U\.inProc&&X2\.manual&&!rng&&dHero\(t\)<=1&&c\.rc11A07Ready/);
assert.match(src,/c\.en\.includes\(src\)&&_hb-h\.hp>0&&!c\.rc11B12Loss/);
assert.match(src,/c\.en\.includes\(src\)&&direct&&!U\.e2in&&src\.hp>0&&h\.hp>0&&c\.g&&!src\.ranged/);
console.log('15 checks: 11 executed C05 host block cases and 4 source guard assertions.');
