'use strict';
const {ref}=require('./combat-reference.cjs');// adopted reference values (decision 84)
// Decision 60, family 1 (element shields) in the real native combat code:
// cost from the original fusion quote, shield from the unchanged
// shield_engine, absorption before the native shield, duration, save shape.
// Usage: node --test personal-combat.contract.cjs   (repository root as cwd)
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),h=require(path.join(root,'tests/helpers/host.cjs'));
const shield=ref('shield_engine'),fusion=ref('fusion_engine');
const names=["newGame", "startCombat", "C", "H", "hurtHero", "heroTurnStart", "payCost", "spellcraftPersonalSpells", "spellcraftPersonalCast", "spellcraftPersonalCost", "persistInit", "persistValid", "rc11EffectiveStat", "maxHp", "spellcraftVitalitySettle", "heroCond", "rc11ForcedHeroMove", "rc11MoveBudget", "spellcraftLightContact", "enemyTurn", "inG", "gFree", "attack", "weaponsInBag", "IT", "spellcraftFormOptions", "spellcraftFormAttack", "spellcraftFormBlocks", "gReach", "gk", "coreRank", "spellcraftPersonalRank", "spellcraftSceneAvoid", "spellcraftInNullzone", "spellcraftBannOptions", "rc11EnemySpellBlocked", "roleAct", "chkBonus", "maxMana", "spellcraftReactionExpire", "PATHS", "SUBAB", "subName", "rc11DuelCounter", "spellcraftPersonalKnown", "spellcraftFamilyLabel", "EL", "elMult", "spellcraftCommandList", "hitEnemy", "dHero", "spellcraftConstructAct", "spellcraftHeldTurn", "spellcraftConstructTick", "gMk", "spellcraftTakeDecoy", "gMoveEnemyToward", "spellcraftSummonAct", "spellcraftSummonCommand", "spellcraftSummonTick", "spellcraftSummonOriginal", "spellcraftSummonOptions", "spellcraftShadowAura", "spellcraftGhostDistracts", "spellcraftWardMove", "spellcraftWardRemote", "spellcraftWardRelease", "spellcraftWardReconcile", "spellcraftWardTargets", "spellcraftWardInteract", "gHeroMove", "gCombat2Action", "gCombat2Remember", "spellcraftSignalTick", "spellcraftSignalObserve", "spellcraftSignalPulse", "spellcraftSignalKnown", "spellcraftSignalConcentration", "spellcraftSignalLearnItem", "spellcraftImpulseResolve", "spellcraftImpulseAdjust", "spellcraftImpulseActive", "spellcraftImpulseResists", "spellcraftImpulseTick", "spellcraftImpulseCell", "gPush", "mkEnemy", "spellcraftEnemyHears", "spellcraftSoundPropagation", "spellcraftSoundCast", "spellcraftSoundAnchor", "spellcraftStructureTargets", "spellcraftConstructUnit", "spellcraftSummonUnit", "allyAll", "allyCond", "allyHurt", "allyAttacked", "allyTargetFor", "allyHeldTurn", "alliesAct", "spellcraftDisEnemyTargets", "spellcraftRepairItems", "spellcraftCorrosionTick", "spellcraftHeroCorrosionTick", "spellcraftStructureHp", "spellcraftStructureMax", "combatRun", "spellcraftStorySpells", "spellcraftStoryCast", "spellcraftSealTargets", "spellcraftSealOf", "spellcraftSeals", "spellcraftDecayTick", "spellcraftJumpTargets", "spellcraftFormBlocks", "spellcraftAstralBlocks", "spellcraftCorpses", "spellcraftCorpseTargets", "spellcraftFieldResolve", "spellcraftFieldSilenced", "spellcraftBoomTargets", "spellcraftFieldAnchor", "gCombat2Line", "allyStatus", "spellcraftFieldStatus", "rc11EnemySpells", "spellcraftConstructStrike", "spellcraftFusionAbsorb", "spellcraftAuraMalus", "spellcraftAuraResist", "spellcraftAuraRetaliate", "heroCond"];
const vitality=ref('vitality_engine');
const strengthening=ref('strengthening_engine'),sc=ref('spellcraft');
const entry=(effectId,rank=1,family='elementShield')=>({schemaVersion:1,experimental:true,effectId,name:'Test',family,rank,discoveryRevision:1,catalogRevision:'x',profileDigest:'x',grantRequestId:'g1'});
function setup(effectId='pair:arkanschild:funke',rank=1,family='elementShield'){
 const g=h.load(names),c=h.combat(g),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{D1:entry(effectId,rank,family)}};hero.mana=50;hero.hp=hero.maxHp??hero.hp;
 for(const e of c.en)e.hp=999;
 return {g,c,s,hero};
}
test('the combat engine data is game code and matches the adopted reference (decision 84)',()=>{
 A.ok(!require('node:fs').readFileSync(path.join(root,'data/spellcraft-combat-engines.js'),'utf8').includes('valcrest_spellcraft_work'),'no build path into the Spellcraft working folder');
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
 A.equal(E.core,'019');A.equal(E.coreMana,sc.inspect('019').mana);A.deepEqual({...E.fusions},{'pair:019:arkanschild':'bastion','pair:019:heiligeslicht':'light','pair:019:steinhaut':'steadfast'});
 for(const [id,effect] of Object.entries(E.fusions))A.equal(ref('port:catalog').operation(id).effect,effect);A.equal(E.bastionDivisor,4);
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
// Decision 64: host meaning of the fusion_rules.modifiers magnitudes.
const rules=ref('fusion_rules');
test('engine modifiers: steadfast and light give the rank, GES movement the rank',()=>{
 A.match(rules.modifiers.toString(),/stunResistance:v\.rank,pushResistance:v\.rank/);
 A.match(rules.modifiers.toString(),/lightDamage=v\.rank/);A.match(rules.modifiers.toString(),/movement=b\.rank/);
});
test('Standhaftigkeit: +10 % stun resistance per rank, other conditions unchanged',()=>{
 for(const rank of [1,2,4]){
  const {g,c,hero}=setup('pair:019:steinhaut',rank,'vitalityFusion');g.math.random=()=>(rank*10-5)/100;
  A.equal(g.heroCond('stunned',1,null),true,'no blessing: stunned');delete c.hc?.stunned;delete hero.hc?.stunned;
  A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(hero.spellcraftVitality.effect,'steadfast');
  A.equal(g.heroCond('stunned',1,null),false,'rank '+rank+': resisted');
  g.math.random=()=>(rank*10+5)/100;A.equal(g.heroCond('stunned',1,null),true,'above the bonus: stunned');
 }
 const {g}=setup('pair:019:steinhaut',2,'vitalityFusion');g.spellcraftPersonalCast('D1');g.math.random=()=>.15;
 A.equal(g.heroCond('burning',2,null),true,'other conditions unchanged');
});
test('Standhaftigkeit: +10 % resistance against forced movement',()=>{
 const free=(g,c)=>{const [x,y]=c.g.h;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]])if(g.inG(x+dx,y+dy)&&g.gFree(x+dx,y+dy))return [x+dx,y+dy];throw Error('no free cell')};
 {const {g,c}=setup('pair:019:steinhaut',2,'vitalityFusion');g.math.random=()=>.15;const [x,y]=free(g,c);A.equal(g.rc11ForcedHeroMove(x,y,true),true);}
 const {g,c}=setup('pair:019:steinhaut',2,'vitalityFusion');g.spellcraftPersonalCast('D1');g.math.random=()=>.15;
 const pos=[...c.g.h],[x,y]=free(g,c);A.equal(g.rc11ForcedHeroMove(x,y,true),false);A.deepEqual([...c.g.h],pos);
});
test('Segen des Lichts: rank light damage to undead on contact, both directions; living foes untouched',()=>{
 const {g,c,hero}=setup('pair:019:heiligeslicht',3,'vitalityFusion'),e=c.en[0];
 e.undead=true;e.hp=50;g.spellcraftLightContact(e);A.equal(e.hp,50,'no blessing, no damage');
 A.equal(g.spellcraftPersonalCast('D1'),true);g.spellcraftLightContact(e);A.equal(e.hp,47);
 e.undead=false;g.spellcraftLightContact(e);A.equal(e.hp,47,'only undead');
 // Undead strikes the hero in melee during the real enemy turn.
 e.undead=true;e.ranged=false;e.hp=50;e.atk=99;const [hx,hy]=c.g.h;
 const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>g.inG(x,y)&&g.gFree(x,y));e.x=cell[0];e.y=cell[1];
 hero.hp=g.maxHp();const log=c.log.length;g.enemyTurn();
 A.ok(c.log.slice(log).some(l=>/Segen des Lichts: .* erleidet 3 Lichtschaden/.test(typeof l==='string'?l:l.t??JSON.stringify(l))),'contact damage in the enemy turn');
});
test('Schnelligkeit des Sturms: +1 movement field, +2 from rank 3',()=>{
 const base=(()=>{const {g}=setup('pair:012:sturmruf',1,'boost');return g.rc11MoveBudget()})();
 for(const [rank,plus] of [[1,1],[2,1],[3,2],[4,2]]){const {g}=setup('pair:012:sturmruf',rank,'boost');A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(g.rc11MoveBudget(),base+plus,'rank '+rank);}
 const {g}=setup('pair:012:ERK-01',4,'boost');g.spellcraftPersonalCast('D1');A.equal(g.rc11MoveBudget(),base,'Arkane Erleuchtung: attribute only');
});
test('Segen des Lichts: a melee hit by the hero on an undead is contact too',()=>{
 const {g,c,hero}=setup('pair:019:heiligeslicht',2,'vitalityFusion'),e=c.en[0];
 const w=g.weaponsInBag().find(i=>!g.IT[i.def].tags.some(t=>t==='Fernwaffe'||t==='Feuerwaffe'));A.ok(w,'starter melee weapon');
 g.spellcraftPersonalCast('D1');e.undead=true;e.hp=999;e.ac=-99;const [hx,hy]=c.g.h;
 const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>g.inG(x,y)&&g.gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id;
 const log=c.log.length;g.attack(w);
 A.ok(c.log.slice(log).some(l=>/Segen des Lichts: .* erleidet 2 Lichtschaden/.test(typeof l==='string'?l:l.t??JSON.stringify(l))),'contact damage on the hero hit');
});
// Decision 65: core rank by use (native core XP) and family 4, Gestaltwandlung.
const transformation=ref('transformation_engine');
const coreEntry=(effectId,family)=>({schemaVersion:1,source:'lesson',experimental:false,effectId,name:'Test',family,rank:1});
function formSetup(effectId='G-023',family='transformation',xp=0){
 const g=h.load(names),c=h.combat(g),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{D1:family==='transformation'?coreEntry(effectId,family):entry(effectId,1,family)}};hero.mana=99;hero.coreXp={'G-023':xp};
 for(const e of c.en){e.hp=999;e.atk=-99}
 return {g,c,s,hero};
}
const adjacent=(g,c,e)=>{const [hx,hy]=c.g.h;const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>g.inG(x,y)&&g.gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id};
const logged=(c,from,re)=>c.log.slice(from).some(l=>re.test(typeof l==='string'?l:l.t??JSON.stringify(l)));
test('family 4 tables are the original transformation engine',()=>{
 const {g}=formSetup(),T=g.window.ValcrestSpellcraftCombat.transformation;
 for(const f of ['cat','wolf','raven','bear'])A.deepEqual({...T.profiles[f]},transformation.profile(f));
 A.deepEqual([...T.rules].map(x=>x.duration),[1,2,3,4,5].map(r=>transformation.rules(r).duration));
 A.deepEqual({...T.fusions},{[transformation.SHADOW]:'shadow',[transformation.ARMOR]:'armor',[transformation.WIND]:'wind',[transformation.WILD]:'wild'});
 A.equal(T.core,transformation.CORE);A.equal(T.coreMana,sc.inspect('G-023').mana);
 for(const id of Object.keys(T.fusions))A.deepEqual([...g.window.ValcrestSpellcraftCombat.quotes[id]],[1,2,3,4].map(r=>fusion.quote(id,50,r,{master:false})));
});
test('core rank rises by use like a native core (min I, max IV); each cast gives one core XP',()=>{
 const {g,s,hero}=formSetup();s.spellcraft.personal.V=coreEntry('019','vitality');
 A.equal(g.spellcraftPersonalRank(s.spellcraft.personal.V),1);
 for(const [xp,rank] of [[0,1],[10,1],[30,2],[75,3],[150,4],[999,4]]){hero.coreXp['019']=xp;A.equal(g.spellcraftPersonalRank(s.spellcraft.personal.V),rank,'xp '+xp);}
 hero.coreXp['019']=75;const max=g.maxHp();A.equal(g.spellcraftPersonalCast('V'),true);A.equal(g.maxHp(),max+vitality.rules(3).bonus,'rank III blessing');
 A.equal(hero.coreXp['019'],76);A.equal(s.spellcraft.personal.V.rank,1,'stored entry unchanged');
});
test('Gestaltwandlung: forms by core rank; cat at rank I with the engine attributes, movement and duration',()=>{
 const {g,c,hero,s}=formSetup();const e=s.spellcraft.personal.D1;
 A.deepEqual(g.spellcraftFormOptions({...e,rank:1}),['cat']);A.deepEqual(g.spellcraftFormOptions({...e,rank:4}),['cat','wolf','raven','bear']);
 A.equal(g.spellcraftPersonalCast('D1','wolf'),false,'wolf needs rank II');A.equal(hero.mana,99);
 const str=g.rc11EffectiveStat(hero,'STR'),ges=g.rc11EffectiveStat(hero,'GES'),move=g.rc11MoveBudget();
 A.equal(g.spellcraftPersonalCast('D1','cat'),true);A.equal(hero.mana,99-sc.inspect('G-023').mana);A.equal(hero.coreXp['G-023'],1);
 A.equal(c.spellcraftForm.form,'cat');A.equal(c.spellcraftForm.remaining,transformation.rules(1).duration);
 A.equal(g.rc11EffectiveStat(hero,'STR'),str-6);A.equal(g.rc11EffectiveStat(hero,'GES'),ges+4);A.equal(g.rc11MoveBudget(),move+1,'ceil(5/2)=3 fields');
 const mana=hero.mana;A.equal(g.spellcraftPersonalCast('D1','cat'),false,'no casting in animal form');A.equal(hero.mana,mana);
 for(let i=1;i<transformation.rules(1).duration;i++)g.heroTurnStart();A.ok(c.spellcraftForm);g.heroTurnStart();
 A.equal(c.spellcraftForm,undefined);A.equal(g.rc11EffectiveStat(hero,'STR'),str);
});
test('movement per form: half the engine value rounded up',()=>{
 for(const [form,fields] of [['cat',3],['wolf',3],['raven',4],['bear',2]]){const {g}=formSetup('G-023','transformation',150),base=g.rc11MoveBudget();g.spellcraftPersonalCast('D1',form);A.equal(g.rc11MoveBudget(),base-2+fields,form);}
});
test('blocked actions in animal form; natural attack like a melee weapon with the form dice',()=>{
 const {g,c,hero}=formSetup('G-023','transformation',30),e=c.en[0];
 A.equal(g.spellcraftFormBlocks('atk'),false,'human form');
 g.spellcraftPersonalCast('D1','wolf');
 for(const a of ['atk','fist','castNow','personalCast','useC','parley','rc39Pause','ability','gbarrel'])A.equal(g.spellcraftFormBlocks(a),true,a);
 for(const a of ['flee','advance','retreat','gshove','secondWind','formAttack'])A.equal(g.spellcraftFormBlocks(a),false,a);
 e.ac=-99;e.hp=999;const [hx,hy]=c.g.h;e.x=hx+4<10?hx+4:hx-4;e.y=hy;c.target=e.id;
 if(!g.inG(e.x,e.y)){e.x=hx;e.y=hy+4}
 A.equal(g.spellcraftFormAttack(),false,'too far');adjacent(g,c,e);
 g.math.random=()=>.5;let log=c.log.length;A.equal(g.spellcraftFormAttack(),true);const d=999-e.hp;A.ok(d>=2&&d<=12,'2W6 '+d);A.ok(logged(c,log,/Wolf trifft/));
 g.math.random=()=>.9999;e.hp=999;log=c.log.length;g.spellcraftFormAttack();A.ok(logged(c,log,/kritisch/));A.ok(999-e.hp>=4&&999-e.hp<=24,'4W6 on a natural 20');
 e.ac=99;g.math.random=()=>.01;e.hp=999;g.spellcraftFormAttack();A.equal(e.hp,999,'natural 1 misses');
});
test('fusions need core rank II or more; Gepanzerte Tiergestalt absorbs after the element shield',()=>{
 {const {g,hero}=formSetup('pair:G-023:steinhaut','transformationFusion',0);A.equal(g.spellcraftPersonalCast('D1','cat'),false);A.equal(hero.mana,99,'no cost');}
 const {g,c,hero,s}=formSetup('pair:G-023:steinhaut','transformationFusion',30);
 A.equal(g.spellcraftPersonalCast('D1','wolf'),true);A.equal(c.spellcraftForm.armorPoints,10);A.equal(c.spellcraftForm.effect,'armor');
 delete c.spellcraftForm;s.spellcraft.personal.D2=entry('pair:arkanschild:funke',1);
 A.equal(g.spellcraftPersonalCast('D2'),true);A.equal(g.spellcraftPersonalCast('D1','wolf'),true);c.shield=0;const hp=hero.hp;
 const r=shield.absorb(shield.make('pair:arkanschild:funke',1,'x'),15,'feuer');g.hurtHero(15,'feuer',null);
 A.equal(c.spellcraftForm.armorPoints,Math.max(0,10-r.remaining),'armour takes what the element shield lets through');A.equal(hero.hp,hp-Math.max(0,r.remaining-10));
});
test('Gepanzerte Tiergestalt: pool takes damage before the native shield and the hero',()=>{
 const {g,c,hero}=formSetup('pair:G-023:steinhaut','transformationFusion',30);g.spellcraftPersonalCast('D1','cat');c.shield=0;const hp=hero.hp;
 g.hurtHero(4,'phys',null);A.equal(hero.hp,hp);A.equal(c.spellcraftForm.armorPoints,6);
 g.hurtHero(9,'phys',null);A.equal(c.spellcraftForm.armorPoints,0);A.equal(hero.hp,hp-3);
});
test('Sturmflügel only as raven (core III); flight ignores terrain costs and passes over obstacles',()=>{
 {const {g}=formSetup('pair:G-023:sturmruf','transformationFusion',30);A.deepEqual(g.spellcraftFormOptions(g.S().spellcraft.personal.D1),[],'raven needs III');}
 const {g,c}=formSetup('pair:G-023:sturmruf','transformationFusion',75),e=g.S().spellcraft.personal.D1;
 A.deepEqual(g.spellcraftFormOptions(e),['raven']);
 for(const x of c.en){x.x=0;x.y=0}const [hx,hy]=c.g.h;c.g.t=c.g.t||{};
 const tx=hx+2<g.window.innerWidth&&g.inG(hx+2,hy)?1:-1;
 for(const dy of [-1,0,1])if(g.inG(hx+tx,hy+dy))c.g.t[g.gk(hx+tx,hy+dy)]='deckung';
 const walk=g.gReach(hx,hy,4,'hero')[g.gk(hx+2*tx,hy)];
 A.equal(g.spellcraftPersonalCast('D1','raven'),true);
 const fly=g.gReach(hx,hy,4,'hero');A.equal(fly[g.gk(hx+2*tx,hy)],2,'straight over the cover');A.ok(walk==null||walk>2);
 A.equal(fly[g.gk(hx+tx,hy)],undefined,'cannot land on cover');
});
test('Wildnisgestalt regenerates its rank each hero turn',()=>{
 const {g,c,hero}=formSetup('pair:G-023:natur_heilung','transformationFusion',30);g.spellcraftPersonalCast('D1','wolf');hero.hp=g.maxHp()-5;
 g.heroTurnStart();A.equal(hero.hp,g.maxHp()-4);
});
test('Schattenpelz: only the first enemy attack of each enemy turn has disadvantage',()=>{
 const {g,c,hero}=formSetup('pair:G-023:trugbild','transformationFusion',30);g.spellcraftPersonalCast('D1','cat');
 c.en.push({...c.en[0],id:'e2',name:'Zweite Wache'});for(const e of c.en){e.ranged=true;e.hp=999}
 const log=c.log.length;g.enemyTurn();
 A.equal(c.log.slice(log).filter(l=>/Schattenpelz/.test(typeof l==='string'?l:l.t??JSON.stringify(l))).length,1);
 const log2=c.log.length;g.enemyTurn();A.equal(c.log.slice(log2).filter(l=>/Schattenpelz/.test(typeof l==='string'?l:l.t??JSON.stringify(l))).length,1,'again next enemy turn');
});
// Decision 66: pure stances stay usable in animal form; weapon counters do not fire.
test('animal form: stances allowed, other origin abilities blocked; Riposte strikes with the form dice',()=>{
 const {g,c,hero}=formSetup('G-023','transformation',30);g.spellcraftPersonalCast('D1','wolf');
 const find=id=>{for(const [o,paths] of Object.entries(g.PATHS))for(const [pi,p] of paths.entries())for(const [si,sub] of (p[1]||[]).entries())if(g.SUBAB[sub[0]]?.[2]===id)return [o,pi,si];return null};
 for(const [id,allowed] of [['schildwall',true],['kampfrausch',true],['baerengeist',true],['banner',true],['riposte',true],['gottschlag',false],['inferno',false],['hinrichtung',false]]){
  const f=find(id);if(!f)continue;hero.origin=f[0];hero.path=f[1];hero.sub=f[2];
  A.equal(g.SUBAB[g.subName()][2],id);A.equal(g.spellcraftFormBlocks('ability'),!allowed,id);
 }
 A.equal(g.rc11DuelCounter(c.en[0],true),false,'no weapon counter in animal form');
 const e=c.en[0];adjacent(g,c,e);e.ranged=false;e.atk=-99;e.hp=999;c.counter=2;
 const sm=Math.max(Math.floor((g.rc11EffectiveStat(hero,'GES')-10)/2),Math.floor((g.rc11EffectiveStat(hero,'STR')-10)/2));
 g.enemyTurn();const d=999-e.hp;A.ok(d>=2+sm&&d<=12+sm,'Riposte as wolf: 2W6+'+sm+', got '+d);
});
// Decision 67: Erkenntnis in combat.
const fusionRules=ref('fusion_rules'),perception=ref('perception_engine');
function insightSetup(effectId,rank=1,family='insight',enemies){
 const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{D1:family==='insight'?entry(effectId,rank,'insight'):coreEntry(effectId,family)}};hero.mana=99;hero.coreXp={};
 for(const e of c.en){e.hp=e.max=40;e.atk=-99}
 return {g,c,s,hero};
}
const lines=(c,from)=>c.log.slice(from).map(l=>typeof l==='string'?l:l.t??JSON.stringify(l));
test('family 5 tables: insight limits and sensor rules from the engine',()=>{
 const {g}=insightSetup('pair:ERK-01:heiligeslicht'),I=g.window.ValcrestSpellcraftCombat.insight,c=ref('port:catalog');
 for(const [id,f] of Object.entries(I.fusions)){const op=c.operation(id);A.equal(f.effect,op.effect);
  A.deepEqual(f.limits.map(x=>({...x})),[1,2,3,4].map(r=>fusionRules.insightLimits({cores:op.cores,effect:op.effect},r)));
  A.deepEqual([...g.window.ValcrestSpellcraftCombat.quotes[id]],[1,2,3,4].map(r=>fusion.quote(id,50,r,{master:false})));}
 A.deepEqual(I.sensor.map(x=>({...x})),[1,2,3,4,5].map(r=>({radius:perception.rules(r).sensorRadius,rounds:perception.rules(r).sensorRounds})));
 for(const k of ['ERK-01','ERK-02','ERK-03'])A.equal(I.cores[k].mana,sc.inspect(k).mana);
 A.deepEqual(Object.values(I.fusions).filter(f=>f.limits[0].range>1).map(f=>f.effect).sort(),['hextech','life','outline','rift','veilTrace']);
});
test('single-subject insights: adjacent target in sight, real values, cost; nothing without a target',()=>{
 const {g,c,hero,s}=insightSetup('pair:ERK-01:heiligeslicht',1,'insight',[{name:'Feuergeist',level:2,tier:'elite',element:'feuer'}]),e=c.en[0];
 const [hx,hy]=c.g.h;e.x=hx+3<8&&g.inG(hx+3,hy)?hx+3:hx-3;e.y=hy;c.target=e.id;
 const mana=hero.mana;A.equal(g.spellcraftPersonalCast('D1'),false,'too far');A.equal(hero.mana,mana);
 adjacent(g,c,e);let log=c.log.length;A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(hero.mana,mana-fusion.quote('pair:ERK-01:heiligeslicht',50,1,{master:false}));
 const weak=Object.keys(g.EL).filter(a=>g.elMult(a,'feuer')>1).map(a=>g.EL[a][0]).join(', ');
 A.ok(lines(c,log).some(l=>l.includes('Element Feuer')&&l.includes('Feuer (eigenes Element, halber Schaden)')&&l.includes('Schwächen: '+weak)),lines(c,log).join('|'));
 for(const [id,re] of [['pair:ERK-01:steinhaut',/Rüstungsklasse \d+ · Schild \d+/],['pair:ERK-01:natur_heilung',/40 von 40 LP · Zustände: keine/],['pair:ERK-01:trugbild',/kein Schleier/]]){
  s.spellcraft.personal.D1=entry(id,1,'insight');hero.mana=99;log=c.log.length;A.equal(g.spellcraftPersonalCast('D1'),true,id);A.ok(lines(c,log).some(l=>re.test(l)),id+' '+lines(c,log).join('|'));}
 e.veil={type:'illusion',level:2};s.spellcraft.personal.D1=entry('pair:ERK-01:trugbild',1,'insight');log=c.log.length;g.spellcraftPersonalCast('D1');
 A.ok(lines(c,log).some(l=>l.includes('Schleier: Illusion Stufe 2')));A.equal(e.scInsight.veil,true);
});
test('area insights: rank+1 nearest enemies within 2+rank fields; Lebenssinn and Sphärenradar values',()=>{
 const foes=[1,2,3,4].map(i=>({name:'Gegner '+i,level:1,tier:i===4?'boss':'normal'}));
 const {g,c,hero,s}=insightSetup('pair:ERK-02:natur_heilung',1,'insight',foes);
 const [hx,hy]=c.g.h;const cells=[];for(let d=1;d<8&&cells.length<4;d++)for(const [x,y] of [[hx+d,hy],[hx-d,hy],[hx,hy+d],[hx,hy-d]])if(cells.length<4&&g.inG(x,y)&&g.gFree(x,y)&&!cells.some(p=>p[0]===x&&p[1]===y))cells.push([x,y]);
 c.en.forEach((e,i)=>{e.x=cells[i][0];e.y=cells[i][1]});c.en[0].undead=true;c.en[1].hp=10;
 const dist=e=>Math.max(Math.abs(e.x-hx),Math.abs(e.y-hy));
 const pick=lim=>c.en.map((e,i)=>[e,i]).filter(([e])=>dist(e)<=lim.range).sort((a,b)=>dist(a[0])-dist(b[0])||a[1]-b[1]).slice(0,lim.subjects).map(([e])=>e.name);
 const lim=fusionRules.insightLimits({cores:['ERK-02','natur_heilung'],effect:'life'},1);A.deepEqual(lim,{remote:false,range:3,subjects:2});
 let log=c.log.length;A.equal(g.spellcraftPersonalCast('D1'),true);let out=lines(c,log).filter(l=>l.startsWith('Test – '));
 A.deepEqual(out.map(l=>l.slice(7,l.indexOf(':'))),pick(lim));
 A.ok(out.includes('Test – Gegner 1: untot · unverletzt.'),out.join('|'));A.ok(out.includes('Test – Gegner 2: lebend · schwer verwundet.'),out.join('|'));
 s.spellcraft.personal.D1=entry('pair:ERK-01:ERK-02',4,'insight');hero.mana=99;const lim4=fusionRules.insightLimits({cores:['ERK-02','ERK-01'],effect:'outline'},4);
 log=c.log.length;g.spellcraftPersonalCast('D1');out=lines(c,log).filter(l=>l.startsWith('Test – '));
 A.deepEqual(out.map(l=>l.slice(7,l.indexOf(':'))),pick(lim4));A.ok(out.some(l=>/^Test – Gegner 4: Boss · Rolle: /.test(l)),out.join('|'));
});
test('Sphärensensorik: rank from core XP, veils of all enemies in the radius, ticks for the engine rounds',()=>{
 const {g,c,hero,s}=insightSetup('ERK-02',1,'sensor',[{name:'Schemen',level:1,tier:'normal'},{name:'Wache',level:1,tier:'normal'}]);
 c.en[0].veil={type:'geist',level:3};const q=perception.rules(1);
 let log=c.log.length;A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(hero.mana,99-sc.inspect('ERK-02').mana);
 A.equal(c.spellcraftSensor.radius,q.sensorRadius);A.equal(c.spellcraftSensor.remaining,q.sensorRounds);
 for(const e of c.en)if(g.H&&Math.max(Math.abs(e.x-c.g.h[0]),Math.abs(e.y-c.g.h[1]))<=q.sensorRadius)A.equal(e.scInsight?.veil,true,e.name);
 for(let i=1;i<q.sensorRounds;i++)g.heroTurnStart();A.ok(c.spellcraftSensor);g.heroTurnStart();A.equal(c.spellcraftSensor,undefined);
 hero.coreXp['ERK-02']=75;delete c.spellcraftSensor;g.spellcraftPersonalCast('D1');A.equal(c.spellcraftSensor.radius,perception.rules(3).sensorRadius,'rank III');
});
test('story-only insights and the non-combat cores are listed in the spellbook but not castable in combat',()=>{
 const {g,s}=insightSetup('pair:009:ERK-01');s.spellcraft.personal.A=coreEntry('ERK-01','analysis');s.spellcraft.personal.T=coreEntry('ERK-03','tracking');
 s.spellcraft.personal.F=coreEntry('G-023','transformation');s.spellcraft.personal.L=entry('pair:019:heiligeslicht',1,'vitalityFusion');
 A.deepEqual(g.spellcraftPersonalSpells().map(([k])=>k).sort(),['F','L']);
 const known=Object.fromEntries(g.spellcraftPersonalKnown().map(([k,e,combat])=>[k,combat]));A.deepEqual(known,{D1:false,A:false,T:false,F:true,L:true});
 A.equal(g.spellcraftFamilyLabel(s.spellcraft.personal.L),'Segen: Licht gegen Untote');A.equal(g.spellcraftFamilyLabel(s.spellcraft.personal.F),'Verwandlung in ein Tier');
 A.equal(g.spellcraftPersonalCast('A'),false);
});
// Decision 70: Imperativer Impuls in combat.
const imperative=ref('imperative_engine');
function cmdSetup(effectId='018',family='command',xp=0,enemies){
 const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{D1:family==='command'?coreEntry(effectId,family):entry(effectId,1,family)}};hero.mana=99;hero.coreXp={'018':xp};
 for(const e of c.en){e.hp=e.max=40;e.atk=99;e.dmg=[1,1];e.db=0;e.ranged=false}c.target=c.en[0].id;
 return {g,c,s,hero};
}
const roll=(g,n)=>{g.math.random=()=>(n-1)/20+.001};
test('family 6 tables: commands per rank, range, fusions and limits from the engine',()=>{
 const {g}=cmdSetup(),I=g.window.ValcrestSpellcraftCombat.imperative;
 A.deepEqual(I.rules.map(x=>({range:x.range,commands:[...x.commands]})),[1,2,3,4,5].map(r=>{const x=imperative.rules(r);return {range:x.range,commands:x.commands}}));
 A.equal(I.core,imperative.SPELL);A.equal(I.coreMana,sc.inspect('018').mana);A.equal(Object.keys(I.fusions).length,7);
 for(const id of Object.keys(I.fusions))A.deepEqual([...g.window.ValcrestSpellcraftCombat.quotes[id]],[1,2,3,4].map(r=>fusion.quote(id,50,r,{master:false})));
 const s=g.S();s.spellcraft.personal.D1={...coreEntry('018','command'),rank:4};
 A.deepEqual(g.spellcraftCommandList({...s.spellcraft.personal.D1,rank:4}),['halt','komm','flieh','knie','lass-fallen','schweig'],'story commands not in combat');
 A.deepEqual(g.spellcraftCommandList({...entry('pair:018:loafluch',4,'commandFusion')}),['halt','flieh','knie']);
 A.deepEqual(g.spellcraftCommandList({...entry('pair:018:tiergeist',4,'commandFusion')}),['halt','komm','flieh']);
 A.deepEqual(g.spellcraftPersonalSpells().length,1);s.spellcraft.personal.D2=entry('pair:002:018',1,'commandFusion');s.spellcraft.personal.D3=entry('pair:011:018',1,'commandFusion');
 A.deepEqual(g.spellcraftPersonalSpells().map(([k])=>k),['D1'],'Wächterrune and Sphärenflüstern only in the story');
});
test('command: range, cost, resistance d20+level(+2 elite) against 10+rank+CHA; repeat immunity; one command per target',()=>{
 const {g,c,hero}=cmdSetup('018','command',0,[{name:'Wache',level:3,tier:'normal'},{name:'Veteranin',level:3,tier:'elite'}]),e=c.en[0],v=c.en[1];
 adjacent(g,c,e);const dc=10+1+Math.floor((g.rc11EffectiveStat(hero,'CHA')-10)/2);
 A.equal(g.spellcraftPersonalCast('D1','knie'),false,'knie needs rank II');A.equal(hero.mana,99);
 roll(g,dc-e.L);let log=c.log.length;A.equal(g.spellcraftPersonalCast('D1','halt'),true);A.equal(hero.mana,99-sc.inspect('018').mana);A.equal(e.scCommand,undefined,'resisted at exactly the DC');
 A.ok(lines(c,log).some(l=>l.includes(`widersteht (${dc} gegen SG ${dc})`)));A.equal(hero.coreXp['018'],1);
 roll(g,1);A.equal(g.spellcraftPersonalCast('D1','halt'),false,'same command again within 2 rounds');
 A.equal(g.spellcraftPersonalCast('D1','komm'),true);A.equal(e.scCommand.cmd,'komm');A.equal(g.spellcraftPersonalCast('D1','halt'),false,'already commanded');
 c.round+=2;delete e.scCommand;A.equal(g.spellcraftPersonalCast('D1','halt'),true);
 c.target=v.id;adjacent(g,c,v);roll(g,dc-v.L-2);g.spellcraftPersonalCast('D1','halt');A.equal(v.scCommand,undefined,'elite +2');
 const far=c.en[0];delete far.scCommand;c.target=far.id;let cell=null;
 for(let x=0;x<12&&!cell;x++)for(let y=0;y<12&&!cell;y++)if(g.inG(x,y)&&g.gFree(x,y)&&Math.max(Math.abs(x-c.g.h[0]),Math.abs(y-c.g.h[1]))>3)cell=[x,y];
 A.ok(cell,'a field beyond rank I range exists');far.x=cell[0];far.y=cell[1];c.round+=3;const m=hero.mana;A.equal(g.spellcraftPersonalCast('D1','komm'),false,'range rank+2');A.equal(hero.mana,m);
});
test('bosses and undead are immune; the mana is spent',()=>{
 const {g,c,hero}=cmdSetup('018','command',0,[{name:'Lich',level:2,tier:'normal'}]),e=c.en[0];adjacent(g,c,e);e.undead=true;roll(g,1);
 A.equal(g.spellcraftPersonalCast('D1','halt'),true);A.equal(e.scCommand,undefined);A.ok(hero.mana<99);
 e.undead=false;e.tier='boss';c.round+=3;A.equal(g.spellcraftPersonalCast('D1','halt'),true);A.equal(e.scCommand,undefined);
});
test('Stimme der Autorität adds its rank to the DC',()=>{
 const {g,c,hero}=cmdSetup('pair:012:018:ALT-051','commandFusion',0,[{name:'Wache',level:3,tier:'normal'}]),e=c.en[0];adjacent(g,c,e);
 const dc=10+1+Math.floor((g.rc11EffectiveStat(hero,'CHA')-10)/2)+1;roll(g,dc-e.L-1);A.equal(g.spellcraftPersonalCast('D1','halt'),true);A.equal(e.scCommand.cmd,'halt');
});
test('commanded turns: halt, komm and lass-fallen without attack; flieh moves away; knie gives advantage; schweig keeps the attack',()=>{
 for(const cmd of ['halt','komm','lass-fallen']){const {g,c,hero}=cmdSetup('018','command',150),e=c.en[0];adjacent(g,c,e);e.scCommand={cmd,round:c.round};const hp=hero.hp;g.enemyTurn();A.equal(hero.hp,hp,cmd);A.equal(e.scCommand,undefined);}
 {const {g,c}=cmdSetup('018','command',150),e=c.en[0];adjacent(g,c,e);const d=g.dHero(e);e.scCommand={cmd:'flieh',round:c.round};g.enemyTurn();A.ok(g.dHero(e)>d,'moved away');}
 {const {g,c,hero}=cmdSetup('018','command',150),e=c.en[0];adjacent(g,c,e);e.scCommand={cmd:'knie',round:c.round};const hp=hero.hp;g.enemyTurn();A.equal(hero.hp,hp);A.equal(e.scKneel,true);
  const w=g.weaponsInBag().find(i=>!g.IT[i.def].tags.some(t=>t==='Fernwaffe'||t==='Feuerwaffe'));g.attack(w);A.equal(e.scKneel,undefined,'advantage used by the next attack');}
 {const {g,c,hero}=cmdSetup('018','command',150),e=c.en[0];adjacent(g,c,e);e.scCommand={cmd:'schweig',round:c.round};const hp=hero.hp;g.math.random=()=>.99;g.enemyTurn();A.ok(hero.hp<hp,'normal attack allowed');A.equal(e.scSilent,c.round);}
 {const {g,c}=cmdSetup(),e=c.en[0];e.scCommand={cmd:'schlaf',round:c.round};g.hitEnemy(e,3,'phys',{src:'Test'});A.equal(e.scCommand,undefined,'sleep ends on damage');}
});
// Decision 71: Illusionen in combat.
const illusion=ref('illusion_engine');
function illuSetup(effectId,family,xp=0,enemies){const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{D1:coreEntry(effectId,family)}};hero.mana=99;hero.coreXp={[effectId]:xp};
 for(const e of c.en){e.hp=e.max=40;e.atk=99;e.dmg=[2,1];e.db=0}c.target=c.en[0].id;return {g,c,s,hero}}
