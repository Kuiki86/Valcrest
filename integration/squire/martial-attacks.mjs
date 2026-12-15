export function martial(e){
 const rules={finte:"klinge",parier:"klinge",finale:"klinge",spalter:"wucht",erschuett:"wucht",boden:"wucht",distanz:"stange",abwehr:"stange",durch:"stange",gezielt:"fern",deckung_s:"fern",salve:"fern",runjust:"feuer",sicher:"feuer",ueberdruck:"feuer",fokusstoss:"stab",schutzkreis:"stab",resonanz:"stab",fessel:"peitsche",zuegeln:"peitsche",kreis:"peitsche",deckung:"schild",schildstoss:"schild",bastion:"schild"};
 if(e?.verified!==true||e.consumed!==false||!e.eventId||!e.weaponUid||!Object.hasOwn(rules,e.technique)||rules[e.technique]!==e.weaponClass||e.nativeTechniqueAvailable!==true||e.rankConfirmed!==true||e.cooldownConfirmed!==true||e.actionConfirmed!==true||e.targetLegal!==true)return null;
 return {kind:"native-WMT-intent",eventId:e.eventId,weaponUid:e.weaponUid,technique:e.technique};
}
