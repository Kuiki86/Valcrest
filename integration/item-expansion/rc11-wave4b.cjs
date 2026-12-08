'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),ctx={};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'),ctx);
const R=ctx.VC_RC11,src=require('../../tests/helpers/game-source.cjs').html();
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

const gridItem=(def,x,y,extra={})=>({def,uid:def+':'+x+':'+y,placed:true,x,y,cells:[[0,0]],...extra});
const inv=(items,w=8,h=8)=>R.inventorySynergies(items,w,h);
test('B21 all eight exterior orthogonal cells empty',()=>{const r=inv([gridItem('IX-B21',2,2,{cells:square})]);assert.equal(r.fx.elPct.schatten,16);assert.equal(r.fx.init,1);assert.equal(r.flags.b21Negate,true)});
test('B21 corner excludes off-board cells',()=>{const r=inv([gridItem('IX-B21',0,0,{cells:square})]);assert.equal(r.fx.elPct.schatten,8);assert.equal(r.fx.init,1);assert.equal(r.flags.b21Negate,false)});
test('B21 occupied orthogonal cell removes bonus, diagonal does not',()=>{const b=gridItem('IX-B21',2,2,{cells:square});const r=inv([b,gridItem('other',1,2),gridItem('diagonal',1,1)]);assert.equal(r.fx.elPct.schatten,14);assert.equal(r.flags.b21Negate,false)});
test('B21 unplaced object does not occupy cell',()=>{const r=inv([gridItem('IX-B21',2,2,{cells:square}),gridItem('other',1,2,{placed:false})]);assert.equal(r.flags.b21Negate,true)});
test('B10 nature adjacency deduplicates item definitions and caps',()=>{const b=gridItem('IX-B10',2,2,{cells:[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]]});const n=[[1,2],[1,3],[1,4],[4,2],[4,3],[4,4]].map(([x,y],i)=>gridItem('nature'+Math.max(0,i-1),x,y,{element:'natur'}));assert.equal(inv([b,...n.slice(0,2)]).fx.hp,2);assert.equal(inv([b,...n]).fx.hp,8)});
test('B04 arcane focus adjacency cap',()=>{const b=gridItem('IX-B04',2,2,{cells:[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]]});const n=[[1,2],[1,3],[1,4],[4,2],[4,3]].map(([x,y],i)=>gridItem('focus'+i,x,y,{kind:'fokus',element:'arkan'}));assert.equal(inv([b,...n]).flags.b04SpellPct,20);assert.equal(inv([b,{...n[0],element:'feuer'}]).flags.b04SpellPct,0)});
test('B18 four distinct corner runestones add mana and elemental bonuses',()=>{const b=gridItem('IX-B18',2,2,{cells:square});const n=[[1,1],[4,1],[1,4],[4,4]].map(([x,y])=>gridItem('runenstein',x,y,{kind:'runenstein',element:'feuer'}));const r=inv([b,...n]);assert.equal(r.flags.b18Ports,4);assert.equal(r.fx.mana,2);assert.ok(r.fx.elPct.feuer>=20);assert.ok(r.fx.elRes.feuer>=20)});
test('B18 orthogonal and off-board ports do not count',()=>{const b=gridItem('IX-B18',0,0,{cells:square});const r=inv([b,gridItem('runenstein',2,0,{element:'feuer'}),gridItem('runenstein',-1,-1,{element:'feuer'}),gridItem('runenstein',2,2,{element:'feuer'})]);assert.equal(r.flags.b18Ports,1);assert.equal(r.fx.mana,0)});
console.log(count+' total wave 4B checks');

