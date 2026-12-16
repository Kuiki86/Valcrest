'use strict';
// Decision 60, family 1 (element shields) in the real native combat code:
// cost from the original fusion quote, shield from the unchanged
// shield_engine, absorption before the native shield, duration, save shape.
// Usage: node --test personal-combat.contract.cjs   (repository root as cwd)
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),h=require(path.join(root,'tests/helpers/host.cjs'));
const shield=require('../valcrest_spellcraft_work/shield_engine'),fusion=require('../valcrest_spellcraft_work/fusion_engine');
const names=['newGame','startCombat','C','H','hurtHero','heroTurnStart','payCost','spellcraftPersonalSpells','spellcraftPersonalCast','spellcraftPersonalCost','persistInit','persistValid','rc11EffectiveStat','maxHp','spellcraftVitalitySettle'];
const vitality=require('../valcrest_spellcraft_work/vitality_engine');
const strengthening=require('../valcrest_spellcraft_work/strengthening_engine'),sc=require('../valcrest_spellcraft_work/spellcraft');
const entry=(effectId,rank=1,family='elementShield')=>({schemaVersion:1,experimental:true,effectId,name:'Test',family,rank,discoveryRevision:1,catalogRevision:'x',profileDigest:'x',grantRequestId:'g1'});
function setup(effectId='pair:arkanschild:funke',rank=1,family='elementShield'){
 const g=h.load(names),c=h.combat(g),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{D1:entry(effectId,rank,family)}};hero.mana=50;hero.hp=hero.maxHp??hero.hp;
 for(const e of c.en)e.hp=999;
 return {g,c,s,hero};
}
test('the browser engine bundle is the unchanged original engine and up to date',()=>{
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'build-combat-engines.cjs'),'--check'],{cwd:root,stdio:'pipe'});
 const {g}=setup(),E=g.window.ValcrestSpellcraftCombat;
 A.deepEqual({...E.shield.profiles},{...shield.profiles});
 for(const id of Object.keys(shield.profiles))A.deepEqual([...E.quotes[id]],[1,2,3,4].map(r=>fusion.quote(id,50,r,{master:false})));
});
test('casting costs the original quote and creates the engine shield',()=>{
 for(const id of Object.keys(shield.profiles))for(const rank of [1,4]){
  const {g,c,hero}=setup(id,rank),mana=hero.mana,cost=fusion.quote(id,50,rank,{master:false});
  A.equal(g.spellcraftPersonalSpells().length,1);A.equal(g.spellcraftPersonalCost(g.S().spellcraft.personal.D1),cost);
  A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(hero.mana,mana-cost);
  const {discoveryId,id:_,...rest}=c.spellcraftShield,{id:__,...made}=shield.make(id,rank,'x');
  A.equal(discoveryId,'D1');A.deepEqual(rest,made);
 }
});
test('absorption follows shield_engine before the native shield; duration rank+1 turns',()=>{
 const {g,c,hero}=setup();
 g.spellcraftPersonalCast('D1');const hp=hero.hp;
 const s0=shield.make('pair:arkanschild:funke',1,'x'),r1=shield.absorb(s0,6,'feuer');
 g.hurtHero(6,'feuer',null);
 A.equal(hero.hp,hp-r1.remaining);A.equal(c.spellcraftShield.points,r1.points);
 const r2=shield.absorb({...s0,points:r1.points},20,'frost');
 c.shield=0;g.hurtHero(20,'frost',null);
 A.equal(c.spellcraftShield,undefined,'broken when its points are spent');A.ok(hero.hp<hp-r1.remaining);A.equal(r2.points,0);
 // Duration.
 g.spellcraftPersonalCast('D1');A.equal(c.spellcraftShield.remaining,2);
 g.heroTurnStart();A.equal(c.spellcraftShield.remaining,1);g.heroTurnStart();A.equal(c.spellcraftShield,undefined);
});
test('element shield absorbs before a native shield; physical melee bonus for the stone shield',()=>{
 const {g,c,hero}=setup('pair:arkanschild:steinhaut',2);
 g.spellcraftPersonalCast('D1');c.shield=5;c.shieldTr=[];const hp=hero.hp;
 const s0=shield.make('pair:arkanschild:steinhaut',2,'x'),melee=shield.absorb(s0,30,'phys','melee');
 g.hurtHero(30,null,{id:'x',ranged:false});
 A.equal(c.spellcraftShield,undefined);A.equal(melee.points,0);
 A.ok(hero.hp<=hp&&hero.hp>=hp-(melee.remaining),'native shield then takes the rest');
});
test('no mana, unknown family, invalid rank or missing engine: nothing happens',()=>{
 const {g,c,hero,s}=setup();hero.mana=1;const strip=x=>{const y=JSON.parse(JSON.stringify(x));y.combat.log=[];return y;},before=strip(s);
 A.equal(g.spellcraftPersonalCast('D1'),false);A.equal(c.spellcraftShield,undefined);A.deepEqual(strip(s),before);A.equal(hero.mana,1);
 s.spellcraft.personal.D1.family='other';A.equal(g.spellcraftPersonalSpells().length,0);A.equal(g.spellcraftPersonalCast('D1'),false);
 s.spellcraft.personal.D1={...entry('pair:arkanschild:funke'),rank:5};A.equal(g.spellcraftPersonalSpells().length,0);
 s.spellcraft.personal.D1=entry('pair:funke:frostsplitter');A.equal(g.spellcraftPersonalSpells().length,0);
 const w=g.window.ValcrestSpellcraftCombat;delete g.window.ValcrestSpellcraftCombat;
 s.spellcraft.personal.D1=entry('pair:arkanschild:funke');A.equal(g.spellcraftPersonalSpells().length,0);g.window.ValcrestSpellcraftCombat=w;
});
test('an active shield survives the save shape and still absorbs after reload',()=>{
 const {g,c,s}=setup();g.spellcraftPersonalCast('D1');g.persistInit();
 const copy=JSON.parse(JSON.stringify(s));A.ok(g.persistValid(copy));
 const {discoveryId,...core}=copy.combat.spellcraftShield;A.equal(shield.valid(core),true);
 const points=copy.combat.spellcraftShield.points;Object.assign(c,structuredClone(copy.combat));g.hurtHero(4,'feuer',null);A.ok(c.spellcraftShield.points<points);
});

