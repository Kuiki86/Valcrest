// Cross-module contract against the original native save, assignment and model.
import test from 'node:test';
import A from 'node:assert/strict';
import {readSavedResearchAssignment} from './research-bridge.mjs';
import {fixture,models,catalog,localEpoch,copy} from './native-local-assignment.fixture.mjs';
test('real local Discovery start commits exactly one assignment; native original workshop consumes it and persists completion',async()=>{
 const f=await fixture(),{g,s,local,workshop,command,runId,ownerId}=f;
 const before=copy(s),start=await local.execute('local-test',command);
 A.equal(start.replayed,false);A.equal(s.persist.revision,before.persist.revision+1);A.equal(s.persist.ledger.length,before.persist.ledger.length+1);
 A.deepEqual(s.hero,before.hero);A.deepEqual(s.inv,before.inv);
 const state=s.discovery.records[0],context={verified:true,ownerId,runId,epoch:localEpoch(s,ownerId),saveRevision:s.persist.revision,catalogRevision:catalog.revision};
 A.equal(state.stage,'researching');A.equal(state.researchAssignment.assignedAtSaveRevision,context.saveRevision);
 A.equal(readSavedResearchAssignment({state,context,catalog:f.researchCatalog}).tasks[0].taskId,'ELE-001');
 const afterStart=copy(s);
 A.equal((await local.execute('local-test',command)).replayed,true);A.deepEqual(s,afterStart);A.equal(f.evidenceCalls(),1);
 const row=workshop.listResearch().rows.find(r=>r.taskId==='ELE-001');A.ok(row);
 const order={requestId:'open-model',expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:row.discoveryId,planId:row.planId,assignmentId:row.assignmentId};
 const opened=await workshop.openResearch(order);
 A.equal(opened.trial,'arcane-structured-v1');
 const attempt=s.spellcraft.workshop.attempts[opened.attemptId],model=models.find(m=>m.ids.includes('ELE-001'));
 const answer=model.solve(model.generate('ELE-001',attempt.seed,false))[0];
 const q={requestId:'complete-model',attemptId:opened.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer};
 const done=await workshop.completeResearch(q);A.equal(done.success,true);A.equal(s.hero.xp,before.hero.xp);
 const finished=copy(s);A.equal((await workshop.completeResearch(q)).replayed,true);A.deepEqual(s,finished);
 A.ok(s.spellcraft.workshop.research.awards['ELE-001'].xpHundredths>0);
 A.equal(s.spellcraft.experimental,undefined);A.deepEqual(s.discovery.proposals,[]);
 await g.flush();const restored=JSON.parse(await g.loadSave(2));
 A.deepEqual(restored.discovery.records[0].researchAssignment,state.researchAssignment);
 A.equal(restored.spellcraft.workshop.attempts[opened.attemptId].status,'completed');
});
test('local Discovery rejects public dispatch, injected client plan and stale native run without touching the save',async()=>{
 const f=await fixture(),before=copy(f.s);
 await A.rejects(f.local.execute('local-test',{...f.command,type:'queueProposal'}),/LOCAL_DISCOVERY_ACTION_DISABLED/);
 await A.rejects(f.local.execute('local-test',{...f.command,assignment:{verified:true}}),/COMMAND_FIELDS/);
 await A.rejects(f.local.execute('local-test',{...f.command,expectedRunId:'other-run'}),/LOCAL_NATIVE_CONTEXT/);
 A.deepEqual(f.s,before);
});
