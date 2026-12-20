'use strict';
// A normal learned fusion uses the existing native personal spell record.
// The catalogue and family resolver are shared with Discovery; only the
// permanent source differs. No experimental grant is modified or duplicated.
const {spellSnapshot}=require('./catalog');
const {familyOf}=require('./local-discovery-host');
const {requirements}=require('./nexus-fusion-requirements.cjs');
const pairs=new Map(spellSnapshot().entries.filter(e=>e.kind==='fusion').map(e=>[e.id,e]));
function planFusion(id,game){
 const row=pairs.get(id);
 if(!row||!Array.isArray(row.coreRoles)||row.coreRoles.length!==2)return null;
 const family=familyOf(row);
 if(!family)return null;
 const rank=game.nexusFusionRank?.(id);
 if(!Number.isSafeInteger(rank)||rank<1||rank>4)return null;
 const needs=requirements[id]?.[rank-1];
 if(!Array.isArray(needs))return null;
 const record={schemaVersion:1,source:'nexus',experimental:false,effectId:id,name:row.name,family,rank};
 const roles=[...row.coreRoles],checks=structuredClone(needs);
 return {record,roles,checks,eligible:game.nexusFusionCanGrant?.(record,roles,checks)===true};
}
module.exports=Object.freeze({planFusion});
