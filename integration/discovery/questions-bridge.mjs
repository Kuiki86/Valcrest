import {questions,validateDraft,reviseDiscovery} from './discovery.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const copy=x=>JSON.parse(JSON.stringify(x));
const check=(x,c)=>{if(!x)throw Error(c);};
const fields=new Set(['primarySchoolId','coreRoles','sourceAbilityId','trigger','target','operations','contexts','counterIds']);
// Ordered core pairs grow with the square of the known cores (59 cores: 3422 pairs).
const limit=field=>field==='coreRoles'?4096:128;
const partsOk=p=>p===undefined||Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==='string'&&x.trim()&&x.length<=90);
function validateOptions(state,registry,options){
 check(options?.verified===true&&options.ownerId===state.ownerId&&options.discoveryId===state.id&&options.discoveryRevision===state.revision&&options.catalogRevision===state.catalogRevision&&registry.sourceRevision===state.catalogRevision&&Array.isArray(options.rows)&&options.rows.length<=8,'QUESTION_OPTIONS');
 const open=new Set(questions(state.draft,registry).filter(x=>x.owner==='player').map(x=>x.field)),seen=new Set();
 for(const r of options.rows){
  check(fields.has(r?.field)&&open.has(r.field)&&!seen.has(r.field)&&Array.isArray(r.choices)&&r.choices.length<=limit(r.field),'QUESTION_FIELD');
  seen.add(r.field);const ids=new Set();
  for(const c of r.choices){
   check(id(c?.id)&&!ids.has(c.id)&&typeof c.label==='string'&&c.label.trim()&&c.label.length<=180&&Object.hasOwn(c,'value')&&partsOk(c.parts),'QUESTION_CHOICE');ids.add(c.id);
  }
 }
 return options.rows;
}
// Public projection contains only host-approved, player-visible labels and IDs.
export function playerQuestionOptions(state,registry,options){
 if(!options)return [];
 return validateOptions(state,registry,options).map(r=>({field:r.field,choices:r.choices.map(c=>({id:c.id,label:c.label,...(c.parts?{parts:[...c.parts]}:{})}))}));
}
export function answerPlayerQuestion(state,{actorId,expectedRevision,field,choiceId},registry,options){
 check(actorId===state.ownerId&&expectedRevision===state.revision&&fields.has(field)&&id(choiceId),'QUESTION_BINDING');
 const rows=validateOptions(state,registry,options),choice=rows.find(r=>r.field===field)?.choices.find(c=>c.id===choiceId);
 check(choice,'CHOICE_UNAVAILABLE');
 const draft=copy(state.draft),value=copy(choice.value);
 if(field==='primarySchoolId'){
  check(value&&id(value.id)&&['magic','combat','craft'].includes(value.kind)&&['resolved','missing-asset'].includes(registry.resolveSchool(value.id,value.kind).status),'SCHOOL_CHOICE');
  draft.primarySchoolId=value.id;draft.schoolKind=value.kind;delete draft.secondarySchoolIds;
 }else if(field==='coreRoles'||field==='sourceAbilityId')draft[field]=value;
 else{draft.profile={...(draft.profile??{}),[field]:value};}
 // Never let a choice smuggle numeric balance, proof, or free-form code.
 const validated=validateDraft(draft);
 check(!questions(validated,registry).some(q=>q.owner==='player'&&q.field===field),'UNANSWERED_CHOICE');
 const next=reviseDiscovery(state,{actorId,expectedRevision,draft:validated,catalogRevision:registry.sourceRevision});
 delete next.balance;return next;
}
