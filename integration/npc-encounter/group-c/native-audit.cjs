'use strict';
// Detached read-only design audit. Never enter combat with the draft profiles.
const assert=require('node:assert/strict'),path=require('node:path');
const h=require(path.resolve(process.argv[2],'tests/helpers/host.cjs'));
const g=h.load(['C','H','newGame','startCombat','CORES','ECHO','IT','makeItem','npcGearInit','npcGearValid','mkEnemy','rkVon','DIST','FACTIONS','FORB','WSIG','WMW','npcGearHands','spellcraftCombatEngines']);
h.combat(g);
const {families,runtimeReady,tier}=require('./variants.json');
assert.equal(runtimeReady,false);assert.equal(tier,'normal');
const unique=new Set(),cores=new Set(),items=new Set(),pending=new Set();
const inv=JSON.stringify(g.S().inv),en=JSON.stringify(g.C().en);
let branches=0;
function weights(rows){
 assert.equal(rows.reduce((n,r)=>n+r.weight,0),100);
 for(const r of rows)assert.ok(Number.isInteger(r.weight)&&r.weight>0);
}
for(const f of families){
 weights(f.variants);
 for(const v of f.variants){assert.ok(v.id.startsWith(f.id+'-')&&!unique.has(v.id));unique.add(v.id)}
 for(const k of f.checkCoreIds){assert.ok(g.CORES[k],k);cores.add(k)}
 for(const k of f.checkItemIds){assert.ok(g.IT[k],k);items.add(k)}
 if(!f.weaponPlan)continue;
 weights(f.weaponPlan);
 for(const w of f.weaponPlan){
  assert.equal([w.id,w.pending,w.unarmed].filter(Boolean).length,1);
  if(w.pending){pending.add(w.pending);continue}
  if(w.unarmed)continue;
  const e=g.mkEnemy({name:f.name,level:1,tier:'normal'}),i=g.makeItem(w.id,0);
  assert.equal(g.IT[i.def].k,'waffe');
  assert.ok(g.npcGearInit(e,[i],{main:i.uid,off:null,armor:null}));
  assert.ok(g.npcGearValid(JSON.parse(JSON.stringify(e.npcGear))));branches++;
 }
}
const s=families.find(f=>f.id==='NPC-025');
assert.equal(s.stage,'accepted');
assert.deepEqual(s.variants.map(v=>v.weight),[30,30,25,15]);
const [ghost,storm,totem,war]=s.variants.map(v=>v.passive);
assert.equal(ghost.sharePct,50);assert.equal(ghost.rounding,'floor');
assert.deepEqual([storm.range,storm.damagePct,storm.stunPct,storm.stunRounds],[3,50,20,1]);
assert.deepEqual([totem.period,totem.range,totem.dice,totem.beforeExpiry],[3,3,[2,6],true]);
assert.deepEqual([war.extraItems[0].count,war.perCast,war.cap],[2,1,10]);
const druid=families.find(f=>f.id==='NPC-026'),blood=families.find(f=>f.id==='NPC-027');
assert.equal(druid.stage,'accepted');
assert.deepEqual(druid.variants.map(v=>v.weight),[35,30,20,15]);
weights(druid.armorPlan);
assert.deepEqual(blood.variants.map(v=>v.weight),[35,30,20,15]);
const fusion=blood.fusionDesign;
assert.deepEqual([fusion.name,fusion.baseMana,fusion.damage.dice,fusion.damage.flat,fusion.movementDelta,fusion.specialTechniqueBlockPct],['Kochendes Blut',9,[2,8],4,-1,10]);
assert.equal(fusion.runtimeReady,false);
assert.deepEqual(fusion.cores.map(k=>g.CORES[k].el),['blut','feuer']);
const sacrifice=blood.variants.find(v=>v.name==='Blutopferer').passive;
assert.notEqual(sacrifice.requiredManaCost,fusion.baseMana);
assert.equal(g.ECHO[blood.echo.id][0],'Blutdurst');
for(const [id,dice,kind] of [['blutpakt',[2,8],'dmg'],['lebensband',[2,6],'heal'],['blutdornen',[3,6],'dmg']]){
 const core=g.CORES[id];
 assert.deepEqual([core.el,core.m,core.dc,core.k],['blut',2,dice,kind]);
}
assert.equal(g.CORES.blutdornen.cond,'bleeding');
assert.equal(g.IT.robe_blut_n.k,'ruestung');
for(const w of blood.weaponPlan){
 const actor=g.mkEnemy({name:blood.name,tier,level:1}),weapon=g.makeItem(w.id,0),robe=g.makeItem('robe_blut_n',0);
 assert.ok(g.npcGearInit(actor,[weapon,robe],{main:weapon.uid,armor:robe.uid,off:null}));
 assert.ok(g.npcGearValid(JSON.parse(JSON.stringify(actor.npcGear))));
}
const bann=families.find(f=>f.id==='NPC-028'),inq=bann.specialVariants[0];
assert.deepEqual(inq.passive.schools,g.FORB);
assert.ok(g.FACTIONS.includes(inq.encounterRule.faction));
assert.equal(inq.encounterRule.district,inq.preferredDistrict);
assert.equal(g.DIST[inq.preferredDistrict].n,'Kirchenbezirk');
assert.equal(g.ECHO[bann.echo.id][0],'Arkanwall');
assert.equal(g.ECHO[bann.echo.id][2].shieldStart,8);
assert.equal(g.ECHO[bann.echo.id][2].elRes.arkan,30);
const engine=g.spellcraftCombatEngines();
const {reaction,control,quotes}=engine;
assert.equal(control.core,'004');
assert.equal(control.bann,'pair:004:ERK-01');
assert.equal(reaction.fusions['pair:004:ERK-02'],'counter');
assert.equal(reaction.fusions['pair:011:umlenkfeld'],'redirect');
assert.deepEqual(control.ranks[0],{mana:8,rounds:3,radius:1,stationary:false});
for(const [id,mana] of Object.entries({...bann.baseMana,...inq.baseMana})){
  const actual=id===control.core?control.ranks[0].mana:id.startsWith('pair:')?quotes[id][0]:g.CORES[id].m;
  assert.equal(actual,mana,id);
}
for(const [k,type,dice] of [['segensklinge','coat',[1,6]],['heiligeslicht','heal',[2,8]],['heiligfeuer','dmg',[3,8]]]){
  const core=g.CORES[k];
  assert.deepEqual([core.sc,core.el,core.k,core.dc],['Lichtmagie','licht',type,dice]);
}
assert.equal(g.CORES.heiligfeuer.cond,'burning');
assert.equal(g.CORES.heiligfeuer.fus,1);
assert.deepEqual(g.IT.langschwert.dice,[1,8]);
assert.equal(g.IT.langschwert.st,'STR');
assert.equal(g.npcGearHands('langschwert'),1);
assert.equal(g.WSIG.langschwert[0],inq.techniques[0].name);
assert.equal(g.WMW.ritter.klinge.id,inq.techniques[1].id);
assert.equal(g.WMW.ritter.klinge.cd,inq.techniques[1].cooldown);
for(const w of [...bann.weaponPlan,...inq.weaponPlan]){
 const actor=g.mkEnemy({name:bann.name,tier,level:1}),weapon=g.makeItem(w.id,0),robe=g.makeItem('robe_bann_n',0);
 assert.ok(g.npcGearInit(actor,[weapon,robe],{main:weapon.uid,off:null,armor:robe.uid}));
 assert.ok(g.npcGearValid(JSON.parse(JSON.stringify(actor.npcGear))));
}
unique.add(inq.id);
assert.equal(JSON.stringify(g.S().inv),inv);assert.equal(JSON.stringify(g.C().en),en);
console.log(JSON.stringify({families:families.length,variants:unique.size,cores:cores.size,items:items.size,weaponInstances:branches,pendingWeapons:[...pending],runtimeReady},null,2));
