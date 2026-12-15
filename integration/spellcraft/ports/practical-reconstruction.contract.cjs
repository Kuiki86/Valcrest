'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const pilot=require('./practical-reconstruction'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host');
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,practical:[pilot]});
const taskId=pilot.taskId,trial='arcane-structured-v1',entry=structuredTrials.list().find(t=>t.taskId===taskId),lesson=require(path.join(arc,'scene-data/materia'))[taskId].lesson;
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'practical-reconstruction-pilot',trials:[{verified:true,taskId,trial,modelRevision:entry.modelRevision,sourceCommit,executionMode:'practical',practicalRevision:pilot.revision,recipeDecision:54}]};
const cat=projectCatalog(install,structuredTrials),task=cat.tasks.find(t=>t.id===taskId),effectId=lesson.relatedEffectIds[0],binding={actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId,learningGoal:taskId+'-goal',effectId,researchRevision:1};

test('MAT-009 all source solutions and native reconstruction; wrong batch, protected specimen and forged material bill rejected',()=>{
 A.equal(task.executionMode,'practical');A.equal(task.practicalRevision,pilot.revision);
 A.throws(()=>projectCatalog(install,plain),/RESEARCH_TRIAL_INSTALLATION/);
 for(let seed=0;seed<32;seed++){
  const p=labs.generate(taskId,seed,false),d=structuredTrials.descriptor(binding,seed),f=pilot.specimen(p),before=structuredClone(f);
  for(const answer of labs.solve(p)){
   const r=pilot.execute(p,answer);A.ok(r.passed);A.equal(r.objectId,'sample-'+p.identity);A.equal(r.points,30);
   A.deepEqual(r.recipe,{mana:0,materials:{erz:4,staub:4}});A.deepEqual(structuredTrials.check(d,binding,answer),{valid:true,success:true});
   const wrong={...answer,material:(answer.material+1)%3};A.equal(pilot.execute(p,wrong).passed,false);
   A.equal(structuredTrials.check(d,binding,wrong).success,false);
   A.equal(pilot.execute(p,{...answer,identity:0}).passed,false);
   A.throws(()=>pilot.stage(f,answer,{mana:0,materials:{erz:3,staub:4}}),/RECONSTRUCTION_BATCH/);
   A.deepEqual(f,before);
   const blocked=structuredClone(f);blocked.state.structures[f.uid].protected=true;
   A.throws(()=>pilot.stage(blocked,answer,f.recipe),/STRUCTURE_PROTECTED/);
  }
 }
});
test('paid native practical attempt through existing save and original Discovery, exact reservation, success, failure and replay',async()=>{
 const disc=Object.assign({},...await Promise.all(['research-launch','research-completion','save-adapter','registry','research-bridge'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave','advMin'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.bann[1]];
 s.hero.mats.staub=12;s.hero.mats.erz=12;s.hero.mana=15;
 const runId=s.persist.run_id,i={...install,runId},catalog=projectCatalog(i,structuredTrials);
 const state={schemaVersion:1,ownerId:'hero',id:'discovery',revision:0,catalogRevision:c.revision,stage:'researching',draft:{kind:'core',title:'Rekonstruktion',intent:'Prüfstück',primarySchoolId:'runen',schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
 const assignment={verified:true,ownerId:'hero',discoveryId:state.id,discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:catalog.revision,planId:'P1',complete:true,tasks:[{assignmentId:'A1',taskId,mentorId:lesson.leadMentorId,learningGoal:taskId+'-goal',effectId,required:true,purpose:'effect',researchRevision:1}]};
 const ports=g.spellcraftNativeWorkshopPorts(),seed=17,correct=labs.solve(labs.generate(taskId,seed,false))[0],wrong={...correct,material:(correct.material+1)%3};
 const mk=()=>createNativeWorkshopHost({enabled:true,game:{...ports.game,save:g.saveOriginal},discovery:disc,structuredTrials,openIsolated:ports.openIsolated,authenticate:async actorId=>({actorId}),authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readInstallation:async()=>i,readAssignment:async()=>assignment,
  allocateTrial:async(b,t)=>({verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,seed}),readRule:()=>{throw Error('PRACTICAL_MUST_USE_APPROVED_RULE');},readLessonHint:(id,n)=>lesson.hints[n-1]});
 const start=requestId=>({requestId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:state.id,planId:'P1',assignmentId:'A1'});
 const submit=(requestId,attemptId,answer)=>({requestId,attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer});
 const time=s.day*1440+s.min,heroXP=s.hero.xp,first=start('first'),a=await mk().openResearch('hero',first);
 A.equal(a.prompt.taskId,taskId);A.equal(s.hero.mats.staub,8);A.equal(s.hero.mats.erz,8);A.equal(s.day*1440+s.min,time+60);
 const reserved=s.spellcraft.workshop.attempts[a.attemptId].resourceReservation;
 A.deepEqual(reserved.recipe,{mana:0,materials:{erz:4,staub:4}});A.equal(reserved.type,'materia');
 A.deepEqual(await mk().openResearch('hero',first),a);
 const before=structuredClone(s);
 await A.rejects(mk().completeResearch('hero',submit('invalid',a.attemptId,{...correct,physicalProof:true})),/STRUCTURED_ANSWER_INVALID/);A.deepEqual(s,before);
 const fail=submit('wrong',a.attemptId,wrong),r=await mk().completeResearch('hero',fail);A.equal(r.success,false);A.equal(r.retryAllowed,false);
 A.equal(s.hero.mats.staub,11);A.equal(s.hero.mats.erz,11);A.equal(s.spellcraft.workshop.attempts[a.attemptId].resourceReservation.settlement.percent,25);
 A.equal((await mk().completeResearch('hero',fail)).replayed,true);
 // Native regeneration is authoritative; refill fixture mana explicitly if
 // the new attempt needs it, without introducing a second cost mechanism.
 const b=await mk().openResearch('hero',start('second'));A.notEqual(b.attemptId,a.attemptId);A.equal(s.hero.mats.staub,7);A.equal(s.hero.mats.erz,7);A.equal(s.day*1440+s.min,time+120);
 const q=submit('good',b.attemptId,correct);A.equal((await mk().completeResearch('hero',q)).success,true);A.equal(s.hero.mats.staub,7);A.equal(s.hero.mats.erz,7);A.equal(s.hero.xp,heroXP);
 A.equal(s.spellcraft.workshop.research.awards[taskId].xpHundredths,3600);A.equal(s.spellcraft.experimental,undefined);A.equal(s.combat,null);
 const record=s.spellcraft.workshop.attempts[b.attemptId].record;A.equal(record.effectId,effectId);A.equal(record.structured.practicalRevision,pilot.revision);
 A.equal((await mk().completeResearch('hero',q)).replayed,true);
 await g.flush();const saved=JSON.parse(await g.loadSave(1));A.equal(saved.spellcraft.workshop.attempts[b.attemptId].status,'completed');A.equal(saved.hero.mats.staub,7);A.equal(saved.hero.mats.erz,7);
});
