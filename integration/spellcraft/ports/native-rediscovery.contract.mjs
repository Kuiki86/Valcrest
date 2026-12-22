// Decision 59: rediscovery after research. Local Discovery host through the generated browser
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

function setup(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','spellcraftOpenLedgerSandbox','SUBJ','MATS','saveOriginal:save','flush','loadSave'],{storage});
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
// The expected result follows only from catalogue data: the simplest native
// core with exactly Funke's mechanism that the hero does not know.
const funke=entries.get('funke'),fp=x=>JSON.stringify({t:x.draft.profile.trigger,g:x.draft.profile.target,c:x.draft.profile.contexts,o:x.draft.profile.operations.map(({parameterProfileId,...o})=>o)});
const expected=[...entries.values()].filter(e=>e.nativeProfile&&e.id!=='funke'&&fp(e)===fp(funke)).sort((a,b)=>a.costs.baseMana-b.costs.baseMana)[0];

test('decision 59: research completes, the matching unknown native core is rediscovered as experimental, revision revokes it',async()=>{
 A.ok(expected,'catalogue has another native core with Funke\'s mechanism');
 const {g,s,host,workshop}=setup();
 await host.execute(cmd(s,'create','D-r',{draft}));
 await answerAll(s,host,'D-r',{primarySchoolId:'school:hervor'});
 await host.execute(cmd(s,'classify','D-r'));await host.execute(cmd(s,'startResearch','D-r'));
 let r=(await host.readScreen()).records[0];
 A.equal(r.actions.includes('researchComplete'),false,'not before the lessons are solved');
 await A.rejects(host.execute(cmd(s,'researchComplete','D-r')),/RESEARCH_INCOMPLETE/);
 A.ok(await researchAll(s,workshop,'D-r')>0);
 r=(await host.readScreen()).records[0];A.ok(r.actions.includes('researchComplete'));
 await host.execute(cmd(s,'researchComplete','D-r'));
 A.equal(s.discovery.records[0].stage,'balancing');
 r=(await host.readScreen()).records[0];
 A.deepEqual(r.rediscovery,{status:'available',name:expected.name});A.ok(r.actions.includes('rediscover'));
 const hero=structuredClone(s.hero),q=cmd(s,'rediscover','D-r');
 await host.execute(q);
 A.ok(s.hero.cores.includes(expected.id));
 const entry=s.spellcraft.rediscoveries['D-r'];
 A.equal(entry.core,expected.id);A.equal(entry.experimental,true);A.equal(entry.addedCore,true);
 const spell=s.spells.find(sp=>sp.id===entry.spellId);A.equal(spell.core,expected.id);
 A.deepEqual({...s.hero,cores:hero.cores},hero,'only the core list changes');
 const after=JSON.stringify(s);A.equal((await host.execute(q)).replayed,true);A.equal(JSON.stringify(s),after);
 r=(await host.readScreen()).records[0];A.deepEqual(r.rediscovery,{status:'granted',name:expected.name});A.equal(r.actions.includes('rediscover'),false);
 await A.rejects(host.execute(cmd(s,'rediscover','D-r')),/REDISCOVERY_UNAVAILABLE/);
 // Persisted in the existing save.
 g.saveOriginal();await g.flush();const restored=JSON.parse(await g.loadSave(2));
 A.equal(restored.spellcraft.rediscoveries['D-r'].core,expected.id);A.ok(restored.hero.cores.includes(expected.id));
 // Revising the discovery revokes exactly what the grant added.
 await host.execute(cmd(s,'revise','D-r',{draft:{...s.discovery.records[0].draft,intent:'Neu gedacht.'}}));
 A.equal(s.hero.cores.includes(expected.id),false);A.equal(s.spells.some(sp=>sp.id===entry.spellId),false);
 A.equal(s.spellcraft.rediscoveries['D-r'],undefined);A.ok(s.hero.cores.includes('funke'));
});

test('no rediscovery when the hero already knows every matching core; personal grants stay closed',async()=>{
 const {s,host,workshop}=setup();
 const same=[...entries.values()].filter(e=>e.nativeProfile&&fp(e)===fp(funke)).map(e=>e.id);
 s.hero.cores=[...new Set([...s.hero.cores,...same])];
 await host.execute(cmd(s,'create','D-k',{draft}));
 await answerAll(s,host,'D-k',{primarySchoolId:'school:hervor'});
 await host.execute(cmd(s,'classify','D-k'));await host.execute(cmd(s,'startResearch','D-k'));
 await researchAll(s,workshop,'D-k');await host.execute(cmd(s,'researchComplete','D-k'));
 const r=(await host.readScreen()).records[0];
 A.deepEqual(r.rediscovery,{status:'none',name:null});A.equal(r.actions.includes('rediscover'),false);
 await A.rejects(host.execute(cmd(s,'grantExperiment','D-k')),/LOCAL_DISCOVERY_ACTION_DISABLED/);
 A.equal(s.spellcraft.experimental,undefined);
});

test('decision 60: a fusion discovery of Arkanschild + Funke yields Flammenschild as a personal experimental spell; revision revokes it',async()=>{
 const {s,host,workshop}=setup();
 s.hero.cores=['funke','arkanschild'];
 const fusionDraft={kind:'fusion',title:'Glutwall',intent:'Ein Schild aus Funken.'};
 await host.execute(cmd(s,'create','D-f',{draft:fusionDraft}));
 await answerAll(s,host,'D-f',{primarySchoolId:'school:hervor',coreRoles:'cores:arkanschild.funke'});
 A.deepEqual(s.discovery.records[0].draft.coreRoles,['arkanschild','funke']);
 await host.execute(cmd(s,'classify','D-f'));await host.execute(cmd(s,'startResearch','D-f'));
 await researchAll(s,workshop,'D-f');await host.execute(cmd(s,'researchComplete','D-f'));
 let r=(await host.readScreen()).records[0];
 A.deepEqual(r.rediscovery,{status:'available',name:entries.get('pair:arkanschild:funke').name});
 const cores=[...s.hero.cores],spells=structuredClone(s.spells);
 await host.execute(cmd(s,'rediscover','D-f'));
 const p=s.spellcraft.personal['D-f'];
 A.equal(p.effectId,'pair:arkanschild:funke');A.equal(p.family,'elementShield');A.equal(p.rank,1);A.equal(p.experimental,true);
 A.deepEqual(s.hero.cores,cores);A.deepEqual(s.spells,spells,'a personal spell is not a native spellbook entry');
 r=(await host.readScreen()).records[0];A.equal(r.rediscovery.status,'granted');
 await host.execute(cmd(s,'revise','D-f',{draft:{...s.discovery.records[0].draft,intent:'Anders gedacht.'}}));
 A.equal(s.spellcraft.personal['D-f'],undefined);
});

test('decision 61: Arkane Stärkung from the lessons + Steinhaut yields Titanengestalt (boost family)',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.geist[1]];s.hero.cores=['steinhaut'];
 s.spellcraft.personal={'lesson-012':{schemaVersion:1,source:'lesson',experimental:false,effectId:'012',name:'Arkane Stärkung',family:'strengthening',rank:1}};
 const d={kind:'fusion',title:'Steinkraft',intent:'Stärke aus Stein.'};
 await host.execute(cmd(s,'create','D-b',{draft:d}));
 await answerAll(s,host,'D-b',{primarySchoolId:'school:verz',coreRoles:'cores:012.steinhaut'});
 A.deepEqual(s.discovery.records[0].draft.coreRoles,['012','steinhaut']);
 await host.execute(cmd(s,'classify','D-b'));await host.execute(cmd(s,'startResearch','D-b'));
 await researchAll(s,workshop,'D-b');await host.execute(cmd(s,'researchComplete','D-b'));
 const r=(await host.readScreen()).records[0];
 A.deepEqual(r.rediscovery,{status:'available',name:entries.get('pair:012:steinhaut').name});
 await host.execute(cmd(s,'rediscover','D-b'));
 const p=s.spellcraft.personal['D-b'];A.equal(p.effectId,'pair:012:steinhaut');A.equal(p.family,'boost');A.equal(p.experimental,true);
 // The lesson core is never revoked by Discovery steps.
 await host.execute(cmd(s,'revise','D-b',{draft:{...s.discovery.records[0].draft,intent:'Neu.'}}));
 A.equal(s.spellcraft.personal['D-b'],undefined);A.equal(s.spellcraft.personal['lesson-012'].effectId,'012');
});

