'use strict';
// Trusted host planning primitive. No new timers, casts, mutations, status effects or VFX events.
// Host adapts canonical effect sources; untrusted client or DM data must never reach this interface.
const m=require('./modular_transaction');const {ok,id,int,dist}=m;
const categories=new Set(['presence','fear-resistance','status-resistance','defense','healing','retaliation','holy-ground']);
const point=p=>p&&int(p.x,0,10000)&&int(p.y,0,10000)&&(p.z==null||p.z===0);
function project({target,sources,round}){
 ok(target&&id(target.id)&&point(target.position)&&typeof target.alive==='boolean'&&typeof target.suppressed==='boolean'&&int(round,1)&&Array.isArray(sources)&&sources.length<=1024,'INVALID_AURA_SNAPSHOT');
 const seen=new Set(), candidates=[];
 for(const a of sources){
  ok(a&&id(a.id)&&!seen.has(a.id)&&id(a.ownerId)&&point(a.position)&&categories.has(a.category)&&int(a.radius,0,32)&&int(a.strength,1,1000000)&&int(a.remaining,0,10000)&&['ally','enemy','self','any'].includes(a.filter)&&['ally','enemy','self','neutral'].includes(a.relation)&&typeof a.reachable==='boolean'&&typeof a.active==='boolean'&&typeof a.suppressed==='boolean'&&typeof a.eligible==='boolean'&&(a.relation==='self')===(a.ownerId===target.id),'INVALID_AURA_SOURCE');
  seen.add(a.id);
  if(!target.alive||target.suppressed||!a.active||a.suppressed||!a.remaining||!a.reachable||!a.eligible||dist(a.position,target.position)>a.radius)continue;
  if(a.filter!=='any'&&a.filter!==a.relation&&!(a.filter==='ally'&&a.relation==='self'))continue;
  candidates.push({sourceId:a.id,ownerId:a.ownerId,category:a.category,strength:a.strength});
 }
 // No stacking within a category; deterministic source selection. Different categories remain separate.
 const winners=new Map();for(const a of candidates.sort((a,b)=>b.strength-a.strength||(a.sourceId<b.sourceId?-1:a.sourceId>b.sourceId?1:0)))if(!winners.has(a.category))winners.set(a.category,a);
 return [...winners.values()].sort((a,b)=>a.category<b.category?-1:a.category>b.category?1:0).map(a=>({...a,targetId:target.id,round,tickKey:`${round}:${target.id}:${a.category}`}));
}
function planTick(snapshot,{usedKeys=[],trigger='target-turn',origin='normal'}={}){
 ok(Array.isArray(usedKeys)&&usedKeys.every(k=>typeof k==='string')&&['target-turn','confirmed-hit'].includes(trigger)&&['normal','retaliation','periodic'].includes(origin),'INVALID_AURA_TRIGGER');
 const eligible=project(snapshot).filter(a=>trigger==='target-turn'?a.category==='healing':a.category==='retaliation'&&origin==='normal');
 // The canonical host must atomically consume this key with actual Damage/Treatment and Chronicle events.
 const used=new Set(usedKeys);return eligible.filter(a=>!used.has(a.tickKey));
}
module.exports={project,planTick};

