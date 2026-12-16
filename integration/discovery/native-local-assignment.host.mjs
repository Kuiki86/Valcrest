// Cross-module contract against Claude's actual native local-save boundary
// and generated original research workshop. No new store, solver or grant.
import test from 'node:test';
import A from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as workflow from './workflow.mjs';
import * as save from './save-adapter.mjs';
import * as registry from './registry.mjs';
import {readSavedResearchAssignment} from './research-bridge.mjs';
const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const ports=path.join(root,'integration/spellcraft/ports');
const catalog=require(path.join(ports,'catalog.js'));
const {createLocalDiscovery}=require(path.join(ports,'local-discovery.js'));
const primitives=require(path.join(root,'data/spellcraft-native-primitives.js'));
const {localEpoch}=primitives;
const host=require(path.join(root,'tests/helpers/host.cjs'));
const sourceCommit=process.env.ARCANE_RESEARCH_SHA;
A.match(sourceCommit??'',/^[a-f0-9]{40}$/);
const bundle=path.join(root,'data','discovery-native-assignment.contract-'+process.pid+'.mjs');
globalThis.ValcrestSpellcraftNativePrimitives=primitives;
execFileSync('node',[path.join(ports,'build-workshop-browser.cjs'),bundle],{cwd:root,stdio:'pipe'});
let runtime;try{runtime=await import(bundle);}finally{fs.rmSync(bundle,{force:true});}
A.equal(runtime.researchSourceCommit,sourceCommit);
const models=[require(path.join(root,'integration/arcane-research/core/arcana/model')),require(path.join(root,'integration/arcane-research/core/mechanica/model')),require(path.join(root,'integration/arcane-research/core/labs/core'))];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(root,'integration/arcane-research/core/labs',n));
const copy=structuredClone;
async function fixture(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=host.load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave','advMin'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=2;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.elementar[1]];
 s.hero.mana=40;s.hero.mats.ess_feuer=3;s.hero.mats.ess_frost=3;s.hero.mats.ess_blitz=3;s.hero.mats.teile=6;s.hero.mats.staub=6;
 const runId=s.persist.run_id,ownerId='hero',state={schemaVersion:1,ownerId,id:'study',revision:1,catalogRevision:catalog.revision,stage:'classified',draft:{kind:'core',title:'Studie',intent:'Hextech',primarySchoolId:'hex',schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId,runId,records:[state],receipts:[],proposals:[]};
 // The original save path normalizes derived bag capacity/columns and
 // knowledge before any Discovery action. Capture that real baseline.
 g.saveOriginal();await g.flush();
 const native=g.spellcraftNativeWorkshopPorts(),game={...native.game,save:g.saveOriginal};
 const workshop=runtime.createNativeResearchWorkshop({enabled:true,game,openIsolated:native.openIsolated});
 const researchCatalog=workshop.catalog(),task=researchCatalog.tasks.find(t=>t.id==='ELE-001'),mentorId='npc_magistra-ilvane-sorrel';
 A.equal(task.status,'implemented');A.equal(task.researchKind,'foundation');
 const stamp={ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:catalog.revision};
 const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:researchCatalog.revision,complete:true,tasks:[{assignmentId:'A1',taskId:task.id,mentorId,learningGoal:task.learningGoals[0],effectId:null,required:true,purpose:'principle',researchRevision:1}]};
 // The assignment is the explicit host-provided test fixture. Real workshop
 // rechecks native access, mentor, current save, installation and task scope.
 const researchAccess={...stamp,verified:true,researchCatalogRevision:researchCatalog.revision,visibleMentorIds:[mentorId],reachableMentorIds:[mentorId],visibleTaskIds:[task.id],availableTaskIds:[task.id]};
 let evidenceCalls=0;
 const local=createLocalDiscovery({game,discovery:{...workflow,...save,...registry},
  authenticate:async session=>session==='local-test'?{actorId:ownerId}:null,
  authorize:async(base,a)=>({verified:a.actorId===ownerId&&base.persist.run_id===runId,ownerId,runId}),
  readEpoch:localEpoch,
  // createLocalDiscovery seals with the original full tx. The narrower
  // native.openIsolated is the workshop resource projector, not a tx host.
  // Match the existing Spellcraft local-grant contract: fresh native game
  // sandbox, original tx/persistValid and an exact copied baseline, no I/O.
  openIsolated:base=>{
   const n=host.load(['newGame','persistInit','persistValid','tx']);
   n.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});n.persistInit();n.U().slot=2;
   const target=n.S();for(const k of Object.keys(target))delete target[k];Object.assign(target,copy(base));
   A.deepEqual(target,base);return n;
  },
  resolveEvidence:async()=>{evidenceCalls++;return {researchAssignment:assignment,researchCatalog,researchAccess};}});
 const command={type:'startResearch',requestId:'approved-plan',discoveryId:state.id,expectedRunId:runId,expectedSaveRevision:s.persist.revision};
 return {g,s,game,local,workshop,command,runId,ownerId,researchCatalog,task,evidenceCalls:()=>evidenceCalls};
}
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
