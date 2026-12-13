'use strict';
const sc=require('./spellcraft');
// All local casts enter here. Specialist engines own their targeting, rolls and transactions.
function execute(p,s,r,host,dispatch){
 if(p.elements)return {ok:false,state:s,events:[],code:'HOST_REQUIRED'};
 return dispatch(s,r,host);
}
module.exports={execute,recipes:sc.recipes,list:sc.fusions,choices:sc.choices,
 quote:sc.quoteFusion,eligibility:sc.fusionEligibility,
 learn:(...args)=>require('./fusion_effects').learn(...args),
 cast:(...args)=>require('./cast_engine').cast(...args)};
