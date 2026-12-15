'use strict';
// ALC-017 (decision 55) isolated balance bench "Bilanzprüfstand für Form/Stoff".
// The original #163 model alone assesses the abstract A+B->AB reaction
// balance: the teaching groups are no transmutation recipe and no native
// material. The lesson's separate repair check is executed on the actual
// canonical reconstruction (016) against an examiner-owned specimen with a
// fixed instrument rank, exactly like the MAT-009 bench: the original object
// identity must survive, a "replace" answer is never a native repair. The
// approved material batch is consumed only by the existing native workshop
// reservation, never here. No item, recipe, spell or permission results.
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const cast=require('../valcrest_spellcraft_work/cast_engine');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const structure=require('../valcrest_spellcraft_work/structure_engine');
const stamps=require('./practical-research-policy').engineStamps;
const taskId='ALC-017',revision=stamps[taskId],RANK=3,pt=(x,y)=>({x,y,z:0});
function specimen(spec){
 ok(spec?.taskId===taskId&&spec.practice===false&&int(spec.a,1,9)&&int(spec.b,1,9)&&int(spec.missing,1,3)&&int(spec.need,1,3),'TRANSMUTATION_SPEC');
 const uid='alc017-specimen';
 const actor={hp:40,maxHp:40,mana:50,actions:3,position:pt(1,3),progress:{coreMastery:{'016':5,steinhaut:5},characterLevel:20},learnedFusions:[],harmony:50};
 const object={id:uid,position:pt(2,3),maxPoints:30,points:30-5*spec.missing,material:'steel-forcefield',blocking:false,protected:false,quest:false,artifact:false,resonant:false,missingMatter:true,quality:'exam'};
 return journal.start({mode:'combat',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{instrument:actor},structures:{[uid]:object},effects:{},receipts:{},outbox:[]},'alc017-exam');
}
function execute(spec,answer){
 ok(answer&&Object.keys(answer).sort().join(',')==='identity,reaction,replacement'&&int(answer.reaction,0,4)&&int(answer.replacement,0,4)&&[0,1].includes(answer.identity),'TRANSMUTATION_INPUT');
 const state=specimen(spec),uid='alc017-specimen',before=state.structures[uid];
 structure.permitted(state,before);
 // Without exactly the missing inserts the matter is still incomplete and
 // the canonical repair refuses; replacing the object is never a repair.
 if(answer.replacement!==spec.missing||answer.identity!==1)return {passed:false,revision,repaired:false,authorizing:false,reason:answer.identity!==1?'identity-not-preserved':'insert-count'};
 const draft=structuredClone(state);draft.structures[uid].missingMatter=false;
 const rule=structure.rule(structure.REPAIR,RANK);
 const r=cast.cast(draft,{id:'repair',expectedRevision:0,actorId:'instrument',spellId:structure.REPAIR,rank:RANK,objectId:uid,
  hostCheck:{authorized:true,visible:true,lineOfSight:true,rolls:Array(rule.dice).fill(rule.sides),professionBonus:0}});
 ok(r.ok,'TRANSMUTATION_NATIVE:'+r.code);
 const after=r.state.structures[uid];
 ok(after.id===before.id&&after.material===before.material&&after.quality===before.quality&&after.missingMatter===false&&after.points>before.points&&
  r.events.some(e=>e.type==='structure.repaired')&&state.structures[uid].missingMatter===true,'TRANSMUTATION_NATIVE_PROOF');
 const replay=cast.cast(r.state,{id:'repair',expectedRevision:0,actorId:'instrument',spellId:structure.REPAIR,rank:RANK,objectId:uid,
  hostCheck:{authorized:true,visible:true,lineOfSight:true,rolls:Array(rule.dice).fill(rule.sides),professionBonus:0}});
 ok(replay.state.revision===r.state.revision&&replay.state.structures[uid].points===after.points,'TRANSMUTATION_REPLAY');
 return {passed:true,revision,repaired:true,objectId:uid,points:after.points,insertCount:spec.missing,authorizing:false,engine:'structure_engine.cast'};
}
module.exports=Object.freeze({taskId,revision,execute});
