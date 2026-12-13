// Combined checkout only. Inventory uses canonical engine data, not duplicated profiles.
import test from 'node:test';
import A from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import shared from '../spellcraft/ports/catalog.js';
import fusion from '../spellcraft/valcrest_spellcraft_work/fusion_engine.js';
import source from '../spellcraft/valcrest_spellcraft_work/fusion_catalog.js';
import historical from '../spellcraft/valcrest_spellcraft_work/EXECUTION_AUDIT_1.7.15.json' with {type:'json'};
import {inspectSharedCatalog,compareSourceInventory} from './catalog-audit.mjs';
const {audit}=inspectSharedCatalog(shared);
const inventory=[
 ...source.data.cores.map(p=>({p,kind:'core'})),
 ...source.data.variants.map(p=>({p,kind:'variant'})),
 ...fusion.list().map(p=>({p,kind:p.elements?'element':'fusion'})),
 ...fusion.forms().map(p=>({p,kind:'form'}))
].map(({p,kind})=>({id:p.id,kind,coreRoles:p.cores??(p.form?[p.core]:[]),elementRoles:p.elements??[]}));
const coverage=compareSourceInventory(audit,inventory);
const previous=new Map(historical.entries.map(p=>[p.id,p]));
const backlog=audit.rows.filter(r=>r.gaps.length).map(r=>{
 const old=previous.get(r.id);
 return {...r,legacyEvidence:old?{status:old.status,route:old.route,modules:old.modules,observedRanks:old.observedRanks,testSuites:old.testSuites}:null,
  nextStep:r.typed?'repair-existing-contract-mapping':old?.status==='local_positive_test'?'map-existing-tested-route':r.kind==='core'&&old?.status==='legacy_host_unverified'?'verify-native-host-route':'inspect-shared-engine-and-map'};
});
const summary={sourceRevision:audit.sourceRevision,version:audit.version,coverage,counts:{total:audit.total,typed:audit.typed,untyped:audit.untyped,live:audit.live,byKind:audit.byKind,openByKind:audit.openByKind,byRoute:audit.byRoute,schoolUnverified:audit.schoolUnverified,capabilities:audit.capabilityCount,implementedCapabilities:audit.implementedCapabilities},backlogByStep:Object.fromEntries([...new Set(backlog.map(r=>r.nextStep))].sort().map(k=>[k,backlog.filter(r=>r.nextStep===k).length]))};
test('shared source coverage includes every core, variant, classic fusion, concrete pair and form',()=>{
 A.equal(coverage.complete,true,JSON.stringify(coverage));A.equal(coverage.total,audit.total);
 for(const r of audit.rows){A.equal(!!shared.operation(r.id),r.typed,'executor/profile mismatch '+r.id);}
});
test('all missing mappings appear exactly once in the actionable backlog',()=>{
 A.equal(new Set(backlog.map(r=>r.id)).size,backlog.length);
 A.equal(backlog.length,audit.rows.filter(r=>r.gaps.length).length);
 A.equal(audit.contradictions.length,0);
 A.ok(backlog.every(r=>r.nextStep&&r.gaps.length));
 A.equal(audit.rows.filter(r=>r.typed).length,audit.typed);
});
console.log('CATALOG_AUDIT '+JSON.stringify(summary));
if(process.env.DISCOVERY_CATALOG_REPORT)writeFileSync(process.env.DISCOVERY_CATALOG_REPORT,JSON.stringify({summary,backlog,rows:audit.rows},null,2)+'\n');
