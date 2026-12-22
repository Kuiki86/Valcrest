// Decision 57 way 1: Discovery question choices only from known, executable spells.
// Usage: node discovery-question-catalog.contract.mjs <integration/discovery>
import test from 'node:test';
import A from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import c from './catalog.js';
import qc from './discovery-question-catalog.js';
const dir=process.argv[2];
if(!dir||!dir.includes('discovery'))throw Error('Provide integration/discovery checkout');
const load=name=>import(pathToFileURL(resolve(dir,name+'.mjs')));
const {createRegistry}=await load('registry');
const {createDiscovery,questions}=await load('discovery');
const {answerPlayerQuestion,playerQuestionOptions}=await load('questions-bridge');
const registry=createRegistry(c.snapshot()),spellCatalog=c.spellSnapshot();
const typed=spellCatalog.entries.filter(e=>e.draft&&c.operation(e.id)!==undefined);
const byId=new Map(spellCatalog.entries.map(e=>[e.id,e]));
const schools=c.snapshot().schools.map(s=>s.id);
const fresh=(kind='core',extra={})=>createDiscovery({discoveryId:'D1',ownerId:'hero',catalogRevision:c.revision,draft:{kind,title:'Idee',intent:'Eine eigene Wirkung',...extra}});
const derive=(state,knownEffectIds,over={})=>qc.deriveQuestionOptions({state,registry,spellCatalog,knownEffectIds,visibleSchoolIds:schools,questions,saveRevision:3,epoch:1,...over});
const row=(o,f)=>o.rows.find(r=>r.field===f);
const bare=o=>{const {parameterProfileId,...rest}=o;return rest;};
const sameOp=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());

test('only known executable spells are sources; unknown names never appear',()=>{
 const o=derive(fresh(),['001']);
 const text=JSON.stringify(o.rows);
 A.ok(text.includes(byId.get('001').name));
 for(const e of typed)if(e.id!=='001'&&e.name!==byId.get('001').name)A.equal(text.includes('„'+e.name+'“'),false,'spoiler '+e.id);
 A.deepEqual(row(o,'trigger').choices.map(x=>x.value),[byId.get('001').draft.profile.trigger]);
 A.equal(derive(fresh(),['does-not-exist']).rows.filter(r=>r.field!=='primarySchoolId').length,0);
});

test('every operation, target, trigger and context choice is used by a known executable spell',()=>{
 const known=typed.map(e=>e.id);
 const o=derive(fresh(),known);
 for(const ch of row(o,'operations').choices){
  A.equal(ch.value.length,1);
  A.ok(typed.some(e=>e.draft.profile.operations.some(op=>sameOp(bare(op),ch.value[0]))),'invented operation '+ch.id);
 }
 for(const ch of row(o,'target').choices)A.ok(typed.some(e=>e.draft.profile.target===ch.value));
 for(const ch of row(o,'trigger').choices)A.ok(typed.some(e=>e.draft.profile.trigger===ch.value));
 for(const ch of row(o,'contexts').choices)A.ok(typed.some(e=>e.draft.profile.contexts.includes(ch.value[0])));
 A.ok(o.rows.length<=8&&o.rows.every(r=>r.choices.length<=(r.field==='coreRoles'?qc.MAX_PAIRS:qc.MAX_CHOICES)&&r.choices.every(x=>x.label.length<=180)));
 // The bridge accepts the full catalogue projection.
 A.equal(playerQuestionOptions(fresh(),registry,o).length,o.rows.length);
});

test('countermeasures are known spells with an existing counter operation',()=>{
 const known=typed.map(e=>e.id);
 const choices=row(derive(fresh(),known),'counterIds').choices;
 A.ok(choices.length>0);
 for(const ch of choices){
  const e=byId.get(ch.value[0]);
  A.ok(e.draft.profile.operations.some(op=>qc.COUNTER_OPERATIONS.includes(op.operationId)));
 }
 const counterIds=new Set(choices.map(x=>x.value[0]));
 for(const e of typed)if(e.draft.profile.operations.some(op=>qc.COUNTER_OPERATIONS.includes(op.operationId)))A.ok(counterIds.has(e.id));
});

test('school choice narrows building blocks to that school (fusions via their cores)',()=>{
 const known=typed.map(e=>e.id);
 const all=derive(fresh(),known);
 let state=answerPlayerQuestion(fresh(),{actorId:'hero',expectedRevision:0,field:'primarySchoolId',choiceId:'school:illu'},registry,all);
 A.equal(state.draft.primarySchoolId,'illu');
 const scoped=derive(state,known);
 A.equal(row(scoped,'primarySchoolId'),undefined);
 const illu=typed.filter(e=>e.schoolId==='illu'||(e.coreRoles??[]).some(k=>byId.get(k)?.schoolId==='illu'));
 for(const ch of row(scoped,'operations').choices)A.ok(illu.some(e=>e.draft.profile.operations.some(op=>sameOp(bare(op),ch.value[0]))));
 A.ok(row(scoped,'operations').choices.length<row(all,'operations').choices.length);
});

test('a full answer sequence produces a complete player profile through the real bridge',()=>{
 const known=typed.map(e=>e.id);
 let state=fresh();
 for(const field of ['primarySchoolId','trigger','target','operations','contexts','counterIds']){
  const o=derive(state,known),r=row(o,field);
  A.ok(r,'missing row '+field);
  state=answerPlayerQuestion(state,{actorId:'hero',expectedRevision:state.revision,field,choiceId:r.choices[0].id},registry,o);
 }
 A.deepEqual(questions(state.draft,registry).filter(q=>q.owner==='player'),[]);
 A.equal(derive(state,known).rows.length,0);
});

test('fusion and variant questions offer only known cores and abilities',()=>{
 const cores=typed.filter(e=>e.kind==='core').slice(0,3).map(e=>e.id);
 const f=row(derive(fresh('fusion'),cores),'coreRoles').choices;
 A.equal(f.length,6);
 A.ok(f.every(ch=>ch.value.length===2&&ch.value.every(k=>cores.includes(k))&&ch.value[0]!==ch.value[1]));
 const v=row(derive(fresh('variant'),cores),'sourceAbilityId').choices;
 A.deepEqual(v.map(x=>x.value).sort(),[...cores].sort());
});

test('stale or foreign stamps are rejected by the bridge',()=>{
 const known=typed.map(e=>e.id),s=fresh(),o=derive(s,known),ch=row(o,'trigger').choices[0].id;
 A.throws(()=>answerPlayerQuestion(s,{actorId:'hero',expectedRevision:0,field:'trigger',choiceId:ch},registry,{...o,discoveryRevision:1}),/QUESTION_OPTIONS/);
 A.throws(()=>answerPlayerQuestion(s,{actorId:'hero',expectedRevision:0,field:'trigger',choiceId:ch},registry,{...o,ownerId:'other'}),/QUESTION_OPTIONS/);
 A.throws(()=>answerPlayerQuestion(s,{actorId:'hero',expectedRevision:0,field:'trigger',choiceId:'trigger:invented'},registry,o),/CHOICE_UNAVAILABLE/);
 A.throws(()=>derive({...s,catalogRevision:'old'},known),/QUESTION_CATALOG_REVISION/);
 A.throws(()=>derive(s,known,{saveRevision:undefined}),/QUESTION_STAMP/);
});
