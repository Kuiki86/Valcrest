'use strict';
// ALC-013 and MAT-009: executable comparison fixtures, NOT paid model
// installations. The canonical engines retain their own units and limits.
// No equivalence between virtual thickness/replacement marks and inventory.
const cast=require('../valcrest_spellcraft_work/cast_engine');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const equipment=require('../valcrest_spellcraft_work/equipment_engine');
const structure=require('../valcrest_spellcraft_work/structure_engine');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const pt=(x,y)=>({x,y,z:0});
function actor(x,y){return {hp:40,maxHp:40,mana:50,actions:3,position:pt(x,y),progress:{coreMastery:{'015':5,'016':5,steinhaut:5,kraftstoss:5},characterLevel:20},learnedFusions:[],harmony:50};}
function fixture(extra){return journal.start({mode:'combat',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{instrument:actor(1,3),probe:actor(4,3)},effects:{},receipts:{},outbox:[],...extra},'material-review');}
function corrosion(spec,answer){
 ok(spec?.taskId==='ALC-013'&&spec.practice===false&&int(spec.t,2,4)&&['a','b','c'].every(k=>int(answer?.[k],0,2)),'PRACTICAL_CORROSION_INPUT');
 // Three otherwise identical instrument coupons. These reductions are
 // the source's protection *factors*, not its synthetic loss rates.
 const item=reduction=>({ownerId:'probe',maximum:100,durability:100,baseAC:10,equipped:true,visible:true,material:'normal',protectionReduction:reduction});
 let s=fixture({equipment:Object.fromEntries(['a','b','c'].map(k=>[k,item([0,50,75][answer[k]])]))});
 for(const k of ['a','b','c']){
  const r=equipment.corrode(s,{id:'exposure-'+k,expectedRevision:s.revision,objectId:k,targetId:'probe',source:'alchemy',hostCheck:{authorized:true,exposureConfirmed:true,objectId:k}});
  ok(r.ok,'PRACTICAL_CORROSION:'+r.code);s=r.state;
 }
 const start=Object.values(s.equipment).map(a=>equipment.stats(a));
 for(let n=0;n<spec.t;n++){const r=cast.advanceRound(s,{id:'round-'+n,expectedRevision:s.revision});ok(r.ok,'PRACTICAL_CORROSION_TICK:'+r.code);s=r.state;}
 return {authorizing:false,engine:'equipment_engine.corrode/cast_engine.advanceRound',durability:Object.values(s.equipment).map(a=>a.durability),initialAC:start.map(a=>a.ac),finalAC:Object.values(s.equipment).map(a=>equipment.stats(a).ac),events:s.chronicle.entries.filter(e=>e.type==='equipment.changed')};
}
function reconstruction(spec,answer,{missingMatter=true,protectedObject=false}={}){
 ok(spec?.taskId==='MAT-009'&&spec.practice===false&&int(spec.missing,1,3)&&int(spec.identity,100,999)&&
  int(answer?.count,0,3)&&int(answer?.material,0,2)&&[0,1].includes(answer.join)&&[0,1].includes(answer.identity),'PRACTICAL_RECONSTRUCTION_INPUT');
 // A single real native structure class, no assertion that the source's
 // material numbers denote stone, iron or any other native class.
 const uid='sample-'+spec.identity,object={id:uid,position:pt(2,3),maxPoints:30,points:20,material:'stone-ceramic',blocking:false,protected:protectedObject,quest:false,artifact:false,resonant:false,missingMatter,quality:'exam'};
 const s=fixture({structures:{[uid]:object}}),rule=structure.rule(structure.REPAIR,2),q={id:'repair',expectedRevision:0,actorId:'instrument',spellId:structure.REPAIR,rank:2,objectId:uid,hostCheck:{authorized:true,visible:true,lineOfSight:true,rolls:Array(rule.dice).fill(4),professionBonus:0}};
 const r=cast.cast(s,q),after=r.state.structures[uid];
 ok(after.id===uid&&after.quality===object.quality&&(!r.ok||!missingMatter),'PRACTICAL_RECONSTRUCTION_IDENTITY');
 return {authorizing:false,engine:'structure_engine.cast',nativeSuccess:r.ok,code:r.code??null,objectId:uid,points:after.points,mana:r.state.actors.instrument.mana,events:r.events.map(e=>e.type)};
}
module.exports={corrosion,reconstruction};