test('decision 63: Segen der Vitalität from the lessons + Arkanschild yields Lebensbastion',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.natur[1]];s.hero.cores=['arkanschild'];
 s.spellcraft.personal={'lesson-019':{schemaVersion:1,source:'lesson',experimental:false,effectId:'019',name:'Segen der Vitalität',family:'vitality',rank:1}};
 await host.execute(cmd(s,'create','D-v',{draft:{kind:'fusion',title:'Lebenswall',intent:'Leben als Schutz.'}}));
 await answerAll(s,host,'D-v',{primarySchoolId:'school:licht',coreRoles:'cores:019.arkanschild'});
 await host.execute(cmd(s,'classify','D-v'));await host.execute(cmd(s,'startResearch','D-v'));
 await researchAll(s,workshop,'D-v');await host.execute(cmd(s,'researchComplete','D-v'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:019:arkanschild').name});
 await host.execute(cmd(s,'rediscover','D-v'));
 A.equal(s.spellcraft.personal['D-v'].family,'vitalityFusion');A.equal(s.spellcraft.personal['D-v'].effectId,'pair:019:arkanschild');
});

test('decision 65: Gestaltwandlung from the lessons + Trugbild yields Schattenpelz (transformation fusion)',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.natur[1]];s.hero.cores=['trugbild'];
 s.spellcraft.personal={'lesson-G-023':{schemaVersion:1,source:'lesson',experimental:false,effectId:'G-023',name:'Gestaltwandlung',family:'transformation',rank:1}};
 await host.execute(cmd(s,'create','D-t',{draft:{kind:'fusion',title:'Schattenfell',intent:'Tiergestalt im Schatten.'}}));
 await answerAll(s,host,'D-t',{primarySchoolId:'school:druide',coreRoles:'cores:G-023.trugbild'});
 await host.execute(cmd(s,'classify','D-t'));await host.execute(cmd(s,'startResearch','D-t'));
 await researchAll(s,workshop,'D-t');await host.execute(cmd(s,'researchComplete','D-t'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:G-023:trugbild').name});
 await host.execute(cmd(s,'rediscover','D-t'));
 A.equal(s.spellcraft.personal['D-t'].family,'transformationFusion');A.equal(s.spellcraft.personal['D-t'].effectId,'pair:G-023:trugbild');A.equal(s.spellcraft.personal['D-t'].experimental,true);
});

