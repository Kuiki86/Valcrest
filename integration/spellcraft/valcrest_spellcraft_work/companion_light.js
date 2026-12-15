'use strict';
// Trusted host turn hook, after canonical status tick and before target actions.
const m=require('./modular_transaction'),u=require('./combatant'),e=require('./elemental_companion'),a=require('./creature_ability'),z=require('./nullzone_engine'),t=require('./temporal_engine');
const {ok,int,dist}=m;
const LIGHT='pair:G-026:heiligeslicht';
const chance=Object.freeze([20,30,40,50]);
function validate(s){if(s.auraTurns!=null)ok(s.auraTurns&&typeof s.auraTurns==='object'&&!Array.isArray(s.auraTurns)&&Object.entries(s.auraTurns).every(([k,v])=>/^[A-Za-z0-9_.-]{1,63}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k)&&int(v,1,s.chronicle?.round??0)),'INVALID_AURA_TURNS');}
function auraTurn(state,r){return m.transact(state,r,'companion-aura-turn',['targetId','hostCheck'],(s,r,emit)=>{
 const target=u.get(s,r.targetId),h=r.hostCheck,flags=['authorized','turnConfirmed','visible','completeReachability'];
 ok(h&&Object.keys(h).every(k=>flags.includes(k)||['reachableSources','visibleHostileSources','roll','resisted'].includes(k))&&flags.every(k=>h[k]===true)&&Array.isArray(h.reachableSources)&&Array.isArray(h.visibleHostileSources)&&new Set(h.reachableSources).size===h.reachableSources.length&&new Set(h.visibleHostileSources).size===h.visibleHostileSources.length&&int(h.roll,1,100)&&typeof h.resisted==='boolean','AURA_TURN_HOST_REQUIRED');
 ok(target?.hp>0&&s.creatureStatusTurns?.[r.targetId]===s.chronicle.round,'AURA_TARGET_TURN_REQUIRED');
 s.auraTurns??={};ok(s.auraTurns[r.targetId]!==s.chronicle.round,'AURA_TURN_USED');
 const sources=e.auraSources(s),sourceIds=new Set(sources.map(v=>v.unitId));
 ok(h.reachableSources.every(k=>sourceIds.has(k))&&h.visibleHostileSources.every(k=>h.reachableSources.includes(k)),'INVALID_AURA_SOURCES');
 s.auraTurns[r.targetId]=s.chronicle.round;
 if(t.isStased(s,r.targetId)||z.contains(s,target.position)||s.arena.protected.some(p=>dist(p,target.position)===0))return {outcome:'suppressed'};
 const {light,shadow,reached}=e.contributions(s,target.position,(_from,_to,src)=>h.reachableSources.includes(src.unitId),sources);
 if(light<=shadow)return {outcome:'no-net-light'};
 // Only visible hostile sources can apply a public status; strongest eligible source, stable tie break.
 const eligible=reached.filter(src=>src.element==='licht'&&h.visibleHostileSources.includes(src.unitId)).map(src=>({...src,...u.summon(s,src.unitId)})).filter(({group:g,unit})=>g.spellId===LIGHT&&g.coreLevel>=3&&unit.original.statusIds.includes('blinded')&&unit.original.statusProfiles?.blinded&&!unit.original.statusProfiles.blinded.periodic&&!unit.original.statusProfiles.blinded.blocksMovement&&g.ownerId!==r.targetId&&unit.id!==r.targetId&&u.summon(s,r.targetId)?.group.ownerId!==g.ownerId&&s.actors[g.ownerId].hp>0&&!t.isStased(s,unit.id)&&!t.isStased(s,g.ownerId)).sort((x,y)=>y.strength-x.strength||x.unitId.localeCompare(y.unitId));
 const src=eligible[0];if(!src)return {outcome:'no-eligible-source'};
 const {group:g,unit}=src;const threshold=chance[g.rank-1];
 const outcome=h.roll>threshold?'no-proc':h.resisted?'resisted':'applied';
 const ctx={sourceId:unit.id,ownerId:g.ownerId,targetId:r.targetId,castId:g.id,spellId:g.spellId,status:'blinded'};
 if(outcome!=='no-proc'){
  const ev=(type,detail)=>emit(type,{...ctx,...detail});
  a.apply(s,{unit,group:g,targetId:r.targetId,statusId:'blinded',applied:outcome==='applied'},ev);
  if(outcome==='applied')m.visual(emit,g.spellId,'impact',[target.position]);
 }
 return {outcome};
 });}
// Trusted internal perception policy. Host still decides line of sight, identification and penalties.
function vision(s,targetId,cell,{darkvision=false}={}){
 const target=u.get(s,targetId);ok(target?.hp>0&&typeof darkvision==='boolean'&&cell&&Number.isFinite(cell.level)&&cell.level>=0&&cell.level<=1,'INVALID_VISION_INPUT');
 return {darkness:cell.level<.25&&!darkvision,blinded:!!s.creatureStatuses?.[targetId]?.blinded};
}
module.exports={validate,auraTurn,vision,chance};
