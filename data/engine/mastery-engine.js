/* Pure mastery projection. Host must authorize evidence; narrative is never evidence. */
(function(root){
'use strict';
const validId=x=>typeof x==='string'&&x.length>0&&x.length<=128&&x.trim()===x&&!['__proto__','prototype','constructor'].includes(x);
function definitionOK(d){
 return !!d&&Array.isArray(d.paths)&&d.paths.length>0&&new Set(d.paths.map(p=>p?.id)).size===d.paths.length&&d.paths.every(p=>validId(p?.id)&&Array.isArray(p.events)&&p.events.length>0&&p.events.every(validId)&&Array.isArray(p.thresholds)&&p.thresholds.length>0&&p.thresholds.every((n,i,a)=>Number.isSafeInteger(n)&&n>0&&(!i||n>a[i-1])));
}
function stateOf(d,old={}){
 if(!definitionOK(d))return null;
 const progress={};
 for(const p of d.paths){const n=old?.progress?.[p.id];progress[p.id]=Number.isSafeInteger(n)&&n>=0?Math.min(n,p.thresholds.at(-1)):0;}
 const active=d.paths.some(p=>p.id===old?.active)?old.active:null;
 const lastEventSeq=Number.isSafeInteger(old?.lastEventSeq)&&old.lastEventSeq>=0?old.lastEventSeq:0;
 const complete=d.paths.every(p=>progress[p.id]>=p.thresholds.at(-1));
 const secondary=complete&&d.dualOnComplete===true&&active&&old?.secondary!==active&&d.paths.some(p=>p.id===old?.secondary)?old.secondary:null;
 return {progress,active,lastEventSeq,...(secondary?{secondary}:{})};
}
function project(d,old){
 const state=stateOf(d,old);if(!state)return null;
 const paths=d.paths.map(p=>({id:p.id,uses:state.progress[p.id],rank:p.thresholds.filter(n=>state.progress[p.id]>=n).length,maxRank:p.thresholds.length,next:p.thresholds.find(n=>n>state.progress[p.id])??null}));
 return {state,paths,allMastered:paths.every(p=>p.rank===p.maxRank)};
}
function advance(d,old,evidence){
 const state=stateOf(d,old);if(!state)return {ok:false,reason:'definition'};
 if(!evidence||evidence.authorized!==true||!validId(evidence.event)||!validId(evidence.path)||state.active!==evidence.path && state.secondary!==evidence.path)return {ok:false,reason:'evidence'};
 if(!Number.isSafeInteger(evidence.seq)||evidence.seq<=0)return {ok:false,reason:'sequence'};
 if(evidence.seq<=state.lastEventSeq)return {ok:false,reason:'duplicate-or-stale'};
 const p=d.paths.find(p=>p.id===evidence.path);
 if(!p||!p.events.includes(evidence.event))return {ok:false,reason:'event'};
 if(state.progress[p.id]>=p.thresholds.at(-1))return {ok:false,reason:'mastered'};
 state.progress[p.id]++;
 state.lastEventSeq=evidence.seq;
 return {ok:true,...project(d,state)};
}
function select(d,old,path,{inCombat=false,eligible=false}={}){
 const state=stateOf(d,old);if(!state)return {ok:false,reason:'definition'};
 if(inCombat||eligible!==true||!d.paths.some(p=>p.id===path))return {ok:false,reason:'selection'};
 state.active=path;if(state.secondary===path)delete state.secondary;
 return {ok:true,...project(d,state)};
}
// Each rank contributes incremental, typed numeric modifiers and capability IDs.
// The host supplies its trusted allowlist and current eligibility; no arbitrary state writes.
function selectSecondary(d,old,path,{inCombat=false,eligible=false}={}){
 const pr=project(d,old);
 if(!pr||inCombat||eligible!==true||d.dualOnComplete!==true||!pr.allMastered||!pr.state.active||path===pr.state.active||!d.paths.some(p=>p.id===path))return {ok:false,reason:'selection'};
 pr.state.secondary=path;
 return {ok:true,...project(d,pr.state)};
}
function bonuses(d,old,{eligible=false,allowedStats=[]}={}){
 const pr=project(d,old);if(!pr||eligible!==true)return {numeric:{},capabilities:[]};
 const numeric={},caps=new Set(),allowed=new Set(allowedStats.filter(validId));
 const apply=b=>{
  for(const [k,v] of Object.entries(b?.numeric||{})){
   if(!allowed.has(k)||!Number.isFinite(v))continue;
   const next=(numeric[k]||0)+v;if(Number.isFinite(next))numeric[k]=next;
  }
  if(Array.isArray(b?.capabilities))for(const id of b.capabilities)if(validId(id))caps.add(id);
 };
 for(const id of [pr.state.active,pr.state.secondary].filter(Boolean)){
  const path=d.paths.find(p=>p.id===id),rank=pr.paths.find(p=>p.id===id)?.rank||0;
  if(path&&Array.isArray(path.bonuses))for(let i=0;i<rank;i++)apply(path.bonuses[i]);
 }
 if(pr.allMastered)apply(d.completeBonus);
 return {numeric,capabilities:[...caps]};
}
root.VC_MASTERY=Object.freeze({definitionOK,stateOf,project,advance,select,selectSecondary,bonuses});
if(typeof module==='object'&&module.exports)module.exports=root.VC_MASTERY;
})(globalThis);