test('decision 67: Arkane Analyse from the lessons + Heiliges Licht yields Spektralanalyse (insight)',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.geist[1]];s.hero.cores=['heiligeslicht'];
 s.spellcraft.personal={'lesson-ERK-01':{schemaVersion:1,source:'lesson',experimental:false,effectId:'ERK-01',name:'Arkane Analyse',family:'analysis',rank:1}};
 await host.execute(cmd(s,'create','D-i',{draft:{kind:'fusion',title:'Lichtprisma',intent:'Licht zerlegt Magie.'}}));
 await answerAll(s,host,'D-i',{primarySchoolId:'school:erk',coreRoles:'cores:ERK-01.heiligeslicht'});
 await host.execute(cmd(s,'classify','D-i'));await host.execute(cmd(s,'startResearch','D-i'));
 await researchAll(s,workshop,'D-i');await host.execute(cmd(s,'researchComplete','D-i'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:ERK-01:heiligeslicht').name});
 await host.execute(cmd(s,'rediscover','D-i'));
 A.equal(s.spellcraft.personal['D-i'].family,'insight');A.equal(s.spellcraft.personal['D-i'].effectId,'pair:ERK-01:heiligeslicht');
});

test('decision 70: Imperativer Impuls from the lessons + Loa-Fluch yields Schreckensbefehl (command fusion)',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.geist[1]];s.hero.cores=['loafluch'];
 s.spellcraft.personal={'lesson-018':{schemaVersion:1,source:'lesson',experimental:false,effectId:'018',name:'Imperativer Impuls',family:'command',rank:1}};
 await host.execute(cmd(s,'create','D-c',{draft:{kind:'fusion',title:'Furchtwort',intent:'Ein Befehl voller Schrecken.'}}));
 await answerAll(s,host,'D-c',{primarySchoolId:'school:verz',coreRoles:'cores:018.loafluch'});
 await host.execute(cmd(s,'classify','D-c'));await host.execute(cmd(s,'startResearch','D-c'));
 await researchAll(s,workshop,'D-c');await host.execute(cmd(s,'researchComplete','D-c'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:018:loafluch').name});
 await host.execute(cmd(s,'rediscover','D-c'));
 A.equal(s.spellcraft.personal['D-c'].family,'commandFusion');A.equal(s.spellcraft.personal['D-c'].effectId,'pair:018:loafluch');
});

