'use strict';
// Build-time projection of the real Fusion Engine. No copied rank formula,
// guessed prerequisites, extra materials or changes to the Discovery catalogue.
const {spellSnapshot,freeze}=require('./catalog');
const fusion=require('../valcrest_spellcraft_work/fusion_engine');
const rows=spellSnapshot().entries.filter(e=>e.kind==='fusion');
const requirements=freeze(Object.fromEntries(rows.map(e=>[e.id,
 Array.from({length:4},(_,i)=>fusion.eligibility(e.id,i+1,{coreMastery:{},fusionMastery:{}}).blockers)
])));
module.exports=Object.freeze({requirements});
