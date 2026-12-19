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

function setup(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','spellcraftNativeNexusPorts','SUBJ','saveOriginal:save','flush','loadSave','spellcraftStudyMentorHere','vcWorkshopHere'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=3;
 const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.bann[1]];
 s.hero.mana=40;Object.assign(s.hero.mats,{staub:9,erz:9,teile:9,ess_feuer:9,ess_frost:9,ess_blitz:9,tinte:9});
 A.equal(s.discovery,undefined);
 const p=g.spellcraftNativeWorkshopPorts(),api=b.createNativeResearchWorkshop({enabled:true,game:{...p.game,save:g.saveOriginal},openIsolated:p.openIsolated});
 return {g,s,api};
}
const order=(s,row,requestId)=>({requestId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,discoveryId:row.discoveryId,planId:row.planId,assignmentId:row.assignmentId});
const solve=(s,attemptId,taskId)=>{const a=s.spellcraft.workshop.attempts[attemptId],m=modelFor(taskId);return m.solve(m.generate(taskId,a.seed,false,a.structured?.modelRevision))[0];};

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
const nxApproved=require(arc+'/host/nexus-approved-catalog.cjs'),nxModel=require(arc+'/nexus2/model'),nxPlacement=require(arc+'/nexus2/placement');
const nativeReport=[];
for(const profile of nxApproved.profiles)for(const seed of [0,7,23])test('Nexus '+profile.id+' seed '+seed+': native learning, materials, resume, single reward',async()=>{
 const target=profile.id,report={id:target,revision:profile.revision,seed,status:'FAILED'};nativeReport.push(report);
 try{
 const {g,s,api}=setup();g.U().screen='game';g.U().view='story';
 // Known peers are only fixture inputs to the actual random eligibility pool.
 s.hero.cores=s.hero.cores.filter(k=>k!==target);s.spells=s.spells.filter(k=>k.core!==target);
 for(const peer of nxApproved.profiles)if(peer.id!==target&&peer.kind==='core'&&!s.hero.cores.includes(peer.id))s.hero.cores.push(peer.id);
 Object.assign(s.hero.mats,{staub:100,ess_feuer:20,ess_frost:20,ess_bindung:20,tinte:20,arkankristall:20});s.hero.mana=40;
 // All actual existing mentors are present for qualification fixtures; the
 // real workshop still validates mentor, prerequisites, costs and answers.
 s.present=['bann','geist','elementar','natur','verboten'].map(k=>g.SUBJ[k][1]);
 const {createNativeNexusHost}=require('./native-nexus-host');
 const ports=g.spellcraftNativeNexusPorts();let count=0;
 const host=()=>createNativeNexusHost({enabled:true,game:{...ports.game,save:g.saveOriginal},openIsolated:ports.openIsolated,randomInt:max=>max===0x100000000?seed:0,newId:()=>('nexus-study-'+(++count))});
 let nexus=host();const q=(extra={})=>({requestId:'nexus-study-request-'+(++count),expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,orderId:s.spellcraft?.nexus?.order?.id,...extra});
 A.equal(nexus.draw(q()).order.target,target);A.throws(()=>nexus.draw(q()),/NEXUS_DAILY_GATE/);
 for(let i=0;i<profile.specs.length;i++){
  const o=s.spellcraft.nexus.order,spec=nxApproved.puzzle(target,o.target.revision,i,o.tasks[i].seed);A.equal(o.tasks[i].seed,seed);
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
 const required=new Map();for(const id of profile.lessons){const [prefix,num]=id.split('-');required.set(prefix,Math.max(required.get(prefix)??0,Number(num)));}
 for(const [prefix,max] of required)for(let i=1;i<=max;i++){
  const taskId=prefix+'-'+String(i).padStart(3,'0'),row=api.listResearch().rows.find(r=>r.taskId===taskId);
  A.ok(row,'actual next native lesson '+taskId);
  const a=await api.openResearch(order(s,row,'nx-open-'+taskId));
  const result=await api.completeResearch({requestId:'nx-done-'+taskId,attemptId:a.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer:solve(s,a.attemptId,taskId)});
  A.equal(result.success,true,taskId);
 }
 A.equal(nexus.read().canComplete,true);const before=s.spells.length;
 A.equal(nexus.development(q()).order.reason,'developed');A.equal(s.hero.cores.filter(k=>k===target).length,1);A.equal(s.spells.length,before);
 const rewarded=structuredClone(s.hero);A.throws(()=>nexus.development(q()));A.deepEqual(s.hero,rewarded);await g.flush();const saved=JSON.parse(await g.loadSave(3));A.equal(saved.hero.cores.filter(k=>k===target).length,1);A.deepEqual(saved.spellcraft.nexus,s.spellcraft.nexus);
 report.status='PASS';report.checks=['native-eligibility','native-paid-placement','duplicate-placement','save-roundtrip','host-resume','native-lesson-chain','premature-grant-rejected','duplicate-reward-rejected','native-final-save'];
 }catch(e){report.error=String(e.message).slice(0,200);throw e;}
});
test.after(()=>{if(process.env.NEXUS_NATIVE_REPORT){fs.writeFileSync(process.env.NEXUS_NATIVE_REPORT,JSON.stringify({commit:process.env.NEXUS_TEST_COMMIT??null,results:nativeReport},null,2)+'\n');}console.log('Native Nexus: '+nativeReport.filter(r=>r.status==='PASS').length+'/'+nativeReport.length+' approved seed scenarios passed');});
