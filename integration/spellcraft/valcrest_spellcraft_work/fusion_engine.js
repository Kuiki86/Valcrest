'use strict';
const sc=require('./spellcraft'),catalog=require('./fusion_catalog'),migration=require('./fusion_migration');
// Specialist engines own their targeting, rolls and transactions. Nested damage and status
// actions already have their own journal rows. Return their events without recording twice.
function execute(p,s,r,host,dispatch){
 const result=p.family?require('./fusion_rules').cast(p,s,r)
  :p.elements?require('./classic_fusion').cast(p,s,r)
  :dispatch(s,r,host);
 if(result.ok&&!result.replayed&&(p.elements||p.effect==='corrosion')){
  result.events=structuredClone(result.state.outbox.slice(s.outbox.length));
 }
 return result;
}
function quote(id,harmony,rank,options){
 const p=catalog.get(id);
 if(!p?.form)return sc.quoteFusion(id,harmony,rank,options);
 if(!Number.isInteger(rank)||rank<1||rank>5)throw Error('INVALID_RANK');
 return sc.inspect(p.core).mana;
}
function eligibility(id,rank,progress){
 const p=catalog.get(id);
 if(!p?.form)return sc.fusionEligibility(id,rank,progress);
 const v=sc.coreEligibility(p.core,progress);
 if(!Number.isInteger(rank)||rank<1||rank>5||(progress.coreMastery?.[p.core]??0)<rank){
  v.eligible=false;v.blockers.push({code:'CORE_MASTERY',id:p.core,required:rank});
 }
 return v;
}
module.exports={execute,research:migration.research,forms:catalog.forms,migrate:migration.migrate,
 recipes:sc.recipes,list:sc.fusions,choices:sc.choices,quote,eligibility,
 learn:(...args)=>require('./fusion_effects').learn(...args),
 cast:(...args)=>require('./cast_engine').cast(...args)};
