'use strict';
// Decision 55: the last five magical application benches. Original #163
// model + canonical engine, approved decision-54 recipe through the existing
// native workshop reservation, existing save and original Discovery.
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2],arcana=models[0];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const masters=require('./practical-arcana-masters'),thermal=require('./practical-thermal'),transmutation=require('./practical-transmutation');
const policy=require('./practical-research-policy'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host');
const pilots=[...masters,thermal,transmutation],byId=Object.fromEntries(pilots.map(p=>[p.taskId,p]));
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,practical:pilots});
const trial='arcane-structured-v1';
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'final-applications',trials:pilots.map(p=>({verified:true,taskId:p.taskId,trial,modelRevision:structuredTrials.list().find(t=>t.taskId===p.taskId).modelRevision,sourceCommit,executionMode:'practical',practicalRevision:p.revision,recipeDecision:54}))};
const cat=projectCatalog(install,structuredTrials);
const lessons={...require(path.join(arc,'arcana/lessons')),'ALC-017':require(path.join(arc,'scene-data/alchemica'))['ALC-017'].lesson,'THE-010':require(path.join(arc,'scene-data/thermica'))['THE-010'].lesson};
const modelFor=id=>id.startsWith('ARC-')?arcana:labs;
const binding=(id,extra={})=>({actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId:id,learningGoal:id+'-goal',effectId:lessons[id].relatedEffectIds[0]??null,researchRevision:1,...extra});
function answers(id,p){
 const m=modelFor(id);
 if(id==='ARC-015')return p.centers.flatMap(center=>p.tiers.map(tier=>({center,tier})));
 if(id==='ARC-017')return [...m.solve(p),...p.resistances.filter((_,i)=>i%4===0).flatMap(resistance=>p.tickets.flatMap(tickets=>p.bounds.flatMap(immunity=>p.bounds.map(mastery=>({resistance,tickets,immunity,mastery})))))];
 if(id==='ARC-018')return [...m.solve(p),...p.choices.flatMap(target=>[0,1,7,p.totals.at(-1)].map(total=>({target,total})))];
 if(id==='THE-010')return [0,3,6,9,12,15,18,21,24].flatMap(fire=>[0,3,6,9,12].map(frost=>({fire,frost})));
 if(id==='ALC-017')return [0,1,2,3,4].flatMap(reaction=>[0,1,2,3,4].flatMap(replacement=>[0,1].map(identity=>({reaction,replacement,identity}))));
 throw Error(id);
}

test('decision 55: all 37 practical recipes classified, all 15 applications implemented, none pending',()=>{
 A.deepEqual(policy.pendingApplications,[]);A.equal(Object.keys(policy.engineStamps).length,15);
 for(const p of pilots){A.equal(policy.category(p.taskId),'application');A.equal(policy.practicalStamp(p.taskId),p.revision);}
 A.throws(()=>projectCatalog(install,plain),/RESEARCH_TRIAL_INSTALLATION/);
 for(const p of pilots){const t=cat.tasks.find(t=>t.id===p.taskId);A.equal(t.status,'implemented');A.equal(t.executionMode,'practical');A.equal(t.practicalRevision,p.revision);}
});

for(const pilot of pilots)test(pilot.taskId+' original assessment and isolated canonical engine agree on every legal setting; success needs both',()=>{
 const id=pilot.taskId,m=modelFor(id),b=binding(id),seeds=id==='ARC-018'?16:24;
 let passes=0,fails=0;
 for(let seed=0;seed<seeds;seed++){
  const p=m.generate(id,seed,false),d=structuredTrials.descriptor(b,seed),prompt=structuredTrials.publicPrompt(d,b);
  A.equal(prompt.taskId,id);A.equal(prompt.seed,undefined);A.ok(typeof prompt.description==='string'&&prompt.description.length>20);
  A.ok(!JSON.stringify(prompt).includes('solve'));
  for(const a of answers(id,p)){
   const raw=m.check(p,a);if(!raw.valid&&raw.valid!==undefined)continue;
   const v=pilot.execute(structuredClone(p),structuredClone(a));
   A.equal(v.revision,pilot.revision);A.equal(v.authorizing,false);A.equal(typeof v.passed,'boolean');
   // The engine never accepts what the original model rejects for the
   // geometric/physical part; the original model stays the assessment.
   if(raw.ok)A.equal(v.passed,true,id+' engine must confirm every original solution '+JSON.stringify(a));
   A.deepEqual(structuredTrials.check(d,b,a),{valid:true,success:raw.ok&&v.passed});
   raw.ok&&v.passed?passes++:fails++;
  }
  for(const a of m.solve(p))A.deepEqual(structuredTrials.check(d,b,a),{valid:true,success:true});
  A.deepEqual(structuredTrials.check(d,b,{...m.solve(p)[0],grant:true}),{valid:false,success:false});
 }
 A.ok(passes>0&&fails>0);
});

