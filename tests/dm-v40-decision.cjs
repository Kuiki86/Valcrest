'use strict';
// Final evidence report. Recommendations are advisory, not production switches.
const fs=require('node:fs');
const {report}=require('./dm-v40-report.cjs');
const {costs}=require('./dm-v40-costs.cjs');
function decision(requests,key,rows,scores,tariffs){
 const quality=report(requests,key,rows,scores);
 const finance=costs(requests,key,rows,tariffs);
 const models=quality.models.map(m=>{
  const cost=finance.models.find(c=>c.provider===m.provider&&c.model===m.model);
  let recommendation=m.recommendation;
  if(recommendation==='candidate_for_review'){
   if(!cost?.fullCoverage||cost.saved===null)recommendation='insufficient_cost_evidence';
   else if(cost.saved<0)recommendation='retain_baseline_cost';
   else recommendation='candidate_for_review';
  }
  return {...m,cost,recommendation};
 });
 return {models,qualityPass:quality.qualityPass,reviewReady:quality.reviewReady&&models.every(m=>m.recommendation==='candidate_for_review'),productionEligible:false,costScope:finance.scope,notes:['One response per prompt; descriptive results, not statistical proof.','Tariffs are supplied assumptions; actual invoices may differ.','No automatic runtime configuration changes.']};
}
module.exports={decision};
if(require.main===module){
 const read=p=>fs.readFileSync(p,'utf8');
 const lines=p=>read(p).split(/\r?\n/).filter(l=>l.trim()).map(JSON.parse);
 console.log(JSON.stringify(decision(read(process.argv[2]),JSON.parse(read(process.argv[3])),process.argv.slice(6).flatMap(lines),lines(process.argv[4]),JSON.parse(read(process.argv[5]))),null,2));
}