// Host supplies eligible, verified sources. Positions, suppression and amounts are resolved locally.
module.exports.resolve=function(state,r){
 return m.transact(state,r,'aura-resolve',['targetId','sources','trigger','hitSeq','hostCheck'],(s,q,emit)=>{
 const snap=snapshot(s,q),{target,round}=snap,h=q.hostCheck;
 const entries=project(snap),old=s.auraMembership?.[target.id]??[],now=entries.map(v=>v.sourceId);
 for(const k of old)if(!now.includes(k))emit('aura.left',{effectId:k,targetId:target.id,hidden:true});
 for(const k of now)if(!old.includes(k))emit('aura.entered',{effectId:k,targetId:target.id,hidden:true});
 (s.auraMembership??={})[target.id]=now;
 const used=s.auraUsed??={};
 if(q.trigger==='refresh')return {now,modifiers:Object.fromEntries(entries.map(v=>[v.category,v.strength]))};
 if(q.trigger==='target-turn')ok(h.turnOwner===target.id,'AURA_TURN');
 const hits=planTick(snap,{usedKeys:Object.keys(used),trigger:q.trigger,origin:h.origin??'normal'});
 const results=[];
 for(const a of hits){
  const ctx={effectId:a.sourceId,actorId:a.ownerId,sourceId:a.ownerId};
  if(a.category==='healing')results.push(require('./treatment_engine').applyHeal(s,target.id,a.strength,emit,ctx));
  else{
   const row=s.chronicle.entries[q.hitSeq-1];
   ok(int(q.hitSeq,1)&&row?.type==='damage.applied'&&row.round===round&&row.recipientId===target.id&&row.effectiveSourceId===row.sourceId&&row.hpLoss>0&&row.sourceId!==a.ownerId&&h.origin==='normal'&&h.normalHitConfirmed===true&&
     !s.auraCounters?.[row.attackId]&&id(row.attackId)&&id(h.spellId),'AURA_HIT');
   const attackId='ret-'+q.id;
   const v=require('./damage_engine').hit(s,{id:attackId,expectedRevision:s.revision,sourceId:a.ownerId,targetId:row.sourceId,spellId:h.spellId,damage:a.strength,element:'licht',delivery:'direct',magical:true,canContinue:false,counterSucceeded:false,concentrationChecks:h.concentrationChecks});
   ok(v.ok&&!v.replayed,v.code??'AURA_REPLAY');
   for(const [k,val] of Object.entries(v.state))if(!['revision','receipts','outbox','chronicle'].includes(k))s[k]=val;
   (s.auraCounters??={})[attackId]=true;
   for(const {id,type,committed,...payload} of v.events)emit(type,payload);
   results.push({hpLoss:v.receipt.original?.hpLoss??0});
  }
  s.auraUsed[a.tickKey]=true;
 }
 return {results,now};
 });
};

// Re-evaluate the authoritative sources before every query, including after movement.
function snapshot(s,q){
 const h=q.hostCheck,t=s.actors[q.targetId],round=s.chronicle.round,z=require('./nullzone_engine');
 ok(h?.authorized===true&&h.snapshotConfirmed===true&&h.round===round&&id(q.targetId)&&t&&Array.isArray(q.sources),'AURA_HOST');
 const local=require('./fusion_effects').sources(s,q.targetId,h.auraChecks);
 const sources=[...q.sources,...local].map(v=>{
  const owner=s.actors[v.ownerId];ok(owner&&id(v.ownerId),'AURA_OWNER');
  return {...v,position:owner.position,active:v.active===true&&owner.hp>0,suppressed:v.suppressed||z.contains(s,owner.position)};
 });
 const target={id:q.targetId,position:t.position,alive:t.hp>0,suppressed:z.contains(s,t.position)};
 const snap={target,sources,round};

 return snap;
}
function modifiers(s,q){
 const chosen=project(snapshot(s,q));
 return Object.fromEntries(chosen.map(v=>[v.category,v.strength]));
}
function defense(s,q){
 const bonus=modifiers(s,q).defense??0;
 const equipment=Object.values(s.equipment??{}).filter(a=>a.ownerId===q.targetId)
  .reduce((n,a)=>n+require('./equipment_engine').stats(a).ac,0);
 ok(int(q.baseAC,0,10000),'INVALID_BASE_AC');
 return {base:q.baseAC,equipment,bonus,total:q.baseAC+equipment+bonus};
}
function socialBonus(s,q,actorId,skill){
 if(!['persuasion','intimidation'].includes(skill))return 0;
 const snap=snapshot(s,q);snap.sources=snap.sources.filter(v=>v.ownerId===actorId&&v.category==='presence');
 return project(snap)[0]?.strength??0;
}
Object.assign(module.exports,{modifiers,defense,socialBonus});
