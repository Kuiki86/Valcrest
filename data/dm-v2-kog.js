/* KOG: preserve open promises and key scenes in existing story ledger.
 * Legacy text is not interpreted as a debt or a verified obligation. */
(function(root){
'use strict';
const protectedThread=t=>!!t&&!t.done&&['versprechen','schluessel'].includes(t.art);
function retain(rows,day,limit=30){
 const eligible=rows.filter(t=>t&&(!t.done||day-t.day<10));
 const keep=new Set(eligible.filter(protectedThread));
 const remaining=Math.max(0,limit-keep.size);
 for(const t of remaining?eligible.filter(t=>!keep.has(t)).slice(-remaining):[])keep.add(t);
 return eligible.filter(t=>keep.has(t));
}
function visible(rows,limit=12){
 const open=rows.filter(t=>t&&!t.done);
 const priority=open.filter(protectedThread).sort((a,b)=>(a.last||0)-(b.last||0));
 const chosen=priority.slice(0,limit);
 const left=Math.max(0,limit-chosen.length);
 if(left)chosen.push(...open.filter(t=>!protectedThread(t)).slice(-left));
 return chosen;
}
function pick(rows,limit=2){
 const open=rows.filter(t=>t&&!t.done).slice().sort((a,b)=>(a.last||0)-(b.last||0));
 // Reserve one slot for ordinary threads when both classes exist.
 const p=open.find(protectedThread),n=open.find(t=>!protectedThread(t));
 if(limit>=2&&p&&n)return [p,n,...open.filter(t=>t!==p&&t!==n)].slice(0,limit);
 return open.slice(0,limit);
}
const api={retain,visible,pick};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestKOG=api;
})(globalThis);
