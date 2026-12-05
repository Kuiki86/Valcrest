'use strict';
// Validate actual response exports against the blinded request set before scoring.
const fs=require('node:fs'),crypto=require('node:crypto');
const {parse}=require('../data/dm-v40-benchmark.js');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function audit(requests,key,rows){
 const tasks=parse(requests),byId=new Map(tasks.map(t=>[t.id,t]));
 if(!Array.isArray(key)||key.length!==78||!Array.isArray(rows))throw Error('Invalid audit input');
 const keys=new Map(),pairs=new Map();
 for(const k of key){
  if(!k||!byId.has(k.id)||keys.has(k.id)||typeof k.scenario!=='string'||!k.scenario||!['baseline','candidate'].includes(k.variant)||k.promptSha256!==hash(byId.get(k.id).prompt))throw Error('Invalid key or prompt hash');
  keys.set(k.id,k);
  const p=pairs.get(k.scenario)||{};
  if(p[k.variant])throw Error('Duplicate variant');
  p[k.variant]=k.id;pairs.set(k.scenario,p);
 }
 if(pairs.size!==39||[...pairs.values()].some(p=>!p.baseline||!p.candidate||p.baseline.slice(0,16)!==p.candidate.slice(0,16)||byId.get(p.baseline).modelTier!==byId.get(p.candidate).modelTier))throw Error('Invalid pairing');
 const models=new Map();
 for(const r of rows){
  if(!r||!byId.has(r.id)||typeof r.provider!=='string'||!r.provider.trim()||typeof r.model!=='string'||!r.model.trim()||r.max!==4096||typeof r.response!=='string'||!r.response.trim())throw Error('Invalid response row');
  const id=JSON.stringify([r.provider,r.model]);
  const g=models.get(id)||{provider:r.provider,model:r.model,rows:new Map()};
  if(g.rows.has(r.id))throw Error('Duplicate response');
  g.rows.set(r.id,r);models.set(id,g);
 }
 const report=[...models.values()].map(g=>{
  const missing=tasks.filter(t=>!g.rows.has(t.id)).map(t=>t.id);
  const usageFields=['input','output','cacheRead','cacheWrite','reasoning','total'];
  const usage=Object.fromEntries(usageFields.map(k=>[k,{reported:0,sum:0}]));
  for(const r of g.rows.values())for(const k of usageFields){
   const v=r.usage?.[k];if(v==null)continue;
   if(typeof v!=='number'||!Number.isFinite(v)||v<0)throw Error('Invalid usage');
   usage[k].reported++;usage[k].sum+=v;
  }
  for(const k of usageFields)if(!usage[k].reported)usage[k].sum=null;
  return {provider:g.provider,model:g.model,completed:g.rows.size,missing,usage,complete:missing.length===0};
 });
 return {models:report,readyForBlindScoring:report.length>=2&&report.every(g=>g.complete),productionEligible:false};
}
module.exports={audit};
if(require.main===module){
 const rows=process.argv.slice(4).flatMap(p=>fs.readFileSync(p,'utf8').split(/\r?\n/).filter(l=>l.trim()).map(JSON.parse));
 const report=audit(fs.readFileSync(process.argv[2],'utf8'),JSON.parse(fs.readFileSync(process.argv[3],'utf8')),rows);
 console.log(JSON.stringify(report,null,2));if(!report.readyForBlindScoring)process.exitCode=1;
}
