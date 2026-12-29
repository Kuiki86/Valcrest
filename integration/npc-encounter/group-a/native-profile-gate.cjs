'use strict';
const catalog=require('./variants.json');
const {prepareNativeGear}=require('./native-equipment-gate.cjs');
const {projectLevel}=require('./native-level-weapon-plan.cjs');
// Confirmed normal scaling, minimum level and actual host clamp both enforced.
function prepareNativeProfile(familyId,opt,host){
 const f=catalog.families.find(x=>x.id===familyId);
 const stats=projectLevel(familyId,opt.level);if(!f||!stats.ok||!stats.encounterEligible)return {ok:false,reason:'minimum-encounter-level'};
 if(typeof host.createDetached!=='function'||typeof host.initProfile!=='function')return {ok:false,reason:'profile-adapter-unavailable'};
 const actor=host.createDetached(f.name,opt.level);
 if(!actor||actor.L!==opt.level||actor.tier!=='normal')return {ok:false,reason:'native-level-mismatch'};
 const g=prepareNativeGear(actor,familyId,opt,host);if(!g.ok)return g;
 if(!host.initProfile(actor,{familyId,variantId:g.plan.variantId,name:f.name,level:opt.level,attributes:stats.attributes,hp:stats.hp,mana:stats.mana,move:stats.move},g.npcGear))return {ok:false,reason:'native-profile-rejected'};
 return {ok:true,actor,plan:g.plan,runtimeReady:false};
}
module.exports={prepareNativeProfile};