test('family 7 tables from the illusion engine',()=>{
 const {g}=illuSetup('001','double'),I=g.window.ValcrestSpellcraftCombat.illusion;
 for(const k of ['001','V-024','007'])A.deepEqual(I.rules[k].map(x=>({...x,channels:[...x.channels]})),[1,2,3,4,5].map(r=>{const x=illusion.rules(k,r);return {rounds:x.rounds,worldMinutes:x.worldMinutes,side:x.side,range:x.range,decoys:x.decoys,channels:x.channels,stealth:x.stealth}}));
 A.equal(I.cores['001'].mana,sc.inspect('001').mana);A.equal(I.cores['007'].mana,sc.inspect('007').mana);
});
test('Trugzwilling: the decoy takes one enemy attack, own decoys first, gone after 3 rounds',()=>{
 const {g,c,hero}=illuSetup('001','double',0,[{name:'Wache',level:1,tier:'normal'}]),e=c.en[0];adjacent(g,c,e);e.ranged=false;
 A.equal(g.spellcraftPersonalCast('D1','double'),true);A.equal(hero.mana,99-sc.inspect('001').mana);A.deepEqual({n:c.scDouble.n,r:c.scDouble.remaining},{n:1,r:3});
 c.decoy=1;const hp=hero.hp;g.math.random=()=>.99;g.enemyTurn();A.equal(hero.hp,hp,'decoy took the attack');A.equal(c.scDouble,undefined,'own decoy first');A.equal(c.decoy,1,'game decoy kept');
 g.spellcraftPersonalCast('D1','double');for(let i=0;i<3;i++)g.heroTurnStart();A.equal(c.scDouble,undefined,'vanishes after 3 rounds');
});
test('Schleier: only from rank II; ranged cannot target, melee with disadvantage; own attack ends it',()=>{
 {const {g,hero}=illuSetup('001','double',0);A.equal(g.spellcraftPersonalCast('D1','veil'),false);A.equal(hero.mana,99);}
 const {g,c,hero}=illuSetup('001','double',30,[{name:'Schütze',level:1,tier:'normal'},{name:'Wache',level:1,tier:'normal'}]),[r,m]=c.en;
 r.ranged=true;m.ranged=false;adjacent(g,c,m);A.equal(g.spellcraftPersonalCast('D1','veil'),true);A.equal(c.scVeil.remaining,3);
 const log=c.log.length,hp=hero.hp;let calls=0;g.math.random=()=>{calls++;return calls%2?.999:.0};g.enemyTurn();
 A.ok(lines(c,log).some(l=>l.includes('Schütze findet dich hinter deinem Schleier nicht')));A.equal(hero.hp,hp,'melee: worse of two rolls (a 1) misses');
 const w=g.weaponsInBag()[0];c.target=m.id;g.math.random=()=>.5;g.attack(w);A.equal(c.scVeil,undefined,'own attack ends the veil');
});
test('Sphärentrug: square of the engine side toward the target; enemies outside do not enter, enemies inside are free',()=>{
 const {g,c,hero}=illuSetup('007','scene',0,[{name:'Wache',level:1,tier:'normal'},{name:'Innen',level:1,tier:'normal'}]),[e,inner]=c.en;
 for(const x of c.en){x.x=-10;x.y=-10}
 const [hx,hy]=c.g.h;let far=null;for(let d=3;d<9&&!far;d++)for(const [x,y] of [[hx+d,hy],[hx-d,hy],[hx,hy+d],[hx,hy-d]])if(!far&&g.inG(x,y)&&g.gFree(x,y))far=[x,y];
 A.ok(far,'room for the scene');e.x=far[0];e.y=far[1];e.ranged=false;c.target=e.id;const nb=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>g.inG(x,y)&&g.gFree(x,y));inner.x=nb[0];inner.y=nb[1];
 A.equal(g.spellcraftPersonalCast('D1'),true);const sc0=c.scScene;A.equal(sc0.cells.length,9);A.equal(sc0.remaining,5);
 const cells=new Set(sc0.cells);for(let i=0;i<3;i++){g.enemyTurn();A.equal(cells.has(g.gk(e.x,e.y)),false,'outside enemy never enters');}
 A.ok(!sc0.inside.includes(e.id),'the target stays outside: the square ends before it');
 A.equal(sc0.inside.includes(inner.id),new Set(sc0.cells).has(g.gk(inner.x,inner.y)),'enemies standing inside are recorded as free');A.equal(g.spellcraftSceneAvoid?.(inner,inner.x,inner.y)??false,false);
 for(let i=0;i<5;i++)g.heroTurnStart();A.equal(c.scScene,undefined);
});
// Decision 72: Zeitstasis.
const temporal=ref('temporal_engine');
function stasisSetup(rank=1,enemies){const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{D1:entry(temporal.STASIS,rank,'stasis')}};hero.mana=99;
 for(const e of c.en){e.hp=e.max=40;e.atk=99;e.dmg=[2,1];e.db=0;e.ranged=false}c.target=c.en[0].id;return {g,c,s,hero}}
