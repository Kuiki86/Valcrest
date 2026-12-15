'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const pilot=require('./practical-optics'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host');
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,practical:[pilot]});
const taskId=pilot.taskId,trial='arcane-structured-v1',entry=structuredTrials.list().find(t=>t.taskId===taskId),lesson=require(path.join(arc,'scene-data/optica'))[taskId].lesson;
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'practical-optics-pilot',trials:[{verified:true,taskId,trial,modelRevision:entry.modelRevision,sourceCommit,executionMode:'practical',practicalRevision:pilot.revision,recipeDecision:54}]};
const cat=projectCatalog(install,structuredTrials),task=cat.tasks.find(t=>t.id===taskId),effectId=lesson.relatedEffectIds[0],binding={actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId,learningGoal:taskId+'-goal',effectId,researchRevision:1};
test('all 37 approved recipes exact, OPT-007 requires separate installation stamp and exact mode',()=>{
 const snapshot=require('./approved-practical-recipes.json');
 A.equal(snapshot.recipes.length,37);
 for(const r of snapshot.recipes){
  const q=rules.practicalRequirement(r.taskId);A.equal(q.decision,54);A.deepEqual(q.recipe,r.recipe);A.equal(q.type,r.type);A.equal(q.authorizing,false);
  A.equal(rules.quote(r.taskId).status,'planned-unimplemented');
 }
 A.throws(()=>projectCatalog(install,plain),/RESEARCH_TRIAL_INSTALLATION/);
 A.throws(()=>projectCatalog({...install,trials:[{...install.trials[0],executionMode:undefined}]},structuredTrials),/RESEARCH_TRIAL_INSTALLATION/);
 A.throws(()=>projectCatalog({...install,trials:[{...install.trials[0],recipeDecision:53}]},structuredTrials),/RESEARCH_TRIAL_INSTALLATION/);
 A.equal(task.executionMode,'practical');A.equal(task.recipeDecision,54);
 A.equal(cat.tasks.filter(t=>t.status==='implemented').length,1);
 const d=structuredTrials.descriptor(binding,17);
 A.throws(()=>plain.check(d,binding,{f:1,x:1}),/PRACTICAL_ATTEMPT/);
 A.throws(()=>structuredTrials.check({...d,practicalRevision:'wrong'},binding,{f:1,x:1}),/PRACTICAL_ATTEMPT/);
 A.throws(()=>rules.readPracticalRule({persist:{run_id:'run',revision:0}},{...binding,structured:d,requestId:'start',expectedSaveRevision:0},'launch',{...task,executionMode:undefined}),/PRACTICAL_RULE_UNAVAILABLE/);
});
test('native optics rack preserves original solutions, evaluates all settings and conserves energy',()=>{
 const seen=new Set();
 for(let seed=0;seed<64;seed++){
  const p=labs.generate(taskId,seed,false),d=structuredTrials.descriptor(binding,seed);seen.add(p.target);
  const prompt=structuredTrials.publicPrompt(d,binding);
  A.ok(prompt.description.includes(labs.goal(p)));A.equal(prompt.seed,undefined);
  for(let f=1;f<=4;f++)for(let x=1;x<=4;x++){
   const answer={f,x},raw=labs.check(p,answer),proof=pilot.execute(p,answer),r=structuredTrials.check(d,binding,answer);
   A.equal(proof.total,2);A.equal(r.success,raw.ok&&proof.passed);A.equal(r.valid,true);
   if(raw.ok){A.ok(proof.passed,JSON.stringify({seed,target:p.target,answer,proof}));A.equal(proof.received,2);}
  }
 }
 A.equal(seen.size,4);
});
test('paid native practical attempt through existing save and original Discovery, exact reservation, success, failure and replay',async()=>{
 const disc=Object.assign({},...await Promise.all(['research-launch','research-completion','save-adapter','registry','research-bridge'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave','advMin'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.geist[1]];
 s.hero.mats.staub=4;s.hero.mana=15;
 const runId=s.persist.run_id,i={...install,runId},catalog=projectCatalog(i,structuredTrials);
 const state={schemaVersion:1,ownerId:'hero',id:'discovery',revision:0,catalogRevision:c.revision,stage:'researching',draft:{kind:'core',title:'Licht',intent:'Fokussierung',primarySchoolId:'illu',schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
 const assignment={verified:true,ownerId:'hero',discoveryId:state.id,discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:catalog.revision,planId:'P1',complete:true,tasks:[{assignmentId:'A1',taskId,mentorId:lesson.leadMentorId,learningGoal:taskId+'-goal',effectId,required:true,purpose:'effect',researchRevision:1}]};
 const ports=g.spellcraftNativeWorkshopPorts(),seed=17,correct=labs.solve(labs.generate(taskId,seed,false))[0],wrong={...correct,f:correct.f%4+1};
 const mk=()=>createNativeWorkshopHost({enabled:true,game:{...ports.game,save:g.saveOriginal},discovery:disc,structuredTrials,openIsolated:ports.openIsolated,authenticate:async actorId=>({actorId}),authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readInstallation:async()=>i,readAssignment:async()=>assignment,
  allocateTrial:async(b,t)=>({verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,seed}),readRule:()=>{throw Error('PRACTICAL_MUST_USE_APPROVED_RULE');},readLessonHint:(id,n)=>lesson.hints[n-1]});
 const start=requestId=>({requestId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:state.id,planId:'P1',assignmentId:'A1'});
 const submit=(requestId,attemptId,answer)=>({requestId,attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer});
 const time=s.day*1440+s.min,heroXP=s.hero.xp,first=start('first'),a=await mk().openResearch('hero',first);
 A.equal(a.prompt.taskId,taskId);A.equal(s.hero.mats.staub,3);A.equal(s.day*1440+s.min,time+45);
 const reserved=s.spellcraft.workshop.attempts[a.attemptId].resourceReservation;
 A.deepEqual(reserved.recipe,{mana:4,materials:{staub:1}});A.equal(reserved.type,'optimization');
 A.deepEqual(await mk().openResearch('hero',first),a);
 const before=structuredClone(s);
 await A.rejects(mk().completeResearch('hero',submit('invalid',a.attemptId,{...correct,physicalProof:true})),/STRUCTURED_ANSWER_INVALID/);A.deepEqual(s,before);
 const fail=submit('wrong',a.attemptId,wrong),r=await mk().completeResearch('hero',fail);A.equal(r.success,false);A.equal(r.retryAllowed,false);
 A.equal(s.hero.mats.staub,3);A.equal(s.spellcraft.workshop.attempts[a.attemptId].resourceReservation.settlement.percent,100);
 A.equal((await mk().completeResearch('hero',fail)).replayed,true);
 // Native regeneration is authoritative; refill fixture mana explicitly if
 // the new attempt needs it, without introducing a second cost mechanism.
 if(s.hero.mana<4){const x=g.tx('test-fixture-refill',{kind:'test-fixture-refill'},()=>{s.hero.mana=15;return true;},{rev:s.persist.revision});A.equal(x.status,'ok');}
 const b=await mk().openResearch('hero',start('second'));A.notEqual(b.attemptId,a.attemptId);A.equal(s.hero.mats.staub,2);A.equal(s.day*1440+s.min,time+90);
 const q=submit('good',b.attemptId,correct);A.equal((await mk().completeResearch('hero',q)).success,true);A.equal(s.hero.mats.staub,2);A.equal(s.hero.xp,heroXP);
 A.equal(s.spellcraft.workshop.research.awards[taskId].xpHundredths,2400);A.equal(s.spellcraft.experimental,undefined);A.equal(s.combat,null);
 const record=s.spellcraft.workshop.attempts[b.attemptId].record;A.equal(record.effectId,effectId);A.equal(record.structured.practicalRevision,pilot.revision);
 A.equal((await mk().completeResearch('hero',q)).replayed,true);
 await g.flush();const saved=JSON.parse(await g.loadSave(1));A.equal(saved.spellcraft.workshop.attempts[b.attemptId].status,'completed');A.equal(saved.hero.mats.staub,2);
});
