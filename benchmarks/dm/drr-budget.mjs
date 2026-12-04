// DRR V1.4F: explicit accounting of repeated input and tool-call output.
// Scenario assumptions, not measured provider latency or model accuracy.
import fs from 'node:fs/promises';
const rows=[];
for(const initial of [1200,1800,2500,3500,4500])for(const rounds of [0,1,2,3])for(const strategy of ['full-history','compact-continuation','cached-history']){
 const baseline=6825, toolSchema=250, query=60, response=400, finalOutput=350;
 let input=initial+toolSchema, cached=0, output=finalOutput;
 let history=input;
 for(let r=0;r<rounds;r++){
  output+=query;
  const delta=query+response;
  if(strategy==='compact-continuation')input+=initial+toolSchema+delta*(r+1);
  else {input+=history+delta;if(strategy==='cached-history')cached+=history;history+=delta;}
 }
 const calls=rounds+1;
 // Hypothetical throughput / overhead: no empirical claims.
 const scenarios=[{name:'fast',rtt:0.25,prefill:3000,decode:100},{name:'slow',rtt:1,prefill:600,decode:35}].map(s=>({name:s.name,seconds:calls*s.rtt+(input-cached*0.9)/s.prefill+output/s.decode,baselineSeconds:s.rtt+baseline/s.prefill+finalOutput/s.decode}));
 rows.push({initial,rounds,strategy,calls,input,cached,output,total:input+output,inputSavingsPct:100*(baseline-input)/baseline,scenarios});
}
await fs.writeFile('dm-drr-budget-report.json',JSON.stringify({method:'assumptions only; cached tokens still counted in total input; hypothetical cache prefill benefit; compact continuation here repeats core and accumulated tool results; no provider measurements',rows},null,2));
console.table(rows.filter(r=>r.strategy==='full-history').map(({scenarios,...r})=>r));
