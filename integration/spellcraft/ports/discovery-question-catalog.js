'use strict';
// Decision 57 (way 1): Discovery answer choices come only from building
// blocks that existing, executable spells already use. Nothing is invented:
// every choice points at a typed catalog profile (typed <=> local executor,
// asserted by catalog-source.host.mjs) that the hero already knows. Labels
// name those known spells; unknown spells never appear (no spoilers).
const c=require('./catalog');
const copy=x=>structuredClone(x);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const fail=code=>{throw Error(code);};
const MAX_ROWS=8,MAX_CHOICES=128,MAX_LABEL=180;
// Every ordered pair of known cores (decision 92): a cut list hid the cores at its end.
const MAX_PAIRS=4096;
// Countermeasures: operations of existing spells whose engine effect is to
// suppress, block, dispel or resist another effect.
const COUNTER_OPERATIONS=Object.freeze(['dispel','counter','nullzone','ward','seal','banWard','breakCurse','sealBreak',
 'barrier','elementShield','silence','status-resistance','fear-resistance',
 // Native protective cores (decision 58): shield and deflection.
 'shield','deflect']);
const TRIGGER_LABEL=Object.freeze({cast:'Beim Wirken',prepare:'Vorbereitet als Reaktion',begin:'Als Ritual begonnen'});
const CONTEXT_LABEL=Object.freeze({combat:'Im Kampf',world:'In der Welt'});
const quote=n=>'„'+n+'“';
function examples(rows){
 const names=[...new Set(rows.map(r=>r.name))].sort((a,b)=>a.localeCompare(b,'de'));
 const shown=names.slice(0,2).map(quote).join(', ')+(names.length>2?' u. a.':'');
 return shown;
}
function label(head,rows){
 const s=head+' – wie bei '+examples(rows);
 return s.length<=MAX_LABEL?s:s.slice(0,MAX_LABEL-1)+'…';
}
const opKey=o=>[o.capabilityId,o.operationId,o.targetId??'',o.elementId??'',o.statusId??''].join('/');
const bare=o=>{const {parameterProfileId,...rest}=o;return rest;};
// Known executable profiles of the hero.
function knownProfiles(spellCatalog,knownEffectIds){
 if(!Array.isArray(knownEffectIds)||!knownEffectIds.every(id))fail('QUESTION_KNOWN_EFFECTS');
 const known=new Set(knownEffectIds);
 return spellCatalog.entries.filter(e=>known.has(e.id)&&e.draft?.profile)
  .map(e=>({id:e.id,name:typeof e.name==='string'&&e.name.trim()?e.name:e.id,kind:e.kind,schoolId:e.schoolId??null,
   coreRoles:Array.isArray(e.coreRoles)?e.coreRoles:[],profile:e.draft.profile}))
  .sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
}
// A fusion belongs to the schools of its cores.
function schoolsOf(row,byId){
 if(row.schoolId)return [row.schoolId];
 return [...new Set(row.coreRoles.map(k=>byId.get(k)?.schoolId).filter(Boolean))];
}
function grouped(rows,keyOf){
 const m=new Map();
 for(const r of rows)for(const k of keyOf(r)){if(!m.has(k))m.set(k,[]);if(!m.get(k).includes(r))m.get(k).push(r);}
 return [...m.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0);
}
const cap=list=>list.slice(0,MAX_CHOICES);
function choiceId(prefix,key){return (prefix+':'+c.hash(key).slice(0,24));}
function deriveQuestionRows({state,registry,spellCatalog,knownEffectIds,visibleSchoolIds,questions}){
 if(!state?.draft||typeof questions!=='function')fail('QUESTION_INPUT');
 if(!Array.isArray(visibleSchoolIds)||!visibleSchoolIds.every(id))fail('QUESTION_VISIBLE_SCHOOLS');
 const open=new Set(questions(state.draft,registry).filter(q=>q.owner==='player').map(q=>q.field));
 const all=knownProfiles(spellCatalog,knownEffectIds),byId=new Map(spellCatalog.entries.map(e=>[e.id,e]));
 const d=state.draft;
 // Once a school is chosen, offer only blocks of spells in that school.
 const scope=d.primarySchoolId?all.filter(r=>schoolsOf(r,byId).some(s=>s===d.primarySchoolId||(d.secondarySchoolIds??[]).includes(s))):all;
 const rows=[];
 if(open.has('primarySchoolId')){
  const seen=new Set(visibleSchoolIds),schools=registry&&spellCatalog?c.snapshot().schools.filter(s=>seen.has(s.id)&&typeof s.name==='string'&&s.name.trim()&&['resolved','missing-asset'].includes(registry.resolveSchool(s.id,s.kind).status)):[];
  const choices=schools.map(s=>({id:'school:'+s.id,label:s.name,value:{id:s.id,kind:s.kind}}));
  if(choices.length)rows.push({field:'primarySchoolId',choices:cap(choices)});
 }
 if(open.has('sourceAbilityId')){
  const choices=scope.map(r=>({id:'ability:'+r.id,label:quote(r.name),value:r.id}));
  if(choices.length)rows.push({field:'sourceAbilityId',choices:cap(choices)});
 }
 if(open.has('coreRoles')){
  // Ordered cost roles stay ordered; all known cores (fusions cross schools,
  // decision 60), never unknown ones.
  const cores=all.filter(r=>r.kind==='core'),choices=[];
  for(const a of cores)for(const b of cores)if(a!==b)choices.push({id:'cores:'+a.id+'.'+b.id,label:quote(a.name)+' + '+quote(b.name),parts:[a.name,b.name],value:[a.id,b.id]});
  if(choices.length)rows.push({field:'coreRoles',choices:choices.slice(0,MAX_PAIRS)});
 }
 if(open.has('trigger')){
  const choices=grouped(scope,r=>[r.profile.trigger]).filter(([k])=>id(k)).map(([k,rs])=>({id:'trigger:'+k,label:label(TRIGGER_LABEL[k]??k,rs),value:k}));
  if(choices.length)rows.push({field:'trigger',choices:cap(choices)});
 }
 if(open.has('target')){
  const choices=grouped(scope,r=>[r.profile.target]).filter(([k])=>id(k)).map(([k,rs])=>({id:'target:'+k,label:label('Ziel',rs),value:k}));
  if(choices.length)rows.push({field:'target',choices:cap(choices)});
 }
 if(open.has('operations')){
  const ops=new Map();
  for(const r of scope)for(const o of r.profile.operations){const k=opKey(o);if(!ops.has(k))ops.set(k,{op:bare(o),rows:[]});ops.get(k).rows.push(r);}
  const choices=[...ops.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,{op,rows:rs}])=>({id:choiceId('op',k),label:label('Wirkung',rs),value:[copy(op)]}));
  if(choices.length)rows.push({field:'operations',choices:cap(choices)});
 }
 if(open.has('contexts')){
  const choices=grouped(scope,r=>r.profile.contexts).filter(([k])=>id(k)).map(([k,rs])=>({id:'context:'+k,label:label(CONTEXT_LABEL[k]??k,rs),value:[k]}));
  if(choices.length)rows.push({field:'contexts',choices:cap(choices)});
 }
 if(open.has('counterIds')){
  // Countermeasures need not share the school: any known countering spell.
  const choices=all.filter(r=>r.profile.operations.some(o=>COUNTER_OPERATIONS.includes(o.operationId)))
   .map(r=>({id:'counter:'+r.id,label:quote(r.name),value:[r.id]}));
  if(choices.length)rows.push({field:'counterIds',choices:cap(choices)});
 }
 return rows.slice(0,MAX_ROWS);
}
// Stamped wrapper in the questions-bridge / ui-bridge format.
function deriveQuestionOptions(input){
 const {state,registry,saveRevision,epoch}=input;
 if(!Number.isSafeInteger(saveRevision)||!Number.isSafeInteger(epoch))fail('QUESTION_STAMP');
 if(registry?.sourceRevision!==state?.catalogRevision||state.catalogRevision!==c.revision)fail('QUESTION_CATALOG_REVISION');
 return {verified:true,ownerId:state.ownerId,discoveryId:state.id,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,
  saveRevision,epoch,rows:deriveQuestionRows(input)};
}
module.exports={deriveQuestionOptions,deriveQuestionRows,COUNTER_OPERATIONS,MAX_CHOICES,MAX_PAIRS};
