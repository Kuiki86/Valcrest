/* DRR: bounded read-only retrieval from explicitly projected public player data.
 * No arbitrary object paths, no NPC secrets, no access to the full save. */
(function(root){
'use strict';
const LIMIT=Object.freeze({calls:2,records:4,bytes:640});
function create(records){
 const catalog=new Map();
 for(const r of records||[])if(r&&typeof r.id==='string'&&/^mem[0-9]{1,3}$/.test(r.id)&&typeof r.text==='string')catalog.set(r.id,r.text.slice(0,240));
 let calls=0,count=0,bytes=0,closed=false;
 const used=new Set();
 const size=s=>new TextEncoder().encode(s).length;
 return Object.freeze({
  request(ids){
   if(closed||calls>=LIMIT.calls)return {ok:false,reason:'budget'};
   calls++;
   if(!Array.isArray(ids)||!ids.length||ids.length>LIMIT.records||ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length)return {ok:false,reason:'invalid'};
   if(ids.some(id=>!catalog.has(id)||used.has(id)))return {ok:false,reason:'unavailable'};
   const result=ids.map(id=>({id,text:catalog.get(id)}));
   const n=size(JSON.stringify(result));
   if(count+result.length>LIMIT.records||bytes+n>LIMIT.bytes)return {ok:false,reason:'budget'};
   count+=result.length;bytes+=n;ids.forEach(id=>used.add(id));
   return {ok:true,records:result};
  },
  summary(){return {calls,count,bytes,closed}},
  close(){closed=true}
 });
}
const api={create,LIMIT};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestDRR=api;
})(globalThis);
