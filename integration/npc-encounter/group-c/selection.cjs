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

function plan(familyId, {variantRoll, weaponRoll, specialEncounter = false, specialId = null} = {}) {
  const family = families.find(f => f.id === familyId);
  if (!family) return null;
  // A location or faction cannot opt a regular encounter into a special variant.
  const variant = specialId === null
    ? pick(family.variants, variantRoll)
    : specialEncounter === true && family.specialVariants?.find(v =>
        v.specialEncounterOnly === true && v.id === specialId);
  if (!variant) return null;
  const rows = variant.weaponPlan ?? family.weaponPlan;
  const weapon = rows ? pick(rows, weaponRoll) : null;
  if (rows && !weapon) return null;
  return structuredClone({
    familyId, variantId:variant.id, attributes:{...family.attributes,...variant.attributes},
    weapon, spells:variant.spells, techniques:variant.techniques,
    passive:variant.passive, runtimeReady:false
  });
}

function reactionBonus(profile, reaction, incomingSchool) {
  const p = profile?.passive;
  if (!p?.reactions?.includes(reaction) || !profile.spells?.includes(reaction)) return 0;
  if (p.schools && !p.schools.includes(incomingSchool)) return 0;
  return p.checkBonus;
}
module.exports = {plan,reactionBonus};
