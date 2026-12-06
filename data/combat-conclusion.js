/* Fail-closed combat conclusion routing. Existing rewards remain authoritative. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestCombatConclusion=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
function route(combat,world={}){
if(!combat||combat.localEncounter!==true)return {local:false,reason:"storyOrUnknown"};
if(combat.vio||combat.bestId||combat.duel||combat.krTrig||combat.sh||combat.questId||combat.eventId||world.pending||world.storyActive)return {local:false,reason:"storyDependency"};
if(!Array.isArray(combat.en)||!combat.en.length||combat.en.some(e=>!e||e.hp>0||e.tier!=="normal"||e.fled||e.yielded||e.mon||e.krampus||e.sh||e.summon))return {local:false,reason:"specialOutcome"};
return {local:true,reason:"ordinaryVictory"};
}
function summary({xp=0,gold=0,loot=[],names=[]}={}){return {xp:Math.max(0,Number(xp)||0),gold:Math.max(0,Number(gold)||0),loot:loot.slice(0,12).map(x=>String(x).slice(0,100)),names:names.slice(0,5).map(x=>String(x).slice(0,40))};}
return Object.freeze({route,summary});
});
