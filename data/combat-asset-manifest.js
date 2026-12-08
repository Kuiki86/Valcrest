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
/* Ground tiles (Integrationsaudit 08.12.2026, candidates approved by the author with "ab ins Spiel"): 624x312 exact 2:1
   diamonds per material, several variants each. "decor" tiles (drains, anchors, runes, puddles, paths) are rare.
   earth, wood and rock have no set yet and keep their drawn colour. */
const GROUND_SETS=Object.freeze({"mud":{"plain":["01","02","03","04","05","07","08","09"],"decor":["06"]},"cobble":{"plain":["01","02","03","04","05","07","08"],"decor":["06"]},"dock":{"plain":["01","09","10"],"decor":["03","05"]},"metal":{"plain":["01","02","03","04","06","07","09","10","11","12","17","19","20","24"],"decor":["05","08","13","14","16","21","22"]},"arcaneStone":{"plain":["01_01","01_02","01_03","03_01"],"decor":["01_04","01_05","01_06","01_07","01_08","02_01","02_02","02_04","02_05","02_06","02_07","02_08","02_09"]},"tile":{"plain":["01","02","03"],"decor":["04","05","06","08","09"]},"marble":{"plain":["01","02","04","05","07","08"],"decor":["03","06"]},"grass":{"plain":["01","02","07","08"],"decor":["03","04","05","06"]},"sewer":{"plain":["01","02","03","04","05","07","08"],"decor":["06"]}});
const groundPath=(m,n)=>"assets/combat2/ground/"+m+"/"+n+".webp";
const grounds=Object.freeze(Object.fromEntries(["grass","cobble","marble","arcaneStone","metal","mud","dock","sewer","earth","wood","rock","tile"].map((m,i)=>{const set=GROUND_SETS[m];return [m,Object.freeze({id:"G-"+String(i+1).padStart(3,"0"),material:m,path:set?groundPath(m,set.plain[0]):null,ready:!!set,variants:set?set.plain.length+set.decor.length:0})]})));
function ground(material){const g=Object.hasOwn(grounds,material)?grounds[material]:null;return g?.ready===true?g.path:null;}
/* Deterministic variant per field: the same arena seed and field always give the same tile; about 1 in 8 decor. */
function groundTile(material,seed,x,y){const set=Object.hasOwn(GROUND_SETS,material)?GROUND_SETS[material]:null;if(!set)return null;let h=(Math.imul((seed|0)^0x9e3779b9,31)+Math.imul(x+1,73856093)^Math.imul(y+1,19349663))>>>0;h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;
 const useDecor=set.decor.length&&h%8===0,list=useDecor?set.decor:set.plain;return groundPath(material,list[(h>>>3)%list.length]);}
return Object.freeze({version:3,entries,byType,path,grounds,ground,groundTile,GROUND_SETS});
});
