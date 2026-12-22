'use strict';
// A single review dispatcher across all ten types. Host must resolve approved
// spec privately; no client-supplied path, board, solution or result is trusted.
const {generateThemedCausalChain}=require('./nexus-themed-causal-review.cjs');
const {generateThemedTopology}=require('./nexus-themed-topology-review.cjs');
const {generateThemedPath}=require('./nexus-themed-path-review.cjs');
const {generateThemedAdvanced,generateThemedComposite}=require('./nexus-themed-advanced-review.cjs');
const N=require('../nexus2/model');
const revision='nexus-themed-review-v1';
function generateThemedReview(spec){
 if(!spec||Object.getPrototypeOf(spec)!==Object.prototype||!Number.isInteger(spec.type)||spec.type<0||spec.type>9)throw Error('NEXUS_REVIEW_SPEC');
 const t=spec.type,topology=[3,7,8].includes(t),advanced=[0,1,4,9].includes(t)&&spec.tier>=4,branched=[1,9].includes(t);
 if(Object.hasOwn(spec,'networks')){if(!(advanced||t===5)||![4,5].includes(spec.tier)||Object.keys(spec).some(k=>!['type','tier','seed','networks','dualRequired'].includes(k)))throw Error('NEXUS_REVIEW_FIELDS');return generateThemedComposite(spec);}
 const allowed=new Set(['type','tier','seed',topology?'aspects':'chain',...(advanced?['alternate']:[]),...(branched?['branch']:[]),...(t===1&&spec.tier===2?['dualRequired']:[]),...(t===9&&spec.tier===3?['doubleAnchor']:[]),...(t===4&&spec.tier===2?['expandedDistractors']:[]),...(t===6?['context']:[])]);
 if(Object.keys(spec).some(k=>!allowed.has(k)))throw Error('NEXUS_REVIEW_FIELDS');
 return t===6?generateThemedCausalChain(spec):topology?generateThemedTopology(spec):advanced?generateThemedAdvanced(spec):generateThemedPath(spec);
}
// This projection exposes only display geometry, available options, and the
// existing initial/fault and budget rules. In particular pairs and the trusted
// themed chain/alternate remain internal. Its distinct revision also prevents
// accidental use of the original generic check(), which regenerates by seed.
function projectThemedReviewBoard(spec){
 const p=generateThemedReview(spec);
 const keys=['type','tier','seed','radius','fixed','slots','sources','targets','requireSlots','cycle','causal','optimal','initial','budget','advanced','theme','context','components'];
 return {revision,...Object.fromEntries(keys.filter(k=>Object.hasOwn(p,k)).map(k=>[k,structuredClone(p[k])]))};
}
function checkThemedReview(spec,answer){return N.evaluate(generateThemedReview(spec),answer);}
module.exports=Object.freeze({revision,generateThemedReview,projectThemedReviewBoard,checkThemedReview});
