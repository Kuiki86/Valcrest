// Decision 97: a finished discovery that led to no existing spell may be shown to
// the Magischer Zirkel. Real local Discovery host and research, real game functions.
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

function setup(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','spellcraftOpenLedgerSandbox','SUBJ','MATS','saveOriginal:save','flush','loadSave','spellcraftCircleCandidates','spellcraftCircleLetter','spellcraftCircleRemember','spellcraftCircleMentor'],{storage});
 g.newGame({name:'Test',gender:'w',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=2;
 const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=480;s.present=[g.SUBJ.elementar[1]];
 s.hero.mana=400;s.hero.cores=['funke'];s.spells=s.spells.filter(sp=>sp.core==='funke');
 for(const k of Object.keys(g.MATS))s.hero.mats[k]=40;
 s.spellcraft={revision:0};g.saveOriginal();
 const p=g.spellcraftNativeWorkshopPorts(),game={...p.game,save:g.saveOriginal};
 const host=b.createNativeDiscoveryHost({enabled:true,game,openIsolated:p.openIsolated,openLedgerSandbox:g.spellcraftOpenLedgerSandbox});
 const workshop=b.createNativeResearchWorkshop({enabled:true,game,openIsolated:p.openIsolated});
 return {g,s,host,workshop};
}
let n=0;
const cmd=(s,type,discoveryId,extra={})=>({type,requestId:'req-'+(++n),discoveryId,expectedSaveRevision:s.persist.revision,expectedRunId:s.persist.run_id,...extra});
const draft={kind:'core',title:'Glutfunke',intent:'Ein Funke, der mehr will.'};
async function answerAll(s,host,id,prefer={}){
 for(let i=0;i<10;i++){
  const r=(await host.readScreen()).records.find(x=>x.id===id),q=r.questions.find(q=>q.choices.length);
  if(!q)return r;
  await host.execute(cmd(s,'answer',id,{answer:{field:q.field,choiceId:(q.choices.find(x=>x.id===prefer[q.field])??q.choices[0]).id}}));
 }
 throw Error('QUESTIONS_DID_NOT_CONVERGE');
}
async function researchAll(s,workshop,id){
 for(let i=0;i<6;i++){
  const row=workshop.listResearch().rows.find(x=>x.discoveryId===id);if(!row)return i;
  s.min=480;s.hero.mana=400;
  const o=await workshop.openResearch({requestId:'open-'+(++n),expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,discoveryId:id,planId:row.planId,assignmentId:row.assignmentId});
  const t=s.spellcraft.workshop.attempts[o.attemptId],m=modelFor(t.taskId);
  const done=await workshop.completeResearch({requestId:'done-'+(++n),attemptId:o.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer:m.solve(m.generate(t.taskId,t.seed,false))[0]});
  A.equal(done.success,true,t.taskId);
 }
 throw Error('RESEARCH_DID_NOT_FINISH');
}
const research=async(x,id,d,prefer={})=>{
 const {s,host,workshop}=x;
 await host.execute(cmd(s,'create',id,{draft:d}));await answerAll(s,host,id,{primarySchoolId:'school:hervor',...prefer});
 await host.execute(cmd(s,'classify',id));await host.execute(cmd(s,'startResearch',id));await researchAll(s,workshop,id);
 A.equal(x.g.spellcraftCircleCandidates().length,0,'nothing to ask before the research is finished');
 await host.execute(cmd(s,'researchComplete',id));return (await host.readScreen()).records.find(r=>r.id===id);
};
const knowing=()=>{const x=setup();x.s.hero.cores=[...new Set([...x.s.hero.cores,...[...entries.values()].filter(e=>e.nativeProfile).map(e=>e.id)])];return x;};
const idea={kind:'tactic',title:'Funkentanz @alle',intent:'Funken #1 kreisen [hier](http://x.y) <b>um</b> den Gegner & blenden ihn.'};
test('only a discovery that led to no existing spell reaches the question; a rediscovery does not',async()=>{
 const a=setup();let r=await research(a,'D-a',idea);A.equal(r.rediscovery.status,'available','an existing spell is learned, not submitted');
 const k=knowing();r=await research(k,'D-k',idea);A.deepEqual(r.rediscovery,{status:'none',name:null});
});
test('the letter holds only the player\'s own idea, is neutral markdown and always fits a link',async()=>{
 const x=knowing(),{g,s}=x;s.hero.name='Geheimname';const r=await research(x,'D-l',idea),d=s.discovery.records[0],l=g.spellcraftCircleLetter(d,r),u=new URL(l.url);
 A.equal(u.origin+u.pathname,'https://github.com/Kuiki86/Valcrest/issues/new');A.equal(u.searchParams.get('title'),l.title);A.equal(u.searchParams.get('body'),l.body);
 A.equal([...u.searchParams.keys()].join(),'title,body');A.match(l.body,/Funken \\#1 kreisen \\\[hier\\\]/);A.ok(!/@/.test(l.title+l.body));A.ok(!l.body.includes('<b>'));A.match(l.body,/Kampftaktik/);
 for(const secret of ['Geheimname',s.persist.run_id,'D-l',d.ownerId])A.ok(!l.body.includes(secret),secret);
 const long=g.spellcraftCircleLetter({...d,draft:{...d.draft,title:'ü'.repeat(120),intent:'ä#'.repeat(1000)}},r);A.ok(long.url.length<=7000,String(long.url.length));
 A.equal(g.spellcraftCircleMentor(r),g.SUBJ.elementar[1].replace(/^die /,'').split(',')[0]);
});
test('the mentor asks again another day after "not yet", never after sending, and again after a revision; saved',async()=>{
 const x=knowing(),{g,s,host}=x;await research(x,'D-q',idea);const d=s.discovery.records[0],n=()=>g.spellcraftCircleCandidates().length;
 const hero=structuredClone(s.hero),disc=structuredClone(s.discovery);A.equal(n(),1);
 g.spellcraftCircleRemember(d,'later');A.equal(n(),0);s.day++;A.equal(n(),1);
 g.spellcraftCircleRemember(d,'sent');A.equal(n(),0);s.day++;A.equal(n(),0);
 A.deepEqual(s.hero,hero,'no reward, no cost');A.deepEqual(s.discovery,disc);A.ok(g.persistValid(s));
 await host.readScreen();g.saveOriginal();await g.flush();A.equal(JSON.parse(await g.loadSave(2)).circle['D-q'].status,'sent');
 s.circle['D-q'].revision--;A.equal(n(),1,'a revised discovery may be shown again');delete s.circle;A.equal(n(),1,'old saves without the field');
 s.discovery.runId='other';A.equal(n(),0);
});
test('every material can be carried into the spellbook, also those without an element (Bindungsessenz)',()=>{
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','MATS','spellView']);
 g.newGame({name:'Test',gender:'w',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();
 for(const k of Object.keys(g.MATS))g.S().hero.mats[k]=1;
 A.ok('ess_bindung' in g.MATS);A.ok(g.spellView().includes(g.MATS.ess_bindung));
});
