'use strict';
// No review data enters runtime. These are precisely the user-approved
// profile revisions; keep stable IDs/revisions for existing saved orders.
const data=require('../NEXUS_APPROVED_PROFILES.json');
const {instantiate}=require('./nexus-profile-puzzle.cjs');
const freeze=o=>{if(o&&typeof o==='object'){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
if(data.schemaVersion!==1||data.policy!=='EXPLICIT_USER_APPROVAL_ONLY'||new Set(data.profiles.map(p=>p.id)).size!==data.profiles.length)throw Error('NEXUS_APPROVAL_DATA');
// Owner decision: research difficulty V is independent of spell mastery.
// Never use this value for core or fusion rank/eligibility.
const maxPlayableTier=5;
if(data.profiles.some(p=>p.specs.some(t=>t.tier>maxPlayableTier)))throw Error('NEXUS_TIER_LOCK');
const profiles=freeze(structuredClone(data.profiles));
function puzzle(profileId,revision,index,seed){
 const p=profiles.find(x=>x.id===profileId&&x.revision===revision);
 if(!p||!Number.isInteger(index)||!p.specs[index])throw Error('NEXUS_APPROVED_PROFILE');
 return instantiate(p.specs[index],seed);
}
module.exports=Object.freeze({profiles,puzzle,maxPlayableTier});
