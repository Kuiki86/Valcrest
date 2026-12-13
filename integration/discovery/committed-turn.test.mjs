import test from 'node:test';
import A from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
import {createCommittedTurnIntake} from './committed-turn.mjs';
function fixture(){
 const q={runId:'R1',turnId:'dm:T1',saveRevision:7};
 const turn={verified:true,ownerId:'P1',...q,catalogRevision:'r1',epoch:1,actionKind:'free',mode:'world',playerInitiated:true,committed:true};
 const current={verified:true,ownerId:'P1',runId:'R1',saveRevision:7,epoch:1,catalogRevision:'r1',mode:'world'};
 const registry=createRegistry({version:'1',sourceRevision:'r1',complete:true,schools:[{id:'arc',kind:'magic',assetId:'fx_arc',mentorIds:[]}],capabilities:[]});
 const v={verified:true,turn,current,ledger:{verified:true,id:q.turnId,rev:7},registry,visibleSchools:[{id:'arc',kind:'magic',name:'Arkan'}],playerText:'Ich möchte Kraftfelder erforschen.'};
 let calls=0,after=null;
 const api=createCommittedTurnIntake({authenticate:async s=>({actorId:s}),loadCommittedTurn:async()=>v,classify:async p=>{calls++;A.deepEqual(Object.keys(p.data).sort(),['kinds','playerText','schools']);A.equal(p.data.playerText,v.playerText);after?.();return {type:'discovery-hint',kind:'core',title:'Kraftfeld',intent:'Kraft erforschen',primarySchoolId:'arc'}}});
 return {q,v,api,calls:()=>calls,after:f=>{after=f}};
}
test('confirmed native DM turn produces unprivileged hint only',async()=>{const f=fixture(),h=await f.api.observe('P1',f.q);A.equal(h.requiresPlayerConfirmation,true);A.equal(h.draft.primarySchoolId,'arc');A.equal(h.proof,undefined);A.equal(f.calls(),1);});
for(const [name,mutate] of [
 ['foreign actor',f=>f.v.turn.ownerId='P2'],['other run',f=>f.v.current.runId='R2'],['stale save',f=>f.v.current.saveRevision++],['changed epoch',f=>f.v.current.epoch++],['combat',f=>f.v.current.mode='combat'],['uncommitted',f=>f.v.turn.committed=false],['unverified ledger',f=>f.v.ledger.verified=false],['wrong ledger',f=>f.v.ledger.id='dm:other'],['non-player',f=>f.v.turn.playerInitiated=false]
])test(name+' never calls classifier',async()=>{const f=fixture();mutate(f);await A.rejects(f.api.observe('P1',f.q));A.equal(f.calls(),0);});
test('client cannot send own text or verified flag',async()=>{const f=fixture();await A.rejects(f.api.observe('P1',{...f.q,playerText:'fake'}));await A.rejects(f.api.observe('P1',{...f.q,verified:true}));A.equal(f.calls(),0);});
test('async classifier result is discarded after context or source change',async()=>{for(const mutate of [v=>v.current.saveRevision++,v=>v.playerText='Andere Idee']){const f=fixture();f.after(()=>mutate(f.v));await A.rejects(f.api.observe('P1',f.q));}});
