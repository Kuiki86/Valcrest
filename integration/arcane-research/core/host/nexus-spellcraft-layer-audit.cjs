'use strict';
// A source-bound inventory of native bridge coverage, not a runtime grant check.
// Static inspection of the original generated bundle and teacher registry;
// no execution of generated code, no mutation or reimplementation of engines.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../../..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const registry=require('../../../spellcraft/valcrest_spellcraft_work/registry.json');
const install=require('../../../spellcraft/valcrest_spellcraft_work/fusion_profiles.js').install;
const sections=['strengthening','vitality','transformation','insight','imperative','illusion','stasis','control','reaction','infection','constructs','summon','impulse','ward','signal','structure','acoustic'];
function frozenObject(src,name){
 // The generated family 14/15 objects spread a JSON data block and expose
 // real helper functions afterward; inspect only that exported data block.
 const start=src.indexOf(name+':Object.freeze(');if(start<0)throw Error('NEXUS_NATIVE_BUNDLE_SECTION:'+name);
 const at=start+(name+':Object.freeze(').length,raw=src.slice(at),jsonAt=raw.startsWith('{...{')?4:0;
 let depth=0,quoted=false,escaped=false,end=-1;
 for(let i=jsonAt;i<raw.length;i++){const ch=raw[i];if(quoted){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quoted=false;continue;}if(ch==='"')quoted=true;else if(ch==='{')depth++;else if(ch==='}'&&--depth===0){end=i+1;break;}}
 if(end<0)throw Error('NEXUS_NATIVE_BUNDLE_SECTION:'+name);
 return JSON.parse(raw.slice(jsonAt,end));
}
let gameCache=null;
function nativeGame(){
 if(gameCache)return gameCache;
 const h=require('../../../../tests/helpers/host.cjs'),g=h.load(['spellcraftPersonalFamilyOk','spellcraftPersonalCost','spellcraftCombatEngines','spellcraftStoryInsightEligible','spellcraftStoryCommandEligible','spellcraftCoreInfo']);
 return gameCache={cost(e){const E=g.spellcraftCombatEngines();return g.spellcraftPersonalFamilyOk(e,E)||g.spellcraftStoryInsightEligible(e,E)||g.spellcraftStoryCommandEligible(e,E)?g.spellcraftPersonalCost(e):null},core:id=>g.spellcraftCoreInfo(id)};
}
let families=null;
function familyOf(id){families??=(()=>{const {familyOf:f}=require('../../../spellcraft/ports/local-discovery-host.js'),c=require('../../../spellcraft/ports/catalog.js');return new Map(c.spellSnapshot().entries.filter(e=>e.kind==='fusion').map(e=>[e.id,f(e)]))})();return families.get(id)??null}
function audit(){
 const data=structuredClone(registry);install(data);
 const bundle=read('data/spellcraft-combat-engines.js');
 const teach=read('data/app/05-orte-darstellung.js');
 const block=teach.match(/const PROF_SPELLCRAFT=\{([^\n]+)\};/);
 if(!block)throw Error('NEXUS_NATIVE_TEACHER_REGISTRY');
 const teacherIds=[...block[1].matchAll(/'([^']+)':\{name:/g)].map(m=>m[1]);
 const teacherDefs=JSON.parse(JSON.stringify(require('node:vm').runInNewContext('({'+block[1]+'})',Object.create(null),{timeout:100,contextCodeGeneration:{strings:false,wasm:false}})));
 const secretTeacherIds=teacherIds.filter(id=>teacherDefs[id]?.secret===true);

 if(new Set(teacherIds).size!==teacherIds.length)throw Error('NEXUS_NATIVE_TEACHER_DUPLICATE');
 const projected=Object.fromEntries(sections.map(k=>[k,frozenObject(bundle,k)]));
 const projectedCoreIds=[...new Set(Object.values(projected).flatMap(x=>[...(x.core?[x.core]:[]),...Object.keys(x.cores??{})]))];
 const quotes=frozenObject(bundle,'quotes'),quoteIds=Object.keys(quotes);
 // Exact generated engine memberships, not names or development waves.
 const mechanics={};function bind(id,family,definition){if(typeof id!=='string')return;(mechanics[id]??=[]).push({family,definition});}
 for(const [family,x] of Object.entries(projected)){
  if(x.core)bind(x.core,family,{mana:x.mana??x.coreMana??null,requirements:x.requirements??null,minCharacterLevel:x.minCharacterLevel??null});
  for(const [id,def] of Object.entries(x.cores??{}))bind(id,family,def);
  for(const [id,def] of Object.entries(x.fusions??{}))bind(id,family,def);
  if(x.fusion)bind(x.fusion,family,x.ranks??null);if(x.bann)bind(x.bann,family,x.bannRanks??null);
  if(family==='signal')for(const [id,def] of Object.entries(x.profiles??{}))bind(id,family,def);
 }
 // Decisions 85-91: the later families are game code in data/app/04* and have no bundle
 // section. Their evidence is the running game itself: the family resolver shared with
 // Discovery, the game's own family check and its real price for every rank I-IV. Recorded in gameFamilies only,
 // so that the research themes keep the original registry families they were reviewed with.
 const game=nativeGame(),app={};
 for(const p of data.pairs){
  const family=familyOf(p.id);if(!family||Object.hasOwn(quotes,p.id)&&mechanics[p.id])continue;
  const price=[1,2,3,4].map(rank=>game.cost({schemaVersion:1,effectId:p.id,family,rank,name:p.name}));
  if(!price.every(n=>Number.isSafeInteger(n)&&n>0))continue;
  app[p.id]=family;if(!Object.hasOwn(quotes,p.id)){quotes[p.id]=price;quoteIds.push(p.id)}
 }
 // A command fusion the game itself casts (decision 70: Flüsterbefehl in combat, Imperative Wächterrune in the adventure) has its native route.
 const provenCommands=data.pairs.filter(p=>familyOf(p.id)==='commandFusion'&&[1,2,3,4].every(rank=>Number.isSafeInteger(game.cost({schemaVersion:1,effectId:p.id,family:'commandFusion',rank,name:p.name})))).map(p=>p.id);
 for(const id of teacherIds)if(!projectedCoreIds.includes(id)){const info=game.core(id);if(!info||!Number.isSafeInteger(info.mana)||info.mana<1)continue;
  projectedCoreIds.push(id);app[id]=teacherDefs[id].family}
 // Shield uses a generated source module, rather than a JSON fusions field.
 // Read its bounded literal map and reconcile each role against the canonical
 // pair registry. Native shield points and absorb/spent calculations stay in
 // shield_engine.js; no duplicated combat formula is introduced here.
 const shieldModule=bundle.match(/"spellcraft\/shield_engine\.js":\(module,load\)=>\{[\s\S]*?const map=(\{[^\n]+\});\nconst profiles=Object\.freeze\(Object\.fromEntries\(Object\.entries\(map\)\.map\(\(\[k,element\]\)=>\[sc\.pairKey\('arkanschild',k\),element\]\)\)\);/);
 if(!shieldModule)throw Error('NEXUS_NATIVE_SHIELD_MAP');
 const shieldMap=JSON.parse(JSON.stringify(require('node:vm').runInNewContext('('+shieldModule[1]+')',Object.create(null),{timeout:100,contextCodeGeneration:{strings:false,wasm:false}})));
 for(const [core,element] of Object.entries(shieldMap)){
  const pair=data.pairs.filter(p=>p.cores.length===2&&p.cores.includes('arkanschild')&&p.cores.includes(core)&&!p.id.includes(':ALT-'));
  if(pair.length!==1||!Object.hasOwn(quotes,pair[0].id)||typeof element!=='string')throw Error('NEXUS_NATIVE_SHIELD_PAIR:'+core);
  bind(pair[0].id,'elementShield',{element});
 }
 // Original legacy CORES is a standalone literal. Read only this bounded
 // section, never the game or arbitrary expressions; parse as JS literal in
 // a fresh context with no capabilities. Values are original, not estimates.
 const basis=read('data/app/01-basis.js'),match=basis.match(/const CORES=(\{[\s\S]*?\n\});\nconst FUSION=/);
 if(!match)throw Error('NEXUS_NATIVE_LEGACY_REGISTRY');
 const coreDefs=JSON.parse(JSON.stringify(require('node:vm').runInNewContext('('+match[1]+')',Object.create(null),{timeout:100,contextCodeGeneration:{strings:false,wasm:false}})));
 for(const [id,def] of Object.entries(coreDefs))bind(id,'legacy:'+def.k+':'+def.sc+':'+def.el+':'+(def.cond??'-')+':'+(['push','pull','heavy','implode','chrono','kraft','fus'].filter(k=>def[k]).join('+')||'-'),def);

 const initialNative=new Set(data.cores.filter(c=>c.status==='legacy').map(c=>c.id)),newCores=data.cores.filter(c=>!initialNative.has(c.id));
 const knownIds=new Set([...initialNative,...teacherIds.filter(id=>projectedCoreIds.includes(id))]);
 const teacherOnly=teacherIds.filter(id=>!projectedCoreIds.includes(id)),bundleOnly=projectedCoreIds.filter(id=>!teacherIds.includes(id));
 const unknownTeacher=teacherIds.filter(id=>!newCores.some(c=>c.id===id)),unknownQuote=quoteIds.filter(id=>!data.pairs.some(p=>p.id===id));
 const missingCoreIds=newCores.filter(c=>!knownIds.has(c.id)).map(c=>c.id);
 const quoted=data.pairs.filter(p=>quoteIds.includes(p.id)),notQuoted=data.pairs.filter(p=>!quoteIds.includes(p.id));
 const quotedWithMissingCoreRoleIds=quoted.filter(p=>p.cores.some(id=>!knownIds.has(id))).map(p=>p.id);
 return {status:'SOURCE_BOUND_REVIEW_ONLY',inventory:{
  originalNativeCores:initialNative.size,additionalCores:newCores.length,nativeTeacherAndBundleMapped:teacherIds.filter(id=>projectedCoreIds.includes(id)).length,
  missingNativeCoreBindings:missingCoreIds.length,registeredAdditionalFusions:data.pairs.length,bundledFusionQuotes:quoteIds.length,
  quotedWithMissingCoreRole:quotedWithMissingCoreRoleIds.length,quotedWithAllCoreRolesMapped:quoted.length-quotedWithMissingCoreRoleIds.length,notQuoted:notQuoted.length},
  mechanics,quotes,teacherIds,secretTeacherIds,projectedCoreIds,teacherOnly,bundleOnly,unknownTeacher,unknownQuote,missingCoreIds,quotedWithMissingCoreRoleIds,notQuotedIds:notQuoted.map(p=>p.id),
  bundledFields:['shield',...sections],gameFamilies:app,provenCommands,runtimeAvailabilityProven:false};
}
if(require.main===module)console.log(JSON.stringify(audit(),null,2));
module.exports=Object.freeze({audit});
