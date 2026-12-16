'use strict';
// Decision 53 B / 55: all 83 original virtual #163 teaching models become
// installable research attempts (time + research XP, no mana or material).
// Together with the 37 practical variants this covers all 120 structured
// tasks; the three scalar references stay on their own solver path.
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');
A.match(sourceCommit??'',/^[a-f0-9]{40}$/);require('./arcane-source-pin.cjs').assertApprovedSource(root,sourceCommit);
const load=p=>require(path.join(arc,p)),models=[load('arcana/model'),load('mechanica/model'),load('labs/core')];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])load('labs/'+n);
const c=require('./catalog'),design=require('./research-index').designSnapshot(),rules=require('./research-rules'),policy=require('./practical-research-policy');
const {projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host'),{loadLessonContent}=require('./arcane-reference-content.cjs');
const content=loadLessonContent(),lessons=id=>content.lessons[id];
const practical=[...require('./practical-arcana-applications'),...require('./practical-arcana-masters'),require('./practical-thermal'),require('./practical-transmutation'),
 require('./practical-master-connection'),require('./practical-reconstruction'),require('./practical-rune-bench'),require('./practical-optics'),require('./practical-optics-chamber'),...require('./practical-hextech')].flat();
const create=require('./arcane-structured-research').createStructuredResearch;
const full=create({sourceCommit,design,catalogRevision:c.revision,models,practical,teachingPractical:policy.teachingIds,lessons});
const pilot=create({sourceCommit,design,catalogRevision:c.revision,models});
const scalar=['MEC-001','OPT-001','ELE-006'],trial='arcane-structured-v1';
const virtual=full.virtualTaskIds(),simulation=rules.createStructuredSimulationRules(virtual);
const install=s=>({verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'all-structured',
 trials:s.list().map(t=>({verified:true,taskId:t.taskId,trial,modelRevision:t.modelRevision,sourceCommit:t.sourceCommit,...(t.executionMode==='practical'?{executionMode:'practical',practicalRevision:t.practicalRevision,recipeDecision:54}:{})}))});

test('approved #163 source covers models, lessons, curriculum, lab page and every lab script',()=>{
 const pin=require('./arcane-source-pin.cjs'),paths=pin.approvedPaths(root),b='integration/arcane-research/core/';
 for(const p of ['arcana','mechanica','labs','scene-data','core-reference.js','curriculum.js','index.html','labs/presenter.js','labs/interactive.js','labs/deep/attach.js'])A.ok(paths.includes(b+p),p);
 // Executed lab scripts stay pinned even under visuals/; images and #163 host adapters do not.
 A.ok(!paths.some(p=>p.startsWith(b+'host')));A.deepEqual(paths.filter(p=>p.startsWith(b+'visuals')).sort(),[b+'visuals/manifest.js',b+'visuals/runtime.js']);
 // A changed model file must be rejected against the pin.
 const f=path.join(root,b,'labs/thermica.js'),src=require('node:fs').readFileSync(f,'utf8');
 try{require('node:fs').writeFileSync(f,src+'\n// drift\n');A.throws(()=>pin.assertApprovedSource(root,sourceCommit));}finally{require('node:fs').writeFileSync(f,src);}
 pin.assertApprovedSource(root,sourceCommit);
});
test('release pin file equals the CI-pinned Arcane Research source',()=>{
 A.equal(require('node:fs').readFileSync(path.join(__dirname,'ARCANE_RESEARCH_PIN'),'utf8').trim(),sourceCommit);
});
test('content: 123 attempt-safe lesson rows from the pinned source, no demo or lecture answer in a prompt',()=>{
 A.equal(content.sourceCommit,sourceCommit);A.equal(Object.keys(content.lessons).length,123);
 for(const [id,l] of Object.entries(content.lessons)){
  A.equal(l.taskId,id);A.equal(l.hints.length,3);A.ok(Object.isFrozen(l));
  for(const k of ['demo','intro','theory','book','gameDesign'])A.equal(Object.hasOwn(l,k),false,id+':'+k);
 }
});

test('coverage: 83 virtual + 37 practical = 120 structured tasks installable, disjoint, references separate',()=>{
 A.equal(virtual.length,83);A.equal(full.list().length,120);
 const practicalIds=full.list().filter(t=>t.executionMode==='practical').map(t=>t.taskId);
 A.equal(practicalIds.length,37);A.equal(new Set([...virtual,...practicalIds]).size,120);
 for(const id of virtual){A.equal(policy.category(id),null);A.ok(!scalar.includes(id));}
 const cat=projectCatalog(install(full),full);
 A.equal(cat.tasks.filter(t=>t.status==='implemented').length,120);A.equal(cat.complete,false);
 for(const id of scalar)A.equal(cat.tasks.find(t=>t.id===id).status,'prototype');
 // Without lessons the earlier single pilot boundary is unchanged.
 A.deepEqual(pilot.virtualTaskIds(),['ARC-004']);
 A.throws(()=>projectCatalog(install(full),pilot),/RESEARCH_TRIAL_INSTALLATION/);
 A.throws(()=>rules.createStructuredSimulationRules(['ALC-004']),/STRUCTURED_SIMULATION_SET/);
 A.throws(()=>rules.createStructuredSimulationRules(['MEC-001']),/STRUCTURED_SIMULATION_SET/);
});

test('decision 53 B rule for every virtual task: level time and XP, no mana, no materials, no hero XP',()=>{
 const levels={1:[30,10],2:[45,20],3:[60,30],4:[90,45],5:[120,60]};
 for(const id of virtual){
  const q=simulation.quote(id),t=design.tasks.find(t=>t.id===id);
  A.equal(q.status,'structured-simulation-rule');A.equal(q.mana,0);A.deepEqual(q.materials,{});
  A.deepEqual([q.minutes,q.baseXP],levels[t.level]);A.ok(['theory','measurement','simulation'].includes(q.type));
  A.equal(rules.resourcePolicy(q.type).failurePercent,0);
 }
 for(const id of [...policy.teachingIds,...Object.keys(policy.engineStamps)])A.equal(simulation.quote(id).status,'planned-unimplemented');
});

test('every virtual prompt: original statement, legal controls, no seed or solution; every source solution accepted',()=>{
 const cat=projectCatalog(install(full),full);
 for(const id of virtual){
  const t=cat.tasks.find(t=>t.id===id),b={actorId:'hero',runId:'run',epoch:0,discoveryId:'d',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId:id,learningGoal:id+'-goal',effectId:t.effectIds[0]??null,researchRevision:1};
  const m=models.find(m=>m.ids.includes(id));
  for(const seed of [0,7,41]){
   const d=full.descriptor(b,seed),p=full.publicPrompt(d,b),spec=m.generate(id,seed,false);
   A.equal(p.taskId,id);A.ok(p.description.trim().length>10);A.equal(p.seed,undefined);A.ok(p.controls.length>0);
   if(id!=='ARC-004'){A.equal(p.title,lessons(id).name);A.equal(p.assessmentKind,'model');}
   for(const a of m.solve(spec).slice(0,4))A.deepEqual(full.check(d,b,a),{valid:true,success:true});
   A.deepEqual(full.check(d,b,{...m.solve(spec)[0],grant:true}),{valid:false,success:false});
  }
 }
});

const sample=['ARC-001','MEC-003','ELE-001','OPT-002','ALC-001','THE-001','MAT-001','VIT-001'].filter(id=>virtual.includes(id));
test('free native attempts in all disciplines: time once, no cost, original help texts, research XP, replay, save',async()=>{
 A.ok(sample.length>=6);let ran=0;
 const disc=Object.assign({},...await Promise.all(['research-launch','research-completion','save-adapter','registry','research-bridge'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
 for(const taskId of sample){
  const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
  const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','KRAFTSCHULE','saveOriginal:save','flush','loadSave','advMin','kraftOpen','canKraft'],{storage});
  g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
  const l=lessons(taskId),src=require('./native-research-access');
  const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;
  const names=src.nativeName({SUBJ:g.SUBJ,KRAFTSCHULE:g.KRAFTSCHULE},l.leadMentorId);
  if(!names.length||l.leadMentorId==='npc_mutter-wispel')continue;
  s.present=[names[0]];
  const runId=s.persist.run_id,i={...install(full),runId},cat=projectCatalog(i,full),entry=cat.tasks.find(t=>t.id===taskId),effectId=entry.effectIds[0]??null;
  const school=c.snapshot().schools.find(x=>x.mentorIds.includes(l.leadMentorId));
  const state={schemaVersion:1,ownerId:'hero',id:'discovery',revision:0,catalogRevision:c.revision,stage:'researching',draft:{kind:'core',title:'Studie',intent:'Lehrmodell',primarySchoolId:school.id,schoolKind:'magic'}};
  s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
  const assignment={verified:true,ownerId:'hero',discoveryId:state.id,discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',complete:true,tasks:[{assignmentId:'A1',taskId,mentorId:l.leadMentorId,learningGoal:taskId+'-goal',effectId,required:true,purpose:effectId?'effect':'principle',researchRevision:1}]};
  const ports=g.spellcraftNativeWorkshopPorts(),seed=5,m=models.find(m=>m.ids.includes(taskId)),spec=m.generate(taskId,seed,false),good=m.solve(spec)[0];
  const mk=()=>createNativeWorkshopHost({enabled:true,game:{...ports.game,save:g.saveOriginal},discovery:disc,structuredTrials:full,openIsolated:ports.openIsolated,
   authenticate:async actorId=>({actorId}),authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readInstallation:async()=>i,readAssignment:async()=>assignment,
   allocateTrial:async(b,t)=>({verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,seed}),readRule:simulation.readRule,readLessonHint:(id,n)=>lessons(id).hints[n-1]});
  const minute=s.day*1440+s.min,mats=structuredClone(s.hero.mats),mana=s.hero.mana,xp=s.hero.xp;
  const q={requestId:'launch',expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:state.id,planId:'P1',assignmentId:'A1'};
  const a=await mk().openResearch('hero',q);
  A.equal(a.prompt.taskId,taskId);A.equal(s.day*1440+s.min-minute,simulation.quote(taskId).minutes);A.deepEqual(s.hero.mats,mats);A.equal(s.hero.mana,mana);
  A.deepEqual(await mk().openResearch('hero',q),a);A.equal(s.day*1440+s.min-minute,simulation.quote(taskId).minutes);
  const h=await mk().helpResearch('hero',{requestId:'help1',attemptId:a.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,level:1});
  A.equal(h.dialogue.text,l.hints[0]);
  const done=await mk().completeResearch('hero',{requestId:'done',attemptId:a.attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer:good});
  A.equal(done.success,true);A.equal(s.hero.xp,xp);A.deepEqual(s.hero.mats,mats);
  A.equal(s.spellcraft.workshop.research.awards[taskId].xpHundredths,simulation.quote(taskId).baseXP*110);
  await g.flush();const saved=JSON.parse(await g.loadSave(1));A.equal(saved.spellcraft.workshop.attempts[a.attemptId].status,'completed');ran++;
 }
 A.ok(ran>=6,'native sample ran '+ran);
});
