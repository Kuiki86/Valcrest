/* Read-only visual projection: known objects and live zones, independent layers. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestCombatVisual=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const assets=Object.freeze({crate:"kiste",barrel:"fass",wall:"mauer",barricade:"barrikade",water:"wasser",ice:"eis",tree:"baum_eiche",lightCrystal:"kristall",shadowCrystal:"kristall",elementCrystal:"kristall"});
const zones=Object.freeze({fire:["Feuer","feuer"],ice:["Eis","eis"],electric:["Elektrische Entladung",null],arcaneDischarge:["Arkane Entladung","magisches_feld"],wet:["Nässe",null],oil:["Öl",null],smoke:["Rauch",null],steam:["Dampf",null],shards:["Scherben",null],debris:["Trümmer",null]});
const states={intact:"Intakt",burning:"Brennend",wet:"Nass",frozen:"Gefroren",heated:"Erhitzt",charred:"Verkohlt",destroyed:"Zerstört",ash:"Asche"};
/* Presentation-only geometry. Suggested footprints never change engine occupancy. */
const baseGeometry=Object.freeze({width:1,height:1,anchorX:.5,anchorY:.84,scale:1,layer:"object",elevation:0});
const geometryOverrides=Object.freeze(Object.fromEntries(Object.entries({
water:{layer:"ground",anchorY:.5},ice:{layer:"ground",anchorY:.5},oil:{layer:"ground",anchorY:.5},rune:{layer:"ground",anchorY:.5,scale:.9},
/* Scales calibrated 08.12.2026 with the first approved-candidate sprites (sprites fill their canvas, so size comes from here): 2x1 about 1.5 tiles wide, 2x2 about 1.25. */
hay:{scale:.85},bush:{scale:.85},rock:{scale:.8},valve:{scale:.75},net:{scale:.85},altar:{scale:.9},fence:{width:2,scale:.75},cart:{width:2,scale:.75},stall:{width:2,height:2,scale:.62},sluice:{width:2,scale:.75},generator:{width:2,height:2,scale:.62},furnace:{width:2,height:2,scale:.62},pipe:{width:2,scale:.7},bench:{width:2,scale:.7},table:{width:2,scale:.7},workbench:{width:2,scale:.75},curtain:{width:2,scale:.75},
/* Gesamtpaket 08.12.2026 */fountain:{width:2,height:2,scale:.62},scaffold:{width:2,height:2,scale:.62},gallows:{width:2,scale:.75},chandelier:{layer:"overhead",anchorY:.5,scale:.8},throne:{scale:.9},mirror:{scale:.9},statue:{scale:1},lantern:{scale:1},tombstone:{scale:.8},holyWater:{scale:.8},mushroom:{scale:.85},rubble:{scale:.85},grate:{scale:.85},firework:{scale:.8},scaffold:{width:2,height:2},gallows:{width:2},fountain:{width:2,height:2},chandelier:{layer:"overhead",anchorY:.5},
/* Gossenhäuser: footprint from combat-gosse-houses.js; drawn once from the anchor field (see sprite layer). */
/* scale: base width = footprint width (iso: (w+h)/2 tiles); anchorY: centre of the base diamond (bottom - content width/4) */
houseLiving:{width:2,height:2,scale:1.79,anchorY:0.679},houseTenement:{width:2,height:2,scale:2.06,anchorY:0.706},houseRow:{width:2,scale:1.15,anchorY:0.644},houseWorkshop:{width:2,scale:1.15,anchorY:0.644},houseNarrow:{scale:2.27,anchorY:0.722},houseCorner:{scale:2.03,anchorY:0.704},houseAdobe:{scale:2.14,anchorY:0.713}
}).map(([k,v])=>[k,Object.freeze(v)])));
function geometry(type){return Object.freeze({...baseGeometry,...(Object.hasOwn(geometryOverrides,type)?geometryOverrides[type]:{})});}
const visible=o=>o.hidden!==true&&o.discovered!==false;
function cell(arena,x,y){const objects=(arena?.objects||[]).filter(o=>visible(o)&&o.x===x&&o.y===y&&E.objects[o.objectId]).map(o=>{const d=E.objects[o.objectId],dead=o.hp===0||["destroyed","ash"].includes(o.state);return {id:o.instanceId,type:o.objectId,name:d.name,asset:dead?null:assets[o.objectId]||null,state:states[o.state]||"Intakt",dead,damaged:!dead&&Number.isFinite(o.hp)&&Number.isFinite(d.hp)&&o.hp<d.hp,hp:o.hp,cover:dead?0:o.coverOverride??d.cover,disabled:!!o.disabled,overturned:!!o.overturned,part:!!o.part,foot:o.foot||null,geometry:geometry(o.objectId)};});const effects=(arena?.zones||[]).filter(z=>visible(z)&&z.duration>0&&z.x===x&&z.y===y&&Object.hasOwn(zones,z.type)).map(z=>({type:z.type,name:zones[z.type][0],asset:zones[z.type][1],duration:z.duration}));return {objects,effects};}
return Object.freeze({cell,assets,zones,geometry});
});
