/* Explicit opt-in benchmark; never starts automatically or mutates a save. */
(function(root){
'use strict';
function parse(raw){
 if(typeof raw!=='string'||raw.length>3000000)throw Error('Ungültige Testdatei');
 const rows=raw.trim().split(/\r?\n/).map(x=>JSON.parse(x));
 if(rows.length!==78||new Set(rows.map(r=>r.id)).size!==78||rows.some(r=>!r||!/^[a-f0-9]{16}-[12]$/.test(r.id)||typeof r.prompt!=='string'||!r.prompt.trim()||r.prompt.length>100000||!['quick','default','complex'].includes(r.modelTier)))throw Error('78 gültige Testanfragen erforderlich');
 const pairs=new Map();for(const r of rows){const p=r.id.slice(0,16);pairs.set(p,(pairs.get(p)||0)+1)}
 if(pairs.size!==39||[...pairs.values()].some(n=>n!==2))throw Error('Unvollständige Testpaare');
 return rows.map(({id,prompt,modelTier,schema})=>({id,prompt,modelTier,...(schema===true?{schema:true}:{})}));
}
// Dauer in ms und ob das feste Schema tatsächlich galt.
const extra=r=>({...(Number.isFinite(r.ms)&&r.ms>=0?{ms:r.ms}:{}),...(typeof r.schema==='boolean'?{schema:r.schema}:{})});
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
   const r=await send(t.prompt,{model,max,requestBudget:{remaining:1},...(t.schema?{schema:true}:{})});
   if(!r||typeof r.text!=='string'||!r.text.trim())throw Error('Leere Antwort');
   results.push({id:t.id,provider,model,max,response:r.text,usage:r.usage||null,...extra(r)});done.add(t.id);
  }catch(e){error=String(e?.code||'request_failed').slice(0,80);break}
  onProgress({completed:done.size,attempts,total:78,results:results.map(r=>({...r}))});
 }
 return {results,attempts,completed:done.size,error};
}
// Store only the benchmark data, never provider configuration or keys.
const storageKey='valcrest.dmNeu.benchmark.v1';
function snapshot(state){
 const tasks=parse(state.tasks.map(t=>JSON.stringify(t)).join('\n'));
 const provider=String(state.provider||''),model=String(state.model||'');
 const ids=new Set(tasks.map(t=>t.id)),seen=new Set();
 const results=state.results.map(r=>{
  if(!ids.has(r.id)||seen.has(r.id)||r.provider!==provider||r.model!==model||r.max!==4096||typeof r.response!=='string'||!r.response.trim())throw Error('Ungültiger Zwischenstand');
  seen.add(r.id);
  const usage=r.usage&&typeof r.usage==='object'?Object.fromEntries(Object.entries(r.usage).filter(([k,v])=>['input','output','cacheRead','cacheWrite','reasoning','total'].includes(k)&&typeof v==='number'&&Number.isFinite(v)&&v>=0)):null;
  return {id:r.id,provider,model,max:4096,response:r.response,usage,...extra(r)};
 });
 return {version:1,tasks,results,provider,model};
}
function digest(raw){
 const bytes=new TextEncoder().encode(raw), n=Math.ceil((bytes.length+9)/64)*64, data=new Uint8Array(n);data.set(bytes);data[bytes.length]=128;
 const view=new DataView(data.buffer);view.setUint32(n-8,Math.floor(bytes.length/536870912));view.setUint32(n-4,(bytes.length*8)>>>0);
 const h=[],k=[];for(let p=2;k.length<64;p++){let prime=true;for(let d=2;d*d<=p;d++)if(p%d===0){prime=false;break}if(prime){if(h.length<8)h.push((Math.sqrt(p)*4294967296)>>>0);k.push((Math.cbrt(p)*4294967296)>>>0)}}
 const ro=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Uint32Array(64);
 for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=view.getUint32(o+i*4);for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(ro(a,7)^ro(a,18)^(a>>>3))+w[i-7]+(ro(b,17)^ro(b,19)^(b>>>10)))>>>0}
 let [a,b,c,d,e,f,g,j]=h;for(let i=0;i<64;i++){const t=(j+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+k[i]+w[i])>>>0,u=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))>>>0;j=g;g=f;f=e;e=(d+t)>>>0;d=c;c=b;b=a;a=(t+u)>>>0} [a,b,c,d,e,f,g,j].forEach((v,i)=>h[i]=(h[i]+v)>>>0)}
 return h.map(v=>v.toString(16).padStart(8,'0')).join('');
}
function save(storage,state){
 try{const payload=JSON.stringify(snapshot(state));const raw=JSON.stringify({version:2,payload,sha256:digest(payload)});storage.setItem(storageKey,raw);return storage.getItem(storageKey)===raw}catch(_){return false}
}
function restore(storage){
 try{const raw=storage.getItem(storageKey);if(!raw)return null;const v=JSON.parse(raw);if(v.version===1){const legacy=snapshot(v);if(!save(storage,legacy))return null;return legacy}if(v.version!==2||typeof v.payload!=='string'||digest(v.payload)!==v.sha256)return null;const p=JSON.parse(v.payload);if(p.version!==1)return null;return snapshot(p)}catch(_){return null}
}
function clear(storage){try{storage.removeItem(storageKey);return storage.getItem(storageKey)===null}catch(_){return false}}
const api={parse,run,snapshot,save,restore,clear,digest};if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestBenchmarkV40=api;
})(globalThis);
