'use strict';
// Detached selection for design tests only. Never insert an actor into a save.
const {families}=require('./variants.json');
const priest=families.find(f=>f.id==='NPC-029');
const validRoll=r=>Number.isInteger(r)&&r>=1&&r<=100;

function describe(variant, rolls) {
  if(!variant) return null;
  const items=[variant.weapon,priest.armor,priest.focus];
  for (const [id,chance] of Object.entries(priest.independentItemPct)) {
    if(!validRoll(rolls?.[id])) return null;
    if(rolls[id]<=chance) items.push(id);
  }
  return structuredClone({familyId:priest.id,variantId:variant.id,items,
    spells:variant.spells,passive:variant.passive,runtimeReady:priest.runtimeReady});
}

function selectPriest(roll, rolls) {
  if(!validRoll(roll)) return null;
  let upper=0;
  return describe(priest.variants.find(v=>(upper+=v.weight)>=roll),rolls);
}

function churchDetail(groupC, rolls) {
  const event=priest.specialEncounter;
  if(!event.specialEncounter || typeof groupC?.plan!=='function') return null;
  const [specialId,...slots]=event.roster;
  // Fixed special slot. The ordinary 20 percent roll is never applied again.
  const leader=groupC.plan('NPC-028',{specialEncounter:true,specialId,weaponRoll:1});
  if(leader?.variantId!==specialId || leader.weapon?.id!=='langschwert') return null;
  const priests=slots.map((id,i)=>describe(priest.variants.find(v=>v.id===id),rolls?.[i]));
  if(priests.some(v=>!v)) return null;
  return [leader,...priests];
}
module.exports={selectPriest,churchDetail};
