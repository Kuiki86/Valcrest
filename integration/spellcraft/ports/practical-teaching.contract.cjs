'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));



const policy=require('./practical-research-policy'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source');
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,teachingPractical:policy.teachingIds});
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'teaching-practical-v1',trials:policy.teachingIds.map(taskId=>({verified:true,taskId,trial:'arcane-structured-v1',modelRevision:structuredTrials.list().find(t=>t.taskId===taskId).modelRevision,sourceCommit,executionMode:'practical',practicalRevision:policy.teachingRevision,recipeDecision:54}))};
const cat=projectCatalog(install,structuredTrials),taskFor=id=>design.tasks.find(t=>t.id===id);
const bindingFor=(id,runId='run',catalog=cat)=>({actorId:'hero',runId,epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:catalog.revision,planId:'P1',assignmentId:'A1',taskId:id,learningGoal:id+'-goal',effectId:taskFor(id).relatedEffectIds[0]??null,researchRevision:1});
test('decision 55 classifies exactly 37 recipes, no overlapping modes or automatic installation',()=>{
 const approved=require('./approved-practical-recipes.json').recipes.map(r=>r.taskId).sort();
 A.deepEqual([...policy.teachingIds,...Object.keys(policy.engineStamps),...policy.pendingApplications].sort(),approved);
 A.equal(policy.teachingIds.length,22);A.equal(Object.keys(policy.engineStamps).length,15);A.equal(policy.pendingApplications.length,0);
 A.equal(cat.tasks.filter(t=>t.status==='implemented').length,22);
 A.throws(()=>projectCatalog(install,plain),/RESEARCH_TRIAL_INSTALLATION/);
 A.throws(()=>create({sourceCommit,design,catalogRevision:c.revision,models,teachingPractical:['ARC-017']}),/TEACHING_PRACTICAL_ADAPTER/);
 A.throws(()=>create({sourceCommit,design,catalogRevision:c.revision,models,practical:[{taskId:'ALC-004',revision:policy.teachingRevision,execute:()=>({passed:true})}]}),/PRACTICAL_ADAPTER/);
 for(const id of policy.pendingApplications)A.equal(cat.tasks.find(t=>t.id===id).status,'catalogued');
});
for(const id of policy.teachingIds)test(id+' original paid teaching model, exact cost, bound seed and no native effect assertion',()=>{
 const m=models.find(m=>m.ids.includes(id)),b=bindingFor(id),entry=cat.tasks.find(t=>t.id===id),q=rules.practicalRequirement(id);
 A.equal(entry.practicalRevision,policy.teachingRevision);
 for(let seed=0;seed<8;seed++){
  const p=m.generate(id,seed,false),d=structuredTrials.descriptor(b,seed),prompt=structuredTrials.publicPrompt(d,b),answers=m.solve(p);
  A.ok(answers.length);A.equal(prompt.assessmentKind,'teaching');A.equal(prompt.description,m.goal(p));A.equal(prompt.seed,undefined);
  for(const a of answers){A.ok(m.check(p,a).ok);A.deepEqual(structuredTrials.check(d,b,a),{valid:true,success:true});}
  A.deepEqual(structuredTrials.check(d,b,{...answers[0],nativeEffect:true}),{valid:false,success:false});
  A.throws(()=>plain.check(d,b,answers[0]),/PRACTICAL_ATTEMPT/);
  const base={persist:{run_id:'run',revision:0}},order={...b,structured:d,requestId:'start',expectedSaveRevision:0};
  const launch=rules.readPracticalRule(base,order,'launch',entry);
  A.deepEqual({mana:launch.mana,materials:launch.materials},q.recipe);A.equal(launch.minutes,q.minutes);A.equal(launch.xp,0);
  A.equal(rules.readPracticalRule(base,order,'complete-success',entry).researchXP,q.baseXP);
 }
});
test('paid original ALC-004 through actual native save: no output object, spell or extra cost',async()=>{
 const disc=Object.assign({},...await Promise.all(['research-launch','research-completion','save-adapter','registry','research-bridge'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.bann[1]];
 s.hero.mats.kraeuter=10;
 const id='ALC-004',lesson=require(path.join(arc,'scene-data/alchemica'))[id].lesson,runId=s.persist.run_id,i={...install,runId},catalog=projectCatalog(i,structuredTrials),b=bindingFor(id,runId,catalog);
 const state={schemaVersion:1,ownerId:'hero',id:'discovery',revision:0,catalogRevision:c.revision,stage:'researching',draft:{kind:'core',title:'Lehrlösung',intent:'Lehrprobe',primarySchoolId:'runen',schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
 const assignment={verified:true,ownerId:'hero',discoveryId:state.id,discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:catalog.revision,planId:'P1',complete:true,tasks:[{assignmentId:'A1',taskId:id,mentorId:lesson.leadMentorId,learningGoal:b.learningGoal,effectId:null,required:true,purpose:'principle',researchRevision:1}]};
 const ports=g.spellcraftNativeWorkshopPorts(),seed=17,correct=labs.solve(labs.generate(id,seed,false))[0],q=rules.practicalRequirement(id);
 const api=require('./native-workshop-host').createNativeWorkshopHost({enabled:true,game:{...ports.game,save:g.saveOriginal},discovery:disc,structuredTrials,openIsolated:ports.openIsolated,authenticate:async actorId=>({actorId}),authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readInstallation:async()=>i,readAssignment:async()=>assignment,
  allocateTrial:async(b,t)=>({verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,seed}),readRule:()=>{throw Error('MUST_USE_APPROVED_RULE');},readLessonHint:(id,n)=>lesson.hints[n-1]});
 const before=structuredClone(s.inv),xp=s.hero.xp,time=s.day*1440+s.min,start={requestId:'start',expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:state.id,planId:'P1',assignmentId:'A1'};
 const a=await api.openResearch('hero',start);A.equal(a.prompt.assessmentKind,'teaching');A.equal(s.hero.mats.kraeuter,9);A.equal(s.day*1440+s.min,time+q.minutes);
 A.deepEqual(await api.openResearch('hero',start),a);
 const finish={requestId:'finish',expectedRunId:runId,expectedSaveRevision:s.persist.revision,attemptId:a.attemptId,answer:correct};
 A.equal((await api.completeResearch('hero',finish)).success,true);A.equal(s.hero.mats.kraeuter,9);A.equal(s.hero.xp,xp);
 // The native save normalizes derived inventory geometry on first tx.
 // Preserve every item, bag and row; only those two derived fields may appear.
 A.deepEqual(s.inv,{...before,capacity:before.capacity??20,cols:before.cols??5});
 A.equal(s.spellcraft.workshop.research.awards[id].xpHundredths,q.baseXP*120);A.equal(s.spellcraft.experimental,undefined);A.equal(s.combat,null);
 A.equal((await api.completeResearch('hero',finish)).replayed,true);await g.flush();
 const saved=JSON.parse(await g.loadSave(1));A.equal(saved.hero.mats.kraeuter,9);A.equal(saved.spellcraft.workshop.attempts[a.attemptId].status,'completed');
});