test('ARC-015 lesson tier is never a native rank; ARC-017 measured 25/100; ARC-018 rounding recorded; THE-010 overheat is steam; ALC-017 keeps identity',()=>{
 const p15=arcana.generate('ARC-015',3,false),s15=arcana.solve(p15)[0];
 for(const tier of p15.tiers){const v=byId['ARC-015'].execute(p15,{...s15,tier});A.equal(v.instrumentRank,3);A.equal(v.passed,true);}
 const v17=byId['ARC-017'].execute(arcana.generate('ARC-017',0,false),arcana.solve(arcana.generate('ARC-017',0,false))[0]);A.equal(v17.protectedCount,25);
 const p10=labs.generate('THE-010',0,false);
 const over=thermal.execute(p10,{fire:24,frost:0});A.equal(over.passed,p10.initial===0&&p10.target===4);A.equal(over.steam,p10.initial);
 const frozen=thermal.execute(p10,{fire:0,frost:12});A.equal(frozen.frostWithoutWater,Math.max(0,12-p10.initial));
 const p17=labs.generate('ALC-017',2,false),s17=labs.solve(p17)[0];
 A.equal(transmutation.execute(p17,s17).repaired,true);
 const replace=transmutation.execute(p17,{...s17,identity:0});A.equal(replace.passed,false);A.equal(replace.reason,'identity-not-preserved');
 A.equal(transmutation.execute(p17,{...s17,replacement:(s17.replacement%3)+1}).passed,false);
});