test('Zeitstasis: engine table, eligibility, resistance with INT, skipped turns, no damage, once per enemy',()=>{
 {const {g}=stasisSetup();const T=g.window.ValcrestSpellcraftCombat.stasis;A.equal(T.fusion,temporal.STASIS);A.deepEqual(T.ranks.map(x=>({...x})),[{turns:1,range:3},{turns:1,range:4},{turns:2,range:5},{turns:2,range:6}]);
  A.deepEqual([...g.window.ValcrestSpellcraftCombat.quotes[temporal.STASIS]],[1,2,3,4].map(r=>fusion.quote(temporal.STASIS,50,r,{master:false})));}
 const {g,c,hero}=stasisSetup(3,[{name:'Wache',level:2,tier:'normal'},{name:'Veteranin',level:2,tier:'elite'}]),[e,v]=c.en;adjacent(g,c,e);
 c.target=v.id;adjacent(g,c,v);A.equal(g.spellcraftPersonalCast('D1'),false,'elite excluded');A.equal(hero.mana,99);
 c.target=e.id;e.cprot=1;A.equal(g.spellcraftPersonalCast('D1'),false,'control protection');e.cprot=0;
 const dc=10+3+Math.floor((g.rc11EffectiveStat(hero,'INT')-10)/2);roll(g,dc-e.L);A.equal(g.spellcraftPersonalCast('D1'),true);A.equal(e.scStasis,undefined,'resisted at the DC');
 A.equal(hero.mana,99-fusion.quote(temporal.STASIS,50,3,{master:false}));
 roll(g,1);A.equal(g.spellcraftPersonalCast('D1'),true,'a resisted target may be tried again');A.deepEqual({...e.scStasis,discoveryId:undefined},{remaining:2,discoveryId:undefined});
 const hp=e.hp;g.hitEnemy(e,10,'feuer',{src:'Test'});A.equal(e.hp,hp,'no damage in stasis');
 v.x=-9;v.y=-9;v.hp=0;const hh=hero.hp;e.cond.burning=2;g.math.random=()=>.99;g.enemyTurn();A.equal(hero.hp,hh,'skipped turn');A.equal(e.hp,hp,'physical damage over time paused');A.equal(e.scStasis.remaining,1);
 g.enemyTurn();A.equal(e.scStasis,undefined,'free after 2 turns (rank III)');
 A.equal(g.spellcraftPersonalCast('D1'),false,'only once per combat and enemy');
});
// Decision 73: Arkane Nullzone and Gezielter Bann.
function ctrlSetup(entries,xp={},enemies){const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:entries};hero.mana=99;hero.coreXp=xp;for(const e of c.en){e.hp=e.max=40;e.atk=99;e.dmg=[2,1];e.db=0;e.ranged=false}c.target=c.en[0].id;return {g,c,s,hero}}
test('Nullzone: engine size and rounds; hero cannot cast; enemies inside: no spells, no specials, physical attacks, veil and shield rest',()=>{
 const {g,c,hero,s}=ctrlSetup({N:coreEntry('004','nullzone'),B:entry('pair:arkanschild:funke',1)},{},[{name:'Heilerin',level:2,tier:'normal',element:'feuer'}]),e=c.en[0];
 adjacent(g,c,e);e.role='heiler';e.veil={type:'geist',level:2};e.shield=10;
 A.equal(g.spellcraftPersonalCast('N','fixed'),false,'fixed only from rank III');A.equal(hero.mana,99);
 A.equal(g.spellcraftPersonalCast('N'),true);A.equal(hero.mana,91);A.deepEqual({r:c.scNull.radius,n:c.scNull.remaining},{r:1,n:3});
 A.equal(g.spellcraftInNullzone(e),true);A.equal(g.spellcraftPersonalCast('B'),false,'no casting while the zone exists');A.equal(hero.mana,91);
 A.equal(g.spellcraftFormBlocks('castNow'),true);A.equal(g.spellcraftFormBlocks('atk'),false);
 A.equal(g.rc11EnemySpellBlocked(e,'role-heal'),true,'enemy spell stifled');
 const hp=e.hp;g.hitEnemy(e,6,'phys',{src:'Test'});A.equal(e.hp,hp-6,'shield rests in the zone');A.equal(e.shield,10);
 e.role=null;g.math.random=()=>.99;const before=hero.hp,log=c.log.length;g.enemyTurn();A.ok(hero.hp<before);
 A.ok(lines(c,log).some(l=>/Heilerin trifft.*Physisch-Schaden/.test(l)),'a fire enemy attacks physically in the zone: '+lines(c,log).join('|'));
 for(let i=0;i<3;i++)g.heroTurnStart();A.equal(c.scNull,undefined);
});
test('Nullzone rank IV: radius 2, stationary option; a stasis inside ends',()=>{
 const {g,c}=ctrlSetup({N:coreEntry('004','nullzone')},{'004':150});const e=c.en[0];adjacent(g,c,e);e.scStasis={remaining:2};
 A.equal(g.spellcraftPersonalCast('N','fixed'),true);A.deepEqual({r:c.scNull.radius,st:c.scNull.stationary,n:c.scNull.remaining},{r:2,st:true,n:4});A.equal(e.scStasis,undefined);
});
test('Gezielter Bann: veil by level, shield by tier, own magical conditions without roll; resistance with INT; range',()=>{
 const {g,c,hero}=ctrlSetup({X:entry('pair:004:ERK-01',1,'bann')},{},[{name:'Schemen',level:2,tier:'normal'},{name:'Hüter',level:2,tier:'elite'}]),[e,el]=c.en;adjacent(g,c,e);
 e.veil={type:'geist',level:3};e.shield=8;hero.hc={cursed:2,burning:2};
 const o=Object.fromEntries(g.spellcraftBannOptions({...entry('pair:004:ERK-01',1,'bann')}).map(x=>[x.id,x.ok]));A.deepEqual(o,{veil:false,shield:true,'self:cursed':true},'burning is not magical; veil 3 > rank+1');
 A.equal(g.spellcraftPersonalCast('X','veil'),false,'too strong');A.equal(hero.mana,99);
 A.equal(g.spellcraftPersonalCast('X','self:cursed'),true);A.equal(hero.hc.cursed,undefined);A.equal(hero.hc.burning,2);
 const dc=10+1+Math.floor((g.rc11EffectiveStat(hero,'INT')-10)/2);roll(g,dc-e.L);A.equal(g.spellcraftPersonalCast('X','shield'),true);A.equal(e.shield,8,'resisted at the DC');
 roll(g,1);g.spellcraftPersonalCast('X','shield');A.equal(e.shield,0);
 c.target=el.id;adjacent(g,c,el);el.shield=5;A.equal(g.spellcraftBannOptions({...entry('pair:004:ERK-01',2,'bann')}).find(x=>x.id==='shield').ok,true,'elite shield strength 3 at rank II');
 A.equal(g.spellcraftBannOptions({...entry('pair:004:ERK-01',1,'bann')}).find(x=>x.id==='shield').ok,false);
});
// Decision 74: Gegenzauber and Sphärenkonter.
const reactionE=ref('reaction_engine');
function reactSetup(effectId,rank=1,enemies){const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{R:entry(effectId,rank,'reaction')}};hero.mana=40;for(const e of c.en){e.hp=e.max=40;e.atk=99;e.dmg=[3,1];e.db=0}c.target=c.en[0].id;return {g,c,s,hero}}
const rollSeq=(g,arr)=>{let i=0;g.math.random=()=>{const v=arr[Math.min(i,arr.length-1)];i++;return v}};
test('reactions: engine table; preparing reserves the price until the next turn and refunds it unused',()=>{
 const {g,c,hero}=reactSetup(reactionE.COUNTER);const R=g.window.ValcrestSpellcraftCombat.reaction;
 A.deepEqual({...R.fusions},{[reactionE.COUNTER]:'counter',[reactionE.REDIRECT]:'redirect'});A.deepEqual(R.ranks.map(x=>({...x})),[1,2,3,4].map(r=>({range:r+2,maxStrength:r+1})));
 const cost=fusion.quote(reactionE.COUNTER,50,1,{master:false});A.deepEqual([...g.window.ValcrestSpellcraftCombat.quotes[reactionE.COUNTER]],[1,2,3,4].map(r=>fusion.quote(reactionE.COUNTER,50,r,{master:false})));
 hero.level=10;hero.st.INT=18;const full=g.maxMana();A.ok(full>=cost,'a hero who can afford it: '+full);hero.mana=full;A.equal(g.spellcraftPersonalCast('R'),true);A.equal(hero.mana,full-cost);A.equal(g.spellcraftPersonalCast('R'),false,'one reaction at a time');
 g.spellcraftReactionExpire(c);A.equal(c.scReaction,undefined);A.equal(hero.mana,full,'unused reservation refunded');
 hero.mana=full;g.spellcraftPersonalCast('R');for(const e of c.en)e.hp=0;g.heroTurnStart();A.equal(c.scReaction,undefined,'expires at the next own turn');A.equal(hero.mana,full,'refund at turn start');
});
test('Gegenzauber: interrupts a healer spell; contest Arkanes Wissen + rank-1 against 10 + tier strength + level/4; spent either way',()=>{
 const {g,c,hero}=reactSetup(reactionE.COUNTER,1,[{name:'Heilerin',level:4,tier:'normal'}]),e=c.en[0];adjacent(g,c,e);e.role='heiler';
 const bonus=g.chkBonus('Arkanes Wissen','INT',false).bonus,dc=10+1+1;g.spellcraftPersonalCast('R');const mana=hero.mana;
 roll(g,Math.max(2,dc-bonus));A.equal(g.rc11EnemySpellBlocked(e,'role-heal'),true,'interrupted at the DC');A.equal(c.scReaction,undefined);A.equal(hero.mana,mana,'reservation spent');
 g.spellcraftPersonalCast('R');roll(g,1);A.equal(g.rc11EnemySpellBlocked(e,'role-heal'),false,'natural 1 fails');A.equal(c.scReaction,undefined,'spent on failure too');
});
test('Gegenzauber also stops an element attack; strength limit and range; physical attacks are not spells',()=>{
 {const {g,c,hero}=reactSetup(reactionE.COUNTER,1,[{name:'Glut',level:1,tier:'normal',element:'feuer'}]),e=c.en[0];adjacent(g,c,e);e.ranged=false;g.spellcraftPersonalCast('R');
  roll(g,20);const hp=hero.hp,log=c.log.length;g.enemyTurn();A.equal(hero.hp,hp);A.ok(lines(c,log).some(l=>/du unterbrichst Gluts Feuer-Angriff/.test(l)),lines(c,log).join('|'));}
 {const {g,c,hero}=reactSetup(reactionE.COUNTER,1,[{name:'Hüter',level:1,tier:'elite',element:'feuer'}]),e=c.en[0];adjacent(g,c,e);e.ranged=false;g.spellcraftPersonalCast('R');
  roll(g,20);const hp=hero.hp;g.enemyTurn();A.ok(hero.hp<hp,'elite strength 3 above rank I limit 2');A.ok(c.scReaction,'not spent when not eligible');}
 {const {g,c,hero}=reactSetup(reactionE.COUNTER,1,[{name:'Wache',level:1,tier:'normal'}]),e=c.en[0];adjacent(g,c,e);e.ranged=false;e.el='phys';g.spellcraftPersonalCast('R');
  roll(g,20);const hp=hero.hp;g.enemyTurn();A.ok(hero.hp<hp);A.ok(c.scReaction,'physical attack is no spell');}
});
test('Sphärenkonter: an element ranged hit is turned back on the attacker; melee and physical attacks are not',()=>{
 {const {g,c,hero}=reactSetup(reactionE.REDIRECT,1,[{name:'Funkenwerfer',level:1,tier:'normal',element:'blitz'}]),e=c.en[0];adjacent(g,c,e);e.ranged=true;g.spellcraftPersonalCast('R');
  roll(g,20);const hp=hero.hp,ehp=e.hp;g.enemyTurn();A.equal(hero.hp,hp,'hero untouched');A.ok(e.hp<ehp,'attacker hit by its own attack');A.equal(c.scReaction,undefined);}
 {const {g,c,hero}=reactSetup(reactionE.REDIRECT,1,[{name:'Glut',level:1,tier:'normal',element:'feuer'}]),e=c.en[0];adjacent(g,c,e);e.ranged=false;g.spellcraftPersonalCast('R');
  roll(g,20);const hp=hero.hp;g.enemyTurn();A.ok(hero.hp<hp,'melee element attack not redirected');A.ok(c.scReaction);}
});
// Decision 75: Seuchenfluch.
const infectionE=ref('infection_engine');
function plagueSetup(xp=0,enemies){const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{P:coreEntry('003','infection')}};hero.mana=40;hero.coreXp={'003':xp};for(const e of c.en){e.hp=e.max=200;e.atk=-99;e.ranged=false}c.target=c.en[0].id;return {g,c,s,hero}}
test('Seuchenfluch: engine table; touch only; resistance with level + constitution by tier against 10 + rank + INT; undead immune',()=>{
 const {g,c,hero}=plagueSetup(0,[{name:'Wache',level:3,tier:'normal'},{name:'Hüter',level:3,tier:'elite'}]),[e,el]=c.en;
 A.deepEqual([...g.window.ValcrestSpellcraftCombat.infection.rules].map(x=>({...x,initial:[...x.initial],periodic:[...x.periodic]})),[1,2,3,4,5].map(r=>infectionE.rules(r)));
 e.x=-9;e.y=-9;const [hx,hy]=c.g.h;let far=null;for(let d=2;d<5&&!far;d++)for(const [x,y] of [[hx+d,hy],[hx-d,hy],[hx,hy-d]])if(!far&&g.inG(x,y)&&g.gFree(x,y))far=[x,y];e.x=far[0];e.y=far[1];
 A.equal(g.spellcraftPersonalCast('P'),false,'touch only');A.equal(hero.mana,40);
 adjacent(g,c,e);const dc=10+1+Math.floor((g.rc11EffectiveStat(hero,'INT')-10)/2);roll(g,dc-e.L);A.equal(g.spellcraftPersonalCast('P'),true);A.equal(e.scPlague,undefined,'resisted at the DC');A.equal(hero.mana,40-sc.inspect('003').mana);
 c.target=el.id;adjacent(g,c,el);roll(g,dc-el.L-2);g.spellcraftPersonalCast('P');A.equal(el.scPlague,undefined,'elite +2 constitution');
 roll(g,1);g.spellcraftPersonalCast('P');A.deepEqual({r:el.scPlague.rank,n:el.scPlague.remaining,s:el.scPlague.secondary},{r:1,n:5,s:false});A.ok(el.hp<200,'initial shadow damage');
 const {g:g2,c:c2}=plagueSetup(0,[{name:'Ghul',level:1,tier:'normal'}]);const u=c2.en[0];u.undead=true;adjacent(g2,c2,u);roll(g2,1);A.equal(g2.spellcraftPersonalCast('P'),true);A.equal(u.scPlague,undefined,'undead immune');
});
test('Seuchenfluch: periodic damage at the carrier turn, spreads to touching enemies only (half), ends after its rounds',()=>{
 const {g,c,hero}=plagueSetup(0,[{name:'Träger',level:1,tier:'normal'},{name:'Nachbar',level:1,tier:'normal'}]),[a,b]=c.en;adjacent(g,c,a);
 roll(g,1);g.spellcraftPersonalCast('P');const hpA=a.hp,hpHero=hero.hp;b.x=a.x;b.y=a.y+1<5?a.y+1:a.y-1;if(!g.gFree(b.x,b.y)){b.x=a.x+1<5?a.x+1:a.x-1;b.y=a.y}
 c.round++;roll(g,1);g.enemyTurn();A.ok(a.hp<hpA,'periodic damage');A.ok(b.scPlague?.secondary,'spread to the touching enemy');A.equal(b.scPlague.remaining,Math.ceil(5/2));A.equal(hero.hp,hpHero,'the hero is never infected');
 A.equal(a.scPlague.remaining,4);for(let i=0;i<4;i++){c.round++;g.enemyTurn()}A.equal(a.scPlague,undefined);
});

