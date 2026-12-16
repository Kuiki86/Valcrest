'use strict';
const A=require('node:assert/strict'),{resolve}=require('node:path');
const root=resolve(process.argv[2]),discovery=resolve(process.argv[3]);
const h=require(resolve(root,'tests/helpers/host.cjs'));
const {createCombatProbe}=require('./combat_probe'),c=require('./catalog');
const {fixture}=require('./fixtures.cjs'),scenarios=require('./scenarios');
const validation=require(resolve(discovery,'validation.mjs'));
const probe=createCombatProbe((seed,tier)=>{
 const game=h.load(['newGame','startCombat','C','H','hitEnemy','wxPct','WX','SEAS'],{seed});
 h.combat(game,[{name:'Probe',tier,level:3}]);
 return game;
},process.argv[4]);
const planner=scenarios.createPlanner(validation,probe);

let pending=0,profiles=0,boss=0,weather=0;
// Native cores (decision 58) execute through the original cast, not this matrix.
for(const p of c.spellSnapshot().entries.filter(x=>x.draft&&!x.specialist?.previewOnly&&!x.nativeProfile)){
 const {binding}=fixture(p.id),cases={};
 for(const scenario of scenarios.requirements(p.id).requiredScenarios){
  const f=fixture(p.id,scenario==='high-rank'?4:1);
  if(scenario==='high-rank')f.binding.mastery=4;
  if(scenario==='resistance'){
   const op=c.operation(p.id);
   if(op.effect==='corrosion')f.state.equipment.mail.material='resistant';
   else if(op.family==='command')f.action.commandCheck.resisted=true;
   else if(op.form)f.action.allocations[0].resolved=1;
   else if(f.binding.profile.target==='structure')f.action.resolved=4;
   else f.state.actors.foe.resistances[op.element]=50;
  }
  cases[scenario]=f;
 }
 const before=structuredClone(cases),seeds=[7,9],{receipts,report}=planner.execute(binding,seeds,cases);
 A.deepEqual(cases,before);
 if(c.operation(p.id).family==='command'){
  A.equal(report.status,'incomplete');
  A.deepEqual(receipts.filter(x=>x.status!=='pass').map(x=>[x.scenario,x.status]),seeds.map(()=>['boss','unsupported']));
  pending++;continue;
 }
 A.equal(report.status,'passed',p.id+JSON.stringify(receipts.filter(x=>x.status!=='pass')));
 for(const r of receipts.filter(x=>x.probe)){
  if(r.scenario==='boss')boss++;else weather++;
  const bad=structuredClone(receipts);const forged=bad.find(x=>x.runId===r.runId);
  delete forged.probe;forged.status='pass';
  A.throws(()=>planner.assess(binding,seeds,bad),/INVALID_HOST_MEASUREMENT/);
 }
 profiles++;
}
A.deepEqual([profiles,pending,boss,weather],[101,6,18,16]);
console.log('PASS',profiles,'complete profiles',pending,'pending command profiles',boss,'boss checks',weather,'weather checks',probe.hostRevision);

const {castKnown,createSealer,installer}=require('./game');
const fusion=require('../valcrest_spellcraft_work/fusion_engine');
const names=['newGame','startCombat','C','H','cast','teachSpell','spellStats','payCost','heroAct','CORES','persistInit','persistValid','tx'];
function open(){return h.load(names,{seed:7});}
for(const row of fusion.list().filter(x=>x.elements)){
 const g=open(),combat=h.combat(g,[{name:'Probe',tier:'boss',level:3}]),t=combat.en[0];
 const a=g.H(),s=g.S(),persist=g.persistInit();
 a.cores.push(row.id);g.teachSpell(row.id);
 const sp=s.spells.at(-1),order={verified:true,turnAllowed:true,runId:persist.run_id,
  revision:persist.revision,round:combat.round,targetId:t.id,spellId:sp.id};
 combat.target=t.id;t.hp=t.max=200;t.ac=0;
 const stats=g.spellStats(sp);
 a.mana=0;
 A.equal(castKnown(g,order),false);A.equal(combat.round,order.round);
 a.mana=100;
 A.throws(()=>castKnown(g,{...order,revision:order.revision+1}),/TURN_REQUIRED/);
 const pay=g.payCost,cast=g.cast;let charges=0,casts=0;
 g.payCost=(st,sp)=>{const before=a.mana;charges++;const paid=pay(st,sp);A.equal(before-a.mana,stats.mana);return paid;};
 g.cast=(...args)=>{casts++;return cast(...args);};
 A.equal(castKnown(g,order),true);A.equal(charges,1);A.equal(casts,1);
 A.throws(()=>castKnown(g,order),/TURN_REQUIRED/);
}
console.log('PASS 10 native spellbook, mana and action paths');
const fresh=open();
fresh.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
fresh.persistInit();
const base=JSON.parse(JSON.stringify(fresh.S()));

const seal=createSealer(()=>{
 const g=open();
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 const s=g.S();for(const k of Object.keys(s))delete s[k];
 Object.assign(s,structuredClone(base));return g;
});
const draft=fusion.migrate(base);
const stamp={ownerId:'hero',discoveryId:'trial',profileId:'experiment1',discoveryRevision:3,catalogRevision:c.revision};
const install=installer({...stamp,verified:true,rank:3,lineageId:'line1'});
const grant={...stamp,schemaVersion:1,kind:'experimental',allowedModes:['combat']};
install(draft,grant);A.throws(()=>install(draft,grant),/UNVERIFIED_ENTITLEMENT/);
const args={expectedRevision:base.persist.revision,revision:base.persist.revision+1,runId:base.persist.run_id,event:{kind:'discovery',requestId:'trial',discoveryId:'trial'}};
const sealed=seal(draft,args);
A.equal(sealed.persist.revision,args.revision);
A.equal(sealed.spellcraft.experimental.trial.rank,3);
A.deepEqual(sealed.hero,base.hero);A.ok(!base.spellcraft);
A.throws(()=>seal({...draft,hero:{}},args),/UNRELATED_NATIVE_CHANGE/);
A.throws(()=>seal(draft,{...args,runId:'other'}),/STALE_NATIVE_SAVE/);
console.log('PASS real native tx ledger on isolated game copy');
