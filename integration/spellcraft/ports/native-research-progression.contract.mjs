// Full ordinary-player curriculum qualification using the real generated Pages bundle.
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
const rules=require('./research-rules.js');
const recipes=require('./approved-practical-recipes.json').recipes;
const refTrials=require('../Valcrest_Research_1.5/electrica/trials.js');
const design=require('./research-index').designSnapshot();
const models=[require(path.join(root,'integration/arcane-research/core/arcana/model')),require(path.join(root,'integration/arcane-research/core/mechanica/model')),require(path.join(root,'integration/arcane-research/core/labs/core'))];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(root,'integration/arcane-research/core/labs',n));
const modelFor=id=>models.find(m=>m.ids.includes(id));

function game(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','SUBJ','MATS','maxMana','saveOriginal:save','flush','loadSave','advMin'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=2;
 const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.elementar[1]];
 // Ordinary player fixture at a sufficient level with purchased/gathered materials.
 s.hero.level=10;s.hero.mana=g.maxMana();
 for(const k of Object.keys(g.MATS))s.hero.mats[k]=200;
 s.present=['bann','elementar','geist','natur','verboten'].map(k=>g.SUBJ[k][1]);
 return g;
}

// Constrain randomness only inside the test's actual launch call, preserving
// every production model, validation, recipe, receipt and transaction path.
async function launchAt(api,request,seed){
 const crypto=globalThis.crypto,original=crypto.getRandomValues;
 crypto.getRandomValues=function(array){
  if(array instanceof Uint32Array&&array.length===1){array[0]=seed;return array;}
  return original.call(this,array);
 };
 try{return await api.openResearch(request);}finally{crypto.getRandomValues=original;}
}
// MEC-009 has a newer model revision than the other Mechanica lessons; use the saved one.
const boardOf=(m,a)=>m.revisionFor?m.generate(a.taskId,a.seed,false,a.structured.modelRevision):m.generate(a.taskId,a.seed,false);
function solution(a){
 if(a.trial==='arcane-structured-v1'){
  const m=modelFor(a.taskId),p=boardOf(m,a);
  const good=m.solve(p)[0];A.ok(good,a.taskId+' solvable');
  return good;
 }
 if(a.trial==='nodeRead')return refTrials.nodeRead(a.stage).other;
 const max=a.trial==='weigh'?4:5;
 const good=Array.from({length:max},(_,i)=>i+1).find(n=>refTrials[a.trial](a.stage,n).win);
 A.ok(good,a.taskId+' reference solution');return good;
}
function wrongAnswer(a,good){
 const m=modelFor(a.taskId),p=boardOf(m,a);
 const wrong=x=>{const r=m.check(p,x);return r.valid!==false&&!r.ok;};
 // Exhaust the finite laboratory model, not just one changed setting.
 if(m.candidates)return m.candidates(p).find(wrong);
 for(const c of a.structured.controls)for(const v of c.values){
  if(c.kind==='sequence'){
   for(let i=0;i<good[c.key].length;i++){const seq=[...good[c.key]];seq[i]=v;const x={...good,[c.key]:seq};if(wrong(x))return x;}
  }else{const x={...good,[c.key]:v};if(wrong(x))return x;}
 }
 return undefined;
}

