/* SIP compatibility bridge: exact names first, explicit aliases only. */
(function(root){
'use strict';
const norm=s=>s.normalize('NFC').trim().toLowerCase();
const reserved=new Set(Object.getOwnPropertyNames(Object.prototype).map(norm).concat(['prototype']));
function reconcile(rows,known){
 const keys=Object.keys(known||{}), aliases=[['Brann','Meister Brann']];
 function resolve(raw){
  if(typeof raw!=='string'||!raw.trim()||raw.length>40||reserved.has(norm(raw)))return null;
  if(keys.includes(raw))return raw;
  const matches=new Set(keys.filter(k=>norm(k)===norm(raw)));
  for(const group of aliases)if(group.some(k=>norm(k)===norm(raw)))for(const k of keys)if(group.some(a=>norm(a)===norm(k)))matches.add(k);
  return matches.size===1?[...matches][0]:matches.size>1?null:raw.trim();
 }
 const out=[],seen=new Set(),dupes=new Set();
 for(const n of (Array.isArray(rows)?rows:[]).slice(0,4)){
  if(!n||typeof n!=='object'||Array.isArray(n))continue;
  const k=resolve(n.name);if(k===null)continue;
  const nk=norm(k);if(seen.has(nk))dupes.add(nk);seen.add(nk);out.push({...n,name:k});
 }
 return out.filter(n=>!dupes.has(norm(n.name)));
}
const api={reconcile};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestSIP=api;
})(globalThis);
