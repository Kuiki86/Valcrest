// Combined checkout only. Inventory uses canonical engine data, not duplicated profiles.
import test from 'node:test';
import A from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import shared from '../spellcraft/ports/catalog.js';
import fusion from '../spellcraft/valcrest_spellcraft_work/fusion_engine.js';
import source from '../spellcraft/valcrest_spellcraft_work/fusion_catalog.js';
import spellcraft from '../spellcraft/valcrest_spellcraft_work/spellcraft.js';
import {compareNovelty} from './discovery.mjs';
import historical from '../spellcraft/valcrest_spellcraft_work/EXECUTION_AUDIT_1.7.15.json' with {type:'json'};
import {inspectSharedCatalog,compareSourceInventory} from './catalog-audit.mjs';
const {audit,spellCatalog}=inspectSharedCatalog(shared);
const sourceRows=[
 ...source.data.cores.map(p=>({p,kind:'core'})),
 ...source.data.variants.map(p=>({p,kind:'variant'})),
 ...fusion.list().map(p=>({p,kind:p.elements?'element':'fusion'})),
 ...fusion.forms().map(p=>({p,kind:'form'}))
];
const inventory=sourceRows.map(({p,kind})=>({id:p.id,kind,coreRoles:p.cores??(p.form?[p.core]:[]),elementRoles:p.elements??[]}));
const coverage=compareSourceInventory(audit,inventory);
const actual=new Map(sourceRows.map(({p,kind})=>[p.id,{p,kind}]));
// Quote real costs through the shared engine, never an independently
// implemented formula. Samples are test inputs, not new balancing values.
function sourceEvidence(row){
 const {p,kind}=actual.get(row.id);
 const base=kind==='form'?spellcraft.inspect(p.core):p;
 const expectedCosts=p.cores?{formula:'quote',manaRoles:p.cores.map(k=>spellcraft.inspect(k).mana)}:{baseMana:base.mana??null};
 const quotes=[];
 if(['fusion','element','form'].includes(kind)){
  for(const harmony of [0,50,100])for(const rank of [1,kind==='form'?5:4]){
   quotes.push({harmony,rank,mana:fusion.quote(p.id,harmony,rank,{master:false})});
  }
 }
 return {id:row.id,sourceKind:kind,sourceGroup:p.group??null,family:p.family??null,effect:p.effect??null,origin:p.origin??null,
  core:p.core??null,sourceSchool:p.school??null,sourceCosts:expectedCosts,quotes,
  sourceRequirements:p.requirements??[],requiredFusions:p.requiredFusions??[],minimumCoreRank:p.minimumCoreRank??null};
}
const evidence=new Map(audit.rows.map(r=>[r.id,sourceEvidence(r)]));

const previous=new Map(historical.entries.map(p=>[p.id,p]));
const backlog=audit.rows.filter(r=>r.gaps.length).map(r=>{
 const old=previous.get(r.id);
 return {...r,sourceEvidence:evidence.get(r.id),legacyEvidence:old?{status:old.status,route:old.route,modules:old.modules,observedRanks:old.observedRanks,testSuites:old.testSuites}:null,
  nextStep:r.typed?'repair-existing-contract-mapping':old?.status==='local_positive_test'?'map-existing-tested-route':r.kind==='core'&&old?.status==='legacy_host_unverified'?'verify-native-host-route':'inspect-shared-engine-and-map'};
});
const summary={sourceRevision:audit.sourceRevision,version:audit.version,coverage,costChecks:{metadata:evidence.size,quotes:[...evidence.values()].reduce((n,r)=>n+r.quotes.length,0)},counts:{total:audit.total,typed:audit.typed,untyped:audit.untyped,live:audit.live,byKind:audit.byKind,openByKind:audit.openByKind,byRoute:audit.byRoute,schoolUnverified:audit.schoolUnverified,capabilities:audit.capabilityCount,implementedCapabilities:audit.implementedCapabilities},backlogByStep:Object.fromEntries([...new Set(backlog.map(r=>r.nextStep))].sort().map(k=>[k,backlog.filter(r=>r.nextStep===k).length]))};
test('shared source coverage includes every core, variant, classic fusion, concrete pair and form',()=>{
 A.equal(coverage.complete,true,JSON.stringify(coverage));A.equal(coverage.total,audit.total);
 for(const r of audit.rows){A.equal(!!shared.operation(r.id),r.typed,'executor/profile mismatch '+r.id);}
});
test('all cost roles agree with the canonical source and real shared engine quotes',()=>{
 for(const r of audit.rows){
  const e=evidence.get(r.id);A.deepEqual(r.costs,e.sourceCosts,'cost metadata '+r.id);
  A.ok(e.quotes.every(q=>Number.isSafeInteger(q.mana)&&q.mana>0),'quote '+r.id);
 }
});
test('existing pairs are compared definitively once every entry is typed (decision 59)',()=>{
 const groups=new Map();
 for(const r of audit.rows.filter(r=>r.kind==='fusion')){
  const k=JSON.stringify([...r.coreRoles].sort());
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(r);
 }
 for(const rows of groups.values()){
  const draft={coreRoles:rows[0].coreRoles,profile:{trigger:'cast',target:'enemy',operations:[{capabilityId:'future',operationId:'future'}],contexts:['combat']}};
  const v=compareNovelty(draft,spellCatalog);
  A.deepEqual(v.untypedRelated,[]);A.ok(rows.every(r=>r.typed));
  A.deepEqual([...v.related].sort(),rows.map(r=>r.id).sort());
  A.equal(v.status,'same-pair-distinct-effect');
 }
 A.ok([...groups.values()].some(rows=>rows.length>1),'alternate effects must be preserved');
});
test('all missing mappings appear exactly once in the actionable backlog',()=>{
 A.equal(new Set(backlog.map(r=>r.id)).size,backlog.length);
 A.equal(backlog.length,audit.rows.filter(r=>r.gaps.length).length);
 A.equal(audit.contradictions.length,0);
 A.ok(backlog.every(r=>r.nextStep&&r.gaps.length));
 A.equal(audit.rows.filter(r=>r.typed).length,audit.typed);
});
console.log('CATALOG_AUDIT '+JSON.stringify(summary));
if(process.env.DISCOVERY_CATALOG_REPORT)writeFileSync(process.env.DISCOVERY_CATALOG_REPORT,JSON.stringify({summary,backlog,rows:audit.rows.map(r=>({...r,sourceEvidence:evidence.get(r.id)}))},null,2)+'\n');
