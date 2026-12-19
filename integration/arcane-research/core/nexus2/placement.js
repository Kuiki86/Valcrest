(function(root){'use strict';
// Confirmed Nexus material policy. The native caller must obtain the puzzle
// from its persisted assignment, use actual hero.mats, and commit both returned
// records in the same existing save/ledger transaction. No grant or IO here.
const names=Object.freeze({staub:'Arkanstaub',ess_bindung:'Bindungsessenz',tinte:'Runentinte',arkankristall:'Arkankristall'});
const extras=Object.freeze({3:'ess_bindung',4:'tinte',5:'arkankristall'});
const own=(o,k)=>Object.hasOwn(o,k);
function quote(tier,extraPaid=false){if(!Number.isInteger(tier)||tier<1||tier>5)throw Error('NEXUS_TIER');return {staub:1,...(!extraPaid&&extras[tier]?{[extras[tier]]:1}:{})};}
function plan(puzzle,state,materials,change){
 // state is per persisted puzzle ID, not per attempt, reroll or UI opening.
 if(!state||typeof state.extraPaid!=='boolean'||!state.answer||!Array.isArray(state.history)||!materials||!puzzle?.slots)throw Error('NEXUS_PLACEMENT_STATE');
 const result=(status,extra={})=>({status,...extra});const copy=()=>structuredClone(state);
 if(change?.kind==='undo'){if(!state.history.length)return result('unchanged');const next=copy();next.answer=next.history.pop();return result('ok',{state:next,materials:{...materials},cost:{}});}
 if(change?.kind==='reset'){const next=copy();next.answer={...puzzle.initial};next.history=[];return result('ok',{state:next,materials:{...materials},cost:{}});}
 if(change?.kind!=='place'||typeof change.key!=='string'||typeof change.aspect!=='string'||!own(puzzle.slots,change.key))return result('invalid');
 const {key,aspect}=change;if(aspect===(state.answer[key]??''))return result('unchanged');
 if(aspect&&!puzzle.slots[key].allowed.includes(aspect))return result('invalid');
 const cost=aspect?quote(puzzle.tier,state.extraPaid):{};
 // Check every required resource before changing either the answer or inventory.
 for(const [id,n] of Object.entries(cost)){const have=materials[id]??0;if(!Number.isSafeInteger(have)||have<n)return result('insufficient',{cost,missing:id});}
 const next=copy(),remaining={...materials};next.history.push({...next.answer});if(aspect){next.answer[key]=aspect;next.extraPaid=true;}else delete next.answer[key];
 for(const [id,n] of Object.entries(cost))remaining[id]-=n;
 return result('ok',{state:next,materials:remaining,cost});
}
const api=Object.freeze({names,quote,plan});if(typeof module==='object')module.exports=api;else root.NexusPlacement=api;
})(globalThis);
