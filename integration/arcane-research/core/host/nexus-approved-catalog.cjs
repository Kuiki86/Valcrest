'use strict';
// Explicit user acceptance 2026-12-19, conditional on native qualification.
// Only these individually authorized profiles qualify. The 203-row
// mapping is NOT the live selection list. No unknown effects or relations.
const Model=require('../nexus2/model'),C=require('../nexus2/catalog');
const {generateThemedReview}=require('./nexus-themed-review.cjs');
const PROFILE=Object.freeze({
 id:'funke',kind:'core',revision:'funke-20261219-v1',lessons:Object.freeze(['THE-001','THE-010']),
 specs:Object.freeze([
  Object.freeze({type:2,tier:1,chain:Object.freeze(['THE1','THE2','THE3'])}),
  Object.freeze({type:6,tier:2,chain:Object.freeze(['THE1','THE2','THE3'])}),
  Object.freeze({type:0,tier:2,chain:Object.freeze(['THE1','THE2','THE3','THE5'])})
 ])
});
const FROST=Object.freeze({
 id:'frostsplitter',kind:'core',revision:'frostsplitter-20261219-v1',lessons:Object.freeze(['THE-001','THE-002','THE-010']),
 specs:Object.freeze([
  Object.freeze({type:2,tier:1,chain:Object.freeze(['THE3','THE4','THE5'])}),
  Object.freeze({type:5,tier:2,chain:Object.freeze(['THE3','THE4','THE5','THE6'])}),
  Object.freeze({type:0,tier:2,chain:Object.freeze(['THE3','THE4','THE5','THE6'])})
 ])
});
const profiles=Object.freeze([PROFILE,FROST]);
function puzzle(profileId,revision,index,seed){
 const p=profiles.find(x=>x.id===profileId&&x.revision===revision);
 if(!p||!Number.isInteger(index)||!p.specs[index])throw Error('NEXUS_APPROVED_PROFILE');
 const spec=p.specs[index],board=generateThemedReview({...structuredClone(spec),seed});
 // The tier II path must not lose the original four options per slot.
 // Add wrong alternatives from the same existing Thermica domain, not edges.
 // The generic model uses four options; preserve that lower bound and check
 // the independent solver again after adding alternatives.
 if(spec.tier===2&&[0,5].includes(spec.type)){
  const base=Model.solve(board),answer=base.solutions[0];
  for(const [key,slot] of Object.entries(board.slots)){
   const eligible=C.aspects.filter(a=>a.discipline==='THE'&&!slot.allowed.includes(a.id)&&!spec.chain.includes(a.id));
   for(const a of eligible){
    if(slot.allowed.length>=4)break;
    slot.allowed.push(a.id);
    if(Model.evaluate(board,{...answer,[key]:a.id}).ok)slot.allowed.pop();
   }
   if(slot.allowed.length<4)throw Error('NEXUS_APPROVED_DIFFICULTY');
  }
  const check=Model.solve(board);
  if(check.minimum!==base.minimum||!check.solutions.length||!check.solutions.every(a=>Model.evaluate(board,a).ok))throw Error('NEXUS_APPROVED_SOLVER');
 }
 return board;
}
module.exports=Object.freeze({profiles,puzzle});