// Decision 76: Konstrukte.
const constructsE=ref('controlled_constructs');
function constructSetup(id,family,enemies,rank=1){const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{K:family==='construct'?coreEntry(id,'construct'):{...entry(id,rank,'constructFusion')}}};hero.mana=60;hero.coreXp={};for(const e of c.en){e.hp=e.max=200;e.atk=-99;e.ranged=false}c.target=c.en[0].id;return {g,c,s,hero}}
const free=(g,c,e,d)=>{const [hx,hy]=c.g.h;for(const [x,y] of [[hx+d,hy],[hx-d,hy],[hx,hy+d],[hx,hy-d]])if(g.inG(x,y)&&g.gFree(x,y)){e.x=x;e.y=y;return true}return false};
test('Konstrukte: engine tables; one construct at a time; the hand appears next to the hero with its HP',()=>{
 const {g,c,hero}=constructSetup('006','construct');const K=g.window.ValcrestSpellcraftCombat.constructs;
 for(const k of ['006','008','010'])A.deepEqual(K.cores[k].rules.map(x=>({...x})),[1,2,3,4,5].map(r=>constructsE.rules(k,r)));
 A.equal(Object.keys(K.fusions).length,15);A.equal(K.fusions['pair:010:funke'].element,'feuer');A.equal(K.fusions['pair:004:010'].effect,'dispel');
 A.equal(g.spellcraftPersonalCast('K'),true);A.equal(hero.mana,60-sc.inspect('006').mana);const u=g.spellcraftConstructUnit(c),[hx,hy]=c.g.h;
 A.ok(Math.max(Math.abs(u.x-hx),Math.abs(u.y-hy))===1);A.deepEqual({hp:u.hp,max:u.max,n:c.scConstruct.remaining},{hp:15,max:15,n:4});A.match(g.gMk(u.x,u.y),/t-construct/);
 A.equal(g.spellcraftPersonalCast('K'),false,'only one construct');A.equal(hero.mana,60-sc.inspect('006').mana);
});
test('Ätherische Hand: acts by itself, grips (resistance like Seuchenfluch), the held enemy does not move and is struck; escape at its turn',()=>{
 const {g,c,hero}=constructSetup('006','construct',[{name:'Wache',level:1,tier:'normal'}]),[e]=c.en;free(g,c,e,3);
 g.spellcraftPersonalCast('K');const dc=10+1+Math.floor((g.rc11EffectiveStat(hero,'INT')-10)/2);roll(g,1);g.spellcraftConstructAct(c);
 const u=g.spellcraftConstructUnit(c);A.ok(Math.max(Math.abs(u.x-e.x),Math.abs(u.y-e.y))<=1,'moved to the target');A.equal(e.heldBy,u.id);A.equal(e.heldKind,'grip');
 const pos=[e.x,e.y];A.equal(g.gMoveEnemyToward(e,6),0);A.deepEqual([e.x,e.y],pos,'held enemies do not move');
 const hp=e.hp;g.spellcraftConstructAct(c);A.ok(e.hp<hp,'strikes the held enemy');
 roll(g,dc-e.L);g.spellcraftHeldTurn(e);A.equal(e.heldBy,undefined,'escape at the DC');A.equal(e.heldKind,undefined);
 const b={...constructSetup('006','construct',[{name:'Ork',level:1,tier:'boss'}])};adjacent(b.g,b.c,b.c.en[0]);b.g.spellcraftPersonalCast('K');roll(b.g,1);const bh=b.c.en[0].hp;b.g.spellcraftConstructAct(b.c);A.equal(b.c.en[0].heldBy,undefined,'bosses are not gripped');A.ok(b.c.en[0].hp<bh,'but struck');
});
test('Ätherische Hand: a failed escape costs d4-1; enemies attack the hand when it holds them; at 0 HP it vanishes',()=>{
 const {g,c}=constructSetup('006','construct',[{name:'Wache',level:1,tier:'normal'}]),[e]=c.en;free(g,c,e,2);
 g.spellcraftPersonalCast('K');roll(g,1);g.spellcraftConstructAct(c);A.equal(e.heldBy,g.spellcraftConstructUnit(c).id);
 const hp=e.hp;rollSeq(g,[0,.99]);g.spellcraftHeldTurn(e);A.ok(e.heldBy);A.equal(hp-e.hp,3,'d4=4 costs 3');
 e.atk=99;e.dmg=[1,4];e.db=20;c.round++;roll(g,2);g.enemyTurn();A.equal(c.scConstruct,undefined,'the hand is destroyed');A.equal(e.heldBy,undefined);A.equal(g.allyAll(c).length,0,'no actor left');
});
test('Späherauge reveals veils in its radius; Brennauge blinds; Klingen: element, Zeitklinge slows, Trugklingen take a hit, Wächterklinge',()=>{
 const {g,c}=constructSetup('008','construct',[{name:'Schemen',level:1,tier:'normal'}]),[e]=c.en;free(g,c,e,2);
 g.spellcraftPersonalCast('K');A.ok(c.en[0].scInsight?.veil,'eye sees the enemy');
 const b=constructSetup('pair:008:heiligeslicht','constructFusion',[{name:'Wache',level:1,tier:'normal'}]);free(b.g,b.c,b.c.en[0],2);roll(b.g,1);b.g.spellcraftPersonalCast('K');A.ok(b.c.en[0].cond.blinded>0,'Brennauge blinds');
 const f=constructSetup('pair:010:funke','constructFusion');adjacent(f.g,f.c,f.c.en[0]);f.g.spellcraftPersonalCast('K');const n0=f.c.log.length;f.g.spellcraftConstructAct(f.c);A.ok(lines(f.c,n0).some(l=>/Feuer/.test(l)),'fire blade');
 const z=constructSetup('pair:010:zeitriss','constructFusion');adjacent(z.g,z.c,z.c.en[0]);z.g.spellcraftPersonalCast('K');z.g.spellcraftConstructAct(z.c);A.ok(z.c.en[0].cond.slowed>0,'slowed');
 const t=constructSetup('pair:010:trugbild','constructFusion');t.g.spellcraftPersonalCast('K');A.equal(t.g.spellcraftTakeDecoy(t.c),true);A.equal(t.g.spellcraftTakeDecoy(t.c),false);
 const w=constructSetup('pair:002:010','constructFusion');w.g.spellcraftPersonalCast('K');const we=w.c.en[0];free(w.g,w.c,we,2);const wh=we.hp;w.c.round++;w.g.enemyTurn();A.ok(we.hp<wh,'strikes the enemy stepping next to the hero');
});
test('Konstrukte: duration ends them; Bannklinge; inactive in a Nullzone',()=>{
 const {g,c}=constructSetup('010','construct');adjacent(g,c,c.en[0]);g.spellcraftPersonalCast('K');for(let i=0;i<3;i++)g.spellcraftConstructTick(c);A.equal(c.scConstruct,undefined);
 const d=constructSetup('pair:004:010','constructFusion');adjacent(d.g,d.c,d.c.en[0]);d.c.en[0].shield=8;d.g.spellcraftPersonalCast('K');roll(d.g,1);d.g.spellcraftConstructAct(d.c);A.equal(d.c.en[0].shield,0,'Bannklinge dispels the shield');
 g.spellcraftPersonalCast('K');c.scNull={radius:1,remaining:3,rank:1};const hp=c.en[0].hp;g.spellcraftConstructAct(c);A.equal(c.en[0].hp,hp,'no action in a Nullzone');
});

// Decision 77: Wesenbeschwörung.
const summonE=ref('summon_engine'),summonScale=ref('summon_scaling');
function summonSetup(rank,enemies){const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{B:{...coreEntry('G-026','summon'),rank}}};hero.mana=80;hero.coreXp={};for(const e of c.en){e.hp=e.max=300;e.atk=-99;e.ranged=false}c.target=c.en[0].id;return {g,c,s,hero}}
test('Wesenbeschwörung: animals by rank, values from the approved concept scaled 60-100 %, bear elite, one field next to the hero',()=>{
 const {g,c,hero}=summonSetup(2);const S2=g.window.ValcrestSpellcraftCombat.summon;
 A.deepEqual(Object.keys(S2.profiles),Object.keys(summonE.profiles));A.deepEqual([...S2.pct],[1,2,3,4,5].map(summonScale.pct));
 A.deepEqual([...g.spellcraftSummonOptions({rank:2})],['rat','wolf']);A.deepEqual([...g.spellcraftSummonOptions({rank:4})],['rat','wolf','spider','bear']);
 const w=g.spellcraftSummonOriginal('wolf'),b=g.spellcraftSummonOriginal('bear'),r=g.spellcraftSummonOriginal('rat');A.deepEqual([r.hp,[...r.dice],r.movement],[10,[1,4],4],'concept values');A.deepEqual([w.hp,[...w.dice],w.movement],[20,[2,6],5]);A.deepEqual([b.hp,[...b.dice],b.movement],[50,[3,6],3]);A.equal(b.ac,w.ac+1,'bear elite');
 A.equal(g.spellcraftPersonalCast('B','wolf'),true);A.equal(hero.mana,80-sc.inspect('G-026').mana);const k=c.scSummon,u=g.spellcraftSummonUnit(c),[hx,hy]=c.g.h;
 A.equal(k.profile,'wolf');A.equal(k.pct,70);A.equal(u.max,Math.round(w.hp*.7));A.equal(u.movement,Math.round(5*.7));A.equal(c.scSummon.label,'Wolf');A.equal(k.remaining,4);A.equal(Math.max(Math.abs(u.x-hx),Math.abs(u.y-hy)),1);
 A.equal(g.spellcraftPersonalCast('B','bear'),false,'concentration: one summoning');A.match(g.gMk(u.x,u.y),/t-construct/);
});
test('Wesenbeschwörung: acts automatically (attack), commands change behaviour and cost the action; enemies attack it like the hand; ends by duration',()=>{
 const {g,c}=summonSetup(1,[{name:'Wache',level:1,tier:'normal'}]),[e]=c.en;g.spellcraftPersonalCast('B','rat');const u=g.spellcraftSummonUnit(c);
 const [hx,hy]=c.g.h;for(const [x,y] of [[hx+3,hy],[hx-3,hy],[hx,hy+3],[hx,hy-3]])if(g.inG(x,y)&&g.gFree(x,y)){e.x=x;e.y=y;break}
 roll(g,20);const hp=e.hp;g.spellcraftSummonAct(c);A.ok(Math.max(Math.abs(u.x-e.x),Math.abs(u.y-e.y))<=1,'moves to the target');A.ok(e.hp<hp,'bites');
 A.equal(g.spellcraftSummonCommand('follow'),true);A.equal(g.spellcraftSummonCommand('follow'),false);const p=[u.x,u.y],hp2=e.hp;g.spellcraftSummonAct(c);A.equal(e.hp,hp2,'follow: no attack');
 A.equal(g.spellcraftSummonCommand('hold'),true);
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(g.inG(e.x+dx,e.y+dy)&&g.gFree(e.x+dx,e.y+dy)&&g.dHero({x:e.x+dx,y:e.y+dy})>=1){u.x=e.x+dx;u.y=e.y+dy;break}e.heldBy=u.id;e.heldKind='web';A.equal(g.allyTargetFor(e),u,'a webbed enemy attacks the animal that holds it');e.atk=99;e.dmg=[1,4];e.db=50;roll(g,10);g.allyAttacked(c,e,u,10);A.equal(c.scSummon,undefined,'the animal falls');
 g.spellcraftPersonalCast('B','rat');for(let i=0;i<3;i++)g.spellcraftSummonTick(c);A.equal(c.scSummon,undefined);
});
test('Wesenbeschwörung abilities: rank III poison / howl, rank IV disease, rabies, web, bear knock-down and frenzy',()=>{
 const bite=(rank,profile,tier='normal')=>{const x=summonSetup(rank,[{name:'Wache',level:1,tier}]);adjacent(x.g,x.c,x.c.en[0]);x.g.spellcraftPersonalCast('B',profile);
  const k=x.c.scSummon,u=x.g.spellcraftSummonUnit(x.c);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const [ex,ey]=[x.c.en[0].x,x.c.en[0].y];if(x.g.inG(ex+dx,ey+dy)&&x.g.gFree(ex+dx,ey+dy)){u.x=ex+dx;u.y=ey+dy;break}}roll(x.g,1);x.c.en[0].ac=-99;roll(x.g,2);x.g.spellcraftSummonAct(x.c);return x};
 A.ok(!bite(2,'rat').c.en[0].cond.poisoned,'no poison below III');A.ok(bite(3,'rat').c.en[0].cond.poisoned>0);
 const w3=summonSetup(3);w3.g.spellcraftPersonalCast('B','wolf');const w2=summonSetup(2);w2.g.spellcraftPersonalCast('B','wolf');A.equal(w3.g.spellcraftSummonUnit(w3.c).atk-Math.round(w3.c.scSummon.original.atk*.8),2,'howl +2');A.equal(w2.g.spellcraftSummonUnit(w2.c).atk,Math.round(w2.c.scSummon.original.atk*.7));
 const r4=bite(4,'rat');A.ok(r4.c.en[0].cond.slowed>0&&r4.c.en[0].cond.poisoned>0);
 const wf=bite(4,'wolf');A.ok(wf.c.en[0].cond.bleeding>0&&wf.c.en[0].cond.slowed>0,'rabies');
 const sp=bite(4,'spider');A.equal(sp.c.en[0].heldKind,'web');A.equal(sp.g.gMoveEnemyToward(sp.c.en[0],6),0);A.equal(sp.c.scSummon.webUsed,true);
 roll(sp.g,20);sp.g.allyHeldTurn(sp.c,sp.c.en[0]);A.equal(sp.c.en[0].heldBy,undefined,'breaks free');
 const bb=bite(4,'bear');A.ok(bb.c.en[0].cond.stunned>0,'knock-down (bear only from rank IV)');A.equal(bb.c.scSummon.frenzy,1,'frenzy: two bites this round, one round left');A.equal(bite(3,'bear').c.scSummon.profile,'spider','no bear below IV');A.equal(bite(4,'spider','boss').c.en[0].heldBy,undefined,'bosses are not webbed');
});

// Decision 78: elemental and special companions.
function fusionSummon(id,rank,enemies){const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();s.spellcraft={revision:0,personal:{F:entry(id,rank,'summonFusion')}};hero.mana=99;hero.coreXp={};for(const e of c.en){e.hp=e.max=300;e.atk=-99;e.ranged=false;e.ac=-99}c.target=c.en[0].id;
 A.equal(g.spellcraftPersonalCast('F'),true,id);const u=g.spellcraftSummonUnit(c);const e=c.en[0];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])if(g.inG(u.x+dx,u.y+dy)&&g.gFree(u.x+dx,u.y+dy)&&g.dHero({x:u.x+dx,y:u.y+dy})>1){e.x=u.x+dx;e.y=u.y+dy;break}return {g,c,s,hero,u,e}}
test('Elementare: 14 fusions baked; values by element; attacks in their element; fire burns, blood bleeds and steals life, frost and nature hold, nature regenerates',()=>{
 const x=fusionSummon('pair:G-026:funke',4);const F=x.g.window.ValcrestSpellcraftCombat.summon.fusions;A.equal(Object.keys(F).length,14);
 A.equal(x.c.scSummon.label,'Feuerelementar');A.equal(x.u.max,18,'20 HP x 90 %');A.equal(x.g.spellcraftSummonOriginal('pair:G-026:steinhaut').hp,50);A.equal(x.g.spellcraftSummonOriginal('pair:G-026:sturmruf').movement,6);
 const n0=x.c.log.length;roll(x.g,2);x.g.spellcraftSummonAct(x.c);A.ok(lines(x.c,n0).some(l=>/Feuer/.test(l)),'fire damage');A.ok(x.e.cond.burning>0,'burns at IV');
 const b=fusionSummon('pair:G-026:blutpakt',4);b.hero.hp=1;roll(b.g,20);b.g.spellcraftSummonAct(b.c);A.ok(b.e.cond.bleeding>0,JSON.stringify(b.c.log.slice(-4))+JSON.stringify(b.e.cond));A.ok(b.hero.hp>1,'life steal');
 const f=fusionSummon('pair:G-026:frostsplitter',4);roll(f.g,2);f.g.spellcraftSummonAct(f.c);A.equal(f.e.scRooted,1);A.equal(f.g.gMoveEnemyToward(f.e,6),0,'held in place');
 const f3=fusionSummon('pair:G-026:frostsplitter',3);roll(f3.g,2);f3.g.spellcraftSummonAct(f3.c);A.equal(f3.e.scRooted,undefined,'no hold below IV');
 const d=fusionSummon('pair:G-026:dornen',4);d.u.hp=1;roll(d.g,2);d.g.spellcraftSummonAct(d.c);A.equal(d.u.hp,1+Math.round(3*.9));A.equal(d.e.scRooted,1);
});
test('Elementare: chain lightning 2 targets (3 from rank III) halving; earth shields 3 times; wind pushes 2; void dissolves a shield',()=>{
 const ch=(rank)=>{const x=fusionSummon('pair:G-026:hexblitz',rank,[{name:'A',level:1,tier:'normal'},{name:'B',level:1,tier:'normal'},{name:'C',level:1,tier:'normal'}]);const [a,b,c2]=x.c.en;
  for(const [o,d] of [[b,1],[c2,2]]){for(const [dx,dy] of [[d,0],[0,d],[-d,0],[0,-d]])if(x.g.inG(a.x+dx,a.y+dy)&&x.g.gFree(a.x+dx,a.y+dy)){o.x=a.x+dx;o.y=a.y+dy;break}}
  roll(x.g,10);x.g.spellcraftSummonAct(x.c);return x.c.en.filter(e=>e.hp<300).length};
 A.equal(ch(1),2);A.equal(ch(3),3);
 const e=fusionSummon('pair:G-026:steinhaut',4);for(let i=0;i<3;i++){e.c.shield=0;e.g.spellcraftSummonAct(e.c)}A.equal(e.c.scSummon.guards,0);A.ok(e.c.shield>0,'third shield');e.c.shield=0;e.g.spellcraftSummonAct(e.c);A.ok(!(e.c.shield>0),'only three a combat');
 const e3=fusionSummon('pair:G-026:steinhaut',3);e3.g.spellcraftSummonAct(e3.c);A.ok(!(e3.c.shield>0),'no shield below IV');
 const w=fusionSummon('pair:G-026:sturmruf',4);const p0=Math.max(Math.abs(w.e.x-w.u.x),Math.abs(w.e.y-w.u.y));roll(w.g,1);w.g.spellcraftSummonAct(w.c);A.ok(Math.max(Math.abs(w.e.x-w.u.x),Math.abs(w.e.y-w.u.y))>p0||w.c.log.some(l=>/prallt/.test(l.t??l)),'pushed');A.equal(w.e.hp<300&&!w.c.log.some(l=>/prallt/.test(l.t??l)),false,'no bite with the push');
 const v=fusionSummon('pair:G-026:leerenblick',4);v.e.shield=9;roll(v.g,1);v.g.spellcraftSummonAct(v.c);A.equal(v.e.shield,0);
});
test('Licht- und Schattenelementar auras; Geistergefährte, Knochenwächter, Lebenshüter',()=>{
 const l=fusionSummon('pair:G-026:heiligeslicht',3);rollSeq(l.g,[0,.5,.5,.5,.5]);l.g.spellcraftSummonAct(l.c);A.ok(l.e.cond.blinded>=2,'blinded 2 rounds');
 const s=fusionSummon('pair:G-026:loafluch',3);A.equal(s.g.spellcraftShadowAura(s.e),true);const s2=fusionSummon('pair:G-026:loafluch',2);A.equal(s2.g.spellcraftShadowAura(s2.e),false,'from rank III');
 const g=fusionSummon('pair:G-026:tiergeist',2);A.equal(g.g.spellcraftGhostDistracts(g.e),true);g.e.ranged=false;A.equal(g.g.allyTargetFor(g.e,true),null,'hidden');
 const n0=g.c.log.length;roll(g.g,2);g.g.spellcraftSummonAct(g.c);A.ok(lines(g.c,n0).some(l=>/Natur/.test(l)));A.equal(g.g.allyTargetFor(g.e,true),g.u,'revealed for the round after attacking');
 g.e.atk=99;g.e.dmg=[1,1];g.e.db=9;const hp=g.u.hp;g.g.allyAttacked(g.c,g.e,g.u,10);A.equal(hp-g.u.hp,5,'weapons hit for half');
 const k=fusionSummon('pair:G-026:todesgriff',1);const n1=k.c.log.length;roll(k.g,2);k.g.spellcraftSummonAct(k.c);A.ok(lines(k.c,n1).some(l=>/Schatten/.test(l)));A.equal(k.u.max,30,'50 x 60 %');
 const lh=fusionSummon('pair:G-026:natur_heilung',1);lh.hero.hp=1;lh.g.spellcraftSummonAct(lh.c);A.ok(lh.hero.hp>1,'heals');A.equal(lh.e.hp,300,'does not attack');
});