// Decision 61: family 2, Arkane Stärkung and its attribute fusions.
const boosts={'pair:012:steinhaut':'STR','pair:012:sturmruf':'GES','pair:012:natur_heilung':'KON','pair:012:ERK-01':'INT'};
test('family 2 tables are the original strengthening rules and quotes',()=>{
 const {g}=setup(),E=g.window.ValcrestSpellcraftCombat.strengthening;
 A.deepEqual([...E.rules].map(x=>({...x})),[1,2,3,4,5].map(r=>{const x=strengthening.rules(r);return {bonus:x.bonus,rounds:x.rounds};}));
 A.equal(E.core,'012');A.equal(E.coreMana,sc.inspect('012').mana);A.deepEqual([...E.variants],strengthening.variants);
 A.deepEqual({...E.fusions},boosts);A.equal(Object.hasOwn(E.fusions,'pair:006:012'),false,'grip needs a construct');
});
test('attribute fusions: cost, bonus on the effective attribute, duration, Konstitution regeneration',()=>{
 for(const [id,attr] of Object.entries(boosts))for(const rank of [1,4]){
  const {g,c,hero}=setup(id,rank,'boost'),q=strengthening.rules(rank),base=g.rc11EffectiveStat(hero,attr),mana=hero.mana;
  A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(hero.mana,mana-fusion.quote(id,50,rank,{master:false}));
  A.equal(g.rc11EffectiveStat(hero,attr),base+q.bonus);A.equal(c.spellcraftBoost.remaining,q.rounds);
  if(attr==='KON'){hero.hp=1;g.heroTurnStart();A.equal(hero.hp,1+Math.min(rank,g.maxHp()-1));}else g.heroTurnStart();
  for(let i=1;i<q.rounds;i++)g.heroTurnStart();
  A.equal(c.spellcraftBoost,undefined);A.equal(g.rc11EffectiveStat(hero,attr),base);
 }
});
test('core 012: chosen attribute; stacking as in strengthening_engine; invalid choice costs nothing',()=>{
 const {g,c,hero,s}=setup('012',3,'strengthening');const mana=hero.mana;
 A.equal(g.spellcraftPersonalCast('D1','XYZ'),false);A.equal(hero.mana,mana);
 A.equal(g.spellcraftPersonalCast('D1','INT'),true);A.equal(hero.mana,mana-sc.inspect('012').mana);
 A.equal(c.spellcraftBoost.bonus,strengthening.rules(3).bonus);A.equal(c.spellcraftBoost.regen,false);
 s.spellcraft.personal.D1.rank=1;const active=structuredClone(c.spellcraftBoost);
 A.equal(g.spellcraftPersonalCast('D1','STR'),true,'weaker: mana spent, effect unchanged');A.deepEqual(c.spellcraftBoost,active);
 s.spellcraft.personal.D1.rank=5;A.equal(g.spellcraftPersonalCast('D1','GES'),true);A.equal(c.spellcraftBoost.attribute,'GES');A.equal(c.spellcraftBoost.bonus,6);
 const off=g.rc11EffectiveStat(hero,'GES');g.S().combat=null;A.equal(g.rc11EffectiveStat(hero,'GES'),off-6,'only during the combat');
 s.spellcraft.personal.D1.rank=6;A.equal(g.spellcraftPersonalSpells().length,0);
});

