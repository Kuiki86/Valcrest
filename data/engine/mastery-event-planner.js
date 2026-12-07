/* Pure host-event planner. Commit alongside the original gameplay transaction.
 * The caller must allocate a persistent monotonic sequence once per legitimate event.
 * Never accept evidence directly from narrative or UI payloads.
 */
(function(root){
'use strict';
const validId=x=>typeof x==='string'&&x.length>0&&x.length<=128&&x.trim()===x;
function plan({engine=root.VC_MASTERY,instances,definitions,event,seq,lastSeq=0,authorized=false}={}){
 if(!engine||authorized!==true||!validId(event)||!Number.isSafeInteger(seq)||!Number.isSafeInteger(lastSeq)||lastSeq<0||seq<=lastSeq||!Array.isArray(instances)||!definitions)return {ok:false,reason:'invalid-or-replayed-event'};
 const ids=new Set(),updates=[];
 for(const item of instances){
  if(!item||!validId(item.uid)||ids.has(item.uid))return {ok:false,reason:'instance'};
  ids.add(item.uid);
  if(item.eligible!==true||!Object.hasOwn(definitions,item.def))continue;
  const d=definitions[item.def],before=engine.project(d,item.mastery);
  if(!before)return {ok:false,reason:'definition'};
  const path=before.state.active;if(!path)continue;
  const r=engine.advance(d,before.state,{authorized:true,event,path,seq});
  if(!r.ok)continue;
  const rankBefore=before.paths.find(p=>p.id===path).rank,rankAfter=r.paths.find(p=>p.id===path).rank;
  updates.push({uid:item.uid,mastery:r.state,path,rankBefore,rankAfter,completed:r.allMastered&&!before.allMastered});
 }
 return {ok:true,lastSeq:seq,updates};
}
root.VC_MASTERY_EVENTS=Object.freeze({plan});
if(typeof module==='object'&&module.exports)module.exports=root.VC_MASTERY_EVENTS;
})(globalThis);
