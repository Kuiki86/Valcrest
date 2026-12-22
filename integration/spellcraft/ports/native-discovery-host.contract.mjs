// Decision 57 part 2: local Discovery host through the generated browser
// runtime against the real native game and the existing save. Liber
// Inventorum path: create -> answer (known executable spells only) ->
// classify -> research assignment from the original curriculum -> workshop.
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
const bundle=path.join(root,'data','spellcraft-workshop-runtime.discovery-'+process.pid+'.mjs');
execFileSync('node',[path.join(ports,'build-workshop-browser.cjs'),bundle],{cwd:root,stdio:'pipe'});
globalThis.ValcrestSpellcraftNativePrimitives=require(path.join(root,'data/spellcraft-native-primitives.js'));
let b;try{b=await import(bundle);}finally{fs.rmSync(bundle,{force:true});}
const c=require('./catalog.js'),design=require('./research-index.js').designSnapshot();
const arc=path.join(root,'integration/arcane-research/core');
const models=[require(arc+'/arcana/model'),require(arc+'/mechanica/model'),require(arc+'/labs/core')];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(arc+'/labs/'+n);
const modelFor=id=>models.find(m=>m.ids.includes(id)),corvin='npc_magister-corvin-hale';
const entries=new Map(c.spellSnapshot().entries.map(e=>[e.id,e]));

function setup({known=['002'],starter=true}={}){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','spellcraftOpenLedgerSandbox','SUBJ','saveOriginal:save','flush','loadSave'],{storage});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=3;
 const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.bann[1]];
 s.hero.mana=60;Object.assign(s.hero.mats,{staub:9,erz:9,teile:9,ess_feuer:9,ess_frost:9,ess_blitz:9,tinte:9});
 s.spellcraft={revision:0,progress:{coreMastery:Object.fromEntries(known.map(k=>[k,1]))}};
 if(!starter){s.hero.cores=[];s.spells=[];}
 g.saveOriginal();
 A.equal(s.discovery,undefined);
 const p=g.spellcraftNativeWorkshopPorts(),game={...p.game,save:g.saveOriginal};
 const host=b.createNativeDiscoveryHost({enabled:true,game,openIsolated:p.openIsolated,openLedgerSandbox:g.spellcraftOpenLedgerSandbox});
 const workshop=b.createNativeResearchWorkshop({enabled:true,game,openIsolated:p.openIsolated});
 return {g,s,host,workshop};
}
let n=0;
const cmd=(s,type,discoveryId,extra={})=>({type,requestId:'req-'+(++n),discoveryId,expectedSaveRevision:s.persist.revision,expectedRunId:s.persist.run_id,...extra});
const draft={kind:'core',title:'Runensiegel',intent:'Eine Rune, die einen Durchgang versiegelt.'};
async function answerAll(s,host,id,prefer={}){
 for(let i=0;i<10;i++){
  const r=(await host.readScreen()).records.find(x=>x.id===id),q=r.questions.find(q=>q.choices.length);
  if(!q)return r;
  const choice=q.choices.find(x=>x.id===prefer[q.field])??q.choices[0];
  await host.execute(cmd(s,'answer',id,{answer:{field:q.field,choiceId:choice.id}}));
 }
 throw Error('QUESTIONS_DID_NOT_CONVERGE');
}

