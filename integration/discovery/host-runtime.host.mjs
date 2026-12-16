import test from 'node:test';
import A from 'node:assert/strict';
import shared from '../spellcraft/ports/catalog.js';
import {inspectSharedCatalog,createDiscoveryRuntime} from './host-runtime.mjs';
test('actual shared Spellcraft catalog is measured, not promoted or replaced',()=>{
 const {audit,registry,spellCatalog}=inspectSharedCatalog(shared);
 A.equal(audit.sourceRevision,shared.revision);A.equal(audit.total,207);A.equal(audit.typed,207);A.equal(audit.untyped,0);
 // Decision 59: the catalogue is structurally complete; nothing is live.
 A.equal(audit.live,0);A.equal(audit.complete,true);A.equal(registry.complete,true);A.equal(spellCatalog.complete,true);
 A.equal(audit.unmapped.length,0);
 const backend={authenticate:async()=>({actorId:'hero'}),loadScreen:async()=>{throw Error('unused')}};
 // A complete catalogue alone never opens the server runtime: it still needs
 // every authoritative backend port and the shared workshop.
 A.throws(()=>createDiscoveryRuntime({enabled:true,sharedCatalog:shared,backend}),/RUNTIME_PORTS/);
 const runtime=createDiscoveryRuntime({enabled:false,sharedCatalog:shared,backend});
 A.equal(runtime.ready,false);A.equal(runtime.player.openResearch,undefined);A.equal(runtime.player.execute,undefined);
});