// Decision 63: family 3, Segen der Vitalität and Lebensbastion.
test('family 3 tables are the original vitality rules',()=>{
 const {g}=setup(),E=g.window.ValcrestSpellcraftCombat.vitality;
 A.deepEqual([...E.rules].map(x=>({...x})),[1,2,3,4,5].map(r=>{const x=vitality.rules(r);return {bonus:x.bonus,duration:x.duration};}));
 A.equal(E.core,'019');A.equal(E.coreMana,sc.inspect('019').mana);A.deepEqual({...E.fusions},{'pair:019:arkanschild':'bastion'});A.equal(E.bastionDivisor,4);
});
test('blessing: max and current LP up for the combat, refresh, duration end and combat end as in vitality_engine',()=>{
 for(const rank of [1,5]){
  const {g,c,hero,s}=setup('019',rank,'vitality'),q=vitality.rules(rank),max=g.maxHp(),mana=hero.mana;hero.hp=max-3;
  A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(hero.mana,mana-sc.inspect('019').mana);
  A.equal(g.maxHp(),max+q.bonus);A.equal(hero.hp,max-3+q.bonus);
  for(let i=1;i<q.duration;i++)g.heroTurnStart();A.ok(hero.spellcraftVitality);g.heroTurnStart();
  A.equal(hero.spellcraftVitality,undefined);A.equal(g.maxHp(),max);A.equal(hero.hp,Math.min(max,Math.max(1,max-3)));
 }
 const {g,hero,s}=setup('019',1,'vitality'),max=g.maxHp();
 g.spellcraftPersonalCast('D1');s.spellcraft.personal.D1.rank=3;g.spellcraftPersonalCast('D1');
 A.equal(g.maxHp(),max+vitality.rules(3).bonus,'stronger refresh raises the bonus');A.equal(hero.hp,max+vitality.rules(1).bonus,'refresh adds no LP');
 A.equal(hero.spellcraftVitality.remaining,vitality.rules(3).duration);
 hero.hp=2;g.S().combat=null;g.spellcraftVitalitySettle();A.equal(hero.spellcraftVitality,undefined);A.equal(hero.hp,1,'temporary LP vanish, at least 1 LP');
});
test('Lebensbastion: pool floor(max/4) absorbs before the element shield; another blessing blocks without cost',()=>{
 const {g,c,hero,s}=setup('pair:019:arkanschild',1,'vitalityFusion');
 s.spellcraft.personal.D2=entry('pair:arkanschild:funke',1);s.spellcraft.personal.D3=entry('019',1,'vitality');
 A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(hero.spellcraftVitality.pool,Math.floor(g.maxHp()/4));
 const mana=hero.mana;A.equal(g.spellcraftPersonalCast('D3'),false);A.equal(hero.mana,mana,'different blessing: no cost');
 g.spellcraftPersonalCast('D2');const pool=hero.spellcraftVitality.pool,shieldPts=c.spellcraftShield.points,hp=hero.hp;c.shield=0;
 g.hurtHero(pool+3,'feuer',null);
 A.equal(hero.spellcraftVitality.pool,0);const r=shield.absorb(shield.make('pair:arkanschild:funke',1,'x'),3,'feuer');
 A.equal(c.spellcraftShield.points,r.points);A.equal(hero.hp,hp-r.remaining);A.ok(shieldPts>c.spellcraftShield.points);
});
test('Titanengestalt absorbs up to its rank before shields (fusion_rules.absorb)',()=>{
 const {g,c,hero}=setup('pair:012:steinhaut',3,'boost');g.spellcraftPersonalCast('D1');c.shield=0;const hp=hero.hp;
 g.hurtHero(2,'phys',null);A.equal(hero.hp,hp,'2 ≤ rank 3 absorbed');g.hurtHero(5,'phys',null);A.equal(hero.hp,hp-2);
});
