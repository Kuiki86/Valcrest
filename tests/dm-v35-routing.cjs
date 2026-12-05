'use strict';
// Research only. Never downgrade an existing host route, never bypass DM.
// Manual selection remains authoritative.
const ranks={quick:1,default:2,complex:3};
function route(current,ctx){
 if(!Object.hasOwn(ranks,current))throw Error('Unknown host tier');
 if(!ctx||ctx.manual!==false)return {tier:current,reasons:['manual-or-unknown-mode']};
 const reasons=[];
 for(const key of ['combat','heist','rival','dueConsequences','irreversible','canonicalDecision','relationshipTransition']) {
  if(ctx[key]===true)reasons.push(key);
 }
 if(reasons.length)return {tier:'complex',reasons};
 const unknown=['combat','heist','rival','dueConsequences','irreversible','canonicalDecision','relationshipTransition'].some(k=>ctx[k]!==false);
 if(current==='quick'&&unknown)return {tier:'default',reasons:['incomplete-risk-context']};
 if(current==='quick'&&ctx.settled!==true)return {tier:'default',reasons:['unsettled-action']};
 return {tier:current,reasons:['host-route']};
}
module.exports={route,ranks};