test('Global mechanics support new definitions without changing resolver',()=>{
 const defs=[{source:'IX-NEW1',mechanic:'conditionResistance',value:15,when:{key:'poisoned'}},{source:'IX-NEW2',mechanic:'conditionResistance',value:10,when:{key:['poisoned','feared']}}];
 const both=[item('NEW1'),item('NEW2')];
 assert.equal(R.itemMechanicValue(both,'conditionResistance',{key:'poisoned'},defs),25);
 assert.equal(R.itemMechanicValue(both,'conditionResistance',{key:'feared'},defs),10);
 assert.equal(R.itemMechanicValue(both,'conditionResistance',{key:'burning'},defs),0);
 assert.equal(R.itemMechanicValue([item('NEW1'),{...item('NEW1'),uid:'copy'}],'conditionResistance',{key:'poisoned'},defs),15);
 assert.equal(R.itemMechanicValue([{...item('NEW1'),placed:false}],'conditionResistance',{key:'poisoned'},defs),0);
});
test('Global mechanics preserve legacy additive bonuses and conditions',()=>{
 assert.equal(R.armorConditionResistance([item('B02'),item('C29'),item('H08')],'feared'),30);
 assert.equal(R.armorConditionResistance([item('B02'),item('C29'),item('H08')],'stunned'),10);
 assert.equal(R.armorHealing([item('B10'),item('C09'),item('C19')],20),27);
 assert.equal(R.movementResistance([item('B09'),item('C10'),item('C18')],true),50);
 assert.equal(R.movementResistance([item('B09'),item('C10'),item('C18')],false),30);
 assert.equal(R.spellDamagePct(['C02','F06','C20','B24','C30','F10','H10'].map(item),'chrono','schatten'),80);
 assert.equal(R.toolCheckBonus([item('A22'),item('C14')],'Arkanes Wissen','magic-investigation'),4);
});
test('Global mechanics reject unknown families and invalid modifiers',()=>{
 const effects=[{mechanic:'statBonus',value:2,when:{key:'STR'}},{mechanic:'statBonus',value:Infinity},{mechanic:'statBonus',value:'5'},{mechanic:'statBonus',value:9,when:null}];
 assert.equal(R.sumMechanicEffects(effects,'statBonus',{key:'STR'}),2);
 assert.equal(R.sumMechanicEffects(effects,'statBonus',{}),0);
 assert.equal(R.sumMechanicEffects([{mechanic:'unknown',value:8}],'unknown',{}),0);
 assert.equal(R.sumMechanicEffects([{mechanic:'statBonus',value:3,when:{key:'STR'}}],'statBonus',Object.create({key:'STR'})),0);
 assert.ok(Object.isFrozen(R.mechanicDefinitions));
 assert.ok(R.mechanicDefinitions.every(x=>Object.isFrozen(x)&&Object.isFrozen(x.when)));
});
console.log(count+' total wave 4B checks including global mechanics');

test('Global event planner composes validated damage and duration effects',()=>{
 const d={trigger:'onCriticalHit',chance:.15,when:{targetPoisoned:true},effects:[{type:'bonusDamage',dice:[2,6],element:'schatten'},{type:'extendCondition',condition:'poisoned',rounds:1}]};
 const e={trigger:'onCriticalHit',manual:true,legal:true,targetPoisoned:true};let calls=0;
 const p=R.mechanicEventPlan(d,e,()=>{calls++;return .149});
 assert.equal(JSON.stringify(p.effects),JSON.stringify(d.effects));assert.equal(calls,1);
 p.effects[0].dice[0]=9;assert.equal(d.effects[0].dice[0],2);
 assert.equal(R.mechanicEventPlan(d,e,()=>.15),null);
 for(const x of [{manual:false},{legal:false},{secondary:true},{targetPoisoned:false},{trigger:'onHit'}])assert.equal(R.mechanicEventPlan(d,{...e,...x},()=>{throw Error('ineligible RNG')}),null);
});
test('Global event planner rejects invalid descriptors before RNG',()=>{
 const e={trigger:'onHit',manual:true,legal:true,hit:true};
 for(const effect of [{type:'bonusDamage',dice:[0,6],element:'phys'},{type:'bonusDamage',dice:[1,7],element:'phys'},{type:'bonusDamage',dice:[1,6],element:'unknown'},{type:'extendCondition',condition:'poisoned',rounds:6},{type:'extendCondition',condition:'unknown',rounds:1},{type:'negateHit'},{type:'unknown'}])assert.equal(R.mechanicEventPlan({trigger:'onHit',effects:[effect]},e,()=>{throw Error('invalid RNG')}),null);
 const d={trigger:'onIncomingHit',chance:.1,effects:[{type:'negateHit'}]};
 assert.equal(R.mechanicEventPlan(d,{...e,trigger:'onIncomingHit'},()=>.09).effects[0].type,'negateHit');
 assert.equal(R.mechanicEventPlan(d,{...e,trigger:'onIncomingHit',hit:false},()=>{throw Error('miss RNG')}),null);
});
test('Global probability gate skips impossible and guaranteed RNG',()=>{
 const forbidden=()=>{throw Error('unexpected RNG')};
 assert.equal(R.mechanicProc({eligible:false,chance:.5},forbidden),false);
 assert.equal(R.mechanicProc({eligible:true,chance:0},forbidden),false);
 assert.equal(R.mechanicProc({eligible:true,chance:NaN},forbidden),false);
 assert.equal(R.mechanicProc({eligible:true,chance:1},forbidden),true);
 assert.equal(R.mechanicProc({eligible:true,chance:.1},()=>.099),true);
 assert.equal(R.mechanicProc({eligible:true,chance:.1},()=>.1),false);
});
console.log(count+' total wave 4B checks including event planner');

