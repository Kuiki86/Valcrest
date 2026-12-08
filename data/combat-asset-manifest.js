/* Stable production manifest; pending images must not be requested by the renderer. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestCombatAssets=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const packs=[
["Natur",["hay","fence","bush","rock"]],
["Hafen",["oil","net","cart","sluice"]],
["Hextech",["generator","pipe","valve","furnace"]],
["Mobiliar",["bench","table","bookshelf","workbench"]],
["Tempel",["altar","candle","holyWater","pillar"]],
["Adel",["curtain","statue","mirror","throne"]],
["Stadt",["stall","scaffold","lantern","fountain"]],
["Untergrund",["grate","rubble","mushroom","tombstone"]],
["Besonderheiten",["rune","chandelier","gallows","firework"]],
["Gossenhäuser",["houseLiving","houseTenement","houseRow","houseWorkshop","houseNarrow","houseCorner","houseAdobe"]]
];
/* Retired element types keep their CE number unused (08.12.2026: CE-018 candle removed by the author). */
const retired=new Set(["candle"]);
/* Approved by the author on 08.12.2026 (wave 1, 18 sprites). Only approved sprites are requested; others keep the drawn fallback. */
const approved=new Set([/* 08.12.2026 Gesamtpaket: remaining environment objects (candle retired) */"chandelier","curtain","firework","fountain","gallows","grate","holyWater","lantern","mirror","mushroom","rubble","rune","scaffold","stall","statue","throne","tombstone",
/* 08.12.2026 Gossenhäuser (0° originals), approved with merge request */"houseLiving","houseTenement","houseRow","houseWorkshop","houseNarrow","houseCorner","houseAdobe","altar", "bench", "bookshelf", "bush", "cart", "fence", "furnace", "generator", "hay", "net", "oil", "pillar", "pipe", "rock", "sluice", "table", "valve", "workbench"]);
const entries=Object.freeze(packs.flatMap(([group,ids],i)=>ids.map((type,j)=>Object.freeze({id:"CE-"+String(i*4+j+1).padStart(3,"0"),type,group,atlas:i+1,row:Math.floor(j/2)+1,column:j%2+1,path:"assets/combat2/objects/"+type+".webp",ready:approved.has(type)}))).filter(e=>!retired.has(e.type)));
const byType=Object.freeze(Object.fromEntries(entries.map(e=>[e.type,e])));
function path(type){const e=Object.hasOwn(byType,type)?byType[type]:null;return e?.ready===true?e.path:null;}
/* Ground textures per atmosphere material (624x312 rhombus tiles). Only ready textures are requested; others fall back to the material gradient. */
const grounds=Object.freeze(Object.fromEntries([["grass","assets/kampfgelaende-wege/gras.webp",true],...["cobble","marble","arcaneStone","metal","mud","dock","sewer","earth","wood","rock","tile"].map((m,i)=>[m,"assets/combat2/ground/"+m+".webp",false])].map(([m,p,r],i)=>[m,Object.freeze({id:"G-"+String(i+1).padStart(3,"0"),material:m,path:p,ready:r})])));
function ground(material){const g=Object.hasOwn(grounds,material)?grounds[material]:null;return g?.ready===true?g.path:null;}
return Object.freeze({version:2,entries,byType,path,grounds,ground});
});
