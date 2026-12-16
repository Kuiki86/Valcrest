import {martial} from './martial-attacks.mjs';
function test(plan){
 let n=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(`test ${n+1}`);n++};
 const e={verified:true,consumed:false,eventId:"e",actorId:"h",weaponUid:"w",combatId:"c",round:1,targetId:"t",weaponClass:"klinge",technique:"finte",nativeTechniqueAvailable:true,rankConfirmed:true,cooldownConfirmed:true,actionConfirmed:true,targetLegal:true,weaponEquipped:true};
 const classes={klinge:["finte","parier","finale"],wucht:["spalter","erschuett","boden"],stange:["distanz","abwehr","durch"],fern:["gezielt","deckung_s","salve"],feuer:["runjust","sicher","ueberdruck"],stab:["fokusstoss","schutzkreis","resonanz"],peitsche:["fessel","zuegeln","kreis"],schild:["deckung","schildstoss","bastion"]};
 for(const [weaponClass,techniques] of Object.entries(classes))for(const technique of techniques){eq(plan({...e,weaponClass,technique}).technique,technique);eq(plan({...e,weaponClass:weaponClass==="fern"?"klinge":"fern",technique}),null);}
 for(const b of [{verified:false},{consumed:true},{eventId:{}},{actorId:""},{weaponUid:""},{combatId:""},{round:0},{round:1.5},{targetId:""},{technique:"unknown"},{nativeTechniqueAvailable:false},{rankConfirmed:false},{cooldownConfirmed:false},{actionConfirmed:false},{targetLegal:false},{weaponEquipped:false}])eq(plan({...e,...b}),null);
 eq(plan(e).targetId,"t");eq(plan(e).combatId,"c");eq(plan(null),null);return n;
}
console.log(test(martial)+' martial assertions passed');
