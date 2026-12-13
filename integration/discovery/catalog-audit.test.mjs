import test from 'node:test';
import A from 'node:assert/strict';
import {inspectSharedCatalog,compareSourceInventory} from './catalog-audit.mjs';
function fixture(){
 const raw={version:'1',sourceRevision:'r1',complete:true,schools:[],capabilities:[{id:'cap',status:'prototype',modes:['combat'],operations:['push'],parameterProfileIds:['p1']}]};
 const p={id:'p1',revision:'r1',kind:'fusion',status:'prototype',live:false,coreRoles:['b','a'],elementRoles:[],draft:{coreRoles:['b','a'],profile:{trigger:'cast',target:'enemy',contexts:['combat'],operations:[{capabilityId:'cap',operationId:'push',parameterProfileId:'p1'}]}}};
 const spells={sourceRevision:'r1',revision:'r1',complete:true,entries:[p]};
 return {raw,p,spells,shared:{snapshot:()=>raw,spellSnapshot:()=>spells}};
}
test('separate completeness, typed profiles, and deployment status',()=>{
 const f=fixture(),{audit,spellCatalog}=inspectSharedCatalog(f.shared);
 A.equal(audit.complete,true);A.equal(audit.live,0);A.equal(audit.implementedCapabilities,0);A.equal(audit.byKind.fusion,1);
 A.throws(()=>audit.rows[0].gaps.push('fake'));A.throws(()=>spellCatalog.entries.push({}));
});
test('malformed structured profile and missing parameter mapping stay incomplete',()=>{
 const f=fixture();f.p.draft.profile.operations[0].parameterProfileId=null;
 const first=inspectSharedCatalog(f.shared);A.equal(first.audit.rows[0].gaps[0],'PROFILE_INVALID');A.equal(first.spellCatalog.entries[0].draft,null);
 const g=fixture();delete g.p.draft.profile.operations[0].parameterProfileId;
 const a=inspectSharedCatalog(g.shared).audit;A.equal(a.complete,false);A.equal(a.typed,1);A.ok(a.rows[0].gaps.includes('PARAMETER_PROFILE_UNREGISTERED'));
});
test('ordered roles and contexts must be preserved, not inferred',()=>{
 const f=fixture();f.p.draft.coreRoles.reverse();f.p.draft.profile.contexts.push('world');
 const {audit,registry}=inspectSharedCatalog(f.shared);
 A.deepEqual(audit.rows[0].gaps,['CONTEXT_UNREGISTERED','COST_ROLE_MISMATCH']);A.equal(registry.complete,false);
});
test('live flag cannot promote prototype or untyped entry',()=>{
 const f=fixture();f.p.live=true;A.deepEqual(inspectSharedCatalog(f.shared).audit.contradictions,['p1']);
 f.p.status='implemented';f.raw.capabilities[0].status='implemented';A.equal(inspectSharedCatalog(f.shared).audit.complete,true);
 f.p.draft=null;A.equal(inspectSharedCatalog(f.shared).audit.complete,false);
});
test('empty catalog and inconsistent provenance cannot unlock runtime',()=>{
 const f=fixture();f.spells.entries=[];A.equal(inspectSharedCatalog(f.shared).audit.complete,false);
 f.raw.engineDigest='one';f.spells.engineDigest='two';A.throws(()=>inspectSharedCatalog(f.shared),/CATALOG_PROVENANCE/);
});
test('source identity comparison retains alternate effects and cost-role order',()=>{
 const f=fixture(),source=[{id:'p1',kind:'fusion',coreRoles:['b','a'],elementRoles:[]}];
 const {audit}=inspectSharedCatalog(f.shared);A.equal(compareSourceInventory(audit,source).complete,true);
 const gap=compareSourceInventory(audit,[{...source[0],coreRoles:['a','b']},{...source[0],id:'p1:ALT-001'}]);
 A.deepEqual(gap.missing,['p1:ALT-001']);A.deepEqual(gap.drift,[{id:'p1',fields:['coreRoles']}]);A.equal(gap.complete,false);
 A.throws(()=>compareSourceInventory(audit,[source[0],source[0]]),/SOURCE_IDENTITY/);
});
