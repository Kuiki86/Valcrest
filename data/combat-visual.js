/* Read-only visual projection: known objects and live zones, independent layers. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestCombatVisual=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const assets=Object.freeze({crate:"kiste",barrel:"fass",wall:"mauer",barricade:"barrikade",water:"wasser",ice:"eis",tree:"baum_eiche",lightCrystal:"kristall",shadowCrystal:"kristall",elementCrystal:"kristall"});
const zones=Object.freeze({fire:["Feuer","feuer"],ice:["Eis","eis"],electric:["Elektrische Entladung",null],arcaneDischarge:["Arkane Entladung","magisches_feld"],wet:["Nässe",null],oil:["Öl",null],smoke:["Rauch",null],steam:["Dampf",null],shards:["Scherben",null],debris:["Trümmer",null]});
const states={intact:"Intakt",burning:"Brennend",wet:"Nass",frozen:"Gefroren",heated:"Erhitzt",charred:"Verkohlt",destroyed:"Zerstört",ash:"Asche"};
/* Presentation-only geometry. Suggested footprints never change engine occupancy. */
const baseGeometry=Object.freeze({width:1,height:1,anchorX:.5,anchorY:.84,scale:1,layer:"object",elevation:0});
const geometryOverrides=Object.freeze(Object.fromEntries(Object.entries({
water:{layer:"ground",anchorY:.5},ice:{layer:"ground",anchorY:.5},oil:{layer:"ground",anchorY:.5},rune:{layer:"ground",anchorY:.5},
hay:{scale:.85},bush:{scale:.85},fence:{width:2},cart:{width:2},stall:{width:2,height:2},sluice:{width:2},generator:{width:2,height:2},furnace:{width:2,height:2},pipe:{width:2},bench:{width:2},table:{width:2},workbench:{width:2},curtain:{width:2},scaffold:{width:2,height:2},gallows:{width:2},fountain:{width:2,height:2},chandelier:{layer:"overhead",anchorY:.5}
}).map(([k,v])=>[k,Object.freeze(v)])));
function geometry(type){return Object.freeze({...baseGeometry,...(Object.hasOwn(geometryOverrides,type)?geometryOverrides[type]:{})});}
const visible=o=>o.hidden!==true&&o.discovered!==false;
function cell(arena,x,y){const objects=(arena?.objects||[]).filter(o=>visible(o)&&o.x===x&&o.y===y&&E.objects[o.objectId]).map(o=>{const d=E.objects[o.objectId],dead=o.hp===0||["destroyed","ash"].includes(o.state);return {id:o.instanceId,type:o.objectId,name:d.name,asset:dead?null:assets[o.objectId]||null,state:states[o.state]||"Intakt",dead,damaged:!dead&&Number.isFinite(o.hp)&&Number.isFinite(d.hp)&&o.hp<d.hp,hp:o.hp,cover:dead?0:o.coverOverride??d.cover,disabled:!!o.disabled,overturned:!!o.overturned,geometry:geometry(o.objectId)};});const effects=(arena?.zones||[]).filter(z=>visible(z)&&z.duration>0&&z.x===x&&z.y===y&&Object.hasOwn(zones,z.type)).map(z=>({type:z.type,name:zones[z.type][0],asset:zones[z.type][1],duration:z.duration}));return {objects,effects};}
return Object.freeze({cell,assets,zones,geometry});
});
