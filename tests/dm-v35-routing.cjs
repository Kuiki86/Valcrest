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

// Context-sensitive candidate: background rivalry alone is not a scene conflict.
// Unknown relevance preserves the host tier except for quick routes.
function routeContext(current,ctx){
 if(!Object.hasOwn(ranks,current))throw Error('Unknown host tier');
 if(!ctx||ctx.manual!==false)return {tier:current,reasons:['manual-or-unknown-mode']};
 const hard=['combat','heist','dueConsequences','irreversible','canonicalDecision','relationshipTransition'];
 const reasons=hard.filter(k=>ctx[k]===true);
 if(ctx.rival===true&&ctx.rivalRelevant===true)reasons.push('rivalRelevant');
 if(reasons.length)return {tier:'complex',reasons};
 const unknown=hard.some(k=>ctx[k]!==false)||(ctx.rival!==false&&ctx.rivalRelevant!==false);
 if(current==='quick'&&(unknown||ctx.settled!==true))return {tier:'default',reasons:['uncertain-routine']};
 return {tier:current,reasons:['host-route']};
}
module.exports.routeContext=routeContext;

// Positive evidence only: absence from the visible scene is not proof of irrelevance.
function rivalRelevance(ctx){
 if(!ctx||ctx.rival===undefined)return undefined;
 if(ctx.rival===false)return false;
 const norm=v=>typeof v==='string'?v.normalize('NFKC').toLocaleLowerCase('de-DE').trim():'';
 const name=norm(ctx.rivalName);
 if(!name)return undefined;
 if([ctx.talk,...(Array.isArray(ctx.present)?ctx.present:[])].some(v=>norm(v)===name))return true;
 const words=s=>norm(s).match(/[\p{L}\p{N}]+/gu)||[];
 const target=words(name).join(' ');
 if(target&&words(ctx.query).join(' ').split(' ').length){
  const query=' '+words(ctx.query).join(' ')+' ';
  if(query.includes(' '+target+' '))return true;
 }
 return undefined;
}
module.exports.rivalRelevance=rivalRelevance;