test('Liber Inventorum: create, answer, classify and start research on the existing save',async()=>{
 const {g,s,host,workshop}=setup();
 const screen=await host.readScreen();
 A.equal(screen.hostReady,true);A.equal(screen.canCreate,true);A.deepEqual(screen.records,[]);
 // Only schools of met or present mentors (Corvin: Runen, Verwandlung).
 A.deepEqual(screen.schools.map(x=>x.id).sort(),['runen','verw']);
 const before=s.persist.revision,hero=JSON.stringify(s.hero);
 const created=await host.execute(cmd(s,'create','D-runen',{draft}));
 A.equal(created.replayed,false);A.equal(s.persist.revision,before+1);A.equal(s.discovery.records[0].stage,'candidate');
 let r=await answerAll(s,host,'D-runen',{primarySchoolId:'school:runen'});
 const d=s.discovery.records[0].draft;
 A.equal(d.primarySchoolId,'runen');
 // Every answered building block comes from the one known spell (002).
 const known=entries.get('002').draft.profile;
 A.equal(d.profile.trigger,known.trigger);A.equal(d.profile.target,known.target);
 A.ok(known.operations.some(o=>{const {parameterProfileId,...x}=o;return JSON.stringify(x)===JSON.stringify(d.profile.operations[0]);}));
 A.deepEqual(r.questions.filter(q=>q.choices.length),[]);
 await host.execute(cmd(s,'classify','D-runen'));
 A.equal(s.discovery.records[0].stage,'classified');
 await host.execute(cmd(s,'startResearch','D-runen'));
 const state=s.discovery.records[0],a=state.researchAssignment.assignment;
 A.equal(state.stage,'researching');
 A.ok(a.tasks.length>0&&a.tasks.every(t=>t.mentorId===corvin)&&a.tasks.some(t=>t.required));
 for(const t of a.tasks){
  const lesson=design.tasks.find(x=>x.id===t.taskId);
  A.ok([lesson.leadMentorId,lesson.deputyMentorId].includes(corvin));
  if(t.effectId!==null)A.equal(t.purpose,'effect');
 }
 A.equal(JSON.stringify(s.hero),hero,'Discovery steps must not touch the hero');
 // Liber Inventorum shows the plan; the workshop offers the assignment.
 r=(await host.readScreen()).records[0];
 A.ok(r.research&&r.research.tasks.length===a.tasks.length);A.deepEqual(r.actions.filter(x=>x==='researchComplete'),[]);
 const rows=workshop.listResearch().rows.filter(x=>x.discoveryId==='D-runen');
 A.ok(rows.length>0&&rows.every(x=>x.study===false));
 // Persisted in the existing save.
 g.saveOriginal();await g.flush();const restored=JSON.parse(await g.loadSave(3));
 A.deepEqual(restored.discovery.records[0].researchAssignment,state.researchAssignment);
});

test('the assigned Discovery lesson runs in the workshop (decision 54 costs, research XP, no hero XP)',async()=>{
 const {s,host,workshop}=setup();
 await host.execute(cmd(s,'create','D-1',{draft}));
 await answerAll(s,host,'D-1',{primarySchoolId:'school:runen'});
 await host.execute(cmd(s,'classify','D-1'));await host.execute(cmd(s,'startResearch','D-1'));
 const row=workshop.listResearch().rows.find(x=>x.discoveryId==='D-1');
 A.ok(row,'the assigned lesson is offered');
 // Wächterrune (002) is the known spell: its registered lesson is assigned.
 A.equal(s.discovery.records[0].researchAssignment.assignment.tasks.find(t=>t.taskId===row.taskId).effectId,'002');
 const mats=structuredClone(s.hero.mats);
 const xp=s.hero.xp;
 const opened=await workshop.openResearch({requestId:'open-1',expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,discoveryId:row.discoveryId,planId:row.planId,assignmentId:row.assignmentId});
 const t=s.spellcraft.workshop.attempts[opened.attemptId],m=modelFor(t.taskId);
 const answer=m.solve(m.generate(t.taskId,t.seed,false))[0];
 A.ok(row.costs.materials.length>0);
 for(const x of row.costs.materials)A.equal(s.hero.mats[x.id],mats[x.id]-x.amount);
 const done=await workshop.completeResearch({requestId:'done-1',attemptId:opened.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer});
 A.equal(done.success,true);A.equal(s.hero.xp,xp);
 A.ok(s.spellcraft.workshop.research.awards[t.taskId].xpHundredths>0);
 A.equal(workshop.listResearch().rows.some(x=>x.discoveryId==='D-1'&&x.taskId===t.taskId),false);
});

