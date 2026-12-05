'use strict';
// Offline evaluator. Human or independent model judgments must be supplied.
// A passing rubric comparison is not itself a production release.
const fs=require('node:fs');
const dimensions=['canon','mechanics','options','narration','consequences'];
function evaluate(key,scores){
 if(!Array.isArray(key)||key.length!==78||!Array.isArray(scores))throw Error('Expected 39 paired scenarios');
 const ids=new Map(),pairs=new Map();
 for(const k of key){
  if(typeof k.id!=='string'||ids.has(k.id)||typeof k.scenario!=='string'||!['baseline','candidate'].includes(k.variant))throw Error('Invalid key');
  ids.set(k.id,k);
  const p=pairs.get(k.scenario)||{};
  if(p[k.variant])throw Error('Duplicate variant');
  p[k.variant]=k.id;pairs.set(k.scenario,p);
 }
 if(pairs.size!==39||[...pairs.values()].some(p=>!p.baseline||!p.candidate))throw Error('Incomplete key');
 const groups=new Map();
 for(const s of scores){
  if(!s||!ids.has(s.id)||typeof s.model!=='string'||!s.model.trim()||typeof s.critical!=='boolean'||dimensions.some(d=>!Number.isInteger(s[d])||s[d]<0||s[d]>4))throw Error('Invalid score');
  const g=groups.get(s.model)||new Map();
  if(g.has(s.id))throw Error('Duplicate score');
  g.set(s.id,s);groups.set(s.model,g);
 }
 const models=[];
 for(const [model,g] of groups){
  let complete=0,critical=0,baselineCritical=0;const deltas=Object.fromEntries(dimensions.map(d=>[d,0]));const regressions=[];
  for(const [scenario,p] of pairs){
   const b=g.get(p.baseline),c=g.get(p.candidate);if(!b||!c)continue;
   complete++;critical+=Number(c.critical);baselineCritical+=Number(b.critical);
   for(const d of dimensions){deltas[d]+=c[d]-b[d];if(c[d]<b[d]-1)regressions.push({scenario,dimension:d,delta:c[d]-b[d]});}
  }
  const mean=Object.fromEntries(dimensions.map(d=>[d,complete?deltas[d]/complete:null]));
  models.push({model,complete,critical,baselineCritical,mean,regressions,qualityPass:complete===39&&critical===0&&!regressions.length&&dimensions.every(d=>mean[d]>=-0.25)});
 }
 return {models,qualityPass:models.length>=2&&models.every(m=>m.qualityPass),productionEligible:false};
}
module.exports={evaluate,dimensions};
if(require.main===module){
 const key=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 const scores=fs.readFileSync(process.argv[3],'utf8').split(/\r?\n/).filter(l=>l.trim()).map(l=>JSON.parse(l));
 const report=evaluate(key,scores);console.log(JSON.stringify(report,null,2));if(!report.qualityPass)process.exitCode=1;
}
