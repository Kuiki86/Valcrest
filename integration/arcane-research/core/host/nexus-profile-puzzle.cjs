'use strict';
// One existing-model adapter for approved and review profiles. The caller,
// not the board, selects the authority. Never synthesizes aspects/relations.
const Model=require('../nexus2/model'),C=require('../nexus2/catalog');
const {generateThemedReview}=require('./nexus-themed-review.cjs');
const byId=new Map(C.aspects.map(a=>[a.id,a]));
function instantiate(spec,seed){
 const board=generateThemedReview({...structuredClone(spec),seed});
 // Preserve the established tier II/III path/fault difficulty. Select additional
 // wrong options only from the actual discipline of the correct slot aspect.
 // This is the original Funke/Frostsplitter rule, generalized without new edges.
 // Tier V review uses the same legal distractor floor; runtime tier V stays
 // locked, and already approved tiers retain their previous boards.
 if(spec.tier===2&&[0,5].includes(spec.type)||spec.tier===3&&([0,1,5].includes(spec.type))||spec.tier===5&&[2,5].includes(spec.type)){
  const base=Model.solve(board),answer=base.solutions[0];
  for(const [key,slot] of Object.entries(board.slots)){
   const domain=byId.get(answer[key])?.discipline;
   const eligible=C.aspectsFor(board.context).filter(a=>a.discipline===domain&&!slot.allowed.includes(a.id)&&(spec.tier===5||!spec.chain.includes(a.id)));
   for(const a of eligible){
    if(slot.allowed.length>=4)break;
    slot.allowed.push(a.id);
    if(Model.evaluate(board,{...answer,[key]:a.id}).ok)slot.allowed.pop();
   }
   if(slot.allowed.length<4)throw Error('NEXUS_APPROVED_DIFFICULTY');
  }
  // A branched thermal network may admit a second legitimate branch answer.
  // Keep that solution and add only proven wrong, discipline-local options
  // until the original difficulty floor is met. Already approved contextual
  // boards keep their exact previous domains.
  if(spec.type===1&&spec.tier===3&&board.context===undefined){
   const countWrong=(p,solution)=>Object.entries(solution).reduce((n,[k,v])=>n+p.slots[k].allowed.filter(x=>x!==v&&Model.evaluate(p,{...solution,[k]:x}).valid&&!Model.evaluate(p,{...solution,[k]:x}).ok).length,0);
   const generic=Model.generate(1,3,seed),floor=countWrong(generic,Model.solve(generic).solutions[0]);
   for(const [key,slot] of Object.entries(board.slots)){
    const eligible=C.aspectsFor(board.context).filter(x=>x.discipline===byId.get(answer[key])?.discipline&&!slot.allowed.includes(x.id)&&!spec.chain.includes(x.id)&&x.id!==spec.branch);
    for(const x of eligible){
     if(countWrong(board,answer)>=floor)break;
     slot.allowed.push(x.id);
     if(Model.evaluate(board,{...answer,[key]:x.id}).ok)slot.allowed.pop();
    }
   }
   if(countWrong(board,answer)<floor)throw Error('NEXUS_APPROVED_DIFFICULTY');
  }
  const check=Model.solve(board);
  if(check.minimum!==base.minimum||!check.solutions.length||!check.solutions.every(a=>Model.evaluate(board,a).ok))throw Error('NEXUS_APPROVED_SOLVER');
 }
 // Tier III Aspektbudget has two equivalent placement routes. Use a valid
 // witness for each slot, including the alternate route, and preserve the
 // exact complete solution set while supplying the generic difficulty floor.
 if(spec.type===4&&spec.tier===3){
  const base=Model.solve(board),generic=Model.generate(4,3,seed);
  const keys=solutions=>solutions.map(a=>JSON.stringify(Object.entries(a).sort())).sort().join('|');
  const before=keys(base.solutions);
  const countOptions=p=>Object.values(p.slots).reduce((n,s)=>n+s.allowed.length,0);
  const countWrong=(p,a)=>Object.entries(a).reduce((n,[k,v])=>n+p.slots[k].allowed.filter(x=>x!==v&&Model.evaluate(p,{...a,[k]:x}).valid&&!Model.evaluate(p,{...a,[k]:x}).ok).length,0);
  const floorOptions=countOptions(generic),floorWrong=countWrong(generic,Model.solve(generic).solutions[0]);
  const sufficient=()=>countOptions(board)>=floorOptions&&base.solutions.every(a=>countWrong(board,a)>=floorWrong);
  for(const [key,slot] of Object.entries(board.slots)){
   const a=base.solutions.find(x=>Object.hasOwn(x,key));
   if(!a)throw Error('NEXUS_APPROVED_BUDGET_SLOT');
   for(const option of C.aspectsFor(board.context)){
    if(sufficient())break;
    if(option.discipline!==byId.get(a[key])?.discipline||slot.allowed.includes(option.id)||spec.chain.includes(option.id))continue;
    slot.allowed.push(option.id);
    const check=Model.solve(board);
    if(check.minimum!==base.minimum||keys(check.solutions)!==before)slot.allowed.pop();
   }
  }
  if(!sufficient())throw Error('NEXUS_APPROVED_DIFFICULTY');
 }
 return board;
}
module.exports=Object.freeze({instantiate});
