import test from 'node:test';
import A from 'node:assert/strict';
import shared from '../spellcraft/ports/catalog.js';
import {inspectSharedCatalog,createDiscoveryRuntime} from './host-runtime.mjs';
test('actual shared Spellcraft catalog is measured, not promoted or replaced',()=>{
 const {audit,registry,spellCatalog}=inspectSharedCatalog(shared);
 A.equal(audit.sourceRevision,shared.revision);A.equal(audit.total,207);A.equal(audit.typed,25);A.equal(audit.untyped,182);
 A.equal(audit.live,0);A.equal(audit.complete,false);A.equal(registry.complete,false);A.equal(spellCatalog.complete,false);
 A.equal(audit.unmapped.length,0);
 const runtime=createDiscoveryRuntime({enabled:true,sharedCatalog:shared,backend:{authenticate:async()=>({actorId:'hero'}),loadScreen:async()=>{throw Error('unused')}}});
 A.equal(runtime.ready,false);A.equal(runtime.player.openResearch,undefined);A.equal(runtime.player.execute,undefined);
});
