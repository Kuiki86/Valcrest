'use strict';
// Internal origin tags are opaque. Missing tags identify ordinary gameplay.
// The existing effect owns the lifetime. Contributions are only needed on revocation.
function corrosion(old,next,key){
 if(!old?.layers&&!key)return;
 const layers=old?.layers??Array.from({length:old?.level??0},()=>({source:old.source,key:null}));
 // A capped reapplication renews the timer but adds no stack.
 const timers=old?.timers??(old?[{source:old.source,key:null,remaining:old.remaining}]:[]);
 next.timers=timers.filter(v=>v.key!==(key??null)&&v.remaining>0);
 next.timers.push({key:key??null,source:next.source,remaining:next.remaining});
 next.layers=layers.slice();
 if(next.level>layers.length)next.layers.push({source:next.source,key:key??null});
}
function vitalityStart(e,key){
 if(key)e.contributions=[{key,ownerId:e.ownerId,rank:e.rank,remaining:e.remaining,link:e.link??null}];
}
function vitalityRefresh(e,r,duration,key){
 if(!key&&!e.contributions)return;
 const parts=e.contributions??=[{key:null,ownerId:e.ownerId,rank:e.rank,remaining:e.remaining,link:e.link??null}];
 const previous=parts.find(v=>v.key===(key??null)&&v.ownerId===r.actorId);
 if(previous){
  previous.remaining=Math.max(previous.remaining,duration);
  previous.rank=Math.max(previous.rank,r.rank);
 }else parts.push({key:key??null,rank:r.rank,remaining:duration,ownerId:r.actorId,link:e.link?r.id:null});
}
function tick(e){
 for(const part of e.contributions??[])part.remaining=Math.max(0,part.remaining-1);
}
module.exports={corrosion,vitalityStart,vitalityRefresh,tick};
