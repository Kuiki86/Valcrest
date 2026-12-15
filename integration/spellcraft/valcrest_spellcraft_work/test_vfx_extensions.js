'use strict';
const A=require('node:assert/strict'),v=require('./VFX_VARIANT_PROFILES_1.7.8a.json'),w=require('./controlled_constructs').weapons,registry=require('./registry.json');
A.equal(Object.keys(v['010']).length,99);for(const form of Object.keys(w)){A.equal(Object.keys(v['010']).filter(k=>k.startsWith(form+'.')).length,9);A.equal(v['010'][form+'.arcane'].status,'base_semantic');}
console.log('PASS 11 weapon forms and 8 modular elemental profiles each');
const rows=[...Object.values(v['010']),...Object.values(v['002']),...Object.values(v.additionalConcepts)];A.equal(new Set(rows.map(v=>v.id)).size,rows.length);A.equal(Object.keys(v['002']).length,9);A.equal(Object.keys(v.additionalConcepts).length,5);
console.log('PASS semantic identifiers unique including mines and new concepts');
A.equal(registry.cores.length+registry.legacyElementFusions.length+registry.pairs.length+registry.variants.length,153);A.equal(Object.values(v['010']).filter(v=>v.status==='fusion_candidate_semantic').length,88);A.ok(Object.values(v.additionalConcepts).every(v=>v.status==='semantic_not_registered'));
console.log('PASS profiles do not register or activate spells');
console.log('3 VFX extension test groups passed');