test('Declarative weapon registry preserves F02 and F07 effects',()=>{
 const ctx={manual:true,hit:true,poisoned:true,bleeding:true,crit:true,approached:true};
 const p=R.legendaryHitPlan('IX-F02',{},ctx,()=>.099);
 assert.equal(JSON.stringify(p.extra),JSON.stringify([{element:'schatten',dice:[1,4]}]));assert.equal(p.extendPoison,true);
 assert.equal(R.legendaryHitPlan('IX-F02',{},ctx,()=>.1).extendPoison,undefined);
 assert.equal(R.legendaryHitPlan('IX-F02',{},{...ctx,bleeding:false},()=>.099).extra.length,0);
 assert.equal(JSON.stringify(R.legendaryHitPlan('IX-F07',{},ctx).extra),JSON.stringify([{element:'phys',dice:[1,6]}]));
 assert.equal(R.legendaryHitPlan('IX-F07',{},{...ctx,approached:false}).extra.length,0);
 assert.equal(R.weaponEventEffects('IX-F02',{...ctx,secondary:true},()=>{throw Error('recursive RNG')}).length,0);
 assert.equal(R.weaponEventEffects('IX-F07',{...ctx,manual:false}).length,0);
 assert.equal(R.weaponEventEffects('IX-UNKNOWN',ctx).length,0);
 assert.equal(R.weaponEventEffects('constructor',ctx).length,0);
});
console.log(count+' total wave 4B checks including declarative weapons');

test('Shared shadow melee negation preserves eligibility and non-stacking',()=>{
 const b05=item('B05'),b21=item('B21');let calls=0;
 const pass=()=>{calls++;return .099};
 assert.equal(R.shadowMeleeNegation([b05],{eligible:true},pass),true);
 assert.equal(R.shadowMeleeNegation([b21],{eligible:true,b21Negate:true},pass),true);
 assert.equal(R.shadowMeleeNegation([b05,b21],{eligible:true,b21Negate:true},pass),true);
 assert.equal(calls,3);
 assert.equal(R.shadowMeleeNegation([b05],{eligible:true},()=>.1),false);
 const forbidden=()=>{throw Error('ineligible RNG')};
 assert.equal(R.shadowMeleeNegation([b05],{eligible:false},forbidden),false);
 assert.equal(R.shadowMeleeNegation([{...b05,placed:false}],{eligible:true},forbidden),false);
 assert.equal(R.shadowMeleeNegation([b21],{eligible:true,b21Negate:false},forbidden),false);
 assert.equal(R.shadowMeleeNegation([],{eligible:true},forbidden),false);
 const src=require('../../tests/helpers/game-source.cjs').html();
 const hurt=src.split('\n').find(x=>x.startsWith('function hurtHero('));
 assert.ok(hurt&&hurt.includes('shadowMeleeNegation(S.inv.items'));
 assert.ok(hurt.includes('direct&&c.en.includes(src)&&!U.e2in&&!U.hexOn&&n>0&&!src.ranged&&c.g&&dHero(src)<=1'));
});
console.log(count+' total wave 4B checks including shared melee defense');

