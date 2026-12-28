'use strict';
const catalog=require('./variants.json');
const {prepareNativeGear}=require('./native-equipment-gate.cjs');
// Exact level-1 baseline; minimum levels win over the level-1 reference.
function prepareNativeProfile(familyId,opt,host){
 const f=catalog.families.find(x=>x.id===familyId);
 if(!f||opt.level!==1||(f.minLevel||1)>opt.level)return {ok:false,reason:'level-scaling-not-authorized'};
 if(typeof host.createDetached!=='function'||typeof host.initProfile!=='function')return {ok:false,reason:'profile-adapter-unavailable'};
 const actor=host.createDetached(f.name,opt.level);
 if(!actor||actor.L!==1||actor.tier!=='normal')return {ok:false,reason:'native-level-mismatch'};
 const g=prepareNativeGear(actor,familyId,opt,host);if(!g.ok)return g;
 if(!host.initProfile(actor,{familyId,variantId:g.plan.variantId,name:f.name,level:opt.level,attributes:f.attributes,hp:f.hp,mana:f.mana,move:f.move},g.npcGear))return {ok:false,reason:'native-profile-rejected'};
 return {ok:true,actor,plan:g.plan,runtimeReady:false};
}
module.exports={prepareNativeProfile};
