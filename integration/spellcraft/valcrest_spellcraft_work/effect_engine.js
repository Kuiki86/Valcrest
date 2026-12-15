'use strict';
// View over existing canonical stores; no duplicate timers or concentration state.
// Host-only transitions. Authorization, concentration checks and dispel rolls belong to the host.
const vfx=require('./spell_visual_bridge');
const chronicle=require('./combat_chronicle');
const own=Object.hasOwn,cl=structuredClone;
const ok=(b,msg)=>{if(!b)throw Error(msg)};
const ident=x=>typeof x==='string'&&/^[a-zA-Z0-9_.-]{1,80}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const xy=p=>({x:p.x,y:p.y,z:0});
const same=(a,b)=>a.x===b.x&&a.y===b.y&&(a.z??0)===(b.z??0);
const zones=require('./nullzone_engine');
const at=(s,p)=>zones.contains(s,p);
function list(s){
 const out=[];
 for(const e of Object.values(s.effects)){
  const active=e.cells.filter(p=>!at(s,p)&&![...Object.values(s.actors),...require('./summon_engine').entities(s)].some(a=>same(a.position,p)));
  out.push({instanceId:e.id,spellId:e.spellId,ownerId:e.ownerId,kind:e.kind,concentration:e.concentration===true,remaining:e.remaining,mastery:e.cells.length+1,cells:e.cells.map(xy),activeCells:active.map(xy),stability:e.stability});
 }
 for(const [ownerId,a] of Object.entries(s.actors))if(a.elementShield){const e=a.elementShield;out.push({instanceId:e.id,spellId:e.spellId,ownerId,kind:'shield',concentration:false,remaining:e.remaining,mastery:e.rank+1,cells:[xy(a.position)],activeCells:at(s,a.position)?[]:[xy(a.position)],points:e.points});}
 for(const [ownerId,a] of Object.entries(s.actors))if(a.reaction){const p=a.reaction;out.push({instanceId:'reaction:'+p.id,spellId:p.spellId,ownerId,kind:'reaction',concentration:true,remaining:1,cells:[xy(a.position)],activeCells:at(s,a.position)?[]:[xy(a.position)]});}
 for(const z of Object.values(s.nullzones??{})){const cells=zones.zoneCells(s,z);out.push({instanceId:z.id,spellId:'004',ownerId:z.ownerId,kind:'nullzone',concentration:true,remaining:z.remaining,mastery:z.rank,cells,activeCells:cells});}
 out.push(...require('./animal_speech').effects(s),...require('./controlled_constructs').effects(s),...require('./impulse_field').effects(s),...require('./imperative_engine').effects(s),...require('./strengthening_engine').effects(s),...require('./temporal_engine').effects(s),...require('./summon_engine').effects(s),...require('./magnetism_engine').effects(s),...require('./acoustic_engine').effects(s),...require('./vitality_engine').effects(s),...require('./spatial_engine').effects(s),...require('./illusion_engine').effects(s),...require('./perception_engine').effects(s),...require('./signal_fusion_engine').effects(s),...require('./transformation_engine').effects(s),...require('./gravity_engine').effects(s),...require('./optical_cast').effects(s),...require('./companion_guard').effects(s));
 return out.map(e=>({...e,suppression:e.activeCells.length===0?'full':e.activeCells.length===e.cells.length?'none':'partial'}));
}
function concentration(s,ownerId){return list(s).filter(e=>e.ownerId===ownerId&&e.concentration);}
// Mutation helpers only used against transaction-local cloned state.
function end(s,e,reason,emit){if(e.kind==='reaction'){require('./reaction_engine').release(s,e.ownerId,reason,emit);return;}if(e.kind==='barrier')delete s.effects[e.instanceId];else if(e.kind==='shield')delete s.actors[e.ownerId].elementShield;else if(e.kind==='nullzone')delete s.nullzones[e.instanceId];else if(e.kind==='summon'){require('./summon_engine').end(s,e,reason,emit);return;}else if(e.kind==='stasis'){require('./temporal_engine').end(s,e,reason,emit);return;}else if(e.kind==='magneticField'){require('./magnetism_engine').end(s,e,reason,emit);return;}else if(e.kind==='silenceField'){require('./acoustic_engine').end(s,e,reason,emit);return;}else if(e.kind==='vitality'){require('./vitality_engine').end(s,e,reason,emit);return;}else if(e.kind==='astral'){require('./spatial_engine').end(s,e,reason,emit);return;}else if(e.kind==='illusion'){require('./illusion_engine').end(s,e,reason,emit);return;}else if(e.kind==='animalSpeech'){require('./animal_speech').end(s,e,reason,emit);return;}else if(e.kind==='controlledConstruct'){require('./controlled_constructs').end(s,e,reason,emit);return;}else if(e.kind==='impulseField'){require('./impulse_field').end(s,e,reason,emit);return;}else if(e.kind==='imperative'){require('./imperative_engine').end(s,e,reason,emit);return;}else if(e.kind==='strengthening'){require('./strengthening_engine').end(s,e,reason,emit);return;}else if(e.kind==='transformation'){require('./transformation_engine').end(s,e,reason,emit);return;}else if(e.kind==='signalFusion'){require('./signal_fusion_engine').end(s,e,reason,emit);return;}else if(e.kind==='perception'){require('./perception_engine').end(s,e,reason,emit);return;}else if(e.kind==='gravityField'){require('./gravity_engine').end(s,e,reason,emit);return;}else if(e.kind==='companionGuard'){require('./companion_guard').end(s,e,reason,emit);return;}else if(e.kind==='opticalField'){require('./optical_cast').end(s,e,reason,emit);return;}else throw Error('UNSUPPORTED_EFFECT');emit(e.kind+'.ended',{effectId:e.instanceId,spellId:e.spellId,actorId:e.ownerId,reason});}
function visibilityChanges(before,s,emit){require('./imperative_engine').reconcile(s,emit);require('./transformation_engine').reconcile(s,emit);require('./spatial_engine').reconcile(s,emit);require('./temporal_engine').reconcile(s,emit);require('./vitality_engine').reconcile(s,emit);for(const e of list(s)){const old=before.find(o=>o.instanceId===e.instanceId&&o.ownerId===e.ownerId&&o.kind===e.kind);if(!e.private&&e.kind!=='illusion'&&old&&JSON.stringify(old.activeCells)!==JSON.stringify(e.activeCells))emit('effect.visibilityChanged',{effectId:e.instanceId,spellId:e.spellId,actorId:e.ownerId,suppression:e.suppression,activeCells:e.activeCells});}}
function breakConcentration(s,ownerId,reason,emit){const before=list(s);for(const e of concentration(s,ownerId))end(s,e,reason,emit);visibilityChanges(before,s,emit);}
function transition(state,request){try{
 const cast=require('./cast_engine');cast.validateState(state);ok(state.mode==='combat','MODE_NOT_SUPPORTED');const r=cl(request);ok(r&&ident(r.id)&&Number.isSafeInteger(r.expectedRevision)&&r.expectedRevision>=0,'INVALID_EFFECT_REQUEST');
 const allowed={release:['ownerId'],break:['ownerId'],dispel:['effectId','succeeded'],nullzone:['cells']};ok(own(allowed,r.kind),'INVALID_EFFECT_OPERATION');ok(Object.keys(r).every(k=>['id','expectedRevision','kind',...allowed[r.kind]].includes(k)),'INVALID_EFFECT_FIELD');
 const k='effect:'+r.id,fp=JSON.stringify([r.kind,r.ownerId??null,r.effectId??null,r.succeeded??null,r.cells??null]);
 if(own(state.receipts,k)){ok(state.receipts[k].fingerprint===fp,'REQUEST_ID_REUSED');return {ok:true,replayed:true,state,events:[],receipt:cl(state.receipts[k])};}
 ok(state.revision===r.expectedRevision,'STALE_REVISION');const next=cl(state),events=[];
 const emit=(type,detail)=>events.push({id:`${k}:${events.length}`,type,committed:true,...detail});
 if(r.kind==='release'||r.kind==='break'){
  ok(typeof r.ownerId==='string'&&own(next.actors,r.ownerId),'UNKNOWN_ACTOR');ok(concentration(next,r.ownerId).length>0,'NO_CONCENTRATION');breakConcentration(next,r.ownerId,r.kind==='release'?'released':'concentration-lost',emit);
 }else if(r.kind==='dispel'){
  ok(typeof r.effectId==='string'&&typeof r.succeeded==='boolean','INVALID_DISPEL');const matches=list(next).filter(e=>e.instanceId===r.effectId);ok(matches.length===1,'UNKNOWN_OR_AMBIGUOUS_EFFECT');const e=matches[0];if(r.succeeded){const before=list(next);end(next,e,'dispelled',emit);visibilityChanges(before,next,emit);}else emit('effect.dispelResisted',{effectId:e.instanceId,spellId:e.spellId,actorId:e.ownerId});
 }else{
  ok(Array.isArray(r.cells)&&r.cells.every(p=>p&&Number.isSafeInteger(p.x)&&Number.isSafeInteger(p.y)&&p.x>=0&&p.x<next.arena.width&&p.y>=0&&p.y<next.arena.height&&(p.z??0)===0),'INVALID_NULLZONE');
  const before=list(next);next.arena.nullzone=[...new Map(r.cells.map(p=>[`${p.x},${p.y}`,xy(p)])).values()].sort((a,b)=>a.x-b.x||a.y-b.y);
  visibilityChanges(before,next,emit);
 }
 next.revision++;const receipt={fingerprint:fp,revision:next.revision,eventIds:events.map(e=>e.id)};next.receipts[k]=receipt;next.outbox.push(...events);chronicle.record(next,'effect',r,events,receipt);cast.validateState(next);return {ok:true,state:next,events:cl(events),receipt:cl(receipt)};
 }catch(e){return {ok:false,code:e.message,state,events:[]};}}
// Full replacement frame: renderer clears its own previous persistent spell layer, not environment or other layers.
// Default deny: authorize entire effect before coordinates; do not expose owner IDs or suppressed positions.
function persistentFrame(s,{canSeeEffect,isVisible,viewerId}={}){if(typeof canSeeEffect!=='function'||typeof isVisible!=='function')return [];const out=[];for(const e of list(s)){if(e.private||canSeeEffect(e)!==true||e.spellId==='V-024'&&viewerId!==e.ownerId)continue;const p=vfx.profile(e.spellId),cells=e.activeCells.filter(c=>isVisible(c)===true);if(!p?.persistent||!cells.length)continue;out.push({instanceId:e.instanceId,effectId:p.effectId,spellId:e.spellId,phase:'persistent',motif:p.persistent,palette:p.palette,cells,layer:'spell-effect',renderStatus:'not_integrated'});}return cl(out);}
module.exports={list,concentration,transition,persistentFrame,breakConcentration,end,visibilityChanges};
