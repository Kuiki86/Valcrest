'use strict';
// Decision 26a. Only server-owned, normalized profiles may select scenarios.
const {isDeepStrictEqual:same}=require('node:util');
const catalog=require('./catalog');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const {simulate}=require('./runtime');
const {revision,engineRevision,freeze,hash}=catalog;
const env=structuredClone(require('./host.json').environment);
const policy='26a.3';
function requirements(effectId){
 const p=catalog.operation(effectId);
 const entry=catalog.spellSnapshot().entries.find(e=>e.id===effectId);
 // Native cores (decision 58) have no spellcraft scenario matrix; they run the original cast.
 ok(p&&!p.specialist?.previewOnly&&p.family!=='native-standard'&&entry?.draft,'UNKNOWN_SCENARIO_REQUIREMENTS');
 const damage=!!p.elements,shield=p.family==='elementShield',group=!!p.form||p.family==='vitality'||entry.draft.profile.target==='subjects',gear=p.effect==='corrosion',structure=require('./extended').material(p);
 ok(require('./extended').describe(p)||structure||damage||shield||group||gear||p.family==='insight'||p.family==='boost','UNREVIEWED_FAMILY');
 ok(!damage||typeof p.element==='string'&&[null,'burning','feared','blinded','stunned','slowed','poisoned','bleeding'].includes(p.condition),'UNREVIEWED_STATUS');
 const checks=[];
 function add(scenario,required,yes,no){
  checks.push({scenario,required,reason:required?yes:no});
 }
 add('single-target',!group,'Ein einzelnes Ziel einschließlich Selbstziel.','Gruppenwirkung mit eigenem Test.');
 add('group',group,'Mehrere Ziele im selben Einsatz.','Kein Mehrzielprofil.');
 // Damage spells can encounter status immunities. Raw elemental damage alone is insufficient.
 add('boss',p.family==='command'||damage&&!!p.condition,'Feindlicher Zustand oder Kontrolle kann auf Immunität treffen.',
  'Keine registrierte Bossregel, gegnerische Kontrolle oder prozentuale LP-Wirkung.');
 for(const scenario of ['low-rank','high-rank'])add(scenario,!damage,
  'Rangabhängige Kosten oder Wirkung.','Klassisches Grundprofil mit festen Würfeln und Kosten.');
 add('resistance',damage||gear||p.family==='command'||structure&&!require('./extended').repair(p),'Schadensresistenz oder Materialschutz.','Keine gegnerische Schadens- oder Materialprobe.');
 const sources=Object.keys(env).filter(k=>env[k].includes(p.element));
 const weather=damage&&(sources.length>0||p.condition==='burning');
 add('environment',weather,'Wetter, Jahreszeit oder Brennen beeinflusst die Wirkung ('+[...sources,p.condition==='burning'?'Brennen':null].filter(Boolean).join(', ')+').',
  'Kein Wetter- oder Geländeeinfluss auf diese Operation.');
 add('equipment',gear,'Haltbarkeit und Ausrüstung werden verändert.','Kein Gegenstand wird verändert.');
 add('repeat-cast',true,'Kosten, Überlagerung und Wiederholung prüfen.');
 add('save-reload',true,'Zustand und Quittung nach erneutem Laden prüfen.');
 add('mode-transition',entry.draft.profile.contexts.includes('world'),
  'Die Wirkung kann den Modus wechseln.','Nur innerhalb des Kampfes registriert.');
 return freeze({policy,effectId,catalogRevision:revision,profileDigest:hash(entry.draft.profile),checks,
  requiredScenarios:checks.filter(x=>x.required).map(x=>x.scenario)});
}
function createPlanner({scenarios,planSimulation,assessSimulation},probe){
 function build(binding,seeds){
  const {effectId,discoveryId,discoveryRevision,catalogRevision}=binding;
  const rules=requirements(effectId);
  ok(id(binding.actorId)&&id(binding.profileId)&&id(binding.policyVersion)&&id(discoveryId)&&int(discoveryRevision)&&catalogRevision===revision&&
   rules.profileDigest===hash(binding.profile),'STALE_PROFILE');
  ok(same([...scenarios].sort(),rules.checks.map(x=>x.scenario).sort()),'SCENARIO_CONTRACT_CHANGED');
  const plan=planSimulation({discoveryId,discoveryRevision,catalogRevision,seeds,requiredScenarios:rules.requiredScenarios});
  return freeze({rules,plan,planId:hash([rules,plan,probe?.hostRevision??null,binding.policyVersion,binding.actorId,binding.profileId])});
 }
 function assess(binding,seeds,receipts){
  const {rules,plan,planId}=build(binding,seeds);
  for(const x of receipts){
   const run=plan.runs.find(y=>y.runId===x.runId);
   if(x.status==='pass'&&['boss','environment'].includes(x.scenario))
    ok(catalog.operation(binding.effectId).family!=='command'&&probe&&require('./combat_probe').validProbe(x,probe.hostRevision),'INVALID_HOST_MEASUREMENT');
   ok(run&&x.planId===planId&&x.engineRevision===engineRevision&&run.seed===x.seed&&run.scenario===x.scenario&&
    (x.status!=='pass'||(x.effectId===rules.effectId&&x.profileDigest===rules.profileDigest&&
     int(x.rank,1,4)&&int(x.metrics?.actions,1)&&int(x.metrics?.resourceCost,1)&&
     (run.scenario!=='high-rank'||x.rank===4)&&(run.scenario!=='low-rank'||x.rank===1))),'INVALID_SCENARIO_EVIDENCE');
  }
  return freeze({...assessSimulation(plan,receipts),planId,policy,effectId:rules.effectId,checks:rules.checks});
 }
 function execute(binding,seeds,fixtures){
  const {plan,planId}=build(binding,seeds);
  for(const {scenario} of plan.runs){
   const b=fixtures[scenario]?.binding;
   if(b)ok(b.effectId===binding.effectId&&b.actorId===binding.actorId&&b.profileId===binding.profileId&&
    b.policyVersion===binding.policyVersion,'DIFFERENT_SIMULATION_SUBJECT');
  }
  const receipts=simulate(plan,fixtures,probe).map(x=>({...x,planId}));
  return freeze({receipts,report:assess(binding,seeds,receipts)});
 }
 return Object.freeze({build,assess,execute});
}
module.exports={requirements,createPlanner};
