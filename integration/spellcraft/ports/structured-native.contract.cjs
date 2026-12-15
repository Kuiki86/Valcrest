'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');
A.match(sourceCommit??'',/^[a-f0-9]{40}$/);execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const load=p=>require(path.join(arc,p)),model=load('arcana/model'),mechanica=load('mechanica/model'),labs=load('labs/core');
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])load('labs/'+n);
const lessons=load('arcana/lessons'),taskId='ARC-004',trial='arcane-structured-v1',c=require('./catalog'),design=require('./research-index').designSnapshot();
const structuredTrials=require('./arcane-structured-research').createStructuredResearch({sourceCommit,design,catalogRevision:c.revision,models:[model,mechanica,labs]});
const rule=require('./research-rules').createStructuredSimulationRules(),{projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host');
const entry=structuredTrials.list().find(x=>x.taskId===taskId);
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'structured-pilot',trials:[{verified:true,taskId,trial,modelRevision:entry.modelRevision,sourceCommit}]};
test('120 models retain strict per-task cost/goal/prompt readiness; exactly one pilot qualifies',()=>{
 A.throws(()=>projectCatalog(install),/RESEARCH_TRIAL_INSTALLATION/);
 const cat=projectCatalog(install,structuredTrials),t=cat.tasks.find(x=>x.id===taskId);
 A.equal(t.status,'implemented');A.equal(t.researchKind,'foundation');A.deepEqual(t.effectIds,[]);
 A.equal(cat.tasks.filter(x=>x.status==='implemented').length,1);A.equal(cat.complete,false);
 A.equal(rule.quote(taskId).minutes,30);A.equal(rule.quote(taskId).baseXP,10);A.deepEqual(rule.quote(taskId).materials,{});
 for(const row of structuredTrials.list().filter(x=>x.taskId!==taskId)){
  A.equal(rule.quote(row.taskId).status,'planned-unimplemented');
  A.throws(()=>projectCatalog({...install,trials:[{verified:true,taskId:row.taskId,trial,modelRevision:row.modelRevision,sourceCommit}]},structuredTrials),/RESEARCH_TRIAL_INSTALLATION/);
 }
 A.throws(()=>projectCatalog({...install,trials:[{...install.trials[0],sourceCommit:'a'.repeat(40)}]},structuredTrials),/RESEARCH_TRIAL_INSTALLATION/);
});
test('effectless structured pilot through real native game tx, original Discovery completion, time, XP, hints, replay and reload',async()=>{
 const disc=Object.assign({},...await Promise.all(['research-launch','research-completion','save-adapter','registry','research-bridge'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave','vcSaveBaseline','lkey'],{storage:(()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};})()});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.bann[1]];
 const runId=s.persist.run_id,i={...install,runId},cat=projectCatalog(i,structuredTrials);
 const state={schemaVersion:1,ownerId:'hero',id:'discovery',revision:0,catalogRevision:c.revision,stage:'researching',draft:{kind:'core',title:'Phase',intent:'Lehrwellen',primarySchoolId:'runen',schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
 const assignment={verified:true,ownerId:'hero',discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',complete:true,tasks:[{assignmentId:'A1',taskId,mentorId:lessons[taskId].leadMentorId,learningGoal:taskId+'-goal',effectId:null,required:true,purpose:'principle',researchRevision:1}]};
 const ports=g.spellcraftNativeWorkshopPorts(),seed=123;
 const mk=()=>createNativeWorkshopHost({enabled:true,game:{...ports.game,save:g.saveOriginal},discovery:disc,structuredTrials,openIsolated:ports.openIsolated,authenticate:async actorId=>({actorId}),authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readInstallation:async()=>i,readAssignment:async()=>assignment,
  allocateTrial:async(b,t)=>({verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,seed}),readRule:rule.readRule,readLessonHint:(id,n)=>lessons[id].hints[n-1]});
 const minute=s.day*1440+s.min,baseXP=s.hero.xp,mats=structuredClone(s.hero.mats);
 const q={requestId:'launch1',expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:state.id,planId:'P1',assignmentId:'A1'};
 const first=await mk().openResearch('hero',q);
 A.equal(first.trial,trial);A.equal(first.prompt.taskId,taskId);A.equal(first.prompt.controls[0].key,'angle');A.ok(!Object.hasOwn(first.prompt,'seed')&&!Object.hasOwn(first.prompt,'binding'));
 A.equal(s.day*1440+s.min,minute+30);A.deepEqual(s.hero.mats,mats);A.equal(s.hero.xp,baseXP);
 const correct=model.solve(model.generate(taskId,seed,false))[0],wrong={angle:(correct.angle+45)%360};
 const answer=(requestId,value)=>({requestId,attemptId:first.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer:value});
 const before=structuredClone(s);
 await A.rejects(mk().completeResearch('hero',answer('invalid',{...correct,seed})),/STRUCTURED_ANSWER_INVALID/);A.deepEqual(s,before);
 A.equal((await mk().completeResearch('hero',answer('wrong',wrong))).success,false);A.equal(s.hero.xp,baseXP);
 const resume=await mk().openResearch('hero',{...q,requestId:'resume',expectedSaveRevision:s.persist.revision});A.deepEqual(resume,first);A.equal(s.day*1440+s.min,minute+30);
 const hint=await mk().helpResearch('hero',{requestId:'hint1',attemptId:first.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,level:1});
 A.equal(hint.dialogue.text,lessons[taskId].hints[0]);
 const good=answer('good',correct),done=await mk().completeResearch('hero',good);A.equal(done.success,true);A.equal(s.hero.xp,baseXP);
 A.equal(s.spellcraft.workshop.research.awards[taskId].xpHundredths,1100);
 A.equal(s.spellcraft.workshop.attempts[first.attemptId].record.effectId,null);
 A.equal(s.spellcraft.experimental,undefined);A.equal(s.hero.xp,baseXP);A.deepEqual(s.hero.mats,mats);
 A.equal((await mk().completeResearch('hero',good)).replayed,true);A.equal(s.persist.ledger.length,4);
 await g.flush();const saved=JSON.parse(await g.loadSave(1));A.equal(saved.spellcraft.workshop.attempts[first.attemptId].status,'completed');A.equal(saved.spellcraft.workshop.research.awards[taskId].xpHundredths,1100);
});
