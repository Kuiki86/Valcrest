'use strict';
// Detached design planner only. No encounter, combat or player state is mutated.
const {families} = require('./variants.json');

function pick(rows, roll) {
  if (!Number.isInteger(roll) || roll < 1 || roll > 100) return null;
  let upper = 0;
  for (const row of rows) {
    upper += row.weight;
    if (roll <= upper) return row;
  }
  return null;
}

// A single roll partitions a Bannmagier slot. The regular weights are
// conditional on NOT having rolled the Inquisitor. No second chance on overlap.
function choose(family, context) {
  const {variantRoll, specialId = null, specialEncounter = false}=context;
  if (specialId !== null) {
    return specialEncounter === true && family.specialVariants?.find(v =>
      v.encounterRule.explicitSpecialAllowed && v.id === specialId);
  }
  const eligible = family.specialVariants?.find(({encounterRule:r}) =>
    context.district === r.district || context.faction === r.faction ||
    (r.churchEncounter && (context.church === true || context.churchEncounter === true)));
  if (!eligible) return pick(family.variants,variantRoll);
  const chance=eligible.encounterRule.chancePct;
  const rows=[{...eligible,weight:chance}, ...family.variants.map(v=>({
    ...v,weight:v.weight*(100-chance)/100
  }))];
  return pick(rows,variantRoll);
}

function plan(familyId, context = {}) {
  const family = families.find(f => f.id === familyId);
  if (!family) return null;
  const {weaponRoll}=context;
  const variant=choose(family,context);
  if (!variant) return null;
  const rows = variant.weaponPlan ?? family.weaponPlan;
  const weapon = rows ? pick(rows, weaponRoll) : null;
  if (rows && !weapon) return null;
  return restoreChoice({familyId,variantId:variant.id,weapon});
}

// Only persist the choice in this detached planner. Equipment instances,
// charges and current combat state belong to the separate host save system.
function choiceRecord(profile) {
  return {familyId:profile.familyId,variantId:profile.variantId,weapon:structuredClone(profile.weapon)};
}

function restoreChoice(saved) {
  const family=families.find(f=>f.id===saved?.familyId);
  if(!family) return null;
  const variant=[...family.variants,...family.specialVariants||[]].find(v=>v.id===saved.variantId);
  if(!variant) return null;
  const rows=variant.weaponPlan ?? family.weaponPlan;
  const w=saved.weapon;
  const weapon = rows && w && rows.find(r=>r.id===w.id && r.pending===w.pending &&
    r.unarmed===w.unarmed && r.weight===w.weight);
  if(rows && !weapon) return null;
  if(!rows && w!==null) return null;
  return structuredClone({familyId:family.id,variantId:variant.id,
    attributes:{...family.attributes,...variant.attributes},weapon:weapon??null,
    spells:variant.spells,techniques:variant.techniques,
    passive:variant.passive,runtimeReady:false});
}

function reactionBonus(profile, reaction, incomingSchool) {
  const p = profile?.passive;
  if (!p?.reactions?.includes(reaction) || !profile.spells?.includes(reaction)) return 0;
  if (p.schools && !p.schools.includes(incomingSchool)) return 0;
  return p.checkBonus;
}
module.exports = {plan,reactionBonus,choiceRecord,restoreChoice};
