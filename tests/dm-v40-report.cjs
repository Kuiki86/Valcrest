'use strict';
// Combined report after blind scores are locked. Never grants automatic production approval.
const fs=require('node:fs'),crypto=require('node:crypto');
const {efficiency}=require('./dm-v40-efficiency.cjs');
const {evaluate}=require('./dm-v40-quality-evaluate.cjs');
const identity=(provider,model)=>JSON.stringify([provider,model]);
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function report(requests,key,rows,scores){
 const e=efficiency(requests,key,rows);
 const responses=new Map(rows.map(r=>[JSON.stringify([r.provider,r.model,r.id]),r]));
 if(!Array.isArray(scores))throw Error('Invalid scores');
 const normalized=scores.map(s=>{
  if(!s||typeof s.provider!=='string'||typeof s.model!=='string')throw Error('Missing score identity');
  const r=responses.get(JSON.stringify([s.provider,s.model,s.id]));
  if(!r||s.responseSha256!==hash(r.response))throw Error('Score does not match response');
  return {...s,model:identity(s.provider,s.model)};
 });
 const q=evaluate(key,normalized);
 const models=e.models.map(m=>{
  const quality=q.models.find(x=>x.model===identity(m.provider,m.model))||null;
  const input=m.metrics.input,total=m.metrics.total;
  const qualityPass=!!quality?.qualityPass&&m.complete;
  const inputGain=input.fullCoverage&&input.savedPct!==null&&input.savedPct>0;
  const totalGain=total.fullCoverage&&total.savedPct!==null&&total.savedPct>0;
  let recommendation='insufficient_evidence';
  if(m.complete&&quality?.complete===39){
   if(!qualityPass)recommendation='retain_baseline_quality';
   else if(!input.fullCoverage||!total.fullCoverage||input.savedPct===null||total.savedPct===null)recommendation='insufficient_usage';
   else if(inputGain&&totalGain)recommendation='candidate_for_review';
   else recommendation='retain_baseline_efficiency';
  }
  return {...m,quality:quality?{...quality,model:m.model}:null,recommendation};
 });
 return {models,qualityPass:q.qualityPass&&e.readyForBlindScoring,reviewReady:e.readyForBlindScoring&&q.qualityPass&&models.every(m=>m.recommendation==='candidate_for_review'),productionEligible:false};
}
module.exports={report};
if(require.main===module){
 const read=p=>fs.readFileSync(p,'utf8');
 const lines=p=>read(p).split(/\r?\n/).filter(l=>l.trim()).map(JSON.parse);
 const result=report(read(process.argv[2]),JSON.parse(read(process.argv[3])),process.argv.slice(5).flatMap(lines),lines(process.argv[4]));
 console.log(JSON.stringify(result,null,2));
}
