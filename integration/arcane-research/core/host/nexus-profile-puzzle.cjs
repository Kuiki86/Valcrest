'use strict';
// One existing-model adapter for approved and review profiles. The caller,
// not the board, selects the authority. Never synthesizes aspects/relations.
const Model=require('../nexus2/model'),C=require('../nexus2/catalog');
const {generateThemedReview}=require('./nexus-themed-review.cjs');
const byId=new Map(C.aspects.map(a=>[a.id,a]));
function instantiate(spec,seed){
 const board=generateThemedReview({...structuredClone(spec),seed});
 // Preserve the established tier II path/fault difficulty. Select additional
 // wrong options only from the actual discipline of the correct slot aspect.
 // This is the original Funke/Frostsplitter rule, generalized without new edges.
 if(spec.tier===2&&[0,5].includes(spec.type)||C.contexts.includes(board.context)&&spec.tier===3&&[0,1,5].includes(spec.type)){
  const base=Model.solve(board),answer=base.solutions[0];
  for(const [key,slot] of Object.entries(board.slots)){
   const domain=byId.get(answer[key])?.discipline;
   const eligible=C.aspectsFor(board.context).filter(a=>a.discipline===domain&&!slot.allowed.includes(a.id)&&!spec.chain.includes(a.id));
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
module.exports=Object.freeze({instantiate});