test('Global counter planner preserves B14 chances and damage scales',()=>{
 const fail=()=>{throw Error('ineligible RNG')};
 assert.equal(R.counterAttackPlan({eligible:true,chance:.25,damageScale:.75},()=>.249),.75);
 assert.equal(R.counterAttackPlan({eligible:true,chance:.25,damageScale:.75},()=>.25),0);
 for(const damageScale of [0,-1,1.1,NaN])assert.equal(R.counterAttackPlan({eligible:true,chance:1,damageScale},fail),0);
 assert.equal(R.counterAttackPlan({eligible:false,chance:1},fail),0);
 assert.equal(R.duelistPlan({active:true,legal:true},()=>.149),.5);
 assert.equal(R.duelistPlan({active:true,legal:true},()=>.15),0);
 assert.equal(R.duelistPlan({active:true,legal:true,hit:true,approvedHit:true},()=>.099),1);
 assert.equal(R.duelistPlan({active:true,legal:true,hit:true,approvedHit:true},()=>.1),0);
 assert.equal(R.duelistPlan({active:true,legal:true,hit:true,approvedHit:false},fail),0);
 assert.equal(R.duelistPlan({active:false,legal:true},fail),0);
 const src=require('../../tests/helpers/game-source.cjs').html();
 assert.ok(src.includes('const counterScale=rc.duelistPlan('));
 assert.ok(src.includes('scale=counterScale,wm=m.wpn[w.uid]'));
});
console.log(count+' total wave 4B checks including global counter planner');

test('Global condition transitions preserve duration and reject invalid changes',()=>{
 const t=(old,type,rounds=1,condition='poisoned',maxRounds=5)=>R.conditionTransition(old,{type,condition,rounds,maxRounds});
 assert.equal(t(0,'applyCondition',2).after,2);
 assert.equal(t(4,'applyCondition',2).after,4);
 assert.equal(t(4,'extendCondition',2).after,5);
 assert.equal(t(7,'extendCondition',2).after,7);
 assert.equal(t(0,'extendCondition',2).after,0);
 assert.equal(t(4,'shortenCondition',2).after,2);
 assert.equal(t(1,'shortenCondition',2).after,0);
 assert.equal(t(3,'removeCondition').after,0);
 assert.equal(t(0,'removeCondition').changed,false);
 assert.equal(t(2,'extendCondition',0),null);
 assert.equal(t(2,'applyCondition',6),null);
 assert.equal(t(2,'applyCondition',1,'unknown'),null);
 assert.equal(t(2,'unknown'),null);
 assert.equal(t(2,'applyCondition',1,'poisoned',0),null);
});
test('Global event planner composes condition operations',()=>{
 const effects=[{type:'applyCondition',condition:'chilled',rounds:2},{type:'shortenCondition',condition:'bleeding',rounds:1},{type:'removeCondition',condition:'poisoned'}];
 const event={trigger:'onHit',manual:true,legal:true,hit:true};
 const p=R.mechanicEventPlan({trigger:'onHit',effects},event,()=>{throw Error('guaranteed RNG')});
 assert.equal(JSON.stringify(p.effects),JSON.stringify(effects));
 for(const effect of [{type:'applyCondition',condition:'unknown',rounds:1},{type:'shortenCondition',condition:'bleeding',rounds:0},{type:'applyCondition',condition:'frozen'},{type:'removeCondition',condition:'unknown'}])assert.equal(R.mechanicEventPlan({trigger:'onHit',effects:[effect]},event,()=>{throw Error('invalid RNG')}),null);
});
console.log(count+' total wave 4B checks including condition transitions');