test('decision 72: Zeitriss + Zeitschleife yield Zeitstasis (stasis family)',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.elementar[1]];s.hero.cores=['zeitriss','zeitschleife'];s.spellcraft.personal={};
 await host.execute(cmd(s,'create','D-z',{draft:{kind:'fusion',title:'Stillstand',intent:'Die Zeit hält an.'}}));
 await answerAll(s,host,'D-z',{primarySchoolId:'school:chrono',coreRoles:'cores:zeitriss.zeitschleife'});
 await host.execute(cmd(s,'classify','D-z'));await host.execute(cmd(s,'startResearch','D-z'));
 await researchAll(s,workshop,'D-z');await host.execute(cmd(s,'researchComplete','D-z'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:zeitriss:zeitschleife').name});
 await host.execute(cmd(s,'rediscover','D-z'));
 A.equal(s.spellcraft.personal['D-z'].family,'stasis');A.equal(s.spellcraft.personal['D-z'].effectId,'pair:zeitriss:zeitschleife');
});

test('decision 73: Arkane Nullzone + Arkane Analyse from the lessons yield Gezielter Bann',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.geist[1]];s.hero.cores=[];
 s.spellcraft.personal={'lesson-004':{schemaVersion:1,source:'lesson',experimental:false,effectId:'004',name:'Arkane Nullzone',family:'nullzone',rank:1},'lesson-ERK-01':{schemaVersion:1,source:'lesson',experimental:false,effectId:'ERK-01',name:'Arkane Analyse',family:'analysis',rank:1}};
 await host.execute(cmd(s,'create','D-b',{draft:{kind:'fusion',title:'Bannblick',intent:'Einen Zauber gezielt lösen.'}}));
 await answerAll(s,host,'D-b',{primarySchoolId:'school:bann',coreRoles:'cores:004.ERK-01'});
 await host.execute(cmd(s,'classify','D-b'));await host.execute(cmd(s,'startResearch','D-b'));
 await researchAll(s,workshop,'D-b');await host.execute(cmd(s,'researchComplete','D-b'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:004:ERK-01').name});
 await host.execute(cmd(s,'rediscover','D-b'));
 A.equal(s.spellcraft.personal['D-b'].family,'bann');
});

test('decision 74: Arkane Nullzone + Sphärensensorik from the lessons yield Gegenzauber (reaction)',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.geist[1]];s.hero.cores=[];
 s.spellcraft.personal={'lesson-004':{schemaVersion:1,source:'lesson',experimental:false,effectId:'004',name:'Arkane Nullzone',family:'nullzone',rank:1},'lesson-ERK-02':{schemaVersion:1,source:'lesson',experimental:false,effectId:'ERK-02',name:'Sphärensensorik',family:'sensor',rank:1}};
 await host.execute(cmd(s,'create','D-g',{draft:{kind:'fusion',title:'Gegenwort',intent:'Einen Zauber im Entstehen brechen.'}}));
 await answerAll(s,host,'D-g',{primarySchoolId:'school:bann',coreRoles:'cores:004.ERK-02'});
 await host.execute(cmd(s,'classify','D-g'));await host.execute(cmd(s,'startResearch','D-g'));
 await researchAll(s,workshop,'D-g');await host.execute(cmd(s,'researchComplete','D-g'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:004:ERK-02').name});
 await host.execute(cmd(s,'rediscover','D-g'));
 A.equal(s.spellcraft.personal['D-g'].family,'reaction');
});

