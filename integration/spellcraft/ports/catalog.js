'use strict';
const fusion=require('../valcrest_spellcraft_work/fusion_engine');
const sc=require('../valcrest_spellcraft_work/spellcraft');
const visuals=require('../valcrest_spellcraft_work/spell_visual_bridge');
const {data}=require('../valcrest_spellcraft_work/fusion_catalog');
const shields=require('../valcrest_spellcraft_work/shield_engine').profiles;
const audit=require('../valcrest_spellcraft_work/EXECUTION_AUDIT_1.7.15.json');
const combat=require('../valcrest_spellcraft_work/combat_balance.json');
const host=structuredClone(require('./host.json'));
const {createHash}=require('node:crypto');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const engineRevision='e292932b36efea2da198b1bbbc29dde8017654e3';
const version='1.7.28';
const freeze=o=>{
 if(o&&typeof o==='object'&&!Object.isFrozen(o)){
  for(const value of Object.values(o))freeze(value);
  Object.freeze(o);
 }
 return o;
};
const schools=host.schools;
const disciplines=['Arcana','Mechanica','Electrica','Optica','Alchemica','Thermica','Materia','Vitalis'];
// Source labels are authoritative. Suggestions never supply a verified school or permission.
const concepts={'019':'licht','G-034':'kraft'};
const proposals={'003':['nekro','voodoo'],'leichenexplosion':['nekro','voodoo'],tiersprache:['druide'],
 'ERK-01':['erk'],'ERK-02':['erk'],'ERK-03':['erk'],'G-023':['druide','verw'],'G-026':['beschw']};
