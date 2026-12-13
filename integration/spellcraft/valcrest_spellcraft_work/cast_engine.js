'use strict';
// Isolated transactional runtime. Host integration must provide CAS persistence and trusted inputs.
const sc=require('./spellcraft');
const vfx=require('./spell_visual_bridge');
const shields=require('./shield_engine');
const lifecycle=require('./effect_engine');
const chronicle=require('./combat_chronicle');
const zones=require('./nullzone_engine');
const clone=structuredClone, own=Object.hasOwn;
const ok=(b,c)=>{if(!b)throw Error(c)};
const integer=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const id=s=>typeof s==='string'&&/^[a-zA-Z0-9_:.\-]{1,120}$/.test(s)&&!['__proto__','constructor','prototype'].includes(s);
const same=(a,b)=>a.x===b.x&&a.y===b.y&&(a.z??0)===(b.z??0);
const key=c=>`${c.x},${c.y}`;
const cell=(p,a)=>p&&integer(p.x,0,a.width-1)&&integer(p.y,0,a.height-1)&&(p.z??0)===0;
const xy=p=>({x:p.x,y:p.y,z:0});
const distance=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const BARRIER=sc.pairKey('arkanschild','runenwall');
function validateState(s){
 ok(s&&integer(s.revision)&&s.arena&&integer(s.arena.width,1,32)&&integer(s.arena.height,1,32),'INVALID_STATE');
 ok(s.actors&&typeof s.actors==='object'&&s.effects&&typeof s.effects==='object'&&s.receipts&&typeof s.receipts==='object'&&Array.isArray(s.outbox),'INVALID_STATE');
 for(const a of Object.values(s.actors))ok(integer(a.mana)&&integer(a.actions)&&cell(a.position,s.arena)&&Array.isArray(a.learnedFusions)&&a.progress&&Number.isFinite(a.harmony)&&a.harmony>=0&&a.harmony<=100,'INVALID_ACTOR');
 for(const a of Object.values(s.actors))if(a.elementShield!=null)ok(shields.valid(a.elementShield),'INVALID_SHIELD');
 require('./reaction_engine').validate(s);
 zones.validate(s);
 require('./temporal_engine').validate(s);
 require('./summon_engine').validate(s);
 require('./corpse_registry').validate(s);
 require('./creature_ability').validate(s);
 require('./companion_support').validate(s);
 require('./companion_guard').validate(s);
 require('./companion_light').validate(s);
 require('./environment_commit').validate(s);
 require('./gravity_engine').validate(s);
 require('./magnetism_engine').validate(s);
 require('./acoustic_engine').validate(s);
 for(const n of ['blocked','protected','nullzone'])ok(Array.isArray(s.arena[n])&&s.arena[n].every(p=>cell(p,s.arena)),'INVALID_ARENA');
 require('./structure_engine').validate(s);
 require('./vitality_engine').validate(s);
 require('./perception_engine').validate(s);
 require('./signal_fusion_engine').validate(s);
 require('./transformation_engine').validate(s);
 require('./strengthening_engine').validate(s);
 require('./imperative_engine').validate(s);
 require('./impulse_field').validate(s);
 require('./rune_permission').validate(s);
 require('./fusion_effects').validate(s);require('./equipment_engine').validate(s);require('./special_rules').validate(s);require('./controlled_constructs').validate(s); require('./spell_time').validate(s);
 require('./animal_speech').validate(s);
 require('./infection_engine').validate(s);
 require('./illusion_engine').validate(s);
 require('./spatial_engine').validate(s);
 require('./optical_cast').validate(s);
 for(const [k,e] of Object.entries(s.effects))ok(id(k)&&e.id===k&&e.kind==='barrier'&&own(s.actors,e.ownerId)&&integer(e.stability,1,30)&&integer(e.remaining,1,5)&&Array.isArray(e.cells)&&e.cells.length>0&&e.cells.every(p=>cell(p,s.arena)),'INVALID_EFFECT');
}
function barrierCells(s,e){return e.cells.filter(p=>!zones.contains(s,p)&&![...Object.values(s.actors),...require('./summon_engine').entities(s)].some(a=>same(a.position,p)));}
function activeBarriers(s){return Object.values(s.effects).flatMap(e=>barrierCells(s,e));}
function reachableBoundary(start,s,blocked){const q=[start],seen=new Set([key(start)]);while(q.length){const p=q.shift();if(p.x===0||p.y===0||p.x===s.arena.width-1||p.y===s.arena.height-1)return true;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n={x:p.x+dx,y:p.y+dy};if(cell(n,s.arena)&&!blocked.has(key(n))&&!seen.has(key(n))){seen.add(key(n));q.push(n)}}}return false;}
// Deliberately limited flat-arena fixture: no heights, doors, world navigation, or host modifier migration.
function barrierPlan(s,r,a){
 ok(s.mode==='combat','MODE_NOT_SUPPORTED');
 ok(a.learnedFusions.includes(BARRIER),'NOT_LEARNED');
 ok(integer(r.rank,1,4)&&integer(a.progress.fusionMastery?.[BARRIER],r.rank,4),'FUSION_NOT_MASTERED');
 ok(sc.fusionEligibility(BARRIER,r.rank,a.progress).eligible,'PREREQUISITES');
 ok(!zones.blocksCast(s,r.actorId),'NULLZONE');
 ok(lifecycle.concentration(s,r.actorId).filter(e=>e.spellId!=='V-024').length===0,'CONCENTRATION_OCCUPIED');
 ok(Array.isArray(r.cells)&&r.cells.length===r.rank&&r.cells.every(p=>cell(p,s.arena)),'INVALID_SEGMENTS');
 const cells=r.cells.map(xy);ok(new Set(cells.map(key)).size===cells.length,'DUPLICATE_SEGMENTS');
 // Straight, orthogonally consecutive segments for the fixture. General shapes need host topology.
 ok(cells.every(p=>p.x===cells[0].x)||cells.every(p=>p.y===cells[0].y),'NOT_STRAIGHT');
 const sorted=[...cells].sort((a,b)=>a.x-b.x||a.y-b.y);ok(sorted.every((p,i)=>!i||Math.abs(p.x-sorted[i-1].x)+Math.abs(p.y-sorted[i-1].y)===1),'DISCONNECTED');
 const taken=[...s.arena.blocked,...s.arena.protected,...zones.cells(s),...activeBarriers(s),...Object.values(s.actors).map(a=>a.position),...require('./summon_engine').entities(s).map(a=>a.position)];
 ok(cells.every(p=>distance(a.position,p)<=4&&!taken.some(q=>same(p,q))),'TARGET_BLOCKED_OR_RANGE');
 const before=new Set([...s.arena.blocked,...activeBarriers(s)].map(key)),after=new Set([...before,...cells.map(key)]);
 for(const unit of Object.values(s.actors))ok(!reachableBoundary(unit.position,s,before)||reachableBoundary(unit.position,s,after),'NO_ESCAPE');
 return {mana:sc.quoteFusion(BARRIER,a.harmony,r.rank),actions:1,cells,stability:[12,18,24,30][r.rank-1],remaining:[2,3,4,5][r.rank-1]};
}
function event(r,suffix,type,detail){return {id:`${r.id}:${suffix}`,castId:r.id,spellId:r.spellId,actorId:r.actorId,type,committed:true,...detail};}
function visual(r,phase,cells){return event(r,'vfx:'+phase,'visual',{phase,cells:cells.map(xy)});}
function fingerprint(r){return JSON.stringify([r.actorId,r.spellId,r.rank,r.cells?.map(p=>[p?.x,p?.y,p?.z??0])]);}
function cast(state,request,host){
 const recipe=require('./fusion_catalog').get(request?.spellId);
 if(recipe)return require('./fusion_engine').execute(recipe,state,request,host,dispatch);
 return dispatch(state,request,host);
}
function dispatch(state,request,host){
 if(require('./fusion_effects').route(request?.spellId))return require('./fusion_effects').cast(state,request,host);
 if(request?.spellId==='leichenexplosion')return require('./corpse_burst').cast(state,request);
 if(request?.spellId==='tiersprache')return require('./animal_speech').cast(state,request);
 if(request?.spellId==='pair:009:heiligeslicht')return require('./corpse_registry').castConsecration(state,request);
 if(request?.spellId===require('./infection_engine').SPELL)return require('./infection_engine').cast(state,request);
 if(request?.spellId==='pair:008:heiligeslicht'||request?.spellId==='pair:008:trugbild'||require('./controlled_constructs').spells.includes(request?.spellId))return require('./controlled_constructs').cast(state,request);
 if(require('./rune_permission').spells.includes(request?.spellId))return require('./rune_permission').cast(state,request);
 if(request?.spellId===require('./impulse_field').SPELL)return require('./impulse_field').cast(state,request);
 if(request?.spellId===require('./imperative_engine').SPELL)return require('./imperative_engine').cast(state,request);
 if(request?.spellId===require('./strengthening_engine').SPELL)return require('./strengthening_engine').cast(state,request);
 if(require('./transformation_engine').spells.includes(request?.spellId))return require('./transformation_engine').cast(state,request);
 if(require('./signal_fusion_engine').spells.includes(request?.spellId))return require('./signal_fusion_engine').cast(state,request);
 if(require('./spatial_engine').spells.includes(request?.spellId))return require('./spatial_engine').cast(state,request);
 if(require('./illusion_engine').spells.includes(request?.spellId))return require('./illusion_engine').cast(state,request);
 if(request?.spellId===require('./magnetism_engine').SPELL)return require('./magnetism_engine').cast(state,request);
 if(request?.spellId===require('./optical_cast').SPELL)return require('./optical_cast').cast(state,request);
 if(request?.spellId===require('./gravity_engine').SPELL)return require('./gravity_engine').cast(state,request);
 if(require('./perception_engine').spells.includes(request?.spellId))return require('./perception_engine').cast(state,request);
 if(request?.spellId===require('./vitality_engine').CORE)return require('./vitality_engine').cast(state,request);
 if(require('./structure_engine').spells.includes(request?.spellId))return require('./structure_engine').cast(state,request);
 if(require('./acoustic_engine').spells.includes(request?.spellId))return require('./acoustic_engine').cast(state,request);
 if(request?.spellId===require('./summon_engine').CORE||require('./summon_engine').isFusion(request?.spellId))return require('./summon_engine').cast(state,request);
 if(request?.spellId===require('./temporal_engine').STASIS)return require('./temporal_engine').cast(state,request);
 if(['004',require('./control_engine').BAN].includes(request?.spellId))return require('./control_engine').cast(state,request);
 try{
 validateState(state);const r=clone(request);ok(r&&id(r.id)&&id(r.actorId)&&id(r.spellId)&&integer(r.expectedRevision),'INVALID_REQUEST');
 ok(!r.id.startsWith('tick:')&&!r.id.startsWith('damage:')&&!r.id.startsWith('effect:')&&!r.id.startsWith('reaction:')&&!r.id.startsWith('stasis-turn:')&&!r.id.startsWith('summon:'),'RESERVED_REQUEST_ID');
 ok(Object.keys(r).every(k=>['id','actorId','spellId','expectedRevision','rank','cells'].includes(k)),'UNSUPPORTED_REQUEST_FIELD');
 const fp=fingerprint(r);
 if(own(state.receipts,r.id)){ok(state.receipts[r.id].fingerprint===fp,'REQUEST_ID_REUSED');return {ok:true,replayed:true,state,receipt:clone(state.receipts[r.id]),events:[]};}
 ok(state.revision===r.expectedRevision,'STALE_REVISION');ok(own(state.actors,r.actorId),'UNKNOWN_ACTOR');
 const spell=sc.inspect(r.spellId);ok(spell,'UNKNOWN_SPELL');ok(spell.status!=='proposal_pending_approval','UNAPPROVED_SPELL');ok(r.spellId===BARRIER||own(shields.profiles,r.spellId),'EXECUTION_NOT_IMPLEMENTED');
 const a=state.actors[r.actorId];ok(!require('./temporal_engine').isStased(state,r.actorId)&&require('./spatial_engine').policy(state,r.actorId).physicalAction&&require('./transformation_engine').policy(state,r.actorId).canCast,'ACTOR_UNAVAILABLE');if(r.spellId!==BARRIER)return castShield(state,r,a,fp);const plan=barrierPlan(state,r,a);ok(a.mana>=plan.mana,'INSUFFICIENT_MANA');ok(a.actions>=plan.actions,'INSUFFICIENT_ACTIONS');
 const next=clone(state);ok(!own(next.effects,r.id),'EFFECT_ID_REUSED');next.actors[r.actorId].mana-=plan.mana;next.actors[r.actorId].actions-=plan.actions;
 next.effects[r.id]={id:r.id,kind:'barrier',spellId:r.spellId,ownerId:r.actorId,cells:plan.cells,stability:plan.stability,remaining:plan.remaining,concentration:true};
 const pre=[];require('./illusion_engine').beforeAction(next,r.actorId,(type,detail)=>pre.push(event(r,'illusion-end',type,detail)));const events=[...pre,event(r,'mechanical','barrier.created',{effectId:r.id,cells:plan.cells,stability:plan.stability,remaining:plan.remaining,manaSpent:plan.mana}),visual(r,'cast',[a.position]),visual(r,'impact',plan.cells),visual(r,'persistent',plan.cells)];
 ok(events.filter(e=>e.type==='visual').every(e=>vfx.profile(e.spellId)?.[e.phase]),'MISSING_VISUAL_PROFILE');
 next.revision++;const receipt={fingerprint:fp,revision:next.revision,manaSpent:plan.mana,effectId:r.id,eventIds:events.map(e=>e.id)};next.receipts[r.id]=receipt;next.outbox.push(...events);chronicle.record(next,'cast',r,events,receipt);validateState(next);
 return {ok:true,replayed:false,state:next,receipt:clone(receipt),events:clone(events)};
 }catch(e){return {ok:false,code:e.message,state,events:[]};}
}
function castShield(state,r,a,fp){
 ok(state.mode==='combat','MODE_NOT_SUPPORTED');ok(r.cells==null,'INVALID_SHIELD_TARGET');ok(a.learnedFusions.includes(r.spellId),'NOT_LEARNED');ok(integer(r.rank,1,4)&&integer(a.progress.fusionMastery?.[r.spellId],r.rank,4),'FUSION_NOT_MASTERED');ok(sc.fusionEligibility(r.spellId,r.rank,a.progress).eligible,'PREREQUISITES');ok(!zones.blocksCast(state,r.actorId),'NULLZONE');
 const mana=sc.quoteFusion(r.spellId,a.harmony,r.rank);ok(a.mana>=mana,'INSUFFICIENT_MANA');ok(a.actions>=1,'INSUFFICIENT_ACTIONS');
 const next=clone(state),u=next.actors[r.actorId],shield=shields.make(r.spellId,r.rank,r.id),events=[];
 require('./illusion_engine').beforeAction(next,r.actorId,(type,detail)=>events.push(event(r,'illusion-end',type,detail)));
 if(u.elementShield)events.push(event(r,'replace','shield.ended',{effectId:u.elementShield.id,spellId:u.elementShield.spellId,reason:'replaced'}));
 u.elementShield=shield;u.mana-=mana;u.actions--;events.push(event(r,'mechanical','shield.created',{effectId:r.id,points:shield.points,remaining:shield.remaining,element:shield.element,manaSpent:mana}),visual(r,'cast',[a.position]),visual(r,'impact',[a.position]),visual(r,'persistent',[a.position]));
 ok(events.filter(e=>e.type==='visual').every(e=>vfx.profile(e.spellId)?.[e.phase]),'MISSING_VISUAL_PROFILE');next.revision++;const receipt={fingerprint:fp,revision:next.revision,manaSpent:mana,effectId:r.id,eventIds:events.map(e=>e.id)};next.receipts[r.id]=receipt;next.outbox.push(...events);chronicle.record(next,'cast',r,events,receipt);validateState(next);return {ok:true,replayed:false,state:next,receipt:clone(receipt),events:clone(events)};
}
// Pure lifecycle transition; combat scheduler supplies exactly one unique authoritative tick ID per round.
function advanceRound(state,{id:tickId,expectedRevision}={}){try{validateState(state);ok(id(tickId),'INVALID_TICK');const k='tick:'+tickId;if(own(state.receipts,k)){ok(state.receipts[k].fingerprint==='round','REQUEST_ID_REUSED');return {ok:true,replayed:true,state,events:[]}}ok(state.revision===expectedRevision,'STALE_REVISION');const next=clone(state),events=[],before=lifecycle.list(next);for(const z of Object.values(next.nullzones??{})){if(--z.remaining===0)lifecycle.end(next,{kind:'nullzone',instanceId:z.id,spellId:'004',ownerId:z.ownerId},'duration',(type,detail)=>events.push({id:`${k}:zone:${events.length}`,type,committed:true,...detail}));}for(const e of Object.values(next.effects)){if(--e.remaining===0){delete next.effects[e.id];events.push({id:`${k}:${e.id}:end`,effectId:e.id,spellId:e.spellId,type:'barrier.ended',reason:'duration',committed:true});}}for(const [actorId,a] of Object.entries(next.actors)){if(a.elementShield&&--a.elementShield.remaining===0){const e=a.elementShield;delete a.elementShield;events.push({id:`${k}:${e.id}:shield-end`,effectId:e.id,spellId:e.spellId,actorId,type:'shield.ended',reason:'duration',committed:true});}}require('./companion_guard').tick(next,(type,detail)=>events.push({id:`${k}:guard:${events.length}`,type,committed:true,...detail}));require('./summon_engine').tick(next,(type,detail)=>events.push({id:`${k}:summon:${events.length}`,type,committed:true,...detail}));require('./magnetism_engine').tick(next,(type,detail)=>events.push({id:`${k}:magnetism:${events.length}`,type,committed:true,...detail}));require('./acoustic_engine').tick(next,(type,detail)=>events.push({id:`${k}:acoustic:${events.length}`,type,committed:true,...detail}));require('./vitality_engine').tick(next,(type,detail)=>events.push({id:`${k}:vitality:${events.length}`,type,committed:true,...detail}));require('./spatial_engine').tick(next,(type,detail)=>events.push({id:`${k}:spatial:${events.length}`,type,committed:true,...detail}));require('./illusion_engine').tick(next,(type,detail)=>events.push({id:`${k}:illusion:${events.length}`,type,committed:true,...detail}));require('./perception_engine').tick(next,(type,detail)=>events.push({id:`${k}:perception:${events.length}`,type,committed:true,...detail}));require('./gravity_engine').tick(next,(type,detail)=>events.push({id:`${k}:gravity:${events.length}`,type,committed:true,...detail}));require('./optical_cast').tick(next,(type,detail)=>events.push({id:`${k}:optical:${events.length}`,type,committed:true,...detail}));require('./signal_fusion_engine').tick(next,(type,detail)=>events.push({id:`${k}:signal:${events.length}`,type,committed:true,...detail}));require('./fusion_structure').tick(next,(type,detail)=>events.push({id:`${k}:material:${events.length}`,type,committed:true,...detail}));require('./fusion_effects').tick(next,(type,detail)=>events.push({id:`${k}:auras:${events.length}`,type,committed:true,...detail}));require('./equipment_engine').tick(next,(type,detail)=>events.push({id:`${k}:equipment:${events.length}`,type,committed:true,...detail}));require('./controlled_constructs').tick(next,(type,detail)=>events.push({id:`${k}:construct:${events.length}`,type,committed:true,...detail}));require('./impulse_field').tick(next,(type,detail)=>events.push({id:`${k}:impulse:${events.length}`,type,committed:true,...detail}));require('./imperative_engine').tick(next,(type,detail)=>events.push({id:`${k}:imperative:${events.length}`,type,committed:true,...detail}));require('./strengthening_engine').tick(next,(type,detail)=>events.push({id:`${k}:strengthening:${events.length}`,type,committed:true,...detail}));require('./transformation_engine').tick(next,(type,detail)=>events.push({id:`${k}:form:${events.length}`,type,committed:true,...detail}));lifecycle.visibilityChanges(before,next,(type,detail)=>events.push({id:`${k}:visibility:${events.length}`,type,committed:true,...detail}));next.revision++;next.receipts[k]={fingerprint:'round',revision:next.revision};next.outbox.push(...events);chronicle.record(next,'round',{id:tickId},events);validateState(next);return {ok:true,state:next,events:clone(events)}}catch(e){return {ok:false,code:e.message,state,events:[]}}}
// Viewer policy must filter ENTIRE events before cell filtering, not merely hide coordinates.
function projectVisual(events,{canSeeEvent,isVisible,viewerId}={}){if(typeof canSeeEvent!=='function'||typeof isVisible!=='function')return [];return vfx.projectFrame(events.filter(e=>e.type==='visual'&&(e.hidden!==true||e.spellId==='V-024'&&viewerId===e.actorId)&&canSeeEvent(e)===true).map(e=>({...e,visible:true})),{isVisible});}
function dmEvents(events,{canSeeEvent}={}){if(typeof canSeeEvent!=='function')return [];return clone(events.filter(e=>e.committed===true&&e.type!=='visual'&&e.hidden!==true&&canSeeEvent(e)===true));}
module.exports={validateState,barrierCells,cast,advanceRound,activeBarriers,projectVisual,dmEvents,BARRIER};