test('Global numeric charge transitions enforce capacity and consumption',()=>{
 const t=(n,opts)=>R.chargeTransition(n,{capacity:3,...opts});
 assert.equal(t(2,{add:2}).after,3);
 assert.equal(t(2,{add:1,dischargeAtFull:true}).after,0);
 assert.equal(t(2,{add:1,dischargeAtFull:true}).discharged,true);
 assert.equal(t(2,{consume:1}).after,1);
 assert.equal(t(2,{consume:3}),null);
 assert.equal(t(2,{reset:true,add:1}).after,1);
 assert.equal(t(0,{add:-1}),null);
 assert.equal(R.chargeTransition(0,{capacity:0}),null);
});
test('Global typed charge pools preserve order and reject invalid types',()=>{
 const allowed=['feuer','frost','blitz'];
 const old=['feuer','frost'];
 const t=(opts)=>R.typedChargeTransition(old,{capacity:3,allowed,...opts});
 assert.equal(JSON.stringify(t({add:['blitz','feuer']}).after),JSON.stringify(['feuer','frost','blitz']));
 assert.equal(JSON.stringify(t({consume:1}).after),JSON.stringify(['frost']));
 assert.equal(JSON.stringify(t({consume:1}).consumed),JSON.stringify(['feuer']));
 assert.equal(JSON.stringify(t({reset:true,add:['blitz']}).after),JSON.stringify(['blitz']));
 assert.equal(t({add:['unknown']}),null);
 assert.equal(t({consume:3}),null);
 assert.equal(JSON.stringify(old),JSON.stringify(['feuer','frost']));
 assert.equal(JSON.stringify(R.hexCharge(old,'blitz')),JSON.stringify(['feuer','frost','blitz']));
});
test('Shared soul charge pool preserves chance and capacity',()=>{
 assert.equal(R.soulCharge(2,{active:true,eligible:true},()=>.199),3);
 assert.equal(R.soulCharge(2,{active:true,eligible:true},()=>.2),2);
 assert.equal(R.soulCharge(5,{active:true,eligible:true},()=>{throw Error('full pool RNG')}),5);
 assert.equal(R.soulCharge(2,{active:false,eligible:true},()=>{throw Error('inactive RNG')}),2);
});
console.log(count+' total wave 4B checks including charge pools');

test('Global resource projection preserves bounds and prevents unpaid activation',()=>{
 assert.equal(R.resourceTransition(7,{cost:3,gain:2,maximum:10}).after,6);
 assert.equal(R.resourceTransition(9,{gain:4,maximum:10}).gained,1);
 assert.equal(R.resourceTransition(2,{cost:3,gain:10}),null);
 assert.equal(R.resourceTransition(3,{cost:3,minimum:1}),null);
 assert.equal(R.resourceTransition(4,{cost:-1}),null);
 assert.equal(R.resourceTransition(NaN),null);
 assert.equal(R.resourceTransition(5,{maximum:4}),null);
 const p=R.resourceCostPlan({cost:5,available:3,substitutes:2});
 assert.equal(p.pay,3);assert.equal(p.used,2);assert.equal(p.after,0);
 assert.equal(R.resourceCostPlan({cost:5,available:2,substitutes:2}),null);
 assert.equal(R.resourceCostPlan({cost:1,available:0,substitutes:3}).used,1);
 assert.equal(R.resourceCostPlan({cost:1,available:10,substitutes:-1}),null);
});
test('Global cooldown history prevents replay and preserves legacy activation rules',()=>{
 const first=R.cooldownPlan(null,{round:1,root:'a',cooldown:3});
 assert.equal(first.round,1);
 assert.equal(R.cooldownPlan(first,{round:3,root:'b',cooldown:3}),null);
 const next=R.cooldownPlan(first,{round:4,root:'b',cooldown:3});
 assert.equal(next.round,4);assert.equal(next.roots.join(','),'a,b');
 assert.equal(first.roots.join(','),'a');
 assert.equal(R.cooldownPlan(next,{round:7,root:'a',cooldown:3}),null);
 assert.equal(R.cooldownPlan(first,{round:99,root:'c'}),null);
 assert.equal(R.cooldownPlan(null,{round:0,root:'a'}),null);
 assert.equal(R.cooldownPlan(null,{round:1,root:'a',cooldown:0}),null);
 assert.equal(R.cooldownPlan({round:1,roots:null},{round:4,root:'b',cooldown:3}),null);
 const a=R.activationPlan({}, {id:'test',uid:'u',round:1,root:'a',cost:2,mana:2,cooldown:3});
 assert.equal(a.cost,2);
 assert.equal(R.activationPlan({[a.key]:a.entry},{id:'test',uid:'u',round:3,root:'b',mana:2,cooldown:3}),null);
 assert.equal(R.activationPlan({}, {id:'test',uid:'u',round:1,root:'a',cost:3,mana:2}),null);
});
console.log(count+' total wave 4B checks including resource and cooldown projections');