const coreSchools=new Map([...data.cores,...fusion.list().filter(p=>p.elements)].map(p=>{
 const label=host.cores[p.id]?.school??p.school;
 const exact=schools.find(s=>s.name&&s.name===label)?.id??concepts[p.id]??null;
 return [p.id,{exact,choices:exact?[exact]:proposals[p.id]??[]}];
}));
function schoolBinding(p){
 const parent=data.variants.find(v=>v.id===p.id)?.parent;
 const ids=p.cores??(parent?parent.split(' + '):[p.core??p.id]);
 const sources=ids.map(id=>coreSchools.get(id));
 if(sources.some(s=>!s))throw Error('UNKNOWN_SCHOOL_SOURCE:'+p.id);
 const choices=[...new Set(sources.flatMap(s=>s.choices))];
 if(choices.some(id=>!schools.some(s=>s.kind==='magic'&&s.id===id)))throw Error('UNKNOWN_SCHOOL:'+p.id);
 const schoolId=sources.every(s=>s.exact&&s.exact===sources[0].exact)?sources[0].exact:null;
 return {schoolId,schoolProposal:schoolId||!choices.length?null:{primarySchoolId:choices[0],secondarySchoolIds:choices.slice(1)}};
}
const modules=new Set(audit.entries.flatMap(x=>x.modules));
const supported=new Map();
const raw=[...data.cores,...data.variants,...fusion.list(),...fusion.forms()];
const entries=raw.map(p=>{
 const old=audit.entries.find(x=>x.id===p.id);
 const kind=p.form?'form':p.elements?'element':p.cores?'fusion':old?.group==='variants'?'variant':'core';
 const roles=p.cores??(p.form?[p.core]:[]);
 const route=p.elements?'classic_fusion':p.family?'fusion_rules':old?.route??null;
 const evidence=old?.status==='local_positive_test'||p.group==='wave6'||!!p.elements;
 const maxRank=p.cores||p.elements?4:p.form?5:host.cores[p.id]?20:old?.group==='variants'?null:5;
 const base=p.form?sc.inspect(p.core):p;
 const row={id:p.id,name:p.name??old?.name,kind,route,coreRoles:roles,elementRoles:p.elements??[],
  native:host.cores[p.id]?.native??null,
  ...schoolBinding(p),status:evidence?'prototype':'unknown',live:false,
  costs:p.cores?{formula:'quote',manaRoles:p.cores.map(k=>sc.inspect(k).mana)}:{baseMana:base.mana??null},
  maxRank,visual:visuals.profile(p.id),modules:old?.modules??[],draft:null};
 const nativeProfile=require('./native-standard').describe(row);
 if(nativeProfile){
  row.nativeProfile=nativeProfile;
  // Decision 58: the 35 original native cores get a typed profile from their
  // existing game data. Executor is the existing native cast (spellStats,
  // payCost, cast) via native-standard.js, exactly as for the classic element
  // fusions. Personal grants stay previewOnly (no rank mapping).
  const op={capabilityId:'native_standard',operationId:nativeProfile.operationId,targetId:nativeProfile.target,parameterProfileId:p.id};
  if(row.native.element)op.elementId=row.native.element;
  const operations=[op];
  if(row.native.condition)operations.push({capabilityId:'status_source_engine',operationId:'apply',statusId:row.native.condition,parameterProfileId:p.id,targetId:nativeProfile.target});
  row.draft={coreRoles:[],profile:{trigger:nativeProfile.trigger,target:nativeProfile.target,operations,contexts:[...nativeProfile.contexts]}};
  supported.set(p.id,{...p,family:'native-standard',native:structuredClone(row.native)});
  modules.add('native_standard');
  return row;
 }
 const spec=require('./specialist').describe(p.id);
 if(spec){
  if(!old?.observedCalls||route!==({cast:'central_cast',begin:'world_ritual_begin',prepare:'prepared_reaction'})[spec.trigger])
   throw Error('SPECIALIST_ROUTE_DRIFT:'+p.id);
  modules.add(spec.engine);
  const op={capabilityId:spec.engine,operationId:spec.operation,targetId:spec.target,parameterProfileId:p.id};
  const family=spec.engine==='transformation_engine'?'transform':
   spec.engine==='summon_engine'&&spec.target==='placement'?'summon':null;
  row.specialist={...spec,previewOnly:!family};
  row.draft={coreRoles:roles,profile:{trigger:spec.trigger,target:spec.target,operations:[op],contexts:[spec.mode]}};
  supported.set(p.id,{...p,family,specialist:row.specialist});
  return row;
 }
 // Only expose routes that have a concrete input schema and a local executor below.
 const shield=shields[p.id];
 const insight=p.family==='insight',boost=p.family==='boost'&&['STR','GES','KON','INT','grip'].includes(p.effect);
 const extended=require('./extended').describe(p);
 const capabilityId=extended?extended[0]:insight?'fusion_rules':boost?'strengthening_engine':shield?'shield_engine':p.elements?'classic_fusion':p.family==='vitality'?'vitality_engine':
  p.effect==='corrosion'?'equipment_engine':null;
 if(capabilityId){
  const target=extended?extended[1]:insight?(p.cores[0]==='ERK-02'?'subjects':'subject'):boost?'consentingActor':shield?'self':p.elements?'actor':p.effect==='corrosion'?'equipment':'allies';
  const operation={capabilityId,operationId:shield?'elementShield':extended?.[2]??p.effect??'damage',parameterProfileId:p.id,targetId:target};
  if(shield)operation.elementId=shield;
  if(p.elements||p.route==='weapon')operation.elementId=p.element;
  const operations=[operation];
  if(p.condition)operations.push({capabilityId:'status_source_engine',operationId:'apply',statusId:p.condition,parameterProfileId:p.id,targetId:target});
  row.draft={coreRoles:roles,profile:{trigger:'cast',target,operations,contexts:['combat']}};
  supported.set(p.id,shield?{...p,family:"elementShield"}:p);
 }
 return row;
});
if(new Set(entries.map(x=>x.id)).size!==entries.length)throw Error('DUPLICATE_CATALOG_ID');
for(const [id,x] of Object.entries(host.cores)){
 const p=sc.inspect(id);
 if(!p||p.mana!==x.mana||p.element!==x.element)throw Error('HOST_DRIFT:'+id);
}
for(const id of ['strengthening_engine','shield_engine','classic_fusion','status_source_engine','equipment_engine','damage_engine','fusion_rules','world_transfer'])modules.add(id);
const capabilities=[...modules].sort().map(id=>{
 const owners=entries.filter(e=>e.draft?.profile.operations.some(o=>o.capabilityId===id));
 const modes=[...new Set(owners.flatMap(e=>e.draft.profile.contexts))];
 const ops=entries.flatMap(x=>x.draft?.profile.operations??[]).filter(o=>o.capabilityId===id);
 return {id,status:'prototype',modes,operations:[...new Set(ops.map(o=>o.operationId))],
  parameterProfileIds:ops.map(o=>o.parameterProfileId),limits:ops.length?{minRank:1,maxRank:Math.max(...owners.map(e=>e.specialist?.maxRank??4)),castsPerRequest:1}:null};
});
const specials=Object.entries(combat.specials).map(([weapon,p])=>({weapon,...p,status:'prototype'}));
const {readFileSync,readdirSync}=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'../valcrest_spellcraft_work');
const engineDigest=hash(readdirSync(root).filter(name=>/\.(js|json)$/.test(name)&&!name.startsWith('test')).sort()
 .map(file=>[file,hash(readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n'))]));
const adapterDigest=hash(['catalog.js','native-standard.js','research-index.js','research-decisions.js','research-source.js','specialist.js','structure-lifecycle.js','attribute-lifecycle.js','control-lifecycle.js','final-lifecycle.js','extended.js','host.js','runtime.js','scenarios.js','revocation.js','progression.js','native.js','native-persistent.js','../../../data/spellcraft-native-effects.js','../../../data/spellcraft-native-primitives.js','../../../data/combat-elements.js','../../../data/combat-reaction-bridge.js','native-commit.js','local-save.mjs','combat_probe.js','game.js','workshop.js','existing-save.js','local-workshop.js','local-progression.js','local-discovery.js','local-rituals.js','native-research-access.js','native-workshop-impact.js','native-workshop-host.js','research-progress.js','research-rules.js','research-reservations.js','stale-research-reservations.js','research-resource-design.json','approved-practical-recipes.json','practical-research-policy.js','research-hints.js','arcane-reference-content.cjs','arcane-lesson-projection.js','arcane-structured-research.js','practical-optics.js','practical-optics-chamber.js','practical-rune-bench.js','practical-hextech.js','practical-reconstruction.js','master-rune-review.js','practical-master-connection.js','practical-arcana-applications.js','practical-arcana-masters.js','practical-thermal.js','practical-transmutation.js','practical-nullzone-review.js','research-evidence.js','profile-qualification.js','native-sealer.js','discovery-question-catalog.js','local-discovery-host.js'].map(file=>readFileSync(path.join(__dirname,file),'utf8').replace(/\r\n/g,'\n')));
const researchDigest=hash(require('../Valcrest_Research_1.5/catalog.json'));
const revision=hash([version,engineRevision,engineDigest,adapterDigest,researchDigest,host,entries,capabilities,specials,combat.cooldown]);
// Decision 59 (author, 16.12.2026): structural coverage is complete once every
// entry is typed with an executor and the 35 native cores have their rank
// mapping; both are asserted here and proven by the real-host native tests.
const complete=entries.every(e=>e.draft&&supported.has(e.id))&&entries.filter(e=>e.nativeProfile).every(e=>e.nativeProfile.personalRankMapping==='native-mastery-min-1');
if(!complete)throw Error('CATALOG_COVERAGE');
const meta={version,engineDigest,adapterDigest,sourceRevision:revision,revision,engineRevision,hostRevision:host.revision,complete};
const snapshot=freeze({...meta,schools,disciplines,capabilities});
const spells=freeze({...meta,entries:entries.map(x=>({...x,revision}))});
const combatView=freeze({...meta,specials,cooldown:structuredClone(combat.cooldown)});
function resolveEffect(primarySchoolId,id){
 const school=schools.find(s=>s.id===primarySchoolId),p=spells.entries.find(e=>e.id===id);
 if(!school||!p)throw Error('UNKNOWN_EFFECT_OR_SCHOOL');
 return freeze({schoolId:school.id,assetId:school.assetId,profile:p.visual});
}
module.exports={hash,freeze,revision,engineRevision,snapshot:()=>snapshot,spellSnapshot:()=>spells,
 combatSnapshot:()=>combatView,resolveEffect,operation:id=>structuredClone(supported.get(id))};
