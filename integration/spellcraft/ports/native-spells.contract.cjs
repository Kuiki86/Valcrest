'use strict';
// Exercise the native standard form before enemyTurn can consume the observed status.
const A=require('node:assert/strict');
const h=require(require('node:path').resolve(process.argv[2],'tests/helpers/host.cjs'));
const catalog=require('./catalog'),fusion=require('../valcrest_spellcraft_work/fusion_engine');
const rows=catalog.spellSnapshot().entries;
const names=['newGame','startCombat','C','H','CORES','teachSpell','spellStats','payCost','cast','persistInit','persistValid'];
const ids=Object.keys(require('./host.json').cores);
A.equal(ids.length,45);
for(const id of ids){
 const g=h.load(names,{seed:7}),c=h.combat(g),hero=g.H(),s=g.S(),e=c.en[0],core=g.CORES[id];
 const row=rows.find(x=>x.id===id);
 A.equal(row.kind,core.fus?'element':'core',id);
 A.equal(row.costs.baseMana,core.m,id);
 A.deepEqual(row.native,{kind:core.k,element:core.el,dice:core.dc??null,condition:core.cond??null},id);
 if(!hero.cores.includes(id))hero.cores.push(id);
 g.teachSpell(id);
 const spell=s.spells.find(x=>x.core===id);A.ok(spell,id);
 c.target=e.id;e.hp=e.max=400;e.ac=0;e.res={};e.cond={};hero.hp=5;
 g.persistInit();
 const stats=g.spellStats(spell);
 A.equal(stats.hpCost,0,id);A.ok(stats.mana>0,id);
 hero.mana=stats.mana-1;
 A.equal(g.payCost(stats,spell),false,id);A.equal(hero.mana,stats.mana-1,id);
 hero.mana=stats.mana;
 A.equal(g.payCost(stats,spell),true,id);A.equal(hero.mana,0,id);
 g.cast(spell,0);
 switch(core.k){
  case 'dmg':
   A.ok(e.hp<400,id);
   if(core.cond)A.ok(e.cond[core.cond]>0,id);
   break;
  case 'heal':A.ok(hero.hp>5,id);break;
  case 'shield':A.ok(c.shield>0,id);break;
  case 'coat':A.equal(c.coat.el,core.el,id);A.equal(c.coat.n,1,id);break;
  case 'haste':A.equal(c.hasteUsed,1,id);A.equal(c.haste,1,id);break;
  case 'levit':A.ok(c.levR>c.round,id);break;
  case 'deflect':A.ok(c.deflR>c.round,id);break;
  default:A.fail('Untested core kind '+core.k);
 }
 const saved=JSON.parse(JSON.stringify(s)),migrated=fusion.migrate(saved);
 A.ok(g.persistValid(migrated),id);
 A.deepEqual(migrated.combat,saved.combat,id);A.deepEqual(migrated.hero,saved.hero,id);
 A.deepEqual(migrated.spells,saved.spells,id);
 A.deepEqual(fusion.migrate(JSON.parse(JSON.stringify(migrated))),migrated,id);
}
console.log('PASS 45 native standard spells, effective costs, effects and save round trips');
