export function martial(e){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const rules={finte:"klinge",parier:"klinge",finale:"klinge",spalter:"wucht",erschuett:"wucht",boden:"wucht",distanz:"stange",abwehr:"stange",durch:"stange",gezielt:"fern",deckung_s:"fern",salve:"fern",runjust:"feuer",sicher:"feuer",ueberdruck:"feuer",fokusstoss:"stab",schutzkreis:"stab",resonanz:"stab",fessel:"peitsche",zuegeln:"peitsche",kreis:"peitsche",deckung:"schild",schildstoss:"schild",bastion:"schild"};
 if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.actorId)||!id(e.weaponUid)||!id(e.combatId)||!Number.isSafeInteger(e.round)||e.round<1||!Object.hasOwn(rules,e.technique)||rules[e.technique]!==e.weaponClass||e.nativeTechniqueAvailable!==true||e.rankConfirmed!==true||e.cooldownConfirmed!==true||e.actionConfirmed!==true||e.targetLegal!==true||e.weaponEquipped!==true)return null;
 // wmRun uses the current target even for a stance; preserve that binding.
 if(!id(e.targetId))return null;
 return {kind:"native-WMT-intent",eventId:e.eventId,weaponUid:e.weaponUid,technique:e.technique,actorId:e.actorId,combatId:e.combatId,round:e.round,targetId:e.targetId};
}