test('replay, stale save, locked stages and no spoilers',async()=>{
 const {s,host}=setup();
 const q=cmd(s,'create','D-2',{draft});await host.execute(q);
 const snap=JSON.stringify(s);
 A.equal((await host.execute(q)).replayed,true);A.equal(JSON.stringify(s),snap);
 await A.rejects(host.execute({...cmd(s,'classify','D-2'),expectedSaveRevision:s.persist.revision-1}),/STALE_SAVE/);
 for(const type of ['grantExperiment','queueProposal','developerDecision'])
  await A.rejects(host.execute(cmd(s,type,'D-2')),/LOCAL_DISCOVERY_ACTION_DISABLED|COMMAND/);
 // Decision 59: research completion exists but only for a researching record.
 await A.rejects(host.execute(cmd(s,'researchComplete','D-2')),/LOCAL_DISCOVERY_STAGE/);
 await A.rejects(host.execute(cmd(s,'rediscover','D-2')),/REDISCOVERY_UNAVAILABLE/);
 A.equal(JSON.stringify(s),snap);
 const names=JSON.stringify((await host.readScreen()).records[0].questions);
 const knownIds=new Set(['002',...s.hero.cores]),knownNames=new Set([...knownIds].map(id=>entries.get(id).name));
 for(const e of entries.values())if(e.draft&&!knownIds.has(e.id)&&typeof e.name==='string'&&!knownNames.has(e.name))A.equal(names.includes('„'+e.name+'“'),false,'spoiler '+e.id);
 A.equal(s.spellcraft.experimental,undefined);
});

test('decision 58: a new hero gets building blocks from the starter cores',async()=>{
 const {s,host}=setup({known:[]});
 A.ok(s.hero.cores.length>0);
 await host.execute(cmd(s,'create','D-4',{draft}));
 const r=(await host.readScreen()).records[0];
 for(const f of ['trigger','target','operations','contexts'])A.ok(r.questions.find(q=>q.field===f).choices.length>0,f);
 // Only the hero's own cores appear by name.
 const known=new Set(s.hero.cores.map(id=>entries.get(id).name));
 for(const m of JSON.stringify(r.questions).matchAll(/„([^“]+)“/g))A.ok(known.has(m[1]),m[1]);
});

test('a hero without any known executable spell gets no building blocks (honest gap)',async()=>{
 const {s,host}=setup({known:[],starter:false});
 await host.execute(cmd(s,'create','D-3',{draft}));
 const r=(await host.readScreen()).records[0];
 A.ok(r.questions.find(q=>q.field==='primarySchoolId').choices.length>0);
 A.deepEqual(r.questions.filter(q=>q.field!=='primarySchoolId'&&q.choices.length),[]);
});


test('existing stale-catalogue discovery can be explicitly revised in the same native save',async()=>{
 const {s,host}=setup();
 await host.execute(cmd(s,'create','D-old',{draft}));
 const record=s.discovery.records[0];
 // Fixture for a save loaded after a catalogue publication. The player
 // cannot supply that revision in a command; the host recognizes it.
 record.catalogRevision='retired-catalog';
 const visible=(await host.readScreen()).records[0];
 A.equal(visible.stale,true);A.deepEqual(visible.actions,['revise']);
 const oldRev=record.revision,hero=structuredClone(s.hero);
 const rev=cmd(s,'revise','D-old',{draft:{...draft,intent:'Neue Ausrichtung.'}});
 await host.execute(rev);
 const fresh=s.discovery.records[0];A.equal(fresh.id,'D-old');A.equal(fresh.stage,'candidate');
 A.equal(fresh.revision,oldRev+1);A.equal(fresh.catalogRevision,c.revision);
 A.equal(fresh.draft.intent,'Neue Ausrichtung.');A.deepEqual(fresh.researchEvidence,[]);
 A.equal(s.discovery.records.length,1);A.deepEqual(s.hero,hero);
});