test('all 123 ordinary study lessons in curriculum order: exact paid and free host progression',async()=>{
 const g=game(),s=g.S(),ports=g.spellcraftNativeWorkshopPorts(),runId=s.persist.run_id;
 const create=()=>b.createNativeResearchWorkshop({enabled:true,game:{...ports.game,save:g.saveOriginal},openIsolated:ports.openIsolated});
 let api=create(),n=0;
 const request=extra=>({requestId:'curriculum-'+(++n),expectedRunId:runId,expectedSaveRevision:s.persist.revision,...extra});
 const awards=()=>s.spellcraft.workshop?.research?.awards??{};
 const protectedState=()=>structuredClone({xp:s.hero.xp,level:s.hero.level,cores:s.hero.cores,coreXp:s.hero.coreXp??{},personal:s.spellcraft?.personal??{},spells:s.spells,discovery:s.discovery??null});
 const resources=()=>structuredClone({time:s.day*1440+s.min,mana:s.hero.mana,mats:s.hero.mats});
 const original=protectedState(),count={free:0,paid:0,reference:0,failed:0,aborted:0};
 const paid=new Map(recipes.map(r=>[r.taskId,r])),seen=new Set();
 A.equal(api.installation().trials.length,123);A.equal(paid.size,37);
 A.equal(api.catalog().tasks.filter(t=>t.status==='implemented').length,123);
 for(const lesson of design.tasks){
  const id=lesson.id,quote=rules.quote(id),p=paid.get(id),rows=api.listResearch().rows;
  A.equal(Object.keys(awards()).length,seen.size,id+' no extra awards');
  A.ok(!seen.has(id));A.ok(rows.every(r=>!seen.has(r.taskId)),id+' completed task hidden');
  const row=rows.find(r=>r.taskId===id&&r.study);
  A.ok(row,id+' reachable via approved lead or deputy');
  A.equal(rows.filter(r=>r.taskId===id).length,1,id+' no duplicate mentor entry');
  A.equal(row.minutes,quote.minutes,id+' time quote');A.equal(row.costs.baseResearchXP,quote.baseXP,id+' XP quote');
  const next=design.tasks.find(t=>t.disciplineId===lesson.disciplineId&&!seen.has(t.id)&&t.id!==id);
  if(next)A.ok(!rows.some(r=>r.taskId===next.id),id+' prevents skipping '+next.id);
  const recipe=p?.recipe??{mana:0,materials:{}};
  A.equal(row.costs.mana,recipe.mana);A.deepEqual(Object.fromEntries(row.costs.materials.map(x=>[x.id,x.amount])),recipe.materials);
  A.ok(row.costs.materials.every(x=>x.name===g.MATS[x.id]),id+' real material names');
  const binding={discoveryId:row.discoveryId,planId:row.planId,assignmentId:row.assignmentId};
  async function launch(){
   // Reset only the fixture mana between independent attempts. No research
   // state, progression, material balance or time is set by the test.
   s.hero.mana=g.maxMana();A.ok(s.hero.mana>=recipe.mana,id+' fixture mana');
   // Force an original all-pass seed for the two affected tasks; the
   // real host must choose a discriminating replacement before charging.
   const mixed=['ALC-007','OPT-011'].includes(id),inputSeed=mixed?3:0;
   const before=resources(),carry=s.manaAcc??0,maximum=g.maxMana(),q=request(binding),result=await launchAt(api,q,inputSeed);
   const a=s.spellcraft.workshop.attempts[result.attemptId];
   A.equal(a.seed,mixed?4:0,id+' deterministic host allocation');A.equal(a.status,'open');
   if(mixed){
    const m=modelFor(id),p=m.generate(id,a.seed,false);
    A.ok(m.candidates(p).some(x=>{const r=m.check(p,x);return r.valid&&!r.ok;}),id+' valid wrong answer');
    A.ok(m.candidates(p).some(x=>{const r=m.check(p,x);return r.valid&&r.ok;}),id+' valid correct answer');
   }
   const expected=structuredClone(before);expected.time+=quote.minutes;expected.mana-=recipe.mana;
   // Native advMin runs after reservation and may regenerate mana. Do not
   // mistake normal time-based regeneration for an erroneous refund.
   if(expected.mana<maximum)expected.mana=Math.min(maximum,expected.mana+Math.floor(carry+quote.minutes*maximum/720));
   for(const [k,v] of Object.entries(recipe.materials))expected.mats[k]-=v;
   A.deepEqual(resources(),expected,id+' exact launch costs');
   if(p){A.equal(a.resourceReservation.status,'reserved');A.deepEqual(a.resourceReservation.recipe,recipe);}
   else A.equal(a.resourceReservation,undefined);
   // New runtime instance and normal resume, no new seed, charge or XP.
   const resumeState=structuredClone(s.spellcraft.workshop),resumeRevision=s.persist.revision;
   api=create();
   const resumed=await api.openResearch(request(binding));
   A.equal(resumed.attemptId,result.attemptId,id+' same attempt after reopen');
   A.deepEqual(s.spellcraft.workshop,resumeState,id+' resume workshop neutral');
   A.equal(s.persist.revision,resumeRevision,id+' resume revision neutral');
   A.deepEqual(resources(),expected,id+' resume resources neutral');
   return {a,expected};
  }
  if(p){
   // Verify failure for every consuming recipe using an actually wrong
   // original-model answer at a deterministic qualified seed. No forced error receipt.
   const {a,expected}=await launch(),good=solution(a),bad=wrongAnswer(a,good);
   A.ok(bad,id+' must have a legal incorrect answer at seed 0');
   const rejected=await api.completeResearch(request({attemptId:a.attemptId,answer:bad}));
   A.equal(rejected.success,false,id+' incorrect');A.equal(rejected.retryAllowed,false);
   const loss=rules.splitResearchResources(p.type,recipe,'failure');
   A.deepEqual(s.spellcraft.workshop.attempts[a.attemptId].resourceReservation.settlement,loss);
   for(const [k,v] of Object.entries(loss.released.materials))expected.mats[k]+=v;
   A.deepEqual(resources(),expected,id+' exact failure settlement');A.equal(awards()[id],undefined);count.failed++;
   // Verify abort with identical approved loss; no double deduction or award.
   const abandoned=await launch(),aborted=await api.abortResearch(request({attemptId:abandoned.a.attemptId}));
   A.equal(aborted.status,'aborted');const refund=rules.splitResearchResources(p.type,recipe,'abort');
   A.deepEqual(s.spellcraft.workshop.attempts[abandoned.a.attemptId].resourceReservation.settlement,refund);
   for(const [k,v] of Object.entries(refund.released.materials))abandoned.expected.mats[k]+=v;
   A.deepEqual(resources(),abandoned.expected,id+' exact abort settlement');A.equal(awards()[id],undefined);count.aborted++;
  }
  const {a,expected}=await launch(),q=request({attemptId:a.attemptId,answer:solution(a)}),done=await api.completeResearch(q);
  A.equal(done.success,true,id+' original solution accepted');A.equal(s.spellcraft.workshop.attempts[a.attemptId].status,'completed');
  if(p)A.deepEqual(s.spellcraft.workshop.attempts[a.attemptId].resourceReservation.settlement,rules.splitResearchResources(p.type,recipe,'success'));
  A.deepEqual(resources(),expected,id+' no second charge');A.equal(awards()[id].xpHundredths,quote.baseXP*120);
  A.equal((await api.completeResearch(q)).replayed,true,id+' completion replay');
  A.deepEqual(resources(),expected,id+' replay neutral');A.deepEqual(protectedState(),original,id+' no unrelated reward');
  seen.add(id);count[p?'paid':'free']++;if(a.trial!=='arcane-structured-v1')count.reference++;
  A.ok(!api.listResearch().rows.some(r=>r.taskId===id),id+' completion hides lesson');
  console.log('PASS native curriculum '+id+' / '+(p?p.type:'free'));
 }
 A.deepEqual(count,{free:86,paid:37,reference:3,failed:37,aborted:37});
 A.equal(seen.size,123);A.equal(api.listResearch().rows.length,0);
 await g.flush();const saved=JSON.parse(await g.loadSave(2));
 A.deepEqual(saved.spellcraft.workshop.research.awards,awards());
 A.deepEqual(saved.spellcraft.workshop.attempts,s.spellcraft.workshop.attempts);
 A.deepEqual(saved.hero.mats,s.hero.mats);
 console.log('PASS all 123 native curriculum lessons / 37 paid success, failure and abort cycles / persisted');
});
