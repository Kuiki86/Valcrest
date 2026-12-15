'use strict';
// Research balancing, 15.12.2026. Decision 19/20/22/23: only the three
// already implemented non-consuming reference measurements are executable.
// Time/base XP are explicit balance defaults per level. Remaining task types,
// recipes and Hextech loss fractions await their implemented experiment.
const raw=require('../Valcrest_Research_1.5/catalog.json');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const levels=Object.freeze([null,[30,10],[45,20],[60,30],[90,45],[120,60]]);
const references=Object.freeze({'MEC-001':'measurement','OPT-001':'simulation','ELE-006':'simulation'});
const records=Object.freeze(Object.fromEntries(raw.map(t=>{
 const [minutes,baseXP]=levels[t.level]??[];
 ok(id(t.id)&&int(minutes,1)&&int(baseXP,1),'RESEARCH_RULE_CATALOGUE');
 const type=references[t.id]??null;
 return [t.id,Object.freeze({taskId:t.id,level:t.level,type,minutes,baseXP,
  mana:type?0:null,materials:type?Object.freeze({}):null,
  status:type?'reference-rule':'planned-unimplemented'})];
})));
function quote(taskId){ok(Object.hasOwn(records,taskId),'RESEARCH_RULE_TASK');return structuredClone(records[taskId]);}
function readRule(base,order,phase){
 const r=quote(order.taskId);
 ok(r.status==='reference-rule'&&['launch','complete-success','complete-incorrect','abort'].includes(phase)&&
  order.runId===base.persist?.run_id&&order.expectedSaveRevision===base.persist.revision,'RESEARCH_RULE_UNAVAILABLE');
 // Full planned time is incurred at explicit launch, not on reload or
 // multiple submissions of the same already-started trial. No refund.
 return {verified:true,kind:phase,actorId:order.actorId,runId:order.runId,requestId:order.requestId,taskId:order.taskId,
  expectedSaveRevision:order.expectedSaveRevision,mana:phase==='launch'?r.mana:0,
  materials:phase==='launch'?r.materials:{},xp:0,minutes:phase==='launch'?r.minutes:0,
  researchXP:phase==='complete-success'?r.baseXP:0};
}
module.exports={quote,readRule,list:()=>Object.keys(records).map(quote)};
