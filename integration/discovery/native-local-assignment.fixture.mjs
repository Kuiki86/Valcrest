// Cross-module contract against Claude's actual native local-save boundary
// and generated original research workshop. No new store, solver or grant.
import A from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as workflow from './workflow.mjs';
import * as save from './save-adapter.mjs';
import * as registry from './registry.mjs';
const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const ports=path.join(root,'integration/spellcraft/ports');
export const catalog=require(path.join(ports,'catalog.js'));
const {createLocalDiscovery}=require(path.join(ports,'local-discovery.js'));
const primitives=require(path.join(root,'data/spellcraft-native-primitives.js'));
export const {localEpoch}=primitives;
const host=require(path.join(root,'tests/helpers/host.cjs'));
const sourceCommit=process.env.ARCANE_RESEARCH_SHA;
A.match(sourceCommit??'',/^[a-f0-9]{40}$/);
const bundle=path.join(root,'data','discovery-native-assignment.contract-'+process.pid+'.mjs');
globalThis.ValcrestSpellcraftNativePrimitives=primitives;
execFileSync('node',[path.join(ports,'build-workshop-browser.cjs'),bundle],{cwd:root,stdio:'pipe'});
let runtime;try{runtime=await import(bundle);}finally{fs.rmSync(bundle,{force:true});}
A.equal(runtime.researchSourceCommit,sourceCommit);
export const models=[require(path.join(root,'integration/arcane-research/core/arcana/model')),require(path.join(root,'integration/arcane-research/core/mechanica/model')),require(path.join(root,'integration/arcane-research/core/labs/core'))];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(root,'integration/arcane-research/core/labs',n));
export const copy=structuredClone;
export async function fixture(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=host.load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave','advMin','lkey'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=2;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.elementar[1]];
 s.hero.mana=40;s.hero.mats.ess_feuer=3;s.hero.mats.ess_frost=3;s.hero.mats.ess_blitz=3;s.hero.mats.teile=6;s.hero.mats.staub=6;
 const runId=s.persist.run_id,ownerId='hero',state={schemaVersion:1,ownerId,id:'study',revision:1,catalogRevision:catalog.revision,stage:'classified',draft:{kind:'core',title:'Studie',intent:'Hextech',primarySchoolId:'hex',schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId,runId,records:[state],receipts:[],proposals:[]};
 // This is a resumed workshop visit, not a new game awaiting its first DM turn.
 // Match the existing native workshop browser fixture's completed narration.
 s.log.push({who:'dm',text:'Die Magistra erwartet dich in der Werkstatt.'});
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
