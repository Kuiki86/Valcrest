'use strict';
// What the Arcane Nexus may draw: the closed, qualified catalogue plus fusions the owner approved later (decision 207).
// The catalogue itself, its counts and its evidence stay exactly as they are.
const Approved=require('./nexus-approved-catalog.cjs'),added=require('../NEXUS_ADDED_PROFILES.json');
const {instantiate}=require('./nexus-profile-puzzle.cjs');
const freeze=o=>{if(o&&typeof o==='object'){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
if(added.schemaVersion!==1||added.policy!=='EXPLICIT_USER_APPROVAL_ONLY'||added.profiles.some(p=>p.kind!=='classic'||!p.approval||Approved.profiles.some(q=>q.id===p.id)||p.specs.some(t=>t.tier>Approved.maxPlayableTier)))throw Error('NEXUS_ADDED_DATA');
const own=freeze(structuredClone(added.profiles)),profiles=Object.freeze([...Approved.profiles,...own]);
function puzzle(profileId,revision,index,seed){
 const p=own.find(x=>x.id===profileId&&x.revision===revision);
 if(!p)return Approved.puzzle(profileId,revision,index,seed);
 if(!Number.isInteger(index)||!p.specs[index])throw Error('NEXUS_APPROVED_PROFILE');
 return instantiate(p.specs[index],seed);
}
module.exports=Object.freeze({profiles,puzzle,maxPlayableTier:Approved.maxPlayableTier});
