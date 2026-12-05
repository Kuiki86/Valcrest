/* Explicit opt-in benchmark; never starts automatically or mutates a save. */
(function(root){
'use strict';
function parse(raw){
 if(typeof raw!=='string'||raw.length>3000000)throw Error('Ungültige Testdatei');
 const rows=raw.trim().split(/\r?\n/).map(x=>JSON.parse(x));
 if(rows.length!==78||new Set(rows.map(r=>r.id)).size!==78||rows.some(r=>!r||!/^[a-f0-9]{16}-[12]$/.test(r.id)||typeof r.prompt!=='string'||!r.prompt.trim()||r.prompt.length>100000||!['quick','default','complex'].includes(r.modelTier)))throw Error('78 gültige Testanfragen erforderlich');
 const pairs=new Map();for(const r of rows){const p=r.id.slice(0,16);pairs.set(p,(pairs.get(p)||0)+1)}
 if(pairs.size!==39||[...pairs.values()].some(n=>n!==2))throw Error('Unvollständige Testpaare');
 return rows.map(({id,prompt,modelTier})=>({id,prompt,modelTier}));
}
async function run({tasks,provider,model,send,limit=2,max=4096,previous=[],stopped=()=>false,onProgress=()=>{}}){
 if(!Array.isArray(tasks)||tasks.length!==78||typeof provider!=='string'||!provider||typeof model!=='string'||!model||typeof send!=='function'||!Number.isInteger(limit)||limit<1||limit>78||!Number.isInteger(max)||max<256||max>4096)throw Error('Ungültige Benchmark-Konfiguration');
 const byId=new Map(tasks.map(t=>[t.id,t]));
 if(byId.size!==78||!Array.isArray(previous)||previous.some(r=>!r||r.provider!==provider||r.model!==model||r.max!==max||!byId.has(r.id)||typeof r.response!=='string'||!r.response.trim())||new Set(previous.map(r=>r.id)).size!==previous.length)throw Error('Ungültiger Fortsetzungsstand');
 const results=previous.map(r=>({...r})),done=new Set(results.map(r=>r.id));let attempts=0,error=null;
 for(const t of tasks){
  if(done.has(t.id))continue;
  if(attempts>=limit||stopped())break;
  attempts++;
  try{
   const r=await send(t.prompt,{model,max,requestBudget:{remaining:1}});
   if(!r||typeof r.text!=='string'||!r.text.trim())throw Error('Leere Antwort');
   results.push({id:t.id,provider,model,max,response:r.text,usage:r.usage||null});done.add(t.id);
  }catch(e){error=String(e?.code||'request_failed').slice(0,80);break}
  onProgress({completed:done.size,attempts,total:78,results:results.map(r=>({...r}))});
 }
 return {results,attempts,completed:done.size,error};
}
// Store only the benchmark data, never provider configuration or keys.
const storageKey='valcrest.dmV40.benchmark.v1';
function snapshot(state){
 const tasks=parse(state.tasks.map(t=>JSON.stringify(t)).join('\n'));
 const provider=String(state.provider||''),model=String(state.model||'');
 const ids=new Set(tasks.map(t=>t.id)),seen=new Set();
 const results=state.results.map(r=>{
  if(!ids.has(r.id)||seen.has(r.id)||r.provider!==provider||r.model!==model||r.max!==4096||typeof r.response!=='string'||!r.response.trim())throw Error('Ungültiger Zwischenstand');
  seen.add(r.id);
  const usage=r.usage&&typeof r.usage==='object'?Object.fromEntries(Object.entries(r.usage).filter(([k,v])=>['input','output','cacheRead','cacheWrite','reasoning','total'].includes(k)&&typeof v==='number'&&Number.isFinite(v)&&v>=0)):null;
  return {id:r.id,provider,model,max:4096,response:r.response,usage};
 });
 return {version:1,tasks,results,provider,model};
}
function save(storage,state){
 try{const raw=JSON.stringify(snapshot(state));storage.setItem(storageKey,raw);return storage.getItem(storageKey)===raw}catch(_){return false}
}
function restore(storage){
 try{const raw=storage.getItem(storageKey);if(!raw)return null;const v=JSON.parse(raw);if(v.version!==1)return null;return snapshot(v)}catch(_){return null}
}
function clear(storage){try{storage.removeItem(storageKey);return storage.getItem(storageKey)===null}catch(_){return false}}
const api={parse,run,snapshot,save,restore,clear};if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestBenchmarkV40=api;
})(globalThis);
