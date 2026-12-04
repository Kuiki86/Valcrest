/* Usage telemetry: provider-reported counters only, no prompt or credentials stored. */
(function(root){
'use strict';
const valid=x=>Number.isSafeInteger(x)&&x>=0;
function merge(prev,j,kind){
 const u=kind==='claude'?((j.message&&j.message.usage)||j.usage):kind==='gem'?j.usageMetadata:j.usage;
 if(!u||typeof u!=='object')return prev;
 const out={...prev};
 const fields=kind==='claude'?{input:u.input_tokens,output:u.output_tokens,cacheRead:u.cache_read_input_tokens,cacheWrite:u.cache_creation_input_tokens}:kind==='gem'?{input:u.promptTokenCount,output:u.candidatesTokenCount,reasoning:u.thoughtsTokenCount,cacheRead:u.cachedContentTokenCount,total:u.totalTokenCount}:{input:u.prompt_tokens,output:u.completion_tokens,reasoning:u.completion_tokens_details&&u.completion_tokens_details.reasoning_tokens,cacheRead:u.prompt_tokens_details&&u.prompt_tokens_details.cached_tokens,total:u.total_tokens};
 for(const [k,v] of Object.entries(fields))if(valid(v))out[k]=v;
 return out;
}
function create(){
 let seq=0,active=null;const rows=[];
 function beginTurn(){active=++seq;return active}
 function record(row){const u=row.usage||{};const measured=valid(u.input)&&valid(u.output);const input=measured?u.input+(row.kind==='claude'?(u.cacheRead||0)+(u.cacheWrite||0):0):null;const output=measured?u.output+(row.kind==='gem'?(u.reasoning||0):0):null;
 rows.push({turn:row.turn||null,provider:String(row.provider||'unknown'),model:String(row.model||'unknown'),status:row.status,measured,input,output,total:measured?(valid(u.total)?u.total:input+output):null,reasoning:valid(u.reasoning)?u.reasoning:null,cacheRead:valid(u.cacheRead)?u.cacheRead:null,cacheWrite:valid(u.cacheWrite)?u.cacheWrite:null,chars:valid(row.chars)?row.chars:null});if(rows.length>500)rows.shift();}
 function summary(){const measured=rows.filter(r=>r.measured);return {attempts:rows.length,measured:measured.length,unknown:rows.length-measured.length,input:measured.reduce((s,r)=>s+r.input,0),output:measured.reduce((s,r)=>s+r.output,0),total:measured.reduce((s,r)=>s+r.total,0),rows:rows.map(r=>({...r}))}}
 return {beginTurn,record,summary,current:()=>active,reset(){rows.length=0;active=null}};
}
const api={merge,create};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestUsage=api;
})(globalThis);