// Decision 79: creatures take conditions and combinations.
test('Beschwörungen brennen: enemy element hits give conditions, damage over time at their action, stun skips it, immunities',()=>{
 const x=summonSetup(2,[{name:'Feuerkobold',level:1,tier:'normal'}]);x.g.spellcraftPersonalCast('B','wolf');const k=x.c.scSummon,u=x.g.spellcraftSummonUnit(x.c),e=x.c.en[0];u.hp=u.max=99;
 e.el='feuer';e.atk=99;e.dmg=[1,1];e.db=0;roll(x.g,1);x.g.allyAttacked(x.c,e,u,10);A.ok(u.cond.burning>0,'a fire hit can set it on fire');
 const hp=u.hp;roll(x.g,10);x.g.alliesAct(x.c);A.ok(u.hp<hp,'burning damage at its action');
 x.g.allyCond(x.c,u,'stunned',1);const pos=[u.x,u.y],ehp=e.hp;x.g.alliesAct(x.c);A.deepEqual([u.x,u.y],pos);A.equal(e.hp,ehp,'stunned: no action');A.equal(u.cond.stunned,undefined,'counts down');
 const f=fusionSummon('pair:G-026:funke',2);A.equal(f.g.allyCond(f.c,f.u,'burning',2),false,'the fire elemental does not burn');
 const b=fusionSummon('pair:G-026:todesgriff',2);A.equal(b.g.allyCond(b.c,b.u,'poisoned',2),false);A.equal(b.g.allyCond(b.c,b.u,'burning',2),true);
});
test('Beschwörungen: conditions combine (lightning on wet, earth on frozen, fire thaws, wind fans fire)',()=>{
 const x=summonSetup(4);x.g.spellcraftPersonalCast('B','bear');const u=x.g.spellcraftSummonUnit(x.c);u.hp=u.max=999;
 x.g.allyCond(x.c,u,'wet',2);let hp=u.hp;x.g.allyHurt(x.c,u,10,'blitz',{name:'T'});A.equal(hp-u.hp,15);A.equal(u.cond.wet,undefined);A.ok(u.cond.stunned>0);
 x.g.allyCond(x.c,u,'frozen',2);hp=u.hp;x.g.allyHurt(x.c,u,10,'erde',{name:'T'});A.equal(hp-u.hp,20,'shatter');A.equal(u.cond.frozen,undefined);
 x.g.allyCond(x.c,u,'frozen',2);x.g.allyHurt(x.c,u,1,'feuer',{name:'T'});A.equal(u.cond.frozen,undefined,'thaws');
 x.g.allyCond(x.c,u,'burning',2);x.g.allyHurt(x.c,u,1,'wind',{name:'T'});A.equal(u.cond.burning,2,'wind fans the fire: the same combination as on enemies (the whole side burns)');A.ok(x.c.log.slice(-2).some(l=>/Wind facht/.test(l.t??l)));
});


/* Decision 80: family 14, original impulse geometry and native force rules. */
function impulseSetup(rank=1,enemies){
 const g=h.load(names),c=h.combat(g,enemies),s=g.S(),hero=g.H();
 s.spellcraft={revision:0,personal:{D1:entry('005',rank,'impulse')}};hero.mana=90;hero.coreXp={};
 c.g.h=[0,4];c.g.cp=null;c.g.t={};delete c.g.z;delete c.g.combat2;
 for(const [i,e] of c.en.entries()){e.x=3;e.y=i;e.hp=e.max=300;e.sz=1;e.atk=-99;e.ranged=false;e.L=1;e.cprot=0;e.shield=0;e.res={};}
 roll(g,1);return {g,c,s,hero,e:c.en[0]};
}
test('005: cast validates centre before paying, uses original mana/rules, moves immediately and not twice in the round',()=>{
 const {g,c,hero,e}=impulseSetup();e.x=3;e.y=2;const mana=hero.mana;
 A.equal(g.spellcraftPersonalCost(g.S().spellcraft.personal.D1),4);
 A.equal(g.spellcraftPersonalCast('D1','push:99:2'),false);A.equal(hero.mana,mana);
 c.g.t['2,2']='deckung';A.equal(g.spellcraftPersonalCast('D1','push:2:2'),false);delete c.g.t['2,2'];
 A.equal(g.spellcraftPersonalCast('D1','pull:1:2'),true);A.equal(hero.mana,mana-4);A.equal(hero.coreXp['005'],1);
 A.deepEqual([e.x,e.y],[2,2]);A.equal(c.scImpulse.remaining,4);
 A.equal(g.spellcraftImpulseResolve(c,e),false);A.deepEqual([e.x,e.y],[2,2]);
 c.scImpulse=JSON.parse(JSON.stringify(c.scImpulse));A.equal(g.spellcraftImpulseResolve(c,e),false,'saved round stamp');
 g.heroTurnStart();A.equal(g.spellcraftImpulseResolve(c,e),true);A.deepEqual([e.x,e.y],[1,2]);A.equal(c.scImpulse.remaining,3);
 A.equal(g.spellcraftImpulseResolve(c,e),false,'no force at centre');
 for(let i=0;i<3;i++)g.heroTurnStart();A.equal(c.scImpulse,undefined);
});
test('005: push, elite STR bonus, boss, multi-cell, protected and stasis immunity',()=>{
 const {g,c}=impulseSetup(1,[{name:'Normal',level:1,tier:'normal'},{name:'Elite',level:1,tier:'elite'},{name:'Boss',level:1,tier:'boss'},{name:'Groß',level:1,tier:'normal'},{name:'Geschützt',level:1,tier:'normal'}]);
 const [a,b,d,f,k]=c.en;Object.assign(a,{x:2,y:1});Object.assign(b,{x:3,y:2});Object.assign(d,{x:4,y:0,tier:'boss'});Object.assign(f,{x:3,y:3,sz:2});Object.assign(k,{x:1,y:3,cprot:1});
 roll(g,9);A.equal(g.spellcraftImpulseResists(a,1).resisted,false);A.equal(g.spellcraftImpulseResists(b,1).resisted,true);
 const rest=[b,d,f,k].map(t=>[t.x,t.y]);A.equal(g.spellcraftPersonalCast('D1','push:2:2'),true);
 A.deepEqual([a.x,a.y],[2,0]);A.deepEqual([b,d,f,k].map(t=>[t.x,t.y]),rest);
 A.equal(g.spellcraftImpulseResolve(c,b),false,'resistance also consumes the round attempt');
 c.round++;k.cprot=0;k.scStasis={remaining:1};A.equal(g.spellcraftImpulseResolve(c,k),false);A.deepEqual([k.x,k.y],[1,3]);
});
test('005: collisions reuse wall/cover, unit and diagonal-corner native damage rules',()=>{
 for(const kind of ['wall','cover','unit','corner']){
  const {g,c,e}=impulseSetup();e.x=kind==='wall'?4:kind==='corner'?2:3;e.y=2;
  const center=kind==='corner'?'1:1':'2:2',hp=e.hp;
  if(kind==='cover')c.g.t['4,2']='deckung';
  if(kind==='unit')c.g.cp=[4,2];
  if(kind==='corner')c.g.t['3,2']='deckung';
  A.equal(g.spellcraftPersonalCast('D1','push:'+center),true);
  A.equal(e.hp,hp-1,kind);A.equal(!!e.cond.stunned,kind!=='unit',kind);
  A.equal(e.x,kind==='wall'?4:kind==='corner'?2:3);
 }
});
test('005: rank IV shifts for free once per round; mode preserved; form blocks only adjustment, nullzone suppresses',()=>{
 const {g,c,hero,e}=impulseSetup(4);e.x=4;e.y=2;
 A.equal(g.spellcraftPersonalCast('D1','pull:1:2'),true);A.deepEqual([e.x,e.y],[2,2]);
 const mana=hero.mana,r=c.round;A.equal(g.spellcraftImpulseAdjust(2,2),true);A.equal(c.scImpulse.mode,'pull');
 A.equal(c.round,r);A.equal(hero.mana,mana);A.equal(g.spellcraftImpulseAdjust(2,3),false);A.deepEqual([e.x,e.y],[2,2],'no extra resolution');
 c.round++;c.spellcraftForm={form:'wolf'};A.equal(g.spellcraftImpulseActive(c),true);A.equal(g.spellcraftImpulseAdjust(2,3),false);delete c.spellcraftForm;
 A.equal(g.spellcraftImpulseAdjust(2,3),true);
 c.scNull={stationary:true,center:[2,3],radius:1,remaining:2};A.equal(g.spellcraftImpulseActive(c),false);A.equal(g.spellcraftImpulseCell(c,2,3).active,false);A.equal(g.spellcraftImpulseResolve(c,e),false);
 const remaining=c.scImpulse.remaining;g.spellcraftImpulseTick(c);A.equal(c.scImpulse.remaining,remaining-1);delete c.scNull;A.equal(g.spellcraftImpulseActive(c),true);
});
test('005: concentration exclusion is reciprocal, while reactions, illusions and stasis coexist',()=>{
 const {g,c,s,hero}=impulseSetup(2);s.spellcraft.personal.B=entry('G-026',1,'summon');s.spellcraft.personal.K=entry('010',1,'construct');
 c.scSummon={};A.equal(g.spellcraftPersonalCast('D1','pull:2:2'),false);delete c.scSummon;
 c.scConstruct={};A.equal(g.spellcraftPersonalCast('D1','pull:2:2'),false);delete c.scConstruct;
 c.scReaction={effect:'counter'};c.scDouble={n:1};c.scScene={remaining:2};c.en[0].scStasis={remaining:1};
 A.equal(g.spellcraftPersonalCast('D1','pull:2:2'),true);A.ok(c.scReaction&&c.scDouble&&c.scScene&&c.en[0].scStasis);
 const mana=hero.mana;A.equal(g.spellcraftPersonalCast('B','rat'),false);A.equal(g.spellcraftPersonalCast('K'),false);A.equal(hero.mana,mana);
});

// Family 15, official 002: exercise the native movement and interaction host.
function wardSetup(rank=1){
 const g=h.load(names),c=h.combat(g),s=g.S(),hero=g.H(),E=g.window.ValcrestEnvironment;
 // The shared host defaults to planning simulation; these tests exercise real events.
 g.U().sim=false;g.U().busy=false;g.U().play=false;
 s.scene={...s.scene,ort:'Übungsarena'};s.spellcraft={revision:0,personal:{'lesson-002':{schemaVersion:1,source:'lesson',experimental:false,effectId:'002',name:'Wächterrune',family:'ward',rank}}};
 hero.mana=90;hero.coreXp={};c.g.h=[1,3];c.g.cp=null;c.g.t={};delete c.g.z;
 for(const e of c.en){e.x=4;e.y=0;e.hp=e.max=300;e.sz=1;e.atk=-99;e.ranged=false;}
 const a=E.instantiate('net',1,2,'ward-test-net'),b=E.instantiate('mirror',2,3,'ward-test-mirror'),hidden=E.instantiate('net',0,3,'ward-hidden');hidden.hidden=true;
 const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
 c.g.combat2={seed:9,tiles,objects:[a,b,hidden],terrain:E.terrain([a,b]),zones:[]};c.g.t=c.g.combat2.terrain;
 const cast=(objectId,filter='any',networkId=null)=>g.spellcraftPersonalCast('lesson-002',JSON.stringify({objectId,filter,networkId}));
 return {g,c,s,hero,a,b,cast};
}
test('002 uses official rules, real carrier, rank limit, mana and usual core XP; hidden and fake IDs never bind',()=>{
 const {g,c,s,hero,a,b,cast}=wardSetup(),R=g.window.ValcrestSpellcraftCombat.ward,orig=ref('rune_permission');
 for(let i=1;i<=5;i++)A.deepEqual(JSON.parse(JSON.stringify(R.rules(i))),orig.rules(i));
 A.equal(g.spellcraftPersonalCost(s.spellcraft.personal['lesson-002']),2);
 A.equal(cast('fake'),false);A.equal(cast('ward-hidden'),false);A.equal(cast(a.instanceId,'hostile'),false);A.equal(hero.mana,90);
 A.equal(cast(a.instanceId),true);A.equal(hero.mana,88);A.equal(hero.coreXp['002'],1);
 A.equal(cast(a.instanceId),false);A.equal(cast(b.instanceId),false);A.equal(hero.mana,88);
 A.equal(s.spellcraft.wardRunes.length,1);A.equal(s.spellcraft.wardRunes[0].objectId,a.instanceId);
 A.equal(g.spellcraftWardRemote(s.spellcraft.wardRunes[0].id),false);
 A.equal(g.spellcraftWardRelease(s.spellcraft.wardRunes[0].id),true);A.equal(hero.mana,88);
});
test('002 alarm on native hero movement and actual successful interaction, without damage or duplicate preview',()=>{
 const {g,c,s,hero,a,b,cast}=wardSetup(4);
 A.equal(cast(a.instanceId,'any','1'),true);A.equal(cast(b.instanceId,'any','1'),true);
 const hp=hero.hp;g.gHeroMove(1,2,true);A.ok(s.spellcraft.wardAlarms?.length===1,'actual move');
 A.equal(hero.hp,hp);
 // actual successful interaction from adjacent native hero tile; unsuccessful one never alarms
 c.g.h=[1,3];A.equal(g.gCombat2Action({type:'rotate',targetId:'missing'}),false);A.equal(s.spellcraft.wardAlarms.length,1);
 A.equal(g.gCombat2Action({type:'rotate',targetId:b.instanceId}),true);A.equal(s.spellcraft.wardAlarms.length,2);
 A.equal(g.spellcraftWardRemote(s.spellcraft.wardRunes[0].id,true),true);A.equal(s.spellcraft.wardAlarms.length,3,'one network alarm');
 A.equal(hero.mana,86,'no extra mana on events or remote');
 s.spellcraft=JSON.parse(JSON.stringify(s.spellcraft));
 A.equal(g.gCombat2Action({type:'rotate',targetId:b.instanceId}),true);A.equal(s.spellcraft.wardAlarms.length,4,'a new verified action after save');
 g.spellcraftWardReconcile(c,true);A.equal(s.spellcraft.wardRunes.length,0,'temporary battlefield object gone');
});
test('002 rank V (decision 93): a rune armed later stays silent until its time; not below rank V',()=>{
 const {g,c,s,a,hero}=wardSetup(4),cast=delay=>g.spellcraftPersonalCast('lesson-002',JSON.stringify({objectId:a.instanceId,filter:'any',networkId:null,delay}));
 A.equal(cast(60),false,'rank IV has no delay');hero.coreXp['002']=255;hero.coreMaster={'002':{day:1}};
 for(const bad of [-1,1.5,10081,'60'])A.equal(cast(bad),false);A.equal(hero.mana,90);A.equal(cast(60),true);
 const n=()=>s.spellcraft.wardAlarms?.length??0;g.spellcraftWardMove(c,'hostile',[2,2],[1,2]);A.equal(n(),0);
 s.min+=60;g.spellcraftWardMove(c,'hostile',[2,2],[1,2]);A.equal(n(),1);
});
test('002 conditions of rank V (decision 94): night or day, undead or constructs; the remote trigger is not bound',()=>{
 const make=(extra,v=true)=>{const x=wardSetup(4);if(v){x.hero.coreXp['002']=255;x.hero.coreMaster={'002':{day:1}}}x.ok=x.g.spellcraftPersonalCast('lesson-002',JSON.stringify({objectId:x.a.instanceId,filter:'any',networkId:null,...extra}));x.n=()=>x.s.spellcraft.wardAlarms?.length??0;x.step=who=>{const b=x.n();x.g.spellcraftWardMove(x.c,'hostile',[2,2],[1,2],1,who);return x.n()-b};return x};
 A.equal(make({when:'night'},false).ok,false,'rank IV');A.equal(make({creature:'undead'},false).ok,false);A.equal(make({when:'noon'}).ok,false);A.equal(make({creature:'ghost'}).ok,false);
 const man={name:'Wache'},dead={name:'Skelett',undead:true},golem={name:'Golem',construct:true},hand={kind:'construct',name:'Ätherische Hand'},wolf={kind:'summon',name:'Wolf'};
 const night=make({when:'night'});for(const [min,n] of [[12*60,0],[21*60+59,0],[22*60,1],[5*60+59,1],[6*60,0]]){night.s.min=min;for(const w of night.s.spellcraft.wardRunes)w.armedAt=0;A.equal(night.step(man),n,'night '+min)}
 const day=make({when:'day'});for(const w of day.s.spellcraft.wardRunes)w.armedAt=0;day.s.min=720;A.equal(day.step(man),1);day.s.min=0;A.equal(day.step(man),0);
 const u=make({creature:'undead'});A.deepEqual([man,dead,golem,wolf,'hero',null].map(u.step),[0,1,0,0,0,0]);
 const k=make({creature:'construct'});A.deepEqual([man,dead,golem,hand,wolf,'hero'].map(k.step),[0,0,1,1,0,0]);
 const before=k.n();A.equal(k.g.spellcraftWardRemote(k.s.spellcraft.wardRunes[0].id),true);A.equal(k.n(),before+1);
 const plain=make({});A.equal(plain.step(man),1);A.ok(!('when' in plain.s.spellcraft.wardRunes[0]),'no field without a condition');
});
test('002 filter, suppression, movement footprint, reusable events, and destroyed carrier',()=>{
 const {g,c,s,a,cast}=wardSetup(3);A.equal(cast(a.instanceId,'hostile'),true);
 const n=()=>s.spellcraft.wardAlarms?.length??0;
 g.spellcraftWardMove(c,'friendly',[1,3],[1,2]);A.equal(n(),0);
 g.U().sim=true;g.spellcraftWardMove(c,'hostile',[2,2],[1,2]);A.equal(n(),0,'planning simulation cannot alarm');g.U().sim=false;
 g.spellcraftWardMove(c,'hostile',[2,2],[1,2]);A.equal(n(),1);
 g.spellcraftWardMove(c,'hostile',[1,2],[1,2]);A.equal(n(),1);
 g.spellcraftWardMove(c,'hostile',[2,2],[1,2]);A.equal(n(),2,'reusable');
 c.scNull={center:[1,2],stationary:true,radius:1,remaining:2};g.spellcraftWardMove(c,'hostile',[2,2],[1,2]);A.equal(n(),2);
 delete c.scNull;a.hp=0;a.state='destroyed';g.spellcraftWardReconcile(c);A.equal(s.spellcraft.wardRunes.length,0);
});
test('002 native registered-site carrier persists through combat exit and moves with the actual object',()=>{
 const {g,c,s,hero,cast}=wardSetup(2),E=g.window.ValcrestEnvironment,P=g.window.ValcrestEnvironmentPersistence;
 s.loc='arkanum';s.scene={...s.scene,ort:'ARK-024'};
 const crate=E.instantiate('crate',2,3,'ward-site-crate');
 c.g.combat2={...c.g.combat2,locationId:'ARK-024',objects:[crate],terrain:E.terrain([crate])};c.g.t=c.g.combat2.terrain;
 A.equal(cast(crate.instanceId),true);const w=s.spellcraft.wardRunes[0];A.equal(w.site,'ARK-024');A.equal(w.size,5);
 A.equal(g.gCombat2Action({type:'push',targetId:crate.instanceId}),true);
 A.equal(c.g.combat2.objects[0].x,3,'real carrier moves');A.equal(s.spellcraft.wardAlarms.length,1);
 g.gCombat2Remember(c);A.equal(s.combatEnvironment['ARK-024'].objects[0].x,3);
 s.combat=null;s.spellcraft=JSON.parse(JSON.stringify(s.spellcraft));s.combatEnvironment=JSON.parse(JSON.stringify(s.combatEnvironment));
 A.equal(g.spellcraftWardRemote(w.id),true);A.equal(s.spellcraft.wardAlarms.length,2);
 s.scene.ort='ARK-040';A.equal(g.spellcraftWardRemote(w.id),false,'not at the same actual site');
 s.scene.ort='ARK-024';A.equal(g.spellcraftWardRemote(w.id),true);A.equal(hero.mana,88);
 // The native snapshot is the only carrier-state store. A new encounter restores its real position.
 const restored=P.restore(s.combatEnvironment,{...c.g.combat2,objects:[],terrain:{}});A.equal(restored.objects[0].instanceId,crate.instanceId);A.equal(restored.objects[0].x,3);
 s.combat=c;c.g.combat2=restored;
 A.equal(g.spellcraftWardRelease(w.id),true);A.equal(hero.mana,88);
});
test('002 protected registered locations never accept a binding',()=>{
 const {g,c,s,hero,a,cast}=wardSetup(2);
 s.loc='arkanum';s.scene={...s.scene,ort:'ARK-022'};c.g.combat2.locationId='ARK-022';
 A.equal(cast(a.instanceId),false);A.equal(hero.mana,90);A.equal(s.spellcraft.wardRunes,undefined);
});

