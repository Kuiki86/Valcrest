'use strict';
const sc=require('./spellcraft');
// All local casts enter here. Specialist engines own their targeting, rolls and transactions.
function execute(p,s,r,host,dispatch){
 if(p.elements)return require('./classic_fusion').cast(p,s,r);
 return dispatch(s,r,host);
}
module.exports={execute,migrate:require("./fusion_migration").migrate,recipes:sc.recipes,list:sc.fusions,choices:sc.choices,
 quote:sc.quoteFusion,eligibility:sc.fusionEligibility,
 learn:(...args)=>require('./fusion_effects').learn(...args),
 cast:(...args)=>require('./cast_engine').cast(...args)};
