'use strict';
// Explicit tariff assumptions, no guessed live pricing or missing token counters.
const fs=require('node:fs');
const {audit}=require('./dm-v40-response-audit.cjs');
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const rate=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const id=(p,m)=>JSON.stringify([p,m]);
function validateTariff(t){
 if(!t||typeof t.provider!=='string'||!t.provider||typeof t.model!=='string'||!t.model||!['EUR','USD'].includes(t.currency)||!['inclusive','exclusive'].includes(t.inputMode)||!['inclusive','exclusive'].includes(t.outputMode)||!['none','read','read-write'].includes(t.cacheMode)||!rate(t.input)||!rate(t.output)||typeof t.source!=='string'||!t.source.trim()||typeof t.asOf!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(t.asOf))throw Error('Invalid tariff');
 if(t.cacheMode!=='none'&&!rate(t.cacheRead))throw Error('Missing cache read tariff');
 if(t.cacheMode==='read-write'&&!rate(t.cacheWrite))throw Error('Missing cache write tariff');
 if(t.reasoning!==undefined&&!rate(t.reasoning))throw Error('Invalid reasoning tariff');
 return t;
}
function estimate(u,t){
 if(!u||!valid(u.input)||!valid(u.output))return null;
 const read=t.cacheMode==='none'?0:u.cacheRead,write=t.cacheMode==='read-write'?u.cacheWrite:0;
 if(!valid(read)||!valid(write))return null;
 if(t.cacheMode==='none'&&((u.cacheRead||0)>0||(u.cacheWrite||0)>0))return null;
 if(t.cacheMode==='read'&&(u.cacheWrite||0)>0)return null;
 const normal=t.inputMode==='inclusive'?u.input-read-write:u.input;
 const needsReasoning=t.outputMode==='exclusive'||t.reasoning!==undefined;
 const reasoning=needsReasoning?u.reasoning:0;
 if(!valid(reasoning))return null;
 const output=t.outputMode==='inclusive'?u.output-reasoning:u.output;
 if(normal<0||output<0)return null;
 const cost=(normal*t.input+read*(t.cacheRead??t.input)+write*(t.cacheWrite??t.input)+output*t.output+reasoning*(t.reasoning??t.output))/1e6;
 return Number.isFinite(cost)?cost:null;
}
function costs(requests,key,rows,tariffs){
 const validation=audit(requests,key,rows),prices=new Map(),pairs=new Map();
 if(!Array.isArray(tariffs))throw Error('Expected tariffs array');
 for(const t of tariffs){validateTariff(t);const k=id(t.provider,t.model);if(prices.has(k))throw Error('Duplicate tariff');prices.set(k,t)}
 for(const k of key){const p=pairs.get(k.scenario)||{};p[k.variant]=k.id;pairs.set(k.scenario,p)}
 const models=validation.models.map(g=>{
  const t=prices.get(id(g.provider,g.model));
  const map=new Map(rows.filter(r=>r.provider===g.provider&&r.model===g.model).map(r=>[r.id,r]));
  let n=0,a=0,b=0;
  if(t)for(const p of pairs.values()){
   const x=estimate(map.get(p.baseline)?.usage,t),y=estimate(map.get(p.candidate)?.usage,t);
   if(x===null||y===null)continue;n++;a+=x;b+=y;
  }
  return {provider:g.provider,model:g.model,currency:t?.currency??null,tariffSource:t?.source??null,tariffAsOf:t?.asOf??null,pairs:n,expected:39,fullCoverage:n===39,baseline:n?a:null,candidate:n?b:null,saved:n?a-b:null,savedPct:n&&a>0?100*(a-b)/a:null,baselinePerResponse:n?a/n:null,candidatePerResponse:n?b/n:null};
 });
 return {models,scope:'successful exported responses only; excludes failed attempts, taxes, fixed fees and currency conversion',productionEligible:false};
}
module.exports={costs,estimate,validateTariff};
if(require.main===module){
 const read=p=>fs.readFileSync(p,'utf8');
 const lines=p=>read(p).split(/\r?\n/).filter(l=>l.trim()).map(JSON.parse);
 console.log(JSON.stringify(costs(read(process.argv[2]),JSON.parse(read(process.argv[3])),process.argv.slice(5).flatMap(lines),JSON.parse(read(process.argv[4]))),null,2));
}