const EARLY='pair:002:ERK-02',NET='pair:002:ERK-03';
function signalSetup(rank=4){
 const x=wardSetup(rank),{g,c,s}=x,e=c.en[0];e.x=4;e.y=0;e.shield=0;delete e.veil;
 s.spellcraft.personal.warn=entry(EARLY,rank,'signalFusion');s.spellcraft.personal.net=entry(NET,rank,'signalFusion');
 s.spellcraft.personal.sensor={schemaVersion:1,source:'lesson',experimental:false,effectId:'ERK-02',name:'Sphärensensorik',family:'sensor',rank:4};
 return {...x,e,signalCast:(key,stations,anchorId=null,excluded=[])=>g.spellcraftPersonalCast(key,JSON.stringify({stations,anchorId,excluded}))};
}
test('signal fusions: canonical original costs and rules and exactly two native rediscoveries',()=>{
 const orig=ref('signal_fusion_engine'),d=require('./local-discovery-host'),catalog=require('./catalog'),{g}=signalSetup(),E=g.window.ValcrestSpellcraftCombat;
 for(const id of [EARLY,NET])for(let r=1;r<=4;r++){A.deepEqual(JSON.parse(JSON.stringify(E.signal.profiles[id].rules[r-1])),orig.rules(id,r));A.equal(E.quotes[id][r-1],fusion.quote(id,50,r,{master:false}));}
 A.deepEqual(catalog.spellSnapshot().entries.filter(e=>d.familyOf(e)==='signalFusion').map(e=>e.id).sort(),[EARLY,NET].sort());
});
test('Frühwarnsystem: normal movement is silent, magical movement and newly created magic are sampled only once',()=>{
 const {g,c,e,hero,signalCast}=signalSetup(1),pos={x:0,y:4},cost=g.window.ValcrestSpellcraftCombat.quotes[EARLY][0];
 A.equal(signalCast('warn',[{x:99,y:99}]),false);A.equal(hero.mana,90);
 A.equal(signalCast('warn',[pos]),true);A.equal(hero.mana,90-cost);let f=c.scSignals[0];
 g.gMoveEnemyToward(e,2);A.equal(f.pending.length,0,'ordinary movement');
 e.shield=5;g.spellcraftSignalObserve(c);A.equal(f.pending.length,1,'confirmed new magical state');
 g.spellcraftSignalObserve(c);A.equal(f.pending.length,1);
 g.spellcraftSignalTick(c);A.deepEqual(JSON.parse(JSON.stringify(f.rows)),[{kind:'warning'}]);const left=f.remaining;
 g.spellcraftSignalTick(c);A.equal(f.remaining,left,'once per round');A.equal(hero.mana,90-cost);
});
test('Frühwarnsystem: actual entrant, exclusions, nullzone and rank IV coarse direction',()=>{
 const {g,c,e,s,signalCast}=signalSetup(4);
 // The real sensor learns only the detected magical carrier, not every ordinary enemy.
 e.x=3;e.y=2;e.shield=5;A.equal(g.spellcraftPersonalCast('sensor'),true);const anchor='enemy:'+e.id;
 A.ok(g.spellcraftSignalKnown(c).some(x=>x.id===anchor));
 A.equal(signalCast('warn',[{x:1,y:3}],null,['unknown']),false);
 A.equal(signalCast('warn',[{x:1,y:3}],null,[anchor]),true);
 let f=c.scSignals[0];e.veil={type:'geist',level:2};g.spellcraftSignalObserve(c);A.equal(f.pending.length,0,'known excluded signal');
 c.scSignals=[];delete e.veil;delete e.shield;
 A.equal(signalCast('warn',[{x:1,y:3}]),true);f=c.scSignals[0];
 c.scNull={center:[1,3],stationary:true,radius:1,remaining:2};e.shield=3;g.spellcraftSignalObserve(c);A.equal(f.pending.length,0);
 delete c.scNull;e.shield=0;g.spellcraftSignalObserve(c);e.shield=3;g.spellcraftSignalObserve(c);A.equal(f.pending.length,1);g.spellcraftSignalTick(c);A.ok(Number.isFinite(f.rows[0].bearing));A.equal(Object.hasOwn(f.rows[0],'position'),false);
 delete s.spellcraft.personal.warn;g.spellcraftSignalObserve(c);A.equal(c.scSignals.length,0,'revoked grant cannot keep emitting');
});
test('Sphärenpeilnetz: only known actual anchor, unique stations, shared concentration and uncertain region',()=>{
 const {g,c,e,s,hero,signalCast}=signalSetup(4),stations=[{x:0,y:3},{x:4,y:3}],anchor='enemy:'+e.id;
 e.x=3;e.y=1;e.shield=5;A.equal(g.spellcraftPersonalCast('sensor'),true);
 A.ok(g.spellcraftSignalKnown(c).some(x=>x.id===anchor));
 let mana=hero.mana;A.equal(signalCast('net',stations,'unknown'),false);A.equal(signalCast('net',[stations[0],stations[0]],anchor),false);
 c.scSummon={};A.equal(signalCast('net',stations,anchor),false);delete c.scSummon;A.equal(hero.mana,mana);
 A.equal(signalCast('net',stations,anchor),true);let f=c.scSignals[0];A.equal(g.spellcraftSignalConcentration(c),true);
 g.spellcraftSignalTick(c);const region=f.rows[0]?.region;A.ok(region&&region[0].x<=e.x&&region[1].x>=e.x&&region[0].y<=e.y&&region[1].y>=e.y);
 A.notDeepEqual(region[0],region[1]);A.deepEqual(Object.keys(f.rows[0]),['region']);
 c.round++;c.scNull={center:[0,3],stationary:true,radius:1,remaining:2};g.spellcraftSignalTick(c);A.equal(f.rows.length,0);delete c.scNull;
 c.round++;delete s.spellcraft.personal.net;g.spellcraftSignalTick(c);A.equal(g.spellcraftSignalConcentration(c),false);
});

test('Sphärensensorik: usable anchor requires mastery at rank IV and confirmed magic',()=>{
 for(let rank=1;rank<=4;rank++){
  const {g,c,e,s}=signalSetup(4);s.spellcraft.personal.sensor.rank=rank;e.x=3;e.y=2;e.shield=5;
  A.equal(g.spellcraftPersonalCast('sensor'),true);
  A.equal(g.spellcraftSignalKnown(c).some(x=>x.id==='enemy:'+e.id),rank===4);
 }
 const {g,c,e}=signalSetup(4);e.x=3;e.y=2;A.equal(g.spellcraftPersonalCast('sensor'),true);
 A.equal(g.spellcraftSignalKnown(c).some(x=>x.id==='enemy:'+e.id),false);
});

test('families 14 + 15: the concentration slot is reciprocal and denial spends no mana',()=>{
 for(const first of ['impulse','net']){
  const {g,c,e,s,hero,signalCast}=signalSetup(4),stations=[{x:0,y:3},{x:4,y:3}],anchor='enemy:'+e.id;
  s.spellcraft.personal.impulse=entry('005',4,'impulse');s.spellcraft.personal.summon=entry('G-026',1,'summon');s.spellcraft.personal.construct=entry('010',1,'construct');
  e.x=3;e.y=1;e.shield=5;e.L=1;e.cprot=0;
  A.equal(g.spellcraftPersonalCast('sensor'),true);roll(g,1);
  if(first==='impulse')A.equal(g.spellcraftPersonalCast('impulse','pull:2:1'),true);
  else A.equal(signalCast('net',stations,anchor),true);
  const mana=hero.mana;
  if(first==='impulse')A.equal(signalCast('net',stations,anchor),false);
  else A.equal(g.spellcraftPersonalCast('impulse','pull:2:1'),false);
  A.equal(g.spellcraftPersonalCast('summon','rat'),false);
  A.equal(g.spellcraftPersonalCast('construct'),false);
  A.equal(hero.mana,mana);
  A.equal(signalCast('warn',[{x:1,y:3}]),true,'warning is not concentration');
 }
});
test('families 14 + 15: real impulse movement crosses native ward and begins a magical signal',()=>{
 const {g,c,e,s,a,cast,signalCast}=signalSetup(4);
 s.spellcraft.personal.impulse=entry('005',4,'impulse');
 e.x=2;e.y=2;e.L=1;e.cprot=0;e.shield=0;
 A.equal(cast(a.instanceId,'hostile'),true);
 A.equal(signalCast('warn',[{x:1,y:3}]),true);
 roll(g,1);A.equal(g.spellcraftPersonalCast('impulse','pull:1:2'),true);
 A.deepEqual([e.x,e.y],[1,2]);
 A.equal(s.spellcraft.wardAlarms?.length,1,'real forced entry triggers actual ward');
 A.ok(c.scSignals[0].pending.length>0,'impulse is newly created confirmed magic');
 g.spellcraftSignalTick(c);A.ok(c.scSignals[0].rows.length>0);
});

test('Schallweben uses native mana, original propagation and actual hearing with no damage or guaranteed movement',()=>{
 const g=h.load(names),c=h.combat(g,[{name:'Wache',tier:'normal',level:1},{name:'Skelett',untot:true},{name:'Golem',konstrukt:true},{name:'Hörender Golem',konstrukt:true,hearing:true},{name:'Taube Wache',hearing:false}]),s=g.S(),hero=g.H(),E=g.window.ValcrestSpellcraftCombat;
 s.spellcraft={revision:0,personal:{'lesson-G-034':{schemaVersion:1,source:'lesson',experimental:false,effectId:'G-034',name:'Schallweben',family:'acoustic',rank:1}}};
 c.g.h=[0,0];c.g.t={};c.g.combat2=null;hero.mana=20;
 c.en.forEach((e,i)=>{e.x=i===4?0:i%3+1;e.y=i===4?1:2+Math.floor(i/3)});
 const before=c.en.map(e=>({hp:e.hp,x:e.x,y:e.y}));const cast=x=>g.spellcraftPersonalCast('lesson-G-034',x);
 A.equal(E.acoustic.mana,3);A.deepEqual(JSON.parse(JSON.stringify(E.acoustic.requirements)),[['kraftstoss',2]]);
 A.equal(cast('4:4'),false);A.equal(hero.mana,20);A.equal(cast('1:1'),true);A.equal(hero.mana,17);
 A.deepEqual(c.en.map(e=>!!e.scHearing),[true,false,false,true,false]);A.deepEqual(c.en.map(e=>({hp:e.hp,x:e.x,y:e.y})),before);
 A.equal(hero.coreXp['G-034'],1);A.equal(c.en[0].scHearing.strength,100);
 c.en.forEach(e=>delete e.scHearing);c.g.t={'0,1':'deckung'};A.equal(cast('1:1'),true);A.equal(hero.mana,14);A.ok(c.en.every(e=>!e.scHearing));
 c.g.medium=false;A.equal(cast('1:1'),false);A.equal(hero.mana,14);
 c.g.medium=true;s.spellcraft.personal['lesson-G-034'].rank=5;A.equal(cast('1:1'),false);
 const a={x:0,y:0},b={x:2,y:2},silence=[{mastery:5,activeCells:[{x:1,y:1,z:0}]}];A.equal(E.acoustic.geometry.propagate(a,b,{medium:true,silence}).strength,0);
});
test('combat AI may investigate a heard signal, but sight and existing tactical decisions take precedence',()=>{
 const {g,c,hero}=setup(),e=c.en[0];e.x=0;e.y=0;e.ranged=false;e.el='phys';e.role='fighter';e.hearing=true;
 c.g.h=[4,4];c.g.cp=null;delete c.g.z;
 const arena={seed:79,tiles:Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)})),objects:[],terrain:{},zones:[]};c.g.combat2=arena;c.g.t={};
 const args={arena,grid:c.g,enemies:c.en,enemy:e,heroHp:hero.hp,legalMove:(x,y)=>x===1&&y===0,perception:{kind:'sound',x:2,y:0,strength:100},heroVisible:false};
 const plan=g.window.ValcrestEnemyTactics.plan;
 A.equal(plan({...args,heroVisible:true}),null);A.equal(plan({...args,perception:null}),null);
 A.deepEqual(JSON.parse(JSON.stringify(plan(args))),{type:'move',x:1,y:0,reason:'sound'});
 A.equal(plan({...args,legalMove:()=>false}),null);e.scRooted=true;A.equal(plan(args),null);
});
function structureSetup(rank=1){
 const x=wardSetup(rank),{g,c,s}=x,E=g.window.ValcrestEnvironment;
 s.spellcraft.personal.dis={schemaVersion:1,source:'lesson',experimental:false,effectId:'015',name:'Arkane Desintegration',family:'structure',rank};
 s.spellcraft.personal.rep={schemaVersion:1,source:'lesson',experimental:false,effectId:'016',name:'Arkane Rekonstruktion',family:'structure',rank};
 const put=(type,x,y,id,hp,flags={})=>({...E.instantiate(type,x,y,id),...(hp===undefined?{}:{hp}),...flags});
 const objects=[put('crate',1,2,'crate'),put('mirror',2,3,'mirror',1,{state:'damaged'}),put('pipe',0,3,'metal',3),
 put('wall',2,4,'wall'),put('crate',0,4,'protected',4,{quest:true}),put('generator',1,4,'hextech',2),put('crate',2,2,'gone',0,{state:'destroyed'}),put('crate',3,3,'hidden',3,{hidden:true})];
 c.g.combat2.objects=objects;c.g.combat2.terrain=E.terrain(objects);c.g.t=c.g.combat2.terrain;
 return {...x,objects,object:id=>objects.find(o=>o.instanceId===id)};
}
test('015/016 bundle projects the exact original registry and rank I-IV rules',()=>{
 const {g}=structureSetup(),orig=ref('structure_engine'),E=g.window.ValcrestSpellcraftCombat;
 for(const id of [orig.DIS,orig.REPAIR]){
  const core=E.structure.cores[id];A.equal(core.mana,sc.inspect(id).mana);A.deepEqual(JSON.parse(JSON.stringify(core.requirements)),sc.inspect(id).requirements);
  for(let rank=1;rank<=4;rank++)A.deepEqual(JSON.parse(JSON.stringify(core.rules[rank-1])),orig.rule(id,rank));
 }
});
test('015 changes real object and terrain; no loot, forged target, protected object, hidden object or rank bypass',()=>{
 const {g,c,s,hero,object}=structureSetup(1),mana=hero.mana,cash=hero.cu,xp=hero.xp,inventory=JSON.stringify(s.inv);
 for(const id of ['fake','wall','protected','hextech','metal','gone','hidden'])A.equal(g.spellcraftPersonalCast('dis',id),false,id);
 A.equal(hero.mana,mana);A.equal(hero.coreXp['015'],undefined);roll(g,1);
 A.equal(g.spellcraftPersonalCast('dis','crate'),true);A.equal(object('crate').hp,0);A.equal(object('crate').state,'destroyed');A.equal(object('crate').salvageForbidden,true);
 A.equal(c.g.t['1,2'],undefined);A.equal(hero.mana,mana-8);A.equal(hero.coreXp['015'],1);A.equal(hero.cu,cash);A.equal(hero.xp,xp);A.equal(JSON.stringify(s.inv),inventory);
 A.equal(g.spellcraftPersonalCast('dis','crate'),false);A.equal(hero.mana,mana-8);
});
test('016 repairs existing damaged objects only, with existing profession bonus, without reviving or creating matter',()=>{
 const {g,c,s,hero,object}=structureSetup(3),mana=hero.mana;roll(g,1);hero.profs.Schmied={lvl:5,xp:0};
 for(const id of ['wall','gone','hextech','protected','crate'])A.equal(g.spellcraftPersonalCast('rep',id),false,id);
 object('metal').missingMatter=true;A.equal(g.spellcraftPersonalCast('rep','metal'),false);delete object('metal').missingMatter;
 A.equal(hero.mana,mana);A.equal(g.spellcraftPersonalCast('rep','metal'),true);
 A.equal(object('metal').hp,8,'4d6 minimum + 25% native profession');A.equal(hero.mana,mana-2);A.equal(hero.coreXp['016'],1);
 A.equal(g.spellcraftPersonalCast('rep','mirror'),true);A.equal(object('mirror').hp,3);A.equal(object('mirror').state,'intact');
 A.equal(g.spellcraftPersonalCast('rep','mirror'),false);
});
test('structure ray, occupied target, nullzone and native experimental arena guard fail closed',()=>{
 const {g,c,s,hero,object}=structureSetup(4),mana=hero.mana,E=g.window.ValcrestEnvironment;
 c.en[0].x=1;c.en[0].y=2;A.equal(g.spellcraftPersonalCast('dis','crate'),false);c.en[0].x=4;c.en[0].y=0;
 c.scNull={center:[1,2],stationary:true,radius:1,remaining:2};A.equal(g.spellcraftPersonalCast('dis','crate'),false);delete c.scNull;
 const far=E.instantiate('crate',3,1,'far');c.g.combat2.objects.push(far);A.equal(g.spellcraftPersonalCast('dis','far'),false,'blocked diagonal corner');
 s.spellcraft.nativeArenaHostVersion=1;c.spellcraftArenaGuards=[];A.equal(g.spellcraftPersonalCast('dis','crate'),false);A.equal(hero.mana,mana);A.equal(object('crate').hp,8);
});
test('structure damage and protection survive the existing environment snapshot',()=>{
 const {g,c,object}=structureSetup(1),P=g.window.ValcrestEnvironmentPersistence;roll(g,1);A.equal(g.spellcraftPersonalCast('dis','crate'),true);
 const a={...c.g.combat2,locationId:'ARK-001'},snap=P.capture(a,100);
 A.equal(snap.objects.find(o=>o.instanceId==='crate').hp,0);A.equal(snap.objects.find(o=>o.instanceId==='crate').salvageForbidden,true);
 A.equal(snap.objects.find(o=>o.instanceId==='protected').quest,true);
});

// Decision 85: Strukturfusionen, Korrosion, 015 against enemies, stone and armour durability.
function fusionStructure(rank=1){const x=structureSetup(rank),{s,g}=x,E=g.window.ValcrestEnvironment;
 for(const id of ['pair:015:funke','pair:015:frostsplitter','pair:015:hexblitz','pair:015:leerenblick','pair:015:zeitriss','pair:016:arkanschild','pair:016:zeitschleife'])s.spellcraft.personal[id]={...entry(id,rank,'structureFusion')};
 s.spellcraft.personal.korr={...entry('pair:015:giftklinge',rank,'corrosion')};x.hero.mana=200;
 x.objects.push(E.instantiate('pillar',3,1,'pillar'),E.instantiate('statue',4,2,'statue'));return x}
