'use strict';
// One identity lookup; no duplicate actors or mutable shadow copies.
function summon(s,id){for(const g of Object.values(s.summons??{}))if(Object.hasOwn(g.units,id))return {group:g,unit:g.units[id]};return null;}
function get(s,id){return Object.hasOwn(s.actors,id)?s.actors[id]:summon(s,id)?.unit;}
function entries(s){return [...Object.entries(s.actors),...Object.values(s.summons??{}).flatMap(g=>Object.entries(g.units))];}
module.exports={summon,get,entries};
