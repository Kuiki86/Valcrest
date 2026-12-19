'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {load}=require(path.join(root,'tests/helpers/host.cjs')),matrix=require('./research-resource-design.json'),rules=require('./research-rules');
const c=require('./catalog'),{planReservation}=require('./research-reservations'),cp=structuredClone;
test('all 123 individual resource assignments match exact original source; native material IDs and proposals remain non-authorizing',()=>{
 A.equal(matrix.sourceCommit,sourceCommit);A.equal(matrix.decision,53);A.equal(matrix.rows.length,123);
 const canonical=require('../Valcrest_Research_1.5/catalog.json'),g=load(['MATS']);
 A.deepEqual(matrix.rows.map(r=>r.taskId).sort(),canonical.map(r=>r.id).sort());
 let practical=0;
 for(const row of matrix.rows){
  const source=require(path.join(root,row.sourcePath)),lesson=source[row.taskId]?.lesson??source[row.taskId];
  if(row.taskId==='MEC-009'){
   // The immutable resource decision remains pinned to the original lesson.
   const old=require('node:child_process').execFileSync('git',['show',matrix.sourceCommit+':'+row.sourcePath],{cwd:root,encoding:'utf8'}),ctx={module:{exports:{}}};
   require('node:vm').runInNewContext(old,ctx);const historical=ctx.module.exports[row.taskId];
   A.equal(row.sourceLimit,(historical.lesson??historical).limit);
   A.match(lesson.limit,/Eindimensionale reibungsfreie Lehrschienen.*vier Prüfstände.*Kein tatsächlicher Kampfimpuls/);
  }else A.equal(row.sourceLimit,lesson.limit);
  A.equal(row.name,lesson.name);
  A.equal(rules.resourcePolicy(row.modelResourceType).successPercent,0);
  A.deepEqual(row.recipe,{mana:0,materials:{}});
  A.deepEqual(rules.resourceRequirement(row.taskId),{...row,sourceCommit,decision:53,authorizing:false});
  if(row.practicalProposal){
   const p=row.practicalProposal;practical++;A.equal(p.status,'design-proposal-uninstalled');A.equal(rules.resourcePolicy(p.type).successPercent,100);
   for(const k of Object.keys(p.recipe.materials))A.ok(Object.hasOwn(g.MATS,k),k);
   A.equal(rules.splitResearchResources(p.type,p.recipe,'success').consumed.mana,p.recipe.mana);
  }
 }
 A.equal(practical,37);
});
const model=require(path.join(arc,'arcana/model')),mechanica=require(path.join(arc,'mechanica/model')),labs=require(path.join(arc,'labs/core'));
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const lessons=require(path.join(arc,'arcana/lessons')),taskId='ARC-004',trial='arcane-structured-v1',design=require('./research-index').designSnapshot();
const structuredTrials=require('./arcane-structured-research').createStructuredResearch({sourceCommit,design,catalogRevision:c.revision,models:[model,mechanica,labs]});
const rule=rules.createStructuredSimulationRules(),{projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host');
const entry=structuredTrials.list().find(x=>x.taskId===taskId),seed=123;
const correct=model.solve(model.generate(taskId,seed,false))[0],wrong={angle:(correct.angle+45)%360};
async function fixture(type,recipe){
 const disc=Object.assign({},...await Promise.all(['research-launch','research-completion','save-adapter','registry','research-bridge'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const names=['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','saveOriginal:save','flush','loadSave','vcSaveBaseline','lkey'];
 function fresh(){const g=load(names,{storage});g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;return g;}
 let g=fresh(),s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.bann[1]];
 s.hero.mats.teile=20;s.hero.mats.erz=20;s.hero.mats.tinte=20;s.hero.mats.kraeuter=20;
 const runId=s.persist.run_id,installation={verified:true,ownerId:'hero',runId,epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'escrow-test',trials:[{verified:true,taskId,trial,modelRevision:entry.modelRevision,sourceCommit}]},cat=projectCatalog(installation,structuredTrials);
 const state={schemaVersion:1,ownerId:'hero',id:'discovery',revision:0,catalogRevision:c.revision,stage:'researching',draft:{kind:'core',title:'Phase',intent:'Lehrwellen',primarySchoolId:'runen',schoolKind:'magic'}};
 s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
 const assignment={verified:true,ownerId:'hero',discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',complete:true,tasks:[{assignmentId:'A1',taskId,mentorId:lessons[taskId].leadMentorId,learningGoal:taskId+'-goal',effectId:null,required:true,purpose:'principle',researchRevision:1}]};
 let doubleCharge=false;
 const mk=()=>{const ports=g.spellcraftNativeWorkshopPorts();return createNativeWorkshopHost({enabled:true,game:{...ports.game,save:g.saveOriginal},discovery:disc,structuredTrials,openIsolated:ports.openIsolated,authenticate:async actorId=>({actorId}),authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readInstallation:async()=>installation,readAssignment:async()=>assignment,
  allocateTrial:async(b,t)=>({verified:true,taskId:b.taskId,trial:t,researchCatalogRevision:b.researchCatalogRevision,seed}),readRule:(b,o,phase)=>({...rule.readRule(b,o,phase),...(phase==='launch'?{...recipe,reservationType:type}:doubleCharge?{materials:{teile:1}}:{})}),readLessonHint:(id,n)=>lessons[id].hints[n-1]});};
 // Paid mode is an explicit test fixture only, NOT a change to ARC-004's
 // canonical free rule or an installation of any practical proposal.
 const q=(requestId)=>({requestId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,discoveryId:state.id,planId:'P1',assignmentId:'A1'});
 const answer=(requestId,attemptId,value)=>({requestId,attemptId,expectedRunId:runId,expectedSaveRevision:s.persist.revision,answer:value});
 async function reload(){await g.flush();const saved=JSON.parse(await g.loadSave(1));g=fresh();s=g.S();for(const k of Object.keys(s))delete s[k];Object.assign(s,saved);g.vcSaveBaseline(g.lkey(1),true);}
 const recovery=()=>{const ports=g.spellcraftNativeWorkshopPorts();return require('./stale-research-reservations').createStaleReservationRecovery({game:{...ports.game,save:g.saveOriginal},discovery:disc,openIsolated:ports.openIsolated,ownerId:'hero',runId,slot:1});};
 function revise(){const r=g.tx('test-revise',{kind:'test-revise'},()=>{s.discovery.records[0].revision++;return true;},{rev:s.persist.revision});A.equal(r.status,'ok');g.saveOriginal();}
 return {get s(){return s;},mk,q,answer,reload,recovery,revise,doubleCharge:v=>{doubleCharge=v;}};
}
test('real native tx: material escrow deducted once, invalid answer and reload are free, failed attempt returns exact unused quantity and preserves help',async()=>{
 const recipe={mana:0,materials:{teile:7,erz:4}},f=await fixture('hextech',recipe),initial=cp(f.s.hero.mats),start=f.q('start'),clock=f.s.day*1440+f.s.min;
 const a=await f.mk().openResearch('hero',start);
 A.equal(f.s.hero.mats.teile,initial.teile-7);A.equal(f.s.hero.mats.erz,initial.erz-4);A.equal(f.s.day*1440+f.s.min,clock+30);
 A.equal(f.s.spellcraft.workshop.attempts[a.attemptId].resourceReservation.status,'reserved');
 A.deepEqual(await f.mk().openResearch('hero',start),a);A.equal(f.s.persist.ledger.length,1);
 await f.reload();A.deepEqual(await f.mk().openResearch('hero',f.q('resume')),a);A.equal(f.s.persist.ledger.length,1);
 const hint=f.answer('hint',a.attemptId,0);delete hint.answer;hint.level=1;await f.mk().helpResearch('hero',hint);
 const before=cp(f.s);
 await A.rejects(f.mk().completeResearch('hero',f.answer('invalid',a.attemptId,{...correct,seed})),/STRUCTURED_ANSWER_INVALID/);
 A.deepEqual(f.s,before);
 f.doubleCharge(true);await A.rejects(f.mk().completeResearch('hero',f.answer('badcharge',a.attemptId,wrong)),/RESEARCH_RESERVATION_DOUBLE_CHARGE/);A.deepEqual(f.s,before);f.doubleCharge(false);
 const bad=f.answer('wrong',a.attemptId,wrong),r=await f.mk().completeResearch('hero',bad);
 A.equal(r.success,false);A.equal(r.retryAllowed,false);A.equal(f.s.hero.mats.teile,initial.teile-2);A.equal(f.s.hero.mats.erz,initial.erz-1);
 A.equal(f.s.spellcraft.workshop.attempts[a.attemptId].status,'failed');
 A.deepEqual(f.s.spellcraft.workshop.attempts[a.attemptId].resourceReservation.settlement.consumed,{mana:0,materials:{erz:1,teile:2}});
 await f.reload();const after=cp(f.s);A.equal((await f.mk().completeResearch('hero',bad)).replayed,true);A.deepEqual(f.s,after);
 const b=await f.mk().openResearch('hero',f.q('newstart'));A.notEqual(b.attemptId,a.attemptId);A.equal(b.helpLevel,1);
 const done=await f.mk().completeResearch('hero',f.answer('success',b.attemptId,correct));A.equal(done.success,true);A.equal(f.s.hero.mats.teile,initial.teile-9);A.equal(f.s.hero.mats.erz,initial.erz-5);
 A.equal(f.s.spellcraft.workshop.research.awards[taskId].xpHundredths,1100);
});
for(const [type,recipe,expectedLoss] of [['materia',{mana:0,materials:{erz:7}},1],['rune',{mana:0,materials:{tinte:5}},2],['alchemy',{mana:0,materials:{kraeuter:3}},3]])test(type+' abort applies B quota once in native ledger',async()=>{
 const f=await fixture(type,recipe),key=Object.keys(recipe.materials)[0],initial=f.s.hero.mats[key],a=await f.mk().openResearch('hero',f.q('start'));
 const q=f.answer('stop',a.attemptId,0);delete q.answer;await f.mk().abortResearch('hero',q);
 A.equal(f.s.hero.mats[key],initial-expectedLoss);A.equal(f.s.spellcraft.workshop.attempts[a.attemptId].status,'aborted');A.equal(f.s.persist.ledger.length,2);
 await f.reload();const before=cp(f.s);A.equal((await f.mk().abortResearch('hero',q)).replayed,true);A.deepEqual(f.s,before);
});
test('insufficient inventory, changed reservation and partial mana return fail closed',async()=>{
 const f=await fixture('hextech',{mana:0,materials:{teile:21}}),before=cp(f.s);await A.rejects(f.mk().openResearch('hero',f.q('start')),/WORKSHOP_NATIVE_RESOURCES/);A.deepEqual(f.s,before);
 const m=await fixture('hextech',{mana:1,materials:{teile:1}}),mb=cp(m.s);await A.rejects(m.mk().openResearch('hero',m.q('start')),/RESEARCH_RESERVATION_MANA_RETURN/);A.deepEqual(m.s,mb);
 const g=await fixture('hextech',{mana:0,materials:{teile:7}}),a=await g.mk().openResearch('hero',g.q('start'));
 g.s.spellcraft.workshop.attempts[a.attemptId].resourceReservation.recipe.materials.teile=70;
 const gb=cp(g.s);await A.rejects(g.mk().completeResearch('hero',g.answer('wrong',a.attemptId,wrong)),/RESEARCH_RESERVATION_BINDING/);A.deepEqual(g.s,gb);
 delete g.s.spellcraft.workshop.attempts[a.attemptId].resourceReservation;
 const missing=cp(g.s);await A.rejects(g.mk().completeResearch('hero',g.answer('missing',a.attemptId,wrong)),/RESEARCH_RESERVATION_MISSING/);A.deepEqual(g.s,missing);
});

test('stale reservation: explicit abort after actual discovery revision, no rebind or free refund; reload and repeat safe',async()=>{
 const f=await fixture('hextech',{mana:0,materials:{teile:7}}),initial=f.s.hero.mats.teile,a=await f.mk().openResearch('hero',f.q('start'));
 const request=()=>({requestId:'stale-stop',attemptId:a.attemptId,expectedRunId:f.s.persist.run_id,expectedSaveRevision:f.s.persist.revision});
 A.deepEqual(f.recovery().list().rows,[]);const before=cp(f.s);
 A.throws(()=>f.recovery().abort(request()),/RESEARCH_RESERVATION_NOT_STALE/);A.deepEqual(f.s,before);
 f.revise();const rows=f.recovery().list().rows;A.equal(rows.length,1);A.equal(rows[0].reason,'discovery-revised');A.deepEqual(rows[0].settlement.released.materials,{teile:5});
 const q=request(),r=f.recovery().abort(q);A.equal(r.status,'aborted');A.equal(f.s.hero.mats.teile,initial-2);A.equal(f.s.spellcraft.workshop.research,undefined);
 A.equal(f.s.discovery.records[0].revision,1);A.deepEqual(f.recovery().list().rows,[]);
 await f.reload();const after=cp(f.s);A.equal(f.recovery().abort(q).replayed,true);A.deepEqual(f.s,after);
 A.throws(()=>f.recovery().abort({...q,requestId:'second',expectedSaveRevision:f.s.persist.revision}),/STALE_RESEARCH_RESERVATION/);
 A.deepEqual(f.s,after);
});