test('015 rank II takes down free-standing stone (pillar 30, statue 25); walls, rocks and rank I stay closed',()=>{
 let {g,object}=fusionStructure(1);g.C().g.h=[3,2];A.equal(g.spellcraftPersonalCast('dis','pillar'),false,'stone needs rank II');
 ({g,object}=fusionStructure(2));g.C().g.h=[3,2];A.equal(g.spellcraftStructureHp(object('pillar')),30);A.equal(g.spellcraftStructureHp(object('statue')),25);A.equal(g.spellcraftStructureMax(object('wall')),null);
 A.equal(g.spellcraftPersonalCast('dis','wall'),false);roll(g,1);A.equal(g.spellcraftPersonalCast('dis','pillar'),true);
 const left=object('pillar').hp;A.equal(left,30-12,'6W8 minimum × 2');A.equal(object('pillar').state,'damaged');
 for(let i=0;i<6&&object('pillar').hp>0;i++)g.spellcraftPersonalCast('dis','pillar');A.equal(object('pillar').hp,0);A.equal(object('pillar').state,'destroyed');A.equal(g.spellcraftPersonalCast('dis','pillar'),false);
});
test('015 beam against an enemy: d20 + INT + proficiency against half the armour, engine dice, arcane',()=>{
 const {g,c,hero}=fusionStructure(2),e=c.en[0];e.hp=e.max=200;e.ac=20;c.scNull=undefined;
 c.g.h=[3,2];e.x=4;e.y=3;
 const t=g.spellcraftDisEnemyTargets({family:'structure',effectId:'015',rank:2});A.ok(t.some(x=>x.id===e.id),'enemy in range and sight');
 A.equal(g.spellcraftDisEnemyTargets({family:'structure',effectId:'016',rank:2}).length,0,'repair never hits enemies');
 const mana=hero.mana;roll(g,1);A.equal(g.spellcraftPersonalCast('dis','enemy:'+e.id),true);A.equal(e.hp,200,'natural 1 misses');A.equal(hero.mana,mana-8);
 roll(g,20);A.equal(g.spellcraftPersonalCast('dis','enemy:'+e.id),true);A.ok(e.hp<200,'natural 20 hits');
 A.equal(g.spellcraftPersonalCast('dis','enemy:nobody'),false);
});
test('Strukturfusionen: material bonus per rank on matching objects only; quotes from the fusion engine',()=>{
 const {g,hero,object}=fusionStructure(1);
 for(const [id,r] of [['pair:015:funke',10],['pair:015:frostsplitter',10],['pair:015:hexblitz',11],['pair:016:arkanschild',4],['pair:016:zeitschleife',5]])A.equal(g.spellcraftPersonalCost(g.S().spellcraft.personal[id]),fusion.quote(id,50,1,{master:false}),id);
 A.equal(g.spellcraftPersonalCost(g.S().spellcraft.personal.korr),fusion.quote('pair:015:giftklinge',50,1,{master:false}));
 A.equal(g.spellcraftPersonalCast('pair:015:funke','mirror'),false,'heat does not work on glass');A.equal(g.spellcraftPersonalCast('pair:015:frostsplitter','crate'),false,'cold does not shatter wood');
 roll(g,1);A.equal(g.spellcraftPersonalCast('pair:015:funke','crate'),true);A.equal(object('crate').hp,0);A.equal(object('crate').state,'destroyed');
 A.equal(g.spellcraftPersonalCast('pair:015:frostsplitter','mirror'),true);A.equal(object('mirror').hp,0);
 A.equal(g.spellcraftPersonalCast('pair:015:leerenblick','hextech'),true,'Entkopplung reaches Hextech');A.equal(g.spellcraftPersonalCast('dis','hextech'),false,'plain 015 still does not');
 A.equal(g.spellcraftPersonalCast('pair:015:funke','enemy:'+g.C().en[0].id),false,'fusions are objects only');
 A.equal(g.spellcraftPersonalCast('pair:016:arkanschild','shield'),false,'no shield, nothing to restore');
});
test('Bewahrende Rekonstruktion repairs and absorbs later structure damage; Regenerierender Schild restores the element shield',()=>{
 const {g,c,object}=fusionStructure(2);roll(g,1);c.g.h=[3,2];
 A.equal(g.spellcraftPersonalCast('pair:016:zeitschleife','pillar'),false,'undamaged');object('pillar').hp=20;object('pillar').state='damaged';
 A.equal(g.spellcraftPersonalCast('pair:016:zeitschleife','pillar'),true);A.equal(object('pillar').hp,23,'3W6 minimum');A.deepEqual({...object('pillar').preservation},{points:2,remaining:3});
 A.equal(g.spellcraftPersonalCast('dis','pillar'),true);A.equal(object('pillar').hp,23-(12-2),'preservation absorbs 2');
 for(let i=0;i<3;i++)g.combatRun('roundStart',c);A.equal(object('pillar').preservation,undefined);
 const E=g.window.ValcrestSpellcraftCombat;c.spellcraftShield={...E.shield.make('pair:arkanschild:funke',1,'x'),discoveryId:'D'};const cap=c.spellcraftShield.points;c.spellcraftShield.points=1;
 A.equal(g.spellcraftPersonalCast('pair:016:arkanschild','shield'),true);A.equal(c.spellcraftShield.points,Math.min(cap,5));
});
test('Korrosion: stage per cast up to V lowers armour and weapon damage, ends after 3 rounds and restores them',()=>{
 const {g,c,hero}=fusionStructure(1),e=c.en[0];e.x=c.g.h[0]+1;e.y=c.g.h[1];e.hp=999;const ac=e.ac,db=e.db||0;
 A.equal(g.spellcraftPersonalCast('korr','enemy:'+e.id),true);A.equal(e.ac,ac-1);A.equal(e.db,db-1);
 for(let i=0;i<6;i++)g.spellcraftPersonalCast('korr','enemy:'+e.id);A.equal(e.scCorr.level,5);A.equal(e.ac,ac-5);
 for(let i=0;i<3;i++)g.combatRun('roundStart',c);A.equal(e.scCorr,undefined);A.equal(e.ac,ac);A.equal(e.db||0,db);
 e.x=c.g.h[0]+4;A.equal(g.spellcraftPersonalCast('korr','enemy:'+e.id),false,'range rank + 2');
});
test('Haltbarkeit: slime acid corrodes worn armour 2 % per stage and round; at 0 it stops counting; Rekonstruktion repairs it in and out of combat',()=>{
 const {g,c,s,hero}=fusionStructure(1),IT=g.IT;const arm=s.inv.items.find(i=>i.placed&&IT[i.def]?.k==='ruestung')??(()=>{const def=Object.keys(IT).find(k=>IT[k].k==='ruestung'&&IT[k].ac);const it={uid:'arm1',def,placed:true,bonus:{dmg:0,ac:0},x:0,y:0};s.inv.items.push(it);return it})();
 c.heroCorr={level:3,remaining:3};g.combatRun('roundStart',c);A.equal(arm.dur,94);
 arm.dur=2;c.heroCorr={level:1,remaining:1};g.combatRun('roundStart',c);A.equal(arm.dur,0);A.equal(c.heroCorr,undefined);
 A.ok(g.spellcraftRepairItems().includes(arm));roll(g,1);A.equal(g.spellcraftPersonalCast('rep','item:'+arm.uid),true);A.ok(arm.dur>0,'repaired in combat');
});

// Decision 86: Arkane Siegelrune, seal variants, Siegelbrecher, Zerfallsrune.
function sealSetup(rank=1){const x=fusionStructure(rank),{s}=x;s.spellcraft.personal.seal={schemaVersion:1,source:'lesson',experimental:false,effectId:'009',name:'Arkane Siegelrune',family:'seal',rank};
 for(const id of ['pair:002:009','pair:009:trugbild','pair:009:zeitriss','pair:004:009','pair:009:ERK-02'])s.spellcraft.personal[id]={...entry(id,rank,'sealFusion')};
 for(const id of ['pair:004:015','pair:009:015'])s.spellcraft.personal[id]={...entry(id,rank,'structureFusion')};return x}
test('Siegelrune: touch only, one seal per object, structure +10 % per rank, registry mana and core XP',()=>{
 const {g,c,hero,object}=sealSetup(2),cast=(k,id,m)=>g.spellcraftPersonalCast(k,JSON.stringify({objectId:id,minutes:m}));
 A.equal(g.spellcraftPersonalCost(g.S().spellcraft.personal.seal),sc.inspect('009').mana);
 for(const id of ['pair:002:009','pair:009:trugbild','pair:009:zeitriss','pair:004:009','pair:009:ERK-02','pair:004:015','pair:009:015'])A.equal(g.spellcraftPersonalCost(g.S().spellcraft.personal[id]),fusion.quote(id,50,2,{master:false}),id);
 A.deepEqual(g.spellcraftSealTargets({rank:2},c).map(o=>o.instanceId).sort(),['crate','hextech','metal','mirror'],'adjacent intact objects only; quest and hidden objects never');
 const mana=hero.mana;A.equal(cast('seal','wall'),false);A.equal(cast('seal','pillar'),false,'not in touch range');A.equal(hero.mana,mana);
 A.equal(cast('seal','crate'),true);A.equal(hero.mana,mana-3);A.equal(hero.coreXp['009'],1);A.equal(g.spellcraftStructureMax(object('crate')),9,'8 + 20 %');
 A.equal(cast('pair:002:009','crate'),false,'one seal per object');
 A.equal(cast('pair:009:zeitriss','metal',3000),false,'rank II: at most two days');A.equal(cast('pair:009:zeitriss','metal',2880),true);
 const t=Object.values(g.spellcraftSeals()).find(v=>v.effect==='timer');A.equal(t.opensAt-t.at,2880);
 c.scNull={center:[1,3],stationary:true,radius:1,remaining:2};A.equal(cast('seal','mirror'),false,'not inside a Nullzone');
});
test('Siegelbrecher hits only sealed objects and removes the seal; Zerfallsrune releases its damage at round end',()=>{
 const {g,c,object}=sealSetup(1);roll(g,1);g.spellcraftPersonalCast('seal',JSON.stringify({objectId:'crate'}));
 A.equal(g.spellcraftPersonalCast('pair:004:015','mirror'),false,'no seal on the mirror');
 A.equal(g.spellcraftPersonalCast('pair:004:015','crate'),true);A.equal(Object.keys(g.spellcraftSeals()).length,0);A.equal(object('crate').hp,0);
 A.equal(g.spellcraftPersonalCast('pair:009:015','metal'),false,'metal needs rank III');A.equal(g.spellcraftPersonalCast('pair:009:015','mirror'),true);
 A.equal(object('mirror').hp,1,'nothing happens before the end of the round');A.equal(g.spellcraftPersonalCast('pair:009:015','mirror'),false,'one rune per object');
 g.combatRun('roundStart',c);A.equal(object('mirror').hp,0);A.equal(object('mirror').state,'destroyed');A.equal(object('mirror').decayRune,undefined);
});
test('seals on a lasting location stay in the save; seals on a passing arena end with the next combat',()=>{
 const {g,c,s}=sealSetup(1);c.g.combat2.locationId='ARK-001';g.spellcraftPersonalCast('seal',JSON.stringify({objectId:'crate'}));
 const v=Object.values(g.spellcraftSeals())[0];A.equal(v.target.site,'loc:ARK-001');A.equal(JSON.parse(JSON.stringify(s)).spellcraft.seals[v.id].rank,1);
 s.spellcraft.seals.tmp={id:'tmp',spell:'009',rank:1,target:{kind:'object',site:'arena:9',instanceId:'x',name:'Kiste'},grants:[]};g.combatRun('combatStart',c);
 A.equal(s.spellcraft.seals.tmp,undefined);A.ok(s.spellcraft.seals[v.id]);
});

// Decision 87: Sphärenwanderung and Sphärensprung in combat.
function spatialSetup(rank=1){const x=wardSetup(rank),{s}=x;s.spellcraft.personal.W={schemaVersion:1,source:'lesson',experimental:false,effectId:'011',name:'Sphärenwanderung',family:'spatial',rank};
 s.spellcraft.personal.J={...entry('pair:011:schwebefeld',rank,'spatialFusion')};s.spellcraft.personal.Z={...entry('pair:011:zeitriss',rank,'spatialFusion')};return x}
test('Sphärenwanderung: registry mana, 5 rounds, the body cannot act, spells from rank III, ends in a Nullzone or on return',()=>{
 let {g,c,hero}=spatialSetup(1);const mana=hero.mana;A.equal(g.spellcraftPersonalCost(g.S().spellcraft.personal.W),sc.inspect('011').mana);
 A.equal(g.spellcraftPersonalCast('W'),true);A.equal(hero.mana,mana-8);A.equal(hero.coreXp['011'],1);A.equal(c.scAstral.remaining,5);A.equal(g.spellcraftPersonalCast('W'),false,'already wandering');
 for(const a of ['atk','gmove','useC','castPick','personalCast'])A.equal(g.spellcraftFormBlocks(a),true,a);A.equal(g.spellcraftFormBlocks('tab'),false);
 for(let i=0;i<4;i++)g.combatRun('roundStart',c);A.ok(c.scAstral);g.combatRun('roundStart',c);A.equal(c.scAstral,undefined,'5 rounds');
 ({g,c}=spatialSetup(3));g.spellcraftPersonalCast('W');A.equal(g.spellcraftAstralBlocks('castPick'),false,'rank III casts');A.equal(g.spellcraftAstralBlocks('atk'),true);
 c.scNull={center:[...c.g.h],stationary:true,radius:1,remaining:2};g.combatRun('roundStart',c);A.equal(c.scAstral,undefined,'Nullzone ends it');
});
test('Sphärensprung: rank+1 fields, free field with sight, not into a Nullzone, quote from the fusion engine',()=>{
 const {g,c,hero}=spatialSetup(1);A.equal(g.spellcraftPersonalCost(g.S().spellcraft.personal.J),fusion.quote('pair:011:schwebefeld',50,1,{master:false}));
 const t=g.spellcraftJumpTargets({rank:1},c);A.ok(t.length>0);A.ok(t.every(([x,y])=>Math.max(Math.abs(x-1),Math.abs(y-3))<=2&&g.gFree(x,y)));
 A.equal(g.spellcraftPersonalCast('J','4,0'),false,'too far');const [x,y]=t[0],mana=hero.mana;A.equal(g.spellcraftPersonalCast('J',x+','+y),true);A.deepEqual([...c.g.h],[x,y]);A.equal(hero.mana,mana-11);
 A.equal(g.spellcraftPersonalCast('Z'),false,'narrative wanderings do nothing in combat');
 g.spellcraftPersonalCast('W');A.equal(g.spellcraftJumpTargets({rank:1},c).length,0,'not while the spirit wanders');
});

// Decision 88: corpse spells.
function corpseSetup(rank=1){const g=h.load(names),c=h.combat(g,[{name:'Räuber',level:3,tier:'normal'},{name:'Wache',level:3,tier:'normal'},{name:'Hauptmann',level:3,tier:'elite'}]),s=g.S(),hero=g.H();
 g.U().sim=false;c.g.t={};c.g.cp=null;delete c.g.z;delete c.g.combat2;c.g.h=[0,4];hero.mana=200;hero.coreXp={};hero.hp=60;
 const [dead,foe,elite]=c.en;Object.assign(dead,{x:2,y:2,hp:0});Object.assign(foe,{x:3,y:2,hp:300,max:300,atk:-99});Object.assign(elite,{x:4,y:0,hp:300,max:300,atk:-99});
 s.spellcraft={revision:0,personal:{L:{schemaVersion:1,source:'lesson',experimental:false,effectId:'leichenexplosion',name:'Leichenexplosion',family:'corpse',rank}}};
 for(const id of ['pair:feuerball:leichenexplosion','pair:giftklinge:leichenexplosion','pair:009:heiligeslicht','pair:009:todesgriff'])s.spellcraft.personal[id]={...entry(id,rank,'corpseFusion')};
 s.spellcraft.personal.K={...entry('pair:G-026:todesgriff',rank,'summonFusion')};return {g,c,s,hero,dead,foe,elite}}
test('Leichen: only defeated ordinary enemies leave one; it blocks nothing; spells use it once',()=>{
 const {g,c,hero,dead,foe,elite}=corpseSetup(1);A.deepEqual(g.spellcraftCorpses(c).map(e=>e.id),[dead.id]);A.equal(g.gFree(2,2),true,'no obstacle');
 for(const flags of [{summon:1},{fled:true},{yielded:true},{tier:'boss'},{construct:true},{name:'Feuerelementar'}]){const old={...dead};Object.assign(dead,flags);A.equal(g.spellcraftCorpses(c).length,0,JSON.stringify(flags));for(const k of Object.keys(flags))if(k in old)dead[k]=old[k];else delete dead[k]}
 elite.hp=0;A.equal(g.spellcraftCorpses(c).length,1,'elite leaves none');elite.hp=300;
 const mana=hero.mana;roll(g,1);A.equal(g.spellcraftPersonalCast('L','corpse:'+foe.id),false,'the living are no corpse');A.equal(hero.mana,mana);
 A.equal(g.spellcraftPersonalCast('L','corpse:'+dead.id),true);A.equal(hero.mana,mana-sc.inspect('leichenexplosion').mana);A.equal(hero.coreXp.leichenexplosion,1);
 A.ok(foe.hp<300);A.ok(foe.cond.poisoned&&foe.cond.slowed,'poison and disease');A.equal(elite.hp,300,'outside the radius');A.equal(hero.hp,60,'hero out of the radius');
 A.equal(g.spellcraftPersonalCast('L','corpse:'+dead.id),false,'spent');
});
test('Leichenexplosion hits the hero in the radius; Methan burns, Korrosion corrodes; quotes from the fusion engine',()=>{
 let x=corpseSetup(1);for(const id of ['pair:feuerball:leichenexplosion','pair:giftklinge:leichenexplosion','pair:009:heiligeslicht','pair:009:todesgriff'])for(let r=1;r<=4;r++)A.equal(x.g.spellcraftPersonalCost({family:'corpseFusion',effectId:id,rank:r}),fusion.quote(id,50,r,{master:false}),id+r);
 x.c.g.h=[1,2];roll(x.g,1);x.g.spellcraftPersonalCast('L','corpse:'+x.dead.id);A.ok(x.hero.hp<60,'own spell hurts the hero');A.ok(x.hero.hc.poisoned&&x.hero.hc.slowed);
 x=corpseSetup(1);roll(x.g,1);x.g.spellcraftPersonalCast('pair:feuerball:leichenexplosion','corpse:'+x.dead.id);A.ok(x.foe.hp<300);A.ok(x.foe.cond.burning);A.equal(x.foe.cond.poisoned,undefined);
 x=corpseSetup(1);const ac=x.foe.ac;roll(x.g,1);x.g.spellcraftPersonalCast('pair:giftklinge:leichenexplosion','corpse:'+x.dead.id);A.equal(x.foe.scCorr.level,1);A.equal(x.foe.ac,ac-1);
 x=corpseSetup(1);x.foe.undead=true;roll(x.g,1);x.g.spellcraftPersonalCast('L','corpse:'+x.dead.id);A.equal(x.foe.cond.poisoned,undefined,'undead immune');
});
test('Totenhebung raises the dead as an undead ally with its own scaled values; Totenweihe closes and Totenbann claims a corpse by touch',()=>{
 let {g,c,dead}=corpseSetup(1);A.ok(dead.max<=20);A.equal(g.spellcraftPersonalCast('K','corpse:'+dead.id),true);
 const u=g.spellcraftSummonUnit(c);A.deepEqual([u.x,u.y],[2,2]);A.equal(u.hp,Math.round(dead.max*c.scSummon.pct/100));A.equal(c.scSummon.key,'todesgriff');A.equal(g.allyCond(c,u,'poisoned',2),false,'undead');A.equal(g.spellcraftCorpses(c).length,0);
 g.alliesAct(c);
 ({g,c,dead}=corpseSetup(1));dead.max=21;A.equal(g.spellcraftPersonalCast('K','corpse:'+dead.id),false,'rank I: at most 20 HP');
 ({g,c,dead}=corpseSetup(1));A.equal(g.spellcraftPersonalCast('pair:009:heiligeslicht','corpse:'+dead.id),false,'touch');c.g.h=[1,2];
 A.equal(g.spellcraftPersonalCast('pair:009:todesgriff','corpse:'+dead.id),true);A.equal(g.spellcraftCorpseTargets({family:'corpse',rank:1},c).length,1,'claimed stays usable for the hero');
 A.equal(g.spellcraftPersonalCast('pair:009:heiligeslicht','corpse:'+dead.id),true);A.equal(g.spellcraftPersonalCast('L','corpse:'+dead.id),false);A.equal(g.spellcraftPersonalCast('K','corpse:'+dead.id),false);
});

