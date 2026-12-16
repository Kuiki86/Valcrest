import test from 'node:test';
import A from 'node:assert/strict';
import shared from '../spellcraft/ports/catalog.js';
import host from '../spellcraft/ports/host.js';
import trials from '../spellcraft/Valcrest_Research_1.5/electrica/trials.js';
import {createRegistry} from './registry.mjs';
import {createResearchCompletionService} from './research-completion.mjs';
import {fixture} from './research-completion.fixture.mjs';
test('real shared Electrica lever and Spellcraft evidence validate completion, no second solver',async()=>{
 const f=fixture({registry:createRegistry(shared.snapshot()),revision:shared.revision,effect:'gewitter',school:'scham'});
 const api=createResearchCompletionService({...f.ports,trials,verifyCompletion:host.researchEvidence});
 A.equal((await api('P1',f.q)).success,true);A.equal((await api('P1',f.q)).replayed,true);A.equal(f.commits(),1);
 const wrong=fixture({registry:createRegistry(shared.snapshot()),revision:shared.revision,effect:'gewitter',school:'scham'});
 A.equal((await createResearchCompletionService({...wrong.ports,trials,verifyCompletion:host.researchEvidence})('P1',{...wrong.q,answer:3})).success,false);
});
