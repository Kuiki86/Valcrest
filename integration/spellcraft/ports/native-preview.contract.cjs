'use strict';
// Real-host W14 preview evidence. The source save is never passed to a mutable cast.
const A=require('node:assert/strict'),test=require('node:test');
const h=require(require('node:path').resolve(process.argv[2],'tests/helpers/host.cjs'));
const c=require('./catalog'),native=require('./native-standard');
const names=['newGame','startCombat','C','H','CORES','teachSpell','spellStats','payCost','cast','persistInit','persistValid'];
const rows=c.spellSnapshot().entries.filter(row=>row.nativeProfile);
A.equal(rows.length,35);
const copy=s=>JSON.parse(JSON.stringify(s));
function open(row){
 const g=h.load(names,{seed:7}),combat=h.combat(g),hero=g.H(),s=g.S(),enemy=combat.en[0];
 if(!hero.cores.includes(row.id))hero.cores.push(row.id);
 g.teachSpell(row.id);
 const spell=s.spells.find(x=>x.core===row.id);A.ok(spell,row.id);
 combat.target=enemy.id;enemy.hp=enemy.max=400;enemy.ac=0;enemy.res={};enemy.cond={};hero.hp=5;hero.mana=100;
 g.persistInit();A.ok(g.persistValid(s),row.id);
 return {g,hero,combat,enemy,s,spell};
}
function from(source){
 const g=h.load(names,{seed:7});h.combat(g);
 const s=g.S();for(const k of Object.keys(s))delete s[k];Object.assign(s,copy(source));
 A.ok(g.persistValid(s));return g;
}
function binding(row,x){
 return {effectId:row.id,spellId:x.spell.id,runId:x.s.persist.run_id,saveRevision:x.s.persist.revision,round:x.combat.round,targetId:x.enemy.id,catalogRevision:c.revision,verified:true,turnAllowed:true};
}
for(const row of rows)test(row.id+': actual native adapter cost, effect, isolation and save',()=>{
 const x=open(row),original=copy(x.s),q=binding(row,x),g=from(original);
 const stats=g.spellStats(g.S().spells.find(s=>s.id===q.spellId)),mana=g.H().mana,hp=g.H().hp;
 const r=native.preview(()=>g,q),after=copy(g.S()),combat=g.C(),hero=g.H(),enemy=combat.en.find(e=>e.id===q.targetId);
 A.equal(r.status,'preview');A.equal(r.quotedMana,stats.mana);A.equal(r.quotedHp,stats.hpCost);
 A.equal(r.manaSpent,stats.mana);A.equal(r.hpSpent,stats.hpCost);
 A.equal(hero.mana,mana-r.manaSpent);A.equal(r.stateDigest,c.hash(after));A.ok(g.persistValid(after));A.deepEqual(copy(x.s),original);
 switch(row.native.kind){
  case 'dmg':A.ok(enemy.hp<400);if(row.native.condition)A.ok(enemy.cond[row.native.condition]>0);break;
  case 'heal':A.ok(hero.hp>hp);break;
  case 'shield':A.ok(combat.shield>0);break;
  case 'coat':A.equal(combat.coat.el,row.native.element);A.equal(combat.coat.n,1);break;
  case 'haste':A.equal(combat.hasteUsed,1);A.equal(combat.haste,1);break;
  case 'levit':A.ok(combat.levR>combat.round);break;
  case 'deflect':A.ok(combat.deflR>combat.round);break;
  default:A.fail('unknown native operation '+row.native.kind);
 }
 const poor=from(original);poor.H().mana=stats.mana-1;const before=copy(poor.S());
 const denied=native.preview(()=>poor,q);A.equal(denied.status,'insufficient-resources');A.deepEqual(copy(poor.S()),before);
 const stale=from(original),staleBefore=copy(stale.S());
 A.throws(()=>native.preview(()=>stale,{...q,saveRevision:q.saveRevision+1}),/NATIVE_PREVIEW_STALE/);A.deepEqual(copy(stale.S()),staleBefore);
 A.equal(row.nativeProfile.personalRankMapping,null);A.equal(row.nativeProfile.previewOnly,true);
});