// Decision 89: fields, sound and barrier.
const FIELD={gravity:'pair:schwerefeld:umlenkfeld',polarity:'pair:hexblitz:kraftzug',silence:'pair:G-034:arkanschild',echo:'pair:ERK-02:G-034',boom:'pair:G-034:kraftstoss',barrier:'pair:arkanschild:runenwall'};
function fieldSetup(rank=1,arena=false){const g=h.load(names),c=h.combat(g,[{name:'Räuber',level:1,tier:'normal'},{name:'Stadtwache',level:1,tier:'normal'}]),s=g.S(),hero=g.H(),E=g.window.ValcrestEnvironment;
 g.U().sim=false;c.g.t={};c.g.cp=null;delete c.g.z;delete c.g.combat2;c.g.h=[0,4];hero.mana=200;hero.coreXp={};
 const [a,b]=c.en;Object.assign(a,{x:2,y:2,hp:300,max:300,atk:-99,ranged:false});Object.assign(b,{x:4,y:0,hp:300,max:300,atk:-99,ranged:false});
 if(arena){const objects=[E.instantiate('pipe',2,1,'pipe')];c.g.combat2={seed:9,tiles:Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)})),objects,terrain:E.terrain(objects),zones:[]};c.g.t=c.g.combat2.terrain}
 s.spellcraft={revision:0,personal:{}};for(const id of Object.values(FIELD))s.spellcraft.personal[id]={...entry(id,rank,'fieldFusion')};
 s.spellcraft.personal.S={...coreEntry('G-026','summon'),rank:1};return {g,c,s,hero,a,b,cast:(k,x)=>g.spellcraftPersonalCast(FIELD[k],x)}}
test('Felder: quotes from the fusion engine; one concentration at a time',()=>{
 const {g,c,cast}=fieldSetup(1);for(const id of Object.values(FIELD))for(let r=1;r<=4;r++)A.equal(g.spellcraftPersonalCost({family:'fieldFusion',effectId:id,rank:r}),fusion.quote(id,50,r,{master:false}),id+r);
 A.equal(cast('silence','at:2:3'),true);A.equal(cast('gravity','east:2:2'),false,'already concentrating');A.equal(g.spellcraftPersonalCast('S','rat'),false,'no summoning beside it');
 for(let i=0;i<2;i++)g.combatRun('roundStart',c);A.equal(c.scField,undefined,'rank I: two rounds');A.equal(g.spellcraftPersonalCast('S','rat'),true);A.equal(cast('gravity','east:2:2'),false,'not beside a summoning');
});
test('Gravitationsfeld pushes a unit once per round until it leaves the square; bosses and resisting units stay',()=>{
 let {g,c,a,cast}=fieldSetup(2);g.math.random=()=>.001;A.equal(cast('gravity','east:2:2'),true);A.deepEqual([a.x,a.y],[4,2],'two steps through the 2 x 2 field');A.equal(g.spellcraftFieldResolve(c,a),false,'outside now');
 ({g,c,a,cast}=fieldSetup(1));g.math.random=()=>.999;cast('gravity','east:2:2');A.deepEqual([a.x,a.y],[2,2],'resisted');A.equal(g.spellcraftFieldResolve(c,a),false,'once per round');
 ({g,c,a,cast}=fieldSetup(1));a.tier='boss';g.math.random=()=>.001;cast('gravity','east:2:2');A.deepEqual([a.x,a.y],[2,2]);
 A.equal(fieldSetup(3).cast('gravity','east:4:4'),false,'the whole square lies in the arena');
});
test('Polaritätsfeld moves metal wearers and loose metal only',()=>{
 let {g,c,a,b,cast}=fieldSetup(2);g.math.random=()=>.001;A.equal(cast('polarity','pull:2:2'),true);A.deepEqual([a.x,a.y],[2,2],'the robber wears no metal');A.deepEqual([b.x,b.y],[3,1],'the guard is pulled next to the pole');
 ({g,c,cast}=fieldSetup(1,true));g.math.random=()=>.999;A.equal(cast('polarity','push:1:1'),true,'free sight');const o=c.g.combat2.objects[0];A.deepEqual([o.x,o.y],[3,1],'the pipe slides one field');A.ok(c.g.t['3,1']&&!c.g.t['2,1'],'terrain follows');
});
test('Stillefeld silences enemy spells and sound; Echolot reports veils; no sound out of the field',()=>{
 const {g,c,a,s,cast}=fieldSetup(1);a.veil={type:Object.keys(g.EL)[0],level:1};A.equal(cast('echo'),true);A.equal(a.scInsight.veil,true);
 A.equal(cast('silence','at:2:3'),true);A.equal(g.spellcraftFieldSilenced(a),true);a.role='heiler';const sp=g.rc11EnemySpells(a)[0];A.ok(sp);A.equal(g.rc11EnemySpellBlocked(a,sp.id),true);
 a.x=4;a.y=4;A.equal(g.spellcraftFieldSilenced(a),false);A.equal(g.spellcraftSoundPropagation(c,{x:0,y:4},{x:4,y:0}).strength,75,'rank I damps by a quarter');
 c.g.h=[2,3];A.equal(cast('boom','north'),false,'no sound inside');
});
test('Sonic Boom: cone, damage, push and disorientation',()=>{
 let {g,c,a,b,cast}=fieldSetup(1);c.g.h=[2,4];roll(g,1);A.deepEqual(g.spellcraftBoomTargets({rank:1},c,'north').map(e=>e.id),[a.id]);A.deepEqual(g.spellcraftBoomTargets({rank:1},c,'east'),[]);
 A.equal(cast('boom','up'),false);A.equal(cast('boom','north'),true);A.equal(a.hp,298,'2W6 minimum');A.deepEqual([a.x,a.y],[2,1]);A.equal(a.scDisorient,1);A.equal(b.hp,300);g.combatRun('roundStart',c);A.equal(a.scDisorient,undefined);
});
test('Arkane Barriere: straight wall, blocks fields and sight, one shared stability, breaks as a whole',()=>{
 const {g,c,a,cast}=fieldSetup(3,true);a.x=1;a.y=1;A.equal(cast('barrier','h:3:3'),false,'leaves the arena');A.equal(g.gCombat2Line([1,4],[1,0],'ranged').blocked,false);
 A.equal(cast('barrier','h:0:2'),true);const w=g.allyAll(c);A.equal(w.length,3);A.ok(w.every(x=>x.hp===24));A.equal(g.gFree(1,2),false);A.equal(g.gCombat2Line([1,4],[1,0],'ranged').blocked,true,'no sight');
 g.allyHurt(c,w[1],10,'phys',{name:'Probe'});A.deepEqual(w.map(x=>x.hp),[14,14,14]);A.equal(g.allyCond(c,w[0],'burning',2),false);A.ok(g.spellcraftFieldStatus(c).includes('14/24'));A.equal(g.allyStatus(c).length,0);
 g.combatRun('enemyPhaseStart',c);A.equal(g.allyTargetFor(a,true)?.kind,'barrier','a blocked enemy attacks the wall');
 g.allyHurt(c,w[0],14,'phys',{name:'Probe'});A.equal(g.allyAll(c).length,0);A.equal(c.scField,undefined);A.equal(g.gFree(1,2),true);
});

// Decision 90: Titanenhand and Gemeinschaft des Lebens in combat.
test('Titanenhand strengthens a living Ätherische Hand only: grip and damage +rank',()=>{
 const {g,c,s,hero}=constructSetup('006','construct',[{name:'Räuber',level:1,tier:'normal'}]);s.spellcraft.personal.T={...entry('pair:006:012',3,'single')};
 for(const id of ['pair:006:012','pair:019:lebensband','pair:heiligeslicht:umlenkfeld'])for(let r=1;r<=4;r++)A.equal(g.spellcraftPersonalCost({family:'single',effectId:id,rank:r}),fusion.quote(id,50,r,{master:false}),id+r);
 const mana=hero.mana;A.equal(g.spellcraftPersonalCast('T'),false,'no hand');A.equal(hero.mana,mana);g.spellcraftPersonalCast('K');A.equal(g.spellcraftPersonalCast('T'),true);A.equal(c.scConstruct.titan,3);A.equal(g.spellcraftPersonalCast('T'),false);
 const e=c.en[0],hp=e.hp;roll(g,1);g.spellcraftConstructStrike(c,g.spellcraftConstructUnit(c),e);const q=g.window.ValcrestSpellcraftCombat.constructs.cores['006'].rules[c.scConstruct.rank-1];A.equal(hp-e.hp,q.dice+3,'minimum roll + 3');
});
test('Gemeinschaft des Lebens: the ally takes its share before every shield, ends after its rounds',()=>{
 const {g,c,s}=summonSetup(2,[{name:'Räuber',level:1,tier:'normal'}]);s.spellcraft.personal.G={...entry('pair:019:lebensband',2,'single')};A.equal(g.spellcraftPersonalCast('G'),false,'no partner');
 g.spellcraftPersonalCast('B','wolf');A.equal(g.spellcraftPersonalCast('G'),true);const u=g.spellcraftSummonUnit(c),hp=u.hp;A.equal(g.spellcraftFusionAbsorb(c,10),7,'30 %');A.equal(u.hp,hp-3);A.equal(g.spellcraftFusionAbsorb(c,1),1);
 for(let i=0;i<4;i++)g.combatRun('roundStart',c);A.equal(c.scSharing,undefined);A.equal(g.spellcraftFusionAbsorb(c,10),10);
});

// Decision 91: auras, material repair, resonance, structure fields, fracture.
const AURA={presence:'pair:012:018:ALT-029',retaliation:'pair:arkanschild:segensklinge',status:'pair:004:019',healing:'pair:019:natur_heilung',fear:'pair:019:verwirrung'};
function auraSetup(rank){const x=summonSetup(2,[{name:'Räuber',level:1,tier:'normal'}]);for(const id of Object.values(AURA))x.s.spellcraft.personal[id]={...entry(id,rank,'aura')};x.c.g.t={};x.c.g.cp=null;delete x.c.g.z;delete x.c.g.combat2;x.c.g.h=[2,2];Object.assign(x.c.en[0],{x:2,y:1});x.hero.mana=300;return {...x,e:x.c.en[0],aura:k=>x.g.spellcraftPersonalCast(AURA[k])}}
test('Auren: engine radius and duration, one at a time, quotes; presence, retaliation, resistance, healing for hero and allies',()=>{
 const {g,c,hero,e,aura}=auraSetup(2);for(const id of Object.values(AURA))for(let r=1;r<=4;r++)A.equal(g.spellcraftPersonalCost({family:'aura',effectId:id,rank:r}),fusion.quote(id,50,r,{master:false}),id+r);
 A.equal(aura('presence'),true);A.equal(c.scAura.remaining,4);A.equal(g.spellcraftAuraMalus(e),2);e.y=6;e.x=6;A.equal(g.spellcraftAuraMalus(e),0,'radius 3');Object.assign(e,{x:2,y:1});
 aura('retaliation');A.equal(g.spellcraftAuraMalus(e),0,'the new aura replaces the old');const hp=e.hp;g.spellcraftAuraRetaliate(e);A.ok(e.hp<hp);e.ranged=true;const h2=e.hp;g.spellcraftAuraRetaliate(e);A.equal(e.hp,h2);e.ranged=false;
 aura('status');A.equal(g.spellcraftAuraResist('burning'),20);g.math.random=()=>.15;A.equal(g.heroCond('poisoned',2),false,'15 < 20 %');aura('fear');A.equal(g.spellcraftAuraResist('feared'),30);A.equal(g.spellcraftAuraResist('burning'),0);
 g.spellcraftPersonalCast('B','wolf');const u=g.spellcraftSummonUnit(c);u.hp=1;hero.hp=1;aura('healing');g.combatRun('roundStart',c);A.equal(hero.hp,3);A.equal(u.hp,3);
 for(let i=0;i<3;i++)g.combatRun('roundStart',c);A.equal(c.scAura,undefined);
 c.scNull={center:[2,2],stationary:true,radius:1,remaining:2};A.equal(aura('presence'),false,'not in a Nullzone');
});
function lastStructure(rank){const x=structureSetup(rank),{s}=x;for(const id of ['pair:016:funke','pair:016:steinhaut','pair:009:016','pair:015:G-034','pair:015:ERK-01:ALT-066','pair:015:ERK-01:ALT-036','form:015:flaeche','form:016:flaeche'])s.spellcraft.personal[id]={...entry(id,rank,'structureFusion')};
 s.spellcraft.personal.seal={schemaVersion:1,source:'lesson',experimental:false,effectId:'009',name:'Arkane Siegelrune',family:'seal',rank:1};x.hero.mana=300;return x}
test('material repair: +2 per rank on its own material without the material rank; weld mends armour; rune refreshes a seal',()=>{
 let {g,s,object}=lastStructure(1);for(const id of ['pair:016:funke','pair:016:hexblitz:ALT-043','pair:016:hexblitz:ALT-047','pair:016:steinhaut','pair:016:natur_heilung','pair:006:016','pair:009:016','pair:015:G-034','pair:015:ERK-01:ALT-066','pair:015:ERK-01:ALT-036','form:015:flaeche','form:016:flaeche'])for(let r=1;r<=4;r++)A.equal(g.spellcraftPersonalCost({family:'structureFusion',effectId:id,rank:r}),fusion.quote(id,50,r,{master:false}),id+r);
 roll(g,1);A.equal(g.spellcraftPersonalCast('rep','metal'),false,'016 needs rank III for metal');A.equal(g.spellcraftPersonalCast('pair:016:steinhaut','metal'),false);A.equal(g.spellcraftPersonalCast('pair:016:funke','metal'),true);A.equal(object('metal').hp,3+2+2,'2W6 minimum + 2');
 const def=Object.keys(g.IT).find(k=>g.IT[k].k==='ruestung'&&g.IT[k].ac),it={uid:'arm1',def,placed:true,bonus:{dmg:0,ac:0},x:0,y:0,dur:50};s.inv.items.push(it);A.equal(g.spellcraftPersonalCast('pair:016:steinhaut','item:arm1'),false);A.equal(g.spellcraftPersonalCast('pair:016:funke','item:arm1'),true);A.equal(it.dur,54);
 g.spellcraftPersonalCast('seal',JSON.stringify({objectId:'crate'}));s.spellcraft.personal['pair:009:016'].rank=2;A.equal(g.spellcraftPersonalCast('pair:009:016','mirror'),false,'no seal');A.equal(g.spellcraftPersonalCast('pair:009:016','crate'),true);A.equal(Object.values(g.spellcraftSeals())[0].rank,2);A.equal(object('crate').hp,Math.min(g.spellcraftStructureMax(object('crate')),15));
});
test('Resonanzbruch, Bruchpunkt and the two structure fields share the engine budget',()=>{
 let {g,c,object}=lastStructure(1);const E=g.window.ValcrestEnvironment;roll(g,1);c.g.h=[3,2];c.g.combat2.objects.push(E.instantiate('pillar',3,1,'pillar'));
 A.equal(g.spellcraftPersonalCast('dis','pillar'),false);A.equal(g.spellcraftPersonalCast('pair:015:ERK-01:ALT-036','pillar'),false,'told only');A.equal(g.spellcraftPersonalCast('pair:015:G-034','pillar'),true,'sound reaches stone at rank I');A.equal(object('pillar')?.hp??c.g.combat2.objects.at(-1).hp,18);
 ({g,c}=lastStructure(2));roll(g,1);c.g.h=[3,2];const p=E.instantiate('pillar',3,1,'pillar'),q=E.instantiate('statue',4,2,'statue');c.g.combat2.objects.push(p,q);
 A.equal(g.spellcraftPersonalCast('pair:015:ERK-01:ALT-066','pillar'),true);A.equal(p.scFracture,true);g.spellcraftPersonalCast('dis','pillar');A.equal(p.hp,30-18,'12 x 1.5');A.equal(p.scFracture,undefined);
 A.equal(g.spellcraftPersonalCast('form:015:flaeche','pillar'),true);A.equal(p.hp,0,'12 of the budget');A.equal(q.hp??25,25,'nothing left');
 q.hp=20;q.state='damaged';A.equal(g.spellcraftPersonalCast('form:016:flaeche','statue'),true);A.equal(q.hp,23,'3W6 minimum');
});

test('decision 92: discovered fusions rise by use like cores (30, 75, 150); a shape fusion never passes its core',()=>{
 const {g,c,s,hero}=auraSetup(1),id=AURA.presence,e=s.spellcraft.personal[id];A.equal(g.spellcraftPersonalRank(e),1);hero.coreXp={};
 A.equal(g.spellcraftPersonalCast(id),true);A.equal(hero.coreXp[id],1);for(const [xp,r] of [[29,1],[30,2],[75,3],[150,4],[9999,4]]){hero.coreXp[id]=xp;A.equal(g.spellcraftPersonalRank(e),r,String(xp));}
 g.spellcraftPersonalCast(id);A.equal(c.scAura.rank,4);
 const f={family:'transformationFusion',effectId:'pair:G-023:trugbild',rank:1};hero.coreXp={[f.effectId]:150,'G-023':75};A.equal(g.spellcraftPersonalRank(f),2,'core III allows II');A.ok(g.spellcraftFormOptions({...f,rank:2}).length>0);
});

// One actor model: summoned creatures and constructs are engine actors (c.allies).
test('Kampfverbündete: allies occupy their field for everyone, take conditions like enemies, and old combat saves migrate',()=>{
 const x=summonSetup(2,[{name:'Wache',level:1,tier:'normal'}]);x.g.spellcraftPersonalCast('B','wolf');const u=x.g.spellcraftSummonUnit(x.c);
 A.equal(x.g.gFree(u.x,u.y),false,'nobody can step onto the wolf');A.equal(x.g.allyAll(x.c).length,1);
 const h=constructSetup('006','construct',[{name:'Wache',level:1,tier:'normal'}]);h.g.spellcraftPersonalCast('K');const hand=h.g.spellcraftConstructUnit(h.c);
 A.equal(h.g.allyCond(h.c,hand,'burning',2),true,'the hand burns too');hand.hp=hand.max=50;const hp=hand.hp;h.g.alliesAct(h.c);A.ok(hand.hp<hp,'burning ticks on the hand');
 // A combat saved before the actor model (units inside the spell state).
 const o=summonSetup(2,[{name:'Wache',level:1,tier:'normal'}]),[e]=o.c.en;o.c.scSummon={profile:'wolf',key:'wolf',label:'Wolf',rank:2,pct:70,cmd:'attack',remaining:3,original:o.g.spellcraftSummonOriginal('wolf'),units:[{x:e.x,y:e.y-1,hp:9,max:14,ac:8,atk:2,movement:3,cond:{poisoned:2}}]};e.scWeb=true;
 const m=o.g.allyAll(o.c);A.equal(m.length,1);A.equal(m[0].hp,9);A.equal(m[0].cond.poisoned,2);A.equal(o.c.scSummon.units,undefined);A.equal(o.c.scSummon.allyId,m[0].id);A.equal(e.heldBy,m[0].id);A.equal(e.scWeb,undefined);
});
