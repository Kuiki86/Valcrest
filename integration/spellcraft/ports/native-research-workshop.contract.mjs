// Generated browser research runtime against the real native game: one local
// authority (existing slot, save, tx, ledger), the scalar reference, an
// original virtual teaching model, a paid teaching variant and a paid
// application bench, all from the same bundle the browser loads.
import test from 'node:test';
import A from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const ports=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(ports,'../../..');
const sourceCommit=process.env.ARCANE_RESEARCH_SHA;A.match(sourceCommit??'',/^[a-f0-9]{40}$/);
const bundle=path.join(root,'data','spellcraft-workshop-runtime.contract-'+process.pid+'.mjs');
execFileSync('node',[path.join(ports,'build-workshop-browser.cjs'),bundle],{cwd:root,stdio:'pipe'});
globalThis.ValcrestSpellcraftNativePrimitives=require(path.join(root,'data/spellcraft-native-primitives.js'));
let b;try{b=await import(bundle);}finally{fs.rmSync(bundle,{force:true});}
const c=require('./catalog.js'),{loadLessonContent}=require('./arcane-reference-content.cjs'),rules=require('./research-rules.js');
const lessons=loadLessonContent().lessons;
const disc=Object.assign({},...await Promise.all(['research-bridge','registry'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
const models=[require(path.join(root,'integration/arcane-research/core/arcana/model')),require(path.join(root,'integration/arcane-research/core/mechanica/model')),require(path.join(root,'integration/arcane-research/core/labs/core'))];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(root,'integration/arcane-research/core/labs',n));
const modelFor=id=>models.find(m=>m.ids.includes(id));

function game(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave','advMin'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=2;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.elementar[1]];
 s.hero.mana=40;s.hero.mats.ess_feuer=3;s.hero.mats.ess_frost=3;s.hero.mats.ess_blitz=3;s.hero.mats.teile=6;s.hero.mats.staub=6;
 return g;
}
const tasks=[['ELE-006','hexblitz','principle'],['ELE-001',null,'principle'],['THE-010','funke','effect'],['ELE-011',null,'principle']];
function setup(seed){
 const g=game(),s=g.S(),ports=g.spellcraftNativeWorkshopPorts(),runId=s.persist.run_id;
 const state={schemaVersion:1,ownerId:'hero',id:'study',revision:1,catalogRevision:c.revision,stage:'classified',draft:{kind:'core',title:'Studie',intent:'Hextech',primarySchoolId:'hex',schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
 const api=b.createNativeResearchWorkshop({enabled:true,game:{...ports.game,save:g.saveOriginal},openIsolated:ports.openIsolated,randomSeed:()=>seed});
 const catalogue=api.catalog(),mentorId='npc_magistra-ilvane-sorrel',stamp={ownerId:'hero',discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:c.revision};
 const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:catalogue.revision,complete:true,
  tasks:tasks.map(([taskId,effectId,purpose],i)=>({assignmentId:'A'+i,taskId,mentorId,learningGoal:taskId+'-goal',effectId,required:true,purpose,researchRevision:1}))};
 const access={...stamp,verified:true,researchCatalogRevision:catalogue.revision,visibleMentorIds:[mentorId],reachableMentorIds:[mentorId],visibleTaskIds:tasks.map(t=>t[0]),availableTaskIds:tasks.map(t=>t[0])};
 const plan=disc.bindResearchAssignment({state,registry:disc.createRegistry(c.snapshot()),assignment,catalog:catalogue,access,context:{verified:true,ownerId:'hero',runId,epoch:0,saveRevision:s.persist.revision,catalogRevision:c.revision}});
 A.equal(g.tx('initial-approved-plan',{kind:'test-approved-plan'},()=>{state.stage='researching';state.researchAssignment=plan;return true;},{rev:s.persist.revision}).status,'ok');
 return {g,s,api,runId};
}

test('all 15 application benches execute inside the browser bundle with the original solution',()=>{
 A.equal(b.practicalBenches.length,15);
 for(const bench of b.practicalBenches){
  const m=modelFor(bench.taskId);
  for(const seed of [0,5,11]){const spec=m.generate(bench.taskId,seed,false),v=bench.execute(spec,m.solve(spec)[0]);
   A.equal(v.passed,true,bench.taskId+' seed '+seed);A.equal(v.revision,bench.revision);A.notEqual(v.authorizing,true);}
 }
});
test('bundle installs 3 references + 120 structured tasks and quotes the exact host rules',()=>{
 const {api}=setup(5),i=api.installation(),cat=api.catalog();
 A.equal(i.trials.length,123);A.match(i.installationRevision,/^res-/);
 A.equal(cat.tasks.filter(t=>t.status==='implemented').length,123);
 const view=api.listResearch(),row=id=>view.rows.find(r=>r.taskId===id&&!r.study);
 // Discovery assignment rows first; a lesson in the assignment is not listed again as study.
 A.deepEqual(view.rows.filter(r=>!r.study).map(r=>r.taskId).sort(),tasks.map(t=>t[0]).sort());
 const studyRows=view.rows.filter(r=>r.study).map(r=>r.taskId);A.ok(studyRows.length>0);A.ok(studyRows.every(id=>!tasks.some(t=>t[0]===id)));
 A.equal(row('ELE-006').kind,'reference');A.equal(row('ELE-001').kind,'model');A.equal(row('THE-010').kind,'practical');A.equal(row('ELE-011').kind,'practical');
 A.equal(row('ELE-001').name,lessons['ELE-001'].name);A.deepEqual(row('ELE-001').costs,{mana:0,materials:[],failurePercent:0,abortPercent:0,baseResearchXP:10});
 const q=rules.practicalRequirement('THE-010');
 const names=game().spellcraftNativeWorkshopPorts().game.MATS;
 A.deepEqual(row('THE-010').costs,{mana:q.recipe.mana,materials:Object.entries(q.recipe.materials).map(([id,amount])=>({id,name:names[id],amount})),failurePercent:q.failurePercent,abortPercent:q.abortPercent,baseResearchXP:q.baseXP});
 A.ok(row('THE-010').costs.materials.every(m=>m.name!==m.id&&m.name.length>2));
 A.equal(row('THE-010').minutes,q.minutes);
});

test('virtual teaching model and paid application bench run from the bundle: help, cost, settlement, XP, replay, save',async()=>{
 const seed=7,{g,s,api,runId}=setup(seed);
 const view=api.listResearch(),row=id=>view.rows.find(r=>r.taskId===id);
 const open=async id=>api.openResearch({requestId:'open-'+id,expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:row(id).discoveryId,planId:row(id).planId,assignmentId:row(id).assignmentId});
 const xp=s.hero.xp,min=s.day*1440+s.min;
 // Virtual model: research time only.
 const v=await open('ELE-001'),vt=s.spellcraft.workshop.attempts[v.attemptId];
 A.equal(v.trial,'arcane-structured-v1');A.ok(Number.isSafeInteger(vt.seed));A.equal(vt.structured.seed,vt.seed);A.equal(s.day*1440+s.min-min,30);
 const h=await api.helpResearch({requestId:'h1',attemptId:v.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,level:1});
 A.equal(h.dialogue.text,lessons['ELE-001'].hints[0]);
 const vs=modelFor('ELE-001').solve(modelFor('ELE-001').generate('ELE-001',vt.seed,false))[0];
 const vd=await api.completeResearch({requestId:'v-done',attemptId:v.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer:vs});
 A.equal(vd.success,true);A.equal(s.spellcraft.workshop.research.awards['ELE-001'].xpHundredths,1100);
 // Practical application bench THE-010: decision 54 recipe, executed in the bundle.
 const before={mana:s.hero.mana,f:s.hero.mats.ess_feuer,r:s.hero.mats.ess_frost},q=rules.practicalRequirement('THE-010');
 const p=await open('THE-010');
 A.equal(s.hero.mana,before.mana-q.recipe.mana);A.equal(s.hero.mats.ess_feuer,before.f-(q.recipe.materials.ess_feuer??0));
 const spec=modelFor('THE-010').generate('THE-010',s.spellcraft.workshop.attempts[p.attemptId].seed,false),good=modelFor('THE-010').solve(spec)[0];
 const done={requestId:'p-done',attemptId:p.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer:good},pd=await api.completeResearch(done);
 A.equal(pd.success,true);A.equal(s.hero.xp,xp);A.ok(s.spellcraft.workshop.research.awards['THE-010'].xpHundredths>0);
 A.equal(s.spellcraft.workshop.attempts[p.attemptId].record.structured.practicalRevision,'the010-thermal-vessel-v1');
 A.equal((await api.completeResearch(done)).replayed,true);
 const after=api.listResearch();A.ok(!after.rows.some(r=>['ELE-001','THE-010'].includes(r.taskId)));
 await g.flush();const saved=JSON.parse(await g.loadSave(2));
 A.equal(saved.spellcraft.workshop.attempts[p.attemptId].status,'completed');A.equal(saved.hero.mats.ess_feuer,s.hero.mats.ess_feuer);
});

test('paid teaching variant: wrong answer ends the attempt with the approved loss, no XP',async()=>{
 const seed=3,{s,api,runId}=setup(seed),row=api.listResearch().rows.find(r=>r.taskId==='ELE-011'),q=rules.practicalRequirement('ELE-011');
 const mats=structuredClone(s.hero.mats);
 const a=await api.openResearch({requestId:'o',expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:row.discoveryId,planId:row.planId,assignmentId:row.assignmentId});
 const m=modelFor('ELE-011'),spec=m.generate('ELE-011',s.spellcraft.workshop.attempts[a.attemptId].seed,false),good=m.solve(spec)[0];
 let wrong=null;
 for(const [key,,values] of m.fields(spec))for(const v of values){const x={...good,[key]:v},r=m.check(spec,x);if(!wrong&&r.valid!==false&&!r.ok)wrong=x;}
 A.ok(wrong);
 const r=await api.completeResearch({requestId:'w',attemptId:a.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer:wrong});
 A.equal(r.success,false);A.equal(r.retryAllowed,false);
 for(const [k,n] of Object.entries(q.recipe.materials))A.equal(s.hero.mats[k],mats[k]-Math.floor(n*q.failurePercent/100));
 A.equal(s.spellcraft.workshop.research?.awards?.['ELE-011'],undefined);
});