const nativeSetups={
 'ARC-015':{present:'bann',mats:{staub:10},mana:40},
 'ARC-017':{present:'bann',mats:{tinte:12},mana:5},
 'ARC-018':{present:'bann',mats:{tinte:12},mana:5},
 'ALC-017':{present:'bann',mats:{staub:10,erz:6},mana:40},
 'THE-010':{present:'elementar',mats:{ess_feuer:4,ess_frost:4},mana:40}
};
for(const pilot of pilots)test(pilot.taskId+' paid native attempt: decision 54 reservation, failure quota, success, replay and existing save',async()=>{
 const taskId=pilot.taskId,setup=nativeSetups[taskId],lesson=lessons[taskId],m=modelFor(taskId),q=rules.practicalRequirement(taskId);
 const disc=Object.assign({},...await Promise.all(['research-launch','research-completion','save-adapter','registry','research-bridge'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave','advMin'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ[setup.present][1]];
 Object.assign(s.hero.mats,setup.mats);s.hero.mana=setup.mana;s.hero.maxMana=Math.max(s.hero.maxMana??0,setup.mana);
 const runId=s.persist.run_id,i={...install,runId},catalog=projectCatalog(i,structuredTrials),entry=catalog.tasks.find(t=>t.id===taskId);
 const effectId=entry.researchKind==='foundation'?null:lesson.relatedEffectIds[0];
 const state={schemaVersion:1,ownerId:'hero',id:'discovery',revision:0,catalogRevision:c.revision,stage:'researching',draft:{kind:'core',title:'Anwendung',intent:'Prüfstand',primarySchoolId:c.snapshot().schools.find(x=>x.mentorIds.includes(lesson.leadMentorId)).id,schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
 const assignment={verified:true,ownerId:'hero',discoveryId:state.id,discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:catalog.revision,planId:'P1',complete:true,tasks:[{assignmentId:'A1',taskId,mentorId:lesson.leadMentorId,learningGoal:taskId+'-goal',effectId,required:true,purpose:effectId?'effect':'principle',researchRevision:1}]};
 const ports=g.spellcraftNativeWorkshopPorts(),seed=11,p=m.generate(taskId,seed,false),correct=m.solve(p)[0];
 const wrong=answers(taskId,p).find(a=>!(m.check(p,a).ok&&pilot.execute(structuredClone(p),structuredClone(a)).passed));A.ok(wrong);
 const mk=()=>createNativeWorkshopHost({enabled:true,game:{...ports.game,save:g.saveOriginal},discovery:disc,structuredTrials,openIsolated:ports.openIsolated,authenticate:async actorId=>({actorId}),authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readInstallation:async()=>i,readAssignment:async()=>assignment,
  allocateTrial:async(b,t)=>({verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,seed}),readRule:()=>{throw Error('PRACTICAL_MUST_USE_APPROVED_RULE');},readLessonHint:(id,n)=>lesson.hints[n-1]});
 const start=requestId=>({requestId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:state.id,planId:'P1',assignmentId:'A1'});
 const submit=(requestId,attemptId,answer)=>({requestId,attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer});
 const mats=()=>Object.fromEntries(Object.keys(q.recipe.materials).map(k=>[k,s.hero.mats[k]]));
 const time=s.day*1440+s.min,heroXP=s.hero.xp,before=mats(),mana0=s.hero.mana;
 const first=start('first'),a=await mk().openResearch('hero',first);
 A.equal(a.prompt.taskId,taskId);A.equal(s.day*1440+s.min,time+q.minutes);
 for(const [k,n] of Object.entries(q.recipe.materials))A.equal(s.hero.mats[k],before[k]-n);
 A.equal(s.hero.mana,mana0-q.recipe.mana);
 const reserved=s.spellcraft.workshop.attempts[a.attemptId].resourceReservation;A.deepEqual(reserved.recipe,q.recipe);A.equal(reserved.type,q.type);
 A.deepEqual(await mk().openResearch('hero',first),a);
 const snapshot=structuredClone(s);
 await A.rejects(mk().completeResearch('hero',submit('invalid',a.attemptId,{...correct,grant:true})),/STRUCTURED_ANSWER_INVALID/);A.deepEqual(s,snapshot);
 const fail=submit('wrong',a.attemptId,wrong),r=await mk().completeResearch('hero',fail);A.equal(r.success,false);A.equal(r.retryAllowed,false);
 A.equal(s.spellcraft.workshop.attempts[a.attemptId].resourceReservation.settlement.percent,q.failurePercent);
 for(const [k,n] of Object.entries(q.recipe.materials))A.equal(s.hero.mats[k],before[k]-Math.floor(n*q.failurePercent/100));
 A.equal((await mk().completeResearch('hero',fail)).replayed,true);
 const mid=mats();s.hero.mana=Math.max(s.hero.mana,q.recipe.mana);
 const b=await mk().openResearch('hero',start('second'));A.notEqual(b.attemptId,a.attemptId);A.equal(s.day*1440+s.min,time+2*q.minutes);
 const good=submit('good',b.attemptId,correct);A.equal((await mk().completeResearch('hero',good)).success,true);
 for(const [k,n] of Object.entries(q.recipe.materials))A.equal(s.hero.mats[k],mid[k]-n);
 A.equal(s.hero.xp,heroXP);A.ok(s.spellcraft.workshop.research.awards[taskId].xpHundredths>0);A.equal(s.spellcraft.experimental,undefined);A.equal(s.combat,null);
 const record=s.spellcraft.workshop.attempts[b.attemptId].record;A.equal(record.structured.practicalRevision,pilot.revision);A.equal(record.effectId,effectId);
 A.equal((await mk().completeResearch('hero',good)).replayed,true);
 await g.flush();const saved=JSON.parse(await g.loadSave(1));A.equal(saved.spellcraft.workshop.attempts[b.attemptId].status,'completed');
 for(const k of Object.keys(q.recipe.materials))A.equal(saved.hero.mats[k],s.hero.mats[k]);
});
