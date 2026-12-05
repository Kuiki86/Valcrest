'use strict';
// Descriptive paired token comparison; never infer missing provider counters.
const fs=require('node:fs');
const {audit}=require('./dm-v40-response-audit.cjs');
const fields=['input','output','cacheRead','cacheWrite','reasoning','total'];
function efficiency(requests,key,rows){
 const validation=audit(requests,key,rows),pairs=new Map();
 for(const k of key){const p=pairs.get(k.scenario)||{};p[k.variant]=k.id;pairs.set(k.scenario,p);}
 const models=validation.models.map(g=>{
  const byId=new Map(rows.filter(r=>r.provider===g.provider&&r.model===g.model).map(r=>[r.id,r]));
  const metrics={};
  for(const field of fields){
   let baseline=0,candidate=0;const deltas=[];
   for(const p of pairs.values()){
    const a=byId.get(p.baseline)?.usage?.[field],b=byId.get(p.candidate)?.usage?.[field];
    if(a==null||b==null)continue;
    baseline+=a;candidate+=b;deltas.push(b-a);
   }
   const n=deltas.length;
   metrics[field]={pairs:n,expected:39,coverage:n/39,baseline:n?baseline:null,candidate:n?candidate:null,saved:n?baseline-candidate:null,savedPct:n&&baseline>0?100*(baseline-candidate)/baseline:null,meanDelta:n?(candidate-baseline)/n:null,fullCoverage:n===39};
  }
  return {provider:g.provider,model:g.model,complete:g.complete,metrics};
 });
 return {models,readyForBlindScoring:validation.readyForBlindScoring,productionEligible:false};
}
module.exports={efficiency};
if(require.main===module){
 const rows=process.argv.slice(4).flatMap(p=>fs.readFileSync(p,'utf8').split(/\r?\n/).filter(l=>l.trim()).map(JSON.parse));
 console.log(JSON.stringify(efficiency(fs.readFileSync(process.argv[2],'utf8'),JSON.parse(fs.readFileSync(process.argv[3],'utf8')),rows),null,2));
}
