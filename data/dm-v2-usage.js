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
function create(options={}){
 const key='valcrest.dmV2.usage.v1';
 let storage=options.storage; if(storage===undefined){try{storage=root.localStorage}catch(e){storage=null}}
 let seq=0,active=null,persistence=storage?'ok':'unavailable';const rows=[];
 const counters=()=>({attempts:0,measured:0,unknown:0,input:0,output:0,total:0});
 let lifetime=counters();
 const clean=r=>({turn:valid(r.turn)?r.turn:null,provider:String(r.provider||'unknown').slice(0,120),model:String(r.model||'unknown').slice(0,160),status:['ok','error','aborted'].includes(r.status)?r.status:'unknown',measured:r.measured===true,...Object.fromEntries(['input','output','total','reasoning','cacheRead','cacheWrite','chars'].map(k=>[k,valid(r[k])?r[k]:null]))});
 try{const raw=storage&&storage.getItem(key);if(raw){const s=JSON.parse(raw);if(s.version!==1||!valid(s.seq)||!Array.isArray(s.rows)||!Object.keys(lifetime).every(k=>valid(s.lifetime?.[k])))throw Error('invalid usage snapshot');seq=s.seq;lifetime={...counters(),...Object.fromEntries(Object.keys(lifetime).map(k=>[k,s.lifetime[k]]))};rows.push(...s.rows.slice(-500).map(clean));}}catch(e){persistence='error';}
 function save(){if(!storage)return;try{storage.setItem(key,JSON.stringify({version:1,seq,lifetime,rows}));persistence='ok'}catch(e){persistence='error'}}
 function beginTurn(){active=++seq;save();return active}
 function record(row){const u=row.usage||{};const measured=valid(u.input)&&valid(u.output);const input=measured?u.input+(row.kind==='claude'?(u.cacheRead||0)+(u.cacheWrite||0):0):null;const output=measured?u.output+(row.kind==='gem'?(u.reasoning||0):0):null;
 rows.push(clean({turn:row.turn||null,provider:String(row.provider||'unknown'),model:String(row.model||'unknown'),status:row.status,measured,input,output,total:measured?(valid(u.total)?u.total:input+output):null,reasoning:valid(u.reasoning)?u.reasoning:null,cacheRead:valid(u.cacheRead)?u.cacheRead:null,cacheWrite:valid(u.cacheWrite)?u.cacheWrite:null,chars:valid(row.chars)?row.chars:null}));if(rows.length>500)rows.shift();lifetime.attempts++;lifetime[measured?'measured':'unknown']++;if(measured){lifetime.input+=input;lifetime.output+=output;lifetime.total+=valid(u.total)?u.total:input+output;}save();}
 function summary(){const measured=rows.filter(r=>r.measured);return {attempts:rows.length,measured:measured.length,unknown:rows.length-measured.length,input:measured.reduce((s,r)=>s+r.input,0),output:measured.reduce((s,r)=>s+r.output,0),total:measured.reduce((s,r)=>s+r.total,0),rows:rows.map(r=>({...r})),lifetime:{...lifetime},persistence}}
 return {beginTurn,record,summary,current:()=>active,reset(){rows.length=0;active=null;lifetime=counters();save()}};
}
function groupRows(rows){
 const groups=new Map();
 for(const r of rows){
  const key=JSON.stringify([r.provider,r.model]);
  if(!groups.has(key))groups.set(key,{provider:r.provider,model:r.model,attempts:0,measured:0,unknown:0,input:0,output:0,total:0,cacheRead:0,cacheWrite:0,cacheReported:0});
  const g=groups.get(key);g.attempts++;
  if(r.measured){g.measured++;g.input+=r.input;g.output+=r.output;g.total+=r.total;}else g.unknown++;
  if(valid(r.cacheRead)||valid(r.cacheWrite)){g.cacheReported++;g.cacheRead+=valid(r.cacheRead)?r.cacheRead:0;g.cacheWrite+=valid(r.cacheWrite)?r.cacheWrite:0}
 }
 return [...groups.values()].sort((a,b)=>b.total-a.total||a.provider.localeCompare(b.provider)||a.model.localeCompare(b.model));
}
function csvRows(rows){
 const fields=['turn','provider','model','status','measured','input','output','total','reasoning','cacheRead','cacheWrite','chars'];
 const cell=v=>{if(v==null)return '';let s=String(v);if(typeof v==='string'&&/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 return '\uFEFF'+[fields.join(';'),...rows.map(r=>fields.map(k=>cell(r[k])).join(';'))].join('\r\n')+'\r\n';
}
const api={merge,create,groupRows,csvRows};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestUsage=api;
})(globalThis);
