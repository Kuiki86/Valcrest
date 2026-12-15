'use strict';
// MAT-009 isolated, paid workshop specimen. The approved experiment batch
// is consumed by the existing native reservation transaction, NOT here.
// The numbered inserts are examiner-owned specimen labels, not a mapping
// of the teaching cards to the entire native material catalogue. No live
// repair endpoint and no new item, spell or permission.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const cast=require('../valcrest_spellcraft_work/cast_engine');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const structure=require('../valcrest_spellcraft_work/structure_engine');
const rules=require('./research-rules');
const taskId='MAT-009',revision='mat009-reconstruction-bench-v1';
const pt=(x,y)=>({x,y,z:0});
function specimen(spec){
 ok(spec?.taskId===taskId&&spec.practice===false&&int(spec.missing,1,3)&&int(spec.material,0,2)&&int(spec.identity,100,999),'RECONSTRUCTION_SPEC');
 const uid='sample-'+spec.identity;
 const actor={hp:40,maxHp:40,mana:50,actions:3,position:pt(1,3),progress:{coreMastery:{'016':5,steinhaut:5},characterLevel:20},learnedFusions:[],harmony:50};
 // Three batches of compatible inserts, all for the fixed training
 // substrate; the label is not a native material enum. The actual
 // structure class retains its canonical rank gate.
 const object={id:uid,position:pt(2,3),maxPoints:30,points:20,material:'steel-forcefield',blocking:false,protected:false,quest:false,artifact:false,resonant:false,missingMatter:true,quality:'exam'};
 const state=journal.start({mode:'combat',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{instrument:actor},structures:{[uid]:object},effects:{},receipts:{},outbox:[]},'mat009-exam');
 return {state,uid,missing:spec.missing,batch:spec.material,recipe:rules.practicalRequirement(taskId).recipe};
}
// Called only within the controlled specimen bench. Trusted batch identity
// and bill are bound to the immutable host specimen, not supplied by UI.
// The caller has no authority to alter a real structure or charge materials.
function stage(fixture,answer,allocated){
 const {state,uid,missing,batch,recipe}=fixture;
 const before=state.structures[uid];
 ok(state.chronicle?.combatId==='mat009-exam'&&state.revision===0&&before?.id===uid&&before.missingMatter===true&&before.quality==='exam'&&
  same(recipe,rules.practicalRequirement(taskId).recipe)&&same(allocated,recipe),'RECONSTRUCTION_BATCH');
 structure.permitted(state,before);
 ok(answer&&Object.keys(answer).sort().join(',')==='count,identity,join,material'&&int(answer.count,0,3)&&int(answer.material,0,2)&&[0,1].includes(answer.join)&&[0,1].includes(answer.identity),'RECONSTRUCTION_INPUT');
 if(answer.count!==missing||answer.material!==batch||answer.join!==1||answer.identity!==1)return {passed:false,revision,reason:'incompatible-insert'};
 // Only after physical insert count, compatibility, binding, identity
 // and full approved batch match, present the repaired substrate to the
 // canonical spell. All rank, range, cost, protection and dice rules
 // still run; failed casts discard this entire staged clone.
 const draft=structuredClone(state);draft.structures[uid].missingMatter=false;
 const rank=3,rule=structure.rule(structure.REPAIR,rank);
 const r=cast.cast(draft,{id:'repair',expectedRevision:0,actorId:'instrument',spellId:structure.REPAIR,rank,objectId:uid,
  hostCheck:{authorized:true,visible:true,lineOfSight:true,rolls:Array(rule.dice).fill(4),professionBonus:0}});
 ok(r.ok,'RECONSTRUCTION_NATIVE:'+r.code);
 const after=r.state.structures[uid];
 ok(after.id===before.id&&after.material===before.material&&after.quality===before.quality&&after.points===after.maxPoints&&
  after.missingMatter===false&&r.receipt.manaSpent===2&&r.events.some(e=>e.type==='structure.repaired')&&state.structures[uid].missingMatter,
  'RECONSTRUCTION_NATIVE_PROOF');
 return {passed:true,revision,objectId:uid,points:after.points,material:after.material,insertCount:missing,recipe:structuredClone(recipe),engine:'structure_engine.cast'};
}
function execute(spec,answer){const f=specimen(spec);return stage(f,answer,f.recipe);}
module.exports=Object.freeze({taskId,revision,execute,specimen,stage});