test('Global inventory geometry preserves footprint and boundary rules',()=>{
 const a={uid:'a',x:1,y:1,cells:[[0,0],[1,0],[0,1],[1,1]]};
 assert.equal(R.neighborCells(a,{mode:'orthogonal'}).length,8);
 assert.equal(R.neighborCells(a,{mode:'all'}).length,12);
 assert.equal(R.freeNeighborCells(a,[a],4,4,'orthogonal').length,8);
 const corner={uid:'b',x:0,y:0,cells:[[0,0]]};
 assert.equal(R.inventoryAdjacent(a,corner,'orthogonal'),false);
 assert.equal(R.inventoryAdjacent(a,corner,'diagonal'),true);
 assert.equal(R.inventoryAdjacent(a,{...a},'all'),false);
 assert.equal(R.freeNeighborCells(corner,[corner],4,4,'all').length,3);
 assert.equal(JSON.stringify(R.footprintPorts(a).corners),JSON.stringify([[0,0],[3,0],[0,3],[3,3]]));
 assert.equal(R.footprintPorts(a).horizontal.length,2);
 assert.equal(R.inventoryPosition(2,2,5,5).center,true);
 assert.equal(R.inventoryPosition(3,3,6,6).center,true);
 assert.equal(R.inventoryPosition(0,0,6,6).corner,true);
 assert.equal(R.inventoryPosition(-1,0,6,6),null);
 assert.equal(R.footprintParity(a).majority,null);
 const l={x:0,y:0,cells:[[0,0],[1,0],[0,1]]};
 assert.equal(R.footprintParity(l).majority,1);
 assert.equal(R.footprintParity({...l,x:1}).majority,0);
 assert.equal(R.footprintParity({}).majority,null);
});
console.log(count+' total wave 4B checks including global inventory geometry');

test('Declarative geometry supports synthetic items and preserves distinct capped effects',()=>{
 const make=(def,uid,x,y,extra={})=>({def,uid,x,y,cells:[[0,0]],placed:true,...extra});
 const source=make('IX-NEW','s',2,2);
 const fire=[make('f1','a',1,2,{element:'feuer'}),make('f2','b',3,2,{element:'feuer'}),make('f1','c',2,1,{element:'feuer'}),make('f3','d',2,3,{element:'feuer'})];
 const d={source:'IX-NEW',mode:'orthogonal',filter:{element:'feuer'},distinctBy:'def',perCount:5,cap:10,stat:'elPct',key:'feuer'};
 assert.equal(R.geometryEffectPlan([source,...fire],[d])[0].value,10);
 assert.equal(R.geometryEffectPlan([source,...fire],[{...d,cap:20}])[0].value,15);
 assert.equal(R.geometryEffectPlan([source,...fire],[{...d,distinctBy:'uid',cap:20}])[0].value,20);
 assert.equal(R.geometryEffectPlan([source,...fire],[{...d,minCount:4}]).length,0);
 assert.equal(R.geometryEffectPlan([{...source,placed:false},...fire],[d]).length,0);
 assert.equal(R.geometryEffectPlan([source,...fire],[{...d,stat:'unknown'}]).length,0);
 assert.equal(R.geometryEffectPlan([source,...fire],[{...d,filter:{unknown:true}}]).length,0);
 assert.equal(R.geometryEffectPlan([source,make('f','z',1,1,{element:'feuer'})],[{...d,mode:'diagonal'}])[0].value,5);
 assert.equal(R.geometryEffectPlan([source,make('f','z',1,1,{element:'feuer'})],[d]).length,0);
 const isolated=make('IX-C05','iso',4,4);
 assert.equal(R.inventorySynergies([isolated],6,6).fx.elPct.leere,10);
 assert.equal(R.inventorySynergies([isolated,make('block','q',4,3)],6,6).fx.elPct.leere||0,0);
 const c07=make('IX-C07','c07',2,2);
 assert.equal(R.inventorySynergies([c07,make('sword','sw',1,2,{kind:'waffe',element:'feuer'})],6,6).fx.elPct.feuer,5);
 const c09=make('IX-C09','c09',2,2);
 assert.equal(R.inventorySynergies([c09,make('nature','n1',1,2,{element:'natur'}),make('nature','n2',3,2,{element:'natur'})],6,6).fx.hp,2);
});
test('Global inventory network recognizes connected cycles and isolated nodes',()=>{
 const node=(uid,x,y)=>({uid,x,y,cells:[[0,0]]});
 const a=node('a',0,0),b=node('b',1,0),c=node('c',1,1),d=node('d',0,1),e=node('e',5,5);
 const open=R.inventoryNetwork([a,b,c,e],a);
 assert.equal(open.members.length,3);assert.equal(open.edges,2);assert.equal(open.closed,false);
 const closed=R.inventoryNetwork([a,b,c,d,e],a);
 assert.equal(closed.members.length,4);assert.equal(closed.edges,4);assert.equal(closed.closed,true);
 assert.equal(R.inventoryNetwork([a,b],e).members.length,0);
});
console.log(count+' total wave 4B checks including declarative geometry and networks');

