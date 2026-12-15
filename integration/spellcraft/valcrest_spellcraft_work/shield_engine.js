'use strict';
const sc=require('./spellcraft');
const map={funke:'feuer',frostsplitter:'frost',funkenkugel:'blitz',steinhaut:'erde',klingensturm:'wind',dornen:'natur',heiligeslicht:'licht',loafluch:'schatten',blutpakt:'blut',leerenblick:'leere'};
const profiles=Object.freeze(Object.fromEntries(Object.entries(map).map(([k,element])=>[sc.pairKey('arkanschild',k),element])));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
function make(spellId,rank,id){if(!Object.hasOwn(profiles,spellId)||!int(rank,1,4))throw Error('INVALID_SHIELD_PROFILE');return {id,spellId,rank,element:profiles[spellId],points:[10,14,18,22][rank-1],remaining:rank+1};}
function valid(s){return s&&typeof s.id==='string'&&Object.hasOwn(profiles,s.spellId)&&s.element===profiles[s.spellId]&&int(s.rank,1,4)&&int(s.points,1,[10,14,18,22][s.rank-1])&&int(s.remaining,1,s.rank+1)&&(s.specialRound==null||int(s.specialRound,1,Number.MAX_SAFE_INTEGER));}
// Rational factors, exact integer arithmetic: floor(capacity), ceil(consumption).
function absorb(s,damage,element,delivery){if(!valid(s)||!int(damage,0,1000000))throw Error('INVALID_SHIELD_DAMAGE');let [n,d]=element===s.element?[[2,1],[5,2],[3,1],[4,1]][s.rank-1]:element==='phys'&&((s.element==='erde'&&delivery==='melee')||(s.element==='wind'&&delivery==='projectile'))?[3,2]:[1,1];const absorbed=Math.min(damage,Math.floor(s.points*n/d)),spent=Math.ceil(absorbed*d/n);return {absorbed,spent,remaining:damage-absorbed,points:s.points-spent};}
function absorbPool(points,damage){if(!int(points,0,1000000)||!int(damage,0,1000000))throw Error('INVALID_SHIELD_DAMAGE');const absorbed=Math.min(points,damage);return {absorbed,remaining:damage-absorbed,points:points-absorbed};}
module.exports={profiles,make,valid,absorb,absorbPool};
