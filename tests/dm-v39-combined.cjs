'use strict';
// V3.7: lossless, exact duplicate contract lines only, never player prose.
// No statistical compression of canon, memories, negations or scene state.
function dedupeContracts(prompt,allowlist){
 if(typeof prompt!=='string'||!Array.isArray(allowlist))return {prompt,removed:0};
 const heading='ANTWORTFORMAT (JSON):';
 if(prompt.split(heading).length!==2)return {prompt,removed:0};
 const i=prompt.indexOf(heading),head=prompt.slice(0,i),lines=prompt.slice(i).split('\n'),allowed=new Set(allowlist),seen=new Set();let removed=0;
 const kept=lines.filter(l=>{if(!allowed.has(l)||!l.trim())return true;if(seen.has(l)){removed++;return false;}seen.add(l);return true;});
 return {prompt:head+kept.join('\n'),removed};
}
// V3.9: choose already measured conservative prompt; preserve original routing.
// Retrieval adds context only when separately requested. Never claim net savings.
function combine(f,{recall=false,enabled=false}={}){
 if(!f||typeof f.baseline!=='string')throw Error('Missing baseline');
 const fallback={prompt:f.baseline,tier:f.routing_host,variant:'baseline'};
 if(!enabled||typeof f.v34_prompt!=='string'||!['quick','default','complex'].includes(f.routing_host))return fallback;
 const prompt=recall?f.v36_prompt:f.v34_prompt;
 if(typeof prompt!=='string')return fallback;
 return {prompt,tier:f.routing_host,variant:recall?'compressed-recall':'compressed'};
}
// V3.8/V4.0: no synthetic scoring can substitute for independently assessed model outputs.
function releaseGate(evidence={}){
 const required=['offlineRegression','noCriticalLoss','modelQuality','browserIntegration','providerUsage','rollbackVerified'];
 const missing=required.filter(k=>evidence[k]!==true);
 return {eligible:missing.length===0,missing};
}
module.exports={dedupeContracts,combine,releaseGate};
