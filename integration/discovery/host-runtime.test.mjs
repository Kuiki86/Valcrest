import test from 'node:test';
import A from 'node:assert/strict';
import {inspectSharedCatalog,createDiscoveryRuntime} from './host-runtime.mjs';
function fixture({complete=false,typed=true}={}){
 const op={capabilityId:'cap',operationId:'damage',parameterProfileId:'p1',targetId:'actor'};
 const snapshot={version:'1',sourceRevision:'r1',complete,schools:[{id:'arc',kind:'magic',assetId:'fx_arc',mentorIds:[]}],capabilities:[{id:'cap',status:'prototype',modes:['combat'],operations:['damage'],parameterProfileIds:['p1']}]};
 const spells={sourceRevision:'r1',revision:'r1',complete,entries:[{id:'p1',revision:'r1',live:false,draft:typed?{coreRoles:['a','b'],profile:{trigger:'cast',target:'actor',operations:[op],contexts:['combat']}}:null}]};
 return {snapshot,spells,shared:{snapshot:()=>snapshot,spellSnapshot:()=>spells}};
}
test('incomplete catalog cannot expose writable runtime or worker, even if explicitly enabled',async()=>{
 const f=fixture(),backend={authenticate:async()=>({actorId:'P1'}),loadScreen:async()=>({context:{verified:true,ownerId:'P1',runId:'R1',saveRevision:3,epoch:1,catalogRevision:'r1',hostReady:true,canCreate:true},discoveries:[],visibleSchools:[],visibleMentors:[]})};
 const r=createDiscoveryRuntime({enabled:true,sharedCatalog:f.shared,backend,github:{enabled:true,token:()=>{throw Error('must not fetch token')}}});
 A.equal(r.ready,false);A.equal(r.player.execute,undefined);A.equal(r.worker,undefined);A.equal((await r.player.readScreen('session')).hostReady,false);
 A.equal(r.audit.total,1);A.equal(r.audit.typed,1);A.equal(r.audit.live,0);
});
test('unmapped or untyped entries keep catalog incomplete despite provider flag',()=>{
 const f=fixture({complete:true});f.snapshot.capabilities[0].parameterProfileIds=[];
 A.equal(inspectSharedCatalog(f.shared).audit.complete,false);
 A.equal(inspectSharedCatalog(fixture({complete:true,typed:false}).shared).registry.complete,false);
});
test('revision mismatch and duplicate identity fail closed',()=>{
 const f=fixture();f.spells.revision='other';A.throws(()=>inspectSharedCatalog(f.shared),/CATALOG_REVISION/);
 const g=fixture();g.spells.entries.push(g.spells.entries[0]);A.throws(()=>inspectSharedCatalog(g.shared),/CATALOG_ENTRY/);
});
test('complete registry does not bypass default feature switch or missing production ports',()=>{
 const f=fixture({complete:true}),backend={authenticate:async()=>({actorId:'P1'}),loadScreen:async()=>({})};
 A.equal(inspectSharedCatalog(f.shared).audit.complete,true);
 A.equal(createDiscoveryRuntime({sharedCatalog:f.shared,backend}).ready,false);
 A.throws(()=>createDiscoveryRuntime({enabled:true,sharedCatalog:f.shared,backend}),/RUNTIME_PORTS/);
});