test('Global knowledge registry requires confirmed successful evidence and preserves categories',()=>{
 const defs=[{kind:'recipe',field:'recipeId',when:{context:'recipe-discovery'}}];
 const event={hostConfirmed:true,success:true,context:'recipe-discovery',recipeId:'healing-potion'};
 const old={recipe:['old','old','',null,' bad '],creature:['wolf']};
 const next=R.knowledgeTransition(old,event,defs);
 assert.equal(next.recipe.join(','),'old,healing-potion');
 assert.equal(next.creature.join(','),'wolf');
 assert.equal(old.recipe.length,5);
 assert.equal(R.knowledgeTransition(next,event,defs).recipe.length,2);
 for(const patch of [{hostConfirmed:false},{success:false},{context:'other'},{recipeId:' '},{recipeId:'x'.repeat(129)}])assert.equal(R.knowledgeTransition({}, {...event,...patch},defs).recipe.length,0);
 assert.equal(R.knowledgeTransition({},event,[{kind:'unknown',field:'recipeId'}]).recipe.length,0);
 assert.equal(R.hasKnowledge(next,'recipe','healing-potion'),true);
 assert.equal(R.hasKnowledge(next,'creature','healing-potion'),false);
 assert.equal(R.hasKnowledge(next,'unknown','healing-potion'),false);
 assert.equal(Object.keys(R.knowledgeState()).length,7);
});
test('B17 knowledge separates creature type from individual confirmed weakness',()=>{
 const e={hostConfirmed:true,probeOk:true,skill:'Tierkunde',context:'creature-investigation',creatureType:'wolf',targetId:'wolf-1'};
 const first=R.monsterHunterKnowledge({},e);
 assert.equal(first.knownTypes.join(','),'wolf');
 assert.equal(first.knownWeaknessTargets.length,0);
 const next=R.monsterHunterKnowledge(first,{...e,weaknessConfirmed:true});
 assert.equal(next.knownWeaknessTargets.join(','),'wolf-1');
 assert.equal(first.knownWeaknessTargets.length,0);
 assert.equal(R.monsterHunterKnowledge({}, {...e,hostConfirmed:false,weaknessConfirmed:true}).knownTypes.length,0);
 assert.equal(R.monsterHunterKnowledge({}, {...e,probeOk:false,weaknessConfirmed:true}).knownWeaknessTargets.length,0);
 const ctx={...next,creatureType:'wolf',targetId:'wolf-1'};
 const p=R.monsterHunterBonus([item('B17')],ctx);
 assert.equal(p.conditionResistance,10);assert.equal(p.damagePct,15);
 assert.equal(R.monsterHunterBonus([item('B17')],{...ctx,targetId:'wolf-2'}).damagePct,0);
 assert.equal(R.monsterHunterBonus([item('B17')],{...ctx,creatureType:'bear'}).conditionResistance,0);
 assert.equal(R.monsterHunterBonus([{...item('B17'),placed:false}],ctx).damagePct,0);
 assert.equal(R.monsterHunterBonus([],ctx).conditionResistance,0);
});
console.log(count+' total wave 4B checks including global knowledge');
