// Decision 57 (variant B): free study through the generated browser runtime
// against the real native game. No Discovery data in the save; nothing is
// stored in Discovery. Order: next unsolved lesson per discipline, with its
// lead or deputy mentor present at a workshop.
import test from 'node:test';
import A from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const ports=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(ports,'../../..');
A.match(process.env.ARCANE_RESEARCH_SHA??'',/^[a-f0-9]{40}$/);
const bundle=path.join(root,'data','spellcraft-workshop-runtime.study-'+process.pid+'.mjs');
execFileSync('node',[path.join(ports,'build-workshop-browser.cjs'),bundle],{cwd:root,stdio:'pipe'});
globalThis.ValcrestSpellcraftNativePrimitives=require(path.join(root,'data/spellcraft-native-primitives.js'));
let b;try{b=await import(bundle);}finally{fs.rmSync(bundle,{force:true});}
const design=require('./research-index.js').designSnapshot(),rules=require('./research-rules.js');
const {loadLessonContent}=require('./arcane-reference-content.cjs'),lessons=loadLessonContent().lessons;
const arc=path.join(root,'integration/arcane-research/core');
const models=[require(arc+'/arcana/model'),require(arc+'/mechanica/model'),require(arc+'/labs/core')];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(arc+'/labs/'+n);
const modelFor=id=>models.find(m=>m.ids.includes(id)),corvin='npc_magister-corvin-hale';
const disciplines=[...new Set(design.tasks.map(t=>t.disciplineId))];
const first=d=>design.tasks.find(t=>t.disciplineId===d);

