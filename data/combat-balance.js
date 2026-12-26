/* Combat balance: the single place for tunable combat numbers introduced with Combat 2 / Vertical Warfare.
   Values here are decisions of the author (dates in comments). Change a number here, not in the host.
   Frozen so nothing can mutate it at runtime. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestCombatBalance=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const f=o=>Object.freeze(o);
return f({
 arena:f({
  // 09.12.2026 (Autorin): 7x7 auf Plätzen, in Hallen, Wiesen/Gärten, Wald und Friedhof – nur bei vielen Gegnern; sonst 5x5.
  largeArenasEnabled:true,
  largeOutdoorProfiles:f(["market","arena","throne","library","warehouse","chapel","garden","farm","forest","cemetery"]),
  largeFormat:f({width:7,height:7}),
  // Ab so vielen Gegnern wird an diesen Orten groß gekämpft.
  largeMinEnemies:3,
  // 08.12.2026: enemy start rows relative to the hero row on large arenas (rows above the hero).
  enemyRows:f({melee:f([3,4]),meleeFar:f([4,5]),ranged:f([5,6]),late:f([4,5])}),
  // Zoom for large arenas on narrow screens: board scale and the viewport width below which it applies.
  zoom:f({scale:1.6,maxViewport:900})
 }),
 // Legacy 5x5 terrain without a Combat 2 arena: cover field next to the hero gives +2 AC against ranged attacks.
 legacy:f({coverAC:2,waterMoveCost:2}),
 /* 26.12.2026 (Autor): armour stops damage instead of making the hero unhittable. The armour class is capped at base + one per so many levels,
    a point above the cap becomes a point of protection, a point of protection takes away so many percent of physical damage.
    26.12.2026 18:36 (Autor): no armour class for free any more; a foe's attack counts atkLess less against the hero, so that the first point already helps. */
 hero:f({acCap:13,acCapLevels:3,atkLess:3,guardPct:10,guardMax:70}),
 elevation:f({
  // 08.12.2026: levels 0-2, stairs/ramp +1 movement, ladder ends the move (action allowed).
  maxLevel:2,
  /* rise: most levels one connector bridges (author 08.12.2026: large stairs/ramps for two levels); extra counts per level */connectors:f({treppe:f({extra:1,ends:false,rise:2}),rampe:f({extra:1,ends:false,rise:2}),leiter:f({extra:0,ends:true,rise:2})}),
  // 08.12.2026: ranged weapon attack from at least one level above: +1 to hit.
  rangedHitFromAbove:1,
  // 08.12.2026: ranged (non-touch) spells from above: +5 % crit chance (d20 steps of 5 %).
  spellCritFromAbovePct:5,
  // 08.12.2026: falling damage 1W6 per level.
  fallDie:6,
  // AI: ranged enemies prefer a higher field with line of sight within this many movement points.
  aiHighGroundSearch:2
 })
});
});
