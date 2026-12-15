'use strict';
// Trusted, canonical host object snapshot. Material identity is not inferred from item names.
const m=require('./modular_transaction'),f=require('./force_engine');
const {ok,id,int}=m;
const kinds=['iron','steel','copper','aluminium','other'];
function material(a){ok(a&&kinds.includes(a.kind)&&typeof a.ferromagnetic==='boolean'&&typeof a.conductive==='boolean'&&(!a.ferromagnetic||['iron','steel','other'].includes(a.kind))&&['none','north','south'].includes(a.pole)&& (a.ferromagnetic||a.pole==='none'),'INVALID_MATERIAL');return a;}
function validate(s){if(s.magneticObjects==null)return;ok(s.magneticObjects&&typeof s.magneticObjects==='object'&&!Array.isArray(s.magneticObjects),'INVALID_MATERIAL_STORE');for(const [k,o] of Object.entries(s.magneticObjects)){ok(id(k)&&o&&o.uid===k&&int(o.massGrams,1,100000000)&&['loose','held','worn','inventory','secured'].includes(o.location)&&typeof o.protected==='boolean'&&typeof o.quest==='boolean','INVALID_MATERIAL_OBJECT');material(o.material);if(o.location==='loose')ok(o.ownerId==null&&o.position&&f.inside(s,o.position)&&(o.position.z??0)===0,'INVALID_OBJECT_POSITION');else ok(id(o.ownerId)&&Object.hasOwn(s.actors,o.ownerId)&&o.position==null,'INVALID_OBJECT_OWNER');}}
function eligible(o){return !!o&&!o.protected&&!o.quest&&o.material.ferromagnetic&&['loose','held'].includes(o.location);}
function position(s,o){return o.location==='loose'?o.position:s.actors[o.ownerId].position;}
function response(a,pole){material(a);ok(['north','south'].includes(pole),'INVALID_FIELD_POLE');return !a.ferromagnetic?'none':a.pole===pole?'repel':'attract';}
module.exports={material,validate,eligible,position,response};
