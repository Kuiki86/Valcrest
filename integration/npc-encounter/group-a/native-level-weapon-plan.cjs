'use strict';
const catalog=require('./variants.json');
// Confirmed base progression, detached from encounters.
function projectLevel(familyId,level,{simulate=false}={}){
 const f=catalog.families.find(x=>x.id===familyId);
 if(!f||!Number.isSafeInteger(level)||level<1)return {ok:false,reason:'invalid-level-or-family'};

 const delta=level-f.baseLevel;
 const hp=f.hp+3*delta,mana=f.mana===0?0:f.mana+2*delta;
 if(!Number.isSafeInteger(hp)||!Number.isSafeInteger(mana))return {ok:false,reason:'out-of-range'};
 return {ok:true,familyId,level,attributes:{...f.attributes},hp,mana,move:f.move,
  encounterEligible:level>=(f.minLevel||1),status:delta?'approved-scaling':'approved-reference',runtimeReady:false};
}
// Native weapon definition projection; proficiency by level and unarmed fallback are proposals.
// No mutation of actor, gear, hero, equipment or save; not an attack action.
function projectWeapon(actor,host){
 if(typeof host.combatStats!=='function')return {ok:false,reason:'native-combat-adapter-unavailable'};
 const q=host.combatStats(actor);return q?{ok:true,status:'approved-calculation',runtimeReady:false,...q}:{ok:false,reason:'no-legal-attack'};
}
module.exports={projectLevel,projectWeapon};
