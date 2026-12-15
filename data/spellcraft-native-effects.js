/* Shared native provenance core. No new combat, auth or storage engine. */
(function(root,factory){
 if(typeof module==="object"&&module.exports)module.exports=factory;
 else {
  const full=factory({...root.ValcrestSpellcraftNativePrimitives,weather:root.ValcrestCombatWeather,
   bridge:root.ValcrestReactionBridge,environment:root.ValcrestEnvironment,ritual:null});
  // No personal cast grant or unverified revocation service is installed in
  // the browser. The existing game uses these exact observers at its boundaries.
  const {observeArenaReaction,observeArenaRound,observeHeroCondition,observeWorldHealth,sharedWrite,assertDeferredContinuationAllowed,inventory}=full;
  root.ValcrestSpellcraftNativeEffects=Object.freeze({observeArenaReaction,observeArenaRound,observeHeroCondition,observeWorldHealth,sharedWrite,assertDeferredContinuationAllowed,inventory});
 }
})(typeof globalThis!=="undefined"?globalThis:this,function(deps){
'use strict';
const {same,ok,id,int,hash,localEpoch,weather,bridge,environment,ritual}=deps;
const slots=['combat','suspendedCombat'];
const stores=['persist','queue','traps'];
const engines={persist:'nativePersistent',queue:'nativeQueued',traps:'nativeTrap',shield:'nativeShield',condition:'nativeCondition',nativeSlot:'nativeSlot',decoy:'nativeDecoy',heroCondition:'nativeHeroCondition',arenaEffect:'nativeArenaEffect',worldHealth:'nativeWorldHealth',arenaGuard:'nativeArenaGuard'};
// Only simple native enemy countdown states; DOT stacks, control protection,
// oath/wet/frozen interactions and world disease require their own projection.
const dotConditions=['bleeding','poisoned','burning'];
const controlConditions=['wet','frozen','stunned','feared','diseased'];
const supportedConditions=['blinded','slowed','marked','chilled','cursed','madness',...dotConditions,...controlConditions];
const sharedRequired=[...dotConditions,...controlConditions];
const scopeKeys=['ownerId','discoveryId','profileId','discoveryRevision'];
const scopeOf=v=>Object.fromEntries(scopeKeys.map(k=>[k,v[k]]));
const matches=(a,b)=>a&&scopeKeys.every(k=>a[k]===b[k]);
const clone=structuredClone;
function validScope(p){
 ok(p&&id(p.ownerId)&&id(p.discoveryId)&&id(p.profileId)&&int(p.discoveryRevision),'NATIVE_ORIGIN_SCOPE');
}
function list(s,slot,store='persist'){
 ok(slots.includes(slot)&&stores.includes(store),'NATIVE_EFFECT_SLOT');
 const c=s[slot];
 if(c==null)return [];
 // Missing native stores are not a complete effect inventory.
 ok(Array.isArray(c.en)&&!c.actors&&Array.isArray(c[store]),'NATIVE_EFFECT_SHAPE');
 return c[store];
}
function instanceId(tag,store){
 const parts=[tag.runId,...scopeKeys.map(k=>tag[k]),tag.requestId];
 // Existing persist-only tags remain valid; new tags are bound to store/index.
 return hash(tag.store===undefined?parts:[...parts,store,tag.ordinal,...(store==='condition'?[tag.targetId,tag.conditionId]:['nativeSlot','heroCondition','arenaEffect','worldHealth','arenaGuard'].includes(store)?[tag.field]:[])]);
}
function validateTag(tag,runId,store){
 validScope(tag);
 ok(tag.runId===runId&&id(tag.requestId)&&
  (tag.store===undefined?store==='persist'&&tag.ordinal===undefined:tag.store===store&&int(tag.ordinal))&&
  tag.instanceId===instanceId(tag,store),'NATIVE_EFFECT_PROVENANCE');
}
function validRow(e,store,appended=false){
 if(store==='persist')return int(e.left,appended?1:0)&&['all','hunt','dragon','target'].includes(e.mode)&&(e.sp||e.raw);
 if(store==='queue')return e.sp&&['Echo','Verzögerung'].includes(e.label)&&Number.isFinite(e.mult)&&e.mult>0;
 return (e.sp&&Number.isFinite(e.pw)&&e.pw>0)||e.raw;
}
// The old game pools shields and overwrites status durations. Only exclusive
// ownership can be proven without choosing a new source priority rule.
function exclusiveRows(c){
 if(c==null||c.spellcraftExclusive===undefined)return [];
 ok(Array.isArray(c.spellcraftExclusive),'NATIVE_EXCLUSIVE_SHAPE');return c.spellcraftExclusive;
}
function locator(tag){return tag.store==='shield'?'shield':JSON.stringify([tag.targetId,tag.conditionId]);}
function value(c,tag){
 if(tag.store==='shield'){
  ok(int(c.shield)&&Array.isArray(c.shieldTr)&&c.shieldTr.every(x=>typeof x==='string'),'NATIVE_SHIELD_SHAPE');
  return {amount:c.shield,traits:clone(c.shieldTr)};
 }
 ok(tag.store==='condition'&&id(tag.targetId)&&supportedConditions.includes(tag.conditionId),'NATIVE_CONDITION_SCOPE');
 const targets=c.en.filter(e=>e.id===tag.targetId);
 ok(targets.length===1&&targets[0].cond&&typeof targets[0].cond==='object','NATIVE_CONDITION_TARGET');
 const amount=targets[0].cond[tag.conditionId]??0;
 ok(int(amount),'NATIVE_CONDITION_SHAPE');return {amount};
}
function dotAux(c,l){
 if(l.store!=='condition'||!dotConditions.includes(l.conditionId))return null;
 const e=c.en.find(e=>e.id===l.targetId);ok(e,'NATIVE_CONDITION_TARGET');
 if(l.conditionId==='burning')return {ownBurn:!!e.rc11OwnBurn};
 if(l.conditionId==='poisoned'){const stack=e.rc11B20Poison??0;ok(int(stack,0)&&stack<=2,'NATIVE_DOT_AUX');return {itemPoison:stack};}
 return {};
}
function validateExclusive(c,r,runId){
 const t=r?.tag;ok(t&&['shield','condition'].includes(t.store),'NATIVE_EXCLUSIVE_SHAPE');
 validateTag(t,runId,t.store);
 ok(t.ordinal===0&&int(r.current?.amount,1)&&r.uncertain!==true&&same(value(c,t),r.current),'NATIVE_EXCLUSIVE_UNCERTAIN');
 ok(t.store!=='condition'||!sharedRequired.includes(t.conditionId),'NATIVE_DOT_SHARED_REQUIRED');
 if(t.store==='shield')ok(Array.isArray(r.priorTraits)&&r.priorTraits.every(x=>typeof x==='string'),'NATIVE_SHIELD_SHAPE');
 return t;
}
// Mixed-source projection follows the native writes, not a second damage or
// status engine. Shield allocation after pooled consumption is an interval:
// do not choose FIFO/LIFO/proportional consumption without a design decision.
function sharedRows(c){
 if(c==null||c.spellcraftShared===undefined)return [];
 ok(Array.isArray(c.spellcraftShared),'NATIVE_SHARED_SHAPE');return c.spellcraftShared;
}
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
function bounds(parts,total,selected){
 const yes=parts.filter(selected),no=parts.filter(p=>!selected(p));
 return [Math.max(sum(yes,p=>p.lo),total-sum(no,p=>p.hi)),
  Math.min(sum(yes,p=>p.hi),total-sum(no,p=>p.lo))];
}
function tighten(parts,total){
 const next=parts.map(p=>{const [lo,hi]=bounds(parts,total,x=>x===p);return {...p,lo,hi};});
 ok(next.every(p=>int(p.lo)&&int(p.hi,p.lo)),'NATIVE_SHARED_BOUNDS');
 return next.filter(p=>p.hi>0);
}
function sharedTags(g){
 const found=new Map();
 for(const p of [...g.parts,...(g.traits??[]),...(g.burnOwners??[])]){
  if(p.tag){const old=found.get(p.tag.instanceId);ok(!old||same(old,p.tag),'NATIVE_SHARED_ORIGIN');found.set(p.tag.instanceId,p.tag);}
 }
 return [...found.values()];
}
function validateShared(c,g,runId){
 const l=g?.location;
 ok(l&&['shield','condition'].includes(l.store)&&Array.isArray(g.parts),'NATIVE_SHARED_SHAPE');
 const now=value(c,l),shield=l.store==='shield';
 ok(g.parts.every(p=>p&&(p.tag===null||p.tag&&typeof p.tag==='object')&&int(p.lo)&&int(p.hi,p.lo)&&p.hi>0&&(shield||p.lo===p.hi)),'NATIVE_SHARED_BOUNDS');
 const ids=new Set();
 for(const p of g.parts)if(p.tag){ok(!ids.has(p.tag.instanceId),'NATIVE_SHARED_ORIGIN');ids.add(p.tag.instanceId);}
 if(shield){
  ok(sum(g.parts,p=>p.lo)<=now.amount&&sum(g.parts,p=>p.hi)>=now.amount&&
   g.parts.every(p=>p.hi<=now.amount)&&Array.isArray(g.traits)&&g.traits.length>0&&
   g.traits[0].tag===null&&g.traits.every(p=>p&&(p.tag===null||p.tag&&typeof p.tag==='object')&&Array.isArray(p.value)&&p.value.every(t=>typeof t==='string'))&&
   same(g.traits.at(-1).value,now.traits),'NATIVE_SHARED_SHIELD');
  const traitIds=g.traits.filter(p=>p.tag).map(p=>p.tag.instanceId);
  ok(new Set(traitIds).size===traitIds.length,'NATIVE_SHARED_ORIGIN');
 }else ok(g.traits===undefined&&Math.max(0,...g.parts.map(p=>p.hi))===now.amount,'NATIVE_SHARED_CONDITION');
 const aux=dotAux(c,l);
 if(aux!==null){
  ok(same(g.dotAux,aux),'NATIVE_DOT_AUX_UNOBSERVED');
  if(l.conditionId==='burning'){
   ok(Array.isArray(g.burnOwners)&&g.burnOwners.every(p=>p&&(p.tag===null||p.tag&&typeof p.tag==='object'))&&
    Boolean(g.burnOwners.length)===aux.ownBurn&&new Set(g.burnOwners.map(p=>p.tag?.instanceId??null)).size===g.burnOwners.length,'NATIVE_DOT_BURN_ORIGIN');
  }else ok(g.burnOwners===undefined,'NATIVE_DOT_BURN_ORIGIN');
 }else ok(g.dotAux===undefined&&g.burnOwners===undefined,'NATIVE_DOT_AUX');
 const tags=sharedTags(g);
 ok(tags.length>0,'NATIVE_SHARED_EMPTY');
 for(const t of tags){validateTag(t,runId,l.store);ok(locator(t)===locator(l)&&[0,1].includes(t.ordinal),'NATIVE_SHARED_ORIGIN');}
 return tags;
}
const continuationToken=Symbol('native-deferred-continuation');
function sharedWrite(before,after,location,operation,token){
 const {kind,scope=null,requestId,amount,traitsWritten=false,burnWrite=false,slot='combat'}=operation??{};
 ok(typeof burnWrite==='boolean','NATIVE_DOT_AUX');
 ok(typeof traitsWritten==='boolean'&&slots.includes(slot)&&location&&['shield','condition'].includes(location.store)&&
  Object.keys(location).every(k=>location.store==='shield'?k==='store':['store','targetId','conditionId'].includes(k)),'NATIVE_SHARED_SCOPE');
 const shield=location.store==='shield',c=before[slot],n=after[slot],runId=before.persist?.run_id;
 ok(c&&n&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(sharedRows(c),sharedRows(n))&&same(exclusiveRows(c),exclusiveRows(n))&&
  same(before[slots.find(k=>k!==slot)],after[slots.find(k=>k!==slot)]),'NATIVE_SHARED_OBSERVATION');
 const old=value(c,location),now=value(n,location),key=locator(location),known=all(before);
 const oldAux=dotAux(c,location),newAux=dotAux(n,location),burn=location.store==='condition'&&location.conditionId==='burning';
 ok(burn||!burnWrite,'NATIVE_DOT_AUX');
 const groups=clone(sharedRows(c)),idx=groups.findIndex(g=>locator(g.location)===key);
 const exclusive=clone(exclusiveRows(c)),ei=exclusive.findIndex(r=>locator(r.tag)===key),prior=exclusive[ei];
 ok(idx<0||ei<0,'NATIVE_SHARED_ORIGIN');
 let group=groups[idx];
 if(!group){
  group={location:clone(location),parts:old.amount?[{tag:prior?.tag??null,lo:old.amount,hi:old.amount}]:[]};
  if(oldAux!==null){group.dotAux=oldAux;if(burn)group.burnOwners=oldAux.ownBurn?[{tag:null}]:[];}
  if(shield)group.traits=prior?[{tag:null,value:clone(prior.priorTraits)},{tag:clone(prior.tag),value:clone(old.traits)}]:
   [{tag:null,value:clone(old.traits)}];
 }
 const writing=shield?kind==='add':['set','max'].includes(kind);
 let tag=null;
 if(writing&&scope!==null){
  validScope(scope);ok(id(requestId)&&slot==='combat'&&c.round===n.round,'NATIVE_SHARED_SCOPE');
  const a=before.spellcraft?.experimental?.[scope.discoveryId],b=after.spellcraft?.experimental?.[scope.discoveryId];
  ok(a&&b&&matches({...a,discoveryId:scope.discoveryId},scope)&&matches({...b,discoveryId:scope.discoveryId},scope)&&
   ((!a.revocation&&!b.revocation)||(token===continuationToken&&same(a.revocation,b.revocation)&&!a.revocation?.critical&&!a.revocation?.paused)),'PERSONAL_ACCESS_REVOKED');
  tag={...scopeOf(scope),runId,requestId,...location,ordinal:1};tag.instanceId=instanceId(tag,location.store);
  ok(!known.some(r=>r.origin.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
 }else ok(scope===null,'NATIVE_SHARED_SCOPE');
 const part=(n)=>({tag:clone(tag),lo:n,hi:n});
 if(shield){
  if(kind==='add'){
   ok(int(amount)&&now.amount===old.amount+amount&&(amount>0||traitsWritten)&&
    (traitsWritten===true||same(old.traits,now.traits)),'NATIVE_SHARED_WRITE');
   if(amount)group.parts.push(part(amount));
   if(traitsWritten)group.traits=tag?[...group.traits,{tag:clone(tag),value:clone(now.traits)}]:[{tag:null,value:clone(now.traits)}];
  }else{
   ok(kind==='consume'&&int(amount,1)&&now.amount===old.amount-amount&&same(old.traits,now.traits),'NATIVE_SHARED_WRITE');
   group.parts=group.parts.map(p=>({...p,lo:Math.max(0,p.lo-amount),hi:Math.min(p.hi,now.amount)})).filter(p=>p.hi>0);
  }
  group.parts=tighten(group.parts,now.amount);
 }else{
  ok(!traitsWritten,'NATIVE_SHARED_WRITE');
  if(kind==='set'||kind==='max'){
   ok(int(amount,1)&&now.amount===(kind==='set'?amount:Math.max(old.amount,amount)),'NATIVE_SHARED_WRITE');
   if(kind==='set')group.parts=[part(amount)];else group.parts.push(part(amount));
  }else if(kind==='extend'){
   // Native extensions apply to the currently running duration. The host
   // must identify an official extension of existing sources, not a new cast.
   ok(scope===null&&[...dotConditions,'wet','marked','chilled','blinded','slowed','cursed','madness','feared'].includes(location.conditionId)&&int(amount,1)&&old.amount>0&&now.amount===old.amount+amount,'NATIVE_SHARED_WRITE');
   group.parts=group.parts.map(p=>({...p,lo:p.lo+amount,hi:p.hi+amount}));
  }else if(kind==='aux'){
   ok(location.conditionId==='poisoned'&&scope===null&&now.amount===old.amount,'NATIVE_DOT_AUX');
  }else if(kind==='tick'){
   ok(!['frozen','stunned','diseased'].includes(location.conditionId)&&int(amount,1)&&now.amount===Math.max(0,old.amount-amount),'NATIVE_SHARED_WRITE');
   group.parts=group.parts.map(p=>({...p,lo:Math.max(0,p.lo-amount),hi:Math.max(0,p.hi-amount)})).filter(p=>p.hi>0);
  }else{
   ok(kind==='clear'&&now.amount===0,'NATIVE_SHARED_WRITE');group.parts=[];
  }
 }
 if(oldAux!==null){
  if(burn){
   // Native OwnBurn is sticky until cleared; observe actual set/clear writes,
   // including true -> true. Never infer ownership from a duration snapshot.
   if(burnWrite){ok(writing&&newAux.ownBurn,'NATIVE_DOT_AUX');group.burnOwners.push({tag:clone(tag)});}
   else if(!newAux.ownBurn&&oldAux.ownBurn){ok(['tick','clear'].includes(kind)&&now.amount===0,'NATIVE_DOT_AUX');group.burnOwners=[];}
   else ok(same(oldAux,newAux),'NATIVE_DOT_AUX');
   group.burnOwners=group.burnOwners.filter((p,i,a)=>a.findIndex(q=>(q.tag?.instanceId??null)===(p.tag?.instanceId??null))===i);
  }else if(location.conditionId==='poisoned'){
   // B20 is an existing item-throw-only proc. Observe the native item update
   // separately; do not treat its extra ticks as a personal spell duration.
   if(kind==='aux')ok(scope===null,'NATIVE_DOT_AUX');else ok(same(oldAux,newAux),'NATIVE_DOT_AUX');
  }
  group.dotAux=newAux;
 }
 if(ei>=0)exclusive.splice(ei,1);
 if(idx>=0)groups.splice(idx,1);
 if(sharedTags(group).length)groups.push(group);
 const staged=clone(after);staged[slot].spellcraftShared=groups;staged[slot].spellcraftExclusive=exclusive;all(staged);
 n.spellcraftShared=clone(groups);n.spellcraftExclusive=clone(exclusive);
 return {tag:clone(tag),tracked:sharedTags(group).length};
}
// Ordered host-observed writes of a single native action. Coupled native
// operations (wet->stunned, wet->frozen, double control clear) must be
// reconciled together: a partial projection of a multi-write hit is invalid.
// Each step describes the exact actual write, not a guessed diff. The shadow
// is metadata staging only; HP, charging, cprot, terrain and all side effects
// stay in the original native result.
function observeConditionBatch(before,after,steps,token){
 ok(Array.isArray(steps)&&steps.length>0&&steps.length<=128&&
  before.persist?.run_id===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  before.combat&&after.combat&&same(before.suspendedCombat,after.suspendedCombat)&&
  same(sharedRows(before.combat),sharedRows(after.combat))&&same(exclusiveRows(before.combat),exclusiveRows(after.combat)),
  'NATIVE_BATCH_CONTEXT');
 const staged=clone(before),seen=new Map(),outputs=[];
 for(const step of steps){
  const l=step?.location,op=step?.operation,observed=step?.value;
  ok(l?.store==='condition'&&op&&(!op.slot||op.slot==='combat')&&int(observed?.amount),'NATIVE_BATCH_STEP');
  // No new personal origin may be inferred after a turn transition or a
  // changed access record. A genuine delayed continuation needs its own
  // authorized origin path.
  if(op.scope){const d=op.scope.discoveryId;ok((before.combat.round===after.combat.round||token===continuationToken)&&
   same(before.spellcraft?.experimental?.[d],after.spellcraft?.experimental?.[d]),'NATIVE_BATCH_CONTEXT');}
  const prior=clone(staged),e=staged.combat.en.find(e=>e.id===l.targetId);
  ok(e&&supportedConditions.includes(l.conditionId),'NATIVE_BATCH_STEP');
  if(observed.amount)e.cond[l.conditionId]=observed.amount;else delete e.cond[l.conditionId];
  if(l.conditionId==='burning'){
   ok(typeof observed.ownBurn==='boolean','NATIVE_BATCH_STEP');
   if(observed.ownBurn)e.rc11OwnBurn=true;else delete e.rc11OwnBurn;
  }
  if(l.conditionId==='poisoned'){
   ok(int(observed.itemPoison)&&observed.itemPoison<=2,'NATIVE_BATCH_STEP');e.rc11B20Poison=observed.itemPoison;
  }
  outputs.push(sharedWrite(prior,staged,l,op,token));seen.set(locator(l),clone(l));
 }
 const candidate=clone(after);
 candidate.combat.spellcraftShared=clone(sharedRows(staged.combat));
 candidate.combat.spellcraftExclusive=clone(exclusiveRows(staged.combat));
 for(const l of seen.values())ok(same(value(candidate.combat,l),value(staged.combat,l))&&
  same(dotAux(candidate.combat,l),dotAux(staged.combat,l)),'NATIVE_BATCH_MISMATCH');
 // Also reject omitted updates to previously tracked conditions.
 all(candidate);
 after.combat.spellcraftShared=clone(candidate.combat.spellcraftShared);
 after.combat.spellcraftExclusive=clone(candidate.combat.spellcraftExclusive);
 return outputs;
}
function removeShared(c,ids){
 if(c.spellcraftShared===undefined)return;
 const kept=[];
 for(const g of sharedRows(c)){
  const chosen=p=>!!p.tag&&ids.has(p.tag.instanceId);
  if(!sharedTags(g).some(t=>ids.has(t.instanceId))){kept.push(g);continue;}
  const l=g.location,now=value(c,l);
  if(l.store==='shield'){
   const [lo,hi]=bounds(g.parts,now.amount,chosen);
   ok(lo===hi,'NATIVE_SHARED_ALLOCATION_REVIEW');
   c.shield=now.amount-lo;g.parts=tighten(g.parts.filter(p=>!chosen(p)),c.shield);
   g.traits=g.traits.filter(p=>!chosen(p));c.shieldTr=clone(g.traits.at(-1).value);
  }else{
   g.parts=g.parts.filter(p=>!chosen(p));const amount=Math.max(0,...g.parts.map(p=>p.hi));
   const e=c.en.find(e=>e.id===l.targetId);
   // An official B20 stack needs base poison to tick. Do not silently destroy
   // that item effect by revoking its sole remaining enabling source.
   if(l.conditionId==='feared'&&!amount&&e.rc11OathFear)throw Error('NATIVE_SHARED_ALLOCATION_REVIEW');
   if(l.conditionId==='poisoned'&&!amount&&g.dotAux.itemPoison>0)throw Error('NATIVE_SHARED_ALLOCATION_REVIEW');
   if(l.conditionId==='burning'){
    g.burnOwners=g.burnOwners.filter(p=>!chosen(p));
    const ownBurn=g.burnOwners.length>0;
    if(!amount&&ownBurn)throw Error('NATIVE_SHARED_ALLOCATION_REVIEW');
    if(ownBurn)e.rc11OwnBurn=true;else delete e.rc11OwnBurn;
    g.dotAux={ownBurn};
   }
   if(amount)e.cond[l.conditionId]=amount;else delete e.cond[l.conditionId];
  }
  if(sharedTags(g).length)kept.push(g);
 }
 c.spellcraftShared=kept;
}
// Native replacement slots: preserve the old engine's SET and consumption
// semantics. Never resurrect a replaced buff or undo prior movement/damage.
const nativeFields=['buff','coat','levR','deflR','counter','halve','decoy','haste'];
function fieldRows(c){
 if(c==null||c.spellcraftSlots===undefined)return [];
 ok(Array.isArray(c.spellcraftSlots),'NATIVE_SLOT_SHAPE');return c.spellcraftSlots;
}
function fieldValue(c,field){
 ok(nativeFields.includes(field),'NATIVE_SLOT_FIELD');
 const v=c[field];
 if(field==='buff'||field==='coat'){
  if(v==null)return null;
  const keys=field==='buff'?['dmg','ac','r']:['n','d','s','el'];
  ok(Object.keys(v).sort().join(',')===keys.sort().join(',')&&
   (field==='buff'?Number.isSafeInteger(v.dmg)&&Number.isSafeInteger(v.ac)&&int(v.r):
    int(v.n)&&int(v.d,1)&&int(v.s,1)&&typeof v.el==='string'),'NATIVE_SLOT_VALUE');
  return clone(v);
 }
 ok(v===undefined||int(v),'NATIVE_SLOT_VALUE');
 if(field==='haste')ok(v===undefined||v<=1,'NATIVE_SLOT_VALUE');return v??0;
}
function remaining(c,field,v){
 if(v===null)return 0;
 if(field==='buff')return v.r;
 if(field==='coat')return v.n;
 if(field==='levR'||field==='deflR')return Math.max(0,v-c.round);
 return v;
}
function validateField(c,row,runId){
 const t=row?.tag,field=t?.field;
 ok(t&&nativeFields.includes(field)&&t.ordinal===0,'NATIVE_SLOT_SHAPE');
 validateTag(t,runId,'nativeSlot');
 ok(same(fieldValue(c,field),row.current),'NATIVE_SLOT_UNOBSERVED');
 return t;
}
function observeNativeSlot(before,after,field,{kind,scope=null,requestId,slot='combat',amount}={}){
 ok(slots.includes(slot)&&nativeFields.includes(field)&&['set','consume','extend','clear'].includes(kind),'NATIVE_SLOT_OPERATION');
 const c=before[slot],n=after[slot],runId=before.persist?.run_id;
 ok(c&&n&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(fieldRows(c),fieldRows(n))&&same(before[slots.find(k=>k!==slot)],after[slots.find(k=>k!==slot)]),'NATIVE_SLOT_OBSERVATION');
 const old=fieldValue(c,field),now=fieldValue(n,field),oldN=remaining(c,field,old),newN=remaining(n,field,now);
 const rows=clone(fieldRows(c)),idx=rows.findIndex(r=>r.tag.field===field);
 const known=all(before);let tag=null;
 if(kind==='set'&&scope){
  validScope(scope);ok(field!=='decoy'&&id(requestId)&&slot==='combat'&&c.round===n.round&&newN>0,'NATIVE_SLOT_SCOPE');
  const a=before.spellcraft?.experimental?.[scope.discoveryId],b=after.spellcraft?.experimental?.[scope.discoveryId];
  ok(a&&!a.revocation&&matches({...a,discoveryId:scope.discoveryId},scope)&&b&&!b.revocation&&
   matches({...b,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
  tag={...scopeOf(scope),runId,requestId,store:'nativeSlot',field,ordinal:0};tag.instanceId=instanceId(tag,tag.store);
  ok(!known.some(r=>r.origin.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
 }else ok(scope===null,'NATIVE_SLOT_SCOPE');
 if(kind==='set'){
  // decoy is additive, not a replacement. Only an observed reset can clear
  // an old tracked source; no new mixed decoy attribution is assumed.
  ok(field!=='decoy','NATIVE_SLOT_OPERATION');
 }else if(kind==='clear')ok(newN===0,'NATIVE_SLOT_OPERATION');
 else{
  ok(int(amount,1)&&newN===(kind==='consume'?Math.max(0,oldN-amount):oldN+amount),'NATIVE_SLOT_OPERATION');
  if((field==='buff'||field==='coat')&&newN>0){
   const key=field==='buff'?'r':'n';ok(old&&now&&same({...old,[key]:0},{...now,[key]:0}),'NATIVE_SLOT_OPERATION');
  }
  if(kind==='extend')ok(field==='buff'||field==='halve','NATIVE_SLOT_OPERATION');
  if(idx>=0&&newN>0)tag=rows[idx].tag;
 }
 if(idx>=0)rows.splice(idx,1);
 if(tag)rows.push({tag:clone(tag),current:now});
 const staged=clone(after);staged[slot].spellcraftSlots=rows;all(staged);
 n.spellcraftSlots=clone(rows);return clone(tag);
}
// Additive native illusion pool: identical ambiguity rules to shield points,
// without shield traits. No invented priority among consumed images.
function decoyRows(c){
 if(c==null||c.spellcraftDecoys===undefined)return [];
 ok(Array.isArray(c.spellcraftDecoys),'NATIVE_DECOY_SHAPE');return c.spellcraftDecoys;
}
function validateDecoys(c,runId){
 const rows=decoyRows(c);
 if(!rows.length)return [];
 const total=fieldValue(c,'decoy');
 ok(rows.every(p=>p&&(p.tag===null||p.tag&&typeof p.tag==='object')&&int(p.lo)&&int(p.hi,p.lo)&&p.hi>0&&p.hi<=total)&&
  sum(rows,p=>p.lo)<=total&&sum(rows,p=>p.hi)>=total,'NATIVE_DECOY_BOUNDS');
 const tags=rows.filter(r=>r.tag).map(r=>r.tag);
 ok(tags.length&&new Set(tags.map(t=>t.instanceId)).size===tags.length,'NATIVE_DECOY_ORIGIN');
 for(const t of tags){validateTag(t,runId,'decoy');ok(t.ordinal===0,'NATIVE_DECOY_ORIGIN');}
 return tags;
}
function observeDecoys(before,after,{kind,amount,scope=null,requestId,slot='combat'}={}){
 ok(slots.includes(slot)&&['add','consume','clear'].includes(kind),'NATIVE_DECOY_OPERATION');
 const c=before[slot],n=after[slot],runId=before.persist?.run_id;
 ok(c&&n&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(decoyRows(c),decoyRows(n))&&same(before[slots.find(k=>k!==slot)],after[slots.find(k=>k!==slot)]),'NATIVE_DECOY_CONTEXT');
 const old=fieldValue(c,'decoy'),now=fieldValue(n,'decoy'),known=all(before);
 let parts=clone(decoyRows(c)),tag=null;
 if(!parts.length&&old>0)parts=[{tag:null,lo:old,hi:old}];
 if(kind==='add'){
  ok(int(amount,1)&&now===old+amount,'NATIVE_DECOY_OPERATION');
  if(scope){
   validScope(scope);ok(id(requestId)&&slot==='combat'&&c.round===n.round,'NATIVE_DECOY_CONTEXT');
   const a=before.spellcraft?.experimental?.[scope.discoveryId],b=after.spellcraft?.experimental?.[scope.discoveryId];
   ok(a&&!a.revocation&&matches({...a,discoveryId:scope.discoveryId},scope)&&b&&!b.revocation&&
    matches({...b,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
   tag={...scopeOf(scope),runId,requestId,store:'decoy',ordinal:0};tag.instanceId=instanceId(tag,tag.store);
   ok(!known.some(r=>r.origin.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
  }
  parts.push({tag,lo:amount,hi:amount});
 }else{
  ok(scope===null,'NATIVE_DECOY_CONTEXT');
  if(kind==='clear'){ok(now===0,'NATIVE_DECOY_OPERATION');parts=[];}
  else{
   ok(int(amount,1)&&now===old-amount,'NATIVE_DECOY_OPERATION');
   parts=parts.map(p=>({...p,lo:Math.max(0,p.lo-amount),hi:Math.min(p.hi,now)})).filter(p=>p.hi>0);
  }
 }
 parts=tighten(parts,now);if(!parts.some(p=>p.tag))parts=[];
 const staged=clone(after);staged[slot].spellcraftDecoys=parts;all(staged);
 n.spellcraftDecoys=clone(parts);return clone(tag);
}
function removeDecoys(c,ids){
 if(c.spellcraftDecoys===undefined)return;
 const rows=decoyRows(c),chosen=p=>!!p.tag&&ids.has(p.tag.instanceId);
 if(!rows.some(chosen))return;
 const [lo,hi]=bounds(rows,c.decoy,chosen);
 ok(lo===hi,'NATIVE_SHARED_ALLOCATION_REVIEW');
 c.decoy-=lo;
 const rest=tighten(rows.filter(p=>!chosen(p)),c.decoy);
 c.spellcraftDecoys=rest.some(p=>p.tag)?rest:[];
}
// Hero hc belongs to the save, not to any particular combat snapshot.
// The original heroCond is SET, not MAX; its resisted/failed calls do not
// produce a source. Persist only exact observed, authorized replacements.
function heroRows(save){
 const rows=save.spellcraft?.heroConditions;
 if(rows===undefined)return [];
 ok(Array.isArray(rows),'NATIVE_HERO_CONDITION_SHAPE');return rows;
}
function heroValue(save,field){
 ok(supportedConditions.includes(field)&&save.hero?.hc&&typeof save.hero.hc==='object','NATIVE_HERO_CONDITION_SCOPE');
 const v=save.hero.hc[field]??0;ok(int(v),'NATIVE_HERO_CONDITION_VALUE');return v;
}
function validateHeroRow(save,r){
 const t=r?.tag;ok(t&&supportedConditions.includes(t.field)&&t.ordinal===0,'NATIVE_HERO_CONDITION_SHAPE');
 validateTag(t,save.persist.run_id,'heroCondition');
 ok(int(r.current,1)&&heroValue(save,t.field)===r.current,'NATIVE_HERO_CONDITION_UNOBSERVED');
 return t;
}
function observeHeroCondition(before,after,field,{kind,scope=null,requestId,amount}={}){
 ok(['set','tick','shorten','clear'].includes(kind)&&before.persist?.run_id===after.persist?.run_id&&
  before.persist.revision===after.persist.revision&&same(heroRows(before),heroRows(after)),'NATIVE_HERO_CONDITION_CONTEXT');
 const old=heroValue(before,field),now=heroValue(after,field),known=all(before),rows=clone(heroRows(before));
 const idx=rows.findIndex(r=>r.tag.field===field);let tag=null;
 if(kind==='set'){
  ok(int(amount,1)&&now===amount,'NATIVE_HERO_CONDITION_WRITE');
  if(scope){
   validScope(scope);ok(id(requestId),'NATIVE_HERO_CONDITION_CONTEXT');
   const a=before.spellcraft?.experimental?.[scope.discoveryId],b=after.spellcraft?.experimental?.[scope.discoveryId];
   ok(a&&!a.revocation&&matches({...a,discoveryId:scope.discoveryId},scope)&&b&&!b.revocation&&
    matches({...b,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
   tag={...scopeOf(scope),runId:before.persist.run_id,requestId,store:'heroCondition',field,ordinal:0};tag.instanceId=instanceId(tag,tag.store);
   ok(!known.some(r=>r.origin.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
  }
 }else{
  ok(scope===null,'NATIVE_HERO_CONDITION_CONTEXT');
  if(kind==='clear')ok(now===0,'NATIVE_HERO_CONDITION_WRITE');
  else{
   ok((kind==='shorten'||dotConditions.includes(field))&&int(amount,1)&&now===Math.max(0,old-amount),'NATIVE_HERO_CONDITION_WRITE');
   if(idx>=0&&now>0)tag=rows[idx].tag;
  }
 }
 if(idx>=0)rows.splice(idx,1);
 if(tag)rows.push({tag:clone(tag),current:now});
 const staged=clone(after);staged.spellcraft.heroConditions=rows;all(staged);
 after.spellcraft.heroConditions=clone(rows);return clone(tag);
}
function removeHeroConditions(save,ids){
 if(save.spellcraft?.heroConditions===undefined)return;
 const kept=[];
 for(const r of heroRows(save)){
  if(!ids.has(r.tag.instanceId)){kept.push(r);continue;}
  // Existing artifact-owned absolute slow deadline is an independent source.
  if(r.tag.field==='slowed'&&slots.some(slot=>save[slot]?.rc11SlowUntil!=null))throw Error('NATIVE_SHARED_ALLOCATION_REVIEW');
  delete save.hero.hc[r.tag.field];
 }
 save.spellcraft.heroConditions=kept;
}
// Existing environmental reaction engine owns geometry and actual material
// transformations. Track only temporary zone durations and magical walls.
// No rollback of burnt HP, destroyed objects, thawing or moved characters.
const zoneTypes=['fire','wet','ice','steam','smoke','electric','arcaneDischarge','shards','oil'];
function arenaRows(c){
 if(c==null||c.spellcraftArena===undefined)return [];
 ok(Array.isArray(c.spellcraftArena),'NATIVE_ARENA_SHAPE');return c.spellcraftArena;
}
function arenaKey(l){
 ok(l&&['zone','object'].includes(l.kind),'NATIVE_ARENA_LOCATION');
 if(l.kind==='zone'){
  ok(zoneTypes.includes(l.type)&&int(l.x)&&int(l.y),'NATIVE_ARENA_LOCATION');
  return JSON.stringify(['zone',l.type,l.x,l.y]);
 }
 ok(typeof l.id==='string'&&l.id.length>0&&l.id.length<=100,'NATIVE_ARENA_LOCATION');
 return JSON.stringify(['object',l.id]);
}
function arenaValue(c,l){
 arenaKey(l);const a=c?.g?.combat2;
 ok(a&&Array.isArray(a.objects)&&Array.isArray(a.zones),'NATIVE_ARENA_SHAPE');
 const rows=l.kind==='zone'?a.zones.filter(z=>z.type===l.type&&z.x===l.x&&z.y===l.y):a.objects.filter(o=>o.instanceId===l.id);
 ok(rows.length<=1,'NATIVE_ARENA_LOCATION');
 if(!rows.length)return null;
 const r=rows[0];ok(int(r.duration,1),'NATIVE_ARENA_DURATION');
 if(l.kind==='object')ok(r.temporary===true&&r.objectId==='rock'&&int(r.hp)&&int(r.x)&&int(r.y),'NATIVE_ARENA_TEMPORARY_ONLY');
 return clone(r);
}
function validateArena(c,g,runId){
 const l=g?.location,key=arenaKey(l),current=arenaValue(c,l);
 ok(current&&same(g.current,current)&&Array.isArray(g.parts)&&g.parts.length>0&&
  g.parts.every(p=>p&&(p.tag===null||p.tag&&typeof p.tag==='object')&&int(p.duration,1))&&
  Math.max(...g.parts.map(p=>p.duration))===current.duration,'NATIVE_ARENA_UNOBSERVED');
 const tags=g.parts.filter(p=>p.tag).map(p=>p.tag);
 ok(tags.length&&new Set(tags.map(t=>t.instanceId)).size===tags.length,'NATIVE_ARENA_ORIGIN');
 for(const t of tags){validateTag(t,runId,'arenaEffect');ok(t.field===key&&t.ordinal===0,'NATIVE_ARENA_ORIGIN');}
 if(l.kind==='object')ok(g.parts.length===1&&tags.length===1,'NATIVE_ARENA_TEMPORARY_ONLY');
 return tags;
}
function observeArenaEffect(before,after,location,{kind,amount,scope=null,requestId,slot='combat'}={}){
 const key=arenaKey(location);
 ok(slots.includes(slot)&&['max','create','tick','clear'].includes(kind),'NATIVE_ARENA_OPERATION');
 const c=before[slot],n=after[slot],runId=before.persist?.run_id;
 ok(c&&n&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(arenaRows(c),arenaRows(n))&&same(arenaGuards(c),arenaGuards(n))&&same(before[slots.find(k=>k!==slot)],after[slots.find(k=>k!==slot)]),'NATIVE_ARENA_CONTEXT');
 const old=arenaValue(c,location),now=arenaValue(n,location),known=all(before),groups=clone(arenaRows(c));
 const idx=groups.findIndex(g=>arenaKey(g.location)===key);
 let parts=idx>=0?groups[idx].parts:old?[{tag:null,duration:old.duration}]:[],tag=null;
 if(kind==='max'||kind==='create'){
  ok(int(amount,1)&&now&&now.duration===Math.max(old?.duration??0,amount)&&
   (location.kind==='zone'?kind==='max':kind==='create'&&!old&&now.duration===amount&&scope!==null),'NATIVE_ARENA_OPERATION');
  if(scope){
   validScope(scope);ok(id(requestId)&&slot==='combat'&&c.round===n.round,'NATIVE_ARENA_CONTEXT');
   const a=before.spellcraft?.experimental?.[scope.discoveryId],b=after.spellcraft?.experimental?.[scope.discoveryId];
   ok(a&&!a.revocation&&matches({...a,discoveryId:scope.discoveryId},scope)&&b&&!b.revocation&&
    matches({...b,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
   tag={...scopeOf(scope),runId,requestId,store:'arenaEffect',field:key,ordinal:0};
   tag.instanceId=instanceId(tag,tag.store);ok(!known.some(r=>r.origin.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
  }
  parts.push({tag,duration:amount});
 }else{
  ok(scope===null&&old,'NATIVE_ARENA_OPERATION');
  if(kind==='clear'){ok(!now,'NATIVE_ARENA_OPERATION');parts=[];}
  else{
   ok(int(amount,1)&&(now?.duration??0)===Math.max(0,old.duration-amount),'NATIVE_ARENA_OPERATION');
   // Wall HP may be reduced by the native environment, never increased by a
   // countdown or restored by D04. All other physical fields stay native.
   if(location.kind==='object'&&now)ok(now.hp<=old.hp&&same({...now,hp:0,duration:0},{...old,hp:0,duration:0}),'NATIVE_ARENA_OPERATION');
   parts=parts.map(p=>({...p,duration:p.duration-amount})).filter(p=>p.duration>0);
  }
 }
 if(idx>=0)groups.splice(idx,1);
 if(parts.some(p=>p.tag))groups.push({location:clone(location),parts,current:now});
 // Single-zone observation does not attest the complete native reaction.
 // A physical fire change can include an unobserved wind descendant.
 const changed=!same(physicalFireSignature(c),physicalFireSignature(n));
 const guards=retainGuards(arenaGuards(c).map(g=>changed&&g.kind==='fire'?withoutFrontier(g):g),n);
 const staged=clone(after);staged[slot].spellcraftArena=groups;staged[slot].spellcraftArenaGuards=guards;all(staged);
 n.spellcraftArena=clone(groups);n.spellcraftArenaGuards=clone(guards);return clone(tag);
}
// Weather preparation and wind drift have deterministic native transitions.
// Replay the original global engine on an isolated copy and compare the
// complete arena, not just selected zone values. Drift can merge sources.
function observeArenaWeather(before,after,kind,{slot='combat'}={}){
 ok(slots.includes(slot)&&['apply','drift'].includes(kind),'NATIVE_WEATHER_OPERATION');
 const c=before[slot],n=after[slot],a=c?.g?.combat2,b=n?.g?.combat2;
 ok(a&&b&&before.persist?.run_id===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(arenaRows(c),arenaRows(n))&&same(arenaGuards(c),arenaGuards(n))&&same(before[slots.find(k=>k!==slot)],after[slots.find(k=>k!==slot)]),'NATIVE_WEATHER_CONTEXT');
 all(before);
 const W=weather;
 const predicted=W[kind](clone(a),a.weather);
 ok(same(predicted,b),'NATIVE_WEATHER_RESULT');
 if(same(a,b)) {
  // Idempotent drift is a no-op. Weather apply may still refresh an equal
  // duration, so process it even when the visible arena hasn't changed.
  if(kind==='drift')return [];
 }
 const groups=clone(arenaRows(c)),objects=groups.filter(g=>g.location.kind==='object');
 const zones=groups.filter(g=>g.location.kind==='zone'),out=new Map();
 const zoneLoc=z=>({kind:'zone',type:z.type,x:z.x,y:z.y});
 const add=(l,parts)=>{
  const key=arenaKey(l),g=out.get(key)||{location:clone(l),parts:[],current:arenaValue(n,l)};
  ok(g.current,'NATIVE_WEATHER_RESULT');g.parts.push(...parts);out.set(key,g);
 };
 if(kind==='drift'){
  // Map each original zone through the same engine, with the original
  // tiles, barriers and seed, before merging its contributors.
  for(const z of a.zones){
   const old=zoneLoc(z),key=arenaKey(old),g=zones.find(g=>arenaKey(g.location)===key);
   const one=W.drift({...clone(a),zones:[clone(z)]},a.weather);
   ok(one.zones.length===1,'NATIVE_WEATHER_RESULT');
   const l=zoneLoc(one.zones[0]),dest=arenaKey(l);
   const parts=g?g.parts:[{tag:null,duration:z.duration}];
   add(l,parts.map(p=>{
    if(!p.tag||key===dest)return clone(p);
    const t={...p.tag,field:dest,requestId:hash(['arena-drift',p.tag.instanceId,a.round||0,dest]).slice(0,48)};
    t.instanceId=instanceId(t,'arenaEffect');return {...p,tag:t};
   }));
  }
 }else{
  for(const g of zones){
   const l=g.location,current=arenaValue(n,l);
   if(!current)continue; // actual native rain extinguished this zone
   const key=arenaKey(l);
   // Probe the same weather preparation without just this zone. An
   // independently recreated wet/ice zone is an official contribution.
   // Preserve the rest of the original arena, including ice barriers.
   const probe=W.apply({...clone(a),zones:a.zones.filter(z=>arenaKey(zoneLoc(z))!==key).map(x=>clone(x))},a.weather);
   const generated=probe.zones.find(z=>arenaKey(zoneLoc(z))===key);
   const parts=clone(g.parts);
   if(generated)parts.push({tag:null,duration:generated.duration});
   ok(Math.max(...parts.map(p=>p.duration))===current.duration,'NATIVE_WEATHER_UNEXPLAINED');
   add(l,parts);
  }
 }
 const next=[...objects,...[...out.values()].filter(g=>g.parts.some(p=>p.tag))];
 const guards=retainGuards(arenaGuards(c).map(g=>{
  if(kind!=='drift'||g.kind!=='fire'||g.frontier===undefined)return g;
  return {...g,frontier:g.frontier.map(l=>{
   if(l.kind!=='zone'||!['smoke','steam'].includes(l.type))return l;
   const z=a.zones.find(z=>z.type===l.type&&z.x===l.x&&z.y===l.y);
   ok(z,'NATIVE_ARENA_GUARD_UNOBSERVED');
   const one=W.drift({...clone(a),zones:[clone(z)]},a.weather);
   ok(one.zones.length===1,'NATIVE_WEATHER_RESULT');return zoneLoc(one.zones[0]);
  })};
 }),n);
 const staged=clone(after);staged[slot].spellcraftArena=next;staged[slot].spellcraftArenaGuards=guards;
 all(staged);
 n.spellcraftArena=clone(next);n.spellcraftArenaGuards=clone(guards);return next.map(g=>clone(g.location));
}
// The global element engine does not expose a source ID on physical
// burn/spread events. Preserve a conservative dependency guard rather than
// invent an extinguisher, assign foreign fire to a caster, or silently forget
// descendants. Guards cannot directly delete physical material changes.
function arenaGuards(c){
 if(c==null||c.spellcraftArenaGuards===undefined)return [];
 ok(Array.isArray(c.spellcraftArenaGuards),'NATIVE_ARENA_GUARD_SHAPE');return c.spellcraftArenaGuards;
}
function guardActive(c,g){
 const a=c?.g?.combat2;
 ok(a&&Array.isArray(a.objects)&&Array.isArray(a.zones),'NATIVE_ARENA_SHAPE');
 if(g.kind==='fire'){
  if(g.frontier!==undefined)return activeFireLocations(c,g.frontier).length>0;
  // Old saves had only an arena-wide witness. Do not narrow it retroactively.
  return a.objects.some(o=>o.state==='burning'&&o.hp!==0)||
   a.zones.some(z=>['fire','smoke'].includes(z.type)&&z.duration>0);
 }
 ok(g.kind==='thaw'&&int(g.x)&&int(g.y),'NATIVE_ARENA_GUARD_SHAPE');
 return a.zones.some(z=>z.type==='wet'&&z.x===g.x&&z.y===g.y&&z.duration>0);
}
function guardTag(source,kind,x,y){
 const field=JSON.stringify([source.instanceId,kind,x??null,y??null]);
 const t={...scopeOf(source),runId:source.runId,requestId:hash(['arena-guard',field]).slice(0,48),store:'arenaGuard',field,ordinal:0};
 t.instanceId=instanceId(t,t.store);return t;
}
// A frontier is evidence of possible dependency, not ownership or permission
// to extinguish. Track physical instances and typed zones.
function withoutFrontier(g){const {frontier,...legacy}=g;return legacy;}
function physicalFireSignature(c){
 const a=c.g.combat2;
 return {objects:a.objects.filter(o=>o.state==='burning'&&o.hp!==0),
  zones:a.zones.filter(z=>['fire','smoke'].includes(z.type)&&z.duration>0)};
}
function activeFireLocations(c,locations){
 ok(Array.isArray(locations),'NATIVE_ARENA_GUARD_SHAPE');
 const a=c.g.combat2,out=new Map();
 for(const l of locations){
  const k=arenaKey(l);
  ok(l.kind==='object'||['fire','smoke','steam'].includes(l.type),'NATIVE_ARENA_GUARD_SHAPE');
  const active=l.kind==='object'?a.objects.some(o=>o.instanceId===l.id&&o.state==='burning'&&o.hp!==0):
   a.zones.some(z=>z.type===l.type&&z.x===l.x&&z.y===l.y&&z.duration>0);
  if(active)out.set(k,clone(l));
 }
 return [...out.values()];
}
function fireLocationsAt(c,p){
 const a=c.g.combat2,at=q=>q.x===p.x&&q.y===p.y;
 return activeFireLocations(c,[
  ...a.objects.filter(o=>at(o)&&o.state==='burning'&&o.hp!==0).map(o=>({kind:'object',id:o.instanceId})),
  ...a.zones.filter(z=>at(z)&&['fire','smoke'].includes(z.type)&&z.duration>0).map(z=>({kind:'zone',type:z.type,x:z.x,y:z.y}))
 ]);
}
function addArenaGuard(rows,c,source,kind,l={},frontier){
 const t=guardTag(source,kind,l.x,l.y),g={tag:t,kind,...(kind==='thaw'?{x:l.x,y:l.y}:{})};
 if(kind==='fire'&&frontier!==undefined)g.frontier=activeFireLocations(c,frontier);
 if(!guardActive(c,g))return;
 const prev=rows.find(r=>r.tag.instanceId===t.instanceId);
 if(!prev)rows.push(g);
 else if(prev.frontier!==undefined){
  if(g.frontier===undefined)delete prev.frontier;
  else prev.frontier=activeFireLocations(c,[...prev.frontier,...g.frontier]);
 }
}
function retainGuards(old,c){
 return clone(old).map(g=>g.kind==='fire'&&g.frontier!==undefined?
  {...g,frontier:activeFireLocations(c,g.frontier)}:g).filter(g=>guardActive(c,g));
}
function validateGuards(c,runId){
 const rows=arenaGuards(c),tags=[];
 for(const g of rows){
  const t=g?.tag;validateTag(t,runId,'arenaGuard');
  ok(t.ordinal===0&&guardActive(c,g),'NATIVE_ARENA_GUARD_UNOBSERVED');
  if(g.frontier!==undefined)ok(g.kind==='fire'&&Array.isArray(g.frontier)&&g.frontier.length>0&&
   activeFireLocations(c,g.frontier).length===g.frontier.length,'NATIVE_ARENA_GUARD_SHAPE');
  const tuple=JSON.parse(t.field);
  ok(Array.isArray(tuple)&&tuple.length===4&&tuple[1]===g.kind&&
   (g.kind==='fire'?tuple[2]===null&&tuple[3]===null:tuple[2]===g.x&&tuple[3]===g.y),'NATIVE_ARENA_GUARD_SHAPE');
  tags.push(t);
 }
 ok(new Set(tags.map(t=>t.instanceId)).size===tags.length,'NATIVE_ARENA_GUARD_ORIGIN');return tags;
}
// A complete original element tick can change multiple zones at once. Replay
// the original pure engine and reconcile all tracked rows atomically. For
// ambiguous regeneration, preserve review evidence until physical effects
// are gone. This is not an alternate weather or damage engine.
// Ask the original engine whether this fire cell can contribute to an
// actually observed spread, even if another source could ignite the same
// target. Other burning objects are neutralized only in the isolated
// probe (not made intact/ignitable); native terrain, barriers, wetness,
// seed and weather remain authoritative. Never write probe state back.
function fireCellEvents(a,l,events,B){
 const at=p=>p.x===l.x&&p.y===l.y;
 const local=events.filter(e=>e.type==='burnTick'&&at(e));
 const spread=events.filter(e=>e.type==='spread');
 if(!spread.length)return local;
 const probe=clone(a);
 probe.objects=probe.objects.map(o=>o.state==='burning'&&!at(o)?{...o,state:'heated'}:o);
 probe.zones=probe.zones.filter(z=>z.type!=='fire'||at(z));
 const eventKey=e=>JSON.stringify([e.x,e.y,e.objectId]);
 const possible=new Set(B.tick(probe).events.filter(e=>e.type==='spread').map(eventKey));
 return [...local,...spread.filter(e=>possible.has(eventKey(e)))];
}
function traceFireCell(a,n,l,events,B){
 const related=fireCellEvents(a,l,events,B);
 if(!related.length)return [];
 return activeFireLocations(n,[...fireLocationsAt(n,l),...related.flatMap(e=>fireLocationsAt(n,e))]);
}
function advanceFireGuards(c,n,events,B){
 const a=c.g.combat2;
 const next=arenaGuards(c).map(g=>{
  if(g.kind!=='fire'||g.frontier===undefined)return g;
  const cells=new Map();
  for(const l of g.frontier){
   const p=l.kind==='object'?a.objects.find(o=>o.instanceId===l.id):l.type==='fire'?l:null;
   if(p)cells.set(JSON.stringify([p.x,p.y]),p);
  }
  return {...g,frontier:[...g.frontier,...[...cells.values()].flatMap(p=>traceFireCell(a,n,p,events,B))]};
 });
 return retainGuards(next,n);
}
function observeArenaTick(before,after,{slot='combat'}={}){
 ok(slots.includes(slot),'NATIVE_ARENA_TICK_CONTEXT');
 const c=before[slot],n=after[slot],a=c?.g?.combat2,b=n?.g?.combat2;
 ok(a&&b&&before.persist?.run_id===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(arenaRows(c),arenaRows(n))&&same(arenaGuards(c),arenaGuards(n))&&
  same(before[slots.find(k=>k!==slot)],after[slots.find(k=>k!==slot)]),'NATIVE_ARENA_TICK_CONTEXT');
 all(before);
 const B=bridge,result=B.tick(clone(a));
 ok(same(result.arena,b),'NATIVE_ARENA_TICK_RESULT');
 const guards=advanceFireGuards(c,n,result.events,B),next=[],heat=a.weather?.exposed&&a.weather.weather==='hitze';
 const sourceTags=g=>g.parts.filter(p=>p.tag).map(p=>p.tag);
 const zoneLoc=z=>({kind:'zone',type:z.type,x:z.x,y:z.y});
 for(const g of clone(arenaRows(c))){
  const l=g.location,old=arenaValue(c,l),now=arenaValue(n,l),tags=sourceTags(g);
  if(l.kind==='object'){
   ok((now?.duration??0)===Math.max(0,old.duration-1),'NATIVE_ARENA_TICK_RESULT');
   if(now){ok(now.hp<=old.hp,'NATIVE_ARENA_TICK_RESULT');g.current=now;g.parts[0].duration=now.duration;next.push(g);}
   continue;
  }
  if(l.type==='ice'&&heat){
   ok(!now,'NATIVE_ARENA_TICK_RESULT');
   for(const t of tags)addArenaGuard(guards,n,t,'thaw',l);
   continue;
  }
  // Only a possible contributor to an observed physical fire receives
  // this dependency guard. Independent fires elsewhere do not implicate
  // a countdown-only flame or smoke. Multiple possible sources remain
  // guarded; never assign an exclusive origin from a replay.
  if(l.type==='fire'){
   const frontier=traceFireCell(a,n,l,result.events,B);
   for(const t of tags)addArenaGuard(guards,n,t,'fire',{},frontier);
  }
  const decrement=heat&&['wet','steam'].includes(l.type)?2:1;
  const parts=g.parts.map(p=>({...p,duration:p.duration-decrement})).filter(p=>p.duration>0);
  const expected=Math.max(0,...parts.map(p=>p.duration));
  const probe=B.tick({...clone(a),zones:a.zones.filter(z=>arenaKey(zoneLoc(z))!==arenaKey(l)).map(x=>clone(x))}).arena;
  const recreated=probe.zones.some(z=>arenaKey(zoneLoc(z))===arenaKey(l)&&z.duration>0);
  if(recreated||expected!==(now?.duration??0)){
   // The original engine may refresh a zone using physical object states.
   // No source allocation is claimed when its events don't prove ownership.
   ok(['fire','smoke','wet'].includes(l.type),'NATIVE_ARENA_TICK_UNEXPLAINED');
   for(const t of tags)addArenaGuard(guards,n,t,l.type==='wet'?'thaw':'fire',l.type==='wet'?l:{},
    l.type==='wet'?undefined:fireLocationsAt(n,l));
   continue;
  }
  if(now&&parts.some(p=>p.tag))next.push({...g,parts,current:now});
 }
 const staged=clone(after);staged[slot].spellcraftArena=next;staged[slot].spellcraftArenaGuards=guards;all(staged);
 n.spellcraftArena=clone(next);n.spellcraftArenaGuards=clone(guards);
 return {tracked:next.length,review:guards.length,events:clone(result.events)};
}
// Single adapter for the exact gCombat2Tick boundary: native weather apply,
// drift, then reaction tick. Intermediate replays are isolated and never
// written to the game. Commit metadata only after the actual final arena
// and terrain are verified, without re-running damage or game actions.
function observeArenaRound(before,after,{slot='combat'}={}){
 ok(slots.includes(slot),'NATIVE_ARENA_ROUND_CONTEXT');
 const c=before[slot],n=after[slot],a=c?.g?.combat2,b=n?.g?.combat2;
 ok(a&&b&&before.persist?.run_id===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(arenaRows(c),arenaRows(n))&&same(arenaGuards(c),arenaGuards(n))&&
  same(before[slots.find(k=>k!==slot)],after[slots.find(k=>k!==slot)]),'NATIVE_ARENA_ROUND_CONTEXT');
 const W=weather,B=bridge;
 let stage=clone(before);
 for(const kind of ['apply','drift']){
  const next=clone(stage),arena=next[slot].g.combat2;
  next[slot].g.combat2=W[kind](arena,arena.weather);
  observeArenaWeather(stage,next,kind,{slot});stage=next;
 }
 const next=clone(stage);
 next[slot].g.combat2=B.tick(next[slot].g.combat2).arena;
 next[slot].g.t=clone(next[slot].g.combat2.terrain);
 ok(same(next[slot].g.combat2,b)&&same(next[slot].g.t,n.g.t),'NATIVE_ARENA_ROUND_RESULT');
 const result=observeArenaTick(stage,next,{slot});
 const candidate=clone(after);
 candidate[slot].spellcraftArena=clone(arenaRows(next[slot]));
 candidate[slot].spellcraftArenaGuards=clone(arenaGuards(next[slot]));
 all(candidate);
 n.spellcraftArena=clone(candidate[slot].spellcraftArena);
 n.spellcraftArenaGuards=clone(candidate[slot].spellcraftArenaGuards);
 return result;
}
// Observe the exact original multi-cell reaction, including equal MAX
// writes, moves and source-dependent transformations. The trace is produced
// by replaying the native engine, never accepted from a client.
function observeArenaReaction(before,after,action,{slot='combat',scope=null,requestId}={}){
 ok(slots.includes(slot),'NATIVE_ARENA_REACTION_CONTEXT');
 const c=before[slot],n=after[slot],a=c?.g?.combat2,b=n?.g?.combat2,runId=before.persist?.run_id;
 ok(a&&b&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(arenaRows(c),arenaRows(n))&&same(arenaGuards(c),arenaGuards(n))&&
  same(before[slots.find(k=>k!==slot)],after[slots.find(k=>k!==slot)]),'NATIVE_ARENA_REACTION_CONTEXT');
 const known=all(before),used=new Set(known.map(r=>r.origin.instanceId));
 if(scope){
  validScope(scope);ok(id(requestId)&&slot==='combat'&&c.round===n.round,'NATIVE_ARENA_REACTION_CONTEXT');
  const x=before.spellcraft?.experimental?.[scope.discoveryId],y=after.spellcraft?.experimental?.[scope.discoveryId];
  ok(x&&!x.revocation&&matches({...x,discoveryId:scope.discoveryId},scope)&&y&&!y.revocation&&
   matches({...y,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
 }
 const B=bridge,steps=[];
 const result=B.react(clone(a),clone(action),step=>steps.push(clone(step)));
 ok(same(result.arena,b)&&same(b.terrain,n.g.t),'NATIVE_ARENA_REACTION_RESULT');
 const loc=z=>({kind:'zone',type:z.type,x:z.x,y:z.y});
 const rows=new Map(a.zones.map(z=>[arenaKey(loc(z)),{location:loc(z),parts:[{tag:null,duration:z.duration}]}]));
 for(const g of clone(arenaRows(c)))rows.set(arenaKey(g.location),g);
 let guards=clone(arenaGuards(c));
 function derived(source,location,step,kind){
  const field=arenaKey(location),t={...scopeOf(source),runId,store:'arenaEffect',field,ordinal:0,
   requestId:hash(['arena-reaction',kind,source.instanceId??requestId,step,field]).slice(0,48)};
  t.instanceId=instanceId(t,'arenaEffect');return t;
 }
 function add(location,part){
  const key=arenaKey(location),g=rows.get(key)||{location:clone(location),parts:[]};
  const existing=g.parts.find(p=>p.tag?.instanceId===part.tag?.instanceId);
  if(existing)existing.duration=Math.max(existing.duration,part.duration);
  else g.parts.push(clone(part));
  rows.set(key,g);
 }
 function putTag(source,location,step,kind,duration){
  const tag=derived(source,location,step,kind);
  ok(!used.has(tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
  add(location,{tag,duration});
 }
 for(const [i,step] of steps.entries()){
  const start=new Map([...rows].map(([k,v])=>[k,clone(v)])),oldGuards=clone(guards);
  const cstep={g:{combat2:step.arena}};
  for(const w of step.writes){
   const key=arenaKey(w.location);
   if(w.kind==='clear'){ok(rows.has(key),'NATIVE_ARENA_REACTION_TRACE');rows.delete(key);continue;}
   if(w.kind==='move'){
    const from=arenaKey(w.from),g=rows.get(from);ok(g,'NATIVE_ARENA_REACTION_TRACE');rows.delete(from);
    for(const part of g.parts){
     if(part.tag)putTag(part.tag,w.location,i,'move',part.duration);
     else add(w.location,part);
    }
    for(const g of guards)if(g.kind==='fire'&&g.frontier!==undefined)
     g.frontier=g.frontier.map(l=>arenaKey(l)===from?clone(w.location):l);
    continue;
   }
   ok(['max','create'].includes(w.kind)&&int(w.duration,1),'NATIVE_ARENA_REACTION_TRACE');
   if(w.kind==='create'){
    ok(!rows.has(key),'NATIVE_ARENA_REACTION_TRACE');
    if(scope)putTag(scope,w.location,i,'cast',w.duration);
    continue;
   }
   // Ordinary spell contributions remain independent even if a previous
   // personal effect supplied one of the conditions for the reaction.
   if(scope)putTag(scope,w.location,i,'cast',w.duration);else add(w.location,{tag:null,duration:w.duration});
   const parents=(w.parents||[]).map(arenaKey);
   for(const parent of parents){
    for(const part of start.get(parent)?.parts||[])if(part.tag)
     putTag(part.tag,w.location,i,'parent',w.duration);
    for(const g of oldGuards){
     if(g.kind==='thaw'&&parent===arenaKey({kind:'zone',type:'wet',x:g.x,y:g.y}))
      putTag(g.tag,w.location,i,'thaw',w.duration);
     if(g.kind==='fire'&&g.frontier?.some(l=>arenaKey(l)===parent)&&['fire','smoke','steam'].includes(w.location.type)){
      const current=guards.find(h=>h.tag.instanceId===g.tag.instanceId);
      if(current?.frontier)current.frontier.push(...fireLocationsAt(cstep,w.location),clone(w.location));
     }
    }
   }
  }
  // Fire on physical objects is never reversible by removing a zone.
  // Capture newly ignited instances, including wind-induced descendants.
  for(const event of step.events){
   const l={kind:'zone',type:'fire',x:event.x,y:event.y};
   if(['ignite','windIgnite','flare'].includes(event.type)){
    const physical=step.arena.objects.some(o=>o.x===event.x&&o.y===event.y&&o.state==='burning'&&o.hp!==0);
    if(physical)for(const part of rows.get(arenaKey(l))?.parts||[])if(part.tag)
     addArenaGuard(guards,cstep,part.tag,'fire',{},fireLocationsAt(cstep,event));
   }
   if(event.type==='extinguish'){
    const steam={kind:'zone',type:'steam',x:event.x,y:event.y};
    for(const g of guards)if(g.kind==='fire'&&g.frontier?.some(l=>l.kind==='object'&&a.objects.some(o=>o.instanceId===l.id&&o.x===event.x&&o.y===event.y)))
     g.frontier.push(steam);
   }
  }
  guards=retainGuards(guards,cstep);
  for(const g of rows.values()){
   const value=arenaValue(cstep,g.location);
   ok(value&&Math.max(...g.parts.map(p=>p.duration))===value.duration,'NATIVE_ARENA_REACTION_TRACE');
  }
  for(const z of step.arena.zones)ok(rows.has(arenaKey(loc(z))),'NATIVE_ARENA_REACTION_TRACE');
 }
 const next=[...rows.values()].filter(g=>g.parts.some(p=>p.tag)).map(g=>({...g,current:arenaValue(n,g.location)}));
 const staged=clone(after);staged[slot].spellcraftArena=next;staged[slot].spellcraftArenaGuards=guards;all(staged);
 n.spellcraftArena=clone(next);n.spellcraftArenaGuards=clone(guards);
 return {tracked:next.length,review:guards.length,events:clone(result.events)};
}
function removeArena(c,ids){
 if(arenaGuards(c).some(g=>ids.has(g.tag.instanceId)))throw Error('NATIVE_SHARED_ALLOCATION_REVIEW');
 if(c.spellcraftArena===undefined)return;
 const kept=[],a=c.g?.combat2;let geometry=false;
 for(const g of arenaRows(c)){
  const chosen=p=>!!p.tag&&ids.has(p.tag.instanceId);
  if(!g.parts.some(chosen)){kept.push(g);continue;}
  const l=g.location,old=arenaValue(c,l);
  g.parts=g.parts.filter(p=>!chosen(p));const duration=Math.max(0,...g.parts.map(p=>p.duration));
  if(l.kind==='object'){
   ok(!duration,'NATIVE_ARENA_TEMPORARY_ONLY');
   // Never remove a nonmagical original object or rewind a physical change.
   a.objects=a.objects.filter(o=>o.instanceId!==l.id);geometry=true;
  }else{
   // Burning objects can independently regenerate fire/smoke; their physical
   // transformations are not proven by a temporary-zone duration tag.
   if(!duration&&['fire','smoke'].includes(l.type)&&a.objects.some(o=>o.x===l.x&&o.y===l.y&&o.state==='burning'&&o.hp!==0))
    throw Error('NATIVE_SHARED_ALLOCATION_REVIEW');
   const i=a.zones.findIndex(z=>z.type===l.type&&z.x===l.x&&z.y===l.y);
   if(duration)a.zones[i]={...old,duration};else a.zones.splice(i,1);
  }
  if(g.parts.some(p=>p.tag)){g.current=arenaValue(c,l);kept.push(g);}
 }
 c.spellcraftArena=kept;
 if(geometry){
  // Use the original global environment terrain projection.
  const E=environment;
  a.terrain=E.terrain(a.objects);c.g.t=clone(a.terrain);
 }
}
// Native world health has its own existing counters, separate from hero.hc
// and the optional treatment engine. Never convert injury days to combat
// rounds or refund blood cost / previously lost HP / hospital payments.
function healthRows(s){
 const v=s.spellcraft?.worldHealth;
 if(v===undefined)return {disease:null,injuries:[]};
 ok(v&&Array.isArray(v.injuries)&&(v.disease===null||typeof v.disease==='object'),'NATIVE_WORLD_HEALTH_SHAPE');
 return v;
}
function diseaseValue(s){
 const n=s.hero?.disease??0,c=s.hero?.disCase??0;
 ok(int(n)&&n<=5&&int(c),'NATIVE_DISEASE_SHAPE');return {n,c};
}
function injuries(s){
 const v=s.hero?.inj??[];
 ok(Array.isArray(v)&&v.every(r=>r&&id(r.k)&&int(r.d,1))&&new Set(v.map(r=>r.k)).size===v.length,'NATIVE_INJURY_SHAPE');
 return v;
}
function validateHealth(s){
 const h=healthRows(s),tags=[],runId=s.persist.run_id;
 if(h.disease){
  const v=diseaseValue(s),d=h.disease;
  ok(d.caseId===v.c&&Array.isArray(d.parts)&&d.parts.length&&d.parts.every(p=>p&&(p.tag===null||p.tag&&typeof p.tag==='object')&&int(p.count,1))&&
   sum(d.parts,p=>p.count)===v.n&&d.parts.some(p=>p.tag),'NATIVE_DISEASE_UNOBSERVED');
  for(const p of d.parts)if(p.tag){
   validateTag(p.tag,runId,'worldHealth');ok(p.tag.field==='disease:'+v.c&&p.tag.ordinal===0,'NATIVE_DISEASE_ORIGIN');tags.push(p.tag);
  }
 }
 if(h.injuries.length){
  const live=injuries(s);
  for(const r of h.injuries){
   const t=r?.tag;validateTag(t,runId,'worldHealth');
   ok(id(r.k)&&t.field==='injury:'+r.k&&t.ordinal===0&&int(r.days,1)&&live.some(x=>x.k===r.k&&x.d===r.days),'NATIVE_INJURY_UNOBSERVED');
   tags.push(t);
  }
  ok(new Set(h.injuries.map(r=>r.k)).size===h.injuries.length,'NATIVE_INJURY_ORIGIN');
 }
 ok(new Set(tags.map(t=>t.instanceId)).size===tags.length,'NATIVE_WORLD_HEALTH_ORIGIN');
 return tags;
}
function healthTag(before,after,scope,requestId,field,known){
 validScope(scope);ok(id(requestId),'NATIVE_WORLD_HEALTH_SCOPE');
 const a=before.spellcraft?.experimental?.[scope.discoveryId],b=after.spellcraft?.experimental?.[scope.discoveryId];
 ok(a&&!a.revocation&&matches({...a,discoveryId:scope.discoveryId},scope)&&b&&!b.revocation&&
  matches({...b,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
 const t={...scopeOf(scope),runId:before.persist.run_id,requestId,store:'worldHealth',field,ordinal:0};
 t.instanceId=instanceId(t,t.store);
 ok(!known.some(r=>r.origin.instanceId===t.instanceId),'NATIVE_EFFECT_DUPLICATE');return t;
}
// Only host-classified ongoing effects may be attributed. Ordinary injuries,
// blood-tax disease, DM consequences and other one-shot outcomes are official
// writes, NOT refundable/revocable personal effects.
function observeWorldHealth(before,after,{kind,scope=null,requestId,ongoing=false,days}={}){
 ok(['disease-add','disease-clear','injury-add','injury-tick','injury-clear'].includes(kind)&&
  typeof ongoing==='boolean'&&before.persist?.run_id===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(healthRows(before),healthRows(after)),'NATIVE_WORLD_HEALTH_CONTEXT');
 ok(!scope||(ongoing&&['disease-add','injury-add'].includes(kind)),'NATIVE_WORLD_HEALTH_CONSEQUENCE');
 const known=all(before),h=clone(healthRows(before));let tag=null;
 if(kind.startsWith('disease')){
  const old=diseaseValue(before),now=diseaseValue(after);
  if(kind==='disease-add'){
   ok(now.n===Math.min(5,old.n+1)&&now.c===old.c+(old.n===0?1:0),'NATIVE_DISEASE_WRITE');
   if(now.n>old.n){
    if(scope)tag=healthTag(before,after,scope,requestId,'disease:'+now.c,known);
    const parts=h.disease?.parts??(old.n?[{tag:null,count:old.n}]:[]);
    parts.push({tag,count:1});h.disease=parts.some(p=>p.tag)?{caseId:now.c,parts}:null;
   }
  }else{
   ok(scope===null&&now.n===0&&now.c===old.c,'NATIVE_DISEASE_WRITE');h.disease=null;
  }
 }else{
  const old=injuries(before),now=injuries(after);
  if(kind==='injury-add'){
   ok(now.length===old.length+1&&same(now.slice(0,old.length),old),'NATIVE_INJURY_WRITE');
   const r=now.at(-1);
   if(scope){tag=healthTag(before,after,scope,requestId,'injury:'+r.k,known);h.injuries.push({tag,k:r.k,days:r.d});}
  }else if(kind==='injury-tick'){
   ok(scope===null&&[1,2].includes(days)&&same(now,old.map(r=>({...r,d:r.d-days})).filter(r=>r.d>0)),'NATIVE_INJURY_WRITE');
   h.injuries=h.injuries.map(r=>({...r,days:r.days-days})).filter(r=>r.days>0);
  }else{
   ok(scope===null&&now.length===0,'NATIVE_INJURY_WRITE');h.injuries=[];
  }
 }
 const staged=clone(after);staged.spellcraft.worldHealth=h;all(staged);
 after.spellcraft.worldHealth=clone(h);return clone(tag);
}
function removeWorldHealth(s,ids){
 if(s.spellcraft?.worldHealth===undefined)return;
 const h=healthRows(s),chosen=p=>!!p.tag&&ids.has(p.tag.instanceId);
 if(h.disease&&h.disease.parts.some(chosen)){
  const parts=h.disease.parts.filter(p=>!chosen(p));
  s.hero.disease=sum(parts,p=>p.count);
  // disCase, disFree, daily guards, historical penalties stay untouched.
  h.disease=parts.some(p=>p.tag)?{...h.disease,parts}:null;
 }
 const keys=new Set(h.injuries.filter(chosen).map(r=>r.k));
 if(keys.size){s.hero.inj=injuries(s).filter(r=>!keys.has(r.k));h.injuries=h.injuries.filter(r=>!chosen(r));}
}
function all(s){
 const out=[],seen=new Set(),runId=s.persist?.run_id;
 ok(typeof runId==='string'&&runId.length>0,'NATIVE_RUN_REQUIRED');
 for(const slot of slots)for(const store of stores)for(const e of list(s,slot,store)){
  if(!Object.hasOwn(e,'spellcraftOrigin'))continue;
  const p=e.spellcraftOrigin;
  validateTag(p,runId,store);
  ok(validRow(e,store)&&!seen.has(p.instanceId),'NATIVE_EFFECT_PROVENANCE');
  seen.add(p.instanceId);
  if(store!=='persist'||e.left>0)out.push({slot,store,row:e,origin:p});
 }
 for(const slot of slots){
  const c=s[slot],locs=new Set();
  for(const row of exclusiveRows(c)){
   const p=validateExclusive(c,row,runId),key=locator(p);
   ok(!seen.has(p.instanceId)&&!locs.has(key),'NATIVE_EFFECT_PROVENANCE');seen.add(p.instanceId);locs.add(key);
   out.push({slot,store:p.store,row,origin:p});
  }
  for(const p of validateGuards(c,runId)){
   ok(!seen.has(p.instanceId),'NATIVE_EFFECT_PROVENANCE');seen.add(p.instanceId);out.push({slot,store:'arenaGuard',origin:p});
  }
  for(const group of arenaRows(c)){
   const key='arena:'+arenaKey(group.location);ok(!locs.has(key),'NATIVE_EFFECT_PROVENANCE');locs.add(key);
   for(const p of validateArena(c,group,runId)){
    ok(!seen.has(p.instanceId),'NATIVE_EFFECT_PROVENANCE');seen.add(p.instanceId);out.push({slot,store:'arenaEffect',row:group,origin:p});
   }
  }
  for(const p of validateDecoys(c,runId)){
   ok(!seen.has(p.instanceId),'NATIVE_EFFECT_PROVENANCE');seen.add(p.instanceId);out.push({slot,store:'decoy',origin:p});
  }
  for(const row of fieldRows(c)){
   const p=validateField(c,row,runId),key='nativeSlot:'+p.field;
   ok(!seen.has(p.instanceId)&&!locs.has(key),'NATIVE_EFFECT_PROVENANCE');seen.add(p.instanceId);locs.add(key);
   if(remaining(c,p.field,row.current)>0)out.push({slot,store:'nativeSlot',row,origin:p});
  }
  for(const g of sharedRows(c)){
   const key=locator(g.location);ok(!locs.has(key),'NATIVE_EFFECT_PROVENANCE');locs.add(key);
   for(const p of validateShared(c,g,runId)){
    ok(!seen.has(p.instanceId),'NATIVE_EFFECT_PROVENANCE');seen.add(p.instanceId);
    out.push({slot,store:p.store,row:g,origin:p,shared:true});
   }
  }
 }
 for(const p of validateHealth(s)){
  ok(!seen.has(p.instanceId),'NATIVE_EFFECT_PROVENANCE');seen.add(p.instanceId);out.push({store:'worldHealth',origin:p});
 }
 const heroFields=new Set();
 for(const row of heroRows(s)){
  const p=validateHeroRow(s,row);ok(!seen.has(p.instanceId)&&!heroFields.has(p.field),'NATIVE_EFFECT_PROVENANCE');seen.add(p.instanceId);heroFields.add(p.field);
  out.push({store:'heroCondition',row,origin:p});
 }
 return out;
}
function bind(before,after,scope,requestId,legacy){
 validScope(scope);ok(id(requestId),'NATIVE_ORIGIN_REQUEST');
 const runId=before.persist?.run_id;
 ok(runId&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision,'NATIVE_ORIGIN_RUN');
 const entry=before.spellcraft?.experimental?.[scope.discoveryId],afterEntry=after.spellcraft?.experimental?.[scope.discoveryId];
 ok(entry&&!entry.revocation&&matches({...entry,discoveryId:scope.discoveryId},scope)&&afterEntry&&!afterEntry.revocation&&
  matches({...afterEntry,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
 ok(before.combat&&after.combat&&before.combat.round===after.combat.round&&
  same(before.suspendedCombat,after.suspendedCombat),'NATIVE_EFFECT_NOT_APPENDED');
 const known=all(before),added=[];
 for(const store of stores){
  const a=list(before,'combat',store),b=list(after,'combat',store);
  ok(b.length>=a.length&&same(b.slice(0,a.length),a),'NATIVE_EFFECT_NOT_APPENDED');
  for(const [ordinal,e] of b.slice(a.length).entries()){
   ok(e&&!Object.hasOwn(e,'spellcraftOrigin')&&validRow(e,store,true),'NATIVE_EFFECT_NOT_APPENDED');
   const tag={...scopeOf(scope),runId,requestId,...(legacy?{}:{store,ordinal})};
   tag.instanceId=instanceId(tag,store);
   ok(!known.some(x=>x.origin.instanceId===tag.instanceId)&&!added.some(x=>x.tag.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
   added.push({store,index:a.length+ordinal,tag});
  }
 }
 ok(added.length>0&&(!legacy||(added.length===1&&added[0].store==='persist')),'NATIVE_EFFECT_NOT_APPENDED');
 // Check the whole candidate before touching the supplied after-state.
 const staged=clone(after);
 for(const a of added)staged.combat[a.store][a.index].spellcraftOrigin=clone(a.tag);
 all(staged);
 for(const a of added)after.combat[a.store][a.index].spellcraftOrigin=clone(a.tag);
 return added.map(a=>clone(a.tag));
}
// A prior authorized native row may execute during ordinary revocation.
// Bind its *observed* children to the exact consumed row/tick, never to a
// new cast request. The host supplies the exact per-row execution boundary;
// no routine continuation after a critical or paused marker.
// Preflight at the native row execution boundary, before any cost/damage.
// This grants no new cast and is not a substitute for host authorization.
function assertDeferredContinuationAllowed(save,parentId){
 const p=all(save).find(x=>x.origin.instanceId===parentId);
 ok(p&&p.slot==='combat'&&stores.includes(p.store),'NATIVE_CONTINUATION_PARENT');
 const scope=scopeOf(p.origin),entry=save.spellcraft?.experimental?.[scope.discoveryId];
 ok(entry&&matches({...entry,discoveryId:scope.discoveryId},scope)&&!entry.revocation?.critical&&!entry.revocation?.paused,'PERSONAL_ACCESS_REVOKED');
 return clone(p.origin);
}
function observeDeferredContinuation(before,after,parentId,steps=[]){
 ok(Array.isArray(steps)&&before.combat&&after.combat&&before.persist?.run_id===after.persist?.run_id&&
  before.persist.revision===after.persist.revision&&same(before.suspendedCombat,after.suspendedCombat),'NATIVE_CONTINUATION_CONTEXT');
 assertDeferredContinuationAllowed(before,parentId);
 const known=all(before),p=known.find(x=>x.origin.instanceId===parentId);
 const scope=scopeOf(p.origin),a=before.spellcraft?.experimental?.[scope.discoveryId],b=after.spellcraft?.experimental?.[scope.discoveryId];
 ok(a&&b&&same(a,b)&&matches({...a,discoveryId:scope.discoveryId},scope)&&!a.revocation?.critical&&!a.revocation?.paused,'PERSONAL_ACCESS_REVOKED');
 const staged=clone(after),added=[];
 const root=hash(['native-continuation',parentId,p.store,p.store==='persist'?p.row.left:0]).slice(0,40);
 for(const store of stores){
  const old=list(before,'combat',store),now=list(after,'combat',store);
  let expected=clone(old);
  if(store===p.store){
   const i=expected.findIndex(e=>e.spellcraftOrigin?.instanceId===parentId);
   ok(i>=0,'NATIVE_CONTINUATION_PARENT');
   if(store==='persist'){
    expected[i].left--;
    if(expected[i].left===0&&!now.some(e=>e.spellcraftOrigin?.instanceId===parentId))expected.splice(i,1);
   }else{
    ok(!now.some(e=>e.spellcraftOrigin?.instanceId===parentId),'NATIVE_CONTINUATION_PROGRESS');
    expected.splice(i,1);
   }
  }
  ok(now.length>=expected.length&&same(now.slice(0,expected.length),expected),'NATIVE_CONTINUATION_PROGRESS');
  for(const [ordinal,e] of now.slice(expected.length).entries()){
   ok(e&&!Object.hasOwn(e,'spellcraftOrigin')&&validRow(e,store,true),'NATIVE_CONTINUATION_CHILD');
   const tag={...scope,runId:p.origin.runId,requestId:root,store,ordinal};
   tag.instanceId=instanceId(tag,store);
   ok(!known.some(r=>r.origin.instanceId===tag.instanceId)&&!added.some(t=>t.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
   staged.combat[store][expected.length+ordinal].spellcraftOrigin=clone(tag);added.push(tag);
  }
 }
 if(steps.length){
  // The trusted caller marks which native writes derive from the parent.
  // Official operations remain official; arbitrary scope override is rejected.
  const projected=steps.map((s,i)=>{
   ok(s&&s.operation&&!s.operation.scope&&!s.operation.requestId&&typeof s.inherited==='boolean','NATIVE_CONTINUATION_STEP');
   const op={...s.operation};
   if(s.inherited){
    ok(['set','max'].includes(op.kind),'NATIVE_CONTINUATION_STEP');
    op.scope=scope;op.requestId=root+'-'+i;
   }
   return {location:s.location,operation:op,value:s.value};
  });
  observeConditionBatch(before,staged,projected,continuationToken);
 }
 all(staged);
 for(const store of stores)after.combat[store]=clone(staged.combat[store]);
 if(steps.length){
  after.combat.spellcraftShared=clone(staged.combat.spellcraftShared);
  after.combat.spellcraftExclusive=clone(staged.combat.spellcraftExclusive);
 }
 return clone(added);
}
function bindAppended(before,after,scope,requestId){return bind(before,after,scope,requestId,true)[0];}
function bindCastAppended(before,after,scope,requestId){return bind(before,after,scope,requestId,false);}
// Host-only, on the isolated result of an authorized native write. Existing
// nonzero shield/status is never relabelled; a mixed source requires review.
// The host must observe every subsequent write, even equal-value refreshes.
function bindExclusive(before,after,scope,requestId,location){
 validScope(scope);ok(id(requestId),'NATIVE_ORIGIN_REQUEST');
 const runId=before.persist?.run_id,c=before.combat,n=after.combat;
 ok(runId&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision&&c&&n&&
  c.round===n.round&&same(before.suspendedCombat,after.suspendedCombat),'NATIVE_ORIGIN_RUN');
 const a=before.spellcraft?.experimental?.[scope.discoveryId],b=after.spellcraft?.experimental?.[scope.discoveryId];
 ok(a&&!a.revocation&&matches({...a,discoveryId:scope.discoveryId},scope)&&b&&!b.revocation&&
  matches({...b,discoveryId:scope.discoveryId},scope),'PERSONAL_ACCESS_REVOKED');
 ok(location&&['shield','condition'].includes(location.store)&&
  Object.keys(location).every(k=>location.store==='shield'?k==='store':['store','targetId','conditionId'].includes(k)),'NATIVE_EXCLUSIVE_SCOPE');
 const tag={...scopeOf(scope),runId,requestId,store:location.store,ordinal:0,
  ...(location.store==='condition'?{targetId:location.targetId,conditionId:location.conditionId}:{})};
 tag.instanceId=instanceId(tag,tag.store);
 ok(tag.store!=='condition'||!sharedRequired.includes(tag.conditionId),'NATIVE_DOT_SHARED_REQUIRED');
 const old=value(c,tag),now=value(n,tag);
 ok(old.amount===0&&now.amount>0&&!exclusiveRows(c).some(r=>locator(r.tag)===locator(tag))&&
  !sharedRows(c).some(r=>locator(r.location)===locator(tag))&&same(sharedRows(c),sharedRows(n))&&
  same(exclusiveRows(c),exclusiveRows(n)),'NATIVE_EXCLUSIVE_OVERLAP');
 const known=all(before);ok(!known.some(r=>r.origin.instanceId===tag.instanceId),'NATIVE_EFFECT_DUPLICATE');
 const row={tag,current:now,...(tag.store==='shield'?{priorTraits:old.traits}:{})};
 const staged=clone(after);(staged.combat.spellcraftExclusive??=[]).push(clone(row));all(staged);
 (n.spellcraftExclusive??=[]).push(clone(row));return clone(tag);
}
// Trusted observer at the exact native write boundary. A decrease from a
// known exclusive consumption/countdown is safe. Unknown writes and refreshes
// (including equal-value replacements) invalidate proof, never invent a
// distribution of the remaining pool among sources.
function observeExclusive(before,after,{slot='combat',instanceId,kind}){
 ok(slots.includes(slot)&&['consume','other-write'].includes(kind),'NATIVE_EXCLUSIVE_OBSERVATION');
 const c=before[slot],n=after[slot],runId=before.persist?.run_id;
 ok(c&&n&&runId===after.persist?.run_id&&before.persist.revision===after.persist.revision&&
  same(exclusiveRows(c),exclusiveRows(n)),'NATIVE_EXCLUSIVE_OBSERVATION');
 const rows=exclusiveRows(c),i=rows.findIndex(r=>r.tag?.instanceId===instanceId);
 ok(i>=0,'NATIVE_EXCLUSIVE_OBSERVATION');
 const row=rows[i],tag=validateExclusive(c,row,runId),now=value(n,tag);
 const next=clone(rows);
 const clean=kind==='consume'&&now.amount<=row.current.amount&&
  (tag.store!=='shield'||same(now.traits,row.current.traits));
 if(!clean)next[i].uncertain=true;
 else if(now.amount===0)next.splice(i,1);
 else next[i].current=now;
 n.spellcraftExclusive=next;
 return {status:!clean?'review-required':now.amount===0?'expired':'active'};
}
// Optional existing treatment-engine snapshot in the same native save. No
// new storage key, clock or duplicate treatment implementation. Host must
// attest that this is the complete, current world snapshot (not a mirror).
function worldInventory(save,scope){
 const world=save.spellcraft?.treatmentWorld;
 if(world===undefined)return [];
 ok(world!==null,'NATIVE_WORLD_SNAPSHOT');
 ok(ritual,'NATIVE_TREATMENT_HOST_REQUIRED');return ritual.ritualInventory(world,scope);
}
function inventory(save,scope){
 validScope(scope);
 return [...all(save).filter(x=>matches(x.origin,scope)).map(x=>({...scopeOf(scope),origin:'experimental',active:true,
  // Traps have no native round limit. Existing D04 review policy applies.
  bounded:!['traps','shield','decoy','worldHealth','arenaGuard'].includes(x.store)&&!(x.store==='heroCondition'&&(!save.combat||![...dotConditions,'stunned'].includes(x.origin.field)))&&x.origin.conditionId!=='diseased'&&!(x.store==='nativeSlot'&&['coat','decoy','haste'].includes(x.origin.field))&&!(x.shared&&x.origin.conditionId==='burning'&&x.row.burnOwners?.some(p=>p.tag?.instanceId===x.origin.instanceId)&&!x.row.parts.some(p=>p.tag?.instanceId===x.origin.instanceId)),instanceId:x.origin.instanceId,engineId:engines[x.store],terminationOperationId:engines[x.store]+'.end'})),...worldInventory(save,scope)];
}
// Exact pending native rows only. Secondary effects created by execution, shared
// statuses, shields, and world effects still require their own host projection.
function project(save,plan){
 validScope(plan);
 ok(plan?.mode==='terminate'&&plan.status==='cleanup-required'&&Array.isArray(plan.actions)&&
  plan.saveRevision===save.persist?.revision&&plan.epoch===localEpoch(save,plan.ownerId),'NATIVE_CLEANUP_PLAN');
 const rows=inventory(save,plan),actions=plan.actions;
 ok(actions.length===rows.length&&new Set(actions.map(x=>x.instanceId)).size===actions.length&&
  actions.every(a=>a.action==='terminate'&&rows.some(r=>r.instanceId===a.instanceId&&r.engineId===a.engineId&&r.terminationOperationId===a.operationId)),
  'NATIVE_CLEANUP_SCOPE');
 const next=clone(save),ids=new Set(actions.map(a=>a.instanceId));
 for(const slot of slots)if(next[slot]){
  const c=next[slot];for(const store of stores)c[store]=c[store].filter(e=>!ids.has(e.spellcraftOrigin?.instanceId));
  removeShared(c,ids);removeDecoys(c,ids);removeArena(c,ids);
  if(c.spellcraftSlots!==undefined){
   for(const r of fieldRows(c))if(ids.has(r.tag.instanceId)){
    const field=r.tag.field;c[field]=['buff','coat'].includes(field)?null:0;
   }
   c.spellcraftSlots=c.spellcraftSlots.filter(r=>!ids.has(r.tag.instanceId));
  }
  if(c.spellcraftExclusive!==undefined){
   for(const r of exclusiveRows(c))if(ids.has(r.tag.instanceId)){
    const t=r.tag;
    if(t.store==='shield'){c.shield=0;c.shieldTr=clone(r.priorTraits);}
    else delete c.en.find(e=>e.id===t.targetId).cond[t.conditionId];
   }
   c.spellcraftExclusive=c.spellcraftExclusive.filter(r=>!ids.has(r.tag.instanceId));
  }
 }
 removeHeroConditions(next,ids);removeWorldHealth(next,ids);
 for(const action of actions.filter(a=>a.engineId==='ritual')){
  const world=next.spellcraft.treatmentWorld;
  const result=ritual.stageRitualTermination(world,plan,action,hash(['native-ritual-end',plan.decisionId,action.instanceId,plan.saveRevision]).slice(0,48),world.revision);
  next.spellcraft.treatmentWorld=result.state;
 }
 ok(inventory(next,plan).length===0,'NATIVE_CLEANUP_INCOMPLETE');
 return {save:next,results:actions.map(a=>({instanceId:a.instanceId,engineId:a.engineId,operationId:a.operationId,status:'terminated'}))};
}
// Host-local D04 for the covered native persistent-effect subset. The installed
// host must verify decision AND complete effect coverage; a client request
// cannot supply either. No CAS/server/extra save key, per decision 52.
// Until other native sources are projected, the real host must not attest
// completeness for a profile that can leave such effects.
function createLocalPersistentRevocation({game,discovery,resolveDecision,readCoverage}){
 ok(game&&['S','U','persistValid','tx','save'].every(k=>typeof game[k]==='function')&&
  discovery&&['prepareSpellcraftRevocation','verifySpellcraftRevocation','checkCleanup'].every(k=>typeof discovery[k]==='function')&&
  typeof resolveDecision==='function'&&typeof readCoverage==='function','NATIVE_REVOCATION_PORTS');
 function requireCoverage(base,binding){
  const coverage=readCoverage(clone(base),clone(binding));
  const active=all(base).filter(x=>matches(x.origin,binding));
  const world=worldInventory(base,binding);
  ok((base.spellcraft?.treatmentWorld===undefined&&world.length===0)||coverage?.nativeTreatmentWorld===true,'NATIVE_WORLD_COVERAGE_REQUIRED');
  ok(!active.some(x=>x.store==='nativeSlot'||x.store==='decoy')||coverage?.nativeReplacementSlots===true,'NATIVE_SLOT_COVERAGE_REQUIRED');
  ok(!active.some(x=>x.store==='heroCondition')||coverage?.nativeHeroConditions===true,'NATIVE_HERO_COVERAGE_REQUIRED');
  ok(!active.some(x=>(x.store==='arenaEffect'||x.store==='arenaGuard'))||coverage?.nativeArenaEffects===true,'NATIVE_ARENA_COVERAGE_REQUIRED');
  ok(!active.some(x=>x.store==='worldHealth')||coverage?.nativeWorldHealth===true,'NATIVE_WORLD_HEALTH_COVERAGE_REQUIRED');
  const extended=active.some(x=>x.store!=='persist'),exclusive=active.some(x=>['shield','condition'].includes(x.store)),mixed=active.some(x=>x.shared);
  ok(coverage?.verified===true&&coverage.complete===true&&
   (coverage.nativeSharedOnly===true||(!mixed&&(coverage.nativeExclusiveOnly===true||(!exclusive&&(coverage.nativeDeferredOnly===true||(!extended&&coverage.nativePersistentOnly===true))))))&&
   same(coverage.binding,binding),'NATIVE_EFFECT_COVERAGE_REQUIRED');
 }
 function transact(request){
  const q=clone(request);
  ok(q&&Object.keys(q).sort().join(',')==='discoveryId,expectedRevision,expectedRunId,kind,requestId'&&
   q.kind==='revoke'&&id(q.discoveryId)&&id(q.requestId)&&int(q.expectedRevision),'INVALID_REQUEST');
  const live=game.S(),u=game.U();
  ok(game.persistValid(live)&&!live.persistPending&&!u.busy&&!u.play&&!u.saveConflict&&live.persist.run_id===q.expectedRunId,'NATIVE_REVOCATION_CONTEXT');
  const slot=u.slot,base=clone(live),entry=base.spellcraft?.experimental?.[q.discoveryId];
  function current(){
   ok(game.S()===live&&game.U()===u&&u.slot===slot&&same(live,base)&&
    !live.persistPending&&!u.busy&&!u.play&&!u.saveConflict,'STALE_NATIVE_SAVE');
  }
  ok(entry&&int(base.spellcraft.revision)&&int(base.spellcraft.revision+1),'UNKNOWN_DISCOVERY');
  const scope={...scopeOf(entry),discoveryId:q.discoveryId};validScope(scope);
  const epoch=localEpoch(base,scope.ownerId);
  const binding={...scope,runId:q.expectedRunId,saveRevision:base.persist.revision,requestId:q.requestId,epoch};
  // This port is synchronous: neither the active slot nor its turn can change
  // between checked staging and the existing native tx.
  const decision=resolveDecision(clone(base),clone(q),clone(binding));
  current();
  ok(decision?.confirmed===true&&matches(decision,scope)&&decision.runId===binding.runId&&
   decision.requestId===q.requestId&&id(decision.decisionId),'INVALID_REVOCATION');
  const digest=hash([binding.runId,scope,q,decision.decisionId,decision.reason]),key=hash([scope.ownerId,q.requestId]);
  const prior=base.spellcraft.portReceipts?.[key];
  if(prior){
   ok(prior.digest===digest&&prior.runId===binding.runId&&prior.kind==='revoke'&&prior.revision===q.expectedRevision+1&&
    prior.revision<=base.persist.revision&&matches(prior.revocationBinding,scope),'REQUEST_REUSED');
   if(prior.revision===base.persist.revision){
    requireCoverage(base,binding);
    current();
    const reason={balance:'routine',exploit:'exploit','critical-error':'critical-bug'}[decision.reason];
    ok(reason&&prior.marker?.decisionId===decision.decisionId&&prior.marker.reason===reason&&
     prior.marker.critical===(decision.reason!=='balance')&&prior.critical===prior.marker.critical&&
     prior.marker.paused===prior.paused&&prior.marker.epoch===prior.requestEpoch+1&&prior.marker.epoch<=epoch&&
     same(entry.revocation,prior.marker)&&(!prior.critical||prior.paused||inventory(base,scope).length===0),'NATIVE_REVOCATION_UNCONFIRMED');
   }
   // With a later native revision this is only the historical receipt.
   current();
   return {replayed:true,receipt:clone(prior),persistence:'existing-save'};
  }
  ok(base.persist.revision===q.expectedRevision&&int(q.expectedRevision+1),'STALE_REVISION');
  // Same retained D04 receipt history as the local world save transport.
  requireCoverage(base,binding);
  current();
  const effects=inventory(base,scope);
  const snapshot={complete:true,saveRevision:q.expectedRevision,epoch,effects};
  const prepared=discovery.prepareSpellcraftRevocation({decision,snapshot,context:{
   actorId:scope.ownerId,requestId:q.requestId,saveRevision:q.expectedRevision,epoch,
   provenanceVerified:true,adapterCoverageVerified:true,profileScopedProvenanceVerified:true}});
  let review=prepared.status==='blocked'&&prepared.reason==='review-required'&&decision.reason==='balance'&&effects.some(e=>!e.bounded);
  ok(prepared.status==='ready'||review,'NATIVE_REVOCATION_REVIEW');
  const critical=!review&&prepared.plan.mode==='terminate';
  ok(!entry.revocation||(!entry.revocation.critical&&critical)||(entry.revocation.paused&&critical),'ALREADY_REVOKED');
  let staged={save:clone(base),results:[]};
  if(!review&&prepared.plan.status==='cleanup-required'){
   try{staged=project(base,prepared.plan);}catch(e){if(e.message!=='NATIVE_SHARED_ALLOCATION_REVIEW')throw e;review=true;}
  }
  const marker={critical,epoch:epoch+1,reason:critical?prepared.order.reason:review?'routine':prepared.order.reason,paused:review,decisionId:decision.decisionId};
  const receipt={kind:'revoke',digest,runId:binding.runId,revision:q.expectedRevision+1,critical,paused:review,
   ended:staged.results.length,adjusted:0,status:review?'review-required':'confirmed',requestEpoch:epoch,revocationBinding:{...scope,decisionId:marker.decisionId,reason:marker.reason},marker:clone(marker)};
  const after={...scope,verified:true,complete:true,requestId:q.requestId,saveRevision:receipt.revision,epoch,revoked:true,
   researchPreserved:same(staged.save.discovery,base.discovery),masteryPreserved:same(staged.save.spellcraft.progress,base.spellcraft.progress),
   rewardsGranted:false,effects:inventory(staged.save,scope)};
  if(!review)ok(discovery.verifySpellcraftRevocation(prepared,{receipt},after).status==='confirmed','NATIVE_REVOCATION_UNCONFIRMED');
  if(staged.results.length){
   const cleanup={...after,decisionId:decision.decisionId,expectedRevision:q.expectedRevision,committedRevision:receipt.revision,
    committed:true,results:staged.results};
   ok(discovery.checkCleanup(prepared.plan,cleanup).status==='confirmed','NATIVE_CLEANUP_RECEIPT');
   // Evidence is staged here, never a claim of durable disk/server commit.
   receipt.cleanupResults=staged.results;
  }
  const next=staged.save;
  next.spellcraft.experimental[q.discoveryId].revocation=clone(marker);
  next.spellcraft.revision++;
  (next.spellcraft.portReceipts??={})[key]=receipt;
  ok(localEpoch({...next,persist:{...next.persist,revision:receipt.revision}},scope.ownerId)===epoch+1,'LOCAL_EPOCH_HISTORY');
  current();
  const result=game.tx('spellcraft-'+key,{kind:'spellcraft-revoke',digest},()=>{
   for(const slot of slots)if(next[slot])for(const store of [...stores,'shield','shieldTr','en','spellcraftExclusive','spellcraftShared','spellcraftSlots','spellcraftDecoys','spellcraftArena','spellcraftArenaGuards','g',...nativeFields])
    if(!same(next[slot][store],base[slot][store]))live[slot][store]=clone(next[slot][store]);
   for(const field of ['hc','disease','inj'])if(!same(next.hero[field],base.hero[field]))live.hero[field]=clone(next.hero[field]);
   live.spellcraft=clone(next.spellcraft);
   return true;
  },{rev:q.expectedRevision});
  ok(result.status==='ok'&&result.revision===receipt.revision&&game.persistValid(game.S())&&
   same(game.S().spellcraft.portReceipts[key],receipt),'NATIVE_LEDGER_REJECTED');
  // The original save() owns scheduling/flush and existing sync behavior.
  // Never claim disk durability from its synchronous return.
  game.save();
  return {replayed:false,receipt:clone(receipt),persistence:'existing-save-scheduled'};
 }
 return Object.freeze({transact});
}
return Object.freeze({bindAppended,bindCastAppended,bindExclusive,observeExclusive,sharedWrite,observeConditionBatch,observeNativeSlot,observeDecoys,observeHeroCondition,assertDeferredContinuationAllowed,observeDeferredContinuation,observeArenaEffect,observeArenaWeather,observeArenaTick,observeArenaRound,observeArenaReaction,observeWorldHealth,inventory,project,createLocalPersistentRevocation});
});
