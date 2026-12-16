import test from 'node:test';
import A from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
import {prepareResearchLaunch} from './research-launch.mjs';
import {createResearchCompletionService,evaluateSharedTrial} from './research-completion.mjs';
import {fixture} from './research-completion.fixture.mjs';

const trials={weigh:(s,a)=>({win:a===4}),mirror:(s,a)=>({win:a===2}),nodeRead:()=>({other:5})};
function service(f){return createResearchCompletionService({...f.ports,trials,verifyCompletion:(r,b)=>({...r,researchRevision:r.revision})});}
test('completion delegates to shared solver and existing commit; replay has no new reward',async()=>{const f=fixture(),api=service(f);const x=await api('P1',f.q);A.equal(x.success,true);A.equal(x.seed,undefined);A.equal(f.commits(),1);A.equal((await api('P1',f.q)).replayed,true);A.equal(f.commits(),1);await A.rejects(api('P1',{...f.q,answer:3}),/ATTEMPT_REQUEST_REUSED/);});
test('wrong but valid answer never becomes completion evidence',async()=>{const f=fixture(),api=service(f);A.equal((await api('P1',{...f.q,answer:3})).success,false);A.equal(f.commits(),1);});
test('foreign, stale, unavailable and forged fields fail before any commit',async()=>{const f=fixture(),api=service(f);await A.rejects(api('P2',f.q));await A.rejects(api('P1',{...f.q,seed:0}));await A.rejects(api('P1',{...f.q,answer:9}));await A.rejects(api('P1',{...f.q,expectedSaveRevision:9}));f.current.context.mode='combat';await A.rejects(api('P1',f.q));A.equal(f.commits(),0);});
test('failed native commit never returns success',async()=>{const f=fixture();f.fail();await A.rejects(service(f)('P1',f.q),/COMPLETION_CONFLICT/);A.equal(f.commits(),0);});
test('shared model is used for all trial families',()=>{A.equal(evaluateSharedTrial(trials,{trial:'weigh',stage:0},4),true);A.equal(evaluateSharedTrial(trials,{trial:'mirror',stage:0},2),true);A.equal(evaluateSharedTrial(trials,{trial:'nodeRead',stage:0},5),true);});