function setup({origin='gosse'}={}){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','spellcraftNativeNexusPorts','SUBJ','saveOriginal:save','flush','loadSave','spellcraftStudyMentorHere','vcWorkshopHere','ACAD','FUSION','CORES','PROF_SPELLCRAFT','spellcraftCoreInfo','spellcraftLearnPublicPersonalCore','spellcraftLearnKraftPersonalCore','profKnows','coreRank','MGCURVE','spellcraftPersonalKnown','spellcraftPersonalCost','spellcraftStorySpells','spellcraftStoryText','spellcraftCombatEngines'],{storage});
 g.newGame({name:'Test',gender:'m',origin,st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=3;
 const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.bann[1]];
 if(s.hero.origin!=='novize')s.hero.multi=[{o:'novize',i:0}]; // decision 101: only mages use the Nexus
 s.hero.mana=40;Object.assign(s.hero.mats,{staub:9,erz:9,teile:9,ess_feuer:9,ess_frost:9,ess_blitz:9,tinte:9});
 A.equal(s.discovery,undefined);
 const p=g.spellcraftNativeWorkshopPorts(),api=b.createNativeResearchWorkshop({enabled:true,game:{...p.game,save:g.saveOriginal},openIsolated:p.openIsolated});
 return {g,s,api};
}
const order=(s,row,requestId)=>({requestId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,discoveryId:row.discoveryId,planId:row.planId,assignmentId:row.assignmentId});
// The three historical scalar trials preserve the saved stage independently of
// the modern generator's RNG. Follow the actual hosted presenter's seed search
// and scalar serialization; all other lessons submit their structured answer.
const solve=(s,attemptId,taskId)=>{
 const a=s.spellcraft.workshop.attempts[attemptId],m=modelFor(taskId),key={weigh:'slot',mirror:'slot',nodeRead:'other'}[a.trial];
 let seed=a.seed;
 if(key){
  let found=false;
  for(let i=0;i<256;i++){const candidate=(seed+i)>>>0;if(m.generate(taskId,candidate,false).stage===a.stage){seed=candidate;found=true;break;}}
  A.ok(found,'scalar stage '+taskId);
 }
 const answer=m.solve(m.generate(taskId,seed,false,a.structured?.modelRevision))[0];
 A.ok(answer,'model solution '+taskId);
 if(key){A.ok(Number.isInteger(answer[key]),'scalar answer '+taskId);return answer[key];}
 return answer;
};

test('entry and listing: Corvin offers the first lesson of exactly the disciplines where he teaches it',()=>{
 const {g,s,api}=setup();
 A.equal(g.spellcraftStudyMentorHere(),true);A.equal(g.vcWorkshopHere(),true);
 const rows=api.listResearch().rows;
 const expected=disciplines.map(first).filter(t=>[t.leadMentorId,t.deputyMentorId].includes(corvin)).map(t=>t.id).sort();
 A.ok(expected.length>=3);A.deepEqual(rows.map(r=>r.taskId).sort(),expected);
 for(const r of rows){A.equal(r.study,true);A.match(r.discoveryId,/^study\.npc_magister-corvin-hale\.[A-Z]{3}-\d{3}$/);A.equal(r.name,lessons[r.taskId].name);}
 s.present=[];A.equal(g.spellcraftStudyMentorHere(),false);A.deepEqual(api.listResearch().rows,[]);
});

test('study in order: solved lesson moves on, Discovery untouched, help, XP, replay, save; later lesson refused',async()=>{
 const {g,s,api}=setup(),row=api.listResearch().rows.find(r=>r.taskId==='ARC-001');A.ok(row);
 const before=structuredClone(s);
 // A later Arcana lesson cannot be started before ARC-001.
 const later=design.tasks.find(t=>t.disciplineId==='Arcana'&&t.id!=='ARC-001'&&[t.leadMentorId,t.deputyMentorId].includes(corvin));
 const skip={...row,discoveryId:'study.'+corvin+'.'+later.id,assignmentId:'S-'+later.id};
 await A.rejects(api.openResearch({...order(s,skip,'skip'),planId:row.planId}));A.deepEqual(s,before);
 const a=await api.openResearch(order(s,row,'open-1'));
 A.equal(a.trial,'arcane-structured-v1');
 const h=await api.helpResearch({requestId:'help-1',attemptId:a.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,level:1});
 A.equal(h.dialogue.text,lessons['ARC-001'].hints[0]);
 const done={requestId:'done-1',attemptId:a.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer:solve(s,a.attemptId,'ARC-001')};
 A.equal((await api.completeResearch(done)).success,true);
 A.ok(s.spellcraft.workshop.research.awards['ARC-001'].xpHundredths>0);A.equal(s.hero.xp,before.hero.xp);A.equal(s.discovery,undefined);
 const next=api.listResearch().rows.filter(r=>r.taskId.startsWith('ARC-')).map(r=>r.taskId);
 const arcanaNext=design.tasks.find(t=>t.disciplineId==='Arcana'&&t.id!=='ARC-001');
 A.deepEqual(next,[arcanaNext.leadMentorId===corvin||arcanaNext.deputyMentorId===corvin?arcanaNext.id:null].filter(Boolean));
 A.equal((await api.completeResearch(done)).replayed,true);
 await g.flush();const saved=JSON.parse(await g.loadSave(3));
 A.equal(saved.spellcraft.workshop.attempts[a.attemptId].status,'completed');A.equal(saved.discovery,undefined);
});

test('paid practical study lesson: decision 54 reservation, failure loss, renewed attempt in the same order',async()=>{
 const {g,s,api}=setup();
 s.present=['bann','geist','elementar','natur','verboten'].map(k=>g.SUBJ[k][1]);
 // Reach the first paid lesson by actually solving the free lessons before it.
 for(let n=0;n<60&&!api.listResearch().rows.some(r=>r.kind==='practical');n++){
  const r=api.listResearch().rows.find(r=>r.kind==='model');A.ok(r,'a free lesson to advance');
  const a=await api.openResearch(order(s,r,'adv-'+n));
  A.equal((await api.completeResearch({requestId:'advc-'+n,attemptId:a.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer:solve(s,a.attemptId,r.taskId)})).success,true);
 }
 const row=api.listResearch().rows.find(r=>r.kind==='practical');A.ok(row,'practical study lesson reachable');
 const q=rules.practicalRequirement(row.taskId),mats=structuredClone(s.hero.mats),mana=s.hero.mana;
 for(const [k,n] of Object.entries(q.recipe.materials))A.ok(s.hero.mats[k]>=n,'fixture material '+k);
 A.ok(mana>=q.recipe.mana);
 const a=await api.openResearch(order(s,row,'p-open'));
 for(const [k,n] of Object.entries(q.recipe.materials))A.equal(s.hero.mats[k],mats[k]-n);
 A.equal(s.hero.mana,mana-q.recipe.mana);
 const m=modelFor(row.taskId),spec=m.generate(row.taskId,s.spellcraft.workshop.attempts[a.attemptId].seed,false),good=m.solve(spec)[0];
 // Wrong but legal answer from the attempt's own saved control schema.
 let wrong=null;for(const c of s.spellcraft.workshop.attempts[a.attemptId].structured.controls)for(const v of c.values){const x={...good,[c.key]:v},r=m.check(spec,x);if(!wrong&&r.valid!==false&&!r.ok)wrong=x;}
 A.ok(wrong);
 const r=await api.completeResearch({requestId:'p-wrong',attemptId:a.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer:wrong});
 A.equal(r.success,false);A.equal(r.retryAllowed,false);
 for(const [k,n] of Object.entries(q.recipe.materials))A.equal(s.hero.mats[k],mats[k]-Math.floor(n*q.failurePercent/100));
 const again=api.listResearch().rows.find(x=>x.taskId===row.taskId);A.ok(again,'same lesson offered again after a failed paid attempt');
 s.hero.mana=Math.max(s.hero.mana,q.recipe.mana);
 const b2=await api.openResearch(order(s,again,'p-open-2'));A.notEqual(b2.attemptId,a.attemptId);A.equal(s.discovery,undefined);
});

// Parameterized native qualification for the exact explicit approved catalogue.
// Ordinary review entries never receive a fabricated native grant or lesson award.
const nxApproved=require(arc+'/host/nexus-playable-catalog.cjs'),nxModel=require(arc+'/nexus2/model'),nxPlacement=require(arc+'/nexus2/placement');
const nativeReport=[];
const progress=require(arc+'/NEXUS_PROFILE_PROGRESS.json');
// Every model-qualified core/classic profile with an existing native route
// receives an isolated seed matrix. No manual per-family list, and no
// qualification candidate enters the published runtime catalogue.
const candidateProfiles=progress.profiles.filter(row=>!row.stale&&row.allTasksQualified&&row.semantic==='FAMILY_PROPOSALS_READY_FOR_REVIEW'&&['core','classic','fusion'].includes(row.kind)&&['EXISTING_NATIVE_ROUTE_REQUIRES_ELIGIBILITY','TEACHER_AND_BUNDLE_PRESENT_EXECUTION_UNPROVEN','SECRET_NATIVE_TEACHER_RESTRICTED','QUOTE_AND_ROLES_PRESENT_EXECUTION_UNPROVEN'].includes(row.nativeStatus)&&!nxApproved.profiles.some(p=>p.id===row.id)).map(row=>({
 id:row.id,kind:row.kind,revision:'qualification-'+row.fingerprint.slice(0,12),lessons:row.lessons,specs:row.tasks.map(t=>t.proposal.spec),qualificationOnly:true
}));
// Test-only module boundary: use an isolated candidate catalogue to exercise
// the exact native host. Neither the published runtime nor approved data
// accepts a caller's injected catalogue; approval still follows native CI.
function candidateHost(profile){
 const approvedPath=require.resolve(arc+'/host/nexus-playable-catalog.cjs'),nativePath=require.resolve('./native-nexus-host');
 const approvedModule=require.cache[approvedPath],saved=approvedModule.exports,previous=require.cache[nativePath];
 try{
  approvedModule.exports=Object.freeze({profiles:[profile],puzzle:(id,revision,index,seed)=>{
   A.equal(id,profile.id);A.equal(revision,profile.revision);
   return require(arc+'/host/nexus-profile-puzzle.cjs').instantiate(profile.specs[index],seed);
  }});
  delete require.cache[nativePath];return require(nativePath).createNativeNexusHost;
 }finally{approvedModule.exports=saved;delete require.cache[nativePath];if(previous)require.cache[nativePath]=previous;}
}
const seedFilter=process.env.NEXUS_NATIVE_SEED;A.ok(seedFilter===undefined||['0','7','23'].includes(seedFilter),'invalid Nexus seed');
const nativeSeeds=seedFilter===undefined?[0,7,23]:[Number(seedFilter)],qualifiedProfiles=[...nxApproved.profiles,...candidateProfiles];
// NEXUS_NATIVE_SHARD "i/n": this process plays every n-th profile (native-nexus-parallel.mjs joins the reports).
const [shard,shards]=(process.env.NEXUS_NATIVE_SHARD||'0/1').split('/').map(Number);A.ok(Number.isInteger(shard)&&shard>=0&&shard<shards,'invalid Nexus shard');
const shardProfiles=qualifiedProfiles.filter((_,i)=>i%shards===shard);
for(const profile of shardProfiles)for(const seed of nativeSeeds)test('Nexus '+profile.id+' seed '+seed+': native learning, materials, resume, single reward',async()=>{
 const target=profile.id,report={id:target,revision:profile.revision,seed,status:'FAILED',...(profile.qualificationOnly?{qualificationOnly:true}:{})};nativeReport.push(report);
 try{
 const {g,s,api}=setup({origin:['zeitriss','zeitschleife','hast'].includes(target)?'novize':'gosse'});g.U().screen='game';g.U().view='story';
 // Known peers are only fixture inputs to the actual random eligibility pool.
 s.hero.cores=s.hero.cores.filter(k=>k!==target);s.spells=s.spells.filter(k=>k.core!==target);
 for(const peer of nxApproved.profiles)if(peer.id!==target&&peer.kind==='core'&&g.spellcraftNativeNexusPorts().game.nexusCoreEligible(peer.id)&&!s.hero.cores.includes(peer.id))s.hero.cores.push(peer.id);
 Object.assign(s.hero.mats,{staub:100,ess_feuer:20,ess_frost:20,ess_bindung:20,tinte:20,arkankristall:20});s.hero.mana=40;
 const required=new Map();for(const id of profile.lessons){const [prefix,num]=id.split('-');required.set(prefix,Math.max(required.get(prefix)??0,Number(num)));}
 // Supply the complete *test fixture* from the original practical recipes,
 // in addition to the Nexus placement reserve. Do not change any prices or
 // replenish after a paid lesson; each actual native debit must succeed.
 let recipeMana=0;
 for(const {taskId} of require('./approved-practical-recipes.json').recipes){
  const [prefix,num]=taskId.split('-');if(Number(num)>(required.get(prefix)??0))continue;
  const recipe=rules.practicalRequirement(taskId).recipe;recipeMana+=recipe.mana;
  for(const [k,n] of Object.entries(recipe.materials))s.hero.mats[k]=(s.hero.mats[k]??0)+n;
 }
 s.hero.mana=Math.max(s.hero.mana,recipeMana);

 // All actual existing mentors are present for qualification fixtures; the
 // real workshop still validates mentor, prerequisites, costs and answers.
 s.present=['bann','geist','elementar','natur','verboten'].map(k=>g.SUBJ[k][1]);
 const createNativeNexusHost=profile.qualificationOnly?candidateHost(profile):require('./native-nexus-host').createNativeNexusHost;
 const ports=g.spellcraftNativeNexusPorts();let count=0;
 const kraft=ports.game.nexusKraftProfile?.(target)===true,chrono=ports.game.nexusChronoProfile?.(target)===true,personal=Object.hasOwn(g.PROF_SPELLCRAFT,target),kraftPersonal=ports.game.nexusKraftPersonalProfile?.(target)===true,classic=profile.kind==='classic',pair=profile.kind==='fusion';
 const planPair=id=>require('./nexus-fusion-policy').planFusion(id,ports.game);
 if(classic){
  const pair=g.FUSION[target];A.ok(pair);const cores=pair.map(el=>Object.keys(g.CORES).find(id=>g.CORES[id].el===el&&!g.CORES[id].fus));
  A.ok(cores.every(Boolean));s.acad=null;s.hero.level=4;
  for(const id of cores)if(!s.hero.cores.includes(id))s.hero.cores.push(id);
  s.hero.coreXp??={};for(const id of cores)s.hero.coreXp[id]=10;
  A.equal(ports.game.nexusClassicQuote(target).eligible,false,'academy required');g.ACAD();
  s.hero.level=3;A.equal(ports.game.nexusClassicQuote(target).eligible,false,'character level required');s.hero.level=4;
  s.hero.coreXp[cores[0]]=0;A.equal(ports.game.nexusClassicQuote(target).eligible,false,'core level required');s.hero.coreXp[cores[0]]=10;
  A.equal(ports.game.nexusClassicQuote(target).eligible,true);
  for(const [k,n] of Object.entries(ports.game.nexusClassicQuote(target).materials))s.hero.mats[k]=(s.hero.mats[k]??0)+n+8;s.hero.cu=10000;
 }
 if(kraft){
  // Guild and earlier native cores are not handed to the test by the Nexus.
  s.rep.Schattenhand=0;A.equal(ports.game.nexusKraftEligible(target),false);
  s.rep.Schattenhand=40;
  const sequence=ports.game.KRAFTSCHULE[2].cores,earlier=target==='G-034'?[]:kraftPersonal?sequence:sequence.slice(0,sequence.indexOf(target));
  s.hero.cores=s.hero.cores.filter(k=>!sequence.includes(k));
  if(earlier.length)A.equal(ports.game.nexusKraftEligible(target),false);
  s.hero.cores.push(...earlier);
  if(target==='implosion'){s.hero.level=5;A.equal(ports.game.nexusKraftEligible(target),false);s.hero.level=6;}
  if(!kraftPersonal)A.equal(ports.game.nexusKraftEligible(target),true);
  s.present.push(ports.game.KRAFTSCHULE[1]);
 }
 if(chrono){
  // The actual Novice-only archive, exact earlier cores and current lesson
  // gate are exercised; the seed determines which original access route.
  const sequence=g.SUBJ.chrono[2].cores,earlier=sequence.slice(0,sequence.indexOf(target));
  s.hero.cores=s.hero.cores.filter(k=>!sequence.includes(k));
  s.rep.Akademie=0;s.lore=[];s.hero.relics=[];s.day=1;s.min=720;s.flags.lessons=0;
  A.equal(ports.game.nexusChronoEligible(target),false);
  if(seed===0)s.lore=['a','b','c'];else if(seed===7)s.rep.Akademie=30;else s.hero.relics=['stundenglas'];
  if(earlier.length)A.equal(ports.game.nexusChronoEligible(target),false);
  s.hero.cores.push(...earlier);
  A.equal(ports.game.nexusChronoEligible(target),true);
  const oldOrigin=s.hero.origin;s.hero.origin='gosse';A.equal(ports.game.nexusChronoEligible(target),false);s.hero.origin=oldOrigin;
  s.spells=[]; // exercise the ordinary teacher's available prepared-spell slot
 }
 const rankXP=(id,rank)=>{
   s.hero.coreXp??={};
   s.spells=s.spells.filter(sp=>sp.core!==id);
   for(const [xp] of g.MGCURVE){s.hero.coreXp[id]=xp;if(Math.max(1,g.coreRank(id))>=rank)return xp;}
   throw Error('Native rank not attainable: '+id+' '+rank);
  };
  const ensureKnown=(id,visiting=new Set())=>{
   if(g.profKnows(id))return;
   A.ok(!visiting.has(id),'circular native prerequisites '+id);
   if(Object.hasOwn(g.PROF_SPELLCRAFT,id)){
    const info=g.spellcraftCoreInfo(id),secret=!!g.PROF_SPELLCRAFT[id].secret;A.ok(info&&(!secret||['006','G-034'].includes(id)),'public or Wispel prerequisite '+id);
    const next=new Set([...visiting,id]);for(const [k,n] of info.requirements??[]){ensureKnown(k,next);rankXP(k,n);}
    s.hero.level=Math.max(s.hero.level,info.minLevel??0);A.equal((secret?g.spellcraftLearnKraftPersonalCore:g.spellcraftLearnPublicPersonalCore)(id),true);// Wispel's own native lesson record
   }else{A.ok(Object.hasOwn(g.CORES,id),'actual original prerequisite core '+id);s.hero.cores.push(id);}
   A.equal(g.profKnows(id),true);
  };
 if(kraftPersonal){
  const info=g.spellcraftCoreInfo(target);A.ok(info&&g.PROF_SPELLCRAFT[target].secret);
  for(const [id,n] of info.requirements){ensureKnown(id);rankXP(id,n);}
  A.equal(ports.game.nexusKraftEligible(target),true);A.equal(ports.game.nexusPersonalEligible(target),false);
  for(const [id,n] of info.requirements){const xp=rankXP(id,n);s.hero.coreXp[id]=xp-1;A.equal(ports.game.nexusKraftEligible(target),false,'required mastery '+id);s.hero.coreXp[id]=xp;}
  for(const id of target==='G-034'?['kraftstoss']:ports.game.KRAFTSCHULE[2].cores){const cores=s.hero.cores;s.hero.cores=cores.filter(x=>x!==id);A.equal(ports.game.nexusKraftEligible(target),false,'previous Wispel core '+id);s.hero.cores=cores;}
  A.equal(ports.game.nexusKraftEligible(target),true);
 }
 if(personal&&!kraftPersonal){
  A.ok(!g.PROF_SPELLCRAFT[target].secret&&g.spellcraftCoreInfo(target),'public native teacher and engine');
  const info=g.spellcraftCoreInfo(target);
  for(const [id,n] of info.requirements??[]){ensureKnown(id);rankXP(id,n);}
  s.hero.level=Math.max(s.hero.level,info.minLevel??0);
  A.equal(ports.game.nexusPersonalEligible(target),true);
  for(const [id,n] of info.requirements??[]){
   // Missing known core and one XP below the actual mastery gate must both
   // be rejected. Restore only fixture inputs; the target is never granted.
   const cores=s.hero.cores,known=s.spellcraft?.personal;
   s.hero.cores=cores.filter(k=>k!==id);
   if(known)s.spellcraft.personal=Object.fromEntries(Object.entries(known).filter(([,r])=>r.effectId!==id));
   A.equal(ports.game.nexusPersonalEligible(target),false,'required core '+id);
   s.hero.cores=cores;if(known)s.spellcraft.personal=known;
   if(n>1){const xp=rankXP(id,n);A.ok(xp>0);s.hero.coreXp[id]=xp-1;A.equal(ports.game.nexusPersonalEligible(target),false,'required mastery '+id);s.hero.coreXp[id]=xp;}
  }
  if((info.minLevel??0)>1){const level=s.hero.level;s.hero.level=info.minLevel-1;A.equal(ports.game.nexusPersonalEligible(target),false,'required hero level');s.hero.level=level;}
  A.equal(ports.game.nexusPersonalEligible(target),true);
 }
 if(pair){
  const plan=planPair(target);A.ok(plan,'native pair family and canonical requirements');
  // Prerequisite fusions, if any, must already have been learned. Use the
  // same native staging writer for fixture grants and never grant target here.
  const preparePair=(p,visiting=new Set())=>{
   A.ok(p&&!visiting.has(p.record.effectId),'canonical fusion dependency');
   const next=new Set([...visiting,p.record.effectId]);
   for(const role of p.roles)ensureKnown(role);
   for(const c of p.checks)if(c.code==='CORE_MASTERY')rankXP(c.id,c.required);
   else if(c.code==='FUSION_PREREQUISITE'){
    if(g.spellcraftPersonalKnown().some(([,e])=>e.effectId===c.id))continue;
    const previous=planPair(c.id);preparePair(previous,next);const ready=planPair(c.id);A.ok(ready.eligible);
    const env=structuredClone(s),draft=ports.openIsolated(env);A.equal(draft.nexusLearnFusion(ready.record,ready.roles,ready.checks),true);s.spellcraft=structuredClone(draft.S().spellcraft);
   }else throw Error('Unsupported original requirement '+c.code);
  };
  preparePair(plan);A.equal(planPair(target).eligible,true);
  for(const c of plan.checks.filter(x=>x.code==='CORE_MASTERY')){
   const xp=rankXP(c.id,c.required);A.ok(xp>0);s.hero.coreXp[c.id]=xp-1;A.equal(planPair(target).eligible,false);s.hero.coreXp[c.id]=xp;
  }
 }
 // Test selection uses the real current eligibility ports and published
 // catalogue; increasing the approved pool cannot silently select a sibling.
 const gPorts=ports.game,available=(profile.qualificationOnly?[profile]:nxApproved.profiles).filter(p=>classic||pair?(p.kind==='classic'&&gPorts.nexusClassicQuote(p.id)?.eligible||p.kind==='fusion'&&planPair(p.id)?.eligible):p.kind==='core'&&(gPorts.nexusCoreEligible(p.id)||gPorts.nexusPersonalEligible(p.id)||gPorts.nexusKraftEligible(p.id)||gPorts.nexusChronoEligible(p.id)));
 const desired=available.findIndex(p=>p.id===target);A.ok(desired>=0,'eligible target '+target);let drawCalls=0;
 const host=()=>createNativeNexusHost({enabled:true,game:{...ports.game,save:g.saveOriginal},openIsolated:ports.openIsolated,randomInt:max=>{if(max===0x100000000)return seed;if(drawCalls++===0){A.equal(max,100);return classic||pair?25:0;}A.equal(max,available.length);return desired;},newId:()=>('nexus-study-'+(++count))});

 let nexus=host();const q=(extra={})=>({requestId:'nexus-study-request-'+(++count),expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,orderId:s.spellcraft?.nexus?.order?.id,...extra});
 A.equal(nexus.draw(q()).order.target,target);A.throws(()=>nexus.draw(q()),/NEXUS_DAILY_GATE/);
 for(let i=0;i<profile.specs.length;i++){
  const o=s.spellcraft.nexus.order,spec=profile.qualificationOnly?require(arc+'/host/nexus-profile-puzzle.cjs').instantiate(profile.specs[i],seed):nxApproved.puzzle(target,o.target.revision,i,o.tasks[i].seed);A.equal(o.tasks[i].seed,seed);
  A.equal(nexus.check(q({taskIndex:i})).status,'incorrect');
  const solution=nxModel.solve(spec).solutions[0];let checkedResume=false;
  for(const [key,aspect] of Object.entries(solution)){
   const state=s.spellcraft.nexus.order.tasks[i];if(state.answer[key]===aspect)continue;
   const cost=nxPlacement.quote(spec.tier,state.extraPaid),before=structuredClone(s.hero.mats),change={kind:'place',key,aspect};
   A.equal(nexus.placement(q({taskIndex:i,change})).status,'ok');for(const [k,n] of Object.entries(cost))A.equal(s.hero.mats[k],before[k]-n);
   const paid=structuredClone(s.hero.mats);A.equal(nexus.placement(q({taskIndex:i,change})).status,'unchanged');A.deepEqual(s.hero.mats,paid);
   if(!checkedResume){await g.flush();const saved=JSON.parse(await g.loadSave(3));A.deepEqual(saved.spellcraft.nexus,s.spellcraft.nexus);A.deepEqual(saved.hero.mats,paid);nexus=host();A.deepEqual(nexus.read().puzzle.answer,saved.spellcraft.nexus.order.tasks[i].answer);checkedResume=true;}
  }
  A.equal(nexus.check(q({taskIndex:i})).status,'correct');A.throws(()=>nexus.check(q({taskIndex:i})),/NEXUS_/);
 }
 A.equal(nexus.read().order.stage,'development');A.equal(nexus.read().canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_REQUIREMENTS/);
 // The canonical native study order remains the authority, not a hardcoded
 // THE-001..010 loop. Follow only the needed prefixes through their maxima.
 for(const [prefix,max] of required)for(let i=1;i<=max;i++){
  const taskId=prefix+'-'+String(i).padStart(3,'0'),row=api.listResearch().rows.find(r=>r.taskId===taskId);
  A.ok(row,'actual next native lesson '+taskId);
  if(row.kind==='practical'){
   const recipe=rules.practicalRequirement(taskId).recipe;
   for(const [k,n] of Object.entries(recipe.materials))A.ok((s.hero.mats[k]??0)>=n,'real fixture material '+k);
   A.ok(s.hero.mana>=recipe.mana,'real fixture mana '+taskId);
  }
  const a=await api.openResearch(order(s,row,'nx-open-'+taskId));
  let result;
  try{result=await api.completeResearch({requestId:'nx-done-'+taskId,attemptId:a.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer:solve(s,a.attemptId,taskId)});}
  catch(e){throw Error('native lesson '+taskId+' ('+a.trial+'): '+e.message,{cause:e});}
  A.equal(result.success,true,taskId);
 }
 if(kraft){
  A.equal(nexus.read().canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_KRAFT_REQUIREMENTS/);
  s.loc='gosse';s.scene={loc:s.loc,ort:'Hängende Werkstatt'};s.present=[ports.game.KRAFTSCHULE[1]];s.min=1200;
  s.hero.cu=ports.game.nexusKraftPrice-1;A.equal(nexus.read(false).canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_KRAFT_REQUIREMENTS/);
  s.hero.cu=1000;s.flags.kraftL=1;A.equal(nexus.read(false).canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_KRAFT_REQUIREMENTS/);delete s.flags.kraftL;
 }
 if(chrono){
  A.equal(nexus.read(false).completionAt,'chrono');
  s.loc='gosse';A.equal(nexus.read(false).canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_CHRONO_REQUIREMENTS/);
  s.loc='arkanum';s.day=1;s.min=1020;A.equal(nexus.read(false).canComplete,false);
  s.min=720;s.flags.lessons=2;A.equal(nexus.read(false).canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_CHRONO_REQUIREMENTS/);
  s.flags.lessons=1;
 }
 if(classic){
  const quote=ports.game.nexusClassicQuote(target);s.hero.cu=quote.copper-1;A.equal(nexus.read(false).canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_CLASSIC_REQUIREMENTS/);
  s.hero.cu=quote.copper+200;const k=Object.keys(quote.materials)[0],old=s.hero.mats[k];s.hero.mats[k]=quote.materials[k]-1;
  A.equal(nexus.read(false).canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_CLASSIC_REQUIREMENTS/);s.hero.mats[k]=old;
  s.loc='gosse';A.equal(nexus.read(false).canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_CLASSIC_REQUIREMENTS/);s.loc='arkanum';
 }
 A.equal(nexus.read(false).canComplete,true);const before=s.spells.length,coins=s.hero.cu,clock=s.day*1440+s.min,priorStudy=s.study?.kraft,classicQuote=classic?ports.game.nexusClassicQuote(target):null,priorMats=structuredClone(s.hero.mats);
 A.equal(nexus.development(q()).order.reason,'developed');
 const countKnown=save=>pair?Object.values(save.spellcraft?.personal??{}).filter(x=>x.effectId===target&&x.source==='nexus'&&x.experimental===false).length:personal?Object.values(save.spellcraft?.personal??{}).filter(x=>x.effectId===target&&x.source==='lesson'&&x.rank===1).length:save.hero.cores.filter(k=>k===target).length;
 A.equal(countKnown(s),1);A.equal(s.spells.length,before+(chrono?1:0));if(personal)A.equal(ports.game.nexusPersonalEligible(target),false);if(kraftPersonal)A.equal(ports.game.nexusKraftEligible(target),false);if(pair){A.equal(planPair(target).eligible,false);A.ok(g.spellcraftPersonalKnown().some(([,e])=>e.effectId===target));A.deepEqual(s.hero.mats,priorMats);A.equal(s.hero.cu,coins);
  const learned=g.spellcraftPersonalKnown().find(([,e])=>e.effectId===target);
  if(learned?.[1].family==='insight'&&!learned[2]){A.ok(g.spellcraftStorySpells().some(([key])=>key===learned[0]));A.ok(g.spellcraftStoryText(learned[1],'Prüfung').includes(learned[1].name));A.ok(g.spellcraftPersonalCost(learned[1])>0);}
  if(['pair:008:ERK-01','pair:ERK-02:hexblitz'].includes(target)){A.equal(learned[2],false,'narrative only: no combat promotion');A.ok(g.spellcraftStorySpells().some(([key])=>key===learned[0]));}
 }
 if(classic){A.equal(s.hero.cu,coins-classicQuote.copper);for(const [k,n] of Object.entries(classicQuote.materials))A.equal(s.hero.mats[k],priorMats[k]-n);}
 if(kraft){A.equal(s.hero.cu,coins-ports.game.nexusKraftPrice);A.equal(s.day*1440+s.min,clock+120);A.equal(s.flags.kraftL,1);A.equal(s.study?.kraft,priorStudy);}
 if(chrono){A.equal(s.hero.cu,coins);A.deepEqual(s.hero.mats,priorMats);A.equal(s.day*1440+s.min,clock+120);A.equal(s.flags.lessons,2);A.equal(s.spells.filter(sp=>sp.core===target).length,1);A.equal(ports.game.nexusChronoEligible(target),false);}
 const rewarded=structuredClone(s.hero),savedSpellcraft=structuredClone(s.spellcraft);A.throws(()=>nexus.development(q()));A.deepEqual(s.hero,rewarded);A.deepEqual(s.spellcraft,savedSpellcraft);
 await g.flush();const saved=JSON.parse(await g.loadSave(3));A.equal(countKnown(saved),1);A.deepEqual(saved.spellcraft.nexus,s.spellcraft.nexus);
 report.status='PASS';report.checks=['native-eligibility','native-paid-placement','duplicate-placement','save-roundtrip','host-resume','native-lesson-chain','premature-grant-rejected','duplicate-reward-rejected','native-final-save',...(pair?['canonical-pair-ranks-and-roles','permanent-personal-fusion']:kraft?['guild-school-level-gates','wispel-night-cost-time-daily']:chrono?['original-archive-origin-sequence','keeper-clock-daily-no-cost','prepared-native-spell']:personal?['native-mastery-gate','personal-lesson-record']:classic?['academy-character-level-core-level-gates','native-fusion-material-coin-location','guaranteed-classic-grant']:[])];
 }catch(e){report.error=String(e.message).slice(0,200);throw e;}
});
// Research tiers IV and V are distinct from spell mastery. Exercise the
// actual high-tier positions in a private test catalogue. Never
// complete the whole original profile, grant a core, or alter the draw pool.
for(const seed of nativeSeeds)test('Tier IV/V native partial seed '+seed+': paid networks and missing lesson gate',async()=>{
 const source=progress.profiles.find(p=>p.id==='010');
 A.ok(source.requiresTierV&&!source.tierVLocked);A.equal(nxApproved.maxPlayableTier,5);
 const specs=source.tasks.filter(t=>t.tier>=4&&t.qualification?.status==='MODEL_AND_PLANNER_PASS').map(t=>t.proposal.spec);
 A.equal(specs.filter(s=>s.tier===4).length,2);A.equal(specs.filter(s=>s.tier===5).length,2);
 const fixture={id:source.id,kind:source.kind,revision:'tier-iv-test-only',lessons:source.lessons,specs};
 const {g,s}=setup();g.U().screen='game';g.U().view='story';s.hero.level=10;
 s.hero.mats.staub=40;s.hero.mats.tinte=2;s.hero.mats.arkankristall=2;
 // Satisfy actual known-core and rank inputs only, not the target.
 const ensure=(id,rank,seen=new Set())=>{
  A.ok(!seen.has(id)&&id!==source.id);
  if(!g.profKnows(id)){
   if(Object.hasOwn(g.PROF_SPELLCRAFT,id)){
    const info=g.spellcraftCoreInfo(id);A.ok(info&&!g.PROF_SPELLCRAFT[id].secret);
    for(const [k,n] of info.requirements??[])ensure(k,n,new Set([...seen,id]));
    A.equal(g.spellcraftLearnPublicPersonalCore(id),true);
   }else{A.ok(Object.hasOwn(g.CORES,id));s.hero.cores.push(id);}
  }
  s.hero.coreXp??={};
  if(rank>1){let met=false;for(const [xp] of g.MGCURVE){s.hero.coreXp[id]=xp;if(Math.max(1,g.coreRank(id))>=rank){met=true;break;}}A.ok(met);}
 };
 const info=g.spellcraftCoreInfo(source.id);A.ok(info);
 for(const [id,rank] of info.requirements??[])ensure(id,rank);
 const ports=g.spellcraftNativeNexusPorts();A.equal(ports.game.nexusPersonalEligible(source.id),true);
 const create=candidateHost(fixture);let serial=0;
 const host=()=>create({enabled:true,game:{...ports.game,save:g.saveOriginal},openIsolated:ports.openIsolated,randomInt:max=>max===0x100000000?seed:0,newId:()=>('iv-only-'+(++serial))});
 let nexus=host();const q=(extra={})=>({requestId:'iv-request-'+(++serial),expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,orderId:s.spellcraft?.nexus?.order?.id,...extra});
 A.equal(nexus.draw(q()).order.target,source.id);
 const inventory=structuredClone(s.hero.mats);
 let placed=0;
 for(const [i,spec] of specs.entries()){
  const p=require(arc+'/host/nexus-profile-puzzle.cjs').instantiate(spec,seed),solution=nxModel.solve(p).solutions[0];
  if(p.components){A.equal(nexus.read().puzzle.board.components.length,2);A.equal(Object.keys(solution).length,spec.tier===4?5:7);}
  for(const [j,[key,aspect]] of Object.entries(solution).entries()){
   const change={kind:'place',key,aspect},before=structuredClone(s.hero.mats);
   A.equal(nexus.placement(q({taskIndex:i,change})).status,'ok');A.equal(s.hero.mats.staub,before.staub-1);placed++;
   A.equal(s.hero.mats.tinte,before.tinte-(j===0&&spec.tier===4?1:0));
   A.equal(s.hero.mats.arkankristall,before.arkankristall-(j===0&&spec.tier===5?1:0));
   A.equal(nexus.placement(q({taskIndex:i,change})).status,'unchanged');
   if(j===0){await g.flush();const saved=JSON.parse(await g.loadSave(3));nexus=host();A.deepEqual(nexus.read().puzzle.answer,saved.spellcraft.nexus.order.tasks[i].answer);A.equal(nexus.check(q({taskIndex:i})).status,'incorrect');}
  }
  A.equal(nexus.check(q({taskIndex:i})).status,'correct');A.throws(()=>nexus.check(q({taskIndex:i})),/NEXUS_/);
 }
 A.equal(s.hero.mats.staub,inventory.staub-placed);A.equal(s.hero.mats.tinte,inventory.tinte-2);A.equal(s.hero.mats.arkankristall,inventory.arkankristall-2);
 A.equal(nexus.read().order.stage,'development');A.equal(nexus.read().canComplete,false);A.throws(()=>nexus.development(q()),/NEXUS_NATIVE_REQUIREMENTS/);
 A.equal(g.profKnows(source.id),false);
 nexus.abort(q());A.equal(g.profKnows(source.id),false);
});
// Pair grant infrastructure is independent of the approved puzzle pool.
// Prove the existing gate, personal combat record, ledger and save on the
// native signal families, without promoting any candidate research profile.
test('Nexus canonical pair requirements: known native cores, mastery, isolated permanent grant and no duplicate',async()=>{
 const {planFusion}=require('./nexus-fusion-policy'),{requirements}=require('./nexus-fusion-requirements.cjs');
 const fusion=require('../valcrest_spellcraft_work/fusion_engine');
 const index=require(arc+'/host/nexus-profile-index.cjs').project();
 A.equal(Object.keys(requirements).length,134);
 for(const row of index.rows.filter(r=>r.kind==='fusion'))for(let rank=1;rank<=4;rank++)
  A.deepEqual(requirements[row.id][rank-1],fusion.eligibility(row.id,rank,{coreMastery:{},fusionMastery:{}}).blockers);
 for(const [target,rank] of [['pair:002:ERK-02',1],['pair:002:ERK-03',2]]){
  const {g,s}=setup();g.U().screen='game';g.U().view='story';s.hero.level=10;
  const p=g.spellcraftNativeNexusPorts(),game={...p.game,save:g.saveOriginal};
  A.equal(planFusion(target,game).eligible,false);
  for(const id of ['002','ERK-01','ERK-02','ERK-03']){
   if(!g.profKnows(id))A.equal(g.spellcraftLearnPublicPersonalCore(id),true,id);
   s.hero.coreXp??={};s.hero.coreXp[id]=75;
  }
  s.spellcraft.progress??={};s.spellcraft.progress.fusionMastery??={};s.spellcraft.progress.fusionMastery[target]=rank;
  const plan=planFusion(target,game);A.ok(plan.eligible);A.equal(plan.record.rank,rank);
  // One XP below the original mastery threshold, then restore.
  for(const c of plan.checks.filter(x=>x.code==='CORE_MASTERY')){
   const old=s.hero.coreXp[c.id],xp=g.MGCURVE.find(([n])=>{s.hero.coreXp[c.id]=n;return Math.max(1,g.coreRank(c.id))>=c.required;})[0];
   A.ok(xp>0);s.hero.coreXp[c.id]=xp-1;A.equal(planFusion(target,game).eligible,false,c.id);
   s.hero.coreXp[c.id]=old;
   const personal=s.spellcraft.personal;s.spellcraft.personal=Object.fromEntries(Object.entries(personal).filter(([,e])=>e.effectId!==c.id));
   A.equal(planFusion(target,game).eligible,false,c.id);s.spellcraft.personal=personal;
  }
  A.equal(planFusion(target,game).eligible,true);
  const old=structuredClone(s),boundary=require('./existing-save').createExistingSaveBoundary(game),env=boundary.open(s.persist.run_id,s.persist.revision);
  const isolated=p.openIsolated(env.base);
  A.equal(isolated.nexusLearnFusion(plan.record,plan.roles,plan.checks),true);A.deepEqual(s,old);
  A.deepEqual(isolated.S().hero,old.hero);A.deepEqual(isolated.S().spellcraft.personal['nexus-'+target],plan.record);
  A.throws(()=>isolated.nexusLearnFusion(plan.record,plan.roles,plan.checks),/NEXUS_NATIVE_FUSION_REQUIREMENTS/);
  boundary.commit(env,isolated.S(),['spellcraft'],{kind:'nexus-fusion-development',requestId:'qualification-pair-'+rank,actorId:'hero'});
  const native=g.spellcraftPersonalKnown().find(([,e])=>e.effectId===target);
  A.ok(native&&native[2]===true);A.equal(native[1].experimental,false);A.equal(native[1].source,'nexus');
  A.ok(Number.isFinite(g.spellcraftPersonalCost(native[1]))&&g.spellcraftPersonalCost(native[1])>0);
  A.equal(planFusion(target,game).eligible,false);A.equal(s.discovery,undefined);
  await g.flush();const saved=JSON.parse(await g.loadSave(3));A.deepEqual(saved.spellcraft.personal['nexus-'+target],plan.record);
 }
});
test('Nexus imperative ward: granted only with mastered roles, then known as an adventure spell, never a combat spell',()=>{
 const target='pair:002:018',row=progress.profiles.find(r=>r.id===target);
 A.ok(row.allTasksQualified);A.notEqual(row.native,'BLOCKED_MISSING_NATIVE_BINDING');
 A.ok(qualifiedProfiles.some(p=>p.id===target));
 const {g,s}=setup();g.U().screen='game';g.U().view='story';s.hero.level=10;
 const p=g.spellcraftNativeNexusPorts(),planFusion=require('./nexus-fusion-policy').planFusion;
 const initial=planFusion(target,p.game);A.ok(initial);A.equal(initial.eligible,false);
 const mastery=(id,rank)=>{
  s.hero.coreXp??={};
  const threshold=g.MGCURVE.find(([n])=>{s.hero.coreXp[id]=n;return Math.max(1,g.coreRank(id))>=rank;});
  A.ok(threshold,'attainable original rank '+id);
 };
 const learn=(id,seen=new Set())=>{
  if(g.profKnows(id))return;
  A.ok(!seen.has(id),'circular original prerequisite '+id);
  if(Object.hasOwn(g.PROF_SPELLCRAFT,id)){
   const info=g.spellcraftCoreInfo(id);A.ok(info&&!g.PROF_SPELLCRAFT[id].secret);
   for(const [k,n] of info.requirements??[]){learn(k,new Set([...seen,id]));mastery(k,n);}
   s.hero.level=Math.max(s.hero.level,info.minLevel??0);
   A.equal(g.spellcraftLearnPublicPersonalCore(id),true,id);
  }else{A.ok(Object.hasOwn(g.CORES,id));s.hero.cores.push(id);}
  A.equal(g.profKnows(id),true);
 };
 for(const id of initial.roles)learn(id);
 for(const c of initial.checks){A.equal(c.code,'CORE_MASTERY');mastery(c.id,c.required);}
 const ready=planFusion(target,p.game);A.equal(ready.eligible,true);
 const before=structuredClone(s),draft=p.openIsolated(before);
 A.equal(draft.nexusLearnFusion(ready.record,ready.roles,ready.checks),true);A.deepEqual(s,before);
 s.spellcraft=structuredClone(draft.S().spellcraft);
 const known=g.spellcraftPersonalKnown().find(([,e])=>e.effectId===target);A.ok(known,'listed in the spellbook');A.equal(known[2],false,'no combat spell');
 A.ok(g.spellcraftStorySpells().some(([,e])=>e.effectId===target),'castable in the adventure');
 A.equal(planFusion(target,p.game).eligible,false,'once');
});
test.after(()=>{if(process.env.NEXUS_NATIVE_REPORT){A.equal(nativeReport.length,shardProfiles.length*nativeSeeds.length,'incomplete Nexus native seed matrix');fs.writeFileSync(process.env.NEXUS_NATIVE_REPORT,JSON.stringify({commit:process.env.NEXUS_TEST_COMMIT??null,expectedProfiles:qualifiedProfiles.length,seeds:nativeSeeds,results:nativeReport},null,2)+'\n');}console.log('Native Nexus: '+nativeReport.filter(r=>r.status==='PASS').length+'/'+nativeReport.length+' approved and isolated qualification seed scenarios passed');});
