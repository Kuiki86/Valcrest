/* Deterministic atmosphere profile; presentation only, no DM or gameplay mutations. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestCombatAtmosphere=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const districts=Object.freeze({kronhuegel:"marble",arkanum:"arcaneStone",messing:"metal",gildenring:"cobble",steinbezirk:"cobble",tempel:"marble",gosse:"mud",hafen:"dock",hain:"grass",tiefe:"sewer"});
const profiles=Object.freeze({stable:"earth",throne:"marble",chapel:"marble",tavern:"wood",market:"cobble",obscura:"cobble",cemetery:"earth",forest:"grass",farm:"earth",cave:"rock",sewer:"sewer",workshop:"metal",bath:"tile",street:"cobble",library:"wood",garden:"grass",laboratory:"arcaneStone",mirrorHall:"marble",warehouse:"wood",arena:"earth",crematorium:"rock",morgue:"tile",crystalMine:"rock",gallows:"cobble",machineHall:"metal"});
const palettes=Object.freeze({marble:["#756f66","#8c8375"],arcaneStone:["#353d50","#46546b"],metal:["#45494a","#626562"],cobble:["#55514b","#70685b"],mud:["#40372c","#584735"],dock:["#534335","#715a43"],grass:["#35492d","#526440"],sewer:["#303f3c","#45534b"],earth:["#604a35","#786046"],wood:["#57402e","#785b40"],rock:["#3b3b40","#56555a"],tile:["#566267","#738087"]});
function select({district,locationId,dark=false}={}){const profile=E.overrides[locationId]||null;const ground=profiles[profile]||districts[district]||"cobble";return {profile,ground,colors:[...palettes[ground]],dark:dark===true};}
return Object.freeze({select,districts,profiles,palettes});
});
