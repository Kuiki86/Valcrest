'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'),ctx);
const R=ctx.VC_RC11;
let n=0;function test(name,fn){fn();n++;console.log('PASS '+name)}
const prism={active:true,manual:true,element:'frost',known:['frost'],core:{k:'dmg',el:'feuer'},form:'one'};
test('A16 valid element conversion',()=>{const p=R.prismPlan(prism);assert.equal(p.element,'frost');assert.equal(p.cost,2)});
for(const [name,override] of Object.entries({inactive:{active:false},used:{used:true},automatic:{manual:false},unknown:{known:[]},same:{element:'feuer',known:['feuer']},fusion:{core:{...prism.core,fus:true}},secondary:{secondary:true},heal:{core:{k:'heal',el:'feuer'}},echo:{runes:['echo']},forced:{core:{...prism.core,push:true}},persistent:{traits:['glut']}}))test('A16 rejects '+name,()=>assert.equal(R.prismPlan({...prism,...override}),null));
const attack={combat:'c1',round:1,ownIni:5,enemyIni:10,root:'a1',manual:true,legal:true,committed:true};
test('A19 exact initiative threshold',()=>assert.ok(R.doubleAttack(null,attack)));
test('A19 above threshold rejected',()=>assert.equal(R.doubleAttack(null,{...attack,ownIni:6}),null));
test('A19 automatic and uncommitted actions rejected',()=>{for(const opts of [{manual:false},{legal:false},{committed:false}])assert.equal(R.doubleAttack(null,{...attack,...opts}),null)});
test('A19 three-round cooldown and duplicate roots',()=>{const p=R.doubleAttack(null,attack);assert.equal(R.doubleAttack(p,{...attack,round:3,root:'a2'}),null);assert.ok(R.doubleAttack(p,{...attack,round:4,root:'a2'}));assert.equal(R.doubleAttack(p,{...attack,round:4}),null)});
const armor=id=>[{def:'IX-'+id,placed:true,uid:id}];
test('B09 previous movement controls AC',()=>{assert.equal(R.armorContext(armor('B09'),{previousTurnMoved:false}).ac,1);assert.equal(R.armorContext(armor('B09'),{previousTurnMoved:true}).ac,0);assert.equal(R.armorContext(armor('B09'),{}).ac,0)});
test('B09 earth resistance and displacement resistance',()=>{assert.equal(R.passiveEffects('IX-B09').elRes.erde,20);assert.equal(R.movementResistance(armor('B09')),15)});
test('B15 dynamic range threshold across grid sizes',()=>{for(let side=5;side<=12;side++)for(let d=0;d<=side;d++)assert.equal(R.masterShot(d,side),d>=Math.min(5,side-1)&&d<side)});
test('B24 initiative bonus',()=>assert.equal(R.passiveEffects('IX-B24').init,2));
console.log(n+' wave 5c acceptance checks');