test('decision 76: Waffenschöpfung from the lessons + Funke yield the fire blade (construct fusion)',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.verboten[1]];s.hero.cores=['funke'];
 s.spellcraft.personal={'lesson-010':{schemaVersion:1,source:'lesson',experimental:false,effectId:'010',name:'Arkane Waffenschöpfung',family:'construct',rank:1}};
 await host.execute(cmd(s,'create','D-w',{draft:{kind:'fusion',title:'Glutklinge',intent:'Eine schwebende Klinge aus Feuer.'}}));
 await answerAll(s,host,'D-w',{primarySchoolId:'school:beschw',coreRoles:'cores:010.funke'});
 await host.execute(cmd(s,'classify','D-w'));await host.execute(cmd(s,'startResearch','D-w'));
 await researchAll(s,workshop,'D-w');await host.execute(cmd(s,'researchComplete','D-w'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:010:funke').name});
 await host.execute(cmd(s,'rediscover','D-w'));
 A.equal(s.spellcraft.personal['D-w'].family,'constructFusion');A.equal(s.spellcraft.personal['D-w'].effectId,'pair:010:funke');
});

test('decision 78: Wesenbeschwörung + Funke yield the Feuerelementar (summon fusion)',async()=>{
 const {g,s,host,workshop}=setup();
 s.present=[g.SUBJ.verboten[1]];s.hero.cores=['funke'];
 s.spellcraft.personal={'lesson-G-026':{schemaVersion:1,source:'lesson',experimental:false,effectId:'G-026',name:'Wesenbeschwörung',family:'summon',rank:1}};
 await host.execute(cmd(s,'create','D-e',{draft:{kind:'fusion',title:'Flammengeist',intent:'Ein Wesen aus Feuer, das an meiner Seite kämpft.'}}));
 await answerAll(s,host,'D-e',{primarySchoolId:'school:beschw',coreRoles:'cores:G-026.funke'});
 await host.execute(cmd(s,'classify','D-e'));await host.execute(cmd(s,'startResearch','D-e'));
 await researchAll(s,workshop,'D-e');await host.execute(cmd(s,'researchComplete','D-e'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('pair:G-026:funke').name});
 await host.execute(cmd(s,'rediscover','D-e'));
 A.equal(s.spellcraft.personal['D-e'].family,'summonFusion');A.equal(s.spellcraft.personal['D-e'].effectId,'pair:G-026:funke');
});

// Decision 92: every bound fusion and form can be discovered by a hero who knows only its cores.
const nativeCore=new Set([...entries.values()].filter(e=>e.kind==='core'&&e.nativeProfile).map(e=>e.id));
const teach=(s,ids)=>{s.hero.cores=ids.filter(k=>nativeCore.has(k));s.spellcraft.personal=Object.fromEntries(ids.filter(k=>!nativeCore.has(k)).map(k=>['lesson-'+k,{schemaVersion:1,source:'lesson',experimental:false,effectId:k,name:entries.get(k).name,family:'lesson',rank:1}]));};
test('decision 92: every bound fusion and form reaches its research assignment from its own cores',async()=>{
 const {familyOf}=require('./local-discovery-host.js'),failed=[];let checked=0;
 for(const e of entries.values()){
  if(!['fusion','form'].includes(e.kind)||!familyOf(e))continue;
  const {g,s,host}=setup(),roles=[...e.coreRoles].sort();teach(s,roles);
  for(const x of Object.values(g.SUBJ))(s.npcs??={})[x[1]]??={};
  try{
   const schools=new Set((await host.readScreen()).schools.map(x=>x.id)),school=roles.map(k=>entries.get(k).schoolId).find(x=>schools.has(x));
   await host.execute(cmd(s,'create','D-a',{draft:{kind:e.kind==='form'?'variant':'fusion',title:'Probe',intent:'Probe.'}}));
   await answerAll(s,host,'D-a',{...(school?{primarySchoolId:'school:'+school}:{}),sourceAbilityId:'ability:'+roles[0],coreRoles:'cores:'+roles.join('.')});
   await host.execute(cmd(s,'classify','D-a'));await host.execute(cmd(s,'startResearch','D-a'));
   A.ok(s.discovery.records[0].researchAssignment);checked++;
  }catch(err){failed.push(e.id+' '+err.message);}
 }
 A.deepEqual(failed,[]);A.ok(checked>=100,String(checked));
});
test('decision 92: a hero with every core still sees every pair, core by core',async()=>{
 const {s,host}=setup(),all=[...entries.values()].filter(e=>e.kind==='core').map(e=>e.id);teach(s,all);
 await host.execute(cmd(s,'create','D-p',{draft:{kind:'fusion',title:'Paar',intent:'Paar.'}}));
 const q=(await host.readScreen()).records[0].questions.find(q=>q.field==='coreRoles');
 A.equal(q.choices.length,all.length*(all.length-1));A.ok(q.choices.every(c=>c.parts.length===2));
 for(const e of entries.values())if(e.kind==='fusion'&&e.coreRoles.length===2)A.ok(q.choices.some(c=>c.id==='cores:'+[...e.coreRoles].sort().join('.')),e.id);
});
test('decision 92: a variant of Arkane Desintegration yields the Erosionsfeld',async()=>{
 const {g,s,host,workshop}=setup();teach(s,['015']);s.present=[g.SUBJ.bann[1]];
 await host.execute(cmd(s,'create','D-e',{draft:{kind:'variant',title:'Zerfall in der Fläche',intent:'Der Strahl wird breit.'}}));
 await answerAll(s,host,'D-e',{primarySchoolId:'school:verw',sourceAbilityId:'ability:015'});
 await host.execute(cmd(s,'classify','D-e'));await host.execute(cmd(s,'startResearch','D-e'));await researchAll(s,workshop,'D-e');await host.execute(cmd(s,'researchComplete','D-e'));
 A.deepEqual((await host.readScreen()).records[0].rediscovery,{status:'available',name:entries.get('form:015:flaeche').name});
 await host.execute(cmd(s,'rediscover','D-e'));A.equal(s.spellcraft.personal['D-e'].effectId,'form:015:flaeche');A.equal(s.spellcraft.personal['D-e'].family,'structureFusion');
});
test('decision 92: when a mentor has nothing new left, a solved lesson is set again without research XP',async()=>{
 const {g,s,host,workshop}=setup();s.present=[g.SUBJ.geist[1]];let seen=0;
 for(let i=0;i<14;i++){
  const id='D-n'+i;teach(s,['012','steinhaut']);s.hero.level=20;for(const k of Object.keys(g.MATS))s.hero.mats[k]=40;
  await host.execute(cmd(s,'create',id,{draft:{kind:'fusion',title:'Wieder',intent:'Wieder.'}}));await answerAll(s,host,id,{primarySchoolId:'school:verz',coreRoles:'cores:012.steinhaut'});
  await host.execute(cmd(s,'classify',id));await host.execute(cmd(s,'startResearch',id));
  const plan=s.discovery.records.find(d=>d.id===id).researchAssignment.assignment.tasks.filter(t=>t.required),awards=structuredClone(s.spellcraft.workshop?.research?.awards??{}),repeat=plan.every(t=>Object.hasOwn(awards,t.taskId));
  A.ok(plan.length>0);A.ok(await researchAll(s,workshop,id)>0,'a real attempt is still needed');await host.execute(cmd(s,'researchComplete',id));
  if(repeat){seen++;A.deepEqual(s.spellcraft.workshop.research.awards,awards,'no second award');}
 }
 A.ok(seen>=3,String(seen));
});
test('decision 92: two cores without a fusion leave 3 Arkanstaub once per pair, and a clear answer',async()=>{
 const {s,host,workshop}=setup(),paired=new Set([...entries.values()].filter(e=>e.kind==='fusion').map(e=>[...e.coreRoles].sort().join('+')));A.equal(paired.has('blutpakt+funke'),false);
 for(const [id,reward] of [['D-x',3],['D-y',0]]){teach(s,['funke','blutpakt']);
  await host.execute(cmd(s,'create',id,{draft:{kind:'fusion',title:'Blutglut',intent:'Feuer im Blut.'}}));await answerAll(s,host,id,{primarySchoolId:'school:hervor',coreRoles:'cores:blutpakt.funke'});
  await host.execute(cmd(s,'classify',id));await host.execute(cmd(s,'startResearch',id));await researchAll(s,workshop,id);const dust=s.hero.mats.staub;await host.execute(cmd(s,'researchComplete',id));
  A.equal(s.hero.mats.staub-dust,reward);A.deepEqual((await host.readScreen()).records.find(r=>r.id===id).rediscovery,{status:'none',name:null,noBond:true,reward});}
});
